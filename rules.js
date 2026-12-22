'use strict';
// The rules own every card, spell, recharge and comparison. The screen only displays them.
const Rules = (() => {
  const stats=['Strength','Intelligence','Agility','Defence','Magic','Luck'];
  const spells={
    BloodMoon:['Blood Moon','Lowest Attribute wins this round.','Before the choice is locked.'],
    Foresight:['Foresight','See their rat for two seconds.','Before your own choice is locked.'],
    DoubleDown:['Double Down','Win two of their rats, or lose two.','When an Attribute is selected.'],
    Pickpocket:['Pickpocket','Steal one hidden rat from their deck.','Before the choice is locked.'],
    Sabotage:['Sabotage','Make them choose a different Attribute.','After their choice, before reveal.'],
    Reinforcements:['Reinforcements','Swap your top rat for the next one.','Before the choice is locked.'],
    RoyalChallenge:['Royal Challenge','Choose the next round’s Attribute.','After a round you would not lead.']
  };
  const gods=['Lunaris','Thanek','Verminus'];
  const value=n=>n===69?138:n;
  // NOICE beats all normal values even under Blood Moon. Two 69s are still a draw.
  const margin=(x,y,low)=>x===69||y===69?value(x)-value(y):(x-y)*(low?-1:1);
  function shuffle(list){
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const enough=s=>s.decks.every(d=>d.length>=2);
  const next=s=>s.royal>=0?s.royal:(s.winner??s.turn);
  function game(){
    const rats=shuffle(RATS),magic=shuffle(Object.keys(spells));
    const s={decks:[rats.slice(0,16),rats.slice(16)],hands:[magic.slice(0,3),magic.slice(3,6)],
      recharge:[{chunks:0,started:null},{chunks:0,started:null}],pot:[],turn:0,round:1,last:null,override:null};
    begin(s,null);return s;
  }
  function begin(s,god){
    const forced=god==='Verminus'?Math.floor(Math.random()*6):-1;
    Object.assign(s,{phase:forced>=0?'forced':s.turn?'thinking':'choose',used:[false,false],
      god,forced,selected:forced,blocked:-1,low:god==='Lunaris',double:god==='Thanek'&&enough(s),
      royal:-1,peek:null,winner:null,casts:[],outcome:null,fin:false});
  }
  function availability(s,p,k){
    if(!k||!s.hands[p].includes(k))return 'spent';
    if(s.fin)return 'finished';
    if(s.used[p])return 'used';
    const early=['choose','thinking'].includes(s.phase),before=early||s.phase==='forced';
    switch(k){
      case 'Foresight':return early&&s.turn===p&&s.forced<0?'ready':'ownChoice';
      case 'BloodMoon':return s.low?'alreadyLow':before?'ready':'beforeChoice';
      case 'Reinforcements':return s.decks[p].length<=1?'shortDeck':before?'ready':'beforeChoice';
      case 'Pickpocket':return s.decks[1-p].length<=(s.double?2:1)?'shortDeck':before?'ready':'beforeChoice';
      case 'Sabotage':return s.forced>=0?'divineChoice':s.blocked>=0?'alreadyBlocked':
        s.phase==='reaction'&&p!==s.turn?'ready':'theirChoice';
      case 'DoubleDown':return s.double?'alreadyDouble':!enough(s)?'shortDeck':
        ['choose','forced','reaction'].includes(s.phase)&&s.selected>=0?'ready':'selectedChoice';
      case 'RoyalChallenge':return s.phase==='result'&&s.royal<0&&next(s)!==p&&!settlement(s).fin?'ready':'nextChoice';
      default:return 'spent';
    }
  }
  const can=(s,p,k)=>availability(s,p,k)==='ready';
  function cast(s,p,k){
    if(!can(s,p,k))throw Error('Unavailable spell '+k);
    const effect={stolen:null};
    s.used[p]=true;s.hands[p][s.hands[p].indexOf(k)]=null;s.casts.push({p,k});
    if(s.hands[p].every(x=>!x))Object.assign(s.recharge[p],{chunks:0,started:s.round});
    switch(k){
      case 'BloodMoon':s.low=true;break;
      case 'DoubleDown':s.double=true;break;
      case 'Pickpocket':{
        const safe=s.double?2:1,other=s.decks[1-p];
        const i=safe+Math.floor(Math.random()*(other.length-safe));
        effect.stolen=other.splice(i,1)[0];
        s.decks[p].push(effect.stolen);break;
      }
      case 'RoyalChallenge':s.royal=p;break;
      case 'Reinforcements':
        s.decks[p].push(s.decks[p].shift());
        if(s.forced<0&&s.turn===p)s.selected=-1;
        s.peek=null;break;
      case 'Foresight':if(p===1)s.peek=s.decks[0][0].stats.slice();break;
      case 'Sabotage':s.blocked=s.selected;s.selected=-1;s.phase=s.turn?'thinking':'choose';break;
    }
    // The animation receives the exact rat that was transferred, not another random choice.
    return effect;
  }
  // Opponent knows only its own rat and the public pack unless it cast Foresight.
  function score(s,i){
    const own=s.decks[1][0];
    if(s.peek)return Math.sign(margin(own.stats[i],s.peek[i],s.low))*32;
    return RATS.reduce((n,r)=>n+(r===own?0:Math.sign(margin(own.stats[i],r.stats[i],s.low))),0);
  }
  function best(s){
    if(s.forced>=0)return s.forced;
    return [0,1,2,3,4,5].filter(i=>i!==s.blocked).sort((a,b)=>score(s,b)-score(s,a))[0];
  }
  function aiSpell(s){
    const ok=k=>can(s,1,k);
    if(ok('RoyalChallenge'))return 'RoyalChallenge';
    if(ok('Sabotage')&&score(s,s.selected)<2)return 'Sabotage';
    if(ok('DoubleDown')&&s.phase==='reaction'&&score(s,s.selected)>=14)return 'DoubleDown';
    if(!['choose','thinking','forced'].includes(s.phase))return null;
    const before=score(s,best(s)),reverse={...s,low:true};
    // When the player leads, assume they will select their best attribute; don't read it.
    if(ok('BloodMoon')&&score(reverse,best(reverse))>before+5)return 'BloodMoon';
    if(ok('Reinforcements')&&before<3)return 'Reinforcements';
    if(ok('Foresight')&&before<24)return 'Foresight';
    if(ok('Pickpocket'))return 'Pickpocket';
    return null;
  }
  function resolve(s){
    if(s.phase!=='reaction'||s.selected<0||s.selected===s.blocked)throw Error('Invalid comparison');
    const base=s.decks.map(d=>d[0].stats[s.selected]),diff=margin(base[0],base[1],s.low);
    s.winner=diff===0?null:diff>0?0:1;
    s.outcome={base,values:base.map(value)};s.phase='result';
  }
  // Preview the exact physical transfer without modifying the decks.
  function settlement(s){
    const stake=s.double?2:1, counts=s.decks.map(d=>d.length-stake);
    const total=stake*2+s.pot.length;
    let target=s.winner, pot=total;
    if(target!==null){counts[target]+=total;pot=0}
    const fin=counts.some(n=>n===0);
    if(fin&&target===null){
      const standing=counts.findIndex(n=>n>0);
      if(standing>=0){target=standing;counts[target]+=pot;pot=0}
    }
    return {stake,total,target,counts,pot,fin,finalWinner:fin?(target??-1):null,
      deltas:counts.map((n,p)=>n-s.decks[p].length)};
  }
  function recharge(s){
    for(let p=0;p<2;p++){
      const r=s.recharge[p];
      if(r.started===null||s.hands[p].some(Boolean)||s.round<=r.started)continue;
      r.chunks++;
      if(r.chunks===3){
        const keys=Object.keys(spells);
        s.hands[p][2]=keys[Math.floor(Math.random()*keys.length)];
        r.started=null;
      }
    }
  }
  function collect(s){
    if(s.phase!=='result')throw Error('Round already settled');
    const plan=settlement(s);
    const stakes=s.decks.flatMap(d=>d.splice(0,plan.stake));
    if(plan.target===null)s.pot.push(...stakes);
    else{s.decks[plan.target].push(...shuffle([...stakes,...s.pot]));s.pot=[]}
    s.turn=next(s);s.override=s.royal>=0?s.royal:null;
    if(plan.fin){s.fin=true;s.finalWinner=plan.finalWinner;s.phase='end';return plan}
    recharge(s);s.round++;
    begin(s,(s.round-1)%5===0?gods[Math.floor(Math.random()*3)]:null);
    return plan;
  }
  return {game,begin,can,availability,cast,resolve,collect,settlement,aiSpell,best,next,value,margin,stats,spells,gods};
})();
