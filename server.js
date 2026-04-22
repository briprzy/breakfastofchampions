import 'dotenv/config'
import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
app.use(express.json())

const client = new Anthropic()

const SYSTEM_PROMPT = `You are a professional nutritionist and chef specializing in high-protein breakfast recipes.
You always return recipes as valid JSON with no extra text, markdown, or code fences — just raw JSON.
Every recipe must have between 30–40 grams of protein per serving and use 6 or fewer ingredients.`

app.post('/api/recipe', async (req, res) => {
  const { season, allergies, preferences, excludedRecipes } = req.body

  if (!season) {
    return res.status(400).json({ error: 'Season is required' })
  }

  const allergyLine = allergies?.length
    ? `Must avoid these allergens/ingredients: ${allergies.join(', ')}.`
    : 'No allergen restrictions.'

  const prefLine = preferences?.trim()
    ? `Additional preferences: ${preferences.trim()}.`
    : ''

  const excludeLine = excludedRecipes?.length
    ? `Do NOT suggest any of these previously rejected recipes: ${excludedRecipes.join(', ')}.`
    : ''

  const prompt = `Create a breakfast recipe for ${season} with these requirements:
- Protein: 30–40 grams per serving
- Maximum 6 ingredients (not counting salt, pepper, or cooking spray)
- ${allergyLine}
- ${prefLine}
- ${excludeLine}

Respond with ONLY this JSON structure, no other text:
{
  "name": "Recipe Name",
  "protein_per_serving": 35,
  "servings": 1,
  "prep_time": "5 min",
  "cook_time": "10 min",
  "ingredients": [
    { "amount": "2 large", "item": "eggs" },
    { "amount": "1 cup", "item": "Greek yogurt" }
  ],
  "instructions": [
    "Step one.",
    "Step two."
  ],
  "nutrition_note": "Brief note explaining how this hits 30–40g protein."
}`

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-4-7',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    })

    const message = await stream.finalMessage()
    const textBlock = message.content.find(b => b.type === 'text')

    if (!textBlock) {
      return res.status(500).json({ error: 'No text response from Claude' })
    }

    // Strip any accidental markdown fences
    const raw = textBlock.text.replace(/```(?:json)?/g, '').trim()
    const jsonMatch = raw.match(/\{[\s\S]*\}/)

    if (!jsonMatch) {
      console.error('Unexpected response:', textBlock.text)
      return res.status(500).json({ error: 'Could not parse recipe from response' })
    }

    const recipe = JSON.parse(jsonMatch[0])

    // Basic validation
    if (!recipe.name || !Array.isArray(recipe.ingredients) || !Array.isArray(recipe.instructions)) {
      return res.status(500).json({ error: 'Recipe format is invalid' })
    }

    res.json(recipe)
  } catch (err) {
    console.error('API error:', err.message)

    if (err.status === 401) {
      return res.status(500).json({ error: 'Invalid API key. Check your ANTHROPIC_API_KEY.' })
    }

    res.status(500).json({ error: err.message || 'Failed to generate recipe' })
  }
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`))
