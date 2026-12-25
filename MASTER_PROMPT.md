# UNRACK — Master UX Refinement & Production Stabilization

Act as a senior product designer, frontend engineer and quality assurance engineer responsible for refining UNRACK into a premium, intuitive and reliable fitness application.

Live deployment: https://unrack-omega.vercel.app/

The application already has substantial functionality and a premium visual identity. However, several areas feel overwhelming, inconsistent or unfinished.

This is a refinement and stabilization update, not a complete rebuild.

## Primary objectives

- Reduce cognitive load.
- Simplify workout discovery and exercise selection.
- Fix broken interactions.
- Remove unnecessary features and buttons.
- Remove achievements from the user experience.
- Establish Rep Tickets as the exclusive collectible reward system.
- Simplify Profile and Settings.
- Improve animation consistency.
- Preserve existing functionality and user data.

Read AGENTS.md, DESIGN.md and the existing project architecture before implementing changes.

Use the installed skills where applicable:
- Frontend Design.
- UI/UX Pro Max.
- Emil Kowalski Animate.
- React Best Practices.
- Browser Testing / Playwright.

Use the existing technology stack and design system.

---

# PHASE 1 — REAL USER APPLICATION AUDIT

Interact with the actual application using browser testing tools.

Do not rely exclusively on source code inspection.

Test the deployed application and local development version using isolated test profiles.

Evaluate the application from five perspectives:

1. A complete beginner.
2. An experienced gym user.
3. A home workout user.
4. A user creating a custom workout.
5. A returning user who wants to quickly start today's session.

Inspect every major screen:

- Login and registration.
- Onboarding.
- Home.
- Train.
- Exercise Library.
- Workout editor.
- Active workout.
- Workout completion.
- Progress.
- Share Studio.
- Rep Tickets.
- Profile.
- Settings.

Identify:

- Broken buttons.
- Dead interactions.
- Placeholder features.
- Excessive information.
- Duplicate functionality.
- Confusing navigation.
- Unnecessary steps.
- Exercise selection issues.
- Data persistence issues.
- Visual inconsistencies.
- Mobile responsiveness issues.
- Animation performance issues.
- Console errors.
- Failed network requests.

Record reproduction steps and screenshots for confirmed issues.

Create UX_AUDIT.md.

Classify issues as Critical, High, Medium or Low.

Distinguish confirmed bugs from subjective design recommendations.

After completing the audit, proceed with the following implementation phases. Do not stop at the audit or wait for approval.

---

# PHASE 2 — REMOVE UNNECESSARY INTERFACE ELEMENTS

Audit every visible button and interactive control.

Every interactive element must have a meaningful, functional purpose.

- Fix broken essential buttons.
- Remove decorative buttons that appear interactive.
- Remove unimplemented features from the visible interface.
- Remove redundant actions.
- Remove duplicate navigation paths where they cause confusion.
- Remove unnecessary explanatory text.
- Remove excessive cards and nested containers.
- Remove misleading labels.
- Replace confusing terminology with clear user-facing language.

Do not remove essential functionality simply to make screens visually cleaner.

Use progressive disclosure instead of displaying every available option simultaneously.

---

# PHASE 3 — SIMPLIFY THE HOME DASHBOARD

Make Home immediately useful to returning users.

Prioritize:

1. Today's scheduled workout.
2. Start or Resume Workout.
3. Weekly training consistency.
4. Essential progress statistics.
5. Recent Rep Ticket, when relevant.

The primary workout action should be obvious without scrolling through multiple sections.

Remove achievement widgets, redundant motivational content and unnecessary dashboard cards.

Handle these states correctly:

- New user.
- No selected program.
- Scheduled training day.
- Rest day.
- Active workout.
- Completed workout.

Do not fabricate progress statistics.

---

# PHASE 4 — COMPLETE TRAIN SECTION REDESIGN

The current workout section feels overwhelming.

Reorganize Train around clear user intentions.

At the top, retain a premium Gym / Home segmented control.

Automatically prioritize the user's preferred training environment selected during onboarding.

The main Train experience should contain:

### Today's Workout

One prominent recommended or scheduled workout card.

Display:

- Workout name.
- Targeted muscles.
- Exercise count.
- Estimated duration.
- Start Workout.
- Preview and Customize.

