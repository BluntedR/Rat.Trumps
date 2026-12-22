// Tests the real controller, using simulated DOM, events and time. Not a visual browser test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const ids={},durations=[],scenes=[],sceneClasses=[],urls=new Set(),storage=new Map();let cb=null,time=0,holdDuration=null,held=null,rafId=0;
class Element{
  constructor(){
    this.style={setProperty(){},removeProperty(){}};this.classList={add(){},remove(){}};
    this.dataset={};this.children=[];this.hidden=false;this.open=false;this.disabled=false;
  }
  set innerHTML(html){
    this.html=html;
    if(this===ids.scene&&html){scenes.push(html);sceneClasses.push(this.className)}
    for(const m of html.matchAll(/src="([^"]+)"/g))urls.add(m[1]);
    this.children=Array.from(html.matchAll(/<(button|div)([^>]*)>/g))
      .filter(m=>m[1]==='button'||/class="spell(?: |")/.test(m[2]))
      .map(m=>{
        const e=new Element();e.disabled=m[2].includes('disabled');
        for(const field of ['stat','spell'])e.dataset[field]=m[2].match(new RegExp('data-'+field+'="([^"]+)"'))?.[1];
        return e;
      });
  }
  get innerHTML(){return this.html||''}
  get firstElementChild(){return new Element()}
  querySelector(sel){return sel==='#endAgain'?ids.endAgain:sel==='#endMenu'?ids.endMenu:new Element()}
  querySelectorAll(){return [new Element()]}
  decode(){return Promise.resolve()}
  getBoundingClientRect(){return {width:160,height:250,x:0,y:0,left:0,top:0}}
  removeAttribute(){} setAttribute(){} focus(){} closest(){return this}
  appendChild(){} remove(){}
  animate(frames,options){
    durations.push(options.duration);
    const finished=options.duration===holdDuration?new Promise(resolve=>{held=resolve;holdDuration=null}):Promise.resolve();
    return {finished,pause(){}}
  }
  getAnimations(){return []}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose?.()}
}
for(const m of read('index.html').matchAll(/<[^<>]+\bid="([^"]+)"[^<>]*>/g)){
  ids[m[1]]=new Element();ids[m[1]].hidden=/\bhidden\b/.test(m[0]);
}
ids.endAgain=new Element();ids.endMenu=new Element();
const document={hidden:false,body:new Element(),documentElement:new Element(),addEventListener(){},
  getElementById(id){assert(ids[id],id);return ids[id]},createElement(){return new Element()},
  getAnimations(){return []},querySelectorAll(){return []}};
