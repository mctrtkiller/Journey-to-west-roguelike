/* The Eighty-First Trial: foes of the Black Rooster Kingdom. It rained once, three years ago; the rain-maker has sat on the throne ever since.
   Four common foes, the Green Lion in the King's Robe, and the things he uses: mats, a well, and your own shape. Built on the kit of foes.js */
"use strict";
(function(){
const K=NB.kit.foes,C=NB.combat,T=THREE;
const{MD,TYPES,CC,PI,TAU,sin,cos,abs,hyp,clamp,damp,lerp,rand,irand,chance,pick,box,cyl,con,sph,ico,tor,lat,seg,path,around,px,pz,grp,mir,pet,strip,fan,inside,walk,swing,robeArm,flame,
  act,cancel,tele,boom,swipe,sfx,callout,glide,inRoom,wall,sees,go,face,aimAt,ahead,shot,lob,drop,pool,count,summon,cast,chips,rush,swing1,shoo,spear,sight,net,rain,orbs,lane,ringHit,reach,cut,smash,underfoot,prop,scrap,stagger,isFar,nearHero,seen}=K;
const P=(e,a,o)=>e.model.play(a,typeof o==="number"?{dur:o}:o),HERO=()=>NB.hero;

/* ================= bodies ================= */
const R={cream:"#f1e4c8",och:"#dba04a",red:"#cf3b2b",redD:"#8f2620",navy:"#3c5f80",navyD:"#24384e",brass:"#e0ad4c",brassD:"#94692c",teal:"#1f756b",tealD:"#164843",beak:"#eda63c",ink:"#181a26",steel:"#e2ebec",wood:"#6d4630",
  straw:"#d0aa62",strawD:"#94733c",plum:"#7a4560",plumD:"#4d2a40",paper:"#f4ead2",skin:"#f0d3b0",stone:"#a9afab",stoneD:"#767f82",stoneL:"#d3d6cc",moss:"#7f9c5a",silk:"#c5392b",lav:"#b7b3d3",lavD:"#7d78a3",cloud:"#a9bccb",cloudD:"#7089a0",
  hide:"#3da08f",hideD:"#1f6f6b",hideL:"#86d6bd",mane:"#17525a",maneL:"#69c9b4",belly:"#e4e8cd",jade:"#cdeed6",robe:"#b3322a",robeD:"#77201f",eye:"#ffc94f"};

/* a rooster in palace armour: comb, hackles, a tail like a fountain, and a halberd that is longer than the night */
const hen=()=>[seg([0,.05,0],[0,-.3,.02],.18,.09,R.cream),seg([0,-.26,.02],[0,-.64,-.03],.055,.045,R.beak),...[-.55,0,.55].map(a=>seg([0,-.64,-.02],[sin(a)*.26,-.71,cos(a)*.26],.045,.02,R.beak)),seg([0,-.56,-.04],[0,-.6,-.2],.035,.01,R.beak)];
MD.roosterguard={h:2.05,step:2.7,rim:"#ffe2b0",chip:"feather",bones:()=>({
  legL:{at:[-.17,.74,0],parts:hen()},legR:{at:[.17,.74,0],parts:hen()},
  body:{at:[0,.74,0],parts:[[lat([[.14,-.14],[.36,.0],[.47,.26],[.43,.58],[.28,.88],[.14,1.0]],12),R.navy,{grad:.4}],[sph(.33,9,7),R.cream,{p:[0,.5,.17],s:[.95,1.15,.8]}],
    ...[0,1].flatMap(j=>around(11,(a,i)=>abs(NB.wrap(a))<.5&&j?[box(.01,.01,.01),R.navy]:[px(box(.22,.22,.05),.12),j?R.navyD:i%2?R.brass:R.brassD,{p:[sin(a+j*.28)*(.485-.02*j),.2+.24*j,cos(a+j*.28)*(.485-.02*j)],r:[0,a+j*.28,0]}])),
    [tor(.47,.05,5,14),R.red,{p:[0,.06,0],r:[PI/2,0,0]}],...around(9,(a,i)=>[px(box(.3,.36,.06),-.4),i%2?R.redD:R.navyD,{p:[sin(a)*.5,-.1,cos(a)*.5],r:[0,a,0],grad:.45}]),
    ...around(13,(a,i)=>[px(pet(.46,.19,.06),PI-.62),i%2?R.cream:R.och,{p:[sin(a)*.17,.98,cos(a)*.17],r:[0,a,0],grad:.3}])]},
  tail:{in:"body",at:[0,.2,-.34],parts:[[-.46,1.0,R.teal],[-.3,1.22,R.ink],[-.12,1.36,R.teal],[.12,1.4,R.redD],[.3,1.24,R.ink],[.46,1.02,R.teal]].map(([x,h,c],i)=>[strip([[x*.2,0,.06],[x*.7,h*.52,-.22],[x*1.2,h*.86,-.68],[x*1.7,h*.7,-1.14],[x*1.95,h*.34,-1.34]],.3,.17,[1,0,0],14,.03),c,{grad:.3}])},
  head:{in:"body",at:[0,1.1,.05],parts:[[sph(.27,10,8),R.cream,{s:[.92,1.05,1]}],[lat([[.29,-.02],[.3,.04],[.24,.2],[.1,.29],[0,.3]],11),R.brass,{p:[0,.02,-.04],r:[-.16,0,0],grad:.2}],[tor(.29,.03,5,14),R.brassD,{p:[0,.03,-.04],r:[PI/2-.16,0,0]}],
    ...grp(fan(5,.62,-.95,.95,.3,R.red,"#e04b36",{taper:.45,t:.13}),[0,.2,-.02],[0,PI/2,0]),[px(con(.12,.36,6),PI/2),R.beak,{p:[0,.0,.38]}],
    ...[-1,1].flatMap(q=>[[sph(.085,7,6),R.paper,{p:[q*.2,.07,.16]}],[sph(.055,6,5),R.ink,{p:[q*.245,.07,.2]}],[box(.16,.04,.1),R.brassD,{p:[q*.2,.17,.17],r:[0,0,q*-.35]}]])]},
  jaw:{in:"head",at:[0,-.08,.18],parts:[[px(con(.08,.24,5),PI/2),R.brassD,{p:[0,-.02,.13]}],...[-.07,.07].map(x=>[sph(.09,6,5),R.red,{p:[x,-.16,.05],s:[.75,1.5,.7]}])]},
  armL:{in:"body",at:[-.4,.72,.04],parts:[...grp(fan(4,.62,-.5,.4,.22,R.navy,R.teal),[0,.06,-.03],[PI-.16,0,.1]),seg([0,0,.02],[-.04,-.46,.12],.1,.07,R.cream),[sph(.09,6,5),R.beak,{p:[-.04,-.5,.14]}]]},
  armR:{in:"body",at:[.4,.72,.04],parts:[...grp(fan(4,.62,-.4,.5,.22,R.navy,R.teal),[0,.06,-.03],[PI-.16,0,-.1]),seg([0,0,.02],[.04,-.46,.12],.1,.07,R.cream),[sph(.09,6,5),R.beak,{p:[.04,-.5,.14]}]]},
  hal:{in:"armR",at:[.04,-.5,.14],parts:[seg([0,-1.0,0],[0,1.35,0],.04,.04,R.wood),[pet(.58,.17,.08),R.steel,{p:[0,1.32,0]}],[tor(.27,.05,5,12,PI*1.05),R.steel,{p:[.33,1.12,0],r:[0,0,-PI/2-.08],s:[1,1,.7]}],seg([0,1.27,0],[.34,1.33,0],.03,.03,R.brass),seg([0,.98,0],[.34,.92,0],.03,.03,R.brass),[sph(.075,6,5),R.brass,{p:[0,1.3,0]}],...around(6,a=>seg([0,.92,0],[sin(a)*.14,.62,cos(a)*.14],.035,.012,R.red))]}}),
 sock:{weapon:["hal",[0,1.5,0]],head:["head",[0,.1,.3]],mouth:["head",[0,0,.5]]},
 pose(B,s){const w=walk(B,s,.85),hop=sin(s.w*2);B.body.rx=.1+.12*s.mv;B.body.rz=sin(s.w)*.08*s.mv;B.head.pz=(hop>0?.12:-.03)*s.mv+.02*sin(s.t*2);B.head.rx=-.04+sin(s.t*1.9)*.05;B.head.ry=Math.round(sin(s.t*1.3)*1.4)*.22*(1-s.mv);B.tail.rx=.06+sin(s.t*2.1)*.06-.18*s.mv;B.tail.rz=sin(s.w)*.12*s.mv;B.jaw.rx=.05;
   B.armL.rx=-.55-w*.35;B.armL.rz=-.18;B.armR.rx=-.85+w*.25;B.armR.rz=.26;B.hal.rx=.92;B.hal.rz=-.24;
   if(s.a==="wind"){B.body.rx=.16;B.body.ry=-.7;B.rig.pz=-.22;B.rig.py-=.08;B.armR.rx=.3;B.armR.rz=.2;B.hal.rx=1.25;B.hal.rz=0;B.armL.rx=-1.35;B.armL.rz=0;B.head.ry=.6;B.tail.rx=.25}
   if(s.a==="strike"){s.q=34;B.body.rx=.42;B.body.ry=.35;B.rig.pz=.34*swing(s.k);B.armR.rx=-1.4;B.armR.rz=0;B.hal.rx=2.95;B.hal.rz=0;B.armL.rx=.3;B.legL.rx=-.8;B.legR.rx=.7;B.tail.rx=-.35}
   if(s.a==="wind2"){B.rig.py-=.14;B.body.ry=-1.5*Math.min(1,s.k*1.6);B.body.rx=.06;B.armR.rx=-1.5;B.armR.rz=.95;B.hal.rx=1.6;B.hal.rz=0;B.armL.rx=-1.2;B.armL.rz=-.8;B.legL.rx=-.35;B.legR.rx=.35;B.head.ry=.8}
   if(s.a==="strike2"){s.q=36;B.body.ry=-1.5+swing(s.k)*TAU*1.1;B.body.ryRaw=1;B.body.rx=.12;B.armR.rx=-1.5;B.armR.rz=.95;B.hal.rx=1.6;B.hal.rz=0;B.armL.rx=-1.4;B.armL.rz=-1;B.tail.rx=-.5}
   if(s.a==="wind3"){B.rig.py-=.26;B.body.rx=.4;B.armL.rx=.8;B.armL.rz=-.7;B.armR.rx=.6;B.armR.rz=.7;B.hal.rx=1.1;B.legL.rx=-.7;B.legR.rx=-.5;B.head.rx=-.45;B.tail.rx=.45+sin(s.t*30)*.06}
   if(s.a==="strike3"){s.q=26;const f=sin(Math.min(1,s.k)*PI);B.rig.py+=f*1.05;B.body.rx=.3;B.armL.rx=-1+sin(s.t*38)*.5;B.armL.rz=-1.3-sin(s.t*38)*.5;B.armR.rx=-2.2;B.armR.rz=.6;B.hal.rx=2.6;B.hal.rz=0;B.legL.rx=-1;B.legR.rx=-.6;B.tail.rx=-.6}
   /* the crow: chest out, beak at the moon */
   if(s.a==="cast"){const j=sin(s.t*26)*.05;B.body.rx=-.34;B.rig.py+=.08;B.head.rx=-.62+j;B.jaw.rx=.75+j*2;B.armL.rx=.5;B.armL.rz=-1.1+j*2;B.armR.rx=-.4;B.armR.rz=.5;B.hal.rx=.4;B.hal.rz=-.4;B.tail.rx=.5}}};

/* straw cape, paper face, and an umbrella with better manners than its owner */
const canopy=(r,h,c1,c2,n=14)=>{const y=q=>.98+h/2-h*q/r;return[[con(r,h,n),c1,{p:[0,.98,0],grad:.15}],[inside(con(r*.985,h*.94,n)),c2,{p:[0,.965,0],grad:0}],[lat([[r*.74,y(r*.74)+.014],[r*.5,y(r*.5)+.014]],n),R.paper,{grad:0}],[lat([[r*.99,y(r*.99)+.014],[r*.92,y(r*.92)+.014]],n),R.paper,{grad:0}],...around(n,a=>seg([sin(a)*.05,y(.05)+.02,cos(a)*.05],[sin(a)*r,y(r)+.01,cos(a)*r],.018,.014,R.redD)),[sph(.08,6,5),R.ink,{p:[0,.98+h/2,0]}]]};
MD.umbrella={h:2.0,step:2.9,rim:"#ffd9c0",chip:"petal",bones:()=>({
  legL:{at:[-.14,.6,0],parts:[seg([0,.04,0],[0,-.44,.02],.1,.075,R.plumD),[box(.18,.12,.32),R.straw,{p:[0,-.53,.05]}]]},legR:{at:[.14,.6,0],parts:[seg([0,.04,0],[0,-.44,.02],.1,.075,R.plumD),[box(.18,.12,.32),R.straw,{p:[0,-.53,.05]}]]},
  body:{at:[0,.58,0],parts:[[lat([[.36,-.18],[.38,-.12],[.27,.3],[.29,.62],[.13,.84]],11),R.plum,{grad:.45}],[tor(.28,.045,5,12),R.och,{p:[0,.24,0],r:[PI/2,0,0]}],
    ...around(14,(a,i)=>[px(pet(.52,.17,.05),PI-.5),i%2?R.straw:R.strawD,{p:[sin(a)*.13,.86,cos(a)*.13],r:[0,a,0],grad:.35}]),...around(15,(a,i)=>[px(pet(.46,.17,.05),PI-.3),i%2?R.strawD:R.straw,{p:[sin(a+.2)*.3,.52,cos(a+.2)*.3],r:[0,a+.2,0],grad:.4}]),
    seg([-.2,.0,-.26],[-.36,.7,-.34],.09,.09,R.wood),...[0,1,2].map(i=>[con(.05,.16,4),R.steel,{p:[-.37+.05*(i-1),.82,-.35+.03*(i%2)]}])]},
  head:{in:"body",at:[0,1.02,.04],parts:[[sph(.24,10,8),R.ink,{s:[1,1.02,1]}],[sph(.215,10,8),R.paper,{p:[0,-.03,.07],s:[.92,1.05,.85]}],...[-1,1].flatMap(q=>[[box(.1,.022,.03),R.ink,{p:[q*.085,.02,.25],r:[0,0,q*-.2]}],[sph(.035,6,5),"#e58a76",{p:[q*.12,-.06,.22]}]]),[box(.07,.028,.03),R.red,{p:[0,-.12,.24]}],[sph(.11,7,6),R.ink,{p:[0,.26,-.06]}],seg([-.18,.27,-.06],[.18,.27,-.06],.018,.018,R.och)]},
  armL:{in:"body",at:[-.27,.62,.05],parts:[seg([0,.03,0],[-.03,-.44,.1],.09,.11,R.plum),[sph(.08,6,5),R.skin,{p:[-.03,-.5,.12]}]]},armR:{in:"body",at:[.27,.62,.05],parts:[seg([0,.03,0],[.03,-.44,.1],.09,.11,R.plum),[sph(.08,6,5),R.skin,{p:[.03,-.5,.12]}]]},
  bow:{in:"armL",at:[-.03,-.5,.14],parts:grp([[tor(.7,.035,5,16,PI*.86),R.wood,{r:[0,0,PI*.07]}],seg([-.68,.13,0],[.68,.13,0],.01,.01,R.paper),[tor(.045,.03,4,8),R.red,{p:[0,.7,0],r:[0,PI/2,0]}],...[-1,1].map(q=>[sph(.05,5,4),R.och,{p:[q*.68,.14,0]}])],[0,-.0,-.62],[PI/2,0,0])},
  umb:{in:"body",at:[.08,.42,-.24],parts:[seg([0,-.45,0],[0,1.1,0],.028,.028,R.wood),...canopy(1.04,.4,R.red,"#e8b48a")]},
  rag:{in:"body",at:[.08,.42,-.24],hide:true,parts:[seg([0,-.45,0],[0,.8,0],.028,.028,R.wood),...around(9,(a,i)=>seg([0,.95,0],[sin(a)*(.62+.2*(i%3)),.72-.16*(i%2),cos(a)*(.62+.2*(i%3))],.02,.012,R.redD)),...[.3,2.1,3.9].map(a=>[px(pet(.5,.3,.03),1.5),R.red,{p:[sin(a)*.2,.86,cos(a)*.2],r:[0,a,0]}])]}}),
 sock:{weapon:["bow",[0,0,.1]],head:["head",[0,.05,.2]]},
 pose(B,s,e){const w=walk(B,s,.8),torn=!(e.umb>0)&&e.umb!==undefined;B.umb.s=torn?.01:1;B.rag.s=torn?1:.01;B.body.rx=.06+.12*s.mv;B.body.rz=sin(s.w)*.05*s.mv;B.head.rx=.02+sin(s.t*1.6)*.05;B.head.ry=sin(s.t*1.1)*.16;
   B.armL.rx=-.7-w*.3;B.armL.rz=-.18;B.bow.rx=.7;B.bow.rz=.35;B.armR.rx=-.45+w*.4;B.armR.rz=.2;B.umb.rx=-.62+sin(s.t*1.5)*.04-.2*s.mv;B.umb.rz=-.12;B.umb.ry=s.t*.35;B.rag.rx=-.5;B.rag.rz=-.2;
   /* behind the open umbrella */
   if(e.cover&&s.a==="idle"&&!torn){B.rig.py-=.1;B.body.rx=.2;B.umb.rx=1.2+sin(s.t*2.2)*.03;B.umb.pz=.42;B.umb.py=.12;B.umb.rz=0;B.umb.ry=s.t*1.4;B.armR.rx=-1.3;B.armR.rz=-.3;B.armL.rx=.3}
   if(s.a==="wind"){B.body.ry=.75;B.head.ry=-.7;B.armL.rx=-1.55;B.armL.rz=-.55;B.bow.rx=1.5;B.bow.rz=0;B.armR.rx=-1.5;B.armR.rz=.75+.2*s.k;B.umb.rx=-.85}
   if(s.a==="strike"){s.q=32;B.body.ry=.75;B.head.ry=-.7;B.armL.rx=-1.6;B.armL.rz=-.5;B.bow.rx=1.4;B.bow.rz=0;B.armR.rx=-1.2;B.armR.rz=1.5;B.umb.rx=-.8}
   if(s.a==="wind2"){B.rig.py-=.12;B.umb.rx=.05;B.umb.py=.35;B.umb.pz=.2;B.umb.rz=0;B.umb.ry=s.t*(3+16*s.k);B.umb.ryRaw=1;B.armR.rx=-2.6;B.armR.rz=0;B.armL.rx=.2;B.head.rx=-.2}
   if(s.a==="spin"){s.q=30;B.umb.rx=.05;B.umb.py=.35;B.umb.pz=.2;B.umb.rz=0;B.umb.ry=s.t*20;B.umb.ryRaw=1;B.armR.rx=-2.6;B.armR.rz=0;B.armL.rx=.2;B.body.ry=sin(s.t*20)*.1}
   if(s.a==="wind3"){B.body.ry=.3;B.body.rx=-.3;B.head.rx=-.5;B.armL.rx=-2.5;B.armL.rz=-.2;B.bow.rx=1.5;B.bow.rz=0;B.armR.rx=-2.2;B.armR.rz=.35;B.umb.rx=-1.1}
   if(s.a==="glide"){s.q=20;const f=sin(Math.min(1,s.k)*PI);B.rig.py+=f*1.7;B.rig.rx=-.3*f;B.umb.rx=-.1;B.umb.py=.5;B.umb.pz=.22;B.umb.rz=0;B.armR.rx=-2.9;B.armR.rz=.05;B.armL.rx=.3;B.armL.rz=-.5;B.legL.rx=.5+sin(s.t*12)*.3;B.legR.rx=.3-sin(s.t*12)*.3}}};

/* the lion from the palace gate. Three hundred years on a plinth, and only now somebody told it that lions walk */
const curl=(x,y,z,r,c,c2)=>[[sph(r,8,6),c,{p:[x,y,z],grad:.25}],[tor(r*.62,r*.2,4,10,PI*1.7),c2,{p:[x*1.05,y,z+r*.72],r:[0,x*.5,1]}]];
const slab=f=>[seg([0,.14,0],[0,-.42,f?.05:-.08],f?.27:.36,.22,R.stone),seg([0,-.38,f?.05:-.08],[0,-.72,0],.21,.2,R.stoneD),[box(.5,.24,.6),R.stone,{p:[0,-.82,.1]}],...[-.15,0,.15].map(x=>[sph(.1,6,5),R.stoneL,{p:[x,-.86,.4]}]),...(f?[[tor(.23,.05,5,11),R.stoneL,{p:[0,-.42,.04],r:[PI/2,0,0]}]]:[[tor(.2,.06,5,12,PI*1.6),R.stoneL,{p:[0,-.12,0],r:[0,PI/2,.5]}]])];
MD.gatelion={h:2.45,step:1.9,rim:"#d8fff0",chip:"clay",die:"crumble",bones:()=>({
  plinth:{at:[0,0,0],parts:[[box(2.0,.16,2.1),R.stoneD,{p:[0,.08,0]}],[box(1.75,.2,1.85),R.stone,{p:[0,.26,0]}],[box(1.95,.12,2.05),R.stoneL,{p:[0,.42,0]}],...[-.55,0,.55].map(x=>[tor(.13,.035,4,10),R.stoneL,{p:[x,.25,.93]}])]},
  bl:{at:[-.42,.92,-.55],parts:slab(0)},br:{at:[.42,.92,-.55],parts:slab(0)},fl:{at:[-.4,.92,.5],parts:slab(1)},fr:{at:[.4,.92,.5],parts:slab(1)},
  body:{at:[0,1.0,0],parts:[[sph(.66,11,8),R.stone,{p:[0,.12,.38],s:[1,1.02,.95],grad:.4}],[sph(.6,10,8),R.stone,{p:[0,.04,-.46],s:[1.02,.95,.95],grad:.4}],[sph(.56,9,7),R.stoneL,{p:[0,.0,.62],s:[.8,.95,.7]}],...[0,1,2,3].map(i=>[sph(.15-.015*i,6,5),R.stoneL,{p:[0,.72-.05*i,.05-.26*i]}]),
    [sph(.3,7,5),R.moss,{p:[.34,.5,-.3],s:[1,.4,1.1]}],[sph(.22,7,5),R.moss,{p:[-.42,.42,.12],s:[1,.5,1.1]}],[tor(.5,.1,6,16),R.silk,{p:[0,.36,.66],r:[.5,0,0]}],[sph(.15,8,6),R.brass,{p:[0,-.12,1.02]}],[box(.2,.03,.04),R.ink,{p:[0,-.16,1.15]}],...[-1,1].flatMap(q=>[[pet(.36,.24,.08),R.silk,{p:[q*.06,.0,1.02],r:[.1,0,q*-1.3]}],[strip([[q*.08,-.02,1.0],[q*.28,-.26,1.08],[q*.22,-.52,1.0]],.16,.12,[1,0,0],8),R.silk]])]},
  head:{in:"body",at:[0,.66,.66],parts:[[sph(.46,11,8),R.stone,{s:[1.08,.95,.95],grad:.3}],[box(.62,.26,.34),R.stoneL,{p:[0,-.12,.36]}],[sph(.15,7,5),R.stoneD,{p:[0,.04,.52],s:[1.35,.8,.8]}],
    ...around(9,(a,i)=>abs(NB.wrap(a-PI))<.9?[]:curl(sin(a)*.5,cos(a)*.46+.02,-.12,.19,i%2?R.stoneD:R.stone,R.stoneL)).filter(p=>p.length),...around(8,(a,i)=>curl(sin(a)*.42,cos(a)*.4+.14,-.36,.2,i%2?R.stone:R.stoneD,R.stoneL)),
    ...[-1,1].flatMap(q=>[[sph(.13,8,6),R.stoneL,{p:[q*.24,.14,.34]}],[box(.3,.11,.16),R.stoneD,{p:[q*.24,.27,.36],r:[0,0,q*.32]}],[pz(pet(.24,.2,.09),q*-1.1),R.stoneD,{p:[q*.44,.22,.0]}],[con(.05,.16,4),R.paper,{p:[q*.2,-.28,.46],r:[PI,0,0]}]]),[sph(.2,7,5),R.moss,{p:[-.14,.44,-.1],s:[1.2,.5,1]}]]},
  eyes:{in:"head",at:[0,.14,.44],parts:[-1,1].map(q=>[sph(.075,7,5),"#6fe6c4",{p:[q*.25,0,.0],glow:1.3}])},
  jaw:{in:"head",at:[0,-.24,.2],parts:[[box(.54,.13,.42),R.stoneD,{p:[0,-.06,.14]}],[box(.4,.05,.3),R.silk,{p:[0,.01,.16]}],...[-.17,.17].map(x=>[con(.05,.16,4),R.paper,{p:[x,.05,.3]}])]},
  tail:{in:"body",at:[0,.36,-.92],parts:[...[[-.2,.24,.5],[0,.46,.72],[.2,.24,.5]].map(([x,y,l],i)=>[px(pet(l,.26,.2),-.4),i%2?R.stoneL:R.stoneD,{p:[x,y*.2,-.02],r:[0,0,-x*1.6],grad:.3}])]},
  ball:{in:"body",at:[0,-.62,1.12],parts:[[sph(.34,11,8),R.stoneL],...[0,PI/3,-PI/3].map(a=>[tor(.345,.03,4,16),R.brass,{r:[0,a,0]}])]}}),
 sock:{weapon:["ball",[0,0,0]],head:["head",[0,.1,.4]],mouth:["head",[0,-.2,.6]]},
 pose(B,s,e){const m=s.mv,w=sin(s.w),v=sin(s.w+.7);B.plinth.s=.01;B.ball.s=e.ballT>0?.01:1;B.fl.rx=-w*.6*m;B.br.rx=-v*.55*m;B.fr.rx=w*.6*m;B.bl.rx=v*.55*m;B.body.py=abs(w)*.07*m+sin(s.t*1.6)*.02;B.body.rz=w*.08*m;B.head.rx=.04+sin(s.t*1.4)*.05;B.head.ry=sin(s.t*.8)*.16;B.jaw.rx=.06;B.tail.rz=sin(s.t*2.6)*.22;B.ball.rx=s.w*1.2;
   const sit=()=>{B.body.rx=-.46;B.body.py=.02;B.body.pz=-.1;B.bl.rx=B.br.rx=-1.05;B.bl.pz=B.br.pz=.05;B.bl.py=B.br.py=-.3;B.fl.rx=B.fr.rx=-.12;B.fl.pz=B.fr.pz=-.05;B.head.rx=.42;B.head.ry=0;B.body.rz=0;B.tail.rz=0};
   if(s.a==="stone"){sit();s.q=e.awake?14:40;B.rig.py+=.48;B.plinth.py=-.48;B.plinth.s=1;B.eyes.s=.01;B.jaw.rx=.12}
   if(s.a==="wake"){sit();const j=sin(s.t*46)*.03*s.k;B.rig.py+=.48;B.plinth.py=-.48;B.plinth.s=1;B.rig.px=j;B.head.rz=j*3;B.eyes.s=.3+.9*s.k;B.jaw.rx=.12+.5*s.k;B.head.rx=.42-.5*s.k}
   if(s.a==="wind"){B.body.rx=-.42;B.body.py=.2;B.fr.rx=-1.7;B.fr.py=.55;B.fr.pz=.1;B.fl.rx=.15;B.head.rx=.1;B.jaw.rx=.5}
   if(s.a==="strike"){s.q=36;B.body.rx=.16;B.body.py=-.12;B.fr.rx=-.2;B.fr.pz=.35;B.fl.rx=.1;B.head.rx=.2;B.jaw.rx=.15}
   if(s.a==="wind2"){B.body.py=-.26;B.body.rx=.12;B.rig.pz=-.25;B.bl.rx=B.br.rx=-.5;B.fl.rx=B.fr.rx=-.5;B.fl.py=B.fr.py=-.0;B.head.rx=-.25;B.tail.rz=sin(s.t*26)*.4;B.jaw.rx=.25}
   if(s.a==="leap"){s.q=22;B.rig.py+=sin(Math.min(1,s.k)*PI)*2.2;B.body.rx=-.35+s.k*.8;B.fl.rx=B.fr.rx=-1.2;B.bl.rx=B.br.rx=1.0;B.head.rx=-.1;B.jaw.rx=.6}
   if(s.a==="wind3"){B.body.rx=-.2;B.fr.rx=-1.2;B.fr.py=.3;B.head.rx=.3;B.ball.pz=-.1;B.ball.rx=s.t*8}
   if(s.a==="strike3"){s.q=34;B.body.rx=.12;B.fr.rx=.4;B.head.rx=-.1;B.jaw.rx=.4}}};

/* the rain-caller: he made it rain once, and has been dining on it for three years */
MD.raincaller={h:2.55,step:1.6,rim:"#e2e8ff",chip:"petal",bones:()=>({
  puff:{at:[0,.22,0],parts:[...around(7,(a,i)=>[sph(.3+.06*(i%2),8,6),i%2?R.cloud:R.cloudD,{p:[sin(a)*.46,-.02+.05*(i%3),cos(a)*.42],s:[1.15,.72,1],grad:.4}]),[sph(.42,9,7),R.cloud,{p:[0,.02,0],s:[1.2,.6,1.1]}],...grp(path([[.4,0,-.3],[.7,.12,-.6],[.56,.26,-.86]],.16,.05,R.cloud))]},
  body:{at:[0,.36,0],parts:[[lat([[.5,0],[.55,.05],[.4,.5],[.29,.98],[.31,1.22],[.13,1.42]],13),R.lav,{grad:.45}],[tor(.53,.045,5,18),R.ink,{p:[0,.06,0],r:[PI/2,0,0]}],[tor(.3,.06,5,13),R.ink,{p:[0,.82,0],r:[PI/2,0,0]}],[px(box(.13,.86,.04),-.2),R.paper,{p:[0,.42,.45]}],...[-1,1].map(q=>[px(box(.07,1.0,.04),-.18),R.ink,{p:[q*.12,.5,.42],r:[0,q*.12,q*.06]}]),
    ...around(8,(a,i)=>[box(.17,.032,.03),i%2?R.ink:R.paper,{p:[sin(a)*.46,.3,cos(a)*.46],r:[-.2,a,0]}]),...[[-.06,1.3,.22,.09],[.02,1.18,.27,.08]].map(([x,y,z,r])=>[sph(r,6,5),R.paper,{p:[x,y,z]}]),[sph(.15,8,6),R.och,{p:[.36,.7,-.14]}],[sph(.1,7,5),R.och,{p:[.36,.9,-.14]}],seg([.36,.98,-.14],[.38,1.06,-.12],.03,.03,R.red)]},
  head:{in:"body",at:[0,1.6,.04],parts:[[sph(.23,10,8),R.skin,{s:[.92,1.05,1]}],[strip([[0,-.12,.2],[.02,-.4,.32],[-.03,-.78,.26]],.24,.04,[1,0,0],10,.03),R.paper],...[-1,1].flatMap(q=>[[strip([[q*.05,-.07,.23],[q*.2,-.18,.26],[q*.24,-.44,.22]],.06,.02,[0,.4,1],8),R.paper],[box(.13,.045,.05),R.paper,{p:[q*.1,.1,.2],r:[0,0,q*-.42]}],[sph(.034,6,5),R.ink,{p:[q*.09,.03,.215]}],[pz(pet(.42,.13,.04),q*2.5),R.ink,{p:[q*.14,.24,-.1]}]]),
    [cyl(.17,.24,.4,9),R.ink,{p:[0,.36,-.03],grad:.1}],[cyl(.22,.17,.1,9),R.lavD,{p:[0,.6,-.03]}],[box(.12,.12,.03),R.jade,{p:[0,.32,.2],glow:.4}],seg([-.32,.42,-.03],[.32,.42,-.03],.02,.02,R.brass)]},
  armL:{in:"body",at:[-.3,1.18,.04],parts:robeArm(R.lav,R.ink,R.skin,.92)},armR:{in:"body",at:[.3,1.18,.04],parts:robeArm(R.lav,R.ink,R.skin,.92)},
  ffan:{in:"armR",at:[0,-.62,.1],parts:[seg([0,-.26,0],[0,.16,0],.03,.03,R.wood),[sph(.1,7,5),R.brass,{p:[0,.16,0]}],...fan(9,1.05,-1.0,1.0,.25,R.paper,R.cloud,{taper:.25,t:.05}).map(([g,c,o])=>[g,c,Object.assign({p:[0,.14,0]},o)]),...Array.from({length:9},(_,i)=>{const a=lerp(-1,1,i/8),l=1.05*(1-.25*abs(i/8-.5)*2);return[sph(.075,6,5),R.ink,{p:[sin(a)*(l-.04),.14+cos(a)*(l-.04),.012],s:[1,1.3,.5]}]})]},
  orb:{at:[0,3.0,.3],hide:true,parts:[...around(6,(a,i)=>[sph(.25,8,6),i%2?R.cloudD:R.cloud,{p:[sin(a)*.32,.06*(i%2),cos(a)*.24],s:[1.1,.8,1]}]),...[-.18,.16].map((x,i)=>[strip([[x,-.1,0],[x+.1,-.3,.05],[x-.05,-.4,0],[x+.06,-.66,.04]],.09,.02,[1,0,0],8),"#fff3b0",{glow:2.4}])]}}),
 sock:{weapon:["ffan",[0,.8,0]],head:["head",[0,.05,.2]]},
 pose(B,s){B.puff.ry=s.t*.6;B.puff.py=sin(s.t*1.7)*.05;B.puff.s=1+sin(s.t*2.3)*.03;B.body.py=.05+sin(s.t*1.7+.4)*.06;B.body.rx=.03+.16*s.mv;B.body.rz=sin(s.t*1.1)*.04;B.head.rx=.04+sin(s.t*1.4)*.04;B.head.ry=sin(s.t*.8)*.18;B.armR.rx=-1.1;B.armR.rz=.1;B.ffan.rx=1.05;B.ffan.rz=-.35+sin(s.t*2.6)*.12;B.armL.rx=-.8+sin(s.t*1.5)*.06;B.armL.rz=.3;B.orb.s=.01;
   if(s.a==="cast"){B.body.rx=-.14;B.head.rx=-.35;B.head.ry=0;B.armL.rx=-2.7;B.armL.rz=-.15;B.armR.rx=-2.6+sin(s.t*7)*.1;B.armR.rz=.15;B.ffan.rx=2.5;B.ffan.rz=sin(s.t*7)*.4;B.orb.s=.3+.9*Math.min(1,s.el/1.6);B.orb.ry=s.t*1.6;B.rig.py+=.18;B.puff.s=1.2;B.puff.ry=s.t*3}
   if(s.a==="wind"){B.body.rx=-.16;B.body.ry=-.5;B.armR.rx=-2.5;B.armR.rz=.7;B.ffan.rx=1.9;B.ffan.rz=0;B.armL.rx=-1.5;B.armL.rz=.1;B.head.ry=.4}
   if(s.a==="strike"){s.q=28;B.body.rx=.3;B.body.ry=.5;B.armR.rx=-1.15;B.armR.rz=-.6;B.ffan.rx=2.4;B.ffan.rz=-.2;B.armL.rx=.2;B.puff.s=1.15}
   if(s.a==="wind2"){B.rig.py-=.16;B.body.rx=.3;B.armR.rx=-1.4;B.armR.rz=.9;B.armL.rx=-1.4;B.armL.rz=-.9;B.puff.s=1.3+sin(s.t*30)*.05}
   if(s.a==="strike2"){s.q=26;B.rig.py+=sin(Math.min(1,s.k)*PI)*.9;B.body.rx=-.35;B.armL.rx=-2.2;B.armR.rx=-2.2;B.puff.s=1.35}}};

/* a small bad cloud with somebody's name on it */
MD.raincloud={h:3.4,step:1,die:"fade",rim:"#dfe9ff",chip:"petal",bones:()=>({c:{at:[0,3.3,0],parts:[...around(8,(a,i)=>[sph(.44+.08*(i%2),9,7),i%2?R.cloudD:"#566b86",{p:[sin(a)*.72,.05*(i%3),cos(a)*.5],s:[1.1,.72,1],grad:.5}]),[sph(.62,10,8),R.cloudD,{p:[0,.12,0],s:[1.3,.7,1]}],[sph(.42,8,6),R.cloud,{p:[-.2,.36,.05],s:[1.2,.7,1]}]]},
  drip:{at:[0,2.7,0],parts:around(9,(a,i)=>seg([sin(a)*(.3+.1*(i%3)),.3,cos(a)*.35],[sin(a)*(.3+.1*(i%3))-.05,-.35,cos(a)*.35],.018,.012,"#bfe0f2",{glow:.8}))}}),
 pose(B,s){B.c.py=sin(s.t*2)*.08;B.c.rz=sin(s.t*1.3)*.05;B.c.s=1+(s.a==="wind"?.14*s.k:0);B.drip.py=-((s.t*3.4)%1)*.9;B.drip.s=.9}};

/* ================= shared moves ================= */
/* a line the first two times something new is seen */
const teach=(id,text,n=2)=>{const s=NB.save.seen||(NB.save.seen={});if((s[id]||0)>=n)return;s[id]=(s[id]||0)+1;NB.emit("warn",text)};
/* a jump to a marked spot */
const leapTo=(e,t,o)=>{const h=aimAt(t,e),D=o.dur||1.1,w=o.wind??.45,far=o.far||9;let q=o.lead?ahead(h,.35,1.2):inRoom(h.x,h.z,1.2);const d=hyp(q.x-e.x,q.z-e.z);if(d>far)q=inRoom(e.x+(q.x-e.x)*far/d,e.z+(q.z-e.z)*far/d,1.2);const p=C.free(q.x,q.z,e.r),x0=e.x,z0=e.z;e.face=NB.ang(e,p);
  act(e,D+(o.rec??.6),[[0,()=>{P(e,o.an,w);tele(e,{x:p.x,z:p.z,r:o.r,dur:D,dmg:o.dmg,school:o.school||"steel",knock:o.knock||9,onEnd:q=>{boom(q,{crack:1,shake:o.shake,sfx:o.sfx||"slam"});o.hit&&o.hit(q)}})}],[w,()=>{P(e,o.fly,D-w+.05);sfx("leap",e,{vol:.6})}],[D,()=>{o.land&&P(e,o.land,.45);o.end&&o.end(e,p)}]],
   {tick(e,a){const k=clamp((a.t-w)/(D-w),0,1);e.ghost=e.flying=k>0&&k<1;if(k>0&&a.t<D+.04){const q=k*k*(3-2*k);e.x=lerp(x0,p.x,q);e.z=lerp(z0,p.z,q)}}})};
/* lightning from above on a marked spot */
const bolt=(e,x,z,o={})=>tele(e,{x,z,r:o.r||1.5,dur:o.dur||.9,dmg:o.dmg||10,school:"gale",knock:3,onEnd:q=>{NB.fx.beam(q.x+rand(-.5,.5),10,q.z-1,q.x,.1,q.z,{school:"gale",w:.45,dur:.22});boom(q,{sfx:o.quiet?0:"beam",crack:1})}});

/* ================= the four at court ================= */
Object.assign(CC,{roosterguard:[R.cream,R.red,R.teal],umbrella:[R.red,R.paper,R.straw],gatelion:[R.stone,R.stoneL,R.moss],raincaller:[R.lav,R.paper,R.cloud],greenlion:[R.robe,R.brass,R.ink],gllion:[R.hide,R.hideL,R.mane],falseyou:[R.hideL,R.cloud,R.paper]});
/* the umbrella holds three light blows, a heavy one goes through */
const tear=(t,s)=>{t.umb=0;t.cover=false;cancel(t);t.stg=.9;t.cd=Math.max(t.cd,1.2);C.status(t,"offbalance",{dur:2.5});callout(t,"Umbrella torn","#ffd35c");sfx("leaf",t);sfx("shieldBlock",t,{pitch:1.4,vol:.7});chips("petal",t.x,1.3,t.z,NB.ang(s,t),1.4,16,5.5,5,1.4,[R.red,R.paper,R.redD]);t.model.hit(PI,1.1,true)};
NB.on("preDamage",ev=>{const t=ev.tgt,s=ev.src;if(!t||!t.foe||ev.cancel)return;
  if(t.stone){ev.amount*=.3;ev.guarded=true;if(!(t.gFx>NB.time)&&s===HERO()&&ev.kind!=="dot"){t.gFx=NB.time+.25;sfx("shieldBlock",t,{vol:.7,pitch:.75});NB.fx.burst(t.x+sin(NB.ang(t,s))*.8,1.2,t.z+cos(NB.ang(t,s))*.8,{school:"steel",n:6,speed:4,size:.2});callout(t,"Solid stone","#cfd8d8",.95)}return}
  if(t.type==="umbrella"&&t.cover&&t.umb>0&&s===HERO()&&ev.kind!=="dot"&&ev.kind!=="boon"&&abs(NB.wrap(NB.ang(t,s)-t.face))<1.35){const ab=ev.ability,hv=ab&&(ab.slot>0||ab.w>=3);if(!hv&&--t.umb>0){ev.amount*=.35;ev.guarded=true;sfx("leaf",t,{vol:.6});NB.fx.burst(t.x+sin(t.face)*.7,1.1,t.z+cos(t.face)*.7,{school:"steel",n:5,speed:3,size:.18})}else tear(t,s)}});
/* the crow can be stopped by any heavy blow or skill */
NB.on("damage",ev=>{const t=ev.tgt;if(t.type==="roosterguard"&&t.alive&&t.cast&&ev.src===HERO()&&ev.kind!=="dot"&&ev.kind!=="boon"&&ev.ability&&(ev.ability.slot>0||ev.ability.w>=3)){C.interrupt(t,true);C.status(t,"offbalance",{dur:2.5});callout(t,"Swallowed it","#ffd35c")}});
/* every frame, for the few things the common mind of the foes does not know */
NB.system("court",dt=>{const h=HERO();for(const e of NB.ents){if(!e.foe||!e.alive)continue;
  if(e.flying&&!e.act){e.flying=false}
  if(e.type==="umbrella"){if(e.umb===undefined)e.umb=3;e.cover=e.umb>0&&!e.act&&!e.cast&&!(e.tired>0)&&e.stg<=0&&!!h&&NB.dist(e,h)<6.4}
  else if(e.type==="gatelion"){if(e.ballT>0)e.ballT-=dt;if(!e.met){e.met=true;sleep(e)}if(e.stone&&!(e.act&&e.act.stone))e.stone=false}}},26);
/* stone until somebody comes near, knocks, or five seconds pass; then it shakes itself awake */
const wake=(e,a)=>{a.woke=true;a.t=0;a.i=0;a.dur=2.1;a.steps=[[0,()=>{e.awake=true;P(e,"wake",{dur:.95,hold:true});sfx("trap",e,{pitch:.7});tele(e,{r:3,dur:1,dmg:12,school:"steel",knock:11,onEnd:q=>{e.stone=false;boom(q,{crack:1,shake:.3,sfx:"bossSlam"});chips("clay",e.x,1,e.z,0,PI,18,5,6,1.2,CC.gatelion);sfx("growl",e)}})}],[1,()=>{e.stone=false;P(e,"strike",.5)}]]};
const sleep=e=>{e.stone=true;P(e,"stone",{loop:true});e.act={t:0,i:0,dur:99,steps:[],tok:false,stone:true,tick(e,a){const h=HERO();if(!a.woke&&(a.t>5||e.hp<e.maxHp*.97||h&&NB.dist(e,h)<4.6))wake(e,a)}}};
Object.assign(TYPES,{
 roosterguard:{name:"Rooster Guard",region:3,role:"rusher",hp:40,r:.45,h:2.05,speed:4.3,mass:1.1,gap:[1,1.8],ring:3.7,poise:.4,blurb:"Crows at midnight. Nobody at court has dared to tell him the time.",
  flush:(e,t)=>leapTo(e,t,{r:1.7,dur:1.05,wind:.4,dmg:10,an:"wind3",fly:"strike3",knock:5}),pin:(e,t)=>net(e,t,{r:1.7,dmg:5,school:"steel",hold:1,visual:"chain"}),atk:[
   {id:"thrust",w:3,max:2.9,go(e,t){e.face=NB.ang(e,aimAt(t,e));const w=.78;act(e,w+.6,[[0,()=>{P(e,"wind",w);tele(e,{shape:"line",len:4.5,w:1.05,dur:w,dmg:10,knock:5,onEnd:q=>{lane(q,"steel",4,{n:4,up:1.5});sfx("foeSwing",e,{pitch:1.15})}})}],[w-.03,()=>P(e,"strike",.34)]])}},
   /* the blade is at the end of the pole: step in, or step away */
   {id:"whirl",w:2.4,min:.2,max:3.4,cd:6,go(e){const w=1.05;act(e,w+.75,[[0,()=>{P(e,"wind2",w);teach("halberd","The blade is at the end of the pole. Step in close.");tele(e,{shape:"ring",inner:1.75,r:3.9,dur:w,dmg:12,knock:7,onEnd:q=>{NB.fx.slash(q.x,q.z,e.face,{school:"steel",len:3.9,arc:6,y:1,dir:1,heavy:true});sfx("foeSwing",e,{pitch:.8})}})}],[w-.05,()=>P(e,"strike2",.42)]])}},
   {id:"hop",w:2.4,min:2.8,max:6,cd:4.5,go:(e,t,d)=>rush(e,t,{wind:.8,time:.34,len:Math.min(6,d+1.9),w:1.25,dmg:10,anim:"wind3",strike:"strike3",cry:"growl"})},
   {id:"crow",cast:true,tok:false,w:6,cd:15,first:4,min:2.4,when:e=>count("roosterguard")>1&&count()<9&&!NB.ents.some(o=>o!==e&&o.alive&&o.type==="roosterguard"&&o.cast),go(e){teach("crow","He is about to crow. A heavy blow stops him.");cast(e,"Crow at Midnight",2.1,"gale",()=>{sfx("bossRoar",e,{vol:.35,pitch:2.1});NB.fx.ring(e.x,e.z,8,{school:"gale",dur:.6});for(const o of NB.ents)if(o.alive&&o.foe&&!o.boss&&NB.dist(o,e)<12){C.status(o,"swift",{dur:5,src:e});C.status(o,"might",{dur:5,src:e});o.cd=Math.min(o.cd,.3)}callout(e,"Everybody up!","#ffb08a")})}}]},
 umbrella:{name:"Umbrella Archer",region:3,role:"ranged",hp:31,r:.42,h:2,speed:3.9,mass:.7,gap:[1.3,2.2],keep:[5.5,8.5],poise:.35,blurb:"It rained once, three years ago. He has been holding it open ever since.",
  flush:(e,t)=>rain(e,t,{n:3,gap:.36,r:1.35,dmg:9,school:"gale",visual:"arrow",sfx:"foeShoot",an:"wind3",high:6}),atk:[
   {id:"arrow",w:3,min:2.5,max:10.5,los:true,go:(e,t)=>spear(e,t,{wind:.95,len:12,dmg:11,school:"gale",visual:"arrow"})},
   {id:"spin",fl:1,w:2.4,min:0,max:7,cd:6,when:e=>e.umb>0,go(e){const a0=rand(TAU);act(e,1.75,[[0,()=>{P(e,"wind2",.85);sfx("foeCast",e,{vol:.5});tele(e,{r:1.9,dur:.85,dmg:8,school:"rime",knock:8,onEnd:q=>boom(q,{sfx:"splash"})})}],[.85,()=>{P(e,"spin",{dur:.6});orbs(e,10,3,a0,{speed:4.8,dmg:8,school:"rime",r:.27,range:9,y:1})}]])}},
   {id:"glide",esc:1,w:7,max:2.4,cd:6.5,when:e=>e.umb>0,go(e,t){let b=0,bl=-1;const a0=NB.ang(aimAt(t,e),e);for(const k of[0,.5,-.5,1,-1,1.6,-1.6]){let l=0;while(l<6.6&&!wall(e.x+sin(a0+k)*(l+.5),e.z+cos(a0+k)*(l+.5),.5))l+=.5;l-=abs(k)*.7;if(l>bl){bl=l;b=a0+k}}
     act(e,1.55,[[0,()=>{P(e,"wind2",.4);sfx("gust",e,{vol:.7})}],[.38,()=>{P(e,"glide",{dur:.95});NB.fx.ring(e.x,e.z,2,{school:"gale",dur:.4});NB.fx.burst(e.x,.4,e.z,{school:"gale",n:10,speed:3.4,size:.3,up:2})}]],{tick(e,a,dt){if(a.t>.42&&a.t<1.3)glide(e,b,7.4,dt)}})}}]},
 gatelion:{name:"Stone Gate Lion",region:3,role:"heavy",hp:100,r:.95,h:2.45,speed:2.5,mass:5,gap:[1.5,2.4],ring:4,turn:3.2,poise:1.3,accel:5,blurb:"Guarded the gate for three hundred years. Let the wrong king in once, and will not discuss it.",
  flush:(e,t)=>leapTo(e,t,{r:2.4,dur:1.25,wind:.6,dmg:13,an:"wind2",fly:"leap",land:"strike",shake:.3}),atk:[
   {id:"paw",w:3,max:2.7,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,1.75,[[0,()=>{P(e,"wind",1);smash(e,1.75,{r:2.35,dur:1,dmg:20,knock:12,shake:.4})}],[.96,()=>P(e,"strike",.5)]])}},
   {id:"pounce",w:2.6,min:3,max:9,cd:6,go:(e,t)=>leapTo(e,t,{r:2.6,dur:1.3,wind:.65,dmg:16,knock:11,an:"wind2",fly:"leap",land:"strike",rec:.85,shake:.4})},
   {id:"ball",w:2.4,min:3.2,max:11,cd:8,los:true,when:e=>!(e.ballT>0),go(e,t){act(e,1.7,[[0,()=>{P(e,"wind3",.95);sfx("stamp",e,{vol:.5});tele(e,{shape:"line",ang:e.face,len:11,w:1.15,dur:.95,dmg:0,aim:true,follow:e,track:true,school:"steel"})}],[.95,()=>{P(e,"strike3",.45);sfx("heave",e);e.ballT=3.4;shot(e,e.face,{speed:7.6,r:.55,y:.6,range:15,dmg:14,school:"steel",visual:"rock",knock:9})}]],{tick(e,a,dt){if(a.t<.8)face(e,aimAt(t,e),2.6,dt)}})}},
   {id:"doze",w:1.6,cd:15,first:9,max:9,go(e){e.stone=true;e.awake=true;teach("doze","Grey means stone. Let him wake up first.");sfx("ward",e,{vol:.6,pitch:.7});P(e,"stone",{loop:true});e.act={t:0,i:0,dur:99,steps:[],tok:false,stone:true,tick(e,a){if(!a.woke&&a.t>1.7)wake(e,a)}}}}]},
 raincaller:{name:"Rain-Calling Taoist",region:3,role:"caster",hp:46,r:.5,h:2.55,speed:2.8,mass:1,gap:[1.4,2.3],keep:[6.5,9.5],poise:.4,blurb:"Made it rain once. Has dined on it for three years.",
  flush:(e,t)=>walking(e,t),pin:(e,t)=>net(e,t,{r:1.8,dmg:5,school:"rime",hold:1.1,visual:"orb"}),atk:[
   {id:"cloud",fl:1,cast:true,tok:false,w:5,cd:13,first:2,when:()=>!NB.ents.some(o=>o.type==="raincloud"),go(e){cast(e,"Rain to Order",2.3,"gale",()=>cloudOver(e))}},
   {id:"thunder",fl:1,w:3,cd:4.5,min:2,max:13,go:(e,t)=>walking(e,t)},
   {id:"pearl",w:3,min:1.6,max:11,los:true,go(e,t){const f=()=>{P(e,"strike",.25);sfx("foeShoot",e,{vol:.7});shot(e,NB.ang(e,aimAt(t,e)),{speed:7.2,dmg:9,school:"rime",visual:"orb",r:.36,range:13})};act(e,1.75,[[0,()=>{P(e,"wind",.65);sfx("foeCast",e,{vol:.6});sight(e,.65)}],[.65,f],[1.2,f]],{tick(e,a,dt){face(e,aimAt(t,e),5,dt)}})}},
   {id:"fan",w:4,max:4.6,cd:7,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,1.7,[[0,()=>{P(e,"wind",1);sfx("foeCast",e,{vol:.5});tele(e,{shape:"cone",len:6.6,arc:1.05,dur:1,dmg:8,school:"gale",knock:26,onEnd:q=>{sfx("gust",e);for(let i=1;i<5;i++)NB.fx.burst(q.x+sin(q.ang)*i*1.3,.9,q.z+cos(q.ang)*i*1.3,{school:"gale",n:9,speed:4+i,size:.3,up:1.4})}})}],[.96,()=>P(e,"strike",.45)]])}},
   {id:"puff",esc:1,w:6,max:2.1,cd:7,go:e=>shoo(e,{dmg:8,school:"gale",sfx:"gust",r:2.4,v:9})}]}
});
/* thunder walks from him to you, one step after the other */
function walking(e,t){const h=aimAt(t,e),a=NB.ang(e,h),n=6,st=Math.max(1.9,(NB.dist(e,h)+2.6)/n),s=[[0,()=>{P(e,"wind",1);sfx("foeCast",e,{vol:.7})}],[1,()=>P(e,"strike",.4)]];for(let i=0;i<n;i++)s.push([.1+i*.2,()=>{const x=e.x+sin(a)*st*(i+1),z=e.z+cos(a)*st*(i+1);if(!C.blocked(x,z,.4))bolt(e,x,z,{r:1.4,dur:.95,dmg:10,quiet:i%2})}]);act(e,2,s.sort((p,q)=>p[0]-q[0]),{tick(e){e.face=a}})}
/* a cloud of your own. It is slower than you are, and it leaves with the one who sent it */
function cloudOver(e){const h=HERO();if(!h||!h.alive)return;const o=prop("raincloud",h.x,h.z-4,{h:3.4,speed:3.1}),end=()=>{if(o.off)return;o.off=1;NB.fx.burst(o.x,3.2,o.z,{school:"rime",n:16,speed:3,size:.3,up:.5});scrap(o)};let n=1.1,t=0;sfx("rain",o,{vol:.6});teach("cloud","Your own rain cloud. Walk out from under it.");
  o.model.appear(.4);o.ai=(q,dt)=>{t+=dt;const p=HERO();if(!e.alive||!p||!p.alive||t>6.4){end();return}if(!C.flag(p,"veil")){const d=hyp(p.x-o.x,p.z-o.z);C.halt(o);if(d>.3){const v=Math.min(1,d);o.x+=(p.x-o.x)/d*3.1*v*dt;o.z+=(p.z-o.z)/d*3.1*v*dt}}n-=dt;if(n<=0){n=1.25;o.model.play("wind",{dur:.8});bolt(e,o.x,o.z,{r:1.55,dur:.85,dmg:10})}}}
