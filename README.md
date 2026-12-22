# Rat Trumps Plus — v1.3

Original illustrated rat card game: solo against the AI or private online matches with a friend.

[Русская версия правил и инструкции](README-RU.md)

## Version 1.3 — Packs & Collection

The original 32 rats now form a permanent collection. Open **Packs & Collection** from the main menu. Two welcome packs let a new browser profile try the feature immediately. Complete a solo or online match for one pack; win for two packs total. A draw or a loss earns one. A cancelled or abandoned match earns nothing. A fresh online deal has a unique server-generated match ID; reopening the same completed match cannot reward the same browser again. Old matches begun before the upgrade do not grant collection rewards.

- Each pack contains five original rats. Click the five card backs to reveal them individually, or select Reveal all. The final card is guaranteed Rare or better.
- The first copy of a rat joins the album. Further copies automatically turn into tokens. Acquired cards are permanent and their Attributes never change.
- Inspect a card in the album to see its original art and six Attributes. Missing cards may be crafted for the listed token cost.
- Pack outcomes and rewards are committed before the reveal. Refresh or return to the menu partway through an opening to resume the same pack; it cannot be rerolled. Finish the pack before visiting the album.
- View drop chances under Pack odds. All outcomes within a rarity are equally likely.

| Rarity | First four cards (each) | Final card | Duplicate tokens | Craft cost |
|---|---:|---:|---:|---:|
| Common | 45% | 0% | 5 | 20 |
| Uncommon | 28% | 0% | 10 | 40 |
| Rare | 17% | 90% | 20 | 80 |
| Epic | 8% | 8% | 40 | 160 |
| Legendary | 2% | 2% | 80 | 320 |

This first collection build is separate from the existing classic game, which still deals all 32 original fixed cards. Owning a card is not necessary to play with it. Deck building, expansion cards, trading and synchronised accounts are not implemented. Packs are earned by playing, never purchased.

Collection progress is stored locally (rat-trumps-collection-v1 in browser local storage). Use the same browser profile and exact site origin (including HTTPS and www) to preserve progress. It is not shared with another browser or device, and clearing site data deletes the collection. A damaged or blocked save is not overwritten; temporary session progress is flagged onscreen. Secure browsers with Web Locks serialise simultaneous writes from different tabs; on unsupported browsers use one tab. This collection is for friendly play, not a server-authoritative economy.

The update requires rat-game.php from this version for online rewards. Finish any current match before uploading. The API version remains 1.0 and game state is unchanged except for an additive match ID. The original music and artwork are reused.

## Version 1.2 — Choose your soundtrack

Click the track title at the top of the landing page, lobby or game table to cycle through the three themes. The selected score continues into a match without restarting. Each browser remembers its own choice, including when two friends play online.

| Track | Length | Instruments |
|---|---|---|
| Enchanted Kingdom | 3 min 17 s | Piano, harp, flute, oboe and strings |
| The Rat Tavern | 3 min 18 s | Plucked strings, fiddle, whistle and tambourine |
| Rise of the Rat Gods | 3 min 20 s | Horns, strings, choir and timpani |

Enchanted Kingdom is the default. Click or press a key to enable playback if the browser blocks autoplay. Only the selected track loads. The gods have a separate cue that lowers the backing track, and victory, defeat and a draw keep their own themes.

The speaker mutes all audio. The sliders button opens the separate music and effects controls. Changing tracks respects mute. A hidden tab pauses the music.

The gallery opens within the current tab and its back arrow returns to the game. The online clock continues while the gallery is open. The landing page also links back to Rat House.

### Updating Rat House

Extract the ZIP into the existing `RatTrumps/` folder, preserving subfolders and overwriting matching files. Leave the match storage folder alone. Refresh with Ctrl + Shift + R. Use the v1.3 Update archive over v1.2, or the Full archive for a clean installation. Update the PHP endpoint too so new online matches have reward IDs. Gameplay rules and card data are unchanged.

The three new compositions are rendered with FluidSynth and the TimGM6mb instrument bank by Tim Brechbill and David Bolton. The optional generation source is in `tools/score.py`. Only completed MP3s play in the game. The instrument bank is not included.

