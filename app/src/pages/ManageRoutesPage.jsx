import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

// Departures are timetabled in Kuwait time, so "today" is Kuwait's today,
// whatever time zone the coordinator's laptop is set to.
function kuwaitTodayDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuwait' }).format(new Date())
}

function ManageRoutesPage({ user }) {
  const [isStaff, setIsStaff] = useState(null)
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [actionError, setActionError] = useState('')
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    let isMounted = true
    supabase.rpc('is_staff').then(({ data, error }) => {
      if (isMounted) {
        setIsStaff(!error && data === true)
      }
    })
    return () => {
      isMounted = false
    }
  }, [user])

  useEffect(() => {
    if (isStaff !== true) return
    let isMounted = true

    const loadRoutes = async () => {
      const { data, error } = await supabase
        .from('routes')
        .select('id, name, is_active')

      if (!isMounted) return
      setLoading(false)
      if (error) {
        setLoadError(true)
        return
      }

      const sorted = [...(data || [])].sort((a, b) =>
        String(a.name || '').localeCompare(String(b.name || ''))
      )
      setRoutes(sorted)
    }

    loadRoutes()
    return () => {
      isMounted = false
    }
  }, [isStaff])

  const handleToggleActive = async (route) => {
    if (!isStaff) return
    const previousActive = route.is_active
    const nextActive = route.is_active !== true
    setActionError('')
    setSavingId(route.id)

    if (!nextActive) {
      const { data: activeTrips, error: tripCheckError } = await supabase
        .from('trips')
        .select('id, schedules!inner(route_id)')
        .eq('trip_date', kuwaitTodayDate())
        .eq('status', 'active')
        .eq('schedules.route_id', route.id)
        .limit(1)

      if (tripCheckError) {
        setSavingId(null)
        setActionError('Could not save. Try again.')
        return
      }

      if (activeTrips && activeTrips.length > 0) {
        setSavingId(null)
        setActionError('A bus is running this route now. Try again after the trip ends.')
        return
      }
    }

    setRoutes((prev) =>
      prev.map((r) => (r.id === route.id ? { ...r, is_active: nextActive } : r))
    )

    // RLS can refuse an update with no error and an empty result, so require a returned row.
    const { data: updated, error: updateError } = await supabase
      .from('routes')
      .update({ is_active: Boolean(nextActive) })
      .eq('id', route.id)
      .select('id, is_active')

    setSavingId(null)

    if (updateError || !updated || updated.length === 0) {
      setRoutes((prev) =>
        prev.map((r) => (r.id === route.id ? { ...r, is_active: previousActive } : r))
      )
      setActionError('Could not save. Try again.')
    }
  }

  if (isStaff === false) {
    return (
      <div className="bus-confirmed-section" id="manage-routes-page">
        <div className="schedule-empty-notice">
          This screen is for transportation coordinators and staff only.
        </div>
      </div>
    )
  }

  if (isStaff === null) {
    return (
      <div className="bus-confirmed-section" id="manage-routes-page">
        <p>Loading…</p>
      </div>
    )
  }

  return (
    <div className="bus-confirmed-section" id="manage-routes-page">
      <div className="bus-content-intro">
        <h2>Manage Routes</h2>
        <p>Switch a route off when it is not running, and back on later.</p>
      </div>

      {loading && <p>Loading routes…</p>}

      {loadError && (
        <div className="alert alert-error" role="alert" id="manage-routes-load-error">
          <div>Routes could not be loaded. Try again.</div>
        </div>
      )}

      {!loading && !loadError && routes.length === 0 && (
        <div className="schedule-empty-notice" id="manage-routes-empty">
          No routes available.
        </div>
      )}

      {!loading && !loadError && routes.length > 0 && (
        <>
          {actionError && (
            <div
              className="alert alert-error"
              role="alert"
              id="manage-routes-action-error"
              style={{ marginBottom: '14px' }}
            >
              <div>{actionError}</div>
            </div>
          )}

          <div
            id="manage-routes-list"
            style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
          >
          {routes.map((route) => {
            const isNotSet = route.is_active !== true && route.is_active !== false
            const isChecked = route.is_active === true
            return (
              <div
                key={route.id}
                data-route-id={route.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '14px',
                  background: 'var(--white)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {route.name || 'Unnamed route'}
                  </span>
                  {isNotSet && (
                    <span
                      className="route-active-not-set"
                      style={{ fontSize: '13px', color: 'var(--text-muted)' }}
                    >
                      Not set
                    </span>
                  )}
                </div>

                <label
                  htmlFor={`route-active-${route.id}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    fontWeight: 500,
                  }}
                >
                  <span>Active</span>
                  <input
                    id={`route-active-${route.id}`}
                    type="checkbox"
                    role="switch"
                    aria-checked={isChecked}
                    checked={isChecked}
                    disabled={savingId === route.id}
                    style={{ accentColor: 'var(--ku-blue)' }}
                    onChange={() => handleToggleActive(route)}
                  />
                </label>
              </div>
            )
          })}
          </div>
        </>
      )}
    </div>
  )
}

export default ManageRoutesPage
