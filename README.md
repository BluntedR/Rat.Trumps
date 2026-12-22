# Rat Trumps Plus — v0.9

Original illustrated rat card game for one player against the AI.

[Русская версия правил и инструкции](README-RU.md)

## Play

Extract the complete ZIP and open `index.html` in a modern browser.
For GitHub Pages, copy the complete contents into the repository root,
including every subfolder. If you have the small v0.9 splash update,
extract it over the existing v0.8 files, retaining all other files
and artwork. No installation or server is required.

The title screen opens first. Read **How to play**, open the **Card Gallery**,
or select **Play Solo** to deal the cards and start a match. No match,
opponent action, spell or gameplay clock starts before that button.

Choose **RU / EN** to switch languages. The preference is remembered where
browser storage is available. The speaker button toggles sound.
**Rules** opens the rules and pauses the game. **New match** asks for
confirmation; **Menu** asks before abandoning an unfinished match.
The final result has a Main menu button. Refreshing returns to the splash
screen without starting a new deal. Use the illustrated
[gallery](Gallery.html) to browse the original 32 rats.

## The rules

- A single deck of 32 unique rats is shuffled and split into two decks of 16.
  The player chooses first; the opponent's top rat is normally hidden.
- Select an Attribute, then press **Play Attribute**. You can revise the
  choice until confirming. The opponent selects and plays automatically.
- Highest Attribute wins by default. The winner takes both played rats
  and chooses the next Attribute. Captured cards are shuffled within
  the captured group before going under the winner's deck.
- A draw sends both stakes to the shared draw pile. The leader chooses
  again (unless Royal Challenge changes the lead); a later winner takes the entire pile as well as the current
  stakes. A second draw adds more cards. If one deck empties on a draw,
  the remaining player collects the pile; if both empty, the match is drawn.
- Double stakes commit two rats from each side, so a normal decisive
  double-stakes round transfers four cards in total and changes the
  winner's deck by +2 and the loser's by −2. The draw pile, if any, is
  captured in addition. With fewer than two rats on either side,
  doubling is unavailable.
- The match ends when a player owns all 32 rats, or both decks run out
  on a draw. There is no round cap. The ending stays until Play again.

### NOICE!

A selected natural 69 gives **69 + 69 = 138**, guaranteeing a win against
any other Attribute, including when the lowest value normally wins.
If both players have 69, they draw. This bonus never changes the
permanent printed Attribute.

### Rat Magic

Each player starts with three different magic cards. At most one spell
per player may be cast in a round, including on the opponent's turn if
its timing permits. Available cards glow and say **Play now**.
Unavailable cards show why. The bar under the table shows the remaining
time. Before your own selection there is no decision timer. On the
opponent's selection there are five seconds, on divine selection six,
and on a confirmed choice seven seconds to react. After an ordinary
result there are 2.2 seconds to see the result or six seconds if a
player-side result spell is available. A spell stops the active timer;
its illustration and effect remain still for 2.4 seconds. The
remaining decision time resumes if the spell did not change phase.
Rules and hidden browser tabs pause play.

| Spell | Effect | When |
| --- | --- | --- |
| Blood Moon | Lowest Attribute wins (except NOICE). | Before the choice is locked. |
| Foresight | Reveal the opposing rat for two seconds. | Before your own choice is locked. Not for a divine choice. |
| Double Down | Win two of their rats or lose two. Both players commit an extra rat. | Once an Attribute is selected, if enough rats remain and not already doubled. |
| Pickpocket | Steal one random hidden rat from the opposing deck. Never steals the active rat or a committed extra stake. The stolen rat is revealed for three seconds before it flies into the receiving deck. | Before the choice is locked, if there is a spare rat. |
| Sabotage | Force a rival to choose a different Attribute. | After their choice, before reveal; not on a divine choice or if already blocked. |
| Reinforcements | Put your active rat at the bottom and bring up the next one. | Before the choice is locked, with another rat available. |
| Royal Challenge | Take the lead next round. | After a round you would not lead, if the match will continue. |

#### Potion recharge

Once all three original magic cards are used, the bottom slot becomes
a three-segment magical potion; the top two slots stay spent.

- Round of the last cast: 0/3.
- First subsequent completed round: 1/3.
- Second subsequent completed round: 2/3.
- Third subsequent completed round: 3/3, and a new random spell appears.
- Using the new spell empties the potion and repeats the cycle.

