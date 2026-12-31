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
/* a share more damage inside "preDamage": it joins the one sum of all bonuses and never multiplies them */
const more=(e,k)=>{const s=e.sum||1;e.amount*=Math.max(.2,s+k)/s;e.sum=Math.max(.2,s+k)};
/* can this skill be used at this moment? (for def.next) */
const can=(h,s)=>{const a=h.abs[s];return!!a&&!C.ready(h,a)&&(s<2||C.lit(h,a)||!(h.beat>0)||!!h.cast&&!!a.between)};
/* the right button must never silence the left one: a spender that cannot be paid does not wait in the queue, and a held left button goes on */
const rightHand=h=>{const q=h.queue,I=NB.input,a=h.abs[1];if(!q||!a||h.cast||h.lock>0)return;const why=q.length&&q[0].s===1||I.slot[1]?C.ready(h,a):"";if(!why)return;
  if(q.length&&q[0].s===1){q.shift();if(!(h.warn1>NB.time)){h.warn1=NB.time+.8;h.denied=why;NB.emit("warn",why)}}if(!q.length&&(I.slot[0]||h.auto))q.push({s:0,t:.1,at:NB.time})};
(NB.kit=NB.kit||{}).hc={more,can,rightHand};
/* ================================================================== */
/* PRINCESS IRON FAN. She hunts pairs of criticals. Burning leaves while she walks; a critical leaves a spark, a second one in time lights the Great Fireball
   on the right button. Q is the second critical on demand, also in the middle of a cast. Frozen foes take only criticals, and the fireball breaks the ice. */
/* ================================================================== */
/* kings and foes in armor do not freeze: ice gathers on them, which does the same but does not hold them */
NB.defStatus("mage_brittle",{name:"Iced Over",desc:"Every hit on it is critical. The Great Fireball breaks the ice.",glyph:"shard",school:"rime",dur:3});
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
/* her fan at the size of a roof: handle at the origin, leaf along +y, thin enough to see the field below */
const GREATFAN=()=>{
  const g=new T.Group();
  g.add(mesh(geo("greatLeaf",()=>[[blade(3.3,1.45,{torn:.1,n:14,k:.62,fold:.08,flat:.06}),"#2f8a5c",{p:[0,.7,0],glow:.12,grad:.45}],[blade(2.9,1.05,{n:12,k:.62,fold:.08,flat:.07}),"#58b183",{p:[0,.8,.05],glow:.12,grad:.45}]]),sheer(),true));
  g.add(inked("greatRibs",()=>{const l=[[new T.CylinderGeometry(.05,.065,.55,8),"#7a2f2a",{p:[0,.58,0]}],[new T.SphereGeometry(.09,10,8),"#c99a3e",{p:[0,.29,0],glow:.15}],[new T.TorusGeometry(.13,.05,6,14),"#e8bf5a",{p:[0,.82,.02],r:[PI/2,0,0],glow:.3}],[new T.CylinderGeometry(.016,.036,3,6),"#cfe3a4",{p:[0,2.25,.17],glow:.3,grad:0}]];
    for(let i=0;i<7;i++)for(const s of[-1,1])l.push([new T.CylinderGeometry(.012,.022,.95-.06*i,4),"#a9cf8e",{p:[s*(.42-.02*i),1.35+i*.33,.19],r:[0,0,-s*1.05],glow:.25,grad:0}]);return l},.02));
  return g;
};
/* the great fireball, and what stands beside it; the flick, and what stands beside it; the frost circle; the carts and the ground they leave; the last wave;
   what breaking ice adds, and what its splinters do */
const BALL=260,NEARBALL=150,FLICK=150,NEARFLICK=80,PALM=170,CARTS=210,GROUND=24,WAVE49=900,SHATTER=120,SPLINTER=40,THAW=5;
/* seconds a spark glows, seconds the wings of fire last, strength of the burning */
const WARM=2.5,GRACE=.36,WINGSEC=8,IGNITE=2.5,LITGAP=1.5;
const iced=e=>C.has(e,"freeze")||C.has(e,"mage_brittle");
/* freeze a foe. After the ice is gone it cannot freeze again for a while, unless a skill does it. Kings and foes in armor are iced over: the same, but nothing holds them */
const freeze=(h,e,dur,ab,sure)=>{if(!e.alive||!sure&&NB.time<(e.thawT||0)||iced(e))return null;const thick=e.boss||e.plate>0;dur+=h.vars.longIce||0;e.thawT=NB.time+(h.vars.thaw||THAW)+dur;const s=C.status(e,thick?"mage_brittle":"freeze",{src:h,dur});if(!s)return null;s.by=ab?ab.id:"";s.at=NB.time;
  if(thick){sfx("freeze",e.x);fx.burst(e.x,.5,e.z,{school:"rime",n:16,speed:5,size:.2,up:4});const m=ICEFOOT(),k=e.r/.8;prop(m,{dur:9,update(p){if(!e.alive||!C.has(e,"mage_brittle"))return false;m.position.set(e.x,0,e.z);m.scale.set(k,k*1.5*Math.min(1,p.t*7),k)},end(){fx.burst(e.x,.6,e.z,{school:"rime",n:10,speed:5,size:.18,up:4})}})}
  return s};
const cold=(h,e,dur=3)=>{if(e.alive)C.status(e,"chill",{src:h,dur})};
/* her fire on a foe: up to three steps */
const ignite=(h,e,n=1)=>{if(e.alive)C.status(e,"burn",{src:h,stacks:n,maxStacks:3,power:IGNITE,dur:4})};
/* what the ice does: every blow of hers on a frozen foe is a critical. The great fireball also breaks it, and that is part of the same number */
const STRIKE={hit:1,shot:1,melee:1,spell:1,second:1};
NB.on("preDamage",e=>{const h=NB.hero;if(!h||h.cls!=="mage"||e.src!==h||!STRIKE[e.kind]||!e.tgt.alive||e.tgt.team!=="foe")return;if(h.vars.blaze>NB.time)e.forceCrit=true;const s=iced(e.tgt);if(!s)return;e.forceCrit=true;
  const a=e.ability;if(h.vars.keepIce||!a||a.slot!==1||e.tags&&e.tags.splinter)return;e.amount+=(SHATTER+(h.vars.thin||0))*(e.sum||1);shatter(h,e.tgt,s)});
function shatter(h,t,s){
  const x=t.x,z=t.z,R=2.7*area(h);C.cleanse(t,s.id);t.thawT=NB.time+(h.vars.thaw||THAW);sfx("glassBreak",x,{vol:1.1,pitch:.8});sfx("frost",x,{vol:.7});fx.explode(x,z,R*.7,{school:"rime",dur:.45});fx.ring(x,z,R,{school:"rime",dur:.3});fx.burst(x,1.2,z,{school:"rime",n:24,speed:10,size:.24,up:4});lit(x,z,"rime",30,.25);NB.render.shake(.24);NB.emit("shatter",{tgt:t,x,z});
  C.after(.05,()=>{for(const e of C.circle("hero",x,z,R))if(e!==t)C.damage(h,e,SPLINTER,{school:"rime",kind:"second",tags:{splinter:1},knock:4,from:{x,z}})});
}
/* the heart of her: a critical hit leaves a spark, a second one lights the great fireball. A blow that is not critical blows the spark out, but not in the first third of a second,
   so there is time to snap the fingers. Blows that land together count once,
   and so does everything that comes out of one great fireball. Ticks, echoes and the ultimate leave no sparks */
const SPARKS={hit:1,shot:1,melee:1,spell:1},glowing=h=>h.vars.sparkT>NB.time;
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="mage"||e.src!==h||e.tgt.team!=="foe"||!e.ability||!SPARKS[e.kind])return;const v=h.vars,a=e.ability;
  if(!e.crit){const t=NB.time;if(glowing(h)&&a.slot!==5&&t-v.critAt>GRACE)C.after(.03,()=>{if(v.critAt<t-.01)v.sparkT=0});return}ignite(h,e.tgt,1);if(a.slot===5||C.lit(h,1)||NB.time-(v.lastLit??-9)<(v.blaze>NB.time?LITGAP*.6:LITGAP))return;
  if(a.thrown){if(a.thrown.n)return;a.thrown.n=1}else if(NB.time-v.critAt<.12&&NB.time>=v.critAt)return;v.critAt=NB.time;
  if(glowing(h)||v.oneSpark&&v.blaze>NB.time){v.sparkT=0;v.lastLit=NB.time;C.proc(1,12);sfx("ignite",h.x,{vol:1.1,pitch:.8});sfx("flare",h.x,{vol:.5,pitch:1.5});lit(h.x,h.z,"ember",24,.4);fx.ring(h.x,h.z,2,{school:"ember",dur:.35});fx.burst(h.x,2.4,h.z,{school:"ember",n:14,speed:5,size:.2,up:4});hang(h)}
  else{v.sparkT=NB.time+WARM;sfx("ignite",h.x,{vol:.5,pitch:1.5});fx.burst(h.x,1.6,h.z,{school:"ember",n:7,speed:3,size:.13,up:4});sparkLeaf(h)}});
/* the spark can be seen: a small burning leaf runs round her head */
function sparkLeaf(h){const v=h.vars;if(v.leaf&&!v.leaf.gone)return;const o=FIRELEAF();o.rotation.order="YXZ";v.leaf=prop(o,{dur:99,update(p){const l=v.sparkT-NB.time;if(!h.alive||l<=0)return false;const a=p.t*6.5;o.position.set(h.x+Math.sin(a)*.75,1.75+(h.y||0)+Math.sin(p.t*5)*.12,h.z+Math.cos(a)*.75);o.rotation.set(PI/2,a+PI/2,0);o.scale.setScalar(.62*Math.min(1,p.t*10,l*5));o.visible=h.model.root.visible},end(){fx.burst(o.position.x,o.position.y,o.position.z,{school:"ember",n:4,speed:2,size:.12,up:2})}})}
/* and so can the great fireball that waits: it stands over her head until she throws it. fed: how much it has grown (a learned node) */
function hang(h){const v=h.vars;if(v.sun&&!v.sun.gone)return;const o=new T.Group(),a=inked("mbSunCoat",()=>{const l=[[new T.IcosahedronGeometry(.42,2),"#fff0b8",{glow:1.5,grad:0}]];for(let i=0;i<9;i++){const t=i*TAU/9;l.push([blade(.85+.2*(i%3),.2,{n:7,k:.6,torn:.15}),["#4a94ff","#9ccbff","#2a63e0"][i%3],{r:[0,0,-t],p:[Math.sin(t)*.3,Math.cos(t)*.3,0],glow:1,grad:.1}])}return l},.022);o.add(a);o.rotation.x=LEAN;let k=.2;
  v.sun=prop(o,{dur:999,update(p,dt){if(!h.alive||!C.lit(h,1))return false;const n=v.fed||0;k=NB.damp(k,.46+.15*n,7,dt);o.position.set(h.x,(h.y||0)+2.5+k*.75,h.z);a.rotation.z=p.t*(1.6+.8*n);o.scale.setScalar(Math.max(.02,k*(1+.07*Math.sin(p.t*(8+3*n)))));o.visible=h.model.root.visible},end(){v.sun=null}})}
/* fire: a burning leaf. A critical one sets the foe on fire, see above */
function leafShot(h,x,z,ang,ab,big,dmg,o={}){
  const p=C.shoot(Object.assign({src:h,x,z,ang,speed:big?25:24,r:big?.55:.3,school:"ember",visual:"shard",dmg,pierce:big?2:0,ability:ab,knock:big?7:1.5,
    onHit(t,p){fx.burst(p.x,1.1,p.z,{school:p.school,n:big?14:5,speed:big?7:4,size:big?.18:.12});
      if(big){fx.ring(t.x,t.z,1.5,{school:p.school,dur:.28});fx.slash(t.x,t.z,p.ang,{school:p.school,len:1.8,arc:2.2,heavy:true});lit(t.x,t.z,p.school,22);NB.render.shake(.14)}}},o));
  const m=o.jade?LEAFDART():FIRELEAF(),g=m.children[0],k=big?2.1:o.size||1.1;m.rotation.order="YXZ";m.scale.setScalar(k);return carry(p,m,(q,t)=>{q.rotation.set(PI/2,p.ang,0);g.rotation.y=t*(big?13:20)});
}
function plantLeaf(h,x,z){
  const q=C.free(x,z,.5),v=h.vars,obj=GROVE();obj.position.set(q.x,0,q.z);
  v.grove=v.grove.filter(p=>!p.gone);while(v.grove.length>=3){const o=v.grove[0];dropProp(o);if(v.grove[0]===o)v.grove.shift()}
  const L=prop(obj,{x:q.x,z:q.z,r:1.3,dur:10,pulse:1,update(p,dt){
      const head=obj.userData.head,a=NB.ang(p,h);p.pulse=Math.max(0,p.pulse-dt*3.5);
      obj.scale.set(1,ease(p.t*3.6)*(p.dur-p.t<.3?Math.max(.05,(p.dur-p.t)*3.3):1),1);head.rotation.y=p.t<dt*2?a:NB.turn(head.rotation.y,a,6*dt);head.rotation.x=Math.sin(p.t*1.7)*.05-p.pulse*.25;head.rotation.z=Math.sin(p.t*1.1)*.04;head.scale.setScalar(1+p.pulse*.18);
    },end(p){const i=v.grove.indexOf(p);if(i>=0)v.grove.splice(i,1);fx.burst(p.x,1.2,p.z,{school:"rime",n:12,speed:4,size:.16})}});
  v.grove.push(L);fx.burst(q.x,.3,q.z,{school:"rime",n:14,speed:5,size:.18,up:6});lit(q.x,q.z,"rime",22,.3);return L;
}
/* the cup of tea falls down and breaks: what is in it goes everywhere (two learned nodes) */
function dropCup(h,x,z,then){const o=TEACUP();prop(o,{dur:.24,update(p){const f=NB.clamp(p.t/.22,0,1);o.position.set(x,(1-f*f)*5+.2,z);o.rotation.set(PI*f,f*3,.4*(1-f));o.scale.setScalar(1.15*Math.min(1,p.t*14+.2))}});
  C.after(.23,()=>{if(!h.alive)return;fx.explode(x,z,1.9,{school:"glass",dur:.4});fx.burst(x,.8,z,{school:"glass",n:20,speed:8,size:.18,up:3});sfx("glassBreak",x);sfx("splash",x,{vol:.8});then()})}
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

/* leaves on a round trip: a ring of nine, radius 1 */
const mgRound=()=>{const g=new T.Group();g.add(inked("mgRound",()=>{const l=[],q=NB.rng(5);for(let i=0;i<9;i++){const a=i*TAU/9;l.push([blade(.62+.3*q(),.17,{torn:.2,n:7,fold:.3}),i%3?"#46b784":"#7fd6a0",{p:[Math.sin(a)*(.8+.3*q()),.15+q()*.9,Math.cos(a)*(.8+.3*q())],r:[1.35,a+PI/2,.3],glow:.3,grad:.15}])}return l},.02));return g};
/* the same as loose leaves: the ring closes, the leaves keep their size */
const mgLoose=()=>{const g=new T.Group();for(let i=0;i<9;i++){const m=LEAFDART(),q=new T.Group();q.rotation.y=i*TAU/9;m.rotation.set(1.35,0,.5+PI/2);m.scale.setScalar(1.25+.3*(i%3));m.position.y=.2+.35*(i%4);q.add(m);g.add(q)}g.userData.r=r=>{for(const q of g.children)q.children[0].position.z=r};return g};
/* a small cart piled with fire; it runs towards +z */
const mgCart=()=>{const g=new T.Group();g.add(inked("mgCart",()=>[[new T.BoxGeometry(.75,.24,1.05),"#9c3a26",{p:[0,.52,0]}],[new T.BoxGeometry(.86,.1,.16),"#e0a93c",{p:[0,.68,.5],glow:.3}],[new T.BoxGeometry(.86,.1,.16),"#e0a93c",{p:[0,.68,-.5],glow:.3}],...[-1,1].map(s=>[new T.TorusGeometry(.4,.07,6,18),"#4a2c1c",{p:[s*.47,.42,0],r:[0,PI/2,0]}]),...[-1,1].flatMap(s=>[0,1,2].map(i=>[new T.BoxGeometry(.05,.78,.05),"#c98a3a",{p:[s*.47,.42,0],r:[i*PI/3,0,0]}])),...[-1,1].map(s=>[new T.CylinderGeometry(.03,.03,.9,5),"#6e4226",{p:[s*.27,.6,-.9],r:[1.35,0,0]}]),
  ...[[0,1.35,.36,"#3f8dff",0],[.22,.95,.26,"#8fc4ff",.35],[-.22,1,.26,"#5aa0ff",-.35],[0,.85,.18,"#ffe9a0",0]].map(([x,L,W,c,a],i)=>[blade(L,W,{n:8,k:.55}),c,{p:[x,.6,i===3?.18:-.05],r:[-.45,0,-a],glow:1.2,grad:0}])],.022));return g};

/* a wave of the fan: it puts out shots */
const mgWave=(h,ab,ang,dmg,o={})=>{const m=mouth(h,ang);return C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang,speed:20,r:1.05*area(h),range:13,pierce:99,school:ab.school,visual:"wave",ability:ab,onTick:snuff,onHit(t,p){
    const x=t.x,z=t.z;C.damage(h,t,dmg*(p.hits.length>1&&!o.even?.75:1),{school:p.school,ability:ab,knock:o.push||4,kind:"shot",from:back(p)});fx.burst(x,1.1,z,{school:p.school,n:14,speed:7,size:.17});lit(x,z,p.school,24);p.also&&p.also(t,p)}},o))};
const mgFlick=(h,aim,dir,len=1.7)=>fx.slash(h.x,h.z,aim.ang,{school:"ember",len,arc:1.5,dir});
/* the sweep of the long fan: from the right hand to the left, flat over the ground */
const mgSwing=(h,ang,R)=>{const w=new T.Group(),f=GREATFAN();w.rotation.order="YXZ";w.add(f);prop(w,{dur:.42,update(p){const k=NB.clamp(p.t/.3,0,1),e=k*k*(3-2*k);w.position.set(h.x,.75,h.z);w.rotation.set(PI/2-.1,ang+1.8-3.6*e,0);f.rotation.y=-.75;f.scale.setScalar(R/4*Math.min(1,p.t*14)*Math.min(1,Math.max(.02,(p.dur-p.t)*10)))}});return w};

/* every great fireball is one blow for the sparks, however many foes it hits */
const oneThrow=(h,ab)=>{if(ab.thrown)return ab;const q=Object.create(ab);q.thrown={n:0};if(h.trueAb===ab)h.trueAb=q;return q};
/* the wings of fire: while they stand, every blow of hers is a critical */
NB.defStatus("mage_blaze",{name:"Wings of Fire",desc:"All your hits are critical.",glyph:"flame",school:"ember",dur:4,harmful:false});
function ablaze(h,sec){const v=h.vars;if(v.blaze>NB.time&&v.blaze-NB.time>=sec)return;const on=v.blaze>NB.time;v.blaze=NB.time+sec;v.blazeMax=sec;C.status(h,"mage_blaze",{src:h,dur:sec});sfx("ignite",h.x,{pitch:.7,vol:1.2});sfx("fire",h.x);fx.explode(h.x,h.z,2.2,{school:"ember",dur:.5});lit(h.x,h.z,"ember",34,.5,11);if(on)return;
  const g=new T.Group();for(const s of[-1,1])for(let i=0;i<4;i++){const q=new T.Group(),m=inked("mbWing"+i,()=>[[blade(1.75-.28*i,.24,{n:9,k:.6,torn:.15}),["#d6ecff","#8cc4ff","#4a94ff","#2a63e0"][i],{glow:[.3,.4,.7,1][i],grad:.1}]],.02);q.rotation.z=-s*(.75+.36*i);q.add(m);q.userData={s,i};g.add(q)}
  prop(g,{dur:30,update(p,dt){const left=v.blaze-NB.time;if(!h.alive||left<=0)return false;const k=ease(p.t*5)*Math.min(1,left*4);g.position.set(h.x-Math.sin(h.face)*.24,1.15+(h.y||0),h.z-Math.cos(h.face)*.24);g.rotation.y=h.face;g.scale.setScalar(Math.max(.02,k));g.visible=h.model.root.visible;for(const q of g.children){const{s,i}=q.userData;q.rotation.z=-s*(.7+.36*i+.16*Math.sin(p.t*9+i*.6));q.rotation.y=s*.35}p.e=(p.e||0)+dt;if(p.e>.09){p.e=0;fx.burst(h.x+NB.rand(-.6,.6),1.3,h.z+NB.rand(-.6,.6),{school:"ember",n:2,speed:1.2,size:.2,up:4})}}});
}

