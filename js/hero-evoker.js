/* The Eighty-First Trial: Nezha the evoker. Third Prince of the Pagoda King, a boy of lotus and fire.
   Own design after "Investiture of the Gods" and "Journey to the West" (both public domain).
   1 body and poses, 2 props, 3 class and forms, 4 portrait, blessings and lines */
"use strict";
(function(){
const T=THREE,PI=Math.PI,TAU=PI*2;
/* ================= 1. body: he never touches the ground =================
   The engine lets him stand on a floor of his own, HOV above the real one: every shared pose works, and the wheels fit underneath. */
{const K=NB.kit.heroes,{DEF,loft,tube,sheet,rod,ring,slab,ball,dot,a,yxz,both,around,xf,reach,inkMat,FEET,STEP_L,STEP_R}=K,V3=T.Vector3,{sin,cos}=Math,{lerp,clamp,damp}=NB,hyp=Math.hypot,TA=TAU;
const HOV=.54,WR=.31;
const Q={skin:"#fbe0c6",skin2:"#dd9f7e",seam:"#b06a48",hair:"#1d1b26",hair2:"#3a4562",pink:"#ef6f94",pink2:"#fff1ea",green:"#2f7d5c",green2:"#174638",leaf:"#69b565",gold:"#eeb646",gold2:"#a2621f",red:"#d8352b",red2:"#8a1a20",wood:"#7c2620",iron:"#f4efe0"};
/* anatomy, limbs hang from their joint along -y, left side */
const HEAD=[[-.215,.03,.03,0,.105],[-.195,.07,.064,0,.09],[-.15,.122,.112,0,.054],[-.08,.168,.162,0,.02],[.01,.192,.192],[.09,.197,.198,0,-.008],[.165,.16,.168,0,-.012],[.222,.088,.098,0,-.014],[.24,.02,.02,0,-.014]];
const headAt=y=>{let i=0;while(i<HEAD.length-2&&HEAD[i+1][0]<y)i++;const p=HEAD[i],q=HEAD[i+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1);return[lerp(p[1],q[1],k),lerp(p[2],q[2],k),lerp(p[4]||0,q[4]||0,k)]};
const onFace=(q,y,o=0)=>{const[rx,rz,cz]=headAt(y);return[sin(q)*(rx+o),.2+y,cos(q)*(rz+o)+cz]};
/* a petal that hangs down and curls out at its tip: w half width, L length, cu curl */
const leafy=(w,L,cu=.1,th=.014,cup=.35)=>sheet("evP"+[w,L,cu,th,cup],(u,v)=>{const x=u*2-1,e=w*Math.pow(sin(PI*Math.pow(clamp(v*.95+.045,0,1),.78)),.75);return[x*e,-v*L,cu*v*v*(.4+.6*v)*2-cup*x*x*e*.8]},6,8,th);
const fist=(y,c,k=1)=>[a(loft([[-.07,.036,.044],[-.042,.05,.056],[.028,.054,.058],[.064,.036,.038]],10,2.3),c,[0,y,-.005*k],k,0,{grad:.22}),...[-.045,-.015,.015,.043].map((o,i)=>a(ball,c,[-.002*k,y+o*k*.92,.044*k],[.048*k*(i===3||!i?.86:1),.016*k,.032*k],0,{grad:.3})),a(tube([[-.05,.05,.02],[-.066,.026,.066],[-.026,.018,.092]],[.02,.02,.012],6,6),c,[0,y,0],k,0,{grad:.1})];
/* one joint of lotus root: swells in the middle, and a dark seam where the next one starts */
const root=(L,r0,r1,r2)=>[a(loft([[r0*.55,r0*.72],[0,r0],[-L*.32,r1],[-L*.72,r1*.94],[-L*.94,r2],[-L,r2*.8]],10),Q.skin,0,1,0,{c2:"#eebf9c",grad:.08,fill:1.5})];
const seam=(y,r)=>a(ring(r,.0085,14,5),Q.seam,[0,y,0],1,[PI/2,0,0],{grad:0});
const cuff=(y,r,n,L)=>around(n,(x,z,q,i)=>a(leafy(L*.42,L,.06,.012),Q.pink2,[x*r,y,z*r],1,yxz(-.55,q),{c2:Q.pink,grad:0}),.2);
/* a boy who is about to do something */
const face=()=>{const P=(q,y,l=.004)=>onFace(q,y,l),l=[a(rod(.05,.06,.16,10),Q.skin2,[0,-.03,-.01],1,0,{grad:.1}),a(loft(HEAD,16,2.1),Q.skin,[0,.2,0],1,0,{grad:.08,c2:"#f2bd9a",fill:2})],ln="#24141a";
  l.push(...both([a(ball,"#fffaf2",P(.42,-.014,-.012),[.047,.036,.02],[0,.42,.06],{grad:.03}),a(ball,"#c9491f",P(.4,-.013,-.0005),[.027,.032,.012],[0,.4,0],{grad:0,glow:.35}),a(ball,"#170d0f",P(.4,-.01,.005),[.0145,.022,.009],[0,.4,0],{grad:0}),a(dot,"#ffffff",P(.45,.008,.012),.0095,0,{glow:1,grad:0}),
    a(tube([P(.15,-.004),P(.27,.022),P(.44,.034),P(.62,.034),P(.76,.05)],[.004,.0115,.0135,.0115,.002],5,14),ln,0,1,0,{grad:0}),
    a(tube([P(.12,.07,.005),P(.3,.096,.006),P(.5,.116,.006),P(.72,.108,.004)],[[.007,.014],[.009,.021],[.008,.016],[.002,.003]],5,10),Q.hair,0,1,0,{grad:0}),
    a(ball,Q.skin,[.19,.18,-.012],[.024,.046,.034],[0,0,-.12],{c2:Q.skin2}),a(ring(.022,.006,10,5),Q.gold,[.2,.12,0],1,[0,PI/2,0],{glow:.4})]));
  l.push(a(tube([[0,.212,headAt(.01)[1]-.004],[0,.178,.2],[0,.158,.204]],[[.005,.005],[.011,.012],[.014,.012]],7,8),Q.skin,0,1,0,{grad:.1,fill:2}),
    /* half a grin, higher on one side */
    a(tube([P(-.17,-.108),P(-.02,-.12),P(.14,-.112),P(.27,-.082)],[[.002,.002],[.009,.007],[.0125,.008],[.002,.002]],5,12),"#7a211e",0,1,0,{grad:0}),a(ball,"#fff8f0",P(.1,-.108,.003),[.027,.006,.006],[0,.1,.2],{grad:0,glow:.2}),
    /* a lotus mark between the brows: three small petals */
    ...[-.7,0,.7].map(r=>a(ball,r?Q.red:"#ff7a3a",[sin(r)*.02,.318+cos(r)*.016,.196-Math.abs(r)*.004],[.0085,.024,.007],[-.3,0,-r],{grad:0,glow:.5})));return l};
const hairdo=()=>[a(loft([[-.17,.13,.07,0,-.11],[-.1,.192,.13,0,-.085],[.01,.212,.178,0,-.05],[.09,.216,.208,0,-.024],[.165,.186,.192,0,-.02],[.24,.108,.12,0,-.03],[.268,.03,.03,0,-.035]],16,2.1),Q.hair,[0,.2,0],1,0,{c2:Q.hair2,grad:.1}),
  /* fringe swept to one side like brush strokes, none of them combed */
  ...[[-.72,.05,.9],[-.42,.07,1],[-.1,.075,1.05],[.24,.045,1.05],[.62,.0,1]].map(([q,d,k],i)=>a(tube([[sin(q*.4)*.05-.05,.462,.0],[sin(q*.8)*.15-.02,.445,.14+.02*cos(q)],[sin(q+.1)*.2,.37+d*.6,cos(q)*.214],[sin(q+.36)*.216,.3+d,cos(q+.3)*.222]],[[.03,.022],[.055,.028],[.042,.022],[.003,.003]],7,12),i%2?"#2a2836":Q.hair,0,1,0,{c2:Q.hair2,grad:.05})),
  a(tube([[-.02,.45,.06],[-.03,.53,.07],[.03,.57,.03]],[[.028,.02],[.02,.014],[.002,.002]],6,8),Q.hair,0,1,0,{c2:Q.hair2}),
  ...both([a(tube([[.17,.34,.09],[.2,.25,.085],[.196,.17,.1]],[[.03,.02],[.026,.018],[.002,.002]],6,10),Q.hair,0,1,0,{c2:Q.hair2}),
    /* two knots, round as buns, each tied with a gold cord over a few sepals */
    ...xf([...around(6,(x,z,q)=>a(leafy(.04,.1,-.03,.012),Q.leaf,[x*.045,.0,z*.045],1,yxz(-1.75,q),{c2:Q.green,grad:0}),.3),a(loft([[-.02,.06],[.02,.1],[.075,.122],[.13,.116],[.18,.08],[.21,.03],[.216,.008]],14),Q.hair,0,1,0,{c2:Q.hair2,grad:.1}),a(tube([[.0,.05,.118],[.085,.08,.095],[.09,.15,.03],[.01,.2,-.02],[-.07,.17,.03]],[[.016,.01],[.022,.013],[.02,.012],[.014,.01],[.004,.004]],6,14),"#34334a"),a(ring(.082,.019,18,6),Q.gold,[0,.008,0],1,[PI/2,0,0],{glow:.4})],[.165,.375,-.075],[-.35,0,-.72])])];
/* flame-shaped blade: three curls of steel, hot inside */
const point=()=>{const f=(k,z)=>(u,v)=>{const x=u*2-1,w=(.098*Math.pow(sin(PI*Math.pow(v*.93+.06,.62)),.8)+.012)*k;return[x*w+.034*k*sin(v*8.2)*(1-v*.4),.0+v*.46*(k<1?.86:1),z*(1-x*x)]};
  return[a(sheet("evTip",f(1,.0),6,14,.03),Q.iron,[0,1.0,0],1,0,{c2:"#ffcf7a",grad:0,glow:.35}),a(sheet("evTip2",f(.5,.0),4,12,.046),"#ff7a2c",[0,1.03,0],1,0,{c2:"#ffd76a",grad:0,glow:1}),...[-1,1].map(s=>a(tube([[0,.98,0],[s*.07,1.02,0],[s*.115,1.1,0],[s*.085,1.19,0]],[[.02,.014],[.024,.014],[.016,.01],[.003,.003]],6,10),Q.gold,0,1,0,{glow:.35}))]};
DEF.evoker={color:"#f0708a",tip:[1.4,.14-HOV],ink:"#22111a",rimCol:"#ffe3c4",rim:.46,footMax:.42,
 rig:{hip:.66,hipW:.095,thigh:.3,shin:.3,ankle:.08,shX:.175,shY:.31,ua:.24,fa:.24,neck:.4,chest:.12},
 build({add,pair,group,cloth,rig,B}){
  const X=rig.extra,hov=X.hov=new T.Group();rig.root.add(hov);hov.add(B.pivot);hov.position.y=rig.hy=HOV;B.head.scale.setScalar(1.1);
  const hang=(key,m,n,wd,r0,L,y,cu,cs,o={})=>{const dx=sin(m)*.16,dz=cos(m)*.16,len=hyp(dx,L,dz),s=cloth("hips",[sin(m)*r0,y,cos(m)*r0],len,Object.assign({axis:[dx*1.6,-L,dz*1.6],n:[sin(m),0,cos(m)],min:.12,legs:true,k:60,d:5,g:7,cone:.5,wob:.7},o));
    add(s,key,()=>Array.from({length:n},(_,i)=>{const q=(i-(n-1)/2)*wd;return a(leafy(...cs),i%2===n%2||n===1?Q.pink2:"#ffe3dc",[sin(m+q)*r0-sin(m)*r0,.01*(i%2),cos(m+q)*r0-cos(m)*r0],1,yxz(-.42,m+q),{c2:Q.pink,grad:0,fill:1.3})}));return s};
  /* short trousers, golden belt, and a flower worn upside down */
  add("hips","hips",()=>[a(loft([[-.13,.14,.125],[-.02,.142,.122],[.1,.122,.102]],14),Q.green2),a(ring(.128,.02,22,6),Q.gold,[0,.075,0],[1,.86,1],[PI/2,0,0],{glow:.25}),a(ball,Q.gold,[0,.075,.118],[.042,.042,.022],0,{glow:.4}),a(ball,Q.pink,[0,.075,.136],[.02,.026,.014],0,{glow:.5}),
    ...around(9,(x,z,q)=>a(leafy(.05,.17,.05,.014),Q.leaf,[x*.118,.07,z*.102],1,yxz(-.62,q),{c2:Q.green,grad:0}),.35)]);
  [1.12,-1.12,2.5,-2.5].forEach((m,i)=>hang("sk"+i,m,3,i<2?.46:.42,.115,.31,.05,.1,[.12,i<2?.35:.39,.095,.017]));
  pair("t",()=>[a(loft([[.03,.07,.072],[-.08,.088,.09],[-.2,.08,.082],[-.225,.07,.072]],10),Q.green,0,1,0,{c2:Q.green2}),a(ring(.078,.012,14,5),Q.gold,[0,-.212,0],1,[PI/2,0,0],{glow:.2}),...xf(root(.13,.052,.056,.044),[0,-.2,0],[0,0,0])]);
  pair("s",()=>[seam(-.004,.047),...root(.32,.048,.06,.04)]);
  pair("o",()=>[seam(.03,.042),a(ring(.05,.013,14,6),Q.gold,[0,.012,-.004],1,[PI/2+.2,0,0],{glow:.35}),a(loft([[-.075,.042,.1,0,.04],[-.052,.05,.112,0,.042],[-.01,.045,.08,0,.016],[.04,.038,.042,0,-.003]],10,2.4),Q.skin,0,1,0,{c2:"#eebf9c",grad:.1}),...[-.028,-.01,.008,.026].map((x,i)=>a(ball,Q.skin,[x,-.06,.146-Math.abs(x-.012)*.3],[.0115,.013,.018],0,{grad:.1})),a(tube([[-.045,-.04,.06],[0,.0,.075],[.045,-.04,.06]],[.009,.011,.009],5,8),Q.green)]);
  /* the wheels: one under each foot, leaning outwards so that they show */
  X.wh=["R","L"].map(n=>{const sd=n==="L"?1:-1,g=group("o"+n),w=new T.Group();g.position.set(sd*.07,-.31,.03);g.rotation.set(0,sd*.72,sd*.5,"YXZ");g.add(w);add(w,"wheel",()=>wheelParts(WR));
    /* three tongues of fire that always blow back */
    const f=new T.Group();g.add(f);add(f,"wfire",()=>[[blade(.5,.13,{n:8,k:.5}),RED,{p:[0,0,0],r:[-1.25,0,0],glow:1.1,grad:0}],[blade(.36,.1,{n:8,k:.5}),"#ff8a35",{p:[.02,.09,.02],r:[-1.0,0,0],glow:1.2,grad:0}],[blade(.3,.07,{n:7,k:.5}),RED3,{p:[-.01,-.02,.03],r:[-1.35,0,0],glow:1.5,grad:0}]],{line:false,cast:false});return{g,w,f,s:1,sd}});
  /* chest: leaf green, collar of petals */
  add("chest","chest",()=>[a(loft([[-.05,.115,.098],[.04,.13,.108],[.17,.158,.12],[.26,.155,.11],[.32,.085,.075],[.37,.052,.052]],14,2.1),Q.green,0,1,0,{c2:Q.green2}),a(loft([[.27,.085,.09],[.37,.05,.054]],12),Q.skin,[0,0,.012],1),
    a(tube([[.075,.34,.02],[.05,.27,.1],[-.03,.13,.128],[-.085,.02,.105]],[[.02,.01],[.02,.011],[.02,.011],[.016,.009]],7,14),Q.gold,0,1,0,{glow:.2}),...[.1,.17,.235].map((y,i)=>a(dot,Q.gold,[-.012+.028*i,y,.137-.006*i],.012,0,{glow:.4})),
    ...around(8,(x,z,q,i)=>a(leafy(.115,.26,.085,.018),Q.pink2,[x*.075,.352,z*.07],1,yxz(-1.12+.1*Math.abs(x),q),{c2:Q.pink,grad:0,fill:1.3}),.35),...around(8,(x,z,q)=>a(leafy(.062,.15,.05,.014),"#fff8f3",[x*.066,.378,z*.062],1,yxz(-1.02,q),{c2:"#f7a3b6",grad:0,fill:1.4}),.02),a(ring(.064,.012,18,6),Q.gold,[0,.385,.004],1,[PI/2,0,0],{glow:.35})]);
  pair("u",()=>[...root(.24,.054,.062,.044),a(ring(.066,.012,16,6),Q.gold,[0,-.1,0],1,[PI/2,0,0],{glow:.3})]);
  pair("f",()=>[seam(-.002,.045),...root(.21,.046,.055,.036),seam(-.205,.037),...cuff(-.15,.04,6,.11),a(ring(.05,.013,14,6),Q.gold,[0,-.148,0],1,[PI/2,0,0],{glow:.35}),...fist(-.24,Q.skin,.86)]);
  add("head","head",()=>face().concat(hairdo()));
  /* loose hair at the back, tied once */
  const h1=cloth("head",[0,.14,-.17],.2,{axis:[0,-1,-.55],n:[0,0,-1],min:.25,k:36,d:3.8,g:10,cone:.35,wob:1});
  add(h1,"tail",()=>[a(tube([[0,.06,.03],[0,-.06,-.02],[.01,-.14,-.05],[0,-.21,-.09]],[[.1,.04],[.08,.04],[.045,.028],[.004,.004]],8,12),Q.hair,0,1,0,{c2:Q.hair2,grad:.05}),a(tube([[.05,.05,.02],[.08,-.05,-.03],[.1,-.15,-.09]],[[.04,.03],[.035,.022],[.003,.003]],6,9),Q.hair,0,1,0,{c2:Q.hair2}),a(tube([[-.05,.05,.02],[-.085,-.04,-.03],[-.12,-.13,-.08]],[[.04,.03],[.035,.022],[.003,.003]],6,9),Q.hair,0,1,0,{c2:Q.hair2})]);
  /* the spear: red shaft, gold bands, a tip like a flame */
  add("W","spear",()=>[a(rod(.019,.019,1.72,8),Q.wood,[0,.12,0],1,0,{grad:.1}),...[-.7,-.38,.3,.62].map(y=>a(ring(.021,.008,10,5),Q.gold,[0,y,0],1,[PI/2,0,0],{glow:.25})),a(loft([[-.86,.004],[-.78,.03],[-.72,.022]],8),Q.gold,0,1,0,{glow:.2}),a(loft([[.9,.024],[.94,.044],[.985,.05],[1.03,.026]],10),Q.gold,0,1,0,{c2:Q.gold2,glow:.2}),...point()],{tip:true});
  const ts=X.ts=cloth("W",[0,0,.92],.24,{axis:[0,0,-1],k:0,d:2.6,g:13});add(ts,"tassel",()=>[a(loft([[-.3,.012],[-.26,.055],[-.12,.05],[0,.02]],9),Q.red,0,1,0,{c2:Q.red2,grad:0}),a(ring(.026,.009,10,5),Q.gold,[0,-.03,0],1,[PI/2,0,0],{glow:.3})],{tip:true});
  X.tf=group("W");X.tf.position.z=1.32;add(X.tf,"tipfire",()=>[[blade(.62,.15,{n:8,k:.45}),RED,{r:[PI/2,0,0],p:[0,0,-.28],glow:1.1,grad:0}],[blade(.42,.09,{n:8,k:.45}),RED3,{r:[PI/2,0,0],p:[0,.01,-.24],glow:1.5,grad:0}]],{line:false,cast:false});
  /* the ring circles him; the spell grows over his left hand */
  X.ring=new T.Group();hov.add(X.ring);X.rg=new T.Group();X.ring.add(X.rg);add(X.rg,"ring",()=>[[new T.TorusGeometry(.185,.036,8,30),GOLD,{r:[PI/2,0,0],glow:.6,grad:.1}],...[0,1,2,3,4,5].map(i=>[new T.SphereGeometry(.024,7,5),"#fff1b8",{p:[sin(i*TA/6)*.215,0,cos(i*TA/6)*.215],glow:.9,grad:0}])]);X.rs=1;
  X.orb=group("V");X.orb.position.set(0,.3,0);X.of=new T.Group();X.ob=new T.Group();X.orb.add(X.of,X.ob);
  add(X.of,"orbfire",()=>[a(loft([[-.3,.01],[-.22,.2],[-.02,.3],[.2,.2],[.42,.1],[.62,.004,.004,.05]],10),RED,0,1,0,{c2:"#ffb347",glow:1,grad:0}),...[0,1,2,3,4].map(i=>a(loft([[-.2,.02],[0,.1],[.2,.06],[.42,.003]],7),i%2?"#ff8a35":"#f04a1e",[sin(i*TA/5)*.24,.02,cos(i*TA/5)*.24],[1,1+.2*(i%3),1],yxz(.35,i*TA/5),{glow:1.1,grad:0})),a(ball,RED3,[0,.0,.0],[.2,.24,.2],0,{glow:1.6,grad:0})],{line:false,cast:false});
  add(X.ob,"orbbud",()=>[...around(6,(x,z,q)=>a(leafy(.15,.5,-.12,.02,.5),"#fff4ee",[x*.05,-.22,z*.05],1,yxz(PI-.42,q),{c2:Q.pink,glow:.35,grad:0})),...around(6,(x,z,q)=>a(leafy(.13,.42,.02,.02,.5),Q.pink2,[x*.06,-.22,z*.06],1,yxz(PI-.85,q),{c2:"#f28aa6",glow:.35,grad:0}),.5),a(ball,"#8fdcf5",[0,-.1,0],[.16,.2,.16],0,{glow:1.1,grad:0})],{cast:false});X.of.visible=X.ob.visible=false;
  /* two more heads and four more arms, folded away until the end of the ultimate */
  X.heads=[1,-1].map(s=>{const g=group("chest");g.position.set(s*.21,.33,-.05);g.rotation.set(-.02,s*.92,-s*.3,"YXZ");add(g,"head",()=>face().concat(hairdo()));return g});
  X.arms=[[1,0],[1,1],[-1,0],[-1,1]].map(([s,j],i)=>{const n=s>0?"L":"R",u=group("chest"),f=group("chest"),w=group("chest");add(u,"u"+(s>0?"":"R"),()=>[]);add(f,"f"+(s>0?"":"R"),()=>[]);add(w,"arm"+i,TOOLS[[0,2,1,3][i]]);return{s,j,u,f,w,end:new V3()}});
  X.fl=new T.Mesh(glowDisc(),glowMat());X.fl.frustumCulled=false;X.fl.renderOrder=1;X.fl.position.y=.035;rig.root.add(X.fl);
  X.six=0;for(const g of X.heads)g.visible=false;for(const r of X.arms)r.u.visible=r.f.visible=r.w.visible=false;
  /* the sash lives in the world, not on the body: one line of points that would like to be elsewhere */
  const m=NB.paint({double:true,rim:.5,rimColor:"#ffd9b0"});Object.assign(m.userData.u,rig.mat.userData.u);const k=X.silk=new Silk(.2,.03,m),ln=new T.Mesh(k.geo,inkMat(rig.mat.userData.u,"#22111a",.024));ln.frustumCulled=false;ln.matrixAutoUpdate=false;k.mesh.add(ln);k.mesh.matrixAutoUpdate=false;rig.root.add(k.mesh);k.on=false;k.wide=1;
 },
 base:{R:[-1.02,-.3,.4],W:[-.34,.98,0],eR:.25,L:[1.15,-.26,.38],eL:.3,V:[0,0,0],c:[-.04,.12,0],h:[.03,-.12,0],n:[.02,.05,.04],p:[0,-.05,0],fR:[-.25,.03,-.14,.45,-.3],fL:[.26,.07,.12,.1,.28]},
 run:{R:[-1.5,-.16,.42],W:[-2.62,.34,0],L:[1.5,-.2,.46],eL:.45,c:[.1,.1,0],h:[.12,0,0],n:[-.08,0,0],p:[0,-.13,-.03]},
 gait:{T:.8,stride:0,lift:0,lean:.26,bob:.0,twist:.06,sw:[.03,.0,.08,.03],roll:.1},
 /* standing in the air: up and down like a cork, one leg always a little lower */
 idle(P,t){const s=sin(t*1.9);P[4]+=s*.012;P[30]+=.03+.02*sin(t*1.9+1);P[35]+=.03-.02*s;P[32]+=.1*sin(t*1.3);P[37]+=.1*sin(t*1.5+2);P[24]+=.04*s;P[20]+=.03*sin(t*1.9-.6);P[5]+=.012*sin(t*1.1)},
 /* he does not run, he skates: long slow pushes, one foot far behind */
 runFx(P,ph,m,rig){const k=sin(ph*TA),u=k*.5+.5,A=1-Math.min(1,m*1.4),B=1-A,s=.88;P[29]=P[29]*A+(-.2-.07*u)*s*B;P[31]=P[31]*A+(.16-.5*u)*s*B;P[30]=P[30]*A+(.02+.1*u*u)*s*B;P[32]=P[32]*A+(.05+.75*u)*B;P[33]=P[33]*A-(.1+.3*u)*B;
  P[34]=P[34]*A+(.2+.07*(1-u))*s*B;P[36]=P[36]*A+(-.34+.5*u)*s*B;P[35]=P[35]*A+(.02+.1*(1-u)*(1-u))*s*B;P[37]=P[37]*A+(.8-.75*u)*B;P[38]=P[38]*A+(.4-.3*u)*B;P[3]+=k*.045*B;P[8]+=k*.07*B;P[11]-=k*.05*B},
 pose:{carry:{R:[-1.7,-.12,.42],W:[-2.8,.12,0],g:0,L:[1.6,-.1,.46],eL:.4,c:[.1,-.05,0]},up:{R:[-1.25,-.02,.42],W:[-.5,1.25,0],g:0,eR:.4,L:[.34,.1,.4],eL:.35,c:[-.1,-.12,0],n:[.02,.14,0]},fwd:{R:[-.5,-.12,.46],W:[.02,.0,0],g:1,gz:-.34,eR:.4,eL:.5,c:[.16,-.3,0],n:[-.1,.28,0]},
  wide:{R:[-1.2,-.02,.5],W:[-1.3,.02,0],g:0,L:[1.3,.02,.5],eR:.4,eL:.4},back:{R:[-1.75,.14,.44],W:[-1.4,.7,0],g:0,L:[1.9,.14,.46],eL:.5,c:[-.08,.5,0],n:[0,-.45,0]},over:{R:[-.24,.46,.34],W:[.02,2.2,0],g:1,gz:-.36,eR:.7,eL:.6,c:[-.3,0,0],n:[.2,0,0]},down:{R:[-.2,-.2,.54],W:[0,-.32,0],g:1,gz:-.36,c:[.45,0,0],n:[-.36,0,0]},
  win:{R:[-1.1,-.12,.42],W:[-.2,1.4,0],g:0,L:[.7,.52,.42],eL:.5,c:[-.1,.05,0],n:[-.12,.1,.1],x:[0,1]}},
 temper:{lean:.95,twist:1.05,low:.6,jump:.85,sq:.8,step:1,flip:1,hold:.9},
 arms:{ld:{R:[-1.3,-.2,.44],W:[-2.4,.2,0],g:0,L:[.5,-.05,.44],eR:.4,eL:.4},hi:{R:[-.3,.48,.32],W:[-.05,2.3,0],g:1,gz:-.34,eR:.7,eL:.7},lo:{R:[-.34,-.16,.54],W:[.05,-.24,0],g:1,gz:-.34,eR:.3,eL:.4},
  rt:{R:[-1.7,.12,.44],W:[-2.9,.2,0],g:0,L:[.3,-.05,.46],eR:.5,eL:.5},mid:{R:[-.16,-.08,.54],W:[-.1,-.02,0],g:0,L:[1.7,-.05,.46],eR:.4,eL:.4},lf:{R:[.45,-.12,.48],W:[2.2,.02,0],g:0,L:[2.1,-.06,.46],eR:.4,eL:.4},
  sc:{R:[-1.45,-.38,.44],W:[-2.8,-.18,0],g:0,L:[.5,-.1,.44],eR:.2,eL:.4},ri:{R:[-.22,-.1,.54],W:[0,.12,0],g:0,L:[1.2,-.2,.42]},sky:{R:[-.3,.5,.4],W:[.12,1.65,0],g:0,L:[1.7,-.25,.46],eR:.5,eL:.4},
  ck:{R:[-1.8,-.14,.4],W:[-.04,.02,0],g:1,gz:.44,eR:.6,eL:.3},st:{R:[-.36,-.08,.55],W:[0,0,0],g:0,L:[2.2,.02,.48],eR:.3,eL:.4},wd:{R:[-1.2,-.02,.54],W:[-1.35,.02,0],g:0,L:[1.45,.04,.52],eR:.5,eL:.5},
  up1:{R:[-1.2,.3,.44],W:[-1.5,.5,0],g:0,L:[1.2,.36,.46],eR:.6,eL:.7},dn:{R:[-1.5,-.02,.5],W:[-2.1,.1,0],g:0,L:[1.5,-.02,.5],eR:.6,eL:.6},ga:{R:[-.8,-.14,.38],W:[-.9,1.3,0],g:0,L:[.1,0,.3],eR:.7,eL:.8},op:{R:[-1.35,.24,.54],W:[-1.5,.5,0],g:0,L:[1.35,.24,.54],eR:.4,eL:.4},
  pw:{L:[1.6,-.14,.28],eL:.5,R:[-1.1,-.18,.44],W:[-2.4,.4,0],g:0},pc:{L:[.4,.04,.55],eL:.4,R:[-1.8,-.1,.44],W:[-2.8,.2,0],g:0},dr:{L:[.3,.05,.55],R:[-1.4,-.15,.42],W:[-2.4,.3,0],g:0,eL:.4},dp:{L:[1.3,-.12,.3],R:[-1.2,-.2,.42],W:[-2,.5,0],g:0,eL:.7}},
 moves:{
  /* 1: from the right hip, long and flat. 2: he lets the shaft slide through and pokes from the left */
  attack1:{sd:.08,k:[[.22,"O",{R:[-1.75,-.1,.4],W:[-.08,.04,0],g:1,gz:.42,eR:.5,eL:.3,c:[-.02,-.62,0],h:[0,-.35,0],n:[0,.85,0],p:[-.02,-.06,-.14]}],[.38,"I",{R:[-.62,-.06,.55],W:[-.56,.3,0],g:0,L:[2.1,.04,.46],eR:.3,c:[.26,.34,0],h:[.16,.24,0],n:[-.2,-.5,0],p:[.02,-.14,.24],sq:.05,fR:[-.12,.12,-.42,1,-.2],fL:[.13,.04,.22,-.1,.1]}],[.5,"l",{sq:0}],[1,"s",{R:[-.9,-.22,.44],W:[-.2,.5,0],c:[.08,.1,0],n:[-.06,-.05,0],p:[0,-.08,.06]}]]},
  attack2:{sd:.08,k:[[.2,"O",{R:[.4,-.16,.38],W:[.12,.1,0],g:0,L:[1.5,-.05,.42],eR:.7,c:[.02,.7,.06],h:[0,.4,0],n:[-.02,-.8,0],p:[.03,-.08,-.12]}],[.37,"I",{R:[.12,.04,.54],W:[.5,.26,0],L:[1.9,-.25,.46],eR:.6,c:[.24,-.3,0],h:[.16,-.24,0],n:[-.18,.45,0],p:[-.02,-.14,.24],sq:.05,fR:[-.12,.04,.24,-.1,-.1],fL:[.13,.12,-.42,1,.2]}],[.5,"l",{sq:0}],[1,"s",{R:[-.9,-.22,.42],W:[-.3,.5,0],c:[.06,-.05,0],n:[-.05,.08,0],p:[0,-.08,.06]}]]},
  /* 3: jumps on the spot, turns once around the shaft, and lands with the point first */
  attack3:{glow:.4,sd:.12,k:[[.16,"O",{R:[-1.4,-.25,.42],W:[-2.6,0,0],g:0,L:[.5,-.1,.42],c:[.3,-.4,0],h:[.2,-.2,0],n:[-.4,.4,0],p:[0,-.24,-.05],sq:-.1}],[.38,"O",{lift:.6,turn:-PI,R:[-.4,.46,.36],W:[-.1,2,0],g:1,gz:-.34,eR:.7,eL:.6,c:[-.3,0,0],h:[-.15,0,0],n:[.3,0,0],p:[0,.02,0],sq:.1,...FEET.tuck}],[.5,"i",{lift:.04,turn:-TA,R:[-.3,-.06,.55],W:[-.08,.34,0],c:[.46,.1,0],h:[.3,0,0],n:[-.42,0,0],p:[0,-.24,.2],sq:-.1,...FEET.lunge}],[.64,"l",{sq:0}],[1,"s",{R:[-.8,-.24,.46],W:[-.15,.4,0],g:0,c:[.12,.05,0],n:[-.1,0,0],p:[0,-.1,.06]}]]},
  /* the ring leaves his hand sidearm */
  throw:{sd:.09,k:[[.3,"O",{L:[2.3,.1,.42],eL:.7,R:[-.5,-.16,.42],W:[-1.3,.9,0],g:0,c:[-.06,.9,.08],h:[0,.45,0],n:[0,-1,0],p:[.03,-.08,-.14]}],[.48,"I",{L:[-.15,.12,.55],eL:.6,R:[-1.7,-.1,.44],W:[-2.5,.4,0],c:[.2,-.5,-.05],h:[.12,-.3,0],n:[-.14,.65,0],p:[-.02,-.12,.22],sq:.05,fR:[-.12,.03,.2,0,-.1],fL:[.13,.12,-.4,1,.2]}],[.6,"l",{sq:0}],[1,"s",{L:[.5,-.05,.46],c:[.06,-.15,0],n:[-.04,.2,0],p:[0,-.08,.06]}]]},
  /* head down, wheels up */
  dash:{legs:1,out:.18,k:[[.18,"O",{R:[-1.5,-.2,.42],W:[-2.95,.05,0],g:0,L:[1.7,-.1,.46],eL:.4,h:[.75,0,0],c:[.25,0,0],n:[-.7,0,0],p:[0,-.2,.05],sq:.08,fR:[-.12,.16,-.5,1.1,0],fL:[.12,.05,-.12,.3,0]}],[.7,"s",{h:[.62,0,0],p:[0,-.22,0]}],[1,"o",{h:[.05,.3,0],c:[-.1,0,0],n:[-.05,-.2,0],p:[0,-.12,-.08],sq:-.05,fR:[-.17,.02,.18,-.3,-.4],fL:[.17,.04,-.12,.3,.3]}]]},
  /* holding a spell: the spear waits upright, the other palm carries what grows */
  cast:{loop:true,d:1.1,glow:.7,k:[[0,"s",{R:[-1.3,-.2,.44],W:[-.25,1.42,0],g:0,eR:.4,L:[.98,.16,.5],eL:.3,c:[-.1,-.16,0],h:[-.02,-.06,0],n:[.04,.3,.05],p:[0,-.08,-.03],fR:[-.15,.05,-.2,.6,-.3],fL:[.15,.09,.1,.1,.25]}]],fn(P,k,t){const s=sin(t*6);P[16]+=s*.012;P[20]+=cos(t*6)*.02;P[4]+=sin(t*3)*.015;P[9]-=.03+.02*s}},
  /* deep breath, and everything that made him angry today */
  breath:{glow:.8,sd:.07,k:[[.2,"O",{R:[-1.7,.02,.42],W:[-2.3,.9,0],g:0,L:[.5,-.06,.32],eL:.6,c:[-.38,-.1,0],h:[-.12,0,0],n:[-.35,.1,0],p:[0,.02,-.12],sq:.07}],[.36,"i",{R:[-2,-.12,.46],W:[-2.8,.3,0],L:[1.9,-.12,.48],eL:.5,c:[.46,0,0],h:[.2,0,0],n:[-.22,0,0],p:[0,-.16,.2],sq:-.05,fR:[-.17,.1,-.34,.9,-.3],fL:[.17,.04,.14,0,.2]}],[.72,"l",{sq:0,c:[.4,0,0]}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.36&&k<.75){P[14]+=sin(t*40)*.03;P[5]+=sin(t*46)*.008}}},
  /* the flower goes from his palm into the floor, and comes up elsewhere */
  bloom:{glow:.7,sd:.08,k:[[.2,"O",{R:[-1.3,-.1,.44],W:[-.4,1.4,0],g:0,L:[.3,.5,.4],eL:.6,c:[-.3,-.1,0],n:[-.25,.1,0],p:[0,.05,-.04],sq:.08,lift:.1}],[.36,"i",{L:[.3,-.38,.42],eL:.5,c:[.46,-.05,0],h:[.2,0,0],n:[-.4,0,0],p:[0,-.24,.1],sq:-.1,lift:0,...FEET.squat}],[.52,"s",{sq:.02}],[.72,"O",{L:[.45,.42,.46],eL:.5,c:[-.16,0,0],h:[0,0,0],n:[-.1,0,0],p:[0,-.02,0],sq:.05}],[1,"s",{$base:1}]]},
  channel:{loop:true,d:.8,glow:1,k:[[0,"s",{R:[-.3,-.12,.46],W:[.58,.04,0],g:1,gz:-.34,eR:.4,eL:.5,c:[.02,-.38,0],h:[.0,-.2,0],n:[-.04,.52,0],p:[0,-.1,-.06],fR:[-.16,.03,-.2,.4,-.4],fL:[.14,.05,.2,-.15,.05]}]],fn(P,k,t){const s=sin(t*24);P[17]+=s*.007-.015;P[5]+=s*.007;P[10]+=sin(t*5)*.05;P[9]-=.03+sin(t*7)*.02;P[25]+=t*9%TA}},
  /* around the room: flat on the air, spear first */
  fly:{loop:true,d:1,glow:.8,legs:1,k:[[0,"s",{R:[-.3,.36,.46],W:[.12,1.05,0],g:0,eR:.6,L:[2.3,-.05,.5],eL:.3,h:[1.05,0,0],c:[.12,-.2,0],n:[-.95,.1,0],p:[0,-.12,0],fR:[-.1,.14,-.56,1.3,0],fL:[.1,.26,-.5,1.35,0]}]],fn(P,k,t){P[8]+=sin(t*7)*.18;P[5]+=sin(t*13)*.01;P[25]+=t*8%TA}},
  /* three heads, six arms: all of it goes up, all of it comes down */
  sixarms:{glow:1,legs:1,sd:.1,hs:.16,k:[[.3,"O",{R:[-.42,.5,.38],W:[-.1,1.9,0],g:0,L:[.42,.5,.38],eR:.6,eL:.6,c:[-.3,0,0],h:[-.12,0,0],n:[.1,0,0],p:[0,.05,0],sq:.08,x:[0],fR:[-.22,.05,-.12,.6,-.4],fL:[.22,.12,.06,.3,.4]}],[.42,"s",{c:[-.4,0,0],sq:.12}],[.5,"I",{R:[-.2,-.12,.55],W:[.02,-.35,0],L:[.3,-.14,.55],c:[.55,0,0],h:[.35,0,0],n:[-.5,0,0],p:[0,-.3,.14],sq:-.14,x:[1],...FEET.brace}],[.7,"l",{sq:-.06}],[1,"s",{c:[.2,0,0],h:[.1,0,0],n:[-.2,0,0],x:[.6],p:[0,-.14,.06]}]]},
  /* he lies down on nothing at all and lets the ring go round */
  victory:{loop:true,d:3,glow:.2,legs:1,k:[[0,"s",{h:[-.62,0,.12],c:[-.1,.1,0],n:[.42,.1,.1],p:[0,.0,0],R:[-1.9,.18,.36],W:[-1.5,.1,0],g:0,eR:.8,L:[1.9,.36,.5],eL:.4,x:[0,1],fR:[-.1,.36,.42,-.3,-.1],fL:[.02,.52,.34,-.2,.3]}]],fn(P,k,t){P[4]+=sin(t*1.8)*.03;P[37]+=sin(t*4)*.2;P[13]+=sin(t*1.1)*.2;P[8]+=sin(t*1.3)*.05}}
 },
 sockets:{weapon:["W",[0,0,1.2]],hand:["V",[0,0,.05]]},
 spring(rig,P,dt){
  const X=rig.extra,e=rig.ent||{},dead=e.alive===false,sp=Math.min(1,(e.moving||0)/6),v=e.vars||{};
  rig.hy=damp(rig.hy,dead?.02:HOV,dead?5:9,dt);X.hov.position.y=rig.hy+(dead?0:.035*sin(rig.t*1.9));X.hov.scale.setScalar(1+.6*X.six);
  /* wheels turn with the way he goes, faster than they need to */
  const out=v.wheelOut>NB.time;X.wh.forEach((w,i)=>{const show=out&&i===0?0:1;w.s=damp(w.s,show,show?9:40,dt);w.g.visible=w.s>.03;w.g.scale.setScalar(Math.max(.03,w.s));w.w.rotation.x=(w.w.rotation.x+dt*(dead?0:4+sp*15+(e.dashT>0||v.flight?20:0)))%TAU;const f=.75+.25*sin(rig.t*17+i*2)+.12*sin(rig.t*31+i);w.f.visible=!dead;w.f.scale.set(.8+.2*f,.8+.2*f,(.55+sp*.75+(v.flight?.6:0))*f);w.f.rotation.x=lerp(.75,.05,sp)+.1*sin(rig.t*13+i)});
  {const q=(dead?0:1)*(1+.08*sin(rig.t*15)+.05*sin(rig.t*27)+.25*sp),y=rig.root.position.y;X.fl.visible=q>0&&rig.root.visible&&y<2;X.fl.position.y=.035-y;X.fl.scale.setScalar(Math.max(.01,q))}
  const f=.8+.2*sin(rig.t*19)+.1*sin(rig.t*33);X.tf.scale.set(f,f,(.75+.25*f)*(.7+(P[24]<.5?.45:0)));X.tf.rotation.z=rig.t*5%TAU;
  /* the ring: around him, or on a finger when he has time for it */
  const off=v.ringOut>NB.time,k=clamp(P[40],0,1),q=rig.t*(1.5+sp);X.rs=damp(X.rs,off?0:1,off?50:12,dt);X.ring.visible=X.rs>.03;const rr=.74,x=sin(q)*rr,z=cos(q)*rr,y=.74+.12*sin(q+.8);
  if(k>.01){_a.copy(rig.handL);rig.B.chest.localToWorld(_a);X.hov.worldToLocal(_a);X.ring.position.set(lerp(x,_a.x,k),lerp(y,_a.y+.12,k),lerp(z,_a.z,k))}else X.ring.position.set(x,y,z);
  X.ring.rotation.set(.5*(1-k)*cos(q),0,-.5*(1-k)*sin(q));X.rg.rotation.y=rig.t*(6+k*6)%TAU;X.ring.scale.setScalar(Math.max(.03,X.rs)*(1+.25*Math.max(0,1-Math.abs(X.rs-.6)*4)));
  /* the growing spell */
  const g=v.grow,to=g?[.4,.62,.9][g.rank-1]||.9:0;X.gs=damp(X.gs||0,to,to?14:26,dt);const fire=g?g.school==="ember":X.gf;X.gf=fire;const on=X.gs>.03;X.of.visible=on&&fire;X.ob.visible=on&&!fire;if(on){const w=X.gs*(1+.06*sin(rig.t*(g?9+g.rank*5:9)));X.orb.scale.setScalar(w);X.orb.position.y=.12+.26*w;X.of.rotation.y=rig.t*6%TAU;X.ob.rotation.y=rig.t*2.4%TAU;rig.B.V.getWorldQuaternion(_q).invert();X.orb.quaternion.copy(_q)}
  /* three heads, six arms */
  const six=v.six>0&&!dead?1:0;if(six||X.six>.01){X.six=damp(X.six,six,six?13:10,dt);if(!six&&X.six<.02)X.six=0;const s=X.six,vis=s>.02;for(const h of X.heads){h.visible=vis;h.scale.setScalar(Math.max(.02,s*.98))}const st=clamp(P[39],0,1);
   for(const r of X.arms){r.u.visible=r.f.visible=r.w.visible=vis;if(!vis)continue;const up=r.j,wv=.05*sin(rig.t*5+r.s+up*2);_s1.set(r.s*(.17-.02*up),.29+.02*up-.07*(1-up),-.045-.03*up);const yaw=lerp(up?1.3:1.62,up?.35:.75,st)*r.s,hh=lerp(up?.34:-.08,up?.12:-.16,st)+wv,rd=.6*s;_g1.set(sin(yaw)*rd,.3+hh,cos(yaw)*rd-.05);_p1.set(r.s*.8,-.6,-.4);reach(_s1,_g1,.24,.24,_p1,1,r.u,r.f,r.end);r.u.scale.setScalar(Math.max(.05,s));r.f.scale.setScalar(Math.max(.05,s));r.w.position.copy(r.end);r.w.rotation.set(lerp(up?.12:.3,1.75,st),yaw*st,-r.s*lerp(up?.72:1.3,.1,st),"YXZ");r.w.scale.setScalar(Math.max(.05,s*(r.j?.85:.95)))}}
  rig.root.updateMatrixWorld(true);
 },
 /* the sash: every point runs after its place, those at the ends take their time */
 after(rig,P,dt){
  const X=rig.extra,S=X.silk,L=S.L,e=rig.ent||{},v=e.vars||{},M=rig.B.pivot.matrixWorld,t=rig.t,n=RIB,h=n/2,dead=e.alive===false;if(!S.on||L[h].distanceToSquared(_a.setFromMatrixPosition(M))>30){S.jump=true;S.on=true}
  for(let i=0;i<=n;i++){const u=Math.abs(i-h)/h,sd=i<h?-1:1;path(u,_g1);const w=u*u;_g1.x=_g1.x*sd+w*.13*sin(t*2.1+u*5+sd);_g1.y+=(.05+.2*w)*sin(t*2.6-u*7+sd*.8);_g1.z+=w*.14*sin(t*1.7-u*4+sd*2);if(dead)_g1.y=Math.min(_g1.y,.9-u*.5);_g1.applyMatrix4(M);
   if(S.jump)L[i].copy(_g1);else L[i].lerp(_g1,1-Math.exp(-(u<.12?17:u<.62?30:lerp(16,4.2,(u-.62)/.38))*dt))}
  S.jump=false;
  /* silk does not stretch */
  const lim=.215*(1+.6*X.six);
  for(const sd of[-1,1])for(let i=1;i<=h;i++){const a=L[h+sd*(i-1)],b=L[h+sd*i];_a.subVectors(b,a);const d=_a.length();if(d>lim)b.copy(a).addScaledVector(_a,lim/d);if(b.y<.07)b.y=.07}
  const out=v.sashOut>NB.time;S.wide=damp(S.wide,out?.04:1,out?40:9,dt);S.lay(t*.8,.55,S.wide);S.mesh.visible=S.wide>.08&&rig.root.visible;
  const vm=rig.root.matrixWorld;S.mesh.matrix.copy(vm).invert();S.mesh.matrixWorldNeedsUpdate=true;
  /* unseen: silk too */
  const veil=!!(e.statuses&&e.statuses.some(isVeil));S.mesh.material.transparent=veil;S.mesh.material.opacity=veil?.4:1;S.mesh.children[0].visible=!veil;S.mesh.castShadow=!veil;
 }
};
const glowDisc=()=>{if(glowDisc.g)return glowDisc.g;const n=28,P=[0,0,0],K=[.3,.11,.025],I=[];for(let j=1;j<4;j++)for(let i=0;i<n;i++){const q=i*TA/n,r=[0,.34,.72,1.15][j],w=[1,.62,.2,0][j];P.push(sin(q)*r,0,cos(q)*r);K.push(.3*w,.11*w,.025*w)}for(let i=0;i<n;i++){I.push(0,1+i,1+(i+1)%n);for(let j=0;j<2;j++){const a=1+j*n+i,b=1+j*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(P),3));g.setAttribute("color",new T.BufferAttribute(new Float32Array(K),3));g.setIndex(I);g.userData.shared=true;return glowDisc.g=g};
const glowMat=()=>glowMat.m||(glowMat.m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
const isVeil=s=>s.def&&s.def.veil;
const _a=new V3(),_s1=new V3(),_g1=new V3(),_p1=new V3(),_q=new T.Quaternion();
/* where the silk would like to be, one half: an arch behind the head, past the shoulder, under the arm, and out into the wind */
const WAY=new T.CatmullRomCurve3([[0,1.92,-.46],[.36,1.78,-.5],[.52,1.42,-.34],[.38,1.02,-.04],[.5,.8,.1],[.78,.72,-.2],[.98,.86,-.62],[1.12,1.08,-1.08]].map(p=>new V3(...p)),false,"catmullrom",.5),WAYN=60,WAYP=WAY.getSpacedPoints(WAYN);
const path=(u,o)=>{const k=clamp(u,0,1)*WAYN,i=Math.min(WAYN-1,k|0);return o.copy(WAYP[i]).lerp(WAYP[i+1],k-i)};
}
/* ================= 2. things he throws, drops and grows ================= */
const F=NB.kit.far,{sfx,fx,lit,area,near,mouth,reach,back,prop,dropProp,carry,inked,geo,mesh,solid,ease,blade,lathe,isTrue,sureFor,FRESH}=F;
const C=NB.combat,N=NB.n,cl=NB.clamp;
const RED="#ff6a2a",RED2="#ffb347",RED3="#fff0b0",BLU="#3fa9e0",BLU2="#8fdcf5",BLU3="#eafcff",GOLD="#f2bd45",GOLD2="#a8641c",PINK="#f59ab0",PINK2="#fde8e2",LEAFC="#4f9d6a";
/* a flame that lies along +z, one unit long: three lobes twisted round each other, white hot at the root, dark at the tip */
const flameGeo=(L,w,ramp,tw,gl)=>{const n=16,m=12,P=[],K=[],G=[],I=[],q=new T.Color(),r=new T.Color();for(let i=0;i<=n;i++){const t=i/n,e=w*Math.pow(Math.sin(PI*Math.pow(t*.94+.035,.58)),.9)+.002,f=t*(ramp.length-1),j=Math.min(ramp.length-2,f|0);q.set(ramp[j]);r.set(ramp[j+1]);q.lerp(r,f-j);
  for(let k=0;k<m;k++){const a=k*TAU/m,c=1+(.42*t+.06)*Math.sin(3*a+tw*t*5),d=e*c;P.push(Math.sin(a)*d+.05*w*Math.sin(t*9+tw)*t,Math.cos(a)*d,t*L-(c-1)*.12*t);const u=1-.16*(1-Math.min(1,c));K.push(q.r*u,q.g*u,q.b*u);G.push(gl*(1.12-.3*t))}}
  for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=i*m+k,b=i*m+(k+1)%m;I.push(a,b,a+m,b,b+m,a+m)}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(P),3));g.setAttribute("color",new T.BufferAttribute(new Float32Array(K),3));g.setAttribute("glow",new T.BufferAttribute(new Float32Array(G),1));g.setIndex(I);g.computeVertexNormals();g.userData.shared=true;return g};