### My Routines

Display the user's saved workouts and selected programs.

Support:

- Start.
- Edit.
- Duplicate.
- Delete with confirmation.
- Reorder exercises.

### Explore Programs

Keep curated workout programs inside a dedicated discovery experience.

Gym programs:

- Push Pull Legs.
- Bro Split.
- Upper Lower.
- Full Body.
- Strength Training.
- Muscle Building.

Home programs:

- Zero Equipment.
- Dumbbell Only.
- Resistance Bands.
- Core and Abs.
- Conditioning.
- Mobility and Recovery.

Avoid showing all programs simultaneously on the main Train screen.

Use appropriate category filtering and concise program previews.

### Quick Start

Allow experienced users to immediately begin an empty workout and add exercises as they train.

### Create Workout

Provide a clear custom routine builder.

Allow users to select exercises, configure sets, repetitions and rest intervals, reorder exercises and save routines.

Ensure every action works correctly.

---

# PHASE 5 — FIX EXERCISE SELECTION COMPLETELY

Exercise selection is currently difficult and overwhelming.

Create one reusable exercise picker used consistently throughout the application.

Use a mobile-friendly full-screen sheet or appropriately sized desktop dialog.

Include:

- Search by exercise name.
- Muscle group categories.
- Equipment filters.
- Recommended essential exercises.
- Recently used exercises.
- Favorites, if already implemented.
- Static GIF thumbnails.
- Clear selected and unselected states.
- Multiple exercise selection.
- Selected exercise count.
- Sticky Add Selected Exercises button.

Muscle categories should include:

- Chest.
- Back.
- Shoulders.
- Biceps.
- Triceps.
- Legs.
- Core.
- Full Body.

Do not display the entire exercise database immediately.

Show a manageable selection of relevant exercises first, with search and filtering available for the complete library.

### Exercise cards

Each exercise should display:

- Thumbnail.
- Exercise name.
- Primary muscle group.
- Equipment.
- Selection indicator.

Opening exercise details should display:

- Existing animated GIF.
- Instructions.
- Targeted muscles.
- Common mistakes.
- Form guidance.
- Alternatives where available.

Opening or closing exercise details must not reset the user's selections.

### Functional requirements

Users must be able to:

- Select and deselect multiple exercises.
- Add exercises to existing workouts.
- Remove exercises.
- Replace exercises.
- Reorder exercises.
- Edit sets, repetitions and rest periods.
- Save customized programs.
- Reopen saved routines.
- Start the exact customized workout.

Trace the complete data flow from exercise selection to database persistence and active workout rendering.

Fix any state management or persistence issues discovered.

Do not silently discard selected exercises.

Reuse existing exercise IDs and local GIF assets.

Do not download or generate additional GIFs.

Preserve copyright attribution and verified licensing.

---

# PHASE 6 — REFINE THE ACTIVE WORKOUT EXPERIENCE

Make active workouts focused and distraction-free.

Display:

- Current exercise.
- Exercise demonstration when requested.
- Previous performance.
- Sets and repetitions.
- Weight or duration inputs.
- Set completion.
- Rest timer.
- Exercise completion.
- Next exercise.
- Workout progress.
- Finish Workout.

Support gym and home workout tracking types.

Validate numeric inputs.

Prevent accidental workout completion.

Persist active sessions automatically.

Ensure refreshing or temporarily closing the application does not lose workout progress.

Allow users to add, replace or remove exercises during a workout without corrupting completed records.

Prevent duplicate workout records.

Use real performance data.

Maintain accurate volume calculations and appropriate bodyweight exercise metrics.

---

# PHASE 7 — REMOVE THE ACHIEVEMENTS EXPERIENCE

Remove achievements as a user-facing feature.

Rep Tickets will become the exclusive collectible reward system.

Remove:

- Achievement sections.
- Achievement badges.
- Achievement widgets.
- Achievement unlock popups.
- Achievement notifications.
- Achievement progress bars.
- Achievement navigation.
- Achievement sharing options.
- Achievement-related settings.

Disable future achievement unlock events and notifications.

Remove unused achievement UI components where safe.

Preserve historical achievement records during this update. Do not destructively delete existing database records.

Do not remove:

- Personal records.
- Workout statistics.
- Training consistency.
- Exercise progress.
- Bodyweight progress.