const MG={
  /* ---- the left hand: three burning leaves, thrown while she walks ---- */
  leaf(h,aim,ab){const m=mouth(h,aim.ang);leafShot(h,m.x,m.z,aim.ang,ab,false,48,flight(h,ab,aim));mgFlick(h,aim,1);sfx("leaf",h.x,{vol:.8,pitch:1+NB.rand(-.05,.05)})},
  /* out in a bow, through the foe, and home again through its back */
  boomerang(h,aim,ab){
    const m=mouth(h,aim.ang),t=aim.target,far=NB.clamp((t?NB.dist(h,t):aim.dist)+1.4,4,12);mgFlick(h,aim,-1);sfx("leaf",h.x,{vol:.8,pitch:1.18});
    const p=leafShot(h,m.x,m.z,aim.ang+.42,ab,false,26,{speed:26,r:.4,size:1.25,pierce:99,range:40,homing:9,target:t||null,onTick(p){
      if(!p.home){if(p.hits.length&&!p.turnAt)p.turnAt=p.trav+1.5;if(p.trav>=(p.turnAt||far+3)){p.home=true;p.first=p.hits[0]||null;p.hits=[];p.homing=0;p.ang+=PI-.5;p.dmg=0;p.onHit=(f,p)=>{C.damage(h,f,26,{school:p.school,ability:ab,kind:"second",knock:1.5,from:back(p)});fx.burst(p.x,1.1,p.z,{school:p.school,n:5,speed:4,size:.12})};sfx("leaf",p.x,{vol:.4,pitch:1.4})}else if(!t)p.homing=0}
      else{const e=p.first&&p.first.alive&&!p.hits.includes(p.first)?p.first:h;p.ang=NB.turn(p.ang,NB.ang(p,e),.34);if(e===h&&NB.dist(p,h)<.9||p.trav>34)p.range=0}}});return p;
  },
  three(h,aim,ab){
    const m=mouth(h,aim.ang),f=flight(h,ab,aim),t=f.target,o=t?C.circle("hero",t.x,t.z,4.5).filter(e=>e!==t).sort((a,b)=>NB.dist(a,t)-NB.dist(b,t)):[];
    [0,-1,1].forEach((s,i)=>C.after(i*.07,()=>{if(!h.alive)return;const n=i?mouth(h,h.face):m;leafShot(h,n.x,n.z,(i&&t&&t.alive?NB.ang(h,t):aim.ang)+s*.2,ab,false,s?0:26,Object.assign({},f,s?{homing:6,target:o[i-1]||t,onHit(e,p){C.damage(h,e,26,{school:"ember",ability:ab,kind:"second",knock:1.5,from:back(p)});fx.burst(p.x,1.1,p.z,{school:"ember",n:5,speed:4,size:.12})}}:{}));fx.slash(h.x,h.z,aim.ang+s*.3,{school:"ember",len:1.7,arc:1.2,dir:i%2?-1:1});sfx("leaf",h.x,{vol:.8,pitch:1+i*.14})}));
  },

  /* ---- the right hand: the ball grows in front of her fan while she walks ---- */
  charge(h,aim,ab){const c=h.cast,o=FIREBALL(),u=o.userData;sfx("fire",h.x,{vol:.6,pitch:1.3});prop(o,{dur:4,update(p){if(!h.alive||h.cast!==c)return false;const k=c.t/c.dur,m=mouth(h,h.face,.85);o.position.set(m.x,1.45+(h.y||0),m.z);o.rotation.set(0,h.face,0);o.scale.setScalar(.12+.42*k*k+.02*Math.sin(p.t*40));u.a.rotation.set(p.t*9,p.t*4,0);u.b.rotation.z=p.t*7}})},
  ball(h,aim,ab0){
    const ab=oneThrow(h,ab0),sure=sureFor(h,ab,1.4),t=NB.lock&&NB.lock.alive?NB.lock:aim.target,m=mouth(h,aim.ang,.9),obj=FIREBALL(),u=obj.userData,R=(sure?3.6:3)*area(h),big=sure?1.3:.95;
    sfx("fanBig",h.x,{pitch:1.05});sfx("flare",h.x,{pitch:.8});sfx("fire",h.x,{vol:1.1,pitch:.7});fx.slash(h.x,h.z,aim.ang,{school:"ember",len:3.2*big,arc:2.4,heavy:true});fx.ring(m.x,m.z,1.6*big,{school:"ember",dur:.25});if(sure)fx.explode(m.x,m.z,1.5,{school:"radiant",dur:.3});NB.render.shake(sure?.3:.2);
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:sure?27:22,r:.85,range:16*area(h),homing:t?6:0,target:t||null,school:"ember",visual:"flame",ability:ab,onTick:snuff,onHit(e,p){p.at=e},onEnd(p){
      const x=p.at?p.at.x:p.x,z=p.at?p.at.z:p.z;if(!h.alive)return;for(const e of C.circle("hero",x,z,R)){const c=!!iced(e);C.damage(h,e,e===p.at?BALL:NEARBALL,{school:"ember",ability:ab,crit:.15,knock:e===p.at?8:6,from:e===p.at?back(p):{x,z},forceCrit:sure||c});ignite(h,e,1)}
      fx.explode(x,z,R,{school:"ember",dur:.65});fx.explode(x,z,R*.5,{school:"radiant",dur:.35});fx.ring(x,z,R+.8,{school:"ember",dur:.4});fx.ground(x,z,R*.8,{school:"ember",dur:4});fx.burst(x,1,z,{school:"ember",n:sure?34:20,speed:11,size:.26,up:6});lit(x,z,"ember",40,.4,12,2.4);sfx("flare",x,{pitch:.6});sfx("slam",x,{vol:.8,pitch:.9});NB.render.shake(.6);NB.emit("fireball",{h,x,z,ab,free:sure})}});
    let e=0;carry(p,obj,(q,s,p,dt)=>{q.position.y=1.35;q.rotation.set(0,p.ang,0);q.scale.setScalar(big*(1+.2*(ab.fed||0))*Math.min(1,.45+s*6)*(1+.06*Math.sin(s*31)));u.a.rotation.set(s*9,s*4,0);u.b.rotation.z=s*7;if((e+=dt)>.035){e=0;fx.burst(p.x-Math.sin(p.ang)*.7,1.3,p.z-Math.cos(p.ang)*.7,{school:"ember",n:3,speed:2,size:.26,up:2})}});
  },

  /* ---- Q: one snap of the fingers, and the foe is on fire. It never misses and it needs no hands, so it goes in between ---- */
  flick(h,aim,ab){
    const t=near(h,aim,15,5);if(!t)return;const m=mouth(h,NB.ang(h,t),.5),x=t.x,z=t.z;fx.beam(m.x,1.5,m.z,x,1.15,z,{school:"ember",w:.22,dur:.16});sfx("ignite",h.x,{vol:1,pitch:1.25});sfx("snap",h.x,{vol:.7,pitch:1.3});fx.burst(m.x,1.5,m.z,{school:"ember",n:8,speed:4,size:.14,up:3});
    for(const e of C.circle("hero",x,z,2.2*area(h)))if(e!==t)C.damage(h,e,NEARFLICK,{school:"ember",ability:ab,kind:"second",knock:3,from:{x,z}});C.damage(h,t,FLICK,{school:"ember",ability:ab,kind:"spell",forceCrit:true,knock:5});
    fx.explode(x,z,2.1*area(h),{school:"ember",dur:.4});fx.burst(x,1.2,z,{school:"ember",n:16,speed:9,size:.2,up:5});lit(x,z,"ember",28,.25,8);sfx("flare",x,{vol:.8,pitch:1.2});NB.render.shake(.22);
  },

  /* ---- E: winter around her feet ---- */
  winter(h,aim,ab){
    const x=h.x,z=h.z,R=6.2*area(h),sure=isTrue(h,ab);C.shield(h,45);plantLeaf(h,x-aim.dx*1.5,z-aim.dz*1.5);
    for(const e of C.circle("hero",x,z,R)){C.damage(h,e,PALM,{school:"rime",ability:ab,forceCrit:sure,knock:2,from:{x,z}});if(e.alive){cold(h,e,4);freeze(h,e,2.6,ab,true)}}
    calm(x,z,R,"rime");fx.explode(x,z,R*.7,{school:"rime",dur:.5});fx.ring(x,z,R,{school:"rime",dur:.4});fx.ring(x,z,R*.6,{school:"glass",dur:.3});fx.ground(x,z,R,{school:"rime",dur:4});for(let i=0;i<9;i++){const a=i*TAU/9;fx.burst(x+Math.sin(a)*R*.72,.4,z+Math.cos(a)*R*.72,{school:"rime",n:7,speed:6,size:.2,up:6})}
    lit(x,z,"rime",30,.35,12);NB.render.shake(.3);sfx("frost",x,{pitch:.8});sfx("freezeOver",x,{vol:.7});sfx("root",x,{vol:.5});
  },

  /* ---- R: her boy's toys. Five carts of fire run in from all sides and meet, and the place goes on burning ---- */
  carts(h,aim,ab){
    const at=mgSpot(h,aim,12),A=NB.ang(h,at),R=4.4*area(h),T1=.5,sure=sureFor(h,ab,1);sfx("ignite",h.x);sfx("bullCharge",h.x,{vol:.5,pitch:1.5});
    for(let i=0;i<5;i++){const b=A+(i-2)*.95,x0=h.x+Math.sin(b)*1.7,z0=h.z+Math.cos(b)*1.7,sd=(i-2)*2.7,mx=(h.x+at.x)/2+Math.cos(A)*sd,mz=(h.z+at.z)/2-Math.sin(A)*sd,obj=mgCart();let e=0;
      prop(obj,{dur:T1,update(p,dt){const k=Math.min(1,p.t/T1),u=k*k*(1.6-.6*k),v=1-u,x=v*v*x0+2*u*v*mx+u*u*at.x,z=v*v*z0+2*u*v*mz+u*u*at.z,dx=2*v*(mx-x0)+2*u*(at.x-mx),dz=2*v*(mz-z0)+2*u*(at.z-mz);obj.position.set(x,Math.abs(Math.sin(p.t*22+i))*.13,z);obj.rotation.set(0,Math.atan2(dx,dz),Math.sin(p.t*19+i)*.1);obj.scale.setScalar(1.2*Math.min(1,.2+p.t*8));e+=dt;if(e>.05){e=0;fx.burst(x,.35,z,{school:"ember",n:3,speed:2,size:.2,up:3})}}})}
    fx.ring(at.x,at.z,R,{school:"ember",dur:T1+.05});
    C.after(T1,()=>{if(!h.alive)return;for(const e of C.circle("hero",at.x,at.z,R)){C.damage(h,e,CARTS,{school:"ember",ability:ab,knock:5,from:at,forceCrit:sure});if(e.alive){ignite(h,e,2);C.lift(e,1.2,.45)}}
      fx.explode(at.x,at.z,R*.9,{school:"ember",dur:.6});fx.ring(at.x,at.z,R+1,{school:"ember",dur:.45});for(let i=0;i<5;i++){const b=i*TAU/5;fx.explode(at.x+Math.sin(b)*2.6,at.z+Math.cos(b)*2.6,1.2,{school:"ember",dur:.5})}lit(at.x,at.z,"ember",36,.4,13,2.6);sfx("slam",at.x,{vol:.9});sfx("flare",at.x,{pitch:.7});NB.render.shake(.5);let n=0;
      C.zone({src:h,x:at.x,z:at.z,r:R,dur:5+(h.vars.longFire||0),every:.5,delay:.3,school:"ember",visual:"fire",onTick(l){for(const e of l){C.damage(h,e,GROUND,{school:"ember",ability:ab,kind:"dot"});if(n%2===0)ignite(h,e,1)}
        /* and the fire goes round: whoever burns passes it on */
        if(n++%2)for(const e of C.foesOf("hero").filter(e=>C.has(e,"burn")&&C.sees(e)))for(const f of C.circle("hero",e.x,e.z,2.6))if(f!==e&&!C.has(f,"burn")){ignite(h,f,1);fx.beam(e.x,1,e.z,f.x,1,f.z,{school:"ember",w:.12,dur:.25});sfx("ignite",f.x,{vol:.3,pitch:1.6})}}})});
  },

  /* ---- F: the fan as big as a roof, and wings of fire for whoever holds it ---- */
  fortynine(h,aim,ab){
    const q=mgSpot(h,aim,10),R=5.6*area(h),obj=GREATFAN();C.shield(h,60);ablaze(h,WINGSEC+.5);obj.rotation.order="YXZ";sfx("fanBig",q.x);fx.ring(q.x,q.z,R,{school:"gale",dur:1});lit(q.x,q.z,"gale",18,1,12,4);
    /* the fan comes in from the side, square to her line of sight, so it beats across the field and not across her */
    let ux=q.x-h.x,uz=q.z-h.z;const ul=Math.hypot(ux,uz);if(ul<.5){ux=0;uz=-1}else{ux/=ul;uz/=ul}let lx=-uz,lz=ux;if(Math.abs(lz)>.5?lz>0:lx<0){lx=-lx;lz=-lz}const yaw=Math.atan2(-lx,-lz),by=NB.clamp(ul-2.4,0,2.3),fx0=q.x-ux*by,fz0=q.z-uz*by;
    const beatT=.13,last=7*beatT+.25;prop(obj,{dur:last+.35,update(p){
      const w=p.t/beatT,side=Math.floor(w)%2?1:-1,f=w%1,sw=p.t<last-.25?side*(1-2*f*f*(3-2*f)):0,up=p.t>last-.25?NB.clamp((p.t-last+.25)/.25,0,1):0,s=R*.36*ease(p.t*5)*Math.min(1,Math.max(.02,(p.dur-p.t)*3.5));
      obj.scale.setScalar(s);obj.position.set(fx0-lx*R*.92,1.5+Math.sin(up*PI)*2.2-up*1,fz0-lz*R*.92);obj.rotation.set(-1.42+Math.sin(up*PI)*.75-up*.12,yaw-sw*.5,sw*.5);const hx=h.x-fx0,hz=h.z-fz0,al=hx*lx+hz*lz;veil(obj,al>-R*1.2&&al<R*.65&&Math.abs(hx*lz-hz*lx)<R*.36)}});
    for(let i=0;i<7;i++)C.after(.06+i*beatT,()=>{
      for(const e of C.circle("hero",q.x,q.z,R)){C.damage(h,e,20,{school:i%2?"gale":"rime",ability:ab,kind:"second"});mgPull(e,q.x,q.z,.35,1)}
      fx.slash(q.x,q.z,i%2?.6:-2.4,{school:i%2?"gale":"rime",len:R*.95,arc:3.3,dir:i%2?1:-1,heavy:true});sfx("fan",q.x,{pitch:.8+i*.06});if(i%2)sfx("gust",q.x,{vol:.4+.06*i,pitch:.9+i*.05})});
    C.after(last,()=>{if(!h.alive)return;
      for(const e of C.circle("hero",q.x,q.z,R)){C.damage(h,e,WAVE49,{school:"rime",ability:ab,from:q});freeze(h,e,2,ab,true)}
      fx.explode(q.x,q.z,R*.6,{school:"gale",dur:.6});fx.explode(q.x,q.z,R*.4,{school:"rime",dur:.7});fx.ring(q.x,q.z,R,{school:"rime",dur:.5});fx.ground(q.x,q.z,R,{school:"rime",dur:5});for(let i=0;i<7;i++){const a=i*TAU/7;fx.burst(q.x+Math.sin(a)*R*.5,.6,q.z+Math.cos(a)*R*.5,{school:i%2?"rime":"gale",n:14,speed:9,size:.2,up:6})}
      lit(q.x,q.z,"rime",26,.35,13,3);sfx("fanBig",q.x,{pitch:.7,vol:1.3});sfx("slam",q.x,{vol:.9});NB.hitstop(.12);NB.render.shake(.85);
    });
  }
};
NB.forms.mage={moves:{
  L:{name:"Apricot Leaf",desc:`One burning leaf for ${N(48)}.`,w:1,wind:.12,lock:.44,chain:.33,move:.95,anim:"attack1",use:MG.leaf},
  LL:{name:"There and Back",desc:`A leaf cuts twice for ${N(26)}, going out and coming home.`,w:1,wind:.12,lock:.44,chain:.33,move:.95,anim:"attack2",use:MG.boomerang},
  LLL:{name:"Three at Once",desc:`Three leaves for ${N(26)} each. They look for three foes.`,w:1,wind:.14,lock:.52,chain:.42,move:.9,anim:"flurry",use:MG.three}
}};
C.POW.mage={};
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
NB.classes.mage={id:"mage",name:"Mage",trade:"Fan of Plantain Cave",heroName:"Princess Iron Fan",title:"Mistress of Plantain Cave",role:"Long range. Fire and ice. Hits hard, breaks easily",difficulty:2,color:"#45b88c",hp:285,speed:6.3,procs:true,
  blurb:"The whole country pays her to blow its fires out. She lent her fan to a monkey once, and has not been in a good mood since.",
  play:["Hold the attack and walk. A critical hit leaves a spark for a moment.","Press Q while it glows: the second critical lights the Great Fireball. Throw it with the right button at once.","E freezes everybody near you, and frozen foes are always hit critically. F gives you eight seconds of nothing else."],
  resource:{name:"Heat",color:"#ff9a5c",max:100,start:60,regen:0,desc:"Burning leaves fill it. A Great Fireball you cast yourself uses it."},
  pips:{name:"Sparks",max:2,color:"#ff8a3c",glyph:"flame",desc:"Two critical hits in a row light a free Great Fireball.",get:h=>C.lit(h,1)?2:glowing(h)?1:0},
  buff:{name:"Wings of Fire",color:"#58a6ff",get:h=>h.vars.blaze>NB.time?Math.min(1,(h.vars.blaze-NB.time)/(h.vars.blazeMax||WINGSEC)):0},
  glow:(h,s)=>s===1&&C.lit(h,1)||s===2&&glowing(h)&&!C.lit(h,1)&&h.abs[2].ch>0,
  next(h){const v=h.vars,on=v.blaze>NB.time,t=NB.lock&&NB.lock.alive?NB.lock:C.nearest("hero",h.x,h.z);if(!t)return 0;
    if(C.lit(h,1)&&can(h,1))return 1;if(can(h,5))return 5;
    if(can(h,2)&&(glowing(h)||h.abs[2].ch>=h.abs[2].charges&&!h.cast||on))return 2;
    if(h.cast)return 0;
    if(!on&&can(h,3)&&(iced(t)?0:NB.dist(h,t)-t.r<5.8*area(h)))return 3;
    if(can(h,4)&&!on)return 4;
    return !on&&can(h,1)?1:0},
  back:{name:"Cold Shoulder",desc:`Frost bursts out of her: all foes near you freeze, and you gain ${N(50)} shield.`,use(h,src){
    const x=h.x,z=h.z,R=4.6*area(h);C.shield(h,50);for(const e of C.circle("hero",x,z,R)){cold(h,e,4);freeze(h,e,1.8,null,true)}if(src&&src.alive&&!iced(src))freeze(h,src,1.8,null,true);
    fx.explode(x,z,R*.7,{school:"rime",dur:.45});fx.ring(x,z,R,{school:"rime",dur:.4});fx.ground(x,z,R*.8,{school:"rime",dur:3});for(let i=0;i<8;i++){const a=i*TAU/8;fx.burst(x+Math.sin(a)*R*.6,.5,z+Math.cos(a)*R*.6,{school:"rime",n:7,speed:7,size:.2,up:5})}lit(x,z,"rime",26,.3,10);sfx("freezeOver",x,{vol:.8});sfx("frost",x,{pitch:.7})}},
  dash:{name:"Eighty-Four Thousand Li",desc:"Blink a long way. Works even while stunned or held.\nSlows foes where you stood.",dist:6,time:.07,cd:1.1,onDash(h,a){
    const x=h.x,z=h.z,R=2.8*area(h),q=blinkTo(h,a,6),root=h.model.root;h.vars.from={x,z};sfx("fan",x,{pitch:1.4});sfx("frost",x,{vol:.6,pitch:1.3});fx.explode(x,z,1.1,{school:"rime",dur:.35});fx.ring(x,z,R,{school:"rime",dur:.32});fx.burst(x,1,z,{school:"rime",n:16,speed:6,size:.2,up:3});
    for(const e of C.circle("hero",x,z,R))cold(h,e,2.5);h.dashV=0;h.x=q.x;h.z=q.z;root.visible=false;h.vars.blink=true;
  }},
  passive:{name:"Where There Is Smoke",icon:{glyph:"flame",school:"ember"},desc:`Two critical hits in a row light a free Great Fireball. Critical hits set foes on fire.\nBelow half health, frost breaks out and shields you for ${N(75)}.`},
  init(h){const v=h.vars;v.grove=[];v.rest=0;v.sparkT=v.blaze=0;v.critAt=-9;v.fire=null;v.blink=false},
  update(h,dt){
    phrase(h);rightHand(h);const v=h.vars;v.rest-=dt;
    const on=C.lit(h,1);if(on&&!v.fire)v.fire=fx.aura(h,{school:"ember",dur:999,r:.8});else if(!on&&v.fire){v.fire.end&&v.fire.end();v.fire=null}
    if(v.blink&&h.dashT<=0){v.blink=false;h.model.root.visible=true;fx.burst(h.x,1,h.z,{school:"rime",n:14,speed:5,size:.18,up:2});fx.ring(h.x,h.z,1.3,{school:"glass",dur:.25})}
    /* held or stunned: the blink gets her out */
    if(NB.input.dash>0&&h.dashN>0&&!NB.noControl&&(C.stunned(h)||C.flag(h,"root")))for(const q of h.statuses.slice())if(q.def.stun||q.def.root)C.cleanse(h,q.id);
    if(v.grove.length)for(const p of C.shots)if(p.team==="foe"&&!p.snuffed)for(const L of v.grove)if(Math.hypot(p.x-L.x,p.z-L.z)<L.r){L.pulse=1;douse(p,"rime");break}
  },
  abilities:[
   basic({id:"mage_leaf",name:"Burning Leaves",icon:{glyph:"leaf",school:"ember"},school:"ember",range:13,gain:7,
    desc:`Hold. Throws burning leaves for ${N(48)}, ${N(52)} and ${N(78)} while you walk.\nCritical hits leave a spark and set the foe on fire.`,use(h,aim,ab){MG.leaf(h,aim,ab)}}),
   {id:"mage_false",name:"Great Fireball",icon:{glyph:"flame",school:"ember"},school:"ember",range:13,plain:true,cost:35,cd:0,cast:1.1,castMove:.9,lock:.24,move:.8,anim:"release",onStart:MG.charge,
    desc:`Hits for ${N(BALL)}, foes close by for ${N(NEARBALL)}, and they burn.\nTwo critical hits in a row light it: free, at once, always critical.`,use(h,aim,ab){MG.ball(h,aim,ab)}},
   {id:"mage_flick",name:"Snap of the Fingers",icon:{glyph:"nova",school:"ember"},school:"ember",range:14,charges:2,cd:7,between:true,lock:.16,move:.95,anim:"attack2",usable:needFoe(14),
    desc:`A foe goes up in flames for ${N(FLICK)}, always critical. ${N(NEARFLICK)} to foes close by.\nWorks in the middle of a cast. Two charges.`,use(h,aim,ab){MG.flick(h,aim,ab)}},
   {id:"mage_grove",name:"Plantain in Winter",icon:{glyph:"shard",school:"rime"},school:"rime",range:6,cd:12,lock:.26,move:.7,anim:"stomp",
    desc:`Winter around your feet: ${N(PALM)} damage, and all foes near you freeze. Stops shots.\nFrozen foes are always hit critically. The Great Fireball breaks the ice for ${N(SHATTER)} more.`,use(h,aim,ab){MG.winter(h,aim,ab)}},
   {id:"mage_carts",name:"Five Fire Carts",icon:{glyph:"evwheel",school:"ember"},school:"ember",range:12,cost:20,cd:13,lock:.32,move:.6,anim:"palm",
    desc:`Your boy's toys meet at the foe for ${N(CARTS)}. The ground burns for 5 seconds,\n${N(GROUND)} twice a second, and the fire jumps from foe to foe.`,use(h,aim,ab){MG.carts(h,aim,ab)}},
   {id:"mage_fortynine",name:"Forty-Nine Waves",icon:{glyph:"spiral",school:"gale"},school:"gale",range:10,ult:true,cast:.35,castMove:.7,anim:"release",onStart:windup("gale"),
    desc:`A giant fan pulls foes together and comes down for ${N(WAVE49)}. It freezes them.\nYou get wings of fire: for ${WINGSEC} seconds all your hits are critical.`,use(h,aim,ab){MG.fortynine(h,aim,ab)}}
  ]};
FRESH.mage=h=>{const v=h.vars;v.grove.length=0;v.fire=v.sun=v.leaf=null;v.sparkT=0;if(C.lit(h,1))hang(h);if(v.blink){v.blink=false;h.model.root.visible=true}if(!v.warm){v.warm=true;for(const f of[mgRound,mgCart,GROVE,GREATFAN,TEACUP,LEAFDART,FIRELEAF,FIREBALL,ICEFOOT])f()}};
/* for the build file */
(NB.kit=NB.kit||{}).mg={hang,freeze,shatter,cold,iced,ignite,ablaze,oneThrow,glowing,dropCup,STRIKE,MG,TEACUP,FIRELEAF,LEAFDART,GROVE,BALL,GROUND};
/* ================================================================== */
/* TANG SANZANG, the pilgrim. Two faces. In the light: verses that mark demons, and healing that burns them.
   Every word fills his memory. Half a memory pays for the lotus that shuts, and every lotus brings one old life back to his mind. With three of them
   he is the Golden Cicada again, for as long as he keeps feeding it: wings, violet light, the truth instead of the lotus, lasting pain. */