const flGeo={},flMat=()=>flMat.m||(flMat.m=NB.paint({double:true,rim:.15}));
const HOT=["#fffbe0","#ffe07a","#ffb038","#ff8a30","#f7662a","#dc4a22"],WET=["#ffffff","#f4fffb","#def8f1","#bdece4","#98dcd8","#74c0c4"];
const evFlame=(k,c)=>()=>{const g=new T.Group(),v=(evFlame.n=(evFlame.n||0)+1)%3,q=flGeo[k+v]||(flGeo[k+v]=flameGeo(1,.17,c,[1.1,-1.4,1.9][v],.95)),m=new T.Mesh(q,flMat());m.userData.shared=true;m.frustumCulled=false;g.add(m);return g};
const evFire=evFlame("R",HOT),evWater=evFlame("B",WET);
/* the golden ring, lying flat, radius 1 */
const evRing=()=>{const g=new T.Group();g.add(inked("evRing",()=>[[new T.TorusGeometry(1,.15,8,30),GOLD,{r:[PI/2,0,0],glow:.55,grad:.1}],[new T.TorusGeometry(1,.165,6,30),GOLD2,{r:[PI/2,0,0],s:[1,1,.36],grad:0}],...[0,1,2,3,4,5].map(i=>[new T.SphereGeometry(.1,7,5),"#fff1b8",{p:[Math.sin(i*TAU/6)*1.13,0,Math.cos(i*TAU/6)*1.13],glow:.9,grad:0}])],.026));return g};
/* a burning wheel, radius 1, axle along x: rim, spokes and eight tongues that lean back */
const wheelParts=(R=1,x={})=>[[new T.TorusGeometry(.7*R,.135*R,7,26),GOLD,{r:[0,PI/2,0],glow:.45,grad:.1}],[new T.CylinderGeometry(.17*R,.17*R,.3*R,10),"#b5301f",{r:[0,0,PI/2]}],[new T.SphereGeometry(.1*R,8,6),"#fff1b8",{glow:.8}],...[0,1,2].map(i=>[new T.BoxGeometry(.07*R,1.38*R,.1*R),"#c98a2c",{r:[i*PI/3,0,0],grad:0}]),
  ...Array.from({length:8},(_,i)=>{const q=i*TAU/8,b=i%2?1:.78;return[[blade(.56*R*b,.17*R,{n:7,k:.5}),i%2?RED:"#f04a1e",{p:[0,Math.cos(q)*.74*R,Math.sin(q)*.74*R],r:[q+1.02,0,0],glow:1.05,grad:0}],[blade(.34*R*b,.085*R,{n:6,k:.5}),RED3,{p:[.02*R,Math.cos(q)*.76*R,Math.sin(q)*.76*R],r:[q+.98,0,0],glow:1.4,grad:0}]]}).flat()];
