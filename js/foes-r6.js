/* The Eighty-First Trial: foes of Flat-Top Mountain and Lotus Cave. Two boys who minded the furnaces of an old god in heaven, until five of his treasures
   and both of them were missing on the same morning. Four common foes, two kings, one gourd. Built on the kit of foes.js */
"use strict";
(function(){
const K=NB.kit.foes,C=NB.combat,T=THREE;
const{MD,TYPES,CC,PI,TAU,sin,cos,abs,hyp,clamp,damp,lerp,rand,irand,chance,pick,box,cyl,con,sph,ico,tor,lat,seg,path,around,px,pz,grp,mir,pet,strip,fan,walk,swing,robeArm,flame,
  act,runAct,cancel,tele,boom,swipe,sfx,callout,glide,inRoom,wall,go,face,aimAt,ahead,shot,lob,drop,pool,count,summon,cast,chips,rush,swing1,shoo,spear,sight,net,orbs,lane,ringHit,cut,smash,underfoot,prop,scrap,stagger,isFar,nearHero,look,search,orbit,pickAtk}=K;
const P=(e,a,o)=>e.model.play(a,typeof o==="number"?{dur:o}:o),HERO=()=>NB.hero,RG=6,V=new T.Vector3();
const teach=(id,text,n=2)=>{const s=NB.save.seen||(NB.save.seen={});if((s[id]||0)>=n)return;s[id]=(s[id]||0)+1;NB.emit("warn",text)};
const cry=(e,text,color="#ffb08a",k=1.1)=>NB.emit("callout",{ent:e,text,color,k});

/* ================= bodies ================= */
const R={imp:"#5b8fb8",impD:"#35597a",impL:"#a8d4e4",vest:"#cf4630",vestD:"#7c2824",wood:"#6d4630",woodL:"#9a6a42",bone:"#f3e6c8",ink:"#1b1a28",brass:"#e6b24c",brassD:"#96692a",flag:"#f8e2a0",paper:"#f6ecd4",drum:"#f0dcae",
  jade:"#4aa890",jadeD:"#22604f",jadeL:"#a4e0c8",plum:"#8a4a86",plumD:"#4f2850",ochre:"#e0a23c",skinG:"#cfe0b4",skinP:"#e8bfa8",hide:"#a8553a",hideD:"#6c3226",hideL:"#dc9468",stone:"#5e80a4",stoneD:"#3a546e",stoneL:"#92b2cc",grass:"#c89c3a",pine:"#2f6a54",
  fur:"#e8864a",furD:"#a84e28",furL:"#fff0dc",lotus:"#ee8aa8",lotusD:"#a8446a",lotusL:"#ffd0dc",rope:"#ffd35c",
  sil:"#d6e6ff",silM:"#a0b6d8",silD:"#6c7e98",navy:"#3a3e78",navyD:"#1e2046",vio:"#7a5cc0",gold:"#ffe25e",goldM:"#f0bc3c",goldD:"#94641c",hornG:"#fff07c",blade:"#39466e",crim:"#c23028",crimD:"#6e1a1e",skinS:"#cdbfe8",skinO:"#e0744a",skinOD:"#a04628",gourd:"#a82a38",gourdD:"#5e1424",mag:"#f0a0ff",porc:"#f4f8fa",porcB:"#4a7ab4",leaf:"#5fae5a",leafD:"#2f6e3e",hair:"#f4f0ff",hairG:"#5a2a18",cream:"#fbf2de"};
CC.patrolimp=[R.vest,R.imp,R.flag];CC.potimp=[R.cream,R.imp,R.ochre];CC.carefulghost=[R.jade,R.jadeL,R.paper];CC.quickbug=[R.plum,R.ochre,R.gourd];CC.rockcarrier=[R.stone,R.stoneL,R.hide];CC.foxlady=[R.lotus,R.furL,R.fur];CC.silverhorn=[R.sil,R.vio,R.silM];CC.goldhorn=[R.gold,R.crim,R.goldM];

/* a small mountain imp: knock knees, ears like doors, a horn that has not decided yet */
const impLeg=c=>[seg([0,.04,0],[0,-.2,.03],.12,.09,c),seg([0,-.18,.03],[0,-.36,0],.085,.07,R.impL),[box(.2,.1,.32),R.wood,{p:[0,-.41,.06]}]];
const impHead=()=>[[sph(.33,11,8),R.imp,{s:[1.06,.92,.96],grad:.3}],[sph(.2,8,6),R.impL,{p:[0,-.12,.18],s:[1.25,.75,.8]}],[sph(.085,7,5),R.vest,{p:[0,-.03,.34]}],
  ...[-1,1].flatMap(q=>[[sph(.095,8,6),R.paper,{p:[q*.14,.09,.25],glow:.35}],[sph(.045,6,5),R.ink,{p:[q*.13,.085,.335]}],[box(.19,.05,.08),R.impD,{p:[q*.15,.19,.27],r:[0,0,q*.34]}],[pz(pet(.46,.24,.09),q*-1.25),R.imp,{p:[q*.26,.03,-.02],r:[0,q*.35,0]}],[pz(pet(.3,.12,.1),q*-1.25),R.skinP,{p:[q*.3,.035,.02],r:[0,q*.35,0]}],[con(.028,.1,4),R.bone,{p:[q*.1,-.14,.31]}]])];
const impArm=(q,c)=>[seg([0,.03,0],[q*.03,-.22,.05],.1,.075,c),seg([q*.03,-.2,.05],[q*.03,-.36,.1],.07,.06,R.imp),[sph(.09,7,5),R.imp,{p:[q*.03,-.4,.11]}]];
const impPose=(B,s,w)=>{B.body.rx=.08+.16*s.mv;B.body.rz=sin(s.w)*.1*s.mv;B.head.rx=-.02+sin(s.t*2.1)*.06;B.head.rz=sin(s.t*1.4)*.08;B.armL.rx=-.75+w*.3;B.armL.rz=-.3;B.armR.rx=-.7-w*.3;B.armR.rz=.35};
MD.patrolimp={h:1.62,scale:1.12,step:3.3,rim:"#ffe4b4",chip:"fur",bones:()=>({
  legL:{at:[-.15,.46,0],parts:impLeg(R.vestD)},legR:{at:[.15,.46,0],parts:impLeg(R.vestD)},
  body:{at:[0,.44,0],parts:[[lat([[.2,-.06],[.31,.06],[.33,.24],[.25,.46],[.12,.56]],11),R.vest,{grad:.4}],[tor(.31,.045,5,14),R.brass,{p:[0,.06,0],r:[PI/2,0,0]}],[box(.12,.5,.05),R.flag,{p:[0,.26,.29],r:[-.16,0,0]}],[tor(.17,.05,5,10),R.flag,{p:[0,.55,0],r:[PI/2,0,0]}]]},
  drum:{in:"body",at:[0,.2,.44],parts:[[px(cyl(.25,.25,.26,12),PI/2),R.vest,{}],[px(cyl(.215,.215,.29,12),PI/2),R.drum,{glow:.15}],...around(8,a=>[sph(.026,5,4),R.brass,{p:[cos(a)*.25,sin(a)*.25,.115]}]),...around(8,a=>[sph(.026,5,4),R.brass,{p:[cos(a)*.25,sin(a)*.25,-.115]}]),seg([-.2,.14,0],[-.22,.36,-.3],.022,.022,R.wood),seg([.2,.14,0],[.22,.36,-.3],.022,.022,R.wood)]},
  head:{in:"body",at:[0,.74,.04],parts:[...impHead(),[lat([[.34,.0],[.35,.05],[.24,.2],[.07,.3],[0,.31]],10),R.vestD,{p:[0,.12,-.05],r:[-.2,0,0]}],[tor(.33,.035,5,14),R.brass,{p:[0,.14,-.05],r:[PI/2-.2,0,0]}],[con(.06,.24,6),R.bone,{p:[0,.5,-.1]}]]},
  armL:{in:"body",at:[-.27,.42,.04],parts:impArm(-1,R.vest)},armR:{in:"body",at:[.27,.42,.04],parts:impArm(1,R.vest)},
  stick:{in:"armR",at:[.03,-.42,.13],parts:[seg([0,-.12,0],[0,.62,0],.035,.05,R.woodL),[sph(.13,8,6),R.vestD,{p:[0,.66,0]}],[tor(.09,.03,4,9),R.brass,{p:[0,.55,0],r:[PI/2,0,0]}]]},
  flag:{in:"body",at:[-.1,.2,-.26],parts:[seg([0,-.2,0],[0,1.55,0],.03,.026,R.wood),[con(.055,.18,5),R.brass,{p:[0,1.64,0]}],[strip([[0,1.2,0],[.34,1.24,-.1],[.68,1.14,.04],[1.05,1.1,-.06]],.66,.1,[0,1,0],16,.022),R.flag,{glow:.18}],[strip([[0,1.2,.0],[.34,1.24,-.1],[.68,1.14,.04],[1.02,1.1,-.06]],.2,.03,[0,1,0],16,.04),R.vest]]}}),
 sock:{weapon:["stick",[0,.6,0]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.35]]},
 pose(B,s){const w=walk(B,s,.95);impPose(B,s,w);B.stick.rx=.55;B.flag.rx=-.28-.2*s.mv;B.flag.rz=.12+sin(s.t*2.4)*.05;B.flag.ry=-.5+sin(s.t*3.1)*.12;
   /* walks in time to his own drum */
   if(s.a==="idle"&&s.mv<.2){const b=Math.max(0,sin(s.t*5));B.armR.rx=-1.0-b*.5;B.armR.rz=-.3;B.stick.rx=1.5+b*.3}
   if(s.a==="wind"){B.rig.py-=.08;B.body.ry=-.75;B.body.rx=.02;B.armR.rx=-2.6;B.armR.rz=.5;B.stick.rx=-.2;B.armL.rx=-1.2;B.head.ry=.6}
   if(s.a==="strike"){s.q=36;B.body.ry=.65;B.body.rx=.4;B.armR.rx=-.9;B.armR.rz=-.4;B.stick.rx=1.7;B.legL.rx=-.8;B.legR.rx=.6;B.rig.pz=.25*swing(s.k)}
   if(s.a==="wind2"){B.rig.py-=.16;B.rig.pz=-.24;B.body.rx=.42;B.armL.rx=.7;B.armR.rx=.6;B.head.rx=-.4;B.flag.rx=.55;B.flag.ry=0;B.flag.rz=sin(s.t*34)*.05;B.legL.rx=-.6;B.legR.rx=.5}
   if(s.a==="strike2"){s.q=30;const g=s.t*34;B.rig.py+=abs(sin(g))*.12;B.body.rx=.62;B.flag.rx=.9;B.flag.ry=0;B.armL.rx=1.1;B.armR.rx=1.1;B.legL.rx=sin(g)*1.1;B.legR.rx=-sin(g)*1.1;B.head.rx=-.5}
   if(s.a==="wind3"){B.body.rx=-.3;B.armL.rx=-2.7;B.armL.rz=.2;B.head.rx=-.3;B.flag.pz=.3;B.flag.py=.5;B.flag.rx=.35;B.armR.rx=-1}
   if(s.a==="strike3"){s.q=32;B.body.rx=.5;B.armL.rx=-1;B.armL.rz=.1;B.flag.s=.01}
   if(s.a==="cast"){const b=s.t*13,l=Math.max(0,sin(b)),r=Math.max(0,-sin(b));B.rig.py+=l*.12+r*.12;B.body.rx=-.12;B.armR.rx=-1-r*1.1;B.armR.rz=-.35;B.stick.rx=1.5;B.armL.rx=-1-l*1.1;B.armL.rz=.35;B.head.rx=-.25+l*.2;B.head.rz=sin(b*.5)*.25;B.legL.rx=-l*.9;B.legR.rx=-r*.9;B.drum.s=1+.1*(l+r)}}};
/* kitchen help. The pot is the uniform */
MD.potimp={h:1.45,scale:1.02,step:3.5,region:RG,rim:"#ffe9c8",chip:"fur",bones:()=>({
  legL:{at:[-.14,.46,0],parts:impLeg(R.imp)},legR:{at:[.14,.46,0],parts:impLeg(R.imp)},
  body:{at:[0,.44,0],parts:[[lat([[.18,-.06],[.3,.04],[.31,.22],[.22,.44],[.12,.52]],11),R.imp,{grad:.4}],[lat([[.33,-.1],[.335,.04],[.33,.24],[.2,.42]],11),R.cream,{p:[0,0,.03],s:[.92,1,1]}],[tor(.31,.03,5,12),R.vest,{p:[0,.16,.02],r:[PI/2,0,0]}],[box(.16,.14,.05),R.vest,{p:[0,.0,.35]}]]},
  head:{in:"body",at:[0,.68,.04],parts:[...impHead(),[lat([[.3,0],[.4,.03],[.42,.3],[.39,.34],[.36,.32]],12),R.stoneD,{p:[0,.17,-.04],r:[-.14,0,0]}],[cyl(.36,.36,.03,12),R.ochre,{p:[0,.44,-.08],r:[-.14,0,0],glow:.4}],...[-1,1].map(q=>[tor(.08,.025,5,9),R.brass,{p:[q*.42,.42,-.08],r:[0,0,0]}]),[sph(.07,6,5),R.leaf,{p:[.1,.48,0]}],[sph(.06,6,5),R.vest,{p:[-.14,.47,-.12]}],[sph(.06,6,5),R.furL,{p:[.02,.47,-.2]}]]},
  armL:{in:"body",at:[-.25,.4,.04],parts:impArm(-1,R.imp)},armR:{in:"body",at:[.25,.4,.04],parts:impArm(1,R.imp)},
  stick:{in:"armR",at:[.03,-.42,.13],parts:[seg([0,-.14,0],[0,.62,0],.03,.03,R.woodL),[lat([[.02,0],[.13,.03],[.17,.12],[.15,.13]],9),R.brass,{p:[0,.62,.12],r:[.5,0,0]}]]}}),
 sock:{weapon:["stick",[0,.7,.1]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.35]]},
 pose(B,s){const w=walk(B,s,1);impPose(B,s,w);B.stick.rx=.6;B.armL.rx=-2.7;B.armL.rz=-.35;
   if(s.a==="wind"){B.body.ry=-.7;B.armR.rx=-2.5;B.armR.rz=.4;B.stick.rx=-.2;B.head.ry=.5}
   if(s.a==="strike"){s.q=36;B.body.ry=.6;B.body.rx=.4;B.armR.rx=-.9;B.armR.rz=-.3;B.stick.rx=1.6;B.rig.pz=.2*swing(s.k)}
   if(s.a==="wind2"||s.a==="cast"){B.rig.py-=.12;B.body.rx=-.25;B.armL.rx=-2.8;B.armR.rx=-2.8;B.armR.rz=.3;B.stick.rx=0;B.head.rx=-.2;B.head.rz=sin(s.t*26)*.06}
   if(s.a==="strike2"){s.q=34;B.body.rx=.75;B.head.rx=.6;B.armL.rx=-1.6;B.armR.rx=-1.6}}};

