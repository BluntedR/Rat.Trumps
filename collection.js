'use strict';
// Permanent album and rewards. The match engine never reads this save.
const RatCollection=(()=>{
  const key='rat-trumps-collection-v1', cards=new Map(RATS.map(c=>[c.id,c]));
  const tiers=['Common','Uncommon','Rare','Epic','Legendary'];
  const salvage=[5,10,20,40,80], prices=[20,40,80,160,320];
  const pools=tiers.map(r=>RATS.filter(c=>c.rarity===r));
  const fresh=()=>({version:1,packs:2,tokens:0,owned:[],opened:0,completed:0,wins:0,claims:{},pending:null});
  const copy=x=>JSON.parse(JSON.stringify(x));
  const integer=x=>Number.isSafeInteger(x)&&x>=0;
  const valid=s=>s?.version===1&&['packs','tokens','opened','completed','wins'].every(k=>integer(s[k]))&&s.wins<=s.completed&&
    Array.isArray(s.owned)&&s.owned.every(id=>cards.has(id))&&new Set(s.owned).size===s.owned.length&&
    s.claims&&typeof s.claims==='object'&&!Array.isArray(s.claims)&&Object.values(s.claims).every(n=>n===1||n===2)&&
    (s.pending===null||(Array.isArray(s.pending?.cards)&&s.pending.cards.length===5&&s.pending.cards.every(c=>cards.has(c.id)&&typeof c.duplicate==='boolean'&&integer(c.tokens))&&
    Array.isArray(s.pending.revealed)&&s.pending.revealed.length===5&&s.pending.revealed.every(v=>typeof v==='boolean')));
  let data=fresh(),persistent=true;
  // Never overwrite a damaged save or silently discard it.
  function read(){
    if(!persistent)return;
    try{const raw=localStorage.getItem(key);if(raw!==null){const next=JSON.parse(raw);if(!valid(next))throw Error('Invalid collection save');data=next}}
    catch{persistent=false}
  }
  function save(next){
    data=next;
    if(persistent)try{localStorage.setItem(key,JSON.stringify(data))}catch{persistent=false}
  }
  read();
  function state(){read();return copy(data)}
  function update(fn){
    const work=()=>{read();const next=copy(data),result=fn(next);if(result!==null)save(next);return result};
    // Serialise simultaneous pack openings/claims across tabs on secure origins.
    if(typeof navigator!=='undefined'&&navigator.locks?.request&&persistent)
      return navigator.locks.request(key,work);
    return Promise.resolve(work());
  }
  let sequence=0;
  function id(){
    if(typeof crypto!=='undefined'&&crypto.getRandomValues){const a=new Uint32Array(4);crypto.getRandomValues(a);return Array.from(a,n=>n.toString(16).padStart(8,'0')).join('')}
    // Only claim IDs use this fallback; never touch the battle's random generator.
    return Date.now().toString(16)+'-'+(++sequence)+'-'+(typeof performance!=='undefined'?performance.now().toString(36):'');
  }
  function random(){
    if(typeof crypto!=='undefined'&&crypto.getRandomValues){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
    // On unsupported browsers use a separate local PRNG rather than battle RNG.
    fallback=(Math.imul(fallback,1664525)+1013904223)>>>0;return fallback/4294967296;
  }
  let fallback=Date.now()>>>0;
  function draw(guaranteed,rng=random){
    const n=rng()*100;
    const tier=guaranteed?(n<90?2:n<98?3:4):(n<45?0:n<73?1:n<90?2:n<98?3:4);
    const pool=pools[tier];return pool[Math.floor(rng()*pool.length)];
  }
  function claim(matchId,winner){
    if(!/^(solo|online):[a-z0-9.-]{1,100}$/i.test(matchId)||![0,1,-1].includes(winner))return Promise.resolve(null);
    return update(s=>{
      if(Object.prototype.hasOwnProperty.call(s.claims,matchId))return null;
      const n=winner===0?2:1;s.claims[matchId]=n;s.completed++;if(winner===0)s.wins++;
      s.packs+=n;return n;
    });
  }
  function open(){
    return update(s=>{
      if(s.pending||!s.packs)return null;
      s.packs--;s.opened++;
      const result=[];
      for(let i=0;i<5;i++){
        const c=draw(i===4),duplicate=s.owned.includes(c.id),tokens=duplicate?salvage[tiers.indexOf(c.rarity)]:0;
        if(duplicate)s.tokens+=tokens;else s.owned.push(c.id);
        result.push({id:c.id,duplicate,tokens});
      }
      // Outcomes are committed BEFORE any flip. Reloading cannot reroll a pack.
      s.pending={cards:result,revealed:[false,false,false,false,false]};return true;
    });
  }
  function reveal(index){
    return update(s=>{
      if(!s.pending)return null;
      if(index==='all'){s.pending.revealed.fill(true);return true}
      if(!Number.isInteger(index)||index<0||index>=5||s.pending.revealed[index])return null;
      s.pending.revealed[index]=true;return true;
    });
  }
  function finish(){return update(s=>{if(!s.pending||!s.pending.revealed.every(Boolean))return null;s.pending=null;return true})}
  function cost(id){const c=cards.get(id);return c?prices[tiers.indexOf(c.rarity)]:null}
  function craft(id){
    return update(s=>{const n=cost(id);if(n===null||s.pending||s.owned.includes(id)||s.tokens<n)return null;s.tokens-=n;s.owned.push(id);return true});
  }
  return {key,state,id,claim,open,reveal,finish,craft,cost,draw,tiers,salvage,prices,get persistent(){return persistent}};
})();