const evWheel=()=>{const g=new T.Group(),w=new T.Group();w.add(inked("evWheel",()=>wheelParts(1),.024));g.add(w);g.userData.w=w;return g};
/* his spear, as long as a mast, point down at the origin */
const evSpear=()=>{const g=new T.Group();g.add(inked("evSpear",()=>[[new T.CylinderGeometry(.07,.09,4.4,8),"#8e2b22",{p:[0,3.4,0]}],[new T.ConeGeometry(.3,1.5,6),"#fff1c0",{p:[0,.72,0],r:[PI,0,0],glow:.7,grad:0}],[new T.TorusGeometry(.17,.07,6,14),GOLD,{p:[0,1.5,0],r:[PI/2,0,0],glow:.4}],...[0,1,2,3,4,5].map(i=>[blade(1.7,.32,{n:8,k:.6}).rotateX(.3).rotateY(i*TAU/6),i%2?RED:"#ec4a1e",{p:[Math.sin(i*TAU/6)*.16,1.1,Math.cos(i*TAU/6)*.16],glow:1.1,grad:0}]),...[0,1,2].map(i=>[blade(1.2,.18,{n:7,k:.6}).rotateX(.18).rotateY(i*TAU/3+.4),RED3,{p:[Math.sin(i*TAU/3+.4)*.2,1.05,Math.cos(i*TAU/3+.4)*.2],glow:1.5,grad:0}])],.026));return g};
/* a lotus that opens: three rings of petals on hinges, radius about 1. userData.open(k): 0 a bud, 1 wide open */
const evPetal=k=>inked("evPetal"+k,()=>{const c=[["#ec6d92",PINK2],["#f8aebf","#fff4ee"],["#ffd9de","#fffaf2"]][k],L=[1.02,.86,.62][k],W=[.36,.3,.22][k];return[[blade(L,W,{n:10,k:.62,fold:-.5,bend:-.16,flat:.12}),c[1],{glow:.3,grad:0}],[blade(L*.46,W*.62,{n:7,k:.6,fold:-.5,bend:-.1,flat:.14}).translate(0,L*.56,.05),c[0],{glow:.35,grad:0}]]},.02);
const evLotus=()=>{const g=new T.Group(),P=[];[[9,.24,0],[7,.17,.06],[5,.1,.12]].forEach(([n,r,y],k)=>{for(let i=0;i<n;i++){const q=new T.Group(),m=evPetal(k);q.rotation.y=(i+k*.5)*TAU/n;m.position.set(0,y,r);q.add(m);g.add(q);P.push([m,k])}});
  g.add(inked("evPod",()=>[[lathe([[0,0],[.12,.02],[.2,.3],[.22,.36],[0,.37]],12),"#e9c14e",{glow:.4}],...[0,1,2,3,4,5].map(i=>[new T.SphereGeometry(.032,6,4),"#6f8f3a",{p:[Math.sin(i*TAU/6)*.12,.37,Math.cos(i*TAU/6)*.12]}])],.016));
  g.userData.open=k=>{for(const[m,j]of P)m.rotation.x=NB.lerp(-.12+.05*j,[1.2,.86,.5][j],k)};g.userData.open(0);return g};
