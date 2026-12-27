# Changelog

All notable changes to **BullSheet** are documented in this file.

The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.6.0] - 2026-12-27

### Fox Hunt, Roster & Audio Controls

#### Added

- Added Fox Hunt for 2–8 players. Chase the fox around the board, choose a ring
  and route, and play again with the winner as the fox.
- Added a roster window for selecting several saved players at once, with search
  for larger lists. Manage roster lets you rename players directly in the list
  or remove them.
- Added separate controls for sound effects, referee voice, and player turn
  announcements, plus a preview of the selected voice in Settings and matches.

#### Changed

- Matches can now start with one player. Killer, Elimination, and Fox Hunt show
  when a bot will join automatically.
- Use Add player for friends and bots, then choose the bot difficulty in the
  lineup. Bots get editable names based on their difficulty.
- Choose score calls for each dart, the turn total, both, or neither in X01,
  Highscore, and Elimination. The turn total is the default for new players.
  Other modes skip numeric calls.
- Moved vibration alongside volume and sound effects. Referee settings collapse
  when the caller is off.
- Rules now have bold headings, and Rules and Roster use the same button style.
- Bob's 27 summaries now compare doubles hit with darts actually thrown.

#### Fixed

- Interrupted referee clips no longer trigger late or overlapping calls.
- Header icons and labels stay aligned across screen sizes.

#### Removed

- Removed the Quick Add bar in favor of the roster window.

---

## [1.5.4] - 2026-10-09

### Bot Skill Level Adjustments

#### Changed

- Reduced AI bot accuracy and tactical skill across all profiles, especially
  Beginner and Casual, to make opponents more beatable.

---

## [1.5.3] - 2026-10-09

### Gameplay, Audio & Quality-of-Life Improvements

#### Added

- Added a match-summary action to undo the winning dart and remove that result
  from local match history.

#### Changed

- X01 busts now end the visit and move play to the next player.
- Hit sounds now distinguish bullseyes, trebles, and ordinary segments.
- Normalized all referee clips across the three caller packs to bring their
  playback levels closer together.
- Updated in-app rules to match the available X01 scores, leg formats, life
  counts, and mode scoring.
- Added themed target and progress styling to Around the Clock.
- Updated README screenshots for setup, landscape and portrait match play,
  history, and the gravity excuse.
- Added gameplay screenshots for Cricket, Killer, Bob's 27, Shanghai, and
  Around the Clock.
- Clarified game rules, engine undo requirements, and local development
  commands in the documentation.
- Shortened the mobile drawer repository link label to “GitHub.”

#### Fixed

- Corrected Bob's 27 accuracy, Split Score hit/best-round/halved-round,
  Elimination best-visit, and Shanghai instant-win summary values.
- X01 first-to-5 and first-to-7 matches now continue to the selected leg
  count.
- Locked double-in darts now use their effective score for single-dart and
  visit-total announcements.
- Elimination ties now preserve a life, and Killer qualification requires the
  highlighted double.

---

## [1.5.2] - 2026-09-01

### Version Badge Direct Changelog Links & Settings About Integration

#### Added

- **Direct GitHub Changelog Linking**: Clicking the version badge on the
  header logo now forwards directly to the GitHub changelog preview in a new
  tab without interrupting logo navigation.
- **Settings & In-Game Modal About Integration**: Added version badge and
  direct release notes action buttons to the Settings About panel, in-game
  Settings modal, and mobile drawer footer.

#### Changed

- **Version Synchronizer Script**: Upgraded `scripts/bump_version.js` to
  automatically synchronize all version badge locations across the codebase.

---

## [1.5.1] - 2026-09-01

### Referee Audio & Speech Synchronization, Bot Pacing & Caller Coordination

#### Added

- **Comprehensive Voice Caller Unit Test Suite**: Added dedicated unit tests
  covering audio playback tracking, speech queueing, turn synchronization, and
  cleanup across scenarios.

#### Changed

- **Realistic AI Bot Throw Pacing**: Adjusted initial bot throw delay after
  turn transitions so AI players don't throw darts while voice callouts are
  actively speaking.

#### Fixed

- **Turn Total & Next Player Voice Overlap**: Eliminated audio collisions
  where human referee score callouts (HTML5 Audio) and next thrower
  announcements (Web Speech API) played simultaneously upon ending a turn.
- **Audio Queue & Cleanup on Undo**: Ensured `undo` and match exit abort all
  pending scheduled speech utterances and actively playing audio clips
  immediately.

---

## [1.5.0] - 2026-08-31

### Dart Numpad View, In-Game Settings Modal, Leg Win Transitions & Voice Polish

#### Added

- **ATM-Style Dart Numpad View**: Added a fast numpad entry mode with 0–9
  digit pad, 1-tap quick targets (`20`, `1`, `5`, `T20`, `Bull`, `25`),
  Double/Treble toggle rail, live calculation preview, and giant Enter key.
- **In-Game Settings Modal**: Dedicated non-interrupting settings modal
  accessible in-game via `⚙️ Settings` to adjust theme, master volume, audio
  mode, voice caller, and haptics without forfeiting or altering match state.
