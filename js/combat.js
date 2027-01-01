/* The Eighty-First Trial: combat rules. Entities, statuses, damage, casting, projectiles, zones, telegraphs, minions. */
"use strict";
(function(){
let nid=1;
NB.ents=[];NB.hero=null;NB.room=null;NB.target=null;
const shots=[],zones=[],teles=[],timers=[];
const C=NB.combat={shots,zones,teles};
const safe=(f,w,...a)=>{if(!f)return;try{return f(...a)}catch(x){NB.fail(x,w)}};

/* ---- entities ---- */
C.entity=o=>{
  const e=Object.assign({id:nid++,team:"foe",name:"",x:0,z:0,y:0,face:0,r:.5,hp:10,maxHp:10,shield:0,speed:4,alive:true,mass:1,statuses:[],cast:null,lock:0,moveMul:1,kx:0,kz:0,mvx:0,mvz:0,inv:0,h:1.8,base:{}},o);
  if(e.model){NB.scene.add(e.model.root);e.model.root.position.set(e.x,e.y,e.z)}
  NB.ents.push(e);return e;
};
C.remove=e=>{const i=NB.ents.indexOf(e);if(i>=0)NB.ents.splice(i,1);if(e.bodies)for(const m of e.bodies)if(m!==e.model){safe(m.dispose,"dispose");NB.scene.remove(m.root)}if(e.model){safe(e.model.dispose,"dispose");NB.scene.remove(e.model.root)}if(NB.target===e)NB.target=null;e.gone=true};
C.foesOf=t=>NB.ents.filter(e=>e.alive&&e.team!==t&&!e.untargetable);
C.alliesOf=t=>NB.ents.filter(e=>e.alive&&e.team===t);
/* shape queries, opposing team of `team` */
C.circle=(team,x,z,r)=>C.foesOf(team).filter(e=>Math.hypot(e.x-x,e.z-z)<=r+e.r);
C.cone=(team,x,z,ang,arc,len)=>C.foesOf(team).filter(e=>{const d=Math.hypot(e.x-x,e.z-z);if(d>len+e.r)return false;if(d<e.r+.4)return true;return Math.abs(NB.wrap(Math.atan2(e.x-x,e.z-z)-ang))<=arc/2+Math.asin(Math.min(1,e.r/d))});
C.line=(team,x,z,ang,len,w)=>C.foesOf(team).filter(e=>{const dx=e.x-x,dz=e.z-z,s=Math.sin(ang),c=Math.cos(ang),a=dx*s+dz*c,b=Math.abs(dx*c-dz*s);return a>-e.r&&a<len+e.r&&b<w/2+e.r});
C.nearest=(team,x,z,max=99,skip)=>{let b=null,m=max;for(const e of C.foesOf(team)){if(skip&&skip.includes(e))continue;const d=Math.hypot(e.x-x,e.z-z)-e.r;if(d<m){m=d;b=e}}return b};

/* ---- statuses. mods multiply: speed,dealt,taken,haste; add: crit ---- */
const D=NB.statuses={};
NB.defStatus=(id,d)=>{D[id]=Object.assign({id,name:id,glyph:"spiral",school:"steel",harmful:true,dur:4,maxStacks:1},d)};
[["burn",{name:"Burning",glyph:"flame",school:"ember",dur:4,maxStacks:5,every:.5,dot:3}],["bleed",{name:"Bleeding",glyph:"drop",school:"steel",dur:5,maxStacks:5,every:.5,dot:3}],["venom",{name:"Envenomed",glyph:"vial",school:"venom",dur:6,maxStacks:8,every:1,dot:4}],["blight",{name:"Blighted",glyph:"skull",school:"hollow",dur:8,maxStacks:3,every:1,dot:7}],
 ["chill",{name:"Chilled",glyph:"shard",school:"rime",dur:3,mods:{speed:.6}}],["broken",{name:"Broken",glyph:"star",school:"radiant",dur:3.2,stun:true,mods:{taken:1.6}}],["freeze",{name:"Frozen",glyph:"shard",school:"rime",dur:1.6,stun:true}],["stun",{name:"Stunned",glyph:"star",school:"steel",dur:1.2,stun:true}],["root",{name:"Rooted",glyph:"roots",school:"verdant",dur:2,root:true}],["sleep",{name:"Asleep",glyph:"moon",school:"hollow",dur:4,stun:true,sleep:true}],["charm",{name:"Confused",glyph:"spiral",school:"glass",dur:4,charm:true,mods:{speed:.85}}],["reel",{name:"Staggered",glyph:"star",school:"steel",dur:1,mods:{speed:.45}}],["silence",{name:"Silenced",glyph:"rune",school:"hollow",dur:2,silence:true}],["fear",{name:"Afraid",glyph:"eye",school:"hollow",dur:2,fear:true}],
 ["mark",{name:"Marked",glyph:"eye",school:"steel",dur:6,mods:{taken:1.2}}],["weaken",{name:"Weakened",glyph:"tear",school:"hollow",dur:5,mods:{dealt:.75}}],
 ["haste",{name:"Quickened",glyph:"wing",school:"gale",dur:6,harmful:false,mods:{haste:1.3}}],["swift",{name:"Fleet",glyph:"foot",school:"gale",dur:3,harmful:false,mods:{speed:1.35}}],["might",{name:"Emboldened",glyph:"fist",school:"ember",dur:8,harmful:false,mods:{dealt:1.25}}],["fortify",{name:"Steadfast",glyph:"shield",school:"steel",dur:5,harmful:false,mods:{taken:.6}}],["regen",{name:"Mending",glyph:"heart",school:"verdant",dur:6,harmful:false,every:1,hot:5}],["veil",{name:"Unseen",glyph:"cloak",school:"hollow",dur:4,harmful:false,veil:true}]
].forEach(([i,d])=>NB.defStatus(i,d));
C.status=(t,id,o={})=>{
  const d=D[id];if(!d||!t.alive)return null;
  if(t.boss&&id!=="broken"&&(d.stun||d.fear||d.root)){if(!t.stagger)return null}
  /* the hero stays free: common foes only slow him, elites and demon kings may hold him, briefly and seldom */
  if(t===NB.hero&&(d.stun||d.fear||d.root||d.charm||d.silence)&&o.src&&o.src.team==="foe"){const now=NB.time,rest=now-(t.heldAt??-99);
    if(!(o.src.boss||o.src.elite)||rest>.1&&rest<C.HOLD[1])return C.status(t,"chill",Object.assign({},o,{dur:C.HOLD[2]}));
    if(!(rest>=0&&rest<=.1))t.heldAt=now;o=Object.assign({},o,{dur:Math.min(o.dur??d.dur,C.HOLD[0])})}
  if(t.plate>0&&(d.stun||d.fear||d.root)){if(t.cast&&C.interrupt(t,true))C.crack(t,t.plateMax*C.PERFECT[2]);return null}
  if(d.harmful&&t.inv>0)return null;
  let s=t.statuses.find(s=>s.id===id);const dur=o.dur??d.dur;
  if(s){s.t=Math.max(s.t,dur);s.dur=Math.max(s.dur,dur);s.stacks=Math.min(o.maxStacks||d.maxStacks,s.stacks+(o.stacks||1));if(o.power)s.power=Math.max(s.power,o.power)}
  else{s={id,def:d,t:dur,dur,stacks:Math.min(o.maxStacks||d.maxStacks,o.stacks||1),power:o.power||1,src:o.src||null,tk:d.every||0};t.statuses.push(s);safe(d.onApply,id,t,s)}
  s.src=o.src||s.src;if(d.stun||d.fear)C.interrupt(t,true);
  NB.emit("status",{tgt:t,s,src:s.src});return s;
};
/* control: hold, sleep, fear, charm, lift, root, stun, freeze ... for every hero under the same rules. Foes give way less each time (full, 60%, 35% within 9 seconds),
   elites 70%. Demon kings are never held: they stagger for a moment, once in 6 seconds. Returns the status, or null */
C.control=(t,id,dur,o={})=>{if(!t||!t.alive||t.untargetable)return null;const now=NB.time;
  if(t.plate>0)return C.status(t,"stun",{src:o.src||NB.hero});   /* armor: only the cast breaks, and with it a piece of the armor. Does not count as a hold */
  if(t.boss&&!t.stagger){if(now<(t.reelAt||0))return null;t.reelAt=now+6;return C.status(t,"reel",{dur:Math.min(1.2,.5+dur*.2),src:o.src||NB.hero})}
  const n=t.ctlT>now?t.ctlN||0:0,d=dur*[1,.6,.35][Math.min(2,n)]*(t.elite?.7:1);t.ctlN=n+1;t.ctlT=now+9;
  if(id==="lift"){return C.lift(t,o.high,Math.min(1.1,d))?C.has(t,"stun"):C.status(t,"stun",{dur:d,src:o.src||NB.hero})}
  const s=C.status(t,id,Object.assign({src:NB.hero},o,{dur:d}));if(s&&s.t>d)s.t=s.dur=d;if(s&&(id==="charm"||id==="root"))C.interrupt(t,true);return s};
/* a sleeper wakes from the first blow, and that blow counts half as much again */
NB.on("preDamage",e=>{if(e.src&&e.src.team==="hero"&&e.kind!=="dot"&&e.amount>0&&C.has(e.tgt,"sleep"))e.amount*=1.5});
NB.on("damage",e=>{if(e.tgt.statuses.length&&C.has(e.tgt,"sleep"))C.cleanse(e.tgt,"sleep")});
/* confused foes go for each other: their blows are the hero's gain */
function confused(e,dt){let b=null,m=1e9;for(const f of NB.ents){if(f===e||!f.alive||f.team!==e.team||!f.foe||f.untargetable)continue;const d=NB.dist(e,f);if(d<m){m=d;b=f}}
  if(!b){const a=NB.time*2.2+e.id;e.mvx=Math.sin(a)*.6;e.mvz=Math.cos(a)*.6;e.face=a;return}
  const a=NB.ang(e,b),near=m<e.r+b.r+.7;e.face=NB.turn(e.face,a,10*dt);e.mvx=near?0:Math.sin(a);e.mvz=near?0:Math.cos(a);e.chT=(e.chT||0)-dt;
  if(near&&e.chT<=0){e.chT=.9;safe(()=>e.model.play("attack1",{dur:.4}),"confused");C.after(.18,()=>{if(e.alive&&b.alive)C.damage(NB.hero,b,55,{school:"glass",kind:"proc",knock:4,from:e,tags:{confused:true}})})}}
C.has=(e,id)=>e.statuses.find(s=>s.id===id)||null;
C.cleanse=(e,id)=>{e.statuses=e.statuses.filter(s=>{const k=id?s.id===id:s.def.harmful;if(k)safe(s.def.onExpire,s.id,e,s);return!k})};
C.mod=(e,k)=>{let v=1;for(const s of e.statuses){const m=s.def.mods&&s.def.mods[k];if(m!==undefined)v*=s.def.maxStacks>1&&s.def.stackMods?Math.pow(m,s.stacks):m}return v};
C.flag=(e,k)=>e.statuses.some(s=>s.def[k]);
C.stunned=e=>C.flag(e,"stun");

/* ---- damage and healing. NB.hero.mods is filled by run.js ---- */
const HM=()=>({dmg:1,crit:.15,critMul:2,haste:1,speed:1,cdr:0,armor:0,leech:0,heal:1,gain:1,area:1,slot:[1,1,1,1,1,1,1,1,1],school:{},dashes:2,dot:1,minion:1,luck:0});
C.baseMods=HM;
/* health, shield and damage are kept in tenths: shown ten times larger, a number may end in any digit and nothing lives on with a crumb of health */
const tenth=v=>Math.round(v*10)/10;C.tenth=tenth;
/* one entry per blast: the same skill, the same kind of blow and the same hand, no longer pause than C.SPREAD[1] between two foes */
const BLAST=new Map();NB.on("roomStart",()=>BLAST.clear());
function blastOf(ev,src,hero){const k=(ev.tags&&ev.tags.boon||ev.ability&&ev.ability.id||"")+"/"+ev.kind+(src===hero?"":"/"+src.id),t=NB.time;let f=BLAST.get(k);if(!f)BLAST.set(k,f={t:-9,boom:-9,foes:[],crit:false,rest:false});if(t-f.t>C.SPREAD[1]||t<f.t){f.foes.length=0;f.crit=false;f.rest=t>=f.boom&&t-f.boom<C.SPREAD[4]}f.t=t;return f}
/* how hard the three skills (2 3 4) and the ultimate (5) of each hero really hit: [factor, numbers of their texts that grow with it].
   C.damage multiplies every blow that carries the slot of a skill; moves, fusions, blessings, the echoes of other blows and things that only borrow a slot (no use(), no pow) do not take part. The texts are corrected where they are shown (C.powText) */
C.POW={
  deathknight:{2:[2.4,240,180],3:[2.2,170,60],4:[2.4,320,80],5:[.68,2700]},
  demonhunter:{2:[1.5,70,230,26],3:[1.4,32,40],4:[1.4,36,160,60,90],5:[1,2600]},
  druid:{2:[2.5,190,200,120],3:[2.4,150],4:[2.5,170,85,16,110],5:[.65,2700]},
  evoker:{2:[1.6,180,295,420,205,135,221,315],3:[1.7,27,150,62],4:[1.6,185,300,420,170],5:[.72,2700]},
  hunter:{2:[2.3,180,280,270],3:[2.2,320],4:[2.1,260,40,300,560,900],5:[.6,20,2500]},
  mage:{2:[2.2,180,230],3:[2,30,300,200,28],4:[2,360,110,105,52],5:[.65,30,2600]},
  monk:{2:[2.2,205,330],3:[2.2,250,30,300],4:[2.2,110],5:[.75,2800]},
  paladin:{2:[1.8,270,190],3:[1.8,280,140,30,620],4:[1.8,280,240],5:[.8,2600,3650]},
  priest:{2:[1.8,320,340,40],3:[1.7,300,400,170],4:[1.8,240,34,220,54],5:[.75,30,2500]},
  rogue:{2:[2.2,220],3:[2,40,210,110],4:[1.9,180,20,95],5:[.7,2400,50]},
  shaman:{2:[2.2,180],3:[2.2,120],4:[2.3,230,130],5:[.6,2700]},
  warlock:{2:[2.8,50,80],3:[2.8,80,110],4:[1.8,600,200,250,83],5:[.68,2400]},
  warrior:{2:[2.2,110,200,150,260],3:[2.2,180,28],4:[2,200,900,120,380],5:[.6,2800,3200]}};
const NOPOW={boon:1,tied:1,days:1,echo:1,proc:1},powOf=(cls,slot)=>{const p=slot>1&&slot<6&&C.POW[cls];return p&&p[slot]?p[slot][0]:1};C.powOf=powOf;
C.powText=(s,cls,slot)=>{const p=slot>1&&slot<6&&C.POW[cls]&&C.POW[cls][slot];if(!p||!s)return s;
  return String(s).replace(/(?<![\d.,])(?:\d{1,3}(?:,\d{3})+|\d+)(?![\d.]*\d|%| second| step| shield)/g,m=>{const v=+m.replace(/,/g,"");if(!p.includes(v,1))return m;const x=v*p[0];return NB.n(x>=100?Math.round(x/5)*5:x)})};
C.damage=(src,tgt,amount,o={})=>{
  if(!tgt||!tgt.alive||tgt.inv>0)return 0;
  const ev={src,tgt,amount,school:o.school||"steel",kind:o.kind||"hit",ability:o.ability||null,crit:false,knock:o.knock||0,tags:o.tags||null};
  const hero=NB.hero,own=src&&src.team==="hero";
  if(own&&hero){const m=hero.mods;   /* all bonuses of damage add up to one sum and never multiply each other: the hero grows in a straight line */
    let f=m.dmg+(m.school[ev.school]||1)-1;if(o.ability&&o.ability.slot!==undefined)f+=(m.slot[o.ability.slot]||1)-1;if(ev.kind==="dot")f+=m.dot-1;if(src.minion)f+=m.minion-1;ev.sum=Math.max(.2,f);ev.amount*=ev.sum;
    const a=o.ability;if(a&&a.slot>1&&!a.form&&(a.use||a.pow)&&!NOPOW[ev.kind])ev.amount*=ev.pow=powOf(hero.cls,a.slot);
    ev.critChance=m.crit+(o.crit||0);ev.critMul=m.critMul}
  if(src)ev.amount*=C.mod(src,"dealt");
  ev.amount*=C.mod(tgt,"taken");
  /* what hurts the hero is a fixed share of his health, by the class of the blow, from the first room to the last */
  const hurts=tgt===hero&&!!hero&&!own;
  if(hurts){const c=ev.hurt=hurtOf(src,o,ev),own1=src?C.mod(src,"dealt"):1,m=C.mod(tgt,"taken")*(c==="deadly"?Math.min(1,own1):own1)*100/(100+hero.mods.armor)*(NB.difficulty?c==="deadly"?Math.sqrt(NB.difficulty.foeDmg):NB.difficulty.foeDmg:1);ev.amount=C.HURT[c]*bodyOf(hero)*m*mercy(hero,c)}
  const lucky=own&&hero&&hero.trueT>0&&o.ability&&o.ability===hero.trueAb&&ev.kind!=="dot";if(lucky)ev.struckTrue=true;
  if(own&&src===hero&&hero.backHit>NB.time&&o.ability&&o.ability.slot===1&&ev.kind!=="dot"&&!NOPOW[ev.kind]&&tgt.team==="foe"){ev.back=true;ev.forceCrit=true;ev.amount*=C.BACK.mul}
  else if(own&&hero&&src===hero&&hero.counter>0&&ev.kind!=="dot"&&!NOPOW[ev.kind]&&tgt.team==="foe"){ev.counter=true;ev.forceCrit=true;ev.amount*=C.COUNTER.mul;const at=NB.time;C.after(.05,()=>{if(hero.counter>0&&NB.time>=at)hero.counter=0})}
  if(own&&tgt.brokenT>0)ev.forceCrit=ev.kind!=="dot";
  NB.emit("preDamage",ev);if(ev.cancel)return 0;
  /* a critical spreads through a blast: every further foe makes one likelier, and once one is struck the others mostly are too.
     A foe that is hit again by the same blast has its plain chance. Ticks and fixed echoes (chance 0) take no part,
     and a skill that strikes many times in a row has a rest after each such moment */
  const link=own&&!!hero&&src===hero&&(ev.kind==="hit"||ev.kind==="shot"||ev.kind==="second"||ev.kind==="melee"||ev.kind==="spell")&&tgt.team==="foe";if(link&&ev.critChance>0&&hero.critN>0&&NB.time<hero.critT)ev.critChance+=C.CHAIN.crit*hero.critN;
  let spread=null;if(own&&hero&&ev.kind!=="dot"&&tgt.team==="foe"&&ev.critChance>0){const f=spread=blastOf(ev,src,hero);if(!f.rest&&!f.foes.includes(tgt)){const n=f.foes.push(tgt)-1;if(f.crit){f.boom=NB.time;ev.critChance=Math.max(ev.critChance,C.SPREAD[0])}else ev.critChance+=C.SPREAD[2]*Math.min(n,C.SPREAD[3])}}
  if(own&&(o.forceCrit||ev.forceCrit||lucky||NB.chance(ev.critChance||0))){ev.crit=true;if(link){ev.chain=chainOf(hero,spread);if(spread){spread.lv=ev.chain;spread.lvT=NB.time}}ev.amount*=ev.critMul*(1+C.CHAIN.mul*((ev.chain||1)-1));if(spread)spread.crit=true}
  ev.amount=Math.max(1,tenth(ev.amount*(hurts?1:NB.rand(.92,1.08))));
  /* the ground itself (fire, falling stone, steam) takes at most HAZARD[0] of full health at once, and HAZARD[1] of it per second from whoever stays in it */
  if(tgt===hero&&hero&&!src&&ev.kind==="hazard"){const m=tgt.maxHp,b=Math.min(C.HAZARD[0],(hero.hazB??C.HAZARD[0])+C.HAZARD[1]*(NB.time-(hero.hazT??NB.time)));ev.amount=Math.min(ev.amount,Math.max(1,m*.01,m*b));hero.hazB=Math.max(0,b-ev.amount/m);hero.hazT=NB.time}
  /* and no single blow takes more than a share of full health */
  if(hurts){const fr=NB.run&&NB.run.frail&&NB.run.frail[hero.cls]||1,k=(C.TOP[ev.hurt]||1)*(ev.hurt==="small"||ev.hurt==="heavy"?Math.max(1,Math.sqrt(fr)):1),m=NB.difficulty&&NB.difficulty.most||C.MERCY.most;ev.amount=Math.max(1,Math.min(ev.amount,Math.ceil(tgt.maxHp*Math.min(1,m*k))))}
  if(ev.crit&&ev.kind!=="dot"&&src===hero)ev.knock=Math.max(ev.knock,(ev.knock||0)*1.25+3.5);
  let left=ev.amount;
  if(tgt.shield>0){const a=Math.min(tgt.shield,left);tgt.shield=tenth(tgt.shield-a);left=tenth(left-a);ev.absorbed=tenth(a)}
  if(tgt.plate>0){ev.plate=true;C.crack(tgt,left,ev);left=0;ev.knock=0;ev.dealt=ev.amount}
  else{tgt.hp=tenth(tgt.hp-left);ev.dealt=left}if(ev.kind!=="dot")tgt.hitT=.12;
  if(src){const a=ev.dir=NB.ang(o.from&&NB.dist(o.from,tgt)>.2?o.from:src,tgt);/* the way the blow goes: jerk, step and throw follow it */if(ev.knock){const k=ev.knock/(tgt.boss?99:tgt.mass);tgt.kx+=Math.sin(a)*k;tgt.kz+=Math.cos(a)*k}}
  if(tgt===hero){NB.render.shake(Math.min(.7,.2+left/hero.maxHp*2));NB.render.hurt(Math.min(1,.3+left/hero.maxHp*3));hero.model&&hero.lock<=0&&!hero.cast&&hero.model.play("hit",{dur:.2})}
  else if(own&&src===hero&&ev.kind!=="dot"){NB.target=tgt;tgt.seenT=6;if(hero.mods.leech)C.heal(hero,hero,left*hero.mods.leech,{quiet:true})}
  NB.emit("damage",ev);if(ev.back){const k=hero.backK;if(k&&!k.used)C.after(.02,()=>backExtra(hero,k))}
  if(link&&ev.crit&&hero.critNew){hero.critNew=false;const n=ev.chain,K=C.CHAIN,R=K.r[n]*Math.sqrt(hero.mods.area||1),x=tgt.x,z=tgt.z,am=ev.amount*K.share[n];NB.emit("critChain",{n,tgt,amount:ev.amount,x,z,r:R,last:n>=K.max});
    if(K.share[n])C.after(.07,()=>{for(const e of C.circle("hero",x,z,R))if(e!==tgt||n>=K.max)C.damage(hero,e,1,{school:ev.school,kind:"boon",tags:{boon:"chain",raw:am},knock:n>=K.max?9:4,from:{x,z}});if(n>=K.max)for(const e of C.circle("hero",x,z,R))C.lift(e,1.3,.55)});if(n>=K.max){hero.critN=0;hero.critT=0}}
  if(tgt.hp<=0)C.kill(tgt,src,ev);
  return ev.amount;
};
/* armor of elites: a second bar over the health. While it holds the foe does not flinch, is not pushed and loses no health. The blow that breaks it is not carried over.
   Then the foe is broken: stunned for BROKEN[0] seconds, takes BROKEN[1] times the damage and every blow is critical */
C.BROKEN=[3.2,1.6];
C.plate=(e,n)=>{e.plateMax=e.plate=Math.round(n)};
C.crack=(e,n,ev)=>{if(!(e.plate>0))return;e.plate=Math.max(0,tenth(e.plate-n));if(e.plate>0)return;e.brokenT=C.BROKEN[0];if(e.cast)C.interrupt(e,true);for(const q of teles.slice())if(q.src===e)C.dropTele(q);const b=C.status(e,"broken",{dur:C.BROKEN[0],src:NB.hero});if(b)b.t=C.BROKEN[0];NB.emit("break",{ent:e,ev})};
C.SPREAD=[.75,.09,.08,5,.28];  /* chance for the others in the blast, longest pause inside one blast in seconds, extra chance per further foe, foes that count for it, rest of the same skill in seconds */
C.HAZARD=[.08,.02];
/* classes of blows against the hero, as a share of his health. small and heavy: common foes. great: elites and demon kings. deadly: their one big blow, with a red warning.
   shard: one shot out of a whole volley of a king. tick: standing in fire, poison, burning. ground: the room itself.
   A blow says which class it is with o.hurt or, on a telegraph, q.deadly and q.hurt; else it follows from who strikes */
C.HURT={small:.075,heavy:.14,great:.17,shard:.1,deadly:.45,tick:.014,ground:.05};
/* the blows grow with the road, but each class has an upper end (a part of MERCY.most): what is no deadly blow never feels like one */
C.TOP={small:.26,heavy:.4,great:.52,shard:.3,deadly:.85,tick:.06,ground:.15};
/* fair play. crowd: after a blow of a common foe the next ones count less for a moment. pair: the same for great blows. deadly: a second one so soon is only a great one. most: largest single blow */
C.MERCY={crowd:[.25,.6],pair:[.25,.5],tick:[.4,.35],deadly:3,most:.6};
C.HOLD=[.8,7,1];   /* the hero held by an elite or king: longest hold, rest until the next one, length of the slow a common foe gives instead */
const hurtOf=(src,o,ev)=>{const q=o.tele||o.shot||null,k=ev.kind;if(o.deadly||q&&q.deadly)return NB.time-(NB.hero.deadlyT??-9)<C.MERCY.deadly&&NB.time>(NB.hero.deadlyT??-9)?"great":"deadly";if(o.hurt||q&&q.hurt)return o.hurt||q.hurt;
  if(k==="hazard")return ev.amount<6?"tick":"ground";if(k==="zone"||k==="dot")return"tick";if(!src)return"small";if(src.boss||src.elite)return k==="shot"?"shard":"great";
  return src.def&&src.def.role==="heavy"&&k!=="shot"&&ev.amount>=11?"heavy":"small"};
/* the health the shares are taken from: half of what blessings and finds add on top of class and level is his own gain */
const bodyOf=h=>{const S=NB.run&&NB.run.state,b=S&&S.body;return b>0&&b<h.maxHp?(b+h.maxHp)/2:h.maxHp};
const mercy=(h,c)=>{const M=C.MERCY,t=NB.time,k=c==="small"||c==="heavy"?"crowd":c==="great"||c==="shard"?"pair":c==="tick"?"tick":null;if(c==="deadly"){h.deadlyT=t;return 1}if(!k)return 1;
  const T=h.mercyT||(h.mercyT={}),d=t-(T[k]??-9);if(d>=0&&d<M[k][0])return M[k][1];T[k]=t;return 1};
C.kill=(t,src,ev)=>{
  if(!t.alive)return;
  if(t===NB.hero){const l={prevent:false};NB.emit("lethal",l);if(l.prevent){t.hp=Math.max(1,t.hp);t.inv=Math.max(t.inv,1.5);return}}
  t.hp=0;t.alive=false;t.deadT=0;t.cast=null;t.statuses=[];
  for(const q of teles.slice())if(q.src===t)C.dropTele(q);
  if(t.model)t.model.play("die",{dur:t.boss?1.8:.8});
  safe(t.onDeath,"onDeath",t,src);NB.emit("death",{ent:t,src,ev});
};
/* what the hero gives back to himself in one fight has an end, as a share of full health: against common foes, against a demon king. Food, soup and finds are not counted, nor is the endless evening */
C.MEND={fight:.15,king:.35};
const own=(t,src,a,o)=>{const S=NB.run&&NB.run.state,st=NB.game&&NB.game.state;if(t!==NB.hero||src!==t||o.whole||!S||S.heaven||st!=="fight"&&st!=="boss")return a;
  if(t.mendRoom!==NB.room){t.mendRoom=NB.room;t.mended=0;t.mendSaid=false}const left=Math.max(0,(st==="boss"?C.MEND.king:C.MEND.fight)*t.maxHp-t.mended),n=Math.min(a,left);t.mended+=Math.min(n,Math.max(0,t.maxHp-t.hp));
  if(left<=0&&!t.mendSaid&&t.hp<t.maxHp*.7){t.mendSaid=true;NB.emit("mendEnd",{h:t})}return tenth(n)};
C.heal=(src,tgt,amount,o={})=>{if(!tgt||!tgt.alive)return 0;let a=amount*(tgt===NB.hero&&NB.hero?NB.hero.mods.heal:1);let crit=false;if(src===NB.hero&&o.canCrit&&NB.chance(NB.hero.mods.crit)){a*=1.5;crit=true}a=tenth(a);a=own(tgt,src,a,o);const real=Math.max(0,tenth(Math.min(a,tgt.maxHp-tgt.hp)));tgt.hp=Math.min(tgt.maxHp,tenth(tgt.hp+real));if(real>0||!o.quiet)NB.emit("heal",{src,tgt,amount:a,real,crit,quiet:!!o.quiet,ability:o.ability});return real};
C.WARD=.15;/* shields from all sides together: most of them, as a share of full health */
/* and what all shields of one fight add up to, as a share of full health (the endless evening has no such end) */
C.WARDS={fight:.3,king:.6};
const warded=(t,a)=>{const S=NB.run&&NB.run.state,st=NB.game&&NB.game.state;if(t!==NB.hero||!S||S.heaven||st!=="fight"&&st!=="boss")return a;if(t.wardRoom!==NB.room){t.wardRoom=NB.room;t.warded=0}return Math.max(0,Math.min(a,(st==="boss"?C.WARDS.king:C.WARDS.fight)*t.maxHp-t.warded))};
C.shield=(tgt,amount,max)=>{const was=tgt.shield;amount=warded(tgt,amount);tgt.shield=tenth(Math.min(max||Math.max(was,tgt.maxHp*C.WARD),tgt.shield+amount));if(tgt===NB.hero&&tgt.shield>was)tgt.warded=(tgt.warded||0)+tgt.shield-was;NB.emit("shield",{tgt,amount,real:tgt.shield-was})};
C.gain=(n)=>{const h=NB.hero;if(h)h.res=NB.clamp(h.res+n*h.mods.gain,0,h.resMax)};
C.charge=(n)=>{const h=NB.hero;if(h)h.toll=NB.clamp(h.toll+n*(n>0&&h.tollMul||1),0,100)};       /* ultimate meter */
C.reduceCd=(slot,s)=>{const h=NB.hero;if(!h)return;const a=h.abs[slot];if(a&&a.cdT>0)a.cdT=Math.max(a.charges?.001:0,a.cdT-s)};

/* ---- casting shared by hero and foes: ent.cast drives cast bars ---- */
/* the right button attack of every hero stops a cast, also the long ones of a king. An armoured foe finishes his: that one has to be dodged, struck back or broken */
NB.on("damage",e=>{const t=e.tgt,a=e.ability;if(t&&t.foe&&t.cast&&t.alive&&!(t.plate>0)&&e.src===NB.hero&&a&&a.slot===1&&(e.kind==="hit"||e.kind==="shot"||e.kind==="melee"||e.kind==="spell"))C.interrupt(t)});
C.startCast=(e,o)=>{e.cast=Object.assign({name:"",t:0,dur:1,school:"steel",interruptible:true,move:.35},o);NB.emit("castStart",{ent:e,cast:e.cast});return e.cast};
C.interrupt=(e,force)=>{const c=e.cast;if(!c||(!c.interruptible&&!force))return false;e.cast=null;safe(c.onStop,"cast stop",e);for(const q of teles.slice())if(q.src===e)C.dropTele(q);if(c.handle&&c.handle.end)c.handle.end();NB.emit("interrupt",{ent:e,cast:c});if(!force&&e.plate>0)C.crack(e,e.plateMax*C.PERFECT[2]);return true};

/* ---- projectiles. o:{src,x,z,y,ang,speed,r,range,school,visual,dmg,pierce,homing,target,onHit(t,p),onEnd(p),onTick(p,dt),ability,knock,crit,arcY} ---- */
C.shoot=o=>{
  const s=o.src,p=Object.assign({team:s?s.team:"foe",x:s?s.x:0,z:s?s.z:0,y:1.1,ang:s?s.face:0,speed:18,r:.3,range:16,school:"steel",visual:"bolt",dmg:0,pierce:0,homing:0,trav:0,hits:[]},o);
  p.fx=NB.fx.projectile(p)||{};shots.push(p);return p;
};
function endShot(p,i){shots.splice(i,1);safe(p.onEnd,"shot end",p);safe(p.fx.end&&p.fx.end.bind(p.fx),"shot fx",p)}
/* ---- zones. o:{src,x,z,r,dur,every,school,visual,follow,onTick(list,z),onEnd(z),delay} ---- */
C.zone=o=>{const z=Object.assign({team:o.src?o.src.team:"foe",x:0,z:0,r:2,dur:4,every:.5,school:"steel",visual:"field",t:0,tk:0},o);z.fx=NB.fx.zone(z)||{};zones.push(z);return z};
/* ---- telegraph: warning shape, then a hit. o:{src,shape:'circle'|'cone'|'line'|'ring',x,z,r,inner,ang,arc,len,w,dur,follow,dmg,school,onHit(t),onEnd(q),status,knock} ---- */
C.telegraph=o=>{const q=Object.assign({team:o.src?o.src.team:"foe",shape:"circle",x:o.src?o.src.x:0,z:o.src?o.src.z:0,ang:o.src?o.src.face:0,r:2,inner:0,arc:1.2,len:6,w:1.4,dur:.8,t:0,school:"steel"},o);if(q.deadly)q.deadly=q.team!=="hero"&&grim(q);if(q.back===undefined)q.back=C.canBack(q);q.fx=NB.fx.telegraph(q)||{};teles.push(q);return q};
/* deadly blows: never two at a time, and DEADLY seconds between the end of one and the end of the next. Several shapes of the same foe drawn in the same moment are one blow.
   q.deadly stays true only when the blow really is one; event "deadly" {src,q} once for each blow */
C.DEADLY=3;const GRIM={at:-99,t:-99,src:null};
const grim=q=>{const now=NB.time;if(GRIM.src===q.src&&now>=GRIM.t&&now-GRIM.t<.05){GRIM.at=Math.max(GRIM.at,now+q.dur);return true}if(now>=GRIM.t&&now+q.dur<GRIM.at+C.DEADLY)return false;GRIM.at=now+q.dur;GRIM.t=now;GRIM.src=q.src;NB.emit("deadly",{src:q.src,q});return true};
C.deadlyFree=(dur=1.1)=>NB.time<GRIM.t||NB.time+dur>=GRIM.at+C.DEADLY;NB.on("roomStart",()=>{GRIM.at=GRIM.t=-99;GRIM.src=null});
C.dropTele=q=>{const i=teles.indexOf(q);if(i>=0){if(q.deadly&&q.t<q.dur&&q.src===GRIM.src)GRIM.at=Math.min(GRIM.at,NB.time-1);teles.splice(i,1);safe(q.fx.end&&q.fx.end.bind(q.fx),"tele fx",false)}};
C.inTele=(q,e,pad=0)=>{if(q.shape==="line")return C.line(q.team,q.x,q.z,q.ang,q.len,q.w+pad*2).includes(e);if(q.shape==="cone")return C.cone(q.team,q.x,q.z,q.ang,q.arc,q.len+pad).includes(e);const d=Math.hypot(e.x-q.x,e.z-q.z);return d<q.r+e.r*.6+pad&&d>q.inner-e.r*.6-pad};
C.after=(s,f)=>{const t={s,f};timers.push(t);return t};
C.cancel=t=>{const i=timers.indexOf(t);if(i>=0)timers.splice(i,1)};
/* ---- things in a room that break: room.props=[{x,z,r,hits,ob,mesh,onBreak(p)}]. Blows, skills, shots and dashes of the hero do it ---- */
C.breakProp=(p,force)=>{const m=NB.room;if(!m||!m.props||p.broken||NB.time<(p.safeT||0))return false;p.hits=(p.hits??1)-(force?99:1);p.safeT=NB.time+.18;if(p.hits>0){p.shake=.25;NB.emit("propHit",{p});return true}p.broken=true;const i=m.props.indexOf(p);if(i>=0)m.props.splice(i,1);if(p.ob){const k=m.obstacles.indexOf(p.ob);if(k>=0)m.obstacles.splice(k,1)}if(p.mesh)p.mesh.visible=false;NB.emit("propBreak",{p});safe(p.onBreak,"prop",p);return true};
const propsNear=(x,z,r,ang,arc)=>{const m=NB.room;if(m&&m.props&&m.props.length)for(const p of m.props.slice()){const d=Math.hypot(p.x-x,p.z-z);if(d<r+(p.r||.5)&&(ang===undefined||d<1.1||Math.abs(NB.wrap(Math.atan2(p.x-x,p.z-z)-ang))<arc/2))C.breakProp(p)}};
NB.on("ability",e=>{const h=e.h,s=e.a.slot;if(!h||h!==NB.hero)return;if(s<2){const g=e.a.w||1;propsNear(h.x,h.z,h.def.melee?2.4+g*.3:1.7,h.face,2.8)}else propsNear(h.x,h.z,s===5?7:3.2)});
/* a warning and a blow for everybody: the hero is hurt like by a foe, foes lose a fixed share of their health. o: like C.telegraph, share (of a foe's health, .25) */
C.hazard=o=>C.telegraph(Object.assign({},o,{team:"world",src:null,dmg:0,hazard:true,onHit(t,q){if(t.team==="hero"){if(o.dmg)C.damage(null,t,o.dmg,{school:q.school,knock:o.knock,kind:"hazard",from:q})}else if(t.team==="foe")C.damage(null,t,t.maxHp*(o.share??.25)*(t.boss?.08:t.elite?.4:1),{school:q.school,knock:o.knock,kind:"hazard",from:q});o.onHit&&o.onHit(t,q)}}));
/* drag a foe to a spot. Kings stay where they are, heavy ones come half way */
C.pull=(e,x,z,sec=.3)=>{if(!e.alive||e.boss||e.fixed)return false;if(e.plate>0){if(e.cast&&C.interrupt(e,true))C.crack(e,e.plateMax*C.PERFECT[2]);return false}const k=e.mass>=4?.5:1;e.pulled={x:e.x+(x-e.x)*k,z:e.z+(z-e.z)*k,t:sec};C.interrupt(e,true);C.status(e,"stun",{dur:sec+.15,src:NB.hero});return true};
/* another body for the same fighter; returns the old one, which is kept for the way back */
C.swapModel=(e,m)=>{const o=e.model;if(!m||m===o)return o;const B=e.bodies||(e.bodies=[]);for(const b of[o,m])if(b&&!B.includes(b))B.push(b);if(o)NB.scene.remove(o.root);e.model=m;NB.scene.add(m.root);m.root.position.set(e.x,e.y,e.z);m.root.rotation.y=e.face;return o};
/* ---- minions: allies with their own ai(e,dt) ---- */
C.minion=o=>{const e=C.entity(Object.assign({team:"hero",minion:true,speed:6,hp:60,maxHp:60,r:.4,life:o.dur||0},o));NB.emit("summon",{ent:e});return e};
C.foeTarget=e=>{const h=NB.hero;if(e.taunt&&e.taunt.t>0&&e.taunt.by.alive)return e.taunt.by;let b=null,m=1e9;for(const a of NB.ents)if(a.alive&&a.team==="hero"&&!a.untargetable&&!C.flag(a,"veil")){const d=NB.dist(e,a)*(a===h?1:1.35);if(d<m){m=d;b=a}}return b};
C.taunt=(e,by,t=4)=>{e.taunt={by,t}};
C.moveTo=(e,x,z,k=1)=>{const d=Math.hypot(x-e.x,z-e.z)||1,a=d>1.2?C.way(e,x,z):null;if(a!==null){e.mvx=Math.sin(a)*k;e.mvz=Math.cos(a)*k}else{e.mvx=(x-e.x)/d*k;e.mvz=(z-e.z)/d*k}return d};
C.halt=e=>{e.mvx=e.mvz=0};
C.clear=()=>{for(const e of NB.ents.slice())if(e!==NB.hero)C.remove(e);for(let i=shots.length-1;i>=0;i--){const p=shots.splice(i,1)[0];p.fx.end&&p.fx.end(p)}for(const z of zones.splice(0))z.fx.end&&z.fx.end();for(const q of teles.splice(0))q.fx.end&&q.fx.end(false);timers.length=0;NB.target=null};

/* ---- room collision: rectangle w x d around 0,0 plus obstacles {x,z,r} or {x,z,hw,hd}; low:true lets shots pass ---- */
C.collide=e=>{
  const m=NB.room;if(!m)return;
  for(const o of m.obstacles){
    if(o.r!==undefined){const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz),q=o.r+e.r;if(d<q){const k=d||.01;e.x=o.x+dx/k*q;e.z=o.z+dz/k*q}}
    else{const px=NB.clamp(e.x,o.x-o.hw,o.x+o.hw),pz=NB.clamp(e.z,o.z-o.hd,o.z+o.hd),dx=e.x-px,dz=e.z-pz,d=Math.hypot(dx,dz);if(d<e.r){if(d>.001){e.x=px+dx/d*e.r;e.z=pz+dz/d*e.r}else{const l=o.hw+e.x-o.x,r=o.hw-e.x+o.x,t=o.hd+e.z-o.z,b=o.hd-e.z+o.z,n=Math.min(l,r,t,b);if(n===l)e.x=o.x-o.hw-e.r;else if(n===r)e.x=o.x+o.hw+e.r;else if(n===t)e.z=o.z-o.hd-e.r;else e.z=o.z+o.hd+e.r}}}
  }
  if(m.walk)keepOn(m,e);
  e.x=NB.clamp(e.x,-m.w/2+e.r,m.w/2-e.r);e.z=NB.clamp(e.z,-m.d/2+e.r,m.d/2-e.r);
};
/* ---- ground of any outline. room.walk = polygon [[x,z],..] one can stand on, room.walkHoles = polygons cut out of it. Shots fly over gaps ---- */
const edgesOf=m=>{if(m._edges&&m._edgeOf===m.walk)return m._edges;const l=[];for(const p of[m.walk,...(m.walkHoles||[])])for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];l.push(a[0],a[1],b[0]-a[0],b[1]-a[1],1/Math.max(1e-6,(b[0]-a[0])**2+(b[1]-a[1])**2))}m._edgeOf=m.walk;return m._edges=new Float32Array(l)};
const inPoly=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
const onLand=(m,x,z)=>{if(!inPoly(m.walk,x,z))return false;if(m.walkHoles)for(const h of m.walkHoles)if(inPoly(h,x,z))return false;return true};
const near0={x:0,z:0,d:0};
const rimOf=(m,x,z)=>{const E=edgesOf(m);let b=1e9,bx=x,bz=z;for(let i=0;i<E.length;i+=5){const k=NB.clamp(((x-E[i])*E[i+2]+(z-E[i+1])*E[i+3])*E[i+4],0,1),px=E[i]+E[i+2]*k,pz=E[i+1]+E[i+3]*k,d=(x-px)*(x-px)+(z-pz)*(z-pz);if(d<b){b=d;bx=px;bz=pz}}near0.x=bx;near0.z=bz;near0.d=Math.sqrt(b);return near0};
function keepOn(m,e){for(let i=0;i<3;i++){const land=onLand(m,e.x,e.z),q=rimOf(m,e.x,e.z);if(land&&q.d>=e.r-.001)return;let dx=e.x-q.x,dz=e.z-q.z,d=q.d;if(d<1e-4){dx=-e.x;dz=-e.z;d=Math.hypot(dx,dz)||1;e.x=q.x+dx/d*e.r;e.z=q.z+dz/d*e.r;continue}const k=(land?1:-1)*(e.r+.002)/d;e.x=q.x+dx*k;e.z=q.z+dz*k}}
C.onFloor=(x,z,pad=0)=>{const m=NB.room;if(!m)return true;if(Math.abs(x)>m.w/2-pad||Math.abs(z)>m.d/2-pad)return false;if(!m.walk)return true;return onLand(m,x,z)&&(!pad||rimOf(m,x,z).d>=pad)};
/* ---- the way round a corner: a grid of .7 units, distances spread from the goal, the last few goals are remembered ---- */
const NAV={room:null,n:0,cell:.7,fields:[]};
function navGrid(){const m=NB.room;if(NAV.room===m&&NAV.obs===m.obstacles.length&&NAV.walk===m.walk)return NAV;const c=NAV.cell,W=NAV.W=Math.ceil(m.w/c),D=NAV.D=Math.ceil(m.d/c),ok=NAV.ok=new Uint8Array(W*D);NAV.room=m;NAV.obs=m.obstacles.length;NAV.walk=m.walk;NAV.fields.length=0;
  for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=(i+.5)*c-m.w/2,z=(j+.5)*c-m.d/2;let k=C.onFloor(x,z,.42);if(k)for(const o of m.obstacles)if(o.r!==undefined?Math.hypot(x-o.x,z-o.z)<o.r+.38:Math.abs(x-o.x)<o.hw+.38&&Math.abs(z-o.z)<o.hd+.38){k=false;break}ok[j*W+i]=k?1:0}return NAV}