/* loose petal for the storm */
const evLeaflet=()=>{const g=new T.Group();g.add(inked("evLeaflet",()=>[[blade(.75,.2,{n:8,k:.62,fold:-.4,bend:-.12}),PINK,{p:[0,-.36,0],glow:.45,grad:0}],[blade(.4,.1,{n:6,k:.6,fold:-.4}),"#fff4ee",{p:[0,-.34,.03],glow:.5,grad:0}]],.018));return g};
/* the golden brick, a gift from his teacher. Nobody expects a brick */
const evBrick=()=>{const g=new T.Group();g.add(inked("evBrick",()=>[[new T.BoxGeometry(3.6,1.5,2),"#eab23c",{p:[0,.75,0],glow:.25,grad:.25}],[new T.BoxGeometry(3.7,.16,2.1),"#ffe08a",{p:[0,1.44,0],glow:.5,grad:0}],[new T.BoxGeometry(3.7,.16,2.1),GOLD2,{p:[0,.08,0]}],...[-1,1].flatMap(s=>[[new T.TorusGeometry(.42,.075,5,18,4.7),"#fff1b8",{p:[-.95,.76,s*1.02],glow:.8,grad:0}],[new T.TorusGeometry(.42,.075,5,18,4.7),"#fff1b8",{p:[.95,.76,s*1.02],r:[0,0,PI],glow:.8,grad:0}],[new T.BoxGeometry(.6,.09,.05),"#fff1b8",{p:[0,.76,s*1.02],glow:.8,grad:0}]])],.034));return g};
/* the cover of nine fire dragons: a bronze bell with nine heads around the shoulder */
const evCover=()=>{const g=new T.Group();g.add(inked("evCover",()=>[[lathe([[2.15,0],[2.2,.12],[2.02,.3],[1.9,1.2],[1.72,2],[1.3,2.6],[.62,2.92],[.2,3],[0,3]],26),"#4e8a78",{grad:.35,glow:.05}],[new T.TorusGeometry(2.1,.12,6,34),GOLD,{r:[PI/2,0,0],p:[0,.16,0],glow:.35}],[new T.TorusGeometry(1.86,.07,6,34),GOLD,{r:[PI/2,0,0],p:[0,1.5,0],glow:.3}],[new T.TorusGeometry(.28,.1,6,16),GOLD,{p:[0,3.24,0],glow:.3}],
  ...Array.from({length:9},(_,i)=>{const q=i*TAU/9,s=Math.sin(q),c=Math.cos(q);return[[new T.ConeGeometry(.24,.7,6).rotateX(PI/2).rotateY(q),"#d9912c",{p:[s*2,2.02,c*2],glow:.25}],[new T.SphereGeometry(.2,8,6),"#e8a93a",{p:[s*1.76,2.08,c*1.76],glow:.2}],[blade(.75,.2,{n:7,k:.55}).rotateX(1.35).rotateY(q),RED,{p:[s*2.26,1.98,c*2.26],glow:1.2,grad:0}],[blade(.42,.1,{n:6,k:.55}).rotateX(1.35).rotateY(q),RED3,{p:[s*2.28,2,c*2.28],glow:1.6,grad:0}]]}).flat(),
  ...[.7,.98].flatMap((y,j)=>Array.from({length:12},(_,i)=>{const q=(i+j*.5)*TAU/12;return[new T.SphereGeometry(.09,6,4),"#d6e2b4",{p:[Math.sin(q)*(1.98-j*.03),y,Math.cos(q)*(1.98-j*.03)],glow:.15}]}))],.034));return g};
/* what the other hands hold: sword, sabre, pestle, silk ball. Grip at the origin, along +y */
const TOOLS=[
  ()=>[[blade(1.5,.1,{n:9,k:.4,flat:.3}),"#f3f0e2",{p:[0,.16,0],glow:.25,grad:0}],[new T.BoxGeometry(.34,.07,.1),GOLD,{p:[0,.14,0],glow:.3}],[new T.CylinderGeometry(.035,.035,.32,7),"#8e2b22",{p:[0,-.04,0]}],[new T.SphereGeometry(.055,7,5),GOLD,{p:[0,-.22,0]}]],
  ()=>[[blade(1.35,.2,{n:9,k:.95,flat:.18,bend:.16}),"#e8eef0",{p:[0,.14,0],glow:.22,grad:0}],[new T.TorusGeometry(.1,.03,5,12),GOLD,{p:[0,.14,0],r:[PI/2,0,0],glow:.3}],[new T.CylinderGeometry(.035,.035,.32,7),"#2f6f8f",{p:[0,-.04,0]}]],
  ()=>[[new T.CylinderGeometry(.13,.06,.6,8),"#d9a53a",{p:[0,.55,0],glow:.25}],[new T.CylinderGeometry(.06,.13,.6,8),"#d9a53a",{p:[0,-.35,0],glow:.25}],[new T.CylinderGeometry(.045,.045,.4,7),"#6b4a2a",{p:[0,.1,0]}],[new T.OctahedronGeometry(.16),"#ffe9a8",{p:[0,.92,0],glow:.6}],[new T.OctahedronGeometry(.16),"#ffe9a8",{p:[0,-.72,0],glow:.6}]],
  ()=>[[new T.SphereGeometry(.26,12,9),"#e24a3a",{p:[0,.26,0],glow:.2}],[new T.TorusGeometry(.262,.03,5,22),"#ffe08a",{p:[0,.26,0],glow:.5}],[new T.TorusGeometry(.262,.03,5,22),"#7fdcf0",{p:[0,.26,0],r:[0,PI/2,0],glow:.5}],[new T.TorusGeometry(.262,.03,5,22),"#ffe08a",{p:[0,.26,0],r:[PI/2,0,0],glow:.5}],[new T.ConeGeometry(.05,.32,6),"#c8302a",{p:[0,-.12,0]}]]];
const evTool=i=>{const g=new T.Group();g.add(inked("evTool"+i,TOOLS[i],.02));return g};
/* a band of red silk that follows a line of points: made once per use, moved without new memory. at(u,v3) gives the place for u 0..1 */
const RIB=30,ribIdx=(()=>{const I=[];for(let i=0;i<RIB;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;I.push(a,a+4,b,b,a+4,b+4)}return I})();
const silkMat=()=>silkMat.m||(silkMat.m=NB.paint({double:true,rim:.5,rimColor:"#ffd9b0"}));
function Silk(w=.2,th=.03,mat){
  const n=RIB+1,g=new T.BufferGeometry(),P=new Float32Array(n*12),Nn=new Float32Array(n*12),K=new Float32Array(n*12),G=new Float32Array(n*4),q=new T.Color();
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const e=i<2||i>n-3;q.set(e?GOLD:j===1||j===2?"#e2382c":"#a81f22");const k=(i*4+j)*3;K[k]=q.r;K[k+1]=q.g;K[k+2]=q.b;G[i*4+j]=.34}
  g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(Nn,3));g.setAttribute("sn",new T.BufferAttribute(Nn,3));g.setAttribute("color",new T.BufferAttribute(K,3));g.setAttribute("glow",new T.BufferAttribute(G,1));g.setIndex(ribIdx);
  this.geo=g;this.P=P;this.N=Nn;this.w=w;this.th=th;this.L=Array.from({length:n},()=>new T.Vector3());this.mesh=new T.Mesh(g,mat||silkMat());this.mesh.frustumCulled=false;this.mesh.castShadow=true;
}
const _s=new T.Vector3(),_t=new T.Vector3(),_u=new T.Vector3(),UP=new T.Vector3(0,1,0);
/* L holds the middle line; the band stands on edge as far as `tilt` says and twists slowly along its length */
Silk.prototype.lay=function(t=0,tilt=.5,wide=1){const L=this.L,P=this.P,Nn=this.N,n=L.length;
  for(let i=0;i<n;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)];_t.subVectors(b,a);if(_t.lengthSq()<1e-9)_t.set(0,0,1);_t.normalize();_s.crossVectors(_t,UP);if(_s.lengthSq()<1e-6)_s.set(1,0,0);_s.normalize();_u.crossVectors(_s,_t).normalize();
    const u=i/(n-1),q=tilt+.45*Math.sin(u*7+t*3.1),c=Math.cos(q),s=Math.sin(q),w=this.w*wide*(.62+.38*Math.sin(Math.PI*Math.min(1,.12+u*.9)))/2,h=this.th/2,X=_s.x*c+_u.x*s,Y=_s.y*c+_u.y*s,Z=_s.z*c+_u.z*s,A=-_s.x*s+_u.x*c,B=-_s.y*s+_u.y*c,D=-_s.z*s+_u.z*c;
    for(let j=0;j<4;j++){const p=j===0||j===3?-1:1,o=j<2?-1:1,k=(i*4+j)*3;P[k]=L[i].x+X*w*p+A*h*o;P[k+1]=L[i].y+Y*w*p+B*h*o;P[k+2]=L[i].z+Z*w*p+D*h*o;Nn[k]=A*o+X*p*.4;Nn[k+1]=B*o+Y*p*.4;Nn[k+2]=D*o+Z*p*.4}}
  this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=this.geo.attributes.sn.needsUpdate=true};
/* the sash as a whip or a rope: at(u,k,v) writes the point u at time k 0..1 */
const silkProp=(dur,at,o={})=>{const s=new Silk(o.w||.34,.035),g=new T.Group();g.add(s.mesh);return prop(g,{dur,update(p){const k=cl(p.t/dur,0,1);for(let i=0;i<=RIB;i++)at(i/RIB,k,s.L[i],p.t);s.lay(p.t,o.tilt??.9,Math.min(1,Math.max(.03,(dur-p.t)*9)));s.mesh.geometry.boundingSphere=null}})};
/* ================= 3. the class =================
   Red fire burns, blue lotus water soaks. A foe that has met both hisses, and that fills Steam. Full Steam: the next held skill is fully grown at once.
   Essence pays the skills and comes back by itself. He hovers, so he walks nearly at full speed while he holds a spell. */
const ESS=6,REFILL=.62,STEAM=100,RINGDMG=14,ULT=2700;
NB.defStatus("evoker_wet",{name:"Soaked",desc:"Fire on a soaked foe makes Steam.",glyph:"drop",school:"rime",dur:6});
const me=()=>{const h=NB.hero;return h&&h.cls==="evoker"?h:null};
const full=()=>{const h=NB.hero;return !!h&&h.cls==="evoker"&&h.res>=STEAM};
const litUp=(h,ab)=>!!(h.proc&&h.proc.slot===ab.slot);
const canPay=(h,ab,n)=>h.vars.ess>=n-.001||full()&&!!ab.empower||litUp(h,ab)?true:"Not enough Essence";
/* pays, and says how much stronger the blow is: full Steam makes it free */
const spend=(h,ab,n)=>{if(ab.hot){ab.hot=false;h.res=0;return 1+(h.mods.evHot||0)}if(!isTrue(h,ab))h.vars.ess=Math.max(0,h.vars.ess-n);return 1};
/* blessings that belong to him alone listen here: def.ev.hiss, def.ev.bloom */
const tell=(k,e)=>{const S=NB.kit.run&&NB.kit.run.S;if(S&&!S.ended&&S.boons)for(const b of S.boons){const f=b.def.ev&&b.def.ev[k];if(f)try{f(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id)}}};
const gainEss=(h,n)=>{h.vars.ess=Math.min(ESS,h.vars.ess+n);fx.burst(h.x,1.7,h.z,{school:"glass",n:5,speed:3,size:.13,up:3})};
/* every direct blow of fire or water leaves its mark; both together hiss */
NB.on("damage",e=>{
  const h=me(),t=e.tgt;if(!h||e.src!==h||t.team!=="foe"||t.hp<=0||e.kind==="dot"||e.kind==="boon"||e.kind==="echo")return;const s=e.school,v=h.vars;if(s!=="ember"&&s!=="rime")return;
  const big=e.ability&&(e.ability.slot>1||e.ability.w>2);
  if(s==="ember"?C.has(t,"evoker_wet"):C.has(t,"burn")){if(NB.time-(v.hissT??-9)>.16){v.hissT=NB.time;const was=h.res;C.gain((big?9:3.5)*(1+(h.mods.evSteam||0)));tell("hiss",t);fx.burst(t.x,1.7,t.z,{school:"gale",n:big?9:4,speed:2.4,size:big?.3:.2,up:4});sfx("fan",t.x,{vol:big?.35:.2,pitch:1.9});if(was<STEAM&&h.res>=STEAM){sfx("ignite",h.x,{pitch:1.4});fx.ring(h.x,h.z,1.7,{school:"gale",dur:.4});fx.burst(h.x,1.6,h.z,{school:"gale",n:18,speed:4,size:.3,up:6})}}}
  if(s==="ember")C.status(t,"burn",{src:h,maxStacks:3});else C.status(t,"evoker_wet",{src:h});
});

/* ---- helpers ---- */
const evSpot=(h,q,r=11)=>{const t=q.target;if(t&&t.alive&&NB.dist(h,t)-t.r<r+2)return{x:t.x,z:t.z,t};const p=q.clamp(r);return{x:p.x,z:p.z,t:null}};
const evAim=(h,aim,ab,c,r)=>{const at=c.at=evSpot(h,aim,r);c.wind=h.formHit;at.live=()=>{if(c.done)return true;if(at.t&&at.t.alive){at.x=at.t.x;at.z=at.t.z}return h.alive&&h.form===ab};return at};
const evLand=(h,q,c,r)=>{const at=c.at||evSpot(h,q,r);if(at.live)at.live();c.done=true;return at};
const evBlast=(h,ab,at,R,dmg,o={},share=.7,each)=>{const l=C.circle("hero",at.x,at.z,R);if(at.t&&at.t.alive&&!l.includes(at.t)&&Math.hypot(at.t.x-at.x,at.t.z-at.z)<R+2)l.push(at.t);for(const e of l){C.damage(h,e,dmg*(e===at.t||!at.t?1:share),Object.assign({school:ab.school,ability:ab,from:at},o));if(each&&e.alive)each(e)}return l};
const evRest=h=>Math.max(.12,h.lock*1.08+(h.formHit||0)*.08);
const evOut=(p,L=6)=>Math.min(1,Math.max(.02,(p.dur-p.t)*L));
/* shots of foes that meet his silk, his fire or his water go out */
const evReal=q=>q.team==="foe"&&!q.snuffed&&!q.ghost&&q.dmg>0;
const evDouse=(ok,s)=>{for(const q of C.shots)if(evReal(q)&&ok(q)){q.snuffed=true;q.dmg=0;q.range=0;q.onHit=q.onEnd=null;fx.burst(q.x,1.1,q.z,{school:s,n:7,speed:4,size:.14})}};
/* a tongue of fire or water that jumps from the tip of the spear */
const tongue=(h,ang,len,s,o={})=>{const g=s==="rime"?evWater():evFire(),m=mouth(h,ang+(o.side||0)*.12,.55),w=o.w||1;g.rotation.order="YXZ";prop(g,{dur:o.dur||.2,update(p){const k=cl(p.t/.055,0,1),q=evOut(p,9);g.position.set(m.x+Math.sin(ang)*(1-q)*1.2,o.y||1.15,m.z+Math.cos(ang)*(1-q)*1.2);g.rotation.set(0,ang,p.t*18);g.scale.set(w*1.5*q+.02,w*1.5*q+.02,Math.max(.1,(len-.55)*k*(.45+.55*q)))}});fx.beam(m.x,1.15,m.z,h.x+Math.sin(ang)*len,1,h.z+Math.cos(ang)*len,{school:s,w:.1*w,dur:.13});return m};
/* the blow itself: a narrow line; the first foe takes all of it, those behind it most of it */
const poke=(h,aim,ab,s,dmg,o={})=>{const R=(o.len||8.6)*Math.sqrt(area(h)),len=reach(h.x,h.z,aim.ang,R);tongue(h,aim.ang,len,s,o);const l=C.line("hero",h.x,h.z,aim.ang,len,(o.width||1.1)*area(h)).sort((a,b)=>NB.dist(h,a)-NB.dist(h,b));l.forEach((e,i)=>{C.damage(h,e,dmg*(i?o.share??.7:1),{school:s,ability:ab,knock:o.knock??1.5,kind:o.kind||"hit"});fx.burst(e.x,1.1,e.z,{school:s,n:o.n||6,speed:5,size:o.size||.14})});if(l[0])lit(l[0].x,l[0].z,s,o.lit||10,.16,6);return l};
const flick=(h,a,s,len=1.8,dir=1,heavy=false)=>fx.slash(h.x,h.z,a,{school:s,len,arc:1.5,dir,heavy,y:1.2});
/* a stretch of burning ground */
const fireAt=(h,x,z,r,dur,dmg,ab)=>C.zone({src:h,x,z,r,dur,every:.55,delay:.12,school:"ember",visual:"fire",onTick(l){for(const e of l)C.damage(h,e,dmg,{school:"ember",ability:ab,kind:"dot"})}});
/* a cone of fire that rolls outwards; k is its strength */
const breathFx=(h,a,len,arc,k,s="ember")=>{for(let i=0;i<3;i++)C.after(i*.04,()=>{if(!h.alive)return;const r=len*(i+1)/3;fx.slash(h.x,h.z,a,{school:s,len:r,arc,heavy:i===2,dir:i%2?-1:1});for(let j=0;j<3+k*2;j++){const b=a+(j/(2+k*2)-.5)*arc*.9,d=r*NB.rand(.55,.95);fx.burst(h.x+Math.sin(b)*d,.7,h.z+Math.cos(b)*d,{school:s,n:4,speed:4+k,size:.22+.05*k,up:4})}});
  const n=5+k*2;for(let i=0;i<n;i++){const b=a+(i/(n-1)-.5)*arc*.92,g=s==="rime"?evWater():evFire(),q=.62+.38*((i*7+3)%5)/4,d=.05*((i*3)%4),w=(1.5+k*.55)*(.75+.5*((i*5)%3)/2);g.rotation.order="YXZ";prop(g,{dur:.42+d,update(p){const t=Math.max(0,p.t-d*.5),u=ease(t*6.5),o=evOut(p,4.5);g.position.set(h.x+Math.sin(b)*(.7+(1-o)*len*.5),1.05,h.z+Math.cos(b)*(.7+(1-o)*len*.5));g.rotation.set(-.04,b+.05*Math.sin(p.t*17+i),p.t*11+i);g.scale.set(w*o+.01,w*o*.8+.01,Math.max(.1,len*.95*q*u*(.45+.55*o)))}})}};
