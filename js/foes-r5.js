/* The Eighty-First Trial: Lion Camel Ridge, the last kingdom (region 5). A city eaten by its rulers.
   Wolf banner runner, bronze-beaked scout, elephant gate guard, Little Wind-Borer, the citizens who are left,
   and the finale: three sworn brothers, the Azure Lion, the White Elephant and the Golden-Winged Roc. */
"use strict";
(function(){
const T=THREE,C=NB.combat,K=NB.kit.foes,TAU=Math.PI*2,PI=Math.PI,{clamp,damp,lerp,rand,chance,pick}=NB;
const sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot;
const{MD,TYPES,CC,box,cyl,con,sph,ico,tor,lat,seg,path,around,px,pz,grp,mir,pet,strip,fan,leafBlade,walk,swing,W,E,F,BL}=K;
const RG=5;

/* ================= colours ================= */
const R={fur:"#66748a",furD:"#3d475a",furL:"#b9c2cc",ban:"#c2391f",banD:"#7c1f17",bone:"#e9dfc6",boneD:"#b6a684",hide:"#8e8f9b",hideD:"#5d5f6e",hideL:"#bdbdc6",brz:"#9a8040",brzL:"#d9b964",brzD:"#584821",
 fea:"#d2b983",feaD:"#3f3026",feaL:"#fbf0d2",azu:"#2c6bbd",azuD:"#193f7d",azuL:"#7fb4e8",cin:"#c03a28",cinD:"#7c1f17",gold:"#eab03c",goldL:"#ffdc7c",goldD:"#a06a1c",wht:"#f7f4ec",whtD:"#c9c8d2",jade:"#6fb79a",jadeD:"#2f6f5c",
 ink:"#17161d",teal:"#5f9a86",tealD:"#366657",must:"#d69a32",mustD:"#8d5f1d",wood:"#7a5136",woodD:"#4b2f22",gum:"#a8433c",eye:"#ffd25e",iron:"#3a3d49",ironL:"#777c8a"};

/* ================= the four ================= */
/* a wolf on two legs with a war banner on his back, taller than he is */
const wfLeg=()=>[...path([[0,.04,0],[.02,-.28,.14],[0,-.52,-.1],[0,-.78,.02]],.15,.07,R.furD),[sph(.15,7,5),R.fur,{p:[0,-.1,.05],s:[.95,1.4,1.15]}],[box(.2,.1,.36),R.furD,{p:[0,-.8,.1]}],...[-.06,.06].map(x=>[con(.03,.12,4),R.bone,{p:[x,-.8,.3],r:[PI/2,0,0]}])];
const wfArm=()=>[seg([0,.04,0],[0,-.36,.08],.12,.09,R.fur),seg([0,-.33,.07],[0,-.62,.18],.09,.075,R.furD),[tor(.1,.035,5,10),R.cin,{p:[0,-.5,.13],r:[PI/2-.3,0,0]}],[sph(.1,7,5),R.furD,{p:[0,-.67,.2]}],...[-.06,0,.06].map(x=>[con(.026,.17,4),R.bone,{p:[x,-.76,.26],r:[PI-.5,0,0]}])];
const banner=(h,w,l)=>[seg([0,0,0],[0,h,0],.045,.035,R.woodD),[con(.1,.34,5),R.brzL,{p:[0,h+.2,0]}],[tor(.09,.03,5,9),R.brzL,{p:[0,h+.02,0],r:[PI/2,0,0]}],
 [strip([[0,h-.42,0],[l*.3,h-.38,.12],[l*.62,h-.5,-.1],[l,h-.42,.06]],w,w*.62,[0,1,0],20,.02),R.ban,{glow:.2}],[strip([[0,h-.42-w*.42,.0],[l*.3,h-.38-w*.42,.13],[l*.62,h-.5-w*.36,-.09],[l*.98,h-.42-w*.26,.07]],.1,.08,[0,1,0],20,.03),R.goldL],
 [sph(.17,8,6),R.bone,{p:[l*.36,h-.38,.13],s:[1,.86,.3]}],...[-1,1].map(q=>[con(.055,.2,5),R.bone,{p:[l*.36+q*.13,h-.2,.13],r:[0,0,-q*.35],s:[1,1,.5]}]),...[-1,1].map(q=>[sph(.045,6,4),R.ink,{p:[l*.36+q*.065,h-.38,.185],s:[1,1,.5]}]),
 ...around(5,a=>seg([0,h-.02,0],[sin(a)*.12,h-.3,cos(a)*.12],.03,.012,R.gold))];
MD.wolfrunner={h:1.95,step:2.3,rim:"#d7e4ff",chip:"fur",born:"grow",bones:()=>({
  legL:{at:[-.2,.86,-.04],parts:wfLeg()},legR:{at:[.2,.86,-.04],parts:wfLeg()},
  body:{at:[0,.84,0],parts:[[sph(.36,10,8),R.fur,{p:[0,.44,.12],s:[1.12,1.08,1.05],grad:.4}],[sph(.28,9,7),R.furD,{p:[0,.08,-.02],s:[1,1,1]}],[sph(.25,8,6),R.furL,{p:[0,.36,.28],s:[.9,1.2,.7]}],
    ...around(9,(a,i)=>[px(con(.12,.4,5),PI-.75),i%2?R.furL:R.fur,{p:[sin(a)*.24,.66,.06+cos(a)*.2],r:[0,a,0]}]),
    [lat([[.3,-.1],[.36,-.04],[.35,.2],[.3,.24]],11),R.iron,{grad:.3}],[tor(.34,.045,5,14),R.brzL,{p:[0,.02,0],r:[PI/2,0,0]}],...[-.2,0,.2].map((x,i)=>[px(box(.2,.4,.05),-.15),i%2?R.ban:R.banD,{p:[x,-.24,.27-.04*abs(x)*5],r:[0,x*1.2,0]}]),...[-.18,.0,.18].map(x=>[px(box(.2,.36,.05),.2),R.banD,{p:[x,-.22,-.28]}]),
    ...path([[-.36,.66,.0],[-.1,.5,.42],[.28,.2,.36],[.36,.02,.0]],.045,.045,R.woodD)]},
  head:{in:"body",at:[0,.78,.26],parts:[[sph(.27,10,8),R.fur,{s:[.98,.92,1.05]}],[cyl(.1,.19,.46,7),R.furL,{p:[0,-.07,.36],r:[PI/2+.12,0,0]}],[cyl(.085,.15,.48,7),R.fur,{p:[0,.0,.36],r:[PI/2+.12,0,0]}],[sph(.075,6,5),R.ink,{p:[0,-.02,.62]}],
    ...[-1,1].flatMap(q=>[[con(.13,.42,4),R.furD,{p:[q*.17,.32,-.06],r:[-.18,0,-q*.24]}],[con(.075,.3,4),"#c98f86",{p:[q*.17,.3,.0],r:[-.18,0,-q*.24]}],[sph(.055,7,5),R.eye,{p:[q*.13,.08,.21],glow:2.6}],[box(.17,.05,.09),R.furD,{p:[q*.13,.14,.2],r:[.1,0,q*.42]}],[con(.15,.36,5),R.furL,{p:[q*.24,-.1,.0],r:[PI-.3,0,q*.6]}],...[.42,.52].map(z=>[con(.026,.1,4),R.bone,{p:[q*.075,-.13,z],r:[PI,0,0]}])])]},
  jaw:{in:"head",at:[0,-.12,.16],parts:[[box(.16,.07,.42),R.furD,{p:[0,-.03,.2]}],[box(.11,.03,.36),R.gum,{p:[0,.01,.2],glow:.5}],...[-1,1].map(q=>[con(.024,.1,4),R.bone,{p:[q*.06,.05,.38]}])]},
  tail:{in:"body",at:[0,.0,-.26],parts:[...path([[0,0,0],[0,.02,-.28],[0,-.14,-.55]],.08,.17,R.furD),[sph(.18,7,6),R.fur,{p:[0,-.24,-.7],s:[.9,1,1.4],grad:.2}],[con(.12,.36,6),R.furL,{p:[0,-.36,-.98],r:[-1.9,0,0]}]]},
  armL:{in:"body",at:[-.38,.56,.12],parts:wfArm()},armR:{in:"body",at:[.38,.56,.12],parts:wfArm()},
  ban:{in:"body",at:[.0,.3,-.36],parts:banner(1.95,.72,1.35)}}),
 sock:{weapon:["armR",[0,-.7,.25]],head:["head",[0,.05,.3]]},
 pose(B,s,e){const w=walk(B,s,1.05),m=s.mv;B.body.rx=.3+.3*m;B.body.ry=w*.1;B.head.rx=-.28-.22*m+sin(s.t*2)*.04;B.head.ry=sin(s.t*1.1)*.2*(1-m);B.jaw.rx=.12+Math.max(0,sin(s.t*4.4))*.12;B.tail.rx=-.35*m+.1;B.tail.ry=sin(s.t*3.4)*.35;B.armL.rx=-.55-w*.6;B.armR.rx=-.55+w*.6;B.armL.rz=-.2;B.armR.rz=.2;
   B.ban.rx=-.42-.2*m;B.ban.ry=.55+sin(s.t*2.6)*.14;B.ban.rz=-.12+sin(s.t*3.1)*.06;if(e.planted)B.ban.s=.01;
   if(s.a==="wind"){B.rig.py-=.24;B.body.rx=.85;B.head.rx=-.85;B.jaw.rx=.6;B.armL.rx=.5;B.armR.rx=.5;B.armL.rz=-.6;B.armR.rz=.6;B.legL.rx=-.8;B.legR.rx=.65;B.rig.pz=-.25;B.tail.rx=-.6}
   if(s.a==="strike"){s.q=30;B.rig.py+=sin(Math.min(1,s.k)*PI)*.5;B.body.rx=1.05;B.head.rx=-.8;B.jaw.rx=.75-.7*s.k;B.armL.rx=-2.3;B.armR.rx=-2.3;B.legL.rx=.9;B.legR.rx=.7;B.tail.rx=-.9}
   if(s.a==="windB"){B.body.rx=.05;B.body.ry=-.7;B.head.rx=-.3;B.head.ry=.5;B.jaw.rx=.55;B.armR.rx=-2.5;B.armR.rz=.7;B.armL.rx=-.9}
   if(s.a==="strikeB"){s.q=32;B.body.rx=.6;B.body.ry=.75;B.armR.rx=-.7;B.armR.rz=-.6;B.armL.rx=.4;B.jaw.rx=.08;B.rig.pz=.2*swing(s.k)}
   if(s.a==="windC"){B.body.rx=.05;B.body.ry=.7;B.head.ry=-.5;B.head.rx=-.3;B.jaw.rx=.55;B.armL.rx=-2.5;B.armL.rz=-.7;B.armR.rx=-.9}
   if(s.a==="strikeC"){s.q=32;B.body.rx=.6;B.body.ry=-.75;B.armL.rx=-.7;B.armL.rz=.6;B.armR.rx=.4;B.jaw.rx=.08;B.rig.pz=.2*swing(s.k)}
   if(s.a==="plantW"){B.body.rx=-.2;B.head.rx=-.9;B.jaw.rx=.7;B.armR.rx=-2.9;B.armR.rz=-.1;B.armL.rx=-2.7;B.armL.rz=.1;B.ban.rx=.1;B.ban.py=.6;B.ban.pz=.5}
   if(s.a==="plant"){s.q=30;B.body.rx=.75;B.armR.rx=-1.2;B.armL.rx=-1.2;B.rig.py-=.15}
   if(s.a==="howl"){B.body.rx=-.35;B.head.rx=-1.15;B.jaw.rx=.75+sin(s.t*30)*.05;B.armL.rx=.5;B.armR.rx=.5;B.armL.rz=-.7;B.armR.rz=.7;B.tail.rx=-.8}}};
/* the banner once it stands in the ground: everybody near it fights faster until it falls */
MD.warbanner={h:2.7,step:1,rim:"#ffd0a0",chip:"petal",born:"drop",bones:()=>({
  base:{at:[0,0,0],parts:[...around(6,(a,i)=>[ico(.2+.05*(i%2),0),i%2?R.hideD:R.hide,{p:[sin(a)*.26,.08,cos(a)*.26],s:[1.1,.8,1]}]),[sph(.16,7,5),R.bone,{p:[.3,.12,.26]}]]},
  pole:{at:[0,.02,0],parts:banner(2.45,.95,1.75)}}),sock:{head:["pole",[0,2.4,0]]},
 pose(B,s){B.pole.ry=.5+sin(s.t*2.2)*.18;B.pole.rz=sin(s.t*2.9)*.05;B.pole.rx=-.05}};

/* a scout who is mostly wings and beak. The beak is cast bronze and goes into anything, also into the floor */
const fcWing=q=>{const l=[seg([0,0,0],[q*.62,.12,-.04],.1,.06,R.fea)];for(let i=0;i<5;i++)l.push([pz(pet(.62+.05*i,.26,.05),PI+q*(.12+.1*i)),i%2?R.fea:R.feaD,{p:[q*(.1+.13*i),.06,-.05-.012*i],grad:.35}]);for(let i=0;i<4;i++)l.push([pz(pet(.34,.2,.06),PI+q*.15),R.feaL,{p:[q*(.12+.15*i),.1,.03],grad:.3}]);return l};
const fcTip=q=>{const l=[seg([0,0,0],[q*.5,-.02,-.05],.06,.03,R.fea)];for(let i=0;i<6;i++)l.push([pz(pet(.86-.02*i,.2,.045),PI+q*(.45+.2*i)),i%2?R.feaD:R.fea,{p:[q*(.05+.085*i),.02,-.05-.01*i],grad:.45}]);return l};
const fcLeg=()=>[seg([0,.04,0],[0,-.26,.04],.12,.05,R.feaL),seg([0,-.24,.04],[0,-.5,-.02],.045,.035,R.brzL),...[-.55,0,.55].map(a=>seg([0,-.5,-.02],[sin(a)*.17,-.58,.14*cos(a)],.035,.012,R.brzL))];
MD.falcon={h:2.3,step:2,rim:"#ffe6b0",chip:"feather",born:"drop",bones:()=>({
  legL:{at:[-.14,.62,.0],parts:fcLeg()},legR:{at:[.14,.62,.0],parts:fcLeg()},
  body:{at:[0,.62,0],parts:[[sph(.32,10,8),R.fea,{p:[0,.26,0],s:[.95,1.3,.95],grad:.4}],[sph(.26,9,7),R.feaL,{p:[0,.24,.11],s:[.85,1.25,.75]}],...[[-.09,.42],[.08,.36],[-.04,.22],[.1,.14],[-.11,.1]].map(([x,y])=>[con(.045,.13,4),R.feaD,{p:[x,y,.33-.05*abs(x)*4],r:[PI,0,0]}]),
    ...path([[-.28,.56,.04],[-.04,.36,.32],[.24,.06,.24],[.3,-.04,.0]],.05,.05,R.cin),[box(.24,.2,.13),R.woodD,{p:[.3,.0,-.02],r:[0,.4,0]}],...[0,1,2].map(i=>[con(.035,.3,4),R.brzL,{p:[.27+.05*i,.18,-.02]}]),[tor(.3,.04,5,12),R.brzD,{p:[0,.02,0],r:[PI/2,0,0]}]]},
  head:{in:"body",at:[0,.68,.08],parts:[[sph(.24,10,8),R.feaL,{s:[.95,.95,1.05]}],[sph(.235,9,7),R.feaD,{p:[0,.06,-.05],s:[1,.86,1]}],
    [con(.13,.5,6),R.brzL,{p:[0,-.02,.42],r:[PI/2+.12,0,0],s:[1,1,1.15]}],[con(.06,.2,5),R.brz,{p:[0,-.12,.64],r:[2.55,0,0]}],[tor(.14,.03,5,12),R.brzD,{p:[0,.0,.2]}],
    ...[-1,1].flatMap(q=>[[sph(.065,7,6),R.eye,{p:[q*.155,.06,.15],glow:2.2}],[sph(.03,5,4),R.ink,{p:[q*.18,.06,.2]}],[box(.17,.045,.1),R.ink,{p:[q*.15,.135,.14],r:[0,0,q*.35]}]]),
    ...[-.3,0,.3].map((a,i)=>[px(pet(.4,.1,.04),-.9),i===1?R.cin:R.feaD,{p:[sin(a)*.1,.18,-.12],r:[0,a,0]}])]},
  armL:{in:"body",at:[-.24,.5,-.06],parts:fcWing(-1)},tipL:{in:"armL",at:[-.6,.12,-.04],parts:fcTip(-1)},armR:{in:"body",at:[.24,.5,-.06],parts:fcWing(1)},tipR:{in:"armR",at:[.6,.12,-.04],parts:fcTip(1)},
  tail:{in:"body",at:[0,-.06,-.16],parts:grp(fan(5,.66,-.55,.55,.17,R.fea,R.feaD,{taper:-.1,t:.05}),[0,0,0],[-2.1,0,0])}}),
 sock:{weapon:["head",[0,-.05,.7]],head:["head",[0,.05,.2]]},
 pose(B,s,e){const stuck=e.stuck>0,fl=e.air?0:1,b=sin(s.t*(7+4*s.mv));B.rig.py+=(.62+b*-.1)*fl;B.body.rx=.22+.3*s.mv;B.head.rx=-.2-.2*s.mv+sin(s.t*1.4)*.08;B.head.ry=sin(s.t*1.9)*.3*(1-s.mv);B.armL.rz=-.1+b*.55;B.armR.rz=.1-b*.55;B.tipL.rz=-.15+sin(s.t*(7+4*s.mv)-.9)*.6;B.tipR.rz=.15-sin(s.t*(7+4*s.mv)-.9)*.6;B.legL.rx=.5;B.legR.rx=.4;B.tail.rx=b*.12;
   if(s.a==="wind"){B.body.rx=-.35;B.head.rx=.2;B.armL.rz=.95;B.armR.rz=-.95;B.tipL.rz=.4;B.tipR.rz=-.4;B.armL.ry=-.5;B.armR.ry=.5;B.legL.rx=-.4;B.legR.rx=-.4}
   if(s.a==="strike"){s.q=30;B.body.rx=.65;B.armL.rz=-.5;B.armR.rz=.5;B.armL.ry=.9;B.armR.ry=-.9;B.tipL.rz=-.6;B.tipR.rz=.6}
   if(s.a==="windD"){B.rig.py+=.75*Math.min(1,s.k*1.6);B.body.rx=.35;B.head.rx=.55;B.armL.rz=.7+sin(s.t*22)*.12;B.armR.rz=-.7-sin(s.t*22)*.12;B.tipL.rz=.5;B.tipR.rz=-.5}
   if(s.a==="dive"){s.q=26;B.rig.py=.05+.45*(1-s.k);B.body.rx=1.45;B.head.rx=-.25;B.armL.rz=-1.15;B.armR.rz=1.15;B.tipL.rz=-.25;B.tipR.rz=.25;B.legL.rx=1.2;B.legR.rx=1.2;B.tail.rx=.3}
   if(s.a==="stuck"){s.q=22;const w=sin(s.t*17);B.rig.py=.12;B.body.rx=1.85;B.head.rx=.35;B.body.ry=w*.16;B.armL.rz=-.2+w*.75;B.armR.rz=.2+w*.75;B.tipL.rz=w*.5;B.tipR.rz=w*.5;B.legL.rx=-.4+sin(s.t*21)*.7;B.legR.rx=-.4-sin(s.t*21)*.7;B.tail.rx=-.4}}};

/* the city gate has a guard, and since the gate was eaten off its hinges he carries it with him */
const tgLeg=()=>[[cyl(.33,.27,.62,9),R.hide,{p:[0,-.26,0],grad:.35}],[cyl(.3,.33,.16,9),R.hideD,{p:[0,-.62,.02]}],...[-.17,0,.17].map(x=>[sph(.075,6,4),R.hideL,{p:[x,-.62,.29],s:[1,1,.6]}]),[tor(.31,.05,5,12),R.brz,{p:[0,-.36,0],r:[PI/2,0,0]}]];
const tgArm=()=>[seg([0,.05,0],[0,-.5,.05],.25,.19,R.hide),seg([0,-.46,.05],[0,-.9,.2],.19,.17,R.hide),[tor(.21,.055,5,11),R.brzL,{p:[0,-.72,.13],r:[PI/2-.3,0,0]}],[sph(.2,8,6),R.hideD,{p:[0,-1.0,.24]}]];
/* a chain of trunk pieces. n names tr1..trN, each hangs from the one before */
const trunk=(o,par,at,n,len,r0,r1,c,cd,tip)=>{for(let i=0;i<n;i++){const a=lerp(r0,r1,i/n),b=lerp(r0,r1,(i+1)/n);o["tr"+(i+1)]={in:i?"tr"+i:par,at:i?[0,-len,0]:at,parts:[seg([0,.03,0],[0,-len*1.02,0],a,b,c,{},9),[sph(b*1.03,8,6),c,{p:[0,-len,0]}],[tor(lerp(a,b,.35)*1.0,.03*r0/.2,5,12),cd,{p:[0,-len*.35,0],r:[PI/2,0,0]}],[tor(lerp(a,b,.75)*1.0,.03*r0/.2,5,12),cd,{p:[0,-len*.75,0],r:[PI/2,0,0]}],...(i===n-1?tip:[])]}}return o};
const curl=(B,n,a)=>{for(let i=1;i<=n;i++)B["tr"+i].rx=a[i-1]??a[a.length-1]};
const door=()=>{const l=[[box(1.5,2.1,.16),R.ban,{grad:.3}],[box(1.62,.14,.24),R.brzD,{p:[0,1.06,0]}],[box(1.62,.14,.24),R.brzD,{p:[0,-1.06,0]}],[box(.12,2.2,.22),R.brzD,{p:[-.76,0,0]}],[box(.12,2.2,.22),R.brzD,{p:[.76,0,0]}]];for(let i=0;i<3;i++)for(let j=0;j<4;j++)l.push([sph(.085,7,5),R.brzL,{p:[-.44+.44*i,-.72+.48*j,.1],glow:.15}]);l.push([tor(.17,.045,6,12),R.brzL,{p:[0,-.02,.18],r:[.25,0,0]}],[sph(.16,8,6),R.brz,{p:[0,.16,.13],s:[1,1,.6]}],[box(.5,.36,.2),R.woodD,{p:[.5,-.96,0],r:[0,0,.5]}],[con(.2,.5,4),R.woodD,{p:[-.55,1.16,0],r:[0,0,.3]}]);return l};
MD.tuskguard={h:2.95,step:1.9,rim:"#dfe6ff",chip:"iron",born:"grow",bones:()=>{const o={
  legL:{at:[-.38,.78,0],parts:tgLeg()},legR:{at:[.38,.78,0],parts:tgLeg()},
  body:{at:[0,.76,0],parts:[[sph(.74,12,9),R.hide,{p:[0,.52,-.02],s:[1.02,1.04,.92],grad:.45}],[lat([[.7,.0],[.8,.1],[.78,.5],[.74,.86],[.5,1.12]],14),R.iron,{grad:.35}],...around(14,(a,i)=>[box(.24,.2,.05),i%2?R.brz:R.brzD,{p:[sin(a)*.79,.24,cos(a)*.79],r:[0,a,0]}]),...around(12,(a,i)=>[box(.26,.2,.05),i%2?R.brzD:R.brz,{p:[sin(a)*.79,.5,cos(a)*.79],r:[0,a,0]}]),
    [tor(.76,.07,6,18),R.brzL,{p:[0,.03,0],r:[PI/2,0,0]}],...around(9,(a,i)=>[px(box(.42,.46,.07),-.24),i%2?R.ban:R.banD,{p:[sin(a)*.72,-.2,cos(a)*.7],r:[0,a,0],grad:.4}]),
    ...[-1,1].flatMap(q=>[[sph(.36,9,7),R.iron,{p:[q*.82,1.0,0],s:[1,.8,1]}],[tor(.33,.05,5,12),R.brzL,{p:[q*.86,.9,0],r:[PI/2,q*.35,0]}],[con(.09,.26,5),R.brzL,{p:[q*.92,1.28,0],r:[0,0,-q*.4]}]])]},
  head:{in:"body",at:[0,1.36,.34],parts:[[sph(.48,12,9),R.hide,{s:[1,1,.96]}],[sph(.22,8,6),R.hideL,{p:[-.18,.36,.12]}],[sph(.22,8,6),R.hideL,{p:[.18,.36,.12]}],[cyl(.2,.3,.3,9),R.hide,{p:[0,-.1,.42],r:[PI/2+.5,0,0]}],
    [lat([[.45,.0],[.48,.05],[.36,.3],[.12,.44],[0,.46]],12),R.brz,{p:[0,.2,-.1]}],[tor(.46,.05,5,16),R.brzL,{p:[0,.24,-.1],r:[PI/2,0,0]}],[con(.08,.44,6),R.cin,{p:[0,.8,-.1]}],
    ...[-1,1].flatMap(q=>[[sph(.06,7,5),R.eye,{p:[q*.28,.1,.36],glow:2.4}],[box(.26,.07,.12),R.hideD,{p:[q*.28,.2,.35],r:[.1,0,q*.35]}],...path([[q*.22,-.24,.36],[q*.3,-.42,.62],[q*.34,-.36,.9],[q*.32,-.16,1.06]],.1,.03,R.bone),[tor(.1,.035,5,10),R.brzL,{p:[q*.27,-.36,.52],r:[.9,0,0]}]])]},
  earL:{in:"head",at:[-.4,.1,-.04],parts:[[sph(.5,9,7),R.hide,{p:[-.42,-.06,-.02],s:[1,1.1,.14]}],[sph(.36,8,6),"#b08a8c",{p:[-.4,-.06,.05],s:[1,1.1,.1]}],[tor(.07,.02,4,9),R.brzL,{p:[-.72,-.42,.03]}]]},
  earR:{in:"head",at:[.4,.1,-.04],parts:[[sph(.5,9,7),R.hide,{p:[.42,-.06,-.02],s:[1,1.1,.14]}],[sph(.36,8,6),"#b08a8c",{p:[.4,-.06,.05],s:[1,1.1,.1]}],[tor(.07,.02,4,9),R.brzL,{p:[.72,-.42,.03]}]]},
  armL:{in:"body",at:[-.84,.96,.06],parts:tgArm()},gate:{in:"armL",at:[.02,-1.0,.5],parts:door()},
  armR:{in:"body",at:[.84,.96,.06],parts:tgArm()},maul:{in:"armR",at:[0,-1.0,.26],parts:[seg([0,-.5,0],[0,.95,0],.06,.06,R.woodD,{},8),[cyl(.3,.3,.66,8),R.hideD,{p:[0,1.1,0],r:[0,0,PI/2]}],[tor(.31,.05,5,12),R.brzL,{p:[-.24,1.1,0],r:[0,PI/2,0]}],[tor(.31,.05,5,12),R.brzL,{p:[.24,1.1,0],r:[0,PI/2,0]}],[con(.1,.26,5),R.brzL,{p:[0,1.5,0]}]]}};
  return trunk(o,"head",[0,-.16,.52],4,.36,.2,.085,R.hide,R.hideD,[[sph(.11,7,5),"#c98f86",{p:[0,-.38,0]}]])},
 sock:{weapon:["maul",[0,1.1,0]],head:["head",[0,.0,.4]],trunk:["tr4",[0,-.42,0]]},
 pose(B,s,e){const w=walk(B,s,.6),t=s.t;B.body.rx=.08+.08*s.mv;B.body.rz=w*.09;B.head.rx=.04+sin(t*1.3)*.05;B.head.ry=sin(t*.7)*.12;B.earL.ry=.35+sin(t*2.1)*.22;B.earR.ry=-.35-sin(t*2.1)*.22;curl(B,4,[-.45,.1+sin(t*1.7)*.1,.35+sin(t*1.7+.8)*.18,.5]);B.tr1.rz=sin(t*1.2)*.12;
   B.armL.rx=-.62-w*.15;B.armL.rz=-.42;B.gate.rx=.55;B.gate.ry=-.35;B.armR.rx=-.6+w*.3;B.armR.rz=.25;B.maul.rx=.7;B.maul.rz=-.25;
   if(s.a==="wind"){B.body.rx=-.25;B.armR.rx=-3;B.armR.rz=.1;B.maul.rx=2.4;B.maul.rz=0;B.head.rx=-.15;curl(B,4,[-1.3,-.6,-.5,-.5]);B.earL.ry=.9;B.earR.ry=-.9;B.armL.rx=-.4;B.gate.rx=.4}
   if(s.a==="strike"){s.q=34;B.body.rx=.6;B.armR.rx=-1.15;B.maul.rx=2.2;B.maul.rz=0;B.rig.py-=.12;B.legL.rx=-.5;B.legR.rx=.4;curl(B,4,[-.1,.3,.4,.4])}
   if(s.a==="windT"){B.body.rx=.0;B.body.ry=-.2;B.head.rx=.3;curl(B,4,[-.7+sin(t*20)*.05,1.2,1.4,1.4]);B.earL.ry=1;B.earR.ry=-1;B.armL.rx=-.2;B.gate.rx=.2;B.armL.rz=-.35}
   if(s.a==="grab"){s.q=34;B.body.rx=.4;B.head.rx=-.1;for(let i=1;i<5;i++){B["tr"+i].rx=i===1?-1.15:-.05;B["tr"+i].py=-.32*(i>1?1:0)}B.armL.rx=.1;B.gate.rx=0}
   if(s.a==="hold"){s.q=16;B.body.rx=-.12;B.head.rx=-.25;curl(B,4,[-1.75+sin(t*18)*.1,-.35,.3,.75]);B.tr1.rz=sin(t*13)*.25;B.earL.ry=.8+sin(t*16)*.2;B.earR.ry=-.8-sin(t*16)*.2}
   if(s.a==="toss"){s.q=26;B.body.rx=.35;B.head.rx=.1;curl(B,4,[-1.0,-.1,.0,.1])}
   if(s.a==="windG"){B.body.rx=.35;B.body.ry=.35;B.armL.rx=-1.45;B.armL.rz=.35;B.gate.rx=1.35;B.rig.pz=-.35+sin(t*30)*.02;B.head.rx=.2;B.armR.rx=.5;curl(B,4,[-.2,.6,.8,.8])}
   if(s.a==="push"){s.q=28;B.body.rx=.6;B.body.ry=.35;B.armL.rx=-1.5;B.armL.rz=.35;B.gate.rx=1.3;B.legL.rx=sin(t*20)*.9;B.legR.rx=-B.legL.rx;B.armR.rx=.7;curl(B,4,[-.2,.6,.8,.8])}
   if(s.a==="windS"){B.body.rx=-.2;B.head.rx=-.2;curl(B,4,[-.1,.5,.5,.4]);B.tr1.s=1+.18*s.k;B.earL.ry=-.1;B.earR.ry=.1}
   if(s.a==="spray"){s.q=26;B.body.rx=.2;B.head.rx=-.15;curl(B,4,[-1.3+sin(t*34)*.05,-.15,.0,.0]);B.earL.ry=.9;B.earR.ry=-.9}}};

/* Little Wind-Borer: carries the order board, rings the bell, and tells everybody the plan */
MD.windborer={h:1.9,step:3.6,rim:"#fff0b8",chip:"petal",born:"rise",bones:()=>({
  legL:{at:[-.12,.42,0],parts:[seg([0,.04,0],[0,-.3,.02],.075,.055,R.teal),[box(.18,.1,.34),R.woodD,{p:[0,-.36,.07]}]]},legR:{at:[.12,.42,0],parts:[seg([0,.04,0],[0,-.3,.02],.075,.055,R.teal),[box(.18,.1,.34),R.woodD,{p:[0,-.36,.07]}]]},
  body:{at:[0,.4,0],parts:[[lat([[.42,-.12],[.44,-.06],[.34,.24],[.24,.5],[.1,.6]],12),R.must,{grad:.4}],[tor(.42,.04,5,16),R.cin,{p:[0,-.08,0],r:[PI/2,0,0]}],[tor(.33,.05,5,14),R.cinD,{p:[0,.24,0],r:[PI/2,0,0]}],...[.1,-.02,.36].map(y=>[sph(.035,5,4),R.brzL,{p:[0,y,.38-y*.3]}]),[box(.26,.3,.05),"#f2e6cb",{p:[-.2,.02,.36],r:[-.25,-.45,.1]}]]},
  head:{in:"body",at:[0,.78,.05],parts:[[sph(.3,10,8),R.teal,{s:[1.08,.9,1]}],[sph(.17,8,6),"#8cc0a6",{p:[0,-.12,.17],s:[1.3,.75,.8]}],[con(.075,.36,6),"#d9806a",{p:[0,-.02,.42],r:[PI/2-.1,0,0]}],[box(.2,.025,.04),R.ink,{p:[0,-.17,.3]}],[con(.03,.08,4),R.bone,{p:[.06,-.2,.31],r:[PI,0,0]}],[con(.03,.08,4),R.bone,{p:[-.06,-.2,.31],r:[PI,0,0]}],
    ...[-1,1].flatMap(q=>[[sph(.105,9,7),"#fbf3dc",{p:[q*.13,.06,.24]}],[sph(.05,6,5),R.ink,{p:[q*.13,.05,.33]}],[box(.16,.035,.05),R.tealD,{p:[q*.14,.19,.26],r:[0,0,-q*.25]}]]),
    [cyl(.27,.31,.14,10),R.cin,{p:[0,.2,-.03]}],[con(.25,.5,8),R.cinD,{p:[.0,.5,-.08],r:[-.25,0,0]}],[sph(.07,6,5),R.brzL,{p:[0,.74,-.15],glow:.6}],[box(.16,.12,.03),R.brzL,{p:[0,.21,.27]}]]},
  earL:{in:"head",at:[-.26,.02,0],parts:[[pz(pet(.6,.24,.06),1.35),R.teal],[pz(pet(.44,.14,.07),1.35),"#d9a08c",{p:[-.04,0,.02]}]]},earR:{in:"head",at:[.26,.02,0],parts:[[pz(pet(.6,.24,.06),-1.35),R.teal],[pz(pet(.44,.14,.07),-1.35),"#d9a08c",{p:[.04,0,.02]}]]},
  armL:{in:"body",at:[-.24,.46,.04],parts:[seg([0,.03,0],[-.05,-.34,.06],.085,.07,R.mustD),[sph(.075,6,5),R.teal,{p:[-.05,-.4,.08]}]]},
  bell:{in:"armL",at:[-.05,-.42,.1],parts:[seg([0,.12,0],[0,-.1,0],.03,.03,R.woodD),[lat([[.24,-.5],[.25,-.46],[.19,-.3],[.13,-.14],[0,-.1]],12),R.brzL,{glow:.2}],[sph(.06,6,5),R.brzD,{p:[0,-.5,0]}],[tor(.23,.03,5,14),R.brz,{p:[0,-.46,0],r:[PI/2,0,0]}]]},
  armR:{in:"body",at:[.24,.46,.04],parts:[seg([0,.03,0],[.05,-.34,.06],.085,.07,R.mustD),[sph(.075,6,5),R.teal,{p:[.05,-.4,.08]}]]},
  board:{in:"armR",at:[.05,-.42,.1],parts:[seg([0,-.55,0],[0,1.15,0],.035,.035,R.woodD),[box(.62,.86,.07),R.cinD,{p:[0,1.45,0]}],[box(.5,.72,.09),"#f2e6cb",{p:[0,1.45,0],glow:.15}],...[-.13,.02,.15].flatMap((x,i)=>[0,1,2].map(j=>[box(.075,.12,.02),R.ink,{p:[x,1.68-.2*j-.02*i,.05],r:[0,0,.1*(i-1)]}])),[box(.14,.14,.02),R.cin,{p:[.14,1.2,.055],glow:.5}],[pz(con(.16,.3,4),0),R.cin,{p:[0,2.0,0],s:[2,1,.5]}]]}}),
 sock:{weapon:["board",[0,1.45,0]],head:["head",[0,0,.3]],bell:["bell",[0,-.4,0]]},
 pose(B,s){const w=walk(B,s,1.1),t=s.t;B.body.rx=.08+.16*s.mv;B.body.rz=w*.1;B.head.ry=sin(t*1.7)*.3*(1-s.mv);B.head.rx=-.05+sin(t*3)*.05;B.earL.rz=sin(t*5)*.12+.25*s.mv;B.earR.rz=-sin(t*5)*.12-.25*s.mv;B.armR.rx=-.95;B.armR.rz=.25;B.board.rx=.9;B.board.rz=-.25;B.armL.rx=-.5+w*.4;B.armL.rz=-.35;B.bell.rz=w*.4+sin(t*3)*.15;B.bell.rx=.4;
   if(s.a==="cast"){B.rig.py+=abs(sin(t*9))*.18;B.armL.rx=-2.5;B.armL.rz=-.2;B.bell.rx=2.4;B.bell.rz=sin(t*24)*.9;B.armR.rx=-1.7;B.board.rx=1.7;B.board.rz=sin(t*4)*.1;B.head.rx=-.35+sin(t*16)*.1;B.earL.rz=-.4;B.earR.rz=.4}
   if(s.a==="wind"){B.body.ry=-.7;B.body.rx=-.15;B.armR.rx=-2.6;B.armR.rz=.6;B.board.rx=1.9;B.board.rz=0;B.head.ry=.5}
   if(s.a==="strike"){s.q=30;B.body.ry=.7;B.body.rx=.4;B.armR.rx=-1.2;B.armR.rz=-.3;B.board.rx=2.5;B.board.rz=0}
   if(s.a==="windW"){B.rig.py-=.1;B.body.ry=s.el*16;B.body.ryRaw=1;B.armL.rx=-1.4;B.armR.rx=-1.4;B.armL.rz=-1;B.armR.rz=1;B.board.rx=1.5;B.bell.rx=1.4}
   if(s.a==="flee"){s.q=26;B.body.rx=.5;B.armL.rx=-2.8;B.armR.rx=-2.8;B.board.rx=2.6;B.legL.rx=sin(t*30)*1.2;B.legR.rx=-sin(t*30)*1.2;B.earL.rz=.6;B.earR.rz=-.6}}};

/* a citizen of the eaten city. Still wears the hat of his office */
MD.bonecitizen={h:1.75,step:2.2,rim:"#e6f0ff",chip:"petal",born:"rise",die:"crumble",bones:()=>({
  legL:{at:[-.13,.72,0],parts:[seg([0,.03,0],[0,-.34,.04],.05,.04,R.bone),[sph(.065,6,4),R.bone,{p:[0,-.34,.04]}],seg([0,-.34,.04],[0,-.66,0],.045,.035,R.boneD),[box(.12,.07,.26),R.bone,{p:[0,-.68,.06]}]]},legR:{at:[.13,.72,0],parts:[seg([0,.03,0],[0,-.34,.04],.05,.04,R.bone),[sph(.065,6,4),R.bone,{p:[0,-.34,.04]}],seg([0,-.34,.04],[0,-.66,0],.045,.035,R.boneD),[box(.12,.07,.26),R.bone,{p:[0,-.68,.06]}]]},
  body:{at:[0,.72,0],parts:[[sph(.15,7,5),R.boneD,{p:[0,.02,0],s:[1.3,.7,.9]}],seg([0,0,0],[0,.5,-.03],.05,.05,R.bone),...[0,1,2,3].map(i=>[tor(.19-.02*abs(i-1.4),.03,5,11),R.bone,{p:[0,.2+.09*i,.03],r:[PI/2+.15,0,0],s:[1.15,.85,1]}]),
    [lat([[.34,-.34],[.32,-.1],[.24,.12]],10),"#4a5470",{grad:.5}],...path([[-.2,.56,-.06],[-.24,.3,-.12],[-.3,-.2,-.16]],.09,.14,"#3a4260"),[box(.16,.5,.04),"#7a2b24",{p:[.1,-.14,.31],r:[-.1,0,.1]}]]},
  head:{in:"body",at:[0,.72,.04],parts:[[sph(.2,9,7),R.bone,{s:[.95,1.02,1]}],[box(.17,.12,.15),R.bone,{p:[0,-.17,.08]}],...[-1,1].flatMap(q=>[[sph(.06,7,5),R.ink,{p:[q*.075,.0,.165]}],[sph(.026,5,4),"#9fd0ff",{p:[q*.075,.0,.215],glow:3}]]),...[-.05,0,.05].map(x=>[box(.03,.05,.02),R.ink,{p:[x,-.18,.16]}]),[cyl(.2,.2,.12,10),R.ink,{p:[0,.2,-.02]}],[box(.18,.2,.16),R.ink,{p:[0,.32,-.07]}],...[-1,1].map(q=>[box(.34,.07,.03),R.ink,{p:[q*.34,.2,-.06],r:[0,q*.1,q*.08]}])]},
  armL:{in:"body",at:[-.24,.48,0],parts:[seg([0,.03,0],[0,-.28,.03],.045,.035,R.bone),seg([0,-.28,.03],[0,-.54,.14],.035,.03,R.boneD),...[-.05,0,.05].map(x=>seg([x*.4,-.54,.14],[x*1.6,-.68,.22],.02,.01,R.bone))]},armR:{in:"body",at:[.24,.48,0],parts:[seg([0,.03,0],[0,-.28,.03],.045,.035,R.bone),seg([0,-.28,.03],[0,-.54,.14],.035,.03,R.boneD),...[-.05,0,.05].map(x=>seg([x*.4,-.54,.14],[x*1.6,-.68,.22],.02,.01,R.bone))]}}),
 sock:{head:["head",[0,0,.2]]},
 pose(B,s){const w=walk(B,s,.6),t=s.t;B.body.rx=.22;B.body.rz=w*.14+sin(t*1.7)*.05;B.head.rx=-.05;B.head.rz=sin(t*2.3)*.16;B.armL.rx=-1.35+sin(t*2.1)*.12;B.armR.rx=-1.35-sin(t*2.1)*.12;
   if(s.a==="wind"){B.rig.py-=.18*s.k;B.body.rx=-.1;B.armL.rx=-2.7;B.armR.rx=-2.7;B.head.rx=-.35}
   if(s.a==="strike"){s.q=30;B.body.rx=1.0;B.armL.rx=-1.2;B.armR.rx=-1.2;B.rig.py-=.3}}};
Object.assign(CC,{wolfrunner:[R.fur,R.furL,R.ban],warbanner:[R.ban,R.banD,R.wood],falcon:[R.fea,R.feaL,R.brzL],tuskguard:[R.hide,R.brz,R.ban],windborer:["#f2e6cb",R.must,R.cin],bonecitizen:[R.bone,R.boneD,"#4a5470"]});

/* ================= the three brothers: bodies ================= */
/* a temple gate lion that came off its pedestal: curls like carved clouds, a head as big as a cart, and a belly with room in it */
const lnLeg=f=>[seg([0,.14,0],[0,-.5,f?.1:-.12],f?.42:.46,.3,R.azu),seg([0,-.44,f?.1:-.12],[0,-.98,0],.29,.25,R.azu),[tor(.28,.07,6,12),R.goldL,{p:[0,-.72,.0],r:[PI/2,0,0]}],[sph(.36,9,7),R.azuL,{p:[0,-1.08,.12],s:[1.05,.7,1.2]}],...[-.2,0,.2].map(x=>[con(.07,.24,5),R.bone,{p:[x,-1.12,.5],r:[PI/2+.25,0,0]}]),...[-1,1].map(q=>[sph(.17,7,5),R.azuD,{p:[q*.26,-.62,-.14]}])];
const knob=(x,y,z,r,c,c2,yaw=0,pit=0)=>[[sph(r,8,6),c,{p:[x,y,z],grad:.25}],[tor(r*.58,r*.17,5,11,PI*1.6),c2,{p:[x+sin(yaw)*cos(pit)*r*.72,y+sin(pit)*r*.72,z+cos(yaw)*cos(pit)*r*.72],r:[-pit,yaw,0]}]];
MD.azlion={h:3.5,scale:1.12,step:1.15,boss:true,die:"boss",rim:"#cfe6ff",chip:"scale",region:RG,born:"grow",bones:()=>({
  fl:{at:[-.72,1.3,.72],parts:lnLeg(1)},fr:{at:[.72,1.3,.72],parts:lnLeg(1)},bl:{at:[-.66,1.3,-1.12],parts:lnLeg(0)},br:{at:[.66,1.3,-1.12],parts:lnLeg(0)},
  body:{at:[0,1.45,0],parts:[[sph(1,14,10),R.azu,{p:[0,.04,.3],s:[1.08,1,1.2],grad:.45}],[sph(.86,12,9),R.azu,{p:[0,.06,-.95],s:[1.06,.98,1],grad:.45}],[sph(.86,10,8),R.wht,{p:[0,-.24,.42],s:[.9,.8,1.1],grad:.2}],
    [lat([[1.12,-.42],[1.16,-.36],[1.14,.36],[1.1,.42]],18),R.cin,{p:[0,.1,-.42],r:[-PI/2,0,0],s:[.98,1,.98],grad:.35}],[tor(1.12,.075,6,24),R.goldL,{p:[0,.1,-.02],s:[1,1,1]}],[tor(1.1,.075,6,24),R.goldL,{p:[0,.1,-.84],s:[.98,1,1]}],...[-1,0,1].map(i=>[cyl(.2,.2,.07,8),i?R.goldL:R.jade,{p:[i*.62,1.16-.2*abs(i),-.42],r:[0,0,-i*.6],glow:.2}]),
    ...[[0,1.02,-1.35,.2],[-.3,.9,-1.5,.17],[.3,.9,-1.5,.17],[0,.72,-1.72,.19]].flatMap(([x,y,z,r])=>knob(x,y,z,r,R.azuD,R.goldL,PI,.9))]},
  gut:{in:"body",at:[0,-.22,-.15],parts:[[sph(.8,12,9),R.wht,{s:[1.02,.82,1.15],grad:.2}]]},
  mane:{in:"body",at:[0,.42,1.0],parts:[[sph(.95,12,9),R.azuD,{s:[1.12,1.1,.7],p:[0,.05,-.08]}],...around(13,(a,i)=>knob(sin(a)*1.12,cos(a)*1.08+.05,-.08,.32,i%2?R.azuD:"#24549a",R.azuL,sin(a)*1.0,cos(a)*.95),.12),...around(9,(a,i)=>knob(sin(a)*.95,cos(a)*.95+.1,-.52,.32,i%2?"#24549a":R.azuD,R.goldL,sin(a)*1.1,cos(a)*1.1),.3)]},
  bell:{in:"body",at:[0,-.72,1.42],parts:[[sph(.24,9,7),R.goldL,{glow:.25}],[box(.34,.05,.3),R.goldD,{p:[0,-.08,.04]}],[tor(.08,.03,5,8),R.goldD,{p:[0,.25,0]}]]},
  head:{in:"body",at:[0,.5,1.5],parts:[[sph(.78,13,10),R.azu,{s:[1.08,.94,.94]}],[sph(.5,11,8),R.wht,{p:[0,-.06,.6],s:[1.28,.66,.82],grad:.15}],[sph(.23,8,6),R.cin,{p:[0,.2,.98],s:[1.25,.75,.8]}],[sph(.34,9,7),R.azuL,{p:[0,.24,.62],s:[.8,.7,1]}],
    [sph(.5,9,7),"#3a0d12",{p:[0,-.3,.3],s:[1.12,.5,1]}],...[-.42,-.28,-.14,0,.14,.28,.42].map((x,i)=>[con(i===1||i===5?.1:.065,i===1||i===5?.42:.2,5),R.bone,{p:[x,-.36-(i===1||i===5?.08:0),.86-abs(x)*.42],r:[PI,0,0]}]),
    ...[-1,1].flatMap(q=>[[sph(.22,10,8),R.goldL,{p:[q*.42,.34,.62],glow:1.3}],[sph(.1,7,6),R.ink,{p:[q*.45,.38,.81]}],...path([[q*.14,.52,.72],[q*.44,.74,.58],[q*.8,.8,.38],[q*.98,1.12,.16]],.12,.04,R.goldL,{glow:.15},7),[pz(con(.2,.4,5),-q*.5),R.azu,{p:[q*.66,.72,-.08]}],...path([[q*.42,-.06,.86],[q*.78,-.1,.96],[q*1.0,.12,.86]],.045,.015,R.goldL)]),
    [cyl(.17,.17,.07,8),R.goldL,{p:[0,.72,.52],r:[.75,0,0],glow:.5}],...knob(0,.94,.1,.3,R.azuD,R.goldL,0,1.1)]},
  jaw:{in:"head",at:[0,-.34,.12],parts:[[sph(.5,10,7),R.wht,{p:[0,-.08,.4],s:[1.1,.38,1.02]}],[sph(.42,9,6),"#7d1f26",{p:[0,.05,.42],s:[1.08,.22,1],glow:.35}],[sph(.24,8,6),"#e0726a",{p:[0,.12,.5],s:[.95,.3,1.5],glow:.5}],...[-.36,-.18,0,.18,.36].map((x,i)=>[con(i===0||i===4?.095:.06,i===0||i===4?.36:.18,5),R.bone,{p:[x,.14+(i===0||i===4?.06:0),.78-abs(x)*.5]}]),...[-.22,0,.22].map((x,i)=>[con(.13,.5+.1*(i%2),5),R.azuD,{p:[x,-.36,.5],r:[PI-.25,0,0]}])]},
  tail:{in:"body",at:[0,.42,-1.72],parts:[...path([[0,0,.05],[0,.42,-.3],[0,.95,-.2]],.16,.13,R.azu),...knob(0,1.2,-.1,.36,R.azuD,R.goldL,PI,.5),...[-1,1].flatMap(q=>knob(q*.34,1.0,-.12,.26,"#24549a",R.goldL,PI,.4)),[con(.24,.7,6),R.azuL,{p:[0,1.66,-.06]}]]}}),
 sock:{weapon:["head",[0,-.1,.9]],head:["head",[0,0,.6]],mouth:["head",[0,-.3,.8]],gut:["gut",[0,0,0]]},
 pose(B,s,e){const m=s.mv,w=sin(s.w),v=sin(s.w+.7),t=s.t,full=e.full?1:0;B.fl.rx=-w*.7*m;B.br.rx=-v*.65*m;B.fr.rx=w*.7*m;B.bl.rx=v*.65*m;B.body.py=abs(w)*.08*m+sin(t*1.5)*.03;B.body.rz=w*.05*m;B.body.rx=-cos(s.w*2)*.03*m;B.head.rx=-.14+sin(t*1.2)*.04;B.head.ry=sin(t*.7)*.16;B.head.rz=sin(t*.9)*.05;B.jaw.rx=.2+Math.max(0,sin(t*2.2))*.1;B.tail.rz=sin(t*2.3)*.35;B.mane.s=1+sin(t*1.5)*.015;B.bell.rz=sin(t*3)*.15;
   if(full){const b=e.bump||0;B.gut.s=1.32+.34*b;B.gut.py=-.18;B.body.py-=.2;B.gut.px=sin(t*19)*.05;B.jaw.rx=.02;B.head.rx=-.12+sin(t*21)*.05+b*-.3;B.head.rz=sin(t*13)*.12;B.fl.rx=-.35;B.fr.rx=.0;B.fl.rz=-.25;B.fr.rz=.25;B.bl.rz=-.25;B.br.rz=.25}
   if(s.a==="windP"){B.body.rx=-.22;B.body.ry=-.25;B.fr.rx=-1.9;B.fr.py=.55;B.fr.rz=.35;B.head.ry=.35;B.head.rx=-.15;B.jaw.rx=.5;B.tail.rx=-.4}
   if(s.a==="strikeP"){s.q=32;B.body.rx=.14;B.body.ry=.4;B.fr.rx=-.5;B.fr.rz=-.55;B.head.ry=-.3;B.head.rx=.2;B.jaw.rx=.25}
   if(s.a==="windQ"){B.body.rx=-.22;B.body.ry=.25;B.fl.rx=-1.9;B.fl.py=.55;B.fl.rz=-.35;B.head.ry=-.35;B.head.rx=-.15;B.jaw.rx=.5;B.tail.rx=-.4}
   if(s.a==="strikeQ"){s.q=32;B.body.rx=.14;B.body.ry=-.4;B.fl.rx=-.5;B.fl.rz=.55;B.head.ry=.3;B.head.rx=.2;B.jaw.rx=.25}
   if(s.a==="raise"||s.a==="windB"){B.body.rx=-.5;B.body.py=.5;B.fl.rx=-1.1;B.fr.rx=-.9;B.fl.py=.75;B.fr.py=.75;B.fl.pz=B.fr.pz=-.25;B.bl.rx=.12;B.br.rx=.12;B.head.rx=-.1;B.jaw.rx=.6}
   if(s.a==="slam"){s.q=36;B.body.rx=.14;B.body.py=-.28;B.head.rx=.3;B.fl.rx=-.25;B.fr.rx=-.25;B.fl.rz=-.2;B.fr.rz=.2;B.jaw.rx=.2}
   if(s.a==="windR"){B.body.rx=-.12;B.body.pz=-.35;B.body.py=-.2;B.head.rx=.45;B.jaw.rx=.02;B.body.s=1+.07*s.k;B.mane.s=1-.1*s.k;B.fl.rx=-.35;B.fr.rx=-.35}
   if(s.a==="roar"){s.q=26;B.body.rx=-.06;B.body.pz=.15;B.head.rx=-.55+sin(t*44)*.04;B.jaw.rx=.95+sin(t*40)*.05;B.mane.s=1.18+sin(t*36)*.03;B.fl.rx=-.3;B.fr.rx=-.3;B.tail.rx=.4}
   if(s.a==="windC"){B.body.rx=.16;B.body.py=-.35;B.head.rx=-.2;B.fl.rx=-.7;B.fr.rx=-.7;B.bl.rx=.6;B.br.rx=.6;B.rig.pz=-.3+sin(t*30)*.02;B.tail.rz=sin(t*16)*.6;B.jaw.rx=.4}
   if(s.a==="leap"){s.q=22;B.rig.py+=sin(Math.min(1,s.k)*PI)*2.5;B.body.rx=-.35+s.k*.8;B.fl.rx=-1.5;B.fr.rx=-1.4;B.bl.rx=1.1;B.br.rx=1.0;B.head.rx=-.3;B.jaw.rx=.85;B.tail.rx=.7}
   if(s.a==="inhale"){const k=Math.min(1,s.el/.6);B.body.rx=.06;B.body.py=-.32*k;B.head.rx=-.48*k+sin(t*38)*.03;B.head.py=-.1*k;B.jaw.rx=1.15*k+sin(t*30)*.06;B.head.s=1+.2*k;B.mane.s=1.05+sin(t*26)*.02;B.fl.rx=-.6;B.fr.rx=-.6;B.fl.rz=-.2;B.fr.rz=.2;B.gut.s=1+.1*sin(t*10);B.tail.rx=-.5}
   if(s.a==="snap"){s.q=36;B.head.rx=-.35;B.jaw.rx=.0;B.head.pz=.3;B.body.pz=.25;B.head.s=1.08}
   if(s.a==="spit"){s.q=30;B.body.rx=-.05;B.head.rx=-.15;B.jaw.rx=1.05-.6*s.k;B.head.pz=.3*(1-s.k);B.gut.s=.85;B.mane.s=1.1}
   if(s.a==="shake"){s.q=20;B.head.rz=sin(t*26)*.35;B.mane.rz=sin(t*26-.5)*.4;B.mane.s=1.14;B.body.rz=sin(t*26+.5)*.08;B.head.rx=.15}
   if(s.a==="stagger"){B.body.py=-.5;B.body.rz=sin(t*2.4)*.1;B.fl.rx=-1;B.fr.rx=-1;B.bl.rx=.8;B.br.rx=.8;B.fl.py=B.fr.py=-.2;B.head.rx=.5;B.head.rz=sin(t*3)*.22;B.jaw.rx=.5;B.gut.s=1.05}
   if(s.a==="mourn"){B.body.rx=-.1;B.head.rx=-.7;B.jaw.rx=.7}}};

/* the mount of a holy master, run off with the saddle still on. Six tusks, a soft voice, and nobody in the lotus seat */
const elLeg=()=>[[cyl(.5,.42,.9,11),R.wht,{p:[0,-.4,0],grad:.4}],[cyl(.46,.52,.24,11),R.whtD,{p:[0,-.94,.02]}],...[-.27,0,.27].map(x=>[sph(.12,7,5),"#e7cfa8",{p:[x,-.95,.45],s:[1,1,.6]}]),[tor(.46,.075,6,14),R.goldL,{p:[0,-.62,0],r:[PI/2,0,0]}],...around(7,a=>[sph(.06,5,4),R.goldL,{p:[sin(a)*.5,-.74,cos(a)*.5]}])];
const elArm=()=>[seg([0,.06,0],[0,-.66,.06],.34,.26,R.wht,{},8),seg([0,-.6,.06],[0,-1.2,.24],.27,.23,R.wht,{},8),[tor(.28,.07,6,13),R.goldL,{p:[0,-.98,.16],r:[PI/2-.3,0,0]}],[tor(.31,.06,6,13),R.jade,{p:[0,-.36,.03],r:[PI/2,0,0]}],[sph(.28,9,7),R.whtD,{p:[0,-1.34,.28]}]];
MD.wheleph={h:4.8,step:1.35,boss:true,die:"boss",rim:"#fff2d6",chip:"clay",region:RG,born:"drop",bones:()=>{const o={
  legL:{at:[-.56,1.1,0],parts:elLeg()},legR:{at:[.56,1.1,0],parts:elLeg()},
  body:{at:[0,1.1,0],parts:[[sph(1.12,15,11),R.wht,{p:[0,.72,.04],s:[1.02,1.04,.92],grad:.4}],[lat([[1.05,.0],[1.16,.1],[1.12,.5],[1.0,.62]],18),R.jadeD,{grad:.35,p:[0,.1,.02],s:[1,1,.92]}],[tor(1.13,.09,6,24),R.goldL,{p:[0,.2,.02],r:[PI/2,0,0],s:[1,.93,1]}],[tor(1.05,.07,6,24),R.goldL,{p:[0,.7,.02],r:[PI/2,0,0],s:[1,.93,1]}],
    ...around(11,(a,i)=>[px(box(.56,.8,.09),-.2),i%2?R.jade:R.jadeD,{p:[sin(a)*1.06,-.22,cos(a)*.98],r:[0,a,0],grad:.5}]),...around(11,a=>[px(box(.56,.1,.12),-.2),R.goldL,{p:[sin(a)*1.14,-.58,cos(a)*1.06],r:[0,a,0]}]),...around(9,(a,i)=>[sph(.13,7,6),i%2?R.cin:R.goldL,{p:[sin(a)*.72,1.62-cos(a)*.3,.1+cos(a)*.72],glow:.2}]),
    [cyl(.3,.3,.1,14),R.goldL,{p:[0,.52,1.06],r:[PI/2-.1,0,0]}],[sph(.18,8,6),R.cin,{p:[0,.52,1.12],glow:.5}]]},
  seat:{in:"body",at:[0,1.5,-.72],parts:[[cyl(.62,.5,.2,14),R.goldD,{p:[0,.0,0]}],...around(10,(a,i)=>[px(pet(.66,.42,.14),.62),i%2?"#f29aa6":"#e0677c",{p:[sin(a)*.46,.02,cos(a)*.46],r:[0,a,0],grad:.4}]),...around(8,(a,i)=>[px(pet(.46,.34,.12),.2),"#f7b9c0",{p:[sin(a)*.34,.1,cos(a)*.34],r:[0,a+.3,0],grad:.4}]),[cyl(.36,.36,.08,12),R.goldL,{p:[0,.2,0],glow:.2}],...[-1,1].map(q=>seg([q*.5,-.1,.1],[q*.95,-.9,.5],.07,.07,R.cinD))]},
  head:{in:"body",at:[0,1.98,.5],parts:[[sph(.72,13,10),R.wht,{s:[1,.98,.95]}],[sph(.34,9,7),R.wht,{p:[-.28,.5,.12]}],[sph(.34,9,7),R.wht,{p:[.28,.5,.12]}],[cyl(.3,.46,.42,10),R.wht,{p:[0,-.14,.6],r:[PI/2+.5,0,0]}],
    [tor(.66,.07,6,20),R.goldL,{p:[0,.36,.0],r:[PI/2-.25,0,0]}],[box(.34,.5,.1),R.cin,{p:[0,.36,.68],r:[-.45,0,0]}],[cyl(.13,.13,.06,10),R.goldL,{p:[0,.38,.76],r:[PI/2-.45,0,0],glow:.8}],...[-1,0,1].map(i=>[px(pet(.52-.1*abs(i),.24,.09),-.1),i?R.goldL:R.cin,{p:[i*.24,.72,-.02],r:[0,0,-i*.4],grad:.3}]),
    ...[-1,1].flatMap(q=>[[sph(.1,8,6),R.goldL,{p:[q*.42,.14,.55],glow:1.5}],[sph(.05,6,5),R.ink,{p:[q*.44,.15,.635]}],[box(.34,.07,.1),R.whtD,{p:[q*.42,.23,.54],r:[.1,0,-q*.22]}],
      ...path([[q*.24,-.36,.56],[q*.34,-.66,.92],[q*.38,-.6,1.36],[q*.34,-.28,1.62]],.12,.03,"#f0e3c2",{},8),...path([[q*.4,-.28,.5],[q*.62,-.5,.78],[q*.76,-.44,1.14],[q*.78,-.18,1.36]],.105,.028,"#f0e3c2",{},8),...path([[q*.5,-.16,.38],[q*.84,-.3,.58],[q*1.08,-.24,.86],[q*1.14,-.0,1.04]],.09,.025,"#f0e3c2",{},8),[tor(.12,.04,5,11),R.goldL,{p:[q*.33,-.62,.86],r:[.7,0,0]}],[tor(.105,.035,5,11),R.goldL,{p:[q*.6,-.47,.74],r:[.7,q*.4,0]}]])]},
  earL:{in:"head",at:[-.58,.14,-.02],parts:[[sph(.8,11,8),R.wht,{p:[-.66,-.12,-.03],s:[1,1.12,.12]}],[sph(.58,9,7),"#eab3ac",{p:[-.62,-.12,.05],s:[1,1.1,.09]}],[tor(.1,.03,5,10),R.goldL,{p:[-1.14,-.72,.04]}]]},
  earR:{in:"head",at:[.58,.14,-.02],parts:[[sph(.8,11,8),R.wht,{p:[.66,-.12,-.03],s:[1,1.12,.12]}],[sph(.58,9,7),"#eab3ac",{p:[.62,-.12,.05],s:[1,1.1,.09]}],[tor(.1,.03,5,10),R.goldL,{p:[1.14,-.72,.04]}]]},
  armL:{in:"body",at:[-1.12,1.34,.1],parts:elArm()},armR:{in:"body",at:[1.12,1.34,.1],parts:elArm()},
  lance:{in:"armR",at:[.02,-1.34,.32],parts:[seg([0,-1.7,0],[0,2.1,0],.08,.08,R.cinD,{},8),...[-1.6,-.2,.3,2.0].map(y=>[tor(.11,.04,5,10),R.goldL,{p:[0,y,0],r:[PI/2,0,0]}]),[leafBlade(1.0,.24),"#e8eef2",{p:[0,2.1,0],s:[1,1,1.4]}],...around(8,a=>seg([0,2.05,0],[sin(a)*.22,1.62,cos(a)*.22],.05,.02,R.cin))]}};
  return trunk(o,"head",[0,-.26,.78],5,.44,.28,.12,R.wht,R.whtD,[[sph(.16,8,6),"#e8a49c",{p:[0,-.46,0]}]])},
 sock:{weapon:["lance",[0,2.4,0]],head:["head",[0,0,.6]],trunk:["tr5",[0,-.5,0]]},
 pose(B,s,e){const w=walk(B,s,.55),t=s.t,sad=e.phase>1;B.rig.py+=abs(cos(s.w))*.05*s.mv;B.body.rx=.06+.07*s.mv;B.body.rz=w*.1;B.body.py=sin(t*1.3)*.03;B.head.rx=.05+sin(t*1.1)*.04;B.head.ry=sin(t*.6)*.14;const f=sin(t*(sad?3.4:1.7))*.2;B.earL.ry=.4+f;B.earR.ry=-.4-f;curl(B,5,[-.35+sin(t*.9)*.06,-.05,.18+sin(t*1.3)*.1,.3+sin(t*1.3+.6)*.14,.4]);B.tr1.rz=sin(t*1.0)*.14;B.tr3.rz=sin(t*1.0+.8)*.12;
   B.armR.rx=-.7-w*.2;B.armR.rz=.32;B.lance.rx=.65;B.lance.rz=-.32;B.armL.rx=-.3+w*.4;B.armL.rz=-.3;
   if(s.a==="wind"){B.body.ry=-.75;B.body.rx=-.05;B.armR.rx=.9;B.armR.rz=.35;B.lance.rx=.7;B.lance.rz=0;B.armL.rx=-1.6;B.head.ry=.7;B.legL.rx=-.5;B.legR.rx=.35}
   if(s.a==="strike"){s.q=34;B.body.ry=.6;B.body.rx=.38;B.armR.rx=-1.55;B.armR.rz=-.2;B.lance.rx=3.05;B.lance.rz=0;B.armL.rx=.5;B.rig.pz=.5*swing(s.k);B.legL.rx=.5;B.legR.rx=-.6}
   if(s.a==="windF"){B.body.rx=-.16;B.legR.rx=-1.25;B.legR.py=.6;B.armL.rz=-1;B.armR.rz=.9;B.lance.rx=.4;curl(B,5,[-1.5,-.4,-.3,-.2,-.1]);B.rig.rz=-.06}
   if(s.a==="stomp"){s.q=38;B.body.rx=.22;B.legR.rx=-.25;B.rig.py-=.16;B.armL.rz=-.7;B.armR.rz=.6;curl(B,5,[-.2,.2,.3,.3,.3])}
   if(s.a==="windE"){B.body.rx=-.16;B.legL.rx=-1.25;B.legL.py=.6;B.armL.rz=-1;B.armR.rz=.9;B.lance.rx=.4;curl(B,5,[-1.5,-.4,-.3,-.2,-.1]);B.rig.rz=.06}
   if(s.a==="stompE"){s.q=38;B.body.rx=.22;B.legL.rx=-.25;B.rig.py-=.16;B.armL.rz=-.7;B.armR.rz=.6;curl(B,5,[-.2,.2,.3,.3,.3])}
   if(s.a==="raise"){B.body.rx=-.3;B.armR.rx=-2.7;B.armL.rx=-2.7;B.armR.rz=.35;B.armL.rz=-.35;B.lance.rx=2.7;B.lance.rz=0;B.head.rx=-.3;curl(B,5,[-2.2,-.5,-.3,-.2,.1]);B.earL.ry=.95;B.earR.ry=-.95;B.rig.py+=.18}
   if(s.a==="slam"){s.q=38;B.body.rx=.55;B.rig.py-=.24;B.legL.rx=-.55;B.legR.rx=.35;B.armR.rx=-1.0;B.armL.rx=-1.0;B.lance.rx=1.5;curl(B,5,[-.1,.3,.4,.4,.4])}
   if(s.a==="windT"){B.body.rx=-.05;B.head.rx=.28;curl(B,5,[-.5+sin(t*18)*.05,.9,1.15,1.3,1.4]);B.earL.ry=1;B.earR.ry=-1;B.armL.rx=-.9;B.armL.rz=-.7}
   if(s.a==="grab"){s.q=36;B.body.rx=.45;B.head.rx=-.12;for(let i=1;i<6;i++){B["tr"+i].rx=i===1?-1.2:-.04;if(i>1)B["tr"+i].py=-.5}}
   if(s.a==="hold"){s.q=16;B.body.rx=-.2;B.head.rx=-.3;curl(B,5,[-1.95+sin(t*16)*.1,-.25,.1,.4,.8]);B.tr1.rz=sin(t*11)*.28;B.tr3.rz=-sin(t*11)*.2;B.earL.ry=.8+sin(t*14)*.2;B.earR.ry=-.8-sin(t*14)*.2;B.armL.rx=-1.2;B.armL.rz=-.6}
   if(s.a==="toss"){s.q=28;B.body.rx=.4;B.head.rx=.15;curl(B,5,[-.95,-.1,0,.05,.1])}
   if(s.a==="lean"){B.body.rx=.5;B.head.rx=.35;B.rig.pz=-.5+sin(t*30)*.03;B.legR.rx=sin(t*11)*.45;B.armR.rx=.6;B.armL.rx=.6;B.lance.rx=1.1;curl(B,5,[-.1,.7,.9,1,1]);B.earL.ry=1.05;B.earR.ry=-1.05}
   if(s.a==="rush"){s.q=26;B.body.rx=.75;B.head.rx=.15;B.legL.rx=sin(t*19)*.95;B.legR.rx=-B.legL.rx;B.armR.rx=.9;B.armL.rx=.9;B.lance.rx=1.0;curl(B,5,[-.1,.7,.9,1,1]);B.earL.ry=-.35;B.earR.ry=.35;B.seat.rx=sin(t*19)*.08}
   if(s.a==="windS"){B.body.rx=-.12;B.head.rx=.0;curl(B,5,[.05,.2,.2,.1,0]);B.tr1.s=1+.22*s.k;B.body.s=1+.05*s.k}
   if(s.a==="spout"){s.q=20;B.body.rx=.12;B.head.rx=-.1;curl(B,5,[-1.35+sin(t*32)*.03,-.12,0,0,0]);B.earL.ry=.9;B.earR.ry=-.9;B.armL.rx=-1.3;B.armL.rz=-.5}
   if(s.a==="stagger"){B.body.rx=.5;B.rig.py-=.4;B.legL.rx=-1.0;B.legR.rx=.7;B.head.rx=.4;B.head.rz=sin(t*2.8)*.16;B.armL.rx=-1;B.armR.rx=-.7;B.lance.rx=1.1;curl(B,5,[.0,.2,.2,.2,.2]);B.earL.ry=-.1;B.earR.ry=.1}
   if(s.a==="fallin"){s.q=60;const k=Math.min(1,s.k);B.rig.py+=(1-k*k)*15;B.armL.rz=-1.2;B.armR.rz=1.1;B.legL.rx=-.6;B.legR.rx=-.4;B.earL.ry=-.2;B.earR.ry=.2;curl(B,5,[-2.4,-.4,-.3,-.2,-.2])}
   if(s.a==="mourn"){B.body.rx=.3;B.head.rx=.45;B.armL.rx=-.6;curl(B,5,[-.1,.0,.0,.1,.1]);B.earL.ry=-.2;B.earR.ry=.2}}};

/* the third brother. First as a prince in gold with folded wings, then as what flies ninety thousand miles in one beat */
const OG={f:"#e29a2a",fl:"#ffcf62",fd:"#9a5a17",tip:"#5a2c16",dk:"#2c2a3a",dkL:"#4a475c",red:"#c23321",beak:"#ffb733",skin:"#f4d9a0"};
/* a raised wing: feathers hang from the arm, in the x,y plane */
const upWing=(q,L,l0,l1,n)=>{const l=[seg([0,0,0],[q*L,L*.42,-.06],.15,.09,OG.fd)];for(let i=0;i<n;i++){const k=i/(n-1);l.push([pz(pet(lerp(l0,l1,k),.34,.06),PI+q*(.1+.32*k)),i%2?OG.f:OG.fl,{p:[q*L*k,L*.42*k,-.08-.012*i],grad:.35}],[pz(pet(.36,.26,.05),PI+q*(.1+.32*k)),OG.tip,{p:[q*(L*k+sin(.1+.32*k)*(lerp(l0,l1,k)-.34)),L*.42*k-cos(.1+.32*k)*(lerp(l0,l1,k)-.34),-.07-.012*i],grad:.2}])}
  for(let i=0;i<n-1;i++){const k=(i+.5)/(n-1);l.push([pz(pet(.6,.34,.08),PI+q*(.1+.25*k)),OG.fl,{p:[q*L*k,L*.42*k+.05,.02],grad:.3,glow:.12}])}return l};
const upTip=(q,L,l1,n)=>{const l=[seg([0,0,0],[q*L,L*.2,-.04],.09,.04,OG.fd)];for(let i=0;i<n;i++){const k=i/(n-1),a=.42+1.25*k,len=l1*(1-.12*k);l.push([pz(pet(len,.3,.055),PI+q*a),i%2?OG.fl:OG.f,{p:[q*L*k,L*.2*k,-.07-.012*i],grad:.4}],[pz(pet(.42,.24,.05),PI+q*a),OG.tip,{p:[q*(L*k+sin(a)*(len-.4)),L*.2*k-cos(a)*(len-.4),-.06-.012*i],grad:.2}])}for(let i=0;i<4;i++)l.push([pz(pet(.5,.28,.07),PI+q*(.45+.3*i)),OG.fl,{p:[q*L*i/4,L*.05*i,.02],grad:.3,glow:.12}]);return l};
const rcLeg=()=>[seg([0,.05,0],[0,-.5,.08],.2,.13,OG.dk),[tor(.15,.045,5,11),R.goldL,{p:[0,-.44,.07],r:[PI/2,0,0]}],seg([0,-.46,.08],[0,-1.02,-.04],.075,.06,OG.beak),...[-.6,0,.6].map(a=>seg([0,-1.02,-.04],[sin(a)*.3,-1.12,.28*cos(a)],.055,.02,OG.beak)),seg([0,-1.02,-.04],[0,-1.1,-.22],.05,.02,OG.beak)];
const rcArm=()=>[[sph(.24,9,7),R.goldL,{p:[0,.0,0],s:[1.1,.9,1.1]}],seg([0,.0,0],[0,-.44,.05],.15,.12,OG.dkL),seg([0,-.4,.05],[0,-.84,.18],.13,.1,R.gold),[tor(.13,.04,5,10),OG.red,{p:[0,-.48,.07],r:[PI/2-.2,0,0]}],[sph(.12,7,6),OG.skin,{p:[0,-.92,.21]}]];
const birdHead=(k=1)=>[[sph(.36*k,12,9),OG.fl,{s:[.92,.95,1.05]}],[sph(.34*k,10,8),OG.f,{p:[0,.07*k,-.08*k],s:[.98,.86,1]}],[con(.17*k,.52*k,7),OG.beak,{p:[0,-.02*k,.48*k],r:[PI/2+.14,0,0],s:[1,1,1.1],glow:.15}],[con(.085*k,.26*k,6),OG.beak,{p:[0,-.16*k,.68*k],r:[2.5,0,0]}],
  ...[-1,1].flatMap(q=>[[sph(.1*k,8,6),"#fff6c8",{p:[q*.24*k,.1*k,.2*k],glow:2.6}],[sph(.045*k,6,5),R.ink,{p:[q*.3*k,.12*k,.26*k]}],[box(.26*k,.07*k,.14*k),OG.tip,{p:[q*.2*k,.18*k,.2*k],r:[.05,0,q*.42]}],...path([[q*.26*k,.0,.16*k],[q*.36*k,-.1*k,-.06*k],[q*.42*k,-.06*k,-.3*k]],.045*k,.012*k,OG.red)]),
  ...[-.7,-.35,0,.35,.7].map((a,i)=>[px(pet((.86-.14*abs(i-2))*k,.17*k,.06*k),-.75),i%2?OG.fl:OG.red,{p:[sin(a)*.16*k,.24*k,-.1*k],r:[0,a,0],grad:.35,glow:.1}]),[tor(.3*k,.045*k,6,16),R.goldL,{p:[0,.2*k,.02*k],r:[PI/2-.3,0,0]}],[sph(.075*k,7,5),OG.red,{p:[0,.27*k,.3*k],glow:.9}]];
MD.roc1={h:3.5,scale:1.12,step:1.9,boss:true,die:"boss",rim:"#fff0b8",chip:"gold",region:RG,born:"drop",bones:()=>({
  legL:{at:[-.24,1.14,0],parts:rcLeg()},legR:{at:[.24,1.14,0],parts:rcLeg()},
  body:{at:[0,1.12,0],parts:[[lat([[.3,-.12],[.44,.0],[.36,.36],[.46,.78],[.42,1.0],[.16,1.14]],13),OG.dk,{grad:.4}],[sph(.3,9,7),R.goldL,{p:[-.18,.76,.26],s:[1,.95,.55]}],[sph(.3,9,7),R.goldL,{p:[.18,.76,.26],s:[1,.95,.55]}],[tor(.4,.065,6,16),R.goldL,{p:[0,.18,0],r:[PI/2,0,0]}],[cyl(.17,.17,.07,10),OG.red,{p:[0,.2,.4],r:[PI/2,0,0],glow:.5}],
    ...around(10,(a,i)=>[px(pet(.86,.32,.08),PI-.2),i%2?OG.red:"#8a2016",{p:[sin(a)*.36,.12,cos(a)*.34],r:[0,a,0],grad:.45}]),...around(10,(a,i)=>[px(pet(.44,.22,.07),PI-.3),OG.fl,{p:[sin(a+.3)*.4,.14,cos(a+.3)*.38],r:[0,a+.3,0],grad:.3}]),...around(12,(a,i)=>[px(pet(.36,.2,.06),PI-.95),i%2?OG.fl:OG.f,{p:[sin(a)*.2,1.12,cos(a)*.2],r:[0,a,0],grad:.3}])]},
  head:{in:"body",at:[0,1.38,.08],parts:birdHead(1.05)},
  wingL:{in:"body",at:[-.26,.86,-.26],parts:upWing(-1,1.25,1.25,1.7,7)},wtL:{in:"wingL",at:[-1.25,.52,-.06],parts:upTip(-1,1.0,1.95,8)},
  wingR:{in:"body",at:[.26,.86,-.26],parts:upWing(1,1.25,1.25,1.7,7)},wtR:{in:"wingR",at:[1.25,.52,-.06],parts:upTip(1,1.0,1.95,8)},
  tail:{in:"body",at:[0,.0,-.3],parts:grp(fan(7,1.55,-.5,.5,.26,OG.f,OG.fl,{taper:.15,t:.06}),[0,0,0],[-2.45,0,0])},
  armL:{in:"body",at:[-.56,.86,.04],parts:rcArm()},armR:{in:"body",at:[.56,.86,.04],parts:rcArm()},
  hal:{in:"armR",at:[.0,-.92,.24],parts:[seg([0,-1.5,0],[0,1.6,0],.055,.055,OG.red,{},8),...[-1.42,-.1,.3,1.5].map(y=>[tor(.085,.03,5,10),R.goldL,{p:[0,y,0],r:[PI/2,0,0]}]),[leafBlade(.86,.17),"#eef3f4",{p:[0,1.6,0],s:[1,1,1.5]}],...[-1,1].flatMap(q=>[[pz(tor(.32,.075,5,12,PI*.95),q>0?PI/2:-PI/2),"#eef3f4",{p:[q*.58,1.7,0],s:[1,1,.5]}],seg([0,1.66,0],[q*.4,1.66,0],.035,.035,R.goldL)]),...around(7,a=>seg([0,1.5,0],[sin(a)*.17,1.12,cos(a)*.17],.04,.015,OG.red))]}}),
 sock:{weapon:["hal",[0,2,0]],head:["head",[0,0,.4]]},
 pose(B,s,e){const w=walk(B,s,.9),t=s.t,m=s.mv,br=sin(t*2.1);B.body.rx=.06+.26*m;B.body.ry=-.14+w*.08;B.body.py=abs(br)*.03;B.head.rx=-.02-.18*m+br*.03;B.head.ry=.14+sin(t*1.3)*.16;B.head.rz=sin(t*2.7)>.86?.22:0;
   const W=(a,b,y)=>{B.wingL.rz=a;B.wingR.rz=-a;B.wtL.rz=b;B.wtR.rz=-b;B.wingL.ry=y;B.wingR.ry=-y};W(-.42+br*.05,-.75+br*.06,.35);if(m>.2)W(-.2+sin(t*9)*.2,-.4+sin(t*9-.6)*.25,.55);B.tail.rx=.15*m+br*.03;
   B.armR.rx=-.7-w*.2;B.armR.rz=.3;B.hal.rx=.68;B.hal.rz=-.3;B.armL.rx=-.2+w*.4;B.armL.rz=-.35;
   if(s.a==="wind"){B.body.ry=-1;B.armR.rx=-1.9;B.armR.rz=1.1;B.hal.rx=.9;B.hal.rz=0;B.armL.rx=-1.4;B.head.ry=.85;W(.15,-.1,.2)}
   if(s.a==="strike"){s.q=36;B.body.ry=1.1;B.body.rx=.3;B.armR.rx=-1.4;B.armR.rz=-.45;B.hal.rx=2.9;B.hal.rz=0;B.armL.rx=.4;B.rig.pz=.3*swing(s.k);W(-.5,-.5,.6)}
   if(s.a==="wind2"){B.body.ry=1.05;B.armR.rx=-1.4;B.armR.rz=-1;B.hal.rx=2.4;B.hal.rz=0;B.head.ry=-.8;W(.15,-.1,.2)}
   if(s.a==="strike2"){s.q=36;B.body.ry=-1;B.body.rx=.28;B.armR.rx=-1.45;B.armR.rz=1.05;B.hal.rx=2.9;B.hal.rz=0;W(-.5,-.5,.6)}
   if(s.a==="wind3"){B.body.ry=-.7;B.body.rx=-.08;B.armR.rx=.7;B.hal.rx=.9;B.hal.rz=0;B.armL.rx=-1.6;B.head.ry=.6;B.legL.rx=-.4;B.legR.rx=.4;W(.35,.1,.0)}
   if(s.a==="strike3"){s.q=36;B.body.ry=.55;B.body.rx=.45;B.armR.rx=-1.55;B.armR.rz=-.15;B.hal.rx=3.1;B.hal.rz=0;B.rig.pz=.6*swing(s.k);B.legL.rx=.5;B.legR.rx=-.7;W(-.7,-.6,.9)}
   if(s.a==="lean"){B.rig.py-=.2;B.body.rx=.62;B.head.rx=-.5;B.armR.rx=.5;B.hal.rx=1.3;B.armL.rx=.7;W(.5+.2*s.k,.25,-.2);B.legL.rx=-.6;B.legR.rx=.5}
   if(s.a==="rush"){s.q=34;B.rig.py+=.5;B.body.rx=1.35;B.head.rx=-.9;B.armR.rx=-2.7;B.hal.rx=3.2;B.hal.rz=0;W(-.55,-.35,1.15);B.legL.rx=.7;B.legR.rx=.6;B.tail.rx=-.9}
   if(s.a==="raise"){B.rig.py+=.45;B.body.rx=-.14;B.head.rx=-.3;B.armR.rx=-2.8;B.hal.rx=2.8;B.hal.rz=0;B.armL.rx=-2.3;B.armL.rz=-.5;W(.62+sin(t*7)*.08,.45,.05);B.legL.rx=.3;B.legR.rx=.2}
   if(s.a==="slam"){s.q=36;B.rig.py-=.2;B.body.rx=.6;B.armR.rx=-1.2;B.hal.rx=2.3;B.hal.rz=0;W(-.6,-.5,.7);B.legL.rx=-.9;B.legR.rx=.5}
   if(s.a==="up"){s.q=18;const k=Math.min(1,s.k);B.rig.py+=k*k*16;W(-.6+k*.3,-.3,.6);B.body.rx=-.2;B.legL.rx=.5;B.legR.rx=.5}
   if(s.a==="fall"){s.q=60;const k=Math.min(1,s.k);B.rig.py+=(1-k*k)*15;B.body.rx=1.0;B.head.rx=-.4;B.armR.rx=-2.7;B.hal.rx=3.1;W(.9,.7,.5);B.legL.rx=-.9;B.legR.rx=-.7}
   if(s.a==="fanW"){B.body.rx=-.2;W(.75+sin(t*24)*.05,.6,.35);B.armL.rx=-1.2;B.armL.rz=-.8;B.head.rx=.1;B.rig.py+=.2}
   if(s.a==="fanS"){s.q=34;B.body.rx=.35;W(-.75,-.7,1.3);B.rig.py+=.15}
   if(s.a==="stagger"){B.body.rx=.6;B.rig.py-=.3;B.legL.rx=-1.1;B.legR.rx=.8;B.head.rx=.4;B.head.rz=sin(t*3)*.2;W(-.95+sin(t*3)*.08,-.8,.5);B.armR.rx=-.9;B.hal.rx=1.0;B.armL.rx=-.6}}};
/* wings laid flat for the camera above: feathers sweep back */
const flWing=(q,L,l0,l1,n,wd,y=.0)=>{const l=[seg([0,y,.05],[q*L,y+.1,.02],.2,.14,OG.fd,{},8)];for(let i=0;i<n;i++){const k=i/(n-1),len=lerp(l0,l1,k),a=-q*(.02+.16*k);l.push([pet(len,wd,.07),i%2?OG.f:OG.fl,{p:[q*L*k,y-.02-.01*(i%2),0],r:[-PI/2,0,a],grad:.4}],[pet(len*.3,wd*.82,.06),OG.tip,{p:[q*(L*k+sin(.02+.16*k)*len*.74),y+.0,-cos(a)*len*.74],r:[-PI/2,0,a],grad:.15}])}
  for(let i=0;i<n;i++){const k=(i+.3)/n;l.push([pet(lerp(l0,l1,k)*.5,wd*1.05,.1),i%2?OG.fl:"#ffdf8a",{p:[q*L*k,y+.09,.08],r:[-PI/2+.06,0,-q*.14*k],grad:.3,glow:.12}])}return l};
const flTip=(q,L,l1,n,wd)=>{const l=[seg([0,0,.02],[q*L,-.02,-.05],.13,.05,OG.fd)];for(let i=0;i<n;i++){const k=i/(n-1),a=.2+1.15*k,len=l1*(1+.05*k-.12*k*k);l.push([pet(len,wd,.065),i%2?OG.fl:OG.f,{p:[q*L*k,-.02-.01*(i%2),0],r:[-PI/2,0,-q*a],grad:.4}],[pet(len*.34,wd*.8,.06),OG.tip,{p:[q*(L*k+sin(a)*len*.7),0,-cos(a)*len*.7],r:[-PI/2,0,-q*a],grad:.15}])}for(let i=0;i<4;i++)l.push([pet(l1*.45,wd,.09),"#ffdf8a",{p:[q*L*i/4,.07,.05],r:[-PI/2+.05,0,-q*(.2+.28*i)],grad:.3,glow:.12}]);return l};
const claw=()=>[seg([0,.05,0],[0,-.4,.1],.24,.13,OG.f),seg([0,-.36,.1],[0,-.86,-.02],.11,.09,OG.beak),...[-.65,0,.65].map(a=>seg([0,-.86,-.02],[sin(a)*.36,-1.0,.36*cos(a)],.075,.03,OG.beak)),...[-.65,0,.65].map(a=>[con(.05,.24,5),R.ink,{p:[sin(a)*.42,-1.06,.42*cos(a)],r:[PI-.7*cos(a),0,sin(a)*.6]}]),seg([0,-.86,-.02],[0,-.98,-.3],.07,.025,OG.beak)];
MD.roc2={h:3.2,scale:1.08,step:1.4,boss:true,die:"boss",rim:"#fff2c0",chip:"gold",region:RG,born:"grow",bones:()=>({
  legL:{at:[-.34,1.05,-.1],parts:claw()},legR:{at:[.34,1.05,-.1],parts:claw()},
  body:{at:[0,1.5,0],parts:[[sph(.78,14,10),OG.f,{p:[0,.0,-.1],s:[.95,.86,1.5],grad:.45}],[sph(.66,12,9),OG.fl,{p:[0,-.02,.52],s:[1,.98,.95],grad:.3}],...around(11,(a,i)=>[px(pet(.52,.32,.08),PI-1.0),i%2?OG.fl:OG.f,{p:[sin(a)*.42,.12+cos(a)*.42,.78],r:[0,0,0],s:1,grad:.3}]).slice(0,0),
    ...[0,1,2,3,4].flatMap(j=>[-1,0,1].map(i=>[pet(.62,.4,.1),(i+j)%2?OG.fl:"#ffdf8a",{p:[i*.34,.62-.03*j-.1*abs(i),.75-.38*j],r:[-PI/2+.12,0,-i*.15],grad:.35,glow:.08}])),[tor(.6,.1,6,18),OG.red,{p:[0,.16,.92],r:[.35,0,0]}],[tor(.62,.05,6,18),R.goldL,{p:[0,.18,1.02],r:[.35,0,0],glow:.3}],[sph(.17,8,6),R.jade,{p:[0,-.42,1.12],glow:.6}]]},
  neck:{in:"body",at:[0,.18,.9],parts:[seg([0,-.1,-.1],[0,.5,.36],.5,.32,OG.fl,{},10),...around(9,(a,i)=>[px(pet(.5,.26,.07),PI-.6),i%2?OG.fl:OG.f,{p:[sin(a)*.36,.34,.2+cos(a)*.3],r:[0,a,0],grad:.35}])]},
  head:{in:"neck",at:[0,.62,.5],parts:birdHead(1.6)},
  wingL:{in:"body",at:[-.55,.22,.35],parts:flWing(-1,1.7,1.7,2.1,7,.44)},wtL:{in:"wingL",at:[-1.7,.1,.02],parts:flTip(-1,1.35,2.5,9,.4)},
  wingR:{in:"body",at:[.55,.22,.35],parts:flWing(1,1.7,1.7,2.1,7,.44)},wtR:{in:"wingR",at:[1.7,.1,.02],parts:flTip(1,1.35,2.5,9,.4)},
  tail:{in:"body",at:[0,.02,-1.1],parts:grp(fan(9,2.3,-.62,.62,.42,OG.fl,OG.f,{taper:.2,t:.07}).concat(fan(9,.7,-.62,.62,.32,OG.red,OG.tip,{taper:.2,t:.09}).map(([g,c,o],i)=>{const k=i/8,a=lerp(-.62,.62,k),L=2.3*(1-.2*abs(k-.5))-.62;return[g,c,Object.assign(o,{p:[sin(a)*L,cos(a)*L,0]})]})),[0,0,0],[-PI/2-.08,0,0])}}),
 sock:{weapon:["head",[0,-.1,1]],head:["head",[0,0,.5]]},
 pose(B,s,e){const t=s.t,m=s.mv,f=4.6+2.4*m,b=sin(t*f),b2=sin(t*f-.9);B.rig.py+=.55-b*.14;B.body.rx=-.1+.22*m;B.neck.rx=.05+sin(t*1.5)*.05;B.head.rx=.15-.12*m;B.head.ry=sin(t*1.1)*.2;B.wingL.rz=-.08+b*.42;B.wingR.rz=.08-b*.42;B.wtL.rz=-.12+b2*.5;B.wtR.rz=.12-b2*.5;B.legL.rx=.35+b*.1;B.legR.rx=.35-b*.1;B.tail.rx=b*.1;
   const W=(a,c,y=0)=>{B.wingL.rz=-a;B.wingR.rz=a;B.wtL.rz=-c;B.wtR.rz=c;B.wingL.ry=y;B.wingR.ry=-y};
   if(s.a==="fanW"){B.rig.py+=.45;B.body.rx=-.5;W(.8+sin(t*24)*.05,.55,.3);B.head.rx=.4;B.legL.rx=0;B.legR.rx=0}
   if(s.a==="fanS"){s.q=34;B.rig.py+=.2;B.body.rx=.2;W(-.5,-.5,.9);B.head.rx=-.1}
   if(s.a==="wind"){B.rig.py+=.5;B.body.rx=-.6;B.legL.rx=-1.0;B.legR.rx=-.4;B.legL.py=.2;W(.75,.4,.3);B.head.rx=.5}
   if(s.a==="strike"){s.q=34;B.body.rx=.1;B.legL.rx=-1.3;B.legR.rx=.4;B.legL.pz=.5;W(-.35,-.4,-.2);B.rig.pz=.3*swing(s.k);B.rig.py-=.2}
   if(s.a==="wind2"){B.rig.py+=.5;B.body.rx=-.6;B.legR.rx=-1.0;B.legL.rx=-.4;B.legR.py=.2;W(.75,.4,.3);B.head.rx=.5}
   if(s.a==="strike2"){s.q=34;B.body.rx=.1;B.legR.rx=-1.3;B.legL.rx=.4;B.legR.pz=.5;W(-.35,-.4,-.2);B.rig.pz=.3*swing(s.k);B.rig.py-=.2}
   if(s.a==="wind3"){B.neck.rx=-.7;B.head.rx=.3;W(.35,.2,.2);B.body.rx=-.2;B.rig.pz=-.3}
   if(s.a==="strike3"){s.q=38;B.neck.rx=1.0;B.head.rx=-.45;B.body.rx=.35;W(.15,.5,-.3);B.rig.pz=.5*swing(s.k);B.rig.py-=.25}
   if(s.a==="lean"){B.rig.py-=.25;B.body.rx=.22;B.neck.rx=.5;B.head.rx=-.5;W(.85+sin(t*26)*.04,.5,-.35);B.legL.rx=.9;B.legR.rx=.9;B.rig.pz=-.4}
   if(s.a==="rush"){s.q=34;B.rig.py+=.1;B.body.rx=.12;B.neck.rx=.75;B.head.rx=-.75;W(-.06,-.16,.62);B.legL.rx=1.5;B.legR.rx=1.5}
   if(s.a==="raise"){B.rig.py+=.8;B.body.rx=-.75;B.neck.rx=.2;B.head.rx=.35;W(.5+sin(t*8)*.12,.35,.1);B.legL.rx=-.2;B.legR.rx=.1}
   if(s.a==="slam"){s.q=36;B.rig.py-=.5;B.body.rx=.15;W(-.35,-.5,.0);B.legL.rx=-.4;B.legR.rx=-.4}
   if(s.a==="up"){s.q=18;const k=Math.min(1,s.k);B.rig.py+=k*k*16;B.body.rx=-.9;W(-.5,-.4,.3)}
   if(s.a==="fall"){s.q=60;const k=Math.min(1,s.k);B.rig.py+=(1-k*k)*15;B.body.rx=.6;B.neck.rx=.4;W(1.1,.6,-.5);B.legL.rx=-1.1;B.legR.rx=-1.1}
   if(s.a==="storm"){s.q=22;const q=sin(t*13);B.rig.py+=.35;B.body.rx=-.45;W(-q*.75,-sin(t*13-.8)*.7,-.15);B.neck.rx=.3;B.head.rx=.2}
   if(s.a==="stagger"){B.rig.py=-.55;B.body.rx=.12;B.body.rz=sin(t*2.6)*.1;B.neck.rx=.7;B.head.rx=.3;B.head.rz=sin(t*3.1)*.3;W(-.32+sin(t*3)*.05,-.2,.25);B.legL.rx=-1;B.legR.rx=-1}}};
Object.assign(CC,{azlion:[R.azu,R.azuL,R.goldL],wheleph:[R.wht,R.whtD,R.goldL],roc1:[OG.fl,OG.f,OG.red],roc2:[OG.fl,OG.f,OG.tip]});

/* the shadow of the third brother: a flat ink stain in the shape of a great bird, on the floor long before he is */
let shGeo=null;
const shadowGeo=()=>{if(shGeo)return shGeo;const mk=(p,dx=0)=>{const s=new T.Shape();s.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)p[i].length>2?s.quadraticCurveTo(p[i][0],p[i][1],p[i][2],p[i][3]):s.lineTo(p[i][0],p[i][1]);const g=new T.ShapeGeometry(s,5);g.translate(-dx,0,0);g.rotateX(-PI/2);g.userData.shared=true;return g};
  /* y of the drawing runs to -z, so the beak points along +z = -y */
  const body=mk([[0,-2.5],[.5,-1.8,.55,-.9],[.6,.4,.35,1.1],[1.15,2.7],[.5,2.35],[.3,3.0],[0,2.6],[-.3,3.0],[-.5,2.35],[-1.15,2.7],[-.35,1.1],[-.62,.4,-.55,-.9],[-.5,-1.8,0,-2.5]]);
  const wing=mk([[.5,-1.0],[1.7,-1.5,3.2,-1.2],[4.4,-.9,5.1,.5],[4.3,.35],[4.5,1.25],[3.6,.85],[3.6,1.8],[2.8,1.25],[2.6,2.05],[1.9,1.4],[1.5,1.9],[.9,1.2],[.44,1.0],[.6,.1,.5,-1.0]],.5);return shGeo=[body,wing]};
const shadowModel=()=>{const[b,w]=shadowGeo(),mat=new T.MeshBasicMaterial({color:0x1b1420,transparent:true,opacity:0,depthWrite:false,fog:false}),root=new T.Group(),B=new T.Mesh(b,mat),L=new T.Mesh(w,mat),Q=new T.Mesh(w,mat);for(const m of[B,L,Q]){m.userData.noInk=true;m.renderOrder=2;root.add(m)}B.position.y=L.position.y=Q.position.y=.045;mat.side=T.DoubleSide;L.position.x=-.5;Q.position.x=.5;let t=0;
  return{root,h:1,born:1,play(){},appear(){},hit(){},socket(n,v){return(v||new T.Vector3()).copy(root.position)},update(dt,e){t+=dt*(e.beat||1);const f=.62+.38*abs(cos(t*2.1));L.scale.set(-f,1,1);Q.scale.set(f,1,1);root.scale.setScalar(e.big||1);mat.opacity=damp(mat.opacity,e.op||0,3,dt)},dispose(){if(root.parent)root.parent.remove(root);mat.dispose()}}};

/* ================= behaviour ================= */
const{act,aimAt,ahead,boom,callout,cancel,chips,count,cut,dark,drop,face,farHero,glide,go,HERO,inRoom,lane,lob,look,nearHero,net,orbit,orbs,P,pickAtk,pool,quakeLine,rain,ringHit,runAct,rush,search,sees,sfx,shoo,shot,sight,smash,aimedShot,spear,stagger,summon,swipe,tele,underfoot,wall}=K;
const V=new T.Vector3(),plain=(o,s)=>{for(const q of o)if(q.t<q.dur-.05&&(!s||q.src===s))q.t=q.dur};
NB.defStatus("rallied",{name:"Rallied",glyph:"drum",school:"ember",harmful:false,dur:3,mods:{speed:1.25,dealt:1.2}});
const rally=(o,sec,src)=>{C.status(o,"rallied",{dur:sec,src});if(!o.act)o.cd=Math.min(o.cd,.35)};

/* ---- the hero in somebody's grip: a trunk or a belly. A few blows (or dashes) free him, else it ends by itself. One grip at a time ---- */
let grip=null,flight=null;
const seen0=h=>{if(!h||!h.model)return;for(const m of h.bodies||[])if(m!==h.model&&m.root)m.root.visible=true;h.model.root.visible=true};
const seize=(e,o)=>{const h=HERO();if(grip||flight||!h||!h.alive||!e.alive)return false;if(h.cast)C.interrupt(h,true);h.dashT=0;h.rush=null;h.kx=h.kz=0;grip=Object.assign({e,t:0,n:0,last:-9,press:-9,need:4,dur:1.2},o);NB.emit("warn",o.say);return true};
/* thrown through the air to a spot: nothing can hurt him on the way */
const fly=(x,z,sec,high,land)=>{const h=HERO();if(!h||!h.alive)return;const p=inRoom(x,z,.8);flight={x0:h.x,z0:h.z,y0:h.y||0,x:p.x,z:p.z,t:0,dur:sec,high,land}};
const ungrip=()=>{const g=grip;grip=null;const h=HERO();seen0(h);if(g&&g.e)g.e.full=false;if(h&&h.alive&&!flight&&(h.y||0)>.05)fly(h.x,h.z,.22,0);return g};
NB.on("damage",ev=>{const g=grip;if(!g||ev.tgt!==g.e||ev.kind==="dot"||ev.kind==="boon"||!ev.src||ev.src.team!=="hero"||NB.time-g.last<.1)return;g.last=NB.time;/* blows the game strikes by itself on a locked foe count for little: he has to want to get out */g.n+=NB.time-g.press<.6?1:.35;g.e.bump=1;sfx("hitHeavy",g.e,{vol:.6,pitch:.7})});
NB.on("dash",()=>{if(grip&&NB.time-grip.last>.1){grip.last=NB.time;grip.n++;grip.e.bump=1}});
/* the belly is the soft side */
NB.on("preDamage",ev=>{if(grip&&grip.belly&&ev.tgt===grip.e&&ev.src&&ev.src.team==="hero"&&ev.kind!=="dot")ev.amount*=1.4});
const gripStep=dt=>{const h=HERO();
  if(grip){const g=grip,e=g.e,I=NB.input;g.t+=dt;for(let i=0;i<6;i++)if(I.slot[i]||I.pressed[i]>0)g.press=NB.time;e.bump=Math.max(0,(e.bump||0)-dt*5);if(!h||!h.alive||!e.alive||e.gone||g.t>g.dur+1||!e.boss&&C.stunned(e)||e.stagger){ungrip();if(e.alive&&!e.stagger&&e.act)cancel(e);return}
    h.inv=Math.max(h.inv,.08);h.kx=h.kz=h.mvx=h.mvz=0;h.dashT=0;
    if(g.belly){h.x=e.x;h.z=e.z;h.model.root.visible=false}else{e.model.socket("trunk",V);h.x=V.x;h.z=V.z;C.collide(h);h.y=clamp(V.y-1.1,0,3.6)}
    h.model.root.position.set(h.x,h.y||0,h.z);
    if(g.n>=g.need){ungrip();g.free(e);return}if(g.t>=g.dur){ungrip();h.inv=0;g.end(e)}}
  if(flight){const f=flight;if(!h||!h.alive){flight=null;return}f.t+=dt;const k=Math.min(1,f.t/f.dur);h.x=lerp(f.x0,f.x,k);h.z=lerp(f.z0,f.z,k);h.y=lerp(f.y0,0,k)+4*f.high*k*(1-k);h.kx=h.kz=h.mvx=h.mvz=0;h.dashT=0;h.inv=Math.max(h.inv,.08);if(k>=1){flight=null;h.y=0;h.inv=0;C.collide(h);NB.fx.burst(h.x,.15,h.z,{school:"steel",n:9,speed:3,size:.3,up:.8});sfx("slam",h,{vol:.6});f.land&&f.land(h)}h.model.root.position.set(h.x,h.y,h.z)}};
/* trunk and toss, shared by the gate guard and the king: a marked lane, then up, a shake, and over the shoulder */
const snatch=(e,t,o)=>{e.face=NB.ang(e,aimAt(t,e));act(e,o.wind+.75,[[0,()=>{P(e,"windT",{dur:o.wind,hold:true});sfx("foeCast",e,{pitch:.7});tele(e,{shape:"line",ang:e.face,len:o.len,w:o.w,dur:o.wind,dmg:o.dmg,knock:0,onHit:h=>{if(h===HERO()&&h.alive)e.caught=true},onEnd:()=>{P(e,"grab",{dur:.4});sfx("whip",e,{pitch:.8});if(!e.caught)return;e.caught=false;
   if(!seize(e,{need:o.need,dur:o.hold,say:"Strike to break free!",free:q=>{callout(q,"Slipped out","#ffd35c");sfx("dodge",q);cancel(q);if(q.boss)stagger(q,1.6);else{q.stg=1.3;q.model.play("idle",{loop:true})}},
     end:q=>{const h=HERO();P(q,"toss",.5);sfx("heave",q);let a=q.face,b=-1;for(const k of[0,.6,-.6,1.2,-1.2,2.2,-2.2]){const x=q.x+sin(q.face+k)*o.far,z=q.z+cos(q.face+k)*o.far,s=(wall(x,z,1)?0:3)-abs(k)*.4+rand(.3);if(s>b){b=s;a=q.face+k}}
       fly(q.x+sin(a)*o.far,q.z+cos(a)*o.far,.5,1.7,z=>{boom({x:z.x,z:z.z,r:2.1,school:"steel"},{crack:1,shake:.5,sfx:"bossSlam"});C.damage(q,z,o.dmg2*q.pow,{school:"steel",kind:"hit"});for(const f of NB.ents)if(f.alive&&f.foe&&!f.boss&&f!==q&&NB.dist(f,z)<2.4+f.r){C.damage(null,f,f.maxHp*.2,{school:"steel",kind:"hazard"});C.status(f,"stun",{dur:1.2})}})}}))return;
   act(e,o.hold+.75,[[.12,()=>P(e,"hold",{loop:true})],[o.hold+.05,()=>{if(e.model.s.a==="hold")P(e,"toss",.5)}]])}})}]])};

/* ---- the four ---- */
const claws=(e,t,o)=>{const w=o.wind,re=()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),o.turn??3)},hit=(an,dur,dmg,dir,st)=>{re();P(e,an,dur);tele(e,{shape:"cone",len:2.7,arc:1.6,dur,dmg,dir,knock:dir<0?6:2,status:st,statusDur:2.4,onEnd:q=>{swipe(q,dir<0);sfx("foeSwing",e)}})};
  act(e,w+(o.two?.75:.45),[[0,()=>hit("windB",w,o.dmg,1)],[w-.03,()=>P(e,"strikeB",.25)],...(o.two?[[w+.16,()=>hit("windC",.5,o.dmg+2,-1,"bleed")],[w+.63,()=>P(e,"strikeC",.3)]]:[])],{tick(e,a,dt){if(a.t>w-.05&&a.t<w+.1||o.two&&a.t>w+.6&&a.t<w+.74)glide(e,e.face,5,dt)}});if(o.two)e.act.dur=w+1.15};
