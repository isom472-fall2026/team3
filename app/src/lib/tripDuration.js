// How long a trip took, in whole minutes: completion minus start (#103).
export function tripDurationMinutes(actualStart, actualCompletion) {
  const start = new Date(actualStart).getTime()
  const completion = new Date(actualCompletion).getTime()
  return Math.round((completion - start) / 60000)
}

export function durationLabel(actualStart, actualCompletion) {
  return `${tripDurationMinutes(actualStart, actualCompletion)} min`
}
