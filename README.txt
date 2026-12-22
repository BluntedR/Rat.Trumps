RAT TRUMPS PLUS  v0.6
Solo browser build

Extract the complete ZIP first. Open index.html in your browser.
For GitHub Pages, copy the contents into the repository root. Keep the
art folder and its subfolders intact. No installation or server is required.

Click a STAT, change your choice if needed and press Play STAT. A lit spell
can be cast immediately. The opponent plays and collects automatically.
Rules pauses the game and links to the original illustrated gallery.
New match asks before abandoning a deal. Use the speaker button to mute.

The pack has 32 unique rats in a single shuffle. The player starts.
Draws add to a shared pot. If both decks run out on a tie, the match is
drawn. Otherwise the remaining player collects the pot. Won cards are
shuffled within the captured group before going under the winner's deck.
There is no round cap. The three gods intervene after every fifth round.
The first Divine Intervention therefore affects round 6.

Source files
  pack.js          Runtime roster, artwork paths and fixed STATS
  rules.js         Comparison, dealing, capture, spells and AI
  game.js          Interaction, animation, timing, display and sound
  style.css        Desktop and phone layout
  characters.json, characters.csv, Gallery.html
                   Original bilingual art catalogue, preserved as supplied
  art/             48 supplied WebP files, unchanged

The game interface is English. The supplied gallery supports English and Russian.
Solo matches are local to the current tab. Refreshing starts a new match.
No accounts, saved collections or network multiplayer in this version.

Optional regression checks using Node.js from the extracted folder
  node tests/check.cjs 1000
  node tests/flow.cjs

The first command checks the rules and plays seeded simulated matches.
The second runs the controller with simulated page elements, events,
animation promises and time. Neither replaces a visual browser playtest.
