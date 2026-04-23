export const CHECKLIST_CATEGORIES = [
  {
    id: 'perimeter',
    label: 'Perimeter Controls',
    items: [
      { id: 'silt-fence', label: 'Silt fence installed and properly staked' },
      { id: 'inlet-protection', label: 'Inlet protection in place at all storm drains' },
      { id: 'sediment-basin', label: 'Sediment basin / trap functioning properly' },
      { id: 'check-dams', label: 'Check dams installed in swales and channels' },
      { id: 'wattle', label: 'Fiber wattles / berms properly placed' },
    ],
  },
  {
    id: 'stabilization',
    label: 'Site Stabilization',
    items: [
      { id: 'temp-seeding', label: 'Temporary seeding and/or mulch applied to bare areas' },
      { id: 'perm-seeding', label: 'Permanent seeding / vegetation established where required' },
      { id: 'ercp', label: 'Rolled erosion control products (RECP) installed on slopes' },
      { id: 'slope-stable', label: 'Slopes ≥ 3:1 adequately stabilized' },
      { id: 'disturbed-areas', label: 'All disturbed areas within 14 days of final grading' },
    ],
  },
  {
    id: 'drainage',
    label: 'Drainage & Stormwater Flow',
    items: [
      { id: 'positive-drain', label: 'Positive drainage maintained away from structures' },
      { id: 'no-ponding', label: 'No excessive ponding in active work areas' },
      { id: 'diversions', label: 'Diversion channels/berms functioning and clear' },
      { id: 'grade-stable', label: 'Graded areas stable with no rill/gully erosion' },
    ],
  },
  {
    id: 'outfalls',
    label: 'Stormwater Outfalls & Discharges',
    items: [
      { id: 'no-unauth', label: 'No unauthorized discharges to waterways or wetlands' },
      { id: 'outfall-stable', label: 'Outfall channels are stable, no scour or erosion' },
      { id: 'energy-diss', label: 'Energy dissipators / riprap installed at outfalls' },
      { id: 'turbidity', label: 'Discharge not visibly turbid or discolored' },
    ],
  },
  {
    id: 'housekeeping',
    label: 'Good Housekeeping',
    items: [
      { id: 'stockpiles', label: 'Stockpiles contained with silt fence or cover' },
      { id: 'concrete-washout', label: 'Concrete washout area established and signed' },
      { id: 'fueling', label: 'Fueling and maintenance areas with secondary containment' },
      { id: 'spill-kit', label: 'Spill kit on site and accessible' },
      { id: 'litter', label: 'Litter and construction debris controlled' },
      { id: 'material-storage', label: 'Materials and chemicals stored away from drainage paths' },
    ],
  },
  {
    id: 'documentation',
    label: 'Permits & Documentation',
    items: [
      { id: 'npdes-posted', label: 'NPDES permit number posted on site' },
      { id: 'swppp-onsite', label: 'SWPPP on site and available for review' },
      { id: 'swppp-current', label: 'SWPPP current and reflects site conditions' },
      { id: 'prev-reports', label: 'Previous inspection reports available on site' },
      { id: 'corrective', label: 'All previous corrective actions completed' },
    ],
  },
]

export function buildBlankChecklist() {
  const checklist = {}
  for (const cat of CHECKLIST_CATEGORIES) {
    checklist[cat.id] = {}
    for (const item of cat.items) {
      checklist[cat.id][item.id] = { status: null, notes: '' }
    }
  }
  return checklist
}
