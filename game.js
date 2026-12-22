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
let s,locked=false,glimpse=false,remaining=0,duration=0,task=null,muted=false,audio;
const panel=$('modal'),scene=$('scene'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function installArt(){
  const files=['backs/Rat','backs/Magic','heavens/CloudLeft','heavens/CloudRight','heavens/Sky',
    ...Rules.gods.map(g=>'gods/'+g), ...Object.keys(spells).map(k=>'magic/'+k)];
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
  const step=Math.min(100,Math.max(0,now-previous));previous=now;
  if(task&&!panel.open&&!document.hidden){
    remaining-=step;
    $('progress').style.transform='scaleX('+Math.max(0,remaining/duration)+')';
    if(remaining<=0){const fire=task;task=null;fire()}
  }
  requestAnimationFrame(frame);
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
  if(muted)return;
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
document.addEventListener('pointerdown',unlock);
document.addEventListener('keydown',unlock);
function tone(hz,end,seconds=.26,delay=0){
  if(!audio||muted)return;
  const start=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
  osc.connect(gain);gain.connect(audio.destination);osc.type='sine';
  osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(end,start+seconds);
  gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.058,start+.02);
  gain.gain.exponentialRampToValueAtTime(.0001,start+seconds);
  osc.start(start);osc.stop(start+seconds+.04);
}
function soundIcon(){
  $('sound').innerHTML=svg('M3 9h4l5-5v16l-5-5H3z '+(muted?'M16 9l6 6M16 15l6-6':'M16 8q4 4 0 8M19 5q7 7 0 14'));
  $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
}
$('sound').onclick=()=>{muted=!muted;soundIcon();unlock();tone(410,520)};
function rat(p){
  const el=$('rat'+p), card=s.decks[p][0],result=s.phase==='result';
  if(s.fin||!card||p===1&&!result&&!glimpse){
    el.className='rat back';el.style.removeProperty('--trim');el.innerHTML=back('Rat');return;
  }
  el.className='rat'+(card.rarity==='Legendary'?' legend':'');
  el.style.setProperty('--trim',trim[card.rarity]);
  el.innerHTML=`<div class="face"><div class="who">
   <div><div class="name">${card.name}</div><div class="role">${card.role}</div></div>
   <div class="rank">${card.rarity}<span>№ ${card.id}</span></div></div>
   <div class="art"><img src="${card.file}" alt="${card.name}"></div>
   <div class="stats">${stats.map((label,i)=>{
     const pick=s.selected===i;
     const state=pick?'chosen '+(result&&s.winner!==null?(s.winner===p?'win':'lose'):s.forced>=0?'forced':''):(s.forced>=0||i===s.blocked?'dim':'');
     const button=!locked&&!p&&s.phase==='choose'&&i!==s.blocked;
     const n=card.stats[i];
     return `<button data-stat="${i}" aria-pressed="${pick}" class="stat ${state}" ${button?'':'disabled'}>${svg(icons[i])}${label}<b>${result&&pick&&n===69?'<small>69 + 15 → </small>84':n}</b></button>`;
   }).join('')}</div></div>`;
}
function hand(p){
  $('hand'+p).innerHTML=s.hands[p].map((k,i)=>{
    const avail=!p&&!locked&&Rules.can(s,p,k);
    if(!k)return '<button disabled class="spell spent">Spent</button>';
    if(p)return '<button disabled aria-label="Hidden spell" class="spell back">'+back('Magic')+'</button>';
    const [name,effect]=spells[k];
    return `<button class="spell" data-spell="${k}" ${avail?'':'disabled'}><span class="inside">
      <strong>${name}</strong><img alt="" src="art/magic/${k}.webp"><span class="desc">${effect}</span>
    </span></button>`;
  }).join('');
}
function outcome(){
  const [a,b]=s.outcome.values;
  return stats[s.selected]+' '+a+' – '+b+' · '+(s.winner===null?'Draw':s.winner===0?'You win':'Opponent wins');
}
function lead(p){return p?'Opponent chooses':'You choose'}
function render(){
  $('round').textContent='Round '+s.round;
  $('pot').textContent='Pot '+s.pot.length;
  for(let p=0;p<2;p++){
    $('deck'+p).textContent=s.decks[p].length+' '+(s.decks[p].length===1?'rat':'rats');
    rat(p);hand(p);
  }
  $('play').hidden=locked||!['choose','end'].includes(s.phase);
  $('play').textContent=s.fin?'Play again':'Play STAT';
  $('play').disabled=locked||(!s.fin&&s.selected<0);
  $('last').textContent=s.last;
  const order=s.low?'Lowest STAT wins':'Highest STAT wins';
  $('law').textContent=s.fin?'Match complete':(s.god?s.god+(s.forced>=0?' · '+stats[s.forced]:'')+' · ':'')+order+(s.double?' · Double stakes':'');
  let headline='',info='';
  if(s.fin){
    headline=['You win the match!','Opponent wins the match'][s.finalWinner]||'Match drawn';
    info=s.finalWinner===-1?'Both decks ran out on a draw.':'All 32 rats captured.';
  }else if(glimpse){
    headline='Foresight';info='Remember their STATS.';
  }else if(s.phase==='result'){
    headline=outcome();
    const cost=s.double?2:1;
    const over=s.decks.some((d,p)=>d.length===cost&&s.winner!==p&&s.escape!==p);
    info=(s.winner===null?'Cards go to the pot':s.escape>=0?'Escape protects '+(s.escape?'their':'your')+' rat':s.winner?'Opponent collects':'You collect')+
      (over?'': ' · '+lead(Rules.next(s))+' next');
  }else if(s.forced>=0){
    headline=Rules.decree(s);info='Automatic comparison';
  }else if(s.phase==='reaction'){
    headline=(s.turn?'Opponent chose ':'You chose ')+stats[s.selected];
    info='The cards will turn automatically.';
  }else{
    headline=s.turn?'Opponent is choosing…':s.selected<0?'Choose a STAT':stats[s.selected]+' selected';
    info=s.blocked>=0?'Sabotage · '+stats[s.blocked]+' is blocked':s.override!==null?'Royal Challenge · '+lead(s.turn):s.turn?'Cast Rat Magic before the choice.':s.selected<0?'Select a row on your rat card.':'Change your choice or play it.';
  }
  $('status').textContent=headline;
  $('note').textContent=[s.god&&s.forced<0&&s.god==='Thanek'&&!s.double?'Normal stakes · Short deck':'',info,...s.casts].filter(Boolean).join(' · ');
}
function lock(){
  stop();locked=true;$('restart').disabled=true;$('play').hidden=true;
  document.querySelectorAll('.board button,#play').forEach(b=>b.disabled=true);
}
async function heavens(){
  lock();
  scene.className='heaven';
  scene.innerHTML=`<img class="sky" src="art/heavens/Sky.webp" alt=""><div class="light"></div>
   <img class="god" alt="" src="art/gods/${s.god}.webp">
   <img class="cloud leftCloud" src="art/heavens/CloudLeft.webp" alt="">
   <img class="cloud rightCloud" src="art/heavens/CloudRight.webp" alt="">
   <div class="decree"><div class="kicker">Divine Intervention</div><h2>${s.god}</h2><p>${Rules.decree(s)}</p></div>`;
  const part=k=>scene.querySelector('.'+k);
  await Promise.all([...scene.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  scene.hidden=false;
  tone(98,196,2.4);tone(293,440,2.2,.4);
  const clouds=side=>move(part(side<0?'leftCloud':'rightCloud'),[
    {transform:'translateX('+(-side*40)+'%)'},{transform:'translateX('+(side*33)+'%)'}],3000,0,true);
  await Promise.all([clouds(-1),clouds(1),
    move(scene,[{opacity:0},{opacity:1}],1500),
    move(part('light'),[{opacity:0},{opacity:.95}],1500,0,true),
    move(part('god'),[{transform:'translateY(-110%)',opacity:0},{transform:'none',opacity:1}],1500,1500,true),
    move(part('decree'),[{opacity:0},{opacity:1}],400,2600,true)]);
  // Five whole seconds for reading after the arrival.
  await move(part('god'),[{transform:'none'},{transform:'translateY(-1.6%)'},{transform:'none'}],5000);
  await Promise.all([move(scene,[{opacity:1},{opacity:0}],1000),move(part('god'),[{transform:'none'},{transform:'translateY(-35%)'}],1000)]);
  scene.hidden=true;scene.innerHTML='';
}
async function spell(p,k){
  lock();
  const slot=$('hand'+p).children[s.hands[p].indexOf(k)];
  const r=slot.getBoundingClientRect();
  const [name,effect]=spells[k];
  tone(300,770,.45);tone(740,970,.47,.25);
  await move(slot,[{filter:'brightness(1)'},{filter:'brightness(1.9)'}],180);
  scene.className='magic';scene.hidden=false;
  scene.innerHTML=`<div class="relic"><div class="kicker">${p?'Opponent casts':'You cast'}</div>
    <img alt="" src="art/magic/${k}.webp"><h2>${name}</h2><p>${effect}</p></div>`;
  const relic=scene.firstElementChild;
  await move(relic,[{transform:`translate(${r.x+r.width/2-innerWidth/2}px,${r.y+r.height/2-innerHeight/2}px) scale(.3) rotateY(90deg)`},
    {transform:'none',offset:.22},{opacity:1,offset:.87},{transform:'scale(1.06)',opacity:0}],1950);
  scene.hidden=true;scene.innerHTML='';
  Rules.cast(s,p,k);render();
  if(k==='Foresight'){
    glimpse=p===0;render();
    $('status').textContent=p?'Opponent is studying your rat':'Foresight';
    $('note').textContent=p?'Their choice follows in two seconds.':'Remember their STATS.';
    await move($('rat'+(1-p)),[{filter:'brightness(1.2)'},{filter:'brightness(1)'}],2000);
    glimpse=false;render();
  }
  if(k==='Reinforcements')await draw([p]);
}
function draw(players){
  return Promise.all(players.map(p=>move($('rat'+p),[{transform:'translateY(-13%) scale(.91)',opacity:0},{transform:'none',opacity:1}],320)));
}
function resume(){
  locked=false;$('restart').disabled=false;render();
  switch(s.phase){
    case 'thinking':arm(1500,opponent);break;
    case 'forced':arm(3000,forceChoice);break;
    case 'reaction':arm(3000,reveal);break;
    case 'result':arm(3000,collect);break;
    default:stop();
  }
}
async function autoSpell(){
  const k=Rules.aiSpell(s);
  if(k)await spell(1,k);
}
async function opponent(){
  lock();await autoSpell();
  s.selected=Rules.best(s);s.phase='reaction';render();
  await autoSpell();resume();
}
async function forceChoice(){
  lock();await autoSpell();
  s.phase='reaction';
  await reveal();
}
async function confirmStat(){
  if(locked||s.phase!=='choose'||s.selected<0)return;
  lock();s.phase='reaction';
  await autoSpell();
  if(s.phase==='choose'){resume();return}
  await reveal();
}
async function reveal(){
  lock();
  await move($('rat1'),[{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],195);
  Rules.resolve(s);render();
  await move($('rat1'),[{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],195);
  if(s.outcome.base.includes(69)){
    const who=s.outcome.base.map((n,p)=>n===69?(p?'Opponent':'You'):'').filter(Boolean).join(' & ');
    scene.hidden=false;scene.className='bonus';
    scene.innerHTML='<div class="noice">NOICE!<div>'+who+' · 69 + 15 → 84</div></div>';
    tone(392,495,.3);tone(587,784,.33,.15);tone(880,1046,.48,.3);
    await move(scene.firstElementChild,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.2},{transform:'none',offset:.35},{opacity:1,offset:.84},{opacity:0}],1550);
    scene.hidden=true;scene.innerHTML='';
  }
  tone(435,s.winner===0?810:s.winner===null?435:215,.38);
  await autoSpell();resume();
}
async function collect(){
  lock();
  const record=outcome()+' · '+(s.low?'Lowest':'Highest')+' wins'+(s.royal>=0?' · Royal Challenge':'')+(s.escape>=0?' · Escape':'');
  const flights=[];
  for(const p of [0,1]){
    const card=$('rat'+p);
    const target=s.escape===p?$('deck'+p):s.winner===null?$('pot'):$('deck'+s.winner);
    const a=card.getBoundingClientRect(),b=target.getBoundingClientRect();
    const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
    card.style.zIndex=3+p;
    flights.push(move(card,[{transform:'none'},{transform:'translateY(-4%) scale(1.02)',offset:.18},
      {transform:`translate(${x}px,${y}px) scale(.065) rotate(${p?9:-9}deg)`,opacity:.25}],670,p*110,true));
  }
  tone(205,105,.26);
  await Promise.all(flights);
  for(const p of [0,1]){
    const el=$('rat'+p);el.style.zIndex='';
    for(const a of el.getAnimations())if(!a.effect.pseudoElement)a.cancel();
    el.style.visibility='hidden';
  }
  Rules.collect(s);s.last=record;
  render();
  if(s.fin){
    $('rat0').style.visibility=$('rat1').style.visibility='';
    for(const p of [0,1]){
      const el=$('rat'+p);el.className='rat back';el.style.removeProperty('--trim');el.innerHTML=back('Rat');
      el.style.opacity=s.finalWinner===p?'1':'.45';
    }
    resume();
    tone(440,s.finalWinner===0?880:165,.8);return;
  }
  if(s.god)await heavens();
  for(const p of [0,1])$('rat'+p).style.visibility='';
  await draw([0,1]);resume();
}
async function start(){
  lock();s=Rules.game();glimpse=false;
  for(const p of [0,1])$('rat'+p).removeAttribute('style');
  render();
  const cards=[...document.querySelectorAll('.rat,.spell')];
  await Promise.all(cards.map((el,i)=>move(el,[{transform:'translateY(-14%) rotate(-4deg) scale(.88)',opacity:0},{transform:'none',opacity:1}],360,i*60)));
  resume();
}
$('rat0').onclick=e=>{
  const b=e.target.closest('button');
  if(locked||!b||b.disabled||s.phase!=='choose')return;
  s.selected=Number(b.dataset.stat);tone(345,395,.09);render();
  $('rat0').querySelector('[data-stat="'+s.selected+'"]').focus({preventScroll:true});
};
$('hand0').onclick=async e=>{
  const k=e.target.closest('button')?.dataset.spell;
  if(locked||!Rules.can(s,0,k))return;
  await spell(0,k);resume();
};
$('play').onclick=()=>{if(!locked)s.fin?start():confirmStat()};
function showModal(html){
  $('inside').innerHTML=html;panel.showModal();pauseAnimations();
}
panel.onclose=resumeAnimations;
$('close').onclick=()=>panel.close();
$('restart').onclick=()=>{
  if(locked)return;
  showModal('<h2>Start a new match?</h2><p>The current deal will be lost.</p><button id="yes" class="primary">Deal again</button>');
  $('yes').onclick=()=>{panel.close();start()};
};
$('help').onclick=()=>showModal(`<h2>How to play</h2>
  <p>Win all 32 rats. You start with 16 each. Pick one of your top rat’s six STATS and press <strong>Play STAT</strong>. You can change your choice until then.</p>
  <p>The highest value wins unless the round says lowest. The winner takes the stake and the pot, then chooses next. A draw puts both stakes into the pot and keeps the same leader. If one deck runs out on a draw, the other takes the pot. If both run out, the match is drawn.</p>
  <h3>Rat Magic</h3><p>Three spells each, one use per card and at most one spell each per round. Tap a lit spell to cast it immediately. The bar shows time left to react.</p>
  <ul>${Object.values(spells).map(([name,effect,when])=>`<li><strong>${name}</strong> · ${effect} ${when}.</li>`).join('')}</ul>
  <p>Escape only protects the active rat. Extra stakes can still be lost. Royal Challenge overrides the lead for the next round.</p>
  <h3>Divine Intervention</h3>
  <p>After every five rounds a Rat God intervenes for one round. Lunaris favours the lowest STAT. Thanek doubles the stakes if possible. Verminus chooses the STAT automatically, overriding the leader. Sabotage and Foresight cannot change a divine choice.</p>
  <p><a href="Gallery.html" target="_blank" rel="noopener">View all 32 rats ↗</a></p>
  <p>Rat Trumps Plus · Solo v0.6</p>`);
requestAnimationFrame(frame);soundIcon();installArt();start();
