// Test fixture only. This is not a production server; use rat-game.php for real matches.
const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm');
const root=path.join(__dirname,'..'),{RATS,Rules:R}=vm.runInNewContext(fs.readFileSync(path.join(root,'pack.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'rules.js'),'utf8')+'\n;({RATS,Rules})');
const clone=x=>JSON.parse(JSON.stringify(x));
let s=null,rev=0,gate=null,ready=[false,false],players=[null,null],remaining=0,duration=0,tick=Date.now(),left=false;
const token=['a'.repeat(48),'b'.repeat(48)],code='ABC234';
function view(x,p){if(!x)return null;const v=clone(x);v.decks=v.decks.map((d,i)=>d.map((c,j)=>j===0&&(i===p||x.phase==='result')?c.id:null));v.pot=v.pot.map(()=>null);v.hands[1-p]=v.hands[1-p].map(k=>k?true:null);v.allowed=x.hands[p].filter(k=>R.can(x,p,k)&&!(k==='DoubleDown'&&x.phase==='choose'));return v}
function snapshot(p){let g=gate?{...gate,before:view(gate.before,p),details:{...gate.details}}:null;if(g&&g.details.p!==p)delete g.details.peek;return {code,seat:p,rev,game:view(s,p),gate:g,remaining,duration,players:players.map((x,i)=>x?{online:true,ready:ready[i]}:null),left}}
function phase(){rev++;duration=remaining=s.phase==='choose'?45000:s.phase==='reaction'?7000:s.phase==='forced'?6000:s.phase==='result'?2200:0;tick=Date.now()}
function event(kind,before,details={}){phase();gate={kind,id:rev,before,details,ack:[false,false]}}
function update(){const now=Date.now(),diff=now-tick;tick=now;if(!s||gate||left||s.fin)return;remaining=Math.max(0,remaining-diff*4);if(remaining)return;const before=clone(s);
 if(s.phase==='reaction'){R.resolve(s);event('reveal',before)}
 else if(s.phase==='result'){const record={outcome:s.outcome,selected:s.selected,winner:s.winner,plan:R.settlement(s),portraits:s.decks.map(d=>d[0].id)};R.collect(s);s.last=record;if(s.phase==='thinking')s.phase='choose';event('collect',before)}
 else if(s.phase==='forced'){s.phase='reaction';phase()}
}
function api(d){update();let p=token.indexOf(d.token);if(d.action==='health')return{ok:true,version:'1.0'};
 if(d.action==='create'){players[0]=true;return{ok:true,token:token[0],room:snapshot(0)}}
 if(d.action==='join'){players[1]=true;rev++;return{ok:true,token:token[1],room:snapshot(1)}}
 if(p<0)return{ok:false,error:'badToken'};
 if(d.action==='poll')return{ok:true,room:snapshot(p)};
 if(d.action==='leave'){left=true;return{ok:true}}
 if(d.action==='ack'){if(gate&&d.id===gate.id){gate.ack[p]=true;if(gate.ack.every(Boolean)){gate=null;rev++;tick=Date.now()}}return{ok:true,room:snapshot(p)}}
 if(d.rev!==rev)return{ok:true,error:'stale',room:snapshot(p)};
 if(d.action==='ready'){ready[p]=true;if(ready.every(Boolean)){ready=[false,false];s=R.game();s.matchId=require('node:crypto').randomBytes(16).toString('hex');s.decks=[RATS.slice(0,16),RATS.slice(16)];s.hands=[['Foresight','DoubleDown','RoyalChallenge'],['Pickpocket','Sabotage','Reinforcements']];event('deal',null)}else rev++}
 if(d.action==='choose'&&p===s.turn&&s.phase==='choose'){s.selected=d.attribute;s.phase='reaction';phase()}
 if(d.action==='cast'&&R.can(s,p,d.spell)){const before=clone(s),slot=s.hands[p].indexOf(d.spell),eff=R.cast(s,p,d.spell);if(s.phase==='thinking')s.phase='choose';event('cast',before,{p,k:d.spell,slot,stolen:eff.stolen?.id,peek:d.spell==='Foresight'?s.decks[1-p][0].id:undefined})}
 return{ok:true,room:snapshot(p)};
}
http.createServer((req,res)=>{
 if(req.url==='/fixture-ending'&&req.method==='POST'){
   const winner=RATS[30],loser=RATS[0],matchId=s.matchId;s=R.game();s.matchId=matchId;s.decks=[[winner,...RATS.filter(c=>c!==winner&&c!==loser)],[loser]];
   s.turn=0;s.phase='reaction';s.selected=0;s.hands=[[null,null,null],[null,null,null]];const before=clone(s);
   R.resolve(s);event('reveal',before);res.end('ok');return;
 }
 if(req.url==='/rat-game.php'){let body='';req.on('data',d=>body+=d);req.on('end',()=>{try{res.setHeader('content-type','application/json');res.end(JSON.stringify(api(JSON.parse(body))))}catch(e){console.error(e);res.statusCode=500;res.end('{}')}});return}
 const file=path.join(root,new URL(req.url,'http://localhost').pathname==='/'?'index.html':decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root)||!fs.existsSync(file)){res.statusCode=404;res.end();return}
 const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp'})[ext]||'application/octet-stream');fs.createReadStream(file).pipe(res);
}).listen(0,'127.0.0.1',function(){console.log(this.address().port)});
