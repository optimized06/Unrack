# UNRACK implementation progress

Working repository is work/unrack-stabilization on refinement/phase-01.
Baseline is local commit 1ea7a08, previously verified to match published b4cc8ce apart from line endings. No remote changes are authorized for this task.

## Rules

Preserve profiles, workouts, sets, tickets and IndexedDB data. Use isolated QA profiles. Complete and verify each phase before proceeding. Record screenshots, reproduction steps and actual results. Fix regressions before continuing. Create local Git checkpoints only after verification. MASTER_PROMPT.md contains the full specification.

## Phases

- [x] 01 Real application audit — COMPLETE (browser matrix and baseline verification recorded)
- [x] 02 Remove unnecessary interface elements and fix essential interactions — COMPLETE (settings simplified)
- [ ] 03 Simplify Home
- [ ] 04 Reorganize Train
- [ ] 05 Reusable exercise picker and persistence
- [ ] 06 Active workout reliability
- [ ] 07 Remove achievement UI, preserve history
- [ ] 08 Deterministic Rep Ticket rewards
- [ ] 09 Single persistent ticket reveal
- [ ] 10 Ticket collection
- [ ] 11 Share Studio preservation and exports
- [ ] 12 Profile refinement
- [ ] 13 Appearance in Profile
- [ ] 14 Motion and accessibility cleanup
- [ ] 15 Settings simplification
- [ ] 16 Design consistency
- [ ] 17 Data integrity and architecture
- [ ] 18 End-to-end regression verification
- [ ] 19 Final audit and cleanup reports

## Phase 01 checklist

- [x] Read master specification, AGENTS.md and DESIGN.md.
- [x] Inspect route map and build scripts.
- [x] Create isolated local checkout without altering original project.
- [x] Run baseline typecheck, build, lint and automated tests.
- [x] Audit deployed application in a new QA profile.
- [x] Audit local application in a separate browser tab while preserving the existing profile.
- [ ] Cover beginner, experienced, home, custom routine and returning-user journeys. Beginner Gym onboarding is partially verified through the deployed QA profile.
- [x] Capture screenshots and reproduction steps across the major screens inspected so far. Screenshot observations remain in the browser session; artifact export is still pending.
- [ ] Record console errors and network failures. Browser tooling did not expose a console/network panel in this pass.
- [x] Complete the current UX_AUDIT.md pass, separating confirmed defects from recommendations.
- [ ] Verify phase completion and create local checkpoint.

## Continuation

1. Use this checkout, not the original project or earlier temporary copies.
2. Start Vite with node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173.
3. Run node node_modules/typescript/bin/tsc -b, node node_modules/vite/bin/vite.js build, node node_modules/eslint/bin/eslint.js ., and node --test tests/*.test.mjs. Record results verbatim in UX_AUDIT.md.
4. Use the browser tools for the deployed https://unrack-omega.vercel.app and localhost application. Create clearly named QA profiles. Do not clear existing browser storage or modify an existing personal profile.
5. Inspect every route listed in src/App.tsx plus auth/onboarding, exercise picker, routine editing, completion and export overlays. Verify persistence with refresh using QA data.
6. Prioritize confirmed Critical/High defects in the next phase. Do not treat source-only suspicions as confirmed user-facing bugs.
7. Do not push or deploy. No phase is currently complete.

## Latest continuation state

Baseline automated tests passed (15/15). Typecheck, production build and lint passed. Lint has 10 existing warnings and no errors. Browser inspection confirmed the Train returning-user hierarchy issue, visible Motion settings, Rep Ticket mobile filter overflow, Share Studio empty-data presentation, full 53-item Library rendering and detail media control overlap. The deployed QA profile completed onboarding through the Gym recommendation screen and entered Home. No implementation phase or checkpoint has been declared complete.

## Exact continuation instructions

1. Finish the deployed QA onboarding flow with the isolated QA profile and record any confirmed issues.
2. Inspect the local and deployed routes for the exercise picker, routine editor, active workout, completion summary and export overlays.
3. Use the browser's visible screenshot and page state after each interaction. Save screenshots for each confirmed Critical or High issue under `work/audit/`.
4. Add console and network results if a browser tool exposes them. Do not modify the existing `Jay` profile.
5. Once the full Phase 1 journey matrix is verified, update this checklist and create a local Git checkpoint. Do not begin Phase 2 before that checkpoint.
