/* The Eighty-First Trial: foes of the Silken Web Cave. Seven sisters keep a hot spring, their foster sons keep the guests, and next door
   the Hundred-Eyed Lord serves tea. Silk, needles, a porter with a hard back, and a hundred reasons to stand behind something */
"use strict";
(function(){
const K=NB.kit.foes,C=NB.combat,T=THREE;
const{MD,TYPES,CC,PI,TAU,sin,cos,abs,hyp,clamp,damp,lerp,rand,irand,chance,pick,box,cyl,con,sph,ico,tor,lat,seg,path,around,px,pz,grp,mir,pet,strip,fan,inside,walk,swing,robeArm,
  act,cancel,tele,boom,swipe,sfx,callout,glide,inRoom,wall,sees,go,face,aimAt,ahead,shot,lob,drop,pool,count,summon,cast,chips,rush,swing1,shoo,spear,sight,net,rain,orbs,lane,ringHit,reach,cut,smash,underfoot,prop,scrap,stagger,isFar,nearHero,seen}=K;
const P=(e,a,o)=>e.model.play(a,typeof o==="number"?{dur:o}:o),HERO=()=>NB.hero;

/* ================= bodies ================= */
const S={silk:"#f4f0e4",silkD:"#cbc3b2",rose:"#d8698a",roseD:"#8f3558",roseL:"#f6bccb",vio:"#8b79b8",vioD:"#4d3c78",vioL:"#d8cdf0",amb:"#f0a93a",ambD:"#a8641c",chit:"#3b2c49",chitL:"#6f578a",chitD:"#1d1527",acid:"#bfe04e",acidD:"#6f8f24",cen:"#a83420",cenD:"#5f1a16",cenL:"#ee7a30",
  yel:"#ecbd42",yelD:"#a9781f",ink:"#17131c",jade:"#58a98c",jadeD:"#215548",jadeL:"#a6dcc0",skin:"#f8e0cc",sal:"#e6d59a",salD:"#b69a58",wood:"#8a5a3a",woodD:"#50321f",red:"#cf3b2c",paper:"#f6ecd2",wing:"#d9efe8",gold:"#e2ab44",eye:"#ffd640",water:"#9fd8d6"};

/* a foster son: a hornet in a bib. Nine of him are a nuisance, and there are always nine */
MD.hornet={h:1.7,step:.2,rim:"#fff0b0",chip:"petal",bones:()=>({
  body:{at:[0,1.02,0],parts:[[sph(.25,9,7),S.amb,{s:[1,1.08,.95],grad:.3}],...around(10,(a,i)=>[px(pet(.22,.13,.07),-.45),i%2?S.paper:S.silkD,{p:[sin(a)*.15,.15,cos(a)*.15],r:[0,a,0]}]),[px(pet(.46,.4,.06),PI-.16),S.red,{p:[0,.17,.24]}],[tor(.08,.022,4,9),S.gold,{p:[0,-.08,.31]}],
    ...[-1,1].flatMap(q=>[...path([[q*.14,-.14,.08],[q*.26,-.3,.16],[q*.2,-.5,.1]],.04,.025,S.chitD),...path([[q*.12,-.18,-.04],[q*.22,-.4,-.02],[q*.16,-.6,-.1]],.04,.025,S.chitD)])]},
  abd:{in:"body",at:[0,-.12,-.14],parts:[...[[0,-.06,-.1,.24],[0,-.15,-.27,.27],[0,-.27,-.42,.25],[0,-.4,-.53,.19],[0,-.51,-.6,.12]].map(([x,y,z,r],i)=>[sph(r,9,7),i%2?S.chitD:S.amb,{p:[x,y,z],s:[1,.9,.9]}]),seg([0,-.56,-.62],[0,-.98,-.74],.06,.006,S.ink,{},5)]},
  head:{in:"body",at:[0,.42,.08],parts:[[sph(.33,11,8),S.amb,{s:[1.08,.92,.95],grad:.25}],...[-1,1].flatMap(q=>[[sph(.17,9,7),S.chitD,{p:[q*.21,.04,.19],s:[.85,1.15,.8]}],[sph(.05,6,5),S.paper,{p:[q*.18,.12,.33]}],...path([[q*.1,.26,.12],[q*.2,.5,.26],[q*.36,.52,.42]],.024,.018,S.chitD),[sph(.05,6,5),S.red,{p:[q*.36,.52,.42]}],[pz(pet(.2,.13,.08),q*-2.0),S.red,{p:[q*.1,.33,-.1]}]]),[box(.1,.03,.03),S.chitD,{p:[0,-.16,.3]}],[sph(.07,6,5),S.red,{p:[0,.33,-.1]}]]},
  wL:{in:"body",at:[-.1,.18,-.16],parts:[[px(pz(pet(.9,.3,.02),1.25),-.3),S.wing,{grad:.1,glow:.15}],[px(pz(pet(.62,.24,.02),1.75),-.45),S.wing,{grad:.1,glow:.15}]]},wR:{in:"body",at:[.1,.18,-.16],parts:[[px(pz(pet(.9,.3,.02),-1.25),-.3),S.wing,{grad:.1,glow:.15}],[px(pz(pet(.62,.24,.02),-1.75),-.45),S.wing,{grad:.1,glow:.15}]]},
  armL:{in:"body",at:[-.22,.06,.08],parts:[seg([0,0,0],[-.06,-.2,.14],.045,.035,S.chitD),[sph(.06,6,5),S.paper,{p:[-.06,-.22,.16]}]]},armR:{in:"body",at:[.22,.06,.08],parts:[seg([0,0,0],[.06,-.2,.14],.045,.035,S.chitD),[sph(.06,6,5),S.paper,{p:[.06,-.22,.16]}]]}}),
 sock:{weapon:["abd",[0,-.9,-.72]],head:["head",[0,.05,.2]]},
 pose(B,s,e){const f=e.dizzy?30:64,h=e.dizzy?-.42:.16+sin(s.t*3.1)*.12;B.wL.spin=B.wR.spin=1;B.wL.rz=sin(s.t*f)*.5;B.wR.rz=-sin(s.t*f)*.5;B.rig.py+=h;B.body.rx=.12+.42*s.mv;B.body.rz=sin(s.t*2.2)*.08;B.abd.rx=.1+sin(s.t*4)*.08-.2*s.mv;B.head.rx=-.1-.3*s.mv;B.head.ry=sin(s.t*1.7)*.2;B.armL.rx=-.3+sin(s.t*5)*.1;B.armR.rx=-.3-sin(s.t*5)*.1;
   if(s.a==="wind"){B.rig.py+=.32*s.k;B.rig.pz=-.3*s.k;B.body.rx=-.95;B.head.rx=.75;B.abd.rx=-.5+sin(s.t*50)*.07;B.armL.rx=B.armR.rx=-1.7}
   if(s.a==="strike"){s.q=34;B.rig.py-=.12;B.body.rx=-1.25;B.abd.rx=-.8;B.head.rx=.95;B.armL.rx=B.armR.rx=-2.6}
   /* stuck in the floor by his own sting */
   if(s.a==="stuck"){const j=sin(s.t*34)*.1;B.rig.py=-.26;B.body.rx=.35+j*.5;B.body.rz=j;B.abd.rx=.75;B.head.rx=-.35;B.head.rz=j*2;B.armL.rx=B.armR.rx=-2.5+j*4;B.armL.rz=-.6;B.armR.rz=.6}
   if(s.a==="wind2"||s.a==="cast"){B.rig.py+=.25;B.body.rx=-.2;B.armL.rx=B.armR.rx=-2.7;B.head.rx=-.35;B.abd.rx=.3+sin(s.t*30)*.12}
   if(s.a==="strike2"){s.q=28;B.body.rx=.5;B.armL.rx=B.armR.rx=-.6;B.abd.rx=.6}}};

/* the silk spinner: eight legs, one spool, forty years of piecework */
const sleg=(q,z,o,c1,c2)=>[...path([[q*.22,.0,z*.5],[q*.62,.5,z*.9],[q*o,.16,z*1.25],[q*(o+.14),-.62,z*1.5]],.075,.025,c1,{},6),[sph(.075,6,5),c2,{p:[q*.62,.5,z*.9]}]];
MD.spinner={h:2.0,step:2.2,rim:"#f0e6ff",chip:"shell",bones:()=>({
  lA:{at:[0,.64,-.1],parts:[...sleg(-1,.52,1.0,S.chitL,S.acid),...sleg(1,.02,1.12,S.chitL,S.acid),...sleg(-1,-.6,1.0,S.chitL,S.acid)]},lB:{at:[0,.64,-.1],parts:[...sleg(1,.52,1.0,S.chitL,S.acid),...sleg(-1,.02,1.12,S.chitL,S.acid),...sleg(1,-.6,1.0,S.chitL,S.acid)]},
  body:{at:[0,.68,0],parts:[[sph(.5,11,8),S.chit,{p:[0,.04,-.42],s:[1,.86,1.05],grad:.4}],[sph(.3,9,7),S.chitL,{p:[0,.04,.1]}],...[-1,1].map(q=>[pet(.3,.16,.05),S.acid,{p:[q*.14,.36,-.62],r:[-1.1,0,q*.4]}])]},
  spool:{in:"body",at:[0,.62,-.46],parts:[seg([-.66,0,0],[.66,0,0],.07,.07,S.wood),...[-1,1].map(q=>[pz(cyl(.4,.4,.08,14),PI/2),S.wood,{p:[q*.52,0,0]}]),...[-1,1].map(q=>[pz(tor(.39,.035,5,16),0),S.gold,{p:[q*.57,0,0],r:[0,PI/2,0]}]),[pz(cyl(.33,.33,.94,14),PI/2),S.silk,{grad:.1}],...[-.36,-.18,0,.18,.36].map(x=>[tor(.33,.03,4,14),S.silkD,{p:[x,0,0],r:[0,PI/2,.0]}])]},
  torso:{in:"body",at:[0,.16,.2],parts:[[lat([[.3,-.1],[.31,.0],[.24,.34],[.27,.56],[.12,.74]],11),S.vioD,{grad:.4}],[tor(.27,.05,5,12),S.acid,{p:[0,.14,0],r:[PI/2,0,0]}],[px(box(.24,.42,.04),-.1),S.paper,{p:[0,-.06,.27]}]]},
  head:{in:"torso",at:[0,.88,.08],parts:[[sph(.24,10,8),S.skin,{s:[1,.98,.95]}],[sph(.27,10,8),S.vio,{p:[0,.06,-.06],s:[1.05,1,1]}],[tor(.25,.045,5,14),S.acid,{p:[0,.06,.06],r:[.2,0,0]}],...[-1,1].flatMap(q=>[[sph(.05,7,5),S.ink,{p:[q*.09,.0,.21]}],[sph(.03,6,5),S.ink,{p:[q*.17,.07,.17]}],[pz(pet(.24,.12,.05),q*2.2),S.vio,{p:[q*.04,-.14,-.22]}],[con(.025,.1,4),S.paper,{p:[q*.05,-.17,.2],r:[PI,0,0]}]]),[sph(.04,6,5),S.rose,{p:[0,-.06,.235]}]]},
  armL:{in:"torso",at:[-.26,.52,.04],parts:[seg([0,.03,0],[-.03,-.42,.12],.09,.12,S.vioD),[sph(.075,6,5),S.skin,{p:[-.03,-.47,.14]}]]},armR:{in:"torso",at:[.26,.52,.04],parts:[seg([0,.03,0],[.03,-.42,.12],.09,.12,S.vioD),[sph(.075,6,5),S.skin,{p:[.03,-.47,.14]}]]},
  staff:{in:"armR",at:[.03,-.47,.16],parts:[seg([0,-.4,0],[0,1.05,0],.032,.032,S.wood),[sph(.24,9,7),S.silk,{p:[0,1.12,0],s:[.85,1.25,.85],glow:.12}],[con(.1,.3,6),S.silk,{p:[0,1.5,0]}],[tor(.17,.03,4,12),S.rose,{p:[0,.9,0],r:[PI/2,0,0]}]]}}),
 sock:{weapon:["staff",[0,1.2,0]],head:["head",[0,.05,.2]]},
 pose(B,s,e){const w=sin(s.w),m=s.mv;B.lA.ry=w*.24*m;B.lA.py=Math.max(0,cos(s.w))*.12*m;B.lB.ry=-w*.24*m;B.lB.py=Math.max(0,-cos(s.w))*.12*m;B.body.py=sin(s.t*1.8)*.03+abs(w)*.03*m;B.body.rx=.02;B.spool.rx=s.w*.5;B.torso.rx=.16+.1*m;B.head.rx=-.05+sin(s.t*1.5)*.05;B.head.ry=sin(s.t*.9)*.2;B.armL.rx=-1.0+sin(s.t*4)*.12;B.armL.rz=.2;B.armR.rx=-.9;B.armR.rz=.12;B.staff.rx=.7;B.staff.rz=-.2;
   if(s.a==="wind"){B.torso.ry=-.6;B.armR.rx=-2.4;B.armR.rz=.5;B.staff.rx=1.9;B.armL.rx=-1.6;B.armL.rz=0;B.head.ry=.5;B.spool.rx=s.t*-6}
   if(s.a==="strike"){s.q=30;B.torso.rx=.45;B.torso.ry=.4;B.armR.rx=-1.4;B.armR.rz=-.2;B.staff.rx=2.7;B.staff.rz=0;B.spool.rx=s.t*24}
   if(s.a==="wind2"){B.body.py=-.18;B.lA.py=B.lB.py=.0;B.torso.rx=.35;B.armL.rx=B.armR.rx=-1.5;B.armL.rz=-.8;B.armR.rz=.8;B.staff.rx=1.2;B.spool.rx=s.t*-10}
   if(s.a==="strike2"){s.q=26;B.rig.py+=sin(Math.min(1,s.k)*PI)*1.5;B.torso.rx=-.2;B.armL.rx=B.armR.rx=-2.8;B.lA.ry=.3;B.lB.ry=-.3;B.spool.rx=s.t*30}
   if(s.a==="cast"||s.a==="reel"){B.torso.rx=-.12;B.armL.rx=-1.5+sin(s.t*12)*.5;B.armR.rx=-1.5-sin(s.t*12)*.5;B.armL.rz=.1;B.staff.rx=1.5;B.spool.rx=s.t*14;B.head.rx=.1}}};

/* the bath porter: a beetle, two buckets of hot water, and a back that has never been opened by a guest */
const half=(r,q,o={})=>new T.SphereGeometry(r,12,9,q<0?-PI/2:PI/2,PI,0,PI*(o.t||.56));
const shell=q=>[[half(1.0,q),S.jadeD,{s:[.98,.92,1.18],grad:.25}],[inside(half(.95,q)),S.chitD,{s:[.98,.92,1.18],grad:0}],[tor(.24,.045,5,14,PI*1.55),S.gold,{p:[q*.62,.62,.22],r:[-.6,q*.75,q>0?.4:2]}],[tor(.12,.04,5,10,PI*1.5),S.gold,{p:[q*.63,.62,.24],r:[-.6,q*.75,q>0?2:.4]}],...[0,1,2].map(i=>[sph(.05,6,5),S.gold,{p:[q*(.3+.24*i),.88-.17*i*(1+i*.3),-.42-.1*i]}])];
const bucket=()=>[seg([0,0,0],[-.17,-.42,0],.018,.018,S.paper),seg([0,0,0],[.17,-.42,0],.018,.018,S.paper),[cyl(.26,.2,.4,11),S.wood,{p:[0,-.6,0],grad:.25}],[tor(.255,.025,4,14),S.gold,{p:[0,-.46,0],r:[PI/2,0,0]}],[tor(.22,.025,4,14),S.gold,{p:[0,-.74,0],r:[PI/2,0,0]}],[cyl(.225,.225,.03,12),S.water,{p:[0,-.42,0],glow:.35}],...[0,1,2].map(i=>[sph(.09-.02*i,6,5),S.silk,{p:[.07*(i%2?1:-1),-.32+.11*i,.02],glow:.1}])];
MD.porter={h:2.35,step:1.7,rim:"#d8ffe8",chip:"shell",die:"flat",bones:()=>({
  lA:{at:[0,.62,0],parts:[-1,1].flatMap(q=>[...path([[q*.45,.1,q*.32],[q*.95,.06,q*.44],[q*1.0,-.56,q*.5]],.13,.07,S.chit)])},lB:{at:[0,.62,0],parts:[-1,1].flatMap(q=>[...path([[q*.45,.1,q*-.42],[q*.95,.06,q*-.54],[q*1.02,-.56,q*-.62]],.13,.07,S.chit)])},
  body:{at:[0,.66,0],parts:[[sph(.84,12,8),S.chit,{p:[0,.0,-.05],s:[1,.55,1.2],grad:.35}],...[-.5,-.2,.1,.4].map(z=>[tor(.62,.05,4,14,PI),S.chitL,{p:[0,-.1,z],r:[0,0,PI]}]),[px(box(.5,.62,.05),-.1),S.red,{p:[0,.0,.98]}],[box(.52,.07,.06),S.gold,{p:[0,.3,.99],r:[-.1,0,0]}]]},
  soft:{in:"body",at:[0,.12,-.1],parts:[[sph(.7,11,8),S.roseL,{s:[1.0,.75,1.3],grad:.3}],...[-.4,-.05,.3].map(z=>[tor(.58,.05,4,16,PI),S.rose,{p:[0,.0,z-.05]}])]},
  shL:{in:"body",at:[0,.02,-.12],parts:shell(-1)},shR:{in:"body",at:[0,.02,-.12],parts:shell(1)},
  wL:{in:"body",at:[-.2,.55,-.2],parts:[[px(pz(pet(1.9,.66,.02),1.2),-.35),S.wing,{glow:.2,grad:.1}]]},wR:{in:"body",at:[.2,.55,-.2],parts:[[px(pz(pet(1.9,.66,.02),-1.2),-.35),S.wing,{glow:.2,grad:.1}]]},
  head:{in:"body",at:[0,.24,.98],parts:[[sph(.44,10,8),S.chit,{s:[1.15,.8,.9],grad:.2}],...path([[0,.14,.3],[0,.44,.74],[0,.98,.96]],.15,.1,S.chitL,{},8),seg([0,.94,.94],[-.34,1.34,1.06],.1,.03,S.chitL),seg([0,.94,.94],[.34,1.34,1.06],.1,.03,S.chitL),...[-1,1].flatMap(q=>[[sph(.12,8,6),S.amb,{p:[q*.32,.1,.28],glow:.35}],[sph(.05,6,5),S.ink,{p:[q*.34,.1,.38]}],[box(.24,.07,.1),S.chitD,{p:[q*.3,.22,.28],r:[0,0,q*.3]}],...path([[q*.12,-.16,.34],[q*.2,-.26,.5],[q*.08,-.3,.56]],.05,.03,S.paper)]),[cyl(.2,.26,.14,10),S.red,{p:[0,.36,.0]}],[sph(.07,6,5),S.gold,{p:[0,.46,0]}]]},
  yoke:{in:"body",at:[0,.98,.52],parts:[...path([[-1.5,.0,0],[-.8,.13,0],[0,.18,0],[.8,.13,0],[1.5,.0,0]],.055,.055,S.woodD),...[-1,1].map(q=>[sph(.08,6,5),S.gold,{p:[q*1.5,.02,0]}])]},
  bL:{in:"yoke",at:[-1.42,.0,0],parts:bucket()},bR:{in:"yoke",at:[1.42,.0,0],parts:bucket()}}),
 sock:{weapon:["head",[0,1.2,1.0]],head:["head",[0,.1,.4]]},
 pose(B,s,e){const m=s.mv,w=sin(s.w),op=e.open?1:0;B.lA.ry=w*.24*m;B.lB.ry=-w*.24*m;B.lA.py=Math.max(0,cos(s.w))*.1*m;B.lB.py=Math.max(0,-cos(s.w))*.1*m;B.body.py=abs(w)*.06*m+sin(s.t*1.5)*.02;B.body.rz=w*.05*m;B.head.rx=.03+sin(s.t*1.4)*.05;B.head.ry=sin(s.t*.9)*.14;B.bL.rx=B.bR.rx=-.3*m+sin(s.t*2.3)*.07;B.bL.rz=w*.2*m;B.bR.rz=w*.2*m;B.yoke.rz=w*.06*m;B.wL.s=B.wR.s=.01;B.soft.s=op?1:.9;
   if(op){B.shL.rz=.95;B.shL.px=-.2;B.shR.rz=-.95;B.shR.px=.2;B.shL.py=B.shR.py=.1}
   if(s.a==="wind"){B.body.rx=.24;B.body.py=-.12;B.head.rx=.75;B.rig.pz=-.2;B.bL.rx=B.bR.rx=.4}
   if(s.a==="strike"){s.q=34;B.body.rx=-.34;B.body.py=.1;B.head.rx=-.95;B.rig.pz=.35*swing(s.k);B.bL.rx=B.bR.rx=-.9;B.yoke.rx=-.2}
   if(s.a==="lean"){B.body.rx=.16;B.body.py=-.16;B.head.rx=.55;B.rig.pz=-.34+sin(s.t*36)*.03;B.lA.ry=sin(s.t*22)*.3;B.lB.ry=-sin(s.t*22)*.3;B.bL.rx=B.bR.rx=.5}
   if(s.a==="rush"){s.q=26;B.body.rx=.12;B.head.rx=.5;B.lA.ry=sin(s.t*34)*.35;B.lB.ry=-sin(s.t*34)*.35;B.bL.rx=B.bR.rx=1.15;B.body.py=abs(sin(s.t*20))*.1}
   if(s.a==="buzz"||s.a==="wind2"){const b=s.a==="buzz";B.wL.s=B.wR.s=1;B.wL.spin=B.wR.spin=1;B.wL.rz=sin(s.t*(b?64:40))*.4;B.wR.rz=-sin(s.t*(b?64:40))*.4;B.body.rx=-.12;B.rig.py+=b?.34:.12;B.shL.rz=1.05;B.shL.px=-.24;B.shR.rz=-1.05;B.shR.px=.24;B.bL.rx=B.bR.rx=.7;B.bL.rz=-.4;B.bR.rz=.4}
   /* on his back, legs in the air, water everywhere */
   if(s.a==="tipped"){const j=sin(s.t*13)*.3;s.q=16;B.rig.rx=2.5;B.rig.py=1.15;B.rig.pz=.5;B.lA.ry=j;B.lB.ry=-j;B.lA.rz=j*.5;B.lB.rz=-j*.5;B.head.rx=-.4;B.head.ry=j;B.bL.rx=B.bR.rx=-2.4;B.bL.rz=-1;B.bR.rz=1;B.body.rz=j*.3;B.soft.s=1.15}}};

/* a spider sister: a robe for company, six more legs for work, and a needle longer than her patience */
const sister=(c,cD,cL,sash,bun)=>()=>({
  body:{at:[0,.0,0],parts:[[lat([[.52,.12],[.6,.2],[.46,.52],[.25,.96],[.17,1.16]],14),c,{grad:.45}],...around(12,(a,i)=>[px(pet(.62,.32,.06),PI-.42),i%2?cL:c,{p:[sin(a)*.24,.86,cos(a)*.24],r:[0,a,0],grad:.4}]),...around(14,(a,i)=>[px(pet(.3,.3,.05),PI-.6),S.silk,{p:[sin(a)*.48,.36,cos(a)*.48],r:[0,a,0],grad:.2}]),[tor(.2,.06,5,14),sash,{p:[0,1.12,0],r:[PI/2,0,0]}],[strip([[.08,1.12,.2],[.2,.8,.42],[.12,.4,.5],[.26,.12,.62]],.14,.08,[1,0,0],12),sash]]},
  torso:{in:"body",at:[0,1.14,0],parts:[[lat([[.18,0],[.25,.24],[.27,.4],[.1,.54]],11),cD,{grad:.2}],[px(pet(.36,.16,.05),-.1),S.silk,{p:[-.07,.1,.2],r:[0,0,-.35]}],[px(pet(.36,.16,.05),-.1),S.silk,{p:[.07,.1,.2],r:[0,0,.35]}],[seg([0,.48,0],[0,.6,.01],.07,.065,S.skin)][0]]},
  head:{in:"torso",at:[0,.76,.02],parts:[[sph(.215,11,9),S.skin,{s:[.92,1.08,.95]}],[sph(.24,11,8),S.ink,{p:[0,.05,-.06],s:[1,1.02,.95]}],...(bun?[-1,1].flatMap(q=>[[sph(.15,8,6),S.ink,{p:[q*.2,.24,-.05]}],[tor(.1,.03,4,10),sash,{p:[q*.17,.17,-.04],r:[0,0,q*.8]}],seg([q*.2,.24,-.05],[q*.44,.44,-.08],.018,.012,S.gold),[sph(.05,6,5),sash,{p:[q*.44,.44,-.08],glow:.3}]]):[[sph(.17,8,6),S.ink,{p:[0,.32,-.06],s:[1,1.3,1]}],[tor(.12,.035,4,12),sash,{p:[0,.22,-.05],r:[PI/2,0,0]}],seg([-.34,.36,-.06],[.34,.3,-.06],.018,.018,S.gold),[sph(.05,6,5),sash,{p:[-.34,.36,-.06],glow:.3}]]),
    ...[-1,1].flatMap(q=>[[strip([[q*.17,.12,.1],[q*.22,-.1,.12],[q*.17,-.36,.1]],.07,.03,[0,0,1],8),S.ink],[box(.085,.022,.02),S.ink,{p:[q*.08,.02,.2],r:[0,0,q*.22]}],[sph(.018,5,4),S.red,{p:[q*.045,.11,.205],glow:1}],[sph(.014,5,4),S.red,{p:[q*.09,.125,.195],glow:1}]]),[box(.05,.025,.02),S.red,{p:[0,-.1,.2]}]]},
  spL:{in:"torso",at:[-.08,.3,-.18],parts:[[1.0,.62,.5],[1.2,.2,.1],[.95,-.2,-.25]].flatMap(([x,y,z])=>[...path([[0,0,0],[-x*.55,y+.42,-.18],[-x,y+.18,z*.6],[-x*1.12,y-.52,z+.3]],.06,.014,S.chit),[sph(.055,6,5),sash,{p:[-x*.55,y+.42,-.18]}]])},
  spR:{in:"torso",at:[.08,.3,-.18],parts:[[1.0,.62,.5],[1.2,.2,.1],[.95,-.2,-.25]].flatMap(([x,y,z])=>[...path([[0,0,0],[x*.55,y+.42,-.18],[x,y+.18,z*.6],[x*1.12,y-.52,z+.3]],.06,.014,S.chit),[sph(.055,6,5),sash,{p:[x*.55,y+.42,-.18]}]])},
  armL:{in:"torso",at:[-.23,.36,.02],parts:robeArm(c,cD,S.skin,.78)},armR:{in:"torso",at:[.23,.36,.02],parts:robeArm(c,cD,S.skin,.78)},
  nee:{in:"armR",at:[0,-.52,.08],parts:[seg([0,-.5,0],[0,1.35,0],.035,.006,"#e8eef0",{},6),[tor(.09,.022,5,12),"#e8eef0",{p:[0,-.58,0],s:[.6,1.2,1]}],[strip([[0,-.62,0],[.2,-.9,-.2],[-.1,-1.1,-.5],[.1,-.95,-.85]],.05,.02,[1,0,0],14),S.red,{glow:.3}]]}});
const sisPose=(B,s)=>{B.body.py=.12+sin(s.t*1.9)*.06;B.body.rx=.02+.2*s.mv;B.body.rz=sin(s.t*1.2)*.04;B.torso.rx=.02;B.head.rx=.02+sin(s.t*1.3)*.04;B.head.ry=sin(s.t*.8)*.2;B.spL.rz=sin(s.t*1.7)*.07;B.spR.rz=-sin(s.t*1.7+.4)*.07;B.spL.ry=.12*sin(s.t*2.3);B.spR.ry=-.12*sin(s.t*2.1);B.armL.rx=-.7;B.armL.rz=.2;B.armR.rx=-.9;B.armR.rz=.1;B.nee.rx=.9;B.nee.rz=-.3;
   if(s.a==="wind"){B.torso.ry=-.7;B.armR.rx=-2.2;B.armR.rz=.7;B.nee.rx=2.4;B.nee.rz=0;B.armL.rx=-1.5;B.armL.rz=.1;B.head.ry=.6;B.spL.rz=.35;B.spR.rz=-.35}
   if(s.a==="strike"){s.q=30;B.torso.ry=.5;B.body.rx=.3;B.armR.rx=-1.45;B.armR.rz=-.1;B.nee.rx=2.9;B.nee.rz=0;B.armL.rx=.2;B.spL.rz=-.25;B.spR.rz=.25}
   if(s.a==="wind2"){B.body.rx=.2;B.body.py=-.02;B.armL.rx=B.armR.rx=-1.3;B.armL.rz=-.9;B.armR.rz=.9;B.spL.rz=.5;B.spR.rz=-.5;B.nee.rx=1.4}
   if(s.a==="strike2"){s.q=26;B.rig.py+=sin(Math.min(1,s.k)*PI)*.7;B.body.rx=-.3;B.armL.rx=B.armR.rx=-2.4;B.spL.rz=-.4;B.spR.rz=.4}
   if(s.a==="cast"){B.body.py=.34;B.body.rx=-.08;B.armR.rx=-1.55+sin(s.t*10)*.25;B.armR.rz=.2+cos(s.t*10)*.25;B.nee.rx=1.55;B.nee.rz=0;B.armL.rx=-1.7;B.armL.rz=.4;B.spL.rz=.45+sin(s.t*8)*.1;B.spR.rz=-.45-sin(s.t*8)*.1;B.head.rx=.1;B.head.ry=0}};
MD.needler={h:2.35,step:1.4,rim:"#ffdfe8",chip:"petal",bones:sister(S.rose,S.roseD,S.roseL,S.jade,true),sock:{weapon:["nee",[0,1.2,0]],head:["head",[0,.05,.2]]},pose:sisPose};
MD.websister={h:2.35,step:1.4,rim:"#ece2ff",chip:"petal",bones:sister(S.vio,S.vioD,S.vioL,S.acid,false),sock:{weapon:["nee",[0,1.2,0]],head:["head",[0,.05,.2]]},pose:sisPose};

/* ---- the king. First body: a yellow robe, a cup of tea, and every eye but none of the two in front open ---- */
const eye=(x,y,z,r,a=0)=>[[sph(r,9,7),S.paper,{p:[x,y,z],glow:.5}],[sph(r*.64,8,6),S.eye,{p:[x+sin(a)*r*.52,y,z+cos(a)*r*.52],glow:2.2}],[sph(r*.3,6,5),S.ink,{p:[x+sin(a)*r*.98,y,z+cos(a)*r*.98]}]];
const wideArm=q=>[seg([0,.06,0],[q*.08,-.9,.14],.22,.56,S.yel,{},10),[tor(.54,.08,5,16),S.ink,{p:[q*.08,-.91,.14],r:[PI/2+.14,0,0]}],[sph(.17,8,6),S.sal,{p:[q*.04,-1.04,.2]}],...[-.09,0,.09].map(x=>[con(.035,.2,4),S.cenL,{p:[q*.04+x,-1.18,.28],r:[PI-.6,0,0]}])];
MD.hundredeyes={h:4.1,step:1.2,boss:true,die:"boss",rim:"#ffe08a",chip:"petal",bones:()=>({
  hem:{at:[0,.1,0],parts:around(16,a=>seg([sin(a)*.95,.12,cos(a)*.95],[sin(a+.12)*1.36,-.08,cos(a+.12)*1.36],.075,.015,S.cenL))},
  body:{at:[0,0,0],parts:[[lat([[1.0,.04],[1.1,.1],[.86,.8],[.66,1.4],[.66,1.8],[.76,2.16],[.56,2.5],[.22,2.68]],16),S.yel,{grad:.42}],[lat([[1.11,.07],[1.14,.12],[1.02,.46],[.98,.46]],16),S.ink],[px(box(.42,1.36,.06),-.31),S.ink,{p:[0,.8,.88]}],[px(box(.28,1.34,.06),-.31),S.paper,{p:[0,.8,.91]}],[tor(.69,.11,6,18),S.ink,{p:[0,1.56,0],r:[PI/2,0,0]}],[sph(.15,8,6),S.acid,{p:[0,1.56,.76],glow:.5}],
    [strip([[.1,1.5,.74],[.26,1.1,.9],[.16,.66,1.02],[.3,.3,1.16]],.18,.1,[1,0,0],12),S.ink],[lat([[.92,2.04],[.96,2.1],[.66,2.52],[.28,2.74]],16),S.ink,{grad:.2}],[tor(.93,.05,5,22),S.gold,{p:[0,2.08,0],r:[PI/2,0,0]}],
    /* embroidered lids, all shut: a hundred of them, and he sewed every one himself */
    ...[[.93,.74,9,.1],[.77,1.12,8,.4]].flatMap(([r,y,n,o])=>around(n,a=>abs(NB.wrap(a))<.5?[box(.01,.01,.01),S.ink]:[tor(.13,.03,4,10,PI),S.ink,{p:[sin(a)*r,y,cos(a)*r],r:[0,a,PI]}],o))]},
  eL:{in:"body",at:[-.62,1.76,.12],hide:true,parts:[0,1,2].flatMap(i=>[...eye(-.08,.38-i*.38,.36,.19,-.5),...eye(-.24,.2-i*.38,.04,.17,-1.3)])},eR:{in:"body",at:[.62,1.76,.12],hide:true,parts:[0,1,2].flatMap(i=>[...eye(.08,.38-i*.38,.36,.19,.5),...eye(.24,.2-i*.38,.04,.17,1.3)])},
  halo:{in:"body",at:[0,2.3,-.5],hide:true,parts:around(20,(a,i)=>[pz(pet(i%2?1.5:1.0,.2,.03),-a),i%2?S.eye:"#fff2b0",{p:[sin(a)*.95,cos(a)*.95,0],glow:1.7,grad:0}])},
  head:{in:"body",at:[0,3.0,.14],parts:[[sph(.38,12,9),S.sal,{s:[.86,1.16,.95],grad:.3}],[sph(.4,10,8),S.ink,{p:[0,.12,-.1],s:[.95,1,.92]}],[box(.08,.2,.12),S.sal,{p:[0,-.02,.36],r:[-.2,0,0]}],
    ...[-1,1].flatMap(q=>[[tor(.09,.022,4,10,PI),S.ink,{p:[q*.15,.05,.335],r:[0,q*.3,PI]}],[strip([[q*.06,.16,.36],[q*.24,.24,.32],[q*.4,.02,.22],[q*.44,-.26,.18]],.07,.02,[0,.6,1],10),S.ink],[strip([[q*.04,-.14,.36],[q*.2,-.22,.36],[q*.3,-.5,.32],[q*.42,-.62,.36]],.06,.015,[0,.4,1],10),S.cen],[strip([[q*.32,.06,.06],[q*.35,-.2,.08],[q*.3,-.5,.1]],.1,.04,[0,0,1],8),S.ink]]),
    [strip([[0,-.36,.28],[.02,-.62,.36],[-.03,-.9,.3]],.2,.03,[1,0,0],10,.03),S.ink],[box(.12,.025,.03),S.cenD,{p:[0,-.19,.34]}],[cyl(.27,.31,.2,12),S.ink,{p:[0,.44,-.06]}],...around(7,(a,i)=>[px(pet(.34,.2,.06),.22),i%2?S.gold:S.yel,{p:[sin(a)*.24,.48,-.06+cos(a)*.24],r:[0,a,0]}]),seg([-.5,.56,-.06],[.5,.56,-.06],.028,.028,S.acid)]},
  fL:{in:"head",at:[-.12,.5,.14],parts:[...path([[0,0,0],[-.16,.62,.16],[-.52,1.0,.46],[-.92,.98,.86],[-1.2,.7,1.1]],.055,.018,S.cenL)]},fR:{in:"head",at:[.12,.5,.14],parts:[...path([[0,0,0],[.16,.62,.16],[.52,1.0,.46],[.92,.98,.86],[1.2,.7,1.1]],.055,.018,S.cenL)]},
  armL:{in:"body",at:[-.74,2.14,.06],parts:wideArm(-1)},armR:{in:"body",at:[.74,2.14,.06],parts:wideArm(1)},
  cup:{in:"armL",at:[-.04,-1.12,.3],parts:[[cyl(.24,.13,.24,12),S.paper,{p:[0,.12,0]}],[tor(.2,.025,4,12),S.jade,{p:[0,.14,0],r:[PI/2,0,0]}],[cyl(.21,.21,.03,12),S.acid,{p:[0,.24,0],glow:1}],[sph(.05,6,5),S.red,{p:[.06,.27,.04]}],[sph(.05,6,5),S.red,{p:[-.07,.27,-.02]}],[strip([[0,.3,0],[.1,.5,0],[-.08,.7,.02],[.06,.95,0]],.1,.02,[1,0,0],10),S.silk,{glow:.3}]]},
  sword:{in:"armR",at:[.04,-1.08,.24],parts:[seg([0,-.32,0],[0,.16,0],.055,.055,S.ink),[box(.42,.09,.13),S.gold,{p:[0,.2,0]}],[box(.15,1.9,.05),"#e6eef0",{p:[0,1.18,0],grad:.1}],[pet(.4,.15,.05),"#e6eef0",{p:[0,2.0,0]}],[box(.03,1.7,.07),S.acid,{p:[0,1.1,0],glow:.6}],...around(5,a=>seg([0,-.34,0],[sin(a)*.12,-.76,cos(a)*.12],.035,.012,S.red))]}}),
 sock:{weapon:["cup",[0,.3,0]],head:["head",[0,.1,.4]],mouth:["head",[0,-.2,.5]]},
 pose(B,s,e){const br=sin(s.t*1.2);B.hem.ry=sin(s.t*(s.mv>.1?16:3))*.07;B.rig.py+=.04*br;B.body.rx=.02+.06*s.mv;B.body.rz=sin(s.w)*.03*s.mv;B.head.rx=.05+br*.03;B.head.ry=sin(s.t*.6)*.14;B.fL.rx=sin(s.t*2.3)*.12-.2*s.mv;B.fR.rx=sin(s.t*2.0+1)*.12-.2*s.mv;B.fL.rz=sin(s.t*1.7)*.08;B.fR.rz=-sin(s.t*1.5)*.08;B.eL.s=B.eR.s=B.halo.s=.01;B.halo.rz=s.t*.5;B.halo.spin=1;
   B.armL.rx=-1.2;B.armL.rz=.12;B.cup.rx=1.2;B.armR.rx=-.55;B.armR.rz=.28;B.sword.rx=.4;B.sword.rz=.25;
   if(s.a==="bow"){B.body.rx=.42*Math.min(1,s.k*1.7);B.head.rx=.2;B.armL.rx=-1.65;B.cup.rx=1.3;B.fL.rx=B.fR.rx=-.5;B.armR.rx=.2}
   if(s.a==="wind"){B.body.ry=-1;B.armR.rx=-1.6;B.armR.rz=1.15;B.sword.rx=.6;B.sword.rz=0;B.armL.rx=-1.3;B.head.ry=.85}
   if(s.a==="strike"){s.q=28;B.body.ry=1.05;B.body.rx=.22;B.armR.rx=-1.5;B.armR.rz=-.35;B.sword.rx=2.95;B.sword.rz=0;B.armL.rx=-.5;B.armL.rz=-.6;B.fL.rx=B.fR.rx=-.5}
   if(s.a==="wind2"){B.body.ry=1;B.armR.rx=-1.5;B.armR.rz=-1;B.sword.rx=2.2;B.sword.rz=0;B.armL.rx=-1;B.armL.rz=-.6;B.head.ry=-.8}
   if(s.a==="strike2"){s.q=28;B.body.ry=-1.05;B.body.rx=.22;B.armR.rx=-1.5;B.armR.rz=1.1;B.sword.rx=2.95;B.sword.rz=0;B.fL.rx=B.fR.rx=-.5}
   if(s.a==="wind3"){B.body.ry=.7;B.body.rx=-.12;B.armL.rx=-2.3;B.armL.rz=-.45;B.cup.rx=2.2;B.head.ry=-.5}
   if(s.a==="strike3"){s.q=28;B.body.ry=-.6;B.body.rx=.24;B.armL.rx=-1.0;B.armL.rz=.7;B.cup.rx=2.6}
   if(s.a==="raise"){B.body.rx=-.18;B.armR.rx=-2.8;B.armR.rz=.1;B.sword.rx=2.8;B.sword.rz=0;B.armL.rx=-2.5;B.armL.rz=-.3;B.cup.rx=2.4;B.head.rx=-.25;B.rig.py+=.1;B.hem.ry=sin(s.t*24)*.1}
   if(s.a==="slam"){s.q=34;B.body.rx=.4;B.armR.rx=-1.15;B.armR.rz=-.1;B.sword.rx=2.4;B.sword.rz=0;B.armL.rx=-.8;B.armL.rz=-.4;B.head.rx=.1;B.fL.rx=B.fR.rx=-.7}
   /* arms up, and there they are */
   if(s.a==="cast"){const o=Math.min(1,s.el/.8);B.body.rx=-.14;B.rig.py+=.3*o;B.head.rx=-.28;B.armL.rx=-.2;B.armL.rz=-2.15*o;B.cup.rx=.2;B.cup.rz=2.1*o;B.armR.rx=-.2;B.armR.rz=2.15*o;B.sword.rx=.1;B.sword.rz=-2.1*o;B.eL.s=B.eR.s=.2+o*(1+sin(s.t*18)*.05);B.halo.s=o*(.75+.35*Math.min(1,s.el/3)+sin(s.t*22)*.03);B.halo.rz=s.t*(.6+s.el*.5);B.hem.ry=sin(s.t*20)*.1}
   if(s.a==="stagger"){B.body.rx=.38;B.body.rz=sin(s.t*2.8)*.13;B.head.rx=.4;B.head.rz=sin(s.t*2.8)*.2;B.rig.py-=.2;B.armL.rx=-.5;B.armL.rz=-.3;B.armR.rx=-.5;B.armR.rz=.3;B.cup.rx=2;B.sword.rx=.8;B.fL.rx=B.fR.rx=.7}}};

/* second body: the robe is off, the manners with it. Twelve legs, two of them armed, and no lid shut any more */
const plate=(y,r,k=1)=>[[sph(r,12,8),S.cen,{p:[0,y,-.02],s:[1.04,.52*k,.84],grad:.35}],[tor(r*.99,.06,5,20),S.cenL,{p:[0,y-.16*k,-.02],r:[PI/2,0,0],s:[1.04,.84,1]}],[sph(r*.8,10,7),S.sal,{p:[0,y-.02,.27],s:[.62,.44*k,.72]}]];
const scythe=q=>[seg([0,.05,0],[q*.24,-.62,.1],.16,.12,S.cenD,{},8),[sph(.17,8,6),S.cenL,{p:[q*.25,-.66,.1]}],seg([q*.25,-.66,.1],[q*.1,-1.22,.46],.13,.1,S.cen,{},8)];
const side=q=>[[1.0,.46,.3],[1.24,.1,.24],[1.2,-.3,.14],[1.02,-.66,.06]].flatMap(([x,y,z])=>[...path([[q*.3,y+.1,0],[q*x*.75,y+.38,z],[q*x*1.12,y-.02,z*2.2],[q*x*1.16,y-.4,z*3]],.085,.016,S.cenL),[sph(.075,6,5),S.cenD,{p:[q*x*.75,y+.38,z]}]]);
const biteL=q=>path([[0,0,0],[q*.16,-.1,.2],[q*.06,-.2,.42]],.085,.02,S.ink,{},7);
const feel=q=>path([[0,0,0],[q*.24,.7,.1],[q*.8,1.1,.4],[q*1.4,1.0,.9],[q*1.75,.5,1.3]],.06,.016,S.cenL);
const lordHead=()=>[[sph(.4,12,9),S.sal,{s:[.92,1.08,.92],grad:.3}],[sph(.44,11,8),S.cenD,{p:[0,.12,-.12],s:[1.02,1.02,.95],grad:.3}],[tor(.42,.045,5,16),S.cenL,{p:[0,.12,-.0],r:[.25,0,0]}],[box(.08,.18,.12),S.sal,{p:[0,-.0,.36],r:[-.2,0,0]}],...[-1,1].flatMap(q=>[[sph(.105,8,6),S.eye,{p:[q*.15,.08,.31],glow:2}],[sph(.04,6,5),S.ink,{p:[q*.15,.08,.41]}],[strip([[q*.04,.14,.38],[q*.18,.27,.34],[q*.36,.3,.2]],.09,.03,[0,.6,1],8),S.ink]]),[box(.24,.07,.06),S.cenD,{p:[0,-.24,.32]}],
  ...grp([[cyl(.27,.31,.2,12),S.ink,{p:[0,0,0]}],...around(7,(a,i)=>[px(pet(.34,.2,.06),.22),i%2?S.gold:S.yel,{p:[sin(a)*.24,.04,cos(a)*.24],r:[0,a,0]}]),seg([-.5,.12,0],[.5,.12,0],.028,.028,S.acid)],[.1,.52,-.1],[-.1,0,-.24])];
MD.hcent={h:4.2,step:1.6,boss:true,die:"boss",rim:"#ffc48a",chip:"shell",bones:()=>({
  hem:{at:[0,.1,0],parts:around(16,a=>seg([sin(a)*.85,.2,cos(a)*.85],[sin(a+.12)*1.46,-.08,cos(a+.12)*1.46],.09,.016,S.cenL))},
  body:{at:[0,0,0],parts:[[lat([[.95,.04],[1.06,.1],[.84,.7],[.72,1.15],[.8,1.3]],16),S.yel,{grad:.42}],[lat([[1.07,.07],[1.1,.12],[.98,.42],[.94,.42]],16),S.ink],[tor(.76,.1,5,18),S.ink,{p:[0,1.16,0],r:[PI/2,0,0]}],...around(11,(a,i)=>[px(pet(.5+.2*(i%3),.4,.04),PI-.5),i%2?S.yel:S.yelD,{p:[sin(a)*.74,1.26,cos(a)*.74],r:[0,a,0]}]),[strip([[-.5,1.24,.6],[-.7,.8,.9],[-.9,.5,1.0],[-1.3,.2,1.1]],.4,.24,[1,0,0],10),S.yel]]},
  torso:{in:"body",at:[0,1.3,0],parts:[...plate(.16,.66),...plate(.6,.72),...plate(1.06,.8,1.1),[sph(.26,8,6),S.cenD,{p:[0,1.44,.04]}]]},
  eyes:{in:"torso",at:[0,0,0],parts:[-1,1].flatMap(q=>[0,1,2].flatMap(i=>[...eye(q*(.44+.05*i),.12+.46*i,.52+.04*i,.13,q*.6),...eye(q*(.68+.05*i),.14+.46*i,.2,.12,q*1.2)]))},
  sL:{in:"torso",at:[-.5,.7,-.12],parts:side(-1)},sR:{in:"torso",at:[.5,.7,-.12],parts:side(1)},
  halo:{in:"torso",at:[0,1.0,-.6],hide:true,parts:around(24,(a,i)=>[pz(pet(i%2?1.7:1.1,.2,.03),-a),i%2?S.eye:"#fff2b0",{p:[sin(a)*1.0,cos(a)*1.0,0],glow:1.7,grad:0}])},
  head:{in:"torso",at:[0,1.72,.14],parts:lordHead()},mL:{in:"head",at:[-.2,-.22,.28],parts:biteL(-1)},mR:{in:"head",at:[.2,-.22,.28],parts:biteL(1)},fL:{in:"head",at:[-.18,.4,.2],parts:feel(-1)},fR:{in:"head",at:[.18,.4,.2],parts:feel(1)},
  armL:{in:"torso",at:[-.8,1.16,.1],parts:[...scythe(-1),[px(pet(1.2,.3,.1),PI-.75),S.ink,{p:[-.1,-1.2,.42]}],[px(pet(1.0,.12,.11),PI-.75),S.paper,{p:[-.1,-1.24,.45]}]]},armR:{in:"torso",at:[.8,1.16,.1],parts:[...scythe(1),[px(pet(1.2,.3,.1),PI-.75),S.ink,{p:[.1,-1.2,.42]}],[px(pet(1.0,.12,.11),PI-.75),S.paper,{p:[.1,-1.24,.45]}]]}}),
 sock:{weapon:["armR",[.1,-1.8,1.0]],head:["head",[0,.1,.4]],mouth:["head",[0,-.2,.5]]},
 pose(B,s,e){const br=sin(s.t*1.5),r=s.mv;B.hem.ry=sin(s.t*(r>.1?24:4))*.09;B.body.rx=.04+.14*r;B.body.rz=sin(s.w)*.05*r;B.torso.rx=.06+br*.03;B.torso.ry=sin(s.t*.9)*.08;B.torso.rz=sin(s.t*1.1)*.05;B.head.rx=-.02+br*.04;B.head.ry=sin(s.t*.8)*.2;B.sL.rz=sin(s.t*3)*.1;B.sR.rz=-sin(s.t*3+.6)*.1;B.sL.ry=sin(s.t*2.2)*.14;B.sR.ry=-sin(s.t*2.4)*.14;B.mL.ry=.15+sin(s.t*6)*.15;B.mR.ry=-B.mL.ry;B.fL.rx=sin(s.t*2.6)*.16-.3*r;B.fR.rx=sin(s.t*2.2+1)*.16-.3*r;B.eyes.s=1;B.halo.s=.01;B.halo.spin=1;B.halo.rz=s.t*.5;B.armL.rx=-.7+br*.06;B.armL.rz=-.25;B.armR.rx=-.7-br*.06;B.armR.rz=.25;
   if(s.a==="wind"){B.torso.ry=-.8;B.torso.rx=-.1;B.armR.rx=-2.3;B.armR.rz=.9;B.armL.rx=-.4;B.head.ry=.7;B.sR.rz=-.4}
   if(s.a==="strike"){s.q=30;B.torso.ry=.9;B.torso.rx=.4;B.armR.rx=-.8;B.armR.rz=-.7;B.armL.rx=.2;B.sL.rz=.3}
   if(s.a==="wind2"){B.torso.ry=.8;B.torso.rx=-.1;B.armL.rx=-2.3;B.armL.rz=-.9;B.armR.rx=-.4;B.head.ry=-.7;B.sL.rz=.4}
   if(s.a==="strike2"){s.q=30;B.torso.ry=-.9;B.torso.rx=.4;B.armL.rx=-.8;B.armL.rz=.7;B.armR.rx=.2;B.sR.rz=-.3}
   if(s.a==="lean"){B.body.rx=.2;B.torso.rx=.5;B.rig.pz=-.3;B.head.rx=-.5;B.armL.rx=B.armR.rx=.5;B.armL.rz=-.6;B.armR.rz=.6;B.hem.ry=sin(s.t*40)*.12;B.sL.rz=sin(s.t*30)*.2;B.sR.rz=-sin(s.t*30)*.2;B.fL.rx=B.fR.rx=-.6}
   if(s.a==="rush"){s.q=26;B.body.rx=.34;B.torso.rx=.62;B.head.rx=-.7;B.armL.rx=B.armR.rx=-1.9;B.armL.rz=.2;B.armR.rz=-.2;B.hem.ry=sin(s.t*60)*.16;B.sL.rz=sin(s.t*34)*.4;B.sR.rz=-sin(s.t*34)*.4;B.fL.rx=B.fR.rx=-1}
   if(s.a==="raise"){B.torso.rx=-.35;B.armL.rx=B.armR.rx=-2.6;B.armL.rz=-.5;B.armR.rz=.5;B.head.rx=-.3;B.sL.rz=.5;B.sR.rz=-.5;B.rig.py+=.12}
   if(s.a==="slam"){s.q=34;B.torso.rx=.7;B.body.rx=.14;B.armL.rx=B.armR.rx=-.9;B.armL.rz=.25;B.armR.rz=-.25;B.sL.rz=-.3;B.sR.rz=.3;B.head.rx=-.3}
   /* arms out, all eyes on you */
   if(s.a==="cast"||s.a==="breath"||s.a==="blow"){const o=Math.min(1,s.el/.6),c=s.a==="cast";B.torso.rx=-.3;B.armL.rx=B.armR.rx=-.5;B.armL.rz=-1.7*o;B.armR.rz=1.7*o;B.sL.rz=.55;B.sR.rz=-.55;B.head.rx=-.2;B.eyes.s=1+.18*o+sin(s.t*24)*.03;B.halo.s=(c?.9+.1*Math.min(2,s.el):.55)*o;B.halo.rz=s.t*(c?.6+s.el*.6:1.4);B.rig.py+=.16*o}
   if(s.a==="blow"){s.q=26;B.torso.rx=.1}
   if(s.a==="stagger"){B.body.rx=.1;B.torso.rx=.75;B.torso.rz=sin(s.t*2.8)*.16;B.head.rx=.3;B.armL.rx=B.armR.rx=-.7;B.armL.rz=.05;B.armR.rz=-.05;B.sL.rz=-.5;B.sR.rz=.5;B.eyes.s=.55;B.fL.rx=B.fR.rx=.8;B.rig.py-=.1}}};

/* third body: all of him. The front rears up, the rest follows in pieces that can be struck one by one */
const neck=(r,l)=>[[sph(r,12,8),S.cen,{p:[0,l*.5,-.02],s:[1.06,.72,.82],grad:.35}],[tor(r*.98,.06,5,20),S.cenL,{p:[0,l*.32,-.02],r:[PI/2,0,0],s:[1.06,.84,1]}],[sph(r*.8,10,7),S.sal,{p:[0,l*.46,.22],s:[.66,.6,.74]}],...[-1,1].flatMap(q=>[...path([[q*r*.8,l*.4,.05],[q*(r+.55),l*.62,.3],[q*(r+.72),l*.15,.72]],.09,.018,S.cenL),...eye(q*r*.72,l*.62,r*.6,.12,q*.8)])];
MD.hlong={h:3.7,step:.6,boss:true,die:"boss",rim:"#ffc48a",chip:"shell",bones:()=>({
  n0:{at:[0,.5,-.5],parts:neck(.8,.8)},n1:{in:"n0",at:[0,.78,.02],parts:neck(.76,.8)},n2:{in:"n1",at:[0,.78,.02],parts:neck(.68,.76)},
  halo:{in:"n1",at:[0,.7,-.6],hide:true,parts:around(24,(a,i)=>[pz(pet(i%2?1.9:1.2,.22,.03),-a),i%2?S.eye:"#fff2b0",{p:[sin(a)*1.0,cos(a)*1.0,0],glow:1.7,grad:0}])},
  head:{in:"n2",at:[0,.86,.16],parts:grp(lordHead(),[0,0,0],[0,0,0],[1.28,1.28,1.28])},mL:{in:"head",at:[-.26,-.26,.34],parts:grp(biteL(-1),[0,0,0],[0,0,0],[1.9,1.9,1.9])},mR:{in:"head",at:[.26,-.26,.34],parts:grp(biteL(1),[0,0,0],[0,0,0],[1.9,1.9,1.9])},
  fL:{in:"head",at:[-.22,.5,.24],parts:grp(feel(-1),[0,0,0],[0,0,0],[1.2,1.2,1.2])},fR:{in:"head",at:[.22,.5,.24],parts:grp(feel(1),[0,0,0],[0,0,0],[1.2,1.2,1.2])}}),
 sock:{weapon:["head",[0,-.3,.8]],head:["head",[0,.1,.5]],mouth:["head",[0,-.3,.8]]},
 pose(B,s,e){const r=s.mv,w=sin(s.t*2.1),m=sin(s.t*(r>.1?13:5));B.n0.rx=-.32+.75*r;B.n1.rx=.16+.2*r+w*.04;B.n2.rx=.42-.3*r;B.n0.rz=sin(s.t*1.3)*.09;B.n1.rz=sin(s.t*1.3+.8)*.1;B.n2.rz=sin(s.t*1.3+1.6)*.1;B.head.rx=-.22-.6*r;B.head.ry=sin(s.t*.9)*.2;B.mL.ry=.2+m*.22;B.mR.ry=-B.mL.ry;B.fL.rx=sin(s.t*2.6)*.18-.3*r;B.fR.rx=sin(s.t*2.2+1)*.18-.3*r;B.halo.s=.01;B.halo.spin=1;B.halo.rz=s.t*.5;
   if(s.a==="wind"||s.a==="raise"){B.n0.rx=-.7;B.n1.rx=-.2;B.n2.rx=.5;B.head.rx=.1;B.mL.ry=.8;B.mR.ry=-.8;B.rig.pz=-.35}
   if(s.a==="strike"||s.a==="slam"){s.q=30;B.n0.rx=.75;B.n1.rx=.5;B.n2.rx=.3;B.head.rx=-.7;B.mL.ry=-.2;B.mR.ry=.2;B.rig.pz=.5*swing(s.k)}
   if(s.a==="lean"){B.n0.rx=.5;B.n1.rx=.35;B.n2.rx=.1;B.head.rx=-.8;B.rig.pz=-.6+sin(s.t*44)*.03;B.mL.ry=.6+sin(s.t*30)*.2;B.mR.ry=-B.mL.ry;B.fL.rx=B.fR.rx=-.7}
   if(s.a==="rush"){s.q=26;B.n0.rx=.98;B.n1.rx=.3;B.n2.rx=.0;B.n0.rz=sin(s.t*12)*.12;B.n1.rz=sin(s.t*12+1)*.12;B.head.rx=-1.0;B.mL.ry=.5+m*.4;B.mR.ry=-B.mL.ry;B.fL.rx=B.fR.rx=-1}
   if(s.a==="dive"){s.q=16;B.n0.rx=1.2;B.n1.rx=.7;B.n2.rx=.5;B.head.rx=.3;B.rig.py=-3.6*Math.min(1,s.k*1.15)}
   if(s.a==="rise"){s.q=20;B.rig.py=-3.4*(1-Math.min(1,s.k*2.2));B.n0.rx=-.35;B.n1.rx=-.1;B.n2.rx=-.1;B.head.rx=-.3;B.mL.ry=.9;B.mR.ry=-.9}
   if(s.a==="cast"||s.a==="breath"||s.a==="blow"){const o=Math.min(1,s.el/.6);B.n0.rx=-.5;B.n1.rx=0;B.n2.rx=.35;B.head.rx=.05;B.mL.ry=.7;B.mR.ry=-.7;B.halo.s=(s.a==="cast"?.9+.1*Math.min(2,s.el):.5)*o;B.halo.rz=s.t*(.6+s.el*.6)}
   if(s.a==="blow"){s.q=26;B.n0.rx=.1}
   if(s.a==="stagger"){B.n0.rx=.6;B.n1.rx=.7;B.n2.rx=.5;B.n0.rz=sin(s.t*2.4)*.12;B.head.rx=.2;B.head.rz=sin(s.t*3)*.2;B.mL.ry=.05;B.mR.ry=-.05;B.fL.rx=B.fR.rx=.8;B.rig.py=-.2}}};
const coilParts=()=>[[sph(.86,12,8),S.cen,{p:[0,.04,0],s:[1.05,.6,.8],grad:.4}],[tor(.85,.07,5,20),S.cenL,{p:[0,-.1,0],r:[PI/2,0,0],s:[1.05,.82,1]}],[tor(.5,.05,5,14,PI),S.cenD,{p:[0,.16,.3],r:[-.35,0,0],s:[1.2,.8,1]}],...[-1,1].flatMap(q=>eye(q*.72,.2,.12,.15,q*1.1)),[sph(.2,7,5),S.cenL,{p:[0,.5,-.1],s:[1,.5,1.3]}]];
const crawl=q=>[...path([[q*.6,-.06,0],[q*1.25,.38,.12],[q*1.72,-.42,.34]],.11,.02,S.cenL),[sph(.1,6,5),S.cenD,{p:[q*1.25,.38,.12]}]];
const coilPose=(B,s,e)=>{const v=e.run>.5,p=(e.idx||0)*.95,w=sin(s.t*(v?20:3)+p);B.b.py=sin(s.t*2.4+p)*.05-(e.sink||0)*1.9;B.b.rz=sin(s.t*1.7+p)*.05;B.lL.ry=w*(v?.42:.12);B.lR.ry=w*(v?.42:.12);B.lL.rz=Math.max(0,cos(s.t*(v?20:3)+p))*.2;B.lR.rz=-Math.max(0,-cos(s.t*(v?20:3)+p))*.2;if(s.a==="wind"){B.b.rz=0;B.b.py+=.22*s.k;B.b.s=1+.1*s.k}};
MD.coil={h:1.3,step:1,rim:"#ffc48a",chip:"shell",die:"flat",bones:()=>({b:{at:[0,.62,0],parts:coilParts()},lL:{in:"b",at:[0,0,0],parts:crawl(-1)},lR:{in:"b",at:[0,0,0],parts:crawl(1)}}),pose:coilPose};
MD.coiltail={h:1.2,step:1,rim:"#ffc48a",chip:"shell",die:"flat",bones:()=>({b:{at:[0,.56,0],parts:[...grp(coilParts(),[0,0,.1],[0,0,0],[.76,.8,.9]),...[-1,1].flatMap(q=>path([[q*.3,.0,-.5],[q*.75,.35,-1.15],[q*.55,.2,-1.8]],.13,.02,S.cenL))]},lL:{in:"b",at:[.1,0,0],parts:crawl(-1)},lR:{in:"b",at:[-.1,0,0],parts:crawl(1)}}),pose:coilPose};

/* a guest who stayed: a cocoon on a thread, thick enough to stand behind */
MD.cocoon={h:3.1,step:1,rim:"#fff8e0",chip:"petal",die:"fade",bones:()=>({m:{at:[0,0,0],parts:[[sph(1,12,10),S.silk,{p:[0,1.42,0],s:[.86,1.42,.86],grad:.4}],...[-.85,-.45,-.05,.35,.75].map((y,i)=>[tor(.86*Math.sqrt(1-y*y)+.02,.06,5,16),i%2?S.paper:S.silkD,{p:[0,1.42+y*1.42,0],r:[PI/2+(i%2?.24:-.22),0,i]}]),seg([0,2.75,0],[0,11,0],.07,.05,S.silk),...around(7,(a,i)=>seg([sin(a)*.4,.5,cos(a)*.4],[sin(a)*1.25,.02,cos(a)*1.25],.05,.02,S.silk)),
  /* he only came in to ask the way */
  [px(cyl(.03,.52,.3,12),.5),S.wood,{p:[.12,2.62,.46]}],...[-.17,.17].map(x=>[box(.2,.16,.4),S.ink,{p:[x,.2,.62],r:[-.5,x,0]}])]}}),
 pose(B,s){B.m.rz=sin(s.t*1.6)*.02;if(s.a==="shake"){B.m.rz=sin(s.t*40)*.05}if(s.a==="sink"){B.m.py=-3.2*s.k;B.m.s=1-.3*s.k}}};

/* ================= shared moves ================= */
const teach=(id,text,n=2)=>{const s=NB.save.seen||(NB.save.seen={});if((s[id]||0)>=n)return;s[id]=(s[id]||0)+1;NB.emit("warn",text)};
Object.assign(CC,{hornet:[S.amb,S.chitD,S.red],spinner:[S.vio,S.silk,S.acid],porter:[S.jadeD,S.gold,S.chit],needler:[S.rose,S.silk,S.roseL],websister:[S.vio,S.silk,S.acid],hundredeyes:[S.yel,S.ink,S.paper],hcent:[S.cen,S.cenL,S.eye],hlong:[S.cen,S.cenL,S.eye],coil:[S.cen,S.cenL,S.cenD],coiltail:[S.cen,S.cenL,S.cenD],cocoon:[S.silk,S.silkD,S.paper]});
const petals=(x,z,c,n=14)=>{NB.fx.burst(x,1,z,{school:"radiant",n:8,speed:3,size:.26,up:1.4});chips("petal",x,1.1,z,0,PI,n,4,4,1.1,c)};

/* ---- threads: a low fence of silk between two pegs. It holds whoever walks into it; a blow, a shot or a dash cuts it ---- */
NB.defStatus("snared",{name:"Caught in silk",glyph:"roots",school:"steel",dur:1.2,mods:{speed:.5}});
const MAXW=9,webs=[];let wm=null;const m4=new T.Matrix4(),qy=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),UP=new T.Vector3(0,1,0);
const webParts=()=>{if(wm)return wm;const l=[];for(const y of[.2,.55,.9])l.push([box(.085,.085,1),S.silk,{p:[0,y,.5],grad:0}]);for(let i=0;i<9;i++)l.push([px(box(.06,.76,.022),i%2?.12:-.12),S.silk,{p:[0,.55,(i+.5)/9],grad:0}]);
  const mk=(g,m,n)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;q.matrixAutoUpdate=false;NB.scene.add(q);return q};
  const flat=new T.PlaneGeometry(1,1);flat.rotateX(-PI/2);flat.translate(0,0,.5);
  return wm={web:mk(NB.mergeParts(l),new T.MeshBasicMaterial({color:"#fbf6ea"}),MAXW),mark:mk(flat,new T.MeshBasicMaterial({color:"#c23a28",transparent:true,opacity:.42,depthWrite:false}),MAXW),peg:mk(NB.mergeParts([[con(.13,.42,6),S.chit,{p:[0,.2,0]}],[seg([0,.1,0],[0,1.08,0],.05,.04,S.chit)][0],[sph(.09,7,5),S.acid,{p:[0,1.1,0]}]]),new T.MeshBasicMaterial({vertexColors:true}),MAXW*2)}};