/* the careful one: tall, thin, and a list for everything. He holds the bottle with both hands */
const bottle=k=>[[lat([[0,0],[.13*k,.01*k],[.2*k,.16*k],[.19*k,.3*k],[.075*k,.46*k],[.06*k,.6*k],[.1*k,.66*k],[.07*k,.665*k]],12),R.porc,{glow:.25}],[tor(.195*k,.018*k,4,12),R.porcB,{p:[0,.2*k,0],r:[PI/2,0,0]}],[tor(.075*k,.02*k,4,10),R.porcB,{p:[0,.48*k,0],r:[PI/2,0,0]}]];
const gourdG=(k,c=R.gourd,g=0)=>[[lat([[0,0],[.2*k,.02*k],[.33*k,.16*k],[.34*k,.34*k],[.22*k,.52*k],[.13*k,.6*k],[.19*k,.72*k],[.2*k,.84*k],[.11*k,.97*k],[.06*k,1.02*k],[.05*k,1.1*k]],14),c,{grad:.3,glow:g}],[tor(.14*k,.035*k,5,12),R.gold,{p:[0,.605*k,0],r:[PI/2,0,0],glow:.3}],[tor(.345*k,.018*k,4,16),R.gold,{p:[0,.27*k,0],r:[PI/2,0,0],glow:.3}],[tor(.06*k,.022*k,4,9),R.gold,{p:[0,1.09*k,0],r:[PI/2,0,0],glow:.4}]];
MD.carefulghost={h:2.05,step:2.7,rim:"#e4ffe8",chip:"petal",bones:()=>({
  legL:{at:[-.11,.4,0],parts:[seg([0,.04,0],[0,-.3,.02],.07,.06,R.skinG),[box(.14,.09,.34),R.ink,{p:[0,-.35,.06]}]]},legR:{at:[.11,.4,0],parts:[seg([0,.04,0],[0,-.3,.02],.07,.06,R.skinG),[box(.14,.09,.34),R.ink,{p:[0,-.35,.06]}]]},
  body:{at:[0,.42,0],parts:[[lat([[.4,-.26],[.41,-.2],[.27,.25],[.21,.62],[.24,.82],[.1,.98]],11),R.jade,{grad:.5}],[tor(.4,.035,5,14),R.jadeL,{p:[0,-.21,0],r:[PI/2,0,0]}],[tor(.245,.05,5,12),R.plumD,{p:[0,.3,0],r:[PI/2,0,0]}],[strip([[.1,.96,.1],[0,.6,.24],[-.02,.1,.33],[0,-.2,.42]],.12,.14,[1,0,0],12,.02),R.jadeL],
    ...[0,1,2].map(i=>[box(.22,.05,.28),i%2?R.paper:R.vestD,{p:[.3,.08+i*.055,-.02],r:[0,i*.2,0]}]),seg([.2,.36,0],[.3,.12,0],.015,.015,R.brass)]},
  head:{in:"body",at:[0,1.16,.03],parts:[[sph(.22,10,8),R.skinG,{s:[.86,1.2,.92],grad:.25}],seg([0,.02,.18],[0,-.06,.4],.05,.035,R.skinG),...[-1,1].flatMap(q=>[[tor(.075,.016,5,12),R.brass,{p:[q*.095,.05,.2]}],[sph(.055,7,5),R.paper,{p:[q*.095,.05,.17],glow:.4}],[sph(.022,5,4),R.ink,{p:[q*.09,.04,.225]}],[strip([[q*.03,-.1,.22],[q*.14,-.14,.24],[q*.2,-.36,.2]],.035,.01,[0,0,1],8),R.ink]]),
    [cyl(.17,.2,.34,9),R.jadeD,{p:[0,.38,-.02]}],[box(.5,.05,.09),R.jadeD,{p:[0,.5,-.1]}],[box(.12,.12,.04),R.jadeL,{p:[0,.32,.18]}],...[-1,1].map(q=>[strip([[q*.24,.5,-.1],[q*.34,.36,-.14],[q*.34,.02,-.14]],.07,.09,[1,0,0],8),R.jadeL])]},
  armL:{in:"body",at:[-.24,.78,.04],parts:robeArm(R.jade,R.jadeL,R.skinG,.78)},armR:{in:"body",at:[.24,.78,.04],parts:robeArm(R.jade,R.jadeL,R.skinG,.78)},
  jar:{in:"armR",at:[-.04,-.52,.1],parts:bottle(.92)}}),
 sock:{weapon:["jar",[0,.6,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.08,.25]]},
 pose(B,s){const w=walk(B,s,.6);B.body.rx=.14+.05*s.mv;B.body.rz=sin(s.w)*.03*s.mv;B.head.rx=.12+sin(s.t*1.2)*.05;B.head.ry=sin(s.t*.8)*.3*(1-s.mv);B.armR.rx=-1.15;B.armR.rz=-.42;B.jar.rx=1.05;B.jar.rz=.3;B.armL.rx=-1.15;B.armL.rz=.42;
   if(s.a==="wind"){B.body.rx=-.06;B.armR.rx=-1.75;B.armR.rz=-.1;B.jar.rx=2.9;B.jar.rz=0;B.armL.rx=-.9;B.armL.rz=.6;B.head.rx=.1;B.jar.s=1+.15*sin(s.t*24)}
   if(s.a==="strike"){s.q=30;B.body.rx=.2;B.rig.pz=-.12*swing(s.k);B.armR.rx=-1.5;B.armR.rz=0;B.jar.rx=3.1;B.jar.rz=0;B.armL.rx=-.6}
   if(s.a==="wind2"){B.rig.py-=.1;B.body.rx=.3;B.armR.rx=-.7;B.armL.rx=-.7;B.head.rx=-.1;B.jar.rx=.7}
   if(s.a==="strike2"){s.q=26;const f=sin(Math.min(1,s.k)*PI);B.rig.py+=f*.7;B.body.rx=-.2;B.armR.rx=-1.9;B.armL.rx=-2.4;B.armL.rz=-.5;B.legL.rx=-.8;B.legR.rx=.4}
   if(s.a==="wind3"){B.body.rx=-.22;B.armR.rx=-2.7;B.armR.rz=-.3;B.armL.rx=-2.7;B.armL.rz=.3;B.jar.rx=2.7;B.head.rx=-.35}
   if(s.a==="strike3"){s.q=30;B.body.rx=.5;B.armR.rx=-1.2;B.armL.rx=-1.2;B.jar.rx=2.6}
   if(s.a==="cast"){B.body.rx=.02;B.armL.rx=-1.9;B.armL.rz=.35;B.armR.rx=-1.4;B.jar.rx=1.4;B.head.rx=.25+sin(s.t*9)*.08}}};
/* the quick one: all eyes and feelers, and a gourd as big as he is */
MD.quickbug={h:1.4,step:4.2,rim:"#ffe0b8",chip:"petal",bones:()=>({
  legL:{at:[-.16,.36,0],parts:[seg([0,.04,0],[-.05,-.16,.05],.06,.045,R.plumD),seg([-.05,-.15,.05],[0,-.32,0],.045,.03,R.plumD),[sph(.075,6,5),R.ochre,{p:[0,-.32,.05],s:[1,.6,1.5]}]]},legR:{at:[.16,.36,0],parts:[seg([0,.04,0],[.05,-.16,.05],.06,.045,R.plumD),seg([.05,-.15,.05],[0,-.32,0],.045,.03,R.plumD),[sph(.075,6,5),R.ochre,{p:[0,-.32,.05],s:[1,.6,1.5]}]]},
  body:{at:[0,.36,0],parts:[[lat([[.12,-.1],[.27,.02],[.28,.18],[.2,.36],[.12,.44]],10),R.plum,{grad:.4}],[tor(.265,.04,5,12),R.ochre,{p:[0,.08,0],r:[PI/2,0,0]}],[tor(.23,.035,5,12),R.ochre,{p:[0,.26,0],r:[PI/2,0,0]}],[strip([[-.2,.4,.08],[0,.24,.26],[.22,.06,.12]],.08,.08,[0,1,0],10,.02),R.rope]]},
  pack:{in:"body",at:[0,.1,-.34],parts:grp(gourdG(.92),[0,-.12,0],[-.2,0,0])},
  head:{in:"body",at:[0,.62,.06],parts:[[sph(.3,11,8),R.ochre,{s:[1.1,.9,.95],grad:.25}],[box(.2,.03,.04),R.plumD,{p:[0,-.12,.27]}],...[-1,1].flatMap(q=>[[sph(.17,9,7),R.plumD,{p:[q*.2,.08,.13]}],[sph(.145,9,7),R.paper,{p:[q*.21,.09,.18],glow:.6}],[sph(.055,6,5),R.ink,{p:[q*.21,.08,.315]}],seg([q*.09,.24,.06],[q*.2,.5,.12],.02,.015,R.plumD),seg([q*.2,.5,.12],[q*.34,.6,.26],.015,.012,R.plumD),[sph(.05,6,5),R.vest,{p:[q*.34,.6,.26],glow:.5}]])]},
  armL:{in:"body",at:[-.22,.34,.06],parts:[seg([0,.03,0],[-.04,-.3,.08],.05,.04,R.plumD),[sph(.07,6,5),R.ochre,{p:[-.04,-.33,.09]}]]},armR:{in:"body",at:[.22,.34,.06],parts:[seg([0,.03,0],[.04,-.3,.08],.05,.04,R.plumD),[sph(.07,6,5),R.ochre,{p:[.04,-.33,.09]}]]}}),
 sock:{weapon:["armR",[.04,-.4,.1]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.28]]},
 pose(B,s){const w=walk(B,s,1.1),j=sin(s.t*7);B.rig.py+=abs(sin(s.t*4.5))*.05*(1-s.mv);B.body.rx=.1+.2*s.mv;B.head.ry=Math.round(sin(s.t*1.7)*1.5)*.3*(1-s.mv);B.head.rz=sin(s.t*2.2)*.1;B.armL.rx=-.8+w*.4+j*.05;B.armL.rz=-.25;B.armR.rx=-.8-w*.4-j*.05;B.armR.rz=.25;B.pack.rz=sin(s.w)*.16*s.mv;
   if(s.a==="wind"){B.body.ry=-.7;B.armR.rx=-2.7;B.armR.rz=.3;B.armL.rx=-1.5;B.head.ry=.6}
   if(s.a==="strike"){s.q=38;B.body.ry=.5;B.body.rx=.35;B.armR.rx=-1;B.armR.rz=-.3}
   if(s.a==="wind2"){B.rig.py-=.14;B.body.rx=.35;B.armL.rx=.8;B.armR.rx=.8;B.head.rx=-.3}
   if(s.a==="strike2"){s.q=26;const f=sin(Math.min(1,s.k)*PI);B.rig.py+=f*1.1;B.rig.rx=-s.k*TAU;B.rig.rxRaw=1;B.legL.rx=-1.2;B.legR.rx=-1.2;B.armL.rx=-1.8;B.armR.rx=-1.8}
   if(s.a==="wind3"){B.body.rx=-.2;B.pack.pz=.34;B.pack.py=.62;B.pack.rx=-.2;B.armL.rx=-2.9;B.armR.rx=-2.9;B.head.rx=.2}
   if(s.a==="strike3"){s.q=34;B.body.rx=.5;B.pack.s=.01;B.armL.rx=-1.3;B.armR.rx=-1.3}
   if(s.a==="cast"){B.rig.py+=abs(sin(s.t*12))*.14;B.armL.rx=-2.6+j*.2;B.armR.rx=-2.6-j*.2}}};

/* moves mountains for a living, one slice at a time. The tree came with it */
const rock6=(r,c,p,s=1,a=0)=>[ico(r,0),c,{p,s,r:[a,a*1.7,0],grad:.35}];
const mesaTop=(k,c=R.stone)=>[[lat([[.0,0],[.62*k,.0],[.5*k,.18*k],[.6*k,.3*k],[.46*k,.44*k],[.64*k,.6*k],[.78*k,.66*k],[.76*k,.8*k],[0,.82*k]],8),c,{grad:.5}],[cyl(.74*k,.79*k,.1*k,8),R.grass,{p:[0,.84*k,0]}],...around(6,(a,i)=>[con(.05*k,.16*k,4),i%2?R.grass:R.ochre,{p:[sin(a)*.5*k,.95*k,cos(a)*.5*k]}])];
const pineT=(k,p)=>grp([...path([[0,0,0],[.06,.3,0],[-.06,.62,.02],[.1,.92,0]],.07,.035,R.wood),[sph(.3,8,5),R.pine,{p:[.26,.62,0],s:[1.1,.38,.85],grad:.4}],[sph(.28,8,5),R.pine,{p:[-.3,.8,.04],s:[1.1,.38,.85],grad:.4}],[sph(.3,8,5),"#3c7a5c",{p:[.12,1.0,0],s:[1.15,.42,.9],grad:.4}]],p,[0,0,0],k);
MD.rockcarrier={h:2.35,step:1.9,rim:"#dcecff",chip:"clay",bones:()=>({
  legL:{at:[-.36,.62,0],parts:[seg([0,.08,0],[0,-.32,.04],.27,.2,R.hide),[tor(.2,.05,5,11),R.bone,{p:[0,-.3,.04],r:[PI/2,0,0]}],[box(.4,.24,.52),R.hideD,{p:[0,-.5,.1]}]]},legR:{at:[.36,.62,0],parts:[seg([0,.08,0],[0,-.32,.04],.27,.2,R.hide),[tor(.2,.05,5,11),R.bone,{p:[0,-.3,.04],r:[PI/2,0,0]}],[box(.4,.24,.52),R.hideD,{p:[0,-.5,.1]}]]},
  body:{at:[0,.62,0],parts:[[sph(.64,12,9),R.hide,{p:[0,.34,.04],s:[1.05,.95,.9],grad:.4}],[sph(.5,10,8),R.hideL,{p:[0,.24,.26],s:[.95,.95,.75]}],[lat([[.66,-.2],[.68,-.08],[.6,.12]],12),R.stoneD,{}],[box(.4,.36,.08),R.grass,{p:[0,-.14,.6],r:[-.1,0,0]}],[strip([[-.5,.86,.1],[-.34,.5,.52],[-.1,.1,.62]],.13,.13,[1,0,0],10,.04),R.rope],[strip([[.5,.86,.1],[.34,.5,.52],[.1,.1,.62]],.13,.13,[1,0,0],10,.04),R.rope]]},
  load:{in:"body",at:[0,.62,-.42],parts:[...grp(mesaTop(1.12),[0,.0,0],[-.18,.3,0]),...pineT(.86,[.18,.92,-.12])]},
  head:{in:"body",at:[0,.72,.5],parts:[[sph(.32,10,8),R.hide,{s:[1.1,.95,1],grad:.3}],[box(.46,.2,.24),R.hideL,{p:[0,-.16,.18]}],[sph(.1,7,5),R.hideD,{p:[0,.0,.33],s:[1.3,.8,.8]}],[box(.5,.1,.14),R.hideD,{p:[0,.14,.24],r:[.2,0,0]}],...[-1,1].flatMap(q=>[[sph(.055,6,5),R.flag,{p:[q*.14,.05,.29],glow:1.2}],[con(.055,.24,5),R.bone,{p:[q*.15,-.06,.31],r:[-.1,0,0]}],[pz(pet(.24,.16,.08),q*-1.1),R.hide,{p:[q*.28,.08,0]}],seg([q*.18,.22,.02],[q*.3,.42,.04],.07,.03,R.bone)]),[sph(.26,8,6),R.ink,{p:[0,.16,-.08],s:[1.1,.8,1]}]]},
  armL:{in:"body",at:[-.62,.56,.12],parts:[seg([0,.08,0],[-.1,-.42,.06],.24,.18,R.hide),seg([-.1,-.4,.06],[-.06,-.78,.16],.2,.17,R.hideL),[box(.34,.28,.34),R.hide,{p:[-.06,-.92,.2]}],...[-.1,0,.1].map(x=>[sph(.075,6,5),R.hideD,{p:[-.06+x,-1.02,.36]}])]},
  armR:{in:"body",at:[.62,.56,.12],parts:[seg([0,.08,0],[.1,-.42,.06],.24,.18,R.hide),seg([.1,-.4,.06],[.06,-.78,.16],.2,.17,R.hideL),[box(.34,.28,.34),R.hide,{p:[.06,-.92,.2]}],...[-.1,0,.1].map(x=>[sph(.075,6,5),R.hideD,{p:[.06+x,-1.02,.36]}])]},
  rock:{in:"body",at:[0,.62,.9],hide:true,parts:[rock6(.5,R.stone,[0,0,0],[1,.88,.95],.4),rock6(.26,R.stoneL,[.2,.28,.1],1,1),[sph(.2,6,4),R.grass,{p:[-.12,.4,0],s:[1.4,.4,1.2]}]]}}),
 sock:{weapon:["rock",[0,0,0]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.35]]},
 pose(B,s,e){const w=walk(B,s,.5),off=e.unload>0;B.load.s=off?.01:1;B.rock.s=.01;B.body.rx=(off?.02:.26)+.08*s.mv;B.body.rz=sin(s.w)*.08*s.mv;B.head.rx=-.2+sin(s.t*1.4)*.04;B.armL.rx=-.5+w*.35;B.armL.rz=-.12;B.armR.rx=-.5-w*.35;B.armR.rz=.12;B.load.rz=sin(s.w)*.07*s.mv;
   if(s.a==="wind"){B.rig.py-=.06;B.body.rx=-.18;B.armL.rx=-2.75;B.armL.rz=.12;B.armR.rx=-2.75;B.armR.rz=-.12;B.rock.s=Math.min(1,s.k*3);B.rock.py=1.12;B.rock.pz=-.35;B.head.rx=-.1}
   if(s.a==="strike"){s.q=34;B.body.rx=.72;B.armL.rx=-1.1;B.armR.rx=-1.1;B.rock.s=.01;B.head.rx=-.4;B.rig.pz=.2*swing(s.k)}
   if(s.a==="wind2"){const j=sin(s.t*38)*.05;B.rig.py-=.22;B.body.rx=.5;B.body.rz=j;B.load.rz=j*2.4;B.load.py=.05+abs(j);B.armL.rx=-.2;B.armL.rz=-.6;B.armR.rx=-.2;B.armR.rz=.6;B.head.rx=.1;B.legL.rx=-.5;B.legR.rx=-.5;B.legL.rz=-.2;B.legR.rz=.2}
   if(s.a==="strike2"){s.q=30;B.body.rx=-.2;B.armL.rx=-1.5;B.armL.rz=-1.3;B.armR.rx=-1.5;B.armR.rz=1.3;B.load.s=.01;B.head.rx=-.3}
   if(s.a==="wind3"){B.rig.py-=.12;B.rig.pz=-.25;B.body.rx=.62;B.head.rx=-.35;B.armL.rx=.4;B.armR.rx=.4;B.legL.rx=-.4;B.legR.rx=.5}
   if(s.a==="strike3"){s.q=26;const g=s.t*20;B.body.rx=.78;B.rig.py+=abs(sin(g))*.12;B.legL.rx=sin(g)*.8;B.legR.rx=-sin(g)*.8;B.armL.rx=-1.3;B.armR.rx=-1.3;B.head.rx=-.5}
   if(s.a==="cast"){B.body.rx=-.05;B.armL.rx=-1.6;B.armR.rx=-1.6}}};

