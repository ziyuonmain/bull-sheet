# BullSheet

> *Because pub math is total bull-sheet.*

A darts scoreboard web app that runs in your browser. No ads, no accounts, no install required. Works offline once loaded.

<p align="center">
  <strong>🎯 <a href="https://ziyuonmain.github.io/bull-sheet/">Play BullSheet</a> 🎯</strong>
</p>

Designed to run on a phone or tablet at the oche. Or honestly, a laptop on the kitchen table.

`<rant>` Mostly vibe-coded in an evening, because every other darts app insists on showing you endless 30-second ads with an "x" button harder to find than Waldo — all before you can subtract 180 (or in my case, 26) from 501. `</rant>`

---

## 📸 Screenshots

> For more examples, check out `assets/screenshots/`, or just start playing!

| Keypad Buttons | Interactive Dartsboard |
| :---: | :---: |
| <img src="assets/screenshots/landscape/x01_keypad.png" alt="BullSheet Pro Speed Keypad" width="100%" /> | <img src="assets/screenshots/landscape/x01_dartsboard.png" alt="Interactive SVG Dartboard" width="100%" /> |

| History Stats | Various Themes |
| :---: | :---: |
| <img src="assets/screenshots/landscape/history_top.png" alt="Lifetime Stats & Match Log" width="100%" /> | <img src="assets/screenshots/portrait/settings_excel.png" alt="Match Setup and Game Modes" width="50%" /> |

---

## ✨ What It Does

### 11 Game Modes

| Mode | What It Is |
| :--- | :--- |
| **X01** | 101 / 301 / 501 (default) / 701 with configurable In/Out rules (Straight In, Double Out, etc.), Legs & Sets |
| **Cricket** | Standard and Cutthroat, with marks-per-round tracking |
| **Split Score** | Halve-It — miss your target, lose half your score |
| **Killer** | Party game: claim a double, gain killer status, hunt opponents' lives |
| **Elimination** | Beat the previous player's 3-dart total or lose a life |
| **Shanghai** | Sequential rounds, instant win if you hit single + double + treble in one turn |
| **Around the Clock** | Race from 1 → 20 → Bull, with double/treble jumps |
| **[Fox Hunt](https://www.darts1.de/dart-spiele/fuchsjagd.php)** | The fox races clockwise from D18. Hunters chase from D20. Choose singles, doubles or trebles and change the route. |
| **Bob's 27** | The classic doubles training drill (start at 27, hit your doubles or lose points) |
| **Highscore** | Fixed-round scoring practice (5, 7, or 10 rounds) |
| **Shooter** | Random target accuracy drill |

### Two Input Methods
- **Pro Speed Keypad** — Quick-tap buttons for common scores (20, 1, 5, T20, Bull, 25, Miss) with multiplier toggles (Double, Treble). Fast enough for real match play.
- **Interactive SVG Dartboard** — Tap directly on the board. Highlights checkout routes during X01 finishes.

Toggle between them mid-game with the 🎯 button.

### Match lineup

Open **Roster** to select several saved players, then tap **Done**. New players join in selection order. Guests and bots keep their places and count toward the eight-player limit. Use **Add player** for guests and bots. Search appears when the roster has more than eight saved players.

Use **Manage roster** to edit or delete a profile. Past match records keep their original names. Closing the dialog without tapping **Done** discards your changes.

### Caller Voice Packs
Three pre-recorded audio caller packs with score announcements:
- **🎙️ Russ Bray** ("The Voice")
- **🎯 George Noble**
- **🎩 British Referee**

In **Settings → Sound & Feedback**, adjust master volume, switch sound effects on or off and control vibration for dart hits and undo on supported devices.

In **Settings → Referee**, enable or disable the caller and preview the selected voice. Game shots play in all modes with the referee enabled. Optional player turn announcements use your browser’s speech synthesis.

For **X01, Highscore and Elimination**, choose **Off**, **Each dart**, **End of turn** (default), or **Both**. This preference is shared across the three modes. Other modes omit numeric calls and hide this option during play. Some totals above 60 require an internet connection because only selected high scores are bundled.

### AI Opponents
Five bot difficulty profiles for solo practice:

| Bot | Skill |
| :--- | :--- |
| 🤡 Beginner | Your mate who's "never played before" |
| 🍺 Casual | Pub league regular |
| 📊 Tactician | Plays the percentages |
| 🎯 Semi-Pro | County-level |
| 👑 Master | Not fun to play against |
### Other Stuff

- **Save your mates** — Add regulars, tap to add them to the lineup
- **Match history** — Local match log with 3-dart averages, 180 counts, and high turns
- **Match card export** — Generates a shareable PNG summary of the match
- **History import/export** — Backup and restore match data as JSON
- **Rules reference** — Built-in rules popup for each game mode
- **Checkout suggestions** — PDC checkout route lookup for X01 finishes
- **Multi-step undo** — Works across all game modes
- **4 color themes** — Pub Chalkboard (default), Excel Sheet, PDC Arena (neon), OLED Midnight
- **Pub excuse generator** — Missed the board? No worries, I got you covered.

  ![Pub Excuses](assets/screenshots/excuse.png)

### Mobile at the Oche (PWA)
- Installable as a Progressive Web App (Add to Home Screen on mobile browsers)
- High-contrast, large touch targets designed for phone mounts and kitchen tablets
- Everything stored locally in `localStorage` — 100% offline-first, no accounts or telemetry

<p align="center">
  <img src="assets/screenshots/portrait/home_top.png" alt="Mobile Game Modes" width="23%" />
  &nbsp;&nbsp;
  <img src="assets/screenshots/portrait/home_bottom.png" alt="Mobile Match Setup & Lineup" width="23%" />
  &nbsp;&nbsp;
  <img src="assets/screenshots/portrait/x01_keypad.png" alt="Mobile Match Play" width="23%" />
  &nbsp;&nbsp;
  <img src="assets/screenshots/portrait/x01_dartsboard.png" alt="Mobile Interactive Dartboard" width="23%" />
</p>

---

## 💻 Tech Stack

Built with pure web standards — zero frameworks, zero runtime dependencies, zero build steps:

- **Logic**: Vanilla ES6+ JavaScript (Modular classes)
- **UI & Themes**: Semantic HTML5 & CSS3 variables (Dark-mode & oche-contrast)
- **Dartboard**: Pure SVG with coordinate-based ring and segment hit detection
- **Audio Engine**: Web Audio API with pre-recorded MP3 caller voice packs
- **Storage & PWA**: Service Worker cache & `localStorage` (100% offline-first)

---

## 🛠️ Development & Contributing

```bash
# Start local dev server (http://localhost:8080)
npm start

# Run full test suite
npm test
```

Open [the local sample preview](http://localhost:8080/?preview=1) for six saved players and 16 matches. The preview stores its data separately from [normal play](http://localhost:8080/). Refreshing keeps your changes.

For project architecture, test suite organization, and contributor guidelines, see [**CONTRIBUTING.md**](CONTRIBUTING.md).

---

## 📄 License

[GPL-3.0](LICENSE)