## Play

### Solo (unchanged)

Extract the complete ZIP. Open `index.html` in a modern browser, or upload
the files to GitHub Pages as before. No PHP server is needed for solo play.

The splash screen opens first. Select **Play Solo**, read the rules or
browse the gallery before dealing. RU / EN, the master speaker toggle and the audio sliders work in both modes. Preferences are local to each browser.

### Multiplayer on your existing hosting

1. In your hosting file manager, create a new folder called
   `Test/RatTrumps` alongside the existing `Test/rat-connect.php` connection test.
2. Upload and extract the contents of the complete v1.3 ZIP into that folder
   (including `art/`, `music/`, all HTML/CSS/JS, `rat-game.php` and `rat-stats.php`).
   The `tests/` directory and documentation are optional for the website.
   Ensure the files are directly inside RatTrumps, not a second nested folder.
3. Open `https://repairit4u.co.uk/Test/RatTrumps/` if HTTPS is configured.
   If your hosting only offers HTTP, first enable its SSL certificate before
   using multiplayer regularly. An HTTP-only connection does not protect
   the temporary room session tokens from network interception.
4. Choose **Play Online → Create room**. Copy your invitation or share the
   six-character room code. Your sister opens the same hosted game, selects
   **RU** if desired and joins the room.
5. Both players click **Ready to play**. The first leader is randomly chosen.
   Both see their own rat on the left. There is no AI in this mode.

PHP 7.4+ is supported by the code; an actively supported PHP 8 release is
recommended. The production API and game page must share the same origin;
no CORS or external multiplayer service is required. GitHub Pages cannot
execute PHP, so use the hosted copy for online play and keep your GitHub
Pages copy for solo. The old connection test is untouched.

### How online play differs from solo

- A private six-character room code and separate per-player session tokens
  identify the room. No account is necessary. A third player cannot join
  an occupied room. The PHP server deals one shared pack, validates each
  action and owns all random events. Only your top rat, your own magic,
  and public information reach your browser before the reveal.
- Both players have a 45-second choice window; the leader can select at once
  but confirm only after the first three seconds, giving the rival a chance
  to cast early magic. On timeout, the first unblocked Attribute is chosen.
  The opponent never gets a separate AI-choice button.
- Both players can use available magic, one per player per hand. Double Down
  can be played once the Attribute is locked (or divinely chosen). A 7-second
  reaction window is used when a spell is available; otherwise the reveal
  proceeds quickly. A losing player can cast Royal Challenge in the result
  window. All existing spells, the three-segment refill and Rat Gods remain.
- Every spell, NOICE, divine intervention and collection uses the existing
  animations. The shared clock does not advance until both browsers finish
  the event. A closed or hidden browser can therefore hold up an animation.
  Rules does not pause an active online choice window.
- Refresh the same tab to reconnect to the room. If the opponent's heartbeat
  is absent for 15 seconds, the timer stops while the server waits for them.
  A completed game offers a rematch when both players agree. Leaving the room
  explicitly ends the active match. Inactive rooms expire after two hours.
  There is no room recovery after browser session storage is cleared.

## The rules

- A single deck of 32 unique rats is shuffled and split into two decks of 16.
  In solo, the player chooses first; online the first leader is random. The opponent's top rat is normally hidden.
- Select an Attribute, then press **Play Attribute**. You can revise the
  choice until confirming. In solo the AI selects and plays automatically; online your opponent chooses for themselves.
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
time. In solo, before your own selection there is no decision timer. On the
opponent's selection there are five seconds, on divine selection six,
and on a confirmed choice seven seconds to react. After an ordinary
result there are 2.2 seconds to see the result or six seconds if a
player-side result spell is available. A spell stops the active timer;
its illustration and effect remain still for 2.4 seconds. The
remaining decision time resumes if the spell did not change phase.
In solo, Rules and hidden browser tabs pause play. For online timing, see the multiplayer section above.