/* somebody's mother. Three tails, one rope, and no son of hers would ever do such a thing */
const foxTail=(x,y,l,q)=>[...path([[0,0,0],[x*.5,y*.35,-l*.4],[x,y*.8,-l*.62],[x*1.15,y*1.25,-l*.5]],.09,.2,R.fur,{},9),[sph(.24,9,7),R.fur,{p:[x*1.0,y*.86,-l*.62],s:[1,1.35,1]}],[sph(.2,9,7),R.furL,{p:[x*1.16,y*1.3,-l*.5],s:[.95,1.5,.95],r:[0,0,q*-.3]}]];
MD.foxlady={h:2.1,step:2.5,rim:"#ffe0ea",chip:"petal",bones:()=>({
  body:{at:[0,0,0],parts:[[lat([[.62,.02],[.66,.08],[.44,.5],[.25,.92],[.27,1.12],[.31,1.3],[.12,1.46]],13),R.lotus,{grad:.5}],[tor(.64,.045,5,18),R.lotusD,{p:[0,.08,0],r:[PI/2,0,0]}],...around(9,(a,i)=>[px(pet(.36,.26,.06),2.62),i%2?R.lotusL:R.lotus,{p:[sin(a)*.47,.5,cos(a)*.47],r:[0,a,0],grad:.4}]),[lat([[.29,.86],[.31,.94],[.27,1.02]],12),R.lotusD],[tor(.1,.035,5,10),R.rope,{p:[0,.94,.3]}],[strip([[0,.92,.3],[.06,.6,.42],[.02,.2,.6]],.1,.13,[1,0,0],10),R.rope],[lat([[.33,1.2],[.36,1.27],[.24,1.42],[.13,1.48]],12),R.furL]]},
  tail:{in:"body",at:[0,.62,-.26],parts:[...foxTail(-.62,.72,1.15,-1),...foxTail(0,1.05,1.2,0),...foxTail(.62,.72,1.15,1)]},
  head:{in:"body",at:[0,1.66,.05],parts:[[sph(.24,10,8),R.fur,{s:[1.05,1,.95],grad:.2}],[sph(.18,9,7),R.furL,{p:[0,-.06,.1],s:[1.1,.8,.9]}],[px(con(.095,.3,8),PI/2),R.furL,{p:[0,-.05,.3]}],[sph(.035,6,5),R.ink,{p:[0,-.04,.45]}],...[-1,1].flatMap(q=>[[box(.1,.024,.03),R.ink,{p:[q*.1,.05,.22],r:[0,q*.4,q*.35]}],[sph(.026,5,4),R.vest,{p:[q*.15,.0,.19]}],[con(.1,.32,5),R.fur,{p:[q*.16,.3,-.02],r:[-.1,0,q*-.2]}],[con(.055,.2,5),R.lotusL,{p:[q*.16,.28,.035],r:[-.1,0,q*-.2]}]]),[sph(.17,8,6),R.ink,{p:[0,.24,-.12],s:[1.1,.9,1]}],[sph(.12,8,6),R.ink,{p:[0,.4,-.16]}],...grp(fan(5,.2,-1.1,1.1,.12,R.lotus,R.lotusL),[.18,.22,-.06]),seg([-.24,.34,-.16],[.26,.44,-.16],.014,.014,R.gold)]},
  armL:{in:"body",at:[-.29,1.24,.03],parts:robeArm(R.lotus,R.lotusD,R.furL,.92)},armR:{in:"body",at:[.29,1.24,.03],parts:robeArm(R.lotus,R.lotusD,R.furL,.92)},
  coil:{in:"armR",at:[0,-.62,.1],parts:[[tor(.2,.04,6,16),R.rope,{r:[0,.3,0],glow:.6}],[tor(.19,.038,6,16),R.rope,{r:[.35,-.3,0],glow:.6}],[tor(.21,.034,6,16),R.gold,{r:[-.3,0,.2],glow:.6}]]}}),
 sock:{weapon:["coil",[0,-.1,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.06,.4]]},
 pose(B,s){const sw=sin(s.t*1.6);B.rig.py+=.05+sin(s.t*2)*.02+abs(sin(s.w))*.04*s.mv;B.body.rx=.04+.12*s.mv;B.body.rz=sin(s.w)*.05*s.mv+sw*.02;B.head.rx=.04+sin(s.t*1.3)*.04;B.head.rz=sw*.08;B.tail.rx=.05+sin(s.t*1.8)*.08-.25*s.mv;B.tail.ry=sin(s.t*1.2)*.25;B.armL.rx=-1.0+sw*.04;B.armL.rz=.35;B.armR.rx=-.85;B.armR.rz=.3;B.coil.rx=.6;
   if(s.a==="wind"){B.body.ry=-.55;B.armR.rx=-2.7;B.armR.rz=.4;B.coil.ry=s.t*22;B.coil.ryRaw=1;B.coil.rx=2.6;B.coil.s=1.5;B.armL.rx=-1.4;B.armL.rz=0;B.head.ry=.5}
   if(s.a==="strike"){s.q=32;B.body.ry=.4;B.body.rx=.25;B.armR.rx=-1.4;B.armR.rz=-.2;B.coil.s=.5;B.tail.rx=-.2}
   if(s.a==="wind2"){B.rig.py-=.12;B.body.rx=.25;B.tail.rx=.7;B.tail.ry=0;B.tail.s=1.2;B.armL.rx=-.5;B.armL.rz=-.7;B.armR.rx=-.5;B.armR.rz=.7}
   if(s.a==="strike2"){s.q=30;const f=sin(Math.min(1,s.k)*PI);B.rig.py+=f*.9;B.body.ry=s.k*TAU;B.body.ryRaw=1;B.tail.rx=-.6;B.tail.s=1.3;B.armL.rx=-1.5;B.armL.rz=-1.2;B.armR.rx=-1.5;B.armR.rz=1.2}
   if(s.a==="wind3"){B.body.rx=-.14;B.armL.rx=-2.3;B.armL.rz=-.5;B.armR.rx=-2.3;B.armR.rz=.5;B.tail.rx=.5;B.tail.s=1.12;B.coil.s=1.4;B.coil.ry=s.t*14;B.coil.ryRaw=1;B.head.rx=-.2}
   if(s.a==="strike3"){s.q=30;B.body.rx=.3;B.armL.rx=-1.3;B.armL.rz=.6;B.armR.rx=-1.3;B.armR.rz=-.6;B.coil.s=.6}
   if(s.a==="cast"){B.body.rx=-.1;B.armL.rx=-1.9+sw*.1;B.armL.rz=-.7;B.armR.rx=-1.9-sw*.1;B.armR.rz=.7;B.coil.ry=s.t*9;B.coil.ryRaw=1;B.coil.s=1.4;B.tail.rx=.4+sin(s.t*7)*.08;B.head.rx=-.15}}};

/* ================= the younger brother: long, quick, and pleased with himself ================= */
const hornS=q=>path([[q*.16,.2,-.02],[q*.4,.46,-.04],[q*.55,.86,-.06],[q*.48,1.28,-.04],[q*.2,1.62,.02]],.17,.03,R.sil,{glow:.3,grad:.15},12);
const kLeg=(c,cD,cL)=>[seg([0,.06,0],[0,-.56,.04],.2,.15,cD),seg([0,-.5,.04],[0,-1.02,0],.16,.12,c),[tor(.17,.04,5,12),cL,{p:[0,-.56,.05],r:[PI/2,0,0]}],[px(pet(.52,.26,.1),PI),cL,{p:[0,-.52,.14]}],[box(.27,.18,.5),cD,{p:[0,-1.12,.1]}],[con(.1,.26,5),cL,{p:[0,-1.08,.36],r:[1.2,0,0]}]];
MD.silverhorn={h:3.3,scale:1.06,step:1.7,boss:true,die:"boss",rim:"#e6ecff",chip:"petal",bones:()=>({
  legL:{at:[-.24,1.2,0],parts:kLeg(R.navy,R.navyD,R.silM)},legR:{at:[.24,1.2,0],parts:kLeg(R.navy,R.navyD,R.silM)},
  body:{at:[0,1.2,0],parts:[[lat([[.42,-.2],[.44,-.08],[.34,.16],[.36,.4],[.5,.78],[.46,1.0],[.2,1.18]],14),R.navy,{grad:.3}],[lat([[.4,.3],[.44,.5],[.53,.78],[.49,.98],[.3,1.1]],14),R.sil,{grad:.45}],...[.44,.62,.8].map(y=>[tor(.42+.13*(y-.4),.022,4,18),R.vio,{p:[0,y,0],r:[PI/2,0,0]}]),
    [tor(.37,.07,6,16),R.vio,{p:[0,.13,0],r:[PI/2,0,0]}],[tor(.13,.045,5,14,PI*1.4),R.sil,{p:[0,.13,.42],r:[0,0,.9],glow:.5}],[tor(.17,.04,5,14,PI*1.35),R.sil,{p:[0,.78,.5],r:[-.12,0,.95],glow:.7}],[sph(.07,7,5),R.mag,{p:[0,.78,.54],glow:1.6}],
    ...around(8,(a,i)=>[px(pet(.98,.4,.05),PI-.24),i%2?R.sil:R.silM,{p:[sin(a)*.34,.1,cos(a)*.32],r:[0,a,0],grad:.5}]),...around(8,(a,i)=>[px(pet(.62,.3,.05),PI-.3),R.vio,{p:[sin(a+.39)*.37,.12,cos(a+.39)*.35],r:[0,a+.39,0],grad:.45}]),
    ...[-1,1].flatMap(q=>[[sph(.27,9,7),R.sil,{p:[q*.52,.98,0],s:[1.15,.72,1.05],grad:.3}],[pz(px(pet(.62,.24,.1),0),q*-1.0),R.silM,{p:[q*.5,1.02,-.04]}],[tor(.25,.03,5,12),R.vio,{p:[q*.54,.93,0],r:[PI/2,0,q*.3]}]]),[lat([[.3,1.02],[.34,1.2],[.31,1.24],[.2,1.08]],12),R.vio]]},
  cape:{in:"body",at:[0,1.06,-.3],parts:[...[-2,-1,0,1,2].flatMap(i=>[[strip([[i*.13,.1,0],[i*.2,-.5,-.26],[i*.29,-1.15,-.4],[i*.34,-1.75,-.62]],.26,.44,[1,0,0],14,.03),i%2?R.vio:R.navy,{grad:.35}],[strip([[i*.335,-1.66,-.585],[i*.345,-1.8,-.64]],.43,.45,[1,0,0],4,.05),R.sil]])]},
  head:{in:"body",at:[0,1.42,.04],parts:[[sph(.31,12,9),R.skinS,{s:[.9,1.06,.94],grad:.2}],[con(.12,.22,6),R.skinS,{p:[0,-.27,.1],r:[PI,0,0]}],...[-1,1].flatMap(q=>[...hornS(q),[tor(.17,.035,5,12),R.vio,{p:[q*.26,.32,-.03],r:[1.1,0,q*.9]}],[box(.17,.036,.04),R.navyD,{p:[q*.12,.13,.27],r:[0,q*.3,q*.42]}],[box(.12,.05,.03),R.mag,{p:[q*.12,.055,.275],r:[0,q*.4,q*.2],glow:2}],[pz(pet(.36,.13,.06),q*-1.15),R.skinS,{p:[q*.25,.02,.0]}],[strip([[q*.24,.2,.1],[q*.34,-.1,.16],[q*.3,-.62,.12]],.1,.05,[1,0,0],10,.03),R.hair]]),[box(.12,.02,.03),R.navyD,{p:[.02,-.14,.27],r:[0,0,.18]}],
    [sph(.33,11,8),R.hair,{p:[0,.09,-.08],s:[.98,.95,.95]}],[tor(.3,.035,5,16),R.sil,{p:[0,.14,.0],r:[PI/2-.12,0,0],glow:.4}],[sph(.06,6,5),R.mag,{p:[0,.19,.3],glow:1.8}]]},
  hair:{in:"head",at:[0,.16,-.3],parts:[-2,-1,0,1,2].map(i=>[strip([[i*.08,0,0],[i*.13,-.3,-.18],[i*.17,-.85,-.3],[i*.22,-1.3,-.5]],.2,.06,[1,0,0],12,.05),i%2?R.silM:R.hair,{grad:.25}])},
  armL:{in:"body",at:[-.55,.92,.02],parts:kArm(-1,R.navy,R.silM,R.skinS)},armR:{in:"body",at:[.55,.92,.02],parts:kArm(1,R.navy,R.silM,R.skinS)},
  sword:{in:"armR",at:[.04,-.84,.12],parts:[seg([0,-.32,0],[0,.14,0],.045,.045,R.vio),[sph(.075,7,5),R.sil,{p:[0,-.36,0]}],[tor(.2,.045,5,14,PI),R.sil,{p:[0,.12,0],glow:.4}],[strip([[0,.14,0],[.0,.9,.0],[.02,1.5,0],[.0,2.0,0]],.17,.03,[1,0,0],12,.045),R.sil,{glow:.55}],[strip([[0,.16,0],[.0,.9,.0],[.02,1.45,0]],.05,.02,[1,0,0],12,.07),R.vio,{glow:.8}]]},
  gourd:{in:"armL",at:[-.04,-.86,.12],parts:grp(gourdG(1.0,R.gourd,.15),[0,-.62,0])},
  maw:{in:"gourd",at:[0,.5,0],hide:true,parts:[[sph(.16,9,7),R.mag,{glow:3}],[tor(.26,.03,5,16),R.mag,{r:[PI/2,0,0],glow:2.4}],[tor(.4,.022,5,18),R.mag,{p:[0,.14,0],r:[PI/2,0,0],glow:2}]]}}),
 sock:{weapon:["sword",[0,1.8,0]],head:["head",[0,.1,.3]],mouth:["head",[0,-.12,.3]],gourd:["gourd",[0,.62,0]]},
 pose(B,s,e){const w=walk(B,s,.72),br=sin(s.t*1.5),no=e.noGourd;B.gourd.s=no?.01:1;B.maw.s=.01;B.body.rx=.03+.14*s.mv;B.body.rz=sin(s.w)*.04*s.mv;B.head.rx=.05+br*.03;B.head.ry=sin(s.t*.8)*.14*(1-s.mv);B.cape.rx=.05+sin(s.t*1.7)*.05-.5*s.mv;B.hair.rx=sin(s.t*1.9)*.07-.35*s.mv;B.hair.rz=sin(s.t*1.3)*.06;
   B.armR.rx=-.42-w*.2;B.armR.rz=.3;B.sword.rx=2.2;B.armL.rx=-.62+w*.2;B.armL.rz=-.24;B.gourd.rx=.55;B.gourd.rz=.15;
   if(s.a==="windA"||s.a==="wind"){B.rig.py-=.1;B.body.ry=-1.0;B.body.rx=.02;B.armR.rx=-1.75;B.armR.rz=1.2;B.sword.rx=1.0;B.armL.rx=-1.1;B.head.ry=.85;B.legL.rx=-.45;B.legR.rx=.4;B.cape.rx=-.1}
   if(s.a==="strikeA"||s.a==="strike"){s.q=34;B.body.ry=.95;B.body.rx=.28;B.armR.rx=-1.35;B.armR.rz=-.65;B.sword.rx=2.95;B.armL.rx=.4;B.armL.rz=-.6;B.legL.rx=-.7;B.legR.rx=.65;B.cape.rx=-.8;B.hair.rx=-.7;B.head.ry=-.3}
   if(s.a==="windB"){B.rig.py-=.08;B.body.ry=1.1;B.armR.rx=-1.5;B.armR.rz=-1.1;B.sword.rx=2.0;B.armL.rx=-.4;B.armL.rz=-.7;B.head.ry=-.8}
   if(s.a==="strikeB"){s.q=34;B.body.ry=-1.05;B.body.rx=.28;B.armR.rx=-1.4;B.armR.rz=1.2;B.sword.rx=2.95;B.legR.rx=-.7;B.legL.rx=.6;B.cape.rx=-.8;B.hair.rx=-.7;B.head.ry=.4}
   if(s.a==="lean"){B.rig.py-=.3;B.rig.pz=-.3;B.body.rx=.42;B.body.ry=-.5;B.armR.rx=.35;B.armR.rz=.35;B.sword.rx=1.25;B.armL.rx=-1.5;B.armL.rz=.2;B.legL.rx=-.95;B.legR.rx=.75;B.head.rx=-.3;B.head.ry=.45;B.cape.rx=.05+sin(s.t*30)*.03}
   if(s.a==="lunge"){s.q=36;B.rig.py-=.16;B.body.rx=.72;B.armR.rx=-2.25;B.armR.rz=0;B.sword.rx=3.05;B.armL.rx=.9;B.armL.rz=-.7;B.legL.rx=-1.25;B.legR.rx=1.1;B.head.rx=-.55;B.cape.rx=-1.25;B.hair.rx=-1.1}
   if(s.a==="sit"){B.legL.rx=-1.45;B.legR.rx=-1.2;B.legR.rz=.12;B.body.rx=-.06;B.body.rz=.1;B.head.rx=.1;B.head.rz=-.16;B.head.ry=sin(s.t*.6)*.2;B.armL.rx=-1.15;B.armL.rz=.1;B.gourd.rx=1.1;B.armR.rx=-.7;B.armR.rz=.5;B.sword.rx=2.5;B.cape.rx=-.9}
   if(s.a==="raise"){B.rig.py+=.12+sin(s.t*20)*.02;B.body.rx=-.22;B.armR.rx=-2.95;B.armR.rz=.22;B.sword.rx=2.9;B.armL.rx=-2.9;B.armL.rz=-.32;B.gourd.rx=2.9;B.head.rx=-.35;B.cape.rx=.2}
   if(s.a==="slam"){s.q=34;B.rig.py-=.12;B.body.rx=.5;B.armR.rx=-1.0;B.armR.rz=.1;B.sword.rx=2.6;B.armL.rx=-1.0;B.armL.rz=-.2;B.gourd.rx=1.3;B.head.rx=.05;B.cape.rx=-.5}
   /* the gourd: up, uncorked, and a name */
   if(s.a==="draw"){B.body.ry=-.4;B.body.rx=-.1;B.armL.rx=-2.4;B.armL.rz=.1;B.gourd.rx=2.4;B.armR.rx=-.2;B.armR.rz=.5;B.sword.rx=2.7;B.head.ry=.3;B.head.rx=-.15;B.maw.s=.5+.5*s.k}
   if(s.a==="call"){const j=sin(s.t*34)*.03;B.rig.py+=.04;B.body.ry=.3;B.body.rx=.06;B.armL.rx=-1.62+j;B.armL.rz=.12;B.gourd.rx=3.12;B.gourd.rz=0;B.gourd.s=1.42+j*2;B.maw.s=1.1+.35*sin(s.t*17);B.maw.ry=s.t*8;B.maw.ryRaw=1;B.armR.rx=.25;B.armR.rz=.6;B.sword.rx=2.3;B.head.rx=-.12+Math.max(0,sin(s.t*5.2))*-.16;B.cape.rx=-.35+j*3;B.hair.rx=-.4+j*4}
   if(s.a==="gulp"){s.q=30;const g=sin(s.t*24)*.12;B.body.rx=-.16;B.armL.rx=-2.5;B.armL.rz=.15;B.gourd.rx=2.5;B.gourd.rz=g;B.gourd.s=1.5+g;B.armR.rx=-.4;B.armR.rz=.5;B.head.rx=-.3}
   if(s.a==="spit"){s.q=34;B.body.rx=.45;B.armL.rx=-1.35;B.gourd.rx=2.9;B.gourd.s=1.1;B.maw.s=.7;B.head.rx=.1;B.cape.rx=-.6}
   if(s.a==="lost"){s.q=26;B.body.rx=-.35;B.armL.rx=-2.2;B.armL.rz=-.9;B.armR.rx=-2;B.armR.rz=1;B.head.rx=-.3;B.rig.pz=-.2}
   if(s.a==="cast"||s.a==="laugh"){B.body.rx=-.18+abs(sin(s.t*9))*.05;B.head.rx=-.32;B.armR.rx=-.3;B.armR.rz=.75;B.armL.rx=-1.4;B.armL.rz=.6;B.gourd.rx=1.3}
   if(s.a==="stagger"){B.rig.py-=.42;B.body.rx=.5;B.body.rz=sin(s.t*2.6)*.1;B.legL.rx=-1.15;B.legR.rx=.9;B.head.rx=.4;B.head.rz=sin(s.t*2.6)*.16;B.armR.rx=-.55;B.sword.rx=1.35;B.armL.rx=-.2;B.armL.rz=-.3}
   if(s.a==="mourn"){B.rig.py-=.3;B.body.rx=.5;B.head.rx=.45;B.armR.rx=-.7;B.sword.rx=1.7;B.armL.rx=-1.8;B.armL.rz=.5;B.legL.rx=-1;B.legR.rx=.7}
   if(s.a==="wake"){s.q=24;B.rig.py+=sin(Math.min(1,s.k)*PI)*1.3;B.body.rx=-.3;B.armL.rx=-2;B.armL.rz=-1;B.armR.rx=-2;B.armR.rz=1;B.legL.rx=-.6;B.legR.rx=.4}}};
