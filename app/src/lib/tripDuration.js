// How long a trip took, in whole minutes: completion minus start (#103).
export function tripDurationMinutes(actualStart, actualCompletion) {
  const start = new Date(actualStart).getTime()
  const completion = new Date(actualCompletion).getTime()
  return Math.round((completion - start) / 60000)
}

// The duration in minutes, or null when the trip has no duration to show.
export function durationMinutes(status, actualStart, actualCompletion) {
  if ((status || '').toLowerCase() !== 'completed') return null
  if (!actualStart || !actualCompletion) return null
  // A completion before the start means a time was entered wrong; a negative duration would mislead.
  if (new Date(actualCompletion) < new Date(actualStart)) return null
  return tripDurationMinutes(actualStart, actualCompletion)
}

// Only a completed trip has a duration; any other status has not finished yet.
export function durationLabel(status, actualStart, actualCompletion) {
  if ((status || '').toLowerCase() !== 'completed') return 'Not completed'
  const minutes = durationMinutes(status, actualStart, actualCompletion)
  return minutes === null ? 'Not recorded' : `${minutes} min`
}

// No campus trip takes four hours, so a longer one almost certainly has a time entered wrong.
const LONGEST_BELIEVABLE_MINUTES = 240

export function needsTimeCheck(status, actualStart, actualCompletion) {
  const minutes = durationMinutes(status, actualStart, actualCompletion)
  return minutes !== null && minutes > LONGEST_BELIEVABLE_MINUTES
}
