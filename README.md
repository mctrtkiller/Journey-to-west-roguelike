# The Eighty-First Trial

A 2.5D action roguelite for the browser, based on the 16th century novel *Journey to the West*. It runs offline: no installation, no server, no internet.

![Title screen](pictures/title.jpg)
![Black Wind Bear against the sisters of the Silken Web Cave](pictures/fight.jpg)
![Nezha against the first king of Lion Camel Ridge](pictures/king.jpg)

## Play

1. Download the repository: **Code > Download ZIP**, then unpack it.
2. Double-click `Play.html`. Use a current version of Edge or Chrome.

The road to the west has eighty-one trials, and the ledger only holds eighty. Pick a pilgrim, walk through six kingdoms and beat their demon kings. Every fight, wave and king on the way counts as one trial of the eighty-one. If you fall, you learn something and start again, stronger than before.

- Light and heavy attacks that build combos: every order has its own move
- A skill inside a combo changes the next blow
- Three hidden arts per hero, not shown until you find them
- Critical hits that follow each other grow, and from the third one they explode
- Damage you can read: one blow, one number. The newest and the biggest stand out, the rest stays quiet
- A camera that keeps every demon king in the picture, also when you fight from afar
- An ink painting look for the world, the heroes and the menus
- 13 heroes, each with an own way to fight (see the table below)
- Six kingdoms on the way: the Black Rooster Kingdom, the Heaven-Reaching River, the Flaming Mountains, Little Western Heaven, the Silken Web Cave and Lion Camel Ridge with its three kings
- Every place has its own ground plan, things to break and dangers that hurt foes as well
- Hero and foes grow in a straight line, so blows keep their weight from the first room to the last
- Every death gives one permanent lesson and merit to spend on upgrades
- Red ground always belongs to the foes. The fire of your own hero burns blue
- Foes that surround you, take turns and combine their attacks
- 6 trial levels: each win opens a harder one
- Blessings, dishes from the camp kitchen, story events and a turtle who runs a shop
- All models, pictures, sounds and music are made by code

## Heroes

| Class | Hero | How he or she fights |
|---|---|---|
| Warrior | Zhu Bajie | Blows given and taken fill his appetite until he rages. A huge bite finishes foes below a quarter of their health |
| Paladin | Sha Wujing | Light blows wake up to five skulls, three of them pay for a hard judgement. A dome nobody can break |
| Rogue | Lady White Bone | Light cuts collect points, any heavy blow spends them all. After a trick the next stab is a sure critical |
| Monk | Sun Wukong | Every new move in a row hits harder, a repeated one starts from the beginning. One tap ends a weak foe |
| Death Knight | Lei Zhenzi | Six runes, pulls foes to his feet, heals from fresh wounds |
| Demon Hunter | The Little White Dragon | Two dashes that cut, eye beam, becomes the dragon |
| Druid | Black Wind Bear | Changes between gardener, bear and wolf in the middle of a combo |
| Shaman | Tiger Might | Sets tablets of wind, fire, thunder and rain, lightning that jumps |
| Mage | Princess Iron Fan | Chills and freezes, a critical shatters the ice. Two criticals in a row give a free great fireball |
| Priest | Tang Sanzang | Blows fill his memory. When it is full he becomes the Golden Cicada for ten seconds |
| Hunter | Erlang Shen | Keeps the distance, gives his hound orders. Three aimed hits make the next heavy shot a sure critical |
| Warlock | Judge Cui | Writes days on many foes at once, collects souls from them and spends them on one enormous bolt |
| Evoker | Nezha | Holds a spell to make it grow, flies across the room on burning wheels |

## Controls

| Action | Keyboard and mouse | Controller |
|---|---|---|
| Move | W A S D | Left stick |
| Aim | Mouse | Blows go where you walk. The right stick aims elsewhere |
| Light attack | Left mouse button | X |
| Heavy attack | Right mouse button | Y |
| Skills | Q, E, R | LT, RB, RT |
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
