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
C.remove=e=>{const i=NB.ents.indexOf(e);if(i>=0)NB.ents.splice(i,1);if(e.model){safe(e.model.dispose,"dispose");NB.scene.remove(e.model.root)}if(NB.target===e)NB.target=null;e.gone=true};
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
 ["chill",{name:"Chilled",glyph:"shard",school:"rime",dur:3,mods:{speed:.6}}],["freeze",{name:"Frozen",glyph:"shard",school:"rime",dur:1.6,stun:true}],["stun",{name:"Stunned",glyph:"star",school:"steel",dur:1.2,stun:true}],["root",{name:"Rooted",glyph:"roots",school:"verdant",dur:2,root:true}],["silence",{name:"Silenced",glyph:"rune",school:"hollow",dur:2,silence:true}],["fear",{name:"Afraid",glyph:"eye",school:"hollow",dur:2,fear:true}],
 ["mark",{name:"Marked",glyph:"eye",school:"steel",dur:6,mods:{taken:1.2}}],["weaken",{name:"Weakened",glyph:"tear",school:"hollow",dur:5,mods:{dealt:.75}}],
 ["haste",{name:"Quickened",glyph:"wing",school:"gale",dur:6,harmful:false,mods:{haste:1.3}}],["swift",{name:"Fleet",glyph:"foot",school:"gale",dur:3,harmful:false,mods:{speed:1.35}}],["might",{name:"Emboldened",glyph:"fist",school:"ember",dur:8,harmful:false,mods:{dealt:1.25}}],["fortify",{name:"Steadfast",glyph:"shield",school:"steel",dur:5,harmful:false,mods:{taken:.6}}],["regen",{name:"Mending",glyph:"heart",school:"verdant",dur:6,harmful:false,every:1,hot:5}],["veil",{name:"Unseen",glyph:"cloak",school:"hollow",dur:4,harmful:false,veil:true}]
].forEach(([i,d])=>NB.defStatus(i,d));
C.status=(t,id,o={})=>{
  const d=D[id];if(!d||!t.alive)return null;
  if(t.boss&&(d.stun||d.fear||d.root)){if(!t.stagger)return null}
  if(d.harmful&&t.inv>0)return null;
  let s=t.statuses.find(s=>s.id===id);const dur=o.dur??d.dur;
  if(s){s.t=Math.max(s.t,dur);s.dur=Math.max(s.dur,dur);s.stacks=Math.min(o.maxStacks||d.maxStacks,s.stacks+(o.stacks||1));if(o.power)s.power=Math.max(s.power,o.power)}
  else{s={id,def:d,t:dur,dur,stacks:Math.min(o.maxStacks||d.maxStacks,o.stacks||1),power:o.power||1,src:o.src||null,tk:d.every||0};t.statuses.push(s);safe(d.onApply,id,t,s)}
  s.src=o.src||s.src;if(d.stun||d.fear)C.interrupt(t,true);
  NB.emit("status",{tgt:t,s,src:s.src});return s;
};
C.has=(e,id)=>e.statuses.find(s=>s.id===id)||null;
C.cleanse=(e,id)=>{e.statuses=e.statuses.filter(s=>{const k=id?s.id===id:s.def.harmful;if(k)safe(s.def.onExpire,s.id,e,s);return!k})};
C.mod=(e,k)=>{let v=1;for(const s of e.statuses){const m=s.def.mods&&s.def.mods[k];if(m!==undefined)v*=s.def.maxStacks>1&&s.def.stackMods?Math.pow(m,s.stacks):m}return v};
C.flag=(e,k)=>e.statuses.some(s=>s.def[k]);
C.stunned=e=>C.flag(e,"stun");

