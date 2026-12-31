# The Long Shift: design notes

An original survival horror game made to play and feel close to *Resident Evil Outbreak* (Capcom, 2003). It takes
that game's **mechanics, pacing and mood**. It takes none of its names, characters, places, plot, text, creatures,
art, sound or code, and nothing here was derived from the decompiled code elsewhere in this repository.

## What was studied

| Source | What it gave |
|---|---|
| One full PS2 longplay on YouTube (x5-GZqmqCeg, 3 h 22 m) | 1,217 small preview frames, one every ten seconds. Camera placement, light levels, door close-ups, room names on black, how often the bag is open, how long each stage runs. The video itself was **not** played and no sound was heard. |
| Fan wiki pages, read through its public API | Infection gauge, bleeding, crawling, melee damage and wear, bag rules, partner relationships, ad-libs, event checklist |
| Guides, reviews and retrospectives | Scenario structure, difficulty changes, what players loved and what they complained about |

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

## The story

Halloway, a river mill city, late November 1999, sleet. Tunnellers breached the sealed burial ground of a forgotten
epidemic. **Sallow fever** leaves its dead coated in grave wax and does not leave them lying down. The city has decided
to open Harrow Dam at six in the morning and drown the low town. Eight people on the late shift have until then.

1. **Last Reel**, 21:40. The Regent cinema. The Usher.
2. **Hot Water**, 02:15. Alder Street Baths, a shelter that has stopped being one. The Chandler.
3. **High Water**, 05:10. Harrow Dam. Mother Tallow, and the sluices.