/* a jet that shoots up out of the ground */
const spout=(x,z,k,s="rime")=>{for(let i=0;i<7;i++){const g=s==="rime"?evWater():evFire(),b=i*TAU/6,r=i?.42*k:0,H=(i?2.6:4.2)*k*NB.rand(.85,1.1);prop(g,{dur:.5,update(p){const u=ease(p.t*6),o=evOut(p,4);g.position.set(x+Math.sin(b)*r*(1+p.t),0,z+Math.cos(b)*r*(1+p.t));g.rotation.set(-PI/2+(i?.16:0),b,0,"YXZ");g.scale.set((i?1.5:2.6)*k*o,(i?1.5:2.6)*k*o,Math.max(.1,H*u*(.35+.65*o)))}})}};
/* the ring in flight */
const ringShot=(h,ab,o,size=.55)=>{const m=mouth(h,o.ang),v=h.vars;v.ringOut=NB.time+(o.away||.7);const p=C.shoot(Object.assign({src:h,x:m.x,z:m.z,speed:25,r:.6*area(h),range:10,pierce:99,school:"radiant",visual:"bolt",ability:ab},o)),g=evRing();return carry(p,g,(q,t)=>{q.rotation.set(.35*Math.sin(t*9),t*16,0);q.scale.setScalar(size*Math.min(1,.4+t*6))})};
const nextFoe=(p,r=7)=>C.nearest("hero",p.x,p.z,r,p.hits);

const EV={
  jab(h,aim,ab){flick(h,aim.ang,"ember");poke(h,aim,ab,"ember",24,{side:-1});sfx("stab",h.x,{vol:.6,pitch:1.25});sfx("fire",h.x,{vol:.4,pitch:1.5})},
  jab2(h,aim,ab){flick(h,aim.ang,"rime",1.8,-1);poke(h,aim,ab,"rime",24,{side:1});sfx("stab",h.x,{vol:.6,pitch:1.4});sfx("splash",h.x,{vol:.45,pitch:1.5})},
  three(h,aim,ab){const R=evRest(h);[0,1,2].forEach(i=>C.after([0,.2,.4][i]*R,()=>{if(!h.alive||i&&h.dashT>0)return;const s=i===1?"rime":"ember",t=aim.target,a=t&&t.alive?NB.ang(h,t):h.face;poke(h,{ang:a},ab,s,i===2?16:13,{side:i-1,y:1+.2*i,w:.85});sfx("stab",h.x,{vol:.5,pitch:1.2+i*.16})}))},
  /* out through everybody, and back into the hand */
  ring(h,aim,ab){flick(h,aim.ang,"radiant",2.6,-1,true);sfx("coin",h.x,{vol:.5,pitch:.7});sfx("swingHeavy",h.x,{vol:.7});let n=0;
    ringShot(h,ab,{ang:aim.ang,range:40,away:.9,onTick(p){if(!p.home&&(p.trav>9||C.blocked(p.x+Math.sin(p.ang)*.8,p.z+Math.cos(p.ang)*.8,.1))){p.home=true;p.speed=32}if(p.home){p.ang=NB.ang(p,h);if(NB.dist(p,h)<1.1)p.range=0}},onHit(t,p){if(p.home)return;C.damage(h,t,n++?50:68,{school:"radiant",ability:ab,knock:6,kind:"shot",from:back(p)});fx.ring(t.x,t.z,1.3,{school:"radiant",dur:.25});fx.burst(t.x,1.1,t.z,{school:"radiant",n:12,speed:7,size:.17});lit(t.x,t.z,"radiant",18);NB.render.shake(.1);sfx("bell",t.x,{vol:.35,pitch:1.7})}},.7)},

  /* one long stab with the whole body behind it */
  spear(h,aim,ab){flick(h,aim.ang,"ember",3,1,true);const l=poke(h,aim,ab,"ember",126,{len:9.5,width:1.6,w:2.1,dur:.3,share:.8,knock:7,n:14,size:.2,lit:26});for(const e of l.slice(0,3))fx.explode(e.x,e.z,1.3,{school:"ember",dur:.35});sfx("bowHeavy",h.x,{vol:.8,pitch:1.1});sfx("flare",h.x,{vol:.8});NB.render.shake(l.length?.2:.08)},
  /* the ring looks for heads by itself */
  bounce(h,aim,ab){flick(h,aim.ang,"radiant",3,-1,true);sfx("swingHeavy",h.x);sfx("gong",h.x,{vol:.35,pitch:1.9});let n=0;
    ringShot(h,ab,{ang:aim.ang,speed:27,range:34,away:1,homing:9,target:aim.target||null,onTick(p){if(n&&!p.target){p.ang=NB.ang(p,h);p.homing=0;if(NB.dist(p,h)<1.1)p.range=0}else if(!n&&p.trav>12)p.range=0},onHit(t,p){C.damage(h,t,n?100:130,{school:"radiant",ability:ab,knock:6,kind:"shot",from:back(p)});fx.ring(t.x,t.z,1.7,{school:"radiant",dur:.28});fx.burst(t.x,1.2,t.z,{school:"radiant",n:16,speed:8,size:.2});lit(t.x,t.z,"radiant",26);NB.render.shake(.18);sfx("bell",t.x,{vol:.5,pitch:1.3+n*.12});p.target=++n<4?nextFoe(p):null;if(p.target)p.ang=NB.ang(p,p.target)}},.8)},
  /* he kicks one wheel off and stands on the other */
  wheel(h,aim,ab){const m=mouth(h,aim.ang,1),v=h.vars;v.wheelOut=NB.time+1;sfx("flare",h.x);sfx("swingHeavy",h.x,{pitch:.8});fx.ring(h.x,h.z,2,{school:"ember",dur:.3});NB.render.shake(.24);let n=0,last=0;
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang,speed:16,r:1.05*area(h),range:14,pierce:99,school:"ember",visual:"flame",ability:ab,onTick(p){evDouse(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.5,"ember");if(p.trav-last>2.3){last=p.trav;fireAt(h,p.x,p.z,1.15*area(h),2.2,8,ab)}},onHit(t,p){C.damage(h,t,n++?195:245,{school:"ember",ability:ab,knock:11,kind:"shot",from:back(p)});fx.explode(t.x,t.z,1.7,{school:"ember",dur:.4});lit(t.x,t.z,"ember",30);NB.render.shake(.34);sfx("hitHeavy",t.x,{vol:.7})},onEnd(p){fx.explode(p.x,p.z,1.6,{school:"ember",dur:.4})}});
    carry(p,evWheel(),(q,t)=>{q.position.y=1.12;q.rotation.set(0,p.ang,Math.sin(t*9)*.09);q.userData.w.rotation.x=t*15;q.scale.setScalar(1.12*Math.min(1,.4+t*5))})},
  /* the sash has a mind of its own, and it does not like crowds */
  whip(h,aim,ab){const R=6*Math.sqrt(area(h)),A=aim.ang,x0=h.x,z0=h.z;h.vars.sashOut=NB.time+.42;silkProp(.42,(u,k,v)=>{const s=cl(k*2.1,0,1),a=A+1.55-3.1*s*s*(3-2*s)+(1-u)*.9*(1-k)-u*.35*Math.sin(k*6),r=.35+u*(R-.35)*Math.sin(Math.min(1,k*3.2)*PI/2)*(k>.75?1-(k-.75)*2.4:1);v.set(h.x+Math.sin(a)*r,1.15+.32*Math.sin(u*9-k*16)*u,h.z+Math.cos(a)*r)},{w:.62});
    fx.slash(x0,z0,A,{school:"ember",len:R,arc:2.9,heavy:true,dir:-1});evDouse(q=>Math.hypot(q.x-x0,q.z-z0)<R+.6&&Math.abs(NB.wrap(Math.atan2(q.x-x0,q.z-z0)-A))<1.6,"ember");
    for(const e of C.cone("hero",x0,z0,A,3,R)){C.damage(h,e,140,{school:"ember",ability:ab,knock:15});fx.burst(e.x,1,e.z,{school:"ember",n:12,speed:7,size:.18})}sfx("rope",h.x,{pitch:1.2});sfx("gust",h.x,{vol:.8,pitch:1.2});NB.render.shake(.26);lit(x0+Math.sin(A)*3,z0+Math.cos(A)*3,"ember",20)},
  /* water from below: whoever stands there does not stand there any more */
  spoutAim(h,aim,ab,c){const at=evAim(h,aim,ab,c,11);prop(new T.Group(),{dur:c.wind,update(p){if(!at.live())return false;if((p.n=(p.n||0)+1)%4===1)fx.ring(at.x,at.z,.7+p.t*3,{school:"rime",dur:.3})}});sfx("water",at.x,{vol:.7})},
  spout(h,aim,ab,c){const at=evLand(h,aim,c,11),R=2.3*area(h);spout(at.x,at.z,1.15);evBlast(h,ab,at,R,208,{knock:2,school:"rime"},.8,e=>C.lift(e,2.1,.7));fx.explode(at.x,at.z,R,{school:"rime",dur:.5});fx.ground(at.x,at.z,R,{school:"rime",dur:2.4});sfx("splash",at.x,{vol:1.2,pitch:.8});sfx("leap",at.x,{vol:.8});lit(at.x,at.z,"rime",30);NB.render.shake(.32)},
  /* a spear as long as a mast, from above */
  mastAim(h,aim,ab,c){const at=evAim(h,aim,ab,c,12),g=evSpear();sfx("bowHeavy",h.x,{pitch:.8});prop(g,{dur:c.wind+.6,update(p){if(!at.live())return false;const k=cl(p.t/c.wind,0,1),q=k*k*k;g.position.set(at.x-(1-q)*1.6,(1-q)*8.5-.25,at.z+(1-q)*1);g.rotation.set((1-q)*.12,p.t*(k<1?9:0),(1-q)*.18);g.scale.setScalar(1.1*Math.min(1,.2+k*2.4));if(k>=1)g.scale.multiplyScalar(evOut(p,5));if(k<1&&(p.n=(p.n||0)+1)%6===1)fx.ring(at.x,at.z,2.6*(1-k*.6),{school:"ember",dur:.3})}})},
  mast(h,aim,ab,c){const at=evLand(h,aim,c,12),R=2.9*area(h);evBlast(h,ab,at,R,322,{knock:8},.7);fx.explode(at.x,at.z,R,{school:"ember",dur:.55});fx.ring(at.x,at.z,R+1,{school:"radiant",dur:.35});fx.ground(at.x,at.z,R,{school:"ember",dur:3});sfx("slam",at.x);sfx("flare",at.x,{pitch:.75});lit(at.x,at.z,"ember",36,.3,12);NB.render.shake(.52);fireAt(h,at.x,at.z,1.6*area(h),2,10,ab)},
  /* tied like a parcel */
  bind(h,aim,ab){const at=evSpot(h,aim,10),t=at.t;gainEss(h,1);h.vars.sashOut=NB.time+.8;sfx("rope",h.x);const hold=t&&!t.boss?1.2:.35;silkProp(t?hold:.3,(u,k,v)=>{const x=t?t.x:at.x,z=t?t.z:at.z,y=t?Math.max(0,t.y||0):0,r=t?t.r+.28:.4,q=cl((k*(t?hold:.3))/.12,0,1),w=u*13+k*2,k1=cl(u*1.05/q,0,1);if(u<.3){const s=u/.3;v.set(NB.lerp(h.x,x,s),1.25+Math.sin(s*PI)*.5,NB.lerp(h.z,z,s))}else{const s=(u-.3)/.7;v.set(x+Math.sin(w)*r,y+.35+s*1.15,z+Math.cos(w)*r)}if(q<1){v.x=NB.lerp(h.x,v.x,q);v.z=NB.lerp(h.z,v.z,q)}},{w:.3});
    if(!t)return;C.damage(h,t,56,{school:"ember",ability:ab,knock:0});if(t.alive){C.status(t,"root",{src:h,dur:1.2});C.interrupt(t)}fx.ring(t.x,t.z,t.r+.9,{school:"ember",dur:.3});NB.render.shake(.12)},
  /* the ring grows until it fits round all of them, then it remembers its size */
  gather(h,aim,ab){const at=evSpot(h,aim,11),R=4.8*area(h),W=.3,g=evRing(),l=C.circle("hero",at.x,at.z,R);gainEss(h,1);h.vars.ringOut=NB.time+.8;sfx("gong",at.x,{vol:.5,pitch:1.5});for(const e of l)C.pull(e,at.x+(e.x-at.x)*.16,at.z+(e.z-at.z)*.16,W);
    prop(g,{dur:W+.3,update(p){const k=cl(p.t/W,0,1);g.position.set(at.x,.7,at.z);g.rotation.set(0,p.t*14,0);const s=NB.lerp(R,1.15,k*k);g.scale.set(s,Math.min(1.4,s),s);g.scale.multiplyScalar(evOut(p,6))}});fx.ring(at.x,at.z,R,{school:"radiant",dur:.3});
    C.after(W,()=>{if(!h.alive)return;for(const e of l)if(e.alive){C.damage(h,e,108,{school:"radiant",ability:ab,kind:"spell"});fx.burst(e.x,1.1,e.z,{school:"radiant",n:9,speed:5,size:.16})}fx.explode(at.x,at.z,1.7,{school:"radiant",dur:.4});lit(at.x,at.z,"radiant",26);sfx("bell",at.x,{pitch:.9});NB.render.shake(.24)})},

  /* FUSION after the breath. Embers do not stay small if somebody blows on them */
  embers(h,aim,ab,c){const at=evSpot(h,aim,12),l=C.foesOf("hero").filter(e=>e===at.t||C.has(e,"burn")&&NB.dist(h,e)<13);flick(h,aim.ang,"ember",2.6);sfx("gust",h.x,{pitch:1.3});if(!l.length){poke(h,aim,ab,"ember",222*c.power,{w:1.6});return}l.sort((a,b)=>(b===at.t)-(a===at.t));
    l.forEach((e,i)=>C.after(.03+Math.min(i,7)*.05,()=>{if(!e.alive)return;const x=e.x,z=e.z;C.damage(h,e,(i?160:222)*c.power,{school:"ember",ability:ab,knock:5});for(const f of C.circle("hero",x,z,1.9))if(!l.includes(f))C.damage(h,f,120*c.power,{school:"ember",ability:ab,knock:5,from:{x,z}});spout(x,z,i?.55:.75,"ember");fx.explode(x,z,i?1.5:2.2,{school:"ember",dur:.45});sfx("flare",x,{vol:.8,pitch:1+i*.07});lit(x,z,"ember",28);NB.render.shake(.3)}))},
  /* breathe in: they come closer. Breathe out: they regret it */
  inhale(h,aim,ab,c){const A=aim.ang,l=C.cone("hero",h.x,h.z,A,1.7,9.5*area(h)),x=h.x+Math.sin(A)*3.2,z=h.z+Math.cos(A)*3.2;sfx("gust",h.x,{pitch:.7});C.after(.08,()=>{if(h.form!==ab)return;for(const e of l)if(NB.dist(h,e)>3.6)C.pull(e,x+(e.x-x)*.3,z+(e.z-z)*.3,.24)});fx.aura(h,{school:"ember",dur:c.wind||.45,r:1.1});for(let i=0;i<6;i++){const b=A+(i-2.5)*.26,q=9*area(h);fx.beam(h.x+Math.sin(b)*q,.6,h.z+Math.cos(b)*q,h.x+Math.sin(A),1.3,h.z+Math.cos(A),{school:"gale",w:.07,dur:.3})}},
  exhale(h,aim,ab,c){const A=aim.ang,R=9*area(h);breathFx(h,A,R,1.5,3);evDouse(q=>Math.hypot(q.x-h.x,q.z-h.z)<R&&Math.abs(NB.wrap(Math.atan2(q.x-h.x,q.z-h.z)-A))<.9,"ember");for(const e of C.cone("hero",h.x,h.z,A,1.5,R)){C.damage(h,e,372*c.power,{school:"ember",ability:ab,knock:12});fx.explode(e.x,e.z,1.6,{school:"ember",dur:.4})}sfx("fire",h.x,{vol:1.2,pitch:.7});sfx("fanBig",h.x,{pitch:.8});lit(h.x+Math.sin(A)*4,h.z+Math.cos(A)*4,"ember",36,.35,13);NB.render.shake(.55)},
  /* FUSION after the beam. A barrel of river, from about three metres up */
  shower(h,aim,ab,c){const at=evSpot(h,aim,12),R=2.4*area(h);sfx("water",at.x);for(let i=0;i<9;i++){const g=evWater(),b=i*TAU/8,r=i===8?0:R*.45;prop(g,{dur:.36,update(p){const k=cl(p.t/.13,0,1);g.position.set(at.x+Math.sin(b)*r,5.4*(1-k)+2,at.z+Math.cos(b)*r);g.rotation.set(PI/2,0,0);const q=evOut(p,5);g.scale.set(2.3*q,2.3*q,2+1.2*k)}})}
    C.after(.12,()=>{if(!h.alive)return;evBlast(h,ab,at,R,218*c.power,{knock:3,school:"rime"},.8,e=>C.status(e,"chill",{src:h,dur:3}));fx.explode(at.x,at.z,R,{school:"rime",dur:.5});fx.ground(at.x,at.z,R,{school:"rime",dur:2.6});sfx("splash",at.x,{vol:1.2});lit(at.x,at.z,"rime",28);NB.render.shake(.3)})},
  /* fire below, water above, lid on */
  kettleAim(h,aim,ab,c){const at=evAim(h,aim,ab,c,11);sfx("water",at.x,{vol:.8});sfx("ignite",at.x);prop(new T.Group(),{dur:c.wind,update(p){if(!at.live())return false;if((p.n=(p.n||0)+1)%5===1){const b=p.n*.7;fx.burst(at.x+Math.sin(b)*1.3,.5,at.z+Math.cos(b)*1.3,{school:p.n%2?"ember":"rime",n:7,speed:3,size:.22,up:6});fx.ring(at.x,at.z,3*(1-p.t/c.wind)+.6,{school:p.n%10===1?"rime":"ember",dur:.25})}}})},
  kettle(h,aim,ab,c){const at=evLand(h,aim,c,11),R=3.6*area(h);evBlast(h,ab,at,R,384*c.power,{knock:9,school:"rime"},.75);fx.explode(at.x,at.z,R,{school:"rime",dur:.55});fx.explode(at.x,at.z,R*.6,{school:"ember",dur:.5});for(let i=0;i<8;i++){const b=i*TAU/8;fx.burst(at.x+Math.sin(b)*R*.5,.8,at.z+Math.cos(b)*R*.5,{school:"gale",n:10,speed:5,size:.42,up:7})}fx.column(at.x,at.z,{school:"gale",dur:.6,r:1.5});C.gain(20);sfx("splash",at.x,{pitch:.7});sfx("fanBig",at.x,{pitch:1.3});sfx("flare",at.x,{pitch:.8});lit(at.x,at.z,"rime",36,.35,13);NB.render.shake(.55)},
  /* FUSION after the lotus. Petals are soft. These are not */
  petals(h,aim,ab,c){const at=evSpot(h,aim,12),l=C.foesOf("hero").filter(e=>NB.dist(h,e)<12&&(e===at.t||Math.hypot(e.x-at.x,e.z-at.z)<6)).sort((a,b)=>(b===at.t)-(a===at.t)).slice(0,6);sfx("lotus",h.x);sfx("leaf",h.x,{pitch:.8});fx.burst(h.x,1.3,h.z,{school:"radiant",n:14,speed:6,size:.18});flick(h,aim.ang,"radiant",2.8);if(!l.length)l.push({x:at.x,z:at.z,none:1});
    l.forEach((e,i)=>{for(let j=0;j<5;j++){const g=evLeaflet(),b=NB.rand(TAU),d=.03*j+.03*i,L=.17,x0=h.x+Math.sin(b),z0=h.z+Math.cos(b);g.rotation.order="YXZ";prop(g,{dur:d+L+.16,update(p){const k=cl((p.t-d)/L,0,1),x=e.x+Math.sin(b*3)*.3,z=e.z+Math.cos(b*3)*.3;g.visible=p.t>d;g.position.set(NB.lerp(x0,x,k),1.3+Math.sin(k*PI)*(.6+.3*j),NB.lerp(z0,z,k));g.rotation.set(1.4,Math.atan2(x-x0,z-z0)+PI,p.t*20);g.scale.setScalar(1.15*evOut(p,8))}})}
      if(!e.none)C.after(.19+.03*i,()=>{if(!e.alive)return;C.damage(h,e,(i?170:212)*c.power,{school:"radiant",ability:ab,knock:4});fx.explode(e.x,e.z,1.4,{school:"radiant",dur:.4});fx.slash(e.x,e.z,NB.rand(TAU),{school:"glass",len:1.9,arc:2.4});lit(e.x,e.z,"radiant",22);NB.render.shake(.24)})})},
  /* a flower shuts in the evening. It does not ask who is still inside */
  pressAim(h,aim,ab,c){const at=evAim(h,aim,ab,c,11),g=evLotus(),W=c.wind;sfx("lotus",at.x,{pitch:.8});prop(g,{dur:W+.55,update(p){if(!at.live())return false;const k=cl(p.t/W,0,1),s=2.7*Math.sqrt(area(h))*ease(k*2.2);g.position.set(at.x,.02,at.z);g.rotation.y=p.t*1.4;g.scale.setScalar(Math.max(.02,s)*evOut(p,4)*(p.t>W?1.12:1));g.userData.open(p.t<W?1-Math.pow(cl((k-.45)/.55,0,1),2):cl((p.t-W)*9,0,1)*1.15)}})},
  press(h,aim,ab,c){const at=evLand(h,aim,c,11),R=3.2*area(h);evBlast(h,ab,at,R,410*c.power,{knock:5,school:"radiant"},.75,e=>C.lift(e,2,.62));fx.explode(at.x,at.z,R,{school:"radiant",dur:.55});fx.ring(at.x,at.z,R+1,{school:"rime",dur:.4});spout(at.x,at.z,1);for(let i=0;i<8;i++){const b=i*TAU/8;fx.burst(at.x+Math.sin(b)*1.6,1.4,at.z+Math.cos(b)*1.6,{school:i%2?"radiant":"rime",n:8,speed:7,size:.24,up:5})}sfx("slam",at.x,{vol:.8});sfx("lotus",at.x,{vol:1.2,pitch:1.2});lit(at.x,at.z,"radiant",38,.35,13);NB.render.shake(.58)},

  /* ART. The golden brick. It is exactly what it sounds like */
  brickAim(h,aim,ab,c){const at=evAim(h,aim,ab,c,12),g=evBrick(),W=c.wind;sfx("coin",h.x,{pitch:.6});prop(g,{dur:W+.75,update(p){if(!at.live())return false;const k=cl(p.t/W,0,1),q=k*k*k*k;g.position.set(at.x,(1-q)*10.5,at.z);g.rotation.set((1-q)*2.4,.35+(1-q)*1.8,(1-q)*1.1);let s=1.15*Math.min(1,.12+k*1.5);if(p.t>W){const u=p.t-W;s*=evOut(p,5);g.scale.set(s*(1+.16*Math.exp(-u*14)),s*(1-.24*Math.exp(-u*14)),s*(1+.16*Math.exp(-u*14)))}else g.scale.setScalar(s);if(k<1&&(p.n=(p.n||0)+1)%7===1)fx.ring(at.x,at.z,3.4*(1.1-k*.5),{school:"radiant",dur:.3})}})},
  brick(h,aim,ab,c){const at=evLand(h,aim,c,12),R=3.5*area(h);evBlast(h,ab,at,R,945,{knock:9,school:"radiant"},.8,e=>C.status(e,"stun",{src:h,dur:1}));fx.explode(at.x,at.z,R,{school:"steel",dur:.6});fx.explode(at.x,at.z,R*.7,{school:"radiant",dur:.5});fx.ground(at.x,at.z,R+.6,{school:"steel",dur:4});fx.ring(at.x,at.z,R+1.6,{school:"radiant",dur:.45});sfx("bossSlam",at.x);sfx("gong",at.x,{vol:.8,pitch:.8});lit(at.x,at.z,"radiant",40,.4,14);NB.hitstop(.07);NB.render.shake(.9)},
  /* ART. The Cover of Nine Fire Dragons: a lid, and nine cooks */
  cover(h,aim,ab){const at=evSpot(h,aim,12),R=4*area(h),g=evCover(),W=.2,T1=.95,l=[];sfx("gong",at.x,{pitch:.6});prop(g,{dur:T1+.35,update(p){const k=cl(p.t/W,0,1),sh=p.t>W&&p.t<T1?Math.sin(p.t*70)*.02*(1+p.t*2):0;g.position.set(at.x+sh*2,(1-k*k)*8+(p.t>T1?(p.t-T1)*14:0),at.z);g.rotation.set(sh,p.t*1.2,sh);g.scale.setScalar(1.15*Math.min(1,.3+k)*evOut(p,4)*(1+Math.max(0,p.t-T1+.12)*.4))}});
    C.after(W,()=>{if(!h.alive)return;for(const e of C.circle("hero",at.x,at.z,R)){l.push(e);C.pull(e,at.x+(e.x-at.x)*.4,at.z+(e.z-at.z)*.4,.2);C.status(e,"stun",{src:h,dur:T1-W+.2})}fx.explode(at.x,at.z,2.4,{school:"steel",dur:.4});fx.ring(at.x,at.z,R,{school:"ember",dur:.4});sfx("slam",at.x);NB.render.shake(.4)});
    for(let i=0;i<9;i++)C.after(W+.04+i*.07,()=>{const b=i*TAU/9;fx.beam(at.x+Math.sin(b)*3.4,2.3,at.z+Math.cos(b)*3.4,at.x,.6,at.z,{school:"ember",w:.24,dur:.24});fx.burst(at.x+Math.sin(b)*2.3,1,at.z+Math.cos(b)*2.3,{school:"ember",n:6,speed:4,size:.24,up:5});sfx("fire",at.x,{vol:.5,pitch:.8+i*.07})});
    C.after(T1,()=>{if(!h.alive)return;for(const e of new Set(l.concat(C.circle("hero",at.x,at.z,R*.8))))if(e.alive){C.damage(h,e,905,{school:"ember",ability:ab,knock:12,from:at});C.lift(e,1.6,.5)}fx.explode(at.x,at.z,R,{school:"ember",dur:.7});spout(at.x,at.z,1.5,"ember");for(let i=0;i<9;i++){const b=i*TAU/9;fx.explode(at.x+Math.sin(b)*3,at.z+Math.cos(b)*3,1.1,{school:"ember",dur:.45})}lit(at.x,at.z,"ember",42,.45,15);sfx("bossSlam",at.x,{vol:.9});sfx("flare",at.x,{pitch:.65});NB.hitstop(.06);NB.render.shake(.9)})},
  /* ART. Six hands, six weapons, one foe */
  six(h,aim,ab){const at=evSpot(h,aim,11),t=at.t,A=NB.ang(h,at),l=[];h.vars.six=Math.max(h.vars.six||0,1.15);sfx("bell",h.x,{pitch:1.2});sfx("ignite",h.x);NB.render.shake(.2);const live=()=>{if(t&&t.alive){at.x=t.x;at.z=t.z}};
    const make=[()=>evTool(0),()=>evTool(1),()=>evTool(2),()=>evTool(3),evRing,evSpear],K=[2.1,2.2,2.1,2.4,.95,.62];if(t&&!t.boss)C.status(t,"stun",{src:h,dur:.85});
    make.forEach((f,i)=>{const g=f(),b=A+PI/2+(i-2.5)*1.02,d=i*.085,L=.16;g.rotation.order="YXZ";prop(g,{dur:d+.34+L+.12,update(p){live();const u=ease(p.t*5),k=cl((p.t-d-.3)/L,0,1),q=k*k,x0=at.x+Math.sin(b)*3.4,z0=at.z+Math.cos(b)*3.4;g.position.set(NB.lerp(x0,at.x,q),(1-q)*(3+.25*Math.sin(p.t*9+i))+.8*q,NB.lerp(z0,at.z,q));if(i===5)g.rotation.set((1-q)*.5,b,0);else if(i===4)g.rotation.set(.5*(1-q),p.t*18,0);else g.rotation.set(NB.lerp(-.5,-2.5,q),b+PI,p.t<d+.3?0:0);g.scale.setScalar(K[i]*Math.max(.02,u)*evOut(p,8))}});
      C.after(d+.3+L,()=>{live();fx.slash(at.x,at.z,b,{school:i%2?"rime":"ember",len:2.7,arc:1.8,heavy:true});fx.burst(at.x,1.1,at.z,{school:i%2?"rime":"ember",n:10,speed:7,size:.18});sfx("stab",at.x,{vol:.7,pitch:.9+i*.09});NB.render.shake(.16)})});
    C.after(.3+.16+5*.085+.03,()=>{if(!h.alive)return;live();const R=3.4*area(h);evBlast(h,ab,at,R,925,{knock:12,school:"radiant"},.75);fx.explode(at.x,at.z,R,{school:"radiant",dur:.6});fx.explode(at.x,at.z,R*.6,{school:"ember",dur:.5});fx.ring(at.x,at.z,R+1.4,{school:"rime",dur:.45});lit(at.x,at.z,"radiant",42,.45,14);sfx("bossSlam",at.x,{vol:.9,pitch:1.1});sfx("gong",at.x,{vol:.6,pitch:1.2});NB.hitstop(.07);NB.render.shake(.85)})}
};