/* ---- damage and healing. NB.hero.mods is filled by run.js ---- */
const HM=()=>({dmg:1,crit:.15,critMul:2,haste:1,speed:1,cdr:0,armor:0,leech:0,heal:1,gain:1,area:1,slot:[1,1,1,1,1,1],school:{},dashes:1,dot:1,minion:1,luck:0});
C.baseMods=HM;
/* health, shield and damage are kept in tenths: shown ten times larger, a number may end in any digit and nothing lives on with a crumb of health */
const tenth=v=>Math.round(v*10)/10;C.tenth=tenth;
/* one entry per blast: the same skill, the same kind of blow and the same hand, no longer pause than C.SPREAD[1] between two foes */
const BLAST=new Map();NB.on("roomStart",()=>BLAST.clear());
function blastOf(ev,src,hero){const k=(ev.tags&&ev.tags.boon||ev.ability&&ev.ability.id||"")+"/"+ev.kind+(src===hero?"":"/"+src.id),t=NB.time;let f=BLAST.get(k);if(!f)BLAST.set(k,f={t:-9,boom:-9,foes:[],crit:false,rest:false});if(t-f.t>C.SPREAD[1]||t<f.t){f.foes.length=0;f.crit=false;f.rest=t>=f.boom&&t-f.boom<C.SPREAD[4]}f.t=t;return f}
C.damage=(src,tgt,amount,o={})=>{
  if(!tgt||!tgt.alive||tgt.inv>0)return 0;
  const ev={src,tgt,amount,school:o.school||"steel",kind:o.kind||"hit",ability:o.ability||null,crit:false,knock:o.knock||0,tags:o.tags||null};
  const hero=NB.hero,own=src&&src.team==="hero";
  if(own&&hero){const m=hero.mods;ev.amount*=m.dmg*(m.school[ev.school]||1);if(o.ability&&o.ability.slot!==undefined)ev.amount*=m.slot[o.ability.slot]||1;if(ev.kind==="dot")ev.amount*=m.dot;if(src.minion)ev.amount*=m.minion;
    ev.critChance=m.crit+(o.crit||0);ev.critMul=m.critMul}
  if(src)ev.amount*=C.mod(src,"dealt");
  ev.amount*=C.mod(tgt,"taken");
  if(tgt===hero&&hero)ev.amount*=100/(100+hero.mods.armor)*(NB.difficulty?NB.difficulty.foeDmg:1);
  /* fair play: two blows that land in the same moment do not add up in full */
  const blow=tgt===hero&&!!hero&&!!src&&src.team==="foe"&&(ev.kind==="hit"||ev.kind==="shot");if(blow&&NB.time-(hero.blowT??-9)<C.MERCY[0])ev.amount*=C.MERCY[1];
  const lucky=own&&hero&&hero.trueT>0&&o.ability&&o.ability===hero.trueAb&&ev.kind!=="dot";if(lucky)ev.struckTrue=true;
  NB.emit("preDamage",ev);if(ev.cancel)return 0;
  /* a critical spreads through a blast: every further foe makes one likelier, and once one is struck the others mostly are too.
     A foe that is hit again by the same blast has its plain chance. Ticks and fixed echoes (chance 0) take no part,
     and a skill that strikes many times in a row has a rest after each such moment */
  let spread=null;if(own&&hero&&ev.kind!=="dot"&&tgt.team==="foe"&&ev.critChance>0){const f=spread=blastOf(ev,src,hero);if(!f.rest&&!f.foes.includes(tgt)){const n=f.foes.push(tgt)-1;if(f.crit){f.boom=NB.time;ev.critChance=Math.max(ev.critChance,C.SPREAD[0])}else ev.critChance+=C.SPREAD[2]*Math.min(n,C.SPREAD[3])}}
  if(own&&(o.forceCrit||ev.forceCrit||lucky||NB.chance(ev.critChance||0))){ev.crit=true;ev.amount*=ev.critMul;if(spread)spread.crit=true}
  ev.amount=Math.max(1,tenth(ev.amount*NB.rand(.92,1.08)));
  /* and no single blow takes more than a share of full health */
  if(blow){ev.amount=Math.min(ev.amount,Math.ceil(tgt.maxHp*C.MERCY[2]));if(ev.amount>tgt.maxHp*.06)hero.blowT=NB.time}
  if(ev.crit&&ev.kind!=="dot"&&src===hero)ev.knock=Math.max(ev.knock,(ev.knock||0)*1.25+3.5);
  let left=ev.amount;
  if(tgt.shield>0){const a=Math.min(tgt.shield,left);tgt.shield=tenth(tgt.shield-a);left=tenth(left-a);ev.absorbed=tenth(a)}
  tgt.hp=tenth(tgt.hp-left);ev.dealt=left;if(ev.kind!=="dot")tgt.hitT=.12;
  if(ev.knock&&src){const a=o.from?NB.ang(o.from,tgt):NB.ang(src,tgt),k=ev.knock/(tgt.boss?99:tgt.mass);tgt.kx+=Math.sin(a)*k;tgt.kz+=Math.cos(a)*k}
  if(tgt===hero){NB.render.shake(Math.min(.7,.2+left/hero.maxHp*2));NB.render.hurt(Math.min(1,.3+left/hero.maxHp*3));hero.model&&hero.lock<=0&&!hero.cast&&hero.model.play("hit",{dur:.2})}
  else if(own&&src===hero&&ev.kind!=="dot"){NB.target=tgt;tgt.seenT=6;if(hero.mods.leech)C.heal(hero,hero,left*hero.mods.leech,{quiet:true})}
  NB.emit("damage",ev);
  if(tgt.hp<=0)C.kill(tgt,src,ev);
  return ev.amount;
};
C.SPREAD=[.75,.09,.08,5,.28];  /* chance for the others in the blast, longest pause inside one blast in seconds, extra chance per further foe, foes that count for it, rest of the same skill in seconds */
C.MERCY=[.28,.5,.45];     /* seconds, share of the second blow, largest single blow as a share of full health */
C.kill=(t,src,ev)=>{
  if(!t.alive)return;
  if(t===NB.hero){const l={prevent:false};NB.emit("lethal",l);if(l.prevent){t.hp=Math.max(1,t.hp);t.inv=Math.max(t.inv,1.5);return}}
  t.hp=0;t.alive=false;t.deadT=0;t.cast=null;t.statuses=[];
  for(const q of teles.slice())if(q.src===t)C.dropTele(q);
  if(t.model)t.model.play("die",{dur:t.boss?1.8:.8});
  safe(t.onDeath,"onDeath",t,src);NB.emit("death",{ent:t,src,ev});
};
C.heal=(src,tgt,amount,o={})=>{if(!tgt||!tgt.alive)return 0;let a=amount*(tgt===NB.hero&&NB.hero?NB.hero.mods.heal:1);let crit=false;if(src===NB.hero&&o.canCrit&&NB.chance(NB.hero.mods.crit)){a*=1.5;crit=true}a=tenth(a);const real=Math.max(0,tenth(Math.min(a,tgt.maxHp-tgt.hp)));tgt.hp=Math.min(tgt.maxHp,tenth(tgt.hp+real));if(real>0||!o.quiet)NB.emit("heal",{src,tgt,amount:a,real,crit,quiet:!!o.quiet,ability:o.ability});return real};
C.shield=(tgt,amount,max)=>{tgt.shield=tenth(Math.min(max||tgt.maxHp*.6,tgt.shield+amount));NB.emit("shield",{tgt,amount})};
C.gain=(n)=>{const h=NB.hero;if(h)h.res=NB.clamp(h.res+n*h.mods.gain,0,h.resMax)};
C.charge=(n)=>{const h=NB.hero;if(h)h.toll=NB.clamp(h.toll+n,0,100)};       /* ultimate meter */
C.reduceCd=(slot,s)=>{const h=NB.hero;if(!h)return;const a=h.abs[slot];if(a&&a.cdT>0)a.cdT=Math.max(a.charges?.001:0,a.cdT-s)};

