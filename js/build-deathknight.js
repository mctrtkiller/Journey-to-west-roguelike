"use strict";
/* Lei Zhenzi: what one can do with a wing of wind, a wing of thunder and ninety-nine brothers */
(()=>{const T=THREE,C=NB.combat,K=NB.kit.close,{sin,cos,PI}=Math,TAU=PI*2,num=v=>NB.n(v),clamp=NB.clamp;
const {prop,solid,ghost,give,hit,thump,spot,fx,sfx,light,shake,area,lerp,join,isTrue,seg,sph,cyl,box,cone,tor}=K;
const W=NB.classes.deathknight.kit,R=()=>NB.kit.run,{ease,one,later,inst,set,strike,arc,chain,enlist,infect,seekBlood,spend,full,grip,rubble,BONE,SPARK,NIGHT,VIO,BR,LAC}=W;
/* every number of these pages in one place */
const LZ={hang:2.5,hangR:5,most:6,cloak:6,rain:8,rainR:3.6,sip:62,sips:6,sipR:4.8,shock:160,deny:5,drag:230,dragL:8.5,dragIce:1.2,hail:45,cold:2,frost:2,storm:30,storms:5,arc:50,both:6,wait:15,beat:80,beats:6,beatR:4,call:2,elder:100,back:.02};
const part=v=>Math.round(v*100)+"%",hp=(h,v)=>h.maxHp*v;
/* one more thing that happens when a skill has landed; several pages may add to it */
const after=(ab,f)=>{const old=ab.after;ab.after=(...a)=>{if(old)old(...a);f(...a)}};
[["dk_hang",{name:"On a Chain",glyph:"chain",school:"gale",dur:LZ.hang,stun:true}],
 ["dk_soaked",{name:"Soaked",glyph:"cloud",school:"rime",dur:.6,mods:{speed:.6,dealt:.75,taken:1.15}}],
 ["dk_cloak",{name:"Under His Wings",desc:"40% less damage taken. Runes come back twice as fast.",glyph:"wing",school:"gale",harmful:false,dur:LZ.cloak,mods:{taken:.6}}],
 ["dk_deny",{name:"Not Today",desc:"You cannot die. Your hits heal you.",glyph:"heart",school:"hollow",harmful:false,dur:LZ.deny}],
 ["dk_both",{name:"Both Storms",desc:"Lightning jumps from your hits.",glyph:"bolt",school:"gale",harmful:false,dur:LZ.both}]].forEach(([i,d])=>NB.defStatus(i,d));

/* ---------------- poses. x: wings open, raised, both forward, left forward, right forward ---------------- */
const D=NB.kit.heroes.DEF.deathknight,STEP={fR:[-.17,0,-.36,.6,-.25],fL:[.15,0,.36,0,.1]},WIDE={fR:[-.36,0,-.02,0,-.55],fL:[.36,0,.04,0,.55]},REST=[1,"s",{}],SIDE={R:[-1.45,-.3,.5],W:[-2.6,-.3,0],g:0};
Object.assign(D.moves,{
 /* takes hold of something above everybody's head, and hauls */
 hoist:{legs:.8,glow:.6,k:[[.2,"O",{...SIDE,L:[.35,.62,.42],eL:.4,c:[-.3,-.2,0],h:[-.1,0,0],n:[-.35,.1,0],p:[0,.05,-.06],sq:.1,lift:.12,x:[1,.8,-.4],...STEP}],[.36,"I",{L:[.3,-.3,.44],eL:.7,c:[.42,.25,0],h:[.24,0,0],n:[-.45,0,0],p:[0,-.3,.04],lift:0,sq:-.14,x:[1,-.45,.2],...WIDE}],[.6,"l",{L:[.3,-.34,.42],n:[-.6,0,0]}],[.72,"o",{sq:0}],REST]},
 /* closes both wings like a coat */
 cloak:{legs:.6,glow:.5,k:[[.24,"O",{R:[-1.3,.1,.56],W:[-1.6,.5,0],g:0,L:[1.3,.1,.56],c:[-.3,0,0],n:[-.25,0,0],p:[0,.05,0],sq:.08,lift:.08,x:[1,.7,-.8],...WIDE}],[.42,"I",{R:[-.3,-.2,.42],W:[-.15,1.3,0],L:[.24,-.1,.38],eL:.9,c:[.24,0,0],h:[.1,0,0],n:[.3,0,0],p:[0,-.2,0],sq:-.1,lift:0,x:[1,-.1,1.75]}],[.78,"l",{x:[1,-.05,1.7]}],REST]},
 /* stirs the sky with the long end of the cudgel */
 weather:{legs:.6,glow:.7,k:[[.2,"O",{R:[-.35,.56,.4],W:[0,1.75,0],g:0,L:[1.2,.1,.54],eR:.7,eL:.5,c:[-.28,0,0],h:[-.08,0,0],n:[-.4,0,0],p:[0,.04,0],sq:.07,x:[1,.6,-.3],...WIDE}],[.62,"l",{}],[.74,"I",{R:[-.12,.0,.66],W:[.02,.05,0],c:[.34,0,0],h:[.16,0,0],n:[-.25,0,0],p:[0,-.18,.14],sq:-.08,x:[.9,-.1,.5]}],[.86,"l",{}],REST],fn(P,k,t){if(k>.14&&k<.66){const a=(k-.14)*TAU*3.2;P[23]+=sin(a)*.7;P[24]+=cos(a)*.28;P[15]+=sin(a)*.12;P[11]+=sin(a)*.08}}},
 /* arms and wings wide, chin up: the bill is being paid. The legs may walk */
 collect:{legs:.35,glow:.9,k:[[.1,"O",{R:[-1.35,-.1,.6],W:[-1.9,.3,0],g:0,L:[1.4,.12,.62],eR:.4,eL:.4,c:[-.34,0,0],h:[-.1,0,0],n:[-.36,0,0],p:[0,-.04,0],sq:.06,x:[1,.45,-.3]}],[.9,"l",{}],REST],fn(P,k,t){if(k>.06&&k<.92){const s=sin(k*TAU*6);P[9]+=s*.07;P[40]+=s*.16;P[4]+=s*.03;P[19]+=sin(t*31)*.03}}},
 /* both wings reach out and scoop the air home */
 scoop:{legs:.5,k:[[.26,"O",{...SIDE,L:[1.2,-.1,.56],c:[.36,0,0],h:[.2,0,0],n:[-.3,0,0],p:[0,-.12,.18],sq:-.04,x:[1,.25,1.5],...STEP}],[.36,"l",{}],[.6,"I",{L:[.9,-.36,.4],c:[-.34,0,0],h:[-.12,0,0],n:[.12,0,0],p:[0,-.1,-.22],sq:.05,x:[1,-.35,-1],fR:[-.2,0,.3,0,.1],fL:[.2,0,-.34,.5,-.2]}],[.76,"l",{}],REST]},
 /* two fast blows on a drum that is not there yet */
 drumup:{legs:.6,glow:.5,k:[[.18,"O",{R:[-.3,.5,.4],W:[0,2.1,0],g:1,gz:-.36,eR:.8,eL:.8,c:[-.4,0,0],h:[-.16,0,0],n:[.22,0,0],p:[0,.05,-.08],lift:.14,sq:.08,x:[1,.6,-.3],...STEP}],[.32,"I",{R:[-.12,-.2,.62],W:[0,-.36,0],c:[.5,0,0],h:[.3,0,0],n:[-.4,0,0],p:[0,-.28,.14],lift:0,sq:-.14,x:[1,-.3,.2],...WIDE}],[.5,"O",{R:[-.16,.16,.58],W:[0,.9,0],c:[.05,0,0],p:[0,-.12,.08],sq:.02}],[.62,"I",{R:[-.12,-.2,.62],W:[0,-.36,0],c:[.46,0,0],p:[0,-.26,.14],sq:-.1}],[.74,"l",{}],REST]}
});

/* ---------------- things ---------------- */
/* a small cloud with a big opinion, radius 1 */
const PUFF=()=>{const l=[];[[0,0,0,.62],[.55,-.05,.1,.44],[-.55,-.02,.05,.47],[.22,.22,-.2,.42],[-.25,.2,.16,.44],[.1,-.06,.5,.4],[-.15,-.05,-.5,.42],[.82,-.12,-.1,.26],[-.86,-.1,-.08,.28]].forEach(([x,y,z,r],i)=>l.push([sph(r,10,7),["#5b5a86","#6e6d9c","#4b4972"][i%3],{p:[x,y*.8,z],s:[1,.66,1],grad:.45,glow:.06}]));l.push(...W.scroll(0,.34,.1,.2,SPARK,[-PI/2,0,0],1.2));return l};
const RAIN=()=>[[box(.045,1,.045),"#e4f0ff",{glow:1.1,grad:0}]];
/* where it rains the floor is dark and wet, radius 1 */
const PUDDLE=()=>[[new T.CircleGeometry(1,48),"#2f4a78",{r:[-PI/2,0,0],glow:.12,grad:0}],[tor(.985,.016,4,56),"#cfe4ff",{p:[0,.01,0],r:[PI/2,0,0],glow:.8,grad:0}],...[[.3,.35,.24],[-.42,.1,.3],[.05,-.5,.27],[.55,-.25,.17],[-.3,.6,.18]].flatMap(([x,z,q])=>[1,.55].map(k=>[tor(q*k,.012,4,28),"#bcd8f6",{p:[x,.012,z],r:[PI/2,0,0],glow:.6,grad:0}]))];
const HAIL=()=>[[new T.OctahedronGeometry(.16,0),"#e9f6ff",{glow:.6,grad:.1}]];
/* two wings closed around one body: feathers on his left, storm on his right. Open in front by a hand's width */
const quill=()=>new T.LatheGeometry([[0,-1],[.3,-.62],[.72,.0],[.95,.55],[.8,.9],[0,1.02]].map(p=>new T.Vector2(...p)),10);
const COAT=()=>{const l=[];for(let i=0;i<8;i++){const a=PI-.16-i*.36,h=1.02-.05*i,y=1.12-.03*i;
  l.push([quill(),i%2?"#fff5dc":"#e6d3a6",{p:[sin(a)*.86,y,cos(a)*.8],s:[.3,h,.09],r:[.1,a,.1],glow:.4,grad:.4}]);
  l.push([quill(),i%2?"#6a58b8":"#4d3f96",{p:[-sin(a)*.86,y,cos(a)*.8],s:[.3,h,.08],r:[.1,-a,-.1],glow:.35,grad:.35}]);
  if(i%2)l.push(...[[.82,.4],[.4,-.02],[-.02,-.5]].map(([y0,y1],j)=>seg([-sin(a+(j%2?.09:-.09))*.97,y+y0,cos(a+(j%2?.09:-.09))*.9],[-sin(a+(j%2?-.09:.09))*.97,y+y1,cos(a+(j%2?-.09:.09))*.9],.026,.026,"#efe4ff",{glow:2,grad:0})))}
 return l};
const MALLET=()=>[seg([0,0,0],[0,1.5,0],.07,.055,"#7a5234"),[sph(.24,10,8),BONE,{p:[0,1.6,0],s:[1,1.15,1],glow:.35}],[tor(.2,.035,5,14),"#d6a94c",{p:[0,1.42,0],r:[PI/2,0,0],glow:.2}]];
/* what tells the eldest from the others: a white beard, two flags, more hat */
const ELDER=()=>[[cone(.2,.52,8),"#f6f1e2",{p:[0,.86,.24],r:[PI-.25,0,0],s:[1,1,.55],glow:.3}],[sph(.09,7,6),SPARK,{p:[0,1.62,0],glow:1.6}],...[-1,1].map(s=>[sph(.1,7,5),"#f6f1e2",{p:[s*.1,1.17,.23],s:[1.2,.45,.7],glow:.3}]),...[-1,1].flatMap(s=>[seg([s*.2,.5,-.3],[s*.42,1.95,-.42],.03,.022,"#7a5234"),[box(.03,.5,.42),s>0?"#7b67d8":"#4f9a94",{p:[s*.4,1.66,-.63],r:[0,0,-s*.15],glow:.35,grad:.2}]])];

/* ---------------- Z: Now Up There ---------------- */
function upThere(h,ab){
 const r=LZ.hangR*area(h),l=C.circle("hero",h.x,h.z,r).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h)).slice(0,LZ.most);sfx("ctlHold",{pitch:.8});sfx("chainGhost",{pitch:.9});sfx("gust",{pitch:.8});fx("ring",h.x,h.z,r,{school:"gale",dur:.45});light(h.x,3,h.z,"gale",36,.4,12);shake(.22);
 if(NB.rank("nd6"))for(let i=0;i<LZ.call;i++){const a=h.face+PI+(i-.5)*1.5;enlist(h,h.x+sin(a)*1.9,h.z+cos(a)*1.9,12)}
 l.forEach((e,i)=>C.after(.03+i*.035,()=>{
  if(!e.alive||!h.alive)return;const s=C.control(e,"dk_hang",LZ.hang,{src:h}),y0=e.y||0,king=e.boss||e.fixed;if(NB.rank("nd5"))infect(h,e,ab);if(!s){if(!king)return}
  const m=solid("dk puff",PUFF),c=chain(),top=4.1,H=king?0:(e.elite?1.05:1.45),dur=king?.5:9,sw=NB.rand(TAU),f0=e.face;let end=0,zap=.4;rubble(e.x,e.z,4,2,.5);fx("burst",e.x,.4,e.z,{school:"steel",n:10,speed:4,size:.28,up:3});
  prop({dur,drop(){give("dk puff",m);c.drop();if(!e.gone&&!e.air)e.y=y0;if(!king&&!e.gone){thump(e.x,e.z,"steel",1.1,14);sfx("land",{pitch:.8,vol:.6})}},update(dt,o){
   if(e.gone||!e.alive)return false;const on=king||C.has(e,"dk_hang");if(!on&&!end)end=o.t;const k=ease(one(o.t/.22)),q=end?one((o.t-end)/.13):0;if(q>=1)return false;
   const j=o.t<.45?.35*sin(o.t*14)*(1-o.t/.45):0,y=H*(k+j)*(1-q*q);if(!e.air)e.y=y0+y;if(!king)e.face=f0+.5*sin(o.t*3.4+sw)+sin(o.t*21)*.05;
   const X=e.x+.12*sin(o.t*2+sw),Z=e.z-.2,cy=top+(e.h||1.8)*.35+.1*sin(o.t*4+sw)+(1-k)*2+q*1.5;m.position.set(X,cy,Z);m.rotation.set(0,sw+o.t*.4,0);m.scale.setScalar((.72+.05*sin(o.t*9))*Math.min(1,o.t*9)*(1-q*.8));
   c.set(X,cy-.2,Z,e.x,e.y+(e.h||1.8)*.72,e.z,.05+.1*(1-k));if((zap-=dt)<=0){zap=NB.rand(.35,.7);fx("beam",X,cy-.2,Z,e.x,e.y+1.2,e.z,{school:"gale",w:.13,dur:.16});fx("burst",e.x,e.y+1,e.z,{school:"hollow",n:5,speed:4,size:.12,up:1})}}})}))}