Personal records are performance metrics and must remain available.

---

# PHASE 8 — REBUILD AND SIMPLIFY REP TICKET LOGIC

Rep Tickets are UNRACK's signature reward feature.

Do not introduce another reward system.

Preserve the original six physical ticket designs:

1. THE GRIND — Electric lime #D4FA52.
2. HEAVY HITTER — Silver #C8C9CE.
3. LIMIT BREAKER — Gold #DDB65C.
4. LOCKED IN — Lavender #A8A1E5.
5. AGAINST THE ODDS — Terracotta #E9A17D.
6. BUILT DIFFERENT — Mint #86C5B5.

Preserve:

- Original physical ticket proportions.
- Bold black typography.
- Category-specific icons.
- Perforated dividers.
- Semicircular ticket cutouts.
- Serial numbers.
- Subtle paper texture.
- Decorative barcodes.
- UNRACK branding.

Recover the original ticket design from existing components or version history if necessary.

Do not redesign tickets into generic dark dashboard cards, achievement badges or progress posters.

### Ticket earning rules

Inspect the existing ticket earning logic.

Simplify it into a centralized, deterministic reward service.

Each eligible completed workout should generate exactly one ticket.

Use meaningful category conditions based on real workout data.

Suggested category meanings:

- The Grind: Standard completed workout.
- Heavy Hitter: Meaningful training volume milestone.
- Limit Breaker: Genuine personal record.
- Locked In: Training consistency milestone.
- Against the Odds: Returning after a meaningful training break.
- Built Different: Significant long-term training milestone.

Define appropriate thresholds after inspecting existing rules and available data.

Do not encourage unsafe training volume, excessive workout frequency or skipping rest days.

If multiple categories qualify, apply a consistent documented priority rule.

Use stable unique ticket IDs and associate each ticket with its completed workout session and active profile.

Prevent duplicate tickets from:

- Refreshing the page.
- Repeated completion actions.
- Reopening workout summaries.
- Repeated reward processing.
- Application restarts.

Preserve previously earned tickets.

---

# PHASE 9 — PERFECT THE TICKET REVEAL

Keep exactly one signature ticket reveal animation: the existing premium Swarm animation.

Do not introduce additional animation variants.

The experience should be:

Workout completed → Workout summary → Newly earned ticket → First-time reveal → Ticket added to collection.

### Reveal interaction

Preserve the existing physical ticket tearing interaction.

- The user swipes along the perforation.
- The ticket responds naturally to finger movement.
- The detached section separates.
- The existing Swarm particle animation plays.
- Reveal the relevant workout statistic or reward message.
- Confirm the ticket has been added to the collection.

Provide a simple tap alternative.

Use the existing animation implementation rather than unnecessarily rebuilding it.

### Reveal rules

- Play only for a newly earned, previously unrevealed ticket.
- Persist the revealed state.
- Do not replay on refresh.
- Do not replay when opening Profile.
- Do not replay when sharing a ticket.
- Do not replay when reopening an old workout.
- Allow users to skip the reveal without losing their ticket.
- An unrevealed ticket may be revealed once later.
- Never generate another ticket during the reveal process.

Keep the animation smooth, restrained and premium.

Do not let reward animations block workout persistence.

---

# PHASE 10 — SIMPLIFY THE REP TICKET COLLECTION

Make Rep Tickets prominent within Profile.

Display:

- Total collected tickets.
- Recent tickets.
- View Full Collection.

Create a dedicated collection view with:

- Clean two-column mobile gallery.
- Responsive desktop layout.
- Category filtering.
- Chronological sorting.
- Individual ticket details.

Each collected ticket should display:

- Original category design.
- Serial number.
- Earned date.
- Associated workout.
- Relevant workout statistic.

Do not display motivational quotes in the Profile collection or ticket detail screen.

Do not use reward reveal animations inside the collection.

Use subtle transitions when opening ticket details.

Keep the original ticket design when exporting or sharing tickets.

Do not merge ticket sharing with Share Studio.

---

# PHASE 11 — PRESERVE AND REFINE SHARE STUDIO

The existing Share Your Progress section should remain a separate creative experience.

Rep Tickets are earned collectibles.

Share Studio creates customizable fitness posters.

Preserve the existing:

