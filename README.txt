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


# Rat Trumps Plus — v1.3

Оригинальная иллюстрированная карточная игра с крысами: одиночная игра против ИИ или приватная онлайн-игра с другом.

[English rules and instructions](README.md)

## Версия 1.3 — наборы и коллекция

Соберите постоянную коллекцию из 32 оригинальных крыс. В главном меню выберите **Наборы и коллекция**. При первом входе доступны два бесплатных набора. За завершённый одиночный или онлайн-матч вы получите один набор; за победу — два в сумме. Поражение или ничья приносит один набор. За отменённую или покинутую игру награда не выдаётся. У каждого нового онлайн-матча есть уникальный идентификатор сервера: повторное подключение после завершения не выдаёт награду повторно. Матчи, начатые до обновления, не дают наград коллекции.

- В наборе пять крыс. Нажмите на рубашки карт, чтобы открыть их по одной, или выберите «Открыть все». Последняя карта гарантированно редкая или лучше.
- Первая копия карты добавляется в коллекцию навсегда. Повторные карты автоматически превращаются в крысиные жетоны. Параметры карт никогда не меняются.
- В коллекции нажмите на карту для просмотра рисунка и шести параметров. Недостающую карту можно создать за жетоны.
- Содержимое набора сохраняется до открытия карт. После обновления страницы или возврата в меню вы продолжите открывать тот же набор. Завершите открытие набора перед просмотром коллекции.

| Редкость | Первые 4 карты (каждая) | Последняя карта | Жетоны за повтор | Цена создания |
|---|---:|---:|---:|---:|
| Обычная | 45% | 0% | 5 | 20 |
| Необычная | 28% | 0% | 10 | 40 |
| Редкая | 17% | 90% | 20 | 80 |
| Эпическая | 8% | 8% | 40 | 160 |
| Легендарная | 2% | 2% | 80 | 320 |

Коллекция не влияет на классическую игру: в матчах по-прежнему участвуют все 32 оригинальные карты с неизменными параметрами. Составление колод, новые карты, обмен и синхронизация аккаунтов пока не реализованы. Наборы зарабатываются в игре, а не покупаются.

Прогресс сохраняется только в локальном хранилище браузера (rat-trumps-collection-v1). Используйте тот же профиль браузера и точно тот же адрес сайта (HTTPS и www). Коллекция не переносится между устройствами. Очистка данных сайта удаляет коллекцию. При недоступном или повреждённом сохранении показывается предупреждение, старое сохранение не перезаписывается. Если браузер не поддерживает Web Locks, используйте одну вкладку.

Для онлайн-наград необходимо обновить rat-game.php. Перед обновлением завершите текущий матч. Версия протокола остаётся 1.0; добавлен только идентификатор матча. Новая графика и музыка не требуются.

## Версия 1.2 — выбор музыки

Нажмите кнопку с названием композиции вверху главного меню, лобби или игрового стола. Каждое нажатие переключает музыку по кругу. Мелодия продолжает играть с того же места, когда начинается матч. В онлайн-игре у каждого игрока свой выбор. Он сохраняется в браузере.

| Композиция | Время | Инструменты |
|---|---|---|
| Зачарованное королевство | 3 мин 17 с | Фортепиано, арфа, флейта, гобой и струнные |
| Крысиная таверна | 3 мин 18 с | Щипковые струны, скрипка, свирель и бубен |
| Восстание крысиных богов | 3 мин 20 с | Валторны, струнные, хор и литавры |

По умолчанию играет «Зачарованное королевство». Браузер может потребовать нажатия клавиши или клика для начала воспроизведения. Загружается только выбранная мелодия. Пока звучит тема богов, фоновая музыка становится тише. Для победы, поражения и ничьей сохранены отдельные мелодии.

Кнопка с динамиком отключает весь звук. Кнопка с ползунками открывает настройки громкости музыки и эффектов. Переключение мелодии не отменяет отключение звука. В скрытой вкладке музыка приостанавливается.

Галерея открывается в той же вкладке, стрелка возвращает в игру. В онлайн-матче общий таймер продолжает идти. В главном меню есть ссылка на Rat House.

