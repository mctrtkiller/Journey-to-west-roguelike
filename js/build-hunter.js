/* The Eighty-First Trial: the builds of Erlang Shen. Three new skills, three ways to hunt: beasts, one arrow, traps and the long blade */
"use strict";(()=>{
const C=NB.combat,T=THREE,PI=Math.PI,TAU=NB.TAU,K=NB.kit.far,H=NB.kit.heroes,rank=NB.rank,O=NB.own.hunter,
 {sfx,fx,lit,area,near,prop,mesh,geo,solid,clear,inked,ease,LEAN,HAWK,EYE,huShaft,huBlade,huHit,huClear,huBy,huGoal,huLoose,huDog,huFang,leapAt,houndAi,openEye,reach,mouth,back,isTrue}=K,{seen,aimUp,isSure}=O,{direct,readyOn,slotOf}=NB.kit.run;
/* his gold is a pale one */
const PALE="owngold";
const clamp=NB.clamp,lerp=NB.lerp,sin=Math.sin,cos=Math.cos;
let node={};const V=(id,k="a")=>{const n=rank(id);if(!n)return 0;const q=node[id].v[k];return q[0]+q[1]*(n-1)};
const mine=()=>{const h=NB.hero;return h&&h.cls==="hunter"&&h.alive?h:null};
/* damage of a node: grows with him, but sets nothing else off */
const extra=(h,t,n,o)=>C.damage(h,t,n,Object.assign({school:"steel",kind:"second"},o));
const around=(h,x,z,r,n,o={},each)=>{const l=C.circle("hero",x,z,r*area(h));for(const e of l){if(e===o.skip)continue;extra(h,e,n,Object.assign({from:{x,z}},o));if(each&&e.alive)each(e)}return l};

/* ---- three gestures of his own ---- */
{const F=H.FEET,NOCK={L:[.75,.05,.53],V:[.9,.04,.05],d:1,eR:1,x:[1,0]},LOOSE={d:0,x:[0,0],dr:.05,R:[-1.9,.1,.5],eR:.9,eL:.15};
Object.assign(H.DEF.hunter.moves,{
 /* a small jump, and the arrow goes straight into the floor */
 hu_floor:{legs:1,glow:.6,hs:.14,sd:.08,k:[[.26,"O",{...NOCK,L:[.6,.12,.5],V:[.8,-.35,.05],dr:.55,x:[1,1],c:[-.05,-.6,0],h:[-.05,-.1,0],n:[.1,.5,0],p:[0,.02,-.05],lift:.6,sq:.08,...F.hang}],[.42,"s",{V:[.8,-.8,.05],dr:.7,lift:.72}],
  [.54,"I",{...LOOSE,x:[0,1],L:[.5,-.3,.48],V:[.7,-1.2,.05],c:[.4,-.45,0],h:[.24,-.1,0],n:[-.12,.35,0],p:[0,-.27,.06],lift:0,sq:-.14,...F.brace}],[.72,"l",{sq:-.12}],[.84,"b",{sq:.02}],[1,"s",{x:[0,0],c:[.1,-.4,0],h:[.06,-.08,0],n:[-.04,.36,0],p:[0,-.12,.02]}]]},
 /* one hand to heaven, and the eye opens */
 hu_sign:{legs:.6,glow:1,hs:.2,sd:.1,k:[[.22,"O",{L:[1.15,-.24,.44],V:[1.35,-.25,1.1],R:[-.35,-.05,.28],d:0,x:[0,0],eR:.6,c:[.2,.25,0],h:[.12,.1,0],n:[.12,-.2,0],p:[0,-.2,0],sq:-.08,...F.squat}],[.42,"I",{R:[-.3,.62,.36],eR:.2,x:[0,1],c:[-.3,.05,0],h:[-.12,0,0],n:[-.26,0,0],p:[0,.04,-.04],sq:.1,lift:.1,...F.toes}],[.72,"l",{}],[1,"s",{c:[-.06,0,0],h:[0,0,0],n:[-.06,0,0],lift:0,sq:0,p:[0,-.04,0]}]]},
 /* two fingers to the lips, then the arm says where */
 hu_whistle:{sd:.08,hs:.1,k:[[.3,"O",{R:[-.06,.24,.2],eR:.9,L:[1.2,-.2,.44],V:[1.4,-.2,1.1],d:0,x:[0,0],c:[-.16,-.1,0],n:[-.16,.08,0],p:[0,-.02,-.06]}],[.44,"s",{c:[-.2,-.1,0]}],[.56,"I",{R:[-.12,.08,.58],eR:.2,c:[.22,.4,0],h:[.12,.2,0],n:[-.1,-.35,0],p:[0,-.14,.16],...H.STEP_L}],[.75,"l",{}],[1,"s",{c:[.04,.1,0],n:[0,-.08,0],p:[0,-.04,.04]}]]},
 /* down on one knee behind the bow, breath held */
 hu_aim:{loop:true,d:1.2,glow:1,k:[[0,"s",{...NOCK,L:[.75,.07,.55],V:[.9,.03,.05],dr:.74,x:[1,1],c:[.05,-.86,0],h:[.04,-.2,0],n:[-.04,.82,0],p:[0,-.3,-.06],sq:-.05,fR:[-.16,0,-.42,1.1,-.35],fL:[.16,0,.3,0,.05]}]],fn(P,k,t){P[16]+=sin(t*31)*.006;P[20]+=sin(t*27)*.005;P[48]+=sin(t*3)*.012}}
})}

/* ---- statuses ---- */
NB.defStatus("hunter_feather",{name:"Hawk's Blood",desc:"Attack faster.",glyph:"wing",school:"gale",dur:6,harmful:false,mods:{haste:1.3}});
NB.defStatus("hunter_seen",{name:"Seen Through",desc:"Takes more damage and deals less.",glyph:"eye",school:"radiant",dur:8,mods:{taken:1.25,dealt:.85}});
NB.defStatus("hunter_known",{name:"Known by Name",desc:"Takes far more damage and deals less.",glyph:"eye",school:"radiant",dur:8,mods:{taken:1.45,dealt:.85}});
NB.defStatus("hunter_giant",{name:"Tall as a Mountain",desc:"Take less damage. The blade reaches far.",glyph:"mountain",school:"steel",dur:9,harmful:false,mods:{taken:.65}});
NB.defStatus("hunter_pup",{name:"Young",glyph:"hound",school:"steel",dur:9999,harmful:false,mods:{dealt:.6}});

/* ---- things that can be seen ---- */
/* a lump of river ice, radius 1, height 1: crystals round a clear block */
const iceSolid=()=>geo("huIceIn",()=>{const q=NB.rng(5),l=[];for(let i=0;i<9;i++){const a=i*TAU/9+q()*.4,h=.35+q()*.45,r=.16+q()*.1;l.push([new T.ConeGeometry(r,h,5).translate(0,h/2,0),i%3?"#d6f4ff":"#ffffff",{p:[sin(a)*.9,-.02,cos(a)*.9],r:[cos(a)*.42,q()*3,-sin(a)*.42],glow:.75,grad:.25}])}
 /* the edges of the block, drawn like the edges of cut glass */
 const at=(i,r,y)=>new T.Vector3(sin(i*PI/3)*r,y,cos(i*PI/3)*r),bar=(a,b,w)=>{const d=b.clone().sub(a),g=new T.BoxGeometry(w,d.length(),w).translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return[g.translate(a.x,a.y,a.z),"#ffffff",{glow:1,grad:0}]};
 for(let i=0;i<6;i++)l.push(bar(at(i,.98,0),at(i,.78,.92),.045),bar(at(i,.78,.92),at(i+1,.78,.92),.045),bar(at(i,.78,.92),new T.Vector3(0,1.22,0),.03));return l});
const iceClear=()=>geo("huIceOut",()=>[[new T.CylinderGeometry(.78,.98,.92,6).translate(0,.46,0),"#dff6ff",{glow:.35,grad:.2}],[new T.ConeGeometry(.78,.3,6).translate(0,1.07,0),"#ffffff",{glow:.5,grad:0}]]);
const ICE=()=>{const g=new T.Group();g.add(NB.outline(mesh(iceSolid(),solid()),.02,"#123a52"),mesh(iceClear(),clear(),false));return g};
/* a rim of ice that stands up where the frozen floor ends */
const RIM=()=>mesh(geo("huIceRim",()=>{const q=NB.rng(11),l=[];for(let i=0;i<26;i++){const a=i*TAU/26+q()*.16,h=.09+q()*.12,d=.94+q()*.07;l.push([new T.ConeGeometry(.022+q()*.018,h,5).translate(0,h/2,0),i%3?"#bfe8f4":"#ffffff",{p:[sin(a)*d,0,cos(a)*d],r:[cos(a)*.35,q()*3,-sin(a)*.35],glow:.4,grad:.2}])}return l}),solid(),false);
/* the mirror that shows a demon as he is: eight gold sides with eight signs round a bright disc, face to +z */
const MIRROR=()=>{const g=new T.Group();g.add(inked("huMirror",()=>[[new T.CylinderGeometry(1,1,.14,8),"#c8963a",{r:[PI/2,PI/8,0],glow:.15}],[new T.CylinderGeometry(.9,.9,.17,8),"#7a4a1c",{r:[PI/2,PI/8,0]}],[new T.TorusGeometry(.6,.055,7,28),"#f0c65a",{p:[0,0,.09],glow:.5}],...[0,1,2,3,4,5,6,7].flatMap(i=>{const a=i*TAU/8;return[0,1,2].flatMap(j=>{const d=.7+j*.075,cut=(i>>j)&1;return(cut?[-.075,.075]:[0]).map(s=>[new T.BoxGeometry(cut?.1:.26,.04,.03),"#ffe39a",{p:[sin(a)*d+cos(a)*s,cos(a)*d-sin(a)*s,.1],r:[0,0,-a],glow:.7,grad:0}])})}),[new T.TorusGeometry(.12,.035,6,14),"#c8963a",{p:[0,1.05,0],glow:.3}]],.03));
 const f=mesh(geo("huMirFace",()=>[[new T.CylinderGeometry(.56,.56,.05,28),"#fff6d8",{r:[PI/2,0,0],p:[0,0,.09],glow:1.25,grad:0}]]),solid(),false);g.add(f);return g};
/* a clay jar with a paper seal; the fuse burns blue */
const JAR=()=>{const g=new T.Group();g.add(inked("huJar",()=>[[new T.LatheGeometry([[.01,0],[.24,.02],[.36,.2],[.37,.38],[.25,.56],[.17,.62],[.2,.7],[.12,.71]].map(p=>new T.Vector2(...p)),12),"#5d4a42"],[new T.CylinderGeometry(.17,.17,.05,12),"#d8c08a",{p:[0,.7,0]}],[new T.BoxGeometry(.2,.26,.03),"#f0e2ba",{p:[0,.34,.36],r:[-.15,0,0],glow:.25,grad:0}],[new T.BoxGeometry(.05,.18,.035),"#2f4fae",{p:[0,.34,.375],r:[-.15,0,0],glow:.4,grad:0}],[new T.TorusGeometry(.35,.03,6,16),"#c9963f",{p:[0,.42,0],r:[PI/2,0,0],glow:.2}],[new T.CylinderGeometry(.018,.018,.2,5),"#e8d8b0",{p:[.03,.8,0],r:[0,0,-.3]}]],.028));
 const s=mesh(geo("huSpark",()=>[[new T.OctahedronGeometry(.1),"#dff0ff",{glow:2,grad:0}],[new T.OctahedronGeometry(.16),"#58a6ff",{glow:.9,grad:0,s:[.5,1.3,.5]}]]),solid(),false);s.position.set(.06,.95,0);g.add(s);g.userData.spark=s;return g};
/* a hound of moonlight in two moments of the gallop */
const pack=k=>geo("huPack"+k,()=>{const c="#f4faff",d="#c2dcf6",s=k?1:-1,l=[[new T.SphereGeometry(.2,10,8),c,{p:[0,.62,.2],s:[.75,1,1.35],glow:.5}],[new T.SphereGeometry(.15,9,7),c,{p:[0,.63+.04*s,-.14],s:[.72,.85,1.6],glow:.45}],[new T.SphereGeometry(.16,9,7),d,{p:[0,.6,-.42],s:[.8,1.05,1.05],glow:.45}],[new T.CylinderGeometry(.07,.11,.36,8),c,{p:[0,.82,.47],r:[.85,0,0],glow:.5}],[new T.SphereGeometry(.105,9,7),c,{p:[0,.96,.64],s:[.8,.85,1.1],glow:.55}],[new T.ConeGeometry(.065,.34,7),c,{p:[0,.93,.83],r:[PI/2+.08,0,0],glow:.55}]];
 for(const x of[1,-1]){l.push([new T.ConeGeometry(.045,.2,5),d,{p:[x*.07,1.04,.53],r:[-1.1,0,x*.5],glow:.45}],[new T.SphereGeometry(.022,6,5),"#ffe9a0",{p:[x*.07,.98,.71],glow:2}]);const f=k?.95-.12*x:-.35+.2*x,b=k?-.95+.1*x:.45-.2*x;
  l.push([new T.CylinderGeometry(.045,.024,.56,6).translate(0,-.28,0),c,{p:[x*.1,.56,.3],r:[-f,0,0],glow:.45}],[new T.CylinderGeometry(.055,.022,.58,6).translate(0,-.29,0),d,{p:[x*.1,.58,-.44],r:[-b,0,0],glow:.4}])}
 l.push([new T.ConeGeometry(.035,.62,6).translate(0,.31,0),d,{p:[0,.66,-.56],r:[-1.25-.15*s,0,0],glow:.4}]);return l});
const GHOST=()=>{const root=new T.Group(),in_=new T.Group(),m=[0,1].map(k=>{const o=NB.outline(mesh(pack(k),solid(),false),.02);in_.add(o);return o});root.add(in_);let t=NB.rand(0,3),b=0;return{root,play(n){if(/attack|leap/.test(n))b=.25},hit(){},appear(){},dispose(){NB.disposeTree(root)},socket(n,v){return v.set(root.position.x,.9,root.position.z)},update(dt,e){t+=dt;b=Math.max(0,b-dt);const q=t*3.1%1,k=e.moving>.5?q<.5:b>0;m[0].visible=!k;m[1].visible=!!k;in_.position.y=e.moving>.5?Math.abs(sin(q*TAU))*.16:0;in_.rotation.x=e.moving>.5?sin(q*TAU)*.14:b>0?-.35*b*4+.2:0;const s=e.alive?Math.min(1,(e.age=(e.age||0)+dt)*5)*Math.min(1,(e.life||9)*3):Math.max(0,1-(e.deadT||0)*4);in_.scale.setScalar(Math.max(.01,1.12*s))}}};
/* a model that sits on a foe for as long as on() says so */
const cling=(t,obj,dur,up,end)=>prop(obj,{dur,end,update(p,dt){return t.alive&&!t.gone?up(p,dt):false}});

/* ================= Z: the river freezes ================= */
function freeze(h,e,sec,ab){
  const s=C.control(e,"freeze",sec,{src:h});if(e.boss){C.status(e,"hunter_wade",{src:h,dur:2.5});return}if(!s||s.id!=="freeze"||e.iced&&!e.iced.gone)return;
  const o=ICE(),r=Math.max(.72,e.r*1.45),y=Math.max(1.1,(e.h||1.8)*.82);o.rotation.y=NB.rand(0,6);fx.burst(e.x,.6,e.z,{school:"rime",n:9,speed:4,size:.15,up:4});
  e.iced=cling(e,o,9,p=>{const f=ease(p.t*7),c=C.has(e,"freeze");o.position.set(e.x,e.y||0,e.z);o.scale.set(r*f,y*f,r*f);if(c&&c.t<.35)o.position.x+=sin(p.t*70)*.035;return!!c},()=>shatter(h,e,ab));
}
function shatter(h,e,ab){
  const x=e.x,z=e.z;e.iced=null;fx.burst(x,.9,z,{school:"glass",n:12,speed:6,size:.18,up:5});fx.burst(x,.5,z,{school:"rime",n:8,speed:4,size:.14});sfx("glassBreak",x,{vol:.5,pitch:1.2});
  if(!rank("hu_thin")||!h.alive)return;const r=2.5*area(h);fx.explode(x,z,r*.8,{school:"rime",dur:.4});fx.ring(x,z,r,{school:"glass",dur:.3});sfx("glassShot",x,{pitch:.7});NB.render.shake(.2);around(h,x,z,2.5,V("hu_thin"),{school:"rime",ability:ab,knock:5});
}
const Z={id:"hunter_ice",kind:"control",name:"The River Freezes",icon:{glyph:"shard",school:"rime"},school:"rime",cd:14,range:10,lock:.52,wind:.27,move:.15,anim:"hu_floor",
 desc:"He shoots the floor, and it turns to ice.\nFoes nearby are frozen for 2.5 seconds. Kings only stagger.",
 use(h,aim,ab){
  const t=near(h,aim,11,5),q=t?{x:t.x,z:t.z}:aim.clamp(8),R=4.8*area(h),far=rank("hu_winter")?6:0;fx.beam(h.x,1.4,h.z,q.x,.1,q.z,{school:"rime",w:.2,dur:.22});sfx("bowGold",h.x,{pitch:.8});sfx("ctlFreeze",q.x,{pitch:.9,vol:1.1});sfx("slam",q.x,{vol:.5,pitch:1.4});
  fx.explode(q.x,q.z,R*.5,{school:"rime",dur:.45});fx.ring(q.x,q.z,R,{school:"rime",dur:.55,fill:true});lit(q.x,q.z,"rime",34,.4,12);NB.hitstop(.05);NB.render.shake(.32);
  const s=huShaft(),rim=RIM(),stay=far||2.7;s.rotation.set(1.25,0,-.25,"ZXY");s.scale.setScalar(.8);prop(s,{dur:stay,update(p){s.position.set(q.x,-.1-Math.max(0,p.t-stay+.4)*4,q.z)}});
  prop(rim,{dur:stay+.1,update(p){const k=ease(p.t*4),o=Math.min(1,(p.dur-p.t)*4);rim.position.set(q.x,(1-o)*-.8,q.z);rim.scale.set(R*Math.min(1,.2+.8*k),R*.9*k*o+.01,R*Math.min(1,.2+.8*k))}});
  const was=new Set();C.zone({src:h,x:q.x,z:q.z,r:R,dur:stay,every:.25,school:"rime",visual:"frost",delay:far?.6:99,onTick(l){if(!far)return;for(const e of was)if(!l.includes(e))was.delete(e);for(const e of l){if(!was.has(e)){was.add(e);freeze(h,e,1.4,ab)}else C.status(e,"chill",{src:h,dur:.6})}}});
  for(const e of C.circle("hero",q.x,q.z,R)){was.add(e);C.after(Math.min(.25,Math.hypot(e.x-q.x,e.z-q.z)/26),()=>{if(e.alive&&!e.gone){extra(h,e,30,{school:"rime",ability:ab});freeze(h,e,2.5,ab)}})}
 }};

/* ================= X: he is a hawk for a moment ================= */
const X={id:"hunter_hawk",kind:"self",name:"Hawk Shape",icon:{glyph:"wing",school:"gale"},school:"gale",cd:14,range:0,lock:.8,move:0,keepFace:true,anim:"leap",
 desc:"Turn into a hawk and fly off. Nothing can hit you.\nThen for 6 seconds heavy attacks are critical and you attack 30% faster.",
 use(h){
  const mv=NB.input.move,go=Math.hypot(mv.x,mv.z)>.1,t=NB.lock&&NB.lock.alive?NB.lock:seen(h.x,h.z,14);let a=go?Math.atan2(mv.x,mv.z):t?NB.ang(t,h):h.face+PI,x1=h.x,z1=h.z;
  /* the furthest free spot in that direction, or a little to the side of it */
  out:for(const D of[8,6.5,5,3.5])for(const d of[0,.45,-.45,.95,-.95,1.6,-1.6]){const x=h.x+sin(a+d)*D,z=h.z+cos(a+d)*D;if(C.onFloor(x,z,.6)&&!C.blocked(x,z,.6)){x1=x;z1=z;a+=d;break out}}
  const T0=.78,x0=h.x,z0=h.z,o=HAWK(),R=h.model.root;o.rotation.order="YXZ";h.vars.hop=0;h.y=0;h.lock=T0;h.inv=Math.max(h.inv,T0+.2);sfx("selfRush",h.x,{pitch:1.15});sfx("gust",h.x,{pitch:1.5,vol:.7});
  fx.burst(x0,1.1,z0,{school:"steel",n:22,speed:6,size:.2,up:4});fx.explode(x0,z0,1.5,{school:"gale",dur:.35});fx.ring(x0,z0,2.2,{school:"gale",dur:.3});for(const e of C.circle("hero",x0,z0,2.6*area(h)))C.status(e,"hunter_wade",{src:h,dur:1.5});
  prop(o,{dur:T0,update(p){if(!h.alive)return false;const k=clamp(p.t/T0,0,1),g=k*k*(3-2*k);R.visible=false;h.x=lerp(x0,x1,g);h.z=lerp(z0,z1,g);h.kx=h.kz=0;const w=sin(p.t*24)*(k<.6?.95:.35);o.position.set(h.x,1+sin(k*PI)*2.4,h.z);o.rotation.set(-.55*cos(k*PI),a,sin(k*TAU)*.5);o.scale.setScalar(1.75*Math.min(1,.35+p.t*7));o.userData.wings[0].rotation.z=w;o.userData.wings[1].rotation.z=-w;if(Math.random()<.3)fx.burst(h.x,o.position.y,h.z,{school:"steel",n:2,speed:1.5,size:.13,up:0})},
   end(){R.visible=true;if(!h.alive)return;h.lock=0;const q=C.free(h.x,h.z,.4);h.x=q.x;h.z=q.z;if(t&&t.alive)h.face=NB.ang(h,t);h.model.play("flip",{dur:.42});openEye(h,6);C.status(h,"hunter_feather",{src:h,dur:6});fx.explode(h.x,h.z,1.8,{school:"gale",dur:.4});fx.burst(h.x,1.2,h.z,{school:"radiant",n:16,speed:6,size:.17});fx.ring(h.x,h.z,2.6,{school:PALE,dur:.35});fx.aura(h,{school:"gale",dur:6,r:.75});sfx("land",h.x);sfx("eye",h.x,{pitch:.9,vol:1.2});lit(h.x,h.z,"radiant",26);NB.render.shake(.16)}});
 }};
NB.on("roomStart",()=>{const h=mine();if(h&&h.model)h.model.root.visible=true});

/* ================= C: the mirror that shows demons ================= */
const Q={id:"hunter_mirror",kind:"weaken",name:"The Demon Mirror",icon:{glyph:"eye",school:"radiant"},school:"radiant",cd:16,range:12,lock:.42,wind:.2,move:.3,anim:"hu_sign",
 desc:"A mirror in the sky shows foes as they are.\nFor 8 seconds foes nearby take 25% more damage and deal 15% less.",
 use(h,aim,ab){
  const t=near(h,aim,14,6),q=t?{x:t.x,z:t.z}:aim.clamp(9),one=rank("hu_face")&&t,R=5*area(h),l=one?[t]:C.circle("hero",q.x,q.z,R).filter(C.sees),m=MIRROR(),D=8,go=NB.ang(h,q),d0=Math.min(1.1,NB.dist(h,q)*.3),mx=h.x+sin(go)*d0,mz=h.z+cos(go)*d0-.3;
  sfx("foeWeak",q.x,{pitch:1.15});sfx("gong",q.x,{pitch:1.4,vol:.6});NB.render.shake(.22);C.zone({src:h,x:q.x,z:q.z,r:one?2:R,dur:.9,every:99,school:"radiant",visual:"light"});m.rotation.order="YXZ";
  prop(m,{dur:1.7,update(p){const k=ease(p.t*3.4),o=clamp((p.dur-p.t)*4,0,1);m.position.set(mx,3.75+(1-k)*2.6+(1-o)*2,mz);m.rotation.set(-.2,NB.wrap(go)*.45+(1-k)*4,0);m.scale.setScalar(Math.max(.01,1.3*Math.min(1,k)*o))}});
  C.after(.2,()=>{if(!h.alive)return;NB.hitstop(.05);lit(mx,mz,"radiant",44,.5,13,3);fx.burst(mx,3.75,mz+.3,{school:"radiant",n:14,speed:5,size:.16,up:1});sfx("eye",q.x,{pitch:1.2,vol:1.1});
   l.forEach((e,i)=>{if(!e.alive||e.gone)return;if(i<9){fx.beam(mx,3.75,mz+.2,e.x,.8,e.z,{school:PALE,w:.34,dur:.5});fx.column(e.x,e.z,{school:PALE,dur:.5,r:.6})}C.status(e,one?"hunter_known":"hunter_seen",{src:h,dur:D});if(i>9)return;
    const s=MIRROR(),k=(one?.5:.34)*Math.max(1,Math.sqrt(e.r/.5));s.rotation.order="YXZ";let g=0;cling(e,s,D+.2,(p,dt)=>{const u=C.has(e,"hunter_seen")||C.has(e,"hunter_known");s.position.set(e.x,(e.y||0)+(e.h||1.8)+.72+sin(p.t*2.4)*.06,e.z);s.rotation.set(LEAN*.7,sin(p.t*1.7)*.55,0);s.scale.setScalar(Math.max(.01,k*Math.min(1,p.t*5)*(u?Math.min(1,u.t*5):1)));if((g-=dt)<=0){g=.55;fx.ring(e.x,e.z,e.r+.55,{school:PALE,dur:.4})}return!!u},
     ()=>{if(!rank("hu_glass")||!h.alive||!e.alive||e.gone)return;const x=e.x,z=e.z;fx.explode(x,z,1.9,{school:"glass",dur:.5});fx.column(x,z,{school:PALE,dur:.35,r:.7});fx.burst(x,2.4,z,{school:"glass",n:18,speed:6,size:.24,up:-3});sfx("glassBreak",x,{pitch:.8,vol:1.1});lit(x,z,"radiant",24);NB.render.shake(.26);extra(h,e,V("hu_glass"),{school:"glass",ability:ab,knock:5})})})});
 }};

/* ================= path 1: the hound and the hawk ================= */
/* the hawk circles above him and comes down on the foe that is meant */
function hawk(h){
  const v=h.vars;if(!rank("hu_hawk")||v.bird&&!v.bird.gone)return;const o=HAWK();o.rotation.order="YXZ";o.scale.setScalar(.82);const P=new T.Vector3(),A=new T.Vector3();let m="fly",w=1.4,t=null,q=0;
  v.bird=prop(o,{dur:1e6,update(p,dt){
    if(h!==NB.hero||!h.alive)return false;const a=p.t*1.25,fx_=h.x+sin(a)*2.4,fz=h.z+cos(a)*1.5-.9,fy=3.3+sin(p.t*2.1)*.18;let beat=sin(p.t*11)*.45;
    if(m==="fly"){const k=1-Math.exp(-7*dt);P.set(lerp(o.position.x||h.x,fx_,k),lerp(o.position.y,fy,k),lerp(o.position.z||h.z,fz,k));o.rotation.set(0,NB.turn(o.rotation.y,a+PI/2,9*dt),-.35);w-=dt*C.mod(h,"haste")*(1+V("hu_family"));
      if(w<=0||v.dive){const u=v.dive||(v.prey&&v.prey.alive&&!v.prey.gone&&C.sees(v.prey)&&NB.dist(h,v.prey)<14?v.prey:seen(h.x,h.z,12));v.dive=null;if(u&&u.alive){t=u;m="dive";q=0;A.copy(o.position);sfx("gust",h.x,{pitch:1.9,vol:.5})}else w=.3}}
    else if(m==="dive"){q+=dt/.26;const k=Math.min(1,q*q),y=(t.h||1.8)+.15;P.set(lerp(A.x,t.x,k),lerp(A.y,y,k),lerp(A.z,t.z,k));o.rotation.set(.75,NB.ang(A,t),0);beat=.95;if(q>=1){m="sit";q=0;if(t.alive&&!t.gone){strike(h,t)}else{m="fly";w=1}}}
    else{q+=dt;if(!t.alive||t.gone||q>.95){m="fly";w=3}const y=(t.h||1.8)+.1;P.set(t.x,y+Math.abs(sin(q*16))*.14,t.z-.05);o.rotation.set(.5*Math.abs(sin(q*16)),NB.turn(o.rotation.y,.5,8*dt),0);beat=sin(p.t*30)*.9}
    o.position.copy(P);o.userData.wings[0].rotation.z=beat;o.userData.wings[1].rotation.z=-beat}});o.position.set(h.x,3,h.z);
}
const strike=(h,t)=>{extra(h,t,V("hu_hawk")*h.mods.minion,{knock:2});C.status(t,"weaken",{src:h,dur:3});const y=(t.h||1.8);fx.burst(t.x,y,t.z,{school:"steel",n:13,speed:6,size:.17});fx.slash(t.x,t.z,NB.rand(0,6),{school:"gale",len:1.5,arc:1.8,heavy:true});sfx("bite",t.x,{pitch:1.5,vol:.8});sfx("arrowHit",t.x,{pitch:1.2,vol:.6});lit(t.x,t.z,"steel",16);NB.render.shake(.1)};
/* a second hound, black, who picks somebody else */
function sister(h){
  const v=h.vars;if(!rank("hu_sister"))return;const q=C.free(h.x+1.1,h.z+.7,.35),hp=Math.round(h.maxHp*.35);
  const b=C.minion({name:"Xiaotian's Sister",type:"burr",sister:true,x:q.x,z:q.z,face:h.face,model:NB.models.pet("burr"),hp,maxHp:hp,r:.36,h:1,mass:.8,speed:8.8,onDeath(){v.sisT=10;v.sis=null},ai(e,dt){const p=v.prey;if((e.look=(e.look||0)-dt)<=0||e.other&&(!e.other.alive||e.other.gone)){e.look=.7;e.other=seen(h.x,h.z,11,p?[p]:[])||p}v.prey=e.other||p;houndAi(e,dt);v.prey=p}});
  b.atk=0;b.bites=0;b.calm=9;b.grow=1;C.status(b,"hunter_pup",{src:b});b.model.root.traverse(o=>{const u=o.material&&o.material.userData.u;if(u&&u.tint)u.tint.value.set("#4e5a78")});v.sis=b;fx.burst(q.x,.5,q.z,{school:"steel",n:10,speed:4,size:.15});
}
NB.on("roomStart",()=>{const h=mine();if(!h)return;h.vars.bird=h.vars.sis=null;h.vars.sisT=0;hawk(h);sister(h)});
NB.on("houndBite",({b,t,big})=>{
  const h=mine();if(!h)return;const g=V("hu_bone");if(g)C.gain(g);
  if(b.sister&&t.alive&&readyOn({id:"hu_sister"},t,6)&&C.control(t,"root",1.2,{src:h})){fx.ring(t.x,t.z,t.r+.7,{school:"steel",dur:.35});fx.burst(t.x,.3,t.z,{school:"steel",n:8,speed:3,size:.14});sfx("growl",t.x,{vol:.5,pitch:1.4})}
  if(big&&rank("hu_family")>2)aimUp(h,1);
  if(big&&rank("hu_whirl")){const n=V("hu_whirl")*(b.sister?.6:1)*h.mods.minion;b.model.play("leap",{dur:.3});for(let i=0;i<3;i++)fx.slash(b.x,b.z,b.face+i*TAU/3,{school:"steel",len:2.3,arc:2.1,heavy:i===0});fx.ring(b.x,b.z,2.7,{school:"steel",dur:.3});sfx("swingHeavy",b.x,{pitch:1.3,vol:.7});sfx("bite",b.x,{pitch:.8});NB.render.shake(.14);around(h,b.x,b.z,2.7,n,{knock:4})}
  if(b.tall>0){const n=V("hu_horse")*h.mods.minion;fx.explode(t.x,t.z,1.8,{school:"steel",dur:.3});fx.ring(t.x,t.z,2.5,{school:"steel",dur:.25});sfx("slam",t.x,{vol:.45,pitch:1.2});sfx("bite",t.x,{pitch:.6,vol:.9});NB.render.shake(.2);for(const e of around(h,t.x,t.z,2.5,n,{knock:5}))C.taunt(e,b,2)}
});
/* one ghost of the pack: runs, bites, looks for the next */
function ghostAi(e,dt){
  const h=NB.hero;C.halt(e);if(!h)return;e.atk-=dt;e.look-=dt;if(!e.t0||!e.t0.alive||e.t0.gone||e.look<=0){e.look=1.6;const l=C.foesOf("hero").filter(f=>C.sees(f)&&NB.dist(f,h)<16).sort((a,b)=>NB.dist(a,e)-NB.dist(b,e));e.t0=l.length?l[e.seat%Math.min(l.length,3)]:null}
  const t=e.t0;if(!t){const a=e.seat*TAU/5+NB.time*.8,x=h.x+sin(a)*2.3,z=h.z+cos(a)*2.3;if(Math.hypot(x-e.x,z-e.z)>.4){C.moveTo(e,x,z);e.face=NB.ang(e,{x,z})}return}
  const d=NB.dist(e,t)-t.r-.35;e.face=NB.turn(e.face,NB.ang(e,t),14*dt);if(d>.25){C.moveTo(e,t.x,t.z);return}if(e.atk>0)return;e.atk=.75/(1+V("hu_family"));e.model.play("attack1");
  C.after(.08,()=>{if(!t.alive||!NB.hero)return;extra(NB.hero,t,V("hu_kennel")*NB.hero.mods.minion,{school:"spirit"});fx.slash(t.x,t.z,e.face,{school:"spirit",len:1.1,arc:1.5});sfx("bite",t.x,{vol:.35,pitch:1.25})});
}
function kennel(h){sfx("hound",h.x,{pitch:.8,vol:1.4});sfx("hound",h.x,{pitch:1.15});for(let i=0;i<5;i++){const a=i*TAU/5+.4,x=h.x+sin(a)*1.9,z=h.z+cos(a)*1.9;C.minion({name:"Hound of the Pack",type:"packhound",seat:i,x,z,face:a,model:GHOST(),hp:999,maxHp:999,r:.3,h:1,speed:10.5,dur:10,atk:.2*i,look:0,untargetable:true,ghost:true,ai:ghostAi});fx.column(x,z,{school:"spirit",dur:.45,r:.45});fx.burst(x,.7,z,{school:"spirit",n:10,speed:4,size:.16,up:3})}}

/* ================= path 2: one arrow ================= */
/* hold to draw: the longer, the bigger */
const LONG=[300,560,900];
function longDraw(h,aim,ab){
  const c=h.cast;if(!c)return;const o=huShaft(),e=EYE(),g=new T.Group();g.add(o,e);let r=0;sfx("bow",h.x,{pitch:.6});
  prop(g,{dur:9,update(p){if(h.cast!==c||!h.alive)return false;const k=ab.rank||1,a=h.face,S=[1.15,1.75,2.5][k-1];p.s=NB.damp(p.s??.3,S,12,1/60);o.rotation.set(0,a,0);o.position.set(h.x+sin(a)*(1.1+.8*p.s),1.35,h.z+cos(a)*(1.1+.8*p.s));o.scale.setScalar(p.s);e.position.set(h.x,2.85,h.z);e.scale.setScalar(.55+.22*k);e.userData.open(k/3);
   if(k!==r){r=k;const L=reach(h.x,h.z,a,19);sfx("rank",h.x,{pitch:.8+.2*k});fx.ring(h.x,h.z,1+.55*k,{school:k>2?"radiant":"steel",dur:.35});lit(h.x,h.z,k>2?"radiant":"steel",12+8*k);fx.beam(h.x+sin(a)*2,.12,h.z+cos(a)*2,h.x+sin(a)*L,.12,h.z+cos(a)*L,{school:PALE,w:.05+.05*k,dur:.5});if(k>2)NB.render.shake(.14)}}});
}
function longShot(h,aim,ab){
  const k=ab.rank||1,a=aim.ang,s=sin(a),z=cos(a),L=reach(h.x,h.z,a,19),W=[1.5,2.1,3][k-1]*area(h),sp=[.9,1,1][k-1],sure=isTrue(h,ab),o=huShaft(),V0=62,m=mouth(h,a,1),x0=h.x,z0=h.z,S=[1.3,2,3][k-1]*sp;
  sfx("bowHeavy",h.x,{pitch:1.05-.2*k,vol:1.1+.2*k});sfx("gust",h.x,{pitch:1.3-.2*k});if(k>2)sfx("deep4",h.x);fx.ring(m.x,m.z,1.2+.5*k,{school:PALE,dur:.3});lit(m.x,m.z,"radiant",18+12*k,.35,10);h.kx-=s*(3+4*k);h.kz-=z*(3+4*k);NB.hitstop(.03*k);NB.render.shake(.2*k);
  for(const y of k>1?[.12,1.3]:[.12])fx.beam(m.x,y,m.z,h.x+s*L,y,h.z+z*L,{school:y<1?PALE:"steel",w:y<1?.1+.05*k:.18+.17*k,dur:.35+.08*k});
  prop(o,{dur:L/V0+.05,update(p){const d=1.4+1.3*S+p.t*V0;o.rotation.set(0,a,0);o.position.set(x0+s*d,1.25,z0+z*d);o.scale.setScalar(S)}});for(let i=1;i<=k*2+1;i++){const d=i*L/(k*2+2);C.after(d/V0,()=>{fx.ground(x0+s*d,z0+z*d,.7+.25*k,{school:"steel",dur:3});fx.burst(x0+s*d,.4,z0+z*d,{school:"steel",n:5+2*k,speed:6,size:.17,up:4})})}
  huClear(h,ab,p=>{const u=p.x-x0,w=p.z-z0,d=u*s+w*z;return d>0&&d<L&&Math.abs(u*z-w*s)<W});
  for(const e of C.line("hero",x0,z0,a,L,W))C.after(NB.dist(e,{x:x0,z:z0})/V0,()=>{if(!e.alive||e.gone)return;h.vars.prey=e;C.damage(h,e,LONG[k-1],{school:"steel",ability:ab,knock:4+3*k,from:{x:x0,z:z0},forceCrit:sure});fx.explode(e.x,e.z,.9+.4*k,{school:k>2?"radiant":"steel",dur:.35});sfx("arrowHit",e.x,{pitch:.9-.15*k,vol:1.2});
    if(k>2&&e.alive&&C.control(e,"root",1.6,{src:h})&&!e.boss){const q=huShaft();q.rotation.order="YXZ";q.scale.setScalar(.75);cling(e,q,1.6,p=>{q.position.set(e.x+s*.3,.55,e.z+z*.3);q.rotation.set(.75,a,0);return p.t<.3||!!C.has(e,"root")})}});
}
/* the third eye burns what the aimed blow has struck */
NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="hunter"||e.src!==h||!e.ability||e.tgt.team!=="foe"||e.kind==="echo"||!rank("hu_burn")||slotOf(e)!==1||!isSure(h,e.ability)||!readyOn({id:"hu_burn"},e.tgt,.6))return;const t=e.tgt;
  if(h.vars.aim<1)aimUp(h,1);C.after(.16,()=>{if(!t.alive||t.gone||!h.alive)return;fx.beam(h.x,2.8,h.z,t.x,.9,t.z,{school:PALE,w:.42,dur:.3});fx.explode(t.x,t.z,1.2,{school:"radiant",dur:.35});sfx("eye",t.x,{pitch:.8,vol:.8});sfx("beam",t.x,{vol:.7});lit(t.x,t.z,"radiant",24);NB.render.shake(.14);C.damage(h,t,V("hu_burn"),{school:"radiant",kind:"echo"})})});

