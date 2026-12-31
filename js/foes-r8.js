/* The Eighty-First Trial: foes of the Women's Kingdom and the Lady of the Lute Cave. A country without a single man, where the halberds march in step, the hairpins
   are counted every evening, and the matchmaker has not had a refusal in forty years. Five women of the court, small scorpions, one king who would only like company at
   dinner. Built on the kit of foes.js.
   ---- for the hall (rooms-r8.js) and for the endless mode ----
   NB.foes.lute.crow(x,z,sec)  a rooster crows, or a gong that sounds like one, at x,z: every Lady of the Lute Cave in the room drops everything and is stunned for `sec`
                               seconds (4; she takes 30% more meanwhile), small scorpions run and burst. Returns how many heard it. During a change of phase it waits for the end of it.
   entity.onRooster(R0)        the same for one lady: the rooster of the hall calls it by itself when it is there.
   NB.foes.lute.ladies()       the ladies alive in this room. She never needs the hall: any flat room will do, with other foes around, more than one at a time. */
"use strict";
(function(){
const K=NB.kit.foes,C=NB.combat,T=THREE;
const{MD,TYPES,CC,PI,TAU,sin,cos,abs,hyp,clamp,damp,lerp,rand,irand,chance,pick,box,cyl,con,sph,ico,tor,lat,seg,path,around,px,pz,grp,mir,pet,strip,fan,walk,swing,flame,
  act,runAct,cancel,tele,boom,swipe,sfx,callout,glide,inRoom,wall,go,face,aimAt,ahead,shot,lob,drop,pool,count,summon,cast,chips,rush,swing1,shoo,spear,sight,net,rain,orbs,lane,ringHit,cut,smash,underfoot,prop,scrap,stagger,isFar,nearHero,look,search,orbit,pickAtk}=K;
const P=(e,a,o)=>e.model.play(a,typeof o==="number"?{dur:o}:o),HERO=()=>NB.hero,RG=8;
const teach=(id,text,n=2)=>{const s=NB.save.seen||(NB.save.seen={});if((s[id]||0)>=n)return;s[id]=(s[id]||0)+1;NB.emit("warn",text)};
const cry=(e,text,color="#ffc4dc",k=1.1)=>NB.emit("callout",{ent:e,text,color,k});

/* ================= the wardrobe ================= */
const Q={ink:"#17121f",hair:"#241c30",hairL:"#4a3c62",hairB:"#3a201c",hairBL:"#6a4030",pale:"#ffe0d2",fair:"#ffd0b6",tan:"#eab088",lip:"#d01c38",blush:"#ff9a90",paper:"#fff8ec",
  gold:"#f8c84a",goldL:"#ffe894",goldD:"#a86f22",ivory:"#fff1d8",ivoryD:"#dcc49c",jade:"#3fb08c",jadeL:"#b4f0d2",jadeD:"#1d6a56",
  teal:"#1f6c84",tealD:"#103c50",tealL:"#5cc0cc",rose:"#e63a74",roseD:"#961c4a",roseL:"#ffa8c4",crim:"#d8342c",crimD:"#861420",crimL:"#ff7a5a",
  blue:"#2c55b4",blueD:"#182c70",blueL:"#94bcf4",plum:"#6c2a68",plumD:"#3c143e",plumL:"#c07cc0",apri:"#ffa452",apriL:"#ffdca4",
  night:"#231a36",nightL:"#47366a",vio:"#6a34a8",vioD:"#38185e",vioL:"#b88cec",steel:"#dfe6f2",steelD:"#8c96ac",venom:"#c8f050",wood:"#6a3a34",amber:"#e8a850"};
CC.roseguard=[Q.teal,Q.gold,Q.rose];CC.pinlady=[Q.rose,Q.gold,Q.roseL];CC.matchmaker=[Q.crim,Q.gold,Q.ivory];CC.luteplayer=[Q.ivory,Q.blue,Q.gold];CC.perfumelady=[Q.plum,Q.apri,Q.plumL];CC.scorpling=[Q.vio,Q.gold,Q.night];CC.scorpionlady=[Q.vio,Q.gold,Q.nightL];CC.scorpionlady2=[Q.gold,Q.vio,Q.night];

/* a face, seen from far above: skin, a winged eye, red lips, a flower on the forehead. o: skin, brow mark, eye shadow */
const lash=q=>[[sph(.042,7,5),Q.paper,{p:[q*.083,.012,.176],s:[1.25,.72,.5],r:[0,q*.35,q*.18],glow:.35}],[sph(.028,6,5),Q.ink,{p:[q*.081,.012,.194],s:[.9,1,.6]}],seg([q*.03,.022,.199],[q*.088,.046,.19],.012,.017,Q.ink,{},5),seg([q*.086,.046,.19],[q*.158,.074,.142],.017,.007,Q.ink,{},5),seg([q*.035,.092,.194],[q*.142,.118,.146],.011,.007,Q.ink,{},5)];
const visage=o=>[[sph(.2,14,10),o.skin,{s:[.92,1.08,.95],grad:.12}],[sph(.12,9,7),o.skin,{p:[0,-.125,.055],s:[.92,.86,.98],grad:.1}],[con(.022,.06,5),o.skin,{p:[0,-.03,.2],r:[.35,0,0]}],
  ...[-1,1].flatMap(q=>[[sph(.056,7,5),o.shade||Q.roseL,{p:[q*.098,.03,.158],s:[1.25,.75,.5],r:[0,q*.45,q*.3]}],...lash(q),[sph(.05,7,5),Q.blush,{p:[q*.115,-.055,.146],s:[1,.62,.4],r:[0,q*.5,0]}]]),
  [sph(.03,7,5),Q.lip,{p:[-.017,-.108,.178],s:[1,.62,.6],glow:.35}],[sph(.03,7,5),Q.lip,{p:[.017,-.108,.178],s:[1,.62,.6],glow:.35}],[sph(.027,7,5),Q.lip,{p:[0,-.126,.172],s:[1.1,.66,.6],glow:.35}],
  ...(o.mark?[0,1,2].map(i=>[pz(pet(.07,.03,.02),(i-1)*.85),o.mark,{p:[0,.092,.196],r:[-.2,0,0],glow:.6}]):[])];
/* ear drops: gold and a stone that swings when she turns */
const drops=(c,l=.13)=>[-1,1].flatMap(q=>[seg([q*.185,-.05,.02],[q*.195,-.05-l,.03],.011,.011,Q.gold,{glow:.3},4),[sph(.03,6,5),c,{p:[q*.196,-.07-l,.03],s:[.8,1.3,.8],glow:.35}]]);
/* a pin with a bead at its end; hanging strings */
const pin=(a,b,c,r=.034)=>[seg(a,b,.013,.017,Q.gold,{glow:.35},5),[sph(r,7,5),c,{p:b,glow:.5}]];
const tassel=(x,y,z,l,c,b=Q.gold)=>[seg([x,y,z],[x,y-l*.45,z+.01],.009,.009,b,{glow:.3},4),[sph(.024,6,5),c,{p:[x,y-l*.5,z+.01],glow:.4}],[con(.03,l*.5,5),c,{p:[x,y-l*.78,z+.01]}]];
const peony=(p,r,c,cL,rot=[0,0,0],n=8)=>grp([...around(n,(a,i)=>[pz(pet(r,r*.72,r*.24),0),i%2?c:cL,{p:[sin(a)*r*.18,cos(a)*r*.18,0],r:[.35,0,-a],grad:.3}]),...around(5,a=>[pet(r*.6,r*.5,r*.24),cL,{p:[sin(a)*r*.08,cos(a)*r*.08,r*.14],r:[.75,0,-a]}],.3),[sph(r*.17,7,5),Q.gold,{p:[0,0,r*.26],glow:.6}]],p,rot);
/* the cap of black hair with a parting and two soft wings at the temples */
const cap=(h,hl)=>[[sph(.222,13,10),h,{p:[0,.052,-.052],s:[1.0,1.02,1.0],grad:.1}],...[-1,1].flatMap(q=>[[sph(.112,9,7),h,{p:[q*.105,.142,.088],s:[1.12,.62,.86],r:[.35,0,q*-.42]}],[sph(.085,8,6),h,{p:[q*.185,.03,.035],s:[.62,1.42,.95]}],[strip([[q*.19,.0,.06],[q*.205,-.14,.075],[q*.18,-.31,.07]],.05,.012,[0,0,1],8,.012),h],seg([q*.03,.175,.15],[q*.16,.125,.11],.012,.008,hl,{},5)])];
/* a sleeve as wide as a page of manners: slim at the shoulder, a long open mouth, lined. The droop hangs down when the arm is held out */
const flat=(l,w,t)=>{const g=sph(.5,10,7);g.scale(t,l,w);g.translate(0,l/2,0);return g};
const sleeve=(q,c,lin,skin,o={})=>{const k=o.k||1,d=o.droop??1;return[seg([0,.03,0],[q*.035,-.27*k,.03],.088*k,.1*k,c,{},9),[lat([[.225*k,-.36*k],[.205*k,-.27*k],[.135*k,-.12*k],[.095*k,0]],13),c,{p:[q*.03,-.25*k,.03],r:[-.14,0,0],s:[.68,1,1],grad:.25}],[cyl(.17*k,.17*k,.03,13),dk(lin,.45),{p:[q*.03,-.5*k,.066*k],r:[-.14,0,0],s:[.68,1,1],grad:0}],
   [tor(.22*k,.017*k,5,18),lin,{p:[q*.03,-.6*k,.078*k],r:[PI/2-.14,0,0],s:[.68,1,1],glow:.15}],
   ...(d?[[px(flat(.62*k*d,.44*k,.075),-2.35),lin,{p:[q*.03,-.33*k,.055],grad:.2}],[px(flat(.56*k*d,.36*k,.095),-2.35),c,{p:[q*.03,-.33*k,.055],grad:.45}]]:[]),
   seg([q*.03,-.5*k,.06],[q*.03,-.66*k,.1],.038*k,.03*k,skin,{},6),[sph(.047*k,7,6),skin,{p:[q*.03,-.7*k,.115],s:[.75,1.15,.9]}],[tor(.036*k,.012*k,4,9),Q.gold,{p:[q*.03,-.615*k,.092],r:[PI/2-.2,0,0],glow:.4}]]};
/* a slim torso in crossed silk: under is the inner robe that shows at the collar, high up to the throat */
const bust=(c,cD,under,belt,o={})=>[[lat([[.17,-.04],[.158,.04],[.176,.15],[.212,.28],[.216,.36],[.19,.45],[.12,.53],[.075,.57]],14),c,{s:[1.04,1,.86],grad:.35}],[lat([[.1,.47],[.092,.55],[.07,.6],[.062,.62]],10),under],seg([0,.55,.0],[0,.7,.02],.062,.058,o.skin||Q.pale,{},8),
   [strip([[-.17,.46,.05],[-.07,.36,.19],[.04,.2,.195],[.1,.08,.16]],.085,.07,[1,.5,0],10,.02),under],[strip([[.17,.46,.05],[.07,.36,.19],[-.04,.2,.2],[-.1,.08,.165]],.085,.07,[1,-.5,0],10,.024),cD],
   [lat([[.176,-.05],[.184,.0],[.18,.1],[.17,.12]],14),belt,{s:[1.04,1,.9]}],[tor(.18,.014,4,18),Q.gold,{p:[0,.045,0],r:[PI/2,0,0],s:[1.05,.92,1],glow:.4}],[sph(.042,7,5),o.stone||Q.jadeL,{p:[0,.045,.172],glow:.5}]];
const dk=(c,k=.55)=>"#"+new T.Color(c).multiplyScalar(k).getHexString();
/* skirts. hem r at the ground, flare: how late it opens. Panels, hem of another colour, a train that lies behind her on the floor */
const skirt=(H,r,c,hem,panel,o={})=>{const f=o.flare??.5,pr=[[r*1.0,0],[r*1.02,.035],[lerp(r,.17,.42+.2*f),H*.26],[lerp(r,.17,.7+.16*f),H*.52],[.205+.03*(1-f),H*.8],[.168,H]],R=y=>{for(let i=1;i<pr.length;i++)if(y<=pr[i][1]){const[a,b]=[pr[i-1],pr[i]];return lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]))}return .17},fold=a=>strip([.7,.46,.27,.135].map(y=>[sin(a)*(R(y*H)+.004),y*H,cos(a)*(R(y*H)+.004)]),.02,.1+.05*r,[cos(a),0,-sin(a)],8,.02);return[...Array.from({length:11},(_,i)=>[fold(.45+i*(TAU-.9)/10),i%2?dk(c,.72):dk(c,.86),{grad:.2}]),[lat(pr,o.n||18),c,{grad:.42}],[lat([[r*1.03,-.005],[r*1.055,.03],[lerp(r,.17,.10+.06*f)*1.02+.012,.115],[lerp(r,.17,.12)*1.0,.12]],o.n||18),hem,{grad:.1}],[tor(lerp(r,.17,.13+.06*f)+.012,.014,4,26),Q.gold,{p:[0,.125,0],r:[PI/2,0,0],glow:.3}],
   ...(panel?[[strip([[0,H*.99,.172],[0,H*.62,.232+.05*(1-f)],[0,H*.3,lerp(r,.17,.44+.2*f)+.02],[0,.1,r*1.0]],.12,.34,[1,0,0],12,.018),panel,{grad:.3}],...[-1,1].map(q=>[strip([[q*.06,H*.95,.18],[q*.09,H*.62,.236+.05*(1-f)],[q*.125,H*.3,lerp(r,.17,.44+.2*f)+.012],[q*.17,.12,r*.985]],.022,.036,[1,0,0],10,.022),Q.gold,{glow:.25}])]:[])]};
const train=(c,edge,l=1.1,w=.95)=>[[strip([[0,.86,-.17],[0,.5,-.32],[0,.14,-.62],[0,.045,-.62-l*.35],[0,.03,-.62-l*.75]],.3,w,[1,0,0],16,.022),edge,{grad:.2}],[strip([[0,.88,-.185],[0,.52,-.34],[0,.17,-.62],[0,.075,-.62-l*.33],[0,.058,-.62-l*.66]],.24,w*.82,[1,0,0],16,.022),c,{grad:.35}]];
/* the long shawl of the court: two ends that never touch the floor */
const shawl=(q,c,cL,l=1)=>[[strip([[0,0,0],[q*.2,-.2,-.14],[q*.42,-.62*l,-.3],[q*.34,-1.02*l,-.62],[q*.6,-1.12*l,-1.02*l]],.13,.2,[0,.4,1],20,.014),c,{glow:.12,grad:.15}],[strip([[q*.545,-1.1*l,-.92*l],[q*.61,-1.12*l,-1.06*l]],.2,.2,[0,.4,1],4,.02),cL,{glow:.2}]];
/* how a lady stands and walks: hips a little to the side, the hem always one step behind */
const grace=(B,s,k=1)=>{const w=sin(s.w)*s.mv,br=sin(s.t*1.7),sw=sin(s.t*.9)*(1-s.mv);B.rig.py+=abs(cos(s.w))*.025*s.mv;B.rig.rz=.0;B.skirt.rx=.16*s.mv;B.skirt.rz=w*.07*k+sw*.02;B.skirt.ry=w*.12*k;B.body.rz=-.05*(1-s.mv)-w*.06*k+sw*.03;B.body.ry=-w*.13*k;B.body.rx=.02+.1*s.mv+br*.012;B.body.px=.02*(1-s.mv);B.head.rz=.09*(1-s.mv)+sin(s.t*1.1)*.05;B.head.rx=.03+br*.02;B.head.ry=sin(s.t*.7)*.2*(1-s.mv);
   for(const q of["silkL","silkR"])if(B[q]){const m=q==="silkL"?-1:1;B[q].rx=.12*sin(s.t*1.6+m)+.75*s.mv;B[q].rz=m*(.12+.08*sin(s.t*1.3+m*.7))}
   if(B.tr){B.tr.ry=sin(s.t*1.1)*.05-w*.16;B.tr.rx=-.02*s.mv}if(B.mane){B.mane.rx=.05*sin(s.t*1.8)+.42*s.mv;B.mane.rz=.05*sin(s.t*1.2)-w*.08}return w};

