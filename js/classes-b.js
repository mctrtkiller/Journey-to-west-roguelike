/* The Eighty-First Trial: ranged heroes. Princess Iron Fan (mage), Tang Sanzang (priest), Erlang Shen with his hound (hunter), Judge Cui with Ox-Head (warlock). */
"use strict";
(function(){
const C=NB.combat,T=THREE,SCH=NB.SCHOOLS,PI=Math.PI,TAU=NB.TAU,N=NB.n;

/* ---- shared helpers ---- */
const sfx=(n,x,o)=>{try{NB.audio.sfx(n,Object.assign({x:x||0},o))}catch(e){NB.fail(e,"sfx "+n)}};
/* effects must never break an ability */
const fx={};["slash","burst","ring","explode","beam","column","heal","aura","trail","ground","spawn"].forEach(k=>fx[k]=(...a)=>{try{return NB.fx[k](...a)||{}}catch(e){NB.fail(e,"fx "+k);return{}}});
const lit=(x,z,s,p=24,d=.22,r=8,y=1.4)=>NB.render.light(x,y,z,SCH[s].c,p,d,r);
const area=h=>h.mods.area||1;
/* the foe meant by the cursor: under it, or the closest one to it, within range of the hero */
const near=(h,aim,range=14,pad=3.5)=>{const ok=e=>e&&e.alive&&NB.dist(h,e)-e.r<=range;if(ok(aim.target))return aim.target;const t=C.nearest("hero",aim.x,aim.z,pad);return ok(t)?t:null};
const needFoe=(range,extra)=>(h,ab)=>{if(extra){const r=extra(h,ab);if(r!==true)return r}return near(h,C.aim(h),range)?true:"No foe near the cursor"};
const mouth=(h,a,d=.7)=>({x:h.x+Math.sin(a)*d,z:h.z+Math.cos(a)*d});
const reach=(x,z,a,len)=>{let d=.6;const s=Math.sin(a),c=Math.cos(a);for(;d<len;d+=.4)if(C.blocked(x+s*d,z+c*d,.05))break;return Math.min(d,len)};
const back=p=>({x:p.x-Math.sin(p.ang),z:p.z-Math.cos(p.ang)});
/* glow around the hero while a cast bar runs; ended by castEnd or interrupt. Never needed by the skill itself: a skill that is Struck True skips it */
const windup=school=>(h,aim,ab)=>{dropGlow(h);h.vars.glow=fx.aura(h,{school,dur:(ab.cast||1)+.1,r:.9})};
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
/* PRINCESS IRON FAN. Jade leaves that stay in the wound, heat to spend, and three waves of one fan. */
/* ================================================================== */
const MAXLEAF=5,HOT=70;
NB.defStatus("mage_leaf",{name:"Leaf-Cut",glyph:"leaf",school:"glass",dur:8,maxStacks:MAXLEAF});
NB.defStatus("mage_cup",{name:"Under the Teacup",glyph:"bowl",school:"glass",dur:1.8,stun:true,onExpire:(e,s)=>breakCup(s.src||NB.hero,e,s.ab,s.sure)});
/* 1 after the first wave, 2 after the second: the next wave is one higher */
NB.defStatus("mage_wave",{name:"Waves of the Fan",glyph:"fan",school:"gale",dur:9,maxStacks:2,harmful:false});
NB.defStatus("mage_cloud",{name:"Gathering Clouds",glyph:"cloud",school:"rime",dur:9,maxStacks:5,harmful:false,every:1,onTick:(e,s)=>{if(s.stacks<5){s.stacks++;sfx("rain",e.x,{vol:.18+.05*s.stacks,pitch:.7+s.stacks*.06})}}});
const LEAFDART=()=>{const g=new T.Group();g.add(inked("leafDart",()=>[[blade(.95,.2,{torn:.22,n:8,fold:.3}),"#46b784",{p:[0,-.45,0],glow:.35,grad:.15}],[new T.CylinderGeometry(.018,.026,.95,5),"#e4f7cf",{p:[0,.02,.03],glow:.9,grad:0}]],.018));return g};
/* a sprouting fan of plantain leaves, as tall as she is */
const GROVE=()=>{
  const g=new T.Group(),head=new T.Group();
  g.add(inked("groveFoot",()=>[[new T.SphereGeometry(.5,10,6),"#6e5138",{s:[1,.34,1],p:[0,.05,0]}],...[0,1,2,3,4].map(i=>[new T.IcosahedronGeometry(.13,0),i%2?"#8fa39a":"#b8c2ae",{p:[Math.sin(i*1.3)*.5,.08,Math.cos(i*1.3)*.5],r:[i,i,0]}]),[new T.CylinderGeometry(.09,.15,.7,8),"#7fae62",{p:[0,.42,0]}]]));
  head.add(inked("groveLeaves",()=>{const l=[];for(const[a,L,W,c]of[[0,2.15,.5,"#4dbb86"],[.62,1.85,.42,"#359a6d"],[-.62,1.85,.42,"#359a6d"],[1.16,1.35,.32,"#2b7f5e"],[-1.16,1.35,.32,"#2b7f5e"]]){l.push([blade(L,W,{torn:.16,bend:.16,fold:.16}),c,{p:[Math.sin(-a)*.1,.62,-Math.abs(a)*.07],r:[0,0,a],glow:.22,grad:.35}]);l.push([new T.CylinderGeometry(.014,.034,L*.86,5),"#e6f6c6",{p:[Math.sin(-a)*(L*.43+.1),.62+Math.cos(a)*L*.43,.035-Math.abs(a)*.07-L*.045],r:[-.09,0,a],glow:.9,grad:0}])}return l},.026));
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
const waves=h=>{const s=C.has(h,"mage_wave");return s?s.stacks:0};
const leafCut=(h,t,n=1)=>{const o=C.has(t,"mage_leaf"),b=o?o.stacks:0,s=C.status(t,"mage_leaf",{src:h,stacks:n});if(s&&b<MAXLEAF&&s.stacks>=MAXLEAF){sfx("leaf",t.x,{vol:.8,pitch:1.5});fx.ring(t.x,t.z,t.r+.7,{school:"glass",dur:.35})}};
/* tear the leaves out: the count feeds the blow, and she plaits the pieces into a shield */
const takeLeaves=(h,t)=>{const s=C.has(t,"mage_leaf"),n=s?s.stacks:0;if(n){C.cleanse(t,"mage_leaf");C.shield(h,4*n,60);fx.burst(t.x,1.3,t.z,{school:"verdant",n:4+n*2,speed:5,size:.16,up:4})}return n};
const cold=t=>C.has(t,"chill")||C.has(t,"freeze");
function leafShot(h,x,z,ang,ab,big,k=1,o={}){
  const hot=h.res>=HOT,p=C.shoot(Object.assign({src:h,x,z,ang,speed:big?24:21,r:big?.5:.3,school:hot?"ember":"glass",visual:"shard",dmg:(hot?(big?45:28):big?37:22)*k,pierce:big?1:0,ability:ab,knock:big?5:1.5,plant:"leaf",big,k,
    onHit(t,p){leafCut(h,t,(big?2:1)*(cold(t)?2:1));if(hot)C.status(t,"burn",{src:h,maxStacks:2});fx.burst(p.x,1.1,p.z,{school:p.school,n:big?14:6,speed:big?7:4,size:big?.18:.12});
      if(big){fx.ring(t.x,t.z,1.3,{school:p.school,dur:.28});fx.slash(t.x,t.z,p.ang,{school:p.school,len:1.5,arc:2.2,heavy:true});lit(t.x,t.z,p.school,22);NB.hitstop(.045);NB.render.shake(.16)}}},o));
  const m=LEAFDART();m.rotation.order="YXZ";m.scale.setScalar(big?1.7:o.plantBy?.75:1);return carry(p,m,(q,t)=>{q.rotation.set(PI/2,p.ang,0);q.children[0].rotation.y=t*(big?15:20)});
}
/* a shot crosses a planted leaf: jade leaves split in three, the waves are gathered and focused */
function bend(h,p,L){
  p.plantBy=L;L.pulse=1;fx.burst(p.x,1.5,p.z,{school:"verdant",n:8,speed:5,size:.14});sfx("leaf",p.x,{vol:.5,pitch:1.3});
  if(p.plant==="leaf"){for(const s of[-1,1])leafShot(h,p.x,p.z,p.ang+s*.32,p.ability,false,p.k*.6,{plantBy:L,homing:3.5,range:11})}
  else{p.focus=1.5;p.r*=1.4;p.speed*=1.2;fx.ring(L.x,L.z,1.6,{school:p.school,dur:.3});lit(p.x,p.z,p.school,30,.25)}
}
function plantLeaf(h,x,z){
  const q=C.free(x,z,.5),v=h.vars,obj=GROVE();obj.position.set(q.x,0,q.z);
  while(v.grove.length>=3)dropProp(v.grove[0]);
  const L=prop(obj,{x:q.x,z:q.z,r:1.3,dur:12,pulse:1,update(p,dt){
      const head=obj.userData.head,a=NB.ang(p,h);p.pulse=Math.max(0,p.pulse-dt*3.5);
      obj.scale.set(1,ease(p.t*3.6)*(p.dur-p.t<.3?Math.max(.05,(p.dur-p.t)*3.3):1),1);head.rotation.y=p.t<dt*2?a:NB.turn(head.rotation.y,a,6*dt);head.rotation.x=Math.sin(p.t*1.7)*.05-p.pulse*.25;head.rotation.z=Math.sin(p.t*1.1)*.04;head.scale.setScalar(1+p.pulse*.18);
    },end(p){const i=v.grove.indexOf(p);if(i>=0)v.grove.splice(i,1);fx.burst(p.x,1.2,p.z,{school:"verdant",n:12,speed:4,size:.16})}});
  v.grove.push(L);fx.ring(q.x,q.z,1.4,{school:"verdant",dur:.4});fx.burst(q.x,.3,q.z,{school:"verdant",n:10,speed:4,size:.15,up:5});lit(q.x,q.z,"verdant",18,.3);return L;
}
function breakCup(h,t,ab,sure){
  if(!h)return;const R=2.7*area(h),x=t.x,z=t.z,n=takeLeaves(h,t);
  fx.explode(x,z,R,{school:"glass"});fx.burst(x,1.2,z,{school:"glass",n:26,speed:9,size:.18,up:3});lit(x,z,"glass",36,.25);sfx("glassBreak",x);sfx("splash",x,{vol:.7});NB.render.shake(.3);NB.hitstop(.05);
  for(const e of C.circle("hero",x,z,R)){C.damage(h,e,e===t?58+10*n:40,{school:"glass",ability:ab,knock:4,from:{x,z},forceCrit:sure});leafCut(h,e,e===t?3:1)}
}
/* foes' shots that meet the first wave go out like sparks */
const douse=(q,s)=>{q.snuffed=true;q.dmg=0;q.range=0;q.onHit=q.onEnd=null;fx.burst(q.x,1.1,q.z,{school:s,n:8,speed:4,size:.14});sfx(s==="rime"?"splash":"leaf",q.x,{vol:.5,pitch:1.4})};
const snuff=p=>{for(const q of C.shots)if(q.team==="foe"&&!q.snuffed&&Math.hypot(q.x-p.x,q.z-p.z)<p.r+1)douse(q,"rime")};
const WAVES=[
  /* the first wave puts fires out */
  function(h,aim,ab){
    const m=mouth(h,aim.ang);C.status(h,"mage_wave",{src:h});sfx("fan",h.x);sfx("frost",h.x,{vol:.7});fx.slash(h.x,h.z,aim.ang,{school:"rime",len:2.8,arc:2.4,heavy:true});lit(m.x,m.z,"rime",24);
    C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:18,r:.95*area(h),range:13,pierce:99,school:"rime",visual:"wave",ability:ab,plant:"wave",focus:1,onTick:snuff,onHit(t,p){
      const n=takeLeaves(h,t),burning=C.has(t,"burn"),x=t.x,z=t.z,k=p.focus;
      C.damage(h,t,(54+11*n)*k,{school:"rime",ability:ab,knock:4,kind:"shot",from:back(p)});C.status(t,"chill",{src:h,dur:3});
      fx.burst(x,1.1,z,{school:"rime",n:12+n*3,speed:7,size:.17});lit(x,z,"rime",24+n*4);if(n)sfx("glassBreak",x,{vol:.35+n*.08,pitch:1.3});
      if(burning){C.cleanse(t,"burn");C.status(t,"freeze",{src:h,dur:1.1});const R=2.4*area(h);fx.explode(x,z,R,{school:"rime"});sfx("splash",x);for(const e of C.circle("hero",x,z,R))C.damage(h,e,16*k,{school:"rime",ability:ab,kind:"echo",knock:2,from:{x,z}})}
    }});
  },
  /* the second brings the wind, and blows the first clouds together */
  function(h,aim,ab){
    const m=mouth(h,aim.ang);C.status(h,"mage_wave",{src:h});C.status(h,"mage_cloud",{src:h});sfx("fan",h.x,{pitch:.85});sfx("gust",h.x);fx.slash(h.x,h.z,aim.ang,{school:"gale",len:3.6,arc:2.6,heavy:true,dir:-1});NB.render.shake(.2);lit(m.x,m.z,"gale",26);
    C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:22,r:1.35*area(h),range:14,pierce:99,school:"gale",visual:"wave",ability:ab,plant:"wave",focus:1,onHit(t,p){
      C.damage(h,t,54*p.focus,{school:"gale",ability:ab,knock:14,kind:"shot",from:back(p)});if(t.alive)leafCut(h,t,2);fx.burst(t.x,1.1,t.z,{school:"gale",n:12,speed:8,size:.2});fx.ring(t.x,t.z,1.3,{school:"gale",dur:.25});
    }});
  },
  /* the third pours the sky out. It is worth waiting for */
  function(h,aim,ab){
    const c=C.has(h,"mage_cloud"),k=1+.12*(c?c.stacks:0),q=aim.clamp(11),R=4.2*area(h),sure=sureFor(h,ab,.9),obj=RAINCLOUD();C.cleanse(h,"mage_wave");C.cleanse(h,"mage_cloud");
    sfx("fanBig",h.x);sfx("rain",q.x);fx.slash(h.x,h.z,aim.ang,{school:"rime",len:3.4,arc:3,heavy:true});fx.ring(q.x,q.z,R,{school:"rime",dur:.4});
    obj.position.set(q.x,4.5,q.z);prop(obj,{dur:4.5,update(p,dt){const g=ease(p.t*4)*Math.min(1,(p.dur-p.t)*3),u=obj.userData;u.c.scale.set(R*.52*g,1.5*g+.01,R*.52*g);u.r.scale.set(R,1,R);u.r.position.y=-((p.t*7)%1.4)+.7;u.r.visible=p.t>.2&&p.dur-p.t>.3;u.c.position.y=Math.sin(p.t*2)*.08}});
    C.after(.36,()=>{
      for(const e of C.circle("hero",q.x,q.z,R)){const n=takeLeaves(h,e);C.damage(h,e,(90+15*n)*k,{school:"rime",ability:ab,knock:2,from:q,forceCrit:sure});C.status(e,"chill",{src:h,dur:3});if(C.has(e,"burn")){C.cleanse(e,"burn");C.status(e,"freeze",{src:h,dur:1.1})}}
      fx.explode(q.x,q.z,R*.62,{school:"rime",dur:.6});fx.ring(q.x,q.z,R,{school:"spirit",dur:.5});fx.ground(q.x,q.z,R,{school:"rime",dur:4.5});for(let i=0;i<6;i++){const a=i*TAU/6;fx.burst(q.x+Math.sin(a)*R*.62,.4,q.z+Math.cos(a)*R*.62,{school:"rime",n:9,speed:6,size:.18,up:6})}
      lit(q.x,q.z,"rime",26,.35,12,3);sfx("splash",q.x,{vol:1.2,pitch:.75});NB.hitstop(.08);NB.render.shake(.5);
      for(const L of h.vars.grove)if(Math.hypot(L.x-q.x,L.z-q.z)<R+1){L.t=.4;L.pulse=1;fx.ring(L.x,L.z,1.6,{school:"verdant",dur:.4})}
      C.zone({src:h,x:q.x,z:q.z,r:R,dur:4,every:.5,school:"rime",visual:"field",delay:.3,onTick(l){for(const e of l)C.damage(h,e,8,{school:"rime",ability:ab,kind:"dot"});if(h.alive)C.heal(h,h,4,{ability:ab,quiet:true})},onEnd(){if(h.alive)fx.heal(h)}});if(h.alive)fx.heal(h);
    });
  }];