const segD=(w,x,z)=>{const k=clamp(((x-w.x)*w.dx+(z-w.z)*w.dz),0,w.len);return hyp(x-w.x-w.dx*k,z-w.z-w.dz*k)};
const cutWeb=(w,quiet)=>{const i=webs.indexOf(w);if(i<0)return;webs.splice(i,1);if(quiet)return;sfx("snap",w);for(let k=.15;k<1;k+=.23)chips("petal",w.x+w.dx*w.len*k,.6,w.z+w.dz*w.len*k,rand(TAU),PI,3,2.6,2.6,.7,CC.cocoon)};
/* a thread from a to b, drawn first as a thin line on the floor */
const tie=(e,ax,az,bx,bz,dur=1,life=9)=>{const a=inRoom(ax,az,.5),b=inRoom(bx,bz,.5),ang=Math.atan2(b.x-a.x,b.z-a.z);let len=hyp(b.x-a.x,b.z-a.z),n=Math.ceil(len/.4);const dx=sin(ang),dz=cos(ang);for(let i=1;i<=n;i++){const l=len*i/n;if(C.blocked(a.x+dx*l,a.z+dz*l,.2)||!C.onFloor(a.x+dx*l,a.z+dz*l,.1)){len=len*(i-1)/n;break}}if(len<1.6)return null;
  return tele(e,{shape:"line",x:a.x,z:a.z,ang,len,w:.34,dur,dmg:0,school:"steel",onEnd(){if(!e.alive)return;while(webs.length>=MAXW)cutWeb(webs[0],true);webs.push({x:a.x,z:a.z,dx,dz,ang,len,t:0,life,src:e});sfx("weave",a,{vol:.7})}})};