/* ================= path 3: jars and the long blade ================= */
/* o: r reach, n damage, arm: seconds until it can go off, fuse: goes off by itself after so many seconds, near: goes off when somebody steps close */
function jar(h,x,z,o){
  const g=JAR(),s=g.userData.spark,x0=h.x,z0=h.z,fly=o.fly||0;let b=0;
  return prop(g,{dur:o.near?14:o.fuse+.05,update(p,dt){
    const k=fly?Math.min(1,p.t/fly):1;g.position.set(lerp(x0,x,k),sin(k*PI)*1.9*(fly?1:0),lerp(z0,z,k));g.rotation.set(k<1?k*TAU:0,p.t<fly?p.t*5:.4+x,0);const w=b?1+.25*sin(b*50):1;g.scale.setScalar(1.15*w*Math.min(1,.4+p.t*6));s.scale.setScalar(.8+.5*Math.abs(sin(p.t*19)));if(k<1)return;if(!p.down){p.down=true;sfx("glassShot",x,{vol:.35,pitch:.7});fx.ring(x,z,.9,{school:"ember",dur:.25})}
    if(!b&&(o.near?p.t>fly+(o.arm||.15)&&C.foesOf("hero").some(e=>Math.hypot(e.x-x,e.z-z)<1.25+e.r):p.t>=o.fuse-.12))b=1e-6;if(b){b+=dt;if(b>=(o.lag||.12)){burst(h,x,z,o);return false}}}});
}
function burst(h,x,z,o){if(!h.alive)return;const R=o.r*area(h);fx.explode(x,z,R,{school:"ember",dur:.5});fx.ring(x,z,R,{school:"gale",dur:.3});fx.burst(x,.6,z,{school:"steel",n:14,speed:8,size:.2,up:6});fx.ground(x,z,R*.6,{school:"steel",dur:4});lit(x,z,"ember",34,.3,9);sfx("slam",x,{pitch:1.1,vol:.9});sfx("fire",x,{pitch:.7});sfx("glassBreak",x,{pitch:.6,vol:.6});NB.hitstop(o.soft?.012:.04);NB.render.shake(o.soft?.15:.36);around(h,x,z,o.r,o.n,{school:"ember",ability:o.ab,knock:o.lift?0:7,forceCrit:o.sure},e=>{if(o.lift)C.control(e,"lift",.85,{src:h,high:2})})}
/* light blows with the long blade when somebody stands close; as a giant nearly always */
const giant=h=>!!C.has(h,"hunter_giant");
const bladeOn=(h,c)=>{const g=giant(h);if(!g&&!rank("hu_blade"))return null;const r=g?6:3.5,t=c.target;if(t&&t.alive&&NB.dist(h,t)-t.r<r)return t;return seen(h.x,h.z,g?4:2.2)};
const BL={L:["heavy2",50,3.4,1.75,-1.75],LL:["rise",50,3.4,-1.75,1.75],LLL:["whirl",90,6.3,3.4,-3.4]};
for(const key in BL){
  const m=NB.forms.hunter.moves[key],[an,n,arc,a0,a1]=BL[key],use=m.use,an0=m.anim;
  m.anim=(h,ab,c)=>{const t=c.blade=bladeOn(h,c);if(t)h.face=NB.ang(h,t);return t?an:an0};
  m.start=(h,aim,ab,c)=>{if(!c.blade)return;const a=h.face,g=giant(h),o=huBlade(),S=g?1.75:1;o.rotation.order="YXZ";sfx(g?"swingHeavy":"swing",h.x,{pitch:g?.6:.85});prop(o,{dur:.34,update(p){const f=clamp((p.t-.02)/.2,0,1),q=f*f*(3-2*f);o.position.set(h.x,g?1.5:1.05,h.z);o.rotation.set(PI/2-(g?.18:.05),a+lerp(a0,a1,q),0);o.scale.setScalar(Math.max(.01,.86*S*Math.min(1,p.t*14)*Math.min(1,(.34-p.t)*11)))}})};
  m.use=function(h,aim,ab,c){
    if(!c.blade)return use.call(this,h,aim,ab,c);const g=giant(h),a=h.face,R=(g?6:3.7)*area(h),D=n*(g?1.5:1);huClear(h,ab,p=>Math.hypot(p.x-h.x,p.z-h.z)<R+.4&&(arc>6||Math.abs(NB.wrap(NB.ang(h,p)-a))<arc/2));
    const l=arc>6?C.circle("hero",h.x,h.z,R):C.cone("hero",h.x,h.z,a,arc,R);for(const e of l){huHit(h,e,D,ab,{knock:g?6:3,from:h});O.steady(h,e);fx.burst(e.x,1.1,e.z,{school:"steel",n:7,speed:6,size:.14})}
    fx.slash(h.x,h.z,a,{school:"steel",len:R,arc:Math.min(arc,5.6),dir:a0>0?1:-1,heavy:arc>6||g});if(arc>6)fx.slash(h.x,h.z,a+PI,{school:"steel",len:R,arc:3,dir:a0>0?1:-1});if(l.length){sfx("hitSteel",h.x,{vol:.8,pitch:g?.7:1.05});NB.hitstop(g?.05:.025);NB.render.shake(g?.3:.13)}
  };
}
/* he shook himself and stood as tall as a mountain */
function grow(h,sec){
  C.status(h,"hunter_giant",{src:h,dur:sec});sfx("staffGrow",h.x,{pitch:.5,vol:1.5});sfx("bossSlam",h.x,{vol:.8});fx.explode(h.x,h.z,3.6,{school:"steel",dur:.6});fx.ring(h.x,h.z,4.6,{school:PALE,dur:.6});lit(h.x,h.z,"radiant",40,.5,14,3);NB.render.shake(.6);const o=new T.Group(),R=h.model.root;
  prop(o,{dur:sec+1.2,update(p,dt){const on=giant(h);p.k=NB.damp(p.k??1,on?1.85:1,on?9:12,dt);if(R.visible)R.scale.setScalar(p.k);return on||p.k>1.02},end(){R.scale.setScalar(1);if(h.alive){fx.ring(h.x,h.z,2.4,{school:"steel",dur:.4});sfx("staff",h.x,{pitch:.8})}}});
}
NB.on("roomStart",()=>{const h=mine();if(h&&h.model){h.model.root.scale.setScalar(1);C.cleanse(h,"hunter_giant")}});

