import { useEffect, useMemo, useState } from 'react'
import { Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import BusMap from '../components/BusMap.jsx'
import { OFF_CAMPUS_VIEW } from '../lib/mapViews.js'
import { useActiveBuses } from '../lib/useActiveBuses.js'
import { supabase } from '../lib/supabase.js'
import { AMBER_FROM, RED_FROM, buildDelayMap, delayText } from '../lib/delayMap.js'
// Kept out of App.css: two unclosed blocks there swallow any rule added after #108's styles.
import './DelayMapPage.css'

// delay_logs is written by the geofence trigger, which useActiveBuses does not listen to,
// so delays are re-read on a timer to keep the colours current.
const DELAY_REFRESH_MS = 5000

function DelayMarker({ bus }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: `bus-marker delay-marker delay-marker--${bus.colour}`,
        html: `<span class="bus-marker-inner"><span class="bus-marker-badge">${escapeHtml(bus.busNumber)}</span></span>`,
        iconSize: null,
        iconAnchor: [0, 0],
        popupAnchor: [0, -18],
      }),
    [bus.busNumber, bus.colour]
  )

  return (
    <Marker
      position={bus.position}
      icon={icon}
      // Red above amber above green, so the latest bus is never hidden under an on-time one.
      zIndexOffset={{ red: 2000, amber: 1000, green: 0 }[bus.colour]}
      title={`Bus ${bus.busNumber} — ${delayText(bus.delayMinutes)}`}
      alt={`Bus ${bus.busNumber}`}
    >
      <Popup closeButton={false}>
        <div className="delay-map-popup" data-trip-id={bus.tripId}>
          <div className="delay-map-popup-bus">Bus {bus.busNumber}</div>
          <div className="delay-map-popup-route">{bus.routeName?.trim() || 'Unnamed route'}</div>
          <div className={`delay-map-popup-delay delay-text--${bus.colour}`}>{delayText(bus.delayMinutes)}</div>
        </div>
      </Popup>
    </Marker>
  )
}

// Staff-only (#91): every running bus on one map, coloured by its latest delay.
function DelayMapPage() {
  const { buses, loading, error } = useActiveBuses()
  const [delays, setDelays] = useState([])
  const [delaysError, setDelaysError] = useState(false)

  const tripIdsKey = buses.map((bus) => bus.tripId).sort().join(',')

  useEffect(() => {
    const tripIds = tripIdsKey ? tripIdsKey.split(',') : []
    if (tripIds.length === 0) return undefined
    let isMounted = true
    const load = async () => {
      const { data, error: err } = await supabase
        .from('delay_logs')
        .select('trip_id, delay_minutes, logged_at')
        .in('trip_id', tripIds)
      if (!isMounted) return
      if (err) {
        setDelaysError(true)
        return
      }
      setDelaysError(false)
      setDelays(data || [])
    }
    load()
    const id = setInterval(load, DELAY_REFRESH_MS)
    return () => {
      isMounted = false
      clearInterval(id)
    }
  }, [tripIdsKey])

  const { markers, unplaced } = buildDelayMap(buses, delays)

  return (
    <div className="bus-confirmed-section" id="delay-map-page">
      <div className="bus-content-intro">
        <h2>Delay map</h2>
        <p>Every bus running today, coloured by how late it is. Tap a bus for details.</p>
      </div>

      <ul className="delay-map-legend" id="delay-map-legend" aria-label="Colour key">
        <li><span className="delay-dot delay-dot--green" /> 0–{AMBER_FROM - 1} min or no delay</li>
        <li><span className="delay-dot delay-dot--amber" /> {AMBER_FROM}–{RED_FROM - 1} min</li>
        <li><span className="delay-dot delay-dot--red" /> {RED_FROM}+ min</li>
      </ul>

      {error && (
        <div className="alert alert-error" role="alert" id="delay-map-error">
          <div>Bus locations could not be loaded. Try again.</div>
        </div>
      )}

      {delaysError && (
        <div className="alert alert-error" role="alert" id="delay-map-delays-error">
          <div>Delays could not be loaded, so colours may be out of date.</div>
        </div>
      )}

      {loading && <p className="map-status">Loading running buses…</p>}

      {!loading && !error && buses.length === 0 && (
        <p className="map-status" id="delay-map-none">No buses running right now.</p>
      )}

      <BusMap view={OFF_CAMPUS_VIEW} label="Map of running buses coloured by delay">
        {markers.map((bus) => (
          // Leaflet sets a marker's title only once, so a new delay re-creates the marker.
          <DelayMarker key={`${bus.tripId}-${bus.delayMinutes}`} bus={bus} />
        ))}
      </BusMap>

      {unplaced.length > 0 && (
        <ul className="map-unplaced" id="delay-map-unplaced">
          {unplaced.map((bus) => (
            <li key={bus.tripId} data-trip-id={bus.tripId}>
              <strong>Bus {bus.busNumber}</strong>
              {bus.routeName && <span> · {bus.routeName}</span>}
              <span className="map-unplaced-note"> — {bus.reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// Bus numbers come from the database; never let one inject HTML into the map.
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

export default DelayMapPage
