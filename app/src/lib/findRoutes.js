export const SAME_STOP = 'Pick two different stops.'
export const NO_ROUTE = 'No direct route between these stops.'
export const LOAD_ERROR = 'Routes could not be loaded. Try again.'

export function byName(a, b) {
  return a.localeCompare(b, undefined, { sensitivity: 'base' })
}

// Every stop, A to Z, for the "From" and "To" lists.
export function sortStops(stops) {
  return [...(stops || [])].sort((a, b) => byName(a.name ?? '', b.name ?? ''))
}

// Active routes that stop at "From" and later at "To". A route stopping at "To"
// before "From" runs the other way for this trip, so it is left out.
// Returns { message, routes }.
export function findRoutes(fromId, toId, routes, routeStops) {
  if (fromId === toId) return { message: SAME_STOP, routes: [] }

  const found = (routes || []).filter((route) => {
    if (route.is_active !== true) return false
    const on = (stopId) =>
      (routeStops || []).filter((rs) => rs.route_id === route.id && rs.stop_id === stopId).map((rs) => rs.sequence_order)
    const fromOrders = on(fromId)
    const toOrders = on(toId)
    return fromOrders.some((f) => toOrders.some((t) => f < t))
  })

  if (found.length === 0) return { message: NO_ROUTE, routes: [] }
  return { message: '', routes: found.sort((a, b) => byName(a.name ?? '', b.name ?? '')) }
}
