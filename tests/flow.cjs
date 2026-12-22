// Tests the real controller, using simulated DOM, events and time. Not a visual browser test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const ids={},durations=[],scenes=[],urls=new Set(),storage=new Map();let cb,time=0;
class Element{
  constructor(){
    this.style={setProperty(){},removeProperty(){}};this.classList={add(){}};
    this.dataset={};this.children=[];this.hidden=false;this.open=false;this.disabled=false;
  }
  set innerHTML(html){
    this.html=html;
    if(this===ids.scene&&html)scenes.push(html);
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
  querySelector(sel){return sel==='#endAgain'?ids.endAgain:new Element()}
  querySelectorAll(){return [new Element()]}
  decode(){return Promise.resolve()}
  getBoundingClientRect(){return {width:160,height:250,x:0,y:0,left:0,top:0}}
  removeAttribute(){} setAttribute(){} focus(){} closest(){return this}
  appendChild(){} remove(){}
  animate(frames,options){durations.push(options.duration);return {finished:Promise.resolve(),pause(){}}}
  getAnimations(){return []}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose?.()}
}
for(const m of read('index.html').matchAll(/id="([^"]+)"/g))ids[m[1]]=new Element();
ids.endAgain=new Element();
const document={hidden:false,body:new Element(),documentElement:new Element(),addEventListener(){},
  getElementById(id){assert(ids[id],id);return ids[id]},createElement(){return new Element()},
  getAnimations(){return []},querySelectorAll(){return []}};
let seed=448;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env=vm.createContext({document,Image:Element,innerWidth:1920,innerHeight:1080,Math:math,
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  requestAnimationFrame:f=>cb=f,performance:{now:()=>time},matchMedia:()=>({matches:false})});
const run=code=>vm.runInContext(code,env);
for(const name of ['pack.js','rules.js','language.js','game.js'])run(read(name));
const flush=()=>new Promise(r=>setImmediate(r));
async function advance(ms){for(let i=0;i<ms;i+=100)cb(time+=100);await flush()}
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
  for(const name of Object.keys(R.spells)){
    fixture([[name,null,null],empty]);
    const st=run('s');
    if(name==='DoubleDown')select(3);
    if(name==='RoyalChallenge'){
      st.selected=0;st.phase='result';st.outcome={base:[1,2],values:[1,2]};st.winner=1;run('resume()');
    }
    if(name==='Sabotage'){st.turn=1;st.phase='reaction';st.selected=2;run('resume()')}
    const before=durations.length;
    await cast(name);
    assert(st.used[0]);assert(scenes.at(-1).includes(R.spells[name][0]));
    assert(durations.slice(before).includes(4000),'Spell must stop for four seconds');
    assert(ids.hand0.innerHTML.includes('0/3'));
    if(name==='Foresight'){assert(durations.includes(2000));assert(ids.rat1.innerHTML.includes('backs/Rat.webp'))}
    if(name==='Sabotage'){await advance(5100);assert(st.selected!==2&&st.phase==='reaction')}
  }
  fixture([['DoubleDown',null,null],empty]);select(3);await cast('DoubleDown');
  assert(ids.rat0.innerHTML.includes('×2'));assert(ids.rat1.innerHTML.includes('×2'));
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
        if(st.round!==last&&st.god){divine++;assert(scenes.slice(-3).some(html=>html.includes('art/gods/'+st.god+'.webp')))}
        for(let p=0;p<2;p++)if(old[p]===2&&st.recharge[p].chunks===3)refills++;
      }
      steps++;
    }
    assert(run('s.fin'));done++;
  }
  for(const url of urls)assert(fs.existsSync(path.join(root,url)),url);
  assert(durations.includes(5000)&&durations.includes(4000)&&durations.includes(600)&&durations.includes(500));
  console.log({completeControllerMatches:done,steps,divine,refills,pathsChecked:urls.size});
})().catch(err=>{console.error(err);process.exitCode=1});
