# The Eighty-First Trial

A 2.5D action roguelite for the browser, based on the 16th century novel *Journey to the West*. It runs offline: no installation, no server, no internet.

![Title screen](pictures/title.jpg)
![Sun Wukong in a fight at the Net Yard](pictures/fight.jpg)

## Play

1. Download the repository: **Code > Download ZIP**, then unpack it.
2. Double-click `Play.html`. Use a current version of Edge or Chrome.

The road to the west has eighty-one trials, and the ledger only holds eighty. Pick a pilgrim, walk through three regions and beat three demon kings. If you fall, you learn something and start again, stronger than before.

- Light and heavy attacks that build combos: every order has its own move
- A skill inside a combo changes the next blow
- Three hidden arts per hero, not shown until you find them
- Critical hits that follow each other grow, and from the third one they explode
- Damage you can read: two digits for a light blow, four for an ultimate
- An ink painting look for the world, the heroes and the menus
- 8 heroes with their own moves, among them Sun Wukong, Zhu Bajie and Princess Iron Fan
- Every death gives one permanent lesson and merit to spend on upgrades
- Foes that surround you, take turns and combine their attacks
- 6 trial levels: each win opens a harder one
- Blessings, dishes from the camp kitchen, story events and a turtle who runs a shop
- All models, pictures, sounds and music are made by code

## Controls

| Action | Keyboard and mouse | Controller |
|---|---|---|
| Move | W A S D | Left stick |
| Aim | Mouse | Right stick |
| Light attack | Left mouse button | X |
| Heavy attack | Right mouse button | Y |
| Skills | Q, E, R | Hold RT, then X, Y, B |
| Ultimate, when the gourd is full | F | LB |
| Dash | Space | B or A |
| Lock on, or let go | Tab or click on a foe | Press the right stick |
| Next foe while locked on | Tab | Push the right stick to that side |
| Combo list | C | Back |
| Pick a reward | 1, 2, 3 | Left stick, then A |
| Pause | Esc | Start |
| Sound off and on | M | |

A controller can be plugged in at any time. The labels on the screen follow the device you use.

## Combos

L is a light attack, H is a heavy attack. The next click has to come within one second.

| Input | What happens |
|---|---|
| L, LL, LLL, LLLL | Fast blows, the fourth one is a finisher |
| H, HH, HHH | Slow and strong, the third one is the biggest |
| LH, LLH, LLLH | A heavy finisher, stronger after more light blows |
| HL, HHL | A fast follow-up after a heavy blow |
| Q, E or R inside a combo | The next L or H becomes a special blow |
| Hidden arts | Longer orders of L, H and skills. Find them, the list then shows them |

Heroes who fight up close glide to the foe with their blows and strike shots back at the shooter. Heroes who fight from afar get some health back when a foe falls, and their ultimate fills faster.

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
- Trial Serif, a trimmed and renamed Caudex, and the damage numerals, redrawn from Marcellus: SIL Open Font License 1.1, see `lib/font-LICENSE.txt`