/* ================= 1. the guard of the inner gate: jade and steel, boots, and two feathers as long as an argument ================= */
const plume=q=>{const pts=[[q*.05,.2,-.02],[q*.16,.5,.0],[q*.34,.86,-.1],[q*.56,1.08,-.36],[q*.74,1.06,-.7],[q*.82,.84,-1.0]],l=[];const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=11;for(let i=0;i<n;i++){const a=cv.getPoint(i/n),b=cv.getPoint((i+1)/n),k=1-i/n;l.push([strip([a.toArray(),cv.getPoint((i+.5)/n).toArray(),b.toArray()],.05+.075*sin(Math.min(1,k*1.4)*PI*.5),.05+.075*sin(Math.min(1,k*1.35)*PI*.5),[0,1,.4],3,.016),i%2?Q.goldL:Q.rose,{glow:.25,grad:0}])}return l};
const boot=q=>[seg([0,.05,0],[q*.01,-.36,.02],.115,.085,Q.ivory,{},9),seg([q*.01,-.34,.02],[q*.01,-.72,0],.088,.07,Q.tealD,{},9),[tor(.092,.02,5,12),Q.gold,{p:[q*.01,-.37,.02],r:[PI/2,0,0],glow:.3}],[lat([[.05,0],[.075,.02],[.06,.09],[.03,.12]],9),Q.tealD,{p:[q*.01,-.86,.07],s:[.85,1,1.9]}],[sph(.03,6,5),Q.rose,{p:[q*.01,-.8,.2]}]];
const plateArm=(q,c)=>[seg([0,.02,0],[q*.03,-.27,.02],.085,.07,Q.ivory,{},8),[lat([[.15,-.13],[.16,-.05],[.12,.07],[.02,.12]],11),c,{p:[q*.03,.0,0],r:[0,0,q*.35],grad:.3}],[tor(.152,.018,4,14),Q.gold,{p:[q*.07,-.115,0],r:[PI/2,0,q*.35],glow:.35}],seg([q*.03,-.25,.02],[q*.03,-.52,.09],.07,.058,Q.ivory,{},8),[lat([[.078,0],[.092,.1],[.075,.19]],10),c,{p:[q*.03,-.5,.082],r:[-.25,0,0]}],[sph(.052,7,6),Q.fair,{p:[q*.03,-.58,.115],s:[.85,1.1,.95]}]];
MD.roseguard={h:2.35,scale:1.08,step:2.3,rim:"#d8fff6",chip:"petal",bones:()=>({
  legL:{at:[-.1,.9,0],parts:boot(-1)},legR:{at:[.1,.9,0],parts:boot(1)},
  skirt:{at:[0,.96,0],parts:[...[[0,.3],[1.25,.42],[-1.25,.42],[2.35,.46],[-2.35,.46],[PI,.4]].flatMap(([a,w],i)=>[[px(pet(i?.74:.8,w,.05),PI-.16),i?Q.teal:Q.ivory,{p:[sin(a)*.13,.05,cos(a)*.11],r:[0,a,0],grad:.45}],[px(pet(i?.79:.85,w*1.12,.03),PI-.155),Q.gold,{p:[sin(a)*.125,.05,cos(a)*.105],r:[0,a,0],glow:.12}]]),[lat([[.25,-.13],[.235,-.04],[.17,.05]],14),Q.tealD]]},
  body:{at:[0,.96,0],parts:[[lat([[.16,-.02],[.155,.06],[.18,.18],[.215,.3],[.205,.42],[.13,.51],[.08,.56]],13),Q.teal,{s:[1.05,1,.9],grad:.35}],[lat([[.19,.0],[.182,.05],[.176,.09]],13),Q.rose,{s:[1.04,1,.94]}],[tor(.186,.016,4,16),Q.gold,{p:[0,.05,0],r:[PI/2,0,0],glow:.4}],
     /* the mirror on the breastplate, in which her foes see themselves being beaten */
     [cyl(.105,.105,.03,18),Q.goldL,{p:[0,.29,.19],r:[PI/2-.12,0,0],glow:.25}],[tor(.108,.018,5,18),Q.goldD,{p:[0,.29,.195],r:[-.12,0,0]}],[sph(.04,7,5),Q.jadeL,{p:[0,.29,.21],s:[1,1,.5],glow:.6}],[lat([[.15,.4],[.135,.49],[.1,.58],[.115,.64]],12),Q.gold,{glow:.12}],seg([0,.52,0],[0,.7,.02],.062,.056,Q.fair,{},8),...[-1,1].map(q=>[strip([[q*.15,.47,.08],[q*.1,.36,.19],[q*.16,.12,.165]],.05,.04,[1,0,0],7,.016),Q.gold,{glow:.15}])]},
  silkL:{in:"body",at:[-.12,.12,-.17],parts:shawl(-1,Q.rose,Q.gold,.86)},silkR:{in:"body",at:[.12,.12,-.17],parts:shawl(1,Q.rose,Q.gold,.86)},
  head:{in:"body",at:[0,.83,.02],parts:[...visage({skin:Q.fair,mark:Q.rose,shade:Q.jadeL}),...cap(Q.hairB,Q.hairBL),...drops(Q.jade,.07),
     /* the crown of the gate: a gold band, a flame, two pompoms */
     [tor(.2,.032,5,18),Q.gold,{p:[0,.115,-.02],r:[PI/2-.22,0,0],glow:.35}],...[-2,-1,0,1,2].map(i=>[pet(.24-.045*abs(i),.1,.035),i%2?Q.goldL:Q.gold,{p:[i*.066,.13,.165-.026*i*i],r:[-.18,i*.36,i*-.26],glow:.3}]),[sph(.035,7,5),Q.rose,{p:[0,.19,.2],glow:.7}],...[-1,1].map(q=>[sph(.052,8,6),Q.rose,{p:[q*.18,.19,.06],glow:.35}]),
     [sph(.115,9,7),Q.hairB,{p:[0,.255,-.12],s:[1,1.2,1]}],[tor(.09,.026,5,12),Q.gold,{p:[0,.2,-.11],r:[PI/2-.3,0,0],glow:.3}]]},
  mane:{in:"head",at:[0,.29,-.18],parts:[[strip([[0,0,0],[0,.02,-.16],[0,-.3,-.32],[0,-.78,-.34],[0,-1.05,-.46]],.13,.05,[1,0,0],14,.07),Q.hairB,{grad:.2}]]},
  plumes:{in:"head",at:[0,0,0],parts:[...plume(-1),...plume(1)]},
  armL:{in:"body",at:[-.2,.41,0],parts:plateArm(-1,Q.gold)},armR:{in:"body",at:[.2,.41,0],parts:plateArm(1,Q.gold)},
  arm1:{in:"armR",at:[.03,-.58,.13],parts:[seg([0,-.95,0],[0,1.25,0],.026,.026,Q.crimD,{},7),...[-.9,-.2,.3,1.12].map(y=>[tor(.03,.014,4,9),Q.gold,{p:[0,y,0],r:[PI/2,0,0],glow:.3}]),[lat([[.012,0],[.075,.12],[.05,.36],[0,.62]],4),Q.steel,{p:[0,1.24,0],s:[1,1,.3],glow:.25}],
     /* a new moon of steel on the side of the spear */
     [tor(.24,.034,4,16,PI*1.05),Q.steel,{p:[.0,1.32,.3],r:[0,PI/2,0],s:[1,1.15,.5],glow:.3}],seg([0,1.27,.0],[0,1.3,.12],.022,.022,Q.gold),...[-1,1].map(q=>[strip([[0,1.16,0],[q*.12,1.02,-.1],[q*.2,.78,-.22],[q*.14,.52,-.4]],.06,.11,[0,.4,1],10,.012),q<0?Q.rose:Q.roseL,{glow:.2}])]}}),
 sock:{weapon:["arm1",[0,1.6,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.1,.2]]},
 pose(B,s,e){const w=walk(B,s,.62),h=s.mv;B.skirt.rx=.05*h;B.skirt.rz=sin(s.w)*.05*h;B.body.rx=.02+.13*h;B.body.ry=-.28;B.body.rz=sin(s.w)*.03*h;B.head.ry=.26+sin(s.t*.8)*.12*(1-h);B.head.rx=.02;B.plumes.rx=sin(s.t*2.2)*.04+.22*h;B.mane.rx=.08*sin(s.t*1.9)+.6*h;B.mane.rz=-sin(s.w)*.12*h;B.silkL.rx=.1*sin(s.t*1.5)+.8*h;B.silkR.rx=.1*sin(s.t*1.5+1)+.8*h;B.silkL.rz=-.15;B.silkR.rz=.15;
   B.armR.rx=-.62-w*.18;B.armR.rz=.3;B.arm1.rx=.62+w*.18;B.arm1.rz=-.28;B.armL.rx=-.12+w*.4;B.armL.rz=-.55;B.armL.ry=.5;
   if(s.a==="wind"){B.rig.py-=.07;B.body.ry=-1.0;B.body.rx=.06;B.armR.rx=-1.35;B.armR.rz=1.0;B.arm1.rx=1.3;B.arm1.rz=0;B.armL.rx=-1.1;B.armL.rz=.35;B.head.ry=.9;B.legL.rx=-.5;B.legR.rx=.42;B.plumes.rx=-.15}
   if(s.a==="strike"){s.q=34;B.body.ry=.95;B.body.rx=.22;B.armR.rx=-1.45;B.armR.rz=-.35;B.arm1.rx=2.95;B.arm1.rz=0;B.armL.rx=.3;B.armL.rz=-.8;B.head.ry=-.5;B.legL.rx=-.75;B.legR.rx=.6;B.rig.pz=.18*swing(s.k);B.plumes.rx=.4;B.mane.rx=.9;B.silkL.rx=B.silkR.rx=1.1}
   if(s.a==="wind2"){B.rig.py-=.13;B.rig.pz=-.14;B.body.rx=.2;B.body.ry=-.75;B.armR.rx=-.55;B.armR.rz=.4;B.arm1.rx=2.05;B.arm1.pz=-.35;B.armL.rx=-1.45;B.armL.rz=.25;B.head.ry=.65;B.head.rx=-.1;B.legL.rx=-.8;B.legR.rx=.55;B.plumes.rx=.1+sin(s.t*30)*.03}
   if(s.a==="strike2"){s.q=36;B.rig.py-=.1;B.body.rx=.5;B.body.ry=.25;B.armR.rx=-1.75;B.armR.rz=-.05;B.arm1.rx=3.25;B.arm1.rz=0;B.armL.rx=.85;B.armL.rz=-.5;B.head.rx=-.35;B.head.ry=-.2;B.legL.rx=-1.05;B.legR.rx=.95;B.plumes.rx=.75;B.mane.rx=1.3;B.silkL.rx=B.silkR.rx=1.5}
   if(s.a==="call"){B.body.rx=-.08;B.body.ry=.0;B.armR.rx=-2.6+.25*abs(sin(s.t*9));B.armR.rz=.25;B.arm1.rx=2.6;B.arm1.rz=0;B.armL.rx=-.1;B.armL.rz=-.75;B.head.rx=-.18;B.head.ry=0;B.legL.rx=-.16;B.legR.rx=.1}
   if(s.a==="wind3"){B.rig.py-=.1;B.body.ry=-1.25;B.armR.rx=-1.5;B.armR.rz=.9;B.arm1.rx=1.57;B.armL.rx=-1.5;B.armL.rz=-.6;B.head.ry=1;B.legL.rx=-.35;B.legR.rx=.35;B.legL.rz=-.2;B.legR.rz=.2}
   if(s.a==="spin"){s.q=40;B.rig.ry=s.t*13;B.rig.ryRaw=1;B.rig.py+=.08;B.body.ry=0;B.armR.rx=-1.57;B.armR.rz=1.2;B.arm1.rx=1.57;B.arm1.rz=0;B.armL.rx=-1.5;B.armL.rz=-1.25;B.legR.rx=-.5;B.legL.rx=.1;B.silkL.rx=B.silkR.rx=1.35;B.silkL.rz=-.7;B.silkR.rz=.7;B.mane.rx=1.2;B.plumes.rx=.55}
   /* and hold. She likes to be looked at when it is over, and it takes her a moment */
   if(s.a==="bow"){s.q=16;B.rig.py-=.2;B.body.rx=.42+sin(s.t*7)*.04;B.body.ry=.35;B.head.rx=.1;B.head.ry=-.3;B.head.rz=.16;B.armR.rx=.35;B.armR.rz=1.0;B.arm1.rx=1.4;B.arm1.rz=.3;B.armL.rx=-1.2;B.armL.rz=.75;B.legL.rx=-.95;B.legR.rx=.65;B.plumes.rx=-.2+sin(s.t*7)*.06}
   if(s.a==="wind4"){B.body.rx=-.12;B.body.ry=-.6;B.armL.rx=-2.7;B.armL.rz=-.2;B.armR.rx=-.5;B.armR.rz=.5;B.head.ry=.5;B.silkL.rx=1.5+sin(s.t*20)*.1;B.silkR.rx=1.4}
   if(s.a==="strike4"){s.q=32;B.body.rx=.35;B.body.ry=.4;B.armL.rx=-1.4;B.armL.rz=.1;B.head.rx=-.1}}};

/* ================= 2. the lady of the hundred hairpins. She has ninety-seven. She is counting ================= */
MD.pinlady={h:2.4,scale:1.08,step:1.5,rim:"#ffe4ee",chip:"petal",bones:()=>({
  skirt:{at:[0,1.0,0],parts:grp([...skirt(1.0,.66,Q.rose,Q.gold,Q.ivory,{flare:.8,n:22}),...around(9,(a,i)=>[px(pet(.42,.24,.045),PI-.46),i%2?Q.roseD:Q.roseL,{p:[sin(a)*.205,.93,cos(a)*.19],r:[0,a,0],grad:.3}])],[0,-1.0,0])},
  tr:{in:"skirt",at:[0,-1.0,0],parts:train(Q.rose,Q.gold,1.35,1.05)},
  body:{at:[0,1.0,0],parts:[...bust(Q.rose,Q.roseD,Q.ivory,Q.roseD,{stone:Q.jadeL}),/* a stiff collar like an opened fan */...grp(fan(11,.46,-1.35,1.35,.15,Q.roseL,Q.goldL,{taper:.08,t:.022}),[0,.36,-.11],[-.32,0,0])]},
  head:{in:"body",at:[0,.83,.02],parts:[...visage({skin:Q.pale,mark:Q.gold,shade:Q.rose}),...cap(Q.hair,Q.hairL),...drops(Q.jadeL),[sph(.16,10,8),Q.hair,{p:[0,.25,-.08],s:[1.35,.72,1]}],[sph(.12,9,7),Q.hair,{p:[0,.36,-.09],s:[1.1,.8,1]}],...peony([.17,.27,.05],.1,Q.rose,Q.roseL,[-.2,.6,0],7),[sph(.03,6,5),Q.jadeL,{p:[-.12,.3,.05],glow:.6}],...tassel(-.23,.2,.06,.3,Q.jade)]},
  halo:{in:"head",at:[0,.27,-.13],parts:[...Array.from({length:13},(_,i)=>{const a=lerp(-1.62,1.62,i/12),l=.52+.1*(i%2);return[seg([sin(a)*.13,cos(a)*.11,0],[sin(a)*l,cos(a)*l,-.07],.018,.01,Q.goldL,{glow:.5,grad:0},5),[ico(i%2?.05:.038,0),i%2?Q.jadeL:Q.rose,{p:[sin(a)*(l+.03),cos(a)*(l+.03),-.075],glow:.75}]]}).flat(),[tor(.13,.02,4,16),Q.gold,{glow:.4}]]},
  armL:{in:"body",at:[-.19,.42,0],parts:sleeve(-1,Q.rose,Q.goldL,Q.pale)},armR:{in:"body",at:[.19,.42,0],parts:sleeve(1,Q.rose,Q.goldL,Q.pale)},
  pins:{in:"armR",at:[.03,-.72,.13],parts:[-1,0,1].flatMap(i=>[seg([i*.03,-.05,0],[i*.13,.46,0],.017,.006,Q.goldL,{glow:.7},5),[ico(.036,0),i?Q.rose:Q.jadeL,{p:[i*.02,-.08,0],glow:.8}]])}}),
 sock:{weapon:["pins",[0,.3,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.1,.2]]},
 pose(B,s,e){const w=grace(B,s);B.halo.rz=sin(s.t*1.1)*.03;B.halo.s=1;B.armL.rx=-.75+w*.15;B.armL.rz=.42;B.armR.rx=-1.5+sin(s.t*1.5)*.06;B.armR.rz=.35;B.armR.ry=-.5;B.pins.rx=.35;B.pins.s=.8;
   if(s.a==="wind"){B.body.ry=-.7;B.body.rx=-.12;B.armR.rx=-2.75;B.armR.rz=.32;B.armR.ry=0;B.pins.rx=-.3;B.pins.s=1.35;B.armL.rx=-1.5;B.armL.rz=-.1;B.head.ry=.65;B.head.rz=0;B.tr.ry=.3;B.halo.s=1.08}
   if(s.a==="strike"){s.q=36;B.body.ry=.55;B.body.rx=.2;B.armR.rx=-1.35;B.armR.rz=-.25;B.armR.ry=0;B.pins.s=.01;B.armL.rx=.2;B.armL.rz=-.7;B.head.ry=-.4;B.tr.ry=-.35}
   if(s.a==="wind2"){B.skirt.ry=-.6;B.body.ry=-1.1;B.body.rx=.05;B.armL.rx=-1.35;B.armL.rz=.7;B.armR.rx=-1.2;B.armR.rz=.9;B.head.ry=.9;B.head.rx=.1;B.pins.s=1.2}
   if(s.a==="strike2"){s.q=30;const g=s.k*TAU;B.rig.ry=g;B.rig.ryRaw=1;B.rig.py+=sin(Math.min(1,s.k)*PI)*.5;B.armL.rx=-1.45;B.armL.rz=-1.25;B.armR.rx=-1.45;B.armR.rz=1.25;B.armR.ry=0;B.pins.s=.01;B.tr.rx=.35;B.skirt.rx=.1;B.head.rz=0}
   /* she lets her hair down, so to speak: all of them at once, straight up */
   if(s.a==="wind3"){B.rig.py+=.05;B.body.rx=-.22;B.armL.rx=-2.9;B.armL.rz=-.42;B.armR.rx=-2.9;B.armR.rz=.42;B.armR.ry=0;B.pins.s=.01;B.head.rx=-.3;B.halo.s=1.2+.1*sin(s.t*22);B.halo.rz=s.t*5;B.halo.spin=1}
   if(s.a==="strike3"){s.q=30;B.body.rx=.16;B.armL.rx=-1.2;B.armL.rz=-1.1;B.armR.rx=-1.2;B.armR.rz=1.1;B.armR.ry=0;B.head.rx=.1;B.halo.s=.35;B.pins.s=.01}
   if(s.a==="cast"){B.body.rx=-.1;B.armL.rx=-1.9;B.armL.rz=-.5;B.armR.rx=-1.9;B.armR.rz=.5;B.armR.ry=0;B.halo.rz=s.t*3;B.halo.spin=1;B.halo.s=1.15}
   /* the needle and the thread: pulls it tight with both hands */
   if(s.a==="pull"){s.q=26;B.body.rx=-.2;B.body.ry=.3;B.armL.rx=-1.2;B.armL.rz=-.9;B.armR.rx=-1.2;B.armR.rz=.9;B.armR.ry=0;B.pins.s=.01;B.head.rx=.05;B.rig.pz=-.1;B.tr.ry=.3}}};

