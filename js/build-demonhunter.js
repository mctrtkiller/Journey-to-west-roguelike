/* The build of the Little White Dragon: three new skills and three ways to stop being a horse. 1 the open road, 2 his father's house, 3 pearls */
"use strict";(()=>{
const C=NB.combat,K=NB.kit.close,R=NB.kit.run,D=NB.kit.dragon,F_=NB.kit.fx,{DEF,STEP_L,STEP_R,REST,tube}=NB.kit.heroes,T=THREE,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,num=v=>NB.n(v),ME="demonhunter";
const{solid,ghost,prop,give,hit,haul,spot,thump,light,shake,sfx,fx,area,lerp,sph,cyl,box,cone,tor,seg,isTrue,paMany,paPut,paOne,paEase,land}=K,{DH,isD,spout,swell,splashes,dropPearl,PEARLC,BRASS,JADE,JADE2}=D;
const v3=new T.Vector3(),q3=new T.Quaternion(),s3=new T.Vector3(),m4=new T.Matrix4(),e3=new T.Euler(0,0,0,"YXZ"),hyp=Math.hypot,me=()=>{const h=NB.hero;return h&&h.cls===ME&&h.alive?h:null};

/* ======== poses, on both of his bodies ======== */
for(const P of[DEF.demonhunter,DEF[D.DRAGON]]){const p=P.pose;Object.assign(P.moves,{
 /* throw, and then the pull, with the whole back */
 dh_tie:{k:[[.2,"O",{...p.back,p:[0,-.08,-.1],...STEP_L}],[.36,"I",{...p.fwd,c:[.28,.4,0],p:[0,-.12,.14],sq:-.05}],[.58,"O",{...p.back,c:[-.22,-.5,0],n:[.1,.3,0],p:[0,-.18,-.16],...STEP_R}],[.84,"s",{}],REST]},
 /* down to the ground, and up with both arms: the sky does as it is told */
 dh_rain:{glow:.7,k:[[.24,"O",{...p.down,p:[0,-.28,0],sq:-.12}],[.48,"I",{...p.up,lift:.26,sq:.1,p:[0,0,0],n:[-.4,0,0]}],[.8,"s",{lift:.2}],REST]},
 dh_stamp:{k:[[.3,"O",{...p.over,lift:.16,p:[0,0,-.06]}],[.48,"I",{...p.down,lift:0,p:[0,-.26,.12],sq:-.08,...STEP_L}],[.76,"l",{}],REST]},
 dh_look:{glow:1,k:[[.32,"O",{...p.down,p:[0,-.2,0]}],[.52,"I",{...p.win,p:[0,0,0],sq:.06}],[.82,"s",{}],REST]}
})}

/* ======== props ======== */
const LEATHER="#cfe8e4";
/* a hitching post of stone with a small lion on it, as they stand before every good inn */
const POST=()=>[[cyl(.36,.46,.26,8),"#8d948f",{p:[0,.13,0]}],[cyl(.24,.29,1.5,8),"#c3c8bf",{p:[0,.95,0],grad:.35}],[cyl(.36,.27,.16,8),"#a4aaa3",{p:[0,1.74,0]}],[cyl(.33,.36,.08,8),"#c9cec5",{p:[0,1.86,0]}],
 [sph(.23,10,8),"#dfe3da",{p:[0,2.06,-.05],s:[.95,1,1.15],glow:.12}],[sph(.2,10,8),"#e6e9e1",{p:[0,2.36,.1],glow:.14}],...Array.from({length:9},(_,i)=>[sph(.075,6,5),"#b7beb4",{p:[sin(i/9*TAU)*.2,2.38+cos(i/9*TAU)*.2,.02]}]),[box(.14,.09,.1),"#cfd4ca",{p:[0,2.3,.27]}],...[-1,1].map(q=>[sph(.035,6,5),"#1d3a48",{p:[q*.075,2.42,.27]}]),...[-1,1].map(q=>[sph(.075,7,5),"#dfe3da",{p:[q*.13,1.95,.2],s:[.9,.7,1.3]}]),
 ...[1.2,1.3,1.4].map(y=>[tor(.3,.05,6,18),LEATHER,{p:[0,y,0],r:[PI/2,.08,0],glow:.15}]),[tor(.15,.035,6,16),BRASS,{p:[0,1.28,.36],r:[.3,0,0],glow:.6}]];
const ROPE=()=>[[cyl(.055,.055,1,6),LEATHER,{p:[0,0,.5],r:[PI/2,0,0],glow:.3}]];
const LOOP=()=>[[tor(1,.12,6,22),LEATHER,{r:[PI/2,0,0],glow:.3}],...[0,1,2,3].map(i=>[tor(.16,.05,5,10),BRASS,{p:[sin(i*PI/2)*1.04,0,cos(i*PI/2)*1.04],r:[0,i*PI/2,0],glow:.7}])];
const BUBBLE=()=>[[sph(1,24,18),"#a9e6ee",{glow:.35,grad:0}],[sph(.16,10,8),"#ffffff",{p:[-.42,.55,.6],s:[1.5,.9,.6],glow:2,grad:0}],[sph(.07,8,6),"#ffffff",{p:[-.16,.76,.5],glow:2,grad:0}]];
const DROP=()=>[[cyl(.01,.02,.95,4),"#d6f5fb",{glow:1.1,grad:0}]];
/* the seal of the West Sea: jade, a small dragon asleep on the handle, and the print it leaves */
const STROKES=[[-.36,.52,.06,.5],[-.36,0,.06,1.1],[.36,0,.06,1.1],[0,.5,.8,.07],[0,.22,.44,.07],[0,-.02,.52,.07],[0,.24,.07,.5],[-.13,-.3,.07,.42],[.13,-.3,.07,.42],[0,-.52,.7,.07]];
const PRINT=()=>[...[[0,.86,1.8,.12],[0,-.86,1.8,.12],[.86,0,.12,1.8],[-.86,0,.12,1.8]].concat(STROKES).map(([x,z,w,d])=>[box(w,.03,d),"#8df0ee",{p:[x,0,z],glow:1.5,grad:0}])];
const SEALS=()=>[[box(2,1.05,2),"#8fd6bd",{p:[0,.62,0],glow:.25,grad:.3}],[box(2.08,.14,2.08),"#4f9f88",{p:[0,.2,0]}],[box(1.7,.16,1.7),"#d9f4e4",{p:[0,1.2,0],glow:.3}],[tube([[-.6,1.36,-.4],[-.1,1.5,-.62],[.5,1.42,-.3],[.55,1.52,.3],[0,1.6,.5],[-.45,1.62,.2],[-.2,1.86,-.05],[.12,2.0,.2]],[[.02,.02],[.12,.12],[.16,.16],[.18,.18],[.19,.19],[.18,.18],[.16,.16],[.13,.13]],8,40),"#e9fbf2",{glow:.35,grad:.2}],[sph(.24,10,8),"#f4fff9",{p:[.16,2.04,.36],s:[.9,.8,1.35],glow:.4}],...[-1,1].map(q=>[cone(.045,.34,5),"#c9a14a",{p:[.16+q*.1,2.26,.22],r:[-.6,0,-q*.25],glow:.5}])];
const PLUG=()=>[[cyl(.62,.5,.5,14),"#b98a5a",{p:[0,.25,0],grad:.4}],[cyl(.66,.66,.09,14),"#7f5a38",{p:[0,.5,0]}],[tor(.24,.06,6,16),BRASS,{p:[0,.74,0],glow:.7}],...[0,1,2,3,4,5,6].map(i=>[tor(.13,.04,5,10),BRASS,{p:[0,1.05+i*.23,0],r:[0,i%2*PI/2,0],s:[.8,1.2,1],glow:.6}])];
const BIGP=()=>[[sph(1,26,20),PEARLC,{glow:1.05,grad:.25}],[sph(.3,12,9),"#ffffff",{p:[-.42,.5,.62],s:[1.3,.8,.6],glow:2.4,grad:0}],[tor(1.06,.05,6,44),"#8fe6e6",{r:[1.2,0,.4],glow:1.5,grad:0}],[tor(1.08,.04,6,44),"#c9f2de",{r:[.4,0,-.7],glow:1.5,grad:0}],...[0,1,2,3,4,5].map(i=>[cone(.2,.85,6),"#c9f4f4",{p:[sin(i*1.05)*.8,.3+.25*(i%2),-cos(i*1.05)*.8],r:[-cos(i*1.05)*-.9,0,-sin(i*1.05)*.9],glow:1.5,grad:0}])];
const line=(im,i,x0,y0,z0,x1,y1,z1,w)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0,l=hyp(dx,dy,dz)||.01;m4.compose(v3.set(x0,y0,z0),q3.setFromEuler(e3.set(-Math.asin(dy/l),Math.atan2(dx,dz),0)),s3.set(w,w,l));im.setMatrixAt(i,m4)};
const none=(im,i)=>paPut(im,i,0,-9,0,0,0,0,.0001);

/* ======== numbers and states ======== */
const V={scale:55,tie:3,rain:8,fury:6,name:8,look:5,look1:48,slipT:4,bolt:85,wake:55,run:200,plug:3,plug1:60,seal:220,pillar:55,pillarT:5,sweep:220,skip:32,big:75,hops:7,bub:220,moon:26,prince:5,every:16};
[["dh_tied",{name:"Tied to a Post",glyph:"rope",school:"rime",dur:V.tie,stun:true}],
 ["dh_bubble",{name:"In a Bubble",glyph:"orb",school:"glass",dur:V.tie,stun:true}],
 ["dh_rain",{name:"Rain Without a Permit",desc:"You move and attack 25% faster, and Fury comes by itself.",glyph:"drop",school:"rime",harmful:false,dur:V.rain,mods:{speed:1.25,haste:1.25}}],
 ["dh_named",{name:"Named in a Letter",desc:"Deals 30% less damage, takes 15% more.",glyph:"stele",school:"verdant",dur:V.name,mods:{dealt:.7,taken:1.15}}]
].forEach(([i,d])=>NB.defStatus(i,d));
const AB={tie:{id:"dh_tie",name:"Tied to a Post",slot:4,school:"rime"},bolt:{id:"dh_bolt",name:"Cloudburst",slot:3,school:"glass"},wake:{id:"dh_wake",name:"The Water Follows",slot:3,school:"rime"},run:{id:"dh_run",name:"The Long Way Home",slot:3,school:"rime"},plug:{id:"dh_plug",pow:1,name:"He Pulls the Plug",slot:2,school:"rime"},scale:{id:"dh_scale",name:"Scales on End",slot:3,school:"glass"},pillar:{id:"dh_pillar",name:"Pillars of the Palace",slot:3,school:"rime"},sweep:{id:"dh_sweep",name:"His Whole Length",slot:3,school:"rime"},skip:{id:"dh_skip",name:"Skipping Stones",slot:3,school:"glass"},moon:{id:"dh_moon",name:"Moon on the Water",slot:3,school:"glass"},prince:{id:"dh_prince",name:"The Prince Comes by Himself",slot:3,school:"rime"}};

/* ======== Z: a post, and everybody on it ======== */
function tie(h,aim,ab){
  const c=aim.clamp(8),q=spot(c.x,c.z,.4),x=q.x,z=q.z,r=4*area(h),bub=NB.rank("pe5"),pay=NB.rank("pe6"),N=10,list=[];
  const land=()=>{sfx("ctlHold",{pitch:1.16});for(const e of C.circle("hero",x,z,r).slice(0,N)){const s=C.control(e,bub?"dh_bubble":"dh_tied",V.tie,{src:h});if(!s)continue;if(!e.boss)C.interrupt(e,true);list.push(e);if(pay)for(let i=0;i<2;i++)C.after(.25+i*.18,()=>dropPearl(h,e.x,e.z,.8));if(!e.boss){const d=hyp(e.x-x,e.z-z),a=d>.4?Math.atan2(e.x-x,e.z-z):aim.ang+PI*.4*list.length,w=1.05+(e.r||.5);s.px=x+sin(a)*w;s.pz=z+cos(a)*w}if(bub)bubble(h,e,s)}};
  if(bub){sfx("water",{pitch:1.3});D.spit(h,aim.ang,aim.dist||4);C.after(.12,()=>{if(!h.alive)return;sfx("splash",{pitch:1.2});spout(x,z,.5,.75);fx("ring",x,z,r,{school:"rime",dur:.35});splashes(x,z,r*.6,6);light(x,1.4,z,"glass",30,.3,9);shake(.14);land()});return}
  const g=solid("dh post",POST),ro=paMany("dh ropes","dh rope",ROPE,N),lo=paMany("dh loops","dh loop",LOOP,N);sfx("rope",{pitch:1.2});sfx("gust",{pitch:1.3,vol:.6});
  C.after(.15,()=>{if(!h.alive)return;sfx("stamp",{pitch:1.15,vol:1.1});sfx("chain",{pitch:1.4,vol:.7});thump(x,z,"rime",1.5,30);fx("ring",x,z,r,{school:"rime",dur:.34});shake(.24);land();C.after(.12,()=>sfx("rope",{pitch:.8}))});
  let off=0;prop({dur:V.tie+1.2,drop(){give("dh post",g);give("dh ropes",ro);give("dh loops",lo)},update(dt,o){const t=o.t,k=paOne(t/.15),yank=t>.15?sin((t-.15)*34)*Math.exp(-(t-.15)*7)*.12:0;let n=0;
    if(t>.4&&!list.some(e=>e.alive&&C.has(e,"dh_tied"))&&!off)off=t;const out=off?paOne((t-off)/.3):0;if(out>=1)return false;
    g.position.set(x,lerp(7,0,k*k)-2.6*out*out,z);g.rotation.set(yank,.4+x,yank*.7+(n?.02*sin(t*40):0));g.scale.setScalar(1.25);
    for(let i=0;i<N;i++){const e=list[i],on=e&&e.alive&&!e.gone&&(e.boss?t<.75:C.has(e,"dh_tied"));if(!on){none(ro,i);none(lo,i);continue}n++;const u=paEase(paOne((t-.15)/.1)),hh=e.boss?1.6:(e.h||1.8)*.5+(e.y||0);line(ro,i,x,1.62,z,lerp(x,e.x,u),lerp(1.62,hh,u),lerp(z,e.z,u),1);paPut(lo,i,e.x,hh,e.z,.12*sin(t*13+i),t*2+i,.12*cos(t*11+i),((e.r||.5)+.2)*(1+.6*(1-u)));
      if(!e.boss&&e.alive){e.face=NB.turn(e.face,Math.atan2(e.x-x,e.z-z)+.5*sin(t*8+i*2),7*dt)}}
    ro.instanceMatrix.needsUpdate=lo.instanceMatrix.needsUpdate=true}});
}
function bubble(h,e,s){
  const sec=s.dur,g=ghost("dh bubble",BUBBLE,{opacity:.24,rim:1,rimColor:0xf2ffff}),H=(e.h||1.8),R0=e.boss?1:Math.max(H*.62,(e.r||.5)+.5);if(!e.boss&&!e.fixed&&!e.flying)e.air={t:0,dur:sec,h:1.05*(e.elite?.7:1),y0:e.y||0};
  prop({dur:sec+.3,drop(){give("dh bubble",g)},update(dt,o){const k=paEase(paOne(o.t/.16)),w=1+.05*sin(o.t*8+e.id),on=e.alive&&!e.gone&&(e.boss?o.t<.8:C.has(e,"dh_bubble")&&o.t<sec-.02);g.position.set(e.x,(e.y||0)+(e.boss?H*.5:H*.5),e.z);g.scale.set(R0*k*w,R0*k*(2-w),R0*k*w);g.rotation.set(0,o.t*.6,.1*sin(o.t*3));
    if(on)return;sfx("pop",{pitch:.9+NB.rand(.3)});sfx("splash",{pitch:1.5,vol:.5});fx("explode",e.x,e.z,1.8,{school:"glass",dur:.35});fx("burst",e.x,H*.6,e.z,{school:"rime",n:14,speed:7,size:.18,up:3});light(e.x,1.3,e.z,"glass",22,.2,6);if(h.alive&&e.alive&&!e.gone){hit(h,[e],V.bub,AB.tie,{kind:"second",school:"glass",heavy:true,stop:.02,shake:.12,sfx:null})}return false}})}

/* ======== X: rain ======== */
function rain(h,aim,ab){
  C.status(h,"dh_rain",{dur:V.rain,src:h});sfx("selfRush",{pitch:1.1});sfx("rain",{pitch:1,vol:1});sfx("warDrum",{pitch:.7,vol:.6});fx("column",h.x,h.z,{school:"rime",dur:.6,r:1.3});fx("ring",h.x,h.z,5,{school:"rime",dur:.4});splashes(h.x,h.z,1.6,6);light(h.x,2.4,h.z,"rime",46,.4,13);shake(.12);C.after(2.6,()=>C.has(h,"dh_rain")&&sfx("rain",{vol:.7}));C.after(5.2,()=>C.has(h,"dh_rain")&&sfx("rain",{vol:.6}));
  const v=h.vars;v.boltT=.5;if(v.wet)return;const N=110,im=paMany("dh drops","dh drop",DROP,N),X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),W=8;for(let i=0;i<N;i++){const a=i*2.4,r=W*Math.sqrt((i+.5)/N);X[i]=sin(a)*r;Z[i]=cos(a)*r;Y[i]=NB.rand(0,6)}
  im.castShadow=false;let tk=0,k=0;v.wet=prop({dur:99,drop(){give("dh drops",im);v.wet=null},update(dt,o){const on=h.alive&&C.has(h,"dh_rain");k=Math.min(1,Math.max(0,k+(on?4:-3)*dt));if(!on&&k<=0)return false;
    for(let i=0;i<N;i++){Y[i]-=(17+i%5)*dt;if(Y[i]<0)Y[i]+=6;paPut(im,i,h.x+X[i]+Y[i]*.12,Y[i]+.4,h.z+Z[i],0,0,-.12,k*(i%3?1:1.5))}im.instanceMatrix.needsUpdate=true;
    if((tk-=dt)<=0){tk=.07;const a=NB.rand(TAU),r=W*Math.sqrt(NB.rand(1));fx("burst",h.x+sin(a)*r,.08,h.z+cos(a)*r,{school:"rime",n:3,speed:1.6,size:.09,up:2.4});if(NB.rand(1)<.4)fx("ring",h.x+sin(a)*r,h.z+cos(a)*r,.6,{school:"rime",dur:.3})}}});
}
function bolt(h){const t=C.nearest("hero",h.x,h.z,9);if(!t)return;const x=t.x,z=t.z,a=NB.rand(TAU);let px=x+sin(a)*1.6,py=11,pz=z+cos(a)*1.6;for(let i=1;i<=4;i++){const k=i/4,nx=x+(i<4?NB.rand(-.9,.9):0),nz=z+(i<4?NB.rand(-.9,.9):0),ny=11*(1-k)+.1;for(const[w,s]of[[.5,"glass"],[.2,"gale"]])fx("beam",px,py,pz,nx,ny,nz,{school:s,w,dur:.18});px=nx;py=ny;pz=nz}
  sfx("clap",{pitch:1.3,vol:.8});sfx("snap",{pitch:.7});fx("explode",x,z,2.3*area(h),{school:"glass",dur:.32});thump(x,z,"glass",1.1,46);hit(h,C.circle("hero",x,z,2.3*area(h)),V.bolt,AB.bolt,{kind:"second",heavy:true,knock:1,stop:.015,shake:.14,sfx:null})}