NB.forms.evoker={
  moves:{
    L:{name:"Poke",desc:`A tongue of fire for ${N(24)}. It burns.`,w:1,wind:.12,lock:.42,chain:.3,move:.9,anim:"attack1",school:"ember",use:EV.jab},
    LL:{name:"Splash",desc:`The same with lotus water: ${N(24)}. It soaks.`,w:1,wind:.12,lock:.42,chain:.3,move:.9,anim:"attack2",school:"rime",use:EV.jab2},
    LLL:{name:"Poke, Splash, Poke",desc:`Three quick stabs for ${N(13)}, ${N(13)} and ${N(16)}.`,w:1,wind:.13,lock:.5,chain:.38,move:.85,anim:"flurry",school:"ember",use:EV.three},
    LLLL:{name:"Catch",desc:`The ring flies through all foes for ${N(68)} and comes back.`,w:2,wind:.2,lock:.62,chain:.46,move:.8,anim:"throw",school:"radiant",use:EV.ring},
    H:{name:"The Long Spear",desc:`One great stab of fire for ${N(126)}, through all in line.`,w:3,wind:.3,lock:.86,chain:.68,move:.5,anim:"thrust",school:"ember",use:EV.spear},
    HH:{name:"Heads, All of Them",desc:`The ring hits for ${N(130)}, then jumps to 3 more foes.`,w:3,wind:.32,lock:.92,chain:.74,move:.5,anim:"heavy2",school:"radiant",use:EV.bounce},
    HHH:{name:"One Wheel Less",desc:`He kicks a burning wheel across the hall: ${N(245)}.`,w:4,wind:.42,lock:1.2,chain:1,move:.35,anim:"stomp",school:"ember",use:EV.wheel},
    LH:{name:"The Sash Says No",desc:`The sash whips all close foes for ${N(140)} and stops shots.`,w:3,wind:.26,lock:.8,chain:.62,move:.5,anim:"whirl",school:"ember",use:EV.whip},
    LLH:{name:"Up You Go",desc:`Water bursts from the ground: ${N(208)}. Throws foes up.`,w:3,wind:.34,lock:1,chain:.82,move:.4,anim:"rise",school:"rime",start:EV.spoutAim,use:EV.spout},
    LLLH:{name:"A Spear From Above",desc:`A burning spear, long as a mast, lands for ${N(322)}.`,w:4,wind:.46,lock:1.25,chain:1.06,move:.3,anim:"heavy3",school:"ember",start:EV.mastAim,use:EV.mast},
    HL:{name:"Tied Up",desc:`${N(56)}. The sash holds the foe for 1.2 seconds. 1 Essence.`,w:2,wind:.15,lock:.5,chain:.35,move:.8,anim:"draw",school:"ember",use:EV.bind},
    HHL:{name:"It Fits Everybody",desc:`The ring pulls foes together for ${N(108)}. 1 Essence.`,w:2,wind:.16,lock:.62,chain:.46,move:.75,anim:"palm",school:"radiant",use:EV.gather}
  },
  fuse:{
    "2L":{name:"Blow on the Embers",desc:`${N(222)}. Every burning foe near you blows up too.`,w:4,wind:.18,lock:.74,chain:.56,move:.7,anim:"palm",school:"ember",use:EV.embers},
    "2H":{name:"In, and Out",desc:`He breathes in and pulls foes close, then fire for ${N(372)}.`,w:4,wind:.44,lock:1.15,chain:.96,move:.35,anim:"burstout",school:"ember",start:EV.inhale,use:EV.exhale},
    "3L":{name:"Cold Shower",desc:`Water falls on foes for ${N(218)} and slows them.`,w:4,wind:.16,lock:.76,chain:.58,move:.7,anim:"heavy1",school:"rime",use:EV.shower},
    "3H":{name:"The Kettle Boils",desc:`Fire and water meet: ${N(384)} around the foe. 20 Steam.`,w:4,wind:.44,lock:1.12,chain:.94,move:.35,anim:"burstout",school:"rime",start:EV.kettleAim,use:EV.kettle},
    "4L":{name:"Sharp Petals",desc:`Petals cut up to 6 foes for ${N(212)}.`,w:4,wind:.16,lock:.72,chain:.54,move:.8,anim:"whirl",school:"radiant",use:EV.petals},
    "4H":{name:"The Flower Shuts",desc:`A giant lotus closes on foes: ${N(410)}. Throws them up.`,w:4,wind:.46,lock:1.15,chain:.98,move:.3,anim:"rise",school:"radiant",start:EV.pressAim,use:EV.press}
  },
  arts:{
    L2LH:{name:"The Golden Brick",desc:`A brick the size of a cart falls on their heads: ${N(945)}.`,w:5,wind:.62,lock:1.3,chain:1.12,move:.2,anim:"heavy3",school:"radiant",start:EV.brickAim,use:EV.brick},
    LH3H:{name:"Lid of Nine Dragons",desc:`A bronze lid, nine fire dragons, a slow roast: ${N(905)}.`,w:5,wind:.2,lock:1.35,chain:1.2,move:.3,anim:"heavy1",school:"ember",use:EV.cover},
    LL4LH:{name:"Six Hands Full",desc:`Four more arms, six weapons, one foe: ${N(925)}.`,w:5,wind:.18,lock:1.3,chain:1.15,move:.2,anim:"burstout",school:"radiant",use:EV.six}
  }
};