/* ---------------- X: Under My Own Wings ---------------- */
function coat(h,ab){
 sfx("selfGuard",{pitch:.92});sfx("gust",{pitch:1.1,vol:.7});sfx("fan",{pitch:.7});C.status(h,"dk_cloak",{src:h,dur:LZ.cloak});fx("ring",h.x,h.z,2.2,{school:"gale",dur:.4});light(h.x,1.8,h.z,"gale",30,.35,7);
 const m=ghost("dk coat",COAT,{opacity:.62,rim:.7}),v=h.vars;v.coat={saved:0,hit:0};let tk=0;
 prop({dur:LZ.cloak+.5,drop(){give("dk coat",m)},update(dt,o){if(!h.alive)return false;const on=!!C.has(h,"dk_cloak");if(!on){if(NB.rank("pf5")&&v.coat.saved>1){const n=v.coat.saved*.5;v.coat.saved=0;C.heal(h,h,n,{ability:ab});fx("heal",h);sfx("heal",{pitch:.8})}
   sfx("fan",{pitch:1.1,vol:.7});fx("ring",h.x,h.z,2.6,{school:"gale",dur:.3});fx("burst",h.x,1.3,h.z,{school:"gale",n:16,speed:6,size:.24,up:2});return false}
  v.coat.hit=Math.max(0,v.coat.hit-dt*3.5);const u=ease(one(o.t/.26)),left=C.has(h,"dk_cloak").t,w=left<.8?.1*Math.abs(sin(left*16)):0,k=1.06+.5*(1-u)+.035*sin(o.t*3)+.16*v.coat.hit;m.position.set(h.x,h.y+.02,h.z);m.rotation.set(0,h.model.root.rotation.y+(1-u)*1.6,0);m.scale.set(k,1.02*u+.01,k);m.material.opacity=(h.lock>0?.3:.5)+.4*v.coat.hit-w;
  if((tk-=dt)<=0){tk=.16;const a=NB.rand(TAU);fx("burst",h.x+sin(a)*.95,NB.rand(.4,2),h.z+cos(a)*.95,{school:sin(a+h.face)>0?"gale":"hollow",n:2,speed:1.5,size:.13,up:1.4})}}})}

/* ---------------- C: Grave Weather ---------------- */
function weather(h,aim,ab){
 const t=aim.target,p=t&&NB.dist(h,t)<9.5?{x:t.x,z:t.z}:(q=>({x:q.x,z:q.z}))(aim.clamp(8*area(h))),r=LZ.rainR*area(h),N=56,im=inst("dk rain","dk rain",RAIN,N),pud=ghost("dk puddle",PUDDLE,{opacity:.5,rim:0}),ice=NB.rank("ts5")?inst("dk hail","dk hail",HAIL,14):null,cl=[0,1,2,3].map(()=>ghost("dk mist",PUFF,{opacity:.8,rim:.3})),wet=new Map();let tk=0,hail=.35,zap=.6,face=0,vol=0;const work={};
 sfx("foeWeak",{pitch:.82});sfx("gust",{pitch:.65});C.after(.12,()=>sfx("water",{pitch:1.3,vol:.6}));fx("ring",p.x,p.z,r,{school:"rime",dur:.5});light(p.x,3,p.z,"rime",30,.4,10);shake(.15);
 prop({dur:LZ.rain+.5,drop(){give("dk rain",im);if(ice)give("dk hail",ice);give("dk puddle",pud);for(const m of cl)give("dk mist",m)},update(dt,o){
  const on=o.t<LZ.rain,u=ease(one(o.t/.4))*(on?1:1-one((o.t-LZ.rain)/.5)),n=C.nearest("hero",p.x,p.z,9);if(n&&on){const d=NB.dist(n,p);if(d>.4){const s=Math.min(d,2.4*dt);p.x+=(n.x-p.x)/d*s;p.z+=(n.z-p.z)/d*s}}face+=dt*.5;
  /* the clouds stay behind the crowd, so that nobody has to look through them */
  cl.forEach((m,i)=>{const a=PI+(i-1.5)*.62+.1*sin(o.t+i);m.position.set(p.x+sin(a)*r*1.02,3+.35*(i%2)+.14*sin(o.t*2+i*2)+(1-u)*2,p.z+cos(a)*r*.62);m.rotation.set(0,i*1.7+.1*sin(o.t*.8+i),0);m.scale.set(1.15*u+.01,.95*u+.01,1.15*u+.01);m.material.opacity=.8*u});pud.position.set(p.x,.045,p.z);pud.scale.set(r*u+.01,1,r*u+.01);pud.rotation.y=face*.3;pud.material.opacity=.5*u;
  for(let i=0;i<N;i++){const a=i*2.4,b=r*Math.sqrt((i+.5)/N),f=(o.t*2.6+((i*13)%N)/N)%1;set(im,i,p.x+sin(a)*b+.3*(1-f),3.8*(1-f)+.2,p.z+cos(a)*b,0,0,.08,u,.7*u)}im.instanceMatrix.needsUpdate=true;
  if(ice){for(let i=0;i<14;i++){const f=(o.t*1.7+i/14*3.1)%1,c0=Math.floor(o.t*1.7+i/14*3.1),a=(i*2.4+c0*1.3),b=r*Math.sqrt(((i*5+c0*3)%14+.5)/14),y=f<.7?4.2*(1-f/.7):.5*sin((f-.7)/.3*PI);set(ice,i,p.x+sin(a)*b,y+.12,p.z+cos(a)*b,o.t*7+i,i,o.t*5,1.25*u*(f>.9?(1-f)*10:1)+.001)}ice.instanceMatrix.needsUpdate=true}
  if((tk-=dt)<=0){tk=.07;const a=NB.rand(TAU),b=r*Math.sqrt(NB.rand());fx("burst",p.x+sin(a)*b,.08,p.z+cos(a)*b,{school:"rime",n:3,speed:1.6,size:.13,up:2});if(NB.chance(.4))fx("ring",p.x+cos(a)*b*.8,p.z-sin(a)*b*.8,.55,{school:"rime",dur:.4})}
  if((zap-=dt)<=0&&on){zap=NB.rand(.5,1.1);const a=cl[NB.rand(4)|0].position,b=cl[NB.rand(4)|0].position;fx("beam",a.x,a.y-.2,a.z,b.x+.4,b.y,b.z,{school:"gale",w:.2,dur:.14});light(p.x,3.4,p.z-r*.6,"gale",22,.14,9);sfx("artDrum",{pitch:.5,vol:.3})}
  if(!on)return;const l=C.circle("hero",p.x,p.z,r);for(const e of l){const s=C.has(e,"dk_soaked");if(s)s.t=.4;else C.status(e,"dk_soaked",{src:h,dur:.4});
   if(NB.rank("ts6")){const w=(wet.get(e)||0)+dt;wet.set(e,w>=LZ.cold?-1e3:w);if(w>=LZ.cold&&C.control(e,"freeze",LZ.frost,{src:h})){sfx("ctlFreeze",{pitch:.9});fx("burst",e.x,1.1,e.z,{school:"rime",n:16,speed:5,size:.24,up:2});fx("column",e.x,e.z,{school:"rime",dur:.4,r:.6})}}}
  weatherWork(h,p,r,l,work,dt,ab);
  if(ice&&(hail-=dt)<=0){hail=.5;if(l.length){sfx("shard",{pitch:NB.rand(.8,1.2),vol:.4});hit(h,l,LZ.hail,ab,{kind:"second",school:"rime",stop:0,knock:0,shake:.04,sfx:null});for(const e of l.slice(0,6))fx("burst",e.x,1.5,e.z,{school:"rime",n:5,speed:4,size:.16,up:2})}}}})}