function kArm(q,c,cL,sk,k=1){return[seg([0,.06,0],[q*.05,-.4*k,.04],.17*k,.13*k,c),seg([q*.05,-.36*k,.04],[q*.04,-.74*k,.1],.12*k,.1*k,c),[cyl(.15*k,.12*k,.26*k,9),cL,{p:[q*.045,-.56*k,.07],r:[.15,0,0]}],[sph(.12*k,8,6),sk,{p:[q*.04,-.82*k,.12]}],[tor(.18*k,.035*k,5,12),cL,{p:[q*.03,-.22*k,.02],r:[PI/2,0,0]}]]}

/* ================= the elder brother: wide, warm, and never seen without the good fan ================= */
const hornG=q=>path([[q*.24,.2,-.02],[q*.62,.26,-.04],[q*1.0,.46,-.04],[q*1.2,.84,0],[q*1.08,1.24,.06]],.23,.035,R.hornG,{glow:.06,grad:.25},12);
MD.goldhorn={h:3.35,scale:1.08,step:1.45,boss:true,die:"boss",rim:"#ffe6a8",chip:"coin",bones:()=>({
  legL:{at:[-.38,.72,0],parts:[seg([0,.08,0],[0,-.46,.04],.25,.2,R.crimD),[box(.4,.24,.58),R.ink,{p:[0,-.6,.1]}],[con(.13,.3,5),R.gold,{p:[0,-.56,.42],r:[1.1,0,0]}]]},legR:{at:[.38,.72,0],parts:[seg([0,.08,0],[0,-.46,.04],.25,.2,R.crimD),[box(.4,.24,.58),R.ink,{p:[0,-.6,.1]}],[con(.13,.3,5),R.gold,{p:[0,-.56,.42],r:[1.1,0,0]}]]},
  body:{at:[0,.72,0],parts:[[lat([[.8,-.34],[.84,-.2],[.86,.2],[.8,.62],[.86,1.0],[.74,1.36],[.3,1.62]],16),R.crim,{grad:.45}],[sph(.74,13,9),R.gold,{p:[0,.5,.2],s:[1,.92,.9],grad:.35}],[sph(.17,8,6),R.goldD,{p:[0,.46,.86],s:[1,1,.5]}],[tor(.3,.045,5,16),R.goldD,{p:[0,.48,.82],r:[-.02,0,0]}],[tor(.5,.04,5,18),R.goldD,{p:[0,.5,.68],r:[-.04,0,0]}],
    [tor(.85,.1,6,20),R.crimD,{p:[0,.12,0],r:[PI/2,0,0]}],...around(12,(a,i)=>[px(box(.42,.52,.07),-.16),i%2?R.goldM:R.crimD,{p:[sin(a)*.9,-.22,cos(a)*.88],r:[0,a,0],grad:.4}]),...around(12,(a,i)=>[box(.4,.05,.09),R.gold,{p:[sin(a)*.95,-.46,cos(a)*.93],r:[0,a,0]}]),
    ...[-1,1].flatMap(q=>[[sph(.42,10,7),R.gold,{p:[q*.82,1.22,0],s:[1.05,.72,1],grad:.4}],[tor(.4,.05,5,14),R.goldD,{p:[q*.86,1.1,0],r:[PI/2,0,q*.3]}],[sph(.12,7,5),R.crim,{p:[q*.98,1.36,.18],glow:.5}]]),...around(12,(a,i)=>[px(pet(.36,.24,.12),PI-.9),i%2?"#ffe7b0":R.goldM,{p:[sin(a)*.34,1.6,cos(a)*.34],r:[0,a,0]}]),
    /* what he took from the furnace house: the bottle on one side, the rope on the other */
    ...grp(bottle(.9),[-.92,-.06,.36],[0,0,.2]),[tor(.2,.045,6,14),R.rope,{p:[.94,.06,.34],r:[0,1.1,0],glow:.5}],[tor(.2,.04,6,14),R.rope,{p:[.96,.02,.36],r:[.3,1.1,0],glow:.5}]]},
  cape:{in:"body",at:[0,1.4,-.62],parts:[-2,-1,0,1,2].flatMap(i=>[[strip([[i*.26,.05,0],[i*.32,-.5,-.24],[i*.38,-1.2,-.34],[i*.42,-1.72,-.62]],.36,.46,[1,0,0],12,.04),i%2?R.crimD:R.crim,{grad:.35}],[strip([[i*.415,-1.62,-.57],[i*.425,-1.78,-.65]],.45,.47,[1,0,0],4,.06),R.gold]])},
  head:{in:"body",at:[0,1.86,.12],parts:[[sph(.42,12,9),R.skinO,{s:[1.06,.96,.95],grad:.25}],[sph(.2,9,7),R.skinO,{p:[0,-.06,.36],s:[1.25,.8,.8]}],...[-.07,.07].map(x=>[sph(.045,5,4),R.ink,{p:[x,-.08,.52]}]),[tor(.09,.022,5,12),R.gold,{p:[0,-.16,.5],glow:.5}],
    ...[-1,1].flatMap(q=>[...hornG(q),[tor(.23,.05,5,12),R.crim,{p:[q*.44,.23,-.03],r:[0,PI/2,0]}],[sph(.075,7,5),R.flag,{p:[q*.18,.1,.35],glow:1.6}],[sph(.032,5,4),R.ink,{p:[q*.17,.09,.415]}],[box(.24,.075,.1),R.hairG,{p:[q*.2,.21,.35],r:[.1,0,q*.26]}],[pz(pet(.34,.2,.1),q*-1.35),R.skinOD,{p:[q*.38,.0,-.04]}],[con(.045,.17,5),R.bone,{p:[q*.14,-.16,.42]}],seg([q*.42,-.12,.0],[q*.44,-.32,.02],.03,.03,R.gold),[strip([[q*.1,-.2,.44],[q*.34,-.24,.42],[q*.5,-.5,.36]],.09,.02,[0,1,0],9,.05),R.hairG]]),
    [sph(.4,10,8),R.hairG,{p:[0,.12,-.1],s:[1.02,.92,.98]}],[tor(.4,.055,5,16),R.goldM,{p:[0,.2,-.0],r:[PI/2-.15,0,0]}],[pet(.4,.24,.09),R.hornG,{p:[0,.2,.38]}],[sph(.075,6,5),R.crim,{p:[0,.36,.43],glow:1}]]},
  beard:{in:"head",at:[0,-.24,.28],parts:[-2,-1,0,1,2].map(i=>[px(pet(.62-.07*abs(i),.2,.12),PI-.26),i%2?R.hairG:"#74381f",{p:[i*.12,.02,0],r:[0,0,i*.16]}])},
  armL:{in:"body",at:[-.86,1.1,.06],parts:kArm(-1,R.crim,R.gold,R.skinO,1.2)},armR:{in:"body",at:[.86,1.1,.06],parts:kArm(1,R.crim,R.gold,R.skinO,1.2)},
  sword:{in:"armR",at:[.05,-1.0,.16],parts:[seg([0,-.36,0],[0,.16,0],.06,.06,R.crimD),[sph(.1,7,5),R.gold,{p:[0,-.4,0]}],[box(.52,.12,.16),R.goldM,{p:[0,.18,0]}],[strip([[0,.22,0],[0,1.0,0],[0,1.7,0]],.34,.32,[1,0,0],8,.07),R.blade,{glow:.06}],[strip([[0,1.68,0],[0,1.95,0],[0,2.16,0]],.32,.02,[1,0,0],6,.07),R.blade,{glow:.06}],[strip([[0,.22,0],[0,1.0,0],[0,1.72,0],[0,2.02,0],[0,2.28,0]],.45,.03,[1,0,0],14,.045),R.gold,{glow:.1}],...[[.06,.42],[-.05,.62],[.05,.82],[-.03,1.02],[-.08,1.28],[.08,1.4],[.03,1.66]].flatMap(([x,y])=>[-1,1].map(q=>[ico(.075,0),"#fff2a8",{p:[x,y,q*.05],glow:1.7}]))]},
  fan:{in:"armL",at:[-.05,-1.0,.16],parts:[seg([0,-.4,0],[0,.4,0],.05,.05,R.wood),[tor(.075,.03,5,10),R.crim,{p:[0,.3,0],r:[PI/2,0,0]}],...grp(fan(13,1.62,-1.08,1.08,.36,R.leafD,"#3f8a48",{taper:.22,t:.05}),[0,.34,-.03]),...grp(fan(12,1.34,-.98,.98,.3,R.leaf,"#86cc62",{taper:.2,t:.05}),[0,.36,.03]),...[-4,-3,-2,-1,0,1,2,3,4].map(i=>seg([0,.42,.07],[sin(i*.23)*1.22,.36+cos(i*.23)*1.22,.07],.022,.01,"#e6f2a0")),[sph(.15,8,6),R.goldM,{p:[0,.4,.04],s:[1.2,1,.7]}],[tor(.17,.035,5,12),R.crim,{p:[0,.4,.06]}]]}}),
 sock:{weapon:["sword",[0,1.8,0]],head:["head",[0,.1,.4]],mouth:["head",[0,-.16,.5]],fan:["fan",[0,1.2,0]]},
 pose(B,s,e){const w=walk(B,s,.5),br=sin(s.t*1.25);B.rig.py+=br*.02;B.body.rx=.02+.09*s.mv;B.body.rz=sin(s.w)*.07*s.mv;B.head.rx=.06+br*.03;B.head.ry=sin(s.t*.7)*.16*(1-s.mv);B.beard.rx=sin(s.t*1.8)*.05-.2*s.mv;B.cape.rx=.04+sin(s.t*1.5)*.04-.35*s.mv;
   B.armR.rx=-.5-w*.2;B.armR.rz=.22;B.sword.rx=.35;B.armL.rx=-1.0+w*.15+sin(s.t*3)*.05;B.armL.rz=.12;B.fan.rx=.85+sin(s.t*3)*.12;B.fan.rz=.1;
   if(s.a==="windA"||s.a==="wind"){B.body.rx=-.24;B.body.ry=-.3;B.armR.rx=-2.95;B.armR.rz=.1;B.sword.rx=2.3;B.armL.rx=-1.5;B.armL.rz=-.3;B.head.rx=-.1;B.legL.rx=-.35;B.legR.rx=.3}
   if(s.a==="strikeA"||s.a==="strike"){s.q=34;B.rig.py-=.12;B.body.rx=.52;B.body.ry=.15;B.armR.rx=-.95;B.armR.rz=-.12;B.sword.rx=2.55;B.armL.rx=.3;B.head.rx=-.2;B.cape.rx=-.7;B.beard.rx=-.5;B.rig.pz=.25*swing(s.k)}
   if(s.a==="windB"){B.body.ry=-1.05;B.armR.rx=-1.6;B.armR.rz=1.2;B.sword.rx=1.1;B.armL.rx=-1.2;B.head.ry=.85}
   if(s.a==="strikeB"){s.q=32;B.body.ry=1.0;B.body.rx=.22;B.armR.rx=-1.45;B.armR.rz=-.5;B.sword.rx=2.98;B.armL.rx=-.2;B.armL.rz=-.6;B.cape.rx=-.6;B.head.ry=-.3}
   /* the fan: up, a long breath, and down */
   if(s.a==="windF"){B.rig.pz=-.12;B.body.ry=.75;B.body.rx=-.16;B.armL.rx=-2.5;B.armL.rz=-.75;B.fan.rx=1.9;B.fan.rz=0;B.fan.s=1.3;B.armR.rx=.2;B.armR.rz=.4;B.head.ry=-.6}
   if(s.a==="blow"){s.q=30;B.body.ry=-.7;B.body.rx=.34;B.armL.rx=-1.35;B.armL.rz=.45;B.fan.rx=2.95;B.fan.s=1.3;B.armR.rx=.3;B.armR.rz=.5;B.head.ry=.35;B.cape.rx=-.8;B.beard.rx=-.6}
   if(s.a==="windF2"){B.body.ry=-.85;B.body.rx=-.06;B.armL.rx=-1.8;B.armL.rz=.95;B.fan.rx=2.2;B.fan.s=1.3;B.head.ry=.6}
   if(s.a==="blow2"){s.q=30;B.body.ry=.7;B.body.rx=.34;B.armL.rx=-1.4;B.armL.rz=-.7;B.fan.rx=2.95;B.fan.s=1.3;B.head.ry=-.35;B.cape.rx=-.8;B.beard.rx=-.6}
   if(s.a==="windR"){B.body.ry=-.5;B.armR.rx=-2.7;B.armR.rz=.5;B.sword.s=.01;B.armL.rx=-1.2;B.head.ry=.4}
   if(s.a==="throwR"){s.q=32;B.body.ry=.4;B.body.rx=.3;B.armR.rx=-1.45;B.armR.rz=-.1;B.sword.s=.01;B.head.rx=-.1}
   if(s.a==="pull"){const j=sin(s.t*30)*.03;B.rig.py-=.1;B.body.rx=-.12+j;B.armR.rx=-1.5+j;B.armR.rz=-.18;B.sword.s=.01;B.armL.rx=-1.4+j;B.armL.rz=.3;B.fan.s=.01;B.head.rx=.0;B.cape.rx=-.5+j*3;B.beard.rx=-.8+j*4;B.legL.rx=-.4;B.legR.rx=.4}
   if(s.a==="sit"){B.legL.rx=-1.4;B.legL.rz=-.25;B.legR.rx=-1.4;B.legR.rz=.25;B.body.rx=-.1;B.head.rx=.12;B.head.ry=sin(s.t*.5)*.3;B.armR.rx=-.75;B.armR.rz=.45;B.sword.rx=.7;B.armL.rx=-1.35;B.armL.rz=.35;B.fan.rx=1.3+sin(s.t*3.4)*.28;B.cape.rx=-1.1}
   if(s.a==="raise"){B.rig.py+=.06;B.body.rx=-.26;B.armR.rx=-2.95;B.armR.rz=.25;B.sword.rx=2.95;B.armL.rx=-2.8;B.armL.rz=-.3;B.fan.rx=2.8;B.head.rx=-.35;B.beard.rx=.2}
   if(s.a==="slam"){s.q=34;B.rig.py-=.16;B.body.rx=.5;B.armR.rx=-1;B.sword.rx=2.4;B.armL.rx=-1;B.fan.rx=2.3;B.head.rx=-.1;B.cape.rx=-.6;B.beard.rx=-.6}
   if(s.a==="cast"){const b=abs(sin(s.t*5));B.rig.py+=b*.08;B.body.rx=-.16;B.armR.rx=-2.7-b*.2;B.armR.rz=.3;B.sword.rx=2.9;B.armL.rx=-1.4;B.armL.rz=-.8;B.fan.rx=1.3+b*.4;B.head.rx=-.3}
   if(s.a==="laugh"){const b=abs(sin(s.t*9));B.body.rx=-.22+b*.07;B.head.rx=-.35;B.armR.rx=-.4;B.armR.rz=.4;B.armL.rx=-1.2;B.beard.rx=b*.3}
   if(s.a==="stagger"){B.rig.py-=.3;B.body.rx=.42;B.body.rz=sin(s.t*2.4)*.12;B.legL.rx=-.8;B.legR.rx=.6;B.head.rx=.42;B.head.rz=sin(s.t*2.4)*.18;B.armR.rx=-.45;B.sword.rx=1.3;B.armL.rx=-.3;B.fan.rx=1.4}
   if(s.a==="mourn"){B.rig.py-=.2;B.body.rx=.45;B.head.rx=.5;B.armR.rx=-.6;B.sword.rx=1.5;B.armL.rx=-2.1;B.armL.rz=.6;B.fan.rx=.6}
   if(s.a==="enter"){s.q=20;const f=1-Math.min(1,s.k);B.rig.py+=f*f*13;B.body.rx=-.2;B.armR.rx=-2.8;B.armR.rz=.6;B.sword.rx=2.8;B.armL.rx=-2.8;B.armL.rz=-.6;B.fan.rx=2.6;B.legL.rx=-.9;B.legR.rx=-.5;B.cape.rx=-1.4}}};