/* ================= what grows from the fourth row on ================= */
const RN=NB.kit.run,LOW={feather:390,herd:300,cut:190,sky:1050},heavy=e=>direct(e)&&e.kind!=="second"&&slotOf(e)===1;
/* what a later node adds to the text of The River Freezes, also when the ice of the third path has rewritten it */
const TAIL={hu_splinter:v=>`\nA heavy attack on a frozen foe breaks the ice: five splinters fly at other foes for ${NB.n(v)} each.`,hu_slide:()=>"\nThe blocks of ice slide away from you and stay frozen for another second."},iceTail=()=>["hu_splinter","hu_slide"].filter(i=>rank(i)).map(i=>TAIL[i](i==="hu_splinter"?V(i):0)).join("");
NB.defStatus("hunter_fed",{name:"Fed by Hand",desc:"Bites faster.",glyph:"bone",school:"steel",dur:1e6,harmful:false,mods:{get haste(){return 1+V("hu_family")}}});
NB.defStatus("hunter_notyet",{name:"Not Yet",desc:"The next aimed heavy attack hits harder.",glyph:"eye",school:"radiant",dur:20,maxStacks:8,harmful:false});
const beasts=h=>[h.vars.burr,h.vars.sis].filter(b=>b&&b.alive&&!b.gone);
/* the hound goes where the arrow went; then(e) is called when he is there */
const sic=(h,b,t,then,dur)=>{if(b.leap||b.busyHerd)return false;b.sore=false;h.vars.prey=t;fx.trail(b,{school:"steel",dur:.3});leapAt(b,t,e=>{b.atk=.35;b.model.play("attack1",{dur:.3});if(!e.alive||e.gone)return;huFang(e,b.face,true);then(e)},dur);return true};
/* seven hawks come down behind him */
function flock(h,n,dmg){const l=C.circle("hero",h.x,h.z,15).filter(C.sees);if(!l.length)return;for(let i=0;i<n;i++)C.after(i*.09,()=>{let t=l[i%l.length];if(!t.alive||t.gone)t=seen(h.x,h.z,15);if(!t||!h.alive)return;const o=HAWK(),a=NB.rand(TAU),x0=t.x+sin(a)*5,z0=t.z+cos(a)*4-1.5,w=o.userData.wings;let done=false;o.rotation.order="YXZ";sfx("gust",t.x,{pitch:1.7+.1*i,vol:.4});
  prop(o,{dur:.62,update(p){const k=p.t/.28,u=Math.max(0,p.t-.28)/.34,y=(t.h||1.8)*.7;if(k<1){const q=k*k;o.position.set(lerp(x0,t.x,q),lerp(5.5,y,q),lerp(z0,t.z,q));o.rotation.set(.8,Math.atan2(t.x-x0,t.z-z0),0);w[0].rotation.z=.9;w[1].rotation.z=-.9}else{if(!done){done=true;if(t.alive&&!t.gone&&h.alive){extra(h,t,dmg*h.mods.minion,{knock:2});fx.slash(t.x,t.z,a,{school:"gale",len:1.7,arc:1.8,heavy:true});fx.burst(t.x,y,t.z,{school:"steel",n:9,speed:6,size:.15});sfx("bite",t.x,{pitch:1.5,vol:.6});NB.render.shake(.06)}}o.position.set(o.position.x-sin(a)*.16,y+5*u*u,o.position.z-cos(a)*.16);o.rotation.x=-.7;const f=sin(p.t*50)*.8;w[0].rotation.z=f;w[1].rotation.z=-f}o.scale.setScalar(1.05*Math.min(1,p.t*9)*Math.min(1,(.62-p.t)*8)+.01)}})})}