/* across the way of the hero, a little beyond him or between him and the spinner */
const across=(e,t,o={})=>{const h=aimAt(t,e),a=NB.ang(h,e)+(o.off??rand(-.5,.5)),d=o.d??rand(1.5,2.3),L=o.half??rand(2.2,3.1),p=inRoom(h.x+sin(a)*d,h.z+cos(a)*d,.6);return tie(e,p.x+cos(a)*L,p.z-sin(a)*L,p.x-cos(a)*L,p.z+sin(a)*L,o.dur||1,o.life)};
NB.on("roomStart",()=>{webs.length=0;if(wm)wm.web.count=wm.mark.count=wm.peg.count=0});
NB.on("ability",({h,a})=>{if(!webs.length||h!==HERO())return;const rng=(h.def.melee?2.5:1.9)+(a.w||1)*.25;for(const w of webs.slice()){const d=segD(w,h.x,h.z);if(d<1||d<rng&&(a.slot>1||segD(w,h.x+sin(h.face)*rng*.6,h.z+cos(h.face)*rng*.6)<rng*.6))cutWeb(w)}});
const silkStep=dt=>{const h=HERO();
  for(let i=webs.length-1;i>=0;i--){const w=webs[i];w.t+=dt;if(w.t>w.life||!w.src.alive&&w.t>.4){cutWeb(w,w.t>w.life);continue}
    if(w.t<.12)continue;let gone=false;for(const p of C.shots)if(p.team==="hero"&&p.trav>.4&&segD(w,p.x,p.z)<.3){gone=true;break}if(gone){cutWeb(w);continue}
    if(h&&h.alive&&segD(w,h.x,h.z)<h.r*.55+.06){if(h.dashT>0){cutWeb(w);continue}if(!(h.silkT>NB.time)&&h.inv<=0){h.silkT=NB.time+.8;C.damage(w.src,h,5*(w.src.pow||1),{school:"steel",kind:"zone"});C.status(h,"snared",{dur:1.2,src:w.src});teach("thread","Silk holds you. Cut it, or dash through it.");cutWeb(w)}}}
  if(!webs.length){if(wm&&wm.web.count)wm.web.count=wm.mark.count=wm.peg.count=0;return}
  const W=webParts();W.web.count=W.mark.count=webs.length;W.peg.count=webs.length*2;
  webs.forEach((w,i)=>{const k=Math.min(1,w.t*6),y=k*(w.life-w.t<1?.9+.1*sin(NB.time*40):1);qy.setFromAxisAngle(UP,w.ang);W.web.setMatrixAt(i,m4.compose(v1.set(w.x,0,w.z),qy,v2.set(1,Math.max(.01,y),w.len*k)));W.mark.setMatrixAt(i,m4.compose(v1.set(w.x,.045,w.z),qy,v2.set(.34,1,w.len*k)));W.peg.setMatrixAt(i*2,m4.compose(v1.set(w.x,0,w.z),qy,v2.set(1,1,1)));W.peg.setMatrixAt(i*2+1,m4.compose(v1.set(w.x+w.dx*w.len,0,w.z+w.dz*w.len),qy,v2.set(1,1,1)))});
  W.web.instanceMatrix.needsUpdate=W.mark.instanceMatrix.needsUpdate=W.peg.instanceMatrix.needsUpdate=true};

