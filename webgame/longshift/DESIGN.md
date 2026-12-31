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

## How its team puzzles and plot are built

Patterns, not content. These are what the three nights here are built from.

1. A scenario runs 22 to 45 minutes: a small gated opening, then a hub whose lock needs several scattered pieces, then power or water brought back in linked steps, then a boss or a way round it.
2. Pieces take bag space, so they have to be shared out. Places change with the difficulty.
3. Codes are split over two documents in different rooms. The room stays in view while you enter them.
4. There is more than one way through most locks: find the code, or break in and be heard.
5. A switch here opens something over there, so somebody has to be over there.
6. Mending one thing sets off a worse one.
7. A stalker that cannot be killed is led into a room and shut in by somebody outside. It cannot be done with a friend still inside.
8. People you meet hold a position, trade, betray you, or die because you did not come back.
9. Hazards in a room follow a pattern somebody can call out.
10. "Get what you need, we go in thirty seconds", then a last stand.
11. Carrying somebody means no weapon, so the others have to cover you.
12. Each of the eight has routes, finds and memories nobody else gets.
13. Letterboxed scenes in the middle of play, cutaways to other people, a choice with a clock on it, several endings, a closing line for each survivor, and a checklist that fills up over many plays.

## Borrowed as mechanics, rebuilt from scratch

| Outbreak does | The Long Shift does |
|---|---|
| Virus gauge that only climbs | **Fever**, read in degrees on a thermometer: 37.0 to 42.0. Medicine pauses it or takes a little off. 42.0 and you turn |
| Bag of four, never pauses, partners' bags visible | Same. Ask, give, take, drop, combine, all in real time |
| Crawling when beaten down | Same. A partner lifts you, you can lean on them, or you use a dressing |
| Ad-lib and commands | Ten calls plus a context remark. Partners act on them |
| Weapons that wear out, improvised weapons | Same, with tape repairs and seven combinations |
| Doors you hold, bash, lock; dead that follow | Same, plus boarding up |
| Eight ordinary people, each with a personal item and moves | Eight new people and moves |
| Five separate scenarios, event checklist, four difficulties | Three scenarios in one night, checklist, four difficulties with different item sets |
| Turning, in online play | A turned co-op player gets a short time as one of the dead |

## Look, from the preview frames

* Brown and olive, low contrast, one warm practical lamp per space. Darkness between.
* Camera in high corners with a slight tilt, or right down on the floor behind something.
* Every door is a cut to a close-up of the person going through it, then black, then the room's name in small type.
* Almost nothing on screen while you play. Letterbox for story scenes.

## Team systems (`src/64-team.js`, `src/76-panel.js`)

* **Posts.** Places where somebody has to stand and keep hold of something. You are pinned there, the camera cuts to the work, your hands are full, and a blow breaks it. Moving lets go.
* **Readings.** Whoever stands at a gauge calls it out every few seconds, and it carries to the other rooms.
* **Partners at posts.** They volunteer for the job that matches yours. "Wait here" beside a post puts the nearest one on it; "Over here" calls them off it.
* **On your own.** Everything can be done alone: wedge it with something you would rather have kept, do it the slow and loud way, or find the paper that tells you what a partner would have shouted. With nothing left to wedge, there is your belt, for a few seconds at a time.
* **How many of them.** The number of creatures, and what a blow costs, follow the size of the party as well as the difficulty.
* **Panels.** Keypad, breaker panel, and choices, all with the night going on behind them.
* **Scenes.** Short letterboxed shots in the middle of play. The world waits.
* **People.** They can be treated, sent to a post, or leaned on somebody's shoulder and walked out. When you talk to one the camera goes in close, with the night still going on behind you.
* **What carries over.** Evidence and people saved on one night change what can be said on the last one.

## The picture on the screen (`src/48-film.js`, `tools/film.mjs`)

The film is a rule of the first night (while it runs, they sit still), so it has to be a film. *The Lantern Keeper*, its
trailer and the Health Board's reel are fifteen short shots, staged in four small sets with the game's own people and
filmed by its own renderer in grey: 222 frames on two sheets, about 575 KB. The projector cuts them together, adds
weave, dust and scratches, and throws as much light into the hall as the shot has in it. What is up there is what the
story says is up there: the can you threaded, the dots before a changeover, the white and then the brown when a loop
burns through.

## The story

Halloway, a river mill city, late November 1999, sleet. Tunnellers breached the sealed burial ground of a forgotten
epidemic. **Sallow fever** leaves its dead coated in grave wax and does not leave them lying down. The city has decided
to open Harrow Dam at six in the morning and drown the low town. Eight people on the late shift have until then.

1. **Last Reel**, 21:40. The Regent cinema. The Usher.
2. **Hot Water**, 02:15. Alder Street Baths, a shelter that has stopped being one. The Chandler.
3. **High Water**, 05:10. Harrow Dam. Mother Tallow, and the sluices.

## Night one, puzzle by puzzle (Last Reel)