/* ---------------- Paid in Full ---------------- */
function collect(h,ab){
 const sure=isTrue(h,ab),r=LZ.sipR*area(h),back=Math.max(hp(h,W.LEAST),W.hurtOf(h)*W.BACK)*(1+(h.mods.dkBack||0)),m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3}),sec=LZ.sips*.3;let n=0;h.model.play("collect",{dur:sec+.1});sfx("drain",{pitch:.7,vol:1.1});sfx("ledger",{pitch:.7});fx("ring",h.x,h.z,r,{school:"hollow",dur:.4});
 prop({dur:sec+.25,drop(){m.material.opacity=.6;give("dktwist",m)},update(dt,o){if(!h.alive)return false;const u=Math.min(1,o.t*5)*Math.min(1,(sec+.25-o.t)*4);m.position.set(h.x,.06,h.z);m.rotation.set(0,o.t*7,0);m.scale.set(r*.95*u+.01,.5*u+.01,r*.95*u+.01);m.material.opacity=.5*u;
  if(n<LZ.sips&&o.t>=.04+n*.3){const i=n++,l=C.circle("hero",h.x,h.z,r);fx("ring",h.x,h.z,r*(1-.1*i),{school:"hollow",dur:.26});sfx("drain",{pitch:.75+.08*i,vol:.6});light(h.x,1.6,h.z,"hollow",20+i*4,.22,8);
   if(!l.length)return;for(const e of l.slice(0,7)){fx("beam",e.x,1.1,e.z,h.x,1.3,h.z,{school:"hollow",w:.17,dur:.24});seekBlood(h,e.x,e.z)}
   hit(h,l,LZ.sip,ab,{sure,kind:i?"second":undefined,knock:0,heavy:i===LZ.sips-1,stop:i?0:.03,shake:.1,sfx:i%2?null:"bite"});C.after(.2,()=>{if(h.alive){C.heal(h,h,back/LZ.sips,{ability:ab,quiet:i<LZ.sips-1});if(i===LZ.sips-1){fx("heal",h);sfx("heal",{pitch:.75});if(R().S&&R().S.boons)for(const b of R().S.boons){const f=b.def.dk&&b.def.dk.paid;if(f)f({h,back},b.v,b)}}}})}}})}
/* the sky takes the blow itself */
function deny(h){
 C.status(h,"dk_deny",{src:h,dur:LZ.deny});C.cleanse(h);NB.render.shake(.6);sfx("procHit",{pitch:.55,vol:1.3});sfx("gong",{pitch:.6});sfx("selfRush",{pitch:.8});strike(h.x,h.z,2.4,{dur:.5});fx("explode",h.x,h.z,3.6,{school:"hollow",dur:.6});fx("ring",h.x,h.z,5,{school:"gale",dur:.5});light(h.x,3,h.z,"hollow",80,.6,14);h.model.play("burstout",{dur:.7});
 for(const e of C.circle("hero",h.x,h.z,4))if(!e.boss&&!e.fixed){const a=NB.ang(h,e);e.kx=sin(a)*13;e.kz=cos(a)*13}
 const m=ghost("dk hands",W.HAND,{opacity:.8,rim:.5}),q=ghost("dk hands",W.HAND,{opacity:.8,rim:.5});let tk=0;
 /* two old hands hold him up by the shoulders */
 prop({dur:LZ.deny,drop(){give("dk hands",m);give("dk hands",q)},update(dt,o){if(!h.alive||!C.has(h,"dk_deny"))return false;const u=ease(one(o.t/.25))*one((LZ.deny-o.t)/.3),f=h.model.root.rotation.y;[m,q].forEach((g,i)=>{const s=i?-1:1,a=f+PI/2*s;g.position.set(h.x+sin(a)*.95-sin(f)*.3,-1.4+1.35*u+.05*sin(o.t*4+i),h.z+cos(a)*.95-cos(f)*.3);g.rotation.set(0,a+PI,0);g.scale.setScalar(1.18)});if((tk-=dt)<=0){tk=.1;fx("burst",h.x+NB.rand(-.6,.6),.3,h.z+NB.rand(-.6,.6),{school:"hollow",n:3,speed:1.5,size:.16,up:4})}}})}

/* ---------------- Two Storms ---------------- */
function scoop(h,aim,ab){
 const sure=isTrue(h,ab),L=LZ.dragL*area(h),l=C.cone("hero",h.x,h.z,aim.ang,1.7,L),m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3}),sec=.3;sfx("gust",{pitch:.7,vol:1.2});sfx("frost",{pitch:.8});sfx("fan",{pitch:.6});
 for(let i=0;i<3;i++)C.after(i*.05,()=>fx("slash",h.x,h.z,aim.ang,{school:i%2?"gale":"rime",len:L*(1-.27*i),arc:1.8,y:.6+.4*i,dir:i%2?1:-1}));let tk=0;
 prop({dur:sec+.22,drop(){give("dktwist",m)},update(dt,o){const k=one(o.t/sec),d=lerp(L*.85,1.9,k*k),x=h.x+aim.dx*d,z=h.z+aim.dz*d,s=lerp(2.6,1.7,k)*(1-one((o.t-sec)/.22));m.position.set(x,.02,z);m.rotation.set(0,-o.t*17,0);m.scale.set(s+.01,2.6*(1-.4*k)+.01,s+.01);if((tk-=dt)<=0){tk=.025;for(const q of[-1,1])fx("burst",x+aim.dz*q*1.6*(1-k*.6),NB.rand(.3,1.8),z-aim.dx*q*1.6*(1-k*.6),{school:"rime",n:4,speed:2.5,size:.2,up:1})}}});
 l.forEach((e,i)=>{if(e.boss||e.fixed)return;const a=aim.ang+(i-(l.length-1)/2)*Math.min(.55,2.4/l.length),d=h.r+e.r+.85+(i%2)*.35,p=spot(h.x+sin(a)*d,h.z+cos(a)*d,e.r);C.interrupt(e);C.pull(e,p.x,p.z,sec)});
 if(l.length&&l[0].boss)W.slide(h,l[0],5,.28);
 C.after(sec,()=>{if(!h.alive)return;const x=h.x+aim.dx*1.8,z=h.z+aim.dz*1.8;sfx("slam",{pitch:1.1,vol:.8});thump(x,z,"rime",1.8,24);fx("explode",x,z,2.6*area(h),{school:"rime",dur:.38});fx("ground",x,z,2.2,{school:"rime",dur:4});hit(h,l.filter(e=>e.alive),LZ.drag,ab,{sure,knock:0,heavy:true,stop:.06,shake:.32,sfx:["hitHeavy","frost"],each:e=>{C.status(e,"chill",{src:h,dur:4});if(!e.boss)C.control(e,"freeze",LZ.dragIce,{src:h})}});if(ab.after)ab.after(h,ab,l)})}
function littleStorm(h,ang,ab){
 const m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3}),dx=sin(ang),dz=cos(ang),sec=1,r=1.7*area(h);let n=0,x=h.x+dx*1.6,z=h.z+dz*1.6;sfx("gust",{pitch:1.4});
 prop({dur:sec+.15,drop(){give("dktwist",m)},update(dt,o){const u=Math.min(1,o.t*7)*Math.min(1,(sec+.15-o.t)*7);x+=dx*8*dt;z+=dz*8*dt;m.position.set(x+.2*sin(o.t*14),.02,z);m.rotation.set(0,-o.t*19,0);m.scale.set(r*.85*u+.01,2.3*u+.01,r*.85*u+.01);
  if(n<LZ.storms&&o.t>=.08+n*.19){const l=C.circle("hero",x,z,r);if(l.length)hit(h,l,LZ.storm,ab,{kind:"second",school:"gale",knock:0,stop:0,shake:.05,sfx:n%2?null:"hitSteel"});fx("burst",x,.5,z,{school:"gale",n:10,speed:5,size:.22,up:3});for(const e of l)if(!e.boss&&!e.fixed&&!e.elite){e.kx=dx*6;e.kz=dz*6}if(l[0])arc({x,z},l[0],.14);n++}}})}
function bothStorms(h){
 h.vars.runes.fill(1);h.vars.glow=1;C.status(h,"dk_both",{src:h,dur:LZ.both});sfx("selfRush",{pitch:.88});sfx("procHit",{pitch:.8});strike(h.x,h.z,1.6,{dur:.36});fx("ring",h.x,h.z,4,{school:"gale",dur:.45});light(h.x,2.6,h.z,"gale",56,.45,12);shake(.3);
 const m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3});let tk=0;prop({dur:99,drop(){m.material.opacity=.6;give("dktwist",m)},update(dt,o){const s=h.alive&&C.has(h,"dk_both");if(!s)return false;const u=Math.min(1,o.t*4)*Math.min(1,s.t*3);m.position.set(h.x,h.y+.02,h.z);m.rotation.set(0,-o.t*11,0);m.scale.set(1.15*u+.01,2.2*u+.01,1.15*u+.01);m.material.opacity=.42*u;if((tk-=dt)<=0){tk=.14;const a=NB.rand(TAU);fx("beam",h.x+sin(a)*.5,2.2,h.z+cos(a)*.5,h.x+sin(a+1)*1.2,.2,h.z+cos(a+1)*1.2,{school:"gale",w:.1,dur:.12})}}})}