### Обновление Rat House

Распакуйте архив в существующую папку `RatTrumps/`, сохранив структуру каталогов и заменив совпадающие файлы. Не удаляйте папку с данными матчей. Обновите страницу с помощью Ctrl + Shift + R. Для обновления с версии 1.2 достаточно архива Update. Для новой установки используйте архив Full. Обновите PHP-файл для наград в новых онлайн-матчах. Правила и карты не изменились.

Музыка создана для игры. Три основные темы записаны с помощью FluidSynth и банка инструментов TimGM6mb (Tim Brechbill и David Bolton). Код для создания композиций находится в `tools/score.py`. Для запуска игры эти инструменты не требуются.

## Как запустить

### Одиночная игра (без изменений)

Распакуйте весь ZIP-архив и откройте `index.html` в браузере или
загрузите файлы на GitHub Pages. Сервер PHP для одиночной игры не нужен.

Сначала открывается главное меню: одиночная игра, онлайн-игра, правила
и галерея. Язык RU / EN, звуковые эффекты и громкость музыки каждый игрок меняет в своём браузере.

### Онлайн-игра на вашем хостинге

1. В менеджере файлов хостинга создайте папку `Test/RatTrumps` рядом с
   существующим тестом связи `Test/rat-connect.php`.
2. Загрузите и распакуйте в эту папку весь архив v1.3, включая
   `art/`, `music/`, все HTML/CSS/JS, `rat-game.php` и `rat-stats.php`.
   Папка `tests/` и документация для сайта необязательны. Файлы должны
   быть непосредственно в RatTrumps, без дополнительной вложенной папки.
3. Откройте `https://repairit4u.co.uk/Test/RatTrumps/`, если настроен HTTPS.
   Если доступен только HTTP, перед регулярной онлайн-игрой настройте SSL:
   HTTP не защищает временные токены комнаты от перехвата в сети.
4. Нажмите **Играть онлайн → Создать комнату**. Отправьте сопернику ссылку
   или шестизначный код комнаты. Второй игрок открывает тот же сайт,
   выбирает RU при желании и входит в комнату.
5. Оба нажимают **Готов к игре**. Первый ведущий выбирается случайно.
   У каждого игрока своя карта слева. ИИ в онлайн-режиме отсутствует.

Требуется PHP 7.4+; рекомендуется актуальная поддерживаемая версия PHP 8.
Сайт и игровой PHP API должны находиться на одном домене и протоколе.
GitHub Pages не запускает PHP, поэтому для онлайн-игры нужна копия на
вашем хостинге. Одиночная игра на GitHub Pages сохраняется.
Существующий тест связи не изменяется.

### Особенности онлайн-игры

- Приватный шестизначный код комнаты и отдельные токены игроков.
  Аккаунт не нужен. Третий игрок не может войти в занятую комнату.
  Сервер управляет колодой, магией, случайными событиями и проверяет ходы.
  Браузер получает только свою верхнюю крысу, свою магию и открытые данные.
- На выбор параметра даётся 45 секунд. Ведущий может выбрать строку
  сразу, но подтвердить выбор — через первые 3 секунды. Это даёт
  сопернику время сыграть магию. При истечении времени выбирается первый
  незаблокированный параметр.
- Каждый игрок может применить не более одного доступного заклинания
  за раунд. Двойная ставка применяется после фиксации параметра или
  божественного выбора. Если доступна магия, окно реакции длится 7 секунд.
  Королевский вызов можно применить в окне результата. Все прежние
  заклинания, восстановление из трёх сегментов и крысиные боги сохранены.
- Все анимации, NOICE, боги, кража и перемещение карт сохранены. Общий
  таймер ждёт завершения анимации у обоих игроков. Скрытая вкладка может
  приостановить анимацию. Открытие правил не останавливает активный
  онлайн-таймер выбора.
- Обновление той же вкладки восстанавливает подключение. Если соперник
  не отвечает 15 секунд, таймер останавливается. Для реванша оба игрока
  подтверждают готовность. Явный выход завершает матч. Неактивные комнаты
  удаляются через два часа. После очистки данных сессии восстановить
  комнату нельзя.