/* the way out: hurt under half health, the fan beats once on its own and sends them eighty-four thousand li, or as far as the wall */
NB.on("damage",e=>{
  const h=NB.hero;if(!h||h.cls!=="mage"||e.tgt!==h||!h.alive||h.hp<=0||!(e.dealt>0)||h.hp>h.maxHp*.5||h.vars.rest>0)return;h.vars.rest=14;
  C.after(.05,()=>{
    if(!h.alive)return;const x=h.x,z=h.z,R=5*area(h);C.shield(h,50);h.dashCd=0;h.dashN=0;
    for(const f of C.circle("hero",x,z,R)){C.damage(h,f,14,{school:"gale",kind:"echo",knock:17,from:{x,z}});C.status(f,"chill",{src:h,dur:2.5})}
    for(const q of C.shots)if(q.team==="foe"&&!q.snuffed&&Math.hypot(q.x-x,q.z-z)<R+1)douse(q,"gale");
    fx.ring(x,z,R,{school:"gale",dur:.45});fx.ring(x,z,R*.6,{school:"verdant",dur:.35});for(let i=0;i<4;i++)fx.slash(x,z,i*TAU/4+.4,{school:"gale",len:R*.8,arc:1.7,heavy:true});fx.burst(x,.8,z,{school:"verdant",n:18,speed:9,size:.18,up:4});
    lit(x,z,"gale",18,.3,10,2.4);sfx("fanBig",x,{pitch:1.15});sfx("gust",x,{vol:.9});h.model.play("attack3",{dur:.6});
  });
});
NB.classes.mage={id:"mage",name:"Mage",trade:"Fan of Plantain Cave",heroName:"Princess Iron Fan",title:"Mistress of Plantain Cave",role:"Ranged, set-up and burst",difficulty:2,color:"#45b88c",hp:246,speed:6.2,
  blurb:"The whole country pays her to blow its fires out. She lent her fan to a monkey once and has not been in a good mood since. One wave, two waves: be somewhere else for the third.",
  resource:{name:"Heat",color:"#ff9a5c",max:100,start:40,regen:0,desc:"Leaves and the False Fan raise Heat, waves and tea spend it. At 70 or more her leaves burn. Left alone for 2 s it settles at 30."},
  dash:{name:"Eighty-Four Thousand Li",desc:`One flick of the fan and she is elsewhere. Foes within 2.6 are blown away for ${N(8)}, and embers burn where she stood: ${N(5)} every 0.4 s for 2 s.`,dist:4.9,time:.2,cd:1.1,onDash(h){
    const x=h.x,z=h.z,R=2.6*area(h);sfx("fan",x,{pitch:1.2});fx.trail(h,{school:"gale",dur:.3});fx.ring(x,z,R,{school:"gale",dur:.32});
    for(const e of C.circle("hero",x,z,R))C.damage(h,e,8,{school:"gale",kind:"echo",knock:10,from:{x,z}});
    C.zone({src:h,x,z,r:1.4*area(h),dur:2,every:.4,school:"ember",visual:"fire",delay:.1,onTick(l){for(const e of l)C.damage(h,e,5,{school:"ember",kind:"dot"})}});
  }},
  passive:{name:"Jade Edges",icon:{glyph:"leaf",school:"glass"},desc:`Every jade leaf that hits stays in the foe as a Leaf-Cut for 8 s, up to 5, and twice as many in a Chilled or Frozen one. The first and third waves, the teacup and Forty-Nine Waves tear the leaves out for extra damage. Each leaf torn out gives her a ${N(4)} point shield, up to ${N(60)}. When a hit leaves her under half health the fan answers by itself: foes within 5 are hurled away and slowed, their shots go out, and she gains a ${N(50)} point shield. Once every 14 s.`},
  init(h){const v=h.vars;v.grove=[];v.rest=0;v.idle=0;v.hotFx=v.skyFx=null;Object.defineProperty(h.abs[1],"name",{get:()=>["The First Wave","The Second Wave","The Third Wave"][waves(h)],configurable:true})},
  update(h,dt){
    phrase(h);const v=h.vars;v.idle+=dt;v.rest-=dt;if(v.idle>2)h.res+=NB.clamp(30-h.res,-9*dt,9*dt);
    const hot=h.res>=HOT;if(hot&&!v.hotFx)v.hotFx=fx.aura(h,{school:"ember",dur:999,r:.8});else if(!hot&&v.hotFx){v.hotFx.end&&v.hotFx.end();v.hotFx=null}
    const sky=waves(h)===2;if(sky&&!v.skyFx)v.skyFx=fx.aura(h,{school:"rime",dur:999,r:1.15});else if(!sky&&v.skyFx){v.skyFx.end&&v.skyFx.end();v.skyFx=null}
    if(v.grove.length)for(let i=C.shots.length-1;i>=0;i--){const p=C.shots[i];if(p.team==="foe"&&!p.snuffed)for(const L of v.grove)if(Math.hypot(p.x-L.x,p.z-L.z)<L.r){L.pulse=1;douse(p,"verdant");break}if(!p.plant||p.plantBy||p.src!==h)continue;for(const L of v.grove)if(Math.hypot(p.x-L.x,p.z-L.z)<L.r+p.r*.4){bend(h,p,L);break}}
  },
  abilities:[
   basic({id:"mage_leaf",name:"Apricot Leaf",icon:{glyph:"leaf",school:"glass"},school:"glass",range:13,gain:6,
    desc:`She keeps the fan under her tongue, small as an apricot leaf, and flicks jade off its edge: ${N(22)} damage and a Leaf-Cut. Every third is a full stroke: ${N(37)}, 2 Leaf-Cuts and it passes through one foe. Gains 6 Heat. At 70 Heat the leaves burn: ${N(28)} and ${N(45)}, and Burning.`,
    use(h,aim,ab){h.vars.idle=0;const big=ab.step===2,m=mouth(h,aim.ang),s=h.res>=HOT?"ember":"glass";leafShot(h,m.x,m.z,aim.ang,ab,big,1,flight(h,ab,aim));sfx("leaf",h.x,{vol:big?1.1:.8,pitch:big?.75:1+NB.rand(-.06,.06)});
      fx.slash(h.x,h.z,aim.ang,{school:s,len:big?2.6:1.7,arc:big?2.3:1.5,dir:ab.step===1?-1:1,heavy:big});if(big){sfx("fan",h.x,{vol:.7,pitch:1.15});lit(m.x,m.z,s,14);NB.render.shake(.07)}}}),
   {id:"mage_waves",name:"Three Waves of the Fan",icon:{glyph:"fan",school:"gale"},school:"gale",range:13,cost:22,cd:2,cast:.75,castMove:.45,lock:.35,anim:"release",onStart:windup("gale"),
    desc:`Each use is the next wave; the count is lost after 9 s. First: puts out fires and foes' shots, ${N(54)} Water damage, ${N(11)} more per Leaf-Cut, Chilled. A Burning foe bursts in steam and is Frozen. Second: ${N(54)} Wind damage, hurls foes back, 2 Leaf-Cuts. Then clouds gather, one each second. Third: rain within 4.2 for ${N(90)}, ${N(15)} more per Leaf-Cut and 12% more per cloud, up to 5, then 4 s of rain: ${N(8)} every 0.5 s to foes, and it mends her ${N(36)}.`,
    use(h,aim,ab){h.vars.idle=0;WAVES[waves(h)](h,aim,ab)}},
   {id:"mage_grove",name:"Plantain Grove",icon:{glyph:"leaf",school:"verdant"},school:"verdant",range:6,charges:2,cd:7,lock:.22,move:.6,anim:"throw",
    desc:"Plants a stand of plantain up to 6 away for 12 s, 3 at most. Jade leaves shot through it split in three, the side leaves seek foes for 60%. The first two waves and the False Fan are focused: 50% more damage. The broad leaves catch foes' shots. Rain from the third wave makes it grow for another 12 s. 2 charges.",
    use(h,aim){const p=aim.clamp(6);plantLeaf(h,p.x,p.z);sfx("leaf",p.x,{pitch:.6});sfx("root",p.x,{vol:.5})}},
   {id:"mage_cup",name:"A Bug in the Tea",icon:{glyph:"bowl",school:"glass"},school:"glass",range:12,cost:18,cd:9,lock:.35,wind:.12,anim:"throw",interrupt:true,usable:needFoe(12),
    desc:`The monkey came in with the tea once. Never again: a giant cup drops over a foe, interrupts it and holds it for 1.8 s. Then it breaks for ${N(58)} damage, ${N(10)} more per Leaf-Cut, and ${N(40)} to others within 2.7. Leaves 3 Leaf-Cuts on the foe, 1 on others. Breaks at once on bosses.`,
    use(h,aim,ab){
      const t=near(h,aim,14,5),sure=sureFor(h,ab,2.2);h.vars.idle=0;if(!t){ab.cdT=Math.min(ab.cdT,.5);if(!sure)C.gain(18);return}
      C.interrupt(t);const s=C.status(t,"mage_cup",{src:h}),obj=TEACUP(),k=Math.max(1,t.r/.55);if(s){s.ab=ab;s.sure=sure}
      sfx("glassShot",t.x,{pitch:.5});fx.ring(t.x,t.z,1.5*k,{school:"glass",dur:.35});lit(t.x,t.z,"glass",26);NB.render.shake(.14);
      prop(obj,{dur:s?2.2:.3,update(p){const f=NB.clamp(p.t*8,0,1);obj.position.set(t.x,(1-f*f)*3.4,t.z);obj.rotation.set(0,0,f<1?.35*(1-f):Math.sin(p.t*31)*.035*Math.max(0,1-(p.t%.6)*3));obj.scale.set(k,k*(f<1?1.1:1),k);if(s&&!C.has(t,"mage_cup"))return false}});
      if(!s)C.after(.28,()=>breakCup(h,t,ab,sure));
    }},
   {id:"mage_false",name:"The False Fan",icon:{glyph:"flame",school:"ember"},school:"ember",range:12,cd:11,channel:{dur:2.4,tick:.2,move:.35},anim:"channel",
    desc:`The fan she gave the monkey, which only feeds a fire. Channels 2.4 s: each wave the line of flame 12 long burns higher, from ${N(6)} up to ${N(18)} damage every 0.2 s, and at last sets foes Burning. Gains 30 Heat. Through a plantain grove it is focused and forks to 2 more foes for 60%.`,
    use(h){sfx("fanBig",h.x,{vol:.8});sfx("ignite",h.x)},
    tick(h,aim,ab,n){
      h.vars.idle=0;C.gain(2.5);const g=Math.min(1,n/11),len=reach(h.x,h.z,aim.ang,12),s=Math.sin(aim.ang),c=Math.cos(aim.ang),m=mouth(h,aim.ang,.9);let L=null,la=len;
      for(const q of h.vars.grove){const dx=q.x-h.x,dz=q.z-h.z,a=dx*s+dz*c;if(a>.4&&a<la&&Math.abs(dx*c-dz*s)<q.r){L=q;la=a}}
      const ex=h.x+s*len,ez=h.z+c*len,k=L?1.5:1,d=(6+n*1.1)*k;
      if(L){L.pulse=Math.max(L.pulse,.5);const lx=h.x+s*la,lz=h.z+c*la;fx.beam(m.x,1.25,m.z,lx,1.5,lz,{school:"ember",w:.12+.2*g,dur:.24});fx.beam(lx,1.5,lz,ex,1,ez,{school:"ember",w:.3+.4*g,dur:.24})}
      else fx.beam(m.x,1.25,m.z,ex,1,ez,{school:"ember",w:.16+.42*g,dur:.24});
      for(let i=1;i<4;i++){const q=len*(i-NB.rand(.7))/3.2;fx.burst(h.x+s*q,.5,h.z+c*q,{school:"ember",n:3+Math.round(5*g),speed:2.5+3*g,size:.14+.14*g,up:3+4*g})}
      if(n%3===0){fx.slash(h.x,h.z,aim.ang,{school:"ember",len:2+g*1.4,arc:2.2,dir:n%2?1:-1});sfx("fan",h.x,{vol:.6,pitch:.9+g*.3});sfx("fire",h.x,{vol:.4+.5*g})}
      const hits=C.line("hero",h.x,h.z,aim.ang,len,.9+.7*g);
      for(const e of hits){C.damage(h,e,d,{school:"ember",ability:ab});if(n>=8)C.status(e,"burn",{src:h,maxStacks:2});fx.burst(e.x,1.1,e.z,{school:"ember",n:4,speed:4,size:.12})}
      if(L){const o=[];for(let i=0;i<2;i++){const e=C.nearest("hero",L.x,L.z,7,hits.concat(o));if(!e)break;o.push(e);fx.beam(L.x,1.5,L.z,e.x,1.1,e.z,{school:"ember",w:.12,dur:.24});C.damage(h,e,d*.6,{school:"ember",ability:ab})}}
      if(hits.length){lit(hits[0].x,hits[0].z,"ember",12+14*g,.24,7);}
    },
    onEnd(h){sfx("gust",h.x,{vol:.5})}},
   {id:"mage_fortynine",name:"Forty-Nine Waves",icon:{glyph:"spiral",school:"gale"},school:"gale",range:10,ult:true,cast:.9,castMove:.35,anim:"release",onStart:windup("gale"),
    desc:`Forty-nine waves put a fire out for good. A ${N(50)} point shield, and a fan the size of a roof beats over the cursor, radius 5.6: seven gusts of ${N(24)} that draw foes in, then the last stroke for ${N(200)}, ${N(15)} more per Leaf-Cut, and Frozen for 1.5 s.`,
    use(h,aim,ab){
      h.vars.idle=0;const q=aim.clamp(10),R=5.6*area(h),obj=GREATFAN();C.shield(h,50);obj.rotation.order="YXZ";sfx("fanBig",q.x);fx.ring(q.x,q.z,R,{school:"gale",dur:1});lit(q.x,q.z,"gale",18,1,12,4);
      /* the fan comes in from the side, square to her line of sight, so it beats across the field and not across her */
      let ux=q.x-h.x,uz=q.z-h.z;const ul=Math.hypot(ux,uz);if(ul<.5){ux=0;uz=-1}else{ux/=ul;uz/=ul}let lx=-uz,lz=ux;if(Math.abs(lz)>.5?lz>0:lx<0){lx=-lx;lz=-lz}const yaw=Math.atan2(-lx,-lz),near=NB.clamp(ul-2.4,0,2.3),fx0=q.x-ux*near,fz0=q.z-uz*near;
      const beatT=.3,last=7*beatT+.28;prop(obj,{dur:last+.4,update(p){
        const w=p.t/beatT,side=Math.floor(w)%2?1:-1,f=w%1,sw=p.t<last-.3?side*(1-2*f*f*(3-2*f)):0,up=p.t>last-.3?NB.clamp((p.t-last+.3)/.3,0,1):0,s=R*.36*ease(p.t*4)*Math.min(1,Math.max(.02,(p.dur-p.t)*3.5));
        obj.scale.setScalar(s);obj.position.set(fx0-lx*R*.92,1.5+Math.sin(up*PI)*2.2-up*1,fz0-lz*R*.92);obj.rotation.set(-1.42+Math.sin(up*PI)*.75-up*.12,yaw-sw*.5,sw*.5);const hx=h.x-fx0,hz=h.z-fz0,al=hx*lx+hz*lz;veil(obj,al>-R*1.2&&al<R*.65&&Math.abs(hx*lz-hz*lx)<R*.36)}});
      for(let i=0;i<7;i++)C.after(.12+i*beatT,()=>{
        for(const e of C.circle("hero",q.x,q.z,R)){const d=Math.hypot(e.x-q.x,e.z-q.z);C.damage(h,e,24,{school:i%2?"gale":"rime",ability:ab,kind:"shot"});C.status(e,"chill",{src:h,dur:1});if(e.alive&&!e.boss){const a=NB.ang(e,q),v=Math.min(6,d*2.4)/Math.max(1,e.mass*.7);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v}}
        fx.slash(q.x,q.z,i%2?.6:-2.4,{school:i%2?"gale":"rime",len:R*.95,arc:3.3,dir:i%2?1:-1,heavy:true});sfx("fan",q.x,{pitch:.8+i*.06});sfx("gust",q.x,{vol:.4+.06*i,pitch:.9+i*.05});});
      C.after(last,()=>{
        for(const e of C.circle("hero",q.x,q.z,R)){const n=takeLeaves(h,e);C.damage(h,e,200+15*n,{school:"rime",ability:ab,knock:7,from:q});C.status(e,"freeze",{src:h,dur:1.5})}
        fx.explode(q.x,q.z,R*.6,{school:"gale",dur:.6});fx.explode(q.x,q.z,R*.4,{school:"rime",dur:.7});fx.ring(q.x,q.z,R,{school:"rime",dur:.5});fx.ground(q.x,q.z,R,{school:"rime",dur:5});for(let i=0;i<7;i++){const a=i*TAU/7;fx.burst(q.x+Math.sin(a)*R*.5,.6,q.z+Math.cos(a)*R*.5,{school:i%2?"rime":"gale",n:14,speed:9,size:.2,up:6})}
        lit(q.x,q.z,"rime",26,.35,13,3);sfx("fanBig",q.x,{pitch:.7,vol:1.3});sfx("slam",q.x,{vol:.9});NB.hitstop(.12);NB.render.shake(.85);
      });
    }}
  ]};