const dive=(e,t,d)=>{const h0=aimAt(t,e),ang=NB.ang(e,h0),w=.95,T1=.26;let hit=false,len=0;while(len<Math.min(10,d+2)&&!wall(e.x+sin(ang)*(len+.5),e.z+cos(ang)*(len+.5),e.r))len+=.5;len=Math.max(2,len);e.face=ang;
  act(e,w+T1+1.95,[[0,()=>{P(e,"windD",{dur:w,hold:true});sfx("bowGold",e,{vol:.5,pitch:1.5});tele(e,{shape:"line",ang,len:len+.6,w:1.25,dur:w+T1*.5,dmg:14,school:"gale",knock:6,onHit:()=>{hit=true}})}],[w,()=>{P(e,"dive",{dur:T1+.05,hold:true});e.ghost=true;NB.fx.trail(e,{school:"gale",dur:T1+.1});sfx("dash",e)}],
   [w+T1,()=>{e.ghost=false;if(hit){e.act.dur=w+T1+.4;P(e,"idle",{loop:true});return}/* into the floor, up to the eyes */P(e,"stuck",{loop:true});e.stuck=1;C.status(e,"offbalance",{dur:1.75});callout(e,"Beak stuck","#ffd35c",.95);sfx("shieldBlock",e,{pitch:1.5,vol:.6});NB.fx.ground(e.x+sin(ang)*.7,e.z+cos(ang)*.7,.9,{school:"steel",dur:2.5});chips("clay",e.x+sin(ang)*.7,.2,e.z+cos(ang)*.7,0,PI,6,3,4,.8,[R.hide,R.hideD])}],
   [w+T1+1.7,()=>{e.stuck=0;P(e,"idle",{loop:true});sfx("gust",e,{vol:.5})}]],{tick(e,a,dt){if(a.t>=w&&a.t<w+T1)glide(e,ang,len/T1,dt)}})};