/* ================================================================== */
NB.defStatus("priest_mark",{name:"Marked",desc:"Hurts every second. Takes damage when your skills heal you.",glyph:"sutra",school:"radiant",dur:9,every:1,dot:14});
NB.defStatus("priest_listen",{name:"Listening",desc:"Walks slowly.",glyph:"foot",school:"radiant",dur:1,mods:{speed:.55}});
NB.defStatus("priest_seated",{name:"Lotus Seat",desc:"35% faster. When the shield is gone, the lotus bursts.",glyph:"lotus",school:"spirit",harmful:false,dur:4,mods:{speed:1.35}});
NB.defStatus("priest_circlet",{name:"Circlet",desc:"Every attack it makes hurts it.",glyph:"crown",school:"radiant",dur:6});
NB.defStatus("priest_pain",{name:"Lasting Pain",desc:"Hurts every second.",glyph:"tear",school:"hollow",dur:6,every:1,dot:10});
NB.defStatus("priest_cicada",{name:"The Golden Cicada",desc:"Hits 20% harder. Every hit leaves lasting pain.",glyph:"wing",school:"hollow",dur:60,harmful:false,mods:{speed:1.12}});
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
const BITE=45,WAKE=120;
/* his numbers. ray: the basic words, big: the third one. dev: the lotus that shuts */
const PRN={ray:72,big:106,near:.45,Q:230,seat:320,dev:400,devR:3,truth:420,song:40,last:240,chant:30,amen:260,light:900,petal:60,heal:.055};
function tighten(h,t){
  const s=C.has(t,"priest_circlet");if(!s||s.next>NB.time||!t.alive)return;s.next=NB.time+.55;s.squeeze=1;
  C.damage(h,t,BITE,{school:hue(),ability:s.ab,kind:"echo"});if(!t.boss)t.mvx=t.mvz=0;fx.ring(t.x,t.z,t.r+.9,{school:hue(),dur:.25});fx.burst(t.x,(t.h||1.8)*.95,t.z,{school:hue(),n:9,speed:4,size:.13,up:4});sfx("woodfish",t.x,{pitch:1.5});sfx("ringstaff",t.x,{vol:.5,pitch:1.5});
}
function wearCirclet(h,t,ab){
  let s=C.has(t,"priest_circlet");const old=!!s;s=C.status(t,"priest_circlet",{src:h});if(!s)return;s.ab=ab;s.next=old?s.next:NB.time+.3;if(old)return;s.squeeze=0;
  const obj=CIRCLET(),r=Math.max(.42,t.r*.95);prop(obj,{dur:30,update(p,dt){if(!t.alive||t.gone||!C.has(t,"priest_circlet"))return false;s.squeeze=Math.max(0,s.squeeze-dt*3.2);const drop=1-NB.clamp(p.t*6,0,1);obj.position.set(t.x,(t.y||0)+(t.h||1.8)*.93+drop*2,t.z);obj.rotation.set(.12,t.face,0);obj.scale.setScalar(r*(1+drop*1.6-s.squeeze*.34))}});
}
/* a temple bell, radius 1 at the mouth */
const prBell=()=>{const g=new T.Group();g.add(inked("prBell",()=>[[lathe([[1.02,0],[1.06,.12],[.94,.3],[.86,.9],[.78,1.4],[.6,1.72],[.3,1.86],[0,1.9]],22),"#b88a3a",{glow:.28,grad:.35}],...[[.985,.2],[.875,.8],[.79,1.35]].map(([r,y])=>[new T.TorusGeometry(r,.035,5,26),"#ffe08a",{p:[0,y,0],r:[PI/2,0,0],glow:.8}]),[new T.TorusGeometry(.19,.06,6,14),"#8a5f22",{p:[0,2.02,0]}],...[0,1,2,3].flatMap(i=>[0,1,2].map(j=>[new T.SphereGeometry(.06,6,5),"#ffe08a",{p:[Math.sin(i*PI/2+.4+j*.28)*.84,1.08,Math.cos(i*PI/2+.4+j*.28)*.84],glow:.5}]))],.03));return g};
const GOLD_="#e8bf5a";
/* a sutra as long as a road, unrolled along +z; the roller at its end */
const prRoad=()=>{const g=new T.Group(),b=new T.Group();b.add(mesh(geo("prRoad",()=>{const l=[[new T.BoxGeometry(2.7,.03,12),"#f4e3b8",{p:[0,0,6],glow:.4,grad:0}],...[-1,1].map(s=>[new T.BoxGeometry(.22,.04,12),"#b5452e",{p:[s*1.42,.005,6],glow:.3,grad:0}]),...[-1,1].map(s=>[new T.BoxGeometry(.05,.05,12),GOLD_,{p:[s*1.27,.01,6],glow:.8,grad:0}])],q=NB.rng(23);
    /* only brush marks, no letters */
    for(let c=-2;c<=2;c++){let z=.5;while(z<11.5){const d=.1+q()*.32;if(q()>.12)l.push([new T.BoxGeometry(.07+q()*.12,.02,d),"#3a2117",{p:[c*.48+(q()-.5)*.08,.028,z+d/2],r:[0,(q()-.5)*.4,0],grad:0}]);z+=d+.1}}return l}),solid(),false));
  const r=inked("prRoller",()=>[[new T.CylinderGeometry(.24,.24,2.7,12),"#ead7a4",{r:[0,0,PI/2],glow:.3}],[new T.CylinderGeometry(.09,.09,3.5,8),"#7a2f2a",{r:[0,0,PI/2]}],...[-1,1].map(s=>[new T.SphereGeometry(.17,8,6),GOLD_,{p:[s*1.8,0,0],glow:.6}])],.026);g.add(b,r);g.userData={b,r};return g};
const prFall=(at,obj,wind,o)=>prop(obj,{dur:wind+(o.stay||.4),update(p){if(!at.live())return false;const f=NB.clamp((p.t-wind+(o.fall||.2))/(o.fall||.2),0,1),out=p.dur-p.t<.2&&p.t>wind?1-(p.dur-p.t)/.2:0,up=o.lift?out*out*9:0,sq=p.t>wind?1-.16*Math.max(0,1-(p.t-wind)*9):1.06;obj.visible=f>0;obj.position.set(at.x,(o.y||0)+(o.from||9)*(1-f*f)+up,at.z);obj.rotation.set(0,o.ry||0,o.tilt?o.tilt*(1-f):0);const s=(o.s||1)*(o.lift?1:1-out*.98);obj.scale.set(s*(2-sq),s*sq,s*(2-sq));o.each&&o.each(p,f)}});
/* ================= the words, and what they do ================= */
/* everything he says feeds his memory; the Cicada lives on it and stays a little longer. Hunger grows with every second */
const feed=(h,n)=>{const v=h.vars;if(v.dark>0)v.dark=Math.min(v.darkMax||DARK,v.dark+n*.045*(h.mods.gain||1));else C.gain(n)};
const prHit=(h,t,n,ab,o)=>C.damage(h,t,n,Object.assign({school:hue(),ability:ab},o));
/* the basic attack: a line of light from his mouth to the foe. It holds the foe back, marks it, and the third one is heard by everybody who is marked */
function ray(h,aim,ab,n,big){
  const t=aim.target&&aim.target.alive?aim.target:near(h,aim,13,6)||seen(h.x,h.z,12),a=t?NB.ang(h,t):aim.ang,m=mouth(h,a,.55),s=hue();sfx("woodfish",h.x,{pitch:big?.8:1+.12*(ab.step||0),vol:.9});if(big)sfx("sutra",h.x,{vol:.55,pitch:isDark()?.7:1.15});
  if(!t){const L=reach(h.x,h.z,a,8);fx.beam(m.x,1.4,m.z,h.x+Math.sin(a)*L,1,h.z+Math.cos(a)*L,{school:s,w:.12,dur:.3});return}
  const x=t.x,z=t.z,T=(t.h||1.8)*.6;fx.beam(m.x,1.42,m.z,x,T,z,{school:s,w:big?.42:.2,dur:big?.4:.44});fx.beam(m.x,1.42,m.z,x,T,z,{school:"owngold",w:big?.13:.07,dur:.4});fx.burst(x,T,z,{school:s,n:big?14:7,speed:big?6:4,size:.14});lit(x,z,s,big?24:12,.2,6);
  prHit(h,t,n,ab,{knock:big?4:1});if(t.alive){markUp(h,t);C.status(t,"priest_listen",{src:h})}feed(h,big?8:6);
  if(!big)return;NB.render.shake(.1);fx.ring(x,z,2,{school:s,dur:.3});let k=0;const l=C.circle("hero",x,z,2.2*area(h));for(const e of marked(h.x,h.z,13))if(!l.includes(e))l.push(e);
  for(const e of l){if(e===t||k>6)continue;k++;fx.beam(x,T,z,e.x,1.2,e.z,{school:s,w:.16,dur:.3});fx.burst(e.x,1.2,e.z,{school:s,n:6,speed:4,size:.13});prHit(h,e,n*PRN.near,ab,{kind:"second",knock:1});if(e.alive){markUp(h,e);C.status(e,"priest_listen",{src:h})}}
}
/* Q: the golden band falls on one head and shuts; everybody near hears it and is marked */
function squeeze(h,aim,ab){
  const t=near(h,aim,14,6)||seen(h.x,h.z,14);if(!t){if(!isTrue(h,ab)&&ab.charges)ab.ch=Math.min(ab.charges,ab.ch+1);return}const sure=isTrue(h,ab),s=hue();h.face=NB.ang(h,t);sfx("ringstaff",h.x,{pitch:1.25});sfx("sutra",h.x,{pitch:1.2,vol:.6});fx.ring(h.x,h.z,1.5,{school:s,dur:.25});
  const o=CIRCLET(),T1=.13;prop(o,{dur:.5,update(p){const k=NB.clamp(p.t/T1,0,1);o.position.set(t.x,(t.y||0)+(t.h||1.8)*.9+(1-k)*2.4,t.z);o.rotation.y=p.t*9;o.scale.setScalar(Math.max(.02,NB.lerp(3.2,t.r+.3,k*k)*(sure?1.25:1)*Math.min(1,(p.dur-p.t)*8)))}});
  C.after(T1,()=>{if(!t.alive)return;const x=t.x,z=t.z,R=4.4*area(h);C.interrupt(t);prHit(h,t,PRN.Q,ab,{knock:6,forceCrit:sure});wearCirclet(h,t,ab);for(const e of C.circle("hero",x,z,R)){markUp(h,e);if(e!==t){fx.beam(x,1.7,z,e.x,1.3,e.z,{school:s,w:.12,dur:.28});prHit(h,e,PRN.Q*.3,ab,{kind:"second",knock:3,from:{x,z}})}}
    fx.explode(x,z,sure?2.4:1.7,{school:s,dur:.4});fx.ring(x,z,R,{school:s,dur:.4});if(sure)fx.column(x,z,{school:s,dur:.45,r:.9});fx.burst(x,1.8,z,{school:s,n:sure?26:14,speed:8,size:.2,up:4});lit(x,z,s,sure?40:26,.3,10);sfx("ringstaff",x,{pitch:1.5});sfx("slam",x,{pitch:sure?.95:1.25,vol:sure?1:.7});sfx("bellSmall",x,{pitch:.8});NB.hitstop(sure?.07:.04);NB.render.shake(sure?.36:.22)});
}
/* H in the light: a lotus opens under the foe and shuts. What was inside feeds him, and one old life comes back to him */
function devour(h,aim,ab){
  const q=mgSpot(h,aim,13),t=q.t||seen(h.x,h.z,13),sure=sureFor(h,ab,.6),T1=sure?.17:.3,obj=LOTUS(),R=PRN.devR*area(h);if(t&&!q.t){q.x=t.x;q.z=t.z}const at=()=>{if(t&&t.alive){q.x=t.x;q.z=t.z}};sfx("lotus",q.x,{pitch:.85});sfx("sutra",h.x,{pitch:.85,vol:.8});fx.ring(q.x,q.z,R,{school:"spirit",dur:.35});fx.beam(h.x,1.4,h.z,q.x,.6,q.z,{school:"radiant",w:.18,dur:.3});
  prop(obj,{dur:T1+.6,update(p){if(p.t<T1)at();const g=ease(p.t*(sure?12:7)),k=NB.clamp((p.t-T1+.1)/.1,0,1),o=p.t>T1+.24?NB.clamp((p.t-T1-.24)*5,0,1.2):0;obj.userData.open(Math.max(1.12-1.2*k*k,o));obj.position.set(q.x,.05,q.z);obj.rotation.y=p.t*2.5;obj.scale.setScalar(2.2*g*(k>=1&&!o?.94+.08*Math.cos(p.t*60):1)*Math.min(1,Math.max(.02,(p.dur-p.t)*7)))}});
  C.after(T1*.5,()=>{for(const e of C.circle("hero",q.x,q.z,R+.8))mgPull(e,q.x,q.z,.85,.7)});
  C.after(T1,()=>{if(!h.alive)return;at();const x=q.x,z=q.z,l=C.circle("hero",x,z,R);if(t&&t.alive&&!l.includes(t))l.push(t);for(const e of l){prHit(h,e,PRN.dev*(e===t||!t?1:.75),ab,{school:"spirit",knock:0,forceCrit:sure});if(e.alive){markUp(h,e);C.status(e,"weaken",{src:h,dur:3})}}
    fx.explode(x,z,R*.85,{school:"spirit",dur:.5});fx.column(x,z,{school:"radiant",dur:.45,r:1.1});fx.burst(x,1,z,{school:"spirit",n:24,speed:8,size:.22,up:6});lit(x,z,"spirit",38,.35,11);sfx("munch",x,{pitch:.62,vol:1.2});sfx("slam",x,{vol:1,pitch:.85});sfx("bell",x,{pitch:.9,vol:.6});NB.hitstop(sure?.08:.06);NB.render.shake(.42);
    if(l.length){fx.beam(x,1,z,h.x,1.3,h.z,{school:"spirit",w:.3,dur:.4});C.after(.16,()=>{if(h.alive)mend(h,h.maxHp*PRN.heal,ab)})}NB.emit("devoured",{h,ab,x,z,l,sure});remember(h)});
}
/* one old life more. The third one wakes him */
function remember(h,n=1){const v=h.vars;if(v.dark>0)return;v.lives=Math.min(LIVES,(v.lives||0)+n);sfx("bellSmall",h.x,{pitch:.7+.2*v.lives});fx.burst(h.x,2,h.z,{school:"hollow",n:8*v.lives,speed:4,size:.18,up:3});fx.ring(h.x,h.z,1+.4*v.lives,{school:"hollow",dur:.35});if(v.lives>=LIVES){if(v.stay){v.lives=0;NB.emit("oldLives",{h})}else C.after(.25,()=>{if(h.alive&&!(v.dark>0)&&v.lives>=LIVES)wake(h)})}}
/* H of the Cicada: he says what he really thinks. A thick line of night through everybody on the way */
function truth(h,aim,ab){
  const t=near(h,aim,15,6)||seen(h.x,h.z,15),sure=isTrue(h,ab),a=t?NB.ang(h,t):aim.ang,L=Math.max(reach(h.x,h.z,a,15),t?NB.dist(h,t)+1.5:0),x1=h.x+Math.sin(a)*L,z1=h.z+Math.cos(a)*L;h.face=a;sfx("sutra",h.x,{pitch:.55,vol:1.2});sfx("woodfish",h.x,{pitch:.6});sfx("gust",h.x,{pitch:.6});
  fx.beam(h.x,1.6,h.z,x1,1.3,z1,{school:"hollow",w:.85,dur:.34});fx.beam(h.x,1.6,h.z,x1,1.3,z1,{school:"owngold",w:.2,dur:.4});fx.ring(h.x,h.z,2,{school:"hollow",dur:.25});fx.burst(h.x,1.8,h.z,{school:"hollow",n:12,speed:4,size:.18});h.kx-=Math.sin(a)*5;h.kz-=Math.cos(a)*5;
  const l=C.line("hero",h.x,h.z,a,L,1.7*area(h));if(t&&!l.includes(t))l.push(t);for(const e of l){const x=e.x,z=e.z;if(e===t)C.interrupt(e);prHit(h,e,PRN.truth*(e===t?1:.7),ab,{knock:8,forceCrit:sure});if(e.alive)markUp(h,e);fx.explode(x,z,e===t?2.1:1.3,{school:"hollow",dur:.42});fx.burst(x,1.6,z,{school:"hollow",n:e===t?24:9,speed:9,size:.22,up:4})}
  if(t){fx.ring(t.x,t.z,2.6,{school:"hollow",dur:.3});lit(t.x,t.z,"hollow",38,.3)}sfx("gong",h.x,{pitch:.8,vol:.8});sfx("slam",x1,{pitch:.9});NB.hitstop(.06);NB.render.shake(.42);feed(h,12);NB.emit("devoured",{h,ab,l,sure,dark:true,x:t?t.x:x1,z:t?t.z:z1});
}
/* E: the lotus under his feet runs with him. When the shield is used up or the time is over, it bursts */
function seat(h,ab,o={}){
  const v=h.vars,old=v.seat;if(old&&old.pop)old.pop();const T1=o.sec||4,black=isDark(),obj=LOTUS(black),sure=isTrue(h,ab),me=v.seat={x:h.x,z:h.z,until:NB.time+T1,on:true};let had=0;
  C.shield(h,h.maxHp*.17);C.status(h,"priest_seated",{src:h,dur:T1});sfx("lotus",h.x);sfx("ward",h.x,{vol:.7});fx.ring(h.x,h.z,2.6,{school:"spirit",dur:.4});lit(h.x,h.z,"spirit",28,.4,10);for(const e of C.circle("hero",h.x,h.z,2.8))prHit(h,e,40,ab,{kind:"second",knock:9});
  me.pop=()=>{if(!me.on)return;me.on=false;if(!h.alive)return;const x=h.x,z=h.z,R=4.4*area(h),l=C.circle("hero",x,z,R);C.cleanse(h,"priest_seated");for(const e of l){prHit(h,e,PRN.seat,ab,{school:"spirit",knock:12,from:{x,z},forceCrit:sure});if(e.alive)markUp(h,e)}
    fx.explode(x,z,R*.85,{school:black?"hollow":"spirit",dur:.5});fx.ring(x,z,R,{school:"radiant",dur:.4});fx.burst(x,.8,z,{school:"spirit",n:28,speed:9,size:.24,up:5});lit(x,z,"spirit",40,.35,11);sfx("lotus",x,{pitch:1.4});sfx("slam",x,{pitch:1});NB.hitstop(l.length?.05:0);NB.render.shake(.34);feed(h,4*Math.min(4,l.length));NB.emit("seatBurst",{h,ab,x,z,l})};
  prop(obj,{dur:T1+.35,update(p,dt){if(!h.alive)return false;if(me.on){me.x=h.x;me.z=h.z;had=Math.max(had,h.shield);if(p.t>T1||p.t>.6&&had>0&&h.shield<=0)me.pop();if(o.tick)o.tick(p,dt)}const out=me.on?0:(p.out=(p.out||0)+dt*5);if(out>=1)return false;obj.position.set(h.x,.04+(h.y||0),h.z);obj.rotation.y=p.t*1.6;obj.userData.open((.62+.05*Math.sin(p.t*3))*ease(p.t*4)+out*.7);obj.scale.setScalar(1.15*ease(p.t*6)*(1+out*1.6)*Math.max(.02,1-out*.4))},end(){me.on=false}});
}
/* small petals of light, each as long as an arm */
const petalFall=(x,z,then)=>{const obj=PETAL(),y0=NB.rand(TAU);let hit=false;prop(obj,{dur:.8,update(p){const f=Math.min(1,p.t/.34);obj.rotation.set(Math.PI*.95+Math.sin(p.t*16)*.12*(1-f),y0+p.t*4*(1-f),0);obj.position.set(x+Math.sin(y0)*(1-f)*1.6,1.5+6.5*(1-f*f),z+Math.cos(y0)*(1-f)*1.6);obj.scale.setScalar(1.25*(p.t>.55?Math.max(.02,(.8-p.t)*4):1));if(f>=1&&!hit){hit=true;then()}}})};
const LIVES=3,GREAT=8;
NB.forms.priest={moves:{
  L:{name:"One Word",desc:`A line of light for ${N(PRN.ray)}. It marks the foe and holds it back.`,w:1,wind:.1,lock:.46,chain:.44,move:.92,anim:"attack1",use(h,aim,ab){ray(h,aim,ab,PRN.ray)}},
  LL:{name:"The Same Word Again",desc:`The same for ${N(PRN.ray)}.`,w:1,wind:.1,lock:.46,chain:.44,move:.92,anim:"attack2",use(h,aim,ab){ray(h,aim,ab,PRN.ray)}},
  LLL:{name:"Say It Loud",desc:`${N(PRN.big)} to the foe. Everybody marked hears it too.`,w:2,wind:.14,lock:.56,chain:.52,move:.85,anim:"attack3",use(h,aim,ab){ray(h,aim,ab,PRN.big,true)}}
}};