/* ======== C: a letter with a seal under it ======== */
function letter(h,aim,ab){
  const c=aim.target&&aim.dist<9?aim.target:aim.clamp(7),x=c.x,z=c.z,r=4.4*area(h),g=solid("dh seal",SEALS),p=solid("dh print",PRINT),a0=.18,hv=NB.rank("fa5");sfx("page",{pitch:.9});sfx("gust",{pitch:.8,vol:.6});
  prop({dur:3.2,drop(){give("dh seal",g);give("dh print",p)},update(dt,o){const t=o.t,k=paOne(t/.2),u=paEase(paOne((t-.42)/.3)),s=1.02*Math.sqrt(area(h))*(hv?1.25:1);g.visible=t<.74;g.position.set(x,lerp(9,0,k*k*k)+9*u*u,z);g.rotation.set(0,a0,0);const sq=t>.2&&t<.36?1-.22*sin((t-.2)/.16*PI):1;g.scale.set(s*(2-sq),s*sq,s*(2-sq));
    p.visible=t>.2;const f=1-paOne((t-2.4)/.8);p.position.set(x,.05,z);p.rotation.set(0,a0,0);p.scale.setScalar(s*(1.4+.05*sin(t*5))*Math.max(.01,f))}});
  C.after(.2,()=>{if(!h.alive)return;sfx("stamp",{pitch:.8,vol:1.4});sfx("slam",{pitch:1.1});sfx("foeWeak",{pitch:1.24});fx("explode",x,z,r*.6,{school:"verdant",dur:.4});fx("ring",x,z,r,{school:"rime",dur:.4});thump(x,z,"rime",2,44);shake(hv?.34:.26);const l=C.circle("hero",x,z,r);if(hv&&l.length)hit(h,l,V.seal,AB.tie,{kind:"second",school:"verdant",heavy:true,stop:.05,shake:.2,sfx:"hitHeavy",each:e=>C.control(e,"stun",1,{src:h})});for(const e of l)if(e.alive)C.status(e,"dh_named",{dur:V.name,src:h});marks(h)});
}
/* the small print over everybody who is named */
let marking=null;
function marks(h){if(marking)return;const N=12,im=paMany("dh marks","dh print",PRINT,N);im.castShadow=false;marking=prop({dur:999,drop(){give("dh marks",im);marking=null},update(dt,o){let n=0;for(const e of NB.ents)if(n<N&&e.foe&&e.alive&&!e.gone&&C.has(e,"dh_named")){const s=C.has(e,"dh_named"),k=paEase(paOne((s.dur-s.t)/.2))*Math.min(1,s.t*4),b=e.boss;paPut(im,n++,e.x,(e.y||0)+(e.h||1.8)+(b?.9:.62)+.05*sin(o.t*4+e.id),e.z,PI/2-.5,.5*sin(o.t*2+e.id),0,(b?.5:.27)*(1+.8*(1-k))*Math.max(.01,k))}if(!n&&o.t>.1)return false;for(let i=n;i<N;i++)none(im,i);im.instanceMatrix.needsUpdate=true}})}

/* ======== 1: the open road ======== */
/* the light turns with him and he goes on fighting */
function lighthouse(h,aim,ab){
  const v=h.vars,sure=isTrue(h,ab),sd=NB.rand(1);let a=aim.ang,em=0,tk=0;const met=new Map();sfx("beam",{pitch:isD(h)?.75:1.1});sfx("moon",{pitch:1.2});sfx("bellSmall",{pitch:.8});fx("ring",h.x,h.z,3,{school:"glass",dur:.35});light(h.x,2,h.z,"glass",40,.35,12);v.eyeSure=sure;D.burst(h,ab);v.eye=null;const id=v.lampN=(v.lampN||0)+1;
  prop({dur:V.look,update(dt,o){if(!h.alive||v.lampN!==id)return false;const t=o.t,wet=isD(h),L=D.EYE_L*area(h)*Math.min(1,t*6)*Math.min(1,(V.look-t)*5),w=TAU/1.5,al=Math.min(1,(V.look-t)*4),s1=wet?"rime":"glass",p=D.mouth(h,v3),px=p.x,py=p.y+.1,pz=p.z;a+=w*dt;
    for(const q of[0,PI]){const s=sin(a+q),c=cos(a+q),x=h.x+s*L,z=h.z+c*L,W=wet?D.WATER():undefined;if(wet){F_.beamPut("i",0,px,py,pz,x,.6,z,1.5,0,"rime",.85*al,1.05,.25,0,1.5,0,0,sd+q,W);F_.beamPut("i",0,px,py,pz,x,.6,z,.75,0,"rime",al,1.25,.5,0,.75,0,0,sd+q+.3,W)}else{F_.beamPut("i",0,px,py,pz,x,.45,z,.4,0,"gale",al,1.35,.7,0,.4,0,0,sd+q);F_.beamPut("i",0,px,py,pz,x,.45,z,.85,0,"glass",.45*al,.9,.5,0,.85,0,0,sd+q+.5)}
      if(em<=0){const r=NB.rand(.5,1);fx("burst",h.x+s*L*r,.4,h.z+c*L*r,{school:s1,n:4,speed:3.5,size:.13,up:3})}
      const l=[];for(const e of C.foesOf("hero")){const d=hyp(e.x-h.x,e.z-h.z);if(d>L+e.r||(met.get(e)||0)>NB.time)continue;const da=NB.wrap(Math.atan2(e.x-h.x,e.z-h.z)-(a+q)),wd=Math.min(1.2,(e.r+(wet?.75:.45))/Math.max(.6,d));if(da<wd&&da>-wd-w*dt){met.set(e,NB.time+.4);l.push(e)}}
      if(l.length){hit(h,l,V.look1,ab,{school:s1,kind:"second",stop:0,shake:.06,knock:wet?3:1,sure,sfx:null});if(tk<=0){tk=.09;sfx(wet?"splash":"glassShot",{pitch:NB.rand(1,1.2),vol:.7})}}}
    if((em-=dt)<-.0001)em=.05;tk-=dt}})}