/* the hound runs a ring round the foes and drives them together */
function herd(h,b,dmg){const p=h.vars.prey&&h.vars.prey.alive&&!h.vars.prey.gone&&NB.dist(h,h.vars.prey)<13?h.vars.prey:seen(h.x,h.z,12);if(!p||b.leap)return false;const l=C.circle("hero",p.x,p.z,5.5);let x=0,z=0;for(const e of l){x+=e.x/l.length;z+=e.z/l.length}
  const ai=b.ai,R=3.7*area(h),a0=NB.ang({x,z},b),got=new Set(),D=1.05,X0=b.x,Z0=b.z;b.ai=()=>C.halt(b);b.busyHerd=true;b.ghost=true;b.sore=false;let tk=0,k0=0;sfx("hound",b.x,{pitch:.9,vol:1.1});fx.ring(x,z,R,{school:"steel",dur:.5});const old=b.speed;
  const bite=e=>{got.add(e);if(!e.alive||e.gone||!h.alive)return;extra(h,e,dmg*h.mods.minion,{knock:0});huFang(e,b.face,true);sfx("bite",e.x,{vol:.5,pitch:1+.06*got.size});fx.burst(e.x,.7,e.z,{school:"steel",n:7,speed:5,size:.15});NB.emit("houndBite",{b,t:e,big:false})};
  const back=()=>{b.ai=ai;b.busyHerd=false;b.ghost=false;b.atk=.3};
  prop(new T.Group(),{dur:D,end:back,update(q,dt){if(!b.alive||b.gone||!h.alive)return false;const k=Math.min(1,q.t/D),a=a0+TAU*1.2*k,u=Math.min(1,q.t*7),s=C.free(lerp(X0,x+sin(a)*R,u),lerp(Z0,z+cos(a)*R,u),.35),dx=s.x-b.x,dz=s.z-b.z;b.face=Math.atan2(dx,dz);b.x=s.x;b.z=s.z;b.y=.35*Math.abs(sin(q.t*13));b.model.play("run");if((tk-=dt)<=0){tk=.07;fx.burst(b.x,.15,b.z,{school:"steel",n:4,speed:2.5,size:.2,up:1.5});for(const e of C.circle("hero",x,z,R+1.6))NB.kit.close.haul(e,x,z,.9,.4)}
    for(const e of C.circle("hero",b.x,b.z,1.7))if(!got.has(e))bite(e);if(k>=1&&!k0){k0=1;for(const e of C.circle("hero",x,z,R))if(!got.has(e))bite(e);fx.ring(x,z,1.6,{school:"steel",dur:.3})}}});return true}
