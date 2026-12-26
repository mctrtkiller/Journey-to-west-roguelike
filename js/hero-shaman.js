/* The Eighty-First Trial: Tiger Might, the Shaman. The first of the three immortals of Cart Slow Kingdom: a tiger who became a Taoist and made
   honest rain for twenty years, until a monkey came by. Told after the old novel in our own shapes and words.
   1 props and helpers, 2 lightning, bells, the brothers, 3 the four tablets, 4 class, 5 the 21 forms, 6 body and poses, 7 portrait and glyphs, 8 blessings and story lines. */
"use strict";
(function(){
const T=THREE,C=NB.combat,ME="shaman",{sin,cos,PI,hypot:hyp,abs}=Math,TAU=PI*2,lerp=NB.lerp,clamp=NB.clamp,num=v=>NB.n(v);

/* ================= 1. props and helpers ================= */
const {prop,solid,ghost,take,give,geo,mat,hit,thump,spot,travel,land,moveOn,begin,fx,sfx,light,seg,sph,cyl,box,cone,tor,isTrue,join,holdCount,haul,keep}=NB.kit.close;
const area=h=>h.mods.area||1,one=k=>k<0?0:k>1?1:k,ease=k=>1-(1-k)*(1-k),pop=k=>k>=1?1:1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2);
const v1=new T.Vector3(),v2=new T.Vector3(),vs=new T.Vector3(),q1=new T.Quaternion(),m4=new T.Matrix4(),eu=new T.Euler(),ZA=new T.Vector3(0,0,1);
const BRZ="#c99a4e",BRZ2="#6d4a22",CIN="#c23a24",IVORY="#f3ead2",SLATE="#4b5f78",SLATE2="#26313f",WOODY="#8a5534",STONEY="#8f8a80",INKY="#241f26",FUR="#e8893a",TIGER="#2a1a16",TALIS="#f2cf62";
/* one colour, one school and one word for every element. Wind, clouds, thunder, rain: he still sets them in the order of the contest, with fire where the clouds were */
const EL={wind:{c:"#dff1ff",d:"#6d9cc4",school:"gale",name:"Wind"},fire:{c:"#ff9a42",d:"#b8341c",school:"ember",name:"Fire"},drum:{c:"#b79bff",d:"#4d3790",school:"hollow",name:"Thunder"},rain:{c:"#6fd3e6",d:"#1f6f86",school:"rime",name:"Rain"}},ORDER=["wind","fire","drum","rain"];
const CAP=120,inst=(k,parts,n)=>{const im=take(k,()=>{const o=new T.InstancedMesh(geo(k,parts),mat(),CAP);o.frustumCulled=false;o.castShadow=true;return o});im.count=Math.min(CAP,n);return im};
const set=(im,i,x,y,z,rx,ry,rz,s,sy,sz)=>{m4.compose(v1.set(x,y,z),q1.setFromEuler(eu.set(rx,ry,rz,"YXZ")),vs.set(s,sy===undefined?s:sy,sz===undefined?s:sz));im.setMatrixAt(i,m4)};
/* a stick of light from a to b: unit rod along z */
const stick=(im,i,ax,ay,az,bx,by,bz,r)=>{v2.set(bx-ax,by-ay,bz-az);const l=v2.length()||.001;m4.compose(v1.set((ax+bx)/2,(ay+by)/2,(az+bz)/2),q1.setFromUnitVectors(ZA,v2.divideScalar(l)),vs.set(r,r,l*1.04));im.setMatrixAt(i,m4)};
/* a prop that belongs to one blow: gone when the blow is broken off before it lands. update(t, seconds until contact, dt); tail: seconds it stays after contact */
const during=(h,tail,drop,update)=>{const id=(h.formId||0)+1,w=h.formHit;return prop({dur:w+tail,drop,update(dt,o){if(o.t<w-.02&&h.formId!==id)return false;return update(o.t,w,dt)}})};
/* where a blow goes that does not start at his hands: it stays with its foe until it lands */
const goal=(h,q,c,max)=>{const p=c.p||(c.p={x:0,z:0,on:false}),t=c.target;if(t&&t.alive){p.x=t.x;p.z=t.z}else if(!p.on){const g=q.clamp(max*area(h));p.x=g.x;p.z=g.z}p.on=true;return p};
const front=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));
const beat=(h,s)=>s/(h.mods.haste*C.mod(h,"haste"));
const later=(h,s,f)=>C.after(s,()=>{if(h.alive)f()});
const slide=(h,t,far,sec)=>{if(!t||!t.alive||C.flag(h,"root"))return;const d=clamp(NB.dist(h,t)-t.r-1.25,0,far);if(d<.15)return;h.rush={a:NB.ang(h,t),v:d/(sec*.8),t:sec*.8,wait:sec*.2,t0:t};if(d>2)h.inv=Math.max(h.inv,sec+.05)};
const pickFoe=(h,aim,r)=>{const L=NB.lock;if(L&&L.alive&&!L.untargetable&&NB.dist(h,L)-L.r<r)return L;if(aim.target&&NB.dist(h,aim.target)-aim.target.r<r)return aim.target;let b=null,m=1e9;for(const e of C.foesOf("hero")){const d=NB.dist(h,e)-e.r;if(d>r||!C.sees(e))continue;const q=d*(1+abs(NB.wrap(NB.ang(h,e)-aim.ang)));if(q<m){m=q;b=e}}return b};
const hold=new T.Vector3(),grip=(h,n="weapon")=>{if(h.model&&h.model.socket)h.model.socket(n,hold);else hold.set(h.x,1.6,h.z);if(!isFinite(hold.x)||hyp(hold.x-h.x,hold.z-h.z)>4)hold.set(h.x,1.6,h.z);return hold};
const burning=e=>!!C.has(e,"burn");
const lit=(h,ab)=>!!(h.proc&&h.proc.slot===ab.slot);

/* ---- marks of the four elements, never a letter: a curl, a flame, a square spiral, three drops ---- */
const curl=(x,y,z,k,c,r=[0,0,0],glow=0,w=.15)=>{const l=[],e=new T.Euler(...r),v=new T.Vector3(),pt=i=>{const a=i*.62,q=k*(.16+.13*i);v.set(cos(a)*q,sin(a)*q,0).applyEuler(e);return[v.x+x,v.y+y,v.z+z]};for(let i=0;i<7;i++)l.push(seg(pt(i),pt(i+1),k*w,k*w,c,{glow,grad:0}));return l};
const spiral=(x,y,z,k,c,r=[0,0,0],glow=0)=>{const P=[[-1,-1],[1,-1],[1,1],[-.55,1],[-.55,-.45],[.45,-.45],[.45,.4]],l=[],e=new T.Euler(...r),v=new T.Vector3(),pt=i=>{v.set(P[i][0]*k,P[i][1]*k,0).applyEuler(e);return[v.x+x,v.y+y,v.z+z]};for(let i=0;i<6;i++)l.push(seg(pt(i),pt(i+1),k*.14,k*.14,c,{glow,grad:0}));return l};
/* a heavy rain cloud, 1 unit half wide */
const CLOUDG=()=>[[sph(.52,12,8),"#5d6f86",{s:[1,.55,.85],grad:.5}],[sph(.4,11,8),"#6b7f97",{p:[.5,.02,.1],s:[1,.6,.9],grad:.5}],[sph(.38,11,8),"#566880",{p:[-.52,-.02,.04],s:[1,.6,.9],grad:.5}],[sph(.32,10,7),"#7a8fa6",{p:[.14,.2,-.1],s:[1.1,.6,.9],grad:.3}],[sph(.27,10,7),"#7a8fa6",{p:[-.3,.17,.06],s:[1.1,.6,.9],grad:.3}],[sph(.25,9,7),"#4c5c72",{p:[.84,-.06,.05],s:[1,.55,.9]}],[sph(.23,9,7),"#4c5c72",{p:[-.86,-.08,.05],s:[1,.55,.9]}],
  ...curl(.4,.06,.42,.3,"#e8eef2",[-.7,.2,0],.35,.13),...curl(-.38,.03,.4,.26,"#e8eef2",[-.7,-.2,PI],.35,.13)];
/* the command block of a magistrate, big enough to settle anything. Striking face down at y 0 */
const BLOCKG=()=>[[box(1.5,1.05,2.7),"#6b2420",{p:[0,.62,0],grad:.35}],[box(1.62,.16,2.82),"#3c1412",{p:[0,.1,0]}],[box(1.62,.12,2.82),BRZ,{p:[0,.98,0],glow:.15}],[box(1.3,.22,2.4),"#8a3128",{p:[0,1.2,0]}],...[-1,1].map(s=>[box(1.4,.8,.1),BRZ,{p:[0,.58,s*1.36],glow:.15}]),...spiral(0,.58,1.43,.26,TALIS,[0,0,0],.9),...spiral(0,.58,-1.43,.26,TALIS,[0,PI,0],.9),...[-1,1].flatMap(s=>spiral(s*.77,.56,0,.27,TALIS,[0,s*PI/2,0],.9)),...spiral(0,1.33,0,.5,TALIS,[-PI/2,0,0],.9)];
/* a stele as tall as two men */
const STELEG=()=>[[box(1.7,4.1,.5),STONEY,{p:[0,2.05,0],grad:.4}],[cyl(.85,.85,.5,16),"#9a958a",{p:[0,4.1,0],r:[PI/2,0,0]}],[box(2.1,.4,.95),"#6f6a62",{p:[0,.16,0]}],...[1,-1].flatMap(q=>{const ry=q>0?0:PI;return[[box(1.3,3.1,.06),"#7b766d",{p:[0,2.15,q*.26]}],...[["wind",3.35],["fire",2.6],["drum",1.85],["rain",1.1]].map(([k,y])=>[box(1.0,.62,.07),EL[k].d,{p:[0,y,q*.3],glow:.2}]),...curl(0,3.35,q*.36,.28,"#ffffff",[0,ry,0],0,.17),[cone(.2,.42,6),"#ffc24e",{p:[0,2.62,q*.37],s:[1,1,.4],glow:1.3}],...spiral(0,1.85,q*.36,.2,"#d9c8ff",[0,ry,0],.3),...[-1,0,1].map(i=>[sph(.09,7,6),"#e8fcff",{p:[i*.25,1.1+(i?-.06:.08),q*.37],s:[1,1.5,.6]}])]})];
/* a table. There are fifty of them */
const TABLEG=()=>[[box(1.5,.12,1.05),"#8a4a2a",{p:[0,.62,0]}],[box(1.62,.06,1.16),"#5e2c1a",{p:[0,.7,0]}],...[-1,1].flatMap(s=>[-1,1].map(q=>[box(.12,.62,.12),"#6d381f",{p:[s*.64,.3,q*.42]}])),[box(1.3,.12,.05),"#a85a34",{p:[0,.5,.5]}],[box(1.3,.12,.05),"#a85a34",{p:[0,.5,-.5]}]];
/* a cauldron on three legs, and what is in it */
const POTG=()=>[[new T.LatheGeometry([[.05,.32],[.7,.36],[1.18,.66],[1.4,1.15],[1.42,1.6],[1.58,1.74],[1.56,1.86],[1.38,1.86],[1.3,1.6]].map(p=>new T.Vector2(...p)),22),"#7d6a4a",{grad:.5}],[tor(1.52,.09,6,26),BRZ,{p:[0,1.82,0],r:[PI/2,0,0],glow:.12}],[tor(1.42,.06,6,26),BRZ2,{p:[0,1.2,0],r:[PI/2,0,0]}],...[0,1,2].map(i=>seg([sin(i*2.1)*.85,.66,cos(i*2.1)*.85],[sin(i*2.1)*1.12,0,cos(i*2.1)*1.12],.2,.13,"#5d4a30")),...[0,1,2,3,4,5].flatMap(i=>spiral(sin(i*1.047)*1.46,1.44,cos(i*1.047)*1.46,.15,TALIS,[0,i*1.047,0],.5)),...[-1,1].map(s=>[tor(.3,.08,6,12),BRZ,{p:[s*1.62,1.95,0]}])];
const OILG=()=>[[cyl(1.34,1.34,.08,22),"#ff9d2e",{glow:1.3,grad:0}],...[[.4,.3,.3],[-.5,.2,.24],[.1,-.55,.28],[-.2,.6,.18],[.72,-.3,.2]].map(([x,z,r])=>[sph(r,8,6),"#ffd36a",{p:[x,.05,z],s:[1,.7,1],glow:1.6,grad:0}])];
/* a ball of boiling oil: dark skin, bright seams */
const BALLG=()=>[[sph(.46,12,9),"#d8701c",{glow:.9,grad:.5}],[sph(.4,10,8),"#ffc44e",{p:[.06,.12,.1],s:[.94,.86,.9],glow:1.6}],...[[.3,-.2,-.35,.17],[-.26,.05,-.45,.15],[.05,.26,-.5,.13],[-.1,-.25,-.7,.11],[.12,.02,-.86,.08]].map(([x,y,z,r])=>[sph(r,7,6),"#ff9a34",{p:[x,y,z],glow:1.3}])];
const FLAMEG=()=>[[cone(.2,.62,7),"#ff7a22",{p:[0,.26,0],glow:1.7,grad:0}],[cone(.13,.44,7),"#ffd257",{p:[.02,.2,.06],glow:2.2,grad:0}],[cone(.12,.4,6),"#ff8f2e",{p:[.15,.15,-.02],r:[0,0,-.35],glow:1.7,grad:0}],[cone(.12,.38,6),"#ff8f2e",{p:[-.15,.14,.02],r:[0,0,.38],glow:1.7,grad:0}]];
/* a yellow paper charm */
const CHARMG=()=>[[box(.36,.02,.72),TALIS,{glow:.5,grad:0}],...spiral(0,.02,-.1,.1,CIN,[PI/2,0,0],.4),[box(.05,.03,.24),CIN,{p:[0,.01,.2],glow:.4,grad:0}]];
/* broken floor flies up */
const CRAGG=()=>[[new T.DodecahedronGeometry(.3,0),"#867f74",{s:[1,1.35,.9],grad:.4}],[new T.DodecahedronGeometry(.17,0),"#a59d8f",{p:[.18,-.18,.1]}]];
function rubble(x,z,n,v,s=1){const im=inst("shcrag",CRAGG,n);prop({dur:.7,drop(){give("shcrag",im)},update(dt,o){const t=o.t;for(let i=0;i<n;i++){const a=i*2.4,q=v*(.5+((i*7)%6)*.12),y=.1+(4+((i*5)%4)*1.3)*t-11*t*t;set(im,i,x+sin(a)*(.5+q*t),Math.max(-.1,y),z+cos(a)*(.5+q*t),t*(5+i%4),i,t*6,s*(.6+.25*(i%3))*Math.min(1,(.7-t)*5))}im.instanceMatrix.needsUpdate=true}})}

/* ================= 2. lightning, bells, brothers ================= */
const ROD=()=>[[cyl(1,1,1,6),"#ffffff",{r:[PI/2,0,0],grad:0}]];
/* a plain light colour, without the paper of the painted materials */
const plain=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
/* lightning in a picture of ink on pale paper: neutral white light would turn into black ink there, so the core is very bright and clearly blue (that also gives it its bloom), with a dark edge around it. Two sets of rods */
const rods=(k,m,ord)=>take(k,()=>{const o=new T.InstancedMesh(geo("shrod",ROD),m(),CAP);o.frustumCulled=false;o.renderOrder=ord;return o});
const edged=()=>rods("shedge",()=>new T.MeshBasicMaterial({color:"#10173c",side:T.BackSide}),0),cored=()=>rods("shcore",()=>{const m=new T.MeshBasicMaterial();m.color.setRGB(4.3,5.9,8);return m},0);
/* one stroke of lightning through a list of points. It writes itself from point to point, shivers, and thins out. o:{w,dur,step,wild,branch} */
function zap(P,o={}){const K=6,hops=Math.min(P.length-1,9),w=(o.w||.075)*.8,dur=o.dur||.28,step=o.step??.04,N=hops*K+8,im=cored(),ed=edged();im.count=ed.count=Math.min(CAP,N);const J=new Float32Array((hops*K+1)*3),B=new Float32Array(48);let tk=0;const all=dur+step*(hops-1);let reach=0;for(let h=0;h<hops;h++)reach+=hyp(P[h+1][0]-P[h][0],P[h+1][2]-P[h][2])/hops/4;
  const shake=()=>{let n=0;for(let h=0;h<hops;h++){const a=P[h],b=P[h+1],l=hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2]),q=(o.wild??.12)*Math.min(l,4)+.02;for(let i=0;i<K;i++){const u=i/K,e=i?(i%2?1:-1):0;J[n++]=lerp(a[0],b[0],u)+NB.rand(.35,1)*q*e;J[n++]=lerp(a[1],b[1],u)+NB.rand(-.6,.6)*q*abs(e);J[n++]=lerp(a[2],b[2],u)+NB.rand(-1,1)*q*abs(e)}}const z=P[hops];J[n++]=z[0];J[n++]=z[1];J[n++]=z[2];
    for(let i=0;i<8;i++){const k=1+NB.irand(0,hops*K-2),a=NB.rand(TAU),l=NB.rand(.5,1.2)*(o.branch??Math.min(1,reach));B[i*6]=J[k*3];B[i*6+1]=J[k*3+1];B[i*6+2]=J[k*3+2];B[i*6+3]=J[k*3]+sin(a)*l;B[i*6+4]=Math.max(.05,J[k*3+1]-NB.rand(.1,.7)*l);B[i*6+5]=J[k*3+2]+cos(a)*l}};
  const put=(n,a,i,b,j,r)=>{if(r<.004){stick(im,n,a[i],-50,a[i+2],a[i],-50,a[i+2]+.01,.0005);stick(ed,n,a[i],-50,a[i+2],a[i],-50,a[i+2]+.01,.0005);return}stick(im,n,a[i],a[i+1],a[i+2],b[j],b[j+1],b[j+2],r);stick(ed,n,a[i],a[i+1],a[i+2],b[j],b[j+1],b[j+2],r+.038)};
  prop({dur:all+.02,drop(){give("shcore",im);give("shedge",ed)},update(dt,p){if((tk-=dt)<=0){tk=.05;shake()}for(let h=0;h<hops;h++){const t=p.t-h*step,k=t<0?0:one(1-(t-dur*.45)/(dur*.55));for(let i=0;i<K;i++){const j=(h*K+i)*3,r=w*k*(1.2-.3*(i%2));put(h*K+i,J,j,J,j+3,r)}}
      const k=one(1.15-p.t/all);for(let i=0;i<8;i++)put(hops*K+i,B,i*6,B,i*6+3,w*.42*k);im.instanceMatrix.needsUpdate=ed.instanceMatrix.needsUpdate=true}})}
