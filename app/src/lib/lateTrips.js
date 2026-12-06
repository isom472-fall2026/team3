// A trip is listed once its latest delay reaches this many minutes (#92).
export const LATE_MINUTES = 10

export const STOP_NOT_RECORDED = 'Stop not recorded'
export const STOP_NOT_ON_ROUTE = 'Stop not on this route'

// Newest first; a row with no logged_at cannot be placed in time, so it goes last (as in #32).
function byNewest(a, b) {
  if (!a.logged_at) return b.logged_at ? 1 : 0
  if (!b.logged_at) return -1
  return Date.parse(b.logged_at) - Date.parse(a.logged_at)
}

// The geofence trigger only logs at stops on the trip's route, but a row written by hand
// can point anywhere, so the stop is checked against the trip's route before it is named.
function stopLabel(delay, routeId) {
  if (!delay.routes_stop_id) return STOP_NOT_RECORDED
  const routeStop = delay.routes_stops
  if (!routeStop || routeStop.route_id !== routeId) return STOP_NOT_ON_ROUTE
  return routeStop.stops?.name?.trim() || 'Unnamed stop'
}

// Today's active trips whose latest delay is LATE_MINUTES or more, most late first.
// trips: id, status, buses(bus_number), schedules(route_id, routes(name))
// delays: trip_id, routes_stop_id, delay_minutes, logged_at, routes_stops(route_id, stops(name))
export function findLateTrips(trips, delays) {
  return (trips || [])
    // Exactly 'active', as in #98: a status written any other way is not a running trip.
    .filter((trip) => trip.status === 'active')
    .flatMap((trip) => {
      const latest = (delays || [])
        .filter((d) => d.trip_id === trip.id && d.delay_minutes !== null && d.delay_minutes !== undefined)
        .sort(byNewest)[0]
      if (!latest || latest.delay_minutes < LATE_MINUTES) return []
      const routeId = trip.schedules?.route_id ?? null
      return [{
        tripId: trip.id,
        busNumber: trip.buses?.bus_number ?? '?',
        routeName: trip.schedules?.routes?.name?.trim() || 'Unnamed route',
        delayMinutes: latest.delay_minutes,
        stop: stopLabel(latest, routeId),
      }]
    })
    .sort((a, b) => b.delayMinutes - a.delayMinutes
      || String(a.busNumber).localeCompare(String(b.busNumber), undefined, { numeric: true }))
}