/* ---------------- Ninety-Nine Drums ---------------- */
function greatDrum(h,aim,ab){
 const sure=isTrue(h,ab);if(!sure)spend(h);const t=W.pickFoe(h,aim,8),q=t||aim.clamp(6),p=spot(q.x,q.z,.9),r=LZ.beatR*area(h),m=solid("dkdrum",W.DRUM),st=[0,1].map(()=>solid("dk mallet",MALLET)),im=null,a0=h.face;let n=0,last=-9;sfx("warDrum",{pitch:.8});rubble(p.x,p.z,8,3.4,.7);fx("ground",p.x,p.z,2.4,{school:"steel",dur:LZ.beats+1});C.after(.25,()=>{if(h.alive)enlist(h,p.x-sin(a0)*2.3,p.z-cos(a0)*2.3)});
 prop({dur:LZ.beats+.5,drop(){give("dkdrum",m);for(const s of st)give("dk mallet",s)},update(dt,o){if(!h.alive)return false;const k=ease(one(o.t/.2)),e=one((o.t-LZ.beats-.1)/.35),d=o.t-last,s=d<.5?Math.exp(-d*9)*sin(d*40):0;m.position.set(p.x,-1.6*(1-k)-1.8*e*e,p.z);m.rotation.set(0,a0,0);m.scale.set(.92+.09*s,(1-.24*s)*.78,.92+.09*s);
  /* two sticks and nobody holding them */
  st.forEach((g,i)=>{const w=.3+n-o.t,mine=n%2===i,f=mine&&w<.34&&w>-.02?(w>.14?-.75*(1-(w-.14)/.2):-.75+1.75*(1-w/.14)):mine&&w>=.34?0:.1*sin(o.t*4+i),b=a0+(i?-1:1)*1.9;g.position.set(p.x+sin(b)*1.35,1.75*k-2.4*e,p.z+cos(b)*1.35);g.rotation.set(1.05+f*.75,b+PI,0,"YXZ");g.scale.setScalar(.95*k+.01)});
  if(n<LZ.beats&&o.t>=.3+n){last=o.t;const i=n++,l=C.circle("hero",p.x,p.z,r);sfx("artDrum",{pitch:.7+.05*(i%2),vol:1.1});sfx("warDrum",{pitch:1,vol:.5});fx("ring",p.x,p.z,r,{school:"hollow",dur:.38,fill:!(i%2)});fx("ring",p.x,p.z,r*.6,{school:"gale",dur:.28});light(p.x,2,p.z,"hollow",30,.25,10);shake(.16);if(l.length)hit(h,l,LZ.beat,ab,{sure:sure&&!i,kind:i?"second":undefined,knock:3,from:p,stop:i?0:.03,shake:.16,sfx:"hitSteel",each:e=>infect(h,e,ab,{quiet:i>0})})}}})}
/* the first of the ninety-nine. He has a beard and opinions about marching */
const ELD={id:"dk_eldest",name:"The Eldest Brother",school:"hollow"};
function eldest(h){
 const p=spot(h.x-sin(h.face)*2,h.z-cos(h.face)*2,.8),dm=W.drummer(),up=dm.update,x=solid("dk elder",ELDER);dm.root.add(x);x.position.set(0,0,0);x.rotation.set(0,0,0);x.scale.setScalar(1);x.visible=true;dm.update=(dt,e)=>{up.call(dm,dt,e);dm.root.scale.setScalar(1.75);x.position.y=dm.root.children[0].position.y;x.rotation.z=dm.root.children[0].rotation.z};
 sfx("artDrum",{pitch:.6});sfx("root",{pitch:.6});rubble(p.x,p.z,9,3.6,.8);fx("ring",p.x,p.z,2.6,{school:"hollow",dur:.45});fx("ground",p.x,p.z,1.7,{school:"steel",dur:4});
 const e=C.minion({name:"Eldest Brother",x:p.x,z:p.z,face:h.face,hp:400,maxHp:400,speed:5.6,r:.62,h:2.6,mass:6,untargetable:true,model:dm,ai(e,dt){e.wait=(e.wait??.8)-dt;/* he never stands in front of his little brother */const w=NB.dist(e,h);if(w<2.3){const a=w>.05?NB.ang(h,e):h.face+PI/2;e.x+=sin(a)*5*dt;e.z+=cos(a)*5*dt}const t=C.nearest("hero",e.x,e.z,11);if(!t||NB.dist(e,h)>12){if(NB.dist(e,h)>3)C.moveTo(e,h.x-sin(h.face)*2,h.z-cos(h.face)*2);else C.halt(e);return}
  const d=NB.dist(e,t)-t.r-e.r;e.face=NB.turn(e.face,NB.ang(e,t),7*dt);/* round to the far side of the foe or to its flank */const q=NB.ang(h,t)+(e.side||(e.side=NB.chance(.5)?1:-1))*1.15,R0=t.r+e.r+.7;if(d>1.3)C.moveTo(e,t.x+sin(q)*R0,t.z+cos(q)*R0);else C.halt(e);if(d<=1.6){if(e.wait<=0){e.wait=1.6;e.model.hit(.6);C.after(.34,()=>{if(!e.alive||e.gone)return;const r=3*area(h);sfx("artDrum",{pitch:.62,vol:1.1});sfx("woodfish",{pitch:.4,vol:.8});fx("ring",e.x,e.z,r,{school:"hollow",dur:.34,fill:true});fx("ground",e.x,e.z,1.4,{school:"steel",dur:2});light(e.x,1.8,e.z,"hollow",24,.22,8);shake(.14);for(const q of C.circle("hero",e.x,e.z,r))C.damage(e,q,LZ.elder,{school:"hollow",ability:ELD,kind:"minion",knock:5})})}}}});
 return e}

/* ================= the second half of his page: helpers ================= */
const me=()=>{const h=NB.hero;return h&&h.cls==="deathknight"&&h.alive?h:null},rank=NB.rank,own=(e,h)=>e.src===h&&e.tgt.team==="foe"&&R().direct(e),men=h=>(h.vars.men||[]).filter(e=>e.alive&&!e.gone),near=(h,x,z,r)=>C.circle("hero",x,z,r*area(h));
const val=(id,k="a")=>{const n=rank(id);if(!n)return 0;const q=NB.builds.deathknight.nodes.find(d=>d.id===id).v[k];return q[0]+q[1]*(n-1)};
/* damage of a node that has no button of its own; it sets nothing else off */
const extra=(h,t,n,o)=>C.damage(h,t,n,Object.assign({school:"hollow",kind:"second"},o));
[["dk_cash",{name:"Straight to the Cashier",desc:"Paid Back is free and hits harder.",glyph:"coin",school:"hollow",harmful:false,dur:5}],
 ["dk_host",{name:"Standing In",desc:"Takes a part of the blows meant for somebody else.",glyph:"chain",school:"hollow",dur:5}],
 ["dk_bill",{name:"The Whole Bill",desc:"Your next Paid Back presents it.",glyph:"ledger",school:"hollow",harmful:false,dur:99}],
 ["dk_tail",{name:"Tailwind",desc:"Your next hit calls lightning.",glyph:"wing",school:"gale",harmful:false,dur:2.5}],
 ["dk_eye",{name:"The Eye of the Storm",desc:"You attack faster. The storm grows while you keep hitting.",glyph:"stormeye",school:"gale",harmful:false,dur:99,maxStacks:5,stackMods:true,mods:{haste:1.03}}],
 ["dk_family",{name:"The Family Is Here",desc:"Your next E calls all brothers.",glyph:"drum",school:"hollow",harmful:false,dur:99}]].forEach(([i,d])=>NB.defStatus(i,d));

/* one foe has to stand in for him; the chain shows which one */
function hostage(h,t){
 for(const e of NB.ents)if(e!==t&&C.has(e,"dk_host"))C.cleanse(e,"dk_host");C.status(t,"dk_host",{src:h,dur:5});sfx("chainGhost",{pitch:1.1});fx("ring",t.x,t.z,1.6,{school:"gale",dur:.35});if(t===h.vars.host&&h.vars.hostOn)return;h.vars.host=t;h.vars.hostOn=true;const c=chain();
 prop({dur:30,drop(){c.drop();h.vars.hostOn=false},update(){const e=h.vars.host;if(!h.alive||!e.alive||e.gone||!C.has(e,"dk_host"))return false;const p=grip(h);c.set(p.x,p.y,p.z,e.x,(e.y||0)+(e.h||1.8)*.6,e.z,.12)}})}
/* the bill: a page that gets longer with everything he takes, and at last a lid that everybody knows */
const BILL=()=>[[box(.62,1.5,.03),"#f0e2ba",{glow:.3,grad:0}],...[0,1,2,3,4,5].map(i=>[box(.44-(i%3)*.09,.05,.04),i===5?"#8a1f3a":"#2b2648",{p:[-(i%3)*.045,.55-i*.2,0],grad:0}]),[cyl(.07,.07,.76,8),"#a5834e",{p:[0,.78,0],r:[0,0,PI/2]}],[cyl(.07,.07,.76,8),"#a5834e",{p:[0,-.78,0],r:[0,0,PI/2]}]];
function billReady(h){if(C.has(h,"dk_bill"))return;C.status(h,"dk_bill",{src:h,dur:99});const m=solid("dk bill",BILL);sfx("ledger",{pitch:.6,vol:1.2});sfx("page",{pitch:.7});fx("ring",h.x,h.z,2.4,{school:"hollow",dur:.4});
 prop({dur:999,drop(){give("dk bill",m)},update(dt,o){if(!h.alive||!C.has(h,"dk_bill"))return false;const u=ease(one(o.t/.35)),a=h.model.root.rotation.y+PI;m.position.set(h.x+sin(a)*1.05,1.95+.06*sin(o.t*3),h.z+cos(a)*1.05);m.rotation.set(-.12,a+PI,.05*sin(o.t*2));m.scale.set(.85,.85*u+.01,.85)}})}
function presentBill(h,ab){C.cleanse(h,"dk_bill");h.vars.bill=0;const w=C.nearest("hero",h.x,h.z,9),q=w?NB.ang(h,w):h.face,x=h.x+sin(q)*3,z=h.z+cos(q)*3,r=4.2*area(h),m=solid("dklid",W.LID);let hitN=false;sfx("swingHeavy",{pitch:.5});fx("ring",x,z,r,{school:"hollow",dur:.4});
 prop({dur:1.1,drop(){give("dklid",m)},update(dt,o){const f=one((o.t-.06)/.3),e=one((o.t-.75)/.35),b=o.t>.36?.3*Math.abs(sin((o.t-.36)*18))*Math.exp(-(o.t-.36)*9):0;m.position.set(x,.05+5.6*(1-f*f*f)+b-1.2*e,z);m.rotation.set(-.4*(1-f),h.face,.2*(1-f));m.scale.setScalar(1.6*area(h)*Math.min(1,.2+o.t*8));
  if(f>=1&&!hitN){hitN=true;if(!h.alive)return false;sfx("slam",{pitch:.55,vol:1.4});sfx("woodfish",{pitch:.3,vol:1.3});rubble(x,z,14,6.5,.9);fx("explode",x,z,r,{school:"hollow",dur:.5});fx("ring",x,z,r*1.2,{school:"steel",dur:.45});fx("ground",x,z,3.4,{school:"steel",dur:5});light(x,1.6,z,"hollow",55,.4,13);NB.hitstop(.09);NB.render.shake(.2);
   for(const e of C.circle("hero",x,z,r)){extra(h,e,val("pf14","b"),{crit:-9,knock:5,from:{x,z},ability:null});if(!e.boss&&e.alive)C.status(e,"stun",{src:h,dur:1})}C.heal(h,h,h.maxHp*.3,{});fx("heal",h);sfx("heal",{pitch:.7})}}})}