This works for both players. Your new card is revealed; the AI's stays
hidden until it casts. New spells are drawn from the existing seven
types and may repeat.

### Divine Intervention

After every five completed rounds, one of the three Rat Gods intervenes
for one round (first intervention: round 6). The announcement is held
for five seconds after arrival. Each god has a distinctive atmosphere.

- **Lunaris (silver-blue moonlight):** lowest Attribute wins, except NOICE.
- **Thanek (amber and crimson):** double stakes if both sides have at least two rats.
- **Verminus (emerald and violet):** a random Attribute is automatically selected for both
  players. Foresight and Sabotage cannot alter it.

## v0.9 changes — splash-screen update

- Main menu with the existing Ember King and Lunara artwork, Play Solo,
  How to play, Card Gallery, language selection and sound controls.
- No deck is generated, opponent acts, spell is cast or gameplay clock
  is started before Play Solo.
- Read rules and browse the gallery without a match running.
- Return to the main menu from a match (with confirmation) or from its
  final result. Refreshing now opens the menu rather than auto-dealing.
- English and Russian throughout. Existing gameplay rules, Attribute
  values, god selection and all artwork remain unchanged.
- The small update ZIP contains only updated/new files; install it
  over v0.8. Multiplayer is not yet included.

## v0.8 changes

- Pickpocket now reveals the exact stolen rat, face-up, for three seconds
  before it flies to the receiving deck. Its original artwork, name,
  rarity and all six base Attributes are shown. Both players' thefts
  are visible, and the deck counters update on arrival.
- Rat Magic stationary reveal reduced from four seconds to **2.4
  seconds**. Existing entry and exit animations remain unchanged.
  The NOICE and Foresight durations remain unchanged.
- Epic cards now have a gentle animated purple border glow.
- Legendary golden shimmer repeats every four seconds instead of eight.
- Lunaris, Thanek and Verminus have distinct sky, cloud and light
  treatments using the existing art. All 48 images and the fixed base
  Attributes are unchanged from v0.7.
- Updated bilingual interface, documentation and tests of the exact
  stolen rat, both casters, animation holds and the three divine themes.

## v0.7 changes

- Permanent base Attribute balance: Common cap 75, Uncommon 85, Rare 92,
  Epic 97 and Legendary 100. Ember King has Strength 100 and Lunara
  has Magic 100. Each Legendary has exactly one 100.
- Full rarity-coloured card fronts and high-contrast ivory Attribute
  rows; readable full spell illustrations, availability indicators and
  English/Russian game interface.
- Visible double stakes, physical card transfers and deck gain/loss
  numbers, persistent draw pile with all accumulated cards.
- Reworked NOICE, four-second readable magic reveal, new rechargeable
  magic slot, clearer response windows and confirmation dialog.
- Pickpocket replaces Escape using the original Escape illustration.
- Animated victory, defeat and draw endings with existing rat portraits
  and synthesised sound. No new artwork or audio files.

## Source files

| Path | Purpose |
| --- | --- |
| `index.html` | Game page |
| `style.css` | Responsive layout, cards and effects |
| `landing.css` | Splash-screen layout and menu controls |
| `pack.js` | Fixed bilingual roster and Attributes |
| `rules.js` | Independent engine: deals, spells, recharge, capture and AI |
| `language.js` | English and Russian display strings |
| `game.js` | UI, clock, animations and sound |
| `Gallery.html`, `characters.json`, `characters.csv` | Original bilingual art catalogue (metadata only) |
| `art/` | All 48 supplied WebP files, unchanged |
| `tests/check.cjs` | Rule and card-conservation regression tests |
| `tests/flow.cjs` | Controller integration tests using simulated DOM and time |

## Regression checks

From the extracted folder with Node.js:

```sh
node tests/check.cjs 1000
node tests/flow.cjs
```

The first command verifies the rarity limits, all number comparisons,
AI Foresight decisions, individual magic effects, refill timing,
terminal edge cases and 1,000 seeded simulated full matches.
The second validates the idle splash screen, pre-match rules, menu
return, explicit start, timed controller flow, animated hold durations,
English/Russian text, spell availability, exact stolen-card identity, all three
divine themes and 25 complete matches.
These checks do not replace a real browser visual and audio playtest.

## Scope

This is a solo prototype. There are no accounts, saved collections or
network multiplayer in this version. All gameplay takes place locally
in the browser. The AI knows its own rat and the public pack; it only
knows the opponent's current rat after playing Foresight.
