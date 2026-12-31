# The Long Shift

A survival horror game in one offline HTML file. Open `dist/longshift.html` in a current desktop or phone browser; nothing is installed or downloaded.

It is made to play and feel close to *Resident Evil Outbreak* (Capcom, 2003): eight ordinary people, a sickness that only climbs, a small bag that never stops the clock, partners who help and argue, doors you hold shut, and jobs that need somebody in another room at the same moment. The story, people, places, creatures, bosses, weapons, art, sound and words are its own. Nothing here comes from that game or from the decompiled code elsewhere in this repository. `DESIGN.md` says what was studied and what was built from it.

**Halloway, November 1999, sleet.** Something called sallow fever leaves its dead coated in grave wax and does not leave them lying down. At six in the morning the city opens Harrow Dam and drowns the low town. Eight people on the late shift have until then.

| Night | Where | What it asks of you |
|---|---|---|
| **Last Reel**, 21:40 | The Regent cinema | Work out the safe, throw the right breakers while somebody calls the lights, keep the picture running so the audience stays seated, and drop eleven tonnes of roof sign. The Usher checks tickets. |
| **Hot Water**, 02:15 | Alder Street Baths | Choose who gets the last dose, drain the pool with one at the key and one at the depth marks, raise steam, and cook the Chandler. Then the boat. |
| **High Water**, 05:10 | Harrow Dam | Bring a turbine into step from two rooms, drop a crane on Mother Tallow, argue with the people on the telephone, and turn two keys together. |

What you find and whom you save on the first two nights changes what you can say on the last one.

- Eight people, each with a trade, an item and a move of their own. You play one; up to three partners come along.
- Four difficulties, with different finds and more of the dead. Fill a night's record and you can play it with nothing running out.
- Boarding up, holding doors, hiding, improvised and combined weapons that wear out, carrying the hurt, ten things to shout.
- Several endings a night, a closing line for each survivor and a record that fills up over many plays.
- Up to four people can share a night, each on their own machine. There is no server: you swap two codes by message.

## Controls

| | Keyboard and mouse | Controller |
|---|---|---|
| Walk, run | WASD or arrows, Shift | Left stick, B |
| Use, pick up, lift, push | E | A |
| Aim, strike or fire | J, Ctrl or right mouse; Space, F or left mouse | Left trigger, right trigger |
| Next target, reload | X or wheel, R | Right stick while aiming, X |
| Your own skill | Q | Left bumper |
| Bag, first medicine | Tab, H | Y, right bumper |
| Call out | C, then 1 to 0 | Right stick; press it for all ten |
| Lamp, map, pause | L, M, Esc | Left stick click, Back, Start |

Phones and tablets get buttons on the screen. "How to play" in the menu shows the set for whatever you are using. Settings has picture quality, brightness, camera shake, tank controls and sound.

The game saves at every doorway. A shared night is not saved.

## Playing together

One person presses *Start a night*, *Together*, *Make an invitation* and sends the code. The other pastes it under *Join someone’s night* and sends the reply back. On different networks, tick the box that says so: it asks a public server (Google's STUN) for your address, and some office and phone networks will still refuse. The host's tab has to stay in front; if it goes to the background, everybody's night stops until it comes back.

If the game is shown inside another site's page, the browser may block connections between machines, controllers and saving. It says so when you try *Together*; open the game's own file in a tab of its own instead.

## Working on it

```
node build.mjs                                       # src/ + assets/ + fonts/ -> dist/longshift.html
export NODE_PATH=$(npm root -g)                      # the tests need Playwright with Chromium
node test/inputs.mjs                                 # keys, controller and touch, everywhere
node test/startsave.mjs reel                         # start, save, load, leave
node test/reach.mjs                                  # can everything be got at
node test/endings.mjs                                # when a night is over, and whether it counts as getting out
node test/sound.mjs list                             # how loud everything is, and whether that is right
node test/play.mjs reel normal 1,2,3 ines,dov,ada    # the computer plays whole nights
node test/coop.mjs reel gentle priya walt june 180   # real pages playing together
```

Files in `src/` are joined in name order into one script, so names at the top level have to be unique across all of them:

| Files | What |
|---|---|
| `00` to `20` | helpers, settings, geometry, the WebGL2 renderer |
| `25` to `39` | painted textures, people, clothes, creatures, items, signs |
| `40` to `46` | rooms, collision, clocks |
| `47`, `48` | the film on the cinema screen: where each shot is on its sheet, and the projector |
| `50` | all sound and music, made in the browser. The levels at the top come from `node test/sound.mjs tune` |
| `60` to `65` | rules, movement, creatures, partners, two-person jobs, the script engine |
| `66` to `69` | the three nights |
| `70` to `80` | playing together, interface, panels, main loop |

`tools/` makes the people in `assets/` from public-domain MakeHuman data, and shoots the film the cinema shows with the game's own people and sets (`film.mjs`, `film-set.js`). `assets/CREDITS.md` has the names, the licence and the steps. Fonts are Special Elite and Barlow Condensed, with their licences in `fonts/`.
