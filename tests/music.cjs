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
const menu=players[0];assert.match(menu.src,/Enchanted-Kingdom/);assert(!menu.paused);assert(menu.loop);
menu.currentTime=12.31;
run("Music.setScene('battle')");const battle=menu;assert.equal(players.length,1);assert(!menu.paused);assert.equal(menu.currentTime,12.31);
run("Music.setScene('menu');Music.setScene('battle')");assert.equal(players.length,1);
run('Music.cue()');const cue=players.at(-1);assert.match(cue.src,/The-Heavens/);assert(!cue.loop);assert(battle.volume<cue.volume);assert(!cue.paused);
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
for(const [scene,name] of [['victory','Crowned'],['defeat','Fallen-Crown'],['draw','An-Unfinished-Tale'],['menu','Enchanted-Kingdom']]){
 run('Music.setScene('+JSON.stringify(scene)+')');const a=players.at(-1);assert(a.src.includes(name));assert(!a.paused);assert(fs.existsSync(path.join(root,a.src)));
}
assert(players.slice(0,-1).every(a=>a.paused));
assert(!read('index.html').match(/id="landingGallery"[^>]*target="_blank"/));
assert(read('Gallery.html').includes('rat-gallery-back'));
assert(read('game.js').includes("e.source===frame.contentWindow"));
// Cycle the three scores and test one active music element at a time.
for(const [index,name] of [[1,'The-Rat-Tavern'],[2,'Rise-of-the-Rat-Gods'],[0,'Enchanted-Kingdom']]){
 run('Music.next()');assert.equal(run('Music.index'),index);
 assert.equal(players.at(-1).src,'music/'+name+'.mp3');assert(!players.at(-1).paused);
 assert(players.slice(0,-1).every(a=>a.paused));assert(fs.existsSync(path.join(root,players.at(-1).src)));
 assert.equal(storage.get('rat-trumps-soundtrack'),name);
}
run("Music.setScene('battle');Music.cue()");const heavens=players.at(-1);
run('Music.next()');assert(!heavens.paused);assert(players.at(-1).volume<heavens.volume);
run('Music.endCue()');assert(heavens.paused);assert.equal(players.at(-1).volume,.5);
run('Music.setMuted(true)');const n=players.length;run('Music.next()');
assert.equal(players.length,n);assert(players.every(a=>a.paused));
run('Music.setMuted(false)');assert(!players.at(-1).paused);assert.match(players.at(-1).src,/Rise-of-the-Rat-Gods/);
run("Music.setScene('victory');Music.setScene('battle')");assert.match(players.at(-1).src,/Rise-of-the-Rat-Gods/);
const fresh=vm.createContext({document:doc,localStorage:ctx.localStorage,Audio:FakeAudio});
vm.runInContext(read('music.js'),fresh);assert.equal(vm.runInContext('Music.index',fresh),2);
const noStore=vm.createContext({document:doc});vm.runInContext(read('music.js'),noStore);
assert.equal(vm.runInContext('Music.next();Music.index',noStore),1);
console.log('PASS: track cycle, on-demand loading, persistence, mute, menu continuity, cues, ending and rematch.');
console.log('PASS: lazy music loading, transition, cue ducking, ended event, independent persisted volumes, visibility, same-tab gallery wiring.');
