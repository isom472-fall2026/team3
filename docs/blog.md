# What a semester of building KUbus taught us

**Team 3 · KU Bus Tracking System (KUbus) · ISOM 472, Fall 2026**

*Posted for the ISOM 472 blog challenge. Replies from other teams are welcome at the end.*

Over six phases, our team built KUbus: a web app that shows Kuwait University students where their bus is and when it will reach their stop, and gives transportation staff live maps, delays, trip history and a dashboard. This post collects what we learned along the way, from building the product, from working as a team of six, from working with AI, and from other teams. Each lesson ends with a takeaway you can use in your own project.

---

## Part 1: Building the product

### 1. A map is easy to draw; bad data is the hard part

For our live map story (#31), students needed to see the running buses on a map of Kuwait University. We used **Leaflet** with **OpenStreetMap**:

    npm install leaflet react-leaflet

It is free and needs no API key. A map is a `MapContainer` with a `TileLayer` for the map images and a `Marker` for each bus, labelled with its bus number. The page has two views, **On campus** (the Shadadiya campus) and **Off campus** (the wider area), and each running bus appears at its newest position from the `bus_locations` table. **Supabase Realtime** sends new positions to the page, so a marker moves without reloading; if Realtime cannot connect, the page asks again every 5 seconds.

At first we tested it by adding positions to the database by hand. Later we added a **test bus** that sends locations along a route by itself, so the map moves like a real bus, and **tapping a marker** now shows that trip's stops and expected arrival times.

Drawing the map was quick. Deciding what to show when the data is wrong took far longer: a position older than 2 minutes turns grey with "Last updated HH:MM", a position outside Kuwait is not drawn at all, and a bus with no position yet is listed as "No location yet".

**Takeaway.** For every screen, ask what it shows when a value is missing, late or wrong, and write that answer into the acceptance criteria.

### 2. Let the database do the work, and say no

Our most reliable feature is one nobody clicks: a **database trigger** that records a bus's arrival when it comes near a stop, logs any delay, and marks the trip finished at the last stop. We also used **row-level security** and column permissions: only staff may change delay records, and even staff may change only the reason, never the time or the stop.

**Takeaway.** The interface decides what users *see*; the database should decide what users *can do*. And put the story number on every commit: one of our stories looked unfinished because the trigger that completed it was merged without one.

### 3. Turn data into a question someone actually asks

For the analytics requirement, we asked one question: *how long does each route really take, and when is it slowest?* The transportation office plans its timetable from planned times only. Our staff dashboard answers the question from completed trips: real trip times against planned ones, the three slowest departures, and a realistic planned time for each departure (the time 85% of trips finish within).

**Takeaway.** Start analytics from a decision someone has to make, not from the data you happen to have.

---

## Part 2: Working as a team of six

### 4. One page per file

In Phase 2, every signed-in screen lived in one large file. Six of us editing the same file meant merge conflicts in almost every pull request. So we installed **React Router** (Team 2 helped us here; see Part 4):

    npm install react-router

and split the app so that **every page is its own file** in `app/src/pages/`. One list in `pages/index.js` builds the menu:

    { path: 'map', label: 'Live map', component: MapPage },

Now each of us adds a page with one new file plus one line, and we rarely get in each other's way. A flag, `staffOnly: true`, hides staff pages like "Start a trip" from students.

One surprise: our site runs on GitHub Pages, which only serves real files. A normal address like `/team3/routes` returns "404 Not Found" when you refresh it. Using **HashRouter** (`/team3/#/routes`) keeps every page on the same `index.html`, so refreshing always works.

**Takeaway.** How you organise the code decides how well a team can work on it at the same time.

### 5. "Request changes": a review that can say "not yet"

At the start, we thought a code review meant reading the pull request and clicking Approve. On GitHub, a review can end in one of three ways:

- **Comment**: a note, with no decision.
- **Approve**: this is ready to merge.
- **Request changes**: this is not ready yet, and here is why.

We used Request changes a lot, and it caught real problems before they reached `main`:

- One pull request looked fine in the browser, but `npm run build` failed. A merge with `main` had deleted the end of a CSS block. Merging it would have broken our live website.
- Another pull request did only 1 of its story's 7 acceptance criteria, even though the story looked finished.
- Another contained a patch file instead of the code itself, so merging it would have changed nothing in the app.

We also learned to use **suggestions**. Instead of writing "line 1233 is wrong", the reviewer writes the corrected code in a `suggestion` block. The author clicks **Commit suggestion**, and the fix goes straight onto their branch. That saved us a lot of back and forth.

A good review checks the pull request against every acceptance criterion and runs the build. It does not just look at the screen.

**Takeaway.** "Request changes" is not rude; it protects everyone's work.

### 6. A passing build is not a working page

Late in the project, a browser check showed that styles for several newer pages were not being applied, although the build passed. Two CSS rules were each missing a closing `}`, so every rule after them was read as nested inside them. Earlier, resolving a merge conflict line by line had mixed two CSS blocks together, and resolving a ledger conflict by keeping every version had left one row there three times.

**Takeaway.** After resolving a conflict, read the whole result, and open the page in the browser before approving.

### 7. History is a record, not a draft

Our rule is that whoever approves a pull request also merges it. When one was merged by the wrong person, we learned that a merge cannot be erased: GitHub's **Revert** creates a new pull request that undoes it, and reverting the revert brings the work back. We also learned to check which account we are signed in as, because work committed under a teammate's account counts as theirs.

**Takeaway.** Fix mistakes with new commits that explain themselves, and always commit as yourself.

### 8. Keep the project board honest

Our project board is where the whole team, and our professor, see what is happening. Every story moves through six columns: **Backlog** → **Ready** → **In progress** → **In review** → **Quality review** → **Done**. A story only moves when its work really has: it reaches *In review* when its pull request is open, *Quality review* when the code review has passed and the acceptance criteria are being ticked, and *Done* once it is merged and accepted. We kept the board useful with a few more habits: every story is an issue with its acceptance criteria written out, assigned to the member who builds it; every branch, commit and pull request carries the story number, so GitHub links them back to the issue; bugs get their own issues from a template, and are closed with a `fixed` label so they are counted; and when a story moved from one member to another, we changed the owner on the board straight away. At the end of each phase, the backlog saves the board's state, story by story.

**Takeaway.** A board is only as good as its last update. If something changed, change the board first.

---

## Part 3: Working with AI, and presenting honestly

### 9. Count what the AI costs, and learn from the count

We built most stories with AI coding assistants, and our FinOps ledger records, for every story, which model we used, how many requests it took and what we would do differently. Our Phase 2 plan of about three requests per story did not hold: most extra requests were not fixes but one request per criterion, plus commit messages and pull-request text. Writing a usage log at the start of each story, instead of reconstructing it afterwards, made the numbers honest.

**Takeaway.** Measure AI use per task, compare it with your plan, and change how you prompt, not just how much.

### 10. Tick every criterion, with AI as a second reviewer

Before a story is accepted, we go through its acceptance criteria one by one. The reviewer checks each criterion against the code and posts a checklist on the issue, one checkbox per criterion with how to test it, and our Client Lead ticks each box only after checking it on the running site. Criteria marked **missing** or **wrong** in earlier reviews are re-checked first, and a story's own author never ticks their own criteria.

We used **Claude** to review pull requests with us. For each pull request it fetched the branch, ran the build and lint, checked whether it merged cleanly into `main`, and compared the code with every acceptance criterion, then drafted the review or approval comment. It caught things we had missed: a pull request that held a patch file instead of the code, a conflict fix that broke the build, the same ledger row added three times, and two missing CSS braces. But the decision stayed ours. A person still clicked through the feature, wrote the "Clicked" line only for what they had actually tested, and approved and merged the pull request themselves.

**Takeaway.** Use AI to check more thoroughly, not to check less. It can read every line against every criterion; only a person can say "I tested this, and it works."

### 11. An honest estimate beats an invented number

Our client stopped responding mid-semester. For the pitch, we measured what we could, used public sources where they existed, and labelled every other number as an estimate. Where we do not know something yet (how many students ride, how many minutes a live arrival time really saves), the pilot we are proposing is how we will find out.

**Takeaway.** "We do not know yet, and the next stage is how we find out" is a stronger answer than a number you cannot defend.

---

## Part 4: What we learned from other teams

**Team 2: React Router.** Team 2 had already set up React Router in their own project, and they helped us implement it in ours. It changed how all six of us worked for the rest of the semester (lesson 4). Thank you, Team 2.

---

## In short

1. Plan every screen for missing, late and wrong data.
2. Let the database enforce the rules, and put the story number on every commit.
3. Start analytics from a real question.
4. One page per file.
5. Review against every acceptance criterion, and run the build.
6. A passing build is not a working page.
7. Revert mistakes in the open, and always commit as yourself.
8. Keep the project board up to date: change the board first.
9. Measure AI use per task, and learn from it.
10. Tick every acceptance criterion, and use AI as a second reviewer, not the only one.
11. Label estimates honestly.
12. Ask other teams; someone may already have solved your problem.

---

## Over to you

We would like to hear from other teams:

- How did your team avoid merge conflicts with several people working at once?
- Has a passing build ever hidden a broken page in your project?
- What did you learn from another team this semester?

**Replies**

*Add your reply below in the form "**Team N:** your reply", by pull request or by commenting on this file's pull request.*
