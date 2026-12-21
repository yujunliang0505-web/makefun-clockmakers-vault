# The Clockmaker's Vault

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/yujunliang0505-web/makefun-clockmakers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/yujunliang0505-web/makefun-clockmakers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An entry for the [make.fun bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600)
"Make the best escape room game".

## The game

**The Clockmaker's Vault** locks you in Mabel & Sons' clock workshop at
midnight. The street door is barred from outside; the great brass vault
is the only way out, and dawn — eight minutes of lamplight — is coming.
Everything is drawn by the game's own code: a moonlit workshop of
ticking clocks, a book-lined study, and a two-tonne vault door with a
works panel of gear socket, fuse box, three dials and a crank.

Three rooms, one chain of locks, every clue hiding in plain sight:

- **The workshop** — a brass key glints in the fern's soil; a screwdriver
  waits in the toolbox; the big clock stopped at **11:47** with a loose
  brass gear screwed inside its panel.
- **The study** — the painting *Four moons over the harbour* (crimson,
  gold, teal, violet) orders the four tall books that hide a crank
  handle; the safe's keypad takes the stopped clock's time and yields a
  fuse — and a note with the moons' count.
- **The vault** — fit gear, fuse and crank, set the dials to **3-1-4**,
  and turn. Bolts draw back, dawn pours in, and you walk out into it.

Hovering names everything you can touch; found items ride in your
pockets and are used automatically where they belong. Three hints, a
countdown that quickens the ticking as dawn nears, a score for time and
hints spared, and a proper ending either way — escape at dawn, or the
lamplight dies. Clicks, key turns, keypad beeps, book thunks, gear
clunks and the vault's rumble are synthesized live with WebAudio — no
audio files. Static files, no network requests, works offline in any
desktop browser. Original name, art, puzzles and rules; no commercial
game copied.

Controls: **mouse** to explore and click, **H** hint, **M** sound,
**R** restart, number keys on the safe keypad.

## Run it

Open `game/index.html` in a desktop browser, or hand the entry in:

    node main.ts

which copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library. Outside the
grader, set `MAKEFUN_OUTPUT_DIR` to stand in for `/output`.

Screenshot scenes are built in: open `game/index.html?shot=workshop`,
`?shot=keypad`, `?shot=vault` or `?shot=win` to render each fixed state.

## Layout

- `main.ts` - entrypoint (Node 22+, standard library only)
- `vendor/makefun-game.ts` - the kit's library, unchanged
- `game/index.html` - the page shell
- `game/src/art.js` - the three rooms, drawn in code: workshop, study, vault
- `game/src/game.js` - state, puzzle chain, hotspots, HUD, keypad, endings
- `game/src/audio.js` - synthesized ticks, clicks, chimes and rumble
- `screenshots/` - workshop, safe keypad, vault opening, dawn escape
- `LICENSE` - MIT