/* the end of every rush */
function rushed(h,q){const d=hyp(h.x-q.x,h.z-q.z);if(d<1)return;const a=q.a,x=q.x,z=q.z;
  if(NB.rank("hs7"))C.after(.05,()=>{if(!h.alive)return;sfx("wave",{pitch:1.6,vol:.55});swell(x,z,a,d+2,.36,.62);C.after(.13,()=>{if(!h.alive)return;const l=C.line("hero",x,z,a,d+2.4,2.8*Math.sqrt(area(h)));for(const e of l)haul(e,h.x+sin(a)*2.4,h.z+cos(a)*2.4,.6,.7);hit(h,l,V.wake,AB.wake,{kind:"second",heavy:true,stop:.015,shake:.1,sfx:"splash"})})});
  if(NB.rank("hs8")&&(h.vars.rushN=(h.vars.rushN||0)+1)>=5){h.vars.rushN=0;C.after(.08,()=>h.alive&&home(h,x-sin(a)*3,z-cos(a)*3,a,d+9))}}
/* a dragon of water on a way that is given as a function: s 0 to 1 is the visible part */
const pt=[0,0,0];
function wyrm(g,way,s,step,size,dt){const P=g.e.pts;for(let i=0;i<D.GN;i++){way(s-.012-i*step);P[i*3]=pt[0];P[i*3+1]=pt[1];P[i*3+2]=pt[2]}
  way(s+.02);const nx=pt[0],ny=pt[1],nz=pt[2];way(s);const dx=nx-pt[0],dy=ny-pt[1],dz=nz-pt[2],l=hyp(dx,dy,dz)||1,yaw=Math.atan2(dx,dz),pit=-Math.asin(NB.clamp(dy/l,-1,1));g.e.set(cos(yaw),0,-sin(yaw),size);
  for(const m of[g.s,g.j]){m.visible=pt[1]>-2.6;m.position.set(pt[0],pt[1]-.25*size,pt[2]);m.rotation.set(pit,yaw,0);m.scale.setScalar(3*size)}g.j.rotation.x+=.5;
  if((g.tk-=dt)<=0&&pt[1]>-.6){g.tk=.04;fx("burst",pt[0],Math.max(.3,pt[1]),pt[2],{school:"rime",n:6,speed:4,size:.24,up:3})}}
/* the way home: straight on, in and out of the ground */
function home(h,x,z,a,L){const g=D.great(),sx=sin(a),cz=cos(a),k=Math.sqrt(area(h)),sec=.62;sfx("bossRoar",{pitch:1.6,vol:.6});sfx("wave",{pitch:.9});light(x,1.5,z,"rime",40,.4,12);shake(.2);
  prop({dur:sec*1.75,drop(){D.giveGreat(g)},update(dt,o){wyrm(g,s=>{const u=s<0?0:s>1?1:s;pt[0]=x+sx*L*s;pt[2]=z+cz*L*s;pt[1]=s<0?s*26-.6:s>1?-.6-(s-1)*26:1.9*sin(u*PI*2.99)*sin(u*PI*2.99)-.35+.7*sin(u*PI)},o.t/sec,.044,.82*k,dt)}});
  const met=[];prop({dur:sec,update(dt,o){const d=L*(o.t/sec),l=C.circle("hero",x+sx*d,z+cz*d,2.3*k).filter(e=>!met.includes(e));if(l.length){met.push(...l);sfx("bite",{pitch:.8,vol:.8});for(const e of l)fx("explode",e.x,e.z,1.7,{school:"rime",dur:.35});hit(h,l,V.run,AB.run,{kind:"second",heavy:true,knock:3,stop:.03,shake:.2,sfx:["splash","hitHeavy"],each:e=>C.lift(e,2.2,.7)})}}})}

/* ======== 2: his father's house ======== */
/* out comes the plug, and the floor goes round */
function plug(h,aim,ab){
  C.gain(DH.tideFury);const c=aim.target&&aim.dist<8?aim.target:aim.clamp(5),q=spot(c.x,c.z,.5),x=q.x,z=q.z,r=3.7*area(h),sure=isTrue(h,ab),g=solid("dhgorge",D.GORGE),b=solid("dh plug",PLUG);let tk=.18,n=0,em=0;sfx("pop",{pitch:.5,vol:1.2});sfx("chain",{pitch:.9,vol:.7});sfx("water",{pitch:.7,vol:1.1});thump(x,z,"rime",1.6,30);fx("ground",x,z,r*.8,{school:"rime",dur:V.plug});shake(.18);
  for(const e of C.circle("hero",x,z,r))C.interrupt(e);D.tell("dive",{h,x,z});
  prop({dur:V.plug+.3,drop(){give("dhgorge",g);give("dh plug",b)},update(dt,o){if(!h.alive)return false;const t=o.t,u=paEase(paOne(t/.35))*(1-paOne((t-V.plug)/.3)),up=paOne(t/.7);b.visible=t<.9;b.position.set(x,.1+7*up*up,z);b.rotation.set(.2*sin(t*16),t*5,.25*sin(t*13));b.scale.setScalar(1.1*(1-paOne((t-.6)/.3))+.01);
    g.position.set(x,.1+.05*sin(t*5),z);g.rotation.set(0,-t*7.5,0);g.scale.set(r*u+.01,2.6*u+.01,r*u+.01);
    if((em-=dt)<=0&&u>.5){em=.06;const a=NB.rand(TAU),d=r*NB.rand(.3,.95);fx("burst",x+sin(a)*d,.25,z+cos(a)*d,{school:"rime",n:3,speed:3,size:.15,up:3})}
    if(t<V.plug){for(const e of C.circle("hero",x,z,r))haul(e,x+sin(t*3+e.id)*2.1,z+cos(t*3+e.id)*2.1,.8,e.elite?.02:.03);
     if((tk-=dt)<=0){tk+=.5;n++;const l=C.circle("hero",x,z,r);if(n%2)sfx("drain",{pitch:1.1,vol:.6});if(l.length){hit(h,l,V.plug1,n===1?ab:AB.plug,{sure,kind:n===1?undefined:"second",school:"rime",stop:0,shake:.05,sfx:n%2?null:"splash"});mend(h,2);fx("burst",h.x,1.2,h.z,{school:"verdant",n:4,speed:2,size:.13,up:3})}}}}});
}
function scales(h){const l=C.foesOf("hero").filter(e=>NB.dist(e,h)<8+e.r).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));if(!l.length)return;const im=paMany("dh scales","dhscale1",D.SCALE1,5),x=h.x,z=h.z,T0=.2;sfx("glassShot",{pitch:1.3});fx("burst",x,1.2,z,{school:"glass",n:10,speed:6,size:.16,up:2});fx("ring",x,z,1.8,{school:"glass",dur:.25});
  const g=[0,1,2,3,4].map(i=>l[i%l.length]);prop({dur:T0,drop(){give("dh scales",im)},update(dt,o){const k=o.t/T0;for(let i=0;i<5;i++){const e=g[i],s=(i-2)*.9*sin(k*PI);const dx=e.x-x,dz=e.z-z,d=hyp(dx,dz)||1;paPut(im,i,x+dx*k+dz/d*s,1.1+.5*sin(k*PI),z+dz*k-dx/d*s,.1,Math.atan2(dx,dz),o.t*30+i,1.5)}im.instanceMatrix.needsUpdate=true}});
  C.after(T0,()=>{if(!h.alive)return;sfx("stab",{pitch:1.5,vol:.6});for(const e of new Set(g))if(e.alive&&!e.gone)hit(h,[e],V.scale*g.filter(q=>q===e).length,AB.scale,{kind:"second",stop:0,shake:.05,knock:2,sfx:null})})}
const pillars=[];
function pillar(h,x,z){for(const p of pillars.slice(0,Math.max(0,pillars.length-1)))p.end=Math.min(p.end,p.t+.01);const g=solid("dh pillar",D.PILLAR),r=2.9*area(h),a=NB.rand(TAU);sfx("doors",{pitch:1.6,vol:.6});sfx("stamp",{pitch:1.2});thump(x,z,"rime",1.4,26);splashes(x,z,.9,5);shake(.14);let tk=.12;
  const o0=prop({dur:V.pillarT+.6,end:V.pillarT,drop(){give("dh pillar",g);const i=pillars.indexOf(o0);if(i>=0)pillars.splice(i,1)},update(dt,o){if(!h.alive)return false;const t=o.t,u=paEase(paOne(t/.14)),e=paOne((t-o.end)/.4);if(e>=1)return false;g.position.set(x,-6.2+5.9*u-6*e*e,z);g.rotation.set(0,a+t*.5,.015*sin(t*40)*(1-paOne((t-.14)/.3)));g.scale.setScalar(.82);
    if(!e&&(tk-=dt)<=0){tk+=1;const l=C.circle("hero",x,z,r);fx("ring",x,z,r,{school:"rime",dur:.35});for(let i=0;i<5;i++){const q=a+t*2+i*TAU/5;fx("burst",x+sin(q)*r*.7,.4,z+cos(q)*r*.7,{school:"rime",n:4,speed:3,size:.16,up:4})}if(l.length){for(const f of l)fx("beam",x,3.2,z,f.x,1,f.z,{school:"rime",w:.3,dur:.2});sfx("woodfish",{pitch:.8,vol:.7});sfx("splash",{pitch:1.3,vol:.5});hit(h,l,V.pillar,AB.pillar,{kind:"second",stop:0,shake:.07,knock:1,sfx:null})}}}});pillars.push(o0)}
/* all of him, once round */
function sweep(h){const g=D.great(),k=Math.sqrt(area(h)),r=4.3*k,a0=h.face+PI*.8,sec=.6,W=TAU*1.1;sfx("bossRoar",{pitch:1.4,vol:.6});sfx("whip",{pitch:.5,vol:1.1});sfx("wave",{pitch:1});fx("ring",h.x,h.z,6*k,{school:"rime",dur:.5});light(h.x,2,h.z,"rime",55,.5,14);shake(.22);
  prop({dur:sec*1.8,drop(){D.giveGreat(g)},update(dt,o){wyrm(g,s=>{const q=a0+s*W,u=s<0?0:s>1?1:s;pt[0]=h.x+sin(q)*r;pt[2]=h.z+cos(q)*r;pt[1]=s<0?1+s*22:s>1?1-(s-1)*22:1+.5*sin(u*PI*3)},o.t/sec,.034,.78*k,dt)}});
  const met=[];prop({dur:sec,update(dt,o){if(!h.alive)return false;const s=o.t/sec,l=[];for(const e of C.circle("hero",h.x,h.z,6.1*k)){if(met.includes(e))continue;let d=(NB.ang(h,e)-a0)%TAU;if(d<0)d+=TAU;if(d<=s*W){met.push(e);l.push(e)}}if(l.length){hit(h,l,V.sweep,AB.sweep,{kind:"second",heavy:true,knock:5,stop:.03,shake:.18,sfx:["splash","hitHeavy"]});for(const e of l){fx("slash",e.x,e.z,NB.ang(h,e)+PI/2,{school:"rime",len:2.4,arc:2,y:1.1,heavy:true});mend(h,6)}fx("burst",h.x,1.3,h.z,{school:"verdant",n:6,speed:3,size:.15,up:3})}}})}