## Правила игры

- Одна колода из 32 уникальных крыс перемешивается и делится на две
  колоды по 16 карт. В одиночной игре первым выбирает игрок, в онлайн-игре — случайный участник; верхняя карта соперника
  обычно скрыта.
- Выберите параметр и нажмите **Сыграть параметр**. До подтверждения
  выбор можно изменить. В одиночной игре ИИ выбирает автоматически, в онлайн-игре соперник выбирает сам.
- По умолчанию побеждает большее значение. Победитель забирает обе
  сыгранные карты и выбирает параметр следующего раунда. Полученные
  карты перемешиваются между собой и кладутся в низ колоды победителя.
- При ничьей обе ставки отправляются в общий банк. Тот же игрок
  выбирает снова, если Королевский вызов не изменил очередь; следующий победитель забирает текущие ставки и весь
  банк. Если снова ничья, банк увеличивается. Если одна колода
  закончилась при ничьей, другой игрок забирает банк; если закончились
  обе колоды, игра заканчивается ничьей.
- При двойной ставке каждый рискует двумя крысами. В обычном решающем
  раунде с двойной ставкой перемещаются четыре карты: колода победителя
  увеличивается на две, колода проигравшего уменьшается на две.
  Накопленный банк также достаётся победителю. Если у одного игрока
  осталось меньше двух крыс, удвоение недоступно.
- Игра заканчивается, когда у одного игрока все 32 крысы или обе
  колоды опустели при ничьей. Ограничения на число раундов нет.
  Экран результата остаётся до нажатия «Играть снова».

### NOICE!

Выбранное исходное значение 69 даёт **69 + 69 = 138** и всегда
побеждает любое другое значение, даже при правиле меньшего.
Если у обоих 69, раунд заканчивается ничьей.
Бонус не меняет постоянный параметр карты.

### Крысиная магия

У каждого игрока в начале три разных заклинания. Каждый может сыграть
не более одного заклинания за раунд, в том числе в ход соперника, если
это позволяет условие заклинания. Доступные карты подсвечены и
показывают «Сыграть сейчас». Недоступные карты сообщают причину.
Полоса под столом показывает оставшееся время. В одиночной игре
на свой выбор ограничения нет. На выбор соперника отводится пять секунд, на
божественный выбор — шесть, после подтверждения — семь секунд для
реакции. Обычный результат показывается 2,2 секунды, либо шесть секунд,
если игрок может применить заклинание после раунда. Заклинание
останавливает таймер; изображение и описание неподвижны 2,4 секунды.
Если фаза не изменилась, таймер продолжает отсчёт с оставшегося времени.
В одиночной игре открытие правил и переход на другую вкладку ставят игру на паузу. В онлайн-игре действуют условия из раздела выше.

| Заклинание | Эффект | Когда |
| --- | --- | --- |
| Кровавая луна | Побеждает меньший параметр (кроме NOICE). | До фиксации выбора. |
| Предвидение | Показывает крысу соперника на две секунды. | До фиксации своего выбора; не при божественном выборе. |
| Двойная ставка | Выиграйте две крысы или потеряйте две. Обе стороны добавляют по одной карте. | После выбора параметра (в онлайн-игре — после фиксации), если у обоих достаточно карт и ставка ещё не удвоена. |
| Карманник | Крадёт одну случайную скрытую крысу соперника. Никогда не крадёт активную крысу или назначенную дополнительную ставку. Украденная карта показывается три секунды и затем летит в новую колоду. | До фиксации выбора, если есть свободная карта. |
| Саботаж | Заставляет соперника выбрать другой параметр. | После его выбора, до открытия; не при божественном выборе или повторной блокировке. |
| Подкрепление | Переносит активную карту в низ колоды и достаёт следующую. | До фиксации выбора, если есть следующая карта. |
| Королевский вызов | Передаёт вам право выбора следующего параметра. | После раунда, в котором вы не получили бы право выбора, если игра продолжится. |

#### Восстановление зелья

После использования всех трёх начальных заклинаний нижняя ячейка
превращается в зелье с тремя сегментами. Две верхние остаются пустыми.

