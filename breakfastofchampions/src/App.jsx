import { useState } from 'react'
import { useInspections } from './hooks/useInspections'
import Dashboard from './components/Dashboard'
import SiteDetailsForm from './components/SiteDetailsForm'
import ChecklistPage from './components/ChecklistPage'
import SummaryPage from './components/SummaryPage'

// view: 'dashboard' | 'site-details' | 'checklist' | 'summary'
export default function App() {
  const { inspections, createInspection, updateInspection, deleteInspection, getInspection } = useInspections()
  const [view, setView] = useState('dashboard')
  const [activeId, setActiveId] = useState(null)

  const active = activeId ? getInspection(activeId) : null

  const handleNew = () => {
    const id = createInspection()
    setActiveId(id)
    setView('site-details')
  }

  const handleOpen = (id) => {
    setActiveId(id)
    const insp = inspections.find(i => i.id === id)
    if (insp?.status === 'complete') {
      setView('summary')
    } else {
      setView('site-details')
    }
  }

  const handleDelete = (id) => {
    if (!window.confirm('Delete this inspection?')) return
    deleteInspection(id)
    if (activeId === id) {
      setActiveId(null)
      setView('dashboard')
    }
  }

  const updateSiteDetails = (siteDetails) => {
    updateInspection(activeId, { siteDetails })
  }

  const updateChecklist = (checklist) => {
    updateInspection(activeId, { checklist })
  }

  const updateNotes = (overallNotes) => {
    updateInspection(activeId, { overallNotes })
  }

  const markComplete = () => {
    updateInspection(activeId, { status: 'complete' })
  }

  if (view === 'dashboard') {
    return (
      <Dashboard
        inspections={inspections}
        onNew={handleNew}
        onOpen={handleOpen}
        onDelete={handleDelete}
      />
    )
  }

  if (!active) {
    setView('dashboard')
    return null
  }

  if (view === 'site-details') {
    return (
      <SiteDetailsForm
        siteDetails={active.siteDetails}
        onChange={updateSiteDetails}
        onNext={() => setView('checklist')}
        onBack={() => setView('dashboard')}
      />
    )
  }

  if (view === 'checklist') {
    return (
      <ChecklistPage
        checklist={active.checklist}
        overallNotes={active.overallNotes}
        onChecklistChange={updateChecklist}
        onNotesChange={updateNotes}
        onBack={() => setView('site-details')}
        onFinish={() => setView('summary')}
      />
    )
  }

  if (view === 'summary') {
    return (
      <SummaryPage
        inspection={active}
        onBack={() => setView('checklist')}
        onMarkComplete={markComplete}
        onDone={() => setView('dashboard')}
      />
    )
  }

  return null
}
