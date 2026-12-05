import { kuwaitClock } from './kuwaitTime.js'

// One row per active trip: where it has got on its route (#83).
// routeStops: routes_stops rows with stops(name); arrivals: trip_stop_updates rows
// that have an actual_arrival_time.
export function describeTrip(trip, routeStops, arrivals) {
  const stops = routeStops
    .filter((rs) => rs.route_id === trip.schedules?.route_id)
    .sort((a, b) => a.sequence_order - b.sequence_order)
  const reached = new Set(arrivals.filter((u) => u.trips_id === trip.id).map((u) => u.routes_stop_id))

  // The furthest stop reached counts, even if the geofence missed one before it.
  const lastIndex = stops.reduce((last, rs, i) => (reached.has(rs.id) ? i : last), -1)
  const next = stops[lastIndex + 1]

  return {
    id: trip.id,
    tripDate: trip.trip_date,
    routeName: trip.schedules?.routes?.name || 'Unnamed route',
    busNumber: trip.buses?.bus_number ?? '—',
    start: trip.actual_start ? kuwaitClock(trip.actual_start) : null,
    lastStop: lastIndex >= 0 ? stops[lastIndex].stops?.name : null,
    nextStop: next ? next.stops?.name : null,
  }
}

export function splitByDay(rows, today) {
  const byRoute = (a, b) => a.routeName.localeCompare(b.routeName) || String(a.busNumber).localeCompare(String(b.busNumber))
  return {
    today: rows.filter((r) => r.tripDate === today).sort(byRoute),
    earlier: rows
      .filter((r) => r.tripDate < today)
      .sort((a, b) => a.tripDate.localeCompare(b.tripDate) || byRoute(a, b)),
  }
}
