/* The Eighty-First Trial: foes of Flower-Fruit Mountain. Somebody came home before Sun Wukong did, wearing his face, and hired a company:
   a false pig, a false monk, and every monkey who could hold a wooden sword. Four common foes, two Sun Wukongs, six ears. Built on the kit of foes.js */
"use strict";
(function(){
const K=NB.kit.foes,H=NB.kit.heroes,C=NB.combat,T=THREE;
const{MD,TYPES,CC,PI,TAU,sin,cos,abs,hyp,clamp,damp,lerp,rand,chance,pick,box,cyl,con,sph,ico,tor,lat,seg,path,around,px,pz,grp,pet,strip,walk,swing,robeArm,
  act,runAct,cancel,tele,boom,swipe,sfx,callout,glide,inRoom,wall,go,face,aimAt,ahead,shot,lob,drop,cast,chips,rush,swing1,shoo,sight,lane,ringHit,cut,smash,underfoot,prop,scrap,stagger,look,search,orbit,pickAtk}=K;
const P=(e,a,o)=>e.model.play(a,typeof o==="number"?{dur:o}:o),HERO=()=>NB.hero,RG=7;
const teach=(id,text,n=2)=>{const s=NB.save.seen||(NB.save.seen={});if((s[id]||0)>=n)return;s[id]=(s[id]||0)+1;NB.emit("warn",text)};
const cry=(e,text,color="#ffd9a0",k=1.1)=>{if(e&&e.alive&&!e.gone)NB.emit("callout",{ent:e,text,color,k})};
const re=(e,t,k=9)=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),k)};
/* length of a free line from x,z: pillars and walls end it */
const rayLen=(x,z,a,max=30)=>{const dx=sin(a),dz=cos(a);let m=max;const rm=NB.room;if(!rm)return m;for(const o of rm.obstacles){if(o.low||o.r===undefined)continue;const X=o.x-x,Z=o.z-z,u=X*dx+Z*dz;if(u<=0)continue;const q=X*X+Z*Z-u*u,r=o.r;if(q<r*r)m=Math.min(m,Math.max(.4,u-Math.sqrt(r*r-q)))}for(let l=1;l<m;l+=.5)if(!C.onFloor(x+dx*l,z+dz*l,0))return l;return m};

/* ================= bodies of the four ================= */
const R={fur:"#a8683a",furD:"#6e3c22",furL:"#d89a5c",mask:"#f7d6b0",ear:"#f0a88c",ink:"#1b1622",white:"#fff8ea",blue:"#3a86a8",blueD:"#205066",blueL:"#9fdbe4",peach:"#ff9a86",peachL:"#ffd2b4",peachD:"#e0607a",leaf:"#74b84a",leafD:"#3f7d36",leafL:"#b8e07c",nut:"#7a4a2c",nutD:"#4a2a1a",wood:"#a87440",woodL:"#dcae6c",bam:"#9cb84e",bamD:"#66862e",bamL:"#d2de86",
  pink:"#f4a6a4",pinkD:"#d07a80",pinkL:"#ffd0c8",string:"#f8ecd0",robe:"#4a5578",robeD:"#2c3350",cushion:"#e8b04a",iron:"#b8c2cc",ironD:"#66727e",kasa:"#d8452f",kasaD:"#8e2420",gold:"#ffcf52",goldD:"#a86c1e",saff:"#f4b63c",saffD:"#b87420",paper:"#f8efd8",fair:"#f2c49a",grey:"#8a8478"};
CC.drillmonkey=[R.fur,R.blue,R.leafL];CC.peachstilts=[R.peach,R.leaf,R.bamL];CC.falsepig=[R.pink,R.robe,R.string];CC.falsemonk=[R.saff,R.kasa,R.gold];CC.hairling=["#ffd76a",R.furL,R.white];CC.falseshrine=[R.kasa,R.gold,R.furL];

/* one monkey head for the whole army: a heart of pale fur, ears like handles, and an opinion */
const monkeyHead=(o={})=>{const f=o.fur||R.fur,m=o.mask||R.mask;return[[sph(.3,12,9),f,{s:[1.04,1,.96],grad:.25}],[sph(.2,10,8),m,{p:[0,-.09,.15],s:[1.12,.82,.8],grad:0,glow:.1}],...[-1,1].flatMap(q=>[
   [sph(.125,9,7),m,{p:[q*.1,.055,.2],s:[1,1.15,.7],grad:0,glow:.1}],[sph(.058,8,6),R.white,{p:[q*.105,.055,.277],glow:.4}],[sph(.034,7,5),R.ink,{p:[q*.098,.05,.318]}],[box(.13,.035,.05),R.furD,{p:[q*.115,.155,.265],r:[0,q*.25,q*(o.brow??.28)]}],
   [px(cyl(.15,.13,.05,12),PI/2),f,{p:[q*.36,.03,-.02],r:[0,q*-.35,0]}],[px(cyl(.1,.09,.06,10),PI/2),R.ear,{p:[q*.362,.03,.0],r:[0,q*-.35,0],glow:.12}]]),
  [sph(.032,6,5),R.furD,{p:[0,-.035,.325],s:[1.5,.7,.7]}],[tor(.075,.014,5,10,PI),R.furD,{p:[0,-.1,.315],r:[.25,0,PI]}],...[-.05,.04,.12].map((x,i)=>[con(.05,.2,5),f,{p:[x,.32,-.02-i*.03],r:[-.5,0,-x*4]}])]};
const mArm=(q,c,f=R.fur,l=1)=>[seg([0,.03,0],[q*.03,-.24*l,.04],.1,.08,c),seg([q*.03,-.2*l,.04],[q*.02,-.46*l,.1],.075,.06,f),[sph(.085,8,6),R.mask,{p:[q*.02,-.5*l,.11]}]];
const mLeg=(c,f=R.fur)=>[seg([0,.05,0],[0,-.2,.05],.13,.1,c),seg([0,-.18,.05],[0,-.37,-.01],.08,.06,f),[box(.15,.08,.3),R.mask,{p:[0,-.41,.06]}]];
const tailC=(f=R.fur,k=1)=>path([[0,0,0],[.02,.02,-.3*k],[.04,.24*k,-.52*k],[.02,.56*k,-.54*k],[-.04,.74*k,-.38*k],[-.05,.66*k,-.24*k]],.055,.045,f,{},7);

/* first company, second row: half a coconut on the head, a wooden sword, and a friend */
MD.drillmonkey={h:1.55,scale:1.12,step:3.6,rim:"#fff0c0",chip:"fur",bones:()=>({
  legL:{at:[-.14,.45,0],parts:mLeg(R.white)},legR:{at:[.14,.45,0],parts:mLeg(R.white)},
  body:{at:[0,.44,0],parts:[[lat([[.17,-.06],[.25,.04],[.24,.2],[.2,.4],[.1,.5]],11),R.fur,{grad:.35}],[lat([[.27,.0],[.265,.12],[.25,.28],[.215,.42],[.13,.5]],11),R.blue,{grad:.4}],[box(.05,.42,.04),R.blueL,{p:[0,.24,.245],r:[-.14,0,0]}],[cyl(.085,.085,.03,12),R.white,{p:[.12,.32,.215],r:[PI/2-.15,.35,0],glow:.3}],[box(.02,.09,.03),R.kasa,{p:[.123,.32,.235],r:[-.1,.35,0]}],[tor(.255,.045,5,14),R.kasa,{p:[0,.04,0],r:[PI/2,0,0]}],[box(.1,.24,.04),R.kasa,{p:[-.16,-.06,.22],r:[-.1,-.4,.1]}]]},
  tail:{in:"body",at:[0,.02,-.2],parts:tailC()},
  head:{in:"body",at:[0,.74,.04],parts:[...monkeyHead(),[sph(.325,12,6),R.nut,{p:[0,.12,-.03],s:[1.02,.78,1.02],r:[-.12,0,0],grad:.4}],[tor(.325,.03,5,16),R.nutD,{p:[0,.12,-.03],r:[PI/2-.12,0,0]}],[seg([-.31,.1,.02],[-.2,-.24,.12],.016,.016,R.string)[0],R.string,seg([-.31,.1,.02],[-.2,-.24,.12],.016,.016,R.string)[2]],[seg([.31,.1,.02],[.2,-.24,.12],.016,.016,R.string)[0],R.string,seg([.31,.1,.02],[.2,-.24,.12],.016,.016,R.string)[2]],...around(5,a=>[sph(.055,6,5),R.peachL,{p:[.17+sin(a)*.075,.3+cos(a)*.075,.17],s:[1,1,.5],glow:.3}]),[sph(.035,6,5),R.gold,{p:[.17,.3,.2],glow:.6}]]},
  armL:{in:"body",at:[-.25,.4,.03],parts:mArm(-1,R.white)},armR:{in:"body",at:[.25,.4,.03],parts:mArm(1,R.white)},
  sword:{in:"armR",at:[.02,-.5,.12],parts:[seg([0,-.16,0],[0,.1,0],.036,.036,R.nutD),[box(.26,.06,.09),R.kasa,{p:[0,.12,0]}],[box(.12,.78,.05),R.woodL,{p:[0,.52,0],grad:.2}],[con(.085,.16,4),R.woodL,{p:[0,.98,0],r:[0,PI/4,0],s:[1,1,.45]}],[box(.03,.6,.06),R.wood,{p:[0,.48,0]}]]}}),
 sock:{weapon:["sword",[0,.9,0]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.35]]},
 pose(B,s){const w=walk(B,s,1.05),j=sin(s.t*6);B.body.rx=.1+.2*s.mv;B.body.rz=sin(s.w)*.12*s.mv;B.rig.py+=abs(sin(s.t*3.2))*.05*(1-s.mv);B.head.rx=-.06;B.head.rz=sin(s.t*1.9)*.14;B.head.ry=sin(s.t*1.1)*.3*(1-s.mv);B.tail.ry=sin(s.t*3)*.4;B.tail.rx=.15*sin(s.t*2.3);B.armL.rx=-.4+w*.6;B.armL.rz=-.35;B.armR.rx=-.9-w*.3;B.armR.rz=.3;B.sword.rx=.7+j*.04;
  if(s.a==="wind"){B.rig.py-=.08;B.body.ry=-.8;B.body.rx=0;B.armR.rx=-2.8;B.armR.rz=.5;B.sword.rx=-.3;B.armL.rx=-1.4;B.armL.rz=.1;B.head.ry=.7;B.legL.rx=-.5;B.legR.rx=.4}
  if(s.a==="strike"){s.q=38;B.body.ry=.75;B.body.rx=.42;B.armR.rx=-1;B.armR.rz=-.45;B.sword.rx=1.75;B.legL.rx=-.9;B.legR.rx=.7;B.rig.pz=.25*swing(s.k);B.tail.rx=.5}
  /* crouch before the jump, and the jump: over he goes */
  if(s.a==="wind2"){B.rig.py-=.24;B.body.rx=.5;B.armL.rx=.7;B.armR.rx=.5;B.sword.rx=1.2;B.head.rx=-.5;B.legL.rx=-.9;B.legR.rx=-.7;B.tail.rx=-.5;B.tail.rz=sin(s.t*24)*.2}
  if(s.a==="strike2"){s.q=30;B.body.rx=.3;B.armR.rx=-2.7;B.armR.rz=0;B.sword.rx=.5;B.armL.rx=-2.4;B.legL.rx=-1.3;B.legR.rx=.7;B.tail.rx=.8}
  if(s.a==="roll"){s.q=36;const g=s.t*20;B.rig.py+=.12;B.body.rx=.9;B.head.rx=.7;B.rig.rx=g;B.rig.rxRaw=1;B.legL.rx=-1.7;B.legR.rx=-1.7;B.armL.rx=-1.4;B.armR.rx=-1.4;B.sword.rx=1.6}
  if(s.a==="wind3"){B.body.rx=-.2;B.armR.rx=-.4;B.armL.rx=-2.8;B.armL.rz=.15;B.head.rx=-.2}
  if(s.a==="strike3"){s.q=34;B.body.rx=.45;B.armL.rx=-1;B.armL.rz=.2}
  /* attention: straight as a broom, and proud of it */
  if(s.a==="cast"){const b=abs(sin(s.t*8));B.rig.py+=b*.1;B.body.rx=-.12;B.armR.rx=-3;B.armR.rz=.1;B.sword.rx=3;B.armL.rx=.05;B.armL.rz=-.05;B.head.rx=-.2;B.head.rz=0;B.head.ry=0}
  if(s.a==="dizzy"){B.rig.py-=.3;B.body.rx=-.2;B.legL.rx=-1.5;B.legR.rx=-1.4;B.legL.rz=-.2;B.legR.rz=.2;B.head.rz=sin(s.t*5)*.35;B.head.rx=cos(s.t*5)*.25;B.armL.rx=-.3;B.armR.rx=.2;B.sword.rx=1.7;B.tail.rx=-.6}}};

/* on stilts he is the tallest monkey on the mountain. Off them he is the angriest */
const peachG=(k,p=[0,0,0],r=[0,0,0])=>grp([[sph(.2,9,7),R.peach,{s:[1,.95,.96],grad:.5,glow:.12}],[con(.1,.14,7),R.peachD,{p:[0,.2,0],glow:.12}],[pz(pet(.22,.1,.04),-1.1),R.leaf,{p:[0,.17,0]}],[pz(pet(.2,.1,.04),1.2),R.leafL,{p:[0,.17,0]}]],p,r,[k,k,k]);
const STILT=1.25,stiltLeg=q=>[seg([0,.05,0],[q*.03,-.3,.05],.11,.08,R.leafD),seg([0,.35,.08],[q*.08,-STILT-.3,.02],.055,.06,R.bam),...[-.15,-.55,-.95,-1.3].map(y=>[tor(.06,.018,4,9),R.bamD,{p:[q*(.03-y*.03),y,.05],r:[PI/2,0,0]}]),[box(.2,.05,.26),R.wood,{p:[q*.04,-.38,.1]}],[box(.14,.08,.28),R.mask,{p:[q*.02,-.32,.12]}],[tor(.075,.03,5,9),R.string,{p:[q*.02,-.2,.07],r:[PI/2,0,0]}]];
const thrower=st=>({h:st?2.95:1.6,scale:1.06,step:st?2.1:4,region:RG,rim:"#ffe8d8",chip:"petal",bones:()=>({
  legL:{at:[-.17,st?STILT+.42:.45,0],parts:st?stiltLeg(-1):mLeg(R.leafD)},legR:{at:[.17,st?STILT+.42:.45,0],parts:st?stiltLeg(1):mLeg(R.leafD)},
  body:{at:[0,st?STILT+.4:.44,0],parts:[[lat([[.17,-.06],[.27,.04],[.27,.2],[.2,.42],[.1,.52]],11),R.furL,{grad:.35}],...around(9,(a,i)=>[px(pet(.42,.24,.05),PI-.38),i%2?R.leaf:R.leafD,{p:[sin(a)*.2,.16,cos(a)*.2],r:[0,a,0],grad:.4}]),...around(8,(a,i)=>[px(pet(.32,.2,.05),PI-.6),i%2?R.leafL:R.leaf,{p:[sin(a)*.12,.5,cos(a)*.12],r:[0,a,0],grad:.35}]),[tor(.25,.04,5,14),R.string,{p:[0,.12,0],r:[PI/2,0,0]}]]},
  basket:{in:"body",at:[0,.16,-.34],parts:[[lat([[.18,0],[.26,.04],[.32,.42],[.35,.48],[.31,.48]],11),R.woodL,{grad:.35}],...[.12,.24,.36].map(y=>[tor(.26+y*.14,.02,4,14),R.wood,{p:[0,y,0],r:[PI/2,0,0]}]),...peachG(.95,[-.12,.5,.06]),...peachG(.95,[.13,.5,.04],[0,1,.2]),...peachG(.9,[0,.5,-.13],[0,2,0]),...peachG(.95,[.01,.66,.0],[0,.5,0])]},
  tail:{in:"body",at:[0,.0,-.18],parts:tailC(R.furL,.9)},
  head:{in:"body",at:[0,.76,.04],parts:[...monkeyHead({fur:R.furL,brow:-.15}),[lat([[.36,.0],[.37,.03],[.2,.16],[.05,.26],[0,.27]],12),R.woodL,{p:[0,.17,-.03],r:[-.12,0,0],grad:.35}],[tor(.33,.022,4,16),R.wood,{p:[0,.19,-.03],r:[PI/2-.12,0,0]}],[pz(pet(.3,.14,.04),-.5),R.leafL,{p:[.1,.34,.04]}],[pz(pet(.26,.12,.04),-1.2),R.leaf,{p:[.1,.34,.04]}]]},
  armL:{in:"body",at:[-.25,.42,.03],parts:mArm(-1,R.furL,R.furL,1.1)},armR:{in:"body",at:[.25,.42,.03],parts:mArm(1,R.furL,R.furL,1.1)},
  peach:{in:"armR",at:[.02,-.66,.14],parts:peachG(1.15)}}),
 sock:{weapon:["peach",[0,.1,0]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.35]]},
 pose(B,s){const w=walk(B,s,st?.42:1.1),r=st?sin(s.t*1.8):sin(s.t*6)*.4;if(st){B.rig.rz=r*.045+sin(s.w)*.07*s.mv;B.rig.rx=cos(s.t*1.4)*.03;B.legL.rz=-.05-r*.03;B.legR.rz=.05-r*.03;if(s.mv<.2){B.legL.rx=sin(s.t*1.8)*.09;B.legR.rx=-sin(s.t*1.8)*.09}}
  B.body.rx=.12+.1*s.mv;B.body.rz=-r*.06;B.head.rx=.12;B.head.rz=sin(s.t*1.5)*.1;B.head.ry=sin(s.t*.9)*.25*(1-s.mv);B.tail.ry=sin(s.t*2.4)*.35;B.armL.rx=-.4+w*.2;B.armL.rz=-.7-r*.2;B.armR.rx=-1.1;B.armR.rz=.25;B.peach.rx=.6;B.basket.rz=sin(s.w)*.08*s.mv;
  if(s.a==="wind"){B.body.ry=-.75;B.body.rx=-.18;B.armR.rx=-2.9;B.armR.rz=.4;B.armL.rx=-1.6;B.armL.rz=0;B.head.ry=.6;B.peach.s=1.25}
  if(s.a==="strike"){s.q=36;B.body.ry=.6;B.body.rx=.45;B.armR.rx=-1;B.armR.rz=-.4;B.peach.s=.01;B.armL.rz=-.9}
  /* one stilt goes up, and comes down */
  if(s.a==="wind2"){B.rig.rx=-.1;B.legR.rx=-1.25;B.legR.rz=.05;B.body.rx=.1;B.armL.rz=-1.4;B.armR.rz=1.4;B.armR.rx=-.4;B.head.rx=.4}
  if(s.a==="strike2"){s.q=34;B.rig.rx=.12;B.legR.rx=-.25;B.body.rx=.4;B.armL.rz=-1.1;B.armR.rz=1.1;B.head.rx=.4}
  if(s.a==="wind3"){B.body.rx=-.3;B.armL.rx=-2.7;B.armL.rz=.3;B.armR.rx=-2.7;B.armR.rz=-.3;B.basket.py=.35;B.basket.pz=.2;B.basket.rx=.3+sin(s.t*30)*.08;B.head.rx=-.1}
  if(s.a==="strike3"){s.q=30;B.body.rx=.62;B.armL.rx=-1.3;B.armR.rx=-1.3;B.basket.rx=1.7;B.basket.py=.4;B.basket.pz=.45;B.head.rx=.2}
  if(s.a==="cast"){B.body.rx=-.1;B.armL.rx=-2.4+sin(s.t*9)*.3;B.armR.rx=-2.4-sin(s.t*9)*.3}
  if(s.a==="dizzy"){B.body.rz=sin(s.t*5)*.2;B.head.rz=cos(s.t*5)*.3;B.armL.rx=.2;B.armR.rx=.2;B.peach.s=.01}}});
MD.peachstilts=thrower(true);MD.peachstilts.region=undefined;MD.peachshort=thrower(false);