- Volt template.
- Midnight template.
- Editorial template.
- Workout summaries.
- Weekly and monthly recaps.
- Exercise progress.
- Personal records.
- Bodyweight progress.
- Optional photo customization.
- Image export functionality.

Remove achievement-related sharing categories.

Do not add Rep Ticket designs to the progress poster template carousel.

Keep progress sharing optional.

Ensure real workout statistics are used.

Test high-resolution PNG exports and native sharing fallbacks.

Fix clipping, font rendering, incorrect aspect ratios and overlapping content.

Do not unnecessarily redesign working poster templates.

---

# PHASE 12 — REDESIGN AND DECLUTTER PROFILE

Organize Profile using this hierarchy:

1. Avatar, name and Edit Profile.
2. Essential training statistics.
3. Rep Ticket collection.
4. Appearance controls.
5. Training preferences.
6. Personal information.
7. Settings.

Use a clean, premium editorial layout.

Remove achievements completely from the Profile interface.

Avoid redundant cards, excessive labels and unnecessary statistics.

Make profile editing functional.

Preserve existing avatars and user preferences.

Keep local profile data isolated by profile ID.

---

# PHASE 13 — MOVE LIGHT AND DARK MODE INTO PROFILE

Place an immediately accessible Appearance section directly inside Profile.

Use a premium two-option segmented control:

- Light.
- Dark.

Dark mode remains the default UNRACK experience.

Remove duplicate appearance controls from nested Settings pages.

Preserve existing theme palettes.

Dark:
- Background #0C0C0C.
- Surface #1A1A1A.
- Text #FAFAFA.

Light:
- Background #F5F5F0.
- Surface #FFFFFF.
- Text #151515.

Brand accent:
- #D4FA52.

Ensure accessible contrast in both themes.

Preserve the existing smooth theme transition.

Persist the selected theme locally.

Apply the selected theme before initial rendering to prevent flashing.

Theme changes must not reset active workouts or application state.

Do not recolor original Rep Tickets or independent Share Studio templates.

---

# PHASE 14 — MOTION AND ACCESSIBILITY CLEANUP

Remove visible Accessibility and Motion settings sections from Settings.

Remove:

- Manual animation intensity sliders.
- Unnecessary motion toggles.
- Duplicate animation preferences.

Enable the full premium motion experience by default.

Use the existing Motion library and Emil Kowalski animate skill.

Maintain consistent animation timing, easing and interaction feedback.

Keep:

- Smooth page transitions.
- Animated segmented controls.
- Shared layout transitions.
- Premium modal and sheet entrances.
- Subtle button press feedback.
- Exercise completion feedback.
- Existing ticket reveal.
- Share Studio transitions.

Avoid excessive entrance animations, continuous background effects and unnecessary animation replays.

Preserve automatic operating system prefers-reduced-motion support.

Preserve keyboard navigation, screen reader labels, accessible contrast and focus management.

Hide unnecessary accessibility configuration controls without removing underlying accessibility functionality.

Optimize for smooth performance on iPhone 11 and comparable mobile devices.

---

# PHASE 15 — SIMPLIFY SETTINGS

Retain only meaningful, functional settings.

Suggested sections:

### Training
- Measurement units.
- Training environment.
- Workout preferences.
- Default rest timer.

### Preferences
- Sound, if functional.
- Vibration, if supported.

### Data and privacy
- Export local data, if implemented.
- Backup and restore, if implemented.
- Privacy information.

### About
- About UNRACK.
- Application version.
- Exercise media credits.
- Third-party licenses.

### Account
- Logout.
- Local profile management, if implemented.

Remove:

- Achievement settings.
- Accessibility settings interface.
- Motion intensity controls.
- Duplicate appearance settings.
- Placeholder settings.
- Non-functional cloud synchronization options.
- Unimplemented backend-dependent account options.

Do not display features that are not actually available.

Do not implement Supabase or Google authentication during this update.

---

# PHASE 16 — DESIGN SYSTEM CONSISTENCY

Preserve UNRACK's premium visual identity.

Brand:
UNRACK — Earn every rep.

Design direction:

- Premium sports technology.
- Athletic editorial typography.
- Graphite surfaces.
- Electric-lime accents.
- Generous negative space.
- Clear visual hierarchy.
- Sophisticated motion.