FRESH.mage=h=>{const v=h.vars;v.grove.length=0;v.hotFx=v.skyFx=null};

/* ================================================================== */
/* TANG SANZANG, the pilgrim. Verses that stick to demons, mercy that burns them, and one short chant for tight gold. */
/* ================================================================== */
NB.defStatus("priest_mark",{name:"Sutra-Marked",glyph:"sutra",school:"radiant",dur:8});
NB.defStatus("priest_circlet",{name:"Tight Circlet",glyph:"crown",school:"radiant",dur:6});
/* an open lotus, radius about 1, petals in three rings */
const LOTUS=()=>{
  const g=new T.Group(),rings=[];
  g.add(g.userData.heart=inked("lotusHeart",()=>[[lathe([[0,.16],[.3,.2],[.34,.34],[.28,.42],[0,.42]],14),"#b89c44",{glow:.18}],...[0,1,2,3,4,5,6].map(i=>[new T.SphereGeometry(.045,6,5),"#8fae4a",{p:[i?Math.sin(i*TAU/6)*.19:0,.43,i?Math.cos(i*TAU/6)*.19:0],glow:.4}]),[new T.CylinderGeometry(.74,.8,.05,9),"#2a5f52",{p:[0,.03,0]}],...[0,1,2,3,4,5,6,7,8].map(i=>[new T.BoxGeometry(.02,.02,.6),"#5f9a78",{p:[Math.sin(i*TAU/9)*.42,.06,Math.cos(i*TAU/9)*.42],r:[0,i*TAU/9,0]}])]));
  [[7,.86,.24,.95,"#cf8fa0","#e3bdbb"],[7,.98,.28,.62,"#c9788f","#dca9ae"],[8,1.08,.3,.24,"#b95e79","#d08f9b"]].forEach(([n,L,W,open,c],k)=>{const r=new T.Group();for(let i=0;i<n;i++){const h=new T.Group(),m=mesh(geo("lotusPetal"+k,()=>[[blade(L,W,{k:.8,bend:-.18,fold:.32,flat:.12,n:8}),c,{glow:.08,grad:-.35}]]),solid());h.rotation.order="YXZ";h.rotation.y=(i+k*.5)*TAU/n;m.position.set(0,.14,.22);m.rotation.x=.25;h.add(m);r.add(h);m.userData.open=open}rings.push(r);NB.outline(r,.018);g.add(r)});
  /* k 0 shut like a bud, 1 open */
  g.userData.open=k=>{for(const r of rings)for(const h of r.children){const m=h.children[0];m.rotation.x=NB.lerp(-.12,PI/2-m.userData.open*.95+.1,k)}};g.userData.open(1);return g;
};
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
const marked=(x,z,r,skip)=>C.foesOf("hero").filter(e=>e!==skip&&C.has(e,"priest_mark")&&Math.hypot(e.x-x,e.z-z)<=r);
/* healing that harms: every Sutra-Marked foe takes 150% of what his abilities mend */
function mend(h,n,ab){
  C.heal(h,h,n,{ability:ab});fx.heal(h);
  for(const e of marked(h.x,h.z,11)){C.damage(h,e,n*1.5*h.mods.heal,{school:"radiant",ability:ab,kind:"echo"});fx.burst(e.x,1.3,e.z,{school:"radiant",n:5,speed:3,size:.12})}
}
/* a foe that raises its hand while it wears the circlet */
const BITE=24;
function tighten(h,t){
  const s=C.has(t,"priest_circlet");if(!s||s.next>NB.time||!t.alive)return;s.next=NB.time+.55;s.squeeze=1;
  C.damage(h,t,BITE,{school:"radiant",ability:s.ab,kind:"echo"});if(!t.boss)t.mvx=t.mvz=0;fx.ring(t.x,t.z,t.r+.9,{school:"radiant",dur:.25});fx.burst(t.x,(t.h||1.8)*.95,t.z,{school:"radiant",n:9,speed:4,size:.13,up:4});sfx("woodfish",t.x,{pitch:1.5});sfx("ringstaff",t.x,{vol:.5,pitch:1.5});
}
function wearCirclet(h,t,ab){
  let s=C.has(t,"priest_circlet");const old=!!s;s=C.status(t,"priest_circlet",{src:h});if(!s)return;s.ab=ab;s.next=old?s.next:NB.time+.3;if(old)return;s.squeeze=0;
  const obj=CIRCLET(),r=Math.max(.42,t.r*.95);prop(obj,{dur:30,update(p,dt){if(!t.alive||t.gone||!C.has(t,"priest_circlet"))return false;s.squeeze=Math.max(0,s.squeeze-dt*3.2);const drop=1-NB.clamp(p.t*6,0,1);obj.position.set(t.x,(t.y||0)+(t.h||1.8)*.93+drop*2,t.z);obj.rotation.set(.12,t.face,0);obj.scale.setScalar(r*(1+drop*1.6-s.squeeze*.34))}});
}
NB.classes.priest={id:"priest",name:"Priest",trade:"Pilgrim",heroName:"Tang Sanzang",title:"Pilgrim to the Western Heaven",role:"Ranged, sustain and shared damage",difficulty:1,color:"#e8a878",hp:240,speed:6,
  blurb:"Demons from here to the Western Heaven agree that a bite of him makes you live forever. None has lived long enough to check. He forgives them all, out loud, which is what does the damage.",
  resource:{name:"Breath",color:"#f2c9a0",max:100,start:60,regen:0,desc:"Returns 5 a second, 10 a second while he stands still. The Morning Lesson gains 3."},
  dash:{name:"The White Horse",desc:"Two strides on the dragon prince who serves as his horse. Foes within 2.2 of where he was are Weakened for 3 s.",dist:4.5,time:.2,cd:1.1,onDash(h){
    sfx("gust",h.x,{vol:.5,pitch:1.3});fx.trail(h,{school:"spirit",dur:.35});fx.ring(h.x,h.z,2.2,{school:"spirit",dur:.4,fill:true});fx.burst(h.x,.5,h.z,{school:"spirit",n:12,speed:4,size:.24});
    for(const e of C.circle("hero",h.x,h.z,2.2*area(h)))C.status(e,"weaken",{src:h,dur:3});
  }},
  passive:{name:"A Kindness That Burns",icon:{glyph:"sutra",school:"radiant"},desc:"Foes he strikes stay Sutra-Marked for 8 s. When one of his abilities mends him, every Sutra-Marked foe within 11 takes 150% of it as Dharma damage, even if he is unhurt."},
  init(){},
  update(h,dt){
    phrase(h);C.gain((h.moving>.6||h.dashT>0?5:10)*dt);
    /* the circlet notices a blow the moment it is raised */
    for(const q of C.teles)if(q.team==="foe"&&!q.seen81){q.seen81=true;if(q.src)tighten(h,q.src)}
    for(const p of C.shots)if(p.team==="foe"&&!p.seen81){p.seen81=true;if(p.src)tighten(h,p.src)}
  },
  abilities:[
   basic({id:"priest_lesson",name:"Morning Lesson",icon:{glyph:"beads",school:"radiant"},school:"radiant",range:12,gain:3,
    desc:`Wooden fish, wooden fish, staff. Each knock sends out a syllable for ${N(21)} Dharma damage that passes through one foe. Every third is a whole verse, wide and slow: ${N(34)} to all in its way. Marks foes. Gains 3 Breath.`,
    use(h,aim,ab){
      const big=ab.step===2,m=mouth(h,aim.ang),f=flight(h,ab,aim);if(big){sfx("ringstaff",h.x);sfx("sutra",h.x,{vol:.7})}else sfx("woodfish",h.x,{pitch:ab.step?1.12:1});
      C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:big?16:18,r:big?1.05:.45,school:"radiant",visual:"wave",dmg:big?34:21,pierce:big?99:1,knock:big?6:1.5,ability:ab,onHit(t){markUp(h,t);fx.burst(t.x,1.1,t.z,{school:"radiant",n:big?12:6,speed:big?6:4,size:big?.17:.12});if(big){fx.ring(t.x,t.z,1.3,{school:"radiant",dur:.28});lit(t.x,t.z,"radiant",22);NB.hitstop(.045);NB.render.shake(.14)}}},f));
      if(big){lit(m.x,m.z,"radiant",16);fx.ring(h.x,h.z,1.4,{school:"radiant",dur:.3});NB.render.shake(.06)}
    }},[.24,.38]),
   {id:"priest_rings",name:"Nine Rings",icon:{glyph:"staff",school:"radiant"},school:"radiant",range:13,cost:20,cd:2,cast:.8,castMove:.4,lock:.35,anim:"release",onStart:windup("radiant"),usable:needFoe(13),
    desc:`The staff comes down and all nine rings answer. A seeking ring: ${N(56)} Dharma damage. Every other Sutra-Marked foe within 12 of it takes 50%. If no other foe is marked, the struck foe takes the 50% as well.`,
    use(h,aim,ab){
      const m=mouth(h,aim.ang),t0=near(h,aim,15,6);sfx("ringstaff",h.x,{pitch:.8,vol:1.2});fx.ring(h.x,h.z,2,{school:"radiant",dur:.35});lit(m.x,m.z,"radiant",24);NB.render.shake(.12);
      const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:18,r:.5,range:24,homing:10,target:t0,school:"radiant",visual:"orb",ability:ab,onHit(t,p){
        const x=t.x,z=t.z,o=marked(x,z,12,t);
        C.damage(h,t,o.length?56:84,{school:"radiant",ability:ab,knock:4,kind:"shot",from:back(p)});markUp(h,t);
        o.forEach((e,i)=>C.after(.05+.04*i,()=>{if(!e.alive)return;fx.beam(x,1.2,z,e.x,1.2,e.z,{school:"radiant",w:.14,dur:.28});C.damage(h,e,28,{school:"radiant",ability:ab,kind:"echo"});markUp(h,e);fx.ring(e.x,e.z,e.r+.6,{school:"radiant",dur:.3});sfx("woodfish",e.x,{vol:.6,pitch:1.2+i*.08})}));
        fx.ring(x,z,2.4,{school:"radiant",dur:.4});fx.burst(x,1.2,z,{school:"radiant",n:18,speed:7,size:.18});fx.column(x,z,{school:"radiant",dur:.3,r:.6});lit(x,z,"radiant",34);sfx("bellSmall",x,{pitch:.62,vol:.9});NB.hitstop(.05+Math.min(.04,o.length*.012));NB.render.shake(.26+o.length*.04);
      }});carry(p,RINGS(),(o,t)=>o.rotation.set(0,p.ang+t*14,t*5));
    }},
   {id:"priest_seat",name:"Lotus Seat",icon:{glyph:"lotus",school:"spirit"},school:"spirit",range:9,cost:25,cd:12,lock:.32,wind:.12,anim:"throw",
    desc:`Sets a lotus down for 7 s, radius 3.2. Foes around it take ${N(8)} Qi damage every 0.5 s, are Weakened and Sutra-Marked. While he sits near it, it mends him ${N(7)} a second.`,
    use(h,aim,ab){
      const q=aim.clamp(9),R=3.2*area(h),obj=LOTUS();obj.position.set(q.x,0,q.z);sfx("lotus",q.x);fx.ring(q.x,q.z,R,{school:"spirit",dur:.5});lit(q.x,q.z,"spirit",26,.35,9);
      const p=prop(obj,{dur:7,update(p){obj.scale.setScalar(1.35*Math.min(1,(p.dur-p.t)*4));obj.userData.open(ease(p.t*2)*Math.min(1,(p.dur-p.t)*2)+Math.sin(p.t*3)*.03);obj.rotation.y=p.t*.25;obj.position.y=Math.sin(p.t*1.8)*.05+.05}});let n=0;
      C.zone({src:h,x:q.x,z:q.z,r:R,dur:7,every:.5,school:"spirit",visual:"light",delay:.15,onTick(l){for(const e of l){C.damage(h,e,8,{school:"spirit",ability:ab,kind:"dot"});C.status(e,"weaken",{src:h,dur:1.2});markUp(h,e)}if(++n%2===0&&h.alive&&Math.hypot(h.x-q.x,h.z-q.z)<R)mend(h,7,ab)},onEnd(){dropProp(p)}});
    }},
   {id:"priest_circlet",name:"The Tight Circlet",icon:{glyph:"crown",school:"radiant"},school:"radiant",range:5,cost:15,cd:10,lock:.32,wind:.08,anim:"spin",interrupt:true,
    desc:`A short chant his eldest pupil dislikes very much. Foes within 5 take ${N(34)} Dharma damage, are interrupted, pushed back and Silenced for 2.5 s, and a golden circlet closes on their heads for 6 s. Each time they raise a hand to strike, it tightens for ${N(BITE)}. Each cast stopped returns 15 Breath.`,
    use(h,aim,ab){
      const R=5*area(h);let stopped=0;fx.ring(h.x,h.z,R,{school:"radiant",dur:.45,fill:true});sfx("sutra",h.x);sfx("ringstaff",h.x,{pitch:.7});lit(h.x,h.z,"radiant",34,.35,11);NB.render.shake(.22);
      for(const e of C.circle("hero",h.x,h.z,R)){if(C.interrupt(e))stopped++;C.status(e,"silence",{src:h,dur:2.5});markUp(h,e);wearCirclet(h,e,ab);C.damage(h,e,34,{school:"radiant",ability:ab,knock:7})}
      if(stopped){C.gain(15*stopped);NB.hitstop(.07);sfx("woodfish",h.x,{pitch:1.7})}
    }},
   {id:"priest_sutra",name:"Heart Sutra",icon:{glyph:"sutra",school:"radiant"},school:"radiant",range:11,cost:30,cd:13,channel:{dur:2.5,tick:.5,move:.5},anim:"chant",keepFace:true,
    desc:`An old man in a tree taught it to him; it helps. Channels 2.5 s, 5 verses: each strikes foes within 4 for ${N(14)}, marks them and mends him ${N(8)}. By his passive every Sutra-Marked foe within 11 then takes ${N(12)}.`,
    use(h){sfx("sutra",h.x);const obj=SCROLL(),c=h.cast;prop(obj,{dur:3.4,update(p){const on=h.cast&&h.cast===c;if(!on)p.out=(p.out||0)+NB.dt*5;const k=ease(p.t*4)*Math.max(.01,1-(p.out||0));if(p.out>=1)return false;obj.position.set(h.x,1.05+Math.sin(p.t*2.4)*.08,h.z);obj.rotation.set(.1,p.t*2.1,0);obj.scale.set(k,Math.min(1,k),k)}})},
    tick(h,aim,ab,n){const R=4*area(h);for(const e of C.circle("hero",h.x,h.z,R)){markUp(h,e);C.damage(h,e,14,{school:"radiant",ability:ab,kind:"spell"})}fx.ring(h.x,h.z,R,{school:"radiant",dur:.5});mend(h,8,ab);lit(h.x,h.z,"radiant",22,.4,9);sfx("woodfish",h.x,{pitch:.85+n*.09});if(n===4)sfx("ringstaff",h.x);}},
   {id:"priest_lotus",name:"Lotus Light of Guanyin",icon:{glyph:"lotus",school:"radiant"},school:"radiant",range:11,ult:true,lock:.45,anim:"release",
    desc:`He calls, and she always comes. A ${N(50)} point shield, and a great bud opens around him while eight petals of light fall, one every 0.4 s: each ${N(26)} Dharma damage within 2, marked foes first, and mends ${N(4)}. Then the flower is open: ${N(120)} within 10, and foes are Stunned for 1.5 s.`,
    use(h,aim,ab){
      C.shield(h,50);sfx("lotus",h.x,{pitch:.7,vol:1.3});fx.column(h.x,h.z,{school:"radiant",dur:.8,r:1.2});fx.aura(h,{school:"radiant",dur:4,r:1.2});NB.render.shake(.3);let turn=0;const END=.25+8*.4+.15;
      const bud=LOTUS();prop(bud,{dur:END+.7,update(p){const o=p.t<END?.3+.25*p.t/END:NB.lerp(.55,1.32,ease((p.t-END)*5));bud.userData.open(o);bud.position.set(h.x,.02,h.z);bud.rotation.y=p.t*.5;bud.userData.heart.scale.y=.3;bud.scale.setScalar((p.t<END?1.75+.35*p.t/END:2.1+1.3*ease((p.t-END)*5))*ease(p.t*3)*Math.min(1,Math.max(.02,(p.dur-p.t)*3.5)))}});
      const fall=(x,z,then)=>{const obj=PETAL(),y0=NB.rand(TAU);let hit=false;prop(obj,{dur:.8,update(p){const f=Math.min(1,p.t/.34);obj.rotation.set(Math.PI*.95+Math.sin(p.t*16)*.12*(1-f),y0+p.t*4*(1-f),0);obj.position.set(x+Math.sin(y0)*(1-f)*1.6,1.5+6.5*(1-f*f),z+Math.cos(y0)*(1-f)*1.6);obj.scale.setScalar(1.25*(p.t>.55?Math.max(.02,(.8-p.t)*4):1));if(f>=1&&!hit){hit=true;then()}}})};
      for(let i=0;i<8;i++)C.after(.25+i*.4,()=>{
        if(!h.alive)return;let l=marked(h.x,h.z,12);if(!l.length)l=C.circle("hero",h.x,h.z,12);const t=l.length?l[turn++%l.length]:null,a=NB.rand(TAU),x=t?t.x:h.x+Math.sin(a)*4,z=t?t.z:h.z+Math.cos(a)*4;
        fall(x,z,()=>{for(const e of C.circle("hero",x,z,2*area(h))){C.damage(h,e,26,{school:"radiant",ability:ab,knock:2,from:{x,z}});markUp(h,e)}if(h.alive)mend(h,4,ab);fx.ring(x,z,2.2,{school:"radiant",dur:.35});fx.burst(x,.8,z,{school:"radiant",n:14,speed:6,size:.16});fx.column(x,z,{school:"radiant",dur:.3,r:.4});lit(x,z,"radiant",15);sfx("bellSmall",x,{pitch:.7+i*.08});sfx("woodfish",x,{pitch:.8+i*.06})});
      });
      C.after(END,()=>{if(!h.alive)return;const x=h.x,z=h.z,R=10*area(h);for(const e of C.circle("hero",x,z,R)){C.damage(h,e,120,{school:"radiant",ability:ab,knock:6});C.status(e,"stun",{src:h,dur:1.5});markUp(h,e)}fx.explode(x,z,R*.34,{school:"radiant",dur:.5});fx.ring(x,z,R,{school:"radiant",dur:.6});fx.ring(x,z,R*.7,{school:"spirit",dur:.5});lit(x,z,"radiant",15,.45,15,3.4);sfx("lotus",x,{vol:1.5});sfx("ringstaff",x,{pitch:.6,vol:1.3});sfx("slam",x,{vol:.8,pitch:1.2});NB.hitstop(.12);NB.render.shake(.85)});
    }}
  ]};