/* a bolt out of the sky, and what it does to the floor */
function bolt(x,z,k=1,o={}){const a=NB.rand(TAU);zap([[x+sin(a)*1.6*k,10.5,z+cos(a)*1.6*k-1],[x+NB.rand(-.9,.9),6.4,z+NB.rand(-.7,.4)],[x+NB.rand(-.5,.5),3,z],[x,.05,z]],{w:.12*Math.min(1.7,k),dur:o.dur||.28,step:.012,wild:.14,branch:Math.min(1.1,.9*k)});fx("burst",x,.4,z,{school:"gale",n:8+6*k,speed:5+2*k,size:.2,up:4});fx("ground",x,z,.8+.5*k,{school:"steel",dur:4});light(x,2.6,z,"gale",30*k,.28,8+3*k)}
/* blessings of his that wait for a bell, a tablet or a brother */
const tell=(k,e)=>{const S=NB.kit.run&&NB.kit.run.S;if(S&&!S.ended&&S.boons)for(const b of S.boons){const f=b.def.sh&&b.def.sh[k];if(f)try{f(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id)}}};
const BELLS=5,MORE=1.5,MEND=7;
const fresh=()=>({bells:0,tabs:[],next:0,mendT:0,gust:0,gustId:-1,spark:0});
const fullBells=h=>!!h&&!!h.vars&&(h.vars.bells||0)>=BELLS;
function chime(h,n=1){const v=h.vars,was=v.bells||0;if(was>=BELLS)return;v.bells=Math.min(BELLS,was+n+(NB.chance(h.mods.shBell||0)?1:0));if(v.bells>=BELLS){sfx("bell",{pitch:1.7,vol:.5});const g=grip(h);fx("burst",g.x,g.y,g.z,{school:"gale",n:10,speed:4,size:.16,up:2});light(g.x,g.y,g.z,"gale",14,.3,5)}else sfx("bellSmall",{pitch:1.05+.09*v.bells,vol:.35})}
/* five bells are paid for one great spell: no waiting, half again as strong, and a little rain for himself */
function pay5(h,ab){if(!fullBells(h))return 1;h.vars.bells=0;sfx("bell",{pitch:1.25,vol:.7});C.heal(h,h,MEND+(h.mods.shMend||0),{ability:ab});tell("bells",{h,ab});return MORE+(h.mods.shMore||0)}

/* the two who took the wager with him. Ink, mostly; they come when they like */
const LIMB=(p,q,c)=>seg(p,q,.075,.045,c);
const beast=(body,dark,pale,horn)=>[[sph(.42,12,9),body,{p:[0,.98,0],s:[.78,.8,1.45],grad:.35}],[sph(.33,10,8),body,{p:[0,1.12,.48],s:[.8,1,.9]}],seg([0,1.15,.55],[0,1.62,.86],.2,.13,body),[sph(.19,10,8),body,{p:[0,1.72,.98],s:[.85,.85,1.25]}],[sph(.11,8,6),pale,{p:[0,1.66,1.2],s:[.9,.8,1]}],
  LIMB([.17,.85,.5],[.3,.42,.98],dark),LIMB([.3,.42,.98],[.26,.2,1.34],dark),LIMB([-.17,.85,.5],[-.24,.5,1.1],dark),LIMB([-.24,.5,1.1],[-.2,.42,1.46],dark),LIMB([.18,.85,-.45],[.24,.5,-.95],dark),LIMB([.24,.5,-.95],[.22,.3,-1.4],dark),LIMB([-.18,.85,-.45],[-.26,.36,-.8],dark),LIMB([-.26,.36,-.8],[-.22,.12,-1.2],dark),
  ...[-1,1].map(s=>[sph(.045,6,5),"#ffffff",{p:[s*.12,1.77,1.1],glow:2.6}]),[cyl(.13,.15,.22,8),INKY,{p:[0,1.97,.9],r:[.15,0,.12]}],[cyl(.2,.2,.03,10),INKY,{p:[0,1.87,.92],r:[.15,0,.12]}],[box(.09,.18,.015),TALIS,{p:[.02,1.95,1.06],r:[.15,0,.1],glow:.8}],...horn];
const DEERG=()=>beast("#cfdbe8","#7b8ca6","#ffffff",[...[-1,1].flatMap(s=>[seg([s*.1,1.85,.9],[s*.34,2.3,.72],.045,.035,"#e9ecff",{grad:0}),seg([s*.34,2.3,.72],[s*.62,2.56,.86],.035,.012,"#e9ecff",{grad:0}),seg([s*.34,2.3,.72],[s*.3,2.72,.6],.035,.012,"#e9ecff",{grad:0}),seg([s*.24,2.1,.8],[s*.44,2.16,1.12],.03,.01,"#e9ecff",{grad:0})]),[cone(.09,.3,6),"#dfe6ff",{p:[0,1.12,-.68],r:[-1.0,0,0],glow:.5}]]);
const GOATG=()=>beast("#f3ead8","#a3937c","#ffffff",[...[-1,1].flatMap(s=>[seg([s*.1,1.84,.92],[s*.26,2.12,.62],.075,.06,"#fff0cf",{grad:0}),seg([s*.26,2.12,.62],[s*.42,2.0,.34],.06,.04,"#fff0cf",{grad:0}),seg([s*.42,2.0,.34],[s*.5,1.74,.36],.04,.012,"#fff0cf",{grad:0})]),[cone(.09,.42,7),"#fff6e4",{p:[0,1.36,1.16],r:[PI-.15,0,0],glow:.6}],[cone(.08,.22,6),"#fff6e4",{p:[0,1.24,-.66],r:[-.7,0,0],glow:.4}]]);
/* one brother runs through a foe. side -1 or 1, k size; the blow falls after `sec` */
function brother(goat,x,z,ang,side,k,sec){const key=goat?"shgoat":"shdeer",m=ghost(key,goat?GOATG:DEERG,{opacity:.8,rim:.35,rimColor:"#ffffff"}),a=ang+side*.95,L=3.6*k,D=sec+.24;prop({dur:D,drop(){give(key,m)},update(dt,o){const t=o.t,f=t<sec?lerp(-L,-.5*k,ease(t/sec)):lerp(-.5*k,L*.62,(t-sec)/.24),g=Math.min(1,t/.05,(D-t)/.13);m.position.set(x+sin(a)*f,.42*k*sin(clamp(t/D,0,1)*PI)*1.5,z+cos(a)*f);m.rotation.set(goat?.3*sin(one(t/sec)*PI):-.28+.6*one(t/D),a,0);m.scale.set(k*g,k*g,k*(.9+.25*g))}})}
const WINDAB={id:"sh_wind",name:"The Brothers",school:"gale",w:2};
function windfall(h,t,amount){const x=t.x,z=t.z,a=NB.ang(h,t),am=clamp(amount*.55,26,95)*(1+(h.mods.shGust||0));sfx("gust",{pitch:1.5,vol:.8});fx("ring",x,z,1.7,{school:"gale",dur:.3});brother(0,x,z,a,-1,1,.13);brother(1,x,z,a,1,1,.27);
  [.13,.27].forEach((s,i)=>later(h,s,()=>{const X=t.alive?t.x:x,Z=t.alive?t.z:z,l=C.circle("hero",X,Z,1.5*area(h));sfx(i?"hitHeavy":"hitSteel",{pitch:i?.95:1.3});fx("slash",X-sin(a+(i?1:-1)*.95)*1.2,Z-cos(a+(i?1:-1)*.95)*1.2,a+(i?1:-1)*.95,{school:"gale",len:2.6,arc:1.2,y:1.2,dir:i?1:-1,heavy:!!i});if(i)NB.render.shake(.14);
    hit(h,l,am,WINDAB,{kind:"second",knock:i?8:3,heavy:!!i,sfx:null,school:"gale"});if(i)tell("gust",{h,x:X,z:Z,t})}))}
/* called for every blow of his hands that lands: not before the third, surely with the seventh, never twice in two seconds */
function maybeWind(h,e){const v=h.vars;if(v.gustId===h.formId)return;v.gustId=h.formId;v.gust++;if(v.gust<3||NB.time-(v.gustT||-9)<2.2)return;if(v.gust<7&&!NB.chance(.24+(h.mods.shLuck||0)))return;v.gust=0;v.gustT=NB.time;const am=e.crit?e.amount/((e.critMul||2)*(1+(C.CHAIN?C.CHAIN.mul:0)*((e.chain||1)-1))):e.amount;windfall(h,e.tgt,am/Math.max(.4,h.mods.dmg||1))}
/* chain lightning: the first foe, then whoever stands nearest and has not had any. Returns the list */
function chainTo(h,first,n,far=5.4){const l=[first];while(l.length<n){const c=l[l.length-1];let b=null,m=far;for(const e of C.foesOf("hero")){if(l.includes(e)||!C.sees(e))continue;const d=NB.dist(c,e)-e.r;if(d<m){m=d;b=e}}if(!b)break;l.push(b)}return l}

/* ================= 3. the four tablets ================= */
/* Four things on the floor that must never be mixed up: a tall pale one that turns, a low red one that burns, a violet drum that beats itself, a green one under its own cloud. */
const TAB={gap:2.5,life:24,r:{wind:4.2,rain:4.2,drum:4.6,fire:9},haste:1.2,mend:2.9,fire:24,fireT:1.6,drum:36,drumT:3};
const PLINTH=k=>[[box(1.12,.16,.84),"#7b766c",{p:[0,.08,0]}],[box(.94,.12,.68),EL[k].d,{p:[0,.21,0],glow:.25}]];
const TBODY={
 wind:()=>[...PLINTH("wind"),[box(.62,1.5,.17),"#fbfaf4",{p:[0,1.0,0],grad:.15}],[box(.74,.12,.26),"#9fc3dc",{p:[0,1.8,0]}],[box(.74,.1,.24),"#9fc3dc",{p:[0,.34,0]}],...curl(0,1.06,.1,.38,"#5b93bd",[0,0,0]),...curl(0,1.06,-.1,.38,"#5b93bd",[0,PI,0]),seg([0,1.8,0],[0,2.62,0],.05,.04,"#c9b27a"),[sph(.08,8,6),BRZ,{p:[0,2.66,0]}]],
 fire:()=>[...PLINTH("fire"),[box(1.2,.62,.52),"#c5341d",{p:[0,.56,0],grad:.3,glow:.1}],[box(1.32,.1,.62),BRZ,{p:[0,.9,0],glow:.15}],...[-1,1].map(s=>[box(.12,.8,.6),"#7e1f12",{p:[s*.62,.6,0]}]),...[-1,1].map(s=>[sph(.1,8,6),BRZ,{p:[s*.62,1.05,0],glow:.2}]),...[-1,1].flatMap(s=>[[cone(.17,.36,7),"#ffcf55",{p:[0,.57,s*.27],s:[1,1,.35],glow:1.1,grad:0}],[cone(.1,.24,6),"#ff9434",{p:[.19,.5,s*.27],r:[0,0,-.35],s:[1,1,.35],glow:1,grad:0}],[cone(.1,.24,6),"#ff9434",{p:[-.19,.5,s*.27],r:[0,0,.35],s:[1,1,.35],glow:1,grad:0}]]),
   [new T.LatheGeometry([[.08,.95],[.3,.98],[.5,1.12],[.58,1.3],[.52,1.32],[.4,1.18]].map(p=>new T.Vector2(...p)),14),"#a87a35",{glow:.1}],[tor(.56,.045,5,18),"#e0b45c",{p:[0,1.31,0],r:[PI/2,0,0],glow:.3}]],
 drum:()=>[...PLINTH("drum"),...[-1,1].map(s=>[box(.14,1.75,.18),"#3d2a78",{p:[s*.68,1.05,0]}]),[box(1.78,.15,.26),"#5a41ad",{p:[0,1.95,0],glow:.1}],...[-1,1].map(s=>[box(.34,.13,.24),"#5a41ad",{p:[s*.95,2.04,0],r:[0,0,s*.5],glow:.1}]),[box(1.4,.12,.2),"#3d2a78",{p:[0,.4,0]}]],
 rain:()=>[...PLINTH("rain"),[box(.86,.82,.22),"#2796ad",{p:[0,.66,-.1],grad:.3,glow:.1}],[cyl(.43,.43,.22,18),"#2796ad",{p:[0,1.07,-.1],r:[PI/2,0,0],glow:.1}],[tor(.43,.045,5,16),"#9fe6f0",{p:[0,1.07,.02],glow:.4}],...[-1,1].flatMap(q=>[[-.17,1.0],[.17,1.0],[0,1.2]].flatMap(([x,y])=>[[sph(.085,8,6),"#f2fdff",{p:[x,y,-.1+q*.12],s:[1,1.1,.5],grad:0}],[cone(.07,.16,6),"#f2fdff",{p:[x,y+.12,-.1+q*.12],s:[1,1,.5],grad:0}]])),
   [new T.LatheGeometry([[.06,.28],[.26,.31],[.4,.46],[.44,.6],[.39,.61],[.32,.5]].map(p=>new T.Vector2(...p)),14),"#155a6d",{p:[0,0,.4]}],[cyl(.38,.38,.04,14),"#c9f3f7",{p:[0,.56,.4],grad:0}]]};
const TMOVE={
 wind:()=>[...[0,1,2,3,4,5].flatMap(i=>{const a=i*PI/3,c=i%2?"#ffffff":"#a9d0e8";return[[box(.3,.52,.035),c,{p:[sin(a)*.36,cos(a)*.36,.02+.03*(i%2)],r:[.0,.5,-a],grad:0}],[box(.16,.2,.035),c,{p:[sin(a+.38)*.55,cos(a+.38)*.55,.06],r:[0,.5,-a-.5],grad:0}]]}),[sph(.1,8,6),"#f4c95a",{p:[0,0,.1],glow:.7}]],
 fire:FLAMEG,
 drum:()=>[[cyl(.5,.5,.56,18),"#6d4fd0",{r:[PI/2,0,0],grad:.2,glow:.1}],...[-1,1].flatMap(q=>[[cyl(.47,.47,.03,18),"#f0e6ff",{p:[0,0,q*.285],r:[PI/2,0,0],grad:0,glow:.35}],[tor(.5,.055,5,20),"#d9b25a",{p:[0,0,q*.26],glow:.2}]]),...spiral(0,0,.31,.24,"#5a36b8",[0,0,0],.5),...spiral(0,0,-.31,.24,"#5a36b8",[0,PI,0],.5),...[0,1,2,3,4,5,6,7].map(i=>[sph(.045,5,4),"#f2d890",{p:[sin(i*PI/4)*.51,cos(i*PI/4)*.51,0]}])],
 rain:()=>CLOUDG()};
const STICKS=()=>[-1,1].flatMap(s=>[seg([s*.62,0,0],[s*.2,-.02,.02],.035,.035,"#f1dcb0",{glow:.2}),[sph(.085,7,6),"#ff9ad0",{p:[s*.2,-.02,.02],glow:.35}]]),FLAG=()=>[0,1,2,3].map(i=>[box(.34,.02,.17-.02*i),i%2?"#ffffff":"#a9d0e8",{p:[.2+i*.33,0,0],r:[0,0,i%2?.28:-.28],grad:0}]),DROP=()=>[[cyl(.022,.022,.3,4),"#c4f5ff",{glow:1.3,grad:0}]];
/* the reach on the floor: many small chips with air between them, never a full or a red ring */
const RCHIP={wind:r=>{const l=[];for(let i=0;i<14;i++){const a=i/14*TAU;l.push([box(.5,.02,.075),"#ffffff",{p:[sin(a)*r,0,cos(a)*r],r:[0,a+.25,0],grad:0}],[box(.18,.02,.075),"#ffffff",{p:[sin(a+.075)*(r-.13),0,cos(a+.075)*(r-.13)],r:[0,a-.9,0],grad:0}])}return l},
 rain:r=>{const l=[];for(let i=0;i<16;i++){const a=i/16*TAU;l.push([tor(i%2?.19:.11,.028,4,12),"#57c3d3",{p:[sin(a)*r,0,cos(a)*r],r:[PI/2,0,0],s:[1,1,.4],grad:0}])}return l}};
const RINGM={};   /* one for every element, kept: a material that is thrown away must be compiled again */
function tablet(k,h){
  const m=NB.paint({rim:.3,rimColor:"#fff4dc"}),root=new T.Group(),b=new T.Group(),body=new T.Mesh(geo("shtab"+k,TBODY[k]),m),mv=new T.Mesh(geo("shmov"+k,TMOVE[k]),m);body.castShadow=mv.castShadow=true;b.add(body,mv);
  let xt=null,drops=null,ring=null,rm=null;if(k==="drum"||k==="wind"){xt=new T.Mesh(k==="drum"?geo("shstick",STICKS):geo("shflag",FLAG),m);b.add(xt)}NB.outline(b,.03);root.add(b);
  if(k==="rain"){drops=new T.InstancedMesh(geo("shdrop",DROP),mat(),14);drops.frustumCulled=false;drops.castShadow=false;b.add(drops)}
  const R=TAB.r[k]*(h.mods.area||1);if(RCHIP[k]){rm=RINGM[k]||(RINGM[k]=plain(k==="wind"?"#ffffff":"#7fe0ea",.5));ring=new T.Mesh(geo("shring"+k,()=>RCHIP[k](TAB.r[k])),rm);ring.position.y=.05;ring.scale.set(R/TAB.r[k],1,R/TAB.r[k]);root.add(ring)}
  mv.position.set(...({wind:[0,2.34,.13],fire:[0,1.24,0],drum:[0,1.16,0],rain:[0,2.62,-.05]})[k]);if(k==="rain")mv.scale.setScalar(.66);if(k==="fire")mv.scale.setScalar(1.25);
  let t=NB.rand(6),born=0,act=0,spin=3;const u=m.userData.u;
  return{root,play(){},hit(){act=1;spin=16},update(dt,e){t+=dt;born+=dt;act=Math.max(0,act-dt*2.6);const up=pop(one(born/.24)),tired=e.alive&&e.life<2.5?1:0,out=e.alive?0:one(e.deadT/.5);
      b.position.y=-2.9*(1-up)-3*out*out;const sq=born<.24?0:Math.exp(-(born-.24)*9)*cos((born-.24)*26)*.2;b.scale.set(1+sq*.7+act*.07,1-sq+act*.12,1+sq*.7+act*.07);b.rotation.z=tired*sin(t*22)*.05+out*.3;
      u.flash.value=Math.max(0,.75-born*2.5,act>.8?(act-.8)*1.6:0);u.flashCol.value.set(EL[k].c);
      if(k==="wind"){spin+=(3.6-spin)*Math.min(1,dt*1.2);mv.rotation.z-=dt*spin;xt.position.set(0,2.62,0);xt.rotation.set(.25*sin(t*5),.35+.3*sin(t*2.3),.12*sin(t*6.1))}
      else if(k==="fire"){const f=1.25+.18*sin(t*17)+.1*sin(t*29)+act*.7;mv.scale.set(1.35+act*.4+.08*sin(t*21),f,1.35+act*.4);mv.rotation.y=t*2.2}
      else if(k==="drum"){const s=act>0?(act>.86?.5*(act-.86)/.14-.02:0):.42+.1*sin(t*3);xt.position.set(0,1.18,.4);xt.rotation.set(-s*1.5,0,0);mv.scale.set(1+act*.16,1+act*.16,1-act*.25);mv.position.z=-act*.08}
      else{mv.position.y=2.62+.07*sin(t*1.7);mv.rotation.y=.12*sin(t*.8);for(let i=0;i<14;i++){const q=(t*1.5+i*.379)%1,a=i*2.4,r=.14+.56*((i*5%7)/7);set(drops,i,sin(a)*r*1.15,2.35-2.3*q,cos(a)*r*.75,0,0,0,q>.97?.001:1.1,1.2)}drops.instanceMatrix.needsUpdate=true}
      if(ring){ring.visible=e.alive&&born>.12;ring.rotation.y+=dt*(k==="wind"?.35:-.1);const o=e.near?.8:.38;rm.opacity+=(o-rm.opacity)*Math.min(1,dt*5);const g=ease(one((born-.1)/.35))*R/TAB.r[k];ring.scale.set(g,1,g)}
      if(!e.alive){u.dissolve.value=one(e.deadT*2);for(const c of[body,mv,xt])if(c)for(const i of c.children)i.visible=false;if(drops)drops.visible=false}},
    socket(n,v){return v.set(0,1.3,.2).applyMatrix4(b.matrixWorld)},dispose(){m.dispose();if(drops)drops.dispose()}};
}
const TABAB={};for(const k of ORDER)TABAB[k]={id:"sh_"+k,name:EL[k].name+" Tablet",school:EL[k].school};
NB.defStatus("sh_breeze",{name:"Following Wind",glyph:"fan",school:"gale",dur:.9,harmful:false,mods:{haste:TAB.haste},desc:"20% faster near the wind tablet."});
NB.defStatus("sh_drizzle",{name:"Honest Rain",glyph:"drop",school:"rime",dur:.9,harmful:false,desc:"Heals near the rain tablet."});
const tabMul=h=>1+(h.mods.shTab||0),tabsOf=h=>(h.vars.tabs||[]).filter(e=>e.alive&&!e.gone),tabOf=(h,k)=>tabsOf(h).find(e=>e.tab===k);
/* what a tablet does when it is its turn. big: he asked for it himself */
function ember(h,e,t,dmg){const m=solid("shember",FLAMEG),x0=e.x,z0=e.z,w=NB.rand(-1,1);sfx("lantern",{pitch:1.4,vol:.4});let X=t.x,Z=t.z;prop({dur:.34,drop(){give("shember",m)},update(dt,o){const k=o.t/.34;if(t.alive){X=t.x;Z=t.z}const s=sin(k*PI);m.position.set(lerp(x0,X,k)+w*s,lerp(1.6,1.1,k)+s*1.5,lerp(z0,Z,k)+w*s*.5);m.rotation.set(k*9,NB.time*6,0);m.scale.setScalar(1.05)}});
  later(h,.33,()=>{if(!t.alive)return;fx("burst",t.x,1.1,t.z,{school:"ember",n:12,speed:5,size:.22,up:3});fx("explode",t.x,t.z,1,{school:"ember",dur:.22});C.damage(e,t,dmg,{school:"ember",ability:TABAB.fire,kind:"minion",knock:1});C.status(t,"burn",{src:h,maxStacks:2+(h.mods.shBurn||0)})})}