/* ---- the porter's shell: hard in front, soft behind, and open when he lies on it ---- */
NB.on("preDamage",ev=>{const t=ev.tgt,s=ev.src;if(!t||t.type!=="porter"||!t.foe||ev.cancel||!s||ev.kind==="dot")return;const front=abs(NB.wrap(NB.ang(t,s)-t.face))<1.75;
  if(t.open||!front){ev.amount*=1.5;if(!(t.gFx>NB.time)&&s===HERO()){t.gFx=NB.time+1.6;callout(t,t.open?"Open":"From behind","#ffd35c")}return}
  const ab=ev.ability;ev.amount*=ab&&(ab.slot>0||ab.w>=3)?.55:.3;ev.guarded=true;if(!(t.gFx>NB.time)&&s===HERO()){t.gFx=NB.time+.25;teach("shell","That shell is hard in front. Go round, or let him run into a wall.");sfx("shieldBlock",t,{vol:.7,pitch:.85});NB.fx.burst(t.x+sin(NB.ang(t,s)),1.1,t.z+cos(NB.ang(t,s)),{school:"steel",n:6,speed:4,size:.2});callout(t,"Hard shell","#cfe8dc",.95)}});
const tip=(e,sec)=>{cancel(e);e.openT=sec;P(e,"tipped",{loop:true});sfx("bossSlam",e,{vol:.6});sfx("splash",e);NB.render.shake(.4);NB.fx.ring(e.x,e.z,2.4,{school:"rime",dur:.4});chips("shell",e.x,1,e.z,0,PI,12,5,5,1.2,CC.porter);callout(e,"On his back","#ffd35c",1.1);act(e,sec,[[sec-.03,()=>P(e,"idle",{loop:true})]],{tok:false,tipped:true})};
/* he runs until something stops him, and the thing that stops him is always harder */
const bowl=(e,t)=>{let ang=e.face,L=9,hit=false,said=false;act(e,1.05+3,[[0,()=>{P(e,"lean",1.05);sfx("growl",e,{pitch:.8});sight(e,.45,6)}],[.42,()=>{ang=e.face=NB.ang(e,ahead(aimAt(t,e),.2));L=clamp(reach(e,ang,17),1,17);tele(e,{shape:"line",ang,len:L+e.r,w:2,dur:.63,dmg:0,school:"steel"})}],[1.05,()=>{P(e,"rush",{loop:true});sfx("leap",e,{pitch:.7});e.ghost=true;teach("bowl","He cannot stop. Let him meet the wall.")}]],
  {tick(e,a,dt){if(a.t<.42){face(e,aimAt(t,e),5,dt);return}if(a.t<1.05)return;const x0=e.x,z0=e.z;glide(e,ang,12.5,dt);const go1=hyp(e.x-x0,e.z-z0),h=HERO();a.run=(a.run||0)+go1;
    if(!hit&&h&&h.alive&&NB.dist(e,h)<e.r+h.r+.25){hit=true;C.damage(e,h,15*e.pow,{school:"steel",kind:"hit",knock:15})}if(chance(dt*24))NB.fx.burst(e.x,.2,e.z,{school:"rime",n:4,speed:2.4,size:.2,up:1.6});
    if(go1<12.5*dt*.45){e.ghost=false;C.collide(e);tip(e,2.7)}else if(a.run>17){e.ghost=false;a.t=99}}})};

