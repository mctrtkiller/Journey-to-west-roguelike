"use strict";
/* Lei Zhenzi: what one can do with a wing of wind, a wing of thunder and ninety-nine brothers */
(()=>{const T=THREE,C=NB.combat,K=NB.kit.close,{sin,cos,PI}=Math,TAU=PI*2,num=v=>NB.n(v),clamp=NB.clamp;
const {prop,solid,ghost,give,hit,thump,spot,fx,sfx,light,shake,area,lerp,join,isTrue,seg,sph,cyl,box,cone,tor}=K;
const W=NB.classes.deathknight.kit,R=()=>NB.kit.run,{ease,one,later,inst,set,strike,arc,chain,enlist,infect,seekBlood,spend,full,grip,rubble,BONE,SPARK,NIGHT,VIO,BR,LAC}=W;
/* every number of these pages in one place */
const LZ={hang:2.5,hangR:5,most:6,cloak:6,rain:8,rainR:3.6,sip:80,sips:6,sipR:4.8,shock:70,deny:5,drag:180,dragL:8.5,hail:24,cold:2,frost:2,storm:26,storms:5,arc:45,both:6,wait:15,beat:60,beats:6,beatR:4,call:2,elder:90,back:3};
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
 const t=aim.target,p=t&&NB.dist(h,t)<9.5?{x:t.x,z:t.z}:(q=>({x:q.x,z:q.z}))(aim.clamp(8*area(h))),r=LZ.rainR*area(h),N=56,im=inst("dk rain","dk rain",RAIN,N),pud=ghost("dk puddle",PUDDLE,{opacity:.5,rim:0}),ice=NB.rank("ts5")?inst("dk hail","dk hail",HAIL,14):null,cl=[0,1,2,3].map(()=>ghost("dk mist",PUFF,{opacity:.8,rim:.3})),wet=new Map();let tk=0,hail=.35,zap=.6,face=0,vol=0;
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
  if(ice&&(hail-=dt)<=0){hail=.5;if(l.length){sfx("shard",{pitch:NB.rand(.8,1.2),vol:.4});hit(h,l,LZ.hail,ab,{kind:"second",school:"rime",stop:0,knock:0,shake:.04,sfx:null});for(const e of l.slice(0,6))fx("burst",e.x,1.5,e.z,{school:"rime",n:5,speed:4,size:.16,up:2})}}}})}