/* the snout is on a string, the belly is a cushion, the appetite is real */
MD.falsepig={h:2.45,step:1.9,rim:"#ffe0dc",chip:"petal",bones:()=>({
  legL:{at:[-.33,.6,0],parts:[seg([0,.08,0],[0,-.34,.03],.23,.17,R.robeD),[cyl(.15,.17,.12,9),R.string,{p:[0,-.36,.03]}],[box(.32,.16,.48),R.furD,{p:[0,-.51,.1]}]]},legR:{at:[.33,.6,0],parts:[seg([0,.08,0],[0,-.34,.03],.23,.17,R.robeD),[cyl(.15,.17,.12,9),R.string,{p:[0,-.36,.03]}],[box(.32,.16,.48),R.furD,{p:[0,-.51,.1]}]]},
  body:{at:[0,.6,0],parts:[[lat([[.46,-.26],[.6,-.12],[.66,.2],[.58,.56],[.46,.86],[.2,1.02]],14),R.robe,{grad:.45}],[sph(.55,13,10),R.cushion,{p:[0,.2,.22],s:[1.02,.98,.92],grad:.3}],...[-.3,-.1,.1,.3].map((x,i)=>[box(.022,.5,.02),"#fff0b8",{p:[x*.9,.22,.71-abs(x)*.55],r:[-.05,x*.9,0]}]),...[.05,.36].map(y=>[tor(.545-.06*abs(y-.2),.014,4,20),"#c4862a",{p:[0,y,.22],r:[PI/2,0,0]}]),...[[-.52,.5],[.52,.5],[-.5,-.06],[.5,-.06]].flatMap(([x,y])=>[[con(.07,.17,5),R.kasa,{p:[x,y,.42],r:[0,0,x<0?1.2:-1.2]}],[sph(.05,6,5),R.kasa,{p:[x*.96,y,.44]}]]),
    [strip([[-.44,.86,.2],[-.6,.5,.36],[-.62,.08,.34]],.17,.16,[0,1,.3],10,.03),R.robeD],[strip([[.44,.86,.2],[.6,.5,.36],[.62,.08,.34]],.17,.16,[0,1,.3],10,.03),R.robeD],[tor(.62,.07,6,20),R.kasa,{p:[0,-.1,0],r:[PI/2,0,0]}]]},
  tail:{in:"body",at:[0,-.1,-.5],parts:tailC(R.fur,1.35)},
  head:{in:"body",at:[0,1.16,.12],parts:[[sph(.34,12,9),R.fur,{s:[1.05,1,.95],grad:.3}],[lat([[.0,.09],[.2,.07],[.31,.0],[.33,-.03]],14),R.pink,{p:[0,.0,.17],r:[PI/2,0,0],s:[1.03,1,1.08]}],[px(cyl(.15,.17,.2,12),PI/2),R.pink,{p:[0,-.05,.34],grad:0}],[px(cyl(.155,.155,.04,12),PI/2),R.pinkL,{p:[0,-.05,.45],glow:.15}],...[-1,1].flatMap(q=>[[sph(.042,6,5),R.ink,{p:[q*.062,-.05,.475],s:[.8,1.2,.4]}],[sph(.07,8,6),R.white,{p:[q*.15,.1,.25],glow:.4}],[sph(.036,6,5),R.ink,{p:[q*.142,.1,.312]}],[box(.17,.045,.05),R.furD,{p:[q*.15,.2,.25],r:[0,0,q*-.22]}],[pz(px(pet(.42,.28,.05),.55),q*-1.0),R.pink,{p:[q*.19,.26,.08]}],[pz(px(pet(.3,.17,.06),.55),q*-1.0),R.pinkD,{p:[q*.215,.28,.1]}],
      [sph(.1,8,6),R.ear,{p:[q*.37,-.02,-.06],s:[.5,1,1]}],[tor(.352,.013,4,20,PI),R.string,{p:[0,.03,.02],r:[.0,q>0?PI/2:PI/2,PI/2]}]]),[sph(.26,9,7),R.ink,{p:[0,.2,-.12],s:[1.1,.72,1]}],[sph(.12,7,6),R.ink,{p:[0,.42,-.13]}],[tor(.1,.03,5,10),R.kasa,{p:[0,.36,-.13],r:[PI/2,0,0]}]]},
  armL:{in:"body",at:[-.56,.78,.06],parts:[seg([0,.08,0],[-.1,-.36,.06],.22,.19,R.robe),[tor(.18,.05,5,12),R.kasa,{p:[-.1,-.38,.06],r:[PI/2,0,0]}],seg([-.1,-.36,.06],[-.05,-.72,.18],.13,.11,R.fur),[sph(.14,8,6),R.mask,{p:[-.05,-.79,.2]}]]},
  armR:{in:"body",at:[.56,.78,.06],parts:[seg([0,.08,0],[.1,-.36,.06],.22,.19,R.robe),[tor(.18,.05,5,12),R.kasa,{p:[.1,-.38,.06],r:[PI/2,0,0]}],seg([.1,-.36,.06],[.05,-.72,.18],.13,.11,R.fur),[sph(.14,8,6),R.mask,{p:[.05,-.79,.2]}]]},
  rake:{in:"armR",at:[.05,-.8,.22],parts:[seg([0,-.6,0],[0,1.55,0],.05,.05,R.wood),[tor(.07,.025,5,10),R.gold,{p:[0,1.38,0],r:[PI/2,0,0]}],[pz(cyl(.08,.08,1.15,8),PI/2),R.ironD,{p:[0,1.56,.0]}],...[-4,-3,-2,-1,0,1,2,3,4].map(i=>[px(con(.045,.42,5),PI/2),R.iron,{p:[i*.128,1.56,.24],glow:.12}])]},
  bun:{in:"armL",at:[-.05,-.82,.3],hide:true,parts:[[sph(.17,10,7),R.white,{s:[1,.8,1],glow:.25}],...around(6,a=>[sph(.03,5,4),R.paper,{p:[sin(a)*.05,.12,cos(a)*.05]}]),[sph(.035,5,4),R.kasa,{p:[0,.14,0]}]]}}),
 sock:{weapon:["rake",[0,1.55,.3]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.45]]},
 pose(B,s,e){const w=walk(B,s,.6),br=sin(s.t*1.7);B.body.rx=-.05+.1*s.mv;B.body.rz=sin(s.w)*.13*s.mv;B.body.s=1+br*.012;B.head.rx=.08+br*.03;B.head.rz=sin(s.t*1.1)*.08;B.tail.ry=sin(s.t*2)*.4;B.armR.rx=-.55-w*.2;B.armR.rz=.16;B.rake.rx=.5;B.armL.rx=-.2+w*.4;B.armL.rz=-.3;B.bun.s=.01;
  if(s.a==="wind"){B.body.rx=-.3;B.armR.rx=-2.9;B.armR.rz=-.1;B.rake.rx=-.25;B.armL.rx=-2.7;B.armL.rz=.35;B.head.rx=0;B.legL.rx=-.4;B.legR.rx=.3;B.rig.pz=-.12}
  if(s.a==="strike"){s.q=36;B.rig.py-=.08;B.body.rx=.62;B.armR.rx=-1.15;B.armR.rz=-.15;B.rake.rx=1.95;B.armL.rx=-1.2;B.armL.rz=.35;B.head.rx=-.3;B.tail.rx=.5}
  /* it will not come out of the floor */
  if(s.a==="stuck"){const j=sin(s.t*16)*.07;B.rig.py-=.08;B.rig.pz=-.1+j;B.body.rx=.5+j;B.armR.rx=-1.15-j;B.armR.rz=-.15;B.rake.rx=1.95;B.armL.rx=-1.15-j;B.armL.rz=.35;B.legL.rx=-.6;B.legR.rx=.1;B.head.rx=-.1;B.head.rz=j*2}
  if(s.a==="wind2"){const j=abs(sin(s.t*11));B.rig.py-=.2-j*.06;B.body.rx=-.32;B.body.s=1.1+j*.05;B.armL.rx=-.4;B.armL.rz=-1.1;B.armR.rx=-.4;B.armR.rz=1.1;B.rake.rx=.2;B.head.rx=.3;B.legL.rx=-.4;B.legR.rx=-.4}
  if(s.a==="strike2"){s.q=28;const f=abs(sin(s.t*13));B.rig.py+=f*.5;B.body.rx=.1;B.body.s=1.16-f*.1;B.armL.rz=-1.6;B.armR.rz=1.6;B.legL.rx=-.6;B.legR.rx=.6;B.rake.rx=.2;B.tail.rx=.7}
  if(s.a==="wind3"){B.body.ry=-.9;B.armR.rx=-1.7;B.armR.rz=.9;B.rake.rx=1;B.armL.rx=-1.5;B.armL.rz=0;B.head.ry=.7}
  if(s.a==="strike3"){s.q=32;B.body.ry=.4;B.body.rx=.35;B.armR.rx=-1.6;B.armR.rz=-.2;B.rake.rx=2.9}
  if(s.a==="cast"){const c=abs(sin(s.t*9));B.rig.py-=.36;B.legL.rx=-1.4;B.legR.rx=-1.4;B.legL.rz=-.3;B.legR.rz=.3;B.body.rx=-.02;B.armL.rx=-2.1-c*.18;B.armL.rz=.75;B.bun.s=1;B.head.rx=.12+c*.16;B.armR.rx=-.3;B.armR.rz=.5;B.rake.rx=.3;B.body.s=1+c*.02}}};

/* very polite. The robe is borrowed, the tail is not */
MD.falsemonk={h:2.35,step:2.2,rim:"#fff2c0",chip:"petal",bones:()=>({
  body:{at:[0,0,0],parts:[[lat([[.5,.02],[.53,.08],[.4,.5],[.29,.92],[.3,1.12],[.27,1.32],[.12,1.45]],13),R.saff,{grad:.45}],[tor(.51,.04,5,18),R.saffD,{p:[0,.08,0],r:[PI/2,0,0]}],
    /* the great robe: red squares with gold seams over one shoulder */
    [strip([[-.3,1.36,.0],[-.12,1.1,.3],[.12,.72,.4],[.3,.2,.46]],.42,.66,[1,.4,0],14,.03),R.kasa,{grad:.3}],[strip([[-.3,1.36,-.04],[-.2,1.0,-.32],[.05,.6,-.44],[.1,.14,-.5]],.4,.8,[1,0,0],14,.03),R.kasa,{grad:.3}],...[.3,.62,.92].map(y=>[strip([[-.26+(.92-y)*.3,y+.16,.36+(.92-y)*.12],[.0+(.92-y)*.3,y+.02,.42+(.92-y)*.1],[.24+(.92-y)*.26,y-.08,.36+(.92-y)*.14]],.03,.03,[0,1,0],8,.02),R.gold,{glow:.35}]),[tor(.07,.024,6,12),R.gold,{p:[-.18,1.2,.27],glow:.5}],
    [sph(.1,7,5),R.mask,{p:[-.13,.06,.44],s:[1,.6,1.5]}],[sph(.1,7,5),R.mask,{p:[.13,.06,.44],s:[1,.6,1.5]}]]},
  tail:{in:"body",at:[0,.2,-.42],parts:tailC(R.fur,1.15)},
  head:{in:"body",at:[0,1.68,.05],parts:[[sph(.27,12,9),R.fair,{s:[.95,1.06,.95],grad:.12}],[sph(.24,10,8),R.mask,{p:[0,-.02,.07],s:[.98,1,.9],grad:0}],...[-1,1].flatMap(q=>[[box(.1,.018,.025),R.ink,{p:[q*.1,.02,.262],r:[0,q*.3,q*-.12]}],[box(.12,.022,.02),R.furD,{p:[q*.1,.1,.262],r:[0,q*.3,q*-.35]}],[sph(.045,6,5),R.peach,{p:[q*.15,-.07,.225]}],[px(cyl(.12,.1,.05,11),PI/2),R.fur,{p:[q*.3,.02,-.02],r:[0,q*-.35,0]}],[px(cyl(.08,.07,.06,10),PI/2),R.ear,{p:[q*.303,.02,0],r:[0,q*-.35,0]}],[strip([[q*.22,.24,.1],[q*.33,.05,.13],[q*.34,-.3,.15]],.07,.09,[1,0,0],8,.02),R.kasa,{glow:.08}]]),[tor(.06,.012,4,9,PI),R.furD,{p:[0,-.09,.278],r:[.1,0,PI]}],
    [tor(.255,.03,5,18),R.gold,{p:[0,.15,0],r:[PI/2-.08,0,0],glow:.35}],...[-2,-1,0,1,2].map(i=>[pet(.36-.03*abs(i),.2,.04),i%2?R.kasa:R.gold,{p:[sin(i*.52)*.26,.13,cos(i*.52)*.25],r:[.1*cos(i*.52),i*.52,0],glow:.25}]),...[-2,-1,0,1,2].map(i=>[sph(.036,6,5),i%2?R.gold:R.blueL,{p:[sin(i*.52)*.31,.29,cos(i*.52)*.3],glow:.7}])]},
  armL:{in:"body",at:[-.29,1.24,.03],parts:robeArm(R.saff,R.saffD,R.fur,.92)},armR:{in:"body",at:[.29,1.24,.03],parts:robeArm(R.saff,R.saffD,R.fur,.92)},
  fish:{in:"armL",at:[0,-.62,.14],parts:[[sph(.17,10,7),R.kasa,{s:[1,.85,1.1],grad:.3}],[box(.36,.03,.1),R.ink,{p:[0,-.02,.1]}],[tor(.07,.022,5,10),R.gold,{p:[0,.13,-.08]}]]},
  stick:{in:"armR",at:[0,-.62,.1],parts:[seg([0,-.08,0],[0,.42,0],.022,.026,R.woodL),[sph(.06,7,5),R.kasa,{p:[0,.44,0]}]]},
  band:{in:"head",at:[0,.62,0],hide:true,parts:[[tor(.26,.03,6,22),R.gold,{r:[PI/2,0,0],glow:1.6}],[tor(.36,.014,5,22),R.gold,{r:[PI/2,0,0],glow:1.2}],...around(8,a=>[ico(.045,0),"#fff4b0",{p:[sin(a)*.31,0,cos(a)*.31],glow:2}])]}}),
 sock:{weapon:["stick",[0,.4,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.08,.28]]},
 pose(B,s){const n=sin(s.t*1.5);B.rig.py+=abs(sin(s.w))*.03*s.mv;B.body.rx=.05+.07*s.mv;B.body.rz=sin(s.w)*.03*s.mv;B.head.rx=.1+n*.05;B.head.rz=sin(s.t*.8)*.06;B.tail.ry=sin(s.t*2.2)*.5;B.tail.rx=sin(s.t*1.6)*.1;B.armL.rx=-1.25;B.armL.rz=.35;B.armR.rx=-1.25+Math.max(0,sin(s.t*3))*.12;B.armR.rz=-.3;B.stick.rx=.5;B.band.s=.01;
  if(s.a==="wind"){B.body.rx=-.08;B.armL.rx=-2.1;B.armL.rz=-.5;B.armR.rx=-2.1;B.armR.rz=.5;B.stick.rx=.9;B.head.rx=-.1}
  if(s.a==="strike"){s.q=32;B.body.rx=.35;B.armL.rx=-1.4;B.armL.rz=.3;B.armR.rx=-1.4;B.armR.rz=-.3;B.stick.rx=1.8;B.head.rx=.1}
  /* a very deep bow */
  if(s.a==="wind2"){const k=Math.min(1,s.k*1.6);B.body.rx=1.15*k;B.head.rx=.35*k;B.armL.rx=-1.5;B.armL.rz=.6;B.armR.rx=-1.5;B.armR.rz=-.6;B.tail.rx=.9*k;B.rig.pz=-.35*k}
  if(s.a==="strike2"){s.q=30;B.body.rx=-.25;B.head.rx=-.2;B.armL.rx=-1.5;B.armL.rz=-1.1;B.armR.rx=-1.5;B.armR.rz=1.1;B.tail.rx=-.2}
  /* knock, knock, knock: the sutra */
  if(s.a==="cast"){const k=Math.max(0,sin(s.t*14));B.body.rx=.1;B.head.rx=.25+k*.06;B.head.rz=sin(s.t*7)*.1;B.armL.rx=-1.75;B.armL.rz=.42;B.armR.rx=-2.0+k*.5;B.armR.rz=-.35;B.stick.rx=.6+k*1.1;B.band.s=1+.12*k;B.band.ry=s.t*5;B.band.ryRaw=1;B.fish.s=1.1}}};

/* one plucked hair with a great opinion of itself */
MD.hairling={h:1.15,scale:.98,step:4.6,region:RG,rim:"#fff0b0",chip:"fur",bones:()=>({
  legL:{at:[-.11,.3,0],parts:[seg([0,.04,0],[0,-.26,.02],.08,.06,"#3a5680"),[box(.12,.07,.22),R.ink,{p:[0,-.27,.04]}]]},legR:{at:[.11,.3,0],parts:[seg([0,.04,0],[0,-.26,.02],.08,.06,"#3a5680"),[box(.12,.07,.22),R.ink,{p:[0,-.27,.04]}]]},
  body:{at:[0,.3,0],parts:[[lat([[.18,-.1],[.2,.0],[.18,.2],[.1,.32]],10),"#e8b03a",{grad:.3}],...around(6,(a,i)=>[px(pet(.22,.17,.04),PI-.4),i%2?"#f4c668":"#3a2014",{p:[sin(a)*.14,.04,cos(a)*.14],r:[0,a,0]}]),[tor(.19,.03,5,12),"#c03a2c",{p:[0,.05,0],r:[PI/2,0,0]}]]},
  tail:{in:"body",at:[0,-.02,-.14],parts:tailC("#b2572b",.75)},
  head:{in:"body",at:[0,.52,.03],parts:[...grp(monkeyHead({fur:"#b2572b",brow:.36}),[0,0,0],[0,0,0],[.88,.88,.88]),[tor(.26,.025,5,16),"#ffd75a",{p:[0,.1,0],r:[PI/2-.1,0,0],glow:.6}]]},
  armL:{in:"body",at:[-.17,.24,.02],parts:mArm(-1,"#e8b03a","#b2572b",.8)},armR:{in:"body",at:[.17,.24,.02],parts:mArm(1,"#e8b03a","#b2572b",.8)},
  staff:{in:"armR",at:[.02,-.4,.1],parts:[seg([0,-.55,0],[0,.55,0],.03,.03,"#2c2c36"),...[-.55,.55].map(y=>[cyl(.042,.042,.16,7),"#ffd75a",{p:[0,y,0],glow:.5}])]}}),
 sock:{weapon:["staff",[0,.5,0]],head:["head",[0,.1,.2]],mouth:["head",[0,-.1,.3]]},
 pose(B,s){const w=walk(B,s,1.3);B.body.rx=.15+.35*s.mv;B.head.rx=-.1-.25*s.mv;B.head.rz=sin(s.t*3)*.15;B.tail.rx=.2;B.tail.ry=sin(s.t*5)*.4;B.armL.rx=-.5+w*.7;B.armR.rx=-1-w*.3;B.staff.rx=1.2;
  if(s.a==="wind"||s.a==="cast"){const j=sin(s.t*40)*.06;B.rig.py+=.05+abs(sin(s.t*12))*.16;B.body.s=1.05+s.k*.3;B.body.rz=j;B.armL.rx=-2.9;B.armR.rx=-2.9;B.staff.rx=1.5}}};

/* ================= two Sun Wukongs, and what is under one of them =================
   Both are built from the bones of our own hero, dressed for a war with heaven: gold scales, red cape, a cap with two long plumes.
   The false one is the same body to the last hair. Only his ears are honest. */
const{DEF,FACES,FB,HEADS,STEP_L,STEP_R,REST,a:pt,loft,tube,sheet,rod,ring,slab,ball,dot,both,flip,sf,ballS}=H;
const G={gold:"#ffcb4a",gold2:"#b8701c",red:"#d23a2a",red2:"#7c1a1c",plume:"#e8502e",plume2:"#ffcf5a",ink:"#2a1512",jade:"#5fc9a4"};
/* russet to ash, honey to soot, gold to old gold: every colour of the monkey has a night side */
const NIGHT={"#b2572b":"#857b9c","#672a18":"#3d3553","#e59a55":"#cfc3e4","#f3d3a6":"#d8cede","#c08a62":"#8f82a6","#e0a63a":"#4c4170","#9c6320":"#292243","#f3e6c6":"#b9adc8","#c2ab7c":"#77698c","#3a5680":"#6d2c4c","#1d2c4a":"#351529","#f4c668":"#a59fb4","#cf8a34":"#635c78","#2a1512":"#17111f","#33343d":"#453c55","#1b1c23":"#211a2c","#ffc845":"#c9962c","#c47d1e":"#6b4712","#d6bc7e":"#8a7fa0","#927640":"#4e4565","#7c4434":"#4a3f5e","#4c241d":"#2a2238","#8a4a2c":"#5a4a72",
  "#b9602c":"#857b9c","#7a3018":"#3d3553","#e79a52":"#cfc3e4","#f7d9b4":"#ddd2e2","#e0a679":"#a294b6","#dc9468":"#8f6f9c",[G.gold]:"#b88a2c",[G.gold2]:"#54380f",[G.red]:"#5b2a63",[G.red2]:"#241030",[G.plume]:"#7d4aa0",[G.plume2]:"#c9b6e6"};