/* ---- the other face ---- */
const BONES=()=>NB.kit&&NB.kit.heroes&&NB.kit.heroes.DEF.priest;let RIM=null;
const dress=(h,on)=>{const d=BONES();if(d){if(!RIM)RIM=[d.rimCol,d.rim];d.rimCol=on?"#c98bff":RIM[0];d.rim=on?1.25:RIM[1]}if(h&&h.model&&h.model.root){const v=h.vars;if(!v.skin){v.skin=[];h.model.root.traverse(o=>{const u=o.isMesh&&o.material&&o.material.userData&&o.material.userData.u;if(u&&u.tint&&!v.skin.includes(u))v.skin.push(u)})}for(const u of v.skin)on?u.tint.value.setRGB(.17,.1,.42):u.tint.value.setRGB(1,1,1)}};
const repaint=(h,s)=>{for(const k in h.formAbs||{}){const a=h.formAbs[k];if(a.school==="radiant"||a.school==="hollow")a.school=s}};
function wake(h,o={}){
  const v=h.vars,x=h.x,z=h.z,R=4.6*area(h);const D=v.darkMax||DARK;v.dark=D;v.age=0;v.lives=0;v.great=o.great||0;h.res=h.resMax;h.inv=Math.max(h.inv,.5);C.status(h,"priest_cicada",{src:h,dur:60});repaint(h,"hollow");for(const s of[1,2]){const q=h.abs[s];q.cdT=0;if(q.charges)q.ch=q.charges}if(!h.cast&&h.lock<=0)h.model.play("burstout",{dur:.6});dress(h,true);NB.emit("transform",{h,on:true,name:"The Golden Cicada"});
  sfx("gong",x,{pitch:.6});sfx("sutra",x,{pitch:.6,vol:1.2});sfx("gust",x,{pitch:.7});fx.column(x,z,{school:"hollow",dur:.7,r:1.4});fx.explode(x,z,R*.75,{school:"hollow",dur:.55});fx.ring(x,z,R,{school:"radiant",dur:.5});fx.burst(x,1.3,z,{school:"hollow",n:30,speed:9,size:.24,up:5});lit(x,z,"hollow",34,.5,12,2.2);NB.hitstop(.08);NB.render.shake(.4);v.halo=fx.aura(h,{school:"hollow",dur:90,r:1});
  for(const e of C.circle("hero",x,z,R)){markUp(h,e);C.damage(h,e,WAKE,{school:"hollow",ability:null,kind:"second",knock:9});C.status(e,"priest_pain",{src:h})}
  const W=WINGS();prop(W,{dur:90,update(p,dt){const on=v.dark>0&&h.alive;p.k=NB.clamp((p.k||0)+(on?dt*3.5:-dt*4),0,1);if(!on&&p.k<=0)return false;const q=ease(p.k),beat=h.dashT>0||p.t<.5?1:0;W.position.set(h.x,1.32+(h.y||0),h.z);W.rotation.set(.16,h.face,0,"YXZ");for(const[w,s,k]of W.userData.l){w.position.set(s*.1,k?-.18:0,-.26);w.rotation.y=s*(.75+.1*k+.09*Math.sin(p.t*3+k)+(beat?.3*Math.sin(p.t*60+k):0));w.rotation.z=s*.06*Math.sin(p.t*3+k*1.3);w.scale.setScalar(Math.max(.02,q*(.94+.06*k)))}}});
}
const rest=h=>{const v=h.vars;if(!(v.dark>0)&&!v.halo)return;v.dark=0;v.great=0;v.lives=0;h.res=20;repaint(h,"radiant");dress(h,false);if(v.halo){v.halo.end&&v.halo.end();v.halo=null}if(C.has(h,"priest_cicada"))C.cleanse(h,"priest_cicada");NB.emit("transform",{h,on:false})};
NB.on("state",s=>{if(s==="title")dress(null,false)});
/* the Cicada is a fifth stronger; that joins the one sum of all bonuses. His hits stay with the foe. And what he does is violet, whatever the ability was painted with */
NB.on("preDamage",e=>{if(e.src===NB.hero&&e.src&&e.src.cls==="priest"&&e.src.vars.dark>0&&e.tgt!==e.src){if(e.kind!=="dot"){const s=e.sum||1;e.amount*=(s+.2)/s;e.sum=s+.2}if(e.school==="radiant"||e.school==="spirit")e.school="hollow"}});
NB.on("damage",e=>{const h=NB.hero;if(h&&h.cls==="priest"&&h.vars.dark>0&&e.src===h&&STRIKE[e.kind]&&e.tgt.alive&&e.tgt.team==="foe")C.status(e.tgt,"priest_pain",{src:h})});
function song(h,ab,n){
  const last=n===5,R=(last?7:6.5)*area(h),l=heard(h,R);fx.ring(h.x,h.z,R,{school:"hollow",dur:.45});sfx("gust",h.x,{pitch:1.5+.1*n,vol:.6});sfx("drain",h.x,{vol:.6,pitch:.9+.06*n});lit(h.x,h.z,"hollow",22,.4,9);
  for(const e of l){C.damage(h,e,last?PRN.last:PRN.song,{school:"hollow",ability:ab,kind:last?"hit":"second",knock:last?7:0});fx.beam(e.x,1.1,e.z,h.x,1.4,h.z,{school:"hollow",w:last?.26:.13,dur:.34});if(last)fx.explode(e.x,e.z,1.6,{school:"hollow",dur:.4});else fx.ring(e.x,e.z,1.1,{school:"hollow",dur:.25})}
  if(l.length)C.after(.18,()=>{if(h.alive){C.heal(h,h,8,{ability:ab});fx.heal(h)}});if(last){fx.explode(h.x,h.z,2.8,{school:"hollow",dur:.45});sfx("bell",h.x,{pitch:.7});NB.render.shake(.35)}
}
const twoFaced=(a,b)=>{const o=Object.assign({faces:[a,b]},a);for(const k of["name","icon","desc","school"])Object.defineProperty(o,k,{get(){return isDark()?b[k]:a[k]},enumerable:true,configurable:true});return o};

/* a mark that hurts can light the circlet: the more foes carry one, the sooner */
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="priest"||e.kind!=="dot"||e.src!==h||e.tgt.team!=="foe"||!C.has(e.tgt,"priest_mark"))return;const v=h.vars;if(C.lit(h,2)||(v.litT||-9)>NB.time-3.6||!NB.chance(.4))return;v.litT=NB.time;C.proc(2,9);fx.beam(e.tgt.x,1.4,e.tgt.z,h.x,1.5,h.z,{school:hue(),w:.12,dur:.35})});
NB.on("ability",e=>{const h=NB.hero;if(h&&h.cls==="priest"&&e.a.slot>1&&e.a.slot<5)feed(h,10)});
const prNext=h=>{
  const A=h.abs,ok=s=>A[s]&&!C.ready(h,A[s]),t=near(h,C.aim(h),14,6)||seen(h.x,h.z,14),d=t?NB.dist(h,t)-t.r:99,low=h.hp/h.maxHp;if(!t||h.cast)return 0;
  if(C.lit(h,1)&&ok(1))return 1;if(C.lit(h,2)&&ok(2))return 2;
  if(low<.35&&ok(3))return 3;if(low<.55&&ok(4))return 4;
  if(ok(5)&&!isDark()&&(t.boss||t.elite||C.circle("hero",h.x,h.z,11).length>3))return 5;
  if(ok(1))return 1;if(ok(2))return 2;
  if(ok(3)&&(d<3||C.circle("hero",h.x,h.z,4).length>1))return 3;if(ok(4)&&(marked(h.x,h.z,11).length>2||low<.75))return 4;if(ok(3)&&d<5)return 3;return 0};

NB.classes.priest={id:"priest",name:"Priest",trade:"Pilgrim",heroName:"Tang Sanzang",title:"Pilgrim to the Western Heaven",role:"Long range. Heals and harms. Turns into the Golden Cicada",difficulty:1,color:"#e8a878",hp:285,speed:6.1,procs:true,
  blurb:"Demons agree that one bite of him makes you live forever. None has lived long enough to check. He forgives them all, out loud, which is what does the damage.",
  play:["Hold the attack: every word marks a foe and fills Memory. Marks hurt, and they light Q.","At 50 Memory press the right button: a lotus shuts on them and heals you.","The third lotus wakes the Golden Cicada. He stays as long as you keep hitting."],
  resource:{name:"Memory",get color(){return isDark()?"#b06cf0":"#f2c9a0"},max:100,start:30,regen:0,desc:"Words and skills fill it. The lotus on the right button costs 50.\nWhile you are the Golden Cicada it shows how long he stays. Every hit feeds him."},
  pips:{name:"Old Lives",max:LIVES,color:"#c98bff",glyph:"moth",desc:"Every lotus that shuts brings one back to mind.\nWith three you become the Golden Cicada.",get:h=>h.vars.dark>0?LIVES:h.vars.lives||0},
  buff:{name:"The Golden Cicada",color:"#b06cf0",get:h=>h.vars.dark>0?NB.clamp(h.vars.dark/(h.vars.darkMax||DARK),0,1):0},
  next:prNext,
  back:{name:"You Are Forgiven",desc:"The words roll over everybody within 6 steps and mark them. Heals you, and that burns all who are marked.",use(h){sfx("sutra",h.x,{pitch:.8});fx.ring(h.x,h.z,6*area(h),{school:hue(),dur:.4});for(const e of C.circle("hero",h.x,h.z,6*area(h)))markUp(h,e);mend(h,h.maxHp*.05,null)}},
  glow:(h,s)=>s===4&&h.hp<h.maxHp*.5&&!C.ready(h,h.abs[s]),
  dash:{name:"The White Horse",desc:"Foes where you stood are marked and deal 25% less damage for 3 seconds.",dist:4.8,time:.2,cd:1.1,onDash(h){
    const s=isDark()?"hollow":"spirit";sfx("gust",h.x,{vol:.5,pitch:1.3});fx.trail(h,{school:s,dur:.35});fx.ring(h.x,h.z,2.2,{school:s,dur:.4,fill:true});fx.burst(h.x,.5,h.z,{school:s,n:12,speed:4,size:.24});
    for(const e of C.circle("hero",h.x,h.z,2.2*area(h))){C.status(e,"weaken",{src:h,dur:3});markUp(h,e)}
  }},
  passive:{name:"Ten Lives Ago",icon:{glyph:"wing",school:"hollow"},desc:`Your hits mark foes. Healing from skills hurts them, three times as much.\nThe third lotus wakes the Golden Cicada: 20% stronger, and he stays while you feed him.`},
  init(h){const v=h.vars;v.seat=null;v.dark=0;v.halo=null;v.lives=0;v.great=0;v.litT=-9;dress(null,false)},
  update(h,dt){
    phrase(h);const v=h.vars;
    if(v.dark>0){if(v.great>0)v.great-=dt;else{v.age=(v.age||0)+dt;v.dark-=dt*(1+.09*v.age)}if(v.dark<=0)rest(h);else{h.res=v.dark/(v.darkMax||DARK)*h.resMax;for(const u of v.skin||[])u.tint.value.setRGB(.17,.1,.42)}}
    /* the circlet notices a blow the moment it is raised */
    for(const q of C.teles)if(q.team==="foe"&&!q.seen81){q.seen81=true;if(q.src)tighten(h,q.src)}
    for(const p of C.shots)if(p.team==="foe"&&!p.seen81){p.seen81=true;if(p.src)tighten(h,p.src)}
  },
  abilities:[
   basic({id:"priest_lesson",name:"Morning Lesson",icon:{glyph:"beads",school:"radiant"},school:"radiant",range:12,
    desc:`Words of light while you walk: ${N(PRN.ray)}, ${N(PRN.ray)}, then ${N(PRN.big)} for everybody marked.\nThey hold foes back, mark them and fill Memory.`,use(h,aim,ab){ray(h,aim,ab,PRN.ray)}},[.24,.38]),
   Object.defineProperties(twoFaced({id:"priest_temple",name:"The Lotus Shuts",icon:{glyph:"lotus",school:"spirit"},school:"spirit",range:14,plain:true,lock:.34,wind:.08,move:.7,anim:"draw",w:4,
    desc:`A lotus opens under foes and shuts: ${N(PRN.dev)}. It heals you, and that burns everybody marked.\nThe third one wakes the Golden Cicada.`,
    use(h,aim,ab){isDark()?truth(h,aim,ab):devour(h,aim,ab)}},{name:"What He Really Thinks",icon:{glyph:"eye",school:"hollow"},school:"hollow",desc:`A line of night through everybody on the way: ${N(PRN.truth)}.\nCosts nothing while you are the Cicada, and keeps him awake.`}),
    {cost:{get(){return isDark()?0:50},enumerable:true},cd:{get(){return isDark()?2.4:0},enumerable:true}}),
   twoFaced({id:"priest_circlet",name:"The Tight Circlet",icon:{glyph:"crown",school:"radiant"},school:"radiant",range:14,cd:6,charges:2,lock:.26,wind:.06,move:.8,anim:"palm",interrupt:true,w:4,
    desc:`The golden band shuts on one head: ${N(PRN.Q)}, and it interrupts.\nMarks everybody near. Marks that hurt often light it: free, instant and critical.`,use:squeeze},{icon:{glyph:"crown",school:"hollow"},school:"hollow",desc:`The band shuts on one head: ${N(PRN.Q)}, and it interrupts.\nMarks everybody near. Lasting pain follows.`,name:"The Tight Circlet"}),
   twoFaced({id:"priest_seat",name:"Lotus Seat",icon:{glyph:"lotus",school:"radiant"},school:"spirit",range:6,cd:11,lock:.16,wind:.03,move:.9,anim:"release",w:3,
    desc:`A lotus runs under your feet for 4 seconds: a shield, and you are 35% faster.\nWhen the shield breaks or the time is over, it bursts for ${N(PRN.seat)} all around.`,use(h,aim,ab){seat(h,ab)}},{name:"The Black Lotus",icon:{glyph:"lotus",school:"hollow"},school:"hollow",desc:`A shield, and you are 35% faster for 4 seconds.\nThen the black lotus bursts for ${N(PRN.seat)} all around. Leaves lasting pain.`}),
   twoFaced({id:"priest_sutra",name:"Heart Sutra",icon:{glyph:"sutra",school:"radiant"},school:"radiant",range:11,cd:13,channel:{dur:2.6,tick:.5,move:.85},anim:"chant",keepFace:true,w:3,
    desc:`Walk and chant: every line heals you and burns everybody marked. The last word hits for ${N(PRN.amen)}.\nThe Cicada drains foes instead.`,
    use(h){sfx("sutra",h.x);const obj=SCROLL(),c=h.cast;prop(obj,{dur:3.4,update(p){const on=h.cast&&h.cast===c;if(!on)p.out=(p.out||0)+NB.dt*5;const k=ease(p.t*4)*Math.max(.01,1-(p.out||0));if(p.out>=1)return false;obj.position.set(h.x,1.05+Math.sin(p.t*2.4)*.08,h.z);obj.rotation.set(.1,p.t*2.1,0);obj.scale.set(k,Math.min(1,k),k)}})},
    tick(h,aim,ab,n){feed(h,3);if(n===5)NB.emit("lastWord",{h});if(isDark())return song(h,ab,n);const last=n===5,R=(last?5.6:5)*area(h);for(const e of heard(h,R)){markUp(h,e);C.damage(h,e,last?PRN.amen:PRN.chant,{school:hue(),ability:ab,kind:last?"hit":"second",knock:last?8:0});if(last){fx.explode(e.x,e.z,1.6,{school:hue(),dur:.4});fx.column(e.x,e.z,{school:hue(),dur:.4,r:.6})}else fx.ring(e.x,e.z,1.1,{school:hue(),dur:.25})}if(last){fx.explode(h.x,h.z,2.6,{school:hue(),dur:.45});sfx("bell",h.x,{pitch:1.1});NB.render.shake(.35)}fx.ring(h.x,h.z,R,{school:hue(),dur:.5});C.after(.22,()=>{if(h.alive)mend(h,h.maxHp*.04,ab)});lit(h.x,h.z,hue(),22,.4,9);sfx("woodfish",h.x,{pitch:.85+n*.09});if(n===4)sfx("ringstaff",h.x)}},{name:"The Cicada's Song",icon:{glyph:"wing",school:"hollow"},school:"hollow",desc:`Drains all foes near you 5 times for ${N(PRN.song)}, then ${N(PRN.last)}.\nEvery line heals you.`}),
   {id:"priest_lotus",name:"Lotus Light of Guanyin",icon:{glyph:"lotus",school:"radiant"},school:"radiant",range:11,ult:true,lock:.6,move:.2,anim:"release",
    desc:`A great lotus opens: ${N(PRN.light)} damage to all near foes, and a stun.\nYou are the Golden Cicada at once and need no feeding for ${GREAT} seconds. Petals fall on the marked for ${N(PRN.petal)}.`,
    use(h,aim,ab){
      h.inv=Math.max(h.inv,.9);C.shield(h,h.maxHp*.2);sfx("lotus",h.x,{pitch:.7,vol:1.3});fx.column(h.x,h.z,{school:"radiant",dur:.8,r:1.2});NB.render.shake(.3);let turn=0;const END=.42;
      const bud=LOTUS();prop(bud,{dur:END+.75,update(p){const o=p.t<END?.25:NB.lerp(.4,1.32,ease((p.t-END)*5));bud.userData.open(o);bud.position.set(h.x,.02,h.z);bud.rotation.y=p.t*.8;bud.userData.heart.scale.y=.3;bud.scale.setScalar((p.t<END?1.75+.35*p.t/END:2.1+2*ease((p.t-END)*5))*ease(p.t*5)*Math.min(1,Math.max(.02,(p.dur-p.t)*3.5)))}});
      C.after(END,()=>{if(!h.alive)return;const x=h.x,z=h.z,R=10*area(h);for(const e of C.circle("hero",x,z,R)){C.damage(h,e,PRN.light,{school:"radiant",ability:ab,knock:9});C.status(e,"stun",{src:h,dur:1.3});markUp(h,e)}fx.explode(x,z,R*.4,{school:"radiant",dur:.5});fx.ring(x,z,R,{school:"radiant",dur:.6});fx.ring(x,z,R*.7,{school:"spirit",dur:.5});lit(x,z,"radiant",18,.45,15,3.4);sfx("lotus",x,{vol:1.5});sfx("ringstaff",x,{pitch:.6,vol:1.3});sfx("slam",x,{vol:1.1,pitch:.9});NB.hitstop(.12);NB.render.shake(.85);
        C.after(.2,()=>{if(!h.alive)return;if(isDark()){h.vars.dark=h.vars.darkMax||DARK;h.vars.age=0;h.vars.great=GREAT}else wake(h,{great:GREAT})})});
      for(let i=0;i<14;i++)C.after(1.1+i*.55,()=>{
        if(!h.alive)return;const l=marked(h.x,h.z,13);if(!l.length)return;const t=l[turn++%l.length],x=t.x,z=t.z;
        petalFall(x,z,()=>{for(const e of C.circle("hero",x,z,2*area(h))){C.damage(h,e,PRN.petal,{school:"radiant",ability:ab,kind:"second",knock:2,from:{x,z}});markUp(h,e)}if(h.alive)mend(h,h.maxHp*.012,ab);fx.ring(x,z,2.2,{school:hue(),dur:.35});fx.burst(x,.8,z,{school:hue(),n:14,speed:6,size:.16});lit(x,z,hue(),15);sfx("bellSmall",x,{pitch:.7+(i%7)*.08});sfx("woodfish",x,{pitch:.8+(i%7)*.06})})})
    }}
  ]};
C.POW.priest={};
FRESH.priest=h=>{const v=h.vars;v.seat=null;v.litT=-9;if(v.dark>0){rest(h);h.res=h.resMax*.5;v.lives=1}if(!v.warm){v.warm=true;for(const f of[prBell,prRoad,LOTUS,()=>LOTUS(true),WINGS,PETAL,SCROLL,CIRCLET])f()}};
/* for the build file */
(NB.kit=NB.kit||{}).pr={isDark,hue,markUp,marked,mend,heard,wearCirclet,truth,song,DARK,BURN,SEAT:PRN.seat,WINGS,prRoad,PRN,feed,seat,remember,squeeze};
/* ================================================================== */
/* ERLANG SHEN and Xiaotian. He shoots while he walks, and every hit lets the hound grow again sooner. The hound fights by himself, leaps where he is sent,
   and a critical bite lights the next command. Five hits from the bow light a Patient Arrow that goes through everybody in a line. */
/* ================================================================== */
const FAR=6.5,AIM=5;
NB.defStatus("hunter_wade",{name:"Slowed",glyph:"wave",school:"rime",dur:.9,mods:{speed:.6}});
NB.defStatus("hunter_open",{name:"Third Eye Open",desc:"Patient Arrows need no aiming and are critical. Arrows go through foes.",glyph:"eye",school:"radiant",dur:5,harmful:false});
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
const PALE_="owngold";
const eyeOpen=h=>!!C.has(h,"hunter_open");
/* more damage as a part of the one sum of all bonuses, never on top of it */
const plus=(e,v)=>{const s=e.sum||1;e.amount*=Math.max(.2,s+v)/s;e.sum=s+v};
/* the sign over his head: the next Patient Arrow needs no aim */
const eyeOn=h=>eyeOpen(h)||C.lit(h,1);
function showEye(h){
  const v=h.vars;if(v.eye&&!v.eye.gone)return;sfx("eye",h.x);fx.ring(h.x,h.z,1.9,{school:"radiant",dur:.35});lit(h.x,h.z,"radiant",22,.3,7,2.6);
  const obj=EYE();v.eye=prop(obj,{dur:999,update(p,dt){const on=h.alive&&eyeOn(h);p.k=NB.damp(p.k??0,on?1:0,on?12:16,dt);if(!on&&p.k<.06)return false;obj.position.set(h.x,(h.y||0)+2.75+Math.sin(p.t*3)*.05,h.z);obj.scale.setScalar(.85*Math.min(1,.4+p.k));obj.userData.open(p.k*(p.t%2.1>1.98?.15:1))}});
}
/* the eye stays open for a while: every Patient Arrow flies at once and is critical */
const openEye=(h,sec)=>{C.status(h,"hunter_open",{src:h,dur:sec});showEye(h)};
/* Aim: every hawk that hits from afar, and every Fetch. When it is full the next Patient Arrow is lit; while one is lit it waits */
const lightShot=h=>{const v=h.vars;if(v.aim<AIM||C.lit(h,1))return;v.aim=0;C.proc(1,10);showEye(h)};
const aimUp=(h,n)=>{const v=h.vars;if(!(n>0))return;v.aim=Math.min(AIM,v.aim+n);lightShot(h)};
const steady=(h,t)=>{const v=h.vars;if(NB.time-v.aimT<.3&&NB.time>=v.aimT)return;v.aimT=NB.time;aimUp(h,NB.dist(h,t)>3?1:.5)};
const see=(h,t)=>{fx.ring(t.x,t.z,t.r+.5,{school:"radiant",dur:.35});aimUp(h,1)};
NB.on("procUsed",e=>{const h=e.h;if(h&&h.cls==="hunter"&&e.a.slot===1)C.after(.35,()=>{if(h.alive)lightShot(h)})});