/* ================= 3. the matchmaker. Round, radiant, and holding the seal ================= */
const MM=1.0;
MD.matchmaker={h:2.75,scale:1.12,step:1.5,rim:"#ffe8b8",chip:"petal",bones:()=>({
  skirt:{at:[0,.98,0],parts:grp([[lat([[.92,0],[.95,.04],[.9,.2],[.76,.52],[.62,.8],[.54,1.02]],20),Q.crim,{grad:.42}],[lat([[.955,-.01],[.985,.04],[.945,.17],[.93,.18]],20),Q.gold,{glow:.1}],[lat([[.905,.23],[.915,.27],[.875,.33],[.86,.33]],20),Q.ivory],
     /* clouds of brocade around her, every one a wedding */
     ...around(9,(a,i)=>[px(pet(.62,.46,.05),PI-.33),i%2?Q.crimL:Q.gold,{p:[sin(a)*.57,.98,cos(a)*.55],r:[0,a,0],grad:.35}]),...around(9,(a,i)=>[px(cyl(.09,.09,.02,12),PI/2-.36),i%2?Q.gold:Q.crimD,{p:[sin(a)*.79,.58,cos(a)*.77],r:[0,a,0],glow:.15}]),[strip([[0,.98,.56],[0,.6,.76],[0,.1,.98]],.26,.42,[1,0,0],10,.03),Q.crimD],[strip([[0,.98,.58],[0,.6,.785],[0,.12,1.0]],.1,.16,[1,0,0],10,.03),Q.goldL,{glow:.15}]],[0,-.98,0])},
  body:{at:[0,.98,0],parts:[[lat([[.53,-.02],[.56,.1],[.53,.32],[.44,.54],[.3,.72],[.13,.8]],16),Q.crim,{s:[1,1,.92],grad:.35}],[lat([[.565,.0],[.585,.06],[.575,.16],[.55,.18]],16),Q.gold,{s:[1,1,.93],glow:.12}],[lat([[.12,.68],[.17,.76],[.15,.86],[.1,.87]],12),Q.ivory],seg([0,.76,0],[0,.92,.03],.1,.095,Q.fair,{},9),
     [strip([[-.36,.62,.1],[-.15,.48,.4],[.1,.26,.52],[.22,.1,.53]],.14,.12,[1,.5,0],10,.025),Q.ivory],[strip([[.36,.62,.1],[.15,.48,.41],[-.1,.26,.53],[-.22,.1,.54]],.15,.13,[1,-.5,0],10,.03),Q.gold,{glow:.1}],
     /* the big silk flower of the day, tied by herself */
     ...peony([0,.2,.56],.25,Q.rose,Q.crimL,[-.1,0,0],9),...[-1,1].map(q=>[strip([[q*.05,.12,.58],[q*.16,-.12,.7],[q*.12,-.42,.84]],.11,.17,[1,0,0],8,.02),Q.rose]),...[-1,1].map(q=>[sph(.24,10,7),Q.crim,{p:[q*.4,.5,0],s:[1,.86,.96],grad:.3}])]},
  silkL:{in:"body",at:[-.42,.5,-.24],parts:shawl(-1,Q.goldL,Q.crim,1.0)},silkR:{in:"body",at:[.42,.5,-.24],parts:shawl(1,Q.goldL,Q.crim,1.0)},
  head:{in:"body",at:[0,1.06,.05],parts:grp([...visage({skin:Q.fair,mark:Q.crim,shade:Q.crimL}),[sph(.13,8,6),Q.fair,{p:[-.1,-.1,.06],s:[.9,.8,1]}],[sph(.13,8,6),Q.fair,{p:[.1,-.1,.06],s:[.9,.8,1]}],[sph(.017,6,5),Q.ink,{p:[.1,-.12,.185]}],...cap(Q.hair,Q.hairL),...drops(Q.crim,.12),
     /* a cloud of hair, and a sun of pins on it: a woman who is invited everywhere */
     [sph(.27,12,9),Q.hair,{p:[0,.27,-.08],s:[1.3,.72,.95],grad:.15}],[sph(.15,10,8),Q.hair,{p:[0,.45,-.09],s:[1.3,.8,1]}],...grp(fan(9,.42,-1.2,1.2,.1,Q.gold,Q.goldL,{taper:.1,t:.03,glow:.3}),[0,.28,-.2]),...peony([0,.36,.16],.17,Q.crim,Q.crimL,[-.35,0,0],9),...[-1,1].flatMap(q=>[...peony([q*.27,.25,.09],.1,Q.gold,Q.ivory,[-.2,q*.6,0],7),...tassel(q*.36,.2,.06,.42,Q.crim)])],[0,.02,0],[0,0,0],[1.2,1.2,1.2])},
  armL:{in:"body",at:[-.42,.55,.04],parts:sleeve(-1,Q.crim,Q.gold,Q.fair,{k:1.18,droop:1.1})},armR:{in:"body",at:[.42,.55,.04],parts:sleeve(1,Q.crim,Q.gold,Q.fair,{k:1.18,droop:1.1})},
  /* a round fan in the left hand */
  fanL:{in:"armL",at:[-.03,-.85,.16],parts:[seg([0,-.16,0],[0,.16,0],.022,.022,Q.wood),[cyl(.25,.25,.025,20),Q.ivory,{p:[0,.4,0],r:[PI/2,0,0]}],[tor(.25,.022,5,22),Q.gold,{p:[0,.4,0],glow:.3}],...peony([0,.4,.03],.13,Q.rose,Q.roseL,[0,0,0],7),...peony([0,.4,-.03],.13,Q.rose,Q.roseL,[0,PI,0],7),...tassel(0,-.14,0,.26,Q.crim)]},
  /* the marriage seal: a block of jade on a long handle, and it says yes */
  seal:{in:"armR",at:[.03,-.85,.16],parts:[seg([0,-.5,0],[0,1.0,0],.04,.04,Q.wood,{},8),[tor(.05,.018,4,10),Q.gold,{p:[0,-.46,0],r:[PI/2,0,0]}],[tor(.05,.02,4,10),Q.gold,{p:[0,.82,0],r:[PI/2,0,0],glow:.3}],[box(.56,.44,.56),Q.jade,{p:[0,1.22,0],grad:.3}],[box(.6,.09,.6),Q.gold,{p:[0,1.02,0],glow:.15}],[box(.6,.07,.6),Q.gold,{p:[0,1.38,0],glow:.15}],[box(.5,.05,.5),Q.crim,{p:[0,1.455,0],glow:.8,grad:0}],...[-1,1].map(q=>[box(.05,.03,.34),Q.ivory,{p:[q*.12,1.488,0],glow:.6,grad:0}]),...[-.14,0,.14].map(z=>[box(.32,.03,.045),Q.ivory,{p:[0,1.488,z],glow:.6,grad:0}]),...[-1,1].map(q=>[strip([[q*.04,.8,0],[q*.16,.62,-.08],[q*.2,.3,-.16]],.07,.13,[0,.3,1],8,.014),Q.crim,{glow:.15}])]}}),
 sock:{weapon:["seal",[0,1.3,0]],head:["head",[0,.1,.25]],mouth:["head",[0,-.1,.25]]},
 pose(B,s,e){const w=grace(B,s,1.5);B.body.rz-=w*.05;B.rig.py+=abs(sin(s.w))*.05*s.mv;B.armL.rx=-1.75+sin(s.t*4)*.05;B.armL.rz=.35;B.fanL.rx=.5;B.fanL.ry=sin(s.t*4.4)*.45;B.armR.rx=-.55-w*.1;B.armR.rz=.35;B.seal.rx=.45;B.seal.rz=-.25;
   if(s.a==="wind"){B.rig.py+=.05;B.body.rx=-.26;B.body.ry=-.2;B.armR.rx=-2.95;B.armR.rz=-.12;B.seal.rx=-.35;B.seal.rz=0;B.seal.s=1.15;B.armL.rx=-2.6;B.armL.rz=.1;B.head.rx=.12;B.head.rz=0}
   if(s.a==="strike"){s.q=34;B.rig.py-=.1;B.body.rx=.48;B.armR.rx=-1.0;B.armR.rz=-.1;B.seal.rx=2.5;B.seal.rz=0;B.seal.s=1.2;B.armL.rx=.4;B.armL.rz=-.7;B.head.rx=-.3;B.silkL.rx=B.silkR.rx=1.1;B.rig.pz=.2*swing(s.k)}
   if(s.a==="tug"){const p=abs(sin(s.t*6.5));B.rig.py-=.08;B.rig.pz=-.12*p;B.body.rx=.42-.22*p;B.armR.rx=-1.0;B.armR.rz=-.1;B.seal.rx=2.5+.12*p;B.seal.rz=0;B.seal.s=1.2;B.armL.rx=-1.15;B.armL.rz=.5;B.fanL.s=.6;B.head.rx=.05;B.head.rz=.12*sin(s.t*13);B.skirt.ry=.1*sin(s.t*6.5)}
   if(s.a==="wind2"){B.body.ry=.95;B.body.rx=.02;B.armL.rx=-1.7;B.armL.rz=.95;B.fanL.s=1.5;B.fanL.rx=.9;B.fanL.ry=0;B.armR.rx=-.2;B.armR.rz=.5;B.head.ry=-.8;B.skirt.ry=.35}
   if(s.a==="strike2"){s.q=32;B.body.ry=-.9;B.body.rx=.2;B.armL.rx=-1.5;B.armL.rz=-1.0;B.fanL.s=1.6;B.fanL.rx=.9;B.fanL.ry=0;B.armR.rx=.2;B.armR.rz=.6;B.head.ry=.4;B.skirt.ry=-.4;B.silkL.rx=B.silkR.rx=1.2}
   if(s.a==="wind3"){B.body.rx=-.14;B.armL.rx=-2.4;B.armL.rz=-.35;B.armR.rx=-1.3;B.armR.rz=.2;B.seal.rx=1.0;B.head.rx=-.12}
   if(s.a==="strike3"){s.q=30;B.body.rx=.3;B.armL.rx=-1.25;B.armL.rz=.1;B.fanL.rx=1.2;B.armR.rx=-.4}
   if(s.a==="cast"){const b=abs(sin(s.t*5.5));B.rig.py+=b*.08;B.body.rx=-.12;B.armL.rx=-2.5-b*.2;B.armL.rz=-.55;B.armR.rx=-2.5+b*.2;B.armR.rz=.55;B.seal.rx=2.4;B.seal.rz=0;B.head.rx=-.2;B.head.rz=sin(s.t*5.5)*.12;B.fanL.ry=s.t*7;B.fanL.ryRaw=1;B.skirt.ry=sin(s.t*5.5)*.2}
   if(s.a==="laugh"){B.body.rx=-.16+abs(sin(s.t*8))*.08;B.armL.rx=-1.95;B.armL.rz=.6;B.fanL.ry=0;B.head.rx=-.1;B.head.rz=.12}}};

/* ================= 4. the lute player. Everybody says they came for the music ================= */
/* a lute with a pear body and four strings: the neck is up, the face looks forward */
const lute=(k,face,back)=>grp([[sph(.5,14,10),back,{p:[0,-.04,-.03],s:[.5,.74,.26],grad:.2}],[sph(.5,14,10),face,{p:[0,-.04,.03],s:[.46,.7,.16]}],seg([0,.24,.0],[0,.78,-.02],.062,.04,back,{},7),seg([0,.76,-.02],[0,.92,-.14],.045,.06,Q.gold,{glow:.2},6),[sph(.055,7,5),Q.jadeL,{p:[0,.95,-.17],glow:.6}],...[-1,1].flatMap(q=>[seg([0,.8,-.05],[q*.13,.82,-.05],.013,.02,Q.gold,{glow:.3},5),seg([0,.88,-.1],[q*.12,.9,-.1],.013,.02,Q.gold,{glow:.3},5)]),[tor(.235,.014,4,20),Q.gold,{p:[0,-.04,.045],s:[1,1.5,.6],glow:.35}],[box(.16,.03,.03),Q.goldD,{p:[0,-.25,.11]}],[cyl(.05,.05,.012,12),Q.ink,{p:[0,.02,.112],r:[PI/2,0,0]}],...[-1.5,-.5,.5,1.5].map(i=>seg([i*.026,-.26,.128],[i*.016,.76,.03],.006,.005,Q.paper,{glow:.9,grad:0},4)),...[.34,.46,.58].map(y=>[box(.11,.014,.02),Q.goldL,{p:[0,y,.045]}])],[0,0,0],[0,0,0],[k,k,k]);
MD.luteplayer={h:2.45,scale:1.08,step:1.5,rim:"#dfe8ff",chip:"petal",bones:()=>({
  skirt:{at:[0,1.0,0],parts:grp([...skirt(1.0,.68,Q.ivory,Q.blue,Q.blueD,{flare:.8,n:22}),...around(11,(a,i)=>[px(pet(.46,.15,.04),PI-.4),i%2?Q.blue:Q.blueL,{p:[sin(a)*.2,.95,cos(a)*.185],r:[0,a,0],grad:.3}]),...around(8,(a,i)=>[px(cyl(.055,.055,.016,10),PI/2-.42),Q.gold,{p:[sin(a)*.475,.36,cos(a)*.475],r:[0,a,0],glow:.3}])],[0,-1.0,0])},
  tr:{in:"skirt",at:[0,-1.0,0],parts:train(Q.ivory,Q.blue,1.4,1.08)},
  body:{at:[0,1.0,0],parts:[...bust(Q.blue,Q.blueD,Q.ivory,Q.gold,{stone:Q.blueL})]},
  silkL:{in:"body",at:[-.13,.38,-.15],parts:shawl(-1,Q.blueL,Q.gold,1.05)},silkR:{in:"body",at:[.13,.38,-.15],parts:shawl(1,Q.blueL,Q.gold,1.05)},
  head:{in:"body",at:[0,.83,.02],parts:[...visage({skin:Q.pale,mark:Q.blue,shade:Q.blueL}),...cap(Q.hair,Q.hairL),...drops(Q.blue),[sph(.13,9,7),Q.hair,{p:[0,.24,-.08],s:[1.2,.8,1]}],
     /* two standing loops of hair, the fashion of people who are listened to */
     ...[-1,1].flatMap(q=>[...path([[q*.05,.24,-.08],[q*.1,.46,-.06],[q*.24,.68,-.05],[q*.4,.66,-.06],[q*.43,.48,-.08],[q*.3,.32,-.1],[q*.12,.24,-.1]],.07,.055,Q.hair,{},7),[tor(.075,.022,5,12),Q.gold,{p:[q*.075,.35,-.07],r:[PI/2,0,q*-.25],glow:.35}],[tor(.07,.02,5,12),Q.gold,{p:[q*.41,.58,-.07],r:[PI/2,0,q*.1],glow:.35}],...tassel(q*.44,.46,-.04,.3,Q.blue)]),
     ...peony([0,.27,.13],.115,Q.blue,Q.blueL,[-.3,0,0],8),...[-1,1].map(q=>[sph(.03,6,5),Q.paper,{p:[q*.14,.23,.12],glow:.6}])]},
  mane:{in:"head",at:[0,.02,-.18],parts:[[strip([[0,.1,.02],[0,-.12,-.1],[0,-.5,-.16],[0,-.88,-.26]],.25,.07,[1,0,0],14,.05),Q.hair,{grad:.15}],[tor(.075,.022,5,12),Q.gold,{p:[0,-.5,-.16],r:[PI/2,0,0],s:[1.5,.7,1],glow:.35}]]},
  lute:{in:"body",at:[.02,.2,.34],parts:lute(1,Q.amber,Q.wood)},
  armL:{in:"body",at:[-.19,.42,0],parts:sleeve(-1,Q.ivory,Q.blue,Q.pale)},armR:{in:"body",at:[.19,.42,0],parts:sleeve(1,Q.ivory,Q.blue,Q.pale)}}),
 sock:{weapon:["lute",[0,0,.15]],head:["head",[0,.05,.2]],mouth:["head",[0,-.1,.2]]},
 pose(B,s,e){const w=grace(B,s),p=sin(s.t*6);B.lute.rz=.86;B.lute.rx=-.12;B.lute.ry=-.12;B.lute.px=.02;B.lute.py=-.05;B.lute.s=1;B.armR.rx=-.92+p*.06;B.armR.rz=-.4+p*.08;B.armL.rx=-1.38;B.armL.rz=-.32;B.head.rz=.16+sin(s.t*1.4)*.08;B.head.rx=.12;
   if(s.a==="wind"){B.body.rx=-.2;B.body.ry=.35;B.armR.rx=-2.7;B.armR.rz=.55;B.lute.rz=.8;B.lute.s=1.1;B.head.rx=-.1;B.head.ry=-.3;B.rig.py+=.05}
   if(s.a==="strike"){s.q=34;B.body.rx=.26;B.body.ry=-.25;B.armR.rx=-.5;B.armR.rz=.25;B.lute.rz=.55;B.lute.s=1.15;B.head.rx=.2;B.silkL.rx=B.silkR.rx=.9;B.mane.rx=.5}
   if(s.a==="cast"){const f=sin(s.t*19);B.rig.py+=.12+sin(s.t*3)*.05;B.body.rx=-.14;B.body.rz=sin(s.t*2.6)*.12;B.armR.rx=-1.1+f*.22;B.armR.rz=-.3;B.armL.rx=-1.95+f*.05;B.head.rz=sin(s.t*2.6)*.22;B.head.rx=.05;B.silkL.rx=B.silkR.rx=.95;B.silkL.rz=-.6;B.silkR.rz=.6;B.mane.rx=.6;B.lute.s=1.12;B.tr.ry=sin(s.t*2.6)*.3}
   /* come closer: one open hand, and a smile that has never been refused */
   if(s.a==="call"){B.body.rx=.12;B.body.ry=-.35;B.armR.rx=-1.62+sin(s.t*6)*.16;B.armR.rz=.1;B.lute.rz=.95;B.lute.px=-.14;B.armL.rx=-1.6;B.armL.rz=.25;B.head.ry=.3;B.head.rz=.22;B.silkL.rx=B.silkR.rx=.5}
   if(s.a==="wind2"){B.skirt.ry=.55;B.body.ry=1.0;B.lute.rz=1.2;B.armR.rx=-1.4;B.armR.rz=.3;B.head.ry=-.75}
   if(s.a==="strike2"){s.q=30;B.rig.ry=-s.k*TAU;B.rig.ryRaw=1;B.rig.py+=sin(Math.min(1,s.k)*PI)*.45;B.lute.rz=1.35;B.armR.rx=-1.4;B.armR.rz=1.2;B.silkL.rx=B.silkR.rx=1.4;B.mane.rx=1.1;B.tr.rx=.35}}};

/* ================= 5. the lady of the gold incense ball. One smells her two rooms before ================= */
const wingP=(q,k,c1,c2)=>[[pz(pet(.62*k,.4*k,.03),q*-.95),c1,{p:[q*.06,.02,0],grad:.35}],[pz(pet(.46*k,.24*k,.045),q*-.95),c2,{p:[q*.1,.04,.0],grad:.2,glow:.2}],[pz(pet(.42*k,.3*k,.03),q*-1.95),c1,{p:[q*.06,-.02,0],grad:.35}],[pz(pet(.28*k,.17*k,.045),q*-1.95),c2,{p:[q*.09,-.03,.0],grad:.2,glow:.2}],[sph(.045*k,7,5),Q.goldL,{p:[q*.42*k,.31*k,.01],s:[1,1,.6],glow:.5}],[sph(.032*k,7,5),Q.goldL,{p:[q*.36*k,-.15*k,.01],s:[1,1,.6],glow:.5}]];
MD.perfumelady={h:2.45,scale:1.08,step:1.5,rim:"#ffe6cc",chip:"petal",bones:()=>({
  skirt:{at:[0,1.0,0],parts:grp([...skirt(1.0,.68,Q.plum,Q.apri,Q.apriL,{flare:.8,n:22}),...around(8,(a,i)=>[[px(pet(.6,.3,.028),PI-.4),Q.apri,{p:[sin(a)*.198,.96,cos(a)*.183],r:[0,a,0],glow:.1}],[px(pet(.565,.26,.05),PI-.4),i%2?Q.plumL:Q.plumD,{p:[sin(a)*.203,.96,cos(a)*.188],r:[0,a,0],grad:.35}]],PI/8)],[0,-1.0,0])},
  tr:{in:"skirt",at:[0,-1.0,0],parts:train(Q.plum,Q.apri,1.45,1.1)},
  body:{at:[0,1.0,0],parts:[...bust(Q.plum,Q.plumD,Q.apriL,Q.apri,{stone:Q.plumL,skin:Q.tan})]},
  silkL:{in:"body",at:[-.13,.38,-.15],parts:shawl(-1,Q.apri,Q.goldL,1.05)},silkR:{in:"body",at:[.13,.38,-.15],parts:shawl(1,Q.apri,Q.goldL,1.05)},
  head:{in:"body",at:[0,.83,.02],parts:[...visage({skin:Q.tan,mark:Q.apri,shade:Q.plumL}),...cap(Q.hairB,Q.hairBL),...drops(Q.apri),[sph(.17,11,8),Q.hairB,{p:[.05,.27,-.1],s:[1.25,.85,1]}],[sph(.11,9,7),Q.hairB,{p:[.12,.4,-.12]}],...pin([.0,.3,.0],[-.3,.44,.05],Q.apri),...pin([.0,.26,.02],[-.32,.32,.07],Q.goldL),...tassel(.25,.2,.04,.3,Q.apri)]},
  /* a butterfly of gold thread sits in her hair. It moves. Nobody has asked */
  flyL:{in:"head",at:[-.02,.36,-.03],parts:wingP(-1,1,Q.apri,Q.apriL)},flyR:{in:"head",at:[.02,.36,-.03],parts:[...wingP(1,1,Q.apri,Q.apriL),seg([-.02,-.12,.02],[-.02,.12,.03],.024,.018,Q.goldD,{},6),seg([-.02,.1,.03],[-.1,.26,.06],.007,.007,Q.gold,{glow:.4},4),seg([-.02,.1,.03],[.06,.26,.06],.007,.007,Q.gold,{glow:.4},4)]},
  armL:{in:"body",at:[-.19,.42,0],parts:sleeve(-1,Q.plum,Q.apri,Q.tan)},armR:{in:"body",at:[.19,.42,0],parts:sleeve(1,Q.plum,Q.apri,Q.tan)},
  ball:{in:"armR",at:[.03,-.7,.12],parts:[...Array.from({length:5},(_,i)=>[tor(.022,.008,4,8),Q.gold,{p:[0,-.04-i*.085,0],r:[0,i%2?PI/2:0,0],s:[1,1.7,1],glow:.4}]),[sph(.13,12,9),Q.apri,{p:[0,-.6,0],glow:1.5,grad:0}],...[0,PI/3,PI*2/3].map(a=>[tor(.155,.02,5,20),Q.gold,{p:[0,-.6,0],r:[0,a,0],glow:.3}]),[tor(.158,.026,5,20),Q.goldL,{p:[0,-.6,0],r:[PI/2,0,0],glow:.3}],[sph(.04,6,5),Q.gold,{p:[0,-.435,0]}],...tassel(0,-.75,0,.3,Q.plumL)]}}),
 sock:{weapon:["ball",[0,-.6,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.1,.2]]},
 pose(B,s,e){const w=grace(B,s),f=.35*sin(s.t*5);B.flyL.ry=-.35-f;B.flyR.ry=.35+f;B.armL.rx=-.9;B.armL.rz=.35;B.armR.rx=-1.35;B.armR.rz=.35;B.ball.rx=1.35+.45*sin(s.t*2.1);B.ball.rz=-.3+.25*sin(s.t*2.1+1.2);B.ball.s=1;
   if(s.a==="wind"){B.body.ry=-.85;B.body.rx=-.05;B.armR.rx=-1.2;B.armR.rz=1.35;B.ball.rx=.2;B.ball.rz=1.2;B.ball.s=1.2;B.armL.rx=-1.4;B.armL.rz=-.2;B.head.ry=.7}
   if(s.a==="strike"){s.q=32;B.body.ry=.75;B.body.rx=.2;B.armR.rx=-1.5;B.armR.rz=-.5;B.ball.rx=.0;B.ball.rz=-.6;B.ball.s=1.3;B.armL.rx=.2;B.armL.rz=-.8;B.head.ry=-.45;B.silkL.rx=B.silkR.rx=1}
   if(s.a==="wind2"){B.body.rx=-.1;B.armR.rx=-2.95;B.armR.rz=.15;B.ball.rx=PI/2;B.ball.ry=s.t*12;B.ball.ryRaw=1;B.ball.s=1.25;B.armL.rx=-1.5;B.armL.rz=-.7;B.head.rx=-.12;B.silkL.rx=B.silkR.rx=.7}
   /* a breath over the open palm */
   if(s.a==="wind3"){B.body.rx=-.16;B.armL.rx=-2.05;B.armL.rz=.42;B.head.rx=.16;B.head.rz=0;B.flyL.ry=-1.1;B.flyR.ry=1.1}
   if(s.a==="strike3"){s.q=26;B.body.rx=.24;B.armL.rx=-1.65;B.armL.rz=.1;B.head.rx=-.12;B.head.rz=0;B.flyL.ry=.1;B.flyR.ry=-.1}
   if(s.a==="cast"){B.rig.py+=.1+sin(s.t*3)*.04;B.body.rx=-.18;B.armL.rx=-2.4;B.armL.rz=-.6;B.armR.rx=-2.4;B.armR.rz=.6;B.ball.rx=2.2+.5*sin(s.t*6);B.head.rx=-.16;B.flyL.ry=-.4-sin(s.t*14)*.6;B.flyR.ry=.4+sin(s.t*14)*.6;B.silkL.rx=B.silkR.rx=.9;B.silkL.rz=-.6;B.silkR.rz=.6}
   if(s.a==="spin"){s.q=34;B.rig.ry=s.t*12;B.rig.ryRaw=1;B.rig.py+=.1;B.armL.rx=-1.45;B.armL.rz=-1.2;B.armR.rx=-1.45;B.armR.rz=1.2;B.ball.rx=.1;B.ball.rz=1.4;B.ball.s=1.3;B.silkL.rx=B.silkR.rx=1.3;B.tr.rx=.35}}};