| Spell | Effect | When |
| --- | --- | --- |
| Blood Moon | Lowest Attribute wins (except NOICE). | Before the choice is locked. |
| Foresight | Reveal the opposing rat for two seconds. | Before your own choice is locked. Not for a divine choice. |
| Double Down | Win two of their rats or lose two. Both players commit an extra rat. | Once an Attribute is selected (locked in online play), if enough rats remain and not already doubled. |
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

## v1.0 changes — multiplayer

- Private create/join/ready lobby, shareable invitations, independent language
  settings, reconnection, departure feedback and mutual rematch.
- Server-owned shared matches with validated turn, spell and reveal phases,
  private session tokens, locked atomic room storage outside the website.
- Both players use the same illustrations, card rarities, original Attributes,
  God events, 69 bonus, steal animations, draw pile and refill system.
- Shared animation acknowledgements and server clock; no AI in online play.
- Solo rules, deck, artwork and animations remain unchanged from v0.9.
- Added PHP, simulated two-client logic tests and a browser test fixture.

## v0.9 changes — splash-screen update

- Main menu with the existing Ember King and Lunara artwork, Play Solo,
  How to play, Card Gallery, language selection and sound controls.
- No deck is generated, opponent acts, spell is cast or gameplay clock
  is started before choosing a play mode.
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
| collection.js, collection-ui.js, collection.css | Local collection, pack rewards, opening and crafting |
| tests/collection.cjs | Pack, claim, persistence and token tests |
| `rules.js` | Independent engine: deals, spells, recharge, capture and AI |
| `language.js` | English and Russian display strings |
| `music.js`, `audio.css`, `music/` | Music player, controls and seven MP3s |
| `game.js` | UI, solo clock, reusable animations and sound |
| `online.js` / `online.css` | Online lobby, connection, mirrored table and sync |
| `rat-game.php` / `rat-stats.php` | Private authoritative PHP API and fixed Attributes |
| `Gallery.html`, `characters.json`, `characters.csv` | Original bilingual art catalogue (metadata only) |
| `art/` | All 48 supplied WebP files, unchanged |
| `tests/check.cjs` | Rule and card-conservation regression tests |
| `tests/flow.cjs` | Controller integration tests using simulated DOM and time |
| `tests/server.php` | CLI-only PHP API and game rules test suite |
| `tests/online-flow.cjs` | Two independent simulated clients |
| `tests/mock-server.cjs` / `tests/online-browser.py` | Test-only API mock and optional real-browser checks |

## Regression checks

From the extracted folder with Node.js:

```sh
node tests/collection.cjs
node tests/check.cjs 1000
node tests/flow.cjs
node tests/music.cjs
node tests/online-flow.cjs
php tests/server.php
```

The first command verifies the rarity limits, all number comparisons,
AI Foresight decisions, individual magic effects, refill timing,
terminal edge cases and 1,000 seeded simulated full matches.
The second validates the idle splash screen, pre-match rules, menu
return, explicit start, timed controller flow, animated hold durations,
English/Russian text, spell availability, exact stolen-card identity, all three
divine themes and 25 complete matches.
These checks do not replace a real browser visual and audio playtest.

The online controller test exercises separate English/Russian sessions,
private views, both players casting magic, card transfer, doubled stakes,
victory/defeat, rematch, refresh and peer departure against a test-only API
mock. The PHP CLI test is independent and can be run on a PHP machine.
The optional real browser test needs Python Playwright and working Chromium.

### v1.0 testing status

The solo engine and simulated controller tests and the two-client mock
integration test passed in the build environment. The PHP and Chromium
executables were unavailable, so the real PHP suite and browser visual
integration could not be executed there. The previously deployed
`rat-connect.php` two-way connectivity test passed, but this is not a
full test of the new API. First deploy to the separate Test/RatTrumps
folder and test using two different browsers before inviting others.

## Scope

Private two-player matches only, no accounts, rankings, saved collections
or public matchmaking. This first online release is designed for playing
with a friend or family member, not competitive public hosting. Solo
continues to work as a completely offline game. The existing original
artwork and permanent card Attributes have not been changed.

**v1.2 validation.** Music switching and mute tests, 1,000 simulated games, 25 solo controller matches and the two-client mock server test passed. All seven MP3 files decoded. Chromium was missing, so browser playback, layout and live hosting were not verified.