const ACT={
 wind(h,e,big){if(!big)return;const r=TAB.r.wind*area(h);e.model.hit();sfx("gust",{pitch:1.3,vol:.6});fx("ring",e.x,e.z,r,{school:"gale",dur:.4});for(const t of C.circle("hero",e.x,e.z,r)){C.damage(e,t,40*tabMul(h),{school:"gale",ability:TABAB.wind,kind:"minion",knock:7,from:e});fx("slash",t.x,t.z,NB.ang(e,t),{school:"gale",len:2,arc:1.4,y:1})}},
 fire(h,e,big){const n=(big?3:1)+(NB.chance(h.mods.shFire||0)?1:0),l=[];for(let i=0;i<n;i++){const t=C.nearest("hero",e.x,e.z,TAB.r.fire+(big?2:0),l);if(!t)break;l.push(t);later(h,i*.07,()=>{if(t.alive&&e.alive)ember(h,e,t,(big?38:TAB.fire)*tabMul(h))})}if(l.length)e.model.hit();return l.length},
 drum(h,e,big){const r=TAB.r.drum*area(h),l=C.circle("hero",e.x,e.z,r);if(!l.length&&!big)return 0;e.model.hit();e.beats=(e.beats||0)+1;const deep=big||e.beats%2===0;later(h,.05,()=>{if(!e.alive)return;sfx("artDrum",{pitch:deep?.85:1.25,vol:deep?.7:.4});fx("ring",e.x,e.z,r,{school:"hollow",dur:.38});light(e.x,1.4,e.z,"hollow",deep?20:10,.25,6);
    for(const t of C.circle("hero",e.x,e.z,r)){C.damage(e,t,(big?44:TAB.drum)*tabMul(h),{school:"hollow",ability:TABAB.drum,kind:"minion",knock:big?0:1});C.status(t,"chill",{src:h,dur:1.6});if(deep&&!t.boss)C.status(t,"stun",{src:h,dur:.6+(h.mods.shStun||0)})}});return l.length},
 rain(h,e,big){if(!big)return;const r=TAB.r.rain*area(h);e.model.hit();sfx("rain",{pitch:1.3,vol:.7});fx("ring",e.x,e.z,r,{school:"rime",dur:.45});for(const t of C.circle("hero",e.x,e.z,r)){C.damage(e,t,40*tabMul(h),{school:"rime",ability:TABAB.rain,kind:"minion",knock:0});C.status(t,"chill",{src:h,dur:2})}if(NB.dist(h,e)<r+1){C.heal(h,h,5,{ability:TABAB.rain});fx("heal",h)}}};
/* put one down. The old one of the same element goes, so there are never more than four */
function plant(h,k,x,z,o={}){const v=h.vars,old=tabOf(h,k);if(old)C.kill(old,null);v.tabs=tabsOf(h);
  /* room between them, or nobody can read them */
  for(let n=0;n<4;n++)for(const e of v.tabs){const d=hyp(x-e.x,z-e.z);if(d<TAB.gap){const a=d>.05?Math.atan2(x-e.x,z-e.z):h.face;x=e.x+sin(a)*TAB.gap;z=e.z+cos(a)*TAB.gap*1.05}}
  const p=spot(x,z,.55),dur=v.done?2.5:(o.dur||TAB.life)*(1+(h.mods.shLife||0));   /* the room is clear: nothing stays behind */
  const e=C.minion({name:EL[k].name+" Tablet",tab:k,x:p.x,z:p.z,face:0,hp:50,maxHp:50,speed:0,r:.5,h:1.7,mass:50,fixed:true,ghost:true,untargetable:true,dur,model:tablet(k,h),wait:k==="fire"?.5:.9,
    ai(e,dt){const d=NB.dist(h,e),r=TAB.r[k]*area(h);e.near=d<r;
      if(k==="wind"){if(e.near&&(e.tk=(e.tk||0)-dt)<=0){e.tk=.35;C.status(h,"sh_breeze",{src:h})}return}
      if(k==="rain"){if(e.near&&(e.tk=(e.tk??.6)-dt)<=0){e.tk=1;C.status(h,"sh_drizzle",{src:h,dur:1.3});if(h.hp<h.maxHp)C.heal(h,h,TAB.mend*(1+(h.mods.shRain||0)),{quiet:true,ability:TABAB.rain});if(h.mods.shWet)for(const t of C.circle("hero",e.x,e.z,r))C.status(t,"chill",{src:h,dur:1.4})}return}
      if((e.wait-=dt*(C.has(h,"sh_breeze")&&h.mods.shBusy?1.35:1))<=0)e.wait=ACT[k](h,e)?TAB[k+"T"]:.25},
    onDeath(e){fx("burst",e.x,.4,e.z,{school:EL[k].school,n:8,speed:3,size:.18,up:2})}});
  v.tabs.push(e);fx("ground",p.x,p.z,1,{school:"steel",dur:4});tell("tablet",{h,k,e});return e}
/* compiled before the first fight, not in the middle of it */
if(NB.render&&NB.render.warmList)NB.render.warmList.push(()=>{const g=new T.Group(),q=geo("shrod",ROD);for(const m of[plain("#ffffff",.5),new T.MeshBasicMaterial({side:T.BackSide}),new T.MeshBasicMaterial()]){const i=new T.InstancedMesh(q,m,1);i.scale.setScalar(.001);g.add(i);const s=new T.Mesh(q,m);s.scale.setScalar(.001);g.add(s)}return g});
const sinkAll=h=>{for(const e of tabsOf(h))C.kill(e,null);if(h.vars.tabs)h.vars.tabs.length=0};

/* ================= 4. class ================= */
const nextOf=()=>{const h=NB.hero;return ORDER[h&&h.cls===ME&&h.vars?(h.vars.next||0)%4:0]};
const ready5=()=>{const h=NB.hero;return!!h&&h.cls===ME&&fullBells(h)};
const TABICON={wind:"wing",fire:"flame",drum:"drum",rain:"drop"};
const TABTEXT={wind:()=>"Near it you attack and cast 20% faster.",fire:()=>`It throws fire at foes: ${num(TAB.fire)} damage, and they burn.`,drum:()=>`It beats every ${TAB.drumT} seconds: ${num(TAB.drum)} damage and a slow.`,rain:()=>"Near it you slowly heal."};
const DMG={q:180,qn:5,fall:.86,e:120,r:230,ult:2700},HEAD={dur:1.35,back:.3};

/* his head comes back, once in every kingdom. A small state machine, so that nothing can cut it in half */
const kingdom=()=>(NB.run&&NB.run.state?NB.run.state.region||0:0)+1;
function loseHead(h){h.headUsed=kingdom();h.vars.head={t:0,step:0};h.cast=null;h.rush=null;h.bat=null;h.form=null;h.formId=(h.formId||0)+1;if(h.queue)h.queue.length=0;land(h);C.cleanse(h);sfx("woodfish",{pitch:.5});sfx("somersault",{pitch:.8,vol:.6});fx("burst",h.x,1.9,h.z,{school:"gale",n:14,speed:3,size:.26,up:3});const s=NB.kit.ui&&NB.kit.ui.say;if(s)try{s(h,"One moment, please","#f4ead0",1.1)}catch(x){}h.model.play("headless",{dur:HEAD.dur})}
function headTick(h,dt){const q=h.vars.head;if(!q)return;q.t+=dt;h.inv=Math.max(h.inv,.25);h.lock=Math.max(h.lock,.06);h.moveMul=0;
  if(q.step===0&&q.t>.34){q.step=1;sfx("tock",{pitch:.7})}
  if(q.step===1&&q.t>.62){q.step=2;sfx("tock",{pitch:1.1,vol:.6})}
  if(q.t>=HEAD.dur)headBack(h)}
function headBack(h){if(!h.vars.head)return;h.vars.head=null;h.inv=Math.max(h.inv,.6);h.lock=0;C.heal(h,h,h.maxHp*(HEAD.back+(h.mods.shHead||0)));sfx("bell",{pitch:1.1});fx("heal",h);fx("ring",h.x,h.z,3.2*area(h),{school:"gale",dur:.4});light(h.x,2,h.z,"gale",26,.35,7);for(const e of C.circle("hero",h.x,h.z,3.2*area(h)))C.damage(h,e,1,{school:"gale",kind:"second",ability:WINDAB,knock:14});tell("head",{h})}

NB.classes[ME]={
  id:ME,melee:true,name:"Shaman",trade:"The First of Three Immortals",heroName:"Tiger Might",title:"Of Cart Slow Kingdom",role:"Close range. Four tablets on the field, chain lightning, and two old friends who run along",difficulty:2,color:"#6fb7e8",
  blurb:"A tiger who learned to call rain, and did it honestly for twenty years. Then a monkey came to town, and there was a contest. He lost his head over it. He got it back.",
  hp:285,speed:6,
  resource:{name:"Incense",color:"#e9c27a",max:100,start:100,regen:8,desc:"Burns for spells. It comes back by itself, faster when you hit."},
  pips:{name:"Rain Bells",max:BELLS,color:"#bfe6ff",glyph:"bell",desc:`Light hits ring a bell. With five, the next Q or R is instant.\nIt hits 50% harder and heals ${num(MEND)}.`,get:h=>h.vars.bells||0},
  passive:{name:"His Head Comes Back",icon:{glyph:"skull",school:"gale"},desc:"Once in every kingdom, a deadly blow only takes his head off.\nHe puts it back on, with 30% health."},
  dash:{dist:4.5,time:.2,cd:1.3,desc:"A step on a small cloud. Rings a bell when you pass a tablet.",onDash(h){land(h);sfx("gust",{pitch:1.6,vol:.45});fx("trail",h,{school:"gale",dur:.25});if(tabsOf(h).some(e=>NB.dist(h,e)<2.6)){chime(h);fx("ring",h.x,h.z,1.6,{school:"gale",dur:.25})}}},
  glow(h,slot){const v=h.vars;if(!v||!v.tabs)return false;if(slot===2)return fullBells(h);if(slot===4){if(fullBells(h))return true;const t=C.nearest("hero",h.x,h.z,9);return!!t&&burning(t)}if(slot===3)return!tabsOf(h).length&&!!C.nearest("hero",h.x,h.z,12);return false},
  init(h){begin(h,fresh);
    NB.runOn("roomStart",()=>{h.vars.done=false;if(h.vars.head)headBack(h)});
    NB.runOn("roomClear",()=>{sinkAll(h);h.vars.done=true});
    NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("damage",e=>{if(e.src!==h||e.kind!=="hit"||!e.ability||!(e.ability.slot<2)||e.tgt.team!=="foe")return;
      if(e.ability.slot===0&&h.vars.bellId!==h.formId){h.vars.bellId=h.formId;chime(h,e.ability.form==="LLLL"?2:1);C.gain(4)}
      maybeWind(h,e)});
    NB.runOn("lethal",l=>{if(l.prevent||h!==NB.hero||h.headUsed===kingdom())return;l.prevent=true;loseHead(h)})},
  update(h,dt){moveOn(h,dt);holdCount(h);headTick(h,dt)},
  abilities:[
   {id:"sh_blade",name:"Order in the Weather",icon:{glyph:"sword",school:"gale"},school:"steel",range:2.9,cd:0,combo:3,lock:.46,wind:.14,anim:"attack1",
    desc:`Sword and gavel in turn for ${num(24)}. Each hit rings a rain bell.\nThe fourth is the gavel for ${num(75)}, and rings two.`},
   {id:"sh_heavy",name:"Down From the Clouds",icon:{glyph:"bolt",school:"gale"},school:"gale",range:8,cd:0,lock:.92,wind:.3,anim:"zap",
    desc:`Point the sword and lightning falls on a foe for ${num(110)}.\nIt reaches 8 steps.`},
   {id:"sh_chain",name:"Pass It On",icon:{glyph:"bolt",school:"hollow"},school:"gale",range:10,cd:4,cost:20,lock:.34,move:.5,castAnim:"gather",anim:"zap",castMove:.55,
    get cast(){return ready5()?0:.42},
    desc:`Lightning for ${num(DMG.q)} that jumps to ${DMG.qn} foes, a little weaker each time.\nIt also breaks the spell of the first foe.`,
    use(h,aim,ab){const sure=isTrue(h,ab),k=pay5(h,ab),t=pickFoe(h,aim,10.5),g=grip(h).clone();sfx("beam",{pitch:k>1?.75:1.05});sfx("procHit",{pitch:k>1?.8:1.2,vol:.6});light(g.x,g.y,g.z,"gale",24,.2,7);
      if(!t){const p=aim.clamp(7);zap([[g.x,g.y,g.z],[p.x,.2,p.z]],{w:.07});fx("ground",p.x,p.z,.7,{school:"steel",dur:3});return}
      const n=(k>1?DMG.qn+2:DMG.qn)+(h.mods.shJump||0),l=chainTo(h,t,n),P=[[g.x,g.y,g.z],...l.map(e=>[e.x,1.15,e.z])];zap(P,{w:k>1?.115:.08,step:.05,dur:.3});
      l.forEach((e,i)=>later(h,i*.05,()=>{if(!e.alive)return;fx("ring",e.x,e.z,1.1,{school:"gale",dur:.24});light(e.x,1.4,e.z,"gale",20,.16,6);hit(h,[e],DMG.q*k*Math.pow(DMG.fall,i),ab,{sure:sure&&!i,interrupt:!i,knock:3,heavy:!i||k>1,stop:i?0:.035,shake:i?.05:.2,sfx:i?"procHit":["hitHeavy","beam"]})}));tell("chain",{h,l,k})}},
   {id:"sh_tablet",get name(){return EL[nextOf()].name+" Tablet"},get icon(){const k=nextOf();return{glyph:TABICON[k],school:EL[k].school}},school:"gale",range:4,cd:5,charges:2,cost:20,lock:.5,wind:.2,move:.2,anim:"plant",
    get desc(){return`Slam down a tablet for ${num(DMG.e)}. Wind, fire, thunder and rain take turns.\n${TABTEXT[nextOf()]()}`},
    use(h,aim,ab){const sure=isTrue(h,ab),v=h.vars,k=ORDER[v.next%4],d=clamp(aim.dist||2,1.5,2.4),x=h.x+aim.dx*d,z=h.z+aim.dz*d,r=2.2*area(h);v.next=(v.next+1)%4;const e=plant(h,k,x,z);sfx("slam",{pitch:1.1});sfx("stamp",{pitch:.7});
      later(h,.1,()=>{thump(e.x,e.z,EL[k].school,1.4,26);rubble(e.x,e.z,7,3,.6);fx("explode",e.x,e.z,r,{school:EL[k].school,dur:.32});hit(h,C.circle("hero",e.x,e.z,r),DMG.e,ab,{sure,knock:6,heavy:true,stop:.04,shake:.26,from:e,school:EL[k].school,sfx:["hitHeavy","stamp"]})})}},
   {id:"sh_oil",name:"Boiling Oil",icon:{glyph:"pot",school:"ember"},school:"ember",range:9,cd:5,cost:25,lock:.42,move:.4,castAnim:"stir",anim:"lob",castMove:.45,
    get cast(){return ready5()?0:.75},
    desc:`Throw a ball of boiling oil for ${num(DMG.r)} damage.\nAlways a critical hit on a burning foe.`,
    use(h,aim,ab){const sure=isTrue(h,ab),k=pay5(h,ab),t=pickFoe(h,aim,10),g=grip(h).clone(),p=t?{x:t.x,z:t.z}:aim.clamp(8),m=solid("shball",BALLG),D=clamp(hyp(p.x-g.x,p.z-g.z)*.05,.24,.44),s=k>1?1.7:1.25;let tk=0;sfx("fire",{pitch:.7});sfx("whip",{pitch:.6,vol:.6});
      prop({dur:D,drop(){give("shball",m)},update(dt,o){if(t&&t.alive){p.x=t.x;p.z=t.z}const q=o.t/D;m.position.set(lerp(g.x,p.x,q),lerp(g.y,.9,q)+sin(q*PI)*1.1,lerp(g.z,p.z,q));m.rotation.set(0,Math.atan2(p.x-g.x,p.z-g.z)+PI,sin(o.t*30)*.2);m.scale.setScalar(s);if((tk-=dt)<=0){tk=.04;fx("burst",m.position.x,m.position.y,m.position.z,{school:"ember",n:3,speed:1.5,size:.2,up:1})}}});
      later(h,D,()=>{const r=(k>1?2.4:1.8)*area(h),l=join(t&&t.alive?[t]:[],C.circle("hero",p.x,p.z,r)),hot=l.some(burning);sfx("fire",{pitch:.5,vol:1.2});sfx("splash",{pitch:.7});fx("explode",p.x,p.z,r*1.15,{school:"ember",dur:.42});fx("ground",p.x,p.z,r*.8,{school:"ember",dur:4});fx("burst",p.x,.8,p.z,{school:"ember",n:22,speed:8,size:.26,up:6});light(p.x,1.6,p.z,"ember",hot?60:38,.35,11);if(hot)fx("column",p.x,p.z,{school:"ember",dur:.4,r:.8});
        hit(h,l,DMG.r*k,ab,{sure,crit:e=>burning(e)?1:0,knock:7,heavy:true,stop:hot?.08:.05,shake:hot?.45:.3,from:p,sfx:["hitHeavy","fire"]});tell("oil",{h,l,x:p.x,z:p.z})})}},
   {id:"sh_altar",name:"Wind, Clouds, Thunder, Rain",icon:{glyph:"cloud",school:"radiant"},school:"gale",range:8,ult:true,cd:1,lock:2.3,move:0,anim:"altar",
    desc:`Four slaps on the altar, then one bolt hits all near foes for ${num(DMG.ult)}.\nAfterwards all four tablets stand.`,
    use(h,aim,ab){altar(h,ab)}}
  ]};