/* ================= things ================= */
const GK=2.35;
/* a very large gourd with two silver horns sticking out of it, and a voice */
MD.fullgourd={h:2.7,region:RG,step:1,boss:true,die:"boss",rim:"#e8c8ff",chip:"petal",bones:()=>({
  body:{at:[0,0,0],parts:[...gourdG(GK,R.gourd,.12).slice(0,3),...around(6,a=>[tor(.2,.045,5,12),R.gold,{p:[sin(a)*.8,.62,cos(a)*.8],r:[0,a,0],glow:.4}]),[box(.5,.62,.06),R.flag,{p:[0,1.76,.42],r:[-.14,0,0],glow:.5}],[box(.05,.42,.08),R.vest,{p:[0,1.76,.43],r:[-.14,0,0]}],[box(.3,.05,.08),R.vest,{p:[0,1.86,.42],r:[-.14,0,0]}]]},
  horns:{in:"body",at:[0,GK*.98,0],parts:[[tor(.17,.06,6,14),R.gold,{p:[0,.12,0],r:[PI/2,0,0],glow:.5}],...[-1,1].flatMap(q=>path([[q*.07,-.1,0],[q*.24,.24,0],[q*.34,.6,0],[q*.28,.96,0],[q*.1,1.22,0]],.12,.025,R.sil,{glow:.6},10))]},
  star:{in:"body",at:[0,GK*1.35,0],parts:around(3,a=>[ico(.09,0),R.flag,{p:[sin(a)*.62,0,cos(a)*.62],glow:2.4}])}}),
 sock:{weapon:["horns",[0,1,0]],head:["horns",[0,.4,0]],mouth:["horns",[0,.1,0]]},
 pose(B,s){const k=sin(s.t*13)*Math.max(.25,sin(s.t*2.7));B.body.rz=k*.16;B.body.rx=sin(s.t*9.4)*.07;B.body.py=abs(k)*.1;B.body.s=1+sin(s.t*8)*.025;B.horns.ry=sin(s.t*6)*.8;B.horns.py=sin(s.t*7)*.06;B.star.ry=s.t*3.4;B.star.ryRaw=1;s.q=30;if(s.a!=="stagger"&&s.a!=="idle")B.body.s=1.12}};
/* one of three. He says that there are more where these came from */
MD.littlemount={h:2.7,region:RG,step:1,rim:"#ffe8c0",chip:"clay",bones:()=>({
  body:{at:[0,0,0],parts:[...grp(mesaTop(1.86,R.stone),[0,0,0]),...around(7,(a,i)=>rock6(.24+.1*(i%3),i%2?R.stoneD:R.stoneL,[sin(a)*1.22,.12,cos(a)*1.22],1,i)),...pineT(1.25,[.42,1.5,.1]),...pineT(.8,[-.62,1.5,-.3]),[tor(1.02,.035,5,20),R.rope,{p:[0,1.02,0],r:[PI/2,0,0],glow:.6}],[box(.32,.5,.05),R.flag,{p:[0,.9,1.0],r:[-.1,0,0],glow:.4}],[box(.05,.34,.07),R.vest,{p:[0,.9,1.01],r:[-.1,0,0]}]]}}),
 sock:{weapon:["body",[0,1,0]]},
 pose(B,s){s.q=30;if(s.a==="shake")B.body.rz=sin(s.t*40)*.06*(1-s.k);if(s.a==="sink"){B.body.py=-3.2*s.k*s.k;B.body.rz=sin(s.t*34)*.05}}};
/* who they were before all this: two boys, hair in two buns, late for work */
const boyMD=(robe,robeD,hair,ribbon)=>({h:1.3,scale:1.35,region:RG,step:3,rim:"#fff4d8",chip:"petal",bones:()=>({
  body:{at:[0,0,0],parts:[[lat([[.32,.04],[.34,.1],[.2,.5],[.22,.66],[.1,.76]],11),robe,{grad:.4}],[tor(.21,.04,5,12),ribbon,{p:[0,.44,0],r:[PI/2,0,0]}],[tor(.32,.03,5,14),robeD,{p:[0,.1,0],r:[PI/2,0,0]}]]},
  head:{in:"body",at:[0,.98,.02],parts:[[sph(.26,11,8),"#ffdcb8",{}],[sph(.27,10,8),hair,{p:[0,.06,-.05]}],...[-1,1].flatMap(q=>[[sph(.12,8,6),hair,{p:[q*.2,.24,-.04]}],[tor(.09,.03,5,10),ribbon,{p:[q*.17,.17,-.03],r:[PI/2,0,q*.7]}],[sph(.03,5,4),R.ink,{p:[q*.09,-.0,.245]}],[sph(.045,5,4),"#f0a08a",{p:[q*.15,-.08,.2]}]])]},
  armL:{in:"body",at:[-.2,.62,.02],parts:robeArm(robe,robeD,"#ffdcb8",.52)},armR:{in:"body",at:[.2,.62,.02],parts:robeArm(robe,robeD,"#ffdcb8",.52)},
  fan:{in:"armR",at:[0,-.34,.06],parts:[seg([0,-.1,0],[0,.14,0],.02,.02,R.wood),[pet(.42,.36,.03),R.leaf,{p:[0,.1,0]}]]}}),
 sock:{weapon:["fan",[0,.3,0]]},
 pose(B,s){B.rig.py+=sin(s.t*2)*.04;B.armL.rx=-1.2;B.armL.rz=.5;B.armR.rx=-1.2;B.armR.rz=-.3;B.fan.rx=1.1;B.head.rx=.3+sin(s.t*1.7)*.05;if(s.a==="cast"){B.body.rx=.75;B.head.rx=.5}if(s.a==="wind"){B.head.rx=-.35;B.fan.rx=1.6+sin(s.t*9)*.3}}});
MD.goldboy=boyMD(R.goldM,R.crim,"#3a2420",R.gold);MD.silverboy=boyMD("#dfe6f2",R.vio,"#3a3450",R.sil);

/* ================= behaviour: the four, and the kitchen ================= */
const re=(e,t,k=9)=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),k)};
/* length of a free line from x,z: mountains, pillars and walls end it */
const rayLen=(x,z,a,max=30)=>{const dx=sin(a),dz=cos(a);let m=max;const rm=NB.room;if(!rm)return m;for(const o of rm.obstacles){if(o.low)continue;const X=o.x-x,Z=o.z-z,u=X*dx+Z*dz;if(u<=0)continue;const q=X*X+Z*Z-u*u,r=o.r;if(q<r*r)m=Math.min(m,Math.max(.4,u-Math.sqrt(r*r-q)))}for(let l=1;l<m;l+=.5)if(!C.onFloor(x+dx*l,z+dz*l,0))return l;return m};
const lit=(e,h)=>rayLen(e.x,e.z,NB.ang(e,h))>=NB.dist(e,h)-.35;
/* two who belong together: the careful one and the quick one */
const mateOf=e=>{const m=e.mate;return m&&m.alive&&!m.gone?m:null};
const catchUp=(a,b)=>{a.mate=b;b.mate=a};
/* they throw a treasure to each other, and back. Do not stand in the middle of a bargain */
const trade=e=>{const m=mateOf(e);if(!m)return;const W=1.05,G=.62,lane1=(a,b,t0,dur)=>{const g=NB.ang(a,b),l=NB.dist(a,b);tele(a,{shape:"line",x:a.x,z:a.z,ang:g,len:l,w:1.15,dur,dmg:10,school:"ember",knock:6,onEnd:q=>{NB.fx.beam(q.x,1.1,q.z,q.x+sin(g)*l,1.1,q.z+cos(g)*l,{school:"ember",w:.4,dur:.22});lane(q,"ember",6,{n:4});sfx("whip",a,{vol:.7,pitch:1.3})}})};
  const hold=(q,o,an)=>{q.act=null;act(q,W+G+.95,[[0,()=>P(q,an,W)],[W,()=>P(q,an==="wind3"?"strike3":"strike",.35)],[W+G+.1,()=>P(q,"cast",{dur:.6})]],{tok:q===e,tick(z){face(z,o,9,1/60)}})};
  teach("trade","They throw things to each other. Do not stand in the middle.");sfx("foeCast",e);callout(e,"Yours for mine!","#e3b8ff");hold(e,m,"wind3");hold(m,e,"wind3");lane1(e,m,0,W);C.after(W+.02,()=>{if(e.alive&&m.alive&&!e.stagger&&e.act&&m.act){const p=m,q=e;tele(p,{shape:"line",x:p.x,z:p.z,ang:NB.ang(p,q),len:NB.dist(p,q),w:1.15,dur:G,dmg:10,school:"radiant",knock:6,onEnd:z=>{NB.fx.beam(z.x,1.1,z.z,q.x,1.1,q.z,{school:"radiant",w:.4,dur:.22});lane(z,"radiant",6,{n:4});sfx("whip",p,{vol:.7,pitch:1.5})}})}})};
const pairAtk=[
 {id:"trade",fl:1,w:5,cd:6.5,first:2.4,when:(e,t)=>{const m=mateOf(e);return!!m&&!m.act&&!m.cast&&m.born<=0&&!(m.stg>0)&&!C.stunned(m)&&NB.dist(e,m)>2.6&&NB.dist(e,m)<13&&rayLen(e.x,e.z,NB.ang(e,m))>=NB.dist(e,m)-.5},go:e=>trade(e)}];
/* the first throw comes down where he stands, and the stone rolls on: out to the side, never straight back */
const hurl=(e,t)=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,1),a=NB.ang(e,p),W=.62,F=.78;e.face=a;act(e,W+F+.55,[[0,()=>{P(e,"wind",W);sfx("heave",e,{pitch:.8});tele(e,{x:p.x,z:p.z,r:1.75,dur:W+F,dmg:15,school:"steel",knock:8,onEnd:q=>{boom(q,{crack:1,shake:.4,sfx:"slam"});const l=Math.min(6.4,rayLen(q.x,q.z,a,6.4));if(l>1.4)shot(e,a,{x:q.x+sin(a)*.6,z:q.z+cos(a)*.6,speed:8.5,range:l,r:.55,y:.55,dmg:11,school:"steel",visual:"rock",knock:7})}});
    const l=Math.min(6.4,rayLen(p.x,p.z,a,6.4));if(l>1.4)tele(e,{shape:"line",x:p.x,z:p.z,ang:a,len:l,w:1.15,dur:W+F,dmg:0,school:"steel"})}],[W,()=>{P(e,"strike",.45);lob(e,p.x,p.z,F,{school:"steel",visual:"rock",high:4.2})}]])};
/* puts the whole mountain down. The only dry spot is right in front of his belly */
const unload=e=>{act(e,3.3,[[0,()=>{P(e,"wind2",1.25);sfx("stamp",e,{pitch:.6});teach("unload","He drops his whole load. Get close to him.");tele(e,{shape:"ring",inner:2.15,r:5.6,dur:1.3,dmg:17,school:"steel",knock:8,onEnd:q=>{for(let i=0;i<9;i++){const a=i/9*TAU+.2,r=i%2?3.2:4.7;NB.fx.explode(e.x+sin(a)*r,e.z+cos(a)*r,1.2,{school:"steel",dur:.4})}ringHit(q,"steel","bossSlam");NB.render.shake(.6)}});for(let i=0;i<8;i++){const a=i/8*TAU+.2,r=i%2?3.1:4.7,x=e.x+sin(a)*r,z=e.z+cos(a)*r;if(!wall(x,z,.2))C.after(.62,()=>{if(e.alive&&e.act)drop(e,x,z,.68,{school:"steel",visual:"rock",r:.01})})}}],[1.3,()=>{P(e,"strike2",.5);e.unload=7;C.status(e,"offbalance",{dur:3})}],[1.7,()=>callout(e,"Lighter!","#ffd35c")]])};
/* the loop: first the rim snaps shut, then the middle */
const noose=(e,t)=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,1);act(e,2.5,[[0,()=>{P(e,"wind3",1.05);sfx("rope",e);teach("noose","The rope closes from the outside. Stay in the middle, then get out.");tele(e,{shape:"ring",x:p.x,z:p.z,inner:1.55,r:3.5,dur:1.1,dmg:9,school:"radiant",onEnd:q=>{ringHit(q,"radiant","whip");tele(e,{x:p.x,z:p.z,r:1.75,dur:.85,dmg:11,school:"radiant",status:"root",statusDur:.9,onEnd:z=>{boom(z,{sfx:"root"});NB.fx.ground(z.x,z.z,z.r,{school:"radiant",dur:1})}})}})}],[1.08,()=>P(e,"strike3",.5)]],{tick(q,a,dt){face(q,p,4,dt)}})};
/* a throw of the rope along a line. Who is caught stands still for a moment, and is reeled in */
const lasso=(e,t,o)=>{re(e,t);const W=o.wind;act(e,W+.7,[[0,()=>{P(e,o.an||"wind",W);sfx("rope",e,{pitch:1.1});const l=rayLen(e.x,e.z,e.face,o.len);tele(e,{shape:"line",ang:e.face,len:l,w:o.w||1.1,dur:W,dmg:o.dmg,school:"radiant",knock:0,onHit(h){if(h!==HERO()||!h.alive)return;C.status(h,"root",{src:e,dur:o.hold});const a=NB.ang(h,e);h.kx+=sin(a)*o.pull;h.kz+=cos(a)*o.pull;cry(e,"Got you!","#ffd35c");o.got&&o.got(h)},onEnd:q=>{NB.fx.beam(e.x+sin(q.ang)*.8,1.3,e.z+cos(q.ang)*.8,q.x+sin(q.ang)*q.len,.9,q.z+cos(q.ang)*q.len,{school:"radiant",w:.3,dur:.35});lane(q,"radiant",6,{n:3,speed:2});sfx("whip",e)}})}],[W-.02,()=>P(e,o.st||"strike",.45)]])};
const flagThrow=(e,t)=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,1);act(e,1.9,[[0,()=>{P(e,"wind3",.5);sfx("foeCast",e,{vol:.5})}],[.45,()=>{P(e,"strike3",{dur:1.1});lob(e,p.x,p.z,.85,{school:"ember",visual:"arrow",high:4});tele(e,{x:p.x,z:p.z,r:1.65,dur:.85,dmg:9,school:"ember",knock:4,onEnd:q=>{boom(q,{sfx:"stamp"});if(chance(.5))cry(e,"Reserved!","#ffd35c",.9)}})}]],{tick(q,a,dt){if(a.t<.4)face(q,p,7,dt)}})};
Object.assign(TYPES,{
 patrolimp:{name:"Mountain Patrol Imp",region:RG,matter:"fur",role:"rusher",hp:40,r:.45,h:1.85,speed:4.5,mass:1.05,gap:[.9,1.7],ring:3.4,poise:.38,blurb:"Carries a drum, a flag and five portraits. Has arrested two goats and a priest who was only passing.",
  flush:(e,t)=>flagThrow(e,t),pin:(e,t)=>net(e,t,{r:1.6,dmg:5,school:"ember",hold:1.05,visual:"arrow"}),atk:[
   {id:"stick",w:3,max:1.9,go:(e,t)=>swing1(e,t,{wind:.6,len:2.8,arc:1.6,dmg:11})},
   {id:"march",w:2.6,min:2.6,max:6.2,cd:4.6,go:(e,t,d)=>rush(e,t,{wind:.76,time:.3,len:Math.min(6.4,d+2.2),w:1.25,dmg:10,anim:"wind2",strike:"strike2",cry:"drum"})},
   {id:"drum",cast:true,tok:false,w:6,cd:14,first:4,min:2.2,when:e=>count("patrolimp")+count("rockcarrier")>1&&!NB.ents.some(o=>o!==e&&o.alive&&o.type==="patrolimp"&&o.cast),go(e){teach("drum","He is drumming the others on. The right button attack stops him.");cast(e,"Patrol Drum",2.2,"ember",()=>{sfx("warDrum",e);NB.fx.ring(e.x,e.z,8,{school:"ember",dur:.6});for(const o of NB.ents)if(o.alive&&o.foe&&!o.boss&&NB.dist(o,e)<12){C.status(o,"swift",{dur:5,src:e});C.status(o,"might",{dur:5,src:e});o.cd=Math.min(o.cd,.3)}callout(e,"Patrol, forward!","#ffb08a")},{tick(){if(chance(.12)){sfx("drum",e,{vol:.5});NB.fx.ring(e.x,e.z,1.8,{school:"ember",dur:.3})}}})}}]},
 carefulghost:{name:"Careful Ghost",region:RG,matter:"paper",role:"ranged",hp:25,r:.42,h:2.05,speed:3.2,mass:.8,gap:[1.7,2.7],keep:[6,9],poise:.35,blurb:"Has read the label on the treasure twice, and signed for it. Still has a bad feeling.",
  flush:(e,t)=>net(e,t,{r:1.7,dmg:8,school:"glass",hold:.8,visual:"orb"}),atk:[...pairAtk,
   {id:"bottle",w:3,min:2.4,max:11,los:true,go(e,t){const f=()=>{P(e,"strike",.3);sfx("foeShoot",e,{vol:.7,pitch:.9});shot(e,NB.ang(e,aimAt(t,e)),{speed:6.4,dmg:10,school:"glass",visual:"orb",r:.42,range:13})};act(e,2.05,[[0,()=>{P(e,"wind",.85);sfx("foeCast",e,{vol:.5});sight(e,.85)}],[.85,f],[1.4,f]],{tick(q,a,dt){face(q,aimAt(t,q),4,dt)}})}},
   {id:"puff",esc:1,w:6,max:2.2,cd:6.5,go:e=>shoo(e,{dmg:7,school:"glass",sfx:"gust",r:2.3,v:8})}]},
 quickbug:{name:"Quick Bug",region:RG,matter:"shell",role:"ranged",hp:20,r:.4,h:1.5,speed:4.9,mass:.6,gap:[1.2,2],keep:[4.6,7.4],poise:.3,blurb:"Would swap the treasure for anything that shines. Has done it twice this week.",
  flush:(e,t)=>net(e,t,{r:1.5,dmg:7,school:"hollow",hold:.7,visual:"coin"}),atk:[...pairAtk,
   {id:"coins",w:3,min:2,max:10,los:true,go(e,t){const s=[[0,()=>{P(e,"wind",.6);sfx("foeCast",e,{vol:.5,pitch:1.4});sight(e,.6)}]];for(let i=0;i<3;i++)s.push([.62+i*.17,()=>{P(e,"strike",.15);sfx("coin",e,{vol:.6});shot(e,e.face+(i-1)*.17,{speed:9,dmg:7,school:"radiant",visual:"coin",r:.26,range:11})}]);act(e,1.5,s,{tick(q,a,dt){if(a.t<.58)face(q,aimAt(t,q),6,dt)}})}},
   {id:"hop",esc:1,w:6,max:2.4,cd:5,go(e,t){const a0=NB.ang(aimAt(t,e),e);let b=a0,bl=-1;for(const k of[0,.6,-.6,1.2,-1.2]){const l=rayLen(e.x,e.z,a0+k,5)-abs(k)*.6;if(l>bl){bl=l;b=a0+k}}act(e,1,[[0,()=>{P(e,"wind2",.22);sfx("leap",e,{pitch:1.5,vol:.6})}],[.2,()=>P(e,"strike2",{dur:.55})]],{tick(q,a,dt){if(a.t>.2&&a.t<.75)glide(q,b,8.4,dt)}})}}]},
 rockcarrier:{name:"Mountain Mover",region:RG,matter:"stone",role:"heavy",hp:100,r:.92,h:2.7,speed:2.3,mass:5,gap:[1.5,2.4],ring:3.9,turn:3,poise:1.3,accel:5,blurb:"Moves mountains for a living, one slice at a time. The tree came with it, and he waters it.",
  flush:(e,t)=>hurl(e,t),atk:[
   {id:"slam",w:3,max:2.8,go(e,t){re(e,t);act(e,1.8,[[0,()=>{P(e,"wind",1);smash(e,1.75,{r:2.3,dur:1,dmg:20,knock:11,shake:.4})}],[.96,()=>P(e,"strike",.5)]])}},
   {id:"hurl",w:2.8,min:3.4,max:11,cd:5.5,go:(e,t)=>hurl(e,t)},
   {id:"unload",w:3.2,max:5,cd:12,first:4.5,when:e=>!(e.unload>0),go:e=>unload(e)},
   {id:"barge",w:2.2,min:2.8,max:7,cd:7.5,go:(e,t,d)=>rush(e,t,{wind:.95,time:.55,len:Math.min(7,d+2.4),w:2.0,dmg:15,anim:"wind3",strike:"strike3",cry:"growl",knock:11,rec:.85})}]},
 foxlady:{name:"Fox Lady of the Hollow",region:RG,matter:"silk",role:"caster",hp:46,r:.48,h:2.15,speed:2.9,mass:.95,gap:[1.4,2.3],keep:[6,9],poise:.4,blurb:"Calls everybody dear. Never lets go of the rope, or of a grudge.",
  flush:(e,t)=>noose(e,t),pin:(e,t)=>lasso(e,t,{wind:.95,len:10,dmg:5,hold:1,pull:7}),atk:[
   {id:"noose",fl:1,w:3,min:2,max:11,cd:6,go:(e,t)=>noose(e,t)},
   {id:"lasso",w:3,min:2.4,max:9.5,cd:5,los:true,go:(e,t)=>lasso(e,t,{wind:.98,len:10,dmg:7,hold:1.05,pull:9})},
   {id:"foxfire",w:2.6,min:1.6,max:10,los:true,go(e,t){act(e,1.7,[[0,()=>{P(e,"wind2",.8);sfx("foeCast",e,{vol:.6});sight(e,.8)}],[.8,()=>{P(e,"strike2",.5);sfx("lotus",e,{vol:.6});const a=NB.ang(e,aimAt(t,e));for(let i=-2;i<3;i++)shot(e,a+i*.3,{speed:6.2+.4*abs(i),dmg:8,school:"ember",visual:"flame",r:.32,range:11})}]],{tick(q,a,dt){if(a.t<.78)face(q,aimAt(t,q),5,dt)}})}},
   {id:"mend",cast:true,tok:false,w:4,cd:14,first:4,min:3,when:()=>NB.ents.some(o=>o.alive&&o.foe&&!o.boss&&o.hp<o.maxHp*.7&&o.type!=="foxlady"),go(e){teach("mend","She is mending the others. The right button attack stops her.");cast(e,"There, There",2.3,"verdant",()=>{const l=NB.ents.filter(o=>o.alive&&o.foe&&!o.boss&&NB.dist(o,e)<13).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp).slice(0,3);sfx("heal",e);for(const o of l){C.heal(e,o,o.maxHp*.35);NB.fx.beam(e.x,1.4,e.z,o.x,1,o.z,{school:"verdant",w:.3,dur:.4});NB.fx.ring(o.x,o.z,1.5,{school:"verdant",dur:.4})}callout(e,"All better, dears.","#bff0a8")})}},
   {id:"tails",esc:1,w:6,max:2.2,cd:6.5,go:e=>shoo(e,{dmg:9,school:"ember",sfx:"fan",r:2.5,v:8.6})}]},
 potimp:{name:"Kitchen Imp",region:RG,matter:"bronze",role:"add",hp:15,r:.42,h:1.7,speed:4.2,mass:.8,gap:[1.2,2.2],ring:3,poise:.2,blurb:"The pot was hot before he picked it up. He is not going to mention it.",atk:[
   {id:"ladle",w:3,max:1.8,go:(e,t)=>swing1(e,t,{wind:.62,len:2.5,arc:1.5,dmg:8})},
   {id:"soup",w:2.4,min:2,max:7,cd:5,go(e,t){const h=aimAt(t,e),p=inRoom(h.x,h.z,1);act(e,1.7,[[0,()=>{P(e,"wind2",.55);sfx("cook",e,{vol:.6})}],[.5,()=>{P(e,"strike2",.4);lob(e,p.x,p.z,.8,{school:"ember",visual:"flame",high:3});tele(e,{x:p.x,z:p.z,r:1.45,dur:.8,dmg:7,school:"ember",onEnd:q=>{boom(q,{sfx:"splash"});pool(e,q.x,q.z,1.25,2.2,{school:"ember",visual:"fire",dmg:3})}})}]],{tick(q,a,dt){face(q,p,6,dt)}})}}]}
});
NB.on("frame",dt=>{for(const e of NB.ents)if(e.unload>0)e.unload-=dt});