/* ================= the little ones: they carry the train at weddings, and the plates away afterwards ================= */
const segs=(pts,r,cs,ring)=>pts.flatMap((p,i)=>[[sph(r[i],8,6),cs[i%cs.length],{p,s:[1.08,.92,1.05]}],...(ring&&i<pts.length-1?[[tor(r[i]*.92,r[i]*.14,4,12),ring,{p:[(p[0]+pts[i+1][0])/2,(p[1]+pts[i+1][1])/2,(p[2]+pts[i+1][2])/2],r:[Math.atan2(pts[i+1][1]-p[1],-(pts[i+1][2]-p[2]))+0,0,0],glow:.3}]]:[])]);
const jaw=(k,c,cL)=>grp([[sph(.2,9,7),c,{s:[.9,.7,1.15],grad:.2}],...path([[-.1,0,.12],[-.16,0,.34],[-.05,0,.54]],.1,.03,c,{},6)],[0,0,0],[0,0,0],[k,k,k]);
MD.scorpling={h:.85,step:4,rim:"#eedcff",chip:"shell",bones:()=>({
  body:{at:[0,.3,0],parts:[[sph(.3,12,8),Q.vio,{s:[1,.62,1.15],grad:.35}],[sph(.24,10,7),Q.vioL,{p:[0,.07,-.02],s:[.8,.55,1.05]}],[sph(.2,9,7),Q.vio,{p:[0,-.01,-.34],s:[1,.68,1]}],...[-.16,.04,.24].map((z,i)=>[tor(.27-.03*i,.02,4,14,PI),Q.gold,{p:[0,.03,z-.1],r:[0,0,0],s:[1,.62,1],glow:.3}]),...[-1,1].flatMap(q=>[[sph(.06,7,6),Q.paper,{p:[q*.1,.12,.28],glow:.6}],[sph(.032,6,5),Q.ink,{p:[q*.1,.125,.335]}]]),...peony([.16,.2,.05],.1,Q.rose,Q.roseL,[-1.1,0,-.3],6)]},
  legA:{at:[0,.27,0],parts:[-1,1].flatMap(q=>[.16,-.2].flatMap(z=>[seg([q*.22,0,z],[q*.46,.14,z*1.35],.036,.03,Q.gold,{},5),seg([q*.46,.14,z*1.35],[q*.62,-.26,z*1.6],.03,.012,Q.vioD,{},5)]))},
  legB:{at:[0,.27,0],parts:[-1,1].flatMap(q=>[-.02,-.36].flatMap(z=>[seg([q*.22,0,z],[q*.48,.15,z*1.3],.036,.03,Q.gold,{},5),seg([q*.48,.15,z*1.3],[q*.65,-.26,z*1.45],.03,.012,Q.vioD,{},5)]))},
  armL:{in:"body",at:[-.24,.02,.2],parts:[seg([0,0,0],[-.18,.02,.18],.05,.045,Q.gold,{},6),...grp(jaw(.75,Q.vio),[-.2,.02,.26],[0,-.1,0]),...grp(mir(jaw(.6,Q.vioL)),[-.16,.02,.3],[0,.15,0])]},
  armR:{in:"body",at:[.24,.02,.2],parts:[seg([0,0,0],[.18,.02,.18],.05,.045,Q.gold,{},6),...grp(mir(jaw(.75,Q.vio)),[.2,.02,.26],[0,.1,0]),...grp(jaw(.6,Q.vioL),[.16,.02,.3],[0,-.15,0])]},
  tail:{in:"body",at:[0,.04,-.46],parts:[...segs([[0,.0,0],[0,.14,-.16],[0,.33,-.23],[0,.52,-.18],[0,.64,-.04]],[.12,.11,.1,.09,.08],[Q.vio,Q.vioD],Q.gold),[sph(.1,8,6),Q.goldL,{p:[0,.67,.1],glow:.4}],[px(con(.05,.22,6),1.9),Q.venom,{p:[0,.62,.25],glow:1.2,grad:0}]]}}),
 sock:{weapon:["tail",[0,.62,.3]],head:["body",[0,.1,.25]],mouth:["body",[0,0,.35]]},
 pose(B,s){const w=sin(s.w*1.5);B.legA.ry=w*.25*s.mv;B.legB.ry=-w*.25*s.mv;B.legA.rz=w*.08*s.mv;B.legB.rz=-w*.08*s.mv;B.body.rz=w*.07*s.mv;B.body.rx=.03*sin(s.t*3);B.armL.ry=.15*sin(s.t*2.4);B.armR.ry=-.15*sin(s.t*2.4);B.tail.rx=.08*sin(s.t*2.7);B.tail.rz=.12*sin(s.t*1.9);
   if(s.a==="wind"){B.body.rx=-.3;B.rig.pz=-.08;B.armL.ry=-.5;B.armR.ry=.5;B.tail.rx=-.45+sin(s.t*28)*.05}
   if(s.a==="strike"){s.q=36;B.body.rx=.25;B.rig.pz=.25*swing(s.k);B.armL.ry=.5;B.armR.ry=-.5;B.tail.rx=1.0}
   if(s.a==="wind2"){B.rig.py-=.08;B.body.rx=.18;B.armL.ry=-.7;B.armR.ry=.7}if(s.a==="strike2"){s.q=34;B.body.rx=-.1;B.armL.ry=.6;B.armR.ry=-.6;B.legA.ry=w*.7;B.legB.ry=-w*.7}}};

/* ================= the king: the Lady of the Lute Cave ================= */
/* the fork with three points */
const fork=()=>[seg([0,-1.0,0],[0,1.1,0],.03,.03,Q.vioD,{},8),...[-.95,-.35,.35,1.02].map(y=>[tor(.036,.017,4,10),Q.gold,{p:[0,y,0],r:[PI/2,0,0],glow:.35}]),[sph(.075,9,7),Q.gold,{p:[0,1.14,0],glow:.3}],[sph(.042,7,5),Q.venom,{p:[0,1.14,.06],glow:1.1}],[lat([[.032,0],[.05,.2],[.03,.52],[0,.82]],6),Q.steel,{p:[0,1.18,0],s:[1,1,.6],glow:.3}],...[-1,1].flatMap(q=>[...path([[q*.03,1.14,0],[q*.2,1.2,0],[q*.27,1.38,0],[q*.23,1.62,0]],.042,.038,Q.steel,{glow:.3},6),[con(.045,.28,6),Q.steel,{p:[q*.205,1.74,0],r:[0,0,q*.12],glow:.35}]]),[con(.035,.2,6),Q.gold,{p:[0,-1.08,0],r:[PI,0,0]}],...[-1,1].map(q=>[strip([[0,.98,0],[q*.1,.82,-.1],[q*.16,.54,-.2],[q*.1,.26,-.34]],.06,.12,[0,.4,1],10,.012),q<0?Q.vioL:Q.vio,{glow:.25}])];
/* shell plates standing behind the head like a second moon */
const shell=(n,l,w,a,dark,mid)=>[...fan(n,l*1.05,-a,a,w*1.12,Q.gold,Q.goldL,{taper:.12,t:.02,grad:.1,glow:.15}),...grp(fan(n,l,-a,a,w*.9,dark,mid,{taper:.12,t:.045,grad:.3}),[0,0,.018]),...Array.from({length:n},(_,i)=>{const q=lerp(-a,a,i/(n-1)),L=l*(1-.12*abs(i/(n-1)-.5)*2);return[seg([sin(q)*L*.3,cos(q)*L*.3,.045],[sin(q)*L*.8,cos(q)*L*.8,.045],.012,.006,Q.vioL,{glow:.55},4),[sph(.034,6,5),Q.venom,{p:[sin(q)*L*.88,cos(q)*L*.88,.05],glow:1}]]}).flat()];
const crown=()=>[[tor(.205,.034,5,20),Q.gold,{p:[0,.12,-.02],r:[PI/2-.2,0,0],glow:.35}],...[-2,-1,0,1,2].map(i=>[pet(.36-.06*abs(i),.11,.035),i%2?Q.goldL:Q.gold,{p:[i*.07,.13,.16-.024*i*i],r:[-.12,i*.35,i*-.28],glow:.3}]),[sph(.042,8,6),Q.lip,{p:[0,.2,.205],glow:.9}],[sph(.028,7,5),Q.venom,{p:[0,.36,.18],glow:1.1}],
   /* the great hairpin: a tail of gold that bends over the crown. She calls it an heirloom */
   ...segs([[0,.2,-.26],[0,.4,-.36],[0,.62,-.34],[0,.8,-.2],[0,.88,0]],[.062,.058,.053,.048,.044],[Q.gold,Q.goldL]),[sph(.055,8,6),Q.goldL,{p:[0,.86,.15],glow:.4}],[px(con(.03,.17,6),2.3),Q.lip,{p:[0,.78,.24],glow:1}],...[-1,1].flatMap(q=>[...pin([q*.12,.24,-.05],[q*.42,.4,-.02],Q.vioL,.04),...pin([q*.12,.2,-.03],[q*.44,.24,.02],Q.gold,.034),...tassel(q*.4,.37,.0,.34,Q.vioL),...tassel(q*.43,.21,.04,.26,Q.venom)])];
const ladyHead=()=>[...visage({skin:Q.pale,mark:Q.vio,shade:Q.vioL}),...cap("#161020","#4a3a78"),[sph(.17,11,8),"#161020",{p:[0,.24,-.12],s:[1.2,.85,1]}],...drops(Q.venom,.16),...crown()];
const ladyMane=()=>[[strip([[0,.12,.02],[0,-.1,-.12],[0,-.5,-.2],[0,-.95,-.34],[0,-1.25,-.56]],.34,.12,[1,0,0],16,.06),"#161020",{grad:.15}],...[-1,1].map(q=>[strip([[q*.12,.08,.02],[q*.19,-.14,-.08],[q*.24,-.55,-.14],[q*.28,-.95,-.3]],.1,.04,[1,0,0],12,.035),"#2a2042",{grad:.1}]),[tor(.1,.024,5,14),Q.gold,{p:[0,-.62,-.23],r:[PI/2,0,0],s:[1.5,.7,1],glow:.35}]];
/* what both her bodies do with the fork */
const forkPose=(B,s)=>{B.armR.rx=-.75;B.armR.rz=.42;B.fork.rx=.75;B.fork.rz=-.4;B.fork.s=1;B.armL.rx=-.7;B.armL.rz=.35;B.body.ry=-.22;
   if(s.a==="windF"){B.rig.py-=.1;B.rig.pz=-.12;B.body.rx=.16;B.body.ry=-.8;B.armR.rx=-.6;B.armR.rz=.45;B.fork.rx=2.1;B.fork.rz=0;B.fork.pz=-.4;B.armL.rx=-1.5;B.armL.rz=.2;B.head.ry=.7;B.head.rx=-.08;B.head.rz=0}
   if(s.a==="stab"){s.q=40;const q=Math.floor(s.t*8)%2?1:-1;B.rig.py-=.08;B.rig.pz=.22;B.body.rx=.42;B.body.ry=.3;B.armR.rx=-1.72;B.armR.rz=-.05+q*.12;B.fork.rx=3.22;B.fork.rz=0;B.armL.rx=.8;B.armL.rz=-.7;B.head.rx=-.28;B.head.ry=-.25;B.head.rz=0;B.mane.rx=1;if(B.tr)B.tr.rx=.1}
   if(s.a==="wind4"){B.body.ry=-1.15;B.body.rx=.05;B.armR.rx=-1.4;B.armR.rz=1.05;B.fork.rx=1.35;B.fork.rz=0;B.armL.rx=-1.2;B.armL.rz=.3;B.head.ry=1;B.head.rz=0}
   if(s.a==="strike4"){s.q=34;B.body.ry=1.0;B.body.rx=.22;B.armR.rx=-1.5;B.armR.rz=-.4;B.fork.rx=3;B.fork.rz=0;B.armL.rx=.3;B.armL.rz=-.95;B.head.ry=-.55;B.head.rz=0;B.mane.rx=.9}
   if(s.a==="spinF"){s.q=40;B.rig.ry=s.t*14;B.rig.ryRaw=1;B.rig.py+=.1;B.body.ry=0;B.armR.rx=-1.5;B.armR.rz=1.2;B.fork.rx=1.57;B.fork.rz=0;B.armL.rx=-1.5;B.armL.rz=-1.25;B.mane.rx=1.1;if(B.tr)B.tr.rx=.4}
   if(s.a==="raiseF"){B.rig.py+=.08;B.body.rx=-.24;B.body.ry=-.1;B.armR.rx=-2.85;B.armR.rz=.2;B.fork.rx=2.95;B.fork.rz=0;B.fork.s=1.12;B.armL.rx=-1.2;B.armL.rz=-1.0;B.head.rx=-.12;B.head.rz=0}
   if(s.a==="throwF"){s.q=34;B.body.rx=.42;B.body.ry=.45;B.armR.rx=-1.35;B.armR.rz=-.15;B.fork.s=.01;B.armL.rx=.7;B.armL.rz=-.6;B.head.rx=-.2;B.head.rz=0;B.mane.rx=.9}
   if(s.a==="tired"||s.a==="breath"){s.q=12;const p=sin(s.t*6);B.rig.py-=.16;B.body.rx=.46+p*.05;B.body.ry=.1;B.armR.rx=-.95;B.armR.rz=.25;B.fork.rx=.55;B.fork.rz=-.1;B.armL.rx=.12;B.armL.rz=-.25;B.head.rx=.22+p*.04;B.head.rz=.1}};
/* both hands over her ears: the one song she cannot stand */
const reelPose=(B,s)=>{if(s.a==="stagger"){const p=sin(s.t*9);B.rig.py-=.22;B.body.rx=.42;B.body.ry=sin(s.t*2.2)*.2;B.body.rz=p*.05;B.head.rx=.3;B.head.ry=0;B.head.rz=p*.14;B.armL.rx=-2.45;B.armL.rz=.62;B.armR.rx=-2.45;B.armR.rz=-.62;B.fork.s=.01;if(B.lute)B.lute.s=.01;B.coll.s=.86}
   if(s.a==="slam"){s.q=30;B.body.rx=.3;B.armL.rx=-.6;B.armL.rz=-1.0;B.armR.rx=-.6;B.armR.rz=1.0;B.head.rx=.1;B.rig.py-=.08}};