- **Luminous Leg Win Celebration & Manual Transition**: Checkouts trigger
  confetti, toast announcements, running leg standing pills, and a manual
  `[ 🎯 START NEXT LEG ➔ ]` button so players transition to the next leg on
  their own terms.
- **Match Specifications Panel**: Clear setup section header with dynamic
  visibility that hides automatically on fixed-rule game modes like Around the
  Clock and Bob's 27.

#### Changed

- **Natural Voice Caller Cadence**: Improved turn calls with human referee
  phrasing (`"{name}, your throw."`), deliberate pacing (`rate: 0.85`), and UK
  English neural voice priority.
- **Outline-Only Target Highlighting**: Dartboard and keypad views now use
  crisp outer-line highlighting for valid targets, preserving the board's
  authentic wire and segment colors.
- **Touch Ergonomics & Default View**: Default view is now
  `🎯 Dartboard View`, with enlarged 1.25rem Treble/Double modifier typography
  and clean `❌ MISS` labels.
- **Expanded Rules Modal**: Thoroughly audited and updated descriptions across
  all 10 darts modes with a clean `"Got It"` confirmation button.
- **Tailored Final Match Statistics**: Match completion tables dynamically
  render metrics strictly relevant to each respective game mode.

#### Fixed

- **Dropdown Input View Selection**: Fixed `#select-input-mode` event listener
  to cleanly switch between Dartboard, Keypad, and Numpad views.
- **Party Games Elimination Skipping**: Fixed turn cycling and undo in Killer
  and Elimination to safely skip players with 0 lives remaining.
- **Non-X01 Lifetime Metrics Isolation**: Ensured Party and Training game
  stats do not pollute X01 3-Dart averages.

---

## [1.4.3] - 2026-08-19

### Logo Branding, Distinct Mode Emojis & UI Polish

#### Added

- **Vector SVG Logo**: Replaced the header emoji placeholder with the official
  BullSheet logo.

#### Changed

- **Distinct Game & Role Emojis**: Replaced repetitive bullseye (`🎯`) icons
  with distinct emojis for Shooter (`🏹`), Bob's 27 (`🛡️`), George Noble
  (`🎙️`), Semi-Pro bot (`🏅`), and player profiles (`👤`).
- **Rules Modal Button**: Simplified confirmation button to "Got it!".

#### Fixed

- **Split Score Layout**: Fixed alignment of custom target inputs in landscape
  mode.

---

## [1.4.2] - 2026-08-17

### In-Game Mode Badge, Touch Target Scaling & Streamlined Post-Match Stats

#### Added

- **In-Game Mode Display Badge**: Top control bar now features an active game
  mode badge with responsive labels (`🎯 X01 (501 DO)`, `🦗 Cricket`,
  `🎯 Shanghai (7R)`, `🎯 Bob's 27`) in landscape and compact abbreviations
  in portrait.
- **Enhanced Target Hero Banners**:
  - *Shanghai*: Added prominent glowing target banner with real-time Single /
    Double / Treble combo hit tracker chips.
  - *Shooter*: Added target number highlight banner with live point multiplier
    scoring breakdown.
- **Responsive Audio Dropdown Labels**: Dynamically toggles between compact
  referee labels in mobile portrait and full caller names in landscape.

#### Changed

- **20px Dartboard Touch Targets**: Expanded the interactive SVG dartboard's
  Double and Treble ring widths to 20px for easier, more accurate finger
  tapping on touch screens.
- **Refined Button States**: Removed persistent gold fill on the Excuse button
  in favor of clean neutral resting state with active hover/press styling.

#### Removed

- **Radial Hit Heatmaps**: Removed radial board distribution heatmaps from
  Post-Match Summary and Lifetime Match History in favor of clean,
  game-focused stat cards and metric tiles.

---

## [1.4.1] - 2026-08-16

### UI Cleanup, Navigation Polish & Dynamic Changelog

#### Added

- **Dynamic In-App Changelog Loader**: The in-app release viewer now
  dynamically loads and parses `CHANGELOG.md` as the single source of truth,
  removing duplicate HTML markup and keeping release notes seamlessly
  synchronized offline.

#### Changed

- **Header & Title Streamlining**: Removed redundant promo subbadges
  (`No Ads • 100% Offline PWA`) and cleaned window title and drawer footer.
- **Navigation Icon Consistency**: Synchronized `📊` History and related
  navigation icons identically across mobile drawer and desktop tabs.
- **Repository Hygiene**: Untracked compiled `.pyc` / `.venv` cache files and
  updated `.gitignore`.

---

## [1.4.0] - 2026-08-16

### Mobile Portrait Overhaul & UI Streamlining

#### Added

- **Sandwich (Hamburger) Navigation Drawer**:
  - Top header features `🎯🐂 BullSheet` with prominent `v1.4.0` badge and a
    golden `☰` Menu trigger.
  - Slide-over drawer with quick access to *Play*, *History & Stats*,
    *Audio & Settings*, *Game Rules*, and *Changelog*.
