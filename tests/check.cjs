// Run from the extracted game with Node.js. No downloaded packages required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const load=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let seed=706;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const math=Object.create(Math);math.random=rnd;
const {RATS,Rules:R}=vm.runInNewContext(load('pack.js')+'\n'+load('rules.js')+'\n;({RATS,Rules})',{Math:math});
assert.equal(RATS.length,32);
assert.equal(new Set(RATS.map(c=>c.id)).size,32);
const originals=JSON.parse(load('characters.json'));
RATS.forEach((c,i)=>{
  for (const [k,v] of Object.entries(originals[i]))assert.equal(c[k],v);
  assert.equal(c.stats.length,6);
  assert(c.stats.every(n=>Number.isInteger(n)&&n>=1&&n<=100));
  assert(fs.existsSync(path.join(__dirname,'..',c.file)));
});
const val=n=>n===69?84:n;
let decisions=0,comparisons=0,highWins=0,bonus=0;
for(const a of RATS)for(const b of RATS)if(a!==b){
  let j=a.stats.indexOf(Math.max(...a.stats));highWins+=Number(val(a.stats[j])>val(b.stats[j]));
  for(const low of [false,true]){
    const s=R.game();s.decks=[[a],[b]];s.turn=1;s.low=low;
    s.hands[1]=['Foresight'];s.phase='thinking';R.cast(s,1,'Foresight');
    const margins=b.stats.map((x,i)=>(val(x)-val(a.stats[i]))*(low?-1:1));
    for(let i=-1;i<6;i++){
      s.blocked=i;
      const best=R.best(s);assert.notEqual(best,i);
      assert.equal(margins[best],Math.max(...margins.filter((x,j)=>j!==i)));decisions++;
    }
    s.blocked=-1;
    for(let i=0;i<6;i++){
      s.phase='reaction';s.selected=i;R.resolve(s);
      assert.equal(s.winner,margins[i]===0?null:margins[i]>0?1:0);
      if(s.outcome.base.includes(69))bonus++;
      comparisons++;
    }
  }
}
console.log({decisions,comparisons,bonus,highWins,outOf:992});
const magic=[{},{}],divine={},wins=[0,0,0],lengths=[];
function cast(s,p,k){
  if(!k)return;
  const old=s.decks[p][0],ids=s.decks[p].map(c=>c.id);
  const oldPick=s.selected;
  R.cast(s,p,k);
  assert(!s.hands[p].includes(k)&&s.used[p]);
  for(const other of s.hands[p])assert(!R.can(s,p,other));
  if(k==='Reinforcements'){assert.equal(s.decks[p].at(-1),old);assert.equal(s.decks[p][0].id,ids[1]);}
  if(k==='Sabotage'){assert.equal(s.blocked,oldPick);assert.equal(s.selected,-1)}
  if(k==='Escape')assert.equal(s.escape,p);
  if(k==='RoyalChallenge')assert.equal(s.royal,p);
  if(k==='BloodMoon')assert(s.low);
  if(k==='DoubleDown')assert(s.double);
  magic[p][k]=(magic[p][k]||0)+1;
}
function maybe(s){const options=s.hands[0].filter(k=>R.can(s,0,k));if(options.length&&rnd()<.32)cast(s,0,options[0])}
const rounds=Number(process.argv[2]||1000);
for(let match=0;match<rounds;match++){
  const s=R.game();
  assert(s.decks.every(d=>d.length===16)&&s.hands.every(h=>h.length===3));
  assert.equal(new Set(s.hands.flat()).size,6);
  while(!s.fin){
    assert(s.round<20000,'exceptionally long match');
    const prior=s.turn;
    assert.equal(!!s.god,s.round>1&&(s.round-1)%5===0);
    if(s.god)divine[s.god]=(divine[s.god]||0)+1;
    if(s.god==='Thanek')assert.equal(s.double,s.decks.every(d=>d.length>1));
    if(s.god==='Lunaris')assert(s.low);
    if(s.forced>=0){
      assert.equal(s.selected,s.forced);assert.equal(s.god,'Verminus');
      maybe(s);cast(s,1,R.aiSpell(s));s.phase='reaction';
    }else{
      do{
        maybe(s);
        if(s.turn===1){cast(s,1,R.aiSpell(s));s.selected=R.best(s)}
        else{
          let scores=s.decks[0][0].stats.map((n,i)=>i===s.blocked?-9999:val(n)*(s.low?-1:1));
          s.selected=scores.indexOf(Math.max(...scores));maybe(s);
          if(s.selected<0)continue;
        }
        s.phase='reaction';cast(s,1,R.aiSpell(s));if(s.turn===1)maybe(s);
      }while(s.phase!=='reaction');
    }
    R.resolve(s);cast(s,1,R.aiSpell(s));maybe(s);
    const {winner:w,escape,royal,double,round}=s;
    const count=s.decks.map(d=>d.length),pot=s.pot.length,n=double?2:1,top=s.decks.map(d=>d[0]);
    const lead=royal>=0?royal:w===null?prior:w;
    R.collect(s);
    const cards=[...s.decks.flat(),...s.pot];
    assert.equal(cards.length,32);assert.equal(new Set(cards).size,32);
    assert.equal(s.turn,lead);
    if(escape>=0)assert(s.decks[escape].includes(top[escape]));
    if(w!==null){
      assert.equal(s.decks[w].length,count[w]+n+pot-Number(escape>=0));
      assert.equal(s.pot.length,0);
    }else if(!s.fin)assert.equal(s.pot.length,pot+2*n);
    if(s.fin){assert(s.finalWinner===-1?s.pot.length===32:s.decks[s.finalWinner].length===32)}
    else assert.equal(s.round,round+1);
  }
  wins[s.finalWinner+1]++;lengths.push(s.round);
}
for(const m of magic)assert.equal(Object.keys(m).length,7);
assert.equal(Object.keys(divine).length,3);
lengths.sort((a,b)=>a-b);
console.log({matches:lengths.length,wins,magic,divine,total:lengths.reduce((x,y)=>x+y,0),median:lengths[Math.floor(lengths.length/2)],max:lengths.at(-1)});
// Final cards and draw-pot edge cases.
function fixture(a,b,w,double=false){
  const s=R.game();s.decks=[RATS.slice(0,a),RATS.slice(a,a+b)];s.pot=RATS.slice(a+b);
  s.phase='result';s.double=double;s.winner=w;s.hands=[['Escape','RoyalChallenge'],['Escape','RoyalChallenge']];return s;
}
for(const stake of [1,2]){
  for(const p of [0,1]){
    let s=fixture(p?32-stake:stake,p?stake:32-stake,null,stake===2);
    R.collect(s);assert(s.fin&&s.finalWinner===1-p&&s.decks[1-p].length===32);
    s=fixture(p?32-stake:stake,p?stake:32-stake,1-p,stake===2);
    assert(!R.can(s,p,'RoyalChallenge'));R.cast(s,p,'Escape');R.collect(s);
    assert(!s.fin&&s.decks[p].length===1&&s.decks[1-p].length===31&&s.turn===1-p);
    s=fixture(3,3,1-p,stake===2);R.cast(s,p,'RoyalChallenge');R.collect(s);
    assert(s.turn===p&&s.decks[p].length===3-stake);
    s=fixture(10,10,null,stake===2);s.turn=p;R.collect(s);assert.equal(s.turn,p);
    assert.equal(s.pot.length,12+2*stake);s.phase='result';s.winner=1-p;R.collect(s);
    assert.equal(s.pot.length,0);assert.equal(s.decks[1-p].length,32-(10-stake-1));
  }
  const s=fixture(stake,stake,null,stake===2);R.collect(s);
  assert(s.fin&&s.finalWinner===-1&&s.pot.length===32);
}
console.log('Final-card ties, Escape, Royal Challenge, pot transfer and double stakes passed.');
