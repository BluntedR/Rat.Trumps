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


========================================
РУССКАЯ ВЕРСИЯ
========================================

# Rat Trumps Plus — v0.9

Оригинальная иллюстрированная карточная игра с крысами для одного игрока против ИИ.

[English rules and instructions](README.md)

## Как запустить

Распакуйте ZIP-архив полностью и откройте `index.html` в современном браузере.
Для GitHub Pages скопируйте всё содержимое архива в корень репозитория
вместе со всеми вложенными папками. Если у вас небольшой архив
обновления v0.9, распакуйте его поверх v0.8, сохранив остальные файлы
и иллюстрации. Установка и сервер не требуются.

Сначала открывается главное меню. Можно прочитать **Как играть**,
посмотреть **Галерею карт** или нажать **Одиночная игра**, чтобы начать
раздачу. До этого момента игра не начинается, соперник не действует,
заклинания не применяются и игровой таймер не запускается.

Кнопка **RU / EN** переключает язык. Выбранный язык сохраняется, если
браузер разрешает локальное хранилище. Кнопка динамика включает и
выключает звук. **Правила** открывают инструкцию и ставят игру на паузу.
**Новая игра** требует подтверждения; кнопка **Меню** требует
подтверждения перед выходом из незавершённой игры. На экране результата
есть кнопка «Главное меню». Обновление страницы возвращает в меню
без автоматической раздачи. В [галерее](Gallery.html?lang=ru) можно посмотреть все 32 карты.

## Правила игры

- Одна колода из 32 уникальных крыс перемешивается и делится на две
  колоды по 16 карт. Игрок выбирает первым; верхняя карта соперника
  обычно скрыта.
- Выберите параметр и нажмите **Сыграть параметр**. До подтверждения
  выбор можно изменить. Соперник выбирает и играет автоматически.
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
Полоса под столом показывает оставшееся время. На свой выбор
ограничения нет. На выбор соперника отводится пять секунд, на
божественный выбор — шесть, после подтверждения — семь секунд для
реакции. Обычный результат показывается 2,2 секунды, либо шесть секунд,
если игрок может применить заклинание после раунда. Заклинание
останавливает таймер; изображение и описание неподвижны 2,4 секунды.
Если фаза не изменилась, таймер продолжает отсчёт с оставшегося времени.
Открытие правил и переход на другую вкладку ставят игру на паузу.

| Заклинание | Эффект | Когда |
| --- | --- | --- |
| Кровавая луна | Побеждает меньший параметр (кроме NOICE). | До фиксации выбора. |
| Предвидение | Показывает крысу соперника на две секунды. | До фиксации своего выбора; не при божественном выборе. |
| Двойная ставка | Выиграйте две крысы или потеряйте две. Обе стороны добавляют по одной карте. | После выбора параметра, если у обоих достаточно карт и ставка ещё не удвоена. |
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
| `game.js` | Интерфейс, таймер, анимация и звук |
| `Gallery.html`, `characters.json`, `characters.csv` | Исходный двуязычный каталог иллюстраций |
| `art/` | Все 48 исходных WebP-файлов без изменений |
| `tests/check.cjs` | Регрессионные тесты правил и сохранности карт |
| `tests/flow.cjs` | Интеграционные тесты интерфейса с имитацией DOM и времени |

## Регрессионные проверки

Запустите Node.js из распакованной папки:

```sh
node tests/check.cjs 1000
node tests/flow.cjs
```

Первая команда проверяет ограничения редкости, сравнение чисел,
выбор ИИ после Предвидения, эффекты магии, интервалы восстановления,
крайние случаи конца игры и 1000 полных симулированных игр.
Вторая проверяет неподвижное главное меню, правила до начала матча,
возврат в меню, явный запуск игры, работу таймеров, длительность анимаций, английский
и русский интерфейс, доступность магии, соответствие украденной карты,
три божественные темы и 25 полных игр.
Эти тесты не заменяют визуальную и звуковую проверку в браузере.

## Текущие ограничения

Это одиночный прототип. Аккаунтов, сохранённых коллекций и сетевого
мультиплеера пока нет. Игра выполняется локально в браузере. ИИ знает
свою карту и общий набор, а текущую карту соперника — только после
применения Предвидения.