FRESH.priest=()=>{};

/* ================================================================== */
/* ERLANG SHEN and Xiaotian. Distance, a hound that never lets go, and an eye that opens when the shooting is good. */
/* ================================================================== */
const FAR=6.5,EYEFULL=5;
NB.defStatus("hunter_seen",{name:"Seen Through",glyph:"eye",school:"radiant",dur:7});
NB.defStatus("hunter_wade",{name:"Wading",glyph:"wave",school:"rime",dur:.9,mods:{speed:.6}});
NB.defStatus("hunter_eye",{name:"Third Eye Stirring",glyph:"eye",school:"steel",dur:12,maxStacks:EYEFULL,harmful:false});
NB.defStatus("hunter_open",{name:"Third Eye Open",glyph:"eye",school:"radiant",dur:5,harmful:false});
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
  const n=C.nearest("hero",t.x,t.z,7,[t]);if(!n)return;
  fx.burst(t.x,.4,t.z,{school:"rime",n:8,speed:5,size:.12,up:3});
  C.shoot({src:h,x:t.x,z:t.z,ang:NB.ang(t,n),speed:24,r:.3,range:10,homing:12,target:n,hits:[t],school:"steel",visual:"arrow",dmg:dmg*.6,ability:ab,onHit(e){sfx("arrowHit",e.x,{vol:.5,pitch:1.3});h.vars.prey=h.vars.prey&&h.vars.prey.alive?h.vars.prey:e}});
}
const eyeOpen=h=>!!C.has(h,"hunter_open");
function openEye(h){
  C.cleanse(h,"hunter_eye");C.status(h,"hunter_open",{src:h});C.shield(h,20,40);sfx("eye",h.x);fx.ring(h.x,h.z,3,{school:"radiant",dur:.45});lit(h.x,h.z,"radiant",30,.4,9,2.6);NB.render.shake(.16);const v=h.vars;v.gaze=.25;
  const obj=EYE();prop(obj,{dur:8,update(p,dt){const on=h.alive&&eyeOpen(h);p.k=NB.damp(p.k??0,on?1:0,on?9:14,dt);if(!on&&p.k<.06)return false;obj.position.set(h.x,(h.y||0)+2.75+Math.sin(p.t*3)*.05,h.z);obj.scale.setScalar(.85*Math.min(1,.4+p.k));obj.userData.open(p.k*(p.t%2.1>1.98?.15:1))}});
}
/* good shooting stirs the eye */
const stir=(h,n)=>{if(eyeOpen(h))return;const s=C.status(h,"hunter_eye",{src:h,stacks:n});if(s&&s.stacks>=EYEFULL)openEye(h)};
const see=(h,t)=>{const o=C.has(t,"hunter_seen");C.status(t,"hunter_seen",{src:h});if(!o)fx.ring(t.x,t.z,t.r+.5,{school:"radiant",dur:.35})};
function houndIn(h,k=1){
  const v=h.vars,p=C.free(h.x-1.1,h.z+.7,.35),hp=Math.round(h.maxHp*.5);
  const b=C.minion({name:"Xiaotian",type:"burr",x:p.x,z:p.z,face:h.face,model:NB.models.pet("burr"),hp:Math.max(1,Math.round(hp*k)),maxHp:hp,r:.38,h:1.1,mass:.8,speed:8.6,ai:houndAi,onDeath(){v.burr=null;v.burrT=10;sfx("hound",b.x,{pitch:1.5,vol:.6});NB.emit("warn","Xiaotian is hurt. Back in 10 s")}});
  b.atk=0;b.bites=0;b.calm=9;v.burr=b;v.burrT=0;fx.burst(p.x,.5,p.z,{school:"steel",n:10,speed:4,size:.15});return b;
}
/* jump at a foe; land() is called on arrival */
const leapAt=(b,t,land)=>{const d=NB.dist(b,t);b.leap={t,x:b.x,z:b.z,k:0,dur:NB.clamp(d/19,.16,.55),land};b.ghost=b.flying=true;b.model.play("leap",{dur:b.leap.dur+.1})};
function houndAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h||!h.alive)return;e.atk-=dt;e.calm+=dt;
  if(e.leap){
    const L=e.leap,t=L.t;L.k=Math.min(1,L.k+dt/L.dur);if(t.alive){L.tx=t.x;L.tz=t.z}const a=NB.ang(e,{x:L.tx??e.x,z:L.tz??e.z}),gap=t.r+.3,tx=(L.tx??e.x)-Math.sin(a)*gap,tz=(L.tz??e.z)-Math.cos(a)*gap;
    e.face=a;e.x=NB.lerp(L.x,tx,L.k);e.z=NB.lerp(L.z,tz,L.k);e.y=Math.sin(L.k*PI)*1.5;if(L.k>=1){e.leap=null;e.y=0;e.ghost=e.flying=false;L.land(t)}return;
  }
  if(e.calm>3&&e.hp<e.maxHp)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.08*dt);
  if(e.hp<e.maxHp*.3)e.sore=true;else if(e.hp>e.maxHp*.6)e.sore=false;
  const d=NB.dist(e,h);if(d>16){const p=C.free(h.x-1,h.z+.8,.4);e.x=p.x;e.z=p.z;return}
  let t=h.vars.prey;if(!t||!t.alive||t.gone||NB.dist(t,h)>15)t=C.nearest("hero",h.x,h.z,9);
  if(t&&!e.sore){
    e.face=NB.turn(e.face,NB.ang(e,t),14*dt);const q=NB.dist(e,t)-t.r-e.r;
    if(q>3.2&&e.atk<=0){e.atk=.5;leapAt(e,t,()=>{});return}
    if(q>.35)C.moveTo(e,t.x,t.z);
    else if(e.atk<=0){
      e.atk=1.1/C.mod(e,"haste");e.model.play("attack1",{dur:.34});
      C.after(.13,()=>{if(!e.alive||!t.alive)return;const third=++e.bites%3===0;C.damage(e,t,third?14:9,{school:"steel"});fx.slash(t.x,t.z,e.face,{school:"steel",len:third?1.3:.9,arc:1.5,heavy:third});sfx("bite",t.x,{vol:third?.7:.4,pitch:third?.9:1.15});if(third&&t.alive)see(h,t)});
    }
  }else{const a=h.face+2.4,x=h.x+Math.sin(a)*1.5,z=h.z+Math.cos(a)*1.5,q=Math.hypot(x-e.x,z-e.z);if(q>.7)e.face=NB.turn(e.face,NB.ang(e,{x,z}),12*dt),C.moveTo(e,x,z,q>3?1:.75);else e.face=NB.turn(e.face,h.face,5*dt)}
}
NB.classes.hunter={id:"hunter",name:"Hunter",trade:"Lord of the River Mouth",heroName:"Erlang Shen",title:"Nephew of the Jade Emperor",role:"Ranged, nets and a hound",difficulty:2,color:"#8aa8d0",hp:225,speed:6.5,
  blurb:"The only one who ever ran the Monkey King down, and he has mentioned it at every banquet since. Erlang keeps his distance and his temper. Xiaotian keeps neither.",
  resource:{name:"Composure",color:"#a9c4e8",max:100,start:60,regen:0,desc:"Returns 9 a second while no foe is within 4.5, falls 5 a second with a foe within 2.5. A hit costs him 8."},
  dash:{name:"Hawk Shape",desc:"For a blink he is a hawk, and flies the longest dash of all eight. Foes within 2.4 of where he stood lose sight of him and are 40% slower for 1.5 s.",dist:5.7,time:.24,cd:1.15,onDash(h,ang){
    sfx("gust",h.x,{pitch:1.4,vol:.7});fx.burst(h.x,.9,h.z,{school:"gale",n:14,speed:5,size:.16,up:4});fx.ring(h.x,h.z,2.4,{school:"gale",dur:.3});for(const e of C.circle("hero",h.x,h.z,2.4*area(h)))C.status(e,"hunter_wade",{src:h,dur:1.5});
    h.vars.hawk=true;const obj=HAWK();obj.rotation.order="YXZ";prop(obj,{dur:.5,update(p){if(!(h.dashT>0))return false;const k=p.t/.26;obj.position.set(h.x,1+Math.sin(Math.min(1,k)*PI)*.8,h.z);obj.rotation.set(-.35+k*.7,ang,0);const w=Math.sin(p.t*34)*.8;obj.userData.wings[0].rotation.z=w;obj.userData.wings[1].rotation.z=-w;obj.scale.setScalar(1.25)}});
  }},
  passive:{name:"Third Eye",icon:{glyph:"eye",school:"radiant"},desc:`Hits after more than 6.5 units of flight stir the third eye; the Bustard Shot stirs it twice. At 5 it opens for 5 s: he sees blows coming and gains a ${N(20)} point shield, arrows pass through foes and leave them Seen Through, its gaze burns his prey for ${N(8)} every 0.5 s, and the Bustard Shot is drawn in half the time. Xiaotian hunts what Erlang shoots, ${N(9)} a bite; every third bite does ${N(14)} and leaves the foe Seen Through. The hound has half his health and returns 10 s after falling.`},
  init(h){const v=h.vars;v.burr=null;v.burrT=0;v.prey=null;v.gaze=0},
  update(h,dt){
    phrase(h);const v=h.vars;let d=99;for(const e of NB.ents)if(e.alive&&e.team==="foe"&&!e.untargetable){const q=NB.dist(h,e)-e.r;if(q<d)d=q}
    if(d>4.5)C.gain(9*dt);else if(d<2.5)h.res=Math.max(0,h.res-5*dt);
    if(v.hawk){const fly=h.dashT>0;h.model.root.visible=!fly;if(!fly)v.hawk=false}
    if(!v.burr&&v.burrT>0){v.burrT-=dt;if(v.burrT<=0)houndIn(h,.7)}
    if(eyeOpen(h)&&(v.gaze-=dt)<=0){v.gaze=.5;let t=v.prey;if(!t||!t.alive||t.gone||NB.dist(h,t)>15)t=C.nearest("hero",h.x,h.z,13);if(t){v.prey=t;fx.beam(h.x,2.6,h.z,t.x,1.2,t.z,{school:"radiant",w:.09,dur:.3});C.damage(h,t,8,{school:"radiant",kind:"echo"});see(h,t);sfx("eye",t.x,{vol:.25,pitch:1.5})}}
  },
  abilities:[
   basic({id:"hunter_bow",name:"Gold Bow",icon:{glyph:"bow",school:"steel"},school:"steel",range:15,gain:3,
    desc:`${N(20)} Iron damage, 30% more after 6.5 units of flight. Every third arrow is drawn to the ear: ${N(33)}. Gains 3 Composure. Xiaotian turns on whatever it strikes.`,
    use(h,aim,ab){
      const big=ab.step===2,m=mouth(h,aim.ang),open=eyeOpen(h);sfx("bowGold",h.x,{vol:big?1.1:.8,pitch:(big?.8:1)*NB.rand(.96,1.05)});if(big){lit(m.x,m.z,"steel",14);NB.render.shake(.07);fx.ring(m.x,m.z,.9,{school:"steel",dur:.2})}
      C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:big?33:28,r:big?.42:.3,school:"steel",visual:"arrow",dmg:big?33:20,pierce:open?2:0,knock:big?6:1.5,ability:ab,onTick(p){if(p.trav>FAR&&!p.far){p.far=true;p.dmg*=1.3}},
        onHit(t,p){h.vars.prey=t;if(p.far)stir(h,1);if(open)see(h,t);sfx("arrowHit",t.x,{vol:p.far?.8:.55,pitch:big?.75:p.far?.9:1.1});fx.burst(p.x,1.1,p.z,{school:open?"radiant":"steel",n:big?14:p.far?9:5,speed:big?8:5,size:big?.17:.12});if(big){fx.ring(t.x,t.z,1.2,{school:"steel",dur:.25});lit(t.x,t.z,"steel",20);NB.hitstop(.045);NB.render.shake(.15)}if(C.has(t,"hunter_wade"))skipShot(h,t,ab,p.dmg)}},flight(h,ab,aim)));
    }}),
   Object.defineProperty({id:"hunter_bustard",name:"Shot at the Bustard",icon:{glyph:"arrow",school:"steel"},school:"steel",range:20,cost:25,cd:2.4,castMove:.3,lock:.35,castAnim:"cast",anim:"shoot",onStart:windup("steel"),
    desc:`The monkey once hid as a bustard. It did not help. A long drawn shot: ${N(56)} Iron damage to every foe on a line 20 long, 30% more after 6.5 units. Always crits a foe that is Seen Through, which uses up the sight and returns 10 Composure.`,
    use(h,aim,ab){
      const m=mouth(h,aim.ang);sfx("bowHeavy",h.x);sfx("bowGold",h.x,{pitch:.6});lit(m.x,m.z,"steel",24);NB.render.shake(.18);fx.ring(m.x,m.z,1.3,{school:"steel",dur:.25});h.kx-=Math.sin(aim.ang)*4;h.kz-=Math.cos(aim.ang)*4;
      C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:38,r:.5,range:20,pierce:99,school:"steel",visual:"arrow",ability:ab,onHit(t,p){
        const s=C.has(t,"hunter_seen"),far=p.trav>FAR,k=far?1.3:1;h.vars.prey=t;if(s){C.cleanse(t,"hunter_seen");C.gain(10)}if(far&&!p.told){p.told=true;stir(h,2)}
        C.damage(h,t,56*k,{school:"steel",ability:ab,knock:7,forceCrit:!!s,kind:"shot",from:back(p)});if(C.has(t,"hunter_wade"))skipShot(h,t,ab,56*k);
        fx.burst(p.x,1.2,p.z,{school:s?"radiant":"steel",n:s?20:11,speed:9,size:.18});fx.ring(t.x,t.z,1.5,{school:s?"radiant":"steel",dur:.28});sfx("arrowHit",t.x,{pitch:.6,vol:1.2});if(!p.thud){p.thud=true;NB.hitstop(s?.09:.05);NB.render.shake(s?.42:.24)}lit(t.x,t.z,s?"radiant":"steel",s?34:22);
      }});
    }},"cast",{get(){const h=NB.hero;return h&&h.cls==="hunter"&&eyeOpen(h)?.45:.9},enumerable:true}),
   {id:"hunter_net",name:"Net of Heaven",icon:{glyph:"trap",school:"steel"},school:"steel",range:9,cost:10,charges:2,cd:9,lock:.28,wind:.1,anim:"throw",
    desc:`Throws a celestial net up to 9 away. When a foe steps in, it hauls all foes within 3.2 together, deals ${N(28)} Iron damage, Roots them for 1.6 s and leaves the first Seen Through. Bosses are slowed. Lasts 15 s. 2 charges.`,
    use(h,aim,ab){
      const w=aim.clamp(9),q=C.free(w.x,w.z,.3),obj=NET();sfx("trap",q.x,{vol:.4,pitch:1.4});
      prop(obj,{dur:15,update(p){
        const k=Math.min(1,p.t/.3);obj.position.set(NB.lerp(h.x,q.x,k),.06+Math.sin(k*PI)*1.8,NB.lerp(h.z,q.z,k));obj.rotation.y=p.t<.3?p.t*9:2.7;const s=(.35+.75*k)*(1+.03*Math.sin(p.t*3));obj.scale.set(s,s*(p.t<.3?1.6:.35),s);if(p.t<.4)return;
        let hit=null;for(const e of NB.ents)if(e.alive&&e.team==="foe"&&!e.untargetable&&Math.hypot(e.x-q.x,e.z-q.z)<1+e.r){hit=e;break}if(!hit)return;
        const R=3.2*area(h),sure=sureFor(h,ab,.1);see(h,hit);for(const e of C.circle("hero",q.x,q.z,R)){
          C.damage(h,e,28,{school:"steel",ability:ab,forceCrit:p.sure||sure});if(!e.alive)continue;
          if(e.boss)C.status(e,"hunter_wade",{src:h,dur:2});else{const d=Math.hypot(e.x-q.x,e.z-q.z),a=NB.ang(e,q),v=8*Math.max(0,d-e.r-.2)/Math.max(1,e.mass*.6);e.kx+=Math.sin(a)*v;e.kz+=Math.cos(a)*v;C.status(e,"root",{src:h,dur:1.6})}}
        const big=NET();prop(big,{dur:1.6,update(b){const f=NB.clamp(b.t*6,0,1),r=NB.lerp(R,1.25,f*f);big.position.set(q.x,.05,q.z);big.scale.set(r,(1.6+2.6*f)*Math.min(1,(b.dur-b.t)*4),r);big.rotation.y=b.t*.6*(1-f)}});
        fx.ring(q.x,q.z,R,{school:"steel",dur:.4});fx.burst(q.x,.6,q.z,{school:"steel",n:18,speed:6,size:.16,up:3});fx.ground(q.x,q.z,1.8,{school:"steel",dur:2});sfx("trap",q.x);sfx("chain",q.x);NB.render.shake(.28);NB.hitstop(.05);lit(q.x,q.z,"steel",28);return false;
      }}).sure=isTrue(h,ab);
    }},
   {id:"hunter_hound",name:"Xiaotian, Fetch",icon:{glyph:"hound",school:"steel"},school:"steel",range:13,cost:15,cd:8,lock:.2,move:.7,anim:"throw",interrupt:true,usable:needFoe(13),
    desc:`He once held a very famous calf and would like to again. The hound leaps on a foe up to 13 away: ${N(46)} Iron damage, interrupted, 2 Bleeding and Seen Through at once. Foes within 3 turn on him for 3 s. If he is down he comes back at half health.`,
    use(h,aim,ab){
      const v=h.vars,t=near(h,aim,15,5),sure=sureFor(h,ab,1);if(!t){ab.cdT=Math.min(ab.cdT,.5);if(!sure)C.gain(15);return}if(!v.burr)houndIn(h,.5);const b=v.burr;v.prey=t;sfx("hound",b.x);fx.trail(b,{school:"steel",dur:.5});
      leapAt(b,t,q=>{
        const x=b.x,z=b.z;b.atk=.4;b.model.play("attack1",{dur:.3});C.interrupt(q);C.damage(b,q,46,{school:"steel",ability:ab,knock:4,forceCrit:sure});C.status(q,"bleed",{src:h,stacks:2});see(h,q);
        for(const e of C.circle("hero",x,z,3))C.taunt(e,b,3);fx.slash(q.x,q.z,b.face,{school:"steel",len:1.9,arc:2.2,heavy:true});fx.burst(q.x,1,q.z,{school:"steel",n:14,speed:7,size:.16});fx.ring(x,z,3,{school:"steel",dur:.35});lit(q.x,q.z,"steel",24);sfx("bite",q.x,{vol:1.3,pitch:.85});NB.hitstop(.07);NB.render.shake(.3);
      });
    }},
   {id:"hunter_river",name:"River Mouth",icon:{glyph:"wave",school:"rime"},school:"rime",range:11,cost:30,cd:14,lock:.5,wind:.25,anim:"shoot",
    desc:`He rules the mouth of a river, and it comes when he whistles: radius 3.8 for 7 s. Foes are Wading, 40% slower, and take ${N(8)} Water damage every 0.5 s. Arrows that hit a Wading foe skip on to another within 7 for 60%.`,
    use(h,aim,ab){
      const q=aim.clamp(11),R=3.8*area(h);sfx("bow",h.x,{pitch:1.5});sfx("splash",q.x,{vol:1.3,pitch:.7});fx.ring(q.x,q.z,R,{school:"rime",dur:.6,fill:true});fx.burst(q.x,.4,q.z,{school:"rime",n:24,speed:8,size:.2,up:6});for(let i=0;i<5;i++){const a=i*TAU/5+.3;fx.burst(q.x+Math.sin(a)*R*.7,.3,q.z+Math.cos(a)*R*.7,{school:"rime",n:7,speed:4,size:.17,up:5})}lit(q.x,q.z,"rime",34,.4,11);NB.render.shake(.24);
      for(const e of C.circle("hero",q.x,q.z,R))C.damage(h,e,20,{school:"rime",ability:ab,knock:3,from:q});
      C.zone({src:h,x:q.x,z:q.z,r:R,dur:7,every:.5,school:"rime",visual:"field",delay:.1,onTick(l){for(const e of l){C.damage(h,e,8,{school:"rime",ability:ab,kind:"dot"});C.status(e,"hunter_wade",{src:h,dur:.9})}}});
    }},
   {id:"hunter_volley",name:"Nothing Hides",icon:{glyph:"eye",school:"radiant"},school:"radiant",range:14,ult:true,channel:{dur:2.7,tick:.27,move:.4},anim:"channel",
    desc:`It saw through a temple whose flagpole stood in the wrong place. The eye opens high above the field for 2.7 s: ten shafts of light and gold strike foes near the cursor, ${N(32)} Dharma damage within 1.9 each, and leave them Seen Through. The third eye stays open after it, and Xiaotian is Emboldened for 8 s: 25% more damage.`,
    use(h){
      NB.render.shake(.3);sfx("eye",h.x,{pitch:.7,vol:1.5});const v=h.vars;v.fly=0;const b=v.burr||houndIn(h,.5);C.status(b,"might",{src:h,dur:8});fx.aura(b,{school:"radiant",dur:8,r:.6});fx.column(h.x,h.z,{school:"radiant",dur:.7,r:1});openEye(h);C.has(h,"hunter_open").t=7.7;
      const obj=EYE(),c=h.cast;v.sky=obj;prop(obj,{dur:3.6,update(p,dt){const on=h.alive&&(p.t<.05||h.cast&&h.cast.ability&&h.cast.ability.ult);p.k=NB.damp(p.k??0,on?1:0,on?6:10,dt);if(!on&&p.k<.05)return false;obj.position.set(h.x,4.1,h.z-.4);obj.scale.setScalar(2.3*(.3+.7*p.k)*Math.min(1,p.k*4));obj.userData.open(p.k*(1+.06*Math.sin(p.t*22)))}});
    },
    tick(h,aim,ab){
      if(h.vars.fly++>=10)return;const q=aim.clamp(14);let l=C.circle("hero",q.x,q.z,5);if(!l.length){const n=C.nearest("hero",q.x,q.z,12);l=n?[n]:[]}
      const t=l.length?l[h.vars.fly%l.length]:null,to={x:t?t.x:q.x+NB.rand(-2,2),z:t?t.z:q.z+NB.rand(-2,2)};sfx("bowGold",to.x,{vol:.7,pitch:1.1+NB.rand(.2)});
      C.after(.09,()=>{if(t&&t.alive){to.x=t.x;to.z=t.z}const R=1.9*area(h);fx.beam(h.x,4,h.z-.3,to.x,.4,to.z,{school:"radiant",w:.24,dur:.24});for(const e of C.circle("hero",to.x,to.z,R)){C.damage(h,e,32,{school:"radiant",ability:ab,knock:2});see(h,e);h.vars.prey=e}
        fx.burst(to.x,.9,to.z,{school:"radiant",n:16,speed:8,size:.18});fx.ring(to.x,to.z,R,{school:"steel",dur:.3});lit(to.x,to.z,"radiant",26);sfx("arrowHit",to.x,{pitch:.7,vol:1.1})});
    }}
  ]};