/* ---- casting shared by hero and foes: ent.cast drives cast bars ---- */
C.startCast=(e,o)=>{e.cast=Object.assign({name:"",t:0,dur:1,school:"steel",interruptible:true,move:.35},o);NB.emit("castStart",{ent:e,cast:e.cast});return e.cast};
C.interrupt=(e,force)=>{const c=e.cast;if(!c||(!c.interruptible&&!force))return false;e.cast=null;safe(c.onStop,"cast stop",e);for(const q of teles.slice())if(q.src===e)C.dropTele(q);if(c.handle&&c.handle.end)c.handle.end();NB.emit("interrupt",{ent:e,cast:c});return true};

/* ---- projectiles. o:{src,x,z,y,ang,speed,r,range,school,visual,dmg,pierce,homing,target,onHit(t,p),onEnd(p),onTick(p,dt),ability,knock,crit,arcY} ---- */
C.shoot=o=>{
  const s=o.src,p=Object.assign({team:s?s.team:"foe",x:s?s.x:0,z:s?s.z:0,y:1.1,ang:s?s.face:0,speed:18,r:.3,range:16,school:"steel",visual:"bolt",dmg:0,pierce:0,homing:0,trav:0,hits:[]},o);
  p.fx=NB.fx.projectile(p)||{};shots.push(p);return p;
};
function endShot(p,i){shots.splice(i,1);safe(p.onEnd,"shot end",p);safe(p.fx.end&&p.fx.end.bind(p.fx),"shot fx",p)}
/* ---- zones. o:{src,x,z,r,dur,every,school,visual,follow,onTick(list,z),onEnd(z),delay} ---- */
C.zone=o=>{const z=Object.assign({team:o.src?o.src.team:"foe",x:0,z:0,r:2,dur:4,every:.5,school:"steel",visual:"field",t:0,tk:0},o);z.fx=NB.fx.zone(z)||{};zones.push(z);return z};
/* ---- telegraph: warning shape, then a hit. o:{src,shape:'circle'|'cone'|'line'|'ring',x,z,r,inner,ang,arc,len,w,dur,follow,dmg,school,onHit(t),onEnd(q),status,knock} ---- */
C.telegraph=o=>{const q=Object.assign({team:o.src?o.src.team:"foe",shape:"circle",x:o.src?o.src.x:0,z:o.src?o.src.z:0,ang:o.src?o.src.face:0,r:2,inner:0,arc:1.2,len:6,w:1.4,dur:.8,t:0,school:"steel"},o);q.fx=NB.fx.telegraph(q)||{};teles.push(q);return q};
C.dropTele=q=>{const i=teles.indexOf(q);if(i>=0){teles.splice(i,1);safe(q.fx.end&&q.fx.end.bind(q.fx),"tele fx",false)}};
C.inTele=(q,e,pad=0)=>{if(q.shape==="line")return C.line(q.team,q.x,q.z,q.ang,q.len,q.w+pad*2).includes(e);if(q.shape==="cone")return C.cone(q.team,q.x,q.z,q.ang,q.arc,q.len+pad).includes(e);const d=Math.hypot(e.x-q.x,e.z-q.z);return d<q.r+e.r*.6+pad&&d>q.inner-e.r*.6-pad};
C.after=(s,f)=>{const t={s,f};timers.push(t);return t};
C.cancel=t=>{const i=timers.indexOf(t);if(i>=0)timers.splice(i,1)};
/* ---- minions: allies with their own ai(e,dt) ---- */
C.minion=o=>{const e=C.entity(Object.assign({team:"hero",minion:true,speed:6,hp:60,maxHp:60,r:.4,life:o.dur||0},o));NB.emit("summon",{ent:e});return e};
C.foeTarget=e=>{const h=NB.hero;if(e.taunt&&e.taunt.t>0&&e.taunt.by.alive)return e.taunt.by;let b=null,m=1e9;for(const a of NB.ents)if(a.alive&&a.team==="hero"&&!a.untargetable&&!C.flag(a,"veil")){const d=NB.dist(e,a)*(a===h?1:1.35);if(d<m){m=d;b=a}}return b};
C.taunt=(e,by,t=4)=>{e.taunt={by,t}};
C.moveTo=(e,x,z,k=1)=>{const d=Math.hypot(x-e.x,z-e.z)||1;e.mvx=(x-e.x)/d*k;e.mvz=(z-e.z)/d*k;return d};
C.halt=e=>{e.mvx=e.mvz=0};
C.clear=()=>{for(const e of NB.ents.slice())if(e!==NB.hero)C.remove(e);for(let i=shots.length-1;i>=0;i--){const p=shots.splice(i,1)[0];p.fx.end&&p.fx.end(p)}for(const z of zones.splice(0))z.fx.end&&z.fx.end();for(const q of teles.splice(0))q.fx.end&&q.fx.end(false);timers.length=0;NB.target=null};

