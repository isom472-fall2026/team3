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
