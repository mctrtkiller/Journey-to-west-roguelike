"use strict";
/* Zhu Bajie: three more things out of his kitchen, and three ways to eat through a journey */
(()=>{const T=THREE,C=NB.combat,K=NB.kit.close,{sin,cos,PI}=Math,TAU=PI*2,num=v=>NB.n(v),clamp=NB.clamp;
const {prop,solid,ghost,give,hit,thump,spot,travel,fx,sfx,light,shake,area,lerp,join,crash,thrown,isTrue,sph,cyl,box,cone,tor,WA,waHide,waHold,waReach,waFeed,waFlat,waToss,RAKE,WAPUFF,GOLD,RED,WOOD}=K;
const W=NB.classes.warrior.kit,R=()=>NB.kit.run,hasteOf=h=>h.mods.haste*C.mod(h,"haste"),raging=h=>h.vars.rage>0;
/* every number of these pages in one place */
const BJ={reach:6.5,dough:3,heal:30,full:6,small:6,roar:7,comb:[150,260],hill:[300,3700],steam:320,share:.25,crack:280,spin:28,spins:8,spinT:1.5,bite:30,sip:3,hug:2.2,toss:380,land:150,step:70,belch:620,trap:300,trapN:3,trapT:9,skittle:220,snack:200,snackHp:4,pot:3,potT:6,potMax:60,wound:130,flat:440,own:1.5,ownHit:[280,110],button:350,grow:6,quake:90,quakeAt:40,quakeUse:8,quakeB:140};
[["bj_dough",{name:"Wrapped Up",glyph:"bowl",school:"radiant",dur:3,stun:true}],
 ["bj_small",{name:"Feeling Small",glyph:"foot",school:"spirit",dur:6,mods:{dealt:.7,taken:1.15}}],
 ["bj_full",{name:"Well Fed",desc:"35% less damage taken.",glyph:"bowl",school:"radiant",harmful:false,dur:6,mods:{taken:.65}}],
 ["bj_shield",{name:"Living Shield",desc:"30% less damage taken.",glyph:"shield",school:"steel",harmful:false,dur:3,mods:{taken:.7}}],
 ["bj_grown",{name:"A Growing Rake",desc:"Every heavy hit makes your rake longer and heavier.",glyph:"rake",school:"steel",harmful:false,dur:4.5,maxStacks:6}],
 ["bj_quick",{name:"Appetite Comes with Eating",desc:"You attack faster.",glyph:"hourglass",school:"ember",harmful:false,dur:3,maxStacks:7,mods:{haste:1.01},stackMods:true}],
 ["bj_pot",{name:"The Pot Stays Open",desc:"Every light hit heals you.",glyph:"pot",school:"radiant",harmful:false,dur:6}],
 ["bj_count",{name:"He Is Counting",desc:"Your next heavy attack hits harder.",glyph:"ledger",school:"radiant",harmful:false,dur:12,maxStacks:5}],
 ["bj_own",{name:"In My Own Dough",desc:"Nothing can hurt you. Every blow makes the dough burst harder.",glyph:"bowl",school:"radiant",harmful:false,dur:1.5}],
 ["bj_shook",{name:"Slowed",glyph:"foot",school:"steel",dur:1.2,mods:{speed:.6}}]].forEach(([i,d])=>NB.defStatus(i,d));

/* ---------------- poses ---------------- */
const D=NB.kit.heroes.DEF.warrior,STEP={fR:[-.17,0,-.36,.6,-.25],fL:[.15,0,.36,0,.1]},WIDE={fR:[-.36,0,-.02,0,-.55],fL:[.36,0,.04,0,.55]},REST=[1,"s",{}],BACK=[-2.35,.6,PI];
Object.assign(D.moves,{
 /* both hands clap a lump of dough flat and send it off */
 dough:{legs:.6,k:[[.2,"O",{R:[-1.4,.14,.5],L:[1.4,.14,.5],W:BACK,g:0,eR:.7,eL:.7,c:[-.24,0,0],h:[-.06,0,0],n:[-.1,0,0],p:[0,.02,-.1],sq:.05,...STEP}],[.34,"I",{R:[-.1,-.06,.5],L:[.1,-.06,.5],c:[.24,0,0],h:[.14,0,0],n:[-.1,0,0],p:[0,-.17,.08],sq:-.1}],[.46,"b",{sq:0}],[.62,"O",{R:[-.42,.06,.62],L:[.42,.06,.62],c:[.3,0,0],p:[0,-.14,.2]}],REST]},
 /* bowl to the snout, chopsticks at full speed */
 eat:{legs:.8,k:[[.16,"O",{L:[.1,.2,.46],R:[-.16,.3,.42],W:BACK,g:0,eR:.9,eL:.8,c:[.08,0,0],n:[.12,0,0],p:[0,-.12,0],...WIDE}],[.8,"l",{n:[-.38,0,0],c:[-.14,0,0]}],[.88,"O",{L:[1.1,.1,.5],R:[-1.1,.1,.5],c:[-.3,0,0],n:[-.35,0,0],p:[0,.02,0],sq:.1}],REST],fn(P,k,t){if(k>.12&&k<.82){const s=sin(t*42);P[16]+=s*.075;P[12]+=s*.05;P[4]+=Math.abs(s)*.02}}},
 /* chest out, and then everything comes out */
 bellow:{legs:.5,glow:.4,k:[[.26,"O",{R:[-1.5,-.34,.34],L:[1.5,-.34,.34],W:BACK,g:0,eR:.95,eL:.95,c:[-.42,0,0],h:[-.16,0,0],n:[-.32,0,0],p:[0,.03,-.1],sq:.12,...WIDE}],[.4,"I",{R:[-1.75,.02,.54],L:[1.75,.02,.54],c:[.34,0,0],h:[.14,0,0],n:[-.42,0,0],p:[0,-.2,.14],sq:-.1}],[.78,"l",{}],REST],fn(P,k,t){if(k>.36&&k<.8){P[12]+=sin(t*46)*.05;P[9]+=sin(t*38)*.025}}},
 /* a tool far too long for one garden: over the head, down, and home hand over hand */
 comb:{legs:1,k:[[.16,"O",{R:[-.3,.44,.38],W:[-.05,2.2,0],g:1,gz:-.36,eR:.8,eL:.8,c:[-.5,0,0],h:[-.2,0,0],n:[.3,0,0],p:[0,.05,-.12],sq:.1,lift:.12,...STEP}],[.3,"I",{R:[-.1,-.14,.6],W:[0,-.1,0],c:[.5,0,0],h:[.3,0,0],n:[-.5,0,0],p:[0,-.26,.22],sq:-.14,lift:0}],[.38,"l",{}],[.66,"i",{R:[-.75,-.26,.34],W:[-.1,.05,0],c:[-.42,-.4,0],h:[-.2,-.2,0],n:[.12,.4,0],p:[0,-.22,-.3],sq:.03,fR:[-.24,0,-.5,.1,-.6],fL:[.2,0,.3,-.25,.1]}],[.8,"o",{}],REST]},
 /* come here, you look cold */
 hug:{legs:.4,k:[[.2,"O",{R:[-1.2,.05,.58],L:[1.2,.05,.58],W:BACK,g:0,eR:.8,eL:.8,c:[-.2,0,0],p:[0,.02,-.08],...STEP}],[.36,"I",{R:[-.3,-.12,.52],L:[.3,-.12,.52],c:[.12,0,0],p:[0,-.12,.1],sq:-.08}],[.5,"b",{sq:.04}],[.85,"l",{}],REST]},
 gobble:{legs:.4,at:.18,k:[[.18,"I",{R:[-.5,-.05,.52],L:[.5,-.05,.52],W:BACK,g:0,eR:.8,eL:.8,c:[.36,0,0],h:[.2,0,0],n:[-.1,0,0],p:[0,-.18,.16],...STEP}],[.8,"l",{}],REST],fn(P,k,t){if(k<.84){const s=sin(k*TAU*6);P[5]+=s*.09;P[9]+=s*.16;P[12]-=s*.26;P[16]+=Math.max(0,s)*.16;P[20]+=Math.max(0,-s)*.16}}}
});
/* the belly grows with what is in it */
{const old=D.spring;D.spring=(rig,P,dt)=>{old(rig,P,dt);const f=rig.jig.fat||1;if(f!==1)rig.extra.belly.g.scale.multiplyScalar(f)}}

/* ---------------- things ---------------- */
const SHEET=()=>[[cyl(.86,.9,.09,16),"#efe6d2",{glow:.1,grad:.1}],[cyl(.6,.62,.12,14),"#fbf6ea",{glow:.12,grad:0}]];
/* a dumpling as tall as a man: the pleats run over the top, a head may look out */
const DOUGH=()=>{const l=[[sph(.86,20,14),"#f0e6cf",{p:[0,.86,0],s:[1.2,1.02,.84],glow:.3,grad:.32}],[sph(.56,14,10),"#fbf6ea",{p:[-.12,.9,.36],s:[1.15,.95,.7],glow:.36,grad:.1}]];
 for(let i=0;i<15;i++){const a=(i-7)*.215;l.push([sph(.2,8,6),i%2?"#fffdf6":"#d9c8a4",{p:[sin(a)*1.06,.82+cos(a)*.92,.06],s:[.62,1.25,1.5],r:[0,0,-a],glow:.3,grad:.1}])}return l};
const RICE=()=>[[cyl(.62,.3,.46,16),"#e9f1f2",{p:[0,.23,0],glow:.12,grad:.1}],[tor(.6,.05,6,20),"#2f6fa8",{p:[0,.46,0],r:[PI/2,0,0]}],[tor(.46,.035,5,18),"#2f6fa8",{p:[0,.24,0],r:[PI/2,0,0]}],[cyl(.24,.28,.1,12),"#2f6fa8",{p:[0,-.02,0]}]];
const HEAP=()=>{const l=[[sph(.56,14,9),"#fffaf0",{s:[1,.8,1],glow:.22,grad:.1}],[sph(.1,8,6),RED,{p:[0,.46,0],glow:.3}]];for(let i=0;i<34;i++){const a=i*2.4,b=.25+1.2*((i*7)%17)/17;l.push([sph(.075,5,4),"#ffffff",{p:[sin(a)*sin(b)*.56,cos(b)*.46,cos(a)*sin(b)*.56],s:[1.5,.7,.7],r:[0,a*3,0],glow:.3,grad:0}])}return l};
const STICKS=()=>[-1,1].map(q=>[cyl(.022,.036,1.1,6),RED,{p:[q*.05,.3,0],r:[-.5,0,q*.1],glow:.1}]);
const TEETH=()=>{const l=[];for(let i=-3;i<=3;i++){const h=1.7-.16*Math.abs(i);l.push([cone(.17,h,6),"#a9e0cc",{p:[i*.4,h*.42,-.08*Math.abs(i)],r:[.28,0,-i*.05],glow:.32,grad:.35}],[cone(.2,.5,5),"#7d6a58",{p:[i*.4,.1,.12],r:[.5,i,0]}])}return l};
/* the same nine teeth, but for a garden the size of a county: slim shaft, long teeth of jade */
const GREAT=()=>{const l=[[cyl(.024,.03,1.85,8),WOOD,{p:[0,.98,0]}],[cyl(.04,.04,.09,8),GOLD,{p:[0,1.92,0],glow:.2}],[cyl(.036,.036,.3,8),RED,{p:[0,1.5,0]}],[cyl(.036,.036,.3,8),RED,{p:[0,.7,0]}],[cyl(.05,.075,.2,8),GOLD,{p:[0,.13,0],glow:.2}],[box(1.42,.12,.13),"#a9bcc6",{glow:.08}],[box(1.3,.045,.15),GOLD,{p:[0,.05,0],glow:.25}]];
 for(const x of[-.73,.73])l.push([sph(.1,9,7),GOLD,{p:[x,0,0],glow:.25}]);for(let i=-4;i<=4;i++)l.push([cone(.062,.58,6),"#c9f3e4",{p:[i*.16,-.03,-.33],r:[-PI/2+.12,0,0],glow:.55,grad:.2}]);return l};
/* half a mouth of light, lying flat with the teeth inwards: two of them close like a trap */
const JAW=()=>{const l=[[tor(.8,.12,6,20,PI),"#e6c3d6",{r:[-PI/2,0,0],glow:.3,grad:0}]];for(let i=0;i<8;i++){const a=.2+i*.391,big=i===1||i===6,n=big?.62:.4,q=.8-n*.5;l.push([cone(big?.15:.11,n,6),"#fffdf6",{p:[cos(a)*q,.05,-sin(a)*q],r:[-PI/2,0,PI/2+a],glow:.9,grad:0}])}return l};
const BALL=()=>[[sph(.78,18,13),"#6d3b63",{glow:.08,grad:.2}],[tor(.79,.07,6,24),"#efe2c4",{r:[0,PI/2,0]}],[sph(.62,14,10),"#e2a79a",{p:[0,0,.27],glow:.14,grad:.1}],[sph(.05,6,5),"#8a5148",{p:[0,0,.89]}],...[-1,1].flatMap(q=>[[sph(.24,9,7),"#c98f86",{p:[q*.5,.52,.2],s:[.5,1.2,1]}],[box(.2,.34,.44),"#8b6a3c",{p:[q*.4,-.6,-.2],r:[.5,0,q*.3]}]]),[cone(.12,.34,6),"#2a1c22",{p:[0,.2,-.78],r:[-1.3,0,0]}]];

/* ---------------- Z: Dumplings for Later ---------------- */
const flour=(x,z,n=12)=>{fx("burst",x,1,z,{school:"gale",n,speed:3.5,size:.3,up:2.5});fx("ring",x,z,1.4,{school:"gale",dur:.3})};
function opened(h,x,z,ab){flour(x,z,16);sfx("belly",{pitch:1.5,vol:.6});
 if(!NB.rank("ra5"))return;const r=2.8*area(h);sfx("gust",{pitch:1.4,vol:.8});sfx("splash",{pitch:1.2,vol:.7});fx("explode",x,z,r,{school:"gale",dur:.5});for(let i=0;i<3;i++)C.after(i*.06,()=>fx("burst",x,.6+i*.7,z,{school:"gale",n:14,speed:5-i,size:.5,up:5}));light(x,1.6,z,"gale",30,.3,8);
 hit(h,C.circle("hero",x,z,r).filter(e=>(e.steamT||0)<NB.time&&(e.steamT=NB.time+1)),BJ.steam,ab,{kind:"second",school:"gale",heavy:true,knock:9,from:{x,z},stop:.03,shake:.2,sfx:"hitHeavy"})}
function wrapOne(h,e,ab,wait){
 const d=solid("bj sheet",SHEET),x0=h.x+sin(h.face)*.8,z0=h.z+cos(h.face)*.8;let m=null,s=null,x=e.x,z=e.z,born=0,size=1;
 prop({dur:9,drop(){give("bj sheet",d);if(m)give("bj dough",m)},update(dt,o){
  if(!e.gone&&e.alive){x=e.x;z=e.z}
  if(!m){if(!e.alive)return false;const k=Math.min(1,o.t/wait);d.position.set(lerp(x0,x,k),1.2+1.6*k*(1-k)*2,lerp(z0,z,k));d.scale.setScalar(.35+1.1*k);d.rotation.set(1.1*k,o.t*16,.3);if(k<1)return;
   d.visible=false;flour(x,z);sfx("belly",{pitch:NB.rand(1.15,1.4),vol:.55});s=C.control(e,"bj_dough",BJ.dough,{src:h});if(!s||e.boss)return false;shrink(e);m=solid("bj dough",DOUGH);born=o.t;size=clamp((e.h||1.8)/1.75*(C.has(e,"bj_small")?.72:1),.75,1.9);return}
  const on=e.alive&&!e.gone&&C.has(e,"bj_dough"),u=o.t-born;if(!on){if(!e.gone||!e.alive)opened(h,x,z,ab);return false}
  const left=on.t,pop=u<.3?1+.45*sin(u/.3*PI)*(1-u/.3):1,wild=left<.7?1:Math.max(0,sin(o.t*3.1+x))*.55;m.position.set(x,(e.y||0)+Math.abs(sin(o.t*11))*.1*wild,z);m.rotation.set(-.12+sin(o.t*17)*.09*wild,sin(x*3)*.35,sin(o.t*13+z)*.2*wild);const q=size*Math.min(1,u*9+.2);m.scale.set(q*(2-pop),q*pop,q*(2-pop))}})}
/* everybody into one: they are rolled together, and a blow for one is felt by all */
function family(h,l,ab){
 let x=0,z=0;for(const e of l){x+=e.x/l.length;z+=e.z/l.length}const p=spot(x,z,.8),g={list:l,x:p.x,z:p.z},m=solid("bj dough",DOUGH);m.visible=false;let born=-1;sfx("belly",{pitch:.7});
 prop({dur:9,drop(){give("bj dough",m);for(const e of l)if(e.bjFam===g)e.bjFam=null},update(dt,o){
  const j=Math.min(1,o.t/.24);l.forEach((e,i)=>{if(!e.alive||e.gone)return;const a=i/l.length*TAU+o.t*(o.t<.3?9:0),r=l.length>1?.34:0,tx=g.x+sin(a)*r,tz=g.z+cos(a)*r;if(o.t<.3||C.has(e,"bj_dough")){e.x=NB.damp(e.x,tx,16,dt);e.z=NB.damp(e.z,tz,16,dt);e.kx=e.kz=0}});
  if(j<1)return;if(born<0){born=o.t;let n=0;for(const e of l)if(e.alive&&C.control(e,"bj_dough",BJ.dough,{src:h})){e.bjFam=g;shrink(e);n++}if(!n)return false;m.visible=true;flour(g.x,g.z,26);thump(g.x,g.z,"steel",1.8,26);sfx("slam",{pitch:1.1,vol:.7});shake(.25)}
  let left=0;for(const e of l){const s=e.alive&&!e.gone&&C.has(e,"bj_dough");if(s)left=Math.max(left,s.t)}if(!left){opened(h,g.x,g.z,ab);return false}
  const u=o.t-born,S=(1.55+.14*l.length)*Math.min(1,u*8+.2),w=left<.7?1:.4,b=u<.35?1+.4*sin(u/.35*PI):1;g.hitT=Math.max(0,(g.hitT||0)-dt);const f=1+g.hitT*1.2;m.position.set(g.x,Math.abs(sin(o.t*8))*.14*w,g.z);m.rotation.set(-.1+sin(o.t*13)*.06*w,sin(o.t*1.3)*.25,sin(o.t*10)*.12*w);m.scale.set(S*(2-b)*f,S*b/f,S*(2-b)*f)}});
 return g}
function dumplings(h,aim,ab){
 const L=BJ.reach*area(h),l=join(C.cone("hero",h.x,h.z,aim.ang,1.9,L),C.circle("hero",h.x,h.z,2)).slice(0,9);sfx("ctlHold",{pitch:.86});sfx("palm",{pitch:1.2,vol:.7});sfx("belly",{pitch:1.1,vol:.6});
 fx("burst",h.x+aim.dx,1.2,h.z+aim.dz,{school:"gale",n:26,speed:6,size:.34,up:2});for(let i=0;i<3;i++)fx("slash",h.x,h.z,aim.ang,{school:"gale",len:L*(.4+.3*i),arc:1.7,y:.6+i*.3,dir:i%2?1:-1});light(h.x+aim.dx,1.4,h.z+aim.dz,"gale",26,.25,8);shake(.16);
 if(NB.rank("ra6")){const big=l.filter(e=>!e.boss&&!e.fixed),rest=l.filter(e=>!big.includes(e));if(big.length)family(h,big,ab);for(const e of rest)wrapOne(h,e,ab,.16)}else for(const e of l)wrapOne(h,e,ab,.12+NB.dist(h,e)*.02);if(NB.rank("be11")&&l.length)C.after(.44,()=>sitOn(h,l,ab));if(NB.rank("be12"))C.after(.2,()=>ownDough(h,ab))}

/* ---------------- X: First Bowl of the Day ---------------- */
function meal(h,ab){
 const b=solid("bj rice",RICE),m=solid("bj heap",HEAP),s=solid("bj sticks",STICKS),rig=h.model.rig,T0=.56;waHide(h,T0);sfx("selfGuard",{pitch:.84});sfx("munch",{pitch:1.1});C.after(.2,()=>sfx("munch",{pitch:.95}));C.after(.38,()=>sfx("munch",{pitch:.8}));
 C.status(h,"bj_full",{src:h,dur:BJ.full});fx("ring",h.x,h.z,2,{school:"gale",dur:.35});light(h.x,1.6,h.z,"radiant",26,.4,6);let tk=0;
 prop({dur:T0+.1,drop(){give("bj rice",b);give("bj heap",m);give("bj sticks",s)},update(dt,o){if(!h.alive)return false;const k=Math.min(1,o.t/T0),q=Math.min(1,o.t*12)*(o.t>T0?Math.max(.01,1-(o.t-T0)/.1):1),x=h.x+sin(h.face)*.78,z=h.z+cos(h.face)*.78,j=sin(o.t*42);b.scale.setScalar(1.15*q);b.position.set(x,1.02+.1*k,z);b.rotation.set(-.35-.3*k,h.face,0);m.scale.set(1.12*q,1.12*q*Math.max(.05,1-k),1.12*q);m.position.set(x,1.5+.1*k-.22*k,z);m.rotation.set(-.2,h.face,0);s.scale.setScalar(1.1*q);s.position.set(x-sin(h.face)*.15,1.62+j*.12,z-cos(h.face)*.15);s.rotation.set(0,h.face,.3);
  if((tk-=dt)<=0){tk=.06;fx("burst",x,1.7,z,{school:"radiant",n:4,speed:3.4,size:.12,up:3.5})}}});
 C.after(T0-.06,()=>{if(!h.alive)return;C.heal(h,h,BJ.heal,{ability:ab});sfx("belly",{pitch:.7});if(rig&&rig.jig)rig.jig.v=-1.2;fx("ring",h.x,h.z,2.4,{school:"verdant",dur:.35,fill:true});fx("burst",h.x,1.1,h.z,{school:"radiant",n:16,speed:4.5,size:.18,up:3})});
 let fat=1,puff=.6;prop({dur:99,drop(){if(rig&&rig.jig)rig.jig.fat=1},update(dt,o){if(!h.alive)return false;const on=o.t<T0||C.has(h,"bj_full");if(rig&&rig.jig)rig.jig.fat=fat=NB.damp(fat,on?1+.42*Math.min(1,o.t/T0):1,on?9:6,dt);if(!on&&fat<1.02)return false;if(on&&(puff-=dt)<=0){puff=.5;fx("burst",h.x,h.y+1.9,h.z,{school:"radiant",n:2,speed:.5,size:.16,up:1.6})}}});
 if(NB.rank("pi11"))C.after(T0,()=>{if(h.alive)W.waRage(h)});if(NB.rank("pi12"))C.after(T0,()=>{if(h.alive){C.status(h,"bj_pot",{src:h,dur:BJ.potT});openPot(h)}});
 if(NB.rank("be5"))bowls(h);if(NB.rank("be6"))giant(h)}
/* two more bowls go round him, each takes one blow */
function bowls(h){h.vars.bowls=2;const l=[0,1].map(()=>solid("bj rice",RICE));prop({dur:BJ.full,drop(){for(const m of l)give("bj rice",m);h.vars.bowls=0},update(dt,o){const n=h.vars.bowls;if(!h.alive||!n)return false;l.forEach((m,i)=>{m.visible=i<n;const a=o.t*2.6+i*TAU/3;m.position.set(h.x+sin(a)*1.35,h.y+1+.12*sin(o.t*5+i),h.z+cos(a)*1.35);m.rotation.set(.15,a,.15);m.scale.setScalar(.72*Math.min(1,o.t*6))})}})}
/* too big for the road: every step is an argument */
function giant(h){let k=0,walk=0,x=h.x,z=h.z;const r=h.model.root,ab=h.abs[7];sfx("growl",{pitch:.5});prop({dur:BJ.full+.5,drop(){r.scale.setScalar(1)},update(dt,o){if(!h.alive||h.model.root!==r)return false;const on=!!C.has(h,"bj_full");k=clamp(k+(on?dt*4:-dt*4),0,1);if(!on&&k<=0)return false;r.scale.setScalar(1+.55*k+(k<1&&on?.2*sin(k*PI):0));walk+=Math.hypot(h.x-x,h.z-z);x=h.x;z=h.z;
  if(on&&walk>1.9){walk=0;const q=3.3*area(h);sfx("stamp",{pitch:.7});thump(x,z,"steel",1.5,14);fx("ring",x,z,q,{school:"steel",dur:.35});shake(.16);hit(h,C.circle("hero",x,z,q),BJ.step,ab,{kind:"second",stop:0,shake:0,sfx:null,each:e=>C.status(e,"bj_shook",{src:h})})}}})}

/* ---------------- C: Who Is the Big One Here ---------------- */
/* one hand on the size of a foe: small with fright, squeezed into dough, and exactly as before afterwards */
function shrink(e){if(e.bjS||!e.model||!e.model.root)return;const r=e.model.root,s=r.scale.x,big=e.boss?.86:.64;let k=0,j=0;e.bjS=true;
 prop({dur:60,drop(){e.bjS=false;r.scale.setScalar(s)},update(dt,o){if(e.gone)return false;const flat=(e.flatT||0)>NB.time,on=e.alive&&C.has(e,"bj_small"),dg=e.alive&&C.has(e,"bj_dough");if(!on&&!dg&&k<=0&&j<=0&&!flat)return false;k=clamp(k+(on?dt*5:-dt*4),0,1);j=clamp(j+(dg?dt*10:-dt*9),0,1);if(flat)return;const q=lerp(1,big,k)+(on&&k<1?.22*sin(k*PI*3)*(1-k):0);r.scale.setScalar(s*q*lerp(1,e.bjFam?.4:.68,j))}})}
function bellow(h,ab){
 const inn=NB.rank("ra12"),R0=BJ.roar*area(h)*(inn?1.3:1),r=h.model.root,l=C.circle("hero",h.x,h.z,R0);if(inn)inhale(h,l,R0);sfx("foeWeak",{pitch:.84});sfx("bossRoar",{pitch:1.05,vol:.8});sfx("growl",{pitch:.6,vol:.7});shake(.4);light(h.x,2,h.z,"spirit",50,.4,12);
 for(let i=0;i<4;i++)C.after(i*.06,()=>{fx("ring",h.x,h.z,R0*(.4+.2*i),{school:i%2?"gale":"spirit",dur:.42,fill:i===0});fx("slash",h.x,h.z,h.face+(i%2?.5:-.5),{school:"gale",len:1.6+i*.7,arc:1.3,y:1.5,dir:i%2?1:-1})});
 if(!C.has(h,"bj_full")||!NB.rank("be6"))prop({dur:.62,drop(){r.scale.setScalar(1)},update(dt,o){const k=o.t/.62;r.scale.setScalar(1+.6*Math.min(1,k*5)*(k<.6?1:1-(k-.6)/.4))}});
 for(const e of l){C.status(e,"bj_small",{src:h,dur:BJ.small});shrink(e);if(!inn&&!e.boss&&!e.fixed){const a=NB.ang(h,e);e.kx+=sin(a)*7;e.kz+=cos(a)*7}fx("burst",e.x,1.3,e.z,{school:"spirit",n:9,speed:3,size:.18,up:-1})}if(l.length)C.after(.16,()=>sfx("snap",{pitch:1.7,vol:.7}))}

/* ---------------- the Big Rake ---------------- */
/* o:{S size,w seconds until it lands,drag,near,dmg:[teeth,heap],stun,ab}. He holds it by the end; the teeth come home and bring everybody */
function bigRake(h,o){
 const r=solid("bj great",GREAT),S=o.S,L=1.95*S,low=-Math.asin(Math.min(.8,.8/L)),met=[],ab=o.ab;let a=h.face,s=0,c=0,go=false,end=false,tk=0,sure=false;waHide(h,o.w+o.drag+.3);sfx("swingHeavy",{pitch:.6});
 prop({dur:o.w+o.drag+.32,drop(){give("bj great",r);h.vars.hide=0},update(dt,q){
  if(!h.alive)return false;
  if(q.t<o.w){const k=q.t/o.w;waHold(r,h.x,1.1,h.z,h.face,k<.55?lerp(1.2,2.25,k/.55):lerp(2.25,low,Math.pow((k-.55)/.45,2.2)),S*Math.min(1,.4+k*1.2));return}
  if(!go){go=true;a=h.face;s=sin(a);c=cos(a);sure=isTrue(h,ab);const x=h.x+s*L,z=h.z+c*L;sfx("slam",{pitch:.6,vol:1.1});sfx("rake",{pitch:.55});shake(.35+S*.03);NB.hitstop(.04);for(let i=-2;i<=2;i++){const u=i*.3*S;fx("explode",x+c*u,z-s*u,.36*S,{school:"steel",dur:.4});fx("burst",x+c*u,.3,z-s*u,{school:"steel",n:9,speed:6,size:.3,up:7})}
   /* the long one leaves nobody out: whoever stands beside or behind him slides in front of the teeth */
   if(o.all)for(const e of C.circle("hero",h.x,h.z,9.5)){const dx=e.x-h.x,dz=e.z-h.z,al=dx*s+dz*c,lat=dx*c-dz*s;if(al<1.5||Math.abs(lat)>.7*S){const p=spot(h.x+s*4+c*clamp(lat,-3,3),h.z+c*4-s*clamp(lat,-3,3),e.r);if(!C.pull(e,p.x,p.z,.2)&&!met.includes(e)){met.push(e);hit(h,[e],o.dmg[0],ab,{kind:"second",heavy:true,sure,stop:0,shake:.1,sfx:"rake"})}}}}
  const k=Math.min(1,(q.t-o.w)/o.drag),d=lerp(L,o.near,k*k*(1.6-.6*k)),out=q.t-o.w-o.drag,f=out>.1?Math.max(.02,1-(out-.1)/.2):1;waHold(r,h.x-s*(L-d),1.1,h.z-c*(L-d),a,low+(out>0?Math.min(.12,out):0),S*f);if(f<1){r.position.set(h.x+s*o.near,.6,h.z+c*o.near)}
  if(k<1&&(tk-=dt)<=0){tk=.04;for(let i=-2;i<=2;i++){const u=i*.32*S;fx("ground",h.x+s*d+c*u,h.z+c*d-s*u,.16*S,{school:"steel",dur:4})}const u=NB.rand(-.6,.6)*S;fx("burst",h.x+s*d+c*u,.3,h.z+c*d-s*u,{school:"steel",n:8,speed:4,size:.28,up:5});shake(.08)}
  if(!end)for(const e of C.foesOf("hero")){const dx=e.x-h.x,dz=e.z-h.z;let al=dx*s+dz*c,lat=dx*c-dz*s;if(Math.abs(lat)>.72*S+e.r||al<.2||al>L+1.6||al<d-.55)continue;
    if(!met.includes(e)){met.push(e);hit(h,[e],o.dmg[0],ab,{kind:met.length>1?"second":undefined,heavy:true,sure,stop:met.length>1?0:.04,shake:.2,sfx:["rake","hitHeavy"]})}
    if(e.boss||e.fixed||!e.alive)continue;al=Math.min(al,Math.max(o.near-.3,d-.5));lat*=Math.exp(-3*dt);e.x=h.x+s*al+c*lat;e.z=h.z+c*al-s*lat;e.kx=e.kz=0;if(!C.stunned(e))C.status(e,"stun",{dur:.5,src:h})}
  if(k>=1&&!end){end=true;const x=h.x+s*o.near,z=h.z+c*o.near,l=join(met,C.circle("hero",x,z,2.4+S*.12));fx("explode",x,z,2+S*.25,{school:"steel",dur:.5});thump(x,z,"steel",1.6+S*.16,40);shake(.3+S*.05);sfx("slam",{pitch:.85});if(l.length)hit(h,l,o.dmg[1],ab,{kind:"second",heavy:true,sure,stop:.06+S*.006,shake:.35+S*.04,sfx:"hitHeavy",each:e=>{C.status(e,"bleed",{stacks:3,src:h});C.status(e,"stun",{dur:o.stun||.7,src:h});if(l.length>1&&!e.boss)crash(h,e,ab)}});C.gain(4*l.length)}}})}
/* the furrow opens and runs on, tooth by tooth */
function fissure(h,q,ab){const k=waReach(h),s=q.dx,c=q.dz,x0=h.x+s*5.6,z0=h.z+c*5.6,met=[];for(let i=0;i<7;i++)C.after(.05+i*.05,()=>{const x=x0+s*i*1.35*k,z=z0+c*i*1.35*k;if(!NB.room||Math.abs(x)>NB.room.w/2+.5||Math.abs(z)>NB.room.d/2+.5)return;const m=solid("bj teeth",TEETH),t=NB.rand(-.12,.12);sfx("rake",{pitch:.7+i*.06,vol:.6});fx("ground",x,z,1.3,{school:"steel",dur:5});fx("burst",x,.3,z,{school:"steel",n:9,speed:4,size:.28,up:7});shake(.12);
  prop({dur:.95,drop(){give("bj teeth",m)},update(dt,o){const u=o.t<.1?o.t/.1:o.t>.7?Math.max(.01,1-(o.t-.7)/.25):1+.12*Math.exp(-(o.t-.1)*9)*cos((o.t-.1)*40);m.position.set(x,-.1,z);m.rotation.set(0,Math.atan2(s,c)+t,0);m.scale.set(k,k*u*(1+.05*i),k)}});
  const l=C.circle("hero",x,z,1.75*k).filter(e=>!met.includes(e));met.push(...l);if(l.length)hit(h,l,BJ.crack,ab,{kind:"second",heavy:true,stop:.02,shake:.15,sfx:"hitHeavy",each:e=>C.lift(e,1.5,.55)})})}

/* ---------------- the Bottomless Pit ---------------- */
function whirl(h,ab){
 const sec=BJ.spinT/hasteOf(h),r=solid("rake",RAKE),id=h.formId,R0=3.5*waReach(h),got=[];let n=0,tk=0;waHide(h,sec+.05);h.model.play("spin",{dur:.36,loop:true});sfx("swingHeavy",{pitch:.8});sfx("growl",{pitch:1.1,vol:.6});
 prop({dur:sec+.12,drop(){give("rake",r);h.vars.hide=0;if(h.alive&&!h.cast&&!h.form&&h.model)h.model.play("idle")},update(dt,o){if(!h.alive||h.dashT>0||h.formId!==id&&o.t<sec-.06)return false;const b=h.face+o.t*TAU/.36*(1+.25*o.t/sec),out=o.t>sec?1-(o.t-sec)/.12:1,S=R0/2.05*Math.min(1,o.t*9)*Math.max(.05,out);waHold(r,h.x,1.05,h.z,b,-.05,S+.01);
  if((tk-=dt)<=0&&o.t<sec){tk=.09;fx("slash",h.x,h.z,b-.9,{school:n%2?"steel":"ember",len:R0,arc:1.9,y:.9,dir:1})}
  if(o.t<sec&&o.t>=n*sec/BJ.spins){const l=C.circle("hero",h.x,h.z,R0);sfx("swing",{pitch:.75+n*.05,vol:.8});C.gain(Math.min(6,l.length*2));if(l.length)hit(h,l,BJ.spin,ab,{kind:n?"second":undefined,stop:n===7?.04:0,shake:.08,sfx:"rake",heavy:n===7,knock:n===7?12:0,each:e=>{if(!got.includes(e)){got.push(e);C.status(e,"wa_lunch",{src:h})}C.status(e,"bleed",{stacks:1,src:h})}});n++}}})}
function mouthfuls(h,q,ab){const k=waReach(h),L=3.1*k;for(let i=0;i<5;i++)C.after(i*.085,()=>{if(!h.alive||h.dashT>0)return;const l=C.cone("hero",h.x,h.z,h.face,1.9,L),t=q.target&&l.includes(q.target)?q.target:l[i%Math.max(1,l.length)],a=h.face+(i%2?.35:-.35)*(i?1:0),x=t?t.x:h.x+sin(a)*1.9,z=t?t.z:h.z+cos(a)*1.9,up=ghost("bj jaw",JAW,{opacity:.85,rim:.8,rimColor:0xffd9e4}),dn=ghost("bj jaw",JAW,{opacity:.85,rim:.8,rimColor:0xffd9e4});
  prop({dur:.24,drop(){give("bj jaw",up);give("bj jaw",dn)},update(dt,o){const u=Math.min(1,o.t/.075),g=1.15*(1-u*u)+.02,f=o.t>.15?Math.max(.01,1-(o.t-.15)/.09):1,S=1.45*f,b=a+.5*(i%2?1:-1),gx=sin(b)*g,gz=cos(b)*g;up.position.set(x+gx*-1,1.25,z-gz);dn.position.set(x+gx,1.25,z+gz);up.rotation.set(0,b,0);dn.rotation.set(0,b+PI,0);up.scale.setScalar(S);dn.scale.setScalar(S)}});
  sfx("munch",{pitch:1.25-i*.07});sfx("snap",{pitch:1.1,vol:.45});if(hit(h,l,BJ.bite,ab,{kind:i?"second":undefined,stop:i===4?.05:.012,shake:i===4?.2:.07,heavy:i===4,sfx:"hitSteel",each:e=>{if(i===4)C.status(e,"bleed",{stacks:2,src:h})}}))C.heal(h,h,BJ.sip,{ability:ab,quiet:i<4});if(!i)waFeed(l.length,9)})}

/* ---------------- the Wall of Belly ---------------- */
function hug(h,aim,ab){
 const e=W.waPrey(h,aim.target);if(!e||W.waWeak(e))return W.leftovers(h,aim,ab);
 const a=NB.ang(h,e),go=Math.max(0,NB.dist(h,e)-e.r-.8),sec=.13+go*.014,sure=isTrue(h,ab);h.face=a;sfx("leap",{pitch:.75});fx("trail",h,{school:"steel",dur:sec});
 travel(h,h.x+sin(a)*go,h.z+cos(a)*go,sec,{hop:.8,done(){if(!e.alive||e.gone)return;h.lock=.12;sfx("belly",{pitch:.6});fx("ring",h.x,h.z,2,{school:"steel",dur:.3});shake(.22);C.status(h,"bj_shield",{src:h,dur:BJ.hug});h.model.play("hug",{dur:.45});fx("aura",h,{school:"steel",dur:BJ.hug,r:1.25});
  if(e.boss||e.fixed){hit(h,[e],BJ.toss+BJ.land,ab,{sure,heavy:true,stop:.08,shake:.4,sfx:"hitHeavy"});C.control(e,"bj_dough",2,{src:h});return}
  const st=C.control(e,"stun",BJ.hug,{src:h}),hold=st?st.t:.5;let t=hold,q=0,thrownIt=false;
  prop({dur:hold+.5,update(dt,o){if(!h.alive||!e.alive||e.gone){e.y=0;return false}t-=dt;if(t<=0&&!thrownIt){thrownIt=true;toss(h,e,ab,sure);return false}
    const d=h.r+e.r*.55+.15,j=1+.05*sin(o.t*30);e.x=h.x+sin(h.face)*d*j;e.z=h.z+cos(h.face)*d*j;e.y=.28+.05*sin(o.t*17);e.face=h.face+sin(o.t*13)*.25;e.kx=e.kz=0;if(!C.stunned(e))C.status(e,"stun",{dur:t+.1,src:h});if((q-=dt)<=0){q=.5;sfx("belly",{pitch:1.3,vol:.35});fx("burst",e.x,1.3,e.z,{school:"steel",n:5,speed:2.5,size:.13,up:2})}}})}})}
function toss(h,e,ab,sure){let t=null,m=99;for(const f of C.foesOf("hero"))if(f!==e){const d=NB.dist(f,h),v=Math.abs(NB.wrap(NB.ang(h,f)-h.face))*2.5+d;if(d<9&&d>1&&v<m){m=v;t=f}}const a=t?NB.ang(h,t):h.face,x=t?t.x:h.x+sin(a)*6,z=t?t.z:h.z+cos(a)*6;h.face=a;h.model.play("throw",{dur:.42});sfx("swingHeavy",{pitch:.9});waHide(h,.2);
 waToss(h,e,x,z,.36,ab,p=>{const r=2.5*area(h);fx("explode",p.x,p.z,r,{school:"steel",dur:.4});thump(p.x,p.z,"steel",1.7,34);sfx("slam",{pitch:.85});hit(h,[e],BJ.toss,ab,{sure,heavy:true,stop:.07,shake:.4,sfx:"hitHeavy"});const o=C.circle("hero",p.x,p.z,r).filter(f=>f!==e);if(o.length)hit(h,o,BJ.land,ab,{kind:"second",heavy:true,knock:12,from:p,stop:.02,shake:.2,sfx:"hitHeavy",each:f=>thrown(h,f,ab)});if(e.alive)waFlat(e,.7)})}
/* he pulls in head and legs and goes */
function roll(h){const m=solid("bj ball",BALL),r=h.model.root;let x=h.x,z=h.z,w=0;r.visible=false;sfx("belly",{pitch:.8});prop({dur:.34,drop(){give("bj ball",m);r.visible=true},update(dt,o){if(!h.alive||o.t>.08&&h.dashT<=0&&h.lock>0)return false;const d=Math.hypot(h.x-x,h.z-z);x=h.x;z=h.z;w+=Math.max(d/.8,dt*8);const out=h.dashT<=0?Math.max(.4,1-(o.t-.2)*3):1;m.position.set(x,.82*1.15+.1*Math.abs(sin(w)),z);m.rotation.set(w,h.dashA??h.face,0);m.scale.set(1.15*out,1.15*(2-out)*.98,1.15*out);r.visible=false;if(NB.chance(.6))fx("burst",x,.2,z,{school:"steel",n:3,speed:3,size:.22,up:2.5})}})}
function belch(h,sum){const R0=6.5*area(h),n=Math.max(BJ.belch,Math.min(1800,sum*3)),k=clamp(n/900,.7,1.6),ab=h.abs[4],x=h.x,z=h.z;sfx("belly",{pitch:.45,vol:1.2});sfx("growl",{pitch:.45,vol:1.2});sfx("gust",{pitch:.7});h.model.play("bellow",{dur:.6});shake(.5*k);light(x,1.6,z,"gale",60,.4,12);
 for(let i=0;i<4;i++)C.after(i*.045,()=>fx("ring",x,z,R0*(.4+.2*i),{school:i%2?"verdant":"gale",dur:.4,fill:i===3}));
 for(let i=0;i<10;i++){const m=ghost("wa puff",WAPUFF,{opacity:.86,rim:.5}),b=i*TAU/10,e=R0*(i%2?.62:.92);prop({dur:.62,drop(){give("wa puff",m)},update(dt,o){const j=1-Math.pow(1-Math.min(1,o.t/.38),2.2),q=(.5+1.5*j)*k*(o.t>.38?Math.max(.01,1-(o.t-.38)/.24):1);m.position.set(x+sin(b)*(.8+e*j),1.1,z+cos(b)*(.8+e*j));m.rotation.set(0,b+o.t*3,0);m.scale.setScalar(q)}})}
 hit(h,C.circle("hero",x,z,R0),n,ab,{kind:"second",school:"gale",heavy:true,knock:26,from:h,stop:.09,shake:.5,sfx:"hitHeavy",each:e=>{C.status(e,"stun",{dur:1,src:h});thrown(h,e,ab)}})}

/* ---------------- rows 4 to 8: more rakes, more teeth, more belly ---------------- */
/* a rake left lying in the grass. Everybody knows what happens next */
const lying=[];
function layRake(h,x,z,a,b){
 const q=spot(x,z,.3),m=solid("rake",RAKE),S=1.25;while(lying.length>=BJ.trapN)lying.shift().end=true;const me={end:false};lying.push(me);let hitT=-1,who=null;sfx("rake",{pitch:1.5,vol:.35});
 prop({dur:BJ.trapT+1,drop(){give("rake",m);const i=lying.indexOf(me);if(i>=0)lying.splice(i,1)},update(dt,o){
  if(hitT<0){if(o.t>BJ.trapT||me.end)hitT=9;const k=Math.min(1,o.t/.22);m.scale.setScalar(S*(o.t<.2?.6+2*o.t:1));m.position.set(q.x,.12+1.2*(1-k)*(1-k)+.12*Math.abs(sin(k*PI*2))*(1-k),q.z);m.rotation.set(PI/2+(1-k)*1.4,a,0);
   if(o.t>.45&&hitT<0){who=C.circle("hero",q.x,q.z,.55*S).find(e=>!e.flying&&(e.y||0)<.6&&!e.air);if(who){hitT=0;me.end=true}}return}
  if(hitT>=9){hitT+=dt*4;const f=Math.max(.01,1-(hitT-9));m.scale.setScalar(S*f);return f>.02}
  const was=hitT;hitT+=dt;const u=Math.min(1,hitT/.09);m.position.set(q.x,.12,q.z);m.rotation.set(PI/2*(1-u*u)+(u>=1?.5*Math.exp(-(hitT-.09)*9)*Math.abs(sin((hitT-.09)*22)):0),a,0);if(hitT>.5)m.scale.setScalar(S*Math.max(.01,1-(hitT-.5)/.2));
  if(was<.09&&hitT>=.09&&who.alive){sfx("woodfish",{pitch:.7,vol:1.1});sfx("hitHeavy",{pitch:1.25,vol:.7});fx("burst",who.x,(who.h||1.8)*.85,who.z,{school:"radiant",n:14,speed:6,size:.18,up:3});fx("ring",who.x,who.z,1.3,{school:"steel",dur:.25});R().hit(b,who,BJ.trap,"steel",{knock:5,from:q});if(who.alive)C.control(who,"stun",1.2,{src:h})}
  return hitT<.7}})}
/* whoever is small can be kicked like a ball, and balls are for skittles */
function skittle(h,e,a,b){
 const met=[e],s=sin(a),c=cos(a),ab=h.abs[8];let v=24,tk=0;C.status(e,"stun",{dur:.7,src:h});sfx("belly",{pitch:1.7,vol:.6});
 prop({dur:.6,drop(){if(!e.gone)e.y=0},update(dt,o){if(!e.alive||e.gone)return false;const px=e.x+s*v*dt,pz=e.z+c*v*dt;e.kx=e.kz=0;e.x=px;e.z=pz;C.collide(e);e.y=.5*Math.abs(sin(o.t*15));e.face+=dt*22;v*=Math.exp(-1.6*dt);
  if((tk-=dt)<=0){tk=.05;fx("burst",e.x,.4,e.z,{school:"spirit",n:3,speed:2,size:.16,up:2})}
  for(const f of C.circle("hero",e.x,e.z,.75+e.r))if(!met.includes(f)){met.push(f);sfx("woodfish",{pitch:1.1+met.length*.12,vol:.9});fx("burst",f.x,1.1,f.z,{school:"steel",n:10,speed:6,size:.17,up:3});R().hit(b,f,BJ.skittle,"steel",{knock:13,from:e});if(f.alive)C.status(f,"stun",{dur:.5,src:h})}
  if(Math.hypot(e.x-px,e.z-pz)>.08){crash(h,e,ab);return false}}})}
/* a very deep breath: the picture runs the other way round */
function inhale(h,l,R0){sfx("gust",{pitch:.6});for(let i=0;i<9;i++){const m=ghost("wa puff",WAPUFF,{opacity:.86,rim:.5}),b=i*TAU/9;prop({dur:.34,drop(){give("wa puff",m)},update(dt,o){const j=Math.pow(o.t/.34,1.6),r=lerp(R0*.95,.6,j);m.position.set(h.x+sin(b+j)*r,1.2,h.z+cos(b+j)*r);m.rotation.set(0,b+o.t*5,0);m.scale.setScalar(1.1*(1-j*.8))}})}
 for(const e of l){if(e.boss||e.fixed)continue;const a=NB.ang(h,e),p=spot(h.x+sin(a)*(1.5+e.r),h.z+cos(a)*(1.5+e.r),e.r);C.pull(e,p.x,p.z,.28);C.after(.3,()=>{if(e.alive)C.control(e,"stun",1.2,{src:h})})}}
/* one bite in passing */
function snack(h,e,b){const up=ghost("bj jaw",JAW,{opacity:.85,rim:.8,rimColor:0xffd9e4}),dn=ghost("bj jaw",JAW,{opacity:.85,rim:.8,rimColor:0xffd9e4}),a=h.dashA??h.face;prop({dur:.24,drop(){give("bj jaw",up);give("bj jaw",dn)},update(dt,o){const u=Math.min(1,o.t/.07),g=1.2*(1-u*u)+.02,S=1.5*(o.t>.15?Math.max(.01,1-(o.t-.15)/.09):1),gx=sin(a)*g,gz=cos(a)*g;up.position.set(e.x-gx,1.2,e.z-gz);dn.position.set(e.x+gx,1.2,e.z+gz);up.rotation.set(0,a,0);dn.rotation.set(0,a+PI,0);up.scale.setScalar(S);dn.scale.setScalar(S)}});
 sfx("munch",{pitch:1.3});sfx("snap",{pitch:1.2,vol:.5});R().hit(b,e,BJ.snack,"ember");C.heal(h,h,BJ.snackHp);h.dashCd=0;if(h.dashN<h.mods.dashes)h.dashN++;fx("ring",h.x,h.z,1.5,{school:"ember",dur:.22})}
/* the pot goes along on his back */
function openPot(h){const m=solid("wa pot",K.WAPOT);let k=0,tk=0;prop({dur:BJ.potT+.6,drop(){give("wa pot",m)},update(dt,o){if(!h.alive)return false;const on=C.has(h,"bj_pot");k=clamp(k+(on?dt*6:-dt*5),0,1);if(!on&&k<=0)return false;const s=sin(h.face),c=cos(h.face);m.scale.setScalar(.62*k+.01);m.position.set(h.x-s*.75,h.y+1.05+.05*sin(o.t*9),h.z-c*.75);m.rotation.set(-.25,h.face,.08*sin(o.t*11));if((tk-=dt)<=0){tk=.28;fx("burst",m.position.x,h.y+1.7,m.position.z,{school:"radiant",n:2,speed:.5,size:.14,up:2})}}})}
/* the wounds are the sauce */
function drainWounds(h,e,n,b,v){C.cleanse(e,"bleed");R().hit(b,e,v.a*n,"ember",{knock:4});fx("beam",e.x,1.1,e.z,h.x,1.3,h.z,{school:"ember",w:.1+.05*n,dur:.3});fx("ring",e.x,e.z,.8+.16*n,{school:"ember",dur:.25});for(let i=0;i<n;i++)C.after(i*.03,()=>fx("burst",e.x,1+i*.2,e.z,{school:"ember",n:4,speed:4+i,size:.16,up:3}))}
/* dough is best when somebody sits on it */
function sitOn(h,l,ab){
 if(!h.alive||h.dashT>0||h.vars.go)return;const w=l.filter(e=>e.alive&&(e.boss||C.has(e,"bj_dough")));if(!w.length)return;const near=e=>w.reduce((a,f)=>a+(NB.dist(e,f)<3.2?1:0),0),t=w.sort((a,b)=>near(b)-near(a)||NB.dist(h,a)-NB.dist(h,b))[0];h.face=NB.ang(h,t);h.model.play("heavy3",{dur:.6,hit:.34});sfx("belly",{pitch:.8});waHide(h,.5);
 travel(h,t.x,t.z,.34,{hop:3,done(){const r=3.2*area(h);h.lock=.16;sfx("bossSlam",{pitch:1.2,vol:.7});sfx("belly",{pitch:.5});flour(h.x,h.z,26);fx("explode",h.x,h.z,r,{school:"gale",dur:.45});thump(h.x,h.z,"steel",r*.6,40);const q=C.circle("hero",h.x,h.z,r);if(q.length)hit(h,q,BJ.flat,ab,{kind:"second",heavy:true,knock:0,stop:.07,shake:.2,sfx:"hitHeavy",each:e=>{const s=C.has(e,"bj_dough");if(s)s.t=Math.min(s.t+1,BJ.dough+1)}})}})}
/* one for me too: he sits in the middle of his own dumpling and lets them knock */
function ownDough(h,ab){
 if(!h.alive)return;const m=solid("bj dough",DOUGH);h.vars.ownN=0;C.status(h,"bj_own",{src:h,dur:BJ.own});flour(h.x,h.z);let hitT=0,n=0;const id=h.formId;
 prop({dur:4,drop(){give("bj dough",m);C.cleanse(h,"bj_own")},update(dt,o){const on=h.alive&&C.has(h,"bj_own")&&!(o.t>.35&&(h.formId!==id||h.dashT>0));if(h.vars.ownN>n){n=h.vars.ownN;hitT=.2;sfx("belly",{pitch:1.2+n*.08,vol:.8})}hitT=Math.max(0,hitT-dt);const u=Math.min(1,o.t*8),b=1+hitT*1.4,w=.1+n*.04;
  m.position.set(h.x,h.y+Math.abs(sin(o.t*10))*w,h.z);m.rotation.set(sin(o.t*13)*w*.5,h.face,sin(o.t*17)*w);m.scale.set(1.12*u*b+.08*n,.72*u/b+.05*n,1.12*u*b+.08*n);
  if(on)return;if(!h.alive)return false;const r=(3.4+.25*n)*area(h),d=BJ.ownHit[0]+BJ.ownHit[1]*n;flour(h.x,h.z,28);sfx("gust",{pitch:1.1});sfx("slam",{pitch:1.1,vol:.8});fx("explode",h.x,h.z,r,{school:"gale",dur:.45});thump(h.x,h.z,"steel",r*.5,34);const l=C.circle("hero",h.x,h.z,r);if(l.length)hit(h,l,d,ab,{kind:"second",school:"gale",heavy:true,knock:16,from:h,stop:.05,shake:.2,sfx:"hitHeavy",each:e=>thrown(h,e,ab)});return false}})}
/* no coat was ever cut for this belly */
const BUTTON=()=>[[cyl(.2,.2,.07,12),GOLD,{glow:.5}],[tor(.2,.03,5,14),"#fff0c0",{r:[PI/2,0,0],glow:.4}],...[-1,1].map(q=>[sph(.035,5,4),"#5a3a1c",{p:[q*.06,.04,0]}])];
function buttons(h,b){const x=h.x,z=h.z,r=4.4*area(h);sfx("pop",{pitch:.7});sfx("glassBreak",{pitch:.8,vol:.6});sfx("belly",{pitch:.7});fx("ring",x,z,r,{school:"radiant",dur:.35});light(x,1.4,z,"radiant",30,.25,8);
 for(let i=0;i<9;i++){const m=solid("bj button",BUTTON),a=i*TAU/9+NB.rand(-.15,.15);prop({dur:.42,drop(){give("bj button",m)},update(dt,o){const k=o.t/.42,d=.5+(r+.6)*(1-Math.pow(1-k,2));m.position.set(x+sin(a)*d,1.1+1.6*k*(1-k)*2-.7*k,z+cos(a)*d);m.rotation.set(o.t*26+i,a,o.t*19);m.scale.setScalar(1.25*(k>.8?(1-k)*5:1)+.01)}})}
 C.after(.1,()=>R().blast(b,x,z,4.4,BJ.button,"steel",{quiet:true,knock:12,on:e=>C.control(e,"stun",.7,{src:h})}))}

/* ---------------- the page ---------------- */
NB.builds.warrior={
 skills:[
  {id:"bj_dumpling",kind:"control",name:"Dumplings for Later",icon:{glyph:"bowl",school:"radiant"},school:"radiant",cd:14,range:6.5,lock:.42,wind:.17,move:.3,
   desc:`Wrap all foes in front of you in dough for ${BJ.dough} seconds.\nKings only stagger.`,anim(h){waHide(h,.42);return"dough"},use:dumplings},
  {id:"bj_bowl",kind:"self",name:"First Bowl of the Day",icon:{glyph:"pot",school:"radiant"},school:"radiant",cd:16,range:0,lock:.56,wind:0,move:.55,keepFace:true,
   desc:`Eat a very big bowl of rice and heal ${num(BJ.heal)}.\nFor ${BJ.full} seconds you take 35% less damage.`,anim:"eat",use(h,aim,ab){meal(h,ab)}},
  {id:"bj_big",kind:"weaken",name:"Who Is the Big One Here",icon:{glyph:"pig",school:"spirit"},school:"spirit",cd:14,range:7,lock:.55,wind:.2,move:.2,keepFace:true,
   desc:`Roar, and foes around you shrink for ${BJ.small} seconds.\nThey deal 30% less damage and take 15% more.`,anim(h){sfx("belly",{pitch:.8});waHide(h,.55);return"bellow"},use(h,aim,ab){bellow(h,ab)}}],
 paths:[
  {id:"rake",name:"The Big Rake",glyph:"rake",school:"steel",line:"Few blows, but each one moves the whole room."},
  {id:"pit",name:"The Bottomless Pit",glyph:"pot",school:"ember",line:"Fast, bleeding, and never quite full."},
  {id:"belly",name:"The Wall of Belly",glyph:"pig",school:"radiant",line:"Let them hit you. Somebody has to pay for it later."}],
 nodes:[
  {id:"ra1",path:0,row:1,name:"Heavier Teeth",icon:{glyph:"rake",school:"steel"},max:2,v:{a:[.17,.14]},desc:"Your heavy attacks deal {a%} more damage.",mods(m,v){m.slot[1]+=v.a}},
  {id:"ra2",path:0,row:1,name:"A Longer Handle",icon:{glyph:"staff",school:"steel"},max:1,v:{a:[.17,0]},desc:"Your attacks and skills reach {a%} further.",mods(m,v){m.area+=v.a}},
  {id:"ra3",path:0,row:2,slot:2,name:"Rake the Whole Garden",icon:{glyph:"rake",school:"rime"},max:1,desc:`Plough the Back Field now drags all foes in front to your feet.\nIt hits for ${num(BJ.comb[0])}, then for ${num(BJ.comb[1])}.`,
   change(ab){ab.name="Rake the Whole Garden";ab.icon={glyph:"rake",school:"rime"};ab.desc=`A giant rake drags all foes in front to your feet.\nIt hits for ${num(BJ.comb[0])}, then for ${num(BJ.comb[1])}, and they bleed.`;ab.wind=.26;ab.lock=.82;ab.move=0;ab.range=8;ab.school="steel";ab.anim=(h,a)=>{bigRake(h,{S:4.3*Math.sqrt(area(h)),w:a.wind/hasteOf(h),drag:.32,near:1.9,dmg:BJ.comb,ab:a});return"comb"};ab.use=()=>{}}},
  {id:"ra4",path:0,row:2,name:"Mind the Wall",icon:{glyph:"fist",school:"steel"},max:2,v:{a:[1,1]},desc:"Foes you throw into something take {a%} more damage from it.",on:{preDamage(e,v){if(e.kind==="crash"&&e.src===NB.hero)e.amount*=1+v.a}}},
  {id:"ra5",path:0,row:3,pick:"a",slot:6,name:"Straight from the Steamer",icon:{glyph:"smoke",school:"gale"},max:1,desc:`When a dumpling opens, its steam hits foes nearby for ${num(BJ.steam)}.`},
  {id:"ra6",path:0,row:3,pick:"a",slot:6,name:"Family Size",icon:{glyph:"bowl",school:"radiant"},max:1,v:{a:[BJ.share,0]},desc:"All foes go into one big dumpling.\nA hit on one of them also hurts the others for {a%}.",
   on:{damage(e,v,b){const g=e.tgt&&e.tgt.bjFam,r=R();if(!g||e.kind==="dot"||e.src!==NB.hero||e.tags&&e.tags.boon)return;g.hitT=.12;for(const f of g.list)if(f!==e.tgt&&f.alive&&C.has(f,"bj_dough"))r.echo(b,f,e.amount*v.a,"radiant")}}},
  {id:"ra9",path:0,row:4,name:"Stay Down, Please",icon:{glyph:"foot",school:"steel"},max:2,v:{a:[.17,.14]},desc:"Your heavy attacks deal {a%} more damage to stunned foes.",on:{preDamage(e,v){if(e.src===NB.hero&&e.ability&&e.ability.slot===1&&e.tgt.statuses&&(C.stunned(e.tgt)||e.tgt.boss&&C.has(e.tgt,"reel")))e.amount*=1+v.a}}},
  {id:"ra10",path:0,row:4,name:"Who Left This Here",icon:{glyph:"trap",school:"steel"},max:1,desc:`Heavy finishers leave a rake lying on the ground.\nThe foe who steps on it gets the handle in the face: ${num(BJ.trap)} damage and a stun.\nHeavy finisher: a heavy attack that ends a combo of 3 or more.`,
   on:{ability(e,v,b){const h=NB.hero;if(!e.a.form||!R().heavyEnd({ability:e.a}))return;const a=h.face,d=3.4*waReach(h);C.after(.12,()=>{if(h.alive)layRake(h,h.x+sin(a)*d,h.z+cos(a)*d,a,b)})}}},
  {id:"ra7",path:0,row:5,name:"The Furrow Runs On",icon:{glyph:"mountain",school:"steel"},max:1,desc:`After three heavy attacks, teeth of stone run on through the ground: ${num(BJ.crack)} damage.`,
   form:{HHH:old=>({desc:old.desc+` The furrow runs on for ${num(BJ.crack)}.`,use(h,q,ab,c){old.use.call(this,h,q,ab,c);fissure(h,q,ab)}})}},
  {id:"ra11",path:0,row:6,pick:"b",slot:8,need:"ra4",name:"Skittles",icon:{glyph:"spiral",school:"spirit"},max:1,desc:`Foes made small by your roar are light. Your heavy attacks send them rolling.\nEverybody they roll into takes ${num(BJ.skittle)} damage.`,
   change(ab){ab.desc+="\nHeavy attacks send small foes rolling into the others."},
   on:{damage(e,v,b){const t=e.tgt,r=R(),h=NB.hero;if(!r.direct(e)||r.slotOf(e)!==1||!t.alive||t.hp<=0||!C.has(t,"bj_small")||!r.readyOn(b,t,.9))return;if(t.boss||t.fixed){r.hit(b,t,BJ.skittle,"steel");return}const a=NB.ang(h,t);C.after(e.ability.form==="H"?.42:.05,()=>{if(t.alive&&!t.gone)skittle(h,t,a,b)})}}},
  {id:"ra12",path:0,row:6,pick:"b",slot:8,name:"A Very Deep Breath",icon:{glyph:"cloud",school:"gale"},max:1,desc:"Who Is the Big One Here now sucks all foes in to your feet.\nThey stand there stunned for 1.2 seconds.",
   change(ab){ab.name="A Very Deep Breath";ab.icon={glyph:"cloud",school:"gale"};ab.range=9;ab.desc=`Suck all foes in to your feet and stun them for 1.2 seconds.\nThey shrink, deal 30% less damage and take 15% more.`}},
  {id:"ra13",path:0,row:7,name:"All on One Heap",icon:{glyph:"mountain",school:"radiant"},max:3,v:{a:[.06,.03]},desc:"Your heavy attacks deal {a%} more damage for each other foe near the target, up to 4.\nRank 3: hitting 3 foes at once also fills 15 Appetite.",
   on:{preDamage(e,v){if(e.src!==NB.hero||!e.ability||e.ability.slot!==1||e.tags&&e.tags.boon)return;const t=e.tgt;let n=0;for(const f of NB.ents)if(f!==t&&f.alive&&f.team==="foe"&&!f.untargetable&&Math.hypot(f.x-t.x,f.z-t.z)<3.4&&++n>3)break;e.amount*=1+v.a*n},
    damage(e,v,b){const r=R();if(NB.rank("ra13")<3||!r.direct(e)||r.slotOf(e)!==1)return;if(!(NB.time-(b.t0??-9)<.3)){b.t0=NB.time;b.l=[];b.fed=false}if(!b.l.includes(e.tgt))b.l.push(e.tgt);if(b.l.length>2&&!b.fed){b.fed=true;C.gain(15);sfx("munch",{pitch:.85,vol:.6});fx("beam",e.tgt.x,1,e.tgt.z,NB.hero.x,1.2,NB.hero.z,{school:"radiant",w:.12,dur:.25})}}}},
  {id:"ra8",path:0,row:8,pick:"c",slot:5,name:"The Marshal's Own Rake",icon:{glyph:"crown",school:"steel"},max:1,desc:`Your ultimate becomes one rake as long as a street: ${num(BJ.hill[1])} damage.\nAll foes in front end up in one heap.`,
   change(ab){ab.name="The Marshal's Own Rake";ab.icon={glyph:"rake",school:"radiant"};ab.school="steel";ab.wind=.42;ab.lock=1.15;ab.desc=`A rake as long as a street heaps up all foes: ${num(BJ.hill[1])} damage.\nThen he starts to rage.`;
    ab.anim=(h,a)=>{sfx("ult");h.inv=Math.max(h.inv,1.4);fx("column",h.x,h.z,{school:"radiant",dur:.8,r:1.2});bigRake(h,{S:8*Math.sqrt(area(h)),w:a.wind/hasteOf(h),drag:.5,near:2.6,dmg:BJ.hill,stun:1.6,all:true,ab:a});return"comb"};ab.use=h=>{light(h.x,3,h.z,"radiant",90,.6,18);shake(.6);C.after(1.1,()=>{if(h.alive)W.waRage(h)})}}},
  {id:"ra14",path:0,row:8,pick:"c",need:"ra2",name:"It Is Still Growing",icon:{glyph:"staff",school:"radiant"},max:1,v:{a:[.06,0]},desc:`Every heavy hit makes your rake grow for 4 seconds, up to ${BJ.grow} times.\nEach step gives 4% more reach and {a%} more heavy damage.\nFully grown, every heavy attack also shakes the ground around you.`,
   on:{preDamage(e,v){const s=e.src===NB.hero&&e.ability&&e.ability.slot===1&&C.has(NB.hero,"bj_grown");if(s)e.amount*=1+v.a*s.stacks},
    damage(e,v,b){const r=R(),h=NB.hero;if(!r.direct(e)||r.slotOf(e)!==1||!r.ready(b,.25))return;const s=C.has(h,"bj_grown"),n=s?s.stacks:0;C.status(h,"bj_grown",{src:h});if(n<BJ.grow){sfx("staffGrow",{pitch:.8+n*.08,vol:.6});fx("ring",h.x,h.z,1.2+n*.2,{school:"radiant",dur:.25});if(n===BJ.grow-1){sfx("gong",{pitch:1.3,vol:.7});light(h.x,2,h.z,"radiant",36,.3,8)}}
     else if(r.ready(b,.5,"q")){sfx("stamp",{pitch:.6});thump(h.x,h.z,"steel",2.2,20);for(let i=0;i<6;i++){const a=i*TAU/6;fx("burst",h.x+sin(a)*3,.2,h.z+cos(a)*3,{school:"steel",n:6,speed:4,size:.26,up:6})}r.blast(b,h.x,h.z,5,BJ.quake,"steel",{ring:true,on:f=>C.status(f,"bj_shook",{src:h})})}}},
   tick(dt,v,b){const h=NB.hero,s=C.has(h,"bj_grown"),k=s?1+.04*s.stacks:1;if(Math.abs((h.vars.grown||1)-k)<.002)h.vars.grown=k;else h.vars.grown=NB.damp(h.vars.grown||1,k,10,dt);const w=h.model&&h.model.rig&&h.model.rig.B&&h.model.rig.B.W;if(w)w.scale.setScalar(1+(h.vars.grown-1)*2)}},

  {id:"pi1",path:1,row:1,name:"Eat Faster",icon:{glyph:"hourglass",school:"ember"},max:2,v:{a:[.08,.07]},desc:"You attack {a%} faster.",mods(m,v){m.haste+=v.a}},
  {id:"pi2",path:1,row:1,name:"Sharp Little Teeth",icon:{glyph:"drop",school:"ember"},max:1,desc:"Your light attacks make foes bleed.",on:{damage(e,v,b){const r=R();if(r.direct(e)&&r.slotOf(e)===0&&e.tgt.alive&&r.readyOn(b,e.tgt,.2)){C.status(e.tgt,"bleed",{stacks:1,src:NB.hero});fx("burst",e.tgt.x,1.1,e.tgt.z,{school:"steel",n:4,speed:3,size:.12,up:1})}}}},
  {id:"pi3",path:1,row:2,slot:3,name:"Who Took My Lunch",icon:{glyph:"spiral",school:"ember"},max:1,desc:`Hand Over the Lunch becomes a whirl of ${BJ.spins} hits, ${num(BJ.spin)} each.\nYou can walk while you spin.`,
   change(ab){ab.name="Who Took My Lunch";ab.icon={glyph:"spiral",school:"ember"};ab.desc=`Spin with the rake for ${BJ.spinT} seconds: ${BJ.spins} hits of ${num(BJ.spin)}. You can walk.\nFoes bleed and deal less damage.`;ab.wind=0;ab.lock=BJ.spinT;ab.move=1.05;ab.range=3.5;ab.keepFace=true;ab.anim="spin";ab.use=(h,aim,a)=>whirl(h,a)}},
  {id:"pi4",path:1,row:2,name:"Smells Like Dinner",icon:{glyph:"tear",school:"ember"},max:2,v:{a:[.1,.08]},desc:"You deal {a%} more damage to bleeding foes.",on:{preDamage(e,v){if(e.src===NB.hero&&e.kind!=="dot"&&e.tgt.statuses&&C.has(e.tgt,"bleed"))e.amount*=1+v.a}}},
  {id:"pi5",path:1,row:3,pick:"a",slot:4,name:"A Bigger Mouth",icon:{glyph:"mask",school:"ember"},max:1,desc:"No Leftovers finishes foes below 35% health instead of 25%.",change(ab){ab.desc=ab.desc.replace("25%","35%")}},
  {id:"pi6",path:1,row:3,pick:"a",slot:4,name:"Three Courses",icon:{glyph:"bowl",school:"ember"},max:1,desc:`No Leftovers leaps on to two more foes for ${num(WA.left*.6)} each.`,
   change(ab){const use=ab.use;ab.desc+=`\nThen he leaps on to two more foes.`;ab.use=function(h,aim,a){if(h.build.be3){use.call(this,h,aim,a);return}const eaten=[],next=n=>last=>{eaten.push(last);if(n<=0)return;C.after(.07,()=>{if(!h.alive||h.dashT>0||h.vars.go)return;let b=null,m=8;for(const e of C.foesOf("hero")){if(eaten.includes(e))continue;const d=NB.dist(h,e)-e.r-(W.waWeak(e)?4:0);if(d<m){m=d;b=e}}if(!b)return;h.model.play("leap",{dur:.42});W.leftovers(h,aim,a,{prey:b,mul:.6,done:next(n-1)})})};W.leftovers(h,aim,a,{done:next(2)})}}},
  {id:"pi9",path:1,row:4,name:"Gravy",icon:{glyph:"drop",school:"verdant"},max:2,v:{a:[.08,.06]},desc:"You heal for {a%} of the damage your foes take from bleeding.",on:{damage(e,v,b){if(e.kind!=="dot"||e.src!==NB.hero||e.school!=="steel")return;const h=NB.hero;b.sum=(b.sum||0)+e.dealt*v.a;if(b.sum>=2&&R().ready(b,.5)){C.heal(h,h,Math.min(8,b.sum));b.sum=0;fx("burst",h.x,1.4,h.z,{school:"verdant",n:3,speed:1,size:.14,up:3})}}}},
  {id:"pi10",path:1,row:4,need:"pi2",name:"A Snack on the Way",icon:{glyph:"foot",school:"ember"},max:1,desc:`Dash into a bleeding foe and you bite it: ${num(BJ.snack)} damage and ${num(BJ.snackHp)} health.\nYour dash is ready again at once. Each foe can be bitten every 4 seconds.`,
   tick(dt,v,b){const h=NB.hero;if(!(h.dashT>0))return;for(const e of C.circle("hero",h.x,h.z,1.35))if(C.has(e,"bleed")&&R().readyOn(b,e,4))snack(h,e,b)}},
  {id:"pi7",path:1,row:5,name:"Five Mouthfuls",icon:{glyph:"heart",school:"ember"},max:1,desc:`The fourth light attack becomes 5 quick bites of ${num(BJ.bite)}.\nEvery bite heals you for ${num(BJ.sip)}.`,
   form:{LLLL:()=>({name:"Five Mouthfuls",desc:`Five quick bites of ${num(BJ.bite)}. Each one heals you for ${num(BJ.sip)}.`,wind:.15,chain:.56,lock:.72,anim:"gobble",start(h){sfx("growl",{pitch:1.4,vol:.5});waHide(h,.62)},use:mouthfuls})}},
  {id:"pi11",path:1,row:6,pick:"b",slot:7,name:"That Was Only the Starter",icon:{glyph:"flame",school:"radiant"},max:1,desc:"First Bowl of the Day only makes you hungrier: you rage at once.",change(ab){ab.name="That Was Only the Starter";ab.icon={glyph:"flame",school:"radiant"};ab.desc+="\nThen you rage at once."}},
  {id:"pi12",path:1,row:6,pick:"b",slot:7,name:"The Pot Stays Open",icon:{glyph:"pot",school:"verdant"},max:1,desc:`For ${BJ.potT} seconds after First Bowl of the Day every light hit heals you for ${num(BJ.pot)}.\nHealing above full health becomes a shield.`,change(ab){ab.desc+=`\nAfter it, every light hit heals you for ${BJ.potT} seconds.`},
   on:{damage(e,v,b){const h=NB.hero,r=R();if(!r.direct(e)||r.slotOf(e)!==0||!C.has(h,"bj_pot")||!r.ready(b,.02))return;const real=C.heal(h,h,BJ.pot,{quiet:true})||0,rest=BJ.pot*h.mods.heal-real;if(rest>.05&&h.shield<BJ.potMax)C.shield(h,rest);fx("burst",h.x,1.5,h.z,{school:"verdant",n:3,speed:1.4,size:.15,up:3})}}},
  {id:"pi13",path:1,row:7,name:"Appetite Comes with Eating",icon:{glyph:"hourglass",school:"radiant"},max:3,v:{a:[.03,.01]},desc:"Every light attack that hits makes you {a%} faster for 3 seconds, up to 7 times.\nRank 3: at 7, light attacks also fill twice as much Appetite.",start(h,v){NB.statuses.bj_quick.mods.haste=1+v.a},
   on:{damage(e,v,b){const h=NB.hero,r=R();if(!r.direct(e)||r.slotOf(e)!==0||!r.ready(b,.12))return;const s=C.status(h,"bj_quick",{src:h});if(!s||s.stacks<7)return;if(!b.full||NB.time-b.full>3.2){fx("ring",h.x,h.z,2.2,{school:"ember",dur:.3});sfx("growl",{pitch:1.5,vol:.5})}b.full=NB.time;if(NB.rank("pi13")>2&&!raging(h))C.gain(5)}}},
  {id:"pi8",path:1,row:8,pick:"c",name:"Eating for Two",icon:{glyph:"flame",school:"ember"},max:1,v:{a:[1,0]},desc:"While you rage, a second rake repeats light attacks for {a%}.\nEvery kill makes the rage 1 second longer.",
   on:{damage(e,v,b){const h=NB.hero,r=R();if(!raging(h)||!r.direct(e)||r.slotOf(e)!==0)return;const t=e.tgt,n=e.amount*v.a;if(r.ready(b,.14))second(h);C.after(.1,()=>{if(t.alive){r.echo(b,t,n,"ember");fx("burst",t.x,1.2,t.z,{school:"ember",n:6,speed:5,size:.16,up:2})}})},
    death(e){const h=NB.hero;if(raging(h)&&e.ent.team==="foe"){h.vars.rage=Math.min(WA.rage,h.vars.rage+1);sfx("munch",{pitch:.9,vol:.6})}}}},
  {id:"pi14",path:1,row:8,pick:"c",need:"pi9",name:"The Best Part Is the Sauce",icon:{glyph:"bowl",school:"glass"},max:1,v:{a:[BJ.wound,0],b:[2,0]},desc:"Heavy attacks suck all bleeding out of a foe.\nEach wound deals {a#} damage and heals you for {b#}. A foe can have 5 wounds.",
   on:{damage(e,v,b){const r=R(),t=e.tgt,h=NB.hero;if(!r.direct(e)||r.slotOf(e)!==1||t.hp<=0||!r.readyOn(b,t,.4))return;const n=r.stacks(t,"bleed");if(!n)return;if(!(NB.time-(b.t0??-9)<.3)){b.t0=NB.time;b.n=0}b.n+=n;drainWounds(h,t,n,b,v);C.heal(h,h,v.b*n,{quiet:n<4});if(b.n>=5&&!(b.big>NB.time)){b.big=NB.time+.6;sfx("drain",{pitch:.7});sfx("munch",{pitch:.6});fx("ring",h.x,h.z,3,{school:"ember",dur:.4,fill:true});light(h.x,1.8,h.z,"ember",40,.3,9);if(h.model.rig&&h.model.rig.jig)h.model.rig.jig.v=-1.4}}}},

  {id:"be1",path:2,row:1,name:"A Second Chin",icon:{glyph:"shield",school:"radiant"},max:2,v:{a:[.08,.06]},desc:"You take {a%} less damage.",on:{preDamage(e,v){if(e.tgt===NB.hero)e.amount*=1-v.a}}},
  {id:"be2",path:2,row:1,name:"It Bounces Back",icon:{glyph:"pig",school:"radiant"},max:1,v:{a:[140,0]},desc:"Whoever hits you takes {a#} damage and is pushed away.",on:{damage(e,v,b){const h=NB.hero,s=e.src;if(e.tgt!==h||!s||s.team!=="foe"||!s.alive||e.kind==="dot"||!R().ready(b,.25))return;sfx("belly",{pitch:1.4,vol:.7});if(h.model.rig&&h.model.rig.jig)h.model.rig.jig.v=-1;fx("ring",h.x,h.z,1.7,{school:"radiant",dur:.25});R().hit(b,s,v.a,"steel",{knock:NB.dist(h,s)<4?14:0})}}},
  {id:"be3",path:2,row:2,slot:4,name:"Come to Papa",icon:{glyph:"heart",school:"steel"},max:1,desc:`No Leftovers now holds the foe as a living shield: 30% less damage.\nThen he throws it for ${num(BJ.toss)}.`,
   change(ab){ab.name="Come to Papa";ab.icon={glyph:"heart",school:"steel"};ab.desc=`Hold a foe as a shield, take 30% less damage, then throw it for ${num(BJ.toss)}.\nA nearly finished foe is eaten instead.`;ab.use=hug}},
  {id:"be4",path:2,row:2,name:"Everybody Look at Me",icon:{glyph:"eye",school:"radiant"},max:2,v:{a:[4,3]},desc:"Hand Over the Lunch gives a shield of {a#} for every foe nearby.",on:{ability(e,v){if(e.a.id!=="wa_lunch")return;const h=e.h,n=Math.min(5,C.circle("hero",h.x,h.z,6*area(h)).length);if(!n)return;C.shield(h,v.a*n);sfx("shieldBlock",{vol:.7});fx("aura",h,{school:"radiant",dur:.7,r:1.2})}}},
  {id:"be5",path:2,row:3,pick:"a",slot:7,name:"Two More Bowls",icon:{glyph:"bowl",school:"glass"},max:1,desc:"First Bowl of the Day also blocks the next 2 hits.",on:{preDamage(e){const h=NB.hero;if(e.tgt!==h||!(h.vars.bowls>0)||!e.src||e.kind==="dot"||!(e.amount>0))return;e.cancel=true;h.vars.bowls--;h.inv=Math.max(h.inv,.25);sfx("glassBreak",{pitch:1.2});sfx("shieldBlock");fx("burst",h.x,1.2,h.z,{school:"glass",n:16,speed:6,size:.17,up:3});fx("ring",h.x,h.z,1.6,{school:"glass",dur:.25})}}},
  {id:"be6",path:2,row:3,pick:"a",slot:7,name:"Too Big for the Road",icon:{glyph:"mountain",school:"steel"},max:1,desc:`After First Bowl of the Day you are a giant for ${BJ.full} seconds.\nEvery step hits for ${num(BJ.step)} and slows foes.`},
  {id:"be9",path:2,row:4,name:"A Good Lining",icon:{glyph:"cloak",school:"radiant"},max:2,v:{a:[.14,.1]},desc:"While you have a shield, you deal {a%} more damage.",on:{preDamage(e,v){if(e.src===NB.hero&&e.src.shield>0&&e.kind!=="dot")e.amount*=1+v.a}}},
  {id:"be10",path:2,row:4,need:"be4",name:"There Go the Buttons",icon:{glyph:"nova",school:"radiant"},max:1,desc:`When your shield breaks, the buttons fly off your coat.\nThey hit all foes nearby for ${num(BJ.button)} and stun them.`,on:{damage(e,v,b){const h=NB.hero;if(e.tgt===h&&e.absorbed>0&&!(h.shield>0)&&R().ready(b,3))buttons(h,b)}}},
  {id:"be7",path:2,row:5,name:"Rolling Stone",icon:{glyph:"spiral",school:"radiant"},max:1,desc:`Your dash becomes a roll: ${num(180)} damage and a short stun.`,on:{dash(e){roll(e.h)}}},
  {id:"be11",path:2,row:6,pick:"b",slot:6,name:"Best Eaten Flat",icon:{glyph:"pig",school:"gale"},max:1,desc:`After Dumplings for Later you jump up and sit down on the wrapped foes.\n${num(BJ.flat)} damage, and they stay wrapped 1 second longer.`,change(ab){ab.lock=.44;ab.desc=`Wrap all foes in front of you in dough for ${BJ.dough} seconds.\nThen sit down on them for ${num(BJ.flat)} damage.`}},
  {id:"be12",path:2,row:6,pick:"b",slot:6,name:"One for Me Too",icon:{glyph:"bowl",school:"steel"},max:1,desc:`Dumplings for Later wraps you as well: for ${BJ.own} seconds nothing can hurt you.\nThen your dough bursts for ${num(BJ.ownHit[0])} damage, and ${num(BJ.ownHit[1])} more for every blow it took.`,
   change(ab){ab.desc=`Wrap all foes in front of you in dough for ${BJ.dough} seconds.\nYour own dough keeps every blow away and then bursts.`},on:{preDamage(e){const h=NB.hero;if(e.tgt!==h||!C.has(h,"bj_own")||!(e.amount>0))return;e.cancel=true;h.vars.ownN=Math.min(5,(h.vars.ownN||0)+1);h.inv=Math.max(h.inv,.12)}}},
  {id:"be13",path:2,row:7,name:"He Is Counting",icon:{glyph:"ledger",school:"radiant"},max:3,v:{a:[55,30]},desc:"Every blow you take adds {a#} damage to your next heavy attack, up to 5 times.\nRank 3: after 5 blows that attack also stuns.",
   on:{damage(e,v,b){const h=NB.hero,r=R();if(e.tgt===h){if(e.src&&e.src.team==="foe"&&e.kind!=="dot"&&r.ready(b,.2)){const s=C.status(h,"bj_count",{src:h});if(s&&s.stacks===5&&!b.five){b.five=true;sfx("bellSmall",{pitch:.8});fx("ring",h.x,h.z,1.8,{school:"radiant",dur:.3})}}return}
     if(!r.direct(e)||r.slotOf(e)!==1)return;const s=C.has(h,"bj_count");if(s){b.n=s.stacks;b.until=NB.time+.45;b.met=[];b.five=false;C.cleanse(h,"bj_count");sfx("gong",{pitch:1.1+.1*s.stacks,vol:.5});fx("ring",h.x,h.z,2,{school:"radiant",dur:.25})}
     if(!(NB.time<b.until)||b.met.includes(e.tgt)||e.tgt.hp<=0)return;b.met.push(e.tgt);r.hit(b,e.tgt,v.a*b.n,"steel",{knock:3*b.n});fx("explode",e.tgt.x,e.tgt.z,.7+.2*b.n,{school:"radiant",dur:.3});if(b.n>4&&NB.rank("be13")>2&&e.tgt.alive)C.control(e.tgt,"stun",1.2,{src:h})}}},
  {id:"be8",path:2,row:8,pick:"c",name:"Better Out than In",icon:{glyph:"smoke",school:"verdant"},max:1,desc:"After every rage you belch back three times the damage you took.",
   on:{damage(e,v,b){const h=NB.hero;if(e.tgt===h&&raging(h))b.sum=(b.sum||0)+(e.amount||0)},roomStart(e,v,b){b.sum=0;b.on=false}},
   tick(dt,v,b){const h=NB.hero;if(!h||!h.alive)return;const on=raging(h),j=h.model&&h.model.rig&&h.model.rig.jig;if(on){if(!b.on){b.on=true;b.sum=0}if(j)j.fat=Math.max(j.fat||1,1+Math.min(.5,b.sum/300))}else if(b.on){b.on=false;if(j&&!C.has(h,"bj_full"))j.fat=1;belch(h,b.sum||0);b.sum=0}}},
  {id:"be14",path:2,row:8,pick:"c",need:"be9",name:"Every Bite Goes to the Belly",icon:{glyph:"pig",school:"steel"},max:1,v:{a:[3,0]},desc:`Every hit gives you a shield of {a#}.\nWith a shield above ${num(BJ.quakeAt)}, your blows also make the belly shake.\nThat uses up ${num(BJ.quakeUse)} of it and deals ${num(BJ.quakeB)} damage to all foes around you.`,
   on:{damage(e,v,b){const h=NB.hero,r=R();if(!r.direct(e)||!r.readyOn(b,e.tgt,.08))return;if(NB.time-(b.t0??-9)>.06){b.t0=NB.time;b.n=0}if(b.n++<4)C.shield(h,v.a);if(h.shield>BJ.quakeAt&&r.ready(b,.8,"q")){h.shield=C.tenth(h.shield-BJ.quakeUse);const j=h.model.rig&&h.model.rig.jig;if(j)j.v=-1.3;sfx("belly",{pitch:.65,vol:.8});sfx("stamp",{pitch:.9,vol:.6});thump(h.x,h.z,"steel",1.8,16);C.after(.05,()=>fx("ring",h.x,h.z,4.2*area(h),{school:"radiant",dur:.35,fill:true}));r.blast(b,h.x,h.z,4,BJ.quakeB,"steel",{quiet:true,knock:4,on:f=>C.status(f,"bj_shook",{src:h})})}}},
   tick(){const h=NB.hero,j=h.model&&h.model.rig&&h.model.rig.jig;if(!j)return;if(!C.has(h,"bj_full")){const k=1+Math.min(.4,h.shield/300);j.fat=k>1.02?NB.damp(j.fat||1,k,6,1/60):1}}}
 ],
 bonds:[
  {name:"Come Closer, All of You",icon:{glyph:"rake",school:"radiant"},desc:"Every 8 seconds a heavy attack rakes all foes near its target together and stuns them for a moment.",
   on:{damage(e,v,b){const r=R(),t=e.tgt,h=NB.hero;if(!r.direct(e)||r.slotOf(e)!==1||!t.alive||t.hp<=0)return;const l=C.circle("hero",t.x,t.z,5*area(h)).filter(f=>f!==t&&!f.boss&&!f.fixed);if(!l.length||!r.ready(b,8))return;sfx("rake",{pitch:.7});sfx("chain",{pitch:1.2,vol:.6});l.push(t);l.forEach((f,i)=>{const a=i/l.length*TAU,p=spot(t.x+sin(a)*.8,t.z+cos(a)*.8,f.r);if(f!==t){fx("beam",f.x,.5,f.z,t.x,.5,t.z,{school:"steel",w:.16,dur:.25});fx("ground",(f.x+t.x)/2,(f.z+t.z)/2,.7,{school:"steel",dur:3});C.pull(f,p.x,p.z,.2)}C.after(.22,()=>{if(f.alive)C.control(f,"stun",.8,{src:h})})});fx("ring",t.x,t.z,5*area(h),{school:"steel",dur:.35})}}},
  {name:"Anger Is a Meal",icon:{glyph:"flame",school:"verdant"},v:{a:[16,0],b:[2,0]},desc:"When a rage starts, you heal {a#} and your skills are ready {b} seconds sooner.",
   tick(dt,v,b){const h=NB.hero,on=raging(h);if(on&&!b.on){C.heal(h,h,v.a);for(let s=2;s<9;s++)C.reduceCd(s,v.b);sfx("munch",{pitch:.7});fx("aura",h,{school:"verdant",dur:.7,r:1.3})}b.on=on}},
  {name:"A Spare Belly",icon:{glyph:"pig",school:"radiant"},v:{a:[65,0]},desc:"When a blow takes you below half health, your belly answers.\nYou get a shield of {a#} and foes nearby fly back. Works every 15 seconds.",
   on:{damage(e,v,b){const h=NB.hero;if(e.tgt!==h||h.hp<=0||h.hp>h.maxHp*.5||!R().ready(b,15))return;C.shield(h,v.a);sfx("belly",{pitch:.6});sfx("shieldBlock");if(h.model.rig&&h.model.rig.jig)h.model.rig.jig.v=-1.6;fx("ring",h.x,h.z,4,{school:"radiant",dur:.35,fill:true});fx("aura",h,{school:"radiant",dur:.8,r:1.4});for(const f of C.circle("hero",h.x,h.z,4))if(!f.boss&&!f.fixed){const a=NB.ang(h,f);f.kx+=sin(a)*16;f.kz+=cos(a)*16;C.status(f,"stun",{dur:.6,src:h})}}}}]
};
/* the second rake: somebody is always hungry behind him */
function second(h){const g=ghost("bj second",RAKE,{opacity:.5,rim:1.4,rimColor:0x9fd8ff}),a=h.face,d=(second.d=-(second.d||1)),S=1.75*waReach(h);prop({dur:.26,drop(){give("bj second",g)},update(dt,o){const k=Math.min(1,o.t/.2);waHold(g,h.x,1.35,h.z,a+d*lerp(-1.5,1.5,k*k*(3-2*k)),.05,S*(o.t>.2?Math.max(.02,1-(o.t-.2)/.06):1))}});C.after(.07,()=>fx("slash",h.x,h.z,a,{school:"ember",len:3.4*waReach(h),arc:2.6,y:1.35,dir:d}))}
/* the longer ultimate is scaled like the others, in its text as well */
C.POW.warrior[5].push(BJ.hill[1]);
/* build the meshes at the start of a run, not in the middle of a blow */
const init=NB.classes.warrior.init;NB.classes.warrior.init=function(h){init.call(this,h);for(const[k,p]of[["bj sheet",SHEET],["bj dough",DOUGH],["bj rice",RICE],["bj heap",HEAP],["bj sticks",STICKS],["bj teeth",TEETH],["bj ball",BALL],["bj great",GREAT]])give(k,solid(k,p))};
})();