/* ---- room collision: rectangle w x d around 0,0 plus obstacles {x,z,r} or {x,z,hw,hd}; low:true lets shots pass ---- */
C.collide=e=>{
  const m=NB.room;if(!m)return;
  for(const o of m.obstacles){
    if(o.r!==undefined){const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz),q=o.r+e.r;if(d<q){const k=d||.01;e.x=o.x+dx/k*q;e.z=o.z+dz/k*q}}
    else{const px=NB.clamp(e.x,o.x-o.hw,o.x+o.hw),pz=NB.clamp(e.z,o.z-o.hd,o.z+o.hd),dx=e.x-px,dz=e.z-pz,d=Math.hypot(dx,dz);if(d<e.r){if(d>.001){e.x=px+dx/d*e.r;e.z=pz+dz/d*e.r}else{const l=o.hw+e.x-o.x,r=o.hw-e.x+o.x,t=o.hd+e.z-o.z,b=o.hd-e.z+o.z,n=Math.min(l,r,t,b);if(n===l)e.x=o.x-o.hw-e.r;else if(n===r)e.x=o.x+o.hw+e.r;else if(n===t)e.z=o.z-o.hd-e.r;else e.z=o.z+o.hd+e.r}}}
  }
  e.x=NB.clamp(e.x,-m.w/2+e.r,m.w/2-e.r);e.z=NB.clamp(e.z,-m.d/2+e.r,m.d/2-e.r);
};
C.blocked=(x,z,r=.1)=>{const m=NB.room;if(!m)return false;if(Math.abs(x)>m.w/2-r+.6||Math.abs(z)>m.d/2-r+.6)return true;return m.obstacles.some(o=>!o.low&&(o.r!==undefined?Math.hypot(x-o.x,z-o.z)<o.r+r:Math.abs(x-o.x)<o.hw+r&&Math.abs(z-o.z)<o.hd+r))};
/* free point near x,z */
C.free=(x,z,r=.6)=>{for(let i=0;i<24;i++){const a=i*2.4,q=i*.35,e={x:x+Math.sin(a)*q,z:z+Math.cos(a)*q,r};const x0=e.x,z0=e.z;C.collide(e);if(Math.hypot(e.x-x0,e.z-z0)<.01)return{x:e.x,z:e.z}}return{x,z}};

/* ---- hero ---- */
C.makeHero=(cls,at)=>{
  const d=NB.classes[cls],model=NB.models.hero(cls);
  const h=C.entity({team:"hero",name:d.heroName,cls,def:d,model,x:at.x,z:at.z,face:Math.PI,r:.45,maxHp:d.hp,hp:d.hp,speed:d.speed||6.2,mass:2,mods:HM(),res:d.resource.start??d.resource.max,resMax:d.resource.max,toll:0,dashN:1,dashCd:0,vars:{}});
  h.abs=d.abilities.map((a,i)=>Object.assign(Object.create(a),{slot:i,cdT:0,ch:a.charges||1}));
  NB.hero=h;NB.render.view.follow=h;NB.render.snap();safe(d.init,"class init",h);return h;
};
/* aim info given to abilities */
C.aim=h=>{const a=NB.input.aim;let dx=a.x-h.x,dz=a.z-h.z,d=Math.hypot(dx,dz);if(d<.05){dx=Math.sin(h.face);dz=Math.cos(h.face);d=1}
  let t=null,m=1.5;for(const e of C.foesOf("hero")){const q=Math.hypot(e.x-a.x,e.z-a.z)-e.r;if(q<m){m=q;t=e}}
  return{x:a.x,z:a.z,dx:dx/d,dz:dz/d,dist:d,ang:Math.atan2(dx,dz),target:t,clamp:r=>{const k=Math.min(1,r/d);return{x:h.x+dx*k,z:h.z+dz*k}}}};