/* ---------------- Paid in Full ---------------- */
function collect(h,ab){
 const sure=isTrue(h,ab),r=LZ.sipR*area(h),back=Math.max(W.LEAST,W.hurtOf(h)*W.BACK)*(1+(h.mods.dkBack||0)),m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3}),sec=LZ.sips*.3;let n=0;h.model.play("collect",{dur:sec+.1});sfx("drain",{pitch:.7,vol:1.1});sfx("ledger",{pitch:.7});fx("ring",h.x,h.z,r,{school:"hollow",dur:.4});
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
 const sure=isTrue(h,ab);if(!sure)spend(h);const L=LZ.dragL*area(h),l=C.cone("hero",h.x,h.z,aim.ang,1.7,L),m=ghost("dktwist",W.TWIST,{opacity:.6,rim:.3}),sec=.3;sfx("gust",{pitch:.7,vol:1.2});sfx("frost",{pitch:.8});sfx("fan",{pitch:.6});
 for(let i=0;i<3;i++)C.after(i*.05,()=>fx("slash",h.x,h.z,aim.ang,{school:i%2?"gale":"rime",len:L*(1-.27*i),arc:1.8,y:.6+.4*i,dir:i%2?1:-1}));let tk=0;
 prop({dur:sec+.22,drop(){give("dktwist",m)},update(dt,o){const k=one(o.t/sec),d=lerp(L*.85,1.9,k*k),x=h.x+aim.dx*d,z=h.z+aim.dz*d,s=lerp(2.6,1.7,k)*(1-one((o.t-sec)/.22));m.position.set(x,.02,z);m.rotation.set(0,-o.t*17,0);m.scale.set(s+.01,2.6*(1-.4*k)+.01,s+.01);if((tk-=dt)<=0){tk=.025;for(const q of[-1,1])fx("burst",x+aim.dz*q*1.6*(1-k*.6),NB.rand(.3,1.8),z-aim.dx*q*1.6*(1-k*.6),{school:"rime",n:4,speed:2.5,size:.2,up:1})}}});
 l.forEach((e,i)=>{if(e.boss||e.fixed)return;const a=aim.ang+(i-(l.length-1)/2)*Math.min(.55,2.4/l.length),d=h.r+e.r+.85+(i%2)*.35,p=spot(h.x+sin(a)*d,h.z+cos(a)*d,e.r);C.interrupt(e);C.pull(e,p.x,p.z,sec)});
 if(l.length&&l[0].boss)W.slide(h,l[0],5,.28);
 C.after(sec,()=>{if(!h.alive)return;const x=h.x+aim.dx*1.8,z=h.z+aim.dz*1.8;sfx("slam",{pitch:1.1,vol:.8});thump(x,z,"rime",1.8,24);fx("explode",x,z,2.6*area(h),{school:"rime",dur:.38});fx("ground",x,z,2.2,{school:"rime",dur:4});hit(h,l.filter(e=>e.alive),LZ.drag,ab,{sure,knock:0,heavy:true,stop:.06,shake:.32,sfx:["hitHeavy","frost"],each:e=>C.status(e,"chill",{src:h,dur:4})})})}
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
 nodes:[
  {id:"pf1",path:0,row:1,name:"Better Interest",icon:{glyph:"heart",school:"ember"},max:2,v:{a:[.2,.15]},desc:"Paid Back heals {a%} more.",mods(m,v){m.dkBack=(m.dkBack||0)+v.a}},
  {id:"pf2",path:0,row:1,name:"It Goes on the List",icon:{glyph:"ledger",school:"hollow"},max:1,v:{a:[6,0]},desc:"You gain {a#} Thunder every time a foe hits you.",on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&e.src.team==="foe"&&e.kind!=="dot"&&R().ready(b,.3)){C.gain(v.a);fx("burst",NB.hero.x,1.5,NB.hero.z,{school:"hollow",n:5,speed:3,size:.14,up:2})}}}},
  {id:"pf3",path:0,row:2,slot:4,name:"Everybody Owes Something",icon:{glyph:"drop",school:"ember"},max:1,desc:`Paid Back now drains all foes near you ${LZ.sips} times for ${num(LZ.sip)}.\nIt heals as much as before.`,
   change(ab){ab.name="Everybody Owes Something";ab.icon={glyph:"drop",school:"ember"};ab.range=4.5;ab.desc=`Use 40 Thunder. Drain all foes near you ${LZ.sips} times for ${num(LZ.sip)}.\nHeals 65% of the damage of the last 5 seconds, at least ${num(W.LEAST)}.`;ab.wind=.16;ab.lock=.5;ab.move=.7;ab.keepFace=true;ab.anim="collect";ab.use=(h,aim,a)=>collect(h,a)}},
  {id:"pf4",path:0,row:2,name:"Room for One More Wound",icon:{glyph:"shield",school:"ember"},max:2,v:{a:[30,25]},desc:"Gain {a#} health.",maxHp:v=>v.a},
  {id:"pf5",path:0,row:3,pick:"a",slot:7,name:"Nothing Is Wasted",icon:{glyph:"wing",school:"verdant"},max:1,desc:"When Under My Own Wings ends, you heal half of the damage it stopped.",on:{damage(e){const h=NB.hero;if(e.tgt===h&&h.vars.coat&&C.has(h,"dk_cloak")){h.vars.coat.saved+=e.amount*.667;h.vars.coat.hit=1}}}},
  {id:"pf6",path:0,row:3,pick:"a",slot:7,name:"Do Not Touch the Bird",icon:{glyph:"bolt",school:"ember"},max:1,desc:`Whoever hits you under your wings takes ${num(LZ.shock)} and is stunned for 1 second.`,on:{damage(e,v,b){const h=NB.hero,s=e.src;if(e.tgt!==h||!s||s.team!=="foe"||!s.alive||e.kind==="dot"||!C.has(h,"dk_cloak")||!R().readyOn(b,s,1))return;if(h.vars.coat)h.vars.coat.hit=1;arc(h,s,.3);strike(s.x,s.z,.8);sfx("beam",{pitch:1.3,vol:.6});R().hit(b,s,LZ.shock,"gale",{knock:5});C.control(s,"stun",1,{src:h})}}},
  {id:"pf7",path:0,row:4,name:"Applause Is Income",icon:{glyph:"palm",school:"ember"},max:1,desc:`Every foe your fourth light attack hits heals you for ${num(LZ.back)}.`,
   form:{LLLL:old=>({desc:old.desc+` Every foe it hits heals you for ${num(LZ.back)}.`,use(h,q,ab,c){const l=W.front(h,q,2.5,4);old.use.call(this,h,q,ab,c);if(!l.length)return;l.slice(0,6).forEach((e,i)=>C.after(.05+i*.03,()=>seekBlood(h,e.x,e.z)));C.after(.28,()=>{if(h.alive){C.heal(h,h,LZ.back*l.length,{ability:ab});fx("burst",h.x,1.3,h.z,{school:"verdant",n:8,speed:3,size:.16,up:2.5})}})}})}},
  {id:"pf8",path:0,row:5,name:"The Hundredth Son Stays",icon:{glyph:"crown",school:"ember"},max:1,v:{a:[4,0]},desc:`Once in every room a deadly blow does not kill you.\nFor ${LZ.deny} seconds you cannot die, and each hit heals you for {a#}.`,
   on:{lethal(l,v,b){const h=NB.hero;if(l.prevent)return;if(C.has(h,"dk_deny")){l.prevent=true;return}if(b.used===NB.room)return;b.used=NB.room;l.prevent=true;deny(h)},
    damage(e,v,b){const h=NB.hero;if(e.src!==h||e.tgt.team!=="foe"||e.kind==="dot"||!C.has(h,"dk_deny")||!R().ready(b,.12,"sip"))return;C.heal(h,h,v.a,{quiet:true});seekBlood(h,e.tgt.x,e.tgt.z)}}},

  {id:"ts1",path:1,row:1,name:"Wind in the Better Wing",icon:{glyph:"wing",school:"gale"},max:2,v:{a:[.05,.04]},desc:"You attack {a%} faster.",mods(m,v){m.haste+=v.a}},
  {id:"ts2",path:1,row:1,name:"Cold Bronze",icon:{glyph:"staff",school:"rime"},max:1,desc:"Your heavy attacks slow foes for 3 seconds.",on:{damage(e){if(e.src===NB.hero&&slotOf(e)===1&&e.kind!=="dot"&&e.kind!=="boon"&&e.tgt.team==="foe"&&e.tgt.alive&&!C.has(e.tgt,"chill")){C.status(e.tgt,"chill",{src:NB.hero,dur:3});fx("burst",e.tgt.x,1,e.tgt.z,{school:"rime",n:8,speed:4,size:.18,up:2})}}}},
  {id:"ts3",path:1,row:2,slot:2,name:"Everybody Down Here",icon:{glyph:"fan",school:"rime"},max:1,desc:`Come Down Here pulls all foes in front to your feet: ${num(LZ.drag)} damage.\nThey are slowed for 4 seconds.`,
   change(ab){ab.name="Everybody Down Here";ab.icon={glyph:"fan",school:"rime"};ab.school="rime";ab.range=8;ab.desc=`Use a rune. A cold wind pulls all foes in front to your feet: ${num(LZ.drag)} damage.\nThey are slowed for 4 seconds.`;ab.anim="scoop";ab.wind=.18;ab.lock=.6;ab.use=scoop}},
  {id:"ts4",path:1,row:2,name:"Slow Birds Get Eaten",icon:{glyph:"shard",school:"rime"},max:2,v:{a:[.08,.06]},desc:"Deal {a%} more damage to slowed or frozen foes.",on:{preDamage(e,v){if(e.src===NB.hero&&e.tgt.team==="foe"&&slowed(e.tgt))e.amount*=1+v.a}}},
  {id:"ts5",path:1,row:3,pick:"a",slot:8,name:"Hail, Naturally",icon:{glyph:"cloud",school:"rime"},max:1,desc:`Hail falls in Grave Weather and deals ${num(LZ.hail*2)} damage a second.`},
  {id:"ts6",path:1,row:3,pick:"a",slot:8,name:"The First Frost",icon:{glyph:"hourglass",school:"rime"},max:1,desc:`Foes who stand in Grave Weather for ${LZ.cold} seconds freeze for ${LZ.frost} seconds.`},
  {id:"ts7",path:1,row:4,name:"Applause Travels",icon:{glyph:"spiral",school:"gale"},max:1,desc:`Your fourth light attack sends a small storm ahead.\nIt hits up to ${LZ.storms} times for ${num(LZ.storm)}.`,
   form:{LLLL:old=>({desc:old.desc+` Then a small storm hits up to ${LZ.storms} times for ${num(LZ.storm)}.`,use(h,q,ab,c){old.use.call(this,h,q,ab,c);littleStorm(h,q.ang,ab)}})}},
  {id:"ts8",path:1,row:5,name:"Both Storms at Once",icon:{glyph:"crown",school:"gale"},max:1,desc:`Every ${LZ.wait} seconds your last rune brings back all the others.\nThen lightning jumps from your hits for a while: ${num(LZ.arc)} damage.`,
   tick(dt,v,b){const h=NB.hero;if(!h||!h.alive||!h.vars.runes)return;const n=full(h);if(n===0&&b.last>0&&R().ready(b,LZ.wait))bothStorms(h);b.last=n},
   on:{damage(e,v,b){const h=NB.hero;if(e.src!==h||e.kind==="dot"||e.kind==="boon"||e.tgt.team!=="foe"||!C.has(h,"dk_both")||!R().ready(b,.35,"arc"))return;let from=e.tgt,k=0;const l=C.circle("hero",from.x,from.z,6).filter(q=>q!==e.tgt).sort((a,c)=>NB.dist(a,e.tgt)-NB.dist(c,e.tgt)).slice(0,3);if(!l.length)l.push(e.tgt);sfx("beam",{pitch:1.5,vol:.4});for(const t of l){const a={x:from.x,z:from.z};k++;C.after(.04*k,()=>{if(!t.alive)return;arc(a,t,.22);fx("burst",t.x,1.2,t.z,{school:"gale",n:6,speed:5,size:.16,up:2});R().hit(b,t,LZ.arc,"gale")});from=t}}}},

  {id:"nd1",path:2,row:1,name:"A Worse Cold",icon:{glyph:"skull",school:"hollow"},max:2,v:{a:[.4,.3]},desc:"Your plague deals {a%} more damage.",mods(m,v){m.dkSick=(m.dkSick||0)+v.a}},
  {id:"nd2",path:2,row:1,name:"Two More Chairs",icon:{glyph:"bone",school:"hollow"},max:1,v:{a:[2,0]},desc:"You can have {a#} more drum soldiers.",mods(m,v){m.dkMen=(m.dkMen||0)+v.a}},
  {id:"nd3",path:2,row:2,slot:3,name:"The Drum Nobody Ordered",icon:{glyph:"drum",school:"hollow"},max:1,desc:`Something Going Round becomes a great drum. It beats ${LZ.beats} times for ${num(LZ.beat)}.\nEvery beat gives the plague. A soldier rises too.`,
   change(ab){ab.name="The Drum Nobody Ordered";ab.icon={glyph:"drum",school:"hollow"};ab.desc=`Use a rune. A drum beats ${LZ.beats} times for ${num(LZ.beat)} and gives the plague.\nThe plague deals ${num(W.PLAGUE)} a second. A drum soldier rises too.`;ab.anim="drumup";ab.wind=.2;ab.lock=.6;ab.use=greatDrum}},
  {id:"nd4",path:2,row:2,name:"They Practise at Night",icon:{glyph:"fist",school:"hollow"},max:2,v:{a:[.35,.25]},desc:"Your soldiers hit {a%} harder.",mods(m,v){m.minion+=v.a}},
  {id:"nd5",path:2,row:3,pick:"a",slot:6,name:"Cold Air Up There",icon:{glyph:"cloud",school:"hollow"},max:1,desc:"Now Up There also gives your plague to every foe it lifts."},
  {id:"nd6",path:2,row:3,pick:"a",slot:6,name:"Brothers Hold the Rope",icon:{glyph:"rope",school:"hollow"},max:1,desc:`Now Up There also calls ${LZ.call} drum soldiers. They stay 12 seconds.`},
  {id:"nd7",path:2,row:4,name:"One Rises from the Plot",icon:{glyph:"bone",school:"gale"},max:1,desc:"Your third heavy attack in a row raises a drum soldier.",form:{HHH:old=>({desc:old.desc+" A drum soldier rises.",use(h,q,ab,c){old.use.call(this,h,q,ab,c);C.after(.35,()=>{if(h.alive)enlist(h,h.x+q.dx*2.2,h.z+q.dz*2.2)})}})}},
  {id:"nd8",path:2,row:5,name:"The Eldest Brother",icon:{glyph:"crown",school:"hollow"},max:1,desc:`The eldest brother walks with you and never leaves.\nHis drum hits all foes around him for ${num(LZ.elder)}.`,
   tick(dt,v,b){const h=NB.hero;if(!h||!h.alive||!NB.room)return;if(b.e&&b.e.alive&&!b.e.gone){if(NB.dist(b.e,h)>16){const p=spot(h.x-sin(h.face)*2,h.z-cos(h.face)*2,.8);b.e.x=p.x;b.e.z=p.z}return}if(R().ready(b,1.2))b.e=eldest(h)}}
 ]};
const init=NB.classes.deathknight.init;NB.classes.deathknight.init=function(h){init.call(this,h);for(const[k,p]of[["dk puff",PUFF],["dk mallet",MALLET]])give(k,solid(k,p));give("dk coat",ghost("dk coat",COAT,{opacity:.62,rim:.7}))};
})();