/* ---- the sting: down, in, and then stuck in the floor for a moment ---- */
const sting=(e,t,w=.66)=>rush(e,t,{wind:w,time:.24,len:clamp(NB.dist(e,aimAt(t,e))+1.7,3,6.4),w:.85,dmg:9,knock:4,school:"venom",anim:"wind",strike:"strike",rec:1.25,end(e){P(e,"stuck",{loop:true});e.dizzy=1.15;C.status(e,"offbalance",{dur:1.1});sfx("root",e,{vol:.4,pitch:1.5})}});
/* ---- a needle fan, thrown wide, with room between the needles ---- */
const needles=(e,t,n,w,o={})=>{const s=[[0,()=>{P(e,"wind",w);sfx("foeCast",e,{vol:.6});sight(e,w)}]];for(let k=0;k<(o.sets||1);k++)s.push([w+k*.5,()=>{P(e,"strike",.35);sfx("foeShoot",e);const a=NB.ang(e,aimAt(t,e));e.face=a;for(let i=0;i<n;i++)shot(e,a+(i-(n-1)/2+(k%2?.5:0))*(o.gap||.3),{speed:o.speed||8.4,dmg:9,school:"steel",visual:"hair",r:.22,range:13})}]);act(e,w+.6+((o.sets||1)-1)*.5,s,{tick(e,a,dt){if(a.t<w)face(e,aimAt(t,e),5,dt)}})};
/* ---- a seam sewn into the floor, stitch after stitch, from side to side ---- */
const seam=(e,t)=>{const h=aimAt(t,e),a=NB.ang(e,h),D=Math.min(12,NB.dist(e,h)+3.2),n=5,s=[[0,()=>{P(e,"wind",.9);sfx("weave",e)}],[.9,()=>P(e,"strike",.4)]];let x=e.x,z=e.z,k=chance(.5)?1:-1;for(let i=0;i<n;i++){const d=D*(i+1)/n,o=i===n-1?0:1.7*k,X=e.x+sin(a)*d+cos(a)*o,Z=e.z+cos(a)*d-sin(a)*o,x0=x,z0=z,an=Math.atan2(X-x0,Z-z0),len=hyp(X-x0,Z-z0);k*=-1;x=X;z=Z;s.push([.1+i*.17,()=>tele(e,{shape:"line",x:x0,z:z0,ang:an,len:len+.2,w:.95,dur:.9,dmg:11,school:"radiant",onEnd:q=>{lane(q,"radiant",3,{n:5,up:2.6});sfx("whip",q,{vol:.5,pitch:1.3})}})])}act(e,2.3,s.sort((p,q)=>p[0]-q[0]),{tick(e){e.face=a}})};
/* ---- change seats: a red thread, and then you stand where she stood ---- */
const swapWith=(e,o)=>{const x=o.x,z=o.z;petals(e.x,e.z,e.model.cc);petals(x,z,e.model.cc);const a=C.free(e.x,e.z,o.r),b=C.free(x,z,e.r);o.x=a.x;o.z=a.z;o.kx=o.kz=0;e.x=b.x;e.z=b.z;C.collide(o);C.collide(e);e.model.appear(.25);sfx("clone",e)};
const seats=e=>{teach("seats","A red thread swaps you with her. Hit her, or stand behind something.");let tk=0;cast(e,"Change Seats",1.9,"ember",()=>{const h=HERO();if(!h||!h.alive)return;if(!sees(e,h)||NB.dist(e,h)>13){callout(e,"The thread broke","#ffe3ea");return}swapWith(e,h);NB.render.shake(.3);e.face=NB.ang(e,h);C.after(.02,()=>{if(e.alive)tele(e,{x:h.x,z:h.z,r:2.5,dur:.95,dmg:14,school:"ember",knock:6,onEnd:q=>{boom(q,{sfx:"snap",crack:1});chips("petal",q.x,.5,q.z,0,PI,14,5,5,1.2,CC.needler)}})})},
  {tick(dt){const h=HERO();if((tk-=dt)<=0&&h){tk=.09;if(sees(e,h))NB.fx.beam(e.x+sin(e.face)*.6,1.7,e.z+cos(e.face)*.6,h.x,1,h.z,{school:"ember",w:.07,dur:.13})}}})};