/* ================= the two kings ================= */
const S={on:false,fell:0,stage:0,wait:0,mts:[],call:null,suck:null,silver:null,gold:null},dark=K.dark;
let duet=false,lastKing=-9,flight=null;
NB.defStatus("brothers",{name:"Brotherly Love",glyph:"drum",school:"radiant",harmful:false,dur:8,mods:{speed:1.15,dealt:1.2}});
const horn=(id,d)=>{Object.assign(d,{region:RG,role:"boss",boss:true,horn:true});for(const a of d.atk){const w=a.when;a.when=(e,t,q)=>(!duet||a.duet)&&(!w||w(e,t,q))}TYPES[id]=d};
const brother=e=>{const o=e===S.silver?S.gold:S.silver;return o&&o.alive&&!o.gone?o:null};
const angry=e=>e.phase>1;
const inside1=(q,x,z)=>{const dx=x-q.x,dz=z-q.z,d=hyp(dx,dz);if(q.shape==="line"){const s=sin(q.ang),c=cos(q.ang),a=dx*s+dz*c;return a>-.4&&a<q.len+.4&&abs(dx*c-dz*s)<q.w/2+.45}if(q.shape==="cone")return d<q.len+.4&&(d<.8||abs(NB.wrap(Math.atan2(dx,dz)-q.ang))<q.arc/2+.3/d);return d<q.r+.3&&d>(q.inner||0)-.3};
const covered=h=>{for(const q of C.teles)if((q.team==="foe"||q.team==="world")&&(q.dmg||q.onHit)&&!q.aim&&inside1(q,h.x,h.z))return true;return false};
/* no blow out of turn: not while he is busy, while mountains fall, or while the gourd has the word */
const quiet=e=>!e.act&&!S.call&&!S.suck&&!flight&&!S.mts.some(m=>!m.set)&&!(HERO()&&C.flag(HERO(),"root"));
const openShare=h=>NB.foes.openShare?NB.foes.openShare(h):1;

/* ---- the mountains: what falls down stays, and stands in everybody's way ---- */
const crumble=(m,why)=>{const i=S.mts.indexOf(m);if(i>=0)S.mts.splice(i,1);const k=NB.room?NB.room.obstacles.indexOf(m.ob):-1;if(k>=0)NB.room.obstacles.splice(k,1);const o=m.o;o.off=true;if(o.gone)return;if(why)sfx("propBreak",o);chips("clay",o.x,1.2,o.z,0,PI,why?26:10,6,5,1.8,[R.stone,R.stoneL,R.grass]);NB.fx.burst(o.x,.8,o.z,{school:"steel",n:why?18:8,speed:4,size:.4,up:2});o.model.play("sink",{dur:.45,hold:true});C.after(.45,()=>{if(!o.gone)C.remove(o)})};
const clearMounts=()=>{for(const m of S.mts.slice())crumble(m)};
const mountAt=(x,z,r=0)=>{for(const m of S.mts)if(m.set&&hyp(x-m.x,z-m.z)<m.ob.r+r)return m;return null};
const MR=1.32,dropMount=(e,x,z,wait)=>{const o=prop("littlemount",x,z,{y:17}),m={o,x,z,t:0,hits:0,set:false,ob:{x,z,r:MR,mount:true}};S.mts.push(m);o.face=rand(TAU);
  tele(e,{x,z,r:2.2,dur:wait,dmg:18,school:"steel",knock:9,onEnd:q=>{boom(q,{crack:1,shake:.75,sfx:"bossSlam"});chips("clay",x,.4,z,0,PI,14,6,5,1.4,[R.stone,R.stoneL,R.grass])}});
  o.ai=(p,dt)=>{m.t+=dt;const k=Math.min(1,m.t/wait);p.y=17*(1-k*k*k);if(k>=1&&!m.set&&!p.off){m.set=true;p.y=0;NB.room.obstacles.push(m.ob);const h=HERO();for(const f of[h,...NB.ents])if(f&&f.alive&&f.team!=="none"&&hyp(f.x-x,f.z-z)<MR+f.r)C.collide(f);o.model.play("shake",{dur:.35})}if(m.set&&m.t>21&&!p.off)crumble(m)};return m};
const mountains=(e,t)=>{const say=["Catch!","And its sister!","And the heavy one!"],used=[],pickSpot=i=>{const h=aimAt(t,e),A=i===0?inRoom(h.x,h.z,1.9):ahead(h,i*.45,1.9);let b=null,m=-1e9;for(let j=0;j<18;j++){const a=j*2.4,r=j?1+j*.3:0,p=inRoom(A.x+sin(a)*r,A.z+cos(a)*r,1.9);let s=-r;if(wall(p.x,p.z,1.1))s-=6;for(const q of used)if(hyp(q.x-p.x,q.z-p.z)<4)s-=9;for(const k of[S.silver,S.gold])if(k&&k.alive&&hyp(k.x-p.x,k.z-p.z)<2.5+k.r)s-=8;if(s>m){m=s;b=p}}used.push(b);return b};
  clearMounts();const n=[];for(let i=0;i<3;i++)n.push([.62+i*.62,()=>{const p=pickSpot(i);dropMount(e,p.x,p.z,1.35);cry(e,say[i],"#cfe0ff",1+i*.12);sfx("foeCast",e,{pitch:1-.12*i,vol:.7});P(e,"raise",{dur:.55,hold:true})}]);
  act(e,3.7,[[0,()=>{P(e,"raise",{dur:.6,hold:true});sfx("deep4",e);teach("mounts","He throws mountains. They stay, and they stop his brother's fire.")}],...n,[2.55,()=>P(e,"slam",.6)]],{tick(q,a,dt){face(q,aimAt(t,q),3,dt)}})};
/* he runs into his own mountain. It happens to him quite often */
const bonk=(e,m)=>{const a=e.face;e.x-=sin(a)*.35;e.z-=cos(a)*.35;C.collide(e);crumble(m,1);NB.render.shake(.6);NB.slowmo&&NB.slowmo(.35,.18);stagger(e,2.4);cry(e,e===S.silver?"That one was mine!":"Who put that there?","#ffd35c",1.15);NB.fx.ring(m.x,m.z,2.6,{school:"radiant",dur:.4});teach("bonk","He ran into his own mountain. Do that again.")};

/* ---- the red gourd ---- */
const GV=new T.Vector3(),mouthOf=e=>e.model.socket("gourd",GV);
const fly=(x,z,sec,high,land)=>{const h=HERO();if(!h||!h.alive)return;const p=inRoom(x,z,.8);flight={x0:h.x,z0:h.z,y0:h.y||0,x:p.x,z:p.z,t:0,dur:sec,high,land}};
const seenAgain=h=>{if(!h||!h.model)return;for(const m of h.bodies||[])if(m!==h.model&&m.root)m.root.visible=true;h.model.root.visible=true};
/* the breath of the gourd: a funnel from the hero to its mouth, with rings that run the wrong way */
let fun=null;const funnel=()=>{if(fun)return fun;const g=new T.Group(),M=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}),cg=new T.CylinderGeometry(1.35,.2,1,22,1,true);cg.rotateX(PI/2);cg.translate(0,0,.5);const cone=new T.Mesh(cg,M("#c23ad0",.2)),rings=[];cone.renderOrder=3;g.add(cone);const rg=new T.TorusGeometry(1,.045,6,30);for(let i=0;i<6;i++){const r=new T.Mesh(rg,M("#ff9cf0",.8));r.renderOrder=4;rings.push(r);g.add(r)}g.visible=false;NB.scene.add(g);return fun={g,cone,rings}};
const paintFunnel=(c,q,h)=>{const F=funnel(),g=F.g,k=Math.min(1,c.t*4);g.visible=true;const dx=h.x-q.x,dy=1-q.y,dz=h.z-q.z,l=hyp(hyp(dx,dz),dy)||1;g.position.set(q.x,q.y,q.z);g.rotation.set(-Math.asin(dy/l),Math.atan2(dx,dz),0,"YXZ");F.cone.scale.set(k,k,l);F.cone.material.opacity=(.17+.07*sin(c.t*21))*k;F.rings.forEach((r,i)=>{const u=1-((c.t*1.15+i/6)%1),w=(.2+1.15*u)*k;r.position.set(0,0,l*u);r.scale.set(w,w,1);r.material.opacity=.75*k*Math.min(1,u*5)*Math.min(1,(1-u)*6)})};
const gourdCall=(e,t)=>{act(e,1.25,[[0,()=>{P(e,"draw",{dur:1.1,hold:true});sfx("gourdCall",e);cry(e,"One moment. I know your name.","#e3b8ff",1.1);teach("gourd","When he calls your name, do not attack. Stand still or dash.",3);dark.want=.3}],
   [1.18,()=>{const D=2.7;e.act=null;e.mute=true;P(e,"call",{loop:true});C.startCast(e,{name:"Red Gourd",dur:D,school:"hollow",move:0,onStop(){},onDone(){endCall(e);e.mute=false;P(e,"lost",.45);cry(e,"Nobody? How rude.","#e3b8ff");e.cd=Math.max(e.cd,1.3)}});S.call={e,t:0,dur:D,said:0,beam:0,pend:0};dark.want=.45;sfx("sackWind",e,{pitch:1.2});teach("gourd2","Only a heavy blow knocks the gourd out of his hand.",3)}]],
   {whole:true,tick(q,a,dt){const h=aimAt(t,q);face(q,h,6,dt);if(a.t>.1&&a.t<.95&&NB.dist(q,h)<5.2)glide(q,NB.ang(h,q),5.4,dt)}})};
const endCall=e=>{S.call=null;dark.want=0;if(fun)fun.g.visible=false};
/* whoever strikes while the name hangs in the air has answered. Blows which the game strikes by itself do not count */
NB.on("ability",({h,a})=>{const c=S.call;if(!c||h!==HERO()||c.t<.35)return;const I=NB.input,s=a.slot;if(s===0&&h.auto&&!I.slot[0]&&!(I.pressed[0]>0)&&!(h.queue&&h.queue.length))return;const heavy=s>=1||(a.w||0)>=3;if(!c.pend){c.pend=NB.time+(heavy?.85:.12);c.heavy=heavy}});
NB.on("damage",ev=>{const c=S.call;if(!c||ev.tgt!==c.e||!ev.src||ev.src!==HERO()||ev.kind==="dot"||ev.kind==="boon"||!ev.ability)return;if((ev.ability.slot===1||(ev.ability.w||0)>=3)&&c.e.cast)C.interrupt(c.e,true)});
NB.on("interrupt",({ent})=>{const c=S.call;if(!c||ent!==c.e)return;endCall(ent);ent.mute=false;swallowed(ent)});
/* the gourd takes whoever stands in front of it. It has never been particular */
const swallowed=e=>{cancel(e);NB.slowmo&&NB.slowmo(.3,.22);sfx("interrupt",e);sfx("gong",e,{pitch:1.3,vol:.7});NB.render.shake(.5);const q=mouthOf(e),x=q.x,y=q.y,z=q.z;NB.fx.burst(x,y,z,{school:"hollow",n:26,speed:7,size:.35,up:3});
  act(e,2,[[0,()=>{P(e,"lost",{dur:.6,hold:true});e.inv=Math.max(e.inv,.6);cry(e,"My gourd! No, not me!","#ffd35c",1.25)}],[.2,()=>{sfx("gourdSuck",e,{pitch:.9});for(let i=0;i<4;i++)C.after(i*.08,()=>NB.fx.ring(e.x,e.z,2.6-i*.6,{school:"hollow",dur:.22}))}],[.58,()=>{const g=e.gm||(e.gm=NB.models.foe("fullgourd"));e.body0=e.body0||e.model;C.swapModel(e,g);g.appear(.25);e.inGourd=true;e.inv=0;e.def0=e.def;e.def=Object.assign({},e.def,{matter:"wood"});stagger(e,4.2);sfx("belly",e);NB.fx.explode(e.x,e.z,2.4,{school:"hollow",dur:.4});cry(e,"Let me out!","#e3b8ff",1.2);teach("ingourd","His own gourd has him. Hit it!",3)}]],{scene:true})};