const cellAt=(x,z)=>{const N=NAV,m=N.room,i=NB.clamp(Math.floor((x+m.w/2)/N.cell),0,N.W-1),j=NB.clamp(Math.floor((z+m.d/2)/N.cell),0,N.D-1);if(N.ok[j*N.W+i])return j*N.W+i;for(let r=1;r<4;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const p=i+a,q=j+b;if(p>=0&&q>=0&&p<N.W&&q<N.D&&N.ok[q*N.W+p])return q*N.W+p}return -1};
function fieldTo(goal){const N=NAV,l=N.fields;for(const f of l)if(f.goal===goal){f.t=NB.time;return f}
  let f=l.length<6?null:l.reduce((a,b)=>a.t<b.t?a:b);if(!f||f.d.length!==N.W*N.D){f={d:new Int16Array(N.W*N.D),q:new Int32Array(N.W*N.D)};l.push(f);if(l.length>6)l.shift()}f.goal=goal;f.t=NB.time;const d=f.d,q=f.q,W=N.W,ok=N.ok;d.fill(-1);let a=0,b=0;q[b++]=goal;d[goal]=0;
  while(a<b){const k=q[a++],x=k%W,n=d[k]+1;if(x>0&&ok[k-1]&&d[k-1]<0){d[k-1]=n;q[b++]=k-1}if(x<W-1&&ok[k+1]&&d[k+1]<0){d[k+1]=n;q[b++]=k+1}if(k>=W&&ok[k-W]&&d[k-W]<0){d[k-W]=n;q[b++]=k-W}if(k<ok.length-W&&ok[k+W]&&d[k+W]<0){d[k+W]=n;q[b++]=k+W}}return f}