/* the altar of the contest: a table, a cloth, incense, and a flag at every corner */
const ALTARG=()=>[[box(4.4,.5,3.6),"#6f6a62",{p:[0,.25,0],grad:.4}],[box(3.8,.5,3),"#8a857b",{p:[0,.72,0],grad:.3}],[box(3.9,.08,3.1),"#c9d2b4",{p:[0,.98,0],glow:.1}],[box(1.9,.1,.8),"#7a2a1c",{p:[0,1.72,1.0]}],[box(1.8,.55,.04),"#e8b13c",{p:[0,1.44,1.41],glow:.2}],...spiral(0,1.44,1.45,.17,CIN,[0,0,0],.3),...[-1,1].map(s=>[box(.12,.72,.5),"#5a1d12",{p:[s*.8,1.35,1.0]}]),
  [cyl(.2,.15,.2,10),BRZ,{p:[.6,1.87,1.0]}],...[-.07,0,.07].flatMap(x=>[seg([.6+x,1.95,1.0],[.6+x*1.7,2.4,1.0],.015,.015,"#c98a4a"),[sph(.035,5,4),"#ff7a3a",{p:[.6+x*1.7,2.42,1.0],glow:2.4}]]),
  ...ORDER.flatMap((k,i)=>{const x=i%2?1.95:-1.95,z=i<2?-1.55:1.55;return[seg([x,.5,z],[x,3.7,z],.05,.04,"#5b3a22"),[sph(.09,7,6),BRZ,{p:[x,3.75,z]}],[box(.62,1.5,.04),EL[k].d,{p:[x+(i%2?.34:-.34),2.85,z],glow:.3}],[box(.62,.14,.05),EL[k].c,{p:[x+(i%2?.34:-.34),2.12,z],glow:.7}],[sph(.15,8,6),EL[k].c,{p:[x+(i%2?.34:-.34),2.95,z+.04],s:[1,1,.35],glow:1.3}]]})];
function altar(h,ab){const X=h.x,Z=h.z,A=area(h),R=8*A,HIT=1.92,S=[.42,.76,1.1,1.44],UP=1.02,m=solid("shaltar",ALTARG),cl=[0,1,2,3,4].map(()=>solid("shcloud",CLOUDG));m.rotation.y=0;h.face=0;h.inv=Math.max(h.inv,1.6);C.status(h,"fortify",{dur:2.6,src:h});sfx("gong",{pitch:.8});sfx("root",{pitch:.6});rubble(X,Z,12,5);fx("ring",X,Z,3.4,{school:"gale",dur:.5});
  prop({dur:2.75,drop(){give("shaltar",m);cl.forEach(c=>give("shcloud",c));if(h.alive&&!h.vars.go)h.y=0},update(dt,o){const t=o.t,u=pop(one(t/.28)),e=one((t-2.35)/.36),y=-3.9*(1-u)-4*e*e;m.position.set(X,y,Z);if(t<2.72&&!h.vars.go)h.y=Math.max(0,UP*Math.min(1,u)*(1-e));
    cl.forEach((c,i)=>{const k=ease(one((t-S[1]+.1)/.4)),a=i/5*TAU+t*.5,r=R*.55*(1.7-.7*k),g=one((t-2.2)/.45);c.position.set(X+sin(a)*r*(i?1.15:.1),(i?5.2:6.2)+.25*sin(t*2+i)+g*2,Z+(i?cos(a)*r*.75-1:-2.6));c.rotation.y=a;c.scale.setScalar(Math.max(.001,(i?1.05:1.7)*k*(1-g)))})}});
  const near=r=>C.circle("hero",X,Z,r);
  S.forEach((s,i)=>later(h,s,()=>{const k=ORDER[i],a=PI/4+i*PI/2,p=[["gust",.7],["fan",.6],["artDrum",.7],["rain",.9]][i];sfx("stamp",{pitch:.6+.08*i,vol:1.1});sfx(p[0],{pitch:p[1]});plant(h,k,X+sin(a)*4,Z+cos(a)*3.6);fx("ring",X,Z,R*(.55+.12*i),{school:["gale","steel","hollow","rime"][i],dur:.42,fill:i===2});light(X,2.8,Z,EL[k].school,20+6*i,.3,12);NB.render.shake(.12+.05*i);
    if(i===0)for(const e of near(R*1.15)){C.interrupt(e);haul(e,X,Z,3.2,.8)}
    if(i===1)for(const e of near(R))C.status(e,"chill",{src:h,dur:2.6});
    if(i===2){near(R).slice(0,6).forEach((e,j)=>later(h,j*.03,()=>bolt(e.x,e.z,.6)));hit(h,near(R),60,ab,{kind:"second",knock:0,stop:0,sfx:"hitSteel",each:e=>C.status(e,"stun",{src:h,dur:1.1})})}
    if(i===3){C.heal(h,h,14,{ability:ab});fx("heal",h)}}));
  later(h,HIT-.3,()=>sfx("procHit",{pitch:.5,vol:.8}));
  later(h,HIT,()=>{sfx("slam",{pitch:.6,vol:1.3});sfx("beam",{pitch:.5,vol:1.2});bolt(X,Z+2.4,2.4,{dur:.5});for(let i=0;i<7;i++){const a=i/7*TAU+.2;later(h,.03+i*.025,()=>bolt(X+sin(a)*R*.68,Z+cos(a)*R*.68,.95))}
    fx("explode",X,Z,R*.8,{school:"gale",dur:.6});fx("ring",X,Z,R,{school:"radiant",dur:.55,fill:true});fx("ground",X,Z,4.4*A,{school:"steel",dur:6});light(X,4,Z,"gale",70,.5,18);hit(h,near(R),DMG.ult,ab,{interrupt:true,knock:16,heavy:true,stop:.12,shake:.9,sfx:"hitHeavy",from:{x:X,z:Z}})})}

/* ================= 5. the 21 forms ================= */
const M=(name,w,wind,chain,lock,anim,o)=>Object.assign({name,w,wind,chain,lock,anim,move:.3,school:"gale"},o);
/* only while this very blow is still going on */
const soon=(h,s,f)=>{const id=(h.formId||0)+1;C.after(Math.max(0,s),()=>{if(h.alive&&h.formId===id)f()})};
const soak=(e,h)=>C.status(e,"chill",{src:h,dur:2.4}),singe=(e,h,n=2)=>C.status(e,"burn",{src:h,stacks:n,maxStacks:3+(h.mods.shBurn||0)});
/* a big thing that hangs over its foe and drops on it at the moment of contact */
const drop=(h,q,c,key,parts,max,s,tail,high,tilt=0)=>{const m=solid(key,parts);goal(h,q,c,max);fx("ring",c.p.x,c.p.z,2.2*s,{school:"gale",dur:h.formHit});during(h,tail,()=>give(key,m),(t,w)=>{const p=goal(h,q,c,max),g=ease(one(t/(w*.5))),f=one((t-w*.66)/(w*.34)),o=one((t-w-tail+.24)/.24),b=t>w?.3*abs(sin((t-w)*17))*Math.exp(-(t-w)*9):0,z=t>w?Math.exp(-(t-w)*10)*.18:0;m.position.set(p.x,.02+high*(1-f*f)+b,p.z);m.rotation.set(tilt*(1-f)*g,h.face,.12*(1-f)*sin(t*10));m.scale.set(s*g*(1-o)*(1+z)+.001,s*g*(1-o)*(1-z)+.001,s*g*(1-o)*(1+z)+.001)})};