MD.scorpionlady={h:3.55,scale:1.5,step:1.4,rim:"#e2ccff",chip:"shell",boss:true,die:"boss",bones:()=>({
  skirt:{at:[0,1.0,0],parts:grp([...skirt(1.0,.78,Q.night,Q.gold,Q.vio,{flare:.8,n:26}),
     /* plates of dark silk over each other, each with a gold edge: one sees them, and does not yet think of armour */
     ...around(9,(a,i)=>[[px(pet(.6,.32,.03),PI-.42),Q.gold,{p:[sin(a)*.2,.96,cos(a)*.185],r:[0,a,0],glow:.12}],[px(pet(.565,.28,.055),PI-.42),i%2?Q.vio:Q.vioD,{p:[sin(a)*.206,.96,cos(a)*.191],r:[0,a,0],grad:.35}]],PI/9),...around(9,a=>[px(cyl(.06,.06,.016,10),PI/2-.4),Q.gold,{p:[sin(a)*.6,.27,cos(a)*.6],r:[0,a,0],glow:.3}])],[0,-1.0,0])},
  tr:{in:"skirt",at:[0,-1.0,0],parts:[...train(Q.vioD,Q.gold,1.7,1.2),...[.95,1.35,1.72].map((z,i)=>[tor(.2-.03*i,.018,4,16,PI),Q.gold,{p:[0,.085,-z],r:[PI/2,0,0],s:[1.5,1,1],glow:.3}])]},
  body:{at:[0,1.0,0],parts:[...bust(Q.vioD,Q.night,Q.vioL,Q.gold,{stone:Q.venom}),...[-1,1].map(q=>[strip([[q*.2,.44,-.04],[q*.15,.36,.15],[q*.07,.16,.2]],.05,.03,[1,0,0],8,.022),Q.gold,{glow:.25}])]},
  /* the shell behind her */
  coll:{in:"body",at:[0,.3,-.2],parts:shell(9,1.12,.36,1.28,Q.night,Q.vioD)},
  silkL:{in:"body",at:[-.14,.36,-.18],parts:shawl(-1,Q.vioL,Q.gold,1.12)},silkR:{in:"body",at:[.14,.36,-.18],parts:shawl(1,Q.vioL,Q.gold,1.12)},
  head:{in:"body",at:[0,.83,.02],parts:ladyHead()},mane:{in:"head",at:[0,.02,-.2],parts:ladyMane()},
  armL:{in:"body",at:[-.19,.42,0],parts:sleeve(-1,Q.night,Q.vioL,Q.pale,{k:1.06,droop:1.12})},armR:{in:"body",at:[.19,.42,0],parts:sleeve(1,Q.night,Q.vioL,Q.pale,{k:1.06,droop:1.12})},
  lute:{in:"body",at:[.02,.2,.36],parts:lute(1.1,Q.gold,Q.vioD)},
  fan:{in:"armR",at:[.03,-.72,.13],parts:[...fan(9,.72,-1.15,1.15,.2,Q.vio,Q.gold,{taper:.05,t:.024,grad:.2,glow:.12}),[sph(.05,7,5),Q.gold]]},
  cup:{in:"armL",at:[-.03,-.74,.14],parts:[[lat([[.03,0],[.05,.02],[.02,.06],[.09,.12],[.12,.2],[.11,.2],[.08,.13]],12),Q.gold,{glow:.3}],[cyl(.105,.105,.012,12),Q.venom,{p:[0,.18,0],glow:1.4,grad:0}]]},
  fork:{in:"armR",at:[.03,-.72,.13],parts:fork()}}),
 sock:{weapon:["fork",[0,1.7,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.1,.2]]},
 pose(B,s,e){const w=grace(B,s),two=e&&e.phase>1&&!e.sitting,p=sin(s.t*5);B.coll.rx=-.3+sin(s.t*1.3)*.02;B.coll.s=1;B.fan.s=.01;B.cup.s=.01;
   if(!two){B.fork.s=.01;B.lute.s=1;B.lute.rz=.86;B.lute.rx=-.12;B.lute.ry=-.12;B.lute.px=.02;B.lute.py=-.05;B.armR.rx=-.92+p*.06;B.armR.rz=-.4+p*.07;B.armL.rx=-1.38;B.armL.rz=-.32;B.head.rz=.14+sin(s.t*1.4)*.06;B.head.rx=.08}else{B.lute.s=.01;forkPose(B,s)}
   if(s.a==="wind"){B.lute.s=1.1;B.body.rx=-.22;B.body.ry=.35;B.armR.rx=-2.75;B.armR.rz=.55;B.armL.rx=-1.75;B.armL.rz=.05;B.lute.rz=.85;B.head.rx=-.1;B.head.ry=-.25;B.rig.py+=.06;B.coll.s=1.1;B.fork.s=.01}
   if(s.a==="strike"){s.q=34;B.lute.s=1.18;B.body.rx=.28;B.body.ry=-.25;B.armR.rx=-.5;B.armR.rz=.3;B.armL.rx=-1.75;B.armL.rz=.05;B.lute.rz=.55;B.head.rx=.18;B.coll.s=1.16;B.silkL.rx=B.silkR.rx=.95;B.mane.rx=.5;B.fork.s=.01}
   if(s.a==="cast"){const f=sin(s.t*19);B.lute.s=1.14;B.fork.s=.01;B.rig.py+=.16+sin(s.t*3)*.05;B.body.rx=-.14;B.body.rz=sin(s.t*2.4)*.1;B.armR.rx=-1.1+f*.22;B.armR.rz=-.3;B.armL.rx=-1.95+f*.05;B.armL.rz=.05;B.lute.rz=.62;B.head.rz=sin(s.t*2.4)*.2;B.coll.s=1.1+.04*f;B.silkL.rx=B.silkR.rx=1;B.silkL.rz=-.6;B.silkR.rz=.6;B.mane.rx=.6}
   /* the fan: she hides a yawn behind it, and then she does not */
   if(s.a==="wind2"){B.lute.s=.01;B.fork.s=.01;B.fan.s=1.25;B.body.ry=-1.0;B.body.rx=.0;B.armR.rx=-1.75;B.armR.rz=.95;B.fan.rx=1.2;B.armL.rx=-1.3;B.armL.rz=.4;B.head.ry=.85;B.head.rz=0;B.skirt.ry=-.4}
   if(s.a==="strike2"){s.q=34;B.lute.s=.01;B.fork.s=.01;B.fan.s=1.4;B.body.ry=.95;B.body.rx=.2;B.armR.rx=-1.5;B.armR.rz=-.55;B.fan.rx=1.4;B.armL.rx=.2;B.armL.rz=-1.0;B.head.ry=-.5;B.head.rz=0;B.skirt.ry=.45;B.silkL.rx=B.silkR.rx=1.2;B.mane.rx=.8}
   if(s.a==="wind3"){B.lute.s=.01;B.fork.s=.01;B.cup.s=1.5;B.cup.rx=1.9;B.body.rx=-.1;B.armL.rx=-2.05;B.armL.rz=-.05;B.armR.rx=-.7;B.armR.rz=.5;B.head.rx=.05;B.head.rz=.18}
   if(s.a==="strike3"){s.q=30;B.lute.s=.01;B.fork.s=.01;B.body.rx=.26;B.body.ry=-.4;B.armL.rx=-1.2;B.armL.rz=-.5;B.armR.rx=.1;B.armR.rz=.6;B.head.rx=-.05}
   /* a string is pulled out of the lute, right across the room */
   if(s.a==="pull"){s.q=22;B.fork.s=.01;B.lute.s=1.1;B.lute.rz=.95;B.body.ry=.75;B.body.rx=-.14;B.armR.rx=-1.5;B.armR.rz=1.35;B.armL.rx=-1.75;B.armL.rz=.05;B.head.ry=-.5;B.head.rz=0;B.rig.py-=.05;B.coll.s=1.08}
   if(s.a==="laugh"){B.fork.s=.01;B.lute.s=.01;B.fan.s=1.0;B.fan.rx=1.25;B.fan.rz=.5;B.body.rx=-.1+abs(sin(s.t*8))*.06;B.armR.rx=-1.75;B.armR.rz=.12;B.armL.rx=-.6;B.armL.rz=.45;B.head.rx=-.08;B.head.rz=.12}
   if(s.a==="bowing"){B.lute.s=.01;B.fork.s=.01;B.rig.py-=.1;B.body.rx=.38;B.armL.rx=-1.1;B.armL.rz=.35;B.armR.rx=-1.1;B.armR.rz=-.35;B.head.rx=.2;B.head.rz=0}
   if(s.a==="sit"){B.lute.s=1;B.rig.py-=.35;B.skirt.rx=-.25}
   /* everything opens */
   if(s.a==="raise"){B.lute.s=.01;B.fork.s=two?1.1:.01;B.rig.py+=.22+sin(s.t*9)*.04;B.body.rx=-.32;B.armL.rx=-2.2;B.armL.rz=-.95;B.armR.rx=-2.2;B.armR.rz=.95;B.fork.rx=2.3;B.head.rx=-.3;B.head.rz=0;B.coll.s=1.3+.05*sin(s.t*24);B.silkL.rx=B.silkR.rx=1.3;B.silkL.rz=-.9;B.silkR.rz=.9;B.mane.rx=.9}reelPose(B,s)}};

/* the third body: the robe has opened, and there was a scorpion in it */
const plates=(n,w,l,y0,r0,tilt,o=0)=>around(n,(a,i)=>[[px(pet(l,w,.03),PI-tilt),Q.goldL,{p:[sin(a)*r0,y0,cos(a)*r0*.92],r:[0,a,0],glow:.15}],[px(pet(l*.93,w*.86,.06),PI-tilt),i%2?Q.vio:Q.vioD,{p:[sin(a)*(r0+.008),y0,cos(a)*(r0+.008)*.92],r:[0,a,0],grad:.4}]],o);
const greave=q=>[seg([0,.05,0],[q*.02,-.42,.03],.13,.095,Q.nightL,{},10),[lat([[.1,0],[.118,.1],[.1,.2],[.06,.24]],10),Q.gold,{p:[q*.02,-.5,.035],glow:.15}],seg([q*.02,-.42,.03],[q*.02,-.86,-.01],.098,.066,Q.vioD,{},10),[strip([[q*.02,-.44,.135],[q*.02,-.64,.115],[q*.02,-.84,.07]],.07,.04,[1,0,0],8,.02),Q.gold,{glow:.2}],[lat([[.055,0],[.08,.02],[.066,.09],[.035,.13]],10),Q.night,{p:[q*.02,-.97,.08],s:[.85,1,2]}],[con(.03,.12,5),Q.gold,{p:[q*.02,-.93,.26],r:[1.3,0,0]}]];
const gaunt=q=>[seg([0,.02,0],[q*.03,-.28,.02],.09,.075,Q.nightL,{},9),[lat([[.18,-.15],[.19,-.05],[.14,.08],[.02,.14]],12),Q.vio,{p:[q*.04,.0,0],r:[0,0,q*.4],grad:.3}],[tor(.182,.022,4,16),Q.gold,{p:[q*.09,-.135,0],r:[PI/2,0,q*.4],glow:.35}],[con(.045,.2,6),Q.goldL,{p:[q*.16,.1,0],r:[0,0,q*-.8],glow:.2}],seg([q*.03,-.26,.02],[q*.03,-.55,.09],.074,.06,Q.nightL,{},9),[lat([[.085,0],[.105,.12],[.08,.25]],11),Q.gold,{p:[q*.03,-.56,.09],r:[-.24,0,0],glow:.12}],[sph(.057,8,6),Q.pale,{p:[q*.03,-.62,.12],s:[.85,1.1,.95]}]];
MD.scorpionlady2={h:3.9,scale:1.55,step:2,rim:"#ffe0a0",chip:"shell",boss:true,die:"boss",bones:()=>({
  legL:{at:[-.115,1.0,0],parts:greave(-1)},legR:{at:[.115,1.0,0],parts:greave(1)},
  skirt:{at:[0,1.02,0],parts:[...plates(8,.36,.74,.02,.15,.22),...plates(8,.3,.46,.05,.165,.36,PI/8),[lat([[.25,-.12],[.235,-.03],[.175,.06]],16),Q.vioD]]},
  body:{at:[0,1.0,0],parts:[[lat([[.17,-.03],[.16,.05],[.182,.18],[.222,.3],[.215,.42],[.14,.51],[.085,.57]],15),Q.vioD,{s:[1.05,1,.9],grad:.35}],[tor(.19,.026,5,18),Q.gold,{p:[0,.045,0],r:[PI/2,0,0],glow:.4}],
     /* shell plates over the breast up to the throat, and a stone that breathes */
     ...[0,1,2].flatMap(i=>[-1,1].map(q=>[pz(pet(.3-.03*i,.15,.05),q*(.75+.18*i)),i%2?Q.goldL:Q.gold,{p:[q*.015,.1+i*.115,.165+.012*i],r:[-.12,q*.35,0],glow:.15,grad:.25}])),[sph(.055,8,6),Q.venom,{p:[0,.36,.225],glow:1.4}],[lat([[.16,.4],[.15,.48],[.1,.57],[.13,.66]],14),Q.gold,{glow:.12}],seg([0,.52,0],[0,.7,.02],.064,.058,Q.pale,{},8)]},
  coll:{in:"body",at:[0,.32,-.2],parts:shell(7,.84,.32,1.2,Q.vio,Q.vioD)},
  head:{in:"body",at:[0,.83,.02],parts:ladyHead()},mane:{in:"head",at:[0,.02,-.2],parts:ladyMane()},
  armL:{in:"body",at:[-.21,.41,0],parts:gaunt(-1)},armR:{in:"body",at:[.21,.41,0],parts:gaunt(1)},
  fork:{in:"armR",at:[.03,-.62,.13],parts:fork()},
  /* two more arms, and these two have never played an instrument */
  pnL:{in:"body",at:[-.16,.26,-.2],parts:[...path([[0,0,0],[-.38,.16,-.1],[-.66,.5,.02]],.085,.075,Q.vio,{},8),[sph(.11,9,7),Q.gold,{p:[-.38,.16,-.1],glow:.15}],[sph(.12,9,7),Q.gold,{p:[-.66,.5,.02],glow:.15}]]},
  clL:{in:"pnL",at:[-.66,.5,.02],parts:grp([[sph(.24,11,8),Q.vio,{p:[0,0,.22],s:[.95,.75,1.25],grad:.3}],[sph(.18,9,7),Q.goldL,{p:[0,.1,.2],s:[.8,.55,1.1],glow:.12}],...path([[-.13,0,.4],[-.23,0,.66],[-.08,0,.96]],.115,.03,Q.vioD,{},7),[con(.035,.14,5),Q.goldL,{p:[-.045,0,1.0],r:[PI/2,0,-.5],glow:.4}]],[0,0,0],[0,0,0],[1.15,1.15,1.15])},
  jwL:{in:"clL",at:[.12,0,.42],parts:path([[0,0,0],[.12,0,.26],[.0,0,.6]],.1,.025,Q.gold,{glow:.15},7)},
  pnR:{in:"body",at:[.16,.26,-.2],parts:[...path([[0,0,0],[.38,.16,-.1],[.66,.5,.02]],.085,.075,Q.vio,{},8),[sph(.11,9,7),Q.gold,{p:[.38,.16,-.1],glow:.15}],[sph(.12,9,7),Q.gold,{p:[.66,.5,.02],glow:.15}]]},
  clR:{in:"pnR",at:[.66,.5,.02],parts:grp([[sph(.24,11,8),Q.vio,{p:[0,0,.22],s:[.95,.75,1.25],grad:.3}],[sph(.18,9,7),Q.goldL,{p:[0,.1,.2],s:[.8,.55,1.1],glow:.12}],...path([[.13,0,.4],[.23,0,.66],[.08,0,.96]],.115,.03,Q.vioD,{},7),[con(.035,.14,5),Q.goldL,{p:[.045,0,1.0],r:[PI/2,0,.5],glow:.4}]],[0,0,0],[0,0,0],[1.15,1.15,1.15])},
  jwR:{in:"clR",at:[-.12,0,.42],parts:path([[0,0,0],[-.12,0,.26],[.0,0,.6]],.1,.025,Q.gold,{glow:.15},7)},
  /* the tail */
  ta:{at:[0,1.0,-.16],parts:segs([[0,0,0],[0,.04,-.3],[0,.14,-.58]],[.24,.235,.225],[Q.vio,Q.vioD],Q.gold)},
  tb:{in:"ta",at:[0,.32,-.82],parts:segs([[0,0,0],[0,.29,-.12],[0,.58,-.12]],[.215,.205,.195],[Q.vioD,Q.vio],Q.gold)},
  tc:{in:"tb",at:[0,.86,-.04],parts:segs([[0,0,0],[0,.24,.14],[0,.42,.34]],[.185,.175,.165],[Q.vioD,Q.vio],Q.gold)},
  td:{in:"tc",at:[0,.52,.6],parts:[...segs([[0,0,0],[0,.03,.26]],[.155,.15],[Q.vioD,Q.vio],Q.gold),[sph(.21,11,8),Q.goldL,{p:[0,-.02,.54],s:[1,.95,1.25],glow:.35}],[sph(.12,9,7),Q.venom,{p:[0,.06,.6],s:[1,1,1.2],glow:1.3,grad:0}],...path([[0,-.03,.76],[0,-.1,.95],[0,-.3,1.08]],.085,.012,Q.lip,{glow:.9},7)]}}),
 sock:{weapon:["fork",[0,1.7,0]],head:["head",[0,.05,.2]],mouth:["head",[0,-.1,.2]]},
 pose(B,s,e){const w=walk(B,s,.6),h=s.mv,sw=sin(s.t*1.1);B.skirt.rx=.05*h;B.body.rx=.04+.12*h+sin(s.t*1.7)*.012;B.body.rz=w*.05;B.head.rx=.04;B.head.ry=sin(s.t*.7)*.12*(1-h);B.head.rz=.05;B.mane.rx=.06*sin(s.t*1.8)+.5*h;B.mane.rz=-w*.1;B.coll.rx=-.3;forkPose(B,s);B.armL.rx=-.5+w*.3;B.armL.rz=-.55;
   for(const q of[-1,1]){const S=q<0?"L":"R";B["pn"+S].rx=.05*sin(s.t*1.6+q);B["pn"+S].rz=q*.06*sin(s.t*1.3);B["cl"+S].rx=-.12+.08*sin(s.t*1.9+q);B["cl"+S].ry=q*-.12;B["jw"+S].ry=q*(-.25-.18*sin(s.t*2.3+q))}
   B.ta.rx=.05*sw;B.ta.rz=.1*sin(s.t*.9)-w*.08;B.tb.rz=.08*sin(s.t*.9+.6);B.tb.rx=.04*sw;B.tc.rx=.05*sin(s.t*1.1+.8);B.td.rx=.1*sin(s.t*1.1+1.4);B.ta.s=1;
   const open=k=>{B.jwL.ry=k;B.jwR.ry=-k};
   if(s.a==="windP"){B.rig.py-=.08;B.body.rx=-.08;B.pnL.rz=.35;B.pnR.rz=-.35;B.pnL.ry=.55;B.pnR.ry=-.55;B.clL.rx=B.clR.rx=.35;B.clL.ry=-.4;B.clR.ry=.4;open(.85);B.head.rx=-.05}
   if(s.a==="strikeP"){s.q=36;B.body.rx=.35;B.pnL.rz=.75;B.pnR.rz=-.75;B.pnL.ry=-.95;B.pnR.ry=.95;B.clL.rx=B.clR.rx=.6;open(-.2);B.head.rx=-.2;B.mane.rx=.8;B.rig.pz=.2}
   /* the sting: the whole tail goes back like a bow, and then it is not there any more, it is where you were */
   if(s.a==="windT"){B.rig.py-=.18;B.body.rx=.12;B.legL.rx=-.4;B.legR.rx=.35;B.ta.rx=-.3;B.tb.rx=-.32;B.tc.rx=-.42;B.td.rx=-.35+sin(s.t*34)*.05;B.pnL.ry=.5;B.pnR.ry=-.5;open(.6);B.head.rx=.08}
   if(s.a==="stung"){s.q=40;const p=sin(s.t*9)*.04;B.rig.py-=.2;B.body.rx=.5+p;B.body.ry=.1;B.legL.rx=-.7;B.legR.rx=.6;B.ta.rx=.6;B.ta.s=.6;B.tb.s=.01;B.pnL.ry=-.3;B.pnR.ry=.3;B.armL.rx=-1.2+p*3;B.armL.rz=-.6;B.head.rx=-.1;B.mane.rx=.8;open(.3)}
   if(s.a==="windR"){B.rig.py-=.12;B.body.ry=-.9;B.ta.rz=-.5;B.ta.ry=-.8;B.tb.rx=-.9;B.tc.rx=-.6;B.td.rx=-.4;B.head.ry=.8;B.legL.rx=-.3;B.legR.rx=.3}
   if(s.a==="sweepR"){s.q=36;B.rig.ry=s.t*11;B.rig.ryRaw=1;B.rig.py-=.1;B.ta.rx=.2;B.tb.rx=-1.25;B.tc.rx=-.85;B.td.rx=-.5;B.armL.rx=-1.4;B.armL.rz=-1.1;B.mane.rx=1}
   if(s.a==="raise"||s.a==="call"){B.rig.py+=.12+sin(s.t*9)*.03;B.body.rx=-.3;B.armL.rx=-2.2;B.armL.rz=-.8;B.armR.rx=-2.4;B.armR.rz=.6;B.fork.rx=2.5;B.pnL.rz=-.35;B.pnR.rz=.35;B.clL.rx=B.clR.rx=-.7;open(.8*abs(sin(s.t*7)));B.ta.s=1.12;B.td.rx=.2*sin(s.t*12);B.head.rx=-.28;B.coll.s=1.2}
   if(s.a==="cast"){B.body.rx=-.12;B.armL.rx=-2.1;B.armL.rz=-.5;B.pnL.rz=-.25;B.pnR.rz=.25;open(.6*abs(sin(s.t*9)));B.head.rx=-.1}
   if(s.a==="laugh"){B.body.rx=-.14+abs(sin(s.t*8))*.07;B.armL.rx=-2.05;B.armL.rz=.35;B.head.rx=-.1;open(.7*abs(sin(s.t*8)))}reelPose(B,s);if(s.a==="stagger"){B.pnL.rx=.7;B.pnR.rx=.7;open(.5);B.ta.rx=.35;B.tb.rx=.4;B.tc.rx=.5;B.legL.rx=-.3;B.legR.rx=.3}}};
/* the tail at full length lies on the ground along the line it took. It slides out, sits there for a moment, and is pulled back */
const TL=13;
MD.longtail={h:.6,scale:1,rim:"#ffe0a0",chip:"shell",die:"fade",bones:()=>{const o={};const n=13;for(let i=0;i<n;i++){const r=.4-.013*i;o["t"+i]={at:[0,.42,0],parts:[[sph(r,10,7),i%2?Q.vio:Q.vioD,{s:[1.05,.86,1.6],grad:.35}],[tor(r*.92,.05,5,16),Q.gold,{p:[0,0,.42],r:[0,0,0],s:[1.05,.86,1],glow:.35}],[pet(.24,.16,.05),Q.goldL,{p:[0,r*.7,-.05],r:[-.5,0,0],glow:.2}]]}}
   o.tip={at:[0,.5,0],parts:[[sph(.42,12,9),Q.goldL,{s:[1,.95,1.2],glow:.3}],[sph(.25,9,7),Q.venom,{p:[0,.17,.08],glow:1.4,grad:0}],...path([[0,-.02,.4],[0,-.12,.72],[0,-.5,.95]],.19,.03,Q.lip,{glow:.8},8)]};return o},
 sock:{weapon:["tip",[0,0,.6]],head:["tip",[0,.3,0]],mouth:["tip",[0,0,.6]]},
 pose(B,s){const out=s.a==="out"?1-Math.pow(1-clamp(s.k,0,1),3):s.a==="in"?1-s.k*s.k:1;for(let i=0;i<13;i++){const b=B["t"+i],z=(i+.5)/13.4*TL*out;b.pz=z;b.px=sin(i*.8+s.t*7)*.1*(s.a==="hold"?1:.6)*out;b.py=sin(i*.55)*.12+(s.a==="hold"?abs(sin(s.t*8+i*.5))*.05:0);b.s=out<.08?.01:1;b.spin=1}B.tip.pz=TL*out-.35;B.tip.rx=s.a==="hold"?.25+sin(s.t*22)*.05:0;B.tip.s=out<.05?.01:1.05;s.q=200}};
