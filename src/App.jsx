import { useState } from 'react'
import { jsPDF } from 'jspdf'

const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter']

const SEASON_EMOJI = {
  Spring: '🌸',
  Summer: '☀️',
  Fall: '🍂',
  Winter: '❄️',
}

const ALLERGIES = ['Dairy', 'Gluten', 'Nuts', 'Eggs', 'Soy', 'Shellfish']

export default function App() {
  const [season, setSeason] = useState('Spring')
  const [allergies, setAllergies] = useState([])
  const [preferences, setPreferences] = useState('')
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [excludedRecipes, setExcludedRecipes] = useState([])

  const toggleAllergy = (allergy) => {
    setAllergies(prev =>
      prev.includes(allergy)
        ? prev.filter(a => a !== allergy)
        : [...prev, allergy]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setRecipe(null)

    try {
      const res = await fetch('/api/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ season, allergies, preferences, excludedRecipes }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate recipe')
      }

      setRecipe(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const rejectRecipe = () => {
    if (!recipe) return
    setExcludedRecipes(prev => [...prev, recipe.name])
    setRecipe(null)
  }

  const downloadPDF = () => {
    if (!recipe) return

    const doc = new jsPDF()
    const margin = 20
    const pageWidth = doc.internal.pageSize.getWidth()
    let y = margin + 4

    // Title
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text(recipe.name, pageWidth / 2, y, { align: 'center' })
    y += 10

    // Meta line
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(120, 120, 120)
    const meta = [
      `${recipe.protein_per_serving}g protein`,
      `${recipe.servings} serving`,
      `Prep: ${recipe.prep_time}`,
      `Cook: ${recipe.cook_time}`,
    ].join('  •  ')
    doc.text(meta, pageWidth / 2, y, { align: 'center' })
    y += 8

    // Rule
    doc.setDrawColor(220, 210, 200)
    doc.setLineWidth(0.5)
    doc.line(margin, y, pageWidth - margin, y)
    y += 10

    // Ingredients
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('Ingredients', margin, y)
    y += 7

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    recipe.ingredients.forEach(ing => {
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(210, 100, 30)
      const amountWidth = doc.getTextWidth(ing.amount + ' ')
      doc.text(ing.amount, margin + 3, y)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(40, 40, 40)
      doc.text(ing.item, margin + 3 + amountWidth, y)
      y += 6.5
    })
    y += 6

    // Rule
    doc.setDrawColor(220, 210, 200)
    doc.line(margin, y, pageWidth - margin, y)
    y += 10

    // Instructions
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('Instructions', margin, y)
    y += 7

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(40, 40, 40)
    recipe.instructions.forEach((step, i) => {
      const lines = doc.splitTextToSize(`${i + 1}.  ${step}`, pageWidth - margin * 2 - 4)
      lines.forEach(line => {
        doc.text(line, margin + 3, y)
        y += 6
      })
      y += 2
    })

    if (recipe.nutrition_note) {
      y += 4
      doc.setDrawColor(220, 210, 200)
      doc.line(margin, y, pageWidth - margin, y)
      y += 10
      doc.setFontSize(9.5)
      doc.setFont('helvetica', 'italic')
      doc.setTextColor(130, 130, 130)
      const noteLines = doc.splitTextToSize(`Nutrition note: ${recipe.nutrition_note}`, pageWidth - margin * 2)
      noteLines.forEach(line => {
        doc.text(line, margin, y)
        y += 5.5
      })
    }

    const safeName = recipe.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()
    doc.save(`${safeName}.pdf`)
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="header-icon">🍳</div>
        <h1>Breakfast of Champions</h1>
        <p>30–40g protein · 6 ingredients or fewer · made for your morning</p>
      </header>

      <main>
        <form onSubmit={handleSubmit} className="recipe-form">

          <fieldset>
            <legend>Season</legend>
            <div className="season-pills">
              {SEASONS.map(s => (
                <button
                  key={s}
                  type="button"
                  className={`pill ${season === s ? 'active' : ''}`}
                  onClick={() => setSeason(s)}
                >
                  {SEASON_EMOJI[s]} {s}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Allergies &amp; Restrictions</legend>
            <div className="allergy-grid">
              {ALLERGIES.map(a => (
                <label key={a} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={allergies.includes(a)}
                    onChange={() => toggleAllergy(a)}
                  />
                  <span>{a}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Additional Preferences</legend>
            <textarea
              value={preferences}
              onChange={e => setPreferences(e.target.value)}
              placeholder="e.g. quick to prepare, vegetarian, high fiber, budget-friendly, spicy..."
              rows={3}
            />
          </fieldset>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading
              ? <><span className="spinner" />Crafting your recipe…</>
              : 'Generate Recipe'
            }
          </button>

          {error && <div className="error-box">{error}</div>}
        </form>

        {recipe && (
          <div className="recipe-card">
            <div className="recipe-header">
              <h2>{recipe.name}</h2>
              <div className="recipe-meta">
                <span className="protein-badge">
                  <span className="badge-icon">💪</span>
                  {recipe.protein_per_serving}g protein
                </span>
                <span className="meta-chip">{recipe.servings} serving</span>
                <span className="meta-chip">Prep {recipe.prep_time}</span>
                <span className="meta-chip">Cook {recipe.cook_time}</span>
              </div>
            </div>

            <div className="recipe-body">
              <div className="ingredients-col">
                <h3>Ingredients</h3>
                <ul>
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i}>
                      <span className="amount">{ing.amount}</span>
                      <span className="item-name">{ing.item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="instructions-col">
                <h3>Instructions</h3>
                <ol>
                  {recipe.instructions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            {recipe.nutrition_note && (
              <div className="nutrition-note">
                <span className="note-label">Nutrition</span>
                {recipe.nutrition_note}
              </div>
            )}

            <div className="card-footer">
              <button className="download-btn" onClick={downloadPDF}>
                ↓ Download PDF
              </button>
              <button className="reject-btn" onClick={rejectRecipe}>
                Not for me — try another
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