/* ---- the three held skills and the flight ---- */
const tipV=new T.Vector3();
const SLOW={time:.38,max:3},QUICK={time:.012,max:3};
const held=o=>Object.defineProperty(o,"empower",{get(){if(full())return QUICK;const h=NB.hero;SLOW.time=.38/(1+(h&&h.mods&&h.mods.evFast||0));return SLOW},enumerable:true});
const gather=school=>(h,aim,ab)=>{ab.hot=full();const v=h.vars;if(v.glow){v.glow.end&&v.glow.end();v.glow=null}v.glow=fx.aura(h,{school,dur:2.4,r:.8});v.grow={school,rank:1};sfx(school==="ember"?"ignite":"lotus",h.x,{vol:.6})};
const BREATH=[[6,180,2],[8,295,4],[10.5,420,6]],BLOOM=[[2.4,185,.6,1.4],[3.2,300,.8,2.1],[4.3,420,1,2.8]];
NB.on("rank",e=>{const h=e.h;if(!h||h.cls!=="evoker")return;const r=e.rank,s=e.a.school;if(h.vars.grow)h.vars.grow.rank=r;fx.ring(h.x,h.z,.9+r*.5,{school:s,dur:.3});fx.burst(h.x,1.4,h.z,{school:s,n:5+r*4,speed:3+r,size:.14+.03*r,up:4});sfx(r===e.max?"bell":"bellSmall",h.x,{vol:.35+.12*r,pitch:.8+.25*r});if(r===e.max)NB.render.shake(.1)});
const endGrow=e=>{const h=e.ent;if(h===NB.hero&&h&&h.cls==="evoker"){h.vars.grow=null;const g=h.vars.glow;if(g){h.vars.glow=null;g.end&&g.end()}}};NB.on("castEnd",endGrow);NB.on("interrupt",endGrow);

/* the whole room, once around, on two burning wheels */
function flight(h,aim,ab){
  const m=NB.room||{w:28,d:20},W=Math.max(3,m.w/2-2),D=Math.max(3,m.d/2-2),v=h.vars,at=evSpot(h,aim,12),T0=1.55,HANG=.5,R=6.4*area(h),x0=h.x,z0=h.z,side=at.x>=x0?-1:1,X=x=>cl(x,-W,W),Z=z=>cl(z,-D,D),mx=(x0+at.x)/2,mz=(z0+at.z)/2;
  const c=new T.CatmullRomCurve3([[x0,z0],[X(mx+side*8),Z(mz+3)],[X(mx+side*6),Z(mz-7)],[X(at.x),Z(at.z)],[X(mx-side*7),Z(mz-5)],[X(mx-side*7),Z(mz+3)],[X(at.x-side*1),Z(at.z+3.4)]].map(([x,z])=>new T.Vector3(x,0,z)),false,"catmullrom",.5),q=new T.Vector3(),d=new T.Vector3(),hits=new Map();
  h.flying=true;h.inv=Math.max(h.inv,T0+HANG+.6);h.lock=T0+HANG+.35;h.moveMul=0;h.model.play("fly",{dur:T0+HANG+.1});sfx("ult",h.x);sfx("flare",h.x,{pitch:.8});fx.explode(h.x,h.z,2.4,{school:"ember",dur:.5});fx.trail(h,{school:"ember",dur:T0});NB.render.shake(.4);v.flight=true;
  const land=()=>{if(!v.flight)return;v.flight=false;h.flying=false;h.y=0;const f=C.free(h.x,h.z,h.r);h.x=f.x;h.z=f.z;C.collide(h)};let last=-1,struck=false;
  prop(new T.Group(),{dur:T0+HANG+.02,end:land,update(p){
    if(!h.alive){land();return false}h.lock=Math.max(h.lock,.2);const t=p.t;
    if(t<T0){const k=t/T0,u=k*k*(3-2*k)*.35+k*.65;c.getPointAt(Math.min(1,u),q);c.getTangentAt(Math.min(1,u),d);h.x=q.x;h.z=q.z;h.y=Math.sin(Math.min(1,k*5)*PI/2)*1.5;h.face=Math.atan2(d.x,d.z);h.mvx=h.mvz=0;
      const n=Math.floor(t/.085);if(n!==last){last=n;fireAt(h,h.x,h.z,1.35*area(h),2.6,12,ab);fx.burst(h.x,.5,h.z,{school:"ember",n:10,speed:4,size:.28,up:4});if(n%4===0)sfx("fire",h.x,{vol:.7,pitch:.9+k*.4});NB.render.shake(.1)}
      for(const e of C.circle("hero",h.x,h.z,2.1*area(h)))if(t-(hits.get(e)??-9)>.5){hits.set(e,t);C.damage(h,e,46,{school:"ember",ability:ab,kind:"second",knock:4});fx.burst(e.x,1,e.z,{school:"ember",n:8,speed:6,size:.18})}return}
    /* three heads, six arms */
    if(!v.sixOn){v.sixOn=true;v.six=1.9;if(at.t&&at.t.alive){at.x=at.t.x;at.z=at.t.z}h.face=NB.ang(h,at);sfx("gong",h.x,{pitch:.7});sfx("bell",h.x,{pitch:.8});fx.ring(h.x,h.z,3,{school:"radiant",dur:.5});lit(h.x,h.z,"radiant",30,.5,12,2.5);h.model.play("sixarms",{dur:HANG+.75,hit:HANG});fx.ring(at.x,at.z,R,{school:"ember",dur:HANG})}
    const k=cl((t-T0)/HANG,0,1);h.y=k<.8?1.5+Math.sin(k/.8*PI/2)*1.1:2.6*(1-Math.pow((k-.8)/.2,2));h.face=NB.ang(h,at);
    if(k>=1&&!struck){struck=true;v.sixOn=false;strike()}}});
  const strike=()=>{land();h.lock=.45;for(const e of C.circle("hero",at.x,at.z,R)){C.damage(h,e,ULT,{school:"radiant",ability:ab,knock:10,from:at});C.lift(e,1.8,.6)}
    evDouse(q=>Math.hypot(q.x-at.x,q.z-at.z)<R+2,"radiant");fx.explode(at.x,at.z,R*.8,{school:"radiant",dur:.7});fx.explode(at.x,at.z,R*.5,{school:"ember",dur:.7});fx.ring(at.x,at.z,R+1.5,{school:"rime",dur:.55});fx.ground(at.x,at.z,R,{school:"ember",dur:5});for(let i=0;i<6;i++){const b=i*TAU/6+.3;spout(at.x+Math.sin(b)*3,at.z+Math.cos(b)*3,.9,i%2?"rime":"ember");C.after(.03+i*.03,()=>fx.explode(at.x+Math.sin(b)*3.4,at.z+Math.cos(b)*3.4,1.5,{school:i%2?"rime":"ember",dur:.5}))}
    const g=evLotus();prop(g,{dur:.9,update(p){g.position.set(at.x,.03,at.z);g.rotation.y=p.t;g.scale.setScalar(R*.62*ease(p.t*5)*evOut(p,3));g.userData.open(1)}});lit(at.x,at.z,"radiant",48,.5,16,3);sfx("bossSlam",at.x,{vol:1.2});sfx("gong",at.x,{vol:1,pitch:.6});sfx("flare",at.x,{pitch:.6});NB.hitstop(.12);NB.render.shake(1)};
}

/* ---- the ring that never sits still: circles him, and now and then it finds a head ---- */
function ringWork(h,dt){const v=h.vars;v.ringT-=dt;if(v.ringT>0||v.flight||v.ringOut>NB.time)return;const t=NB.target&&NB.target.alive&&NB.dist(h,NB.target)<8.5?NB.target:C.nearest("hero",h.x,h.z,7.5);if(!t){v.ringT=.25;return}v.ringT=h.mods.evTwice?1:2;v.ringOut=NB.time+.75;const a=NB.ang(h,t),b=h.abs[0],ab={id:"evoker_ring",name:"The Ring",slot:0,school:"radiant"};let n=0;
  const p=C.shoot({src:h,x:h.x+Math.cos(h.face)*.7,z:h.z-Math.sin(h.face)*.7,y:1.3,ang:a,speed:19,r:.4,range:30,pierce:99,homing:12,target:t,school:"radiant",visual:"bolt",ability:ab,onHit(e,q){if(n++)return;C.damage(h,e,RINGDMG+(h.mods.evRing||0),{school:"radiant",ability:ab,kind:"second",knock:1,from:back(q)});fx.burst(e.x,1.2,e.z,{school:"radiant",n:6,speed:5,size:.12});sfx("bellSmall",e.x,{vol:.25,pitch:1.6});q.home=true},onTick(q){if(!q.home&&(!t.alive||q.trav>11))q.home=true;if(q.home){q.homing=0;q.target=null;q.ang=NB.ang(q,h);if(NB.dist(q,h)<.9)q.range=0}}});
  carry(p,evRing(),(g,s)=>{g.rotation.set(.4,s*18,0);g.scale.setScalar(.34)})}

NB.classes.evoker={id:"evoker",name:"Evoker",trade:"Third Prince of the Pagoda King",heroName:"Nezha",title:"The Lotus Prince",role:"Middle range. Holds a spell until it is big enough",difficulty:2,color:"#f0708a",hp:260,speed:6.4,
  blurb:"He gave his bones back to his father and was rebuilt from a lotus. It suits him. It has not made him any calmer.",
  resource:{name:"Steam",color:"#bfe6ee",max:STEAM,start:0,regen:0,desc:"Hit a foe with fire and water to fill it.\nFull: Q or R is fully grown at once, and free."},
  pips:{name:"Essence",max:ESS,color:"#f59ab0",glyph:"lotus",desc:"Pays for Q, E and R. Comes back by itself.",get:h=>h.vars.ess||0},
  glow:(h,slot)=>h.res>=STEAM&&(slot===2||slot===4)&&!(h.abs[slot].cdT>0),
  dash:{name:"Wind and Fire",desc:`Rolls off on his wheels. The track burns for ${N(9)}.`,dist:5.4,time:.19,cd:1.05,onDash(h,a){const x=h.x,z=h.z;sfx("dash",x,{pitch:1.15});sfx("fire",x,{vol:.6,pitch:1.3});fx.trail(h,{school:"ember",dur:.3});for(let i=0;i<3;i++)C.after(.03+i*.055,()=>{const d=.6+i*1.75;fireAt(h,x+Math.sin(a)*d,z+Math.cos(a)*d,1.05*area(h),1.7,9);fx.burst(x+Math.sin(a)*d,.35,z+Math.cos(a)*d,{school:"ember",n:6,speed:3,size:.2,up:4})})}},
  passive:{name:"Feet Off the Ground",icon:{glyph:"evwheel",school:"ember"},desc:`He hovers: he casts while he moves, almost at full speed.\nHis ring strikes a foe for ${N(RINGDMG)} every 2 seconds.`},
  init(h){const v=h.vars;v.ess=ESS;v.ringT=1;v.ringOut=v.wheelOut=v.sashOut=0;v.six=0;v.grow=null},
  update(h,dt){const v=h.vars;if(h.comboA===h.abs[0]&&h.basicT<2.6)h.comboT=Math.max(h.comboT,.25);v.ess=Math.min(ESS,(v.ess??ESS)+REFILL*(h.mods.gain||1)*dt);if(v.six>0)v.six-=dt;ringWork(h,dt);
    if(h.res>=STEAM){v.puff=(v.puff||0)-dt;if(v.puff<=0){v.puff=.22;fx.burst(h.x+NB.rand(-.3,.3),1.9,h.z+NB.rand(-.3,.3),{school:"gale",n:2,speed:1.2,size:.26,up:3.4})}}},
  abilities:[
   {id:"evoker_poke",name:"Fire and Water",icon:{glyph:"evspear",school:"ember"},school:"ember",range:8,cd:0,lock:.42,wind:.12,move:.9,anim:"attack1",combo:3,
    desc:`Light attack. Stabs for ${N(24)}, fire and water in turn.\nEvery fourth blow the ring flies for ${N(68)}.`,use(h,aim,ab){EV.jab(h,aim,ab)}},
   {id:"evoker_spear",name:"The Prince's Spear",icon:{glyph:"evwheel",school:"radiant"},school:"ember",range:9,cd:0,lock:.86,wind:.3,anim:"thrust",
    desc:`Heavy attack. A stab for ${N(126)}, the ring for ${N(130)}, a wheel for ${N(245)}.`,use(h,aim,ab){EV.spear(h,aim,ab)}},
   held({id:"evoker_breath",name:"Bad Temper",icon:{glyph:"flame",school:"ember"},school:"ember",range:8,cd:7,castMove:.85,castAnim:"cast",anim:"breath",lock:.34,move:.8,usable:(h,ab)=>canPay(h,ab,2),onStart:gather("ember"),
    desc:`Hold to grow. Breathes fire for ${N(180)}, ${N(295)} or ${N(420)}.\nEach step reaches further and burns longer. 2 Essence.`,
    use(h,aim,ab){const r=ab.rank||1,[L,dmg,ticks]=BREATH[r-1],len=L*Math.sqrt(area(h)),arc=.85+.12*r,sure=sureFor(h,ab,.4),A=aim.ang,pow=spend(h,ab,2);breathFx(h,A,len,arc,r);sfx("fire",h.x,{vol:.9+.1*r,pitch:1.15-.15*r});sfx("fanBig",h.x,{vol:.4+.2*r,pitch:1.2-.15*r});lit(h.x+Math.sin(A)*len*.5,h.z+Math.cos(A)*len*.5,"ember",16+8*r,.3,8+r*2);NB.render.shake(.12+.14*r);if(r===3)NB.hitstop(.04);
      evDouse(q=>Math.hypot(q.x-h.x,q.z-h.z)<len&&Math.abs(NB.wrap(Math.atan2(q.x-h.x,q.z-h.z)-A))<arc/2+.1,"ember");
      for(const e of C.cone("hero",h.x,h.z,A,arc,len)){C.damage(h,e,dmg*pow,{school:"ember",ability:ab,knock:3+r*2.5,forceCrit:sure});if(e.alive)C.status(e,"burn",{src:h,stacks:r,maxStacks:3,dur:2+2*r});if(r>1)fx.explode(e.x,e.z,.8+.35*r,{school:"ember",dur:.35})}
      const n=ticks;for(let i=1;i<=n;i++)C.after(i*.09,()=>{if(!h.alive)return;const q=len*Math.min(1,.35+i/n*.65),b=A+(i%2?.2:-.2)*arc;fx.burst(h.x+Math.sin(b)*q,.4,h.z+Math.cos(b)*q,{school:"ember",n:6,speed:3,size:.24,up:4})});
      if(r>1)fireAt(h,h.x+Math.sin(A)*len*.62,h.z+Math.cos(A)*len*.62,len*.27,1.2+r*.6,10,ab)}}),
   {id:"evoker_stream",name:"Lotus Water",icon:{glyph:"beam",school:"rime"},school:"rime",range:10,cd:9,channel:{dur:2.2,tick:.2,move:.9},anim:"channel",usable:(h,ab)=>canPay(h,ab,2),
    desc:`A blue stream you steer while you walk: 10 hits of ${N(27)}.\nEnds with one great splash for ${N(150)}. 2 Essence.`,
    use(h,aim,ab){spend(h,ab,2);sfx("water",h.x);sfx("wave",h.x,{vol:.7});h.vars.streamN=0},
    tick(h,aim,ab,n){const q0=h.cast,last=q0?q0.dur-q0.t<.2/(h.mods.haste||1)+.004:n===10,A=aim.ang,len=reach(h.x,h.z,A,10.5*Math.sqrt(area(h))),s=Math.sin(A),c=Math.cos(A),m=h.model.socket?h.model.socket("weapon",tipV):mouth(h,A,1.1),w=last?.62:.3+.015*n;fx.beam(m.x,m.y||1.25,m.z,h.x+s*len,.9,h.z+c*len,{school:"rime",w,dur:.24});fx.beam(m.x,m.y||1.25,m.z,h.x+s*len,.9,h.z+c*len,{school:"glass",w:w*.4,dur:.2});
      for(let i=1;i<4;i++){const q=len*(i-NB.rand(.7))/3;fx.burst(h.x+s*q,.7,h.z+c*q,{school:"rime",n:last?9:3,speed:3,size:.16,up:3})}evDouse(q=>{const dx=q.x-h.x,dz=q.z-h.z,a=dx*s+dz*c;return a>0&&a<len&&Math.abs(dx*c-dz*s)<.8},"rime");
      if(n%2===0)sfx("water",h.x,{vol:.4,pitch:1+n*.04});if(n===0||last)tongue(h,A,len,"rime",{w:last?3:1.8,dur:.3});
      const l=C.line("hero",h.x,h.z,A,len,(last?1.7:1.15)*area(h));for(const e of l){C.damage(h,e,last?150:27,{school:"rime",ability:ab,kind:last?"hit":"second",knock:last?9:.6});fx.burst(e.x,1.1,e.z,{school:"rime",n:last?14:4,speed:last?7:4,size:last?.2:.12});if(last)fx.explode(e.x,e.z,1.6,{school:"rime",dur:.4})}if(last&&l.length){NB.render.shake(.22);sfx("splash",h.x)}if(l.length)lit(l[0].x,l[0].z,"rime",last?26:12,.22,7)}},
   held({id:"evoker_bloom",name:"Mind the Flower",icon:{glyph:"lotus",school:"radiant"},school:"radiant",range:10,cd:10,castMove:.85,castAnim:"cast",anim:"bloom",lock:.3,move:.8,interrupt:true,usable:(h,ab)=>canPay(h,ab,3),onStart:gather("radiant"),
    desc:`Hold to grow. A lotus bursts under foes for ${N(185)}, ${N(300)} or ${N(420)}.\nThrows them up and interrupts them. 3 Essence.`,
    use(h,aim,ab){const r=ab.rank||1,[R0,dmg,air,high]=BLOOM[r-1],R=R0*Math.sqrt(area(h)),at=evSpot(h,aim,10),sure=sureFor(h,ab,.6),g=evLotus(),pow=spend(h,ab,3);sfx("lotus",at.x,{vol:.8+.1*r,pitch:1.25-.15*r});
      prop(g,{dur:.95,update(p){const k=cl(p.t/.13,0,1);g.position.set(at.x,.03,at.z);g.rotation.y=p.t*.8;g.scale.setScalar(R*.82*ease(p.t*8)*evOut(p,4));g.userData.open(k<1?0:ease((p.t-.13)*7))}});fx.ring(at.x,at.z,R,{school:"rime",dur:.25});
      C.after(.13,()=>{if(!h.alive)return;if(at.t&&at.t.alive&&Math.hypot(at.t.x-at.x,at.t.z-at.z)<3){at.x=at.t.x;at.z=at.t.z}const got=C.circle("hero",at.x,at.z,R);tell("bloom",got.length);for(const e of got){C.interrupt(e);C.damage(h,e,dmg*pow,{school:"radiant",ability:ab,knock:2,from:at,forceCrit:sure});if(e.alive){C.status(e,"evoker_wet",{src:h});C.lift(e,high,air)}}
        fx.explode(at.x,at.z,R*.85,{school:"radiant",dur:.5});spout(at.x,at.z,.5+.28*r);fx.ground(at.x,at.z,R,{school:"rime",dur:2.5});for(let i=0;i<3+r*2;i++){const b=i*TAU/(3+r*2);fx.burst(at.x+Math.sin(b)*R*.6,.8,at.z+Math.cos(b)*R*.6,{school:i%2?"rime":"radiant",n:6,speed:5,size:.2,up:5})}sfx("splash",at.x,{pitch:1.1-.1*r});lit(at.x,at.z,"radiant",20+8*r,.32,8+r*2);NB.render.shake(.16+.14*r);if(r===3)NB.hitstop(.04)})}}),
   {id:"evoker_flight",name:"Once Around the Room",icon:{glyph:"crown",school:"ember"},school:"ember",range:12,ult:true,anim:"fly",lock:1.9,move:0,
    desc:`Flies across the room and leaves a road of fire.\nThen three heads, six arms and one blow for ${N(ULT)}.`,use(h,aim,ab){flight(h,aim,ab)}}
  ]};
