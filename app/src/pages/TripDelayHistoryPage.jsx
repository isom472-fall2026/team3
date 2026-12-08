import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { kuwaitClock } from '../lib/kuwaitTime.js'
import DelayReasonEditor from '../components/DelayReasonEditor.jsx'

function isBlank(value) {
  return value == null || String(value).trim() === ''
}

function classifyLoggedAt(timestamp, nowMs) {
  if (isBlank(timestamp)) return { valid: false, label: 'Time not recorded' }
  const parsed = Date.parse(timestamp)
  if (!Number.isFinite(parsed) || parsed > nowMs) {
    return { valid: false, label: 'Time not valid' }
  }
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuwait' }).format(new Date(parsed))
  return { valid: true, ms: parsed, label: `${date} ${kuwaitClock(parsed)}` }
}

function byNewestLoggedAt(a, b, nowMs) {
  const aInfo = classifyLoggedAt(a.logged_at, nowMs)
  const bInfo = classifyLoggedAt(b.logged_at, nowMs)
  if (!aInfo.valid && !bInfo.valid) return 0
  if (!aInfo.valid) return 1
  if (!bInfo.valid) return -1
  return bInfo.ms - aInfo.ms
}

function TripDelayHistoryPage() {
  const [searchParams] = useSearchParams()
  const tripId = searchParams.get('tripId') || ''
  const [state, setState] = useState({ tripId: '', loading: false, error: false, rows: [], nowMs: 0 })

  useEffect(() => {
    if (!tripId) return

    let isMounted = true
    supabase
      .from('delay_logs')
      .select('id, trip_id, routes_stop_id, delay_minutes, logged_at, reason, routes_stops(stops(name))')
      .eq('trip_id', tripId)
      .order('logged_at', { ascending: false })
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setState({ tripId, loading: false, error: true, rows: [], nowMs: 0 })
          return
        }
        const nowMs = Date.now()
        setState({
          tripId,
          loading: false,
          error: false,
          nowMs,
          rows: [...(data || [])].sort((a, b) => byNewestLoggedAt(a, b, nowMs)),
        })
      })

    return () => {
      isMounted = false
    }
  }, [tripId])

  const loading = Boolean(tripId) && state.tripId !== tripId

  // Show a saved reason straight away; a reload reads the same value from delay_logs.
  function handleReasonSaved(delayId, reason) {
    setState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => (row.id === delayId ? { ...row, reason } : row)),
    }))
  }

  return (
    <div className="bus-confirmed-section" id="trip-delay-history-page">
      <div className="bus-content-intro">
        <h2>Trip delay history</h2>
        <p>
          Choose a trip from <Link to="/history">Trip history</Link> or{' '}
          <Link to="/trip-progress">Trip progress</Link>.
        </p>
      </div>

      {loading && <p>Loading delay history…</p>}

      {!loading && state.tripId === tripId && state.error && (
        <div className="alert alert-error" role="alert" id="trip-delay-history-error">
          <div>Delay history could not be loaded.</div>
        </div>
      )}

      {!loading && Boolean(tripId) && state.tripId === tripId && !state.error && state.rows.length === 0 && (
        <div className="schedule-empty-notice" id="trip-delay-history-none">
          No delays recorded for this trip.
        </div>
      )}

      {!loading && Boolean(tripId) && state.tripId === tripId && !state.error && state.rows.length > 0 && (
        <ul className="schedule-departure-list" id="trip-delay-history-list">
          {state.rows.map((row) => (
            <li key={row.id} className="schedule-departure-item" data-delay-id={row.id}>
              <span>{row.delay_minutes != null ? `+${row.delay_minutes} min` : ''}</span>
              {' · '}
              <span>{classifyLoggedAt(row.logged_at, state.nowMs).label}</span>
              {' · '}
              <span>
                {isBlank(row.routes_stop_id)
                  ? 'Stop not recorded'
                  : (row.routes_stops?.stops?.name ?? '')}
              </span>
              {' · '}
              <span>{isBlank(row.reason) ? 'No reason recorded' : row.reason}</span>
              <DelayReasonEditor delayId={row.id} currentReason={row.reason} onSaved={handleReasonSaved} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default TripDelayHistoryPage
