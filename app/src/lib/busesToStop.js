// Today's active trips still coming to one stop (#109). Returns one row per trip,
// with the route_stops row the bus has not reached yet.
export function busesOnTheWay(routeStopsAtStop, trips, updates) {
  const arrived = new Set(
    (updates || [])
      .filter((u) => u.actual_arrival_time)
      .map((u) => `${u.trips_id}|${u.routes_stop_id}`),
  )

  return (trips || []).flatMap((trip) => {
    // Exactly 'active': a status written any other way ('Active') is not a running trip.
    if (trip.status !== 'active') return []
    const routeId = trip.schedules?.route_id
    // A loop route can pass the same stop twice; the bus is still coming while either visit is ahead.
    const ahead = (routeStopsAtStop || []).find(
      (rs) => rs.route_id === routeId && !arrived.has(`${trip.id}|${rs.id}`),
    )
    return ahead ? [{ trip, routeStopId: ahead.id }] : []
  })
}

// Newest first; a row with no logged_at cannot be placed in time, so it goes last (as in #32).
function byNewest(a, b) {
  if (!a.logged_at) return b.logged_at ? 1 : 0
  if (!b.logged_at) return -1
  return Date.parse(b.logged_at) - Date.parse(a.logged_at)
}

// The same "latest delay" rule as #32: the newest row wins, and only a positive delay moves the time.
export function latestDelayMinutes(tripId, delays) {
  const latest = (delays || []).filter((d) => d.trip_id === tripId).sort(byNewest)[0]
  return latest?.delay_minutes > 0 ? latest.delay_minutes : 0
}

// Timetable times are Kuwait local time on the trip's date; Kuwait is UTC+3 all year.
function kuwaitInstant(tripDate, time) {
  return new Date(`${tripDate}T${time.slice(0, 8)}+03:00`)
}

// expected_arrival_time at this stop plus the trip's latest delay, or null when there is no time.
export function estimateFor({ trip, routeStopId }, stopTimes, delays) {
  const expected = (stopTimes || []).find(
    (st) => st.schedule_id === trip.schedule_id && st.route_stop_id === routeStopId,
  )?.expected_arrival_time
  if (!expected) return null
  const delay = latestDelayMinutes(trip.id, delays)
  return new Date(kuwaitInstant(trip.trip_date, expected).getTime() + delay * 60000)
}

// Soonest first; a bus with no estimate cannot be placed in time, so it goes last.
export function bySoonest(a, b) {
  if (!a.estimate) return b.estimate ? 1 : 0
  if (!b.estimate) return -1
  return a.estimate - b.estimate
}
