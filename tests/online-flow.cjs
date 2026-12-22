// Two independent controller instances against an isolated mock network server.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let errors=[];
function client(url,storage=new Map(),session=new Map()){
  const ids={},intervals=new Set();let timerId=0;
  class Element{
    constructor(){this.style={setProperty(){},removeProperty(){}};this.classList={add(){},remove(){}};this.dataset={};this.children=[];this.hidden=false;this.open=false;this.disabled=false;this.textContent='';this.value='';}
    set innerHTML(html){
      this.html=html;
      this.children=Array.from(html.matchAll(/<(button|div)([^>]*)>/g))
        .filter(m=>m[1]==='button'||/class="spell(?: |")/.test(m[2]))
        .map(m=>{const e=new Element();e.disabled=m[2].includes('disabled');for(const f of ['stat','spell'])e.dataset[f]=m[2].match(new RegExp('data-'+f+'="([^"]+)"'))?.[1];return e});
    }
    get innerHTML(){return this.html||''}
    get firstElementChild(){return new Element()}
    querySelector(sel){return sel==='#endAgain'?ids.endAgain:sel==='#endMenu'?ids.endMenu:new Element()}
    querySelectorAll(){return [new Element()]}
    decode(){return Promise.resolve()}
    getBoundingClientRect(){return {width:160,height:250,x:0,y:0,left:0,top:0}}
    removeAttribute(){} setAttribute(){} focus(){} closest(){return this}
    appendChild(){} remove(){}
    animate(){return {finished:Promise.resolve(),pause(){},cancel(){}}}
    getAnimations(){return []}
    showModal(){this.open=true}
    close(){this.open=false;this.onclose?.()}
  }
  for(const m of read('index.html').matchAll(/<[^<>]+\bid="([^"]+)"[^<>]*>/g)){ids[m[1]]=new Element();ids[m[1]].hidden=/\bhidden\b/.test(m[0])}
  ids.endAgain=new Element();ids.endMenu=new Element();
  const document={hidden:false,body:new Element(),documentElement:new Element(),addEventListener(){},getElementById(id){assert(ids[id],id);return ids[id]},createElement(){return new Element()},getAnimations(){return []},querySelectorAll(){return []}};
  const location={href:url,replace(v){this.href=String(v)}};
  const store=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
  const ctx=vm.createContext({document,Image:Element,innerWidth:1920,innerHeight:1080,URL,location,history:{replaceState(){}},navigator:{clipboard:{writeText:async()=>{}}},
    console:{error:(...a)=>errors.push(a.map(String).join(' ')),log:console.log},localStorage:store(storage),sessionStorage:store(session),fetch,AbortController,
    requestAnimationFrame:()=>++timerId,cancelAnimationFrame(){},performance:{now:()=>Date.now()},matchMedia:()=>({matches:false}),
    setInterval:(f)=>{const i=setInterval(f,80);intervals.add(i);return i},clearInterval,clearTimeout,setTimeout});
  const run=code=>vm.runInContext(code,ctx);
  for(const name of ['pack.js','rules.js','language.js','music.js','collection.js','game.js','collection-ui.js','online.js'])run(read(name));
  return {run,ids,session,storage,close(){for(const i of intervals)clearInterval(i)},cast(k){const b=ids.hand0.children.find(e=>e.dataset.spell===k);assert(b&&!b.disabled,k);ids.hand0.onclick({target:b})},
    select(i){const b=ids.rat0.children.find(e=>e.dataset.stat===String(i));assert(b&&!b.disabled);ids.rat0.onclick({target:b})}};
}
async function wait(f,label,ms=20000){const end=Date.now()+ms;while(Date.now()<end){if(f())return;await delay(60)}throw Error('timed out: '+label)}
(async()=>{
 const proc=spawn(process.execPath,[path.join(__dirname,'mock-server.cjs')]);let A,B,C;
 try{
  const port=await new Promise((resolve,reject)=>{proc.stdout.once('data',d=>resolve(d.toString().trim()));proc.once('error',reject)});
  const url='http://127.0.0.1:'+port+'/';
  A=client(url);B=client(url);
  await Promise.all([A.run('Online.open()'),B.run('Online.open()')]);
  A.ids.onlineTrack.onclick();assert.equal(A.run('Music.index'),1);assert.equal(B.run('Music.index'),0);
  A.ids.createRoom.onclick();await wait(()=>A.ids.roomDisplay.textContent==='ABC234','create');
  B.ids.onlineLanguage.onclick();assert.equal(B.ids.playerName.textContent,'Вы');B.ids.roomCode.value='ABC234';B.ids.joinRoom.onclick();
  await wait(()=>!A.ids.onlineReady.disabled&&!B.ids.onlineReady.disabled,'join');
  A.ids.onlineReady.onclick();B.ids.onlineReady.onclick();
  await wait(()=>[A,B].every(c=>c.run('s&&!locked&&onlineMode')),'deal');
  assert.equal(A.run('s.decks[0][0].name'),'Crumb');assert(B.run('s.decks[1].every(c=>c===null)'));
  assert(A.run('s.decks[1].every(c=>c===null)'));assert(A.run('s.hands[1].every(k=>k===true)'));
  const unchanged=A.run('JSON.stringify(s)');A.ids.gameTrack.onclick();assert.equal(A.run('JSON.stringify(s)'),unchanged);
  B.ids.gameTrack.onclick();assert.equal(A.run('Music.index'),2);assert.equal(B.run('Music.index'),1);
  assert(B.ids.gameTrack.innerHTML.includes('Крысиная таверна'));
  A.cast('Foresight');await wait(()=>[A,B].every(c=>c.run("s.casts.some(c=>c.k==='Foresight')&&!locked")),'foresight');
  assert(A.run('s.decks[1][0]===null'));
  B.cast('Pickpocket');await wait(()=>[A,B].every(c=>c.run("s.casts.some(c=>c.k==='Pickpocket')&&!locked")),'pickpocket');
  assert.equal(A.run('s.decks[0].length'),15);assert.equal(B.run('s.decks[0].length'),17);
  A.select(0);await wait(()=>!A.ids.play.disabled,'choose enabled');A.ids.play.onclick();
  await wait(()=>[A,B].every(c=>c.run('s.round>=2&&!locked')),'reveal and collect');
  assert.equal(A.run('s.decks[0].length'),B.run('s.decks[1].length'));assert.equal(A.run('s.decks[1].length'),B.run('s.decks[0].length'));
  assert.equal(A.run('s.decks[0].length+s.decks[1].length+s.pot.length'),32);
  // The other seat can lead, and a double-stake transfer must be mirrored.
  const leader=A.run('s.turn===0')?A:B;
  leader.select(1);await wait(()=>!leader.ids.play.disabled,'second choice enabled');leader.ids.play.onclick();
  await wait(()=>[A,B].every(c=>c.run("s.phase==='reaction'&&!locked")),'second reaction');
  A.cast('DoubleDown');await wait(()=>[A,B].every(c=>c.run('s.double&&!locked')),'double stakes');
  await wait(()=>[A,B].every(c=>c.run('s.round>=3&&!locked')),'double settlement');
  assert.equal(A.run('s.last.plan.stake'),2);assert.equal(B.run('s.last.plan.stake'),2);
  assert.equal(A.run('s.decks[0].length'),B.run('s.decks[1].length'));
  // Test the actual ending overlay, rematch readiness and freshly dealt room.
  await fetch(url+'fixture-ending',{method:'POST'});
  await wait(()=>[A,B].every(c=>c.run('s.fin')&&!c.ids.endAgain.disabled),'ending');
  assert.equal(A.run('s.finalWinner'),0);assert.equal(B.run('s.finalWinner'),1);
  await wait(()=>A.run('RatCollection.state().packs===4')&&B.run('RatCollection.state().packs===3'),'both match rewards');
  const oldMatch=A.run('s.matchId');
  assert.equal(B.run('s.matchId'),oldMatch);
  // Duplicate claim after reconnect cannot issue another pack.
  await B.run("RatCollection.claim('online:'+s.matchId,s.finalWinner)");
  assert.equal(B.run('RatCollection.state().packs'),3);
  B.close();B=client(url,B.storage,B.session);
  await wait(()=>B.run('s?.fin')&&B.ids.endAgain.onclick,'finished reconnect');
  assert.equal(B.run('RatCollection.state().packs'),3);
  A.ids.endAgain.onclick();B.ids.endAgain.onclick();
  await wait(()=>[A,B].every(c=>c.run('s.round===1&&!s.fin&&!locked')),'rematch');
  assert.notEqual(A.run('s.matchId'),oldMatch);assert.equal(A.run('RatCollection.state().packs'),4);
  B.close();C=client(url,B.storage,B.session);
  await wait(()=>C.run('s&&s.round===1&&!locked'),'session recovery');
  assert.equal(C.ids.playerName.textContent,'Вы');assert.equal(C.run('Music.index'),1);
  C.ids.home.onclick();C.ids.yes.onclick();await wait(()=>A.ids.onlineNotice.textContent.includes('left'),'peer leave');
  assert.deepEqual(errors,[]);
  console.log('PASS: independent EN/RU controllers, lobby, hidden cards, both magic casts, reveal, settlement, reconnect and departure.');
 }finally{for(const c of [A,B,C])c?.close();proc.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
