// Today's active trips still coming to one stop (#109). Returns one row per trip,
// with the route_stops row the bus has not reached yet.
export function busesOnTheWay(routeStopsAtStop, trips, updates) {
  const arrived = new Set(
    (updates || [])
      .filter((u) => u.actual_arrival_time)
      .map((u) => `${u.trips_id}|${u.routes_stop_id}`),
  )

  return (trips || []).flatMap((trip) => {
    const routeId = trip.schedules?.route_id
    // A loop route can pass the same stop twice; the bus is still coming while either visit is ahead.
    const ahead = (routeStopsAtStop || []).find(
      (rs) => rs.route_id === routeId && !arrived.has(`${trip.id}|${rs.id}`),
    )
    return ahead ? [{ trip, routeStopId: ahead.id }] : []
  })
}
