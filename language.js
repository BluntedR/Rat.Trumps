'use strict';
// All player-facing phrases live here. The rules use language-independent IDs.
const Language=(()=>{
  let ru=false;
  try{ru=localStorage.getItem('rat-trumps-language')==='ru'}catch{}
  const words={
    playSolo:['Play Solo','Одиночная игра'],cardGallery:['Card Gallery','Галерея карт'],mainMenu:['Main menu','Главное меню'],menu:['Menu','Меню'],back:['Back','Назад'],leaveQuestion:['Return to the main menu?','Вернуться в главное меню?'],leaveMatch:['Leave match','Выйти из игры'],
    ratMagic:['Rat Magic','Крысиная магия'],you:['You','Вы'],opponent:['Opponent','Соперник'],
    rules:['Rules','Правила'],newMatch:['New match','Новая игра'],resume:['Resume','Продолжить'],
    cancel:['Cancel','Отмена'],deal:['Deal again','Новая раздача'],language:['Switch to Russian','Переключить на английский'],
    enableSound:['Enable sound','Включить звук'],muteSound:['Mute sound','Выключить звук'],
    round:['Round','Раунд'],pot:['Draw pile','Банк ничьих'],rat:['rat','крыса'],rats:['rats','крыс'],
    drawPile:['Draw pile','Банк ничьих'],cards:['cards','карт'],vs:['VS','ПРОТИВ'],
    hiddenSpell:['Hidden Rat Magic card','Скрытая карта крысиной магии'],yourMagic:['Your Rat Magic','Ваша крысиная магия'],
    theirMagic:['Opponent’s Rat Magic','Магия соперника'],yourRat:['Your rat','Ваша крыса'],theirRat:['Opponent’s rat','Крыса соперника'],
    spent:['Spent','Израсходована'],finished:['Match complete','Игра завершена'],used:['Used magic this round','Магия уже сыграна'],
    wait:['Please wait','Подождите'],ready:['Play now','Сыграть сейчас'],shortDeck:['Not enough rats','Недостаточно крыс'],
    alreadyLow:['Lowest already wins','Уже побеждает меньшее'],beforeChoice:['Before choice','До выбора'],
    ownChoice:['On your choice','При вашем выборе'],divineChoice:['Divine choice','Выбор богов'],
    alreadyBlocked:['Already blocked','Уже заблокировано'],theirChoice:['After rival chooses','После выбора соперника'],
    alreadyDouble:['Already doubled','Ставка уже удвоена'],selectedChoice:['Select an Attribute first','Сначала выберите параметр'],
    nextChoice:['After a round you would not lead','После раунда не в вашу пользу'],
    charge:['Recharging','Восстановление'],chargeReady:['New magic','Новая магия'],chargeHelp:['One segment per completed round','Один сегмент за раунд'],
    choose:['Choose an Attribute','Выберите параметр'],play:['Play Attribute','Сыграть параметр'],
    again:['Play again','Играть снова'],highest:['Highest Attribute wins','Побеждает большее значение'],
    lowest:['Lowest Attribute wins','Побеждает меньшее значение'],double:['Double stakes','Двойная ставка'],
    normal:['Normal stakes · Short deck','Обычная ставка · мало карт'],selected:['selected','выбран'],
    chooseRow:['Select a row on your rat card.','Выберите строку на своей карте.'],
    changeChoice:['Change your choice or play it.','Измените выбор или сыграйте.'],
    opponentThinking:['Opponent is choosing…','Соперник выбирает…'],
    castBefore:['Cast Rat Magic before the choice.','Сыграйте магию до выбора.'],
    automatic:['Automatic comparison','Автоматическое сравнение'],revealSoon:['The cards will turn automatically.','Карты откроются автоматически.'],
    playerChose:['You chose','Вы выбрали'],opponentChose:['Opponent chose','Соперник выбрал'],
    youChoose:['You choose','Вы выбираете'],opponentChooses:['Opponent chooses','Соперник выбирает'],
    next:['next','далее'],blocked:['is blocked','заблокирован'],
    youWin:['You win','Вы победили'],theyWin:['Opponent wins','Соперник победил'],draw:['Draw','Ничья'],
    matchWin:['Victory!','Победа!'],matchLoss:['Defeat','Поражение'],matchDraw:['Match drawn','Игра вничью'],
    allCaptured:['All 32 rats captured.','Все 32 крысы собраны.'],bothEmpty:['Both decks ran out on a draw.','Обе колоды закончились при ничьей.'],
    toPot:['Cards go to the draw pile','Карты отправляются в банк'],
    youCollect:['You collect','Вы забираете'],theyCollect:['Opponent collects','Соперник забирает'],
    fromPot:['from the draw pile','из банка'],net:['Deck change','Изменение колоды'],
    remember:['Remember their Attributes.','Запомните параметры соперника.'],
    studying:['Opponent is studying your rat','Соперник изучает вашу крысу'],
    twoSeconds:['Their choice follows in two seconds.','Выбор через две секунды.'],
    divine:['Divine Intervention','Божественное вмешательство'],divineForced:['The Rat Gods have chosen','Крысиные боги выбрали:'],
    divineDouble:['Double stakes. Each player risks two rats.','Двойная ставка. Каждый рискует двумя крысами.'],
    divineShort:['One deck is too small. Normal stakes apply.','В одной колоде мало карт. Ставка обычная.'],
    youCast:['You cast','Вы применили'],theyCast:['Opponent casts','Соперник применил'],
    youStole:['You stole a rat','Вы украли крысу'],theyStole:['Opponent stole a rat','Соперник украл крысу'],
    noiceWin:['Automatic win!','Автоматическая победа!'],noiceDraw:['Both have 69 — draw!','У обоих 69 — ничья!'],
    reactionTime:['Time to play Rat Magic','Время сыграть магию'],revealTime:['Revealing soon','Скоро открытие'],
    gatherTime:['Collecting shortly','Скоро сбор карт'],opponentTime:['Opponent’s choice','Выбор соперника'],
    newQuestion:['Start a new match?','Начать новую игру?'],newWarning:['The current deal will be lost.','Текущая игра будет потеряна.'],
    how:['How to play','Как играть'],gallery:['View all 32 rats ↗','Посмотреть все 32 карты ↗'],
    rulesStart:['Win all 32 rats. You start with 16 each. Pick one of your top rat’s six Attributes and press Play Attribute. You can change your choice until then.','Соберите все 32 крысы. В начале у каждого по 16. Выберите один из шести параметров верхней карты и нажмите «Сыграть параметр». До этого выбор можно менять.'],
    rulesDraw:['The higher value wins unless the round says lowest. The winner takes both stakes and the entire draw pile, then chooses next. A draw puts both stakes into the pile and the same player chooses again, unless Royal Challenge changes the lead. If one deck runs out on a draw, the other player takes the pile. If both run out, the match is drawn.','Побеждает большее значение, если не действует правило меньшего. Победитель забирает обе ставки и весь банк, затем выбирает параметр. При ничьей ставки переходят в банк, а выбор остаётся за тем же игроком, если Королевский вызов не изменил очередь. Если колода одного игрока опустела, другой забирает банк. Если обе пусты, игра заканчивается ничьей.'],
    rulesNoice:['NOICE! A selected natural 69 doubles to 138 and beats every other number, even when lowest wins. Two 69s draw. No base Attributes change.','NOICE! Выбранное исходное значение 69 удваивается до 138 и побеждает любое другое число, даже при правиле меньшего. Два значения 69 дают ничью. Исходные параметры не меняются.'],
    rulesMagic:['Three spells each. You and the opponent can each play at most one spell per round, only while it is available. Lit cards say Play now. The timer gives you time to react. Spell effects are held for 2.4 seconds while the timer is paused. Opening Rules also pauses the game.','По три заклинания. Каждый игрок может сыграть не более одного заклинания за раунд, только когда оно доступно. На подсвеченных картах написано «Сыграть сейчас». Таймер отводит время на реакцию. Эффект заклинания показывается 2,4 секунды, пока таймер остановлен. Открытие правил также ставит игру на паузу.'],
    rulesCharge:['After all three spells are spent, the bottom slot becomes a potion. Each of the next three completed rounds fills one segment. Once full, a new random spell is revealed to its owner. Casting it drains the potion and starts this cycle again. The top two slots stay spent.','Когда все три заклинания потрачены, нижняя ячейка превращается в зелье. Каждый из следующих трёх завершённых раундов заполняет один сегмент. После заполнения владельцу открывается новое случайное заклинание. Применение опустошает зелье и запускает цикл заново. Две верхние ячейки остаются пустыми.'],
    rulesGods:['After every five completed rounds, a Rat God intervenes for one round. Lunaris favours the lowest Attribute. Thanek doubles both stakes if possible. Verminus chooses the Attribute automatically, overriding the leader. Sabotage and Foresight cannot change a divine choice.','После каждых пяти завершённых раундов бог вмешивается на один раунд. Лунарис отдаёт победу меньшему значению. Танек удваивает обе ставки, если возможно. Верминус сам выбирает параметр независимо от очереди. Саботаж и Предвидение не меняют божественный выбор.'],
    rulesPick:['Pickpocket reveals the actual stolen rat for three seconds before it flies into the new deck. It never steals the active rat or a committed extra stake. Royal Challenge affects only the next round.','Карманник показывает украденную карту в течение трёх секунд, прежде чем она переместится в новую колоду. Он не крадёт активную крысу или уже назначенную дополнительную ставку. Королевский вызов действует только на следующий раунд.'],
    solo:['Rat Trumps Plus · Solo v0.9','Rat Trumps Plus · Одиночная игра v0.9']
  };
  const statRu=['Сила','Интеллект','Ловкость','Защита','Магия','Удача'];
  const spellRu={
    BloodMoon:['Кровавая луна','Побеждает меньший параметр.','До фиксации выбора.'],
    Foresight:['Предвидение','Откройте крысу соперника на 2 секунды.','До фиксации своего выбора.'],
    DoubleDown:['Двойная ставка','Выиграйте две крысы или потеряйте две.','После выбора параметра.'],
    Pickpocket:['Карманник','Украдите одну скрытую крысу из колоды соперника.','До фиксации выбора.'],
    Sabotage:['Саботаж','Заставьте соперника выбрать другой параметр.','После выбора соперника, до открытия.'],
    Reinforcements:['Подкрепление','Замените верхнюю крысу следующей.','До фиксации выбора.'],
    RoyalChallenge:['Королевский вызов','Выберите параметр следующего раунда.','После раунда не в вашу пользу.']
  };
  const gods={Lunaris:'Лунарис',Thanek:'Танек',Verminus:'Верминус'};
  return {
    t:k=>{if(!words[k])throw Error('Missing translation: '+k);return words[k][ru?1:0]},
    get ru(){return ru},
    toggle(){ru=!ru;try{localStorage.setItem('rat-trumps-language',ru?'ru':'en')}catch{}},
    stat:i=>ru?statRu[i]:Rules.stats[i],
    spell:k=>ru?spellRu[k]:Rules.spells[k],
    god:k=>ru?gods[k]:k,
    card:(c,f)=>c[ru?f+'_ru':f],
    count:n=>ru?n+' '+(n%100>=11&&n%100<=14?'крыс':n%10===1?'крыса':n%10>=2&&n%10<=4?'крысы':'крыс'):n+' '+(n===1?'rat':'rats'),
    cardCount:n=>ru?n+' '+(n%100>=11&&n%100<=14?'карт':n%10===1?'карта':n%10>=2&&n%10<=4?'карты':'карт'):n+' '+(n===1?'card':'cards'),
    art:k=>'art/magic/'+(k==='Pickpocket'?'Escape':k)+'.webp'
  };
})();
