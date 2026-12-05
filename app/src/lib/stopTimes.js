import { kuwaitClock } from './kuwaitTime.js'

// YYYY-MM-DD, `days` before the given YYYY-MM-DD date.
export function daysBefore(date, days) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

function minutesOfDay(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

// Both times are compared as the HH:MM shown on screen, so the difference always
// matches what the coordinator reads.
function formatDifference(scheduled, actual) {
  const diff = minutesOfDay(actual) - minutesOfDay(scheduled)
  if (diff > 0) return `+${diff} min`
  if (diff < 0) return `−${-diff} min`
  return '0 min'
}

// One row per stop on the trip's route, in route order (#85).
export function compareStops(routeStops, stopTimes, updates) {
  return [...routeStops]
    .sort((a, b) => a.sequence_order - b.sequence_order)
    .map((rs) => {
      const expected = stopTimes.find((st) => st.route_stop_id === rs.id)?.expected_arrival_time
      const arrival = updates.find((u) => u.routes_stop_id === rs.id)?.actual_arrival_time
      const scheduled = expected ? expected.slice(0, 5) : null
      const actual = arrival ? kuwaitClock(arrival) : null
      return {
        id: rs.id,
        name: rs.stops?.name || 'Unnamed stop',
        scheduled,
        actual,
        difference: scheduled && actual ? formatDifference(scheduled, actual) : null,
      }
    })
}