/* ================= the king ================= */
/* first body: three years of good manners, stretched over a lion */
const lionFace=(k,c,cD,m)=>[[sph(.55*k,12,9),c,{s:[1.05,.96,.95],grad:.3}],[sph(.34*k,10,8),R.belly,{p:[0,-.16*k,.4*k],s:[1.25,.8,.85]}],[sph(.13*k,8,6),R.ink,{p:[0,-.02*k,.66*k],s:[1.45,.85,.8]}],
  ...[-1,1].flatMap(q=>[[sph(.125*k,9,7),R.eye,{p:[q*.26*k,.15*k,.42*k],glow:.9}],[sph(.06*k,6,5),R.ink,{p:[q*.25*k,.14*k,.53*k],s:[.7,1.3,.8]}],[box(.32*k,.1*k,.14*k),cD,{p:[q*.27*k,.29*k,.42*k],r:[.1,0,q*.34]}],[pz(pet(.34*k,.28*k,.12*k),q*-1.0),c,{p:[q*.4*k,.3*k,-.02]}],...[0,1].map(i=>[strip([[q*.2*k,(-.18-.07*i)*k,.6*k],[q*.62*k,(-.2-.12*i)*k,.6*k],[q*.9*k,(-.42-.12*i)*k,.4*k]],.05*k,.012,[0,1,0],8),R.paper])])];
