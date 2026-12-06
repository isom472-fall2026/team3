// How long a trip took, in whole minutes: completion minus start (#103).
export function tripDurationMinutes(actualStart, actualCompletion) {
  const start = new Date(actualStart).getTime()
  const completion = new Date(actualCompletion).getTime()
  return Math.round((completion - start) / 60000)
}

// Only a completed trip has a duration; any other status has not finished yet.
export function durationLabel(status, actualStart, actualCompletion) {
  if ((status || '').toLowerCase() !== 'completed') return 'Not completed'
  if (!actualStart || !actualCompletion) return 'Not recorded'
  // A completion before the start means a time was entered wrong; a negative duration would mislead.
  if (new Date(actualCompletion) < new Date(actualStart)) return 'Not recorded'
  return `${tripDurationMinutes(actualStart, actualCompletion)} min`
}

// No campus trip takes four hours, so a longer one almost certainly has a time entered wrong.
const LONGEST_BELIEVABLE_MINUTES = 240

export function needsTimeCheck(status, actualStart, actualCompletion) {
  if (!durationLabel(status, actualStart, actualCompletion).endsWith(' min')) return false
  return tripDurationMinutes(actualStart, actualCompletion) > LONGEST_BELIEVABLE_MINUTES
}
