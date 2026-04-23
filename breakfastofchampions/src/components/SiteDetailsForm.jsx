const WEATHER_OPTIONS = [
  'Clear / Sunny',
  'Partly Cloudy',
  'Overcast',
  'Light Rain',
  'Heavy Rain',
  'Foggy',
  'Windy',
  'Snow / Ice',
]

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"

export default function SiteDetailsForm({ siteDetails, onChange, onNext, onBack }) {
  const handleChange = (field, value) => {
    onChange({ ...siteDetails, [field]: value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onNext()
  }

  const isValid = siteDetails.siteName.trim() && siteDetails.inspectorName.trim() && siteDetails.date

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 transition flex-shrink-0"
          >
            <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Step 1 of 3</p>
            <h2 className="text-xl font-bold text-slate-800">Site Details</h2>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex gap-1.5 mb-8">
          <div className="h-1 flex-1 rounded-full bg-blue-500" />
          <div className="h-1 flex-1 rounded-full bg-slate-200" />
          <div className="h-1 flex-1 rounded-full bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col gap-5">

            <Field label="Site Name" required>
              <input
                type="text"
                className={inputClass}
                placeholder="e.g. Riverside Subdivision Phase 2"
                value={siteDetails.siteName}
                onChange={e => handleChange('siteName', e.target.value)}
                required
              />
            </Field>

            <Field label="Site Address">
              <input
                type="text"
                className={inputClass}
                placeholder="123 Main St, Springfield, IL 62701"
                value={siteDetails.address}
                onChange={e => handleChange('address', e.target.value)}
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Inspector Name" required>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Full name"
                  value={siteDetails.inspectorName}
                  onChange={e => handleChange('inspectorName', e.target.value)}
                  required
                />
              </Field>

              <Field label="Inspection Date" required>
                <input
                  type="date"
                  className={inputClass}
                  value={siteDetails.date}
                  onChange={e => handleChange('date', e.target.value)}
                  required
                />
              </Field>
            </div>

            <Field label="Weather Conditions">
              <select
                className={inputClass}
                value={siteDetails.weather}
                onChange={e => handleChange('weather', e.target.value)}
              >
                <option value="">Select weather…</option>
                {WEATHER_OPTIONS.map(w => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </Field>
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className="mt-5 w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-base transition-colors shadow-sm"
          >
            Continue to Checklist
          </button>
        </form>
      </div>
    </div>
  )
}