- **In-App Changelog & Release Notes Viewer**:
  - Interactive changelog modal accessible directly from Header, Setup,
    Settings, and the Menu drawer.
  - Prominent `v1.4.0` version badges across the application.
- **Elimination & Killer Scoreboard Styling**:
  - Glowing Hero Target Banners (`🎯 SCORE TO BEAT`, `🔪 KILLER UNLEASHED`).
  - Dynamic visit status badges (`🔥 Set Target`, `✅ SAFE!`,
    `⚠️ Need 46+ to survive`).
  - High-contrast player status cards with visual life/shield badges
    (`🛡️🛡️🛡️`, `❤️❤️❤️`).

#### Changed

- **Pixel-Perfect Card Alignment**:
  - Keypad and Interactive Dartboard share 100% border-to-border outer width
    alignment with the Standings and Scoreboard cards above.
- **Zero Horizontal Scrolling in Portrait Mode**:
  - Converted Saved Roster chips, Split Score 9-round timeline, history mode
    filters, and multiplayer standings into responsive multi-row wrapping
    grids.
- **UI Clutter & Redundancy Cleanup**:
  - Replaced bulky checkout banner with a sleek TV-broadcast finish pill:
    `[ FINISH ]` / `[ SETUP ]`.
  - Removed redundant emoji prefixes and duplicated score indicators across
    all 10 game modes and dialogs.
- **In-Game Controls Toolbar**:
  - Streamlined toolbar into compact, single-line icon buttons:
    `[ℹ️] [🎯] [🐂] [🎙️ Voice ▾] [✕]`.

---

## [1.3.0] - 2026-08-16

### Player Analytics, Voice Packs & Saved Rosters

#### Added

- **Lifetime Player Analytics**:
  - Interactive player stats drilldown with 3-dart averages, first-9 averages,
    checkout efficiency, and high turns.
  - **SVG Dart Throw Heatmaps**: Visual radial density mapping showing player
    accuracy and cluster patterns.
- **Unified Audio & Referee Voice Packs**:
  - Support for *Russ Bray*, *George Noble*, and *British Pub Referee* audio
    styles.
  - Master volume control slider with live test audio preview.
  - Per-throw callouts and humorous pub banter options.
- **Persistent Saved Player Roster**:
  - Permanent roster storage with one-tap lineup selection chips.
- **Shareable Match PNG Cards**:
  - Client-side Canvas generator for exportable, high-resolution match summary
    cards.
- **Comprehensive Test Automation**:
  - Python test suite covering game engines, turn progression, and E2E
    mechanics.

---

## [1.2.0] - 2026-08-16

### Pro Speed Keypad & Visual Route Highlighting

#### Added

- **Pro Speed Dart Keypad**:
  - 1-Tap Pub Neighbors speed bar for rapid scoring (`20`, `1`, `5`, `T20`,
    `🔴 Bull 50`, `🟢 25`).
  - Live multiplier math point preview badges on all number buttons:
    `Double 2x` and `Treble 3x`.
- **Dual-Color Precision Route Guidance**:
  - Interactive SVG dartboard highlights checkout paths (Primary pulsating
    gold + secondary cyan guide).
- **Turn Flow & Pacing Refinements**:
  - 3rd throw slot retention across all game modes with guaranteed
    `➔ NEXT PLAYER` visit banner.
  - 4th throw auto-advancement protection to prevent turn blocking.

---

## [1.1.0] - 2026-08-16

### Party Games Suite & Tactical Bot AI

#### Added

- **Expanded 10-Game Collection**:
  - **Party & Pub Games**: *Split Score (Halve-It)*, *Killer*,
    *Elimination (Knockout)*, *Shanghai*.
  - **Practice Drills**: *Shooter*, *Highscore*, *Around the Clock*, and
    *Bob's 27* (World standard double training).
- **Tactical Multi-Tiered Bot AI**:
  - 4 distinct AI personalities: *Pub Casual* (30–40 Avg), *League Regular*
    (45–60 Avg), *Tournament Pro* (70–85 Avg), and *Ally Pally Master*
    (95–110 Avg).
  - AI adapts dynamically to standard games, doubles practice, cricket
    segments, and opponent elimination.
  - Auto-pairing for 1-player solo mode in party games.
- **Dedicated Game Rules & Objectives Modal**:
  - Interactive tutorial overlays explaining the rules and target mechanics
    for all 10 modes.

---

## [1.0.0] - 2026-08-16

### Initial Release: Core Darts PWA

#### Added

- **Core Dart Scoring Engine**:
  - Standard **501 / X01** with configurable starting scores (301, 501, 701)
    and out modes (Single Out, Double Out, Master Out).
  - **Cricket** with Standard and Cutthroat modes, real-time Marks Per Round
    (MPR), and closed segment indicators.
- **Interactive SVG Dartboard**:
  - High-precision radial coordinate hit detection with tactile click feedback
    and animated hit ripples.
- **100% Offline Progressive Web App (PWA)**:
  - Zero external dependencies, local browser storage persistence, and Service
    Worker offline caching.
  - Zero ads, zero paywalls, 100% free open-source software.
