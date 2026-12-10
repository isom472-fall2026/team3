# Phase 6 delivery note
*The Phase Lead for phase 6 writes this note, during phase 6 — not afterwards, and not by
whoever is free at the end.*
## What was delivered
During Phase 6, the final sprint, our team finished the last 13 stories, fixed the three bugs left over from Phase 5, and prepared the pitch for demo day. All 13 stories are merged and on the running site.
Students can now see every bus on its way to a stop, with when each one is expected (#109), and find the routes that go between two stops (#77). Trips now finish by themselves when the bus reaches the last stop (#81), so a bus leaves the map without anyone ending the trip.
Transportation staff can now see every running bus on one map, coloured by how late it is (#91), and a list of trips running 10 or more minutes late (#92). For each trip, staff can see how far it has got (#83), compare scheduled and actual arrival times at each stop (#85), see the trip's delay history (#101) and record a reason for a delay (#102). Staff can also see each route's average delay over the last 7 days (#111) and completed trip durations (#103). To manage the service, staff can add a bus (#88) and switch a route off and on (#119), so a test or closed route no longer shows to students. Students don't see these staff pages.
We also fixed the three bugs from the Phase 5 note: missing closing braces in `App.css` (#240), "Trip details unavailable" staying in the bus popup after a failed refresh (#241), and 3 lint errors in `WeeklyTripHistory.jsx` (#242). All three are closed with the `fixed` label.
For demo day, `docs/pitch/` now holds the one-page summary in English and Arabic, the numbers sheet, the roles table, the ask and the demo path with a 90-second backup recording. Each member has their own commits there. Every story this phase has a usage log in `docs/usage/` and a row in the finops ledger.
## Who did what
| Name | Stories |
|---|---|
| Sara Alshamsi (Phase Lead, Data Lead) | #81, #77 |
| Ayah Reda (Quality Lead) | #83, #85 |
| Zeinab Mohammed Sharif (Design Lead) | #88, #119 |
| Jumana Shams (Client Lead) | #101, #102 |
| Abdulrahman Alyaseen (Build Lead) | #103, #109, #111 |
| Roqaya Aldurai (Finops Lead) | #91, #92 |
## Links to the stories
*The full story list at this tag is saved in ../backlog.md — do not repeat it here.*
- [#81](https://github.com/isom472-fall2026/team3/issues/81) — A trip finishes automatically at its last stop
- [#77](https://github.com/isom472-fall2026/team3/issues/77) — Student finds routes between two stops
- [#83](https://github.com/isom472-fall2026/team3/issues/83) — Staff sees how far each running trip has got
- [#85](https://github.com/isom472-fall2026/team3/issues/85) — Staff compares scheduled and actual arrival times on a trip
- [#88](https://github.com/isom472-fall2026/team3/issues/88) — Transportation coordinator adds a bus
- [#119](https://github.com/isom472-fall2026/team3/issues/119) — Staff switches a route off and on
- [#101](https://github.com/isom472-fall2026/team3/issues/101) — Staff sees a trip's delay history
- [#102](https://github.com/isom472-fall2026/team3/issues/102) — Staff records a reason for a delay
- [#103](https://github.com/isom472-fall2026/team3/issues/103) — Transportation staff can view completed trip durations
- [#109](https://github.com/isom472-fall2026/team3/issues/109) — Student sees every bus on its way to a stop
- [#111](https://github.com/isom472-fall2026/team3/issues/111) — Staff sees each route's average delay for the last 7 days
- [#91](https://github.com/isom472-fall2026/team3/issues/91) — Staff sees every running bus on one map, coloured by delay
- [#92](https://github.com/isom472-fall2026/team3/issues/92) — Staff sees trips running 10 or more minutes late
Bugs fixed: [#240](https://github.com/isom472-fall2026/team3/issues/240), [#241](https://github.com/isom472-fall2026/team3/issues/241), [#242](https://github.com/isom472-fall2026/team3/issues/242)
## The tag cut for this phase
phase-6 after pull request #248 by the phase lead Sara Alshamsi
## Anything not finished, and where it went
- **No Phase 6 story is unfinished.** All 13 planned stories are done, and the two Phase 5 follow-ups (#241, #242) and the CSS bug (#240) are fixed.
- **#103 was reassigned** from Jumana to Abdulrahman during the sprint. It was finished in Phase 6.
- **Real buses, the real timetable and an owner in the office — moved to the pilot.** These are what is missing for real use. They are the next stage in `docs/pitch/ask.md`, not unfinished stories.
- **Accuracy of the arrival times on real roads — still unproven.** Everything was tested with the test bus (#106), which moves faster than a real bus. The pilot is how we find out.
 
