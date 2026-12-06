import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { kuwaitClock, kuwaitToday } from '../lib/kuwaitTime.js'
import { busesOnTheWay, bySoonest, estimateFor, latestDelayMinutes } from '../lib/busesToStop.js'

async function loadBusesToStop(stopId) {
  const [stop, routeStops, trips] = await Promise.all([
    supabase.from('stops').select('id, name').eq('id', stopId).single(),
    supabase.from('routes_stops').select('id, route_id').eq('stop_id', stopId),
    supabase
      .from('trips')
      .select('id, status, schedule_id, trip_date, buses(bus_number), schedules(route_id, routes(name))')
      .eq('status', 'active')
      .eq('trip_date', kuwaitToday()),
  ])
  const failed = [stop, routeStops, trips].find((r) => r.error)
  if (failed) throw failed.error

  const routeStopIds = routeStops.data.map((rs) => rs.id)
  const tripIds = trips.data.map((t) => t.id)
  if (routeStopIds.length === 0 || tripIds.length === 0) return { stop: stop.data, buses: [] }

  const scheduleIds = [...new Set(trips.data.map((t) => t.schedule_id))]
  const [updates, stopTimes, delays] = await Promise.all([
    supabase
      .from('trip_stop_updates')
      .select('trips_id, routes_stop_id, actual_arrival_time')
      .in('trips_id', tripIds)
      .in('routes_stop_id', routeStopIds),
    supabase
      .from('scheduled_stop_times')
      .select('schedule_id, route_stop_id, expected_arrival_time')
      .in('schedule_id', scheduleIds)
      .in('route_stop_id', routeStopIds),
    supabase
      .from('delay_logs')
      .select('trip_id, delay_minutes, logged_at')
      .in('trip_id', tripIds),
  ])
  const failedDetail = [updates, stopTimes, delays].find((r) => r.error)
  if (failedDetail) throw failedDetail.error

  const buses = busesOnTheWay(routeStops.data, trips.data, updates.data)
    .map((bus) => ({
      ...bus,
      estimate: estimateFor(bus, stopTimes.data, delays.data),
      // No delay was added, so the time shown is the timetable time and is labelled as such.
      scheduled: latestDelayMinutes(bus.trip.id, delays.data) === 0,
    }))
    .sort(bySoonest)
  return { stop: stop.data, buses }
}

// A new arrival or delay must show within 5 seconds, so reload more often than that,
// as Not started (#108) does.
const REFRESH_MS = 3000

// Every bus coming to the stop chosen on the Stops page (#46).
function BusesToStopPage() {
  const [searchParams] = useSearchParams()
  const stopId = searchParams.get('stop')
  const [result, setResult] = useState({ stopId: null, data: null, error: false })

  useEffect(() => {
    if (!stopId) return
    let isMounted = true
    const refresh = () =>
      loadBusesToStop(stopId)
        .then((data) => { if (isMounted) setResult({ stopId, data, error: false }) })
        .catch(() => {
          // After the first load, a failed refresh keeps the last list on screen.
          if (isMounted) setResult((prev) => (prev.stopId === stopId ? prev : { stopId, data: null, error: true }))
        })
    refresh()
    const id = setInterval(refresh, REFRESH_MS)
    return () => {
      isMounted = false
      clearInterval(id)
    }
  }, [stopId])

  if (!stopId) {
    return (
      <div className="bus-confirmed-section" id="buses-to-stop-page">
        <div className="bus-content-intro">
          <h2>Buses on the way</h2>
          <p>Choose a stop on the <Link to="/stops">Stops</Link> page to see the buses coming to it.</p>
        </div>
      </div>
    )
  }

  const loaded = result.stopId === stopId

  return (
    <div className="bus-confirmed-section" id="buses-to-stop-page">
      <div className="bus-content-intro">
        <h2>Buses on the way{loaded && result.data ? ` to ${result.data.stop.name}` : ''}</h2>
        <p><Link to="/stops">Choose another stop</Link></p>
      </div>

      {!loaded && <p>Loading buses…</p>}

      {loaded && result.error && (
        <div className="alert alert-error" role="alert" id="buses-to-stop-error">
          <div>Buses could not be loaded. Try again.</div>
        </div>
      )}

      {loaded && result.data && result.data.buses.length === 0 && (
        <p className="schedule-empty-notice" id="buses-to-stop-empty">No buses on the way to this stop.</p>
      )}

      {loaded && result.data && result.data.buses.length > 0 && (
        <ul className="schedule-departure-list" id="buses-to-stop-list">
          {result.data.buses.map(({ trip, estimate, scheduled }) => (
            <li key={trip.id} className="schedule-departure-item" data-trip-id={trip.id}>
              <span>Bus {trip.buses?.bus_number}</span>
              <span>{trip.schedules?.routes?.name}</span>
              {estimate ? (
                <span className="trip-arrivals-time">
                  {kuwaitClock(estimate)}
                  {scheduled && <span className="trip-arrivals-none"> · Scheduled time</span>}
                </span>
              ) : (
                <span className="trip-arrivals-none">No estimate</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default BusesToStopPage