let seed=448;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env=vm.createContext({document,Image:Element,innerWidth:1920,innerHeight:1080,Math:math,
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  requestAnimationFrame:f=>{cb=f;return ++rafId},cancelAnimationFrame:()=>{cb=null},performance:{now:()=>time},matchMedia:()=>({matches:false})});
const run=code=>vm.runInContext(code,env);
for(const name of ['pack.js','rules.js','language.js','music.js','collection.js','game.js','collection-ui.js'])run(read(name));
const flush=()=>new Promise(r=>setImmediate(r));
async function advance(ms){for(let i=0;i<ms;i+=100){time+=100;if(cb)cb(time)}await flush()}
function select(i){const target=ids.rat0.children.find(e=>e.dataset.stat===String(i));assert(target&&!target.disabled);ids.rat0.onclick({target})}
async function cast(k){
  const target=ids.hand0.children.find(e=>e.dataset.spell===k);assert(target&&!target.disabled,k);
  await ids.hand0.onclick({target});await flush();
}
function fixture(hands){
  run('s=Rules.game();s.hands='+JSON.stringify(hands)+';resume()');
}
const empty=[null,null,null];
(async()=>{
  await flush();const R=run('Rules');
  // A fresh load must be nothing but the landing screen: no deck, random deal,
  // opponent action, game clock, magic scene or automatic match.
  assert(run('onMenu'));assert.equal(run('s'),null);assert.equal(run('task'),null);
  assert.equal(run('frameId'),null);assert.equal(cb,null);assert(ids.gameScreen.hidden);assert(!ids.landing.hidden);
  assert.equal(scenes.length,0);const initialSeed=seed;
  await advance(30000);assert.equal(seed,initialSeed);assert.equal(scenes.length,0);
  assert.equal(ids.landingPlay.textContent,'Play Solo');
  assert(ids.landingTrack.innerHTML.includes('Enchanted Kingdom'));
  ids.landingTrack.onclick();assert(ids.gameTrack.innerHTML.includes('The Rat Tavern'));
  assert.equal(run('s'),null);assert.equal(seed,initialSeed);
  assert.equal(ids.landingGallery.href,'Gallery.html?lang=en');
  ids.landingRules.onclick();assert(ids.modal.open);assert(ids.inside.innerHTML.includes('How to play'));
  assert(ids.yes.hidden);assert.equal(ids.close.textContent,'Back');
  await advance(30000);assert.equal(run('s'),null);assert.equal(seed,initialSeed);assert.equal(scenes.length,0);
  ids.close.onclick();ids.landingLanguage.onclick();assert.equal(ids.landingPlay.textContent,'Одиночная игра');
  assert.equal(ids.landingGallery.href,'Gallery.html?lang=ru');assert.equal(ids.language.textContent,'EN');
  ids.landingRules.onclick();assert(ids.inside.innerHTML.includes('Как играть'));assert.equal(ids.close.textContent,'Назад');ids.close.onclick();
  run('effectsGain={gain:{value:Music.effects}};setEffectVolume(.43);Music.setVolume(.27)');
  assert(ids.gameTrack.innerHTML.includes('Крысиная таверна'));
  ids.landingSound.onclick();assert(run('muted&&Music.muted'));assert.equal(run('effectsGain.gain.value'),0);
  assert.equal(run('Music.volume'),.27);assert.equal(run('Music.effects'),.43);
  run('setEffectVolume(.52)');assert.equal(run('effectsGain.gain.value'),0);
  ids.landingSound.onclick();assert(!run('muted||Music.muted'));assert.equal(run('effectsGain.gain.value'),.52);
  assert.equal(run('Music.volume'),.27);assert.equal(run('Music.effects'),.52);
  ids.landingLanguage.onclick();assert.equal(storage.get('rat-trumps-language'),'en');
  // Pack UI is entirely independent of the match, with five hidden cards, EN/RU and an album.
  ids.landingCollection.onclick();assert(!ids.collectionScreen.hidden&&ids.landing.hidden);
  assert.equal(ids.collectionPacks.textContent,2);assert.equal(run('s'),null);assert.equal(seed,initialSeed);
  await ids.openPack.onclick();assert(!ids.packOpening.hidden);assert.equal((ids.packCards.innerHTML.match(/data-reveal=/g)||[]).length,5);
  assert(!ids.packCards.innerHTML.includes('art/rats/'));assert(ids.albumTab.disabled);
  ids.packCards.onclick({target:{closest:()=>({dataset:{reveal:'0'}})}});await flush();
  assert.equal((ids.packCards.innerHTML.match(/data-reveal=/g)||[]).length,4);
  assert.equal((ids.packCards.innerHTML.match(/data-rat=/g)||[]).length,1);
  ids.collectionLanguage.onclick();assert(ids.packCards.innerHTML.includes('Открыть'));
  ids.collectionLanguage.onclick();await ids.revealAll.onclick();assert(!ids.finishPack.hidden);
  assert.equal((ids.packCards.innerHTML.match(/data-rat=/g)||[]).length,5);await ids.finishPack.onclick();
  assert(!ids.albumTab.disabled);ids.albumTab.onclick();assert.equal((ids.albumGrid.innerHTML.match(/data-rat=/g)||[]).length,32);
  ids.albumGrid.onclick({target:{closest:()=>({dataset:{rat:'032'}})}});assert(ids.modal.open);assert(ids.inside.innerHTML.includes('art/rats/032.webp'));ids.close.onclick();
  ids.collectionBack.onclick();assert(ids.collectionScreen.hidden&&!ids.landing.hidden);assert.equal(run('s'),null);assert.equal(seed,initialSeed);
  // Explicit play is the only entry from the landing; cancelling a return
  // preserves the actual match. Confirming discards it and stops the clock.
  ids.landingPlay.onclick();await flush();
  assert(!run('onMenu'));assert(run('s'));assert(ids.landing.hidden);assert(!ids.gameScreen.hidden);assert(cb);
  const before=run('JSON.stringify(s)'),clock=run('remaining');
  ids.gameTrack.onclick();assert.equal(run('JSON.stringify(s)'),before);assert.equal(run('remaining'),clock);
  assert.equal(run('Music.index'),2);assert(!ids.modal.open);
  const old=run('s');ids.home.onclick();assert(ids.modal.open);assert.equal(ids.yes.textContent,'Leave match');
  ids.close.onclick();assert.equal(run('s'),old);assert(!run('onMenu'));
  ids.home.onclick();ids.yes.onclick();await flush();
  assert(run('onMenu'));assert.equal(run('s'),null);assert.equal(cb,null);assert(ids.gameScreen.hidden);assert(!ids.landing.hidden);
  const afterHome=seed;await advance(15000);assert.equal(seed,afterHome);
  ids.landingPlay.onclick();await flush();assert(!run('onMenu'));assert.notEqual(run('s'),old);
  for(const name of Object.keys(R.spells)){
    fixture([[name,null,null],empty]);
    const st=run('s');
    if(name==='DoubleDown')select(3);
    if(name==='RoyalChallenge'){
      st.selected=0;st.phase='result';st.outcome={base:[1,2],values:[1,2]};st.winner=1;run('resume()');
    }
    if(name==='Sabotage'){st.turn=1;st.phase='reaction';st.selected=2;run('resume()')}
    const before=durations.length,sceneBefore=scenes.length;
    await cast(name);
    assert(st.used[0]);assert(scenes.slice(sceneBefore).some(html=>html.includes(R.spells[name][0])));
    assert(durations.slice(before).includes(2400),'Spell must stop for 2.4 seconds');
    assert(!durations.slice(before).includes(4000),'Magic should no longer wait for four seconds');
    if(name==='Pickpocket'){
      const stolen=st.decks[0].at(-1),html=scenes.at(-1);
      assert(html.includes('You stole a rat')&&html.includes(stolen.file)&&html.includes(stolen.name));
      assert(html.includes(stolen.rarity)&&html.includes('№ '+stolen.id));
      for(const n of stolen.stats)assert(html.includes('>'+n+'</b>'));
      assert(durations.slice(before).includes(3000));
      assert.equal(ids.deck0.textContent,'17 rats');assert.equal(ids.deck1.textContent,'15 rats');
    }
    assert(ids.hand0.innerHTML.includes('0/3'));
    if(name==='Foresight'){assert(durations.includes(2000));assert(ids.rat1.innerHTML.includes('backs/Rat.webp'))}
    if(name==='Sabotage'){await advance(5100);assert(st.selected!==2&&st.phase==='reaction')}
  }
  fixture([['DoubleDown',null,null],empty]);select(3);await cast('DoubleDown');
  assert(ids.rat0.innerHTML.includes('×2'));assert(ids.rat1.innerHTML.includes('×2'));
  // During the real three-second hold the transfer is locked and the deck labels still show old counts.
  fixture([['Pickpocket',null,null],empty]);run("s.turn=1;s.phase='thinking';resume()");
  await advance(900);const stealTime=run('remaining');holdDuration=3000;
  const pending=cast('Pickpocket');await flush();assert(held);
  assert(run('locked'));assert(!run('task'));assert.equal(ids.deck0.textContent,'16 rats');
  assert.equal(run('s.decks[0].length'),17);assert.equal(run('s.decks[1].length'),15);
  await advance(5000);assert.equal(run('remaining'),stealTime);
  held();held=null;await pending;assert.equal(run('remaining'),stealTime);
  assert.equal(ids.deck0.textContent,'17 rats');assert.equal(ids.deck1.textContent,'15 rats');
  // Rival theft also shows the real stolen rat, using Russian labels and original Attributes.
  fixture([empty,['Pickpocket',null,null]]);ids.language.onclick();
  const prior=durations.length;await run("spell(1,'Pickpocket')");run('resume()');
  const stolen=run('s.decks[1].at(-1)'),russian=scenes.at(-1);
  assert(russian.includes('Соперник украл крысу')&&russian.includes(stolen.name_ru)&&russian.includes(stolen.rarity_ru));
  assert(russian.includes(stolen.file));assert(durations.slice(prior).includes(2400)&&durations.slice(prior).includes(3000));
  assert.equal(ids.deck0.textContent,'15 крыс');assert.equal(ids.deck1.textContent,'17 крыс');
  ids.language.onclick();
  // Each god triggers its own theme class, while retaining the same shared artwork paths.
  for(const god of R.gods){
    fixture([empty,empty]);run("Rules.begin(s,'"+god+"')");
    const first=scenes.length;await run('heavens()');run('resume()');
    assert.equal(sceneClasses[first],'heaven heaven-'+god.toLowerCase());
    assert(scenes[first].includes('art/gods/'+god+'.webp')&&scenes[first].includes('heaven-atmosphere'));
    assert(scenes[first].includes('art/heavens/Sky.webp'));
  }
  const css=read('style.css');
  assert(css.includes('animation:shine 4s'));
  assert(css.includes('animation:epicGlow')&&css.includes('@keyframes epicGlow'));
  for(const god of R.gods)assert(css.includes('#scene.heaven-'+god.toLowerCase()));
  // An ordinary reaction window is preserved through a spell and through Rules.
  fixture([['DoubleDown',null,null],empty]);select(2);ids.play.onclick();await flush();
  assert.equal(run('s.phase'),'reaction');await advance(1800);const left=run('remaining');
  await cast('DoubleDown');assert.equal(run('remaining'),left);
  ids.help.onclick();await advance(12000);assert.equal(run('remaining'),left);ids.close.onclick();
  await advance(left+100);assert.equal(run('s.phase'),'result');
  // Force a divine selection and confirm no attribute row is clickable.
  fixture([empty,empty]);run("Rules.begin(s,'Verminus');resume()");
  const forced=run('s.forced');assert.equal(run('s.selected'),forced);assert(ids.play.hidden);
  assert(ids.rat0.children.every(el=>el.disabled));assert(ids.rat0.innerHTML.includes('chosen forced'));
  await advance(6100);assert.equal(run('s.phase'),'reaction');
  await advance(7100);assert.equal(run('s.phase'),'result');
  // Natural 69 beats 100 even under lowest-wins; 30 cards wait in the pot.
  fixture([empty,empty]);
  run("s.decks=[[RATS[7]],[RATS[30]]];s.pot=RATS.filter(x=>x!==RATS[7]&&x!==RATS[30]);s.low=true;resume()");
  select(0);select(5);ids.play.onclick();await flush();await advance(7100);
  assert(ids.status.textContent.includes('138'));assert(scenes.at(-1).includes('69 + 69 = 138'));
  assert.equal(run('s.winner'),0);
  await advance(2300);assert(run('s.fin'));assert.equal(ids.play.textContent,'Play again');assert(scenes.at(-1).includes('Victory!'));
  assert.equal(typeof ids.endAgain.onclick,'function');ids.endAgain.onclick();await flush();assert(!run('s.fin'));assert(ids.scene.hidden);
  // The actual end screen has a route to the main menu without dealing again.
  fixture([empty,empty]);
  run("s.decks=[[RATS[7]],[RATS[30]]];s.pot=RATS.filter(x=>x!==RATS[7]&&x!==RATS[30]);s.low=true;resume()");
  select(5);ids.play.onclick();await flush();await advance(7100);await advance(2300);
  assert(run('s.fin'));assert.equal(typeof ids.endMenu.onclick,'function');
  ids.endMenu.onclick();assert(run('onMenu'));assert.equal(run('s'),null);assert.equal(cb,null);
  ids.landingPlay.onclick();await flush();assert(!run('onMenu'));
  // Russian language switch: all static, dynamic and rules text is localised.
  fixture([['BloodMoon','DoubleDown','Pickpocket'],empty]);
  ids.language.onclick();assert.equal(storage.get('rat-trumps-language'),'ru');
  assert.equal(ids.play.textContent,'Сыграть параметр');assert(ids.rat0.innerHTML.includes('Сила'));
  assert(ids.hand0.innerHTML.includes('Кровавая луна'));assert.equal(ids.restart.textContent,'Новая игра');
  ids.help.onclick();assert(ids.inside.innerHTML.includes('Как играть'));assert(ids.inside.innerHTML.includes('Карманник'));ids.close.onclick();
  ids.restart.onclick();assert.equal(ids.close.textContent,'Отмена');assert.equal(ids.yes.textContent,'Новая раздача');ids.close.onclick();
  await cast('BloodMoon');assert(scenes.at(-1).includes('Кровавая луна'));
  ids.language.onclick();assert.equal(storage.get('rat-trumps-language'),'en');
  // Force repeated draws followed by a double-stakes capture.
  fixture([empty,empty]);
  run("s.phase='result';s.selected=0;s.outcome={base:[42,42],values:[42,42]};s.winner=null;resume()");
  await advance(2300);assert.equal(run('s.pot.length'),2);assert(ids.drawPile.innerHTML.includes('>2<'));
  run("s.phase='result';s.selected=0;s.outcome={base:[42,42],values:[42,42]};s.winner=null;resume()");
  await advance(2300);assert.equal(run('s.pot.length'),4);
  run("s.phase='result';s.selected=0;s.outcome={base:[80,30],values:[80,30]};s.winner=0;s.double=true;resume()");
  assert(ids.note.textContent.includes('8 cards'));await advance(2300);assert.equal(run('s.pot.length'),0);
  assert(ids.last.textContent.includes('+6'));assert.equal(run('s.decks[0].length'),20);
  // Whole matches with both players using magic, in both languages.
  let done=0,steps=0,divine=0,refills=0;
  const previousCollection=run('RatCollection.state()');let expectedPacks=previousCollection.packs;
  while(done<25){
    await run('start()');if(done%2!==Number(run('L.ru')))ids.language.onclick();
    for(let i=0;i<10000&&!run('s.fin');i++){
      const st=run('s');assert(!run('locked'));
      const cards=[...st.decks.flat(),...st.pot];assert.equal(cards.length,32);assert.equal(new Set(cards).size,32);
      assert.equal(st.phase==='choose',!ids.play.hidden);
      let available=st.hands[0].filter(k=>R.can(st,0,k));
      if(available.length)await cast(available[0]);
      const phase=st.phase;
      if(phase==='choose'){
        const nums=st.decks[0][0].stats.map((n,j)=>j===st.blocked?-200:n===69?138:(st.low?-n:n));
        select(nums.indexOf(Math.max(...nums)));
        if(R.can(st,0,'DoubleDown'))await cast('DoubleDown');
        ids.play.onclick();await flush();
      }else{
        assert(run('!!task'));const last=st.round,old=st.recharge.map(r=>r.chunks);
        await advance(run('remaining')+100);
        if(st.round!==last&&st.god){divine++;assert(scenes.slice(-6).some(html=>html.includes('art/gods/'+st.god+'.webp')))}
        for(let p=0;p<2;p++)if(old[p]===2&&st.recharge[p].chunks===3)refills++;
      }
      steps++;
    }
    assert(run('s.fin'));expectedPacks+=run('s.finalWinner')===0?2:1;done++;
    assert.equal(run('RatCollection.state().packs'),expectedPacks);
    assert.equal(run('RatCollection.state().completed'),previousCollection.completed+done);
  }
  for(const url of urls)assert(fs.existsSync(path.join(root,url)),url);
  assert(durations.includes(5000)&&durations.includes(4000)&&durations.includes(2400)&&durations.includes(3000)&&durations.includes(600)&&durations.includes(500));
  console.log({completeControllerMatches:done,steps,divine,refills,pathsChecked:urls.size});
})().catch(err=>{console.error(err);process.exitCode=1});