const maneRing=(n,r,l,w,z,c1,c2,tilt,skip=0)=>around(n,(a,i)=>abs(NB.wrap(a-PI))<skip?[box(.01,.01,.01),c1]:[px(pz(pet(l*(1+.16*(i%2)),w,w*.55),0),tilt),i%2?c1:c2,{p:[sin(a)*r,cos(a)*r,z],r:[0,0,-a],grad:.35}]);
MD.greenlion={h:3.95,step:1.3,boss:true,die:"boss",rim:"#ffd9a0",chip:"petal",bones:()=>({
  tail:{at:[0,.5,-.9],parts:[...path([[0,.1,.2],[.1,-.1,-.3],[-.1,.1,-.75],[.12,.55,-.95]],.13,.09,R.hide),...around(6,(a,i)=>[px(pet(.52,.22,.14),.5),i%2?R.mane:R.maneL,{p:[.12+sin(a)*.06,.5,-.95+cos(a)*.06],r:[0,a,0]}])]},
  body:{at:[0,0,0],parts:[[lat([[1.02,.02],[1.12,.08],[.92,.7],[.72,1.35],[.74,1.75],[.82,2.15],[.62,2.5],[.24,2.68]],16),R.robe,{grad:.45}],[lat([[1.13,.05],[1.16,.1],[1.07,.42],[1.03,.42]],16),R.ink],[tor(1.05,.045,5,24),R.brass,{p:[0,.44,0],r:[PI/2,0,0]}],[tor(1.12,.05,5,24),R.brass,{p:[0,.07,0],r:[PI/2,0,0]}],...around(13,a=>[tor(.1,.028,4,9),R.brass,{p:[sin(a)*1.09,.25,cos(a)*1.09],r:[-.2,a,0]}]),
    [px(box(.52,1.5,.06),-.2),R.brass,{p:[0,.86,.83]}],[px(box(.4,1.42,.06),-.2),R.robeD,{p:[0,.86,.86]}],...[.42,.8,1.18].map(y=>[tor(.12,.035,5,12),R.jade,{p:[0,y,1.09-.2*y],r:[-.2,0,0]}]),[tor(.77,.11,6,18),R.ink,{p:[0,1.55,0],r:[PI/2,0,0]}],...around(9,a=>[box(.2,.17,.07),R.jade,{p:[sin(a)*.86,1.55,cos(a)*.86],r:[0,a,0],glow:.2}]),
    [lat([[.98,2.0],[1.02,2.06],[.7,2.5],[.3,2.72]],16),R.ink,{grad:.2}],[tor(.99,.05,5,22),R.brass,{p:[0,2.04,0],r:[PI/2,0,0]}],...around(10,(a,i)=>[tor(.1,.03,4,9),R.brass,{p:[sin(a)*.83,2.32,cos(a)*.83],r:[-.75,a,0]}]),...around(12,(a,i)=>[px(pet(.5,.26,.12),PI-.9),i%2?R.mane:R.maneL,{p:[sin(a)*.3,2.72,cos(a)*.3],r:[0,a,0]}])]},
  train:{in:"body",at:[0,.5,-.85],parts:[...[-2,-1,0,1,2].map(i=>[px(box(.4,1.5,.07),-1.02),i%2?R.robe:R.robeD,{p:[i*.38,-.12,-.5],r:[0,i*-.12,0],grad:.3}]),...[-2,-1,0,1,2].map(i=>[px(box(.4,.1,.09),-1.02),R.brass,{p:[i*.42,-.5,-1.12],r:[0,i*-.12,0]}])]},
  head:{in:"body",at:[0,3.05,.18],parts:[...lionFace(1,R.hide,R.hideD),...maneRing(14,.42,.44,.26,-.12,R.mane,R.hideD,.25,.4),[cyl(.4,.44,.3,12),R.ink,{p:[0,.52,-.04]}],[tor(.43,.045,5,16),R.brass,{p:[0,.42,-.04],r:[PI/2,0,0]}],[box(.86,.09,1.36),R.ink,{p:[0,.74,.02],r:[.1,0,0]}],[box(.92,.045,1.42),R.brass,{p:[0,.7,.02],r:[.1,0,0]}],seg([-.62,.54,-.04],[.62,.54,-.04],.035,.035,R.jade)]},
  bF:{in:"head",at:[0,.64,.7],parts:[-.34,-.2,-.07,.07,.2,.34].flatMap(x=>[seg([x,0,0],[x,-.34,0],.01,.01,R.brass),...[0,1,2].map(i=>[sph(.045,6,5),i%2?R.red:R.jade,{p:[x,-.1-.1*i,0],glow:.3}])])},
  bB:{in:"head",at:[0,.74,-.64],parts:[-.34,-.17,0,.17,.34].flatMap(x=>[seg([x,0,0],[x,-.4,0],.01,.01,R.brass),...[0,1,2].map(i=>[sph(.045,6,5),i%2?R.red:R.jade,{p:[x,-.12-.11*i,0]}])])},
  jaw:{in:"head",at:[0,-.3,.3],parts:[[box(.46,.12,.36),R.hideD,{p:[0,-.04,.14]}],[box(.34,.05,.28),R.red,{p:[0,.03,.14]}],...[-.15,.15].map(x=>[con(.045,.17,4),R.paper,{p:[x,.09,.27]}]),[pet(.4,.22,.14),R.mane,{p:[0,-.06,.14],r:[PI-.25,0,0]}]]},
  armL:{in:"body",at:[-.8,2.12,.06],parts:kingArm(-1)},armR:{in:"body",at:[.8,2.12,.06],parts:kingArm(1)},
  gui:{in:"armR",at:[.02,-1.02,.24],parts:[seg([0,-.3,0],[0,.2,0],.07,.08,R.red,{},8),[tor(.1,.035,5,10),R.brass,{p:[0,.2,0],r:[PI/2,0,0]}],[box(.3,1.75,.09),R.jade,{p:[0,1.08,0],glow:.35,grad:.15}],[px(pz(con(.21,.42,4),0),0),R.jade,{p:[0,2.12,0],s:[1,1,.32],r:[0,PI/4*0,0],glow:.35}],...[.5,.95,1.4].map(y=>[tor(.09,.025,4,10),R.teal,{p:[0,y,.05]}]),...around(5,a=>seg([0,-.3,0],[sin(a)*.12,-.72,cos(a)*.12],.035,.012,R.red))]}}),
 sock:{weapon:["gui",[0,1.7,0]],head:["head",[0,.1,.5]],mouth:["head",[0,-.3,.6]]},
 pose(B,s){const br=sin(s.t*1.3);B.rig.py+=abs(sin(s.w))*.05*s.mv;B.body.rx=.02+.07*s.mv;B.body.rz=sin(s.w)*.045*s.mv;B.head.rx=.04+br*.03;B.head.ry=sin(s.t*.7)*.12;B.jaw.rx=.04;B.bF.rx=sin(s.t*2.1)*.12-.2*s.mv;B.bB.rx=sin(s.t*2.1+.5)*.12-.2*s.mv;B.train.rx=sin(s.t*1.4)*.04;B.train.ry=sin(s.w)*.1*s.mv;B.tail.rz=sin(s.t*2.7)*.45;B.tail.ry=sin(s.t*1.9)*.35;
   /* hands folded, tablet upright: the picture of patience */
   B.armR.rx=-1.1;B.armR.rz=-.32;B.gui.rx=1.12;B.gui.rz=.3;B.armL.rx=-1.1+br*.02;B.armL.rz=.42;
   if(s.a==="bow"){B.body.rx=.62*Math.min(1,s.k*1.7);B.head.rx=.3;B.bF.rx=-.7;B.armR.rx=-1.5;B.armL.rx=-1.5;B.gui.rx=1.5;B.tail.rz=sin(s.t*9)*.6;B.rig.pz=-.1}
   if(s.a==="wind"){B.body.ry=-1;B.armR.rx=-1.6;B.armR.rz=1.15;B.gui.rx=.7;B.gui.rz=0;B.armL.rx=-1.4;B.armL.rz=0;B.head.ry=.85;B.tail.rz=.7}
   if(s.a==="strike"){s.q=28;B.body.ry=1.05;B.body.rx=.24;B.armR.rx=-1.5;B.armR.rz=-.35;B.gui.rx=2.95;B.gui.rz=0;B.armL.rx=-.6;B.armL.rz=-.6;B.train.ry=-.5;B.bF.rx=-.6}
   if(s.a==="wind2"){B.body.ry=1;B.armR.rx=-1.5;B.armR.rz=-1;B.gui.rx=2.3;B.gui.rz=0;B.armL.rx=-1.1;B.armL.rz=-.6;B.head.ry=-.8}
   if(s.a==="strike2"){s.q=28;B.body.ry=-1.05;B.body.rx=.24;B.armR.rx=-1.5;B.armR.rz=1.1;B.gui.rx=2.95;B.gui.rz=0;B.armL.rx=.2;B.train.ry=.5;B.bF.rx=-.6}
   if(s.a==="raise"){B.body.rx=-.2;B.armR.rx=-2.85;B.armR.rz=.05;B.gui.rx=2.75;B.gui.rz=0;B.armL.rx=-2.3;B.armL.rz=-.5;B.head.rx=-.28;B.jaw.rx=.3;B.rig.py+=.1}
   if(s.a==="slam"){s.q=34;B.body.rx=.42;B.armR.rx=-1.15;B.armR.rz=-.1;B.gui.rx=2.4;B.gui.rz=0;B.armL.rx=-.8;B.armL.rz=-.4;B.head.rx=.1;B.bF.rx=-.8;B.train.rx=.3}
   if(s.a==="cast"){B.body.rx=-.16;B.head.rx=-.25;B.jaw.rx=.45+sin(s.t*15)*.12;B.armL.rx=-1.6;B.armL.rz=-1.1;B.armR.rx=-1.9;B.armR.rz=.85;B.gui.rx=1.6;B.gui.rz=-.3;B.tail.rz=sin(s.t*7)*.6;B.rig.py+=.08}
   if(s.a==="stagger"){B.body.rx=.4;B.body.rz=sin(s.t*2.8)*.14;B.head.rx=.4;B.head.rz=sin(s.t*2.8)*.2;B.rig.py-=.22;B.armL.rx=-.5;B.armL.rz=-.3;B.armR.rx=-.5;B.armR.rz=.3;B.gui.rx=.8;B.jaw.rx=.35;B.tail.rz=0}}};