/* the war coat is crimson, so that gold and tiger hide stand apart from it even from above */
const DAY={"#e0a63a":"#c8402c","#9c6320":"#6e1a1c","#8a4a2c":"#f0c04a"},day=l=>l.map(p=>Array.isArray(p)&&(DAY[p[1]]||p[2]&&DAY[p[2].c2])?[p[0],DAY[p[1]]||p[1],p[2]&&DAY[p[2].c2]?Object.assign({},p[2],{c2:DAY[p[2].c2]}):p[2]]:p);
const nightC=c=>NIGHT[c]||c,_c=new T.Color(),_h={h:0,s:0,l:0};
const night=l=>l.map(p=>{if(Array.isArray(p))return[p[0],nightC(p[1]),p[2]&&p[2].c2?Object.assign({},p[2],{c2:nightC(p[2].c2)}):p[2]];
  const q=p.clone(),A=q.attributes.color.array;for(let i=0;i<A.length;i+=3){const gr=A[i+1]/(A[i]+.001),bg=A[i+2]/(A[i+1]+.001);if(gr>.7&&gr<1&&bg<.6||gr>.55&&gr<1&&bg<.3){A[i]*=.66;A[i+1]*=.54;A[i+2]*=.4;continue}_c.setRGB(A[i],A[i+1],A[i+2]);_c.getHSL(_h,T.LinearSRGBColorSpace);const k=clamp(_h.l*1.05,0,1);_c.setHSL(.73,.2+.1*(1-k),k,T.LinearSRGBColorSpace);A[i]=_c.r;A[i+1]=_c.g;A[i+2]=_c.b}q.userData.m=p.userData.m;return q});

/* one more pair of ears, and one more */
const EARS=[[.215,.395,-.06,-.62,1.12],[.225,.105,-.05,.5,.98]];
const earPair=(k,tell)=>{const[x,y,z,r,s]=EARS[k],f=["#857b9c","#ddd2e2","#8f6f9c"],m=1.5,w=s*m;
  /* the tell: ears like open fans, turned up to whoever looks from above */
  if(tell){const X=x+[.15,.15][k],Y=y+[.1,-.02][k],Z=z+[-.02,.12][k],q=[-.75,0,k?-.35:.5],c=Math.cos(q[2]),n=sin(q[2]),o=(u,v,w)=>[X+u*c-v*n,Y+u*n+v*c,Z+w];return both([sf(ballS,"#8a3aa0",[X,Y,Z],[.21,.15,.035],q,{glow:.15}),sf(ballS,"#8a3aa0",o(.17,.03,0),[.1,.07,.03],[q[0],0,q[2]+.35],{glow:.15}),sf(ballS,"#ffc0b4",o(.02,.008,.024),[.165,.108,.03],q,{glow:.3}),sf(ballS,"#d8506a",o(-.05,0,.044),[.09,.055,.022],q,{glow:.2}),sf(ballS,"#8a3aa0",o(-.17,-.01,.01),[.09,.07,.05],q,{glow:.1})])}
  return both([sf(ballS,f[0],[x+.05*m,y+(k?-.02:.05)*m,z],[.026*w,.098*w,.08*w],[0,-.8,r],{c2:"#3d3553"}),sf(ballS,f[1],[x+.058*m,y+(k?-.02:.05)*m,z+.02],[.02*w,.078*w,.06*w],[0,-.8,r]),sf(ballS,f[2],[x+.066*m,y+(k?-.022:.045)*m,z+.036],[.014*w,.048*w,.034*w],[0,-.8,r])])};

/* the war dress over the travelling coat */
const TORB=[[-.055,.156,.134],[.06,.176,.146],[.18,.206,.158],[.285,.2,.146],[.335,.15,.118]];
const at=(q,y,out=0)=>{let i=0;while(i<TORB.length-2&&TORB[i+1][0]<y)i++;const p=TORB[i],n=TORB[i+1],u=clamp((y-p[0])/(n[0]-p[0]),0,1);return[sin(q)*(lerp(p[1],n[1],u)+out),y,cos(q)*(lerp(p[2],n[2],u)+out)]};
const armour=()=>[pt(loft(TORB,18,2.2),G.gold,0,1,0,{c2:G.gold2,grad:.25}),
  /* four rows of scales, each row on a dark line */
  ...[.235,.165,.095,.025].flatMap((y,j)=>[pt(ring(1,.07,20,5),G.gold2,[0,y+.036,0],[at(PI/2,y)[0]+.003,at(0,y)[2]+.003,.12],[PI/2,0,0],{grad:0}),...H.around(16,(s,c,q)=>{const p=at(q+(j%2)*PI/16,y,.008);return pt(slab(.062,.072,.016,.007),j%2?"#ffdb78":G.gold,p,1,H.yxz(-.12,q+(j%2)*PI/16),{c2:G.gold2,grad:.1})})]),
  /* the mirror over the heart, a collar of red silk with the knot in front */
  pt(ring(.066,.015,18,6),G.gold2,[0,.17,.172],1,[-.06,0,0]),pt(ball,"#fff3cf",[0,.17,.166],[.06,.06,.02],0,{glow:.35,grad:0}),pt(ball,G.jade,[0,.17,.184],[.02,.02,.012],0,{glow:.5}),
  pt(tube([[-.13,.335,.05],[-.07,.31,.13],[0,.295,.155],[.07,.31,.13],[.13,.335,.05],[.09,.37,-.07],[-.09,.37,-.07],[-.13,.335,.05]],[.034],8,28),G.red,0,1,0,{c2:G.red2}),pt(ball,G.red,[0,.285,.17],[.045,.036,.034],0,{c2:G.red2}),
  pt(ring(.162,.026,20,6),G.red,[0,-.035,0],[1.02,.9,1],[PI/2,0,0],{c2:G.red2})];
/* shoulder: a gold wave with a red lining */
const shoulder=()=>[pt(loft([[.095,.02],[.085,.075],[.03,.122],[-.04,.136],[-.075,.128]],14),G.gold,[.012,0,0],1,0,{c2:G.gold2}),pt(ring(.13,.016,16,5),G.red,[.012,-.072,0],1,[PI/2,0,0],{c2:G.red2}),pt(ring(.11,.012,16,5),"#ffe39a",[.012,.045,0],1,[PI/2,0,0]),pt(tube([[.08,.06,0],[.15,.1,0],[.19,.17,0],[.165,.215,0]],[.04,.032,.022,.004],7,12),G.gold,0,1,0,{c2:G.gold2,glow:.1})];
const cap=()=>[pt(loft([[.33,.2,.19,0,-.02],[.375,.195,.185,0,-.022],[.4,.17,.165,0,-.025]],18,2.1),G.gold,0,1,0,{c2:G.gold2}),
  /* five tongues of a gold flame, a red stone in the middle */
  ...[-2,-1,0,1,2].map(i=>pt(tube([[sin(i*.42)*.19,.375,cos(i*.42)*.185-.02],[sin(i*.46)*.215,.44+(2-abs(i))*.012,cos(i*.46)*.205-.02],[sin(i*.4)*.2,.5+(2-abs(i))*.045,cos(i*.4)*.17-.02]],[[.045,.014],[.036,.012],[.003,.003]],6,9),i?G.gold:"#ffe08a",0,1,0,{c2:G.gold2,glow:.22})),
  pt(ball,G.red,[0,.425,.196],[.026,.034,.016],0,{glow:.45}),...both([pt(ball,G.red,[.185,.375,.02],[.03,.03,.03],0,{glow:.25}),pt(ring(.03,.009,10,5),"#ffe39a",[.2,.375,.02],1,[0,PI/2,0])])];

/* a face for the one who heard everything: ash mask, black tears, gold slits, and a very old smile */
FACES.sage=FACES.monk;
FACES.sixears={w:.44,ey:.236,y0:.0,skin:"#857b9c",sh:[.52,.44,.62],paint(g,e){const B=FB,HEART=k=>{const r=[[0,-34],[20,-68],[60,-94],[104,-80],[124,-36],[116,6],[100,42],[92,84],[80,128],[46,166],[0,178]].map(([x,y])=>[x*k,(y-30)*k+30]);return r.concat(r.slice(1,-1).reverse().map(([x,y])=>[-x,y]))};
  B.soft(g,0,30,215,240,"#cfc3e4",.22);for(let i=0;i<6;i++)B.blob(g,HEART(1.16-i*.028),B.rgba("#241c36",.14));
  B.blob(g,HEART(1),B.lin(g,-90,170,[0,"#c8bcd2"],[.4,"#eae0ea"],[1,"#cdbfd4"]));
  const c=B.curve(HEART(1.02).concat([HEART(1.02)[0]]),6);for(let i=1;i<c.length-1;i+=3){const[x,y]=c[i],a=Math.atan2(y-30,x),l=(y>60?6:12)+(i*7%5)*3,ix=x-cos(a)*l*.95,iy=y-sin(a)*l*.95;B.stroke(g,[[x+cos(a)*9,y+sin(a)*9],[x-cos(a)*2,y-sin(a)*2+3],[ix,iy+7]],[13,9,0],"#4a4062")}
  B.soft(g,0,-60,120,36,"#4a3a66",.55);
  /* war paint: dark sockets, one long tear under each eye, a cut across the nose */
  for(const s of[-1,1]){B.soft(g,s*62,0,56,46,"#3a2452",.85);B.shape(g,[[s*50,18],[s*82,22],[s*76,60],[s*70,108],[s*64,66]],"#3a2452",8);B.shape(g,[[s*96,10],[s*112,4],[s*106,44],[s*100,66]],"#3a2452",8)}
  B.shape(g,[[-9,-96],[0,-112],[9,-96],[5,-58],[0,-46],[-5,-58]],"#6d2c4c",8);
  B.soft(g,0,106,78,42,"#f4ecf2",.7);B.soft(g,0,78,30,13,"#5a3f70",.6);B.stroke(g,[[-14,76],[-7,82],[-1,77],[1,77],[7,82],[14,76]],[0,5,2,2,5,0],"#241430");B.stroke(g,[[0,84],[0,94]],[2,0],"#3a2452",{al:.6});
  for(const s of[-1,1]){const E={x:60,w:38,up:24,lo:15,tilt:.3,ir:19,lw:10,tail:14,wing:12,iris:["#5a2c00","#e08a08","#ffd23c","#fff6b0"],slit:.24,beam:"#ffb020",white:"#2a1c34",white2:"#120a18",line:"#120a18",shade:"#241030",shadeK:.6,iy:0,look:[0,0]};
    B.eye(g,Object.assign(E,{side:s},e===1?{mode:"blink"}:e===2?{mode:"squeeze"}:e===3?{open:1.1}:{open:.92}));
    B.brow(g,{side:s,x0:40,p:[[14,-20],[42,-44],[76,-60],[116,-66]],w:[10,19,13,0],col:"#2a2038",hair:6,...(e===3?{rot:-.14,dy:6}:e===2?{rot:.16}:{})})}
  if(e===3)B.mouth(g,{mode:"shout",y:124,w:42,h:25,fang:1,line:"#120a18",shade:"#5a3f70"});else if(e===2)B.mouth(g,{mode:"grit",y:124,w:38,h:13,fang:1,line:"#120a18",shade:"#5a3f70"});
  else{B.stroke(g,[[-62,96],[-46,113],[-18,121],[16,121],[46,113],[62,94]],[0,5,6.4,6.4,5,0],"#120a18");for(const s of[-1,1])B.shape(g,[[s*36,114],[s*48,109],[s*41,133]],"#fffaf0",3);B.stroke(g,[[-40,117],[0,124],[40,117]],[0,2,0],"#fffaf0",{al:.5})}
}};

/* two poses a hero never needs: holding on, holding still, holding forth */
const MOVES={
 windA:{sd:.12,k:[[.55,"O",{R:[-1.35,.36,.46],W:[-2.2,.95,0],g:0,L:[.35,-.02,.55],eR:.5,c:[-.14,-.7,.08],h:[.02,-.4,0],n:[.05,.8,0],p:[-.02,-.12,-.14],...STEP_L}],[1,"s",{c:[-.18,-.84,.1],p:[-.02,-.14,-.18]}]],hold:true},
 /* called out: a fist on the heart, one arm up */
 here:{hold:true,k:[[.3,"O",{L:[.5,.62,.42],eL:.9,c:[-.1,.1,.05],n:[-.1,0,.1],lift:.14,p:[0,.02,0]}],[.5,"i",{lift:0}],[1,"s",{}]]},
 what:{hold:true,k:[[.3,"o",{n:[-.05,-.5,.3],c:[.05,-.25,.05],L:[.6,-.1,.35],eL:.9}],[1,"s",{}]]},
 point:{hold:true,k:[[.35,"O",{L:[.05,.08,.62],eL:.5,c:[.1,-.45,0],h:[0,-.15,0],n:[-.05,.4,0],p:[0,-.06,.1],...STEP_L}],[1,"s",{}]]},
 laugh:{loop:true,d:1,k:[[0,"s",{L:[.35,-.26,.3],eL:.6,R:[-1.3,-.2,.5],W:[-1.4,1.3,0],c:[-.3,0,0],n:[-.3,0,0],p:[0,-.05,-.04],h:[-.05,0,0]}]],fn(P,k,t){const s=abs(sin(t*13));P[9]+=s*.09;P[12]+=s*.1;P[4]+=s*.02}},
 raise:{hold:true,glow:.5,k:[[.4,"O",{R:[-.35,.56,.46],W:[.05,1.45,0],g:0,L:[1.4,.2,.55],eR:.5,eL:.6,c:[-.2,0,0],n:[-.25,0,0],p:[0,.02,0],x:[.25],fR:[-.22,0,-.04,.2,-.4],fL:[.22,0,.06,.2,.4]}],[1,"s",{}]]},
 stagger:{loop:true,d:1.4,k:[[0,"s",{R:[-.4,-.12,.5],W:[-.1,1.3,0],g:0,L:[.9,-.55,.4],c:[.42,.1,.12],h:[.3,0,0],n:[.3,0,.1],p:[0,-.3,0],fR:[-.2,0,-.24,.7,-.4],fL:[.2,0,.16,0,.4]}]],fn(P,k,t){P[11]+=sin(t*4)*.12;P[14]+=sin(t*4-.6)*.3;P[12]+=cos(t*4)*.12}},
 /* one leg drawn up, eyes shut, a hand behind the ear: he has stopped looking and started listening */
 listen:{loop:true,d:2,glow:.8,k:[[0,"s",{L:[.62,.34,.24],eL:1.5,R:[-1.2,-.1,.46],W:[-1.3,1.45,0],g:0,c:[.02,.18,.1],h:[0,.1,0],n:[.12,-.45,.34],p:[0,-.02,0],fR:[-.02,0,.02,0,-.1],fL:[.12,.34,.1,.4,.5]}]],fn(P,k,t){P[14]+=sin(t*3)*.05;P[4]+=sin(t*2.4)*.015}},
 parry:{at:.3,sd:.1,k:[[.3,"I",{R:[-.1,.0,.62],W:[.2,.1,0],c:[.2,.4,0],n:[-.1,-.3,0],p:[0,-.14,.22],...STEP_R}],[.6,"l",{}],REST]},
 /* staff against staff */
 clash:{loop:true,d:.7,glow:.4,k:[[0,"s",{R:[-.42,-.02,.5],W:[1.35,.38,0],g:1,gz:.62,eR:.5,eL:.6,c:[.3,0,0],h:[.24,0,0],n:[-.3,0,0],p:[0,-.2,.16],fR:[-.2,0,-.42,.5,-.3],fL:[.18,0,.3,0,.1]}]],fn(P,k,t){P[5]+=sin(t*17)*.02;P[9]+=sin(t*31)*.02;P[10]+=sin(t*5)*.12;P[24]+=sin(t*37)*.03}},
 /* the long staff: braced like a gunner */
 aim:{hold:true,glow:.6,k:[[.35,"O",{R:[-1.9,-.14,.42],W:[-.05,.02,0],g:1,gz:.44,eR:.6,eL:.3,x:[-.2],c:[.05,-.75,0],h:[.05,-.4,0],n:[0,1.05,0],p:[0,-.2,-.16],...STEP_L}],[1,"s",{p:[0,-.24,-.22]}]]},
 thrust:{hold:true,glow:1,k:[[.12,"I",{R:[-.2,-.04,.63],W:[.02,.0,0],g:0,L:[2.1,.0,.52],c:[.22,.5,0],h:[.16,.3,0],n:[-.18,-.6,0],p:[0,-.22,.24],...STEP_L}],[1,"s",{}]]},
 crouch:{hold:true,k:[[.5,"O",{R:[-1.5,-.25,.46],W:[-2.4,.5,0],g:0,L:[1.2,-.4,.48],c:[.5,0,0],h:[.45,0,0],n:[-.6,0,0],p:[0,-.36,-.04],sq:-.1}],[1,"s",{sq:-.14}]]},
 air:{hold:true,k:[[.3,"O",{R:[-.3,.5,.38],W:[.05,2.3,0],g:1,gz:-.3,eR:.7,eL:.6,c:[-.4,0,0],h:[-.15,0,0],n:[.3,0,0],lift:0,x:[.5],fR:[-.13,.34,-.2,.9,0],fL:[.13,.5,.16,.3,0]}],[1,"s",{}]]},
 down:{at:.18,sd:.08,k:[[.18,"I",{R:[-.08,-.2,.6],W:[0,-.4,0],g:1,gz:-.3,c:[.5,.05,0],n:[-.4,0,0],x:[.6],p:[0,-.36,.06],h:[.3,0,0],sq:-.2,...STEP_L}],[.3,"b",{sq:.02}],[.6,"l",{}],REST]},
 pluck2:{hold:true,k:[[.3,"O",{L:[.2,.18,.24],eL:1.2,n:[.15,-.2,.1],c:[.1,.1,0]}],[.55,"o",{L:[.15,-.02,.34],n:[.1,0,0]}],[.72,"i",{L:[.05,.05,.6],c:[.25,0,0],n:[-.2,0,0],p:[0,-.12,.1]}],[1,"s",{}]]},
 /* standing on a cloud, arms folded, in no hurry */
 ride:{loop:true,d:3,k:[[0,"s",{R:[-.3,-.24,.32],W:[-2.6,1.2,0],g:0,L:[.25,-.22,.34],eR:.5,eL:.5,c:[-.1,-.2,0],h:[0,-.15,0],n:[-.02,.3,0],p:[0,-.03,0],fR:[-.16,0,-.12,0,-.5],fL:[.14,0,.12,0,.3]}]],fn(P,k,t){P[4]+=sin(t*2)*.012;P[8]+=sin(t*1.4)*.04}},
 /* a furious ball */
 tumble:{loop:true,d:.34,k:[[0,"s",{R:[-.6,.1,.5],W:[-.6,.6,0],L:[.6,.1,.5],eR:.8,eL:.8,c:[.5,0,0],h:[.4,0,0],p:[0,-.1,0],turn:0,...{fR:[-.16,.3,-.2,.9,0],fL:[.16,.4,.2,.3,0]}}],[1,"l",{turn:TAU}]]},
 kneel:{hold:true,k:[[.25,"O",{c:[-.2,0,0],p:[0,-.05,-.12]}],[.5,"i",{R:[-.6,-.5,.44],W:[-.3,.02,0],g:0,L:[.5,-.55,.42],c:[.5,0,.05],h:[.3,0,0],n:[.35,0,0],p:[0,-.42,0],fR:[-.2,0,-.36,1.2,-.2],fL:[.2,0,.2,0,.3]}],[1,"s",{}]]}
};
const sageDef=(id,o)=>Object.assign({},DEF.monk,o,{moves:Object.assign({},DEF.monk.moves,MOVES),
 idle(P,t){P[13]+=sin(t*.9)*.12+.14*Math.max(0,sin(t*2.7))*Math.max(0,sin(t*.37));P[14]+=sin(t*1.15)*.06;P[24]+=sin(t*1.9)*.05;P[4]+=abs(sin(t*3.1))*.014},
 build(k){const F=id==="sixears",T1=F?night:day,{cloth,group,rig}=k,add=(b,key,fn,o2)=>k.add(b,key,()=>T1(fn()),o2),face=(b,key,fn,o2)=>k.face(b,key,()=>T1(fn()),o2);
  DEF.monk.build(Object.assign({},k,{add,face,pair:(b,fn,more)=>k.pair(b,()=>T1(fn()).concat(b==="u"?T1(shoulder()):[]),more&&(()=>T1(more())))}));
  add("chest","armour",armour);add("head","cap",cap);
  /* the cape: two falls that lag, torn at the hem on the one who slept in his */
  const hem=u=>F?.09*abs(sin(u*13+1))+.05*abs(sin(u*29)):.02*abs(sin(u*PI*3)),c1=cloth("chest",[0,.33,-.12],.4,{axis:[0,-1,-.42],n:[0,.15,-1],min:.12,k:30,d:4,g:9,wob:1.4,cone:.2}),c2=cloth(c1,[0,-.37,-.155],.42,{axis:[0,-1,-.34],n:[0,.1,-1],min:-.1,k:18,d:3.2,g:10,wob:2.2,cone:.0});
  const f1=(u,v)=>{const x=(u-.5)*2,w=lerp(.17,.3,v);return[x*w,-v*.4,-.155*v+.05*(x*x-.4)*(1-v*.5)-.02*cos(x*9)*v]},f2=(u,v)=>{const x=(u-.5)*2,w=lerp(.3,.4,v);return[x*w,-v*(.46-hem(u)*(v>.8?1:0))-hem(u)*0,-.14*v-.02*cos(x*9)*(1-v*.2)+.03*(x*x-.4)*.5]};
  add(c1,"cape1",()=>[pt(sheet(id+"cp1",f1,10,5,.022),G.red,0,1,0,{c2:"#b02a24"}),...both([pt(ball,G.gold,[.165,0,.02],.034,0,{glow:.2})])]);
  add(c2,"cape2",()=>[pt(sheet(id+"cp2",f2,14,6,.022),G.red,0,1,0,{c2:G.red2}),...(F?[]:[pt(sheet(id+"cp3",(u,v)=>{const p=f2(u,lerp(.9,.99,v));return[p[0],p[1],p[2]]},14,1,.034),G.gold,0,1,0,{grad:0})])]);
  /* two plumes, as long as he is tall: each a pair of bent quills that join without a corner */
  for(const s of[1,-1]){const A=[[0,0,0],[s*.05,.2,.03],[s*.15,.4,-.02],[s*.27,.55,-.14]],B1=[[0,0,0],[s*.1,.1,-.13],[s*.17,.08,-.32],[s*.2,-.05,-.5],[s*.2,-.2,-.6]],band=(L,r0,r1,ks)=>ks.map(u=>{const x=u*(L.length-1),i=Math.min(L.length-2,x|0),k=x-i,p=L[i].map((v,q)=>lerp(v,L[i+1][q],k)),d=L[i+1].map((v,q)=>v-L[i][q]),n=hyp(d[0],hyp(d[1],d[2]));const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(d[0]/n,d[1]/n,d[2]/n)));return pt(ring(lerp(r0,r1,u),.0085,10,5),i%2?G.ink:G.plume2,p,1,[e.x,e.y,e.z],{grad:0})}),ln=v=>hyp(v[0],hyp(v[1],v[2]));
   const q1=cloth("head",[s*.08,.42,-.02],ln(A[3]),{axis:A[3],k:230,d:8,g:1.5,cone:.75,wob:3}),q2=cloth(q1,A[3],ln(B1[4]),{axis:B1[4],k:70,d:4.2,g:2.5,cone:.55,wob:5}),sd=s>0?"L":"R";
   add(q1,"plumeA"+sd,()=>[pt(tube(A,[[.026,.026],[.04,.03],[.045,.03],[.042,.028]],8,16),G.plume,0,1,0,{grad:0,glow:.1}),...band(A,.036,.045,[.35,.68])]);
   add(q2,"plumeB"+sd,()=>[pt(tube(B1,[[.042,.028],[.044,.028],[.038,.024],[.026,.018],[.003,.003]],8,20),G.plume,0,1,0,{grad:0,glow:.1,c2:G.plume2}),pt(ball,G.plume,[0,0,0],[.041,.03,.036],0,{grad:0,glow:.1}),...band(B1,.045,.03,[.2,.42,.64,.84])])}
  /* the ears nobody is meant to see */
  rig.extra.six=[];for(const i of[0,1]){if(F)face("head","six"+i,()=>[]&&earPair(i,false).map(p=>p));else{const g=group("head");g.scale.setScalar(.001);g.visible=false;face(g,"six"+i,()=>earPair(i,true),{moves:false,cast:false});rig.extra.six.push(g)}}
 }});