Object.assign(TYPES,{
 hornet:{name:"Foster Son",region:4,role:"rusher",hp:26,r:.38,h:1.7,speed:5.2,mass:.7,gap:[1.2,2.2],ring:4.2,poise:.4,school:"venom",blurb:"One of nine adopted hornets. Does all the errands and none of the thinking.",
  flush:(e,t)=>sting(e,t,.8),pin:(e,t)=>net(e,t,{r:1.6,dmg:4,school:"ember",hold:.9,visual:"spore"}),atk:[
   {id:"sting",w:4,min:.4,max:5.4,cd:2.2,go:(e,t)=>sting(e,t)},
   /* one whistles, and three come down one after the other */
   {id:"chorus",w:3,min:1.5,max:7,cd:9,first:3,when:e=>NB.ents.some(o=>o!==e&&o.type==="hornet"&&o.alive&&!o.act&&!(o.dizzy>0)&&NB.dist(o,e)<9),go(e,t){sfx("moth",e,{pitch:1.4});callout(e,"All together!","#ffe08a",.95);let k=0;for(const o of NB.ents)if(k<2&&o!==e&&o.type==="hornet"&&o.alive&&!o.act&&!o.cast&&!(o.dizzy>0)&&o.stg<=0&&o.born<=0&&NB.dist(o,e)<9)sting(o,t,.72+.34*++k);sting(e,t,.72)}},
   {id:"honey",w:2,min:2.4,max:8,cd:11,first:4,when:()=>honeyN<2,go(e,t){act(e,1.7,[[0,()=>P(e,"wind2",.5)],[.5,()=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,1.2);P(e,"strike2",.4);sfx("heave",e,{pitch:1.4});lob(e,p.x,p.z,.95,{school:"ember",visual:"spore",high:2.4});tele(e,{x:p.x,z:p.z,r:1.7,dur:.95,dmg:5,school:"ember",onEnd:q=>{boom(q,{sfx:"splash"});if(e.alive){honeyN++;pool(e,q.x,q.z,1.7,4.5,{school:"ember",visual:"field",dmg:0,status:"snared",onEnd(){honeyN--}})}}})}]])}},
   {id:"buzz",esc:1,w:2.4,max:1.5,cd:5,go(e){act(e,1.4,[[0,()=>{P(e,"wind2",.7);tele(e,{r:1.8,dur:.7,dmg:6,school:"gale",knock:8,onEnd:q=>boom(q,{sfx:"gust"})})}],[.7,()=>P(e,"strike2",.4)]])}}]},
 spinner:{name:"Silk Spinner",region:4,role:"ranged",hp:33,r:.55,h:2,speed:3.3,mass:1,gap:[1.3,2.2],keep:[5.5,8.5],poise:.4,school:"steel",blurb:"Paid by the yard. The whole kingdom is her overtime.",
  flush:(e,t)=>rain(e,t,{n:3,gap:.36,r:1.4,dmg:9,school:"steel",visual:"spore",sfx:"foeShoot",an:"wind",high:5}),pin:(e,t)=>net(e,t,{r:1.8,dmg:5,school:"steel",hold:1.2,visual:"spore"}),atk:[
   {id:"thread",fl:1,w:3.6,cd:4.6,first:.8,min:2,max:12,when:()=>webs.length<6,go(e,t){act(e,1.75,[[0,()=>{P(e,"wind",1);sfx("foeCast",e,{vol:.5})}],[.1,()=>across(e,t)],[.45,()=>across(e,t,{d:-1.9,off:rand(-.7,.7)})],[1,()=>P(e,"strike",.4)]],{tick(e,a,dt){face(e,aimAt(t,e),4,dt)}})}},
   {id:"bobbin",w:3,min:2,max:10.5,los:true,go:(e,t)=>spear(e,t,{wind:.85,len:12,dmg:10,school:"steel",visual:"hair"})},
   /* she reels you in. Whatever hangs between you and her, you will meet on the way */
   {id:"reel",w:2.6,min:3.4,max:9.5,cd:8,first:3,los:true,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,2.2,[[0,()=>{P(e,"wind",1);sfx("foeCast",e)}],[.12,()=>{e.face=NB.ang(e,ahead(aimAt(t,e),.15));tele(e,{shape:"line",len:10,w:.95,dur:.9,dmg:6,school:"steel",onEnd:q=>{NB.fx.beam(q.x,1.2,q.z,q.x+sin(q.ang)*10,.8,q.z+cos(q.ang)*10,{school:"steel",w:.12,dur:.35});sfx("whip",e)},onHit:h=>{if(h!==HERO())return;const a=NB.ang(e,h),d=NB.dist(e,h),k=Math.max(2.2,d-4.6),p=C.free(e.x+sin(a)*k,e.z+cos(a)*k,h.r);h.pulled={x:p.x,z:p.z,t:.34};C.status(h,"snared",{dur:.8,src:e})}})}],[1.02,()=>P(e,"reel",{loop:true})],[1.9,()=>P(e,"idle",{loop:true})]])}},
   {id:"swing",esc:1,w:6,max:2.3,cd:7,go(e,t){across(e,t,{d:.9,off:0,half:2.2,dur:.7});shoo(e,{dmg:7,school:"steel",sfx:"weave",r:2.2,v:11})}}]},
 porter:{name:"Bath Porter",region:4,role:"heavy",hp:96,r:1,h:2.35,speed:2.5,mass:5,gap:[1.4,2.3],ring:4,turn:1.7,poise:1.4,accel:5,school:"rime",blurb:"Carries the hot water. Takes tips, but not from the front.",
  flush:(e,t)=>rain(e,t,{n:2,gap:.5,r:1.7,dmg:9,school:"rime",visual:"orb",sfx:"splash",an:"wind",high:4}),atk:[
   {id:"toss",w:3.4,max:2.7,go(e,t){e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),.9);act(e,2.2,[[0,()=>{P(e,"wind",.9);tele(e,{shape:"cone",len:4.1,arc:1.5,dur:.9,dmg:16,school:"steel",knock:17,onEnd:q=>{swipe(q,1);sfx("heave",e);NB.render.shake(.25)}})}],[.86,()=>P(e,"strike",.45)]])}},
   {id:"bowl",w:3,min:3,max:14,cd:7.5,first:2,go:bowl},
   {id:"towels",fl:1,w:2.6,min:3,max:10,cd:8,go(e,t){act(e,2,[[0,()=>{P(e,"wind",.6);sfx("heave",e,{vol:.6})}],...[0,1].map(i=>[.55+i*.45,()=>{const h=aimAt(t,e),p=i?ahead(h,.55,1.2):inRoom(h.x,h.z,1.2);P(e,"strike",.35);lob(e,p.x,p.z,.95,{school:"rime",visual:"orb",high:3.4});tele(e,{x:p.x,z:p.z,r:1.75,dur:.95,dmg:10,school:"ember",onEnd:q=>{boom(q,{sfx:"splash"});if(e.alive)pool(e,q.x,q.z,1.7,2.8,{school:"rime",visual:"field",dmg:3})}})}])])}},
   /* he airs the shell. It blows you off your feet, and it is open while he does it */
   {id:"airing",w:2.2,max:4,cd:10,first:5,go(e){act(e,3,[[0,()=>{P(e,"wind2",1.05);sfx("gust",e,{vol:.6});e.openT=2.8;tele(e,{r:4.1,dur:1.05,dmg:9,school:"gale",knock:22,onEnd:q=>{boom(q,{sfx:"gust",shake:.3});P(e,"buzz",{loop:true})}})}],[2.7,()=>P(e,"idle",{loop:true})]])}}]},
 needler:{name:"Needle Sister",region:4,role:"caster",hp:46,r:.45,h:2.35,speed:3,mass:.9,gap:[1.3,2.2],keep:[6,9],poise:.4,school:"ember",blurb:"Third of seven sisters. Sews, sulks, and sits where you were sitting.",
  flush:(e,t)=>seam(e,t),pin:(e,t)=>net(e,t,{r:1.8,dmg:5,school:"steel",hold:1.2,visual:"spore"}),atk:[
   {id:"seats",cast:true,tok:false,w:5,cd:12,first:2.5,min:3,max:12,los:true,when:()=>!NB.ents.some(o=>o.alive&&o.type==="needler"&&o.cast),go:seats},
   {id:"seam",fl:1,w:3.2,cd:4.8,min:2,max:12,go:seam},
   {id:"needles",w:3,min:1.8,max:11,los:true,go:(e,t)=>needles(e,t,5,.8)},
   /* not you: somebody else's seat */
   {id:"trade",esc:1,w:7,max:2.3,cd:7,go(e,t){let b=null,m=3.4;for(const o of NB.ents)if(o!==e&&o.foe&&o.alive&&!o.boss&&!o.fixed&&o.stg<=0&&!o.act&&!o.cast){const d=NB.dist(o,aimAt(t,e));if(d>m){m=d;b=o}}if(!b){shoo(e,{dmg:7,school:"ember",sfx:"snap",r:2.3,v:10});return}act(e,1,[[0,()=>P(e,"wind2",.4)],[.4,()=>{if(b.alive&&!b.act&&!b.gone){swapWith(e,b);callout(b,"Not again","#ffe3ea",.95)}P(e,"strike2",.4)}]])}}]},
 websister:{name:"Web Sister",region:4,role:"add",hp:50,r:.45,h:2.35,speed:3.2,mass:.9,gap:[1.5,2.4],keep:[6,9.5],poise:.4,school:"hollow",blurb:"Came to help the family. Is mostly in the way, which is the help.",
  flush:(e,t)=>rain(e,t,{n:2,gap:.4,r:1.4,dmg:8,school:"steel",visual:"spore",sfx:"foeShoot",an:"wind",high:5}),atk:[
   {id:"web",fl:1,w:4,cd:4.4,first:.6,min:1,max:16,when:()=>webs.length<7,go(e,t){act(e,1.9,[[0,()=>{P(e,"wind2",1);sfx("foeCast",e,{vol:.5})}],[.1,()=>across(e,t,{d:2.2,half:3.2})],[.4,()=>across(e,t,{d:-2.2,half:3.2,off:rand(.6,1.2)*(chance(.5)?1:-1)})],[1.05,()=>P(e,"strike2",.5)]])}},
   {id:"needles",w:2.4,min:2,max:12,los:true,cd:3,go:(e,t)=>needles(e,t,3,.9)},
   {id:"away",esc:1,w:5,max:2.2,cd:7,go:e=>shoo(e,{dmg:7,school:"hollow",sfx:"weave",r:2.2,v:10})}]}
});
let honeyN=0;NB.on("roomStart",()=>{honeyN=0});
/* every frame, for what the common mind of the foes does not know */
NB.system("silk",dt=>{silkStep(dt);for(const e of NB.ents){if(!e.foe||!e.alive)continue;
  if(e.type==="hornet"){if(e.dizzy>0&&(e.dizzy-=dt)<=0){e.dizzy=0;P(e,"idle",{loop:true});e.cd=Math.max(e.cd,1.1)}}
  else if(e.type==="porter"){if(e.openT>0)e.openT-=dt;e.open=e.openT>0;if(!e.act&&e.openT>.3)e.openT=.3}}},28);

/* ================= the king ================= */
/* ---- what an eye can see: rays from a point to the first pillar or cocoon, or to the end of the floor ---- */
const rayLen=(x,z,a,max=30)=>{const dx=sin(a),dz=cos(a);let m=max;const R=NB.room;if(!R)return m;for(const o of R.obstacles){if(o.low)continue;
    if(o.r!==undefined){const X=o.x-x,Z=o.z-z,b=X*dx+Z*dz,c=X*X+Z*Z-o.r*o.r,q=b*b-c;if(b>0&&q>0){const t=c<0?0:b-Math.sqrt(q);if(t<m)m=t}}
    else{let t0=0,t1=m;const ux=(o.x-o.hw-x)/(dx||1e-6),vx=(o.x+o.hw-x)/(dx||1e-6),uz=(o.z-o.hd-z)/(dz||1e-6),vz=(o.z+o.hd-z)/(dz||1e-6);t0=Math.max(t0,Math.min(ux,vx),Math.min(uz,vz));t1=Math.min(t1,Math.max(ux,vx),Math.max(uz,vz));if(t0<t1&&t0<m)m=t0}}
  return m};
