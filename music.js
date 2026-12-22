'use strict';
// Music is entirely local to this browser. Nothing waits for a song to download.
const Music=(()=>{
  const tracks={menu:'Moonlit-Hall',battle:'The-Rat-Court',victory:'Crowned',defeat:'Fallen-Crown',draw:'An-Unfinished-Tale'};
  const get=(key,fallback)=>{try{const v=localStorage.getItem('rat-trumps-'+key);return v===null||v===''||!Number.isFinite(Number(v))?fallback:Math.max(0,Math.min(1,Number(v)))}catch{return fallback}};
  const put=(key,v)=>{try{localStorage.setItem('rat-trumps-'+key,String(v))}catch{}};
  let volume=get('music-volume',.38),effects=get('effects-volume',.8),muted=get('master-muted',0)===1,stage='menu',unlocked=false,background=null,divine=null,cueActive=false;
  const available=typeof Audio==='function';
  const attempt=a=>{if(a&&a.paused)try{a.play()?.catch(()=>{})}catch{}};
  const create=(file,loop)=>{const a=new Audio();a.preload='none';a.loop=loop;a.src='music/'+file+'.mp3';return a};
  function sync(){
    if(!available||!unlocked)return;
    // Mute the media element immediately, even if a play request is pending.
    if(background)background.muted=muted;
    if(divine)divine.muted=muted;
    if(muted||document.hidden||volume===0){background?.pause();divine?.pause();return}
    if(!background){background=create(tracks[stage],true)}
    background.volume=volume*(cueActive?.17:1);
    attempt(background);
    if(cueActive&&divine){divine.volume=volume;attempt(divine)}
  }
  function unlock(){unlocked=true;sync()}
  function endCue(){cueActive=false;if(divine){divine.pause();divine=null}sync()}
  function setScene(next){
    if(!tracks[next]||next===stage)return;
    stage=next;cueActive=false;
    if(divine){divine.pause();divine=null}
    if(background){background.pause();background=null}
    sync();
  }
  function cue(){
    if(!available||!unlocked||muted||!volume||document.hidden)return;
    if(divine)divine.pause();
    divine=create('The-Heavens',false);cueActive=true;
    const current=divine;
    current.addEventListener('ended',()=>{if(divine===current)endCue()});
    current.addEventListener('error',()=>{if(divine===current)endCue()});
    sync();
  }
  function setVolume(v){volume=Math.max(0,Math.min(1,v));put('music-volume',volume);sync()}
  function setMuted(value){muted=Boolean(value);put('master-muted',muted?1:0);sync()}
  function setEffects(v){effects=Math.max(0,Math.min(1,v));put('effects-volume',effects)}
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('click',unlock);
  document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',sync);
  return {unlock,setScene,cue,endCue,setVolume,setEffects,setMuted,get muted(){return muted},get volume(){return volume},get effects(){return effects},get stage(){return stage},get cueActive(){return cueActive}};
})();