| Step | What it takes | Alone |
|---|---|---|
| Mr. Ambrose | He is bitten and he has the office keys. What he is given, and how soon, decides whether he can hold the front doors, run the pictures or be walked to the bus. | The same, with less time for it |
| Cash office safe | The code is not written anywhere. The cash book gives the rule; the ticket machine in the lobby gives the number to put through it. The rule is one of three, and the number changes. | Pick it or force it, loudly |
| The main board | Six breakers, no labels, and the main carries three. One person throws them; the others stand where the lights are and shout what came on. A fourth trips everything and brings company. | The sounds, two halves of a torn card, or walking back and forth |
| The picture | While the film runs, the people in the seats watch it. Reels run out. Somebody in the box has to thread the right can and change over on the dots. | Join a reel end to end so it runs by itself, or burn the evidence reel to buy time |
| The roof sign | Three pins, eleven tonnes. Somebody downstairs has to keep the strain on the winch or the pins barely move. Part-drawn pins stay part drawn. Neon on means live metal. | Wedge the winch, for as long as the wedge lasts |
| The way out | The bus holds for one more, or it goes. If it goes, the storm drain: one person lifts the grate for the rest. | Wedge the grate |

The Usher keeps to the public rooms. He looks with his torch and he turns towards a shout or a blow, so one person can
draw him off another. He will not go up to the projection box until the first pin comes out.

Partners keep clear of the big ones, turn and fire when they have room, call them off anybody with their hands full,
let go of a post before the blow lands, and leave it to reach somebody nobody else can reach. In the auditorium they walk.

## Night two, puzzle by puzzle (Hot Water)

| Step | What it takes | Alone |
|---|---|---|
| The ward | Sister Halloran has one dose left and thirteen patients. Give it to the stoker and he hands over his locker key, takes a valve, and steers the boat. Keep it and you go without him. | The same |
| The pool drain | One person leans on the drain key, round the corner from the depth marks. Another reads the marks from the gallery and shouts when to drop the pin. The water brings up what the stoker hid. | Count, by the card. The panel says how much water is in |
| The boilers | The fire doors stay up only while somebody hangs on the chain. Somebody else shovels. Two valves, opened together between 70 and 100, and the dial cannot be seen from either of them. | Jam the chain and one valve, and run |
| The hot room | The Chandler cannot leave a flame alone. A candle on the slab brings him in; somebody holds the doors; somebody pulls the steam. | Something through the handles |
| Mrs. Oduya | She cannot walk. Somebody has to be her other leg, and that somebody has no hands free. | The same, with nobody to clear the way |
| The river main | Opening it puts out the fires the Board means to light, with the ward upstairs. Whoever goes has a minute to get back to the boat. Or stays. | Go yourself, or ask the stoker |
| The boat | Two ropes, one engine that takes its time, and one decision about how long to wait. | The same |

Interrupted work keeps most of its progress. The Chandler is wide: when he has just swung there is room to get past him.

## Night three, puzzle by puzzle (High Water)

| Step | What it takes | Alone |
|---|---|---|
| The lift gate | The guard locked it and kept his pass on him. Once you have it, he gets up. | The same |
| The dark hall | The breaker was pulled and left on the level below, so that no fool could start anything. Fetching it means the cable gallery, in the dark. | The same |
| Number one | One person on the governor wheel in the hall, one at the needle in the control room, and a brass tube between them. Within a hair of three hundred turns, then throw the switch at the top of the dial. Miss, and something downstairs turns over. | She holds her speed for a while: set the wheel, climb, look, go back. Ines can read it off the stripes on the shaft |
| The crew safe | The number is whatever the broken level gauge upstairs stuck at. One reads it down the tube, one dials. | Read it, remember it, take the stairs |
| Bulkhead three | A steel door that stays up while somebody leans on the bar. The red key is on the far side, round the neck of a man called Pollard. | Wedge the bar, for as long as the wedge lasts. A hatch on the far side is the other way out, for whoever has the winch handle |
| Mother Tallow | She has settled over turbine two. The crane driver faces the wall, so somebody else has to stand where they can see her and shout near, middle or far. She leans at whoever is closest. | You know which side you were standing on when you left |
| The telephone | One person turns the handle, one talks. Dr. Vane gives three reasons it cannot be helped. Three things found on three different nights answer them. | Crank, then talk fast; or wire a battery to it |
| Two keys | Both stands, across the room from each other, turned to the same word within eight seconds. FULL drowns the low town. QUARTER needs the telephone call first. | Turn one and run |
| The crest | FULL: get off before the wall goes. Somebody can stay on the siren instead. QUARTER: three motors that jam, each cranked free by hand with the lake climbing over the rail. | Fewer jams and a little longer |

The switchboard gives everything back at once when number one comes into step: lights, shutter, crest door, crane, siren,
telephone. It also wakes her. What you may say on the telephone depends on what you found and whom you got out on the
first two nights, so the ending where nobody drowns is earned over the whole run.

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

By computer-played games, not by people. The test player follows the plan for the night, with the same partner code the
game uses; at "human pace" it also stops for 14 to 40 seconds after every step, the way somebody reading and looking
round would. Wins out of 12, parties of two to four:

| Night two | gentle | normal | hard | grim |
|---|---|---|---|---|
| No hesitation | 12 | 11 | 10 | 10 |
| Human pace | 12 | 10 | 10 | 5 |

One person alone, 8 games: gentle 7, normal 7, hard 2, grim 0.