/* what Paid Back costs right now */
const price=h=>{const a=h.abs[4],d=Object.getOwnPropertyDescriptor(a,"cost");if(d&&d.get)return;const full=a.cost;Object.defineProperty(a,"cost",{configurable:true,enumerable:true,get:()=>C.has(h,"dk_cash")||rank("pf13")>2&&h.hp<h.maxHp*.5?0:full})};
const damaged=(h,n)=>{if(!rank("pf14")||C.has(h,"dk_bill"))return;h.vars.bill=(h.vars.bill||0)+n;if(h.vars.bill>=hp(h,val("pf14")))billReady(h)};

/* the storm that has him in its middle */
function eye(h){if(h.vars.eyeOn)return;h.vars.eyeOn=true;const m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3});let k=0,n=.5,z=1,tk=0;prop({dur:9999,drop(){m.material.opacity=.6;give("dktwist",m);h.vars.eyeOn=false},update(dt,o){
  const s=h.alive&&C.has(h,"dk_eye"),q=s?s.stacks:0;k=lerp(k,q/5,Math.min(1,dt*4));if(!q&&k<.03||!h.alive)return false;const r=3.1*area(h)*(.45+.55*k);m.position.set(h.x,(h.y||0)+.03,h.z);m.rotation.set(0,-o.t*(4+5*k),0);m.scale.set(r+.01,.55+.55*k,r+.01);m.material.opacity=.1+.16*k;
  if((tk-=dt)<=0){tk=.22;const a=NB.rand(TAU);fx("burst",h.x+sin(a)*r,.4,h.z+cos(a)*r,{school:q>4?"gale":"rime",n:3,speed:2.5,size:.17,up:1.5})}
  if((n-=dt)<=0&&q){n=.5;const l=C.circle("hero",h.x,h.z,r);for(const e of l){extra(h,e,5*q,{school:"gale",ability:null});C.status(e,"chill",{src:h,dur:1.2})}}
  if((z-=dt)<=0&&q>4){z=1.2;const t=C.nearest("hero",h.x,h.z,7);if(t){strike(t.x,t.z,.9);sfx("beam",{pitch:1.2,vol:.5});extra(h,t,val("ts14","b"),{school:"gale",ability:null,knock:2})}}}})}
/* three splinters of ice out of one cold foe */
function crack(h,t,n){let l=near(h,t.x,t.z,6).filter(e=>e!==t).sort((a,b)=>NB.dist(a,t)-NB.dist(b,t)).slice(0,3);if(!l.length)l=[t];const x0=t.x,z0=t.z;sfx("frost",{pitch:1.4,vol:.6});fx("burst",x0,1.2,z0,{school:"rime",n:14,speed:7,size:.2,up:2});
 l.forEach((e,i)=>{const m=solid("dk ice",HAIL),self=e===t,s=.16+.03*i;prop({dur:s,drop(){give("dk ice",m);if(!e.alive||e.gone||!h.alive)return;extra(h,e,n,{school:"rime",knock:2});if(e.alive)C.status(e,"chill",{src:h,dur:3});fx("burst",e.x,1.1,e.z,{school:"rime",n:9,speed:5,size:.18,up:2})},update(dt,o){const k=one(o.t/s);m.position.set(lerp(x0,e.x,k),1.2+sin(k*PI)*(self?2:.5),lerp(z0,e.z,k));m.rotation.set(o.t*25,i,o.t*18);m.scale.setScalar(2.1)}})})}
/* every soldier beats his drum on the same beat, and the eldest beats loudest */
function together(h,l,n,ill){sfx("warDrum",{pitch:1.05,vol:.9});l.forEach((e,i)=>C.after(.02*i,()=>{if(!e.alive||e.gone)return;const big=e.r>.5,r=(big?3.4:2.7)*area(h);e.model.hit(.42);C.after(.2,()=>{if(!e.alive||e.gone||!h.alive)return;sfx("artDrum",{pitch:big?.6:.9+.05*i,vol:.8});fx("ring",e.x,e.z,r,{school:"hollow",dur:.32,fill:true});fx("burst",e.x,.4,e.z,{school:"gale",n:8,speed:4,size:.18,up:4});for(const t of C.circle("hero",e.x,e.z,r)){C.damage(e,t,big?n*1.5:n,{school:"hollow",ability:W.MANAB,kind:"minion",knock:2});if(ill&&t.alive)infect(h,t,null,{quiet:true})}})}))}
/* the family comes to visit: all of them, in rows of nine, through everything */
function reunion(h,ab){const a=h.face,s=sin(a),c=cos(a),L=19,WD=8.5*area(h),N=54,x0=h.x-s*4.5,z0=h.z-c*4.5,met=new Set(),im=inst("dkbro54","dkbro",W.BROTHER,N),D=.95,dmg=val("nd14","b");let tk=0;sfx("bullCharge",{pitch:.8,vol:1.2});sfx("warDrum",{pitch:.8,vol:1.2});fx("ring",h.x,h.z,4,{school:"hollow",dur:.5});h.inv=Math.max(h.inv,.4);
 prop({dur:D+.12,drop(){give("dkbro54",im)},update(dt,o){const f=o.t/D*(L+7);for(let i=0;i<N;i++){const row=i/9|0,col=i%9,u=(col-4)/4*WD*.48+.3*sin(i*5.3),d=f-row*1.35-Math.abs(col-4)*.25+.4*sin(i*3.1),g=clamp(Math.min(d+.6,L-d)*.9,0,1);set(im,i,x0+s*d+c*u,.08+.3*Math.abs(sin(o.t*15+i*1.7)),z0+c*d-s*u,.22,a,.1*sin(o.t*15+i),1.12*g+.001)}im.instanceMatrix.needsUpdate=true;
  if((tk-=dt)<=0){tk=.06;const u=NB.rand(-WD/2,WD/2),d=Math.min(f,L);fx("burst",x0+s*d+c*u,.3,z0+c*d-s*u,{school:"hollow",n:7,speed:5,size:.24,up:3})}
  if(!h.alive)return;for(const e of C.line("hero",x0,z0,a,Math.min(L,f+.6),WD))if(!met.has(e)){if(!met.size){NB.hitstop(.06);NB.render.shake(.2);sfx("slam",{pitch:.8})}met.add(e);extra(h,e,dmg,{crit:-9,knock:12,from:{x:x0,z:z0},ability:null});if(e.alive)infect(h,e,ab)}}})}
const blows=h=>{if(!rank("nd14")||C.has(h,"dk_family"))return;h.vars.beatsN=(h.vars.beatsN||0)+1;if(h.vars.beatsN>=val("nd14"))family(h)};
function family(h){if(C.has(h,"dk_family"))return;h.vars.beatsN=0;C.status(h,"dk_family",{src:h,dur:99});sfx("artDrum",{pitch:.6,vol:1.2});sfx("gong",{pitch:.9,vol:.7});fx("ring",h.x,h.z,3.2,{school:"hollow",dur:.5});
 /* four of them are early and look over his shoulder */
 const im=inst("dkbro4","dkbro",W.BROTHER,4);prop({dur:999,drop(){give("dkbro4",im)},update(dt,o){if(!h.alive||!C.has(h,"dk_family"))return false;const u=ease(one(o.t/.4)),f=h.model.root.rotation.y+PI;for(let i=0;i<4;i++){const a=f+(i-1.5)*.5;set(im,i,h.x+sin(a)*1.9,-1.3*(1-u)+.08*Math.abs(sin(o.t*5+i)),h.z+cos(a)*1.9,.04,f+PI,.05*sin(o.t*3+i),.72*u+.001)}im.instanceMatrix.needsUpdate=true}})}
/* soldiers: what happens when one leaves */
NB.on("dkSoldier",({h,e})=>{if(!rank("nd9")||!h||!h.alive)return;const r=2.6*area(h),x=e.x,z=e.z;fx("explode",x,z,r,{school:"hollow",dur:.4});fx("ring",x,z,r,{school:"gale",dur:.32});rubble(x,z,5,3.5,.5);sfx("artDrum",{pitch:.75,vol:1.1});for(const t of C.circle("hero",x,z,r)){extra(h,t,val("nd9"),{knock:5,from:{x,z}});if(t.alive)infect(h,t,null,{quiet:true})}});
NB.on("damage",e=>{const h=me();if(!h)return;if(e.kind==="minion"&&e.ability&&(e.ability.id==="dk_soldier"||e.ability.id==="dk_eldest")&&e.tgt.team==="foe")blows(h)});
/* the storm brings somebody along, or somebody from below reaches up. p: the middle of the storm, l: who stands in it */
function weatherWork(h,p,r,l,w,dt,ab){
 if(rank("nd11")&&(w.men=(w.men??.9)-dt)<=0){w.men=2.2;if(w.n===undefined)w.n=0;if(w.n++<3){const a=NB.rand(TAU),x=p.x+sin(a)*r*.5,z=p.z+cos(a)*r*.5,e=enlist(h,x,z,10);if(e){fx("beam",x,5,z,x,.3,z,{school:"gale",w:.3,dur:.22});fx("column",x,z,{school:"hollow",dur:.4,r:.6});e.wait=.1;for(const t of C.circle("hero",x,z,2*area(h)))extra(h,t,200,{knock:3,from:{x,z}})}else for(const m of men(h))m.life=Math.max(m.life||0,8)}}
 if(rank("nd12")&&(w.hand=(w.hand??.5)-dt)<=0&&l.length){w.hand=.8;const t=l.filter(e=>!C.has(e,"root"))[0]||l[NB.rand(l.length)|0];if(!t||!t.alive)return;const m=solid("dkhand",W.HAND),x=t.x,z=t.z,a=NB.rand(TAU);sfx("bone",{pitch:.7,vol:.9});sfx("root",{pitch:1.1,vol:.7});rubble(x,z,5,2.5,.45);extra(h,t,val("nd12"),{ability:ab});if(t.alive)C.control(t,"root",1.6,{src:h});
  prop({dur:1.7,drop(){give("dkhand",m)},update(dt,o){const u=ease(one(o.t/.14)),e=one((o.t-1.4)/.3),q=t.alive&&!t.gone?t:{x,z};m.position.set(q.x-sin(a)*.45,-1.9+1.45*u-1.8*e*e,q.z-cos(a)*.45);m.rotation.set(.35,a,.05*sin(o.t*16));m.scale.setScalar(.95)}})}}