C.cost=(h,a)=>typeof a.cost==="function"?a.cost(h,a):a.cost||0;
const lit=(h,a)=>!!(h.proc&&h.proc.slot===a.slot);
C.ready=(h,a)=>{if(lit(h,a)){if(a.usable){const r=a.usable(h,a);if(r!==true)return r||"Cannot use that now"}return""}if(a.ult&&h.toll<100)return"The gourd is not full yet";if(a.charges?a.ch<1:a.cdT>0)return"Not ready yet";if(h.res<C.cost(h,a))return"Not enough "+h.def.resource.name;if(a.usable){const r=a.usable(h,a);if(r!==true)return r||"Cannot use that now"}return""};
function pay(h,a){if(lit(h,a)){h.trueAb=a;h.trueT=a.channel?a.channel.dur+.3:1.6;h.proc=null;NB.emit("procUsed",{h,a});return}if(h.trueAb===a)h.trueT=0;/* one lucky blow, not two */h.res-=C.cost(h,a);if(a.ult)h.toll=0;const cd=(typeof a.cd==="function"?a.cd(h,a):a.cd||0)*(1-Math.min(.6,h.mods.cdr));if(a.charges){if(a.ch>=a.charges){a.cdT=cd;a.cdMax=cd}a.ch--}else{a.cdT=cd;a.cdMax=cd}}
const hasteOf=h=>h.mods.haste*C.mod(h,"haste");
function fire(h,a,aim){if(a.gain)C.gain(a.gain);safe(a.use,"ability "+a.id,h,aim,a);NB.emit("ability",{h,a,aim})}
C.useAbility=(h,a)=>{
  const why=C.ready(h,a);if(why)return why;
  const aim=C.aim(h),hs=hasteOf(h);if(!a.keepFace)h.face=aim.ang;
  if(a.cast&&!lit(h,a)){h.model.play(a.castAnim||"cast",{loop:true});C.startCast(h,{name:a.name,dur:a.cast/hs,school:a.school,ability:a,move:a.castMove??.35,onDone:()=>{pay(h,a);const m=C.aim(h);if(!a.keepFace)h.face=m.ang;h.model.play(a.anim||"release",{dur:.35});h.lock=.18;h.moveMul=.6;fire(h,a,m)}});safe(a.onStart,"cast "+a.id,h,aim,a);return""}
  pay(h,a);
  if(a.channel){const n=a.channel;h.model.play(a.anim||"channel",{loop:true});let tk=0,k=0;C.startCast(h,{name:a.name,dur:n.dur,school:a.school,ability:a,channel:true,move:n.move??.35,onTick:dt=>{tk-=dt;if(tk<=0){tk+=n.tick/hs;const m=C.aim(h);if(!a.keepFace)h.face=m.ang;safe(a.tick,"channel "+a.id,h,m,a,k++)}},onStop:()=>safe(a.onEnd,"channel end",h,a),onDone:()=>safe(a.onEnd,"channel end",h,a)});fire(h,a,aim);return""}
  const L=(a.lock??.3)/hs;h.lock=L;h.moveMul=a.move??.35;
  if(a.combo){h.comboT=1;a.step=(h.comboA===a?((a.step??-1)+1):0)%a.combo;h.comboA=a}
  const an=typeof a.anim==="function"?a.anim(h,a):a.anim;h.model.play(an||"attack1",{dur:Math.max(.16,L*1.15)});
  if(a.wind){const w=a.wind/hs;C.after(w,()=>{if(h.alive)fire(h,a,Object.assign(C.aim(h),{ang:h.face,dx:Math.sin(h.face),dz:Math.cos(h.face)}))})}else fire(h,a,aim);
  return"";
};
C.dash=h=>{
  if(h.dashN<1||C.stunned(h)||C.flag(h,"root"))return;const mv=NB.input.move,l=Math.hypot(mv.x,mv.z),a=l>.1?Math.atan2(mv.x,mv.z):h.face,d=h.def.dash||{};
  if(h.cast)C.interrupt(h,true);h.dashN--;if(h.dashCd<=0)h.dashCd=d.cd||1.1;
  h.dashT=d.time||.2;h.dashA=a;h.dashV=(d.dist||4.6)/h.dashT;h.inv=Math.max(h.inv,h.dashT+.06);h.lock=0;h.face=a;h.model.play("dash",{dur:h.dashT+.08});
  safe(d.onDash,"dash",h,a);NB.emit("dash",{h,a});
};
C.BEAT=.85;
let warnT=0;
/* ---- lock on: Tab or a click picks a foe, skills go to it and the basic attack repeats by itself in range ---- */
NB.lock=null;
C.setLock=e=>{if(NB.lock===e)return;NB.lock=e||null;if(e){NB.target=e;e.seenT=6}NB.emit("lock",{ent:NB.lock})};
C.nextLock=()=>{const h=NB.hero;if(!h)return;const l=C.foesOf("hero").filter(e=>NB.dist(e,h)<17).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));if(!l.length){C.setLock(null);return}
  h.tabbed=(h.tabbed||[]).filter(e=>l.includes(e));let n=l.find(e=>!h.tabbed.includes(e)&&e!==NB.lock);if(!n){h.tabbed=[];n=l.find(e=>e!==NB.lock)||l[0]}h.tabbed.push(n);C.setLock(n)};
