# spell-snake

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zamrdzhu/spell-snake/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zamrdzhu/spell-snake/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Spell Snake — a word game where steering *is* spelling. A snake glides around a board
scattered with letters; eat the letters of the target word in order to spell it. The gold
letter is always the one you need next, cream letters are decoys (never letters of your
word), and a wrong bite costs one of your three lives. Each word runs against a clock,
finishing one pays a bonus plus your leftover seconds, and every finished word makes the
snake faster and the words longer. Arrow keys or WASD to steer, Space to pause, M to mute,
or use the on-screen pad with a mouse. Fully self-contained: static files, no network,
no sign-up, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html`.

Screenshots in `screenshots/` are real frames of the game, staged deterministically by
`game/src/shots.js` (`?shot=start|play|end` with a fixed seed): the how-to-play screen,
a round in progress, and the end of a round.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ta9jpaag&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
