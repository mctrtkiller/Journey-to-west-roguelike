/* The Eighty-First Trial: game flow. Connects run, rooms, foes, hero and ui. */
"use strict";
(function(){
const C=NB.combat,G=NB.game={state:"boot",paused:false,node:null};
const PLAY={fight:1,clear:1,boss:1,safe:1};
NB.live=()=>!G.paused&&(G.state in PLAY||G.state==="title"||G.state==="select"||G.state==="dead"||G.state==="victory");
NB.noControl=true;
let waves=[],waveN=0,rest=[],restT=0,pend=0,doors=[],guests=[],orb=null,busy=0,doorT=0,preview=null;
/* a kingdom without a song of its own yet borrows the one of the Black Rooster Kingdom */
const tune=(k,r)=>{const T=NB.kit&&NB.kit.audio&&NB.kit.audio.TRACKS;NB.audio.music(k+(T&&!T[k+r]?({6:3,7:6,8:4,10:5})[r]??0:r))};
const set=s=>{G.state=s;NB.emit("state",s)};
const load=node=>{C.clear();NB.fx.clear&&NB.fx.clear();if(NB.room)NB.room.dispose();NB.room=NB.rooms.build(node);NB.render.mood(NB.room.mood);if(!NB.render.warmed||NB.render.warmList.length)NB.render.warm();return NB.room};
const fadeTo=(f,s=.35)=>{if(G.fading)return;G.fading=true;NB.noControl=true;NB.render.fade(0,s);setTimeoutSafe(()=>{G.fading=false;f();NB.render.fade(1,.5)},s)};
/* a boss meeting is framed on the boss; afterwards the camera glides back to the hero */
let back=0;NB.on("frame",dt=>{const v=NB.render.view,o=v.override;if(!back)return;if(!o||!(G.state in PLAY)){back=0;return}back+=dt/.55;const f=NB.render.focus();if(back>=1){back=0;v.override=null;return}if(o.x0===undefined){o.x0=o.x;o.z0=o.z;o.d0=o.dist;o.p0=o.pitch}const k=back*back*(3-2*back);o.x=o.x0+(f.x-o.x0)*k;o.z=o.z0+(f.z-o.z0)*k;o.dist=o.d0+(v.now.dist-o.d0)*k;o.pitch=o.p0+(v.now.pitch-o.p0)*k});
const later=[];const setTimeoutSafe=(f,s)=>later.push({f,s});
NB.on("frame",dt=>{for(let i=later.length-1;i>=0;i--){later[i].s-=dt;if(later[i].s<=0){const f=later.splice(i,1)[0].f;try{f()}catch(x){NB.fail(x,"flow")}}}});
/* wait for the player to read, with the world stopped */
const hold=(open)=>{G.paused=true;NB.input.clear();open(()=>{G.paused=false;NB.input.clear()})};
G.hold=hold;
function say(key,ctx,then){const l=NB.run.story?NB.run.story(key,ctx||{}):[];if(!l||!l.length){then&&then();return}hold(done=>NB.ui.dialog(l,()=>{done();then&&then()}))}
G.say=say;

/* back to the camp with nobody on the road */
const camp=()=>{if(NB.hero){C.remove(NB.hero);NB.hero=null}NB.clearRunSubs();G.paused=false;G.ending=false;dropDoors();load({type:"hearth"});showHero(NB.save.lastClass);NB.ui.closeAll();NB.ui.hud(false);NB.audio.music("title");NB.render.view.follow=null};
G.toTitle=()=>fadeTo(()=>{camp();set("title");NB.render.view.override={x:0,y:1.1,z:0,dist:9,pitch:.3,yaw:-.25};NB.ui.title()},.2);
G.toSelect=()=>{if(G.state!=="title"&&G.state!=="select"){fadeTo(()=>{camp();G.state="title";G.toSelect()},.2);return}set("select");NB.ui.closeAll();NB.render.view.override=stageCam();NB.ui.select(NB.save.lastClass)};
/* the picture of the hero before the road: his face in the upper third, he himself in the middle between the two panels. D.wide of a hero: a step back and up for a tall weapon */
const stageCam=()=>{const r=preview&&preview.model.rig,q=r&&r.R,hc=(preview?preview.y:.16)+(q?q.hip+q.chest+q.neck+(r.hy||0)+.2*r.B.head.scale.y:1.4),w=r&&r.D.wide||[0,0],d=NB.clamp(3.1+hc*1.75,5.5,6.6)+w[0];return{x:.058*d,y:hc-.135*d+w[1],z:0,dist:d,pitch:.2,yaw:0}};
NB.on("frame",dt=>{const o=NB.render.view.override;if(G.state!=="select"||!o||!preview)return;const t=stageCam(),k=1-Math.exp(-9*Math.max(0,dt));for(const n of["x","y","z","dist","pitch","yaw"])o[n]+=(t[n]-o[n])*k});
function showHero(id){if(preview)C.remove(preview);const p=(NB.room.stage||{x:0,z:0,y:0});preview=C.entity({team:"none",untargetable:true,fixed:true,flying:true,name:"preview",model:NB.models.hero(id),x:p.x,z:p.z,y:p.y||0,face:0,cls:id});if(preview.model.rig)preview.model.rig.show=true;preview.model.play("idle")}
G.preview=(id,anim)=>{if(!preview||preview.cls!==id)showHero(id);if(anim)preview.model.play(anim,{dur:.7})};
/* the endless evening above the clouds (heaven.js) uses the state "fight", but has no waves, doors or rewards of its own here */
const inHeaven=()=>!!(NB.heaven&&NB.heaven.on);
G.startRun=(id,o={})=>fadeTo(()=>{
  NB.save.lastClass=id;NB.persist();if(preview){C.remove(preview);preview=null}if(NB.hero){C.remove(NB.hero);NB.hero=null}
  NB.clearRunSubs();NB.ui.closeAll();NB.render.view.override=null;G.paused=false;G.ending=false;
  NB.run.begin(id);const n=o.heaven?NB.heaven.node():NB.run.firstNode();const rm=load(n);const h=C.makeHero(id,rm.spawn);NB.run.recalc();h.hp=h.maxHp;NB.emit("runStart",{h});
  NB.ui.hud(true);begin(n);
},.4);
G.enter=node=>fadeTo(()=>{back=0;NB.render.view.override=null;const h=NB.hero;dropDoors();const rm=load(node);h.x=rm.spawn.x;h.z=rm.spawn.z;h.face=Math.PI;h.kx=h.kz=0;h.cast=null;h.lock=0;C.cleanse(h);NB.render.snap();begin(node)});
function begin(node){
  G.node=node;NB.noControl=false;NB.input.clear();NB.emit("roomStart",{node});
  if(node.type==="heaven"){waves=[];rest=[];pend=0;set("fight");NB.heaven.begin();return}
  if(node.type==="boss"){
    set("boss");tune("boss",node.region);
    const id=NB.foes.boss(node.region),s=NB.room.bossSpawn||{x:0,z:-NB.room.d/4};G.boss=NB.foes.spawn(id,s.x,s.z,{boss:true});waves=[];pend=0;
    G.boss.inv=1;const h=NB.hero,v=NB.render.view;back=0;v.override={x:s.x,z:s.z-.6,dist:16.5,pitch:.74};say("boss",{region:node.region,classId:h.cls},()=>{back=.0001;G.boss.inv=Math.max(G.boss.inv,1);NB.ui.banner(G.boss.name,G.boss.title||"",{boss:true});NB.audio.sfx("bossRoar")});
  }else if(node.type==="rest"||node.type==="shop"||node.type==="event"){node.guests=[node.type];set("clear");openDoors()}   /* no maps of their own any more: only tests ask for one */
  else{set("fight");tune("region",node.region);waves=NB.foes.waves(node);waveN=0;rest=[];pend=.9;if(NB.run.state.index===0)say("region",{region:node.region,classId:NB.hero.cls},()=>{NB.ui.banner((NB.run.places||[])[node.region]||NB.room.name||"",(NB.run.subs||[])[node.region]||NB.room.sub||"");if(NB.run.pos(node)===0&&NB.ui.stronger)NB.ui.stronger(NB.run.news().concat(NB.run.state.gifts||[]))})}
}
function spawnWave(){
  const w=waves[waveN++];if(!w)return;
  NB.emit("wave",{n:waveN,of:waves.length});
  /* a wave comes in two groups: the second when half of the first is down. So the ground is never crowded and never empty */
  const n=w.length>5?Math.ceil(w.length*.85):w.length;w.sort((a,b)=>(b.elite?1:0)-(a.elite?1:0));rest=w.slice(n);restT=0;group(w.slice(0,n));
}
/* a group comes out of the ground at the same moment and from all sides: every next one takes the place that is furthest in angle from the others, and not too far away to strike */
function places(n){const h=NB.hero,l=[];for(let i=0;i<n;i++){let b=null,bs=-1e9;for(let k=0;k<9;k++){const p=NB.room.spawnPoint(h),a=NB.ang(h,p),d=NB.dist(h,p);let g=Math.PI,near=9;for(const o of l){g=Math.min(g,Math.abs(NB.wrap(o.a-a)));near=Math.min(near,Math.hypot(o.x-p.x,o.z-p.z))}const s=g*1.4-Math.abs(d-6.5)*.45-(near<1.8?4:0);if(s>bs){bs=s;b={x:p.x,z:p.z,a}}}l.push(b)}return l}
function group(w){
  const at=places(w.length);
  w.forEach((f,i)=>{const p=at[i],q=C.free(p.x,p.z,.9);NB.fx.spawn(q.x,q.z,{region:G.node.region,dur:.8});C.after(.75+(i%3)*.05,()=>{if(G.state!=="fight")return;/* whoever ran onto the mark: the foe comes up a step beside him, not in him */const h=NB.hero,d=NB.dist(h,q);if(d<2.4){const a=d>.1?NB.ang(h,q):h.face+Math.PI,o=C.free(h.x+Math.sin(a)*2.4,h.z+Math.cos(a)*2.4,.9);q.x=o.x;q.z=o.z}NB.foes.spawn(f.type,q.x,q.z,{elite:f.elite})})});
  busy=1;
}
const foesUp=()=>NB.ents.reduce((a,e)=>a+(e.alive&&e.team==="foe"&&!e.ignoreClear&&!e.add?1:0),0);
const foesLeft=()=>NB.ents.some(e=>e.alive&&e.team==="foe"&&!e.ignoreClear);
function clear(){
  set("clear");const node=G.node;NB.emit("roomClear",{node});
  NB.audio.sfx("clear");NB.slowmo(.35,.5);for(const p of C.shots.slice())if(p.team==="foe")p.range=0;for(const q of C.teles.slice())C.dropTele(q);
  const go=()=>{let r=null;try{r=NB.run.rewardFor(node)}catch(x){NB.fail(x,"reward")}if(!r){openDoors();return}const p=orbSpot();orb={x:p.x,z:p.z,r,node,fx:NB.fx.column?NB.fx.column(p.x,p.z,{school:r.school||"radiant",reward:true}):null}};
  C.after(node.type==="boss"?2.4:.5,()=>{if(node.type==="boss"&&node.last){finish(true);return}if(node.type==="boss"&&NB.hero)say("after",{region:node.region,classId:NB.hero.cls},go);else go()});
  if(node.type==="boss"&&node.last)NB.run.end(true);
}
/* the light of the reward comes down a few steps from the hero, on the way to the doors, never behind a wall or over a gap */
function orbSpot(){
  const h=NB.hero,E=NB.room.exits;let x=0,z=0;for(const e of E){x+=e.x/E.length;z+=e.z/E.length}const a0=Math.atan2(x-h.x,z-h.z);
  for(const l of[3,2.2,1.6])for(const k of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.14]){const a=a0+k;let ok=true;for(let q=.4;q<=l+.3&&ok;q+=.35){const u=h.x+Math.sin(a)*q,v=h.z+Math.cos(a)*q;ok=NB.room.clear?NB.room.clear(u,v,.45):C.onFloor(u,v,.4)}const px=h.x+Math.sin(a)*l,pz=h.z+Math.cos(a)*l;if(ok&&!E.some(e=>Math.hypot(e.x-px,e.z-pz)<2.9))return{x:px,z:pz}}
  return C.free(h.x,h.z,.8);
}
function openReward(o){
  orb=null;o.fx&&o.fx.end&&o.fx.end();NB.audio.sfx("reward");
  hold(done=>{const f=c=>{try{if(c&&c.apply)c.apply();NB.run.recalc()}catch(x){NB.fail(x,"reward")}done();NB.emit("rewarded",{choice:c});openDoors()};
    NB.ui.reward(o.r,f)});
}
function openDoors(){const n=NB.run.nextDoors();if(!n||!n.length){finish(true);return}const ex=NB.room.exits,order=n.length===1?[Math.min(1,ex.length-1)]:n.length===2?[0,ex.length-1]:[0,1,2];doors=n.slice(0,ex.length).map((node,i)=>{const e=ex[order[i]]||ex[i];const h=NB.hero,d={x:e.x,z:e.z,ang:e.ang||0,node,open:0,ready:Math.hypot(h.x-e.x,h.z-e.z)>1.8};d.fx=NB.room.openExit?NB.room.openExit(ex.indexOf(e),node):null;return d});G.doors=doors;doorT=.35;NB.audio.sfx("doors");callGuests();NB.emit("doors",doors)}
/* who comes to a map that is won: each stands on a mat near the doors. Step onto the mat and the page opens, walk past and nothing happens */
function callGuests(){
  G.guests=guests=[];const h=NB.hero,l=NB.run.guests?NB.run.guests(G.node):[];if(!l.length||!NB.room.visitorSpots)return;
  try{const p=NB.room.visitorSpots(l.length,h,doors);l.forEach((v,i)=>{const q=p[i];if(q)guests.push(Object.assign(v,NB.room.visitor(v.kind,q.x,q.z,h),{r:null,told:false,done:false,ready:Math.hypot(h.x-q.x,h.z-q.z)>1.6}))})}catch(x){NB.fail(x,"visitors")}
}
function visit(v){
  v.ready=false;NB.audio.sfx("reward",{vol:.6});const open=()=>hold(done=>{
    const r=v.kind==="shop"&&v.r||(v.r=NB.run.rewardFor(v.node)),f=c=>{try{if(c&&c.apply)c.apply();NB.run.recalc()}catch(x){NB.fail(x,"visitor")}done();if(v.kind==="event"||v.kind==="rest"&&c){v.done=true;NB.emit("rewarded",{choice:c})}};
    if(!r)done();else if(r.shop)NB.ui.shop(r,()=>f(null));else if(r.kitchen&&NB.ui.kitchen)NB.ui.kitchen(r,f);else NB.ui.reward(r,f)});
  if(v.told)open();else{v.told=true;say(v.kind,{node:v.node,classId:NB.hero.cls},open)}
}
function dropDoors(){doors=[];G.doors=doors;G.guests=guests=[];if(orb&&orb.fx&&orb.fx.end)orb.fx.end();orb=null}
G.getOrb=()=>orb;
/* the result is saved in the same moment, the scene and the screens come after it: a closed page loses nothing */
function finish(win){
  if(G.state==="over"||G.ending)return;G.ending=true;const sum=inHeaven()?NB.heaven.end():NB.run.end(win);win=!!sum.win;NB.persist();NB.noControl=true;set(win?"victory":"dead");
  if(win&&NB.hero&&NB.hero.alive)NB.hero.model.play("victory",{loop:true});
  setTimeoutSafe(()=>say(sum.heaven?"heaven":win?"victory":"death",{classId:sum.classId,summary:sum},()=>{G.paused=true;set("over");NB.ui.over(sum)}),win?1.6:1.7);
}
G.pause=note=>{if(G.paused||!(G.state in PLAY)||G.fading)return;hold(done=>{G.closePause=()=>{G.closePause=null;NB.ui.closeAll();done()};NB.ui.pause(G.closePause,typeof note==="string"?note:"")})};
/* turning back: merit for what was done, no lesson */
G.abandon=()=>{G.closePause=null;NB.ui.closeAll();const sum=inHeaven()?NB.heaven.end("turned"):NB.run.end(false,"turned");NB.persist();NB.noControl=true;if(!sum.shards&&!sum.heaven){G.paused=false;G.toTitle();return}G.ending=true;G.paused=true;set("over");NB.ui.over(sum)};
NB.on("key",k=>{if(k==="Escape"&&NB.lock&&!G.paused){C.setLock(null);return}if(k==="Escape"||k==="KeyP"){if(G.closePause)G.closePause();else G.pause()}if(k==="KeyM"){const o=NB.save.options;if(o.music||o.sfx){G.mem=[o.music,o.sfx];o.music=o.sfx=0}else[o.music,o.sfx]=G.mem||[.6,.8];NB.audio.volume();NB.persist()}});
NB.on("blur",()=>{if(!NB.manual)G.pause()});
/* ---- gamepad ---- */
NB.on("padlost",()=>{const f=()=>G.pause("The controller is gone. Plug it in again, or go on with the keys.");if(G.fading)setTimeoutSafe(f,1);else f()});
/* lock on: the nearest foe in the direction of the aim. x,z: the stick was pushed aside, the next foe on that side of the locked one */
NB.on("padlock",o=>{
  const h=NB.hero;if(!h||!h.alive||NB.noControl||G.paused)return;if(o.free){C.setLock(null);h.tabbed=[];return}
  if(o.x!==undefined&&NB.lock){const L=NB.lock,w=Math.atan2(o.x,o.z);let b=null,m=1e9;for(const e of C.foesOf("hero")){if(e===L||NB.dist(e,h)>(e.boss?40:17))continue;const k=Math.abs(NB.wrap(NB.ang(L,e)-w));if(k>1.15)continue;const q=NB.dist(L,e)*(1+k);if(q<m){m=q;b=e}}if(b)C.setLock(b);return}
  const a=NB.input.padAim||{x:Math.sin(h.face),z:Math.cos(h.face)},w=Math.atan2(a.x,a.z),far=e=>NB.dist(e,h)*(1+Math.abs(NB.wrap(NB.ang(h,e)-w))*1.3),l=C.foesOf("hero").filter(e=>NB.dist(e,h)<(e.boss?40:17)).sort((p,q)=>far(p)-far(q));
  if(!l.length){C.setLock(null);return}if(!NB.lock)h.tabbed=[];h.tabbed=(h.tabbed||[]).filter(e=>l.includes(e));let n=l.find(e=>!h.tabbed.includes(e)&&e!==NB.lock);if(!n){h.tabbed=[];n=l.find(e=>e!==NB.lock)||l[0]}h.tabbed.push(n);C.setLock(n)});
/* rumble: a tick for a critical hit, a blow for a hard hit */
let rumT=0;NB.on("damage",e=>{const h=NB.hero;if(!h||!NB.input.pad)return;if(e.tgt===h){const k=(e.dealt||0)/h.maxHp;if(k>.05&&e.kind!=="dot")NB.input.rumble(140+k*500,NB.clamp(.35+k*2,0,1),.5)}else if(e.crit&&e.src===h&&e.kind!=="dot"&&NB.time-rumT>.14){rumT=NB.time;NB.input.rumble(55,.12,.55)}});
NB.on("death",e=>{if(e.ent===NB.hero){NB.input.rumble(420,1,.8);NB.render.shake(1);NB.slowmo(.3,1.2);finish(false)}else if(e.ent.boss){NB.hitstop(.14);NB.slowmo(.25,1.4);NB.render.shake(1);if(inHeaven())return;if(NB.foes.kingsLeft&&NB.foes.kingsLeft())return;for(const f of NB.ents.slice())if(f.alive&&f.team==="foe"&&!f.boss)C.kill(f,null)}});
NB.system("flow",dt=>{
  const h=NB.hero;if(!h||!h.alive)return;
  if(NB.run.state)NB.run.state.time+=dt;
  if(G.state==="fight"&&!inHeaven()){busy-=dt;if(pend>0){pend-=dt;if(pend<=0)spawnWave()}else if(rest.length&&busy<=0&&((restT+=dt)>22||foesUp()<=1+(rest.length>2))){const l=rest;rest=[];group(l)}else if(busy<=0&&!rest.length){if(waveN<waves.length){if(foesUp()<=1)spawnWave()}else if(!foesLeft())clear()}/* the next wave comes while the last foe still stands: no empty ground in the middle of a fight */}
  else if(G.state==="boss"){if(G.boss&&!G.boss.alive){const n=NB.foes.kingsLeft?NB.foes.kingsLeft():0;if(!n)clear();else{const k=NB.ents.find(e=>e.alive&&e.boss&&e.team==="foe");if(k)G.boss=k}}}
  else if(G.state==="clear"){
    if(orb&&Math.hypot(h.x-orb.x,h.z-orb.z)<1.3)openReward(orb);
    if(!orb)for(const v of guests){if(v.done||G.fading)continue;const q=Math.hypot(h.x-v.x,h.z-v.z);if(!v.ready){if(q>1.7)v.ready=true}else if(q<.95){visit(v);return}}
    if(doorT>0)doorT-=dt;else for(const d of doors){const q=Math.hypot(h.x-d.x,h.z-d.z);if(!d.ready){if(q>1.8)d.ready=true}else if(q<1.5&&!G.fading){NB.audio.sfx("travel");G.enter(d.node);break}}   /* who stands in a door when it opens is not pulled through: step out first */
  }
},70);
NB.render.fadeNow(0);NB.render.mood({});
try{NB.audio.init()}catch(x){NB.fail(x,"audio")}
G.fading=false;NB.start();G.toTitle();
})();
