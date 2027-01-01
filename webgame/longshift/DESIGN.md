# The Long Shift: design notes

An original survival horror game made to play and feel close to *Resident Evil Outbreak* (Capcom, 2003). It takes
that game's **mechanics, pacing and mood**. It takes none of its names, characters, places, plot, text, creatures,
art, sound or code, and nothing here was derived from the decompiled code elsewhere in this repository.

## What was studied

Nothing was copied from any of these. They were read to understand how the game is put together.

| Source | What was actually seen |
|---|---|
| YouTube yuBfZ2wIjnA, *File #2*, all five scenarios, about 5 h | The page, description and chapter list, and 542 small preview frames (320x180, one every 20 to 40 seconds). |
| YouTube x5-GZqmqCeg, *File #1* PAL longplay, 3 h 22 m | About 600 of its 1,217 preview frames (120x90), sampled across all five scenarios. |
| YouTube dytxSeJM4Dc (100% checklist guide) and UDBMPB8NANQ (File #1 as one character) | Descriptions and chapter lists only. |
| Fan wiki, through its public API | Infection gauge, bleeding, crawling, melee, bag, partners, ad-libs, the ten scenario pages and both plot pages. |
| Guides, reviews and retrospectives | Scenario structure, difficulty changes, what players loved and complained about. Search excerpts only for GameFAQs, which asks automated readers to stay out. |

**No video was played and no sound was heard.** Preview frames show layout, light, pacing and where people stand. They do not show timing to the second, and they say nothing about music.

## How that game builds a night

Patterns, not content. The four nights here are built from these, with two left out on purpose.

1. A scenario runs 22 to 45 minutes: a small gated opening, then a hub whose lock needs several scattered pieces, then power or water brought back in linked steps, then a boss or a way round it.
2. Pieces take bag space, so they have to be shared out. Places change with the difficulty.
3. *Left out:* codes split over two documents in different rooms. Nothing here has to be read off one wall and typed in at another.
4. There is more than one way through most locks.
5. *Left out:* a switch here that needs somebody over there. Everything here can be done by one person; a partner makes it quicker and safer.
6. Mending one thing sets off a worse one.
7. A stalker that cannot be killed is led into a room and shut in.
8. People you meet hold a position, trade, betray you, or die because you did not come back.
9. Hazards in a room follow a pattern you can learn.
10. "Get what you need, we go in thirty seconds", then a last stand.
11. Carrying somebody means no weapon, so the others have to cover you.
12. Each of the eight has routes, finds and memories nobody else gets.
13. Letterboxed scenes in the middle of play, cutaways to other people, a choice with a clock on it, several endings, a closing line for each survivor, and a checklist that fills up over many plays.

## Borrowed as mechanics, rebuilt from scratch

| Outbreak does | The Long Shift does |
|---|---|
| Virus gauge that only climbs | **Fever**, read in degrees on a thermometer: 37.0 to 42.0. Medicine pauses it or takes a little off. 42.0 and you turn |
| A small bag that never pauses, partners' bags visible | **Six pockets** for everybody and one thing of your own, on a screen laid out in that game's manner: who you are and how you are on one side, pockets in the middle, what the thing is underneath, and everybody else's pockets along the edge. Ask, give, take, drop, combine, all in real time |
| Crawling when beaten down | Same. A partner lifts you, you can lean on them, or you use a dressing. Alone, you get yourself up: three times on *Gentle*, twice on *Normal*, once on *Hard* |
| Ad-lib and commands | Ten calls plus a context remark. Partners act on them |
| Weapons that wear out, improvised weapons | Same, with tape repairs and seven combinations |
| Doors you hold, bash, lock; dead that follow | Same, plus boarding up |
| Eight ordinary people, each with a personal item and moves | Eight new people and moves |
| Five separate scenarios, event checklist, four difficulties | Four scenarios in one night, checklist, four difficulties with different item sets |
| Turning, in online play | A turned co-op player gets a short time as one of the dead |
| Fixed cameras and a cut at every door | **Not kept.** Over the shoulder, all the way through (see below) |

## Over the shoulder (`src/47-cam.js`, `src/58-pass.js`)

* The eye sits 1.7 m behind and 0.4 m to the right of whoever you are. It comes in when you aim, drops when you go on tiptoe or are beaten
  down, and draws in behind your head where there is no room. It never goes through a wall or a cupboard, and whatever gets between you
  and it fades.
* You hit what is in the middle of the picture. Head, body and legs are separate things to hit: the head is worth two, the legs bring it down.
* **Doors are walked through, not cut to.** You turn to the handle, the leaf swings, you go through and it closes, and the picture goes with
  you. People line up with the opening first, one at a time, and the dead do the same, so nobody passes through a frame, a leaf or each other.
  The next room is ready before the door opens.
* Everybody is as wide as they look. Paths are worked out on a 25 cm grid for the size of whoever is walking, round whatever has been moved
  since, and the feet stay where they are put.

## What makes it frightening (`src/67-dread.js`, and `live` in `src/40-kit5.js`)

No monster jumping out of a cupboard on a timer. Two things instead.

**What has really happened while nobody looked.** These are facts of the night: the same for everybody, and kept in a save.

* Rooms you have been in are not quite as you left them: feet under a stall door that were not there, a coat stand in another place, a sheet
  on a line with the shape of somebody behind it, a rubber suit gone from its hook and standing in the tunnel an hour later. Something changes
  every half minute to a minute, only in a room that has been empty for a while, and never in the way.
* Some of the bodies you step over get up. Never in front of you: after you have gone by. On *Gentle* none do, on *Normal* one a night, on *Hard*
  two, on *Grim* three, and one more when there are three or four of you.
* A lamp dies as you walk under it. Once, the whole cable gallery goes.
* Four telephones and wires that should be dead have somebody on them, once each.

**What the fever shows you.** It begins with sounds, in the first minutes: a step overhead, a knock, a latch. From about 37.5 degrees there is
something to see, and by 39 it talks. Nobody else in the room has any of it: steps that stop when you stop; somebody at the end of the room who is not
there when your torch finds them; a shadow in your beam with nobody to throw it; wet prints that follow yours; the audience turning round; your own
body, face down, in your own clothes. They cannot touch you, they never change anything in the night, and there is a switch for them under Settings.

* **Darkness you can read.** Half the light in a room comes from things you can see: a lamp, a window, a fire. The torch has a soft pool and a hard
  edge. Darkness is brown or green, never black, and a new player's first ten minutes are the best lit.
* **Quiet.** The beds of wind, hum and water drop away now and then, and there is a low drone under the score that swells with the fever and the dark.

## The dead, and the big ones

* **Walkers** grip. **Lopers** circle, crouch and leap. **Wicks** burn. **Lurchers** are the search dogs that the Health Board lost: wax has sealed
  their eyes, so they go by ear. Running brings them from across a room, walking from a few steps, and standing still hardly at all.
* **They take turns.** While one has hold of you or is about to, the others stand round and wait, and when a blow has landed there is a moment to get
  away in. How many may reach for one person at a time goes by the difficulty and by whether you are alone. On *Grim* nobody has told them.
* **The crowd has a limit.** About four on their way to one person at a time, more for a party and on the higher settings, and nobody else comes in
  from outside until some of them have been dealt with.
* **The big ones let up.** After a while on your heels a boss stops and sees to himself: the Usher looks at the time, the Chandler smooths his pipe. Go
  where he cannot follow and he walks off, and does not wait at the door for you.
* **The bosses are towering, bald and dead grey, in long heavy coats**, and the coat does not last. The Usher, the Chandler and the night porter
  tear theirs open from inside, at under half their strength or when the night has got that far, and what comes out has two long clawed hands and a
  heart that shows between the ribs. The heart is what to shoot at. That kind of look was asked for; the designs are this game's own. The Usher goes
  by his torch and can be blinded. The Chandler is armoured in wax until steam softens it. Mr. Tench, the night porter, is blind, does his round by
  ear and has a boy on his back who can see. Mother Tallow does not walk at all: she stands to the waist in a mound of the people who went into the
  vault.
* Bodies are public-domain MakeHuman people, changed here: sunken eyes, wax that has run and set, torn cloth with folds in it, hair that has come
  out in patches. The common dead share twelve bodies, three of them with other faces as well, and wear dyes and hair shades picked by their number,
  so that there are no twins. The dog, the coats and everything under them were modelled for this game.

## What the rooms are made of (`src/40-kit*.js`, `src/45-rooms.js`)

* No pictures were downloaded. Every surface is worked out when the page opens: tile, plaster, brick, boards, iron, concrete, velvet, ice, with
  wear where hands and feet would have been, damp from below and dirt from above.
* Thirty-eight places, each with its own furniture and then a second pass of small things: switches, pipes, fuse boxes, coats on pegs, prams, shoes, cups,
  papers, drag marks, hand prints, wax that has run from under a door. Some 235 signs, labels, notices and photographs are painted into one sheet.
* Lamps throw soft shadows, and light comes back off walls and floors. Wet floors mirror the room. Breath shows in the cold store.
* Nothing that matters is hidden in the dressing: things you can take have a glint, and every one of them is tested for being in reach.

## The bench: puzzles you work with your hands (`src/65-work.js`, and the `-work` files)

Go up to a thing and the picture goes in close. Its pieces turn, slide, or come away in your hand and fit somewhere else. Everybody in the room can see
them move, the night goes on behind you, and what you have done stays done if you have to run. Nothing on it has to be read, typed or remembered, one
pair of hands is always enough, and it is laid out differently every time. If nobody touches one for a while, a partner who is free will
get on with it.

### Last Reel

| Thing | What you do |
|---|---|
| The office safe | Its maker put the works under glass: three wheels with a gap in each. Turn the knob until the gaps lie in a row and the finger drops in |
| The main board | Three plugs, six ways, and a tangle of old wire between the ways and a picture of what each one feeds. Follow the wires, move the plugs |
| The stage winch | Loose gearwheels of several sizes and a row of bare pegs, a crank at one end and the drum at the other. Fill the gap so that it all turns. Then crank; a pawl holds the strain while you climb to the roof, and creeps |
| The projectors | Look at the last frames of the reel that is running, find the can that begins with the same picture, and take the film round the rollers. While it runs, they sit still |
| The roof sign | Three pins, eleven tonnes, and the Usher |

### Hot Water

| Thing | What you do |
|---|---|
| The pool drain | A glass with a brass float in it, a key that turns from open to shut, and a pin that only goes in where two holes meet. Fill the pool until the float is between the rings. It brings up what the stoker hid |
| The steam pipes | A wall of pipe that somebody has been at. Every joint turns, and steam gets out of any that points at nothing |
| The fires | The fire doors hang on a ratchet that holds for a while. Raise them, shovel, and open the main valve while the needle is up |
| The hot room | The Chandler cannot leave a flame alone. Light a candle on the slab, drop the bar across the doors behind him, hook the steam chain down |

### Cold Store

| Thing | What you do |
|---|---|
| The meat rails | Sides of beef on rails with points in them. Nothing goes past anything else. Bring the one that is wrapped round to the platform |
| The tunnel lock | Three brass discs with holes in them, in front of a row of lamps. Turn them until the light comes through |
| The blast door | It has no handle. It has an eye. Mend the lamp, put the missing mirror on its stand, and turn the mirrors until the light gets there |
| The cold | Three tall glasses of three sizes and a cock between each. Let them run into one another until the plant has what it wants, and the thaw stops |
| The spinner | It will not run unless it hangs level, and all you have is a few glass tubes, some fuller than others |
| Mr. Tench's keys | They hang on his trolley. He stops at two beds, a stretcher, a table and a door |

### High Water

| Thing | What you do |
|---|---|
| Number one | A wheel for the water, a needle, two lamps and a switch, all on one stand. When the lamps go dark together, throw it |
| The crew safe | The front is off it: steel bars in a tray, and a brass one that has to come out at the side |
| Bulkhead three | The door hangs from a beam. Hang weights until the beam lies level and one hand will lift the door |
| The crane | Nine tons on a hook. Drag it over her, and let go. She does not keep still for it |
| The army's wire | The mice have had the rubber off it. Move the plugs until no two bare places touch |
| The telephone | Dr. Vane has an answer for anything you could say. He has none for what you can show him: put what you found on the glass |
| Two keys | They turn by quarters, and a moment after you let go they spring back. Walk across and turn the other |

## Team systems (`src/64-team.js`, `src/76-panel.js`)

* **Posts.** Places where somebody has to stand and keep hold of something. You are pinned there, the picture goes in close on the work, your hands are full, and a blow breaks it. Moving lets go.
* **Readings.** Whoever stands at a gauge calls it out every few seconds, and it carries to the other rooms.
* **Partners at posts.** They volunteer for the job that matches yours, and take up one that nobody has touched for a while. "Wait here" beside a post puts the nearest one on it; "Over here" calls them off it.
* **On your own.** Everything can be done alone. What used to want a second pair of hands now has a pawl, a ratchet, a weight or a peg that holds it while you go to the other end.
* **How many of them.** The number of creatures, and what a blow costs, follow the size of the party as well as the difficulty.
* **Scenes.** Short letterboxed shots in the middle of play. The world waits.
* **People.** They can be treated, sent to a post, or leaned on somebody's shoulder and walked out. When you talk to one the camera goes in close, with the night still going on behind you.
* **What carries over.** Evidence and people saved on one night change what can be said on the last one.

## Playing together (`src/70-net.js`, `src/71-hall.js`)

One machine runs the night and the others show it. Eighteen times a second over a direct line, and ten to fifteen through a page's
room, the host sends each visitor a picture of the rooms they can see and what has changed since the last one. A visitor sends back
only what their hands are doing.

- **Your own feet do not wait for the host.** Every change of the stick has a number and a time, and every picture says how much of
  that walking it already contains. The rest is laid on top, so a key answers in 1 to 23 thousandths of a second whatever the line is
  like, and you end up within 5 cm of where the host has you.
- **Two ways to reach each other.** Directly between two browsers, by swapping two codes; or through the room that claude.ai lends to
  a page several people have open. The page shows who has a night open, and one button joins it.
- **A room is not a telephone line.** It takes notes of up to 4 KB, about forty a second from one page, and may lose any of them.
  So the host numbers its notes, each note carries the one before it when both fit, and it repeats whatever nobody has said they
  read. What a visitor has to say stays in their own corner of the room, where nothing is lost, until the host has read it.
- **People drop out.** Somebody whose line goes stands still and is waited for, nine seconds, then the computer walks on for them.
  Closing the page says goodbye, so nobody waits for that.
- **It is not a guess that both see the same night.** `test/coop.mjs` keeps every picture the host sent and compares the two worlds
  at the same moment, with no tolerance.

## How it is drawn (`src/20-render.js`, `src/21-stuff.js`)

* **One small program for each stuff.** Skin, tile, brick, water and so on are 49 programs of their own, and 72 with everything else. Before, one
  program held them all. Windows browsers hand it to Microsoft's Direct3D compiler, which runs both sides of every `if` and lifts the picture reads
  out of them; that one did not finish within nine minutes, and the browser gave up on the chip first. The longest of the new ones takes about a
  second and a half with that same compiler. `KT` in the renderer says which stuffs a room needs, and only those are waited for.
* **There is always something to look at.** A plain program that compiles at once draws everything until the proper ones are ready. It is also what very
  weak machines stay on. Its light, frost and highlights have been measured against the full ones, room by room.
* **It climbs a ladder.** Eleven rungs, from plain to everything. It starts low, goes up while pictures take less time than they may, and comes down at once
  when they do not. Where it got to is kept for next time, under the name of the chip.
* **Losing the chip is not the end.** The place is saved, everything on the chip is made again, one rung plainer, and the night goes on. If the browser does not
  give the chip back, a button starts again from the last doorway, plainer.
* Reflections of a room are drawn once, when you come in, with the plain program. `GLOW_` in `src/45-stage.js` makes up for the difference, room by room.

## The picture on the screen (`src/48-film.js`, `tools/film.mjs`)

The film is a rule of the first night (while it runs, they sit still), so it has to be a film. *The Lantern Keeper*, its
trailer and the Health Board's reel are fifteen short shots, staged in four small sets with the game's own people and
filmed by its own renderer in grey: 222 frames on two sheets, about 575 KB. The projector cuts them together, adds
weave, dust and scratches, and throws as much light into the hall as the shot has in it. What is up there is what the
story says is up there: the can you threaded, the dots before a changeover, the white and then the brown when a loop
burns through.

## Blood, water and crowds (`src/60-rules.js` `Fx`, `src/68-water.js`, `src/28-human.js`)

* **What is spilt belongs to the floor.** Blood, wax and soot are patches of the floor's own surface with an edge of their own, so
  a lamp shines in fresh blood and a dark room keeps it dark. Blood dries over two and a half minutes, and it follows a slope.
* **What flies is lit where it is.** Drops are solid and stretched along their flight, splinters tumble, sparks draw a line, and all
  but the sparks take the light of the place they are in.
* **Water comes from somewhere.** The pool fills from an iron mouth in the deep end and goes down with a swirl over the drain; the
  boiler room floods from the river main, once somebody has opened it.
* **No twins.** The common creatures share twelve bodies, so each wears its clothes in a dye and a hair shade picked by its number.
  The further a dye strays from the original, the greyer it gets. Uniforms only fade.
* **A blow lifts a creature's own light a little** and lets it go. It used to turn the whole figure white, which in a dark room looked
  like a hole in the picture.

## The story

Halloway, a river mill city, late November 1999, sleet. Tunnellers breached the sealed burial ground of a forgotten
epidemic. **Sallow fever** leaves its dead coated in grave wax and does not leave them lying down. The city has decided
to open Harrow Dam at six in the morning and drown the low town. Eight people on the late shift have until then.

1. **Last Reel**, 21:40. The Regent cinema. The Usher, Mr. Fenn.
2. **Hot Water**, 02:15. Alder Street Baths, a shelter that has stopped being one. The Chandler, Mr. Garrow.
3. **Cold Store**, 03:40. An army laboratory under Halloway Ice, shut in 1963 and never emptied: forty-one volunteers, kept cold
   since January 1957. The refrigeration stopped at twenty past one this morning. Mr. Tench, who is still on nights.
4. **High Water**, 05:10. Harrow Dam. Mother Tallow, and the sluices.

What you find and whom you save on one night changes what can be said on the last one, so the ending where nobody drowns is earned over
the whole run.

## How it was mixed

By measuring, not by ear: nobody has listened to it. `test/sound.mjs` plays every effect, every bed of weather and every
mood of the score into a buffer, works out its loudness the way broadcasters do (ITU-R BS.1770), and fails if anything is
silent, clips, or sits more than 4 dB from where it should be. The order it aims for, loudest first:

| Loudness (LUFS) | What |
|---|---|
| -13 to -15 | the coach gun, a pistol or revolver |
| -17 to -20 | something hitting a door, a door going, a roar, a blow that lands |
| -21 to -25 | doors, moans close by, somebody hurt |
| -26 to -28 | your own feet on boards, tile, iron or wet ground; an empty gun |
| -30 to -34 | the infected dragging a foot, picking something up, menus |
| -30 (average) | the score with a boss in the room |
| -32 to -34 | wind and sleet out of doors |
| -40 and under | the score when nothing is wrong; an empty room |

Sounds sit left or right by where they are across the picture, and what comes through a wall comes from its door. Each room
rings by its size, and carpet and curtains take half of that away. Every so often something happens a street away.

## How it was balanced

By computer-played games, not by people. The test player knows what to do next, runs on the same code as the partners, and keeps to somebody's pace:
it rests for 14 to 40 seconds after every step, unless something is after it, and takes 3.6 seconds over every move of a puzzle. It gives up when one
step has taken it more than five minutes. Games won, out of games played:

| | party | gentle | normal | hard | grim |
|---|---|---|---|---|---|
| Last Reel | two to four people | 3 of 3 | 9 of 9 | 4 of 6 | 1 of 3 |
|  | alone | 3 of 3 | 10 of 12 | 6 of 9 | 1 of 3 |
| Hot Water | two to four people | 3 of 3 | 8 of 9 | 6 of 6 | 3 of 3 |
|  | alone | 3 of 3 | 12 of 12 | 5 of 9 | 2 of 3 |
| Cold Store | two to four people | 3 of 3 | 9 of 9 | 6 of 6 | 1 of 3 |
|  | alone | 3 of 3 | 11 of 12 | 8 of 9 | 0 of 3 |
| High Water | two to four people | 3 of 3 | 9 of 9 | 5 of 6 | 3 of 3 |
|  | alone | 3 of 3 | 12 of 12 | 8 of 9 | 0 of 3 |

- A night takes it from 7 to 22 minutes, and about 12 as a rule. Somebody who does not know the way will need longer.
- It knows the way and it never panics, so read these as the best case. On *Normal* somebody new should expect to lose a few.
- "Two to four people" is two, three and four on *Normal*, two and three on *Hard*, two on *Gentle* and four on *Grim*, three games each. With 3 to 12
  games a cell, a difference of one or two is chance.
- The cinema comes out hardest: 37 of 48, against 41 to 43 for the others. Six of the eleven it lost went wrong on the way to the pins of the roof sign,
  with the Usher still about.
- It is the fever that ends a night. In 23 of the 29 lost games the player's had reached 100. That, and not health, is the dial to turn first.
- What this cannot tell: whether it is frightening, whether a clue is clear, or how it feels in the hands. No person has played it through.