FRESH.evoker=h=>{const v=h.vars;v.flight=v.sixOn=false;v.six=0;h.flying=false;h.y=0;v.ringOut=v.wheelOut=v.sashOut=0;v.ringT=1;v.grow=null;if(!v.warm){v.warm=true;for(const f of[evFire,evWater,evRing,evWheel,evSpear,evLotus,evLeaflet,evBrick,evCover,()=>evTool(0),()=>evTool(1),()=>evTool(2),()=>evTool(3)])f()}};
/* ================= 4. ink and paper: portrait, two glyphs, blessings, weapon names, lines ================= */
{const U=NB.kit.ui,{PT,GL,P2,circ,line,face,strands,mir,rot,light,ringP}=U,H=["#5b6284","#20202e","#0a0a10"],PK=["#fff4ee","#f2a2b4","#a83a5c"],RD=["#ff9a7c","#d23428","#5e1016"],GN=["#cdeab0","#4d9468","#173f30"];
const petal=(x,y,w,l,a)=>rot(P2("M"+x+" "+y+"C"+(x-w)+" "+(y-l*.3)+" "+(x-w*.8)+" "+(y-l*.75)+" "+x+" "+(y-l)+"C"+(x+w*.8)+" "+(y-l*.75)+" "+(x+w)+" "+(y-l*.3)+" "+x+" "+y+"Z"),a,x,y);
PT.evoker={sc:"ember",c:"#f0708a",f(p,g,r){
  /* the sash stands behind him like a gate */
  p(P2("M10 128C-8 88 -2 24 34 2C54 -12 88 -10 106 8C132 34 134 86 116 128L102 128C116 90 116 44 94 22C80 8 52 8 38 18C14 38 12 88 26 128Z"),RD,{n:26,b:[-4,-10,132,128],ink:2.8});line(g,"M18 124C2 88 6 32 38 10C56 -2 84 -2 100 14",2,"#ffd9a0",.6);
  /* spear over the shoulder, and its little fire */
  line(g,"M112 128L98 40",7,"#160a0c",1);line(g,"M112 128L98 40",4,"#8a2c22",1);light(g,95,18,22,"#ff9a3c",.7);p(P2("M96 40C86 32 84 18 92 6C92 12 95 14 97 10C98 4 96 -2 92 -8C104 -2 112 12 106 26C104 34 100 38 96 40Z"),["#fff6c8","#ff9436","#b8321f"],{n:5,ink:2.6});p(P2("M95 34C91 28 91 20 95 14C100 20 101 28 95 34Z"),["#ffffff","#ffe08a","#f0a030"],{n:0,ink:0,edge:0});p(P2("M92 40L103 38L104 45L94 47Z"),"gold",{n:2,ink:2});
  /* shoulders, bare, and a collar that used to be a pond flower */
  p(P2("M4 128C8 108 28 98 46 92L82 92C100 98 118 108 122 128Z"),["#ffe6cc","#dda27a","#7c4630"],{n:14});p(P2("M34 128C36 112 48 104 64 104C80 104 92 112 94 128Z"),GN,{n:8,ink:2.6});line(g,"M48 122Q64 116 82 126",2.4,"#ffd35c",.9);
  for(const[a,l]of[[-118,46],[118,46],[-142,38],[142,38],[-96,46],[96,46]])p(petal(64+(a<0?-9:9),92,17,l,a),PK,{n:5,ink:2.6});for(const a of[-160,160,180])p(petal(64+(a===180?0:a<0?-5:5),92,14,29,a),["#ffffff","#f8c4cd","#b8506e"],{n:3,ink:2.4});
  for(const[a,l]of[[-118,40],[118,40],[-96,40],[96,40]]){const q=a/57.3,x=64+(a<0?-9:9);line(g,"M"+x+" 92L"+(x+Math.sin(q)*l)+" "+(92-Math.cos(q)*l),1.4,"#b8506e",.6)}
  /* two knots in cups of green, tied with gold */
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M34 34C22 34 14 30 10 22C22 20 34 22 42 28Z"),GN,{n:2,ink:2.2});p(m("M40 26C34 18 32 8 36 0C44 6 48 14 48 24Z"),GN,{n:2,ink:2.2});p(m("M18 4C24 -8 42 -8 46 4C50 16 42 28 31 28C19 28 12 16 18 4Z"),H,{n:9,ink:2.8});line(g,m("M22 8C28 -2 40 0 40 10C40 17 32 19 28 14"),2.2,"#8a92bc",.75);line(g,m("M28 30Q38 32 46 22"),5,"#2a1408",1);line(g,m("M28 30Q38 32 46 22"),2.8,"#ffcf5a",1)}
  face(g,r,p,{skin:"fair",head:"M40 46C39 27 50 19 64 19C78 19 89 27 88 46C89 58 85 68 78 77C72 86 67 90 64 90C61 90 56 86 50 77C43 68 39 58 40 46Z",eye:"#d8541c",brow:[5.4,-3],bc:"#1c1822",bw:5,mouth:null,lid:.12,blush:.42});
  /* the grin of somebody who has already started */
  p(P2("M54 73.4Q64 76.4 77 69.4Q74 80 65 80.6Q57 80 54 73.4Z"),["#8a2a22","#5a1614","#2c0808"],{n:0,ink:1.8,edge:0});p(P2("M57 75Q66 77 74.6 72.4L73.4 75.6Q66 79 58.4 77.4Z"),"cream",{n:0,ink:0,edge:0});line(g,"M77 69.4q3 -1.6 3.2 -4",2.2,"#4a1c1a",.85);
  /* lotus mark on the brow */
  for(const a of[-34,34,0])p(petal(64,38,3.6,a?9:11,a),["#ffb08a","#e0402c","#7c1418"],{n:0,ink:1.1,edge:0});
  /* hair: swept over, never combed */
  p(P2("M37 50C30 24 44 10 64 10C86 10 97 26 91 50C89 42 87 38 83 35C80 39 76 38 74 33C69 37 63 35 61 29C57 36 51 36 48 33C46 40 40 42 37 50Z"),H,{n:14,ink:2.8});strands(g,["M58 14C50 20 46 26 47 33","M70 13C66 20 66 26 71 33","M82 20C82 26 84 32 88 38"],2,H);p(P2("M60 12C58 4 62 0 70 0C66 4 68 8 70 12Z"),H,{n:2,ink:2.2});
  /* and the ring, where his father can see it */
  p(ringP(20,108,17,11),"gold",{rule:"evenodd",n:8,ink:2.8});line(g,"M8 100Q12 94 19 93.6",2,"#fffbe0",.9)}};
GL.evspear=(p,g,S)=>{const d=42,q=f=>rot(P2(f),d,64,64);light(g,98,28,40,S.c,.6);p(q("M59 34L69 34L68 138L60 138Z"),["#c96a50","#8a2c22","#3c0e10"],{n:12});for(const y of[70,104])p(q("M56 "+y+"L72 "+y+"L72 "+(y+7)+"L56 "+(y+7)+"Z"),"gold",{n:2,ink:2});p(q("M58 42C46 50 44 64 50 76C56 70 60 62 62 48Z"),"cin",{n:6,ink:2.6});p(q("M54 32L74 32L70 46L58 46Z"),"gold",{n:4,ink:2.4});
  p(q("M64 34C46 26 42 6 54 -14C54 -6 58 -2 62 -6C64 -16 60 -24 56 -30C76 -22 90 2 80 20C76 28 70 32 64 34Z"),["#ffffff","#f2e2c0","#8a6a40"],{n:8,ink:3});p(q("M64 28C54 20 54 8 62 -2C64 4 68 2 68 -4C76 6 74 22 64 28Z"),["#fff2a8","#ff8a30","#b8321f"],{n:2,ink:1.6})};
GL.evwheel=(p,g,S)=>{light(g,64,64,58,S.c,.6);for(let i=0;i<9;i++)p(rot(P2("M50 26C46 10 58 0 78 -4C70 4 72 12 82 18C76 26 64 30 50 26Z"),i*40,64,64),i%2?["#ffe9a0","#ff8a30","#b8321f"]:["#ffc27a","#ea5524","#7c1814"],{n:3,ink:2.4});p(ringP(64,64,40,27),"gold",{rule:"evenodd",n:16,ink:3});for(let i=0;i<3;i++)p(rot(P2("M60 36L68 36L68 92L60 92Z"),i*60,64,64),"wood",{n:4,ink:2.2});p(circ(64,64,9),"cin",{n:2,ink:2.6});p(circ(62.6,62.4,3.4),"gold",{n:0,ink:1})};
}
{const K=NB.kit.run,{O,ready,readyOn,blast,abId,foe,skillOf,LESSONS,HERO,WEAPON,FARAID,NATURAL}=K,add=(m,k,v)=>{m[k]=(m[k]||0)+v},ME="evoker",AB=NB.classes.evoker.abilities;
HERO[ME]="Nezha";WEAPON[ME]=["evspear",["Fire-Tipped Spear","Spear From the Lotus Pond"]];if(NATURAL)NATURAL[ME]=["burn"];if(FARAID&&FARAID.who)FARAID.who[ME]=1.3;
O(ME,"shortfuse","A Short Fuse","flame","ember",{a:[.24,.1]},"Held skills grow {a%} faster.",{mods(m,v){add(m,"evFast",v.a)}});
O(ME,"lidon","Keep the Lid On","pot","rime",{a:[.28,.12]},"Steam fills {a%} faster.",{mods(m,v){add(m,"evSteam",v.a)}});
O(ME,"whistling","Whistling Kettle","spiral","gale",{a:[.2,.08]},"With full Steam, the free skill deals {a%} more damage.",{mods(m,v){add(m,"evHot",v.a)}});
O(ME,"hehasthree","He Has Three of Those","coin","radiant",{a:[11,5]},"Your ring strikes twice as often and deals {a#} more damage.",{mods(m,v){add(m,"evRing",v.a);m.evTwice=1}});
O(ME,"neverinthebath","Never in the Bath","drop","rime",{a:[34,14]},"When fire and water meet on a foe, it bursts for {a#} damage.",{ev:{hiss(t,v,b){if(!ready(b,.5))return;C.after(.08,()=>{blast(b,t.x,t.z,2.2,v.a,"rime",{ring:true});fx.burst(t.x,1.2,t.z,{school:"gale",n:12,speed:5,size:.32,up:5})})}}});
O(ME,"bodyoflotus","A Body Grown Twice","lotus","verdant",{a:[4,1.6]},AB[4].name+" heals you for {a#} for each foe hit, up to 4.",{ev:{bloom(n,v){const h=NB.hero;if(n)C.heal(h,h,v.a*Math.min(4,n))}}});
O(ME,"tiedinabow","Tied in a Bow","rope","ember",{a:[24,10]},"When you are hit, the sash gives a shield of {a#}.\nOnce every 8 seconds.",{on:{damage(e,v,b){const h=NB.hero;if(e.tgt!==h||!h.alive||!ready(b,8))return;C.shield(h,v.a);sfx("rope",h.x,{pitch:1.3});fx.ring(h.x,h.z,1.5,{school:"ember",dur:.4})}}});
LESSONS.push({id:"evoker1",kind:"abl",cls:ME,name:"Mind the Splash",glyph:"wave",school:"rime",max:2,v:{a:[62,38]},desc:v=>skillOf(ME,"evoker_stream")+" also ends in a wave around the foe for "+N(v.a)+".",on:{damage(e,v,b){if(abId(e)!=="evoker_stream"||e.kind!=="hit"||!foe(e.tgt)||!ready(b,1))return;blast(b,e.tgt.x,e.tgt.z,4,v.a,"rime",{ring:true,knock:5})}}});

const{REGION,MEET,REST,SHOP,HOME,WIN,FETCHED,BANTER,WHO,EVENTS}=K;
["h:I washed a sash in water like this once. A palace fell over. I'd like to be clear that nobody told me it was somebody's roof.",
 "h:Fire on the hills, fire in the road, fire in the air. At last. Somewhere I'm not the problem.",
 "h:A big hall, a big chair, and a grown-up telling everybody to kneel. I'm going to break something.",
 "h:A prince whose father isn't his father. I'll try to be polite about fathers. I'm not good at it.",
 "h:Everything in here is tied to something else. I've brought a sash. We'll see who ties up whom.",
 "h:Three kings on one hill. Good. I've got three heads. Nobody has to wait."
].forEach((t,i)=>{if(REGION[i])REGION[i][ME]=t});
[["f:Not the boy with the sash! My cousin's palace still leans to the left!","h:I said sorry.","f:You said oops."],
 ["b:You hung a wheel on my horn, once. It was on fire.","h:Have you still got it?","b:It's a lamp now. My wife likes it."],
 ["y:So small, and so angry. Kneel, child. It is restful.","h:I'm older than your carpets. And I haven't got the knees for it. They're vegetables."],
 ["k:Whose boy is this? Where is his father?","h:In heaven, holding a pagoda. He says you're sitting in somebody's chair.","k:Nobody asked the pagoda."],
 ["c:Grown from a lotus! Oh, may I take a cutting? A very small one?","h:No.","c:Just a leaf."],
 ["a:One little boy, and there are three of us.","h:Hold on.","o:Oh, dear. That is a lot of arms."]
].forEach((l,i)=>{if(MEET[i])MEET[i][ME]=l});
REST[ME]=["h:I gave him the bones back, all of them. He keeps them in a box. He thinks I don't know that he says good night to it.","h:My teacher built me out of what was in the pond. He said I'd be calmer. I think he'd only met very calm flowers."];
SHOP[ME]=["w:Would you mind coming down off those, dear? You're singeing the rugs.","h:I'm not touching anything!","w:No. That's how it starts."];
HOME[ME]=["e:Your father was here while you were dead. He left you a scarf.","h:I've got a scarf.","e:Yes. He's seen it. He says that it's very red."];
if(FETCHED)FETCHED[ME]=["y:What do I even say to him?","h:I gave mine my bones back, and then we didn't speak for years. Try good evening. It's shorter."];
WIN[ME]=["o:Three heads. Did they all agree to this?","h:We had a vote. It was close. Now, where's this gate? I've come all this way, and I still haven't touched the ground."];
if(WHO&&!WHO.N)WHO.N=[HERO[ME],ME];
BANTER.push(["N:Is there any soup without lotus root in it?","e:Oh, my dear. I never thought.","N:It's all right. It's nobody I knew."],
 ["N:Those are my rings, in that chest. My father gives them to people!","e:He says you've grown out of them.","N:I don't grow. That's the whole point of me."],
 ["B:Six arms, and you only took one bowl?","N:I'm only hungry once.","B:What a waste of arms."],
 ["F:My boy talked about you all the time. He wanted the wheels.","N:He had better fire than I did. Don't tell him I said so.","F:I shall write to him tonight."],
 ["T:Do you write to your father, Nezha?","N:He writes to me. He asks if I'm wearing the scarf.","T:And are you?","N:Only when it's cold."]);
const say={bigvase:"h:They put me in a pot once, too. It was a pond. I came out better.",hotspring:"h:I don't do baths any more. Ask the Dragon King why.",childintree:"h:A small child, alone, up a tree, being trouble. No. I'm not falling for me.",well:"h:I could fly down and look. Hold my wheels. No, wait.",crossing:"h:I'll go round by air. Shout if you fall in.",pillars:"h:I know what it's like to be somebody's good behaviour.",princehunt:"h:Go home and talk to him. If it's the wrong father, bite him."};
for(const e of EVENTS||[])if(say[e.id])(e.own||(e.own={}))[ME]=say[e.id];
}
})();
