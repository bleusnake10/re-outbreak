# The Long Shift

A survival horror game in one offline HTML file. Open `dist/longshift.html` in a current desktop or phone browser; nothing is installed or downloaded.

It is made to play and feel close to *Resident Evil Outbreak* (Capcom, 2003): eight ordinary people, a sickness that only climbs, six pockets that never stop the clock, partners who help and argue, doors you hold shut, and a building that has to be taken to pieces and put back together before it lets you out. The story, people, places, creatures, bosses, weapons, art, sound and words are its own. Nothing here comes from that game or from the decompiled code elsewhere in this repository. `DESIGN.md` says what was studied and what was built from it.

**Halloway, November 1999, sleet.** Something called sallow fever leaves its dead coated in grave wax and does not leave them lying down. At six in the morning the city opens Harrow Dam and drowns the low town. Eight people on the late shift have until then.

| Night | Where | What it asks of you |
|---|---|---|
| **Last Reel**, 21:40 | The Regent cinema | Line up the works of a safe, trace a tangle of old wire to the right plugs, build the winch out of loose gearwheels, keep a film running so that the audience stays seated, and drop eleven tonnes of roof sign. The Usher checks tickets. |
| **Hot Water**, 02:15 | Alder Street Baths | Choose who gets the last dose, float what the stoker hid up out of the pool, turn a wall of pipes until it holds steam, and shut the Chandler in the hot room with a candle. Then the boat. |
| **Cold Store**, 03:40 | An army laboratory under an ice works, shut in 1963 | Shunt sides of beef, line up light through brass discs, send a beam round mirrors into a door with an eye, stop the thaw, balance a spinner. Mr. Tench is blind, and still on nights. |
| **High Water**, 05:10 | Harrow Dam | Bring a turbine into step, hang weights until a flood door floats, drop a crane on Mother Tallow, show the man on the telephone what you found, and turn two keys. |

**Every puzzle is a thing you take hold of, and one person can do all of them.** You go up to it, and its pieces turn, slide or come away in your hand. Nothing has to be read off a wall, typed in or remembered. In company it goes quicker. What you find and whom you save on one night changes what can be said on the last one.

- Over the shoulder all the way through. Doors are walked through, not cut to.
- Eight people, each with a trade, an item and a move of their own. You play one; up to three partners come along.
- Six pockets each, and you can see into everybody else's. The night does not stop while you look.
- Four kinds of ordinary dead, one of them dogs, and four bosses. They take turns, and they get up again.
- Rooms that are not quite as you left them, bodies that were lying down, lamps that fail. And what the fever shows you, which is for you alone.
- Four difficulties, with different finds and more of the dead. Fill a night's record and you can play it with nothing running out.
- Boarding up, holding doors, hiding, improvised and combined weapons that wear out, carrying the hurt, ten things to shout.
- Several endings a night, a closing line for each survivor and a record that fills up over many plays.
- Up to four people can share a night, each on their own machine: from a shared page with one click, or from the file by swapping two codes. There is no game server.

## Controls

| | Keyboard and mouse | Controller |
|---|---|---|
| Look | Mouse, or arrow keys | Right stick |
| Walk, run | WASD, Shift | Left stick, B or press it in |
| Go on tiptoe | Z, and Z again to stop | Push the left stick only a little |
| Use, pick up, lift, push | E | A |
| Aim (hold), strike or fire | Right click, Ctrl or J; left click, Space or F | LT, RT |
| Look at the next one | X or middle click | Press the right stick while aiming |
| Look behind you | V | Pull the left stick back and press B |
| Change weapon, reload | Wheel or G, R | Cross left or right while aiming, X |
| Your own skill | Q | LB |
| Bag, first medicine | Tab, H | Y, RB |
| Call out | C, then 1 to 0 | Cross, or press the right stick for all ten |
| Lamp; map and pause | L; M, Esc | Back; Start |

Phones and tablets get buttons on the screen. "How to play" in the menu shows the full set for whatever you are using. Settings has picture quality, brightness, look speed, which shoulder, help with aiming, quick doors, camera shake, film grain, sound, and a switch for failing lights and things that are not there.

The game saves at every doorway. A shared night is not saved.

## If it runs slowly

The game looks at what your graphics chip manages and sets itself: it starts plain, and adds shadows, reflections, rain and film grain one after another for as long as the picture stays smooth. *Settings, Picture* shows what it is doing, and can hold it at Low.