/* night() must not touch ears that are painted already */
for(const c of["#857b9c","#ddd2e2","#8f6f9c","#3d3553"])NIGHT[c]=c;
DEF.sage=sageDef("sage",{color:"#ffd76a",rimCol:"#fff0c0",rim:.5});DEF.sixears=sageDef("sixears",{color:"#b98cff",rimCol:"#e0b8ff",rim:.62,ink:"#120a1a"});

/* the shadow on the floor tells how many tails there are */
const tailShade=(()=>{const m={};return n=>{if(m[n])return m[n];const s=[],blob=(x,z,rx,rz,k=18)=>{const c=[];for(let i=0;i<k;i++)c.push([x+sin(i/k*TAU)*rx,z+cos(i/k*TAU)*rz]);for(let i=1;i<k-1;i++)s.push([c[0],c[i],c[i+1]])};
  const tail=(p,w)=>{const cv=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(q[0],0,q[1]))),N=26,L=[],R=[];for(let i=0;i<=N;i++){const k=i/N,c=cv.getPoint(k),t=cv.getTangent(k),u=w*(1-k*.35);L.push([c.x+t.z*u,c.z-t.x*u]);R.push([c.x-t.z*u,c.z+t.x*u])}for(let i=0;i<N;i++)s.push([L[i],R[i],L[i+1]],[R[i],R[i+1],L[i+1]]);const e=p[p.length-1];blob(e[0],e[1],w*.95,w*.95,10)};
  blob(0,0,.62,.5,26);if(n>1){tail([[.25,.15],[1,.3],[1.55,-.1],[1.75,-.75],[1.35,-1.15],[1.0,-.85],[1.2,-.55]],.095);tail([[.2,.25],[.8,.85],[1.55,1.0],[2.05,.6],[2.0,.15],[1.68,.15],[1.66,.42]],.095)}else tail([[.25,.2],[1,.6],[1.6,.45],[1.95,-.1],[1.7,-.6],[1.32,-.45],[1.42,-.12]],.095);
  const P=new Float32Array(s.length*9);let i=0;for(const t of s)for(const q of t){P[i++]=q[0];P[i++]=0;P[i++]=q[1]}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.userData.shared=true;return m[n]=g}})();
const shadeMat=()=>new T.MeshBasicMaterial({color:"#1a1024",transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});

/* the hero's rig, taught to behave like a foe */
const sageBody=(id,sc,tails)=>{const m=H.make(id),root=m.root,rig=m.rig,u=rig.mat.userData.u,six=rig.extra.six,V=new T.Vector3();let fl=0,k0=1,born=1,bd=0,ears=0,dead=false,sm=sc;root.scale.setScalar(sc);
  const sh=tails?new T.Mesh(tailShade(tails),shadeMat()):null;if(sh){sh.renderOrder=1;sh.position.y=.035;root.add(sh)}
  const M={root,rig,B:rig.B,s:{a:"idle"},h:1.42*sc,weight:2.6,chip:"fur",cc:id==="sixears"?["#857b9c","#c9962c","#cfc3e4"]:["#ffcb4a","#b2572b","#d23a2a"],ears:0,grow:0,violet:0,shade:sh,
   play(n,o={}){M.s.a=n;if(n==="stagger"||n==="listen"||n==="clash"||n==="ride"||n==="tumble"||n==="laugh")m.play(n,{});else m.play(n,{dur:o.dur,hit:o.hit,loop:o.loop&&n!=="cast"?o.loop:undefined})},
   appear(s){born=0;bd=s},setElite(col,s){sm=sc*(s?s/1.26*1.12:1.1)},hit(a,k,crit){fl=crit?.14:.07;m.play("hit")},knockAir(){},land(){},fling(){},
   socket(n,v){return m.socket(n==="mouth"?"head":n,v)},dispose(){if(sh)sh.material.dispose();m.dispose()},
   update(dt,e){if(born<1)born=Math.min(1,born+dt/(bd||.01));const st=e.statuses;let q=dt;if(st)for(const x of st)if(x.id==="freeze"||x.def.still)q=0;else if(x.id==="chill")q*=.7;
     if(e.alive===false&&!dead){dead=true;m.play("die",{dur:1})}
     const h=e.hitT;e.hitT=0;m.update(q,e);e.hitT=h;fl=Math.max(0,fl-dt);u.flash.value=e.alive===false?u.flash.value:Math.min(.34,fl*3.4);
     ears=damp(ears,M.ears,M.ears>ears?26:7,dt);for(const g of six){g.visible=ears>.03;const j=1+.12*sin(rig.t*38)*Math.min(1,ears);g.scale.set(ears*j,ears*(2-j),ears*j)}
     const vi=Math.max(M.violet,ears*.2);u.tint.value.setRGB(1-.22*vi,1-.34*vi,1+.06*vi);if(vi>.01){u.rim.value+=vi*.8;u.rimCol.value.lerp(_c.set("#f07cff"),vi)}
     const b=born<1?1-Math.pow(1-born,3):1;root.scale.setScalar(sm*Math.max(.02,b));
     if(sh){sh.rotation.y=-root.rotation.y;sh.position.y=(.04-(e.y||0))/sm;sh.visible=e.alive!==false&&!(e.y>7);sh.material.opacity=.6*clamp(1-(e.y||0)*.1,.25,1);const w=M.wag||1;sh.scale.set(w,1,1+.05*sin(rig.t*2.2))}if(M.gone7)root.visible=false}};
  return M};
const BODY={sagereal:()=>sageBody("sage",1.95,1),sagefalse:()=>sageBody("sage",1.95,2),sixears:()=>sageBody("sixears",2.1,2)};
const foe0=NB.models.foe;NB.models.foe=id=>{const b=BODY[id];if(b)try{return b()}catch(x){NB.fail(x,"sage body")}return foe0(id)};
for(const id in BODY)MD[id]=MD[id]||{h:2.4,noMesh:true};

/* ================= the hired company: what they do ================= */
/* a peach in the air: stone inside, so a blade can send it home */
const FX=NB.kit.fx;let peachy=false;
try{FX.solid("peach",28,NB.kit.fx.geoOf([[new T.SphereGeometry(1,9,7),"#ff8f7c",{s:[1,.95,.96],grad:.5}],[new T.ConeGeometry(.5,.7,7),"#e0607a",{p:[0,1,0]}],[new T.OctahedronGeometry(1,0),"#fff",{s:[.34,.22,.2],p:[-.35,.4,.72],glow:.7,grad:0}],[new T.OctahedronGeometry(1,0),"#7cc050",{s:[.55,.08,.26],p:[.35,1.02,0],r:[0,0,-.3],glow:.2}],[new T.OctahedronGeometry(1,0),"#b8e07c",{s:[.45,.08,.22],p:[-.3,1.05,.1],r:[0,.6,.4],glow:.2}]]));
 const Sh=FX.Shot.prototype,u0=Sh.update;Sh.update=function(dt,p){if(this.v!=="peach"||this.ret||this.dead)return u0.call(this,dt,p);this.t+=dt;const{B,G,K:Q,LA,GA,WARN,put,rib}=FX,r=this.r,t=this.t,x=this.x=p.x,z=this.z=p.z,y=this.y=p.y||1.1;
  if(this.foe&&!p.ghost){G(LA,"i",11,x,z,0,r*1.5+.2,0,WARN,1,.85,WARN,1,r*1.5+.15,0,0,0,GA);B(Q.glow,x,y,z,r*2.6+.25,0,WARN,.55,.5)}put("peach",x,y,z,r*1.15,r*1.15,r*1.15,p.ang||0,t*(p.roll||9),t*2,FX.PAL.radiant.c,1.1,1);rib(this.a,x,y,z,r*.7,.24,FX.PAL.ember.c,.6,.5,.4)};peachy=true}catch(x){NB.fail&&NB.fail(x,"peach shot")}
const PEACH=()=>peachy?"peach":"orb";

NB.defStatus("sutra7",{name:"Tightening Sutra",glyph:"sutra",school:"radiant",harmful:true,dur:.75,root:true,mods:{speed:.2}});
NB.defStatus("headache",{name:"Headache",glyph:"eye",school:"radiant",harmful:true,dur:2.6,mods:{speed:.62}});
const dizzy=(e,sec,words)=>{cancel(e);C.status(e,"offbalance",{dur:sec});act(e,sec,[[0,()=>P(e,"dizzy",{loop:true})]],{tok:false});if(words)callout(e,words,"#ffd35c")};
/* both jump from their own side at the same place. If nobody stands there they find each other */
const hopPair=(e,m,t)=>{const h=aimAt(t,e),c=inRoom(h.x,h.z,.9),W=.78,F=.42,got={v:false},one=(q,s,say)=>{const a={x:q.x,z:q.z},d=NB.ang(c,q),b=inRoom(c.x+sin(d)*.42,c.z+cos(d)*.42,.6);q.face=NB.ang(q,c);q.cd=Math.max(q.cd,2);
   act(q,W+F+.5,[[0,()=>{P(q,"wind2",{dur:W,hold:true});if(say)callout(e,say,"#ffe0a8")}],[W,()=>{P(q,"strike2",{dur:F+.1,hold:true});sfx("leap",q,{pitch:1.4,vol:.5})}],[W+F,()=>{q.y=0;q.flying=q.ghost=false;if(got.v||!m.alive||!e.alive||NB.dist(e,m)>1.8){P(q,"strike",.3);return}q===e&&(sfx("woodfish",q,{pitch:.7}),NB.fx.burst(c.x,1.6,c.z,{school:"radiant",n:12,speed:4,size:.3,up:2}),C.after(0,()=>{for(const o of[e,m])if(o.alive)dizzy(o,1.5)}),C.after(.45,()=>m.alive&&callout(m,pick(["You said left!","That was my head.","We practised this."]),"#ffd35c")))}]],
    {tick(o,A){const k=clamp((A.t-W)/F,0,1);if(k>0&&k<1){o.flying=o.ghost=true;o.x=lerp(a.x,b.x,k);o.z=lerp(a.z,b.z,k);o.y=sin(k*PI)*2.2}}})};
  tele(e,{x:c.x,z:c.z,r:1.75,dur:W+F,dmg:13,knock:6,onHit:()=>{got.v=true},onEnd:q=>boom(q,{sfx:"stamp",shake:.15})});one(e,1,pick(["You first!","On three!","Together!"]));one(m,-1)};
const throwP=(e,t,o={})=>act(e,1.55,[[0,()=>{re(e,t);P(e,"wind",{dur:.85,hold:true});sight(e,.82,6.5);sfx("foeCast",e,{vol:.35,pitch:1.4})}],[.84,()=>{P(e,"strike",.34);sfx("heave",e,{pitch:1.4,vol:.7});shot(e,e.face,{speed:11.5,r:.36,y:1.1,dmg:o.dmg||11,school:"ember",visual:PEACH(),knock:5,range:17})}]],{tick(q,a,dt){if(a.t<.7)face(q,ahead(aimAt(t,q),.25),6,dt)}});
const peachRain=(e,t)=>{const s=[[0,()=>{P(e,"wind3",{dur:.7,hold:true});sfx("foeCast",e,{vol:.5})}]];for(let i=0;i<3;i++)s.push([.45+i*.32,()=>{const h=aimAt(t,e),p=i?ahead(h,.25+i*.2):inRoom(h.x,h.z,1);P(e,i%2?"wind3":"strike3",{dur:.3,hold:true});lob(e,p.x,p.z,.95,{school:"ember",visual:PEACH(),high:5,r:.4});tele(e,{x:p.x,z:p.z,r:1.45,dur:.95,dmg:10,school:"ember",onEnd:q=>{boom(q,{sfx:"splash"});chips("petal",q.x,.4,q.z,0,PI,8,4,4,1,["#ff9a86","#ffd2b4","#74b84a"])}})}]);act(e,2.1,s,{tick(q,a,dt){face(q,aimAt(t,q),5,dt)}})};
/* the whole basket at once: three lanes, and an empty basket afterwards */
const dump=(e,t)=>{re(e,t);const A=[-.42,0,.42];act(e,2.5,[[0,()=>{P(e,"wind3",{dur:.98,hold:true});sfx("heave",e,{pitch:.9});for(const k of A)tele(e,{shape:"line",ang:e.face+k,len:rayLen(e.x,e.z,e.face+k,10),w:1.05,dur:1,dmg:0,school:"ember"})}],[1,()=>{P(e,"strike3",{dur:.9,hold:true});sfx("drum",e,{pitch:.8});for(const k of A)for(let i=0;i<2;i++)C.after(i*.2,()=>{if(e.alive)shot(e,e.face+k,{speed:8.4,r:.48,y:.5,dmg:10,school:"ember",visual:PEACH(),range:rayLen(e.x,e.z,e.face+k,11),knock:6})})}],[1.5,()=>{callout(e,"That was all of them.","#ffd35c");C.status(e,"offbalance",{dur:1})}]])};
const stomp=e=>act(e,1.5,[[0,()=>{P(e,"wind2",{dur:.72,hold:true});tele(e,{r:2.35,dur:.75,dmg:11,knock:9,onEnd:q=>boom(q,{sfx:"stamp",shake:.25,crack:1})})}],[.73,()=>P(e,"strike2",.45)]]);
/* the rake goes in very well. Out is another matter */
const rake=(e,t)=>{re(e,t);const W=1.05,k=2.1,x=e.x+sin(e.face)*k,z=e.z+cos(e.face)*k,F=[-.42,0,.42];act(e,W+.5+1.75,[[0,()=>{P(e,"wind",{dur:W,hold:true});sfx("heave",e,{pitch:.7});smash(e,k,{r:1.95,dur:W,dmg:17,knock:10,shake:.4});for(const o of F){const a=e.face+o,l=rayLen(x,z,a,7);if(l>1)tele(e,{shape:"line",x,z,ang:a,len:l,w:.95,dur:W+.24,dmg:12,school:"steel",knock:6,onEnd:q=>{lane(q,"steel",6,{size:.4});sfx("rake",q)}})}}],[W-.02,()=>P(e,"strike",{dur:.5,hold:true})],[W+.5,()=>{P(e,"stuck",{loop:true});C.status(e,"offbalance",{dur:1.7});teach("rakestuck","His rake is stuck in the ground. Now!");if(chance(.5))callout(e,pick(["It does this.","One moment.","Do not look."]),"#ffd35c")}]])};
const hookIn=(e,t)=>{re(e,t);const W=.92,L=6.6;act(e,2.9,[[0,()=>{P(e,"wind3",{dur:W,hold:true});tele(e,{shape:"line",ang:e.face,len:L,w:1.35,dur:W,dmg:7,school:"steel",onHit:h=>{e.hooked=h;sfx("chain",h)},onEnd:q=>lane(q,"steel",4)})}],[W-.02,()=>{P(e,"strike3",{dur:.45,hold:true});sfx("rake",e)}],
  [W+.1,()=>{const h=e.hooked;e.hooked=null;if(!h||!h.alive)return;const d=NB.dist(e,h)-1.9;if(d>0){const a=NB.ang(h,e);h.kx+=sin(a)*d*7;h.kz+=cos(a)*d*7}C.after(.18,()=>{if(!e.alive||e.act===null)return;P(e,"wind2",{dur:.62,hold:true});callout(e,"Hello.","#ffd0c8");tele(e,{shape:"cone",len:3.4,arc:1.9,dur:.66,dmg:12,knock:13,onEnd:q=>{swipe(q,1);sfx("belly",e);P(e,"strike2",.35)}})})}]])};