function kingArm(q){return[seg([0,.06,0],[q*.06,-.86,.16],.24,.52,R.robe,{},10),[tor(.5,.075,5,16),R.ink,{p:[q*.06,-.87,.16],r:[PI/2+.16,0,0]}],[tor(.45,.03,5,16),R.brass,{p:[q*.06,-.8,.15],r:[PI/2+.16,0,0]}],[sph(.21,8,6),R.hide,{p:[q*.03,-1.0,.22]}],...[-.1,0,.1].map(x=>[con(.045,.16,4),R.paper,{p:[q*.03+x,-1.12,.32],r:[PI-.7,0,0]}])]}

/* second body: what was under the robe. A blue-green lion who has worn silk for three years and missed running every day of it */
const lpaw=f=>[seg([0,.16,0],[0,-.42,f?.08:-.12],f?.32:.4,.21,R.hide),seg([0,-.38,f?.08:-.12],[0,-.9,.02],.21,.17,R.hideD),...around(7,a=>[px(con(.09,.28,4),PI-.4),R.maneL,{p:[sin(a)*.15,-.78,cos(a)*.15],r:[0,a,0]}]),[sph(.27,9,6),R.belly,{p:[0,-1.0,.14],s:[1,.62,1.25]}],...[-.15,0,.15].map(x=>[con(.045,.2,4),R.paper,{p:[x,-1.03,.46],r:[PI/2+.3,0,0]}])];
MD.gllion={h:3.2,scale:1.22,step:1.15,boss:true,die:"boss",rim:"#c8ffe9",chip:"fur",bones:()=>({
  fl:{at:[-.46,1.14,.72],parts:lpaw(1)},fr:{at:[.46,1.14,.72],parts:lpaw(1)},bl:{at:[-.46,1.14,-.82],parts:lpaw(0)},br:{at:[.46,1.14,-.82],parts:lpaw(0)},
  body:{at:[0,1.28,0],parts:[[sph(.8,13,9),R.hide,{p:[0,.06,.42],s:[.95,1,1.05],grad:.4}],[sph(.72,12,8),R.hide,{p:[0,.0,-.32],s:[.88,.88,1.3],grad:.4}],[sph(.7,11,8),R.hide,{p:[0,.06,-.86],s:[.98,.95,.85],grad:.4}],[sph(.6,10,7),R.belly,{p:[0,-.26,.5],s:[.8,.85,1.05]}],
    ...[0,1,2,3,4].map(i=>[px(pet(.42-.03*i,.3,.16),-1.0),i%2?R.maneL:R.mane,{p:[0,.72-.03*i*i*.4,.18-.32*i]}]),...[-1,1].flatMap(q=>[[tor(.24,.055,5,12,PI*1.6),R.maneL,{p:[q*.68,.12,-.86],r:[0,q*PI/2,.6]}],[tor(.13,.05,5,10,PI*1.5),R.maneL,{p:[q*.7,.12,-.86],r:[0,q*PI/2,2.2]}]]),
    /* what is left of the robe */
    [strip([[-.72,-.1,.1],[-.8,.4,-.1],[-.3,.86,-.2],[.3,.84,-.26],[.82,.36,-.3],[.76,-.2,-.2]],.5,.42,[0,.1,1],18,.03),R.robe,{grad:.3}],[strip([[-.75,.0,-.05],[-.83,.4,-.24],[-.3,.89,-.36],[.3,.87,-.42],[.85,.36,-.46],[.8,-.15,-.4]],.09,.09,[0,.1,1],18,.045),R.brass],...[[-.74,-.16,.2,-.3],[.78,-.24,-.1,.3],[-.8,-.1,-.1,-.12]].map(([x,y,z,r])=>[pet(.46,.24,.03),R.robeD,{p:[x,y,z],r:[PI,0,r]}])]},
  mane:{in:"body",at:[0,.34,.98],parts:[...maneRing(17,.5,.78,.38,-.3,R.mane,R.hideD,-.35),...maneRing(15,.42,.66,.32,-.04,R.maneL,R.mane,-.12),[sph(.62,10,8),R.mane,{p:[0,-.02,-.3]}]]},
  head:{in:"body",at:[0,.44,1.24],parts:[...lionFace(1.02,R.hide,R.hideD),...[-.06,.06].map(x=>[con(.03,.07,4),R.paper,{p:[x,-.3,.72],r:[PI,0,0]}]),...[-.2,.2].map(x=>[con(.06,.26,4),R.paper,{p:[x,-.36,.62],r:[PI,0,0]}])]},
  jaw:{in:"head",at:[0,-.28,.24],parts:[[box(.52,.14,.5),R.hideD,{p:[0,-.07,.18]}],[box(.4,.06,.4),R.red,{p:[0,.02,.2]}],...[-.18,.18].map(x=>[con(.055,.22,4),R.paper,{p:[x,.09,.38]}]),[pet(.42,.3,.16),R.mane,{p:[0,-.08,.18],r:[PI-.3,0,0]}]]},
  crown:{in:"head",at:[.2,.62,-.06],parts:[[cyl(.28,.32,.24,11),R.ink],[box(.62,.07,1.0),R.ink,{p:[0,.17,.02],r:[.1,0,0]}],[box(.68,.035,1.06),R.brass,{p:[0,.14,.02],r:[.1,0,0]}],...[-.2,0,.2].flatMap(x=>[seg([x,.1,.5],[x,-.16,.52],.01,.01,R.brass),[sph(.045,6,5),R.jade,{p:[x,-.04,.52]}],[sph(.045,6,5),R.red,{p:[x,-.14,.52]}]])]},
  tail:{in:"body",at:[0,.34,-1.5],parts:[...path([[0,-.05,.2],[.06,.16,-.24],[-.05,.5,-.5],[.04,.92,-.5]],.12,.08,R.hide),...around(7,(a,i)=>[px(pet(.62,.26,.16),.45),i%2?R.maneL:R.mane,{p:[.04+sin(a)*.07,.88,-.5+cos(a)*.07],r:[0,a,0]}])]}}),
 sock:{weapon:["fr",[0,-.8,.3]],head:["head",[0,.1,.5]],mouth:["head",[0,-.25,.7]]},
 pose(B,s,e){const m=s.mv,w=sin(s.w),v=sin(s.w+.8),p3=e.phase>=3;B.crown.s=p3?.01:1;B.crown.rz=-.4;B.mane.s=(p3?1.16:1)+sin(s.t*2.2)*.02;B.mane.rx=.04;B.fl.rx=-w*.8*m;B.br.rx=-v*.75*m;B.fr.rx=w*.8*m;B.bl.rx=v*.75*m;B.body.py=abs(w)*.12*m+sin(s.t*1.6)*.03;B.body.rx=-cos(s.w*2)*.05*m;B.body.rz=w*.05*m;B.head.rx=.02+sin(s.t*1.3)*.05;B.head.ry=sin(s.t*.7)*.16;B.jaw.rx=.1+Math.max(0,sin(s.t*2.2))*.1;B.tail.rz=sin(s.t*2.8)*.4;B.tail.rx=-.2*m;
   if(s.a==="wind"||s.a==="gore"){const d=s.a==="wind"?1:-1;B.body.rx=-.4;B.body.ry=-.35*d;B.body.py=.24;const p=d>0?B.fr:B.fl,o=d>0?B.fl:B.fr;p.rx=-1.9;p.rz=.45*d;p.py=.7;p.pz=.1;o.rx=.1;B.head.rx=.05;B.head.ry=.4*d;B.jaw.rx=.5}
   if(s.a==="strike"||s.a==="goreS"){s.q=34;const d=s.a==="strike"?1:-1;B.body.rx=.14;B.body.ry=.55*d;B.body.py=-.1;const p=d>0?B.fr:B.fl;p.rx=-.7;p.rz=-.7*d;p.pz=.45;B.head.rx=.1;B.jaw.rx=.25;B.rig.pz=.3*swing(s.k)}
   if(s.a==="lean"){B.body.py=-.36;B.body.rx=.16;B.rig.pz=-.4;B.fl.rx=B.fr.rx=-.75;B.bl.rx=B.br.rx=-.5;B.fl.py=B.fr.py=.02;B.head.rx=-.3;B.jaw.rx=.3;B.tail.rz=sin(s.t*22)*.5;B.tail.rx=-.4}
   if(s.a==="leap"){s.q=22;B.rig.py+=sin(Math.min(1,s.k)*PI)*2.8;B.body.rx=-.45+s.k*.95;B.fl.rx=B.fr.rx=-1.5;B.bl.rx=B.br.rx=1.1;B.head.rx=-.1;B.jaw.rx=.75;B.tail.rx=-.8}
   if(s.a==="slam"){s.q=36;B.body.rx=.2;B.body.py=-.3;B.fl.rx=B.fr.rx=-.5;B.fl.rz=-.25;B.fr.rz=.25;B.head.rx=.1;B.jaw.rx=.4}
   if(s.a==="rush"){s.q=28;const g=s.t*19;B.body.rx=sin(g)*.16;B.body.py=abs(sin(g))*.26;B.fl.rx=-sin(g)*1.3;B.fr.rx=-sin(g+.4)*1.3;B.bl.rx=sin(g+.3)*1.25;B.br.rx=sin(g+.8)*1.25;B.head.rx=.05;B.jaw.rx=.5;B.tail.rx=-.9}
   if(s.a==="raise"||s.a==="breath"){B.body.rx=-.3;B.body.py=.12;B.fl.rx=B.fr.rx=.22;B.head.rx=-.55;B.jaw.rx=.2+.4*s.k;B.mane.s=1.1+.2*s.k;B.tail.rx=-.5}
   if(s.a==="blow"||s.a==="cast"){s.q=20;const j=sin(s.t*40)*.03;B.body.rx=.02;B.head.rx=(s.a==="cast"?-.5:-.05)+j;B.jaw.rx=.95+j;B.mane.s=1.34+j;B.fl.rz=-.2;B.fr.rz=.2;B.rig.pz=-.1}
   if(s.a==="stagger"){B.body.py=-.66;B.body.rz=sin(s.t*2.4)*.1;B.fl.rx=B.fr.rx=-1.25;B.bl.rx=B.br.rx=.9;B.fl.py=B.fr.py=B.bl.py=B.br.py=-.3;B.head.rx=.5;B.head.rz=sin(s.t*3)*.18;B.jaw.rx=.4;B.mane.s=.92;B.tail.rz=0}}};
