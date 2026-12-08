import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { kuwaitToday } from '../lib/kuwaitTime.js'
import { describeTrip, splitByDay } from '../lib/tripProgress.js'

async function loadProgress() {
  const today = kuwaitToday()
  const tripsRes = await supabase
    .from('trips')
    .select('id, trip_date, actual_start, schedules(route_id, routes(name)), buses(bus_number)')
    .eq('status', 'active')
    .lte('trip_date', today)
  if (tripsRes.error) throw tripsRes.error
  const trips = tripsRes.data || []
  if (trips.length === 0) return { today: [], earlier: [] }

  const routeIds = [...new Set(trips.map((t) => t.schedules?.route_id).filter(Boolean))]
  const [routeStopsRes, arrivalsRes] = await Promise.all([
    supabase.from('routes_stops').select('id, route_id, sequence_order, stops(name)').in('route_id', routeIds),
    supabase
      .from('trip_stop_updates')
      .select('trips_id, routes_stop_id')
      .in('trips_id', trips.map((t) => t.id))
      .not('actual_arrival_time', 'is', null),
  ])
  if (routeStopsRes.error || arrivalsRes.error) throw routeStopsRes.error || arrivalsRes.error

  const rows = trips.map((t) => describeTrip(t, routeStopsRes.data || [], arrivalsRes.data || []))
  return splitByDay(rows, today)
}

// A new trip_stop_updates row must show within 5 seconds, so reload more often than that.
const REFRESH_MS = 3000

function TripRow({ row, showDate }) {
  return (
    <li className="schedule-departure-item trip-progress-item">
      <div className="trip-progress-head">
        <span className="trip-progress-route">{row.routeName}</span>
        <span className="trip-progress-bus">Bus {row.busNumber}</span>
        <span className="schedule-departure-time">
          {showDate && `${row.tripDate} · `}
          {row.start ?? 'Start not recorded'}
        </span>
      </div>
      <div className="trip-progress-stops">
        <span className="trip-progress-last">{row.lastStop ?? 'Not at the first stop yet'}</span>
        {row.nextStop && <span className="trip-progress-next">Next: {row.nextStop}</span>}
        <Link
          className="btn btn-secondary btn-sm"
          id={`trip-progress-delays-link-${row.id}`}
          to={`/trip-delay-history?tripId=${encodeURIComponent(row.id)}`}
        >
          View delays
        </Link>
      </div>
    </li>
  )
}

function TripProgressPage() {
  const [state, setState] = useState({ loading: true, error: false, today: [], earlier: [] })

  useEffect(() => {
    let isMounted = true
    const refresh = () =>
      loadProgress()
        .then((result) => { if (isMounted) setState({ loading: false, error: false, ...result }) })
        .catch(() => {
          // After the first load, a failed refresh keeps the last list on screen.
          if (isMounted) setState((prev) => (prev.loading ? { loading: false, error: true, today: [], earlier: [] } : prev))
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
    <div className="bus-confirmed-section" id="trip-progress-page">
      <div className="bus-content-intro">
        <h2>Trip progress</h2>
        <p>The last stop each running trip has reached, and the stop it is heading to.</p>
      </div>

      {state.loading && <p>Loading running trips…</p>}

      {state.error && (
        <div className="alert alert-error" role="alert" id="trip-progress-error">
          <div>Running trips could not be loaded.</div>
        </div>
      )}

      {ready && state.today.length === 0 && (
        <div className="schedule-empty-notice" id="trip-progress-none">
          No trips running right now.
        </div>
      )}

      {ready && state.today.length > 0 && (
        <ul className="schedule-departure-list" id="trip-progress-list">
          {state.today.map((row) => <TripRow key={row.id} row={row} />)}
        </ul>
      )}

      {ready && state.earlier.length > 0 && (
        <>
          <h3 className="trip-progress-earlier-heading">Still open from an earlier day</h3>
          <ul className="schedule-departure-list" id="trip-progress-earlier-list">
            {state.earlier.map((row) => <TripRow key={row.id} row={row} showDate />)}
          </ul>
        </>
      )}
    </div>
  )
}

export default TripProgressPage
