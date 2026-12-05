import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { kuwaitToday } from '../lib/kuwaitTime.js'
import { compareStops, daysBefore } from '../lib/stopTimes.js'

function tripLabel(trip) {
  const route = trip.schedules?.routes?.name || 'Unnamed route'
  const time = trip.schedules?.planned_start_time?.slice(0, 5) || '—'
  const bus = trip.buses?.bus_number
  return `${trip.trip_date} · ${route} — ${time}${bus ? ` · Bus ${bus}` : ''}`
}

async function loadTrip(trip) {
  if (trip.status === 'cancelled') return { cancelled: true, stops: [] }

  const [routeStops, stopTimes, updates] = await Promise.all([
    supabase
      .from('routes_stops')
      .select('id, sequence_order, stops(name)')
      .eq('route_id', trip.schedules?.route_id),
    supabase
      .from('scheduled_stop_times')
      .select('route_stop_id, expected_arrival_time')
      .eq('schedule_id', trip.schedule_id),
    supabase
      .from('trip_stop_updates')
      .select('routes_stop_id, actual_arrival_time')
      .eq('trips_id', trip.id),
  ])
  const failed = [routeStops, stopTimes, updates].find((r) => r.error)
  if (failed) throw failed.error

  return { cancelled: false, stops: compareStops(routeStops.data, stopTimes.data, updates.data) }
}

function TripStops({ trip }) {
  const [result, setResult] = useState({ tripId: null, data: null, error: false })

  useEffect(() => {
    let isMounted = true
    loadTrip(trip)
      .then((data) => { if (isMounted) setResult({ tripId: trip.id, data, error: false }) })
      .catch(() => { if (isMounted) setResult({ tripId: trip.id, data: null, error: true }) })
    return () => { isMounted = false }
  }, [trip])

  if (result.tripId !== trip.id) return <p>Loading stops…</p>

  if (result.error) {
    return (
      <div className="alert alert-error" role="alert" id="stop-times-error">
        <div>Stop times could not be loaded. Please try again.</div>
      </div>
    )
  }

  if (result.data.cancelled) {
    return <div className="schedule-empty-notice" id="stop-times-cancelled">Trip cancelled</div>
  }

  return (
    <ul className="schedule-departure-list" id="stop-times-list">
      {result.data.stops.map((stop) => (
        <li key={stop.id} className="schedule-departure-item stop-times-item">
          <span className="stop-times-name">{stop.name}</span>
          <span className="stop-times-value">Scheduled {stop.scheduled ?? 'Not set'}</span>
          <span className="stop-times-value">Actual {stop.actual ?? 'Not reached'}</span>
          {stop.difference && <span className="stop-times-difference">{stop.difference}</span>}
        </li>
      ))}
    </ul>
  )
}

function StopTimesPage() {
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [selectedTripId, setSelectedTripId] = useState('')

  useEffect(() => {
    let isMounted = true
    const today = kuwaitToday()

    supabase
      .from('trips')
      .select('id, trip_date, status, schedule_id, schedules(route_id, planned_start_time, routes(name)), buses(bus_number)')
      .gte('trip_date', daysBefore(today, 6))
      .lte('trip_date', today)
      .then(({ data, error }) => {
        if (!isMounted) return
        setLoadError(Boolean(error))
        setTrips(error ? [] : [...(data || [])].sort((a, b) =>
          b.trip_date.localeCompare(a.trip_date)
          || (a.schedules?.planned_start_time ?? '').localeCompare(b.schedules?.planned_start_time ?? '')
          || tripLabel(a).localeCompare(tripLabel(b))))
        setLoading(false)
      })

    return () => { isMounted = false }
  }, [])

  const selectedTrip = trips.find((t) => t.id === selectedTripId)

  return (
    <div className="bus-confirmed-section" id="stop-times-page">
      <div className="bus-content-intro">
        <h2>Scheduled vs actual</h2>
        <p>Choose a trip from the last 7 days to compare each stop's scheduled and actual arrival.</p>
      </div>

      {loading && <p>Loading trips…</p>}

      {loadError && (
        <div className="alert alert-error" role="alert" id="stop-times-trips-error">
          <div>Trips could not be loaded.</div>
        </div>
      )}

      {!loading && !loadError && trips.length === 0 && (
        <div className="schedule-empty-notice" id="stop-times-no-trips">
          No trips in the last 7 days.
        </div>
      )}

      {!loading && !loadError && trips.length > 0 && (
        <div className="schedule-route-selector">
          <label className="schedule-route-label" htmlFor="stop-times-trip-select">
            Trip
          </label>
          <select
            id="stop-times-trip-select"
            className="form-select schedule-route-select"
            value={selectedTripId}
            onChange={(e) => setSelectedTripId(e.target.value)}
          >
            <option value="">— Select a trip —</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {tripLabel(trip)}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedTrip && (
        <div className="schedule-departures-section" id="stop-times-trip-section">
          <TripStops trip={selectedTrip} />
        </div>
      )}
    </div>
  )
}

export default StopTimesPage