/* a dust devil: runs after the hero, not very cleverly. Lead it away or outlast it */
const devils=[];
const twister=(e,x,z)=>{const o={x,z,vx:0,vz:0,alive:true,t:0},z1=C.zone({src:e,x,z,r:1.25,dur:3.9,every:.45,delay:.55,follow:o,school:"gale",visual:"storm",onTick(l){for(const t of l){C.damage(e,t,5*e.pow,{school:"gale",kind:"zone",knock:0});t.kx+=o.vx*.8;t.kz+=o.vz*.8}}});o.zone=z1;devils.push(o);e.pools.push(z1)};
const devilStep=dt=>{for(let i=devils.length-1;i>=0;i--){const o=devils[i];if(o.zone.t>=o.zone.dur){devils.splice(i,1);continue}const h=HERO();if(!h||(o.t+=dt)<.55)continue;const hid=C.flag(h,"veil"),a=Math.atan2(h.x-o.x,h.z-o.z),v=hid?0:3.7;o.vx=damp(o.vx,sin(a)*v,1.7,dt);o.vz=damp(o.vz,cos(a)*v,1.7,dt);const p=inRoom(o.x+o.vx*dt,o.z+o.vz*dt,.6);o.x=p.x;o.z=p.z}};
const others=(e,r=14)=>NB.ents.filter(o=>o!==e&&o.alive&&o.foe&&!o.boss&&!o.fixed&&NB.dist(o,e)<r);
const ORDERS=[
 {say:"Order one: charge!",go(e,l){for(const o of l)rally(o,5,e);sfx("warDrum",e,{pitch:1.3})}},
 {say:"Order two: cover!",go(e,l){for(const o of l)C.shield(o,Math.min(45,o.maxHp*.35));sfx("ward",e)}}];