const lotusRow=(e,t)=>{re(e,t);const a=e.face,L=rayLen(e.x,e.z,a,10.5),n=Math.floor(L/1.7);act(e,2.1,[[0,()=>{P(e,"wind2",{dur:.9,hold:true});sfx("bellSmall",e);callout(e,"After you.","#ffe9a8");for(let i=1;i<=n;i++)tele(e,{x:e.x+sin(a)*i*1.7,z:e.z+cos(a)*i*1.7,r:1.12,dur:.75+i*.13,dmg:11,school:"radiant",onEnd:q=>{NB.fx.explode(q.x,q.z,1.2,{school:"radiant",dur:.4});if(i%2)sfx("lotus",q,{pitch:.8+i*.07})}})}],[1.0,()=>P(e,"strike2",.4)]])};
/* the sutra: a golden ring floats down over a head that does not belong to him */
let hold7=null;
const sutra=(e,t)=>{const h=aimAt(t,e);if(!h||h.spot)return;teach("sutra7","He is reading the sutra for your head. The right button attack stops him.",3);callout(e,pick(["This will hurt me too.","Kindly hold still.","Page one."]),"#ffe9a8");const D=2.3;hold7={e,h,t:0,dur:D};
  cast(e,"Tightening Sutra",D,"radiant",()=>{hold7=null;if(!h.alive||NB.dist(e,h)>16)return;sfx("gong",h,{pitch:1.5});NB.fx.ring(h.x,h.z,1.4,{school:"radiant",dur:.4});C.damage(e,h,9*e.pow,{school:"radiant",kind:"spell"});if(h.alive&&!(h.inv>0)){C.status(h,"sutra7",{src:e});C.status(h,"headache",{src:e})}callout(e,"Amitabha.","#ffe9a8")},{stop(){if(hold7&&hold7.e===e)hold7=null}})};
NB.on("interrupt",({ent})=>{if(ent.type==="falsemonk"&&ent.alive&&ent.foe)C.after(.1,()=>ent.alive&&callout(ent,pick(["I lost my page.","How rude.","Now I must start again."]),"#ffd35c"))});
const headRing=dt=>{const q=hold7;if(!q)return;if(!q.e.alive||!q.e.cast||!q.h.alive){hold7=null;return}q.t+=dt;q.n=(q.n||0)-dt;const h=q.h,k=q.t/q.dur;if(q.n<=0){q.n=.12;const y=(h.y||0)+lerp(4.4,2.15,k),r=lerp(1.25,.42,k);for(let i=0;i<8;i++){const a=i/8*TAU+q.t*4,b=a+TAU/8;NB.fx.beam(h.x+sin(a)*r,y,h.z+cos(a)*r,h.x+sin(b)*r,y,h.z+cos(b)*r,{school:"radiant",w:.13,dur:.15})}const s=q.e.model.socket("weapon",new T.Vector3());NB.fx.beam(s.x,s.y,s.z,h.x,y,h.z,{school:"radiant",w:.05,dur:.14})}};
/* a hair with a mission: runs, arrives, goes off */
const burst=e=>{if(e.lit)return;e.lit=true;act(e,1,[[0,()=>{P(e,"wind",.8);sfx("ignite",e,{pitch:1.5,vol:.6});tele(e,{r:1.7,dur:.85,dmg:9,school:"radiant",knock:5,follow:e,onEnd:q=>{boom(q,{sfx:"pop"});NB.fx.burst(q.x,.8,q.z,{school:"radiant",n:16,speed:5,size:.25,up:2})}})}],[.86,()=>{e.quiet=true;C.after(0,()=>{if(e.alive)C.kill(e,null)})}]])};

const T7=(id,d)=>TYPES[id]=Object.assign({region:RG},d);
T7("drillmonkey",{name:"Drill Monkey",matter:"scale",role:"rusher",hp:25,r:.42,h:1.7,speed:4.9,mass:.8,gap:[.9,1.7],ring:2.7,poise:.25,blurb:"Has never been to war. Has practised for it every day for five hundred years.",
 flush:(e,t)=>shot(e,NB.ang(e,t),{speed:9,dmg:7,visual:"rock",school:"steel",r:.26}),atk:[
  {id:"whack",w:3,max:2,go:(e,t)=>swing1(e,t,{wind:.62,len:2.7,arc:1.55,dmg:9,rec:.5,step:5})},
  {id:"hop",w:6,min:1.6,max:7,cd:7,first:1.6,when:e=>{const m=e.mate7;return!!m&&m.alive&&!m.act&&!m.cast&&!(m.born>0)&&NB.dist(m,e)<9&&!C.stunned(m)},go:(e,t)=>hopPair(e,e.mate7,t)},
  {id:"roll",w:2.6,min:3,max:8,cd:5,go:(e,t,d)=>rush(e,t,{wind:.62,time:.5,len:Math.min(7,d+2),w:1.25,dmg:10,anim:"wind2",strike:"roll",rec:.75,end:q=>{P(q,"dizzy",{dur:.7})}})},
  {id:"stone",w:1.4,min:4.5,max:11,cd:6,los:true,go:(e,t)=>act(e,1.2,[[0,()=>{re(e,t);P(e,"wind3",{dur:.6,hold:true});sight(e,.58,5)}],[.6,()=>{P(e,"strike3",.35);shot(e,e.face,{speed:10,dmg:7,visual:"rock",school:"steel",r:.24});sfx("foeShoot",e)}]],{tick(q,a,dt){if(a.t<.5)face(q,aimAt(t,q),6,dt)}})},
  {id:"drill",tok:false,w:1.6,min:4,cd:18,first:6,when:e=>NB.ents.some(o=>o!==e&&o.alive&&o.type==="drillmonkey"&&!o.act&&NB.dist(o,e)<8),go(e){act(e,1.5,[[0,()=>{P(e,"cast",{loop:true});sfx("artDrum",e,{pitch:1.6,vol:.5});callout(e,pick(["Attention!","Left! Other left!","Chins up! Tails up!"]),"#ffe0a8")}],[1.1,()=>{for(const o of NB.ents)if(o.alive&&o.type==="drillmonkey"&&NB.dist(o,e)<8){C.status(o,"swift",{dur:4,src:e});NB.fx.ring(o.x,o.z,.9,{school:"gale",dur:.3})}}]])}}]});
T7("peachstilts",{name:"Orchard Lookout",matter:"scale",role:"ranged",hp:38,r:.5,h:3,speed:2.5,mass:1,gap:[1.3,2.2],keep:[6,9.5],poise:.35,blurb:"The stilts were for picking peaches. Throwing them came later, and paid better.",
 flush:(e,t)=>throwP(e,t,{dmg:8}),atk:[{id:"throw",w:3,min:2.5,max:14,los:true,go:(e,t)=>throwP(e,t)},{id:"rain",fl:1,w:2.6,min:3,max:12,cd:7,go:(e,t)=>peachRain(e,t)},{id:"dump",w:3,min:2.4,max:9,cd:11,first:4,go:(e,t)=>dump(e,t)},{id:"stomp",esc:1,w:7,max:2.4,cd:4,go:e=>stomp(e)}]});
T7("peachshort",{name:"Orchard Lookout",matter:"scale",role:"rusher",hp:30,r:.42,h:1.7,speed:4.4,mass:.8,gap:[.8,1.5],ring:2.8,poise:.2,blurb:"He was taller this morning.",atk:[{id:"mash",w:3,max:2,go:(e,t)=>swing1(e,t,{wind:.6,len:2.6,arc:1.5,dmg:9,rec:.5})},{id:"throw",w:2.6,min:2.5,max:12,cd:2.4,los:true,go:(e,t)=>throwP(e,t,{dmg:9})}]});
T7("falsepig",{name:"The Hired Pig",matter:"wood",role:"heavy",hp:100,r:.9,h:2.55,speed:2.7,mass:5,gap:[1.4,2.3],ring:3.6,turn:3.2,poise:1.3,accel:6,blurb:"The snout is on a string and the belly is a cushion. The appetite is his own.",
 flush:(e,t)=>hookIn(e,t),atk:[
  {id:"rake",w:3,max:4.2,cd:3,go:(e,t)=>rake(e,t)},{id:"belly",w:2.8,min:2.6,max:8.5,cd:7,go(e,t,d){callout(e,pick(["Mind the belly!","Make room!"]),"#ffd0c8");rush(e,t,{wind:.98,time:.62,len:Math.min(8.5,d+2.6),w:2.1,dmg:15,anim:"wind2",strike:"strike2",cry:"belly",knock:13,rec:1})}},
  {id:"hook",w:2.8,min:2.6,max:6.6,cd:8,go:(e,t)=>hookIn(e,t)},
  {id:"snack",cast:true,tok:false,w:4,cd:17,first:5,min:2.6,when:e=>e.hp<e.maxHp*.62,go(e){teach("snack7","He is eating himself well again. The right button attack takes the bun away.");callout(e,"Lunch!","#ffd0c8");cast(e,"Breakfast, Continued",2.6,"verdant",()=>{C.heal(e,e,e.maxHp*.24);sfx("belly",e,{pitch:.8});callout(e,"Better.","#bff0a8")})}}]});
T7("falsemonk",{name:"The Hired Monk",matter:"silk",role:"caster",hp:46,r:.5,h:2.4,speed:2.5,mass:1,gap:[1.4,2.3],keep:[6,9],poise:.45,blurb:"Reads one page of one sutra, over and over. It is the page about your head.",
 flush:(e,t)=>orbsRow(e,t),pin:(e,t)=>lotusRow(e,t),atk:[
  {id:"sutra",cast:true,w:4,min:2.5,max:13,cd:11,first:2.4,los:true,when:(e,t)=>t===HERO()&&!hold7,go:(e,t)=>sutra(e,t)},
  {id:"beads",w:3,min:2.4,max:13,los:true,go:(e,t)=>orbsRow(e,t)},{id:"lotus",fl:1,w:3,min:2,max:10.5,cd:5.5,go:(e,t)=>lotusRow(e,t)},
  {id:"bow",esc:1,w:7,max:2.3,cd:6,go(e){callout(e,"Excuse me.","#ffe9a8");shoo(e,{dmg:9,school:"radiant",sfx:"gong",r:2.5,v:8.6})}}]});
const orbsRow=(e,t)=>{const s=[[0,()=>{P(e,"wind",{dur:.75,hold:true});sfx("beads",e,{vol:.6});sight(e,.72,6)}]];for(let i=0;i<3;i++)s.push([.76+i*.26,()=>{P(e,"strike",{dur:.24,hold:true});const a=NB.ang(e,aimAt(t,e));shot(e,a+(i-1)*.1,{speed:9.5,dmg:8,school:"radiant",visual:"coin",r:.3});sfx("beads",e,{pitch:1+i*.15,vol:.6})}]);act(e,2,s,{tick(q,a,dt){face(q,aimAt(t,q),5,dt)}})};
T7("hairling",{name:"One Plucked Hair",matter:"scale",role:"add",hp:7,r:.36,h:1.2,speed:5.6,mass:.5,gap:[.3,.6],ring:1.2,poise:.1,blurb:"Will be a hair again in a moment. Until then, he is the Great Sage.",atk:[{id:"burst",tok:false,w:3,max:1.5,go:e=>burst(e)}]});
/* the stilts give way at half health: a long fall, a short monkey */
NB.on("damage",({tgt:e})=>{if(e.type!=="peachstilts"||e.low7||!e.alive||e.hp<=0||e.hp>e.maxHp*.5)return;e.low7=true;chips("wood",e.x,1,e.z,0,PI,16,6,5,1.3,[R.bam,R.bamD,R.bamL]);sfx("propBreak",e);const el=e.model.elite,sc=e.model.root.scale.x;C.after(0,()=>{if(!e.alive||e.gone)return;const o=C.swapModel(e,NB.models.foe("peachshort"));e.model.appear(.01);if(el)e.model.setElite(el,sc);e.def=TYPES.peachshort;e.h=e.def.h*(e.elite?1.26:1);e.r=e.def.r*(e.elite?1.15:1);e.speed=e.def.speed;e.cds=e.def.atk.map(()=>0);e.lastA=null;if(e.cast)C.interrupt(e,true);dizzy(e,1.7,pick(["Timber!","I can see my house. It is close.","Who moved the ground?"]));NB.fx.burst(e.x,.4,e.z,{school:"steel",n:12,speed:4,size:.4})})});
/* they never come alone: whoever drills, drills with a friend */
const pairUp=(e,o,spawn0)=>{const a=rand(TAU),p=C.free(e.x+sin(a)*1.7,e.z+cos(a)*1.7,.45),q=spawn0("drillmonkey",p.x,p.z,{hp:o.hp,add:o.add});e.mate7=q;q.mate7=e;return q};
NB.on("death",({ent})=>{const m=ent.mate7;if(m&&m.alive&&!m.gone){m.mate7=null;C.after(.4,()=>{if(m.alive&&chance(.6))callout(m,pick(["He owes me a banana.","Does that make me the officer?","I will remember you. For a while."]),"#ffe0a8")})}if(ent.type==="hairling")NB.fx.burst(ent.x,.7,ent.z,{school:"radiant",n:10,speed:4,size:.2,up:2})});
/* a hair does not live long */
const hairs7=dt=>{for(const e of NB.ents)if(e.type==="hairling"&&e.foe&&e.alive&&!e.gone&&!e.lit){e.age7=(e.age7||0)+dt;if(e.age7>11&&!e.act&&!(e.born>0))burst(e)}};

/* ================= which one? =================
   Fights are kept in a list: the hall has one, the road without an end may have more. g.F is the false one, g.R the real one.
   They share one life: what F loses, both lose. R takes a third of a blow and says so. */
const fights=[],GOLDC="#ffd76a",WHITE="#fff4dc",VIO="#eab0ff";
const say=(e,text,k=1.15,col)=>cry(e,text,col||GOLDC,k);
const free7=e=>e&&e.alive&&!e.act&&!e.cast&&!e.stagger&&!(e.born>0);
const inside7=(q,x,z)=>{const dx=x-q.x,dz=z-q.z,d=hyp(dx,dz);if(q.shape==="line"){const s=sin(q.ang),c=cos(q.ang),a=dx*s+dz*c;return a>-.4&&a<q.len+.4&&abs(dx*c-dz*s)<q.w/2+.45}if(q.shape==="cone")return d<q.len+.4&&(d<.8||abs(NB.wrap(Math.atan2(dx,dz)-q.ang))<q.arc/2+.3/d);return d<q.r+.3&&d>(q.inner||0)-.3};
const covered=h=>{for(const q of C.teles)if((q.team==="foe"||q.team==="world")&&(q.dmg||q.onHit)&&!q.aim&&inside7(q,h.x,h.z))return true;return false};
const openShare=h=>NB.foes.openShare?NB.foes.openShare(h):1;
const isF=e=>e.g7&&e===e.g7.F,isR=e=>e.g7&&e===e.g7.R;
const M7=()=>{const h=HERO();return!!h&&h.cls==="monk"};
/* the tell: for a blink there are six. A small high ring in the air goes with it */
const earFlash=(e,sec=.5)=>{if(!isF(e)||e.g7.st>2)return;e.earT=Math.max(e.earT||0,sec);sfx("bellSmall",e,{pitch:1.9,vol:.35})};
const staff=(e,k)=>{(e.vars||(e.vars={})).staff=k||0};
const smoke=(x,z,k=1)=>{NB.fx.explode(x,z,1.7*k,{school:"gale",dur:.4});NB.fx.burst(x,1.1,z,{school:"gale",n:16*k,speed:3.4,size:.6,up:1.2});sfx("pop",{x,z},{pitch:.7})};
const arc7=(e,a,b,k,high)=>{const q=k*k*(3-2*k);e.x=lerp(a.x,b.x,q);e.z=lerp(a.z,b.z,q);e.y=lerp(a.y||0,b.y||0,k)+sin(k*PI)*high};

