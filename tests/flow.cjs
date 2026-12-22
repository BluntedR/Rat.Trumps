// Test the real game controller with a clock and lightweight stand-ins for browser elements.
// This covers the event flow. It does not render CSS, play audio or measure frame rate.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const ids={},durations=[],scenes=[],urls=new Set();
let cb,time=0;
class Element{
  constructor(){
    this.style={setProperty(){},removeProperty(){}};
    this.classList={add(){}};
    this.dataset={};this.children=[];this.hidden=false;this.open=false;
  }
  set innerHTML(html){
    this.html=html;
    if(this===ids.scene&&html)scenes.push(html);
    for(const m of html.matchAll(/src="([^"]+)"/g))urls.add(m[1]);
    this.children=Array.from(html.matchAll(/<button([^>]*)>/g),m=>{
      let e=new Element();e.disabled=m[1].includes('disabled');
      for(const field of ['stat','spell'])e.dataset[field]=m[1].match(new RegExp('data-'+field+'="([^"]+)"'))?.[1];
      return e;
    });
  }
  get firstElementChild(){return new Element()}
  get innerHTML(){return this.html}
  querySelector(){return new Element()}
  querySelectorAll(){return [new Element()]}
  decode(){return Promise.resolve()}
  getBoundingClientRect(){return {width:160,height:250,x:0,y:0,left:0,top:0}}
  removeAttribute(){} setAttribute(){} focus(){} closest(){return this}
  animate(frames,options){durations.push(options.duration);return {finished:Promise.resolve(),pause(){}}}
  getAnimations(){return []}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose?.()}
}
for(const m of read('index.html').matchAll(/id="([^"]+)"/g))ids[m[1]]=new Element();
ids.yes=new Element();
const document={hidden:false,body:new Element(),addEventListener(){},getElementById(id){assert(ids[id],id);return ids[id]},
  getAnimations(){return []},querySelectorAll(){return []}};
let seed=448;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env=vm.createContext({document,Image:Element,innerWidth:1920,innerHeight:1080,Math:math,
  requestAnimationFrame:f=>cb=f,performance:{now:()=>time},matchMedia:()=>({matches:false})});
const run=code=>vm.runInContext(code,env);
for(const name of ['pack.js','rules.js','game.js'])run(read(name));
const flush=()=>new Promise(r=>setImmediate(r));
async function advance(ms=3100){for(let i=0;i<ms;i+=100)cb(time+=100);await flush()}
function select(i){const target=ids.rat0.children[i];assert(!target.disabled);ids.rat0.onclick({target})}
async function cast(k){
  const target=ids.hand0.children.find(e=>e.dataset.spell===k);assert(target&&!target.disabled,k);
  await ids.hand0.onclick({target});await flush();
}
(async()=>{
  await flush();const R=run('Rules');
  for(const name of Object.keys(R.spells)){
    run("s=Rules.game();s.hands=[['"+name+"',null,null],[null,null,null]];resume()");
    const st=run('s');
    if(name==='DoubleDown')select(3);
    if(name==='Escape'||name==='RoyalChallenge'){
      st.selected=0;st.phase='result';st.outcome={base:[1,2],values:[1,2]};st.winner=1;run('resume()');
    }
    if(name==='Sabotage'){st.turn=1;st.phase='reaction';st.selected=2;run('resume()')}
    await cast(name);
    assert(st.used[0]);assert(scenes.at(-1).includes(R.spells[name][0]));
    if(name==='Foresight'){assert(durations.includes(2000));assert(ids.rat1.innerHTML.includes('backs/Rat.webp'))}
    if(name==='Sabotage'){await advance(1600);assert(st.selected!==2&&st.phase==='reaction')}
  }
  run("s=Rules.game();s.hands=[[],[]];Rules.begin(s,'Verminus');resume()");
  const forced=run('s.forced');assert.equal(run('s.selected'),forced);assert(ids.play.hidden);
  assert(ids.rat0.children.every(el=>el.disabled));assert(ids.rat0.innerHTML.includes('chosen forced'));
  ids.help.onclick();await advance(4000);assert.equal(run('s.phase'),'forced');ids.close.onclick();
  await advance();assert.equal(run('s.phase'),'result');
  run("s=Rules.game();s.hands=[[],[]];s.decks=[[RATS[7]],[RATS[15]]];resume()");
  select(0);select(5);ids.play.onclick();await flush();
  assert(ids.status.textContent.includes('84'));assert(scenes.at(-1).includes('NOICE!'));
  await advance();assert(run('s.fin'));assert.equal(ids.play.textContent,'Play again');
  let done=0,steps=0,divine=0;
  while(done<25){
    ids.play.onclick();await flush();
    for(let i=0;i<10000&&!run('s.fin');i++){
      const st=run('s');assert(!run('locked'));
      const cards=[...st.decks.flat(),...st.pot];assert.equal(cards.length,32);assert.equal(new Set(cards).size,32);
      assert.equal(st.phase==='choose',!ids.play.hidden);
      if(st.phase==='choose'){
        const nums=st.decks[0][0].stats.map((n,j)=>j===st.blocked?-200:(st.low?-n:n));
        select(nums.indexOf(Math.max(...nums)));ids.play.onclick();await flush();
      }else{
        assert(run('!!task'));const last=st.round;
        await advance(st.phase==='thinking'?1500:3000);
        if(st.round!==last&&st.god){divine++;assert(scenes.at(-1).includes(st.god))}
      }
      steps++;
    }
    assert(run('s.fin'));done++;
  }
  for(const url of urls)assert(fs.existsSync(path.join(root,url)),url);
  assert(durations.includes(5000)&&durations.includes(3000));
  console.log({completeControllerMatches:done,steps,divine,pathsChecked:urls.size});
})().catch(err=>{console.error(err);process.exitCode=1});
