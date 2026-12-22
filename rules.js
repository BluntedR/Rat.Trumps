'use strict';
// This file handles the rules. Only the screen controller handles clocks and animations.
const Rules = (() => {
  const stats = ['Strength','Intelligence','Agility','Defence','Magic','Luck'];
  const spells = {
    BloodMoon:['Blood Moon','Lowest STAT wins this round.','Before the STAT locks in'],
    Foresight:['Foresight','See their rat for two seconds.','Before you play your STAT'],
    DoubleDown:['Double Down','Risk one extra rat each.','When a STAT is selected'],
    Escape:['Escape','Keep your rat after a defeat.','After you lose a round'],
    Sabotage:['Sabotage','Make them pick a different STAT.','After their choice, before reveal'],
    Reinforcements:['Reinforcements','Swap your rat for the next one.','Before the STAT locks in'],
    RoyalChallenge:['Royal Challenge','Choose the next STAT.','After a round you would not lead']
  };
  const gods=['Lunaris','Thanek','Verminus'];
  const value = n => n===69 ? 84 : n;
  const margin = (x,y,low) => (value(x)-value(y))*(low?-1:1);
  function shuffle(list) {
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function game(){
    const rats=shuffle(RATS), magic=shuffle(Object.keys(spells));
    const s={decks:[rats.slice(0,16),rats.slice(16)],hands:[magic.slice(0,3),magic.slice(3,6)],pot:[],turn:0,round:1,last:'',override:null};
    begin(s,null);
    return s;
  }
  function begin(s,god){
    const forced=god==='Verminus'?Math.floor(Math.random()*6):-1;
    Object.assign(s,{phase:forced>=0?'forced':s.turn?'thinking':'choose',used:[false,false],
      god,forced,selected:forced,blocked:-1,low:god==='Lunaris',double:god==='Thanek'&&enough(s),
      escape:-1,royal:-1,peek:null,winner:null,casts:[],outcome:null,fin:false});
  }
  function decree(s){
    if(s.god==='Verminus')return 'The Rat Gods have chosen '+stats[s.forced]+'.';
    if(s.god==='Thanek')return s.double?'Double stakes. Each player risks two rats.':'One deck is too small. Normal stakes apply.';
    if(s.god==='Lunaris')return 'The lowest STAT wins this round.';
    return '';
  }
  const enough=s=>s.decks.every(d=>d.length>=2);
  const next=s=>s.royal>=0?s.royal:(s.winner??s.turn);
  function can(s,p,k){
    if(!k || s.used[p] || !s.hands[p].includes(k))return false;
    const early=['choose','thinking'].includes(s.phase);
    switch(k){
      case 'Foresight':return early&&s.turn===p&&s.forced<0;
      case 'BloodMoon':return (early||s.phase==='forced')&&!s.low;
      case 'Reinforcements':return (early||s.phase==='forced')&&s.decks[p].length>1;
      case 'Sabotage':return s.phase==='reaction'&&p!==s.turn&&s.blocked<0&&s.forced<0;
      case 'DoubleDown':return ['choose','forced','reaction'].includes(s.phase)&&s.selected>=0&&!s.double&&enough(s);
      case 'Escape':return s.phase==='result'&&s.winner===1-p;
      case 'RoyalChallenge':return s.phase==='result'&&s.royal<0&&next(s)!==p&&
        s.decks[p].length>(s.double?2:1)&&s.decks[1-p].length>(s.winner===null?(s.double?2:1):0);
      default:return false;
    }
  }
  function cast(s,p,k){
    if(!can(s,p,k))throw Error('Unavailable spell '+k);
    s.used[p]=true;
    s.hands[p][s.hands[p].indexOf(k)]=null;
    s.casts.push((p?'Opponent':'You')+' · '+spells[k][0]);
    switch(k){
      case 'BloodMoon':s.low=true;break;
      case 'DoubleDown':s.double=true;break;
      case 'Escape':s.escape=p;break;
      case 'RoyalChallenge':s.royal=p;break;
      case 'Reinforcements':
        s.decks[p].push(s.decks[p].shift());
        if(s.forced<0&&s.turn===p)s.selected=-1;
        s.peek=null;break;
      case 'Foresight':
        if(p===1)s.peek=s.decks[0][0].stats.slice();
        break;
      case 'Sabotage':
        s.blocked=s.selected;s.selected=-1;s.phase=s.turn?'thinking':'choose';break;
    }
  }
  // With no Foresight the opponent only knows its rat and the public pack.
  function score(s,i){
    const own=s.decks[1][0];
    if(s.peek)return margin(own.stats[i],s.peek[i],s.low);
    let total=0;
    for(const r of RATS)if(r!==own)total+=Math.sign(margin(own.stats[i],r.stats[i],s.low));
    return total;
  }
  function best(s){
    if(s.forced>=0)return s.forced;
    return [0,1,2,3,4,5].filter(i=>i!==s.blocked).sort((a,b)=>score(s,b)-score(s,a))[0];
  }
  function aiSpell(s){
    const ok=k=>can(s,1,k);
    if(ok('Escape'))return 'Escape';
    if(ok('RoyalChallenge'))return 'RoyalChallenge';
    if(ok('Sabotage')&&score(s,s.selected)<2)return 'Sabotage';
    if(ok('DoubleDown')&&score(s,s.selected)>=14)return 'DoubleDown';
    if(!['thinking','forced'].includes(s.phase))return null;
    const before=score(s,best(s)), reverse={...s,low:true};
    if(ok('BloodMoon')&&score(reverse,best(reverse))>before+5)return 'BloodMoon';
    if(ok('Reinforcements')&&before<3)return 'Reinforcements';
    if(ok('Foresight')&&before<24)return 'Foresight';
    return null;
  }
  function resolve(s){
    if(s.phase!=='reaction'||s.selected<0||s.selected===s.blocked)throw Error('Invalid comparison');
    const base=s.decks.map(d=>d[0].stats[s.selected]);
    const diff=margin(base[0],base[1],s.low);
    s.winner=diff===0?null:diff>0?0:1;
    s.outcome={base,values:base.map(value)};
    s.phase='result';
  }
  function collect(s){
    if(s.phase!=='result')throw Error('Round already settled');
    const current=s.decks.map(d=>d.shift());
    const stake=s.double?s.decks.map(d=>d.shift()):[];
    for(let p=0;p<2;p++){
      if(p===s.escape)s.decks[p].push(current[p]);
      else stake.push(current[p]);
    }
    if(s.winner===null)s.pot.push(...stake);
    else {s.decks[s.winner].push(...shuffle([...stake,...s.pot]));s.pot=[];}
    s.turn=next(s);
    s.override=s.royal>=0?s.royal:null;
    if(s.decks.some(d=>!d.length)){
      const w=s.decks.findIndex(d=>d.length);
      if(w>=0){s.decks[w].push(...s.pot);s.pot=[];}
      s.fin=true;s.finalWinner=w;s.phase='end';return;
    }
    s.round++;
    begin(s,(s.round-1)%5===0?gods[Math.floor(Math.random()*3)]:null);
  }
  return {game,begin,can,cast,resolve,collect,aiSpell,best,next,value,stats,spells,decree,gods};
})();
