# Where the people come from

The bodies, faces, clothes, hair and skin in this folder were made for *The Long Shift* by `tools/bake.py`. It starts from
public-domain character data and shapes, dresses, dyes, ages and re-stands every person for this game. No one here is
modelled on a real person or on a character from any other game.

**Base data: MakeHuman, CC0 1.0 (public domain dedication)**, taken from the npm package `ara3d-data` 1.4.0 (CC0-1.0).
Nothing asks for a credit. These are the people who made it possible:

- Base mesh, body shapes, skeleton, skins, eyes, brows, lashes and most clothes: the MakeHuman project
  (http://www.makehumancommunity.org), released under CC0 in September 2020 by Data Collection AB, Joel Palmius and Jonas Hauquier.
- Some clothes and hairstyles: the MakeHuman community packs `suits01`, `dress01` and `hair01`, also CC0, by Margaret Toigo,
  Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg.

CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/

**Not from there:** the wax, wounds, stubble, beards, hats, glasses, badges, straps, aprons, lettering and masks are this
game's own work (`src/28-human.js`, `src/29-wear.js`), and so are all movements. The motion capture in that package was not used.

**The big ones** stand on the same base bodies, reshaped and stretched. The long coats, what is under them, the clawed second
form, the wax and the candles were modelled for this game (`src/33-beasts.js`, `src/33-giant.js`). Only the trousers of one
outfit were kept. **The dog** is this game's own sculpture from the first line to the last (`tools/hound.py`,
`src/33-hound.js`): nobody else's model went into it.

## The files

| Name | What it is |
|---|---|
| `t_<hash>.mesh` | the triangles and picture coordinates of one body part or garment, shared by everyone who wears it |
| `p_<look>.mesh` | one finished person: where every point stands, which bones move it, how shadowed it is |
| `skin_*`, `h_*`, `brow`, `eye` | colour pictures |
| `c_*`, `n_*` | cloth: grey detail (dyed in the game) and surface relief |
| `d_lurcher.mesh` | the dog, as `tools/hound.py` makes it |
| `cloth.mesh` | blankets with somebody under them, sitting and standing, as `tools/cloth.py` lets them fall |
| `film0`, `film1` | what the Regent shows: every frame of *The Lantern Keeper*, a trailer, and the Health Board's reel |

## Making them again

```
npm pack ara3d-data@1.4.0      # unpack it somewhere outside the repo
cd tools
ARA3D=/path/to/ara3d-data/assets/ python3 bake.py            # everybody, pictures too
ARA3D=/path/to/ara3d-data/assets/ python3 bake.py notex dov  # one person, shapes only
python3 cloth.py && python3 cloth.py pack                    # the blankets
```

Needs Python 3 with numpy and Pillow. The dog is made on its own, and needs scipy, scikit-image, numba and fast-simplification too:

```
python3 tools/hound.py                       # assets/d_lurcher.mesh
```

The film is not footage from anywhere. It is staged inside the game, with its people, coats and renderer, and shot in grey:

```
node build.mjs                              # the film crew works inside a built game
export NODE_PATH=$(npm root -g)             # needs Playwright with Chromium
node tools/film.mjs shoot /tmp/film         # every frame of every shot; add a list such as wall,face to do some of them
node tools/film.mjs pack /tmp/film          # assets/film0.webp, assets/film1.webp and src/47-reels.js
```
