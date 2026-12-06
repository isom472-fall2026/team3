import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { LOAD_ERROR, findRoutes, sortStops } from '../lib/findRoutes.js'

function FindRoutesPage() {
  const [data, setData] = useState({ stops: [], routes: [], routeStops: [] })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    let isMounted = true

    Promise.all([
      supabase.from('stops').select('id, name'),
      supabase.from('routes').select('id, name, is_active').eq('is_active', true),
      supabase.from('routes_stops').select('route_id, stop_id, sequence_order'),
    ]).then(([stops, routes, routeStops]) => {
      if (!isMounted) return
      if (stops.error || routes.error || routeStops.error) {
        setLoadError(true)
      } else {
        setData({ stops: sortStops(stops.data), routes: routes.data || [], routeStops: routeStops.data || [] })
      }
      setLoading(false)
    }).catch(() => {
      if (isMounted) {
        setLoadError(true)
        setLoading(false)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  const choose = (setter) => (e) => {
    setter(e.target.value)
    setResult(null)
  }

  const handleFind = (e) => {
    e.preventDefault()
    setResult(findRoutes(fromId, toId, data.routes, data.routeStops))
  }

  return (
    <div className="bus-confirmed-section" id="find-routes-page">
      <div className="bus-content-intro">
        <h2>Find routes</h2>
        <p>Pick where you are and where you are going to see which buses go there.</p>
      </div>

      {loading && <p>Loading stops…</p>}

      {loadError && (
        <div className="alert alert-error" role="alert" id="find-routes-load-error">
          <div>{LOAD_ERROR}</div>
        </div>
      )}

      {!loading && !loadError && (
        <form className="auth-form" onSubmit={handleFind} noValidate>
          <div className="schedule-route-selector">
            <label className="schedule-route-label" htmlFor="find-routes-from">From</label>
            <select id="find-routes-from" className="form-select schedule-route-select" value={fromId} onChange={choose(setFromId)}>
              <option value="">— Choose a stop —</option>
              {data.stops.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="schedule-route-selector">
            <label className="schedule-route-label" htmlFor="find-routes-to">To</label>
            <select id="find-routes-to" className="form-select schedule-route-select" value={toId} onChange={choose(setToId)}>
              <option value="">— Choose a stop —</option>
              {data.stops.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" id="find-routes-submit" disabled={!fromId || !toId}>
            Find routes
          </button>
        </form>
      )}

      {result && result.message && (
        <div className="schedule-empty-notice" id="find-routes-message">
          {result.message}
        </div>
      )}

      {result && result.routes.length > 0 && (
        <ul className="route-stops-list" aria-label="Routes between these stops" id="find-routes-results">
          {result.routes.map((r) => (
            <li key={r.id} className="route-stops-item">{r.name}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default FindRoutesPage