/* ======== 3: pearls ======== */
function skip(h,am){const t=C.nearest("hero",h.x,h.z,9);if(!t)return;const g=solid("dh skip",D.PEARL),x=h.x,z=h.z,T0=.24;sfx("glassShot",{pitch:1.6,vol:.5});prop({dur:T0,drop(){give("dh skip",g)},update(dt,o){const k=o.t/T0;g.position.set(lerp(x,t.x,k),.5+1.1*Math.abs(sin(k*PI*2)),lerp(z,t.z,k));g.rotation.set(o.t*20,0,0);g.scale.setScalar(1.15);if((o.n=(o.n||0)+1)%2)fx("burst",g.position.x,g.position.y,g.position.z,{school:"glass",n:2,speed:.6,size:.16,up:0})}});
  C.after(T0,()=>{if(!h.alive||!t.alive||t.gone)return;sfx("pop",{pitch:1.5,vol:.5});fx("explode",t.x,t.z,1.1,{school:"glass",dur:.25});hit(h,[t],am,AB.skip,{kind:"second",stop:0,shake:.05,knock:1,sfx:"stab"})})}
function bigPearl(h,aim,ab){const g=solid("dh big",BIGP),sure=isTrue(h,ab),k=area(h),r=2.5*k,S=.86*Math.sqrt(k),T0=.36;let x=h.x+aim.dx,z=h.z+aim.dz,x0=h.x,z0=h.z,t0=aim.target&&aim.target.alive&&aim.dist<10?aim.target:C.nearest("hero",x,z,9),n=0,y0=1.4,last=null;const next=()=>{const l=C.foesOf("hero").filter(e=>hyp(e.x-x0,e.z-z0)<9+e.r);return l.filter(e=>e!==last).sort((a,b)=>hyp(a.x-x0,a.z-z0)-hyp(b.x-x0,b.z-z0))[0]||l[0]||null};
  sfx("belly",{pitch:.8});sfx("bellSmall",{pitch:.7});fx("burst",h.x,1.3,h.z,{school:"glass",n:16,speed:5,size:.2,up:3});h.inv=Math.max(h.inv,.3);let q=0;const go=()=>{if(t0&&t0.alive&&!t0.gone){x=t0.x;z=t0.z}else{const p=spot(x0+aim.dx*2.4,z0+aim.dz*2.4,.6);x=p.x;z=p.z}};go();
  prop({dur:T0*V.hops+.5,drop(){give("dh big",g)},update(dt,o){if(!h.alive)return false;q+=dt/T0;if(t0&&t0.alive&&!t0.gone&&q<.7){x=t0.x;z=t0.z}
    if(n>=V.hops){const e=paOne(q/.6);g.scale.setScalar(S*(1-e)+.01);g.position.set(x0,1+3*e,z0);return e<1}
    const kk=Math.min(1,q),sq=kk<.12?1-.3*(1-kk/.12):1;g.position.set(lerp(x0,x,kk),S*sq+(n?0:1.4*(1-kk))+3.1*4*kk*(1-kk)*.5,lerp(z0,z,kk));g.rotation.set(o.t*7,aim.ang,0);g.scale.set(S*(2-sq),S*sq,S*(2-sq));
    if((o.n=(o.n||0)+1)%3===0)fx("burst",g.position.x,g.position.y,g.position.z,{school:"glass",n:3,speed:1,size:.2,up:0});
    if(q>=1){q=0;n++;x0=x;z0=z;last=t0;const end=n===V.hops,l=C.circle("hero",x,z,r*(end?1.3:1));sfx("belly",{pitch:1+n*.06,vol:1});sfx("bellSmall",{pitch:.8+n*.1,vol:.7});fx("explode",x,z,r*(end?1.3:1),{school:"glass",dur:end?.45:.3});fx("ring",x,z,r*1.2,{school:"rime",dur:.3});thump(x,z,"glass",1.2,end?44:26);
      hit(h,l,V.big*(end?1.5:1),ab,{sure,kind:n%3===1?undefined:"second",heavy:true,knock:end?7:2,stop:end?.05:.02,shake:end?.3:.15,sfx:end?"hitHeavy":null});if(n%2)dropPearl(h,x,z,1);if(end)D.tell("dance",{h,n:l.length});t0=next();go()}}})}
function moonShot(h){const a=h.face,x=h.x+sin(a)*1.2,z=h.z+cos(a)*1.2,L=8*Math.sqrt(area(h)),g=solid("dhmoon1",D.MOON1),met=[],T0=.34,s=h.vars.mside=-(h.vars.mside||1);sfx("swing",{pitch:1.7,vol:.45});
  prop({dur:T0,drop(){give("dhmoon1",g)},update(dt,o){const k=o.t/T0,d=L*k,px=x+sin(a)*d+cos(a)*s*.7*sin(k*PI),pz=z+cos(a)*d-sin(a)*s*.7*sin(k*PI);g.position.set(px,1,pz);g.rotation.set(0,a,.35*s);g.scale.setScalar(1.05*(1-Math.pow(k,6))+.01);if((o.n=(o.n||0)+1)%3===0)fx("burst",px,.9,pz,{school:"glass",n:2,speed:.8,size:.15,up:.4});
    const l=C.circle("hero",px,pz,1).filter(e=>!met.includes(e));if(l.length){met.push(...l);hit(h,l,V.moon,AB.moon,{kind:"second",stop:0,shake:.03,sfx:"stab"})}}})}
/* he does not wait to be asked */
function prince(h){const v=h.vars,x=h.x,z=h.z,r=4*area(h);sfx("bossRoar",{pitch:1.5,vol:.8});sfx("splash",{pitch:.8,vol:1.2});sfx("water",{pitch:.8});spout(x,z,.6,1.15);fx("column",x,z,{school:"rime",dur:.6,r:1.4});fx("explode",x,z,r,{school:"rime",dur:.5});light(x,2,z,"rime",70,.45,15);shake(.34);h.inv=Math.max(h.inv,.4);
  D.dragonFor(h,V.prince);hit(h,C.circle("hero",x,z,r),120,AB.prince,{kind:"second",heavy:true,knock:9,from:{x,z},stop:.05,shake:.3,sfx:"hitHeavy"})}

/* ======== what runs beside the fight ======== */
NB.on("dash",e=>{const h=me();if(!h||e.h!==h)return;const v=h.vars;if(v.rushQ)rushed(h,v.rushQ);v.rushQ={x:h.x,z:h.z,a:e.a,back:false};v.warmT=NB.time+2});
NB.on("damage",e=>{const h=me();if(!h||e.src!==h||!e.tgt||e.tgt.team!=="foe")return;const v=h.vars,id=e.ability&&e.ability.id;
  if(id!=="dh_rush"&&NB.rank("hs6")&&C.has(h,"dh_rain")&&rode(e)&&(v.giveT||0)<NB.time){v.giveT=NB.time+.3;h.dashN=Math.min(h.mods.dashes,h.dashN+1)}
  if(id==="dh_rush"){if(NB.rank("hs6")&&v.rushQ&&!v.rushQ.back&&C.has(h,"dh_rain")){v.rushQ.back=true;h.dashN=Math.min(h.mods.dashes,h.dashN+1)}}
  else if(e.kind==="hit"&&NB.rank("fa6")&&C.has(e.tgt,"dh_named")&&(v.feeT||0)<NB.time){v.feeT=NB.time+.1;mend(h,3);fx("beam",e.tgt.x,1.2,e.tgt.z,h.x,1.1,h.z,{school:"verdant",w:.14,dur:.2})}});
NB.on("dh_pearl",()=>{const h=me();if(!h)return;const v=h.vars;v.pearlT=NB.time;const n=NB.rank("pe1");if(n)skip(h,V.skip+(n>1?25:0));if(NB.rank("pe8")){v.pearlN=(v.pearlN||0)+1;if(v.pearlN>=V.every&&!v.go){v.pearlN=0;prince(h)}}});
NB.on("ability",e=>{const h=me();if(!h||e.h!==h||!e.a||e.a.slot!==0)return;if(NB.rank("pe7")&&NB.time-(h.vars.pearlT??-9)<4)moonShot(h)});
NB.on("roomStart",()=>{const h=NB.hero;if(h&&h.cls===ME){h.vars.rushQ=null;h.vars.wet=null}});
NB.system("dragon build",dt=>{const h=me();if(!h)return;const v=h.vars;
  if(v.rushQ&&h.dashT<=0){const q=v.rushQ;v.rushQ=null;rushed(h,q)}
  if(C.has(h,"dh_rain")){C.gain(V.fury*dt);if(NB.rank("hs5")&&(v.boltT=(v.boltT||0)-dt)<=0){v.boltT=1;bolt(h)}}
  if(NB.rank("hs1")&&v.warmT>NB.time&&(v.warmF=(v.warmF||0)-dt)<=0){v.warmF=.08;fx("burst",h.x,.5,h.z,{school:"gale",n:2,speed:1.2,size:.14,up:1.5})}
  for(const e of NB.ents)if(e.foe&&e.alive&&e.statuses.length){const s=C.has(e,"dh_tied");if(s&&s.px!==undefined){const d=hyp(e.x-s.px,e.z-s.pz);if(d>.15)haul(e,s.px,s.pz,.05,.22)}}},58);

/* ======== rows 4, 6, 7, 8 and what each way lends to the others ======== */
Object.assign(V,{ride:190,rides:7,orb:40,orbT:6,saddle:200,saddleT:3,floorT:6,floorR:4,lit:.3,court:90,courtT:10,courtN:8,ray:36,str:80,strAll:260,shell:11,shellMost:75,slip:.8,door:10,run2:4,eighth:8});
const pace=()=>NB.rank("hs9")>1?.06:.03;
[["dh_gallop",{name:"Gallop",desc:"Every step makes you move and attack faster. Every Rush through a foe adds one, up to five.",glyph:"foot",school:"gale",harmful:false,dur:6,maxStacks:5,stackMods:true,mods:{get speed(){return 1+pace()},get haste(){return 1+pace()}}}],
 ["dh_floor",{name:"On His Own Floor",desc:"You take 20% less damage, and nothing pushes you.",glyph:"pagoda",school:"verdant",harmful:false,dur:.6,lasting:true,mods:{taken:.8}}],
 ["dh_lit",{name:"Caught in the Light",desc:`The next No More Reins on it deals ${Math.round(V.lit*100)}% more damage.`,glyph:"lantern",school:"radiant",dur:8}],
 ["dh_wet",{name:"Wet to the Bone",desc:"Moves 40% slower.",glyph:"drop",school:"rime",dur:.6,mods:{speed:.6}}],
 ["dh_string",{name:"Pearls on a String",desc:"Every pearl on it makes your cuts stronger.",glyph:"beads",school:"glass",harmful:false,dur:8,maxStacks:6}]
].forEach(([i,d])=>NB.defStatus(i,d));
Object.assign(AB,{ride:{id:"dh_ride",name:"Fourteen Years in One Second",slot:3,school:"rime"},orb:{id:"dh_orb",name:"The Moons Stay Out",slot:3,school:"glass"},saddle:{id:"dh_saddle",name:"The Old Saddle",slot:3,school:"rime"},court:{id:"dh_court",name:"The Whole Palace",slot:3,school:"rime"},ray:{id:"dh_ray",pow:1,name:"Not Fish Eyes",slot:3,school:"glass"},str:{id:"dh_str",name:"He Throws the Whole String",slot:3,school:"glass"}});
/* blows that go right through a foe: the Rush, and with one node also the third cut, No More Reins and the tide */
const THRU={LLL:1,H:1},rode=e=>!!e.ability&&e.src===NB.hero&&(e.ability.id==="dh_rush"||e.kind==="hit"&&(THRU[e.ability.form]===1||e.ability.id==="dh_wave")&&NB.rank("hs10")>0);
/* a small sign over everybody who has a status */
const signOn={};
function signs(key,parts,id,s,y){if(signOn[key])return;const N=12,im=paMany(key,key,parts,N);im.castShadow=false;signOn[key]=prop({dur:999,drop(){give(key,im);signOn[key]=null},update(dt,o){let n=0;for(const e of NB.ents)if(n<N&&e.foe&&e.alive&&!e.gone){const q=C.has(e,id);if(q)paPut(im,n++,e.x,(e.y||0)+(e.h||1.8)+y+.06*sin(o.t*4+e.id),e.z,.25,.6*sin(o.t*2.4+e.id),0,s*(e.boss?1.7:1)*paEase(paOne(q.t*4))*paEase(paOne((q.dur-q.t)*6+.1)))}if(!n&&o.t>.2)return false;for(let i=n;i<N;i++)none(im,i);im.instanceMatrix.needsUpdate=true}})}
const LAMP=()=>[[sph(.5,14,10),"#fff1c4",{s:[1,.86,1],glow:1,grad:.2}],[cyl(.24,.3,.14,10),BRASS,{p:[0,.46,0]}],[cyl(.3,.24,.14,10),BRASS,{p:[0,-.46,0]}],[tor(.13,.035,5,12),BRASS,{p:[0,.62,0],glow:.4}],...[0,1,2,3,4,5].map(i=>[tor(.5,.022,4,18),"#4f9f88",{s:[1,.86,1],r:[0,i*PI/6,0],grad:0}]),[cone(.08,.36,5),"#4f9f88",{p:[0,-.7,0],r:[PI,0,0]}]];

