# KUbus — numbers sheet
 
Every number on this sheet has a source next to it: **measured** by the team, taken from a **public source**, taken from **our own repository**, or an **estimate** that we label as one.
 
> Our client, the KU Transportation and Operations Office, has not responded since mid-semester. None of these numbers comes from the client. Where we do not know a number yet, we say so: finding it out is part of what the pilot is for.
 
---
 
## 1. The cost of the problem today
 
Students wait at the stop without knowing where the bus is or when it will arrive.
 
| What | Number | Source |
|---|---|---|
| Time a student waited at the stop | **4 minutes** | Measured — one trip, Jabriya pickup, arrived 8:01 for an 8:00 bus ([proposal](../proposal.md)) |
| How late the bus left | **5 minutes** (scheduled 8:00, left 8:05) | Measured — same trip |
| Trip time, Jabriya → Shadadiya | **35 minutes** (8:05 → 8:40) | Measured — same trip |
| Number of trips measured so far | **1** | Measured — the baseline trip above, recorded in our [proposal](../proposal.md) |
| Buses carrying KU students between home and campus | **181** (166 regular + 15 for students with special needs) | Public — Al-Anba, report on the Kuwait Public Transport Company winning the 3-year contract to carry KU students to Shadadiya (2023) |
| Campus buses | Run in a circle on a **fixed schedule** | Public — KU General Services Administration, Transportation Department page (gsd.ku.edu.kw) |
 
**What this means:** on the one trip we measured, the student lost 4 minutes at the stop and the bus was 5 minutes behind its timetable, and nothing told the student either. The service runs on fixed schedules, so a late bus is invisible to the students waiting for it. One trip is not an average: timing more trips is the first thing the pilot does.
 
---
 
## 2. The value per year
 
**Value per year = students who ride × trips per year × minutes of waiting saved per trip**
 
| Input | Number | Source |
|---|---|---|
| Students on campus | **40,000+** | Public — Kuwait University website, Campus Explorer page (an upper limit, not the number who ride) |
| Students who ride the buses | **Not published** | Neither KU nor the operator publishes ridership. For the pilot route we estimate **about 120 students** (below). |
| Students on one pilot route | **About 120** | Estimate — about 3 buses on the route × about 40 students each |
| Trips per student per year | **About 300** | Estimate — 2 trips a day (there and back) × about 150 teaching days (2 semesters × about 15 weeks × 5 days) |
| Minutes of waiting saved per trip | **1 to 4 minutes** | Estimate — up to the 4-minute wait we measured, if the student can time leaving for the stop with a live arrival time; we do not yet know how much of it is saved in practice |
 
**For every 100 students who ride:**
 
| | Low | High |
|---|---|---|
| Minutes per year | 100 × 300 × 1 = 30,000 | 100 × 300 × 4 = 120,000 |
| **Hours per year** | **500 hours** | **2,000 hours** |
 
**On the pilot route (about 120 students):**
 
| | Low | High |
|---|---|---|
| Minutes per year | 120 × 300 × 1 = 36,000 | 120 × 300 × 4 = 144,000 |
| **Hours per year** | **600 hours** | **2,400 hours** |
 
**What we can say honestly:** every 100 students who ride would get back an estimated **500 to 2,000 hours of waiting a year**, and one pilot route of about 120 students an estimated **600 to 2,400 hours**. With 166 regular buses carrying KU students, the value across the whole service would be many times that. We do not yet know how many students ride, or how many minutes the live arrival times really save. The pilot measures both.
 
---
 
## 3. The cost of the next stage
 
The next stage is a **one-semester pilot on one route**. It needs:
 
| What | Cost | Source |
|---|---|---|
| Database hosting (Supabase, paid plan) | **About $25 a month → about $300 a year** for one project | Public — Supabase pricing page, supabase.com/pricing. The free plan pauses a project after 1 week without activity, which would stop the system during a break, so a real pilot needs the paid plan. |
| Website hosting (GitHub Pages) | **$0** | Public — GitHub Pages documentation: free, with a soft limit of 100 GB of traffic a month |
| AI usage so far | **$0** | Our repository — [FinOps ledger](../finops-ledger.md): every story this semester was built within each member's free weekly quota |
| A location source on each bus on the pilot route | **No purchase if the drivers' existing work phones are used; otherwise about 3 entry-level Android phones, roughly $100 each → about $300** | Estimate — about 3 buses on one route; phone price is an estimate for a basic Android phone with GPS and mobile data |
| Mobile data for those phones | **Small** — location updates are tiny | Estimate — a few MB a day per bus; covered by an ordinary prepaid line |
| A named coordinator in the Transportation Office | **About 2 hours a week → about 30 hours a semester** | Estimate — to keep routes and the timetable up to date and answer questions |
| Building what is missing for real use | **About 6–8 people-weeks** | Estimate from our own pace — our team of 6 built 12 stories in each two-week phase ([Phase 5 delivery note](../delivery-notes/phase-5.md)), about 1 story per person-week; we estimate 6–8 stories for a real location source, loading the real timetable, and running the pilot |
 
**In one line:** about **$300 a year** in hosting, **up to about $300** for phones if the drivers' own phones can't be used, **about 30 hours** of a coordinator's time in the semester, and **about 6–8 people-weeks** of building.
 
---
 
## What the pilot will prove
 
By the end of the pilot semester we will know:
 
1. **Whether the arrival times are accurate enough on real roads**: how close the estimated arrival times are to the times the bus actually reaches each stop.
2. **How much waiting is really saved**: by timing students' waits before and during the pilot, as in our baseline.
3. **How many students actually use it** on that route.
 
If the arrival times are not accurate enough to change when students leave for the stop, the answer may be that it is not worth continuing. The pilot tells the office that before it commits to every route.