FRESH.hunter=h=>{const v=h.vars;v.prey=null;v.burr=null;v.hawk=false;h.model.root.visible=true;houndIn(h,1)};
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="hunter")return;if(e.tgt===h)h.res=Math.max(0,h.res-8);else if(e.tgt===h.vars.burr)e.tgt.calm=0});

/* ================================================================== */
/* JUDGE CUI. Days written on foes, years borrowed from himself, and Ox-Head, who collects. */
/* ================================================================== */
/* a day is worth one inner point of damage, so the count on the icon is the number of days; s.owe holds the exact value */
NB.defStatus("warlock_days",{name:"Days Numbered",glyph:"ledger",school:"hollow",dur:7,maxStacks:999,every:.5,onTick:(e,s)=>{s.owe=Math.min(400,(s.owe||0)*1.04);s.stacks=Math.max(1,Math.round(s.owe));if(s.owe>=40)C.status(e,"warlock_worry",{src:NB.hero});struckOut(e,s)},onExpire:(e,s)=>fallDue(e,s)});
NB.defStatus("warlock_strokes",{name:"Two Small Strokes",glyph:"brush",school:"ember",dur:4,harmful:false});
NB.defStatus("warlock_loan",{name:"Years on Loan",glyph:"heart",school:"hollow",dur:15,maxStacks:999,harmful:false,onExpire:e=>{e.vars.loan=0}});
NB.defStatus("warlock_worry",{name:"Counting Days",glyph:"tear",school:"hollow",dur:1.2,mods:{dealt:.78}});
NB.defStatus("warlock_blot",{name:"Blotted",glyph:"tear",school:"hollow",dur:.8,mods:{speed:.65}});
/* one wet stroke of the brush, along +x, length 2 */
const inkStroke=(w=.16)=>{const g=new T.SphereGeometry(1,16,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=w*(1.35-.75*(x+1)/2)*(1+.18*Math.sin(x*9));p.setY(i,p.getY(i)*k+Math.sin(x*2.2)*.05);p.setZ(i,p.getZ(i)*k*.35)}g.computeVertexNormals();return g};
const DROPLET=()=>{const g=new T.Group();g.add(mesh(geo("inkFly",()=>[[inkStroke(.3),"#2a1b45",{r:[0,PI/2,0],s:[.5,1,.5],glow:.5,grad:0}],[inkStroke(.12),"#d9c0ff",{r:[0,PI/2,0],s:[.5,1,.5],p:[0,.06,0],glow:1.6,grad:0}],[new T.SphereGeometry(.07,7,5),"#2a1b45",{p:[.12,.02,-.62],glow:.6}],[new T.SphereGeometry(.045,7,5),"#2a1b45",{p:[-.1,.05,-.8],glow:.6}]]),solid(),false));return g};
/* vermilion seal: a frame with a maze of cuts, faces the camera */
const SEAL=()=>{const g=new T.Group(),ink="#f3d9b8",o=(p,r)=>({p,r:r||[0,0,0],glow:.25,grad:0});g.add(mesh(geo("seal",()=>[[new T.CylinderGeometry(.56,.56,.04,28),"#a82c1b",{r:[PI/2,0,0],glow:.22,grad:0}],[new T.TorusGeometry(.46,.028,6,30),ink,o([0,0,.025])],[new T.TorusGeometry(.25,.045,6,16,PI),ink,o([0,.12,.025],[0,0,PI])],[new T.ConeGeometry(.05,.16,6),ink,o([-.25,.18,.025])],[new T.ConeGeometry(.05,.16,6),ink,o([.25,.18,.025])],[new T.ConeGeometry(.1,.26,5),ink,o([0,-.24,.025],[0,0,PI])]]),solid(),false));g.rotation.x=LEAN;return g};
const LINE=()=>{const g=new T.Group();g.add(mesh(geo("strikeLine",()=>[[inkStroke(.17),"#140d20",{glow:.1,grad:0}],[inkStroke(.09),"#e2543a",{p:[0,.03,.05],glow:1.5,grad:0}]]),solid(),false));g.rotation.x=LEAN;return g};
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
function write(h,t,n,plain){
  if(!t||!t.alive)return;if(!plain&&C.has(h,"warlock_strokes"))n*=3;let s=C.has(t,"warlock_days");
  if(!s){s=C.status(t,"warlock_days",{src:h});if(!s)return;s.owe=0}
  s.owe=Math.min(400,s.owe+n);s.stacks=Math.max(1,Math.round(s.owe));t.owed=s;struckOut(t,s);
}
/* take the days out of the book and return their sum */
const settle=t=>{const n=owes(t);t.owed=null;const s=C.has(t,"warlock_days");if(s)t.statuses.splice(t.statuses.indexOf(s),1);return n};
/* signature: when the days written reach the life that is left, the name is struck out at once */
function struckOut(t,s){
  const h=NB.hero;if(!h||h.cls!=="warlock"||s.called||!t.alive||t.hp<=0||t.inv>0||s.owe<t.hp+t.shield)return;s.called=true;
  C.after(.16,()=>{
    if(!t.alive||t.gone||!C.has(t,"warlock_days"))return;const n=settle(t),x=t.x,z=t.z,y=(t.h||1.8)*.6,obj=LINE(),b=h.vars.creditor;
    prop(obj,{dur:.55,update(p){const f=Math.min(1,p.t/.09),k=Math.max(1,t.r*1.5)*Math.min(1,(p.dur-p.t)*6);obj.scale.set(1.3*f*k,k,k);obj.rotation.z=-.16;obj.position.set(x-(1-f)*1.2,y,z+.45)}});
    if(b){b.model.play("attack1",{dur:.3});b.face=NB.ang(b,t)}sfx("brush",x,{pitch:.8,vol:1.2});sfx("stamp",x);collectFx(h,t,n);fx.ring(x,z,1.8,{school:"hollow",dur:.3});
    C.damage(h,t,Math.max(n*1.3,(t.hp+t.shield)*1.12),{school:"hollow",kind:"days",tags:["days"]});repay(h,n*1.3);C.heal(h,h,5,{quiet:true});
  });
}
/* years on loan: health taken now, given back out of what is collected */
function borrow(h,n){
  n=Math.min(Math.round(n),Math.floor(h.hp-1));if(n<1)return;h.hp-=n;h.vars.loan+=n;const s=C.status(h,"warlock_loan",{src:h});if(s){s.t=s.dur;s.stacks=Math.round(h.vars.loan)}
  fx.burst(h.x,1.2,h.z,{school:"ember",n:8,speed:4,size:.14});sfx("drain",h.x,{vol:.5});
}
function repay(h,got){
  const v=h.vars,n=Math.min(v.loan,got*.6);if(n<1)return;v.loan-=n;C.heal(h,h,n,{quiet:false});const s=C.has(h,"warlock_loan");if(s){if(v.loan<1)C.cleanse(h,"warlock_loan");else s.stacks=Math.round(v.loan)}
}
function collectFx(h,t,n){
  const k=NB.clamp(n/60,.4,1.6),b=h.vars.creditor;fx.burst(t.x,1.2,t.z,{school:"hollow",n:Math.round(10*k)+4,speed:6,size:.17});fx.burst(t.x,1.4,t.z,{school:"ember",n:Math.round(6*k),speed:7,size:.12,up:4});
  if(b)fx.beam(b.x,1.6,b.z,t.x,1.1,t.z,{school:"hollow",w:.14,dur:.25});lit(t.x,t.z,"hollow",16+14*k);sfx("chainGhost",t.x,{vol:.8,pitch:1.1-.2*k});
}
/* the days ran their full term: Ox-Head goes to fetch them, with a 30% late fee */
function fallDue(t,s){
  const h=NB.hero;if(!h||h.cls!=="warlock"||!t.alive){t.owed=null;return}
  const job={t,n:(s.owe||0)*1.3,wait:.7},b=h.vars.creditor;t.owed={owe:s.owe||0};
  if(b&&b.alive&&!b.gone)b.jobs.push(job);else fetchDays(h,job);
}
function fetchDays(h,job){const t=job.t;if(!t.alive)return;t.owed=C.has(t,"warlock_days");collectFx(h,t,job.n);sfx("creditor",t.x,{vol:.5});sfx("stamp",t.x,{vol:.7});fx.slash(t.x,t.z,h.vars.creditor?h.vars.creditor.face:0,{school:"hollow",len:1.8,arc:2,heavy:true});C.damage(h,t,job.n,{school:"hollow",kind:"days",tags:["days"],knock:3});repay(h,job.n);C.heal(h,h,5,{quiet:true})}
/* days outlive their owner: half passes to the nearest foe */
NB.on("death",e=>{
  const h=NB.hero;if(!h||h.cls!=="warlock"||e.ent.team!=="foe")return;const s=e.ent.owed,n=s?s.owe||0:0;e.ent.owed=null;if(n<4)return;
  const t=C.nearest("hero",e.ent.x,e.ent.z,9);if(!t)return;write(h,t,n*.5,true);fx.beam(e.ent.x,1,e.ent.z,t.x,1.2,t.z,{school:"hollow",w:.1,dur:.35});sfx("page",t.x,{vol:.6,pitch:1.2});
});
/* spells paid in Ink; what is missing is borrowed from his health, 1 health for 4 Ink. A skill that is Struck True is free */
const ink=n=>(h,ab)=>{const miss=Math.max(0,n-h.res);ab.short=miss;return n-miss};
const canPay=n=>(h,ab)=>h.proc&&ab&&h.proc.slot===ab.slot||h.hp>Math.max(0,n-h.res)/4+15?true:"No years left to lend";
const overdraw=(h,ab)=>{const n=ab.short||0;ab.short=0;if(n>0&&!isTrue(h,ab))borrow(h,n/4)};
function oxAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h||!h.alive)return;e.note-=dt;e.busy-=dt;e.grow=NB.damp(e.grow,e.big>0?2.3:1,7,dt);e.big-=dt;e.model.root.scale.setScalar(e.grow);
  const job=e.jobs[0];
  if(job){
    if(!job.t.alive){e.jobs.shift();return}job.wait-=dt;e.speed=22;e.face=NB.ang(e,job.t);const d=C.moveTo(e,job.t.x,job.t.z);
    if(d<job.t.r+1.1||job.wait<=0){C.halt(e);e.jobs.shift();e.busy=.3;e.model.play("attack1",{dur:.34});fetchDays(h,job)}return;
  }
  if(e.busy>0)return;
  if(e.goal){e.speed=20;e.goal.t-=dt;if(e.goal.t<=0)e.goal=null;else{if(Math.hypot(e.goal.x-e.x,e.goal.z-e.z)>.4)C.moveTo(e,e.goal.x,e.goal.z);return}}
  const a=h.face+2.3,x=h.x+Math.sin(a)*1.6,z=h.z+Math.cos(a)*1.6,q=Math.hypot(x-e.x,z-e.z);e.speed=9;if(q>.25)C.moveTo(e,x,z,Math.min(1,q/1.6));e.face=NB.turn(e.face,h.face,6*dt);
  if(e.note<=0){
    let t=null,m=10;for(const f of NB.ents)if(f.alive&&f.team==="foe"&&!f.untargetable&&!C.has(f,"warlock_days")){const d=NB.dist(h,f);if(d<m){m=d;t=f}}
    if(!t){e.note=.4;return}e.note=2.4;e.face=NB.ang(e,t);e.model.play("throw",{dur:.4});sfx("chainGhost",e.x,{vol:.4,pitch:1.4});
    C.shoot({src:e,x:e.x,z:e.z,ang:e.face,speed:15,r:.3,range:16,homing:9,target:t,school:"hollow",visual:"chain",onHit(f){write(h,f,8);fx.burst(f.x,1.2,f.z,{school:"hollow",n:5,speed:3,size:.1})}});
  }
}
NB.classes.warlock={id:"warlock",name:"Warlock",trade:"Judge of the Dead",heroName:"Judge Cui",title:"Keeper of the Book of Life and Death",role:"Ranged, delayed damage at a price",difficulty:3,color:"#b0506e",hp:258,speed:6.1,
  blurb:"His book held every date until a monkey broke in and inked out a page. The audit has not ended. Cui walks west with brush, book and Ox-Head, correcting the record one name at a time.",
  resource:{name:"Ink",color:"#9a86e0",max:100,start:50,regen:0,desc:"Does not return by itself. Strokes gain 6. When a skill costs more than he has, he borrows from his own years: 1 health for every 4 Ink missing."},
  dash:{name:"Spilled Ink",desc:"He leaves a blot for 2.5 s: foes in it are 35% slower and have 4 days written on them every 0.5 s.",dist:4.6,time:.2,cd:1.1,onDash(h){
    sfx("brush",h.x,{pitch:.85});fx.trail(h,{school:"hollow",dur:.3});
    C.zone({src:h,x:h.x,z:h.z,r:1.6*area(h),dur:2.5,every:.5,school:"hollow",visual:"ink",delay:.05,onTick(l){for(const e of l){write(h,e,4);C.status(e,"warlock_blot",{src:h})}}});
  }},
  passive:{name:"Book of Life and Death",icon:{glyph:"ledger",school:"hollow"},desc:`He writes days on foes, and each day is worth ${N(1)} damage. The count grows 8% a second. A foe with 40 days or more on it has other things on its mind and deals 22% less. After 7 s Ox-Head collects it as Yin damage with a 30% late fee and brings ${N(5)} health home. When the days written reach the life a foe has left, its name is struck out at once and he is mended ${N(5)}. If it dies first, half its days pass to the nearest foe. 60% of what is collected gives back health he borrowed in the last 15 s.`},
  init(h){h.vars.loan=0;h.vars.creditor=null},
  update(h){phrase(h);for(const e of NB.ents)if(e.team==="foe"&&e.alive){const s=C.has(e,"warlock_days");if(s)struckOut(e,s)}},
  abilities:[
   basic({id:"warlock_stroke",name:"Stroke of the Brush",icon:{glyph:"brush",school:"hollow"},school:"hollow",range:13,gain:6,
    desc:`A flick of wet ink: ${N(20)} Yin damage and 8 days. Every third stroke is sealed in vermilion: ${N(33)} damage and 16 days. Gains 6 Ink.`,
    use(h,aim,ab){const big=ab.step===2,m=mouth(h,aim.ang);sfx("brush",h.x,{vol:big?1.1:.8,pitch:(big?.8:1.1)*NB.rand(.95,1.05)});if(big)fx.slash(h.x,h.z,aim.ang,{school:"hollow",len:2.2,arc:2,heavy:true});
      const p=C.shoot(Object.assign({src:h,x:m.x,z:m.z,ang:aim.ang,speed:big?23:20,r:big?.48:.32,school:"hollow",visual:"bolt",dmg:big?33:20,knock:big?5:1.5,ability:ab,onHit(t,p){
        write(h,t,big?16:8);fx.burst(p.x,1.1,p.z,{school:"hollow",n:big?12:6,speed:big?6:4,size:big?.17:.12});
        if(big){const s=SEAL(),tx=t;prop(s,{dur:.6,update(q){const k=q.t<.08?2.2-1.2*q.t/.08:1;s.position.set(tx.x,(tx.h||1.8)*.62,tx.z+.55);s.rotation.z=-.12;s.scale.setScalar(.95*k*Math.min(1,(q.dur-q.t)*6))}});sfx("stamp",t.x,{vol:.8});fx.ring(t.x,t.z,1.2,{school:"ember",dur:.25});lit(t.x,t.z,"ember",18);NB.hitstop(.045);NB.render.shake(.15)}}},flight(h,ab,aim)));
      const d=DROPLET();d.rotation.order="YXZ";d.scale.setScalar(big?1.7:1);carry(p,d,(o,t)=>o.rotation.set(0,p.ang,Math.sin(t*20)*.5))}}),
   {id:"warlock_due",name:"The Day Has Come",icon:{glyph:"ledger",school:"hollow"},school:"hollow",range:13,cost:ink(20),cd:3,cast:.7,castMove:.45,lock:.35,anim:"release",onStart:windup("hollow"),usable:needFoe(13,canPay(20)),
    desc:`He reads the date aloud and it is today: ${N(50)} Yin damage, and all days written on the foe and on others within 3.5 of it are collected at once. No late fee, but it heals him for 30% of them.`,
    use(h,aim,ab){
      overdraw(h,ab);const t=near(h,aim,15,6);if(!t){if(!isTrue(h,ab))C.gain(20);return}const x=t.x,z=t.z,b=h.vars.creditor;let sum=0;
      for(const e of C.circle("hero",x,z,3.5*area(h))){const n=settle(e);if(e!==t&&n<=0)continue;sum+=n;collectFx(h,e,n+10);C.damage(h,e,n+(e===t?50:0),{school:"hollow",ability:ab,knock:4})}
      if(b){const a=NB.ang(t,h);b.goal={x:x+Math.sin(a)*1.5,z:z+Math.cos(a)*1.5,t:.55};b.model.play("attack1",{dur:.4});b.face=NB.ang(b,t)}
      fx.beam(h.x,1.3,h.z,x,1.1,z,{school:"hollow",w:.2,dur:.3});fx.ring(x,z,3.5,{school:"hollow",dur:.35});for(let i=0;i<4;i++){const g=LEAFLET(),a=i*TAU/4+.4;prop(g,{dur:.7,update(p){g.position.set(x+Math.sin(a)*p.t*3,1.2+p.t*3.2-p.t*p.t*3,z+Math.cos(a)*p.t*3);g.rotation.set(p.t*7+i,a,p.t*5);g.scale.setScalar(Math.min(1,(.7-p.t)*4))}})}
      sfx("page",x);sfx("creditor",x,{vol:.7});sfx("stamp",x);NB.hitstop(NB.clamp(.04+sum*.0008,.04,.1));NB.render.shake(NB.clamp(.2+sum*.004,.2,.65));
      if(sum>0){C.heal(h,h,sum*.3,{ability:ab});repay(h,sum)}
    }},
   {id:"warlock_strokes",name:"Two Small Strokes",icon:{glyph:"brush",school:"ember"},school:"ember",cd:12,lock:.28,move:.6,anim:"release",usable:h=>h.hp>h.maxHp*.08+15?true:"No years left to lend",
    desc:"He once gave an emperor twenty more years by adding two strokes to a number. Now it works the other way: he borrows 8% of his full health, gains 40 Ink, and for 4 s every day he writes counts three times.",
    use(h){
      borrow(h,h.maxHp*.08);C.gain(40);C.status(h,"warlock_strokes",{src:h});fx.aura(h,{school:"ember",dur:4,r:.9});fx.ring(h.x,h.z,2,{school:"ember",dur:.4});lit(h.x,h.z,"ember",28,.3);NB.render.shake(.2);
      for(let i=0;i<3;i++)C.after(i*.13,()=>{sfx("brush",h.x,{pitch:1+i*.2,vol:1});const o=LINE();o.rotation.z=PI/2-.22;prop(o,{dur:1-i*.13,update(p){const f=Math.min(1,p.t/.08),k=Math.min(1,(p.dur-p.t)*5);o.position.set(h.x-.5+i*.5,2.75+(1-f)*.4,h.z);o.scale.set(.5*f*k,.75*k,.75*k)}});if(i===2)sfx("stamp",h.x,{pitch:1.2})});
    }},
   {id:"warlock_fork",name:"Ox-Head's Fork",icon:{glyph:"bull",school:"hollow"},school:"hollow",range:12,cost:ink(20),cd:10,lock:.32,anim:"throw",interrupt:true,usable:needFoe(12,canPay(20)),
    desc:`Constable Ox-Head pins a foe to the floor with his fork: ${N(46)} Yin damage and 24 days, interrupted and held for 1.4 s. Foes within 2.5 get 10 days. Bosses are Weakened for 4 s instead of held. Costs 20 Ink.`,
    use(h,aim,ab){
      overdraw(h,ab);const t=near(h,aim,14,6),b=h.vars.creditor;if(!t){ab.cdT=Math.min(ab.cdT,.5);if(!isTrue(h,ab))C.gain(20);return}const held=!t.boss,obj=FORK(),k=Math.max(1,t.r/.5);C.interrupt(t);
      if(b){const a=NB.ang(t,h);b.goal={x:t.x+Math.sin(a+.7)*1.7,z:t.z+Math.cos(a+.7)*1.7,t:.8};b.model.play("attack1",{dur:.45})}
      C.damage(h,t,46,{school:"hollow",ability:ab});if(t.alive){if(held)C.status(t,"stun",{src:h,dur:1.4});else C.status(t,"weaken",{src:h,dur:4});write(h,t,24)}for(const e of C.circle("hero",t.x,t.z,2.5*area(h)))if(e!==t)write(h,e,10);
      prop(obj,{dur:held?1.4:.7,update(p){const f=Math.min(1,p.t/.09),s=k*Math.max(.02,Math.min(1,(p.dur-p.t)*7));obj.position.set(t.x,(1-f*f)*4,t.z);obj.rotation.set(.12,.3,f<1?.2:Math.sin(p.t*50)*.06*Math.max(0,1-p.t*3));obj.scale.setScalar(s*1.05);if(!t.alive&&p.t<p.dur-.14)p.t=p.dur-.14}});
      fx.ring(t.x,t.z,2.5,{school:"hollow",dur:.35});fx.burst(t.x,.5,t.z,{school:"hollow",n:14,speed:6,size:.17,up:4});fx.ground(t.x,t.z,1.5,{school:"steel",dur:2.5});lit(t.x,t.z,"hollow",30);sfx("creditor",t.x);sfx("hitHeavy",t.x);sfx("chainGhost",t.x);NB.hitstop(.07);NB.render.shake(.34);
    }},
   {id:"warlock_names",name:"Reading of Names",icon:{glyph:"book",school:"hollow"},school:"hollow",range:11,cost:ink(25),cd:13,usable:canPay(25),channel:{dur:2.5,tick:.4,move:.35},anim:"channel",
    desc:`Channels 2.5 s. Up to 4 foes within 11, nearest the cursor first, hear their names read out: every 0.4 s each takes ${N(16)} Yin damage, its days grow 6% and 3 more are written, and he mends ${N(1)}. Costs 25 Ink.`,
    use(h,aim,ab){overdraw(h,ab);sfx("page",h.x)},
    tick(h,aim,ab,n){
      const l=C.circle("hero",h.x,h.z,11*area(h)).sort((a,b)=>Math.hypot(a.x-aim.x,a.z-aim.z)-Math.hypot(b.x-aim.x,b.z-aim.z)).slice(0,4),m=mouth(h,h.face,.5);if(!l.length)return;
      l.forEach((e,i)=>{const s=C.has(e,"warlock_days");if(s)s.owe*=1.06;write(h,e,3);fx.beam(m.x,1.35,m.z,e.x,1.1,e.z,{school:"hollow",w:.12,dur:.42});C.damage(h,e,16,{school:"hollow",ability:ab});fx.burst(e.x,1.2,e.z,{school:"hollow",n:5,speed:3,size:.13});
        if(i<2){const g=LEAFLET(),x0=m.x,z0=m.z;prop(g,{dur:.36,update(p){const k=p.t/.36;g.position.set(NB.lerp(x0,e.x,k),1.4+Math.sin(k*PI)*.7,NB.lerp(z0,e.z,k));g.rotation.set(LEAN,0,k*6+i);g.scale.setScalar(.9)}})}});
      C.heal(h,h,l.length,{quiet:true,ability:ab});sfx("page",h.x,{vol:.8,pitch:.95+n*.04});sfx("drain",h.x,{vol:.35,pitch:1+n*.04});lit(m.x,m.z,"hollow",16,.35,7);
    }},
   {id:"warlock_close",name:"The Book Closes",icon:{glyph:"book",school:"ember"},school:"hollow",range:9,ult:true,cast:.9,castMove:.35,anim:"release",onStart:windup("hollow"),
    desc:`The Book lies open under them, radius 6.5, and writes 35 days on every foe there. After 1.1 s it slams shut: ${N(200)} damage, all their days collected at double, and they are Afraid for 2 s. Heals him for 15% of the days.`,
    use(h,aim,ab){
      const q=aim.clamp(9),R=6.5*area(h),b=h.vars.creditor,obj=BOOK();sfx("page",q.x,{pitch:.6,vol:1.4});sfx("creditor",q.x,{pitch:.6,vol:1});if(b){b.jobs.length=0;b.goal={x:q.x,z:q.z-R*.5,t:1.8};b.big=1.6;b.model.play("cast",{loop:false,dur:1.2})}
      prop(obj,{dur:1.62,update(p){const o=ease(p.t*3.4),c=NB.clamp((p.t-.9)/.2,0,1),a=c*c*(PI/2-.03),out=NB.clamp((p.t-1.28)/.34,0,1),s=R*.86*o*(1-out*out);obj.position.set(q.x,.07-out*1.5,q.z);obj.scale.set(Math.max(.01,s),Math.max(.01,s*.55+c*s*.45),Math.max(.01,s*.95));obj.userData.half[0].rotation.z=a+(1-Math.min(1,p.t*4))*1.3;obj.userData.half[1].rotation.z=-a-(1-Math.min(1,p.t*4))*1.3;veil(obj,Math.abs(h.x-q.x)<R*.95&&h.z-q.z<R*.72&&h.z-q.z>-R*1.3&&(p.t<.25||p.t>.88))}});
      C.circle("hero",q.x,q.z,R).forEach((e,i)=>{write(h,e,35,true);C.after(.12+i*.08,()=>{if(!e.alive)return;fx.beam(h.x,1.6,h.z,e.x,1.1,e.z,{school:"hollow",w:.1,dur:.7});sfx("brush",e.x,{vol:.8,pitch:.9+i*.08})})});
      fx.ring(q.x,q.z,R,{school:"hollow",dur:1.1});lit(q.x,q.z,"hollow",20,1.1,12,3);NB.render.shake(.3);
      C.after(1.1,()=>{
        let sum=0;for(const e of C.circle("hero",q.x,q.z,R)){const n=settle(e);sum+=n;C.damage(h,e,200+2*n,{school:"hollow",ability:ab,knock:3,from:q});C.status(e,"fear",{src:h,dur:2});fx.burst(e.x,1.3,e.z,{school:"ember",n:8,speed:7,size:.13,up:5})}
        if(sum>0){C.heal(h,h,sum*.15,{ability:ab});repay(h,sum)}
        fx.explode(q.x,q.z,R*.5,{school:"hollow",dur:.6});fx.ring(q.x,q.z,R,{school:"ember",dur:.5});fx.ground(q.x,q.z,R*.8,{school:"hollow",dur:4});lit(q.x,q.z,"ember",24,.35,13,3);sfx("stamp",q.x,{vol:1.6,pitch:.6});sfx("slam",q.x);sfx("chainGhost",q.x,{pitch:.7});NB.hitstop(.13);NB.render.shake(.9);
      });
    }}
  ]};
FRESH.warlock=h=>{
  const v=h.vars;v.creditor=C.minion({name:"Ox-Head",type:"creditor",x:h.x-1.2,z:h.z+.8,face:h.face,model:NB.models.pet("creditor"),hp:9999,maxHp:9999,r:.4,h:2.2,speed:9,untargetable:true,ghost:true,flying:true,ai:oxAi});
  Object.assign(v.creditor,{jobs:[],note:1.2,busy:0,grow:1,big:0,goal:null});
};
})();