/* ---- the open road ---- */
/* a step of the gallop: one for each time he goes through, however many were in the way */
function pick(h){const v=h.vars;if((v.stepT||0)>NB.time)return;v.stepT=NB.time+.22;const was=C.has(h,"dh_gallop"),n=was?was.stacks:0,s=C.status(h,"dh_gallop",{src:h});if(!s)return;if(s.stacks>n)for(let i=0;i<2;i++)C.after(i*.09,()=>sfx("woodfish",{pitch:1.1+s.stacks*.09+i*.12,vol:.5}));if(s.stacks===5&&n===4){sfx("bullCharge",{pitch:1.7,vol:.45});fx("ring",h.x,h.z,2.2,{school:"gale",dur:.35})}}
/* for one second he is a horse again, and he has stopped being polite about it */
function ride(h){
  const v=h.vars,g=solid("dhhorse",D.HORSE),id=v.rideN=(v.rideN||0)+1,met=[];let n=0,last=null,wait=0,tk=0;C.cleanse(h,"dh_gallop");land(h);sfx("bullCharge",{pitch:1.35});sfx("wave",{pitch:1.3,vol:.8});splashes(h.x,h.z,1,5);fx("ring",h.x,h.z,2.6,{school:"rime",dur:.3});light(h.x,1.6,h.z,"rime",40,.35,11);
  const S=1.3*(isD(h)?1.2:1);g.visible=false;
  prop({dur:4,drop(){give("dhhorse",g)},update(dt,o){const go=v.go;if(v.rideN!==id||!h.alive)return false;if(!go||go.ride!==id){if((wait+=dt)>.05)return false}else wait=0;g.visible=true;g.position.set(h.x,(h.y||0)+.1*Math.abs(sin(o.t*22)),h.z);g.rotation.set(.2*sin(o.t*22),h.face,0);g.scale.setScalar(S*Math.min(1,o.t*12));if((tk-=dt)<=0){tk=.03;fx("burst",h.x,.5,h.z,{school:"rime",n:4,speed:3,size:.2,up:3})}}});
  const next=()=>{const l=C.foesOf("hero").filter(e=>NB.dist(e,h)<9+e.r&&C.sees(e)),f=l.filter(e=>!met.includes(e)),c=f.length?f:l.length>1?l.filter(e=>e!==last):l;if(!f.length)met.length=0;return c.sort((a,b)=>NB.dist(a,h)-NB.dist(b,h))[0]};
  const step=()=>{const t=h.alive&&n<V.rides?next():null;if(!t){if(!h.alive)return;h.lock=.12;h.inv=Math.max(h.inv,.25);splashes(h.x,h.z,1.1,6);fx("ring",h.x,h.z,2.4,{school:"rime",dur:.3});sfx("splash",{pitch:1.1});return}
    last=t;met.push(t);const a=NB.ang(h,t),d=NB.dist(h,t)+t.r+1.5,sec=NB.clamp(d/36,.09,.2),x=h.x,z=h.z;h.face=a;fx("trail",h,{school:n%2?"glass":"rime",dur:sec+.12,w:.6});
    K.travel(h,x+sin(a)*d,z+cos(a)*d,sec,{hide:true,hop:.2,ride:id,done(){const l=C.line("hero",x,z,a,Math.max(1.6,hyp(h.x-x,h.z-z))+.4,2.2);if(!l.includes(t)&&t.alive)l.push(t);for(const e of l)fx("slash",e.x,e.z,a+(n%2?.5:-.5),{school:n%2?"glass":"rime",len:2.4,arc:1.7,y:1.1,dir:n%2?1:-1,heavy:e===t});sfx("woodfish",{pitch:.9+n*.05,vol:.7});hit(h,l,V.ride,AB.ride,{kind:n?"second":undefined,heavy:true,knock:0,stop:.012,shake:.1,sfx:n%2?"hitHeavy":["stab","hitHeavy"]});n++;step()}})};
  step()}
/* two moons that did not come home with the others */
function orbit(h){const v=h.vars;v.orbEnd=NB.time+V.orbT+1.2;if(v.orbs)return;const g=[0,1].map(()=>solid("dhmoon1",D.MOON1)),met=new Map();let a=0,k=0,tk=0;
  v.orbs=prop({dur:99,drop(){for(const m of g)give("dhmoon1",m);v.orbs=null},update(dt,o){const busy=h.cast&&h.cast.ability&&h.cast.ability.slot===4,on=h.alive&&NB.time<v.orbEnd;k=NB.clamp(k+(on&&!busy?5:-5)*dt,0,1);if(!on&&k<=0)return false;a+=8.4*dt;const R=2.5*Math.sqrt(area(h))*(isD(h)?1.2:1)*k;
    g.forEach((m,i)=>{const q=a+i*PI,x=h.x+sin(q)*R,z=h.z+cos(q)*R;m.visible=k>.05;m.position.set(x,.95,z);m.rotation.set(.12,q+PI/2,.3);m.scale.setScalar(1.35*k+.01);if(k<.5)return;if(tk<=0)fx("burst",x,.9,z,{school:i?"rime":"glass",n:1,speed:.5,size:.13,up:.3});const l=C.circle("hero",x,z,.95).filter(e=>(met.get(e)||0)<NB.time);if(l.length){for(const e of l){met.set(e,NB.time+.4);fx("slash",e.x,e.z,q+PI/2,{school:i?"rime":"glass",len:1.7,arc:1.4,y:1,dir:1})}hit(h,l,V.orb,AB.orb,{kind:"second",stop:0,shake:.03,knock:0,sfx:"stab"})}});if(tk<=0)tk=.05;tk-=dt}})}
/* the saddle stays where he stood. Demons have always fought the saddle */
const SADDLE=()=>[...[-1,1].flatMap(q=>[seg([q*.42,0,-.5],[q*.12,.92,-.42],.06,.05,"#7a5a3c"),seg([q*.42,0,.5],[q*.12,.92,.42],.06,.05,"#7a5a3c")]),[cyl(.08,.08,1.1,8),"#8d6a47",{p:[0,.94,0],r:[PI/2,0,0]}],[box(.86,.06,.95),"#4f9f88",{p:[0,1.02,0]}],...[-1,1].map(q=>[box(.05,.5,.9),"#4f9f88",{p:[q*.44,.8,0],r:[0,0,q*.16]}]),...[-1,1].map(q=>[box(.055,.08,.92),BRASS,{p:[q*.49,.58,0],r:[0,0,q*.16],glow:.3}]),
 [sph(.36,14,10),"#8a4a32",{p:[0,1.12,0],s:[.95,.42,1.25]}],[tor(.24,.075,7,16,PI),"#a45a3a",{p:[0,1.16,.36],r:[-.25,0,0]}],[tor(.28,.07,7,16,PI),"#a45a3a",{p:[0,1.14,-.38],r:[.3,0,0]}],[sph(.075,8,6),BRASS,{p:[0,1.47,.36],glow:.6}],...[-1,1].flatMap(q=>[seg([q*.36,1.05,.05],[q*.56,.42,.08],.02,.02,D.REIN),[tor(.12,.025,5,14),BRASS,{p:[q*.57,.3,.08],r:[0,PI/2,0],glow:.5}]])];
function decoy(h,x,z){const s=C.minion({name:"The Old Saddle",x,z,face:h.face,r:.55,h:1.5,hp:70,maxHp:70,dur:V.saddleT,speed:0,mass:50,fixed:true,sway:.03,model:K.figure("dh saddle",SADDLE),ai(){},onDeath(){if(!h.alive||s.gone)return;sfx("splash",{pitch:.9});sfx("wave",{pitch:1.4,vol:.6});spout(s.x,s.z,.45,.8);splashes(s.x,s.z,1.6,6);fx("ring",s.x,s.z,3.2,{school:"rime",dur:.35});hit(h,C.circle("hero",s.x,s.z,3.2*Math.sqrt(area(h))),V.saddle,AB.saddle,{kind:"second",heavy:true,knock:3,from:s,stop:.02,shake:.14,sfx:"hitHeavy",each:e=>{if(C.control(e,"stun",V.slip,{src:h}))K.waFlat(e,V.slip)}})}});
  sfx("rope",{pitch:1.4,vol:.6});fx("ring",x,z,1.4,{school:"rime",dur:.25});for(const e of C.circle("hero",x,z,8))if(!e.boss)C.taunt(e,s,V.saddleT)}

/* ---- his father's house ---- */
/* what he gets back and does not need stays behind the dam */
const dam=(h,n)=>{const r=NB.rank("fa9");if(!r||!(n>.05))return;const m=r>1?75:45;if(h.shield<m)C.shield(h,n*1.5,m)};
const mend=(h,n)=>{const r=C.heal(h,h,n,{quiet:true});dam(h,n-r)};
/* jade tiles, laid from the middle outwards */
const TILES=()=>{const l=[[cyl(.2,.2,.03,8),"#d5e6d6"],[tor(.2,.012,4,24),BRASS,{p:[0,.016,0],r:[PI/2,0,0]}]];for(const[r0,r1,n,c]of[[.215,.46,8,["#7fae9b","#a7cbb8"]],[.475,.72,16,["#5f9482","#8db9a6"]],[.735,.94,24,["#a7cbb8","#7fae9b"]]])for(let i=0;i<n;i++)l.push([new T.RingGeometry(r0,r1,2,1,i/n*TAU+.012/r1,TAU/n-.024/r1),c[i%2],{r:[-PI/2,0,0],p:[0,.012,0],grad:0}]);l.push([tor(.965,.018,5,48),"#3f7566",{p:[0,.01,0],r:[PI/2,0,0]}]);for(let i=0;i<8;i++)l.push([cyl(.03,.03,.03,8),BRASS,{p:[sin(i*PI/4)*.965,.02,cos(i*PI/4)*.965]}]);return l};
function lay(h){const v=h.vars,f=v.floor,x=h.x,z=h.z,R=V.floorR*Math.sqrt(area(h));if(f&&f.t<f.end&&hyp(f.x-x,f.z-z)<f.R){f.end=f.t+V.floorT;return}if(f)f.end=Math.min(f.end,f.t);
  const g=ghost("dh tiles",TILES,{opacity:.8,rim:0}),o0={x,z,R,t:0,end:V.floorT};v.floor=o0;g.castShadow=false;sfx("doors",{pitch:1.8,vol:.5});sfx("tock",{pitch:1.2,vol:.6});C.after(.1,()=>sfx("tock",{pitch:1.5,vol:.5}));fx("ring",x,z,R,{school:"rime",dur:.35});for(let i=0;i<8;i++)fx("burst",x+sin(i*PI/4)*R*.9,.15,z+cos(i*PI/4)*R*.9,{school:"verdant",n:3,speed:2,size:.12,up:2.4});
  prop({dur:999,drop(){give("dh tiles",g);if(v.floor===o0)v.floor=null},update(dt,o){o0.t+=dt;const u=paEase(paOne(o0.t/.28)),e=paOne((o0.t-o0.end)/.3);if(e>=1||!h.alive)return false;g.position.set(x,.045-.05*e,z);g.rotation.set(0,.4*(1-u),0);g.scale.set(R*u*(1-.15*e)+.01,1,R*u*(1-.15*e)+.01);g.material.opacity=.8*(1-e)}})}
