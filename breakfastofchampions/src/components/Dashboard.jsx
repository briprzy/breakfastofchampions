import { CHECKLIST_CATEGORIES } from '../data/checklist'

function inspectionStats(checklist) {
  let pass = 0, fail = 0, na = 0, total = 0
  for (const cat of CHECKLIST_CATEGORIES) {
    for (const item of cat.items) {
      total++
      const s = checklist?.[cat.id]?.[item.id]?.status
      if (s === 'pass') pass++
      else if (s === 'fail') fail++
      else if (s === 'na') na++
    }
  }
  return { pass, fail, na, total, answered: pass + fail + na }
}

function StatusBadge({ status }) {
  if (status === 'complete')
    return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Complete</span>
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Draft</span>
}

function InspectionCard({ inspection, onOpen, onDelete }) {
  const { pass, fail, na, total, answered } = inspectionStats(inspection.checklist)
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0
  const date = inspection.siteDetails.date
    ? new Date(inspection.siteDetails.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—'

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <button
        onClick={() => onOpen(inspection.id)}
        className="w-full text-left p-4 sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-800 text-base truncate">
                {inspection.siteDetails.siteName || 'Untitled Site'}
              </h3>
              <StatusBadge status={inspection.status} />
            </div>
            {inspection.siteDetails.address && (
              <p className="text-sm text-slate-500 mt-0.5 truncate">{inspection.siteDetails.address}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 flex-wrap">
              <span>{date}</span>
              {inspection.siteDetails.inspectorName && (
                <span className="before:content-['·'] before:mr-2">{inspection.siteDetails.inspectorName}</span>
              )}
            </div>
          </div>
          <svg className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Progress</span>
            <span>{answered}/{total} items</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          {answered > 0 && (
            <div className="flex gap-3 mt-2 text-xs">
              {pass > 0 && <span className="text-green-600 font-medium">{pass} Pass</span>}
              {fail > 0 && <span className="text-red-600 font-medium">{fail} Fail</span>}
              {na > 0 && <span className="text-slate-400 font-medium">{na} N/A</span>}
            </div>
          )}
        </div>
      </button>

      <div className="px-4 sm:px-5 pb-4 border-t border-slate-100 pt-3 flex justify-end">
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(inspection.id) }}
          className="text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default function Dashboard({ inspections, onNew, onOpen, onDelete }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Site Inspections</h1>
          </div>
          <p className="text-sm text-slate-500 ml-12">Erosion control &amp; stormwater compliance</p>
        </div>

        {/* New inspection button */}
        <button
          onClick={onNew}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base transition-colors shadow-sm mb-6"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Inspection
        </button>

        {/* List */}
        {inspections.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="font-medium">No inspections yet</p>
            <p className="text-sm mt-1">Tap "New Inspection" to get started.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {inspections.map(insp => (
              <InspectionCard
                key={insp.id}
                inspection={insp}
                onOpen={onOpen}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