/* a round court mat, and the mouth of the old well */
MD.courtmat={h:.1,step:1,die:"fade",rim:"#fff0c0",chip:"petal",bones:()=>({m:{at:[0,.05,0],parts:[[cyl(1.95,1.95,.05,34),R.brass,{grad:0}],[cyl(1.8,1.8,.07,34),"#2f8f7d",{grad:0}],[tor(1.32,.05,4,34),R.paper,{p:[0,.04,0],r:[PI/2,0,0]}],[cyl(.86,.86,.09,26),R.brass,{grad:0}],[cyl(.76,.76,.1,26),"#2f8f7d",{grad:0}],...around(8,a=>[pet(.4,.2,.03),R.paper,{p:[sin(a)*1.12-sin(a)*.2,.06,cos(a)*1.12-cos(a)*.2],r:[PI/2,0,-a],grad:0}]),...around(20,a=>seg([sin(a)*1.93,0,cos(a)*1.93],[sin(a)*2.16,-.02,cos(a)*2.16],.03,.02,R.paper))]}}),pose(B,s){B.m.py=s.a==="open"?-.12:0;B.m.ry=0}};
MD.oldwell={h:.6,step:1,die:"fade",rim:"#bfe8ff",chip:"clay",bones:()=>({m:{at:[0,.02,0],parts:[[cyl(1.5,1.5,.05,26),"#070c16",{grad:0}],...around(11,(a,i)=>[box(.82,.34+.1*(i%3),.4),i%2?R.stone:R.stoneD,{p:[sin(a)*1.6,.14,cos(a)*1.6],r:[0,a,(i%3-1)*.07],grad:.4}]),...around(5,(a,i)=>[sph(.16,6,5),R.moss,{p:[sin(a+.4)*1.62,.34,cos(a+.4)*1.62],s:[1.3,.5,1]}])]},w:{at:[0,.1,0],parts:[[tor(1.1,.05,4,24,PI*1.4),"#6fb7d4",{r:[PI/2,0,0],glow:.6}],[tor(.72,.05,4,20,PI*1.4),"#a9e4f4",{r:[PI/2,0,2],glow:.8}],[tor(.36,.05,4,16,PI*1.4),"#dff8ff",{r:[PI/2,0,4],glow:1}]]}}),pose(B,s){B.w.ry=-s.t*5;B.w.ryRaw=1;B.w.s=1-.12*(.5+.5*sin(s.t*5));B.m.py=s.a==="open"?-.5:0;B.w.py=s.a==="open"?-.5:0}};
/* smoke with a grin: only seen for a moment before the shape is put on */
MD.falseyou={h:1.9,step:2.4,die:"fade",rim:"#c8ffe9",chip:"petal",bones:()=>({head:{at:[0,1.1,0],parts:[[sph(.5,10,8),R.cloud],[sph(.36,8,6),R.cloudD,{p:[.3,-.3,0]}],[sph(.36,8,6),R.cloudD,{p:[-.3,-.35,.1]}],...[-1,1].map(q=>[sph(.07,6,5),R.hideL,{p:[q*.16,.08,.44],glow:2}])]}}),pose(B,s){B.head.ry=s.t*3;B.head.s=1+sin(s.t*8)*.05}};