- Раунд последнего заклинания: 0/3.
- Первый следующий завершённый раунд: 1/3.
- Второй следующий завершённый раунд: 2/3.
- Третий следующий завершённый раунд: 3/3, появляется новое случайное заклинание.
- Использование новой карты опустошает зелье и повторяет цикл.

Правило одинаково для обоих игроков. Ваша новая карта открывается;
карта ИИ остаётся скрытой до применения. Выбирается один из семи
существующих типов, заклинания могут повторяться.

### Божественное вмешательство

После каждых пяти завершённых раундов один из трёх крысиных богов
вмешивается на один раунд (первый — раунд 6). После появления
объявление остаётся на экране пять секунд. У каждого бога своя атмосфера.

- **Лунарис (серебристо-голубой лунный свет):** побеждает меньшее значение, кроме NOICE.
- **Танек (янтарный и багровый свет):** удваивает ставки, если у обоих не менее двух крыс.
- **Верминус (изумрудный и фиолетовый свет):** автоматически выбирает случайный параметр для обеих
  сторон. Предвидение и Саботаж не могут его изменить.

## Изменения v1.0 — мультиплеер

- Приватные комнаты, приглашения, готовность обоих игроков, независимый
  выбор языка, переподключение, выход и реванш.
- Сервер хранит общую игру, проверяет очередь и действия, защищает скрытые
  карты и токены. Состояние комнаты хранится вне публичной папки сайта.
- Общие анимации, параметры, редкость, NOICE, боги, кража, ничьи,
  двойные ставки и восстановление магии.
- Одиночная игра и исходные иллюстрации не изменены.
- Добавлены тесты PHP и взаимодействия двух симулированных клиентов.

## Изменения v0.9 — обновление главного меню

- Главное меню с исходными изображениями Пламенного короля и Лунары,
  одиночной игрой, правилами, галереей, выбором языка и звука.
- До нажатия «Одиночная игра» колоды не раздаются, соперник не действует,
  заклинания не применяются и игровой таймер не запускается.
- Правила и галерею можно открыть до начала матча.
- Возврат в главное меню из игры с подтверждением или с экрана
  результата. Обновление страницы открывает меню, а не новую раздачу.
- Английский и русский языки. Правила игры, значения параметров,
  выбор богов и все иллюстрации остались прежними.
- Небольшой архив обновления содержит только изменённые и новые
  файлы. Установите его поверх v0.8. Сетевая игра пока не включена.

## Изменения v0.8

- Карманник теперь показывает именно украденную карту лицевой стороной
  вверх три секунды, затем карта летит в новую колоду. Показаны исходная
  иллюстрация, имя, редкость и все шесть базовых параметров. Видны
  кражи обоих игроков, счётчики обновляются при прибытии карты.
- Неподвижный показ крысиных заклинаний сокращён с четырёх секунд до
  **2,4 секунды**. Анимации появления и исчезновения не изменились.
  Длительность NOICE и Предвидения не изменилась.
- Эпические карты получили мягкое анимированное фиолетовое свечение.
- Золотой блеск легендарных карт повторяется каждые четыре секунды
  вместо восьми.
- У Лунариса, Танека и Верминуса разные цвета неба, облаков и света,
  созданные на основе существующих иллюстраций. Все 48 изображений
  и базовые параметры карт остались неизменными с v0.7.
- Обновлены двуязычный интерфейс, документация и тесты украденной
  карты, обоих игроков, длительности анимаций и трёх божественных тем.

## Изменения v0.7

- Баланс постоянных параметров: максимум обычных карт 75, необычных 85,
  редких 92, эпических 97 и легендарных 100. У Пламенного короля сила 100,
  у Лунары магия 100. У каждой легендарной крысы ровно один параметр 100.
- Цветные рамки и фон по редкости, светлые контрастные строки
  параметров, целые иллюстрации магии, подсветка доступности и
  английский/русский интерфейс.
- Видимая двойная ставка, перемещение всех карт и изменение счётчиков
  колод, банк ничьих со всеми накопленными картами.