const clearLine=(x,z,X,Z)=>{const N=NAV,m=N.room,l=Math.hypot(X-x,Z-z),n=Math.max(1,Math.ceil(l/.45));for(let i=1;i<n;i++){const k=i/n,a=Math.floor((x+(X-x)*k+m.w/2)/N.cell),b=Math.floor((z+(Z-z)*k+m.d/2)/N.cell);if(a<0||b<0||a>=N.W||b>=N.D||!N.ok[b*N.W+a])return false}return true};
/* angle to walk from e to x,z, or null when the straight way is free (or there is none) */
C.way=(e,x,z)=>{const m=NB.room;if(!m||e.flying||e.ghost)return null;const w=e.way||(e.way={t:-9,a:null});if(NB.time-w.t<.16&&NB.time>=w.t&&Math.hypot(w.x-x,w.z-z)<1.5)return w.a;w.t=NB.time;w.x=x;w.z=z;w.a=null;const N=navGrid();if(clearLine(e.x,e.z,x,z))return null;
  const g=cellAt(x,z),s=cellAt(e.x,e.z);if(g<0||s<0)return null;const d=fieldTo(g).d,W=N.W;if(d[s]<0)return null;let k=s,best=s;for(let i=0;i<9&&d[k]>0;i++){let b=k;for(const q of[k-1,k+1,k-W,k+W,k-W-1,k-W+1,k+W-1,k+W+1]){if(q<0||q>=d.length||d[q]<0||Math.abs(q%W-k%W)>1)continue;if(Math.abs(q-k)!==1&&Math.abs(q-k)!==W&&!(N.ok[k+(q%W-k%W)]&&N.ok[(Math.floor(q/W))*W+k%W]))continue;if(d[q]<d[b])b=q}if(b===k)break;k=b;const X=(k%W+.5)*N.cell-m.w/2,Z=(Math.floor(k/W)+.5)*N.cell-m.d/2;if(i&&!clearLine(e.x,e.z,X,Z))break;best=k}
  if(best===s)return null;return w.a=Math.atan2((best%W+.5)*N.cell-m.w/2-e.x,(Math.floor(best/W)+.5)*N.cell-m.d/2-e.z)};
