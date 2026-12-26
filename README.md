# The Eighty-First Trial

A 2.5D action roguelite for the browser, based on the 16th century novel *Journey to the West*. It runs offline: no installation, no server, no internet.

## Play

1. Download the repository: **Code > Download ZIP**, then unpack it.
2. Double-click `Play.html`. Use a current version of Edge or Chrome.

The road to the west has eighty-one trials, and the ledger only holds eighty. Pick a pilgrim, walk through three regions and beat three demon kings. If you fall, you wake up at the foot of Five Elements Mountain and start again.

- 8 heroes with their own skills, among them Sun Wukong, Zhu Bajie and Princess Iron Fan
- 79 blessings, 16 dishes from the camp kitchen, story events and a turtle who runs a shop
- All models, pictures, sounds and music are made by code

## Controls

| Key | Action |
|---|---|
| W A S D | Move |
| Left mouse button | Basic attack |
| Right mouse button | Second attack |
| Q, E, R | Skills |
| F | Ultimate, when the gourd is full |
| Space | Dash |
| Tab or click on a foe | Lock on, the basic attack then repeats in range |
| 1, 2, 3 | Pick a reward |
| Esc | Release the lock, then pause |
| M | Sound off and on |

## Files

| Path | Content |
|---|---|
| `Play.html` | Start page |
| `js/` | The game, plain JavaScript without a build step |
| `css/ui.css` | Interface styles and the font |
| `lib/` | three.js and the licences |

Progress is saved in the browser on your computer.

## Status

Playable from start to finish. Next: an ink painting look, permanent lessons after every death, shorter descriptions, harder fights and full controller support.

## Licences of included parts

- three.js: MIT, see `lib/three-LICENSE.txt`
- Trial Serif, a trimmed and renamed Caudex: SIL Open Font License 1.1, see `lib/font-LICENSE.txt`