/* wait for the hound to arrive with what he carries */
const onLand=(h,f)=>{const b=h.vars.burr,L=b&&b.leap;if(!L)return null;const g=L.land;L.land=t=>{g(t);if(h.alive)f(b,t)};return b};
/* a hole he has dug: whoever steps in is busy for a while */
const HOLE=()=>mesh(geo("huHole",()=>{const q=NB.rng(3),l=[[new T.CircleGeometry(1,22),"#1b1410",{r:[-PI/2,0,0],p:[0,.02,0],grad:0}],[new T.RingGeometry(.62,1.02,22),"#3b2a1e",{r:[-PI/2,0,0],p:[0,.03,0],grad:0}]];for(let i=0;i<20;i++){const a=i*TAU/20+q()*.2,r=.13+q()*.1;l.push([new T.DodecahedronGeometry(r,0),i%3?"#6b4c34":"#8a6444",{p:[sin(a)*1.05,.04,cos(a)*1.05],r:[q()*3,q()*3,0]}])}return l}),solid());
function dig(h,x,z){const R=2.6*area(h),o=HOLE(),was=new Set();sfx("stamp",x,{pitch:.8});sfx("rake",x,{pitch:.8,vol:.7});fx.burst(x,.4,z,{school:"steel",n:22,speed:6,size:.28,up:7});prop(o,{dur:5,update(p){const k=ease(p.t*5)*Math.min(1,(5-p.t)*4);o.position.set(x,0,z);o.scale.set(R*k+.01,k+.01,R*k+.01)}});
  C.zone({src:h,x,z,r:R*.92,dur:4.8,every:.2,delay:.15,school:"hollow",visual:"ink",onTick(l){for(const e of l){if(was.has(e)||e.flying)continue;was.add(e);if(C.control(e,"stun",1.5,{src:h})&&!e.boss){C.lift(e,.5,.3);sfx("stamp",e.x,{pitch:1.3,vol:.5});fx.burst(e.x,.3,e.z,{school:"steel",n:8,speed:4,size:.2,up:4})}else if(e.boss)C.status(e,"hunter_wade",{src:h,dur:1.5})}}})}
/* frozen foes slide over the floor like curling stones */
function slide(h,x,z){for(const e of C.circle("hero",x,z,5.6*area(h))){const f=C.has(e,"freeze");if(!f||e.boss||e.fixed)continue;f.t+=1;f.dur+=1;const a=NB.ang(h,e),x0=e.x,z0=e.z;let D=0;for(let d=.6;d<=6;d+=.6){if(!C.onFloor(x0+sin(a)*d,z0+cos(a)*d,e.r+.1)||C.blocked(x0+sin(a)*d,z0+cos(a)*d,e.r))break;D=d}if(D<.6)continue;sfx("glassShot",x0,{pitch:.7,vol:.5});let tk=0;
  prop(new T.Group(),{dur:.75,update(p,dt){if(!e.alive||e.gone||!C.has(e,"freeze"))return false;const k=1-Math.pow(1-Math.min(1,p.t/.72),2.4);e.x=x0+sin(a)*D*k;e.z=z0+cos(a)*D*k;e.kx=e.kz=0;if((tk-=dt)<=0){tk=.06;fx.burst(e.x,.1,e.z,{school:"rime",n:3,speed:2,size:.13,up:1.5})}}})}}
/* splinters of a broken block */
const splinters=(h,t,n)=>{C.cleanse(t,"freeze");sfx("glassBreak",t.x,{pitch:1.1});fx.burst(t.x,1,t.z,{school:"glass",n:16,speed:8,size:.2,up:3});NB.render.shake(.12);const l=C.circle("hero",t.x,t.z,9).filter(e=>e!==t&&C.sees(e)).sort((a,b)=>NB.dist(a,t)-NB.dist(b,t));if(!l.length){C.after(.1,()=>{if(t.alive)extra(h,t,n*2,{school:"rime"})});return}
  for(let i=0;i<5;i++){const q=l[i%l.length];C.shoot({src:h,x:t.x,z:t.z,ang:NB.ang(t,q)+(i-2)*.4,speed:21,r:.3,range:13,homing:14,target:q,hits:[t],school:"rime",visual:"shard",onHit(e){extra(h,e,n,{school:"rime",knock:1});fx.burst(e.x,1.1,e.z,{school:"glass",n:7,speed:5,size:.14});sfx("glassShot",e.x,{vol:.35,pitch:1.3})}})}};