C.blocked=(x,z,r=.1)=>{const m=NB.room;if(!m)return false;if(Math.abs(x)>m.w/2-r+.6||Math.abs(z)>m.d/2-r+.6)return true;return m.obstacles.some(o=>!o.low&&(o.r!==undefined?Math.hypot(x-o.x,z-o.z)<o.r+r:Math.abs(x-o.x)<o.hw+r&&Math.abs(z-o.z)<o.hd+r))};
/* free point near x,z */
C.free=(x,z,r=.6)=>{for(let i=0;i<24;i++){const a=i*2.4,q=i*.35,e={x:x+Math.sin(a)*q,z:z+Math.cos(a)*q,r};const x0=e.x,z0=e.z;C.collide(e);if(Math.hypot(e.x-x0,e.z-z0)<.01)return{x:e.x,z:e.z}}return{x,z}};

/* ---- hero ---- */
/* the hero's own copy of an ability. Names, texts and times may be getters in the class; the copy can always be written to */
C.ownAb=(a,slot)=>{const o=Object.create(a);for(let p=a;p&&p!==Object.prototype;p=Object.getPrototypeOf(p))for(const k of Object.getOwnPropertyNames(p)){const d=Object.getOwnPropertyDescriptor(p,k);
    if(d.get&&!Object.prototype.hasOwnProperty.call(o,k))Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){return d.get.call(this)},set(v){Object.defineProperty(this,k,{value:v,writable:true,configurable:true,enumerable:true})}})}
  return Object.assign(o,{slot,cdT:0,ch:a.charges||1})};