const lit=(e,h)=>{const d=NB.dist(e,h),a=NB.ang(e,h),w=Math.atan2(h.r*.55,Math.max(.6,d));for(const k of[-w,0,w])if(rayLen(e.x,e.z,a+k)<d-.05)return false;return true};
const NR=168;let sf=null;
const sightFloor=()=>{if(sf)return sf;const g=new T.BufferGeometry(),p=new Float32Array((NR+1)*3),ix=[];for(let i=0;i<NR;i++)ix.push(0,1+i,1+(i+1)%NR);g.setAttribute("position",new T.BufferAttribute(p,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:"#ff3b1e",transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=2;m.visible=false;NB.scene.add(m);return sf={m,p}};
const paintSight=e=>{const{m,p}=sightFloor(),R=NB.room;p[0]=e.x;p[1]=.07;p[2]=e.z;for(let i=0;i<NR;i++){const a=i/NR*TAU,s=sin(a),c=cos(a);let l=rayLen(e.x,e.z,a);l=Math.min(l,((s>0?R.w/2-e.x:R.w/2+e.x)/Math.max(1e-4,abs(s))),((c>0?R.d/2-e.z:R.d/2+e.z)/Math.max(1e-4,abs(c))));while(l>.6&&!C.onFloor(e.x+s*l,e.z+c*l,0))l-=.4;p[3+i*3]=e.x+s*l;p[4+i*3]=.07;p[5+i*3]=e.z+c*l}m.geometry.attributes.position.needsUpdate=true;m.visible=true};
/* cocoons come down on their threads; while they hang here they are as good as a pillar */
let cocs=[];
const dropCocoon=(e,x,z,wait)=>{const o=prop("cocoon",x,z,{h:3.1,y:9}),q={x,z,r:.98,cocoon:true};o.ob=q;cocs.push(o);let t=0;tele(e,{x,z,r:1.2,dur:wait,dmg:4,school:"steel",knock:6});o.ai=(p,dt)=>{t+=dt;p.y=Math.max(0,9*(1-Math.pow(Math.min(1,t/wait),2)));if(t>=wait&&!p.set&&!p.off){p.set=true;NB.room.obstacles.push(q);const h=HERO();if(h)C.collide(h);sfx("stamp",p,{vol:.6});NB.fx.ring(x,z,1.7,{school:"steel",dur:.3});p.model.play("shake",{dur:.3})}};return o};
const liftCocoons=()=>{for(const o of cocs){const i=NB.room.obstacles.indexOf(o.ob);if(i>=0)NB.room.obstacles.splice(i,1);if(o.gone)continue;o.off=true;o.model.play("sink",{dur:.5,hold:true});NB.fx.burst(o.x,1,o.z,{school:"steel",n:10,speed:3,size:.3,up:1});C.after(.5,()=>{if(!o.gone)C.remove(o)})}cocs=[]};
NB.on("roomStart",()=>{cocs=[];if(sf)sf.m.visible=false;if(bm)bm.visible=false});
/* ---- the signature: arms up, a hundred eyes open. Everything he can see is struck ---- */
const stare=e=>{const h=HERO(),D=[0,3.5,3.1,2.8][e.phase],a0=h?NB.ang(e,h):0,L=[];teach("eyes","A hundred eyes. Stand behind something.",3);callout(e,pick(["Look at me.","All of them, please.","Do not blink. I won't."]),"#ffe08a",1.05);
  const near=h?NB.room.obstacles.filter(o=>!o.low&&!o.cocoon&&hyp(o.x-h.x,o.z-h.z)<7).length:0;for(const k of near>1?[.5,-.6]:[.5,-.5,1.7,-1.7]){for(let i=0;i<14;i++){const a=a0+k*(1+rand(-.3,.3)),d=clamp((h?NB.dist(e,h):5)+rand(-2.2,1),e.r+2.4,8),p=inRoom(e.x+sin(a)*d,e.z+cos(a)*d,1.5);if(h&&hyp(p.x-h.x,p.z-h.z)<1.9||wall(p.x,p.z,1)||NB.dist(e,p)<e.r+2||L.some(q=>hyp(q.x-p.x,q.z-p.z)<2.7)||!C.onFloor(p.x+sin(a)*2.2,p.z+cos(a)*2.2,.5))continue;L.push(p);break}}
  for(const p of L)dropCocoon(e,p.x,p.z,.6);let painted=false;const G=e.glare={t:0};
  cast(e,"A Hundred Eyes",D,"radiant",()=>{const p=HERO();sfx("beam",e);NB.render.shake(.6);NB.fx.explode(e.x,e.z,3.4,{school:"radiant",dur:.5});if(p&&p.alive){if(lit(e,p)){C.damage(e,p,24*e.pow,{school:"radiant",kind:"hit",knock:9});C.status(p,"weaken",{dur:3,src:e});for(let i=0;i<3;i++)NB.fx.beam(e.x+rand(-.6,.6),2.6,e.z,p.x+rand(-.2,.2),1,p.z,{school:"radiant",w:.3,dur:.28})}else callout(p,"Not seen","#cfe8dc",1)}},
   {tick(dt){G.t+=dt;if(!painted&&G.t>.64){painted=true;paintSight(e)}if(painted){const k=G.t/D;sf.m.material.opacity=(.16+.3*k)*(k>.8?.75+.25*sin(G.t*38):1)}},stop(){if(sf)sf.m.visible=false;e.glare=null;C.after(e.phase>2?.5:1.1,liftCocoons)}})};
/* ---- two long looks that turn slowly round the hall ---- */
let bm=null;const beamMesh=()=>{if(bm)return bm;bm=new T.Group();const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);g.translate(0,0,.5);for(let i=0;i<2;i++){const q=new T.Group();for(const[w,y,c,o]of[[1.15,.08,"#ff3b1e",.5],[.5,.5,"#ffd640",.75],[.16,.55,"#fffbe0",1]]){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.position.y=y;m.scale.x=w;m.renderOrder=3;m.frustumCulled=false;q.add(m)}bm.add(q)}bm.visible=false;NB.scene.add(bm);return bm};
const looks=(e,t)=>{const h=aimAt(t,e),a0=NB.ang(e,h),dir=chance(.5)?1:-1,off=[a0-dir*.95,a0-dir*.95+PI],W=1.05,D=2.7,v=.95;teach("looks","The two beams turn. Walk with them, or stand behind something.");e.face=a0;
  act(e,W+D+.7,[[0,()=>{P(e,"breath",W);sfx("foeCast",e);for(const a of off)tele(e,{shape:"line",ang:a,len:Math.min(15,rayLen(e.x,e.z,a)),w:1.15,dur:W,dmg:0,school:"radiant"})}],[W,()=>{P(e,"cast",{loop:true});sfx("beam",e);beamMesh().visible=true;for(const q of bm.children)q.position.set(e.x,0,e.z)}],[W+D,()=>{bm.visible=false;P(e,"blow",.4)}]],
   {beams:true,tick(e,a,dt){if(a.t<W||a.t>=W+D)return;const k=a.t-W,p=HERO();bm.children.forEach((q,i)=>{const g=off[i]+dir*v*k*Math.min(1,k*2),l=rayLen(e.x,e.z,g,22);q.rotation.y=g;q.position.x=e.x;q.position.z=e.z;q.scale.z=l;if(p&&p.alive&&!(p.lookT>NB.time)){const X=p.x-e.x,Z=p.z-e.z,u=X*sin(g)+Z*cos(g),s=abs(X*cos(g)-Z*sin(g));if(u>.5&&u<l+p.r&&s<.5+p.r*.5){p.lookT=NB.time+.5;C.damage(e,p,9*e.pow,{school:"radiant",kind:"hit"})}}if(chance(dt*16))NB.fx.burst(e.x+sin(g)*l,.4,e.z+cos(g)*l,{school:"ember",n:4,speed:3,size:.2,up:2})})}})};
const volley=(e,t)=>{const o=rand(TAU),n=e.phase>2?14:15,s=[[0,()=>{P(e,"breath",.9);sfx("foeCast",e)}]];for(let i=0;i<3;i++)s.push([.9+i*.55,()=>{P(e,"blow",.4);sfx("foeShoot",e);orbs(e,n,3,o+i*.2,{speed:5.2,dmg:9,school:"radiant",visual:"orb",r:.3,range:15,y:1})}]);act(e,2.9,s)};
/* ---- tea ---- */
const tea=(e,t)=>{const s=[[0,()=>{P(e,"wind3",.7);callout(e,pick(["Tea?","It is only a little bit deadly.","Mind the dates."]),"#d9f09a",1.05)}]];for(let i=0;i<3;i++)s.push([.62+i*.5,()=>{P(e,i%2?"wind3":"strike3",.4);const h=aimAt(t,e),p=i===1?ahead(h,.55,1.3):inRoom(h.x,h.z,1.3);sfx("heave",e,{vol:.6});lob(e,p.x,p.z,1,{school:"venom",visual:"orb",high:3.6});tele(e,{x:p.x,z:p.z,r:1.9,dur:1,dmg:13,school:"venom",onEnd:q=>{boom(q,{sfx:"splash"});if(e.alive)e.teas=(e.teas||[]).filter(z=>z.t<z.dur).concat(pool(e,q.x,q.z,1.9,5.5,{school:"venom",visual:"field",dmg:4}))}})}]);act(e,3,s,{tick(e,a,dt){face(e,aimAt(t,e),2.6,dt)}})};
/* ---- the feet come out from under the robe, near, then far ---- */
const feet=e=>act(e,3.1,[[0,()=>{P(e,"raise",1);sfx("weave",e,{pitch:.6});tele(e,{r:3.3,dur:1,dmg:15,school:"ember",knock:8,onEnd:q=>{boom(q,{crack:1,shake:.3,sfx:"stamp"})}})}],[.96,()=>P(e,"slam",.4)],[1.35,()=>{P(e,"raise",.85);tele(e,{shape:"ring",inner:3.2,r:6.6,dur:.95,dmg:15,school:"ember",knock:6,onEnd:q=>{ringHit(q,"ember","stamp");for(let i=0;i<10;i++){const a=i/10*TAU;NB.fx.burst(q.x+sin(a)*4.8,.2,q.z+cos(a)*4.8,{school:"ember",n:4,speed:3,size:.22,up:4})}}})}],[2.28,()=>P(e,"slam",.5)]]);
const pair=(e,t,k=1)=>{act(e,2.6,[[0,()=>{e.face=NB.ang(e,aimAt(t,e));cut(e,{an:"wind",dur:.85,len:5.6*k,arc:2.05,dmg:16,knock:8})}],[.82,()=>P(e,"strike",.35)],[1.12,()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1.2);cut(e,{an:"wind2",dur:.75,len:5.6*k,arc:2.05,dmg:16,knock:8,dir:-1})}],[1.84,()=>P(e,"strike2",.4)]],{tick(e,a,dt){if((a.t>.84&&a.t<.98)||(a.t>1.86&&a.t<2))glide(e,e.face,6,dt)}})};
/* ---- a run through the hall, once, twice, three times ---- */
const dash=(e,t,n)=>{const one=k=>{const h=aimAt(t,e),a=NB.ang(e,h),len=clamp(Math.min(reach(e,a),NB.dist(e,h)+4.8),3,16);rush(e,h,{wind:k?.68:.95,time:Math.max(.28,len/24),len,w:2.3,dmg:18,knock:12,school:"ember",anim:"lean",strike:"rush",cry:k?null:"growl",rec:k<n-1?.14:1.15,end(e){if(k<n-1)C.after(.12,()=>{if(e.alive&&!e.stagger&&!e.cast&&e.phase>1&&e.inv<=0&&!e.under)one(k+1)});else P(e,"slam",.5)}})};one(0)};

/* ---- all of him: nine pieces that follow the head along the way it went ---- */
const NC=9,GAP=1.28,TR=260;
const trailAt=(e,d,o)=>{const B=e.way9;let left=d,x=e.x-sin(e.face)*.45,z=e.z-cos(e.face)*.45;for(let i=0;i<B.n;i++){const k=(B.i-i+TR*2)%TR,X=B.x[k],Z=B.z[k],l=hyp(X-x,Z-z);if(l>=left){const q=left/(l||1);o.x=x+(X-x)*q;o.z=z+(Z-z)*q;o.a=l>.001?Math.atan2(x-X,z-Z):null;return true}left-=l;x=X;z=Z}o.x=x;o.z=z;o.a=null;return false};
const tr1={x:0,z:0,a:0};
const startTrail=e=>{e.way9={x:new Float32Array(TR),z:new Float32Array(TR),n:1,i:0};e.way9.x[0]=e.x;e.way9.z[0]=e.z};
const growBody=e=>{startTrail(e);e.coils=[];for(let i=0;i<NC;i++){const id=i===NC-1?"coiltail":"coil",o=prop(id,e.x,e.z,{team:"foe",untargetable:false,trap:true,hp:e.hp,maxHp:e.maxHp,mass:99,r:.85,h:1.3,name:e.name,idx:i,king:e,sink:1});o.model.cc=CC.coil;o.ai=coilAI;o.onDeath=()=>{};e.coils.push(o)}};
const coilAI=(o,dt)=>{const e=o.king;if(!e||e.gone){scrap(o);return}if(!e.alive){if(!o.off){o.off=1;o.team="none";o.untargetable=true;C.after(.12+o.idx*.13,()=>{if(o.gone)return;chips("shell",o.x,.8,o.z,0,PI,14,5,6,1.2,CC.coil);NB.fx.burst(o.x,.7,o.z,{school:"ember",n:12,speed:4,size:.26,up:2});sfx("snap",o,{vol:.5});C.remove(o)})}return}
  o.hp=o.maxHp=Math.max(1,e.hp);const out=trailAt(e,GAP*(o.idx+1)*.98,tr1),x0=o.x,z0=o.z,k=Math.min(1,16*dt);o.x+=(tr1.x-o.x)*k;o.z+=(tr1.z-o.z)*k;if(tr1.a!==null)o.face=NB.turn(o.face,tr1.a,10*dt);
  const v=hyp(o.x-x0,o.z-z0)/Math.max(.001,dt);o.run=damp(o.run||0,v>.6?1:0,10,dt);o.under=e.under;const want=!out||e.under?1:0;o.sink=damp(o.sink,want,want?9:6,dt);o.untargetable=o.sink>.5;
  /* while he runs, his feet do not look where they step */
  if(e.trample&&o.sink<.4){const h=HERO();if(h&&h.alive&&!(h.trodT>NB.time)&&h.dashT<=0&&NB.dist(o,h)<.8+h.r*.6){h.trodT=NB.time+.7;C.damage(e,h,7*e.pow,{school:"ember",kind:"hit",knock:5,from:o})}}};
