/* The Eighty-First Trial: ranged heroes. Princess Iron Fan (mage), Tang Sanzang (priest), Erlang Shen with his hound (hunter), Judge Cui with Ox-Head (warlock). */
"use strict";
(function(){
const C=NB.combat,T=THREE,SCH=NB.SCHOOLS,PI=Math.PI,TAU=NB.TAU,N=NB.n;

/* ---- shared helpers ---- */
const sfx=(n,x,o)=>{try{NB.audio.sfx(n,Object.assign({x:x||0,own:1},o))}catch(e){NB.fail(e,"sfx "+n)}};
/* effects must never break an ability */
const fx={};["slash","burst","ring","explode","beam","column","heal","aura","trail","ground","spawn"].forEach(k=>fx[k]=(...a)=>{try{return NB.fx[k](...NB.ownFx(k,a))||{}}catch(e){NB.fail(e,"fx "+k);return{}}});
const lit=(x,z,s,p=24,d=.22,r=8,y=1.4)=>NB.render.light(x,y,z,SCH[NB.ownSchool(s)].c,p,d,r);
const area=h=>h.mods.area||1;
/* the foe meant by the cursor: under it, or the closest one to it, within range of the hero */
const near=(h,aim,range=14,pad=3.5)=>{const ok=e=>e&&e.alive&&C.sees(e)&&NB.dist(h,e)-e.r<=range;if(ok(aim.target))return aim.target;const t=C.nearest("hero",aim.x,aim.z,pad);return ok(t)?t:null};
const needFoe=(range,extra)=>(h,ab)=>{if(extra){const r=extra(h,ab);if(r!==true)return r}return near(h,C.aim(h),range)?true:"No foe near the cursor"};
const mouth=(h,a,d=.7)=>({x:h.x+Math.sin(a)*d,z:h.z+Math.cos(a)*d});
const reach=(x,z,a,len)=>{let d=.6;const s=Math.sin(a),c=Math.cos(a);for(;d<len;d+=.4)if(C.blocked(x+s*d,z+c*d,.05))break;return Math.min(d,len)};
const back=p=>({x:p.x-Math.sin(p.ang),z:p.z-Math.cos(p.ang)});
/* glow around the hero while a cast bar runs; ended by castEnd or interrupt. Never needed by the skill itself: a skill that is Struck True skips it */
const windup=(school,small)=>(h,aim,ab)=>{dropGlow(h);h.vars.glow=fx.aura(h,{school,dur:(ab.cast||1)+.1,r:.9});
  /* the basic attack does not sleep during a cast: one small shot is on its way before the skill lands */
  const c=h.cast;if(small&&c)C.after(c.dur*.4,()=>{const t=NB.lock&&NB.lock.alive?NB.lock:C.aim(h).target;if(h.alive&&h.cast===c&&t&&t.alive&&NB.save.options.auto!==false&&NB.dist(h,t)-t.r<h.abs[0].range*area(h))small(h,t)})};
/* a small shot: white like the basic attack, but no "on hit" effects and no part in the count of three */
const tiny=(h,t,dmg,o,hit)=>{const a=NB.ang(h,t),m=mouth(h,a),b=h.abs[0],ab={id:b.id,name:b.name,slot:0,school:b.school};
  return C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:a,speed:23,r:.28,range:b.range*area(h)+2,homing:6,target:t,school:b.school,ability:ab,onHit(e,p){if(!(e.guard>NB.time))C.damage(h,e,dmg,{school:p.school,ability:ab,kind:"second",knock:1,from:back(p)});fx.burst(p.x,1.1,p.z,{school:p.school,n:5,speed:4,size:.11});if(hit)hit(e,p)}},o))};
const dropGlow=h=>{const g=h.vars&&h.vars.glow;if(g){h.vars.glow=null;g.end&&g.end()}};
NB.on("castEnd",e=>{if(e.ent===NB.hero)dropGlow(e.ent)});
NB.on("interrupt",e=>{if(e.ent===NB.hero)dropGlow(e.ent)});
/* Struck True: is this skill lit now, and keep it lit until its late part has landed */
const isTrue=(h,ab)=>h.trueT>0&&h.trueAb===ab;
const sureFor=(h,ab,sec)=>{const s=isTrue(h,ab);if(s)h.trueT=Math.max(h.trueT,sec);return s};

/* ---- the basic attack beat: steady, steady, BIG. The phrase outlives a skill woven in between ---- */
const nextStep=a=>{const h=NB.hero;return h&&h.comboA===a?((a.step??-1)+1)%3:0};
const BEATS={lock:{get(){return nextStep(this)===2?.9:.7},enumerable:true},wind:{get(){return this.step===2?this.hitAt[1]:this.hitAt[0]},enumerable:true},anim:{value:(h,a)=>["attack1","attack2","attack3"][a.step||0],enumerable:true},combo:{value:3,enumerable:true},move:{value:.72,enumerable:true}};
/* hitAt: moment of contact of a steady and of a big blow. The body plays 1.15 x lock, so .3 and .41 are 37% and 40% of the motion */
const basic=(o,hitAt=[.31,.42])=>Object.defineProperties(Object.assign(o,{hitAt}),BEATS);
const phrase=h=>{if(h.comboA===h.abs[0]&&h.basicT<2.6)h.comboT=Math.max(h.comboT,.25)};
/* a basic shot flies as far as auto attack reaches and leans towards the foe that is meant */
const flight=(h,ab,aim)=>{const t=NB.lock&&NB.lock.alive?NB.lock:aim&&aim.target;return{range:ab.range*area(h)+1.5,homing:t&&t.alive?4:0,target:t||null}};

/* props: small models that live in the room and are removed with it */
const props=[];
const prop=(obj,o)=>{const p=Object.assign({obj,t:0,dur:99,update:null,end:null},o);NB.scene.add(obj);props.push(p);return p};
const dropProp=(p,quiet)=>{const i=props.indexOf(p);if(i<0)return;props.splice(i,1);p.gone=true;if(p.end&&!quiet){try{p.end(p)}catch(e){NB.fail(e,"prop end")}}NB.disposeTree(p.obj)};
const clearProps=()=>{while(props.length)dropProp(props[props.length-1],true)};
NB.system("class-props",dt=>{for(let i=props.length-1;i>=0;i--){const p=props[i];if(!p)continue;p.t+=dt;if((p.update&&p.update(p,dt)===false)||p.t>=p.dur)dropProp(p)}},56);
/* a model that rides on a shot */
const carry=(p,obj,up)=>{obj.position.set(p.x,p.y,p.z);const e=p.onEnd;p.onEnd=q=>{p.over=true;e&&e(q)};prop(obj,{dur:5,update(q,dt){if(p.over)return false;obj.position.set(p.x,p.y,p.z);up(obj,q.t,p,dt)}});return p};
const geos={};
const geo=(k,list)=>{if(!geos[k]){geos[k]=NB.mergeParts(list());geos[k].userData.shared=true}return geos[k]};
const mats={};
const solid=()=>mats.solid||(mats.solid=NB.paint({rough:.6,metal:.1}));
const clear=()=>{if(!mats.clear){mats.clear=NB.paint({transparent:true,opacity:.55,double:true,rough:.12,metal:.1,rim:1.4});mats.clear.depthWrite=false}return mats.clear};
const sheer=()=>{if(!mats.sheer){mats.sheer=NB.paint({transparent:true,opacity:.36,double:true,rough:.5,metal:0,rim:.9});mats.sheer.depthWrite=false}return mats.sheer};
/* a big prop near the hero turns to a ghost of itself, ink lines off, so he is never lost behind it */
const ghost=()=>{if(!mats.ghost){mats.ghost=NB.paint({transparent:true,opacity:.17,double:true,rough:.6,metal:0});mats.ghost.depthWrite=false}return mats.ghost};
const veil=(obj,on)=>{if(!!obj.userData.veiled===!!on)return;obj.userData.veiled=on;obj.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(u.mat0===undefined){u.mat0=o.material;u.ink=o.material.side===T.BackSide;u.cast=o.castShadow}if(u.ink)o.visible=!on;else{o.material=on?ghost():u.mat0;o.castShadow=!on&&u.cast}})};
const mesh=(g,m,shadow=true)=>{const o=new T.Mesh(g,m);o.castShadow=shadow;return o};
const inked=(k,list,w)=>NB.outline(mesh(geo(k,list),solid()),w);
const ease=t=>{t=NB.clamp(t,0,1);return 1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2)};
const lathe=(pts,n=16)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);
/* a flat blade with a keel, notched like an old plantain leaf; stem at the origin, tip along +y, face to +z */
const blade=(L,W,o={})=>{
  const n=o.n||10,pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push([Math.max(.003,W*Math.pow(Math.sin(PI*Math.pow(t*.96+.02,o.k||.75)),.65)*(o.torn&&i%2&&i>1?1-o.torn:1)),t*L])}
  const g=lathe(pts,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)*(o.flat||.09)+Math.abs(x)*(o.fold??.2)-(o.bend||0)*(y/L)*(y/L)*L)}g.computeVertexNormals();return g;
};
/* the camera looks down at this pitch: signs that hang in the air lean back to face it */
const LEAN=-.85;
/* per class: called at the start of every room, after C.clear removed all entities */
const FRESH={};
NB.on("roomStart",()=>{clearProps();const h=NB.hero;if(h&&FRESH[h.cls]){if(h.vars)h.vars.glow=null;FRESH[h.cls](h)}});
NB.on("state",s=>{if(s==="title")clearProps()});

/* ================================================================== */
/* PRINCESS IRON FAN. Fire and ice from one fan. Light blows are burning leaves, heavy blows bring cold, wind and hail.
   Two criticals in a row light the great fireball. Frozen foes take only criticals, and heavy blows and skills shatter them. */
/* ================================================================== */
/* kings do not freeze: ice gathers on them, which does the same but does not hold them */
NB.defStatus("mage_brittle",{name:"Iced Over",desc:"Takes only critical hits. Heavy blows and skills shatter the ice.",glyph:"shard",school:"rime",dur:3});
NB.defStatus("mage_cup",{name:"Trapped",glyph:"bowl",school:"glass",dur:1.8,stun:true,onExpire:(e,s)=>{s.done=true;breakCup(s.src||NB.hero,e,s.ab,s.sure)}});
const LEAFDART=()=>{const g=new T.Group();g.add(inked("leafDart",()=>[[blade(.95,.2,{torn:.22,n:8,fold:.3}),"#46b784",{p:[0,-.45,0],glow:.35,grad:.15}],[new T.CylinderGeometry(.018,.026,.95,5),"#e4f7cf",{p:[0,.02,.03],glow:.9,grad:0}]],.018));return g};
/* the same leaf, set alight: flames stand along its edges */
const FIRELEAF=()=>{const g=new T.Group();g.add(inked("fireLeaf",()=>[[blade(.95,.21,{torn:.3,n:8,fold:.3}),"#3f8dff",{p:[0,-.45,0],glow:1,grad:.1}],[blade(.6,.1,{n:6,fold:.2}),"#ffe08a",{p:[0,-.3,.05],glow:1.3,grad:0}],...[-1,1].flatMap(q=>[0,1,2].map(i=>[blade(.34-.05*i,.07,{n:5,k:.6}),"#a9d2ff",{p:[q*(.15-.03*i),-.3+i*.24,0],r:[0,0,-q*(.75-.1*i)],glow:1.2,grad:0}]))],.018));return g};
/* the great fireball: a core of white heat, a torn coat of burning palm leaves around it; radius about 1 */
const FIREBALL=()=>{const g=new T.Group(),a=new T.Group(),b=new T.Group();
  g.add(mesh(geo("ballCore",()=>[[new T.IcosahedronGeometry(.62,2),"#fff0b8",{glow:1.7,grad:0}]]),solid(),false));
  a.add(inked("ballCoat",()=>{const l=[],q=NB.rng(3);for(let i=0;i<14;i++){const y=1-2*(i+.5)/14,n=Math.sqrt(1-y*y),t=i*2.4,G=blade(1.05+.35*q(),.3,{torn:.2,n:7,k:.6,bend:-.35,fold:.1});G.rotateZ(1.1+q()*.5);G.translate(0,0,.66);const m=new T.Matrix4().lookAt(new T.Vector3(n*Math.sin(t),y,n*Math.cos(t)),new T.Vector3(),new T.Vector3(0,1,0));G.applyMatrix4(m);l.push([G,["#4a94ff","#9ccbff","#2a63e0"][i%3],{glow:1,grad:.1}])}return l},.03));
  b.add(mesh(geo("ballFlame",()=>[0,1,2,3,4,5,6,7].map(i=>{const t=i*TAU/8;return[blade(1.5+.4*(i%3),.34,{n:8,k:.5}).rotateX(-1.35).translate(Math.sin(t)*.55,Math.cos(t)*.55,-.2),i%2?"#ffe9a8":"#4a94ff",{glow:1.2,grad:0}]})),clear(),false));
  g.add(a,b);g.userData={a,b};return g};
/* ice around the feet of a king */
const ICEFOOT=()=>{const g=new T.Group();g.add(inked("iceFoot",()=>{const l=[],q=NB.rng(9);for(let i=0;i<11;i++){const a=i*TAU/11+q()*.3,L=.5+q()*.75;l.push([new T.ConeGeometry(.16+.08*q(),L,5),i%3?"#a9e4f5":"#e4fbff",{p:[Math.sin(a)*(.95+.2*q()),L*.42,Math.cos(a)*(.95+.2*q())],r:[Math.cos(a)*.45,0,-Math.sin(a)*.45],glow:.5,grad:.2}])}return l},.022));return g};
/* a sprouting fan of plantain leaves, as tall as she is, with frost on it */
const GROVE=()=>{
  const g=new T.Group(),head=new T.Group();
  g.add(inked("groveFoot",()=>[[new T.SphereGeometry(.5,10,6),"#6e5138",{s:[1,.34,1],p:[0,.05,0]}],...[0,1,2,3,4].map(i=>[new T.IcosahedronGeometry(.13,0),i%2?"#8fa39a":"#b8c2ae",{p:[Math.sin(i*1.3)*.5,.08,Math.cos(i*1.3)*.5],r:[i,i,0]}]),[new T.CylinderGeometry(.09,.15,.7,8),"#7fae62",{p:[0,.42,0]}],...[0,1,2,3,4,5,6].map(i=>[new T.ConeGeometry(.13+.03*(i%2),.62+.3*(i%3),5),i%2?"#c8f1fb":"#8fd8ee",{p:[Math.sin(i*.9)*.72,.26+.1*(i%3),Math.cos(i*.9)*.72],r:[Math.cos(i*.9)*.5,0,-Math.sin(i*.9)*.5],glow:.55,grad:.15}])]));
  head.add(inked("groveLeaves",()=>{const l=[];for(const[a,L,W,c]of[[0,2.15,.5,"#8fe0dc"],[.62,1.85,.42,"#62c0c0"],[-.62,1.85,.42,"#62c0c0"],[1.16,1.35,.32,"#4aa3a8"],[-1.16,1.35,.32,"#4aa3a8"]]){l.push([blade(L,W,{torn:.16,bend:.16,fold:.16}),c,{p:[Math.sin(-a)*.1,.62,-Math.abs(a)*.07],r:[0,0,a],glow:.22,grad:.35}]);l.push([new T.CylinderGeometry(.014,.034,L*.86,5),"#e6f6c6",{p:[Math.sin(-a)*(L*.43+.1),.62+Math.cos(a)*L*.43,.035-Math.abs(a)*.07-L*.045],r:[-.09,0,a],glow:.9,grad:0}])}return l},.026));
  g.add(head);g.userData.head=head;return g;
};
/* a celadon teacup, upside down, thin enough to see the guest inside */
const TEACUP=()=>{
  const g=new T.Group();
  g.add(inked("cupRims",()=>[[new T.TorusGeometry(1.12,.07,7,34),"#8fbfa8",{r:[PI/2,0,0],p:[0,.06,0]}],[new T.CylinderGeometry(.5,.44,.2,18,1,true),"#a9d3bd",{p:[0,1.84,0]}],[new T.TorusGeometry(.5,.045,6,22),"#d5efe0",{r:[PI/2,0,0],p:[0,1.93,0]}],[new T.TorusGeometry(1.055,.022,5,34),"#2f5f9e",{r:[PI/2,0,0],p:[0,.34,0],glow:.3}],[new T.TorusGeometry(1.02,.034,5,34),"#2f5f9e",{r:[PI/2,0,0],p:[0,.5,0],glow:.3}],
    ...[0,1,2,3,4,5].map(i=>[blade(.42,.09,{n:5}),"#2f5f9e",{p:[Math.sin(i*TAU/6)*.99,.62,Math.cos(i*TAU/6)*.99],r:[-.2,i*TAU/6,.35],glow:.3}])]));
  g.add(mesh(geo("cupBody",()=>[[lathe([[1.12,.05],[1.08,.4],[.98,.85],[.8,1.3],[.52,1.68],[.3,1.8],[0,1.82]],26),"#a8e6c8",{glow:.3,grad:.15}]]),clear(),false));
  return g;
};
/* a rain cloud with curled edges; the rain hangs below and falls in a loop */
const RAINCLOUD=()=>{
  const g=new T.Group(),c=new T.Group();
  c.add(mesh(geo("cloudPuff",()=>[[0,0,0,1],[.8,-.1,.1,.72],[-.85,-.08,.05,.7],[.35,.18,-.45,.74],[-.4,.14,-.4,.7],[.1,-.12,.55,.66],[1.35,-.2,-.1,.42],[-1.4,-.18,-.1,.4]].map(([x,y,z,r])=>[new T.SphereGeometry(r,14,9),y>.1?"#dcebf0":"#8fb6c6",{p:[x,y,z],s:[1,.5,1],glow:.12,grad:.45}])),clear(),false));
  c.add(mesh(geo("cloudCurl",()=>[[1.15,-.05,.42,.3,0],[-1.2,-.02,.4,.28,PI],[.1,.1,.95,.34,.4]].map(([x,y,z,r,a])=>[new T.TorusGeometry(r,.035,5,18,4.6),"#f4fbff",{p:[x,y,z],r:[LEAN,0,a],glow:.6,grad:0}])),solid(),false));
  const r=mesh(geo("rainFall",()=>{const q=NB.rng(7),l=[];for(let i=0;i<54;i++){const a=q()*TAU,d=Math.sqrt(q())*.96;l.push([new T.BoxGeometry(.011,.5+.4*q(),.011),"#c4eef6",{p:[Math.sin(a)*d,-q()*4.2,Math.cos(a)*d],r:[.08,0,.05],glow:.8,grad:0}])}return l}),clear(),false);
  g.add(c,r);g.userData={c,r};return g;
};
/* her fan at the size of a roof: handle at the origin, leaf along +y, thin enough to see the field below */
const GREATFAN=()=>{
  const g=new T.Group();
  g.add(mesh(geo("greatLeaf",()=>[[blade(3.3,1.45,{torn:.1,n:14,k:.62,fold:.08,flat:.06}),"#2f8a5c",{p:[0,.7,0],glow:.12,grad:.45}],[blade(2.9,1.05,{n:12,k:.62,fold:.08,flat:.07}),"#58b183",{p:[0,.8,.05],glow:.12,grad:.45}]]),sheer(),true));
  g.add(inked("greatRibs",()=>{const l=[[new T.CylinderGeometry(.05,.065,.55,8),"#7a2f2a",{p:[0,.58,0]}],[new T.SphereGeometry(.09,10,8),"#c99a3e",{p:[0,.29,0],glow:.15}],[new T.TorusGeometry(.13,.05,6,14),"#e8bf5a",{p:[0,.82,.02],r:[PI/2,0,0],glow:.3}],[new T.CylinderGeometry(.016,.036,3,6),"#cfe3a4",{p:[0,2.25,.17],glow:.3,grad:0}]];
    for(let i=0;i<7;i++)for(const s of[-1,1])l.push([new T.CylinderGeometry(.012,.022,.95-.06*i,4),"#a9cf8e",{p:[s*(.42-.02*i),1.35+i*.33,.19],r:[0,0,-s*1.05],glow:.25,grad:0}]);return l},.02));
  return g;
};
/* the guest under the cup, and those who stand by; the icy palm; the fireball, and what is near it; the last wave; what breaking ice adds, and what its splinters do */
const CUP=300,SHARDS=200,PALM=180,BALL=360,NEARBALL=110,WAVE49=2600,SHATTER=110,SPLINTER=30,THAW=7;
const iced=e=>C.has(e,"freeze")||C.has(e,"mage_brittle");
/* freeze a foe. After the ice is gone it cannot freeze again for a while, unless a skill does it */
const freeze=(h,e,dur,ab,sure)=>{if(!e.alive||!sure&&NB.time<(e.thawT||0)||iced(e))return null;dur+=h.vars.longIce||0;e.thawT=NB.time+(h.vars.thaw||THAW)+dur;const s=C.status(e,e.boss?"mage_brittle":"freeze",{src:h,dur});if(!s)return null;s.by=ab?ab.id:"";s.at=NB.time;
  if(e.boss){sfx("freeze",e.x);fx.burst(e.x,.5,e.z,{school:"rime",n:16,speed:5,size:.2,up:4});const m=ICEFOOT(),k=e.r/.8;prop(m,{dur:9,update(p){if(!e.alive||!C.has(e,"mage_brittle"))return false;m.position.set(e.x,0,e.z);m.scale.set(k,k*1.5*Math.min(1,p.t*7),k)},end(){fx.burst(e.x,.6,e.z,{school:"rime",n:10,speed:5,size:.18,up:4})}})}
  return s};
const cold=(h,e,dur=3)=>{if(e.alive)C.status(e,"chill",{src:h,dur})};
/* what the ice does: every blow of hers on a frozen foe is a critical; heavy blows and skills also break it, and that is part of the same number */
const STRIKE={hit:1,shot:1,melee:1,spell:1,second:1};
NB.on("preDamage",e=>{const h=NB.hero;if(!h||h.cls!=="mage"||e.src!==h||!STRIKE[e.kind]||!e.tgt.alive||e.tgt.team!=="foe")return;const s=iced(e.tgt);if(!s)return;e.forceCrit=true;
  const a=e.ability;if(h.vars.keepIce||!a||!(a.slot>0)||e.kind==="second"||s.by===a.id&&NB.time-s.at<.4||e.tags&&e.tags.splinter)return;e.amount+=(SHATTER+(h.vars.thin||0))*h.mods.dmg;shatter(h,e.tgt,s)});
function shatter(h,t,s){
  const x=t.x,z=t.z,R=2.7*area(h);C.cleanse(t,s.id);t.thawT=NB.time+(h.vars.thaw||THAW);sfx("glassBreak",x,{vol:1.1,pitch:.8});sfx("frost",x,{vol:.7});fx.explode(x,z,R*.7,{school:"rime",dur:.45});fx.ring(x,z,R,{school:"rime",dur:.3});fx.burst(x,1.2,z,{school:"rime",n:24,speed:10,size:.24,up:4});lit(x,z,"rime",30,.25);NB.render.shake(.24);NB.emit("shatter",{tgt:t,x,z});
  C.after(.05,()=>{for(const e of C.circle("hero",x,z,R))if(e!==t)C.damage(h,e,SPLINTER,{school:"rime",kind:"second",tags:{splinter:1},knock:4,from:{x,z}})});
}
/* two criticals in a row light the fireball. Shots that land together count as one blow; ticks and echoes do not count */
const SPARK=.12;
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="mage"||e.src!==h||e.tgt.team!=="foe"||!e.ability||!(e.kind==="hit"||e.kind==="shot"||e.kind==="melee"||e.kind==="spell"))return;const v=h.vars,g=v.blow;if(!g||h.proc&&h.proc.slot===4||e.ability.id==="mage_false")return;
  if(NB.time-g.t>SPARK||NB.time<g.t){if(!g.crit)v.spark=0;g.t=NB.time;g.crit=false}
  if(e.crit&&!g.crit){g.crit=true;v.spark++;fx.burst(h.x,1.5,h.z,{school:"ember",n:7,speed:3,size:.13,up:4});if(v.spark>=(v.blaze>NB.time?1:2)){v.spark=0;C.proc(4,10);sfx("ignite",h.x,{vol:1.1,pitch:.8});lit(h.x,h.z,"ember",24,.4);fx.ring(h.x,h.z,2,{school:"ember",dur:.35})}else sfx("ignite",h.x,{vol:.4,pitch:1.5})}});
/* fire: a burning leaf */
function leafShot(h,x,z,ang,ab,big,dmg,o={}){
  const p=C.shoot(Object.assign({src:h,x,z,ang,speed:big?25:22,r:big?.55:.3,school:"ember",visual:"shard",dmg,pierce:big?2:0,ability:ab,knock:big?7:1.5,
    onHit(t,p){C.status(t,"burn",{src:h,maxStacks:2});fx.burst(p.x,1.1,p.z,{school:p.school,n:big?14:5,speed:big?7:4,size:big?.18:.12});
      if(big){fx.ring(t.x,t.z,1.5,{school:p.school,dur:.28});fx.slash(t.x,t.z,p.ang,{school:p.school,len:1.8,arc:2.2,heavy:true});lit(t.x,t.z,p.school,22);NB.render.shake(.14)}}},o));
  const m=o.jade?LEAFDART():FIRELEAF(),g=m.children[0],k=big?2.1:o.size||1.1;m.rotation.order="YXZ";m.scale.setScalar(k);return carry(p,m,(q,t)=>{q.rotation.set(PI/2,p.ang,0);g.rotation.y=t*(big?13:20)});
}
const smallLeaf=(h,t)=>{const p=tiny(h,t,9,{visual:"shard",school:"ember"}),m=FIRELEAF();m.rotation.order="YXZ";m.scale.setScalar(.62);sfx("leaf",h.x,{vol:.55,pitch:1.25});carry(p,m,(q,s)=>{q.rotation.set(PI/2,p.ang,0);q.children[0].rotation.y=s*20})};
function plantLeaf(h,x,z){
  const q=C.free(x,z,.5),v=h.vars,obj=GROVE();obj.position.set(q.x,0,q.z);
  v.grove=v.grove.filter(p=>!p.gone);while(v.grove.length>=3){const o=v.grove[0];dropProp(o);if(v.grove[0]===o)v.grove.shift()}
  const L=prop(obj,{x:q.x,z:q.z,r:1.3,dur:10,pulse:1,update(p,dt){
      const head=obj.userData.head,a=NB.ang(p,h);p.pulse=Math.max(0,p.pulse-dt*3.5);
      obj.scale.set(1,ease(p.t*3.6)*(p.dur-p.t<.3?Math.max(.05,(p.dur-p.t)*3.3):1),1);head.rotation.y=p.t<dt*2?a:NB.turn(head.rotation.y,a,6*dt);head.rotation.x=Math.sin(p.t*1.7)*.05-p.pulse*.25;head.rotation.z=Math.sin(p.t*1.1)*.04;head.scale.setScalar(1+p.pulse*.18);
    },end(p){const i=v.grove.indexOf(p);if(i>=0)v.grove.splice(i,1);fx.burst(p.x,1.2,p.z,{school:"rime",n:12,speed:4,size:.16})}});
  v.grove.push(L);fx.burst(q.x,.3,q.z,{school:"rime",n:14,speed:5,size:.18,up:6});lit(q.x,q.z,"rime",22,.3);return L;
}
function breakCup(h,t,ab,sure){
  if(!h)return;const R=3.1*area(h),x=t.x,z=t.z;
  fx.explode(x,z,R,{school:"glass"});fx.burst(x,1.2,z,{school:"glass",n:26,speed:9,size:.18,up:3});lit(x,z,"glass",36,.25);sfx("glassBreak",x);sfx("splash",x,{vol:.7});NB.render.shake(.3);NB.hitstop(.05);
  for(const e of C.circle("hero",x,z,R))C.damage(h,e,e===t?CUP:SHARDS,{school:"glass",ability:ab,knock:4,from:{x,z},forceCrit:sure});NB.emit("cupBroken",{h,t,x,z,ab});
}
/* the nearest foe that is in the picture */
const seen=(x,z,max=99,skip)=>{let b=null,m=max;for(const e of C.foesOf("hero")){if(skip&&skip.includes(e)||!C.sees(e))continue;const d=Math.hypot(e.x-x,e.z-z)-e.r;if(d<m){m=d;b=e}}return b};
/* foes' shots that meet a wave go out like sparks */
const real=q=>q.team==="foe"&&!q.snuffed&&!q.ghost&&q.dmg>0;
const douse=(q,s)=>{q.snuffed=true;q.dmg=0;q.range=0;q.onHit=q.onEnd=null;fx.burst(q.x,1.1,q.z,{school:s,n:8,speed:4,size:.14});sfx(s==="rime"?"splash":"leaf",q.x,{vol:.5,pitch:1.4})};
const snuff=p=>{for(const q of C.shots)if(real(q)&&Math.hypot(q.x-p.x,q.z-p.z)<p.r+1)douse(q,p.school)};
const calm=(x,z,r,s)=>{for(const q of C.shots)if(real(q)&&Math.hypot(q.x-x,q.z-z)<r)douse(q,s)};

/* ---- the two strings. Helpers, also for the pilgrim ---- */
/* where a blow lands: on the foe that is meant, else at the cursor */
const mgSpot=(h,q,r=12)=>{const t=q.target;if(t&&t.alive&&NB.dist(h,t)-t.r<r+2)return{x:t.x,z:t.z,t};const p=q.clamp(r);return{x:p.x,z:p.z,t:null}};
/* a blow that comes down on a foe: called at the start of the swing. The place follows the foe until live() is false; a dash before the hit calls it off */
const mgAim=(h,aim,ab,c,r)=>{const at=c.at=mgSpot(h,aim,r);c.wind=h.formHit;at.live=()=>{if(c.done)return true;if(at.t&&at.t.alive){at.x=at.t.x;at.z=at.t.z}return h.alive&&h.form===ab};return at};
const mgLand=(h,q,c,r)=>{const at=c.at||mgSpot(h,q,r);if(at.live)at.live();c.done=true;return at};
/* drag a foe to a place: the share k of the way, but not closer than keep */
const mgPull=(e,x,z,k=.85,keep=.8)=>{if(e.boss||e.fixed)return;const d=Math.hypot(x-e.x,z-e.z),m=Math.max(0,d-keep)*k*8;if(d>.1){e.kx=(x-e.x)/d*m;e.kz=(z-e.z)/d*m}};
/* one blow on a place: the foe that is meant takes all of it, the others a share */
const mgBlast=(h,ab,at,R,dmg,o={},share=.7,each)=>{const l=C.circle("hero",at.x,at.z,R);if(at.t&&at.t.alive&&!l.includes(at.t)&&Math.hypot(at.t.x-at.x,at.t.z-at.z)<R+2)l.push(at.t);for(const e of l){const f=e===at.t||!at.t?1:share;C.damage(h,e,(typeof dmg==="function"?dmg(e):dmg)*f,Object.assign({school:ab.school,ability:ab,from:at},o));if(each&&e.alive)each(e)}return l};
/* shots fly back to the one who sent them */
const mgReturn=(h,ab,ok)=>{for(const p of C.shots){if(!real(p)||p.r<.05||!ok(p))continue;const s=p.src;Object.assign(p,{team:"hero",src:h,returned:true,hits:[],trav:0,range:22,pierce:0,dmg:C.BAT.dmg[1],speed:C.BAT.speed,homing:9,target:s&&s.alive?s:null,ability:ab,crit:0,knock:5,onTick:null,onEnd:null,onHit:null});p.ang=p.target?NB.ang(p,s):NB.ang(h,p);C.charge(C.BAT.charge);NB.emit("deflect",{h,p,to:p.target,heavy:true,x:p.x,z:p.z})}};
/* what is left of the body's motion after the contact, in seconds: later pokes, turns and pulls are shares of it */
const mgRest=h=>Math.max(.12,h.lock*1.08+(h.formHit||0)*.08);

/* a leaf rolled up tight and tied, as long as she is tall; the tip along +z */
const mgSpear=()=>{const g=new T.Group();g.add(inked("mgSpear",()=>[[new T.ConeGeometry(.27,2.7,9),"#3fa873",{r:[PI/2,0,0],p:[0,0,.35],glow:.3,grad:.25}],[new T.ConeGeometry(.13,1.1,7),"#e4f7cf",{r:[PI/2,0,0],p:[0,0,1.3],glow:.9,grad:0}],...[-.7,-.25,.2,.65].map((z,i)=>[new T.TorusGeometry(.26-.05*i,.032,5,14),"#e8bf5a",{p:[0,0,z],r:[.25,0,0],glow:.6}]),...[0,1,2,3].map(i=>[blade(1.1,.24,{torn:.2,n:7}),"#2f8a5c",{p:[0,0,-.85],r:[-PI/2+.5,0,0],s:[1,1,1],glow:.2}]).map((q,i)=>{q[0].rotateY(i*TAU/4);return q})],.022));return g};
/* leaves on a round trip: a ring of nine, radius 1 */
const mgRound=()=>{const g=new T.Group();g.add(inked("mgRound",()=>{const l=[],q=NB.rng(5);for(let i=0;i<9;i++){const a=i*TAU/9;l.push([blade(.62+.3*q(),.17,{torn:.2,n:7,fold:.3}),i%3?"#46b784":"#7fd6a0",{p:[Math.sin(a)*(.8+.3*q()),.15+q()*.9,Math.cos(a)*(.8+.3*q())],r:[1.35,a+PI/2,.3],glow:.3,grad:.15}])}return l},.02));return g};
/* the same as loose leaves: the ring closes, the leaves keep their size */
const mgLoose=()=>{const g=new T.Group();for(let i=0;i<9;i++){const m=LEAFDART(),q=new T.Group();q.rotation.y=i*TAU/9;m.rotation.set(1.35,0,.5+PI/2);m.scale.setScalar(1.25+.3*(i%3));m.position.y=.2+.35*(i%4);q.add(m);g.add(q)}g.userData.r=r=>{for(const q of g.children)q.children[0].position.z=r};return g};
/* a tongue of rock and fire out of the ground */
const mgPeak=()=>{const g=new T.Group();g.add(inked("mgPeak",()=>[[new T.ConeGeometry(.8,1.7,6),"#6b2f1f",{p:[0,.8,0],grad:.5}],[new T.ConeGeometry(.5,1.1,5),"#7d3a22",{p:[.6,.5,.2],r:[0,0,-.3]}],[new T.ConeGeometry(.45,1,5),"#5c2a1c",{p:[-.6,.45,-.1],r:[0,0,.35]}],...[[0,1,2.1,.42,"#3f8dff"],[.35,.7,1.5,.3,"#8fc4ff"],[-.38,.7,1.6,.3,"#5aa0ff"],[0,1.1,1.4,.2,"#ffe08a"]].map(([x,y,L,W,c],i)=>[blade(L,W,{n:8,k:.6}),c,{p:[x,y,.2+i*.03],r:[-.25,0,-x*.7],glow:1.1,grad:0}])],.025));return g};
/* a small cart piled with fire; it runs towards +z */
const mgCart=()=>{const g=new T.Group();g.add(inked("mgCart",()=>[[new T.BoxGeometry(.75,.24,1.05),"#9c3a26",{p:[0,.52,0]}],[new T.BoxGeometry(.86,.1,.16),"#e0a93c",{p:[0,.68,.5],glow:.3}],[new T.BoxGeometry(.86,.1,.16),"#e0a93c",{p:[0,.68,-.5],glow:.3}],...[-1,1].map(s=>[new T.TorusGeometry(.4,.07,6,18),"#4a2c1c",{p:[s*.47,.42,0],r:[0,PI/2,0]}]),...[-1,1].flatMap(s=>[0,1,2].map(i=>[new T.BoxGeometry(.05,.78,.05),"#c98a3a",{p:[s*.47,.42,0],r:[i*PI/3,0,0]}])),...[-1,1].map(s=>[new T.CylinderGeometry(.03,.03,.9,5),"#6e4226",{p:[s*.27,.6,-.9],r:[1.35,0,0]}]),
  ...[[0,1.35,.36,"#3f8dff",0],[.22,.95,.26,"#8fc4ff",.35],[-.22,1,.26,"#5aa0ff",-.35],[0,.85,.18,"#ffe9a0",0]].map(([x,L,W,c,a],i)=>[blade(L,W,{n:8,k:.55}),c,{p:[x,.6,i===3?.18:-.05],r:[-.45,0,-a],glow:1.2,grad:0}])],.022));return g};
/* her husband in his true shape: a white bull as high as a gate. He runs towards +z */
const mgBull=()=>{
  const g=new T.Group(),legs=[];
  g.add(inked("mgBull",()=>[[new T.SphereGeometry(1,16,12),"#f1ece0",{p:[0,1.75,-.5],s:[.82,.86,1.45]}],[new T.SphereGeometry(1,16,12),"#f6f2e8",{p:[0,2,.55],s:[.95,1.02,1]}],[new T.SphereGeometry(.6,14,10),"#e9e2d2",{p:[0,1.95,1.65],s:[.85,.95,1.05]}],[new T.SphereGeometry(.36,12,9),"#d8b9a6",{p:[0,1.62,2.2],s:[1.05,.8,.8]}],[new T.TorusGeometry(.17,.045,6,16),"#f0c04c",{p:[0,1.42,2.42],glow:.8}],
    ...[-1,1].flatMap(s=>[[new T.TorusGeometry(.62,.115,7,14,2.3),"#3d3029",{p:[s*.62,2.62,1.62],r:[-.35,0,s>0?-1.05:PI-2.3+1.05]}],[new T.SphereGeometry(.085,8,6),"#ff5a2a",{p:[s*.36,2.12,2.08],glow:1.6}],[new T.ConeGeometry(.16,.42,6),"#e2d6c2",{p:[s*.68,2.12,1.5],r:[0,0,-s*1.35]}]]),
    [new T.TorusGeometry(.93,.1,6,22),"#b5452e",{p:[0,1.95,.75],r:[.18,0,0],glow:.15}],...[0,1,2,3,4].map(i=>[new T.SphereGeometry(.1,8,6),"#f0c04c",{p:[Math.sin((i-2)*.45)*.9,1.98-Math.cos((i-2)*.45)*.92,.92],glow:.6}]),...[0,1,2,3,4,5].map(i=>[new T.ConeGeometry(.17,.52,5),"#8c4a34",{p:[0,2.9-.06*i,1.25-.32*i],r:[-.7,0,0]}]),[new T.CylinderGeometry(.045,.07,1.1,6),"#e2d6c2",{p:[0,1.9,-2.15],r:[.75,0,0]}],[new T.SphereGeometry(.17,8,6),"#8c4a34",{p:[0,1.5,-2.52],s:[.8,1.3,.8]}]],.034));
  for(const z of[.7,-1.25]){const p=new T.Group();p.position.set(0,1.35,z);p.add(inked("mgBullLegs",()=>[-1,1].flatMap(s=>[[new T.CylinderGeometry(.25,.17,1.05,8),"#ece5d6",{p:[s*.52,-.45,0]}],[new T.CylinderGeometry(.19,.22,.3,8),"#3d3029",{p:[s*.52,-1.15,.03]}]]),.03));legs.push(p);g.add(p)}
  g.userData.legs=legs;return g;
};
/* a plantain leaf as a wrapper, stem at the origin; and the finished parcel, tied with straw */
const mgSheet=()=>{const g=new T.Group();g.add(inked("mgSheet",()=>[[blade(3.7,1.25,{torn:.1,n:12,k:.62,fold:.06,flat:.05}),"#3a9c6b",{glow:.16,grad:.3}],[new T.CylinderGeometry(.03,.07,3.4,6),"#d6eeb0",{p:[0,1.75,.09],glow:.5,grad:0}],...[0,1,2,3,4].flatMap(i=>[-1,1].map(s=>[new T.CylinderGeometry(.014,.024,.9-.08*i,4),"#8fd0a0",{p:[s*(.4-.02*i),.8+i*.5,.12],r:[0,0,-s*1.0],glow:.2,grad:0}]))],.03));return g};
const mgParcel=()=>{const g=new T.Group();g.add(inked("mgParcel",()=>[[new T.ConeGeometry(1.75,2.6,4,4),"#2f8a5c",{p:[0,1.3,0],glow:.12,grad:.4}],...[0,1,2,3].map(i=>[blade(2.75,.74,{n:9,k:.6,fold:.05,flat:.05}).rotateX(-.44).rotateY(i*PI/2+PI/4),i%2?"#57bd8b":"#45a878",{p:[Math.sin(i*PI/2+PI/4)*1.27,.02,Math.cos(i*PI/2+PI/4)*1.27],glow:.16}]),...[.5,1.05,1.6].map((y,i)=>[new T.TorusGeometry([1.47,1.1,.73][i],.07,5,4),"#efdca6",{p:[0,y,0],r:[PI/2,0,0],glow:.5}]),[new T.TorusGeometry(.2,.05,6,12),"#efdca6",{p:[0,2.72,0],glow:.5}],...[-1,1].map(s=>[new T.TorusGeometry(.2,.045,6,12),"#efdca6",{p:[s*.26,2.5,0],r:[0,0,s*.6],glow:.5}])],.036));return g};

/* a heavy wave of the fan: it puts out shots */
const mgWave=(h,ab,ang,dmg,o={})=>{const m=mouth(h,ang);return C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang,speed:20,r:1.05*area(h),range:13,pierce:99,school:ab.school,visual:"wave",ability:ab,onTick:snuff,onHit(t,p){
    const x=t.x,z=t.z;C.damage(h,t,dmg*(p.hits.length>1&&!o.even?.75:1),{school:p.school,ability:ab,knock:o.push||4,kind:"shot",from:back(p)});fx.burst(x,1.1,z,{school:p.school,n:14,speed:7,size:.17});lit(x,z,p.school,24);p.also&&p.also(t,p)}},o))};
const mgFlick=(h,aim,dir,len=1.7)=>fx.slash(h.x,h.z,aim.ang,{school:"ember",len,arc:1.5,dir});
/* the sweep of the long fan: from the right hand to the left, flat over the ground */
const mgSwing=(h,ang,R)=>{const w=new T.Group(),f=GREATFAN();w.rotation.order="YXZ";w.add(f);prop(w,{dur:.42,update(p){const k=NB.clamp(p.t/.3,0,1),e=k*k*(3-2*k);w.position.set(h.x,.75,h.z);w.rotation.set(PI/2-.1,ang+1.8-3.6*e,0);f.rotation.y=-.75;f.scale.setScalar(R/4*Math.min(1,p.t*14)*Math.min(1,Math.max(.02,(p.dur-p.t)*10)))}});return w};

const MG={
  leaf(h,aim,ab){h.vars.idle=0;const m=mouth(h,aim.ang);leafShot(h,m.x,m.z,aim.ang,ab,false,18,flight(h,ab,aim));mgFlick(h,aim,1);sfx("leaf",h.x,{vol:.8,pitch:1+NB.rand(-.05,.05)})},
  /* out in a bow, through the foe, and home again through its back */
  boomerang(h,aim,ab){
    h.vars.idle=0;const m=mouth(h,aim.ang),t=aim.target,far=NB.clamp((t?NB.dist(h,t):aim.dist)+1.4,4,12);mgFlick(h,aim,-1);sfx("leaf",h.x,{vol:.8,pitch:1.18});
    const p=leafShot(h,m.x,m.z,aim.ang+.42,ab,false,13,{speed:24,r:.4,size:1.25,pierce:99,range:40,homing:9,target:t||null,onTick(p){
      if(!p.home){if(p.hits.length&&!p.turnAt)p.turnAt=p.trav+1.5;if(p.trav>=(p.turnAt||far+3)){p.home=true;p.first=p.hits[0]||null;p.hits=[];p.homing=0;p.ang+=PI-.5;p.dmg=13;sfx("leaf",p.x,{vol:.4,pitch:1.4})}else if(!t)p.homing=0}
      else{const e=p.first&&p.first.alive&&!p.hits.includes(p.first)?p.first:h;p.ang=NB.turn(p.ang,NB.ang(p,e),.34);if(e===h&&NB.dist(p,h)<.9||p.trav>34)p.range=0}}});return p;
  },
  three(h,aim,ab){
    h.vars.idle=0;const m=mouth(h,aim.ang),f=flight(h,ab,aim),t=f.target,o=t?C.circle("hero",t.x,t.z,4).filter(e=>e!==t).sort((a,b)=>NB.dist(a,t)-NB.dist(b,t)):[];
    const R=mgRest(h);[0,-1,1].forEach((s,i)=>C.after([0,.27,.53][i]*R,()=>{if(!h.alive||i&&h.dashT>0)return;const n=mouth(h,h.face);leafShot(h,n.x,n.z,(i&&f.target&&f.target.alive?NB.ang(h,f.target):aim.ang)+s*.2,ab,false,12,Object.assign({},f,s?{homing:6,target:o[i-1]||t}:{}));fx.slash(h.x,h.z,aim.ang+s*.3,{school:"ember",len:1.7,arc:1.2,dir:i%2?-1:1});sfx("leaf",h.x,{vol:.8,pitch:1+i*.14})}));
  },
  big(h,aim,ab){h.vars.idle=0;const m=mouth(h,aim.ang),s="ember";leafShot(h,m.x,m.z,aim.ang,ab,true,62,flight(h,ab,aim));fx.slash(h.x,h.z,aim.ang,{school:s,len:2.8,arc:2.4,heavy:true});sfx("leaf",h.x,{vol:1.1,pitch:.7});sfx("fire",h.x,{vol:.7,pitch:1.1});lit(m.x,m.z,s,14);NB.render.shake(.08)},

  /* the first wave: cold */
  first(h,aim,ab){h.vars.idle=0;sfx("fan",h.x);sfx("frost",h.x,{vol:.6});fx.slash(h.x,h.z,aim.ang,{school:"rime",len:2.8,arc:2.4,heavy:true});NB.render.shake(.12);mgWave(h,ab,aim.ang,100,{also:t=>cold(h,t)})},
  /* the second goes out as a breeze and comes back as a north wind: who was cold already, freezes */
  second(h,aim,ab){
    h.vars.idle=0;const t=aim.target,far=NB.clamp((t?NB.dist(h,t):aim.dist)+2,5,12.5);sfx("fan",h.x,{pitch:.85});sfx("gust",h.x,{vol:.7});fx.slash(h.x,h.z,aim.ang,{school:"gale",len:3.4,arc:2.6,heavy:true,dir:-1});NB.render.shake(.14);
    const p=mgWave(h,ab,aim.ang,0,{speed:26,r:1.2*area(h),range:60,onHit(t){C.damage(h,t,20,{school:"gale",ability:ab,kind:"second",knock:3,from:back(p)});fx.burst(t.x,1,t.z,{school:"gale",n:5,speed:5,size:.14})},onTick(p){
      snuff(p);if(!p.home){if(p.trav>=far||C.blocked(p.x+Math.sin(p.ang)*1,p.z+Math.cos(p.ang)*1,.1))p.go()}else{p.ang=NB.ang(p,h);if(NB.dist(p,h)<1.6)p.range=0}}});
    p.go=()=>{p.home=true;p.hits=[];p.ang=NB.ang(p,h);p.r*=1.25;p.speed=24;fx.ring(p.x,p.z,2.2,{school:"rime",dur:.3});fx.slash(p.x,p.z,p.ang,{school:"rime",len:3,arc:2.4,heavy:true});sfx("gust",p.x,{pitch:.8});sfx("frost",p.x,{vol:.7});p.onHit=t=>{const was=C.has(t,"chill");C.damage(h,t,100*(p.hits.length>1?.75:1),{school:"rime",ability:ab,knock:was?0:7,kind:"shot",from:back(p)});if(was){t.kx=t.kz=0;freeze(h,t,1.8,ab)}else cold(h,t);fx.burst(t.x,1.1,t.z,{school:"rime",n:14,speed:8,size:.2});fx.ring(t.x,t.z,1.5,{school:"gale",dur:.25});lit(t.x,t.z,"gale",22);NB.render.shake(.16)}};
  },
  /* the third pours the sky out, as hail */
  cloud(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,12),R=4.2*area(h),obj=RAINCLOUD(),v=h.vars;if(v.sky&&!v.sky.gone)v.sky.t=Math.max(v.sky.t,v.sky.dur-.25);sfx("rain",at.x);
    v.sky=prop(obj,{dur:c.wind+3.4,update(p,dt){if(!at.live()&&p.t<p.dur-.3)p.t=p.dur-.3;const g=ease(p.t*3.4)*Math.min(1,(p.dur-p.t)*3),u=obj.userData,on=p.t-c.wind;obj.position.set(at.x,4.6,at.z);u.c.scale.set(R*.52*g,1.5*g+.01,R*.52*g);u.r.scale.set(R,1,R);u.r.position.y=-((p.t*7)%1.4)+.7;u.r.visible=on>-.08&&p.dur-p.t>.3;u.c.position.y=Math.sin(p.t*2)*.08}});
  },
  storm(h,aim,ab,c){
    h.vars.idle=0;const at=mgLand(h,aim,c,12),R=4.2*area(h);for(const e of C.circle("hero",at.x,at.z,R)){C.damage(h,e,205,{school:"rime",ability:ab,knock:2,from:at});cold(h,e)}
    fx.explode(at.x,at.z,R*.62,{school:"rime",dur:.6});fx.ring(at.x,at.z,R,{school:"spirit",dur:.5});fx.ground(at.x,at.z,R,{school:"rime",dur:3.4});for(let i=0;i<6;i++){const a=i*TAU/6;fx.burst(at.x+Math.sin(a)*R*.62,.4,at.z+Math.cos(a)*R*.62,{school:"rime",n:9,speed:6,size:.18,up:6})}
    lit(at.x,at.z,"rime",26,.35,12,3);sfx("fanBig",h.x);sfx("splash",at.x,{vol:1.2,pitch:.75});NB.render.shake(.45);calm(at.x,at.z,R,"rime");
    for(const L of h.vars.grove)if(Math.hypot(L.x-at.x,L.z-at.z)<R+1){L.t=.4;L.pulse=1;fx.ring(L.x,L.z,1.6,{school:"rime",dur:.4})}
    C.zone({src:h,x:at.x,z:at.z,r:R,dur:3.3,every:.8,school:"rime",visual:"field",tk:.6,onTick(l){for(const e of l){C.damage(h,e,14,{school:"rime",ability:ab,kind:"dot"});cold(h,e,1.2)}}});
  },
  /* close foes fly away, their shots fly home, and the gust goes on to the ones behind */
  push(h,aim,ab){
    h.vars.idle=0;const R=5.6*area(h),l=C.cone("hero",h.x,h.z,aim.ang,2.5,R);mgReturn(h,ab,p=>{const d=Math.hypot(p.x-h.x,p.z-h.z);return d<R+1&&(d<1.2||Math.abs(NB.wrap(NB.ang(h,p)-aim.ang))<1.3)});
    for(const e of l){const d=NB.dist(h,e);C.damage(h,e,132,{school:"gale",ability:ab,knock:d<4?19:12});fx.burst(e.x,1,e.z,{school:"gale",n:12,speed:9,size:.2})}
    const m=mouth(h,aim.ang,R*.55);mgWave(h,ab,aim.ang,132,{x:m.x,z:m.z,speed:30,r:1.5*area(h),range:9,hits:l.slice(),push:12});
    [2.3,4,5.6].forEach((q,i)=>C.after(i*.035,()=>fx.slash(h.x,h.z,aim.ang,{school:i===1?"verdant":"gale",len:q,arc:2.5,heavy:i!==1,dir:i%2?-1:1})));fx.ring(h.x,h.z,2,{school:"gale",dur:.25});sfx("fanBig",h.x,{pitch:1.25});sfx("gust",h.x,{vol:.9});lit(m.x,m.z,"gale",22);NB.render.shake(.3);
  },
  /* the fan at the size of a roof cleans the yard */
  sweepUp(h,aim,ab,c){const t=c.target,R=c.R=NB.clamp((t?NB.dist(h,t)+t.r:8)+1.2,8.5,13.5)*Math.sqrt(area(h));c.dir=aim.ang;C.after(Math.max(0,h.formHit-.12),()=>{if(!h.alive||h.form!==ab)return;mgSwing(h,h.face,R);sfx("fanBig",h.x,{pitch:.95})})},
  sweep(h,aim,ab,c){
    h.vars.idle=0;const R=c.R||9,A=aim.ang;fx.slash(h.x,h.z,A,{school:"verdant",len:R,arc:3.4,heavy:true,dir:-1});fx.slash(h.x,h.z,A,{school:"gale",len:R*.62,arc:3.2,heavy:true,dir:-1});sfx("gust",h.x,{pitch:.85});NB.render.shake(.35);lit(h.x+Math.sin(A)*R*.6,h.z+Math.cos(A)*R*.6,"verdant",22,.3,12);
    for(const q of C.shots)if(real(q)&&Math.hypot(q.x-h.x,q.z-h.z)<R)douse(q,"verdant");
    for(const e of C.cone("hero",h.x,h.z,A,3.5,R)){const a=NB.ang(h,e),k=NB.clamp((A+1.75-(A+NB.wrap(a-A)))/3.5,0,1);C.after(k*.12,()=>{if(!e.alive)return;C.damage(h,e,186,{school:"verdant",ability:ab,knock:11,from:{x:e.x+Math.cos(a)-Math.sin(a)*.4,z:e.z-Math.sin(a)-Math.cos(a)*.4}});fx.burst(e.x,1,e.z,{school:"verdant",n:12,speed:8,size:.18});fx.ring(e.x,e.z,1.4,{school:"gale",dur:.25})})}
  },
  /* one leaf rolled up to a spear, for the foe at the far end of the hall */
  spear(h,aim,ab){
    h.vars.idle=0;const m=mouth(h,aim.ang,.9),obj=mgSpear();sfx("bowHeavy",h.x,{pitch:.9});sfx("stab",h.x);fx.slash(h.x,h.z,aim.ang,{school:"verdant",len:3,arc:1.5,heavy:true});fx.ring(h.x,h.z,2.2,{school:"gale",dur:.3});NB.render.shake(.22);let first=true;
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:46,r:.7*area(h),range:19,pierce:99,homing:2,target:aim.target||null,school:"verdant",visual:"bolt",ability:ab,onTick:snuff,onHit(t,p){const x=t.x,z=t.z,d=262;C.damage(h,t,d*(first?1:.75),{school:"verdant",ability:ab,knock:13,kind:"shot",from:back(p)});
      fx.explode(x,z,first?1.9:1.2,{school:"glass",dur:.4});fx.slash(x,z,p.ang,{school:"verdant",len:3.4,arc:1.1,heavy:true});sfx("glassBreak",x,{pitch:.8});lit(x,z,"verdant",30);if(first)NB.render.shake(.4);first=false}});
    carry(p,obj,(q,t)=>{q.rotation.set(0,p.ang,0);q.children[0].rotation.z=t*22});
  },
  /* a leaf like a nail: it holds the foe where it stands */
  nail(h,aim,ab){
    h.vars.idle=0;C.gain(8);const m=mouth(h,aim.ang);sfx("stab",h.x,{vol:.7,pitch:1.2});sfx("leaf",h.x);mgFlick(h,aim,1,2.2);
    leafShot(h,m.x,m.z,aim.ang,ab,false,55,{jade:1,school:"verdant",speed:36,r:.4,size:1.7,homing:6,target:aim.target||null,knock:0,onHit(t,p){const s=C.status(t,"root",{src:h,dur:1.4}),x=t.x,z=t.z,n=LEAFDART();fx.ring(x,z,t.r+1,{school:"verdant",dur:.3});fx.burst(x,.6,z,{school:p.school,n:12,speed:6,size:.16});NB.render.shake(.14);sfx("root",x,{vol:.7});
      n.scale.setScalar(2.1);n.position.set(x+Math.sin(p.ang)*.45,.55,z+Math.cos(p.ang)*.45);n.rotation.order="YXZ";n.rotation.set(PI-.5,p.ang,0);prop(n,{dur:s?1.4:.5,update(q){n.scale.setScalar(2.1*Math.min(1,(q.dur-q.t)*6))}})}});
  },
  /* the whirl brings them all to one place */
  gather(h,aim,ab){
    h.vars.idle=0;C.gain(8);const at=mgSpot(h,aim,12),R=5.2*area(h),T1=mgRest(h)*.45,obj=mgLoose();sfx("gust",at.x,{pitch:1.15});sfx("fan",h.x,{pitch:1.2});fx.ring(at.x,at.z,R,{school:"gale",dur:.32});
    prop(obj,{dur:.62,update(p){const k=NB.clamp(p.t/T1,0,1);obj.position.set(at.x,.1+k*.3,at.z);obj.rotation.y=p.t*17;obj.userData.r(NB.lerp(R*.95,1.2,k*k*(3-2*k)));obj.scale.setScalar(Math.min(1,p.t*20)*Math.min(1,Math.max(.02,(p.dur-p.t)*6)))}});
    const l=C.circle("hero",at.x,at.z,R);for(const e of l)mgPull(e,at.x,at.z,.95,e===at.t?0:1);for(let i=0;i<3;i++)fx.slash(at.x,at.z,i*TAU/3,{school:i?"gale":"verdant",len:R*.8,arc:1.9,dir:1});
    C.after(T1,()=>{if(!h.alive)return;for(const e of l){if(!e.alive)continue;C.damage(h,e,105,{school:"gale",ability:ab,kind:"spell"});if(e.alive){cold(h,e);C.lift(e,1.1,.42)}}fx.explode(at.x,at.z,1.8,{school:"gale",dur:.4});fx.burst(at.x,1,at.z,{school:"verdant",n:16,speed:6,size:.18,up:6});lit(at.x,at.z,"gale",24);NB.render.shake(.24)});
  },

  /* a palm grows up behind the foe and bends down like a hand */
  palmUp(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,13),L=h.vars.grove[h.vars.grove.length-1],obj=GROVE(),head=obj.userData.head,a=NB.ang(at,h);obj.rotation.y=a;sfx("root",at.x);sfx("leaf",at.x,{pitch:.55});if(L){L.pulse=1;fx.beam(L.x,.15,L.z,at.x,.15,at.z,{school:"verdant",w:.3,dur:.3})}else fx.beam(h.x,.15,h.z,at.x,.15,at.z,{school:"verdant",w:.3,dur:.3});
    prop(obj,{dur:c.wind+.62,update(p){if(!at.live())return false;const k=p.t/c.wind,b=NB.clamp((p.t-c.wind+.11)/.11,0,1);obj.position.set(at.x-Math.sin(a)*2.5,0,at.z-Math.cos(a)*2.5);obj.scale.setScalar(1.75*Math.min(1,.2+k*1.3)*Math.min(1,Math.max(.02,(p.dur-p.t)*6)));head.rotation.x=b>0?NB.lerp(-.45,1.32,b*b)+(p.t>c.wind?Math.sin((p.t-c.wind)*26)*.07*(p.dur-p.t):0):-.45*Math.min(1,k*1.4)}});
  },
  palm(h,aim,ab,c){h.vars.idle=0;const at=mgLand(h,aim,c,13),R=2.7*area(h);mgBlast(h,ab,at,R,215*c.power,{knock:3},.8,e=>cold(h,e));fx.explode(at.x,at.z,R*.85,{school:"verdant",dur:.45});fx.slash(at.x,at.z,NB.ang(at,h),{school:"glass",len:3,arc:1.4,heavy:true});fx.ground(at.x,at.z,R,{school:"steel",dur:2});sfx("slam",at.x,{pitch:1.2});sfx("leaf",at.x,{vol:1.2,pitch:.6});lit(at.x,at.z,"verdant",28);NB.render.shake(.36)},
  /* every palm lets go of its leaves at once */
  allLeaves(h,aim,ab,c){
    h.vars.idle=0;const m=mouth(h,aim.ang),obj=mgRound(),t=aim.target;sfx("fanBig",h.x,{pitch:.85});sfx("leaf",h.x,{vol:1.3,pitch:.7});sfx("gust",h.x);fx.slash(h.x,h.z,aim.ang,{school:"verdant",len:4,arc:2.8,heavy:true});NB.render.shake(.3);
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:22,r:2.1*area(h),range:15,pierce:99,school:"verdant",visual:"wave",ability:ab,onTick:snuff,onHit(e,p){const x=e.x,z=e.z;C.damage(h,e,345*c.power,{school:"verdant",ability:ab,knock:10,kind:"shot",from:back(p)});fx.explode(x,z,1.5,{school:"glass",dur:.4});fx.slash(x,z,p.ang+.8,{school:"glass",len:2.4,arc:1.6,heavy:true});sfx("glassBreak",x,{vol:.7});lit(x,z,"verdant",26);NB.render.shake(.36)}});
    carry(p,obj,(q,s)=>{q.position.y=.5;q.rotation.set(.35,p.ang,0,"YXZ");q.children[0].rotation.y=s*15;q.scale.setScalar(2.1*Math.min(1,.3+s*5))});
    for(const L of h.vars.grove.slice(0,3)){L.pulse=1;fx.burst(L.x,1.4,L.z,{school:"verdant",n:16,speed:8,size:.2});const e=t&&t.alive?t:null;for(const s of[-1,1])leafShot(h,L.x,L.z,(e?NB.ang(L,e):aim.ang)+s*.5,ab,false,14,{jade:1,school:"verdant",onHit:null,homing:7,target:e,range:16})}
  },
  /* cup, guest and all go up in the air */
  toss(h,aim,ab,c){
    h.vars.idle=0;const t=mgSpot(h,aim,13).t;if(!t)return MG.big(h,aim,ab);const had=!!C.has(t,"mage_cup"),up=C.lift(t,2.7,.52),L=up?.52:.3,k=Math.max(1,t.r/.55);fx.ring(t.x,t.z,1.8*k,{school:"glass",dur:.3});fx.burst(t.x,.3,t.z,{school:"gale",n:12,speed:5,size:.18,up:8});sfx("fan",h.x,{pitch:1.1});sfx("glassShot",t.x,{pitch:.7});let sp=0;
    if(!had){const obj=TEACUP();prop(obj,{dur:L+.03,update(p,dt){sp+=dt*13;const f=NB.clamp(p.t/L,0,1);obj.position.set(t.x,up?Math.max(0,(t.y||0)-.1):(1-f*f)*4,t.z);obj.rotation.set(Math.sin(f*PI)*.35,sp,0);obj.scale.setScalar(k*Math.min(1,p.t*14+.2))}})}
    C.after(L,()=>{if(!h.alive)return;const at={x:t.x,z:t.z,t},R=2.9*area(h);mgBlast(h,ab,at,R,232*c.power,{knock:4,school:"glass"},.75);fx.explode(at.x,at.z,R*.85,{school:"glass",dur:.45});fx.explode(at.x,at.z,1.4,{school:"rime",dur:.4});sfx("glassBreak",at.x);sfx("splash",at.x,{pitch:.8});sfx("slam",at.x,{vol:.7,pitch:1.2});lit(at.x,at.z,"glass",30);NB.render.shake(.42);if(C.has(t,"mage_cup"))C.after(.1,()=>C.cleanse(t,"mage_cup"))});
  },
  /* the great fan as a fly swatter */
  swatUp(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,13),obj=GREATFAN(),a=NB.ang(h,at);obj.rotation.order="YXZ";sfx("fan",at.x,{pitch:.7});
    prop(obj,{dur:c.wind+.5,update(p){if(!at.live())return false;const up=NB.clamp(p.t/(c.wind*.6),0,1),b=NB.clamp((p.t-c.wind+.1)/.1,0,1),s=1.25*ease(up)*Math.min(1,Math.max(.02,(p.dur-p.t)*6));obj.scale.setScalar(s);obj.position.set(at.x-Math.sin(a)*3,.35,at.z-Math.cos(a)*3);obj.rotation.set(b>0?NB.lerp(-.5,PI/2-.03,b*b):-.5*up,a,0)}});
  },
  swat(h,aim,ab,c){
    h.vars.idle=0;const at=mgLand(h,aim,c,13),R=3*area(h),t=at.t;mgBlast(h,ab,at,R,365*c.power,{knock:4},.65);fx.explode(at.x,at.z,R*.9,{school:"steel",dur:.45});fx.explode(at.x,at.z,1.8,{school:"glass",dur:.45});fx.ground(at.x,at.z,R,{school:"steel",dur:3});sfx("slam",at.x);sfx("fanBig",at.x,{pitch:1.1});sfx("glassBreak",at.x);lit(at.x,at.z,"gale",32);NB.render.shake(.55);if(t&&C.has(t,"mage_cup"))C.after(.09,()=>C.cleanse(t,"mage_cup"));
  },
  /* the wind goes into the embers: every foe that burns goes up */
  light(h,aim,ab,c){
    h.vars.idle=0;const at=mgSpot(h,aim,14),m=mouth(h,aim.ang,.6),l=C.foesOf("hero").filter(e=>e===at.t||C.has(e,"burn")&&C.sees(e)&&NB.dist(h,e)<15);sfx("ignite",h.x);fx.slash(h.x,h.z,aim.ang,{school:"ember",len:2.4,arc:1.8});if(!l.length)return MG.big(h,aim,ab);
    l.sort((a,b)=>(b===at.t)-(a===at.t));l.forEach((e,i)=>C.after(.05+Math.min(i,6)*.05,()=>{if(!e.alive)return;const x=e.x,z=e.z,q=i?at:m;fx.beam(q.x,1.2,q.z,x,1.1,z,{school:"ember",w:.14,dur:.2});C.damage(h,e,205*c.power*(i?.75:1),{school:"ember",ability:ab,knock:5});if(e.alive)C.status(e,"burn",{src:h,maxStacks:3,stacks:2});
      for(const f of C.circle("hero",x,z,1.9))if(!l.includes(f))C.damage(h,f,120*c.power,{school:"ember",ability:ab,knock:5,from:{x,z}});fx.explode(x,z,i?1.7:2.3,{school:"ember",dur:.45});sfx("flare",x,{vol:.8,pitch:1+i*.07});lit(x,z,"ember",26);NB.render.shake(.3)}));
  },
  /* the mountain she lives beside, on a smaller scale: it comes up step by step */
  mountain(h,aim,ab,c){
    h.vars.idle=0;const A=aim.ang,s=Math.sin(A),k=Math.cos(A),done=[],end=reach(h.x,h.z,A,13),n=Math.max(2,Math.ceil((end-1)/2.5));sfx("fanBig",h.x,{pitch:.8});sfx("ignite",h.x);fx.slash(h.x,h.z,A,{school:"ember",len:3,arc:2.2,heavy:true});
    for(let i=0;i<n;i++)C.after(i*.06,()=>{const d=1.9+i*2.5,x=h0.x+s*d,z=h0.z+k*d,obj=mgPeak(),y=NB.rand(TAU),g=.95+.16*i,R=2.15*area(h);prop(obj,{dur:.62,update(p){obj.position.set(x,0,z);obj.rotation.y=y;const v=ease(p.t*9)*Math.min(1,Math.max(.02,(p.dur-p.t)*5));obj.scale.set(g,g*v,g)}});
      for(const e of C.circle("hero",x,z,R)){if(done.includes(e))continue;done.push(e);C.damage(h,e,345*c.power,{school:"ember",ability:ab,knock:7,from:{x:x-s,z:z-k}});if(e.alive)C.status(e,"burn",{src:h,stacks:2,maxStacks:3})}
      calm(x,z,R,"ember");fx.explode(x,z,1.5+.12*i,{school:"ember",dur:.45});fx.ground(x,z,1.8,{school:"ember",dur:3});sfx("fire",x,{vol:.8,pitch:.9+i*.05});NB.render.shake(.24+.05*i)});
    const h0={x:h.x,z:h.z};C.zone({src:h,x:h.x+s*Math.min(end,7),z:h.z+k*Math.min(end,7),r:2.4,dur:2.4,every:.6,delay:.4,school:"ember",visual:"fire",onTick(l){for(const e of l)C.damage(h,e,14,{school:"ember",ability:ab,kind:"dot"})}});
  },

  /* ART. Four leaves open under the foes, fold up and are tied: one parcel, well squeezed */
  wrap(h,aim,ab,c){
    h.vars.idle=0;const at=mgAim(h,aim,ab,c,12),W=c.wind,R=4.6*area(h),all=new T.Group(),sheets=[],box=mgParcel();sfx("root",at.x);sfx("leaf",at.x,{pitch:.5,vol:1.3});fx.ring(at.x,at.z,R,{school:"verdant",dur:.4});
    for(let i=0;i<4;i++){const q=new T.Group(),m=mgSheet();q.rotation.y=i*PI/2+PI/4;m.position.z=.15;q.add(m);all.add(q);sheets.push(m)}all.add(box);box.visible=false;
    prop(all,{dur:W+.2,update(p){if(!at.live())return false;const t=p.t/W,o=ease(t*6),f=NB.clamp((t-.24)/.3,0,1),tie=t>.54,sq=t>.86?1-.42*Math.sin(NB.clamp((t-.86)/.14,0,1)*PI/2):1+.05*Math.sin(p.t*50),pop=p.t>W?Math.max(.02,1.3-(p.t-W)*7):1;all.position.set(at.x,.04,at.z);for(const m of sheets){m.visible=!tie;m.rotation.x=NB.lerp(PI/2-.06,-.42,f*f);m.scale.setScalar(Math.max(.02,o)*1.1)}
      box.visible=tie;if(tie){const g=1.45*ease((t-.54)*7)*pop;box.scale.set(g*sq,g*(2-sq),g*sq);box.rotation.y=(t-.54)*2}}});
    c.l=[];C.after(W*.2,()=>{if(!at.live())return;c.l=C.circle("hero",at.x,at.z,R);for(const e of c.l){C.interrupt(e);C.status(e,"stun",{src:h,dur:W+.2});mgPull(e,at.x,at.z,.95,.4)}});C.after(W*.54,()=>{if(!at.live())return;sfx("rope",at.x);fx.ring(at.x,at.z,2.6,{school:"glass",dur:.25});NB.render.shake(.2)});
  },
  parcel(h,aim,ab,c){
    const at=mgLand(h,aim,c,12),R=4.6*area(h);for(const e of new Set((c.l||[]).concat(C.circle("hero",at.x,at.z,3))))C.damage(h,e,480,{school:"verdant",ability:ab,knock:9,from:at});calm(at.x,at.z,R,"verdant");
    fx.explode(at.x,at.z,3.4,{school:"verdant",dur:.6});fx.explode(at.x,at.z,2.2,{school:"glass",dur:.5});fx.ring(at.x,at.z,R+1,{school:"verdant",dur:.45});lit(at.x,at.z,"verdant",36,.4,13,2.4);sfx("slam",at.x,{vol:1.1});sfx("glassBreak",at.x,{pitch:.7});sfx("belly",at.x);NB.render.shake(.8);
  },
  /* ART. Her boy's toys: five carts of fire run in from all sides and meet */
  carts(h,aim,ab){
    h.vars.idle=0;const at=mgSpot(h,aim,12),A=NB.ang(h,at),D=Math.hypot(at.x-h.x,at.z-h.z),R=4.2*area(h),T1=.62;sfx("ignite",h.x);sfx("bullCharge",h.x,{vol:.5,pitch:1.5});
    for(let i=0;i<5;i++){const b=A+(i-2)*.95,x0=h.x+Math.sin(b)*1.7,z0=h.z+Math.cos(b)*1.7,sd=(i-2)*2.7,mx=(h.x+at.x)/2+Math.cos(A)*sd,mz=(h.z+at.z)/2-Math.sin(A)*sd,obj=mgCart();let e=0;
      prop(obj,{dur:T1,update(p,dt){const k=Math.min(1,p.t/T1),u=k*k*(1.6-.6*k),v=1-u,x=v*v*x0+2*u*v*mx+u*u*at.x,z=v*v*z0+2*u*v*mz+u*u*at.z,dx=2*v*(mx-x0)+2*u*(at.x-mx),dz=2*v*(mz-z0)+2*u*(at.z-mz);obj.position.set(x,Math.abs(Math.sin(p.t*22+i))*.13,z);obj.rotation.set(0,Math.atan2(dx,dz),Math.sin(p.t*19+i)*.1);obj.scale.setScalar(1.2*Math.min(1,.2+p.t*8));e+=dt;if(e>.05){e=0;fx.burst(x,.35,z,{school:"ember",n:3,speed:2,size:.2,up:3})}}})}
    if(at.t)C.status(at.t,"root",{src:h,dur:.6});fx.ring(at.x,at.z,R,{school:"ember",dur:T1+.05});
    C.after(T1,()=>{if(!h.alive)return;for(const e of C.circle("hero",at.x,at.z,R)){C.damage(h,e,910,{school:"ember",ability:ab,knock:12,from:at});if(e.alive){C.status(e,"burn",{src:h,stacks:3,maxStacks:3});C.lift(e,1.6,.5)}}
      fx.explode(at.x,at.z,R*.95,{school:"ember",dur:.7});fx.ring(at.x,at.z,R+1,{school:"ember",dur:.45});for(let i=0;i<5;i++){const b=i*TAU/5;fx.explode(at.x+Math.sin(b)*2.6,at.z+Math.cos(b)*2.6,1.2,{school:"ember",dur:.5})}lit(at.x,at.z,"ember",40,.45,14,2.6);sfx("bossSlam",at.x,{vol:.8});sfx("flare",at.x,{pitch:.7});NB.render.shake(.85);
      C.zone({src:h,x:at.x,z:at.z,r:R*.75,dur:2.6,every:.6,delay:.3,school:"ember",visual:"fire",onTick(l){for(const e of l)C.damage(h,e,16,{school:"ember",ability:ab,kind:"dot"})}})});
  },
  /* ART. The husband comes home, straight through the hall */
  bull(h,aim,ab){
    h.vars.idle=0;const at=mgSpot(h,aim,13),side=NB.wrap(NB.ang(h,at))>0?1:-1,A0=NB.ang(h,at),sx=h.x-Math.sin(A0)*3.6+Math.cos(A0)*2.7*side,sz=h.z-Math.cos(A0)*3.6-Math.sin(A0)*2.7*side,A=Math.atan2(at.x-sx,at.z-sz),s=Math.sin(A),k=Math.cos(A),D=Math.hypot(at.x-sx,at.z-sz),V=D/.42,obj=mgBull(),hit=[];let e=0;
    sfx("bullCharge",sx,{vol:1.2});sfx("growl",sx,{pitch:.7});NB.render.shake(.35);
    prop(obj,{dur:.95,update(p,dt){const d=V*p.t,x=sx+s*d,z=sz+k*d,g=Math.min(1,.35+p.t*6)*Math.min(1,Math.max(.02,(p.dur-p.t)*6));obj.position.set(x,Math.abs(Math.sin(p.t*17))*.32,z);obj.rotation.set(Math.sin(p.t*17)*.1,A,0);obj.scale.setScalar(1.12*g);obj.userData.legs[0].rotation.x=Math.sin(p.t*17)*.85;obj.userData.legs[1].rotation.x=-Math.sin(p.t*17+.5)*.85;
      e+=dt;if(e>.07){e=0;fx.burst(x-s*1.5,.25,z-k*1.5,{school:"steel",n:7,speed:4,size:.22,up:3});fx.ground(x,z,1.1,{school:"steel",dur:2});sfx("step1",x,{vol:.8,pitch:.6});NB.render.shake(.3)}
      if(!h.alive)return;calm(x,z,2.6,"steel");for(const f of C.circle("hero",x+s*1.2,z+k*1.2,2.3*area(h))){if(hit.includes(f))continue;hit.push(f);C.damage(h,f,940,{school:"steel",ability:ab,knock:15,from:{x:f.x-s,z:f.z-k}});if(f.alive)C.lift(f,2.4,.7);fx.explode(f.x,f.z,2.3,{school:"steel",dur:.5});fx.slash(f.x,f.z,A,{school:"radiant",len:3.2,arc:2,heavy:true});lit(f.x,f.z,"radiant",34,.35,11);sfx("bossSlam",f.x,{vol:.9});NB.render.shake(.8)}}});
  }
};
NB.forms.mage={
  moves:{
    L:{name:"Apricot Leaf",desc:`One burning leaf for ${N(18)}.`,w:1,wind:.13,lock:.44,chain:.31,move:.72,anim:"attack1",use:MG.leaf},
    LL:{name:"There and Back",desc:`A leaf cuts twice for ${N(13)}, going out and coming home.`,w:1,wind:.13,lock:.44,chain:.31,move:.72,anim:"attack2",use:MG.boomerang},
    LLL:{name:"Three at Once",desc:`Three leaves for ${N(12)} each. They look for three foes.`,w:1,wind:.15,lock:.48,chain:.36,move:.68,anim:"flurry",use:MG.three},
    LLLL:{name:"The Big Leaf",desc:`A burning leaf as big as she is: ${N(62)}, through three foes.`,w:2,wind:.2,lock:.62,chain:.46,move:.6,anim:"attack3",use:MG.big},
    H:{name:"The First Wave",desc:`A cold wave for ${N(100)}. Slows foes, puts out shots.`,w:3,wind:.32,lock:.9,chain:.72,move:.3,anim:"release",school:"rime",use:MG.first},
    HH:{name:"The Wind Turns",desc:`Goes out for ${N(20)}, comes back for ${N(100)}. Slowed foes freeze.`,w:3,wind:.34,lock:.98,chain:.8,move:.3,anim:"draw",school:"rime",use:MG.second},
    HHH:{name:"The Sky Pours",desc:`Hail on a wide place: ${N(205)}, then ${N(14)} a stone. Slows.`,w:4,wind:.44,lock:1.25,chain:1.05,move:.2,anim:"heavy1",school:"rime",start:MG.cloud,use:MG.storm},
    LH:{name:"Out You Go",desc:`${N(132)}. Blows close foes far away and shots back home.`,w:3,wind:.28,lock:.82,chain:.64,move:.3,anim:"palm",school:"gale",use:MG.push},
    LLH:{name:"Sweep the Yard",desc:`The fan grows and sweeps the hall: ${N(186)} to all.`,w:3,wind:.36,lock:1.05,chain:.88,move:.2,anim:"heavy2",school:"verdant",start:MG.sweepUp,use:MG.sweep},
    LLLH:{name:"Leaf Spear",desc:`A rolled leaf, thrown across the hall: ${N(262)}.`,w:4,wind:.42,lock:1.25,chain:1.08,move:.15,anim:"throw",school:"verdant",use:MG.spear},
    HL:{name:"Nailed Down",desc:`${N(55)}. Holds the foe for 1.4 seconds.`,w:2,wind:.16,lock:.52,chain:.36,move:.6,anim:"thrust",use:MG.nail},
    HHL:{name:"All Together Now",desc:`A whirl pulls foes to one place: ${N(105)}. Slows them.`,w:2,wind:.17,lock:.68,chain:.5,move:.5,anim:"whirl",school:"gale",use:MG.gather}
  },
  fuse:{
    "2L":{name:"The Palm Slaps",desc:`A palm grows behind the foe and slaps it for ${N(215)}.`,w:4,wind:.36,lock:.82,chain:.64,move:.5,anim:"stomp",school:"verdant",start:MG.palmUp,use:MG.palm},
    "2H":{name:"Every Leaf at Once",desc:`The whole grove lets go: ${N(345)} to all in its way.`,w:4,wind:.4,lock:1.12,chain:.94,move:.2,anim:"burstout",school:"verdant",use:MG.allLeaves},
    "3L":{name:"Toss the Cup",desc:`Cup and guest fly up and crash down for ${N(232)}.`,w:4,wind:.18,lock:.86,chain:.68,move:.5,anim:"rise",school:"glass",use:MG.toss},
    "3H":{name:"Fly Swatter",desc:`The great fan comes down flat: ${N(365)}.`,w:4,wind:.46,lock:1.15,chain:.98,move:.15,anim:"heavy3",school:"gale",start:MG.swatUp,use:MG.swat},
    "4L":{name:"Fan the Flames",desc:`${N(205)}. Every burning foe blows up.`,w:4,wind:.18,lock:.74,chain:.56,move:.6,anim:"attack2",school:"ember",use:MG.light},
    "4H":{name:"Mountain of Flames",desc:`Fire breaks out of the ground in a long line: ${N(345)}.`,w:4,wind:.4,lock:1.15,chain:.98,move:.15,anim:"heavy1",school:"ember",use:MG.mountain}
  },
  arts:{
    LL2LH:{name:"Wrapped to Go",desc:`Ties all foes into one leaf parcel and squeezes: ${N(480)}.`,w:5,wind:.84,lock:1.35,chain:1.2,move:.1,anim:"burstout",school:"verdant",start:MG.wrap,use:MG.parcel},
    LH4H:{name:"Five Fire Carts",desc:`Her boy's toys meet at the foe: ${N(910)}.`,w:5,wind:.2,lock:1.2,chain:1.05,move:.1,anim:"palm",school:"ember",use:MG.carts},
    H3HH:{name:"The Husband Comes Home",desc:`A white bull runs through the hall: ${N(940)}.`,w:5,wind:.22,lock:1.2,chain:1.05,move:.1,anim:"draw",school:"steel",use:MG.bull}
  }
};
/* the way out: hurt under half health, the fan beats once on its own and everybody near her stands in ice */
NB.on("damage",e=>{
  const h=NB.hero;if(!h||h.cls!=="mage"||e.tgt!==h||!h.alive||h.hp<=0||!(e.dealt>0)||h.hp>h.maxHp*.5||h.vars.rest>0)return;h.vars.rest=14;
  C.after(.05,()=>{
    if(!h.alive)return;const x=h.x,z=h.z,R=5*area(h);C.shield(h,75);h.dashCd=0;h.dashN=0;
    for(const f of C.circle("hero",x,z,R)){C.damage(h,f,14,{school:"rime",kind:"echo",from:{x,z}});cold(h,f,4);freeze(h,f,1.8,null,true)}
    for(const q of C.shots)if(q.team==="foe"&&!q.snuffed&&Math.hypot(q.x-x,q.z-z)<R+1)douse(q,"gale");
    fx.ring(x,z,R,{school:"rime",dur:.45});fx.ground(x,z,R,{school:"rime",dur:3});for(let i=0;i<4;i++)fx.slash(x,z,i*TAU/4+.4,{school:i%2?"gale":"rime",len:R*.8,arc:1.7,heavy:true});fx.burst(x,.8,z,{school:"rime",n:22,speed:9,size:.2,up:4});
    lit(x,z,"rime",22,.3,10,2.4);sfx("fanBig",x,{pitch:1.15});sfx("frost",x,{vol:1.1});h.model.play("attack3",{dur:.6});
  });
});
/* the blink: she is not anywhere for a moment. Over gaps too, but never into a wall */
const blinkTo=(h,a,d)=>{for(;d>.4;d-=.35){const x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d;if(!C.onFloor(x,z,h.r))continue;const q={x,z,r:h.r};C.collide(q);if(Math.hypot(q.x-x,q.z-z)<.05)return q}return{x:h.x,z:h.z}};
const HELD=["stun","root","freeze"];
NB.classes.mage={id:"mage",name:"Mage",trade:"Fan of Plantain Cave",heroName:"Princess Iron Fan",title:"Mistress of Plantain Cave",role:"Long range. Fire and ice. Hits hard, breaks easily",difficulty:2,color:"#45b88c",hp:285,speed:6.3,
  blurb:"The whole country pays her to blow its fires out. She lent her fan to a monkey once, and has not been in a good mood since.",
  resource:{name:"Heat",color:"#ff9a5c",max:100,start:40,regen:0,desc:"Light attacks fill it, skills use it."},
  pips:{name:"Sparks",max:2,color:"#ff8a3c",glyph:"flame",desc:"Two critical hits in a row light a free Great Fireball.",get:h=>h.proc&&h.proc.slot===4?2:h.vars.spark||0},
  glow:(h,s)=>s===4&&!!h.proc&&h.proc.slot===4||s===1&&!!(NB.lock&&NB.lock.alive&&iced(NB.lock)),
  dash:{name:"Eighty-Four Thousand Li",desc:"Blink a long way. Works even while stunned or held.\nSlows foes where you stood.",dist:6,time:.07,cd:1.1,onDash(h,a){
    const x=h.x,z=h.z,R=2.8*area(h),q=blinkTo(h,a,6),root=h.model.root;h.vars.from={x,z};sfx("fan",x,{pitch:1.4});sfx("frost",x,{vol:.6,pitch:1.3});fx.explode(x,z,1.1,{school:"rime",dur:.35});fx.ring(x,z,R,{school:"rime",dur:.32});fx.burst(x,1,z,{school:"rime",n:16,speed:6,size:.2,up:3});
    for(const e of C.circle("hero",x,z,R))cold(h,e,2.5);h.dashV=0;h.x=q.x;h.z=q.z;root.visible=false;h.vars.blink=true;
  }},
  passive:{name:"Where There Is Smoke",icon:{glyph:"flame",school:"ember"},desc:`Two critical hits in a row light a free Great Fireball.\nBelow half health, frost breaks out and shields you for ${N(50)}.`},
  init(h){const v=h.vars;v.grove=[];v.rest=0;v.idle=0;v.sky=null;v.spark=0;v.blow={t:-9,crit:true};v.fire=null;v.blink=false},
  update(h,dt){
    phrase(h);const v=h.vars;v.idle+=dt;v.rest-=dt;if(v.idle>2)h.res+=NB.clamp(30-h.res,-9*dt,9*dt);
    /* only her own two sparks light a skill, and the treasures that say so */h.procCd=Math.max(h.procCd,1);
    if(v.spark&&!v.blow.crit&&NB.time-v.blow.t>SPARK)v.spark=0;
    const on=!!h.proc&&h.proc.slot===4;if(on&&!v.fire)v.fire=fx.aura(h,{school:"ember",dur:999,r:.8});else if(!on&&v.fire){v.fire.end&&v.fire.end();v.fire=null}
    if(v.blink&&h.dashT<=0){v.blink=false;h.model.root.visible=true;fx.burst(h.x,1,h.z,{school:"rime",n:14,speed:5,size:.18,up:2});fx.ring(h.x,h.z,1.3,{school:"glass",dur:.25})}
    /* held or stunned: the blink gets her out */
    if(NB.input.dash>0&&h.dashN>0&&!NB.noControl&&(C.stunned(h)||C.flag(h,"root")))for(const q of h.statuses.slice())if(q.def.stun||q.def.root)C.cleanse(h,q.id);
    if(v.grove.length)for(const p of C.shots)if(p.team==="foe"&&!p.snuffed)for(const L of v.grove)if(Math.hypot(p.x-L.x,p.z-L.z)<L.r){L.pulse=1;douse(p,"rime");break}
  },
  abilities:[
   basic({id:"mage_leaf",name:"Burning Leaves",icon:{glyph:"leaf",school:"ember"},school:"ember",range:13,gain:4,
    desc:`Light attack. Throws burning leaves for ${N(18)},\nevery fourth blow ${N(62)}.`,use(h,aim,ab){MG.leaf(h,aim,ab)}}),
   {id:"mage_beat",name:"Beat of the Fan",icon:{glyph:"fan",school:"rime"},school:"rime",range:13,cd:0,lock:.9,wind:.32,anim:"release",
    desc:`Heavy attack. A cold wave for ${N(100)}, hail for ${N(205)}.\nShatters frozen foes for ${N(SHATTER)} more.`,use(h,aim,ab){MG.first(h,aim,ab)}},
   {id:"mage_grove",name:"Plantain in Winter",icon:{glyph:"shard",school:"rime"},school:"rime",range:11,cost:12,charges:2,cd:11,lock:.22,move:.6,anim:"throw",
    desc:`An icy palm bursts up for ${N(PALM)}, freezes foes and stops shots.\nFrozen foes take only critical hits.`,
    use(h,aim,ab){const q=mgSpot(h,aim,11),R=2.8*area(h),sure=isTrue(h,ab),p=plantLeaf(h,q.x,q.z);h.vars.idle=0;for(const e of C.circle("hero",q.x,q.z,R)){C.damage(h,e,PALM,{school:"rime",ability:ab,forceCrit:sure});if(e.alive){cold(h,e);freeze(h,e,2.2,ab,true)}}
      fx.explode(q.x,q.z,R*.75,{school:"rime",dur:.45});fx.ring(q.x,q.z,R,{school:"rime",dur:.35});NB.render.shake(.24);sfx("frost",p.x,{pitch:.8});sfx("root",p.x,{vol:.7});fx.ground(q.x,q.z,R,{school:"rime",dur:4});
      C.zone({src:h,x:q.x,z:q.z,r:R,dur:4,every:.5,school:"rime",visual:"field",onTick(l){for(const e of l)cold(h,e,1)}})}},
   {id:"mage_cup",name:"A Bug in the Tea",icon:{glyph:"bowl",school:"glass"},school:"glass",range:12,cost:22,cd:9,lock:.35,wind:.12,anim:"throw",interrupt:true,usable:needFoe(12),
    desc:`Trap a foe for 1.8 seconds, interrupt it and deal ${N(30)} damage.\nThen the cup breaks: ${N(CUP)} damage, ${N(SHARDS)} to foes close by.`,
    use(h,aim,ab){
      const t=near(h,aim,14,5),sure=sureFor(h,ab,2.2);h.vars.idle=0;if(!t){ab.cdT=Math.min(ab.cdT,.5);if(!sure)C.gain(22);return}
      C.interrupt(t);C.damage(h,t,30,{school:"glass",ability:ab,kind:"second",forceCrit:sure});const s=t.alive?C.status(t,"mage_cup",{src:h}):null,obj=TEACUP(),k=Math.max(1,t.r/.55)*(h.vars.cupK||1);if(s){s.ab=ab;s.sure=sure}
      sfx("glassShot",t.x,{pitch:.5});fx.ring(t.x,t.z,1.5*k,{school:"glass",dur:.35});lit(t.x,t.z,"glass",26);NB.render.shake(.14);
      prop(obj,{dur:s?2.2:.3,update(p){const f=NB.clamp(p.t*8,0,1);obj.position.set(t.x,(1-f*f)*3.4+(f<1?0:Math.max(0,(t.y||0)-.1)),t.z);obj.rotation.set(0,0,f<1?.35*(1-f):Math.sin(p.t*31)*.035*Math.max(0,1-(p.t%.6)*3));obj.scale.set(k,k*(f<1?1.1:1),k);if(s&&!C.has(t,"mage_cup")){if(!t.alive&&!s.done){s.done=true;breakCup(h,t,ab,sure)}return false}}});
      if(!s)C.after(t.alive?.4:.28,()=>breakCup(h,t,ab,sure));
    }},
   {id:"mage_false",name:"Great Fireball",icon:{glyph:"flame",school:"ember"},school:"ember",range:13,cost:30,cd:8,cast:1.15,castMove:.45,lock:.3,anim:"release",onStart:windup("ember",smallLeaf),
    desc:`The false fan makes fires bigger. This one hits for ${N(BALL)},\nfoes close by for ${N(NEARBALL)}, and they burn.`,
    use(h,aim,ab){
      h.vars.idle=0;const sure=sureFor(h,ab,1.4),t=NB.lock&&NB.lock.alive?NB.lock:aim.target,m=mouth(h,aim.ang,.9),obj=FIREBALL(),u=obj.userData,R=3*area(h);sfx("fanBig",h.x,{pitch:1.05});sfx("flare",h.x,{pitch:.8});sfx("fire",h.x,{vol:1.1,pitch:.7});fx.slash(h.x,h.z,aim.ang,{school:"ember",len:3.2,arc:2.4,heavy:true});fx.ring(m.x,m.z,1.6,{school:"ember",dur:.25});NB.render.shake(.2);
      const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:21,r:.85,range:16*area(h),homing:t?5:0,target:t||null,school:"ember",visual:"flame",ability:ab,onTick:snuff,onHit(e,p){p.at=e},onEnd(p){
        const x=p.at?p.at.x:p.x,z=p.at?p.at.z:p.z;if(!h.alive)return;for(const e of C.circle("hero",x,z,R)){C.damage(h,e,e===p.at?BALL:NEARBALL,{school:"ember",ability:ab,knock:e===p.at?8:6,from:e===p.at?back(p):{x,z},forceCrit:sure});if(e.alive)C.status(e,"burn",{src:h,stacks:3,maxStacks:3})}
        fx.explode(x,z,R,{school:"ember",dur:.65});fx.explode(x,z,R*.5,{school:"radiant",dur:.35});fx.ring(x,z,R+.8,{school:"ember",dur:.4});fx.ground(x,z,R*.8,{school:"ember",dur:4});fx.burst(x,1,z,{school:"ember",n:30,speed:11,size:.26,up:6});lit(x,z,"ember",40,.4,12,2.4);sfx("flare",x,{pitch:.6});sfx("slam",x,{vol:.8,pitch:.9});NB.render.shake(.6)}});
      let e=0;carry(p,obj,(q,s,p,dt)=>{q.position.y=1.35;q.rotation.set(0,p.ang,0);q.scale.setScalar(.95*(1+.2*(ab.fed||0))*Math.min(1,.35+s*6)*(1+.06*Math.sin(s*31)));u.a.rotation.set(s*9,s*4,0);u.b.rotation.z=s*7;if((e+=dt)>.035){e=0;fx.burst(p.x-Math.sin(p.ang)*.7,1.3,p.z-Math.cos(p.ang)*.7,{school:"ember",n:3,speed:2,size:.26,up:2})}});
    }},
   {id:"mage_fortynine",name:"Forty-Nine Waves",icon:{glyph:"spiral",school:"gale"},school:"gale",range:10,ult:true,cast:.9,castMove:.35,anim:"release",onStart:windup("gale",smallLeaf),
    desc:`A giant fan pulls foes in and hits them 7 times for ${N(30)},\nthen once for ${N(WAVE49)}. Freezes them. ${N(50)} shield for you.`,
    use(h,aim,ab){
      h.vars.idle=0;const q=aim.clamp(10),R=5.6*area(h),obj=GREATFAN();C.shield(h,50);obj.rotation.order="YXZ";sfx("fanBig",q.x);fx.ring(q.x,q.z,R,{school:"gale",dur:1});lit(q.x,q.z,"gale",18,1,12,4);
      /* the fan comes in from the side, square to her line of sight, so it beats across the field and not across her */
      let ux=q.x-h.x,uz=q.z-h.z;const ul=Math.hypot(ux,uz);if(ul<.5){ux=0;uz=-1}else{ux/=ul;uz/=ul}let lx=-uz,lz=ux;if(Math.abs(lz)>.5?lz>0:lx<0){lx=-lx;lz=-lz}const yaw=Math.atan2(-lx,-lz),near=NB.clamp(ul-2.4,0,2.3),fx0=q.x-ux*near,fz0=q.z-uz*near;
      const beatT=.3,last=7*beatT+.28;prop(obj,{dur:last+.4,update(p){
        const w=p.t/beatT,side=Math.floor(w)%2?1:-1,f=w%1,sw=p.t<last-.3?side*(1-2*f*f*(3-2*f)):0,up=p.t>last-.3?NB.clamp((p.t-last+.3)/.3,0,1):0,s=R*.36*ease(p.t*4)*Math.min(1,Math.max(.02,(p.dur-p.t)*3.5));
        obj.scale.setScalar(s);obj.position.set(fx0-lx*R*.92,1.5+Math.sin(up*PI)*2.2-up*1,fz0-lz*R*.92);obj.rotation.set(-1.42+Math.sin(up*PI)*.75-up*.12,yaw-sw*.5,sw*.5);const hx=h.x-fx0,hz=h.z-fz0,al=hx*lx+hz*lz;veil(obj,al>-R*1.2&&al<R*.65&&Math.abs(hx*lz-hz*lx)<R*.36)}});
      for(let i=0;i<7;i++)C.after(.12+i*beatT,()=>{
        for(const e of C.circle("hero",q.x,q.z,R)){const d=Math.hypot(e.x-q.x,e.z-q.z);C.damage(h,e,30,{school:i%2?"gale":"rime",ability:ab,kind:"shot"});C.status(e,"chill",{src:h,dur:1});if(e.alive&&!e.boss){const a=NB.ang(e,q),v=Math.min(6,d*2.4)/Math.max(1,e.mass*.7);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v}}
        fx.slash(q.x,q.z,i%2?.6:-2.4,{school:i%2?"gale":"rime",len:R*.95,arc:3.3,dir:i%2?1:-1,heavy:true});sfx("fan",q.x,{pitch:.8+i*.06});sfx("gust",q.x,{vol:.4+.06*i,pitch:.9+i*.05});});
      C.after(last,()=>{
        for(const e of C.circle("hero",q.x,q.z,R)){C.damage(h,e,WAVE49,{school:"rime",ability:ab,from:q});freeze(h,e,2,ab,true)}
        fx.explode(q.x,q.z,R*.6,{school:"gale",dur:.6});fx.explode(q.x,q.z,R*.4,{school:"rime",dur:.7});fx.ring(q.x,q.z,R,{school:"rime",dur:.5});fx.ground(q.x,q.z,R,{school:"rime",dur:5});for(let i=0;i<7;i++){const a=i*TAU/7;fx.burst(q.x+Math.sin(a)*R*.5,.6,q.z+Math.cos(a)*R*.5,{school:i%2?"rime":"gale",n:14,speed:9,size:.2,up:6})}
        lit(q.x,q.z,"rime",26,.35,13,3);sfx("fanBig",q.x,{pitch:.7,vol:1.3});sfx("slam",q.x,{vol:.9});NB.hitstop(.12);NB.render.shake(.85);
      });
    }}
  ]};
FRESH.mage=h=>{const v=h.vars;v.grove.length=0;v.fire=v.sky=null;v.spark=0;v.blow={t:-9,crit:true};if(v.blink){v.blink=false;h.model.root.visible=true}if(!v.warm){v.warm=true;for(const f of[mgSpear,mgRound,mgPeak,mgCart,mgBull,mgSheet,mgParcel,GROVE,GREATFAN,TEACUP,RAINCLOUD,LEAFDART,FIRELEAF,FIREBALL,ICEFOOT])f()}};
/* for the build file */
(NB.kit=NB.kit||{}).mg={freeze,shatter,cold,iced,STRIKE,smallLeaf,RAINCLOUD,GREATFAN,TEACUP,FIRELEAF,LEAFDART,GROVE,BALL};
/* ================================================================== */
/* TANG SANZANG, the pilgrim. Two faces. In the light: verses that mark demons, and healing that burns them.
   Every blow and every skill fills his memory. When it is full he remembers who he was ten lives ago, and for ten seconds he is the Golden Cicada again:
   wings, violet light, other skills, lasting pain. */
/* ================================================================== */
NB.defStatus("priest_mark",{name:"Marked",desc:"Takes damage when your skills heal you.",glyph:"sutra",school:"radiant",dur:8});
NB.defStatus("priest_circlet",{name:"Circlet",desc:"Every attack it makes hurts it.",glyph:"crown",school:"radiant",dur:6});
NB.defStatus("priest_pain",{name:"Lasting Pain",desc:"Hurts every second.",glyph:"tear",school:"hollow",dur:6,every:1,dot:10});
NB.defStatus("priest_cicada",{name:"The Golden Cicada",desc:"Hits 20% harder. Every hit leaves lasting pain.",glyph:"wing",school:"hollow",dur:10,harmful:false,mods:{dealt:1.2,speed:1.12}});
/* which face does he wear? */
const DARK=10,isDark=()=>{const h=NB.hero;return!!h&&h.cls==="priest"&&h.vars.dark>0},hue=()=>isDark()?"hollow":"radiant";
/* an open lotus, radius about 1, petals in three rings. The black one grows for the Cicada */
const LOTUS=black=>{
  const g=new T.Group(),rings=[];
  g.add(g.userData.heart=inked("lotusHeart",()=>[[lathe([[0,.16],[.3,.2],[.34,.34],[.28,.42],[0,.42]],14),"#b89c44",{glow:.18}],...[0,1,2,3,4,5,6].map(i=>[new T.SphereGeometry(.045,6,5),"#8fae4a",{p:[i?Math.sin(i*TAU/6)*.19:0,.43,i?Math.cos(i*TAU/6)*.19:0],glow:.4}]),[new T.CylinderGeometry(.74,.8,.05,9),"#2a5f52",{p:[0,.03,0]}],...[0,1,2,3,4,5,6,7,8].map(i=>[new T.BoxGeometry(.02,.02,.6),"#5f9a78",{p:[Math.sin(i*TAU/9)*.42,.06,Math.cos(i*TAU/9)*.42],r:[0,i*TAU/9,0]}])]));
  (black?[[7,.86,.24,.95,"#a873e8",""],[7,.98,.28,.62,"#6a3fa6",""],[8,1.08,.3,.24,"#33204d",""]]:[[7,.86,.24,.95,"#cf8fa0","#e3bdbb"],[7,.98,.28,.62,"#c9788f","#dca9ae"],[8,1.08,.3,.24,"#b95e79","#d08f9b"]]).forEach(([n,L,W,open,c],k)=>{const r=new T.Group();for(let i=0;i<n;i++){const h=new T.Group(),m=mesh(geo((black?"lotusDark":"lotusPetal")+k,()=>[[blade(L,W,{k:.8,bend:-.18,fold:.32,flat:.12,n:8}),c,{glow:black?.35:.08,grad:-.35}]]),solid());h.rotation.order="YXZ";h.rotation.y=(i+k*.5)*TAU/n;m.position.set(0,.14,.22);m.rotation.x=.25;h.add(m);r.add(h);m.userData.open=open}rings.push(r);NB.outline(r,.018);g.add(r)});
  /* k 0 shut like a bud, 1 open */
  g.userData.open=k=>{for(const r of rings)for(const h of r.children){const m=h.children[0];m.rotation.x=NB.lerp(-.12,PI/2-m.userData.open*.95+.1,k)}};g.userData.open(1);return g;
};
/* four wings of an old cicada, thin as glass; the root at the origin, tips to both sides. Spread along x, back to -z */
const WINGS=()=>{const g=new T.Group(),l=[];for(const s of[-1,1])for(const k of[0,1]){const w=new T.Group(),L=k?1.7:2.9,W=k?.4:.56,z=s*(PI/2-(k?-.3:.5));w.rotation.order="YXZ";const q=new T.Group();q.rotation.z=-z;
    q.add(mesh(geo("cicadaWing"+k,()=>[[blade(L,W,{n:16,k:1.25,flat:.03,fold:.02}),"#ffe7a6",{glow:.55,grad:-.2}]]),sheer(),false));
    q.add(mesh(geo("cicadaVein"+k,()=>{const v=[[new T.CylinderGeometry(.014,.045,L*.96,5),"#ffd25e",{p:[0,L*.47,.03],glow:1,grad:0}]];for(let i=0;i<5;i++)for(const e of[-1,1])v.push([new T.CylinderGeometry(.007,.017,W*(.7+.1*i),4),"#e9b13c",{p:[e*W*(.24+.045*i),L*(.2+.145*i)+W*.2,.03],r:[0,0,-e*.75],glow:.8,grad:0}]);v.push([new T.TorusGeometry(W*.26,.026,5,14),"#b06cf0",{p:[0,L*.74,.04],s:[1,1.4,1],glow:1.6,grad:0}]);return v}),solid(),false));
    w.add(q);g.add(w);l.push([w,s,k])}
  g.userData.l=l;return g};
const PETAL=()=>{const g=new T.Group();g.add(inked("bigPetal",()=>[[blade(1.5,.42,{k:.8,bend:-.2,fold:.34,flat:.12}),"#ffd9dc",{glow:.8,grad:-.2}],[blade(1.1,.18,{k:.8,bend:-.2,fold:.3,flat:.1}),"#fff6d8",{p:[0,.16,.04],glow:1.2,grad:0}]],.02));return g};
/* a sutra scroll wound once around the reader; the writing is only brush marks */
const SCROLL=()=>{
  const g=new T.Group(),R=1.55;
  g.add(mesh(geo("scrollBand",()=>[[new T.CylinderGeometry(R,R,.56,44,1,true,.35,TAU-.7),"#f4e3b8",{glow:.42,grad:.1}]]),clear(),false));
  g.add(mesh(geo("scrollInk",()=>{const l=[],q=NB.rng(11);for(const y of[.27,-.27])l.push([new T.TorusGeometry(R,.022,5,44,TAU-.7),"#c9963f",{r:[PI/2,0,.35-PI/2],p:[0,y,0],glow:.7}]);for(let i=0;i<30;i++){const a=.55+i*(TAU-1.1)/29;let y=.19;while(y>-.18){const s=.03+q()*.06;if(q()>.15)l.push([new T.BoxGeometry(.03+q()*.045,s,.012),"#4a2a1c",{p:[Math.sin(a)*(R+.008),y,Math.cos(a)*(R+.008)],r:[0,a,(q()-.5)*.5],grad:0}]);y-=s+.035}}
    for(const a of[.35,-.35])l.push([new T.CylinderGeometry(.06,.06,.82,8),"#7a2f2a",{p:[Math.sin(a)*R,0,Math.cos(a)*R]}]);return l}),solid(),false));return g;
};
/* the golden circlet: a band with two curled ends over the brow, radius 1 */
const CIRCLET=()=>{const g=new T.Group();g.add(inked("circlet",()=>[[new T.TorusGeometry(1,.13,8,34),"#eab23c",{r:[PI/2,0,0],glow:.7}],[new T.TorusGeometry(1.01,.035,5,34),"#fff0b8",{r:[PI/2,0,0],p:[0,.09,0],glow:1.4}],...[1,-1].map(s=>[new T.TorusGeometry(.2,.065,6,14,4.4),"#f0c04c",{p:[s*.24,.16,.98],r:[0,0,s>0?-1.2:PI-3.2+1.2],glow:1}]),[new T.SphereGeometry(.12,8,6),"#c8402c",{p:[0,.05,1.08],glow:.9}]],.02));return g};
const RINGS=()=>{const g=new T.Group();g.add(inked("nineRing",()=>[[new T.TorusGeometry(.52,.075,7,26),"#e8bf5a",{glow:.8}],...[-3,-2,-1,1,2,3].map(i=>[new T.TorusGeometry(.13,.03,5,12),"#fff0b8",{p:[Math.sin(i*.52)*.52,Math.cos(i*.52)*.52,0],r:[0,.6,0],glow:1.3}])],.018));return g};
const markUp=(h,t)=>C.status(t,"priest_mark",{src:h});
const marked=(x,z,r,skip)=>C.foesOf("hero").filter(e=>e!==skip&&C.has(e,"priest_mark")&&C.sees(e)&&Math.hypot(e.x-x,e.z-z)<=r);
/* healing that harms: every marked foe takes three times what his skills mend */
const BURN=3;
function mend(h,n,ab){
  C.heal(h,h,n,{ability:ab});fx.heal(h);
  for(const e of marked(h.x,h.z,11)){if(h.vars.onBurn)h.vars.onBurn(h,e);C.damage(h,e,n*BURN*h.mods.heal*(1+(h.vars.burnMore||0)),{school:hue(),ability:ab,kind:"echo"});fx.beam(h.x,1.25,h.z,e.x,1.2,e.z,{school:hue(),w:.13,dur:.28});fx.burst(e.x,1.3,e.z,{school:hue(),n:5,speed:3,size:.12})}
}
/* the chant fills the room near him, and finds whoever wears his mark further off */
const heard=(h,r)=>{const l=C.circle("hero",h.x,h.z,r).slice();for(const e of marked(h.x,h.z,12))if(!l.includes(e))l.push(e);return l};
/* a foe that raises its hand while it wears the circlet */
const BITE=45,SEAT=320,HUSH=300,AMEN=240,LIGHT=2500,BLACK=340,TRUTH=400,SONG=34,LASTNOTE=220,WAKE=90;
function tighten(h,t){
  const s=C.has(t,"priest_circlet");if(!s||s.next>NB.time||!t.alive)return;s.next=NB.time+.55;s.squeeze=1;
  C.damage(h,t,BITE,{school:hue(),ability:s.ab,kind:"echo"});if(!t.boss)t.mvx=t.mvz=0;fx.ring(t.x,t.z,t.r+.9,{school:hue(),dur:.25});fx.burst(t.x,(t.h||1.8)*.95,t.z,{school:hue(),n:9,speed:4,size:.13,up:4});sfx("woodfish",t.x,{pitch:1.5});sfx("ringstaff",t.x,{vol:.5,pitch:1.5});
}
function wearCirclet(h,t,ab){
  let s=C.has(t,"priest_circlet");const old=!!s;s=C.status(t,"priest_circlet",{src:h});if(!s)return;s.ab=ab;s.next=old?s.next:NB.time+.3;if(old)return;s.squeeze=0;
  const obj=CIRCLET(),r=Math.max(.42,t.r*.95);prop(obj,{dur:30,update(p,dt){if(!t.alive||t.gone||!C.has(t,"priest_circlet"))return false;s.squeeze=Math.max(0,s.squeeze-dt*3.2);const drop=1-NB.clamp(p.t*6,0,1);obj.position.set(t.x,(t.y||0)+(t.h||1.8)*.93+drop*2,t.z);obj.rotation.set(.12,t.face,0);obj.scale.setScalar(r*(1+drop*1.6-s.squeeze*.34))}});
}
/* ---- the two strings. Light blows send words and beads and mark the foe, heavy blows bring down the temple ---- */
const GOLD_="#e8bf5a";
const prBead=()=>{const g=new T.Group();g.add(inked("prBead",()=>[[new T.SphereGeometry(.24,12,9),"#8a4326",{glow:.35}],[new T.TorusGeometry(.245,.035,5,16),"#ffe08a",{r:[PI/2,0,0],glow:1.2}],[new T.ConeGeometry(.09,.42,6),"#d2402c",{p:[0,0,-.4],r:[-PI/2+PI,0,0],glow:.5}]],.02));return g};
/* a temple bell, radius 1 at the mouth */
const prBell=()=>{const g=new T.Group();g.add(inked("prBell",()=>[[lathe([[1.02,0],[1.06,.12],[.94,.3],[.86,.9],[.78,1.4],[.6,1.72],[.3,1.86],[0,1.9]],22),"#b88a3a",{glow:.28,grad:.35}],...[[.985,.2],[.875,.8],[.79,1.35]].map(([r,y])=>[new T.TorusGeometry(r,.035,5,26),"#ffe08a",{p:[0,y,0],r:[PI/2,0,0],glow:.8}]),[new T.TorusGeometry(.19,.06,6,14),"#8a5f22",{p:[0,2.02,0]}],...[0,1,2,3].flatMap(i=>[0,1,2].map(j=>[new T.SphereGeometry(.06,6,5),"#ffe08a",{p:[Math.sin(i*PI/2+.4+j*.28)*.84,1.08,Math.cos(i*PI/2+.4+j*.28)*.84],glow:.5}]))],.03));return g};
/* the wheel with eight spokes; it rolls towards +z */
const prWheel=()=>{const g=new T.Group();g.add(inked("prWheel",()=>[[new T.TorusGeometry(1.25,.15,8,34),"#e0ab3f",{r:[0,PI/2,0],glow:.55}],[new T.TorusGeometry(1.25,.05,5,34),"#fff0b8",{p:[.14,0,0],r:[0,PI/2,0],glow:1.3}],[new T.TorusGeometry(1.25,.05,5,34),"#fff0b8",{p:[-.14,0,0],r:[0,PI/2,0],glow:1.3}],[new T.CylinderGeometry(.3,.3,.42,14),"#c8402c",{r:[0,0,PI/2],glow:.3}],[new T.SphereGeometry(.2,10,8),"#fff0b8",{s:[1.4,1,1],glow:1}],...[0,1,2,3].map(i=>[new T.BoxGeometry(.13,2.4,.13),"#e8bf5a",{r:[i*PI/4,0,0],glow:.45}]),...[0,1,2,3,4,5,6,7].map(i=>[new T.SphereGeometry(.15,8,6),"#c8402c",{p:[0,Math.cos(i*PI/4)*1.47,Math.sin(i*PI/4)*1.47],glow:.4}])],.03));return g};
/* the alms bowl, radius 1, open to the sky */
const prBowl=()=>{const g=new T.Group();g.add(inked("prBowl",()=>[[lathe([[0,.02],[.45,0],[.8,.2],[1.02,.6],[1,.92],[.93,.92],[.94,.6],[.72,.28],[0,.2]],24),"#7a4a8c",{glow:.25,grad:.3}],[new T.TorusGeometry(.98,.07,6,30),GOLD_,{p:[0,.92,0],r:[PI/2,0,0],glow:.9}],[new T.TorusGeometry(.9,.04,5,28),GOLD_,{p:[0,.34,0],r:[PI/2,0,0],glow:.7}],[new T.CircleGeometry(.9,20),"#fff0b8",{p:[0,.7,0],r:[-PI/2,0,0],glow:1.3,grad:0}]],.028));return g};
/* a sutra as long as a road, unrolled along +z; the roller at its end */
const prRoad=()=>{const g=new T.Group(),b=new T.Group();b.add(mesh(geo("prRoad",()=>{const l=[[new T.BoxGeometry(2.7,.03,12),"#f4e3b8",{p:[0,0,6],glow:.4,grad:0}],...[-1,1].map(s=>[new T.BoxGeometry(.22,.04,12),"#b5452e",{p:[s*1.42,.005,6],glow:.3,grad:0}]),...[-1,1].map(s=>[new T.BoxGeometry(.05,.05,12),GOLD_,{p:[s*1.27,.01,6],glow:.8,grad:0}])],q=NB.rng(23);
    /* only brush marks, no letters */
    for(let c=-2;c<=2;c++){let z=.5;while(z<11.5){const d=.1+q()*.32;if(q()>.12)l.push([new T.BoxGeometry(.07+q()*.12,.02,d),"#3a2117",{p:[c*.48+(q()-.5)*.08,.028,z+d/2],r:[0,(q()-.5)*.4,0],grad:0}]);z+=d+.1}}return l}),solid(),false));
  const r=inked("prRoller",()=>[[new T.CylinderGeometry(.24,.24,2.7,12),"#ead7a4",{r:[0,0,PI/2],glow:.3}],[new T.CylinderGeometry(.09,.09,3.5,8),"#7a2f2a",{r:[0,0,PI/2]}],...[-1,1].map(s=>[new T.SphereGeometry(.17,8,6),GOLD_,{p:[s*1.8,0,0],glow:.6}])],.026);g.add(b,r);g.userData={b,r};return g};
/* the staff with the nine rings, head towards +z */
const prStaff=()=>{const g=new T.Group();g.add(inked("prStaff",()=>[[new T.CylinderGeometry(.06,.075,2.9,8),"#8a3326",{r:[PI/2,0,0],p:[0,0,-.4]}],[new T.TorusGeometry(.42,.06,7,22),GOLD_,{r:[0,PI/2,0],p:[0,0,1.4],glow:.8}],[new T.ConeGeometry(.12,.6,7),"#fff0b8",{r:[PI/2,0,0],p:[0,0,2],glow:1}],[new T.CylinderGeometry(.1,.1,.24,8),GOLD_,{r:[PI/2,0,0],p:[0,0,1],glow:.6}],[new T.ConeGeometry(.08,.35,6),GOLD_,{r:[-PI/2,0,0],p:[0,0,-1.95],glow:.5}],...[-1,0,1].flatMap(i=>[-1,1].map(s=>[new T.TorusGeometry(.13,.025,5,12),"#fff0b8",{p:[0,s*(.42-.1*Math.abs(i)),1.4+i*.22],r:[.5*i,0,0],glow:1.1}]))],.024));return g};
/* a tortoise with a stone book on its back */
const prStele=()=>{const g=new T.Group();g.add(inked("prStele",()=>{const q=NB.rng(31),l=[[new T.BoxGeometry(1.75,2.7,.42),"#a9a796",{p:[0,2.15,-.1],grad:.35}],[new T.CylinderGeometry(.875,.875,.46,20),"#96947f",{p:[0,3.5,-.1],r:[PI/2,0,0]}],[new T.TorusGeometry(.5,.06,6,20),GOLD_,{p:[0,3.55,.15],glow:.9}],[new T.SphereGeometry(1,14,9),"#7f8a72",{s:[1.25,.62,1.35],p:[0,.42,0]}],[new T.TorusGeometry(1.16,.1,6,24),"#66705c",{p:[0,.3,0],r:[PI/2,0,0],s:[1.05,1.12,1]}],[new T.SphereGeometry(.36,10,8),"#8d9880",{p:[0,.55,1.5],s:[.9,.85,1.15]}],...[-1,1].map(s=>[new T.SphereGeometry(.055,6,5),"#ffe08a",{p:[s*.2,.68,1.78],glow:1.2}]),...[-1,1].flatMap(s=>[-1,1].map(f=>[new T.SphereGeometry(.3,8,6),"#77826a",{p:[s*1.05,.16,f*.8],s:[1,.6,1.2]}]))];
    for(let c=-2;c<=2;c++)for(let i=0;i<8;i++)if(q()>.1)l.push([new T.BoxGeometry(.17,.1+.09*q(),.03),"#ffd76a",{p:[c*.31,3.15-i*.27,.12],r:[0,0,(q()-.5)*.35],glow:1,grad:0}]);return l},.034));return g};
/* a golden hand, palm down, fingers towards -z; about 5 wide. And what it leaves behind: five peaks and a paper seal */
const prHand=()=>{const g=new T.Group();g.add(inked("prHand",()=>{const l=[[new T.SphereGeometry(1,16,12),"#e8b94e",{s:[1.45,.52,1.4],p:[0,.5,0],glow:.35,grad:.3}],[new T.CylinderGeometry(.75,1,1.5,14),"#e2ae44",{p:[0,.75,1.7],r:[PI/2-.35,0,0],glow:.3}],[new T.TorusGeometry(.93,.13,8,24),"#c8402c",{p:[0,.98,2.05],r:[-.35,0,0],glow:.35}],...[[0,1.3,2.5,.85],[.85,1.05,2.4,.62],[-.85,1.05,2.4,.62],[.45,.7,2.5,.6],[-.45,.7,2.5,.6],[1.35,.95,2.75,.42],[-1.35,.95,2.75,.42],[0,1.05,3,.7]].map(([x,y,z,r])=>[new T.SphereGeometry(r,12,9),"#f2ead6",{p:[x,y,z],s:[1,.72,.8],grad:.35,glow:.15}]),[new T.TorusGeometry(.5,.07,6,22),"#fff0b8",{p:[0,1.02,0],r:[PI/2,0,0],glow:1.2}],[new T.TorusGeometry(.2,.06,6,16),"#fff0b8",{p:[0,1.03,0],r:[PI/2,0,0],glow:1.2}]];
    for(const[x,z,a,L,w]of[[-1.02,-.95,.2,1.45,.3],[-.36,-1.2,.06,1.75,.33],[.33,-1.2,-.05,1.65,.33],[.98,-.92,-.2,1.3,.29],[-1.45,.25,.95,1.2,.33]]){const s=-Math.sin(a),c=-Math.cos(a);l.push([new T.CylinderGeometry(w*.85,w,L,10),"#e8b94e",{p:[x+s*L*.45,.42,z+c*L*.45],r:[-PI/2+.05,0,0],glow:.35,grad:.2}]);const q=l[l.length-1];q[0].rotateZ(-a);q[2].r=[-PI/2+.05,0,0];l.push([new T.SphereGeometry(w*.86,10,8),"#f3cd72",{p:[x+s*L*.95,.42,z+c*L*.95],glow:.45}]);l.push([new T.TorusGeometry(w*.95,.03,5,14),"#fff0b8",{p:[x+s*L*.5,.42,z+c*L*.5],r:[0,a,0],glow:.8}])}return l},.036));return g};
const prPeaks=()=>{const g=new T.Group();g.add(inked("prPeaks",()=>{const l=[];[[-2,.1,2.1,.8],[-1.1,-1.3,2.9,.9],[0,-1.7,3.5,1],[1.1,-1.3,3,.9],[2,-.3,2.2,.8],[0,.2,1.8,1.5]].forEach(([x,z,H,w],i)=>{l.push([new T.ConeGeometry(w,H,6),i%2?"#7d8578":"#8c9080",{p:[x,H/2-.05,z],r:[0,i,0],grad:.5}]);l.push([new T.ConeGeometry(w*.42,H*.4,6),"#5f9a6c",{p:[x,H*.8,z],r:[0,i,0]}])});l.push([new T.BoxGeometry(.6,1.15,.05),"#ffe08a",{p:[0,1.15,1.32],r:[-.62,0,0],glow:.9,grad:0}],[new T.CylinderGeometry(.15,.15,.06,14),"#c8402c",{p:[0,1.42,1.2],r:[PI/2-.62,0,0],glow:.5}],...[0,1,2].map(i=>[new T.BoxGeometry(.34-.07*i,.06,.05),"#c8402c",{p:[.03*i,1.12-.16*i,1.36+.09*i],r:[-.62,0,.12*(i-1)],glow:.5}]));return l},.034));return g};
/* the white horse in his true shape: head and one link of the body, both towards +z */
const prDragon=n=>{const g=new T.Group(),l=[],H=new T.Group();
  H.add(inked("prDragonHead",()=>[[new T.SphereGeometry(.62,14,10),"#f3f5f2",{s:[.95,.85,1.15]}],[new T.BoxGeometry(.72,.34,1),"#e6ebe8",{p:[0,-.04,.85]}],[new T.BoxGeometry(.6,.16,.85),"#c8402c",{p:[0,-.3,.75],r:[.22,0,0]}],[new T.SphereGeometry(.17,8,6),"#dfe6e4",{p:[0,.2,1.28],s:[1.6,.8,1]}],...[-1,1].flatMap(s=>[[new T.ConeGeometry(.1,1.15,6),GOLD_,{p:[s*.32,.72,-.35],r:[-.85,0,-s*.2],glow:.5}],[new T.ConeGeometry(.06,.5,5),GOLD_,{p:[s*.42,.9,-.5],r:[-.1,0,-s*.7],glow:.5}],[new T.SphereGeometry(.11,8,6),"#ffd35c",{p:[s*.42,.26,.45],glow:1.6}],[new T.CylinderGeometry(.018,.035,1.5,5),GOLD_,{p:[s*.62,.02,.75],r:[-1.2,0,-s*.75],glow:.7}],[blade(.9,.3,{torn:.2,n:7}),"#6fc3b4",{p:[s*.5,.1,-.35],r:[-1.5,0,-s*.6],glow:.35}]])],.03));
  for(let i=0;i<n;i++){const q=new T.Group();q.add(inked(i===n-1?"prDragonTail":"prDragonLink",()=>i===n-1?[[blade(1.5,.5,{torn:.25,n:9}),"#6fc3b4",{r:[-PI/2,0,0],glow:.35}]]:[[new T.SphereGeometry(.55,12,9),"#eef2ef",{s:[1,.95,1.55],grad:.35}],[new T.SphereGeometry(.42,10,7),"#ead9a8",{p:[0,-.2,0],s:[1.05,.85,1.75],glow:.2}],...[-.3,.15].map(z=>[new T.ConeGeometry(.2,.7,5),"#6fc3b4",{p:[0,.62,z],r:[-.75,0,0],s:[.45,1,1.3],glow:.35}]),...[-1,1].map(s=>[new T.TorusGeometry(.5,.035,4,14,1.2),"#b9d4cf",{p:[0,.02,.1],r:[0,s>0?0:PI,-.6],glow:.1}])],.028));l.push(q);g.add(q)}
  g.add(H);g.userData={H,l};return g};
/* what the three disciples carry, points down, as long as a mast */
const prArms=[
  ["rake",()=>[[new T.CylinderGeometry(.1,.12,6,8),"#6e4226",{p:[0,4.4,0]}],[new T.BoxGeometry(2.6,.3,.34),"#8f959c",{p:[0,1.35,0]}],...[-4,-3,-2,-1,0,1,2,3,4].map(i=>[new T.ConeGeometry(.12,1.25,6),"#e9e2d0",{p:[i*.3,.62,.06],r:[PI,0,0],glow:.15}]),[new T.TorusGeometry(.16,.07,6,12),GOLD_,{p:[0,1.62,0],r:[PI/2,0,0],glow:.6}]]],
  ["spade",()=>[[new T.CylinderGeometry(.1,.1,6,8),"#3f5570",{p:[0,4.5,0]}],[new T.TorusGeometry(.95,.16,6,22,PI),"#dfe6ea",{p:[0,.95,0],r:[0,0,0],s:[1,1,.6],glow:.25}],...[-1,1].map(s=>[new T.ConeGeometry(.16,.7,6),"#f4f8fa",{p:[s*.93,.62,0],r:[PI,0,-s*.12],glow:.4}]),[new T.TorusGeometry(.17,.07,6,12),GOLD_,{p:[0,2.05,0],r:[PI/2,0,0],glow:.6}]]],
  ["rod",()=>[[new T.CylinderGeometry(.42,.42,7.4,14),"#2f2a33",{p:[0,3.9,0],grad:.2}],[new T.CylinderGeometry(.5,.5,1.15,14),"#f0b93c",{p:[0,.58,0],glow:.6}],[new T.CylinderGeometry(.5,.5,1.15,14),"#f0b93c",{p:[0,7.1,0],glow:.6}],...[1.4,1.7,6.2,6.5].map(y=>[new T.TorusGeometry(.45,.06,6,18),"#c8402c",{p:[0,y,0],r:[PI/2,0,0],glow:.4}])]]];
const prArm=i=>{const g=new T.Group();g.add(inked("prArm"+i,prArms[i][1],.036));return g};

/* a bead that flies: on() is called at the hit */
const prThrow=(h,ab,ang,dmg,o={},on)=>{const m=mouth(h,ang);const p=C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang,speed:23,r:.28,school:hue(),visual:"coin",dmg,knock:1.5,ability:ab,onHit(t,p){markUp(h,t);fx.burst(p.x,1.1,p.z,{school:hue(),n:6,speed:4,size:.12});sfx("beads",t.x,{vol:.6,pitch:1.2});on&&on(t,p)}},o)),b=prBead();return carry(p,b,(q,t)=>{q.rotation.set(0,p.ang,t*18);q.scale.setScalar(1.1)})};
const prFall=(at,obj,wind,o)=>prop(obj,{dur:wind+(o.stay||.4),update(p){if(!at.live())return false;const f=NB.clamp((p.t-wind+(o.fall||.2))/(o.fall||.2),0,1),out=p.dur-p.t<.2&&p.t>wind?1-(p.dur-p.t)/.2:0,up=o.lift?out*out*9:0,sq=p.t>wind?1-.16*Math.max(0,1-(p.t-wind)*9):1.06;obj.visible=f>0;obj.position.set(at.x,(o.y||0)+(o.from||9)*(1-f*f)+up,at.z);obj.rotation.set(0,o.ry||0,o.tilt?o.tilt*(1-f):0);const s=(o.s||1)*(o.lift?1:1-out*.98);obj.scale.set(s*(2-sq),s*sq,s*(2-sq));o.each&&o.each(p,f)}});

const PR={
  word(h,aim,ab){const m=mouth(h,aim.ang);sfx("woodfish",h.x);C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:20,r:.45,school:hue(),visual:"wave",dmg:18,pierce:1,knock:1.5,ability:ab,onHit(t){markUp(h,t);fx.burst(t.x,1.1,t.z,{school:hue(),n:6,speed:4,size:.12})}},flight(h,ab,aim)))},
  /* one bead, two bumps on two heads */
  hop(h,aim,ab){sfx("woodfish",h.x,{pitch:1.12});prThrow(h,ab,aim.ang,20,flight(h,ab,aim),(t,p)=>{const o=seen(t.x,t.z,6,[t]);if(o)prThrow(h,ab,NB.ang(t,o),15,{x:t.x,z:t.z,hits:[t],target:o,homing:12,range:9,arcY:1.1})})},
  beads(h,aim,ab){const f=flight(h,ab,aim),R=mgRest(h);for(let i=0;i<3;i++)C.after([0,.27,.53][i]*R,()=>{if(!h.alive||i&&h.dashT>0)return;prThrow(h,ab,aim.ang+(i-1)*.1,11,Object.assign({},f,{homing:f.target?6:0}));sfx("woodfish",h.x,{pitch:1.2+i*.12,vol:.8})})},
  loud(h,aim,ab){const m=mouth(h,aim.ang);sfx("ringstaff",h.x);sfx("sutra",h.x,{vol:.7});C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:18,r:1.25*area(h),school:hue(),visual:"wave",dmg:60,pierce:99,knock:7,ability:ab,onHit(t){markUp(h,t);fx.burst(t.x,1.1,t.z,{school:hue(),n:12,speed:6,size:.17});fx.ring(t.x,t.z,1.4,{school:hue(),dur:.28});lit(t.x,t.z,hue(),20)}},flight(h,ab,aim)));lit(m.x,m.z,hue(),16);fx.ring(h.x,h.z,1.4,{school:hue(),dur:.3});NB.render.shake(.07)},

  bellUp(h,aim,ab,c){const at=mgAim(h,aim,ab,c,12);prFall(at,prBell(),c.wind,{from:8,fall:.2,s:1.35,stay:.42,lift:true})},
  bell(h,aim,ab,c){const at=mgLand(h,aim,c,12),R=2.2*area(h);mgBlast(h,ab,at,R,105,{knock:4},.8,e=>markUp(h,e));fx.explode(at.x,at.z,R*.75,{school:hue(),dur:.4});fx.ring(at.x,at.z,R+.6,{school:hue(),dur:.4});sfx("bell",at.x,{vol:.9,pitch:1.15});sfx("slam",at.x,{vol:.5,pitch:1.3});lit(at.x,at.z,hue(),26);NB.render.shake(.24)},
  /* the thrown ring calls every marked foe by name */
  rings(h,aim,ab){
    const m=mouth(h,aim.ang),t0=aim.target||near(h,aim,15,6);sfx("ringstaff",h.x,{pitch:.8,vol:1.2});fx.ring(h.x,h.z,2,{school:hue(),dur:.35});lit(m.x,m.z,hue(),24);NB.render.shake(.12);
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:22,r:.5,range:22,homing:10,target:t0,school:hue(),visual:"orb",ability:ab,onHit(t,p){
      const x=t.x,z=t.z,o=marked(x,z,12,t);C.damage(h,t,110,{school:hue(),ability:ab,knock:5,kind:"shot",from:back(p)});markUp(h,t);
      if(o.length)C.after(.07,()=>o.forEach((e,i)=>{if(!e.alive)return;fx.beam(x,1.2,z,e.x,1.2,e.z,{school:hue(),w:.14,dur:.28});C.damage(h,e,30,{school:hue(),ability:ab,kind:"echo"});markUp(h,e);fx.ring(e.x,e.z,e.r+.6,{school:hue(),dur:.3});if(i<4)sfx("woodfish",e.x,{vol:.6,pitch:1.2+i*.08})}));
      fx.ring(x,z,2.4,{school:hue(),dur:.4});fx.burst(x,1.2,z,{school:hue(),n:18,speed:7,size:.18});lit(x,z,hue(),30);sfx("bellSmall",x,{pitch:.62,vol:.9});NB.render.shake(.24)}});
    const r=RINGS();r.scale.setScalar(1.35);carry(p,r,(o,t)=>o.rotation.set(0,p.ang+t*14,t*5));
  },
  /* the wheel turns, over everybody */
  wheel(h,aim,ab){
    const m=mouth(h,aim.ang,1),obj=prWheel();sfx("bossSlam",h.x,{vol:.4,pitch:1.4});sfx("ringstaff",h.x,{pitch:.7});fx.ring(h.x,h.z,2.4,{school:hue(),dur:.35});NB.render.shake(.25);let first=true;
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:15,r:1.25*area(h),range:15,pierce:99,school:hue(),visual:"wave",ability:ab,onTick(p,dt){snuff(p);p.dust=(p.dust||0)+dt;if(p.dust>.09){p.dust=0;fx.ground(p.x,p.z,1,{school:hue(),dur:1.4});fx.burst(p.x,.2,p.z,{school:hue(),n:4,speed:3,size:.16,up:4})}},
      onHit(t,p){markUp(h,t);const s=Math.sin(p.ang),c=Math.cos(p.ang),q=(t.x-p.x)*c-(t.z-p.z)*s<0?-1:1;C.damage(h,t,235,{school:hue(),ability:ab,knock:9,kind:"shot",from:{x:t.x-c*q-s*.5,z:t.z+s*q-c*.5}});fx.explode(t.x,t.z,1.5,{school:hue(),dur:.4});sfx("slam",t.x,{vol:.8});lit(t.x,t.z,hue(),26);NB.render.shake(first?.4:.2);first=false},onEnd(p){fx.explode(p.x,p.z,1.4,{school:hue(),dur:.4})}});
    carry(p,obj,(o,t)=>{o.position.y=1.65*area(h);o.rotation.set(0,p.ang,.08*Math.sin(t*9));o.children[0].rotation.x=t*11;o.scale.setScalar(1.12*Math.min(1,.4+t*8))});
  },
  /* short, but everybody marked hears it */
  prayer(h,aim,ab){
    const t=mgSpot(h,aim,13).t,l=marked(h.x,h.z,13);if(t&&!l.includes(t))l.unshift(t);sfx("sutra",h.x,{vol:.8,pitch:1.2});sfx("bellSmall",h.x,{pitch:1.1});fx.ring(h.x,h.z,1.8,{school:hue(),dur:.3,fill:true});
    l.forEach((e,i)=>C.after(Math.min(i,8)*.025,()=>{if(!e.alive)return;markUp(h,e);C.damage(h,e,52,{school:hue(),ability:ab,kind:"spell"});fx.column(e.x,e.z,{school:hue(),dur:.32,r:.45});fx.ring(e.x,e.z,e.r+.7,{school:hue(),dur:.25})}));
  },
  /* an empty bowl wants to be filled */
  bowl(h,aim,ab){
    const at=mgSpot(h,aim,12),R=5.2*area(h),T1=mgRest(h)*.32,obj=prBowl(),l=C.circle("hero",at.x,at.z,R);sfx("drain",at.x);sfx("gong",at.x,{vol:.6,pitch:1.3});fx.ring(at.x,at.z,R,{school:"spirit",dur:.35});
    prop(obj,{dur:.8,update(p){const s=1.25*ease(p.t*7)*Math.min(1,Math.max(.02,(p.dur-p.t)*6));obj.scale.setScalar(s);obj.position.set(at.x,.05,at.z);obj.rotation.y=p.t*7}});for(const e of l){mgPull(e,at.x,at.z,.95,1);fx.beam(e.x,1,e.z,at.x,.7,at.z,{school:"spirit",w:.12,dur:.25})}
    C.after(T1,()=>{if(!h.alive)return;for(const e of l){if(!e.alive)continue;markUp(h,e);C.damage(h,e,105,{school:"spirit",ability:ab,kind:"spell"});if(e.alive)C.status(e,"stun",{src:h,dur:.8})}fx.column(at.x,at.z,{school:"spirit",dur:.4,r:1});fx.explode(at.x,at.z,1.8,{school:"spirit",dur:.4});sfx("bellSmall",at.x,{pitch:.7});lit(at.x,at.z,"spirit",24);NB.render.shake(.22)});
  },
  /* nobody stands close to him who was not asked. Shots turn to petals */
  back(h,aim,ab){
    const R=5.4*area(h),l=C.circle("hero",h.x,h.z,R);sfx("ringstaff",h.x,{pitch:.65,vol:1.3});sfx("slam",h.x,{vol:.6,pitch:1.3});fx.ring(h.x,h.z,R,{school:hue(),dur:.35});fx.ring(h.x,h.z,R*.6,{school:hue(),dur:.25});fx.explode(h.x,h.z,2.2,{school:hue(),dur:.4});for(let i=0;i<4;i++)fx.slash(h.x,h.z,aim.ang+i*TAU/4,{school:hue(),len:R*.8,arc:1.7,heavy:true,dir:1});lit(h.x,h.z,hue(),28,.3,11);NB.render.shake(.34);
    for(const q of C.shots)if(real(q)&&Math.hypot(q.x-h.x,q.z-h.z)<R+.8)douse(q,"radiant");
    for(const e of l){markUp(h,e);const d=NB.dist(h,e);C.damage(h,e,140,{school:hue(),ability:ab,knock:NB.lerp(20,11,d/R)})}
    const t=aim.target;if(t&&t.alive&&!l.includes(t)){const m=mouth(h,aim.ang,R*.7);C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:26,r:1.1,range:10,pierce:99,hits:l.slice(),homing:4,target:t,school:hue(),visual:"wave",dmg:140,knock:12,ability:ab,onHit(e){markUp(h,e);fx.burst(e.x,1.1,e.z,{school:hue(),n:12,speed:7,size:.17})}})}
  },
  /* he reads it to all of them, line by line */
  road(h,aim,ab){
    const x=h.x,z=h.z,A=aim.ang,s=Math.sin(A),k=Math.cos(A),L=13,W=3.3*area(h),obj=prRoad();sfx("page",x,{vol:1.2});sfx("sutra",x,{pitch:.9});NB.render.shake(.22);
    prop(obj,{dur:.95,update(p){const q=Math.min(1,p.t/.2),out=Math.min(1,(p.dur-p.t)*5);obj.position.set(x+s*.6,.07,z+k*.6);obj.rotation.y=A;obj.userData.b.scale.set(W/3.3*Math.max(.02,out),1,Math.max(.02,q));obj.userData.r.position.set(0,.24,12*q+.1);obj.userData.r.scale.x=W/3.3*Math.max(.02,out);obj.userData.r.rotation.x=q*30}});
    for(const q of C.shots){const dx=q.x-x,dz=q.z-z,u=dx*s+dz*k;if(real(q)&&u>-1&&u<L&&Math.abs(dx*k-dz*s)<W/2+.6)douse(q,"radiant")}
    for(const e of C.line("hero",x,z,A,L,W)){const d=Math.max(0,(e.x-x)*s+(e.z-z)*k);C.after(d/L*.2,()=>{if(!e.alive)return;markUp(h,e);C.damage(h,e,205,{school:hue(),ability:ab,knock:6});fx.column(e.x,e.z,{school:hue(),dur:.35,r:.6});fx.ring(e.x,e.z,1.6,{school:hue(),dur:.3});sfx("stamp",e.x,{vol:.8,pitch:1.1})})}
    for(let i=0;i<6;i++)C.after(.03+i*.034,()=>{const d=1.6+i*2.1;fx.burst(x+s*d,.4,z+k*d,{school:hue(),n:8,speed:3,size:.16,up:7});if(i%2)lit(x+s*d,z+k*d,hue(),16)});
  },
  /* a monk should not throw his staff. It works, though */
  staff(h,aim,ab){
    const m=mouth(h,aim.ang,.9),obj=prStaff();sfx("ringstaff",h.x,{pitch:1.1,vol:1.2});sfx("bowHeavy",h.x,{vol:.8});fx.slash(h.x,h.z,aim.ang,{school:hue(),len:3,arc:1.4,heavy:true});fx.ring(h.x,h.z,2,{school:hue(),dur:.3});NB.render.shake(.2);
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:44,r:.6,range:19,homing:3,target:aim.target||null,school:hue(),visual:"bolt",ability:ab,onTick:snuff,onHit(t,p){const x=t.x,z=t.z;markUp(h,t);C.damage(h,t,325,{school:hue(),ability:ab,knock:12,kind:"shot",from:back(p)});for(const e of C.circle("hero",x,z,2.4*area(h)))if(e!==t){markUp(h,e);C.damage(h,e,195,{school:hue(),ability:ab,knock:7,from:{x,z}})}
      fx.explode(x,z,2.1,{school:hue(),dur:.5});fx.column(x,z,{school:hue(),dur:.45,r:.8});sfx("staff",x,{vol:1.1,pitch:.8});sfx("ringstaff",x,{pitch:.7});lit(x,z,hue(),34);NB.render.shake(.45);
      const q=prStaff(),a=p.ang;q.rotation.order="YXZ";prop(q,{dur:.75,update(o){const u=NB.clamp((o.t-.45)/.3,0,1),v=u*u;q.position.set(NB.lerp(x-Math.sin(a)*.6,h.x,v),1+Math.sin(u*PI)*2,NB.lerp(z-Math.cos(a)*.6,h.z,v));q.rotation.set(.62+Math.sin(o.t*40)*.06*Math.max(0,1-o.t*4)+u*14,a,0);q.scale.setScalar(1.25*(1-.6*v))}})}});
    obj.scale.setScalar(1.25);carry(p,obj,(o,t)=>{o.rotation.set(0,p.ang,0);o.children[0].rotation.z=t*16});
  },

  /* the lotus throws all its petals at one foe */
  petalUp(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,13),q=h.vars.seat&&h.vars.seat.until>NB.time?h.vars.seat:h,x0=q.x,z0=q.z;sfx("lotus",x0,{pitch:1.2});fx.ring(x0,z0,2.4,{school:"spirit",dur:.35});
    for(let i=0;i<8;i++){const o=PETAL(),a=i*TAU/8,X=x0+Math.sin(a)*2.6,Z=z0+Math.cos(a)*2.6,w=c.wind;o.rotation.order="YXZ";let px=x0,py=1,pz=z0;prop(o,{dur:w,update(p){if(!at.live())return false;const k=p.t/w,u=NB.clamp(k*2.2,0,1),v=NB.clamp((k-.45)/.55,0,1),e=v*v*v,out=u*(2-u),x=NB.lerp(NB.lerp(x0,X,out),at.x,e),z=NB.lerp(NB.lerp(z0,Z,out),at.z,e),y=NB.lerp(1+out*1.5,1,e),dx=x-px,dy=y-py,dz=z-pz;o.position.set(x,y,z);if(Math.hypot(dx,dz)>.004)o.rotation.set(PI/2-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0);px=x;py=y;pz=z;o.scale.setScalar(.95*Math.min(1,.2+k*3))}})}
  },
  petals(h,aim,ab,c){const at=mgLand(h,aim,c,13);mgBlast(h,ab,at,2.3*area(h),270*c.power,{knock:3},.8,e=>markUp(h,e));fx.explode(at.x,at.z,2,{school:hue(),dur:.45});fx.burst(at.x,1,at.z,{school:"spirit",n:22,speed:8,size:.22,up:5});sfx("bellSmall",at.x,{pitch:.8});sfx("stab",at.x,{vol:.7});lit(at.x,at.z,hue(),28);NB.render.shake(.32)},
  /* it opens under them and shuts */
  shutUp(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,13),obj=LOTUS(),R=3.3*area(h);sfx("lotus",at.x,{pitch:.8});fx.ring(at.x,at.z,R,{school:"spirit",dur:.4});
    prop(obj,{dur:c.wind+.55,update(p){if(!at.live())return false;const g=ease(p.t*5),k=NB.clamp((p.t-c.wind+.12)/.12,0,1),o=p.t>c.wind+.22?NB.clamp((p.t-c.wind-.22)*5,0,1.2):0;obj.userData.open(Math.max(1.12-1.2*k*k,o));obj.position.set(at.x,.05,at.z);obj.rotation.y=p.t*1.5;obj.scale.setScalar(2.35*g*(k>=1&&!o?.92+.08*Math.cos(p.t*60):1)*Math.min(1,Math.max(.02,(p.dur-p.t)*7)))}});
    C.after(Math.max(0,c.wind-.16),()=>{if(at.live()&&!c.done)for(const e of C.circle("hero",at.x,at.z,R+1))mgPull(e,at.x,at.z,.9,.7)});
  },
  shut(h,aim,ab,c){const at=mgLand(h,aim,c,13),R=3.4*area(h);mgBlast(h,ab,at,R,440*c.power,{knock:0,school:"spirit"},.85,e=>{markUp(h,e);C.status(e,"weaken",{src:h,dur:3})});fx.explode(at.x,at.z,R*.8,{school:"spirit",dur:.5});fx.column(at.x,at.z,{school:hue(),dur:.5,r:1.1});sfx("slam",at.x,{vol:.9,pitch:.9});sfx("munch",at.x,{pitch:.7});lit(at.x,at.z,"spirit",32);NB.render.shake(.5)},
  /* one more line of the tight chant, for all who wear the gold */
  verse(h,aim,ab,c){
    const t=mgSpot(h,aim,14).t,E=h.abs[3];if(t)for(const e of C.circle("hero",t.x,t.z,2.4))wearCirclet(h,e,E);const l=C.foesOf("hero").filter(e=>C.has(e,"priest_circlet")&&C.sees(e)&&NB.dist(h,e)<15);if(!l.length)return PR.loud(h,aim,ab);sfx("sutra",h.x,{pitch:1.1});[0,.07,.14].forEach((q,i)=>C.after(q,()=>sfx("woodfish",h.x,{pitch:1.2+i*.2})));
    for(const e of l){const o=CIRCLET();prop(o,{dur:.42,update(p){const k=NB.clamp(p.t/.16,0,1);o.position.set(e.x,(e.y||0)+(e.h||1.8)*.5,e.z);o.rotation.y=p.t*9;o.scale.setScalar(Math.max(.02,NB.lerp(2.9,e.r+.28,k*k)*Math.min(1,(p.dur-p.t)*9)))}});
      C.after(.16,()=>{if(!e.alive)return;const s=C.has(e,"priest_circlet");if(s)s.squeeze=1;C.interrupt(e);C.damage(h,e,265*c.power*(e===t?1:.85),{school:hue(),ability:ab});if(e.alive){markUp(h,e);C.status(e,"stun",{src:h,dur:.8})}fx.explode(e.x,e.z,1.5,{school:hue(),dur:.4});fx.ring(e.x,e.z,2.2,{school:hue(),dur:.3});lit(e.x,e.z,hue(),26);NB.render.shake(.3);sfx("ringstaff",e.x,{pitch:1.4})})}
  },
  /* five hoops from heel to head */
  hoopsUp(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,13),t=at.t,H=t?t.h||1.8:1.8,r=t?t.r+.45:1;for(let i=0;i<5;i++){const o=CIRCLET(),t0=c.wind*(.05+.15*i);prop(o,{dur:c.wind+.3,update(p){if(!at.live())return false;const f=NB.clamp((p.t-t0)/.12,0,1),q=p.t>c.wind-.05?NB.clamp((p.t-c.wind+.05)/.06,0,1):0,out=NB.clamp((p.dur-p.t)*7,.02,1);o.visible=p.t>t0;o.position.set(at.x,(t?t.y||0:0)+.12+H*.21*i+(1-f)*4,at.z);o.rotation.y=p.t*(i%2?6:-6);o.scale.setScalar(NB.lerp(r*1.75,r*.86,q)*out)}});C.after(t0+.12,()=>{if(at.live()&&!c.done)sfx("bellSmall",at.x,{pitch:.8+i*.13,vol:.7})})}
  },
  hoops(h,aim,ab,c){const at=mgLand(h,aim,c,13),R=2.5*area(h);if(at.t)wearCirclet(h,at.t,h.abs[3]);mgBlast(h,ab,at,R,450*c.power,{knock:6},.6,e=>markUp(h,e));fx.explode(at.x,at.z,R*.8,{school:hue(),dur:.5});fx.column(at.x,at.z,{school:hue(),dur:.5,r:.9});sfx("chain",at.x);sfx("ringstaff",at.x,{pitch:.6,vol:1.3});lit(at.x,at.z,hue(),34);NB.render.shake(.5);if(at.t)C.status(at.t,"stun",{src:h,dur:.8})},
  /* the scroll round his shoulders flies open to the walls */
  ripple(h,aim,ab,c){
    const x=h.x,z=h.z,t=aim.target,R=NB.clamp((t?NB.dist(h,t)+t.r:6)+1,6.5,12.5),obj=SCROLL();sfx("page",x,{vol:1.2});sfx("sutra",x,{pitch:1.05});fx.ring(x,z,R,{school:hue(),dur:.4});fx.ring(x,z,R*.6,{school:"spirit",dur:.3});NB.render.shake(.3);
    prop(obj,{dur:.55,update(p){const k=NB.clamp(p.t/.24,0,1),e=k*(2-k),s=NB.lerp(1,R/1.55,e);obj.position.set(x,1+.2*e,z);obj.rotation.set(.03,p.t*4,0);obj.scale.set(s,NB.lerp(1.1,2.3,e)*Math.min(1,Math.max(.02,(p.dur-p.t)*5)),s)}});
    calm(x,z,R,"radiant");for(const e of C.circle("hero",x,z,R))C.after(Math.min(.2,NB.dist(h,e)/R*.18),()=>{if(!e.alive)return;markUp(h,e);C.damage(h,e,260*c.power,{school:hue(),ability:ab,knock:7,from:{x,z}});fx.slash(e.x,e.z,NB.ang({x,z},e),{school:hue(),len:1.8,arc:2,heavy:true});fx.burst(e.x,1.1,e.z,{school:hue(),n:12,speed:6,size:.16});sfx("stamp",e.x,{vol:.6,pitch:1.2})});
    C.after(.2,()=>{if(h.alive)mend(h,6,ab)});
  },
  /* the last page, in stone. It stands for a while and stops what flies */
  steleUp(h,aim,ab,c){const at=mgAim(h,aim,ab,c,13),q=prStele();C.after(Math.max(0,c.wind-.24),()=>{if(at.live())sfx("gust",at.x,{pitch:.7})});prFall(at,q,c.wind,{from:11,fall:.24,s:1.12,stay:3,each(p){if(p.t>c.wind){const x=at.x,z=at.z;calm(x,z,1.7,"radiant")}}})},
  stele(h,aim,ab,c){const at=mgLand(h,aim,c,13),R=3*area(h);mgBlast(h,ab,at,R,445*c.power,{knock:10,school:hue()},.7,e=>{markUp(h,e);C.status(e,"stun",{src:h,dur:.6})});at.live=()=>true;fx.explode(at.x,at.z,R*.85,{school:"steel",dur:.5});fx.explode(at.x,at.z,1.8,{school:hue(),dur:.5});fx.ground(at.x,at.z,R,{school:"steel",dur:3.5});sfx("bossSlam",at.x,{vol:.8,pitch:1.2});sfx("bell",at.x,{vol:.6,pitch:.7});lit(at.x,at.z,hue(),34);NB.render.shake(.6)},

  /* ART. The old joke of the west: whoever jumps furthest still sits in his hand. It comes down and turns to stone */
  handUp(h,aim,ab,c){
    const at=mgAim(h,aim,ab,c,12),W=c.wind,R=4.6*area(h),o=prHand();sfx("gong",at.x,{pitch:.7});sfx("sutra",h.x,{pitch:.8,vol:1.2});fx.ring(at.x,at.z,R,{school:hue(),dur:W+.05});fx.column(at.x,at.z,{school:hue(),dur:W,r:1.6});for(const e of C.circle("hero",at.x,at.z,R)){C.interrupt(e);C.status(e,"root",{src:h,dur:W})}
    prop(o,{dur:W+.16,update(p){if(!at.live())return false;const f=NB.clamp(p.t/W,0,1),e=f*f*f,s=1.5*Math.min(1,.3+p.t*4);o.position.set(at.x,.1+9.5*(1-e),at.z+.4);o.rotation.set(-.35*(1-e),Math.sin(p.t*3)*.05,0);o.scale.set(s,s*(p.t>W?.8:1),s)}});
  },
  hand(h,aim,ab,c){
    const at=mgLand(h,aim,c,12),R=4.6*area(h);for(const e of C.circle("hero",at.x,at.z,R)){markUp(h,e);C.damage(h,e,1000,{school:hue(),ability:ab,knock:8,from:at});C.status(e,"stun",{src:h,dur:1.2})}calm(at.x,at.z,R,"radiant");
    fx.explode(at.x,at.z,R*.9,{school:hue(),dur:.7});fx.explode(at.x,at.z,R*.6,{school:"steel",dur:.6});fx.ring(at.x,at.z,R+1.4,{school:hue(),dur:.5});fx.ground(at.x,at.z,R,{school:"steel",dur:4});lit(at.x,at.z,hue(),40,.45,15,3);sfx("bossSlam",at.x,{vol:1.1});sfx("bell",at.x,{pitch:.6});NB.render.shake(.85);
    C.after(.1,()=>{const q=prPeaks();prop(q,{dur:1,update(p){const s=1.2*ease(p.t*7)*Math.min(1,Math.max(.02,(p.dur-p.t)*4));q.position.set(at.x,-.1,at.z);q.scale.set(1.2,Math.max(.02,s),1.2)}})});
  },
  /* ART. Nobody asks a horse what it was before */
  dragon(h,aim,ab){
    const at=mgSpot(h,aim,13),A=NB.ang(h,at),D=Math.max(3,Math.hypot(at.x-h.x,at.z-h.z)),s=Math.sin(A),k=Math.cos(A),x0=h.x,z0=h.z,V=(D+4)/.46,n=13,o=prDragon(n),hit=[],P=(q,v)=>{const u=q-D,w=Math.sin(u*.62)*NB.clamp(Math.abs(u)*.5,0,1.7);v.x=x0+s*q+k*w;v.z=z0+k*q-s*w;v.y=1.15+Math.min(u>0?14:4.6,(u>0?.11:.075)*u*u);return v},a={x:0,y:0,z:0},b={x:0,y:0,z:0};
    const put=(m,q,sc)=>{P(q,a);P(q+.3,b);m.position.set(a.x,a.y,a.z);m.rotation.set(-Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z)),Math.atan2(b.x-a.x,b.z-a.z),0,"YXZ");m.scale.setScalar(sc);m.visible=q>-4.4};let e=0;
    sfx("bossRoar",h.x,{vol:.6,pitch:1.6});sfx("water",h.x);fx.ring(h.x,h.z,3,{school:"spirit",dur:.4});NB.render.shake(.3);
    prop(o,{dur:1.15,update(p,dt){const q=-4+V*p.t,g=1.35*Math.min(1,Math.max(.02,(p.dur-p.t)*9));put(o.userData.H,q,g*1.12);o.userData.l.forEach((m,i)=>put(m,q-.62-i*.66,g*(i<2?.92+.06*i:1.02-.055*(i-2))));P(q,a);e+=dt;if(e>.05){e=0;fx.burst(a.x,a.y,a.z,{school:i2(p.t)?"rime":"spirit",n:6,speed:4,size:.2,up:2})}
      if(!h.alive)return;calm(a.x,a.z,2.4,"spirit");for(const f of C.circle("hero",a.x,a.z,2.5*area(h))){if(hit.includes(f))continue;hit.push(f);markUp(h,f);C.damage(h,f,880,{school:"spirit",ability:ab,knock:13,from:{x:f.x-s,z:f.z-k}});if(f.alive)C.lift(f,2.2,.65);fx.explode(f.x,f.z,2.2,{school:"rime",dur:.5});fx.explode(f.x,f.z,1.5,{school:"spirit",dur:.5});lit(f.x,f.z,"spirit",34,.35,11);sfx("splash",f.x);sfx("slam",f.x);NB.render.shake(.8)}}});
  },
  /* ART. He calls for help, and for once all three come running */
  help(h,aim,ab){
    const at=mgSpot(h,aim,12),A=NB.ang(h,at),c=Math.cos(A),s=Math.sin(A);sfx("sutra",h.x,{pitch:1.4});sfx("page",h.x);fx.ring(at.x,at.z,4.2,{school:hue(),dur:.7});if(at.t)C.status(at.t,"root",{src:h,dur:.7});
    [[0,-1.7,.24,2.4,75,.3,"steel","rake"],[1,1.7,.4,2.4,75,-.3,"rime","moon"],[2,0,.64,4*Math.sqrt(area(h)),920,0,"ember","staffGrow"]].forEach(([i,off,t1,R,dmg,tilt,school,snd])=>{
      const o=prArm(i),x=at.x+c*off,z=at.z-s*off,big=i===2;prop(o,{dur:1.15,update(p){const f=NB.clamp((p.t-t1+.2)/.2,0,1),up=NB.clamp((p.t-1)/.15,0,1);o.visible=f>0;o.position.set(x,12*(1-f*f)-.15+up*up*12,z);o.rotation.set(big?0:-.25,big?p.t*3:0,tilt+(f>=1?Math.sin(p.t*45)*.05*Math.max(0,1-(p.t-t1)*5):0));o.scale.setScalar(big?1.25:.95)}});
      C.after(Math.max(0,t1-.2),()=>sfx(snd,x,{vol:.9}));C.after(t1,()=>{if(!h.alive)return;for(const e of C.circle("hero",big?at.x:x,big?at.z:z,R)){if(big)markUp(h,e);C.damage(h,e,dmg,{school:big?hue():"steel",ability:ab,kind:big?"hit":"second",knock:big?12:1,from:at});if(big&&e.alive)C.lift(e,1.8,.55)}
        fx.explode(x,z,big?3.6:1.7,{school,dur:big?.65:.4});fx.ground(x,z,big?4:1.8,{school:"steel",dur:3});sfx(big?"bossSlam":"slam",x,{vol:big?1.1:.8,pitch:big?1:1.2});lit(x,z,school,big?40:20,.35,big?14:8);NB.render.shake(big?.85:.3);if(big){fx.explode(x,z,2.4,{school:hue(),dur:.5});fx.ring(x,z,5,{school:hue(),dur:.45});calm(x,z,R,"radiant")}})});
  }
};
const i2=t=>Math.floor(t*20)%2;
NB.forms.priest={
  moves:{
    L:{name:"One Word",desc:`A word for ${N(18)}. Marks the foe.`,w:1,wind:.12,lock:.44,chain:.31,move:.72,anim:"attack1",use:PR.word},
    LL:{name:"Bouncing Bead",desc:`A bead for ${N(20)} that hops to a second foe.`,w:1,wind:.13,lock:.44,chain:.31,move:.72,anim:"attack2",use:PR.hop},
    LLL:{name:"Three Beads",desc:`Three quick beads for ${N(11)} each.`,w:1,wind:.12,lock:.5,chain:.37,move:.68,anim:"flurry",use:PR.beads},
    LLLL:{name:"Say It Loud",desc:`A wide wave for ${N(60)} to all in its way.`,w:2,wind:.22,lock:.62,chain:.46,move:.6,anim:"attack3",use:PR.loud},
    H:{name:"Falling Bell",desc:`A bell of light falls on the foe: ${N(105)}.`,w:3,wind:.34,lock:.9,chain:.72,move:.3,anim:"heavy1",start:PR.bellUp,use:PR.bell},
    HH:{name:"Nine Rings",desc:`Throws a ring for ${N(110)}. Every marked foe takes ${N(30)}.`,w:3,wind:.32,lock:.94,chain:.78,move:.3,anim:"throw",use:PR.rings},
    HHH:{name:"The Great Wheel",desc:`Rolls through the hall: ${N(235)} to all in its way.`,w:4,wind:.42,lock:1.25,chain:1.05,move:.15,anim:"heavy2",use:PR.wheel},
    LH:{name:"Kindly Step Back",desc:`${N(140)} all around. Throws foes back, shots turn to dust.`,w:3,wind:.28,lock:.82,chain:.64,move:.3,anim:"stomp",use:PR.back},
    LLH:{name:"The Long Scroll",desc:`A scroll rolls out down the hall: ${N(205)} to all on it.`,w:3,wind:.36,lock:1.02,chain:.86,move:.2,anim:"palm",use:PR.road},
    LLLH:{name:"He Throws the Staff",desc:`${N(325)} to one foe, however far. It comes back.`,w:4,wind:.42,lock:1.25,chain:1.08,move:.15,anim:"thrust",use:PR.staff},
    HL:{name:"Short Prayer",desc:`${N(52)} to the foe and to every marked one.`,w:2,wind:.16,lock:.52,chain:.36,move:.6,anim:"release",use:PR.prayer},
    HHL:{name:"The Empty Bowl",desc:`Pulls foes together for ${N(105)} and holds them.`,w:2,wind:.17,lock:.68,chain:.5,move:.5,anim:"draw",school:"spirit",use:PR.bowl}
  },
  fuse:{
    "2L":{name:"All Its Petals",desc:`The lotus throws its petals at one foe: ${N(270)}.`,w:4,wind:.38,lock:.82,chain:.64,move:.5,anim:"release",start:PR.petalUp,use:PR.petals},
    "2H":{name:"The Lotus Shuts",desc:`A lotus opens under them and shuts: ${N(440)}.`,w:4,wind:.44,lock:1.12,chain:.94,move:.2,anim:"draw",school:"spirit",start:PR.shutUp,use:PR.shut},
    "3L":{name:"One More Verse",desc:`A circlet for all near the foe, then ${N(265)} to each who wears one.`,w:4,wind:.18,lock:.76,chain:.58,move:.5,anim:"palm",use:PR.verse},
    "3H":{name:"Five Tight Hoops",desc:`Hoops from heel to head, then one squeeze: ${N(450)}.`,w:4,wind:.48,lock:1.16,chain:.98,move:.15,anim:"heavy3",start:PR.hoopsUp,use:PR.hoops},
    "4L":{name:"The Scroll Flies Open",desc:`${N(260)} all around him. Heals ${N(6)}, stops shots.`,w:4,wind:.2,lock:.8,chain:.62,move:.5,anim:"burstout",use:PR.ripple},
    "4H":{name:"Last Page in Stone",desc:`A stone book falls: ${N(445)}. It stands there and stops shots.`,w:4,wind:.48,lock:1.16,chain:.98,move:.15,anim:"heavy1",start:PR.steleUp,use:PR.stele}
  },
  arts:{
    HH2H:{name:"Five Finger Mountain",desc:`A golden hand comes down and turns to stone: ${N(1000)}.`,w:5,wind:.72,lock:1.4,chain:1.25,move:.1,anim:"heavy3",start:PR.handUp,use:PR.hand},
    LL4LH:{name:"The Horse Was a Dragon",desc:`The white horse shows what he is: ${N(880)}.`,w:5,wind:.2,lock:1.15,chain:1,move:.1,anim:"burstout",school:"spirit",use:PR.dragon},
    LH3H:{name:"Help, Disciples!",desc:`A rake, a spade and a very heavy rod: ${N(920)}.`,w:5,wind:.2,lock:1.3,chain:1.15,move:.1,anim:"release",use:PR.help}
  }
};
/* ---- the other face ---- */
const BONES=()=>NB.kit&&NB.kit.heroes&&NB.kit.heroes.DEF.priest;let RIM=null;
const dress=(h,on)=>{const d=BONES();if(d){if(!RIM)RIM=[d.rimCol,d.rim];d.rimCol=on?"#c98bff":RIM[0];d.rim=on?1.25:RIM[1]}if(h&&h.model&&h.model.root){const v=h.vars;if(!v.skin){v.skin=[];h.model.root.traverse(o=>{const u=o.isMesh&&o.material&&o.material.userData&&o.material.userData.u;if(u&&u.tint&&!v.skin.includes(u))v.skin.push(u)})}for(const u of v.skin)on?u.tint.value.setRGB(.17,.1,.42):u.tint.value.setRGB(1,1,1)}};
const repaint=(h,s)=>{for(const k in h.formAbs||{}){const a=h.formAbs[k];if(a.school==="radiant"||a.school==="hollow")a.school=s}};
function wake(h){
  const v=h.vars,x=h.x,z=h.z,R=4.6*area(h);const D=v.darkMax||DARK;v.dark=D;h.res=h.resMax;h.inv=Math.max(h.inv,.5);C.status(h,"priest_cicada",{src:h,dur:D});repaint(h,"hollow");for(const s of[2,3,4])h.abs[s].cdT=0;if(!h.cast&&h.lock<=0)h.model.play("burstout",{dur:.6});dress(h,true);NB.emit("transform",{h,on:true,name:"The Golden Cicada"});
  sfx("gong",x,{pitch:.6});sfx("sutra",x,{pitch:.6,vol:1.2});sfx("gust",x,{pitch:.7});fx.column(x,z,{school:"hollow",dur:.7,r:1.4});fx.explode(x,z,R*.75,{school:"hollow",dur:.55});fx.ring(x,z,R,{school:"radiant",dur:.5});fx.burst(x,1.3,z,{school:"hollow",n:30,speed:9,size:.24,up:5});lit(x,z,"hollow",34,.5,12,2.2);NB.hitstop(.08);NB.render.shake(.4);v.halo=fx.aura(h,{school:"hollow",dur:D,r:1});
  for(const e of C.circle("hero",x,z,R)){markUp(h,e);C.damage(h,e,WAKE,{school:"hollow",ability:null,kind:"second",knock:9});C.status(e,"priest_pain",{src:h})}
  const o=WINGS();prop(o,{dur:D+1,update(p,dt){const on=v.dark>0&&h.alive;p.k=NB.clamp((p.k||0)+(on?dt*3.5:-dt*4),0,1);if(!on&&p.k<=0)return false;const q=ease(p.k),beat=h.dashT>0||p.t<.5?1:0;o.position.set(h.x,1.32+(h.y||0),h.z);o.rotation.set(.16,h.face,0,"YXZ");for(const[w,s,k]of o.userData.l){w.position.set(s*.1,k?-.18:0,-.26);w.rotation.y=s*(.75+.1*k+.09*Math.sin(p.t*3+k)+(beat?.3*Math.sin(p.t*60+k):0));w.rotation.z=s*.06*Math.sin(p.t*3+k*1.3);w.scale.setScalar(Math.max(.02,q*(.94+.06*k)))}}});
}
const rest=h=>{const v=h.vars;if(!(v.dark>0)&&!v.halo)return;v.dark=0;h.res=0;repaint(h,"radiant");dress(h,false);if(v.halo){v.halo.end&&v.halo.end();v.halo=null}if(C.has(h,"priest_cicada"))C.cleanse(h,"priest_cicada");NB.emit("transform",{h,on:false})};
NB.on("state",s=>{if(s==="title")dress(null,false)});
/* the Cicada's hits stay with the foe. And what he does is violet, whatever the ability was painted with */
NB.on("preDamage",e=>{if(e.src===NB.hero&&e.src&&e.src.cls==="priest"&&e.src.vars.dark>0&&(e.school==="radiant"||e.school==="spirit"))e.school="hollow"});
NB.on("damage",e=>{const h=NB.hero;if(h&&h.cls==="priest"&&h.vars.dark>0&&e.src===h&&STRIKE[e.kind]&&e.tgt.alive&&e.tgt.team==="foe")C.status(e.tgt,"priest_pain",{src:h})});
NB.on("ability",e=>{const h=NB.hero;if(h&&h.cls==="priest"&&e.a.slot>1&&e.a.slot<5)C.gain(6)});
/* the other skills */
function blackLotus(h,aim,ab){
  const q=mgSpot(h,aim,11),R=4.2*area(h),obj=LOTUS(true),sure=sureFor(h,ab,1),l=C.circle("hero",q.x,q.z,R);sfx("lotus",q.x,{pitch:.6});sfx("drain",q.x);fx.ring(q.x,q.z,R,{school:"hollow",dur:.35});fx.ground(q.x,q.z,R,{school:"hollow",dur:2});for(const e of l){C.interrupt(e);mgPull(e,q.x,q.z,.92,.8)}
  prop(obj,{dur:.95,update(p){const k=NB.clamp((p.t-.26)/.12,0,1),o=NB.clamp((p.t-.5)*4,0,1.2);obj.userData.open(p.t<.45?1.15-1.25*k*k:o);obj.position.set(q.x,.05,q.z);obj.rotation.y=-p.t*2.4;obj.scale.setScalar(2.5*ease(p.t*6)*Math.min(1,Math.max(.02,(p.dur-p.t)*6)))}});
  C.after(.38,()=>{if(!h.alive)return;for(const e of new Set(l.concat(C.circle("hero",q.x,q.z,R*.75)))){if(!e.alive)continue;markUp(h,e);C.damage(h,e,BLACK,{school:"hollow",ability:ab,from:q,forceCrit:sure})}fx.explode(q.x,q.z,R*.75,{school:"hollow",dur:.5});fx.column(q.x,q.z,{school:"hollow",dur:.4,r:1});lit(q.x,q.z,"hollow",32,.3);sfx("munch",q.x,{pitch:.6});sfx("slam",q.x,{vol:.8,pitch:.9});NB.render.shake(.36)});
}
function truth(h,aim,ab){
  const t=near(h,aim,14,6),sure=isTrue(h,ab);if(!t){ab.cdT=Math.min(ab.cdT,.5);return}const x=t.x,z=t.z;h.face=NB.ang(h,t);C.interrupt(t);sfx("sutra",h.x,{pitch:.55,vol:1.3});sfx("woodfish",h.x,{pitch:.6});fx.beam(h.x,1.75,h.z,x,(t.h||1.8)*.85,z,{school:"hollow",w:.55,dur:.3});fx.beam(h.x,1.75,h.z,x,(t.h||1.8)*.85,z,{school:"radiant",w:.16,dur:.36});fx.burst(h.x,1.8,h.z,{school:"hollow",n:12,speed:4,size:.18});
  C.damage(h,t,TRUTH,{school:"hollow",ability:ab,knock:8,forceCrit:sure});if(t.alive){markUp(h,t);C.status(t,"silence",{src:h,dur:2.5});C.status(t,"stun",{src:h,dur:.7})}fx.explode(x,z,2.1,{school:"hollow",dur:.5});fx.ring(x,z,2.6,{school:"radiant",dur:.3});fx.burst(x,1.7,z,{school:"hollow",n:26,speed:9,size:.24,up:4});lit(x,z,"hollow",36,.3);sfx("gong",x,{pitch:.8});sfx("slam",x,{pitch:1.1});NB.hitstop(.07);NB.render.shake(.45);
}
function song(h,ab,n){
  const last=n===5,R=(last?7:6.5)*area(h),l=heard(h,R);fx.ring(h.x,h.z,R,{school:"hollow",dur:.45});sfx("gust",h.x,{pitch:1.5+.1*n,vol:.6});sfx("drain",h.x,{vol:.6,pitch:.9+.06*n});lit(h.x,h.z,"hollow",22,.4,9);
  for(const e of l){C.damage(h,e,last?LASTNOTE:SONG,{school:"hollow",ability:ab,kind:last?"hit":"second",knock:last?7:0});fx.beam(e.x,1.1,e.z,h.x,1.4,h.z,{school:"hollow",w:last?.26:.13,dur:.34});if(last)fx.explode(e.x,e.z,1.6,{school:"hollow",dur:.4});else fx.ring(e.x,e.z,1.1,{school:"hollow",dur:.25})}
  if(l.length)C.after(.18,()=>{if(h.alive){C.heal(h,h,8,{ability:ab});fx.heal(h)}});if(last){fx.explode(h.x,h.z,2.8,{school:"hollow",dur:.45});sfx("bell",h.x,{pitch:.7});NB.render.shake(.35)}
}
/* a skill with two faces: name, sign and text follow the one he wears */
const twoFaced=(a,b)=>{const o=Object.assign({faces:[a,b]},a);for(const k of["name","icon","desc","school"])Object.defineProperty(o,k,{get(){return isDark()?b[k]:a[k]},enumerable:true,configurable:true});return o};
NB.classes.priest={id:"priest",name:"Priest",trade:"Pilgrim",heroName:"Tang Sanzang",title:"Pilgrim to the Western Heaven",role:"Long range. Heals and harms. Turns into the Golden Cicada",difficulty:1,color:"#e8a878",hp:285,speed:6,
  blurb:"Demons agree that one bite of him makes you live forever. None has lived long enough to check. He forgives them all, out loud, which is what does the damage.",
  resource:{name:"Memory",get color(){return isDark()?"#b06cf0":"#f2c9a0"},max:100,start:30,regen:0,desc:"Hits and skills fill it. When it is full, you become the Golden Cicada."},
  glow:(h,s)=>h.vars.dark>0?s>1&&s<5&&!C.ready(h,h.abs[s]):s===4&&h.hp<h.maxHp*.5&&!C.ready(h,h.abs[s]),
  dash:{name:"The White Horse",desc:"Foes where you stood deal 25% less damage for 3 seconds.",dist:4.5,time:.2,cd:1.1,onDash(h){
    const s=isDark()?"hollow":"spirit";sfx("gust",h.x,{vol:.5,pitch:1.3});fx.trail(h,{school:s,dur:.35});fx.ring(h.x,h.z,2.2,{school:s,dur:.4,fill:true});fx.burst(h.x,.5,h.z,{school:s,n:12,speed:4,size:.24});
    for(const e of C.circle("hero",h.x,h.z,2.2*area(h)))C.status(e,"weaken",{src:h,dur:3});
  }},
  passive:{name:"Ten Lives Ago",icon:{glyph:"wing",school:"hollow"},desc:`Your hits mark foes. Healing from skills hurts them, three times as much.\nWith full Memory you are the Golden Cicada for ${DARK} seconds.`},
  init(h){const v=h.vars;v.seat=null;v.dark=0;v.halo=null;dress(null,false)},
  update(h,dt){
    phrase(h);const v=h.vars;
    if(v.dark>0){v.dark-=dt;if(v.dark<=0)rest(h);else{h.res=v.dark/(v.darkMax||DARK)*h.resMax;for(const u of v.skin||[])u.tint.value.setRGB(.17,.1,.42)}}else if(h.res>=h.resMax-.01&&!v.stay&&C.foesOf("hero").length)wake(h);
    /* the circlet notices a blow the moment it is raised */
    for(const q of C.teles)if(q.team==="foe"&&!q.seen81){q.seen81=true;if(q.src)tighten(h,q.src)}
    for(const p of C.shots)if(p.team==="foe"&&!p.seen81){p.seen81=true;if(p.src)tighten(h,p.src)}
  },
  abilities:[
   basic({id:"priest_lesson",name:"Morning Lesson",icon:{glyph:"beads",school:hue()},school:hue(),range:12,gain:1.7,
    desc:`Light attack. Words and beads for ${N(18)}, every fourth blow ${N(60)}.\nEvery hit marks the foe.`,use(h,aim,ab){PR.word(h,aim,ab)}},[.24,.38]),
   {id:"priest_temple",name:"Temple Treasures",icon:{glyph:"staff",school:hue()},school:hue(),range:13,gain:3.5,cd:0,lock:.9,wind:.34,anim:"heavy1",
    desc:`Heavy attack. A falling bell for ${N(105)}, a great wheel for ${N(235)}.\nSome blows also hit every marked foe.`,use(h,aim,ab){PR.bell(h,aim,ab,{})}},
   twoFaced({id:"priest_seat",name:"Lotus Seat",icon:{glyph:"lotus",school:"spirit"},school:"spirit",range:9,cd:12,lock:.32,wind:.12,anim:"throw",
    desc:`A lotus opens for ${N(SEAT)}. Stand in it to heal ${N(7)} a second.\nThe Cicada's lotus is black and pulls foes in.`,
    use(h,aim,ab){
      if(isDark())return blackLotus(h,aim,ab);C.shield(h,15);
      const q=mgSpot(h,aim,9),R=3.2*area(h),obj=LOTUS();h.vars.seat={x:q.x,z:q.z,until:NB.time+7};obj.position.set(q.x,0,q.z);sfx("lotus",q.x);fx.ring(q.x,q.z,R,{school:"spirit",dur:.5});lit(q.x,q.z,"spirit",26,.35,9);
      const p=prop(obj,{dur:7,update(p){obj.scale.setScalar(1.35*Math.min(1,(p.dur-p.t)*4));obj.userData.open(ease(p.t*2)*Math.min(1,(p.dur-p.t)*2)+Math.sin(p.t*3)*.03);obj.rotation.y=p.t*.25;obj.position.y=Math.sin(p.t*1.8)*.05+.05}});const sure=isTrue(h,ab);
      C.after(.15,()=>{if(!h.alive)return;fx.explode(q.x,q.z,R*.8,{school:"spirit",dur:.4});NB.render.shake(.2);for(const e of C.circle("hero",q.x,q.z,R)){markUp(h,e);C.damage(h,e,SEAT,{school:"spirit",ability:ab,knock:2,from:q,forceCrit:sure})}});
      C.zone({src:h,x:q.x,z:q.z,r:R,dur:7,every:1,school:"spirit",visual:"light",tk:.65,onTick(l){for(const e of l){C.damage(h,e,24,{school:"spirit",ability:ab,kind:"dot"});C.status(e,"weaken",{src:h,dur:1.6});markUp(h,e)}if(h.alive&&Math.hypot(h.x-q.x,h.z-q.z)<R)mend(h,7,ab)},onEnd(){dropProp(p)}});
    }},{name:"The Black Lotus",icon:{glyph:"lotus",school:"hollow"},school:"hollow",desc:`Pulls foes in, then shuts for ${N(BLACK)}.\nLeaves lasting pain.`}),
   twoFaced({id:"priest_circlet",name:"The Tight Circlet",icon:{glyph:"crown",school:hue()},school:hue(),range:12,cd:8,lock:.32,wind:.08,anim:"spin",interrupt:true,
    desc:`Hits nearby and all marked foes for ${N(HUSH)}, interrupts them.\nThe Cicada tells one foe the truth, for ${N(TRUTH)}.`,
    use(h,aim,ab){
      if(isDark())return truth(h,aim,ab);
      const R=5*area(h);let stopped=0;fx.ring(h.x,h.z,R,{school:hue(),dur:.45,fill:true});sfx("sutra",h.x);sfx("ringstaff",h.x,{pitch:.7});lit(h.x,h.z,hue(),34,.35,11);NB.render.shake(.22);
      for(const e of heard(h,R)){const far=NB.dist(h,e)>R+e.r;if(C.interrupt(e))stopped++;C.status(e,"silence",{src:h,dur:2.5});markUp(h,e);wearCirclet(h,e,ab);C.damage(h,e,HUSH,{school:hue(),ability:ab,knock:far?2:7});if(far){fx.explode(e.x,e.z,1.5,{school:hue(),dur:.4});fx.column(e.x,e.z,{school:hue(),dur:.35,r:.5})}}
      if(stopped){C.gain(6);NB.hitstop(.07);sfx("woodfish",h.x,{pitch:1.7})}
    }},{name:"What He Really Thinks",icon:{glyph:"eye",school:"hollow"},school:"hollow",desc:`One foe hears it in full: ${N(TRUTH)}. Interrupts it.\nLeaves lasting pain.`}),
   twoFaced({id:"priest_sutra",name:"Heart Sutra",icon:{glyph:"sutra",school:hue()},school:hue(),range:11,cd:13,channel:{dur:2.6,tick:.5,move:.5},anim:"chant",keepFace:true,
    desc:`Chant: heals ${N(48)} and burns marked foes. The last word hits for ${N(AMEN)}.\nThe Cicada drains foes instead.`,
    use(h){sfx("sutra",h.x);const obj=SCROLL(),c=h.cast;prop(obj,{dur:3.4,update(p){const on=h.cast&&h.cast===c;if(!on)p.out=(p.out||0)+NB.dt*5;const k=ease(p.t*4)*Math.max(.01,1-(p.out||0));if(p.out>=1)return false;obj.position.set(h.x,1.05+Math.sin(p.t*2.4)*.08,h.z);obj.rotation.set(.1,p.t*2.1,0);obj.scale.set(k,Math.min(1,k),k)}})},
    tick(h,aim,ab,n){if(isDark())return song(h,ab,n);const last=n===5,R=(last?5.6:5)*area(h);for(const e of heard(h,R)){markUp(h,e);C.damage(h,e,last?AMEN:28,{school:hue(),ability:ab,kind:last?"hit":"second",knock:last?8:0});if(last){fx.explode(e.x,e.z,1.6,{school:hue(),dur:.4});fx.column(e.x,e.z,{school:hue(),dur:.4,r:.6})}else fx.ring(e.x,e.z,1.1,{school:hue(),dur:.25})}if(last){fx.explode(h.x,h.z,2.6,{school:hue(),dur:.45});sfx("bell",h.x,{pitch:1.1});NB.render.shake(.35)}fx.ring(h.x,h.z,R,{school:hue(),dur:.5});C.after(.22,()=>{if(h.alive)mend(h,8,ab)});lit(h.x,h.z,hue(),22,.4,9);sfx("woodfish",h.x,{pitch:.85+n*.09});if(n===4)sfx("ringstaff",h.x);}},{name:"The Cicada's Song",icon:{glyph:"wing",school:"hollow"},school:"hollow",desc:`Drains all foes near you 5 times for ${N(SONG)}, then ${N(LASTNOTE)}.\nHeals you for ${N(48)}.`}),
   {id:"priest_lotus",name:"Lotus Light of Guanyin",icon:{glyph:"lotus",school:hue()},school:hue(),range:11,ult:true,lock:.45,anim:"release",
    desc:`Gain ${N(50)} shield while petals of light fall on foes for ${N(30)} each.\nThen the lotus opens: ${N(LIGHT)} damage and a stun.`,
    use(h,aim,ab){
      C.shield(h,50);sfx("lotus",h.x,{pitch:.7,vol:1.3});fx.column(h.x,h.z,{school:hue(),dur:.8,r:1.2});fx.aura(h,{school:hue(),dur:4,r:1.2});NB.render.shake(.3);let turn=0;const END=.25+8*.4+.15;
      const bud=LOTUS();prop(bud,{dur:END+.7,update(p){const o=p.t<END?.3+.25*p.t/END:NB.lerp(.55,1.32,ease((p.t-END)*5));bud.userData.open(o);bud.position.set(h.x,.02,h.z);bud.rotation.y=p.t*.5;bud.userData.heart.scale.y=.3;bud.scale.setScalar((p.t<END?1.75+.35*p.t/END:2.1+1.3*ease((p.t-END)*5))*ease(p.t*3)*Math.min(1,Math.max(.02,(p.dur-p.t)*3.5)))}});
      const fall=(x,z,then)=>{const obj=PETAL(),y0=NB.rand(TAU);let hit=false;prop(obj,{dur:.8,update(p){const f=Math.min(1,p.t/.34);obj.rotation.set(Math.PI*.95+Math.sin(p.t*16)*.12*(1-f),y0+p.t*4*(1-f),0);obj.position.set(x+Math.sin(y0)*(1-f)*1.6,1.5+6.5*(1-f*f),z+Math.cos(y0)*(1-f)*1.6);obj.scale.setScalar(1.25*(p.t>.55?Math.max(.02,(.8-p.t)*4):1));if(f>=1&&!hit){hit=true;then()}}})};
      for(let i=0;i<8;i++)C.after(.25+i*.4,()=>{
        if(!h.alive)return;let l=marked(h.x,h.z,12);if(!l.length)l=C.circle("hero",h.x,h.z,12);const t=l.length?l[turn++%l.length]:null,a=NB.rand(TAU),x=t?t.x:h.x+Math.sin(a)*4,z=t?t.z:h.z+Math.cos(a)*4;
        fall(x,z,()=>{for(const e of C.circle("hero",x,z,2*area(h))){C.damage(h,e,30,{school:hue(),ability:ab,kind:"second",knock:2,from:{x,z}});markUp(h,e)}if(h.alive)mend(h,4,ab);fx.ring(x,z,2.2,{school:hue(),dur:.35});fx.burst(x,.8,z,{school:hue(),n:14,speed:6,size:.16});fx.column(x,z,{school:hue(),dur:.3,r:.4});lit(x,z,hue(),15);sfx("bellSmall",x,{pitch:.7+i*.08});sfx("woodfish",x,{pitch:.8+i*.06})});
      });
      C.after(END,()=>{if(!h.alive)return;const x=h.x,z=h.z,R=10*area(h);for(const e of C.circle("hero",x,z,R)){C.damage(h,e,LIGHT,{school:hue(),ability:ab,knock:6});C.status(e,"stun",{src:h,dur:1.5});markUp(h,e)}fx.explode(x,z,R*.34,{school:hue(),dur:.5});fx.ring(x,z,R,{school:hue(),dur:.6});fx.ring(x,z,R*.7,{school:"spirit",dur:.5});lit(x,z,hue(),15,.45,15,3.4);sfx("lotus",x,{vol:1.5});sfx("ringstaff",x,{pitch:.6,vol:1.3});sfx("slam",x,{vol:.8,pitch:1.2});NB.hitstop(.12);NB.render.shake(.85)});
    }}
  ]};
FRESH.priest=h=>{const v=h.vars;v.seat=null;if(v.dark>0){rest(h);h.res=h.resMax*.5}if(!v.warm){v.warm=true;for(const f of[prBead,prBell,prWheel,prBowl,prRoad,prStaff,prStele,prHand,prPeaks,()=>prDragon(2),()=>prArm(0),()=>prArm(1),()=>prArm(2),LOTUS,()=>LOTUS(true),WINGS,PETAL,SCROLL,CIRCLET,RINGS])f()}};
/* for the build file */
(NB.kit=NB.kit||{}).pr={isDark,hue,markUp,marked,mend,heard,wearCirclet,blackLotus,truth,song,DARK,BURN,SEAT,WINGS,prRoad};
/* ================================================================== */
/* ERLANG SHEN and Xiaotian. Distance, a hound that does what he is told, and steady shooting: three light hits from afar open the third eye,
   and the next heavy blow is a critical one. When somebody comes too close, he leaps away. */
/* ================================================================== */
const FAR=6.5,AIM=3;
NB.defStatus("hunter_wade",{name:"Slowed",glyph:"wave",school:"rime",dur:.9,mods:{speed:.6}});
NB.defStatus("hunter_open",{name:"Third Eye Open",desc:"Arrows go through foes. Every heavy attack is critical.",glyph:"eye",school:"radiant",dur:5,harmful:false});
/* celestial net, radius 1: silver cords, gold weights at the rim */
const NET=()=>{
  const g=new T.Group();
  g.add(mesh(geo("skyNet",()=>{const l=[],hub=.34,seg=8,P=(q,a)=>[Math.sin(a)*q,hub*(1-q*q),Math.cos(a)*q],rod=(a,b,c,w,gl)=>{const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));l.push([new T.CylinderGeometry(w,w,L,4),c,{p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r:[e.x,e.y,e.z],glow:gl,grad:0}])};
    for(let i=0;i<seg;i++){const a=i*TAU/seg,b=a+TAU/seg;for(let q=0;q<4;q++)rod(P(q/4,a),P((q+1)/4,a),"#dfe9f5",.014,.9);for(const q of[.33,.62,.9])rod(P(q,a),P(q,b),"#c2d4ea",.012,.8);const e=P(1,a);l.push([new T.SphereGeometry(.075,8,6),"#e8bf5a",{p:e,glow:.9}])}l.push([new T.TorusGeometry(.13,.035,6,14),"#e8bf5a",{p:[0,hub,0],r:[PI/2,0,0],glow:1}]);return l}),solid(),false));return g;
};
/* a hawk, beak towards +z, wings as separate meshes so they can beat */
const HAWK=()=>{
  const g=new T.Group(),F=(L,W)=>blade(L,W,{n:6,k:.6,fold:.1,flat:.12});
  g.add(mesh(geo("hawk",()=>[[new T.SphereGeometry(.27,10,8),"#4a586e",{s:[.85,.75,1.75]}],[new T.SphereGeometry(.2,9,7),"#e4dccb",{p:[0,-.07,.12],s:[.8,.6,1.5]}],[new T.SphereGeometry(.165,9,7),"#39465a",{p:[0,.12,.5]}],[new T.ConeGeometry(.055,.19,6),"#e0a03a",{p:[0,.08,.7],r:[1.95,0,0],glow:.3}],...[1,-1].map(s=>[new T.SphereGeometry(.03,6,5),"#ffcf5a",{p:[s*.11,.17,.6],glow:1.4}]),...[-2,-1,0,1,2].map(i=>[F(.75,.09),i%2?"#8d9bb0":"#39465a",{p:[i*.05,.02,-.36],r:[-PI/2,0,PI+i*.17]}])]),solid()));
  const w=()=>geo("hawkWing",()=>[[F(1.05,.24),"#4a586e",{p:[0,.03,.08],r:[-PI/2,0,-PI/2+.12]}],[F(.8,.2),"#c98f3e",{p:[.05,.06,.12],r:[-PI/2,0,-PI/2+.1]}],...[0,1,2,3,4,5].map(i=>[F(.95-.05*i,.085),i%2?"#8d9bb0":"#39465a",{p:[.82-.13*i,.02,.02-.03*i],r:[-PI/2,0,-PI/2-.1-i*.24]}])]);
  const a=mesh(w(),solid()),b=mesh((()=>{if(geos.hawkWingB)return geos.hawkWingB;const q=w().clone(),P=q.attributes.position,N=q.attributes.normal;for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i))}for(const A of Object.values(q.attributes))for(let i=0;i<A.count;i+=3)for(let j=0;j<A.itemSize;j++){const x=A.array[(i+1)*A.itemSize+j];A.array[(i+1)*A.itemSize+j]=A.array[(i+2)*A.itemSize+j];A.array[(i+2)*A.itemSize+j]=x}q.userData.shared=true;return geos.hawkWingB=q})(),solid());
  a.position.x=.08;b.position.x=-.08;g.add(a,b);NB.outline(g);g.userData.wings=[a,b];return g;
};
/* the third eye as a sign in the air: k 0 shut, 1 open */
const EYE=()=>{
  const g=new T.Group(),ball=new T.Group();
  ball.add(mesh(geo("eyeBall",()=>[[new T.SphereGeometry(.5,18,12),"#dbe6f2",{s:[1,.52,.16],glow:.12,grad:.25}],[new T.CylinderGeometry(.24,.24,.05,22),"#7a4a16",{p:[0,0,.072],r:[PI/2,0,0],grad:0}],[new T.CylinderGeometry(.21,.21,.05,22),"#eda32c",{p:[0,0,.08],r:[PI/2,0,0],glow:.75,grad:0}],...[0,1,2,3,4,5,6,7].map(i=>[new T.BoxGeometry(.018,.09,.02),"#ffd878",{p:[Math.sin(i*TAU/8)*.145,Math.cos(i*TAU/8)*.145,.105],r:[0,0,-i*TAU/8],glow:.8,grad:0}]),[new T.SphereGeometry(.1,12,9),"#0f1626",{p:[0,0,.1],s:[.62,1.25,.35],grad:0}],[new T.SphereGeometry(.032,6,5),"#ffffff",{p:[-.07,.08,.13],glow:1.4,grad:0}]]),solid(),false));
  g.add(ball);g.add(mesh(geo("eyeLids",()=>{const l=[];for(const s of[1,-1])l.push([new T.TorusGeometry(.62,.045,6,20,1.75),"#5b78a8",{p:[0,-s*.3,.04],r:[0,0,s>0?PI/2-.875:-PI/2-.875],glow:.35,grad:0}]);for(let i=0;i<5;i++){const a=(i-2)*.34;l.push([new T.ConeGeometry(.03,.26,5),"#e8bf5a",{p:[Math.sin(a)*.74,-.3+Math.cos(a)*.74+.13,.03],r:[0,0,-a],glow:.7,grad:0}])}return l}),solid(),false));
  g.userData.open=k=>ball.scale.set(1,Math.max(.03,k),1);g.rotation.x=LEAN;return g;
};
function skipShot(h,t,ab,dmg){ // his arrows skip over the river to another foe
  const n=seen(t.x,t.z,7,[t]);if(!n)return;
  fx.burst(t.x,.4,t.z,{school:"rime",n:8,speed:5,size:.12,up:3});
  C.shoot({src:h,x:t.x,z:t.z,ang:NB.ang(t,n),speed:24,r:.3,range:10,homing:12,target:n,hits:[t],school:"steel",visual:"arrow",dmg:dmg*.6,ability:ab,onHit(e){sfx("arrowHit",e.x,{vol:.5,pitch:1.3});h.vars.prey=h.vars.prey&&h.vars.prey.alive?h.vars.prey:e}});
}
const eyeOpen=h=>!!C.has(h,"hunter_open"),aimed=h=>h.vars.aim>=AIM||eyeOpen(h);
/* the sign over his head, as long as the aim holds */
function showEye(h){
  const v=h.vars;if(v.eye&&!v.eye.gone)return;sfx("eye",h.x);fx.ring(h.x,h.z,1.9,{school:"radiant",dur:.35});lit(h.x,h.z,"radiant",22,.3,7,2.6);v.gaze=.25;
  const obj=EYE();v.eye=prop(obj,{dur:999,update(p,dt){const on=h.alive&&aimed(h);p.k=NB.damp(p.k??0,on?1:0,on?12:16,dt);if(!on&&p.k<.06)return false;obj.position.set(h.x,(h.y||0)+2.75+Math.sin(p.t*3)*.05,h.z);obj.scale.setScalar(.85*Math.min(1,.4+p.k));obj.userData.open(p.k*(p.t%2.1>1.98?.15:1))}});
}
const openEye=(h,sec)=>{C.status(h,"hunter_open",{src:h,dur:sec});showEye(h)};
/* Aim: light hits, one for a blow, half of one when the foe is close; and what the hound does on his word */
const aimUp=(h,n)=>{const v=h.vars;if(v.aim>=AIM)return;v.aim=Math.min(AIM,v.aim+n);if(v.aim>=AIM)showEye(h)};
const steady=(h,t)=>{const v=h.vars;if(NB.time-v.aimT<.15&&NB.time>=v.aimT)return;v.aimT=NB.time;aimUp(h,NB.dist(h,t)>5?1:.5)};
const see=(h,t)=>{const v=h.vars;if(NB.time-v.seeT<.4&&NB.time>=v.seeT)return;v.seeT=NB.time;fx.ring(t.x,t.z,t.r+.5,{school:"radiant",dur:.35});aimUp(h,1)};
/* a heavy blow takes the aim with it, from the moment it is drawn. Called off by a leap, the aim comes back */
NB.on("form",e=>{const h=e.h;if(!h||h.cls!=="hunter"||e.a.slot!==1||e.kind==="art")return;const v=h.vars;v.sure=null;if(!aimed(h))return;v.sure=e.ab;v.sureT=NB.time+e.wind+1.4;v.aim=0;fx.ring(h.x,h.z,1.6,{school:"radiant",dur:.3});fx.burst(h.x,2.6,h.z,{school:"radiant",n:12,speed:4,size:.15})});
const isSure=(h,ab)=>h.vars.sure===ab&&NB.time<h.vars.sureT;
function houndIn(h,k=1){
  const v=h.vars,p=C.free(h.x-1.1,h.z+.7,.35),hp=Math.round(h.maxHp*.5);
  const b=C.minion({name:"Xiaotian",type:"burr",x:p.x,z:p.z,face:h.face,model:NB.models.pet("burr"),hp:Math.max(1,Math.round(hp*k)),maxHp:hp,r:.38,h:1.1,mass:.8,speed:8.6,ai:houndAi,onDeath(){v.burr=null;v.burrT=10;sfx("hound",b.x,{pitch:1.5,vol:.6});NB.emit("warn","Your hound is hurt. Back in 10 seconds")}});
  b.atk=0;b.bites=0;b.calm=9;v.burr=b;v.burrT=0;fx.burst(p.x,.5,p.z,{school:"steel",n:10,speed:4,size:.15});return b;
}
/* jump at a foe; land() is called on arrival */
const leapAt=(b,t,land,dur,up)=>{const d=NB.dist(b,t);b.leap={t,x:b.x,z:b.z,k:0,up:up||1.5,dur:dur||NB.clamp(d/19,.16,.55),land};b.ghost=b.flying=true;b.model.play("leap",{dur:b.leap.dur+.1})};
function houndAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h||!h.alive)return;e.atk-=dt;e.calm+=dt;
  if(e.big>0||e.tall>0||e.grow>1.01){e.big-=dt;e.tall-=dt;const k=Math.max(e.big>0?e.bigK||3:1,e.tall>0?e.tallK||2.1:1);e.grow=NB.damp(e.grow||1,k,k>1?15:9,dt);if(e.grow<=1.01)e.grow=1;e.model.root.scale.setScalar(e.grow)}
  if(e.leap){
    const L=e.leap,t=L.t;L.k=Math.min(1,L.k+dt/L.dur);if(t.alive){L.tx=t.x;L.tz=t.z}const a=NB.ang(e,{x:L.tx??e.x,z:L.tz??e.z}),gap=t.r+.3,tx=(L.tx??e.x)-Math.sin(a)*gap,tz=(L.tz??e.z)-Math.cos(a)*gap;
    e.face=a;e.x=NB.lerp(L.x,tx,L.k);e.z=NB.lerp(L.z,tz,L.k);e.y=Math.sin(L.k*PI)*L.up;if(L.k>=1){e.leap=null;e.y=0;e.ghost=e.flying=false;L.land(t)}return;
  }
  if(e.calm>3&&e.hp<e.maxHp)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.08*dt);
  if(e.hp<e.maxHp*.3)e.sore=true;else if(e.hp>e.maxHp*.6)e.sore=false;
  const d=NB.dist(e,h);if(d>16){const p=C.free(h.x-1,h.z+.8,.4);e.x=p.x;e.z=p.z;return}
  let t=h.vars.prey;if(!t||!t.alive||t.gone||!C.sees(t)||NB.dist(t,h)>15)t=seen(h.x,h.z,9);
  if(t&&!e.sore){
    e.face=NB.turn(e.face,NB.ang(e,t),14*dt);const q=NB.dist(e,t)-t.r-e.r;
    if(q>3.2&&e.atk<=0){e.atk=.5;leapAt(e,t,()=>{});return}
    if(q>.35)C.moveTo(e,t.x,t.z);
    else if(e.atk<=0){
      e.atk=1.1/C.mod(e,"haste");e.model.play("attack1",{dur:.34});
      C.after(.13,()=>{if(!e.alive||!t.alive)return;const third=++e.bites%4===0;C.damage(e,t,third?20:12,{school:"steel"});fx.slash(t.x,t.z,e.face,{school:"steel",len:third?1.3:.9,arc:1.5,heavy:third});sfx("bite",t.x,{vol:third?.7:.4,pitch:third?.9:1.15});NB.emit("houndBite",{b:e,t,big:third})});
    }
  }else{const a=h.face+2.4,x=h.x+Math.sin(a)*1.5,z=h.z+Math.cos(a)*1.5,q=Math.hypot(x-e.x,z-e.z);if(q>.7)e.face=NB.turn(e.face,NB.ang(e,{x,z}),12*dt),C.moveTo(e,x,z,q>3?1:.75);else e.face=NB.turn(e.face,h.face,5*dt)}
}
/*FORMS>*/
/* ---- his light and heavy blows: 12 strings, 6 answers to a skill, 3 hidden arts ---- */
const HU={L:16,LL:16,LLL:14,LLLL:58,H:100,HH:108,HHH:225,LH:140,LLH:205,LLLH:270,HL:55,HHL:105,"2L":205,"2H":340,"3L":200,"3H":350,"4L":205,"4H":350,A1:900,A2:850,A3:950};
/* the foe that is meant and the place where he stands; now() follows him until the blow lands */
const huGoal=(h,aim,c,range)=>{const t=c.target&&c.target.alive&&!c.target.gone?c.target:near(h,aim,range,3),w=t||aim.clamp(Math.min(range,8)),q={x:w.x,z:w.z,t};q.now=()=>{if(q.t&&q.t.alive&&!q.t.gone){q.x=q.t.x;q.z=q.t.z}return q};return c.goal=q};
/* asked in start(): is this blow still on its way, or was it called off by a dash */
const huOn=h=>{const id=(h.formId||0)+1;return()=>h.alive&&h.formId===id};
/* a blow of his own hand. Heavy ones are critical when they were aimed */
const huHit=(h,t,dmg,ab,o)=>{if(!t||!t.alive)return 0;const s=isSure(h,ab);h.vars.prey=t;return C.damage(h,t,dmg,Object.assign({school:ab.school||"steel",ability:ab},o,s?{forceCrit:true}:null))};
const huBlast=(h,ab,x,z,R,dmg,o={},each)=>{const l=C.circle("hero",x,z,R*area(h));for(const e of l){huHit(h,e,dmg,ab,Object.assign({knock:5,from:{x,z}},o));if(each&&e.alive)each(e)}return l};
/* heavy blows take the shots of foes with them; give: they fly back to the one who sent them */
const huClear=(h,ab,inside,give)=>{let n=0;for(let i=C.shots.length-1;i>=0;i--){const p=C.shots[i];if(!p||p.team!=="foe"||p.ghost||!(p.dmg>0)||!inside(p))continue;n++;const s=p.src;p.onTick=p.onEnd=null;
  if(!give){fx.burst(p.x,p.y||1.1,p.z,{school:p.school,n:6,speed:4,size:.12});p.dmg=0;p.onHit=null;p.trav=p.range;continue}
  p.team="hero";p.src=h;p.returned=true;p.hits=[];p.trav=0;p.range=22;p.pierce=0;p.dmg=C.BAT.dmg[ab.slot===1?1:0];p.speed=C.BAT.speed;p.homing=9;p.target=s&&s.alive?s:null;p.ang=p.target?NB.ang(p,s):h.face;p.ability=ab;p.crit=0;p.knock=5;p.onHit=t=>{if(t.alive&&!t.boss)C.status(t,"stun",{dur:.8,src:h})};
  C.charge(C.BAT.charge);NB.emit("deflect",{h,p,to:p.target,heavy:ab.slot===1,x:p.x,z:p.z})}return n};
const huBy=(x,z,r)=>p=>Math.hypot(p.x-x,p.z-z)<r;
/* one arrow of his bow */
const huArrow=(h,aim,ab,dmg,o,hit)=>{const m=mouth(h,aim.ang);return C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:30,r:.3,school:"steel",visual:"arrow",dmg,pierce:eyeOpen(h)?2:0,knock:1.5,ability:ab,onTick(p){if(p.trav>FAR&&!p.far){p.far=true;p.dmg*=1.3}},
  onHit(t,p){h.vars.prey=t;if(ab.slot===0)steady(h,t);sfx("arrowHit",t.x,{vol:p.far?.8:.55,pitch:p.far?.9:1.1});fx.burst(p.x,1.1,p.z,{school:eyeOpen(h)?"radiant":"steel",n:p.far?9:5,speed:5,size:.12});if(C.has(t,"hunter_wade"))skipShot(h,t,ab,p.dmg);if(hit)hit(t,p)}},flight(h,ab,aim),o))};
const huLoose=(h,aim,pitch,vol=.8)=>{const m=mouth(h,aim.ang);sfx("bowGold",h.x,{vol,pitch:pitch*NB.rand(.96,1.05)});return m};

/* things he calls in. All points lie at the origin: the tip of the arrow, the foot of the blade */
const huShaft=()=>inked("huShaft",()=>[[new T.CylinderGeometry(.035,.035,2,7),"#c9913a",{p:[0,0,-1.35],r:[PI/2,0,0],glow:.2}],[new T.ConeGeometry(.15,.55,4),"#f3ead2",{p:[0,0,-.27],r:[PI/2,0,0],glow:.45}],[new T.TorusGeometry(.07,.03,6,12),"#e8bf5a",{p:[0,0,-.58],glow:.6}],...[0,1,2].map(i=>[new T.BoxGeometry(.018,.24,.62),i?"#6f86a8":"#b8402e",{p:[Math.sin(i*TAU/3)*.13,Math.cos(i*TAU/3)*.13,-2.1],r:[.12*Math.cos(i*TAU/3),0,-i*TAU/3]}])],.03);
const huBlade=()=>inked("huBlade",()=>[[new T.CylinderGeometry(.05,.055,2.5,9),"#7c2a22",{p:[0,1.25,0]}],...[.35,1.1,1.9].map(y=>[new T.TorusGeometry(.06,.02,6,14),"#e8bf5a",{p:[0,y,0],r:[PI/2,0,0],glow:.4}]),[new T.SphereGeometry(.13,10,8),"#e8bf5a",{p:[0,2.52,0],s:[1.5,.8,.8],glow:.4}],[blade(1.75,.115,{n:11,k:.45,flat:.3,fold:.2}),"#eef2f6",{p:[0,2.5,0],glow:.45}],[blade(1.6,.03,{n:6,k:.45,flat:1.6}),"#8a97a8",{p:[0,2.55,.02]}],...[1,-1].flatMap(s=>[[blade(.8,.07,{n:8,k:.5,flat:.3,fold:.2}),"#d5dee8",{p:[s*.1,2.56,0],r:[0,0,-s*.42],glow:.35}]])],.028);
const huPellet=()=>{const g=new T.Group();g.add(mesh(geo("huPellet",()=>[[new T.SphereGeometry(.17,12,9),"#f0bd4a",{glow:.75}],[new T.TorusGeometry(.17,.022,5,14),"#8a5a1c",{r:[.6,.3,0]}]]),solid(),false));return g};
/* arrows as tall as a man that come down together: l = {x,z,s size,d delay} around the goal */
const huSticks=(h,q,l,stay=.75)=>{const on=huOn(h),W=h.formHit,g=new T.Group(),a=l.map(()=>{const m=huShaft();m.visible=false;g.add(m);return m});
  return prop(g,{dur:W+stay,update(p){if(p.t<W){if(!on())return false;q.now()}g.position.set(q.x,0,q.z);const out=Math.min(1,(p.dur-p.t)*6);for(let i=0;i<a.length;i++){const m=a[i],s=l[i],k=NB.clamp((p.t-(W-.2+s.d))/.2,0,1);m.visible=k>0;m.position.set(s.x-(1-k)*3,(1-k)*11-.12,s.z);m.rotation.set(PI/2-.12,0,-.26,"ZXY");m.scale.setScalar(Math.max(.01,s.s*out))}}})};
/* the blade alone, longer than the man: pose(o,k) sets it, k runs 0 to 1 at the hit and on */
const huSwing=(h,stay,pose)=>{const on=huOn(h),W=h.formHit,o=huBlade();o.rotation.order="YXZ";pose(o,0);return prop(o,{dur:W+stay,update(p){if(p.t<W&&!on())return false;pose(o,p.t/W,Math.min(1,(p.dur-p.t)*7))}})};
/* Xiaotian does as he is told, at once */
const huDog=h=>{const b=h.vars.burr;return b&&b.alive&&!b.gone?b:houndIn(h,.5)};
const huFang=(t,a,big)=>{fx.slash(t.x,t.z,a,{school:"steel",len:big?2.6:1.5,arc:2.2,heavy:true});fx.burst(t.x,1,t.z,{school:"steel",n:big?18:10,speed:7,size:.16});sfx("bite",t.x,{vol:big?1.4:1,pitch:big?.6:.95})};
/* the serpent he once tamed, made of river water: a head and thirteen rings that follow it */
const huSerpent=()=>{const g=new T.Group(),W="#5fb7c6",W2="#c9f1f2";
  g.add(inked("huSerHead",()=>[[new T.SphereGeometry(.5,14,10),W,{s:[.85,.7,1.15],glow:.25}],[new T.SphereGeometry(.32,12,8),W2,{p:[0,-.04,.55],s:[.85,.55,1.15],glow:.3}],[new T.SphereGeometry(.26,10,7),"#2f7f97",{p:[0,-.27,.42],s:[.8,.3,1.4]}],...[1,-1].flatMap(s=>[[new T.SphereGeometry(.09,8,6),"#ffd778",{p:[s*.3,.2,.32],glow:1.4}],[blade(1.05,.09,{n:6,k:.5,flat:.5,bend:-.35}),"#f1dfae",{p:[s*.2,.26,-.1],r:[-.85,0,-s*.35],glow:.35}],[blade(1.2,.05,{n:6,k:.4,flat:.5,bend:.3}),W2,{p:[s*.22,-.06,.8],r:[-2.1,0,-s*.8],glow:.5}],[blade(.7,.2,{n:6,k:.7}),W2,{p:[s*.36,0,-.2],r:[-1.3,0,-s*.9],glow:.35}]])]));
  for(let i=1;i<14;i++)g.add(inked("huSerRing",()=>[[new T.SphereGeometry(.5,12,9),W,{s:[.9,.85,.95],glow:.22}],[blade(.62,.16,{n:6,k:.6,flat:.4,bend:.3}),W2,{p:[0,.32,-.05],r:[-.6,0,0],glow:.5}],[new T.SphereGeometry(.4,10,7),W2,{p:[0,-.16,0],s:[.8,.75,.9],glow:.35}]]));return g};
const HU_A=new T.Vector3(),HU_B=new T.Vector3();
const huPeak=()=>inked("huPeak",()=>{const q=NB.rng(9),l=[],rock=(x,z,r,h,c,y=0)=>{const g=new T.ConeGeometry(r,h,8,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+h/2)/h,k=1+(q()-.5)*.4*(1-t);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();l.push([g,c,{p:[x,h/2+y,z],r:[0,q()*3,0],grad:.35}])};
  rock(0,0,1.5,3.6,"#5c6a72");rock(1.05,.3,.95,2.1,"#4c5a60");rock(-1.05,.2,1,2.4,"#66747a");rock(.2,1,.85,1.3,"#4f6a5a");rock(-.4,-.9,.9,1.8,"#56646c");
  l.push([new T.ConeGeometry(.58,1.35,8),"#f2efe2",{p:[0,3.02,0],glow:.25,grad:0}],[new T.ConeGeometry(.36,.75,7),"#e6e8e0",{p:[-1.05,2.1,.2],glow:.2,grad:0}]);
  for(let i=0;i<9;i++){const a=i*TAU/9+q()*.5,d=1.15+q()*.35;l.push([new T.ConeGeometry(.2,.62,6),i%2?"#2f6a4a":"#3d7c55",{p:[Math.sin(a)*d,.62+q()*.35,Math.cos(a)*d]}])}
  l.push([new T.CylinderGeometry(1.75,1.2,.6,9),"#6b5340",{p:[0,-.2,0]}]);return l},.03);
/* one of his sworn brothers from Plum Hill, bow drawn, looking along +z */
const huBrother=()=>{const g=new T.Group();g.add(mesh(geo("huBrother",()=>[[new T.ConeGeometry(.55,1.5,9),"#9cc0e6",{p:[0,.75,0],glow:.35}],[new T.SphereGeometry(.36,10,8),"#c4dcf4",{p:[0,1.35,0],s:[1,.8,.75],glow:.35}],[new T.SphereGeometry(.22,10,8),"#eaf3fb",{p:[0,1.84,.02],glow:.5}],[new T.ConeGeometry(.3,.32,9),"#5d7ea8",{p:[0,2.08,0],glow:.2}],[new T.CylinderGeometry(.07,.07,.95,6),"#c4dcf4",{p:[.12,1.45,.45],r:[PI/2,0,0],glow:.35}],[new T.TorusGeometry(.62,.035,6,18,2.3),"#f2c65c",{p:[.1,1.45,.4],r:[PI/2,PI/2,0],glow:1}].map((v,i)=>i===2?{p:[.1,1.45,.35],r:[0,-PI/2,-1.15],glow:1}:v)]),clear(),false));return g};
const huMoon=()=>{const g=new T.Group();g.add(mesh(geo("huMoon",()=>[[new T.SphereGeometry(1,22,16),"#fff0c0",{glow:.85,grad:0}],...[[.35,.4,.8,.24],[-.4,.15,.88,.3],[.1,-.35,.9,.2],[-.1,.7,.68,.16],[.62,-.1,.75,.15]].map(([x,y,z,r])=>[new T.SphereGeometry(r,10,8),"#e2c67e",{p:[x*.86,y*.86,z*.86],glow:.6,grad:0}])]),solid(),false));return g};

NB.forms.hunter={moves:{
 L:{name:"Quick Arrow",desc:`One arrow for ${N(HU.L)}.`,w:1,wind:.1,chain:.32,lock:.42,range:16,move:.7,anim:"attack1",use(h,aim,ab){huLoose(h,aim,1);huArrow(h,aim,ab,HU.L)}},
 /* the pellet that once brought down a monkey */
 LL:{name:"Gold Pellet",desc:`A sling shot for ${N(HU.LL)} that bounces to a second foe.`,w:1,wind:.1,chain:.32,lock:.42,range:16,move:.7,anim:"attack2",use(h,aim,ab){
  huLoose(h,aim,1.35);const fly=(p)=>carry(p,huPellet(),(o,t)=>{o.rotation.set(t*17,t*9,0);o.scale.setScalar(1.35)});
  fly(huArrow(h,aim,ab,HU.LL,{visual:"bolt",school:"radiant",r:.2,speed:27,pierce:0},(t,p)=>{const n=seen(t.x,t.z,6,[t]);sfx("coin",t.x,{vol:.5,pitch:1.3});if(n)fly(C.shoot({src:h,x:t.x,z:t.z,ang:NB.ang(t,n),speed:24,r:.2,range:9,homing:12,target:n,hits:[t],school:"radiant",visual:"bolt",dmg:p.dmg*.8,ability:ab,onHit(e){sfx("coin",e.x,{vol:.4,pitch:1.6})}}))}))}},
 LLL:{name:"Two on One String",desc:`Two arrows for ${N(HU.LLL)} each, for two foes if there are two.`,w:1,wind:.12,chain:.36,lock:.46,range:16,move:.6,anim:"attack3",use(h,aim,ab,c){
  huLoose(h,aim,.9);const t=c.target,n=t&&seen(t.x,t.z,5,[t]);for(const s of[-1,1])huArrow(h,{ang:aim.ang+s*.2,target:aim.target},ab,HU.LLL,Object.assign({homing:10,target:s>0&&n||t||null,speed:28},t?null:{homing:0}))}},
 LLLL:{name:"The Hawk Strikes",desc:`A hawk of iron feathers for ${N(HU.LLLL)}. It throws the foe back.`,w:2,wind:.16,chain:.48,lock:.62,range:16,move:.4,anim:"shoot",use(h,aim,ab){
  const m=huLoose(h,aim,.7,1.1);sfx("gust",h.x,{pitch:1.5,vol:.6});lit(m.x,m.z,"steel",16);fx.ring(m.x,m.z,1,{school:"gale",dur:.2});const o=HAWK();o.rotation.order="YXZ";o.scale.setScalar(1.15);
  const p=huArrow(h,aim,ab,HU.LLLL,{visual:"wave",school:"gale",r:.5,speed:25,knock:9,pierce:0},t=>{fx.ring(t.x,t.z,1.5,{school:"gale",dur:.25});fx.burst(t.x,1.2,t.z,{school:"gale",n:14,speed:7,size:.16});lit(t.x,t.z,"steel",20);NB.render.shake(.16)});
  carry(p,o,(o,t,p)=>{o.position.y=1.25;o.rotation.set(-.1,p.ang,0);const w=Math.sin(t*30)*.7;o.userData.wings[0].rotation.z=w;o.userData.wings[1].rotation.z=-w})}},
 H:{name:"Through Them All",desc:`An arrow through every foe in a line for ${N(HU.H)}. It breaks shots in its way.`,w:3,wind:.36,chain:.84,lock:1.05,range:17,move:.25,anim:"shoot",start(h){sfx("bow",h.x,{pitch:.6});fx.ring(h.x,h.z,1.3,{school:"steel",dur:.3})},use(h,aim,ab){
  const m=huLoose(h,aim,.6,1.1),L=reach(h.x,h.z,aim.ang,17);sfx("bowHeavy",h.x);lit(m.x,m.z,"steel",24);fx.ring(m.x,m.z,1.3,{school:"steel",dur:.25});fx.beam(m.x,.12,m.z,h.x+Math.sin(aim.ang)*L,.12,h.z+Math.cos(aim.ang)*L,{school:"steel",w:.16,dur:.4});h.kx-=Math.sin(aim.ang)*4;h.kz-=Math.cos(aim.ang)*4;
  const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:42,r:.55,range:17,pierce:99,school:"steel",visual:"arrow",ability:ab,onTick(p){huClear(h,ab,huBy(p.x,p.z,1.2))},onHit(t,p){const far=p.trav>FAR,k=far?1.3:1;huHit(h,t,HU.H*k,ab,{knock:7,kind:"shot",from:back(p)});if(C.has(t,"hunter_wade"))skipShot(h,t,ab,HU.H*k);fx.burst(p.x,1.2,p.z,{school:"steel",n:11,speed:9,size:.18});fx.ring(t.x,t.z,1.5,{school:"steel",dur:.28});sfx("arrowHit",t.x,{pitch:.6,vol:1.2});lit(t.x,t.z,"steel",22)}});
  if(isSure(h,ab)){p.r=.8;fx.beam(m.x,1.2,m.z,h.x+Math.sin(aim.ang)*L,1.2,h.z+Math.cos(aim.ang)*L,{school:"radiant",w:.3,dur:.3});lit(m.x,m.z,"radiant",30)}const o=huShaft();o.scale.setScalar(isSure(h,ab)?1.35:.95);carry(p,o,(o,t,p)=>o.rotation.set(0,p.ang,0))}},
 HH:{name:"Arrows From Above",desc:`He shoots at the sky. Everything near the foe takes ${N(HU.HH)}.`,w:3,wind:.46,chain:.88,lock:1.1,range:15,move:.25,anim:"release",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,15);huLoose(h,aim,1.1,1);for(let i=-1;i<2;i++)fx.beam(h.x,1.6,h.z,h.x+i*.9,9,h.z-1.5,{school:"steel",w:.09,dur:.22});fx.ring(q.x,q.z,2.8*area(h),{school:"steel",dur:.55});const l=[];for(let i=0;i<9;i++){const a=i*2.4,r=i?.75+.65*Math.sqrt(i)*.95:0;l.push({x:Math.sin(a)*r,z:Math.cos(a)*r*.9,s:i?.62+.1*(i%3):1.15,d:i?.02*(i%4):0})}huSticks(h,q,l)},
  use(h,aim,ab,c){const q=c.goal.now(),R=2.8*area(h);huClear(h,ab,huBy(q.x,q.z,R+.6));huBlast(h,ab,q.x,q.z,2.8,HU.HH,{knock:3});fx.explode(q.x,q.z,R*.75,{school:"steel",dur:.4});fx.ring(q.x,q.z,R,{school:"steel",dur:.3});sfx("bowHeavy",q.x,{pitch:.8});sfx("slam",q.x,{vol:.6,pitch:1.3});lit(q.x,q.z,"steel",24)}},
 /* three points, two edges, and for once as long as heaven intended */
 HHH:{name:"The Long Blade",desc:`His three-pointed blade grows and falls on all in front for ${N(HU.HHH)}.`,w:4,wind:.52,chain:.93,lock:1.3,range:10,move:.1,anim:"palm",start(h){
  const a=h.face;sfx("staffGrow",h.x);huSwing(h,.5,(o,k,out=1)=>{const g=NB.clamp(k/.55,0,1),f=NB.clamp((k-.72)/.28,0,1),b=k>1?Math.sin(Math.min(1,(k-1)*2.6)*PI)*.05:0;o.position.set(h.x+Math.sin(a)*.4,.25,h.z+Math.cos(a)*.4);o.rotation.set(-.16+(PI/2+.12)*f*f-b,a,0);const s=.6+2.05*g*(2-g);o.scale.set(s*1.15*out,s,s*1.15*out)})},
  use(h,aim,ab){const L=10.6,s=Math.sin(aim.ang),k=Math.cos(aim.ang);huClear(h,ab,p=>{const x=p.x-h.x,z=p.z-h.z,a=x*s+z*k;return a>0&&a<L&&Math.abs(x*k-z*s)<1.8});for(const e of C.line("hero",h.x,h.z,aim.ang,L,2.6*area(h)))huHit(h,e,HU.HHH,ab,{knock:8});
   for(let i=1;i<6;i++){const d=i*L/5.4,x=h.x+s*d,z=h.z+k*d;fx.ground(x,z,1.3,{school:"steel",dur:3});fx.burst(x,.3,z,{school:"steel",n:8,speed:6,size:.18,up:5})}fx.explode(h.x+s*8.6,h.z+k*8.6,2.2,{school:"steel",dur:.45});sfx("slam",h.x);sfx("hitSteel",h.x+s*6,{pitch:.6});lit(h.x+s*6,h.z+k*6,"steel",32,.3,11);NB.hitstop(.07);NB.render.shake(.6)}},
 LH:{name:"Out of My River",desc:`A half circle of the blade for ${N(HU.LH)}. Foes fly back, shots return.`,w:3,wind:.28,chain:.8,lock:1,range:9,move:.2,anim:"heavy2",start(h){
  const a=h.face;sfx("swing",h.x,{pitch:.7});huSwing(h,.24,(o,k,out=1)=>{const f=NB.clamp((k-.4)/1.05,0,1);o.position.set(h.x,1.05,h.z);o.rotation.set(PI/2-.06,a+1.75-3.5*f*f*(3-2*f),0);o.scale.setScalar(.98*Math.min(1,k*3)*out||.01)})},
  use(h,aim,ab){const done=[],a=aim.ang,hit=t=>huHit(h,t,HU.LH,ab,{knock:15,from:h});huClear(h,ab,p=>Math.hypot(p.x-h.x,p.z-h.z)<4.4&&Math.abs(NB.wrap(NB.ang(h,p)-a))<1.9,true);
   for(const e of C.cone("hero",h.x,h.z,a,3.7,3.9*area(h))){done.push(e);hit(e)}fx.slash(h.x,h.z,a,{school:"steel",len:4.1,arc:3.5,heavy:true});h.kx-=Math.sin(a)*8;h.kz-=Math.cos(a)*8;sfx("swingHeavy",h.x);sfx("gust",h.x);lit(h.x,h.z,"steel",24);NB.render.shake(.3);
   const m=mouth(h,a,1.4);C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:24,r:1.25,range:8.5,pierce:99,hits:done,ghost:true,school:"gale",visual:"wave",ability:ab,onTick(p){huClear(h,ab,huBy(p.x,p.z,1.7),true)},onHit(t){hit(t);fx.burst(t.x,1.1,t.z,{school:"gale",n:10,speed:7,size:.16})}})}},
 LLH:{name:"Fan of Seven",desc:`Seven arrows side by side. Each foe in the wide fan takes ${N(HU.LLH)}.`,w:3,wind:.34,chain:.9,lock:1.1,range:13,move:.2,anim:"attack3",start(h){sfx("bow",h.x,{pitch:.8});const a=h.face;for(let i=-3;i<4;i++){const q=a+i*.21;C.after(.04*(i+3),()=>h.form&&fx.beam(h.x+Math.sin(q)*.8,1.2,h.z+Math.cos(q)*.8,h.x+Math.sin(q)*2.4,1.2,h.z+Math.cos(q)*2.4,{school:"radiant",w:.05,dur:.2}))}},
  use(h,aim,ab){huLoose(h,aim,.8,1.2);sfx("bowHeavy",h.x,{pitch:1.2});const done=[];fx.slash(h.x,h.z,aim.ang,{school:"steel",len:2.6,arc:1.7,heavy:true});h.kx-=Math.sin(aim.ang)*3;h.kz-=Math.cos(aim.ang)*3;NB.render.shake(.24);
   for(let i=-3;i<4;i++){const a=aim.ang+i*.21,m=mouth(h,a,.9);C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:32,r:.5,range:13*area(h),pierce:99,hits:done,school:"steel",visual:"arrow",ability:ab,onTick(p){huClear(h,ab,huBy(p.x,p.z,.9))},onHit(t,p){const far=p.trav>FAR;huHit(h,t,HU.LLH*(far?1.3:1),ab,{knock:6,kind:"shot",from:back(p)});fx.burst(p.x,1.2,p.z,{school:"steel",n:9,speed:7,size:.16});fx.ring(t.x,t.z,1.3,{school:"steel",dur:.25});sfx("arrowHit",t.x,{pitch:.75})}})}}},
 LLLH:{name:"One Held Breath",desc:`A long aim, one foe, ${N(HU.LLLH)} damage and a stun. The further away the better.`,w:4,wind:.55,chain:.93,lock:1.3,range:20,move:.1,anim:"shoot",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,20),W=h.formHit,on=huOn(h),o=EYE();sfx("eye",h.x,{pitch:1.2,vol:.8});sfx("bow",h.x,{pitch:.45});for(let i=0;i<3;i++)C.after(i*W/3+.02,()=>{if(!on())return;q.now();fx.beam(h.x,1.35,h.z,q.x,1.1,q.z,{school:"radiant",w:.035+.03*i,dur:W/3+.05});if(q.t)fx.ring(q.x,q.z,2.2-.6*i,{school:"radiant",dur:.25})});
  prop(o,{dur:W+.25,update(p){if(p.t<W&&!on())return false;const k=Math.min(1,p.t/(W*.7))*Math.min(1,(p.dur-p.t)*6);o.position.set(h.x,2.9,h.z);o.scale.setScalar(.75*k+.01);o.userData.open(k)}})},
  use(h,aim,ab){const m=huLoose(h,aim,.45,1.3);sfx("bowHeavy",h.x,{pitch:.75});lit(m.x,m.z,"radiant",34);fx.ring(m.x,m.z,1.9,{school:"radiant",dur:.25});h.kx-=Math.sin(aim.ang)*9;h.kz-=Math.cos(aim.ang)*9;NB.render.shake(.3);const t0=aim.target;
   const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:52,r:.55,range:21,homing:t0?14:0,target:t0||null,pierce:0,school:"radiant",visual:"arrow",ability:ab,onTick(p){huClear(h,ab,huBy(p.x,p.z,1.2))},onHit(t,p){const far=p.trav>FAR;huHit(h,t,HU.LLLH*(far?1.3:1),ab,{knock:13,kind:"shot",from:back(p)});if(t.alive)C.status(t,"stun",{src:h,dur:1});
     fx.explode(t.x,t.z,1.8,{school:"radiant",dur:.4});fx.beam(p.x-Math.sin(p.ang)*2,1.2,p.z-Math.cos(p.ang)*2,p.x+Math.sin(p.ang)*4,1.2,p.z+Math.cos(p.ang)*4,{school:"radiant",w:.5,dur:.3});sfx("arrowHit",t.x,{pitch:.45,vol:1.4});lit(t.x,t.z,"radiant",40);NB.hitstop(.09);NB.render.shake(.5)}});
   const o=huShaft();o.scale.setScalar(1.5);carry(p,o,(o,t,p)=>o.rotation.set(0,p.ang,0))}},
 HL:{name:"Sic Him",desc:`The hound jumps on a foe for ${N(HU.HL)} and stuns it. Gives 1 Aim.`,w:2,wind:.08,chain:.42,lock:.55,range:15,move:.6,anim:"throw",use(h,aim,ab,c){
  const q=huGoal(h,aim,c,15),t=q.t;if(!t){huLoose(h,aim,1);huArrow(h,aim,ab,HU.HL);return}const b=huDog(h);sfx("hound",b.x);fx.trail(b,{school:"steel",dur:.3});b.sore=false;leapAt(b,t,e=>{b.atk=.6;b.model.play("attack1",{dur:.3});if(!e.alive||!h.alive)return;huHit(h,e,HU.HL,ab,{knock:2,from:b});huFang(e,b.face);if(e.alive){see(h,e);C.status(e,"stun",{src:h,dur:.9})}lit(e.x,e.z,"steel",18);NB.render.shake(.14)},.17,1.1)}},
 HHL:{name:"Spring Underfoot",desc:`River water bursts from the floor for ${N(HU.HHL)} and throws foes into the air.`,w:2,school:"rime",wind:.2,chain:.5,lock:.68,range:14,move:.4,anim:"rise",start(h,aim,ab,c){const q=huGoal(h,aim,c,14);sfx("splash",q.x,{pitch:1.5,vol:.5});fx.ring(q.x,q.z,2.3*area(h),{school:"rime",dur:.3})},
  use(h,aim,ab,c){const q=c.goal.now(),R=2.4*area(h);huBlast(h,ab,q.x,q.z,2.4,HU.HHL,{knock:0,school:"rime"},e=>{if(!C.lift(e,2.2,.85))C.status(e,"hunter_wade",{src:h,dur:2})});fx.column(q.x,q.z,{school:"rime",dur:.7,r:1.1});fx.explode(q.x,q.z,R*.8,{school:"rime",dur:.5});sfx("splash",q.x,{vol:1.4,pitch:.8});sfx("wave",q.x,{vol:.7});lit(q.x,q.z,"rime",30);NB.render.shake(.25);C.gain(8)}}
},fuse:{
 "2L":{name:"Haul It In",desc:`He pulls the cords: foes around the target are dragged together for ${N(HU["2L"])}.`,w:4,wind:.28,chain:.62,lock:.85,range:14,move:.2,anim:"draw",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,14),on=huOn(h),W=h.formHit,R=4.6*area(h),n=NET();sfx("rope",h.x);sfx("chain",q.x,{pitch:1.2});prop(n,{dur:W+.55,update(p){if(p.t<W&&!on())return false;if(p.t<W)q.now();const g=NB.clamp(p.t/W,0,1),f=NB.clamp((p.t-W)/.19,0,1),r=NB.lerp(R*(.4+.6*g),1.35,f*f);n.position.set(q.x,.05+(1-g)*2.4,q.z);n.scale.set(r,(1.4+3.4*f)*Math.min(1,(p.dur-p.t)*4),r);n.rotation.y=(1-g)*2}});for(const s of[-.5,0,.5])fx.beam(h.x,1.2,h.z,q.x+Math.cos(h.face)*s*R,.4,q.z-Math.sin(h.face)*s*R,{school:"steel",w:.05,dur:W+.1})},
  use(h,aim,ab,c){const q=c.goal.now(),l=huBlast(h,ab,q.x,q.z,4.6,HU["2L"]*c.power,{knock:0});for(const e of l){if(!e.alive||e.boss||e.fixed)continue;const d=NB.dist(e,q),a=NB.ang(e,q),v=8.4*Math.max(0,d-.7)/Math.max(1,e.mass*.55);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v;C.status(e,"root",{src:h,dur:1})}
   fx.ring(q.x,q.z,1.9,{school:"steel",dur:.3});fx.burst(q.x,1,q.z,{school:"steel",n:20,speed:7,size:.18,up:4});for(const s of[-.4,0,.4])fx.beam(h.x,1.2,h.z,q.x+Math.cos(h.face)*s*4,.5,q.z-Math.sin(h.face)*s*4,{school:"steel",w:.06,dur:.25});sfx("trap",q.x,{vol:1.2});lit(q.x,q.z,"steel",28);NB.hitstop(.05);NB.render.shake(.32)}},
 "2H":{name:"Nailed to the Floor",desc:`The net falls flat and five long arrows pin it down: ${N(HU["2H"])}. Nobody moves.`,w:4,wind:.5,chain:.93,lock:1.2,range:14,move:.1,anim:"stomp",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,14),on=huOn(h),W=h.formHit,R=3.5*area(h),n=NET();huLoose(h,aim,.8,1.1);sfx("trap",q.x,{pitch:.8,vol:.7});prop(n,{dur:W+1.2,update(p){if(p.t<W&&!on())return false;if(p.t<W)q.now();const f=NB.clamp(p.t/(W*.8),0,1),e=Math.min(1,(p.dur-p.t)*5);n.position.set(q.x,.04+(1-f)*(1-f)*4,q.z);n.scale.set(R*(.5+.5*f)*e,1.6+1.4*(1-f)-1.6*f*Math.min(1,p.t/W),R*(.5+.5*f)*e);if(p.t>=W)n.scale.y=.9*e;n.rotation.y=(1-f)*2}});
  const l=[{x:0,z:0,s:1.7,d:0}];for(let i=0;i<4;i++){const a=i*TAU/4+.6;l.push({x:Math.sin(a)*R*.86,z:Math.cos(a)*R*.86,s:1.15,d:-.04-.03*i})}huSticks(h,q,l,1.2)},
  use(h,aim,ab,c){const q=c.goal.now(),R=3.5*area(h);huClear(h,ab,huBy(q.x,q.z,R));huBlast(h,ab,q.x,q.z,3.5,HU["2H"]*c.power,{knock:0},e=>{if(e.boss)C.status(e,"hunter_wade",{src:h,dur:2.5});else C.status(e,"stun",{src:h,dur:1.3})});fx.explode(q.x,q.z,R*.7,{school:"steel",dur:.45});fx.ring(q.x,q.z,R,{school:"radiant",dur:.4});fx.ground(q.x,q.z,2.4,{school:"steel",dur:4});sfx("slam",q.x,{pitch:.9});sfx("hitSteel",q.x,{pitch:.7});sfx("chain",q.x);lit(q.x,q.z,"steel",36);NB.hitstop(.08);NB.render.shake(.5)}},
 "3L":{name:"Down the Whole Line",desc:`The hound jumps from foe to foe, four at most, and bites each for ${N(HU["3L"])}.`,w:4,wind:.1,chain:.64,lock:.85,range:15,move:.5,anim:"throw",use(h,aim,ab,c){
  const q=huGoal(h,aim,c,15);if(!q.t){huLoose(h,aim,.8);huArrow(h,aim,ab,HU["3L"]*c.power);return}const b=huDog(h),done=[],go=t=>{if(!h.alive||!b.alive||!t||!t.alive)return;done.push(t);fx.trail(b,{school:"radiant",dur:.25,w:.5});leapAt(b,t,e=>{b.atk=.5;b.model.play("attack1",{dur:.24});if(e.alive){huHit(h,e,HU["3L"]*c.power,ab,{knock:4,from:b});huFang(e,b.face,true);if(e.alive)see(h,e);NB.render.shake(.22)}if(done.length<4)go(seen(e.x,e.z,6.5,done))},.15,.9)};b.sore=false;b.big=.75;b.bigK=1.7;sfx("hound",b.x,{vol:1.2});go(q.t)}},
 "3H":{name:"Hound Big as a House",desc:`Xiaotian grows and comes down with all four feet: ${N(HU["3H"])} around the foe.`,w:4,wind:.5,chain:.93,lock:1.25,range:15,move:.1,anim:"slam",start(h,aim,ab,c){const q=huGoal(h,aim,c,15),b=huDog(h);b.sore=false;b.big=1;b.bigK=4.2;sfx("growl",b.x,{pitch:.6,vol:1.4});fx.ring(b.x,b.z,2,{school:"steel",dur:.3});const t=q.t||{x:q.x,z:q.z,r:.3,alive:true};leapAt(b,t,()=>{b.atk=.8;b.model.play("attack1",{dur:.5})},h.formHit,3.4)},
  use(h,aim,ab,c){const q=c.goal.now(),R=3.4*area(h);huClear(h,ab,huBy(q.x,q.z,R));huBlast(h,ab,q.x,q.z,3.4,HU["3H"]*c.power,{knock:9},e=>{see(h,e);C.status(e,"stun",{src:h,dur:.8})});fx.explode(q.x,q.z,R*.85,{school:"steel",dur:.5});fx.ring(q.x,q.z,R,{school:"radiant",dur:.35});fx.ground(q.x,q.z,2.4,{school:"steel",dur:4});sfx("slam",q.x,{pitch:.8});sfx("bite",q.x,{pitch:.5,vol:1.5});lit(q.x,q.z,"steel",38);NB.hitstop(.09);NB.render.shake(.6)}},
 "4L":{name:"Skipping Stone",desc:`A water arrow skips over the pool through five foes, ${N(HU["4L"])} each.`,w:4,school:"rime",wind:.16,chain:.64,lock:.85,range:16,move:.4,anim:"attack3",use(h,aim,ab,c){
  huLoose(h,aim,1.2,1.1);sfx("splash",h.x,{pitch:1.4});const done=[];let n=0;const fly=(x,z,ang,t)=>C.shoot({src:h,x,z,ang,speed:27,r:.5,range:t?14:17,homing:t?13:0,target:t||null,hits:done.slice(),arcY:n?1.3:0,school:"rime",visual:"arrow",ability:ab,onHit(e){n++;done.push(e);huHit(h,e,HU["4L"]*c.power,ab,{knock:4,school:"rime"});C.status(e,"hunter_wade",{src:h,dur:2});fx.explode(e.x,e.z,1.5,{school:"rime",dur:.35});fx.ring(e.x,e.z,2,{school:"rime",dur:.35});sfx("splash",e.x,{pitch:1+.12*n,vol:.9});lit(e.x,e.z,"rime",24);NB.render.shake(.2);if(n<5){const w=seen(e.x,e.z,7.5,done);if(w)fly(e.x,e.z,NB.ang(e,w),w)}}});const m=mouth(h,aim.ang);fly(m.x,m.z,aim.ang,aim.target)}},
 "4H":{name:"The River Dragon",desc:`The dragon he once tamed rises from the water and falls on the foe: ${N(HU["4H"])}.`,w:4,school:"rime",wind:.62,chain:.93,lock:1.35,range:15,move:.1,anim:"burstout",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,15),on=huOn(h),W=h.formHit,g=huSerpent(),K=g.children,side=q.x>h.x?-1:1;sfx("splash",q.x,{pitch:.6,vol:1.3});sfx("wave",q.x);fx.ring(q.x+side*4.2,q.z+.6,1.8,{school:"rime",dur:.4});fx.explode(q.x+side*4.2,q.z+.6,1.3,{school:"rime",dur:.4});
  const P=(u,v)=>v.set(side*4.2*Math.cos(Math.min(1.12,u)*PI/2),Math.sin(NB.clamp(u,-.1,1.15)*PI)*4.6-.3,.6*(1-u)+Math.sin(u*5)*.5*(1-u));
  prop(g,{dur:W+.4,update(p){if(p.t<W){if(!on())return false;q.now()}g.position.set(q.x,0,q.z);const u=Math.pow(p.t/W,1.25);for(let i=0;i<K.length;i++){const w=u-i*.052,m=K[i];m.visible=w>-.05&&w<1.06;P(w,HU_A);P(w+.02,HU_B);m.position.copy(HU_A);HU_B.add(g.position);m.lookAt(HU_B);m.scale.setScalar(i?1.25*(1-i*.052):1.35)}}})},
  use(h,aim,ab,c){const q=c.goal.now(),R=3.3*area(h);huClear(h,ab,huBy(q.x,q.z,R));huBlast(h,ab,q.x,q.z,3.3,HU["4H"]*c.power,{knock:7,school:"rime"},e=>C.status(e,"hunter_wade",{src:h,dur:3}));fx.explode(q.x,q.z,R,{school:"rime",dur:.6});fx.ring(q.x,q.z,R,{school:"rime",dur:.5,fill:true});sfx("splash",q.x,{pitch:.6,vol:1.5});sfx("slam",q.x,{vol:.9});lit(q.x,q.z,"rime",40,.35,11);NB.hitstop(.08);NB.render.shake(.6)}}
},arts:{
 /* he used to carry mountains on a pole, to block the way of the sun */
 LH2H:{name:"He Carried Mountains",desc:`He still does. One of them lands on the foe for ${N(HU.A1)}.`,w:5,wind:.95,chain:1.35,lock:1.8,range:15,move:0,anim:"slam",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,15),on=huOn(h),W=h.formHit,o=huPeak(),x0=h.x,z0=h.z;h.inv=Math.max(h.inv,W+.1);sfx("staffGrow",h.x,{pitch:.5,vol:1.2});sfx("gust",h.x,{pitch:.5});fx.ring(q.x,q.z,4.2*area(h),{school:"steel",dur:W});fx.column(h.x,h.z,{school:"radiant",dur:.4,r:.7});
  prop(o,{dur:W+1.1,update(p){if(p.t<W){if(!on())return false;q.now()}const g=ease(p.t/(W*.5)),f=NB.clamp((p.t-W*.5)/(W*.5),0,1),e=p.t>W?Math.min(1,(p.dur-p.t)*3):1,s=(.25+.95*NB.clamp(g,0,1.1)*(.55+.45*f))*area(h)*.95;o.position.set(NB.lerp(x0,q.x,f),p.t<W?NB.lerp(2.6+2.4*NB.clamp(g,0,1),0,f*f*f)+Math.sin(f*PI)*3.4:-(1-e)*4.5,NB.lerp(z0,q.z,f));o.rotation.y=p.t<W?p.t*1.1:W*1.1;o.scale.setScalar(s);if(p.t>W)veil(o,Math.abs(h.x-q.x)<3&&h.z<q.z+.6&&h.z>q.z-5.5)}})},
  use(h,aim,ab,c){const q=c.goal.now(),R=4.3*area(h);huClear(h,ab,huBy(q.x,q.z,R+1));huBlast(h,ab,q.x,q.z,4.3,HU.A1,{knock:12},e=>C.status(e,"stun",{src:h,dur:1.5}));fx.explode(q.x,q.z,R,{school:"steel",dur:.7});fx.ring(q.x,q.z,R+1.5,{school:"radiant",dur:.6});for(let i=0;i<8;i++){const a=i*TAU/8;fx.burst(q.x+Math.sin(a)*R*.7,.3,q.z+Math.cos(a)*R*.7,{school:"steel",n:9,speed:7,size:.22,up:7})}fx.ground(q.x,q.z,4,{school:"steel",dur:6});sfx("slam",q.x,{pitch:.55,vol:1.6});sfx("bossSlam",q.x);lit(q.x,q.z,"radiant",50,.45,15,3);NB.hitstop(.13);NB.render.shake(1)}},
 LL3H:{name:"Six Brothers of Plum Hill",desc:`His old hunting friends stand around the foe and shoot at the same moment: ${N(HU.A2)}.`,w:5,school:"radiant",wind:.95,chain:1.3,lock:1.75,range:16,move:0,anim:"channel",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,16),on=huOn(h),W=h.formHit,g=new T.Group(),m=[];h.inv=Math.max(h.inv,W+.1);sfx("hound",h.x,{pitch:.7});sfx("eye",q.x,{pitch:.8});fx.ring(q.x,q.z,5,{school:"radiant",dur:W});for(let i=0;i<6;i++){const o=huBrother(),s=huShaft();g.add(o,s);m.push([o,s,i*TAU/6+.3])}
  for(let i=0;i<6;i++)C.after(.05+i*.07,()=>{if(on()){const a=m[i][2];fx.burst(q.x+Math.sin(a)*5,1,q.z+Math.cos(a)*5,{school:"spirit",n:9,speed:4,size:.16});sfx("bow",q.x,{pitch:.8+i*.06,vol:.5})}});
  prop(g,{dur:W+.55,update(p){if(p.t<W){if(!on())return false;q.now()}g.position.set(q.x,0,q.z);const f=NB.clamp((p.t-(W-.1))/.1,0,1),e=Math.min(1,(p.dur-p.t)*4);m.forEach(([o,s,a],i)=>{const k=ease((p.t-.05-i*.07)*5)*e,S=Math.sin(a),K=Math.cos(a);o.position.set(S*5,0,K*5);o.rotation.y=a+PI;o.scale.setScalar(Math.max(.01,1.15*k));const d=NB.lerp(4.4,.1,f);s.visible=k>.5;s.position.set(S*d,1.65-.6*f,K*d);s.rotation.y=a+PI;s.scale.setScalar(Math.max(.01,.72*Math.min(1,k)))})}})},
  use(h,aim,ab,c){const q=c.goal.now(),R=2.8*area(h);huClear(h,ab,huBy(q.x,q.z,5.5));huBlast(h,ab,q.x,q.z,2.8,HU.A2,{knock:0},e=>{see(h,e);C.status(e,"stun",{src:h,dur:1.4})});for(let i=0;i<6;i++){const a=i*TAU/6+.3;fx.beam(q.x+Math.sin(a)*4.6,1.6,q.z+Math.cos(a)*4.6,q.x-Math.sin(a)*.6,.9,q.z-Math.cos(a)*.6,{school:"radiant",w:.3,dur:.4})}fx.explode(q.x,q.z,R,{school:"radiant",dur:.6});fx.ring(q.x,q.z,5.2,{school:"radiant",dur:.5});sfx("bowHeavy",q.x,{pitch:.6,vol:1.5});sfx("arrowHit",q.x,{pitch:.4,vol:1.5});sfx("gong",q.x,{pitch:.9});lit(q.x,q.z,"radiant",50,.45,14,3);NB.hitstop(.13);NB.render.shake(.9)}},
 /* every village beats its pots when this happens */
 HH4L:{name:"The Hound Eats the Moon",desc:`The moon rises from the pool. Xiaotian has been told not to. ${N(HU.A3)} damage all around.`,w:5,school:"radiant",wind:1,chain:1.35,lock:1.8,range:15,move:0,anim:"throw",start(h,aim,ab,c){
  const q=huGoal(h,aim,c,15),on=huOn(h),W=h.formHit,o=huMoon(),b=huDog(h);h.inv=Math.max(h.inv,W+.1);sfx("moon",q.x);sfx("splash",q.x,{pitch:.7});fx.ring(q.x,q.z,4.2*area(h),{school:"rime",dur:W,fill:true});b.sore=false;b.atk=1.4;C.after(W*.42,()=>{if(!on())return;b.big=1.1;b.bigK=4;sfx("growl",b.x,{pitch:.55,vol:1.5});leapAt(b,q.t||{x:q.x,z:q.z,r:.3,alive:true},()=>b.model.play("attack1",{dur:.6}),W*.58,2.7)});
  prop(o,{dur:W,update(p){if(!on())return false;q.now();const f=ease(p.t/(W*.55)),x=NB.clamp((p.t-W*.7)/(W*.14),0,1);o.position.set(q.x,-1.4+3.5*f,Math.max(q.z,h.z-4.3));o.rotation.y=Math.sin(p.t*2)*.3;o.scale.setScalar(Math.max(.01,1.35*(1-x)));if(x>0&&!p.bit){p.bit=true;sfx("bite",q.x,{pitch:.45,vol:1.6});fx.burst(q.x,2.3,q.z,{school:"radiant",n:26,speed:9,size:.24});fx.burst(q.x,3.1,q.z,{school:"steel",n:12,speed:6,size:.2})}}})},
  use(h,aim,ab,c){const q=c.goal.now(),R=4.4*area(h);huClear(h,ab,huBy(q.x,q.z,R));huBlast(h,ab,q.x,q.z,4.4,HU.A3,{knock:11},e=>C.status(e,"stun",{src:h,dur:1.2}));fx.explode(q.x,q.z,R*.9,{school:"radiant",dur:.65});fx.ring(q.x,q.z,R,{school:"rime",dur:.6});fx.column(q.x,q.z,{school:"radiant",dur:.6,r:1.6});sfx("slam",q.x,{pitch:.6,vol:1.5});sfx("gong",q.x,{pitch:.7});lit(q.x,q.z,"radiant",55,.5,15,3);NB.hitstop(.13);NB.render.shake(1)}}
}};
/*<FORMS*/
NB.classes.hunter={id:"hunter",name:"Hunter",trade:"Lord of the River Mouth",heroName:"Erlang Shen",title:"Nephew of the Jade Emperor",role:"Long range. Arrows, nets and a hound",difficulty:2,color:"#8aa8d0",hp:285,speed:6.5,
  blurb:"The only one who ever ran the Monkey King down, and he has mentioned it at every banquet since. Erlang keeps his distance and his temper. Xiaotian keeps neither.",
  resource:{name:"Focus",color:"#a9c4e8",max:100,start:70,regen:5,desc:"Pays for skills. Comes back by itself, twice as fast while no foe is close."},
  pips:{name:"Aim",max:AIM,color:"#ffd878",glyph:"eye",desc:"Light hits from afar and the hound fill it.\nWhen full, your next heavy attack is critical.",get:h=>eyeOpen(h)?AIM:h.vars.aim||0},
  glow:(h,s)=>s===1&&aimed(h),
  dash:{name:"A Dignified Retreat",desc:"Leap high over everything. Without a direction, you leap away from your foe.\nSlows foes where you stood.",dist:6,time:.32,cd:1.15,onDash(h,a){
    const v=h.vars,mv=NB.input.move,L=NB.lock,t=L&&L.alive&&!L.gone&&C.sees(L)?L:seen(h.x,h.z,12);if(Math.hypot(mv.x,mv.z)<.1&&t){h.dashA=NB.ang(t,h);
      /* the back to a wall: along it, not into it */if(C.blocked(h.x+Math.sin(h.dashA)*1.6,h.z+Math.cos(h.dashA)*1.6,.4))for(const d of[.8,-.8,1.5,-1.5])if(!C.blocked(h.x+Math.sin(h.dashA+d)*2.5,h.z+Math.cos(h.dashA+d)*2.5,.4)){h.dashA+=d;break}}
    if(t)h.face=NB.ang(h,t);v.hop=h.dashT;h.model.play("flip",{dur:h.dashT+.12});if(v.sure&&!h.formDone&&NB.time<v.sureT){v.aim=AIM;v.sure=null;showEye(h)}
    sfx("gust",h.x,{pitch:1.4,vol:.8});fx.burst(h.x,.3,h.z,{school:"gale",n:16,speed:6,size:.17,up:3});fx.ring(h.x,h.z,2.4,{school:"gale",dur:.3});fx.ground(h.x,h.z,1.2,{school:"steel",dur:1.5});for(const e of C.circle("hero",h.x,h.z,2.6*area(h))){C.status(e,"hunter_wade",{src:h,dur:1.5});fx.burst(e.x,.4,e.z,{school:"gale",n:5,speed:3,size:.12})}
  }},
  passive:{name:"Third Eye",icon:{glyph:"eye",school:"radiant"},desc:`Arrows deal 30% more damage to foes far away.\n${AIM} Aim make your next heavy attack critical.`},
  init(h){const v=h.vars;v.burr=null;v.burrT=0;v.prey=null;v.gaze=0;v.aim=0;v.aimT=v.seeT=-9;v.sure=null;v.sureT=0;v.hop=0;v.eye=null},
  update(h,dt){
    phrase(h);const v=h.vars;let d=99;for(const e of NB.ents)if(e.alive&&e.team==="foe"&&!e.untargetable){const q=NB.dist(h,e)-e.r;if(q<d)d=q}
    if(d>4.5)C.gain(5*dt);
    /* the leap: a high arc, heels over head, and the bow stays on the foe */
    if(v.hop>0){const k=h.dashT>0?1-h.dashT/v.hop:1;h.y=Math.sin(Math.min(1,k)*PI)*2;if(k>=1){v.hop=0;h.y=0;fx.burst(h.x,.2,h.z,{school:"steel",n:8,speed:4,size:.14});fx.ring(h.x,h.z,1.1,{school:"gale",dur:.22})}}
    if(!v.burr&&v.burrT>0){v.burrT-=dt;if(v.burrT<=0)houndIn(h,.7)}
    if(eyeOpen(h)&&(v.gaze-=dt)<=0){v.gaze=.5;let t=v.prey;if(!t||!t.alive||t.gone||!C.sees(t)||NB.dist(h,t)>15)t=seen(h.x,h.z,13);if(t){v.prey=t;fx.beam(h.x,2.6,h.z,t.x,1.2,t.z,{school:"radiant",w:.09,dur:.3});C.damage(h,t,12,{school:"radiant",kind:"echo"});sfx("eye",t.x,{vol:.25,pitch:1.5})}}
  },
  abilities:[
   basic({id:"hunter_bow",name:"Gold Bow",icon:{glyph:"bow",school:"steel"},school:"steel",range:15,gain:1.5,
    desc:`Quick arrows for ${N(HU.L)} damage. The fourth is a hawk for ${N(HU.LLLL)}.\nHits from afar give Aim. Your hound follows your arrows.`}),
   {id:"hunter_heavy",name:"Heavy Draw",icon:{glyph:"arrow",school:"steel"},school:"steel",range:16,cd:0,
    desc:`One arrow through all foes in a line for ${N(HU.H)}.\nWith ${AIM} Aim, the blow is critical.`},
   {id:"hunter_net",name:"Net of Heaven",icon:{glyph:"trap",school:"steel"},school:"steel",range:9,cost:25,charges:2,cd:9,lock:.28,wind:.1,anim:"throw",
    desc:`A net trap pulls nearby foes together for ${N(180)} damage and holds them.\nThen it draws tight for ${N(280)}.`,
    use(h,aim,ab){
      const w=aim.clamp(9),q=C.free(w.x,w.z,.3),obj=NET();sfx("trap",q.x,{vol:.4,pitch:1.4});
      prop(obj,{dur:15,update(p){
        const k=Math.min(1,p.t/.3);obj.position.set(NB.lerp(h.x,q.x,k),.06+Math.sin(k*PI)*1.8,NB.lerp(h.z,q.z,k));obj.rotation.y=p.t<.3?p.t*9:2.7;const s=(.35+.75*k)*(1+.03*Math.sin(p.t*3));obj.scale.set(s,s*(p.t<.3?1.6:.35),s);if(p.t<.4)return;
        let hit=null;for(const e of NB.ents)if(e.alive&&e.team==="foe"&&!e.untargetable&&Math.hypot(e.x-q.x,e.z-q.z)<1+e.r){hit=e;break}if(!hit)return;
        const R=4.3*area(h),sure=sureFor(h,ab,.1)||p.sure,held=[];for(const e of C.circle("hero",q.x,q.z,R)){
          C.damage(h,e,180,{school:"steel",ability:ab,forceCrit:sure});if(!e.alive)continue;held.push(e);
          if(e.boss)C.status(e,"hunter_wade",{src:h,dur:2});else{const d=Math.hypot(e.x-q.x,e.z-q.z),a=NB.ang(e,q),v=8*Math.max(0,d-e.r-.2)/Math.max(1,e.mass*.6);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v;C.status(e,"root",{src:h,dur:1.6})}}
        /* one breath later the cord is pulled: everybody it caught pays again */
        C.after(1.05,()=>{if(!h.alive)return;let n=0;for(const e of held){if(!e.alive||e.gone)continue;n++;C.damage(h,e,280,{school:"steel",ability:ab,knock:1,forceCrit:sure});if(n<6){fx.ring(e.x,e.z,e.r+.7,{school:"steel",dur:.25});fx.burst(e.x,1,e.z,{school:"steel",n:10,speed:7,size:.17})}}if(!n)return;sfx("chain",q.x,{pitch:1.3,vol:1.2});sfx("hitHeavy",q.x,{pitch:.9});NB.hitstop(.06);NB.render.shake(.32);lit(q.x,q.z,"steel",30)});
        const big=NET();prop(big,{dur:1.6,update(b){const f=NB.clamp(b.t*6,0,1),r=NB.lerp(R,1.25,f*f);big.position.set(q.x,.05,q.z);big.scale.set(r,(1.6+2.6*f)*Math.min(1,(b.dur-b.t)*4),r);big.rotation.y=b.t*.6*(1-f)}});
        fx.ring(q.x,q.z,R,{school:"steel",dur:.4});fx.burst(q.x,.6,q.z,{school:"steel",n:18,speed:6,size:.16,up:3});fx.ground(q.x,q.z,1.8,{school:"steel",dur:2});sfx("trap",q.x);sfx("chain",q.x);NB.render.shake(.28);NB.hitstop(.05);lit(q.x,q.z,"steel",28);return false;
      }}).sure=isTrue(h,ab);
    }},
   {id:"hunter_hound",name:"Xiaotian, Fetch",icon:{glyph:"hound",school:"steel"},school:"steel",range:13,cost:30,cd:8,lock:.2,move:.7,anim:"throw",interrupt:true,usable:needFoe(13),
    desc:`Your hound leaps on a foe for ${N(320)}, interrupts it and bites on.\nFoes close by attack the hound. Gives 1 Aim.`,
    use(h,aim,ab){
      const v=h.vars,t=near(h,aim,15,5),sure=sureFor(h,ab,1);if(!t){ab.cdT=Math.min(ab.cdT,.5);if(!sure)C.gain(30);return}if(!v.burr)houndIn(h,.5);const b=v.burr;v.prey=t;sfx("hound",b.x);fx.trail(b,{school:"steel",dur:.5});
      leapAt(b,t,q=>{
        const x=b.x,z=b.z;b.atk=.4;b.model.play("attack1",{dur:.3});C.interrupt(q);see(h,q);const m=h.mods.minion||1;C.damage(h,q,320*m,{school:"steel",ability:ab,knock:4,from:{x:h.x,z:h.z},forceCrit:sure});
        /* and does not let go */
        for(let i=1;i<7;i++)C.after(.1+i*.2,()=>{if(!q.alive||q.gone||!b.alive||b.leap)return;const d=NB.dist(b,q)-q.r-b.r;if(d>5)return;if(d>.9){const a=NB.ang(q,b),r=q.r+b.r+.25;b.x=NB.lerp(b.x,q.x+Math.sin(a)*r,.7);b.z=NB.lerp(b.z,q.z+Math.cos(a)*r,.7)}b.atk=.4;b.face=NB.ang(b,q);b.model.play("attack1",{dur:.18});C.damage(h,q,26*m,{school:"steel",ability:ab,kind:"second"});fx.slash(q.x,q.z,b.face+(i%2?.6:-.6),{school:"steel",len:1,arc:1.4,dir:i%2?1:-1});sfx("bite",q.x,{vol:.5,pitch:1+i*.05})});
        for(const e of C.circle("hero",x,z,4*area(h))){if(e!==q)C.damage(h,e,70*m,{school:"steel",ability:ab,knock:5,from:{x,z},forceCrit:sure});C.taunt(e,b,3)}fx.slash(q.x,q.z,b.face,{school:"steel",len:1.9,arc:2.2,heavy:true});fx.burst(q.x,1,q.z,{school:"steel",n:14,speed:7,size:.16});fx.ring(x,z,4*area(h),{school:"steel",dur:.35});lit(q.x,q.z,"steel",24);sfx("bite",q.x,{vol:1.3,pitch:.85});NB.hitstop(.07);NB.render.shake(.3);
      });
    }},
   {id:"hunter_river",name:"River Mouth",icon:{glyph:"wave",school:"rime"},school:"rime",range:11,cost:45,cd:14,lock:.5,wind:.25,anim:"shoot",
    desc:`A pool bursts for ${N(260)}, slows foes and deals ${N(40)} a second.\nArrows that hit foes in it jump to another foe.`,
    use(h,aim,ab){
      const q=aim.clamp(11),R=4.3*area(h);sfx("bow",h.x,{pitch:1.5});sfx("splash",q.x,{vol:1.3,pitch:.7});fx.ring(q.x,q.z,R,{school:"rime",dur:.6,fill:true});fx.burst(q.x,.4,q.z,{school:"rime",n:24,speed:8,size:.2,up:6});for(let i=0;i<5;i++){const a=i*TAU/5+.3;fx.burst(q.x+Math.sin(a)*R*.7,.3,q.z+Math.cos(a)*R*.7,{school:"rime",n:7,speed:4,size:.17,up:5})}lit(q.x,q.z,"rime",34,.4,11);NB.render.shake(.24);
      {const sure=isTrue(h,ab);for(const e of C.circle("hero",q.x,q.z,R))C.damage(h,e,260,{school:"rime",ability:ab,knock:3,from:q,forceCrit:sure})}
      C.zone({src:h,x:q.x,z:q.z,r:R,dur:7,every:.5,school:"rime",visual:"field",delay:.1,onTick(l){for(const e of l){C.damage(h,e,20,{school:"rime",ability:ab,kind:"dot"});C.status(e,"hunter_wade",{src:h,dur:.9})}}});
    }},
   {id:"hunter_volley",name:"Nothing Hides",icon:{glyph:"eye",school:"radiant"},school:"radiant",range:14,ult:true,channel:{dur:1.9,tick:.19,move:.4},anim:"channel",
    desc:`Ten beams of ${N(20)}, then the eye opens wide:\n${N(2500)} damage to every foe in sight. For 8 seconds, all heavy attacks are critical.`,
    use(h){
      NB.render.shake(.3);sfx("eye",h.x,{pitch:.7,vol:1.5});const v=h.vars;v.fly=0;const b=v.burr||houndIn(h,.5);C.status(b,"might",{src:h,dur:8});fx.aura(b,{school:"radiant",dur:8,r:.6});fx.column(h.x,h.z,{school:"radiant",dur:.7,r:1});openEye(h,8);
      const obj=EYE(),c=h.cast;v.sky=obj;prop(obj,{dur:3.6,update(p,dt){const on=h.alive&&(p.t<.05||h.cast&&h.cast.ability&&h.cast.ability.ult||v.wide>0);if(v.wide>0)v.wide-=dt;p.k=NB.damp(p.k??0,on?1:0,on?6:10,dt);if(!on&&p.k<.05)return false;obj.position.set(h.x,4.1,h.z-.4);obj.scale.setScalar((v.wide>0?3.3:2.3)*(.3+.7*p.k)*Math.min(1,p.k*4));obj.userData.open(p.k*(1+.06*Math.sin(p.t*22)))}});
    },
    tick(h,aim,ab){
      if(h.vars.fly++>=10)return;const q=aim.clamp(14);let l=C.circle("hero",q.x,q.z,5);if(!l.length){const n=seen(q.x,q.z,12);l=n?[n]:[]}
      const t=l.length?l[h.vars.fly%l.length]:null,to={x:t?t.x:q.x+NB.rand(-2,2),z:t?t.z:q.z+NB.rand(-2,2)};sfx("bowGold",to.x,{vol:.7,pitch:1.1+NB.rand(.2)});
      C.after(.09,()=>{if(t&&t.alive){to.x=t.x;to.z=t.z}const R=1.9*area(h);fx.beam(h.x,4,h.z-.3,to.x,.4,to.z,{school:"radiant",w:.24,dur:.24});for(const e of C.circle("hero",to.x,to.z,R)){C.damage(h,e,20,{school:"radiant",ability:ab,kind:"second",knock:1});h.vars.prey=e}
        fx.burst(to.x,.9,to.z,{school:"radiant",n:16,speed:8,size:.18});fx.ring(to.x,to.z,R,{school:"steel",dur:.3});lit(to.x,to.z,"radiant",26);sfx("arrowHit",to.x,{pitch:.7,vol:1.1})});
    },
    /* the eye opens wide: nobody in sight is left out. A dash only makes it come sooner */
    onEnd(h,ab){
      h.vars.wide=.55;sfx("eye",h.x,{pitch:.5,vol:1.6});fx.ring(h.x,h.z,2,{school:"radiant",dur:.3});
      C.after(.22,()=>{if(!h.alive)return;const l=C.circle("hero",h.x,h.z,14).filter(e=>C.sees(e));l.forEach((e,i)=>{if(i<7){fx.beam(h.x,4.2,h.z-.3,e.x,.6,e.z,{school:"radiant",w:.4,dur:.35});fx.column(e.x,e.z,{school:"radiant",dur:.6,r:.8});fx.explode(e.x,e.z,1.7,{school:"radiant",dur:.4})}C.damage(h,e,2500,{school:"radiant",ability:ab,knock:9})});
        lit(h.x,h.z,"radiant",50,.45,16,3.5);sfx("bell",h.x,{pitch:.6});sfx("slam",h.x);NB.hitstop(.13);NB.render.shake(.95)});
    }}
  ]};
FRESH.hunter=h=>{const v=h.vars;v.prey=null;v.burr=null;v.hop=0;h.y=0;v.sure=null;v.eye=null;v.aimT=v.seeT=-9;houndIn(h,1);if(v.aim>=AIM)showEye(h)};
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="hunter")return;if(e.tgt===h.vars.burr)e.tgt.calm=0});
/* for src/solo/build-hunter.js */
(NB.own=NB.own||{}).hunter={seen,aimUp,showEye,steady,isSure,AIM,FAR,houndIn,see};

/* ================================================================== */
/* JUDGE CUI. Days written on many foes tick away and fill his seals with souls. Souls pay for ghost clerks and for one enormous slow ball of ink.
   Ink that is missing is paid in health, and the days give it back. Ox-Head holds the fork. */
/* ================================================================== */
/* days are damage over time: every hit of his writes half of its damage into the book, and the book collects twice a second. s.owe holds the exact value, the count on the icon is what is still to come */
/* what his build changes (build-warlock.js): pen, back: how strong days are written and how much they heal; line: the share of life at which a name is struck out; heirs: days of the dead go to two foes;
   clerks, most: how many come at once and stay; struck, spent, landed, closed: called after his Q, a soul spent, the Final Notice, the Book */
const OWN=(NB.own=NB.own||{}).warlock={mod:{pen:1,back:1,line:1,heirs:false,clerks:2,most:4},struck:null,spent:null,landed:null,closed:null};
const DAYS=.5,SPAN=6,MOST=480,SOULS=5,PRICE=3,NOTICE=600,NEARNOTICE=200,STAMP=10,FORKHIT=80,FORKALL=110,WRITE=120;
NB.defStatus("warlock_days",{name:"Days",desc:"Takes health twice a second and brings the judge souls.\nIf the foe dies, half of the rest jumps to another.",glyph:"ledger",school:"hollow",dur:SPAN,maxStacks:99999,every:.5,onTick:(e,s)=>elapse(e,s)});
NB.defStatus("warlock_blot",{name:"Slowed",glyph:"tear",school:"hollow",dur:.8,mods:{speed:.65}});
/* one wet stroke of the brush, along +x, length 2 */
const inkStroke=(w=.16)=>{const g=new T.SphereGeometry(1,16,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=w*(1.35-.75*(x+1)/2)*(1+.18*Math.sin(x*9));p.setY(i,p.getY(i)*k+Math.sin(x*2.2)*.05);p.setZ(i,p.getZ(i)*k*.35)}g.computeVertexNormals();return g};
const DROPLET=()=>{const g=new T.Group();g.add(mesh(geo("inkFly",()=>[[inkStroke(.3),"#2a1b45",{r:[0,PI/2,0],s:[.5,1,.5],glow:.5,grad:0}],[inkStroke(.12),"#d9c0ff",{r:[0,PI/2,0],s:[.5,1,.5],p:[0,.06,0],glow:1.6,grad:0}],[new T.SphereGeometry(.07,7,5),"#2a1b45",{p:[.12,.02,-.62],glow:.6}],[new T.SphereGeometry(.045,7,5),"#2a1b45",{p:[-.1,.05,-.8],glow:.6}]]),solid(),false));return g};
/* vermilion seal: a frame with a maze of cuts, faces the camera */
const SEAL=()=>{const g=new T.Group(),ink="#f3d9b8",o=(p,r)=>({p,r:r||[0,0,0],glow:.25,grad:0});g.add(mesh(geo("seal",()=>[[new T.CylinderGeometry(.56,.56,.04,28),"#a82c1b",{r:[PI/2,0,0],glow:.22,grad:0}],[new T.TorusGeometry(.46,.028,6,30),ink,o([0,0,.025])],[new T.TorusGeometry(.25,.045,6,16,PI),ink,o([0,.12,.025],[0,0,PI])],[new T.ConeGeometry(.05,.16,6),ink,o([-.25,.18,.025])],[new T.ConeGeometry(.05,.16,6),ink,o([.25,.18,.025])],[new T.ConeGeometry(.1,.26,5),ink,o([0,-.24,.025],[0,0,PI])]]),solid(),false));g.rotation.x=LEAN;return g};
const LINE=()=>{const g=new T.Group();g.add(mesh(geo("strikeLine",()=>[[inkStroke(.17),"#140d20",{glow:.1,grad:0}],[inkStroke(.09),"#e2543a",{p:[0,.03,.05],glow:1.5,grad:0}]]),solid(),false));g.rotation.x=LEAN;return g};
/* a soul: a small pale flame with a dark heart */
const SOUL=()=>{const g=new T.Group();g.add(mesh(geo("soulFlame",()=>[[lathe([[.01,-.2],[.13,-.1],[.17,.03],[.12,.17],[.05,.34],[.005,.52]],10),"#f0a6d8",{glow:.7,grad:0}],[lathe([[.01,-.13],[.09,-.06],[.115,.03],[.07,.13],[.005,.3]],8),"#fff6ff",{p:[0,0,.08],glow:1.3,grad:0}]]),solid(),false));return g};
/* one enormous ball of ink: a dark heart, wet strokes that run round it, and three souls that would rather not be there */
const INKSUN=()=>{const g=new T.Group(),a=new T.Group(),b=new T.Group(),c=new T.Group();
  g.add(inked("sunCore",()=>[[new T.IcosahedronGeometry(.95,3),"#241022",{glow:.04,grad:.35}]],.05));
  a.add(mesh(geo("sunInk",()=>{const l=[],q=NB.rng(8);for(let i=0;i<13;i++)l.push([new T.TorusGeometry(.97+.03*(i%3),.03+.055*q(),6,20,PI*(.35+q()*.65)),["#ffdcf2","#9a4a8e","#e58ad0","#ffdcf2","#ff6a48"][i%5],{r:[q()*6,q()*6,q()*6],glow:[.9,.25,.5,.9,1][i%5],grad:0}]);return l}),solid(),false));
  b.add(mesh(geo("sunMist",()=>[0,1,2,3,4,5,6,7].map(i=>{const t=i*TAU/8;return[new T.ConeGeometry(.3,1.5+.5*(i%3),7).rotateX(-PI/2-.14).translate(Math.sin(t)*.68,Math.cos(t)*.68,-.85),i%2?"#e08ad8":"#8a3f86",{glow:.45,grad:0}]})),clear(),false));
  for(let i=0;i<3;i++){const o=SOUL();o.position.set(Math.sin(i*TAU/3)*1.42,Math.cos(i*TAU/3)*1.42,.1);o.scale.setScalar(1.25);c.add(o)}
  g.add(a,b,c);Object.assign(g.userData,{a,b,c});return g};
/* a ghost clerk: gauze cap with two long wings, spectacles, a robe that ends in mist, a stamp in one hand and a form in the other */
const CLERKBODY=()=>inked("ghostClerk",()=>{const R="#e3c4d2",R2="#b9789f",D="#22182f",W="#fff3df";return[[lathe([[.005,-.78],[.05,-.55],[.13,-.24],[.2,.02],[.215,.2]],14),R2,{glow:.3,grad:.6}],[lathe([[.215,.18],[.225,.36],[.25,.52],[.2,.62],[.08,.68]],14),R,{glow:.16,grad:.3}],[lathe([[.222,.17],[.245,.22],[.222,.27]],14),"#b8372e",{glow:.25}],[new T.BoxGeometry(.2,.24,.02),"#efe2bd",{p:[0,.42,.235],r:[-.12,0,0],glow:.2,grad:0}],[new T.BoxGeometry(.12,.13,.025),"#b8372e",{p:[0,.42,.243],r:[-.12,0,0],glow:.3,grad:0}],
  [new T.SphereGeometry(.185,12,9),W,{p:[0,.83,.02],s:[.94,1.06,.96],glow:.2,grad:.1}],[new T.CylinderGeometry(.19,.2,.12,12),D,{p:[0,1.01,0]}],[new T.CylinderGeometry(.12,.16,.16,12),D,{p:[0,1.12,-.05]}],...[1,-1].flatMap(q=>[[new T.BoxGeometry(.4,.035,.085),D,{p:[q*.38,1.03,-.06],r:[0,0,q*.09]}],[new T.SphereGeometry(.075,8,6),D,{p:[q*.6,1.05,-.06],s:[1,.35,.8]}],[new T.TorusGeometry(.062,.017,5,12),"#d9a640",{p:[q*.078,.84,.185],glow:.6,grad:0}],[new T.SphereGeometry(.028,6,5),"#1a1026",{p:[q*.078,.835,.185],grad:0}],
    /* wide official sleeves, hands forward */
    [new T.ConeGeometry(.15,.46,9),R,{p:[q*.27,.4,.16],r:[-1.05,0,q*.45],glow:.16,grad:.3}],[new T.SphereGeometry(.05,7,6),W,{p:[q*.35,.33,.38],glow:.2}]]),[new T.ConeGeometry(.045,.2,6),D,{p:[0,.67,.16],r:[PI+.2,0,0]}],[new T.BoxGeometry(.17,.12,.17),"#c0392b",{p:[.36,.27,.44],glow:.4}],[new T.CylinderGeometry(.035,.045,.14,7),"#6fb596",{p:[.36,.4,.44],glow:.2}],[new T.BoxGeometry(.22,.3,.02),"#f0e2ba",{p:[-.37,.38,.44],r:[-.5,.2,0],glow:.35,grad:0}],...[0,1,2].map(i=>[new T.BoxGeometry(.025,.19,.012),"#2a1b2c",{p:[-.43+i*.06,.39,.455],r:[-.5,.2,0],grad:0}])]},.02);
/* the body of a clerk with just enough manners for the engine */
const CLERK=()=>{const root=new T.Group(),b=CLERKBODY();root.add(b);let t=NB.rand(0,6),hit=0,k=0;return{root,play(n){if(n==="throw")hit=.34},hit(){},appear(){},dispose(){},socket(n,v){return v.set(root.position.x,1.2,root.position.z)},
  update(dt,e){t+=dt;hit=Math.max(0,hit-dt);k=NB.damp(k,e&&e.alive?1:0,e&&e.alive?9:14,dt);const w=Math.sin((1-hit/.34)*PI)*(hit>0?1:0);b.position.set(0,1.02+Math.sin(t*2.4)*.09-w*.12,w*.35);b.rotation.set(.1+w*.55,Math.sin(t*1.3)*.12,Math.sin(t*1.9)*.07);b.scale.setScalar(Math.max(.01,1.12*k))}}};
/* Ox-Head's iron fork: two long tines, planted upright, origin at the tips */
const FORK=()=>{const g=new T.Group();g.add(inked("oxFork",()=>[[new T.CylinderGeometry(.07,.08,2.4,8),"#5a2620",{p:[0,2.6,0]}],[new T.TorusGeometry(.62,.085,7,20,PI),"#59626e",{p:[0,1.02,0],r:[PI,0,0]}].map((v,i)=>i===2?{p:[0,1.35,0],r:[0,0,0],glow:.12}:v),...[1,-1].map(s=>[new T.CylinderGeometry(.085,.075,1,7),"#59626e",{p:[s*.62,.86,0],glow:.12}]),...[1,-1].map(s=>[new T.ConeGeometry(.095,.5,7),"#c9d2dc",{p:[s*.62,.16,0],r:[PI,0,0],glow:.35}]),...[1.6,1.9,3.7].map(y=>[new T.TorusGeometry(.1,.035,6,12),"#c9963f",{p:[0,y,0],r:[PI/2,0,0],glow:.3}]),...[0,1,2,3].map(i=>[new T.TorusGeometry(.085,.024,5,10),"#8b949a",{p:[.1+.05*i,1.75-.15*i,.08],r:[i%2*1.5,.4,0]}])]));return g};
/* the Book, open and flat, half width 1; covers hinge on the spine */
const BOOK=()=>{
  const g=new T.Group(),side=s=>{const c=new T.Group(),m=inked("bookHalf"+s,()=>{const q=NB.rng(21+s),l=[[new T.BoxGeometry(1.04,.05,1.5),"#5e1220",{p:[s*.52,-.03,0]}],[new T.BoxGeometry(.96,.06,1.38),"#d9c391",{p:[s*.49,.02,0],glow:.1,grad:0}],...[-1,1].map(z=>[new T.BoxGeometry(.17,.07,.17),"#c9963f",{p:[s*.96,-.02,z*.68],glow:.4}]),[new T.BoxGeometry(.012,.064,1.3),"#b0453a",{p:[s*.08,.022,0],glow:.5,grad:0}]];
    for(let i=0;i<9;i++){let z=-.6;const end=.12+q()*.46,red=i===4;while(z<end){const h=.018+q()*.05,w=.012+q()*.022;l.push([new T.BoxGeometry(w,.012,h),red?"#b0301e":"#2a1b2c",{p:[s*(.15+i*.092)+(q()-.5)*.02,.055,z],r:[0,(q()-.5)*.7,0],glow:red?.6:.02,grad:0}]);if(q()>.45)l.push([new T.BoxGeometry(.045,.012,.012),red?"#b0301e":"#2a1b2c",{p:[s*(.15+i*.092),.055,z-h*.5],r:[0,(q()-.5)*.4,0],glow:red?.6:.02,grad:0}]);z+=h+.022+q()*.02}}
    return l},.03);c.add(m);g.add(c);return c};
  g.userData.half=[side(1),side(-1)];return g;
};
const LEAFLET=()=>{const g=new T.Group();g.add(mesh(geo("bookPage",()=>[[new T.BoxGeometry(.42,.6,.02),"#f0e2ba",{glow:.4,grad:0}],...[0,1,2].map(i=>[new T.BoxGeometry(.05,.34+.05*(i%2),.03),i===1?"#b0301e":"#2a1b2c",{p:[-.12+i*.12,.03,0],glow:i===1?.8:.05,grad:0}])]),solid(),false));return g};
const owes=t=>{const s=C.has(t,"warlock_days");return s?s.owe||0:0};
const count=s=>{s.stacks=Math.max(1,Math.round(s.owe*NB.NUM))};
function write(h,t,n,raw){
  if(!t||!t.alive||!(n>0))return;let s=C.has(t,"warlock_days");
  if(!s){s=C.status(t,"warlock_days",{src:h});if(!s)return;s.owe=0}
  const pen=OWN.mod.pen;s.owe=Math.max(s.owe,Math.min(MOST*pen*Math.max(1,h.mods.dmg),s.owe+(raw?n:n*pen)));s.t=s.dur=SPAN;count(s);t.owed=s;if(OWN.wrote)OWN.wrote(h,t,raw?n:n*pen);struckOut(t,s);
}
/* the book collects: what is left is spread evenly over the time that is left */
function elapse(t,s){
  const h=NB.hero;if(!h||h.cls!=="warlock"||!t.alive||s.called)return;struckOut(t,s);if(s.called||!(s.owe>0))return;
  const n=Math.min(s.owe,s.owe*.5/(Math.max(0,s.t)+.5)*(OWN.mod.fly&&C.has(t,"warlock_aged")?3:1)),v=h.vars;s.owe-=n;count(s);v.back+=n*.05*OWN.mod.back;v.due+=.14;v.from=t;C.damage(h,t,n,{school:"hollow",kind:"dot",status:"warlock_days",crit:-9});
}
/* souls: a small flame flies from the foe to him, and the seals above the bar fill up */
function soulIn(h,n,from){
  const v=h.vars,a=Math.floor(v.souls+.001);v.souls=Math.min(SOULS,v.souls+n);if(Math.floor(v.souls+.001)<=a)return;sfx("drain",h.x,{vol:.3,pitch:1.6});if(!from)return;
  const o=SOUL(),x=from.x,z=from.z,q=NB.rand(-1.6,1.6);prop(o,{dur:.55,end(){if(h.alive)fx.burst(h.x,1.3,h.z,{school:"hollow",n:6,speed:3,size:.12})},update(p){const k=p.t/.55,e=k*k;o.position.set(NB.lerp(x,h.x,e)+Math.sin(k*PI)*q,1.2+Math.sin(k*PI)*1.3,NB.lerp(z,h.z,e));o.scale.setScalar(1.15-.4*k)}});
}
/* twice a second: the days pay him back a little health and fill the seals, never faster than one soul in 1.7 seconds */
function harvest(h,dt){
  const v=h.vars;v.beat-=dt;if(v.beat>0)return;v.beat=.5;if(v.due>0){soulIn(h,Math.min(.3,v.due),v.from&&!v.from.gone?v.from:null);v.due=0}if(v.back>0){if(h.hp<h.maxHp)C.heal(h,h,Math.min(2.2*OWN.mod.back,v.back),{quiet:true});v.back=0}v.from=null;
}
/* the souls he owns walk round him */
function followers(h){
  const v=h.vars;if(v.ring&&!v.ring.gone)return;const g=new T.Group(),l=[];for(let i=0;i<SOULS;i++){const o=SOUL();g.add(o);l.push(o);o.userData.k=0}
  v.ring=prop(g,{dur:9999,update(p,dt){if(h!==NB.hero||!h.alive)return false;const n=Math.floor(v.souls+.001);g.position.set(h.x,h.y||0,h.z);for(let i=0;i<SOULS;i++){const o=l[i],a=p.t*1.1+i*TAU/SOULS;o.userData.k=NB.damp(o.userData.k,i<n?1:0,9,dt);o.visible=o.userData.k>.03;o.position.set(Math.sin(a)*.95,.75+Math.sin(p.t*2.3+i*2)*.12,Math.cos(a)*.95);o.scale.setScalar(.62*o.userData.k+.001)}}});
}
const DROP=12,CHAIN=9;
/* the brush drips while he reads out a name */
const drip=(h,t)=>{const p=tiny(h,t,DROP,{visual:"bolt"}),d=DROPLET();d.rotation.order="YXZ";d.scale.setScalar(.65);sfx("brush",h.x,{vol:.5,pitch:1.35});carry(p,d,(o,s)=>o.rotation.set(0,p.ang,Math.sin(s*20)*.5))};
/* every hit of his own hand writes its damage into the book; what the book itself collects is never written again */
let reading=false;
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="warlock"||reading||e.src!==h||e.tgt.team!=="foe"||!e.ability||e.kind==="dot"||e.kind==="days"||e.kind==="boon")return;write(h,e.tgt,e.amount*DAYS)});
const collect=f=>{reading=true;try{f()}finally{reading=false}};
/* take the days out of the book and return their sum */
const settle=t=>{const n=owes(t);t.owed={owe:0};const s=C.has(t,"warlock_days");if(s)t.statuses.splice(t.statuses.indexOf(s),1);return n};
/* signature: when the days written reach the life that is left, the name is struck out at once */
function struckOut(t,s){
  const h=NB.hero;if(!h||h.cls!=="warlock"||s.called||!t.alive||t.hp<=0||t.inv>0||s.owe+.05<(t.hp+t.shield)*OWN.mod.line)return;s.called=true;
  C.after(.16,()=>{
    if(!t.alive||t.gone||!C.has(t,"warlock_days"))return;const n=settle(t),x=t.x,z=t.z,y=(t.h||1.8)*.6,obj=LINE(),b=h.vars.creditor;
    prop(obj,{dur:.55,update(p){const f=Math.min(1,p.t/.09),k=Math.max(1,t.r*1.5)*Math.min(1,(p.dur-p.t)*6);obj.scale.set(1.3*f*k,k,k);obj.rotation.z=-.16;obj.position.set(x-(1-f)*1.2,y,z+.45)}});
    if(b){b.model.play("attack1",{dur:.3});b.face=NB.ang(b,t)}sfx("brush",x,{pitch:.8,vol:1.2});NB.emit("execute",{tgt:t});collectFx(h,t,n);fx.ring(x,z,1.8,{school:"hollow",dur:.3});
    C.damage(h,t,Math.max(n,(t.hp+t.shield)*1.12),{school:"hollow",kind:"days",tags:["days"],crit:-9});
  });
}
/* Ink that is missing is paid in health */
function borrow(h,n){
  n=Math.min(Math.round(n),Math.floor(h.hp-1));if(n<1)return;h.hp-=n;fx.burst(h.x,1.2,h.z,{school:"ember",n:8,speed:4,size:.14});sfx("drain",h.x,{vol:.5});
}
function collectFx(h,t,n){
  const k=NB.clamp(n/60,.4,1.6),b=h.vars.creditor;fx.burst(t.x,1.2,t.z,{school:"hollow",n:Math.round(10*k)+4,speed:6,size:.17});fx.burst(t.x,1.4,t.z,{school:"ember",n:Math.round(6*k),speed:7,size:.12,up:4});
  if(b)fx.beam(b.x,1.6,b.z,t.x,1.1,t.z,{school:"hollow",w:.14,dur:.25});lit(t.x,t.z,"hollow",16+14*k);sfx("chainGhost",t.x,{vol:.8,pitch:1.1-.2*k});
}
/* days outlive their owner: half passes to the nearest foe */
NB.on("death",e=>{
  const h=NB.hero;if(!h||h.cls!=="warlock"||e.ent.team!=="foe"||!h.vars.creditor)return;const s=e.ent.owed;e.ent.owed=null;if(!s)return;soulIn(h,1,e.ent);const n=s.owe||0;if(n<4)return;
  const two=OWN.mod.heirs,t=seen(e.ent.x,e.ent.z,9,[e.ent]),u=t&&two?seen(e.ent.x,e.ent.z,9,[e.ent,t]):null;if(!t)return;const pass=(t,n)=>{write(h,t,n,true);fx.beam(e.ent.x,1,e.ent.z,t.x,1.2,t.z,{school:"hollow",w:two?.2:.1,dur:.35});if(two)fx.ring(t.x,t.z,1.2,{school:"hollow",dur:.3})};pass(t,two&&!u?n:n*.5);if(u)pass(u,n*.5);sfx("page",t.x,{vol:.6,pitch:1.2});
});
/* a skill that costs souls. Struck True it is free */
const soulful=(n,extra)=>(h,ab)=>h.vars.souls>=n-.001||h.proc&&ab&&h.proc.slot===ab.slot?extra?extra(h,ab):true:`Needs ${n} souls`;
const spend=(h,ab,n)=>{if(isTrue(h,ab))return true;if(h.vars.souls<n-.001)return false;h.vars.souls=Math.max(0,h.vars.souls-n);if(OWN.spent)OWN.spent(h,n);return true};
/* the souls a Final Notice takes that wants them all, and how big the ball gets */
const paid=(h,ab)=>Math.max(h.proc&&h.proc.slot===ab.slot||isTrue(h,ab)?PRICE:1,Math.min(SOULS,Math.floor(h.vars.souls+.001))),ballOf=(h,ab)=>ab.all?.68+.12*paid(h,ab):1;
/* ghost clerks: they float beside him and stamp whatever is not dead yet */
function clerkAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h||!h.alive)return;const a=h.face+(e.seat%2?1:-1)*(1.75+.5*(e.seat>>1)),d=1.7+.35*(e.seat>>1),x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d,q=Math.hypot(x-e.x,z-e.z);if(q>.2)C.moveTo(e,x,z,Math.min(1,q/1.5));
  const l=NB.lock,t=l&&l.alive&&C.sees(l)&&NB.dist(e,l)<15?l:seen(e.x,e.z,13);e.face=NB.turn(e.face,t?NB.ang(e,t):h.face,9*dt);e.note-=dt;if(!t||e.note>0)return;e.note=1.05;e.model.play("throw");sfx("paper",e.x,{vol:.35,pitch:1.3});stampAt(e,t);if(OWN.stamped)OWN.stamped(e,t);
}
/* one stamp, by air mail */
function stampAt(e,t,n=STAMP){
  const p=C.shoot({src:e,x:e.x,z:e.z,ang:NB.ang(e,t),speed:19,r:.3,range:17,homing:9,target:t,school:"ember",visual:"bolt",onHit(f){C.damage(e,f,n,{school:"hollow",kind:"second"});fx.burst(f.x,1.2,f.z,{school:"ember",n:6,speed:4,size:.12})}}),o=SEAL();carry(p,o,(o,s)=>{o.scale.setScalar(.55);o.rotation.z=s*11});
}
function callClerks(h,k=OWN.mod.clerks){
  const l=NB.ents.filter(e=>e.clerk&&e.alive);while(l.length>Math.max(OWN.mod.most,OWN.mod.clerks*2,k)-k)C.remove(l.shift());
  for(let i=0;i<k;i++){let seat=0;while(l.some(e=>e.seat===seat))seat++;const a=h.face+(seat%2?1:-1)*(1.75+.5*(seat>>1)),x=h.x+Math.sin(a)*1.7,z=h.z+Math.cos(a)*1.7,e=C.minion({name:"Ghost Clerk",type:"clerk",clerk:true,seat,x,z,face:h.face,model:CLERK(),hp:9999,maxHp:9999,r:.3,h:1.6,speed:8,dur:12,note:.35+.5*i,untargetable:true,ghost:true,flying:true,ai:clerkAi});l.push(e);fx.column(x,z,{school:"hollow",dur:.45,r:.45});fx.burst(x,1,z,{school:"hollow",n:12,speed:4,size:.16,up:3})}
  sfx("summon",h.x,{vol:.8});
}
/* spells paid in Ink; what is missing costs health, 1 for 8 Ink. A skill that is Struck True is free */
const ink=n=>(h,ab)=>{const miss=Math.max(0,n-h.res);ab.short=miss;return n-miss};
const canPay=n=>(h,ab)=>h.proc&&ab&&h.proc.slot===ab.slot||h.hp>Math.max(0,n-h.res)/8+15?true:"Not enough health";
const overdraw=(h,ab)=>{const n=ab.short||0;ab.short=0;if(n>0&&!isTrue(h,ab))borrow(h,n/8)};
function oxAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h||!h.alive)return;e.note-=dt;e.busy-=dt;e.grow=NB.damp(e.grow,e.big>0?e.bigK||2.3:1,e.big>0?12:7,dt);e.big-=dt;e.model.root.scale.setScalar(e.grow);
  /* he runs with lowered horns, through everybody */
  if(e.run){const q=e.run;q.t+=dt;const k=NB.clamp(q.t/q.dur,0,1);e.x=NB.lerp(q.x,q.x1,k);e.z=NB.lerp(q.z,q.z1,k);e.face=q.a;if(k>=1)e.run=null;return}
  if(e.busy>0)return;
  if(e.goal){e.speed=20;e.goal.t-=dt;if(e.goal.t<=0)e.goal=null;else{if(Math.hypot(e.goal.x-e.x,e.goal.z-e.z)>.4)C.moveTo(e,e.goal.x,e.goal.z);return}}
  const a=h.face+2.3,x=h.x+Math.sin(a)*1.6,z=h.z+Math.cos(a)*1.6,q=Math.hypot(x-e.x,z-e.z);e.speed=9;if(q>.25)C.moveTo(e,x,z,Math.min(1,q/1.6));e.face=NB.turn(e.face,h.face,6*dt);
  if(e.note<=0){
    let t=null,m=10;for(const f of NB.ents)if(f.alive&&f.team==="foe"&&!f.untargetable&&!C.has(f,"warlock_days")&&C.sees(f)){const d=NB.dist(h,f);if(d<m){m=d;t=f}}
    /* everybody has days already: he throws his chain at the foe that is meant, for a little damage of his own */
    const k=t?null:NB.lock&&NB.lock.alive&&C.sees(NB.lock)&&NB.dist(h,NB.lock)<13?NB.lock:null;if(!t&&!k){e.note=.4;return}t=t||k;e.note=k?1.8:2.4;e.face=NB.ang(e,t);e.model.play("throw",{dur:.4});sfx("chainGhost",e.x,{vol:.4,pitch:1.4});
    C.shoot({src:e,x:e.x,z:e.z,ang:e.face,speed:15,r:.3,range:16,homing:9,target:t,school:"hollow",visual:"chain",onHit(f){if(k)C.damage(e,f,CHAIN,{school:"hollow",kind:"second"});else write(h,f,12);fx.burst(f.x,1.2,f.z,{school:"hollow",n:5,speed:3,size:.1})}});
  }
}
/*FORMS>*/
/* ---- his light and heavy blows: 12 strings, 6 answers to a skill, 3 hidden arts ---- */
const WL={L:14,LL:15,LLL:10,LLLL:50,H:95,HH:102,HHH:215,LH:138,LLH:202,LLLH:305,HL:50,HHL:95,"2L":270,"2H":435,"3L":265,"3H":445,"4L":262,"4H":455,A1:850,A2:900,A3:240};
const wlHit=(h,t,dmg,ab,o)=>t&&t.alive?C.damage(h,t,dmg,Object.assign({school:ab.school||"hollow",ability:ab},o)):0;
const wlBlast=(h,ab,x,z,R,dmg,o={},each)=>{const l=C.circle("hero",x,z,R*area(h));for(const e of l){wlHit(h,e,dmg,ab,Object.assign({knock:5,from:{x,z}},o));if(each&&e.alive)each(e)}return l};
/* the days of a foe fall due in the same blow. Nothing of it is written again */
const wlDue=(h,ab,l,dmg,o)=>{let sum=0;for(const e of l){const n=settle(e);sum+=n;collectFx(h,e,n+10);collect(()=>wlHit(h,e,(typeof dmg==="function"?dmg(e):dmg)+n,ab,Object.assign({crit:-9},o)))}if(sum>0)C.heal(h,h,sum*.1,{ability:ab});return sum};
const wlOx=h=>{const b=h.vars.creditor;return b&&b.alive&&!b.gone?b:null};
/* Ox-Head stands at a place now, large, and looks at a point */
const wlCall=(h,x,z,to,k,sec)=>{const b=wlOx(h);if(!b)return null;fx.burst(b.x,1,b.z,{school:"hollow",n:8,speed:4,size:.15});b.x=x;b.z=z;b.goal={x,z,t:sec};b.big=sec;b.bigK=k;b.grow=Math.max(b.grow,k*.6);b.face=NB.ang(b,to);fx.burst(x,1.2,z,{school:"hollow",n:12,speed:5,size:.2});return b};
/* a flying drop of ink */
const wlDrop=(p,s)=>{const d=DROPLET();d.rotation.order="YXZ";d.scale.setScalar(s);return carry(p,d,(o,t)=>o.rotation.set(0,p.ang,Math.sin(t*20)*.5))};
const wlSoft=(p,big)=>fx.burst(p.x,1.1,p.z,{school:"hollow",n:big?12:6,speed:big?6:4,size:big?.17:.12});
/* something that comes in during the wind-up: pose(o,k,out) with k 0 to 1 at the hit and on */
const wlProp=(h,q,o,stay,pose)=>{const on=huOn(h),W=h.formHit;pose(o,0,1);return prop(o,{dur:W+stay,update(p){if(p.t<W){if(!on())return false;if(q)q.now()}pose(o,p.t/W,NB.clamp((p.dur-p.t)*5,0,1),p.t-W)}})};

/* a brush as tall as a house: the wet tip at the origin, the handle upwards */
const wlBrush=()=>inked("wlBrush",()=>[[lathe([[.005,0],[.07,.14],[.19,.42],[.25,.7],[.22,.98]],12),"#1d1328",{glow:.12,grad:0}],[lathe([[.225,.9],[.24,1.02],[.2,1.2]],12),"#e6d6b2",{glow:.15}],[new T.CylinderGeometry(.2,.21,.26,12),"#c9963f",{p:[0,1.3,0],glow:.35}],[new T.CylinderGeometry(.13,.15,2.4,10),"#7c2433",{p:[0,2.6,0]}],...[1.75,2.5,3.2].map(y=>[new T.TorusGeometry(.145,.026,6,14),"#c9963f",{p:[0,y,0],r:[PI/2,0,0],glow:.3}]),[new T.SphereGeometry(.17,10,8),"#c9963f",{p:[0,3.86,0],glow:.35}],[new T.TorusGeometry(.14,.03,6,12),"#b4303a",{p:[0,4.1,0]}]],.03);
/* a seal of red stone, base at the origin, with a jade knob to hold it by */
const wlBlock=()=>inked("wlBlock",()=>[[new T.BoxGeometry(2.3,1,2.3),"#b5301f",{p:[0,.55,0]}],[new T.BoxGeometry(2.5,.16,2.5),"#7d1d14",{p:[0,.08,0]}],[new T.BoxGeometry(1.9,.18,1.9),"#cf4a34",{p:[0,1.1,0]}],...[1,-1].flatMap(a=>[[new T.BoxGeometry(1.5,.09,.05),"#f0cf9a",{p:[0,.72,a*1.16],glow:.3,grad:0}],[new T.BoxGeometry(1.1,.09,.05),"#f0cf9a",{p:[a*.1,.5,a*1.16],glow:.3,grad:0}],[new T.BoxGeometry(1.5,.09,.05),"#f0cf9a",{p:[0,.3,a*1.16],glow:.3,grad:0}]]),[new T.SphereGeometry(.52,12,9),"#6fb596",{p:[0,1.5,-.1],s:[.95,.8,1.2]}],[new T.SphereGeometry(.36,11,8),"#7cc4a4",{p:[0,1.92,.42]}],...[1,-1].flatMap(s=>[[new T.SphereGeometry(.12,8,6),"#5a9c80",{p:[s*.26,2.18,.36]}],[new T.SphereGeometry(.05,6,5),"#ffe7a0",{p:[s*.14,1.98,.74],glow:1}]])],.035);
/* the print it leaves */
const wlPrint=()=>{const g=new T.Group();g.add(mesh(geo("wlPrint",()=>{const c="#b8331f",o=(x,z,w,d)=>[new T.BoxGeometry(w,.03,d),c,{p:[x,0,z],glow:.45,grad:0}];return[o(0,-1.05,2.3,.16),o(0,1.05,2.3,.16),o(-1.07,0,.16,2.1),o(1.07,0,.16,2.1),o(0,-.6,1.5,.17),o(-.2,-.15,1.1,.17),o(0,.3,1.5,.17),o(.45,.68,.17,.5),o(-.45,.68,.17,.5),o(0,.02,.17,1.3)]}),solid(),false));return g};
/* a frame with nine rods: the beads are one mesh, so that they can slide */
const wlAbacus=()=>{const g=new T.Group(),W="#6d2a22",G="#c9963f";g.add(inked("wlAbFrame",()=>[...[.12,2.05,2.9].map(y=>[new T.BoxGeometry(5.2,.2,.3),W,{p:[0,y,0]}]),...[1,-1].map(s=>[new T.BoxGeometry(.24,3.1,.34),W,{p:[s*2.55,1.5,0]}]),...[1,-1].flatMap(s=>[.12,2.9].map(y=>[new T.BoxGeometry(.4,.34,.4),G,{p:[s*2.52,y,0],glow:.3}])),...[0,1,2,3,4,5,6,7,8].map(i=>[new T.CylinderGeometry(.03,.03,2.8,6),"#d9c391",{p:[-2.12+i*.53,1.5,0],glow:.2}])],.035));
  const b=inked("wlAbBeads",()=>{const q=NB.rng(4),l=[];for(let i=0;i<9;i++){const n=2+Math.floor(q()*3);for(let k=0;k<4;k++)l.push([new T.SphereGeometry(.24,10,7),k<n?"#2f2440":"#8f2c24",{p:[-2.12+i*.53,.42+k*.27+(k>=n?.36:0),0],s:[1,.55,1],glow:.12}]);l.push([new T.SphereGeometry(.24,10,7),"#d9a640",{p:[-2.12+i*.53,2.28+(q()>.5?.3:0),0],s:[1,.55,1],glow:.35}])}return l},.028);g.add(b);g.userData.beads=b;return g};
const wlPot=()=>inked("wlPot",()=>[[lathe([[.01,0],[.5,.04],[.78,.3],[.8,.6],[.55,.85],[.42,.92],[.5,1.02],[.4,1.02],[.34,.9]],14),"#3a2f4a"],[new T.CylinderGeometry(.38,.38,.05,14),"#c03a22",{p:[0,.94,0],glow:.8,grad:0}],[new T.TorusGeometry(.8,.05,6,18),"#c9963f",{p:[0,.47,0],r:[PI/2,0,0],glow:.35}],...[1,-1].map(s=>[new T.TorusGeometry(.16,.045,6,12),"#c9963f",{p:[s*.82,.62,0],glow:.35}])],.03);
/* the gate everybody passes once: two posts, a black roof, two red doors on hinges, nothing behind them */
const wlGate=()=>{const g=new T.Group(),R="#8c2320",B="#2b2433",G="#d3a044";g.add(inked("wlGate",()=>[...[1,-1].flatMap(s=>[[new T.CylinderGeometry(.28,.34,4.6,10),R,{p:[s*2.1,2.3,0]}],[new T.CylinderGeometry(.42,.48,.4,10),"#5b5560",{p:[s*2.1,.2,0]}],[new T.TorusGeometry(.33,.07,6,16),G,{p:[s*2.1,3.7,0],r:[PI/2,0,0],glow:.35}],[new T.ConeGeometry(.3,1.1,6),B,{p:[s*3.35,5.42,0],r:[0,0,-s*1.05]}],[new T.SphereGeometry(.24,9,7),"#f0a54a",{p:[s*2.85,3.9,.25],s:[1,1.25,1],glow:1.1,grad:0}]]),[new T.BoxGeometry(5.2,.5,.6),R,{p:[0,4.3,0]}],[new T.BoxGeometry(6.4,.28,1.5),B,{p:[0,4.85,0]}],[new T.BoxGeometry(5.4,.4,1),B,{p:[0,5.15,0]}],[new T.BoxGeometry(4,.32,.55),B,{p:[0,5.46,0]}],[new T.BoxGeometry(1.7,.72,.16),"#1c1624",{p:[0,4.3,.36]}],[new T.TorusGeometry(.25,.05,6,16),G,{p:[0,4.3,.46],glow:.8}],[new T.BoxGeometry(4,4.1,.1),"#0b0710",{p:[0,2.05,-.25],glow:.05,grad:0}]],.04));
  const d=s=>{const c=new T.Group();c.position.set(s*1.85,0,.1);c.add(inked("wlDoor"+s,()=>{const l=[[new T.BoxGeometry(1.84,4,.16),"#a12b22",{p:[-s*.92,2.02,0]}],[new T.TorusGeometry(.17,.05,6,14),G,{p:[-s*1.55,1.95,.14],glow:.6}]];for(let y=0;y<4;y++)for(let x=0;x<3;x++)l.push([new T.SphereGeometry(.09,7,5),G,{p:[-s*(.4+x*.48),.55+y*.95,.1],glow:.5}]);return l},.03));g.add(c);return c};g.userData.doors=[d(1),d(-1)];return g};
/* it turns for everybody: rim, hub and eight spokes, axle along x, the ground at y 0 */
const wlWheel=()=>{const g=new T.Group(),w=new T.Group();w.position.y=1.9;w.add(inked("wlWheel",()=>[[new T.TorusGeometry(1.65,.2,8,36),"#8c2320",{r:[0,PI/2,0]}],[new T.TorusGeometry(1.88,.07,6,36),"#d9a640",{r:[0,PI/2,0],glow:.45}],[new T.TorusGeometry(1.32,.06,6,30),"#d9a640",{r:[0,PI/2,0],glow:.45}],[new T.CylinderGeometry(.36,.36,.62,14),"#d9a640",{r:[0,0,PI/2],glow:.35}],[new T.CylinderGeometry(.16,.16,.9,10),"#2b2433",{r:[0,0,PI/2]}],...[0,1,2,3,4,5,6,7].flatMap(i=>{const a=i*TAU/8;return[[new T.CylinderGeometry(.075,.1,1.25,7),"#b4483a",{p:[0,Math.cos(a)*.85,Math.sin(a)*.85],r:[a,0,0]}],[new T.SphereGeometry(.17,8,6),i%2?"#b79cff":"#ffce62",{p:[0,Math.cos(a)*1.65,Math.sin(a)*1.65],s:[1.5,1,1],glow:.9}]]})],.035));g.add(w);g.userData.w=w;return g};
/* the mirror that shows what everybody did, facing +z */
const wlMirror=()=>{const g=new T.Group(),G="#c9963f";g.add(inked("wlMirror",()=>[[new T.TorusGeometry(1.75,.24,9,34),G,{p:[0,2.5,0],glow:.25}],[new T.TorusGeometry(1.45,.07,6,30),"#7c2433",{p:[0,2.5,.1]}],[new T.CylinderGeometry(1.55,1.55,.1,30),"#4a3a72",{p:[0,2.5,-.06],r:[PI/2,0,0],glow:.3,grad:0}],...[0,1,2,3,4,5,6,7].map(i=>{const a=i*TAU/8;return[new T.ConeGeometry(.17,.55,6),G,{p:[Math.sin(a)*2.15,2.5+Math.cos(a)*2.15,0],r:[0,0,-a],glow:.35}]}),...[1,-1].flatMap(s=>[[new T.CylinderGeometry(.11,.15,2.4,8),"#5e2a28",{p:[s*1.5,.65,-.1],r:[0,0,s*.5]}],[new T.SphereGeometry(.2,9,7),G,{p:[s*2.05,.12,0],glow:.3}]]),[new T.BoxGeometry(3.6,.2,.6),"#5e2a28",{p:[0,.1,0]}]],.035));
  const f=mesh(geo("wlGlass",()=>[[new T.CylinderGeometry(1.4,1.4,.05,30),"#e8dcff",{r:[PI/2,0,0],glow:1.1,grad:0}]]),clear(),false);f.position.set(0,2.5,.12);g.add(f);g.userData.glass=f;return g};
/* one wet stroke along the floor, from the hero outwards */
const wlFloor=()=>{const g=new T.Group();g.add(mesh(geo("wlFloor",()=>[[inkStroke(.5),"#150d22",{glow:.06,grad:0}],[inkStroke(.16),"#7a5ad0",{p:[0,.05,.12],glow:.7,grad:0}],[inkStroke(.1),"#7a5ad0",{p:[-.2,.05,-.16],s:[.7,1,1],glow:.6,grad:0}]]),solid(),false));return g};

NB.forms.warlock={moves:{
 /* first strokes everybody learns: the dot, the line */
 L:{name:"The Dot",desc:`A drop of ink for ${N(WL.L)}.`,w:1,wind:.1,chain:.32,lock:.42,range:15,move:.7,anim:"attack1",use(h,aim,ab){const m=mouth(h,aim.ang);sfx("brush",h.x,{vol:.8,pitch:1.1*NB.rand(.95,1.05)});wlDrop(C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:26,r:.32,school:"hollow",visual:"bolt",dmg:WL.L,knock:1.5,ability:ab,onHit(t,p){wlSoft(p)}},flight(h,ab,aim))),1)}},
 LL:{name:"The Line",desc:`A flying line of ink for ${N(WL.LL)}. It cuts through three foes.`,w:1,wind:.1,chain:.32,lock:.42,range:15,move:.7,anim:"attack2",use(h,aim,ab){const m=mouth(h,aim.ang);sfx("brush",h.x,{vol:.85,pitch:.95});C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:25,r:.62,pierce:2,school:"hollow",visual:"wave",dmg:WL.LL,knock:2,ability:ab,onHit(t,p){wlSoft(p)}},flight(h,ab,aim)))}},
 LLL:{name:"Three Loose Pages",desc:`Three pages fly in from the sides, ${N(WL.LLL)} each.`,w:1,wind:.12,chain:.36,lock:.46,range:15,move:.6,anim:"attack3",use(h,aim,ab){const m=mouth(h,aim.ang);sfx("page",h.x,{pitch:1.15});for(const s of[-1,0,1])C.shoot(Object.assign({src:h,x:m.x,z:m.z,speed:s?26:23,r:.26,school:"hollow",visual:"paper",dmg:WL.LLL,knock:1,ability:ab,onHit(t,p){wlSoft(p);sfx("paper",t.x,{vol:.5})}},flight(h,ab,aim),{ang:aim.ang+s*.75,homing:aim.target?s?11:4:0}))}},
 LLLL:{name:"Red Stamp",desc:`His seal lands on the foe for ${N(WL.LLLL)}. Approved.`,w:2,wind:.18,chain:.48,lock:.62,range:15,move:.4,anim:"heavy1",start(h,aim,ab,c){const q=huGoal(h,aim,c,15),s=SEAL();sfx("brush",h.x,{pitch:.8});wlProp(h,q,s,.4,(o,k,out)=>{const f=Math.min(1,k),t=q.t;o.position.set(q.x,(t&&t.h||1.8)*.62+(1-f*f)*3.4,q.z+.55);o.rotation.z=-.12+(1-f)*.6;o.scale.setScalar(Math.max(.01,1.35*(k<1?1.5-.5*f:1+.16*Math.max(0,1.4-k))*out))})},
  use(h,aim,ab,c){const q=c.goal.now();if(q.t)wlHit(h,q.t,WL.LLLL,ab,{knock:7});else wlBlast(h,ab,q.x,q.z,1,WL.LLLL);sfx("stamp",q.x,{vol:1.1});fx.ring(q.x,q.z,1.5,{school:"ember",dur:.25});fx.burst(q.x,1.1,q.z,{school:"ember",n:12,speed:6,size:.15});lit(q.x,q.z,"ember",20);NB.render.shake(.16)}},
 H:{name:"One Broad Stroke",desc:`Ink runs across the floor: ${N(WL.H)} to all foes in a line. It stays wet and slows.`,w:3,wind:.34,chain:.86,lock:1.05,range:14,move:.2,anim:"heavy2",start(h){sfx("brush",h.x,{pitch:.55,vol:1.2});fx.ring(h.x,h.z,1.2,{school:"hollow",dur:.3})},
  use(h,aim,ab){const L=Math.max(5,reach(h.x,h.z,aim.ang,14)),s=Math.sin(aim.ang),k=Math.cos(aim.ang),V=46,o=wlFloor(),b=wlBrush(),x=h.x,z=h.z,a=aim.ang;o.rotation.y=a-PI/2;b.rotation.order="YXZ";const g=new T.Group();g.add(o,b);sfx("wave",h.x,{vol:.6,pitch:.8});sfx("brush",h.x,{pitch:.7,vol:1.3});
   huClear(h,ab,p=>{const u=p.x-x,w=p.z-z,d=u*s+w*k;return d>0&&d<L&&Math.abs(u*k-w*s)<1.5});const wet=()=>{for(const e of C.line("hero",x,z,a,L,1.8*area(h)))C.status(e,"warlock_blot",{src:h})};for(let i=1;i<6;i++)C.after(i*.45,wet);prop(g,{dur:2.4,update(p){const f=Math.min(1,p.t*V/L),e=Math.min(1,(p.dur-p.t)*2.2),d=.6+(L-.6)*f;o.position.set(x+s*(.6+d)/2,.06,z+k*(.6+d)/2);o.scale.set(Math.max(.01,(d-.6)/2),.2,2.5*e);b.visible=p.t<L/V+.22;b.position.set(x+s*d,.1+Math.max(0,p.t-L/V)*9,z+k*d);b.rotation.set(-.75,a,Math.sin(p.t*30)*.2);b.scale.setScalar(1.15)}});
   for(const e of C.line("hero",x,z,a,L,2.1*area(h)))C.after(Math.max(0,NB.dist(h,e)-.8)/V,()=>{if(!e.alive)return;wlHit(h,e,WL.H,ab,{knock:6,from:{x,z}});fx.burst(e.x,.6,e.z,{school:"hollow",n:12,speed:6,size:.18,up:4})});
   lit(x+s*3,z+k*3,"hollow",24);NB.render.shake(.24)}},
 HH:{name:"Stamp Big as a Table",desc:`A block of red stone falls on the foe and all around it for ${N(WL.HH)}.`,w:3,wind:.46,chain:.9,lock:1.1,range:14,move:.2,anim:"heavy1",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),R=2.6*area(h);sfx("staffGrow",h.x,{pitch:.8,vol:.7});fx.ring(q.x,q.z,R,{school:"ember",dur:.5});wlProp(h,q,wlBlock(),.42,(o,k,out)=>{const f=NB.clamp((k-.25)/.75,0,1),up=k>1?Math.pow(1-out,2)*7:0;o.position.set(q.x,(1-f*f*f)*9+up,q.z);o.rotation.set((1-f)*.25,(1-f)*1.2-.12,0);o.scale.setScalar(Math.max(.01,R*.72*Math.min(1,k*4)*Math.min(1,out*1.6)))})},
  use(h,aim,ab,c){const q=c.goal.now(),R=2.6*area(h),o=wlPrint();huClear(h,ab,huBy(q.x,q.z,R));wlBlast(h,ab,q.x,q.z,2.6,WL.HH,{knock:4},e=>C.status(e,"warlock_blot",{src:h,dur:1.5}));o.position.set(q.x,.05,q.z);o.rotation.y=-.12;prop(o,{dur:2.4,update(p){const e=Math.min(1,(p.dur-p.t)*1.5);o.scale.set(R*.82*e,1,R*.82*e)}});fx.ring(q.x,q.z,R+.6,{school:"ember",dur:.3});for(let i=0;i<6;i++){const a=i*TAU/6;fx.burst(q.x+Math.sin(a)*R*.8,.3,q.z+Math.cos(a)*R*.8,{school:"steel",n:6,speed:5,size:.17,up:4})}sfx("stamp",q.x,{pitch:.7,vol:1.4});sfx("slam",q.x,{vol:.8});lit(q.x,q.z,"ember",28);NB.render.shake(.4)}},
 HHH:{name:"Ox-Head Steps In",desc:`Three times Ox-Head's height and in a bad mood: ${N(WL.HHH)} around the foe.`,w:4,wind:.52,chain:.93,lock:1.3,range:14,move:.1,anim:"release",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),a=NB.ang(q,h)+1.35,b=wlCall(h,q.x+Math.sin(a)*3.3,q.z+Math.cos(a)*3.3,q,2.8,h.formHit+.75);sfx("creditor",q.x,{pitch:.6,vol:1.3});if(b)b.model.play("slam",{dur:h.formHit/.42});fx.ring(q.x,q.z,3.1*area(h),{school:"hollow",dur:.55})},
  use(h,aim,ab,c){const q=c.goal.now(),R=3.1*area(h);huClear(h,ab,huBy(q.x,q.z,R));wlBlast(h,ab,q.x,q.z,3.1,WL.HHH,{knock:9},e=>{if(!e.boss)C.status(e,"stun",{src:h,dur:.7})});fx.explode(q.x,q.z,R*.85,{school:"hollow",dur:.5});fx.ring(q.x,q.z,R,{school:"ember",dur:.35});fx.ground(q.x,q.z,2.5,{school:"steel",dur:4});sfx("slam",q.x);sfx("chainGhost",q.x,{pitch:.7});lit(q.x,q.z,"hollow",36);NB.hitstop(.08);NB.render.shake(.6)}},
 LH:{name:"Turn the Page",desc:`A page taller than he is sweeps foes away for ${N(WL.LH)}. Shots stick to it and give ink.`,w:3,wind:.28,chain:.82,lock:1,range:9.5,move:.2,anim:"palm",start(h){const a=h.face,o=LEAFLET();o.rotation.order="YXZ";sfx("page",h.x,{pitch:.7,vol:1.3});wlProp(h,null,o,.12,(o,k,out)=>{const f=NB.clamp((k-.2)/.95,0,1),y=a+1.7-3.4*f*f*(3-2*f);o.position.set(h.x+Math.sin(y)*2.6,1.75,h.z+Math.cos(y)*2.6);o.rotation.set(-.12,y-PI/2,0);const s=Math.min(1,k*3)*out;o.scale.set(Math.max(.01,9.4*s),Math.max(.01,5.6*s),5)})},
  use(h,aim,ab){const a=aim.ang,done=[],hit=t=>wlHit(h,t,WL.LH,ab,{knock:15,from:h});const n=huClear(h,ab,p=>Math.hypot(p.x-h.x,p.z-h.z)<4.8&&Math.abs(NB.wrap(NB.ang(h,p)-a))<1.8);if(n)C.gain(8*n);for(const e of C.cone("hero",h.x,h.z,a,3.5,4.2*area(h))){done.push(e);hit(e)}fx.slash(h.x,h.z,a,{school:"hollow",len:4.4,arc:3.3,heavy:true});sfx("gust",h.x,{pitch:.8});sfx("page",h.x);lit(h.x,h.z,"hollow",24);NB.render.shake(.3);
   const m=mouth(h,a,1.8),o=LEAFLET();o.rotation.order="YXZ";carry(C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:23,r:1.2,range:8.5,pierce:99,hits:done,ghost:true,school:"hollow",visual:"wave",ability:ab,onTick(p){const n=huClear(h,ab,huBy(p.x,p.z,1.7));if(n)C.gain(8*n)},onHit(t){hit(t);fx.burst(t.x,1.1,t.z,{school:"hollow",n:10,speed:7,size:.16})}}),o,(o,t,p)=>{o.position.y=1.6;o.rotation.set(-.35+Math.sin(t*14)*.2,p.ang,0);const s=5.2*Math.max(.3,1-t*1.4);o.scale.set(s*1.15,s*.8,4)})}},
 LLH:{name:"Settle Accounts",desc:`An abacus on edge clacks through the crowd: ${N(WL.LLH)} to every foe near the target.`,w:3,wind:.42,chain:.92,lock:1.1,range:14,move:.2,anim:"heavy2",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),a=h.face,o=wlAbacus();sfx("woodfish",q.x,{pitch:.8});o.rotation.order="YXZ";for(let i=0;i<3;i++)C.after(h.formHit*(.4+i*.2),()=>sfx("woodfish",q.x,{pitch:.9+i*.2,vol:.8}));wlProp(h,q,o,.42,(o,k,out)=>{const f=(k-1)*1.15,d=k<1?-6.2*Math.pow(1-k,1.6):Math.min(4.4,(k-1)*9);o.position.set(q.x+Math.cos(a)*d,.05,q.z-Math.sin(a)*d);o.rotation.set(0,a+PI/2-.35,.05*Math.sin(k*20));o.scale.setScalar(Math.max(.01,1.12*Math.min(1,k*4)*out));o.userData.beads.position.y=.09*Math.sin(k*26)})},
  use(h,aim,ab,c){const q=c.goal.now(),R=4*area(h),a=h.face;huClear(h,ab,huBy(q.x,q.z,R));wlBlast(h,ab,q.x,q.z,4,WL.LLH,{knock:8,from:{x:q.x-Math.cos(a)*9,z:q.z+Math.sin(a)*9}});for(const s of[-1.6,0,1.6])fx.slash(q.x+Math.sin(a)*s,q.z+Math.cos(a)*s,a+PI/2,{school:"hollow",len:2.4,arc:1.5,heavy:s===0});for(let i=0;i<5;i++)fx.burst(q.x+NB.rand(-2,2),1,q.z+NB.rand(-1.6,1.6),{school:"ember",n:5,speed:7,size:.15,up:4});sfx("woodfish",q.x,{pitch:.6,vol:1.4});sfx("rake",q.x,{pitch:.8});lit(q.x,q.z,"hollow",28);NB.hitstop(.05);NB.render.shake(.4)}},
 LLLH:{name:"Full Stop",desc:`A brush like a tower puts one dot on one foe: ${N(WL.LLLH)}, and it stands still.`,w:4,wind:.52,chain:.93,lock:1.3,range:18,move:.1,anim:"heavy3",start(h,aim,ab,c){const q=huGoal(h,aim,c,18),b=wlBrush();sfx("staffGrow",h.x,{pitch:.7});fx.ring(q.x,q.z,1.6,{school:"ember",dur:.5});wlProp(h,q,b,.6,(o,k,out,late)=>{const f=NB.clamp((k-.45)/.55,0,1),g=NB.clamp(k/.4,0,1),t=q.t;o.position.set(q.x+(1-f)*.9,.1+(1-f*f*f)*6.4+(late>.2?(late-.2)*16:0),q.z);o.rotation.set(.12,0,-.62-(1-f)*.3);o.scale.setScalar(Math.max(.01,2.5*g*(2-g)*Math.min(1,out*1.5)))})},
  use(h,aim,ab,c){const q=c.goal.now(),t=q.t;huClear(h,ab,huBy(q.x,q.z,2));if(t){wlHit(h,t,WL.LLLH,ab,{knock:3});if(t.alive)C.status(t,"stun",{src:h,dur:1.2})}else wlBlast(h,ab,q.x,q.z,1.3,WL.LLLH);fx.explode(q.x,q.z,2,{school:"hollow",dur:.5});fx.ring(q.x,q.z,2.6,{school:"hollow",dur:.35});fx.ground(q.x,q.z,1.9,{school:"hollow",dur:5});sfx("stamp",q.x,{pitch:.5,vol:1.5});sfx("slam",q.x,{vol:.8});lit(q.x,q.z,"hollow",40);NB.hitstop(.09);NB.render.shake(.5)}},
 HL:{name:"Stay for Questions",desc:`Ox-Head's chain binds a foe: ${N(WL.HL)}, a stun and ${N(40)} more days.`,w:2,wind:.08,chain:.42,lock:.55,range:14,move:.5,anim:"throw",use(h,aim,ab,c){const q=huGoal(h,aim,c,14),t=q.t,b=wlOx(h)||h,m=b===h?mouth(h,aim.ang):{x:b.x,z:b.z};sfx("chainGhost",h.x,{pitch:1.2});if(b!==h){b.face=NB.ang(b,q);b.busy=.35;b.model.play("throw",{dur:.35})}
   C.shoot({src:h,x:m.x,z:m.z,ang:NB.ang(m,q),speed:44,r:.42,range:17,homing:t?20:0,target:t,school:"hollow",visual:"chain",ability:ab,onHit(e){wlHit(h,e,WL.HL,ab);if(e.alive){write(h,e,40);if(!e.boss)C.status(e,"stun",{src:h,dur:1.1})}sfx("chain",e.x,{pitch:.9});fx.ring(e.x,e.z,1.3,{school:"hollow",dur:.3});fx.burst(e.x,1.1,e.z,{school:"hollow",n:10,speed:4,size:.15});lit(e.x,e.z,"hollow",18);NB.render.shake(.13)}})}},
 HHL:{name:"The Day Has Come",desc:`${N(WL.HHL)} damage, and all days on foes close by fall due now. Heals for a tenth of them.`,w:3,wind:.22,chain:.56,lock:.74,range:14,move:.3,anim:"attack3",start(h){sfx("page",h.x,{pitch:.8})},use(h,aim,ab,c){
  const q=huGoal(h,aim,c,14),R=4*area(h),l=C.circle("hero",q.x,q.z,R),sum=wlDue(h,ab,l.filter(e=>e===q.t||owes(e)>0),e=>e===q.t?WL.HHL:0,{knock:4,from:q}),b=wlOx(h);if(b){const a=NB.ang(q,h);b.goal={x:q.x+Math.sin(a)*1.5,z:q.z+Math.cos(a)*1.5,t:.55};b.model.play("attack1",{dur:.4})}
  fx.beam(h.x,1.3,h.z,q.x,1.1,q.z,{school:"hollow",w:.2,dur:.3});fx.ring(q.x,q.z,R,{school:"hollow",dur:.35});for(let i=0;i<4;i++){const g=LEAFLET(),a=i*TAU/4+.4,x=q.x,z=q.z;prop(g,{dur:.7,update(p){g.position.set(x+Math.sin(a)*p.t*3,1.2+p.t*3.2-p.t*p.t*3,z+Math.cos(a)*p.t*3);g.rotation.set(p.t*7+i,a,p.t*5);g.scale.setScalar(1.3*Math.min(1,(.7-p.t)*4))}})}
  sfx("page",q.x);sfx("creditor",q.x,{vol:.7});sfx("stamp",q.x);NB.hitstop(NB.clamp(.04+sum*.0002,.04,.1));NB.render.shake(NB.clamp(.22+sum*.0008,.2,.65))}}
},fuse:{
 /* the stroke that turns a one into a three */
 "2L":{name:"Two Strokes Too Many",desc:`One stroke, two, and the third for ${N(WL["2L"])}. The days written on the foe double.`,w:4,school:"ember",wind:.24,chain:.68,lock:.86,range:15,move:.3,anim:"flurry",start(h,aim,ab,c){const q=huGoal(h,aim,c,15),W=h.formHit,R=h.lock*1.08-W;c.at=[0,.27*R,.53*R];sfx("brush",h.x,{pitch:1.3});c.at.forEach((d,i)=>wlProp(h,q,LINE(),.75-d*.4,(o,k,out)=>{const t=k*W-W-d,f=NB.clamp(1+t/.09,0,1),b=1+.5*Math.max(0,1-Math.max(0,k*W-W-c.at[2])*8)*(k*W-W>=c.at[2]?1:0);o.position.set(q.x+(i-1)*.12*(1-f),1.25+(1-f)*1.4,q.z+.55+i*.06);o.rotation.z=[0,.72,-.72][i];o.scale.set(Math.max(.01,[1.2,1.9,1.9][i]*f*out),1.5*b*out+.01,1.5*b*out+.01)}))},
  use(h,aim,ab,c){const q=c.goal,id=h.formId,l=()=>{q.now();return C.circle("hero",q.x,q.z,1.9*area(h))};
   c.at.forEach((d,i)=>{const go=()=>{if(!h.alive||i&&h.dashT>0)return;if(i<2){for(const e of l())if(e===q.t||!q.t)wlHit(h,e,24,ab,{kind:"second"});fx.slash(q.x,q.z,h.face+(i?-.6:0),{school:"ember",len:1.6,arc:1.2,dir:i?-1:1});fx.burst(q.x,1.2,q.z,{school:"ember",n:7,speed:5,size:.13});sfx("brush",q.x,{pitch:1.1+.15*i});return}
    for(const e of l()){const n=owes(e);if(n>0)write(h,e,n);wlHit(h,e,WL["2L"]*c.power*(e===q.t?1:.6),ab,{knock:5,from:q})}fx.slash(q.x,q.z,h.face+.7,{school:"ember",len:2.5,arc:1.7,heavy:true});fx.slash(q.x,q.z,h.face-.7,{school:"ember",len:2.5,arc:1.7,dir:-1,heavy:true});fx.explode(q.x,q.z,1.6,{school:"ember",dur:.4});sfx("brush",q.x,{pitch:.7,vol:1.4});sfx("stamp",q.x,{pitch:1.1});lit(q.x,q.z,"ember",32);NB.hitstop(.06);NB.render.shake(.36)};d?C.after(d,go):go()})}},
 "2H":{name:"The Whole Inkwell",desc:`He throws the pot. Red ink bursts over all foes nearby for ${N(WL["2H"])} and stays wet.`,w:4,school:"ember",wind:.48,chain:.93,lock:1.2,range:14,move:.1,anim:"throw",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),x=h.x,z=h.z;sfx("dash",h.x,{pitch:.7});fx.ring(q.x,q.z,3.4*area(h),{school:"ember",dur:.55});wlProp(h,q,wlPot(),.02,(o,k)=>{const f=NB.clamp((k-.2)/.8,0,1);o.position.set(NB.lerp(x,q.x,f),1.9+Math.sin(f*PI)*3.4-1.5*f,NB.lerp(z,q.z,f));o.rotation.set(f*8,0,f*5);o.scale.setScalar(.5+1.1*f)})},
  use(h,aim,ab,c){const q=c.goal.now(),R=3.4*area(h);huClear(h,ab,huBy(q.x,q.z,R));wlBlast(h,ab,q.x,q.z,3.4,WL["2H"]*c.power,{knock:7});fx.explode(q.x,q.z,R*.9,{school:"ember",dur:.55});fx.ring(q.x,q.z,R,{school:"ember",dur:.4,fill:true});for(let i=0;i<7;i++){const a=i*TAU/7,g=R*.75;fx.burst(q.x+Math.sin(a)*g,.4,q.z+Math.cos(a)*g,{school:"ember",n:7,speed:5,size:.2,up:6})}C.zone({src:h,x:q.x,z:q.z,r:R*.85,dur:3,every:.4,school:"ember",visual:"ink",delay:.1,onTick(l){for(const e of l)C.status(e,"warlock_blot",{src:h})}});sfx("splash",q.x,{pitch:.7,vol:1.3});sfx("glassBreak",q.x,{pitch:.6});sfx("slam",q.x,{vol:.7});lit(q.x,q.z,"ember",40);NB.hitstop(.08);NB.render.shake(.55)}},
 "3L":{name:"Pull It Out Again",desc:`The fork tears out of the floor and throws foes into the air: ${N(WL["3L"])}.`,w:4,wind:.22,chain:.64,lock:.85,range:14,move:.2,anim:"rise",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),o=FORK();sfx("chainGhost",q.x,{pitch:.8});fx.ring(q.x,q.z,2.7*area(h),{school:"hollow",dur:.3});wlProp(h,q,o,.4,(o,k,out,late)=>{o.position.set(q.x,k<1?-1.1+Math.sin(k*40)*.05:Math.min(3.4,late*17),q.z);o.rotation.set(.12,.3+(k>1?late*9:0),k<1?Math.sin(k*30)*.08:0);o.scale.setScalar(Math.max(.01,1.35*out))})},
  use(h,aim,ab,c){const q=c.goal.now(),R=2.7*area(h);wlBlast(h,ab,q.x,q.z,2.7,WL["3L"]*c.power,{knock:0},e=>{if(!C.lift(e,2.4,.9))C.status(e,"weaken",{src:h,dur:3})});fx.explode(q.x,q.z,R*.75,{school:"steel",dur:.45});for(let i=0;i<5;i++){const a=i*TAU/5;fx.burst(q.x+Math.sin(a)*1.4,.2,q.z+Math.cos(a)*1.4,{school:"steel",n:7,speed:5,size:.2,up:8})}fx.column(q.x,q.z,{school:"hollow",dur:.45,r:.8});sfx("slam",q.x,{pitch:1.2});sfx("chain",q.x);lit(q.x,q.z,"hollow",32);NB.hitstop(.05);NB.render.shake(.38)}},
 "3H":{name:"The Ox Runs",desc:`Ox-Head lowers his horns and runs through everybody in a line for ${N(WL["3H"])}.`,w:4,wind:.42,chain:.93,lock:1.2,range:14,move:.1,anim:"thrust",start(h){const a=h.face,b=wlCall(h,h.x-Math.sin(a)*1.8+Math.cos(a)*1.5,h.z-Math.cos(a)*1.8-Math.sin(a)*1.5,{x:h.x+Math.sin(a)*9,z:h.z+Math.cos(a)*9},2.7,1.15);sfx("bullCharge",h.x);sfx("creditor",h.x,{pitch:.7});if(b)b.model.play("leap",{dur:h.formHit*2.4})},
  use(h,aim,ab,c){const a=aim.ang,s=Math.sin(a),k=Math.cos(a),L=13,V=34,x=h.x,z=h.z,b=wlOx(h);if(b){b.run={x:b.x,z:b.z,x1:x+s*L,z1:z+k*L,a,t:0,dur:(L+1.5)/V};fx.trail(b,{school:"hollow",dur:.5,w:1.2})}huClear(h,ab,p=>{const u=p.x-x,w=p.z-z,d=u*s+w*k;return d>0&&d<L&&Math.abs(u*k-w*s)<2});
   for(const e of C.line("hero",x,z,a,L,3*area(h))){const u=e.x-x,w=e.z-z,d=Math.max(0,u*s+w*k),side=u*k-w*s>0?1:-1;C.after(d/V+.02,()=>{if(!e.alive)return;wlHit(h,e,WL["3H"]*c.power,ab,{knock:10,from:{x:e.x-s-k*side*.8,z:e.z-k+s*side*.8}});if(e.alive&&!e.boss)C.status(e,"stun",{src:h,dur:.8});fx.burst(e.x,1,e.z,{school:"hollow",n:14,speed:8,size:.2,up:5});fx.ring(e.x,e.z,1.8,{school:"ember",dur:.25});sfx("hitHeavy",e.x);NB.render.shake(.45)})}
   for(let i=1;i<6;i++)C.after(i*2.3/V,()=>{fx.ground(x+s*i*2.3,z+k*i*2.3,1.4,{school:"steel",dur:3});fx.burst(x+s*i*2.3,.2,z+k*i*2.3,{school:"steel",n:8,speed:5,size:.2,up:4})});lit(x+s*4,z+k*4,"hollow",34,.35,10);sfx("dash",h.x,{pitch:.5,vol:1.4});NB.hitstop(.06);NB.render.shake(.5)}},
 "4L":{name:"Paper Storm",desc:`All pages read out close around the foes for ${N(WL["4L"])} and fly apart again for ${N(40)}.`,w:4,wind:.3,chain:.64,lock:.88,range:14,move:.2,anim:"whirl",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),g=new T.Group(),l=[];for(let i=0;i<12;i++){const o=LEAFLET();o.rotation.order="YXZ";g.add(o);l.push(o)}sfx("page",q.x,{pitch:1.2,vol:1.2});sfx("gust",q.x,{pitch:1.1});fx.ring(q.x,q.z,3.6*area(h),{school:"hollow",dur:.35});
  wlProp(h,q,g,.55,(g,k,out,late)=>{const f=Math.min(1,k),r=k<1?NB.lerp(4.2,1.2,f*f)*area(h):1.2+Math.pow(Math.max(0,late-.26),.8)*16;g.position.set(q.x,0,q.z);for(let i=0;i<12;i++){const o=l[i],a=i*TAU/12*2+k*6.4,y=.5+(i%4)*.62+(k>1?Math.max(0,late-.26)*6:0);o.position.set(Math.sin(a)*r,y,Math.cos(a)*r);o.rotation.set(Math.sin(k*9+i)*.4,a+.5,.35);o.scale.setScalar(Math.max(.01,1.75*Math.min(1,k*4)*out))}})},
  use(h,aim,ab,c){const q=c.goal.now();for(const e of wlBlast(h,ab,q.x,q.z,3.8,WL["4L"]*c.power,{knock:0})){if(!e.alive||e.boss||e.fixed)continue;const d=NB.dist(e,q),a=NB.ang(e,q),v=7*Math.max(0,d-.7)/Math.max(1,e.mass*.55);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v}fx.explode(q.x,q.z,2,{school:"hollow",dur:.45});for(let i=0;i<3;i++)fx.slash(q.x,q.z,i*TAU/3,{school:"hollow",len:2.8,arc:1.9,heavy:i===0});sfx("paper",q.x,{vol:1.4});sfx("page",q.x,{pitch:.7,vol:1.3});lit(q.x,q.z,"hollow",30);NB.hitstop(.05);NB.render.shake(.32);C.after(.29,()=>{if(!h.alive)return;for(const e of C.circle("hero",q.x,q.z,3*area(h)))wlHit(h,e,40,ab,{kind:"second",knock:4,from:q});fx.slash(q.x,q.z,h.face,{school:"hollow",len:3.4,arc:3,heavy:true});fx.ring(q.x,q.z,3.4,{school:"hollow",dur:.3});sfx("paper",q.x)})}},
 "4H":{name:"By the Book",desc:`He throws the Book itself, corner first: ${N(WL["4H"])} around the foe.`,w:4,wind:.5,chain:.93,lock:1.25,range:14,move:.1,anim:"heavy1",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),o=BOOK(),x=h.x,z=h.z;o.userData.half[0].rotation.z=PI/2-.05;o.userData.half[1].rotation.z=-PI/2+.05;for(const c of o.userData.half)c.scale.y=2.6;o.rotation.order="YXZ";const a=h.face;sfx("page",h.x,{pitch:.6});fx.ring(q.x,q.z,2.9*area(h),{school:"hollow",dur:.55});
   wlProp(h,q,o,.55,(o,k,out)=>{const f=NB.clamp((k-.18)/.82,0,1),b=k>1?Math.abs(Math.sin(Math.min(1,(k-1)*1.8)*PI))*.7:0;o.position.set(NB.lerp(x,q.x,f),k<1?2+Math.sin(f*PI)*3.6-1.75*f:.45+b,NB.lerp(z,q.z,f));o.rotation.set(k<1?f*TAU*1.5:-.05,k<1?a+f*(PI-a+.35):PI+.35,PI/2);o.scale.setScalar(Math.max(.01,(.7+1.55*f)*out))})},
  use(h,aim,ab,c){const q=c.goal.now(),R=2.9*area(h);huClear(h,ab,huBy(q.x,q.z,R));wlBlast(h,ab,q.x,q.z,2.9,WL["4H"]*c.power,{knock:9},e=>{if(!e.boss)C.status(e,"stun",{src:h,dur:1})});fx.explode(q.x,q.z,R*.8,{school:"hollow",dur:.5});fx.ring(q.x,q.z,R,{school:"ember",dur:.35});for(let i=0;i<6;i++){const g=LEAFLET(),b=i*TAU/6+.2,x=q.x,z=q.z;prop(g,{dur:.8,update(p){g.position.set(x+Math.sin(b)*(1+p.t*4),.6+p.t*5-p.t*p.t*6,z+Math.cos(b)*(1+p.t*4));g.rotation.set(p.t*8+i,b,p.t*5);g.scale.setScalar(1.4*Math.min(1,(.8-p.t)*4)+.01)}})}fx.ground(q.x,q.z,2.2,{school:"steel",dur:4});sfx("stamp",q.x,{pitch:.55,vol:1.5});sfx("slam",q.x);sfx("page",q.x);lit(q.x,q.z,"hollow",38);NB.hitstop(.09);NB.render.shake(.6)}}
},arts:{
 LH3H:{name:"Gate of the Dead",desc:`The gate opens behind the foe, takes a deep breath, and slams: ${N(WL.A1)} to all nearby.`,w:5,wind:.98,chain:1.35,lock:1.8,range:14,move:0,anim:"channel",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),W=h.formHit,g=wlGate(),D=g.userData.doors,on=huOn(h),R=4.8*area(h),gz=c.gz=()=>Math.max(q.z-2.3,h.z-4.7);h.inv=Math.max(h.inv,W+.1);sfx("doors",q.x,{pitch:.6,vol:1.4});sfx("gong",q.x,{pitch:.6});fx.ring(q.x,q.z,R,{school:"hollow",dur:W});
   wlProp(h,q,g,.6,(g,k,out,late)=>{const u=ease(k*2.6),o=NB.clamp((k-.28)/.3,0,1),sh=NB.clamp((k-.9)/.1,0,1),a=1.75*o*(1-sh*sh);g.position.set(q.x,-6*(1-Math.min(1.03,u))-(late>.35?(late-.35)*26:0),gz());g.rotation.x=late>0?Math.sin(late*40)*.03*Math.max(0,1-late*3):0;g.scale.setScalar(1.02);D[0].rotation.y=a;D[1].rotation.y=-a});
   for(let i=0;i<9;i++)C.after(W*(.38+i*.055),()=>{if(!on())return;q.now();const a=i*2.4;fx.beam(q.x+Math.sin(a)*3.4,.6,q.z+Math.cos(a)*2.6,q.x,1.8,gz()-.1,{school:"hollow",w:.1,dur:.16});for(const e of C.circle("hero",q.x,q.z,R)){if(e.boss||e.fixed)continue;const b=NB.ang(e,{x:q.x,z:gz()+1.2}),d=Math.hypot(e.x-q.x,e.z-gz()-1.2);if(d>.5){e.kx+=Math.sin(b)*2.2;e.kz+=Math.cos(b)*2.2}}})},
  use(h,aim,ab,c){const q=c.goal.now();huClear(h,ab,huBy(q.x,q.z,5));collect(()=>wlBlast(h,ab,q.x,q.z,4.8,WL.A1,{knock:0},e=>{if(!e.boss)C.status(e,"stun",{src:h,dur:1.3})}));const z=c.gz();fx.explode(q.x,z+1.3,3.6,{school:"hollow",dur:.65});fx.ring(q.x,q.z,5.4*area(h),{school:"ember",dur:.55});for(const s of[-1,1])fx.burst(q.x+s*1.9,2,z+.3,{school:"steel",n:16,speed:8,size:.2,up:4});fx.ground(q.x,q.z,3.4,{school:"hollow",dur:5});sfx("cymbalShut",q.x,{pitch:.7,vol:1.4});sfx("slam",q.x,{pitch:.55,vol:1.6});sfx("gong",q.x,{pitch:.5,vol:1.2});lit(q.x,q.z,"ember",50,.45,15,3);NB.hitstop(.13);NB.render.shake(1)}},
 HH4H:{name:"The Wheel Turns",desc:`The wheel of all lives rolls through the hall: ${N(WL.A2)} to every foe in its way.`,w:5,wind:.9,chain:1.35,lock:1.8,range:15,move:0,anim:"burstout",start(h,aim,ab,c){const q=huGoal(h,aim,c,15),W=h.formHit,g=wlWheel();let m=Math.sin(h.face)*1.5;for(const e of C.circle("hero",q.x,q.z,9))m+=NB.clamp(e.x-q.x,-1,1);const s=c.side=m<0?-1:1,D=5.4,wz=c.wz=()=>Math.max(q.z,h.z-4.4);h.inv=Math.max(h.inv,W+.1);sfx("warDrum",q.x,{pitch:.8});sfx("bossPhase",q.x,{vol:.5});fx.ring(q.x-s*D,wz(),2.4,{school:"radiant",dur:.6});g.rotation.order="YXZ";c.V=D/(W*.42);
   /* it always rolls across the picture, so everybody sees it turn */
   wlProp(h,q,g,.75,(g,k,out,late)=>{const u=ease(k*2.4),r=NB.clamp((k-.58)/.42,0,1),d=k<1?(r-1)*D:late*c.V;g.position.set(q.x+s*d,(1-Math.min(1,u))*-4.6,wz());g.rotation.set(0,s*1.32,k<.58?Math.sin(k*18)*.05:-s*.1);g.scale.set(1.3*area(h),1.3,1.3);g.userData.w.rotation.x=k<.58?k*1.5:.9+(d+D)/2.4;if(out<1)g.scale.multiplyScalar(Math.max(.01,out))})},
  use(h,aim,ab,c){const q=c.goal.now(),s=c.side||1,V=c.V||14,x=q.x-s*5.4,z=c.wz(),zm=(z+q.z)/2,a=s*Math.PI/2;huClear(h,ab,p=>(p.x-x)*s>0&&(p.x-x)*s<16&&Math.abs(p.z-z)<2.6);for(const e of C.line("hero",x,zm,a,16,4.4*area(h)+Math.abs(z-q.z)))C.after(Math.max(0,((e.x-q.x)*s-1.2)/V),()=>{if(!e.alive)return;collect(()=>wlHit(h,e,WL.A2,ab,{knock:10,from:{x:e.x-s*3,z}}));if(e.alive&&!e.boss)C.status(e,"stun",{src:h,dur:1.2});fx.explode(e.x,e.z,1.8,{school:"radiant",dur:.4});sfx("hitHeavy",e.x,{pitch:.7})});
   for(let i=0;i<7;i++)C.after(i*.09,()=>{const d=i*.09*V;fx.ground(q.x+s*d,z,1.7,{school:"radiant",dur:4});fx.burst(q.x+s*d,.3,z,{school:"radiant",n:10,speed:6,size:.2,up:6})});fx.ring(q.x,q.z,4,{school:"radiant",dur:.5});sfx("slam",q.x,{pitch:.6,vol:1.5});sfx("gong",q.x,{pitch:.8});lit(q.x,q.z,"radiant",50,.45,14,3);NB.hitstop(.13);NB.render.shake(.95)}},
 /* it shows everybody what they did. Most of them had hoped it was forgotten */
 LL2HH:{name:"Mirror of Past Deeds",desc:`Foes see themselves: ${N(WL.A3)} damage and all their days fall due in one blow.`,w:5,wind:.95,chain:1.35,lock:1.8,range:14,move:0,anim:"cast",start(h,aim,ab,c){const q=huGoal(h,aim,c,14),W=h.formHit,g=wlMirror(),G=g.userData.glass,on=huOn(h),R=5*area(h),sd=q.x>0?-1:1,m=c.m=()=>({x:q.x+sd*3.4,z:Math.max(q.z-1.1,h.z-4.9)});h.inv=Math.max(h.inv,W+.1);sfx("glassShot",q.x,{pitch:.5,vol:1.2});sfx("moon",q.x,{pitch:.8});fx.ring(q.x,q.z,R,{school:"hollow",dur:W});
   wlProp(h,q,g,.6,(g,k,out)=>{const u=ease(k*2.4),p=m();g.position.set(p.x,-5.4*(1-Math.min(1.03,u))-(1-out)*5,p.z);g.rotation.set(-.12,-sd*(.62+Math.sin(Math.min(1,k)*PI)*.35),0);G.scale.setScalar(k<1?.25+.75*k:1);g.scale.setScalar(1.15)});
   C.after(W*.5,()=>{if(!on())return;q.now();const p=m();for(const e of C.circle("hero",q.x,q.z,R).slice(0,7)){fx.beam(p.x,2.9,p.z+.2,e.x,1.1,e.z,{school:"hollow",w:.12,dur:W*.5+.05});C.status(e,"warlock_blot",{src:h,dur:1});sfx("eye",e.x,{vol:.4,pitch:.8})}})},
  use(h,aim,ab,c){const q=c.goal.now(),p=c.m(),R=5*area(h),l=C.circle("hero",q.x,q.z,R);huClear(h,ab,huBy(q.x,q.z,R));l.slice(0,7).forEach(e=>{fx.beam(p.x,2.9,p.z+.2,e.x,1,e.z,{school:"radiant",w:.42,dur:.4});fx.explode(e.x,e.z,1.4,{school:"hollow",dur:.45})});wlDue(h,ab,l,WL.A3,{knock:9,from:p});for(const e of l)if(e.alive&&!e.boss)C.status(e,"fear",{src:h,dur:1.2});fx.ring(q.x,q.z,R,{school:"radiant",dur:.55});fx.column(p.x,p.z,{school:"radiant",dur:.5,r:1.3});sfx("glassBreak",q.x,{pitch:.6,vol:1.5});sfx("gong",q.x,{pitch:.7,vol:1.3});sfx("creditor",q.x,{pitch:.6});lit(q.x,q.z,"radiant",50,.45,15,3);NB.hitstop(.13);NB.render.shake(.95)}}
}};
/*<FORMS*/
NB.classes.warlock={id:"warlock",name:"Warlock",trade:"Judge of the Dead",heroName:"Judge Cui",title:"Keeper of the Book of Life and Death",role:"Long range. Slow damage on many foes, ghosts that help",difficulty:3,color:"#b0506e",hp:370,speed:6.1,
  blurb:"His book held every date until a monkey inked out a page. Cui walks west with brush, book and Ox-Head, correcting the record one name at a time.",
  resource:{name:"Ink",color:"#9a86e0",max:100,start:50,regen:0,desc:"Light attacks fill it. Ink that is missing is paid in health."},
  pips:{name:"Souls",max:SOULS,color:"#b99cff",desc:"Days on foes bring souls, and so does a foe who dies with days.\nClerks cost 1, the Final Notice costs 3.",get:h=>h.vars.souls||0},
  glow:(h,s)=>s===4&&h.vars.souls>=PRICE-.001,
  dash:{name:"Spilled Ink",desc:"Leaves ink that slows foes for 2.5 seconds.",dist:4.6,time:.2,cd:1.1,onDash(h){
    sfx("brush",h.x,{pitch:.85});fx.trail(h,{school:"hollow",dur:.3});
    C.zone({src:h,x:h.x,z:h.z,r:1.6*area(h),dur:OWN.mod.spill?5:2.5,every:.5,school:"hollow",visual:"ink",delay:.05,onTick(l){for(const e of l){C.status(e,"warlock_blot",{src:h});if(OWN.mod.spill)write(h,e,OWN.mod.spill*.5)}}});
  }},
  passive:{name:"Book of Life and Death",icon:{glyph:"ledger",school:"hollow"},desc:"Hits write days: half their damage again over 6 seconds. Days bring souls.\nA foe with more days than health dies at once."},
  init(h){Object.assign(h.vars,{creditor:null,souls:1,due:0,back:0,beat:0,from:null,ring:null})},
  update(h,dt){phrase(h);harvest(h,dt||.016);followers(h);for(const e of NB.ents)if(e.team==="foe"&&e.alive){const s=C.has(e,"warlock_days");if(s)struckOut(e,s)}},
  abilities:[
   basic({id:"warlock_stroke",name:"Light Brush",icon:{glyph:"brush",school:"hollow"},school:"hollow",range:14,gain:2.5,
    desc:`Quick ink for ${N(WL.L)} damage. The fourth stroke is a red stamp for ${N(WL.LLLL)}.\nEvery hit writes days on the foe and fills your ink.`}),
   {id:"warlock_heavy",name:"Heavy Brush",icon:{glyph:"ledger",school:"hollow"},school:"hollow",range:14,cd:0,
    desc:`A broad stroke of ink across the floor for ${N(WL.H)} damage.\nHeavy, heavy, light: all days written fall due at once.`},
   {id:"warlock_strokes",name:"Two Small Strokes",icon:{glyph:"brush",school:"ember"},school:"ember",range:14,cost:ink(35),cd:4,lock:.28,move:.6,anim:"release",usable:needFoe(14,canPay(35)),
    desc:`Two strokes hit foes close together for ${N(50)} and ${N(80)}.\nThey write ${N(WRITE)} days on each of them.`,
    use(h,aim,ab){
      const short=ab.short>0;overdraw(h,ab);const t=near(h,aim,14,5),sure=sureFor(h,ab,.6),R=3.4*area(h);if(!t){ab.cdT=Math.min(ab.cdT,.4);return}
      [50,80].forEach((d,i)=>C.after(.1+i*.2,()=>{
        if(!h.alive||t.gone)return;const x=t.x,z=t.z,l=C.circle("hero",x,z,R).filter(C.sees);for(const e of l){C.damage(h,e,d,{school:"ember",ability:ab,knock:1+i*3,forceCrit:sure});if(i&&e.alive)write(h,e,WRITE)}
        /* one mark on each of them, so that everybody can see who has been written down */
        l.slice(0,8).forEach(e=>{const o=LINE();o.rotation.order="YXZ";prop(o,{dur:.62-i*.2,update(p){const f=Math.min(1,p.t/.07),k=Math.min(1,(p.dur-p.t)*6),b=e===t?1:.7;o.position.set(e.x-(1-f)*1.1,1.15+i*.55*b,e.z+.6);o.rotation.z=i?-.12:.1;o.scale.set((1.15+i*.4)*b*f*k+.01,1.25*b*k+.01,1.25*b*k+.01)}});fx.burst(e.x,1.3,e.z,{school:"ember",n:e===t?12:6,speed:7,size:.15,up:3});if(i&&e!==t)fx.beam(x,1.2,z,e.x,1.1,e.z,{school:"hollow",w:.09,dur:.3})});
        sfx("brush",x,{pitch:1-i*.2,vol:1.2});if(i){fx.ring(x,z,R,{school:"hollow",dur:.4});fx.explode(x,z,1.5,{school:"ember",dur:.35});sfx("stamp",x,{pitch:1});NB.hitstop(.04);NB.render.shake(.22);if(OWN.struck)OWN.struck(h,l,ab)}}));
      if(short)fx.ring(h.x,h.z,1.6,{school:"ember",dur:.35});lit(h.x,h.z,"ember",24,.3);sfx("brush",h.x,{pitch:1.2});
    }},
   {id:"warlock_fork",name:"Ox-Head's Fork",icon:{glyph:"bull",school:"hollow"},school:"hollow",range:12,cd:10,lock:.32,anim:"throw",interrupt:true,usable:needFoe(12),
    desc:`Stun a foe for ${N(FORKHIT)}, break its spell, and hit all nearby for ${N(FORKALL)}.\nFor 1 soul, two ghost clerks throw stamps for 12 seconds.`,
    use(h,aim,ab){
      const t=near(h,aim,14,6),b=h.vars.creditor;if(!t){ab.cdT=Math.min(ab.cdT,.5);return}const held=!t.boss,obj=FORK(),k=Math.max(1,t.r/.5),sure=isTrue(h,ab);if(spend(h,ab,1))callClerks(h);C.interrupt(t);
      if(b){const a=NB.ang(t,h);b.goal={x:t.x+Math.sin(a+.7)*1.7,z:t.z+Math.cos(a+.7)*1.7,t:.8};b.model.play("attack1",{dur:.45})}
      C.after(.5,()=>{if(!h.alive)return;const x=t.x,z=t.z,R=3.2*area(h);fx.explode(x,z,R*.7,{school:"hollow",dur:.4});fx.ring(x,z,R,{school:"ember",dur:.35});sfx("slam",x,{vol:.8,pitch:1.1});NB.render.shake(.28);for(const e of C.circle("hero",x,z,R))C.damage(h,e,FORKALL,{school:"hollow",ability:ab,knock:5,from:{x,z},forceCrit:sure})});
      C.damage(h,t,FORKHIT,{school:"hollow",ability:ab});if(t.alive){if(held)C.status(t,"stun",{src:h,dur:1.4});else C.status(t,"weaken",{src:h,dur:4})}
      prop(obj,{dur:held?1.4:.7,update(p){const f=Math.min(1,p.t/.09),s=k*Math.max(.02,Math.min(1,(p.dur-p.t)*7));obj.position.set(t.x,(1-f*f)*4,t.z);obj.rotation.set(.12,.3,f<1?.2:Math.sin(p.t*50)*.06*Math.max(0,1-p.t*3));obj.scale.setScalar(s*1.05);if(!t.alive&&p.t<p.dur-.14)p.t=p.dur-.14}});
      fx.ring(t.x,t.z,2.5,{school:"hollow",dur:.35});fx.burst(t.x,.5,t.z,{school:"hollow",n:14,speed:6,size:.17,up:4});fx.ground(t.x,t.z,1.5,{school:"steel",dur:2.5});lit(t.x,t.z,"hollow",30);sfx("creditor",t.x);sfx("hitHeavy",t.x);sfx("chainGhost",t.x);NB.hitstop(.07);NB.render.shake(.34);
    }},
   {id:"warlock_notice",name:"Final Notice",icon:{glyph:"ledger",school:"ember"},school:"hollow",range:15,cd:3,cast:1.3,castMove:.65,lock:.3,anim:"release",usable:needFoe(15,soulful(PRICE)),
    onStart(h,aim,ab){
      windup("hollow",drip)(h,aim,ab);const c=h.cast,obj=INKSUN(),u=obj.userData;if(!c)return;const big=ballOf(h,ab);sfx("staffGrow",h.x,{pitch:.55});sfx("summon",h.x,{pitch:.7,vol:.6});
      prop(obj,{dur:c.dur+.05,update(p){if(h.cast!==c)return false;const k=Math.min(1,p.t/c.dur);obj.position.set(h.x,2.6+1.25*k,h.z);obj.scale.setScalar(.15+1.05*big*ease(k));u.a.rotation.set(p.t*5,p.t*7,0);u.b.rotation.set(-PI/2,0,p.t*3);u.c.rotation.z=p.t*4}});
    },
    desc:`A huge, slow ball of ink hits for ${N(NOTICE)}, foes close by for ${N(NEARNOTICE)}.\nCosts 3 souls.`,
    use(h,aim,ab){
      const n=ab.all?paid(h,ab):PRICE,big=ballOf(h,ab),HIT=ab.all?ab.all*n:NOTICE,SIDE=ab.all?ab.all*n/3:NEARNOTICE,sure=sureFor(h,ab,2.2);if(!spend(h,ab,ab.all?Math.max(1,Math.min(n,Math.floor(h.vars.souls+.001))):PRICE)){ab.cdT=.5;return}
      const t=near(h,aim,16,6),m=mouth(h,aim.ang,.9),obj=INKSUN(),u=obj.userData,R=3.4*big*area(h);sfx("wave",h.x,{pitch:.55,vol:1.2});sfx("creditor",h.x,{pitch:.6});fx.ring(h.x,h.z,2.2,{school:"hollow",dur:.35});NB.render.shake(.3);
      const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:10.5,r:1.15,range:19*area(h),pierce:99,homing:t?6:0,target:t||null,school:"hollow",visual:"void",ability:ab,
       /* it rolls over everybody who stands in its way and stops at the one it is addressed to */
       onHit(e,p){if(t&&t.alive&&e!==t){C.damage(h,e,SIDE,{school:"hollow",ability:ab,knock:6,from:back(p),forceCrit:sure});fx.burst(e.x,1.1,e.z,{school:"hollow",n:12,speed:6,size:.18});return}p.at=e;p.pierce=0},
       onEnd(p){
        const x=p.at?p.at.x:p.x,z=p.at?p.at.z:p.z;if(!h.alive)return;for(const e of C.circle("hero",x,z,R)){if(e!==p.at&&p.hits.includes(e))continue;C.damage(h,e,e===p.at?HIT:SIDE,{school:"hollow",ability:ab,knock:e===p.at?9:7,from:e===p.at?back(p):{x,z},forceCrit:sure})}
        for(let i=0;i<2;i++){const o=LINE();o.rotation.order="YXZ";prop(o,{dur:.7,update(p){const f=NB.clamp((p.t-i*.07)/.08,0,1),k=Math.min(1,(p.dur-p.t)*5);o.position.set(x,1.5,z+.8);o.rotation.z=i?-.62:.62;o.scale.set(2.3*f*k+.01,2*k*f+.01,2*k*f+.01)}})}
        fx.explode(x,z,R,{school:"hollow",dur:.7});fx.explode(x,z,R*.5,{school:"ember",dur:.4});fx.ring(x,z,R+.9,{school:"hollow",dur:.45});fx.ring(x,z,R*.6,{school:"ember",dur:.3});fx.ground(x,z,R*.85,{school:"hollow",dur:5});for(let i=0;i<8;i++){const a=i*TAU/8;fx.burst(x+Math.sin(a)*R*.6,.6,z+Math.cos(a)*R*.6,{school:"hollow",n:6,speed:7,size:.24,up:6})}
        lit(x,z,"hollow",44,.45,13,2.6);sfx("stamp",x,{pitch:.5,vol:1.6});sfx("slam",x,{pitch:.7});sfx("splash",x,{pitch:.6});NB.hitstop(.1);NB.render.shake(.75);if(OWN.landed)OWN.landed(h,x,z,R,p.at&&p.at.alive?p.at:null,ab)}});
      let e=0;carry(p,obj,(q,s,p,dt)=>{q.position.y=1.6+2.2*Math.pow(1-Math.min(1,s*3),2);q.rotation.set(0,p.ang,0);q.scale.setScalar(1.35*big*(1+.05*Math.sin(s*14)));u.a.rotation.set(s*6,s*4,0);u.b.rotation.z=s*2.5;u.c.rotation.z=s*4;if((e+=dt)>.05){e=0;fx.burst(p.x-Math.sin(p.ang)*.8,.5,p.z-Math.cos(p.ang)*.8,{school:"hollow",n:3,speed:2,size:.28,up:1})}});
    }},
   {id:"warlock_close",name:"The Book Closes",icon:{glyph:"book",school:"ember"},school:"hollow",range:9,ult:true,cast:.8,castMove:.35,anim:"release",onStart:windup("hollow",drip),
    desc:`The Book slams shut on foes for ${N(2400)} damage.\nAll their days fall due in the same blow, and the rest run away.`,
    use(h,aim,ab){
      const q=aim.clamp(9),R=6.5*area(h),b=h.vars.creditor,obj=BOOK();sfx("page",q.x,{pitch:.6,vol:1.4});sfx("creditor",q.x,{pitch:.6,vol:1});if(b){b.goal={x:q.x,z:q.z-R*.5,t:1.8};b.big=1.6;b.model.play("cast",{loop:false,dur:1.2})}
      prop(obj,{dur:1.62,update(p){const o=ease(p.t*3.4),c=NB.clamp((p.t-.9)/.2,0,1),a=c*c*(PI/2-.03),out=NB.clamp((p.t-1.28)/.34,0,1),s=R*.86*o*(1-out*out);obj.position.set(q.x,.07-out*1.5,q.z);obj.scale.set(Math.max(.01,s),Math.max(.01,s*.55+c*s*.45),Math.max(.01,s*.95));obj.userData.half[0].rotation.z=a+(1-Math.min(1,p.t*4))*1.3;obj.userData.half[1].rotation.z=-a-(1-Math.min(1,p.t*4))*1.3;veil(obj,Math.abs(h.x-q.x)<R*.95&&h.z-q.z<R*.72&&h.z-q.z>-R*1.3&&(p.t<.25||p.t>.88))}});
      C.circle("hero",q.x,q.z,R).forEach((e,i)=>{C.after(.12+i*.08,()=>{if(!e.alive)return;fx.beam(h.x,1.6,h.z,e.x,1.1,e.z,{school:"hollow",w:.1,dur:.7});sfx("brush",e.x,{vol:.8,pitch:.9+i*.08})})});
      fx.ring(q.x,q.z,R,{school:"hollow",dur:1.1});lit(q.x,q.z,"hollow",20,1.1,12,3);NB.render.shake(.3);
      C.after(1.1,()=>{
        let sum=0;for(const e of C.circle("hero",q.x,q.z,R)){const n=settle(e);sum+=n;collect(()=>C.damage(h,e,2400+n,{school:"hollow",ability:ab,knock:3,from:q}));C.status(e,"fear",{src:h,dur:2});fx.burst(e.x,1.3,e.z,{school:"ember",n:8,speed:7,size:.13,up:5})}
        if(sum>0){C.heal(h,h,sum*.1,{ability:ab})}
        fx.explode(q.x,q.z,R*.5,{school:"hollow",dur:.6});fx.ring(q.x,q.z,R,{school:"ember",dur:.5});fx.ground(q.x,q.z,R*.8,{school:"hollow",dur:4});lit(q.x,q.z,"ember",24,.35,13,3);sfx("stamp",q.x,{vol:1.6,pitch:.6});sfx("slam",q.x);sfx("chainGhost",q.x,{pitch:.7});NB.hitstop(.13);NB.render.shake(.9);if(OWN.closed)OWN.closed(h,q,R,ab);
      });
    }}
  ]};
FRESH.warlock=h=>{
  const v=h.vars;v.creditor=C.minion({name:"Ox-Head",type:"creditor",x:h.x-1.2,z:h.z+.8,face:h.face,model:NB.models.pet("creditor"),hp:9999,maxHp:9999,r:.4,h:2.2,speed:9,untargetable:true,ghost:true,flying:true,ai:oxAi});
  Object.assign(v.creditor,{note:1.2,busy:0,grow:1,big:0,goal:null});Object.assign(v,{souls:Math.max(2,v.souls||0),due:0,back:0,beat:0,from:null,ring:null});
};
Object.assign(OWN,{SOUL,DROPLET,INKSUN,SOULS,seen,write,owes,count,soulIn,soulful,collect,borrow,callClerks,stampAt,wlOx,overdraw,ink,canPay});
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).far={get AMEN(){return AMEN},get BEATS(){return BEATS},get BITE(){return BITE},get BOOK(){return BOOK},get BURN(){return BURN},get C(){return C},get CHAIN(){return CHAIN},get CIRCLET(){return CIRCLET},get CUP(){return CUP},get DAYS(){return DAYS},get DROP(){return DROP},get DROPLET(){return DROPLET},get EYE(){return EYE},get FAR(){return FAR},get FORK(){return FORK},get FRESH(){return FRESH},get GOLD_(){return GOLD_},get GREATFAN(){return GREATFAN},get GROVE(){return GROVE},get HAWK(){return HAWK},get HU(){return HU},get HUSH(){return HUSH},get HU_A(){return HU_A},get HU_B(){return HU_B},get LEAFDART(){return LEAFDART},get LEAFLET(){return LEAFLET},get LEAN(){return LEAN},get LIGHT(){return LIGHT},get LINE(){return LINE},get LOTUS(){return LOTUS},get MG(){return MG},get N(){return N},get NET(){return NET},get PALM(){return PALM},get PETAL(){return PETAL},get PI(){return PI},get PR(){return PR},get RAINCLOUD(){return RAINCLOUD},get RINGS(){return RINGS},get SCH(){return SCH},get SCROLL(){return SCROLL},get SEAL(){return SEAL},get SEAT(){return SEAT},get SHARDS(){return SHARDS},get T(){return T},get TAU(){return TAU},get TEACUP(){return TEACUP},get WAVE49(){return WAVE49},get WL(){return WL},get area(){return area},get back(){return back},get basic(){return basic},get blade(){return blade},get borrow(){return borrow},get breakCup(){return breakCup},get calm(){return calm},get canPay(){return canPay},get carry(){return carry},get clear(){return clear},get clearProps(){return clearProps},get collect(){return collect},get collectFx(){return collectFx},get count(){return count},get douse(){return douse},get drip(){return drip},get dropGlow(){return dropGlow},get dropProp(){return dropProp},get ease(){return ease},get eyeOpen(){return eyeOpen},get flight(){return flight},get fx(){return fx},get geo(){return geo},get geos(){return geos},get ghost(){return ghost},get heard(){return heard},get houndAi(){return houndAi},get houndIn(){return houndIn},get huArrow(){return huArrow},get huBlade(){return huBlade},get huBlast(){return huBlast},get huBrother(){return huBrother},get huBy(){return huBy},get huClear(){return huClear},get huDog(){return huDog},get huFang(){return huFang},get huGoal(){return huGoal},get huHit(){return huHit},get huLoose(){return huLoose},get huMoon(){return huMoon},get huOn(){return huOn},get huPeak(){return huPeak},get huPellet(){return huPellet},get huSerpent(){return huSerpent},get huShaft(){return huShaft},get huSticks(){return huSticks},get huSwing(){return huSwing},get i2(){return i2},get ink(){return ink},get inkStroke(){return inkStroke},get inked(){return inked},get isTrue(){return isTrue},get l(){return l},get lathe(){return lathe},get leafShot(){return leafShot},get leapAt(){return leapAt},get lit(){return lit},get markUp(){return markUp},get marked(){return marked},get mats(){return mats},get mend(){return mend},get mesh(){return mesh},get mgAim(){return mgAim},get mgBlast(){return mgBlast},get mgBull(){return mgBull},get mgCart(){return mgCart},get mgFlick(){return mgFlick},get mgLand(){return mgLand},get mgLoose(){return mgLoose},get mgParcel(){return mgParcel},get mgPeak(){return mgPeak},get mgPull(){return mgPull},get mgRest(){return mgRest},get mgReturn(){return mgReturn},get mgRound(){return mgRound},get mgSheet(){return mgSheet},get mgSpear(){return mgSpear},get mgSpot(){return mgSpot},get mgSwing(){return mgSwing},get mgWave(){return mgWave},get mouth(){return mouth},get n(){return n},get near(){return near},get needFoe(){return needFoe},get nextStep(){return nextStep},get openEye(){return openEye},get overdraw(){return overdraw},get owes(){return owes},get oxAi(){return oxAi},get phrase(){return phrase},get plantLeaf(){return plantLeaf},get prArm(){return prArm},get prArms(){return prArms},get prBead(){return prBead},get prBell(){return prBell},get prBowl(){return prBowl},get prDragon(){return prDragon},get prFall(){return prFall},get prHand(){return prHand},get prPeaks(){return prPeaks},get prRoad(){return prRoad},get prStaff(){return prStaff},get prStele(){return prStele},get prThrow(){return prThrow},get prWheel(){return prWheel},get prop(){return prop},get props(){return props},get reach(){return reach},get reading(){return reading},get real(){return real},get see(){return see},get settle(){return settle},get sfx(){return sfx},get sheer(){return sheer},get skipShot(){return skipShot},get smallLeaf(){return smallLeaf},get snuff(){return snuff},get solid(){return solid},get struckOut(){return struckOut},get sureFor(){return sureFor},get tighten(){return tighten},get tiny(){return tiny},get veil(){return veil},get wearCirclet(){return wearCirclet},get windup(){return windup},get wlAbacus(){return wlAbacus},get wlBlast(){return wlBlast},get wlBlock(){return wlBlock},get wlBrush(){return wlBrush},get wlCall(){return wlCall},get wlDrop(){return wlDrop},get wlDue(){return wlDue},get wlFloor(){return wlFloor},get wlGate(){return wlGate},get wlHit(){return wlHit},get wlMirror(){return wlMirror},get wlOx(){return wlOx},get wlPot(){return wlPot},get wlPrint(){return wlPrint},get wlProp(){return wlProp},get wlSoft(){return wlSoft},get wlWheel(){return wlWheel},get write(){return write}};
})();
