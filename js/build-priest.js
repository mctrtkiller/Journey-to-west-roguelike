/* The Eighty-First Trial: builds of Tang Sanzang. Three new skills (a sermon, a lamp, a bad conscience)
   and three paths: words that protect him, the Cicada he once was, and the light that heals him and burns the others. */
"use strict";(()=>{
const C=NB.combat,T=THREE,PI=Math.PI,TAU=NB.TAU,N=NB.n,rank=NB.rank;
const{sfx,fx,lit,area,mouth,back,prop,inked,ease,blade,lathe,mgSpot,mgPull,mgRest,sureFor,calm,real,douse,LOTUS,prBell}=NB.kit.far;
const{isDark,hue,markUp,marked,mend,wearCirclet,SEAT}=NB.kit.pr;
const{direct,ready,lightEnd}=NB.kit.run;
const monk=()=>{const h=NB.hero;return h&&h.cls==="priest"&&h.alive?h:null};
const top=e=>(e.y||0)+(e.h||1.8);
/* a skill of two faces gets new words: a for the pilgrim, b for the Cicada */
const reface=(ab,a,b)=>{const F=ab.faces||[{name:ab.name,icon:ab.icon,desc:ab.desc,school:ab.school},{name:ab.name,icon:ab.icon,desc:ab.desc,school:ab.school}],l=[Object.assign({},F[0],a),Object.assign({},F[1],b)];ab.faces=l;for(const k of["name","icon","desc","school"])Object.defineProperty(ab,k,{get(){return l[isDark()?1:0][k]},enumerable:true,configurable:true})};
/* a new skill has his colour of the moment */
const two=(o,glyph)=>{Object.defineProperty(o,"school",{get:hue,enumerable:true,configurable:true});Object.defineProperty(o,"icon",{get(){return{glyph,school:hue()}},enumerable:true,configurable:true});return o};

/* ---- things ---- */
const GOLD="#e8bf5a";
/* a sutra book that flies by flapping its covers; userData.w the two halves */
const BOOK=()=>{const g=new T.Group(),w=[];for(const s of[-1,1]){const q=new T.Group();q.add(inked("pbBook"+s,()=>{const l=[[new T.BoxGeometry(.74,.07,1.02),"#7a2f2a",{p:[s*.38,-.05,0]}],[new T.BoxGeometry(.68,.12,.94),"#f4e3b8",{p:[s*.35,.03,0],glow:.3,grad:.1}]],r=NB.rng(s>0?5:9);for(let c=0;c<4;c++)for(let i=0;i<5;i++)if(r()>.15)l.push([new T.BoxGeometry(.075,.02,.09+.06*r()),"#3a2117",{p:[s*(.12+.15*c),.1,-.34+.17*i],grad:0}]);return l},.022));g.add(q);w.push(q)}
  g.add(inked("pbBookRib",()=>[[new T.CylinderGeometry(.055,.055,1.04,7),GOLD,{r:[PI/2,0,0],p:[0,-.05,0],glow:.6}],[new T.BoxGeometry(.07,.02,.5),"#c8402c",{p:[0,-.02,.7],r:[.5,0,0],glow:.3}]],.016));g.userData.w=w;return g};
/* the lamp: a small lotus of brass, and a flame that has never gone out */
const LAMP=()=>{const g=new T.Group();g.add(inked("pbLamp",()=>[[lathe([[0,0],[.16,.02],[.1,.1],[.34,.2],[.4,.32],[.33,.34],[0,.26]],18),GOLD,{glow:.4,grad:.25}],...[0,1,2,3,4,5,6,7].map(i=>[blade(.42,.15,{k:.8,bend:-.2,fold:.3,flat:.1}),"#fbe9e4",{p:[Math.sin(i*TAU/8)*.27,.12,Math.cos(i*TAU/8)*.27],r:[.55,i*TAU/8,0],glow:.12}])],.018));
  const f=new T.Group();f.add(inked("pbFlame",()=>[[new T.SphereGeometry(.15,10,8),"#fff6da",{s:[1,1.9,1],p:[0,.24,0],glow:.45,grad:0}],[new T.SphereGeometry(.075,8,6),"#ffffff",{s:[1,1.9,1],p:[0,.17,.09],glow:.9,grad:0}]],.014));f.position.y=.3;g.add(f);g.userData.f=f;return g};
/* a rope of prayer beads, radius 1 */
const ROPE=()=>{const g=new T.Group();g.add(inked("pbRope",()=>{const l=[];for(let i=0;i<16;i++){const a=i*TAU/16;l.push([new T.SphereGeometry(i?.155:.26,9,7),i?i%4?"#5b2f6e":GOLD:"#c8402c",{p:[Math.sin(a),i?0:-.08,Math.cos(a)],glow:i%4?.25:.8,grad:.15}])}l.push([new T.ConeGeometry(.12,.5,6),"#c8402c",{p:[0,-.5,1],r:[PI,0,0],glow:.3}]);return l},.024));return g};
/* a cicada, small; it flies to +z */
const BUG=()=>{const g=new T.Group(),w=[];g.add(inked("pbBug",()=>[[new T.SphereGeometry(.15,9,7),"#6d49a8",{s:[1.1,.95,1.9],glow:.25}],[new T.SphereGeometry(.11,8,6),"#3b2358",{p:[0,.02,.24]}],...[-1,1].map(s=>[new T.SphereGeometry(.05,6,5),"#ffb84a",{p:[s*.09,.05,.3],glow:1.5}]),[new T.TorusGeometry(.12,.02,4,12),GOLD,{p:[0,0,-.03],glow:.8}]],.014));
  for(const s of[-1,1]){const q=new T.Group();q.position.set(s*.06,.08,.05);q.add(inked("pbBugWing"+s,()=>[[blade(.52,.1,{n:6,k:1.1}),"#f3ecff",{r:[PI/2,0,s*-2.5],glow:.25,grad:0}],[blade(.4,.1,{n:6,k:1.1}),"#c9a6ff",{r:[PI/2,0,s*-2],p:[0,-.02,-.04],glow:.3,grad:0}]],.01));g.add(q);w.push(q)}g.userData.w=w;return g};
/* what a cicada leaves behind: an empty coat, split down the back. As tall as a man */
const SHELL=()=>{const g=new T.Group();g.add(inked("pbShell",()=>[[new T.SphereGeometry(.44,14,11),"#d49a3e",{s:[.9,1.5,.8],p:[0,.86,0],glow:.35,grad:.35}],...[0,1,2,3].map(i=>[new T.TorusGeometry(.4-.035*Math.abs(i-1.4),.035,5,20),"#8a5a1e",{p:[0,.42+.22*i,0],r:[PI/2,0,0],s:[.95,.86,1]}]),[new T.SphereGeometry(.31,12,9),"#e0ac52",{p:[0,1.62,.08],s:[1.15,.85,1],glow:.4}],...[-1,1].map(s=>[new T.SphereGeometry(.13,8,6),"#fff0b8",{p:[s*.27,1.68,.22],glow:.9}]),[new T.BoxGeometry(.09,1,.12),"#3a230c",{p:[0,1.02,-.33],r:[.1,0,0],grad:0}],...[-1,1].flatMap(s=>[[.5,1.18,.4],[.42,.8,.36],[.36,.46,.3]].map(([L,y,z],i)=>[new T.CylinderGeometry(.03,.06,L+.2,6),"#b67e2c",{p:[s*(.4+.04*i),y,z],r:[.9,0,-s*(.7-.2*i)]}]))],.026));return g};
/* Guanyin's vase with the willow branch */
const VASE=()=>{const g=new T.Group();g.add(inked("pbVase",()=>[[lathe([[0,0],[.3,0],[.34,.08],[.52,.42],[.5,.72],[.24,1.06],[.17,1.3],[.3,1.48],[.24,1.48],[.12,1.3],[0,1.2]],22),"#f3f7f4",{glow:.35,grad:.25}],[new T.TorusGeometry(.5,.035,5,26),"#6fc3b4",{p:[0,.6,0],r:[PI/2,0,0],glow:.6}],[new T.TorusGeometry(.2,.03,5,20),GOLD,{p:[0,1.2,0],r:[PI/2,0,0],glow:.8}],
    ...[[-.5,.1],[.1,-.25],[.55,.2]].flatMap(([t,b],i)=>{const l=[[new T.CylinderGeometry(.014,.03,1.3,5),"#6a7a3c",{p:[-t*.45,1.95,b*.4],r:[b*.5,0,t*.75]}]];for(let k=0;k<7;k++)l.push([blade(.42,.07,{n:6,k:.8}),k%2?"#6fcf8e":"#4fae74",{p:[-t*(.2+.13*k),1.62+.15*k,b*(.2+.12*k)],r:[2.5-.1*k,k*2.1+i,0],glow:.35}]);return l})],.024));return g};
/* a small paper lantern */
const LANT=()=>{const g=new T.Group();g.add(inked("pbLant",()=>[[new T.SphereGeometry(.25,12,9),"#fff3d2",{s:[1,.85,1],glow:.4,grad:0}],...[-1,1].map(s=>[new T.CylinderGeometry(.12,.12,.06,10),"#c8402c",{p:[0,s*.21,0]}]),...[0,1,2,3].map(i=>[new T.TorusGeometry(.252,.011,4,18),"#c98a3a",{r:[0,i*PI/4,0],s:[1,.85,1]}]),[new T.ConeGeometry(.04,.3,5),"#c8402c",{p:[0,-.38,0],r:[PI,0,0],glow:.3}]],.018));return g};
/* one line of the sutra on gold, as tall as a door */
const LINE=()=>{const g=new T.Group();g.add(inked("pbLine",()=>{const r=NB.rng(17),l=[[new T.BoxGeometry(.62,2.1,.09),"#ffe08a",{glow:.8,grad:0}],...[-1,1].map(s=>[new T.BoxGeometry(.74,.12,.16),"#c8402c",{p:[0,s*1.08,0],glow:.3}])];for(let i=0;i<7;i++)for(const s of[-1,1]){l.push([new T.BoxGeometry(.18+.18*r(),.055,.03),"#5a2a1c",{p:[(r()-.5)*.14,.8-.26*i,s*.055],r:[0,0,(r()-.5)*.3],grad:0}],[new T.BoxGeometry(.055,.13+.08*r(),.03),"#5a2a1c",{p:[(r()-.5)*.26,.76-.26*i,s*.055],grad:0}])}return l},.024));return g};
/* a strip of paper over the eyes, radius 1 */
const STRIP=()=>{const g=new T.Group();g.add(inked("pbStrip",()=>[[new T.CylinderGeometry(1,1,.42,26,1,true),"#fff3cf",{glow:.6,grad:0}],[new T.TorusGeometry(1.01,.045,5,26),"#c8402c",{p:[0,.2,0],r:[PI/2,0,0]}],[new T.TorusGeometry(1.01,.045,5,26),"#c8402c",{p:[0,-.2,0],r:[PI/2,0,0]}],...[-.5,-.17,.17,.5].map(a=>[new T.BoxGeometry(.05,.26,.03),"#4a2a1c",{p:[Math.sin(a)*1.02,0,Math.cos(a)*1.02],r:[0,a,.2]}])],.026));return g};

/* ---- Z: the sermon ---- */
const RUN_=3;
function sermon(h){
  const R=6*area(h),l=C.circle("hero",h.x,h.z,R);let n=0;sfx("ctlFear",h.x,{pitch:1.15});sfx("sutra",h.x,{pitch:1.3});sfx("woodfish",h.x,{pitch:.7});fx.ring(h.x,h.z,R,{school:hue(),dur:.45});fx.ring(h.x,h.z,R*.6,{school:hue(),dur:.3});for(let i=0;i<3;i++)C.after(i*.07,()=>fx.ring(h.x,h.z,1.5+i*1.6,{school:hue(),dur:.35}));fx.burst(h.x,1.6,h.z,{school:hue(),n:20,speed:7,size:.2,up:3});lit(h.x,h.z,hue(),30,.4,12);NB.render.shake(.26);
  for(const e of l){e.taunt=null;const s=C.control(e,"fear",RUN_,{src:h});markUp(h,e);fx.beam(h.x,1.6,h.z,e.x,1.5,e.z,{school:hue(),w:.12,dur:.2});if(!s||s.id!=="fear")continue;n++;chased(h,e);if(rank("d6"))C.status(e,"priest_pain",{src:h})}
  if(n&&rank("d6")){C.gain(15);fx.burst(h.x,1.4,h.z,{school:"hollow",n:16,speed:4,size:.2,up:4})}
  /* one of them listens, and thinks about it */
  if(rank("d5")){const t=l.filter(e=>!e.boss&&e.alive).sort((a,b)=>NB.dist(h,a)-NB.dist(h,b))[0];if(t){C.cleanse(t,"fear");t.ctlN=0;const s=C.control(t,"charm",6,{src:h});if(s)convert(t)}}
}
function chased(h,e){const b=BOOK(),q=NB.rand(TAU);let peck=.45,x=h.x,z=h.z,y=1.8;prop(b,{dur:8,update(p,dt){if(!e.alive||e.gone||!C.has(e,"fear"))return false;const d=peck<.12?(.12-peck)*5:0,a=e.face+Math.sin(p.t*3+q)*.6,tx=e.x-Math.sin(a)*.55,tz=e.z-Math.cos(a)*.55,k=1-Math.exp(-dt*11);x+=(tx-x)*k;z+=(tz-z)*k;y+=(top(e)+.95-d-y)*k;b.position.set(x,y,z);b.rotation.set(.35+d,NB.ang({x,z},e),0,"YXZ");const f=.45+.55*Math.sin(p.t*22+q);b.userData.w[0].rotation.z=-f;b.userData.w[1].rotation.z=f;b.scale.setScalar(.82*Math.min(1,.3+p.t*5));if((peck-=dt)<0){peck=.5;sfx("woodfish",e.x,{vol:.35,pitch:1.6});fx.burst(e.x,top(e),e.z,{school:hue(),n:5,speed:3,size:.12})}},end(){fx.burst(b.position.x,b.position.y,b.position.z,{school:"radiant",n:10,speed:4,size:.18});sfx("page",b.position.x,{vol:.5,pitch:1.3})}})}
function convert(t){sfx("ctlCharm",t.x,{pitch:.95});const o=LOTUS(),r=ROPE();fx.column(t.x,t.z,{school:"radiant",dur:.6,r:.7});const alive=()=>t.alive&&!t.gone&&C.has(t,"charm");prop(o,{dur:9,update(p){if(!alive())return false;o.position.set(t.x,top(t)+.05,t.z);o.rotation.y=p.t;o.scale.setScalar(.4*ease(p.t*4))},end(){fx.burst(t.x,top(t),t.z,{school:"radiant",n:10,speed:4,size:.16})}});prop(r,{dur:9,update(p){if(!alive())return false;r.position.set(t.x,(t.y||0)+(t.h||1.8)*.68,t.z);r.rotation.y=t.face;r.scale.setScalar((t.r+.08)*ease(p.t*4))}})}

/* ---- X: the lamp ---- */
const LAMPT=8;
NB.defStatus("priest_lamp",{name:"The Lamp Stays Lit",desc:"25% faster. The next deadly blow heals you instead.",glyph:"lantern",school:"radiant",dur:LAMPT,harmful:false,mods:{haste:1.25}});
NB.defStatus("priest_blind",{name:"Dazzled",desc:"Half of its blows miss.",glyph:"eye",school:"radiant",dur:6});
function lamp(h){
  const o=LAMP();sfx("selfGuard",h.x,{pitch:1.1});sfx("lantern",h.x);sfx("bellSmall",h.x,{pitch:1.2,vol:.7});C.status(h,"priest_lamp",{src:h});fx.column(h.x,h.z,{school:hue(),dur:.6,r:.9});fx.ring(h.x,h.z,3,{school:hue(),dur:.45});fx.burst(h.x,2.2,h.z,{school:hue(),n:22,speed:5,size:.2,up:4});lit(h.x,h.z,hue(),32,.5,11);NB.render.shake(.14);const v=h.vars;if(v.lampO)v.lampO.off=true;let t1=.4;const me=v.lampO={off:false};
  prop(o,{dur:20,update(p,dt){if(me.off||!h.alive||!C.has(h,"priest_lamp"))return false;const k=ease(p.t*4);o.position.set(h.x,2.55+(h.y||0)+Math.sin(p.t*2.4)*.09+(1-k)*.8,h.z);o.rotation.y=p.t*.9;o.scale.setScalar(Math.max(.02,k));const f=o.userData.f;f.scale.set(1+.14*Math.sin(p.t*17),1+.22*Math.sin(p.t*13),1+.14*Math.cos(p.t*19));p.l=(p.l||0)-dt;if(p.l<0){p.l=.35;fx.burst(h.x,2.7,h.z,{school:hue(),n:2,speed:1,size:.14,up:2})}
      if(rank("l5")&&(t1-=dt)<=0){t1+=1;mend(h,7,null);fx.ring(h.x,h.z,2,{school:hue(),dur:.4})}},end(){fx.burst(h.x,2.5,h.z,{school:hue(),n:10,speed:3,size:.16})}});
  if(rank("l6")){const l=C.circle("hero",h.x,h.z,8.5);sfx("glassShot",h.x,{vol:.6,pitch:.7});fx.ring(h.x,h.z,8.5,{school:"radiant",dur:.4});fx.explode(h.x,h.z,3,{school:"glass",dur:.4});lit(h.x,h.z,"radiant",60,.35,15,2.6);for(const e of l)dazzle(h,e)}
}
function dazzle(h,e){const old=C.has(e,"priest_blind");C.status(e,"priest_blind",{src:h});markUp(h,e);fx.burst(e.x,top(e)*.9,e.z,{school:"radiant",n:9,speed:4,size:.15});if(old)return;const o=STRIP();prop(o,{dur:14,update(p){if(!e.alive||e.gone||!C.has(e,"priest_blind"))return false;const k=ease(p.t*6);o.position.set(e.x,top(e)*.9,e.z);o.rotation.set(0,e.face,0);o.scale.setScalar(Math.max(.34,e.r*.72)*(2-k))}})}
NB.on("preDamage",e=>{const h=NB.hero;if(!h||e.tgt!==h||!e.src||!e.src.statuses||!C.has(e.src,"priest_blind")||!(e.amount>0))return;if(NB.chance(.5)){e.cancel=true;sfx("gust",h.x,{vol:.5,pitch:1.7});fx.slash(h.x,h.z,NB.rand(TAU),{school:"radiant",len:1.8,arc:1.6});fx.burst(h.x,1.3,h.z,{school:"radiant",n:8,speed:5,size:.14})}});
NB.on("lethal",l=>{const h=monk();if(l.prevent||!h||!C.has(h,"priest_lamp"))return;l.prevent=true;C.cleanse(h,"priest_lamp");h.hp=Math.max(h.hp,h.maxHp*.3);sfx("bell",h.x,{pitch:.9,vol:1.2});sfx("heal",h.x);fx.heal(h);fx.column(h.x,h.z,{school:"radiant",dur:.9,r:1.4});fx.explode(h.x,h.z,3.4,{school:"spirit",dur:.6});fx.ring(h.x,h.z,6,{school:"radiant",dur:.5});lit(h.x,h.z,"radiant",50,.6,14);NB.hitstop(.12);NB.render.shake(.6);for(const e of C.circle("hero",h.x,h.z,5)){markUp(h,e);C.status(e,"reel",{src:h,dur:.8})}});

/* ---- C: a bad conscience ---- */
const GUILT=8,STING=60;
NB.defStatus("priest_guilt",{name:"A Bad Conscience",desc:"Deals 30% less damage. Hurts itself when it hits you.",glyph:"beads",school:"radiant",dur:GUILT,mods:{dealt:.7}});
function guilt(h,aim){
  const at=mgSpot(h,aim,12),R=5*area(h),l=C.circle("hero",at.x,at.z,R),A=NB.ang(h,at);sfx("foeWeak",at.x,{pitch:1.1});sfx("beads",h.x);sfx("gong",at.x,{vol:.5,pitch:1.2});fx.beam(h.x,1.3,h.z,at.x,1,at.z,{school:hue(),w:.35,dur:.25});fx.ring(at.x,at.z,R,{school:hue(),dur:.5});fx.ring(at.x,at.z,R*.55,{school:hue(),dur:.35});fx.ground(at.x,at.z,R,{school:hue(),dur:2.5});lit(at.x,at.z,hue(),24,.35,11);NB.render.shake(.18);
  for(const e of l){const old=C.has(e,"priest_guilt");C.status(e,"priest_guilt",{src:h});markUp(h,e);fx.burst(e.x,1.2,e.z,{school:hue(),n:9,speed:4,size:.15});if(old)continue;const o=ROPE();prop(o,{dur:30,update(p,dt){const s=C.has(e,"priest_guilt");if(!e.alive||e.gone||!s)return false;s.tug=Math.max(0,(s.tug||0)-dt*3);const k=ease(p.t*5);o.position.set(e.x,(e.y||0)+(e.h||1.8)*.58+(1-k)*1.6,e.z);o.rotation.set(.16,p.t*.7,.1);o.scale.setScalar((e.r+.16)*(1+(1-k)*1.2-.24*s.tug))},end(){fx.burst(e.x,1,e.z,{school:hue(),n:8,speed:4,size:.16})}})}
  if(rank("p6")&&l.length){C.shield(h,12*l.length);sfx("ward",h.x);for(const e of l)fx.beam(e.x,1.1,e.z,h.x,1.2,h.z,{school:"radiant",w:.18,dur:.35})}
}
NB.on("damage",e=>{const h=monk(),t=e.src;if(!h||e.tgt!==h||!t||!t.alive||!t.statuses||e.kind==="dot")return;const s=C.has(t,"priest_guilt");if(!s||(s.at||0)>NB.time)return;s.at=NB.time+.4;s.tug=1;C.damage(h,t,STING,{school:hue(),ability:h.abs[8],kind:"echo"});fx.ring(t.x,t.z,t.r+.9,{school:hue(),dur:.3});fx.burst(t.x,1.2,t.z,{school:hue(),n:12,speed:5,size:.16});sfx("beads",t.x,{pitch:.7});sfx("woodfish",t.x,{pitch:1.4});
  if(rank("p5")&&t.alive&&!t.boss&&!(s.knee>NB.time)){s.knee=NB.time+3;if(C.control(t,"stun",1,{src:h}))kneel(t,1)}});
/* down on the knees, hands together */
function kneel(t,sec){const r=t.model&&t.model.root;if(!r)return;const y=r.scale.y;sfx("land",t.x,{vol:.5});fx.burst(t.x,.2,t.z,{school:"steel",n:8,speed:3,size:.2});const o=new T.Group();prop(o,{dur:sec,update(p){if(!t.alive)return false;const k=Math.min(1,p.t*9,(p.dur-p.t)*7);r.scale.y=y*(1-.34*k)},end(){r.scale.y=y}})}

/* ---- the seat that comes along ---- */
const RIDE=6,RIDEH=40;
function ride(h,ab){
  const R=3.6*area(h),obj=LOTUS(),sure=NB.kit.far.isTrue(h,ab),seat=h.vars.seat={x:h.x,z:h.z,until:NB.time+RIDE};C.shield(h,15);sfx("lotus",h.x);sfx("ward",h.x,{vol:.7});fx.ring(h.x,h.z,R,{school:"spirit",dur:.5});lit(h.x,h.z,"spirit",28,.4,10);let tk=.9;
  C.after(.15,()=>{if(!h.alive)return;fx.explode(h.x,h.z,R*.8,{school:"spirit",dur:.4});NB.render.shake(.24);for(const e of C.circle("hero",h.x,h.z,R)){markUp(h,e);C.damage(h,e,SEAT,{school:"spirit",ability:ab,knock:3,from:h,forceCrit:sure})}});
  prop(obj,{dur:RIDE,update(p,dt){if(!h.alive)return false;seat.x=h.x;seat.z=h.z;obj.position.set(h.x,.04+(h.y||0),h.z);obj.rotation.y=p.t*1.3;obj.userData.open(.62*ease(p.t*2.5)*Math.min(1,(p.dur-p.t)*3)+Math.sin(p.t*3)*.05);obj.scale.setScalar(1.15*ease(p.t*5)*Math.min(1,Math.max(.02,(p.dur-p.t)*4)));
      for(const q of C.shots)if(real(q)&&Math.hypot(q.x-h.x,q.z-h.z)<2.1)douse(q,"spirit");
      if((tk-=dt)<=0){tk+=1;C.shield(h,8);fx.ring(h.x,h.z,R,{school:"spirit",dur:.45});for(const e of C.circle("hero",h.x,h.z,R)){markUp(h,e);C.damage(h,e,RIDEH,{school:"spirit",ability:ab,kind:"second",knock:2,from:h});C.status(e,"weaken",{src:h,dur:1.6})}}},
    end(){for(let i=0;i<7;i++){const a=i*TAU/7;fx.burst(h.x+Math.sin(a)*1.4,.4,h.z+Math.cos(a)*1.4,{school:"spirit",n:3,speed:3,size:.2,up:2})}}});
}
/* ---- seventeen years under the ground, and now this ---- */
const SWARM=[10,.6,54];
function swarm(h,aim,ab){
  const[n,ev,dmg]=SWARM,l=[],sure=sureFor(h,ab,.5),at=mgSpot(h,aim,12),c={x:h.x,z:h.z,t:at.t||null};sfx("moth",h.x,{pitch:.8,vol:1.2});sfx("snap",h.x,{pitch:.7});sfx("gust",h.x,{pitch:1.4});fx.ground(h.x,h.z,2.4,{school:"hollow",dur:2});fx.ring(h.x,h.z,2.6,{school:"hollow",dur:.4});fx.burst(h.x,.3,h.z,{school:"steel",n:20,speed:6,size:.24,up:7});lit(h.x,h.z,"hollow",28,.4,10);NB.render.shake(.22);
  for(let i=0;i<14;i++){const o=BUG(),a0=i*TAU/14*3,r=.7+1.5*((i*7)%14)/14,y=.8+1.5*((i*5)%14)/14,v=4+((i*3)%5)*.7,s=i%2?1:-1;l.push(1);prop(o,{dur:n*ev+.9,update(p){const u=Math.min(1,p.t*2.2),a=a0+s*p.t*v,k=Math.min(1,Math.max(.02,(p.dur-p.t)*2.5)),x=c.x+Math.sin(a)*r*u,z=c.z+Math.cos(a)*r*u;o.position.set(x,NB.lerp(.05,y+Math.sin(p.t*6+i)*.25,u)+(1-k)*3,z);o.rotation.set(.1,a+s*PI/2,s*.4,"YXZ");const f=.5*Math.sin(p.t*50+i);o.userData.w[0].rotation.z=f;o.userData.w[1].rotation.z=-f;o.scale.setScalar(1.5*u*k)}})}
  const go=new T.Group();prop(go,{dur:n*ev+.3,update(p,dt){if(!h.alive)return false;if(!c.t||!c.t.alive||c.t.gone||C.has(c.t,"sleep"))c.t=C.nearest("hero",c.x,c.z,13)||null;const g=c.t||h,d=Math.hypot(g.x-c.x,g.z-c.z),m=Math.min(d,dt*(7+d));if(d>.02){c.x+=(g.x-c.x)/d*m;c.z+=(g.z-c.z)/d*m}}});
  for(let i=1;i<=n;i++)C.after(i*ev,()=>{if(!h.alive)return;const R=3.4*area(h),q=C.circle("hero",c.x,c.z,R);let any=0;for(const e of q){if(C.has(e,"sleep"))continue;any++;markUp(h,e);C.damage(h,e,dmg,{school:"hollow",ability:ab,kind:"second",forceCrit:sure&&i===1});if(e.alive)C.status(e,"priest_pain",{src:h});fx.burst(e.x,1.2,e.z,{school:"hollow",n:5,speed:4,size:.13})}fx.ring(c.x,c.z,R,{school:"hollow",dur:.35});sfx(i%2?"bite":"moth",c.x,{vol:.4,pitch:1.5+.05*i});if(any)mend(h,5,ab)});
}
/* ---- an empty coat ---- */
function shell(h,x,z){
  const g=SHELL(),model={root:new T.Group(),play(){},update(){},hit(){},appear(){},socket(n,v){return v.set(x,1.1,z)},dispose(){NB.disposeTree&&0}};model.root.add(g);sfx("snap",x,{vol:.8,pitch:.8});sfx("paper",x,{vol:.6,pitch:.7});fx.burst(x,1,z,{school:"hollow",n:12,speed:4,size:.2});
  C.minion({name:"An Empty Coat",x,z,face:h.face,hp:120,maxHp:120,speed:0,fixed:true,ghost:true,r:.42,h:1.9,mass:30,dur:2,model,n:0,ai(e,dt){C.halt(e);e.n+=dt;g.rotation.z=Math.sin(e.n*26)*.035*(e.n>1.4?2.6:1);g.scale.setScalar(1.05*ease(Math.min(1,e.n*7)))},
    onDeath(e){e.model.root.visible=false;const R=3.3*area(h),k=monk();sfx("bone",x,{pitch:1.2});sfx("glassBreak",x,{vol:.6,pitch:.8});fx.explode(x,z,R*.9,{school:"hollow",dur:.45});fx.ring(x,z,R,{school:"hollow",dur:.35});fx.burst(x,1.1,z,{school:"radiant",n:24,speed:9,size:.26,up:5});lit(x,z,"hollow",30,.3,10);NB.render.shake(.3);if(k)for(const q of C.circle("hero",x,z,R)){markUp(k,q);C.damage(k,q,130,{school:"hollow",kind:"second",ability:null,knock:6,from:{x,z}});if(q.alive)C.status(q,"priest_pain",{src:k})}}});
  for(const e of C.circle("hero",x,z,8))if(!e.boss&&!e.taunt?.t){const m=NB.ents.find(q=>q.minion&&q.name==="An Empty Coat"&&q.x===x&&q.z===z);if(m)C.taunt(e,m,2)}
}
/* ---- the circlet that goes out and comes home ---- */
const HOOP=170;
/* the circlet when it is as wide as the hall, radius 1: the band must not grow with it */
const WIDE=()=>{const g=new T.Group();g.add(inked("pbWide",()=>[[new T.TorusGeometry(1,.021,7,72),"#f7e3a4",{r:[PI/2,0,0],s:[1,1,1.9],glow:.3,grad:0}],[new T.TorusGeometry(1.001,.007,5,72),"#fffbe8",{r:[PI/2,0,0],p:[0,.036,0],glow:.7,grad:0}],...Array.from({length:12},(_,i)=>[new T.SphereGeometry(.027,7,5),i%3?"#fff3cf":"#c8402c",{p:[Math.sin(i*TAU/12)*1.02,0,Math.cos(i*TAU/12)*1.02],glow:.3,grad:0}])],.004));return g};
function round(h,aim,ab){
  const x=h.x,z=h.z,R=9*Math.sqrt(area(h)),o=WIDE(),sure=NB.kit.far.isTrue(h,ab),T1=.42,out=new Set(),home=new Set();let stopped=0,fed=0;sfx("ringstaff",x,{pitch:.7});sfx("sutra",x);sfx("chain",x,{vol:.6,pitch:1.4});lit(x,z,hue(),34,.4,12);NB.render.shake(.2);fx.ring(x,z,2,{school:hue(),dur:.3});
  prop(o,{dur:T1*2+.1,update(p){if(!h.alive)return false;const f=p.t<T1,k=f?p.t/T1:1-(p.t-T1)/T1,r=Math.max(.5,R*(f?k*(2-k):Math.max(0,k*(2-k)))),X=f?x:NB.lerp(x,h.x,1-k),Z=f?z:NB.lerp(z,h.z,1-k);if(p.t>=T1*2){return false}o.position.set(X,1.05,Z);o.rotation.set(Math.sin(p.t*22)*.02,p.t*9,0);o.scale.set(r,Math.max(3,r),r);
      if(f)calm(X,Z,r,"radiant");for(const e of C.circle("hero",X,Z,R+.5)){const d=Math.hypot(e.x-X,e.z-Z);
        if(f){if(!out.has(e)&&d<r+e.r){out.add(e);if(C.interrupt(e))stopped++;C.status(e,"silence",{src:h,dur:2.5});markUp(h,e);wearCirclet(h,e,ab);C.damage(h,e,HOOP,{school:hue(),ability:ab,knock:2,forceCrit:sure});ping(e)}}
        else if(!home.has(e)&&d>r-e.r){home.add(e);markUp(h,e);C.damage(h,e,HOOP,{school:hue(),ability:ab,knock:0,kind:"second"});if(e.alive&&!e.boss&&d>2.4)mgPull(e,X,Z,.3,.6);ping(e);if(fed++<5)mend(h,4,ab)}}},
    end(){fx.ring(h.x,h.z,1.8,{school:hue(),dur:.3});sfx("bellSmall",h.x,{pitch:1.3});if(stopped){C.gain(6);sfx("woodfish",h.x,{pitch:1.7})}}});
  C.after(T1,()=>sfx("ringstaff",h.x,{pitch:1.1,vol:.8}));
}
const ping=e=>{fx.explode(e.x,e.z,1.3,{school:hue(),dur:.35});fx.burst(e.x,1.1,e.z,{school:hue(),n:9,speed:5,size:.15});sfx("ringstaff",e.x,{vol:.5,pitch:1.5});NB.render.shake(.16)};
/* ---- a vase that is never empty ---- */
const VASET=10,VHEAL=8,VHIT=40;
function vase(h){
  const v=h.vars;if(v.vase&&v.vase.on)return void(v.vase.left=VASET);const me=v.vase={on:true,left:VASET},o=VASE();let tk=.5;sfx("lotus",h.x,{pitch:1.1});sfx("water",h.x);sfx("bellSmall",h.x,{pitch:.9});fx.column(h.x,h.z,{school:"spirit",dur:.7,r:1});fx.ring(h.x,h.z,4,{school:"spirit",dur:.5});let x=h.x-1.2,z=h.z-.6;
  prop(o,{dur:60,update(p,dt){me.left-=dt;if(!h.alive||me.left<=0)return false;const k=1-Math.exp(-dt*5),a=h.face+2.2;x+=(h.x+Math.sin(a)*1.35-x)*k;z+=(h.z+Math.cos(a)*1.35-z)*k;o.position.set(x,.95+Math.sin(p.t*2)*.12,z);o.rotation.set(tk>.85?.55:0,h.face,tk>.85?.2:0,"YXZ");o.scale.setScalar(Math.max(.02,.95*ease(p.t*4)*Math.min(1,me.left*3)));
      if((tk-=dt)<=0){tk+=1;mend(h,VHEAL,null);sfx("water",x,{vol:.4,pitch:1.4});for(const e of marked(h.x,h.z,11)){C.damage(h,e,VHIT,{school:"spirit",kind:"second"});fx.beam(x,2.2,z,e.x,1.2,e.z,{school:"rime",w:.14,dur:.32});fx.burst(e.x,1.3,e.z,{school:"rime",n:8,speed:4,size:.15});fx.ring(e.x,e.z,e.r+.5,{school:"spirit",dur:.3})}}},end(){me.on=false;fx.burst(x,1.6,z,{school:"spirit",n:16,speed:5,size:.18});sfx("bellSmall",x,{pitch:1.4,vol:.6})}});
}
/* ---- what he keeps, he gives ---- */
const VERSE=30,VERSEH=100;
function verse(h){const l=marked(h.x,h.z,13);if(!l.length)return false;sfx("sutra",h.x,{pitch:1.1,vol:.8});fx.ring(h.x,h.z,2.4,{school:"radiant",dur:.35});
  l.forEach((e,i)=>C.after(i*.03,()=>{if(!e.alive)return;const o=LINE();let hit=false;prop(o,{dur:.62,update(p){const f=Math.min(1,p.t/.2),q=f*f;o.position.set(e.x,(e.y||0)+1.05+(1-q)*6.5,e.z);o.rotation.y=NB.lerp(2.6,.15,f);const c=Math.min(1,Math.max(.02,(p.dur-p.t)*7));o.scale.set(c,1,c);if(f>=1&&!hit){hit=true;if(h.alive&&e.alive)C.damage(h,e,VERSEH,{school:hue(),kind:"second",ability:null,knock:2});fx.column(e.x,e.z,{school:"radiant",dur:.35,r:.6});fx.ring(e.x,e.z,1.7,{school:"radiant",dur:.3});fx.burst(e.x,.4,e.z,{school:"radiant",n:12,speed:6,size:.18,up:5});lit(e.x,e.z,"radiant",20);sfx("stamp",e.x,{vol:.7,pitch:1+.05*Math.min(i,6)});NB.render.shake(.18)}}})}));return true}
/* ---- the bell stays ---- */
function stayBell(h,at){const t=at.t;if(!t||!t.alive)return;if(!C.control(t,"stun",1,{src:h}))return;if(t.boss)return;const b=prBell(),s=Math.max(t.r*1.9,((t.h||1.8)+.35)/1.9);prop(b,{dur:1.05,update(p){if(!t.alive)return false;const u=NB.clamp((p.t-.85)/.2,0,1);b.position.set(t.x,(t.y||0)+u*u*7,t.z);b.rotation.set(0,t.face,Math.sin(p.t*42)*.05*Math.max(0,1-p.t*2.5));b.scale.setScalar(s)}});
  C.after(.5,()=>{if(!h.alive||!t.alive)return;const R=2.6*area(h);sfx("bell",t.x,{vol:.6,pitch:1.45});fx.ring(t.x,t.z,R,{school:hue(),dur:.4});for(const e of C.circle("hero",t.x,t.z,R)){markUp(h,e);C.damage(h,e,45,{school:hue(),kind:"second",ability:h.abs[1]})}})}
/* ---- the Cicada leaves, and the pain stays behind ---- */
NB.on("transform",e=>{const h=e.h;if(e.on||!h||h!==NB.hero||h.cls!=="priest"||!h.alive||!rank("d8"))return;const l=C.foesOf("hero").filter(t=>C.has(t,"priest_pain")&&NB.dist(h,t)<16);if(!l.length)return;sfx("gong",h.x,{pitch:.5});sfx("glassBreak",h.x,{pitch:.6});fx.ring(h.x,h.z,7,{school:"hollow",dur:.6});NB.render.shake(.5);NB.hitstop(.06);
  for(const t of l){fx.beam(h.x,1.6,h.z,t.x,1.3,t.z,{school:"hollow",w:.3,dur:.35});C.damage(h,t,300,{school:"hollow",kind:"second",ability:null,knock:6});fx.explode(t.x,t.z,2,{school:"hollow",dur:.5});fx.burst(t.x,1.3,t.z,{school:"radiant",n:14,speed:7,size:.2});lit(t.x,t.z,"hollow",28,.3)}});

NB.builds.priest={
 skills:[
  two({id:"priest_sermon",kind:"control",name:"The Long Sermon",range:6,cd:14,lock:.5,wind:.2,move:.4,anim:"chant",
   desc:`Foes near you run away for ${RUN_} seconds, and a book flies after each of them.\nKings only stagger.`,use(h){sermon(h)}},"sutra"),
  two({id:"priest_lamp",kind:"self",name:"The Lamp Stays Lit",range:9,cd:18,lock:.45,wind:.18,move:.5,anim:"draw",
   desc:`You are 25% faster for ${LAMPT} seconds.\nA deadly blow heals you by 30% of your health instead, and puts the lamp out.`,use(h){lamp(h)}},"lantern"),
  two({id:"priest_guilt",kind:"weaken",name:"A Bad Conscience",range:12,cd:13,lock:.5,wind:.2,move:.5,anim:"palm",
   desc:`Foes near the cursor deal 30% less damage for ${GUILT} seconds.\nWhen one of them hits you, it takes ${N(STING)}.`,use(h,aim){guilt(h,aim)}},"beads")
 ],
 paths:[
  {id:"word",name:"The Word Protects",glyph:"sutra",school:"radiant",line:"Shield after shield. Whatever protects you strikes the others."},
  {id:"dark",name:"Ten Lives Ago",glyph:"wing",school:"hollow",line:"Remember faster, stay the Cicada longer, and leave pain that lasts."},
  {id:"light",name:"Kindness Burns",glyph:"lantern",school:"spirit",line:"Heal yourself all the time. Every bit of it burns the marked foes."}],
 nodes:[
  /* ---- the word ---- */
  {id:"p1",path:0,row:1,name:"A Second Robe",icon:{glyph:"cloak",school:"radiant"},max:2,v:{a:[.2,.15]},desc:"Every shield you gain is {a%} stronger.",on:{shield(e,v){const h=NB.hero;if(e.tgt!==h||!(e.amount>0))return;h.shield=C.tenth(Math.min(Math.max(h.shield,h.maxHp*.6),h.shield+e.amount*v.a))}}},
  {id:"p2",path:0,row:1,name:"Knock First",icon:{glyph:"staff",school:"radiant"},max:1,v:{a:[8,0]},desc:"Heavy attacks that hit a marked foe give you {a} shield.",on:{damage(e,v,b){const h=NB.hero;if(!direct(e)||!e.ability||e.ability.slot!==1||e.kind==="second"||!C.has(e.tgt,"priest_mark")||!ready(b,.35))return;C.shield(h,v.a);fx.beam(e.tgt.x,1.2,e.tgt.z,h.x,1.2,h.z,{school:"radiant",w:.16,dur:.3});fx.ring(h.x,h.z,1.3,{school:"radiant",dur:.3});sfx("shieldBlock",h.x,{vol:.35,pitch:1.5})}}},
  {id:"p3",path:0,row:2,name:"The Seat Comes Along",icon:{glyph:"lotus",school:"radiant"},max:1,slot:2,desc:`Lotus Seat opens under you for ${N(SEAT)} and travels with you for ${RIDE} seconds.\nIt stops shots, gives you ${N(8)} shield every second and hits near foes for ${N(RIDEH)}.`,
   change(ab){const use=ab.use;reface(ab,{name:"The Seat Comes Along",icon:{glyph:"lotus",school:"radiant"},desc:`A lotus opens under you for ${N(SEAT)} and travels with you for ${RIDE} seconds.\nIt stops shots, gives you ${N(8)} shield every second and hits near foes for ${N(RIDEH)}.`},{});ab.range=5;ab.use=function(h,aim,ab){if(isDark())return use.call(this,h,aim,ab);ride(h,ab)}}},
  {id:"p4",path:0,row:2,name:"Nobody Hits a Monk",icon:{glyph:"shield",school:"radiant"},max:2,v:{a:[.06,.05]},desc:"While you have a shield, you deal {a%} more damage.",on:{preDamage(e,v){const h=NB.hero;if(e.src===h&&h.shield>0)e.amount*=1+v.a}}},
  {id:"p5",path:0,row:3,pick:"a",name:"On Your Knees",icon:{glyph:"foot",school:"radiant"},max:1,slot:8,desc:"A foe with a bad conscience that hits you kneels for 1 second.",change(ab){ab.desc+="\nIt also has to kneel for 1 second."}},
  {id:"p6",path:0,row:3,pick:"a",name:"They Mean It Now",icon:{glyph:"heart",school:"radiant"},max:1,slot:8,desc:`A Bad Conscience gives you ${N(12)} shield for every foe it reaches.`,change(ab){ab.desc+=`\nYou gain ${N(12)} shield for every foe it reaches.`}},
  {id:"p7",path:0,row:4,name:"The Bell Stays",icon:{glyph:"bell",school:"radiant"},max:1,desc:`Falling Bell stays over the foe and holds it for 1 second.\nThen it rings again for ${N(45)}.`,form:{H:o=>({name:"The Bell Stays",desc:`A bell of light falls for ${N(105)} and holds the foe for 1 second. It rings again for ${N(45)}.`,use(h,aim,ab,c){o.use(h,aim,ab,c);const t=c.at&&c.at.t||aim.target||C.nearest("hero",aim.x,aim.z,2.5);if(t)stayBell(h,{t})}})}},
  {id:"p8",path:0,row:5,name:"What Goes Around",icon:{glyph:"sutra",school:"radiant"},max:1,v:{a:[VERSE,0]},desc:`Every {a} shield you gain, a golden verse falls on every marked foe for ${N(VERSEH)}.`,on:{shield(e,v,b){const h=NB.hero;if(e.tgt===h&&e.amount>0)b.sum=Math.min(v.a*3,(b.sum||0)+e.amount)}},tick(dt,v,b){if((b.sum||0)>=v.a&&ready(b,.45)&&verse(NB.hero))b.sum-=v.a}},
  /* ---- the Cicada ---- */
  {id:"d1",path:1,row:1,name:"It Comes Back to You",icon:{glyph:"spiral",school:"hollow"},max:2,v:{a:[.15,.1]},desc:"You gain {a%} more Memory.",mods(m,v){m.gain+=v.a}},
  {id:"d2",path:1,row:1,name:"Old Wounds",icon:{glyph:"tear",school:"hollow"},max:1,desc:"The fourth light attack in a row leaves lasting pain.",on:{damage(e){const t=e.tgt;if(!direct(e)||!lightEnd(e)||!t.alive)return;C.status(t,"priest_pain",{src:NB.hero});fx.burst(t.x,1.2,t.z,{school:"hollow",n:10,speed:5,size:.17});fx.ring(t.x,t.z,t.r+.7,{school:"hollow",dur:.3});sfx("hollow",t.x,{vol:.4,pitch:1.3})}}},
  {id:"d3",path:1,row:2,name:"Seventeen Years Underground",icon:{glyph:"moth",school:"hollow"},max:1,slot:4,desc:`Heart Sutra turns into a swarm of cicadas. You do not have to stand and chant.\nThey bite ${SWARM[0]} times for ${N(SWARM[2])}, leave lasting pain and heal you for ${N(5)} each time.`,
   change(ab){const t={name:"Seventeen Years Underground",icon:{glyph:"moth",school:"hollow"},school:"hollow",desc:`A swarm of cicadas goes from foe to foe and bites ${SWARM[0]} times for ${N(SWARM[2])}.\nIt leaves lasting pain and heals you for ${N(5)} each time.`};reface(ab,t,t);ab.channel=null;ab.tick=null;ab.keepFace=false;ab.lock=.5;ab.wind=.2;ab.anim="burstout";ab.use=function(h,aim,ab){swarm(h,aim,ab)}}},
  {id:"d4",path:1,row:2,name:"It Adds Up",icon:{glyph:"drop",school:"hollow"},max:2,v:{a:[.8,.6]},desc:"Lasting pain hurts {a%} more.",on:{preDamage(e,v){if(e.kind==="dot"&&e.school==="hollow"&&e.src===NB.hero)e.amount*=1+v.a}}},
  {id:"d5",path:1,row:3,pick:"a",name:"A Convert",icon:{glyph:"hand",school:"radiant"},max:1,slot:6,desc:"The foe nearest to you does not run. It fights for you for 6 seconds.",change(ab){ab.desc+="\nThe nearest one stays and fights for you for 6 seconds."}},
  {id:"d6",path:1,row:3,pick:"a",name:"And Another Thing",icon:{glyph:"eye",school:"hollow"},max:1,slot:6,desc:"The Long Sermon also leaves lasting pain and gives you 15 Memory.",change(ab){ab.desc+="\nIt leaves lasting pain and gives you 15 Memory."}},
  {id:"d7",path:1,row:4,name:"An Empty Coat",icon:{glyph:"cloak",school:"hollow"},max:1,desc:`Every 4 seconds your dash leaves an empty shell, and foes attack it.\nAfter 2 seconds it bursts for ${N(130)} and leaves lasting pain.`,on:{dash(e,v,b){if(ready(b,4))shell(e.h,e.h.x,e.h.z)}}},
  {id:"d8",path:1,row:5,name:"He Remembers Everything",icon:{glyph:"wing",school:"hollow"},max:1,desc:`You are the Golden Cicada for 16 seconds instead of 10.\nWhen it ends, every foe in lasting pain takes ${N(300)}.`,start(h){h.vars.darkMax=16}},
  /* ---- the light ---- */
  {id:"l1",path:2,row:1,name:"Second Helping",icon:{glyph:"bowl",school:"spirit"},max:2,v:{a:[.12,.1]},desc:"All healing on you is {a%} stronger.",mods(m,v){m.heal+=v.a}},
  {id:"l2",path:2,row:1,name:"Nothing Goes to Waste",icon:{glyph:"shield",school:"spirit"},max:1,desc:"Healing you do not need becomes shield.",on:{heal(e){const h=NB.hero,n=e.amount-(e.real||0);if(e.tgt!==h||n<1)return;C.shield(h,n);fx.ring(h.x,h.z,1.2,{school:"spirit",dur:.3})}}},
  {id:"l3",path:2,row:2,name:"There and Back Again",icon:{glyph:"crown",school:"spirit"},max:1,slot:3,desc:`The Tight Circlet grows to the walls and comes back to you.\nIt hits for ${N(HOOP)} both ways, interrupts, and heals you for ${N(4)} for up to 5 foes.`,change(ab){const use=ab.use;reface(ab,{name:"There and Back Again",icon:{glyph:"crown",school:"spirit"},desc:`The circlet grows to the walls and comes back.\nIt hits for ${N(HOOP)} both ways, interrupts, and heals you for ${N(4)} for up to 5 foes.`},{});ab.use=function(h,aim,ab){if(isDark())return use.call(this,h,aim,ab);round(h,aim,ab)}}},
  {id:"l4",path:2,row:2,name:"For Your Own Good",icon:{glyph:"flame",school:"radiant"},max:2,v:{a:[.25,.2]},desc:"Your healing burns marked foes for {a%} more.",start(h,v){h.vars.burnMore=v.a}},
  {id:"l5",path:2,row:3,pick:"a",name:"Warm Hands",icon:{glyph:"hand",school:"spirit"},max:1,slot:7,desc:`The lamp also heals you for ${N(7)} every second and burns marked foes.`,change(ab){ab.desc+=`\nIt heals you for ${N(7)} every second and burns marked foes.`}},
  {id:"l6",path:2,row:3,pick:"a",name:"Far Too Bright",icon:{glyph:"sun",school:"radiant"},max:1,slot:7,desc:"Lighting the lamp dazzles near foes. Half of their blows miss for 6 seconds.",change(ab){ab.desc+="\nIt dazzles near foes. Half of their blows miss for 6 seconds."}},
  {id:"l7",path:2,row:4,name:"Three Little Lanterns",icon:{glyph:"lantern",school:"radiant"},max:1,desc:`Three Beads turns into three lanterns for ${N(20)} each. Each one heals you for ${N(2)}.`,form:{LLL:{name:"Three Little Lanterns",desc:`Three lanterns for ${N(20)} each. Each one heals you for ${N(2)}.`,use(h,aim,ab){const l=C.foesOf("hero").filter(e=>e!==aim.target&&C.sees(e)&&NB.dist(e,h)<13).sort((a,b)=>NB.dist(h,a)-NB.dist(h,b)),R=mgRest(h);for(let i=0;i<3;i++)C.after([0,.16,.32][i]*R,()=>{if(!h.alive)return;const t=i===0?aim.target||l[0]:l[(i-1)%Math.max(1,l.length)]||aim.target,a=aim.ang+(i-1)*.5,m=mouth(h,a),o=LANT(),p=C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:15,r:.35,range:17,homing:t?9:0,target:t||null,school:hue(),visual:"none",ability:ab,onHit(e,p){markUp(h,e);C.damage(h,e,20,{school:hue(),ability:ab,knock:1.5,kind:"shot",from:back(p)});mend(h,2,ab);fx.explode(p.x,p.z,.9,{school:hue(),dur:.3});fx.burst(p.x,1.2,p.z,{school:hue(),n:10,speed:4,size:.15,up:2});lit(p.x,p.z,hue(),14);sfx("bellSmall",e.x,{vol:.35,pitch:1.2+.15*i})}});NB.kit.far.carry(p,o,(q,t)=>{q.position.y=1.35+Math.sin(t*7+i)*.16;q.rotation.set(0,t*2,Math.sin(t*9)*.2);q.scale.setScalar(1.25*Math.min(1,.4+t*6))});sfx("lantern",h.x,{vol:.5,pitch:1.2+.12*i})})}}}},
  {id:"l8",path:2,row:5,name:"The Willow Vase",icon:{glyph:"vial",school:"spirit"},max:1,slot:5,desc:`After the ultimate, Guanyin's vase follows you for ${VASET} seconds. It heals you for ${N(VHEAL)} every second and hits marked foes for ${N(VHIT)}.\nIt also comes when you fall below half health, once every 30 seconds.`,change(ab){ab.desc+=`\nThen a vase follows you for ${VASET} seconds and heals you.`},on:{ability(e){if(e.a.slot===5&&e.h===NB.hero)vase(e.h)}},tick(dt,v,b){const h=NB.hero;if(h.hp<h.maxHp*.5&&h.alive&&C.foesOf("hero").length&&ready(b,30))vase(h)}}
 ]};
})();