C.pickAt=(x,z)=>{let b=null,m=1.1;for(const e of C.foesOf("hero")){const d=Math.min(Math.hypot(e.x-x,e.z-z),Math.hypot(e.x-x,e.z-.9-z))-e.r;if(d<m){m=d;b=e}}return b};
NB.on("key",k=>{if(k==="Tab"&&NB.hero&&!NB.noControl&&!(NB.game&&NB.game.paused))C.nextLock()});
NB.on("click",e=>{if(e.button!==0||!NB.hero||NB.noControl||NB.save.options.lock===false||(NB.game&&NB.game.paused))return;const g=NB.render.ground(e.clientX,e.clientY),t=C.pickAt(g.x,g.z);if(t)C.setLock(t);else if(NB.lock)C.setLock(null)});
NB.on("roomStart",()=>C.setLock(null));
const reach=a=>typeof a.range==="number"?a.range:3;
function autoAttack(h,dt){
  const L=NB.lock;h.auto=false;if(!L)return;
  if(!L.alive||L.gone||L.untargetable){const n=C.nearest("hero",h.x,h.z,11);C.setLock(n);return}
  NB.target=L;L.seenT=Math.max(L.seenT||0,1);const a=h.abs[0];if(NB.save.options.auto===false||h.cast||C.stunned(h)||C.flag(h,"veil"))return;
  h.auto=NB.dist(h,L)-L.r<=reach(a)*(h.mods.area||1)-.1;
}
/* ---- Struck True: a direct crit may make one skill ready, free, instant and sure to crit ---- */
C.proc=(slot,t=8)=>{const h=NB.hero,a=h&&h.abs[slot];if(!a)return;h.proc={slot,t,dur:t,ab:a};h.procCd=5;NB.emit("proc",{h,slot,a})};
NB.on("damage",e=>{const h=NB.hero;if(!e.crit||e.src!==h||!h||!h.alive||e.kind==="dot"||e.kind==="boon"||e.struckTrue||h.proc||h.procCd>0||e.tgt.team!=="foe"||!NB.chance(.3))return;
  const l=[1,2,3,4].filter(s=>h.abs[s]&&!h.abs[s].ult&&!h.abs[s].hold);if(!l.length)return;const cold=l.filter(s=>h.abs[s].cdT>0);C.proc(NB.pick(cold.length?cold:l))});
