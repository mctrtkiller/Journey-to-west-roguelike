# The Eighty-First Trial

A 2.5D action roguelite for the browser, based on the 16th century novel *Journey to the West*. It runs offline: no installation, no server, no internet.

![Title screen](pictures/title.jpg)
![A fight at the Altar of Two Chairs](pictures/fight.jpg)

## Play

1. Download the repository: **Code > Download ZIP**, then unpack it.
2. Double-click `Play.html`. Use a current version of Edge or Chrome.

The road to the west has eighty-one trials, and the ledger only holds eighty. Pick a pilgrim, walk through three regions and beat three demon kings. If you fall, you learn something and start again, stronger than before.

- An ink painting look for the world, the heroes and the menus
- Damage numbers with weight: white for basic attacks, yellow for skills, and explosions that crit a whole crowd
- 8 heroes with their own skills, among them Sun Wukong, Zhu Bajie and Princess Iron Fan
- Every death gives one permanent lesson (38 in all) and merit to spend on upgrades
- Foes that surround you, take turns and combine their attacks
- 6 trial levels: each win opens a harder one
- 79 blessings, 16 dishes from the camp kitchen, story events and a turtle who runs a shop
- All models, pictures, sounds and music are made by code

## Controls

| Action | Keyboard and mouse | Controller |
|---|---|---|
| Move | W A S D | Left stick |
| Aim | Mouse | Right stick |
| Basic attack | Left mouse button | RT |
| Second attack | Right mouse button | LT |
| Skills | Q, E, R | X, Y, B |
| Ultimate, when the gourd is full | F | RB |
| Dash | Space | A |
| Lock on, the basic attack then repeats in range | Tab or click on a foe | LB |
| Pick a reward | 1, 2, 3 | Left stick, then A |
| Pause | Esc | Start |
| Sound off and on | M | |

A controller can be plugged in at any time. The labels on the screen follow the device you use.

## Files

| Path | Content |
|---|---|
| `Play.html` | Start page |
| `js/` | The game, plain JavaScript without a build step |
| `css/ui.css` | Interface styles and the font |
| `lib/` | three.js and the licences |
| `pictures/` | Pictures for this page |

Progress is saved in the browser on your computer.

## Status

Playable from start to finish. A first run is meant to be lost, each death makes the next one easier. Balance was tuned with simulated players. The controller was tested by simulation, not yet with real hardware.

## Licences of included parts

- three.js: MIT, see `lib/three-LICENSE.txt`
- Trial Serif, a trimmed and renamed Caudex, and the damage numerals drawn from Cinzel: SIL Open Font License 1.1, see `lib/font-LICENSE.txt`
