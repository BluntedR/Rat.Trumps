'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const storage=new Map(),events={},players=[];
class FakeAudio{
 constructor(){this.paused=true;this.listeners={};players.push(this)}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
 addEventListener(k,f){this.listeners[k]=f}
}
const doc={hidden:false,addEventListener(k,f){events[k]=f}};
const ctx=vm.createContext({Audio:FakeAudio,document:doc,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
const run=s=>vm.runInContext(s,ctx);
run(read('music.js'));
assert.equal(players.length,0);
events.click();assert.equal(players.length,1);
const menu=players[0];assert.match(menu.src,/Moonlit-Hall/);assert(!menu.paused);assert(menu.loop);
run("Music.setScene('battle')");const battle=players[1];assert(menu.paused);assert.match(battle.src,/The-Rat-Court/);assert(!battle.paused);
run('Music.cue()');const cue=players[2];assert.match(cue.src,/The-Heavens/);assert(!cue.loop);assert(battle.volume<cue.volume);assert(!cue.paused);
cue.listeners.ended();assert(cue.paused);assert.equal(battle.volume,run('Music.volume'));
run('Music.setVolume(0)');assert(battle.paused);
run('Music.setVolume(.5)');assert(!battle.paused);assert.equal(battle.volume,.5);
run('Music.setEffects(.12)');assert.equal(battle.volume,.5);assert.equal(storage.get('rat-trumps-effects-volume'),'0.12');
run('Music.cue()');const cue2=players.at(-1);
run('Music.setMuted(true)');assert(battle.paused&&cue2.paused&&battle.muted&&cue2.muted);
assert.equal(run('Music.volume'),.5);assert.equal(run('Music.effects'),.12);
events.click();assert(battle.paused&&cue2.paused);
run('Music.setMuted(false)');assert(!battle.paused&&!cue2.paused&&!battle.muted&&!cue2.muted);
assert.equal(run('Music.volume'),.5);assert.equal(run('Music.effects'),.12);
run('Music.endCue()');assert.equal(battle.volume,.5);
run('Music.setMuted(true)');assert.equal(storage.get('rat-trumps-master-muted'),'1');
run("Music.setScene('victory')");assert(players.every(a=>a.paused));
run('Music.setMuted(false)');assert(!players.at(-1).paused);
run("Music.setScene('battle')");const currentBattle=players.at(-1);
doc.hidden=true;events.visibilitychange();assert(currentBattle.paused);doc.hidden=false;events.visibilitychange();assert(!currentBattle.paused);
for(const [scene,name] of [['victory','Crowned'],['defeat','Fallen-Crown'],['draw','An-Unfinished-Tale'],['menu','Moonlit-Hall']]){
 run('Music.setScene('+JSON.stringify(scene)+')');const a=players.at(-1);assert(a.src.includes(name));assert(!a.paused);assert(fs.existsSync(path.join(root,a.src)));
}
assert(players.slice(0,-1).every(a=>a.paused));
assert(!read('index.html').match(/id="landingGallery"[^>]*target="_blank"/));
assert(read('Gallery.html').includes('rat-gallery-back'));
assert(read('game.js').includes("e.source===frame.contentWindow"));
console.log('PASS: lazy music loading, transition, cue ducking, ended event, independent persisted volumes, visibility, same-tab gallery wiring.');
