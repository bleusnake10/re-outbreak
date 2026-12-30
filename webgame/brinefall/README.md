# Brinefall

A survival horror game in one offline HTML file. Open `dist/brinefall.html` in a current browser; nothing is installed or downloaded.

It is an original game in the fixed-camera survival horror genre. It contains no code, art, audio, text, characters or maps from any other game, and it does not use the recompiler elsewhere in this repository.

**Slack Tide.** The last ferry is cancelled and something is growing in the tap water. Three of you have to get from the terminal, through the aquarium, to the end of Pier 1 before the bloom takes you.

- Four survivors with different strengths. You play one; two more come along, fight, heal, carry things and take orders.
- The bloom gauge climbs all the time and faster when you are hurt. At 100% you are one of them.
- Bodies that still glow stand up again unless you finish them.
- The bag is real time, and trading is face to face.
- Ten rooms, three difficulties, several endings, a locker code and two weapon locations that change each run.

## Controls

| | Keyboard and mouse | Gamepad |
|---|---|---|
| Move, run | WASD or arrows, Shift | Left stick, B |
| Use | E | A |
| Aim, fire or strike | Right mouse or J, left mouse or F | Left trigger, right trigger |
| Reload, heal | R, H | X, from the bag |
| Bag, call partners | Tab, Q then 1 to 4 | Y, left stick click |
| Lamp, map, menu | L, M, Esc | Right stick click, Back, Start |

Touch controls appear on phones and tablets. Settings has tank controls, brightness, camera shake and picture quality. The game saves at every door until the final stand on the pier.

## Working on it

```
node build.mjs                                  # src/ -> dist/brinefall.html
node test/inputs.mjs                            # keyboard, touch, gamepad, save, retry
node test/playthrough.mjs 2 standard            # a bot plays the whole scenario; calm | standard | storm
SOLO=1 node test/playthrough.mjs 1 calm         # the same with both partners gone
```

The tests need Playwright with Chromium. Source files are joined in name order: engine (`00` to `20`), models and rooms (`30` to `42`), sound (`50`), rules and partners (`60` to `63`), interface (`70`), main loop (`80`).