/* how many ranks of a build node this hero has */
NB.builds={};NB.rank=id=>{const h=NB.hero,b=h&&h.build;return b&&b[id]||0};
C.makeHero=(cls,at)=>{
  const d=NB.classes[cls],model=NB.models.hero(cls);
  const h=C.entity({team:"hero",name:d.heroName,cls,def:d,model,x:at.x,z:at.z,face:Math.PI,r:.45,maxHp:d.hp,hp:d.hp,speed:d.speed||6.2,mass:2,mods:HM(),res:d.resource.start??d.resource.max,resMax:d.resource.max,toll:0,dashN:2,dashCd:0,vars:{}});
  h.abs=d.abilities.map((a,i)=>C.ownAb(a,i));while(h.abs.length<6)h.abs.push(null);
  for(let i=6;i<9;i++)h.abs[i]={id:"locked"+i,slot:i,locked:true,name:"",desc:"",icon:null,school:"steel",cd:0,cdT:0,ch:1,use(){}};
  NB.hero=h;NB.render.view.follow=h;NB.render.snap();safe(d.init,"class init",h);if(NB.run&&NB.run.build)safe(NB.run.build.apply,"build",h);return h;
};
/* aim info given to abilities */
/* what the player cannot see cannot be struck or chosen: a foe counts while a part of it is in the picture */
C.sees=e=>e.boss||!NB.render||!NB.render.view||NB.render.view.override||!NB.render.view.follow||NB.inView(e.x,e.z,1.04,(e.h||1.8)*.5);
C.aim=h=>{const a=NB.input.aim;let dx=a.x-h.x,dz=a.z-h.z,d=Math.hypot(dx,dz);if(d<.05){dx=Math.sin(h.face);dz=Math.cos(h.face);d=1}
  let t=null,m=1.5;for(const e of C.foesOf("hero")){const q=Math.hypot(e.x-a.x,e.z-a.z)-e.r;if(q<m&&C.sees(e)){m=q;t=e}}
  return{x:a.x,z:a.z,dx:dx/d,dz:dz/d,dist:d,ang:Math.atan2(dx,dz),target:t,clamp:r=>{const k=Math.min(1,r/d);return{x:h.x+dx*k,z:h.z+dz*k}}}};
C.cost=(h,a)=>typeof a.cost==="function"?a.cost(h,a):a.cost||0;
/* lit: a skill that glows is free, instant and sure to be critical. Several may glow at once: h.lits[slot]={t,dur}; h.proc is the newest one, for the sign over the head */
const lit=C.lit=(h,a)=>{const s=typeof a==="number"?a:a.slot;return!!(h.lits&&h.lits[s]||h.proc&&h.proc.slot===s)};
const unlit=(h,s)=>{if(h.lits)delete h.lits[s];if(h.proc&&h.proc.slot===s){h.proc=null;let b=null;for(const k in h.lits||{})if(!b||h.lits[k].t>b.t)b=h.lits[k];if(b)h.proc=b}};
C.ready=(h,a)=>{if(a.locked)return"Not learned yet. Spend a build point on it";if(lit(h,a)){if(a.usable){const r=a.usable(h,a);if(r!==true)return r||"Cannot use that now"}return""}if(a.ult&&h.toll<100)return"The gourd is not full yet";if(a.charges?a.ch<1:a.cdT>0)return"Not ready yet";if(h.res<C.cost(h,a))return"Not enough "+h.def.resource.name;if(a.usable){const r=a.usable(h,a);if(r!==true)return r||"Cannot use that now"}return""};
function pay(h,a){if(lit(h,a)){h.trueAb=a;h.trueT=a.channel?a.channel.dur+.3:1.6;unlit(h,a.slot);NB.emit("procUsed",{h,a});return}if(h.trueAb===a)h.trueT=0;/* one lucky blow, not two */h.res-=C.cost(h,a);if(a.ult)h.toll=0;const cd=(typeof a.cd==="function"?a.cd(h,a):a.cd||0)*(1-Math.min(.6,h.mods.cdr));if(a.charges){if(a.ch>=a.charges){a.cdT=cd;a.cdMax=cd}a.ch--}else{a.cdT=cd;a.cdMax=cd}}
const hasteOf=h=>h.mods.haste*C.mod(h,"haste");
function fire(h,a,aim){if(a.slot===1)h.cut=NB.time+.05;if(a.gain)C.gain(a.gain);safe(a.use,"ability "+a.id,h,aim,a);NB.emit("ability",{h,a,aim})}
C.useAbility=(h,a)=>{
  const why=C.ready(h,a);if(why)return why;if(h.back){if(h.back.fresh)h.back.fresh=false;else if(!a.between)h.back=null}if(!a.between)h.cut=0;if(a.slot===1&&!(h.back&&h.backK===h.back&&h.backNew))h.backHit=0;h.backNew=false;
  if(a.slot<2&&!a.plain){const f=C.formFor(h,a.slot);if(f)return useForm(h,a,f)}
  /* between: fired while another spell is being cast, without touching that cast */
  if(a.between&&h.cast){pay(h,a);fire(h,a,C.aim(h));return""}
  const aim=C.aim(h),hs=hasteOf(h);if(!a.keepFace)h.face=aim.ang;h.form=null;h.rush=null;h.bat=null;h.formId=(h.formId||0)+1;
  /* hold to let it grow: every step is one more rank, letting go fires */
  if(a.empower){const E=a.empower,max=E.max||3,step=(E.time||.45)/hs;a.rank=1;if(lit(h,a)){a.rank=max;pay(h,a);h.model.play(a.anim||"release",{dur:.35});h.lock=.18;h.moveMul=.6;weave(h,a);fire(h,a,aim);return""}
    h.model.play(a.castAnim||"cast",{loop:true});const go=()=>{if(h.cast===c)h.cast=null;pay(h,a);const m=C.aim(h);m.rank=a.rank;if(!a.keepFace)h.face=m.ang;h.model.play(typeof a.anim==="function"?a.anim(h,a):a.anim||"release",{dur:.35});h.lock=a.lock??.2;h.moveMul=a.move??.6;fire(h,a,m)};
    const c=C.startCast(h,{name:a.name,dur:step*(max-1)+.8,school:a.school,ability:a,empower:max,step,move:a.castMove??.6,onTick(){const r=Math.min(max,1+Math.floor(c.t/step));if(r>a.rank){a.rank=r;NB.emit("rank",{h,a,rank:r,max})}if(!NB.input.slot[a.slot]&&c.t>.07){go();NB.emit("castEnd",{ent:h,cast:c})}},onDone:go});weave(h,a);safe(a.onStart,"cast "+a.id,h,aim,a);return""}
  if(a.cast&&!lit(h,a)){h.model.play(a.castAnim||"cast",{loop:true});C.startCast(h,{name:a.name,dur:a.cast/hs,school:a.school,ability:a,move:a.castMove??.35,onDone:()=>{pay(h,a);const m=C.aim(h);if(!a.keepFace)h.face=m.ang;h.model.play(a.anim||"release",{dur:.35});h.lock=.18;h.moveMul=.6;fire(h,a,m)}});weave(h,a);safe(a.onStart,"cast "+a.id,h,aim,a);return""}
  pay(h,a);
  if(a.channel){const n=a.channel;h.model.play(a.anim||"channel",{loop:true});let tk=0,k=0;C.startCast(h,{name:a.name,dur:n.dur,school:a.school,ability:a,channel:true,move:n.move??.35,onTick:dt=>{tk-=dt;if(tk<=0){tk+=n.tick/hs;const m=C.aim(h);if(!a.keepFace)h.face=m.ang;safe(a.tick,"channel "+a.id,h,m,a,k++)}},onStop:()=>safe(a.onEnd,"channel end",h,a),onDone:()=>safe(a.onEnd,"channel end",h,a)});weave(h,a);fire(h,a,aim);return""}
  const L=(a.lock??.3)/hs;h.lock=L;h.moveMul=a.move??.35;weave(h,a);
  if(a.combo){h.comboT=1;a.step=(h.comboA===a?((a.step??-1)+1):0)%a.combo;h.comboA=a}
  const an=typeof a.anim==="function"?a.anim(h,a):a.anim;h.model.play(an||"attack1",{dur:Math.max(.16,L*1.15)});
  if(a.wind){const w=a.wind/hs;NB.emit("windup",{h,a,t:w});C.after(w,()=>{if(h.alive)fire(h,a,Object.assign(C.aim(h),{ang:h.face,dx:Math.sin(h.face),dz:Math.cos(h.face)}))})}else fire(h,a,aim);
  return"";
};
/* ---- forms: every light (L) and heavy (H) blow adds a letter to the string, and every string has its own move.
   NB.forms[class]={moves:{L,LL,LLL,LLLL,H,HH,HHH,LH,LLH,LLLH,HL,HHL},fuse:{"2L","2H","3L","3H","4L","4H"},arts:{"L2HH":..}}
   fuse: the first blow after a skill (2 Q, 3 E, 4 R). arts: hidden strings, matched against the end of everything pressed.
   A move: {name,desc,w:weight 1..5,wind,lock,chain,move,anim,range,lunge,gap,safe,bat,arc,school,start(h,aim,ab,c),use(h,aim,ab,c)}
   seconds: wind until use() (the hit), chain until the next blow may start, lock until the hero is free without one.
   c={key,kind:"move"|"fuse"|"art",n:blows in the string before this one,power:1 + .15 for each of them (fusions only)} ---- */
NB.forms={};
C.FORM={window:1,weave:2.4,wait:1.1,fuse:.15,tokens:6};
C.CHAIN={time:1.7,gap:.1,crit:.07,mul:.15,max:5,share:[0,0,0,.3,.4,.6],r:[0,0,0,2.6,3.1,4]};   /* criticals in a row: seconds to keep it, least pause, extra chance and extra damage per step, steps, blast from the third on */
const formSet=C.formsOf=h=>h.forms||NB.forms[h.cls]||null,strOf=h=>h.strT>0?h.str||"":"",histOf=h=>h.strT>0?h.hist||"":"";
C.formFor=(h,s)=>{const F=formSet(h);if(!F)return null;const c=s?"H":"L",str=strOf(h),n=str.length,hist=histOf(h)+c;
  if(F.arts)for(const k in F.arts)if(hist.endsWith(k))return{key:k,kind:"art",m:F.arts[k],n,power:1};
  if(h.woveT>0&&h.wove&&F.fuse&&F.fuse[h.wove+c])return{key:h.wove+c,kind:"fuse",m:F.fuse[h.wove+c],n,power:1+C.FORM.fuse*Math.min(4,n)};
  if(F.moves[str+c])return{key:str+c,kind:"move",m:F.moves[str+c],n,power:1};
  return F.moves[c]?{key:c,kind:"move",m:F.moves[c],n:0,power:1}:null};
/* what the next light and the next heavy blow would be, for the display */
C.nextForms=h=>({L:C.formFor(h,0),H:C.formFor(h,1),str:strOf(h),hist:histOf(h),wove:h.woveT>0?h.wove:"",t:Math.max(0,h.strT||0)});
/* one ability object per move: slot, icon and upgrades of its button, its own name, key and weight */
const formAb=(h,a,f)=>{const all=h.formAbs||(h.formAbs={}),id=f.key+a.slot;if(all[id])return all[id];const ab=Object.create(a),own={id:a.id+":"+f.key,name:f.m.name,desc:f.m.desc||"",school:f.m.school||a.school,form:f.key,kind:f.kind,w:f.m.w||1,step:f.kind==="move"&&/^L+$/.test(f.key)?f.key.length-1:0,finisher:f.key==="LLLL"};
  /* defined, not assigned: some names and texts of the heroes are getters */
  for(const k in own)Object.defineProperty(ab,k,{value:own[k],writable:true,enumerable:true,configurable:true});return all[id]=ab};