NB.forms[ME]={moves:{
 L:M("Order in the Weather",1,.13,.29,.42,"attack1",{school:"steel",range:2.9,lunge:2.6,desc:`A cut with the peach wood sword for ${num(24)} damage.`,
  start(){sfx("swing",{pitch:.95})},
  use(h,q,ab){fx("slash",h.x,h.z,q.ang,{school:"gale",len:3*area(h),arc:2.1,y:1.1,dir:1});hit(h,front(h,q,2.1,3),24,ab,{knock:3,sfx:"hitSteel",shake:.09})}}),
 LL:M("The Gavel Disagrees",1,.14,.3,.44,"attack2",{school:"steel",range:2.8,lunge:2.6,desc:`A knock with the gavel from the other side for ${num(26)} damage.`,
  start(){sfx("swing",{pitch:.75})},
  use(h,q,ab){fx("slash",h.x,h.z,q.ang,{school:"ember",len:2.9*area(h),arc:1.9,y:1,dir:-1});sfx("woodfish",{pitch:.7});hit(h,front(h,q,2.1,2.9),26,ab,{knock:4,sfx:"hitSteel",shake:.12})}}),
 LLL:M("One, Two, Bells",1,.13,.34,.5,"twocut",{school:"steel",range:3,lunge:2.6,arc:2.8,desc:`Two quick cuts for ${num(14)} damage each. The bells ring.`,
  start(){sfx("swing",{pitch:1.1})},
  use(h,q,ab){[1,-1].forEach((d,i)=>later(h,beat(h,i*.13),()=>{const a=h.face;fx("slash",h.x,h.z,a+d*.2,{school:"gale",len:3.1*area(h),arc:2.3,y:1+.25*i,dir:d});sfx("bellSmall",{pitch:1.1+.2*i,vol:.5});hit(h,C.cone("hero",h.x,h.z,a,2.4,3.1*area(h)),14,ab,{knock:2,stop:i?0:undefined,kind:i?"second":undefined,sfx:"hitSteel"})}))}}),
 LLLL:M("Case Closed",2,.24,.5,.7,"gavel",{school:"steel",range:3,lunge:2.8,arc:2.6,desc:`The gavel comes down: ${num(75)} damage. It rings two rain bells.`,
  start(h){sfx("swingHeavy",{pitch:1.05});fx("aura",h,{school:"gale",dur:.24,r:.9})},
  use(h,q,ab){const x=h.x+q.dx*2,z=h.z+q.dz*2;sfx("stamp",{pitch:.6,vol:1.2});sfx("woodfish",{pitch:.45,vol:1.2});thump(x,z,"gale",1.5,30);rubble(x,z,6,3,.55);fx("explode",x,z,2*area(h),{school:"gale",dur:.3});NB.render.shake(.2);hit(h,join(front(h,q,2,3.3),C.circle("hero",x,z,2*area(h))),75,ab,{knock:20,heavy:true,sfx:"hitHeavy"})}}),

 H:M("Down From the Clouds",3,.28,.76,.96,"zap",{range:8,lunge:0,arc:3,desc:`Lightning falls on a foe up to 8 steps away: ${num(110)} damage.`,
  start(h,q,ab,c){sfx("beam",{pitch:1.4,vol:.4});const p=goal(h,q,c,7);fx("ring",p.x,p.z,1.2,{school:"gale",dur:h.formHit})},
  use(h,q,ab,c){const p=goal(h,q,c,7),g=grip(h);bolt(p.x,p.z,1);fx("burst",g.x,g.y,g.z,{school:"gale",n:6,speed:4,size:.14,up:2});sfx("procHit",{pitch:1.05});sfx("beam",{pitch:.8});hit(h,join(c.target&&c.target.alive?[c.target]:[],C.circle("hero",p.x,p.z,1.5*area(h))),110,ab,{knock:5,heavy:true,from:p,sfx:"hitHeavy",shake:.22})}}),
 HH:M("And the Other Fork",3,.32,.82,1.02,"fork",{range:7,lunge:0,arc:2.4,desc:`Lightning splits from the sword: ${num(110)} damage to all foes in front.`,
  start(){sfx("swingHeavy",{pitch:1.1});sfx("beam",{pitch:1.2,vol:.4})},
  use(h,q,ab){const g=grip(h),L=7.2*area(h),l=front(h,q,1.35,7.2);sfx("procHit",{pitch:.95});sfx("beam",{pitch:.65});const pts=l.slice(0,4).map(e=>[e.x,1.1,e.z]);while(pts.length<3){const a=q.ang+(pts.length-1)*.45;pts.push([h.x+sin(a)*L*.85,.2,h.z+cos(a)*L*.85])}for(const p of pts)zap([[g.x,g.y,g.z],[lerp(g.x,p[0],.5)+NB.rand(-.5,.5),1.5,lerp(g.z,p[2],.5)+NB.rand(-.5,.5)],p],{w:.075,step:.01,dur:.28});light(h.x+q.dx*3,1.6,h.z+q.dz*3,"gale",36,.22,9);hit(h,l,110,ab,{knock:7,heavy:true,sfx:"hitHeavy",shake:.24})}}),
 HHH:M("The Sky Signs",4,.48,1.04,1.28,"skycall",{range:7.5,lunge:0,arc:6.3,desc:`Three bolts strike one place: ${num(215)} damage and a stun.`,
  start(h,q,ab,c){sfx("beam",{pitch:.6,vol:.6});sfx("gust",{pitch:.8,vol:.6});const p=goal(h,q,c,6.5),m=solid("shcloud",CLOUDG);fx("ring",p.x,p.z,3*area(h),{school:"gale",dur:h.formHit});during(h,.35,()=>give("shcloud",m),(t,w)=>{const g=goal(h,q,c,6.5),k=ease(one(t/(w*.6)))*(1-one((t-w-.1)/.25));m.position.set(g.x,5.2,g.z);m.rotation.set(0,t,0);m.scale.setScalar(2.1*k+.001)})},
  use(h,q,ab,c){const p=goal(h,q,c,6.5),r=3.1*area(h);bolt(p.x,p.z,1.7,{dur:.36});for(let i=0;i<2;i++){const a=q.ang+PI/2+i*PI;later(h,.05+i*.05,()=>bolt(p.x+sin(a)*r*.6,p.z+cos(a)*r*.6,.9))}sfx("slam",{pitch:.8});sfx("procHit",{pitch:.7,vol:1.1});rubble(p.x,p.z,10,5);fx("explode",p.x,p.z,r,{school:"gale",dur:.42});fx("ring",p.x,p.z,r*1.2,{school:"steel",dur:.35});light(p.x,2,p.z,"gale",55,.35,12);
    hit(h,C.circle("hero",p.x,p.z,r),215,ab,{interrupt:true,knock:5,heavy:true,stop:.06,shake:.42,from:p,sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:1})})}}),

 LH:M("Take the Stairs",3,.29,.7,.9,"rise",{range:3,lunge:6.2,desc:`Fly to a foe, and the wind throws it up: ${num(120)} damage.`,
  start(h,q,ab,c){sfx("gust",{pitch:1.2});if(c.target&&NB.dist(h,c.target)>3.2)fx("trail",h,{school:"gale",dur:h.formHit})},
  use(h,q,ab,c){const p=goal(h,q,c,2.2),r=2*area(h);sfx("gust",{pitch:.85,vol:1.1});sfx("fan",{pitch:1.2});fx("column",p.x,p.z,{school:"gale",dur:.5,r:1.2});for(let i=0;i<3;i++)later(h,i*.06,()=>fx("ring",p.x,p.z,1+i*.5,{school:"gale",dur:.35}));fx("slash",h.x,h.z,q.ang,{school:"gale",len:3.2,arc:1.6,y:1.5,heavy:true});hit(h,join(c.target&&c.target.alive&&NB.dist(h,c.target)-c.target.r<3.4?[c.target]:[],C.circle("hero",p.x,p.z,r)),120,ab,{heavy:true,sfx:"hitHeavy",each:e=>C.lift(e,2.4,.85)})}}),
 LLH:M("The Clouds Sit Down",3,.36,.84,1.04,"heavy1",{range:4.5,lunge:2.6,gap:1.6,arc:4,desc:`A rain cloud drops on a foe: ${num(180)} damage. It also slows.`,
  start(h,q,ab,c){sfx("gust",{pitch:.7});drop(h,q,c,"shcloud",CLOUDG,3.4,1.9,.34,3.6)},
  use(h,q,ab,c){const p=goal(h,q,c,3.4),r=2.8*area(h);sfx("splash",{pitch:.8});sfx("slam",{pitch:1});fx("explode",p.x,p.z,r,{school:"rime",dur:.4});fx("ring",p.x,p.z,r*1.2,{school:"rime",dur:.35});fx("ground",p.x,p.z,2,{school:"rime",dur:3});fx("burst",p.x,.6,p.z,{school:"rime",n:18,speed:7,size:.2,up:5});hit(h,C.circle("hero",p.x,p.z,r),180,ab,{knock:6,heavy:true,from:p,sfx:"hitHeavy",each:e=>soak(e,h)})}}),
 LLLH:M("The Block Comes Down",4,.42,1,1.2,"heavy1",{range:4.4,lunge:2.8,gap:1.6,arc:4,desc:`A gavel as big as a cart settles it: ${num(245)} damage and a stun.`,
  start(h,q,ab,c){sfx("swingHeavy",{pitch:.6});drop(h,q,c,"shblock",BLOCKG,3.4,1.02*area(h),.62,4.4,-.4)},
  use(h,q,ab,c){const p=goal(h,q,c,3.2),r=3*area(h);sfx("stamp",{pitch:.45,vol:1.3});sfx("slam",{pitch:.7});sfx("woodfish",{pitch:.3,vol:1.2});rubble(p.x,p.z,13,6);fx("explode",p.x,p.z,r,{school:"steel",dur:.35});fx("ring",p.x,p.z,r*1.25,{school:"gale",dur:.4});fx("ground",p.x,p.z,2.7,{school:"steel",dur:4});light(p.x,1.5,p.z,"radiant",36,.25,9);hit(h,C.circle("hero",p.x,p.z,r),245,ab,{interrupt:true,knock:3,heavy:true,stop:.07,shake:.46,from:p,sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:1})})}}),

 HL:M("Wet Sleeve",2,.17,.44,.6,"sleeve",{school:"rime",range:4,lunge:0,arc:3,desc:`Shake the rain out of a sleeve: ${num(55)} damage.\nFoes slip back and slow down.`,
  start(){sfx("fan",{pitch:.9})},
  use(h,q,ab){sfx("splash",{pitch:1.3});fx("slash",h.x,h.z,q.ang,{school:"rime",len:4.4*area(h),arc:2.2,y:.9,dir:-1});for(let i=0;i<4;i++){const a=q.ang-.7+i*.47;fx("burst",h.x+sin(a)*3,.7,h.z+cos(a)*3,{school:"rime",n:5,speed:5,size:.16,up:3})}hit(h,front(h,q,2.2,4.5),55,ab,{knock:11,sfx:"hitSteel",each:e=>soak(e,h)})}}),
 HHL:M("Loose Talisman",2,.2,.52,.7,"throw",{school:"ember",range:8,lunge:0,desc:`Throw a burning paper charm for ${num(105)} damage.\nThe foe burns, and Boiling Oil likes that.`,
  start(){sfx("paper",{pitch:1.1})},
  use(h,q,ab,c){const g=grip(h,"hand"),x0=g.x,y0=g.y,z0=g.z,m=solid("shcharm",CHARMG);sfx("paper",{pitch:.8});sfx("ignite",{pitch:1.2,vol:.7});prop({dur:.15,drop(){give("shcharm",m)},update(dt,o){const p=goal(h,q,c,7),k=one(o.t/.13);m.position.set(lerp(x0,p.x,k),lerp(y0,1.1,k)+sin(k*PI)*.35,lerp(z0,p.z,k));m.rotation.set(0,q.ang,o.t*24);m.scale.setScalar(1.7)}});
    later(h,.13,()=>{const p=goal(h,q,c,7);sfx("fire",{pitch:1});fx("explode",p.x,p.z,1.9*area(h),{school:"ember",dur:.36});fx("column",p.x,p.z,{school:"ember",dur:.3,r:.6});hit(h,C.circle("hero",p.x,p.z,1.8*area(h)),105,ab,{knock:3,heavy:true,from:p,sfx:"hitHeavy",each:e=>singe(e,h,3)})})}})
},fuse:{
 "2L":M("It Knows the Way Back",4,.22,.6,.8,"attack2",{range:8,lunge:0,arc:4,desc:`The lightning returns through up to 6 foes: ${num(215)} damage each.`,
  start(){sfx("beam",{pitch:1.3,vol:.6})},
  use(h,q,ab,c){const t=c.target&&c.target.alive?c.target:pickFoe(h,q,9),g=grip(h).clone();if(!t)return;const l=chainTo(h,t,6).reverse();sfx("procHit",{pitch:1.15});sfx("whip",{pitch:.9});zap([...l.map(e=>[e.x,1.15,e.z]),[g.x,g.y,g.z]],{w:.1,step:.025,dur:.3});fx("burst",g.x,g.y,g.z,{school:"gale",n:14,speed:6,size:.18,up:2});light(g.x,g.y,g.z,"gale",30,.25,8);for(const e of l)fx("ring",e.x,e.z,1.2,{school:"gale",dur:.25});hit(h,l,215*c.power,ab,{knock:0,heavy:true,stop:.04,shake:.28,sfx:["hitHeavy","beam"]})}}),
 "2H":M("Thunder Arrives Late",4,.44,1.04,1.26,"heavy1",{school:"hollow",range:4.6,lunge:2.4,arc:6.3,desc:`First the light, then the noise: ${num(335)} damage around you and a stun.`,
  start(h){sfx("warDrum",{pitch:.8,vol:.8});fx("aura",h,{school:"hollow",dur:h.formHit,r:1.4})},
  use(h,q,ab,c){const x=h.x+q.dx*1.3,z=h.z+q.dz*1.3,r=4.4*area(h);sfx("artDrum",{pitch:.55,vol:1.4});sfx("slam",{pitch:.7});[0,1,2].forEach(i=>later(h,i*.06,()=>fx("ring",x,z,r*(.5+i*.28),{school:i%2?"gale":"hollow",dur:.36,fill:!i})));fx("explode",x,z,r*.7,{school:"hollow",dur:.4});fx("ground",x,z,2.8,{school:"steel",dur:4});rubble(x,z,10,6,.8);light(x,2,z,"hollow",56,.35,13);hit(h,C.circle("hero",x,z,r),335*c.power,ab,{interrupt:true,knock:9,heavy:true,stop:.08,shake:.52,from:{x,z},sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:1})})}}),
 "3L":M("All Together Now",4,.24,.68,.88,"whirl",{range:3.6,lunge:2.8,arc:6.3,desc:`A slap in a circle for ${num(210)} damage. Every tablet strikes at once.`,
  start(){sfx("swingHeavy",{pitch:1});sfx("bellSmall",{pitch:.8})},
  use(h,q,ab,c){const r=3.8*area(h);fx("slash",h.x,h.z,q.ang,{school:"gale",len:r,arc:5.9,y:1.1,dir:1,heavy:true});sfx("stamp",{pitch:.8});sfx("bell",{pitch:1.4,vol:.6});hit(h,C.circle("hero",h.x,h.z,r),210*c.power,ab,{knock:6,heavy:true,sfx:"hitHeavy",shake:.3});tabsOf(h).forEach((e,i)=>later(h,.08+i*.07,()=>{if(!e.alive)return;const g=grip(h);fx("beam",g.x,g.y,g.z,e.x,1.4,e.z,{school:EL[e.tab].school,w:.18,dur:.2});ACT[e.tab](h,e,true)}))}}),
 "3H":M("Timber",4,.5,1.14,1.36,"push",{range:5.5,lunge:2,gap:2,arc:2,desc:`A stone tablet as tall as a gate falls over: ${num(345)} damage.`,
  start(h){sfx("root",{pitch:.6});sfx("tock",{pitch:.4});const m=solid("shstele",STELEG);during(h,.55,()=>give("shstele",m),(t,w)=>{const u=pop(one(t/(w*.42))),f=one((t-w*.62)/(w*.38)),a=h.face,o=one((t-w-.3)/.25),b=t>w?.06*sin((t-w)*34)*Math.exp(-(t-w)*10):0;m.position.set(h.x+sin(a)*1.1,-4.6*(1-u)-1*o,h.z+cos(a)*1.1);m.rotation.set(PI/2*f*f*f-b,a,0);m.scale.setScalar(1.15*area(h))})},
  use(h,q,ab,c){const L=6.2*area(h),x=h.x+q.dx,z=h.z+q.dz;sfx("slam",{pitch:.6,vol:1.3});sfx("stamp",{pitch:.4,vol:1.2});for(let i=0;i<4;i++){const d=1.2+i*1.35;fx("ground",x+q.dx*d,z+q.dz*d,1.3,{school:"steel",dur:4});fx("burst",x+q.dx*d,.3,z+q.dz*d,{school:"steel",n:9,speed:7,size:.24,up:4})}rubble(x+q.dx*3.6,z+q.dz*3.6,12,6);fx("ring",x+q.dx*3,z+q.dz*3,3.6,{school:"steel",dur:.35});hit(h,C.line("hero",h.x,h.z,q.ang,L,3*area(h)),345*c.power,ab,{knock:4,heavy:true,stop:.08,shake:.55,sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:.8})})}}),
 "4L":M("Who Wants a Bath",4,.22,.64,.84,"sleeve",{school:"ember",range:4.4,lunge:2,arc:3,desc:`Splash the rest of the oil: ${num(220)} damage in front, and foes burn.`,
  start(){sfx("splash",{pitch:.9})},
  use(h,q,ab,c){sfx("fire",{pitch:.8});fx("slash",h.x,h.z,q.ang,{school:"ember",len:5*area(h),arc:2.3,y:.9,dir:-1,heavy:true});for(let i=0;i<5;i++){const a=q.ang-.9+i*.45,d=2.4+(i%2)*1.3;later(h,i*.02,()=>{fx("burst",h.x+sin(a)*d,.5,h.z+cos(a)*d,{school:"ember",n:8,speed:5,size:.24,up:4});fx("ground",h.x+sin(a)*d,h.z+cos(a)*d,.9,{school:"ember",dur:3})})}hit(h,front(h,q,2.3,5),220*c.power,ab,{knock:5,heavy:true,shake:.28,sfx:["hitHeavy","fire"],each:e=>singe(e,h,3)})}}),
 "4H":M("The Cauldron Goes Over",4,.52,1.18,1.4,"push",{school:"ember",range:5.4,lunge:1.6,gap:2.2,arc:3,desc:`Push the whole cauldron over: ${num(350)} damage in front, and foes burn.`,
  start(h){sfx("root",{pitch:.7});sfx("fire",{pitch:.6,vol:.8});const m=solid("shpot",POTG),o=solid("shoil",OILG);let tk=0;during(h,.6,()=>{give("shpot",m);give("shoil",o)},(t,w,dt)=>{const u=pop(one(t/(w*.42))),f=ease(one((t-w*.66)/(w*.4))),a=h.face,e=one((t-w-.34)/.26),X=h.x+sin(a)*1.9,Z=h.z+cos(a)*1.9,s=.95;m.position.set(X,-2.4*(1-u)-2.2*e*e,Z);m.rotation.set(1.25*f,a,.04*sin(t*24)*(1-f));m.scale.setScalar(s);o.rotation.copy(m.rotation);v2.set(0,1.72*s,0).applyEuler(m.rotation);o.position.set(X+v2.x,m.position.y+v2.y,Z+v2.z);o.visible=t<w+.05;o.scale.setScalar(s);if(t<w&&u>.8&&(tk-=dt)<=0){tk=.07;fx("burst",X,1.9,Z,{school:"ember",n:4,speed:2,size:.2,up:3})}})},
  use(h,q,ab,c){const L=6*area(h);sfx("fire",{pitch:.45,vol:1.3});sfx("splash",{pitch:.55,vol:1.2});sfx("bell",{pitch:.4});for(let i=0;i<9;i++){const a=q.ang+(i%3-1)*.42,d=2.4+(i/3|0)*1.4;later(h,(i/3|0)*.05,()=>{const x=h.x+sin(a)*d,z=h.z+cos(a)*d;fx("ground",x,z,1.2,{school:"ember",dur:4});fx("burst",x,.5,z,{school:"ember",n:9,speed:6,size:.28,up:5});if(i%3===1)fx("explode",x,z,1.9,{school:"ember",dur:.4})})}light(h.x+q.dx*3.4,1.6,h.z+q.dz*3.4,"ember",60,.45,12);hit(h,front(h,q,1.9,L/area(h)),350*c.power,ab,{knock:8,heavy:true,stop:.08,shake:.52,sfx:["hitHeavy","fire"],each:e=>singe(e,h,3)})}})
},arts:{
 H3LH:M("Fifty Tables",5,.72,1.28,1.5,"push",{range:8,lunge:0,bat:false,arc:3,desc:`A tower of fifty tables falls over in a long line: ${num(800)} damage.`,
  start(h){h.inv=Math.max(h.inv,h.formHit+.3);sfx("tock",{pitch:.6});const N=14,im=inst("shtable",TABLEG,N),H=.74;let k0=-1;during(h,.7,()=>give("shtable",im),(t,w)=>{const a=h.face,s=sin(a),c=cos(a),f=one((t-w*.66)/(w*.34)),g=f*f*f,o=one((t-w-.4)/.3);for(let i=0;i<N;i++){const u=one((t-i*.026)/.12),n=Math.min(N,(t/.03)|0);if(n>k0&&n<N){k0=n;if(n%3===0)sfx("tock",{pitch:.7+n*.05,vol:.5})}const an=PI/2*clamp(g*(1.12-.012*i),0,1),R=.4+i*H,b=t>w?.5*abs(sin((t-w)*14+i))*Math.exp(-(t-w)*7):0,wob=.05*i*sin(t*9)*(1-f)*.5,F=1.4+sin(an)*R,Y=cos(an)*R-.4+(1-u)*2+b;set(im,i,h.x+s*F+c*wob,Math.max(0,Y)-1.2*o*o,h.z+c*F-s*wob,an,a+(i%2?.14:-.1),0,(1.12+.02*(i%3))*u*(1-o)+.001)}im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab){const L=11.5*area(h);sfx("slam",{pitch:.55,vol:1.4});sfx("stamp",{pitch:.5,vol:1.2});for(let i=0;i<6;i++)later(h,i*.02,()=>{const d=1.6+i*1.75,x=h.x+q.dx*d,z=h.z+q.dz*d;fx("ground",x,z,1.7,{school:"steel",dur:4});fx("explode",x,z,1.9,{school:"steel",dur:.35});rubble(x,z,4,5,.9);if(i%2)sfx("tock",{pitch:.5+.1*i})});light(h.x+q.dx*5,2,h.z+q.dz*5,"radiant",50,.35,14);hit(h,C.line("hero",h.x,h.z,q.ang,L,3.8*area(h)),800,ab,{interrupt:true,knock:12,heavy:true,stop:.1,shake:.7,sfx:"hitHeavy"})}}),
 LL2HH:M("All Three Brothers",5,.6,1.2,1.42,"skycall",{range:7,lunge:5,gap:1.6,bat:false,arc:6.3,desc:`Deer, goat and tiger arrive together: ${num(760)} damage around the foe.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.3);sfx("gust",{pitch:.7});sfx("growl",{pitch:.8});const w=h.formHit;goal(h,q,c,5);soon(h,w-.34,()=>{const p=goal(h,q,c,5);sfx("bullCharge",{pitch:1.3,vol:.7});brother(0,p.x,p.z,h.face,-1,1.6,.3);brother(1,p.x,p.z,h.face,1,1.6,.34);fx("ring",p.x,p.z,4.4*area(h),{school:"gale",dur:.34})})},
  use(h,q,ab,c){const p=goal(h,q,c,5),r=4.6*area(h);sfx("slam",{pitch:.65,vol:1.2});sfx("procHit",{pitch:.65,vol:1.1});bolt(p.x,p.z,2,{dur:.4});for(const d of[-.95,.95])fx("slash",p.x-sin(q.ang+d)*2,p.z-cos(q.ang+d)*2,q.ang+d,{school:d>0?"radiant":"gale",len:4.4,arc:1.6,y:1.4,dir:d>0?1:-1,heavy:true});rubble(p.x,p.z,12,7);fx("explode",p.x,p.z,r,{school:"gale",dur:.5});fx("ring",p.x,p.z,r*1.2,{school:"gale",dur:.42,fill:true});fx("ground",p.x,p.z,3.2,{school:"steel",dur:5});light(p.x,2.6,p.z,"gale",70,.45,14);tell("gust",{h,x:p.x,z:p.z,t:c.target});hit(h,C.circle("hero",p.x,p.z,r),760,ab,{interrupt:true,knock:14,heavy:true,stop:.1,shake:.66,from:p,sfx:"hitHeavy"})}}),
 HL4H:M("A Cold Dragon in the Oil",5,.62,1.22,1.44,"push",{school:"rime",range:7,lunge:0,bat:false,arc:6.3,desc:`The oil was cold all along. A dragon rises: ${num(780)} damage and a freeze.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.3);sfx("frost",{pitch:.6});sfx("root",{pitch:.7});goal(h,q,c,5);const m=solid("shpot",POTG),w0=h.formHit;fx("ring",c.p.x,c.p.z,4.2*area(h),{school:"rime",dur:w0});during(h,.75,()=>give("shpot",m),(t,w)=>{const p=goal(h,q,c,5),u=pop(one(t/(w*.5))),e=one((t-w-.45)/.28);m.position.set(p.x,-2.6*(1-u)-2.6*e*e,p.z);m.rotation.set(0,h.face,.07*sin(t*30)*one(t/w)*(t<w?1:0));m.scale.setScalar(1.05)});
    const N=16,im=inst("shdrake",DRAKEG,N),hd=solid("shdrakeh",DRAKEH);im.count=N;during(h,.75,()=>{give("shdrake",im);give("shdrakeh",hd)},(t,w)=>{const p=goal(h,q,c,5),k=one((t-w+.12)/.3),e=one((t-w-.42)/.3),up=ease(k)*(1-e*e),pt=s=>{const y=1.2+s*4.6*up,a=s*5.4+t*3,r=1.15*sin(one(s)*PI*.9)*up;return[p.x+sin(a)*r,y,p.z+cos(a)*r]};for(let i=0;i<N;i++){const s=i/N,b=pt(s);set(im,i,b[0],b[1],b[2],.4*sin(i),t*2+i*.4,0,k>0?(.42+.3*s)*Math.min(1,up*3)+.001:.001)}im.instanceMatrix.needsUpdate=true;const n=pt(1.02);hd.position.set(n[0],n[1],n[2]);hd.rotation.set(.35,h.face+PI+.4*sin(t*5),0);hd.scale.setScalar(k>0?1.25*Math.min(1,up*3)+.001:.001)})},
  use(h,q,ab,c){const p=goal(h,q,c,5),r=4.6*area(h);sfx("glassBreak",{pitch:.6});sfx("frost",{pitch:.5,vol:1.2});sfx("slam",{pitch:.7});for(let i=0;i<6;i++){const a=i/6*TAU;later(h,.02*i,()=>fx("column",p.x+sin(a)*r*.6,p.z+cos(a)*r*.6,{school:"rime",dur:.4,r:.6}))}fx("explode",p.x,p.z,r,{school:"rime",dur:.55});fx("ring",p.x,p.z,r*1.2,{school:"rime",dur:.45,fill:true});fx("ground",p.x,p.z,3.6,{school:"rime",dur:5});light(p.x,3,p.z,"rime",75,.5,15);hit(h,C.circle("hero",p.x,p.z,r),780,ab,{interrupt:true,knock:4,heavy:true,stop:.1,shake:.62,from:p,sfx:"hitHeavy",each:e=>C.status(e,e.boss?"chill":"freeze",{src:h})})}})
}};
/* the dragon who kept the oil cold: beads of ice, and a face */
const DRAKEG=()=>[[sph(.62,10,8),"#8fdcf2",{s:[1,.8,1],glow:.35,grad:.3}],[cone(.2,.55,5),"#e6fbff",{p:[0,.35,-.5],r:[-.8,0,0],glow:.6}]];
const DRAKEH=()=>[[box(.9,.62,1.1),"#7fd0ea",{p:[0,.1,0],glow:.3,grad:.3}],[box(.66,.36,.9),"#a5e6f7",{p:[0,-.02,.85],glow:.35}],[box(.6,.14,.8),"#4f9fc0",{p:[0,-.32,.7],r:[.3,0,0]}],...[-1,1].flatMap(s=>[[sph(.12,8,6),"#fff6c8",{p:[s*.32,.34,.48],glow:2.4}],seg([s*.25,.4,-.3],[s*.55,1.15,-.9],.11,.02,"#f4fdff",{glow:.6}),seg([s*.3,-.02,1.2],[s*.9,-.3,1.5],.035,.01,"#f4fdff",{glow:.8}),[cone(.06,.2,5),"#ffffff",{p:[s*.2,-.22,1.2],r:[PI,0,0]}]]),[cone(.34,.8,6),"#e6fbff",{p:[0,.3,-.85],r:[-1.2,0,0],glow:.5}]];

