# UNRACK UX audit

Status — Phase 01 in progress. Browser audit is partially complete.

The current baseline contains React Router screens, Dexie persistence, local authentication, Motion animations and Vite PWA caching. The active Train route uses TrainPageComplete.tsx.

Record each finding with severity, confirmation status, exact reproduction steps, expected and actual behavior, environment, screenshot path and regression test plan.

## Verification ledger

- Local automated tests passed — 15/15.
- Local TypeScript build passed with exit code 0.
- Local production build passed with exit code 0. Vite emitted a chunk-size warning for the main JavaScript bundle at roughly 642 kB.
- Local ESLint passed with exit code 0 and 10 existing `react-refresh/only-export-components` warnings. No errors.
- Local browser opened at `http://127.0.0.1:5173`.
- Deployed browser opened at `https://unrack-omega.vercel.app` using a separate QA profile named `UNRACK QA Gym`.
- Browser screenshots were inspected for Home, Profile, Train, Library, Progress, Share Studio, Rep Tickets, Settings and deployed onboarding. Screenshots remain in the browser session and were not saved as artifacts yet.

## Confirmed issues

### High — Train starts with a large goal-selection screen for an existing returning profile

- Status: Confirmed in local browser.
- Reproduction: Open the local app with the existing persisted profile `Jay`, navigate to `/train`.
- Actual: The first screen is `STEP 01 / YOUR DIRECTION`, with Gym/Home segmented control and multiple goal cards. The profile already has a selected program and workout history.
- Expected: A returning user should see today's workout and a direct start/resume action first. Program and goal changes can remain available behind an intentional edit/discovery action.
- Impact: The primary workout action is pushed below the fold and the screen reads like onboarding rather than daily training.
- Next verification: Test with a new profile and a profile with no selected program before changing behavior.

### Medium — Settings exposes a motion preference that conflicts with the requested default motion model

- Status: Confirmed in local browser.
- Reproduction: Open `/settings`.
- Actual: Settings contains Display and an Accessibility section with System, Full motion and Reduced motion controls.
- Expected: The master prompt asks for OS reduced-motion support while removing the visible motion configuration section.
- Impact: The current interface adds a product decision that the user must make and duplicates accessibility behavior.

### Medium — Rep Ticket category filter overflows horizontally on the mobile viewport

- Status: Confirmed visually in local browser at the browser's narrow viewport.
- Reproduction: Open `/profile/tickets`.
- Actual: The category row renders as a horizontal scrollbar across the page. Labels include `All tickets`, `The Grind`, `Volume`, `Personal records`, `Consistency`, `Recovery` and `Milestone`.
- Expected: Category controls should fit the mobile layout or use a deliberate compact scrolling control without creating a page-level overflow impression.
- Impact: The collection feels cramped and the horizontal scroll is easy to mistake for page overflow.

### Low — Share Studio preview is presented before a clear data state explanation

- Status: Confirmed visually in local browser.
- Reproduction: Open `/share` with the existing profile's available data.
- Actual: The poster preview renders `TODAY'S WORKOUT` and `No recorded data yet` in the visible canvas while the screen still presents export-oriented creative controls below.
- Expected: Empty and populated states should make the data state clear before users invest effort in customization.
- Impact: A user can interpret the preview as broken or incomplete.

### High — Exercise Library renders the complete 53-exercise catalog on initial entry

- Status: Confirmed in local browser.
- Reproduction: Open `/library` with the existing profile and inspect the page after it loads.
- Actual: The initial page includes an `OFFLINE CATALOG` results section with 53 movements before the user searches, chooses a muscle group or intentionally expands the full catalog.
- Expected: The initial view should show a manageable set of relevant exercises and reveal the full catalog through search, filters or an explicit All exercises action.
- Impact: Exercise discovery is overwhelming on mobile and conflicts with the progressive disclosure requirement.

### Medium — Exercise detail controls overlay the lower media area

- Status: Confirmed visually in local browser.
- Reproduction: Open Library, open Assisted Pull-Up, and wait for the detail sheet to settle.
- Actual: The Gym Visual GIF loads and animates, but the playback controls sit across the lower part of the media image.
- Expected: Controls should remain reachable while preserving an unobstructed view of the demonstration.
- Impact: Form details near the bottom of the image can be obscured.

### Low — New-user onboarding uses a three-step setup before the first workout

- Status: Confirmed in deployed QA profile `UNRACK QA Gym`.
- Reproduction: Create a local profile, enter QA details, then proceed through onboarding.
- Actual: The flow asks for name, avatar, age, height, current weight, target weight, training environment, goal, experience, preferred days and split before entering the app.
- Expected: The audit will compare this against the first-workout path before deciding whether the amount of setup is excessive.
- Impact: The setup is a long first-run commitment, though the flow completed successfully with valid QA values.

## Subjective recommendations

- Reduce the number of top-level Train sections and reserve program discovery for a deliberate action.
- Make today's workout and Start/Resume the first actionable content on Home and Train.
- Move appearance controls into Profile as specified by the master prompt.
- Replace the ticket filter scrollbar with a responsive control group.
- Use a distinct empty state for Share Studio before showing the poster editor.

Baseline automated tests passed — 15 tests, 0 failures. These cover measurements and poster rendering assertions. They do not verify browser interactions or exported image appearance.
Typecheck, production build and lint passed. Lint reported 10 existing warnings and no errors.
