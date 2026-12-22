// Run from the extracted game with Node.js. No downloaded packages required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),load=f=>fs.readFileSync(path.join(root,f),'utf8');
let seed=707;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const math=Object.create(Math);math.random=rnd;
const {RATS,Rules:R}=vm.runInNewContext(load('pack.js')+'\n'+load('rules.js')+'\n;({RATS,Rules})',{Math:math});
const plain=x=>JSON.parse(JSON.stringify(x));
const caps={Common:75,Uncommon:85,Rare:92,Epic:97,Legendary:100};
assert.equal(RATS.length,32);assert.equal(new Set(RATS.map(c=>c.id)).size,32);
const originals=JSON.parse(load('characters.json')),snapshot=JSON.stringify(RATS);
RATS.forEach((c,i)=>{
  for(const [k,v] of Object.entries(originals[i]))assert.equal(c[k],v);
  assert.equal(c.stats.length,6);
  assert(c.stats.every(n=>Number.isInteger(n)&&n>=1&&n<=caps[c.rarity]));
  if(c.rarity==='Legendary')assert.equal(c.stats.filter(n=>n===100).length,1);
  assert(fs.existsSync(path.join(root,c.file)));
});
assert.equal(RATS[30].stats[0],100);assert.equal(RATS[31].stats[4],100);
const compare=(a,b,low)=>a===69&&b===69?0:a===69?1:b===69?-1:Math.sign((a-b)*(low?-1:1));
for(const low of [false,true])for(let a=1;a<=100;a++)for(let b=1;b<=100;b++)assert.equal(Math.sign(R.margin(a,b,low)),compare(a,b,low));
assert.equal(R.value(69),138);
let decisions=0,comparisons=0,bonus=0;
for(const a of RATS)for(const b of RATS)if(a!==b)for(const low of [false,true]){
  const s=R.game();s.decks=[[a],[b]];s.turn=1;s.low=low;
  s.hands[1]=['Foresight',null,null];s.phase='thinking';R.cast(s,1,'Foresight');
  const margins=b.stats.map((x,i)=>compare(x,a.stats[i],low));
  for(let i=-1;i<6;i++){
    s.blocked=i;const best=R.best(s);assert.notEqual(best,i);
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
console.log({decisions,comparisons,bonus,numberComparisons:20000});
function conserved(s){
  const cards=[...s.decks.flat(),...s.pot];
  assert.equal(cards.length,32);assert.equal(new Set(cards).size,32);
}
function fixture(a,b,w,double=false){
  const s=R.game();s.decks=[RATS.slice(0,a),RATS.slice(a,a+b)];s.pot=RATS.slice(a+b);
  s.phase='result';s.double=double;s.winner=w;s.hands=[['RoyalChallenge',null,null],['RoyalChallenge',null,null]];
  return s;
}
function settle(s){
  const plan=R.settlement(s),expected=plain(plan.counts),pot=plan.pot;
  assert.deepEqual(plain(R.collect(s)),plain(plan));conserved(s);
  assert.deepEqual(plain(s.decks.map(d=>d.length)),expected);assert.equal(s.pot.length,pot);
  if(s.fin)assert(s.finalWinner===-1?s.pot.length===32:s.decks[s.finalWinner].length===32);
  return plan;
}
// Final card, repeated draws, exact stake transfers, and royal challenge.
for(const stake of [1,2]){
  for(const p of [0,1]){
    let s=fixture(p?32-stake:stake,p?stake:32-stake,null,stake===2);
    settle(s);assert(s.fin&&s.finalWinner===1-p&&s.decks[1-p].length===32);
    s=fixture(p?32-stake:stake,p?stake:32-stake,1-p,stake===2);
    assert(!R.can(s,p,'RoyalChallenge'));settle(s);assert(s.fin);
    s=fixture(3,3,1-p,stake===2);R.cast(s,p,'RoyalChallenge');settle(s);assert.equal(s.turn,p);
    s=fixture(10,10,null,stake===2);s.turn=p;
    settle(s);assert.equal(s.turn,p);assert.equal(s.pot.length,12+2*stake);
    s.phase='result';s.winner=null;s.double=stake===2;settle(s);assert.equal(s.pot.length,12+4*stake);
    s.phase='result';s.winner=1-p;s.double=stake===2;const result=settle(s);
    assert.equal(result.total,12+6*stake);assert.equal(s.pot.length,0);
    assert.equal(s.decks[1-p].length,32-(10-3*stake));
  }
  const both=fixture(stake,stake,null,stake===2);settle(both);
  assert(both.fin&&both.finalWinner===-1&&both.pot.length===32);
}
// Normal ties followed by win: 2, 4, then 6 physical cards transferred.
{
  const s=R.game();s.phase='result';s.winner=null;settle(s);assert.equal(s.pot.length,2);
  s.phase='result';s.winner=null;settle(s);assert.equal(s.pot.length,4);
  s.phase='result';s.winner=0;assert.equal(settle(s).total,6);assert.deepEqual(plain(s.decks.map(d=>d.length)),[19,13]);
}
// Both players must obey the same exact refill schedule and one-per-round rule.
for(const p of [0,1]){
  const s=R.game();s.hands[p]=['BloodMoon','Reinforcements','Pickpocket'];
  R.cast(s,p,'BloodMoon');assert(!R.can(s,p,'Reinforcements'));s.phase='result';s.winner=p;settle(s);
  R.cast(s,p,'Reinforcements');s.phase='result';s.winner=1-p;settle(s);
  assert.equal(s.recharge[p].started,null);
  R.cast(s,p,'Pickpocket');const castRound=s.round;assert.equal(s.recharge[p].started,castRound);
  s.phase='result';s.winner=1-p;settle(s);assert.equal(s.recharge[p].chunks,0);
  for(let chunk=1;chunk<=3;chunk++){
    s.phase='result';s.winner=chunk%2;s.double=false;settle(s);
    assert.equal(s.recharge[p].chunks,chunk);
    assert.equal(Boolean(s.hands[p][2]),chunk===3);
    assert(!s.hands[p][0]&&!s.hands[p][1]);
  }
  assert.equal(s.recharge[p].started,null);
  // Recast a replenished slot, then refill again.
  s.hands[p][2]='Reinforcements';R.begin(s,null);
  R.cast(s,p,'Reinforcements');assert.equal(s.recharge[p].chunks,0);
  s.phase='result';s.winner=1-p;settle(s);assert.equal(s.recharge[p].chunks,0);
  for(let chunk=1;chunk<=3;chunk++){
    s.phase='result';s.winner=chunk%2;s.double=false;settle(s);assert.equal(s.recharge[p].chunks,chunk);
  }
  assert(s.hands[p][2]);
}
// The exact rat returned to the reveal must be the one physically transferred.
// Test both casters, both stake levels, and the final spare rat in a deck.
for(const p of [0,1])for(const double of [false,true])for(const spare of [1,8]){
  const s=R.game();s.hands[p]=['Pickpocket',null,null];s.double=double;
  const safe=double?2:1;
  s.pot.push(...s.decks[1-p].splice(safe+spare));
  const protectedCards=s.decks[1-p].slice(0,safe),eligible=s.decks[1-p].slice(safe);
  const old=s.decks.map(d=>d.length);
  const result=R.cast(s,p,'Pickpocket');
  assert(eligible.includes(result.stolen));assert.equal(s.decks[p].at(-1),result.stolen);
  assert(!s.decks[1-p].includes(result.stolen));assert.deepEqual(plain(s.decks[1-p].slice(0,safe)),plain(protectedCards));conserved(s);
  assert.equal(s.decks[p].length,old[p]+1);assert.equal(s.decks[1-p].length,old[1-p]-1);
  assert(s.used[p]);assert(!R.can(s,p,'Pickpocket'));
  if(spare===1){
    s.used[p]=false;s.hands[p][2]='Pickpocket';
    assert(!R.can(s,p,'Pickpocket'));
  }
}
console.log('Repeated draws, double stakes, terminal ties, exact refill/recast, Pickpocket protections passed.');
const magic=[{},{}],divine={},wins=[0,0,0],lengths=[];
let refilled=0;
function cast(s,p,k){
  if(!k)return;
  const old=s.decks[p][0],ids=s.decks[p].map(c=>c.id),oldPick=s.selected;
  const result=R.cast(s,p,k);assert(!s.hands[p].includes(k)&&s.used[p]);conserved(s);
  if(k==='Pickpocket')assert.equal(result.stolen,s.decks[p].at(-1));else assert.equal(result.stolen,null);
  for(const other of s.hands[p])assert(!R.can(s,p,other));
  if(k==='Reinforcements'){assert.equal(s.decks[p].at(-1),old);assert.equal(s.decks[p][0].id,ids[1]);}
  if(k==='Sabotage'){assert.equal(s.blocked,oldPick);assert.equal(s.selected,-1)}
  if(k==='RoyalChallenge')assert.equal(s.royal,p);
  if(k==='BloodMoon')assert(s.low);
  if(k==='DoubleDown')assert(s.double);
  magic[p][k]=(magic[p][k]||0)+1;
}
function maybe(s){const options=s.hands[0].filter(k=>R.can(s,0,k));if(options.length&&rnd()<.48)cast(s,0,options[0])}
const rounds=Number(process.argv[2]||1000);
for(let match=0;match<rounds;match++){
  const s=R.game();assert(s.decks.every(d=>d.length===16)&&s.hands.every(h=>h.length===3));assert.equal(new Set(s.hands.flat()).size,6);
  while(!s.fin){
    assert(s.round<20000,'exceptionally long match');
    const prior=s.turn;assert.equal(!!s.god,s.round>1&&(s.round-1)%5===0);
    if(s.god)divine[s.god]=(divine[s.god]||0)+1;
    if(s.god==='Thanek')assert.equal(s.double,s.decks.every(d=>d.length>1));
    if(s.god==='Lunaris')assert(s.low);
    cast(s,1,R.aiSpell(s));
    if(s.forced>=0){assert.equal(s.selected,s.forced);maybe(s);s.phase='reaction';cast(s,1,R.aiSpell(s));maybe(s)}
    else{
      do{
        maybe(s);
        if(s.turn===1){cast(s,1,R.aiSpell(s));s.selected=R.best(s)}
        else{
          const scores=s.decks[0][0].stats.map((n,i)=>i===s.blocked?-9999:n===69?138:n*(s.low?-1:1));
          s.selected=scores.indexOf(Math.max(...scores));maybe(s);if(s.selected<0)continue;
        }
        s.phase='reaction';cast(s,1,R.aiSpell(s));maybe(s);
      }while(s.phase!=='reaction');
    }
    R.resolve(s);cast(s,1,R.aiSpell(s));maybe(s);
    const {winner:w,royal,round}=s,lead=royal>=0?royal:w===null?prior:w;
    const old=s.recharge.map(r=>r.chunks);
    settle(s);assert.equal(s.turn,lead);
    for(let p=0;p<2;p++)if(old[p]===2&&s.recharge[p].chunks===3){assert(s.hands[p][2]);refilled++}
    if(!s.fin)assert.equal(s.round,round+1);
  }
  wins[s.finalWinner+1]++;lengths.push(s.round);
}
for(const m of magic)assert.equal(Object.keys(m).length,7);
assert.equal(Object.keys(divine).length,3);assert.equal(JSON.stringify(RATS),snapshot);
lengths.sort((a,b)=>a-b);
console.log({matches:lengths.length,wins,magic,divine,refilled,total:lengths.reduce((x,y)=>x+y,0),median:lengths[Math.floor(lengths.length/2)],max:lengths.at(-1)});