/* what is left of her in the end: a small scorpion with a gold comb. The comb is real */
MD.combling={h:.8,step:4,rim:"#ffe6a8",chip:"shell",die:"fade",bones:()=>{const b=MD.scorpling.bones();b.body.parts.push([tor(.13,.03,5,14,PI),Q.goldL,{p:[0,.17,-.05],r:[-.3,0,0],glow:.5}],...[-2,-1,0,1,2].map(i=>seg([i*.05,.15,-.05],[i*.075,.42-.03*abs(i),-.12],.014,.008,Q.goldL,{glow:.6},4)),[sph(.04,7,5),Q.lip,{p:[0,.3,-.03],glow:1}]);return b},sock:MD.scorpling.sock,pose:MD.scorpling.pose};

/* ================= small things they share ================= */
NB.defStatus("promised",{name:"Promised",glyph:"ledger",school:"radiant",dur:3,mods:{speed:.55}});
NB.defStatus("heady",{name:"Heady",glyph:"smoke",school:"hollow",dur:2.4});
NB.defStatus("tied",{name:"Tied",glyph:"chain",school:"spirit",dur:4.5});
NB.defStatus("betrothed",{name:"A Perfect Match",glyph:"lotus",school:"radiant",harmful:false,dur:12,mods:{dealt:1.2,taken:.75}});
const alive=e=>e&&e.alive&&!e.gone,re=(e,t)=>{const h=aimAt(t,e);e.face=NB.ang(e,h);return h},free=h=>h&&h.alive&&!(h.dashT>0)&&!(h.inv>0);
/* threads and strings: one thin shining line each, a real object, so it stays between two things that move */
let LG=null;const lines=[];
const line=(col,w=.05)=>{if(!LG){LG=new T.CylinderGeometry(1,1,1,6,1,true);LG.rotateX(PI/2)}const m=new T.Mesh(LG,new T.MeshBasicMaterial({color:col,transparent:true,opacity:1,toneMapped:false}));m.userData.noInk=true;m.frustumCulled=false;NB.scene.add(m);
  const L={m,t:0,w,hum:0,set(a,b,c,x,y,z){const l=hyp(x-a,z-c),d=Math.sqrt(l*l+(y-b)*(y-b))||.01;m.position.set((a+x)/2,(b+y)/2,(c+z)/2);m.lookAt(x,y,z);m.scale.set(L.w,L.w,d);return L},pluck(k=.35){L.hum=k;return L},end(sec=0){L.die=sec;L.dying=sec||.001;return L}};lines.push(L);return L};
const lineStep=dt=>{for(let i=lines.length-1;i>=0;i--){const L=lines[i],m=L.m;L.t+=dt;if(L.tick)L.tick(L,dt);const q=L.hum>0?sin(L.t*95)*.12*L.hum:0;if(L.hum>0)L.hum=Math.max(0,L.hum-dt*1.2);m.scale.x=L.w*(1+abs(q)*14);m.scale.y=L.w*(1+abs(q)*4);if(L.dying!==undefined){L.dying-=dt;m.material.opacity=clamp(L.dying/(L.die||.001),0,1);if(L.dying<=0){NB.scene.remove(m);m.material.dispose();lines.splice(i,1)}}}};
/* a string over the floor: it is there first, then it is plucked. The red field under it is the warning, the string is the reason */
const string=(e,x,z,ang,len,o)=>{const L=line(o.col||"#ffe39a",.035).set(x,.75,z,x+sin(ang)*len,.75,z+cos(ang)*len);const q=tele(e,{shape:"line",x,z,ang,len,w:o.w||1.1,dur:o.dur,dmg:o.dmg,school:o.school||"radiant",knock:o.knock||4,onEnd:q=>{L.pluck(1).end(.38);sfx(o.sfx||"lutePluck",{x:q.x+sin(ang)*len*.5},{pitch:o.pitch||1,vol:.55});for(let i=1;i<6;i++)NB.fx.burst(x+sin(ang)*len*i/6,.75,z+cos(ang)*len*i/6,{school:o.school||"radiant",n:3,speed:2.4,size:.16,up:1.2})}});L.tick=()=>{if(L.dying===undefined&&(!e.alive||!C.teles.includes(q))&&L.t<o.dur-.02)L.end(.15)};return q};
/* the scent of plum and pepper: what you aim at is a little to the left of what you hit */
const aim0=C.aim;C.aim=h=>{const m=aim0(h);if(!h||!h.statuses||!h.statuses.length)return m;const s=C.has(h,"heady");if(!s)return m;const q=sin(NB.time*2.3)*.42*Math.min(1,s.t*1.5),S=sin(q),K=cos(q),dx=m.dx*K+m.dz*S,dz=m.dz*K-m.dx*S;m.dx=dx;m.dz=dz;m.x=h.x+dx*m.dist;m.z=h.z+dz*m.dist;m.ang=Math.atan2(dx,dz);if(abs(q)>.2)m.target=null;return m};
/* hearts are out of fashion: petals that walk from the hero to the one who calls */
const petalsTo=(h,e,dt,n=26)=>{if(chance(dt*n)){const k=rand(.05,.8),a=NB.ang(h,e);chips("petal",lerp(h.x,e.x,k)+rand(-.4,.4),rand(.5,1.4),lerp(h.z,e.z,k)+rand(-.4,.4),a,.2,1,5,1,.85,e.model.cc)}};

/* ---- the red thread: hero and foe, or foe and foe ---- */
const TIE={on:null};
const untie=(snap)=>{const k=TIE.on;if(!k)return;TIE.on=null;k.L.end(.25);const h=HERO();if(h&&h.alive)C.cleanse(h,"tied");if(snap&&h){NB.fx.burst((h.x+k.o.x)/2,1,(h.z+k.o.z)/2,{school:"ember",n:16,speed:4,size:.2});sfx("snap",h)}};
const tie=(h,o,sec)=>{untie();if(!C.status(h,"tied",{dur:sec,src:o}))return;const L=line("#ff3a4a",.05);TIE.on={h,o,t:sec,L};sfx("rope",h);teach("tied","You are tied to a foe. Defeat it, or stay near it until the thread wears out.")};
const tieStep=dt=>{const k=TIE.on;if(!k)return;const{h,o}=k;k.t-=dt;/* whatever washes a hero clean also cuts the thread */if(k.t<=0||!h.alive||!alive(o)||!C.has(h,"tied")){untie(k.t>0);return}const d=NB.dist(h,o),M=5.2;k.L.set(h.x,.95,h.z,o.x,Math.min(1.3,o.h*.5),o.z);k.L.w=.045+.03*clamp((d-3.5)/1.7,0,1);if(d>M){const a=NB.ang(h,o),p=(d-M);if(o.def&&!o.boss&&!o.fixed&&o.def.role!=="heavy"){o.x-=sin(a)*p*.35;o.z-=cos(a)*p*.35;C.collide(o)}h.x+=sin(a)*p*.65;h.z+=cos(a)*p*.65;C.collide(h);if(d>M+3)untie(true)}};
const pairs=[];
const wed=(e,a,b)=>{const L=line("#ff5a4a",.05);for(const o of[a,b]){C.status(o,"betrothed",{dur:12,src:e});C.heal(e,o,o.maxHp*.25)}a.spouse=b;b.spouse=a;const p={a,b,L,t:12};pairs.push(p);L.tick=()=>{};return p};
const wedStep=dt=>{for(let i=pairs.length-1;i>=0;i--){const p=pairs[i],{a,b}=p;p.t-=dt;if(p.t<=0||!alive(a)||!alive(b)){p.L.end(.3);pairs.splice(i,1);for(const[o,q]of[[a,b],[b,a]])if(alive(o)){o.spouse=null;C.cleanse(o,"betrothed");if(!alive(q)&&p.t>0){cancel(o);C.damage(null,o,o.maxHp*(o.elite?.1:.3),{school:"radiant",kind:"zone"});if(alive(o)){o.stg=1.4;o.model.play("idle",{loop:true});C.status(o,"offbalance",{dur:3});callout(o,"Widowed already?","#ffc4dc",1.05)}}}continue}p.L.set(a.x,Math.min(1.3,a.h*.5),a.z,b.x,Math.min(1.3,b.h*.5),b.z)}};
NB.system("court",dt=>{tieStep(dt);wedStep(dt);lineStep(dt);pullStep(dt)},27);
const sweep=()=>{TIE.on=null;pairs.length=0;PULL.on=null;for(const L of lines){NB.scene.remove(L.m);L.m.material.dispose()}lines.length=0};
NB.on("roomStart",sweep);NB.on("runStart",sweep);NB.on("roomClear",()=>{untie();PULL.on=null});

/* ---- "come closer": the feet of the hero listen to the lute ---- */
const PULL={on:null};
const pullStep=dt=>{const k=PULL.on;if(!k)return;const h=HERO(),e=k.e;k.t-=dt;if(k.t<=0||!alive(e)||!h||!h.alive||e.act!==k.act){PULL.on=null;return}if(h.dashT>0||h.inv>0||C.flag(h,"root")){if(h.dashT>0){PULL.on=null;callout(e,"Rude.","#dfe8ff",1)}return}
  const a=NB.ang(h,e),d=NB.dist(h,e);if(d>1.5){const n=Math.max(1,Math.ceil(k.v*dt/.3));for(let i=0;i<n;i++){h.x+=sin(a)*k.v*dt/n;h.z+=cos(a)*k.v*dt/n;C.collide(h)}}petalsTo(h,e,dt)};

/* ================= the types ================= */
/* thrown hairpins on a beat: one, two, three */
const pinShot=(e,a,o)=>{sfx("foeShoot",e,{pitch:1.5,vol:.7});return shot(e,a,Object.assign({speed:10,dmg:7,school:"radiant",visual:"knife",r:.24,range:13,y:1.2,knock:3},o))};
/* the ribbon of the guard: a rose loop in the air, a red circle on the ground, and then the feet are caught */
const ribbon=(e,t,o={})=>act(e,1.5,[[0,()=>{P(e,"wind4",.45);sfx("foeCast",e,{vol:.5})}],[.32,()=>{const h=aimAt(t,e),p=inRoom(h.x+(h.vx||0)*.3,h.z+(h.vz||0)*.3,1);P(e,"strike4",.45);sfx("whip",e,{vol:.7});const L=line("#ff5f96",.07),q=tele(e,{x:p.x,z:p.z,r:1.55,dur:.9,dmg:6,school:"spirit",status:"root",statusDur:o.hold||.95,onEnd:q=>{boom(q,{sfx:"root"});L.end(.3)}});L.tick=()=>{if(!alive(e)||!C.teles.includes(q)){if(L.dying===undefined)L.end(.2);return}const k=clamp(L.t/.8,0,1);L.set(e.x,1.2,e.z,lerp(e.x,p.x,k),lerp(1.2,.15,k)+sin(k*PI)*1.6,lerp(e.z,p.z,k))}}]],{tick(e,a,dt){if(a.t<.32)face(e,aimAt(t,e),7,dt)}});
/* one step of the drill: everybody lowers the halberd on the same word and goes on the same word */
const drillStep=(e,t,lead)=>{const D=.8,go1=()=>{const h=aimAt(t,e),a=NB.ang(e,h),len=clamp(NB.dist(e,h)+1.7,3.6,6.4);e.face=a;e.dr={a,v:len/.2};P(e,"wind2",D);tele(e,{shape:"line",ang:a,len:len+.5,w:1.05,dur:D+.08,dmg:9,school:"steel",knock:5})},hit=()=>{P(e,"strike2",.34);sfx("foeSwing",e,{pitch:lead?1:1.2,vol:lead?.9:.5});NB.fx.trail(e,{school:"steel",dur:.3})};
  act(e,3.1,[[0,go1],[D,hit],[1.42,go1],[1.42+D,hit]],{tok:lead,tick(e,a,dt){const k=a.t>1.42?a.t-1.42:a.t;if(k>=D&&k<D+.2)glide(e,e.dr.a,e.dr.v,dt);else if(k<.3||k>D+.35)face(e,aimAt(t,e),5,dt)}})};
const GUARDS=e=>NB.ents.filter(o=>o!==e&&o.type==="roseguard"&&o.alive&&!o.act&&!o.cast&&!(o.stg>0)&&!(o.born>0)&&!C.flag(o,"stun")&&!C.flag(o,"fear")&&NB.dist(o,HERO())<8.5);
const NO=["And one!","In step!","Ribbons straight!"],TADA=["Thank you, thank you.","Hold for applause.","And hold."];