/* a blow on any piece is a blow on the king, once per blow */
const blowKey=ev=>(ev.ability&&ev.ability.id||ev.kind)+ev.kind;
NB.on("preDamage",ev=>{const t=ev.tgt;if(!t||ev.cancel)return;const e=t.king&&t.idx!==undefined?t.king:t.coils?t:null;if(!e)return;if(t!==e&&(e.inv>0||!e.alive)){ev.cancel=true;return}const k=blowKey(ev);if(e.blowK===k&&NB.time-e.blowT<.12&&e.blowBy!==t.id){ev.cancel=true;return}e.blowK=k;e.blowT=NB.time;e.blowBy=t.id;if(t!==e&&e.stagger)ev.amount*=1.3});
NB.on("damage",ev=>{const t=ev.tgt,e=t.king;if(!e||t.idx===undefined||!e.alive)return;if(NB.target===t)NB.target=e;t.seenT=0;e.hp=Math.max(0,Math.round((e.hp-(ev.dealt||0))*10)/10);t.hp=t.maxHp=Math.max(1,e.hp);if(e.hp<=0)C.kill(e,ev.src,ev)});
NB.on("status",({tgt:t,s})=>{const e=t&&t.king;if(!e||t.idx===undefined)return;t.statuses=[];if(e.alive&&!(e.stK===s.id&&NB.time-e.stT<.12)){e.stK=s.id;e.stT=NB.time;C.status(e,s.id,{dur:s.dur,stacks:s.stacks,power:s.power,src:s.src})}});
/* he winds himself around you. The body holds nobody: walk out over it before it closes */
const wind=(e,t)=>{const h=aimAt(t,e),c=inRoom(h.x,h.z,4.6),R=3.5;teach("coil","He winds round you. Get out before the ring closes.");let a=NB.ang(c,e),d=chance(.5)?1:-1,got=false;act(e,3.3,[[0,()=>{P(e,"rush",{loop:true});sfx("weave",e,{pitch:.7});sfx("growl",e)}],[.35,()=>tele(e,{x:c.x,z:c.z,r:4.1,dur:1.9,dmg:20,school:"ember",onEnd:q=>{boom(q,{crack:1,shake:.7,sfx:"bossSlam"})}})],[1.95,()=>P(e,"raise",.3)],[2.22,()=>P(e,"slam",.6)]],
   {winding:true,tick(e,s,dt){if(s.t>2)return;e.ghost=true;let q=13.5*dt;const D=hyp(e.x-c.x,e.z-c.z);if(!got){const X=c.x+sin(a)*R,Z=c.z+cos(a)*R,l=hyp(X-e.x,Z-e.z);if(l<.4)got=true;else{e.face=NB.turn(e.face,Math.atan2(X-e.x,Z-e.z),20*dt);const m=Math.min(l,q);e.x+=(X-e.x)/l*m;e.z+=(Z-e.z)/l*m;return}}
     a+=d*q/R;const X=c.x+sin(a)*R,Z=c.z+cos(a)*R;e.face=NB.turn(e.face,a+d*PI/2,20*dt);e.x=X;e.z=Z}})};
/* down through the floor and up again under you. He is gone for less than a second */
const under=(e,t,again)=>act(e,2.9,[[0,()=>{P(e,"dive",.5);sfx("trap",e,{pitch:.7});NB.fx.ground(e.x,e.z,2,{school:"steel",dur:2});chips("shell",e.x,.3,e.z,0,PI,10,4,5,1,[S.woodD,S.wood])}],[.38,()=>{e.lk9=NB.lock===e;e.under=true;e.untargetable=true;e.inv=1.2}],
   [.5,()=>{const h=aimAt(t,e),q=ahead(h,.35,1.8),p=C.free(q.x,q.z,e.r);e.up9=p;tele(e,{x:p.x,z:p.z,r:2.7,dur:.95,dmg:19,school:"ember",knock:15,onEnd:z=>{boom(z,{crack:1,shake:.7,sfx:"bossSlam"});chips("shell",z.x,.3,z.z,0,PI,22,6,8,1.3,[S.woodD,S.wood,S.cenL])}})}],
   [.95,()=>{const p=e.up9;if(!p)return;e.x=p.x;e.z=p.z;e.model.root.position.set(p.x,0,p.z);startTrail(e);for(const o of e.coils||[]){o.x=p.x;o.z=p.z;o.sink=1}}],
   [1.42,()=>{e.under=false;e.untargetable=false;e.inv=0;P(e,"rise",.7);if(NB.lock===null&&e.lk9)C.setLock(e)}],[1.7,()=>{if(again&&e.phase>2)e.next=pick(["dash","coil"])}]],{tick(e,a,dt){if(a.t>1.5)face(e,aimAt(t,e),4,dt)}});
/* the eyes along the body look sideways: first every other piece, then the rest */
const flank=e=>{const go1=k=>()=>{const L=(e.coils||[]).filter((o,i)=>i%2===k&&o.sink<.4&&i<NC-1);for(const o of L){o.model.play("wind",{dur:1});for(const s of[-1,1]){const a=o.face+s*PI/2;tele(e,{shape:"line",x:o.x,z:o.z,ang:a,len:Math.min(9,rayLen(o.x,o.z,a)),w:.95,dur:1.05,dmg:0,school:"radiant",onHit(p){if(p.flankT>NB.time)return;p.flankT=NB.time+.4;C.damage(e,p,14*e.pow,{school:"radiant",kind:"hit"})},onEnd:q=>{NB.fx.beam(q.x,.8,q.z,q.x+sin(q.ang)*q.len,.5,q.z+cos(q.ang)*q.len,{school:"radiant",w:.36,dur:.25})}})}}if(L.length)C.after(1.05,()=>{if(e.alive)sfx("beam",e,{vol:.7})})};act(e,2.9,[[0,()=>{P(e,"breath",1);sfx("foeCast",e);go1(0)()}],[1.05,()=>P(e,"blow",.4)],[1.15,()=>{P(e,"breath",.9);go1(1)()}],[2.2,()=>P(e,"blow",.4)]])};
const spread9=e=>{const l=(e.coils||[]).filter(o=>o.sink<.4);return l.length>4&&NB.dist(l[0],l[l.length-1])>3.4};
/* change of body, the old one goes in rags */
const newBody=(e,id,r,o)=>{const m0=e.model;NB.scene.remove(m0.root);m0.dispose();const m=e.model=NB.models.foe(id);NB.scene.add(m.root);m.root.position.set(e.x,0,e.z);m.root.rotation.y=e.face;m.appear(.45);e.r=r;e.h=m.h;Object.assign(e,o);C.collide(e);NB.render.shake(1)};

TYPES.hundredeyes={name:"The Hundred-Eyed Lord",title:"Host of the Yellow Flower Temple",region:4,role:"boss",boss:true,school:"venom",hp:1500,r:1.15,h:4.1,speed:2.8,mass:45,turn:3,accel:5,gap:[1,1.45],pref:[2.4,5],phases:["The robe comes off. So do the lids","There is more of him than the hall was built for"],
  blurb:"Seven years a brother to the spiders, sixty years a host. Nobody has ever finished the cup.",
  flush:(e,h)=>underfoot(e,h,e.phase<2?{lob:"orb",r:1.9,dmg:12,school:"venom",sfx:"splash"}:{drop:"shard",r:1.9,dmg:12,school:"ember",sfx:"slam"}),
  morph(e,n){if(n===2){newBody(e,"hcent",1.35,{speed:4.1,pref:[2,4.6]});chips("petal",e.x,2,e.z,0,PI,46,8,7,2.4,CC.hundredeyes);NB.fx.explode(e.x,e.z,4,{school:"radiant",dur:.6})}
   else{newBody(e,"hlong",1.2,{speed:4.7,pref:[2.6,6.5]});chips("shell",e.x,2,e.z,0,PI,40,8,7,2,CC.hcent);chips("petal",e.x,1,e.z,0,PI,20,7,6,2.2,CC.hundredeyes);NB.fx.explode(e.x,e.z,4.4,{school:"ember",dur:.6});growBody(e)}},
  onPhase(e,n){if(n===2){summon(e,"websister",2);C.after(1.2,()=>{if(e.alive)callout(e,"Sisters! A guest.","#ece2ff",1.1)})}else{e.next=null;if(count("websister")<1)summon(e,"websister",1)}},
  atk:[
   {id:"courtesy",until:1,w:4,max:4.6,go(e,t){callout(e,pick(["Do sit down.","Let me look at you.","You take two dates, yes?"]),"#ffe7b8",1.05);act(e,.75,[[0,()=>P(e,"bow",.7)],[.7,()=>{pair(e,t)}]])}},
   {id:"tea",until:1,w:3.8,cd:7,min:1.5,go:tea},
   {id:"feet",until:2,w:3,cd:8,max:6,go:feet},
   {id:"eyes",cast:true,w:9,cd:21,first:7,go:stare},
   {id:"claws",phase:2,until:2,then:["feet","dash"],w:3.6,max:4.2,go:(e,t)=>pair(e,t,1.02)},
   {id:"looks",phase:2,then:["volley"],w:3.8,cd:13,first:3,go:looks},
   {id:"volley",phase:2,then:["dash"],w:3,cd:9,min:1.5,go:volley},
   {id:"dash",phase:2,then:["flank","claws","volley"],w:3.8,cd:7,min:2.4,go:(e,t)=>dash(e,t,e.phase>2?3:2)},
   {id:"bite",phase:3,then:["dash"],w:3.4,max:3.6,go(e,t){act(e,1.7,[[0,()=>{e.face=NB.ang(e,aimAt(t,e));P(e,"wind",.85);tele(e,{shape:"cone",len:4.8,arc:1.5,dur:.85,dmg:18,school:"venom",knock:9,onEnd:q=>{swipe(q,1);sfx("bite",e)}})}],[.82,()=>P(e,"strike",.45)]],{tick(e,a,dt){if(a.t>.84&&a.t<1)glide(e,e.face,7,dt)}})}},
   {id:"coil",phase:3,then:["under","bite"],w:4,cd:13,first:2,max:9,go:wind},
   {id:"under",phase:3,then:["dash"],w:3.4,cd:10,first:5,go:(e,t)=>under(e,t,true)},
   {id:"flank",phase:3,then:["under"],w:4,cd:9,first:4,when:spread9,go:flank}]};
/* the way he went, and the loose ends when something breaks a trick off */
NB.system("lord",dt=>{for(const e of NB.ents){if(e.type!=="hundredeyes")continue;
  if(bm&&bm.visible&&!(e.alive&&e.act&&e.act.beams))bm.visible=false;if(sf&&sf.m.visible&&!(e.alive&&e.cast))sf.m.visible=false;
  if(!e.alive){if(cocs.length)liftCocoons();continue}
  if(e.under&&!e.act){e.under=false;e.untargetable=false}
  if(e.way9){const B=e.way9,k=B.i;if(hyp(e.x-B.x[k],e.z-B.z[k])>.2){B.i=(k+1)%TR;B.x[B.i]=e.x;B.z[B.i]=e.z;if(B.n<TR)B.n++}e.trample=!!(e.act&&!e.act.winding&&e.ghost&&!e.under)}}},29);

/* ================= his portrait: two eyes politely shut, and the ones on the collar that are not ================= */
addEventListener("DOMContentLoaded",()=>{const U=NB.kit.ui;if(!U||!U.PT)return;const{P2,circ,line,at,mir,face,beastEye,light,steam}=U;
 U.PT.hundredeyes={sc:"venom",c:"#d8b840",f(p,g,r){const Y=["#ffe48c","#d99a2a","#6e4012"],O=["#ffb070","#d0561e","#5c1c0e"];light(g,64,40,60,"#ffd640",.35);
  /* feelers, and a row of feet behind the collar */
  for(const s of[-1,1]){const d="M"+(64+s*7)+" 12C"+(64+s*12)+" -8 "+(64+s*34)+" -10 "+(64+s*48)+" 6C"+(64+s*54)+" 14 "+(64+s*58)+" 26 "+(64+s*56)+" 38";line(g,d,7.4,"#1c0c0c",1);line(g,d,4.2,"#d0561e",1);line(g,d,1.4,"#ffc890",.8)}
  for(const s of[0,1])for(let i=0;i<5;i++)p(at(P2("M52 110C50 70 56 34 70 12C76 40 78 80 76 110Z"),s?128-(12+i*8.4):12+i*8.4,97-i*4.4,.34,(s?-1:1)*(-58+i*9)),O,{n:2,ink:2.4,edge:1});
  p(P2("M-4 128C-2 104 22 94 42 87L86 87C106 94 130 104 132 128Z"),Y,{n:28});p(P2("M38 90L64 122L90 90L103 97L70 128L58 128L25 97Z"),"ink",{n:7,ink:2.6});p(P2("M46 88L64 112L82 88L86 91L64 119L42 91Z"),"cream",{n:3,ink:1.8});
  for(const[x,y,q]of[[14,114,6.4],[31,120,5.2],[97,120,5.2],[114,114,6.4]])beastEye(g,x,y,q,q*.78,"#ffd640",{glow:"#ffb020",look:x<64?1:-1,ly:-.8});for(const x of[4,46,82,124])line(g,"M"+(x-5)+" 123q5 4 10 0",2.2,"#3a2010",.9);
  p(P2("M41 46C36 60 38 78 42 92L36 94C32 76 32 58 38 42Z"),"ink",{n:3,ink:2});p(P2("M87 46C92 60 90 78 86 92L92 94C96 76 96 58 90 42Z"),"ink",{n:3,ink:2});
  face(g,r,p,{skin:"gilt",head:U.GAUNT,noEyes:true,brow:null,mouth:null,age:.8,blush:0});
  for(const s of[-1,1]){const x=64.5+s*10.6;line(g,"M"+(x-7)+" 49q7 6.4 14 0",3,"#1c1010",.98);for(const q of[-4,0,4])line(g,"M"+(x+q)+" "+(52.4-Math.abs(q)*.3)+"l"+q*.25+" 3",1.4,"#1c1010",.85);line(g,"M"+(64+s*5)+" 43Q"+(64+s*14)+" 34 "+(64+s*30)+" 40Q"+(64+s*35)+" 48 "+(64+s*33)+" 58",4,"#1c1218",.97)}
  line(g,"M54 74Q64 78.6 75 72",2.6,"#4a1810",.96);for(const s of[-1,1]){const d="M"+(64+s*3)+" 68.6Q"+(64+s*13)+" 66 "+(64+s*20)+" 74Q"+(64+s*27)+" 84 "+(64+s*24)+" 98";line(g,d,5.4,"#1c0c0c",1);line(g,d,2.8,"#d0561e",1)}p(P2("M60 82L69 82C70 94 67 104 64 110C61 104 59 94 60 82Z"),"ink",{n:2,ink:1.6});
  p(P2("M41 41C38 22 48 14 64 14C80 14 90 22 87 41C80 30 72 27 64 27C56 27 48 30 41 41Z"),"ink",{n:12});p(P2("M52 17C50 6 78 6 76 17L74 23L54 23Z"),"ink",{n:4,ink:2.4});for(const[a,s]of[[-46,.2],[46,.2],[-23,.25],[23,.25],[0,.28]])p(at(P2("M64 10C88 40 88 84 64 112C40 84 40 40 64 10Z"),64+Math.sin(a/57.3)*13,9-Math.cos(a/57.3)*7,s,a),a%46?Y:"gold",{n:2,ink:2,edge:1});line(g,"M40 16L88 13",5,"#1c100c",1);line(g,"M40 16L88 13",2.6,"#a8d060",1);
  /* tea, with two red dates */
  p(P2("M88 98L120 98C120 112 114 122 104 122C94 122 88 112 88 98Z"),"cream",{n:5,ink:2.8});p(circ(104,98,16,5),["#e8ff9a","#a8cc3c","#5c7a1c"],{n:2,ink:2.2});for(const[x,y]of[[99,97],[108,99]])p(circ(x,y,3.6,2.8),"cin",{n:0,ink:1.4});line(g,"M91 107Q104 113 117 107",1.8,"#3f8f73",.9);steam(g,104,92,28)}}});
NB.foes.kingdom(4,{norm:[1,.74,.8],types:["hornet","spinner","porter","needler"],boss:TYPES.hundredeyes?"hundredeyes":"answers",rim:"#ffe6f0",school:"venom",born:"drop",cost:{hornet:.7},cap:{hornet:6,spinner:2},rush:{hornet:"sting"},shot:{spinner:"bobbin",needler:"needles"},shot2:{needler:"seam"},blow:{porter:"toss"},pant:{spinner:"Out of thread",needler:"Threading the needle"}});
})();