/* an arrow as long as a ship */
function skyArrow(h,t){const q={x:t.x,z:t.z},o=huShaft(),W=.34,R=4.2;o.rotation.order="ZXY";sfx("bowHeavy",h.x,{pitch:.5,vol:1.2});sfx("gust",q.x,{pitch:.6});fx.ring(q.x,q.z,R*area(h),{school:PALE,dur:W});
  prop(o,{dur:1.5,update(p){if(p.t<W&&t.alive&&!t.gone){q.x=t.x;q.z=t.z}const k=Math.min(1,p.t/W);o.position.set(q.x-(1-k)*4,(1-k)*17-.15,q.z);o.rotation.set(PI/2-.1,0,-.24);o.scale.setScalar(3.4*Math.min(1,(1.5-p.t)*5)+.01)}});
  C.after(W,()=>{if(!h.alive)return;fx.explode(q.x,q.z,R*area(h),{school:"steel",dur:.55});fx.ring(q.x,q.z,R*1.3*area(h),{school:"steel",dur:.4});fx.ground(q.x,q.z,2.4,{school:"steel",dur:5});lit(q.x,q.z,"radiant",50,.45,13);sfx("slam",q.x,{pitch:.7,vol:1.2});sfx("arrowHit",q.x,{pitch:.5,vol:1.3});NB.hitstop(.05);NB.render.shake(.2);around(h,q.x,q.z,R,LOW.sky,{school:"radiant",knock:6})})}
/* one cut of the long blade, all the way round to the front */
function cut(h,t,n){const a=NB.ang(h,t),o=huBlade();h.face=a;o.rotation.order="YXZ";sfx("swingHeavy",h.x,{pitch:1.1});prop(o,{dur:.32,update(p){const f=clamp((p.t-.02)/.18,0,1),q=f*f*(3-2*f);o.position.set(h.x,1.05,h.z);o.rotation.set(PI/2-.05,a+lerp(-1.7,1.7,q),0);o.scale.setScalar(Math.max(.01,.8*Math.min(1,p.t*14)*Math.min(1,(.32-p.t)*11)))}});fx.slash(h.x,h.z,a,{school:"steel",len:3.5,arc:2.8,dir:1,heavy:true});C.after(.08,()=>{if(!h.alive)return;for(const e of C.cone("hero",h.x,h.z,a,3,3.5*area(h)))extra(h,e,n,{knock:16,from:h});sfx("hitSteel",h.x,{vol:.8});NB.render.shake(.14)})}
/* three jars that go round him, and one for everybody who comes too close */
function juggle(h,b){const g=new T.Group(),m=[0,1,2].map(()=>{const j=JAR();g.add(j);return j});b.j=[0,0,0];return prop(g,{dur:1e6,update(p,dt){if(!h.alive||h!==NB.hero)return false;for(let i=0;i<3;i++){b.j[i]=Math.max(0,b.j[i]-dt);const a=p.t*1.7+i*TAU/3,s=b.j[i]>.3?0:1-b.j[i]/.3;m[i].visible=s>0;m[i].position.set(h.x+sin(a)*1.55,.75+.22*sin(p.t*3+i*2),h.z+cos(a)*1.55);m[i].rotation.set(.2,-a,.15);m[i].scale.setScalar(.72*s+.01);m[i].userData.spark.scale.setScalar(.8+.4*Math.abs(sin(p.t*13+i)))}}})}