/* ---------------- the page ---------------- */
const slotOf=e=>e.ability&&e.ability.slot,slowed=t=>C.mod(t,"speed")<.99||C.has(t,"freeze");
NB.builds.deathknight={
 skills:[
  {id:"lz_up",kind:"control",name:"Now Up There",icon:{glyph:"chain",school:"gale"},school:"gale",cd:14,range:5,lock:.48,wind:.2,move:.2,keepFace:true,anim:"hoist",
   desc:`Little clouds lift foes near you on chains for ${LZ.hang} seconds.\nKings only stagger.`,use(h,aim,ab){upThere(h,ab)}},
  {id:"lz_coat",kind:"self",name:"Under My Own Wings",icon:{glyph:"wing",school:"gale"},school:"gale",cd:18,range:0,lock:.36,wind:.14,move:.5,keepFace:true,anim:"cloak",
   desc:`For ${LZ.cloak} seconds you take 40% less damage.\nYour runes come back twice as fast.`,use(h,aim,ab){coat(h,ab)}},
  {id:"lz_rain",kind:"weaken",name:"Grave Weather",icon:{glyph:"cloud",school:"rime"},school:"rime",cd:15,range:8,lock:.5,wind:.26,move:.3,anim:"weather",
   desc:`A storm follows foes for ${LZ.rain} seconds and makes them slow.\nThey deal 25% less damage and take 15% more.`,use:weather}],
 paths:[
  {id:"debt",name:"Paid in Full",glyph:"heart",school:"ember",line:"Every wound is a loan, and he collects."},
  {id:"storms",name:"Two Storms",glyph:"bolt",school:"rime",line:"One wing freezes them, the other wing strikes them."},
  {id:"drums",name:"Ninety-Nine Drums",glyph:"drum",school:"hollow",line:"He never fights alone. He has a large family."}],
 bonds:[
  {name:"Rounding Up",icon:{glyph:"heart",school:"hollow"},v:{a:[.05,0]},desc:"Every third rune you use heals you for {a%} of your health.",tick(dt,v,b){const h=me();if(!h)return;const n=h.vars.paidRunes||0;if(b.last===undefined||n<b.last)b.last=n;if(n-b.last<3)return;b.last+=3;C.heal(h,h,hp(h,v.a),{quiet:true});fx("burst",h.x,1.3,h.z,{school:"verdant",n:10,speed:3,size:.17,up:2.5});sfx("heal",{pitch:1,vol:.5})}},
  {name:"A Parting Shock",icon:{glyph:"bolt",school:"gale"},v:{a:[80,0]},desc:"When you dash, lightning strikes up to three foes you leave behind for {a#} each.",on:{dash(e,v,b){const h=me();if(!h||e.h!==h||!R().ready(b,.5))return;const x=h.x,z=h.z;C.circle("hero",x,z,3.2).slice(0,3).forEach((t,i)=>C.after(.08+.05*i,()=>{if(!t.alive||t.gone)return;strike(t.x,t.z,.7);sfx("beam",{pitch:1.3+.1*i,vol:.5});R().hit(b,t,v.a,"gale",{knock:3})}))}}},
  {name:"A Cousin Helps Out",icon:{glyph:"bone",school:"hollow"},v:{a:[9,0]},desc:"Every Paid Back also raises a drum soldier. He stays for {a#} seconds.",on:{ability(e,v){const h=me();if(h&&e.h===h&&e.a.slot===4)C.after(.3,()=>{if(h.alive)enlist(h,h.x-sin(h.face+.7)*1.8,h.z-cos(h.face+.7)*1.8,v.a)})}}}],
 nodes:[
  {id:"pf1",path:0,row:1,name:"Better Interest",icon:{glyph:"heart",school:"ember"},max:2,v:{a:[.28,.2]},desc:"Paid Back heals {a%} more.",mods(m,v){m.dkBack=(m.dkBack||0)+v.a}},
  {id:"pf2",path:0,row:1,name:"It Goes on the List",icon:{glyph:"ledger",school:"hollow"},max:1,v:{a:[8,0]},desc:"You gain {a#} Thunder every time a foe hits you.",on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&e.src.team==="foe"&&e.kind!=="dot"&&R().ready(b,.3)){C.gain(v.a);fx("burst",NB.hero.x,1.5,NB.hero.z,{school:"hollow",n:5,speed:3,size:.14,up:2})}}}},
  {id:"pf3",path:0,row:2,slot:4,name:"Everybody Owes Something",icon:{glyph:"drop",school:"ember"},max:1,desc:`Paid Back now drains all foes near you ${LZ.sips} times for ${num(LZ.sip)}. You can walk meanwhile.\nIt heals as much as before.`,
   change(ab){ab.name="Everybody Owes Something";ab.icon={glyph:"drop",school:"ember"};ab.range=4.5;ab.desc=`Use ${W.HIT.cost} Thunder. Drain all foes near you ${LZ.sips} times for ${num(LZ.sip)}.\nHeals ${part(W.BACK)} of the damage you took in the last 5 seconds, at least ${part(W.LEAST)} of your health.`;ab.wind=.12;ab.lock=.4;ab.move=.7;ab.keepFace=true;ab.anim="collect";ab.use=(h,aim,a)=>collect(h,a)}},
  {id:"pf4",path:0,row:2,name:"Room for One More Wound",icon:{glyph:"shield",school:"ember"},max:2,v:{a:[45,40]},desc:"Gain {a#} health.",maxHp:v=>v.a},
  {id:"pf5",path:0,row:3,pick:"a",slot:7,name:"Nothing Is Wasted",icon:{glyph:"wing",school:"verdant"},max:1,desc:"When Under My Own Wings ends, you heal half of the damage it stopped.",on:{damage(e){const h=NB.hero;if(e.tgt===h&&h.vars.coat&&C.has(h,"dk_cloak")){h.vars.coat.saved+=e.amount*.667;h.vars.coat.hit=1}}}},
  {id:"pf6",path:0,row:3,pick:"a",slot:7,name:"Do Not Touch the Bird",icon:{glyph:"bolt",school:"ember"},max:1,desc:`Whoever hits you under your wings takes ${num(LZ.shock)} and is stunned for 1 second.`,on:{damage(e,v,b){const h=NB.hero,s=e.src;if(e.tgt!==h||!s||s.team!=="foe"||!s.alive||e.kind==="dot"||!C.has(h,"dk_cloak")||!R().readyOn(b,s,1))return;if(h.vars.coat)h.vars.coat.hit=1;arc(h,s,.3);strike(s.x,s.z,.8);sfx("beam",{pitch:1.3,vol:.6});R().hit(b,s,LZ.shock,"gale",{knock:5});C.control(s,"stun",1,{src:h})}}},
  {id:"pf9",path:0,row:4,name:"It All Adds Up",icon:{glyph:"ledger",school:"ember"},max:2,v:{a:[.06,.04]},desc:"Down He Comes deals {a%} more damage for every 4% of your health you lost in the last 5 seconds, up to 5 times.",
   on:{preDamage(e,v,b){const h=me();if(!h||!own(e,h)||slotOf(e)!==1)return;const n=Math.min(5,Math.floor(W.hurtOf(h)/hp(h,.04)));if(!n)return;e.amount*=1+v.a*n;if(R().ready(b,.3))fx("burst",e.tgt.x,1.3,e.tgt.z,{school:"hollow",n:4+3*n,speed:5+n,size:.18,up:2})}}},
  {id:"pf10",path:0,row:4,name:"Keep the Change",icon:{glyph:"coin",school:"radiant"},max:1,v:{a:[.3,0]},desc:"Healing that finds you at full health is not lost. It becomes a shield, up to {a%} of your health.",
   on:{heal(e,v,b){const h=me();if(!h||e.tgt!==h)return;const n=e.amount-e.real;if(!(n>.5)||h.shield>=hp(h,v.a))return;C.shield(h,n,hp(h,v.a));if(R().ready(b,.6)){fx("ring",h.x,h.z,1.5,{school:"gale",dur:.3});sfx("coin",{pitch:1.1,vol:.6})}}}},
  {id:"pf7",path:0,row:5,slot:1,name:"The Dead Pay Too",icon:{glyph:"palm",school:"ember"},max:1,desc:`Every foe Down He Comes hits heals you for ${part(LZ.back)} of your health, up to 5 foes.`,
   change(ab){ab.desc+=`\nEvery foe it hits heals you for ${part(LZ.back)} of your health.`;after(ab,(h,p,a,l)=>{if(!l.length)return;l.slice(0,5).forEach((e,i)=>C.after(.05+i*.03,()=>seekBlood(h,e.x,e.z)));C.after(.28,()=>{if(h.alive){C.heal(h,h,hp(h,LZ.back)*Math.min(5,l.length),{ability:a});fx("burst",h.x,1.3,h.z,{school:"verdant",n:8,speed:3,size:.16,up:2.5})}})})}},
  {id:"pf11",path:0,row:6,pick:"b",slot:2,name:"Straight to the Cashier",icon:{glyph:"door",school:"ember"},max:1,v:{a:[.5,0]},start:price,desc:"When your Q skill hits a foe, Paid Back is ready at once, costs nothing for 5 seconds and deals {a%} more damage.",
   change(ab,v){ab.desc+=`\nThen Paid Back is ready, free, and deals ${Math.round(v.a*100)}% more damage.`},
   on:{damage(e,v,b){const h=me();if(!h||!own(e,h)||slotOf(e)!==2||!R().ready(b,1))return;C.status(h,"dk_cash",{src:h,dur:5});h.abs[4].cdT=0;sfx("coin",{pitch:.9});fx("ring",h.x,h.z,2,{school:"hollow",dur:.35})},
    ability(e){const h=me();if(h&&e.h===h&&e.a.slot===4&&C.has(h,"dk_cash")){h.vars.cashAt=NB.time;C.after(.04,()=>C.cleanse(h,"dk_cash"))}},preDamage(e,v){const h=me();if(h&&e.src===h&&slotOf(e)===4&&NB.time-(h.vars.cashAt??-9)<2.3)e.amount*=1+v.a}}},
  {id:"pf12",path:0,row:6,pick:"b",slot:2,name:"Somebody Else Pays",icon:{glyph:"chain",school:"ember"},max:1,v:{a:[.5,0]},desc:"The foe you pull with your Q skill has to stand in for you for 5 seconds. {a%} of every blow at you hits it instead, five times as hard.",
   change(ab,v){ab.desc+=`\nFor 5 seconds ${Math.round(v.a*100)}% of every blow at you hits the foe you pulled instead.`},
   on:{damage(e,v,b){const h=me();if(!h||!own(e,h)||slotOf(e)!==2||!e.tgt.alive||!R().ready(b,1))return;hostage(h,e.tgt)},
    preDamage(e,v,b){const h=me();if(!h||e.tgt!==h||!(e.amount>0)||e.kind==="dot")return;const t=h.vars.host;if(!t||!t.alive||t.gone||!C.has(t,"dk_host"))return;const n=e.amount*v.a;e.amount-=n;if(!R().ready(b,.12,"pay"))return;arc(h,t,.24,"hollow");fx("burst",t.x,1.3,t.z,{school:"hollow",n:9,speed:5,size:.18});sfx("chain",{pitch:1.1,vol:.7});C.after(.03,()=>{if(t.alive)R().hit(b,t,n*5,"hollow",{knock:2})})}}},
  {id:"pf13",path:0,row:7,need:"pf1",slot:4,name:"With a Receipt",icon:{glyph:"book",school:"ember"},max:3,v:{a:[2.2,1.1]},desc:"What Paid Back gives you, all foes near you lose too: {a%} of the healing as damage.\nRank 3: below half health it costs no Thunder.",
   start:price,
   on:{heal(e,v,b){const h=me();if(!h||e.tgt!==h||!e.ability||e.ability.slot!==4||!(e.amount>1))return;const l=near(h,h.x,h.z,5);if(!l.length)return;fx("ring",h.x,h.z,5*area(h),{school:"hollow",dur:.35,fill:true});sfx("ledger",{pitch:1.1,vol:.7});for(const t of l){arc(h,t,.16,"hollow");R().hit(b,t,e.amount*v.a,"hollow",{knock:3})}}}},
  {id:"pf8",path:0,row:8,pick:"c",name:"The Hundredth Son Stays",icon:{glyph:"crown",school:"ember"},max:1,v:{a:[.015,0]},desc:`Once in every room a deadly blow does not kill you.\nFor ${LZ.deny} seconds you cannot die, and each hit heals you for {a%} of your health.`,
   on:{lethal(l,v,b){const h=NB.hero;if(l.prevent)return;if(C.has(h,"dk_deny")){l.prevent=true;return}if(b.used===NB.room)return;b.used=NB.room;l.prevent=true;deny(h)},
    damage(e,v,b){const h=NB.hero;if(e.src!==h||e.tgt.team!=="foe"||e.kind==="dot"||!C.has(h,"dk_deny")||!R().ready(b,.12,"sip"))return;C.heal(h,h,hp(h,v.a),{quiet:true});seekBlood(h,e.tgt.x,e.tgt.z)}}},
  {id:"pf14",path:0,row:8,pick:"c",slot:4,name:"The Whole Bill",icon:{glyph:"ledger",school:"radiant"},max:1,v:{a:[.3,0],b:[900,0]},desc:"Every wound goes on a bill. When you have lost {a%} of your health, your next Paid Back presents it: a coffin lid falls on all foes in front of you for {b#} and stuns them, and you heal 30% of your health.\nThe ultimate fills the bill.",
   change(ab,v){ab.desc+=`\nAfter ${part(v.a)} of your health is lost, a coffin lid falls too: ${num(v.b)} damage, and you heal 30%.`},
   on:{damage(e){const h=me();if(h&&e.tgt===h&&e.dealt>0)damaged(h,e.dealt)},ability(e){const h=me();if(!h||e.h!==h)return;if(e.a.slot===4&&C.has(h,"dk_bill"))presentBill(h,e.a);if(e.a.slot===5)C.after(1.4,()=>{if(h.alive)billReady(h)})}}},
  {id:"ts1",path:1,row:1,name:"Wind in the Better Wing",icon:{glyph:"wing",school:"gale"},max:2,v:{a:[.08,.07]},desc:"You attack {a%} faster.",mods(m,v){m.haste+=v.a}},
  {id:"ts2",path:1,row:1,name:"Cold Bronze",icon:{glyph:"staff",school:"rime"},max:1,desc:"Down He Comes slows foes for 3 seconds.",on:{damage(e){if(e.src===NB.hero&&slotOf(e)===1&&e.kind!=="dot"&&e.kind!=="boon"&&e.tgt.team==="foe"&&e.tgt.alive&&!C.has(e.tgt,"chill")){C.status(e.tgt,"chill",{src:NB.hero,dur:3});fx("burst",e.tgt.x,1,e.tgt.z,{school:"rime",n:8,speed:4,size:.18,up:2})}}}},
  {id:"ts3",path:1,row:2,slot:2,name:"Everybody Down Here",icon:{glyph:"fan",school:"rime"},max:1,desc:`Come Down Here becomes a cold wind. It pulls every foe in front to your feet: ${num(LZ.drag)} damage.\nThey freeze for ${LZ.dragIce} seconds and stay slowed for 4.`,
   change(ab){ab.name="Everybody Down Here";ab.icon={glyph:"fan",school:"rime"};ab.school="rime";ab.range=8;ab.desc=`A cold wind pulls every foe in front to your feet: ${num(LZ.drag)} damage.\nThey freeze for ${LZ.dragIce} seconds and stay slowed for 4.`;ab.anim="scoop";ab.wind=.14;ab.lock=.52;ab.use=scoop}},
  {id:"ts4",path:1,row:2,name:"Slow Birds Get Eaten",icon:{glyph:"shard",school:"rime"},max:2,v:{a:[.11,.08]},desc:"Deal {a%} more damage to slowed or frozen foes.",on:{preDamage(e,v){if(e.src===NB.hero&&e.tgt.team==="foe"&&slowed(e.tgt))e.amount*=1+v.a}}},
  {id:"ts5",path:1,row:3,pick:"a",slot:8,name:"Hail, Naturally",icon:{glyph:"cloud",school:"rime"},max:1,desc:`Hail falls in Grave Weather and deals ${num(LZ.hail*2)} damage a second.`},
  {id:"ts6",path:1,row:3,pick:"a",slot:8,name:"The First Frost",icon:{glyph:"hourglass",school:"rime"},max:1,desc:`Foes who stand in Grave Weather for ${LZ.cold} seconds freeze for ${LZ.frost} seconds.`},
  {id:"ts9",path:1,row:4,name:"Cold Things Crack",icon:{glyph:"glass",school:"rime"},max:2,v:{a:[60,35]},desc:"Down He Comes breaks three splinters of ice off a slowed or frozen foe. They fly at foes nearby, deal {a#} each and slow them.",
   on:{damage(e,v,b){const h=me();if(!h||!own(e,h)||slotOf(e)!==1||!slowed(e.tgt)||!R().ready(b,.35))return;const t=e.tgt;C.after(.05,()=>crack(h,t,v.a))}}},
  {id:"ts10",path:1,row:4,name:"Tailwind",icon:{glyph:"wing",school:"hollow"},max:1,v:{a:[160,0]},desc:"After a dash, your next hit calls lightning down on the foe. It deals {a#} and stuns for half a second.",
   on:{dash(e){const h=me();if(h&&e.h===h)C.status(h,"dk_tail",{src:h,dur:2.5})},damage(e,v,b){const h=me();if(!h||!own(e,h)||!e.tgt.alive||!C.has(h,"dk_tail"))return;C.cleanse(h,"dk_tail");const t=e.tgt;C.after(.05,()=>{if(!t.alive||t.gone)return;strike(t.x,t.z,1.2);sfx("procHit",{pitch:1.2,vol:.7});fx("ring",t.x,t.z,1.8,{school:"gale",dur:.3});R().hit(b,t,v.a,"gale",{knock:4});if(t.alive)C.status(t,"stun",{src:h,dur:.5})})}}},
  {id:"ts7",path:1,row:5,slot:1,name:"It Moves On",icon:{glyph:"spiral",school:"gale"},max:1,desc:`Down He Comes sends a small storm ahead.\nIt hits up to ${LZ.storms} times for ${num(LZ.storm)}.`,
   change(ab){ab.desc+=`\nA small storm runs on and hits up to ${LZ.storms} times for ${num(LZ.storm)}.`;after(ab,(h,p,a)=>littleStorm(h,h.face,a))}},
  {id:"ts11",path:1,row:6,pick:"b",slot:6,name:"Lightning Likes Chains",icon:{glyph:"bolt",school:"radiant"},max:1,v:{a:[80,0]},desc:"While foes hang on the chains of Now Up There, lightning runs through all of them twice a second and hits for {a#}. Kings are hit too.",
   change(ab,v){const use=ab.use;ab.desc+=`\nLightning runs through all of them twice a second for ${num(v.a)}.`;ab.use=function(h,aim,ab){use.call(this,h,aim,ab);const l=C.circle("hero",h.x,h.z,LZ.hangR*area(h));for(let i=0;i<5;i++)C.after(.4+.5*i,()=>{if(!h.alive)return;const k=l.filter(e=>e.alive&&!e.gone&&(e.boss||e.fixed||C.has(e,"dk_hang")));if(!k.length)return;sfx("beam",{pitch:1+.08*i,vol:.7});light(k[0].x,3,k[0].z,"gale",26,.2,10);k.forEach((e,j)=>{const n=k[(j+1)%k.length];if(n!==e)fx("beam",e.x,(e.y||0)+1.3,e.z,n.x,(n.y||0)+1.3,n.z,{school:"gale",w:.22,dur:.22});fx("burst",e.x,(e.y||0)+1.1,e.z,{school:"gale",n:7,speed:5,size:.18,up:1});extra(h,e,v.a,{school:"gale",ability:ab})})})}}},
  {id:"ts12",path:1,row:6,pick:"b",slot:6,name:"They Come Down as Hail",icon:{glyph:"shard",school:"gale"},max:1,v:{a:[220,0]},desc:"Foes freeze up there. When Now Up There drops them, they hit the ground for {a#}, stay frozen for 2 seconds, and slow all foes close by.",
   change(ab,v){const use=ab.use;ab.desc+=`\nThey fall for ${num(v.a)} and stay frozen for 2 seconds.`;ab.use=function(h,aim,ab){use.call(this,h,aim,ab);const l=[];C.after(.5,()=>{for(const e of C.foesOf("hero"))if(C.has(e,"dk_hang"))l.push(e)});C.after(LZ.hang+.32,()=>{if(!h.alive)return;for(const e of l){if(!e.alive||e.gone)continue;fx("explode",e.x,e.z,2,{school:"rime",dur:.4});fx("ground",e.x,e.z,1.5,{school:"rime",dur:3});extra(h,e,v.a,{school:"rime",ability:ab});if(e.alive)C.control(e,"freeze",2,{src:h});for(const q of near(h,e.x,e.z,2.6))if(!l.includes(q))C.status(q,"chill",{src:h,dur:3})}if(l.length)sfx("ctlFreeze",{pitch:.8})})}}},
  {id:"ts13",path:1,row:7,need:"ts9",name:"First the Frost, Then the Thunder",icon:{glyph:"hammer",school:"gale"},max:3,v:{a:[80,40]},desc:"Every fourth hit on slowed or frozen foes brings a bolt from the sky. It hits the foe and all close by for {a#}.\nRank 3: the bolt jumps to two more foes.",
   on:{damage(e,v,b){const h=me();if(!h||!own(e,h)||!slowed(e.tgt)||!R().ready(b,.07,"n"))return;b.k=(b.k||0)+1;if(b.k<4)return;b.k=0;const t=e.tgt;C.after(.08,()=>{if(!h.alive)return;const x=t.x,z=t.z,r=2*area(h);strike(x,z,1.35,{dur:.3});sfx("procHit",{pitch:1,vol:.8});fx("explode",x,z,r,{school:"gale",dur:.35});fx("ground",x,z,1.3,{school:"steel",dur:3});const l=C.circle("hero",x,z,r);for(const q of l)R().hit(b,q,v.a,"gale",{knock:4});
     if(rank("ts13")>2){let from={x,z};C.circle("hero",x,z,8).filter(q=>!l.includes(q)).slice(0,2).forEach((q,i)=>{const f=from;from=q;C.after(.08+.08*i,()=>{if(!q.alive)return;arc(f,q,.3);strike(q.x,q.z,.7);R().hit(b,q,v.a,"gale",{knock:3})})})}})}}},
  {id:"ts8",path:1,row:8,pick:"c",name:"Both Storms at Once",icon:{glyph:"crown",school:"gale"},max:1,desc:`When you are down to one rune or none, all of them come back. At most every ${LZ.wait} seconds.\nThen lightning jumps from your hits for a while: ${num(LZ.arc)} damage.`,
   tick(dt,v,b){const h=NB.hero;if(!h||!h.alive||!h.vars.runes)return;const n=full(h);if(n<=1&&b.last>1&&R().ready(b,LZ.wait))bothStorms(h);b.last=n},
   on:{damage(e,v,b){const h=NB.hero;if(e.src!==h||e.kind==="dot"||e.kind==="boon"||e.tgt.team!=="foe"||!C.has(h,"dk_both")||!R().ready(b,.35,"arc"))return;let from=e.tgt,k=0;const l=C.circle("hero",from.x,from.z,6).filter(q=>q!==e.tgt).sort((a,c)=>NB.dist(a,e.tgt)-NB.dist(c,e.tgt)).slice(0,3);if(!l.length)l.push(e.tgt);sfx("beam",{pitch:1.5,vol:.4});for(const t of l){const a={x:from.x,z:from.z};k++;C.after(.04*k,()=>{if(!t.alive)return;arc(a,t,.22);fx("burst",t.x,1.2,t.z,{school:"gale",n:6,speed:5,size:.16,up:2});R().hit(b,t,LZ.arc,"gale")});from=t}}}},
  {id:"ts14",path:1,row:8,pick:"c",name:"The Eye of the Storm",icon:{glyph:"stormeye",school:"rime"},max:1,v:{a:[.03,0],b:[95,0]},desc:"While you keep hitting, a storm grows round you, up to 5 steps. It hits and slows all foes in it, and each step makes you attack {a%} faster. It shrinks when you stop.\nFully grown, it also strikes foes with lightning for {b#}.",
   on:{damage(e,v,b){const h=me();if(!h||!own(e,h))return;b.idle=0;if(!R().ready(b,.55))return;const s=C.has(h,"dk_eye"),n=Math.min(5,(s?s.stacks:0)+1),q=C.status(h,"dk_eye",{src:h,dur:99});if(q)q.stacks=n;if(!s||n>s.stacks)fx("ring",h.x,h.z,1+n*.4,{school:"gale",dur:.25});eye(h)}},
   tick(dt,v,b){const h=me(),s=h&&C.has(h,"dk_eye");if(!s)return;b.idle=(b.idle||0)+dt;if(b.idle<2.5)return;b.idle=1.5;if(s.stacks>1)s.stacks--;else C.cleanse(h,"dk_eye")}},

  {id:"nd1",path:2,row:1,name:"A Worse Cold",icon:{glyph:"skull",school:"hollow"},max:2,v:{a:[.5,.4]},desc:"Your plague deals {a%} more damage.",mods(m,v){m.dkSick=(m.dkSick||0)+v.a}},
  {id:"nd2",path:2,row:1,name:"Two More Chairs",icon:{glyph:"bone",school:"hollow"},max:1,v:{a:[2,0]},desc:"You can have {a#} more drum soldiers.",mods(m,v){m.dkMen=(m.dkMen||0)+v.a}},
  {id:"nd3",path:2,row:2,slot:3,name:"The Drum Nobody Ordered",icon:{glyph:"drum",school:"hollow"},max:1,desc:`Something Going Round becomes a great drum. It beats ${LZ.beats} times for ${num(LZ.beat)}.\nEvery beat gives the plague. A soldier rises too.`,
   change(ab){ab.name="The Drum Nobody Ordered";ab.icon={glyph:"drum",school:"hollow"};ab.desc=`Use a rune. A drum beats ${LZ.beats} times for ${num(LZ.beat)} and gives the plague: ${num(W.PLAGUE)} a second.\nA drum soldier rises too.`;ab.anim="drumup";ab.wind=.16;ab.lock=.5;ab.use=greatDrum}},
  {id:"nd4",path:2,row:2,name:"They Practise at Night",icon:{glyph:"fist",school:"hollow"},max:2,v:{a:[1,.53]},desc:"Your soldiers hit {a%} harder.",mods(m,v){m.minion+=v.a}},
  {id:"nd5",path:2,row:3,pick:"a",slot:6,name:"Cold Air Up There",icon:{glyph:"cloud",school:"hollow"},max:1,desc:"Now Up There also gives your plague to every foe it lifts."},
  {id:"nd6",path:2,row:3,pick:"a",slot:6,name:"Brothers Hold the Rope",icon:{glyph:"rope",school:"hollow"},max:1,desc:`Now Up There also calls ${LZ.call} drum soldiers. They stay 12 seconds.`},
  {id:"nd9",path:2,row:4,name:"The Last Drum Roll",icon:{glyph:"drum",school:"ember"},max:2,v:{a:[140,70]},desc:"When a drum soldier falls or his time is up, his drum bursts. It deals {a#} to all foes close by and gives them the plague."},
  {id:"nd10",path:2,row:4,name:"Not Our Little Brother",icon:{glyph:"shield",school:"hollow"},max:1,v:{a:[4,0]},desc:"Once every {a#} seconds a drum soldier throws himself before a blow. It does nothing to you, and it is the end of him.",
   on:{preDamage(e,v,b){const h=me();if(!h||e.tgt!==h||!(e.amount>6)||e.kind==="dot"||!e.src||e.src.team!=="foe")return;const l=men(h).filter(m=>NB.dist(m,h)<9);if(!l.length||!R().ready(b,v.a))return;const m=l.sort((a,c)=>NB.dist(a,e.src)-NB.dist(c,e.src))[0],a=NB.ang(h,e.src),x=m.x,z=m.z;e.cancel=true;m.x=h.x+sin(a)*1;m.z=h.z+cos(a)*1;fx("beam",x,.9,z,m.x,.9,m.z,{school:"hollow",w:.3,dur:.2});fx("ring",m.x,m.z,1.6,{school:"gale",dur:.3});sfx("block",{pitch:.8});sfx("woodfish",{pitch:.5});C.after(.12,()=>{if(m.alive&&!m.gone)C.damage(e.src.alive?e.src:h,m,9999,{school:"steel",kind:"melee"})})}}},
  {id:"nd7",path:2,row:5,slot:1,name:"One Rises from the Plot",icon:{glyph:"bone",school:"gale"},max:1,desc:"Every second Down He Comes raises a drum soldier, even if nobody died.",change(ab){let n=0;ab.desc+="\nEvery second one raises a drum soldier.";after(ab,(h,p)=>{if(++n%2)return;C.after(.25,()=>{if(h.alive)enlist(h,p.x,p.z)})})}},
  {id:"nd11",path:2,row:6,pick:"b",slot:8,name:"It Rains Brothers",icon:{glyph:"cloud",school:"gale"},max:1,desc:"In Grave Weather three drum soldiers fall out of the clouds, one after the other. Each one lands on foes for 200 damage and fights for 10 seconds.",change(ab){ab.desc+="\nThree drum soldiers fall out of it."}},
  {id:"nd12",path:2,row:6,pick:"b",slot:8,name:"Open Graves",icon:{glyph:"hand",school:"hollow"},max:1,v:{a:[140,0]},desc:"Bone hands reach out of the wet ground in Grave Weather. Again and again one of them grabs a foe, deals {a#} and holds it for 1.6 seconds.",change(ab){ab.desc+="\nBone hands reach up and hold foes, one after the other."}},
  {id:"nd13",path:2,row:7,need:"nd9",name:"All Together Now",icon:{glyph:"cymbal",school:"hollow"},max:3,v:{a:[100,50]},desc:"Every 3 seconds all your soldiers beat their drums at the same time. Each drum hits all foes around it for {a#}.\nRank 3: the beat also gives the plague.",
   tick(dt,v,b){const h=me();if(!h||(b.t=(b.t??1)-dt)>0)return;const l=NB.ents.filter(e=>e.alive&&!e.gone&&e.minion&&(e.name==="Drum Soldier"||e.name==="Eldest Brother")&&C.nearest("hero",e.x,e.z,3.4));if(!l.length){b.t=.2;return}b.t=3;together(h,l,v.a,rank("nd13")>2)}},
  {id:"nd8",path:2,row:8,pick:"c",name:"The Eldest Brother",icon:{glyph:"crown",school:"hollow"},max:1,desc:`The eldest brother walks with you and never leaves.\nHis drum hits all foes around him for ${num(LZ.elder)}.`,
   tick(dt,v,b){const h=NB.hero;if(!h||!h.alive||!NB.room)return;if(b.e&&b.e.alive&&!b.e.gone){if(NB.dist(b.e,h)>16){const p=spot(h.x-sin(h.face)*2,h.z-cos(h.face)*2,.8);b.e.x=p.x;b.e.z=p.z}return}if(R().ready(b,1.2))b.e=eldest(h)}},
  {id:"nd14",path:2,row:8,pick:"c",slot:3,name:"The Family Reunion",icon:{glyph:"flags",school:"hollow"},max:1,v:{a:[20,0],b:[850,0]},desc:"Your soldiers count their blows. After {a#} of them, your next E skill calls the whole family. Ninety-nine brothers run through all foes ahead, deal {b#} and leave the plague behind.\nThe ultimate calls them too.",
   change(ab,v){ab.desc+=`\nAfter ${num(v.a)} blows of your soldiers, all brothers run through the foes ahead for ${num(v.b)}.`},
   on:{ability(e){const h=me();if(!h||e.h!==h)return;if(e.a.slot===3&&C.has(h,"dk_family")){C.cleanse(h,"dk_family");C.after(.12,()=>{if(h.alive)reunion(h,e.a)})}if(e.a.slot===5)C.after(1.4,()=>{if(h.alive)family(h)})}}}
 ]};
const init=NB.classes.deathknight.init;NB.classes.deathknight.init=function(h){init.call(this,h);for(const[k,p]of[["dk puff",PUFF],["dk mallet",MALLET],["dk ice",HAIL],["dk bill",BILL]])give(k,solid(k,p));give("dk coat",ghost("dk coat",COAT,{opacity:.62,rim:.7}))};
})();