function heroUpdate(h,dt){
  const I=NB.input;
  for(const a of h.abs)if(a.cdT>0){a.cdT-=dt;if(a.cdT<=0&&a.charges){a.ch++;if(a.ch<a.charges)a.cdT=a.cdMax;else a.cdT=0}}
  h.dashCd-=dt;if(h.dashCd<=0&&h.dashN<h.mods.dashes){h.dashN++;if(h.dashN<h.mods.dashes)h.dashCd=(h.def.dash&&h.def.dash.cd)||1.1}
  h.trueT=(h.trueT||0)-dt;h.procCd=(h.procCd||0)-dt;if(h.proc&&(h.proc.t-=dt)<=0)h.proc=null;
  autoAttack(h,dt);h.beat=Math.max(0,(h.beat||0)-dt);h.basicT=(h.basicT||0)+dt;
  h.lock-=dt;h.comboT-=dt;if(h.comboT<=0)h.comboA=null;warnT-=dt;
  const R=h.def.resource;if(R.regen)h.res=NB.clamp(h.res+R.regen*dt*(R.regen>0?h.mods.gain:1),0,h.resMax);
  safe(h.def.update,"class update",h,dt);
  if(I.dash>0&&!NB.noControl){const n=h.dashN;C.dash(h);if(h.dashN<n)I.dash=0}
  if(h.dashT>0){h.dashT-=dt;const st=Math.max(1,Math.ceil(h.dashV*dt/.3));for(let i=0;i<st;i++){h.x+=Math.sin(h.dashA)*h.dashV*dt/st;h.z+=Math.cos(h.dashA)*h.dashV*dt/st;C.collide(h)}h.mvx=h.mvz=0;return}
  const stun=C.stunned(h)||NB.noControl;
  /* a skill may cut the end of a basic blow short, once that blow has landed */
  if(h.lock>0&&h.comboA===h.abs[0]&&h.basicT>(h.abs[0].wind||0)/hasteOf(h)+.05&&h.beat<=0&&[1,2,3,4,5].some(s=>I.pressed[s]>0&&h.abs[s]&&!C.ready(h,h.abs[s])))h.lock=0;
  if(!stun&&h.lock<=0&&!(h.cast)){
    for(let s=5;s>=0;s--){const a=h.abs[s];if(!a)continue;if(I.pressed[s]>0||(I.slot[s]&&(s<2||a.hold))||(s===0&&h.auto)){if(s>0&&h.beat>0&&!lit(h,a))continue;const why=C.useAbility(h,a);if(!why){I.pressed[s]=0;if(s>0)h.beat=h.beatMax=C.BEAT/hasteOf(h);else h.basicT=0;break}else if(I.pressed[s]>0&&warnT<=0&&s>0&&I.pressed[s]>.33){warnT=.7;NB.emit("warn",why)}}}
  }else if(h.cast&&h.cast.channel&&h.cast.ability.hold&&!I.slot[h.cast.ability.slot]&&h.cast.t>.15)C.interrupt(h,true);
  const c=h.cast,mm=(h.lock>0?(h.auto&&h.comboA===h.abs[0]&&!I.slot[0]?Math.max(.8,h.moveMul):h.moveMul):1)*(c?c.move:1);
  if(stun||C.flag(h,"root")){h.mvx=h.mvz=0}else{h.mvx=I.move.x*mm;h.mvz=I.move.z*mm}
  if(c||h.lock>0){if(c&&!(c.ability&&c.ability.keepFace))h.face=NB.turn(h.face,C.aim(h).ang,14*dt)}else if(Math.hypot(h.mvx,h.mvz)>.1)h.face=NB.turn(h.face,Math.atan2(h.mvx,h.mvz),16*dt);
}
NB.system("combat",dt=>{
  for(let i=timers.length-1;i>=0;i--){const t=timers[i];if(!t)continue;t.s-=dt;if(t.s<=0){timers.splice(timers.indexOf(t),1);safe(t.f,"timer")}}
  const I=NB.input,h=NB.hero;
  if(I.pad){const a=I.padAim||{x:0,z:1};if(h){const t=C.foesOf("hero").filter(e=>NB.dist(e,h)<11).sort((p,q)=>Math.abs(NB.wrap(NB.ang(h,p)-Math.atan2(a.x,a.z)))-Math.abs(NB.wrap(NB.ang(h,q)-Math.atan2(a.x,a.z))))[0];if(t&&Math.abs(NB.wrap(NB.ang(h,t)-Math.atan2(a.x,a.z)))<.6)I.aim={x:t.x,z:t.z};else I.aim={x:h.x+a.x*6,z:h.z+a.z*6}}}
  else if(!NB.manualAim)I.aim=NB.render.ground(I.mx,I.my);
  if(NB.lock&&NB.lock.alive&&h)I.aim={x:NB.lock.x,z:NB.lock.z};
  for(const e of NB.ents.slice()){
    if(e.gone)continue;
    if(!e.alive){e.deadT+=dt;if(e.model){safe(e.model.update,"model",dt,e)}if(e!==h&&e.deadT>(e.boss?3:1.3))C.remove(e);continue}
    e.inv-=dt;if(e.taunt)e.taunt.t-=dt;if(e.life){e.life-=dt;if(e.life<=0){C.kill(e,null);continue}}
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
    else if(C.flag(e,"fear")&&h){const a=NB.ang(h,e);e.mvx=Math.sin(a);e.mvz=Math.cos(a);e.face=a}
    else safe(e.ai,"ai "+(e.type||e.name),e,dt);
    if(C.flag(e,"root"))e.mvx=e.mvz=0;
    const sp=e.speed*C.mod(e,"speed")*(e===h?h.mods.speed:1);
    e.vx=e.mvx*sp;e.vz=e.mvz*sp;e.moving=Math.hypot(e.vx,e.vz);
    if(!e.fixed){e.x+=(e.vx+e.kx)*dt;e.z+=(e.vz+e.kz)*dt}const k=Math.exp(-8*dt);e.kx*=k;e.kz*=k;
    if(!e.flying)C.collide(e);
    /* nobody leaves the hall: a broken or outside position goes back to the last good one, else to a free spot near the middle */
    if(NB.room&&(e===h||e.foe||e.x!==e.x||e.z!==e.z)&&!(Math.abs(e.x)<=NB.room.w/2+.6&&Math.abs(e.z)<=NB.room.d/2+.6)){const ok=e.okX!==undefined,q=ok?{x:e.okX,z:e.okZ}:C.free(0,0,e.r);e.x=q.x;e.z=q.z;if(!(Math.abs(e.kx)<99))e.kx=0;if(!(Math.abs(e.kz)<99))e.kz=0;if(!(Math.abs(e.face)<1e6))e.face=0;C.fetched=(C.fetched||0)+1;C.fetchedWho=e.type||e.name}else{e.okX=e.x;e.okZ=e.z}
    if(e.hitT>0)e.hitT-=dt;if(e.seenT>0)e.seenT-=dt;
    if(e.model){e.model.root.position.set(e.x,e.y,e.z);e.model.root.rotation.y=e.face;safe(e.model.update,"model",dt,e)}
  }
  const L=NB.ents;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!a.alive||!b.alive||a.ghost||b.ghost||(a===h&&h.dashT>0)||(b===h&&h.dashT>0))continue;const dx=b.x-a.x,dz=b.z-a.z,m=(a.r+b.r)*.92,q=dx*dx+dz*dz;if(q<m*m){const d=Math.sqrt(q)||.01,o=(m-d)/d,ma=a.fixed?1e4:a.mass,mb=b.fixed?1e4:b.mass,w=mb/(ma+mb);a.x-=dx*o*w;a.z-=dz*o*w;b.x+=dx*o*(1-w);b.z+=dz*o*(1-w)}}
  for(let i=shots.length-1;i>=0;i--){const p=shots[i];if(!p)continue;
    if(p.homing){const t=p.target&&p.target.alive?p.target:C.nearest(p.team,p.x,p.z,9,p.hits);if(t){p.target=t;p.ang=NB.turn(p.ang,NB.ang(p,t),p.homing*dt)}}
    safe(p.onTick,"shot tick",p,dt);
    const st=Math.max(1,Math.ceil(p.speed*dt/.4));let done=false;
    for(let k=0;k<st&&!done;k++){const q=p.speed*dt/st;p.x+=Math.sin(p.ang)*q;p.z+=Math.cos(p.ang)*q;p.trav+=q;
      for(const e of C.foesOf(p.team)){if(p.hits.includes(e)||Math.hypot(e.x-p.x,e.z-p.z)>e.r+p.r||(e.inv>0&&e===h))continue;p.hits.push(e);if(p.dmg)C.damage(p.src,e,p.dmg,{school:p.school,ability:p.ability,knock:p.knock,crit:p.crit,kind:"shot",from:{x:p.x-Math.sin(p.ang),z:p.z-Math.cos(p.ang)}});safe(p.onHit,"shot hit",e,p);if(p.pierce--<=0){done=true;break}}
      if(!done&&(p.trav>=p.range||(!p.ghost&&C.blocked(p.x,p.z)))){p.wall=p.trav<p.range;done=true}}
    if(p.fx.update)safe(p.fx.update.bind(p.fx),"shot fx",dt,p);if(done){const n=shots.indexOf(p);if(n>=0)endShot(p,n)}}
  for(const z of zones.slice()){z.t+=dt;if(z.follow){z.x=z.follow.x;z.z=z.follow.z;if(!z.follow.alive)z.t=z.dur}z.tk-=dt;if(z.tk<=0&&z.t>=(z.delay||0)){z.tk+=z.every;safe(z.onTick,"zone",C.circle(z.team,z.x,z.z,z.r),z)}if(z.fx.update)safe(z.fx.update.bind(z.fx),"zone fx",dt,z);if(z.t>=z.dur){const i=zones.indexOf(z);if(i>=0)zones.splice(i,1);safe(z.onEnd,"zone end",z);z.fx.end&&z.fx.end()}}
  for(const q of teles.slice()){q.t+=dt;if(q.follow&&q.follow.alive){q.x=q.follow.x;q.z=q.follow.z;if(q.track)q.ang=q.follow.face}if(q.fx.update)safe(q.fx.update.bind(q.fx),"tele fx",dt,q);
    if(q.t>=q.dur){const i=teles.indexOf(q);if(i<0)continue;teles.splice(i,1);q.fx.end&&q.fx.end(true);if(q.dmg||q.onHit)for(const e of C.foesOf(q.team))if(C.inTele(q,e)){if(e.inv>0){if(e===h)NB.emit("dodge",{ent:e,q});continue}if(q.dmg)C.damage(q.src,e,q.dmg,{school:q.school,knock:q.knock,from:q.shape==="circle"?q:null});if(q.status)C.status(e,q.status,{src:q.src,dur:q.statusDur});safe(q.onHit,"tele hit",e,q)}safe(q.onEnd,"tele end",q)}}
  if(NB.target&&(!NB.target.alive||NB.target.gone))NB.target=null;
},20);
NB.system("room",dt=>{if(NB.room&&NB.room.update)NB.room.update(dt)},60);
/* rewards for fighting well: every class charges its ultimate from damage */
NB.on("damage",e=>{const h=NB.hero;if(!h)return;if(e.src&&e.src.team==="hero"&&e.tgt.team==="foe")C.charge(e.dealt/(e.tgt.boss?55:28));if(e.tgt===h)C.charge(e.dealt/6)});
})();
