import { CHECKLIST_CATEGORIES } from '../data/checklist'

const STATUS_LABEL = { pass: 'Pass', fail: 'Fail', na: 'N/A' }

const STATUS_STYLE = {
  pass: 'bg-green-100 text-green-700',
  fail: 'bg-red-100 text-red-700',
  na:   'bg-slate-100 text-slate-500',
}

function StatCard({ value, label, color }) {
  return (
    <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </div>
  )
}

function buildStats(checklist) {
  let pass = 0, fail = 0, na = 0, unanswered = 0
  for (const cat of CHECKLIST_CATEGORIES) {
    for (const item of cat.items) {
      const s = checklist?.[cat.id]?.[item.id]?.status
      if (s === 'pass') pass++
      else if (s === 'fail') fail++
      else if (s === 'na') na++
      else unanswered++
    }
  }
  return { pass, fail, na, unanswered }
}

export default function SummaryPage({ inspection, onBack, onDone, onMarkComplete }) {
  const { siteDetails, checklist, overallNotes, status } = inspection
  const { pass, fail, na, unanswered } = buildStats(checklist)
  const total = pass + fail + na + unanswered

  const date = siteDetails.date
    ? new Date(siteDetails.date + 'T12:00:00').toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      })
    : '—'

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
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Step 3 of 3</p>
            <h2 className="text-xl font-bold text-slate-800">Summary</h2>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex gap-1.5 mb-8">
          <div className="h-1 flex-1 rounded-full bg-blue-500" />
          <div className="h-1 flex-1 rounded-full bg-blue-500" />
          <div className="h-1 flex-1 rounded-full bg-blue-500" />
        </div>

        {/* Site info */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Site Information</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {[
              ['Site Name',  siteDetails.siteName || '—'],
              ['Address',    siteDetails.address  || '—'],
              ['Inspector',  siteDetails.inspectorName || '—'],
              ['Date',       date],
              ['Weather',    siteDetails.weather  || '—'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-slate-400 mb-0.5">{label}</dt>
                <dd className="text-sm font-medium text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-4">
          <StatCard value={pass}      label="Pass"      color="text-green-600" />
          <StatCard value={fail}      label="Fail"      color="text-red-600" />
          <StatCard value={na}        label="N/A"       color="text-slate-400" />
          <StatCard value={unanswered} label="Skipped"  color="text-amber-500" />
        </div>

        {/* Checklist detail */}
        <div className="flex flex-col gap-3 mb-4">
          {CHECKLIST_CATEGORIES.map(cat => {
            const catItems = cat.items.map(item => ({
              ...item,
              entry: checklist?.[cat.id]?.[item.id] ?? { status: null, notes: '' },
            }))
            const catFails = catItems.filter(i => i.entry.status === 'fail').length

            return (
              <section key={cat.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-800">{cat.label}</h4>
                  {catFails > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-semibold">{catFails} fail</span>
                  )}
                </div>
                <div className="divide-y divide-slate-100">
                  {catItems.map(item => (
                    <div key={item.id} className="px-4 sm:px-5 py-3">
                      <div className="flex items-start gap-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5 ${
                          item.entry.status ? STATUS_STYLE[item.entry.status] : 'bg-slate-100 text-slate-400'
                        }`}>
                          {item.entry.status ? STATUS_LABEL[item.entry.status] : '—'}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm text-slate-700">{item.label}</p>
                          {item.entry.notes && (
                            <p className="text-xs text-slate-500 mt-1 italic">"{item.entry.notes}"</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        {/* Overall notes */}
        {overallNotes && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Overall Notes</h3>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{overallNotes}</p>
          </div>
        )}

        {/* Fail summary call-out */}
        {fail > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
            <p className="text-sm font-semibold text-red-700 mb-2">Corrective Actions Required</p>
            <ul className="list-disc list-inside space-y-1">
              {CHECKLIST_CATEGORIES.flatMap(cat =>
                cat.items
                  .filter(item => checklist?.[cat.id]?.[item.id]?.status === 'fail')
                  .map(item => {
                    const note = checklist[cat.id][item.id].notes
                    return (
                      <li key={item.id} className="text-sm text-red-700">
                        {item.label}
                        {note && <span className="text-red-500"> — {note}</span>}
                      </li>
                    )
                  })
              )}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2 mt-2">
          {status !== 'complete' && (
            <button
              onClick={onMarkComplete}
              className="w-full py-4 rounded-2xl bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-base transition-colors shadow-sm"
            >
              Mark Inspection Complete
            </button>
          )}
          {status === 'complete' && (
            <div className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-green-100 text-green-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-semibold text-sm">Inspection Complete</span>
            </div>
          )}
          <button
            onClick={onDone}
            className="w-full py-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-base transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