/* ================= 6. body: a broad tiger in a wet robe and a crooked hat, sword right, gavel left ================= */
{
const{DEF,a,loft,tube,ring,rod,slab,ball,dot,nut,sheet,both,flip,xf,around,STEP_L,STEP_R,WIDE,TUCK,REST,HEAVY_L,HEAVY_R,FEET,compile,evalKeys,NC,smooth}=NB.kit.heroes;
const K={fur:"#ee8a35",fur2:"#b85a1c",str:"#2a1714",wh:"#fff3df",wh2:"#d8bf9c",robe:"#4e6c8f",robe2:"#22334d",wet:"#2f4565",wet2:"#16233a",iv:"#f4ead0",iv2:"#bba980",saf:"#eba52f",saf2:"#a8641a",hat:"#1f1c28",hat2:"#0e0c14",gold:"#e2b04a",gold2:"#8a5a1e",red:"#c8331f",red2:"#741b12",wood:"#a9623a",wood2:"#6b3520",eye:"#c9ff8a",nose:"#7d2f2c",boot:"#2b2530",paper:"#f7d66a"};
const TOR=[[-.1,.205,.17],[.04,.22,.185],[.18,.255,.195],[.31,.28,.19],[.4,.2,.155],[.48,.1,.1]];
const on=(R,q,y,out=0)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;const p=R[i],n=R[i+1],u=clamp((y-p[0])/(n[0]-p[0]),0,1);return[sin(q)*(lerp(p[1],n[1],u)+out),y,cos(q)*(lerp(p[2],n[2],u)+out)]};
const tuft=(p,r,c,c2,x)=>a(tube(p,[[r,r*.6],[r*1.2,r*.75],[r*.8,r*.5],[.004,.004]],6,9),c,0,1,0,Object.assign({c2,grad:.12},x));
const line=(p,r,c,x)=>a(tube(p,[r*.3,r,r*.9,r*.15],6,p.length*4),c,0,1,0,Object.assign({grad:0},x));
/* a paw: broad pad, four toes, small pale claws */
const paw=(y,k)=>[a(ball,K.fur,[0,y,0],[.088*k,.09*k,.084*k],0,{c2:K.fur2}),...[-.056,-.019,.019,.056].flatMap(o=>[a(ball,K.fur,[o*k,y-.05*k,.052*k],[.027*k,.034*k,.034*k],0,{c2:K.wh2}),a(ball,K.wh,[o*k,y-.075*k,.08*k],[.009*k,.012*k,.018*k],0,{grad:0})])];
/* a quarter of a long robe, with an ivory hem drawn like clouds */
const gown=(m,w,r0,r1,len,out=0)=>{const hx=sin(m)*r0,hz=cos(m)*r0;return(u,v)=>{const q=m-w+2*w*u,r=lerp(r0,r1,Math.pow(v,.8))+out;return[sin(q)*r-hx,-v*len*(1-.04*sin(u*PI*3+m)),cos(q)*r-hz]}};
const drape=(cloth,par,m,r0,r1,len,y,o)=>{const dx=sin(m)*(r1-r0),dz=cos(m)*(r1-r0),L=hyp(dx,len,dz);return cloth(par,[sin(m)*r0,y,cos(m)*r0],L,Object.assign({axis:[dx,-len,dz],n:[sin(m),0,cos(m)],min:Math.max(-.05,hyp(dx,dz)/L*.45),legs:true,k:40,d:5,gr:9,cone:.4},o))};

/* peach wood, not steel: a sword for things that are not quite there. Three bells on the guard */
const SWORD=()=>[a(rod(.024,.026,.24,8),K.red2,[0,0,0],1,0,{c2:K.red}),...[-.07,-.02,.03,.08].map(y=>a(ring(.027,.006,9,4),K.gold,[0,y,0],1,[PI/2+.2,0,0])),a(ball,K.gold,[0,-.14,0],[.04,.034,.04]),a(slab(.3,.05,.07,.02),K.gold,[0,.145,0],1,0,{c2:K.gold2}),...[-.13,0,.13].map((x,i)=>a(loft([[-.055,.034],[-.045,.036],[-.01,.026],[.012,.008]],9),K.gold,[x,.115-(i===1?.0:.012),i===1?.055:.0],1,0,{c2:K.gold2,glow:.25})),
  a(tube([[0,.16,0],[0,.4,0],[0,.8,0],[0,1.08,0],[0,1.26,0]],[[.052,.02],[.062,.021],[.058,.019],[.046,.016],[.003,.003]],8,22),"#d98a52",0,1,0,{c2:K.wood,grad:.1,glow:.16}),a(tube([[0,.2,.02],[0,.6,.021],[0,1.0,.018],[0,1.2,.008]],[.009,.012,.01,.002],5,16),"#d6f2ff",0,1,0,{glow:1.4,grad:0}),a(tube([[0,.2,-.02],[0,.6,-.021],[0,1.0,-.018],[0,1.2,-.008]],[.009,.012,.01,.002],5,16),"#d6f2ff",0,1,0,{glow:1.4,grad:0})];
/* the magistrate's block. He kept it after the last case */
const GAVEL=()=>[a(slab(.25,.44,.3,.03),K.red,[0,.17,0],1,0,{c2:K.red2,grad:.25}),...[-.03,.37].map(y=>a(slab(.275,.07,.325,.02),K.gold,[0,y,0],1,0,{c2:K.gold2,glow:.12})),...[-1,1].map(s=>a(ring(.075,.016,14,5),K.paper,[0,.17,s*.155],1,0,{glow:.6,grad:0})),...[-1,1].map(s=>a(ball,K.paper,[0,.17,s*.152],[.025,.025,.012],0,{glow:.6,grad:0}))];

const habit=(P,t,rig,wait,list)=>{const dt=clamp(t-(rig.ht??t),0,.05),e=rig.ent;rig.ht=t;if(!rig.hab){const b=Float32Array.from(P);rig.hab=list.map(h=>compile(b,h,rig.D.rig.hip/.8));rig.hb=new Float32Array(NC);rig.hw=0;rig.still=0}
  rig.still=e&&(e.moving>.25||e.alive===false||e.cast)?0:rig.still+dt;let c=rig.still-wait,o=null;if(c>0){let all=0;for(const h of rig.hab)all+=h.d+h.gap;c%=all;for(const h of rig.hab){if(c<h.d){o=h;break}c-=h.d;if(c<h.gap)break;c-=h.gap}}
  if(o){evalKeys(o,c/o.d,rig.hb);if(o.fn)o.fn(rig.hb,c/o.d,t,rig)}rig.hw=o?Math.min(1,rig.hw+dt*6):Math.max(0,rig.hw-dt*7);if(rig.hw>0){const w=smooth(rig.hw);for(let i=0;i<NC;i++)P[i]=lerp(P[i],rig.hb[i],w)}};