- Обновление NOICE, четырёхсекундный показ магии, восстановление
  заклинаний, ясные интервалы реакции и окно подтверждения.
- Карманник заменяет Побег, используя исходную иллюстрацию Побега.
- Анимированные экраны победы, поражения и ничьей с существующими
  портретами и синтезированными звуками. Новых изображений и аудиофайлов нет.

## Исходные файлы

| Файл | Назначение |
| --- | --- |
| `index.html` | Страница игры |
| `style.css` | Адаптивная вёрстка, карты и эффекты |
| `landing.css` | Главное меню и элементы управления |
| `pack.js` | Постоянные параметры и двуязычные данные крыс |
| `rules.js` | Независимый движок: раздача, магия, зелье, захват и ИИ |
| `language.js` | Английские и русские строки интерфейса |
| `music.js`, `audio.css`, `music/` | Музыкальный проигрыватель, настройки и семь MP3 |
| `game.js` | Интерфейс, одиночный таймер, анимации и звук |
| `online.js` / `online.css` | Комнаты, связь, зеркальный стол и синхронизация |
| `rat-game.php` / `rat-stats.php` | Сервер PHP и постоянные параметры |
| `Gallery.html`, `characters.json`, `characters.csv` | Исходный двуязычный каталог иллюстраций |
| `art/` | Все 48 исходных WebP-файлов без изменений |
| `tests/check.cjs` | Регрессионные тесты правил и сохранности карт |
| `tests/flow.cjs` | Интеграционные тесты интерфейса с имитацией DOM и времени |
| `tests/server.php` | Тесты сервера PHP (только CLI) |
| `tests/online-flow.cjs` | Тест двух независимых симулированных клиентов |
| `tests/mock-server.cjs` / `tests/online-browser.py` | Тестовый сервер и проверка в браузере |

## Регрессионные проверки

Запустите Node.js из распакованной папки:

```sh
node tests/check.cjs 1000
node tests/flow.cjs
node tests/music.cjs
node tests/online-flow.cjs
php tests/server.php
```

Первая команда проверяет ограничения редкости, сравнение чисел,
выбор ИИ после Предвидения, эффекты магии, интервалы восстановления,
крайние случаи конца игры и 1000 полных симулированных игр.
Вторая проверяет неподвижное главное меню, правила до начала матча,
возврат в меню, явный запуск игры, работу таймеров, длительность анимаций, английский
и русский интерфейс, доступность магии, соответствие украденной карты,
три божественные темы и 25 полных игр.
Эти тесты не заменяют визуальную и звуковую проверку в браузере.

Тест онлайн-интерфейса проверяет раздельные английскую и русскую сессии,
скрытые карты, магию обоих игроков, передачу карт, двойные ставки, победу,
поражение, реванш, обновление страницы и выход на тестовом сервере.
PHP-тесты можно запустить на машине с PHP; опциональная проверка браузера
требует Python Playwright и установленный Chromium.

### Состояние тестирования v1.0

Регрессионные проверки одиночной игры и взаимодействие двух симулированных
клиентов успешно пройдены в среде разработки. Рабочие PHP и Chromium в
этой среде отсутствовали, поэтому реальный PHP API и визуальная проверка
в браузере пока не выполнены. Ранее тест связи прошёл успешно, но это
не заменяет проверку нового API. Сначала установите игру в отдельную
папку Test/RatTrumps и проверьте её в двух браузерах.

## Текущие ограничения

Приватная игра вдвоём. Нет аккаунтов, рейтингов, публичного подбора
соперников и сохранённых коллекций. Первый онлайн-релиз предназначен
для игры с другом или членом семьи, а не для публичных соревнований.
Одиночная игра работает локально без сервера. Все исходные изображения
и постоянные параметры карт остались без изменений.

**Проверка версии 1.2.** Пройдены тесты переключения музыки и отключения звука, 1 000 матчей по правилам игры, 25 одиночных матчей с имитацией интерфейса и тест двух клиентов на имитаторе сервера. Все семь MP3 успешно декодированы. Проверка в реальном браузере не запустилась из-за отсутствия Chromium. Работа на хостинге и воспроизведение в браузере не проверялись.
