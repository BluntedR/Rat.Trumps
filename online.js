'use strict';
// The online client is a view of the PHP match. It never deals, resolves or collects locally.
const Online=(()=>{
  let room=null,session=null,active=false,busy=false,queued=Promise.resolve(),poller=null,animating=false,seenGate=null;
  let localPick=-1,pickKey='',lastRender='',networkBad=false,leaving=false,notice='',inGame=false;
  const endpoint=new URL('rat-game.php',location.href);
  const cardMap=new Map(RATS.map(c=>[c.id,c]));
  const errors={serverFull:'onlineServerFull',badCode:'onlineBadCode',noRoom:'onlineNoRoom',full:'onlineFull',badToken:'onlineSessionExpired',unavailable:'onlineUnavailable',peerOffline:'onlineOffline',peerLeft:'onlineLeft',stale:'onlineUnavailable',storeUnavailable:'onlineNoServer'};
  const key='rat-trumps-online-v1';
  const save=()=>{try{session?sessionStorage.setItem(key,JSON.stringify(session)):sessionStorage.removeItem(key)}catch{}};
  const getSession=()=>{try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}};
  const both=()=>room?.players.every(p=>p?.online)&&!room.left;
  const other=()=>room?.players[1-room.seat];
  const mine=()=>room?.players[room.seat];
  function status(k,extra=''){notice=k;$('onlineStatus').textContent=(k?t(k):'')+(extra?' '+extra:'')}
  function warn(k){const e=$('onlineNotice');e.hidden=!k;e.textContent=k?t(k):''}
  function labels(){
    $('onlineLanguage').textContent=L.ru?'EN':'RU';$('inviteLink').setAttribute('aria-label',t('copyInvite'));
    if(notice)status(notice);
    lobby();
    if(inGame&&room)refresh();
  }
  function lobby(){
    if(!active)return;
    $('onlineEntry').hidden=!!session;$('onlineRoom').hidden=!session;
    $('createRoom').disabled=busy;$('joinRoom').disabled=busy;
    if(!session||!room)return;
    $('roomDisplay').textContent=room.code;
    const playerText=p=>!p?t('onlineWaiting'):!p.online?t('onlineOffline'):p.ready?t('onlineReady'):t('onlineHere');
    $('onlineMe').textContent=playerText(mine());$('onlinePeer').textContent=playerText(other());
    $('onlineReady').disabled=busy||!both()||mine().ready||!!room.gate;
    $('onlineReady').textContent=t(mine().ready?'onlineWaitingReady':'readyOnline');
  }
  function view(v,seat){
    if(!v)return null;
    // Seat 1 gets the exact same table with their own card on the left.
    const flip=n=>n===null||n<0?n:n===seat?0:1, pair=a=>[a[seat],a[1-seat]];
    const mapRecord=r=>!r?null:{...r,winner:flip(r.winner),outcome:{base:pair(r.outcome.base),values:pair(r.outcome.values)},
      plan:{...r.plan,target:flip(r.plan.target),finalWinner:flip(r.plan.finalWinner),counts:pair(r.plan.counts),deltas:pair(r.plan.deltas)},
      portraits:r.portraits?pair(r.portraits).map(id=>cardMap.get(id)):undefined};
    return {...v,decks:pair(v.decks).map(d=>d.map(id=>id===null?null:cardMap.get(id))),hands:pair(v.hands),
      recharge:pair(v.recharge),used:pair(v.used),turn:flip(v.turn),winner:flip(v.winner),royal:flip(v.royal),
      override:flip(v.override),finalWinner:flip(v.finalWinner),phase:v.phase==='choose'&&v.turn!==seat?'thinking':v.phase,
      casts:v.casts.map(c=>({...c,p:flip(c.p)})),outcome:v.outcome?{base:pair(v.outcome.base),values:pair(v.outcome.values)}:null,last:mapRecord(v.last)};
  }
  async function fetchAPI(action,extra={}){
    const c=new AbortController(),timeout=setTimeout(()=>c.abort(),10000);
    try{
      const data={action,...(session||{}),...extra};
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(data),signal:c.signal});
      const json=await response.json();
      if(typeof json.ok!=='boolean')throw Error('wrong server');
      return json;
    }finally{clearTimeout(timeout)}
  }
  // Serialize all requests from one browser; the server serializes both browsers.
  function request(action,extra={}){
    const result=queued.then(()=>fetchAPI(action,extra));
    queued=result.catch(()=>{});return result;
  }
  function startPoll(){
    clearInterval(poller);poller=setInterval(()=>{if(active&&session&&!leaving&&!busy)poll()},850);
  }
  let polling=false;
  async function poll(){
    if(polling||!session)return;
    polling=true;
    try{const data=await request('poll');if(!active||leaving)return;handle(data)}
    catch{if(active&&!leaving){networkBad=true;lastRender='';status('onlineReconnecting');refresh();}}
    finally{polling=false}
  }
  function handle(data){
    if(data.error==='noRoom'||data.error==='badToken'){
      session=null;save();room=null;networkBad=false;
      if(inGame){warn('onlineSessionExpired');locked=true;$('home').disabled=false;if(s)render()}
      else {status('onlineSessionExpired');lobby()}
      return;
    }
    if(!data.ok){status(errors[data.error]||'onlineNoServer');return;}
    networkBad=false;
    if(data.token){session={code:data.room.code,token:data.token};save();$('inviteLink').hidden=true}
    if(data.room){
      room=data.room;
      if(room.left){status('onlineLeft');refresh();return;}
      if(room.game){showGame();updateGame();}
      else {status(other()?'onlineConnected':'onlineWaiting');lobby()}
    }
    if(data.error&&data.error!=='stale'&&data.error!=='unavailable'){
      if(inGame)warn(errors[data.error]||'onlineUnavailable');else status(errors[data.error]||'onlineUnavailable');
    }
  }
  async function action(name,extra={}){
    if(busy||leaving)return;
    busy=true;lobby();if(inGame)refresh();
    try{
      let data=await request(name,{...(room?{rev:room.rev}:{}),...extra});
      if(name==='ready'&&data.error==='stale'&&data.room&&!data.room.gate&&!data.room.players[data.room.seat].ready)
        data=await request(name,{rev:data.room.rev});
      if(active&&!leaving)handle(data);
    }catch{networkBad=true;lastRender='';status('onlineReconnecting')}
    finally{busy=false;lobby();if(inGame)refresh()}
  }
  async function open(){
    if(!onMenu||active)return;
    active=onlineMode=true;inGame=false;
    $('landing').hidden=true;$('onlineLobby').hidden=false;
    $('onlineLanguage').textContent=L.ru?'EN':'RU';status('onlineChecking');busy=true;lobby();
    const invite=new URL(location.href).searchParams.get('room');
    if(invite&&/^[A-HJ-NP-Z2-9]{6}$/.test(invite))$('roomCode').value=invite;
    try{
      const health=await request('health');
      if(!active)return;
      if(!health.ok||health.version!=='1.0')throw Error('wrong version');
      status('onlineConnected');
      const saved=getSession();
      if(saved&&(!invite||invite===saved.code)){session=saved;await poll()}
    }catch{if(active){status('onlineNoServer');networkBad=true}}
    finally{busy=false;lobby();if(active)startPoll()}
  }
  function showGame(){
    if(inGame)return;
    Music.setScene('battle');inGame=true;onMenu=false;document.body.classList.add('online-match');
    $('onlineLobby').hidden=true;$('landing').hidden=true;$('gameScreen').hidden=false;
    if(!artReady){installArt();artReady=true}
    stop();for(const p of [0,1])$('rat'+p).removeAttribute('style');
  }
  function select(n){localPick=n}
  function canConfirm(){
    return !!room&&!room.gate&&!busy&&!networkBad&&both()&&room.game.phase==='choose'&&room.game.turn===room.seat&&room.duration-room.remaining>=3000;
  }
  function choose(){if(canConfirm()&&localPick>=0)action('choose',{attribute:localPick})}
  function cast(k){if(!busy&&!networkBad&&both()&&!room?.gate&&room?.game?.allowed.includes(k))action('cast',{spell:k})}
  function displayState(v){
    const next=view(v,room.seat);
    const k=next.phase==='choose'?[next.round,next.blocked,next.decks[0][0]?.id].join('/'):null;
    if(k!==pickKey){localPick=-1;pickKey=k}
    if(k&&localPick>=0&&localPick!==next.blocked)next.selected=localPick;
    s=next;
  }
  function updateGame(){
    if(!room?.game)return;
    if(room.gate&&!room.gate.ack[room.seat]&&!animating&&seenGate!==room.gate.id){
      animateGate(room);return;
    }
    if(!animating){
      // While waiting for the peer's acknowledgement, display the settled public state.
      const key=[room.rev,room.gate?.id,room.left,networkBad,busy,both(),canConfirm(),mine()?.ready,other()?.ready].join('/');
      if(key!==lastRender){
        lastRender=key;displayState(room.game);
        locked=!!room.gate||busy||networkBad||!both()||room.left;
        render();$('home').disabled=false;$('language').disabled=!!room.gate;
        if(s.fin){
          if(scene.hidden&&s.last?.portraits){ending(s.last.portraits)}
          else endButtons();
        }
      }
    }
    refresh();
  }
  function refresh(){
    if(!inGame||!room||!s)return;
    $('home').disabled=false;
    if(room.left){warn('onlineLeft');locked=true;if(!animating)render();return;}
    if(networkBad||!both()){
      warn(networkBad?'onlineReconnecting':'onlineOffline');locked=true;
      if(!animating&&s&&!s.fin)render();
      $('timer').hidden=true;return;
    }
    if(room.gate){warn(animating?'':'onlineSync');$('timer').hidden=true;}
    else {
      warn('');
      if(!s.fin&&!animating){
        $('timer').hidden=false;
        $('progress').style.transform='scaleX('+Math.max(0,room.remaining/(room.duration||1))+')';
        $('timerLabel').textContent=t(s.phase==='choose'?(room.duration-room.remaining<3000?'onlineOpening':'onlineChoice'):
          s.phase==='thinking'?'onlineChoice':s.phase==='result'?'gatherTime':s.phase==='forced'?'reactionTime':'reactionTime');
      }
    }
    if(s.fin)endButtons();
  }
  async function animateGate(snapshot){
    const g=snapshot.gate,seat=snapshot.seat;animating=true;seenGate=g.id;lastRender='';localPick=-1;pickKey='';
    const after=view(snapshot.game,seat),before=view(g.before,seat),d=g.details;
    try{
      if(panel.open)panel.close();
      scene.hidden=true;scene.innerHTML='';glimpse=false;locked=true;
      if(g.kind==='deal'){
        Music.setScene('battle');
        s=after;lock();for(const p of [0,1])$('rat'+p).removeAttribute('style');render();
        const cards=[...document.querySelectorAll('.rat,.spell')];
        await Promise.all(cards.map((el,i)=>move(el,[{transform:'translateY(-14%) rotate(-4deg) scale(.88)',opacity:0},{transform:'none',opacity:1}],360,i*60)));
      }else{
        s=before;render();
        if(g.kind==='cast'){
          await spell(d.p===seat?0:1,d.k,{slot:d.slot,after,stolen:cardMap.get(d.stolen),peek:cardMap.get(d.peek)});
        }else if(g.kind==='reveal')await reveal(after);
        else if(g.kind==='collect')await collect(after);
      }
    }catch(err){
      // Never strand a friend because an illustration or local animation failed.
      Music.endCue();console.error('Rat Trumps online animation',err);s=after;scene.hidden=true;scene.innerHTML='';
      for(const p of [0,1]){$('rat'+p).style.visibility='';$('rat'+p).style.zIndex='';for(const a of $('rat'+p).getAnimations())a.cancel()}
      render();
    }finally{
      if(!leaving&&active){animating=false;lastRender='';await acknowledge(g.id)}
    }
  }
  async function acknowledge(id){
    if(!active||leaving||!session)return;
    try{const data=await request('ack',{id});if(active&&!leaving)handle(data)}
    catch{networkBad=true;lastRender='';refresh();setTimeout(()=>{if(room?.gate?.id===id&&!room.gate.ack[room.seat])acknowledge(id)},1200)}
  }
  function endButtons(){
    const a=scene.querySelector('#endAgain'),b=scene.querySelector('#endMenu');
    if(!a||!b)return;
    a.textContent=t(mine()?.ready?'onlineWaitingReady':'onlineRematch');
    a.disabled=busy||!!room?.gate||!both()||mine()?.ready||networkBad;
    a.onclick=()=>action('ready');
    b.onclick=confirmLeave;b.disabled=false;
    if(other()?.ready&&!mine()?.ready)warn('onlinePeerReady');
  }
  function confirmLeave(){
    if(panel.open)return;
    showModal('<h2>'+t('onlineLeaveQuestion')+'</h2>',leave,'leaveMatch');
  }
  async function leave(){
    leaving=true;clearInterval(poller);stop();save();
    try{if(session)await request('leave')}catch{}
    session=null;save();
    // Refresh cancels any in-flight animations and returns to a clean splash.
    const url=new URL(location.href);url.searchParams.delete('room');location.replace(url);
  }
  function back(){
    if(session){confirmLeave();return;}
    active=onlineMode=false;clearInterval(poller);const u=new URL(location.href);u.searchParams.delete('room');history.replaceState(null,'',u);$('onlineLobby').hidden=true;$('landing').hidden=false;staticLabels();
  }
  $('landingOnline').onclick=open;
  $('onlineBack').onclick=back;
  $('onlineLanguage').onclick=()=>{L.toggle();staticLabels();labels()};
  $('createRoom').onclick=()=>action('create');
  $('joinRoom').onclick=()=>{const code=$('roomCode').value.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){status('onlineBadCode');return}action('join',{code})};
  $('onlineReady').onclick=()=>action('ready');
  $('onlineLeave').onclick=confirmLeave;
  $('copyInvite').onclick=async()=>{
    if(!session)return;const url=new URL(location.href);url.searchParams.set('room',session.code);
    try{await navigator.clipboard.writeText(url.href);status('onlineCopied')}
    catch{const field=$('inviteLink');field.hidden=false;field.value=url.href;field.focus();field.select();status('onlineCopyFallback')}
  };
  if(new URL(location.href).searchParams.has('room')||getSession())setTimeout(open,0);
  return {canConfirm,select,choose,cast,confirmLeave,endButtons,labels,open,view};
})();