const meets=(h,aim,reachOut)=>{const L=NB.lock;if(L&&L.alive&&!L.untargetable&&NB.dist(h,L)-L.r<reachOut)return L;if(aim.target&&NB.dist(h,aim.target)-aim.target.r<reachOut)return aim.target;let b=null,m=1e9;for(const e of C.foesOf("hero")){const d=NB.dist(h,e)-e.r;if(d>reachOut)continue;const a=Math.abs(NB.wrap(NB.ang(h,e)-aim.ang));if(a>(d<2.5?1.3:.75))continue;const q=d*(1+a);if(q<m){m=q;b=e}}return b};
function useForm(h,a,f){
  const hs=hasteOf(h),aim=C.aim(h),m=f.m,ab=formAb(h,a,f),sure=lit(h,a),c={key:f.key,kind:f.kind,n:f.n,power:f.power,hit:0};
  const reachOut=(m.range||a.range||3)+(m.lunge||0),t=m.lunge||m.range?meets(h,aim,reachOut):null;c.target=t;
  if(t&&!a.keepFace){aim.ang=NB.ang(h,t);aim.dx=Math.sin(aim.ang);aim.dz=Math.cos(aim.ang);aim.x=t.x;aim.z=t.z;aim.dist=NB.dist(h,t);aim.target=t}
  h.face=aim.ang;pay(h,a);if(sure)h.trueAb=ab;
  let wind=(m.wind??.2)/hs,L=(m.lock??.5)/hs,ch=(m.chain??(m.lock??.5)*.75)/hs;
  /* the lunge: a blow closes the distance to its foe while it swings, unless the player walks the other way */
  h.rush=null;const mv=NB.input.move,away=mv.x*aim.dx+mv.z*aim.dz<-.25&&Math.hypot(mv.x,mv.z)>.3;
  if(t&&m.lunge&&!away&&!C.flag(h,"root")){const far=NB.dist(h,t)-t.r-(m.gap??1.2),go=NB.clamp(far,0,m.lunge);if(go>.12){const need=go/(go>3?30:22);if(need>wind){ch+=need-wind;L+=need-wind;wind=need}const w=Math.min(wind,Math.max(.07,need));h.rush={a:aim.ang,v:go/w,t:w,wait:wind-w,t0:t};if(go>2.2&&m.safe!==false)h.inv=Math.max(h.inv,wind+.05);c.rush=go}}
  h.lock=L;h.moveMul=m.move??.3;h.formT=0;h.formHit=wind;h.formNext=Math.max(wind+.04,ch);h.form=ab;
  h.str=f.kind==="art"?"":f.kind==="fuse"?(a.slot?"H":"L"):f.key;h.hist=f.kind==="art"?"":(histOf(h)+(a.slot?"H":"L")).slice(-C.FORM.tokens);h.strT=L+C.FORM.window;if(f.kind!=="move"||1){h.wove="";h.woveT=0}
  h.comboA=h.abs[0];h.comboT=1;h.abs[0].step=ab.step;if(a.slot===0)h.basicT=0;else h.handT=C.FORM.wait;
  /* blows of close fighters send shots back */
  h.bat=h.def.melee&&m.bat!==false?{a:wind-.1,b:wind+.16,r:(m.range||2.8)+.7,arc:m.arc||3.4,heavy:a.slot===1||f.kind!=="move",ab,rush:!!c.rush}:null;
  const an=typeof m.anim==="function"?m.anim(h,ab,c):m.anim;h.model.play(an||(a.slot?"attack3":"attack1"),{dur:Math.max(.18,L*1.08),hit:wind});
  safe(m.start,"form start "+f.key,h,aim,ab,c);
  const known=NB.save.forms||(NB.save.forms={}),mine=known[h.cls]||(known[h.cls]={}),fresh=!mine[f.key]&&!!(NB.run&&NB.run.state);if(NB.run&&NB.run.state)mine[f.key]=(mine[f.key]||0)+1;
  NB.emit("form",{h,a,ab,key:f.key,kind:f.kind,name:m.name,n:f.n,w:ab.w,fresh,wind});
  if(fresh&&f.key.length>1)NB.emit("formFound",{cls:h.cls,key:f.key,kind:f.kind,name:m.name,desc:m.desc||""});
  const id=h.formId=(h.formId||0)+1;
  C.after(wind,()=>{if(!h.alive||h.formId!==id||h.dashT>0&&!m.keep)return;const q=Object.assign(C.aim(h),{ang:h.face,dx:Math.sin(h.face),dz:Math.cos(h.face)});if(t&&t.alive&&!a.keepFace&&NB.dist(h,t)<reachOut+1){q.ang=h.face=NB.ang(h,t);q.dx=Math.sin(q.ang);q.dz=Math.cos(q.ang);q.target=t;q.x=t.x;q.z=t.z;q.dist=NB.dist(h,t)}
    h.formDone=true;if(a.gain)C.gain(a.gain);safe(m.use,"form "+f.key,h,q,ab,c);NB.emit("ability",{h,a:ab,aim:q})});
  h.formDone=false;return"";
}
/* fast fingers: up to two blows wait for their turn in the order they were pressed. A skill pressed after a waiting blow comes after it, but skips the second one */
C.QUEUE={most:2,life:.95};
/* the main skill that is not ready never holds up anything: the queue looks past it, the basic attack runs on, and it comes as soon as it is ready */
const idle1=h=>!h.abs[1]||!!C.ready(h,h.abs[1]),front=h=>{const q=h.queue;if(q)for(let i=0;i<q.length;i++)if(q[i].s!==1||!idle1(h))return i;return-1};
function queueUp(h,dt){const I=NB.input,q=h.queue||(h.queue=[]),was=h.wasPressed||(h.wasPressed=[0,0,0,0,0,0,0,0,0]),at=h.pressAt||(h.pressAt=[0,0,0,0,0,0,0,0,0]);
  const held=!!h.form&&h.lock>0&&h.formT<h.formNext;/* a click made during a slow blow waits until that blow can chain */
  for(let i=q.length-1;i>=0;i--)if(!(held&&i===front(h))&&(q[i].t-=dt)<=0)q.splice(i,1);
  for(let s=0;s<9;s++){const p=I.pressed[s];if(p>was[s]+.02){at[s]=NB.time;if(s<2){if(q.length>=C.QUEUE.most)q.length=C.QUEUE.most-1;q.push({s,t:C.QUEUE.life,at:NB.time})}else if(q.length>1)q.length=1}was[s]=p}}
const waits=(h,s)=>{const i=front(h);return i>=0&&h.queue[i].at<h.pressAt[s]};
/* a skill weaves itself into the string: the string waits, and the next blow is a fusion */
const weave=(h,a)=>{if(a.slot<2||!formSet(h))return;if(a.slot>5){if(h.strT>0)h.strT+=(h.cast?h.cast.dur:h.lock)+.2;if(h.woveT>0)h.woveT+=(h.cast?h.cast.dur:h.lock)+.2;return}/* the skills of the build pause the string, they do not change it */h.strT=Math.max(strOf(h)||histOf(h)?h.strT:0,(h.cast?h.cast.dur:h.lock)+C.FORM.weave);h.hist=(h.strT>0?h.hist||"":"")+a.slot;h.hist=h.hist.slice(-C.FORM.tokens);h.wove=a.slot<5?String(a.slot):"";h.woveT=h.wove?(h.cast?h.cast.dur:h.lock)+C.FORM.weave:0;h.handT=C.FORM.wait+.5+(h.cast?h.cast.dur:h.lock)};
/* shots that meet a swing fly back to the one who sent them */
C.BAT={dmg:[60,130],speed:24,charge:4};
const sendBack=(h,p,heavy,ab)=>{const s=p.src;p.team="hero";p.src=h;p.returned=true;p.hits=[];p.trav=0;p.range=22;p.pierce=0;p.dmg=C.BAT.dmg[heavy?1:0];p.speed=C.BAT.speed;p.homing=9;p.target=s&&s.alive?s:null;p.ang=p.target?NB.ang(p,s):h.face;p.ability=ab;p.crit=0;p.knock=5;p.onTick=null;p.onEnd=null;p.onHit=t=>{if(t.alive&&!t.boss)C.status(t,"stun",{dur:heavy?1.1:.7,src:h})};
  C.charge(C.BAT.charge);NB.emit("deflect",{h,p,to:p.target,heavy,x:p.x,z:p.z})};
const canReturn=p=>p.team==="foe"&&!p.ghost&&p.dmg>0&&p.r>=.05;
function batShots(h){const b=h.bat,q=h.formT;if(!b)return;if(q>b.b){h.bat=null;return}if(q<b.a&&!b.rush)return;
  for(const p of shots){if(!canReturn(p))continue;const d=Math.hypot(p.x-h.x,p.z-h.z);if(d>b.r||d>1.1&&Math.abs(NB.wrap(Math.atan2(p.x-h.x,p.z-h.z)-h.face))>b.arc/2)continue;sendBack(h,p,b.heavy,b.ab)}}
/* ---- strike back: a fresh press of the right button in the last BACK.win seconds before a warned blow lands (q.back). The hero goes through the blow unhurt, everything he was doing is cut short,
   and his slot 1 comes out at once: free, instant, critical and BACK.mul times as strong. Pressed too early (up to BACK.early seconds before) the chance for that blow is gone.
   After one answer BACK.safe seconds of safety. Shots close to him fly back to the sender. h.back={src,t} until the next ability; ev.back on its damage, also on the parts of it that come later (BACK.lasts seconds, until slot 1 is used again), whatever he does meanwhile; event strikeBack {h,src,deadly,q} ---- */
C.BACK={win:.30,pad:.06,early:.8,mul:2,plate:.6,reel:.8,safe:.5,reach:9,gain:.15,shots:2.6,lasts:1.3};
C.canBack=q=>{const s=q.src;if(q.team!=="foe"||q.aim||!s||!s.foe||!(q.dmg||q.onHit))return false;return!!(q.deadly||s.boss||s.elite||s.def&&s.def.role==="heavy"&&(q.dmg||11)>=11)};
function strikeBack(h){
  const I=NB.input,B=C.BACK,p=I.pressed[1]||0,n=I.count?I.count[1]:0,fresh=p>(h.backP||0)+.02||n!==(h.backN??n);h.backP=p;h.backN=n;
  if(!fresh||NB.noControl||C.stunned(h)||h.dashT>0||!h.abs[1])return false;
  for(const s of shots.slice()){if(!canReturn(s))continue;const d=Math.hypot(s.x-h.x,s.z-h.z);if(d<B.shots&&Math.abs(NB.wrap(Math.atan2(h.x-s.x,h.z-s.z)-s.ang))<.7)sendBack(h,s,true,h.abs[1])}
  if(NB.time-(h.backAt??-9)<B.safe&&NB.time>=(h.backAt??-9))return false;
  const win=B.win+(I.pad?B.pad:0);let b=null,m=1e9;
  for(const q of teles){if(!q.back||q.lost)continue;const l=q.dur-q.t;if(l<0||l>B.early||!C.inTele(q,h,l>win?1:.12))continue;if(l>win)q.lost=true;else if(l<m){m=l;b=q}}
  if(!b||!b.src||!b.src.alive)return false;
  /* through the blow */
  const s=b.src,a=h.abs[1],deadly=!!b.deadly;h.backAt=NB.time;I.pressed[1]=0;h.backP=0;if(h.wasPressed)h.wasPressed[1]=0;if(h.queue)h.queue.length=0;
  if(h.cast)C.interrupt(h,true);h.formId=(h.formId||0)+1;h.form=null;h.bat=null;h.rush=null;h.lock=0;h.beat=0;C.cleanse(h,"root");h.inv=Math.max(h.inv,m+B.safe);
  for(const q of teles.slice())if(q.src===s&&q.dur-q.t<=m+.12)C.dropTele(q);
  NB.emit("strikeBack",{h,src:s,deadly,q:b});
  if(s.plate>0)C.crack(s,s.plateMax*(s.boss?C.PERFECT[2]:B.plate));
  if(s.alive&&!s.boss&&!s.elite&&!s.fixed){const w=NB.ang(h,s);s.kx=Math.sin(w)*16;s.kz=Math.cos(w)*16;C.lift(s,1.6,.6)}
  C.gain(h.resMax*B.gain);C.charge(6);
  const go=()=>{if(!h.alive)return;h.lock=0;h.rush=null;if(h.cast)C.interrupt(h,true);if(s.alive){h.face=NB.ang(h,s);I.aim={x:s.x,z:s.z}}
    h.back=h.backK={src:s,t:NB.time,fresh:true,used:false};h.backHit=NB.time+B.lasts;h.backNew=true;(h.lits=h.lits||{})[1]={slot:1,t:.5,dur:.5,ab:a,back:true};const why=C.useAbility(h,a);unlit(h,1);
    if(why&&s.alive)C.damage(h,s,330,{ability:a,school:a.school,knock:8});
    const k=h.back;C.after(.7,()=>backExtra(h,k))};
  const far=NB.dist(h,s)-s.r-1.3;
  if(h.def.melee&&far>.3&&far<B.reach&&s.alive){const t=Math.max(.05,far/70);h.lock=t+.05;h.rush={a:NB.ang(h,s),v:far/t,t,wait:0,t0:s};C.after(t,go)}else go();
  return true}
/* what the class adds, once, after the blow has hit */
const backExtra=(h,k)=>{if(!k||k.used||!h.alive)return;k.used=true;const u=h.def.back&&h.def.back.use;if(u)safe(u,"strike back "+h.cls,h,k.src)};
/* thrown into the air: helpless until it lands. Not for demon kings and what stands fixed */
C.lift=(e,high=1.7,dur=.62)=>{if(!e.alive||e.plate>0||e.boss||e.fixed||e.flying)return false;e.air={t:0,dur,h:high*(e.elite?.6:1),y0:e.y||0};C.status(e,"stun",{dur:dur+.1,src:NB.hero});return true};
const airborne=(e,dt)=>{const q=e.air;q.t+=dt;const k=Math.min(1,q.t/q.dur);e.y=q.y0*(1-k)+4*q.h*k*(1-k);if(k>=1){e.air=null;e.y=0;NB.emit("landed",{ent:e})}};
/* criticals in a row: every step hits harder and shows larger, from the third on the foe bursts and hurts everybody around it */
function chainOf(h,spread){const K=C.CHAIN,t=NB.time,on=h.critN>0&&t<h.critT&&h.critT-t<=K.time;if(spread&&spread.lv&&t-spread.lvT<.1)return spread.lv;
  if(on&&t-h.critAt<K.gap)return h.critN;h.critN=on?Math.min(K.max,h.critN+1):1;h.critT=t+K.time;h.critAt=t;h.critNew=true;return h.critN}