const others=(e,h,m=12)=>NB.ents.filter(o=>o!==e&&o.foe&&o.alive&&!o.boss&&!o.fixed&&!(o.born>0)&&NB.dist(o,h)<m);
Object.assign(TYPES,{
roseguard:{name:"Guard of the Inner Gate",region:RG,matter:"bronze",role:"rusher",hp:40,r:.45,h:2.35,speed:4.6,mass:1.1,gap:[.9,1.6],ring:3.6,poise:.42,flush:(e,t)=>ribbon(e,t),pin:(e,t)=>ribbon(e,t,{hold:1.1}),blurb:"Marches in step, sleeps in step, and has once retreated in step, which was much admired.",atk:[
  {id:"sweep",w:3,max:2.2,go:(e,t)=>swing1(e,t,{wind:.62,len:3.2,arc:1.8,dmg:11,knock:5})},
  {id:"thrust",w:2.2,min:2.4,max:6,cd:4.2,go:(e,t,d)=>rush(e,t,{wind:.75,time:.22,len:Math.min(6,d+2.1),w:1.1,dmg:10,school:"steel",anim:"wind2",strike:"strike2",cry:"whip"})},
  /* in step: one calls, all of them go, twice */
  {id:"drill",w:5,min:1.2,max:8,cd:11,first:2.5,when:e=>GUARDS(e).length>0,go(e,t){const G=GUARDS(e).slice(0,3);cry(e,pick(NO),"#a8f0ea",1.1);teach("drill","The guards strike in step. Step between the lanes, not back.");sfx("drum",e);act(e,.5,[[0,()=>P(e,"call",.6)],[.44,()=>{for(const o of G)if(o.alive&&!o.act&&!o.cast){o.cd=1;drillStep(o,t,false)}drillStep(e,t,true)}]])}},
  /* a whirl with the halberd, and then she holds the last pose. It is a very good pose. Strike her */
  {id:"whirl",w:1.7,max:3.4,cd:9,first:3,go(e,t){const D=.75,ring=()=>tele(e,{r:2.35,dur:.46,dmg:8,school:"steel",follow:e,knock:4,onEnd:q=>{NB.fx.ring(q.x,q.z,2.3,{school:"steel",dur:.25});sfx("foeSwing",e,{pitch:1.3,vol:.7})}});
     act(e,3.55,[[0,()=>{P(e,"wind3",D);tele(e,{r:2.35,dur:D+.1,dmg:10,school:"steel",follow:e,knock:4,onEnd:q=>{NB.fx.ring(q.x,q.z,2.3,{school:"steel",dur:.25});sfx("foeSwing",e)}})}],[D,()=>P(e,"spin",{loop:true})],[D+.18,ring],[D+.66,ring],[D+1.14,()=>{P(e,"bow",{dur:1.5,hold:true});C.status(e,"offbalance",{dur:1.5});if(chance(.5))callout(e,pick(TADA),"#a8f0ea",.95)}]],{tick(e,a,dt){const h=aimAt(t,e);if(a.t>D&&a.t<D+1.1)glide(e,NB.ang(e,h),2.9,dt);else if(a.t<D)face(e,h,4,dt)}})}}]},

pinlady:{name:"Lady of the Hundred Hairpins",region:RG,matter:"silk",role:"ranged",hp:28,r:.42,h:2.4,speed:3.9,mass:.8,gap:[1.4,2.3],keep:[5.5,8.5],poise:.35,flush:(e,t)=>rain(e,t,{n:3,gap:.3,r:1.35,dmg:9,school:"radiant",visual:"knife",an:"wind3",st:"strike3",sfx:"snap"}),blurb:"She owns a hundred hairpins. After the fight she counts them, so please do not pocket any.",atk:[
  {id:"three",w:3,min:2.5,max:10.5,los:true,go(e,t){const w=.75,f=i=>()=>{re(e,t);pinShot(e,e.face,{dmg:7});if(i<2)P(e,"wind",.2)};act(e,w+1.15,[[0,()=>{P(e,"wind",w);sight(e,w)}],[w-.03,()=>P(e,"strike",.2)],[w,f(0)],[w+.27,f(1)],[w+.54,f(2)],[w+.55,()=>P(e,"strike",.35)]],{tick(e,a,dt){if(a.t<w-.1)face(e,aimAt(t,e),6,dt)}})}},
  {id:"fan",w:2,min:1.5,max:9,cd:5,los:true,go(e,t){act(e,1.5,[[0,()=>{P(e,"wind",.8);sfx("fan",e);tele(e,{shape:"cone",len:3.2,arc:1.05,dur:.8,dmg:0,aim:true})}],[.78,()=>P(e,"strike",.4)],[.8,()=>{sfx("foeShoot",e,{pitch:1.4});for(let i=-2;i<=2;i++)shot(e,e.face+i*.23,{speed:9.5,dmg:9,school:"radiant",visual:"knife",r:.24,range:11.5,y:1.2,knock:3})}]],{tick(e,a,dt){if(a.t<.5)face(e,aimAt(t,e),5,dt)}})}},
  /* needlework: three pins around you, first the seam between them, then the cross-stitch right through the middle */
  {id:"sew",w:2.6,min:2.5,max:10.5,cd:10,first:3,go(e,t){const h=re(e,t),a0=rand(TAU),R=3.1,p=[0,1,2].map(i=>inRoom(h.x+sin(a0+i*TAU/3)*R,h.z+cos(a0+i*TAU/3)*R,.6)),c={x:(p[0].x+p[1].x+p[2].x)/3,z:(p[0].z+p[1].z+p[2].z)/3};teach("sew","Three pins, one thread. Stay inside the seam, then get out of the middle.");
     const st=(a,b,dur)=>string(e,a.x,a.z,NB.ang(a,b),NB.dist(a,b),{col:"#ff7fae",w:.8,dur,dmg:10,school:"spirit",sfx:"whip",pitch:1.4});
     act(e,2.9,[[0,()=>{P(e,"wind3",.5);sfx("foeCast",e,{vol:.6})}],[.3,()=>{P(e,"strike3",.4);for(const q of p){lob(e,q.x,q.z,.7,{school:"radiant",visual:"knife",high:4});tele(e,{x:q.x,z:q.z,r:.75,dur:.7,dmg:7,school:"radiant",onEnd:z=>boom(z,{sfx:"snap"})})}}],[1.02,()=>{P(e,"pull",{dur:1.8,hold:true});for(let i=0;i<3;i++)st(p[i],p[(i+1)%3],.75)}],[1.8,()=>{for(const q of p){const a=NB.ang(q,c),l=NB.dist(q,c)*2;st(q,{x:q.x+sin(a)*l,z:q.z+cos(a)*l},.8)}}]],{tick(e,a,dt){face(e,h,4,dt)}})}},
  {id:"twirl",esc:1,w:()=>nearHero()?5:14,max:2.3,cd:7,go:(e,t)=>shoo(e,{dmg:9,school:"radiant",sfx:"fan",r:2.4})}]},

matchmaker:{name:"Matchmaker",region:RG,matter:"silk",role:"heavy",hp:100,r:.95,h:2.9,speed:2.7,mass:4,turn:3,gap:[1.2,1.9],ring:2.6,poise:.8,blurb:"Forty years without a refusal. Two complaints, both from the same mountain.",atk:[
  /* the seal: whoever is stamped is promised, and a promised person walks slowly */
  {id:"stamp",w:3,max:2.7,go(e,t){re(e,t);let hit=false;act(e,2.75,[[0,()=>{P(e,"wind",.9);const a=e.face;tele(e,{x:e.x+sin(a)*2,z:e.z+cos(a)*2,r:2.35,dur:.9,dmg:17,school:"radiant",knock:3,status:"promised",statusDur:2.8,onHit(h){hit=true;if(h===HERO()){callout(e,"Promised!","#ffd35c",1.15);teach("promised","You have been stamped. A promised person walks slowly for a while.")}},onEnd:q=>{boom(q,{crack:1,shake:.5,sfx:"stamp"});chips("petal",q.x,.3,q.z,0,PI,12,5,4,1,e.model.cc)}})}],[.86,()=>P(e,"strike",.45)],
     /* nobody under the seal: it sticks to the floor, and she has to pull. Strike now */
     [1.05,(e,a)=>{if(hit){a.dur=1.65;return}P(e,"tug",{loop:true});C.status(e,"offbalance",{dur:1.6});if(chance(.6))callout(e,"One moment, dear.","#ffd35c",.95)}]])}},
  {id:"gust",w:2,max:4.6,cd:6,go(e,t){re(e,t);act(e,1.4,[[0,()=>{P(e,"wind2",.85);tele(e,{shape:"cone",len:5.8,arc:1.35,dur:.85,dmg:11,school:"gale",knock:17,onEnd:q=>{swipe(q,1);sfx("fanBig",e);for(let i=0;i<4;i++)NB.fx.burst(q.x+sin(q.ang)*(1.2+i*1.2),.9,q.z+cos(q.ang)*(1.2+i*1.2),{school:"gale",n:6,speed:5,size:.26})}})}],[.82,()=>P(e,"strike2",.45)]])}},
  /* paperwork */
  {id:"papers",w:2.4,min:3,max:11,cd:6.5,go(e,t){const say=["Sign here.","And here.","And here."],s=[[0,()=>{P(e,"wind3",.5);cry(e,say[0],"#ffd35c",1)}]];for(let i=0;i<3;i++)s.push([.35+i*.5,()=>{const h=re(e,t),p=i===1?ahead(h,.55):inRoom(h.x,h.z,1);P(e,"strike3",.3);if(i)cry(e,say[i],"#ffd35c",1);sfx("paper",e);lob(e,p.x,p.z,.95,{school:"radiant",visual:"paper",high:3.4});tele(e,{x:p.x,z:p.z,r:1.75,dur:.95,dmg:12,school:"radiant",status:"promised",statusDur:1.4,onEnd:q=>boom(q,{sfx:"stamp",crack:1})})}]);act(e,2.5,s)}},
  /* the red thread: a lane first. Whoever stands in it is tied to the nearest of them */
  {id:"thread",w:3,min:2,max:9,cd:15,first:5,when:(e,t)=>!TIE.on&&t===HERO()&&others(e,t).length>0,go(e,t){const h=re(e,t),a=e.face,len=clamp(NB.dist(e,h)+2,4,10);cry(e,"I know just the one for you!","#ff9a9a",1.05);act(e,1.7,[[0,()=>{P(e,"wind3",.95);sfx("rope",e,{vol:.7});tele(e,{shape:"line",ang:a,len,w:1.25,dur:.95,dmg:6,school:"spirit",onHit(q){if(q!==HERO()||!q.alive)return;const l=others(e,q),b=l.sort((x,y)=>NB.dist(x,q)-NB.dist(y,q))[0]||e;if(b.alive)tie(q,b,4.5)},onEnd:q=>{sfx("whip",e);line("#ff3a4a",.05).set(e.x,1.4,e.z,e.x+sin(a)*len,.6,e.z+cos(a)*len).pluck(.8).end(.35)}})}],[.92,()=>P(e,"strike3",.4)]])}},
  {id:"match",cast:true,w:4,max:13,cd:17,first:4,when:e=>others(e,e,14).filter(o=>!o.spouse&&o.def.role!=="heavy").length>1,go(e){teach("match","She is marrying two of them. A married pair is strong, but the widow is easy to beat.");cast(e,"A Perfect Match",2.3,"radiant",()=>{const l=NB.shuffle(others(e,e,16).filter(o=>!o.spouse&&o.def.role!=="heavy"));if(l.length<2)return;wed(e,l[0],l[1]);cry(e,"Congratulations!","#ffd35c",1.15);sfx("gong",e);for(const o of[l[0],l[1]]){NB.fx.ring(o.x,o.z,1.6,{school:"radiant",dur:.5});chips("petal",o.x,2,o.z,0,PI,10,2,4,1,e.model.cc)}})}}]},

luteplayer:{name:"Lute Player",region:RG,matter:"silk",role:"caster",hp:46,r:.42,h:2.45,speed:3.4,mass:.8,gap:[1.5,2.4],keep:[6,9],poise:.4,flush:(e,t)=>strings(e,t,3),blurb:"Everybody says they came for the music. Nobody has ever left before the end.",atk:[
  {id:"strings",fl:1,w:3,min:2.5,max:11,cd:3.5,go:(e,t)=>strings(e,t,3)},
  {id:"waves",w:2.2,min:2,max:10,los:true,cd:3,go(e,t){const f=k=>()=>{sfx("lutePluck",e,{pitch:1+k*.5});shot(e,NB.ang(e,aimAt(t,e))+k,{speed:7.5,dmg:9,school:"rime",visual:"wave",r:.42,range:12,y:1})};act(e,1.75,[[0,()=>{P(e,"wind",.7);sight(e,.7)}],[.68,()=>P(e,"strike",.35)],[.7,f(0)],[.98,f(-.32)],[1.12,f(.32)]],{tick(e,a,dt){if(a.t<.6)face(e,aimAt(t,e),5,dt)}})}},
  /* come closer. The feet go by themselves, a dash breaks it, a heavy blow stops the tune before it starts */
  {id:"call",fl:1,cast:true,w:5,min:2.8,max:10.5,cd:12,first:3,los:true,when:(e,t)=>t===HERO()&&!PULL.on,go(e,t){teach("closer","Her tune takes your feet. Interrupt her, or dash out of it.");cast(e,"Come Closer",1.35,"spirit",()=>{const h=HERO();if(!h||!h.alive)return;callout(e,"Closer. Closer.","#dfe8ff",1.05);act(e,2.75,[[0,()=>P(e,"call",{loop:true})],[1.05,()=>{P(e,"wind",.85);tele(e,{r:2.9,dur:.9,dmg:15,school:"spirit",knock:9,onEnd:q=>{boom(q,{sfx:"luteSweep",shake:.3});NB.fx.ring(q.x,q.z,4,{school:"rime",dur:.4})}})}],[1.92,()=>P(e,"strike",.4)]],{tick(e,a,dt){face(e,h,4,dt)}});PULL.on={e,act:e.act,t:1.85,v:4.3}})}},
  {id:"away",esc:1,w:()=>nearHero()?4.5:14,max:2.3,cd:8,go:(e,t)=>shoo(e,{dmg:9,school:"rime",sfx:"luteSweep",r:2.5})}]},

perfumelady:{name:"Lady of the Gold Incense Ball",region:RG,matter:"silk",role:"caster",hp:44,r:.42,h:2.45,speed:3.5,mass:.8,gap:[1.5,2.4],keep:[5,8],poise:.4,flush:(e,t)=>cloud(e,t),blurb:"One smells her two rooms before one sees her, and two rooms after one has lost.",atk:[
  /* a breath over the palm: slow round puffs. They can be struck back */
  {id:"puffs",w:3,min:2,max:10,los:true,go(e,t){act(e,1.75,[[0,()=>{P(e,"wind3",.75);sight(e,.75)}],[.72,()=>P(e,"strike3",.6)],...[-.34,0,.34].map((k,i)=>[.76+i*.1,()=>{if(!i)sfx("fan",e,{vol:.8});shot(e,NB.ang(e,aimAt(t,e))+k,{speed:6.4,dmg:8,school:"hollow",visual:"spore",r:.42,range:11,y:1.1,onHit:h=>C.status(h,"heady",{src:e,dur:2.2})})}])],{tick(e,a,dt){if(a.t<.65)face(e,aimAt(t,e),5,dt)}})}},
  {id:"cloud",fl:1,w:2.8,min:2,max:10,cd:7,go:(e,t)=>cloud(e,t)},
  /* the gold ball on its chain, once around, twice around */
  {id:"swing",w:2.6,max:3.4,cd:5,go(e,t){act(e,2.35,[[0,()=>{P(e,"wind2",.75);tele(e,{r:2.7,dur:.75,dmg:11,school:"ember",follow:e,knock:8,onEnd:q=>{NB.fx.ring(q.x,q.z,2.7,{school:"ember",dur:.3});sfx("foeSwing",e,{pitch:1.2})}})}],[.72,()=>P(e,"spin",{loop:true})],[.85,()=>tele(e,{r:2.7,dur:.6,dmg:9,school:"ember",follow:e,knock:8,onEnd:q=>{NB.fx.ring(q.x,q.z,2.7,{school:"ember",dur:.3});sfx("foeSwing",e,{pitch:1.35});P(e,"idle",{loop:true})}})]],{tick(e,a,dt){if(a.t>.75&&a.t<1.4)glide(e,NB.ang(e,aimAt(t,e)),2.4,dt)}})}},
  {id:"courage",cast:true,w:4,max:13,cd:16,first:5,when:e=>others(e,e,10).length>0,go(e){cast(e,"Courage from a Small Bottle",2.1,"ember",()=>{sfx("moth",e);for(const o of others(e,e,11).slice(0,4)){C.status(o,"might",{dur:7,src:e});C.status(o,"swift",{dur:7,src:e});NB.fx.ring(o.x,o.z,1.4,{school:"ember",dur:.45});chips("petal",o.x,1.6,o.z,0,PI,7,2,3,1,e.model.cc)}cry(e,"There. Now you are brave.","#ffd9a8",1.05)})}},
  {id:"away",esc:1,w:()=>nearHero()?3:12,max:2,cd:9,go:(e,t)=>shoo(e,{dmg:8,school:"hollow",sfx:"fan",r:2.4})}]},

scorpling:{name:"Page of the Lute Cave",region:RG,matter:"shell",role:"add",hp:16,r:.4,h:.85,speed:5.2,mass:.5,gap:[1.1,1.9],ring:2.6,poise:.3,blurb:"It carries the train at weddings, and the plates away afterwards.",atk:[
  {id:"nip",w:3,max:1.5,go:(e,t)=>swing1(e,t,{wind:.55,len:2,arc:1.6,dmg:6,anim:"wind2",strike:"strike2"})},
  {id:"dart",w:2.5,min:1.8,max:5,cd:3.5,go:(e,t,d)=>rush(e,t,{wind:.7,time:.2,len:Math.min(4.6,d+1.4),w:.8,dmg:7,school:"venom",anim:"wind",strike:"strike"})}]}
});
/* three strings one after the other: the first where you are, then to the left and right of it, or the other way round */
const strings=(e,t,n)=>{const h=re(e,t),a=e.face,len=12.5,D=.95,g=.24,ord=pick([[0,1,-1],[-1,0,1],[1,0,-1]]).slice(0,n),W=1.65,s=[[0,()=>{P(e,"wind",.8);sfx("foeCast",e,{vol:.5})}],[.82,()=>P(e,"strike",.3)]];ord.forEach((k,i)=>s.push([i*g,()=>string(e,e.x+cos(a)*k*W+sin(a)*.5,e.z-sin(a)*k*W+cos(a)*.5,a,len,{w:1.25,dur:D,dmg:10,school:"rime",col:"#cfe0ff",pitch:1+i*.18})]));act(e,1.9+n*.1,s.sort((x,y)=>x[0]-y[0]))};
const cloud=(e,t)=>{const h=re(e,t),p=ahead(h,.35);act(e,1.6,[[0,()=>{P(e,"wind",.5)}],[.42,()=>{P(e,"strike",.4);sfx("foeShoot",e,{pitch:.7});lob(e,p.x,p.z,.9,{school:"hollow",visual:"spore",high:3});tele(e,{x:p.x,z:p.z,r:2.3,dur:.9,dmg:6,school:"hollow",onEnd:q=>{boom(q,{sfx:"gust"});e.pools=e.pools.filter(z=>z.t<z.dur);e.pools.push(pool(e,q.x,q.z,2.3,5.5,{school:"hollow",visual:"field",onTick(l){for(const h of l){C.damage(e,h,2*e.pow,{school:"hollow",kind:"zone"});C.status(h,"heady",{src:e,dur:1.8});if(h===HERO())teach("heady","The perfume goes to your head. Your aim sways until the air is clear.")}}}))}})}]])};

/* ================= the king: she only wanted company at dinner ================= */
const LADIES=()=>NB.ents.filter(e=>e.alive&&e.type==="scorpionlady"),say=(e,w,k=1.15)=>cry(e,w,"#dcc4ff",k);
/* rings of sound: full circles of notes with two doors in them, and every circle has its doors somewhere else */
const notes=(e,n,doors,wide,off,o)=>{for(let i=0;i<n;i++){let skip=false;for(const d of doors)if((i-d+n)%n<wide)skip=true;if(!skip)shot(e,off+i/n*TAU,Object.assign({speed:5.8,dmg:11,school:"hollow",visual:"bell",r:.34,range:15,y:1},o))}};
/* the fork left standing in the floor */
MD.loosefork={h:1.6,scale:1.5,rim:"#e2ccff",chip:"shell",die:"fade",bones:()=>({fork:{at:[0,1.45,0],parts:grp(fork(),[0,0,0],[PI,0,0])}}),pose(B,s){B.fork.rx=-.32+sin(s.t*38)*.06*Math.exp(-s.t%9);B.fork.rz=.12}};
/* her tail at full length */
const longTail=(e,a,hold)=>{const p=prop("longtail",e.x,e.z,{h:.6});p.face=a;p.model.root.rotation.y=a;p.model.appear(.01);p.model.play("out",{dur:.14,hold:true});let t=0,b=0;p.ai=(q,dt)=>{t+=dt;q.face=a;if(b<1&&t>.15){b=1;q.model.play("hold",{loop:true})}if(b<2&&(t>hold||!alive(e)||!e.act||e.act.id!=="sting")){b=2;q.model.play("in",{dur:.22,hold:true});t=hold}if(b===2&&t>hold+.24){b=3;scrap(q)}};return p};
/* pools of her own brewing, six at the most */
const brew=(e,x,z,r=1.9,dur=6)=>{e.pools=e.pools.filter(q=>q.t<q.dur);if(e.pools.length>6){const o=e.pools.shift();o.t=o.dur}const p=inRoom(x,z,.8),q=pool(e,p.x,p.z,r,dur,{school:"venom",visual:"field",dmg:4,delay:.35});e.pools.push(q);return q};
const cups=(e,t,n,g=.42)=>{const s=[];for(let i=0;i<n;i++)s.push([.45+i*g,()=>{const h=re(e,t),p=i%2?ahead(h,.55):inRoom(h.x,h.z,1);P(e,"strike3",.34);sfx("glassShot",e,{vol:.6});lob(e,p.x,p.z,.95,{school:"venom",visual:"flame",high:3.6});tele(e,{x:p.x,z:p.z,r:1.9,dur:.95,dmg:12,school:"venom",onEnd:q=>{boom(q,{sfx:"glassBreak"});if(e.alive)brew(e,q.x,q.z,1.8,5.5)}})}]);return s};
const quick=(e,ang,len,sec)=>{e.go1={a:ang,v:len/sec,t:sec}};
/* a hand on the strings, from wall to wall */
const across=(e,flip,n,o)=>{const m=NB.room,h=HERO()||e,L=(flip?m.w:m.d)-.6,Q=flip?m.d:m.w,W=o.gap||3,c=clamp(flip?h.z:h.x,-Q/2+2,Q/2-2),dir=chance(.5)?1:-1,s=[];for(let i=0;i<n;i++)s.push([o.at+i*o.step,()=>{const q=c+dir*(i-(n-1)/2)*W;if(abs(q)>Q/2-.5)return;string(e,flip?-L/2:q,flip?q:-L/2,flip?PI/2:0,L,{w:1.35,dur:o.dur,dmg:o.dmg,school:"hollow",col:"#d8b4ff",pitch:.8+i*.12,knock:6})}]);return s};

