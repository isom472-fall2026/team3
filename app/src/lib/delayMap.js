import { isInKuwait } from './mapViews.js'

// Colour bands for the coordinator's delay map (#91), in minutes late.
export const AMBER_FROM = 5
export const RED_FROM = 10

export const NO_LOCATION = 'No location yet'
export const LOCATION_NOT_VALID = 'Location not valid'

// Newest first; a row with no logged_at cannot be placed in time, so it goes last (as in #32).
function byNewest(a, b) {
  if (!a.logged_at) return b.logged_at ? 1 : 0
  if (!b.logged_at) return -1
  return Date.parse(b.logged_at) - Date.parse(a.logged_at)
}

// The trip's latest delay in minutes, or null when it has no delay_logs row.
// A negative delay (a bus ahead of time) counts as on time, so it becomes 0.
export function latestDelayMinutes(tripId, delays) {
  const latest = (delays || [])
    .filter((d) => d.trip_id === tripId && d.delay_minutes !== null && d.delay_minutes !== undefined)
    .sort(byNewest)[0]
  if (!latest) return null
  return Math.max(0, Number(latest.delay_minutes))
}

export function delayColour(minutes) {
  if (minutes === null || minutes < AMBER_FROM) return 'green'
  if (minutes < RED_FROM) return 'amber'
  return 'red'
}

// Splits today's active buses (from useActiveBuses) into markers to draw and trips
// listed under the map, each carrying its delay and colour.
export function buildDelayMap(buses, delays) {
  const markers = []
  const unplaced = []
  for (const bus of buses || []) {
    const delayMinutes = latestDelayMinutes(bus.tripId, delays)
    const row = { ...bus, delayMinutes, colour: delayColour(delayMinutes) }
    if (!bus.location) {
      unplaced.push({ ...row, reason: NO_LOCATION })
      continue
    }
    const latitude = Number(bus.location.latitude)
    const longitude = Number(bus.location.longitude)
    if (!isInKuwait(latitude, longitude)) {
      unplaced.push({ ...row, reason: LOCATION_NOT_VALID })
      continue
    }
    markers.push({ ...row, position: [latitude, longitude] })
  }
  return { markers, unplaced }
}

export function delayText(minutes) {
  return minutes === null ? 'No delay recorded' : `${minutes} min late`
}
