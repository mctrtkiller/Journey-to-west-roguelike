"use strict";
/* Sha Wujing: what the river of sand taught him, and three ways to carry it on */
(()=>{const T=THREE,C=NB.combat,K=NB.kit.close,{sin,cos,PI}=Math,TAU=PI*2,num=v=>NB.n(v),clamp=NB.clamp;
const {prop,solid,ghost,give,hit,thump,spot,seek,fx,sfx,light,shake,area,lerp,join,haul,isTrue,sph,cyl,box,cone,tor,pool,pools,inWater,paMany,paPut,paEase,paOne,paCurtain,paHelix,paTube,SKULL,PAWHIRL,PASWORD,GOLD}=K;
const W=NB.classes.paladin.kit,R=()=>NB.kit.run;
/* every number of these pages in one place */
const SW={sand:3,r:3.2,reach:9,carry:8,carryR:3,sink:6,sinkR:3.6,hold:1.5,crumb:150,serve:4,disc:190,jumps:5,back:5,most:120,close:75,fall:3100,wall:60,river:240,riverT:8,drink:4,flow:3.4,lake:10,court:5,cut:30,send:60,wings:8,extra:45};
[["pa_sand",{name:"Turned to Sand",glyph:"hourglass",school:"steel",dur:3,stun:true,still:new T.Color("#e8cd98")}],
 ["pa_sink",{name:"Sinking",glyph:"spiral",school:"steel",dur:.6,mods:{speed:.5,dealt:.75}}],
 ["pa_flow",{name:"Carried Along",glyph:"wave",school:"rime",dur:.6,mods:{speed:.6}}],
 ["pa_judging",{name:"Wings of the Nine",desc:"20% more damage. Low Tide costs one skull less.",glyph:"wing",school:"radiant",harmful:false,dur:8,mods:{dealt:1.2}}]].forEach(([i,d])=>NB.defStatus(i,d));

/* ---------------- poses ---------------- */
const D=NB.kit.heroes.DEF.paladin,STEP={fR:[-.17,0,-.36,.6,-.25],fL:[.15,0,.36,0,.1]},WIDE={fR:[-.36,0,-.02,0,-.55],fL:[.36,0,.04,0,.55]},REST=[1,"s",{}];
Object.assign(D.moves,{
 /* the free hand reaches under them, closes, and lifts the river bed */
 grab:{legs:.6,glow:.5,k:[[.22,"O",{L:[1.2,-.28,.5],eL:.5,c:[.1,.5,0],h:[.06,.25,0],n:[-.05,-.45,0],p:[0,-.1,-.1],...STEP}],[.36,"I",{L:[-.05,-.12,.64],eL:.3,c:[.34,-.3,0],h:[.2,-.15,0],n:[-.25,.25,0],p:[0,-.2,.18],sq:-.06}],[.56,"O",{L:[.05,.46,.46],eL:.7,c:[-.2,-.1,0],h:[-.06,0,0],n:[-.1,.1,0],p:[0,.02,.02],sq:.06}],[.82,"l",{}],REST]},
 /* staff down, the free arm draws the circle the water will keep */
 carry8:{legs:.7,glow:.5,k:[[.2,"O",{R:[-.5,.34,.4],W:[0,1.5,0],L:[.6,.3,.42],eR:.5,eL:.6,c:[-.16,0,0],n:[-.1,0,0],p:[0,.05,0],lift:.1,sq:.05}],[.36,"I",{R:[-.5,-.16,.42],W:[0,1.5,0],L:[1.7,-.16,.6],c:[.14,.25,0],p:[0,-.24,0],lift:0,sq:-.1,...WIDE}],[.78,"o",{L:[-.5,.06,.62],c:[.06,-.45,0],n:[-.05,.3,0],p:[0,-.16,.04],sq:0}],REST]},
 /* puts the staff into the ground like a ladle into a pot */
 stir:{legs:.6,glow:.4,k:[[.2,"O",{R:[-.25,.4,.42],L:[.25,.3,.42],W:[0,1.3,0],eR:.7,eL:.7,c:[-.26,0,0],h:[-.08,0,0],n:[.05,0,0],p:[0,.04,-.08],...STEP}],[.34,"I",{R:[-.14,-.16,.56],L:[.14,-.22,.52],W:[0,-1.05,0],c:[.46,0,0],h:[.28,0,0],n:[-.4,0,0],p:[0,-.26,.14],sq:-.1}],[.86,"l",{}],REST],fn(P,k){if(k>.34&&k<.88){const a=(k-.34)*TAU*3.4;P[15]+=sin(a)*.3;P[17]+=cos(a)*.08;P[23]+=sin(a)*.35;P[10]+=sin(a)*.2;P[19]+=sin(a)*.25}}},
 /* throws from the hip, back to the target first */
 discus:{legs:.5,k:[[.26,"O",{L:[1.9,-.12,.56],eL:.3,R:[-1.3,-.2,.46],W:[-1.8,.4,0],c:[.12,.95,0],h:[.08,.55,0],n:[-.05,-1,0],p:[.04,-.16,-.14],...STEP}],[.42,"I",{L:[-.55,.12,.64],c:[.16,-.65,0],h:[.12,-.4,0],n:[-.1,.65,0],p:[0,-.12,.22],sq:.04}],[.62,"o",{sq:0}],REST]}
});

/* ---------------- things ---------------- */
const SANDS=["#ecc9a4","#c99d78","#f9e2c4"];
/* a drift of sand up to the chest */
const PILE=()=>{const l=[[new T.LatheGeometry([[0,1.12],[.24,1.06],[.44,.82],[.6,.5],[.84,.24],[1.2,0]].map(p=>new T.Vector2(...p)).reverse(),20),SANDS[0],{glow:.12,grad:.4}],[tor(.72,.05,5,24),SANDS[1],{p:[0,.36,0],r:[PI/2+.06,0,0]}],[tor(.52,.045,5,20),SANDS[2],{p:[0,.7,0],r:[PI/2-.08,0,0],glow:.12}]];for(let i=0;i<9;i++)l.push([sph(.17+.06*(i%3),7,5),SANDS[i%3],{p:[sin(i*.7+.2)*1.02,.05,cos(i*.7+.2)*1.02],s:[1.3,.6,1],glow:.1}]);return l};
/* the mouth of the quicksand, radius 1 */
const MOUTH=()=>{const l=[[new T.LatheGeometry([[0,-.03],[.3,0],[.7,.035],[.93,.07],[1,.05],[1.06,0]].map(p=>new T.Vector2(...p)).reverse(),40),"#e2bd98",{glow:.1,grad:.15}]];for(let i=0;i<5;i++)l.push([paTube(paHelix(.95,.06,.06,.01,.9,i*TAU/5),.034,40),i%2?"#8a5f45":"#fdebd2",{s:[1,.7,1],glow:.12,grad:0}]);l.push([cyl(.09,.05,.03,12),"#6f5630",{p:[0,.02,0]}]);return l};
/* a full moon with a hoop: shield, plate and disc */
const DISC=()=>[[cyl(.62,.62,.1,28),"#eaf5f1",{glow:.45,grad:.1}],[tor(.64,.075,7,30),GOLD,{r:[PI/2,0,0],glow:.5}],[cyl(.2,.26,.2,14),GOLD,{p:[0,.03,0],glow:.35}],...[[.3,.2],[-.25,.3],[-.1,-.38]].map(([x,z])=>[cyl(.11,.11,.12,9),"#a8c6c9",{p:[x,.01,z],glow:.2}])];
/* a river lying in the room, one long and one wide, flowing to +z */
const BED=()=>{const g=(w,y,a)=>{const q=new T.PlaneGeometry(1,1,6,44),p=q.attributes.position;q.rotateX(-PI/2);for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getZ(i),e=1-Math.pow(Math.abs(v)*2,6)*.5;p.setX(i,u*w*e+.05*sin(v*17+a));p.setY(i,y+.012*sin(v*40+u*9))}return q};
 return[[g(1.08,.02,0),"#1f6f8c",{glow:.2,grad:0}],[g(.86,.045,.7),"#4fa9c4",{glow:.28,grad:0}],[g(.3,.065,1.9),"#a6e0ea",{glow:.4,grad:0}]]};
const FOAM=()=>[[sph(.5,8,5),"#f0fcff",{s:[.22,.1,1],glow:.6,grad:0}]];
const LAKE=()=>{const l=[[new T.CircleGeometry(1,56),"#3c9dba",{r:[-PI/2,0,0],glow:.3,grad:0}]];for(let i=0;i<5;i++)l.push([tor(.22+i*.18,.006,4,56),"#dff8fd",{p:[0,.004*(i+1),0],r:[PI/2,0,0],glow:.8,grad:0}]);return l};
const at=(h,aim,max)=>{const t=aim.target;if(t&&NB.dist(h,t)<max+1)return{x:t.x,z:t.z};const q=aim.clamp(max);return{x:q.x,z:q.z}};

/* ---------------- Z: Stand Like Sand ---------------- */
function crumble(h,x,z,ab){sfx("leaf",{pitch:.5,vol:.8});sfx("land",{pitch:.7,vol:.5});fx("burst",x,.9,z,{school:"steel",n:18,speed:4.5,size:.34,up:2});fx("ring",x,z,1.8,{school:"steel",dur:.3});
 if(!NB.rank("sk5"))return;const r=2.9*area(h);sfx("slam",{pitch:1.1,vol:.8});fx("explode",x,z,r,{school:"steel",dur:.45});light(x,1.4,z,"steel",30,.25,8);hit(h,C.circle("hero",x,z,r).filter(e=>(e.sandT||0)<NB.time&&(e.sandT=NB.time+1)),SW.crumb,ab,{kind:"second",heavy:true,knock:8,from:{x,z},stop:.03,shake:.2,sfx:"hitHeavy"})}
/* the paint of a foe, to lay sand over it */
const SAND=new T.Color("#e6c6a0"),paint=e=>{let u=null;if(e.model&&e.model.root)e.model.root.traverse(o=>{const q=o.material&&o.material.userData&&o.material.userData.u;if(!u&&q&&q.flash&&q.flashCol)u=q});return u};
function statue(h,e,ab){
 const serve=!!NB.rank("sk6"),s=C.control(e,serve?"charm":"pa_sand",serve?SW.serve:SW.sand,{src:h});fx("burst",e.x,.8,e.z,{school:"steel",n:16,speed:3,size:.36,up:4});if(!s||e.boss)return;
 const id=serve?"charm":"pa_sand",m=serve?solid("skull",SKULL):solid("sw pile",PILE),z0=clamp((e.r||.55)/.5,.9,2),coat=serve?null:paint(e);let x=e.x,z=e.z,tk=0;
 prop({dur:9,drop(){give(serve?"skull":"sw pile",m)},update(dt,o){if(!e.gone&&e.alive){x=e.x;z=e.z}if(e.gone||!e.alive||!C.has(e,id)){if(!e.gone||!e.alive){if(serve)fx("burst",x,2,z,{school:"radiant",n:8,speed:3,size:.16,up:2});else crumble(h,x,z,ab)}return false}
  if(serve){m.position.set(x,(e.y||0)+(e.h||1.8)*1.15+.75+.1*sin(o.t*5),z);m.rotation.set(-.4,o.t*2.5,0);m.scale.setScalar(2.1*Math.min(1,o.t*7));if((tk-=dt)<=0){tk=.12;fx("burst",x,.5,z,{school:"steel",n:3,speed:1.5,size:.22,up:1.2})}return}
  if(coat){coat.flash.value=Math.max(coat.flash.value,.72*Math.min(1,o.t*6));if(!(e.hitT>0))coat.flashCol.value.copy(SAND)}const left=C.has(e,id).t,u=Math.min(1,o.t/.14),q=z0*(u+.25*sin(u*PI)),j=left<.6?sin(o.t*70)*.04:0;m.position.set(x+j,(e.y||0)-.04,z);m.rotation.set(0,x*3+z,0);m.scale.set(q,q*(.95+.1*u),q)}})}
function sandUp(h,aim,ab){const p=at(h,aim,SW.reach*area(h)),r=SW.r*area(h);sfx("ctlHold",{pitch:1.12});sfx("leaf",{pitch:.6});sfx("root",{pitch:.8,vol:.7});fx("ground",p.x,p.z,r,{school:"steel",dur:4});fx("ring",p.x,p.z,r,{school:"steel",dur:.4,fill:true});light(p.x,1.5,p.z,"steel",30,.35,9);shake(.18);
 for(let i=0;i<9;i++){const a=i*2.4,d=r*Math.sqrt((i+.5)/9);C.after(i*.012,()=>fx("burst",p.x+sin(a)*d,.2,p.z+cos(a)*d,{school:"steel",n:8,speed:2,size:.4,up:8}))}
 C.after(.1,()=>{if(h.alive)for(const e of C.circle("hero",p.x,p.z,r))statue(h,e,ab)})}

/* ---------------- X: The River Comes Along ---------------- */
/* a shot that meets the curtain goes home */
function sendBack(h,r,ab){for(const p of C.shots){if(p.team!=="foe"||p.ghost||!(p.dmg>0)||p.r<.05||Math.hypot(p.x-h.x,p.z-h.z)>r)continue;const s=p.src;p.team="hero";p.src=h;p.returned=true;p.hits=[];p.trav=0;p.range=22;p.pierce=0;p.dmg=C.BAT.dmg[0];p.speed=C.BAT.speed;p.homing=9;p.target=s&&s.alive?s:null;p.ang=p.target?NB.ang(p,s):NB.ang(h,p);p.ability=ab;p.crit=0;p.knock=5;p.onTick=null;p.onEnd=null;p.onHit=null;sfx("curtain",{pitch:1.4});fx("burst",p.x,1.2,p.z,{school:"glass",n:10,speed:5,size:.16,up:2});NB.emit("deflect",{h,p,to:p.target,heavy:false,x:p.x,z:p.z})}}
function carry(h,ab){
 const v=h.vars;if(v.along)v.along.t=99;/* thin water under everything: a red warning always stays on top of it */const w=ghost("pacarry",PAWHIRL,{opacity:.3,rim:.2,depthWrite:false}),hang=NB.rank("cu6")?[0,1,2].map(paCurtain):[],R0=SW.carryR*area(h);let tk=0;
 sfx("selfGuard",{pitch:1.04});sfx("water",{pitch:.8,vol:1.1});sfx("moon",{pitch:1.1,vol:.6});fx("ring",h.x,h.z,R0*1.2,{school:"rime",dur:.45,fill:true});fx("column",h.x,h.z,{school:"rime",dur:.6,r:1});light(h.x,2,h.z,"rime",40,.4,10);
 w.renderOrder=-4;w.material.depthWrite=false;w.userData.noInk=true;pool(h,h.x,h.z,SW.carryR,SW.carry,ab,{follow:h,keep:true});if(NB.rank("cu5")){C.shield(h,SW.extra);fx("aura",h,{school:"radiant",dur:.8,r:1.3});sfx("shieldBlock")}if(hang.length)sfx("curtain");
 v.along=prop({dur:SW.carry,drop(){give("pacarry",w);for(const m of hang)give("curtain",m)},update(dt,o){if(!h.alive)return false;const u=Math.min(1,o.t*4)*Math.min(1,(SW.carry-o.t)*3);w.position.set(h.x,.05,h.z);w.rotation.y=-o.t*2.4;w.scale.set(R0*u+.01,.2+.06*sin(o.t*3),R0*u+.01);
  hang.forEach((m,i)=>{m.position.set(h.x,h.y+.05,h.z);m.rotation.set(0,o.t*1.3+i*TAU/3,0);m.scale.set(1.35*u+.01,.92*u+.01,1.35*u+.01)});if(hang.length)sendBack(h,2.4,ab);
  if((tk-=dt)<=0){tk=.09;const a=NB.rand(TAU),q=R0*NB.rand(.7,1);fx("burst",h.x+sin(a)*q,.2,h.z+cos(a)*q,{school:"rime",n:4,speed:2,size:.2,up:3.5})}}})}

/* ---------------- C: No Firm Ground ---------------- */
function mouth(h,aim,ab){
 const p=at(h,aim,SW.reach*area(h)),r=SW.sinkR*area(h),m=solid("sw mouth",MOUTH),l=[];let tk=0,end=false;sfx("foeSlow",{pitch:.9});sfx("root",{pitch:.55});sfx("water",{pitch:.5,vol:.7});fx("ring",p.x,p.z,r*1.1,{school:"steel",dur:.45});light(p.x,1.2,p.z,"steel",26,.35,9);shake(.2);
 if(NB.rank("ri5"))pool(h,p.x,p.z,SW.sinkR*.98,SW.sink,ab,{keep:true});
 prop({dur:SW.sink+.7,drop(){give("sw mouth",m);for(const q of l)if(!q.e.gone&&!q.e.air)q.e.y=0},update(dt,o){
  const on=o.t<SW.sink,u=on?paEase(Math.min(1,o.t/.3)):Math.max(0,1-(o.t-SW.sink)/.4),S=r*(u+(on?.05*sin(Math.min(1,o.t/.4)*PI):0))+.01;m.position.set(p.x,.05,p.z);m.rotation.y=-o.t*(1.7+(on&&SW.sink-o.t<1?2.5:0));m.scale.set(S,1.7*u+.01,S);
  const near=on?C.circle("hero",p.x,p.z,r):[];for(const e of near){const s=C.has(e,"pa_sink");if(s)s.t=.35;else{C.status(e,"pa_sink",{src:h,dur:.35});if(!l.some(q=>q.e===e))l.push({e,s:0})}}
  for(let i=l.length-1;i>=0;i--){const q=l[i],e=q.e;if(e.gone||!e.alive){l.splice(i,1);continue}const deep=e.boss||e.fixed?.12:.62*Math.min(1.3,(e.h||1.8)/1.8);q.s=NB.damp(q.s,near.includes(e)?deep+.05*sin(o.t*6+i):0,5,dt);if(!e.air)e.y=-q.s;if(q.s<.02&&!near.includes(e)){if(!e.air)e.y=0;l.splice(i,1)}}
  if(on&&(tk-=dt)<=0){tk=.1;const a=NB.rand(TAU),q=r*NB.rand(.3,.95);fx("burst",p.x+sin(a)*q,.15,p.z+cos(a)*q,{school:"steel",n:3,speed:1.4,size:.28,up:2})}
  if(!on&&!end){end=true;if(NB.rank("ri6")){const f=C.circle("hero",p.x,p.z,r+.4);sfx("ctlHold",{pitch:.8});sfx("root",{pitch:.7});shake(.25);thump(p.x,p.z,"steel",1.8,24);f.forEach((e,i)=>{const a=i/f.length*TAU;if(!e.boss)C.pull(e,p.x+sin(a)*.6,p.z+cos(a)*.6,.26);C.after(.27,()=>C.control(e,"stun",SW.hold,{src:h}))})}}}})}

/* ---------------- the Curtain-Lifting General ---------------- */
function moonDisc(h,aim,ab){
 const m=solid("sw disc",DISC),sure=isTrue(h,ab),met=[],v0=36;let x=h.x+aim.dx*.8,z=h.z+aim.dz*.8,t=aim.target&&NB.dist(h,aim.target)<11?aim.target:C.nearest("hero",h.x+aim.dx*4,h.z+aim.dz*4,6),home=false,ax=x,az=z,bx=0,bz=0,k=0,len=1,tk=0,again=false;
 const go=()=>{ax=x;az=z;k=0;const q=home?h:t;if(q){bx=q.x;bz=q.z}else{const c=aim.clamp(8);bx=c.x;bz=c.z}len=Math.max(1.6,Math.hypot(bx-ax,bz-az))};go();sfx("moon",{pitch:1.2});sfx("swing",{pitch:1.2});
 prop({dur:5,drop(){give("sw disc",m)},update(dt,o){if(!h.alive)return false;if(home){bx=h.x;bz=h.z}else if(t&&t.alive&&!t.gone){bx=t.x;bz=t.z}k=Math.min(1,k+dt*v0/len);const side=sin(k*PI)*Math.min(1.6,len*.2)*(met.length%2?1:-1),dx=(bx-ax)/len,dz=(bz-az)/len;x=lerp(ax,bx,k)+dz*side;z=lerp(az,bz,k)-dx*side;m.position.set(x,1.2+.3*sin(k*PI),z);m.rotation.set(.12*sin(o.t*20),o.t*26,.12);m.scale.setScalar(1.55*Math.min(1,o.t*12+.3));
  if((tk-=dt)<=0){tk=.022;fx("burst",x,1.15,z,{school:"rime",n:2,speed:.8,size:.2,up:.4})}
  if(k<1)return;
  if(home){const n=Math.min(SW.jumps,met.length);if(n){C.shield(h,SW.back*n);sfx("shieldBlock");fx("ring",h.x,h.z,1.6,{school:"gale",dur:.3});fx("burst",h.x,1.2,h.z,{school:"rime",n:12,speed:4,size:.18,up:2})}return false}
  if(t&&t.alive&&!t.gone){const first=!met.length;met.push(t);sfx("bell",{pitch:.9+.12*met.length,vol:.8});fx("slash",t.x-dx*.7,t.z-dz*.7,Math.atan2(dx,dz),{school:"rime",len:2,arc:2.2,y:1.2,dir:met.length%2?1:-1,heavy:true});light(t.x,1.5,t.z,"rime",28,.2,7);hit(h,[t],SW.disc,ab,{kind:first?undefined:"second",sure,heavy:true,knock:4,from:{x:ax,z:az},stop:first?.05:.025,shake:first?.28:.14,sfx:"hitHeavy",each:e=>C.status(e,"stun",{dur:.6,src:h})});if(first){const p=spot(t.x,t.z,.2);pool(h,p.x,p.z,2.6,8,ab)}}
  let n=null,d0=7.5;if(met.length<SW.jumps)for(const e of C.circle("hero",x,z,7.5)){if(met.includes(e))continue;const d=NB.dist(e,{x,z});if(d<d0){d0=d;n=e}}
  /* nobody else there: it goes round him and strikes the same one once more */
  if(!n&&met.length===1&&!again&&t&&t.alive){again=true;const a=Math.atan2(dx,dz);x+=sin(a)*2.6;z+=cos(a)*2.6;n=t}
  if(n)t=n;else home=true;go()}})}
function lastCurtain(h,ab){
 const x=h.x,z=h.z,k=Math.sqrt(area(h)),r0=8.6*k,r1=3.5*k,sure=isTrue(h,ab),l=[0,1,2].map(paCurtain),T1=.72,T2=1.24;let tk=0,n=0,down=false;sfx("ult");sfx("curtain",{pitch:.7,vol:1.2});C.status(h,"fortify",{dur:2.6,src:h});C.after(T2-.3,()=>{if(h.alive)h.model.play("slam",{dur:.6})});fx("ring",x,z,r0,{school:"rime",dur:.7});
 prop({dur:T2+.45,drop(){for(const m of l)give("curtain",m)},update(dt,o){const u=Math.min(1,o.t/T1),e=u*u*(3-2*u),r=lerp(r0,r1,e),f=paOne((o.t-T2+.1)/.1),out=paOne((o.t-T2)/.45);l.forEach((m,i)=>{const S=(r+out*2.4)/1.3;m.position.set(x,.1+(1-Math.min(1,o.t*5))*4,z);m.rotation.set(0,o.t*.9+i*TAU/3,0);m.scale.set(S,Math.max(.02,(2.1+.5*sin(u*PI))*(1-f*.86)*(1-out*.6)),S)});
  if(o.t<T2){for(const q of C.circle("hero",x,z,r0+.6)){if(q.boss||q.fixed)continue;const d=Math.hypot(q.x-x,q.z-z),lim=Math.max(.8,r-.9-q.r);if(d>lim){q.x=x+(q.x-x)/d*lim;q.z=z+(q.z-z)/d*lim;q.kx=q.kz=0}if(!C.stunned(q))C.status(q,"stun",{dur:.5,src:h})}
   if((tk-=dt)<=0){tk=.05;const a=NB.rand(TAU);fx("burst",x+sin(a)*r,NB.rand(.4,3),z+cos(a)*r,{school:"rime",n:5,speed:2.5,size:.2,up:1})}
   if(n<2&&o.t>.3+n*.4){n++;hit(h,C.circle("hero",x,z,r0),SW.close,ab,{kind:"second",interrupt:true,stop:.02,shake:.25,sfx:"water"});C.heal(h,h,9,{ability:ab});W.wake(h,3)}}
  else if(!down){down=true;const q=5.2*k;sfx("bossSlam",{pitch:.9});sfx("gong",{pitch:.6,vol:1.2});sfx("curtain",{pitch:.6});fx("explode",x,z,q,{school:"rime",dur:.7});fx("ring",x,z,q*1.5,{school:"gale",dur:.6});fx("ground",x,z,q*.9,{school:"rime",dur:5});light(x,3,z,"rime",110,.5,18);shake(.85);hit(h,join(C.circle("hero",x,z,q),C.circle("hero",x,z,r0).filter(e=>e.boss)),SW.fall,ab,{sure,heavy:true,knock:16,from:{x,z},stop:.13,shake:.9,sfx:"hitHeavy",each:e=>C.status(e,"stun",{dur:1.2,src:h})});C.shield(h,SW.wall);C.heal(h,h,9,{ability:ab});fx("heal",h);W.wake(h,3);pool(h,x,z,4,8,ab)}}})}

/* ---------------- the Quiet River ---------------- */
function riverRun(h,aim,ab){
 const a=aim.ang,s=sin(a),c=cos(a),L=15,wide=5*Math.sqrt(area(h)),x0=h.x-s*4,z0=h.z-c*4,xm=x0+s*L/2,zm=z0+c*L/2,m=ghost("sw bed",BED,{opacity:.6,rim:.2,depthWrite:false}),N=26,im=paMany("sw foam","sw foam",FOAM,N),sure=isTrue(h,ab),dur=SW.riverT;im.count=N;
 sfx("wave",{pitch:.8,vol:1.1});sfx("water",{pitch:.7,vol:1.1});W.dome(h);shake(.35);for(let i=0;i<6;i++)C.after(i*.035,()=>{const d=i*2.7+.8;fx("burst",x0+s*d,.4,z0+c*d,{school:"rime",n:16,speed:6,size:.3,up:7});fx("ring",x0+s*d,z0+c*d,wide*.6,{school:"rime",dur:.35})});light(xm,2,zm,"rime",60,.5,15);
 hit(h,C.line("hero",x0,z0,a,L,wide),SW.river,ab,{sure,heavy:true,stop:.06,shake:.35,sfx:["water","hitHeavy"]});
 for(const d of[2.6,7.5,12.4]){const p=spot(x0+s*d,z0+c*d,.1);if(Math.hypot(p.x-x0-s*d,p.z-z0-c*d)<2.5)pool(h,p.x,p.z,2.5,dur,ab,{keep:true})}
 let sip=1;prop({dur,drop(){give("sw bed",m);give("sw foam",im)},update(dt,o){if((sip-=dt)<=0){sip=1;if(h.alive&&inWater(h))C.heal(h,h,SW.drink,{quiet:true,ability:ab})}const u=paEase(Math.min(1,o.t/.3))*Math.min(1,(dur-o.t)/.5);m.position.set(xm,.03,zm);m.rotation.set(0,a,0);m.scale.set(wide*u+.01,1,L*Math.min(1,.2+o.t*4));m.material.opacity=.6*u;m.renderOrder=-4;
  for(let i=0;i<N;i++){const v=5+(i*7%5),d=(o.t*v+i*L/N*3.7)%L,q=(((i*13)%17)/17-.5)*wide*.86+.18*sin(o.t*3+i),e=Math.min(1,d*.8,(L-d)*.8)*u;paPut(im,i,x0+s*d+c*q,.12+.05*sin(o.t*8+i),z0+c*d-s*q,0,a,0,Math.max(.001,(.8+.5*(i%3))*e))}im.instanceMatrix.needsUpdate=true;
  for(const e of C.line("hero",x0,z0,a,L-.8,wide*.92)){const q=C.has(e,"pa_flow");if(q)q.t=.35;else C.status(e,"pa_flow",{src:h,dur:.35});if(!e.boss&&!e.fixed){const f=SW.flow*dt*(e.elite?.6:1);e.x+=s*f;e.z+=c*f}}}})}
/* the lake comes for a while, and he is at home everywhere */
function lake(h,ab){const R0=11,m=ghost("sw lake",LAKE,{opacity:.3,rim:.2,depthWrite:false});sfx("wave",{pitch:.7});sfx("moon",{pitch:.7});fx("ring",h.x,h.z,9,{school:"rime",dur:.6,fill:true});pool(h,h.x,h.z,R0/area(h),SW.lake,ab,{follow:h,keep:true,visual:"none"});let tk=0;
 prop({dur:SW.lake,drop(){give("sw lake",m)},update(dt,o){if(!h.alive)return false;const u=paEase(Math.min(1,o.t/.7))*Math.min(1,SW.lake-o.t);m.position.set(h.x,.045,h.z);m.rotation.y=o.t*.12;m.scale.set(R0*(.3+.7*u)*(1+.012*sin(o.t*2)),1,R0*(.3+.7*u));m.material.opacity=.32*u;m.renderOrder=-4;if((tk-=dt)<=0){tk=.16;const a=NB.rand(TAU),q=R0*Math.sqrt(NB.rand(.02,.9));fx("ring",h.x+sin(a)*q,h.z+cos(a)*q,NB.rand(.5,1.1),{school:"rime",dur:.5})}}})}

/* ---------------- Nine Judges ---------------- */
function court(h,ab){
 const v=h.vars;sfx("bone",{pitch:.7,vol:1.2});sfx("gong",{pitch:1.3,vol:.7});fx("ring",h.x,h.z,3.4*area(h),{school:"gale",dur:.4});light(h.x,2,h.z,"rime",34,.3,9);
 pools(h).slice().forEach((w,i)=>C.after(.05+i*.05,()=>{if(!h.alive||w.t>=w.dur)return;const r=Math.min(w.r+.3,11);sfx("water",{pitch:1+i*.12,vol:.7});if(w.r<6){fx("column",w.x,w.z,{school:"rime",dur:.5,r:r*.45});fx("explode",w.x,w.z,r,{school:"rime",dur:.45})}const l=C.circle("hero",w.x,w.z,r).filter(e=>(e.washT||0)<NB.time);for(const e of l){e.washT=NB.time+.5;fx("beam",e.x,4.5,e.z,e.x,.2,e.z,{school:"rime",w:.5,dur:.22})}hit(h,l,W.PA.wash,ab,{kind:"second",heavy:true,knock:4,from:w,stop:.03,shake:.2,sfx:"hitHeavy"})}));
 if(inWater(h)){C.heal(h,h,W.PA.mercy,{ability:ab});fx("heal",h);sfx("heal",{vol:.6})}
 if(v.court&&v.court.on){v.court.until=NB.time+SW.court;v.court.n=Math.min(6,v.court.n+3);return}
 const im=paMany("sw court","skull",SKULL,6),q=v.court={on:true,until:NB.time+SW.court,n:3},z0=[0,0,0,0,0,0],bit=new Map();let a0=h.face,first=true;
 prop({dur:1e9,drop(){q.on=false;give("sw court",im)},update(dt,o){if(!h.alive)return false;const left=q.until-NB.time;if(left<=0&&z0[0]<.05)return false;a0+=dt*6.4;im.count=6;for(let i=0;i<6;i++){z0[i]=NB.damp(z0[i],i<q.n&&left>0?1:0,11,dt);const a=a0+i*TAU/q.n,r=(2.3+1.25*sin(o.t*2.3+i*2.1))*area(h),x=h.x+sin(a)*r,z=h.z+cos(a)*r,y=1.15+.25*sin(o.t*5+i);paPut(im,i,x,y,z,-.15,a+PI/2,.25,Math.max(.001,2.8*z0[i]));if(z0[i]<.5)continue;
   for(const e of C.circle("hero",x,z,1.05)){if((bit.get(e)||0)>NB.time)continue;bit.set(e,NB.time+.3);fx("slash",x,z,a+PI/2,{school:"gale",len:1.7,arc:1.6,y:1.1});sfx("bite",{pitch:NB.rand(.9,1.2),vol:.5});hit(h,[e],SW.cut,ab,{kind:first?undefined:"second",stop:0,shake:.06,sfx:"bone"});first=false}}im.instanceMatrix.needsUpdate=true}})}
function wings(h){
 C.status(h,"pa_judging",{src:h,dur:SW.wings});sfx("bell",{pitch:.7});sfx("wave",{pitch:1.4,vol:.7});sfx("selfRush",{pitch:.95});fx("column",h.x,h.z,{school:"gale",dur:.7,r:1.1});fx("ring",h.x,h.z,3.4,{school:"gale",dur:.45});light(h.x,2.2,h.z,"gale",50,.45,12);shake(.25);
 const im=paMany("sw wings","pasword",PASWORD,10);let u=0;prop({dur:99,drop(){give("sw wings",im)},update(dt,o){if(!h.alive)return false;const on=!!C.has(h,"pa_judging");u=clamp(u+(on?dt*3.2:-dt*4),0,1);if(!on&&u<=0)return false;const e=u*u*(3-2*u)*(1+.12*sin(Math.min(1,o.t*2)*PI)),f=h.model.root.rotation.y,fl=.1*sin(o.t*4.2);for(let i=0;i<10;i++){const q=i<5?1:-1,j=i%5,el=lerp(1.35,.95-j*.36,e)+fl*(1-j*.12),ya=f+q*(PI/2+.5-.1*j)*e+(1-e)*PI,s=1.42*(1-.09*j)*Math.min(1,u*2+.02),cx=h.x-sin(f)*.32+cos(f)*q*.22,cz=h.z-cos(f)*.32-sin(f)*q*.22,d=1.05*s;paPut(im,i,cx+sin(ya)*cos(el)*d,h.y+1.35+sin(el)*d,cz+cos(ya)*cos(el)*d,-el,ya,0,s+.001)}im.instanceMatrix.needsUpdate=true}})}

/* ---------------- the page ---------------- */
NB.builds.paladin={
 skills:[
  {id:"sw_sand",kind:"control",name:"Stand Like Sand",icon:{glyph:"hourglass",school:"steel"},school:"steel",cd:14,range:9,lock:.5,wind:.18,move:.3,anim:"grab",
   desc:`Foes in the circle turn to sand and stand still for ${SW.sand} seconds.\nKings only stagger.`,use:sandUp},
  {id:"sw_carry",kind:"self",name:"The River Comes Along",icon:{glyph:"wave",school:"rime"},school:"rime",cd:18,range:0,lock:.4,wind:.14,move:.5,keepFace:true,anim:"carry8",
   desc:`For ${SW.carry} seconds your own water walks with you.\nIt hurts foes, protects you and wakes skulls faster.`,use(h,aim,ab){carry(h,ab)}},
  {id:"sw_sink",kind:"weaken",name:"No Firm Ground",icon:{glyph:"spiral",school:"steel"},school:"steel",cd:14,range:9,lock:.55,wind:.18,move:.2,anim:"stir",
   desc:`Quicksand opens for ${SW.sink} seconds. Foes in it are half as fast.\nThey also deal 25% less damage.`,use:mouth}],
 paths:[
  {id:"curtain",name:"The Curtain-Lifting General",glyph:"shield",school:"radiant",line:"Nothing gets past him, and everything goes back."},
  {id:"river",name:"The Quiet River",glyph:"wave",school:"rime",line:"The floor is his, and it heals him."},
  {id:"nine",name:"Nine Judges",glyph:"skull",school:"steel",line:"The skulls never sleep, and they never miss."}],
 nodes:[
  {id:"cu1",path:0,row:1,name:"Bone by Bone",icon:{glyph:"skull",school:"radiant"},max:2,v:{a:[2,1]},desc:"Every skull that wakes gives you a shield of {a#}.",start(h,v){(h.wakes||(h.wakes=[])).push((h,n)=>C.shield(h,v.a*n))}},
  {id:"cu2",path:0,row:1,name:"Chest to the Wind",icon:{glyph:"shield",school:"steel"},max:1,v:{a:[.2,0]},desc:"You take {a%} less damage from the front.",on:{preDamage(e,v,b){const h=NB.hero;if(e.tgt!==h||!e.src||e.src===h||e.kind==="dot"||Math.abs(NB.wrap(NB.ang(h,e.src)-h.face))>1.3)return;e.amount*=1-v.a;if(R().ready(b,.25)){const x=h.x+sin(h.face)*.9,z=h.z+cos(h.face)*.9;fx("slash",x,z,h.face,{school:"glass",len:1.3,arc:2.2,y:1.2});sfx("shieldBlock",{vol:.45,pitch:1.2})}}}},
  {id:"cu3",path:0,row:2,slot:2,name:"The Moon Comes Back",icon:{glyph:"moon",school:"radiant"},max:1,desc:`Moon in a Bucket becomes a moon that jumps to ${SW.jumps} foes: ${num(SW.disc)} each.\nIt returns with a small shield for every foe.`,
   change(ab){ab.name="The Moon Comes Back";ab.icon={glyph:"moon",school:"radiant"};ab.range=10;ab.desc=`Throw the moon. It jumps to ${SW.jumps} foes for ${num(SW.disc)} each and leaves a pool.\nIt returns with ${num(SW.back)} shield for every foe.`;ab.wind=.17;ab.lock=.4;ab.anim="discus";ab.use=moonDisc}},
  {id:"cu4",path:0,row:2,name:"Return to Sender",icon:{glyph:"trap",school:"radiant"},max:2,v:{a:[34,18]},desc:"When your shield stops a hit, the attacker takes {a#}.",on:{damage(e,v,b){const h=NB.hero,s=e.src;if(e.tgt!==h||!(e.absorbed>0)||!s||s.team!=="foe"||!s.alive||!R().ready(b,.12))return;fx("beam",h.x,1.2,h.z,s.x,1.2,s.z,{school:"radiant",w:.2,dur:.2});sfx("bell",{pitch:1.5,vol:.5});R().hit(b,s,v.a,"radiant",{knock:6})}}},
  {id:"cu5",path:0,row:3,pick:"a",slot:7,name:"High Water Mark",icon:{glyph:"drop",school:"radiant"},max:1,desc:`The River Comes Along also gives you a shield of ${num(SW.extra)}.`},
  {id:"cu6",path:0,row:3,pick:"a",slot:7,name:"Curtain All Around",icon:{glyph:"cloak",school:"radiant"},max:1,desc:"With The River Comes Along a curtain hangs around you.\nIt sends shots back from every side."},
  {id:"cu7",path:0,row:4,name:"Shield First",icon:{glyph:"anvil",school:"radiant"},max:1,desc:`Your fourth light attack hits a second time for your shield, up to ${num(SW.most)}.`,
   form:{LLLL:old=>({desc:old.desc+`\nIt hits again for your shield, up to ${num(SW.most)}.`,use(h,q,ab,c){old.use.call(this,h,q,ab,c);const n=Math.min(SW.most,h.shield||0);if(n<5)return;C.after(.1,()=>{if(!h.alive)return;const r=3.4*area(h),m=solid("sw disc",DISC);prop({dur:.26,drop(){give("sw disc",m)},update(dt,o){const k=o.t/.26,a=h.face-1.9+k*TAU;m.position.set(h.x+sin(a)*r*.7,1.25,h.z+cos(a)*r*.7);m.rotation.set(.5,a,0);m.scale.setScalar(2.3*sin(Math.min(1,k*1.15)*PI)+.01)}});fx("ring",h.x,h.z,r,{school:"gale",dur:.3});sfx("gong",{pitch:1.5,vol:.7});sfx("shieldBlock");hit(h,C.circle("hero",h.x,h.z,r),n,ab,{kind:"second",heavy:true,knock:8,stop:.04,shake:.22,sfx:"hitHeavy"})})}})}},
  {id:"cu8",path:0,row:5,slot:5,name:"The Last Curtain",icon:{glyph:"crown",school:"rime"},max:1,desc:`Your ultimate closes a curtain around all foes, then drops it for ${num(SW.fall)}.\nYou get a shield of ${num(SW.wall)}.`,
   change(ab){ab.name="The Last Curtain";ab.icon={glyph:"cloak",school:"rime"};ab.range=8;ab.desc=`Heaven's curtain closes around all foes, then drops for ${num(SW.fall)}.\nYou get a shield of ${num(SW.wall)}, and all skulls wake.`;ab.use=(h,aim,a)=>lastCurtain(h,a)}},

  {id:"ri1",path:1,row:1,name:"Deep Water",icon:{glyph:"drop",school:"rime"},max:2,v:{a:[1,.6]},desc:"Your own water deals {a%} more damage.",on:{preDamage(e,v){if(e.src===NB.hero&&e.kind==="dot"&&e.school==="rime"&&e.ability)e.amount*=1+v.a}}},
  {id:"ri2",path:1,row:1,name:"Feet in the Water",icon:{glyph:"foot",school:"rime"},max:1,v:{a:[4,0],b:[.15,0]},desc:"In your own water you heal {a#} a second and take {b%} less damage.",on:{preDamage(e,v){if(e.tgt===NB.hero&&e.src&&e.src!==NB.hero&&inWater(NB.hero))e.amount*=1-v.b}},tick(dt,v,b){const h=NB.hero;if(!h||!h.alive||!inWater(h)||!R().ready(b,1))return;if(C.heal(h,h,v.a,{quiet:true})>0)fx("burst",h.x,.6,h.z,{school:"verdant",n:4,speed:1.2,size:.15,up:2.4})}},
  {id:"ri3",path:1,row:2,slot:4,name:"A River Through the Room",icon:{glyph:"wave",school:"glass"},max:1,desc:`The Moon Tree becomes a river: ${num(SW.river)} damage. It heals you and moves foes.\nNothing can hurt you for ${W.PA.safe} seconds.`,
   change(ab){ab.name="A River Through the Room";ab.icon={glyph:"wave",school:"glass"};ab.range=11;ab.desc=`A river runs through the room for ${SW.riverT} seconds: ${num(SW.river)} damage. It heals you and moves foes.\nNothing can hurt you for ${W.PA.safe} seconds.`;ab.use=riverRun}},
  {id:"ri4",path:1,row:2,name:"Old River Medicine",icon:{glyph:"gourd",school:"verdant"},max:2,v:{a:[.15,.1]},desc:"Everything that heals you heals {a%} more.",mods(m,v){m.heal+=v.a}},
  {id:"ri5",path:1,row:3,pick:"a",slot:8,name:"Wet Sand",icon:{glyph:"spiral",school:"rime"},max:1,desc:"No Firm Ground is also your own water.\nIt hurts foes and protects you."},
  {id:"ri6",path:1,row:3,pick:"a",slot:8,name:"The Bottom Has Arms",icon:{glyph:"hand",school:"steel"},max:1,desc:`When No Firm Ground closes, it pulls foes together and holds them ${SW.hold} seconds.`},
  {id:"ri7",path:1,row:4,name:"Wet Footprints",icon:{glyph:"foot",school:"glass"},max:1,desc:"Every dash leaves a pool of your own water.\nYou can have six pools instead of four.",on:{dash(e){const h=e.h;pool(h,h.x,h.z,1.9,5,h.abs[2]);sfx("splash",{pitch:1.4,vol:.6});fx("burst",h.x,.3,h.z,{school:"rime",n:12,speed:4,size:.22,up:5})}}},
  {id:"ri8",path:1,row:5,name:"Eight Hundred Miles",icon:{glyph:"crown",school:"glass"},max:1,desc:`After your ultimate the whole room is your water for ${SW.lake} seconds.`,on:{ability(e){if(e.a.slot===5)C.after(1.5,()=>{if(e.h.alive)lake(e.h,e.a)})}}},

  {id:"sk1",path:2,row:1,name:"Stricter Laws",icon:{glyph:"book",school:"steel"},max:2,v:{a:[.1,.06]},desc:"Low Tide deals {a%} more damage.",mods(m,v){m.slot[3]+=v.a}},
  {id:"sk2",path:2,row:1,name:"Light Sleepers",icon:{glyph:"skull",school:"steel"},max:1,desc:"Critical hits wake a skull.",on:{damage(e,v,b){if(e.crit&&e.src===NB.hero&&e.kind!=="dot"&&e.kind!=="boon"&&e.tgt.team==="foe"&&R().ready(b,.8))W.wake(NB.hero,1)}}},
  {id:"sk3",path:2,row:2,slot:3,name:"The Court Is in Session",icon:{glyph:"skull",school:"glass"},max:1,desc:`Low Tide now sends its skulls around you for ${SW.court} seconds.\nEvery bite deals ${num(SW.cut)}. Your water still falls.`,
   change(ab){ab.name="The Court Is in Session";ab.icon={glyph:"skull",school:"glass"};ab.range=4;ab.desc=`Costs ${W.PA.cost} skulls. They circle you for ${SW.court} seconds and bite for ${num(SW.cut)}.\nFoes in your water take ${num(W.PA.wash)}. It heals you there.`;ab.use=(h,aim,a)=>court(h,a)}},
  {id:"sk4",path:2,row:2,name:"Nothing Escapes Them",icon:{glyph:"eye",school:"steel"},max:2,v:{a:[.04,.03]},desc:"Your critical chance is {a%} higher.",mods(m,v){m.crit+=v.a}},
  {id:"sk5",path:2,row:3,pick:"a",slot:6,name:"Dust to Dust",icon:{glyph:"hourglass",school:"ember"},max:1,desc:`When a sand statue falls apart, foes nearby take ${num(SW.crumb)}.`},
  {id:"sk6",path:2,row:3,pick:"a",slot:6,name:"Called as Witnesses",icon:{glyph:"mask",school:"steel"},max:1,desc:`Stand Like Sand makes foes fight each other for ${SW.serve} seconds instead.`,change(ab){ab.desc=`Foes in the circle fight each other for ${SW.serve} seconds.\nKings only stagger.`}},
  {id:"sk7",path:2,row:4,name:"One More Thing",icon:{glyph:"bolt",school:"steel"},max:1,desc:`Every heavy attack sends a skull after a foe for ${num(SW.send)}.`,on:{form(e){if(!e.a||e.a.slot!==1)return;const h=e.h;C.after((e.wind||.2)+.06,()=>{if(!h.alive)return;const t=C.nearest("hero",h.x+sin(h.face)*2.5,h.z+cos(h.face)*2.5,9);if(!t)return;sfx("bone",{pitch:1.3});const ab=h.abs[1];seek("skull",SKULL,t,.16+NB.dist(h,t)*.02,{x:h.x,y:2,z:h.z,s:2.4,land(q){fx("burst",q.x,1.2,q.z,{school:"radiant",n:12,speed:6,size:.18,up:2});fx("ring",q.x,q.z,1.2,{school:"rime",dur:.25});hit(h,[q],SW.send,ab,{kind:"second",school:"rime",stop:.015,shake:.1,sfx:["bone","bite"]})}})})}}},
  {id:"sk8",path:2,row:5,name:"Wings of the Nine",icon:{glyph:"wing",school:"radiant"},max:1,desc:`When all five skulls are awake you grow wings for ${SW.wings} seconds.\nYou deal 20% more damage, and Low Tide costs one skull less.`,tick(dt,v,b){const h=NB.hero;if(h&&h.alive&&h.vars.skulls>=W.PA.skulls-.01&&!C.has(h,"pa_judging")&&R().ready(b,1))wings(h)}}
 ]};
const init=NB.classes.paladin.init;NB.classes.paladin.init=function(h){init.call(this,h);NB.runOn("roomStart",()=>{h.vars.along=null;h.vars.court=null});for(const[k,p]of[["sw pile",PILE],["sw mouth",MOUTH],["sw disc",DISC]])give(k,solid(k,p));give("sw bed",ghost("sw bed",BED,{opacity:.6,rim:.2,depthWrite:false}));give("sw lake",ghost("sw lake",LAKE,{opacity:.3,rim:.2,depthWrite:false}))};
})();