/* ---- borrowed shapes: several of you, and one of them has a tail ---- */
const smoke=(x,z,n=16)=>{NB.fx.burst(x,1,z,{school:"hollow",n,speed:3.4,size:.34,up:1.4});NB.fx.ring(x,z,1.6,{school:"hollow",dur:.35});chips("petal",x,1,z,0,PI,6,3,3,1,CC.falseyou)};
const tailParts=()=>[...path([[0,0,0],[.05,-.1,-.36],[-.06,.16,-.78],[.08,.62,-.92]],.1,.07,R.hide),...around(6,(a,i)=>[px(pet(.52,.2,.12),.5),i%2?R.maneL:R.mane,{p:[.08+sin(a)*.05,.56,-.92+cos(a)*.05],r:[0,a,0]}])];
/* the body the hero wears at this moment, else his first one, else smoke with a grin. Every hero model remembers what it was made of */
for(const k of["hero","foe"]){const f=NB.models[k];NB.models[k]=(...a)=>{const m=f(...a);if(m&&typeof m==="object")m.madeOf=[k,a[0]];return m}}
const wornBody=()=>{const h=HERO(),w=h.model&&h.model.madeOf;for(const q of[w,["hero",h.cls],["foe","falseyou"]]){if(!q)continue;try{const m=NB.models[q[0]](q[1]);if(m&&m.root&&m.play&&m.update)return m}catch(x){}}return NB.models.foe("falseyou")};
const heroBody=tail=>{const m=wornBody(),old=m.dispose?m.dispose.bind(m):()=>{};let tl=null;if(tail){tl=NB.part(tailParts(),NB.paint({rough:.8}));NB.outline(tl,.024);tl.position.set(0,.8,-.2);m.root.add(tl)}
  return Object.assign(m,{chip:"petal",weight:1,cc:CC.falseyou,wag:tl,appear(){},hit(){},setElite(){},dispose(){if(tl){m.root.remove(tl);NB.disposeTree(tl)}old()}})};