const adds={
wolfrunner:{name:"Wolf Banner Runner",region:RG,role:"rusher",hp:40,r:.46,h:1.95,speed:5.3,mass:1,gap:[.9,1.7],ring:3.7,poise:.4,flush:(e,t)=>rain(e,t,{n:2,gap:.4,r:1.5,dmg:10,school:"steel",visual:"knife",sfx:"slam"}),blurb:"Carries the flag so nobody asks him to carry anything else.",atk:[
   {id:"bite",w:3,max:1.9,go:(e,t)=>claws(e,t,{wind:.6,dmg:10,two:1})},
   {id:"leap",w:2.6,min:2.6,max:6.2,cd:4.2,go:(e,t,d)=>rush(e,t,{wind:.72,time:.27,len:Math.min(8,d+2.8),w:1.25,dmg:12,anim:"wind",strike:"strike",cry:"growl",rec:.6})},
   /* half around you at a run, then from behind */
   {id:"harry",w:2.2,min:1.4,max:5,cd:6,go(e,t){const h0=aimAt(t,e),a0=NB.ang(h0,e),s=e.side;act(e,1.72,[[0,()=>{P(e,"wind",.3);sfx("growl",e,{vol:.6})}],[.28,()=>{P(e,"idle",{loop:true});e.ghost=true;NB.fx.trail(e,{school:"gale",dur:.55})}],[.8,()=>{e.ghost=false;e.face=NB.ang(e,aimAt(t,e));P(e,"windB",.58);tele(e,{shape:"cone",len:2.8,arc:1.6,dur:.6,dmg:13,knock:6,onEnd:q=>{swipe(q,1);sfx("foeSwing",e)}})}],[1.36,()=>P(e,"strikeB",.3)]],
      {tick(e,a,dt){if(a.t>.28&&a.t<.8){const h=aimAt(t,e),q=a0+s*2.7*(a.t-.2)/.5,x=h.x+sin(q)*2.3,z=h.z+cos(q)*2.3,k=Math.atan2(x-e.x,z-e.z);e.moving=9;e.face=k;glide(e,k,Math.min(12.5,hyp(x-e.x,z-e.z)/dt),dt)}else if(a.t>1.34&&a.t<1.46)glide(e,e.face,5,dt)}})}},
   /* the flag goes into the ground. Kill the flag, not the wolves */
   {id:"plant",w:5,cd:16,first:2.5,max:9,tok:false,when:e=>!e.planted&&count("warbanner")<2&&others(e).length>0,go(e){act(e,1.25,[[0,()=>{P(e,"plantW",.6);sfx("bossRoar",e,{vol:.35,pitch:2})}],[.6,()=>{P(e,"plant",.3);e.planted=true;const p=C.free(e.x+sin(e.face)*1,e.z+cos(e.face)*1,.4),b=NB.foes.spawn("warbanner",p.x,p.z,{add:true});b.owner=e;b.ignoreClear=true;sfx("slam",e,{pitch:1.3,vol:.7});NB.fx.ring(p.x,p.z,5.5,{school:"ember",dur:.5});callout(e,"Break the banner!","#ffb08a")}],[.8,()=>P(e,"howl",.4)]],{tok:false})}}]},
warbanner:{name:"War Banner",region:RG,role:"add",hp:26,r:.42,h:2.7,speed:0,fixed:true,mass:99,gap:[1.4,1.4],poise:9,school:"ember",blurb:"It says Victory. It has always said Victory.",atk:[
   {id:"rally",w:1,tok:false,go(e){for(const o of others(e,5.6))if(o.def.role!=="add")rally(o,2.4,e);NB.fx.ring(e.x,e.z,5.5,{school:"ember",dur:.45});act(e,.1,[],{tok:false})}}]},
falcon:{name:"Bronze-Beak Scout",region:RG,role:"ranged",hp:32,r:.45,h:2.3,speed:4.4,mass:.7,gap:[1.3,2.2],keep:[5.5,8.8],poise:.35,school:"gale",flush:(e,t)=>rain(e,t,{n:3,gap:.34,r:1.4,dmg:10,school:"gale",visual:"arrow",sfx:"arrowHit"}),blurb:"Can see a mouse from a mile up. Has never once looked at the floor.",atk:[
   {id:"feather",w:3,min:2.5,max:10.5,los:true,go:(e,t)=>spear(e,t,{wind:.92,len:12,w:1,dmg:12,school:"gale",visual:"arrow"})},
   {id:"dive",w:3.4,min:2.8,max:9,cd:6.5,los:true,go:dive},
   /* straight across, dropping quills on the way */
   {id:"pass",fl:1,w:2.4,min:3,max:9,cd:7,go(e,t){const h=aimAt(t,e),ang=NB.ang(e,h),L=Math.min(11,NB.dist(e,h)+5);let n=0;e.face=ang;act(e,1.75,[[0,()=>{P(e,"windD",{dur:.5,hold:true});sfx("gust",e,{vol:.5})}],[.45,()=>{P(e,"idle",{loop:true});e.ghost=true;NB.fx.trail(e,{school:"gale",dur:.95})}],[1.4,()=>{e.ghost=false}]],{tick(e,a,dt){if(a.t>.45&&a.t<1.4){e.moving=8;const m=glide(e,ang,L/.95,dt);if((e.q0=(e.q0||0)+m)>1.9&&n<5){e.q0=0;n++;const x=e.x,z=e.z;tele(e,{x,z,r:1.15,dur:.8,dmg:11,school:"gale",onEnd:q=>boom(q,{sfx:n%2?"arrowHit":0})});drop(e,x,z,.8,{school:"gale",visual:"arrow"})}}}})}},
   {id:"flap",esc:1,w:7,max:2,cd:5,go:e=>shoo(e,{dmg:9,school:"gale",sfx:"gust",v:10})}]},
tuskguard:{name:"Elephant Gate Guard",region:RG,role:"heavy",hp:105,r:1.05,h:2.95,speed:2.15,mass:9,gap:[1.4,2.3],ring:4.1,turn:3,poise:1.4,accel:4,flush:(e,t)=>quakeLine(e,t,{wind:.95,len:11,w:1.8,dmg:15,school:"steel",an:"wind",st:"strike",fan:[-.4,0,.4]}),blurb:"They told him never to leave the gate. He found a way.",atk:[
   {id:"slam",w:3,max:2.7,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,1.85,[[0,()=>{P(e,"wind",1);smash(e,1.7,{r:2.7,dur:1,dmg:23,knock:12,shake:.5})}],[.96,()=>P(e,"strike",.6)]])}},
   {id:"grab",w:3,min:1,max:4.8,cd:9,when:()=>!grip&&!flight,go:(e,t)=>snatch(e,t,{wind:1,len:5.6,w:1.3,dmg:7,dmg2:13,need:3,hold:1.05,far:6.5})},
   {id:"door",w:2.4,min:3,max:9,cd:7,go:(e,t,d)=>rush(e,t,{wind:.95,time:.5,len:Math.min(9.5,d+2.6),w:2.4,dmg:14,knock:17,anim:"windG",strike:"push",rec:.8,cry:"stamp"})},
   {id:"dust",w:2,min:2,max:7,cd:7,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,1.7,[[0,()=>{P(e,"windS",.95);sfx("sackWind",e,{vol:.4,pitch:1.5});tele(e,{shape:"cone",len:7,arc:.95,dur:.95,dmg:12,school:"steel",knock:9,status:"weaken",statusDur:2.5,onEnd:q=>{sfx("gust",e);for(let i=1;i<6;i++)NB.fx.burst(q.x+sin(q.ang)*i*1.2,.9,q.z+cos(q.ang)*i*1.2,{school:"steel",n:9,speed:3+i*.4,size:.3,up:1.4})}})}],[.92,()=>P(e,"spray",.5)]])}}]},