/* ================= Xiaotian. He fights by himself, he leaps at whatever is named, and for a while he is as tall as a horse ================= */
const HOUND={size:1.32,tall:2.35,bite:30,crit:.12,time:8};
const tall=h=>{const b=h.vars.burr;return b&&b.tall>0?b.tall:0};
function houndIn(h,k=1){
  const v=h.vars,p=C.free(h.x-1.1,h.z+.7,.35),hp=h.maxHp;
  const b=C.minion({name:"Xiaotian",type:"burr",x:p.x,z:p.z,face:h.face,model:NB.models.pet("burr"),hp:Math.max(1,Math.round(hp*k)),maxHp:hp,r:.42,h:1.4,mass:.8,speed:9.6,ai:houndAi,onDeath(){v.burr=null;v.burrT=6;sfx("hound",b.x,{pitch:1.5,vol:.6});NB.emit("warn","Your hound is hurt. Fetch calls him back")}});
  b.atk=0;b.bites=0;b.calm=9;b.size=HOUND.size;b.grow=HOUND.size;b.model.root.scale.setScalar(b.grow);v.burr=b;v.burrT=0;fx.burst(p.x,.5,p.z,{school:"steel",n:10,speed:4,size:.15});return b;
}
/* jump at a foe; land() is called on arrival */
const leapAt=(b,t,land,dur,up)=>{const d=NB.dist(b,t);b.leap={t,x:b.x,z:b.z,k:0,up:up||1.5,dur:dur||NB.clamp(d/19,.16,.55),land};b.ghost=b.flying=true;b.model.play("leap",{dur:b.leap.dur+.1})};
const huFang=(t,a,big)=>{fx.slash(t.x,t.z,a,{school:"steel",len:big?2.6:1.5,arc:2.2,heavy:true});fx.burst(t.x,1,t.z,{school:"steel",n:big?18:10,speed:7,size:.16});sfx("bite",t.x,{vol:big?1.4:1,pitch:big?.6:.95})};
/* one bite of his own. Every fourth is a big one; while he is tall every bite goes through all around */
function bite(e,t){
  const h=NB.hero,big=++e.bites%4===0,T=e.tall>0,n=HOUND.bite*(e.sister?.6:1)*(big?1.7:1),a=e.face;
  if(T)for(const q of C.circle("hero",t.x,t.z,2.6*area(h)))C.damage(e,q,n,{school:"steel",crit:HOUND.crit,knock:big?5:1.5,ability:null,tags:{bite:true}});else C.damage(e,t,n,{school:"steel",crit:HOUND.crit,knock:big?4:0,tags:{bite:true}});
  fx.slash(t.x,t.z,a+(e.bites&1?.7:-.7),{school:"steel",len:(big?1.7:1.15)*(T?1.7:1),arc:1.7,dir:e.bites&1?1:-1,heavy:big||T});if(big){fx.burst(t.x,1,t.z,{school:"steel",n:9,speed:6,size:.15});if(T)NB.render.shake(.1)}
  sfx("bite",t.x,{vol:big?.8:.45,pitch:(big?.9:1.15)*(T?.75:1)});NB.emit("houndBite",{b:e,t,big})}
function houndAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h||!h.alive)return;e.atk-=dt;e.calm+=dt;
  const S=e.size||1;if(e.tall>0&&(e.tall-=dt)<=0&&!e.sister)houndSmall(h,e);
  {if(e.big>0)e.big-=dt;const k=Math.max(e.big>0?e.bigK||3:0,e.tall>0?HOUND.tall:0,S);if(Math.abs((e.grow||1)-k)>.005){e.grow=NB.damp(e.grow||1,k,k>S?15:9,dt);e.model.root.scale.setScalar(e.grow)}}
  if(e.leap){
    const L=e.leap,t=L.t;L.k=Math.min(1,L.k+dt/L.dur);if(t.alive){L.tx=t.x;L.tz=t.z}const a=NB.ang(e,{x:L.tx??e.x,z:L.tz??e.z}),gap=t.r+.3,tx=(L.tx??e.x)-Math.sin(a)*gap,tz=(L.tz??e.z)-Math.cos(a)*gap;
    e.face=a;e.x=NB.lerp(L.x,tx,L.k);e.z=NB.lerp(L.z,tz,L.k);e.y=Math.sin(L.k*PI)*L.up;if(L.k>=1){e.leap=null;e.y=0;e.ghost=e.flying=false;L.land(t)}return;
  }
  if(e.calm>3&&e.hp<e.maxHp)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.1*dt);
  if(e.hp<e.maxHp*.12)e.sore=true;else if(e.hp>e.maxHp*.4)e.sore=false;
  const d=NB.dist(e,h);if(d>17){const p=C.free(h.x-1,h.z+.8,.4);e.x=p.x;e.z=p.z;return}
  let t=h.vars.prey;if(!t||!t.alive||t.gone||!C.sees(t)||NB.dist(t,h)>15)t=seen(e.x,e.z,11);
  if(t&&!e.sore){
    e.face=NB.turn(e.face,NB.ang(e,t),16*dt);const q=NB.dist(e,t)-t.r-e.r;
    if(q>2.4&&e.atk<=.35){e.atk=.1;fx.trail(e,{school:"steel",dur:.25,w:.3});leapAt(e,t,()=>{if(t.alive){e.model.play("attack1",{dur:.3});bite(e,t);e.atk=.7}},undefined,1.1);return}
    if(q>.4)C.moveTo(e,t.x,t.z);
    else if(e.atk<=0){
      e.atk=(e.tall>0?.62:.85)/C.mod(e,"haste");e.model.play("attack1",{dur:.32});C.after(.12,()=>{if(e.alive&&t.alive&&!e.leap)bite(e,t)});
    }
  }else{const a=h.face+2.4,x=h.x+Math.sin(a)*1.7,z=h.z+Math.cos(a)*1.7,q=Math.hypot(x-e.x,z-e.z);if(q>.7)e.face=NB.turn(e.face,NB.ang(e,{x,z}),12*dt),C.moveTo(e,x,z,q>3?1:.75);else e.face=NB.turn(e.face,h.face,5*dt)}
}
const huDog=h=>{const b=h.vars.burr;return b&&b.alive&&!b.gone?b:houndIn(h,.7)};
/* as tall as a horse for sec seconds */
function houndTall(h,sec){const b=huDog(h);b.tall=Math.max(b.tall||0,sec);b.tallMax=b.tall;b.sore=false;b.hp=Math.max(b.hp,b.maxHp*.7);sfx("growl",b.x,{pitch:.55,vol:1.5});fx.ring(b.x,b.z,2.6,{school:"radiant",dur:.35});fx.burst(b.x,.8,b.z,{school:"steel",n:18,speed:6,size:.2});if(!b.halo||b.halo.gone)b.halo=prop(new T.Group(),{dur:99,update(p,dt){if(!b.alive||b.gone||!(b.tall>0))return false;if((p.k=(p.k||0)-dt)<=0){p.k=.55;fx.trail(b,{school:"radiant",dur:.5,w:.34})}}});return b}
function houndSmall(h,b){b.tall=0;fx.burst(b.x,.8,b.z,{school:"steel",n:8,speed:3,size:.16})}
/* he takes far less than his master from what falls on both */
NB.on("preDamage",e=>{const h=NB.hero;if(!h||h.cls!=="hunter")return;if(e.tgt.type==="burr"&&e.tgt.team==="hero"){e.amount*=.4;return}
  if(e.tags&&e.tags.beast&&e.src===h)plus(e,h.mods.minion-1);   /* what the hound does on a word of his master grows with everything that makes beasts stronger */
  if(tall(h)&&e.src&&e.src.team==="hero"&&e.kind!=="dot"&&!(e.tags&&e.tags.boon))plus(e,.2);
  /* what is held cannot turn away from a Patient Arrow */
  if(e.src===h&&e.ability&&e.ability.id==="hunter_heavy"&&(C.stunned(e.tgt)||C.flag(e.tgt,"root")))e.forceCrit=true});
/* a critical bite: he has tasted it, and Fetch is lit */
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="hunter")return;if(e.tgt===h.vars.burr)e.tgt.calm=0;if(!e.crit||!e.tags||!e.tags.bite||C.lit(h,2)||NB.time<(h.vars.callT||0))return;h.vars.callT=NB.time+6;C.proc(2,8);sfx("hound",e.src.x,{pitch:1.15,vol:.9});fx.ring(e.src.x,e.src.z,1.7,{school:"radiant",dur:.35})});

/* ================= his bow ================= */
const HU={L:44,LL:44,LLL:68,H:290,Q:240,E:110,R:180,F:800,rain:45};
/* the foe that is meant and the place where he stands; now() follows him until the blow lands */
const huGoal=(h,aim,c,range)=>{const t=c.target&&c.target.alive&&!c.target.gone?c.target:near(h,aim,range,3),w=t||aim.clamp(Math.min(range,8)),q={x:w.x,z:w.z,t};q.now=()=>{if(q.t&&q.t.alive&&!q.t.gone){q.x=q.t.x;q.z=q.t.z}return q};return c.goal=q};
/* asked in start(): is this blow still on its way, or was it called off by a dash */
const huOn=h=>{const id=(h.formId||0)+1;return()=>h.alive&&h.formId===id};
const huHit=(h,t,dmg,ab,o)=>{if(!t||!t.alive)return 0;h.vars.prey=t;return C.damage(h,t,dmg,Object.assign({school:ab&&ab.school||"steel",ability:ab},o))};
/* great arrows take the shots of foes with them; give: they fly back to the one who sent them */
const huClear=(h,ab,inside,give)=>{let n=0;for(let i=C.shots.length-1;i>=0;i--){const p=C.shots[i];if(!p||p.team!=="foe"||p.ghost||!(p.dmg>0)||!inside(p))continue;n++;const s=p.src;p.onTick=p.onEnd=null;
  if(!give){fx.burst(p.x,p.y||1.1,p.z,{school:p.school,n:6,speed:4,size:.12});p.dmg=0;p.onHit=null;p.trav=p.range;continue}
  p.team="hero";p.src=h;p.returned=true;p.hits=[];p.trav=0;p.range=22;p.pierce=0;p.dmg=C.BAT.dmg[ab.slot===1?1:0];p.speed=C.BAT.speed;p.homing=9;p.target=s&&s.alive?s:null;p.ang=p.target?NB.ang(p,s):h.face;p.ability=ab;p.crit=0;p.knock=5;p.onHit=t=>{if(t.alive&&!t.boss)C.status(t,"stun",{dur:.8,src:h})};
  C.charge(C.BAT.charge);NB.emit("deflect",{h,p,to:p.target,heavy:ab.slot===1,x:p.x,z:p.z})}return n};
const huBy=(x,z,r)=>p=>Math.hypot(p.x-x,p.z-z)<r;
/* one arrow of his bow. Every hit makes the hound grow again a little sooner */
const huArrow=(h,aim,ab,dmg,o,hit)=>{const m=mouth(h,aim.ang);return C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:32,r:.3,school:"steel",visual:"arrow",dmg,pierce:eyeOpen(h)?2:0,knock:1.5,ability:ab,onTick(p){if(p.trav>FAR&&!p.far){p.far=true;p.dmg*=1.1}},
  onHit(t,p){h.vars.prey=t;if(!p.told&&ab.form==='LLL')steady(h,t);if(!p.told){p.told=true;C.reduceCd(3,.7)}sfx("arrowHit",t.x,{vol:p.far?.8:.55,pitch:p.far?.9:1.1});fx.burst(p.x,1.1,p.z,{school:eyeOpen(h)?"radiant":"steel",n:p.far?9:5,speed:5,size:.12});if(hit)hit(t,p)}},flight(h,ab,aim),o))};
const huLoose=(h,aim,pitch,vol=.8)=>{const m=mouth(h,aim.ang);sfx("bowGold",h.x,{vol,pitch:pitch*NB.rand(.96,1.05)});return m};

/* things he calls in. All points lie at the origin: the tip of the arrow, the foot of the blade */
const huShaft=()=>inked("huShaft",()=>[[new T.CylinderGeometry(.035,.035,2,7),"#c9913a",{p:[0,0,-1.35],r:[PI/2,0,0],glow:.2}],[new T.ConeGeometry(.15,.55,4),"#f3ead2",{p:[0,0,-.27],r:[PI/2,0,0],glow:.45}],[new T.TorusGeometry(.07,.03,6,12),"#e8bf5a",{p:[0,0,-.58],glow:.6}],...[0,1,2].map(i=>[new T.BoxGeometry(.018,.24,.62),i?"#6f86a8":"#b8402e",{p:[Math.sin(i*TAU/3)*.13,Math.cos(i*TAU/3)*.13,-2.1],r:[.12*Math.cos(i*TAU/3),0,-i*TAU/3]}])],.03);
const huBlade=()=>inked("huBlade",()=>[[new T.CylinderGeometry(.05,.055,2.5,9),"#7c2a22",{p:[0,1.25,0]}],...[.35,1.1,1.9].map(y=>[new T.TorusGeometry(.06,.02,6,14),"#e8bf5a",{p:[0,y,0],r:[PI/2,0,0],glow:.4}]),[new T.SphereGeometry(.13,10,8),"#e8bf5a",{p:[0,2.52,0],s:[1.5,.8,.8],glow:.4}],[blade(1.75,.115,{n:11,k:.45,flat:.3,fold:.2}),"#eef2f6",{p:[0,2.5,0],glow:.45}],[blade(1.6,.03,{n:6,k:.45,flat:1.6}),"#8a97a8",{p:[0,2.55,.02]}],...[1,-1].flatMap(s=>[[blade(.8,.07,{n:8,k:.5,flat:.3,fold:.2}),"#d5dee8",{p:[s*.1,2.56,0],r:[0,0,-s*.42],glow:.35}]])],.028);
const huPellet=()=>{const g=new T.Group();g.add(mesh(geo("huPellet",()=>[[new T.SphereGeometry(.17,12,9),"#f0bd4a",{glow:.75}],[new T.TorusGeometry(.17,.022,5,14),"#8a5a1c",{r:[.6,.3,0]}]]),solid(),false));return g};
NB.forms.hunter={moves:{
 L:{name:"Quick Arrow",desc:`One arrow for ${N(HU.L)}.`,w:1,wind:.08,chain:.33,lock:.4,range:15,move:.95,anim:"attack1",use(h,aim,ab){huLoose(h,aim,1);huArrow(h,aim,ab,HU.L)}},
 /* the pellet that once brought down a monkey */
 LL:{name:"Gold Pellet",desc:`A sling shot for ${N(HU.LL)} that bounces to a second foe.`,w:1,wind:.08,chain:.33,lock:.4,range:15,move:.95,anim:"attack2",use(h,aim,ab){
  huLoose(h,aim,1.35);const fly=(p)=>carry(p,huPellet(),(o,t)=>{o.rotation.set(t*17,t*9,0);o.scale.setScalar(1.35)});
  fly(huArrow(h,aim,ab,HU.LL,{visual:"bolt",school:"radiant",r:.2,speed:28,pierce:0},(t,p)=>{const n=seen(t.x,t.z,6,[t]);sfx("coin",t.x,{vol:.5,pitch:1.3});if(n)fly(C.shoot({src:h,x:t.x,z:t.z,ang:NB.ang(t,n),speed:24,r:.2,range:9,homing:12,target:n,hits:[t],school:"radiant",visual:"bolt",dmg:p.dmg*.8,ability:ab,onHit(e){sfx("coin",e.x,{vol:.4,pitch:1.6})}}))}))}},
 LLL:{name:"The Hawk Strikes",desc:`A hawk of iron feathers through two foes for ${N(HU.LLL)}. It throws them back.`,w:2,wind:.12,chain:.46,lock:.55,range:15,move:.85,anim:"attack3",use(h,aim,ab){
  const m=huLoose(h,aim,.75,1.1);sfx("gust",h.x,{pitch:1.5,vol:.5});lit(m.x,m.z,"steel",16);fx.ring(m.x,m.z,1,{school:"gale",dur:.2});const o=HAWK();o.rotation.order="YXZ";o.scale.setScalar(1.05);
  const p=huArrow(h,aim,ab,HU.LLL,{visual:"wave",school:"gale",r:.5,speed:27,knock:7,pierce:1},t=>{fx.ring(t.x,t.z,1.4,{school:"gale",dur:.25});fx.burst(t.x,1.2,t.z,{school:"gale",n:12,speed:7,size:.16});lit(t.x,t.z,"steel",20);NB.render.shake(.12)});
  carry(p,o,(o,t,p)=>{o.position.y=1.25;o.rotation.set(-.1,p.ang,0);const w=Math.sin(t*30)*.7;o.userData.wings[0].rotation.z=w;o.userData.wings[1].rotation.z=-w})}}
}};

/* ================= right button: one breath, one arrow, everybody in the line ================= */
/* while he aims: a thin line on the floor that grows, and the eye opens over his head */
function aimLine(h,aim,ab){
  const c=h.cast;if(!c)return;const o=EYE(),D=c.dur;sfx("bow",h.x,{pitch:.55});prop(o,{dur:D+.2,update(p){const on=h.cast===c;if(!on&&p.t<D-.05)return false;const k=Math.min(1,p.t/D);o.position.set(h.x,2.85,h.z);o.scale.setScalar(.35+.5*k);o.userData.open(k)}});
  prop(new T.Group(),{dur:D,update(p,dt){if(h.cast!==c)return false;if((p.k=(p.k||0)-dt)>0)return;p.k=.09;const a=C.aim(h).ang,L=reach(h.x,h.z,a,17),q=p.t/D;fx.beam(h.x+Math.sin(a),.1,h.z+Math.cos(a),h.x+Math.sin(a)*L,.1,h.z+Math.cos(a)*L,{school:"radiant",w:.04+.1*q,dur:.14});if(q>.5&&!p.s){p.s=1;fx.ring(h.x,h.z,1.6,{school:"radiant",dur:.25})}}});
}
/* o: n damage, sure, w width, free: no kick and no ring, for the arrows of the build */
function longArrow(h,aim,ab,o={}){
  const a=aim.ang,s=Math.sin(a),k=Math.cos(a),L=reach(h.x,h.z,a,18),m=mouth(h,a,1),sure=o.sure??(isTrue(h,ab)||eyeOpen(h)),n=o.n||HU.H,W=(sure?1.15:.75)*(o.w||1)*Math.sqrt(area(h)),V=sure?64:52;
  sfx("bowHeavy",h.x,{pitch:sure?.62:.8,vol:1.2});sfx("gust",h.x,{pitch:1.4,vol:.6});if(sure)sfx("eye",h.x,{pitch:.9,vol:.8});lit(m.x,m.z,sure?"radiant":"steel",sure?40:26,.3,9);fx.ring(m.x,m.z,sure?2:1.4,{school:sure?PALE_:"steel",dur:.25});
  fx.beam(m.x,.12,m.z,h.x+s*L,.12,h.z+k*L,{school:sure?PALE_:"steel",w:sure?.3:.17,dur:.4});if(sure)fx.beam(m.x,1.25,m.z,h.x+s*L,1.25,h.z+k*L,{school:PALE_,w:.5,dur:.34});
  if(!o.free){h.kx-=s*(sure?7:4);h.kz-=k*(sure?7:4);NB.render.shake(sure?.32:.18)}let c=0;
  const p=C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:V,r:W,range:L,pierce:99,ghost:true,school:sure?PALE_:"steel",visual:"arrow",ability:ab,onTick(p){if(p.trav>FAR)p.far=true;huClear(h,ab,huBy(p.x,p.z,W+.7))},onHit(t,p){const far=p.trav>FAR;huHit(h,t,n*(far?1.1:1),ab,{knock:8,kind:"shot",from:back(p),forceCrit:sure});NB.emit("aimedHit",{h,t,ab,sure,i:c++});
    fx.burst(p.x,1.2,p.z,{school:sure?"radiant":"steel",n:sure?18:11,speed:9,size:.18});if(c<6)fx.explode(t.x,t.z,sure?1.5:1,{school:sure?"radiant":"steel",dur:.3});sfx("arrowHit",t.x,{pitch:sure?.5:.7,vol:1.2});lit(t.x,t.z,sure?"radiant":"steel",26);if(c<2)NB.hitstop(sure?.075:.045)}});
  const g=huShaft();g.scale.setScalar(sure?1.6:1.15);carry(p,g,(g,t,p)=>g.rotation.set(0,p.ang,0));NB.emit("aimed",{h,aim:{ang:a},ab,sure,L});return p}

/* ================= Q: Xiaotian, fetch ================= */
/* he leaps, tears at everybody around, and when his foe falls he is already on the way to the next */
const FETCH={r:2.7,side:.45,jumps:2};
function fetch(h,t,ab,o={}){
  const b=huDog(h),v=h.vars,sure=!!o.sure,n=o.n||HU.Q,k=o.k||0;v.prey=t;b.sore=false;b.leap=null;if(b.busyHerd)return;fx.trail(b,{school:sure?PALE_:"steel",dur:.45,w:sure?.7:.45});if(!(b.tall>0)){b.big=.55;b.bigK=1.85}
  leapAt(b,t,q=>{
    b.atk=.55;b.model.play("attack1",{dur:.4});const x=q.x,z=q.z,T=b.tall>0,R=FETCH.r*(T?1.35:1)*area(h),side=T?.8:FETCH.side,l=C.circle("hero",x,z,R);
    if(q.alive){C.interrupt(q);huHit(h,q,n,ab,{knock:5,from:b,forceCrit:sure,tags:{beast:true}})}
    for(const e of l){if(e!==q)C.damage(h,e,n*side,{school:"steel",ability:ab,knock:5,from:{x,z},forceCrit:sure,tags:{beast:true}});if(e.alive&&!e.boss)C.taunt(e,b,2.5)}
    huFang(q,b.face+.75,true);fx.slash(x,z,b.face-.75,{school:sure?"radiant":"steel",len:3*(T?1.3:1),arc:2.5,dir:-1,heavy:true});fx.ring(x,z,R,{school:sure?PALE_:"steel",dur:.3});fx.explode(x,z,R*.55,{school:"steel",dur:.3});lit(x,z,sure?"radiant":"steel",30);NB.hitstop(sure?.08:.055);NB.render.shake(sure?.36:.24);
    if(!k)aimUp(h,1);NB.emit("fetched",{h,b,t:q,ab,k,sure,x,z});
    /* the foe is down: on to the next */
    if(!q.alive&&k<FETCH.jumps){const w=seen(x,z,8.5,[q]);if(w)fetch(h,w,ab,{sure,n:n*.7,k:k+1})}
  },o.dur||NB.clamp(NB.dist(b,t)/26,.14,.34),1.5);
}

/* ================= E: as tall as a horse ================= */
function tallNow(h,aim,ab){
  const b=houndTall(h,(ab.tallT||HOUND.time)),t=near(h,aim,14,6)||seen(b.x,b.z,12),sure=isTrue(h,ab);C.gain(30);sfx("hound",b.x,{pitch:.6,vol:1.4});NB.render.shake(.2);
  const slam=q=>{const x=b.x,z=b.z,R=3.6*area(h);b.atk=.5;b.model.play("attack1",{dur:.45});for(const e of C.circle("hero",x,z,R)){C.damage(h,e,HU.E,{school:"steel",tags:{beast:true},ability:ab,knock:7,from:{x,z},forceCrit:sure});if(e.alive&&!e.boss){C.taunt(e,b,4);C.lift(e,1.1,.45)}}
    fx.explode(x,z,R*.8,{school:"steel",dur:.45});fx.ring(x,z,R,{school:"radiant",dur:.35});fx.ground(x,z,2.2,{school:"steel",dur:4});sfx("slam",x,{pitch:.8});sfx("growl",x,{pitch:.6,vol:1.2});lit(x,z,"radiant",34);NB.hitstop(.06);NB.render.shake(.4)};
  if(t)C.after(.14,()=>{if(b.alive&&h.alive)leapAt(b,t,slam,.32,2.6)});else C.after(.2,()=>b.alive&&slam());
}

/* ================= R: a leap away, and the net falls where he stood ================= */
const huAway=h=>{const L=NB.lock,mv=NB.input.move,t=seen(h.x,h.z,9);let a=Math.hypot(mv.x,mv.z)>.1&&!(t&&Math.abs(NB.wrap(Math.atan2(mv.x,mv.z)-NB.ang(h,t)))<1)?Math.atan2(mv.x,mv.z):t?NB.ang(t,h):h.face+PI;
  if(C.blocked(h.x+Math.sin(a)*2.4,h.z+Math.cos(a)*2.4,.5))for(const d of[.7,-.7,1.4,-1.4,2.1,-2.1])if(!C.blocked(h.x+Math.sin(a+d)*3,h.z+Math.cos(a+d)*3,.5)){a+=d;break}return a};