/* where the prince comes down, his father's house comes up */
function court(h){const x=h.x,z=h.z,R=6.6*Math.sqrt(area(h)),N=V.courtN,im=paMany("dh court","dh pillar",D.PILLAR,N),P=[],v=h.vars,inside=new Set(C.circle("hero",x,z,R-.6));v.court={x,z,R,t0:NB.time,last:-9};sfx("doors",{pitch:.9,vol:1.1});sfx("gong",{pitch:.7,vol:.8});
  for(let i=0;i<N;i++){const a=(i+.5)/N*TAU,px=x+sin(a)*R,pz=z+cos(a)*R;P.push(C.onFloor(px,pz,.2)?[px,pz,a]:null);C.after(.05*i,()=>{if(!h.alive||!P[i])return;sfx("stamp",{pitch:.9+i*.05,vol:.6});splashes(px,pz,.7,3);fx("ground",px,pz,1.2,{school:"steel",dur:3})})}
  const me_=v.court;prop({dur:V.courtT+.8,drop(){give("dh court",im);if(v.court===me_)v.court=null},update(dt,o){const t=o.t,e=paOne((t-V.courtT)/.6);if(e>=1||!h.alive)return false;
    for(let i=0;i<N;i++){const p=P[i];if(!p){none(im,i);continue}const u=paEase(paOne((t-.05*i)/.16)),b=NB.time-me_.last<.3?.35*sin((NB.time-me_.last)/.3*PI):0;paPut(im,i,p[0],-4.4+4.1*u+b-4.4*e*e,p[1],0,p[2]+t*.35,0,.62)}im.instanceMatrix.needsUpdate=true;
    if(!e)for(const f of C.foesOf("hero")){if(f.boss||f.fixed)continue;const d=hyp(f.x-x,f.z-z);if(d<R-.7)inside.add(f);else if(inside.has(f)&&d<R+3)haul(f,x,z,R-1,.7)}}})}
function rings(h){const c=h.vars.court;if(!c||NB.time-c.last<.35||hyp(h.x-c.x,h.z-c.z)>c.R+1)return;c.last=NB.time;C.after(.1,()=>{if(!h.alive)return;const l=C.circle("hero",c.x,c.z,c.R);sfx("gong",{pitch:1.25,vol:.4});sfx("splash",{pitch:1.2,vol:.6});fx("ring",c.x,c.z,c.R,{school:"rime",dur:.4});for(const e of l){let b=null,m=99;for(let i=0;i<V.courtN;i++){const a=(i+.5)/V.courtN*TAU,px=c.x+sin(a)*c.R,pz=c.z+cos(a)*c.R,d=hyp(px-e.x,pz-e.z);if(d<m){m=d;b=[px,pz]}}fx("beam",b[0],1.9,b[1],e.x,1,e.z,{school:"rime",w:.34,dur:.2})}hit(h,l,V.court,AB.court,{kind:"second",stop:0,shake:.08,knock:0,sfx:null});if(l.length)mend(h,4)})}

/* ---- pearls ---- */
/* the string he wears: one can count it */
function beads(h){const v=h.vars;if(v.beads)return;const N=6,im=paMany("dh string","dhpearl",D.PEARL,N);let a=0;v.beads=prop({dur:999,drop(){give("dh string",im);v.beads=null},update(dt,o){const s=C.has(h,"dh_string"),n=s?s.stacks:0;if(!n&&o.t>.1||!h.alive)return false;a+=2.1*dt;const R=isD(h)?1.5:.95,y=isD(h)?1.5:1.05,k=s?Math.min(1,s.t*2):0;for(let i=0;i<N;i++)if(i<n)paPut(im,i,h.x+sin(a+i*TAU/6)*R,y+.1*sin(o.t*3+i*2)+(h.y||0),h.z+cos(a+i*TAU/6)*R,0,a+i,0,.62*k+.01);else none(im,i);im.instanceMatrix.needsUpdate=true}})}
function throwAll(h){const s=C.has(h,"dh_string"),n=s?s.stacks:0;if(!n)return;const l=C.foesOf("hero").filter(e=>NB.dist(e,h)<10+e.r&&C.sees(e)).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));if(!l.length)return;C.cleanse(h,"dh_string");sfx("chain",{pitch:1.9,vol:.6});sfx("glassShot",{pitch:1.3});
  for(let i=0;i<n;i++)C.after(.05+i*.055,()=>{if(!h.alive)return;const t=l.filter(e=>e.alive&&!e.gone)[i%Math.max(1,l.filter(e=>e.alive&&!e.gone).length)];if(!t)return;const boom=i===5;sfx("swing",{pitch:1.6+i*.06,vol:.4});K.seek("dhpearl",D.PEARL,t,boom?.34:.24,{x:h.x+sin(i)*.8,y:1.2,z:h.z+cos(i)*.8,s:boom?1.9:1,land(e){fx("explode",e.x,e.z,boom?3.2:1.1,{school:"glass",dur:boom?.45:.25});if(!boom){hit(h,[e],V.str,AB.str,{kind:"second",stop:0,shake:.05,knock:1,sfx:"glassShot"});return}sfx("fire",{pitch:1.1});sfx("glassBreak",{pitch:.9});light(e.x,1.5,e.z,"glass",50,.35,11);hit(h,C.circle("hero",e.x,e.z,3.2*Math.sqrt(area(h))),V.strAll,AB.str,{kind:"second",heavy:true,stop:.04,shake:.2,knock:6,from:e,sfx:"hitHeavy"})}})})}
/* every pearl on the floor takes part in the looking */
function eyes(h,aim){for(let i=0;i<2;i++)dropPearl(h,h.x+sin(aim.ang)*3,h.z+cos(aim.ang)*3,1.2);let k=0;for(let i=0;i<4;i++)C.after(.5+i*.32,()=>{if(!h.alive)return;let n=0;for(const p of D.pearls.slice(0,8)){if(p.t<.3)continue;const t=C.nearest("hero",p.x,p.z,7.5);if(!t)continue;n++;fx("beam",p.px,.5,p.pz,t.x,1,t.z,{school:"glass",w:.42,dur:.24});fx("beam",p.px,.5,p.pz,t.x,1,t.z,{school:"radiant",w:.16,dur:.24});fx("burst",p.px,.6,p.pz,{school:"glass",n:3,speed:2,size:.12,up:2});hit(h,[t],V.ray,AB.ray,{kind:"second",stop:0,shake:.03,knock:0,sfx:null})}if(n)sfx("glassShot",{pitch:1+.12*k++,vol:.7})})}

/* ---- who listens ---- */
NB.on("ability",e=>{const h=me();if(!h||e.h!==h||!e.a)return;const v=h.vars,a=e.a,s=a.slot;
  if((THRU[a.form]||a.id==="dh_wave"&&!NB.rank("fa3"))&&NB.rank("hs10")){v.warmT=NB.time+2;if(NB.rank("hs7")||NB.rank("hs8")){const q=s===2&&v.tideAt?{x:v.tideAt.x,z:v.tideAt.z,a:h.face}:{x:h.x,z:h.z,a:h.face};C.after(s===2?.23:.17,()=>h.alive&&rushed(h,q))}}
  if(s===1){if(NB.rank("fa10"))lay(h);if(NB.rank("hs14")){const g=C.has(h,"dh_gallop");if(g&&g.stacks>=5&&C.nearest("hero",h.x,h.z,9)){h.lock=Math.max(h.lock,.4);h.inv=Math.max(h.inv,.4);C.after(.3,()=>h.alive&&ride(h))}}}
  if(s===2&&NB.rank("hs12")){const q=NB.rank("fa3")?h:v.tideAt||h;decoy(h,q.x,q.z)}
  if(s===4&&NB.rank("hs11"))orbit(h);if(s===3&&NB.rank("pe11"))eyes(h,e.aim);if(s===5&&NB.rank("fa14"))C.after(1.12,()=>h.alive&&court(h));
  if(s>1&&s<5&&NB.rank("pe14"))throwAll(h)});
NB.on("damage",e=>{const h=me();if(!h||e.src!==h||!e.tgt||e.tgt.team!=="foe")return;const v=h.vars;
  if(NB.rank("hs9")&&rode(e))pick(h);
  if(v.orbs&&rode(e)&&(v.orbT||0)<NB.time){v.orbT=NB.time+.25;v.orbEnd=Math.min(NB.time+V.orbT+1.2,v.orbEnd+1)}
  if(NB.rank("fa11")&&e.ability){if(e.ability.id==="dh_eyes"){C.status(e.tgt,"dh_lit",{src:h});signs("dh lamp",LAMP,"dh_lit",.45,.7)}else if(R.direct(e)&&R.slotOf(e)===1&&C.has(e.tgt,"dh_lit")){C.cleanse(e.tgt,"dh_lit");sfx("glassBreak",{pitch:1.3,vol:.6});fx("explode",e.tgt.x,e.tgt.z,1.6,{school:"radiant",dur:.35})}}
  if(v.court&&R.direct(e)&&R.slotOf(e)===1)rings(h)});
NB.on("dh_pearl",()=>{const h=me();if(!h)return;const v=h.vars;dam(h,v.over||0);
  if(NB.rank("bond2")&&(v.shellN=(v.shellN||0)+1)>=V.eighth){const a=[2,3,4].map(s=>h.abs[s]).filter(a=>a&&a.cdT>.4).sort((x,y)=>y.cdT-x.cdT)[0];if(a){v.shellN=0;a.cdT=a.charges?.001:0;sfx("bellSmall",{pitch:.9,vol:.9});sfx("procArm",{pitch:1.2,vol:.7});fx("column",h.x,h.z,{school:"glass",dur:.35,r:.7})}}if(NB.rank("pe9")){C.status(h,"dh_string",{src:h});beads(h)}
  if(NB.rank("pe12")&&C.has(h,"dh_rain")&&h.shield<V.shellMost){C.shield(h,V.shell,V.shellMost);fx("ring",h.x,h.z,1.3,{school:"glass",dur:.25})}});
NB.on("roomStart",()=>{const h=NB.hero;if(h&&h.cls===ME)Object.assign(h.vars,{floor:null,court:null,orbs:null,beads:null,stepT:0,orbT:0})});
NB.system("dragon build 2",dt=>{const h=me();if(!h)return;const v=h.vars,f=v.floor;
  if(f){const on=hyp(h.x-f.x,h.z-f.z)<f.R&&f.t<f.end;if(on){if(!C.has(h,"dh_floor"))C.status(h,"dh_floor",{src:h});else{const s=C.has(h,"dh_floor");s.t=s.dur}if(!v.go)h.kx=h.kz=0}else C.cleanse(h,"dh_floor")}
  if(C.has(h,"dh_rain")){
    if(NB.rank("fa12")){for(const e of C.circle("hero",h.x,h.z,6.5))C.status(e,"dh_wet",{src:h});for(const p of C.shots)if(p.team==="foe"&&!p.ghost&&p.dmg>0&&hyp(p.x-h.x,p.z-h.z)<6.5){if(p.src&&p.src.boss){if(!p.soaked){p.soaked=true;p.dmg*=.5}continue}p.dmg=0;p.onHit=p.onEnd=null;p.range=0;sfx("splash",{pitch:1.7,vol:.4});fx("burst",p.x,.8,p.z,{school:"rime",n:10,speed:4,size:.16,up:1});fx("ring",p.x,p.z,.9,{school:"rime",dur:.3})}}
    if(NB.rank("pe12")&&(v.oyT=(v.oyT||0)-dt)<=0){v.oyT=1;const a=NB.rand(TAU);dropPearl(h,h.x+sin(a)*1.5,h.z+cos(a)*1.5,.6)}}
  if(NB.rank("pe10")&&D.pearls.length)for(const p of D.pearls){if(p.t<.42||p.kick)continue;for(const e of C.foesOf("hero")){if(e.flying||e.air||hyp(e.x-p.x,e.z-p.z)>e.r+.3||!R.readyOn({id:"pe10"},e,5))continue;const s=C.control(e,"stun",V.slip,{src:h});if(!s)continue;if(!e.boss){C.interrupt(e,true);K.waFlat(e,V.slip)}sfx("somersault",{pitch:1.6,vol:.6});sfx("pop",{pitch:1.4,vol:.5});fx("burst",e.x,.3,e.z,{school:"glass",n:10,speed:5,size:.16,up:3});
    const a=NB.ang(h,e);p.kick=true;p.x0=p.px;p.z0=p.pz;p.x=h.x+sin(a)*.8;p.z=h.z+cos(a)*.8;p.t=0;break}}},59);