windborer:{name:"Little Wind-Borer",region:RG,role:"caster",hp:44,r:.42,h:1.9,speed:3.7,mass:.7,gap:[1.3,2.2],keep:[6,9.3],poise:.35,school:"radiant",flush:(e,t)=>adds.windborer.atk[2].go(e,t),pin:(e,t)=>net(e,t,{r:1.8,dmg:6,school:"gale",hold:1.1,visual:"spore"}),blurb:"Reads the secret plan aloud every hour, so that nobody forgets it.",atk:[
   {id:"orders",cast:true,tok:false,w:9,cd:9,when:e=>others(e).some(o=>o.def.role!=="add"),go(e){const o=pick(ORDERS);callout(e,o.say,"#ffe08a",1.05);K.cast(e,"Read the Orders",2.2,"radiant",()=>{const l=others(e).filter(q=>q.def.role!=="add");o.go(e,l);NB.fx.ring(e.x,e.z,7,{school:"radiant",dur:.6});for(const q of l)NB.fx.ring(q.x,q.z,q.r+.8,{school:"radiant",dur:.4})})}},
   {id:"bell",cast:true,tok:false,w:4,cd:18,first:7,when:e=>(e.rung||0)<2&&count()<7&&NB.game.state==="fight",go(e){K.cast(e,"Ring for the Guard",2.6,"radiant",()=>{e.rung=(e.rung||0)+1;sfx("gong",e,{pitch:1.3});summon(e,"wolfrunner",1)},{tick(dt){if((e.bT=(e.bT||0)-dt)<=0){e.bT=.45;sfx("bellSmall",e,{vol:.6})}}})}},
   {id:"twister",fl:1,w:3.4,cd:5,max:12,go(e,t){act(e,1.5,[[0,()=>{P(e,"windW",.8);sfx("gust",e,{vol:.6});const x=e.x+sin(NB.ang(e,aimAt(t,e)))*1.6,z=e.z+cos(NB.ang(e,aimAt(t,e)))*1.6;e.tx=x;e.tz=z;NB.fx.ring(x,z,1.4,{school:"gale",dur:.7})}],[.75,()=>{P(e,"strike",.4);twister(e,e.tx,e.tz)}]])}},
   {id:"clang",w:2.6,min:1.6,max:11,los:true,go(e,t){const f=()=>{P(e,"strike",.25);sfx("bellSmall",e);shot(e,NB.ang(e,aimAt(t,e)),{speed:7.8,dmg:11,school:"radiant",visual:"bell",r:.4,range:13})};act(e,1.7,[[0,()=>{P(e,"wind",.62);sight(e,.62)}],[.62,f],...(nearHero()?[]:[[1.05,f]])],{tick(e,a,dt){face(e,aimAt(t,e),5,dt)}})}},
   {id:"flee",esc:1,w:8,max:2.2,cd:6,go(e,t){callout(e,"I am only the messenger!","#cfe3ea",.95);act(e,.95,[[0,()=>P(e,"flee",.95)],[.05,()=>{e.fl=NB.ang(aimAt(t,e),e)+rand(-.6,.6)}]],{tick(e,a,dt){if(a.t>.08){e.face=e.fl;e.moving=9;glide(e,e.fl,7.6,dt)}}})}}]},