/* a dodge at the last moment: a blow of a foe that would land within PERFECT[0] seconds, or a shot closer than PERFECT[1] metres. It always saves, however large the blow is,
   gives a counter (the next own blow is critical and COUNTER times as strong, see h.counter) and breaks a piece out of the armor of whoever struck */
C.PERFECT=[.3,2.1,.35];C.COUNTER={time:3,mul:1.5};
const lastMoment=h=>{let b=null,m=C.PERFECT[0];for(const q of teles){if(q.team==="hero"||q.aim||!(q.dmg||q.onHit||q.status))continue;const l=q.dur-q.t;if(l<m&&l>=0&&C.inTele(q,h,.25)){m=l;b={src:q.src,left:l}}}
  if(!b)for(const z of zones){if(z.team!=="foe"||z.harmless||!z.delay||z.t>=z.delay)continue;const l=z.delay-z.t;if(l<m&&Math.hypot(z.x-h.x,z.z-h.z)<z.r+h.r){m=l;b={src:z.src,left:l}}}
  if(!b)for(const p of shots)if(p.team==="foe"&&p.dmg>0&&!p.ghost){const d=Math.hypot(p.x-h.x,p.z-h.z);if(d<C.PERFECT[1]&&Math.abs(NB.wrap(Math.atan2(h.x-p.x,h.z-p.z)-p.ang))<.5){b={src:p.src,left:d/Math.max(4,p.speed)};break}}
  return b};
C.dash=h=>{
  if(h.dashN<1||C.stunned(h)||C.flag(h,"root"))return;const mv=NB.input.move,l=Math.hypot(mv.x,mv.z),a=l>.1?Math.atan2(mv.x,mv.z):h.face,d=h.def.dash||{};
  const near=lastMoment(h);
  if(h.cast)C.interrupt(h,true);h.dashN--;if(h.dashCd<=0)h.dashCd=(d.cd||1.1)*(h.dashMul||1);
  h.dashT=d.time||.2;h.dashA=a;h.dashV=(d.dist||4.6)/h.dashT;h.inv=Math.max(h.inv,h.dashT+.06);h.lock=0;h.rush=null;h.bat=null;if(h.queue)h.queue.length=0;if(!h.formDone)h.formId=(h.formId||0)+1;h.form=null;if(h.strT>0)h.strT=Math.max(h.strT,h.dashT+.7);h.face=a;h.model.play("dash",{dur:h.dashT+.08});
  if(near){h.inv=Math.max(h.inv,near.left+.1);h.counter=C.COUNTER.time;C.charge(4);const f=near.src;if(f&&f.alive&&f.plate>0)C.crack(f,f.plateMax*C.PERFECT[2]);NB.emit("perfect",{h,src:f})}
  safe(d.onDash,"dash",h,a);NB.emit("dash",{h,a,perfect:!!near});
};
C.BEAT=.85;
/* the ultimate fills with the time he fights, not with the number of foes: one percent costs as much damage as he has dealt lately in ULT.sec/100 seconds.
   So a hero who keeps hitting has it after about ULT.sec seconds (first room, last room), with one foe or with ten, weak or strong. Below ULT.low of the reference damage it takes longer */
C.ULT={sec:[46,32],calm:5,low:.7,hurt:10};const flow=C.ULT.flow={v:0,t:0},cost1=[0,0];
const flowOn=n=>{const t=NB.time,d=Math.min(t-flow.t,.6);/* pauses do not count, or every first blow of a fight would be cheap */flow.v=(d<0?0:flow.v*Math.exp(-d/C.ULT.calm))+n/C.ULT.calm;flow.t=t};
NB.on("runStart",()=>{flow.v=0});
Object.defineProperty(C,"TOLL",{configurable:true,get(){const U=C.ULT,x=NB.clamp(NB.difficulty&&NB.difficulty.x||0,0,1),ref=480*(1+3.1*x)*U.low;cost1[0]=cost1[1]=Math.max(ref,flow.v)*(U.sec[0]+(U.sec[1]-U.sec[0])*x)/100;return cost1}});
let warnT=0;
/* ---- lock on: Tab or a click picks a foe, skills go to it and the basic attack repeats by itself in range ---- */
/* kingOut: the locked king fell or left, and the player did not let go. The next king who can be hit is locked at once */
NB.lock=null;let kingOut=false;
const nextKing=(h,not)=>{let n=null,m=30;for(const e of C.foesOf("hero"))if(e.boss&&e!==not&&!e.untargetable){const d=NB.dist(h,e);if(d<m){m=d;n=e}}return n};
C.setLock=e=>{kingOut=false;if(NB.lock===e)return;NB.lock=e||null;if(e){NB.target=e;e.seenT=6}NB.emit("lock",{ent:NB.lock})};
C.nextLock=()=>{const h=NB.hero;if(!h)return;const l=C.foesOf("hero").filter(e=>NB.dist(e,h)<(e.boss?40:17)).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));if(!l.length){C.setLock(null);return}
  h.tabbed=(h.tabbed||[]).filter(e=>l.includes(e));let n=l.find(e=>!h.tabbed.includes(e)&&e!==NB.lock);if(!n){h.tabbed=[];n=l.find(e=>e!==NB.lock)||l[0]}h.tabbed.push(n);C.setLock(n)};
C.pickAt=(x,z)=>{let b=null,m=1.1;for(const e of C.foesOf("hero")){const d=Math.min(Math.hypot(e.x-x,e.z-z),Math.hypot(e.x-x,e.z-.9-z))-e.r;if(d<m){m=d;b=e}}return b};
NB.on("key",k=>{if(k==="Tab"&&NB.hero&&!NB.noControl&&!(NB.game&&NB.game.paused))C.nextLock()});
NB.on("click",e=>{if(e.button!==0||!NB.hero||NB.noControl||NB.save.options.lock===false||(NB.game&&NB.game.paused))return;const g=NB.render.ground(e.clientX,e.clientY),t=C.pickAt(g.x,g.z);if(t)C.setLock(t);else if(NB.lock)C.setLock(null)});
NB.on("roomStart",()=>C.setLock(null));
const reach=a=>typeof a.range==="number"?a.range:3;
function autoAttack(h,dt){
  if(kingOut&&!(NB.lock&&NB.lock.boss)){const n=nextKing(h);if(n)C.setLock(n)}
  const L=NB.lock;h.auto=false;if(!L)return;
  if(!L.alive||L.gone||L.untargetable){/* another king takes over before any small foe */const n=nextKing(h,L),was=L.boss||kingOut;C.setLock(n||C.nearest("hero",h.x,h.z,11));kingOut=!!was&&!n;return}
  NB.target=L;L.seenT=Math.max(L.seenT||0,1);const a=h.abs[0];if(NB.save.options.auto===false||h.cast||C.stunned(h)||C.flag(h,"veil"))return;
  if(h.handT>0)return;
  h.auto=NB.dist(h,L)-L.r<=reach(a)*(h.mods.area||1)-.1;
}
/* ---- Struck True: a direct crit may make one skill ready, free, instant and sure to crit ---- */
C.proc=(slot,t=8)=>{const h=NB.hero,a=h&&h.abs[slot];if(!a)return;const p={slot,t,dur:t,ab:a},was=C.lit(h,slot);(h.lits=h.lits||{})[slot]=p;h.proc=p;h.procCd=5;NB.emit("proc",{h,slot,a,again:was})};
C.unlight=slot=>{const h=NB.hero;if(h)unlit(h,slot)};
NB.on("damage",e=>{const h=NB.hero;if(!e.crit||e.src!==h||!h||!h.alive||h.def.procs||e.kind==="dot"||e.kind==="boon"||e.struckTrue||h.proc||h.procCd>0||e.tgt.team!=="foe"||!NB.chance(.3))return;
  const l=[2,3,4].filter(s=>h.abs[s]&&!h.abs[s].ult&&!h.abs[s].hold);if(!l.length)return;const cold=l.filter(s=>h.abs[s].cdT>0);C.proc(NB.pick(cold.length?cold:l))});
function heroUpdate(h,dt){
  const I=NB.input;
  for(const a of h.abs)if(a.cdT>0){a.cdT-=dt;if(a.cdT<=0&&a.charges){a.ch++;if(a.ch<a.charges)a.cdT=a.cdMax;else a.cdT=0}}
  h.dashCd-=dt;if(h.dashCd<=0&&h.dashN<h.mods.dashes){h.dashN++;if(h.dashN<h.mods.dashes)h.dashCd=((h.def.dash&&h.def.dash.cd)||1.1)*(h.dashMul||1)}
  if(h.counter>0)h.counter-=dt;if(h.back&&NB.time-h.back.t>1.6)h.back=null;
  strikeBack(h);
  h.trueT=(h.trueT||0)-dt;h.procCd=(h.procCd||0)-dt;if(h.lits)for(const k in h.lits)if((h.lits[k].t-=dt)<=0)unlit(h,+k);if(h.proc&&!(h.lits&&h.lits[h.proc.slot]===h.proc)&&(h.proc.t-=dt)<=0)h.proc=null;
  h.handT=(h.handT||0)-dt;if(!h.cast&&h.lock<=0){h.strT=(h.strT||0)-dt;h.woveT=(h.woveT||0)-dt}if(h.strT<=0){h.str="";h.hist=""}h.formT=(h.formT||0)+dt;batShots(h);const forms=!!formSet(h);if(forms)queueUp(h,dt);
  autoAttack(h,dt);h.beat=Math.max(0,(h.beat||0)-dt);h.basicT=(h.basicT||0)+dt;
  h.lock-=dt;h.comboT-=dt;if(h.comboT<=0)h.comboA=null;warnT-=dt;
  const R=h.def.resource;if(R.regen)h.res=NB.clamp(h.res+R.regen*dt*(R.regen>0?h.mods.gain:1),0,h.resMax);
  safe(h.def.update,"class update",h,dt);
  if(I.dash>0&&!NB.noControl){const n=h.dashN;C.dash(h);if(h.dashN<n)I.dash=0}
  if(h.dashT>0){h.dashT-=dt;const st=Math.max(1,Math.ceil(h.dashV*dt/.3));for(let i=0;i<st;i++){h.x+=Math.sin(h.dashA)*h.dashV*dt/st;h.z+=Math.cos(h.dashA)*h.dashV*dt/st;C.collide(h)}propsNear(h.x,h.z,.8);h.mvx=h.mvz=0;return}
  if(h.rush){const q=h.rush;if(q.wait>0)q.wait-=dt;else{const d=Math.min(dt,q.t),st=Math.max(1,Math.ceil(q.v*d/.3));if(q.t0&&q.t0.alive){q.a=NB.ang(h,q.t0);h.face=q.a}for(let i=0;i<st;i++){h.x+=Math.sin(q.a)*q.v*d/st;h.z+=Math.cos(q.a)*q.v*d/st;C.collide(h)}q.t-=dt;if(q.t<=0)h.rush=null;h.lock-=0;h.mvx=h.mvz=0;return}}
  const stun=C.stunned(h)||NB.noControl;
  if(h.form&&h.lock>0&&h.formDone&&(h.formT>=h.formNext&&(h.queue.length||I.slot[0]||I.slot[1]||h.auto)||h.formT>=h.formHit+.05&&h.beat<=0&&[2,3,4,5].some(s=>I.pressed[s]>0&&h.abs[s]&&!waits(h,s)&&!C.ready(h,h.abs[s]))||[6,7,8].some(s=>I.pressed[s]>0&&!C.ready(h,h.abs[s]))))h.lock=0;
  /* a skill may cut the end of a basic blow short, once that blow has landed */
  if(!h.form&&h.lock>0&&h.comboA===h.abs[0]&&h.basicT>(h.abs[0].wind||0)/hasteOf(h)+.05&&h.beat<=0&&[1,2,3,4,5].some(s=>I.pressed[s]>0&&h.abs[s]&&!C.ready(h,h.abs[s])))h.lock=0;
  /* the same for a main skill that is no string (plain): once it has fired, Q, E and R need not wait for its end. Never in the middle of a leap */
  if(!h.form&&h.lock>0&&h.cut&&NB.time>=h.cut&&!h.flying&&!h.rush&&[2,3,4,5].some(s=>{const a=h.abs[s];return a&&I.pressed[s]>0&&(h.beat<=0||lit(h,a))&&!(forms&&waits(h,s))&&!C.ready(h,a)}))h.lock=0;
  if(!stun&&h.cast)for(const a of h.abs)if(a&&a.between&&I.pressed[a.slot]>0&&!C.useAbility(h,a)){I.pressed[a.slot]=0;if(h.wasPressed)h.wasPressed[a.slot]=0}
  /* the ultimate does not wait for an own channel: it breaks it */
  if(!stun&&h.cast&&h.cast.channel&&I.pressed[5]>0){const a=h.abs[5];if(a&&h.cast.ability!==a&&!C.ready(h,a)){C.interrupt(h,true);h.lock=0;h.beat=0}}
  if(!stun&&h.lock<=0&&!(h.cast)){
    const Q=forms?h.queue:null,qi=Q?front(h):-1,next=!Q?-1:qi>=0?Q[qi].s:I.slot[1]&&!idle1(h)?1:I.slot[0]||h.auto?0:-1;
    if(Q&&next!==1&&I.pressed[1]>.33&&warnT<=0&&h.abs[1]){const why=C.ready(h,h.abs[1]);if(why){warnT=.7;h.denied=why;NB.emit("warn",why)}}
    for(let s=8;s>=0;s--){const a=h.abs[s];if(!a)continue;if(Q&&s>1&&s<6&&I.pressed[s]>0&&waits(h,s)){I.pressed[s]=Math.max(I.pressed[s],.25);h.wasPressed[s]=I.pressed[s];continue}
      if(Q&&s<2?s===next:I.pressed[s]>0||(I.slot[s]&&(s<2||a.hold))||(s===0&&h.auto)){if(s>(forms?1:0)&&s<6&&h.beat>0&&!lit(h,a))continue;const why=C.useAbility(h,a);if(!why){I.pressed[s]=0;if(Q){h.wasPressed[s]=0;if(s<2&&qi>=0){Q.splice(qi,1);if(qi===0&&Q.length)Q[0].t=Math.max(Q[0].t,.9)}}if(s>5);else if(s>(forms?1:0))h.beat=h.beatMax=C.BEAT/hasteOf(h);else if(s===0)h.basicT=0;break}else if(I.pressed[s]>0&&warnT<=0&&s>0&&I.pressed[s]>.33){warnT=.7;h.denied=why;NB.emit("warn",why)}}}
  }else if(h.cast&&h.cast.channel&&h.cast.ability.hold&&!I.slot[h.cast.ability.slot]&&h.cast.t>.15)C.interrupt(h,true);
  const c=h.cast,mm=(h.lock>0?(h.auto&&h.comboA===h.abs[0]&&!I.slot[0]?Math.max(.8,h.moveMul):h.moveMul):1)*(c?c.move:1);
  if(stun||C.flag(h,"root")){h.mvx=h.mvz=0}else{h.mvx=I.move.x*mm;h.mvz=I.move.z*mm}
  if(c||h.lock>0){if(c&&!(c.ability&&c.ability.keepFace))h.face=NB.turn(h.face,C.aim(h).ang,14*dt)}else if(Math.hypot(h.mvx,h.mvz)>.1)h.face=NB.turn(h.face,Math.atan2(h.mvx,h.mvz),16*dt);
}
/* controller, no lock: who is meant? Right stick: whoever stands in that line. Left stick: the best foe on that side, near ones first.
   No stick, or a far fighter who walks backwards: the foe who is close and in front, wherever he is. The last one keeps a small lead, so a string does not jump about */