const falseHero=(x,z,o={})=>{const q=C.free(x,z,.6),f=NB.foes.spawn("falseyou",q.x,q.z,{add:true,hp:o.hp,name:"False "+(HERO().name||"Pilgrim")});C.swapModel(f,heroBody(o.tail));f.cls=HERO().cls;f.vars={};f.born=.3;smoke(q.x,q.z);return f};
const SAY=["I am me!","No, I am!","Look at my honest face.","He has the tail!","I would know me anywhere."];
/* the king steps out of the picture and into one of the copies. Strike the one with the tail and he falls out of it */
const unmask=(e,caught)=>{const S=e.shape;if(!S)return;e.shape=null;const r=S.real;if(r&&!r.gone){e.x=r.x;e.z=r.z}for(const f of S.l)if(!f.gone){if(f.alive)smoke(f.x,f.z,8);C.after(0,()=>{if(!f.gone)C.remove(f)})}
  e.untargetable=false;e.ghost=false;e.inv=0;C.collide(e);e.model.root.visible=true;e.model.appear(.3);smoke(e.x,e.z,30);sfx("bossRoar",e,{vol:.6,pitch:1.2});if(S.lock&&e.alive)C.setLock(e);if(caught&&e.alive){callout(e,"Caught by the tail","#ffd35c",1.2);NB.render.shake(.6);stagger(e,3.8)}};
const copyAI=(f,dt)=>{const e=f.king,S=e&&e.shape,h=HERO();if(!S||!h){C.halt(f);return}if(f.model.wag){f.model.wag.rotation.z=sin(NB.time*9)*.5;f.model.wag.rotation.y=sin(NB.time*6)*.3}
  if(f.act){K.runAct(f,dt);return}f.a0+=S.dir*dt*.55;const p=inRoom(h.x+sin(f.a0)*4.6,h.z+cos(f.a0)*4.6,.8),d=hyp(p.x-f.x,p.z-f.z);if(d>.35)C.moveTo(f,p.x,p.z,Math.min(1,d));else C.halt(f);f.face=NB.turn(f.face,NB.ang(f,h),9*dt)};
const lunge=(f,t)=>rush(f,t,{wind:.8,time:.26,len:5.6,w:1.05,dmg:9,school:"hollow",anim:"thrust",strike:"thrust",rec:.4});
const shapes=(e,t)=>{const n=e.phase>2?4:3,D=8.4;sfx("clone",e);callout(e,"Now, which one is you?","#c8ffe9",1.1);act(e,D,[[0,()=>P(e,"raise",.7)],[.7,()=>{const h=HERO();if(!h||!h.alive){e.act=null;return}smoke(e.x,e.z,30);const S=e.shape={l:[],real:null,dir:chance(.5)?1:-1,next:1.5,lock:NB.lock===e};const a0=rand(TAU),k=Math.floor(rand(n));e.untargetable=true;e.ghost=true;e.model.root.visible=false;e.inv=D;
    for(let i=0;i<n;i++){const a=a0+i/n*TAU,f=falseHero(h.x+sin(a)*4.6,h.z+cos(a)*4.6,{tail:i===k});f.king=e;f.a0=a;f.ai=copyAI;f.poiseless=true;S.l.push(f);if(i===k){S.real=f;f.hp=f.maxHp=1e5;f.mass=9}}teach("tail","One of them has a tail. Strike that one.",4)}]],
   {shape:true,tick(e,a,dt){const S=e.shape;if(!S)return;e.x=S.real.x;e.z=S.real.z;e.inv=1;if(S.hit){unmask(e,true);return}if((S.next-=dt)<=0){S.next=e.phase>2?.95:1.25;const l=S.l.filter(f=>f.alive&&!f.act&&f!==S.last),f=pick(l),h=C.foeTarget(e);if(f&&h){S.last=f;lunge(f,h);if(chance(.6))callout(f,pick(SAY),"#dfe8ff",.95)}}
     if(a.t>D-.25){unmask(e,false);e.act=null;e.cd=0;e.next=e.phase>1?"pounce":null}}})};
NB.on("damage",ev=>{const t=ev.tgt;if(t.type!=="falseyou"||!t.king||!ev.src||ev.src.team!=="hero"||ev.kind==="dot")return;if(ev.src!==HERO()&&NB.time-(t.noseT||(t.noseT=NB.time))<4)return;const S=t.king.shape;   /* helpers sniff at him for 4 s before they are sure, the hero knows at once */
  if(S&&S.real===t&&NB.time>(t.metT||(t.metT=NB.time-.01)))S.hit=true});
NB.on("death",({ent})=>{if(ent.type==="falseyou"){smoke(ent.x,ent.z,14);if(ent.king&&ent.king.shape)callout(ent,"Not him","#dfe8ff",.95);ent.deadT=9}if(ent.type==="greenlion"){K.dark.want=0;if(ent.shape)unmask(ent,false)}});
/* the court kneels: everything is struck except the mat */
const kneel=(e,t)=>{const n=e.phase>2?3:e.phase,D=[0,2.3,1.9,1.55][e.phase],s=[];let px0=null;teach("mat","The court kneels. Get onto the mat.",3);
  for(let i=0;i<n;i++)s.push([.25+i*(D+.12),()=>{const h=aimAt(t,e),o=px0||h;let p=null;for(let k=0;k<30;k++){const a=rand(TAU),d=px0?rand(3.8,5.4):rand(2.8,4.4),q=inRoom(o.x+sin(a)*d,o.z+cos(a)*d,2.3);if(q.z-h.z<1.4&&hyp(q.x-o.x,q.z-o.z)>2.4&&!wall(q.x,q.z,1.3)&&hyp(q.x-e.x,q.z-e.z)>e.r+1.9&&K.seen(q.x,q.z,.8)&&sees(q,o)){p=q;break}}p=p||inRoom(o.x,o.z,1.5);px0=p;
     P(e,"raise",{dur:D,hold:true});sfx("ward",e);const m=prop("courtmat",p.x,p.z,{h:.1});m.model.appear(.2);
     tele(e,{shape:"ring",x:p.x,z:p.z,inner:2.15,r:26,dur:D,dmg:e.phase>2?17:19,school:"radiant",onEnd:()=>{NB.render.shake(.5);sfx("bossSlam",e);sfx("warDrum",e);NB.fx.ring(p.x,p.z,2.3,{school:"radiant",dur:.5});const c=HERO();if(c)for(let j=0;j<7;j++){const a=j/7*TAU;NB.fx.burst(p.x+sin(a)*4.6,.2,p.z+cos(a)*4.6,{school:"radiant",n:7,speed:3,size:.26,up:4})}P(e,"slam",.35)}});
     m.ai=(o,dt)=>{o.age=(o.age||0)+dt;if(!o.off&&(o.age>D+.3||!e.alive||!C.teles.some(q=>q.src===e&&q.shape==="ring"&&q.x===p.x)&&o.age<D-.05)){o.off=1;o.model.play("open",{dur:.3,hold:true});C.after(.28,()=>{if(!o.gone)C.remove(o)})}}}]);
  act(e,.5+n*(D+.12),s,{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})};
/* the old well opens under your feet and drinks for a while, then it spits */
const well=(e,x,z)=>tele(e,{x,z,r:2.2,dur:1.15,dmg:8,school:"rime",onEnd:()=>{if(!e.alive)return;sfx("water",e);sfx("splash",e);const o=prop("oldwell",x,z,{h:.6}),D=3.6;let t=0,k=.5,f=false;o.model.appear(.3);teach("well","The well pulls. Run, or dash away from it.");
  o.ai=(q,dt)=>{t+=dt;const h=HERO();if(!e.alive){if(!o.off){o.off=1;scrap(o)}return}if(t<D&&h&&h.alive&&!(h.dashT>0)){const d=hyp(h.x-x,h.z-z);if(d<5.6&&d>.4){const v=Math.min(d,(3.5-.32*d)*dt);h.x+=(x-h.x)/d*v;h.z+=(z-h.z)/d*v;C.collide(h)}if((k-=dt)<=0){k=.5;if(d<1.6+h.r)C.damage(e,h,4,{school:"rime",kind:"zone"})}}
    if(t>D-1&&!f){f=true;tele(e,{x,z,r:3.3,dur:1,dmg:17,school:"rime",knock:16,onEnd:z1=>{boom(z1,{shake:.6,sfx:"splash",crack:1});NB.fx.column&&NB.fx.column(x,z,{school:"rime",dur:.5,r:1.6})}})}if(t>D+.2&&!o.off){o.off=1;o.model.play("open",{dur:.4,hold:true});C.after(.4,()=>{if(!o.gone)C.remove(o)})}}}});