const hopAway=h=>{const v=h.vars,a=huAway(h);h.dashT=.32;h.dashA=a;h.dashV=6.4/.32;h.lock=0;h.inv=Math.max(h.inv,.45);v.jump=1;h.def.dash.onDash(h,a);v.jump=0};
const NETR=4.2;
function snare(h,q,ab,sure){
  const R=NETR*area(h),l=C.circle("hero",q.x,q.z,R);for(const e of l){C.damage(h,e,HU.R,{school:"steel",ability:ab,forceCrit:sure});if(!e.alive)continue;
    if(e.boss)C.status(e,"hunter_wade",{src:h,dur:2.5});else{const d=Math.hypot(e.x-q.x,e.z-q.z),a=NB.ang(e,q),v=8*Math.max(0,d-e.r-.2)/Math.max(1,e.mass*.6);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v}C.control(e,"root",2.6,{src:h})}
  const big=NET();prop(big,{dur:2.4,update(b){const f=NB.clamp(b.t*6,0,1),r=NB.lerp(R,1.5,f*f);big.position.set(q.x,.05,q.z);big.scale.set(r,(1.6+2.2*f)*Math.min(1,(b.dur-b.t)*4),r);big.rotation.y=b.t*.6*(1-f)}});
  fx.ring(q.x,q.z,R,{school:"steel",dur:.4});fx.burst(q.x,.6,q.z,{school:"steel",n:22,speed:6,size:.16,up:3});fx.ground(q.x,q.z,1.8,{school:"steel",dur:2});sfx("trap",q.x);sfx("chain",q.x);sfx("hitHeavy",q.x,{pitch:.9});NB.render.shake(.32);NB.hitstop(.06);lit(q.x,q.z,"steel",32);NB.emit("snared",{h,q,ab,l})}
/* the net lies open and waits; whoever comes near pulls it shut */
function layNet(h,x,z,ab,sure,dur=12){const obj=NET(),q={x,z};prop(obj,{dur,update(p){const k=Math.min(1,p.t/.22),s=(.35+.75*k)*(1+.03*Math.sin(p.t*3))*Math.min(1,(dur-p.t)*4);obj.position.set(x,.06+(1-k)*1.6,z);obj.rotation.y=p.t<.22?p.t*9:2;obj.scale.set(s,s*(k<1?1.6:.35),s);if(k<1)return;for(const e of NB.ents)if(e.alive&&e.team==="foe"&&!e.untargetable&&Math.hypot(e.x-x,e.z-z)<2.1+e.r){snare(h,q,ab,sure);return false}}})}

/* ================= F: the sky full of arrows, and the whole pack ================= */
/* a hound of moonlight in two moments of the gallop */
const packGeo=k=>geo("huPack"+k,()=>{const c="#f4faff",d="#c2dcf6",s=k?1:-1,l=[[new T.SphereGeometry(.2,10,8),c,{p:[0,.62,.2],s:[.75,1,1.35],glow:.5}],[new T.SphereGeometry(.15,9,7),c,{p:[0,.63+.04*s,-.14],s:[.72,.85,1.6],glow:.45}],[new T.SphereGeometry(.16,9,7),d,{p:[0,.6,-.42],s:[.8,1.05,1.05],glow:.45}],[new T.CylinderGeometry(.07,.11,.36,8),c,{p:[0,.82,.47],r:[.85,0,0],glow:.5}],[new T.SphereGeometry(.105,9,7),c,{p:[0,.96,.64],s:[.8,.85,1.1],glow:.55}],[new T.ConeGeometry(.065,.34,7),c,{p:[0,.93,.83],r:[PI/2+.08,0,0],glow:.55}]];
 for(const x of[1,-1]){l.push([new T.ConeGeometry(.045,.2,5),d,{p:[x*.07,1.04,.53],r:[-1.1,0,x*.5],glow:.45}],[new T.SphereGeometry(.022,6,5),"#ffe9a0",{p:[x*.07,.98,.71],glow:2}]);const f=k?.95-.12*x:-.35+.2*x,b=k?-.95+.1*x:.45-.2*x;
  l.push([new T.CylinderGeometry(.045,.024,.56,6).translate(0,-.28,0),c,{p:[x*.1,.56,.3],r:[-f,0,0],glow:.45}],[new T.CylinderGeometry(.055,.022,.58,6).translate(0,-.29,0),d,{p:[x*.1,.58,-.44],r:[-b,0,0],glow:.4}])}
 l.push([new T.ConeGeometry(.035,.62,6).translate(0,.31,0),d,{p:[0,.66,-.56],r:[-1.25-.15*s,0,0],glow:.4}]);return l});
const GHOST=()=>{const root=new T.Group(),in_=new T.Group(),m=[0,1].map(k=>{const o=NB.outline(mesh(packGeo(k),solid(),false),.02);in_.add(o);return o});root.add(in_);let t=NB.rand(0,3),b=0;return{root,play(n){if(/attack|leap/.test(n))b=.25},hit(){},appear(){},dispose(){NB.disposeTree(root)},socket(n,v){return v.set(root.position.x,.9,root.position.z)},update(dt,e){t+=dt;b=Math.max(0,b-dt);const q=t*3.1%1,k=e.moving>.5?q<.5:b>0;m[0].visible=!k;m[1].visible=!!k;in_.position.y=e.moving>.5?Math.abs(Math.sin(q*TAU))*.16:0;in_.rotation.x=e.moving>.5?Math.sin(q*TAU)*.14:b>0?-.35*b*4+.2:0;const s=e.alive?Math.min(1,(e.age=(e.age||0)+dt)*5)*Math.min(1,(e.life||9)*3):Math.max(0,1-(e.deadT||0)*4);in_.scale.setScalar(Math.max(.01,1.3*s))}}};
/* one ghost of the pack: runs, bites, looks for the next */
const PACK={bite:26,every:.72};
function ghostAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h)return;e.atk-=dt;e.look-=dt;if(!e.t0||!e.t0.alive||e.t0.gone||e.look<=0){e.look=1.6;const l=C.foesOf("hero").filter(f=>C.sees(f)&&NB.dist(f,h)<16).sort((a,b)=>NB.dist(a,e)-NB.dist(b,e));e.t0=l.length?l[e.seat%Math.min(l.length,3)]:null}
  const t=e.t0;if(!t){const a=e.seat*TAU/5+NB.time*.8,x=h.x+Math.sin(a)*2.3,z=h.z+Math.cos(a)*2.3;if(Math.hypot(x-e.x,z-e.z)>.4){C.moveTo(e,x,z);e.face=NB.ang(e,{x,z})}return}
  const d=NB.dist(e,t)-t.r-.35;e.face=NB.turn(e.face,NB.ang(e,t),14*dt);if(d>.25){C.moveTo(e,t.x,t.z);return}if(e.atk>0)return;e.atk=PACK.every/(e.quick||1);e.model.play("attack1");
  C.after(.08,()=>{if(!t.alive||!NB.hero)return;C.damage(NB.hero,t,e.bite||PACK.bite,{school:"spirit",tags:{beast:true},kind:"second",ability:NB.hero.abs[5]});fx.slash(t.x,t.z,e.face,{school:"spirit",len:1.1,arc:1.5});sfx("bite",t.x,{vol:.35,pitch:1.25})});
}
function kennel(h,n,sec,o={}){sfx("hound",h.x,{pitch:.8,vol:1.4});sfx("hound",h.x,{pitch:1.15});for(let i=0;i<n;i++){const a=i*TAU/n+.4,x=h.x+Math.sin(a)*1.9,z=h.z+Math.cos(a)*1.9;C.minion(Object.assign({name:"Hound of the Pack",type:"packhound",seat:i,x,z,face:a,model:GHOST(),hp:999,maxHp:999,r:.3,h:1,speed:10.5,dur:sec,atk:.2*i,look:0,untargetable:true,ghost:true,ai:ghostAi},o));fx.column(x,z,{school:"spirit",dur:.45,r:.45});fx.burst(x,.7,z,{school:"spirit",n:10,speed:4,size:.16,up:3})}}
/* arrows as tall as a man that come down on x,z */
function rainOn(h,t,s=1,then){const o=huShaft(),W=.24,q={x:t.x,z:t.z},a=NB.rand(-.35,.35);o.rotation.order="ZXY";prop(o,{dur:W+.4,update(p){if(p.t<W&&t.alive&&!t.gone){q.x=t.x;q.z=t.z}const k=Math.min(1,p.t/W);o.position.set(q.x-(1-k)*(3.2+a*3),(1-k)*12-.12,q.z-(1-k)*a*4);o.rotation.set(PI/2-.12,0,-.26-a*.3);o.scale.setScalar(Math.max(.01,s*Math.min(1,(W+.4-p.t)*7)))}});C.after(W,()=>then&&then(q))}
function skyFull(h,ab,sec){
  const v=h.vars;let wave=0;const all=()=>C.circle("hero",h.x,h.z,14).filter(e=>C.sees(e));
  C.after(.42,()=>{if(!h.alive)return;const l=all();l.forEach((e,i)=>{if(i<9){rainOn(h,e,1.7);C.after(.24,()=>{fx.column(e.x,e.z,{school:"radiant",dur:.5,r:.8});fx.explode(e.x,e.z,1.8,{school:"radiant",dur:.4})})}C.after(.24,()=>{if(e.alive)C.damage(h,e,HU.F,{school:"radiant",ability:ab,knock:8})})});C.after(.24,()=>{lit(h.x,h.z,"radiant",50,.45,16,3.5);sfx("slam",h.x);sfx("bell",h.x,{pitch:.6});NB.hitstop(.12);NB.render.shake(.9)})});
  /* for ten seconds the sky does not close: every half second an arrow for everybody in sight, spread so that it never stops falling */
  prop(new T.Group(),{dur:sec,update(p,dt){if(!h.alive)return false;if(p.t<1.1||(p.k=(p.k||0)-dt)>0)return;p.k=.5;wave++;const l=all();l.forEach((e,i)=>C.after(NB.rand(0,.4),()=>{if(!e.alive||e.gone)return;const hit=q=>{if(!e.alive||e.gone)return;C.damage(h,e,HU.rain,{school:"steel",ability:ab,kind:"second",knock:1});if(i<8){fx.burst(q.x,.6,q.z,{school:"steel",n:6,speed:5,size:.14,up:3});sfx("arrowHit",q.x,{vol:.5,pitch:NB.rand(.8,1.2)})}};if(i<10)rainOn(h,e,.85,hit);else hit(e)}));
    if(l.length<4)for(let i=l.length;i<4;i++)rainOn(h,{x:h.x+NB.rand(-6,6),z:h.z+NB.rand(-5,5)},.7);if(wave%3===1)sfx("bow",h.x,{pitch:.7,vol:.5})}});
}

/* what a good hunter does now */
const huNext=h=>{
  const A=h.abs,ok=s=>A[s]&&!C.ready(h,A[s]),t=NB.lock&&NB.lock.alive?NB.lock:seen(h.x,h.z,14),d=t?NB.dist(h,t)-t.r:99;if(!t)return 0;
  if(h.cast)return C.lit(h,2)&&ok(2)?2:0;
  if(C.lit(h,1)&&ok(1))return 1;if(C.lit(h,2)&&ok(2))return 2;
  if(d<2.6&&ok(4)&&!A[4].long)return 4;if(ok(4)&&A[4].long&&d>4)return 4;if(ok(5)&&(t.boss||t.elite||C.circle("hero",h.x,h.z,11).length>3))return 5;
  if(ok(3))return 3;if(ok(2))return 2;if(ok(1)&&(h.res>62||h.abs[2].cdT>3))return 1;if(ok(4)&&!A[4].long&&C.circle("hero",h.x,h.z,4).length>2)return 4;return 0};

NB.classes.hunter={id:"hunter",name:"Hunter",trade:"Lord of the River Mouth",heroName:"Erlang Shen",title:"Nephew of the Jade Emperor",role:"Long range. A bow and a hound that fights",difficulty:2,color:"#8aa8d0",hp:285,speed:6.5,procs:true,
  blurb:"The only one who ever ran the Monkey King down, and he has mentioned it at every banquet since. Erlang keeps his distance and his temper. Xiaotian keeps neither.",
  play:["Hold the attack and keep walking. Every arrow that hits brings the hound back to full size sooner.","Send the hound with Q. When his own bites are critical, Q is lit: free, and a sure critical.","The right button is a patient arrow through the whole line. Five Aim light it, and then it needs no aiming."],
  resource:{name:"Focus",color:"#a9c4e8",max:100,start:80,regen:3.5,desc:"Pays for the hound and for the Patient Arrow. Comes back by itself, faster while no foe is close, and with every arrow."},
  pips:{name:"Aim",max:AIM,color:"#ffd878",glyph:"eye",desc:"Every hawk that hits and every Fetch gives one, at close range half of one.\nWhen full, your next Patient Arrow is lit: free, instant and critical.",get:h=>C.lit(h,1)||eyeOpen(h)?AIM:Math.floor(h.vars.aim||0)},
  buff:{name:"Tall as a Horse",color:"#ffd878",get:h=>{const b=h.vars.burr;return b&&b.tall>0?NB.clamp(b.tall/(b.tallMax||HOUND.time),0,1):0}},
  next:huNext,
  back:{name:"He Saw It Coming",desc:"The arrow leaves in the attacker's face, and the hound jumps at it with half a Fetch. Gives 1 Aim.",use(h,src){aimUp(h,1);if(src&&src.alive&&huDog(h))fetch(h,src,h.abs[2],{n:HU.Q*.5,k:1})}},
  dash:{name:"A Dignified Retreat",desc:"Leap high over everything. Without a direction, you leap away from your foe.\nSlows foes where you stood.",dist:6,time:.32,cd:1.15,onDash(h,a){
    const v=h.vars,mv=NB.input.move,L=NB.lock,t=L&&L.alive&&!L.gone&&C.sees(L)?L:seen(h.x,h.z,12);if(!v.jump&&Math.hypot(mv.x,mv.z)<.1&&t){h.dashA=NB.ang(t,h);
      /* the back to a wall: along it, not into it */if(C.blocked(h.x+Math.sin(h.dashA)*1.6,h.z+Math.cos(h.dashA)*1.6,.4))for(const d of[.8,-.8,1.5,-1.5])if(!C.blocked(h.x+Math.sin(h.dashA+d)*2.5,h.z+Math.cos(h.dashA+d)*2.5,.4)){h.dashA+=d;break}}
    if(t)h.face=NB.ang(h,t);v.hop=h.dashT;h.model.play("flip",{dur:h.dashT+.12});
    sfx("gust",h.x,{pitch:1.4,vol:.8});fx.burst(h.x,.3,h.z,{school:"gale",n:16,speed:6,size:.17,up:3});fx.ring(h.x,h.z,2.4,{school:"gale",dur:.3});fx.ground(h.x,h.z,1.2,{school:"steel",dur:1.5});for(const e of C.circle("hero",h.x,h.z,2.6*area(h))){C.status(e,"hunter_wade",{src:h,dur:1.5});fx.burst(e.x,.4,e.z,{school:"gale",n:5,speed:3,size:.12})}
  }},
  passive:{name:"Third Eye",icon:{glyph:"eye",school:"radiant"},desc:`${AIM} Aim light your Patient Arrow. Arrows deal 10% more damage to foes far away.\nCritical bites of the hound light Fetch.`},
  init(h){const v=h.vars;v.burr=null;v.burrT=0;v.prey=null;v.aim=0;v.aimT=-9;v.callT=0;v.hop=0;v.eye=null},
  update(h,dt){
    phrase(h);const v=h.vars;let d=99;for(const e of NB.ents)if(e.alive&&e.team==="foe"&&!e.untargetable){const q=NB.dist(h,e)-e.r;if(q<d)d=q}
    if(d>4)C.gain(2*dt);if(tall(h)||eyeOpen(h))C.gain(2*dt);
    /* the leap: a high arc, heels over head, and the bow stays on the foe */
    if(v.hop>0){const k=h.dashT>0?1-h.dashT/v.hop:1;h.y=Math.sin(Math.min(1,k)*PI)*2;if(k>=1){v.hop=0;h.y=0;fx.burst(h.x,.2,h.z,{school:"steel",n:8,speed:4,size:.14});fx.ring(h.x,h.z,1.1,{school:"gale",dur:.22})}}
    if(!v.burr&&v.burrT>0){v.burrT-=dt;if(v.burrT<=0)houndIn(h,.7)}
  },
  abilities:[
   basic({id:"hunter_bow",name:"Gold Bow",icon:{glyph:"bow",school:"steel"},school:"steel",range:15,gain:3,
    desc:`Shoot while you walk: ${N(HU.L)}, ${N(HU.LL)}, then a hawk for ${N(HU.LLL)}. The hawk gives 1 Aim.\nEvery hit makes Bigger, Boy ready 0.7 seconds sooner.`}),
   Object.defineProperty({id:"hunter_heavy",name:"Patient Arrow",icon:{glyph:"arrow",school:"steel"},school:"steel",range:17,plain:true,cost:40,charges:2,cd:9,castMove:.8,castAnim:"hu_draw",anim:"shoot",lock:.2,move:.7,w:4,onStart:aimLine,
    desc:`Aim for a moment, then one arrow goes through all foes in a line for ${N(HU.H)}.\nWith ${AIM} Aim it is free, instant and critical. Foes who are held are always hit critically.`,use:longArrow},
    "cast",{get(){const h=NB.hero;return h&&h.cls==="hunter"&&eyeOpen(h)?0:.85},enumerable:true}),
   {id:"hunter_hound",name:"Xiaotian, Fetch",icon:{glyph:"hound",school:"steel"},school:"steel",range:15,cost:30,get cd(){const h=NB.hero;return h&&h.cls==="hunter"&&eyeOpen(h)?2:6},lock:.16,move:.95,between:true,anim:"hu_whistle",interrupt:true,w:4,usable:needFoe(15),
    desc:`The hound leaps at a foe for ${N(HU.Q)}, interrupts it and tears at all around for ${N(Math.round(HU.Q*FETCH.side/5)*5)}.\nWhen the foe falls, he jumps at the next one. Critical bites of the hound light this. Works while you aim.`,
    use(h,aim,ab){const t=near(h,aim,17,6);if(!t){ab.cdT=Math.min(ab.cdT,.5);C.gain(30);return}sfx("hound",h.x,{vol:.9});fetch(h,t,ab,{sure:sureFor(h,ab,1)})}},
   {id:"hunter_tall",name:"Bigger, Boy",icon:{glyph:"paw2",school:"radiant"},school:"steel",range:14,cd:18,lock:.24,move:.8,anim:"hu_whistle",w:3,
    desc:`The hound grows as tall as a horse for ${HOUND.time} seconds and lands on your foes for ${N(HU.E)}.\nHis bites hit everybody around, and both of you deal 20% more damage. Gives 30 Focus.`,use:tallNow},
   {id:"hunter_net",name:"Net of Heaven",icon:{glyph:"trap",school:"steel"},school:"steel",range:9,cd:12,lock:.1,anim:"flip",keepFace:true,
    desc:`Leap away. Where you stood, a net falls on all foes around for ${N(HU.R)},\npulls them together and holds them for 2.5 seconds. If nobody is there, it waits.`,
    use(h,aim,ab){const x=h.x,z=h.z,sure=isTrue(h,ab);hopAway(h);C.after(.12,()=>{if(h.alive)layNet(h,x,z,ab,sure)})}},
   {id:"hunter_volley",name:"Nothing Hides",icon:{glyph:"eye",school:"radiant"},school:"radiant",range:14,ult:true,lock:.6,move:.3,anim:"hu_sign",
    desc:`The eye opens and the sky falls: ${N(HU.F)} damage to every foe in sight, then an arrow for ${N(HU.rain)} on each of them twice a second.\nFor 10 seconds five ghost hounds hunt, your hound is tall, Patient Arrows need no aiming and are critical.`,
    use(h,aim,ab){
      const S=10;NB.render.shake(.3);sfx("eye",h.x,{pitch:.7,vol:1.5});h.inv=Math.max(h.inv,.8);fx.column(h.x,h.z,{school:"radiant",dur:.7,r:1});openEye(h,S);houndTall(h,S);for(const s of[1,2]){const q=h.abs[s];q.cdT=0;if(q.charges)q.ch=q.charges}C.gain(60);kennel(h,5,S);skyFull(h,ab,S);
      const obj=EYE();prop(obj,{dur:S,update(p,dt){const on=h.alive&&p.t<S-.4;p.k=NB.damp(p.k??0,on?1:0,on?6:10,dt);if(!h.alive)return false;const w=p.t<1?1:.5;p.w=NB.damp(p.w??1,w,5,dt);obj.position.set(h.x,4.1+.2*(1-p.w),h.z-.4);obj.scale.setScalar(2.9*p.w*(.3+.7*p.k)*Math.min(1,p.k*4)+.01);obj.userData.open(p.k*(1+.06*Math.sin(p.t*12)))}});
    }}
  ]};
C.POW.hunter={};
FRESH.hunter=h=>{const v=h.vars;v.prey=null;v.burr=null;v.hop=0;h.y=0;v.eye=null;v.aimT=-9;v.callT=0;houndIn(h,1);if(eyeOn(h))showEye(h)};
/* for src/solo/build-hunter.js */
(NB.own=NB.own||{}).hunter={seen,aimUp,showEye,steady,AIM,FAR,houndIn,see,HU,HOUND,FETCH,PACK,NETR,plus,tall,houndTall,fetch,longArrow,snare,layNet,kennel,rainOn,eyeOpen,bite,GHOST,away:hopAway};
/* ================================================================== */
/* JUDGE CUI. He writes days on the whole crowd. Days tick away, heal him and bring him souls, and three souls pay for the Final Notice:
   everybody in the book pays everything at once. Ink that is missing is paid in health. Ox-Head holds the fork. */
/* ================================================================== */
/* days are damage over time: every hit of his writes half of its damage into the book, and the book collects twice a second. s.owe holds the bare value, his bonuses are added when it is paid, and so only once. The count on the icon is what is still to come */
/* what his build changes (build-warlock.js): pen, back: how strong days are written and how much they heal; line: the share of life at which a name is struck out; heirs: days of the dead go to two foes;
   clerks, most: how many come at once and stay; struck, spent, landed, closed: called after his Q, a soul spent, the Final Notice, the Book */