NB.builds.demonhunter={
skills:[
 {id:"dh_tie",kind:"control",name:"Tied to a Post",icon:{glyph:"rope",school:"rime"},school:"rime",cd:14,range:8,lock:.5,wind:.12,move:.2,anim:"dh_tie",
  desc:`A hitching post comes down, and foes nearby are pulled to it and tied up for ${V.tie} seconds.\nKings only stagger.`,use:tie},
 {id:"dh_rain",kind:"self",name:"Rain Without a Permit",icon:{glyph:"drop",school:"rime"},school:"rime",cd:16,range:0,lock:.45,wind:.2,move:.5,keepFace:true,anim(h){sfx("water",{pitch:.9});K.gather&&K.gather(h,"rime",.2);return"dh_rain"},
  desc:`It rains on you for ${V.rain} seconds: you move and attack 25% faster, and get ${V.fury} Fury every second.`,use:rain},
 {id:"dh_letter",kind:"weaken",name:"A Letter to Heaven",icon:{glyph:"stele",school:"verdant"},school:"verdant",cd:14,range:9,lock:.45,wind:.12,move:.3,anim:"dh_stamp",
  desc:`His father's seal comes down on their names: for ${V.name} seconds foes deal 30% less damage and take 15% more.`,use:letter}
],
paths:[
 {id:"road",name:"The Open Road",glyph:"foot",school:"gale",line:"He is through them before they turn round, and the water follows him."},
 {id:"house",name:"His Father's House",glyph:"pagoda",school:"rime",line:"He stands in the middle, and the palace comes up around him."},
 {id:"pearl",name:"Pearl Fishing",glyph:"pearl",school:"glass",line:"Every blow shakes out pearls, and pearls bring out the dragon."}],
nodes:[
 /* ---- 1: the open road ---- */
 {id:"hs1",path:0,row:1,name:"Warm From Running",icon:{glyph:"flame",school:"gale"},max:2,v:{a:[.15,.1]},desc:"For 2 seconds after a Rush you deal {a%} more damage.",on:{preDamage(e,v){const h=NB.hero;if(R.direct(e)&&h.vars.warmT>NB.time)e.amount*=1+v.a}}},
 {id:"hs2",path:0,row:1,name:"A Third Wind",icon:{glyph:"wing",school:"gale"},max:1,desc:"You can Rush once more in a row.",mods(m){m.dashes+=1}},
 {id:"hs3",path:0,row:2,slot:3,name:"The Lighthouse",icon:{glyph:"lantern",school:"radiant"},max:1,desc:`Eyes Like Lanterns becomes The Lighthouse: you are the white dragon at once, and for ${V.look} seconds two beams turn around you for ${num(V.look1)} damage each time, while you run and fight on.`,
  change(ab){ab.name="The Lighthouse";ab.icon={glyph:"lantern",school:"radiant"};ab.desc=`He is the white dragon at once for ${DH.short} seconds, and the water that breaks deals ${num(DH.eyeEnd)} to all around.\nFor ${V.look} seconds two beams turn around you, and each hits everybody it passes for ${num(V.look1)} damage. You fight on meanwhile.`;ab.channel=null;ab.tick=null;ab.onEnd=null;ab.cd=13;ab.keepFace=false;ab.lock=.34;ab.wind=.14;ab.move=.7;ab.anim="dh_look";ab.use=lighthouse}},
 {id:"hs4",path:0,row:2,name:"Wet Floor",icon:{glyph:"spiral",school:"rime"},max:2,v:{a:[.6,.4]},desc:"Foes you cut with Rush slip and are stunned for {a} seconds, each of them once in 4 seconds.",on:{damage(e,v,b){const t=e.tgt;if(!rode(e)||!R.foe(t)||!t.alive||!R.readyOn(b,t,V.slipT))return;const s=C.control(t,"stun",v.a,{src:NB.hero});if(!s)return;if(!t.boss)C.interrupt(t,true);K.waFlat(t,Math.min(v.a,.9));sfx("splash",{pitch:1.7,vol:.5});sfx("somersault",{pitch:1.5,vol:.5});fx("burst",t.x,.3,t.z,{school:"rime",n:12,speed:5,size:.18,up:3});fx("ground",t.x,t.z,1.2,{school:"rime",dur:2})}}},
 {id:"hs5",path:0,row:3,pick:"a",slot:7,name:"Cloudburst",icon:{glyph:"bolt",school:"glass"},max:1,desc:`While it rains, lightning strikes a foe near you every second for ${num(V.bolt)} damage to all around it.`,change(ab){ab.desc=`It rains on you for ${V.rain} seconds: you move and attack 25% faster, and get ${V.fury} Fury every second.\nLightning strikes a foe near you every second for ${num(V.bolt)} damage.`}},
 {id:"hs6",path:0,row:3,pick:"a",slot:7,name:"Full Gallop",icon:{glyph:"foot",school:"rime"},max:1,desc:"While it rains, every Rush that cuts a foe is given back to you.",change(ab){ab.desc=`It rains on you for ${V.rain} seconds: you move and attack 25% faster, and get ${V.fury} Fury every second.\nEvery Rush that cuts a foe is given back.`}},
 {id:"hs9",path:0,row:4,name:"From a Walk to a Gallop",icon:{glyph:"foot",school:"gale"},max:2,v:{a:[.03,.03]},desc:"Every Rush that cuts a foe adds a step of Gallop for 6 seconds: {a%} more speed and faster attacks, up to 5 steps."},
 {id:"hs10",path:0,row:4,name:"He Does Not Go Round",icon:{glyph:"arrow",school:"gale"},max:1,desc:"Every blow with which you fly through a foe counts as a Rush: the third cut, No More Reins and In With the Tide."},
 {id:"hs7",path:0,row:5,name:"The Water Follows",icon:{glyph:"wave",school:"rime"},max:1,desc:`After every Rush a wave runs the same way, carries foes along and deals ${num(V.wake)} damage.`},
 {id:"hs11",path:0,row:6,pick:"b",slot:4,name:"The Moons Stay Out",icon:{glyph:"moon",school:"gale"},max:1,desc:`After Both Moons Out two moons keep circling around you for ${V.orbT} seconds and cut whoever you run past for ${num(V.orb)} damage. Every Rush that cuts a foe keeps them 1 second longer.`,change(ab){ab.desc+=`\nThen two moons circle around you for ${V.orbT} seconds and deal ${num(V.orb)} damage each time they pass.`}},
 {id:"hs12",path:0,row:6,pick:"b",slot:2,name:"They Always Fight the Saddle",icon:{glyph:"mask",school:"steel"},max:1,desc:`In With the Tide leaves your old saddle behind. Foes fight it for ${V.saddleT} seconds, then it bursts for ${num(V.saddle)} damage and they slip. Kings are not fooled.`,change(ab){ab.desc+=`\nYour old saddle stays behind, and foes fight it for ${V.saddleT} seconds.`}},
 {id:"hs13",path:0,row:7,name:"He Knows Every Stone",icon:{glyph:"mountain",school:"gale"},max:3,v:{a:[.2,.17]},desc:"Rush, and all that runs with it, deals {a%} more damage.\nRank 3: a Rush that cuts three foes is given back.",on:{preDamage(e,v){const id=e.ability&&e.ability.id;if(e.src===NB.hero&&(rode(e)||id==="dh_wake"||id==="dh_run"||id==="dh_ride"))e.amount*=1+v.a},damage(e,v,b){const h=NB.hero;if(NB.rank("hs13")<3||e.src!==h||!e.ability||e.ability.id!=="dh_rush")return;b.n=NB.time-(b.t||-9)<.3?(b.n||0)+1:1;b.t=NB.time;if(b.n===3){h.dashN=Math.min(h.mods.dashes,h.dashN+1);sfx("bellSmall",{pitch:1.6,vol:.6});fx("ring",h.x,h.z,1.6,{school:"gale",dur:.3})}}}},
 {id:"hs8",path:0,row:8,pick:"c",name:"The Long Way Home",icon:{glyph:"crown",school:"rime"},max:1,desc:`After every fifth Rush a dragon of water runs the same way: ${num(V.run)} damage, and foes fly into the air.`},
 {id:"hs14",path:0,row:8,pick:"c",need:"hs9",name:"Fourteen Years in One Second",icon:{glyph:"crown",school:"gale"},max:1,desc:`At 5 steps of Gallop your next No More Reins uses them up: after the cuts you are a horse again and run through up to ${V.rides} foes in a row for ${num(V.ride)} damage each. Nothing can hurt you meanwhile.`},
 /* ---- 2: his father's house ---- */
 {id:"fa1",path:1,row:1,name:"Salt in the Blood",icon:{glyph:"heart",school:"rime"},max:2,v:{a:[4,3]},desc:"Every No More Reins that hits heals you for {a}.",on:{damage(e,v,b){if(!R.direct(e)||R.slotOf(e)!==1||!R.ready(b,.3))return;const h=NB.hero;mend(h,v.a);fx("burst",h.x,1.2,h.z,{school:"verdant",n:6,speed:2.4,size:.14,up:3})}}},
 {id:"fa2",path:1,row:1,name:"Scales on End",icon:{glyph:"shard",school:"glass"},max:1,desc:`When a foe hits you, five scales fly at foes nearby for ${num(V.scale)} damage each, at most twice a second.`,on:{damage(e,v,b){const h=NB.hero;if(e.tgt===h&&h.alive&&e.src&&e.src.team==="foe"&&e.kind!=="dot"&&R.ready(b,.5))scales(h)}}},
 {id:"fa3",path:1,row:2,slot:2,name:"He Pulls the Plug",icon:{glyph:"spiral",school:"rime"},max:1,desc:`In With the Tide becomes He Pulls the Plug: a whirlpool drags foes in for ${V.plug} seconds, deals ${num(V.plug1)} damage twice a second and heals you for 2 each time.`,
  change(ab){ab.name="He Pulls the Plug";ab.cd=11;ab.charges=0;ab.icon={glyph:"spiral",school:"rime"};ab.range=8;ab.anim="dh_stamp";ab.lock=.36;ab.wind=.12;ab.move=.3;ab.desc=`A whirlpool drags foes in for ${V.plug} seconds.\nIt deals ${num(V.plug1)} damage twice a second and heals you for 2 each time. Gives ${DH.tideFury} Fury.`;ab.use=plug}},
 {id:"fa4",path:1,row:2,name:"Low Water",icon:{glyph:"wave",school:"steel"},max:2,v:{a:[.15,.1]},desc:"Foes within 4 steps of you deal {a%} less damage.",on:{preDamage(e,v){const h=NB.hero,s=e.src;if(e.tgt===h&&s&&s.team==="foe"&&hyp(s.x-h.x,s.z-h.z)-(s.r||.5)<4)e.amount*=1-v.a}},tick(dt,v,b){const h=NB.hero;if((b.r=(b.r||0)-dt)<=0){b.r=1.5;if(C.nearest("hero",h.x,h.z,6))fx("ring",h.x,h.z,4,{school:"rime",dur:.7})}}},
 {id:"fa5",path:1,row:3,pick:"a",slot:8,name:"Signed and Sealed",icon:{glyph:"stele",school:"steel"},max:1,desc:`The seal of A Letter to Heaven is heavier: it also deals ${num(V.seal)} damage and stuns foes for 1 second.`,change(ab){ab.desc=`His father's seal comes down for ${num(V.seal)} damage and a stun of 1 second.\nFor ${V.name} seconds foes deal 30% less damage and take 15% more.`}},
 {id:"fa6",path:1,row:3,pick:"a",slot:8,name:"The Court Collects",icon:{glyph:"coin",school:"verdant"},max:1,desc:"Your blows on foes named in A Letter to Heaven heal you for 3.",change(ab){ab.desc=`His father's seal comes down on their names: for ${V.name} seconds foes deal 30% less damage and take 15% more.\nYour blows on them heal you for 3.`}},
 {id:"fa9",path:1,row:4,name:"Water Behind the Dam",icon:{glyph:"shield",school:"rime"},max:2,v:{a:[45,30]},desc:"Healing that you don't need is kept as a shield, up to {a#}."},
 {id:"fa10",path:1,row:4,name:"A Floor of His Own",icon:{glyph:"door",school:"verdant"},max:1,desc:`No More Reins lays a floor of jade under you for ${V.floorT} seconds, and every further one keeps it there. On it you take 20% less damage, and nothing pushes you.`},
 {id:"fa7",path:1,row:5,name:"Pillars of the Palace",icon:{glyph:"pagoda",school:"steel"},max:1,desc:`Every second No More Reins raises a palace pillar that stands for ${V.pillarT} seconds and hits foes around it for ${num(V.pillar)} damage every second, two pillars at most.`,on:{damage(e,v,b){if(!R.direct(e)||R.slotOf(e)!==1||!R.ready(b,.35))return;b.n=(b.n||0)+1;if(b.n%2)return;const h=NB.hero,t=e.tgt,p=spot(t.x+sin(h.face)*.9,t.z+cos(h.face)*.9,.5);C.after(.08,()=>h.alive&&pillar(h,p.x,p.z))}}},
 {id:"fa11",path:1,row:6,pick:"b",slot:3,name:"Caught in the Light",icon:{glyph:"lantern",school:"radiant"},max:1,desc:`Every foe that Eyes Like Lanterns hits is caught in the light for 8 seconds: your next No More Reins on it deals ${Math.round(V.lit*100)}% more damage.`,on:{preDamage(e,v){if(R.direct(e)&&R.slotOf(e)===1&&C.has(e.tgt,"dh_lit"))e.amount*=1+V.lit}},change(ab){ab.desc+=`\nYour next No More Reins on each of these foes deals ${Math.round(V.lit*100)}% more damage.`}},
 {id:"fa12",path:1,row:6,pick:"b",slot:7,name:"Rain You Could Lean On",icon:{glyph:"drop",school:"steel"},max:1,desc:"Rain Without a Permit gets heavy: around you it slows foes by 40% and beats their shots to the ground. The shots of kings lose half their force.",change(ab){ab.desc+="\nThe rain slows foes around you by 40% and beats their shots to the ground."}},
 {id:"fa13",path:1,row:7,name:"The Middle of the Room",icon:{glyph:"pagoda",school:"verdant"},max:3,v:{a:[.03,.01]},desc:"You take {a%} less damage for each foe within 5 steps, up to five.\nRank 3: you also deal 3% more for each.",on:{preDamage(e,v,b){const h=NB.hero;if(e.src!==h&&e.tgt!==h)return;if(b.at!==NB.time){b.at=NB.time;b.n=Math.min(5,C.circle("hero",h.x,h.z,5).length)}if(e.tgt===h)e.amount*=1-v.a*b.n;else if(NB.rank("fa13")>2)e.amount*=1+.03*b.n}}},
 {id:"fa8",path:1,row:8,pick:"c",name:"His Whole Length",icon:{glyph:"crown",school:"verdant"},max:1,desc:`After every fourth No More Reins a dragon of water sweeps round you: ${num(V.sweep)} damage, and each foe it hits heals you for 6.`,on:{damage(e,v,b){if(!R.direct(e)||R.slotOf(e)!==1||!R.ready(b,.35))return;b.n=(b.n||0)+1;if(b.n%4)return;const h=NB.hero;C.after(.12,()=>h.alive&&sweep(h))}}},
 {id:"fa14",path:1,row:8,pick:"c",slot:5,name:"The Whole Palace",icon:{glyph:"crown",school:"rime"},max:1,desc:`Where The Third Prince comes down the palace rises for ${V.courtT} seconds. Foes cannot get out, and each No More Reins makes its pillars strike all of them for ${num(V.court)} damage and heal you for ${num(4)}.`,change(ab){ab.desc+=`\nThe palace rises around him for ${V.courtT} seconds. Foes cannot get out, and No More Reins makes its pillars strike.`}},
 /* ---- 3: pearls ---- */
 {id:"pe1",path:2,row:1,name:"Skipping Stones",icon:{glyph:"pearl",school:"rime"},max:2,v:{a:[V.skip,25]},desc:"Every pearl you take also skips to the nearest foe for {a#} damage."},
 {id:"pe2",path:2,row:1,name:"One in Every Shell",icon:{glyph:"moon",school:"glass"},max:1,desc:"Through the Reeds, the third cut in a row, always knocks out a pearl.",on:{damage(e,v,b){if(!R.direct(e)||!e.ability||e.ability.form!=="LLL"||!R.ready(b,.4))return;const t=e.tgt;dropPearl(NB.hero,t.x,t.z);sfx("bellSmall",{pitch:1.7,vol:.4})}}},
 {id:"pe3",path:2,row:2,slot:4,name:"The Big Pearl",icon:{glyph:"pearl",school:"radiant"},max:1,desc:`Both Moons Out becomes The Big Pearl: it bounces from foe to foe ${V.hops} times for ${num(V.big)} damage and leaves small pearls behind.`,
  change(ab){ab.name="The Big Pearl";ab.icon={glyph:"pearl",school:"radiant"};ab.desc=`A pearl as tall as you bounces from foe to foe ${V.hops} times for ${num(V.big)} damage, the last time for ${num(V.big*1.5)}.\nEvery second bounce leaves a small pearl.`;ab.channel=null;ab.tick=null;ab.onEnd=null;ab.range=9;ab.lock=.36;ab.wind=.14;ab.move=.5;ab.keepFace=false;ab.anim="dh_stamp";ab.use=bigPearl}},
 {id:"pe4",path:2,row:2,name:"One Under the Tongue",icon:{glyph:"shield",school:"glass"},max:2,v:{a:[.14,.1]},desc:"For 3 seconds after you take a pearl you take {a%} less damage.",on:{preDamage(e,v){const h=NB.hero;if(e.tgt===h&&NB.time-(h.vars.pearlT??-9)<3)e.amount*=1-v.a}}},
 {id:"pe5",path:2,row:3,pick:"a",slot:6,name:"Into the Bubble",icon:{glyph:"orb",school:"glass"},max:1,desc:`Tied to a Post becomes Into the Bubble: each foe floats in a bubble of its own, which bursts for ${num(V.bub)} damage at the end.`,change(ab){ab.name="Into the Bubble";ab.icon={glyph:"orb",school:"glass"};ab.school="glass";ab.desc=`All foes around one spot float in bubbles for ${V.tie} seconds, and the bubbles burst for ${num(V.bub)} damage.\nKings only stagger.`}},
 {id:"pe6",path:2,row:3,pick:"a",slot:6,name:"Empty Your Pockets",icon:{glyph:"bag",school:"glass"},max:1,desc:"Every foe caught by Tied to a Post loses two pearls.",change(ab){ab.desc=`A hitching post comes down, and foes nearby are pulled to it and tied up for ${V.tie} seconds.\nEach of them loses two pearls, and kings only stagger.`}},
 {id:"pe9",path:2,row:4,name:"Pearls on a String",icon:{glyph:"beads",school:"glass"},max:2,v:{a:[.07,.05]},desc:"Every pearl you take goes on your string for 8 seconds, up to 6. Each one adds {a%} damage to your cuts.",on:{preDamage(e,v){if(!R.direct(e)||R.slotOf(e)!==0)return;const s=C.has(NB.hero,"dh_string");if(s)e.amount*=1+v.a*s.stacks}}},
 {id:"pe10",path:2,row:4,name:"Mind the Marbles",icon:{glyph:"spiral",school:"glass"},max:1,desc:`Foes slip on the pearls that lie about and are stunned for ${V.slip} seconds, each of them once in 5 seconds. The pearl then jumps to you.`},
 {id:"pe7",path:2,row:5,name:"Moon on the Water",icon:{glyph:"moon",school:"rime"},max:1,desc:`For 4 seconds after a pearl every cut of the left button sends a small moon 8 steps ahead for ${num(V.moon)} damage.`},
 {id:"pe11",path:2,row:6,pick:"b",slot:3,name:"Not Fish Eyes",icon:{glyph:"eye",school:"glass"},max:1,desc:`Eyes Like Lanterns wakes the pearls on the ground: each of them shines at the nearest foe four times for ${num(V.ray)} damage. Two pearls fall down with it.`,change(ab){ab.desc+=`\nEvery pearl on the ground shines along, four times for ${num(V.ray)} damage.`}},
 {id:"pe12",path:2,row:6,pick:"b",slot:7,name:"An Oyster Has a Point",icon:{glyph:"shield",school:"rime"},max:1,desc:`With Rain Without a Permit a pearl falls down every second, and while it rains every pearl you take gives you a shield of ${num(V.shell)}, up to ${num(V.shellMost)}.`,change(ab){ab.desc+=`\nA pearl falls with it every second, and every pearl you take gives a shield of ${num(V.shell)}.`}},
 {id:"pe13",path:2,row:7,name:"The Bank of the West Sea",icon:{glyph:"bag",school:"rime"},max:3,v:{a:[.17,.12]},desc:"Your hits knock out {a%} more pearls.\nRank 3: a pearl keeps you a dragon for 1 second longer instead of half a second.",mods(m,v){m.dhLuck=(m.dhLuck||0)+v.a}},
 {id:"pe8",path:2,row:8,pick:"c",name:"The Prince Comes by Himself",icon:{glyph:"crown",school:"glass"},max:1,desc:`Every ${V.every} pearls you turn into the white dragon for ${V.prince} seconds.`},
 {id:"pe14",path:2,row:8,pick:"c",need:"pe9",name:"He Throws the Whole String",icon:{glyph:"crown",school:"radiant"},max:1,desc:`The skills Q, E and R throw all pearls of your string: ${num(V.str)} damage each. With a full string the sixth is the one he burned once, and it bursts for ${num(V.strAll)} damage.`}
],
/* what each way lends to the others */
bonds:[
 {name:"A Running Start",icon:{glyph:"foot",school:"gale"},desc:`Every ${V.run2} seconds the first attack after a Rush is critical.`,on:{dash(e,v,b){const h=NB.hero;if(e.h!==h||(b.next||0)>NB.time)return;b.on=NB.time+2.5;fx("burst",h.x,1.1,h.z,{school:"radiant",n:8,speed:3,size:.14,up:2})},preDamage(e,v,b){if(!R.direct(e)||R.slotOf(e)>1||e.ability.id==="dh_rush"||NB.time>(b.on||0))return;if(!b.hot){b.hot=true;C.after(.05,()=>{b.hot=false;b.on=0;b.next=NB.time+V.run2})}e.forceCrit=true}}},
 {name:"Water Off a Dragon's Back",icon:{glyph:"shield",school:"rime"},desc:`Every ${V.door} seconds the next blow of a foe runs off you like water and pushes the foe back.`,on:{preDamage(e,v,b){const h=NB.hero,s=e.src;if(e.tgt!==h||!s||s.team!=="foe"||e.kind==="dot"||h.inv>0||!R.ready(b,V.door))return;e.cancel=true;sfx("splash",{pitch:1.1});sfx("shieldBlock",{pitch:1.4,vol:.6});fx("ring",h.x,h.z,2.4,{school:"rime",dur:.35});splashes(h.x,h.z,.9,6);light(h.x,1.4,h.z,"rime",26,.25,7);if(!s.boss&&!s.fixed&&NB.dist(s,h)<5){const a=NB.ang(h,s),k=16/(s.mass||1);s.kx+=sin(a)*k;s.kz+=cos(a)*k}}}},
 {name:"The Eighth Shell",icon:{glyph:"pearl",school:"radiant"},desc:"Every eighth pearl you take makes the skill among Q, E and R that needs the longest ready at once."}
]};
/* rows before directions: what a later row does to a skill comes on top of what the first rows of another way made of it */
NB.builds.demonhunter.nodes.sort((a,b)=>a.row-b.row);
})();