const RA=DEF.rogue.arms,CARRY={R:[-1.75,-.2,.46],W:[-2.7,.1,0],L:[1.6,-.24,.44],V:[2.2,.1,0]};
DEF[ME]={color:"#8fd0ff",tip:[1.24,.12],ink:"#141019",rimCol:"#d6ecff",rim:.44,spinAt:.18,
 rig:{hip:.8,hipW:.13,thigh:.37,shin:.36,ankle:.085,chest:.13,shX:.29,shY:.35,ua:.3,fa:.29,neck:.45,neckZ:.05},
 build({add,pair,cloth,group,rig}){
  add("hips","hips",()=>[a(loft([[-.18,.2,.18],[-.02,.215,.185],[.16,.205,.17]],14),K.robe,0,1,0,{c2:K.robe2}),a(loft([[-.03,.232,.2],[.05,.238,.206],[.12,.222,.19]],16),K.saf,0,1,0,{c2:K.saf2}),a(ball,K.saf,[.1,.045,.19],[.055,.045,.035],[0,.4,0],{c2:K.saf2}),...[[.09,-.02,.02],[.14,.0,-.02]].map(([x,y,d])=>a(tube([[x,.03,.205],[x+.02+d,-.12,.235],[x+.03+d*2,-.3+y,.235]],[[.026,.01],[.034,.012],[.03,.01]],6,8),K.saf,0,1,0,{c2:K.saf2}))]);
  for(const[n,m,w,r1,len]of[["F",0,.56,.33,.56],["B",PI,.74,.38,.6],["L",1.45,.72,.37,.57],["R",-1.45,.72,.37,.57]]){const s=drape(cloth,"hips",m,.21,r1,len,.0);
    add(s,"gown"+n,()=>[a(sheet("tmg"+n,gown(m,w,.21,r1,len),12,6,.026),K.robe,0,1,0,{c2:K.robe2,grad:.2}),a(sheet("tmh"+n,(u,v)=>{const f=gown(m,w,.21,r1,len,.014);return f(u,lerp(.8+.07*abs(sin(u*PI*4)),1.02,v))},24,2,.03),K.iv,0,1,0,{c2:K.iv2,grad:.1,glow:.08})])}
  /* four little tablets on a string, so that he always knows whose turn it is */
  const st=cloth("hips",[-.17,.02,.14],.24,{axis:[-.1,-1,.35],k:16,d:2,g:12,wob:1});add(st,"tabs",()=>ORDER.map((k,i)=>a(slab(.062,.105,.026,.008),EL[k].c,[-.075+i*.05,-.1-.035*(i%2),.045+.012*i],1,[0,0,(i-1.5)*.16],{c2:EL[k].d,glow:.4})));
  add("chest","chest",()=>[a(loft(TOR,16,2.2),K.robe,0,1,0,{c2:K.robe2}),a(loft([[.3,.1,.03,0,.17],[.44,.07,.03,0,.13]],8),K.wh,0,1,0),
    /* crossed collar, ivory over saffron */
    ...[[1,.052,K.saf,K.saf2,.006],[-1,.05,K.iv,K.iv2,.018]].map(([s,r,c,c2,o])=>a(tube([on(TOR,s*2.4,.43,.02),on(TOR,s*1.25,.43,.02+o),on(TOR,s*.62,.33,.02+o),on(TOR,s*.1,.16,.02+o),on(TOR,-s*.4,-.02,.012+o)],[[r*.6,r*.34],[r,r*.4],[r,r*.36],[r*.9,r*.34]],7,20),c,0,1,0,{c2,grad:.05})),a(ring(.21,.03,20,5),K.iv,[0,.415,-.01],[1,.78,1],[PI/2,0,0],{c2:K.iv2}),
    /* where a head goes: a bit of cloud, and a red cord to show the place */
    a(ball,"#ffffff",[0,.455,.02],[.105,.05,.095],0,{glow:.5,grad:0}),...[0,1,2,3,4].map(i=>a(ball,"#ffffff",[sin(i*1.26)*.07,.47,.02+cos(i*1.26)*.065],[.05,.04,.05],0,{glow:.5,grad:0})),a(ring(.1,.02,20,6),K.red,[0,.475,.02],1,[PI/2,0,0],{glow:.2}),
    /* a cloud collar: from above he is an orange head on a pale cloud */
    ...around(6,(x,z,q)=>[a(ball,K.saf,[x*.235,.385-.05*abs(x),z*.175],[.135,.03,.115],[z*.3,0,-x*.42],{c2:K.saf2}),a(ball,K.iv,[x*.225,.402-.05*abs(x),z*.165],[.118,.032,.098],[z*.3,0,-x*.42],{c2:K.iv2,glow:.06})]),
    /* a wet cloud on the back */
    ...[[0,.16,.1],[.105,.12,.07],[-.105,.12,.07]].map(([x,y,r])=>a(ball,K.iv,[x,y,-.185],[r,r*.72,.025],0,{c2:K.iv2}))]);
  /* sleeves that were in the rain: wide, dark, heavy */
  pair("u",()=>[a(loft([[.09,.05],[.05,.12],[-.03,.135],[-.15,.12],[-.31,.115]],12),K.robe,0,1,0,{c2:K.robe2}),a(ring(.122,.016,14,5),K.iv,[0,-.02,0],1,[PI/2-.15,0,.1],{c2:K.iv2})]);
  pair("f",()=>[a(loft([[.05,.112],[-.06,.13],[-.16,.158],[-.235,.182],[-.24,.16],[-.12,.06]],14),K.wet,0,1,0,{c2:K.wet2}),a(loft([[-.18,.17],[-.235,.192],[-.25,.18]],14),K.iv,0,1,0,{c2:K.iv2,glow:.08}),a(loft([[-.1,.062],[-.27,.058]],10),K.fur,0,1,0,{c2:K.fur2}),a(ring(.062,.012,12,4),K.str,[0,-.262,0],1,[PI/2,0,0],{grad:0}),...paw(-.32,1.18)]);
  pair("t",()=>[a(loft([[.04,.1],[-.14,.108],[-.36,.085]],10),K.wet2,0,1,0,{})]);
  pair("s",()=>[a(loft([[.04,.08],[-.1,.084],[-.32,.066]],10),K.iv,0,1,0,{c2:K.iv2}),...[-.06,-.15,-.24].map((y,i)=>a(ring(.08-.005*i,.009,12,4),K.wet,[0,y,0],1,[PI/2+(i%2?.3:-.3),0,0],{grad:0}))]);
  /* cloud shoes with thick white soles */
  pair("o",()=>[a(loft([[-.085,.082,.155,0,.05],[-.045,.084,.158,0,.05]],12,2.4),K.wh,0,1,0,{c2:K.wh2}),a(loft([[-.045,.078,.15,0,.045],[.0,.07,.11,0,.015],[.07,.066,.07]],12,2.3),K.boot,0,1,0,{}),a(tube([[-.05,-.03,.17],[0,.01,.225],[.05,-.03,.17]],[.02,.032,.02],6,8),K.wh,0,1,0,{c2:K.wh2})]);

  /* the head: broad, orange, moustache of a scholar, one ear that a dog had */
  add("head","head",()=>{const y=.21,f=(q,h,out=0)=>{const r=.225*Math.sqrt(Math.max(.05,1-Math.pow((h-.02)/.26,2)));return[sin(q)*(r+out),y+h,cos(q)*(r*.92+out)]};return[
    a(loft([[-.2,.08,.09,0,.05],[-.14,.16,.15,0,.03],[-.04,.218,.196,0,.005],[.07,.226,.205,0,-.005],[.16,.185,.178,0,-.012],[.225,.09,.09,0,-.015],[.24,.02,.02,0,-.015]],18,2.15),K.fur,[0,y,0],1,0,{c2:K.fur2,grad:.12}),
    /* muzzle and chin */
    ...both([a(ball,K.wh,[.058,y-.075,.19],[.082,.062,.07],0,{c2:K.wh2,fill:1.2}),a(ball,K.wh,[.105,y+.07,.168],[.05,.034,.024],[-.2,.5,.3],{grad:0}),a(ball,"#1b1210",[.096,y+.022,.187],[.05,.032,.022],[0,.42,.16],{grad:0}),a(ball,K.eye,[.097,y+.022,.198],[.036,.024,.018],[0,.42,.16],{grad:0,glow:1.7}),a(ball,"#1b1210",[.098,y+.022,.216],[.008,.02,.006],[0,.42,0],{grad:0}),
      line([[.03,y+.062,.212],[.09,y+.088,.196],[.17,y+.105,.13]],.02,K.str)]),a(ball,K.wh,[0,y-.135,.165],[.07,.045,.055],0,{c2:K.wh2}),a(ball,K.nose,[0,y-.03,.262],[.04,.026,.024],0,{grad:0,fill:1.4}),a(ball,K.fur,[0,y+.025,.215],[.045,.06,.045],0,{grad:0}),line([[0,y-.05,.262],[0,y-.1,.25]],.01,K.str),line([[-.07,y-.108,.232],[-.03,y-.118,.244],[0,y-.1,.25],[.03,y-.118,.244],[.075,y-.102,.23]],.009,K.str),
    /* stripes: arcs only. Three over the brow, three down every cheek */
    ...[[.14,.62],[.175,.5],[.205,.34]].map(([h,w])=>line([f(-w,h-.012,.008),f(-w*.5,h+.008,.012),f(0,h+.002,.014),f(w*.5,h+.008,.012),f(w,h-.012,.008)],.0165,K.str)),...both([[.05,1.1],[-.01,1.18],[-.07,1.12]].map(([h,q])=>line([f(q-.28,h-.005,.012),f(q,h+.006,.014),f(q+.42,h+.03,.01)],.02,K.str))),
    /* cheek ruffs */
    ...both([[-.03,.1,.17],[-.09,.08,.19],[-.145,.04,.15]].map(([h,z,L],i)=>tuft([[.16,y+h,z-.02],[.2+L*.25,y+h-.02,z-.05],[.2+L*.6,y+h-.07-.02*i,z-.09],[.2+L*.85,y+h-.14-.02*i,z-.12]],.055,K.wh,K.wh2,{fill:1.2}))),
    /* a scholar's moustache and beard */
    ...both([a(tube([[.02,y-.055,.25],[.1,y-.08,.255],[.17,y-.17,.225],[.19,y-.29,.2]],[.012,.018,.014,.003],6,14),"#4a3a3c",0,1,0,{c2:"#8d7a74",grad:0})]),tuft([[0,y-.15,.19],[0,y-.22,.215],[.01,y-.32,.2],[-.01,y-.42,.165]],.05,K.wh,K.wh2,{fill:1.25}),
    /* ears: a good one, and one with a history */
    a(ball,K.fur2,[-.19,y+.2,-.035],[.095,.1,.045],[0,-.3,.4],{grad:0}),a(ball,K.fur,[-.185,y+.197,-.015],[.082,.087,.04],[0,-.3,.4],{grad:0}),a(ball,"#ffe6cf",[-.18,y+.192,.014],[.05,.056,.022],[0,-.3,.4],{grad:0}),a(ball,K.wh,[-.195,y+.205,-.075],[.045,.045,.02],[0,-.3,.4],{grad:0}),
    a(ball,K.fur2,[.19,y+.185,-.035],[.095,.076,.045],[0,.3,-.7],{grad:0}),a(ball,K.fur,[.184,y+.182,-.015],[.08,.062,.04],[0,.3,-.7],{grad:0}),a(ball,K.wh,[.195,y+.19,-.075],[.045,.036,.02],[0,.3,-.7],{grad:0}),a(slab(.07,.055,.025,.006),"#8fb4dc",[.228,y+.222,.012],1,[0,.2,-.5],{grad:0}),
    /* stripes on the back of the head: that is the side the player sees */
    ...[[.1,.62],[.03,.72],[-.05,.66]].map(([h,w])=>line([f(PI-w,h-.02,.01),f(PI-w*.5,h+.008,.014),f(PI,h+.02,.016),f(PI+w*.5,h+.008,.014),f(PI+w,h-.02,.01)],.02,K.str)),
    /* the hat: tall, black, not quite straight, with a charm on the front that he wrote himself */
    a(loft([[.185,.142,.14,0,-.03],[.215,.15,.148,.003,-.03],[.245,.142,.14,.006,-.032]],18),K.gold,[0,y,0],1,[0,0,-.03],{c2:K.gold2,glow:.12}),a(loft([[.21,.13,.128,.005,-.03],[.33,.115,.112,.02,-.036],[.44,.125,.118,.045,-.045],[.53,.15,.132,.08,-.055],[.55,.1,.09,.085,-.057]],16,2.5),K.hat,[0,y,0],1,0,{c2:K.hat2,grad:.2}),
    a(slab(.11,.25,.014,.004),K.paper,[.025,y+.365,.092],1,[-.06,0,-.13],{glow:.5,grad:0}),...[[0,.43],[.008,.375],[0,.32]].map(([x,h],i)=>line([[-.012+x+.022,y+h-.005,.103],[.018+x+.022,y+h+.008,.105],[.042+x+.022,y+h-.012,.103]],.0085,K.red)),a(ball,K.gold,[.086,y+.57,-.057],[.04,.035,.04],0,{glow:.2})]});
  rig.B.head.scale.setScalar(1.16);
  const rb=cloth("head",[.05,.62,-.2],.42,{axis:[.1,-1,-.35],n:[0,0,-1],min:.05,k:9,d:2.4,g:9,wob:1.8});add(rb,"ribbon",()=>[-1,1].map(s=>a(sheet("tmrib"+s,(u,v)=>[s*.05+(u-.5)*.07+.03*s*v,-v*.4,-.05*sin(v*5+s)],3,7,.012),s>0?K.saf:K.iv,0,1,0,{c2:s>0?K.saf2:K.iv2,grad:.1})));
  /* tail: it has its own opinion */
  const t1=cloth("hips",[0,-.02,-.19],.3,{axis:[.1,-.35,-1],n:[0,0,-1],min:.1,k:26,d:3,g:4,wob:1.6}),t2=cloth(t1.g,[.03,-.105,-.28],.32,{axis:[.15,.25,-1],n:[0,0,-1],min:-.2,k:18,d:2.6,g:-3,wob:2.6});
  add(t1,"tail1",()=>[a(tube([[0,0,.05],[.01,-.05,-.1],[.03,-.1,-.29]],[.068,.072,.07],9,10),K.fur,0,1,0,{c2:K.fur2,grad:.05}),a(ring(.068,.02,12,5),K.str,[.012,-.06,-.12],1,[.35,0,0],{grad:0}),a(ring(.067,.02,12,5),K.str,[.024,-.09,-.24],1,[.25,0,0],{grad:0})]);
  add(t2,"tail2",()=>[a(tube([[0,0,.02],[.03,.02,-.14],[.05,.16,-.3],[.04,.34,-.34]],[.07,.069,.067,.05],9,14),K.fur,0,1,0,{c2:K.fur2,grad:.05}),a(ring(.066,.02,12,5),K.str,[.024,.01,-.09],1,[.1,0,0],{grad:0}),a(ring(.065,.02,12,5),K.str,[.045,.11,-.24],1,[.85,0,0],{grad:0}),a(ring(.06,.02,12,5),K.str,[.048,.22,-.32],1,[1.3,0,0],{grad:0}),a(ball,K.str,[.04,.36,-.34],[.07,.1,.07],[-.1,0,0],{grad:0})]);
  add("W","sword",SWORD,{tip:true});add("V","gavel",GAVEL,{tip:true});
  const ts=cloth("W",[0,0,-.16],.26,{axis:[0,-1,0],k:10,d:1.8,g:14,wob:1.4});add(ts,"tassel",()=>[a(ball,K.red,[0,-.03,0],[.03,.036,.03]),a(tube([[0,-.05,0],[0,-.16,0],[.01,-.27,0]],[.016,.034,.022],7,7),K.red,0,1,0,{c2:K.red2})]);
 },
 base:{R:[-.72,-.24,.44],W:[-.34,.72,0],L:[.78,-.34,.4],V:[.25,.12,0],eR:.25,eL:.3,c:[-.03,.12,0],h:[0,-.1,0],n:[.02,-.05,.04],p:[0,-.03,0],fR:[-.2,0,-.08,0,-.42],fL:[.19,0,.1,0,.34]},
 run:{R:[-1.75,-.24,.46],W:[-2.5,.35,0],L:[1.45,-.28,.46],V:[1.5,.2,0],eR:.3,eL:.3,c:[.1,0,0],n:[-.1,0,.04],p:[0,-.06,0]},
 gait:{T:.46,lean:.24,bob:.06,lift:.24,twist:.22,stride:1.05,sw:[.12,.03,.4,.05],roll:.08},
 idle(P,t,rig){P[21]+=sin(t*1.1)*.01;P[24]+=sin(t*1.7)*.02;
  habit(P,t,rig,3.2,[
   /* is it still on? He checks more often than he admits */
   {d:3.6,gap:3,k:[[0,"s",{}],[.16,"s",{L:[1.35,.44,.4],V:[1.7,.5,0],eL:.9,n:[.1,0,0]}],[.3,"O",{n:[.05,.3,.22],L:[1.35,.48,.38]}],[.42,"s",{n:[.05,-.3,-.22]}],[.54,"s",{n:[-.06,0,0],L:[1.35,.56,.38]}],[.66,"I",{n:[.16,0,0],sq:-.03,L:[1.3,.48,.36]}],[.8,"s",{sq:0}],[1,"s",{$base:1}]]},
   /* was that a dog? */
   {d:3.8,gap:3.4,k:[[0,"s",{}],[.1,"I",{n:[-.1,1.0,.05],c:[-.08,.35,0],sq:.04,p:[0,0,0],W:[.5,.5,0]}],[.38,"l",{}],[.48,"I",{n:[-.1,-1.0,-.05],c:[-.08,-.35,0],W:[-.9,.5,0]}],[.72,"l",{}],[.86,"s",{n:[.14,0,0],c:[.04,0,0],sq:-.02}],[1,"s",{$base:1}]]}])},
 pose:Object.assign({},DEF.rogue.pose,{carry:{...CARRY,c:[.06,0,0]},
  up:{R:[-.35,.5,.42],W:[-.15,1.25,0],L:[.8,-.05,.48],V:[.4,.7,0],eR:.7,eL:.5,c:[-.16,.1,0],n:[-.16,0,0]},fwd:{R:[-.12,.12,.58],W:[0,.12,0],L:[1.1,-.2,.46],V:[1.2,.3,0],eR:.5,eL:.4,c:[.16,.2,0],n:[-.08,-.15,0]},
  win:{R:[-.6,.46,.42],W:[-.2,1.3,0],L:[.5,.36,.42],V:[.3,1.1,0],eR:.6,eL:.7,c:[-.18,0,0],n:[-.1,0,.12]}}),
 moves:{
  attack1:{k:[[.2,"O",{R:[-1.7,.24,.46],W:[-1.9,.8,.3],eR:.7,L:[.7,-.26,.4],V:[.2,.3,0],c:[-.06,-.62,0],h:[.04,-.28,0],n:[-.02,.6,.04],p:[0,-.05,-.1],...STEP_L}],[.3,"s",{W:[-2.1,.86,.3]}],[.4,"I",{R:[.08,-.1,.57],W:[.6,-.14,.2],L:[1.35,-.24,.42],c:[.22,.42,0],h:[.16,.2,0],n:[-.14,-.4,.03],p:[.02,-.13,.24]}],[.48,"l",{W:[.72,-.18,.2]}],[.68,"o",{R:[.66,-.22,.48],W:[1.7,-.3,.1],c:[.16,.66,0],n:[-.06,-.6,.06]}],[1,"s",{c:[.06,.4,0],n:[-.04,-.32,.05],p:[.01,-.08,.12],W:[1.5,0,0]}]]},
  attack2:{k:[[.2,"O",{L:[1.7,.26,.46],V:[1.7,.9,0],eL:.7,R:[-.9,-.2,.42],W:[-.4,.6,0],c:[-.06,.64,0],h:[.04,.28,0],n:[-.02,-.6,-.04],p:[0,-.05,-.08],...STEP_R}],[.3,"s",{V:[1.9,1,0]}],[.4,"I",{L:[-.05,-.08,.58],V:[-.35,-.1,0],R:[-1.5,-.22,.44],W:[-2,.4,0],c:[.24,-.42,0],h:[.18,-.2,0],n:[-.16,.4,0],p:[-.02,-.15,.24],sq:-.03}],[.5,"l",{V:[-.42,-.14,0]}],[.7,"o",{L:[-.5,-.2,.5],V:[-1.2,-.2,0],c:[.16,-.62,0],n:[-.08,.56,0],sq:0}],[1,"s",{c:[.06,-.4,0],n:[-.04,.32,0],p:[-.01,-.08,.12]}]]},
  attack3:{glow:.4,k:[[.2,"O",{R:[-.5,.5,.4],W:[-.3,1.9,0],L:[.5,.5,.4],V:[.3,1.8,0],eR:.8,eL:.8,c:[-.36,0,0],h:[-.12,0,0],n:[.16,0,0],p:[0,.02,-.08],lift:.14,sq:.08,...STEP_L}],[.42,"I",{R:[-.2,-.22,.56],W:[.1,-.4,0],L:[.2,-.22,.54],V:[-.1,-.4,0],eR:.3,eL:.3,c:[.46,0,0],h:[.32,0,0],n:[-.42,0,0],p:[0,-.24,.24],lift:0,sq:-.12}],[.56,"l",{sq:-.08}],[.68,"b",{sq:.02}],REST]},
  twocut:{k:[[.14,"O",{R:[-1.6,.1,.5],W:[-2,.4,.4],L:[.8,-.2,.42],c:[0,-.6,0],n:[0,.55,0],p:[0,-.06,-.06],...STEP_L}],[.28,"I",{R:[.3,-.02,.56],W:[1.1,.02,.4],c:[.16,.5,0],h:[.12,.2,0],n:[-.1,-.45,0],p:[.02,-.12,.18]}],[.42,"o",{R:[.72,.22,.46],W:[1.9,.5,.4],c:[.02,.66,0]}],[.56,"i",{R:[-.5,-.12,.58],W:[-1.2,-.12,.4],L:[1.5,-.1,.44],c:[.2,-.4,0],h:[.14,-.16,0],n:[-.12,.38,0],p:[-.02,-.14,.24]}],[.68,"l",{W:[-1.4,-.16,.4]}],REST]},
  /* the gavel, with both shoulders behind it */
  gavel:{legs:.9,glow:.5,k:[[.3,"O",{L:[.35,.56,.38],V:[.2,2.1,0],eL:.9,R:[-1.3,.0,.5],W:[-1.8,.5,0],eR:.5,c:[-.42,.28,0],h:[-.16,.1,0],n:[.22,-.25,0],p:[0,.04,-.12],sq:.1,lift:.1,...FEET.toes}],[.38,"s",{c:[-.5,.3,0],V:[.2,2.3,0]}],[.48,"I",{L:[.06,-.26,.58],V:[0,-.5,0],eL:.2,R:[-1.7,-.1,.5],W:[-2.3,.4,0],c:[.56,-.1,0],h:[.4,0,0],n:[-.5,.08,0],p:[0,-.32,.24],lift:0,sq:-.17,...FEET.brace}],[.62,"l",{sq:-.12}],[.74,"b",{sq:.03}],REST]},
  /* the sword up, and then where it should fall */
  zap:{legs:.7,glow:.9,k:[[.24,"O",{R:[-.4,.56,.42],W:[-.2,1.5,0],eR:.8,L:[1.1,-.22,.42],V:[.9,.4,0],c:[-.24,-.3,0],h:[-.06,-.1,0],n:[-.1,.3,0],p:[0,.02,-.08],sq:.07,...FEET.toes}],[.36,"s",{W:[-.2,1.65,0],sq:.09}],[.46,"I",{R:[-.02,.08,.6],W:[.02,.06,0],eR:.4,L:[1.7,.0,.48],V:[2.1,.4,0],c:[.24,.34,0],h:[.14,.12,0],n:[-.16,-.32,0],p:[0,-.16,.2],sq:-.05,...FEET.lunge}],[.68,"l",{W:[.02,.12,0]}],REST]},
  fork:{legs:.8,glow:.9,k:[[.3,"O",{R:[-1.7,.3,.5],W:[-2.2,.6,0],eR:.7,L:[.4,-.1,.46],V:[-.3,.5,0],c:[-.08,-.8,0],h:[.02,-.4,0],n:[-.04,.76,0],p:[-.04,-.12,-.14],sq:-.04,...FEET.back}],[.4,"s",{W:[-2.4,.7,0]}],[.48,"I",{R:[-.1,.06,.62],W:[-.1,.04,0],L:[1.6,-.1,.48],V:[2,.3,0],c:[.2,.2,0],h:[.12,.1,0],n:[-.12,-.18,0],p:[.03,-.2,.18],...FEET.lunge}],[.7,"o",{R:[.55,.06,.56],W:[1.1,.08,0],c:[.14,.66,0],n:[-.04,-.55,0]}],REST]},
  /* calls it down with both arms */
  skycall:{legs:1,glow:1,k:[[.14,"O",{R:[-.6,-.3,.46],W:[-.6,.2,0],L:[.6,-.3,.46],V:[.6,.2,0],c:[.32,0,0],h:[.24,0,0],n:[-.1,0,0],p:[0,-.26,0],sq:-.12,...FEET.squat}],[.36,"O",{R:[-.5,.62,.42],W:[-.1,1.5,0],L:[.55,.56,.42],V:[.3,1.3,0],eR:.9,eL:.9,c:[-.34,0,0],h:[-.14,0,0],n:[-.28,0,0],p:[0,.05,-.04],sq:.12,lift:.12,...FEET.toes}],[.5,"s",{W:[-.1,1.65,0],lift:.16}],[.6,"I",{R:[-.1,-.2,.6],W:[0,-.3,0],L:[.7,-.24,.5],V:[.6,-.1,0],c:[.5,.06,0],h:[.36,0,0],n:[-.46,0,0],p:[0,-.3,.18],lift:0,sq:-.17,...FEET.brace}],[.74,"l",{sq:-.12}],[.84,"b",{sq:.02}],REST]},
  sleeve:{legs:.6,k:[[.24,"O",{L:[-.55,-.06,.42],V:[-1.2,.3,0],eL:.7,R:[-1.3,-.24,.46],W:[-2,.4,0],c:[.06,-.62,0],h:[.04,-.26,0],n:[0,.55,0],p:[0,-.1,-.08],...STEP_L}],[.42,"I",{L:[.75,.08,.6],V:[1.5,.2,0],eL:.5,c:[.1,.46,0],h:[.08,.2,0],n:[-.06,-.4,0],p:[0,-.12,.16]}],[.6,"o",{L:[1.7,.12,.56],V:[2.6,.1,0],c:[.04,.7,0],n:[0,-.6,0]}],REST]},
  /* both palms and all the weight of a tiger */
  push:{legs:1,glow:.4,k:[[.26,"O",{R:[-.6,-.1,.36],W:[-1.7,.8,0],L:[.6,-.1,.36],V:[1.3,.9,0],eR:.7,eL:.7,c:[-.1,0,0],h:[.06,0,0],n:[-.06,0,0],p:[0,-.16,-.14],sq:-.05,...FEET.back}],[.42,"s",{p:[0,-.2,-.18],c:[-.16,0,0],sq:-.08}],[.54,"I",{R:[-.22,.06,.58],W:[-1.3,1.0,0],L:[.22,.06,.58],V:[.8,1.2,0],eR:.5,eL:.5,c:[.36,0,0],h:[.26,0,0],n:[-.36,0,0],p:[0,-.24,.3],sq:.04,fR:[-.17,0,-.46,.95,-.3],fL:[.17,0,.46,0,.1]}],[.74,"l",{}],REST]},
  /* one tablet, straight down */
  plant:{legs:.8,glow:.6,k:[[.24,"O",{L:[.3,.52,.36],V:[.2,1.6,0],eL:.9,R:[-1.2,-.05,.48],W:[-1.8,.4,0],c:[-.26,.2,0],h:[-.08,0,0],n:[.1,-.15,0],p:[0,.03,-.06],sq:.08,lift:.08,...FEET.toes}],[.4,"I",{L:[.1,-.36,.52],V:[0,-.9,0],eL:.1,R:[-1.5,.0,.5],W:[-2.1,.6,0],c:[.52,-.08,0],h:[.38,0,0],n:[-.44,.05,0],p:[0,-.32,.14],sq:-.16,lift:0,...FEET.brace}],[.62,"l",{sq:-.1}],[.76,"b",{sq:.02}],REST]},
  gather:{loop:true,d:.9,glow:1,legs:.5,k:[[0,"s",{R:[-.35,.46,.42],W:[-.1,1.45,0],eR:.8,L:[.34,.3,.42],V:[.2,.9,0],eL:.8,c:[-.14,-.1,0],n:[-.18,.06,0],p:[0,-.05,-.04],...WIDE}]],fn(P,k,t){const s=sin(t*30);P[24]+=s*.05;P[16]+=s*.012;P[20]+=cos(t*26)*.014;P[4]+=sin(t*9)*.01}},
  /* stirring what is not a soup */
  stir:{loop:true,d:.7,glow:.8,legs:.5,k:[[0,"s",{R:[-.1,.0,.5],W:[0,-.5,0],eR:.6,L:[.7,-.2,.42],V:[.8,.4,0],c:[.22,0,0],n:[.12,0,0],p:[0,-.12,0],...WIDE}]],fn(P,k,t){const q=k*TAU;P[15]+=sin(q)*.22;P[17]+=cos(q)*.05;P[23]-=sin(q)*.3;P[10]+=sin(q)*.12}},
  lob:{legs:.7,at:.3,k:[[.14,"O",{R:[-1.5,-.3,.5],W:[-2.4,-.3,0],L:[.6,.1,.46],V:[.4,.6,0],c:[.1,-.6,0],n:[0,.5,0],p:[0,-.14,-.12],...FEET.back}],[.3,"I",{R:[-.15,.36,.58],W:[0,.8,0],L:[1.4,-.2,.44],c:[.0,.3,0],h:[.06,.1,0],n:[-.08,-.25,0],p:[0,-.02,.2],sq:.06,...FEET.lunge}],[.6,"o",{R:[.1,.5,.48],W:[.2,1.4,0]}],REST]},
  /* wind, clouds, thunder, rain, and then the sentence. lock 2.3 s: slaps at .42 .76 1.1 1.44, the bolt at 1.92 */
  altar:{legs:1,glow:1,at:.725,k:[[.08,"O",{L:[.4,.5,.38],V:[.3,1.6,0],eL:.9,R:[-.7,.3,.46],W:[-.4,1.4,0],eR:.6,c:[-.2,0,0],n:[-.1,0,0],p:[0,0,0],sq:.06,...WIDE}],
   ...[.159,.287,.416,.544].flatMap((k,i)=>[[k,"i",{L:[.12+(i%2?.18:-.05),-.16,.56],V:[0,-.5,0],c:[.34,i%2?-.2:.12,0],n:[-.26,i%2?.15:-.1,0],p:[0,-.2,.05],sq:-.09,W:[-.4+i*.1,1.45,0]}],[k+.026,"l",{}],[Math.min(k+.09,.6),"O",{L:[.4,.52,.38],V:[.3,1.7,0],c:[-.18-.03*i,0,0],n:[-.14,0,0],p:[0,.0+.01*i,0],sq:.05+.01*i,R:[-.6,.36+.04*i,.46]}]]),
   [.66,"O",{R:[-.12,.68,.42],W:[0,1.62,0],eR:.95,L:[1.2,.3,.5],V:[1.2,.7,0],c:[-.42,0,0],n:[-.4,0,0],p:[0,.06,0],lift:.22,sq:.13}],[.725,"I",{R:[-.05,-.16,.62],W:[0,-.4,0],eR:.3,L:[1.5,-.1,.52],V:[1.8,.3,0],c:[.56,0,0],h:[.3,0,0],n:[-.5,0,0],p:[0,-.32,.12],lift:0,sq:-.18,...FEET.brace}],[.84,"l",{sq:-.12}],[.92,"b",{sq:.02}],REST]},
  /* feels for it where it should be, looks for it where it is, puts it on the wrong way, turns it round */
  headless:{legs:1,k:[[.1,"O",{R:[-1.5,.1,.46],W:[-1.8,.5,0],L:[1.5,.1,.46],V:[1.8,.5,0],eR:.6,eL:.6,c:[-.2,0,0],p:[0,-.03,-.04],sq:.05,n:[0,0,0],...WIDE}],[.24,"s",{L:[.3,.36,.24],V:[.6,1.2,0],eL:.9,R:[-.3,.34,.24],W:[-.9,1.2,0],eR:.9,c:[0,0,0]}],[.3,"s",{L:[.3,.26,.24],R:[-.3,.4,.24]}],[.36,"s",{L:[.3,.42,.24],R:[-.3,.26,.24],c:[0,.1,0]}],[.56,"i",{L:[.25,-.52,.5],V:[1.4,-.4,0],R:[-.15,-.54,.5],W:[-1.8,.1,0],eL:.2,eR:.2,c:[.5,0,0],h:[.42,0,0],p:[0,-.4,.02],sq:-.05,...FEET.squat}],[.74,"O",{L:[.42,.24,.26],V:[1.4,.9,0],R:[-.42,.24,.26],W:[-1.5,1.0,0],eL:.9,eR:.9,c:[-.06,0,0],h:[0,0,0],p:[0,-.04,0],sq:.04}],[.8,"l",{sq:-.04}],[.9,"s",{L:[.75,.22,.28],R:[-.1,.22,.28],c:[0,.12,0],sq:0}],[.95,"I",{sq:-.05}],REST]},
  dash:{legs:1,out:.18,k:[[.2,"O",{...CARRY,c:[.1,0,0],h:[.55,0,0],n:[-.42,0,0],p:[0,-.16,.05],lift:.16,sq:.08,fR:[-.12,.2,-.56,1.2,0],fL:[.12,.3,-.2,.9,0]}],[.7,"s",{h:[.46,0,0]}],[1,"o",{h:[.14,0,0],n:[-.1,0,0],p:[0,-.16,0],lift:0,sq:-.08,...STEP_L}]]}
 },
 temper:{lean:1.05,twist:1.02,low:.95,jump:.85,sq:1.15,step:1,flip:0,hold:1.15},
 arms:Object.assign({},RA,{ld:{R:[-1.6,-.1,.46],W:[-2.2,.3,0],L:[1.0,-.1,.44],V:[1.2,.5,0],eR:.5,eL:.5},hi:{R:[-.55,.52,.4],W:[-.3,2,0],L:[.5,.54,.38],V:[.3,2,0],eR:.8,eL:.9},lo:{R:[-.2,-.24,.57],W:[.1,-.34,0],L:[.15,-.26,.57],V:[0,-.4,0],eR:.3,eL:.2},lo3:null,
  ga:{R:[-.55,-.08,.38],W:[-1.2,1,0],L:[.5,-.08,.36],V:[.9,1,0],eR:.6,eL:.6}}),
 sockets:{weapon:["W",[0,0,1.18]],hand:["V",[0,0,.35]]},
 after(rig,P,dt){
  const e=rig.ent,q=e&&e.vars&&e.vars.head,H=rig.B.head,R=rig.R;
  if(!q){if(rig.off){rig.off=false;H.position.set(0,R.neck,R.neckZ)}return}
  rig.off=true;
  /* seconds of the scene as a share of it. The head is a child of the chest: the floor is about .95 below the neck */
  const k=one(q.t/HEAD.dur),fl=-.62-(P[4]||0)-.2;let x,y,z,rx=0,ry=0,rz=0;
  if(k<.17){const u=k/.17;x=.34*u;y=lerp(R.neck+.24*sin(u*PI*.6),fl,u*u);z=R.neckZ+.36*u;rx=u*4;rz=-u*2.2}
  else if(k<.5){const u=(k-.17)/.33;x=.34+.16*ease(u);y=fl+.34*abs(sin(u*PI*2.4))*(1-u)*(1-u);z=R.neckZ+.36+.18*ease(u);rx=4+2.28*ease(u);rz=-2.2-4.08*ease(u);ry=.9*sin(q.t*9)*u}
  else if(k<.6){x=.5;y=fl;z=R.neckZ+.54;rx=TAU;rz=-TAU;ry=.9*sin(q.t*9)}
  else if(k<.76){const u=smooth((k-.6)/.16);x=lerp(.5,0,u);y=lerp(fl,R.neck+.02,u)+.1*sin(u*PI);z=lerp(R.neckZ+.54,R.neckZ,u)+.16*sin(u*PI);ry=PI*u}
  else{const u=smooth(one((k-.86)/.1));x=0;y=R.neck-.03*sin(one((k-.76)/.06)*PI);z=R.neckZ;ry=PI+PI*u}
  /* on the floor the lean of the chest must not carry it away */
  if(k<.6){const c=P[9]+P[6],Y=y-.13;v2.set(x,Y*cos(c)-z*sin(-c)*-1,z*cos(c)+Y*sin(c)*-1);if(k>.36){y=v2.y+.13;z=v2.z}}
  H.position.set(x,y,z);H.rotation.set(rx,ry,rz)}
};
delete DEF[ME].arms.lo3;
if(NB.models&&NB.models.heroIds&&!NB.models.heroIds.includes(ME))NB.models.heroIds.push(ME);
if(NB.kit.fx&&NB.kit.fx.CLS)NB.kit.fx.CLS[ME]="gale";
}