bonecitizen:{name:"Bone Citizen",region:RG,role:"add",hp:22,r:.36,h:1.75,speed:2.7,mass:.6,gap:[1,1.8],ring:2.4,poise:.4,school:"hollow",blurb:"Still in the queue. Somebody told him it was moving.",atk:[
   {id:"cling",w:1,max:1.2,go(e){act(e,1.35,[[0,()=>{P(e,"wind",.8);tele(e,{r:1.6,dur:.8,dmg:8,school:"hollow",status:"root",statusDur:.55,onEnd:q=>boom(q,{sfx:"root"})})}],[.77,()=>P(e,"strike",.35)]])}}]}
};
Object.assign(TYPES,adds);
NB.on("death",({ent})=>{if(ent.type==="wolfrunner")for(const b of NB.ents)if(b.alive&&b.owner===ent)C.after(.25,()=>C.kill(b,null))});

/* ================= the three brothers: how they fight ================= */
/* what the hero can still reach on foot: the share of spots around him that no warning covers. The second king only joins in while enough is left */
const inside1=(q,x,z)=>{const dx=x-q.x,dz=z-q.z,d=hyp(dx,dz);if(q.shape==="line"){const s=sin(q.ang),c=cos(q.ang),a=dx*s+dz*c;return a>-.4&&a<q.len+.4&&abs(dx*c-dz*s)<q.w/2+.45}if(q.shape==="cone")return d<q.len+.4&&(d<.8||abs(NB.wrap(Math.atan2(dx,dz)-q.ang))<q.arc/2+.3/d);return d<q.r+.3&&d>(q.inner||0)-.3};
const openShare=h=>{let n=0,k=0;for(let i=0;i<17;i++){const r=i?i<9?2.1:4.2:0,a=i*PI/4+(i>8?.39:0),x=h.x+sin(a)*r,z=h.z+cos(a)*r;if(i&&wall(x,z,.5))continue;n++;let ok=1;for(const q of C.teles)if((q.team==="foe"||q.team==="world")&&(q.dmg||q.onHit)&&!q.aim&&inside1(q,x,z)){ok=0;break}k+=ok}return n?k/n:0};
const S={on:false,fell:0},covered=h=>{for(const q of C.teles)if((q.team==="foe"||q.team==="world")&&(q.dmg||q.onHit)&&!q.aim&&inside1(q,h.x,h.z))return true;return false};
const partner=e=>{for(const o of NB.ents)if(o!==e&&o.alive&&o.foe&&o.def.king)return o;return null};
let duet=false,lastKing=-9;
const king=(id,d)=>{Object.assign(d,{region:RG,role:"boss",boss:true,king:true});for(const a of d.atk){const w=a.when;a.when=(e,t,q)=>(!duet||a.duet)&&!(a.solo&&partner(e))&&(!w||w(e,t,q))}TYPES[id]=d};
const re=(e,t,k=9)=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),k)};
/* a new half of the fight: a short breath, a ring that makes room, and the king is somebody else */
function turnUp(e){const d=e.def,n=++e.phase;cancel(e);if(e.cast){e.mute=true;C.interrupt(e,true);e.mute=false}e.inv=1.25;e.cd=0;e.next=null;e.under=false;
  act(e,1.75,[[0,()=>{P(e,"raise",{dur:1,hold:true});sfx("bossPhase",e);sfx("bossRoar",e,{pitch:d.voice||1});if(d.phases[n-2])NB.ui.banner(e.name,d.phases[n-2],{boss:true});tele(e,{r:4.8,dur:1,dmg:12,school:d.school,knock:16,onEnd:q=>{boom(q,{crack:1,shake:.9,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,8,{school:d.school,dur:.7})}})}],[.96,()=>{d.onTurn&&d.onTurn(e,n);P(e,"slam",.6)}]],{scene:true});NB.emit("bossPhase",{ent:e,phase:n})}
function kingAI(e,dt){
  const d=e.def,t=look(e);if(e.cd>0)e.cd-=dt;for(let i=0;i<e.cds.length;i++)if(e.cds[i]>0)e.cds[i]-=dt;
  if(e.born>0){e.born-=dt;C.halt(e);if(t)e.face=NB.ang(e,t);return}
  if(e.stagger){C.halt(e);return}
  if(e.act&&e.act.scene){runAct(e,dt);return}
  const mark=d.turns&&d.turns[e.phase-1],held=!!grip&&grip.e===e;
  if(mark!==undefined&&e.hp/e.maxHp<mark&&e.inv<=0&&!e.under&&!held&&!(e.act&&e.act.whole)){turnUp(e);return}
  if(e.cast){C.halt(e);if(t)face(e,t,e.slowTurn||2,dt);return}
  if(e.act){runAct(e,dt);return}
  if(!t){search(e,dt);return}
  const dist=NB.dist(e,t)-t.r-e.r*.5,mate=partner(e),h=HERO();
  if(grip||flight){C.halt(e);if(!held&&dist<5)go(e,NB.ang(t,e),.6,dt);face(e,t,d.turn,dt);return}
  if(e.next&&e.cd>.15&&!e.rest)e.cd=.15;
  if(e.cd<=0&&h){const busy=!!mate&&(!!mate.act||!!mate.cast);let ok=true;
    /* two kings: never at the same moment, never while the other one inhales, and only while the hero has somewhere to go */
    if(mate)ok=busy?!mate.cast&&!(mate.act&&mate.act.scene)&&!(mate.lastA&&mate.lastA.long)&&NB.time-lastKing>.95&&!covered(h)&&openShare(h)>.6:NB.time-lastKing>.7;
    if(ok){duet=busy;let i=-1,linked=false;if(e.next&&!mate){const n=e.next;e.next=null;i=d.atk.findIndex(a=>a.id===n);const a=d.atk[i];if(!a||dist<(a.min||0)||dist>(a.max??99)||(a.phase||1)>e.phase||(a.until&&e.phase>a.until)||!a.when(e,t,dist))i=-1;linked=i>=0}
      if(i<0)i=pickAtk(e,t,dist);duet=false;
      if(i>=0){const a=d.atk[i];e.lastA=a;e.cds[i]=Math.max(e.cds[i],a.cd||0);C.halt(e);lastKing=NB.time;if(linked)e.breath=true;else if(e.phase>1&&a.then&&!mate&&chance(.5))e.next=pick(a.then);a.go(e,t,dist);return}}}
  if(e.breath){e.breath=false;e.cd=Math.max(e.cd,1.5)}
  if(d.flit&&d.flit(e,t,dist,dt))return;
  const[a,b]=mate&&d.pref2||d.pref;if(dist>b)go(e,NB.ang(e,t),dist>9?clamp(1+(dist-9)*.22,1,2.2):1,dt);else if(dist<a)go(e,NB.ang(t,e),.5,dt);else orbit(e,t,dist,dt,(a+b)/2,.5);
  face(e,t,d.turn,dt)}

/* ---- the eldest ---- */
const hic=e=>{P(e,"spit",.5);sfx("heave",e,{pitch:.7});const a=e.face;fly(e.x+sin(a)*4.6,e.z+cos(a)*4.6,.42,1.2)};
king("threekings",{name:"Azure Lion King",title:"Eldest Brother. He Once Swallowed an Army",model:"azlion",school:"gale",voice:.8,hp:950,r:1.4,h:3.5,speed:3.7,mass:60,turn:3.2,accel:5,gap:[.9,1.35],pref:[1.6,4],pref2:[1.8,4.6],turns:[.62],
 phases:["He has stopped being polite about the size of his mouth"],blurb:"Left his master's gate one afternoon for a bite to eat. That was the city.",
 flush:(e,h)=>{if(!grip)underfoot(e,h,{lob:"rock",r:1.9,dmg:15,school:"steel",sfx:"slam"})},
 atk:[
  {id:"paw",duet:true,then:["pounce","shake"],w:4,max:3.8,go(e,t){const s=[[0,()=>{re(e,t);cut(e,{an:"windP",dur:.82,len:5.3,arc:1.95,dmg:19,knock:8})}],[.78,()=>P(e,"strikeP",.35)],[1.08,()=>{re(e,t,1.2);cut(e,{an:"windQ",dur:.68,len:5.3,arc:1.95,dmg:19,knock:8,dir:-1})}],[1.72,()=>P(e,"strikeQ",.35)]],p3=e.phase>1&&!partner(e);
    if(p3)s.push([2.05,()=>{re(e,t,1.2);P(e,"windB",.85);smash(e,2.7,{r:3.1,dur:.85,dmg:22})}],[2.86,()=>P(e,"slam",.5)]);
    act(e,p3?3.45:2.35,s,{tick(e,a,dt){if(a.t>.78&&a.t<.92||a.t>1.72&&a.t<1.86)glide(e,e.face,5,dt)}})}},
  {id:"pounce",then:["paw","roar"],w:4,min:3.6,max:13,cd:5,go(e,t){const q0=inRoom(t.x,t.z,1.4),p=C.free(q0.x,q0.z,e.r),x0=e.x,z0=e.z,two=e.phase>1&&!partner(e);e.face=NB.ang(e,p);act(e,two?2.75:2,[[0,()=>{P(e,"windC",{dur:.45,hold:true});sfx("growl",e,{pitch:.6});tele(e,{x:p.x,z:p.z,r:3.1,dur:1.25,dmg:23,knock:12,onEnd:q=>boom(q,{crack:1,shake:.75,sfx:"bossSlam"})})}],[.45,()=>{P(e,"leap",.8);sfx("leap",e,{pitch:.7})}],[1.22,()=>P(e,"slam",.5)],...(two?[[1.4,()=>tele(e,{shape:"ring",x:p.x,z:p.z,inner:3.1,r:6.2,dur:.9,dmg:19,school:"gale",onEnd:q=>ringHit(q,"gale")})]]:[])],
     {tick(e,a){const k=clamp((a.t-.45)/.78,0,1);e.ghost=e.flying=k>0&&k<1;if(k>0&&a.t<1.3){const q=k*k*(3-2*k);e.x=lerp(x0,p.x,q);e.z=lerp(z0,p.z,q)}}})}},
  /* half the hall is in front of him. The other half is behind him */
  {id:"roar",then:["pounce"],w:3,cd:8,max:9,go(e,t){re(e,t);act(e,2.15,[[0,()=>{P(e,"windR",{dur:1.2,hold:true});sfx("sackWind",e,{vol:.5,pitch:1.3});tele(e,{shape:"cone",len:10,arc:2.5,dur:1.25,dmg:21,school:"gale",knock:17,onEnd:q=>{P(e,"roar",.75);sfx("bossRoar",e,{pitch:.75});NB.render.shake(.8);for(let i=1;i<5;i++)C.after(i*.06,()=>NB.fx.slash(q.x,q.z,q.ang,{school:"gale",len:i*2.4,arc:2.4,y:1.1,heavy:i>2}))}})}]])}},
  /* he coughs up what is left of the army: helmets. Later some of the men come with them */
  {id:"army",duet:true,then:["paw"],w:3,cd:8,min:2,go(e,t){const n=partner(e)?4:4+e.phase*2,s=[[0,()=>{P(e,"windR",{dur:.55,hold:true});sfx("heave",e,{pitch:.8})}],[.5,()=>P(e,"spit",.5)]];for(let i=0;i<n;i++)s.push([.5+i*.15,()=>{const h=aimAt(t,e),a=rand(TAU),k=i%3?rand(2.2,5):0,p=inRoom(h.x+sin(a)*k,h.z+cos(a)*k,1);if(i%2)P(e,"spit",.3);sfx("foeShoot",e,{vol:.6,pitch:.8});lob(e,p.x,p.z,1.1,{school:"steel",visual:"gong",high:4.2,r:.01});tele(e,{x:p.x,z:p.z,r:1.75,dur:1.1,dmg:16,school:"steel",onEnd:q=>{boom(q,{sfx:i%2?0:"cymbalClash",crack:1});if(i<2&&e.alive&&e.phase>1&&!partner(e)&&count("bonecitizen")<3)NB.foes.spawn("bonecitizen",q.x,q.z,{add:true})}})}]);act(e,1.5+n*.15,s,{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
  {id:"shake",phase:2,solo:true,then:["roar"],w:3,cd:7,go(e){const a0=rand(TAU);act(e,2.4,[[0,()=>{P(e,"windR",.7);sfx("foeCast",e)}],[.65,()=>{P(e,"shake",1.2);sfx("whip",e);orbs(e,15,4,a0,{speed:5.4,dmg:13,r:.34,range:18,y:1.1,school:"gale"})}],[1.2,()=>{sfx("whip",e,{pitch:1.1});orbs(e,15,4,a0+PI/15,{speed:5.4,dmg:13,r:.34,range:18,y:1.1,school:"gale"})}]])}},
  /* the mouth: leave the red, get behind him, or stop him with a skill that interrupts. Inside: hit everything */
  {id:"swallow",long:true,w:34,cd:19,first:5.5,max:9,when:()=>!grip&&!flight,go(e,t){const D=2.05;re(e,t);e.slowTurn=.85;let q=null,ate=false;P(e,"inhale",{loop:true});sfx("sackWind",e,{pitch:.8});
     C.startCast(e,{name:"Open Wide",dur:D,school:"gale",move:0,onTick(dt){const h=HERO();if(q)q.ang=e.face;if(!h||!h.alive||!e.cast)return;const a=NB.ang(h,e),r=NB.dist(h,e),off=abs(NB.wrap(NB.ang(e,h)-e.face)),k=clamp(e.cast.t/D,0,1);if(r<11&&r>1.9&&off<1.15&&!(h.dashT>0)){const v=(1.1+2.9*k)*dt;h.x+=sin(a)*v;h.z+=cos(a)*v;C.collide(h)}
        if(chance(dt*46)){const b=e.face+rand(-.85,.85),l=rand(4,10),x=e.x+sin(b)*l,z=e.z+cos(b)*l;chips(chance(.4)?"petal":"feather",x,rand(.3,2),z,b+PI,.1,1,10,1.4,1,[R.azuL,R.boneD,R.furL])}},
       onStop(){e.slowTurn=0;if(q)C.dropTele(q);P(e,"idle",{loop:true})},
       onDone(){e.slowTurn=0;P(e,"snap",.45);sfx("bite",e,{pitch:.6});NB.render.shake(.6);e.cd=Math.max(e.cd,.9);
         if(ate&&seize(e,{belly:true,need:5,dur:2.3,say:"Swallowed! Hit him from inside!",
           free:k=>{hic(k);callout(k,"Hic!","#ffd35c",1.2);NB.fx.explode(k.x+sin(k.face)*1.6,k.z+cos(k.face)*1.6,2.4,{school:"gale",dur:.4});stagger(k,3)},
           end:k=>{const h=HERO();C.damage(k,h,18*k.pow,{school:"steel",kind:"hit"});hic(k);k.cd=1.1}})){e.full=true;P(e,"idle",{loop:true});NB.fx.ring(e.x,e.z,2.6,{school:"gale",dur:.4})}}});
     q=tele(e,{shape:"cone",len:4.6,arc:1.7,dur:D-.03,dmg:0,school:"gale",onHit:h=>{if(h===HERO()&&h.alive)ate=true}})}}]});

/* ---- the second ---- */
king("whiteelephant",{name:"White Elephant King",title:"Second Brother. The Saddle Is Still On",model:"wheleph",school:"glass",voice:.65,hp:900,r:1.4,h:4.8,speed:2.9,mass:80,turn:2.6,accel:4,gap:[1,1.45],pref:[2,4.6],pref2:[4.2,7],turns:[.5],
 phases:["He puts his foot down, and the hall comes with it"],blurb:"Six tusks, a lovely voice, and no idea where his master thinks he is.",
 flush:(e,h)=>{if(!grip)underfoot(e,h,{lob:"rock",r:1.9,dmg:15,school:"steel",sfx:"slam"})},
 atk:[
  {id:"lance",duet:true,then:["march"],w:4,max:6.4,go(e,t){const n=partner(e)?1:1+e.phase,s=[];let u=0;for(let i=0;i<n;i++){const w=i?.68:.92,u0=u;s.push([u0,()=>{re(e,t,i?1.3:9);P(e,"wind",w);tele(e,{shape:"line",ang:e.face,len:8.4,w:1.55,dur:w,dmg:20,knock:9,onEnd:q=>{NB.fx.beam(q.x+sin(q.ang)*1.5,1.3,q.z+cos(q.ang)*1.5,q.x+sin(q.ang)*8.4,1.1,q.z+cos(q.ang)*8.4,{school:"steel",w:.3,dur:.2});sfx("heave",e,{pitch:1.2})}})}],[u0+w-.04,()=>P(e,"strike",.34)]);u+=w+.34}act(e,u+.55,s)}},
  /* three steps, and every one is an earthquake */
  {id:"march",long:true,then:["quake","lance"],w:3,cd:7,min:1.5,go(e,t){const s=[],W=[1,.8,.8];let u=0;W.forEach((w,i)=>{const u0=u;s.push([u0,()=>{re(e,t,1.6);P(e,i%2?"windE":"windF",w);smash(e,2.3,{r:2.9,dur:w,dmg:19,knock:9,shake:.55})}],[u0+w-.04,()=>P(e,i%2?"stompE":"stomp",.32)]);u+=w+.24});act(e,u+.5,s,{tick(e,a,dt){let k=0;for(const w of W){if(a.t>k+w*.35&&a.t<k+w*.8)glide(e,e.face,3.4,dt);k+=w+.24}}})}},
  {id:"trunk",solo:true,w:14,min:1.6,max:6.4,cd:11,first:3.5,when:()=>!grip&&!flight,go:(e,t)=>snatch(e,t,{wind:1.05,len:7.4,w:1.7,dmg:8,dmg2:15,need:4,hold:1.25,far:8})},
  /* rings that swap: what was safe is next */
  {id:"quake",then:["lance"],solo:true,w:4,cd:9,go(e){const b=2.75,set=o=>()=>{for(let i=o;i<5;i+=2)tele(e,{shape:i?"ring":"circle",inner:i*b,r:(i+1)*b,dur:1.15,dmg:20,school:i?"glass":"steel",knock:6,onEnd:q=>{NB.fx.ring(q.x,q.z,q.r,{school:"steel",dur:.4});if(i===o){sfx("bossSlam",e);NB.render.shake(.8);NB.fx.ground(e.x,e.z,3.5,{school:"steel",dur:2.5})}}})},n=e.phase>1?3:2,s=[];for(let i=0;i<n;i++)s.push([i*1.32,()=>{P(e,"raise",{dur:1.1,hold:true});set(i%2)()}],[i*1.32+1.1,()=>P(e,"slam",.22)]);act(e,n*1.32+.5,s)}},
  {id:"tusks",phase:2,solo:true,w:4,min:3,cd:10,when:(e,t)=>K.reach(e,NB.ang(e,t))>5,go(e,t){const h=aimAt(t,e),len=Math.max(4,K.reach(e,NB.ang(e,h),30));rush(e,h,{wind:1.1,time:len/19,len,w:3.1,dmg:25,knock:18,anim:"lean",strike:"rush",cry:"bullCharge",rec:.4,tick(e,dt){if(chance(dt*26))NB.fx.burst(e.x,.2,e.z,{school:"steel",n:5,speed:3,size:.26,up:3})},end(e){NB.render.shake(1);NB.fx.ground(e.x,e.z,2.8,{school:"steel",dur:3});sfx("bossSlam",e);stagger(e,2.5)}})}},
  /* a jet from the trunk that sweeps the hall. Walk with it, or slip behind him */
  {id:"spout",phase:2,solo:true,w:4,cd:12,first:3,go(e,t){const n=13,g=.17,st=.2,h=aimAt(t,e),dir=chance(.5)?1:-1,a0=NB.ang(e,h)-dir*n*st*.42,s=[[0,()=>{P(e,"windS",{dur:.9,hold:true});sfx("wave",e,{vol:.7})}],[.92,()=>P(e,"spout",{loop:true})]];
     for(let i=0;i<n;i++)s.push([i*g,()=>tele(e,{shape:"line",ang:a0+dir*i*st,len:14,w:1.6,dur:1,dmg:18,school:"rime",knock:5,onEnd:q=>{e.face=q.ang;NB.fx.beam(q.x+sin(q.ang)*1.6,1.9,q.z+cos(q.ang)*1.6,q.x+sin(q.ang)*q.len,.3,q.z+cos(q.ang)*q.len,{school:"rime",w:.5,dur:.2});if(i%3===0)sfx("splash",e,{vol:.6})}})]);act(e,n*g+1.55,s,{tick(e,a,dt){if(a.t<.9)e.face=NB.turn(e.face,a0,4*dt)}})}}]});

/* ---- the third ---- */
/* one crossing of the hall in the blink of an eye, along a lane that was marked before */
const zip=(e,x,z,ang,len,w)=>{const x1=x+sin(ang)*len,z1=z+cos(ang)*len;e.face=ang;NB.fx.beam(x,1.2,z,x1,1.2,z1,{school:"radiant",w:.5,dur:.26});NB.fx.beam(x,.5,z,x1,.5,z1,{school:"gale",w:w*.4,dur:.22});e.x=x1;e.z=z1;C.collide(e);sfx("dash",e,{pitch:.7});for(let i=1;i<5;i++)chips("feather",x+sin(ang)*len*i/5,1.2,z+cos(ang)*len*i/5,ang,1.2,2,5,2.4,1.5,[OG.fl,OG.f])};
/* through a point p, 12 m to both sides or to the wall: farther than that the camera cannot hold him and the hero together */
const chord=(x,z,ang,r=1.2)=>{let a=0,b=0;const m=(k,s)=>!wall(x+sin(ang)*k*s,z+cos(ang)*k*s,r);while(a<12&&m(a+.6,-1))a+=.6;while(b<12&&m(b+.6,1))b+=.6;return{x:x-sin(ang)*a,z:z-cos(ang)*a,len:a+b,mid:a}};
const perch=1.25;
const away=(e,on,sec=1.7)=>{if(on)e.lk5=NB.lock===e;else C.after(.02,()=>{if(e.lk5&&e.alive&&!NB.lock)C.setLock(e)});e.under=e.ghost=e.untargetable=on;e.gone1=on;e.inv=on?sec:0;const sh=S.sh;if(on&&sh){sh.x=e.x;sh.z=e.z;sh.chase=true;sh.gx=undefined}};
/* one leap: u the start, gone from u+.4, marked at u+.4+w, down after another d. mark(p) hangs up the warning */
const leap1=(e,t,s,u,w,d,big,mark,after)=>{let p={x:0,z:0};s.push([u,()=>{P(e,"up",{dur:.4,hold:true});sfx("leap",e,{pitch:1.3});NB.fx.ring(e.x,e.z,3,{school:"gale",dur:.4})}],[u+.4,()=>{away(e,true,w+d+.2);const sh=S.sh;if(sh){sh.want=.66;sh.big=big}}],
  [u+.4+w,()=>{const h=aimAt(t,e),q=inRoom(h.x+(h.vx||0)*.12,h.z+(h.vz||0)*.12,1.6);p=C.free(q.x,q.z,e.r);if(S.sh){S.sh.chase=false;S.sh.gx=p.x;S.sh.gz=p.z}mark(p)}],[u+.4+w+d-.38,()=>{e.gone1=false;e.x=p.x;e.z=p.z;e.model.root.visible=true;P(e,"fall",{dur:.38,hold:true})}],[u+.4+w+d,()=>{away(e,false);e.x=p.x;e.z=p.z;if(S.sh)S.sh.want=0;after(p)}])};
/* while he is up there he is not drawn, and his place is under the shadow */
const aloft=e=>{if(!e.gone1)return;if(e.model.s.k>=1||e.model.root.visible===false)e.model.root.visible=false;const sh=S.sh;if(sh){const q=inRoom(sh.x,sh.z,1.6);e.x=q.x;e.z=q.z}};
king("goldroc",{name:"Golden-Winged Roc",title:"Third Brother. Ninety Thousand Miles in One Beat",model:"roc1",school:"radiant",voice:1.45,hp:850,r:.95,h:3.5,speed:5.6,mass:40,turn:7,accel:9,gap:[.85,1.25],pref:[1.8,4.8],turns:[.55,.13],
 phases:["Now he unfolds","He has nothing left but the fall"],blurb:"The Buddha calls him a relative. It is not clear that he means it kindly.",
 flush:(e,h)=>underfoot(e,h,{drop:"arrow",r:1.9,dmg:17,school:"radiant",sfx:"arrowHit"}),
 onTurn(e,n){if(n===2){const m=NB.models.foe("roc2");C.swapModel(e,m);m.appear(.35);e.r=1.5;e.h=m.h;e.pref=null;e.speed*=1.05;C.collide(e);NB.fx.explode(e.x,e.z,5.5,{school:"radiant",dur:.7});for(let i=0;i<3;i++)chips("feather",e.x,2,e.z,0,PI,24,8,8,2,[OG.fl,OG.f,OG.tip]);sfx("bossRoar",e,{pitch:1.25});NB.render.shake(1)}else e.last=true},
 /* never quite where he was */
 flit(e,t,dist,dt){e.flT=(e.flT??1)-dt;if(e.flT>0||dist>8||C.flag(e,"chill"))return false;e.flT=rand(1.5,2.4);const s=chance(.5)?1:-1,a=NB.ang(t,e)+s*rand(.8,1.4),r=clamp(dist+t.r,2.6,4.6)+e.r*.5,p=inRoom(t.x+sin(a)*r,t.z+cos(a)*r,1.6),g=NB.ang(e,p),D=hyp(p.x-e.x,p.z-e.z);if(D<1)return false;act(e,.3,[[0,()=>{e.ghost=true;NB.fx.trail(e,{school:"radiant",dur:.3});sfx("gust",e,{vol:.35,pitch:1.4})}]],{tok:false,tick(e,a,dt){if(a.t<.24)glide(e,g,Math.min(26,D/.22),dt);e.moving=9;face(e,aimAt(t,e),12,dt)}});const c=e.cd;C.after(.31,()=>{if(e.alive&&!e.act&&e.cd>c)e.cd=c});return true},
 atk:[
  {id:"halberd",then:["cross","quills"],w:4,max:3.7,go(e,t){const L=e.phase>1?5.8:4.7;act(e,2.95,[[0,()=>{re(e,t);cut(e,{an:"wind",dur:.66,len:L,arc:1.85,dmg:16,knock:5})}],[.62,()=>P(e,"strike",.28)],[.86,()=>{re(e,t,1.7);cut(e,{an:"wind2",dur:.58,len:L,arc:1.85,dmg:16,knock:5,dir:-1})}],[1.4,()=>P(e,"strike2",.28)],[1.6,()=>{re(e,t,1.9);P(e,"wind3",.62);tele(e,{shape:"line",ang:e.face,len:7.4,w:1.5,dur:.62,dmg:21,knock:11,school:"radiant",onEnd:q=>{NB.fx.beam(q.x+sin(q.ang),1.2,q.z+cos(q.ang),q.x+sin(q.ang)*7.4,1.1,q.z+cos(q.ang)*7.4,{school:"radiant",w:.4,dur:.22});sfx("heave",e,{pitch:1.5})}})}],[2.18,()=>P(e,"strike3",.35)]],{tick(e,a,dt){if(a.t>.62&&a.t<.74||a.t>1.4&&a.t<1.52)glide(e,e.face,7,dt)}})}},
  /* across the hall and back. After the last crossing he has to land */
  {id:"cross",then:["halberd"],w:5,cd:6,go(e,t){const n=e.phase>1?4:3,W=e.phase>1?3:2,s=[];let u=0,q=null;for(let i=0;i<n;i++){const w=i?.62:.9,u0=u;s.push([u0,()=>{const h=aimAt(t,e),a=NB.ang(e,i%2?ahead(h,.35):h);e.face=a;let l=3;while(l<26&&!wall(e.x+sin(a)*(l+.5),e.z+cos(a)*(l+.5),e.r))l+=.5;l=Math.min(l,NB.dist(e,h)+8);q={x:e.x,z:e.z,a,l};P(e,"lean",{dur:w,hold:true});tele(e,{shape:"line",ang:a,len:l,w:W,dur:w+.05,dmg:19,school:"radiant",knock:8})}],[u0+w,()=>{P(e,"rush",{dur:.2,hold:true});e.ghost=true;zip(e,q.x,q.z,q.a,q.l,W);NB.render.shake(.25)}],[u0+w+.14,()=>{e.ghost=false;P(e,"idle",{loop:true})}]);u+=w+.26}act(e,u+perch,s)}},
  {id:"quills",then:["cross","skyfall"],w:3,cd:5,min:2,go(e,t){const f=i=>()=>{P(e,"fanS",.35);sfx("bow",e,{pitch:.8});const a=NB.ang(e,aimAt(t,e));for(let k=-3;k<=3;k++)shot(e,a+(k+(i%2)*.5)*.2,{speed:9.5,dmg:12,r:.3,range:18,y:1.15,school:"radiant",visual:"arrow"})};act(e,e.phase>1?2.5:2.1,[[0,()=>{P(e,"fanW",{dur:.75,hold:true});sfx("foeCast",e);sight(e,.7,4)}],[.75,f(0)],[1.0,()=>P(e,"fanW",{dur:.4,hold:true})],[1.42,f(1)],...(e.phase>1?[[1.62,()=>P(e,"fanW",{dur:.3,hold:true})],[2,f(2)]]:[])],{tick(e,a,dt){face(e,aimAt(t,e),4,dt)}})}},
  /* up into the light. Watch the shadow, not the sky */
  {id:"skyfall",then:["halberd"],w:4,cd:9,first:4,go(e,t){const n=e.phase>1?2:1,s=[];for(let i=0;i<n;i++)leap1(e,t,s,i*2.5,.62,.86,.55,p=>tele(e,{x:p.x,z:p.z,r:3.2,dur:.86,dmg:24,school:"radiant",knock:13,onEnd:q=>{boom(q,{crack:1,shake:.9,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,5,{school:"radiant",dur:.45});if(n>1&&e.alive)tele(e,{shape:"ring",x:q.x,z:q.z,inner:3.2,r:6,dur:.8,dmg:18,school:"radiant",onEnd:z=>ringHit(z,"radiant")})}}),()=>P(e,"slam",.4));
     act(e,(n-1)*2.5+1.88+perch,s,{whole:true,tick:aloft})}},
  /* the whole journey at once: five lanes light up one after another, and he flies them in that order */
  {id:"miles",phase:2,then:["halberd"],w:5,cd:12,first:3,go(e,t){const n=5,g=.3,W=2.1,a0=rand(TAU),s=[[0,()=>{P(e,"raise",{dur:.9,hold:true});sfx("foeCast",e,{pitch:1.4});callout(e,"Ninety thousand miles","#ffe08a",1.05)}]],L=[];
     for(let i=0;i<n;i++)s.push([.05+i*g,()=>{const h=aimAt(t,e),a=a0+i*2.2,o=i?(i%2?1:-1)*rand(1.6,3.2):0,p=inRoom(h.x+cos(a)*o,h.z-sin(a)*o,1.4),c=chord(p.x,p.z,a);c.a=a;L[i]=c;tele(e,{shape:"line",x:c.x,z:c.z,ang:a,len:c.len,w:W,dur:1.15,dmg:19,school:"radiant",knock:6,onEnd:()=>{if(!e.alive)return;P(e,"rush",{dur:.2,hold:true});zip(e,c.x,c.z,a,c.len,W)}})}]);s.push([1.05,()=>{e.ghost=true}],[1.25+n*g,()=>{e.ghost=false;P(e,"idle",{loop:true})}]);act(e,1.3+n*g+perch,s)}},
  /* the storm of his wings: it pushes, and gusts come down the hall in stripes that swap */
  {id:"storm",phase:2,w:4,cd:15,first:8,go(e,t){const rm=NB.room,h=aimAt(t,e),fl=rm.w>=rm.d,sd=(fl?h.x:h.z)>0?-1:1,far=fl?rm.w/2-3:rm.d/2-3,q=inRoom(fl?clamp(h.x+sd*12.5,-far,far):clamp(h.x,-4,4),fl?clamp(h.z,-5,5):clamp(h.z+sd*10,-far,far),2),x0=e.x,z0=e.z,a=fl?-sd*PI/2:sd>0?PI:0;
     const set=o=>()=>{const Wd=fl?rm.d:rm.w,Ln=fl?rm.w:rm.d,c=fl?h.z:h.x,k=((c+o+Wd/2)%5.2+5.2)%5.2;let f=true;for(let u=-Wd/2+k;u<Wd/2+1;u+=5.2){const first=f;f=false;tele(e,{shape:"line",x:fl?sd*Ln/2:u,z:fl?u:sd*Ln/2,ang:a,len:Ln,w:2.5,dur:1.15,dmg:18,school:"gale",knock:7,onEnd:q=>{lane(q,"gale",6,{n:6});NB.fx.beam(q.x,.9,q.z,q.x+sin(a)*Ln,.9,q.z+cos(a)*Ln,{school:"gale",w:.5,dur:.25});if(first)sfx("gust",e)}})}};
     act(e,.45+3*1.3+perch,[[0,()=>{P(e,"up",{dur:.9,hold:true});e.ghost=true}],[.38,()=>{e.x=q.x;e.z=q.z;e.face=a;P(e,"storm",{loop:true});sfx("fanBig",e)}],[.5,set(0)],[1.8,set(2.6)],[3.1,set(0)],[4.35,()=>{e.ghost=false;P(e,"idle",{loop:true});e.windy=0}]],{whole:false,tick(e,A,dt){if(A.t>.6&&A.t<4.3){e.face=a;const z=HERO();if(z&&z.alive&&!(z.dashT>0)&&!C.flag(z,"root")){z.x+=sin(a)*1.7*dt;z.z+=cos(a)*1.7*dt;C.collide(z)}if(chance(dt*30)){const k=rand(-1,1);chips("feather",e.x+cos(a)*k*rm.w*.4,rand(.4,2.4),e.z-sin(a)*k*rm.d*.4,a,.08,1,15,1.6,1.1,[OG.fl,OG.f,R.whtD])}}}})}},
  /* with the last of his strength: the whole sky. Then he lies there, and it is up to you */
  {id:"lastdive",phase:3,w:1e4,cd:99,go(e,t){const s=[[0,()=>{sfx("bossRoar",e,{pitch:1.6});NB.fx.ring(e.x,e.z,5,{school:"radiant",dur:.5});dark.want=.75}]];
     leap1(e,t,s,.3,.3,1.2,1.35,p=>{sfx("sackWind",e,{pitch:1.6});tele(e,{x:p.x,z:p.z,r:5.2,dur:1.2,dmg:28,school:"radiant",knock:18,onEnd:q=>{boom(q,{crack:1,shake:1,sfx:"bossSlam"});for(const r of[5,8,11])NB.fx.ring(q.x,q.z,r,{school:"radiant",dur:.35+r*.05});chips("feather",q.x,1.5,q.z,0,PI,40,10,9,2,[OG.fl,OG.f,OG.tip])}})},
       ()=>{dark.want=.25;P(e,"stagger",{loop:true});C.status(e,"offbalance",{dur:5});NB.emit("warn","Finish it!")});act(e,7.4,s,{whole:true,tick:aloft})}}]});

/* ================= the finale ================= */
const LINES={monk:"A buffet. I have been inside bigger people than your brother.",warrior:"You ate a whole city? By yourself? Without soup?",paladin:"I carried the bags all this way. I will not put them down now.",priest:"I am very tired of being on the menu. Come down.",mage:"All that wind, and it only took one feather to make a fan of it.",rogue:"I know hunger. It never once needed a throne.",hunter:"The dog has been waiting for you to land.",warlock:"The city is in my book. All of it. One hand wrote those lines.",deathknight:"I have wings, too. Mine were a present.",demonhunter:"I was furniture for fourteen years. Watch me stand up.",evoker:"Two wheels against two wings. Shall we?",druid:"I keep a garden now. You would make very good compost.",shaman:"I have lost my head once. It is not as final as they say."};
const inHall=(x,z)=>{const p=inRoom(x,z,2),q=C.free(p.x,p.z,1.5);return q};
const begin=e=>{Object.assign(S,{on:true,fell:0,stage:1,lion:e,ele:null,roc:null,wait:0,ang:rand(TAU),cam:null});e.phases=[.62,.36];
  const m=shadowModel(),sh=S.sh=C.entity({team:"none",untargetable:true,fixed:true,flying:true,ghost:true,ignoreClear:true,name:"",type:"rocshadow",x:0,z:-4,h:.1,r:.1,speed:0,model:m});Object.assign(sh,{op:0,want:.3,big:.62,beat:1,ai(q,dt){q.op=q.want}})};
const bringEle=()=>{if(S.ele||S.wait2)return;S.wait2=true;const h=HERO(),r=NB.room,l=S.lion;let b=null,m=-1;for(let i=0;i<14;i++){const a=i/14*TAU,p=inRoom(sin(a)*r.w*.3,cos(a)*r.d*.28,2.2),s=Math.min(9,NB.dist(p,h))+(l.alive?Math.min(6,NB.dist(p,l))*.6:0)-abs(p.x)*.05-Math.max(0,hyp(p.x-h.x,(p.z-h.z)*1.5)-12)*1.2;if(s>m&&!wall(p.x,p.z,1.5)){m=s;b=p}}b=inHall(b?b.x:0,b?b.z:0);
  if(l.alive){cancel(l);l.inv=Math.max(l.inv,1.2);act(l,1.6,[[0,()=>{P(l,"raise",{dur:1.2,hold:true});sfx("bossRoar",l,{pitch:.8});callout(l,"Second brother!","#ffb08a",1.15)}],[1.3,()=>P(l,"slam",.3)]],{scene:true})}
  C.telegraph({src:null,team:"foe",x:b.x,z:b.z,r:3.4,dur:1.5,dmg:18/(1),school:"steel",knock:14,onEnd:q=>{boom(q,{crack:1,shake:1,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,7,{school:"glass",dur:.6})}});
  C.after(1.1,()=>{if(!S.on)return;const e=S.ele=NB.foes.spawn("whiteelephant",b.x,b.z,{boss:true});e.phases=[.5];e.born=1.2;e.model.appear(.02);P(e,"fallin",{dur:.4,hold:true});C.after(.42,()=>{if(e.alive)P(e,"slam",.5)});C.after(.6,()=>NB.ui.banner(e.name,e.title,{boss:true}));lastKing=NB.time+1.2})};
/* a picture with both in it: mostly on the king, wider when the hero stands far away */
const both=(x,z,h,base,o)=>Object.assign({x:lerp(x,h.x,.36),z:lerp(z,h.z,.44)-.1,dist:clamp(base+2+(hyp(h.x-x,(h.z-z)*1.3)-5)*1.1,base+1.5,37),pitch:.84,t:0},o);
const bringRoc=()=>{S.stage=3;S.t3=0;plain(C.zones.filter(z=>z.team==="foe"));for(const q of C.teles.slice())C.dropTele(q);for(const f of NB.ents.slice())if(f.alive&&f.foe&&!f.boss)C.kill(f,null);const h=HERO();h.inv=Math.max(h.inv,4);const c=inHall(0,-NB.room.d*.08),sh=S.sh;dark.want=.6;if(sh){sh.gx=c.x;sh.gz=c.z;sh.want=.6;sh.big=1.25;sh.beat=.5;sh.chase=false}S.cam=both(c.x,c.z,h,19,{hold:2.6,on:c});
  C.after(1.55,()=>{if(!S.on)return;const e=S.roc=NB.foes.spawn("goldroc",c.x,c.z,{boss:true});e.phases=[.55,.13];e.born=2.2;e.inv=2.2;e.model.appear(.02);P(e,"fall",{dur:.42,hold:true});if(NB.game.state==="boss")NB.game.boss=e;
    C.after(.42,()=>{if(!e.alive)return;P(e,"slam",.5);dark.want=.18;if(sh)sh.want=0;boom({x:c.x,z:c.z,r:4.5,school:"radiant"},{crack:1,shake:1,sfx:"bossSlam"});for(const r of[6,10,14])NB.fx.ring(c.x,c.z,r,{school:"gale",dur:.3+r*.04});chips("feather",c.x,1.6,c.z,0,PI,44,9,8,1.8,[OG.fl,OG.f,OG.tip]);const a=NB.ang(c,h),d=NB.dist(c,h);if(d<9){h.kx+=sin(a)*(13-d);h.kz+=cos(a)*(13-d)}sfx("bossRoar",e,{pitch:1.45});P(e,"raise",{dur:.8});
      const G=NB.game,L=[{who:"The Golden-Winged Roc",text:"My brothers ate the people. I ate the city. Sit down, it won't take long.",portrait:"goldenroc"},{who:h.name,text:LINES[h.cls]||"Eighty done. One to go.",portrait:h.cls}],go=()=>{e.born=Math.min(e.born,.7);h.inv=Math.min(h.inv,1);NB.ui.banner(e.name,e.title,{boss:true})};if(G.hold&&NB.ui.dialog)C.after(.75,()=>{if(e.alive&&h.alive)G.hold(done=>NB.ui.dialog(L,()=>{done();go()}));else go()});else go()})})};
/* what is left of him: eighty feathers as long as a man, thrown up and coming down slowly over the whole hall. Runs on the picture clock, so it goes on while the world stands still for the ending */
let plume=null,plGeo=null;const plM=new T.Matrix4(),plQ=new T.Quaternion(),plE=new T.Euler(),plP=new T.Vector3(),plS=new T.Vector3();
const plumes=(x,z)=>{unplume();plGeo=plGeo||NB.mergeParts([[pet(2.06,.72,.03),"#1a1012",{p:[0,-.08,0]}],[pet(1.9,.6,.06),OG.fl,{grad:.35,glow:.12}],...[0,1,2,3].flatMap(i=>[-1,1].map(q=>[pet(.5,.1,.075),i%2?OG.f:"#ffe9a0",{p:[q*.03,.25+i*.27,0],r:[0,0,-q*.75]}])),[pet(.6,.44,.07),OG.tip,{p:[0,1.32,0]}],[cyl(.022,.035,2.3,5),"#fff6d8",{p:[0,.7,.03]}]]);plGeo.userData.shared=true;
  const n=84,m=new T.InstancedMesh(plGeo,NB.paint({double:true}),n),l=[];m.frustumCulled=false;m.castShadow=false;for(let i=0;i<n;i++){const a=i*2.4+rand(.4),d=1.5+14*Math.sqrt((i+.5)/n);l.push({x:x+sin(a)*d*1.15,z:z+cos(a)*d*.8,h:3+rand(4.5),v:rand(.75,1.35),a:rand(TAU),w:rand(1.1,2),s:rand(.42,.8),up:rand(.7,1.1)})}
  NB.render.scene.add(m);plume={m,l,x,z,t:0,g:NB.time}};
const unplume=()=>{if(!plume)return;const m=plume.m;if(m.parent)m.parent.remove(m);m.material.dispose();m.dispose&&m.dispose();plume=null};
NB.on("frame",dt=>{const p=plume;if(!p||!(dt>0))return;const st=NB.game.state;if(!/^(boss|clear|victory|over)$/.test(st)){unplume();return}const g=(NB.time-p.g)/dt;p.g=NB.time;p.t+=Math.min(.05,dt)*(st==="clear"||st==="boss"?clamp(g*1.4,.3,1):1);const t=p.t,cam=NB.render.cam.position;
  for(let i=0;i<p.l.length;i++){const f=p.l[i],k=Math.min(1,t/f.up),q=1-(1-k)*(1-k)*(1-k),y=k<1?lerp(1.2,f.h,q):Math.max(.05+i*.0012,f.h-(t-f.up)*f.v),fall=k>=1&&y>.12,b=fall?Math.min(1,y/1.2):k<1?1:0,sw=sin(t*f.w+f.a);plP.set(lerp(p.x,f.x,q)+sw*.7*b,y,lerp(p.z,f.z,q)+cos(t*f.w*.8+f.a)*.35*b);plE.set(PI/2+sw*.75*b+(1-k)*4,cos(t*f.w+f.a)*.5*b,f.a+sw*.5*b);plQ.setFromEuler(plE);plS.setScalar(f.s*Math.min(1,.3+q)*clamp((plP.distanceTo(cam)-4.5)/4,.001,1));p.m.setMatrixAt(i,plM.compose(plP,plQ,plS))}p.m.instanceMatrix.needsUpdate=true});
/* the last blow of the road */
const curtain=e=>{plumes(e.x,e.z);const x=e.x,z=e.z,h=HERO(),r=NB.room,cs=[OG.fl,OG.f,"#fff2c0"];S.over=true;S.cam=both(x,z,h,18,{pitch:.8,hold:99,slow:true});
  NB.fx.explode(x,z,6,{school:"radiant",dur:.9});sfx("deepU",e);sfx("gong",e,{pitch:.6});for(let i=0;i<4;i++)C.after(.1+i*.13,()=>{NB.fx.ring(x,z,5+i*5,{school:"radiant",dur:.55});NB.render.shake(.6)});
  C.after(.01,()=>{NB.slowmo(.13,1.7);dark.want=0});const sh=S.sh;if(sh){sh.x=x;sh.z=z;sh.gx=undefined;sh.op=sh.want=.7;sh.big=1.2;sh.beat=1.6;sh.leave=true}
  chips("feather",x,2,z,0,PI,60,11,11,2.2,cs);for(let i=0;i<26;i++)C.after(.15+i*.09,()=>chips("feather",x+rand(-9,9),rand(6,9),z+rand(-7,6),0,PI,3,1.4,.4,1.9,cs));C.after(.5,()=>{NB.fx.column(x,z,{school:"radiant",dur:1.6,r:2.4});sfx("lotus",e)});C.after(1.2,()=>NB.fx.burst(x,1.5,z,{school:"radiant",n:40,speed:9,size:.3,up:6}))};
NB.on("death",({ent})=>{if(!S.on||!ent.def||!ent.def.king)return;S.fell++;S.wait=0;if(ent===S.lion)ungrip();else if(grip&&grip.e===ent)ungrip();if(ent===S.roc){curtain(ent);return}
  const o=partner(ent);if(o){o.hurry*=.85;C.after(.5,()=>{if(o.alive&&!o.act&&!o.cast&&!o.stagger){callout(o,"Brother?","#cfe3ea",1.1);act(o,1.5,[[0,()=>P(o,"mourn",{dur:1.4})]],{scene:true})}})}if(S.sh&&ent!==S.roc){S.sh.big+=.18;S.sh.want=Math.min(.45,S.sh.want+.08);sfx("bossRoar",S.sh,{vol:.5,pitch:1.8})}});
const finale=dt=>{if(!S.on)return;const st=NB.game.state,sh=S.sh,h=HERO(),r=NB.room;
  if(sh&&!sh.gone){if(sh.leave){sh.face=NB.turn(sh.face,PI,3*dt);const v=9;sh.x+=sin(sh.face)*v*dt;sh.z+=cos(sh.face)*v*dt;sh.want=Math.max(0,sh.want-dt*.3)}
    else if(sh.chase&&h){const d=NB.dist(sh,h);sh.face=d>.3?NB.turn(sh.face,NB.ang(sh,h),6*dt):sh.face;sh.x=damp(sh.x,h.x,4.6,dt);sh.z=damp(sh.z,h.z,4.6,dt)}
    else if(sh.gx!==undefined){sh.x=damp(sh.x,sh.gx,3.4,dt);sh.z=damp(sh.z,sh.gz,3.4,dt)}
    else if(S.stage<3){S.ang+=dt*.62;const x=sin(S.ang)*r.w*.32,z=cos(S.ang)*r.d*.3-1;sh.face=Math.atan2(cos(S.ang)*r.w*.32,-sin(S.ang)*r.d*.3);sh.x=x;sh.z=z}
    sh.model.root.position.set(sh.x,0,sh.z);sh.model.root.rotation.y=sh.face}
  if(st!=="boss"||!h||!h.alive)return;
  const l=S.lion;if(S.stage===1&&(l.hp<l.maxHp*.36||!l.alive)&&!(grip&&grip.e===l)){if(l.alive||(S.wait+=dt)>.9){S.stage=2;S.wait=0;bringEle()}}
  else if(S.stage===2&&S.fell>=2&&S.ele&&!S.ele.alive&&!l.alive&&(S.wait+=dt)>1.3)bringRoc()};
/* camera for the two great moments: glides there, stays, glides back */
NB.on("frame",dt=>{const c=S.cam;if(!c)return;const v=NB.render.view,st=NB.game.state;if(!S.on||!/^(boss|clear|victory)$/.test(st)&&!(st==="over"&&S.over)){S.cam=null;if(v.override&&v.override.r5)v.override=null;return}c.t+=NB.game.paused?0:dt;const f=NB.render.focus();if(!v.override||!v.override.r5)v.override={r5:1,x:f.x,z:f.z,dist:(v.now||v).dist,pitch:(v.now||v).pitch};const o=v.override,ret=c.t>c.hold;if(c.slow&&S.over&&HERO()&&c.t>3.4){c.x=HERO().x;c.z=HERO().z-1;c.dist=13;c.pitch=.7}
  if(c.on&&HERO())Object.assign(c,both(c.on.x,c.on.z,HERO(),19,{t:c.t}));const n=v.now||v,T0=ret?{x:f.x,z:f.z,dist:n.dist,pitch:n.pitch}:c,k=c.slow?1.7:ret?5:3.6;o.x=damp(o.x,T0.x,k,dt);o.z=damp(o.z,T0.z,k,dt);o.dist=damp(o.dist,T0.dist,k,dt);o.pitch=damp(o.pitch,T0.pitch,k,dt);if(ret&&c.t>c.hold+.9){S.cam=null;v.override=null}});
const wipe=()=>{unplume();seen0(HERO());const h=HERO();if(h&&(grip||flight)){h.y=0}grip=flight=null;devils.length=0;S.on=S.over=false;S.wait2=false;S.sh=S.lion=S.ele=S.roc=null;S.cam=null;S.stage=0;S.fell=0;lastKing=-9;duet=false};
NB.on("roomStart",wipe);NB.on("runStart",wipe);
NB.system("ridge",dt=>{gripStep(dt);devilStep(dt);finale(dt)},26);

/* ================= the kingdom ================= */
NB.foes.kingdom(RG,{norm:[1,.87,1],types:["wolfrunner","falcon","tuskguard","windborer"],boss:"threekings",rim:"#e8dcff",school:"gale",born:"grow",
 rush:{wolfrunner:"leap"},shot:{falcon:"feather",windborer:"twister"},shot2:{windborer:"clang"},blow:{tuskguard:"slam"},pant:{falcon:"Out of feathers",windborer:"Out of breath"},kingsLeft:()=>S.on?3-S.fell:3});
/* the kings bring their own way of fighting */
const spawn0=NB.foes.spawn;NB.foes.spawn=(id,x,z,o)=>{const e=spawn0(id,x,z,o);if(e&&e.def&&e.def.king){e.ai=kingAI;if(e.type==="threekings")begin(e)}return e};
NB.foes.finale=S;NB.foes.openShare=openShare;

/* ================= portraits of the three brothers. The HUD module loads later, so they are hung up when everything is there ================= */
const hang=()=>{const U=NB.kit.ui;if(!U||!U.PT||U.PT.azurelion)return;const{PT,P2,mir,circ,line,beastEye,curlD,at,light,strands}=U,both=(f)=>{for(const s of[0,1])f(q=>s?mir(q):P2(q),s?1:-1)};
 PT.azurelion={sc:"gale",c:"#7fa8ea",f(p,g){const A=["#a4caff","#3f69bc","#16295a"],M=["#7194dc","#26428c","#0c1838"];
   p(P2("M-6 128C-2 102 22 92 44 88L84 88C106 92 130 102 134 128Z"),"cin",{n:22});
   for(const[n,rx,ry,q]of[[13,54,50,14],[11,41,40,12]])for(let i=0;i<n;i++){const a=i/n*TAU+(q>12?.2:0),x=64+cos(a)*rx,y=52+sin(a)*ry;p(circ(x,y,q),M,{n:4,ink:2.6,b:[x-q,y-q,x+q,y+q]});line(g,curlD(x,y,q*.62,i%2?1:-1),2.8,"#b4d0ff",.85)}
   p(P2("M64 14C90 14 103 32 101 54C101 76 92 90 84 97C76 104 52 104 44 97C36 90 27 76 27 54C25 32 38 14 64 14Z"),A,{n:34,b:[26,14,102,102]});g.fillStyle="rgba(10,20,60,.28)";g.fill(P2("M76 16C94 22 103 36 101 54C101 76 92 90 80 99C92 74 92 40 76 16Z"));
   p(P2("M33 77C44 83 56 81 64 76C72 81 84 83 95 77C99 101 84 119 64 119C44 119 29 101 33 77Z"),["#e8543c","#86191b","#240507"],{n:8,ink:3});p(P2("M45 107C52 95 76 95 83 107C78 117 50 117 45 107Z"),["#ffb8a8","#e0705e","#8a2a2a"],{n:3,ink:1.6});
   for(const[x,h]of[[41,12],[50,8],[57,7],[71,7],[78,8],[87,12]])p(P2("M"+(x-4)+" 80L"+(x+4)+" 80L"+x+" "+(81+h)+"Z"),"cream",{n:0,ink:1.8,edge:.8});for(const[x,h]of[[46,10],[82,10],[56,6],[72,6]])p(P2("M"+(x-3.6)+" 114L"+(x+3.6)+" 114L"+x+" "+(112-h)+"Z"),"cream",{n:0,ink:1.6,edge:.8});
   /* somebody's helmet, still between his teeth */
   p(P2("M60 98C60 90 74 90 74 98L77 101L57 101Z"),"brass",{n:2,ink:1.8});line(g,"M67 92l0 -5",2.2,"#c23a2a",1);
   p(P2("M64 63C50 58 34 65 31 78C44 85 56 82 64 75C72 82 84 85 97 78C94 65 78 58 64 63Z"),"bone",{n:12,ink:2.6});for(const s of[-1,1])for(let i=0;i<3;i++)p(circ(64+s*(13+i*6),71+i%2*3,1.4),"ink",{n:0,ink:0,edge:0});p(P2("M52 58C56 51 72 51 76 58C75 66 69 69 64 69C59 69 53 66 52 58Z"),["#6a5a7a","#2a2038","#0c0814"],{n:3,ink:2.2});line(g,"M57 57q6 -3 11 -1",1.8,"#c8b8e0",.8);
   for(const s of[-1,1])beastEye(g,64+s*18,48,8.4,7.4,"#ff9a2c",{glow:"#ffb84a",lid:.26,lidc:"#3158a4",look:.6});both(m=>p(m("M59 43C50 29 36 22 17 23C24 27 26 31 26 34C20 34 15 37 11 42C26 46 46 50 58 49Z"),"gold",{n:9,ink:2.6}));
   both(m=>{p(m("M34 26C24 20 20 8 26 0C36 2 46 10 48 20Z"),A,{n:4,ink:2.6});line(g,m("M36 20C31 16 29 10 30 6"),3,"#ffb4a6",.7)});p(P2("M58 20C58 12 62 8 64 2C66 8 70 12 70 20C70 30 58 30 58 20Z"),"gold",{n:2,ink:2})}};
 PT.whiteelephant={sc:"glass",c:"#e8dcc0",f(p,g){const W=["#fffef6","#e2dbca","#8e8676"],K=["#ffd0c4","#d88a80","#84443e"];
   both(m=>{p(m("M42 30C20 4 -12 10 -12 46C-10 78 10 98 34 90C40 74 42 58 46 46Z"),W,{n:16});p(m("M34 34C20 18 0 22 -2 46C-1 66 12 80 27 78C31 64 34 52 37 44Z"),K,{n:7,ink:1.6});line(g,m("M4 44C10 38 18 38 26 42M6 58C12 54 20 54 28 56"),1.8,"#84443e",.5)});
   p(P2("M-4 128C0 104 24 94 44 88L84 88C104 94 128 104 132 128Z"),["#6fb8a8","#24685e","#0c2e2a"],{n:24});p(P2("M22 106C40 92 88 92 106 106L103 116C84 102 44 102 25 116Z"),"gold",{n:7,ink:2.6});
   p(P2("M64 9C74 1 93 6 97 25C101 41 97 57 89 65C84 74 78 80 64 80C50 80 44 74 39 65C31 57 27 41 31 25C35 6 54 1 64 9Z"),W,{n:34,b:[28,4,100,82]});g.fillStyle="rgba(110,96,80,.22)";g.fill(P2("M76 6C92 8 98 20 97 30C99 46 95 60 88 66C84 74 78 80 68 80C84 60 88 30 76 6Z"));
   for(const[q,k]of[["M42 60C30 66 18 64 12 54C14 72 32 80 47 71Z",0],["M45 68C34 78 22 78 14 72C20 88 40 90 51 78Z",1],["M49 76C42 88 32 92 24 90C32 102 50 98 57 85Z",2]])both(m=>{p(m(q),"cream",{n:5,ink:2.6});p(m(["M42 60L36 62.6L40 73L47 71Z","M45 68L39.6 72.4L44.6 82L51 78Z","M49 76L45.4 82.4L52 90L57 85Z"][k]),"gold",{n:1,ink:1.6})});
   p(P2("M50 50C50 68 47 84 54 99C61 114 82 117 93 107C101 99 97 88 88 89C81 90 83 98 76 98C69 98 70 87 73 77C76 68 78 60 78 50Z"),W,{n:14,ink:3});for(const d of["M51 60q13 5 26 0","M50 69q13 5 25 0","M50 79q12 4 22 -1","M52 89q11 3 18 -2","M57 99q9 1 13 -5","M68 107q5 -3 7 -8","M81 109q1 -5 1 -11"])line(g,d,2,"#8e8676",.75);p(circ(90,95,4.4,3.6),K,{n:0,ink:1.6});
   for(const s of[-1,1]){beastEye(g,64+s*20,46,6.8,6,"#e8a82c",{lid:.44,lidc:"#cfc6b2",ly:.8});line(g,"M"+(64+s*13)+" 44Q"+(64+s*20)+" 38 "+(64+s*29)+" 45",2.8,"#2a2018",.95);line(g,"M"+(64+s*27)+" 43l"+s*5+" -3M"+(64+s*28)+" 46l"+s*5.4+" -1",1.8,"#2a2018",.9);line(g,"M"+(64+s*14)+" 55q"+s*7+" 4 "+s*13+" 0",1.8,"#8e8676",.8)}
   p(P2("M31 27Q64 13 97 27L98 37Q64 23 30 37Z"),"gold",{n:8,ink:2.6});p(P2("M53 19L75 19L73 41L64 47L55 41Z"),"cin",{n:4,ink:2.4});p(circ(64,30,5.4),"gold",{n:1,ink:1.8});p(P2("M64 8C54 0 54 -12 64 -20C74 -12 74 0 64 8Z"),"cin",{n:5,ink:2.4});for(const s of[-1,1])p(at(P2("M64 14C84 40 84 80 64 110C44 80 44 40 64 14Z"),64+s*14,3,.24,s*34),"gold",{n:2,ink:2})}};
 PT.goldenroc={sc:"radiant",c:"#ffcf62",f(p,g){const F=["#fff2b0","#ffc24a","#a85a14"],D=["#ffd888","#dc8f26","#6e3410"],B=["#ffe08a","#f08a1e","#8a3a0c"],N=["#6c6a88","#2c2a3e","#0c0b16"],feather="M64 4C86 36 84 88 64 124C44 88 42 36 64 4Z";light(g,64,46,62,"#ffcf62",.45);
   both((m,s)=>{for(let i=5;i>=0;i--){const a=s*(38+i*15)/57.3,q=62-i*2.5;p(at(P2(feather),64+s*16+sin(a)*q*.62,86-cos(a)*q*.86,.62-i*.02,a*57.3),i%2?F:D,{n:4,ink:2.6});p(at(P2("M64 4C74 20 77 32 76 40L52 40C51 32 54 20 64 4Z"),64+s*16+sin(a)*q*.62,86-cos(a)*q*.86,.62-i*.02,a*57.3),["#8a5a3a","#4a2414","#1c0a06"],{n:1,ink:1.4})}});
   p(P2("M0 128C4 106 26 96 46 90L82 90C102 96 124 106 128 128Z"),N,{n:22});both(m=>p(m("M-2 124C2 104 18 94 38 94C40 106 34 120 26 128L-2 128Z"),"gold",{n:8,ink:2.8}));p(P2("M46 100L64 120L82 100L90 106L68 128L60 128L38 106Z"),"cin",{n:5,ink:2.4});
   for(let i=0;i<9;i++){const k=(i-4)/4;p(at(P2(feather),64+k*29,92-abs(k)*9,.27,180-k*46),i%2?F:D,{n:2,ink:2.2})}
   p(P2("M66 0C76 -6 80 -8 90 -8C88 2 88 6 84 16L62 18Z"),"cin",{n:5,ink:2.6});p(P2("M62 0C52 -6 48 -8 38 -8C40 2 40 6 44 16L66 18Z"),"cin",{n:5,ink:2.6});p(P2("M64 -12C73 -4 74 6 64 18C54 6 55 -4 64 -12Z"),["#ff9a7a","#c23321","#5a0e10"],{n:5,ink:2.6});
   p(P2("M64 10C88 10 98 28 95 48C93 68 82 86 64 90C46 86 35 68 33 48C30 28 40 10 64 10Z"),F,{n:30,b:[30,10,98,90]});g.fillStyle="rgba(150,70,10,.26)";g.fill(P2("M76 12C92 18 97 32 95 48C93 68 82 86 68 89C86 66 90 36 76 12Z"));both(m=>{for(const q of["M34 50C26 56 22 64 24 72C32 70 40 66 44 60Z","M38 62C32 70 30 78 34 86C42 82 48 76 50 68Z"])p(m(q),D,{n:3,ink:2.2})});
   both(m=>p(m("M60 50C52 40 42 36 32 40C32 52 42 62 56 62Z"),["#fff8dc","#f0c878","#a8641e"],{n:2,ink:0,edge:0}));for(const s of[-1,1]){beastEye(g,64+s*17,49,7,6.2,"#fff0a0",{glow:"#ffe07a",look:s*-.6});line(g,"M"+(64+s*7)+" 48L"+(64+s*31)+" 35",6.4,"#3a160a",1);line(g,"M"+(64+s*9)+" 45.4L"+(64+s*29)+" 34.6",2,"#ff9a5a",.8);line(g,"M"+(64+s*23)+" 54l"+s*7+" 6",3,"#c23321",.95)}
   p(P2("M64 50C76 50 82 60 78 70C75 82 70 90 66 101C62 92 53 82 50 70C46 60 52 50 64 50Z"),B,{n:9,ink:3});line(g,"M50 71Q58 77 64 74Q71 77 78 71",2.6,"#6a2408",.95);for(const s of[-1,1])line(g,"M"+(64+s*6)+" 61l"+s*3+" 3",2.8,"#6a2408",.95);line(g,"M58 56q5 -3 9 -1",2.2,"#fff6cc",.85);
   p(P2("M33 33Q64 13 95 33L95 41Q64 23 33 41Z"),"gold",{n:7,ink:2.6});p(circ(64,24.5,5.4),"cin",{n:1,ink:2})}}};
addEventListener("load",hang);NB.on("runStart",hang);NB.on("roomStart",hang);
})();
