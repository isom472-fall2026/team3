// The last 7 days as #111 defines them: today plus the 6 days before it, as YYYY-MM-DD.
export function last7Days(today) {
  const [y, m, d] = today.split('-').map(Number)
  return Array.from({ length: 7 }, (_, i) =>
    new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10),
  )
}

// Only trips that ran or are running count; a cancelled or not-started trip has no delay to measure.
const COUNTED_STATUSES = ['completed', 'active']

// Each route's average of its trips' largest delay over the last 7 days (#111).
export function routeDelayAverages(routes, trips, delays, today) {
  const days = new Set(last7Days(today))

  const largestDelay = new Map()
  for (const d of delays || []) {
    largestDelay.set(d.trip_id, Math.max(largestDelay.get(d.trip_id) ?? 0, d.delay_minutes))
  }

  return (routes || []).map((route) => {
    const routeTrips = (trips || []).filter(
      (t) =>
        t.schedules?.route_id === route.id &&
        COUNTED_STATUSES.includes(t.status) &&
        days.has(t.trip_date),
    )
    // A trip with no delay_logs row ran on time, so it counts as 0 rather than being left out.
    const total = routeTrips.reduce((sum, t) => sum + (largestDelay.get(t.id) ?? 0), 0)
    return {
      id: route.id,
      name: route.name,
      trips: routeTrips.length,
      average: routeTrips.length > 0 ? Math.round(total / routeTrips.length) : null,
    }
  }).sort(byLargestAverage)
}

// Largest average first; a route with no trips has no average, so it goes last. Ties go A to Z.
function byLargestAverage(a, b) {
  if (a.average !== b.average) {
    if (a.average === null) return 1
    if (b.average === null) return -1
    return b.average - a.average
  }
  return (a.name ?? '').localeCompare(b.name ?? '', undefined, { sensitivity: 'base' })
}
