import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { kuwaitToday } from '../lib/kuwaitTime.js'
import { LATE_MINUTES, findLateTrips } from '../lib/lateTrips.js'

async function loadLateTrips() {
  const tripsRes = await supabase
    .from('trips')
    .select('id, status, buses(bus_number), schedules(route_id, routes(name))')
    .eq('status', 'active')
    .eq('trip_date', kuwaitToday())
  if (tripsRes.error) throw tripsRes.error
  const trips = tripsRes.data || []
  if (trips.length === 0) return []

  const delaysRes = await supabase
    .from('delay_logs')
    .select('trip_id, routes_stop_id, delay_minutes, logged_at, routes_stops(route_id, stops(name))')
    .in('trip_id', trips.map((t) => t.id))
  if (delaysRes.error) throw delaysRes.error

  return findLateTrips(trips, delaysRes.data || [])
}

// A trip must join the list within 5 seconds of its delay_logs row reaching 10, so reload more often than that.
const REFRESH_MS = 3000

// Staff-only (#92): today's running trips that are 10 or more minutes late.
function LateTripsPage() {
  const [state, setState] = useState({ loading: true, error: false, rows: [] })

  useEffect(() => {
    let isMounted = true
    const refresh = () =>
      loadLateTrips()
        .then((rows) => { if (isMounted) setState({ loading: false, error: false, rows }) })
        .catch(() => {
          // After the first load, a failed refresh keeps the last list on screen.
          if (isMounted) setState((prev) => (prev.loading ? { loading: false, error: true, rows: [] } : prev))
        })
    refresh()
    const id = setInterval(refresh, REFRESH_MS)
    return () => {
      isMounted = false
      clearInterval(id)
    }
  }, [])

  const ready = !state.loading && !state.error

  return (
    <div className="bus-confirmed-section" id="late-trips-page">
      <div className="bus-content-intro">
        <h2>Late trips</h2>
        <p>Today's running trips that are {LATE_MINUTES} or more minutes late. Choose one to see it on the map.</p>
      </div>

      {state.loading && <p>Loading running trips…</p>}

      {state.error && (
        <div className="alert alert-error" role="alert" id="late-trips-error">
          <div>Late trips could not be loaded.</div>
        </div>
      )}

      {ready && state.rows.length === 0 && (
        <div className="schedule-empty-notice" id="late-trips-none">
          No trips are {LATE_MINUTES} minutes late.
        </div>
      )}

      {ready && state.rows.length > 0 && (
        <ul className="schedule-departure-list" id="late-trips-list">
          {state.rows.map((row) => (
            <li key={row.tripId} className="schedule-departure-item late-trip-item" data-trip-id={row.tripId}>
              <Link className="late-trip-link" to={`/map?trip=${row.tripId}`}>
                <span className="late-trip-bus">Bus {row.busNumber}</span>
                <span className="late-trip-route">{row.routeName}</span>
                <span className="late-trip-delay">{row.delayMinutes} min late</span>
                <span className="late-trip-stop">{row.stop}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LateTripsPage