Object.assign(TYPES,{scorpionlady:{name:"The Lady of the Lute Cave",title:"Host of the Wedding Table",region:RG,matter:"shell",role:"boss",boss:true,school:"hollow",hp:1350,r:1.0,h:3.55,speed:3.5,mass:32,turn:4,accel:6,gap:[.85,1.3],pref:[2.4,5.2],phases:["The lute is put away","There was a scorpion in the wedding dress"],
 flush:(e,h)=>underfoot(e,h,{drop:"knife",r:1.8,dmg:14,school:"radiant",sfx:"snap"}),blurb:"She set a table for two and closed the door. Gods have been stung by her, and none of them stayed for dinner either.",
 morph(e,n){if(n<3)return;const o=e.model;NB.scene.remove(o.root);o.dispose();const m=e.model=NB.models.foe("scorpionlady2");NB.scene.add(m.root);m.root.position.set(e.x,0,e.z);m.root.rotation.y=e.face;m.appear(.4);e.r=1.15;e.h=m.h;e.speed=4.1;e.pref=[2,4.6];C.collide(e);
  chips("gold",e.x,1.8,e.z,0,PI,26,8,7,1.3);chips("petal",e.x,2,e.z,0,PI,30,7,6,1.6,[Q.night,Q.vio,Q.vioL]);NB.fx.burst(e.x,1.8,e.z,{school:"hollow",n:40,speed:9,size:.34,up:3})},
 onPhase(e,n){e.flying=false;e.go1=null;{const m=Math.min(n===2?3:2,6-count("scorpling"));if(m>0)summon(e,"scorpling",m,true)}C.after(.5,()=>{if(e.alive)say(e,n===2?"You do not care for music. Pity.":"I did ask nicely.")});if(n===2){sfx("chain",e);NB.fx.ring(e.x,e.z,4,{school:"steel",dur:.5})}else for(let i=0;i<5;i++){const a=i/5*TAU+.3,p=inRoom(e.x+sin(a)*6,e.z+cos(a)*6,1);tele(e,{x:p.x,z:p.z,r:1.7,dur:.9,dmg:12,school:"venom",onEnd:q=>{if(e.alive)brew(e,q.x,q.z,1.8,7)}})}},
 atk:[
  /* ---- one: the wedding table ---- */
  {id:"chord",until:1,w:4,cd:5,max:12,go(e,t){const n=22,off=rand(TAU),h=re(e,t);act(e,3.1,[[0,()=>{P(e,"wind",.85);sfx("foeCast",e);tele(e,{r:2.7,dur:.85,dmg:15,school:"hollow",knock:10,onEnd:q=>{ringHit(q,"hollow","luteSweep")}})}],[.83,()=>P(e,"strike",.4)],[.86,()=>{const g=Math.floor(rand(n));notes(e,n,[g,g+n/2],4,off)}],[1.3,()=>P(e,"wind",.55)],[1.85,()=>{P(e,"strike",.4);sfx("luteSweep",e,{pitch:1.2});const g=Math.floor(rand(n));notes(e,n,[g,g+n/2],4,off+.14)}]],{tick(e,a,dt){if(a.t<.6)face(e,aimAt(t,e),3,dt)}})}},
  {id:"strings",until:2,w:3.4,cd:8,first:3,go(e){const two=e.phase>1?2:2,f=chance(.5),s=[[0,()=>{P(e,"pull",{dur:1,hold:true});sfx("rope",e)}],...across(e,f,5,{at:.05,step:.2,dur:1.15,dmg:13}),[1.15,()=>P(e,"strike",.45)],[1.9,()=>P(e,"pull",{dur:1,hold:true})],...across(e,!f,5,{at:1.95,step:.2,dur:1.1,dmg:13}),[3.05,()=>P(e,"strike",.45)]];act(e,4.1,s.sort((x,y)=>x[0]-y[0]));teach("strings1","Her strings run from wall to wall. Step over each one after it has sounded.")}},
  /* the fan: right, left, and then the wind of it */
  {id:"fan",until:1,w:4,max:4.8,cd:2,go(e,t){re(e,t);act(e,3.2,[[0,()=>cut(e,{an:"wind2",dur:.8,len:5.4,arc:2.0,dmg:12,knock:7})],[.77,()=>{P(e,"strike2",.35);sfx("fan",e)}],[1.15,()=>{re(e,t);cut(e,{an:"wind2",dur:.75,len:5.4,arc:2.0,dmg:12,knock:7,dir:-1})}],[1.87,()=>{P(e,"strike2",.3);sfx("fan",e)}],[2.1,()=>{const h=re(e,t);P(e,"wind2",.6);for(const k of[-.42,0,.42])tele(e,{shape:"line",ang:e.face+k,len:10,w:1.3,dur:.7,dmg:13,school:"gale",knock:10,onEnd:q=>{lane(q,"gale",5,{n:5});if(!k)sfx("fanBig",e)}})}],[2.77,()=>P(e,"strike2",.4)]],{tick(e,a,dt){if(a.t>.77&&a.t<.91||a.t>1.87&&a.t<2.01)glide(e,e.face,6,dt)}})}},
  {id:"toast",until:2,w:3,min:2,cd:9,go(e,t){say(e,pick(["Your health.","To the groom.","A toast."]),1.05);act(e,.9+.42*3+.6,[[0,()=>P(e,"wind3",.45)],...cups(e,t,e.phase>1?4:3)])}},
  /* the long song: only beside her is there room to stand. Or make her stop */
  {id:"dinner",until:1,cast:true,w:5,cd:22,first:9,go(e){say(e,"Do sit down.",1.1);teach("dinner","Her long song fills the room. Stand right beside her, or stop her with the right button attack.");let q=null;const D=2.7;cast(e,"Stay for Dinner",D,"hollow",()=>{NB.fx.ring(e.x,e.z,12,{school:"hollow",dur:.7});sfx("gong",e);NB.render.shake(.5);act(e,1.5,[[0,()=>{P(e,"wind",.8);tele(e,{r:3.4,dur:.85,dmg:15,school:"hollow",knock:14,onEnd:q=>boom(q,{sfx:"luteSweep",shake:.4})})}],[.83,()=>P(e,"strike",.4)]])},{stop(){if(q)C.dropTele(q)}});q=tele(e,{shape:"ring",inner:3.2,r:13,dur:D-.03,dmg:20,school:"hollow",knock:0})}},
  /* ---- two: the fork with three points ---- */
  {id:"thrusts",phase:2,then:["trident","fling"],w:5,max:6.5,cd:2.5,go(e,t){const n=e.phase>2?5:4,g=.46,s=[[0,()=>{P(e,"windF",.7);sfx("foeCast",e,{vol:.5})}]];for(let i=0;i<n;i++)s.push([i?.7+(i-1)*g:0,()=>{const h=i?re(e,t):re(e,t),a=e.face;if(i)P(e,"stab",{dur:g+.1,hold:true});tele(e,{shape:"line",ang:a,len:5.6,w:1.2,dur:i?g:.7,dmg:7,school:"steel",knock:2,onEnd:q=>{sfx("foeSwing",e,{pitch:1.25+i*.06});NB.fx.beam(e.x,1.3,e.z,e.x+sin(a)*5.4,1,e.z+cos(a)*5.4,{school:"steel",w:.3,dur:.14});quick(e,a,.9,.09)}})}]);
     const T0=.7+(n-1)*g+.16;s.push([T0,()=>{re(e,t);P(e,"windF",.72);const a=e.face;tele(e,{shape:"line",ang:a,len:9,w:1.9,dur:.78,dmg:16,school:"steel",knock:13,onEnd:()=>{P(e,"stab",{dur:.4,hold:true});sfx("dash",e);NB.fx.trail(e,{school:"hollow",dur:.35});quick(e,a,6.6,.2)}})}],
      /* and now she is out of breath: this is the moment */
      [T0+1.12,()=>{P(e,"tired",{loop:true});C.status(e,"offbalance",{dur:1.25})}]);act(e,T0+2.35,s,{tick:stride})}},
  /* three points at once, then what was between them */
  {id:"trident",phase:2,then:["thrusts","dance"],w:3.4,cd:6,min:1.5,go(e,t){re(e,t);const a=e.face,W=1.75,row=(l,dur)=>{for(const k of l)tele(e,{shape:"line",ang:a,x:e.x+cos(a)*k*W,z:e.z-sin(a)*k*W,len:12.5,w:1.3,dur,dmg:15,school:"steel",knock:5,onEnd:q=>{lane(q,"hollow",6,{n:6});if(k===l[0])sfx("slam",e,{vol:.7,pitch:1.3})}})};act(e,2.6,[[0,()=>{P(e,"raiseF",.9);row([-2,0,2],.95)}],[.92,()=>P(e,"slam",.35)],[1.02,()=>{P(e,"raiseF",.75);row([-1,1],.85)}],[1.84,()=>P(e,"slam",.4)]])}},
  /* she throws the fork, and then goes to fetch it. One should not stand near it */
  {id:"fling",phase:2,then:["dance","trident"],w:3,cd:10,min:3.2,go(e,t){const h=re(e,t),a=e.face,len=clamp(NB.dist(e,h)+1.5,5,11),p=inRoom(e.x+sin(a)*len,e.z+cos(a)*len,1.4),x0=e.x,z0=e.z,q0=C.free(p.x,p.z,e.r);let f=null;act(e,2.9,[[0,()=>{P(e,"raiseF",.8);tele(e,{shape:"line",ang:a,len,w:1.4,dur:.8,dmg:15,school:"steel",knock:6})}],[.78,()=>{P(e,"throwF",{dur:.8,hold:true});sfx("foeShoot",e,{pitch:.7});NB.fx.beam(x0,1.6,z0,p.x,.6,p.z,{school:"steel",w:.4,dur:.18});f=prop("loosefork",p.x,p.z,{});f.model.appear(.05);f.face=a;f.ai=()=>{if(!alive(e)&&!f.off){f.off=1;scrap(f)}};sfx("slam",f,{pitch:1.4})}],
      [1.0,()=>tele(e,{x:p.x,z:p.z,r:3.5,dur:.95,dmg:20,school:"hollow",knock:12,onEnd:q=>boom(q,{crack:1,shake:.6,sfx:"bossSlam"})})],[1.4,()=>{P(e,"throwF",{dur:.6,hold:true});sfx("leap",e)}],[1.95,()=>{if(f){f.off=1;scrap(f);f=null}P(e,"slam",.5)}]],{tick(e,A){const k=clamp((A.t-1.42)/.5,0,1);if(k>0){e.ghost=e.flying=k<1;const q=k*k*(3-2*k);e.x=lerp(x0,q0.x,q);e.z=lerp(z0,q0.z,q);e.y=sin(k*PI)*2.4;if(k>=1){e.y=0;e.flying=false}}}})}},
  /* the dance: across you, and across you again */
  {id:"dance",phase:2,then:["thrusts","trident"],w:3.2,cd:10,go(e,t){const n=e.phase>2?5:4,g=.7,s=[[0,()=>P(e,"wind4",.55)]];for(let i=0;i<n;i++)s.push([.05+i*g,()=>{const h=re(e,t),a=e.face,len=clamp(NB.dist(e,h)+3.6,5,10);if(i)P(e,"wind4",.4);tele(e,{shape:"line",ang:a,len:len+.6,w:1.6,dur:.62,dmg:10,school:"hollow",knock:5,onEnd:()=>{P(e,"strike4",.3);sfx("dash",e,{pitch:1+i*.05});NB.fx.trail(e,{school:"hollow",dur:.2});quick(e,a,len,.15)}})}]);const T0=.05+n*g+.12;s.push([T0,()=>{P(e,"wind4",.75);tele(e,{r:3.6,dur:.85,dmg:15,school:"hollow",knock:12,onEnd:q=>{boom(q,{shake:.5,sfx:"bossSlam",crack:1});P(e,"spinF",.5)}})}],[T0+1.3,()=>{P(e,"tired",{loop:true});C.status(e,"offbalance",{dur:.9})}]);act(e,T0+2.2,s,{tick:stride})}},
  /* ---- three: what even the gods run from ---- */
  {id:"sting",phase:3,then:["pincers"],w:8,cd:7,first:1.2,go(e,t){const D=1.35;let a0=0;teach("sting","The long red line is her sting. Step off it, and strike while the tail is stuck in the floor.");act(e,3.75,[[0,()=>{re(e,t);P(e,"windT",{dur:D,hold:true});sfx("snap",e,{pitch:.6});sfx("chain",e,{vol:.6});tele(e,{shape:"line",ang:e.face,len:TL,w:.18,dur:.5,dmg:0,aim:true,follow:e,track:true})}],[.5,()=>{a0=e.face;tele(e,{shape:"line",ang:a0,len:TL+.6,w:1.75,dur:D-.5,dmg:22,school:"venom",knock:8,onEnd:q=>{if(!e.alive)return;P(e,"stung",{loop:true});longTail(e,a0,1.85);sfx("bossSlam",e,{pitch:1.4});sfx("stab",e);NB.render.shake(.6);const x=e.x+sin(a0)*TL,z=e.z+cos(a0)*TL;lane(q,"venom",8,{n:6});NB.fx.ground(x,z,1.5,{school:"venom",dur:2});C.status(e,"offbalance",{dur:2});callout(e,"Stuck!","#d8ff7a",1.1)}})}],[D+1.92,()=>{P(e,"slam",.4);sfx("whip",e)}]],{tick(e,A,dt){if(A.t<.48)face(e,aimAt(t,e),6,dt);else e.face=a0}});e.act.id="sting"}},
  /* two claws from the sides. The safe place is right in front of her, for a moment */
  {id:"pincers",phase:3,then:["thrusts","sting"],w:4.4,max:5,cd:4,go(e,t){re(e,t);const a=e.face;act(e,2.35,[[0,()=>{P(e,"windP",.85);for(const k of[-1,1])tele(e,{shape:"cone",ang:a+k*1.02,len:6,arc:1.35,dur:.88,dmg:18,school:"steel",knock:6,dir:-k,onEnd:q=>{swipe(q,1);if(k>0)sfx("clap",e)}})}],[.85,()=>P(e,"strikeP",.4)],[1.0,()=>{P(e,"windP",.6);tele(e,{shape:"line",ang:a,len:6.6,w:1.9,dur:.7,dmg:18,school:"steel",knock:12,onEnd:q=>{sfx("clap",e,{pitch:1.3});lane(q,"steel",4)}})}],[1.68,()=>P(e,"strikeP",.45)]])}},
  /* the tail goes round: come close, then get away. Or the other way round */
  {id:"tail",phase:3,then:["sting","trident"],w:3.2,cd:9,go(e){const f=chance(.5),near=d=>tele(e,{r:3.1,dur:d,dmg:18,school:"venom",knock:12,onEnd:q=>{boom(q,{shake:.5,sfx:"bossSlam"})}}),far=d=>tele(e,{shape:"ring",inner:3.1,r:7.6,dur:d,dmg:18,school:"venom",knock:4,onEnd:q=>{ringHit(q,"venom","foeSwing");P(e,"sweepR",.55)}});act(e,3.0,[[0,()=>{P(e,"windR",1);(f?far:near)(1)}],[.97,()=>{if(!f)P(e,"slam",.35)}],[1.25,()=>{P(e,"windR",.85);(f?near:far)(.95)}],[2.18,()=>{if(f)P(e,"slam",.4)}]])}},
  {id:"venom",phase:3,then:["tail","sting"],w:3,cd:12,go(e,t){const s=[[0,()=>{P(e,"raise",{dur:1.9,hold:true});sfx("venom",e)}]];for(let i=0;i<7;i++)s.push([.3+i*.2,()=>{const h=aimAt(t,e),a=rand(TAU),k=i%3?rand(2.4,6):0,p=inRoom(h.x+sin(a)*k,h.z+cos(a)*k,1);lob(e,p.x,p.z,.95,{school:"venom",visual:"flame",high:5});tele(e,{x:p.x,z:p.z,r:1.75,dur:.95,dmg:13,school:"venom",onEnd:q=>{boom(q,{sfx:i%2?0:"venom"});if(e.alive&&i%2===0)brew(e,q.x,q.z,1.8,6)}})}]);act(e,2.5,s,{tick(e,a,dt){face(e,aimAt(t,e),3,dt)}})}}
 ]}});
/* quick steps inside an attack */
function stride(e,a,dt){const g=e.go1;if(!g)return;if(g.t<=0){e.go1=null;e.ghost=false;return}e.ghost=true;g.t-=dt;glide(e,g.a,g.v,dt)}

/* ---- the rooster ---- */
const crowAt=(e,sec=4)=>{if(!alive(e))return;e.crowed=sec};
const crowStep=()=>{for(const e of NB.ents)if(e.crowed&&e.alive){if(e.born>0||e.inv>0||e.stagger)continue;const s=e.crowed;e.crowed=0;if(e.cast){e.mute=true;C.interrupt(e,true);e.mute=false}e.y=0;e.flying=e.ghost=false;e.go1=null;stagger(e,s);say(e,pick(["Not the rooster!","Who let that bird in?","It is not morning!"]),1.25);chips("gold",e.x,2.6,e.z,0,PI,10,4,4,1);NB.render.shake(.35)}};
const pop=e=>{if(!alive(e)||e.type!=="scorpling")return;cancel(e);C.status(e,"fear",{dur:1});C.after(rand(.25,.7),()=>{if(e.alive){NB.fx.burst(e.x,.4,e.z,{school:"radiant",n:12,speed:4,size:.2});C.damage(null,e,e.maxHp*2,{school:"radiant",kind:"zone"})}})};
NB.foes.lute={ladies:LADIES,crow(x,z,sec=4){let n=0;NB.fx.ring(x||0,z||0,9,{school:"radiant",dur:.6});for(const e of NB.ents.slice())if(e.alive&&e.foe){if(e.type==="scorpionlady"){crowAt(e,sec);n++}else if(e.type==="scorpling"){pop(e);n++}}return n}};
NB.system("lutecave",dt=>{crowStep();camGlide(dt)},26);

/* ---- how it begins and how it ends ---- */
/* the picture shows her first: a table, a lute, a host. Then it glides back to the hero. Only for the king of the hall, never in a crowd */
let cam=null;const camOff=()=>{const v=NB.render.view;cam=null;if(v.override&&v.override.r8)v.override=null},camPut=c=>{NB.render.view.override={r8:1,x:c.x,z:c.z,dist:c.dist,pitch:c.pitch}};
const camGlide=dt=>{const c=cam;if(!c)return;if(!alive(c.e)){camOff();return}c.t+=dt;K.camp.t=0;if(c.walk!==undefined&&c.walk<1){c.walk=Math.min(1,c.walk+dt/.7);const q=c.walk*c.walk*(3-2*c.walk);c.e.x=lerp(c.from.x,c.to.x,q);c.e.z=lerp(c.from.z,c.to.z,q);C.collide(c.e)}const q=clamp((c.t-c.hold)/.8,0,1);if(q>=1){camOff();return}if(q>0){const f=NB.render.focus(),n=NB.render.view.now,k=q*q*(3-2*q),o=c.o||(c.o={x:c.x,z:c.z,dist:c.dist,pitch:c.pitch});c.x=lerp(o.x,f.x,k);c.z=lerp(o.z,f.z,k);c.dist=lerp(o.dist,n.dist,k);c.pitch=lerp(o.pitch,n.pitch,k)}camPut(c)};
NB.on("frame",()=>{const o=NB.render.view.override;if(cam&&o&&!o.r8)camPut(cam)});NB.on("roomStart",camOff);NB.on("runStart",camOff);
const begin=e=>{e.onRooster=()=>crowAt(e,4);const show=NB.game.node&&NB.game.node.type==="boss"&&LADIES().length<2&&!NB.ents.some(o=>o.boss&&o.alive&&o!==e);
  if(!show){e.born=Math.max(e.born,1.5);C.after(1.2,()=>{if(e.alive){P(e,"laugh",.9);say(e,"You are late for your own wedding.",1.15)}});return}
  const D=3.2;e.born=D;e.inv=Math.max(e.inv,D-.2);e.face=0;const h=HERO(),far=h?clamp(NB.dist(e,h)-9,0,9):0,a=h?NB.ang(e,h):0,to=C.free(e.x+sin(a)*far,e.z+cos(a)*far,1.2);cam={e,x:e.x,z:e.z-4.1,dist:22,pitch:.62,t:0,hold:2.45,from:{x:e.x,z:e.z},to};camPut(cam);
  C.after(.05,()=>{if(e.alive)P(e,"cast",{loop:true})});C.after(1.0,()=>{if(e.alive){P(e,"bowing",{dur:.75,hold:true});sfx("bell",e)}});C.after(1.45,()=>{if(e.alive)say(e,"You are late for your own wedding.",1.2)});C.after(1.8,()=>{if(e.alive)P(e,"laugh",1.1)});/* and then she comes to meet you, because one goes to meet a guest */
  C.after(2.45,()=>{if(e.alive&&cam&&cam.e===e){cam.walk=0;P(e,"strike2",.8);sfx("dash",e);NB.fx.trail(e,{school:"hollow",dur:.8})}});C.after(D,()=>{if(e.alive)e.cd=Math.max(e.cd,.9)})};
const leave=e=>{const x=e.x,z=e.z;C.after(1.7,()=>{const h=HERO(),m=NB.room;if(!m)return;const p=C.free(x,z,.4),o=prop("combling",p.x,p.z,{h:.8});o.model.appear(.2);const a=h?NB.ang(h,p)+rand(-.4,.4):rand(TAU);let t=0,v=0;o.face=a+PI;NB.fx.burst(x,.5,z,{school:"hollow",n:16,speed:3,size:.24});o.ai=(q,dt)=>{t+=dt;if(t>.7&&!q.b){q.b=1;NB.emit("callout",{ent:q,text:"The comb stays with me.",color:"#ffe08a",k:1.1})}if(t<1.7){q.moving=0;if(h)q.face=NB.turn(q.face,NB.ang(q,h),6*dt);return}q.face=NB.turn(q.face,a,12*dt);v=Math.min(8,v+dt*16);q.moving=v;q.speed=5;q.x+=sin(q.face)*v*dt;q.z+=cos(q.face)*v*dt;if((abs(q.x)>m.w/2-.6||abs(q.z)>m.d/2-.6||t>5)&&!q.off){q.off=1;NB.fx.burst(q.x,.3,q.z,{school:"steel",n:8,speed:2,size:.25});scrap(q)}}})};
NB.on("death",({ent})=>{if(ent.type==="scorpionlady"&&ent.foe)leave(ent)});

/* ================= the kingdom ================= */
NB.foes.deadly("scorpionlady",{strings:0,tail:0,fling:1});
NB.foes.kingdom(RG,{types:["roseguard","pinlady","matchmaker","luteplayer"],boss:"scorpionlady",rim:"#ffd6ea",school:"hollow",born:"grow",
 rush:{roseguard:"thrust"},shot:{pinlady:"fan",luteplayer:"strings",perfumelady:"puffs"},shot2:{pinlady:"three",luteplayer:"waves"},blow:{matchmaker:"stamp"},pant:{pinlady:"Out of hairpins",luteplayer:"A string broke",perfumelady:"Out of perfume"}});
/* every second caster is the lady with the incense ball */
let turn=chance(.5);
const spawn0=NB.foes.spawn;NB.foes.spawn=(id,x,z,o={})=>{if(id==="luteplayer"&&!o.asked){turn=!turn;if(turn)id="perfumelady"}const e=spawn0(id,x,z,o);if(!e)return e;if(e.type==="scorpionlady")begin(e);else if(e.type==="scorpling")e.onRooster=()=>pop(e);return e};
})();
