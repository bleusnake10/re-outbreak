# Oakhaven

A survival horror game in the manner of the late 1990s, in one offline HTML file. Open `dist/oakhaven.html` in a current desktop or phone browser; nothing is installed or downloaded.

Blackwood Mountains, 1999. A company called Aegis Bio-Corp owns the spring, the hospital, the chief of police and most of a city. First a house in the woods stops answering its telephone. Two months later the city drinks the water.

It is built on the rooms, bodies, creatures and workings of [The Long Shift](../longshift), which stays as it was. The frame of the story (three acts, who is in them, and how it is played) is the user's. Everything inside it is this project's own: places, puzzles, people, creatures, words, art and sound. Nothing comes from any published game, or from the decompiled code elsewhere in this repository. `STORY.md` is the whole plan.

| Chapter | When | Where | State |
|---|---|---|---|
| **Act I, The Estate** | 14 August, 22:40 | Blackwood House: Valerie and Theo of Vanguard look for the team that went in before them | can be played |
| **Act II, The Fallen Precinct** | 15 October, 20:10 | Oakhaven Police Department, and what is underneath it: Marcus on his first night, and Kira, who is looking for her boyfriend | can be played |
| **Act II, The Other Way Down** | the same night | the same building an hour later: Elena, who is looking for her brother, and a girl called Maya who is in the walls. What Marcus did, took and left behind is how she finds it | can be played |
| **Act III, The Last Bus** | 16 October, 05:10 | the city: Valerie, what has been sent after her, a picture house full of people who were told to wait, and a clock tower. Mateo, who worked for the company until this week | can be played |
| **Act III, Day Three** | 17 October, 03:40 | the hospital and the waste plant | being built |

Any chapter can be chosen. They are meant to be played in order: who got away, what was taken and what was left behind is remembered from one to the next.

## How it plays

- Six pockets, eight with the two pouches. What does not fit goes in the trunk. There is one in every safe room, and it is always the same trunk.
- Time cards at the time clock: a card, a save. Closing the page keeps the last doorway. On the gentlest setting, so does dying.
- Sorrel, bloodroot and monkshood; grey powder and red. What they make depends on what they are mixed with.
- Now and then the world slows down and there are two or three things you could do. What you do changes the way on, who is there at the end, or both.
- Something large walks the connected rooms after you. It opens doors. Put down for a while, it leaves a part for a weapon.
- Clocks, safes, planets, levers, mirrors: every puzzle is a thing you take hold of, and one person can do all of them. Nothing is typed in or remembered.
- Most of the story is on paper, on the walls and on the floor. Cut scenes are short, and any button ends them.
- Over the shoulder, or fixed cameras; modern controls, or the old ones where left and right turn you (*Settings*).
- Four difficulties. One person, or two together, from a shared page or by swapping two codes.

The controls, what to do if it runs slowly, and how playing together works are the same as in [The Long Shift](../longshift/README.md). *How to play* in the menu shows the keys for whatever you are using.

## Working on it

```
node build.mjs                                       # src/ + assets/ + fonts/ -> dist/oakhaven.html
export NODE_PATH=$(npm root -g)                      # the tests need Playwright with Chromium

node test/doors.mjs hale                             # every door, both ways, walking and running
node test/camera.mjs hale                            # the lens is never inside of anything, never jumps, comes through every doorway after you
node test/still.mjs hale                             # the same for the fixed cameras
node test/reach.mjs                                  # can everything be got at, on every setting and six layouts of each
node test/dread.mjs hale                             # what changes while nobody looks
node test/startsave.mjs hale                         # start, save, load, leave
node test/card.mjs                                   # time cards
node test/endings.mjs                                # when a chapter is over, and how
node test/hands.mjs mouse                            # works the puzzles of act one to the end with a pointer; also keys, pad, touch
node test/inputs.mjs                                 # keys, controller and touch, everywhere
node test/sound.mjs                                  # how loud everything is, and whether that is right
SLOW=1 WARY=1 node test/play.mjs hale normal 1,2,3 marcus    # the computer plays whole chapters, at somebody's pace
node test/coop.mjs brandt normal elena marcus        # two real pages playing together
node test/hall.mjs                                   # open games: finding, joining, refusing, dropping out
```

The chapters are `estate`, `hale`, `brandt` and `pursuit`. `RELOAD=1` makes the computer save and load at every doorway; `LS=<file>` runs any of the tests on another build.

Files in `src/` are joined in name order into one script, so names at the top level have to be unique across all of them. The order is that of The Long Shift; what is new here:

| Files | What |
|---|---|
| `44-oak*` | Blackwood House, and `reuse`, which makes a new room out of an old one |
| `44-pol*` | the police station, and what is underneath it |
| `44-city*`, `44-townreuse` | Mill Street, Clock Square, the clock tower; the picture house, as Aegis Relief left it |
| `44-signs*` | everything that is printed, painted or stamped. Each act has its own sheet |
| `33-giant`, `33-mound` | the ones that come after you, and the last of them |
| `35-models2`, `35-models3`, `69-*-items` | weapons and things to carry |
| `47-still` | the fixed cameras |
| `62-hunt`, `63-safe` | pursuers; trunk, time clock, quick choices |
| `69-oak*`, `69-pol-*`, `69-pol2-*`, `69-cit*` | the chapters: story, hands, minute by minute, drawing, and the benches (`-work`) |

`tools/` makes the people in `assets/` from public-domain MakeHuman data. `assets/CREDITS.md` has the names, the licence and the steps. Fonts are Special Elite and Barlow Condensed, with their licences in `fonts/`.