/* ================= the nodes ================= */
const ic=(glyph,school="steel")=>({glyph,school});
NB.builds.hunter={skills:[Z,X,Q],
 paths:[{id:"beasts",name:"The Hound and the Hawk",glyph:"hound",school:"steel",line:"Your beasts do the fighting. You point."},{id:"arrow",name:"One Arrow",glyph:"arrow",school:"radiant",line:"Stand far away, wait, and shoot once."},{id:"blade",name:"Jars and the Long Blade",glyph:"trap",school:"gale",line:"Let them come close. The floor is yours."}],
 nodes:[
 /* the hound and the hawk */
 {id:"hu_meat",path:0,row:1,name:"Raw Meat",icon:ic("peach"),max:2,v:{a:[.38,.28]},desc:"Your beasts deal {a%} more damage.",mods(m,v){m.minion+=v.a;m.slot[3]+=v.a}},
 {id:"hu_whirl",path:0,row:1,name:"He Lets Nobody Go",icon:ic("hound","gale"),max:1,v:{a:[90,0]},desc:"Every fourth bite of the hound whirls through all foes around it for {a#}."},
 {id:"hu_horse",path:0,row:2,name:"Bigger, Boy",icon:ic("mountain"),max:1,v:{a:[70,0]},slot:3,desc:"Xiaotian, Fetch also makes the hound as big as a horse for 8 seconds. Its bites hit all foes around for {a#}, and they attack the hound.",
  change(ab,v){const use=ab.use;ab.name="Bigger, Boy";ab.desc="Your hound leaps on a foe for "+NB.n(320)+" and interrupts it.\nIt stays as big as a horse for 8 seconds: bites hit all foes around for "+NB.n(v.a)+". Gives 1 Aim.";ab.anim="hu_whistle";ab.lock=.3;ab.use=function(h,aim,ab){use.call(this,h,aim,ab);const b=h.vars.burr;if(!b||!b.leap)return;b.tall=8;b.sore=false;b.hp=Math.max(b.hp,b.maxHp*.6);C.status(b,"fortify",{src:h,dur:8});sfx("growl",b.x,{pitch:.55,vol:1.5});fx.ring(b.x,b.z,2.4,{school:PALE,dur:.35});fx.burst(b.x,.8,b.z,{school:"steel",n:16,speed:6,size:.2})}}},
 {id:"hu_bone",path:0,row:2,name:"A Bone for a Bone",icon:ic("bone"),max:2,v:{a:[3,2]},desc:"Every bite of a hound gives you {a} Focus."},
 {id:"hu_hawk",path:0,row:3,pick:"beast",name:"The Hawk",icon:ic("wing"),max:1,v:{a:[240,0]},desc:"A hawk circles above you. Every 4 seconds it dives on your foe for {a#}, and the foe deals 25% less damage for 3 seconds.",start(h){hawk(h)}},
 {id:"hu_sister",path:0,row:3,pick:"beast",name:"Xiaotian's Sister",icon:ic("hound","hollow"),max:1,v:{},desc:"A second hound runs with you and picks a foe of her own. She bites for 60% as much and holds foes to the spot for 1 second."},
 {id:"hu_fetchit",path:0,row:4,name:"He Fetches What You Shoot",icon:ic("arrow"),max:2,v:{a:[180,105]},desc:"Your hounds jump at every foe hit by a heavy attack and bite it for {a#}, once a second.",on:{damage(e,v,b){const h=NB.hero,t=e.tgt;if(!heavy(e)||!t.alive||!RN.ready(b,1))return;beasts(h).forEach((d,i)=>sic(h,d,t,q=>{extra(h,q,v.a*(d.sister?.6:1)*h.mods.minion,{knock:1,from:d});sfx("bite",q.x,{pitch:.95});NB.emit("houndBite",{b:d,t:q,big:false})},.2+.08*i))}}},
 {id:"hu_cover",path:0,row:4,name:"He Covers the Retreat",icon:ic("shield"),max:1,v:{a:[180,0]},desc:"When you leap away, your hound takes the nearest foe by the leg: {a#} damage, and it is held for 1.5 seconds. Once every 4 seconds.",on:{dash(e,v,b){const h=e.h,d=h.vars.burr,t=seen(h.x,h.z,7);if(!d||!d.alive||d.leap||!t||!RN.ready(b,4))return;sic(h,d,t,q=>{extra(h,q,v.a*h.mods.minion,{from:d});sfx("growl",q.x,{pitch:1.2,vol:.8});if(q.alive&&C.control(q,"root",1.5,{src:h}))fx.ring(q.x,q.z,q.r+.7,{school:"steel",dur:.35})},.2)}}},
 {id:"hu_all",path:0,row:5,name:"All Together",icon:ic("fist","radiant"),max:1,v:{a:[200,0]},desc:"The fourth light attack whistles: your beasts jump on the same foe for {a#} and throw it into the air.",
  form:{LLLL(old,v){const use=old.use;return{name:"All Together",desc:"A hawk of iron feathers for "+NB.n(58)+". Your beasts jump on the same foe for "+NB.n(v.a)+" and throw it into the air.",anim:"hu_whistle",use(h,aim,ab,c){
    use.call(this,h,aim,ab,c);sfx("hound",h.x,{pitch:1.5,vol:.7});const t=c.target&&c.target.alive?c.target:near(h,aim,15,4);if(!t)return;h.vars.dive=h.vars.bird?t:null;const go=(b,n,d)=>C.after(d,()=>{if(!b||!b.alive||!t.alive||t.gone)return;b.sore=false;fx.trail(b,{school:"radiant",dur:.3});leapAt(b,t,e=>{b.atk=.4;b.model.play("attack1",{dur:.3});if(!e.alive)return;huFang(e,b.face,true);C.damage(h,e,n*h.mods.minion,{school:"steel",ability:ab,kind:"second",knock:1,from:b});if(e.alive)C.lift(e,1.9,.75);fx.ring(e.x,e.z,1.8,{school:PALE,dur:.3});lit(e.x,e.z,"steel",24);NB.hitstop(.04);NB.render.shake(.26)},.2,1.5)});
    go(huDog(h),v.a,.1);if(h.vars.sis)go(h.vars.sis,v.a*.6,.24)}}}}},
 {id:"hu_flock",path:0,row:6,pick:"b",slot:7,name:"The Relatives Are Here",icon:ic("wing","gale"),max:1,v:{a:[LOW.feather,0]},desc:"When you land after Hawk Shape, seven hawks come down behind you. Each one strikes a foe for {a#}.",change(ab,v){ab.desc+="\nSeven hawks come down behind you, "+NB.n(v.a)+" damage each."},on:{ability(e,v){if(e.a.slot===7)C.after(.86,()=>{if(e.h.alive)flock(e.h,7,v.a)})}}},
 {id:"hu_coat",path:0,row:6,pick:"b",slot:7,name:"Mind My Coat",icon:ic("cloak"),max:1,desc:"Hawk Shape leaves your hound in charge. He growls where you stood: foes nearby run away for 2 seconds and then deal 25% less damage for 4 seconds.",change(ab){ab.desc+="\nYour hound growls where you stood: foes run away for 2 seconds and are weaker after it."},
  on:{ability(e){if(e.a.slot!==7)return;const h=e.h,x=h.x,z=h.z,b=h.vars.burr;if(b&&b.alive){b.leap=null;b.y=0;b.ghost=b.flying=false;b.x=x;b.z=z;b.atk=1.4;b.sore=false;b.big=1.2;b.bigK=1.9;b.model.play("leap",{dur:.4})}sfx("growl",x,{pitch:.6,vol:1.6});C.after(.22,()=>{if(!h.alive)return;sfx("hound",x,{pitch:.6,vol:1.3});fx.ring(x,z,6*area(h),{school:"steel",dur:.45});fx.ring(x,z,3.4*area(h),{school:PALE,dur:.35});for(const q of C.circle("hero",x,z,6*area(h))){C.control(q,"fear",2,{src:h});C.status(q,"weaken",{src:h,dur:6})}})}}},
 {id:"hu_family",path:0,row:7,name:"Fed by Hand",icon:ic("bone","radiant"),max:3,v:{a:[.35,.23]},desc:"All your hounds bite and your hawk dives {a%} faster.\nRank 3: every fourth bite gives you 1 Aim.",start(h){C.after(.1,()=>beasts(h).forEach(b=>C.status(b,"hunter_fed",{src:h})))},tick(dt,v,b){b.t=(b.t||0)+dt;if(b.t<.5)return;b.t=0;for(const d of beasts(NB.hero))if(!C.has(d,"hunter_fed"))C.status(d,"hunter_fed",{src:NB.hero})}},
 {id:"hu_kennel",path:0,row:8,pick:"c",name:"The Whole Kennel",icon:ic("hound","spirit"),max:1,v:{a:[65,0]},slot:5,desc:"Nothing Hides also lets five ghost hounds loose for 10 seconds. Each bite deals {a#}.",
  change(ab,v){const use=ab.use;ab.desc="Ten beams of "+NB.n(20)+", then the eye opens wide: "+NB.n(2500)+" damage to every foe in sight.\nFive ghost hounds hunt for 10 seconds, "+NB.n(v.a)+" for each bite.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);kennel(h)}}},
 {id:"hu_herd",path:0,row:8,pick:"c",name:"He Used to Herd Sheep",icon:ic("spiral"),max:1,v:{a:[LOW.herd,0]},desc:"Every 6 seconds your hound runs a ring around the foes, drives them together and bites each one for {a#}.",tick(dt,v,b){const h=NB.hero,d=h.vars.burr;b.t=(b.t??3)+dt;if(b.t<6||!d||!d.alive||d.leap)return;if(herd(h,d,v.a))b.t=0}},
 /* one arrow */
 {id:"hu_steady",path:1,row:1,name:"A Steady Hand",icon:ic("bow","radiant"),max:2,v:{a:[.24,.18]},desc:"Heavy attacks deal {a%} more damage.",mods(m,v){m.slot[1]+=v.a}},
 {id:"hu_first",path:1,row:1,name:"Good Morning",icon:ic("star","radiant"),max:1,v:{a:[.65,0]},desc:"Your first heavy attack on every foe deals {a%} more damage and stuns it for 1 second.",on:{
  preDamage(e,v,b){if(direct(e)&&slotOf(e)===1&&readyOn(b,e.tgt,9999)){e.amount*=1+v.a;e.hello=true}},
  damage(e){const t=e.tgt,h=NB.hero;if(!e.hello)return;fx.column(t.x,t.z,{school:PALE,dur:.4,r:.7});fx.ring(t.x,t.z,2.1,{school:PALE,dur:.4});sfx("bell",t.x,{pitch:1.5,vol:.8});const s=EYE();cling(t,s,.7,p=>{s.position.set(t.x,(t.h||1.8)+.9,t.z);s.scale.setScalar(.8*Math.min(1,p.t*9,(.7-p.t)*7)+.01);s.userData.open(Math.min(1,p.t*8))});if(t.alive&&t.hp>0)C.control(t,"stun",1,{src:h})}}},
 {id:"hu_long",path:1,row:2,name:"The Arrow He Kept",icon:ic("arrow","radiant"),max:1,v:{},slot:4,desc:"River Mouth becomes a long shot: hold to draw, and one arrow goes through all foes in a line for up to 900. Fully drawn, it pins them to the spot.",
  change(ab){Object.assign(ab,{name:"The Arrow He Kept",icon:ic("arrow","radiant"),school:"steel",desc:`Hold to draw. One arrow goes through all foes in a line for ${NB.n(LONG[0])}, ${NB.n(LONG[1])}, ${NB.n(LONG[2])}.\nFully drawn, it pins them to the spot.`,empower:{time:.5,max:3},castAnim:"hu_aim",castMove:.3,anim:"shoot",lock:.42,wind:0,range:18,cost:35,cd:9,onStart:longDraw,use:longShot})}},
 {id:"hu_far",path:1,row:2,name:"Far Is Good",icon:ic("mountain","gale"),max:2,v:{a:[.14,.1]},desc:"Deal {a%} more damage to foes far away from you.",on:{preDamage(e,v){if(e.src===NB.hero&&e.tgt.team==="foe"&&NB.dist(NB.hero,e.tgt)>6)e.amount*=1+v.a}}},
 {id:"hu_face",path:1,row:3,pick:"mirror",name:"One Face Only",icon:ic("eye","ember"),max:1,v:{},slot:8,desc:"The Demon Mirror shines on one foe alone, and that foe takes 45% more damage.",change(ab){ab.desc="A mirror in the sky shows one foe as it is.\nFor 8 seconds it takes 45% more damage and deals 15% less."}},
 {id:"hu_glass",path:1,row:3,pick:"mirror",name:"Broken Glass",icon:ic("shard","glass"),max:1,v:{a:[320,0]},slot:8,desc:"When the Demon Mirror ends, it breaks and hits every foe it has shown for {a#}.",change(ab,v){ab.desc="For 8 seconds foes nearby take 25% more damage and deal 15% less.\nThen the mirror breaks and hits each of them for "+NB.n(v.a)+"."}},
 {id:"hu_behind",path:1,row:4,name:"Worse for the One Behind",icon:ic("bolt"),max:2,v:{a:[.2,.11]},desc:"A heavy attack that goes through several foes hits every further one {a%} harder than the one before, up to four times.",on:{preDamage(e,v,b){if(!heavy(e))return;if(!(NB.time-b.t<.6)||b.ab!==e.ability){b.n=0;b.ab=e.ability;b.t=NB.time}e.amount*=1+v.a*Math.min(4,b.n++)}}},
 {id:"hu_lookback",path:1,row:4,name:"One Look Back",icon:ic("eye","gale"),max:1,desc:"Leap away while a foe stands close to you, and your Aim is full. Once every 5 seconds.",on:{dash(e,v,b){const h=e.h,t=seen(h.x,h.z,3.6);if(!t||h.vars.aim>=O.AIM||!RN.ready(b,5))return;aimUp(h,O.AIM);fx.beam(h.x,2.6,h.z,t.x,1.2,t.z,{school:PALE,w:.12,dur:.3})}}},
 {id:"hu_back",path:1,row:5,name:"It Knows the Way Back",icon:ic("spiral"),max:1,v:{a:[140,0]},desc:"The first heavy attack turns round at the end and flies back through the same line for {a#}.",
  form:{H(old,v){const use=old.use;return{name:"There and Back",desc:"An arrow through every foe in a line for "+NB.n(100)+". It flies back for "+NB.n(v.a)+".",use(h,aim,ab,c){use.call(this,h,aim,ab,c);const a=aim.ang,s=sin(a),k=cos(a),L=reach(h.x,h.z,a,15),x=h.x+s*L,z=h.z+k*L,sure=isSure(h,ab);
    C.after(L/42+.04,()=>{if(!h.alive)return;fx.ring(x,z,1.5,{school:"gale",dur:.3});fx.burst(x,1.2,z,{school:"steel",n:10,speed:6,size:.17});sfx("whip",x,{pitch:1.2});sfx("bow",x,{pitch:1.3});const b=NB.ang({x,z},h),d=Math.hypot(x-h.x,z-h.z);
     K.carry(C.shoot({src:h,x,z,ang:b,speed:46,r:.6,range:Math.max(3,d-.4),pierce:99,ghost:true,school:"steel",visual:"arrow",ability:ab,onHit(t,p){C.damage(h,t,v.a,{school:"steel",ability:ab,kind:"second",knock:4,from:back(p),forceCrit:sure});fx.burst(p.x,1.2,p.z,{school:"steel",n:9,speed:7,size:.16});sfx("arrowHit",t.x,{pitch:.85})}}),(()=>{const o=huShaft();o.scale.setScalar(.95);return o})(),(o,t,p)=>o.rotation.set(0,p.ang,0))})}}}}},
 {id:"hu_splinter",path:1,row:6,pick:"b",slot:6,name:"Splinters",icon:ic("shard","rime"),max:1,v:{a:[200,0]},desc:"A heavy attack on a foe frozen by The River Freezes breaks the ice, and five splinters fly at other foes for {a#} each.",change(ab){ab.desc+=TAIL.hu_splinter(V("hu_splinter"))},on:{damage(e,v,b){const t=e.tgt;if(heavy(e)&&(C.has(t,"freeze")||t.boss&&C.has(t,"hunter_wade"))&&readyOn(b,t,t.boss?2:.8))splinters(NB.hero,t,v.a)}}},
 {id:"hu_slide",path:1,row:6,pick:"b",slot:6,name:"Out of the Way, Please",icon:ic("wave","rime"),max:1,desc:"The foes frozen by The River Freezes slide far away from you and stay frozen for another second.",change(ab){ab.desc+=TAIL.hu_slide()},on:{ability(e){if(e.a.slot!==6)return;const h=e.h,t=near(h,e.aim,11,5),q=t?{x:t.x,z:t.z}:e.aim.clamp(8);C.after(.36,()=>{if(h.alive)slide(h,q.x,q.z)})}}},
 {id:"hu_used",path:1,row:7,name:"The Eye Gets Used to It",icon:ic("eye"),max:3,v:{a:[.2,.12]},desc:"A heavy attack that uses your Aim deals {a%} more damage.\nRank 3: 1 Aim stays with you.",on:{preDamage(e,v){if(direct(e)&&slotOf(e)===1&&isSure(NB.hero,e.ability))e.amount*=1+v.a},damage(e,v,b){const h=NB.hero;if(rank("hu_used")>2&&heavy(e)&&isSure(h,e.ability)&&RN.ready(b,.9))C.after(.12,()=>{if(h.alive)aimUp(h,1)})}}},
 {id:"hu_burn",path:1,row:8,pick:"c",name:"The Eye Shoots Too",icon:ic("eye","radiant"),max:1,v:{a:[220,0]},desc:"When a heavy attack uses your Aim, the third eye burns every foe it hits for {a#}, and you keep 1 Aim."},
 {id:"hu_notyet",path:1,row:8,pick:"c",name:"Not Yet",icon:ic("hourglass","radiant"),max:1,v:{a:[.15,0],b:[LOW.sky,0]},desc:"With full Aim every further hit of a light attack makes your next heavy attack {a%} stronger, up to 8 times. With all 8 an arrow as long as a ship follows it for {b#}.",
  on:{preDamage(e,v,b){const h=NB.hero;if(!direct(e)||slotOf(e)!==1||!isSure(h,e.ability))return;const s=C.has(h,"hunter_notyet");if(s&&!(b.until>NB.time)){b.n=s.stacks;b.until=NB.time+.8;b.sky=b.n>7;C.after(.05,()=>C.cleanse(h,"hunter_notyet"))}if(b.until>NB.time)e.amount*=1+v.a*b.n},
   damage(e,v,b){const h=NB.hero;if(!direct(e))return;if(slotOf(e)===0){if((h.vars.aim>=O.AIM||C.has(h,"hunter_open"))&&RN.ready(b,.1)){const s=C.has(h,"hunter_notyet"),n=s?s.stacks:0;if(n<8)sfx("tock",h.x,{pitch:.9+.08*n,vol:.4});C.status(h,"hunter_notyet",{src:h});if(n===7){sfx("bellSmall",h.x,{pitch:.9});fx.ring(h.x,h.z,2.3,{school:PALE,dur:.35});lit(h.x,h.z,"radiant",26)}}}else if(b.sky&&heavy(e)&&b.until>NB.time){b.sky=false;skyArrow(h,e.tgt)}}}},
 /* jars and the long blade */
 {id:"hu_close",path:2,row:1,name:"Three Points, Two Edges",icon:ic("sword"),max:2,v:{a:[.2,.15],b:[.11,.07]},desc:"Deal {a%} more damage to foes close to you and take {b%} less from them.",on:{preDamage(e,v){if(e.tgt===NB.hero&&e.src&&e.src.team==="foe"&&NB.dist(NB.hero,e.src)<5)e.amount*=1-v.b;else if(e.src===NB.hero&&e.tgt.team==="foe"&&NB.dist(NB.hero,e.tgt)<5)e.amount*=1+v.a}}},
 {id:"hu_gift",path:2,row:1,name:"Something Left Behind",icon:ic("pot","ember"),max:1,v:{a:[300,0]},desc:"Your leap leaves a powder jar where you stood. It bursts for {a#}.",on:{dash(e,v){const h=e.h;jar(h,h.x,h.z,{fuse:.62,r:2.7,n:v.a,ab:null})}}},
 {id:"hu_jars",path:2,row:2,name:"Three Jars of Thunder",icon:ic("gourd","ember"),max:1,v:{a:[270,0]},slot:2,desc:"Net of Heaven becomes three powder jars. Each one bursts under the first foe for {a#} and throws foes into the air.",
  change(ab,v){Object.assign(ab,{name:"Three Jars of Thunder",icon:ic("gourd","ember"),school:"ember",desc:"Throw three powder jars on the floor.\nEach one bursts under the first foe for "+NB.n(v.a)+" and throws foes into the air.",use(h,aim,ab){const w=aim.clamp(9),R=1.45,sure=isTrue(h,ab);sfx("throw",h.x,{pitch:.8});sfx("dash",h.x,{pitch:1.2,vol:.5});
    for(let i=0;i<3;i++){const a=h.face+i*TAU/3,q=C.free(w.x+sin(a)*R,w.z+cos(a)*R,.3);jar(h,q.x,q.z,{near:true,fly:.3+i*.05,arm:.06+i*.2,lag:.1,r:2.3,n:v.a,lift:true,ab,sure})}}})}},
 {id:"hu_rest",path:2,row:2,name:"While You Stand There",icon:ic("heart","verdant"),max:2,v:{a:[8,5]},desc:"Every foe you freeze, stun, hold or throw into the air heals you for {a#}.",on:{status(e,v,b){const h=NB.hero;if(e.src!==h||e.tgt.team!=="foe"||!(e.s.def.stun||e.s.def.root)||!readyOn(b,e.tgt,2))return;C.heal(h,h,v.a,{quiet:true});fx.beam(e.tgt.x,1,e.tgt.z,h.x,1.1,h.z,{school:"verdant",w:.06,dur:.3})}}},
 {id:"hu_thin",path:2,row:3,pick:"ice",name:"Thin Ice",icon:ic("shard","rime"),max:1,v:{a:[200,0]},slot:6,desc:"When the ice of The River Freezes breaks, every block bursts for {a#} around it.",change(ab,v){ab.desc="The floor turns to ice. Foes nearby are frozen for 2.5 seconds.\nThen every block of ice bursts for "+NB.n(v.a)+". Kings only stagger."+iceTail()}},
 {id:"hu_winter",path:2,row:3,pick:"ice",name:"A Long Winter",icon:ic("cloud","rime"),max:1,v:{},slot:6,desc:"The River Freezes leaves the floor frozen for 6 seconds. Foes who step on it freeze for a moment and walk slowly.",change(ab){ab.desc="The floor turns to ice for 6 seconds. Foes nearby are frozen for 2.5 seconds.\nWhoever steps on it later freezes for 1.4 seconds."+iceTail()}},
 {id:"hu_merry",path:2,row:4,name:"One at a Time, He Said",icon:ic("sword","gale"),max:2,v:{a:[.06,.04]},desc:"Every foe close to you makes your blows {a%} harder, up to five foes.",on:{preDamage(e,v,b){const h=NB.hero;if(e.src!==h||e.tgt.team!=="foe"||e.kind==="dot")return;if(b.t!==NB.time){b.t=NB.time;b.n=Math.min(5,C.circle("hero",h.x,h.z,5).length)}e.amount*=1+v.a*b.n}}},
 {id:"hu_handle",path:2,row:4,name:"Handle With Care",icon:ic("pot"),max:1,v:{a:[230,0]},desc:"A heavy attack leaves a powder jar at the feet of the foe it hits. It bursts for {a#}, once every 2 seconds.",on:{damage(e,v,b){const t=e.tgt;if(!heavy(e)||!RN.ready(b,2))return;const a=NB.rand(TAU);jar(NB.hero,t.x+sin(a)*.6,t.z+cos(a)*.6,{fuse:.6,fly:.22,r:2.7,n:v.a,ab:null,soft:true})}}},
 {id:"hu_blade",path:2,row:5,name:"The Long Blade",icon:ic("sword","radiant"),max:1,v:{},desc:"When a foe is close, light attacks are wide cuts of the long blade: 50, 50 and 90 to all foes around it.",
  form:{L:{desc:"One arrow for 16. When a foe is close, a cut of the long blade for 50 to all in front."},LL:{desc:"A bouncing pellet for 16. When a foe is close, a cut from below for 50 to all in front."},LLL:{desc:"Two arrows for 14 each. When a foe is close, a full turn of the blade for 90 to all around."}}},
 {id:"hu_carry",path:2,row:6,pick:"b",slot:3,name:"Carry This, Boy",icon:ic("bag"),max:1,v:{a:[460,0]},desc:"Xiaotian, Fetch: the hound takes a powder jar along. Where he lands it bursts for {a#} and throws foes into the air. The hound knows when to duck.",change(ab,v){ab.desc+="\nHe carries a powder jar that bursts for "+NB.n(v.a)+" where he lands."},on:{ability(e,v){if(e.a.slot!==3)return;const h=e.h;let on=true;const b=onLand(h,(b)=>{on=false;burst(h,b.x,b.z,{r:3.3,n:v.a,lift:true,soft:true})});if(!b)return;const g=JAR();prop(g,{dur:2,update(){if(!on||!b.alive)return false;g.position.set(b.x+sin(b.face)*.75,(b.y||0)+.75*(b.grow||1),b.z+cos(b.face)*.75);g.rotation.set(0,b.face,1.2);g.scale.setScalar(.75)}})}}},
 {id:"hu_dig",path:2,row:6,pick:"b",slot:3,name:"Dig, Boy",icon:ic("paw2"),max:1,desc:"Xiaotian, Fetch: where the hound lands he digs a hole for 5 seconds. Every foe that steps into it falls and is stunned for 1.5 seconds.",change(ab){ab.desc+="\nWhere he lands he digs a hole: foes who step into it are stunned for 1.5 seconds."},on:{ability(e){if(e.a.slot===3)onLand(e.h,(b)=>dig(e.h,b.x,b.z))}}},
 {id:"hu_stand",path:2,row:7,name:"Who Cannot Stand Cannot Fight",icon:ic("foot"),max:3,v:{a:[.17,.1]},desc:"Foes who are frozen, stunned, held or in the air take {a%} more damage from you.\nRank 3: afterwards they deal 25% less damage for 3 seconds.",on:{preDamage(e,v){const t=e.tgt;if(e.src===NB.hero&&t.team==="foe"&&e.kind!=="dot"&&(C.stunned(t)||C.flag(t,"root")||C.has(t,"reel")))e.amount*=1+v.a},status(e){if(rank("hu_stand")>2&&e.src===NB.hero&&e.tgt.team==="foe"&&(e.s.def.stun||e.s.def.root))C.status(e.tgt,"weaken",{src:NB.hero,dur:e.s.t+3})}}},
 {id:"hu_giant",path:2,row:8,pick:"c",name:"Tall as a Mountain",icon:ic("mountain","radiant"),max:1,v:{},slot:5,desc:"After Nothing Hides you are a giant for 9 seconds. Light attacks are huge cuts of the long blade, and you take 35% less damage.",
  change(ab){const end=ab.onEnd;ab.desc="Ten beams of "+NB.n(20)+", then the eye opens wide: "+NB.n(2500)+" damage to every foe in sight.\nThen you are a giant for 9 seconds: huge cuts, 35% less damage taken.";ab.onEnd=function(h,ab){end.call(this,h,ab);C.after(.45,()=>{if(h.alive)grow(h,9)})}}},
 {id:"hu_juggle",path:2,row:8,pick:"c",name:"He Also Juggles",icon:ic("gourd","radiant"),max:1,v:{a:[290,0]},desc:"Three powder jars go round you. Whoever comes close gets one at his feet: {a#} to all around. Each jar is back after 2.5 seconds.",tick(dt,v,b){const h=NB.hero;if(!b.p||b.p.gone||b.h!==h){b.h=h;b.p=juggle(h,b)}const t=seen(h.x,h.z,2.8);if(!t||!RN.ready(b,.45))return;const i=b.j.findIndex(q=>q<=0);if(i<0)return;b.j[i]=2.5;sfx("throw",h.x,{pitch:1.3,vol:.5});jar(h,t.x,t.z,{fuse:.34,fly:.16,r:2.5,n:v.a,ab:null,soft:true})}}
 ],
 bonds:[
 {name:"Somebody Touched My Master",icon:ic("hound"),v:{a:[220,0]},desc:"Your hound jumps at whoever hits you, bites for {a#} and stuns for 1 second, once every 4 seconds.",on:{damage(e,v,b){const h=NB.hero,t=e.src,d=h.vars.burr;if(e.tgt!==h||!t||t.team!=="foe"||!t.alive||t.untargetable||!(e.dealt>0)||!d||!d.alive||d.leap||NB.dist(h,t)>13||!RN.ready(b,4))return;sic(h,d,t,q=>{extra(h,q,v.a*h.mods.minion,{knock:3,from:d});sfx("growl",q.x,{pitch:.9});if(q.alive)C.control(q,"stun",1,{src:h})},.22)}}},
 {name:"A Good Eye at Any Distance",icon:ic("eye","radiant"),desc:"Light hits on close foes give as much Aim as those from afar. A heavy attack that uses your Aim gives 12 Focus.",on:{damage(e,v,b){const h=NB.hero;if(!direct(e))return;if(slotOf(e)===0&&e.kind!=="second"&&NB.dist(h,e.tgt)<=5&&RN.ready(b,.15,"l"))aimUp(h,.5);if(heavy(e)&&isSure(h,e.ability)&&RN.ready(b,.9,"h"))C.gain(12)}}},
 {name:"Arm's Length",icon:ic("sword"),v:{a:[LOW.cut,0]},desc:"When a foe steps up to you, a cut of the long blade throws it back for {a#}, once every 5 seconds.",tick(dt,v,b){const h=NB.hero;if(h.dashT>0||h.vars.hop>0)return;const t=seen(h.x,h.z,1.5);if(t&&RN.ready(b,5))cut(h,t,v.a)}}
 ]};
for(const n of NB.builds.hunter.nodes)node[n.id]=n;
})();
