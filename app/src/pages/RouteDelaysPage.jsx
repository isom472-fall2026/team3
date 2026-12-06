import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { kuwaitToday } from '../lib/kuwaitTime.js'
import { futureNote, last7Days, routeDelayAverages, undatedNote } from '../lib/routeDelays.js'

async function loadRouteDelays() {
  const today = kuwaitToday()
  const days = last7Days(today)
  const [routes, trips, undatedTrips, futureTrips] = await Promise.all([
    supabase.from('routes').select('id, name'),
    supabase
      .from('trips')
      .select('id, status, trip_date, schedules(route_id)')
      .gte('trip_date', days[days.length - 1])
      .lte('trip_date', today),
    supabase.from('trips').select('id, status, trip_date, schedules(route_id)').is('trip_date', null),
    supabase.from('trips').select('id, status, trip_date, schedules(route_id)').gt('trip_date', today),
  ])
  const failed = [routes, trips, undatedTrips, futureTrips].find((res) => res.error)
  if (failed) throw failed.error

  const allTrips = [...trips.data, ...undatedTrips.data, ...futureTrips.data]
  const tripIds = trips.data.map((t) => t.id)
  let delays = []
  if (tripIds.length > 0) {
    const result = await supabase.from('delay_logs').select('trip_id, delay_minutes').in('trip_id', tripIds)
    if (result.error) throw result.error
    delays = result.data
  }

  return { from: days[days.length - 1], to: today, routes: routeDelayAverages(routes.data, allTrips, delays, today) }
}

// Staff-only: each route's average delay over the last 7 days, to spot unrealistic timetables (#111).
function RouteDelaysPage() {
  const [state, setState] = useState({ loading: true, error: false, data: null })

  useEffect(() => {
    let isMounted = true
    loadRouteDelays()
      .then((data) => { if (isMounted) setState({ loading: false, error: false, data }) })
      .catch(() => { if (isMounted) setState({ loading: false, error: true, data: null }) })
    return () => { isMounted = false }
  }, [])

  return (
    <div className="bus-confirmed-section" id="route-delays-page">
      <div className="bus-content-intro">
        <h2>Route delays</h2>
        <p>
          Each route's average delay over the last 7 days
          {state.data ? ` (${state.data.from} to ${state.data.to}, Kuwait time)` : ''}: for each trip, its
          largest recorded delay.
        </p>
      </div>

      {state.loading && <p>Loading route delays…</p>}

      {state.error && (
        <div className="alert alert-error" role="alert" id="route-delays-error">
          <div>Route delays could not be loaded. Try again.</div>
        </div>
      )}

      {state.data && (
        <div className="table-responsive">
          <table className="trips-table" id="route-delays-table">
            <thead>
              <tr>
                <th scope="col">Route</th>
                <th scope="col">Average delay</th>
                <th scope="col">Trips</th>
              </tr>
            </thead>
            <tbody>
              {state.data.routes.map((r) => (
                <tr key={r.id} data-route-id={r.id}>
                  <td>
                    {r.name}
                    {r.undated > 0 && (
                      <div className="dashboard-not-enough" id={`route-undated-${r.id}`}>{undatedNote(r.undated)}</div>
                    )}
                    {r.future > 0 && (
                      <div className="dashboard-not-enough" id={`route-future-${r.id}`}>{futureNote(r.future)}</div>
                    )}
                  </td>
                  {r.trips > 0 ? (
                    <>
                      <td>{r.average} min</td>
                      <td>{r.trips}</td>
                    </>
                  ) : (
                    <td colSpan="2" className="dashboard-not-enough" id={`route-no-trips-${r.id}`}>No trips</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default RouteDelaysPage