const outside=e=>{e.inGourd=false;e.def=e.def0||e.def;C.swapModel(e,e.body0)},popOut=e=>{outside(e);e.stagger=false;NB.fx.explode(e.x,e.z,2.6,{school:"hollow",dur:.45});sfx("gourdPop",e,{pitch:.8});act(e,1.15,[[0,()=>P(e,"wake",.7)],[.7,()=>{P(e,"laugh",.4);cry(e,"Nobody saw that.","#cfe0ff")}]],{scene:true})};
const answered=()=>{const c=S.call,e=c.e,h=HERO();const k=e.cast;e.cast=null;endCall(e);if(k)NB.emit("castEnd",{ent:e,cast:k});e.mute=false;cancel(e);if(!h||!h.alive)return;if(h.cast)C.interrupt(h,true);h.dashT=0;h.rush=null;h.kx=h.kz=0;S.suck={e,t:0,x:h.x,z:h.z,st:0};NB.emit("warn","You answered.");sfx("gourdSuck",e);dark.want=.5;
  act(e,2.75,[[0,()=>P(e,"call",{dur:.5,hold:true})],[.46,()=>{P(e,"gulp",{dur:1.2,hold:true});sfx("belly",e)}],[1.62,()=>P(e,"spit",.5)]],{scene:true})};
const freeHero=()=>{const h=HERO();S.suck=null;dark.want=0;seenAgain(h);if(h&&h.alive&&!flight&&(h.y||0)>.05)fly(h.x,h.z,.2,0)};
const suckStep=dt=>{const h=HERO(),c=S.call,s=S.suck;
  if(c||S.silver&&S.silver.act&&S.silver.act.whole){K.camp.t=0;K.camp.on=false}
  if(c){c.t+=dt;if(!c.e.alive||!h||!h.alive){endCall(c.e);c.e.mute=false}else{
    if(c.t>=c.said*1.25&&c.said<2){c.said++;cry(c.e,h.name,"#e9c4ff",1.7);sfx("hollow",c.e,{pitch:.7+.15*c.said});if(c.said>1)sfx("gourdCall",c.e,{vol:.7,pitch:1.15})}
    {const q=mouthOf(c.e);paintFunnel(c,q,h)}if((c.beam-=dt)<=0){c.beam=.09;const q=mouthOf(c.e),a=rand(TAU),r=rand(.3,1.1);NB.fx.beam(h.x+sin(a)*r,rand(.4,1.8),h.z+cos(a)*r,q.x,q.y,q.z,{school:"hollow",w:.07+.05*Math.random(),dur:.16});NB.fx.burst(lerp(h.x,q.x,.5)+rand(-.6,.6),1.3,lerp(h.z,q.z,.5)+rand(-.6,.6),{school:"hollow",n:2,speed:1.5,size:.2})}
    if(c.pend&&NB.time>c.pend)answered()}}
  if(s){const e=s.e;s.t+=dt;if(!h||!h.alive||!e.alive||e.gone){freeHero()}else{h.kx=h.kz=h.mvx=h.mvz=0;h.dashT=0;
    if(s.t<.46){h.inv=Math.max(h.inv,.08);const q=mouthOf(e),k=s.t/.46,j=k*k,a=k*9,r=(1-k)*.8*k*2;h.x=lerp(s.x,q.x,j)+sin(a)*r;h.z=lerp(s.z,q.z,j)+cos(a)*r;h.y=lerp(0,q.y-.6,j);if(chance(dt*40))NB.fx.burst(h.x,h.y+.9,h.z,{school:"hollow",n:4,speed:2,size:.26});if(k>.86)h.model.root.visible=false}
    else if(s.t<1.66){h.inv=Math.max(h.inv,.08);h.x=e.x;h.z=e.z;h.y=0;h.model.root.visible=false;if(!s.st&&s.t>.85){s.st=1;h.inv=0;C.damage(e,h,8*e.pow,{school:"hollow",kind:"hit"});sfx("bite",e,{pitch:.7})}}
    else{S.suck=null;dark.want=0;seenAgain(h);let b=e.face,m=-9;for(const k of[0,.5,-.5,1,-1,1.8,-1.8]){const l=rayLen(e.x,e.z,e.face+k,6)-abs(k)*.5;if(l>m){m=l;b=e.face+k}}const l=Math.min(5.4,Math.max(2,m-.6));sfx("gourdPop",e);fly(e.x+sin(b)*l,e.z+cos(b)*l,.5,1.7,p=>{C.damage(e,p,8*e.pow,{school:"steel",kind:"hit"});cry(e,"Needs salt.","#e3b8ff");p.inv=Math.max(p.inv,.7)})}
    if(S.suck)h.model.root.position.set(h.x,h.y||0,h.z)}}
  if(flight){const f=flight;if(!h||!h.alive){flight=null;return}f.t+=dt;const k=Math.min(1,f.t/f.dur);h.x=lerp(f.x0,f.x,k);h.z=lerp(f.z0,f.z,k);h.y=lerp(f.y0,0,k)+4*f.high*k*(1-k);h.kx=h.kz=h.mvx=h.mvz=0;h.dashT=0;h.inv=Math.max(h.inv,.08);if(k>=1){flight=null;h.y=0;h.inv=0;C.collide(h);NB.fx.burst(h.x,.15,h.z,{school:"steel",n:9,speed:3,size:.3,up:.8});sfx("slam",h,{vol:.6});f.land&&f.land(h)}h.model.root.position.set(h.x,h.y,h.z)}
  /* the white bottle: a steady pull, for as long as he can see you */
  const g=S.gold;if(g&&g.alive&&g.cast&&g.pulling&&h&&h.alive){const d=NB.dist(g,h),see=lit(g,h);if(see&&!(h.dashT>0)&&!C.flag(h,"root")&&d>1.4){const v=lerp(2.6,4.3,g.cast.t/g.cast.dur),a=NB.ang(h,g);h.x+=sin(a)*v*dt;h.z+=cos(a)*v*dt;C.collide(h)}if(chance(dt*(see?26:8))){const a=rand(TAU),r=rand(3,7);NB.fx.beam(g.x+sin(a)*r,rand(.3,1.6),g.z+cos(a)*r,g.x+sin(g.face)*.9,1.7,g.z+cos(g.face)*.9,{school:"glass",w:.06,dur:.18})}}};

/* ---- thinking ---- */
/* a better place to wait: free floor, some steps away, still in sight of the hero */
const stroll=(e,t)=>{let b=null,m=-1e9;for(let i=0;i<14;i++){const a=rand(TAU),r=rand(2.6,5.2),p=inRoom(t.x+sin(a)*r,t.z+cos(a)*r,e.r+.5),q=hyp(p.x-e.x,p.z-e.z);if(q<1.8||wall(p.x,p.z,e.r+.2))continue;const s=-abs(q-3.4)+Math.min(3,rayLen(e.x,e.z,NB.ang(e,p),q+1)-q);if(s>m){m=s;b=p}}return b||inRoom(e.x*.6,e.z*.6,2)};
/* still on the same tile after two tries to walk: one leap to a free place, no harm done */
const leapOut=(e,t)=>{const a={x:e.x,y:0,z:e.z},b=stroll(e,t);act(e,1.15,[[0,()=>P(e,"raise",{dur:.3,hold:true})],[.3,()=>{sfx("leap",e,{vol:.7});e.wpT=0}],[.86,()=>{e.y=0;P(e,"slam",.4);boom({x:e.x,z:e.z,r:1.2,school:e===S.gold?"ember":"glass"},{shake:.2,sfx:"slam"})}]],{tick(q,A){const k=clamp((A.t-.3)/.56,0,1);q.ghost=q.flying=k>0&&k<1;if(k>0&&k<1){arc(q,a,b,k,2);q.face=NB.ang(a,b)}else if(k>=1&&q.y>0){q.x=b.x;q.z=b.z;q.y=0}}})};
function hornAI(e,dt){const d=e.def,t=look(e);if(e.cd>0)e.cd-=dt;for(let i=0;i<e.cds.length;i++)if(e.cds[i]>0)e.cds[i]-=dt;
  if(e.born>0){e.born-=dt;C.halt(e);if(t)e.face=NB.ang(e,t);return}
  if(e.stagger){C.halt(e);return}
  if(e.inGourd){popOut(e);return}
  if(e.cast){C.halt(e);if(t)face(e,t,e.slowTurn||2.4,dt);return}
  if(e.act){runAct(e,dt);return}
  if(!t){search(e,dt);return}
  const dist=NB.dist(e,t)-t.r-e.r*.5,mate=brother(e),h=HERO();
  if(S.suck||flight){if(dist<4)go(e,NB.ang(t,e),.6,dt);else orbit(e,t,dist,dt,5,.5);face(e,t,d.turn,dt);return}
  e.hold=(e.hold||0)+dt;
  /* two long moves never come from the same tile: after five seconds on one spot he walks first */
  if(e.plT===undefined||hyp(e.x-e.plx,e.z-e.plz)>1.4){e.plx=e.x;e.plz=e.z;e.plT=NB.time}else if(NB.time-e.plT>5){e.plT=NB.time;e.wp=stroll(e,t);e.wpT=1.3;e.walkBy=NB.time+1.1}
  if(e.cd<=0&&h&&!(NB.time<e.walkBy&&e.wpT>0)){const busy=!!mate&&(!!mate.act||!!mate.cast);let ok=true;
    /* two kings: one after the other, never into a call or a long breath, and only while the hero has somewhere to go */
    if(mate)ok=busy?!mate.cast&&!(mate.act&&(mate.act.scene||mate.act.whole))&&!(mate.lastA&&mate.lastA.long&&mate.act)&&NB.time-lastKing>1.05&&!covered(h)&&(e.hold>2.4||openShare(h)>.6):NB.time-lastKing>.7;
    if(ok){duet=busy;const i=pickAtk(e,t,dist);duet=false;if(i>=0){const a=d.atk[i];e.lastA=a;e.cds[i]=Math.max(e.cds[i],(a.cd||0)*(angry(e)?.82:1));C.halt(e);lastKing=NB.time;e.hold=e.rest=e.wpT=0;a.go(e,t,dist);return}}}
  if(e.ax===undefined||hyp(e.x-e.ax,e.z-e.az)>.4){e.ax=e.x;e.az=e.z;e.rest=0;e.restN=0}else if((e.rest=(e.rest||0)+dt)>.6){e.rest=0;if((e.restN=(e.restN||0)+1)>1&&!C.flag(e,"root")){e.restN=0;leapOut(e,t);return}e.walkBy=0;/* his own furniture is in the way: he walks through it */const m=S.mts.find(m=>m.set&&hyp(m.x-e.x,m.z-e.z)<e.r+(m.ob.r||1.3)+.8);if(m){crumble(m,1);NB.render.shake(.2)}e.wp=stroll(e,t);e.wpT=1.2}
  if(e.wpT>0&&e.wp){e.wpT-=dt;if(hyp(e.wp.x-e.x,e.wp.z-e.z)<.5)e.wpT=0;else{go(e,NB.ang(e,e.wp),.9,dt);face(e,t,d.turn,dt);return}}
  const[a,b]=mate?d.pref2:d.pref;if(dist>b)go(e,NB.ang(e,t),dist>9?clamp(1+(dist-9)*.22,1,2.2):1,dt);else if(dist<a)go(e,NB.ang(t,e),.5,dt);else orbit(e,t,dist,dt,(a+b)/2,.5);
  face(e,t,d.turn,dt)}

horn("twohorns",{name:"Silver Horn",title:"The Younger Brother. Collects Treasures, and Names",model:"silverhorn",school:"glass",matter:"bronze",hp:1050,r:.95,h:3.5,speed:4.9,mass:50,turn:4,accel:8,gap:[.75,1.2],pref:[1.5,3.8],pref2:[2,5],blurb:"Used to mind the silver furnace. Left with the gourd, the sword, and a very high opinion of his own handwriting.",
 flush:(e,h)=>{if(quiet(e))underfoot(e,h,{drop:"rock",r:1.9,dmg:13,school:"steel",sfx:"slam"})},
 atk:[
  {id:"cross",duet:true,w:4.4,max:3.6,go(e,t){const s=[[0,()=>{re(e,t);cut(e,{an:"windA",dur:.74,len:4.8,arc:1.9,dmg:15,knock:6})}],[.71,()=>P(e,"strikeA",.32)],[.98,()=>{re(e,t,1.3);cut(e,{an:"windB",dur:.66,len:4.8,arc:1.8,dmg:15,knock:7,dir:-1})}],[1.61,()=>P(e,"strikeB",.35)]],more=angry(e)&&!brother(e);
    if(more)s.push([1.94,()=>{re(e,t,1.3);P(e,"raise",{dur:.7,hold:true});smash(e,2.2,{r:2.9,dur:.75,dmg:19,school:"glass"})}],[2.67,()=>P(e,"slam",.5)]);
    act(e,more?3.2:2.2,s,{tick(q,a,dt){if(a.t>.71&&a.t<.86||a.t>1.61&&a.t<1.76)glide(q,q.face,6,dt)}})}},
  {id:"lunge",duet:true,w:3.8,min:3.2,max:12.5,cd:4.2,first:2,go(e,t,d){const h=aimAt(t,e),a=NB.ang(e,h),W=.84,F=.3,L=Math.min(11.5,d+4),l=rayLen(e.x,e.z,a,L);e.face=a;const m=l<L-.2?mountAt(e.x+sin(a)*(l+.4),e.z+cos(a)*(l+.4),.35):null,go1=m?l+.4:l;
     act(e,W+F+.62,[[0,()=>{P(e,"lean",{dur:W,hold:true});sfx("foeCast",e,{pitch:1.3});tele(e,{shape:"line",ang:a,len:l+.3,w:1.65,dur:W+F*.5,dmg:16,school:"glass",knock:9})}],[W,()=>{P(e,"lunge",{dur:F+.25});sfx("dash",e);e.ghost=true;NB.fx.trail(e,{school:"glass",dur:F+.15})}],[W+F,()=>{e.ghost=false;if(m&&S.mts.includes(m)&&NB.dist(e,m)<MR+e.r+1.1)bonk(e,m)}]],{tick(q,A,dt){if(A.t>=W&&A.t<W+F)glide(q,a,Math.max(0,go1-.9)/F,dt)}})}},
  {id:"mounts",long:true,w:8,cd:19,first:4.5,when:()=>!S.call,go:(e,t)=>mountains(e,t)},
  {id:"moons",duet:true,w:3,min:3.4,max:14,cd:6.5,first:3,go(e,t){const n=angry(e)?3:2,s=[],V1=[[-.34,0,.34],[-.17,.17],[-.4,0,.4]];for(let i=0;i<n;i++){const T0=i*.78,an=i%2?"windB":"windA",st=i%2?"strikeB":"strikeA";s.push([T0,()=>{re(e,t);P(e,an,.6);sfx("foeCast",e,{vol:.5,pitch:1.2});for(const k of V1[i])tele(e,{shape:"line",ang:e.face+k,len:rayLen(e.x,e.z,e.face+k,7),w:.16,dur:.62,dmg:0,aim:true,school:"glass"})}],[T0+.62,()=>{P(e,st,.3);sfx("moon",e,{vol:.7});for(const k of V1[i])shot(e,e.face+k,{speed:9,dmg:10,school:"glass",visual:"wave",r:.45,range:15,y:1.1})}])}act(e,n*.78+.6,s)}},
  {id:"gourd",long:true,w:1e3,cd:19,first:11,min:0,max:12,when:()=>!S.call&&!S.suck&&!flight&&!!HERO()&&HERO().alive&&!covered(HERO()),go:e=>gourdCall(e,HERO())}]});