* The first time it opens, the loading screen takes longest. The browser keeps the work for next time.
* If the graphics chip has let go of the page once (a black screen, "The graphics chip dropped the game"), **close every window of the browser and open it again**. Some browsers go on without the chip after that until they are restarted.
* The game now gets over it by itself where the browser lets it. If not, *Go on, plainer* starts again at your last doorway with a simpler picture.
* On a laptop with two graphics chips, give the browser the stronger one in the system's graphics settings.

## Playing together

Up to four people, each on their own machine. Whoever opens the night runs it for everybody, so that tab has to stay in front: if it goes to the background, everybody's night stops until it comes back. If somebody drops out for good, the computer walks on for them.

**From a page on claude.ai.** Published there as an artifact, the game sees who else has the page open. Press *Start a night*, *Together*, *Open my night*. The others press *Join someone's night* and find it in the list, with one button. Everybody has to be signed in. Joining takes permission to view the page; opening a night takes permission to contribute to it. A new version of the page reloads it for everybody, which ends an open night.

**From the file.** Press *Start a night*, *Together*, *Make an invitation* and send the code. The other pastes it under *Join someone's night* and sends the reply back. On different networks, tick the box that says so: it asks a public server (Google's STUN) for your address, and some office and phone networks will still refuse.

Shown inside any other site's page, the browser may block connections between machines, controllers and saving. The game says so when you try *Together*; open its own file in a tab of its own instead.

## Working on it

```
node build.mjs                                       # src/ + assets/ + fonts/ -> dist/longshift.html
export NODE_PATH=$(npm root -g)                      # the tests need Playwright with Chromium

node test/doors.mjs reel                             # every door, both ways, walking and running: nobody goes through a leaf, a frame or anything solid
node test/camera.mjs reel                            # the lens is never inside of anything, never jumps, and comes through every doorway after you
node test/hands.mjs mouse                            # works every puzzle to the end with a pointer; also keys, pad, touch
node test/reach.mjs                                  # can everything be got at, on every night, setting and six layouts of each
node test/dread.mjs                                  # what changes while nobody looks, who may get up, and what the fever shows
node test/inputs.mjs                                 # keys, controller and touch, everywhere
node test/startsave.mjs reel                         # start, save, load, leave
node test/endings.mjs                                # when a night is over, and whether it counts as getting out
node test/shut.mjs                                   # nobody is trapped behind the flood door for good
node test/sound.mjs list                             # how loud everything is, and whether that is right
SLOW=1 WARY=1 node test/play.mjs lab normal 1,2,3 ines,dov   # the computer plays whole nights, at somebody's pace
node test/coop.mjs reel gentle priya walt june 180   # real pages playing together, by codes
ROOM=1 node test/coop.mjs water normal dov ada,tom   # the same from a shared page
node test/hall.mjs                                   # open nights: finding, joining, refusing, dropping out; how it feels to the visitor; a visitor behind the flood door
```

The nights are `reel`, `water`, `lab` and `dam`. `LS=<file>` runs any of the tests on another build. `test/room.mjs` stands in for the page's room: it follows the published rules (4 KB a note, forty a second, some lost, some late), and it is a stand-in, not the real thing. One built file may not go over 16 MB, and `build.mjs` stops if it does.

Files in `src/` are joined in name order into one script, so names at the top level have to be unique across all of them:

| Files | What |
|---|---|
| `00` to `21` | helpers, settings, geometry, the WebGL2 renderer |
| `25` to `39` | painted surfaces, people, clothes, creatures, the big ones, the dog, items, signs |
| `40` | the kits rooms are built from, and what has been spilt, dropped and left in them |
| `41` to `45` | the rooms of the four nights, collision and the way through them |
| `46` to `48` | clocks, the camera, the film on the cinema screen |
| `50` | all sound and music, made in the browser. The levels at the top come from `node test/sound.mjs tune` |
| `58` to `65` | going through doors, rules, movement, creatures, partners, team jobs, the script engine, and the bench: puzzles worked by hand |
| `66`, `68`, `69` | the four nights, and the puzzles of each (`-work`) |
| `67` | what goes wrong in a night, what the fever shows, and the things in a room that move |
| `70`, `71` | playing together: the shared world, and the page's room as a way to reach each other |
| `75` to `80` | interface, the bag, panels, main loop |

`tools/` makes the people in `assets/` from public-domain MakeHuman data, sculpts the dog (`hound.py`), and shoots the film the cinema shows with the game's own people and sets (`film.mjs`, `film-set.js`). `assets/CREDITS.md` has the names, the licence and the steps. Fonts are Special Elite and Barlow Condensed, with their licences in `fonts/`.