let meant=null;
function padTarget(I,h){
  const a=I.padAim||{x:Math.sin(h.face),z:Math.cos(h.face)},w=Math.atan2(a.x,a.z),how=I.padHow,far=!h.def.melee,reach=far?14:9;let b=null,m=1e9,c=null,n=1e9;
  for(const e of C.foesOf("hero")){if(e.untargetable||!C.sees(e))continue;const d=NB.dist(e,h)-e.r;if(d>reach)continue;const k=Math.abs(NB.wrap(NB.ang(h,e)-w)),s=e===meant?.75:1;
    if(k<(how==="aim"?.6:.95)){const q=(how==="aim"?k*8+d*.15:(d+1)*(1+k*1.5))*s;if(q<m){m=q;b=e}}
    const q=(d+1)*(1+k*.35)*s;if(q<n){n=q;c=e}}
  if(!b&&(!how&&(far||n<7)||how==="walk"&&far))b=c;
  meant=b;I.aim=b?{x:b.x,z:b.z}:{x:h.x+a.x*6,z:h.z+a.z*6};
}
NB.system("combat",dt=>{
  for(let i=timers.length-1;i>=0;i--){const t=timers[i];if(!t)continue;t.s-=dt;if(t.s<=0){timers.splice(timers.indexOf(t),1);safe(t.f,"timer")}}
  const I=NB.input,h=NB.hero;
  if(I.pad){if(h)padTarget(I,h)}
  else if(!NB.manualAim)I.aim=NB.render.ground(I.mx,I.my);
  if(NB.lock&&NB.lock.alive&&h)I.aim={x:NB.lock.x,z:NB.lock.z};
  for(const e of NB.ents.slice()){
    if(e.gone)continue;
    if(!e.alive){e.deadT+=dt;if(e.model){safe(e.model.update,"model",dt,e)}if(e!==h&&e.deadT>(e.boss?3:1.3))C.remove(e);continue}
    e.inv-=dt;if(e.brokenT>0)e.brokenT-=dt;if(e.taunt)e.taunt.t-=dt;if(e.life){e.life-=dt;if(e.life<=0){C.kill(e,null);continue}}
    for(const s of e.statuses.slice()){
      s.t-=dt;
      if(s.def.every){s.tk-=dt;if(s.tk<=0){s.tk+=s.def.every;if(s.def.dot)C.damage(s.src,e,s.def.dot*s.stacks*s.power,{school:s.def.school,kind:"dot",status:s.id});if(s.def.hot)C.heal(s.src,e,s.def.hot*s.stacks*s.power,{quiet:false});safe(s.def.onTick,s.id,e,s)}}
      if(s.t<=0){const i=e.statuses.indexOf(s);if(i>=0)e.statuses.splice(i,1);safe(s.def.onExpire,s.id,e,s)}
      if(!e.alive)break;
    }
    if(!e.alive)continue;
    const c=e.cast;
    if(c){c.t+=dt;safe(c.onTick,"cast tick",dt);if(e.cast===c&&c.t>=c.dur){e.cast=null;safe(c.onDone,"cast done",e);if(e===h&&c.channel){h.lock=0;h.model.play("idle")}NB.emit("castEnd",{ent:e,cast:c})}}
    if(e===h)heroUpdate(e,dt);
    else if(C.stunned(e)){e.mvx=e.mvz=0}
    else if(C.flag(e,"charm")&&e.foe)confused(e,dt);
    else if(C.flag(e,"fear")&&h){const a=NB.ang(h,e);e.mvx=Math.sin(a);e.mvz=Math.cos(a);e.face=a}
    else safe(e.ai,"ai "+(e.type||e.name),e,dt);
    if(C.flag(e,"root"))e.mvx=e.mvz=0;
    const sp=e.speed*C.mod(e,"speed")*(e===h?h.mods.speed:1);
    e.vx=e.mvx*sp;e.vz=e.mvz*sp;e.moving=Math.hypot(e.vx,e.vz);
    if(e.pulled){const q=e.pulled,k=Math.min(1,dt/Math.max(dt,q.t));e.x+=(q.x-e.x)*k;e.z+=(q.z-e.z)*k;e.kx=e.kz=0;if((q.t-=dt)<=0)e.pulled=null}
    if(!e.fixed){e.x+=(e.vx+e.kx)*dt;e.z+=(e.vz+e.kz)*dt}const k=Math.exp(-8*dt);e.kx*=k;e.kz*=k;
    if(!e.flying)C.collide(e);
    /* nobody leaves the hall: a broken or outside position goes back to the last good one, else to a free spot near the middle */
    if(NB.room&&(e===h||e.foe||e.x!==e.x||e.z!==e.z)&&!(Math.abs(e.x)<=NB.room.w/2+.6&&Math.abs(e.z)<=NB.room.d/2+.6)){const ok=e.okX!==undefined,q=ok?{x:e.okX,z:e.okZ}:C.free(0,0,e.r);e.x=q.x;e.z=q.z;if(!(Math.abs(e.kx)<99))e.kx=0;if(!(Math.abs(e.kz)<99))e.kz=0;if(!(Math.abs(e.face)<1e6))e.face=0;C.fetched=(C.fetched||0)+1;C.fetchedWho=e.type||e.name}else{e.okX=e.x;e.okZ=e.z}
    if(e.air)airborne(e,dt);if(e.hitT>0)e.hitT-=dt;if(e.seenT>0)e.seenT-=dt;
    if(e.model){e.model.root.position.set(e.x,e.y,e.z);e.model.root.rotation.y=e.face;safe(e.model.update,"model",dt,e)}
  }
  const L=NB.ents;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!a.alive||!b.alive||a.ghost||b.ghost||(a===h&&(h.dashT>0||h.rush))||(b===h&&(h.dashT>0||h.rush)))continue;const dx=b.x-a.x,dz=b.z-a.z,m=(a.r+b.r)*.92,q=dx*dx+dz*dz;if(q<m*m){const d=Math.sqrt(q)||.01,o=(m-d)/d,ma=a.fixed?1e4:a.mass,mb=b.fixed?1e4:b.mass,w=mb/(ma+mb);a.x-=dx*o*w;a.z-=dz*o*w;b.x+=dx*o*(1-w);b.z+=dz*o*(1-w)}}
  for(let i=shots.length-1;i>=0;i--){const p=shots[i];if(!p)continue;
    if(p.homing){const t=p.target&&p.target.alive?p.target:C.nearest(p.team,p.x,p.z,9,p.hits);if(t){p.target=t;p.ang=NB.turn(p.ang,NB.ang(p,t),p.homing*dt)}}
    safe(p.onTick,"shot tick",p,dt);
    const st=Math.max(1,Math.ceil(p.speed*dt/.4));let done=false;
    for(let k=0;k<st&&!done;k++){const q=p.speed*dt/st;p.x+=Math.sin(p.ang)*q;p.z+=Math.cos(p.ang)*q;p.trav+=q;
      for(const e of C.foesOf(p.team)){if(p.hits.includes(e)||Math.hypot(e.x-p.x,e.z-p.z)>e.r+p.r||(e.inv>0&&e===h)||p.team==="hero"&&!C.sees(e))continue;p.hits.push(e);if(p.dmg)C.damage(p.src,e,p.dmg,{school:p.school,ability:p.ability,knock:p.knock,crit:p.crit,kind:"shot",shot:p,from:{x:p.x-Math.sin(p.ang),z:p.z-Math.cos(p.ang)}});safe(p.onHit,"shot hit",e,p);if(p.pierce--<=0){done=true;break}}
      if(!done&&p.team==="hero"&&NB.room&&NB.room.props&&NB.room.props.length&&p.dmg>0)for(const b of NB.room.props)if(Math.hypot(b.x-p.x,b.z-p.z)<(b.r||.5)+p.r){C.breakProp(b);if(b.solid!==false&&p.pierce--<=0)done=true;break}
      if(!done&&(p.trav>=p.range||(!p.ghost&&C.blocked(p.x,p.z)))){p.wall=p.trav<p.range;done=true}}
    if(p.fx.update)safe(p.fx.update.bind(p.fx),"shot fx",dt,p);if(done){const n=shots.indexOf(p);if(n>=0)endShot(p,n)}}
  for(const z of zones.slice()){z.t+=dt;if(z.follow){z.x=z.follow.x;z.z=z.follow.z;if(!z.follow.alive)z.t=z.dur}z.tk-=dt;if(z.tk<=0&&z.t>=(z.delay||0)){z.tk+=z.every;safe(z.onTick,"zone",C.circle(z.team,z.x,z.z,z.r),z)}if(z.fx.update)safe(z.fx.update.bind(z.fx),"zone fx",dt,z);if(z.t>=z.dur){const i=zones.indexOf(z);if(i>=0)zones.splice(i,1);safe(z.onEnd,"zone end",z);z.fx.end&&z.fx.end()}}
  for(const q of teles.slice()){q.t+=dt;if(q.follow&&q.follow.alive){q.x=q.follow.x;q.z=q.follow.z;if(q.track)q.ang=q.follow.face}if(q.fx.update)safe(q.fx.update.bind(q.fx),"tele fx",dt,q);
    if(q.t>=q.dur){const i=teles.indexOf(q);if(i<0)continue;teles.splice(i,1);q.fx.end&&q.fx.end(true);if(q.dmg||q.onHit)for(const e of C.foesOf(q.team))if(C.inTele(q,e)){if(e.inv>0){if(e===h)NB.emit("dodge",{ent:e,q});continue}if(q.dmg)C.damage(q.src,e,q.dmg,{school:q.school,knock:q.knock,tele:q,from:q.shape==="circle"?q:null});if(q.status)C.status(e,q.status,{src:q.src,dur:q.statusDur});safe(q.onHit,"tele hit",e,q)}safe(q.onEnd,"tele end",q)}}
  if(NB.target&&(!NB.target.alive||NB.target.gone))NB.target=null;
},20);
NB.system("room",dt=>{if(NB.room&&NB.room.update)NB.room.update(dt)},60);
/* rewards for fighting well: every class charges its ultimate from damage */
NB.on("damage",e=>{const h=NB.hero;if(!h)return;if(e.src&&e.src.team==="hero"&&e.tgt.team==="foe"&&e.dealt>0){flowOn(e.dealt);C.charge(e.dealt/C.TOLL[0])}if(e.tgt===h)C.charge(e.dealt/h.maxHp*C.ULT.hurt)});
})();