/* the plough, as it hangs over the furnace house: seven stars, and they come down in order */
const PLOUGH=[[-3.6,3.1],[-2.1,2.5],[-.9,1.5],[.2,.3],[-.2,-1.5],[1.8,-2.1],[2.3,-.2]];
const stars=(e,t,flip)=>{const h=aimAt(t,e),a=NB.ang(e,h),c=inRoom(h.x,h.z,2);PLOUGH.forEach(([u,v],i)=>{const X=u*(flip?-1:1)*1.5,Z=v*1.5,x=c.x+X*cos(a)+Z*sin(a),z=c.z-X*sin(a)+Z*cos(a);if(!C.onFloor(x,z,.2))return;C.after(i*.11,()=>{if(!e.alive||e.stagger)return;drop(e,x,z,1.1,{school:"radiant",visual:"orb",r:.01});tele(e,{x,z,r:1.5,dur:1.1,dmg:13,school:"radiant",knock:4,onEnd:q=>{NB.fx.explode(q.x,q.z,q.r,{school:"radiant",dur:.4});NB.fx.column&&NB.fx.column(q.x,q.z,{school:"radiant",dur:.35,r:.5});if(i%2===0)sfx("glassShot",q,{pitch:.8+i*.08})}})})})};
/* the good fan: three roads of fire. A mountain in between takes it for you, once or twice */
const fanFire=(e,off,W,burn=2.4)=>{for(const k of off){const a=e.face+k,l=rayLen(e.x,e.z,a,14),m=l<13.5?mountAt(e.x+sin(a)*(l+.5),e.z+cos(a)*(l+.5),.4):null;tele(e,{shape:"line",ang:a,len:l,w:1.75,dur:W,dmg:15,school:"ember",knock:6,onEnd:q=>{for(let i=1;i<l/1.05;i++)C.after(i*.016,()=>{const x=q.x+sin(a)*i*1.05,z=q.z+cos(a)*i*1.05;NB.fx.burst(x,.4,z,{school:"ember",n:7,speed:2.6,size:.5,up:4.4});if(i%3===2&&C.onFloor(x,z,.4)&&e.alive)pool(e,x,z,1.0,burn,{school:"ember",visual:"fire",dmg:4})});if(m&&S.mts.includes(m)){m.o.model.play("shake",{dur:.4});if(++m.hits>1)C.after(.15,()=>crumble(m,1))}}})}};
horn("goldhorn",{name:"Gold Horn",title:"The Elder Brother. He Brought the Good Fan",matter:"bronze",school:"ember",hp:1050,r:1.2,h:3.6,speed:3.6,mass:70,turn:3.2,accel:6,gap:[.85,1.3],pref:[1.6,4.2],pref2:[2.2,5.6],blurb:"Used to mind the gold furnace. Has excellent manners, four treasures in his belt, and a drawer full of recipes.",
 flush:(e,h)=>{if(quiet(e))underfoot(e,h,{lob:"flame",r:1.9,dmg:13,school:"ember",sfx:"fire"})},
 atk:[
  {id:"chop",duet:true,w:4.2,max:3.9,go(e,t){const two=!brother(e);re(e,t);act(e,two?2.9:1.75,[[0,()=>{P(e,"windA",.92);smash(e,2.5,{r:2.65,dur:.95,dmg:19,shake:.6})}],[.92,()=>P(e,"strikeA",.4)],...(two?[[1.36,()=>{re(e,t,1.4);cut(e,{an:"windB",dur:.88,len:5,arc:1.9,dmg:16,knock:9})}],[2.21,()=>P(e,"strikeB",.4)]]:[])],{tick(q,a,dt){if(a.t>2.21&&a.t<2.34)glide(q,q.face,5,dt)}})}},
  {id:"fan",long:true,w:5,min:1.8,max:15,cd:7.5,first:1.4,go(e,t){const two=angry(e);re(e,t);act(e,two?2.9:1.75,[[0,()=>{P(e,"windF",{dur:.98,hold:true});sfx("foeCast",e,{pitch:.8});teach("fan","The fan throws fire in straight lines. Stand behind a mountain.");fanFire(e,[-.46,0,.46],1.02,two?1.1:2.4)}],[1.0,()=>{P(e,"blow",.45);sfx("fanBig",e);sfx("fire",e,{vol:.8})}],...(two?[[1.3,()=>{re(e,t,.5);P(e,"windF2",{dur:.78,hold:true});fanFire(e,[-.24,.24],.85)}],[2.13,()=>{P(e,"blow2",.45);sfx("fanBig",e,{pitch:1.15});sfx("fire",e,{vol:.8})}]]:[])])}},
  {id:"stars",w:4,min:0,max:15,cd:9.5,first:4,go(e,t){const two=angry(e);act(e,two?3:1.9,[[0,()=>{P(e,"raise",{dur:.9,hold:true});sfx("bell",e,{pitch:.8});NB.fx.ring(e.x,e.z,3,{school:"radiant",dur:.4})}],[.3,()=>stars(e,t,false)],[1.05,()=>P(e,"slam",.5)],...(two?[[1.5,()=>{P(e,"raise",{dur:.7,hold:true});stars(e,t,true)}],[2.3,()=>P(e,"slam",.5)]]:[])],{tick(q,a,dt){face(q,aimAt(t,q),2.4,dt)}})}},
  {id:"rope",duet:true,w:3,min:2.8,max:10.5,cd:9,first:5,go:(e,t)=>lasso(e,t,{wind:1,len:11.5,w:1.25,dmg:8,hold:.85,pull:10,an:"windR",st:"throwR"})},
  {id:"bottle",long:true,w:6,min:2.6,max:13,cd:17,first:9,go(e){teach("bottle","The bottle pulls. Walk away from it, or get behind a mountain.");e.pulling=true;tele(e,{r:3,dur:2.75,dmg:19,school:"glass",knock:12,onEnd:q=>{boom(q,{crack:1,shake:.6,sfx:"glassBreak"})}});cast(e,"White Bottle",2.7,"glass",()=>{P(e,"slam",.5)},{stop(q){q.pulling=false}});P(e,"pull",{loop:true});sfx("sackWind",e,{pitch:1.4});cry(e,"Come closer. Closer.","#d8f0ff")}},
  {id:"toast",w:7,cd:24,first:7,when:e=>!!brother(e)&&!brother(e).inGourd,go(e){teach("toast","He is drinking to his brother. The right button attack stops him.");cry(e,"To my brother!","#ffd35c",1.15);cast(e,"A Toast to My Brother",2.5,"radiant",()=>{const b=brother(e);for(const o of[e,b])if(o&&o.alive){C.status(o,"brothers",{dur:8,src:e});NB.fx.ring(o.x,o.z,3,{school:"radiant",dur:.5})}if(b)NB.fx.beam(e.x,2,e.z,b.x,2,b.z,{school:"radiant",w:.4,dur:.5});sfx("drum",e);cry(b||e,"And to mine!","#cfe0ff")})}}]});

/* ---- the story of the fight ---- */
/* the chairs in their hall: gold on the left, silver on the right. Without chairs the kings come as everybody else does */
const seats=()=>{const q=NB.room&&NB.room.thrones;return q&&q.length>1?q:null},SEAT=-3.75;
const arc=(e,a,b,k,high)=>{const q=k*k*(3-2*k);e.x=lerp(a.x,b.x,q);e.z=lerp(a.z,b.z,q);e.y=lerp(a.y,0,k)+sin(k*PI)*high};
const sitDown=e=>{const q=seats();if(!q)return;const[g,s]=q,a={x:s.x,y:1.62,z:s.z+SEAT},gy={x:g.x,y:2.0,z:g.z+SEAT};S.seat=prop("goldhorn",gy.x,gy.z,{y:gy.y});S.seat.face=0;P(S.seat,"sit",{loop:true});S.seat.ai=()=>{};S.seat.from=gy;
  Object.assign(e,{x:a.x,z:a.z,y:a.y,face:0,born:0,inv:Math.max(e.inv,2.6)});e.model.appear(.02);const D=1.35;S.cam={x:0,z:s.z-7,dist:25,pitch:.55,t:0,hold:2.2};camSet(S.cam);
  act(e,2.7,[[0,()=>P(e,"sit",{loop:true})],[.35,()=>cry(S.seat||e,"Is that lunch?","#ffd35c",1.15)],[D,()=>{P(e,"wake",.6);sfx("leap",e)}],[D+.56,()=>{e.y=0;P(e,"slam",.4);boom({x:e.x,z:e.z,r:2,school:"glass"},{shake:.4,sfx:"slam"});cry(e,"It came by itself. How polite.","#cfe0ff",1.15)}],[D+.95,()=>P(e,"laugh",.4)]],{scene:true,tick(q,A){const k=clamp((A.t-D)/.56,0,1);q.ghost=q.flying=k<1;arc(q,a,s,k,1.5);if(k<1)q.face=0}})};
const begin=e=>{Object.assign(S,{on:true,fell:0,stage:1,pots:0,wait:0,silver:e,gold:null,call:null,suck:null,mts:[],seat:null,cam:null});flight=null;e.phases=[.55];sitDown(e)};
const farSpot=(h,o,m)=>{let b={x:0,z:0},s0=-1e9;const r=NB.room;for(let i=0;i<20;i++){const a=i/20*TAU,k=.18+.12*(i%2),p=inRoom(sin(a)*r.w*k,cos(a)*r.d*k,m),s=Math.min(8,NB.dist(p,h))+(o?Math.min(6,NB.dist(p,o))*.6:0)-Math.max(0,NB.dist(p,h)-10)*1.3-(wall(p.x,p.z,1.3)?20:0);if(s>s0){s0=s;b=p}}return C.free(b.x,b.z,1.4)};
const bringGold=()=>{S.stage=2;const h=HERO(),s=S.silver,b=farSpot(h,s.alive?s:null,2.2),c=S.seat;clearMounts();
  if(c&&!c.gone){let t=0;const a=c.from;c.ai=(q,dt)=>{t+=dt;const k=clamp((t-.5)/1.2,0,1);if(t<.5)P(q,"raise",{dur:.5,hold:true});else if(!q.up){q.up=1;P(q,"enter",{dur:.01,hold:true});sfx("leap",q,{pitch:.6})}arc(q,a,b,k,4.2);if(k>0)q.face=NB.ang(a,b)}}
  if(s.alive){cancel(s);s.inv=Math.max(s.inv,1.3);act(s,1.9,[[0,()=>{P(s,"raise",{dur:1.3,hold:true});sfx("bossRoar",s,{pitch:1.3});cry(s,"Brother! The lunch is fighting back!","#cfe0ff",1.2)}],[1.4,()=>P(s,"laugh",.5)]],{scene:true})}
  C.telegraph({src:null,team:"foe",x:b.x,z:b.z,r:3.4,dur:1.7,dmg:15*(s.pow||1),school:"ember",knock:14,onEnd:q=>{boom(q,{crack:1,shake:1,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,7,{school:"radiant",dur:.6});chips("coin",q.x,1,q.z,0,PI,26,8,8,1.4,[R.gold,R.goldM,"#fff0b8"])}});
  C.after(c?1.7:1.25,()=>{if(!S.on)return;const fc=c?c.face:0;if(c){scrap(c);S.seat=null}const e=S.gold=NB.foes.spawn("goldhorn",b.x,b.z,{boss:true});if(c)e.face=fc;e.born=c?1.05:1.5;e.inv=1;e.model.appear(.02);P(e,"enter",{dur:c?.02:.45,hold:true});C.after(c?.03:.46,()=>{if(e.alive){P(e,"slam",.5);sfx("bossPhase",e)}});C.after(.75,()=>{if(!e.alive)return;NB.ui.banner(e.name,e.title,{boss:true});P(e,"laugh",.9)});C.after(2.7,()=>{if(e.alive)cry(e,"Did you salt it first?","#ffd35c",1.2)});C.after(1.7,()=>{if(S.on&&e.alive&&e.phase<2&&!s.alive)enrage(e)});lastKing=NB.time+1.6})};
/* the one who is left stops being polite */
const enrage=o=>{o.phase=2;o.hurry*=.84;o.inv=Math.max(o.inv,.4);NB.foes.rearm(o);if(o.cast){o.mute=true;C.interrupt(o,true);o.mute=false;endCall(o)}cancel(o);o.stagger=false;if(o.inGourd)outside(o);const g=o===S.gold;
  act(o,2.5,[[0,()=>P(o,"mourn",{dur:1.1,hold:true})],[.25,()=>cry(o,g?"That was my little brother.":"He was the one with the recipes.",g?"#ffd35c":"#cfe0ff",1.2)],[1.15,()=>{P(o,"raise",{dur:.8,hold:true});sfx("bossPhase",o);sfx("bossRoar",o,{pitch:g?.85:1.2});NB.ui.banner(o.name,g?"The manners are over":"No more names. Just you",{boss:true});tele(o,{r:4.6,dur:.95,dmg:12,school:o.def.school,knock:15,onEnd:q=>{boom(q,{crack:1,shake:.9,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,8,{school:o.def.school,dur:.7})}})}],[2.08,()=>P(o,"slam",.4)]],{scene:true})};
/* what they were before: two boys, late for work */
const goHome=()=>{const L=[["silverboy",S.sx,S.sz,-1],["goldboy",S.gx,S.gz,1]],m={x:(S.sx+S.gx)/2,z:(S.sz+S.gz)/2};const p0=inRoom(m.x,m.z,2.2);C.after(1.9,()=>{NB.emit("warn","A very old voice: Home, boys. The furnace is cold.");sfx("lotus",HERO());
   for(const[id,x,z,q]of L){const p={x:p0.x+q*1.05,z:p0.z},o=prop(id,p.x,p.z,{});o.model.appear(.4);o.face=0;NB.fx.column&&NB.fx.column(p.x,p.z,{school:q<0?"glass":"radiant",dur:3.2,r:1.1});NB.fx.burst(p.x,1,p.z,{school:q<0?"glass":"radiant",n:20,speed:4,size:.3,up:3});let t=0;P(o,"wind",{dur:.9});o.ai=(z1,dt)=>{t+=dt;z1.face=NB.turn(z1.face,t>1.1&&HERO()?NB.ang(z1,HERO()):0,4*dt);if(t>1.1&&!z1.b){z1.b=1;P(z1,"cast",{dur:1.1})}if(t>2.4){z1.y+=dt*(1+(t-2.4)*5);if(chance(dt*24))NB.fx.burst(z1.x+rand(-.4,.4),z1.y,z1.z+rand(-.4,.4),{school:q<0?"glass":"radiant",n:3,speed:1,size:.2})}if(z1.y>16)scrap(z1)}}})};
NB.on("death",({ent})=>{if(!S.on||!ent.def||!ent.def.horn)return;S.fell++;S.wait=0;const sl=ent===S.silver;if(sl){S.sx=ent.x;S.sz=ent.z;if(S.call)endCall(ent);if(S.suck)freeHero();clearMounts()}else{S.gx=ent.x;S.gz=ent.z}
  const o=brother(ent);if(o){C.after(.45,()=>{if(S.on&&o.alive)enrage(o)})}
  else if(S.fell>1){clearMounts();S.on=false;goHome()}});
/* the kitchen helps twice: once for the younger brother alone, once for the last brother */
const kitchen=(e,words)=>{S.pots++;cry(e,words,e===S.gold?"#ffd35c":"#cfe0ff",1.15);sfx("drum",e);summon(e,"potimp",2)};
const story=dt=>{if(!S.on)return;suckStep(dt);const h=HERO(),s=S.silver;if(NB.game.state!=="boss"||!h||!h.alive)return;
  if(!S.pots&&S.stage===1&&s.alive&&s.hp<s.maxHp*.8&&s.hp>s.maxHp*.58&&!s.act&&!s.cast&&!s.stagger)kitchen(s,"Kitchen! Bring a pot!");
  else if(S.pots<2&&S.stage===2&&S.fell===1){const k=[S.silver,S.gold].find(e=>e&&e.alive);if(k&&k.hp<k.maxHp*.5&&!k.act&&!k.cast&&!k.stagger){S.pots=1;kitchen(k,"Kitchen! A bigger pot!")}}
  if(S.stage===1&&(s.hp<s.maxHp*.55||!s.alive)&&(!s.alive||!S.suck&&!S.call&&!s.inGourd&&!(s.act&&(s.act.scene||s.act.whole)))){if(s.alive||(S.wait+=dt)>.9)bringGold()}};
const wipe=()=>{const h=HERO();if(fun)fun.g.visible=false;if(S.suck||flight){seenAgain(h);if(h)h.y=0}for(const m of S.mts){const k=NB.room?NB.room.obstacles.indexOf(m.ob):-1;if(k>=0)NB.room.obstacles.splice(k,1)}Object.assign(S,{on:false,fell:0,stage:0,pots:0,wait:0,mts:[],call:null,suck:null,silver:null,gold:null,seat:null,cam:null});flight=null;lastKing=-9;duet=false};
NB.on("roomStart",wipe);NB.on("runStart",wipe);
/* the picture shows the chairs first and then glides to the hero. The step sets it, so the picture of the talk before the fight cannot pull it away */
const camOff=()=>{const v=NB.render.view;S.cam=null;if(v.override&&v.override.r6)v.override=null};
const camSet=c=>{NB.render.view.override={r6:1,x:c.x,z:c.z,dist:c.dist,pitch:c.pitch}};
const camStep=dt=>{const c=S.cam;if(!c)return;if(!S.on){camOff();return}c.t+=dt;K.camp.t=0;const q=clamp((c.t-c.hold)/.75,0,1);if(q>=1){camOff();return}if(q>0){const f=NB.render.focus(),n=NB.render.view.now,k=q*q*(3-2*q),o=c.o||(c.o={x:c.x,z:c.z,dist:c.dist,pitch:c.pitch});c.x=lerp(o.x,f.x,k);c.z=lerp(o.z,f.z,k);c.dist=lerp(o.dist,n.dist,k);c.pitch=lerp(o.pitch,n.pitch,k)}camSet(c)};
NB.on("frame",()=>{const o=NB.render.view.override;if(S.cam&&S.on&&o&&!o.r6)camSet(S.cam)});
NB.system("lotuscave",dt=>{camStep(dt);story(dt)},26);

/* ================= the kingdom ================= */
NB.foes.deadly("twohorns",{mounts:0,lunge:0});NB.foes.deadly("goldhorn",{fan:0,chop:0});
NB.foes.kingdom(RG,{types:["patrolimp","carefulghost","rockcarrier","foxlady"],boss:"twohorns",rim:"#ffe2bc",school:"ember",born:"drop",cost:{carefulghost:1.7},cap:{carefulghost:1},
 rush:{patrolimp:"march"},shot:{carefulghost:"bottle",quickbug:"coins",foxlady:"lasso"},shot2:{foxlady:"foxfire"},blow:{rockcarrier:"slam"},pant:{carefulghost:"Counting",quickbug:"Pockets empty",foxlady:"One moment, dear"},kingsLeft:()=>S.on?2-S.fell:S.fell>1?0:2});
/* the kings think for themselves, and the careful one never comes without the quick one */
const spawn0=NB.foes.spawn;NB.foes.spawn=(id,x,z,o={})=>{const e=spawn0(id,x,z,o);if(e&&e.def&&e.def.horn){e.ai=hornAI;if(e.type==="twohorns")begin(e)}
 if(e&&id==="carefulghost"&&!o.alone){const a=rand(TAU),p=C.free(e.x+sin(a)*1.9,e.z+cos(a)*1.9,.45),q=spawn0("quickbug",p.x,p.z,{hp:o.hp,add:o.add});catchUp(e,q)}return e};
NB.on("death",({ent})=>{const m=ent.mate;if(m&&m.alive&&!m.gone){m.mate=null;C.after(.4,()=>{if(m.alive){callout(m,ent.type==="quickbug"?"I said this would happen.":"Finders keepers!","#e3b8ff");C.status(m,"swift",{dur:4,src:m})}})}});

NB.foes.horns=S;
})();
