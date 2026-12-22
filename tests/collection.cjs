'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),store=new Map();
function create(map=store,fail=false){
 const ctx=vm.createContext({crypto:crypto.webcrypto,localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('Quota');map.set(k,v)}}});
 const run=code=>vm.runInContext(code,ctx);
 for(const file of ['pack.js','collection.js'])run(read(file));
 return {c:run('RatCollection'),run};
}
(async()=>{
 let {c,run}=create();
 assert.equal(c.state().packs,2);assert.equal(c.state().owned.length,0);
 assert.equal(await c.claim('solo:first',0),2);assert.equal(await c.claim('solo:first',0),null);
 assert.equal(await c.claim('solo:loss',1),1);assert.equal(await c.claim('online:draw',-1),1);
 assert.equal(await c.claim('online:bad',null),null);assert.equal(c.state().packs,6);
 const openedBefore=c.state().opened;
 assert(await c.open());assert.equal(c.state().packs,5);assert.equal(c.state().opened,openedBefore+1);
 assert.equal(await c.open(),null);assert.equal(await c.finish(),null);
 let p=c.state().pending;assert.equal(p.cards.length,5);assert(['Rare','Epic','Legendary'].includes(run('RATS').find(r=>r.id===p.cards[4].id).rarity));
 assert(await c.reveal(0));assert.equal(await c.reveal(0),null);assert.equal(await c.reveal(5),null);
 // Refresh after opening, including a partially revealed pack.
 const firstJSON=JSON.stringify(c.state());({c,run}=create());assert.equal(JSON.stringify(c.state()),firstJSON);
 assert(await c.reveal('all'));assert(await c.finish());assert.equal(await c.finish(),null);
 assert.equal(await c.claim('solo:first',0),null);
 // Audit hundreds of packs: all results are valid, duplicates exactly credited.
 for(let i=0;i<220;i++){
   const before=c.state(),initialOwned=new Set(before.owned);
   await c.claim('solo:test-'+i,i%2);const st=c.state();assert(await c.open());
   const after=c.state();let tokens=0;
   for(const entry of after.pending.cards){
     const rat=run('RATS').find(r=>r.id===entry.id);assert(rat);
     assert.equal(entry.duplicate,initialOwned.has(entry.id));
     assert.equal(entry.tokens,entry.duplicate?c.salvage[c.tiers.indexOf(rat.rarity)]:0);
     tokens+=entry.tokens;initialOwned.add(entry.id);
   }
   assert.equal(after.tokens,before.tokens+tokens);assert.equal(after.packs,st.packs-1);
   assert.equal(after.owned.length,initialOwned.size);assert(c.tiers.indexOf(run('RATS').find(r=>r.id===after.pending.cards[4].id).rarity)>=2);
   await c.reveal('all');await c.finish();
 }
 assert.equal(c.state().owned.length,32);
 // Deterministic boundary test validates all declared rarity weights.
 for(const [n,r] of [[0,'Common'],[.44999,'Common'],[.45,'Uncommon'],[.73,'Rare'],[.90,'Epic'],[.98,'Legendary']])assert.equal(c.draw(false,()=>n).rarity,r);
 for(const [n,r] of [[0,'Rare'],[.8999,'Rare'],[.90,'Epic'],[.98,'Legendary']])assert.equal(c.draw(true,()=>n).rarity,r);
 // Crafting spends precisely the advertised price, cannot repeat or mint an unknown card.
 const fixture=c.state();fixture.owned=fixture.owned.filter(id=>id!=='032');fixture.tokens=319;store.set(c.key,JSON.stringify(fixture));
 assert.equal(await c.craft('032'),null);fixture.tokens=400;store.set(c.key,JSON.stringify(fixture));
 assert(await c.craft('032'));assert.equal(c.state().tokens,80);assert.equal(await c.craft('032'),null);assert.equal(await c.craft('999'),null);
 const bad=new Map([[c.key,'broken-json']]);const invalid=create(bad).c;assert.equal(invalid.persistent,false);await invalid.open();assert.equal(bad.get(c.key),'broken-json');
 const fail=create(new Map(),true).c;await fail.open();assert(!fail.persistent);assert.equal(fail.state().pending.cards.length,5);
 console.log('PASS: welcome packs, 223 pack operations, rarity boundaries, duplicates, token crafting, refresh, claim deduplication, damaged/unavailable storage.');
})().catch(e=>{console.error(e);process.exitCode=1});
