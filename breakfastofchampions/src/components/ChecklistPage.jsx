import { useState } from 'react'
import { CHECKLIST_CATEGORIES } from '../data/checklist'

const STATUS_CONFIG = {
  pass: { label: 'Pass', short: 'P', ring: 'ring-2 ring-green-500', bg: 'bg-green-500 text-white', text: 'text-green-700' },
  fail: { label: 'Fail', short: 'F', ring: 'ring-2 ring-red-500', bg: 'bg-red-500 text-white', text: 'text-red-700' },
  na:   { label: 'N/A',  short: 'N', ring: 'ring-2 ring-slate-400', bg: 'bg-slate-400 text-white', text: 'text-slate-500' },
}

function StatusButton({ value, active, onClick }) {
  const cfg = STATUS_CONFIG[value]
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
        active
          ? `${cfg.bg} border-transparent`
          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'
      }`}
    >
      {cfg.label}
    </button>
  )
}

function ChecklistItem({ item, entry, onChange }) {
  const [expanded, setExpanded] = useState(entry.status === 'fail')

  const handleStatus = (status) => {
    const next = entry.status === status ? null : status
    onChange({ ...entry, status: next })
    if (next === 'fail') setExpanded(true)
  }

  const handleNotes = (notes) => {
    onChange({ ...entry, notes })
  }

  const statusCfg = entry.status ? STATUS_CONFIG[entry.status] : null

  return (
    <div className={`rounded-xl border transition-colors ${
      entry.status === 'fail' ? 'border-red-200 bg-red-50' :
      entry.status === 'pass' ? 'border-green-100 bg-green-50/50' :
      entry.status === 'na'   ? 'border-slate-100 bg-slate-50/50' :
      'border-slate-200 bg-white'
    }`}>
      <div className="p-3 sm:p-4">
        <div className="flex items-start gap-3">
          {/* Status indicator dot */}
          <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
            entry.status === 'pass' ? 'bg-green-500' :
            entry.status === 'fail' ? 'bg-red-500' :
            entry.status === 'na'   ? 'bg-slate-400' :
            'bg-slate-200'
          }`} />

          <div className="flex-1 min-w-0">
            <p className={`text-sm leading-snug ${statusCfg ? statusCfg.text : 'text-slate-700'} font-medium`}>
              {item.label}
            </p>

            {/* Status buttons */}
            <div className="flex gap-2 mt-2.5">
              {Object.keys(STATUS_CONFIG).map(s => (
                <StatusButton
                  key={s}
                  value={s}
                  active={entry.status === s}
                  onClick={() => handleStatus(s)}
                />
              ))}

              {/* Notes toggle */}
              <button
                type="button"
                onClick={() => setExpanded(e => !e)}
                className={`ml-auto px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                  expanded || entry.notes
                    ? 'text-blue-600 bg-blue-50 border border-blue-200'
                    : 'text-slate-400 border border-slate-200 hover:border-slate-400 hover:text-slate-600'
                }`}
              >
                {entry.notes ? 'Note ✓' : 'Add note'}
              </button>
            </div>

            {/* Notes textarea */}
            {expanded && (
              <textarea
                className="mt-2.5 w-full text-sm rounded-lg border border-slate-200 bg-white px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none transition"
                rows={2}
                placeholder="Add a note for this item…"
                value={entry.notes}
                onChange={e => handleNotes(e.target.value)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function CategorySection({ category, checklist, onChange }) {
  const items = category.items
  const statuses = items.map(i => checklist[i.id]?.status)
  const answered = statuses.filter(Boolean).length
  const failed = statuses.filter(s => s === 'fail').length

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800 text-sm">{category.label}</h3>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {failed > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-semibold">{failed} fail</span>
          )}
          <span>{answered}/{items.length}</span>
        </div>
      </div>
      <div className="p-3 sm:p-4 flex flex-col gap-2">
        {items.map(item => (
          <ChecklistItem
            key={item.id}
            item={item}
            entry={checklist[item.id] ?? { status: null, notes: '' }}
            onChange={(updated) => onChange(item.id, updated)}
          />
        ))}
      </div>
    </section>
  )
}

export default function ChecklistPage({ checklist, overallNotes, onChecklistChange, onNotesChange, onBack, onFinish }) {
  const totalItems = CHECKLIST_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0)
  const answered = CHECKLIST_CATEGORIES.reduce((sum, c) =>
    sum + c.items.filter(i => checklist?.[c.id]?.[i.id]?.status != null).length, 0)
  const pct = Math.round((answered / totalItems) * 100)

  const handleChange = (catId, itemId, updated) => {
    onChecklistChange({
      ...checklist,
      [catId]: {
        ...checklist[catId],
        [itemId]: updated,
      },
    })
  }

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
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Step 2 of 3</p>
            <h2 className="text-xl font-bold text-slate-800">Inspection Checklist</h2>
          </div>
        </div>

        {/* Step indicator + progress */}
        <div className="flex gap-1.5 mb-2">
          <div className="h-1 flex-1 rounded-full bg-blue-500" />
          <div className="h-1 flex-1 rounded-full bg-blue-500" />
          <div className="h-1 flex-1 rounded-full bg-slate-200" />
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 mb-6">
          <span>{answered} of {totalItems} items answered</span>
          <span>{pct}% complete</span>
        </div>

        {/* Categories */}
        <div className="flex flex-col gap-4">
          {CHECKLIST_CATEGORIES.map(cat => (
            <CategorySection
              key={cat.id}
              category={cat}
              checklist={checklist?.[cat.id] ?? {}}
              onChange={(itemId, updated) => handleChange(cat.id, itemId, updated)}
            />
          ))}

          {/* Overall notes */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
            <h3 className="font-semibold text-slate-800 text-sm mb-3">Overall Notes</h3>
            <textarea
              className="w-full text-sm rounded-xl border border-slate-200 px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none transition"
              rows={4}
              placeholder="General observations, corrective actions required, follow-up items…"
              value={overallNotes}
              onChange={e => onNotesChange(e.target.value)}
            />
          </section>
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={onFinish}
            className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base transition-colors shadow-sm"
          >
            View Summary
          </button>
          <p className="text-center text-xs text-slate-400">Progress is saved automatically</p>
        </div>
      </div>
    </div>
  )
}
