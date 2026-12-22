'use strict';
const $=id=>document.getElementById(id);
const {stats,spells}=Rules;
const trim={Common:'#bdc6d1',Uncommon:'#6cdda5',Rare:'#73afff',Epic:'#ce99fa',Legendary:'#ffcf62'};
const icons=[
 'M4 20l5-5m-4-4 8 8M8 14 18 4l3-1-1 4-10 10M4 18l2 2',
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 'M3 21 17 7M7 17Q4 6 21 3q0 12-9 13l-2-1-3 2M14 10h5',
 'M12 2 3 6v6q1 6 9 10 8-4 9-10V6L12 2Zm0 4v12',
 'm3 21 12-12 2 2L5 23zM6 3v6M3 6h6M18 2v4m-2-2h4M18 15v6m-3-3h6',
 'M12 12C-1 12 1 1 8 4 7-2 17 1 12 12c0-12 12-11 9-4 5 0 2 8-9 4 12 0 11 12 4 9 0 4-7 2-4-9C12 24 0 21 4 16c-6-1-2-8 8-4Zm0 0L2 22'
];
const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
let s=null,locked=false,glimpse=false,remaining=0,duration=0,task=null,muted=Music.muted,audio,effectsGain;
// The main menu owns no match, clock or card deal.
let onMenu=true,frameId=null,artReady=false,onlineMode=false,soloMatchId=null;
const panel=$('modal'),scene=$('scene'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function installArt(){
  const files=['backs/Rat','backs/Magic','heavens/CloudLeft','heavens/CloudRight','heavens/Sky',
    ...Rules.gods.map(g=>'gods/'+g), ...Object.keys(spells).map(k=>'magic/'+(k==='Pickpocket'?'Escape':k))];
  for(const path of files){
    const img=new Image();img.src='art/'+path+'.webp';
  }
}
function back(kind){
  return '<img class="custom" alt="" src="art/backs/'+kind+'.webp">';
}
// One clock deals with every timed choice. Pausing never consumes a response window.
let previous=performance.now();
function frame(now){
  if(onMenu){frameId=null;return}
  const step=Math.min(100,Math.max(0,now-previous));previous=now;
  if(task&&!panel.open&&!document.hidden){
    remaining-=step;
    $('progress').style.transform='scaleX('+Math.max(0,remaining/duration)+')';
    if(remaining<=0){const fire=task;task=null;fire()}
  }
  if(!onMenu)frameId=requestAnimationFrame(frame);
}
function stop(){task=null;$('timer').hidden=true}
function arm(ms,callback){
  remaining=duration=ms;task=callback;
  $('progress').style.transform='scaleX(1)';$('timer').hidden=false;
}
const pauseAnimations=()=>{for(const a of document.getAnimations())if(a.playState==='running')a.pause()};
const resumeAnimations=()=>{if(!document.hidden&&!panel.open)for(const a of document.getAnimations())if(a.playState==='paused')a.play()};
document.addEventListener('visibilitychange',()=>document.hidden?pauseAnimations():resumeAnimations());
function move(el,frames,ms,delay=0,keep=false){
  const anim=el.animate(reduce?[{opacity:1},{opacity:1}]:frames,{duration:ms,delay,easing:'ease-in-out',fill:keep?'both':'backwards'});
  if(panel.open||document.hidden)anim.pause();
  return anim.finished.catch(()=>{});
}
function unlock(){
  if(muted||Music.effects===0)return;
  try{if(!audio){audio=new AudioContext();effectsGain=audio.createGain();effectsGain.connect(audio.destination);effectsGain.gain.value=muted?0:Music.effects}if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
document.addEventListener('pointerdown',unlock);
document.addEventListener('keydown',unlock);
function tone(hz,end,seconds=.26,delay=0){
  if(!audio||muted||Music.effects===0)return;
  const start=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
  osc.connect(gain);gain.connect(effectsGain);osc.type='sine';
  osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(end,start+seconds);
  gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.058,start+.02);
  gain.gain.exponentialRampToValueAtTime(.0001,start+seconds);
  osc.start(start);osc.stop(start+seconds+.04);
}
const L=Language,t=L.t,attr=L.stat,sp=L.spell,who=p=>t(p?'opponent':'you'),lead=p=>t(p?'opponentChooses':'youChoose');
const signed=n=>n>0?'+'+n:String(n);
const audioSliders=svg('M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M8 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0');
const trackButtons=['landingTrack','gameTrack','onlineTrack','collectionTrack'];
function paintTracks(){
  const name=t('track'+Music.index);
  for(const id of trackButtons){
    const b=$(id);
    b.innerHTML=svg('M9 17V5l11-2v12M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M9 9l11-2')+
      '<span>'+name+'</span>'+svg('M5 5l10 7-10 7zM19 5v14');
    b.title=t('nextTrack')+' · '+t('track'+((Music.index+1)%3));
    b.setAttribute('aria-label',name+'. '+b.title);
  }
}
function switchTrack(){Music.next();paintTracks()}
for(const id of trackButtons)$(id).onclick=switchTrack;
function soundIcon(){
  const icon=svg('M3 9h4l5-5v16l-5-5H3z '+(muted?'M16 9l6 6M16 15l6-6':'M16 8q4 4 0 8M19 5q7 7 0 14'));
  for(const id of ['sound','landingSound']){
    $(id).innerHTML=icon;$(id).setAttribute('aria-label',t(muted?'enableSound':'muteSound'));$(id).title=t(muted?'enableSound':'muteSound');$(id).setAttribute('aria-pressed',String(muted));
  }
}
function setEffectVolume(v){
  Music.setEffects(v);
  if(effectsGain)effectsGain.gain.value=muted?0:Music.effects;
  unlock();
}
function setMasterMute(value){
  muted=Boolean(value);Music.setMuted(muted);
  if(effectsGain)effectsGain.gain.value=muted?0:Music.effects;
  soundIcon();
  if(!muted)unlock();
}
function toggleSound(){setMasterMute(!muted)}
function showAudio(){
  showModal('<h2>'+t('audioSettings')+'</h2><div class="audio-sliders">'+
    '<label for="masterMute">'+t('muteAll')+' <input id="masterMute" type="checkbox" '+(muted?'checked':'')+'></label>'+
    '<label for="musicVolume">'+t('musicVolume')+' <output id="musicValue">'+Math.round(Music.volume*100)+'%</output></label>'+
    '<input id="musicVolume" type="range" min="0" max="100" value="'+Math.round(Music.volume*100)+'">'+
    '<label for="effectVolume">'+t('effectsVolume')+' <output id="effectValue">'+Math.round(Music.effects*100)+'%</output></label>'+
    '<input id="effectVolume" type="range" min="0" max="100" value="'+Math.round(Music.effects*100)+'"></div>');
  $('masterMute').onchange=e=>setMasterMute(e.target.checked);
  $('musicVolume').oninput=e=>{Music.setVolume(Number(e.target.value)/100);$('musicValue').textContent=e.target.value+'%'};
  $('effectVolume').oninput=e=>{setEffectVolume(Number(e.target.value)/100);$('effectValue').textContent=e.target.value+'%'};
  $('effectVolume').onchange=()=>tone(410,520);
}
for(const id of ['landingAudio','gameAudio','onlineAudio','collectionAudio'])$(id).onclick=showAudio;
$('sound').onclick=$('landingSound').onclick=toggleSound;
function staticLabels(){
  document.documentElement.lang=L.ru?'ru':'en-GB';
  for(const id of ['language','landingLanguage','collectionLanguage']){
    $(id).textContent=L.ru?'EN':'RU';$(id).setAttribute('aria-label',t('language'));
  }
  $('landingPlay').textContent=t('playSolo');$('landingRules').textContent=t('how');
  $('landingGallery').textContent=t('cardGallery');$('landingGallery').href='Gallery.html?lang='+(L.ru?'ru':'en');
  $('help').textContent=t('rules');$('restart').textContent=t('newMatch');$('home').textContent=t('menu');
  $('playerName').textContent=who(0);$('opponentName').textContent=who(1);
  document.querySelectorAll('[data-text]').forEach(el=>el.textContent=t(el.dataset.text));
  document.querySelectorAll('.vs').forEach(el=>el.textContent=t('vs'));
  for(let p=0;p<2;p++){
    $('hand'+p).setAttribute('aria-label',t(p?'theirMagic':'yourMagic'));
    $('rat'+p).setAttribute('aria-label',t(p?'theirRat':'yourRat'));
  }
  soundIcon();
  paintTracks();
  for(const id of ['landingAudio','gameAudio','onlineAudio','collectionAudio']){$(id).innerHTML=audioSliders;$(id).title=t('audioSettings');$(id).setAttribute('aria-label',t('audioSettings'))}
  if(typeof CollectionUI!=='undefined')CollectionUI.labels();
}
// Use the very same face for a played rat and a stolen rat.
// A preview never highlights an Attribute or lets the player select it.
const rarityClass=card=>'rarity-'+card.rarity.toLowerCase()+(card.rarity==='Legendary'?' legend':'');
function ratFace(card,p=null){
  const preview=p===null,result=!preview&&s.phase==='result';
  return `<div class="face"><div class="who">
   <div><div class="name">${L.card(card,'name')}</div><div class="role">${L.card(card,'role')}</div></div>
   <div class="rank">${L.card(card,'rarity')}<span>№ ${card.id}</span></div></div>
   <div class="art"><img src="${card.file}" alt="${L.card(card,'name')}"></div>
   <div class="stats">${stats.map((_,i)=>{
     const pick=!preview&&s.selected===i;
     const state=pick?'chosen '+(result&&s.winner!==null?(s.winner===p?'win':'lose'):s.forced>=0?'forced':''):(preview?'':s.forced>=0||i===s.blocked?'dim':'');
     const button=!preview&&!locked&&!p&&s.phase==='choose'&&i!==s.blocked;
     const n=card.stats[i];
     return `<button data-stat="${i}" aria-pressed="${pick}" class="stat ${state}" ${button?'':'disabled'}>${svg(icons[i])}${attr(i)}<b>${result&&pick&&n===69?'<small>69 + 69 → </small>138':n}</b></button>`;
   }).join('')}</div></div>`;
}
function rat(p){
  const el=$('rat'+p),card=s.decks[p][0],result=s.phase==='result';
  const stake=s.double&&!s.fin?'<div class="extra-stake" aria-label="'+t('double')+'">×2</div>':'';
  if(s.fin||!card||p===1&&!result&&!glimpse){
    el.className='rat back'+(s.double&&!s.fin?' doubled':'');el.style.removeProperty('--trim');
    el.innerHTML=back('Rat')+stake;return;
  }
  el.className='rat '+rarityClass(card)+(s.double?' doubled':'');
  if(result&&s.selected>=0&&card.stats[s.selected]===69)el.className+=' noice-card';
  el.style.setProperty('--trim',trim[card.rarity]);
  el.innerHTML=stake+ratFace(card,p);
}
function hand(p,showFull=false){
  const r=s.recharge[p];
  $('hand'+p).innerHTML=s.hands[p].map((k,i)=>{
    const avail=!p&&!locked&&(onlineMode?s.allowed.includes(k):Rules.can(s,p,k));
    if(!k||(i===2&&showFull)){
      if(i===2&&(r.started!==null||showFull))return `<div class="spell potion" aria-label="${t('charge')} ${r.chunks}/3">
        <div class="liquid">${[3,2,1].map(n=>'<div class="chunk '+(r.chunks>=n?'filled':'')+'"></div>').join('')}</div>
        <div class="charge-text"><strong>${t('charge')}</strong><b>${r.chunks}/3</b><span>${t('chargeHelp')}</span></div></div>`;
      return '<div class="spell spent">'+t('spent')+'</div>';
    }
    const refreshed=i===2&&r.chunks===3?' refreshed':'';
    if(p)return '<button disabled aria-label="'+t('hiddenSpell')+'" class="spell back'+refreshed+'">'+back('Magic')+'</button>';
    const [name,effect]=sp(k),reason=onlineMode&&k==='DoubleDown'&&s.phase==='choose'?'onlineLockedChoice':Rules.availability(s,p,k);
    return `<button class="spell${avail?' available':''}${refreshed}" data-spell="${k}" ${avail?'':'disabled'}><span class="inside">
      <strong>${name}</strong><img alt="" src="${L.art(k)}"><span class="desc">${effect}</span>
      <span class="when">${t(locked&&reason==='ready'?'wait':reason)}</span>
    </span></button>`;
  }).join('');
}
function outcome(record=s){
  const [a,b]=record.outcome.values;
  return attr(record.selected)+' '+a+' – '+b+' · '+t(record.winner===null?'draw':record.winner===0?'youWin':'theyWin');
}
function decree(){
  if(s.god==='Verminus')return t('divineForced')+' '+attr(s.forced)+'.';
  if(s.god==='Thanek')return t(s.double?'divineDouble':'divineShort');
  return t('lowest')+'.';
}
function transfer(plan){
  return (plan.target===null?t('toPot'):t(plan.target===0?'youCollect':'theyCollect'))+' · '+L.cardCount(plan.target===null?plan.stake*2:plan.total)+
    (s.pot.length&&plan.target!==null?' ('+s.pot.length+' '+t('fromPot')+')':'')+' · '+t('net')+': '+who(0)+' '+signed(plan.deltas[0])+' / '+who(1)+' '+signed(plan.deltas[1]);
}
function render(fullPreview=[]){
  $('round').textContent=t('round')+' '+s.round;
  $('pot').textContent=t('pot')+' '+s.pot.length;
  const pendingDraw=s.phase==='result'&&s.winner===null&&Rules.settlement(s).target===null;
  $('drawPile').hidden=!s.pot.length&&!pendingDraw;
  $('drawPile').innerHTML=!$('drawPile').hidden?'<div class="pot-stack'+(s.pot.length?'':' empty')+'">'+(s.pot.length?back('Rat'):'')+'</div><b>'+s.pot.length+'</b><small>'+t('drawPile')+'</small>':'';
  for(let p=0;p<2;p++){
    $('deck'+p).textContent=L.count(s.decks[p].length);rat(p);hand(p,fullPreview.includes(p));
  }
  $('play').hidden=locked||!['choose','end'].includes(s.phase);
  $('play').textContent=t(s.fin?'again':'play');$('play').disabled=locked||(!s.fin&&s.selected<0)||(onlineMode&&!s.fin&&!Online.canConfirm());
  $('last').textContent=s.last?outcome(s.last)+' · '+t('net')+': '+who(0)+' '+signed(s.last.plan.deltas[0])+' / '+who(1)+' '+signed(s.last.plan.deltas[1]):'';
  $('law').textContent=s.fin?t('finished'):(s.god?L.god(s.god)+(s.forced>=0?' · '+attr(s.forced):'')+' · ':'')+t(s.low?'lowest':'highest')+(s.double?' · '+t('double'):'');
  let headline='',info='';
  if(s.fin){
    headline=t(s.finalWinner===0?'matchWin':s.finalWinner===1?'matchLoss':'matchDraw');
    info=t(s.finalWinner===-1?'bothEmpty':'allCaptured');
  }else if(glimpse){
    headline=sp('Foresight')[0];info=t('remember');
  }else if(s.phase==='result'){
    headline=outcome();const plan=Rules.settlement(s);
    info=transfer(plan)+(plan.fin?'':' · '+lead(Rules.next(s))+' '+t('next'));
  }else if(s.forced>=0){
    headline=decree();info=t('automatic');
  }else if(s.phase==='reaction'){
    headline=t(s.turn?'opponentChose':'playerChose')+' '+attr(s.selected);info=t('revealSoon');
  }else{
    headline=s.turn?t('opponentThinking'):s.selected<0?t('choose'):attr(s.selected)+' · '+t('selected');
    info=s.blocked>=0?sp('Sabotage')[0]+' · '+attr(s.blocked)+' '+t('blocked'):
      s.override!==null?sp('RoyalChallenge')[0]+' · '+lead(s.turn):s.turn?t('castBefore'):s.selected<0?t('chooseRow'):t('changeChoice');
  }
  $('status').textContent=headline;
  $('note').textContent=[s.god==='Thanek'&&!s.double?t('normal'):'',info,...s.casts.map(({p,k})=>who(p)+' · '+sp(k)[0])].filter(Boolean).join(' · ');
  $('language').disabled=locked;
}
function lock(){
  stop();locked=true;$('restart').disabled=true;$('home').disabled=true;$('language').disabled=true;$('play').hidden=true;
  document.querySelectorAll('.board button,#play').forEach(b=>b.disabled=true);
}
async function heavens(){
  lock();scene.className='heaven heaven-'+s.god.toLowerCase();
  scene.innerHTML=`<img class="sky" src="art/heavens/Sky.webp" alt=""><div class="heaven-atmosphere"></div><div class="light"></div>
   <img class="god" alt="" src="art/gods/${s.god}.webp">
   <img class="cloud leftCloud" src="art/heavens/CloudLeft.webp" alt="">
   <img class="cloud rightCloud" src="art/heavens/CloudRight.webp" alt="">
   <div class="decree"><div class="kicker">${t('divine')}</div><h2>${L.god(s.god)}</h2><p>${decree()}</p></div>`;
  const part=k=>scene.querySelector('.'+k);
  await Promise.all([...scene.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  scene.hidden=false;Music.cue();tone(98,196,2.4);tone(293,440,2.2,.4);
  const clouds=side=>move(part(side<0?'leftCloud':'rightCloud'),[
    {transform:'translateX('+(-side*40)+'%)'},{transform:'translateX('+(side*33)+'%)'}],3000,0,true);
  await Promise.all([clouds(-1),clouds(1),move(scene,[{opacity:0},{opacity:1}],1500),
    move(part('light'),[{opacity:0},{opacity:.95}],1500,0,true),
    move(part('god'),[{transform:'translateY(-110%)',opacity:0},{transform:'none',opacity:1}],1500,1500,true),
    move(part('decree'),[{opacity:0},{opacity:1}],400,2600,true)]);
  await move(part('god'),[{transform:'none'},{transform:'translateY(-1.6%)'},{transform:'none'}],5000);
  await Promise.all([move(scene,[{opacity:1},{opacity:0}],1000),move(part('god'),[{transform:'none'},{transform:'translateY(-35%)'}],1000)]);
  Music.endCue();scene.hidden=true;scene.innerHTML='';
}
async function spell(p,k,remote=null){
  lock();
  const slot=$('hand'+p).children[(remote?remote.slot:s.hands[p].indexOf(k))],r=slot.getBoundingClientRect();
  const [name,effect]=sp(k);
  tone(300,770,.45);tone(740,970,.47,.25);
  await move(slot,[{filter:'brightness(1)'},{filter:'brightness(1.9)'}],180);
  scene.className='magic';scene.hidden=false;
  scene.innerHTML=`<div class="relic"><div class="kicker">${t(p?'theyCast':'youCast')}</div>
    <img alt="" src="${L.art(k)}"><h2>${name}</h2><p>${effect}</p></div>`;
  const relic=scene.firstElementChild;
  await move(relic,[{transform:`translate(${r.x+r.width/2-innerWidth/2}px,${r.y+r.height/2-innerHeight/2}px) scale(.3) rotateY(90deg)`},
    {transform:'scale(.88) rotateY(0deg)'}],600);
  await move(relic,[{transform:'scale(.88)'},{transform:'scale(1)'}],400);
  // Keep the entire spell stationary for 2.4 seconds. The match timer is stopped.
  await move(relic,[{opacity:1},{opacity:1}],2400);
  await move(relic,[{transform:'scale(1)',opacity:1},{transform:'scale(1.05)',opacity:0}],500);
  scene.hidden=true;scene.innerHTML='';
  const effectResult=remote?{stolen:remote.stolen}:Rules.cast(s,p,k);
  if(remote)s=remote.after;
  // Behind the overlay the counters keep their old values until the actual rat arrives.
  if(effectResult.stolen)await revealStolen(p,effectResult.stolen);
  render();
  if(effectResult.stolen)await Promise.all([pulseDeck(p,1),pulseDeck(1-p,-1)]);
  if(k==='Foresight'){
    glimpse=p===0;
    if(remote&&p===0)s.decks[1][0]=remote.peek;
    render();
    $('status').textContent=p?t('studying'):sp(k)[0];
    $('note').textContent=p?t('twoSeconds'):t('remember');
    await move($('rat'+(1-p)),[{filter:'brightness(1.2)'},{filter:'brightness(1)'}],2000);
    glimpse=false;if(remote&&p===0)s.decks[1][0]=null;render();
  }
  if(k==='Reinforcements')await draw([p]);
}
// Fly the stolen card from its old deck, turn it over, then deliver that same card.
// Clamp off-screen deck coordinates on phones so the flight always remains visible.
async function revealStolen(p,card){
  const label=t(p?'theyStole':'youStole'),from=$('deck'+(1-p)).getBoundingClientRect(),
    to=$('deck'+p).getBoundingClientRect();
  const centre=r=>({x:Math.min(innerWidth-12,Math.max(12,r.left+r.width/2)),
    y:Math.min(innerHeight-12,Math.max(12,r.top+r.height/2))});
  const title='<div class="kicker stolen-title">'+label+'</div>';
  const shell=(classes,body)=>'<div class="stolen-panel">'+title+'<article class="rat stolen-card '+classes+'" style="--trim:'+trim[card.rarity]+'">'+body+'</article></div>';
  // Preload only the selected rat. No second random draw, ever.
  const art=new Image();art.src=card.file;await art.decode().catch(()=>{});
  scene.className='steal';scene.innerHTML=shell('back',back('Rat'));scene.hidden=false;
  let shown=scene.querySelector('.stolen-card');
  let r=shown.getBoundingClientRect(),origin=centre(from);
  tone(420,650,.35);
  await move(shown,[{transform:`translate(${origin.x-r.left-r.width/2}px,${origin.y-r.top-r.height/2}px) scale(.16)`,opacity:.45},
    {transform:'none',opacity:1}],450);
  await move(shown,[{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],180,true);
  scene.innerHTML=shell(rarityClass(card),ratFace(card));shown=scene.querySelector('.stolen-card');
  await move(shown,[{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],220);
  tone(490,730,.25);
  await move(shown,[{opacity:1},{opacity:1}],3000);
  r=shown.getBoundingClientRect();const destination=centre(to);
  await move(shown,[{transform:'none',opacity:1},
    {transform:`translate(${destination.x-r.left-r.width/2}px,${destination.y-r.top-r.height/2}px) scale(.08)`,opacity:.45}],550,0,true);
  scene.hidden=true;scene.innerHTML='';
}
function draw(players){
  return Promise.all(players.map(p=>move($('rat'+p),[{transform:'translateY(-13%) scale(.91)',opacity:0},{transform:'none',opacity:1}],320)));
}
function timerLabel(){
  const available=s.hands[0].some(k=>Rules.can(s,0,k));
  $('timerLabel').textContent=t(available?'reactionTime':s.phase==='thinking'?'opponentTime':s.phase==='result'?'gatherTime':'revealTime');
}
function resume(saved){
  locked=false;$('restart').disabled=false;$('home').disabled=false;render();
  const times={thinking:[5000,opponent],forced:[6000,forceChoice],reaction:[7000,reveal],
    result:[s.hands[0].some(k=>Rules.can(s,0,k))?6000:2200,collect]};
  const timing=times[s.phase];
  if(timing){arm(timing[0],timing[1]);if(saved?.phase===s.phase){remaining=Math.max(1,saved.remaining);duration=saved.duration; $('progress').style.transform='scaleX('+remaining/duration+')'}timerLabel()}
  else stop();
}
async function autoSpell(){
  const k=Rules.aiSpell(s);if(k)await spell(1,k);
}
async function enterRound(){
  lock();await autoSpell();resume();
}
async function enterReaction(){
  s.phase='reaction';render();await autoSpell();resume();
}
async function opponent(){
  lock();await autoSpell();s.selected=Rules.best(s);await enterReaction();
}
async function forceChoice(){lock();await enterReaction()}
async function confirmAttribute(){
  if(locked||s.phase!=='choose'||s.selected<0)return;
  lock();await enterReaction();
}
async function reveal(remote=null){
  lock();
  await move($('rat1'),[{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],195);
  if(remote)s=remote;else Rules.resolve(s);render();
  await move($('rat1'),[{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],195);
  if(s.outcome.base.includes(69)){
    const names=s.outcome.base.map((n,p)=>n===69?who(p):'').filter(Boolean).join(' / ');
    scene.hidden=false;scene.className='bonus';
    scene.innerHTML='<div class="noice">NOICE!<div>'+names+' · 69 + 69 = 138</div><small>'+t(s.winner===null?'noiceDraw':'noiceWin')+'</small></div>';
    const popup=scene.firstElementChild;
    tone(392,495,.3);tone(587,784,.33,.15);tone(880,1046,.48,.3);
    await move(popup,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.55},{transform:'none'}],500);
    await move(popup,[{opacity:1},{opacity:1}],4000);
    await move(popup,[{opacity:1},{opacity:0}],500);
    scene.hidden=true;scene.innerHTML='';
  }
  tone(435,s.winner===0?810:s.winner===null?435:215,.38);
  if(!onlineMode){await autoSpell();resume();}
}
// Each physical card has its own flight, including hidden extra stakes and the draw pile.
async function flyHidden(from,to,delay){
  const card=document.createElement('div');card.className='flying-card back';
  const w=Math.min(from.width,96),h=w/0.635;
  Object.assign(card.style,{left:(from.left+from.width/2-w/2)+'px',top:(from.top+from.height/2-h/2)+'px',width:w+'px',height:h+'px'});
  card.innerHTML=back('Rat');document.body.appendChild(card);
  const x=to.left+to.width/2-from.left-from.width/2,y=to.top+to.height/2-from.top-from.height/2;
  await move(card,[{transform:'none',opacity:1},{transform:'translateY(-11px)',offset:.18},
    {transform:`translate(${x}px,${y}px) scale(.23)`,opacity:.35}],680,delay,true);
  card.remove();
}
async function pulseDeck(p,n){
  if(!n)return;
  const target=$('deck'+p),badge=document.createElement('b');
  badge.className='deck-delta '+(n>0?'gain':'loss');badge.textContent=signed(n);
  target.appendChild(badge);
  await move(badge,[{transform:'translateY(0)',opacity:1},{transform:'translateY(-14px)',opacity:1,offset:.72},{transform:'translateY(-24px)',opacity:0}],1050);
  badge.remove();
}
function potTarget(){
  return !$('drawPile').hidden&&$('drawPile').getBoundingClientRect().width>0?$('drawPile'):$('pot');
}
async function collect(remote=null){
  lock();
  const plan=Rules.settlement(s),portraits=s.decks.map(d=>d[0]),record={outcome:s.outcome,selected:s.selected,winner:s.winner,plan};
  const oldCharge=s.recharge.map(r=>r.chunks),oldPot=s.pot.length;
  const dest=plan.target===null?potTarget():$('deck'+plan.target);
  const b=dest.getBoundingClientRect(),flights=[];
  for(const p of [0,1]){
    const card=$('rat'+p),a=card.getBoundingClientRect();
    const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
    card.style.zIndex=3+p;
    if(plan.stake===2)flights.push(flyHidden(a,b,p*90));
    flights.push(move(card,[{transform:'none'},{transform:'translateY(-4%) scale(1.02)',offset:.18},
      {transform:`translate(${x}px,${y}px) scale(.065) rotate(${p?9:-9}deg)`,opacity:.25}],670,p*110+(plan.stake===2?150:0),true));
  }
  if(plan.target!==null&&oldPot){
    const from=potTarget().getBoundingClientRect();
    for(let i=0;i<oldPot;i++)flights.push(flyHidden(from,b,Math.min(i*45,480)));
  }
  tone(205,105,.26);await Promise.all(flights);
  for(const p of [0,1]){
    const el=$('rat'+p);el.style.zIndex='';
    for(const a of el.getAnimations())if(!a.effect?.pseudoElement)a.cancel();
    el.style.visibility='hidden';
  }
  if(remote)s=remote;else {Rules.collect(s);s.last=record;}
  const full=[0,1].filter(p=>oldCharge[p]===2&&s.recharge[p].chunks===3);
  render(full);
  const feedback=plan.deltas.map((n,p)=>pulseDeck(p,n));
  for(let p=0;p<2;p++)if(s.recharge[p].chunks>oldCharge[p]){
    const slot=$('hand'+p).children[2],chunk=slot.querySelector('.chunk.filled');
    if(chunk)feedback.push(move(chunk,[{clipPath:'inset(100% 0 0 0)',opacity:.5},{clipPath:'inset(0 0 0 0)',opacity:1}],650));
    feedback.push(move(slot,[{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],850));
  }
  await Promise.all(feedback);
  if(full.length){
    await Promise.all(full.map(p=>move($('hand'+p).children[2],[{transform:'none'},{transform:'rotateY(90deg)'}],240)));
    for(const p of full)hand(p);
    tone(600,980,.5);
    await Promise.all(full.map(p=>move($('hand'+p).children[2],[{transform:'rotateY(-90deg)',filter:'brightness(1.8)'},{transform:'none',filter:'brightness(1)'}],420)));
  }
  if(s.fin){
    for(const p of [0,1])$('rat'+p).style.visibility='';
    await ending(portraits);return;
  }
  if(s.god)await heavens();
  for(const p of [0,1])$('rat'+p).style.visibility='';
  await draw([0,1]);if(!onlineMode)await enterRound();
}
async function ending(portraits){
  const w=s.finalWinner,card=portraits[w<0?0:w];
  const claimId=onlineMode?(s.matchId?'online:'+s.matchId:null):(soloMatchId?'solo:'+soloMatchId:null);
  Music.setScene(w===0?'victory':w===1?'defeat':'draw');
  scene.className='ending '+(w===0?'victory':w===1?'defeat':'drawn');
  scene.hidden=false;
  scene.innerHTML=`<div class="ending-glow"></div><div class="particles">${Array.from({length:32},(_,i)=>'<i style="--x:'+((i*37)%100)+'%;--delay:'+((i%8)*.16)+'s;--drift:'+((i%7-3)*20)+'px"></i>').join('')}</div>
    <div class="end-panel"><div class="kicker">${t('finished')}</div><h2>${t(w===0?'matchWin':w===1?'matchLoss':'matchDraw')}</h2>
    <div class="end-portrait"><img src="${card.file}" alt="${L.card(card,'name')}"></div><p>${t(w<0?'bothEmpty':'allCaptured')}</p>
    <div class="end-counts"><div>${who(0)}<b>${s.decks[0].length}</b></div><div>${who(1)}<b>${s.decks[1].length}</b></div>${s.pot.length?'<div>'+t('pot')+'<b>'+s.pot.length+'</b></div>':''}</div>
    <div class="end-reward" data-claim="${claimId||''}" aria-live="polite"></div>
    <div class="end-actions"><button id="endAgain" class="end-again">${t('again')}</button><button id="endMenu" class="end-menu">${t('mainMenu')}</button><button id="endAudio" class="end-menu audio-button" aria-label="${t('audioSettings')}" title="${t('audioSettings')}">${audioSliders}</button></div></div>`;
  scene.querySelector('#endAudio').onclick=showAudio;
  const rewardNode=scene.querySelector('.end-reward');
  if(claimId){
    // The persistent claim ID makes reconnecting to a finished match safe.
    try{
      await RatCollection.claim(claimId,w);
      const earned=RatCollection.state().claims[claimId];
      rewardNode.textContent=t(earned===2?'rewardTwo':earned===1?'rewardOne':'rewardError')+(RatCollection.persistent?'':' · '+t('rewardTemporary'));
      CollectionUI.labels();
    }catch{rewardNode.textContent=t('rewardError')}
  }else rewardNode.textContent=t('rewardUnavailable');
  const panel=scene.querySelector('.end-panel');
  if(w===0){[392,494,587,784,880].forEach((n,i)=>tone(n,n*1.04,.55,i*.16))}
  else if(w===1){tone(196,98,1.3);tone(147,73,1.5,.4)}
  else tone(330,330,.7);
  await move(panel,[{opacity:0,transform:'scale(.84) translateY(28px)'},{opacity:1,transform:'none'}],1200);
  // The result never disappears on a timer; it stays until a new deal.
  if(onlineMode){Online.endButtons();return;}
  resume();
  scene.querySelector('#endAgain').onclick=()=>{scene.hidden=true;scene.innerHTML='';start()};
  scene.querySelector('#endMenu').onclick=returnHome;
  scene.querySelector('#endAgain').focus({preventScroll:true});
}
async function start(){
  Music.setScene('battle');
  // Only an explicit Play Solo or confirmed new deal reaches this function.
  if(onMenu){
    onMenu=false;$('landing').hidden=true;$('gameScreen').hidden=false;
    if(!artReady){installArt();artReady=true}
    previous=performance.now();
    if(frameId===null)frameId=requestAnimationFrame(frame);
  }
  lock();scene.hidden=true;scene.innerHTML='';s=Rules.game();soloMatchId=RatCollection.id();glimpse=false;
  for(const p of [0,1])$('rat'+p).removeAttribute('style');
  render();
  const cards=[...document.querySelectorAll('.rat,.spell')];
  await Promise.all(cards.map((el,i)=>move(el,[{transform:'translateY(-14%) rotate(-4deg) scale(.88)',opacity:0},{transform:'none',opacity:1}],360,i*60)));
  await enterRound();
}
$('rat0').onclick=e=>{
  const b=e.target.closest('button');
  if(onMenu||locked||!b||b.disabled||s.phase!=='choose')return;
  s.selected=Number(b.dataset.stat);if(onlineMode)Online.select(s.selected);tone(345,395,.09);render();
  $('rat0').querySelector('[data-stat="'+s.selected+'"]').focus({preventScroll:true});
};
$('hand0').onclick=async e=>{
  const k=e.target.closest('button')?.dataset.spell;
  if(onlineMode){if(!onMenu&&!locked&&s.allowed.includes(k))Online.cast(k);return;}
  if(onMenu||locked||!Rules.can(s,0,k))return;
  const saved=task?{phase:s.phase,remaining,duration}:null;
  await spell(0,k);resume(saved);
};
$('play').onclick=()=>{if(onlineMode){Online.choose();return;}if(!onMenu&&!locked)s.fin?start():confirmAttribute()};
function returnHome(){
  Music.setScene('menu');
  stop();onMenu=true;s=null;locked=false;glimpse=false;
  if(frameId!==null){cancelAnimationFrame(frameId);frameId=null}
  scene.hidden=true;scene.innerHTML='';
  $('gameScreen').hidden=true;$('landing').hidden=false;
  staticLabels();$('landingPlay').focus({preventScroll:true});
}
function showModal(html,action=null,confirmLabel='deal'){
  $('inside').innerHTML=html;$('yes').hidden=!action;$('yes').textContent=t(confirmLabel);
  $('close').textContent=t(action?'cancel':onMenu?'back':'resume');
  $('yes').onclick=()=>{if(action){panel.close();action()}};
  if(!panel.open)panel.showModal();pauseAnimations();
}
panel.onclose=()=>{panel.classList.remove('gallery-view');$('modalButtons').hidden=false;$('inside').innerHTML='';resumeAnimations()};
function showGallery(e){
  e?.preventDefault();
  showModal('<iframe title="'+t('cardGallery')+'" id="galleryFrame" src="Gallery.html?lang='+(L.ru?'ru':'en')+'&embedded=1"></iframe>');
  panel.classList.add('gallery-view');$('modalButtons').hidden=true;
}
$('landingGallery').onclick=showGallery;
// Only messages from our own gallery iframe can close this overlay.
if(typeof window!=='undefined')window.addEventListener('message',e=>{
  const frame=$('galleryFrame');
  if(frame&&e.source===frame.contentWindow&&e.data==='rat-gallery-back')panel.close();
});$('close').onclick=()=>panel.close();
$('restart').onclick=()=>{if(onlineMode)return;if(!onMenu&&!locked)showModal('<h2>'+t('newQuestion')+'</h2><p>'+t('newWarning')+'</p>',start)};
$('home').onclick=()=>{if(onlineMode){Online.confirmLeave();return;}if(!onMenu&&!locked)showModal('<h2>'+t('leaveQuestion')+'</h2><p>'+t('newWarning')+'</p>',returnHome,'leaveMatch')};
const showRules=()=>{showModal(`<h2>${t('how')}</h2><p>${t('rulesStart')}</p><p>${t('rulesDraw')}</p><p>${t('rulesNoice')}</p>
  <h3>${t('ratMagic')}</h3><p>${t(onlineMode?'onlineMagicRules':'rulesMagic')}</p><p>${t('rulesCharge')}</p>
  <ul>${Object.keys(spells).map(k=>{const [name,effect,when]=sp(k);return '<li><strong>'+name+'</strong> · '+effect+' '+when+'</li>'}).join('')}</ul>
  <p>${t('rulesPick')}</p><h3>${t('divine')}</h3><p>${t('rulesGods')}</p>
  <p><a href="Gallery.html?lang=${L.ru?'ru':'en'}" id="rulesGallery">${t('gallery')}</a></p><p>${t('onlineRule')}</p><p>${t('collectionRules')}</p><p>${t('solo')}</p>`);$('inside').querySelector('#rulesGallery').onclick=showGallery};
$('help').onclick=$('landingRules').onclick=showRules;
function toggleLanguage(){if(locked||panel.open)return;L.toggle();staticLabels();if(!onMenu){render();if(task)timerLabel()}if(onlineMode)Online.labels()}
$('language').onclick=$('landingLanguage').onclick=$('collectionLanguage').onclick=toggleLanguage;
$('landingPlay').onclick=()=>{if(onMenu&&!onlineMode&&!panel.open)start()};
// A fresh visit only displays the menu. Do not start a match or a clock here.
staticLabels();