const OWN=(NB.own=NB.own||{}).warlock={mod:{pen:1,back:1,line:1,heirs:false,clerks:1,most:4,sweep:55,huge:120,stay:7,stand:false,draft:0},stamp:null,keep:null,struck:null,spent:null,landed:null,closed:null};
const DAYS=.5,SPAN=6,MOST=1000,SOULS=5,PRICE=3,STAMP=14,WRITE=130;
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
const count=s=>{const h=NB.hero;s.stacks=Math.max(1,Math.round(s.owe*NB.NUM*(h&&h.cls==="warlock"?Math.max(1,h.mods.dmg||1):1)))};
function write(h,t,n,raw){
  if(!t||!t.alive||!(n>0))return;let s=C.has(t,"warlock_days");
  if(!s){s=C.status(t,"warlock_days",{src:h});if(!s)return;s.owe=0}
  const pen=OWN.mod.pen;s.owe=Math.max(s.owe,Math.min(MOST*pen,s.owe+(raw?n:n*pen)));s.t=s.dur=SPAN;count(s);t.owed=s;if(OWN.wrote)OWN.wrote(h,t,raw?n:n*pen);struckOut(t,s);
}
/* the book collects: what is left is spread evenly over the time that is left */
function elapse(t,s){
  const h=NB.hero;if(!h||h.cls!=="warlock"||!t.alive||s.called)return;struckOut(t,s);if(s.called||!(s.owe>0))return;
  const n=Math.min(s.owe,s.owe*.5/(Math.max(0,s.t)+.5)*(OWN.mod.fly&&C.has(t,"warlock_aged")?3:1)),v=h.vars;s.owe-=n;count(s);v.back+=n*.05*OWN.mod.back;v.due+=.16;v.from=t;C.damage(h,t,n,{school:"hollow",kind:"dot",status:"warlock_days",crit:-9});
}
/* souls: a small flame flies from the foe to him, and the seals above the bar fill up */
function soulIn(h,n,from){
  const v=h.vars,a=Math.floor(v.souls+.001);v.souls=Math.min(SOULS,v.souls+n);if(Math.floor(v.souls+.001)<=a)return;sfx("drain",h.x,{vol:.3,pitch:1.6});if(!from)return;
  const o=SOUL(),x=from.x,z=from.z,q=NB.rand(-1.6,1.6);prop(o,{dur:.55,end(){if(h.alive)fx.burst(h.x,1.3,h.z,{school:"hollow",n:6,speed:3,size:.12})},update(p){const k=p.t/.55,e=k*k;o.position.set(NB.lerp(x,h.x,e)+Math.sin(k*PI)*q,1.2+Math.sin(k*PI)*1.3,NB.lerp(z,h.z,e));o.scale.setScalar(1.15-.4*k)}});
}
/* twice a second: the days pay him back a little health and fill the seals, never faster than one soul in 1.7 seconds */
function harvest(h,dt){
  const v=h.vars;v.beat-=dt;if(v.beat>0)return;v.beat=.5;if(v.due>0){soulIn(h,Math.min(.34,v.due),v.from&&!v.from.gone?v.from:null);v.due=0}if(v.back>0){if(h.hp<h.maxHp)C.heal(h,h,Math.min(2.2*OWN.mod.back,v.back),{quiet:true});v.back=0}v.from=null;omen(h);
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
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="warlock"||reading||e.src!==h||e.tgt.team!=="foe"||!e.ability||e.kind==="dot"||e.kind==="days"||e.kind==="boon")return;write(h,e.tgt,e.amount*DAYS/(e.sum||1))});
const collect=f=>{reading=true;try{f()}finally{reading=false}};
/* take the days out of the book and return their sum */
const settle=t=>{const n=owes(t);t.owed={owe:0};const s=C.has(t,"warlock_days");if(s)t.statuses.splice(t.statuses.indexOf(s),1);return n};
/* signature: when the days written reach the life that is left, the name is struck out at once */
function struckOut(t,s){
  const h=NB.hero;if(!h||h.cls!=="warlock"||s.called||!t.alive||t.hp<=0||t.inv>0||s.owe*Math.max(1,h.mods.dmg||1)+.05<(t.hp+t.shield)*OWN.mod.line||t.plate>0)return;s.called=true;
  C.after(.16,()=>{
    if(!t.alive||t.gone||!C.has(t,"warlock_days"))return;const n=settle(t),x=t.x,z=t.z,y=(t.h||1.8)*.6,obj=LINE(),b=h.vars.creditor;
    prop(obj,{dur:.55,update(p){const f=Math.min(1,p.t/.09),k=Math.max(1,t.r*1.5)*Math.min(1,(p.dur-p.t)*6);obj.scale.set(1.3*f*k,k,k);obj.rotation.z=-.16;obj.position.set(x-(1-f)*1.2,y,z+.45)}});
    if(b){b.model.play("attack1",{dur:.3});b.face=NB.ang(b,t)}sfx("brush",x,{pitch:.8,vol:1.2});NB.emit("execute",{tgt:t});collectFx(h,t,n);fx.ring(x,z,1.8,{school:"hollow",dur:.3});
    C.damage(h,t,Math.max(n,(t.hp+t.shield)*1.12),{school:"hollow",kind:"days",tags:{days:1},forceCrit:true});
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
/* a skill that costs souls. While it is lit or the court sits it is free */
const soulful=(n,extra)=>(h,ab)=>h.vars.souls>=n-.001||C.lit(h,ab)||h.vars.court>NB.time?extra?extra(h,ab):true:`Needs ${n} souls`;
const spend=(h,ab,n)=>{if(isTrue(h,ab))return true;if(h.vars.souls<n-.001)return false;h.vars.souls=Math.max(0,h.vars.souls-n);if(OWN.spent)OWN.spent(h,n);return true};
/* the souls a Final Notice takes that wants them all */
const paid=(h,ab)=>Math.max(isTrue(h,ab)||h.vars.court>NB.time?PRICE:1,Math.min(SOULS,Math.floor(h.vars.souls+.001)));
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
const canPay=n=>(h,ab)=>ab&&C.lit(h,ab)||h.hp>Math.max(0,n-h.res)/8+15?true:"Not enough health";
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
/* ---- his numbers: the drop, the line, the red stamp; the small strokes; one account; the fork; one sip; the book ---- */
const WL={L:34,LL:34,LLL:58,NEAR:26,Q1:40,Q2:70,ACCOUNT:120,FORK:90,FORKALL:120,SWEEP:55,SIP:42,BOOK:800};
/* seconds the court sits after the ultimate, seconds Ox-Head stays, sips in one breath, how long he aims at one light at most */
const COURT=8,STAY=7,SIPS=9,OMEN=[.15,.03];
const wlHit=(h,t,dmg,ab,o)=>t&&t.alive?C.damage(h,t,dmg,Object.assign({school:ab.school||"hollow",ability:ab},o)):0;
const wlOx=h=>{const b=h.vars.creditor;return b&&b.alive&&!b.gone?b:null};
/* a flying drop of ink */
const wlDrop=(p,s)=>{const d=DROPLET();d.rotation.order="YXZ";d.scale.setScalar(s);return carry(p,d,(o,t)=>o.rotation.set(0,p.ang,Math.sin(t*20)*.5))};
const wlSoft=(p,big)=>fx.burst(p.x,1.1,p.z,{school:"hollow",n:big?12:6,speed:big?6:4,size:big?.17:.12});
/* shots of foes inside a place fall down */
const wlClear=(h,ab,inside)=>{let n=0;for(let i=C.shots.length-1;i>=0;i--){const p=C.shots[i];if(!p||p.team!=="foe"||p.ghost||!(p.dmg>0)||!inside(p))continue;n++;p.onTick=p.onEnd=p.onHit=null;fx.burst(p.x,p.y||1.1,p.z,{school:p.school,n:6,speed:4,size:.12});p.dmg=0;p.trav=p.range}return n};
/* a brush as tall as a house: the wet tip at the origin, the handle upwards */
const wlBrush=()=>inked("wlBrush",()=>[[lathe([[.005,0],[.07,.14],[.19,.42],[.25,.7],[.22,.98]],12),"#1d1328",{glow:.12,grad:0}],[lathe([[.225,.9],[.24,1.02],[.2,1.2]],12),"#e6d6b2",{glow:.15}],[new T.CylinderGeometry(.2,.21,.26,12),"#c9963f",{p:[0,1.3,0],glow:.35}],[new T.CylinderGeometry(.13,.15,2.4,10),"#7c2433",{p:[0,2.6,0]}],...[1.75,2.5,3.2].map(y=>[new T.TorusGeometry(.145,.026,6,14),"#c9963f",{p:[0,y,0],r:[PI/2,0,0],glow:.3}]),[new T.SphereGeometry(.17,10,8),"#c9963f",{p:[0,3.86,0],glow:.35}],[new T.TorusGeometry(.14,.03,6,12),"#b4303a",{p:[0,4.1,0]}]],.03);
/* a seal of red stone, base at the origin, with a jade knob to hold it by */
const wlBlock=()=>inked("wlBlock",()=>[[new T.BoxGeometry(2.3,1,2.3),"#b5301f",{p:[0,.55,0]}],[new T.BoxGeometry(2.5,.16,2.5),"#7d1d14",{p:[0,.08,0]}],[new T.BoxGeometry(1.9,.18,1.9),"#cf4a34",{p:[0,1.1,0]}],...[1,-1].flatMap(a=>[[new T.BoxGeometry(1.5,.09,.05),"#f0cf9a",{p:[0,.72,a*1.16],glow:.3,grad:0}],[new T.BoxGeometry(1.1,.09,.05),"#f0cf9a",{p:[a*.1,.5,a*1.16],glow:.3,grad:0}],[new T.BoxGeometry(1.5,.09,.05),"#f0cf9a",{p:[0,.3,a*1.16],glow:.3,grad:0}]]),[new T.SphereGeometry(.52,12,9),"#6fb596",{p:[0,1.5,-.1],s:[.95,.8,1.2]}],[new T.SphereGeometry(.36,11,8),"#7cc4a4",{p:[0,1.92,.42]}],...[1,-1].flatMap(s=>[[new T.SphereGeometry(.12,8,6),"#5a9c80",{p:[s*.26,2.18,.36]}],[new T.SphereGeometry(.05,6,5),"#ffe7a0",{p:[s*.14,1.98,.74],glow:1}]])],.035);
const scale=h=>Math.max(1,h.mods.dmg||1);
/* a strike of the brush right through somebody: this line is closed */
const crossOut=(e,k=1,late=0)=>{for(let i=0;i<2;i++){const o=LINE(),y=(e.h||1.8)*.62;o.rotation.order="YXZ";prop(o,{dur:.42+late,update(p){const f=NB.clamp((p.t-i*.06)/.07,0,1),w=Math.min(1,(p.dur-p.t)*5),s=k*Math.max(1,Math.sqrt(e.r/.5));o.position.set(e.x,(e.y||0)+y,e.z+e.r+.3);o.rotation.z=i?-.62:.62;o.scale.set(1.15*s*f*w+.01,1.15*s*w*f+.01,1.15*s*w*f+.01)}})}};
const sealOn=(e,k=1.2,dur=.45)=>{const o=SEAL(),y=(e.h||1.8)*.65;prop(o,{dur,update(p){const f=Math.min(1,p.t/.08);o.position.set(e.x,(e.y||0)+y,e.z+e.r+.25);o.rotation.z=-.15;o.scale.setScalar(Math.max(.01,k*(1.9-.9*f)*Math.min(1,(dur-p.t)*7)))}})};

/* ---- Ox-Head fights: he runs to the foe and sweeps his fork through everybody in front of him ---- */
function oxFight(e,dt){
  const h=NB.hero,m=OWN.mod;e.fight-=dt;const over=e.fight<=0,k=over?1:e.fightK||1.7;e.hp=e.maxHp;C.halt(e);e.grow=NB.damp(e.grow,k,10,dt);e.model.root.scale.setScalar(e.grow);if(over){e.untargetable=true;e.big=0;fx.burst(e.x,1,e.z,{school:"hollow",n:12,speed:4,size:.17});return}
  e.untargetable=!m.stand;e.cut=(e.cut||0)-dt;const l=NB.lock,t=l&&l.alive&&C.sees(l)&&NB.dist(h,l)<14?l:seen(e.x,e.z,12);if(!t){const a=h.face+2.3,x=h.x+Math.sin(a)*1.8,z=h.z+Math.cos(a)*1.8;e.speed=8;if(Math.hypot(x-e.x,z-e.z)>.4)C.moveTo(e,x,z);return}
  const d=NB.dist(e,t)-t.r;e.face=NB.turn(e.face,NB.ang(e,t),12*dt);if(d>1.7&&!(e.swing>0)){e.speed=9.5;C.moveTo(e,t.x,t.z)}e.swing=(e.swing||0)-dt;if(d>2.4||e.cut>0)return;e.cut=1;e.swing=.4;const a=e.face,big=k>2,R=(big?4.4:3.4)*area(h),o=FORK();o.rotation.order="YXZ";e.model.play("attack1",{dur:.42});sfx("swingHeavy",e.x,{pitch:.75,vol:.8});
  prop(o,{dur:.36,update(p){const f=NB.clamp((p.t-.04)/.22,0,1),q=a+1.7-3.4*f*f*(3-2*f),L=R*1.02;o.position.set(e.x+Math.sin(q)*L,1.15*k*.62,e.z+Math.cos(q)*L);o.rotation.set(-PI/2+.06,q,0);o.scale.setScalar(Math.max(.01,R*.27*Math.min(1,p.t*14)*Math.min(1,(.36-p.t)*12)))}});
  C.after(.16,()=>{if(!e.alive||!NB.hero)return;const l=C.cone("hero",e.x,e.z,a,3.6,R);for(const f of l){C.damage(e,f,big?m.huge:m.sweep,{school:"hollow",kind:"second",knock:5,from:e});if(m.stand)C.taunt(f,e,2.2)}fx.slash(e.x,e.z,a,{school:"hollow",len:R,arc:3.4,heavy:true});if(l.length){sfx("hitHeavy",e.x,{vol:.8,pitch:.85});NB.hitstop(.02);NB.render.shake(big?.32:.2)}});
}
function rouse(h,sec,k){const b=wlOx(h);if(!b)return;b.goal=b.run=null;b.busy=0;b.fight=Math.max(b.fight||0,sec);b.fightK=Math.max(b.fight>0?b.fightK||0:0,k);b.cut=.35;b.swing=0;sfx("bullCharge",b.x,{pitch:.8});fx.explode(b.x,b.z,2,{school:"hollow",dur:.45});fx.ring(b.x,b.z,3,{school:"hollow",dur:.4});lit(b.x,b.z,"hollow",30);NB.render.shake(.3)}

const JU={
  /* ---- the left hand: a drop, a line, and the red stamp. Every one of them writes ---- */
  dot(h,aim,ab){const m=mouth(h,aim.ang);sfx("brush",h.x,{vol:.8,pitch:1.1*NB.rand(.95,1.05)});wlDrop(C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:27,r:.32,school:"hollow",visual:"bolt",dmg:WL.L,knock:1.5,ability:ab,onHit(t,p){wlSoft(p)}},flight(h,ab,aim))),1.1)},
  line(h,aim,ab){const m=mouth(h,aim.ang);sfx("brush",h.x,{vol:.85,pitch:.95});C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:25,r:.62,pierce:3,school:"hollow",visual:"wave",dmg:WL.LL,knock:2,ability:ab,onHit(t,p){wlSoft(p)}},flight(h,ab,aim)))},
  stamp(h,aim,ab){
    const t=near(h,aim,15,4);if(!t){sfx("stamp",h.x,{vol:.4});return}const x=t.x,z=t.z,R=2.2*area(h);sealOn(t,1.5,.42);
    for(const e of C.circle("hero",x,z,R))wlHit(h,e,e===t?WL.LLL:WL.NEAR,ab,{knock:e===t?6:3,from:h,kind:e===t?"hit":"second"});
    fx.beam(h.x,1.6,h.z,x,1.5,z,{school:"ember",w:.1,dur:.14});fx.ring(x,z,R,{school:"ember",dur:.28});fx.burst(x,1.1,z,{school:"ember",n:14,speed:7,size:.16,up:3});sfx("stamp",x,{vol:1.1});lit(x,z,"ember",22);NB.render.shake(.17);if(OWN.stamp)OWN.stamp(h,t,ab);
  },

  /* ---- Q: two strokes of a brush as tall as a house, across everybody in front of him ---- */
  strokes(h,aim,ab){
    const short=ab.short>0;overdraw(h,ab);const sure=sureFor(h,ab,.7),A=aim.ang,x0=h.x,z0=h.z,L=9.5*Math.sqrt(area(h)),W=2.3,done=[];sfx("brush",x0,{pitch:.6,vol:1.4});sfx("wave",x0,{vol:.5,pitch:.8});
    const b=wlBrush();b.rotation.order="YXZ";prop(b,{dur:.62,update(p){const i=p.t<.26?0:1,f=NB.clamp((p.t-(i?.28:.02))/.2,0,1),s=i?1:-1,q=A+s*W*.5*(1-2*f*f*(3-2*f)),r=L*.62;b.position.set(x0+Math.sin(q)*r,.15+Math.max(0,p.t-.5)*22,z0+Math.cos(q)*r);b.rotation.set(-.6,q,s*.55*(1-2*f));b.scale.setScalar(Math.max(.01,1.25*Math.min(1,p.t*16)))}});
    [WL.Q1,WL.Q2].forEach((d,i)=>C.after(.12+i*.24,()=>{
      if(!h.alive)return;const l=C.cone("hero",x0,z0,A,W,L).filter(C.sees);fx.slash(x0,z0,A,{school:i?"ember":"hollow",len:L*(i?1:.8),arc:W,heavy:true,dir:i?-1:1});sfx("brush",x0,{pitch:1-i*.25,vol:1.3});
      for(const e of l){wlHit(h,e,d,ab,{school:i?"ember":"hollow",knock:1+i*3,forceCrit:sure,from:{x:x0,z:z0}});if(i&&e.alive)write(h,e,WRITE);fx.burst(e.x,1.3,e.z,{school:i?"ember":"hollow",n:9,speed:7,size:.16,up:3})}
      if(i){l.slice(0,9).forEach((e,j)=>{const o=LINE();o.rotation.order="YXZ";prop(o,{dur:.6,update(p){const f=Math.min(1,p.t/.08),k=Math.min(1,(p.dur-p.t)*6);o.position.set(e.x-(1-f)*1.1,(e.h||1.8)*.7,e.z+e.r+.3);o.rotation.z=-.1;o.scale.set(1.5*f*k+.01,1.5*k+.01,1.5*k+.01)}});C.after(.03*j,()=>sfx("stamp",e.x,{vol:.45,pitch:1.1+.06*j}))});NB.render.shake(.28);if(l.length)NB.hitstop(.04);if(OWN.struck)OWN.struck(h,l,ab)}
    }));
    for(let i=0;i<6;i++){const q=A+(i-2.5)*W/6;fx.ground(x0+Math.sin(q)*L*.6,z0+Math.cos(q)*L*.6,1.7,{school:"hollow",dur:3})}if(short)fx.ring(x0,z0,1.6,{school:"ember",dur:.35});lit(x0+Math.sin(A)*4,z0+Math.cos(A)*4,"hollow",26,.35,12);
  },

  /* ---- H: he opens the book, reads out everybody who is in it, and shuts it ---- */
  read(h){const c=h.cast,o=BOOK();if(!c)return;o.rotation.order="YXZ";sfx("page",h.x,{pitch:.7,vol:1.1});let n=0;
    prop(o,{dur:4,update(p,dt){if(!h.alive||h.cast!==c)return false;const k=Math.min(1,c.t/c.dur),e=ease(k*2.2);o.position.set(h.x,(h.y||0)+2.75+.1*Math.sin(p.t*6),h.z-.1);o.rotation.set(1.05,0,0);o.scale.setScalar(.2+.85*e);const w=.25*Math.sin(p.t*17)*(1-k*.6);o.userData.half[0].rotation.z=.18+w*.4;o.userData.half[1].rotation.z=-.18+w*.4;
      if((n-=dt)<=0){n=.09;const l=OWN.written();if(l.length){const e=l[Math.floor(Math.random()*l.length)];fx.beam(h.x,2.8,h.z,e.x,1.2,e.z,{school:"hollow",w:.07+.09*k,dur:.16})}sfx("page",h.x,{vol:.25,pitch:1.2+.7*k})}}})},
  close(h,aim,ab){
    /* strike back: first the blow goes into the book, then the book is closed */
    if(h.back&&!h.back.used){h.back.used=true;h.def.back.use(h,h.back.src)}
    const v=h.vars,sure=sureFor(h,ab,1.6),free=sure||v.court>NB.time,n=ab.all?h.back?SOULS:paid(h,ab):PRICE,t=near(h,aim,16,6);if(!free&&!spend(h,ab,Math.min(n,Math.floor(v.souls+.001)))){ab.cdT=.4;return}
    const l=OWN.written().filter(e=>e!==t);if(t)l.push(t);l.sort((a,b)=>NB.dist(h,a)-NB.dist(h,b));const keep=OWN.keep&&OWN.keep(h),k=sure?1.5:1,o=BOOK();o.rotation.order="YXZ";
    prop(o,{dur:.55,update(p){const c=NB.clamp(p.t/.09,0,1),w=c*c*(PI/2-.04);o.position.set(h.x,(h.y||0)+2.8,h.z-.1);o.rotation.set(1.05,0,0);o.scale.setScalar(Math.max(.01,(sure?1.5:1.15)*Math.min(1,(p.dur-p.t)*5)));o.userData.half[0].rotation.z=w;o.userData.half[1].rotation.z=-w}});
    sfx("stamp",h.x,{pitch:.55,vol:1.5});sfx("creditor",h.x,{pitch:sure?.5:.65,vol:.9});fx.ring(h.x,h.z,2.4,{school:"ember",dur:.3});fx.burst(h.x,2.7,h.z,{school:"ember",n:18,speed:7,size:.18,up:2});if(sure)fx.explode(h.x,h.z,2,{school:"ember",dur:.4});NB.render.shake(.25);
    let big=0;l.forEach((e,i)=>C.after(.05+.045*Math.min(i,14),()=>{
      if(!e.alive||e.gone||!h.alive)return;const own=C.has(e,"warlock_days");if(own&&own.called)return;const d=keep?owes(e):settle(e),x=e.x,z=e.z,m=Math.min(1,d/500);
      fx.beam(h.x,2.7,h.z,x,1.2,z,{school:"ember",w:.22+.2*m,dur:.26});fx.explode(x,z,1.5+1.3*m,{school:"hollow",dur:.5});fx.explode(x,z,.8+.6*m,{school:"ember",dur:.32});fx.ring(x,z,1.9+m,{school:"ember",dur:.3});fx.burst(x,1.3,z,{school:"ember",n:14+Math.round(12*m),speed:9,size:.2,up:5});crossOut(e,1+.35*m);
      collect(()=>wlHit(h,e,WL.ACCOUNT+d*k+(ab.all?ab.all*n*(e===t?1:.35):0),ab,{kind:"spell",forceCrit:true,knock:e===t?8:6,from:h}));sfx("stamp",x,{pitch:.7+.05*Math.min(i,8),vol:1.1});sfx("chainGhost",x,{vol:.5,pitch:1.1});lit(x,z,"ember",24+16*m,.3,10);if(big++<4){NB.hitstop(.035+.03*m);NB.render.shake(.25+.3*m)}}));
    if(OWN.landed){const q=t||l[0];if(q)C.after(.1,()=>{if(h.alive)OWN.landed(h,q.x,q.z,3.4*area(h),q.alive?q:null,ab)})}
  },

  /* ---- E: his ox. The fork first, then the rest of him ---- */
  fork(h,aim,ab){
    const t=near(h,aim,15,6),b=wlOx(h);if(!t){ab.cdT=Math.min(ab.cdT,.5);return}const held=!t.boss,obj=FORK(),k=Math.max(1,t.r/.5),sure=isTrue(h,ab);callClerks(h);C.interrupt(t);
    if(b){const a=NB.ang(t,h);b.goal={x:t.x+Math.sin(a+.7)*1.7,z:t.z+Math.cos(a+.7)*1.7,t:.8};b.model.play("attack1",{dur:.45})}
    C.after(.5,()=>{if(!h.alive)return;const x=t.x,z=t.z,R=3.4*area(h);fx.explode(x,z,R*.7,{school:"hollow",dur:.4});fx.ring(x,z,R,{school:"ember",dur:.35});sfx("slam",x,{vol:.8,pitch:1.1});NB.render.shake(.28);for(const e of C.circle("hero",x,z,R))C.damage(h,e,WL.FORKALL,{school:"hollow",ability:ab,knock:5,from:{x,z},forceCrit:sure});C.after(.2,()=>{if(h.alive)rouse(h,OWN.mod.stay,1.7)})});
    C.damage(h,t,WL.FORK,{school:"hollow",ability:ab});if(t.alive){if(held)C.status(t,"stun",{src:h,dur:1.4});else C.status(t,"weaken",{src:h,dur:4})}
    prop(obj,{dur:held?1.4:.7,update(p){const f=Math.min(1,p.t/.09),s=k*Math.max(.02,Math.min(1,(p.dur-p.t)*7));obj.position.set(t.x,(1-f*f)*4,t.z);obj.rotation.set(.12,.3,f<1?.2:Math.sin(p.t*50)*.06*Math.max(0,1-p.t*3));obj.scale.setScalar(s*1.05);if(!t.alive&&p.t<p.dur-.14)p.t=p.dur-.14}});
    fx.ring(t.x,t.z,2.5,{school:"hollow",dur:.35});fx.burst(t.x,.5,t.z,{school:"hollow",n:14,speed:6,size:.17,up:4});fx.ground(t.x,t.z,1.5,{school:"steel",dur:2.5});lit(t.x,t.z,"hollow",30);sfx("creditor",t.x);sfx("hitHeavy",t.x);sfx("chainGhost",t.x);NB.hitstop(.06);NB.render.shake(.34);
  },

  /* ---- R: he drinks the breath of a foe while he walks. Who has little left loses it twice as fast ---- */
  sip(h,aim,ab,k){
    const v=h.vars;let t=v.cup;if(!t||!t.alive||t.gone||NB.dist(h,t)>17)t=v.cup=near(h,aim,15,7);if(!t){C.interrupt(h,true);return}h.face=NB.ang(h,t);const low=t.hp<t.maxHp*.25,sure=sureFor(h,ab,.5),x=t.x,z=t.z,q=low?2:1,was=t.hp;
    fx.beam(x,1.2,z,h.x,1.35,h.z,{school:"hollow",w:low?.42:.26,dur:.26});fx.beam(x,1.35,z,h.x,1.45,h.z,{school:"ember",w:low?.16:.08,dur:.2});fx.burst(x,1.2,z,{school:low?"ember":"hollow",n:low?10:6,speed:4,size:.17,up:2});
    const o=SOUL(),s=(k%3-1)*.8;prop(o,{dur:.34,update(p){const u=p.t/.34,e=u*u;o.position.set(NB.lerp(x,h.x,e)+Math.sin(u*PI)*s,1.2+Math.sin(u*PI)*.6,NB.lerp(z,h.z,e));o.scale.setScalar(low?1.2:.8)}});
    const n=wlHit(h,t,WL.SIP*q,ab,{kind:"second",forceCrit:sure});C.heal(h,h,Math.min(h.maxHp*.02*q,(n||was)*.3),{ability:ab,quiet:k%3!==0});soulIn(h,.2*q,t);sfx("drain",x,{vol:.45,pitch:(low?1.2:.85)+.05*k});if(low)sfx("chainGhost",x,{vol:.3,pitch:1.5});
    /* the last breath: something of it stays with him */
    if(!t.alive){v.cup=null;ab.cdT=0;soulIn(h,1,t);fx.ring(h.x,h.z,2.2,{school:"ember",dur:.35});sfx("pipFull",h.x)}
  },

  /* ---- F: the book itself, on everybody. After that the court sits, and nobody has to pay for a verdict ---- */
  book(h,aim,ab){
      const q=aim.clamp(9),R=6.5*area(h),b=wlOx(h),obj=BOOK();sfx("page",q.x,{pitch:.6,vol:1.4});sfx("creditor",q.x,{pitch:.6,vol:1});if(b&&!(b.fight>0)){b.goal={x:q.x,z:q.z-R*.5,t:1.8};b.big=1.6;b.model.play("cast",{loop:false,dur:1.2})}
      prop(obj,{dur:1.62,update(p){const o=ease(p.t*3.4),c=NB.clamp((p.t-.9)/.2,0,1),a=c*c*(PI/2-.03),out=NB.clamp((p.t-1.28)/.34,0,1),s=R*.86*o*(1-out*out);obj.position.set(q.x,.07-out*1.5,q.z);obj.scale.set(Math.max(.01,s),Math.max(.01,s*.55+c*s*.45),Math.max(.01,s*.95));obj.userData.half[0].rotation.z=a+(1-Math.min(1,p.t*4))*1.3;obj.userData.half[1].rotation.z=-a-(1-Math.min(1,p.t*4))*1.3;veil(obj,Math.abs(h.x-q.x)<R*.95&&h.z-q.z<R*.72&&h.z-q.z>-R*1.3&&(p.t<.25||p.t>.88))}});
      C.circle("hero",q.x,q.z,R).forEach((e,i)=>{C.after(.12+i*.08,()=>{if(!e.alive)return;fx.beam(h.x,1.6,h.z,e.x,1.1,e.z,{school:"hollow",w:.1,dur:.7});sfx("brush",e.x,{vol:.8,pitch:.9+i*.08})})});
      fx.ring(q.x,q.z,R,{school:"hollow",dur:1.1});lit(q.x,q.z,"hollow",20,1.1,12,3);NB.render.shake(.3);C.shield(h,60);
      C.after(1.1,()=>{
        if(!h.alive)return;let sum=0;for(const e of C.circle("hero",q.x,q.z,R)){const n=settle(e);sum+=n;collect(()=>C.damage(h,e,WL.BOOK+n,{school:"hollow",ability:ab,knock:3,from:q}));if(e.alive){write(h,e,WRITE);C.status(e,"stun",{src:h,dur:1.2})}fx.burst(e.x,1.3,e.z,{school:"ember",n:8,speed:7,size:.13,up:5});crossOut(e,1.3)}
        if(sum>0)C.heal(h,h,Math.min(h.maxHp*.25,sum*.1),{ability:ab});h.vars.court=NB.time+COURT;h.vars.courtMax=COURT;C.status(h,"warlock_sits",{src:h,dur:COURT});fx.aura(h,{school:"ember",dur:COURT,r:.85});
        fx.explode(q.x,q.z,R*.5,{school:"hollow",dur:.6});fx.ring(q.x,q.z,R,{school:"ember",dur:.5});fx.ground(q.x,q.z,R*.8,{school:"hollow",dur:4});lit(q.x,q.z,"ember",24,.35,13,3);sfx("stamp",q.x,{vol:1.6,pitch:.6});sfx("slam",q.x);sfx("gong",q.x,{pitch:.7});sfx("chainGhost",q.x,{pitch:.7});NB.hitstop(.13);NB.render.shake(.9);if(OWN.closed)OWN.closed(h,q,R,ab);
      });
  }
};
NB.defStatus("warlock_sits",{name:"The Court Sits",desc:"Final Notices cost no souls and are read twice as fast.",glyph:"gavel",school:"hollow",dur:COURT,harmful:false});
NB.forms.warlock={moves:{
 L:{name:"The Dot",desc:`A drop of ink for ${N(WL.L)}.`,w:1,wind:.1,chain:.33,lock:.43,range:15,move:.95,anim:"attack1",use:JU.dot},
 LL:{name:"The Line",desc:`A flying line of ink for ${N(WL.LL)}. It cuts through all foes.`,w:1,wind:.1,chain:.33,lock:.43,range:15,move:.95,anim:"attack2",use:JU.line},
 LLL:{name:"Red Stamp",desc:`His seal lands on the foe for ${N(WL.LLL)}, on foes close by for ${N(WL.NEAR)}.`,w:2,wind:.16,chain:.44,lock:.54,range:15,move:.9,anim:"heavy1",use:JU.stamp}
}};
C.POW.warlock={};
/* everybody who is in the book, wherever he is */
OWN.written=()=>C.foesOf("hero").filter(e=>e.alive&&!e.gone&&owes(e)>1);
/* an old account remembers him: the more foes are written down, the sooner one of them lights the Final Notice */
function omen(h){const v=h.vars,n=OWN.written().length;if(!n||C.lit(h,1)||v.court>NB.time||NB.time-(v.lastLit??-9)<3)return;v.omen=(v.omen||0)+OMEN[0]+OMEN[1]*Math.min(4,n-1);if(v.omen<(v.omenAt||1))return;v.omen=0;v.omenAt=NB.rand(.75,1.3);v.lastLit=NB.time;C.proc(1,10);const l=OWN.written(),e=l[0];if(e){fx.beam(e.x,1.4,e.z,h.x,2.6,h.z,{school:"ember",w:.16,dur:.35});sealOn(e,1.1,.5)}sfx("bellSmall",h.x,{pitch:.7,vol:.9});fx.burst(h.x,2.6,h.z,{school:"ember",n:12,speed:4,size:.16,up:2});fx.ring(h.x,h.z,2,{school:"ember",dur:.35})}