/* ---- blows both of them know ---- */
/* a sweep that starts with ears and ends where the red was */
const sweep=(e,an,o)=>{P(e,an,{dur:o.w+.42,hit:o.w});earFlash(e,Math.min(.55,o.w*.8));sfx("foeCast",e,{vol:.25,pitch:1.5});tele(e,{shape:"cone",len:o.len,arc:o.arc,dur:o.w,dmg:o.dmg,knock:o.knock||6,dir:o.dir||1,school:"steel",onEnd:q=>{swipe(q,o.dmg>14);sfx("hammerSpin",e,{vol:.6});sfx("foeSwing",e,{pitch:.8})}})};
const pound=(e,o)=>{P(e,"attack3",{dur:o.w+.5,hit:o.w});earFlash(e,.55);tele(e,{x:e.x+sin(e.face)*o.k,z:e.z+cos(e.face)*o.k,r:o.r,dur:o.w,dmg:o.dmg,knock:11,onEnd:q=>{boom(q,{crack:1,shake:.45,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,o.r+.6,{school:"radiant",dur:.35})}})};
const string=(e,t)=>{const three=e.g7.st>1,fast=e.g7.st>2?.86:1,A=.76*fast,B=1.12*fast,c=B+.78*fast;re(e,t);
  const s=[[0,()=>sweep(e,"attack1",{w:A,len:5.3,arc:1.75,dmg:13})],[B,()=>{re(e,t,1.6);sweep(e,"attack2",{w:.74*fast,len:5.3,arc:2.1,dmg:13,dir:-1})}]];if(three)s.push([c+.42,()=>{re(e,t,1.6);pound(e,{w:.8*fast,k:2.7,r:2.7,dmg:18})}]);
  act(e,three?c+1.75:c+.7,s,{tick(q,a,dt){if(a.t>A-.12&&a.t<A+.05||a.t>c-.12&&a.t<c+.05||three&&a.t>c+1.05&&a.t<c+1.2)glide(q,q.face,7,dt)}})};
/* the staff says "grow" and does not stop before the wall */
const pole=(e,t)=>{const st=e.g7.st,fan3=st>1,W=1.04,n=fan3?[-.4,0,.4]:[0];if(chance(.5))n.reverse();re(e,t);const f0=e.face;
  const s=[[0,()=>{P(e,"aim",{dur:W,hold:true});earFlash(e,.7);sfx("foeCast",e,{pitch:.9});say(e,pick(["Grow.","Longer!","It listens to me."]),1);n.forEach((k,i)=>{const a=f0+k,L=rayLen(e.x,e.z,a,17);tele(e,{shape:"line",ang:a,len:L,w:1.35,dur:W+i*.24,dmg:15,knock:9,onEnd:q=>{lane(q,"radiant",7);sfx("staffGrow",e,{pitch:1-.08*i});sfx("slam",q,{vol:.5});NB.render.shake(.25)}})})}]];
  n.forEach((k,i)=>s.push([W+i*.24-.05,()=>{e.face=f0+k;P(e,"thrust",{dur:.3,hold:true});staff(e,rayLen(e.x,e.z,e.face,17)/2.3)}]));s.push([W+n.length*.24+.1,()=>staff(e,0)],[W+n.length*.24+.25,()=>P(e,"idle")]);
  act(e,W+n.length*.24+.6,s,{tick(q,a,dt){if(a.t<W-.1)q.face=f0+n[0]}})};
/* up, over, and down on whoever looked away */
const pounce=(e,t,n=1)=>{const s=[];for(let i=0;i<n;i++){const T0=i*1.62;s.push([T0,()=>{re(e,t);P(e,"crouch",{dur:.36,hold:true});earFlash(e,.5)}],[T0+.36,()=>{const h=aimAt(t,e),p=i?ahead(h,.35,1.2):inRoom(h.x,h.z,1.2);e.j7={a:{x:e.x,y:0,z:e.z},b:p,t0:T0+.36,d:.92};e.face=NB.ang(e,p);P(e,"air",{dur:.5,hold:true});sfx("leap",e,{pitch:.9});tele(e,{x:p.x,z:p.z,r:2.6,dur:.95,dmg:17,knock:10,onEnd:q=>{boom(q,{crack:1,shake:.5,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,3.4,{school:"radiant",dur:.4})}})}],[T0+1.2,()=>P(e,"down",{dur:.6,hit:.09})],[T0+1.29,()=>{const j=e.j7;e.j7=null;if(j){e.x=j.b.x;e.z=j.b.z}e.y=0;e.ghost=e.flying=false;C.collide(e)}])}
  act(e,n*1.62+.35,s,{tick(q,a){const j=q.j7;if(!j)return;const k=clamp((a.t-j.t0)/j.d,0,1);q.ghost=q.flying=true;arc7(q,j.a,j.b,k,5.2)}})};
/* one hair, one breath, and everybody has a problem */
const hairs=(e,t,n,words)=>act(e,1.5,[[0,()=>{re(e,t);P(e,"pluck2",{dur:1,hold:true});earFlash(e,.6);say(e,words||pick(["One hair is plenty.","I brought myself."]))}],[.72,()=>{sfx("wind",e);sfx("summon",e,{vol:.7});for(let i=0;i<n;i++){const a=e.face+(i-(n-1)/2)*.9,p=inRoom(e.x+sin(a)*2.4,e.z+cos(a)*2.4,.8);NB.fx.beam(e.x,1.9,e.z,p.x,.6,p.z,{school:"radiant",w:.12,dur:.25});C.after(.12+i*.1,()=>{if(!e.alive||!HERO()||!HERO().alive)return;smoke(p.x,p.z,.6);NB.foes.spawn("hairling",p.x,p.z,{add:true})})}}]]);

/* ---- what only the false one does ---- */
/* he listens: every blow from the front is answered before it lands */
const listen=(e,t)=>{const D=e.g7.st>2?2.5:3.1;teach("listen7","He is listening. Do not strike him from the front. Go behind him.",3);say(e,"Shh.",1.3,VIO);
  act(e,D+1,[[0,()=>{P(e,"listen",{loop:true});sfx("ward",e,{pitch:.7});e.listen={t:0,cd:0,n:0}}],[D,()=>{const q=e.listen;e.listen=null;P(e,"idle");if(q&&!q.n){say(e,pick(["Nothing? Nothing at all?","You breathe very loudly."]),1.1,VIO)}else say(e,"I heard all of that.",1.1,VIO)}]],{whole:true,tick(q,a,dt){const l=q.listen;if(!l)return;l.t+=dt;l.cd-=dt;if(!l.hit)face(q,aimAt(t,q),.95,dt);else if((l.hit-=dt)<=0){l.hit=0;P(q,"listen",{loop:true})}
    q.earT=Math.max(q.earT||0,.12);if((l.fx=(l.fx||0)-dt)<=0){l.fx=.42;NB.fx.ring(q.x,q.z,2.3,{school:"spirit",dur:.5});for(const s of[-1,1]){const x=q.face+s*1.1;NB.fx.beam(q.x,1.9,q.z,q.x+sin(x)*2.6,1.9,q.z+cos(x)*2.6,{school:"spirit",w:.06,dur:.3})}}}})};
const answerBlow=(e,h)=>{const l=e.listen;if(!l||l.cd>0)return;l.cd=1.05;l.n++;l.hit=.7;const a=NB.ang(e,h);e.face=a;P(e,"parry",{dur:.7,hit:.5});say(e,pick(["I heard that.","Before you thought of it.","Left foot. Then right."]),1.05,VIO);sfx("shieldBlock",e,{pitch:1.4});NB.fx.burst(e.x+sin(a)*1.1,1.5,e.z+cos(a)*1.1,{school:"spirit",n:10,speed:4,size:.25});tele(e,{shape:"cone",ang:a,len:5.2,arc:1.1,dur:.52,dmg:11,knock:9,school:"spirit",onEnd:q=>{swipe(q,1);sfx("foeSwing",e)}})};
const deafen=(e,why)=>{e.listen=null;stagger(e,3);say(e,why||"All six! You hit all six!",1.2,VIO);teach("listen8","He heard that too well. Strike now.",2)};
/* seventy-two changes, and he always picks the temple. The door has teeth. The flagpole behind it is his tail */
MD.falseshrine={h:3,step:1,region:RG,rim:"#ffd6f4",chip:"wood",bones:()=>({
  body:{at:[0,0,0],parts:[[box(2.5,.28,2.1),"#c9b8a0",{p:[0,.14,0]}],[box(2.1,1.5,1.6),"#d2503c",{p:[0,1.0,-.08],grad:.35}],...[-1,1].flatMap(q=>[[cyl(.13,.15,1.6,9),"#8e2a24",{p:[q*1.0,1.05,.78]}],
     /* the windows are eyes, and they are looking */
     [sph(.36,12,9),"#ffe9a8",{p:[q*.6,1.72,.72],glow:.4}],[sph(.17,9,7),"#1a1024",{p:[q*.55,1.84,1.0],s:[.7,1.15,.55],r:[-.5,0,0]}],[tor(.36,.06,6,16),R.goldD,{p:[q*.6,1.72,.74],r:[-.5,0,0]}],[box(.7,.13,.3),"#5a1f1a",{p:[q*.6,2.03,.82],r:[-.3,0,q*-.35]}]]),[box(.95,1.02,.1),"#2a0f1a",{p:[0,.8,.74]}],[tor(.47,.09,6,16,PI),R.goldD,{p:[0,1.25,.78]}]]},
  roof:{in:"body",at:[0,1.72,-.42],parts:[[lat([[1.95,-.1],[1.8,-.02],[1.05,.38],[.35,.78],[.16,.84]],4),"#3f7a78",{r:[0,PI/4,0],s:[.84,1.05,.66],grad:.4}],...[0,1,2,3].map(i=>{const a=PI/4+i*PI/2;return[con(.13,.62,5),R.gold,{p:[sin(a)*1.58,.1,cos(a)*1.24],r:[cos(a)*.95,0,-sin(a)*.95],glow:.15}]}),[sph(.2,9,7),R.gold,{p:[0,.96,0],glow:.35}],[con(.1,.4,7),R.gold,{p:[0,1.24,0],glow:.35}],...[-1,1].map(q=>[sph(.23,9,7),"#e79a52",{p:[q*1.02,.42,.1],s:[.45,1,1]}])]},
  up:{in:"body",at:[0,1.26,.75],parts:[[box(1.5,.22,.75),"#8e2a24",{p:[0,0,.3]}],...[-.56,-.2,.2,.56].map(x=>[con(.14,.42,5),"#fff6dc",{p:[x,-.24,.58],r:[PI,0,0],glow:.3}])]},
  jaw:{in:"body",at:[0,.3,.7],parts:[[box(1.5,.18,1.15),"#8e2a24",{p:[0,0,.5]}],[box(.8,.12,1.35),"#e87a8c",{p:[0,.12,.62],glow:.15}],...[-.6,-.22,.22,.6].map(x=>[con(.15,.44,5),"#fff6dc",{p:[x,.28,.98],glow:.3}]),...[.35,.7].flatMap(z=>[-.66,.66].map(x=>[con(.12,.34,5),"#fff6dc",{p:[x,.22,z],glow:.3}]))]},
  pole:{in:"body",at:[0,.3,-1.0],parts:[...path([[0,0,0],[0,.8,-.16],[.06,1.7,-.1],[-.04,2.6,-.2],[.12,3.15,-.12],[.34,3.1,-.1]],.1,.075,"#b2572b",{},7),[box(.06,.56,.86),"#d23a2a",{p:[0,2.35,-.62],r:[.05,0,0]}],[box(.07,.12,.9),R.gold,{p:[0,2.02,-.63],r:[.05,0,0]}]]}}),
 sock:{weapon:["jaw",[0,.2,.5]],head:["roof",[0,.6,0]],mouth:["jaw",[0,.3,.4]]},
 pose(B,s){const b=sin(s.t*2.2);B.body.s=1+b*.012;B.roof.rz=b*.03;B.pole.rz=sin(s.t*3.1)*.12;B.jaw.rx=.12+.05*b;B.up.rx=-.05;
  if(s.a==="wind"){B.jaw.rx=.75;B.up.rx=-.5;B.up.py=.12;B.body.rx=-.14;B.roof.rx=-.22;B.roof.py=.1;B.pole.rz=sin(s.t*26)*.12}
  if(s.a==="strike"){s.q=40;B.jaw.rx=-.25;B.up.rx=.2;B.up.py=-.16;B.body.rx=.24;B.rig.pz=.45*swing(s.k);B.roof.rx=.14}
  if(s.a==="hop"){B.rig.py+=abs(sin(s.t*9))*.5;B.body.rz=sin(s.t*9)*.09}
  if(s.a==="shake"){B.body.rz=sin(s.t*46)*.09;B.pole.rz=sin(s.t*52)*.4;B.jaw.rx=.5;B.roof.rz=-sin(s.t*46)*.1}}};
const shrine=(e,t)=>{const g=e.g7;teach("shrine7","That temple is new. The door bites. The flagpole is his tail.",3);act(e,1,[[0,()=>{re(e,t);P(e,"raise",{dur:.4,hold:true});earFlash(e,.6)}],[.42,()=>{const h=aimAt(t,e),a=NB.ang(h,e)+rand(-.7,.7);let b=null,m=-1e9;for(let i=0;i<14;i++){const k=a+(i%2?1:-1)*i*.22,p=inRoom(h.x+sin(k)*3.3,h.z+cos(k)*3.3,1.7),s=-abs(hyp(p.x-h.x,p.z-h.z)-3.3)*2-(wall(p.x,p.z,1.5)?9:0)-i*.1;if(s>m){m=s;b=p}}smoke(e.x,e.z);e.x=b.x;e.z=b.z;C.collide(e);e.face=NB.ang(e,h);smoke(e.x,e.z,1.3);inShrine(e);sfx("bell",e,{pitch:.9});if(free7(g.R))C.after(.6,()=>g.R.alive&&say(g.R,pick(["That temple was not here before.","A flagpole behind a temple? Who builds that?"]),1.1))}]],{scene:true})};
const inShrine=e=>{e.act=null;e.shrine={t:0,n:0,cd:1.1,tail:0};e.body7=e.body7||e.model;const m=e.sm7||(e.sm7=NB.models.foe("falseshrine"));C.swapModel(e,m);m.appear(.25);e.def=Object.assign({},e.def,{matter:"wood"})};
const outShrine=(e,how)=>{e.shrine=null;e.def=TYPES[e.g7.st>2?"sixears":"twosages"];C.swapModel(e,e.body7);smoke(e.x,e.z,1.2);e.moving=0;if(how==="tail"){stagger(e,3.2);say(e,"My tail! That is my tail!",1.25,VIO);mark(e.g7,7);teach("shrine8","You found his tail. Strike now.",2)}else{P(e,"laugh");act(e,.9,[[0,()=>P(e,"laugh")]],{tok:false});say(e,"Nobody prays any more.",1.1)}};
const shrineStep=(e,t,dt)=>{const s=e.shrine;s.t+=dt;s.cd-=dt;if(e.stagger)return;if(s.bite>0){s.bite-=dt;return}
  if(s.t>7){outShrine(e);return}if(!t)return;const d=NB.dist(e,t);
  if(s.cd<=0&&d<6.2){s.cd=1.55;s.bite=.95;s.n++;const a=NB.ang(e,t);e.face=NB.turn(e.face,a,.55);P(e,"wind",{dur:.72,hold:true});sfx("doors",e,{pitch:1.3,vol:.7});tele(e,{shape:"cone",len:4.1,arc:1.35,dur:.74,dmg:16,knock:4,school:"steel",onEnd:q=>{P(e,"strike",.4);sfx("bite",e,{pitch:.8});NB.fx.explode(e.x+sin(q.ang)*2.2,e.z+cos(q.ang)*2.2,1.7,{school:"steel",dur:.35})}});return}
  /* a temple that follows you is easier to recognise */
  face(e,t,.8,dt);if(d>2.6){if(e.model.s.a!=="hop")P(e,"hop",{loop:true});glide(e,NB.ang(e,t),1.5,dt)}else if(e.model.s.a==="hop")P(e,"idle",{loop:true})};

/* ---- what only the last one does ---- */
/* he has heard where you are going */
const heardIt=(e,t)=>{const s=[[0,()=>{re(e,t);say(e,pick(["I hear where you are going.","Three steps. I counted."]),1.1,VIO);sfx("ward",e,{pitch:1.2})}]];for(let i=0;i<4;i++)s.push([.28+i*.62,()=>{const h=aimAt(t,e),p=ahead(h,i%2?.62:.25,.6),a=NB.ang(e,p),L=rayLen(e.x,e.z,a,17);e.face=a;P(e,"aim",{dur:.5,hold:true});tele(e,{shape:"line",ang:a,len:L,w:1.25,dur:.78,dmg:14,knock:7,school:"spirit",onEnd:q=>{lane(q,"spirit",7);sfx("staffGrow",e,{pitch:1.1+.08*i});e.face=a;P(e,"thrust",{dur:.2,hold:true});staff(e,L/2.45);C.after(.13,()=>staff(e,0))}})}]);s.push([3.2,()=>P(e,"idle")]);act(e,3.7,s)};
/* the staff goes round, and round again further out */
const wheel=(e,t)=>{re(e,t);act(e,3,[[0,()=>{P(e,"spin",{dur:1.3,hit:.95});tele(e,{r:3.5,dur:.95,dmg:15,knock:9,onEnd:q=>{swipe({x:e.x,z:e.z,ang:e.face,school:"spirit",len:3.5,arc:TAU*.98},1);ringHit(q,"spirit","hammerSpin")}})}],[1.05,()=>{P(e,"spin",{dur:1.2,hit:.9});staff(e,1.9);tele(e,{shape:"ring",inner:3.1,r:7,dur:.95,dmg:15,knock:9,onEnd:q=>{swipe({x:e.x,z:e.z,ang:e.face,school:"spirit",len:6.6,arc:TAU*.98},1);ringHit(q,"spirit","hammerSpin");NB.render.shake(.4)}})}],[2.05,()=>{staff(e,0);C.status(e,"offbalance",{dur:.9});P(e,"stagger")}]])};
/* six ears, six blows, and the six places between them */
const sixfold=(e,t)=>{const a0=NB.ang(e,aimAt(t,e)),six=(off,W,d)=>{for(let i=0;i<6;i++)tele(e,{shape:"cone",ang:a0+off+i*TAU/6,len:Math.min(9.5,rayLen(e.x,e.z,a0+off+i*TAU/6,9.5)+.5),arc:TAU/12,dur:W,dmg:14,knock:6,school:"spirit",onEnd:q=>{NB.fx.explode(q.x+sin(q.ang)*3,q.z+cos(q.ang)*3,1.5,{school:"spirit",dur:.35});NB.fx.explode(q.x+sin(q.ang)*6.4,q.z+cos(q.ang)*6.4,2.2,{school:"spirit",dur:.4});if(!i)sfx("bossSlam",e,{pitch:d})}})};
  act(e,3.6,[[0,()=>{P(e,"raise",{dur:1,hold:true});say(e,"Six ears. Six answers.",1.15,VIO);teach("six7","Six blows, then the six places between them. Step across once.",2);six(0,1.2,.9)}],[1.12,()=>P(e,"down",{dur:.5,hit:.08})],[1.45,()=>P(e,"raise",{dur:.6,hold:true})],[1.5,()=>six(TAU/12,.9,1.05)],[2.32,()=>{P(e,"down",{dur:.5,hit:.08})}],[2.75,()=>{P(e,"stagger");C.status(e,"offbalance",{dur:1})}]],{whole:true})};

/* ---- the two of them ---- */
/* staff against staff: neither gives way, and only one of them has ears that jump */
const clash=(g,A,B)=>{const m=inRoom((A.x+B.x)/2,(A.z+B.z)/2,2.6),d=NB.dist(A,B)<.5?rand(TAU):NB.ang(m,A),S=[A,B],D=.5,H=2.5;g.clash={t:0,F:0};teach("clash7","They are locked. Watch the ears, then strike the right one.",2);
  S.forEach((e,i)=>{const a=d+i*PI,p={x:m.x+sin(a)*1.95,z:m.z+cos(a)*1.95},o={x:e.x,z:e.z};act(e,D+H+.95,[[0,()=>{P(e,"crouch",{dur:.2,hold:true});e.ghost=true}],[.12,()=>{P(e,"air",{dur:.3,hold:true});sfx("leap",e)}],[D,()=>{e.y=0;e.ghost=false;e.x=p.x;e.z=p.z;P(e,"clash",{loop:true});if(!i){sfx("block",e,{pitch:1.3});sfx("staff",e);NB.fx.burst(m.x,1.9,m.z,{school:"radiant",n:22,speed:7,size:.25,up:2});NB.render.shake(.4)}}],[D+.35,()=>say(e,i?pick(["Take off my face!","You are standing on my tail!"]):pick(["I had it first!","My staff is heavier!"]),1.05)],
    [D+.75,()=>earFlash(e,.7)],[D+1.75,()=>earFlash(e,.6)],[D+H-1.05,()=>{if(!i&&g.clash)tele(A,{x:m.x,z:m.z,r:4.3,dur:1.05,dmg:14,knock:12,onEnd:q=>{boom(q,{crack:1,shake:.7,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,6,{school:"radiant",dur:.5})}})}],[D+H,()=>{P(e,"kneel",{dur:.5});e.fl7=a}]],
   {scene:true,tick(q,a1,dt){const t=a1.t;if(t<D){const k=clamp((t-.12)/(D-.12),0,1);arc7(q,{x:o.x,y:0,z:o.z},p,k,1.6);q.face=NB.ang(q,m)}else if(t<D+H){q.face=a+PI;if(!i){g.clash&&(g.clash.t+=dt);if((g.sp=(g.sp||0)-dt)<=0){g.sp=.09;NB.fx.burst(m.x+rand(-.2,.2),1.9+rand(-.2,.2),m.z+rand(-.2,.2),{school:"radiant",n:4,speed:5,size:.16,up:2})}}}else if(t<D+H+.4)glide(q,a,9,dt);else if(!i)g.clash=null}})})};
/* the false one gives way under your blows: the other one says thank you */
const breakClash=g=>{const F=g.F,A=g.R;g.clash=null;cancel(A);cancel(F);F.y=A.y=0;stagger(F,2.6);P(A,"point",{dur:1,hold:true});act(A,1.2,[[0,()=>say(A,pick(["That one. Yes. Thank you.","Now you see it."]),1.15)]],{tok:false});mark(g,8)};
const mark=(g,sec)=>{if(g.st>2)return;const was=g.mark>0;g.mark=Math.max(g.mark,sec);g.meter=0;if(!was){g.marks++;sfx("pipFull",g.F);NB.fx.ring(g.F.x,g.F.z,2.6,{school:"spirit",dur:.6});teach("mark7","Marked. That is the false one, as long as you can see his ears.",3);if(chance(.8))C.after(.5,()=>g.F.alive&&g.st<3&&say(g.F,pick(["What ears?","They are earrings.","Everybody has a few."]),1.1,VIO))}};
/* up into a cloud, a great noise, and down again somewhere else */
MD.brawlcloud={h:3,step:1,region:RG,rim:"#ffffff",chip:"petal",bones:()=>{const puff=(x,y,z,r,c)=>[sph(r,10,8),c||"#fff6e8",{p:[x,y,z],s:[1.1,.85,1],grad:.25}];return{a:{at:[0,0,0],parts:[puff(0,.2,0,1.7),puff(1.5,0,.3,1.15),puff(-1.5,.1,.2,1.2),puff(.7,.9,.1,1.1),puff(-.8,.85,-.1,1.15),puff(.3,-.5,.7,1.1,"#f3dcc8"),puff(-.7,-.45,.6,1,"#f3dcc8"),puff(0,.1,-1.1,1.3)]},
  b:{at:[0,.2,0],parts:[...[0,1,2,3,4].flatMap(i=>{const a=i*1.257;return[[con(.46,1.35,4),i%2?"#ffd35c":"#ff8a5c",{p:[sin(a)*2.5,cos(a)*1.8,.9],r:[0,0,-a],glow:.6}]]})]},c:{at:[0,.2,0],parts:[seg([-3.2,.8,.6],[-.6,.2,.6],.1,.1,"#2c2c36"),[cyl(.17,.17,.5,9),"#ffd75a",{p:[-3.1,.78,.6],r:[0,0,1.35],glow:.4}],seg([3.1,-.7,.7],[.7,.1,.7],.1,.1,"#2c2c36"),[cyl(.17,.17,.5,9),"#ffd75a",{p:[3.0,-.67,.7],r:[0,0,1.25],glow:.4}],...[[1.45,1.75,.7,.9],[-1.5,-1.35,.9,-2.3]].flatMap(([x,y,z,r])=>[[sph(.42,9,7),"#8a4a34",{p:[x,y,z]}],...[-.24,0,.24].map(u=>[sph(.17,7,5),"#a5623f",{p:[x+u,y+.3*Math.sign(y),z+.16]}]),[cyl(.24,.2,.8,8),"#c8402c",{p:[x*.72,y*.72,z-.1],r:[0,0,r]}]]),...[[-1.7,1.4,.8],[1.6,-1.5,.9]].flatMap(([x,y,z])=>[[sph(.4,9,7),"#2a3a6a",{p:[x,y,z],s:[1,.65,1.3]}],[cyl(.2,.16,.8,8),"#f0b34a",{p:[x*.7,y*.7,z-.1],r:[0,0,-Math.atan2(x,y)]}]])]}}},
 pose(B,s){B.a.rz=sin(s.t*7)*.12;B.a.s=1+.07*sin(s.t*19);B.a.ry=s.t*3;B.a.ryRaw=1;B.b.rz=s.t*5;B.b.rzRaw=1;B.b.s=1+.3*sin(s.t*23);B.c.rz=-s.t*8;B.c.s=1+.15*sin(s.t*31);B.rig.py+=sin(s.t*9)*.15}};
const spots=(g,h)=>{let b=null,m=-1e9;for(let i=0;i<22;i++){const a=rand(TAU),r=rand(4.2,6),p=inRoom(h.x+sin(a)*r,h.z+cos(a)*r,1.6),q=inRoom(h.x-sin(a)*r,h.z-cos(a)*r,1.6),s=Math.min(hyp(p.x-h.x,p.z-h.z),4.5)+Math.min(hyp(q.x-h.x,q.z-h.z),4.5)+Math.min(8,hyp(p.x-q.x,p.z-q.z))-(wall(p.x,p.z,1.3)?6:0)-(wall(q.x,q.z,1.3)?6:0);if(s>m){m=s;b=[p,q]}}return chance(.5)?b:[b[1],b[0]]};
const shuffle=(g,big)=>{const h=HERO()||{x:0,z:0},A=g.F,B=g.R,c=inRoom((A.x+B.x)/2,(A.z+B.z)/2,2.5),up=big?1.2:.8,Tl=.55+up,fall=1.15;/* the cloud never hides the hero */if(abs(c.x-h.x)<3.4&&abs(c.z-4.2-h.z)<4)c.z=h.z+.2;for(const e of[A,B]){if(e.shrine)outShrine(e);cancel(e);e.stagger=false;e.listen=null;staff(e,0);e.inv=Math.max(e.inv,Tl+fall-.2);if(big)for(const s of e.statuses.slice())if(s.def.harmful!==false)s.dur=Math.min(s.dur,.1)}g.clash=null;g.mark=0;g.meter=0;
  let cl=null,sp=null;[A,B].forEach((e,i)=>{const o={x:e.x,y:e.y||0,z:e.z};act(e,Tl+fall+.55,[[0,()=>{P(e,"crouch",{dur:.18,hold:true});if(big)sfx("bossPhase",e,{pitch:1+.2*i})}],[.18,()=>{P(e,"tumble",{loop:true});sfx("somersault",e)}],[.52,()=>{e.model.root.visible=false;e.hid7=true;if(!i){cl=prop("brawlcloud",c.x,c.z,{y:4.2});cl.model.appear(.2);cl.ai=(q,dt)=>{q.face=0;if(chance(dt*9))sfx(pick(["hitSteel","block","staff","hitHeavy"]),q,{vol:.35,pitch:rand(.9,1.5)});if(chance(dt*26))NB.fx.burst(q.x+rand(-2,2),4.4+rand(-1.4,1.4),q.z+rand(-1,1),{school:"radiant",n:4,speed:5,size:.25})};g.cl=cl}}],
     [.75+(i?.5:0),()=>cl&&!cl.gone&&say(cl,i?pick(["Ow! That was me!","Let go of my ear!","Which ear?"]):pick(["Hold still!","This is my face!","No biting!"]),1.15)],
     [Tl,()=>{if(!sp)sp=spots(g,HERO()||h);const p=sp[i];e.x=p.x;e.z=p.z;e.y=11;e.model.root.visible=true;e.hid7=false;P(e,"air",{dur:.3,hold:true});e.face=NB.ang(e,HERO()||h);if(!i&&cl){const q=cl;g.cl=null;NB.fx.explode(q.x,q.z,3,{school:"gale",dur:.5});sfx("pop",q,{pitch:.6});scrap(q)}
        tele(e,{x:p.x,z:p.z,r:big?2.9:2.3,dur:fall,dmg:big?17:13,knock:11,onEnd:q=>{boom(q,{crack:1,shake:big?.7:.35,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,big?4.2:3,{school:"radiant",dur:.45})}})}],
     [Tl+fall-.12,()=>P(e,"down",{dur:.65,hit:.1})]],{scene:true,tick(q,a){const t=a.t;q.ghost=q.flying=t<Tl+fall;if(t>.18&&t<Tl){const k=clamp((t-.18)/.36,0,1);arc7(q,o,{x:c.x,y:4,z:c.z},k,1.5)}else if(t>=Tl){const k=clamp((t-Tl-.2)/(fall-.2),0,1);q.y=11*(1-k*k)}}})});
  g.last=NB.time+.3;if(big)NB.ui&&NB.ui.banner&&NB.ui.banner("Which One?","They have changed places",{boss:true})};
/* the last third: a face that has been listening for five hundred years */
const reveal=g=>{g.st=3;const F=g.F,B=g.R,h=HERO();shuffle(g,true);F.phase=B.phase=3;const tm=.55+1.2;
  C.after(tm-.35,()=>{if(!F.alive||g.off)return;const m=NB.models.foe("sixears");F.body7=m;C.swapModel(F,m);m.appear(.01);m.root.visible=false;P(F,"tumble",{loop:true});F.def=TYPES.sixears;F.cds=F.def.atk.map(a=>a.first||0);F.lastA=null;F.name="Six-Eared Macaque";F.title="Heard Everything. Understood None of It";F.earT=0;/* the bar reads a name once per king, so for a blink there is none */F.boss=false;C.after(.12,()=>{if(!F.gone)F.boss=true});
    B.boss=false;B.untargetable=true;B.team="none";B.foe=false;B.model.shade.material.color.set("#5a4a20");if(NB.lock===B)C.setLock(F);if(NB.game&&NB.game.boss===B)NB.game.boss=F});
  C.after(tm+1.2,()=>{if(!F.alive||g.off)return;sfx("bossRoar",F,{pitch:1.25});NB.ui.banner(F.name,F.title,{boss:true});cancelTo(F,1.5,"laugh");NB.foes.rearm(F);say(F,"Fine. Count them.",1.3,VIO);NB.render.shake(.6);NB.fx.ring(F.x,F.z,7,{school:"spirit",dur:.7})});
  C.after(tm+2.3,()=>{if(B.gone||g.off)return;say(B,M7()?"See? I told you I was you.":"I told you it was me.",1.2)});g.help=6.5;g.last=NB.time+tm+2.4};
const cancelTo=(e,sec,an)=>{cancel(e);e.y=0;e.ghost=e.flying=false;act(e,sec,[[0,()=>P(e,an,{loop:true})]],{scene:true})};
/* the real one keeps out of the way, and does not keep his staff out of it */
const helper=(g,dt)=>{const e=g.R,F=g.F,h=HERO();if(e.act){runAct(e,dt);return}if(!h)return;g.help-=dt;
  if(g.help<=0&&!F.shrine&&!(F.inv>0)&&!(F.act&&F.act.scene)&&!g.fin){g.help=rand(9,11);const a={x:e.x,y:0,z:e.z},an=NB.ang(h,F),b=inRoom(F.x+sin(an+1.2)*1.9,F.z+cos(an+1.2)*1.9,1);act(e,2,[[0,()=>{P(e,"crouch",{dur:.3,hold:true});say(e,pick(["Mind your head!","Behind you!","This one is for the hat!","Hold him there!"]),1.15);NB.fx.ring(F.x,F.z,2.4,{school:"radiant",dur:.8})}],[.3,()=>{P(e,"air",{dur:.4,hold:true});sfx("leap",e)}],[.98,()=>P(e,"down",{dur:.6,hit:.08})],[1.06,()=>{e.y=0;NB.fx.explode(F.x,F.z,2.6,{school:"radiant",dur:.45});sfx("hitHeavy",F);sfx("staff",F);NB.render.shake(.5);if(F.alive&&!(F.inv>0)&&!g.fin){F.listen=null;F.y=0;F.j7=null;F.ghost=F.flying=false;staff(F,0);stagger(F,1.7);hurtF(g,F.maxHp*.016)}}]],{tick(q,A){const k=clamp((A.t-.3)/.72,0,1);if(k>0&&A.t<1.06){b.x=lerp(b.x,F.x+sin(an+1.2)*1.9,.2);b.z=lerp(b.z,F.z+cos(an+1.2)*1.9,.2);arc7(q,a,b,k,4.2);q.face=NB.ang(q,F)}}});return}
  const d=NB.dist(e,F);if(d<5)go(e,NB.ang(F,e),.8,dt);else if(d>9)go(e,NB.ang(e,F),.8,dt);else{C.halt(e);if((g.idle=(g.idle||0)-dt)<0){g.idle=rand(3,5);P(e,pick(["point","laugh","what"]),{dur:1.1});C.after(1.2,()=>{if(!e.gone&&!e.act)P(e,"idle")})}}face(e,F,6,dt)};
const hurtF=(g,v)=>{const F=g.F,lo=g.st<2?F.maxHp*.66:g.st<3?F.maxHp*.33:.1;F.hp=Math.max(lo,C.tenth(F.hp-v))};

/* ---- the end: two staffs and one bowl ---- */
MD.goldbowl={h:4,step:1,region:RG,rim:"#fff6d0",chip:"gold",bones:()=>({o:{at:[0,0,0],parts:[[lat([[2.35,0],[2.42,.14],[2.3,.3],[2.12,1.3],[1.62,2.25],[.9,2.75],[.55,2.82],[.6,3.02],[.72,3.1],[.0,3.1]],26),"#ffcf52",{grad:.4,glow:.1}],[tor(2.36,.11,7,30),"#fff0b0",{p:[0,.12,0],r:[PI/2,0,0],glow:.4}],[tor(2.2,.05,6,30),"#c4862a",{p:[0,.95,0],r:[PI/2,0,0]}],...around(8,a=>[pet(.72,.52,.1),"#ffe89a",{p:[sin(a)*2.02,1.25,cos(a)*2.02],r:[-.32*cos(a),a,.32*sin(a)],glow:.3}]),...around(8,(a,i)=>[sph(.1,7,5),i%2?"#d23a2a":"#5fc9a4",{p:[sin(a+PI/8)*2.2,1.15,cos(a+PI/8)*2.2],glow:.5}])]}}),
 pose(B,s){if(s.a==="land"){const k=Math.max(0,1-s.k);B.o.rz=sin(s.t*30)*.09*k;B.o.rx=cos(s.t*27)*.07*k}if(s.a==="knock"){const k=Math.max(0,1-s.k);B.o.rz=sin(s.t*40)*.05*k;B.o.py=abs(sin(s.t*20))*.12*k}}};
const bowlAt=(x,z,wait,done)=>{const b=prop("goldbowl",x,z,{y:16});let t=0,on=false,k0=0;b.face=0;b.ai=(q,dt)=>{t+=dt;const k=clamp(t/wait,0,1);q.y=16*(1-k*k*k);if(chance(dt*30)&&k<1)NB.fx.burst(q.x+rand(-2,2),q.y,q.z+rand(-2,2),{school:"radiant",n:3,speed:1,size:.3});
    if(k>=1&&!on){on=true;q.y=0;P(q,"land",{dur:.8});sfx("bell",q,{pitch:.55});sfx("gong",q,{pitch:.7});sfx("bossSlam",q);NB.render.shake(.9);NB.fx.explode(x,z,3.6,{school:"radiant",dur:.6});NB.fx.ground(x,z,3,{school:"radiant",dur:3});NB.fx.ring(x,z,9,{school:"radiant",dur:.8});done&&done()}
    if(on&&t-wait>1.5+k0*1.4&&k0<3){k0++;P(q,"knock",{dur:.6});sfx("woodfish",q,{pitch:.6});cry(q,["It is dark in here.","I can still hear you.","Hello?"][k0-1],VIO,1.1)}if(t-wait>7.5){NB.fx.column&&NB.fx.column(q.x,q.z,{school:"radiant",dur:1,r:1.6});scrap(q)}};return b};
const leaveOn=g=>{const e=g.R;if(!e||e.gone)return;cancel(e);let t=0;const cl=prop("nimbus7",e.x,e.z,{y:.02});cl.model.appear(.4);e.act=null;P(e,"ride",{loop:true});say(e,M7()?"Well. Back behind the ear with me.":pick(["If anyone asks, I did most of it.","Five hundred years, and still nobody dusts here.","He did have good hearing. I will give him that."]),1.2);
  const dir=e.face,mono7=M7();e.ai=(q,dt)=>{t+=dt;if(t>1.9){if(mono7){const h=HERO();smoke(q.x,q.z);if(h)NB.fx.beam(q.x,1.6,q.z,h.x,1.8,h.z,{school:"radiant",w:.12,dur:.4});scrap(cl);scrap(q);q.ai=()=>{};return}q.y+=dt*(1+(t-1.9)*6);q.x+=sin(dir)*dt*(t-1.9)*5;q.z+=cos(dir)*dt*(t-1.9)*5}cl.x=q.x;cl.z=q.z;cl.y=q.y+.02;cl.face=q.face;q.flying=q.ghost=true;if(q.y>16){scrap(cl);scrap(q);q.ai=()=>{}}}};
MD.nimbus7={h:.6,step:1,region:RG,rim:"#ffffff",chip:"petal",bones:()=>({a:{at:[0,.1,0],parts:[[0,0,.62],[.6,.04,.5],[-.62,.02,.52],[.2,.0,.5],[-.25,-.02,.55]].map(([x,y,r],i)=>[sph(r,9,7),i%2?"#ffe9c0":"#fff8ea",{p:[x,y,(i%3-1)*.24],s:[1.1,.42,1]}]).concat([[tor(.3,.09,6,12,PI*1.5),"#ffd98a",{p:[-1.05,.12,0],r:[PI/2,0,.6]}],[tor(.26,.08,6,12,PI*1.5),"#ffd98a",{p:[1.05,.12,.1],r:[PI/2,0,2.6]}]])}}),pose(B,s){B.a.py=sin(s.t*2.4)*.04}};
/* he is beaten, but it takes two to finish a story about two */
const finale=g=>{if(g.fin)return;g.fin=true;const F=g.F,B=g.R,h=HERO();cancel(F);F.stagger=false;F.listen=null;F.y=0;F.j7=null;F.ghost=F.flying=false;staff(F,0);F.inv=99;F.hp=Math.max(F.hp,1);for(const q of C.teles.slice())if(q.src&&q.src.g7===g)C.dropTele(q);
  for(const o of NB.ents)if(o.type==="hairling"&&o.alive&&o.foe)C.after(rand(.1,.6),()=>o.alive&&C.kill(o,null));
  NB.slowmo&&NB.slowmo(.35,.35);NB.render.shake(.6);if(h)h.inv=Math.max(h.inv,3.4);sfx("interrupt",F);
  const an=h?NB.ang(F,h):0;const c={x:F.x,z:F.z};
  act(F,9,[[0,()=>P(F,"kneel",{dur:.6,hold:true})],[.4,()=>say(F,"I know every word he ever said.",1.2,VIO)]],{scene:true,tick(){F.x=c.x;F.z=c.z}});
  const p=inRoom(F.x+sin(an+2.5)*4.4,F.z+cos(an+2.5)*4.4,1.2),a={x:B.x,y:B.y||0,z:B.z};B.act=null;
  act(B,3.4,[[0,()=>{P(B,"air",{dur:.4,hold:true})}],[.6,()=>{B.x=p.x;B.z=p.z;B.y=0;B.face=NB.ang(B,F);P(B,"point",{dur:.5,hold:true});say(B,"Then you know this one. Together!",1.25)}],[1.35,()=>{P(B,"attack3",{dur:.95,hit:.5});staff(B,2.7);sfx("staffGrow",B)}],
   [1.86,()=>{NB.hitstop&&NB.hitstop(.08);sfx("bossSlam",F);sfx("hitHeavy",F);NB.render.shake(1);NB.fx.explode(F.x,F.z,3.2,{school:"radiant",dur:.6});NB.fx.slash(F.x,F.z,NB.ang(B,F),{school:"radiant",len:4,arc:3,y:1.2,heavy:true});if(h&&h.alive){NB.fx.beam(h.x,1.3,h.z,F.x,1.3,F.z,{school:"radiant",w:.5,dur:.3});h.model.play("attack3",{dur:.6,hit:.05})}F.model.hit&&F.model.hit(0,1.4,true);P(F,"stagger",{loop:true})}],[2.1,()=>staff(B,0)]],
   {scene:true,tick(q,A){const k=clamp(A.t/.6,0,1);if(k<1){arc7(q,a,p,k,3);q.face=NB.ang(q,F)}}});
  C.after(1.95,()=>{if(g.off)return;NB.emit("warn","A voice above the clouds: That is enough.");bowlAt(c.x,c.z,.95,()=>{g.done=true;F.inv=0;if(F.alive){F.quiet7=true;C.kill(F,HERO())}F.model.gone7=true;F.model.root.visible=false;F.hid7=true;C.after(.9,()=>!g.off&&leaveOn(g))})})};

/* ---- thinking ---- */
function sageAI(e,dt){const g=e.g7,d=e.def,t=look(e),h=HERO();if(!g||g.off)return;if(e.cd>0)e.cd-=dt;for(let i=0;i<e.cds.length;i++)if(e.cds[i]>0)e.cds[i]-=dt;
  if(isR(e)&&g.st>2&&!(e.act&&e.act.scene)){helper(g,dt);return}
  if(e.born>0){e.born-=dt;C.halt(e);if(t)e.face=NB.ang(e,t);return}
  if(e.stagger){C.halt(e);return}
  if(e.shrine){shrineStep(e,t,dt);return}
  if(e.act){runAct(e,dt);return}
  if(e.y>0)e.y=Math.max(0,e.y-14*dt);
  if(!t){search(e,dt);return}
  const mate=isF(e)?g.R:g.F,pair=g.st<3&&mate&&mate.alive,dist=NB.dist(e,t)-t.r-e.r*.5;e.hold=(e.hold||0)+dt;
  /* marked: the real one goes for the false one himself, and the hero has only one of them to watch */
  if(isR(e)&&g.mark>0){const q=NB.dist(e,mate);if(q>2.7)go(e,NB.ang(e,mate),1.2,dt);else{C.halt(e);if((e.sp7=(e.sp7||0)-dt)<=0&&!mate.shrine){e.sp7=1.5;P(e,pick(["attack1","attack2"]),{dur:.7,hit:.3});C.after(.3,()=>{if(g.off||!mate.alive||g.st>2)return;sfx("staff",mate,{vol:.6});NB.fx.burst(mate.x,1.6,mate.z,{school:"radiant",n:8,speed:5,size:.2,up:1});hurtF(g,mate.maxHp*.004)})}}face(e,mate,9,dt);return}
  if(e.plT===undefined||hyp(e.x-e.plx,e.z-e.plz)>1.4){e.plx=e.x;e.plz=e.z;e.plT=NB.time}
  if(e.cd<=0&&h&&NB.time>g.last){const busy=pair&&!!(mate.act||mate.shrine);let ok=true;if(busy)ok=!(mate.act&&(mate.act.scene||mate.act.whole))&&g.st>1&&NB.time-g.at>1.35&&!covered(h)&&(e.hold>2.6||openShare(h)>.6);
    if(ok&&!C.flag(h,"root")){const i=pickAtk(e,t,dist);if(i>=0){const a=d.atk[i];e.lastA=a;e.cds[i]=Math.max(e.cds[i],a.cd||0);C.halt(e);g.at=NB.time;g.last=NB.time+(pair?.75:.45);e.hold=0;e.wpT=0;a.go(e,t,dist);return}}}
  if(e.ax===undefined||hyp(e.x-e.ax,e.z-e.az)>.4){e.ax=e.x;e.az=e.z;e.rest=0}else if((e.rest=(e.rest||0)+dt)>.9){e.rest=0;const a=rand(TAU);e.wp=inRoom(t.x+sin(a)*4,t.z+cos(a)*4,1.4);e.wpT=1.1}
  if(e.wpT>0&&e.wp){e.wpT-=dt;if(hyp(e.wp.x-e.x,e.wp.z-e.z)<.5)e.wpT=0;else{go(e,NB.ang(e,e.wp),.9,dt);face(e,t,d.turn,dt);return}}
  /* two of them never stand on one spot */
  if(pair&&NB.dist(e,mate)<2.6){go(e,NB.ang(mate,e)+.5*e.side,.7,dt);face(e,t,d.turn,dt);return}
  const[a,b]=pair?[2.4,4.6]:[1.4,3.6];if(dist>b)go(e,NB.ang(e,t),dist>9?clamp(1+(dist-9)*.2,1,2.1):1,dt);else if(dist<a)go(e,NB.ang(t,e),.5,dt);else orbit(e,t,dist,dt,(a+b)/2,.55);
  face(e,t,d.turn,dt)}

const both7=[{id:"string",w:4.4,max:4.4,go:(e,t)=>string(e,t)},{id:"pole",w:3.6,min:3.4,max:16,cd:6.5,first:3,go:(e,t)=>pole(e,t)},{id:"pounce",w:3.2,min:3,max:15,cd:7,first:1.5,go:(e,t)=>pounce(e,t,1)},{id:"hairs",w:3,min:0,max:14,cd:26,first:12,when:e=>e.g7.st>1&&!NB.ents.some(o=>o.type==="hairling"&&o.alive&&o.foe),go:(e,t)=>hairs(e,t,3)}];
const only7=[{id:"listen",w:7,max:8,cd:19,first:9,when:e=>!e.g7.clash&&e.g7.t>8&&!(e.g7.mark>0),go:(e,t)=>listen(e,t)},{id:"shrine",w:8,max:13,cd:27,first:5,when:e=>e.g7.st===2&&!e.g7.clash&&free7(e.g7.R),go:(e,t)=>shrine(e,t)}].map(a=>Object.assign(a,{when:(w=>(e,t,d)=>isF(e)&&w(e,t,d))(a.when)}));
const KD={region:RG,role:"boss",boss:true,sage7:true,name:"Sun Wukong",title:"The Great Sage, Equal to Heaven",school:"radiant",matter:"scale",hp:1000,r:.84,h:2.8,speed:4.7,mass:40,turn:5,accel:10,gap:[.7,1.15],blurb:"One of them was born from a stone on this mountain. The other one heard about it.",
 flush:(e,h)=>{if(e.g7&&!e.act&&!e.shrine&&e.g7.last<NB.time)pole(e,h)}};
TYPES.twosages=Object.assign({},KD,{model:"sagefalse",atk:[...both7,...only7]});
TYPES.truesage=Object.assign({},KD,{model:"sagereal",atk:both7});
TYPES.sixears=Object.assign({},KD,{name:"Six-Eared Macaque",title:"Heard Everything. Understood None of It",model:"sixears",school:"spirit",r:.9,h:3,speed:5,gap:[.55,.95],blurb:"He hears every word in the three worlds, except the word enough.",atk:[
 {id:"string",w:4,max:4.4,go:(e,t)=>string(e,t)},{id:"wheel",w:3.4,max:5,cd:8,first:2,go:(e,t)=>wheel(e,t)},{id:"heard",w:3.6,min:2.4,max:16,cd:9,first:1,go:(e,t)=>heardIt(e,t)},{id:"pounce",w:3,min:2.6,max:15,cd:8,go:(e,t)=>pounce(e,t,2)},{id:"six",w:4.5,max:9,cd:16,first:6,go:(e,t)=>sixfold(e,t)},
 {id:"hairs",w:3.4,max:14,cd:21,first:8,when:()=>!NB.ents.some(o=>o.type==="hairling"&&o.alive&&o.foe),go:(e,t)=>hairs(e,t,4,"Four more who sound like me.")},{id:"listen",w:4,max:8,cd:20,first:13,go:(e,t)=>listen(e,t)}]});
CC.twosages=CC.truesage=["#ffcb4a","#b2572b","#d23a2a"];CC.sixears=["#857b9c","#c9962c","#cfc3e4"];

/* ---- the story of the fight ---- */
/* the picture shows both chairs first, then it glides to the hero */
const camSet=c=>{NB.render.view.override={r7:1,x:c.x,z:c.z,dist:c.dist,pitch:c.pitch}},camOff=g=>{const v=NB.render.view;g.cam=null;if(v.override&&v.override.r7)v.override=null};
const camStep=(g,dt)=>{const c=g.cam;if(!c)return;c.t+=dt;K.camp.t=0;const q=clamp((c.t-c.hold)/.8,0,1);if(q>=1){camOff(g);return}if(q>0){const f=NB.render.focus(),n=NB.render.view.now,k=q*q*(3-2*q),o=c.o||(c.o={x:c.x,z:c.z,dist:c.dist,pitch:c.pitch});c.x=lerp(o.x,f.x,k);c.z=lerp(o.z,f.z,k);c.dist=lerp(o.dist,n.dist,k);c.pitch=lerp(o.pitch,n.pitch,k)}camSet(c)};
NB.on("frame",()=>{const o=NB.render.view.override;for(const g of fights)if(g.cam&&!g.off&&o&&!o.r7)camSet(g.cam)});
const LINES={me:["Hey! It's me!","Wrong monkey!","That was my good side!","I am the handsome one!","Mind the hat!","Do I look false to you?","He is right there! Next to me!","I will remember that at dinner!"]};
const start=(F,spawn0)=>{const g={F,R:null,st:1,t:0,at:-9,last:NB.time+1.4,mark:0,meter:0,marks:0,clashT:rand(11,14),callT:rand(7,9),peachT:rand(17,22),meT:0,next:0,off:false};F.g7=g;fights.push(g);
  const h=HERO(),hall=NB.game&&NB.game.state!=="fight"&&NB.room&&NB.room.thrones&&NB.room.thrones.length>1?NB.room.thrones:null;let a={x:F.x,z:F.z},b;const sd=chance(.5)?1:-1;
  if(hall){a=hall[sd>0?1:0];b=hall[sd>0?0:1]}else{const q=C.free(F.x+sd*4.2,F.z,1);b=inRoom(q.x,q.z,1.4)}F.x=a.x;F.z=a.z;
  const B=g.R=spawn0("truesage",b.x,b.z,{boss:true});B.g7=g;B.maxHp=F.maxHp;B.hp=F.hp;B.pow=F.pow;B.speed=F.speed;B.ai=F.ai=sageAI;F.phases=B.phases=[.66,.33];if(chance(.5))F.title="Also the Great Sage, Equal to Heaven";else B.title="Also the Great Sage, Equal to Heaven";
  for(const e of[F,B]){const q={x:e.x,z:e.z},top=hall?{x:e.x,y:2.45,z:e.z-4}:{x:e.x,y:9,z:e.z-1},D=hall?1.7+(e===B?.12:0):.5,W=hall?.6:.7;e.born=0;e.cd=1;e.inv=Math.max(e.inv,hall?3:2);Object.assign(e,top);e.face=0;e.model.appear(.02);
   act(e,D+W+1.5,[[0,()=>P(e,hall?"ride":"air",{loop:true,hold:true,dur:.3})],[Math.max(.02,D-.05),()=>{P(e,"air",{dur:.4,hold:true});sfx("leap",e)}],[D+W-.08,()=>P(e,"down",{dur:.6,hit:.08})],[D+W,()=>{boom({x:e.x,z:e.z,r:2,school:"radiant"},{shake:.4,sfx:"slam",crack:1})}],[D+W+.45,()=>P(e,"point",{dur:.8,hold:true})]],{scene:true,tick(o,A){const k=clamp((A.t-D)/W,0,1);o.ghost=o.flying=k<1;if(k>0)arc7(o,top,q,k,hall?1.8:0);else Object.assign(o,top);const m=e===F?B:F;o.face=k<1?0:NB.turn(o.face,NB.ang(o,m),9*NB.dt||.15)}})}
  if(hall){g.cam={x:0,z:a.z-7.4,dist:22,pitch:.5,t:0,hold:2.75};camSet(g.cam)}const T0=hall?.4:1.4,[x,y]=sd>0?[F,B]:[B,F];C.after(T0,()=>x.alive&&!g.off&&say(x,M7()?"I am only a hair of yours. Ask him.":"I am Sun Wukong.",1.2));C.after(T0+1.0,()=>y.alive&&!g.off&&say(y,M7()?"No, I am only a hair of yours!":"No. I am Sun Wukong.",1.2));C.after(T0+2.2,()=>{if(!g.off&&F.alive)NB.emit("warn","One of them has six ears.")});return g};
const endFight=g=>{g.off=true;camOff(g);const i=fights.indexOf(g);if(i>=0)fights.splice(i,1);if(g.cl&&!g.cl.gone)scrap(g.cl);g.cl=null};
/* who is struck, and what comes of it */
NB.on("preDamage",ev=>{const e=ev.tgt,g=e&&e.g7;if(!g||g.off||ev.own7)return;const s=ev.src;if(isR(e)){if(g.st>2){ev.cancel=true;return}ev.amount*=.3;return}
  if(g.fin&&!g.done){ev.cancel=true;return}
  const from=s&&s.x!==undefined?abs(NB.wrap(NB.ang(e,s)-e.face)):0,dot=ev.kind==="dot"||ev.kind==="boon";
  if(e.listen&&!dot){if(from<1.75){ev.amount*=.12;ev.heard7=true}else ev.amount*=1.3}
  if(e.shrine){if(!dot&&from>1.9){ev.amount*=1.35;ev.tail7=true}else ev.amount*=.6}});
NB.on("damage",ev=>{const e=ev.tgt,g=e&&e.g7;if(!g||g.off)return;const h=HERO(),own=ev.src&&(ev.src===h||ev.src.team==="hero"),F=g.F;
  if(isR(e)){e.hp=e.maxHp;hurtF(g,ev.dealt||0);if(own&&ev.kind!=="dot"&&g.st<3&&!g.clash&&NB.time>g.meT&&NB.time-(g.hitF||-9)>.5){g.miss=(g.miss||0)+1;if(g.miss%3===1||NB.time>g.meT+4){g.meT=NB.time+3.2;const L=LINES.me;say(e,L[(g.li=((g.li??-1)+1))%L.length],1.15,WHITE);if(!e.act)P(e,"what",.7)}}}
  else{const lo=g.st<2?.66:g.st<3?.33:0;if(ev.dealt)g.hitF=NB.time;
    if(g.st<3){if(e.hp<e.maxHp*lo)e.hp=C.tenth(e.maxHp*lo)}else if(e.hp<=0&&!g.done){e.hp=1;C.after(0,()=>!g.off&&finale(g))}
    if(own&&ev.kind!=="dot"){const share=(ev.dealt||0)/e.maxHp;
      if(ev.heard7&&ev.src===h){const s=ev.ability?ev.ability.slot:9,I=NB.input,auto=s===0&&h.auto&&!I.slot[0]&&!(I.pressed[0]>0)&&!(h.queue&&h.queue.length);if(!auto&&ev.kind!=="boon")C.after(0,()=>e.listen&&answerBlow(e,h))}
      if(ev.tail7&&e.shrine){e.shrine.tail+=share;P(e,"shake",{dur:.3});if(e.shrine.tail>.028&&!e.shrine.end){e.shrine.end=true;C.after(0,()=>e.alive&&e.shrine&&outShrine(e,"tail"))}}
      if(g.st<3&&!(g.mark>0)&&!ev.heard7){g.meter+=share;if(g.clash){g.clash.F+=share;if(g.clash.F>.045&&g.clash.t>.6)C.after(0,()=>g.clash&&breakClash(g))}if(g.meter>.045)mark(g,9)}}}
  /* one life for two */
  if(g.R&&g.st<3&&!g.R.gone)g.R.hp=Math.max(.1,F.hp)});
NB.on("status",ev=>{const e=ev.tgt||ev.ent,id=ev.s&&ev.s.id||ev.id;if(!e||!e.g7||id!=="reel")return;if(e.listen)C.after(0,()=>e.listen&&e.alive&&deafen(e))});
NB.on("interrupt",({ent})=>{if(ent.listen)C.after(0,()=>ent.listen&&deafen(ent))});
NB.on("death",({ent})=>{const g=ent.g7;if(!g||g.off)return;if(isF(ent)){if(!g.done){g.done=true;if(ent.shrine){ent.shrine=null;C.swapModel(ent,ent.body7)}for(const q of C.teles.slice())if(q.src===g.R)C.dropTele(q);bowlAt(ent.x,ent.z,.7,()=>{ent.model.gone7=true;ent.model.root.visible=false});const B=g.R;if(B&&!B.gone){B.boss=false;B.untargetable=true;B.team="none";B.foe=false;B.y=0;cancel(B);B.stagger=false;B.model.root.visible=true;B.ai=()=>{};if(NB.lock===B)C.setLock(null);C.after(1.4,()=>{if(!B.gone)leaveOn(g)})}}const i=fights.indexOf(g);if(i>=0)fights.splice(i,1)}
  else if(isR(ent)&&g.F.alive){/* nothing may take the real one away */C.after(0,()=>{if(!g.off&&g.F.alive&&g.st<3){g.R=null;C.kill(g.F,ent)}})}});
const dressUp=(e,dt)=>{const m=e.shrine?e.body7:e.model;if(!m||m.ears===undefined)return;e.earT=Math.max(0,(e.earT||0)-dt);const g=e.g7,mk=isF(e)&&g.mark>0&&g.st<3;m.ears=mk?Math.max(.82,e.earT>0?1:0):e.earT>0||e.listen?1:0;m.violet=mk?.75:0;if(e.hid7&&e.alive)e.model.root.visible=false};
const story7=dt=>{for(const g of fights.slice()){camStep(g,dt);const F=g.F,B=g.R,h=HERO();if(!F||F.gone||!NB.ents.includes(F)&&!F.alive){if(!g.done)endFight(g);continue}if(!B)continue;dressUp(F,dt);if(!B.gone)dressUp(B,dt);if(!h||!h.alive||g.fin)continue;g.t+=dt;
  if(g.st<3)B.hp=Math.max(.1,F.hp);const scene=[F,B].some(e=>e.act&&e.act.scene)||F.shrine;
  if(g.st<2&&F.hp<=F.maxHp*.6605&&!scene){g.st=2;F.phase=B.phase=2;shuffle(g,true);continue}
  if(g.st===2&&F.hp<=F.maxHp*.3305&&!scene){reveal(g);continue}
  if(g.st>2)continue;
  g.meter=Math.max(0,g.meter-.004*dt);
  if(g.mark>0&&!scene){g.mark-=dt;if(g.mark<=0){if(!F.stagger&&!(F.act&&F.act.whole))shuffle(g,false);else g.mark=.05}}
  if(scene||F.stagger||g.mark>0)continue;
  /* call the name: the one who listens all day answers before the word is over */
  if((g.callT-=dt)<=0&&!F.listen){g.callT=rand(15,19);teach("call7","Call his name. The one who answers too fast was listening.",2);cry(h,"Wukong!","#ffffff",1.25);const f=()=>{if(F.alive&&g.st<3&&!g.off){say(F,"Here!",1.3);earFlash(F,.8);if(!F.act)P(F,"here",.8)}};C.after(.1,f);C.after(1.15,()=>{if(B.alive&&g.st<3&&!g.off){say(B,pick(["What?","Hm? Yes?","I am busy!"]),1.15);if(!B.act)P(B,"what",.8)}});continue}
  /* only the real one shares his peaches */
  if((g.peachT-=dt)<=0&&!B.act&&h.hp<h.maxHp*.8){g.peachT=rand(26,32);B.act=null;const p=inRoom(lerp(h.x,B.x,.35)+rand(-1,1),lerp(h.z,B.z,.35)+rand(-1,1),1);act(B,1,[[0,()=>{face(B,h,99,1);P(B,"throw",{dur:.7,hit:.3})}],[.3,()=>{say(B,"Catch! It is fresh.",1.15);C.shoot({src:null,team:"none",x:B.x,z:B.z,y:2,ang:NB.ang(B,p),speed:NB.dist(B,p)/.8,range:NB.dist(B,p),r:.01,pierce:99,ghost:true,dmg:0,visual:PEACH(),school:"verdant",onTick(q){const k=Math.min(1,q.trav/q.range);q.y=lerp(2,.4,k)+sin(k*PI)*2.4},onEnd(){gift(p.x,p.z)}})}]],{tok:false});continue}
  if((g.clashT-=dt)<=0&&free7(F)&&free7(B)&&!F.listen){g.clashT=rand(17,22);const o=chance(.5);clash(g,o?F:B,o?B:F)}}};
/* a peach on the grass */
MD.peachgift={h:.8,step:1,region:RG,rim:"#d8ffc0",chip:"petal",bones:()=>({o:{at:[0,.45,0],parts:peachG(1.7)}}),pose(B,s){B.o.py=abs(sin(s.t*3))*.18;B.o.ry=s.t*1.6;B.o.ryRaw=1}};
const gift=(x,z)=>{const p=prop("peachgift",x,z,{});let t=0,r=0;p.model.appear(.2);p.ai=(q,dt)=>{t+=dt;if((r-=dt)<=0){r=.7;NB.fx.ring(q.x,q.z,1,{school:"verdant",dur:.6})}const h=HERO();if(h&&h.alive&&hyp(h.x-q.x,h.z-q.z)<1.25){C.heal(null,h,h.maxHp*.12);sfx("eat",h);NB.fx.burst(q.x,.8,q.z,{school:"verdant",n:16,speed:3,size:.3,up:2});q.ai=()=>{};scrap(q)}else if(t>11){q.ai=()=>{};scrap(q)}}};
const wipe7=()=>{for(const g of fights.slice())endFight(g);hold7=null};
NB.on("roomStart",wipe7);NB.on("runStart",wipe7);
/* one life needs one bar: the small second bar would only say the same again, in the middle of the picture */
let bar7=false,barT=0;const oneBar=dt=>{if((barT-=dt)>0)return;barT=.2;let on=fights.length===1;if(on)for(const e of NB.ents)if(e.boss&&e.alive&&e.team==="foe"&&e.g7!==fights[0]){on=false;break}if(on!==bar7){bar7=on;const q=document.querySelector(".bok");if(q)q.style.visibility=on?"hidden":""}};
NB.system("sages7",dt=>{oneBar(dt);story7(dt);headRing(dt);hairs7(dt)},26);

/* ================= the kingdom ================= */
NB.foes.deadly("twosages",{pole:0,pounce:0});NB.foes.deadly("sixears",{six:0,pounce:0,wheel:0});
NB.foes.kingdom(RG,{types:["drillmonkey","peachstilts","falsepig","falsemonk"],boss:"twosages",rim:"#fff0c8",school:"radiant",born:"drop",cost:{drillmonkey:1.5},cap:{drillmonkey:1},
 rush:{drillmonkey:"roll",peachshort:"mash"},shot:{peachstilts:"throw",peachshort:"throw",falsemonk:"beads",drillmonkey:"stone"},shot2:{peachstilts:"rain",falsemonk:"lotus"},blow:{falsepig:"rake"},pant:{peachstilts:"Out of peaches",falsemonk:"Lost my page",falsepig:"Out of breath",drillmonkey:"Permission to sit"},
 kingsLeft:()=>fights.some(g=>g.F.alive)||!(NB.game&&NB.game.boss&&!NB.game.boss.alive)?1:0});
const spawn7=NB.foes.spawn;NB.foes.spawn=(id,x,z,o={})=>{const e=spawn7(id,x,z,o);if(!e)return e;if(id==="twosages")start(e,spawn7);else if(id==="drillmonkey"&&!o.alone)pairUp(e,o,spawn7);return e};
NB.foes.sages={fights,mark,shuffle,reveal,finale,clash,moves:{string,pole,pounce,hairs,listen,shrine,heardIt,wheel,sixfold}};

})();