Avoid:

- Generic SaaS dashboard aesthetics.
- Excessive rounded cards.
- Unnecessary gradients.
- Glassmorphism.
- Visual clutter.
- Excessive explanatory text.
- Childish reward illustrations.
- AI-slop aesthetics.

Reuse existing premium fonts and design tokens.

Make layouts consistent across mobile and desktop.

Prioritize mobile usability.

Ensure touch targets are sufficiently large and important actions are easy to reach.

Do not rebuild working components unnecessarily.

---

# PHASE 17 — DATA INTEGRITY AND ARCHITECTURE

Preserve the existing local authentication and IndexedDB architecture.

Do not introduce a backend.

Do not delete existing user data.

Preserve:

- Local profiles.
- Onboarding preferences.
- Exercise database.
- Custom routines.
- Selected programs.
- Active workouts.
- Workout history.
- Logged sets.
- Personal records.
- Bodyweight records.
- Earned Rep Tickets.
- Appearance preferences.

Use non-destructive versioned migrations if database changes are required.

Keep user records associated with the correct local profile.

Centralize duplicated business logic.

Remove unused UI code only after verifying it is not required elsewhere.

Do not install unnecessary dependencies.

Do not expose personal information in logs.

Treat local authentication as prototype authentication, not secure online accounts.

---

# PHASE 18 — COMPLETE END-TO-END TESTING

Use Playwright or available browser testing tools.

Do not claim functionality works without actually testing it.

### Scenario A — New gym user

Register local profile → Select Gym → Complete onboarding → Select program → Customize exercises → Start workout → Complete sets → Finish workout → Earn ticket → Open Profile.

### Scenario B — Home workout user

Select Home → Choose available equipment → Receive appropriate program → Start workout → Complete timed and repetition-based exercises → Finish workout → Verify progress and ticket.

### Scenario C — Custom workout

Create routine → Search exercises → Filter by muscle → Select multiple exercises → Preview GIF → Confirm selection → Reorder exercises → Save → Refresh → Reopen → Complete workout.

### Scenario D — Ticket integrity

Complete workout → Earn ticket → Reveal once → Refresh → Reopen workout → Open collection → Share ticket.

Verify that no duplicate tickets or repeated reveal animations occur.

### Scenario E — Appearance

Switch Light and Dark mode directly from Profile.

Verify persistence after refresh and correct rendering across all screens.

Test theme switching during an active workout.

### Scenario F — Share Studio

Create workout poster → Select template → Customize content → Export image → Inspect exported PNG → Test native sharing fallback.

### Scenario G — Regression testing

Verify:

- Existing workout data remains intact.
- Exercise selection persists.
- Saved routines can be edited.
- Active sessions recover correctly.
- Timers remain accurate.
- Progress statistics update correctly.
- Achievement UI is completely removed.
- Rep Tickets remain functional.
- Every visible button has a working action.
- Settings contain no placeholders.
- Mobile navigation works.
- No horizontal overflow.
- No significant console errors.
- No unnecessary network requests.

Test mobile and desktop viewport sizes, including approximately 390 × 844 for iPhone 11.

Inspect actual screenshots.

Run build, lint, type checking and available automated tests.

Fix confirmed regressions before considering the task complete.

---

# PHASE 19 — FINAL DELIVERABLES

Create:

### UX_AUDIT.md
Document confirmed issues, reproduction steps, severity and screenshots.

### CLEANUP_REPORT.md
Document:

- Removed unnecessary features.
- Fixed buttons.
- Workout experience improvements.
- Exercise selection fixes.
- Achievement removal.
- Rep Ticket logic changes.
- Profile and Settings improvements.
- Theme changes.
- Database migrations.
- Test results.
- Remaining known issues.

### Final implementation summary

Provide a concise summary of:

- What was changed.
- What was tested.
- What remains unresolved.
- Any required manual configuration.

Do not claim production readiness if important tests fail.

Do not stop after creating mockups, recommendations or an implementation plan.

Implement the actual changes, verify them and preserve existing working functionality.

Do not deploy automatically or push destructive changes to the remote repository.

The final product should feel simpler, faster, more reliable and more intentional.

UNRACK should feel like a professionally designed fitness product, not a collection of disconnected features.

Earn every rep.