NB.classes.warlock={id:"warlock",name:"Warlock",trade:"Judge of the Dead",heroName:"Judge Cui",title:"Keeper of the Book of Life and Death",role:"Long range. Marks the whole crowd, then takes it all at once",difficulty:3,color:"#b0506e",hp:370,speed:6.1,procs:true,
  blurb:"His book held every date until a monkey inked out a page. Cui walks west with brush, book and Ox-Head, correcting the record one name at a time.",
  play:["Hold the attack and press Q: every hit writes days on a foe, and days take health and bring you souls.","With three souls, press the right button. All foes in the book pay all their days at once.","E sends Ox-Head in. R drinks the breath of a foe and heals you, twice as fast when it is nearly dead."],
  resource:{name:"Ink",color:"#9a86e0",max:100,start:60,regen:0,desc:"The basic attack fills it. Ink that is missing is paid in health."},
  pips:{name:"Souls",max:SOULS,color:"#b99cff",glyph:"moth",desc:"Days on foes bring souls, and so does a foe who dies with days.\nThe Final Notice costs 3.",get:h=>h.vars.souls||0},
  buff:{name:"The Court Sits",color:"#e2543a",get:h=>h.vars.court>NB.time?Math.min(1,(h.vars.court-NB.time)/(h.vars.courtMax||COURT)):0},
  glow:(h,s)=>s===1&&(C.lit(h,1)||h.vars.court>NB.time||h.vars.souls>=PRICE-.001)||s===4&&!!NB.lock&&NB.lock.alive&&NB.lock.hp<NB.lock.maxHp*.25&&!C.ready(h,h.abs[4]),
  next(h){const v=h.vars,t=NB.lock&&NB.lock.alive?NB.lock:C.nearest("hero",h.x,h.z);if(!t)return 0;const d=owes(t),lit=C.lit(h,1),all=OWN.written().reduce((s,e)=>s+owes(e),0);
    if(can(h,3)&&NB.dist(h,t)<14)return 3;if(h.cast)return 0;
    if(lit&&can(h,1)&&(all>220||h.lits[1].t<3))return 1;if(can(h,5))return 5;
    if(can(h,2)&&NB.dist(h,t)-t.r<9&&d<260)return 2;
    if(can(h,4)&&NB.dist(h,t)<14&&(t.hp<t.maxHp*.25||v.souls<2.5||h.hp<h.maxHp*.6))return 4;
    return can(h,1)&&all>(v.court>NB.time?60:v.souls>4.5?120:200)?1:0},
  back:{name:"Entered in the Book",desc:`The blow is written down before it lands: ${N(300)} days on whoever dealt it, ${N(100)} on all foes near him.`,use(h,src){
    const q=src&&src.alive?src:h,R=4*area(h);if(q!==h)write(h,q,300);for(const e of C.circle("hero",q.x,q.z,R))if(e!==q){write(h,e,100);fx.beam(q.x,1.2,q.z,e.x,1.2,e.z,{school:"hollow",w:.12,dur:.3})}
    if(q!==h)sealOn(q,1.7,.5);fx.ring(q.x,q.z,R,{school:"ember",dur:.35});sfx("page",q.x,{pitch:.7,vol:1.2});sfx("stamp",q.x,{pitch:.6,vol:1.2})}},
  dash:{name:"Spilled Ink",desc:"Leaves ink that slows foes for 2.5 seconds.",dist:4.6,time:.2,cd:1.1,onDash(h){
    sfx("brush",h.x,{pitch:.85});fx.trail(h,{school:"hollow",dur:.3});
    C.zone({src:h,x:h.x,z:h.z,r:1.6*area(h),dur:OWN.mod.spill?5:2.5,every:.5,school:"hollow",visual:"ink",delay:.05,onTick(l){for(const e of l){C.status(e,"warlock_blot",{src:h});if(OWN.mod.spill)write(h,e,OWN.mod.spill*.5)}}});
  }},
  passive:{name:"Book of Life and Death",icon:{glyph:"ledger",school:"hollow"},desc:"Every hit writes days: half its damage again, taken over 6 seconds. Days heal you and bring souls.\nA foe with more days than health dies at once. Now and then a day lights the Final Notice."},
  init(h){Object.assign(h.vars,{creditor:null,souls:1,due:0,back:0,beat:0,from:null,ring:null,court:0,omen:0,omenAt:.8,cup:null})},
  update(h,dt){phrase(h);rightHand(h);harvest(h,dt||.016);followers(h);const a=h.abs[1];if(a&&!a.reads){a.reads=true;const full=a.cast;Object.defineProperty(a,"cast",{configurable:true,enumerable:true,get:()=>Math.max(.12,(full-(OWN.mod.draft||0)*(h.vars.draft||0))*(h.vars.court>NB.time?.5:1))})}
    for(const e of NB.ents)if(e.team==="foe"&&e.alive){const s=C.has(e,"warlock_days");if(s)struckOut(e,s)}},
  abilities:[
   basic({id:"warlock_stroke",name:"Light Brush",icon:{glyph:"brush",school:"hollow"},school:"hollow",range:14,gain:7,
    desc:`Hold. Ink for ${N(WL.L)} and ${N(WL.LL)}, then a red stamp for ${N(WL.LLL)}, while you walk.\nEvery hit writes days on the foe and fills your ink.`,use(h,aim,ab){JU.dot(h,aim,ab)}}),
   {id:"warlock_notice",name:"Final Notice",icon:{glyph:"ledger",school:"ember"},school:"hollow",range:16,plain:true,cd:0,cast:.9,castMove:.9,lock:.24,move:.8,anim:"release",usable:needFoe(16,soulful(PRICE)),onStart:JU.read,
    desc:`All foes in the book pay at once, wherever they are: all their days and ${N(WL.ACCOUNT)}, always critical.\nCosts 3 souls. When a day lights it, it is free, at once, and days count half as much again.`,use(h,aim,ab){JU.close(h,aim,ab)}},
   {id:"warlock_strokes",name:"Two Small Strokes",icon:{glyph:"brush",school:"ember"},school:"ember",range:10,cost:ink(30),cd:6,lock:.3,move:.8,anim:"release",usable:needFoe(11,canPay(30)),
    desc:`Two wide strokes hit all foes in front of you for ${N(WL.Q1)} and ${N(WL.Q2)},\nand write ${N(WRITE)} days on each of them.`,use(h,aim,ab){JU.strokes(h,aim,ab)}},
   {id:"warlock_fork",name:"Ox-Head's Fork",icon:{glyph:"bull",school:"hollow"},school:"hollow",range:13,cd:14,between:true,lock:.24,move:.8,anim:"throw",interrupt:true,usable:needFoe(13),
    desc:`Stuns a foe for ${N(WL.FORK)}, breaks its spell, and hits all nearby for ${N(WL.FORKALL)}.\nThen Ox-Head fights for ${STAY} seconds, ${N(WL.SWEEP)} with each sweep. A ghost clerk helps. Works in the middle of a cast.`,use(h,aim,ab){JU.fork(h,aim,ab)}},
   {id:"warlock_breath",name:"The Last Breath",icon:{glyph:"moth",school:"hollow"},school:"hollow",range:13,cd:9,channel:{dur:2,tick:.22,move:.75},anim:"channel",usable:needFoe(14),
    desc:`Drinks the breath of a foe for 2 seconds: ${N(WL.SIP)} with every sip, health and souls for you.\nTwice as strong on foes below 25% health. If the foe dies, it is ready again.`,tick(h,aim,ab,k){JU.sip(h,aim,ab,k)},use(h,aim){h.vars.cup=near(h,aim,15,7);sfx("summon",h.x,{vol:.5,pitch:.7})},onEnd(h){h.vars.cup=null}},
   {id:"warlock_close",name:"The Book Closes",icon:{glyph:"book",school:"ember"},school:"hollow",range:9,ult:true,cast:.4,castMove:.7,anim:"release",onStart:windup("hollow",drip),
    desc:`The Book slams shut on foes for ${N(WL.BOOK)} damage and all their days.\nThen the court sits for ${COURT} seconds: Final Notices cost nothing and are read twice as fast.`,use(h,aim,ab){JU.book(h,aim,ab)}}
  ]};
FRESH.warlock=h=>{
  const v=h.vars;v.creditor=C.minion({name:"Ox-Head",type:"creditor",x:h.x-1.2,z:h.z+.8,face:h.face,model:NB.models.pet("creditor"),hp:9999,maxHp:9999,r:.4,h:2.2,speed:9,untargetable:true,ghost:true,flying:true,ai(e,dt){if(e.fight>0&&NB.hero&&NB.hero.alive)oxFight(e,dt);else oxAi(e,dt)}});
  Object.assign(v.creditor,{note:1.2,busy:0,grow:1,big:0,goal:null,fight:0});Object.assign(v,{souls:Math.max(2,v.souls||0),due:0,back:0,beat:0,from:null,ring:null,cup:null});
};
Object.assign(OWN,{SOUL,DROPLET,INKSUN,SOULS,PRICE,WL,JU,seen,write,owes,count,settle,scale,soulIn,soulful,collect,collectFx,borrow,callClerks,stampAt,wlOx,overdraw,ink,canPay,rouse,crossOut,sealOn,clear:wlClear});
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).far={get BEATS(){return BEATS},get BITE(){return BITE},get BOOK(){return BOOK},get BURN(){return BURN},get C(){return C},get CHAIN(){return CHAIN},get CIRCLET(){return CIRCLET},get DAYS(){return DAYS},get DROP(){return DROP},get DROPLET(){return DROPLET},get EYE(){return EYE},get FAR(){return FAR},get FORK(){return FORK},get FRESH(){return FRESH},get GOLD_(){return GOLD_},get GREATFAN(){return GREATFAN},get GROVE(){return GROVE},get HAWK(){return HAWK},get HU(){return HU},get LEAFDART(){return LEAFDART},get LEAFLET(){return LEAFLET},get LEAN(){return LEAN},get LINE(){return LINE},get LOTUS(){return LOTUS},get MG(){return MG},get N(){return N},get NET(){return NET},get PALM(){return PALM},get PETAL(){return PETAL},get PI(){return PI},get SCH(){return SCH},get SCROLL(){return SCROLL},get SEAL(){return SEAL},get SEAT(){return SEAT},get T(){return T},get TAU(){return TAU},get TEACUP(){return TEACUP},get WAVE49(){return WAVE49},get WL(){return WL},get area(){return area},get back(){return back},get basic(){return basic},get blade(){return blade},get borrow(){return borrow},get calm(){return calm},get canPay(){return canPay},get carry(){return carry},get clear(){return clear},get clearProps(){return clearProps},get collect(){return collect},get collectFx(){return collectFx},get count(){return count},get douse(){return douse},get drip(){return drip},get dropGlow(){return dropGlow},get dropProp(){return dropProp},get ease(){return ease},get eyeOpen(){return eyeOpen},get flight(){return flight},get fx(){return fx},get geo(){return geo},get geos(){return geos},get ghost(){return ghost},get heard(){return heard},get houndAi(){return houndAi},get houndIn(){return houndIn},get huArrow(){return huArrow},get huBlade(){return huBlade},get huBy(){return huBy},get huClear(){return huClear},get huDog(){return huDog},get huFang(){return huFang},get huGoal(){return huGoal},get huHit(){return huHit},get huLoose(){return huLoose},get huOn(){return huOn},get huPellet(){return huPellet},get huShaft(){return huShaft},get ink(){return ink},get inkStroke(){return inkStroke},get inked(){return inked},get isTrue(){return isTrue},get l(){return l},get lathe(){return lathe},get leafShot(){return leafShot},get leapAt(){return leapAt},get lit(){return lit},get markUp(){return markUp},get marked(){return marked},get mats(){return mats},get mend(){return mend},get mesh(){return mesh},get mgAim(){return mgAim},get mgBlast(){return mgBlast},get mgCart(){return mgCart},get mgFlick(){return mgFlick},get mgLand(){return mgLand},get mgLoose(){return mgLoose},get mgPull(){return mgPull},get mgRest(){return mgRest},get mgReturn(){return mgReturn},get mgRound(){return mgRound},get mgSpot(){return mgSpot},get mgSwing(){return mgSwing},get mgWave(){return mgWave},get mouth(){return mouth},get n(){return n},get near(){return near},get needFoe(){return needFoe},get nextStep(){return nextStep},get openEye(){return openEye},get overdraw(){return overdraw},get owes(){return owes},get oxAi(){return oxAi},get phrase(){return phrase},get plantLeaf(){return plantLeaf},get prBell(){return prBell},get prFall(){return prFall},get prRoad(){return prRoad},get prop(){return prop},get props(){return props},get reach(){return reach},get reading(){return reading},get real(){return real},get see(){return see},get settle(){return settle},get sfx(){return sfx},get sheer(){return sheer},get snuff(){return snuff},get solid(){return solid},get struckOut(){return struckOut},get sureFor(){return sureFor},get tighten(){return tighten},get tiny(){return tiny},get veil(){return veil},get wearCirclet(){return wearCirclet},get windup(){return windup},get wlBlock(){return wlBlock},get wlBrush(){return wlBrush},get wlDrop(){return wlDrop},get wlHit(){return wlHit},get wlOx(){return wlOx},get wlSoft(){return wlSoft},get write(){return write}};
})();