const claw=(e,t,o)=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),o.turn||1.2);P(e,o.an,o.dur);tele(e,{shape:"cone",len:5.4,arc:2,dur:o.dur,dmg:16,knock:9,dir:o.dir,onEnd:q=>{for(const k of[.8,1,1.18])NB.fx.slash(q.x,q.z,q.ang,{school:"glass",len:5.2*k,arc:1.9,y:.9,dir:q.dir,heavy:k===1});sfx("foeSwing",e,{pitch:.7})}})};
Object.assign(TYPES,{
 falseyou:{name:"False Pilgrim",region:3,role:"add",hp:44,r:.45,h:1.9,speed:5.2,mass:1,gap:[1.1,1.9],ring:3.2,poise:.5,school:"hollow",blurb:"Has your face, your weapon and your bad knee.",atk:[
   {id:"slash",w:3,max:2,go:(e,t)=>swing1(e,t,{wind:.65,len:3,arc:1.6,dmg:10,school:"hollow",anim:"attack1",strike:"attack1"})},
   {id:"lunge",w:3,min:2.2,max:7,cd:3,go:lunge}]},
 greenlion:{name:"The Green Lion",title:"Three Years on Somebody Else's Throne",region:3,role:"boss",boss:true,school:"gale",hp:1500,r:1.15,h:3.95,speed:2.9,mass:45,turn:2.8,accel:5,gap:[1.05,1.5],pref:[1.8,4],phases:["The robe was always a little tight","He is out of faces. This one is his own"],
  blurb:"Pushed a king down a well and put on his face. Ruled quite well for three years. That is the embarrassing part.",
  flush:(e,h)=>underfoot(e,h,{drop:"rock",r:1.9,dmg:12,school:"glass",sfx:"slam"}),
  morph(e,n){if(n===2){const o=e.model;NB.scene.remove(o.root);o.dispose();const m=e.model=NB.models.foe("gllion");NB.scene.add(m.root);m.root.position.set(e.x,0,e.z);m.root.rotation.y=e.face;m.appear(.45);e.r=1.55;e.h=m.h;e.speed=4.7;e.pref=[1.8,4.6];C.collide(e);NB.fx.explode(e.x,e.z,4,{school:"radiant",dur:.6});chips("petal",e.x,2,e.z,0,PI,44,8,7,2.4,CC.greenlion);NB.render.shake(1)}
   else{K.dark.want=.3;chips("gold",e.x,3,e.z,0,PI,24,6,9,1.3);NB.fx.explode(e.x,e.z,4.4,{school:"gale",dur:.6})}},
  onPhase(e,n){if(n===2)summon(e,"roosterguard",1);else{e.next=null;const h=HERO();if(h&&h.alive){const p=inRoom(e.x+3,e.z+1,1.2);falseHero(p.x,p.z,{hp:2.4})}}},
  atk:[
   /* first he bows. It would be rude to strike without it */
   {id:"courtesy",until:1,w:4,max:4.2,go(e,t){callout(e,pick(["After you.","How good of you to come.","Mind the step."]),"#ffe7b8",1.05);act(e,3.6,[[0,()=>P(e,"bow",.7)],[.7,()=>{e.face=NB.ang(e,aimAt(t,e));cut(e,{an:"wind",dur:.95,len:5.8,arc:2.1,dmg:15,knock:8})}],[1.6,()=>P(e,"strike",.35)],[1.95,()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1.2);cut(e,{an:"wind2",dur:.85,len:5.8,arc:2.1,dmg:15,knock:8,dir:-1})}],[2.76,()=>P(e,"strike2",.4)]],{tick(e,a,dt){if((a.t>1.62&&a.t<1.76)||(a.t>2.77&&a.t<2.9))glide(e,e.face,5,dt)}})}},
   /* the great seal comes down three times, the last one is for the record */
   {id:"seal",until:1,w:3.4,cd:7,go(e,t){const s=[[0,()=>{P(e,"raise",.8);sfx("foeCast",e)}]];for(let i=0;i<3;i++)s.push([.3+i*.72,()=>{const h=aimAt(t,e),p=i===1?ahead(h,.4,1.4):inRoom(h.x,h.z,1.4),r=i===2?3.1:2;drop(e,p.x,p.z,1.15,{school:"glass",visual:"rock",r:i===2?1.5:.95,dmg:0});tele(e,{x:p.x,z:p.z,r,dur:1.15,dmg:i===2?18:14,school:"glass",knock:7,onEnd:q=>{boom(q,{crack:1,shake:i===2?.6:.3,sfx:i===2?"bossSlam":"stamp"})}})}],[1.3+i*.72,()=>P(e,i===2?"slam":"raise",i===2?.5:.6)]);act(e,3.7,s.sort((a,b)=>a[0]-b[0]),{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
   /* a decree is rolled out over the floor, then the small print on both sides */
   {id:"decree",until:1,w:3,cd:7,min:2.2,go(e,t){const a0=NB.ang(e,aimAt(t,e));e.face=a0;const roll=(k,d,dm)=>tele(e,{shape:"line",ang:a0+k,len:15,w:2.3,dur:d,dmg:dm,school:"radiant",onEnd:q=>{lane(q,"radiant",7,{n:8});NB.fx.beam(q.x,.3,q.z,q.x+sin(q.ang)*15,.3,q.z+cos(q.ang)*15,{school:"radiant",w:1.1,dur:.35});if(k<=0)sfx("stamp",e)}});act(e,2.9,[[0,()=>{P(e,"raise",1.1);sfx("page",e);roll(0,1.1,17)}],[1.06,()=>P(e,"slam",.4)],[1.25,()=>{P(e,"raise",.95);roll(-.42,.95,15);roll(.42,.95,15)}],[2.16,()=>P(e,"slam",.5)]])}},
   {id:"kneel",w:4,cd:17,first:7,go:kneel},
   {id:"guards",until:1,w:7,cd:24,first:11,when:()=>count("roosterguard")<2,go(e){cast(e,"Call the Guard",3.2,"gale",()=>{sfx("gong",e);summon(e,"roosterguard",2)})}},
   {id:"pounce",phase:2,then:["claws","roar"],w:4,min:2.6,cd:5,go(e,t){const one=k=>leapTo(e,t,{r:3.1,dur:k?.95:1.15,wind:k?.35:.55,dmg:19,knock:13,an:"lean",fly:"leap",land:"slam",shake:.7,sfx:"bossSlam",far:13,lead:k>0,rec:k<e.phase-2?.12:.85,end(e,p){if(e.phase>2&&k===1)tele(e,{shape:"ring",x:p.x,z:p.z,inner:3.1,r:6.4,dur:.85,dmg:16,school:"gale",onEnd:q=>ringHit(q,"gale")});if(k<e.phase-2)C.after(.14,()=>{if(e.alive&&!e.stagger&&e.phase>2&&!e.cast)one(k+1)})}});one(0)}},
   {id:"claws",phase:2,then:["pounce","roar"],w:4,max:4,go(e,t){const s=[[0,()=>claw(e,t,{an:"wind",dur:.85,dir:1})],[.8,()=>P(e,"strike",.35)],[1.12,()=>claw(e,t,{an:"gore",dur:.72,dir:-1})],[1.8,()=>P(e,"goreS",.35)]];if(e.phase>2)s.push([2.1,()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1);P(e,"raise",.85);smash(e,2.6,{r:3.3,dur:.85,dmg:20,school:"gale"})}],[2.92,()=>P(e,"slam",.5)]);act(e,e.phase>2?3.7:2.5,s,{tick(e,a,dt){if((a.t>.82&&a.t<.96)||(a.t>1.82&&a.t<1.96))glide(e,e.face,6,dt)}})}},
   /* back and forth across the hall, three times past you */
   {id:"rake",phase:2,then:["roar"],w:4,cd:9,min:2,when:(e,t)=>reach(e,NB.ang(e,t))>4,go(e,t){const one=k=>{const h=aimAt(t,e),a=NB.ang(e,h),len=clamp(Math.min(reach(e,a),NB.dist(e,h)+4.6),3,15);rush(e,h,{wind:k?.68:.95,time:Math.max(.26,len/27),len,w:2.5,dmg:18,knock:12,school:"gale",anim:"lean",strike:"rush",cry:k?null:"bossRoar",rec:k<2?.14:1.3,end(e){if(k<2)C.after(.12,()=>{if(e.alive&&!e.stagger&&!e.cast&&e.phase>1&&e.inv<=0)one(k+1)})}})};one(0)}},
   /* the roar goes out in rings, and there is a quiet place between them */
   {id:"roar",phase:2,then:["pounce","rake"],w:3.4,cd:8,go(e){const set=l=>()=>l.forEach(([a,b],i)=>tele(e,{shape:a?"ring":"circle",inner:a,r:b,dur:1.15,dmg:17,school:"gale",knock:6,onEnd:q=>{ringHit(q,"gale",i?"gust":"slam");NB.render.shake(.3)}}));act(e,e.phase>2?4.1:3,[[0,()=>{P(e,"breath",1.1);sfx("foeCast",e);set([[0,3.5],[5.7,8.6]])()}],[1.1,()=>{P(e,"blow",.6);sfx("bossRoar",e,{vol:.8})}],[1.3,()=>set([[3.5,5.9],[8.6,12]])()],[2.42,()=>P(e,"blow",.5)],...(e.phase>2?[[2.6,()=>set([[0,3.5],[5.7,8.6]])()],[3.72,()=>P(e,"blow",.4)]]:[])])}},
   {id:"shape",phase:2,w:9,cd:27,first:2.5,when:()=>!NB.ents.some(o=>o.type==="falseyou"&&o.king),go:shapes},
   {id:"well",phase:3,then:["roar","pounce"],w:5,cd:14,first:3,go(e,t){const s=[[0,()=>{P(e,"raise",1);sfx("foeCast",e)}],[1,()=>P(e,"slam",.5)]];s.push([.1,()=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,2.2);well(e,p.x,p.z)}]);act(e,2,s.sort((a,b)=>a[0]-b[0]),{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}}]}
});
/* should anything ever tear him out of the trick, he is put back whole */
NB.system("tailguard",()=>{for(const e of NB.ents)if(e.type==="greenlion"&&e.shape&&!(e.act&&e.act.shape))unmask(e,false)},27);
NB.foes.kingdom(3,{types:["roosterguard","umbrella","gatelion","raincaller"],boss:TYPES.greenlion?"greenlion":"answers",rim:"#bfe2ff",school:"gale",born:"drop",rush:{roosterguard:"hop"},shot:{umbrella:"arrow",raincaller:"thunder"},shot2:{raincaller:"pearl"},blow:{gatelion:"paw"},pant:{umbrella:"Mending the ribs",raincaller:"Out of rain"}});
/* ================= his portrait: the king's robe, the bead crown, and the king's face hanging by one ear ================= */
addEventListener("DOMContentLoaded",()=>{const U=NB.kit.ui;if(!U||!U.PT)return;const{P2,circ,line,at,mir,curlD,beastEye,strands}=U;
 U.PT.greenlion={sc:"glass",c:"#5fc4ac",f(p,g){const M=["#4f9c96","#17525a","#071f26"],L=["#b6f0dc","#4fae9c","#1b5a58"],F="M64 10C86 36 88 78 64 118C40 78 42 36 64 10Z";
  p(P2("M-4 128C-2 102 22 92 42 86L86 86C106 92 130 102 132 128Z"),["#ea7a5e","#ab2f27","#4c0f14"],{n:28});for(const s of[-1,1])for(const q of[[44,108],[56,119]])line(g,circ(64+s*q[0],q[1],5.4),2,"#e8b04a",.9);
  for(let i=0;i<17;i++){const a=(i-8)/17*6.0;p(at(P2(F),64+Math.sin(a)*41,55-Math.cos(a)*38,.36,a*57.3),i%2?M:L,{n:3,ink:2.4,edge:1.2})}
  for(let i=0;i<13;i++){const a=(i-6)/13*5.5;p(at(P2(F),64+Math.sin(a)*31,55-Math.cos(a)*30,.3,a*57.3),i%2?L:M,{n:2,ink:2.2,edge:1})}
  p(P2("M40 88L64 120L88 88L99 95L69 128L59 128L29 95Z"),"ink",{n:7,ink:2.6});line(g,"M37 92L62 126M91 92L66 126",2,"#e8b04a",.95);
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M42 34C34 20 22 24 22 36C24 48 32 52 40 48Z"),L,{n:3,ink:2.6});p(m("M38 38C34 30 27 32 28 38C30 44 34 46 38 44Z"),"pork",{n:1,ink:1.2})}
  p(P2("M64 20C86 20 97 33 96 51C95 63 90 69 88 80C85 93 77 100 64 100C51 100 43 93 40 80C38 69 33 63 32 51C31 33 42 20 64 20Z"),["#b4ecd0","#419f8c","#164e4e"],{n:34,b:[32,20,98,100]});g.fillStyle="rgba(8,44,50,.26)";g.fill(P2("M74 21C92 26 97 38 96 51C95 63 90 69 88 80C85 93 78 99 69 100C84 78 86 46 74 21Z"));
  p(P2("M64 58C76 58 86 66 86 78C86 91 76 98 64 98C52 98 42 91 42 78C42 66 52 58 64 58Z"),["#fffdea","#e0dfba","#8c9476"],{n:13,ink:2});p(P2("M53 58C56 53 72 53 75 58C74 66 68 69 64 69C60 69 54 66 53 58Z"),"ink",{n:2,ink:1.6});g.fillStyle="rgba(255,255,255,.55)";g.fill(circ(60,57.4,3.4,1.6));
  line(g,"M64 69L64 76M47 77Q56 86 64 76Q74 88 84 72",3,"#3a1a1c",.97);for(const s of[-1,1])p(P2("M"+(64+s*13)+" 80L"+(64+s*9.4)+" 90L"+(64+s*7)+" 80.6Z"),"cream",{n:0,ink:1.5});for(const s of[-1,1])for(const y of[70,76])line(g,"M"+(64+s*20)+" "+y+"Q"+(64+s*36)+" "+(y-3)+" "+(64+s*50)+" "+(y+5),1.6,"#fffbe8",.85);
  for(const s of[-1,1]){beastEye(g,64+s*15.4,47,7.2,6.2,"#ffc23a",{lid:.36,lidc:"#2f8375",look:1.6});line(g,"M"+(64+s*7)+" 40Q"+(64+s*17)+" "+(s>0?30:35)+" "+(64+s*27)+" "+(s>0?37:41),4.6,"#0f3c40",.98)}
  p(P2("M40 26C44 12 84 12 88 26L86 32C76 25 52 25 42 32Z"),"ink",{n:7,ink:2.4});line(g,"M43 29Q64 20 85 29",2,"#e8b04a",.95);p(P2("M20 4L108 4L114 14L14 14Z"),"ink",{n:9,ink:2.8});line(g,"M16 13L112 13",2.6,"#e8b04a",1);
  for(let i=0;i<8;i++){const x=20+i*12.5;line(g,"M"+x+" 14l0 17",1.4,"#e8b04a",.9);for(let j=0;j<3;j++)p(circ(x,18.5+j*5.4,2.3),j%2?"cin":"jade",{n:0,ink:1,edge:0})}
  /* the late king's face, worn for three years */
  line(g,"M95 44Q112 52 108 74",2,"#1a1012",.95);const q=d=>at(P2(d),104,92,.5,14);p(q("M36 50C34 20 94 20 92 50C94 88 80 112 64 114C48 112 34 88 36 50Z"),["#fffaf0","#f6e4cc","#b48c74"],{n:6,ink:2.6});for(const s of[-1,1]){line(g,q("M"+(64+s*24)+" 58q"+s*-9+" 7 "+s*-16+" 0"),2.4,"#2a1412",.95);line(g,q("M"+(64+s*26)+" 44q"+s*-9+" -8 "+s*-18+" -1"),2.2,"#2a1412",.9);line(g,q("M"+(64+s*3)+" 82q"+s*14+" 0 "+s*18+" 18"),2.4,"#2a1412",.95)}line(g,q("M56 92q8 5 16 0M64 96l0 26"),2.4,"#7a2622",.95)}}});
})();