/* ================= 7. portrait: a tiger who has been to school, under a hat that has not ================= */
{const U=NB.kit.ui,{PT,P2,circ,line,strands,mir,rot,ringP,beastEye}=U,FU=["#ffc478","#e27f2a","#8a3f12"],DK="#2a1512",WH=["#fffaf0","#eadbc2","#a08d74"],RB=["#86a5c8","#46607f","#1b2a40"],HT=["#5a5468","#25212e","#0c0a10"];
PT[ME]={sc:"gale",c:"#6fb7e8",f(p,g,r){
  /* a cloud behind him, and the light that comes out of it */
  p(P2("M-6 60C-8 38 10 28 24 34C30 16 54 12 64 24C78 10 104 16 106 34C124 30 138 44 134 62C128 78 104 78 96 72L30 74C16 82 -4 76 -6 60Z"),["#c9d8e6","#7f97b2","#43566f"],{n:12,ink:2.4});
  g.save();g.shadowColor="#bfe9ff";g.shadowBlur=14;for(const d of["M8 66L16 82L10 86L20 108","M120 64L112 80L119 85L108 106"]){line(g,d,4,"#8fd0ff",1);line(g,d,1.8,"#ffffff",1)}g.restore();
  p(P2("M0 128C2 106 22 96 42 90L86 90C106 96 126 106 128 128Z"),RB,{n:20});p(P2("M40 90L62 124L88 90L98 96L70 128L56 128L30 96Z"),["#fff6da","#dcc79a","#8a754e"],{n:8,ink:2.6});p(P2("M46 92L64 114L82 92L86 98L64 122L42 98Z"),["#ffd27a","#e09a2c","#8a5414"],{n:4,ink:2});
  /* a red cord, to show the place */
  line(g,"M42 95Q64 108 86 95",5.4,"#5a120a",1);line(g,"M42 95Q64 108 86 95",3.2,"#e8452c",1);
  /* ears: one with a history */
  p(circ(33,30,12,12),FU,{n:6});p(circ(33.6,31,6.4,6.8),["#ffe6d2","#e8b093","#8a5a42"],{n:2,ink:1.4});p(P2("M84 30C86 18 98 16 104 24L98 28L106 32C104 42 94 44 88 42Z"),FU,{n:6});p(P2("M92 20L101 19L102 27L94 29Z"),["#b5cbe4","#7090b4","#3c5270"],{n:2,ink:1.6});line(g,"M91 23l4 -1M92 27l4 -1",1.4,"#f4ead0",1);
  /* ruffs, then the face */
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M36 48C24 50 18 58 12 56C16 64 14 70 8 74C18 78 20 84 18 90C30 90 38 96 46 90Z"),WH,{n:10,ink:2.6})}
  p(P2("M64 18C84 18 98 32 98 54C98 74 84 94 64 94C44 94 30 74 30 54C30 32 44 18 64 18Z"),FU,{n:34,b:[30,18,98,94]});
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);g.fillStyle="rgba(255,246,228,.92)";g.fill(m("M41 41C45 35 54 36 57 43C52 41 46 41 41 41Z"));for(const d of["M31 50Q38 50 43 55","M31 60Q38 60 43 64","M34 71Q40 70 45 72"])line(g,m(d),4.4,DK,.96)}
  /* arcs on the brow, only arcs */
  for(const[d,w]of[["M46 30Q64 21 82 30",4.2],["M51 36Q64 29 77 36",3.8],["M57 41.6Q64 37.6 71 41.6",3.2]])line(g,d,w,DK,.96);
  for(const s of[-1,1]){beastEye(g,64+s*15,51,7.6,6.2,"#c9ff8a",{look:s*-.6,lid:.24,lidc:"#e27f2a",glow:"#aef06a"});line(g,"M"+(64+s*6)+" 47Q"+(64+s*15)+" 40 "+(64+s*26)+" 45",3.8,DK,.98)}
  /* muzzle, nose, a look of patience */
  p(P2("M64 60C72 58 84 64 84 74C84 84 74 90 64 90C54 90 44 84 44 74C44 64 56 58 64 60Z"),WH,{n:9,ink:2.4});p(P2("M56 59C60 56 68 56 72 59C72 65 67 68 64 69C61 68 56 65 56 59Z"),["#d08a7c","#8a3a32","#3e1512"],{n:2,ink:2});line(g,"M64 69L64 75M50 77Q57 82 64 75Q71 82 79 76",2.6,"#3e1815",.98);for(const s of[-1,1])for(const[x,y]of[[9,71],[13,74]])line(g,"M"+(64+s*x)+" "+y+"l.1 .1",2.2,DK,.8);
  /* the moustache of a scholar */
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);line(g,m("M59 71C50 72 42 78 40 92C39 100 36 104 32 107"),5,"#2a1c1c",1);line(g,m("M59 71C50 72 42 78 40 92C39 100 36 104 32 107"),2.4,"#8d7a74",1)}
  p(P2("M55 88C60 92 68 92 73 88C75 102 70 114 64 124C58 114 53 102 55 88Z"),WH,{n:7,ink:2.4});
  /* the hat, not quite straight */
  p(P2("M36 24C32 8 34 -10 30 -24L108 -30C98 -10 96 8 92 22C76 12 52 13 36 24Z"),HT,{n:16,ink:3});p(P2("M33 29C46 14 82 12 95 26L94 33C80 21 48 23 35 36Z"),"gold",{n:7,ink:2.6});
  p(rot(P2("M56 -10L74 -10L74 27L56 27Z"),4),["#fff0a8","#f2c94c","#9a7420"],{n:3,ink:2.2});line(g,"M61 3q4 -4 8 0M60 9q5 4 10 0M61 16q4 -3 8 0M65 20l0 4",2.2,"#c23a24",1);
  /* the block, in case somebody talks */
  p(P2("M92 128L96 104L124 108L122 128Z"),["#f07a58","#b8301c","#561008"],{n:6,ink:2.8});p(P2("M94 108L96 101L126 105L125 112Z"),"gold",{n:3,ink:2.2})}}}

/* ================= 8. blessings, lesson, weapon names and what he says on the road ================= */
{const R=()=>NB.kit.run,{O,ready,readyOn,blast,abId,foe,skillOf,LESSONS,HERO,WEAPON}=NB.kit.run,add=(m,k,v)=>{m[k]=(m[k]||0)+v},nameOf=i=>NB.classes[ME].abilities[i].name;
HERO[ME]="Tiger Might";WEAPON[ME]=["sword",["Peach Wood Sword","Rain Bell Sword"]];if(NB.kit.run.NATURAL)NB.kit.run.NATURAL[ME]=["burn","chill"];
O(ME,"fullservice","Full Service","rune","gale",{a:[.3,.12],b:[.25,.05]},"Tablets deal {a%} more damage and stand {b%} longer.",{mods(m,v){add(m,"shTab",v.a);add(m,"shLife",v.b)}});
O(ME,"theywerepassingby","They Were Passing By","beast","spirit",{a:[.25,.1]},"The deer and the goat come more often and hit {a%} harder.",{mods(m,v){add(m,"shGust",v.a);add(m,"shLuck",.12)}});
O(ME,"looseclapper","A Loose Clapper","bell","gale",{a:[.3,.1]},"Each rain bell has a {a%} chance to ring twice.\nA spell with five bells hits 15% harder.",{mods(m,v){add(m,"shBell",v.a);add(m,"shMore",.15)}});
O(ME,"tellyourfriends","Tell Your Friends","bolt","hollow",{a:[70,28]},"\u0001 jumps to 2 more foes.\nThe last one bursts for {a#}.".replace("\u0001",nameOf(2)),{mods(m){add(m,"shJump",2)},sh:{chain(e,v,b){const t=e.l[e.l.length-1];if(!t)return;const x=t.x,z=t.z;C.after(.08+.05*e.l.length,()=>blast(b,t.alive?t.x:x,t.alive?t.z:z,2.4,v.a,"gale",{ring:true,knock:4}))}}});
O(ME,"boiledtwice","Boiled Twice","pot","ember",{a:[90,36]},"\u0001 bursts a second time for {a#}.".replace("\u0001",nameOf(4)),{sh:{oil(e,v,b){C.after(.4,()=>{fx("ground",e.x,e.z,1.6,{school:"ember",dur:3});blast(b,e.x,e.z,2.4,v.a,"ember",{ring:true,knock:4})})}}});
O(ME,"honestrain","Honest Rain","drop","rime",{a:[.4,.15]},"The rain tablet heals {a%} more and slows foes near it.",{mods(m,v){add(m,"shRain",v.a);add(m,"shWet",1)}});
O(ME,"grandopening","Grand Opening","drum","radiant",{a:[55,22]},"When you set a tablet, all your tablets strike around them for {a#}.",{sh:{tablet(e,v,b){if(!ready(b,.6))return;tabsOf(e.h).forEach((q,i)=>C.after(.12+i*.07,()=>{if(q.alive)blast(b,q.x,q.z,2.8,v.a,EL[q.tab].school,{ring:true})}))}}});
LESSONS.push({id:"shaman1",kind:"abl",cls:ME,name:"Hotter Than It Looks",glyph:"pot",school:"ember",max:2,v:{a:[60,40]},desc:v=>nameOf(4)+" sets foes on fire and deals "+num(v.a)+" more damage.",on:{damage(e,v,b){if(abId(e)!=="sh_oil"||!foe(e.tgt)||e.tgt.hp<=0||!readyOn(b,e.tgt,1))return;const t=e.tgt;C.after(.12,()=>{if(!t.alive)return;C.status(t,"burn",{src:NB.hero,stacks:2});R().echo(b,t,v.a,"ember")})}}});

const{REGION,MEET,REST,SHOP,HOME,WIN,FETCHED,BANTER,WHO,EVENTS}=NB.kit.run;
[ "h:Plenty of water here, and none of it mine. I always asked for a signature.",
  "h:Five hundred years without a drop. I could fix this in an afternoon. I would need a table, some incense, and no monkey.",
  "h:I ran a temple once. The gods in it were real. It was the three of us on the chairs who weren't.",
  "h:A king in a well, and a wizard in his chair. I knew that sort of wizard. We were very polite to the king. Mostly.",
  "h:My brother the deer would hate this place. He gets his antlers caught in a clothes line.",
  "h:Three brothers who took over a country. I'm not going to say a word. I'm just going to walk a little faster."
].forEach((t,i)=>{if(REGION[i])REGION[i][ME]=t});
[ ["f:You make rain? In my river? Without asking?","h:I have a form for that.","f:Is it dry?","h:It was."],
  ["b:I know you. You're the one who lost his head.","h:I'm the one who found it again. People never tell that half.","b:My wife has a fan. We should talk about business."],
  ["y:A Taoist in my temple. Did you come to pray?","h:I came to look at the chairs. We had nicer ones.","y:And what became of you?","h:A monkey sat in them."],
  ["k:Another rain maker! I had one too. He was me.","h:Did it work?","k:Three years of it. Then somebody looked down the well.","h:Somebody always looks."],
  ["c:A brother of the Way! We drink tea with brothers of the Way.","h:Is it good tea?","c:Nobody has ever complained.","h:That isn't what I asked."],
  ["a:Three brothers against three brothers. That would be fair.","h:Mine are coming. They're a little transparent these days.","o:Are they late?","h:They're wind. They get here when they get here."]
].forEach((l,i)=>{if(MEET[i])MEET[i][ME]=l});
REST[ME]=["h:Is there a dog here? No? Then I'll take my hat off. Good evening.","h:We had a bet, once. Who can sit still, who can guess the box, whose head grows back. The monkey cheated. So did we. He was better at it."];
SHOP[ME]=["w:For you, a scarf. Half price. It would hide the line.","h:It's a cord, and I like people to see it. It saves explaining.","w:Then a leash. For dogs. Full price."];
HOME[ME]=["e:Wipe your feet. Then wring out your sleeves. Not in the soup.","h:It's clean rain, auntie. Twenty years, and never a complaint.","e:Then hold the pot under it."];
if(FETCHED)FETCHED[ME]=["y:You lost everything on a wager. Why carry somebody else's monk?","h:Because last time I was on the wrong side of the wager. This side has better soup."];
WIN[ME]=["r:Beaten by a wet cat in a hat.","h:I have been beaten by a monkey in a temple, in front of a king and the whole town. You'll get used to it. It takes about a hundred years."];
const me=["V","X","Q","Y"].find(k=>WHO&&!WHO[k]);
if(me){WHO[me]=[HERO[ME],ME];BANTER.push(...[
 ["W:How is the head?","me:On.","W:That dog was only a hair, you know.","me:It was a very big hair."],
 ["me:You turned into a dog just to be unpleasant.","W:I turned a hair into a dog. I was busy counting to three.","me:I had got to two."],
 ["e:Whose tablet is that in my cabbages?","me:Rain, auntie. It's for the cabbages.","e:And the drum?","me:That one keeps the time."],
 ["B:You had a whole temple of cakes, and people who brought new ones.","me:You ate them. All three of you. I saw the crumbs.","B:We were statues at the time."],
 ["T:Did you really send for the rain, all those years?","me:Every time. With the proper papers.","T:Then the people there still remember rain. That counts."]
].map(l=>l.map(t=>t.replace(/^me:/,me+":"))))}
const say={contests:"h:Oh no. No, no. I know this table. I know this pot. Which one of you is the tiger?",deer:"h:Brother? No. Mine never ate the hat. He only talked about it.",twoofyou:"h:Ask him which way round the head goes. If he has to think, he's the other one.",goldpill:"h:We gave those away for years. They were mostly honey. Don't tell anybody.",well:"h:Everybody stand back. If somebody has to go in head first, I have some practice.",hotspring:"h:Is it warm? How warm? My brother the goat was told it was warm.",washing:"h:That old gentleman's beard comb. I signed myself as his pupil for years. Walk quietly.",childintree:"h:A lost child, in a tree, in a place without a village. I used to write that kind of thing myself.",orderboard:"h:We had a board. Rain, sun, wind, and every second Tuesday, blessings."};
for(const e of EVENTS||[])if(say[e.id])(e.own||(e.own={}))[ME]=say[e.id];
}
})();
