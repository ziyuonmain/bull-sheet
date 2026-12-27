# BullSheet

> *Because pub math is total bull-sheet.*

A darts scoreboard for matches and practice on phones, tablets, and desktops. No ads, no account required and no telemetry collected.

<p align="center"><a href="https://ziyuonmain.github.io/bull-sheet/"><strong>🎯 Play BullSheet 🎯</strong></a></p>

## Highlights

- **Choose how to score:** switch between the interactive dartboard, speed keypad, and numpad.
- **Play solo or with friends:** eleven game modes, training drills, and five bot skill levels.
- **Keep your match records:** review stats and high turns, undo darts, import or export history, and share a match card.
- **Make it yours:** four themes and an installable PWA. Match data stays local, and play works offline after the first load.
- **Extras:** X01 checkout suggestions, announcer voice packs, and a pub excuse generator for missed darts.

## Screenshots

**Landing page**

  [![BullSheet setup screen with X01 selected and saved players The Nuke and Mighty Mike](docs/screenshots/landscape/setup.png)](docs/screenshots/landscape/setup.png)

**Match play**

| Landscape - dartboard | Portrait - numpad |
| :---: | :---: |
| [![Landscape X01 match with the interactive dartboard](docs/screenshots/landscape/x01_dartsboard.png)](docs/screenshots/landscape/x01_dartsboard.png) | [![Portrait X01 match with the numpad](docs/screenshots/portrait/x01_numpad.png)](docs/screenshots/portrait/x01_numpad.png) |

**Match history**

[![Match history for The Nuke and Mighty Mike](docs/screenshots/landscape/history.png)](docs/screenshots/landscape/history.png)

**And if you miss the dart:**

<p align="center"><a href="docs/screenshots/excuse.png"><img src="docs/screenshots/excuse.png" alt="Pub excuse generator"></a></p>

> :camera: More screenshots available in the [docs/screenshots](docs/screenshots) folder.

## Get started

Add players, choose a game, and start a match. Use the input selector during play to change how you enter darts.

### Roster

Open **Roster** to select several saved players, then tap **Done**. The lineup holds up to eight players, including guests and bots. Use **Add player** for guests and bots.

Use **Manage roster** to rename or delete a profile. Past match records keep their original names. Closing the dialog without tapping **Done** discards your changes.

### Sound and referee

In **Settings**, adjust the volume, sound effects, vibration, referee voice, and player turn announcements separately. For **X01, Highscore, and Elimination**, choose whether the referee calls each dart, the end-of-turn total, both, or neither. Other modes skip numeric calls.

Some totals above 60 require an internet connection because only selected high scores are bundled. Turn announcements use your browser's speech synthesis.

### Fox Hunt

The fox races around the board while the hunters try to catch up. Choose singles, doubles, or trebles and change the route. Based on [Fuchsjagd](https://www.darts1.de/dart-spiele/fuchsjagd.php).

The app has no runtime dependencies or build step.

## Development

```bash
npm start       # local server at http://localhost:8080
npm test        # unit and browser tests
npm run lint    # ESLint
```

Open the [local sample preview](http://localhost:8080/?preview=1) for six saved players and 16 matches. The preview stores its data separately from [normal play](http://localhost:8080/).

See [CONTRIBUTING.md](CONTRIBUTING.md) for project structure and contributor guidance.

## License

[GPL-3.0](LICENSE)
