'use strict';
// This player belongs to one browser only. Playing and changing music never wait on a server.
const Music=(()=>{
  const playlist=['Enchanted-Kingdom','The-Rat-Tavern','Rise-of-the-Rat-Gods'];
  const endings={victory:'Crowned',defeat:'Fallen-Crown',draw:'An-Unfinished-Tale'};
  function read(key){try{return localStorage.getItem('rat-trumps-'+key)}catch{return null}}
  function put(key,v){try{localStorage.setItem('rat-trumps-'+key,String(v))}catch{}}
  function number(key,fallback){
    const v=read(key);
    return v==null||v===''||!Number.isFinite(Number(v))?fallback:Math.max(0,Math.min(1,Number(v)));
  }
  let index=Math.max(0,playlist.indexOf(read('soundtrack')));
  let volume=number('music-volume',.38),effects=number('effects-volume',.8),muted=number('master-muted',0)===1;
  let stage='menu',unlocked=false,background=null,divine=null;
  const available=typeof Audio==='function';
  const file=()=>endings[stage]||playlist[index];
  const attempt=a=>{if(a&&a.paused)try{a.play()?.catch(()=>{})}catch{}};
  function create(name,loop){
    const a=new Audio();a.preload='none';a.loop=loop;a.src='music/'+name+'.mp3';return a;
  }
  // Release the previous MP3 and cancel any unfinished download when skipping.
  function release(a){
    if(!a)return;
    a.muted=true;a.pause();a.removeAttribute?.('src');a.load?.();
  }
  function sync(){
    if(!available||!unlocked)return;
    if(background)background.muted=muted;
    if(divine)divine.muted=muted;
    if(muted||document.hidden||volume===0){background?.pause();divine?.pause();return}
    if(!background)background=create(file(),true);
    // The older event tracks are about six decibels louder than the new scores.
    background.volume=volume*(endings[stage] ? .5 : 1)*(divine ? .17 : 1);
    attempt(background);
    if(divine){divine.volume=volume*.54;attempt(divine)}
  }
  function unlock(e){
    // A first tap on Next should not start downloading the previous track.
    if(e?.target?.closest?.('.track-skip'))return;
    if(!unlocked||background?.paused||divine?.paused){unlocked=true;sync()}
  }
  function next(){
    index=(index+1)%playlist.length;
    put('soundtrack',playlist[index]);
    if(!endings[stage]){release(background);background=null}
    unlocked=true;sync();
  }
  function endCue(){const old=divine;divine=null;release(old);sync()}
  function setScene(value){
    if(!['menu','battle','victory','defeat','draw'].includes(value)||value===stage)return;
    const oldFile=file();stage=value;
    const oldCue=divine;divine=null;release(oldCue);
    // Stay at the same point in the music when leaving the menu for a match.
    if(file()!==oldFile){release(background);background=null}
    sync();
  }
  function cue(){
    if(!available||!unlocked||muted||!volume||document.hidden)return;
    const old=divine;divine=null;release(old);
    const current=divine=create('The-Heavens',false);
    const finish=()=>{if(divine===current)endCue()};
    current.addEventListener('ended',finish);
    current.addEventListener('error',finish);
    sync();
  }
  function setVolume(v){volume=Math.max(0,Math.min(1,v));put('music-volume',volume);sync()}
  function setMuted(value){muted=Boolean(value);put('master-muted',muted?1:0);sync()}
  function setEffects(v){effects=Math.max(0,Math.min(1,v));put('effects-volume',effects)}
  for(const event of ['pointerdown','click','keydown'])document.addEventListener(event,unlock);
  document.addEventListener('visibilitychange',sync);
  return {unlock,next,setScene,cue,endCue,setVolume,setEffects,setMuted,
    get index(){return index},get muted(){return muted},get volume(){return volume},
    get effects(){return effects},get stage(){return stage},get cueActive(){return !!divine}};
})();
