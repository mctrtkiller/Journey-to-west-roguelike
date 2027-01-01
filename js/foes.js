/* The Eighty-First Trial: foes. Models, procedural animation, behaviour, elites, waves and the three bosses. */
"use strict";
(function(){
const T=THREE,C=NB.combat,TAU=Math.PI*2,PI=Math.PI,{clamp,damp,lerp,rand,irand,chance,pick}=NB;
const sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot;

/* ================= geometry kit ================= */
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=7,open)=>new T.CylinderGeometry(a,b,h,n,1,!!open),con=(r,h,n=6)=>new T.ConeGeometry(r,h,n),
 sph=(r,a=9,b=7)=>new T.SphereGeometry(r,a,b),ico=(r,d=1)=>new T.IcosahedronGeometry(r,d),tor=(r,q,a=6,b=14,arc)=>new T.TorusGeometry(r,q,a,b,arc),
 lat=(p,n=12)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n);
const Y=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3(),qq=new T.Quaternion(),ee=new T.Euler();
/* tapered limb from a to b */
const seg=(a,b,ra,rb,col,o={},n=6)=>{va.fromArray(a);vb.fromArray(b).sub(va);const l=vb.length()||.01;ee.setFromQuaternion(qq.setFromUnitVectors(Y,vb.normalize()));return[cyl(rb,ra,l*1.04,n),col,Object.assign({p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r:[ee.x,ee.y,ee.z],grad:.12},o)]};
const path=(pts,ra,rb,col,o={},n=6)=>{const l=[];for(let i=0;i<pts.length-1;i++){const k=i/(pts.length-1),q=(i+1)/(pts.length-1);l.push(seg(pts[i],pts[i+1],lerp(ra,rb,k),lerp(ra,rb,q),col,o,n))}return l};
/* n copies around a circle. f(angle,i) returns one part or a list */
const around=(n,f,a0=0)=>{const l=[];for(let i=0;i<n;i++){const q=f(a0+i/n*TAU,i);Array.isArray(q[0])?l.push(...q):l.push(q)}return l};
/* pitch a geometry before it is placed, so yaw can be applied after it */
const px=(g,a)=>{g.rotateX(a);return g},pz=(g,a)=>{g.rotateZ(a);return g};
const flame=(p,h,col,glow=2.6)=>[[con(h*.34,h,6),col,{p:[p[0],p[1]+h*.5,p[2]],glow,grad:0}],[sph(h*.32,7,5),col,{p:[p[0],p[1]+h*.12,p[2]],glow,grad:0}]];
const flip=g=>{const x=g.index;if(x){const a=x.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}}else for(const k of["position","normal"]){const a=g.attributes[k].array;for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){const t=a[i+j];a[i+j]=a[i+3+j];a[i+3+j]=t}}};
/* bake a list of parts so the whole group can be placed as one; mir mirrors it left to right */
const v3s=(s,d)=>s===undefined?new T.Vector3(d,d,d):typeof s==="number"?new T.Vector3(s,s,s):new T.Vector3(...s);
const grp=(l,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>l.map(([g,c,o={}])=>{const m=new T.Matrix4().compose(new T.Vector3(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),v3s(o.s,1));g.applyMatrix4(m);if(m.determinant()<0)flip(g);return[g,c,{p,r,s,glow:o.glow,grad:o.grad}]});
const mir=l=>grp(l,[0,0,0],[0,0,0],[-1,1,1]);
/* flat rounded blade growing up from the origin, and a fan of them in the x,y plane between two angles (0 is up, positive leans to +x) */
const pet=(l,w,t=.07)=>{const g=sph(.5,8,6);g.scale(w,l,t);g.translate(0,l/2,0);return g};
/* cloth ribbon: a flat strip swept along a smooth curve through pts; w0..w1 is its width, side the direction the width lies in */
const strip=(pts,w0,w1,side=[0,1,0],n=18,th=.018)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),S=new T.Vector3(...side).normalize(),P=[],I=[],t=new T.Vector3(),u=new T.Vector3(),q=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<=n;i++){const k=i/n,w=lerp(w0,w1,k)*(k>.9?1-(k-.9)*5:1)*.5;cv.getPointAt(k,c);cv.getTangentAt(k,t);u.copy(S).addScaledVector(t,-S.dot(t)).normalize();q.crossVectors(t,u).multiplyScalar(th);for(const[a,b]of[[1,1],[-1,1],[-1,-1],[1,-1]])P.push(c.x+u.x*w*a+q.x*b,c.y+u.y*w*a+q.y*b,c.z+u.z*w*a+q.z*b)}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;I.push(a,b,a+4,b,b+4,a+4)}I.push(0,2,1,0,3,2);const e=n*4;I.push(e,e+1,e+2,e,e+2,e+3);
  let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();return g};
/* half a shell: hinge at the origin, lip towards +z, flutes running from hinge to lip */
const fluted=(R,H,wide,rib=.07,n=40,m=9)=>{const P=[],I=[];for(let j=0;j<=m;j++){const k=j/m;for(let i=0;i<=n;i++){const a=(i/n-.5)*PI*1.72,f=1+rib*cos(i/n*PI*22)*k,l=R*2*Math.pow(cos(a*.5),.55)*k*f;P.push(sin(a*.92)*l*.62*wide,H*sin(Math.min(1,k*1.02)*PI*.94+.1)*(1-.12*abs(a))*(1+rib*.6*cos(i/n*PI*22)),cos(a*.8)*l-.1*k)}}
  const s=n+1;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*s+i;I.push(a,a+s,a+1,a+1,a+s,a+s+1)}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();return g};
const inside=g=>{flip(g);const n=g.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]*=-1;return g};
const leafBlade=(l,w)=>{const g=con(w,l,4);g.rotateY(PI/4);g.scale(1,1,.22);g.translate(0,l/2,0);return g};
const fan=(n,l,a0,a1,w,c1,c2,o={})=>Array.from({length:n},(_,i)=>{const k=n>1?i/(n-1):.5;return[pz(pet(l*(1-(o.taper||.25)*abs(k-.5)*2),w,o.t),-lerp(a0,a1,k)),i%2?c2:c1,{grad:o.grad??.35,glow:o.glow}]});
/* ================= palettes ================= */
const W={koi:"#ea6a2e",koiD:"#b9421f",white:"#f6ecd9",cream:"#ecd2ab",blue:"#2f7196",blueD:"#1c4258",mal:"#3f9d7d",malD:"#245f50",jade:"#a8dcc4",lac:"#b0362c",lacD:"#722220",pearl:"#fff4e6",gold:"#e0b050",goldD:"#96692a",pr:"#ee8768",prD:"#ba4f3c",prL:"#ffd9b8",sh:"#a07fae",shD:"#6b5082",shL:"#ecdccf",ink:"#14222c",tide:"#8fe8f0",amber:"#ffc45a",wood:"#7b5236",olive:"#a29a45",oliveD:"#4c4c26"};
const E={soot:"#3b3036",sootL:"#5b4a52",ash:"#8d8288",ember:"#ff7a2a",hot:"#ffc04a",cin:"#cc452c",cinD:"#83291f",ochre:"#cf9142",ochreD:"#8f5d2a",clay:"#c06a40",clayD:"#8a4630",clayL:"#e09a68",bron:"#6f8a6a",bronD:"#445a48",bronL:"#a5bd92",iron:"#3a3a42",ironL:"#6a6a76",crow:"#2b2d44",crowL:"#474c70",crowD:"#1a1b2b",straw:"#c79a4f",vio:"#5d4a78",vioD:"#3b2f52",cream:"#f3e2c4",fox:"#df7d36",foxD:"#a4501f",yin:"#b99cff",bone:"#e8d9b8",wood:"#6b4630"};
const F={gold:"#f2a52e",goldL:"#ffd36a",goldD:"#a8611c",mud:"#7d5b45",mudD:"#5a4032",bone:"#e0d3b6",lac:"#97271f",lacD:"#611914",mal:"#328f7b",malD:"#1f5f55",azu:"#3464a8",azuD:"#213f70",paper:"#f2e6cb",skin:"#f4dfca",skinD:"#d8b697",ink:"#1d1820",hemp:"#b9a27a",hempD:"#7d6a4c",cin:"#cf4630",hot:"#ffe9a8",brass:"#d9b04a",brassD:"#8f6a26",iron:"#3d4048",ironL:"#6d727c"};
/* ---- the kingdoms. types: rusher, ranged, heavy, caster. born: how they come up. A new kingdom is added with NB.foes.kingdom(id,{..}) ----
   norm: the old kingdoms were written with growing numbers; divided by these all foes stand on the scale of the first room, and the road (NB.difficulty) lets them grow in one straight line */
const KG=[{types:["carpguard","prawnspear","clam","matron"],boss:"answers",rim:"#7fdcee",school:"rime",born:"rise",norm:[1,1]},{types:["emberape","firecrow","furnace","vixen"],boss:"bull",rim:"#ff9540",school:"ember",born:"grow",norm:[1.88,1.6,1.55]},{types:["arhat","drummonk","cymgiant","apsara"],boss:"brows",rim:"#ffd56a",school:"radiant",born:"drop",norm:[3.0,1.82]}];
/* a kingdom whose foes are not there yet borrows those of the Black Rooster Kingdom */
const kg=r=>KG[r]||(r===6&&KG[3])||KG[0],dn=(r,king)=>{const n=kg(r).norm||[1,1];return king&&n[2]||n[1]};   /* health, blows, blows of the king: measured so that every kingdom costs about what its place on the road asks for */
/* where on the road: leg 0 to 6, and the same as 0 to 2 for tables of three values, in between without steps */
let leg=0;const by=(a,k=leg/6*2)=>{const i=Math.min(a.length-2,Math.floor(k));return a[i]+(a[i+1]-a[i])*(k-i)};
/* ================= models =================
   bones: name:{at,in,parts,rot}. pose(B,s,e) writes targets (rx ry rz px py pz s) which are smoothed every frame.
   s: t time, w walk phase, mv 0..1 moving, a anim, k 0..1 progress, q smoothing rate */
const MD={};
const swing=(k)=>k<.3?k/.3:1-(k-.3)*.5;
/* shared leg swing and body bob */
const walk=(B,s,amp=.7)=>{const w=sin(s.w)*amp*s.mv;if(B.legL){B.legL.rx=-w;B.legR.rx=w}B.rig.py+=abs(cos(s.w))*.07*s.mv;return w};
function sleeve(c,cd,skin,k=1){return[seg([0,.04,0],[0,-.5*k,.05],.12*k,.21*k,c),[tor(.19*k,.035*k,5,10),cd,{p:[0,-.5*k,.05],r:[PI/2,0,0]}],[sph(.13*k,7,6),skin,{p:[0,-.6*k,.06]}],
  seg([-.07*k,-.64*k,.08],[-.12*k,-.86*k,.16],.04*k,.012*k,skin),seg([.0,-.66*k,.1],[0,-.9*k,.2],.04*k,.012*k,skin),seg([.07*k,-.64*k,.08],[.12*k,-.86*k,.16],.04*k,.012*k,skin)]}
function boot(c,l,sole){return[seg([0,.04,0],[0,-l*.75,0],.15,.12,c),[box(.24,.15,.36),sole||"#2a2224",{p:[0,-l+.09,.05]}]]}
function mitt(c,h){return[seg([0,.04,0],[0,-.38,.04],.13,.12,c),[sph(.15,7,6),h,{p:[0,-.48,.06]}]]}

/* ---------- region 0: the river court ---------- */
/* a koi that has learned to stand: patched back, lotus leaf for a shield, long hooked glaive */
MD.carpguard={h:1.95,step:2.5,rim:"#9fe8ff",chip:"scale",bones:()=>({
  legL:{at:[-.2,.44,0],parts:[seg([0,.04,0],[0,-.28,.03],.12,.08,W.koiD),...grp(fan(3,.34,-.5,.5,.15,W.koi,W.koiD),[0,-.38,-.04],[PI/2-.1,0,0])]},
  legR:{at:[.2,.44,0],parts:[seg([0,.04,0],[0,-.28,.03],.12,.08,W.koiD),...grp(fan(3,.34,-.5,.5,.15,W.koi,W.koiD),[0,-.38,-.04],[PI/2-.1,0,0])]},
  body:{at:[0,.42,0],parts:[
    [lat([[.2,-.04],[.42,.08],[.52,.36],[.48,.7],[.36,.96],[.2,1.08]],12),W.white,{grad:.35}],
    [sph(.3,9,7),W.koi,{p:[.17,.7,-.27],s:[1.15,1.25,.75]}],[sph(.25,8,6),W.koi,{p:[-.28,.44,-.27],s:[.9,1.15,.75]}],[sph(.15,7,5),W.ink,{p:[-.16,.82,-.3],s:[1,.9,.6]}],
    [lat([[.54,.28],[.56,.34],[.53,.62],[.44,.74],[.42,.72]],12),W.blue,{grad:.4}],[tor(.55,.05,5,16),W.gold,{p:[0,.3,0],r:[PI/2,0,0]}],[cyl(.13,.13,.06,10),W.gold,{p:[0,.5,.54],r:[PI/2-.12,0,0]}],
    ...around(10,(a,i)=>[px(box(.28,.36,.06),-.3),i%2?W.lac:W.lacD,{p:[sin(a)*.5,.1,cos(a)*.5],r:[0,a,0],grad:.4}]),
    ...grp(fan(6,.66,.15,1.7,.24,W.koi,W.koiD),[0,.7,-.34],[0,PI/2,0])]},
  head:{in:"body",at:[0,1.12,.1],parts:[[sph(.37,10,8),W.white,{s:[.95,.86,1.14]}],[sph(.34,9,7),W.koi,{p:[0,.09,-.06],s:[.94,.78,1.04]}],[tor(.12,.055,6,10),"#f0a58c",{p:[0,-.07,.41],r:[.2,0,0]}],[sph(.1,7,5),W.ink,{p:[0,-.07,.39]}],
    ...[-1,1].flatMap(q=>[[sph(.12,8,6),W.amber,{p:[q*.28,.1,.2],glow:1.1}],[sph(.07,6,5),W.ink,{p:[q*.35,.11,.26]}],...path([[q*.12,-.16,.4],[q*.3,-.26,.55],[q*.42,-.46,.5]],.03,.01,W.koiD)]),
    ...grp(fan(3,.42,1.1,2.1,.2,W.koi,W.koiD),[.26,-.04,-.04],[0,.3,0]),...mir(grp(fan(3,.42,1.1,2.1,.2,W.koi,W.koiD),[.26,-.04,-.04],[0,.3,0])),
    [cyl(.17,.24,.12,9),W.blueD,{p:[0,.34,-.06]}],[tor(.2,.035,5,12),W.gold,{p:[0,.35,-.06],r:[PI/2,0,0]}],...path([[0,.4,-.06],[.02,.62,-.14],[.0,.66,-.36]],.05,.09,W.lac)]},
  tail:{in:"body",at:[0,.12,-.4],parts:[...path([[0,.06,.1],[0,.0,-.14],[0,-.12,-.34]],.26,.14,W.white),...grp(fan(5,.72,-.85,.85,.27,W.koi,W.white,{taper:-.25}),[0,-.12,-.28],[-1.75,0,0])]},
  armL:{in:"body",at:[-.46,.76,.06],parts:[seg([0,.04,0],[-.06,-.4,.14],.12,.09,W.white),[sph(.11,7,5),W.koi,{p:[-.06,-.42,.16]}]]},
  leaf:{in:"armL",at:[-.08,-.42,.26],parts:[[cyl(.52,.5,.05,13),W.mal,{r:[PI/2,0,0],grad:.15}],[cyl(.12,.12,.08,8),W.jade,{p:[0,0,.03],r:[PI/2,0,0]}],...around(9,a=>seg([sin(a)*.1,cos(a)*.1,.045],[sin(a)*.47,cos(a)*.47,.045],.022,.012,W.jade)),[tor(.51,.03,5,16),W.malD,{}]]},
  armR:{in:"body",at:[.46,.76,.06],parts:[seg([0,.04,0],[.04,-.42,.1],.12,.09,W.white),[sph(.11,7,5),W.koi,{p:[.04,-.46,.12]}]]},
  glaive:{in:"armR",at:[.04,-.46,.12],parts:[seg([0,-.8,0],[0,1.05,0],.04,.04,W.wood),[cyl(.07,.06,.14,7),W.gold,{p:[0,1.06,0]}],[pet(.78,.3,.09),"#dfeef0",{p:[0,1.08,0]}],[pz(con(.08,.36,5),-2.1),"#dfeef0",{p:[.18,1.16,0]}],...around(5,a=>seg([0,1.0,0],[sin(a)*.12,.76,cos(a)*.12],.03,.015,W.lac))]}}),
 sock:{weapon:["glaive",[0,1.4,0]],head:["head",[0,.1,.3]]},
 pose(B,s){const w=walk(B,s,.8);B.body.rx=.1+.16*s.mv;B.body.rz=sin(s.w)*.11*s.mv+sin(s.t*1.7)*.025;B.head.rx=-.08+sin(s.t*2.1)*.05;B.head.ry=sin(s.t*1.1)*.12;B.tail.ry=sin(s.t*3+s.w)*.32;B.tail.rx=sin(s.t*2)*.08;
   B.armL.rx=-.75-w*.4;B.armL.rz=-.15;B.leaf.rx=.35;B.armR.rx=-.85+w*.35;B.armR.rz=.3;B.glaive.rx=.9;B.glaive.rz=-.3;
   if(s.a==="wind"){B.body.rx=-.2;B.body.ry=-.75;B.armR.rx=-2.5;B.armR.rz=.6;B.glaive.rx=1.7;B.glaive.rz=0;B.armL.rx=-1.4;B.head.ry=.6;B.tail.ry=.6}
   if(s.a==="strike"){s.q=30;B.body.rx=.45;B.body.ry=.85*swing(s.k);B.armR.rx=-1.2;B.armR.rz=-.5;B.glaive.rx=2.45;B.glaive.rz=0;B.armL.rx=-.2;B.rig.pz=.28*swing(s.k);B.tail.ry=-.8}
   if(s.a==="wind2"){B.body.rx=.38;B.rig.py-=.12;B.rig.pz=-.35;B.armL.rx=-1.5;B.armR.rx=.45;B.glaive.rx=1.2;B.glaive.rz=0;B.head.rx=-.45;B.tail.ry=sin(s.t*24)*.4}
   if(s.a==="strike2"){s.q=30;B.body.rx=.6;B.armR.rx=-1.35;B.armR.rz=0;B.glaive.rx=2.85;B.glaive.rz=0;B.armL.rx=.4;B.head.rx=-.6;B.legL.rx=-.9;B.legR.rx=.9}
   /* behind the lotus leaf */
   if(s.a==="guard"){B.rig.py-=.1;B.body.rx=.22;B.body.ry=.5;B.armL.rx=-1.75;B.armL.rz=.35;B.leaf.rx=.12;B.leaf.rz=sin(s.t*2)*.05;B.leaf.s=1.25;B.armR.rx=.5;B.glaive.rx=1.1;B.head.rx=.05;B.head.ry=-.4;B.legL.rx=-.35;B.legR.rx=.35}}};

/* all whiskers and elbows: throws spears, then flicks itself backwards out of trouble */
MD.prawnspear={h:2.1,step:3.2,rim:"#ffd9c0",chip:"shell",bones:()=>({
  legL:{at:[-.13,.72,.02],parts:[...path([[0,.04,0],[-.12,-.3,.12],[-.05,-.68,.0]],.07,.035,W.prD),[sph(.07,6,5),W.pr,{p:[-.12,-.3,.12]}],seg([-.05,-.68,0],[-.07,-.7,.18],.04,.02,W.prD)]},
  legR:{at:[.13,.72,.02],parts:[...path([[0,.04,0],[.12,-.3,.12],[.05,-.68,.0]],.07,.035,W.prD),[sph(.07,6,5),W.pr,{p:[.12,-.3,.12]}],seg([.05,-.68,0],[.07,-.7,.18],.04,.02,W.prD)]},
  body:{at:[0,.95,0],parts:[[sph(.36,10,8),W.pr,{p:[0,.16,0],s:[.82,1.18,.92],grad:.4}],[sph(.3,9,7),W.prL,{p:[0,.1,.12],s:[.8,1.1,.8]}],[tor(.3,.04,5,12),W.prD,{p:[0,.3,0],r:[PI/2+.2,0,0]}],[tor(.31,.04,5,12),W.prD,{p:[0,.04,0],r:[PI/2+.1,0,0]}],
    [px(box(.4,.42,.06),.1),W.mal,{p:[0,-.18,.24]}],[tor(.29,.055,5,12),W.mal,{p:[0,-.02,0],r:[PI/2,0,0]}],[sph(.07,6,5),W.gold,{p:[0,-.01,.3]}],
    ...[-1,1].flatMap(q=>[0,1,2].map(i=>seg([q*.1,.02-.08*i,.24],[q*(.2+.03*i),-.16-.1*i,.42],.025,.01,W.prL))),
    ...[-.16,0,.16].map((x,i)=>seg([x*.6,-.2,-.3],[x*2.4,1.15-abs(x),-.44],.028,.028,W.wood)),...[-.16,0,.16].map(x=>[con(.06,.26,5),"#dfeef0",{p:[x*2.5,1.26-abs(x),-.45],r:[0,0,-x*1.2]}])]},
  tail:{in:"body",at:[0,-.12,-.1],parts:[...[0,1,2,3].flatMap(i=>[[sph(.29-.035*i,9,6),i%2?W.prL:W.pr,{p:[0,-.1-.1*i+.045*i*i,-.14-.2*i],s:[1,.86,.7]}]]),...grp(fan(5,.46,-1,1,.2,W.pr,W.prD,{taper:.1}),[0,-.02,-.78],[-1.35,0,0])]},
  head:{in:"body",at:[0,.6,.1],parts:[[sph(.25,9,7),W.pr,{s:[.86,.9,1.25]}],[con(.075,.66,5),W.prD,{p:[0,.14,.5],r:[1.25,0,0]}],...[0,1,2].map(i=>[con(.035,.12,4),W.prD,{p:[0,.24+.03*i,.3+.13*i]}]),
    ...[-1,1].flatMap(q=>[seg([q*.14,.08,.16],[q*.24,.2,.24],.04,.035,W.prL),[sph(.085,8,6),W.ink,{p:[q*.26,.23,.26]}],[sph(.03,5,4),W.tide,{p:[q*.28,.26,.33],glow:2.6}],seg([q*.08,-.14,.24],[q*.14,-.42,.36],.035,.01,W.prL)]),
    [lat([[.24,0],[.27,.02],[.2,.16],[.06,.24],[0,.24]],10),W.blueD,{p:[0,.14,-.08],r:[-.2,0,0]}],[tor(.25,.03,5,12),W.gold,{p:[0,.16,-.08],r:[PI/2-.2,0,0]}],[sph(.06,6,5),W.lac,{p:[0,.4,-.13]}]]},
  antL:{in:"head",at:[-.1,.08,.3],parts:path([[0,0,0],[-.2,.42,.18],[-.44,.62,-.3],[-.62,.5,-.95],[-.72,.2,-1.45]],.03,.012,W.prD)},
  antR:{in:"head",at:[.1,.08,.3],parts:path([[0,0,0],[.2,.42,.18],[.44,.62,-.3],[.62,.5,-.95],[.72,.2,-1.45]],.03,.012,W.prD)},
  armL:{in:"body",at:[-.3,.4,.06],parts:[...path([[0,0,0],[-.16,-.26,.04],[-.06,-.52,.2]],.07,.045,W.pr),[sph(.09,6,5),W.prD,{p:[-.06,-.54,.22]}]]},
  armR:{in:"body",at:[.3,.4,.06],parts:[...path([[0,0,0],[.16,-.26,.04],[.06,-.52,.2]],.07,.045,W.pr),[sph(.09,6,5),W.prD,{p:[.06,-.54,.22]}]]},
  spear:{in:"armR",at:[.06,-.54,.22],parts:[seg([0,-1.0,0],[0,1.3,0],.035,.035,W.wood),[con(.09,.4,5),"#eaf4f4",{p:[0,1.5,0]}],[sph(.07,6,5),W.gold,{p:[0,1.3,0]}],...around(5,a=>seg([0,1.24,0],[sin(a)*.13,.98,cos(a)*.13],.03,.012,W.lac))]}}),
 sock:{weapon:["spear",[0,1.2,0]],head:["head",[0,.1,.3]]},
 pose(B,s){const w=walk(B,s,.8);B.body.rx=.12+.1*s.mv;B.body.py=sin(s.t*2.2)*.02;B.head.rx=sin(s.t*1.7)*.06;B.head.ry=sin(s.t*.9)*.18;B.tail.rx=.12+sin(s.t*2)*.08;B.tail.ry=sin(s.t*2.6)*.12;B.antL.rz=sin(s.t*1.9)*.12;B.antR.rz=-sin(s.t*1.9+.6)*.12;B.antL.rx=B.antR.rx=-.1*s.mv+sin(s.t*1.3)*.06;
   B.armL.rx=-.5-w*.4;B.armL.rz=-.2;B.armR.rx=-.7+w*.3;B.armR.rz=.25;B.spear.rx=.75;B.spear.rz=-.28;
   if(s.a==="wind"){B.body.ry=-.8;B.body.rx=-.2;B.armR.rx=-2.5;B.armR.rz=.4;B.spear.rx=4.05;B.spear.rz=0;B.armL.rx=-1.7;B.armL.rz=0;B.head.ry=.7;B.tail.rx=.35}
   if(s.a==="strike"){s.q=32;B.body.ry=.7;B.body.rx=.5;B.armR.rx=-1.2;B.armR.rz=-.3;B.spear.s=s.k<.75?.02:1;B.spear.rx=2.6;B.armL.rx=.5;B.tail.rx=-.35}
   if(s.a==="wind2"){B.rig.py-=.22;B.body.rx=.55;B.tail.rx=-1.0;B.tail.pz=.1;B.armL.rx=-1.2;B.armR.rx=-1.2;B.legL.rx=-.6;B.legR.rx=-.6;B.antL.rx=B.antR.rx=-.5}
   if(s.a==="strike2"){s.q=30;B.rig.py+=sin(Math.min(1,s.k)*PI)*.55;B.body.rx=-.55;B.tail.rx=.95;B.legL.rx=.9;B.legR.rx=.9;B.armL.rx=-2;B.armR.rx=-1.6}}};

/* a scallop the size of a cart in straw sandals; the pearl is the only soft thing about it */
MD.clam={h:1.95,step:3.2,rim:"#e6d2ff",chip:"shell",die:"flat",bones:()=>({
  legsA:{at:[-.42,.36,.1],parts:clamLeg()},legsB:{at:[.42,.36,.1],parts:clamLeg()},
  base:{at:[0,.5,0],parts:[[sph(1,14,8),W.shD,{p:[0,.02,0],s:[1.2,.36,1.02],grad:.45}],[tor(1.0,.08,6,22),W.shL,{p:[0,.1,0],r:[PI/2,0,0],s:[1.17,1,1]}],[cyl(1.0,.9,.12,18),"#e59a96",{p:[0,.1,0],s:[1.1,1,.95]}],
    ...around(16,(a,i)=>[sph(.13,6,5),i%2?"#f2b5a8":"#d9807f",{p:[sin(a)*1.02,.17,cos(a)*.88],s:[1,.6,1]}]),
    ...[-1,1].flatMap(q=>[seg([q*.34,.16,.78],[q*.4,.36,.98],.06,.05,"#e59a96"),[sph(.12,8,6),W.pearl,{p:[q*.41,.42,1.02]}],[sph(.065,6,5),W.ink,{p:[q*.42,.43,1.11]}],[box(.24,.05,.08),W.shD,{p:[q*.41,.53,1.02],r:[0,0,q*.35]}]])]},
  pearl:{in:"base",at:[0,.32,.12],parts:[[sph(.29,12,9),W.pearl,{glow:.9,grad:.1}],[tor(.4,.035,5,16),W.gold,{p:[0,-.18,0],r:[PI/2,0,0]}]]},
  lid:{in:"base",at:[0,.16,-.92],parts:[[fluted(1,.66,1.14),W.sh,{grad:.5}],[inside(fluted(.965,.6,1.12)),"#ffd9d2",{p:[0,-.01,.02],grad:.1}],[sph(.2,8,6),W.shD,{p:[0,.1,-.02],s:[1.9,.8,.7]}],[sph(.13,7,5),W.shL,{p:[0,.24,.04],s:[1.6,.8,.8]}],
    ...[[-.5,.5,.52],[.46,.58,.66],[.2,.62,.44]].map((p,i)=>[cyl(.04,.1,.12,7),i%2?W.cream:"#c8b8a4",{p,r:[(p[2]-.9)*.6,0,-p[0]*.8]}]),...path([[-.3,.64,.5],[-.42,.98,.46],[-.3,1.2,.4]],.07,.035,W.koi),...path([[-.4,.9,.46],[-.62,1.08,.5]],.05,.03,W.koi),...path([[-.42,.98,.46],[-.5,1.28,.34]],.045,.03,W.koi)]}}),
 sock:{weapon:["pearl",[0,0,.2]],head:["base",[0,.4,.9]]},
 pose(B,s,e){const w=sin(s.w),m=s.mv;B.base.rz=w*.09*m;B.base.py=abs(cos(s.w))*.08*m+sin(s.t*1.8)*.02;B.legsA.rx=-w*.7*m;B.legsB.rx=w*.7*m;B.lid.rx=-.24-.06*sin(s.t*1.6)-.04*abs(w)*m;B.pearl.s=1+.03*sin(s.t*2.4);
   if(s.a==="wind"){const j=sin(s.t*40)*.03*s.k;B.lid.rx=-1.15*Math.min(1,s.k*1.8)+j;B.base.rx=-.12;B.base.py=.1;B.pearl.s=1.15+.2*s.k;B.pearl.py=.14}
   if(s.a==="strike"){s.q=40;B.lid.rx=.04;B.base.py=-.16;B.base.rx=.08;B.pearl.s=.8}
   if(s.a==="wind2"){B.lid.rx=.02;B.base.py=-.1;B.base.rx=-.3;B.rig.px=sin(s.t*40)*.03}
   if(s.a==="strike2"){s.q=28;B.lid.rx=.02;B.base.ry=s.k*TAU*2;B.base.ryRaw=1;B.base.py=-.12;B.base.rx=.12;B.legsA.py=B.legsB.py=.2}
   if(s.a==="shut"){s.q=20;B.lid.rx=.05+(s.k>.7?sin(s.t*44)*.05-.12:0);B.base.py=-.3;B.legsA.py=B.legsB.py=.12}}};
function clamLeg(){return[seg([0,.06,0],[0,-.24,.03],.15,.11,"#e59a96"),[box(.26,.08,.42),E.straw,{p:[0,-.31,.08]}],[tor(.12,.025,4,8),E.straw,{p:[0,-.24,.1],r:[.5,0,0]}]]}

/* the matron who thought of the ice: spotted robe, spined crest, a fan she only lowers to give advice */
MD.matron={h:2.5,step:2,rim:"#ffe6a8",chip:"scale",bones:()=>({
  body:{at:[0,0,0],parts:[[lat([[.66,0],[.72,.04],[.58,.3],[.4,.8],[.29,1.25],[.34,1.5],[.16,1.68]],13),W.olive,{grad:.5}],[tor(.68,.05,5,18),W.gold,{p:[0,.07,0],r:[PI/2,0,0]}],
    ...[[.4,.42,.38],[-.46,.5,.26],[.5,.36,-.2],[-.36,.3,-.5],[.1,.5,-.55],[-.2,.95,.3],[.32,.98,-.12],[-.3,1.05,-.2],[.05,.24,.64],[-.6,.2,-.1]].map(([x,y,z],i)=>[sph(.13+.02*(i%3),7,5),W.oliveD,{p:[x,y,z],s:[1,1.2,1]}]),
    [lat([[.5,1.02],[.56,1.0],[.46,1.3],[.3,1.62],[.12,1.7]],13),W.lac,{grad:.35}],[tor(.53,.04,5,16),W.gold,{p:[0,1.03,0],r:[PI/2,0,0]}],[px(box(.2,.95,.05),-.14),W.gold,{p:[0,.56,.55]}],[px(box(.12,.9,.05),-.14),W.lacD,{p:[0,.56,.57]}],
    ...around(9,a=>[sph(.06,6,5),W.pearl,{p:[sin(a)*.36,1.52,cos(a)*.32],glow:.3}])]},
  head:{in:"body",at:[0,1.86,.08],parts:[[sph(.33,10,8),W.olive,{s:[.86,.95,1.1]}],[sph(.26,9,7),W.cream,{p:[0,-.14,.12],s:[.95,.7,1.1]}],[sph(.08,6,5),W.oliveD,{p:[.16,.18,.16]}],[sph(.08,6,5),W.oliveD,{p:[-.2,.16,.0]}],[tor(.13,.045,5,10,PI),"#d06a5a",{p:[0,-.16,.37],r:[-.2,0,PI]}],
    ...[-1,1].flatMap(q=>[[sph(.1,8,6),W.gold,{p:[q*.23,.08,.24],glow:1.5}],[sph(.05,6,5),W.ink,{p:[q*.27,.08,.31]}],[box(.2,.04,.06),W.ink,{p:[q*.22,.22,.26],r:[0,0,q*-.3]}],seg([q*.28,-.1,.0],[q*.3,-.36,.02],.02,.02,W.gold),[sph(.06,6,5),W.pearl,{p:[q*.3,-.42,.02],glow:.5}]]),
    ...grp(fan(9,.78,-1.35,1.35,.1,W.oliveD,W.lac,{taper:.35}),[0,.12,-.14],[-.25,0,0]),...grp(fan(8,.56,-1.2,1.2,.22,"#c9b65a",W.olive,{taper:.3}),[0,.12,-.17],[-.25,0,0]),...Array.from({length:9},(_,i)=>{const a=lerp(-1.35,1.35,i/8),l=.8*(1-.35*abs(i/8-.5)*2);return[sph(.05,6,5),W.pearl,{p:[sin(a)*l,.12+cos(a)*l*.97,-.14-cos(a)*l*.25],glow:.6}]})]},
  armL:{in:"body",at:[-.33,1.46,.05],parts:robeArm(W.olive,W.lac,W.cream)},armR:{in:"body",at:[.33,1.46,.05],parts:robeArm(W.olive,W.lac,W.cream)},
  mfan:{in:"armR",at:[0,-.72,.12],parts:[seg([0,-.3,0],[0,.2,0],.028,.028,W.wood),[cyl(.4,.4,.04,18),W.pearl,{p:[0,.58,0],r:[PI/2,0,0],grad:.1}],[tor(.4,.035,5,20),W.lac,{p:[0,.58,0]}],[sph(.14,8,6),W.koi,{p:[-.04,.6,.03],s:[1.3,.7,.2]}],...grp(fan(3,.18,-.6,.6,.1,W.koi,W.koiD),[.1,.6,.03],[0,0,-PI/2]),seg([0,-.3,0],[.05,-.6,.02],.03,.015,W.lac)]},
  orb:{at:[0,2.95,.4],hide:true,parts:[[ico(.27,1),W.tide,{glow:1.4,grad:0}],...around(5,a=>[con(.05,.26,4),"#dff8ff",{p:[sin(a)*.42,sin(a*2)*.12,cos(a)*.42],glow:1.6}])]}}),
 sock:{weapon:["mfan",[0,.6,0]],head:["head",[0,.1,.2]]},
 pose(B,s){const w=walk(B,s,.35);B.body.rx=.04+.09*s.mv;B.body.rz=sin(s.t*1.2)*.03+w*.12;B.head.rx=.05+sin(s.t*1.4)*.05;B.head.ry=sin(s.t*.8)*.2;B.armR.rx=-1.35;B.armR.rz=-.15;B.mfan.rx=1.2;B.mfan.rz=sin(s.t*3)*.14;B.armL.rx=-.65+sin(s.t*1.6)*.08;B.armL.rz=.25;B.orb.s=.01;
   if(s.a==="cast"){B.head.rx=-.3;B.head.ry=0;B.armL.rx=-2.6+sin(s.t*6)*.12;B.armL.rz=-.35;B.armR.rx=-2.5;B.mfan.rx=2.3;B.mfan.rz=sin(s.t*9)*.35;B.orb.s=.4+.7*Math.min(1,s.el/1.6)+sin(s.t*14)*.05;B.orb.ry=s.t*3;B.rig.py+=.14}
   if(s.a==="wind"){B.armR.rx=-2.2;B.armR.rz=.5;B.mfan.rx=1.5;B.armL.rx=-1.5;B.body.rx=-.16;B.body.ry=-.4;B.head.rx=-.15;B.orb.s=.5;B.orb.ry=s.t*5}
   if(s.a==="strike"){s.q=26;B.armR.rx=-1.2;B.armR.rz=-.4;B.mfan.rx=2.3;B.armL.rx=-.4;B.body.rx=.3;B.body.ry=.35}}};
function robeArm(c,cd,skin,k=1){return[seg([0,.04,0],[0,-.52*k,.06],.12*k,.29*k,c,{},8),[tor(.27*k,.04*k,5,12),cd,{p:[0,-.53*k,.06],r:[PI/2,0,0]}],[sph(.11*k,7,6),skin,{p:[0,-.64*k,.1]}]]}
/* ---------- region 1: the Flaming Mountains ---------- */
/* road bandit: ash-grey ape with embers under the fur, two cleavers and somebody else's luggage */
MD.emberape={h:1.5,step:2.7,rim:"#a8f0ff",chip:"fur",bones:()=>({
  legL:{at:[-.2,.46,-.05],parts:apeLeg()},legR:{at:[.2,.46,-.05],parts:apeLeg()},
  body:{at:[0,.5,-.02],parts:[[sph(.34,9,7),E.soot,{p:[0,.06,-.06],s:[.95,.85,1]}],[sph(.4,9,7),E.soot,{p:[0,.4,.1],s:[1.12,.9,.9],grad:.4}],[sph(.27,8,6),E.ash,{p:[0,.34,.27],s:[.95,1.05,.6]}],
    [cyl(.35,.37,.26,9),E.vio,{p:[0,-.02,-.05]}],[tor(.35,.05,5,12),E.straw,{p:[0,.1,-.04],r:[PI/2-.1,0,0]}],
    ...around(9,(a,i)=>[px(con(.09,.32,4),PI-.9),i%3?E.sootL:E.ember,{p:[sin(a)*.36,.56,cos(a)*.26+.06],r:[0,a,0],glow:i%3?0:1.5}]),
    ...grp([[lat([[.0,-.3],[.2,-.27],[.3,-.12],[.3,.06],[.22,.2],[.07,.27]],10),"#4f8f86",{grad:.35}],[tor(.285,.03,5,14),E.cream,{p:[0,.06,0],r:[PI/2,0,0]}],[tor(.3,.03,5,14),E.cream,{p:[0,-.1,0],r:[PI/2,0,0]}],[leafBlade(.26,.12),"#4f8f86",{p:[.02,.22,0],r:[0,0,-.9]}],[leafBlade(.26,.12),"#3b6f68",{p:[-.02,.22,0],r:[0,0,.9]}]],[-.16,.34,-.42],[-.5,0,.5],[1,1,.95]),seg([.18,.62,-.3],[.34,.86,-.5],.03,.03,E.wood),[cyl(.13,.1,.05,8),E.bronL,{p:[.36,.9,-.52],r:[-.6,0,-.4]}],
    ...path([[.32,.68,.16],[0,.5,.42],[-.34,.24,.2]],.045,.045,"#8a4f2c")]},
  head:{in:"body",at:[0,.72,.3],parts:[[sph(.27,9,7),E.soot,{s:[1,.95,.95]}],[sph(.2,8,6),"#f0b48c",{p:[0,-.03,.13],s:[1,.95,.7]}],[sph(.13,7,6),"#f8cfae",{p:[0,-.12,.22],s:[1.15,.75,.8]}],[box(.17,.03,.04),E.crowD,{p:[0,-.14,.32]}],...[-.06,.06].map(x=>[con(.022,.07,4),E.cream,{p:[x,-.12,.33],r:[PI,0,0]}]),
    ...[-1,1].flatMap(q=>[[sph(.055,6,5),E.hot,{p:[q*.09,.03,.24],glow:2.8}],[box(.13,.035,.05),E.soot,{p:[q*.1,.1,.24],r:[0,0,q*.35]}],[sph(.1,7,5),"#f0b48c",{p:[q*.28,.02,0],s:[.45,1,.8]}]]),
    [tor(.255,.06,6,14),E.cin,{p:[0,.13,0],r:[PI/2-.15,0,0]}],[sph(.24,8,5),E.cin,{p:[0,.14,-.03],s:[1,.55,1]}],seg([.2,.12,-.18],[.42,-.08,-.34],.06,.03,E.cin),seg([.18,.14,-.18],[.3,-.2,-.38],.06,.03,E.cinD)]},
  tail:{in:"body",at:[0,-.02,-.36],parts:[...path([[0,0,0],[.05,.0,-.3],[-.05,.22,-.52],[.04,.5,-.5],[.0,.68,-.34]],.075,.06,E.sootL),...flame([0,.64,-.32],.42,E.ember,2.4)]},
  armL:{in:"body",at:[-.4,.5,.12],parts:apeArm()},armR:{in:"body",at:[.4,.5,.12],parts:apeArm()},
  cutL:{in:"armL",at:[0,-.7,.12],parts:cleaver()},cutR:{in:"armR",at:[0,-.7,.12],parts:cleaver()}}),
 sock:{weapon:["cutR",[0,.5,0]],head:["head",[0,0,.2]]},
 pose(B,s){const w=walk(B,s,1);B.body.rx=.28+.22*s.mv;B.body.rz=sin(s.w)*.12*s.mv;B.body.py=sin(s.t*3)*.02;B.head.rx=-.28-.2*s.mv+sin(s.t*2.6)*.06;B.head.rz=sin(s.t*1.4)*.12;B.tail.ry=sin(s.t*3.4)*.4;B.tail.rx=sin(s.t*2)*.12;
   B.armL.rx=-.55-w*.7;B.armR.rx=-.55+w*.7;B.armL.rz=-.32;B.armR.rz=.32;B.cutL.rx=1.1;B.cutR.rx=1.1;
   if(s.a==="wind"){B.rig.py-=.16;B.body.rx=.7;B.body.pz=-.22;B.armL.rx=.9;B.armR.rx=.9;B.armL.rz=-.7;B.armR.rz=.7;B.cutL.rx=B.cutR.rx=1.6;B.head.rx=-.8;B.legL.rx=-.7;B.legR.rx=-.7;B.rig.px=sin(s.t*44)*.02}
   if(s.a==="strike"){s.q=30;B.rig.py+=sin(Math.min(1,s.k*1.4)*PI)*1.05;B.body.rx=.2+s.k*.6;B.armL.rx=-2.7+s.k*1.5;B.armR.rx=-2.7+s.k*1.5;B.cutL.rx=B.cutR.rx=1.9;B.legL.rx=.8;B.legR.rx=.5;B.tail.rx=-.5}
   if(s.a==="wind2"){B.body.ry=-.9;B.armR.rx=-1.5;B.armR.rz=1.2;B.armL.rx=-1.2;B.cutR.rx=1.6;B.head.ry=.8}
   if(s.a==="strike2"){s.q=32;B.body.ry=1.1*swing(s.k);B.armR.rx=-1.5;B.armR.rz=-.5;B.armL.rx=-1.3;B.armL.rz=-1;B.cutL.rx=B.cutR.rx=1.7;B.rig.pz=.25*swing(s.k)}}};
function apeLeg(){return[seg([0,.04,0],[0,-.22,.12],.14,.1,E.soot),seg([0,-.2,.12],[0,-.4,.02],.09,.06,E.soot),[box(.17,.08,.32),"#c7b2a0",{p:[0,-.42,.1]}]]}
function apeArm(){return[seg([0,.05,0],[0,-.36,-.02],.13,.1,E.soot),seg([0,-.32,-.02],[0,-.64,.1],.11,.09,E.sootL),[tor(.095,.03,5,9),E.cin,{p:[0,-.54,.06],r:[PI/2,0,0]}],[sph(.11,7,6),"#f0b48c",{p:[0,-.7,.12]}],[con(.05,.2,4),E.ember,{p:[0,-.3,-.12],r:[-2.2,0,0],glow:1.4}]]}
function cleaver(){return[seg([0,-.14,0],[0,.14,0],.035,.035,E.wood),[box(.05,.44,.24),"#cfc9c4",{p:[0,.36,.06],grad:.2}],[box(.055,.44,.05),E.hot,{p:[0,.36,.19],glow:1}],[cyl(.03,.03,.07,6),E.crowD,{p:[0,.5,.02],r:[0,0,PI/2]}]]}

/* one of the crows that used to pull the sun, now paid per arrow */
MD.firecrow={h:2.05,step:2.8,rim:"#a8f0ff",chip:"feather",bones:()=>({
  legL:{at:[-.14,.66,0],parts:crowLeg()},legR:{at:[.14,.66,0],parts:crowLeg()},
  body:{at:[0,.64,0],parts:[[lat([[.12,-.08],[.3,.04],[.36,.28],[.3,.62],[.16,.82]],11),E.crow,{grad:.4}],[sph(.24,9,7),E.crowL,{p:[0,.4,.17],s:[1,1.25,.7]}],[cyl(.15,.15,.04,14),E.hot,{p:[0,.46,.34],r:[PI/2-.15,0,0],glow:1.5}],[tor(.18,.025,5,14),E.cin,{p:[0,.46,.35],r:[-.15,0,0]}],
    [tor(.31,.05,5,12),E.cin,{p:[0,.1,0],r:[PI/2,0,0]}],...around(11,(a,i)=>[px(leafBlade(.46,.13),PI-.5),i%2?E.crow:E.crowL,{p:[sin(a)*.24,.14,cos(a)*.24],r:[0,a,0]}]),
    ...around(10,(a,i)=>[px(leafBlade(.34,.12),PI-1),i%3?E.crowD:E.cin,{p:[sin(a)*.17,.82,cos(a)*.15],r:[0,a,0]}]),[cyl(.12,.1,.6,8),E.ochreD,{p:[.2,.5,-.32],r:[.1,0,-.35]}],...[-.05,0,.05].flatMap(x=>[seg([.3+x,.76,-.35],[.38+x,1.0,-.36],.012,.012,E.wood),[con(.04,.14,4),E.ember,{p:[.4+x,1.05,-.36],glow:1.8}]])]},
  head:{in:"body",at:[0,1.0,.06],parts:[[sph(.24,9,7),E.crow,{s:[.92,1,1.05]}],[con(.1,.5,5),E.ochre,{p:[0,-.02,.42],r:[PI/2+.18,0,0],s:[1,1,1.15]}],[con(.06,.3,5),E.ochreD,{p:[0,-.1,.33],r:[PI/2+.1,0,0]}],...[-1,1].map(q=>[sph(.06,6,5),E.hot,{p:[q*.15,.06,.17],glow:3}]),
    ...grp(fan(4,.42,.5,1.6,.12,E.crow,E.cin),[0,.1,-.06],[0,PI/2,0]),[tor(.235,.04,5,12),E.cinD,{p:[0,.1,0],r:[PI/2-.12,0,0]}]]},
  wingL:{in:"body",at:[-.24,.72,-.12],parts:wing(-1)},wingR:{in:"body",at:[.24,.72,-.12],parts:wing(1)},
  tail:{in:"body",at:[0,.08,-.24],parts:grp(fan(5,.74,-.5,.5,.18,E.crow,E.crowD,{taper:-.2}),[0,0,0],[-2.1,0,0]).concat(grp(fan(3,.2,-.32,.32,.09,E.ember,E.hot,{glow:1.2}),[0,-.36,-.6],[-2.1,0,0]))},
  armL:{in:"body",at:[-.28,.66,.08],parts:[seg([0,.03,0],[0,-.5,.06],.08,.055,E.crowD),...[-.05,0,.05].map(x=>seg([x,-.48,.06],[x*1.6,-.62,.14],.028,.012,E.ochre))]},
  armR:{in:"body",at:[.28,.66,.08],parts:[seg([0,.03,0],[0,-.5,.06],.08,.055,E.crowD),...[-.05,0,.05].map(x=>seg([x,-.48,.06],[x*1.6,-.62,.14],.028,.012,E.ochre))]},
  bow:{in:"armL",at:[0,-.56,.1],parts:[...path([[0,-.95,-.34],[0,-.6,.02],[0,-.18,.1],[0,.18,.1],[0,.6,.02],[0,.95,-.34]],.045,.045,E.cinD),...flame([0,.94,-.34],.2,E.ember,2.2),...flame([0,-.98,-.34],.16,E.ember,2.2),seg([0,-.93,-.34],[0,.93,-.34],.008,.008,E.cream)]}}),
 sock:{weapon:["bow",[0,0,.3]],head:["head",[0,0,.2]]},
 pose(B,s){const w=walk(B,s,.9);B.body.rx=.1+.12*s.mv;B.body.rz=sin(s.w)*.07*s.mv;B.head.ry=sin(s.t*1.5)>.7?.5:sin(s.t*.7)*.15;B.head.rx=.04+sin(s.t*2)*.05;B.head.pz=sin(s.w*2)*.05*s.mv;B.wingL.ry=.12+sin(s.t*2)*.06+.2*s.mv;B.wingR.ry=-.12-sin(s.t*2)*.06-.2*s.mv;B.wingL.rz=-.1;B.wingR.rz=.1;B.tail.rx=sin(s.t*1.8)*.08;
   B.armL.rx=-.75;B.armL.rz=-.2;B.bow.rx=.7;B.bow.rz=.35;B.armR.rx=-.4+w*.4;B.armR.rz=.15;
   if(s.a==="wind"){B.body.ry=.75;B.head.ry=-.7;B.armL.rx=-1.55;B.armL.rz=-.75;B.bow.rx=1.5;B.bow.rz=0;B.armR.rx=-1.5;B.armR.rz=.55+.5*s.k;B.wingL.rz=-.45;B.wingR.rz=.45}
   if(s.a==="strike"){s.q=32;B.body.ry=.6;B.head.ry=-.5;B.armL.rx=-1.4;B.armL.rz=-.6;B.bow.rx=1.4;B.bow.rz=.3;B.armR.rx=-1.3;B.armR.rz=1.5}
   if(s.a==="wind2"){B.rig.py+=.1;B.wingL.rz=-1.1;B.wingR.rz=1.1;B.wingL.ry=.5;B.wingR.ry=-.5;B.body.rx=.3;B.armL.rx=-1.4;B.bow.rx=1.4;B.bow.rz=1.4}
   if(s.a==="strike2"){s.q=26;B.rig.py+=sin(Math.min(1,s.k)*PI)*.95;B.wingL.rz=-1.5+sin(s.t*30)*.7;B.wingR.rz=1.5-sin(s.t*30)*.7;B.body.rx=-.35;B.legL.rx=.8;B.legR.rx=.6;B.armL.rx=-1.6;B.bow.rx=1.5;B.bow.rz=1.4}}};
function crowLeg(){return[seg([0,.06,0],[0,-.18,.05],.11,.06,E.crow),seg([0,-.16,.05],[0,-.36,-.06],.035,.03,E.ochre),seg([0,-.34,-.06],[0,-.6,.0],.03,.03,E.ochre),...[-.12,0,.12].map(x=>seg([0,-.6,0],[x,-.63,.22],.028,.01,E.ochre)),seg([0,-.6,0],[0,-.63,-.14],.028,.01,E.ochre)]}
function wing(q){const l=[seg([0,0,0],[q*.2,.02,-.06],.09,.06,E.crow)];for(let i=0;i<6;i++){const a=.15+i*.2,L=1.12-i*.11;l.push([pz(pet(L,.23,.05),PI-q*a),i%2?E.crow:E.crowL,{p:[q*(.06+.03*i),.04,-.05-.015*i],r:[.22,0,0],grad:.2}]);const x=q*(.06+.03*i)+q*sin(a)*L*.93;l.push([pz(pet(.2,.12,.055),PI-q*a),i%2?E.ember:E.cin,{p:[x-q*sin(a)*.1,.04-cos(a)*(L*.85),-.05-.015*i-cos(a)*.19],r:[.22,0,0],glow:i%2?1:.2}])}return l}

/* a furnace that fell out of heaven with the brick that lit these hills, and kept on working */
MD.furnace={h:2.75,step:1.7,die:"crumble",rim:"#a8f0ff",chip:"clay",bones:()=>({
  legL:{at:[-.62,.78,.36],parts:ftLeg(-1,1)},legR:{at:[.62,.78,.36],parts:ftLeg(1,1)},legB:{at:[0,.78,-.68],parts:ftLeg(0,-1)},
  body:{at:[0,.72,0],parts:[[lat([[.0,-.14],[.55,-.1],[.95,.12],[1.12,.5],[1.06,.9],[.82,1.18],[.74,1.24],[.8,1.32],[.74,1.36],[.6,1.34]],16),E.clay,{grad:.5}],
    [tor(1.1,.075,6,22),E.bron,{p:[0,.46,0],r:[PI/2,0,0]}],[tor(.9,.06,6,20),E.bron,{p:[0,1.1,0],r:[PI/2,0,0]}],[tor(.78,.08,6,18),E.bronL,{p:[0,1.32,0],r:[PI/2,0,0]}],
    ...around(8,(a,i)=>abs(NB.wrap(a))<.5?[box(.01,.01,.01),E.clay]:[0,1,2].flatMap(j=>((i*5+3)>>j)&1?[[box(.38,.055,.05),E.bronL,{p:[sin(a)*(1.11-.035*j),.62+.13*j,cos(a)*(1.11-.035*j)],r:[0,a,0]}]]:[-.11,.11].map(o=>[box(.15,.055,.05),E.bronL,{p:[sin(a)*(1.11-.035*j)+cos(a)*o,.62+.13*j,cos(a)*(1.11-.035*j)-sin(a)*o],r:[0,a,0]}]))),
    [box(.92,.44,.12),E.iron,{p:[0,.42,1.02],r:[.08,0,0]}],[box(.78,.3,.1),E.ember,{p:[0,.42,1.05],r:[.08,0,0],glow:2.4,grad:0}],...[-.3,-.15,0,.15,.3].map(x=>[box(.05,.36,.06),E.iron,{p:[x,.42,1.11]}]),[box(1.04,.1,.2),E.bron,{p:[0,.67,1.04]}],[box(1.04,.1,.24),E.bron,{p:[0,.16,.98]}],
    ...[-1,1].flatMap(q=>[[px(cyl(.13,.13,.1,10),PI/2),E.hot,{p:[q*.32,.92,.93],glow:2.8,grad:0}],[box(.4,.1,.16),E.bron,{p:[q*.33,1.07,.92],r:[.2,0,q*.32]}]]),
    ...path([[.8,.8,.74],[.66,.98,.72],[.74,1.12,.52]],.03,.02,E.hot,{glow:2}),...path([[-.95,.3,.55],[-.98,.1,.42],[-.8,.0,.52]],.03,.02,E.hot,{glow:2}),...[[-.35,-.02,.72],[.42,-.02,.68],[0,-.06,.6]].map(p=>[con(.07,.3,5),"#d8662e",{p,r:[PI,0,0],glow:.6}])]},
  lid:{in:"body",at:[0,1.36,0],parts:[[lat([[.72,0],[.74,.06],[.6,.2],[.32,.36],[.2,.4],[.2,.46],[0,.48]],14),E.bronD,{grad:.3}],[tor(.72,.05,6,18),E.bronL,{p:[0,.04,0],r:[PI/2,0,0]}],...around(6,a=>[box(.12,.06,.2),E.ember,{p:[sin(a)*.5,.26,cos(a)*.5],r:[.6,a,0],glow:2.4}]),[sph(.17,8,7),E.bronL,{p:[0,.58,0]}],[con(.08,.22,6),E.bronL,{p:[0,.78,0]}]]},
  fire:{in:"body",at:[0,1.3,0],hide:true,parts:[...flame([0,0,0],1.1,E.ember,2.2),...flame([.28,0,.1],.7,E.hot,2.4),...flame([-.26,0,-.08],.8,E.hot,2.2)]},
  armL:{in:"body",at:[-1.06,.8,.05],parts:ftArm(-1)},armR:{in:"body",at:[1.06,.8,.05],parts:ftArm(1)}}),
 sock:{weapon:["armR",[0,-1,.2]],head:["lid",[0,.4,0]],mouth:["body",[0,.42,1.1]]},
 pose(B,s){const w=walk(B,s,.45);B.legB.rx=-w*.6;B.body.rz=sin(s.w)*.1*s.mv;B.body.rx=.03;B.body.py=sin(s.t*1.6)*.02;B.armL.rx=w*.6-.2;B.armR.rx=-w*.6-.2;B.armL.rz=-.1;B.armR.rz=.1;B.lid.py=Math.max(0,sin(s.t*5.5))*.035;B.lid.rz=sin(s.t*7.3)*.02;B.fire.s=.01;
   if(s.a==="wind"){B.body.rx=-.28;B.body.s=1+.08*s.k;B.armL.rx=.5;B.armR.rx=.5;B.armL.rz=-.6;B.armR.rz=.6;B.body.px=sin(s.t*40)*.025*s.k;B.lid.py=.1+abs(sin(s.t*26))*.1*s.k;B.lid.rz=sin(s.t*31)*.07}
   if(s.a==="strike"){s.q=24;B.body.rx=.36;B.armL.rx=.9;B.armR.rx=.9;B.armL.rz=-.5;B.armR.rz=.5;B.body.s=.96;B.lid.py=.02}
   if(s.a==="wind2"){B.body.rx=-.25;B.armL.rx=-2.7;B.armR.rx=-2.7;B.armL.rz=.25;B.armR.rz=-.25;B.body.py=.12;B.lid.py=.06}
   if(s.a==="strike2"){s.q=34;B.body.rx=.5;B.armL.rx=-.8;B.armR.rx=-.8;B.body.py=-.18;B.lid.py=.35*(1-s.k)}
   if(s.a==="wind3"){B.body.py=-.2;B.body.s=1+.06*s.k;B.armL.rx=-1.9;B.armR.rx=-1.9;B.armL.rz=.5;B.armR.rz=-.5;B.lid.py=.05+abs(sin(s.t*30))*.12*s.k;B.fire.s=.3+.3*s.k}
   if(s.a==="strike3"){s.q=30;B.body.py=.1;B.lid.py=1.1*sin(Math.min(1,s.k)*PI);B.lid.rx=-.5*sin(s.k*PI);B.fire.s=1.25+sin(s.t*30)*.1;B.armL.rx=-2.4;B.armR.rx=-2.4}}};
function ftLeg(q,f){return[[sph(.28,8,6),E.bron,{}],seg([0,0,0],[q*.1,-.42,f*.12],.24,.15,E.clayD),[sph(.2,8,6),E.bronD,{p:[q*.12,-.62,f*.16],s:[1.1,.8,1.3]}],...[-.1,0,.1].map(x=>[con(.05,.16,4),E.bronL,{p:[q*.12+x,-.68,f*.16+.24*(f>0?1:-1)],r:[f>0?PI/2:-PI/2,0,0]}])]}
function ftArm(q){return[[tor(.26,.075,6,14),E.bron,{r:[0,PI/2,0]}],seg([q*.02,-.1,0],[q*.16,-.52,.08],.15,.2,E.clayD),[cyl(.31,.26,.36,9),E.clay,{p:[q*.18,-.74,.1]}],[tor(.31,.055,5,12),E.bron,{p:[q*.18,-.58,.1],r:[PI/2,0,0]}],[sph(.31,9,7),E.iron,{p:[q*.18,-.98,.12],s:[1,.8,1.05]}],...[-.13,0,.13].map(x=>[box(.09,.12,.12),E.ironL,{p:[q*.18+x,-1.0,.4]}])]}

/* fox in borrowed silk; the tails are the honest part */
MD.vixen={h:2.25,step:2.3,rim:"#e2c9ff",chip:"petal",bones:()=>({
  body:{at:[0,0,0],parts:[[lat([[.5,0],[.55,.03],[.42,.3],[.27,.85],[.2,1.15],[.27,1.4],[.12,1.55]],12),E.vio,{grad:.5}],[lat([[.57,-.0],[.6,.03],[.52,.16],[.5,.14]],12),E.cream,{grad:.2}],[tor(.23,.07,6,12),E.cin,{p:[0,1.12,0],r:[PI/2,0,0]}],[px(box(.16,.86,.05),-.24),E.cream,{p:[0,.62,.36]}],[px(box(.08,.8,.05),-.24),E.cin,{p:[0,.62,.385]}],
    ...path([[-.2,1.42,.1],[0,1.24,.25],[.17,1.08,.18]],.05,.05,E.cream),...path([[.2,1.42,.1],[0,1.26,.24]],.05,.05,E.cream),[sph(.15,8,6),E.cream,{p:[0,1.45,.1],s:[1.1,.9,.8]}]]},
  head:{in:"body",at:[0,1.72,.06],parts:[[sph(.24,10,8),E.fox,{s:[1,.94,.96]}],[sph(.17,8,6),E.cream,{p:[0,-.07,.1],s:[1.15,.75,.9]}],[con(.105,.34,6),E.cream,{p:[0,-.06,.29],r:[PI/2+.14,0,0]}],[sph(.04,6,5),E.crowD,{p:[0,-.07,.46]}],
    ...[-1,1].flatMap(q=>[[con(.115,.36,4),E.fox,{p:[q*.16,.3,-.02],r:[-.05,PI/4,q*-.24],s:[1,1,.6]}],[con(.065,.24,4),E.vioD,{p:[q*.16,.29,.035],r:[-.05,PI/4,q*-.24],s:[1,1,.5]}],[sph(.045,6,5),E.yin,{p:[q*.115,.03,.2],s:[1.4,.8,.8],glow:2.6}],seg([q*.08,.06,.23],[q*.2,.1,.17],.014,.01,E.cinD)]),[sph(.03,5,4),E.cin,{p:[0,.13,.22],glow:1}],
    [sph(.17,8,6),E.crowD,{p:[0,.22,-.16]}],[sph(.12,8,6),E.crowD,{p:[0,.4,-.16]}],...[-1,1].map(q=>seg([q*.02,.36,-.14],[q*.36,.5,-.2],.016,.022,E.hot)),...[-1,1].map(q=>[sph(.045,6,5),E.cin,{p:[q*.38,.51,-.2],glow:.8}])]},
  t0:{in:"body",at:[0,.62,-.24],parts:foxTail(0)},t1:{in:"body",at:[-.08,.6,-.22],parts:foxTail(-1)},t2:{in:"body",at:[.08,.6,-.22],parts:foxTail(1)},
  armL:{in:"body",at:[-.24,1.36,.04],parts:robeArm(E.vio,E.cream,E.fox,.95)},armR:{in:"body",at:[.24,1.36,.04],parts:robeArm(E.vio,E.cream,E.fox,.95)},
  orbs:{at:[0,1.5,0],parts:around(3,(a,i)=>[...grp([...flame([0,-.12,0],.32,E.yin,1.8),[sph(.07,6,5),"#f1e8ff",{glow:2.6}]],[sin(a)*.92,.1*(i%2),cos(a)*.92])])}}),
 sock:{weapon:["armR",[0,-.62,.2]],head:["head",[0,0,.2]]},
 pose(B,s){const w=walk(B,s,.3);B.body.rx=.04+.12*s.mv;B.body.rz=sin(s.t*1.4)*.04+w*.1;B.head.rz=sin(s.t*1.1)*.13;B.head.rx=.04;B.head.ry=sin(s.t*.8)*.2;
   for(let i=0;i<3;i++){const q=i?i===1?-1:1:0,b=B["t"+i];b.rz=-q*(.55+sin(s.t*1.6+i)*.1);b.rx=sin(s.t*1.9+i*1.3)*.14-.1*s.mv;b.ry=q*.2}
   B.armL.rx=-.9+sin(s.t*1.7)*.1;B.armR.rx=-.9-sin(s.t*1.7)*.1;B.armL.rz=.3;B.armR.rz=-.3;B.orbs.ry=s.t*1.3;B.orbs.py=sin(s.t*1.8)*.08;
   if(s.a==="cast"){B.rig.py+=.22;B.armL.rx=-2.3+sin(s.t*8)*.12;B.armR.rx=-2.3-sin(s.t*8)*.12;B.armL.rz=-.75;B.armR.rz=.75;B.head.rx=-.35;B.head.ry=0;for(let i=0;i<3;i++){const q=i?i===1?-1:1:0;B["t"+i].rz=-q*(.95+sin(s.t*7+i)*.1);B["t"+i].rx=.25+sin(s.t*8+i*2)*.12}B.orbs.ry=s.t*7;B.orbs.py=.45;B.orbs.s=1.25}
   if(s.a==="wind"){B.armR.rx=-2.6;B.armR.rz=.3;B.armL.rx=-1.3;B.body.rx=-.18;B.body.ry=-.4;B.orbs.s=.7;B.orbs.ry=s.t*5;B.t0.rx=.4}
   if(s.a==="strike"){s.q=26;B.armR.rx=-1.2;B.armL.rx=-1.2;B.body.rx=.28;B.body.ry=.3;B.orbs.s=1.25;B.t0.rx=-.3}}};
function foxTail(q){const l=[],P=[[0,0,0],[0,.02,-.3],[0,.2,-.62],[0,.56,-.84],[0,.96,-.84],[0,1.26,-.66]],R=[.1,.17,.23,.25,.2,.1];for(let i=0;i<6;i++)l.push([sph(R[i],8,6),i>3?E.cream:i%2?E.fox:"#cf6d2c",{p:P[i],s:[1,1.15,1.1],grad:.25}]);l.push([con(.1,.3,6),E.cream,{p:[0,1.42,-.52],r:[.6,0,0]}]);for(let i=0;i<4;i++)l.push(seg(P[i],P[i+1],R[i]*.95,R[i+1]*.95,E.fox));return l}

/* the add: a small cold flame wearing a paper fox face */
MD.foxfire={h:1,step:4.4,die:"fade",rim:"#d9c4ff",chip:"petal",bones:()=>({
  body:{at:[0,.46,0],parts:[[sph(.24,9,7),E.yin,{glow:1.1,s:[1,1.05,1],grad:0}],[con(.2,.5,7),E.yin,{p:[0,.3,-.06],r:[-.25,0,0],glow:1.2,grad:0}],[con(.13,.34,6),"#8d6be0",{p:[-.17,.14,-.1],r:[-.2,0,.45],glow:.9,grad:0}],[con(.13,.34,6),"#8d6be0",{p:[.17,.14,-.1],r:[-.2,0,-.45],glow:.9,grad:0}],[con(.14,.4,6),"#8d6be0",{p:[0,-.3,-.06],r:[PI+.3,0,0],glow:.7,grad:0}]]},
  mask:{in:"body",at:[0,.04,.2],parts:[[sph(.2,9,7),E.cream,{s:[1.05,.95,.5]}],[con(.08,.24,5),E.cream,{p:[0,-.06,.14],r:[PI/2+.2,0,0]}],...[-1,1].flatMap(q=>[[con(.075,.22,4),E.cream,{p:[q*.13,.2,0],r:[0,PI/4,q*-.25],s:[1,1,.5]}],[box(.09,.03,.03),E.cinD,{p:[q*.08,.03,.1],r:[0,0,q*.4]}],[box(.07,.02,.03),E.cin,{p:[q*.12,-.05,.09],r:[0,0,q*-.3]}]]),[sph(.03,5,4),E.crowD,{p:[0,-.08,.27]}]]}}),
 pose(B,s){B.rig.py+=.1+sin(s.t*4)*.07;B.body.rx=.25*s.mv;B.body.s=1+sin(s.t*13)*.05;B.body.rz=sin(s.t*5)*.12;B.mask.rz=sin(s.t*3)*.16;B.mask.rx=-.2*s.mv;
   if(s.a==="wind"){B.rig.s=1+.45*s.k+sin(s.t*30)*.05*s.k;B.body.rz=sin(s.t*36)*.12;B.mask.rx=-.3}}};
/* ---------- region 2: the False Thunderclap Temple ---------- */
/* flaking gold: a few raw patches of mud and bone showing through */
const flakes=(l,c=F.mud)=>l.map(([x,y,z,s],i)=>[sph(s,6,4),i%3===2?F.bone:c,{p:[x,y,z],s:[1,1.25,.9],grad:.15}]);
/* saint-shaped puppet: turned wood, gold leaf, strings that somebody cut and it never noticed */
MD.arhat={h:2.1,step:2.3,rim:"#ffe9a8",chip:"gold",bones:()=>({
  legL:{at:[-.18,.8,0],parts:pupLeg()},legR:{at:[.18,.8,0],parts:pupLeg()},
  body:{at:[0,.8,0],parts:[[lat([[.18,-.06],[.31,.02],[.3,.2],[.36,.48],[.33,.68],[.13,.8]],11),F.gold,{grad:.45}],...flakes([[.2,.5,.24,.1],[-.24,.25,.17,.09],[.3,.2,-.1,.09]]),
    [lat([[.36,-.36],[.4,-.34],[.34,.04],[.31,.06]],10),F.lac,{grad:.5}],[tor(.32,.05,5,12),F.goldD,{p:[0,.05,0],r:[PI/2,0,0]}],...path([[.26,.76,.02],[.1,.52,.33],[-.2,.16,.27],[-.32,.04,.06]],.1,.13,F.lac),...path([[.26,.76,-.02],[.1,.5,-.31],[-.2,.16,-.25]],.1,.13,F.lac),
    ...around(11,a=>[sph(.055,6,5),F.lacD,{p:[sin(a)*.24,.72-cos(a)*.14,.06+cos(a)*.27]}])]},
  head:{in:"body",at:[0,1.02,.02],parts:[[sph(.27,10,9),F.gold,{s:[.93,1.12,.98]}],...flakes([[.17,.16,.14,.08],[-.2,-.02,-.12,.09]]),...[-1,1].flatMap(q=>[[sph(.08,6,5),F.gold,{p:[q*.26,-.1,0],s:[.45,1.9,.8]}],[box(.15,.035,.05),F.ink,{p:[q*.1,.1,.245],r:[0,0,q*.16]}],[box(.12,.028,.05),F.hot,{p:[q*.1,.035,.25],glow:2.2}]]),[con(.045,.15,5),F.goldD,{p:[0,-.02,.28],r:[.2,0,0]}],[sph(.035,6,5),F.cin,{p:[0,.19,.25],glow:.8}]]},
  jaw:{in:"head",at:[0,-.16,.1],parts:[[box(.22,.12,.19),F.goldD,{p:[0,-.05,.08]}],[box(.16,.05,.04),F.bone,{p:[0,.0,.17]}],[box(.17,.015,.05),F.ink,{p:[0,.0,.175]}]]},
  armL:{in:"body",at:[-.42,.6,0],parts:pupArm()},armR:{in:"body",at:[.42,.6,0],parts:pupArm()},
  strs:{in:"body",at:[0,.7,-.06],parts:[[-.4,-.1],[-.14,.1],[.14,.1],[.4,-.1]].flatMap(([x,z],i)=>path([[x,.0,z],[x*1.12,.62+.1*(i%2),z-.05],[x*1.35+.08,.86+.16*(i%2),z-.24]],.013,.008,F.bone,{},4))}}),
 sock:{weapon:["armR",[0,-.76,.12]],head:["head",[0,0,.2]]},
 pose(B,s){const w=walk(B,s,.85),j=Math.round(sin(s.t*2.2)*2)/2;B.body.rx=.06+.1*s.mv;B.body.ry=w*.2;B.body.rz=j*.05;B.head.rz=j*.14;B.head.ry=Math.round(sin(s.t*1.1)*2)*.14;B.jaw.rx=.05+Math.max(0,sin(s.t*6))*.12;B.strs.rx=-.2*s.mv+sin(s.t*2)*.08;B.strs.rz=sin(s.t*1.6)*.1;s.q=16;
   B.armL.rx=-.95+w*.4;B.armL.rz=.12;B.armR.rx=-.55-w*.4;B.armR.rz=.2;
   if(s.a==="wind"){B.body.ry=-.95;B.body.rx=-.08;B.armR.rx=-1.3;B.armR.rz=1.25;B.armL.rx=-1.7;B.armL.rz=.2;B.head.ry=.8;B.jaw.rx=.45}
   if(s.a==="strike"){s.q=34;B.body.ry=.8;B.body.rx=.3;B.armR.rx=-1.65;B.armR.rz=-.35;B.armL.rx=.4;B.rig.pz=.3*swing(s.k);B.jaw.rx=.0}
   if(s.a==="wind2"){B.body.ry=.95;B.armL.rx=-1.3;B.armL.rz=-1.25;B.armR.rx=-1.2;B.head.ry=-.8;B.jaw.rx=.45}
   if(s.a==="strike2"){s.q=34;B.body.ry=-.8;B.body.rx=.35;B.armL.rx=-1.65;B.armL.rz=.35;B.armR.rx=.4;B.rig.pz=.3*swing(s.k)}
   if(s.a==="wind3"){B.rig.py-=.18;B.body.rx=.35;B.armL.rx=.7;B.armR.rx=.7;B.legL.rx=-.7;B.legR.rx=.6;B.head.rx=-.35;B.jaw.rx=.5}
   if(s.a==="strike3"){s.q=34;B.body.rx=.75;B.armL.rx=-2.1;B.armR.rx=-2.1;B.armL.rz=.18;B.armR.rz=-.18;B.legL.rx=.9;B.legR.rx=.7;B.head.rx=-.7}
   /* palms crossed in front of the chest */
   if(s.a==="guard"){B.rig.py-=.1;B.body.rx=.14;B.armL.rx=-1.75;B.armR.rx=-1.75;B.armL.rz=.55;B.armR.rz=-.55;B.head.rx=.18;B.legL.rx=-.4;B.legR.rx=.4;B.jaw.rx=0}}};
function pupLeg(){return[[sph(.12,7,5),F.mudD,{}],seg([0,-.02,0],[0,-.34,.02],.12,.1,F.gold),[sph(.1,7,5),F.mudD,{p:[0,-.37,.02]}],seg([0,-.4,.02],[0,-.68,0],.1,.075,F.gold),[box(.19,.1,.36),F.goldD,{p:[0,-.74,.07]}]]}
function pupArm(){return[[sph(.13,7,5),F.mudD,{}],seg([0,-.02,0],[0,-.32,.02],.105,.09,F.gold),[sph(.095,7,5),F.mudD,{p:[0,-.35,.02]}],seg([0,-.38,.02],[0,-.62,.08],.09,.075,F.gold),[tor(.1,.03,5,9),F.lac,{p:[0,-.56,.07],r:[PI/2-.2,0,0]}],[box(.21,.27,.1),F.goldL,{p:[0,-.78,.12]}],...[-.075,-.025,.025,.075].map(x=>seg([x,-.88,.12],[x*1.2,-1.04,.13],.028,.02,F.goldL)),seg([.1,-.72,.13],[.17,-.84,.16],.03,.02,F.goldL)]}

/* one enormous barrel, one monk, and a beat that travels along the floor */
MD.drummonk={h:2,step:2.5,rim:"#ffe0a0",chip:"gold",bones:()=>({
  legL:{at:[-.24,.46,-.06],parts:boot(F.azuD,.46,F.goldD)},legR:{at:[.24,.46,-.06],parts:boot(F.azuD,.46,F.goldD)},
  body:{at:[0,.42,-.08],parts:[[sph(.54,11,8),F.azu,{p:[0,.36,0],s:[1,.95,.9],grad:.45}],[sph(.36,9,7),F.skin,{p:[0,.72,.02],s:[1.1,.7,.8]}],...path([[-.38,.84,.05],[-.05,.7,.36],[.36,.4,.36]],.07,.09,F.cin),...path([[-.38,.84,-.05],[0,.66,-.42],[.4,.36,-.3]],.07,.09,F.cin),[tor(.5,.06,5,14),F.gold,{p:[0,.14,0],r:[PI/2,0,0]}],
    seg([0,.4,-.42],[0,2.0,-.5],.035,.03,F.goldD),[sph(.08,6,5),F.gold,{p:[0,2.04,-.5]}],seg([-.34,1.86,-.5],[.34,1.86,-.5],.025,.025,F.goldD)]},
  flag:{in:"body",at:[0,1.86,-.5],parts:[[box(.62,.72,.03),F.lac,{p:[0,-.37,0],grad:.35}],[box(.2,.34,.03),F.lac,{p:[-.2,-.86,0],r:[0,0,.1]}],[box(.16,.22,.03),F.lac,{p:[.18,-.8,0],r:[0,0,-.12]}],[tor(.17,.035,5,14),F.gold,{p:[0,-.36,.02]}],[cyl(.06,.06,.05,8),F.gold,{p:[0,-.36,.02],r:[PI/2,0,0]}]]},
  drum:{in:"body",at:[0,.38,.72],parts:[...grp([[lat([[.42,-.4],[.5,-.36],[.62,0],[.5,.36],[.42,.4]],16),F.lac,{grad:.2}],[cyl(.44,.44,.04,18),F.paper,{p:[0,.4,0],grad:0}],[cyl(.44,.44,.04,18),F.paper,{p:[0,-.4,0]}],[tor(.47,.045,5,18),F.gold,{p:[0,.38,0],r:[PI/2,0,0]}],[tor(.47,.045,5,18),F.gold,{p:[0,-.38,0],r:[PI/2,0,0]}],...around(12,a=>[sph(.04,5,4),F.goldL,{p:[sin(a)*.52,.32,cos(a)*.52]}]),...around(8,a=>seg([sin(a)*.5,.34,cos(a)*.5],[sin(a+.39)*.63,0,cos(a+.39)*.63],.014,.014,F.bone)),
      ...[0,1,2].map(i=>[sph(.1,7,5),F.cin,{p:[sin(i*TAU/3)*.16,.425,cos(i*TAU/3)*.16],s:[1,.12,1.5],r:[0,i*TAU/3,0]}])],[0,0,0],[.62,0,0])]},
  head:{in:"body",at:[0,1.06,.04],parts:[[sph(.27,10,8),F.skin,{s:[1.06,.95,1]}],[sph(.17,8,6),F.skin,{p:[0,-.14,.1],s:[1.3,.75,.9]}],...flakes([[.18,.14,.1,.07]]),...[-1,1].flatMap(q=>[[box(.12,.03,.04),F.ink,{p:[q*.1,.03,.26],r:[0,0,q*-.22]}],[sph(.05,6,5),"#e79a78",{p:[q*.16,-.05,.22]}],[sph(.07,6,5),F.skin,{p:[q*.28,-.06,0],s:[.5,1.7,.8]}]]),[sph(.09,7,5),F.ink,{p:[0,-.13,.27],s:[1.2,.8,.5]}],[tor(.26,.035,5,14),F.gold,{p:[0,.11,0],r:[PI/2-.1,0,0]}],...[-.09,0,.09].flatMap(x=>[.17,.23].map(y=>[sph(.018,4,3),F.lacD,{p:[x,y,.19-(y-.17)*1.2]}]))]},
  armL:{in:"body",at:[-.46,.8,.08],parts:malletArm()},armR:{in:"body",at:[.46,.8,.08],parts:malletArm()}}),
 sock:{weapon:["drum",[0,.3,.3]],head:["head",[0,0,.2]]},
 pose(B,s){const w=walk(B,s,.8);B.body.rz=sin(s.w)*.12*s.mv;B.body.rx=-.08;B.head.rx=.12+abs(sin(s.t*2.6))*.08;B.head.rz=sin(s.t*2.6)*.09;B.flag.rx=.1+.35*s.mv+sin(s.t*2.2)*.09;B.flag.rz=sin(s.t*1.5)*.05;const b=sin(s.t*5.2);B.armL.rx=-1.25-Math.max(0,b)*.3;B.armR.rx=-1.25-Math.max(0,-b)*.3;B.armL.rz=.2;B.armR.rz=-.2;
   if(s.a==="wind"){B.body.rx=-.28;B.armL.rx=-2.8;B.armR.rx=-2.8;B.armL.rz=-.25;B.armR.rz=.25;B.head.rx=-.35;B.drum.s=1.05}
   if(s.a==="strike"){s.q=36;B.body.rx=.12;B.armL.rx=-.95;B.armR.rx=-.95;B.armL.rz=.25;B.armR.rz=-.25;B.drum.s=.9;B.head.rx=.4}
   if(s.a==="wind2"){s.q=30;const r=sin(s.t*34);B.armL.rx=-1.35-r*.45;B.armR.rx=-1.35+r*.45;B.armL.rz=.25;B.armR.rz=-.25;B.drum.s=1+abs(r)*.05;B.head.rx=.35;B.rig.px=r*.012}
   if(s.a==="strike2"){s.q=26;B.rig.py+=sin(Math.min(1,s.k)*PI)*.8;B.body.rx=-.35;B.armL.rx=-2.4;B.armR.rx=-2.4;B.legL.rx=-.8;B.legR.rx=-.8}}};
function malletArm(){return[seg([0,.03,0],[0,-.36,.04],.14,.17,F.azu),[sph(.11,7,6),F.skin,{p:[0,-.46,.06]}],seg([0,-.5,-.04],[0,-.46,.52],.03,.03,F.goldD),[sph(.14,8,7),F.cin,{p:[0,-.45,.58],s:[1,1,1.15]}],[tor(.1,.025,4,8),F.gold,{p:[0,-.46,.46]}]]}

/* temple guardian with a cymbal strapped to each forearm; applause is an attack */
MD.cymgiant={h:3.05,step:1.6,rim:"#ffe9a8",chip:"gold",bones:()=>({
  legL:{at:[-.38,.9,0],parts:gLeg()},legR:{at:[.38,.9,0],parts:gLeg()},
  body:{at:[0,.92,0],parts:[[sph(.62,11,8),F.gold,{p:[0,.18,.04],s:[1.02,.9,.95],grad:.45}],[sph(.8,12,8),F.gold,{p:[0,.84,.0],s:[1.1,.78,.84],grad:.35}],...flakes([[.42,.72,.5,.15],[-.6,.95,.3,.14],[.1,.28,.6,.12],[-.3,.7,-.6,.16],[.55,1.1,-.35,.13]]),
    [lat([[.7,-.5],[.76,-.46],[.66,-.02],[.6,.02]],12),F.mal,{grad:.45}],[lat([[.77,-.5],[.79,-.44],[.75,-.36],[.73,-.42]],12),F.gold],[tor(.62,.1,6,14),F.lac,{p:[0,.02,0],r:[PI/2,0,0]}],[sph(.18,8,6),F.goldL,{p:[0,.02,.62],s:[1,1,.6]}],[box(.34,.66,.08),F.lac,{p:[0,-.3,.68],r:[-.1,0,0]}],
    ...[-1,1].flatMap(q=>[[sph(.36,9,7),F.mal,{p:[q*.86,1.2,0],s:[1,.75,1]}],[tor(.33,.05,5,12),F.gold,{p:[q*.9,1.1,0],r:[PI/2,q*.4,0]}],[con(.1,.26,5),F.goldL,{p:[q*.92,1.5,0],r:[0,0,q*-.3]}]]),...path([[-.56,1.2,.42],[0,.92,.72],[.56,1.2,.42]],.05,.05,F.lac),...around(5,(a,i)=>[sph(.1,7,5),i%2?F.lacD:F.mal,{p:[-.44+.22*i,1.02-.1*(2-abs(i-2)),.66]}])]},
  head:{in:"body",at:[0,1.5,.16],parts:[[sph(.36,10,8),F.gold,{s:[1,1,1]}],[box(.5,.18,.3),F.goldD,{p:[0,-.2,.14]}],...[-.15,-.05,.05,.15].map((x,i)=>[con(.04,i%3?.1:.18,4),F.bone,{p:[x,i%3?-.14:-.1,.3]}]),...flakes([[-.24,.16,.2,.1]]),...[-1,1].flatMap(q=>[[sph(.1,8,6),F.paper,{p:[q*.15,.05,.3]}],[sph(.05,6,5),F.lac,{p:[q*.15,.04,.39],glow:1.4}],[box(.24,.09,.12),F.ink,{p:[q*.16,.18,.31],r:[0,0,q*.38]}],[sph(.1,6,5),F.gold,{p:[q*.36,-.08,0],s:[.5,1.8,.8]}]]),
    [cyl(.38,.36,.12,12),F.lac,{p:[0,.24,-.02]}],[tor(.38,.04,5,14),F.goldL,{p:[0,.3,-.02],r:[PI/2,0,0]}],[sph(.17,8,6),F.ink,{p:[0,.42,-.05]}],...grp(fan(3,.34,-.6,.6,.14,F.cin,F.lac),[0,.46,-.08],[-.3,0,0])]},
  scarf:{in:"body",at:[0,1.24,-.42],parts:[[strip([[-.6,.05,.3],[-1.02,.42,-.1],[-.78,.98,-.5],[0,1.24,-.62],[.78,.98,-.5],[1.02,.42,-.1],[.6,.05,.3]],.3,.3,[0,.25,1],26),F.azu,{grad:.3}],...[-1,1].map(q=>[strip([[q*.98,.5,-.2],[q*1.34,.34,-.44],[q*1.22,-.12,-.5],[q*1.48,-.5,-.62],[q*1.3,-.9,-.7]],.26,.12,[0,.3,1],18),q<0?F.azu:F.lac,{grad:.35}])]},
  armL:{in:"body",at:[-.9,1.08,.04],parts:gArm(-1)},armR:{in:"body",at:[.9,1.08,.04],parts:gArm(1)},
  cymL:{in:"armL",at:[-.02,-1.02,.24],parts:cymbal(.74,1)},cymR:{in:"armR",at:[.02,-1.02,.24],parts:cymbal(.74,-1)}}),
 sock:{weapon:["cymR",[0,0,0]],head:["head",[0,.1,.2]]},
 pose(B,s){const w=walk(B,s,.55);B.body.rx=.1;B.body.rz=sin(s.w)*.09*s.mv;B.body.py=sin(s.t*1.7)*.025;B.head.rx=.05+sin(s.t*1.5)*.05;B.scarf.rx=sin(s.t*1.8)*.07-.1*s.mv;B.scarf.rz=sin(s.t*1.3)*.05;B.armL.rx=-.4+w*.5;B.armR.rx=-.4-w*.5;B.armL.rz=-.32;B.armR.rz=.32;
   if(s.a==="wind"){B.body.rx=-.24;B.armL.rx=-1.5;B.armR.rx=-1.5;B.armL.rz=-1.35;B.armR.rz=1.35;B.head.rx=-.25;B.body.py=.1;B.cymL.rz=sin(s.t*30)*.05;B.cymR.rz=-B.cymL.rz}
   if(s.a==="strike"){s.q=38;B.body.rx=.42;B.armL.rx=-1.5;B.armR.rx=-1.5;B.armL.rz=.38;B.armR.rz=-.38;B.body.py=-.14;B.head.rx=.2;const j=sin(s.t*60)*.06*(1-s.k);B.cymL.rx=j;B.cymR.rx=-j}
   if(s.a==="wind2"){B.body.ry=-1.2;B.body.rx=.1;B.armR.rx=-1.5;B.armR.rz=1.2;B.armL.rx=-1.2;B.armL.rz=.3;B.head.ry=1}
   if(s.a==="strike2"){s.q=20;B.body.ry=-1.2+s.k*TAU;B.body.ryRaw=1;B.armR.rx=-1.5;B.armR.rz=1.4;B.armL.rx=-1.5;B.armL.rz=-1.4}
   if(s.a==="wind3"){B.body.rx=.45;B.rig.pz=-.35;B.armL.rx=-1.5;B.armR.rx=-1.5;B.armL.rz=.3;B.armR.rz=-.3;B.head.rx=-.3}
   if(s.a==="strike3"){s.q=26;B.body.rx=.7;B.armL.rx=-1.8;B.armR.rx=-1.8;B.armL.rz=.3;B.armR.rz=-.3;B.head.rx=-.5}}};
function gLeg(){return[seg([0,.04,0],[0,-.42,.05],.27,.21,F.lac),seg([0,-.4,.05],[0,-.74,0],.18,.15,F.gold),[tor(.18,.045,5,10),F.mal,{p:[0,-.56,.03],r:[PI/2,0,0]}],[box(.38,.18,.56),F.goldD,{p:[0,-.8,.08]}]]}
function gArm(q){return[seg([0,.05,0],[q*.1,-.5,.06],.25,.2,F.gold),seg([q*.1,-.46,.06],[0,-.94,.22],.2,.16,F.gold),[tor(.2,.055,5,10),F.mal,{p:[q*.06,-.6,.1],r:[PI/2,0,0]}],[sph(.21,8,6),F.goldD,{p:[0,-1.04,.24]}],...flakes([[q*.16,-.2,.16,.1]])]}
/* a disc in the y,z plane, dome facing away from side q */
function cymbal(r,q=1){return grp([[lat([[r,.02],[r*.98,.05],[r*.6,.13],[r*.34,.17],[r*.3,.3],[r*.14,.36],[0,.37]],20),F.brass,{grad:.1}],[lat([[0,.29],[r*.3,.22],[r*.6,.08],[r,-.01],[r,.02]],20),F.brassD,{grad:0}],[tor(r*.985,.03,5,24),F.goldL,{p:[0,.03,0],r:[PI/2,0,0]}],[tor(r*.68,.018,4,22),F.brassD,{p:[0,.13,0],r:[PI/2,0,0]}],[tor(r*.48,.018,4,20),F.brassD,{p:[0,.165,0],r:[PI/2,0,0]}],[sph(.07,6,5),F.cin,{p:[0,.4,0]}]],[0,0,0],[0,0,q*PI/2])}

/* a wall painting that got tired of the wall. Half her face is still plaster */
MD.apsara={h:2.35,step:1,die:"fade",rim:"#ffe6c0",chip:"petal",bones:()=>({
  body:{at:[0,1.05,0],parts:[[lat([[.17,0],[.23,.06],[.2,.24],[.27,.48],[.11,.62]],11),F.skin,{grad:.3}],[lat([[.24,.26],[.29,.32],[.29,.5],[.22,.54]],11),F.cin,{grad:.3}],[tor(.24,.045,5,12),F.gold,{p:[0,.06,0],r:[PI/2,0,0]}],...around(9,a=>[sph(.04,5,4),F.goldL,{p:[sin(a)*.2,.56-cos(a)*.08,.02+cos(a)*.2]}])]},
  skirt:{in:"body",at:[0,.06,0],parts:[...[[.24,.42,F.azu],[.4,.46,F.mal],[.44,.36,F.azu],[.36,.2,F.lac]].map(([a,b,c],i)=>[cyl(a,b,.3,12),c,{p:[0,-.14-.27*i,-.05-.13*i*i*.5],r:[.2+.18*i,0,0],grad:.25}]),...path([[0,-.02,.24],[.04,-.4,.36],[-.03,-.82,.14]],.06,.03,F.gold),[sph(.09,7,5),F.skin,{p:[-.08,-1.14,-.78],s:[.8,.7,1.5]}],[sph(.09,7,5),F.skin,{p:[.1,-1.1,-.84],s:[.8,.7,1.5]}]]},
  head:{in:"body",at:[0,.84,.03],parts:[[sph(.23,10,8),F.skin,{s:[.92,1.06,.95]}],...[[.12,.04,.12,.1],[.16,-.08,.06,.08],[.09,-.14,.13,.06]].map(([x,y,z,r])=>[sph(r,6,5),F.mud,{p:[x,y,z]}]),[box(.11,.02,.04),F.ink,{p:[-.09,.01,.2],r:[0,0,-.14]}],[box(.11,.018,.04),F.ink,{p:[-.09,.075,.195],r:[0,0,-.24]}],[sph(.045,6,5),F.hot,{p:[.09,.01,.19],glow:2.8}],[box(.05,.03,.04),F.cin,{p:[-.02,-.11,.21]}],[sph(.028,5,4),F.cin,{p:[0,.12,.215]}],
    [sph(.24,9,7),F.ink,{p:[0,.07,-.05],s:[.98,.95,.95]}],[sph(.14,8,6),F.ink,{p:[0,.34,-.05]}],[sph(.1,8,6),F.ink,{p:[-.16,.27,-.07]}],[sph(.1,8,6),F.ink,{p:[.16,.27,-.07]}],...grp(fan(5,.26,-1.1,1.1,.09,F.gold,F.goldL),[0,.24,.1],[.1,0,0]),[sph(.05,6,5),F.cin,{p:[0,.3,.13],glow:.8}],...[-1,1].map(q=>[sph(.045,5,4),F.gold,{p:[q*.22,-.12,.0]}])]},
  halo:{in:"head",at:[0,.1,-.24],parts:[[tor(.5,.03,5,26),F.gold,{glow:.5}],...around(12,(a,i)=>[pz(pet(.16,.07,.03),-a),i%2?F.mal:F.cin,{p:[sin(a)*.5,cos(a)*.5,0]}])]},
  r0:{at:[0,1.62,-.18],parts:ribbon(1,F.mal,"#9fdcc8")},r1:{at:[0,1.62,-.18],parts:ribbon(-1,F.cin,"#f0a58c")},
  armL:{in:"body",at:[-.27,.5,.03],parts:apArm()},armR:{in:"body",at:[.27,.5,.03],parts:apArm()},
  bowl:{in:"armL",at:[0,-.66,.14],parts:[[lat([[.05,0],[.2,.04],[.28,.18],[.25,.18]],12),F.azu,{grad:.3}],[tor(.27,.025,4,14),F.gold,{p:[0,.18,0],r:[PI/2,0,0]}],...around(6,(a,i)=>[sph(.09,6,5),i%2?"#f4a9b4":F.cin,{p:[sin(a)*.13,.2+.04*(i%2),cos(a)*.13],glow:.2}])]}}),
 sock:{weapon:["armR",[0,-.66,.12]],head:["head",[0,0,.2]]},
 pose(B,s){B.rig.py+=.22+sin(s.t*1.8)*.1;B.body.rx=.12+.3*s.mv;B.body.rz=sin(s.t*1.1)*.08;B.head.rx=-.08-.2*s.mv;B.head.rz=sin(s.t*1.3)*.1;B.skirt.rx=.12+.4*s.mv+sin(s.t*1.6)*.08;B.halo.rz=s.t*.5;B.halo.spin=1;B.r0.rz=sin(s.t*1.4)*.12;B.r1.rz=sin(s.t*1.4+1)*.12;B.r0.ry=sin(s.t*.9)*.25;B.r1.ry=sin(s.t*.9+1.4)*.25;B.r0.rx=B.r1.rx=-.25*s.mv+sin(s.t*2)*.06;
   B.armL.rx=-1.35;B.armL.rz=.05;B.bowl.rx=1.3;B.armR.rx=-1.1+sin(s.t*1.7)*.25;B.armR.rz=.75+sin(s.t*1.7)*.2;
   if(s.a==="cast"){B.rig.py+=.35;B.body.rx=-.1;B.head.rx=-.3;B.armR.rx=-2.7;B.armR.rz=.35+sin(s.t*5)*.25;B.armL.rx=-2.3;B.armL.rz=-.3;B.bowl.rx=2.2;B.halo.rz=s.t*4;B.halo.s=1.35+sin(s.t*10)*.05;B.r0.ry=s.t*2.6;B.r1.ry=s.t*2.6;B.r0.ryRaw=B.r1.ryRaw=1}
   if(s.a==="wind"){B.body.ry=-.7;B.armR.rx=-2.3;B.armR.rz=.9;B.head.ry=.5;B.halo.s=1.15;B.r0.rz=.35;B.r1.rz=.35}
   if(s.a==="strike"){s.q=28;B.body.ry=.7;B.body.rx=.35;B.armR.rx=-1.4;B.armR.rz=-.4;B.r0.rz=-.35;B.r1.rz=-.35}
   if(s.a==="unravel"){B.rig.s=Math.max(.05,1-s.k*1.3);B.rig.ry=s.t*14}}};
function apArm(){return[seg([0,.03,0],[0,-.3,.02],.075,.06,F.skin),seg([0,-.28,.02],[0,-.58,.1],.06,.045,F.skin),[tor(.075,.022,4,9),F.gold,{p:[0,-.16,.01],r:[PI/2,0,0]}],[tor(.06,.02,4,9),F.gold,{p:[0,-.52,.09],r:[PI/2,0,0]}],[sph(.075,6,5),F.skin,{p:[0,-.63,.11]}]]}
function ribbon(q,c,c2){const up=[[q*.1,-.1,.1],[q*.56,.16,-.08],[q*.96,.68,-.34],[q*.7,1.2,-.6],[q*.1,1.22,-.8]],dn=[[q*.56,.16,-.08],[q*1.04,.02,-.34],[q*.94,-.5,-.6],[q*1.3,-.92,-.92],[q*1.04,-1.34,-1.2]];return[[strip(up,.1,.26,[0,.35,1],20),c,{grad:.25}],[strip(dn,.24,.1,[.2,.35,1],22),c,{grad:.4}],[strip(up.map(v=>[v[0]*1.03,v[1]+.02,v[2]+.05]),.03,.09,[0,.35,1],20,.03),c2,{grad:.1}]]}

/* a hollow saint on a painted lotus; stands still, smiles too widely, hums until it is broken */
MD.idol={h:2.2,step:1,die:"crumble",rim:"#ffe9a8",chip:"gold",bones:()=>({
  base:{at:[0,0,0],parts:[[cyl(.62,.7,.2,14),F.lac,{p:[0,.1,0]}],...around(12,(a,i)=>[px(pet(.44,.34,.12),1.0),i%2?"#e8a0a0":F.paper,{p:[sin(a)*.42,.2,cos(a)*.42],r:[0,a,0],grad:.4}]),[tor(.66,.05,5,18),F.gold,{p:[0,.2,0],r:[PI/2,0,0]}]]},
  body:{at:[0,.36,0],parts:[[sph(.52,11,7),F.gold,{p:[0,.12,.08],s:[1.12,.45,.95]}],[lat([[.36,.1],[.4,.3],[.36,.62],[.38,.8],[.14,.98]],12),F.gold,{grad:.4}],...flakes([[.24,.6,.27,.13],[-.3,.4,.18,.12],[.3,.9,-.02,.09]]),...path([[-.36,.86,.1],[-.1,.6,.36],[.3,.3,.32]],.09,.12,F.lac),...[-1,1].flatMap(q=>path([[q*.38,.82,0],[q*.5,.42,.16],[q*.12,.26,.44]],.11,.08,F.gold)),[sph(.12,7,5),F.goldL,{p:[0,.26,.46],s:[1.5,.7,1]}]]},
  head:{in:"body",at:[0,1.18,.02],parts:[[sph(.28,10,8),F.gold,{s:[.96,1.08,.98]}],[sph(.27,9,6),F.azuD,{p:[0,.1,-.04]}],[sph(.12,8,6),F.azuD,{p:[0,.36,-.04]}],[sph(.05,6,5),F.cin,{p:[0,.26,.2],glow:1}],...[-1,1].flatMap(q=>[[box(.13,.03,.05),F.ink,{p:[q*.1,.02,.255],r:[0,0,q*-.12]}],[sph(.08,6,5),F.gold,{p:[q*.28,-.1,0],s:[.45,2,.8]}]]),[tor(.13,.024,4,12,PI),F.lacD,{p:[0,-.07,.25],r:[0,0,PI]}],...flakes([[.16,.02,.2,.07]])]},
  halo:{in:"body",at:[0,1.12,-.36],parts:[[cyl(.66,.66,.05,22),F.lac,{r:[PI/2,0,0],grad:.1}],[tor(.66,.05,5,26),F.gold,{glow:.4}],...around(14,(a,i)=>[pz(con(.06,.24,4),-a),i%2?F.goldL:F.cin,{p:[sin(a)*.78,cos(a)*.78,0],s:[1,1,.5],glow:.3}]),[tor(.46,.025,4,22),F.goldL,{p:[0,0,.03],glow:.4}]]}}),
 sock:{weapon:["body",[0,.4,.5]],head:["head",[0,0,.2]]},
 pose(B,s){B.body.py=sin(s.t*1.4)*.02;B.head.rx=.08+sin(s.t*1.1)*.03;B.halo.rz=s.t*.35;B.halo.spin=1;
   if(s.a==="wind"){B.head.rx=-.22;B.halo.s=1+.22*s.k;B.halo.rz=s.t*3;B.body.py=.08+sin(s.t*30)*.015}
   if(s.a==="strike"){s.q=28;B.halo.s=1.35;B.head.rx=.2}}};
/* ================= bosses ================= */
const ringScales=(n,r,y,sc,c1,c2,skip)=>around(n,(a,i)=>abs(NB.wrap(a))<skip?[box(.01,.01,.01),c1]:[sph(sc,6,4),i%2?c1:c2,{p:[sin(a)*r,y,cos(a)*r],s:[1,1.15,1],grad:.4}]);
/* the King of Miraculous Answers: a garden goldfish with a throne. Round, gilded, all veil and vanity */
MD.answers={h:4.3,step:1,boss:true,die:"boss",rim:"#ffe0b0",chip:"scale",bones:()=>({
  water:{at:[0,0,0],parts:[[tor(1.3,.16,6,22),"#3f9fc0",{p:[0,.08,0],r:[PI/2,0,0],glow:.3}],[tor(1.65,.08,6,24),W.tide,{p:[0,.04,0],r:[PI/2,0,0],glow:.5}],...around(9,(a,i)=>[px(con(.22,.7+.3*(i%2),5),.5),i%2?"#3f9fc0":"#6cc4d8",{p:[sin(a)*1.25,.32,cos(a)*1.25],r:[0,a,0],glow:.3}]),[cyl(.55,1.05,1.0,12),"#2c6f94",{p:[0,.5,0],glow:.12}]]},
  body:{at:[0,1.85,0],parts:[[sph(1.22,16,12),"#f0862c",{s:[1.02,.98,1.02],grad:.4}],[sph(1.08,14,10),W.white,{p:[0,-.24,.3],s:[.92,.86,.9],grad:.3}],
    ...ringScales(16,1.14,.42,.2,"#ffb347","#e8702a",.75),...ringScales(17,1.24,.08,.2,"#e8702a","#ffb347",.75),...ringScales(16,1.2,-.26,.19,"#ffb347","#e8702a",.85),
    ...around(15,(a,i)=>[px(box(.46,.6,.08),-.35),i%2?W.lac:W.lacD,{p:[sin(a)*1.02,-.86,cos(a)*1.02],r:[0,a,0],grad:.4}]),[tor(1.12,.1,7,26),W.gold,{p:[0,-.56,0],r:[PI/2,0,0]}],...around(8,a=>[sph(.1,7,6),W.pearl,{p:[sin(a)*1.2,-.56,cos(a)*1.2],glow:.5}]),
    ...path([[-1.0,.62,.42],[-.4,.1,1.12],[.4,.1,1.12],[1.0,.62,.42]],.06,.06,W.gold),[sph(.2,10,8),W.pearl,{p:[0,.02,1.2],glow:1}],[tor(.23,.045,5,14),W.gold,{p:[0,.02,1.18]}],
    ...[-1,1].flatMap(q=>around(5,(a,i)=>[px(pet(.62,.36,.12),1.15),i%2?"#f29aa6":"#d9566a",{p:[q*1.02+sin(a)*.08,.66,cos(a)*.08],r:[0,a,0],grad:.4}]))]},
  sail:{in:"body",at:[0,.8,-.4],parts:grp(fan(9,1.55,-.5,1.75,.42,"#f0862c",W.white,{taper:.4}),[0,0,0],[0,PI/2,0]).concat(grp(fan(9,1.62,-.5,1.75,.07,W.lac,W.gold,{taper:.4}),[0,.02,0],[0,PI/2,0]))},
  head:{in:"body",at:[0,.52,.84],parts:[...[-1,1].flatMap(q=>[[sph(.36,10,8),"#ffb347",{p:[q*.62,.22,.0]}],[sph(.32,11,9),W.pearl,{p:[q*.72,.26,.16]}],[tor(.31,.05,6,16),W.gold,{p:[q*.72,.26,.18],r:[0,q*.35,0]}],[sph(.16,8,7),W.ink,{p:[q*.78,.27,.38]}],[sph(.05,5,4),W.tide,{p:[q*.75,.35,.52],glow:2.6}],[sph(.2,8,6),"#f7a88a",{p:[q*.42,-.24,.3],s:[1,.8,.7]}],...path([[q*.24,-.24,.44],[q*.62,-.42,.74],[q*.86,-.86,.7],[q*.8,-1.2,.5]],.06,.02,W.lac)]),
    [tor(.2,.09,7,12),"#e0604a",{p:[0,-.2,.5],r:[.15,0,0],s:[1.15,.85,1]}],[sph(.16,8,6),W.lacD,{p:[0,-.2,.46]}]]},
  crown:{in:"body",at:[0,1.14,.24],parts:[[cyl(.46,.52,.16,14),W.gold,{p:[0,.04,0]}],...around(9,(a,i)=>[px(pet(.62,.32,.09),.22),i%2?W.gold:"#ffd98a",{p:[sin(a)*.4,.08,cos(a)*.4],r:[0,a,0],grad:.35}]),...around(9,a=>[sph(.06,6,5),W.lac,{p:[sin(a+.35)*.52,.05,cos(a+.35)*.52],glow:.5}]),[sph(.17,9,7),W.pearl,{p:[0,.62,0],glow:1.2}]]},
  tC:{in:"body",at:[0,-.15,-1.0],parts:veil(2.5,.5,-.6)},tL:{in:"body",at:[-.4,.1,-.95],parts:grp(veil(2.3,.45,-.35),[0,0,0],[0,.62,0])},tR:{in:"body",at:[.4,.1,-.95],parts:grp(veil(2.3,.45,-.35),[0,0,0],[0,-.62,0])},
  armL:{in:"body",at:[-1.1,.42,.24],parts:finArm(-1)},armR:{in:"body",at:[1.1,.42,.24],parts:finArm(1)},
  hammer:{in:"armR",at:[.06,-1.08,.24],parts:[seg([0,-1.35,0],[0,1.55,0],.08,.08,W.goldD,{},8),...[-.7,.1,.9].map(y=>[tor(.1,.035,5,10),W.gold,{p:[0,y,0],r:[PI/2,0,0]}]),...around(6,a=>[px(pet(.46,.24,.08),.95),W.mal,{p:[sin(a)*.08,1.5,cos(a)*.08],r:[0,a,0]}]),
    [lat([[.1,1.5],[.42,1.72],[.52,2.05],[.4,2.42],[.12,2.72],[0,2.78]],14),"#b84a34",{grad:.4}],...around(9,(a,i)=>[(()=>{const g=pet(1.16,.42,.2);g.translate(0,0,.0);g.rotateX(.02);return g})(),i%2?"#d9664a":"#c5523c",{p:[sin(a)*.4,1.55,cos(a)*.4],r:[0,a,0],grad:.35}]),[con(.12,.34,7),W.gold,{p:[0,2.86,0]}]]}}),
 sock:{weapon:["hammer",[0,2.1,0]],head:["head",[0,-.1,.6]]},
 pose(B,s){const br=sin(s.t*1.4);B.water.ry=s.t*.7;B.water.s=1+sin(s.t*2)*.03;B.rig.py+=.05+br*.06;B.body.rz=sin(s.t*1.1)*.05+sin(s.w)*.05*s.mv;B.body.rx=.02+.1*s.mv;B.head.rx=br*.04;B.crown.rz=sin(s.t*1.7)*.05;B.sail.rz=sin(s.t*1.6)*.08;
   const v=(a,b)=>{B.tC.ry=sin(s.t*a)*b;B.tL.ry=-.25+sin(s.t*a+.8)*b;B.tR.ry=.25+sin(s.t*a+1.6)*b;B.tC.rx=.1+sin(s.t*a*.7)*.12;B.tL.rx=.05+sin(s.t*a*.7+1)*.14;B.tR.rx=.05+sin(s.t*a*.7+2)*.14};v(1.8+s.mv*2,.22);
   B.armR.rx=-.85;B.armR.rz=.35;B.hammer.rx=.72;B.hammer.rz=-.3;B.armL.rx=-.55+sin(s.t*1.2)*.12;B.armL.rz=-.55+sin(s.t*2.1)*.1;
   if(s.a==="wind"){B.body.ry=-.9;B.armR.rx=-1.5;B.armR.rz=1.1;B.hammer.rx=.35;B.hammer.rz=0;B.head.ry=.5;v(5,.35)}
   if(s.a==="strike"){s.q=26;B.body.ry=1.05;B.body.rx=.12;B.armR.rx=-1.5;B.armR.rz=-.25;B.hammer.rx=2.9;B.hammer.rz=0;v(9,.5)}
   if(s.a==="wind2"){B.body.ry=1.05;B.armR.rx=-1.5;B.armR.rz=-.9;B.hammer.rx=2.5;B.hammer.rz=0;B.head.ry=-.5;v(5,.35)}
   if(s.a==="strike2"){s.q=26;B.body.ry=-1.05;B.armR.rx=-1.5;B.armR.rz=1;B.hammer.rx=2.9;B.hammer.rz=0;v(9,.5)}
   if(s.a==="raise"){B.body.rx=-.2;B.armR.rx=-2.8;B.armR.rz=.1;B.hammer.rx=2.7;B.hammer.rz=0;B.armL.rx=-2.4;B.armL.rz=-.3;B.head.rx=-.2;B.rig.py+=.28;v(4,.3)}
   if(s.a==="slam"){s.q=32;B.body.rx=.38;B.armR.rx=-1.2;B.armR.rz=-.1;B.hammer.rx=2.2;B.hammer.rz=0;B.armL.rx=-.5;B.rig.py-=.12;v(9,.4)}
   if(s.a==="spinW"){B.body.ry=-1.4*s.k;B.body.rx=.06;B.armR.rx=-1.5;B.armR.rz=1.5;B.hammer.rx=1.6;B.hammer.rz=0;B.armL.rx=-1.4;B.armL.rz=-1.3;v(6,.3)}
   if(s.a==="spin"){s.q=30;B.body.ry=s.el*13;B.body.ryRaw=1;B.body.rx=.08;B.armR.rx=-1.5;B.armR.rz=1.5;B.hammer.rx=1.6;B.hammer.rz=0;B.armL.rx=-1.5;B.armL.rz=-1.4;B.tC.rx=.5;B.tL.rx=B.tR.rx=.4;B.water.s=1.3;B.water.ry=s.t*8}
   if(s.a==="dive"){s.q=16;const k=Math.min(1,s.k*1.15);B.rig.py-=5.2*k;B.water.py=5.2*k;B.water.s=1.35-.25*k;B.water.ry=s.t*5;B.body.rx=.5*k;B.tC.rx=.9*k}
   if(s.a==="breach"){s.q=26;B.rig.py+=sin(Math.min(1,s.k)*PI)*2.6;B.body.rx=-.5+s.k*1.1;B.armR.rx=-2.8+s.k*1.6;B.hammer.rx=2.6;B.hammer.rz=0;B.armL.rx=-2.4;B.tC.rx=.7;v(10,.4)}
   if(s.a==="lean"){B.body.rx=-.28;B.rig.pz=-.4;B.armL.rx=.4;B.armR.rx=-1.1;B.water.s=1.15;v(12,.3)}
   if(s.a==="rush"){s.q=26;B.body.rx=.62;B.head.rx=-.3;B.armL.rx=1;B.armR.rx=.9;B.armR.rz=.5;B.hammer.rx=1.5;B.water.s=1.3;v(14,.35)}
   if(s.a==="cast"){B.body.rx=-.16;B.head.rx=-.3;B.armL.rx=-1.75;B.armL.rz=.5;B.armR.rx=-1.75;B.armR.rz=-.42;B.hammer.rx=1.7;B.hammer.rz=.2;B.water.s=1.25+sin(s.t*6)*.08;B.water.ry=s.t*3;B.rig.py+=.4+sin(s.t*2.4)*.08;B.crown.s=1.12+sin(s.t*9)*.05;v(3,.45)}
   if(s.a==="stagger"){B.body.rx=.35;B.body.rz=sin(s.t*3.2)*.22;B.body.ry=sin(s.t*1.6)*.4;B.rig.py-=.35;B.head.rz=sin(s.t*3.2)*.12;B.armL.rx=-.4;B.armR.rx=-.6;B.hammer.rx=.6;B.crown.rz=.35;B.crown.px=.12;v(2,.12)}}};
function veil(l,sp,dr){return grp([...fan(7,l,-sp,sp,.52,"#f0862c","#f6a552",{taper:-.12,grad:.2}),...fan(7,l*.52,-sp*1.05,sp*1.05,.34,"#d9592a","#e8702a",{t:.12}),...Array.from({length:7},(_,i)=>{const a=lerp(-sp,sp,i/6),L=l*(1+.06*abs(i-3));return[pz(pet(.75,.5,.09),-a),W.white,{p:[sin(a)*(L-.68),cos(a)*(L-.68),0],grad:.1}]})],[0,0,0],[-PI/2+dr,0,0])}
function finArm(q){return[[sph(.27,8,6),"#f0862c"],seg([0,0,0],[q*.1,-.5,.06],.24,.17,"#f0862c"),seg([q*.1,-.46,.06],[q*.04,-.96,.2],.17,.14,W.white),[tor(.18,.06,5,11),W.gold,{p:[q*.06,-.8,.16],r:[PI/2-.25,0,0]}],[sph(.2,8,6),"#ffb347",{p:[q*.04,-1.08,.24]}],...grp(fan(5,.95,q*2.0,q*3.0,.28,"#f0862c",W.white,{taper:-.1}),[q*.1,-.2,-.06],[.15,0,0])]}

/* the Bull Demon King, first as a general: black iron, cinnabar cloak, a cudgel as long as a cart shaft */
const BL={hide:"#4a3533",hideD:"#33242a",iron:"#363944",ironL:"#6f7584",gold:"#d9a441",cin:"#c03a28",cinD:"#7c221c",horn:"#e2d3b4",hornD:"#7a6552",eye:"#ffcf6a"};
const hornL=(q,c1,c2,k=1)=>[...path([[q*.2*k,0,0],[q*.72*k,.1*k,.02],[q*1.12*k,.42*k,.06],[q*1.2*k,.92*k,.2*k]],.2*k,.05*k,c1,{},8),[tor(.17*k,.045*k,5,11),c2,{p:[q*.42*k,.05*k,0],r:[0,PI/2,0]}],[tor(.14*k,.04*k,5,11),c2,{p:[q*.74*k,.12*k,.02],r:[0,PI/2,.4*q]}]];
MD.bull1={h:3.9,step:1.6,boss:true,die:"boss",rim:"#ffb070",chip:"iron",bones:()=>({
  legL:{at:[-.42,1.3,0],parts:bkLeg()},legR:{at:[.42,1.3,0],parts:bkLeg()},
  body:{at:[0,1.28,0],parts:[[lat([[.5,-.1],[.66,.02],[.6,.4],[.84,.95],[.8,1.3],[.36,1.55]],14),BL.iron,{grad:.45}],[sph(.5,10,8),BL.iron,{p:[-.3,.98,.42],s:[.9,.8,.6]}],[sph(.5,10,8),BL.iron,{p:[.3,.98,.42],s:[.9,.8,.6]}],[cyl(.3,.3,.08,16),BL.gold,{p:[0,.56,.64],r:[PI/2-.1,0,0]}],[sph(.16,8,6),BL.cin,{p:[0,.56,.68],glow:.6}],
    ...[.16,.34,.78].map(y=>[tor(y>.5?.78:.63,.035,5,20),BL.gold,{p:[0,y,0],r:[PI/2,0,0]}]),[tor(.66,.1,6,16),BL.cin,{p:[0,.04,0],r:[PI/2,0,0]}],...around(11,(a,i)=>[px(box(.4,.78,.09),-.2),i%2?BL.iron:"#2a2c36",{p:[sin(a)*.68,-.36,cos(a)*.62],r:[0,a,0],grad:.5}]),...around(11,(a,i)=>[px(box(.4,.07,.11),-.2),BL.gold,{p:[sin(a)*.76,-.72,cos(a)*.7],r:[0,a,0]}]),
    ...[-1,1].flatMap(q=>[[sph(.46,10,7),BL.iron,{p:[q*.98,1.28,0],s:[1,.75,1.05]}],[tor(.44,.055,5,14),BL.gold,{p:[q*1.02,1.14,0],r:[PI/2,q*.35,0]}],[con(.12,.4,6),BL.gold,{p:[q*1.12,1.66,0],r:[0,0,q*-.35]}],[con(.09,.3,6),BL.gold,{p:[q*.86,1.66,.16],r:[.3,0,q*-.1]}]]),...around(9,(a,i)=>[sph(.24,7,5),i%2?BL.hideD:BL.hide,{p:[sin(a)*.44,1.5,cos(a)*.36],s:[1,.8,1]}])]},
  cloak:{in:"body",at:[0,1.4,-.42],parts:[...[-2,-1,0,1,2].map(i=>[px(box(.42,2.3,.07),.18),i%2?BL.cinD:BL.cin,{p:[i*.37,-1.08,-.3-.05*abs(i)*-1],r:[0,i*-.14,i*.035],grad:.5}]),...[-2,-1,0,1,2].map(i=>[px(box(.42,.09,.09),.18),BL.gold,{p:[i*.41,-2.16,-.5+.05*abs(i)],r:[0,i*-.14,i*.035]}]),seg([-.8,.0,.05],[.8,.0,.05],.12,.12,BL.gold)]},
  head:{in:"body",at:[0,1.72,.3],parts:[[sph(.42,10,8),BL.hide,{s:[.95,.95,1]}],[cyl(.27,.36,.56,9),BL.hide,{p:[0,-.12,.4],r:[PI/2+.18,0,0]}],[sph(.29,9,7),"#8a6a60",{p:[0,-.18,.66],s:[1.1,.78,.62]}],[sph(.06,6,5),BL.hideD,{p:[-.12,-.14,.83]}],[sph(.06,6,5),BL.hideD,{p:[.12,-.14,.83]}],[tor(.13,.032,5,12),BL.gold,{p:[0,-.3,.8],r:[.35,0,0]}],
    ...[-1,1].flatMap(q=>[[sph(.075,7,5),BL.eye,{p:[q*.23,.08,.36],glow:2.8}],[box(.28,.09,.14),BL.hideD,{p:[q*.23,.19,.35],r:[.1,0,q*.3]}],[pz(pet(.42,.2,.08),q*-1.9),BL.hide,{p:[q*.36,.06,-.04]}],...grp(hornL(q,BL.horn,BL.gold),[0,.24,-.04])]),
    [lat([[.44,.04],[.46,.1],[.38,.34],[.16,.48],[0,.5]],12),BL.iron,{p:[0,.06,-.08]}],[tor(.44,.05,5,16),BL.gold,{p:[0,.17,-.08],r:[PI/2,0,0]}],[con(.12,.42,7),BL.gold,{p:[0,.72,-.08]}],...path([[0,.9,-.08],[0,1.1,-.24],[0,.94,-.52],[0,.55,-.66]],.09,.05,BL.cin),...[-.12,0,.12].map(x=>seg([x,-.36,.56],[x*1.4,-.76,.52],.07,.02,BL.hideD))]},
  armL:{in:"body",at:[-.98,1.18,.04],parts:bkArm(-1)},armR:{in:"body",at:[.98,1.18,.04],parts:bkArm(1)},
  cudgel:{in:"armR",at:[.03,-1.1,.24],parts:[seg([0,-1.7,0],[0,2.0,0],.1,.13,BL.iron,{},9),...[-1.62,-1.3,1.2,1.62,1.94].map((y,i)=>[tor(i<2?.12:.15,.045,5,12),BL.gold,{p:[0,y,0],r:[PI/2,0,0]}]),[sph(.17,8,6),BL.gold,{p:[0,2.06,0]}],[sph(.13,8,6),BL.gold,{p:[0,-1.74,0]}],...[-.3,-.12,.06,.24].map((y,i)=>[tor(.105,.03,4,9),i%2?BL.cin:BL.cinD,{p:[0,y,0],r:[PI/2,0,0]}])]}}),
 sock:{weapon:["cudgel",[0,1.8,0]],head:["head",[0,-.1,.6]],mouth:["head",[0,-.2,.9]]},
 pose(B,s){const w=walk(B,s,.6);B.body.rx=.08+.1*s.mv;B.body.ry=-.16+w*.12;B.body.py=sin(s.t*1.5)*.025;B.head.ry=.12;B.head.rx=.06+sin(s.t*1.3)*.04;B.cloak.rx=.05+.3*s.mv+sin(s.t*1.7)*.05;B.cloak.rz=sin(s.w)*.05*s.mv;B.armR.rx=-.85-w*.2;B.armR.rz=.35;B.cudgel.rx=.75;B.cudgel.rz=-.32;B.armL.rx=-.25+w*.5;B.armL.rz=-.3;
   if(s.a==="wind"){B.body.ry=-1.05;B.armR.rx=-1.6;B.armR.rz=1.15;B.cudgel.rx=.6;B.cudgel.rz=0;B.armL.rx=-1.7;B.head.ry=.9;B.cloak.rx=.3}
   if(s.a==="strike"){s.q=30;B.body.ry=1.05;B.body.rx=.3;B.armR.rx=-1.5;B.armR.rz=-.4;B.cudgel.rx=2.9;B.cudgel.rz=0;B.armL.rx=-1;B.legL.rx=-.6;B.legR.rx=.5;B.cloak.rx=.6}
   if(s.a==="wind2"){B.body.ry=1.05;B.armR.rx=-1.5;B.armR.rz=-1;B.cudgel.rx=2.5;B.cudgel.rz=0;B.head.ry=-.8;B.armL.rx=-1.2}
   if(s.a==="strike2"){s.q=30;B.body.ry=-1.05;B.body.rx=.28;B.armR.rx=-1.5;B.armR.rz=1.05;B.cudgel.rx=2.9;B.cudgel.rz=0;B.armL.rx=.3;B.legR.rx=-.6;B.legL.rx=.5;B.cloak.rx=.6}
   if(s.a==="raise"){B.body.rx=-.26;B.body.ry=0;B.head.ry=0;B.armR.rx=-2.95;B.armR.rz=-.12;B.armL.rx=-2.8;B.armL.rz=.2;B.cudgel.rx=2.7;B.cudgel.rz=0;B.head.rx=-.35;B.rig.py+=.08}
   if(s.a==="slam"){s.q=36;B.body.rx=.72;B.body.ry=0;B.armR.rx=-1.15;B.armR.rz=-.15;B.armL.rx=-1.15;B.armL.rz=.2;B.cudgel.rx=2.3;B.cudgel.rz=0;B.rig.py-=.2;B.legL.rx=-.8;B.legR.rx=.6;B.cloak.rx=.9}
   if(s.a==="stamp"){B.body.rx=-.2;B.legR.rx=-1.4;B.legR.py=.35;B.armL.rx=-1.2;B.armL.rz=-.9;B.armR.rz=.8}
   if(s.a==="stampD"){s.q=36;B.body.rx=.3;B.legR.rx=-.2;B.rig.py-=.15;B.armL.rx=-.6;B.armL.rz=-.9}
   if(s.a==="lean"){B.body.rx=.55;B.rig.pz=-.45+sin(s.t*30)*.03;B.armL.rx=.7;B.armR.rx=.5;B.cudgel.rx=1.2;B.head.rx=.2;B.legR.rx=sin(s.t*12)*.35}
   if(s.a==="rush"){s.q=26;B.body.rx=.85;B.head.rx=.1;B.armL.rx=1;B.armR.rx=.8;B.cudgel.rx=1;B.legL.rx=sin(s.t*22)*1.1;B.legR.rx=-B.legL.rx;B.cloak.rx=1}
   if(s.a==="cast"){B.body.rx=-.2;B.body.ry=0;B.head.ry=0;B.head.rx=-.5;B.armL.rx=-1.5;B.armL.rz=-1.1+sin(s.t*5)*.08;B.armR.rx=-1.5;B.armR.rz=1.1-sin(s.t*5)*.08;B.cudgel.rx=1.5;B.cloak.rx=.7+sin(s.t*9)*.12}
   if(s.a==="stagger"){B.body.rx=.55;B.body.ry=0;B.head.rx=.4;B.head.ry=0;B.rig.py-=.5;B.legL.rx=-1.3;B.legR.rx=.9;B.armL.rx=-1.1;B.armL.rz=.3;B.armR.rx=-.7;B.cudgel.rx=1.1}}};
function bkLeg(){return[seg([0,.06,0],[0,-.56,.06],.31,.24,BL.iron),seg([0,-.52,.06],[0,-1.04,-.02],.2,.15,BL.hide),[box(.34,.5,.12),BL.iron,{p:[0,-.76,.18],r:[-.1,0,0]}],[box(.36,.07,.14),BL.gold,{p:[0,-.53,.2]}],[cyl(.2,.27,.24,8),BL.hideD,{p:[0,-1.17,.05]}]]}
function bkArm(q){return[seg([0,.05,0],[q*.08,-.52,.04],.27,.22,BL.hide),seg([q*.08,-.48,.04],[0,-1.0,.2],.24,.18,BL.iron),[tor(.24,.05,5,11),BL.gold,{p:[q*.06,-.56,.06],r:[PI/2,0,0]}],[tor(.19,.05,5,11),BL.gold,{p:[0,-.94,.18],r:[PI/2-.2,0,0]}],[sph(.23,8,6),BL.hide,{p:[0,-1.12,.24]}]]}

/* the same king on four legs. white=false: armoured war bull; white=true: the true body, horns like iron pagodas */
function bullBones(P,white){
  const leg=(f)=>[seg([0,.12,0],[0,-.62,f?.06:-.1],f?.36:.42,.22,P.hide),seg([0,-.56,f?.06:-.1],[0,-1.16,0],.2,.16,P.hideD),[sph(.21,7,5),P.hide,{p:[0,-.6,f?.1:-.12]}],...around(6,a=>[px(con(.1,.32,4),PI-.35),P.mane,{p:[sin(a)*.16,-1.1,cos(a)*.16],r:[0,a,0]}]),[cyl(.2,.29,.26,8),P.hoof,{p:[0,-1.33,.03]}],[cyl(.27,.31,.05,8),E.ember,{p:[0,-1.42,.03],glow:white?2:1.1}]];
  const horn=q=>{const c=[[q*.24,.18,0],[q*.8,.24,.08],[q*1.28,.56,.28],[q*1.42,1.12,.6]],l=path(c,.24,.06,P.horn,{},8);if(white)for(let i=0;i<9;i++){const k=i/9*2.8,j=Math.min(2,Math.floor(k)),f=k-j,p=[0,1,2].map(n=>lerp(c[j][n],c[j+1][n],f)),d=[0,1,2].map(n=>c[j+1][n]-c[j][n]),a=Math.atan2(d[1],q*d[0]);l.push([tor(.27-.018*i,.05,5,12),i%2?P.trim:"#4d525e",{p,r:[0,PI/2,q*a]}])}else l.push([tor(.23,.05,5,12),P.trim,{p:[q*.5,.21,.04],r:[0,PI/2,0]}],[tor(.17,.045,5,12),P.trim,{p:[q*1.06,.42,.18],r:[0,PI/2,q*.6]}],[con(.09,.3,6),P.trim,{p:[q*1.44,1.2,.66],r:[.5,0,0]}]);return l};
  const curl=(x,y,z,r)=>[[tor(r,.055,5,16,PI*1.6),P.mark,{p:[x,y,z],r:[0,x<0?-PI/2:PI/2,.6]}],[tor(r*.52,.05,5,12,PI*1.5),P.mark,{p:[x*1.02,y,z],r:[0,x<0?-PI/2:PI/2,2.2]}]];
  const body=[[sph(1,14,10),P.hide,{p:[0,.02,-.1],s:[.94,.92,1.5],grad:.45}],[sph(.98,12,9),P.hide,{p:[0,.36,.62],s:[1.02,.98,.95],grad:.4}],[sph(.84,12,8),P.hide,{p:[0,.12,-1.05],s:[1.08,.98,.85],grad:.4}],
    ...around(9,(a,i)=>[px(con(.22,.62,5),PI-.7),i%2?P.mane:P.maneD,{p:[sin(a)*.72,.66+cos(a)*.12,1.05+cos(a)*.1],r:[0,a,0]}]),...Array.from({length:7},(_,i)=>[px(con(.19,.52,5),-.85),i%2?P.mane:P.maneD,{p:[0,1.24-.055*i*i*.35,.95-.3*i]}]),...[-.3,-.1,.1,.3].map((x,i)=>[con(.14,.62+.1*(i%2),5),P.maneD,{p:[x,-.7,.95],r:[PI-.15,0,0]}])];
  if(white){for(const q of[-1,1])body.push(...curl(q*.98,.42,.6,.32),...curl(q*.93,.18,-1.05,.3),...curl(q*.95,-.05,-.25,.22));for(const[x,y,z,r]of[[.2,1.22,.7,.3],[-.28,1.16,.35,.26],[.12,1.02,-.1,.22],[-.1,.98,-.7,.2]])body.push([ico(r,0),"#8f959e",{p:[x,y,z],s:[1.2,.7,1.1],grad:.4}],[ico(r*.6,0),E.bronD,{p:[x*1.3,y+r*.42,z+.05],s:[1.2,.4,1]}]);
    body.push(...path([[.7,.82,.3],[.86,.5,.12],[.78,.2,.24]],.035,.02,E.hot,{glow:2}),...path([[-.72,.8,-.5],[-.86,.5,-.62],[-.78,.2,-.5]],.035,.02,E.hot,{glow:2}))}
  else body.push(...[.35,-.1,-.55,-1.0].flatMap((z,i)=>[[lat([[1.04,0],[1.06,.05],[1.05,.38],[1.0,.4]],16),i%2?BL.iron:"#2a2c36",{p:[0,.1+.12*(i<1),z+.18],r:[-PI/2,0,0],s:[.98-.02*i,1,.96],grad:.2}],[tor(1.05,.04,5,22),BL.gold,{p:[0,.1+.12*(i<1),z+.2],s:[.98-.02*i,.96,1]}]]),[tor(.84,.12,6,16),BL.cin,{p:[0,.32,1.05],r:[.25,0,0]}],[sph(.18,8,6),BL.gold,{p:[0,-.46,1.32]}],...[-.14,.14].map(x=>seg([x*.5,-.5,1.32],[x,-1.0,1.3],.07,.04,BL.cin)));
  return{fl:{at:[-.56,1.48,.78],parts:leg(1)},fr:{at:[.56,1.48,.78],parts:leg(1)},bl:{at:[-.56,1.48,-1.02],parts:leg(0)},br:{at:[.56,1.48,-1.02],parts:leg(0)},
   body:{at:[0,1.62,0],parts:body},
   head:{in:"body",at:[0,.34,1.42],parts:[[sph(.52,11,8),P.hide,{s:[.95,.95,1]}],[cyl(.32,.45,.72,9),P.hide,{p:[0,-.2,.5],r:[PI/2+.34,0,0]}],[sph(.35,9,7),P.muz,{p:[0,-.36,.84],s:[1.12,.78,.68]}],...[-1,1].flatMap(q=>[[sph(.085,6,5),E.ember,{p:[q*.15,-.31,1.05],glow:1.8}],[sph(.1,8,6),P.eye,{p:[q*.33,.06,.38],glow:3}],[box(.38,.14,.2),P.hideD,{p:[q*.32,.22,.36],r:[.15,0,q*.34]}],[pz(pet(.52,.26,.1),q*-1.95),P.hide,{p:[q*.44,.04,-.1]}],...horn(q)]),
     ...(white?[[ico(.3,0),"#8f959e",{p:[0,.44,.12],s:[1.5,.8,1]}],[ico(.2,0),"#a9aeb6",{p:[.24,.52,-.05]}],[ico(.18,0),"#767c86",{p:[-.28,.5,.05]}],...[-.2,-.07,.07,.2].map((x,i)=>seg([x,-.62,.66],[x*1.5,-1.35-.12*(i%2),.62],.1,.02,P.mane))]:[[box(.44,.5,.1),BL.iron,{p:[0,.16,.5],r:[-.5,0,0]}],[box(.12,.56,.12),BL.gold,{p:[0,.15,.52],r:[-.5,0,0]}],[tor(.16,.04,5,12),BL.gold,{p:[0,-.52,.98],r:[.4,0,0]}]])]},
   jaw:{in:"head",at:[0,-.42,.42],parts:[[box(.46,.14,.56),P.hideD,{p:[0,-.04,.2]}],[box(.36,.05,.46),E.ember,{p:[0,.045,.2],glow:2}],...(white?[-.16,-.05,.06,.17].map(x=>[con(.045,.2,4),P.horn,{p:[x,.1,.44]}]):[])]},
   tail:{in:"body",at:[0,.42,-1.82],parts:[...path([[0,0,.05],[.05,.12,-.3],[-.04,-.3,-.62],[.03,-.82,-.66]],.09,.05,P.hide),...(white?flame([0,-1.0,-.66],.62,E.ember,2.2):[[con(.17,.6,6),P.maneD,{p:[.03,-1.05,-.66],r:[PI,0,0]}]])]}}}
function bullPose(B,s){const m=s.mv,w=sin(s.w),v=sin(s.w+.8);B.fl.rx=-w*.75*m;B.br.rx=-v*.7*m;B.fr.rx=w*.75*m;B.bl.rx=v*.7*m;B.body.py=abs(w)*.1*m+sin(s.t*1.5)*.025;B.body.rx=-cos(s.w*2)*.03*m;B.body.rz=w*.04*m;B.head.rx=.16+sin(s.t*1.3)*.05;B.head.ry=sin(s.t*.7)*.14;B.jaw.rx=.08+Math.max(0,sin(s.t*2.4))*.08;B.tail.rz=sin(s.t*2.6)*.4;B.tail.rx=-.3*m;
   if(s.a==="wind"||s.a==="raise"){B.body.rx=-.48;B.body.py=.5;B.fl.rx=-1.0;B.fr.rx=-.8;B.fl.py=.75;B.fr.py=.75;B.fl.pz=B.fr.pz=-.25;B.head.rx=-.15;B.jaw.rx=.5;B.bl.rx=.12;B.br.rx=.12}
   if(s.a==="slam"){s.q=36;B.body.rx=.16;B.body.py=-.24;B.head.rx=.3;B.fl.rx=.12;B.fr.rx=.12;B.jaw.rx=.2}
   if(s.a==="gore"){B.body.rx=.12;B.body.py=-.12;B.head.rx=.62;B.head.ry=-.5;B.rig.pz=-.25;B.fl.rx=-.2;B.fr.rx=.25}
   if(s.a==="goreS"){s.q=32;B.head.rx=-.75;B.head.ry=.55;B.body.rx=-.18;B.rig.pz=.4*swing(s.k);B.jaw.rx=.5}
   if(s.a==="lean"){B.body.rx=.14;B.body.py=-.16;B.head.rx=.5;B.rig.pz=-.4+sin(s.t*30)*.03;B.fr.rx=.5+sin(s.t*13)*.55;B.tail.rx=-.9;B.jaw.rx=.35}
   if(s.a==="rush"){s.q=28;const g=s.t*17;B.body.rx=sin(g)*.12+.06;B.body.py=abs(sin(g))*.22;B.fl.rx=-sin(g)*1.15;B.fr.rx=-sin(g+.5)*1.15;B.bl.rx=sin(g+.4)*1.1;B.br.rx=sin(g+.9)*1.1;B.head.rx=.52;B.tail.rx=-1.2}
   if(s.a==="breath"){B.body.rx=-.14;B.head.rx=-.5;B.jaw.rx=.35+.35*s.k;B.body.s=1+.05*s.k}
   if(s.a==="blow"){s.q=22;B.body.rx=.1;B.head.rx=.12+sin(s.t*30)*.03;B.jaw.rx=.8;B.rig.pz=-.12}
   if(s.a==="kickW"){B.body.rx=.16;B.head.rx=.3;B.bl.rx=-.4;B.br.rx=-.4;B.body.py=-.1}
   if(s.a==="kick"){s.q=30;B.body.rx=.42;B.body.py=.2;B.bl.rx=1.7;B.br.rx=1.5;B.bl.py=B.br.py=.6;B.tail.rx=-1.4}
   if(s.a==="cast"){B.body.rx=-.2;B.head.rx=-.7;B.jaw.rx=.6+sin(s.t*14)*.08;B.fl.rx=-.2;B.tail.rx=-.7;B.body.rz=sin(s.t*2.4)*.05}
   if(s.a==="stagger"){B.body.py=-.6;B.body.rz=sin(s.t*2.4)*.1;B.fl.rx=-1;B.fr.rx=-1;B.bl.rx=.9;B.br.rx=.9;B.fl.py=B.fr.py=B.bl.py=B.br.py=-.32;B.head.rx=.6;B.head.rz=sin(s.t*3)*.16;B.jaw.rx=.35}}
const bullMD=(h,scale,rim,chip,P,white)=>({h,scale,step:1.05/scale,boss:true,die:"boss",rim,chip,bones:()=>bullBones(P,white),sock:{weapon:["head",[0,.4,.6]],head:["head",[0,0,.4]],mouth:["head",[0,-.4,1.1]]},pose:bullPose});
MD.bull2=bullMD(3.2,1,"#ffb070","iron",{hide:BL.hide,hideD:BL.hideD,mane:"#6b3a2c",maneD:"#2b1d22",hoof:"#24202a",horn:BL.horn,trim:BL.gold,muz:"#8a6a60",eye:BL.eye,mark:BL.hideD},false);
MD.bull3=bullMD(4.9,1.55,"#fff0d8","fur",{hide:"#f3eee4",hideD:"#b7b8c4",mane:"#ffffff",maneD:"#c9ccd8",hoof:"#3a3d49",horn:"#5e646f",trim:"#b98f45",muz:"#d9b8ac",eye:"#fff3b0",mark:"#8fa3c4"},true);

/* Yellow Brows: a runaway chime boy in stolen robes. The eyebrows arrive first */
MD.brows={h:3.5,scale:1.08,step:1.9,boss:true,die:"boss",rim:"#ffe9a8",chip:"gold",bones:()=>({
  legL:{at:[-.3,.78,0],parts:ybLeg()},legR:{at:[.3,.78,0],parts:ybLeg()},
  body:{at:[0,.76,0],parts:[[lat([[.46,-.1],[.62,.06],[.6,.42],[.52,.84],[.24,1.1]],13),"#7b8390",{grad:.45}],...[0,1,2,3].flatMap(j=>around(12,(a,i)=>[tor(.085,.022,4,8),(i+j)%2?"#aeb6c2":"#5c6470",{p:[sin(a+j*.26)*(.63-.035*j),.18+.18*j,cos(a+j*.26)*(.63-.035*j)],r:[0,a+j*.26,0]}])),
    ...path([[-.5,1.0,.06],[-.2,.78,.5],[.24,.46,.6],[.6,.16,.26]],.17,.22,F.gold),...path([[-.5,1.0,-.06],[-.16,.74,-.5],[.3,.4,-.54],[.6,.14,-.2]],.17,.22,F.gold),...path([[-.5,1.0,.1],[-.18,.72,.56],[.27,.4,.66],[.62,.08,.3]],.05,.05,F.lac),[tor(.6,.09,6,16),F.bone,{p:[0,.06,0],r:[PI/2,0,0]}],...[-.1,.08].flatMap(x=>[seg([x,.02,.64],[x*1.8,-.52,.7],.045,.03,F.bone),[con(.1,.24,7),F.cin,{p:[x*1.9,-.6,.7]}]]),
    ...around(9,(a,i)=>abs(NB.wrap(a))<.4?[box(.01,.01,.01),F.gold]:[px(box(.38,.66,.07),-.24),i%2?F.gold:F.goldD,{p:[sin(a)*.62,-.3,cos(a)*.58],r:[0,a,0],grad:.5}]),...around(9,(a,i)=>abs(NB.wrap(a))<.4?[box(.01,.01,.01),F.gold]:[px(box(.38,.08,.09),-.24),F.lac,{p:[sin(a)*.71,-.61,cos(a)*.67],r:[0,a,0]}])]},
  head:{in:"body",at:[0,1.42,.08],parts:[[sph(.52,12,9),F.skin,{s:[1.04,.95,.98]}],[sph(.2,8,6),"#f0b79a",{p:[-.32,-.12,.33],s:[1,.8,.6]}],[sph(.2,8,6),"#f0b79a",{p:[.32,-.12,.33],s:[1,.8,.6]}],[con(.1,.3,6),"#d9705a",{p:[0,.0,.54],r:[.5,0,0]}],[sph(.1,7,5),"#d9705a",{p:[0,-.1,.55]}],
    [box(.5,.19,.12),F.lacD,{p:[0,-.27,.44],r:[.12,0,0]}],...[-.19,-.095,0,.095,.19].flatMap(x=>[[con(.042,.1,4),F.paper,{p:[x,-.22,.5],r:[PI,0,0]}],[con(.042,.1,4),F.paper,{p:[x+.03,-.33,.49]}]]),...[-1,1].flatMap(q=>[[sph(.12,9,7),"#ffffff",{p:[q*.2,.06,.42]}],[sph(.06,6,5),F.cin,{p:[q*.19,.05,.53],glow:1.8}],[sph(.12,7,5),F.skin,{p:[q*.54,-.04,0],s:[.5,1.4,.9]}],[tor(.08,.025,4,9),F.gold,{p:[q*.57,-.26,.02]}]]),
    [sph(.54,11,7),F.ink,{p:[0,.12,-.1],s:[1.02,.92,.98]}],[tor(.53,.045,5,20),F.goldL,{p:[0,.2,-.02],r:[PI/2-.12,0,0]}],...[[-.34,.44,.1,.5],[.36,.42,.06,-.5],[-.1,.62,-.02,.12],[.16,.6,-.14,-.2],[-.46,.24,-.24,.95],[.48,.22,-.2,-.95],[0,.5,-.4,0],[-.24,.5,-.34,.4]].map(([x,y,z,r],i)=>[con(.15,.46,5),i%2?"#2a232b":F.ink,{p:[x,y,z],r:[z<-.2?-.7:.1,0,r]}])]},
  brL:{in:"head",at:[-.1,.2,.5],parts:brow(-1)},brR:{in:"head",at:[.1,.2,.5],parts:brow(1)},
  armL:{in:"body",at:[-.6,.88,.02],parts:ybArm(-1)},armR:{in:"body",at:[.6,.88,.02],parts:ybArm(1)},
  club:{in:"armR",at:[.02,-.82,.16],parts:[seg([0,-.42,0],[0,.32,0],.06,.07,F.lacD,{},8),[tor(.1,.035,5,10),F.gold,{p:[0,.32,0],r:[PI/2,0,0]}],[lat([[.09,.32],[.19,.5],[.25,1.0],[.24,1.4],[.14,1.58],[0,1.62]],11),F.iron,{grad:.3}],...[0,1,2,3].flatMap(j=>around(7,a=>{const y=.62+.24*j,r=.2+.05*Math.min(1,j*.7);return[px(con(.055,.2,5),PI/2),F.bone,{p:[sin(a+j*.45)*(r+.08),y,cos(a+j*.45)*(r+.08)],r:[0,a+j*.45,0]}]})),[con(.06,.2,5),F.bone,{p:[0,1.7,0]}],[sph(.09,7,5),F.gold,{p:[0,-.46,0]}]]},
  sack:{in:"armL",at:[-.04,-.84,.16],parts:[[sph(.46,11,8),F.hemp,{p:[-.08,-.62,-.12],s:[1,1.1,.95],grad:.45}],[con(.24,.44,9),F.hemp,{p:[-.03,-.14,-.02]}],[tor(.12,.04,5,10),F.lac,{p:[0,-.06,0],r:[PI/2,0,0]}],...around(7,a=>[px(pet(.2,.13,.04),.6),F.hempD,{p:[sin(a)*.06,-.02,cos(a)*.06],r:[0,a,0]}]),[box(.24,.24,.05),F.hempD,{p:[-.06,-.58,.3],r:[.1,0,.2]}],[box(.16,.18,.05),F.azuD,{p:[.2,-.78,.22],r:[.1,.5,-.2]}]]},
  maw:{in:"armL",at:[0,-.9,.3],hide:true,parts:[[tor(.8,.16,7,20),F.hemp,{p:[0,0,.1]}],[lat([[.8,0],[.95,.4],[.7,.9],[.2,1.1],[0,1.12]],14),F.hempD,{r:[-PI/2,0,0]}],[cyl(.72,.72,.04,20),"#0a0710",{p:[0,0,.06],r:[PI/2,0,0],grad:0}],[tor(.55,.03,5,20),E.yin,{p:[0,0,.1],glow:1.6}],[tor(.32,.03,5,18),E.yin,{p:[0,0,.1],glow:2}],[sph(.09,7,5),"#f1e8ff",{p:[0,0,.1],glow:3}]]},
  cymB:{in:"body",at:[0,.62,-.6],parts:[...grp(cymbal(.62,1),[-.14,0,0],[0,-PI/2-.32,0]),...grp(cymbal(.62,-1),[.36,.1,-.06],[0,PI/2-.3,0])]},
  halo:{in:"body",at:[0,1.62,-.52],parts:[seg([0,-1.0,.1],[0,.0,0],.05,.05,F.mudD),[cyl(1.02,1.02,.07,26),F.lac,{r:[PI/2,0,0],grad:.15}],[tor(1.02,.07,6,30),F.gold,{glow:.35}],[tor(.74,.03,5,26),F.goldL,{p:[0,0,.04],glow:.5}],...around(18,(a,i)=>[pz(con(.09,.36,4),-a),i%2?F.goldL:F.cin,{p:[sin(a)*1.2,cos(a)*1.2,0],s:[1,1,.5],glow:.3}]),...[[-.5,.55,.24],[.62,-.3,.2],[.25,.8,.16]].map(([x,y,r])=>[cyl(r,r,.02,7),F.mudD,{p:[x,y,.04],r:[PI/2,0,0]}])]}}),
 sock:{weapon:["club",[0,1.2,0]],head:["head",[0,-.1,.4]],maw:["maw",[0,0,.2]]},
 pose(B,s,e){const w=walk(B,s,.8),p3=e.phase>=3;B.body.rx=.06+.12*s.mv;B.body.ry=-.12+w*.1;B.body.rz=sin(s.w)*.07*s.mv;B.body.py=abs(sin(s.t*2.2))*.03;B.head.ry=.1+sin(s.t*.9)*.12;B.head.rx=.03+sin(s.t*2.2)*.04;B.head.rz=sin(s.t*1.1)*.07;const j=sin(s.t*2.2);B.brL.rz=.1*j;B.brR.rz=-.1*j;B.halo.rz=s.t*(p3?1.4:.25);B.halo.spin=1;B.halo.s=p3?1.15+sin(s.t*4)*.04:1;B.maw.s=.01;B.sack.rx=.5+sin(s.t*1.6)*.08+.3*s.mv;B.sack.rz=w*.15;
   B.armR.rx=-.6-w*.3;B.armR.rz=.3;B.club.rx=.6;B.club.rz=-.35;B.armL.rx=-.45+w*.4;B.armL.rz=-.32;
   if(s.a==="wind"){B.body.ry=-1;B.armR.rx=-2.2;B.armR.rz=.95;B.club.rx=1.2;B.club.rz=0;B.armL.rx=-1.4;B.head.ry=.8;B.brL.rz=-.3;B.brR.rz=.3}
   if(s.a==="strike"){s.q=32;B.body.ry=1;B.body.rx=.32;B.armR.rx=-1.4;B.armR.rz=-.45;B.club.rx=2.7;B.club.rz=0;B.armL.rx=.3;B.legL.rx=-.6;B.legR.rx=.5;B.rig.pz=.25*swing(s.k)}
   if(s.a==="wind2"){B.body.ry=1.05;B.armR.rx=-1.4;B.armR.rz=-1.1;B.club.rx=2.3;B.club.rz=0;B.head.ry=-.8}
   if(s.a==="strike2"){s.q=32;B.body.ry=-1;B.body.rx=.3;B.armR.rx=-1.45;B.armR.rz=1.1;B.club.rx=2.7;B.club.rz=0;B.legR.rx=-.6;B.legL.rx=.5}
   if(s.a==="raise"){B.body.rx=-.26;B.body.ry=0;B.head.ry=0;B.armR.rx=-3;B.armR.rz=-.05;B.armL.rx=-2.7;B.armL.rz=-.2;B.club.rx=2.8;B.club.rz=0;B.sack.rx=1.8;B.head.rx=-.2;B.brL.rz=.35;B.brR.rz=-.35;B.rig.py+=.1}
   if(s.a==="slam"){s.q=36;B.body.rx=.72;B.body.ry=0;B.armR.rx=-1.2;B.armR.rz=-.15;B.armL.rx=-.8;B.club.rx=2.3;B.club.rz=0;B.rig.py-=.15;B.legL.rx=-.8;B.legR.rx=.6;B.brL.rz=-.35;B.brR.rz=.35}
   if(s.a==="leap"){s.q=20;B.rig.py+=sin(Math.min(1,s.k)*PI)*2.6;B.body.rx=.1+s.k*.45;B.armR.rx=-3;B.armL.rx=-1.8;B.armL.rz=-.9;B.club.rx=2.6-s.k*.8;B.club.rz=0;B.legL.rx=-1.1;B.legR.rx=-.4;B.sack.rx=1.4}
   if(s.a==="clap"){B.body.rx=-.12;B.body.ry=0;B.head.ry=0;B.armL.rx=-1.6;B.armR.rx=-1.6;B.armL.rz=-1.15;B.armR.rz=1.15;B.club.rx=1.4;B.sack.rx=1.6;B.cymB.s=1.1+sin(s.t*20)*.06;B.head.rx=-.12}
   if(s.a==="clapS"){s.q=36;B.body.rx=.3;B.body.ry=0;B.armL.rx=-1.6;B.armR.rx=-1.6;B.armL.rz=.35;B.armR.rz=-.35;B.club.rx=1.5;B.sack.rx=1.6;B.cymB.s=.02}
   if(s.a==="cast"){B.body.rx=-.24;B.body.ry=.55;B.head.ry=-.45;B.head.rx=-.1;B.armL.rx=-1.55;B.armL.rz=-.05;B.sack.s=.02;B.maw.s=(.5+.95*Math.min(1,s.el/1))*(1+sin(s.t*12)*.04);B.maw.rx=1.55;B.maw.rz=s.t*3;B.maw.spin=1;B.armR.rx=.4;B.armR.rz=.8;B.club.rx=1;B.brL.rz=.4+sin(s.t*20)*.05;B.brR.rz=-.4-sin(s.t*20)*.05;B.rig.pz=-.1}
   if(s.a==="stagger"){B.body.rx=.5;B.body.ry=0;B.head.rx=.35;B.head.ry=0;B.head.rz=sin(s.t*3)*.2;B.rig.py-=.35;B.legL.rx=-1.2;B.legR.rx=.8;B.armL.rx=-1;B.armL.rz=.35;B.armR.rx=-.6;B.club.rx=1;B.brL.rz=-.6;B.brR.rz=.6;B.halo.rx=-.4}}};
function brow(q){return[...path([[0,0,0],[q*.26,.12,.05],[q*.6,.32,-.02],[q*.96,.68,-.18],[q*1.04,1.02,-.36]],.12,.03,"#ffc928",{glow:.35,grad:.1},7),...path([[q*.2,.06,.02],[q*.56,.14,-.02],[q*.92,.36,-.14]],.08,.02,"#e8a51c",{glow:.25,grad:.1},6),...path([[q*.4,.24,.0],[q*.62,.54,-.1],[q*.7,.84,-.24]],.07,.02,"#ffd95a",{glow:.35,grad:.1},6)]}
function ybLeg(){return[seg([0,.05,0],[0,-.36,.03],.25,.2,F.lacD),[tor(.2,.05,5,10),F.gold,{p:[0,-.32,.03],r:[PI/2,0,0]}],seg([0,-.32,.03],[0,-.62,0],.18,.16,F.ink),[box(.34,.17,.56),F.ink,{p:[0,-.68,.09]}],[con(.12,.26,5),F.ink,{p:[0,-.62,.42],r:[.7,0,0]}]]}
function ybArm(q){return[seg([0,.05,0],[q*.05,-.38,.03],.24,.19,"#7b8390"),seg([q*.05,-.34,.03],[0,-.7,.12],.17,.14,F.skin),[tor(.17,.05,5,10),F.gold,{p:[q*.01,-.62,.1],r:[PI/2-.2,0,0]}],...[0,1].map(i=>[tor(.2-.02*i,.03,4,9),"#aeb6c2",{p:[q*.03,-.14-.14*i,.02],r:[PI/2,0,0]}]),[sph(.17,8,6),F.skin,{p:[0,-.8,.15]}]]}

/* props of the last boss: the pair that shuts on you, and the single disc he throws */
const shellHalf=q=>grp([[lat([[2.25,0],[2.2,.14],[1.9,.62],[1.35,1.05],[.8,1.22],[.7,1.5],[.3,1.62],[0,1.64]],26),F.brass,{grad:.1}],[tor(2.23,.07,6,32),F.goldL,{r:[PI/2,0,0],glow:.35}],[tor(1.72,.035,5,28),F.brassD,{p:[0,.78,0],r:[PI/2,0,0]}],[tor(1.2,.035,5,24),F.brassD,{p:[0,1.12,0],r:[PI/2,0,0]}],[sph(.16,8,6),F.cin,{p:[0,1.72,0]}]],[0,0,0],[0,0,q*PI/2]);
MD.trapcym={h:3.2,step:1,trans:true,die:"shatter",rim:"#fff0c0",chip:"gold",bones:()=>({l:{at:[-.02,1.2,0],parts:shellHalf(1)},r:{at:[.02,1.2,0],parts:shellHalf(-1)}}),
 pose(B,s){B.l.px=-2.6;B.r.px=2.6;B.l.rz=.3;B.r.rz=-.3;s.q=9;
   if(s.a==="wind"){const j=sin(s.t*34)*.05*s.k;B.l.px=-2.6-.7*s.k;B.r.px=2.6+.7*s.k;B.l.rz=.45+j;B.r.rz=-.45-j;B.rig.py+=.25*s.k}
   if(s.a==="shut"){s.q=34;const j=sin(s.t*70)*.05*Math.max(0,1-s.el*2.5);B.l.px=0;B.r.px=0;B.l.rz=j;B.r.rz=j}
   if(s.a==="open"){s.q=10;B.l.px=-1.9;B.r.px=1.9;B.l.rz=.9;B.r.rz=-.9;B.rig.py-=.6}}};
MD.flycym={h:.6,step:1,die:"fade",rim:"#fff0c0",chip:"gold",bones:()=>({d:{at:[0,.95,0],parts:grp(cymbal(.78,1),[0,0,0],[0,0,-PI/2])}}),pose(B,s){B.d.ry=s.t*22;B.d.ryRaw=1;B.d.rz=sin(s.t*9)*.12}};
/* ================= chips: scales, shell, fur, clay, gold leaf knocked off by blows. One instanced mesh ================= */
const CK={ /* size x,y,z; gravity; air drag; flutter; colours */
 scale:{s:[.17,.05,.17],g:15,d:1.4,f:1.2,c:[W.koi,W.white,W.gold]}, shell:{s:[.19,.07,.13],g:19,d:.8,f:.3,c:[W.pr,W.prL,W.prD]}, fur:{s:[.05,.05,.24],g:7,d:3.6,f:3,c:[E.soot,E.ash,E.ember]}, feather:{s:[.08,.025,.36],g:5,d:4,f:4,c:[E.crow,E.crowL,E.cin]},
 clay:{s:[.2,.17,.17],g:23,d:.4,f:0,c:[E.clay,E.clayD,E.bronL]}, petal:{s:[.13,.03,.18],g:5,d:3.8,f:4,c:[E.cream,E.fox,E.vio]}, gold:{s:[.16,.025,.12],g:8,d:2.6,f:3,c:[F.goldL,F.gold,F.mud]}, iron:{s:[.19,.07,.14],g:22,d:.5,f:0,c:[BL.iron,BL.ironL,BL.gold]}};
const CN=240,cp=new Float32Array(CN*14),cq=new Uint8Array(CN);let ci=0,cAlive=0,cMesh=null;
const cM=new T.Matrix4(),cQ=new T.Quaternion(),cE=new T.Euler(),cP=new T.Vector3(),cS=new T.Vector3(),cols={},colOf=c=>cols[c]||(cols[c]=new T.Color(c));
const chipMesh=()=>{if(cMesh)return cMesh;cMesh=new T.InstancedMesh(NB.mergeParts([[cyl(.5,.42,1,6),"#ffffff",{grad:.25}]]),NB.paint({rough:.6}),CN);cMesh.frustumCulled=false;cMesh.castShadow=false;cMesh.receiveShadow=true;cMesh.material.userData.u.rim.value=.7;const w=new T.Color(1,1,1);cM.makeScale(0,0,0);for(let i=0;i<CN;i++){cMesh.setMatrixAt(i,cM);cMesh.setColorAt(i,w)}cMesh.userData.noInk=true;NB.scene.add(cMesh);return cMesh};
/* kind, position, main direction, half spread, count, speed, lift, scale, colours */
const chips=(kind,x,y,z,ang,spread,n,sp,up,sc=1,cc)=>{const K=CK[kind]||CK.scale,m=chipMesh(),q=NB.save.options.quality;if(q==="low")n*=.4;else if(q==="medium")n*=.7;n=Math.floor(n+Math.random());const pal=cc||K.c;
  for(;n>0;n--){const i=ci=(ci+1)%CN,o=i*14,a=ang+rand(-spread,spread),v=sp*rand(.45,1.15);cp[o]=x+rand(-.15,.15);cp[o+1]=y+rand(-.2,.2);cp[o+2]=z+rand(-.15,.15);cp[o+3]=sin(a)*v;cp[o+4]=up*rand(.5,1.2);cp[o+5]=cos(a)*v;cp[o+6]=rand(6);cp[o+7]=rand(6);cp[o+8]=rand(-14,14);cp[o+9]=rand(-14,14);cp[o+10]=0;cp[o+11]=rand(.7,1.25);cp[o+12]=sc*rand(.7,1.35);cp[o+13]=rand(6);
    cq[i]=1+Object.keys(CK).indexOf(CK[kind]?kind:"scale");m.setColorAt(i,colOf(pal[Math.floor(Math.random()*pal.length)]))}
  m.instanceColor.needsUpdate=true;cAlive=1};
const CKL=Object.values(CK);
const chipStep=dt=>{if(!cAlive)return;const m=cMesh;let any=0;for(let i=0;i<CN;i++){if(!cq[i])continue;const K=CKL[cq[i]-1],o=i*14,t=cp[o+10]+=dt,L=cp[o+11];
    if(t>=L){cq[i]=0;cM.makeScale(0,0,0);m.setMatrixAt(i,cM);any=1;continue}any=1;const dr=Math.exp(-K.d*dt);cp[o+3]*=dr;cp[o+5]*=dr;cp[o+4]=cp[o+4]*Math.exp(-K.d*.35*dt)-K.g*dt;
    if(K.f){const w=t*7+cp[o+13];cp[o]+=sin(w)*K.f*.25*dt;cp[o+2]+=cos(w*.8)*K.f*.25*dt}
    cp[o]+=cp[o+3]*dt;cp[o+1]+=cp[o+4]*dt;cp[o+2]+=cp[o+5]*dt;if(cp[o+1]<.05){cp[o+1]=.05;if(cp[o+4]<-3){cp[o+4]*=-.35;cp[o+8]*=.5;cp[o+9]*=.5}else{cp[o+4]=0;cp[o+3]*=.8;cp[o+5]*=.8;cp[o+8]=cp[o+9]=0}}
    cp[o+6]+=cp[o+8]*dt;cp[o+7]+=cp[o+9]*dt;const k=cp[o+12]*Math.min(1,(L-t)*4);cM.compose(cP.set(cp[o],cp[o+1],cp[o+2]),cQ.setFromEuler(cE.set(cp[o+6],cp[o+7],0)),cS.set(K.s[0]*k,K.s[1]*k,K.s[2]*k));m.setMatrixAt(i,cM)}
  m.instanceMatrix.needsUpdate=true;cAlive=any;m.visible=!!any};
const chipClear=()=>{if(!cMesh)return;cM.makeScale(0,0,0);for(let i=0;i<CN;i++){cq[i]=0;cMesh.setMatrixAt(i,cM)}cMesh.instanceMatrix.needsUpdate=true;cAlive=0;cMesh.visible=false};
const CC={carpguard:[W.koi,W.white,W.blue],prawnspear:[W.pr,W.prL,W.prD],clam:[W.sh,W.shL,W.shD],matron:[W.olive,W.lac,W.pearl],furnace:[E.clay,E.clayL,E.bronL],vixen:[E.cream,E.fox,E.vio],foxfire:[E.yin,E.cream,"#8d6be0"],apsara:["#f4a9b4",F.cin,F.mal],answers:["#f0862c","#ffb347",W.white],bull3:["#ffffff","#b7b8c4","#8f959e"]};

/* ================= model runtime ================= */
const built={},mats=[],ICE=new T.Color("#a9e4ff"),WHITE=new T.Color(1,1,1),FLASH=new T.Color(1,.95,.86),FLASHC=new T.Color(1,.86,.55),HOTRIM=new T.Color("#ff6a3a"),tmpC=new T.Color();
/* a blow shows at once, also in a picture that stands still: how far the body leans (rad) and how white it flashes, by the weight of the blow. trembling: the struck bodies, for as long as the world stops */
const LEAN=[.05,.17,.24,.36,.46,.54,.6],POP=[0,.7,.8,1,1,1,1],FLASHW=new T.Color(1.45,1.42,1.36),trembling=[];let heldT=-1;
NB.on("frame",dt=>{const still=NB.time===heldT&&NB.live();heldT=NB.time;if(!trembling.length)return;if(!still){for(let i=trembling.length-1;i>=0;i--)if(trembling[i].struck!==NB.time)trembling.splice(i,1);return}for(const m of trembling)m.tremble(dt)});
for(const k of["bull1","bull2","bull3"])MD[k].region=1;MD.trapcym.region=MD.flycym.region=2;
function geoOf(id){
  if(built[id])return built[id];const d=MD[id],b=d.bones(),o=[];
  for(const n in b){const q=b[n],g=NB.mergeParts(q.parts);for(const p of q.parts)p[0].dispose();g.userData.shared=true;g.computeBoundingSphere();o.push({n,at:q.at,in:q.in,geo:g,hide:q.hide})}
  return built[id]=o;
}
const takeMat=()=>mats.pop()||NB.paint({rough:.78});
function giveMat(m){const u=m.userData.u;u.flash.value=u.dissolve.value=0;u.flashCol.value.set(1,1,1);u.tint.value.set(1,1,1);if(mats.length<24&&!m.transparent)mats.push(m);else m.dispose()}
NB.models.foe=id=>{
  const key=MD[id]?id:TYPES[id]&&TYPES[id].model||"carpguard",d=MD[key],parts=geoOf(key),mat=d.trans?NB.paint({transparent:true,opacity:1,double:true,rough:.45}):takeMat(),u=mat.userData.u,root=new T.Group(),jolt=new T.Group(),rig=new T.Group(),B={},L=[],inks=[];
  root.add(jolt);jolt.add(rig);const region=TYPES[id]?TYPES[id].region:d.region||0,rimC=new T.Color(d.rim||"#bfe4ff");u.rimCol.value.copy(rimC);u.rim.value=.55;u.flashCol.value.set(1,1,1);
  const bone=(o,at)=>{const b={o,x:at[0],y:at[1],z:at[2],rx:0,ry:0,rz:0,px:0,py:0,pz:0,s:1,ryRaw:0,spin:0};L.push(b);return b};
  B.rig=bone(rig,[0,0,0]);
  for(const p of parts){const m=new T.Mesh(p.geo,mat);m.castShadow=true;m.receiveShadow=true;m.position.fromArray(p.at);if(p.hide)m.scale.setScalar(.01);(p.in?B[p.in].o:rig).add(m);B[p.n]=bone(m,p.at)}
  if(d.scale)root.scale.setScalar(d.scale);NB.outline(rig,d.boss?.03:.024);rig.traverse(m=>{if(m.userData.ink)inks.push(m)});
  const s={t:rand(9),w:rand(6),mv:0,a:"idle",k:0,el:0,dur:1,loop:true,q:12},J={x:0,z:0,vx:0,vz:0,y:0,vy:0,t:0,vt:0,sq:0},wt=d.boss?2.6:d.h>2.6||key==="clam"?1.7:1;
  let hitch=0,fk=0,fc=false,fh=0,fp=0,ft=-9,qa=0,qw=0,qs=1,fl=null,air=0,down=0,downD=.3,whirl=0,roll=0;
  const M={root,rig,B,s,h:d.h,mat,elite:null,born:1,bornDur:0,chip:d.chip||"scale",cc:CC[key]||null,weight:wt,
    play(a,o={}){s.a=a;s.el=0;s.k=0;s.dur=o.dur||.4;s.loop=!!o.loop;s.hold=!!o.hold},
    /* appear: 0..1 over sec */
    appear(sec){M.born=0;M.bornDur=sec},
    setElite(col,scale){M.elite=new T.Color(col);rimC.copy(M.elite);root.scale.setScalar(scale||1.28)},
    /* a blow: `a` is the push direction in the model's own space, k about .3 (tap) to 1.6 (monster) */
    hit(a,k,crit,w=1){const v=k*(crit?13.5:11)/wt,ca=cos(a),sa=sin(a),want=LEAN[w]*(crit?1.2:1)/wt,has=J.x*ca-J.z*sa;if(has<want){J.x+=ca*(want-has);J.z-=sa*(want-has)}J.vx=clamp(J.vx+cos(a)*v,-15,15);J.vz=clamp(J.vz-sin(a)*v,-15,15);J.vt+=rand(-1,1)*(crit?7:2.4)*k/wt;J.sq=Math.max(J.sq,Math.min(.2,(crit?.15:.07)*k/wt));if(crit&&wt<2&&J.y<=0)J.vy=2.9*Math.min(1.2,k)/wt;hitch=Math.max(hitch,Math.min(.085,(crit?.07:.035)*k));fk=crit?.5:.32;if(d.boss)fk*=.5;fc=crit;
      if(POP[w]&&NB.time-ft>.13){ft=NB.time;fh=.04;fp=POP[w]*(d.boss?.5:1);u.flash.value=fp;u.flashCol.value.copy(FLASHW)}qa=a;qw=(.03+.018*w)/wt;jolt.rotation.set(J.x,J.t,J.z);jolt.position.set(-J.z*d.h*.2,J.y,J.x*d.h*.2);M.struck=NB.time;if(trembling.length<16&&!trembling.includes(M))trembling.push(M)},
    /* the world stands still for a blow: the struck body shakes along the line of the blow, the white goes after two pictures */
    tremble(dt){fh-=dt;if(fh<=0&&u.flash.value>fk)u.flash.value=fk;qs=-qs;const q=qs*qw;jolt.position.set(-J.z*d.h*.2+sin(qa)*q,J.y,J.x*d.h*.2+cos(qa)*q)},
    /* struck while it hangs in the air: it turns over. Landing: flat on the ground for a moment, then up */
    knockAir(k){whirl=clamp(whirl+rand(5,9)*k*(chance(.5)?1:-1)/wt,-13,13)},
    land(sec){down=downD=sec;J.sq=Math.max(J.sq,.2/wt);whirl=0;roll=NB.wrap(roll)},
    /* death throw in world space, from height y */
    fling(vx,vz,vy,face,y=0,big=false){air=down=0;fl={vx,vz,vy,y,n:0,a:NB.wrap(Math.atan2(vx,vz)-face),big,l0:Math.min(1,hyp(J.x,J.z)),tw:rand(-1,1),land:-1}},
    update(dt,e){
      let td=dt,frz=false,chl=false,stn=false,still=null;const st=e.statuses;
      if(st)for(let i=0;i<st.length;i++){const q=st[i].id;if(q==="freeze")frz=true;else if(q==="chill")chl=true;else if(st[i].def.still)still=st[i].def.still;/* held like a statue, in the colour of the spell */else if(st[i].def.stun)stn=true}
      if(hitch>0){hitch-=dt;td=0}if(frz||still)td=0;else if(chl)td*=.7;
      s.t+=td;s.el+=td;s.k=Math.min(1,s.el/s.dur);if(!s.loop&&!s.hold&&s.el>=s.dur&&s.a!=="idle"&&e.alive!==false){s.a="idle";s.loop=true}
      const mv=e.moving||0;s.mv=damp(s.mv,Math.min(1.15,mv/(e.speed||4)*1.1),10,td);s.w+=td*(mv*d.step*.9);
      for(let i=0;i<L.length;i++){const b=L[i];b.rx=b.ry=b.rz=b.px=b.py=b.pz=0;b.s=1;b.ryRaw=0;b.spin=0}
      s.q=s.a==="idle"?11:14;d.pose(B,s,e);
      /* in the air: on its back, arms and legs loose; a heavy one only tips over. On the ground again it needs a moment to get up */
      const up=e.air&&e.alive!==false;air=up?Math.min(1,air+td*7):Math.max(0,air-td*(down>0?0:9));if(down>0&&!up)down=Math.max(0,down-td);
      if(up||air>0||down>0){const g=up?air:down>0?Math.min(1,down/downD*1.6):air,th=-(wt>1?.62:1.35)*g,c=d.h*.5,ln=sin(Math.min(1.57,-th));roll+=whirl*td;if(!up)roll*=Math.exp(-12*td);
        B.rig.rx=th;B.rig.ry=roll;B.rig.py=c*(1-cos(th))-(up?0:(c-Math.min(c*.6,.34))*ln);B.rig.pz=-c*sin(th);if(!up&&down<=0)air=Math.max(0,air-td*4);
        if(B.head)B.head.rx=-.35*g;if(B.armL){B.armL.rx=-1.9*g;B.armR.rx=-1.7*g;B.armL.rz=-.7*g;B.armR.rz=.7*g}if(B.legL){B.legL.rx=(-.75+sin(s.t*13)*.25)*g;B.legR.rx=(-.35-sin(s.t*13)*.25)*g}s.q=26}
      else if(e.tired>0){/* bent over and panting */const p=sin(s.t*7.5),g=Math.min(1,e.tired*3);B.rig.rx=(.3+p*.035)*g;B.rig.py=-(.05-p*.02)*d.h*.5*g;if(B.head)B.head.rx+=(.42-p*.12)*g;if(B.armL){B.armL.rx=(.12+p*.05)*g;B.armR.rx=(.12+p*.05)*g;B.armL.rz=-.05;B.armR.rz=.05}}
      else if(stn&&!d.boss){B.rig.rz=sin(s.t*9)*.09;B.rig.rx=.12;if(B.head)B.head.rx+=.4}
      /* recoil: a spring on the whole body, plus a snap of head and arms. Runs on real time so a hitch still shows the lean */
      const jd=dt>.02?.02:dt;J.vx+=(-210*J.x-15*J.vx)*jd;J.x+=J.vx*jd;J.vz+=(-210*J.z-15*J.vz)*jd;J.z+=J.vz*jd;J.vt+=(-150*J.t-13*J.vt)*jd;J.t+=J.vt*jd;J.sq*=Math.exp(-11*jd);if(J.y>0||J.vy>0){J.vy-=24*jd;J.y+=J.vy*jd;if(J.y<=0){J.y=J.vy=0;J.sq=Math.max(J.sq,.09)}}
      const jl=abs(J.x)+abs(J.z);if(jl>.03&&e.alive!==false){if(B.head){B.head.rx+=J.x*1.1;B.head.rz+=J.z*1.1}if(B.armL){B.armL.rz-=jl*.9;B.armR.rz+=jl*.9}if(jl>.08&&s.q<22)s.q=22}
      /* birth: out of the water, up from ash, down on cut strings */
      let dis=0;
      if(M.born<1){M.born=Math.min(1,M.born+dt/M.bornDur);const k=M.born,o=1-(1-k)*(1-k);dis=Math.max(0,.95-k*1.25);const bw=d.born||kg(region).born;if(bw==="rise")B.rig.py-=(1-o)*d.h*.75;else if(bw==="grow")B.rig.s*=.35+.65*o+sin(k*PI)*.12;else B.rig.py+=(1-o)*2.2}
      const dead=e.alive===false;let kd=0,jx=J.x,jz=J.z,jy=J.y;
      if(e.alive===false){const t=e.deadT||0;
        if(d.boss){kd=clamp(t/1.2,0,1);kd=kd*kd*(3-2*kd);B.rig.rx+=.42*kd;B.rig.py-=.35*kd;B.rig.px+=sin(s.t*50)*.05*(1-clamp(t/1.6,0,1));dis=clamp((t-1.1)/1.6,0,1);if(chance(dt*9)&&t<2.4){const y=rand(.6,d.h);NB.fx.burst(e.x+rand(-1,1),y,e.z+rand(-1,1),{school:kg(region).school,n:14,speed:5,size:.22,up:2});chips(M.chip,e.x,y,e.z,rand(TAU),PI,5,4,5,1.3,M.cc)}}
        else{const f=d.die||"fall",big=fl&&fl.big;
          if(fl){fl.vy-=21*dt;fl.y+=fl.vy*dt;if(fl.y<=0){fl.y=0;if(fl.vy<-3&&fl.n<2){fl.n++;fl.vy*=-.32;fl.vx*=.6;fl.vz*=.6;chips(M.chip,e.x,.2,e.z,rand(TAU),PI,big?5:3,3.4,3.6,1,M.cc);if(fl.n===1){fl.land=t;NB.fx.thud(e.x,e.z,.6+e.r*.7,big);if(big){sfx("land",e,{vol:.35,pitch:wt>1?.8:1.1});if(wt>1)NB.render.shake(.22)}}}else{if(fl.land<0)fl.land=t;fl.vy=0;const q=Math.exp(-7*dt);fl.vx*=q;fl.vz*=q}}
            const x0=e.x,z0=e.z;e.x+=fl.vx*dt;e.z+=fl.vz*dt;C.collide(e);if(big&&dt>0&&hyp(e.x-x0,e.z-z0)<hyp(fl.vx,fl.vz)*dt*.45&&hyp(fl.vx,fl.vz)>3){chips(M.chip,e.x,d.h*.4,e.z,fl.a+PI,1.2,8,4,4,1,M.cc);fl.vx*=-.25;fl.vz*=-.25}root.position.set(e.x,(e.y||0)+fl.y,e.z)}
          kd=clamp(t/(big?.24:.3),0,1);kd=kd*(2-kd);
          if(f==="shatter")dis=clamp((t-.14)/.4,0,1);
          else if(f==="fade"&&!big){B.rig.py-=.3*kd;B.rig.s*=1-.45*kd;B.rig.ry=kd*2}
          else{const lean=(f==="crumble"?.55:f==="flat"?(big?2.6:.34):1.42)*(fl?Math.max(kd,fl.l0*.7):kd),a=fl?fl.a:PI;jx=cos(a)*lean;jz=-sin(a)*lean;jy=(f==="flat"&&big?d.h*.5:.17+(big?.1:0))*kd;J.t=fl?fl.tw*(big?1.1:.4)*kd:0;if(f==="crumble")J.sq=.35*kd;if(B.armL&&f==="fall"){B.armL.rx=-2.2;B.armR.rx=-2.2;B.armL.rz=-.8;B.armR.rz=.8}if(B.legL&&big){B.legL.rx=-.9;B.legR.rx=-.5}}
          s.q=24;if(f!=="shatter")dis=fl?clamp((t-(fl.land<0?.8:Math.max(.26,fl.land+.08)))/.36,0,1):clamp((t-.3)/.5,0,1);if(dis>=1)e.deadT=9;/* gone soon after it lies: more foes are coming */if(dis>.02&&dis<.9&&chance(dt*22))chips(M.chip,e.x+rand(-.4,.4),rand(.2,.8),e.z+rand(-.4,.4),rand(TAU),PI,1,1,3.4,.8,M.cc)}}
      jolt.rotation.set(jx,J.t,jz);jolt.position.set(-jz*d.h*(dead?.1:.2),jy,jx*d.h*(dead?.1:.2));jolt.scale.set(1+J.sq*.55,1-J.sq,1+J.sq*.55);
      const k=1-Math.exp(-s.q*(td||0)),g=M.born<1&&M.bornDur?1:k;
      for(let i=0;i<L.length;i++){const b=L[i],o=b.o,r=o.rotation,p=o.position,kk=i?k:Math.max(g,1-Math.exp(-16*dt));
        r.x+=(b.rx-r.x)*kk;if(b.ryRaw)r.y=b.ry;else{if(abs(b.ry-r.y)>PI)r.y=b.ry-(NB.wrap(b.ry-r.y));r.y+=(b.ry-r.y)*kk}if(b.spin)r.z=b.rz;else r.z+=(b.rz-r.z)*kk;p.x+=(b.x+b.px-p.x)*kk;p.y+=(b.y+b.py-p.y)*kk;p.z+=(b.z+b.pz-p.z)*kk;const q=o.scale.x+(b.s-o.scale.x)*kk;o.scale.setScalar(Math.max(.001,q))}
      u.dissolve.value=dis;const vis=dis<.04;if(vis!==M.vis){M.vis=vis;for(const m of inks)m.visible=vis}
      if(d.trans){mat.opacity=damp(mat.opacity,e.op??1,14,dt)}
      fk=Math.max(0,fk-dt*(fc?4.6:4.2));fh-=dt;u.flash.value=fh>0?fp:dead?0:fk;if(fh>0)u.flashCol.value.copy(FLASHW);else if(dis>0)u.flashCol.value.set(kg(region).rim).multiplyScalar(.55);else u.flashCol.value.copy(fc?FLASHC:FLASH);
      /* rim: warms up during a wind up, tinted for elites */
      const wi=!dead&&/^(wind|raise|lean|breath|gore$|spinW|kickW|stamp$|clap$)/.test(s.a)?.4+.6*s.k:0;
      u.rimCol.value.lerpColors(rimC,HOTRIM,wi*.8);u.rim.value=damp(u.rim.value,M.elite?1.9:.55+wi*1.5,12,dt);
      tmpC.copy(WHITE);if(still)tmpC.copy(still);else if(frz)tmpC.copy(ICE).multiplyScalar(1.15);else if(chl)tmpC.lerp(ICE,.5);u.tint.value.lerp(tmpC,.2);
    },
    socket(n,v){v=v||new T.Vector3();const q=d.sock&&d.sock[n];if(q){v.fromArray(q[1]);return B[q[0]].o.localToWorld(v)}v.set(0,n==="ground"?.05:n==="head"?d.h*.9:d.h*.52,n==="ground"?0:.25);return root.localToWorld(v)},
    dispose(){if(root.parent)root.parent.remove(root);giveMat(mat)}};
  return M;
};
/* ================= behaviour kit ================= */
NB.defStatus("guarding",{name:"Guard up",glyph:"shield",school:"radiant",harmful:false,dur:3});
NB.defStatus("offbalance",{name:"Off balance",glyph:"star",school:"radiant",dur:4,mods:{taken:1.3}});
const sfx=(n,e,o)=>NB.audio.sfx(n,Object.assign({x:e?e.x:0},o));
const HERO=()=>NB.hero;
let depth=0,lastRegion=-1,lastAtk=-9,lastFar=-9;
NB.on("roomStart",o=>{const r=o.node.region||0;leg=o.node.leg??[2,5,6,1,7,8,0,4,3][r]??0;if(r!==lastRegion){depth=0;lastRegion=r}else if(/fight|elite|boss/.test(o.node.type))depth++});
NB.on("runStart",()=>{depth=0;lastRegion=-1;lastAtk=lastFar=FAR.busy=-9;camp.hit=-9});
const FS=()=>NB.difficulty&&NB.difficulty.foeSpeed||1;
/* is a spot inside the picture? Worked out from the camera numbers, so it also holds when nothing is drawn. Nobody starts an attack from outside it */
const seen=(x,z,m=.96)=>{const V=NB.render.view;return V.override||V.follow!==HERO()||!V.follow?true:NB.inView(x,z,m,1)};
/* a word above a foe, never more than one a second */
let callT=-9;const callout=(e,text,color,k)=>{if(NB.time-callT<1.2&&NB.time>=callT)return false;callT=NB.time;NB.emit("callout",{ent:e,text,color,k});return true};
/* the hero's habit of standing still: camp.t counts the seconds spent on one spot */
const camp={x:0,z:0,t:0,on:false,hit:-9};
NB.on("damage",e=>{if(e.src&&e.src===HERO()&&e.kind!=="dot"&&e.kind!=="boon"&&e.tgt.team==="foe")camp.hit=NB.time});
const guardDown=e=>{e.guard=0;e.gHits=0;C.cleanse(e,"guarding")};
/* a king's deadly blow: his kind names the attacks and which warning of theirs it is, def.dead={attack id: 0 for the first, 1 for the second ..}. Shapes drawn in the same moment count as one */
const marked=(e,o)=>{const k=e.dk;if(!k||o.aim||!(o.dmg||o.onHit))return false;if(NB.time-k.at>.03){k.n++;k.at=NB.time}if(k.n>k.want)e.dk=null;return k.n===k.want};
const armDead=d=>{if(!d.dead||d.armed)return;d.armed=true;for(const a of d.atk){const g=a.go,w=d.dead[a.id];a.go=function(e,...x){e.dk=w===undefined?null:{want:w,n:-1,at:-9};return g.call(this,e,...x)}}};
const tele=(e,o)=>{if(e.dk&&marked(e,o))o=Object.assign({},o,{deadly:true});const q=C.telegraph(Object.assign({src:e},o,e.quick>1&&o.dur?{dur:o.dur/e.quick}:null));if(q.dmg)q.dmg*=e.pow;
  /* the plain swing of a common foe turns and steps after the hero for the first part of its warning, then it is fixed: a few steps aside are not enough any more, a dash or a blow is */
  if(leg>0&&!e.boss&&!e.elite&&o.shape==="cone"&&o.x===undefined&&o.ang===undefined&&!o.follow){q.follow=e;q.track=true;q.steer=.5}return q};
const boom=(q,o={})=>{NB.fx.explode(q.x,q.z,q.r,{school:q.school,dur:.45});if(o.crack)NB.fx.ground(q.x,q.z,q.r*.9,{school:q.school,dur:2.5});if(o.shake&&HERO()&&NB.dist(q,HERO())<12)NB.render.shake(o.shake);if(o.sfx!==0)sfx(o.sfx||"foeSwing",q)};
const swipe=(q,heavy)=>{NB.fx.slash(q.x,q.z,q.ang,{school:q.school,len:q.len,arc:q.arc,y:1,dir:q.dir||1,heavy:!!heavy})};
const act=(e,dur,steps,o)=>{e.act=Object.assign({t:0,i:0,dur,steps,tok:true,esc:!!(e.now&&e.now.esc)},o);e.fresh=false;if(e.act.tok){if(e.def&&isFar(e))lastFar=NB.time;else lastAtk=NB.time}e.ghost=false;return e.act};
const cancel=e=>{e.act=null;e.ghost=false;e.dk=null;if(e.guard)guardDown(e);for(const q of C.teles.slice())if(q.src===e)C.dropTele(q)};
/* e.quick: how much faster than written a foe strikes. Wind-up, warning, flight of a throw and swing stay in step, because all of them read it */
const steer=(e,dt)=>{for(const q of C.teles)if(q.src===e&&q.steer){if(q.t>=q.dur*q.steer){q.steer=0;q.follow=null;continue}const t=C.foeTarget(e);if(!t)continue;face(e,t,e.def.role==="heavy"?1.8:3.6,dt);const d=NB.dist(e,t)-e.r-t.r;if(d>.5)glide(e,NB.ang(e,t),Math.min(e.def.role==="heavy"?1.6:3.4,d*4),dt)}};
const runAct=(e,dt)=>{const a=e.act;dt*=e.quick||1;a.t+=dt;while(a.i<a.steps.length&&a.t>=a.steps[a.i][0]){const f=a.steps[a.i++][1];f(e,a);if(e.act!==a)return}
  C.halt(e);steer(e,dt);if(a.tick)a.tick(e,a,dt);if(e.act===a&&a.t>=a.dur){e.act=null;e.ghost=false;if(a.tok&&!a.esc&&!e.boss&&isFar(e)&&nearHero())spend(e);e.cd=Math.max(e.cd,rand(e.def.gap[0],e.def.gap[1])*e.hurry*rest(e))}};
const face=(e,t,rate,dt)=>{e.face=NB.turn(e.face,NB.ang(e,t),rate*dt)};
/* move along ang by a fixed speed with collision, for lunges */
const glide=(e,ang,v,dt)=>{if(C.flag(e,"root"))return 0;const x0=e.x,z0=e.z,n=Math.max(1,Math.ceil(v*dt/.3));for(let i=0;i<n;i++){e.x+=sin(ang)*v*dt/n;e.z+=cos(ang)*v*dt/n;C.collide(e)}return hyp(e.x-x0,e.z-z0)};
const inRoom=(x,z,m=1)=>{const r=NB.room,p={x:clamp(x,-r.w/2+m,r.w/2-m),z:clamp(z,-r.d/2+m,r.d/2-m)};if(r.walk&&!C.onFloor(p.x,p.z,m*.6)){const e={x:p.x,z:p.z,r:Math.min(1.2,m)};C.collide(e);p.x=e.x;p.z=e.z}return p};
const wall=(x,z,r)=>{const m=NB.room;if(!m)return false;if(abs(x)>m.w/2-r||abs(z)>m.d/2-r)return true;if(m.walk&&!C.onFloor(x,z,r*.7))return true;for(const o of m.obstacles){if(o.r!==undefined){if(hyp(x-o.x,z-o.z)<o.r+r)return true}else if(abs(x-o.x)<o.hw+r&&abs(z-o.z)<o.hd+r)return true}return false};
const sees=(e,t)=>{for(let i=1;i<6;i++){const k=i/6;if(C.blocked(lerp(e.x,t.x,k),lerp(e.z,t.z,k),.15))return false}return true};
/* walk towards an angle: feels for walls and keeps clear of friends */
const go=(e,ang,k,dt)=>{const lim=Math.max(1,k),H=HERO();/* the straight way to the hero is closed: around the corner */if(H&&abs(NB.wrap(ang-NB.ang(e,H)))<1.2){const w=C.way(e,H.x,H.z);if(w!==null){ang=w;e.dev=0;e.probe=.1}}
  e.probe-=dt;if(e.probe<=0){e.probe=.14;e.dev=0;const l=e.r+.9;if(wall(e.x+sin(ang)*l,e.z+cos(ang)*l,e.r*.8)){for(const q of[.6,1.15,1.75,2.4]){let ok=0;for(const s of[e.side,-e.side])if(!wall(e.x+sin(ang+q*s)*l,e.z+cos(ang+q*s)*l,e.r*.8)){e.dev=q*s;e.side=s;ok=1;break}if(ok)break}}}
  let x=sin(ang+e.dev)*k,z=cos(ang+e.dev)*k;
  for(const o of NB.ents){if(o===e||!o.alive||o.team!==e.team)continue;const dx=e.x-o.x,dz=e.z-o.z,d=hyp(dx,dz)||.01,m=e.r+o.r+.9;if(d<m){const f=(1-d/m)*.9/d;x+=dx*f;z+=dz*f}}
  const l=hyp(x,z);if(l>lim){x*=lim/l;z*=lim/l}e.mvx=damp(e.mvx,x,e.def.accel||9,dt);e.mvz=damp(e.mvz,z,e.def.accel||9,dt);
};
/* attack turns. Close foes and far foes each have their own: two or three swing, one or two shoot, never two heavies at once, never everybody.
   A boss leaves his helpers one opening at a time */
const isFar=e=>e.def.role==="ranged"||e.def.role==="caster";
/* a hero whose basic attack reaches far has less health and no wall to hide behind: fewer shots and fewer blows at the same time */
const farHero=h=>!!(h&&h.abs&&h.abs[0]&&typeof h.abs[0].range==="number"&&h.abs[0].range>5);
/* a close fighter has to walk up to everything. Against him the far foes take turns with a clear pause, stay near, and run out of breath */
const nearHero=()=>{const h=HERO();return!!h&&!farHero(h)};
/* demon kings leave a hero who stands far away and cannot heal himself a longer pause. The later kings hardly pause for one who stands in front of them */
const rest=e=>!e.boss?1:farHero(HERO())?1.5:by([.85,.55,.35]);
const FAR={busy:-9,pause:[2,1.3,.9],keep:[2.8,6.3],breath:[1.8,2.4],floorW:.28,floorCd:2.2,escCd:2.4};
/* may a far foe begin now? others = far foes at work */
const farFree=n=>{if(n<=0)return NB.time-Math.max(FAR.busy,lastFar)>by(FAR.pause);return n<turns(true)&&NB.time-lastFar>.4&&NB.time-lastFar<.85};
const PANT={prawnspear:"Out of spears",firecrow:"Out of arrows",apsara:"Out of petals"};
/* one or two volleys, then three seconds in which it can only pant */
const tire=(e,sec)=>{e.vol=0;e.volMax=chance(.5)?2:3;e.tired=sec||rand(FAR.breath[0],FAR.breath[1]);e.tSaid=false;e.tPuff=.3;e.cd=Math.max(e.cd,.4);if(e.act)cancel(e);e.model.play("idle",{loop:true})};
const spend=e=>{e.vol=(e.vol||0)+1;if(e.vol>=(e.volMax||1))tire(e)};
const pant=(e,dt)=>{e.tired-=dt;C.halt(e);if(!e.tSaid)e.tSaid=callout(e,PANT[e.type]||"Out of breath","#cfe3ea",.95);if((e.tPuff-=dt)<=0){e.tPuff=.62;NB.fx.burst(e.x+sin(e.face)*(e.r+.15),e.h*.72,e.z+cos(e.face)*(e.r+.15),{school:"steel",n:3,speed:1.1,size:.16,up:.8})}};
const turns=far=>{const g=leg/6*2,w=farHero(HERO());return far?(g<1?1:w?3:4):w?(g<1?3:5):g<1?5:10};
/* whoever has just come out of the ground strikes as soon as he can; only the number of blows at the same time counts for him */
const tokenFree=e=>{let n=0,boss=null;const far=isFar(e);for(const o of NB.ents)if(o.alive&&o.team==="foe"&&o.def){if(o.boss)boss=o;if(o!==e&&o.act&&o.act.tok&&!o.boss){if(isFar(o)===far)n++;if(e.def.role==="heavy"&&o.def.role==="heavy")return false}}
  if(boss)return n<by([1,2,3])&&NB.time-Math.max(lastAtk,lastFar)>(boss.act||boss.cast?by([1.3,.8,.5]):.45)&&(!far||!nearHero()||farFree(n));if(e.fresh&&leg>0&&n<turns(far)+(far?1:0))return true;if(far&&nearHero())return farFree(n);return n<turns(far)+(camp.on&&!far?1:0)&&NB.time-(far?lastFar:lastAtk)>(far?.35:.15)*(farHero(HERO())?far?by([5,3.2,2.2]):by([3,2.4,1.8]):far?1:by([2,1.2,.7]))};
const weigh=(e,a)=>(typeof a.w==="function"?a.w(e):a.w||1)*(a.fl&&!e.boss?nearHero()?FAR.floorW:.6:1);
const pickAtk=(e,t,dist)=>{let sum=0;const l=e.def.atk,ok=e.ok||(e.ok=[]);ok.length=0;for(let i=0;i<l.length;i++){const a=l[i];if(e.cds[i]>0||dist<(a.min||0)||dist>(a.max??99)||(a.phase||1)>(e.phase||1)||(a.until&&e.phase>a.until)||(e.boss&&e.lastA===a&&l.length>2)||(e.def.dead&&e.def.dead[a.id]!==undefined&&!C.deadlyFree())||(a.los&&!sees(e,t))||(a.when&&!a.when(e,t,dist)))continue;ok.push(i);sum+=weigh(e,a)}
  let r=rand(sum);for(const i of ok){r-=weigh(e,l[i]);if(r<=0)return i}return ok.length?ok[ok.length-1]:-1};
const cast=(e,name,dur,school,done,o={})=>{e.model.play("cast",{loop:true});sfx("foeCast",e);const au=NB.fx.aura(e,{school,dur,r:e.r+.7})||{};e.au=au;C.startCast(e,{name,dur,school,move:0,handle:{end(){au.end&&au.end()}},onTick:o.tick,onStop(){e.model.play("idle");o.stop&&o.stop(e)},onDone(){e.model.play("strike",{dur:.35});au.end&&au.end();e.cd=Math.max(e.cd,rand(e.def.gap[0],e.def.gap[1]));o.stop&&o.stop(e);done(e)}})};
const shot=(e,ang,o)=>{const q=Object.assign({src:e,x:e.x+sin(ang)*(e.r+.25),z:e.z+cos(ang)*(e.r+.25),y:1.1,ang,speed:9,r:.3,range:17,dmg:10,school:"rime",visual:"orb"},o);q.dmg*=e.pow;return C.shoot(q)};
/* arcing throw: harmless flight that lands when its telegraph does */
const lob=(e,x,z,dur,o={})=>{dur/=e.quick||1;const s=e.model.socket("weapon",new T.Vector3()),d=Math.max(.4,hyp(x-s.x,z-s.z)),y0=s.y||1.5;return C.shoot(Object.assign({src:e,x:s.x,z:s.z,y:y0,ang:Math.atan2(x-s.x,z-s.z),speed:d/dur,range:d,r:.01,pierce:99,ghost:true,dmg:0,onTick(p){const k=Math.min(1,p.trav/p.range);p.y=lerp(y0,.15,k)+sin(k*PI)*(o.high||2.6)}},o))};
const drop=(e,x,z,dur0,o={},dur=dur0/(e.quick||1))=>C.shoot(Object.assign({src:e,x,z,y:15,ang:0,speed:.02,range:.02*dur,r:.01,pierce:99,ghost:true,dmg:0,onTick(p){const k=Math.min(1,p.trav/p.range);p.y=15*(1-k*k)+.3}},o));
const pool=(e,x,z,r,dur,o)=>{const dmg=(o.dmg||4)*e.pow;const z1=C.zone(Object.assign({src:e,x,z,r,dur,every:.5,delay:.25,onTick(l){for(const t of l){if(o.dmg!==0)C.damage(e,t,dmg,{school:o.school,kind:"zone"});if(o.status)C.status(t,o.status,{src:e,dur:.8})}}},o));return z1};
const count=id=>{let n=0;for(const o of NB.ents)if(o.alive&&o.team==="foe"&&(!id||o.type===id))n++;return n};
const summon=(e,id,n,near)=>{for(let i=0;i<n;i++){const a=rand(TAU),p=near?inRoom(e.x+sin(a)*rand(1.8,3.2),e.z+cos(a)*rand(1.8,3.2),1.2):NB.room.spawnPoint?NB.room.spawnPoint(HERO()||e):inRoom(rand(-9,9),rand(-7,2));const q=C.free(p.x,p.z,.8);NB.fx.spawn(q.x,q.z,{region:TYPES[id].region,dur:.7});C.after(.6+i*.15,()=>{if(e.alive&&HERO()&&HERO().alive)NB.foes.spawn(id,q.x,q.z,{add:true})})}};
/* a blow that is about to land is not stopped by a flinch: the golden flash keeps its promise. A stun, a freeze or an interrupt still stops it */
const soon=e=>C.teles.some(q=>q.src===e&&!q.aim&&(q.back&&q.dur-q.t<.5||leg>0&&q.t>=q.dur*.45));/* halfway through the swing he goes on with it */
const flinch=(e,t)=>{cancel(e);if(e.cast)C.interrupt(e,true);e.stg=Math.max(e.stg,t);e.model.play("idle")};

/* targets may be the hero, a minion or a decoy, or nobody while the hero is hidden. look() keeps the last known spot,
   aimAt() re-aims a running attack at a valid target or at that spot, search() pokes around it without attacking */
const look=e=>{const t=C.foeTarget(e);if(t){e.lx=t.x;e.lz=t.z;if(e.lost){e.lost=false;e.cd=Math.max(e.cd,.45)}}else e.lost=true;return t};
/* stands in for a target at the last known spot; carries every entity field the core or an attack may read */
const spotAt=e=>({spot:true,team:"hero",name:"",x:e.lx,z:e.lz,y:0,r:.45,h:1.8,hp:1,maxHp:1,shield:0,alive:true,inv:0,mass:1,speed:0,face:0,vx:0,vz:0,kx:0,kz:0,mvx:0,mvz:0,moving:0,statuses:[],cast:null,vars:{}});
const aimAt=(t,e)=>{if(t&&!t.spot&&t.alive&&!t.gone&&!t.untargetable&&!C.flag(t,"veil"))return t;return C.foeTarget(e)||(t&&t.spot?t:spotAt(e))};
const search=(e,dt)=>{e.sideT-=dt;if(e.sideT<=0||e.wx===undefined){e.sideT=rand(1,2.2);const a=rand(TAU),k=rand(.5,3.4),p=inRoom(e.lx+sin(a)*k,e.lz+cos(a)*k,e.r+.3);e.wx=p.x;e.wz=p.z}
  const d=hyp(e.wx-e.x,e.wz-e.z),a=Math.atan2(e.wx-e.x,e.wz-e.z);if(d>.8){go(e,a,.45,dt);e.face=NB.turn(e.face,a,4*dt)}else{C.halt(e);e.face+=sin(NB.time*2.4+e.id)*1.4*dt}};
/* where the target will be in `sec` seconds if it keeps running like this */
const ahead=(t,sec,m=1)=>inRoom(t.x+(t.vx||0)*sec,t.z+(t.vz||0)*sec,m);
/* default footwork. Every foe that waits has a place in the ring around the hero (e.slot, dealt out in the director), so they close in from all sides */
const orbit=(e,t,dist,dt,ring,k=.6)=>{e.sideT-=dt;if(e.sideT<=0){e.sideT=rand(1.6,3.6);if(chance(.5))e.side*=-1}const a=NB.ang(e,t),r=clamp((dist-ring)*.9,-1,1);let w=e.side*.75,kk=k*Math.min(1,.45+abs(r));
  if(e.slot!==undefined&&!e.boss){const d=NB.wrap(e.slot-NB.ang(t,e));w=abs(d)<.16?e.side*.25:-clamp(d*2.4,-1.5,1.5);kk=Math.min(1.1,k*(.5+abs(r)*.5+Math.min(1,abs(d)))*1.15)}
  go(e,Math.atan2(sin(a)*r+cos(a)*w,cos(a)*r-sin(a)*w),kk,dt)};
function move(e,t,dist,dt){const d=e.def;
  /* an elite whose big blow is ready walks up until it reaches him, also one who else keeps far away */
  if(e.elite&&e.affix&&e.affix.doom&&e.doomT<1.2&&dist>(e.affix.doom.reach||9)-1){go(e,NB.ang(e,t),1.35,dt);face(e,t,d.turn||7,dt);return}
  /* before a close fighter: near enough to be caught, a short step back now and then, no endless flight */
  if(d.keep&&!e.boss&&nearHero()){const[a,b]=FAR.keep;if(e.fleeCd>0)e.fleeCd-=dt;if(dist>b||!sees(e,t)||!seen(e.x,e.z)){e.flee=0;go(e,NB.ang(e,t),1.15,dt)}
    else if(e.flee>0){e.flee-=dt;go(e,NB.ang(t,e)+e.side*.6,.95,dt)}else if(dist<a){if(!(e.fleeCd>0)){e.flee=.8;e.fleeCd=5.5}else{e.mvx=damp(e.mvx,0,8,dt);e.mvz=damp(e.mvz,0,8,dt)}}
    else orbit(e,t,dist,dt,(a+b)/2,.5);face(e,t,d.turn||7,dt);return}
  if(d.keep){const see=dist>d.keep[1]+3||sees(e,t)&&seen(e.x,e.z);if(!see||dist>d.keep[1])go(e,NB.ang(e,t),1.15,dt);else if(dist<d.keep[0]){const a=NB.ang(t,e);go(e,a+e.side*.5,1.05,dt)}else orbit(e,t,dist,dt,(d.keep[0]+d.keep[1])/2,.65)}
  /* light foes hurry only when they are far behind, so a hero who shoots keeps the ground he has won */
  else if(e.cd<=.25&&(tokenFree(e)||dist>6))go(e,NB.ang(e,t)+(dist>4?e.side*.22:0),dist>5?d.role==="rusher"?1.6:1.3:1.08,dt);
  else orbit(e,t,dist,dt,(d.ring||3.8)*(nearHero()&&!e.elite?.62:1),dist>6?1.15:.8);
  face(e,t,d.turn||7,dt)}

function ai(e,dt){
  const d=e.def;if(e.cd>0)e.cd-=dt;for(let i=0;i<e.cds.length;i++)if(e.cds[i]>0)e.cds[i]-=dt;
  if(e.psCd>0)e.psCd-=dt;e.ps=Math.max(0,e.ps-dt*e.maxHp*.25);
  if(e.born>0){e.born-=dt;C.halt(e);const h=HERO();if(h)e.face=NB.ang(e,h);return}
  if(e.affix&&e.affix.tick)e.affix.tick(e,dt);
  const t=look(e);
  if(e.cast){C.halt(e);if(t&&!e.cast.still)face(e,t,3,dt);return}
  if(e.act){runAct(e,dt);return}
  if(e.stg>0){e.stg-=dt;C.halt(e);return}
  if(e.tired>0){pant(e,dt);if(t)face(e,t,1.6,dt);return}
  if(!t){search(e,dt);return}
  const dist=NB.dist(e,t)-t.r-e.r*.5;
  if(e.cd<=0&&!e.brew&&seen(e.x,e.z)){const i=pickAtk(e,t,dist);if(i>=0){const a=d.atk[i],nr=isFar(e)&&nearHero();if(a.tok===false&&!(nr&&a.fl)||tokenFree(e)){if(!a.cast||!C.flag(e,"silence")){e.cds[i]=(a.cd||0)*e.hurry*rest(e)*(nr?a.fl?FAR.floorCd:a.esc?FAR.escCd:1:1);e.now=a;if(a.cast&&a.fl)lastFar=NB.time;C.halt(e);a.go(e,t,dist);return}}}}
  move(e,t,dist,dt);
}
/* set pieces that are not foes: a prop is an entity nobody can target; its ai moves it */
const prop=(id,x,z,o)=>C.entity(Object.assign({team:"none",untargetable:true,fixed:true,flying:true,ghost:true,ignoreClear:true,name:"",type:id,x,z,h:MD[id].h,r:.5,speed:0,model:NB.models.foe(id)},o));
const scrap=p=>C.after(0,()=>{if(!p.gone)C.remove(p)});
/* light level: the sack drinks it. The room's own values are read back whenever the room changed them */
const dark={want:0,k:0,sun:0,hemi:0,ls:-1,lh:-1};
const darkStep=dt=>{if(dark.want===0&&dark.k===0)return;const S=NB.render.sun,H=NB.render.hemi;if(abs(S.intensity-dark.ls)>1e-4)dark.sun=S.intensity;if(abs(H.intensity-dark.lh)>1e-4)dark.hemi=H.intensity;dark.k=damp(dark.k,dark.want,dark.want?2.2:5,dt);if(dark.want===0&&dark.k<.01)dark.k=0;S.intensity=dark.ls=dark.sun*(1-.86*dark.k);H.intensity=dark.lh=dark.hemi*(1-.6*dark.k)};
/* ================= the twelve ================= */
/* a plain swing: cone warning, then a short step into it */
const swing1=(e,t,o)=>{e.face=NB.ang(e,aimAt(t,e));const w=o.wind;act(e,w+(o.rec||.45),[[0,()=>{e.model.play(o.anim||"wind",{dur:w});tele(e,{shape:"cone",len:o.len,arc:o.arc,dur:w,dmg:o.dmg,school:o.school||"steel",knock:o.knock||4,status:o.status,statusDur:o.sdur,dir:o.dir,onEnd:q=>{swipe(q,o.heavy);sfx("foeSwing",e)},onHit:o.onHit})}],[w-.03,()=>e.model.play(o.strike||"strike",{dur:.3})]],{tick(e,a,dt){if(a.t>w-.05&&a.t<w+.12)glide(e,e.face,o.step||4,dt)}})};
/* two swings on a beat, the second re-aims a little */
const swing2=(e,t,o)=>{e.face=NB.ang(e,aimAt(t,e));const w=o.wind,g=o.gap,cut=(dmg,dir,an,arc,kn)=>()=>{if(dir<0)e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),.8);e.model.play(an,{dur:dir<0?g:w});tele(e,{shape:"cone",len:o.len,arc,dur:dir<0?g:w,dmg,school:o.school||"steel",knock:kn,dir,status:o.status,statusDur:o.sdur,onEnd:q=>{swipe(q,dir<0);sfx("foeSwing",e)}})};
  act(e,w+g+.2+(o.rec||.5),[[0,cut(o.dmg,1,"wind",o.arc,3)],[w-.03,()=>e.model.play("strike",{dur:.3})],[w+.17,cut(o.dmg2||o.dmg,-1,"wind2",o.arc+.2,o.knock||7)],[w+g+.14,()=>e.model.play("strike2",{dur:.3})]],{tick(e,a,dt){if((a.t>w-.05&&a.t<w+.09)||(a.t>w+g+.12&&a.t<w+g+.26))glide(e,e.face,5,dt)}})};
/* a straight rush along a marked lane */
const rush=(e,t,o)=>{const h0=aimAt(t,e),ang=NB.ang(e,!e.boss&&(o.lead||chance(.5))?ahead(h0,.4):h0);e.face=ang;const w=o.wind,len=o.len,v=len/o.time;act(e,w+o.time+(o.rec||.6),[[0,()=>{e.model.play(o.anim,{dur:w});if(o.cry)sfx(o.cry,e);tele(e,{shape:"line",ang,len:len+.6,w:o.w,dur:w+o.time*.5,dmg:o.dmg,school:o.school||"steel",knock:o.knock||6,status:o.status,statusDur:o.sdur})}],[w,()=>{e.model.play(o.strike,{dur:o.time+.15});e.ghost=true;sfx("foeSwing",e);NB.fx.trail(e,{school:o.school||"steel",dur:o.time+.1})}],[w+o.time,()=>{e.ghost=false;o.end&&o.end(e)}]],{tick(e,a,dt){if(a.t>=w&&a.t<w+o.time){glide(e,ang,v,dt);o.tick&&o.tick(e,dt)}}})};
/* get off me: a small ring, then a jump away from whoever stood in it */
const shoo=(e,o)=>act(e,1.5,[[0,()=>{e.model.play("wind2",{dur:.7});tele(e,{r:o.r||2.5,dur:.7,dmg:o.dmg,school:o.school,knock:9,onEnd:q=>boom(q,{sfx:o.sfx||"foeShoot"})})}],[.68,()=>{e.model.play("strike2",{dur:.42});e.fl=NB.ang(t0(e),e)}]],{tick(e,a,dt){if(a.t>.7&&a.t<1.12)glide(e,e.fl,o.v||9.5,dt)}});
/* thrown spears and arrows: a short thin line shows the aim, then a real, slow shot which a swing sends back. A little faster against a far hero */
const sight=(e,dur,len=4.6)=>tele(e,{shape:"line",ang:e.face,len,w:.13,dur,dmg:0,aim:true,follow:e,track:true,school:e.def.school||"steel"});
const aimedShot=(e,t,o)=>{const w=Math.max(.6,o.wind*.85),sp=o.speed||10,far=chance(.5);e.face=NB.ang(e,aimAt(t,e));act(e,w+(o.rec||.6),[[0,()=>{e.model.play("wind",{dur:w});sfx(o.cry||"foeCast",e,{vol:.5});sight(e,w)}],[w-.03,()=>e.model.play("strike",{dur:.4})],
  [w,()=>{sfx("foeShoot",e);shot(e,e.face,{speed:sp,range:o.len+1.5,dmg:o.dmg,visual:o.visual,school:o.school,r:.34,y:1.15,knock:4,onHit:o.status?h=>{C.status(h,o.status,{src:e,dur:o.sdur})}:null})}]],{tick(e,a,dt){if(a.t<w-.12){const h=aimAt(t,e);face(e,far&&lastRegion>0?ahead(h,NB.dist(e,h)/sp*.55,.4):h,6,dt)}}})};
const spear=(e,t,o)=>aimedShot(e,t,nearHero()?o:Object.assign({speed:12},o));
/* ---- answers to a hero who stands still, and the first half of joint attacks ---- */
/* a thrown net: a marked circle, then the feet are caught */
const net=(e,t,o)=>act(e,1.45,[[0,()=>{e.model.play("wind",{dur:.45});sfx("foeCast",e,{vol:.6})}],[.3,()=>{const h=aimAt(t,e),p=o.lead?ahead(h,.45):inRoom(h.x,h.z,1);e.model.play("strike",{dur:.35});lob(e,p.x,p.z,.9,{school:o.school,visual:o.visual||"spore",high:3.2});tele(e,{x:p.x,z:p.z,r:o.r||1.6,dur:.9,dmg:o.dmg,school:o.school,status:"root",statusDur:o.hold||1,onEnd:q=>{boom(q,{sfx:"root"});NB.fx.ground(q.x,q.z,q.r,{school:o.school,dur:1.4})}})}]],{tick(e,a,dt){if(a.t<.3)face(e,aimAt(t,e),7,dt)}});
/* a string of throws that each come down where the hero is, or is going */
const rain=(e,t,o)=>{const s=[[0,()=>{e.model.play(o.an||"wind",{dur:.4});sfx("foeCast",e,{vol:.6})}],[.36,()=>e.model.play(o.st||"strike",{dur:.4})]];for(let i=0;i<o.n;i++)s.push([.36+i*o.gap,()=>{const h=aimAt(t,e),p=i%2?ahead(h,.5):inRoom(h.x,h.z,1);sfx("foeShoot",e,{vol:.6});lob(e,p.x,p.z,o.dur||.95,{school:o.school,visual:o.visual,high:o.high||4.4});tele(e,{x:p.x,z:p.z,r:o.r,dur:o.dur||.95,dmg:o.dmg,school:o.school,knock:3,onEnd:q=>{boom(q,{sfx:i%2?0:o.sfx||"foeShoot"});if(o.pool)pool(e,q.x,q.z,q.r*.85,o.pool,{school:o.school,visual:"fire",dmg:o.burn||4})}})}]);act(e,.9+o.n*o.gap,s.sort((x,y)=>x[0]-y[0]),{tick(e,a,dt){face(e,aimAt(t,e),5,dt)}})};
/* a shock along the floor */
const quakeLine=(e,t,o)=>{const ang=NB.ang(e,aimAt(t,e));e.face=ang;act(e,o.wind+.55,[[0,()=>{e.model.play(o.an,{dur:o.wind});for(const k of o.fan||[0])tele(e,{shape:"line",ang:ang+k,len:o.len,w:o.w,dur:o.wind,dmg:o.dmg,school:o.school,knock:6,onEnd:q=>{lane(q,o.school,5,{n:7});if(!k)sfx("slam",e,{vol:.7})}})}],[o.wind-.03,()=>e.model.play(o.st,{dur:.4})]])};

const TYPES={
 carpguard:{name:"Carp Guard",region:0,role:"rusher",hp:40,r:.45,h:1.95,speed:4.4,mass:1.1,gap:[.9,1.7],ring:3.4,poise:.4,flush:(e,t)=>net(e,t,{r:1.6,dmg:6,school:"rime",hold:.9}),pin:(e,t)=>net(e,t,{r:1.7,dmg:5,school:"rime",hold:1.1}),blurb:"Failed the Dragon Gate twice. Guards a different one now.",atk:[
   {id:"hook",w:3,max:1.9,go:(e,t)=>swing1(e,t,{wind:.6,len:2.8,arc:1.5,dmg:11})},
   {id:"lunge",w:2.4,min:2.6,max:5.8,cd:4.5,go:(e,t,d)=>rush(e,t,{wind:.75,time:.24,len:Math.min(6,d+2.2),w:1.2,dmg:10,school:"rime",anim:"wind2",strike:"strike2",cry:"splash"})}]},
 prawnspear:{name:"Prawn Spearman",region:0,role:"ranged",hp:31,r:.42,h:2.1,speed:4,mass:.7,gap:[1.3,2.2],keep:[5.5,8.5],poise:.35,flush:(e,t)=>rain(e,t,{n:3,gap:.32,r:1.4,dmg:9,school:"rime",visual:"arrow",sfx:"splash"}),blurb:"Ten legs, and every one of them would rather leave.",atk:[
   {id:"throw",w:3,min:2.5,max:10,los:true,go:(e,t)=>spear(e,t,{wind:.95,len:11.5,w:1,dmg:11,school:"rime",visual:"arrow"})},
   {id:"bubbles",w:2,min:2.5,max:10,cd:4,los:true,go(e,t){act(e,1.05,[[0,()=>{if(nearHero())sight(e,.6,3);e.model.play("wind",{dur:.6});sfx("foeCast",e,{vol:.6})}],[.6,()=>{e.model.play("strike",{dur:.35});sfx("foeShoot",e);const h=aimAt(t,e),f=NB.ang(e,ahead(h,Math.min(.8,NB.dist(e,h)/8)));for(const k of[-.26,0,.26])shot(e,f+k,{speed:6.8,dmg:8,r:.3})}]],{tick(e,a,dt){if(a.t<.45)face(e,aimAt(t,e),6,dt)}})}},
   {id:"flick",esc:1,w:6,max:2.3,cd:5,go:e=>shoo(e,{dmg:9,school:"rime",sfx:"splash"})}]},
 clam:{name:"Clam Porter",region:0,role:"heavy",hp:100,r:.98,h:1.95,speed:2.2,mass:5,gap:[1.4,2.3],ring:4,turn:3.5,poise:1.2,accel:5,flush:(e,t)=>rain(e,t,{n:2,gap:.5,r:2.1,dmg:12,dur:1.05,school:"rime",visual:"orb",sfx:"splash",an:"wind"}),blurb:"Carries the king's pearls. Carries them shut.",atk:[
   {id:"snap",w:3,max:2.6,go(e){act(e,1.75,[[0,()=>{e.model.play("wind",{dur:1});tele(e,{r:3.4,dur:1,dmg:23,knock:13,onEnd:q=>{boom(q,{crack:1,shake:.45,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,q.r,{school:"rime",dur:.5})}})}],[.96,()=>e.model.play("strike",{dur:.45})]])}},
   {id:"spin",w:2,min:3.2,max:8.5,cd:7,go:(e,t,d)=>rush(e,t,{wind:.9,time:.5,len:Math.min(9,d+3),w:2.1,dmg:12,knock:10,anim:"wind2",strike:"strike2",rec:.7})},
   {id:"shut",w:1.6,max:9,cd:10,go(e){const a0=rand(TAU);act(e,2.5,[[0,()=>{e.model.play("shut",{dur:1.5});sfx("ward",e,{vol:.6})}],[.7,()=>tele(e,{r:1.9,dur:.8,dmg:10,school:"rime",knock:9,onEnd:q=>boom(q,{sfx:"splash"})})],[1.5,()=>{e.model.play("wind",{dur:.3});orbs(e,12,3,a0,{speed:5,dmg:8,r:.3,range:13,y:.9})}]])}}]},
 matron:{name:"Mandarin-Fish Matron",region:0,role:"caster",hp:46,r:.5,h:2.5,speed:2.7,mass:1,gap:[1.3,2.2],keep:[6.5,9.5],poise:.4,flush:(e,t)=>TYPES.matron.atk[2].go(e,t),pin:(e,t)=>net(e,t,{r:1.9,dmg:6,school:"rime",hold:1.1,visual:"orb"}),blurb:"Freezing the river was her idea. She will mention it.",atk:[
   {id:"flattery",cast:true,tok:false,w:9,cd:10,when:e=>NB.ents.some(o=>o.alive&&o.team==="foe"&&o.hp<o.maxHp*.75&&NB.dist(o,e)<13),go(e){cast(e,"Court Flattery",2.3,"rime",()=>{sfx("heal",e);for(const o of NB.ents)if(o.alive&&o.foe&&NB.dist(o,e)<13){C.heal(e,o,o.maxHp*(o.boss?.01:.35));NB.fx.heal(o)}NB.fx.ring(e.x,e.z,6,{school:"rime",dur:.6})})}},
   {id:"advice",fl:1,cast:true,tok:false,w:5,cd:12,go(e,t){cast(e,"Cold Advice",2.1,"rime",()=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,1.5);tele(e,{x:p.x,z:p.z,r:3,dur:.95,dmg:12,school:"rime",status:"freeze",statusDur:.7,onEnd:q=>{boom(q,{sfx:"freeze",crack:1});if(e.alive)pool(e,q.x,q.z,2.7,3.5,{school:"rime",visual:"frost",dmg:0,status:"chill"})}})})}},
   /* two cold pearls, only against close fighters, who can send them back */
   {id:"pearl",w:()=>nearHero()?5:0,min:1.6,max:11,los:true,when:()=>nearHero(),go(e,t){const f=()=>{e.model.play("strike",{dur:.25});sfx("foeShoot",e,{vol:.7});shot(e,NB.ang(e,aimAt(t,e)),{speed:7.5,dmg:10,school:"rime",visual:"orb",r:.36,range:13,onHit(h){C.status(h,"chill",{src:e,dur:1.2})}})};act(e,1.75,[[0,()=>{e.model.play("wind",{dur:.6});sfx("foeCast",e,{vol:.6});sight(e,.6)}],[.6,f],[1.1,f]],{tick(e,a,dt){face(e,aimAt(t,e),5,dt)}})}},
   {id:"tide",fl:1,w:3,cd:3.5,max:13,go(e,t){const f=n=>()=>{const h=aimAt(t,e),p=inRoom(h.x+(h.vx||0)*.25*n,h.z+(h.vz||0)*.25*n,1);tele(e,{x:p.x,z:p.z,r:1.75,dur:.9,dmg:9,school:"rime",onEnd:q=>{boom(q,{sfx:"splash"});pool(e,q.x,q.z,1.5,2.6,{school:"rime",visual:"field",dmg:0,status:"chill"})}})};act(e,2,[[0,()=>{e.model.play("wind",{dur:1.2});sfx("foeCast",e,{vol:.7})}],[.15,f(0)],[.6,f(1)],[1.05,f(1)],[1.2,()=>e.model.play("strike",{dur:.4})]],{tick(e,a,dt){face(e,aimAt(t,e),3,dt)}})}}]},

 emberape:{name:"Ember-Monkey Bandit",region:1,role:"rusher",hp:72,r:.48,h:1.5,speed:5.7,mass:1,gap:[.9,1.7],ring:4,poise:.4,flush:(e,t)=>rain(e,t,{n:2,gap:.45,r:1.45,dmg:11,school:"ember",visual:"flame",pool:2.6,burn:4,sfx:"fire",an:"wind2",st:"strike2"}),blurb:"The toll is everything. There is no change.",atk:[
   {id:"pounce",w:4,min:2,max:6.4,cd:3,go(e,t){const two=chance(.45),one=k=>rush(e,t,{wind:k?.6:.65,time:.3,len:Math.min(6.8,NB.dist(e,aimAt(t,e))+1.4),w:1.35,dmg:15,school:"ember",anim:"wind",strike:"strike",cry:"foeSwing",rec:k||!two?.7:.3,lead:k,end(e){if(!k&&two)one(1)}});one(0)}},
   {id:"cleavers",w:3,max:1.7,go(e,t){e.face=NB.ang(e,aimAt(t,e));const c=(d,dm)=>()=>{e.model.play("wind2",{dur:.5});tele(e,{shape:"cone",len:2.5,arc:1.4,dur:.55,dmg:dm,dir:d,knock:d<0?6:2,status:d<0?"bleed":null,statusDur:2,onEnd:q=>{swipe(q,d<0);sfx("foeSwing",e)}})};act(e,1.75,[[0,c(1,11)],[.52,()=>e.model.play("strike2",{dur:.22})],[.72,()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),.7);c(-1,13)()}],[1.24,()=>e.model.play("strike2",{dur:.3})]],{tick(e,a,dt){if((a.t>.5&&a.t<.6)||(a.t>1.22&&a.t<1.34))glide(e,e.face,5,dt)}})}}]},
 firecrow:{name:"Fire-Crow Archer",region:1,role:"ranged",hp:62,r:.45,h:2.05,speed:3.6,mass:.8,gap:[1.3,2.2],keep:[6,9.3],poise:.38,flush:(e,t)=>TYPES.firecrow.atk[1].go(e,t),blurb:"His cousins pull the sun. He got the paperwork.",atk:[
   {id:"arrow",w:3,min:3,max:13,los:true,go:(e,t)=>spear(e,t,{wind:.95,len:14,w:1,dmg:15,school:"ember",visual:"arrow",status:"burn",sdur:1.2})},
   {id:"volley",fl:1,w:3,min:3,max:12,cd:4,go(e,t){act(e,1.7,[[0,()=>{e.model.play("wind",{dur:.6});sfx("ignite",e,{vol:.6})}],[.5,()=>{e.model.play("strike",{dur:.4});sfx("foeShoot",e);const h=ahead(aimAt(t,e),pick([0,.45]),.8),a=NB.ang(e,h);for(let i=0;i<4;i++){const k=(i-1.5)*1.9,p=inRoom(h.x+cos(a)*k,h.z-sin(a)*k,.8);C.after(i*.1,()=>{if(!e.alive)return;tele(e,{x:p.x,z:p.z,r:1.25,dur:.95,dmg:13,school:"ember",onEnd:q=>{boom(q,{sfx:i%2?0:"fire"});if(i%2)pool(e,q.x,q.z,1.1,2.4,{school:"ember",visual:"fire",dmg:4})}});lob(e,p.x,p.z,.95,{school:"ember",visual:"arrow",high:4})})}}]],{tick(e,a,dt){if(a.t<.5)face(e,aimAt(t,e),6,dt)}})}},
   {id:"flap",esc:1,w:8,max:2,cd:4.5,go:e=>shoo(e,{dmg:12,school:"ember",sfx:"gust",v:10.5})}]},
 furnace:{name:"Clay Furnace Guard",region:1,role:"heavy",hp:176,r:1.1,h:2.75,speed:2,mass:9,gap:[1.4,2.3],ring:4.2,turn:2.8,poise:1.5,accel:4,flush:(e,t)=>TYPES.furnace.atk[2].go(e,t),blurb:"Fell out of heaven with the brick that lit these hills. Still at its post.",atk:[
   {id:"breath",w:3,min:1.5,max:6,cd:4,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,2.1,[[0,()=>{e.model.play("wind",{dur:1.05});sfx("ignite",e);tele(e,{shape:"cone",len:7,arc:1,dur:1.05,dmg:18,school:"ember",knock:7,status:"burn",statusDur:2.5,onEnd:q=>{const s=sin(q.ang),c=cos(q.ang);sfx("fire",e);NB.render.light(q.x+s*3,1.5,q.z+c*3,"#ff8a3c",60,.5,12);for(let i=1;i<6;i++)NB.fx.burst(q.x+s*i*1.2,.9,q.z+c*i*1.2,{school:"ember",n:12,speed:3+i*.5,size:.3,up:2});pool(e,q.x+s*3.2,q.z+c*3.2,1.5,2.6,{school:"ember",visual:"fire",dmg:4});pool(e,q.x+s*5.6,q.z+c*5.6,1.7,2.6,{school:"ember",visual:"fire",dmg:4})}})}],[1.02,()=>e.model.play("strike",{dur:.7})]])}},
   {id:"fists",w:3,max:2.6,go(e,t){e.face=NB.ang(e,aimAt(t,e));const a0=e.face;act(e,2.6,[[0,()=>{e.model.play("wind2",{dur:.95});tele(e,{x:e.x+sin(a0)*1.9,z:e.z+cos(a0)*1.9,r:2.6,dur:.95,dmg:31,knock:12,onEnd:q=>boom(q,{crack:1,shake:.5,sfx:"bossSlam"})})}],[.92,()=>e.model.play("strike2",{dur:.6})],[1.1,()=>{for(const k of[-.7,0,.7])tele(e,{shape:"line",ang:a0+k,len:8.5,w:1.15,dur:.7,dmg:15,school:"ember",onEnd:q=>{lane(q,"ember",4,{n:7});if(k===0)sfx("fire",e)}})}]])}},
   {id:"lid",w:2.5,min:2.5,cd:8,go(e,t){const s=[[0,()=>{e.model.play("wind3",{dur:.9});sfx("ignite",e,{pitch:.8})}],[.9,()=>{e.model.play("strike3",{dur:.8});sfx("fire",e)}]];for(let i=0;i<5;i++)s.push([.92+i*.12,()=>{const h=aimAt(t,e),a=rand(TAU),k=i?rand(1.8,4):0,p=inRoom(h.x+sin(a)*k,h.z+cos(a)*k,1);tele(e,{x:p.x,z:p.z,r:1.6,dur:1.05,dmg:15,school:"ember",onEnd:q=>{boom(q,{sfx:i%2?0:"fire"});if(i<3)pool(e,q.x,q.z,1.2,2.6,{school:"ember",visual:"fire",dmg:4})}});lob(e,p.x,p.z,1.05,{school:"ember",visual:"rock",high:4.2})}]);act(e,2.2,s)}}]},
 vixen:{name:"Vixen Sorceress",region:1,role:"caster",hp:78,r:.45,h:2.25,speed:3.2,mass:.9,gap:[1.3,2.2],keep:[6.5,9.5],poise:.4,flush:(e,t)=>TYPES.vixen.atk[1].go(e,t),pin:(e,t)=>TYPES.vixen.atk[1].go(e,t),blurb:"The silk is borrowed. So is the face, on weekdays.",atk:[
   {id:"kindle",cast:true,tok:false,w:9,cd:10,when:()=>count("foxfire")<4&&count()<9,go(e){cast(e,"Kindle Foxfire",2.4,"hollow",()=>{sfx("ignite",e,{pitch:1.4});summon(e,"foxfire",2,true)})}},
   {id:"silk",fl:1,w:3,cd:4,max:12,go(e,t){act(e,1.5,[[0,()=>{const h=aimAt(t,e);e.model.play("wind",{dur:.85});sfx("foeCast",e,{vol:.6});tele(e,{x:h.x,z:h.z,r:1.75,dur:.85,dmg:12,school:"hollow",status:"root",statusDur:1.1,onEnd:q=>{boom(q,{sfx:"root"});NB.fx.ground(q.x,q.z,1.7,{school:"hollow",dur:1.6})}})}],[.8,()=>e.model.play("strike",{dur:.35})]],{tick(e,a,dt){face(e,aimAt(t,e),4,dt)}})}},
   {id:"wisps",w:2,max:11,los:true,go(e,t){const f=k=>()=>{e.model.play("strike",{dur:.25});sfx("foeShoot",e,{vol:.6});shot(e,NB.ang(e,aimAt(t,e))+k,{speed:5.6,homing:.9,target:t,onTick(p){if(p.target&&C.flag(p.target,"veil"))p.homing=0},dmg:12,school:"hollow",visual:"spirit",r:.28,range:13})};act(e,1.6,[[0,()=>{e.model.play("wind",{dur:.5});if(nearHero())sight(e,.5,3)}],[.5,f(-.3)],[.85,f(.3)]],{tick(e,a,dt){face(e,aimAt(t,e),4,dt)}})}}]},
 foxfire:{name:"Foxfire",region:1,role:"add",hp:24,r:.32,h:1,speed:4.7,mass:.6,gap:[.8,1.4],ring:2.5,poise:.4,school:"hollow",blurb:"Follows you home. That is the whole plan.",atk:[
   {id:"pop",w:1,max:1.2,go(e){act(e,1.2,[[0,()=>{e.model.play("wind",{dur:.85});sfx("ignite",e,{vol:.5,pitch:1.5});tele(e,{r:1.9,dur:.85,dmg:14,school:"hollow",follow:e,knock:7,onEnd:q=>{boom(q,{sfx:"fire"});C.kill(e,null)}})}]])}}]},

 arhat:{name:"Gilded Arhat",region:2,role:"rusher",hp:122,r:.5,h:2.1,speed:4.7,mass:1.7,gap:[.9,1.7],ring:3.7,poise:.5,flush:(e,t)=>quakeLine(e,t,{wind:.8,len:9.5,w:1.5,dmg:18,school:"radiant",an:"wind3",st:"strike3",fan:[-.3,0,.3]}),blurb:"Enlightened on the outside, up to a depth of one coat.",atk:[
   {id:"palms",w:3,max:2.1,go:(e,t)=>swing2(e,t,{wind:.6,gap:.6,len:3.1,arc:1.6,dmg:21,dmg2:23})},
   {id:"advance",w:3,min:3,max:7.5,cd:4,go:(e,t,d)=>rush(e,t,{wind:.72,time:.28,len:Math.min(8,d+1.8),w:1.5,dmg:20,anim:"wind3",strike:"strike3",rec:.6})}]},
 drummonk:{name:"Drum Monk",region:2,role:"ranged",hp:112,r:.62,h:2,speed:3.3,mass:1.6,gap:[1.3,2.2],keep:[5,8.5],poise:.45,flush:(e,t)=>act(e,2.1,[[0,()=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,1);e.model.play("wind",{dur:.9});[0,1].forEach(i=>tele(e,{x:p.x,z:p.z,shape:i?"ring":"circle",inner:i?2:0,r:i?4.2:2,dur:.9+i*.6,dmg:17,school:"radiant",knock:4,onEnd:q=>{e.model.play("strike",{dur:.2});NB.fx.ring(q.x,q.z,q.r,{school:"radiant",dur:.35});sfx("warDrum",e,{pitch:1.1-.12*i})}}))}]]),blurb:"Has never once been asked to stop, only told.",atk:[
   {id:"beat",fl:1,w:3,max:9,cd:4,go(e){const b=.43,s=[];[0,1,2].forEach(i=>{s.push([i*b,()=>{if(!i)e.model.play("wind",{dur:.9});tele(e,{shape:i?"ring":"circle",inner:i*2.7,r:(i+1)*2.7,dur:.95,dmg:17,school:"radiant",knock:4,onEnd:q=>{e.model.play("strike",{dur:.2});NB.fx.ring(q.x,q.z,q.r,{school:"radiant",dur:.35});sfx("warDrum",e,{pitch:1.15-.12*i})}})}]);if(i<2)s.push([.95+i*b+.16,()=>e.model.play("wind",{dur:b-.16})])});act(e,2.4,s.sort((x,y)=>x[0]-y[0]))}},
   {id:"roll",w:3,min:3,max:12,cd:3,los:true,go(e,t){const f=()=>{sfx("warDrum",e,{vol:.8,pitch:1.25});shot(e,NB.ang(e,aimAt(t,e)),{speed:8.5,dmg:14,school:"radiant",visual:"wave",r:.5,y:.9})};const nr=nearHero();act(e,2.1,[[0,()=>{e.model.play("wind2",{dur:1.75});sfx("foeCast",e,{vol:.5});if(nr)sight(e,.65)}],[.65,f],[1.08,nr?()=>{}:f],[1.51,f]],{tick(e,a,dt){face(e,aimAt(t,e),5,dt)}})}},
   {id:"bounce",esc:1,w:9,max:1.8,cd:6,go:e=>shoo(e,{dmg:15,school:"radiant",sfx:"slam",r:2.6})}]},
 cymgiant:{name:"Cymbal Giant",region:2,role:"heavy",hp:285,r:1.1,h:3.05,speed:2.2,mass:10,gap:[1.4,2.2],ring:4.4,turn:2.8,poise:1.6,accel:4,flush:(e,t)=>quakeLine(e,t,{wind:1,len:12,w:2,dmg:22,school:"radiant",an:"wind",st:"strike",fan:[-.42,0,.42]}),blurb:"Applauds everything. Stand further back.",atk:[
   {id:"clap",w:3,max:3,go(e){act(e,2.9,[[0,()=>{e.model.play("wind",{dur:1.1});tele(e,{r:3.7,dur:1.1,dmg:39,knock:14,onEnd:q=>{boom(q,{crack:1,shake:.7,sfx:"bossSlam"});sfx("cymbalClash",e,{pitch:.9})}})}],[1.06,()=>e.model.play("strike",{dur:1.1,hold:true})],[1.2,()=>tele(e,{shape:"ring",inner:3.7,r:6.7,dur:.85,dmg:20,school:"radiant",onEnd:q=>{NB.fx.ring(q.x,q.z,q.r,{school:"radiant",dur:.5});sfx("cymbalClash",e,{vol:.55,pitch:1.15})}})]])}},
   {id:"sweep",w:2,max:3.4,cd:4,go(e,t){e.face=NB.ang(e,aimAt(t,e));act(e,1.9,[[0,()=>{e.model.play("wind2",{dur:.95});tele(e,{shape:"cone",len:4.6,arc:3.5,dur:.95,dmg:25,knock:14,onEnd:q=>{swipe(q,1);sfx("foeSwing",e,{pitch:.7})}})}],[.88,()=>e.model.play("strike2",{dur:.5})]])}},
   {id:"heave",w:3,min:3.6,max:9,cd:6,go:(e,t,d)=>rush(e,t,{wind:1,time:.45,len:Math.min(9.5,d+2),w:2.4,dmg:24,knock:14,anim:"wind3",strike:"strike3",rec:.8,end(e){NB.fx.ground(e.x,e.z,2,{school:"radiant",dur:2});sfx("bossSlam",e,{vol:.7})}})}]},
 apsara:{name:"Painted Apsara",region:2,role:"caster",hp:126,r:.45,h:2.35,speed:3,mass:.8,gap:[1.3,2.2],keep:[6.5,9.5],poise:.4,flush:(e,t)=>net(e,t,{r:1.9,dmg:14,school:"radiant",hold:.9,visual:"spore",lead:chance(.5)}),pin:(e,t)=>net(e,t,{r:1.9,dmg:12,school:"radiant",hold:1.1,visual:"spore"}),blurb:"Danced on a wall for nine dynasties. The pay was exposure.",atk:[
   {id:"blessing",cast:true,tok:false,w:9,cd:10,when:e=>NB.ents.some(o=>o!==e&&o.alive&&o.foe&&o.shield<=0&&NB.dist(o,e)<14),go(e){cast(e,"Borrowed Blessing",2.4,"radiant",()=>{sfx("ward",e);for(const o of NB.ents)if(o.alive&&o.foe&&NB.dist(o,e)<14){C.shield(o,o.maxHp*(o.boss?.02:.2));C.status(o,"might",{dur:6,src:e})}NB.fx.ring(e.x,e.z,6,{school:"radiant",dur:.6})})}},
   {id:"petals",fl:1,cast:true,tok:false,w:5,cd:11,go(e,t){cast(e,"Rain of Paper Flowers",2.4,"radiant",()=>{const h=aimAt(t,e),p=inRoom(h.x,h.z,3);sfx("foeCast",e);NB.fx.ring(p.x,p.z,3.6,{school:"radiant",dur:.6});pool(e,p.x,p.z,3.6,6,{school:"radiant",visual:"light",dmg:6,delay:.9})})}},
   {id:"ribbons",fl:1,w:3,cd:3.5,max:13,go(e,t){const ang=NB.ang(e,aimAt(t,e));act(e,1.6,[[0,()=>{e.model.play("wind",{dur:.95});sfx("foeCast",e,{vol:.6});for(const k of[-1,0,1]){const x=e.x+cos(ang)*k*2.7,z=e.z-sin(ang)*k*2.7;tele(e,{shape:"line",x,z,ang,len:14,w:1.2,dur:.95,dmg:19,school:"radiant",onEnd:q=>{NB.fx.beam(q.x,.8,q.z,q.x+sin(ang)*14,.8,q.z+cos(ang)*14,{school:k?"radiant":"ember",w:.3,dur:.3});lane(q,"radiant",5,{n:5});if(!k)sfx("foeSwing",e,{pitch:1.4})}})}}],[.9,()=>e.model.play("strike",{dur:.4})]],{tick(e){e.face=ang}})}},
   {id:"flowers",w:2,max:11,los:true,go(e,t){const f=k=>()=>{e.model.play("strike",{dur:.2});sfx("foeShoot",e,{vol:.6});shot(e,NB.ang(e,aimAt(t,e))+k,{speed:10,dmg:17,school:"radiant",visual:"spore",r:.26})};act(e,1.5,[[0,()=>{e.model.play("wind",{dur:.5});if(nearHero())sight(e,.5)}],[.5,f(-.16)],[.5,f(.16)],[.95,nearHero()?()=>{}:f(0)]],{tick(e,a,dt){face(e,aimAt(t,e),5,dt)}})}},
   {id:"drift",esc:1,w:()=>nearHero()?6:20,max:2.2,cd:7,tok:false,go(e,t){let p=null;const D=nearHero()?5:7;for(let i=0;i<14;i++){const a=rand(TAU),q=inRoom(t.x+sin(a)*D,t.z+cos(a)*D,1.2);if(!wall(q.x,q.z,.6)&&hyp(q.x-t.x,q.z-t.z)>D-2){p=q;break}}const puff=()=>chips("petal",e.x,1.3,e.z,0,PI,14,3.5,3,1.1,e.model.cc);act(e,.95,[[0,()=>{e.model.play("unravel",{dur:.4,hold:true});puff()}],[.45,()=>{if(p){e.x=p.x;e.z=p.z}e.model.play("idle");puff()}]],{tok:false})}}]},
 idol:{name:"Hollow Buddha",region:2,role:"add",hp:150,r:.7,h:2.2,speed:0,fixed:true,mass:99,gap:[1.6,2.4],poise:9,blurb:"Knock on it. Go on.",atk:[
   {id:"hum",w:1,tok:false,go(e){const a0=rand(TAU);act(e,3,[[0,()=>{e.model.play("wind",{dur:1.1});sfx("foeCast",e,{vol:.5,pitch:.7});tele(e,{r:2.3,dur:1.1,dmg:18,school:"radiant",knock:9,onEnd:q=>{boom(q,{sfx:"foeShoot"});orbs(e,10,3,a0,{speed:4.6,dmg:14,school:"radiant",r:.28,range:11,y:1})}})}],[1.08,()=>e.model.play("strike",{dur:.5})]],{tok:false})}}]}
};
const t0=e=>aimAt(null,e);
/* ================= elites: armor, and one big deadly blow each. A cast with a name over a red warning: step out of it, or break the cast ================= */
/* o.dur: the warning. shapes(e,t): what is drawn. done(e): what the body does when it lands. The first one comes after some seconds, then one every DOOM[1] */
const DOOM=[2.6,7];
const doom=(e,o)=>{const t=aimAt(null,e),D=o.dur||1.2,sch=o.school||"radiant";cancel(e);C.halt(e);e.face=NB.ang(e,t);e.model.play(e.model.has&&e.model.has("wind3")?"wind3":"wind",{dur:D,hold:true});sfx("foeCast",e,{pitch:.75});
  const au=NB.fx.aura(e,{school:sch,dur:D,r:e.r+.8})||{};e.au=au;const l=o.shapes(e,t,D).map(s=>tele(e,Object.assign({dur:D,dmg:20,school:sch,knock:12,deadly:true},s)));
  C.startCast(e,{name:o.name,dur:D+.02,school:sch,move:0,deadly:true,still:true,handle:{end(){au.end&&au.end()}},onStop(){e.model.play("idle",{loop:true})},onDone(){au.end&&au.end();e.model.play("strike",{dur:.4});NB.render.shake(.5);e.cd=Math.max(e.cd,1.1);o.done&&o.done(e,l)}});return l};
const doomTick=o=>function(e,dt){if(e.doomT===undefined)e.doomT=DOOM[0]+rand(.8);e.doomT-=dt;const g=HERO();e.brew=e.doomT<.35&&!!g&&NB.dist(e,g)<(o.reach||9)-.5&&C.deadlyFree(o.dur||1.2);if(e.doomT>0||e.act&&e.act.i>0&&e.act.i<e.act.steps.length||e.cast||!seen(e.x,e.z)||e.stg>0)return;const h=HERO();if(!h||!h.alive||C.flag(h,"veil")||NB.dist(e,h)>(o.reach||9)||!C.deadlyFree(o.dur||1.2))return;e.doomT=DOOM[1]+rand(1);doom(e,o)};
/* after the blow: the body flies along a line */
const dart=(e,ang,len,sec=.24)=>{act(e,sec+.6,[[0,()=>{e.ghost=true;e.model.play("strike",{dur:sec+.1});NB.fx.trail(e,{school:e.def.school||"steel",dur:sec+.1})}],[sec,()=>{e.ghost=false}]],{tok:false,tick(e,a,dt){if(a.t<sec)glide(e,ang,len/sec,dt)}})};
const burst=(q,sch,s)=>{boom(q,{crack:1,shake:.55,sfx:s||"bossSlam"});NB.fx.ring(q.x,q.z,q.r,{school:sch,dur:.5})};
const A=(name,col,desc,o,more)=>Object.assign({name,col,desc,doom:o,tick:doomTick(o)},more);
const AFFIX={
 drumming:A("Drum-Hearted","#ffd05a","Its great drum beat is deadly. Leave the ring.",{name:"Great Drum Beat",reach:5.5,shapes:()=>[{r:5,onEnd:q=>{burst(q,"radiant","warDrum");NB.fx.ring(q.x,q.z,q.r*.6,{school:"radiant",dur:.35})}}]}),
 lacquered:A("Lacquered","#a9c0dc","One wide sweep is deadly. Get behind it.",{name:"Wide Sweep",reach:5.4,school:"steel",shapes:(e)=>[{shape:"cone",ang:e.face,len:6.4,arc:2.5,onEnd:q=>{swipe(q,1);NB.fx.slash(q.x,q.z,q.ang,{school:"steel",len:q.len*.7,arc:q.arc,y:.7,dir:-1,heavy:true});sfx("foeSwing",e,{pitch:.6})}}]}),
 smouldering:A("Smouldering","#ff7038","Its lane of fire is deadly, and burns on for a while.",{name:"Lane of Fire",reach:9,school:"ember",shapes:(e)=>[{shape:"line",ang:e.face,len:11,w:3.2,status:"burn",statusDur:1.5,onEnd:q=>{lane(q,"ember",7,{n:16,size:.34});sfx("fire",e);for(const k of[2.4,5.2,8])pool(e,q.x+sin(q.ang)*k,q.z+cos(q.ang)*k,1.5,2.8,{school:"ember",visual:"fire",dmg:3,delay:.4})}}]}),
 riverborn:A("River-Cold","#8fe6ff","A block of ice falls where you stand, and it is deadly.",{name:"Falling Ice",reach:11,school:"rime",shapes:(e,t,D)=>{const p=inRoom(t.x,t.z,1);drop(e,p.x,p.z,D,{school:"rime",visual:"rock"});return[{x:p.x,z:p.z,r:3.6,status:"chill",statusDur:1.6,onEnd:q=>{burst(q,"rime","freeze");pool(e,q.x,q.z,2.8,2.5,{school:"rime",visual:"frost",dmg:0,status:"chill"})}}]}}),
 cloudshod:A("Cloud-Shod","#c8f06a","Quick on its feet. Its long charge is deadly.",{name:"Charge Through the Clouds",reach:10,dur:1.1,school:"gale",shapes:(e)=>[{shape:"line",ang:e.face,len:e.chg=Math.min(11,reach(e,e.face,11)),w:2.3,onEnd:q=>{lane(q,"gale",6,{n:9});sfx("gust",e)}}],done:e=>dart(e,e.face,Math.max(1,e.chg-1))},{init(e){e.speed*=1.25;e.hurry*=.75}}),
 twofold:A("Twofold","#c99bff","Two blades cross where you stand: deadly. Two small ones jump out of its broken armour.",{name:"Crossed Blades",reach:9,school:"hollow",shapes:(e,t)=>{const p=inRoom(t.x,t.z,.6);return[-1,1].map(k=>{const a=e.face+k*.8;return{shape:"line",x:p.x-sin(a)*5,z:p.z-cos(a)*5,ang:a,len:10,w:1.9,onEnd:q=>{NB.fx.beam(q.x,.9,q.z,q.x+sin(a)*10,.9,q.z+cos(a)*10,{school:"hollow",w:.4,dur:.3});lane(q,"hollow",5,{n:7});if(k>0)sfx("foeSwing",e,{pitch:.7})}}})}},{broke(e){for(const q of[-1,1]){const p=C.free(e.x+q*1.5,e.z,.7);NB.fx.spawn(p.x,p.z,{region:e.def.region,dur:.4});C.after(.4,()=>{if(HERO()&&HERO().alive)NB.foes.spawn(e.type,p.x,p.z,{add:true,hp:.7,name:"Lesser "+e.def.name})})}}}),
 lifethief:A("Life-Stealing","#ff5f86","Its ring of blood is deadly. Only close to it are you safe.",{name:"Ring of Blood",reach:8,dur:1.3,school:"hollow",shapes:()=>[{shape:"ring",inner:2.7,r:7.4,knock:0,onEnd:q=>{NB.fx.ring(q.x,q.z,q.r,{school:"hollow",dur:.5});NB.fx.ring(q.x,q.z,q.inner,{school:"hollow",dur:.5});for(let i=0;i<12;i++){const a=i/12*TAU,k=(q.inner+q.r)/2;NB.fx.burst(q.x+sin(a)*k,.5,q.z+cos(a)*k,{school:"hollow",n:7,speed:4,size:.28,up:3})}sfx("bossSlam",q,{pitch:.8})}}]}),
 bannered:A("Standard-Bearing","#fff0c0","Its three spears are deadly. Other foes near it run faster.",{name:"Three Spears",reach:9,shapes:(e)=>[-.52,0,.52].map(k=>({shape:"line",ang:e.face+k,len:11,w:1.7,onEnd:q=>{NB.fx.beam(q.x,1,q.z,q.x+sin(q.ang)*11,1,q.z+cos(q.ang)*11,{school:"radiant",w:.45,dur:.3});lane(q,"radiant",5,{n:7});if(!k)sfx("foeSwing",e,{pitch:.7})}}))},{init(e){e.wardFx=NB.fx.aura(e,{school:"radiant",dur:9999,r:5})},die(e){e.wardFx&&e.wardFx.end&&e.wardFx.end()}}),
 thunderpaid:A("Thunder-Calling","#9fd0ff","Its thunder follows you, then stops and strikes. That one is deadly.",{name:"Order of Thunder",reach:13,dur:1.35,school:"gale",shapes:(e,t)=>[{x:t.x,z:t.z,r:2.9,follow:t.spot?undefined:t,onEnd:q=>{burst(q,"gale","beam");NB.fx.beam(q.x,11,q.z,q.x,.1,q.z,{school:"gale",w:1,dur:.35});NB.render.light&&NB.render.light(q.x,2,q.z,"#bfe0ff",60,.4,12)}}]}),
 shorttempered:A("Short-Tempered","#ff4a3a","It leaps on you, and the landing is deadly. Faster below half health.",{name:"Leap of Rage",reach:9,school:"ember",shapes:(e,t)=>{const p=e.leapTo=inRoom(t.x,t.z,1.2);return[{x:p.x,z:p.z,r:3.7,onEnd:q=>burst(q,"ember")}]},done(e){const p=e.leapTo;if(p){NB.fx.trail(e,{school:"ember",dur:.2});e.x=p.x;e.z=p.z;C.collide(e)}}},{init(e){e.mad=false}})
};
{const plain=AFFIX.shorttempered.tick;AFFIX.shorttempered.tick=function(e,dt){if(!e.mad&&!(e.plate>0)&&e.hp<e.maxHp*.5){e.mad=true;e.hurry*=.55;e.speed*=1.2;callout(e,"Enraged","#ff8a6a");sfx("bossRoar",e,{vol:.5,pitch:1.5});NB.fx.ring(e.x,e.z,2.6,{school:"ember",dur:.5})}plain(e,dt)}}
{const plain=AFFIX.bannered.tick;AFFIX.bannered.tick=function(e,dt){if((e.waveT=(e.waveT||0)-dt)<=0){e.waveT=.8;for(const o of NB.ents)if(o!==e&&o.alive&&o.foe&&!o.elite&&!o.boss&&NB.dist(o,e)<5+o.r)C.status(o,"swift",{dur:1.1,src:e})}plain(e,dt)}}
/* the thunder lets go of its victim a good half second before it strikes */
NB.on("deadly",({q})=>{if(q.follow&&q.follow===HERO())C.after(Math.max(.1,q.dur-.6),()=>{q.follow=null})});
/* ================= bosses: behaviour ================= */
const P=(e,a,o)=>e.model.play(a,typeof o==="number"?{dur:o}:o);
const stagger=(e,sec)=>{cancel(e);e.stagger=true;e.stagEnd=NB.time+sec;if(!(e.brokenT>0))C.status(e,"offbalance",{dur:sec});P(e,"stagger",{loop:true});sfx("bossSlam",e,{vol:.6});NB.fx.ring(e.x,e.z,e.r+1.6,{school:"radiant",dur:.5});if(e.model.hit)e.model.hit(PI,1.4,true)};
/* each new phase a king puts on armor. Until it breaks nothing hurts him, and when it does he stands open like an elite */
const KINGPLATE=.09,rearm=e=>C.plate(e,e.maxHp*KINGPLATE*(e.def.plate||1));
const FALL=[.67,.34];
function phaseUp(e){
  const n=++e.phase,d=e.def;cancel(e);if(e.cast){e.mute=true;C.interrupt(e,true);e.mute=false}freeTrap(true);dark.want=0;
  e.inv=.4;rearm(e);e.hurry=[1,1,.78,.6][n]/FS();e.cd=0;e.y=0;e.next=null;
  act(e,1.7,[[0,()=>{P(e,"raise",1.1);sfx("bossPhase",e);sfx("bossRoar",e);NB.ui.banner(e.name,d.phases[n-2],{boss:true});tele(e,{r:5.2,dur:1.1,dmg:12,school:d.school,knock:16,onEnd:q=>{boom(q,{crack:1,shake:.9,sfx:"bossSlam"});NB.fx.ring(q.x,q.z,8,{school:d.school,dur:.7})}})}],[1.06,()=>{if(d.morph)d.morph(e,n);P(e,"slam",.6)}],[1.3,()=>d.onPhase(e,n)]]);
  NB.emit("bossPhase",{ent:e,phase:n});
}
function bossAI(e,dt){
  const d=e.def,t=look(e);if(e.cd>0)e.cd-=dt;for(let i=0;i<e.cds.length;i++)if(e.cds[i]>0)e.cds[i]-=dt;
  if(e.born>0){e.born-=dt;C.halt(e);if(t)e.face=NB.ang(e,t);return}
  if(e.stagger){C.halt(e);return}
  if(e.phase<3&&e.hp/e.maxHp<FALL[e.phase-1]&&e.inv<=0){phaseUp(e);return}
  if(e.cast){C.halt(e);if(t)face(e,t,2,dt);return}
  if(e.act){runAct(e,dt);return}
  if(!t){search(e,dt);return}
  const dist=NB.dist(e,t)-t.r-e.r*.5;
  /* from the second phase on a pattern may run straight into another one (a.then); after such a pair he has to catch his breath */
  if(e.next&&e.cd>.15&&!e.rest)e.cd=.15;
  if(e.cd<=0){let i=-1,linked=false;if(e.next){const n=e.next;e.next=null;i=d.atk.findIndex(a=>a.id===n);const a=d.atk[i];if(!a||dist<(a.min||0)||dist>(a.max??99)||(a.phase||1)>e.phase||(a.until&&e.phase>a.until)||(a.when&&!a.when(e,t,dist)))i=-1;linked=i>=0}
    if(i<0)i=pickAtk(e,t,dist);
    if(i>=0){const a=d.atk[i];e.lastA=a;e.cds[i]=Math.max(e.cds[i],a.cd||0);C.halt(e);if(linked){note("chain");e.breath=true}else if(e.phase>1&&a.then&&chance(e.phase>2?.6:.42))e.next=pick(a.then);a.go(e,t,dist);return}}
  if(e.breath){e.breath=false;e.cd=Math.max(e.cd,1.5)}
  const[a,b]=e.pref||d.pref;if(dist>b)go(e,NB.ang(e,t),1,dt);else if(dist<a)go(e,NB.ang(t,e),.5,dt);else orbit(e,t,dist,dt,(a+b)/2,.5);
  face(e,t,d.turn,dt);
}
/* spray of bursts along a lane */
const lane=(q,sch,n=5,o={})=>{for(let i=1;i<=n;i++){const k=q.len*i/(n+.5);NB.fx.burst(q.x+sin(q.ang)*k,.25,q.z+cos(q.ang)*k,Object.assign({school:sch,n:8,speed:3.5,size:.24,up:4},o))}};
const ringHit=(q,sch,s)=>{NB.fx.ring(q.x,q.z,q.r,{school:sch,dur:.45});sfx(s||"slam",q)};
const reach=(e,ang,max=24)=>{let l=0;while(l<max&&!wall(e.x+sin(ang)*(l+.4),e.z+cos(ang)*(l+.4),e.r*.9))l+=.4;return l};
/* full circle of orbs with one gap to slip through */
const orbs=(e,n,gap,off,o)=>{const g=Math.floor(rand(n));for(let i=0;i<n;i++){if((i-g+n)%n<gap)continue;shot(e,off+i/n*TAU,o)}};
/* a heavy swing of a boss: cone, warning, slash */
const cut=(e,o)=>{P(e,o.an,o.dur);tele(e,{shape:"cone",len:o.len,arc:o.arc,dur:o.dur,dmg:o.dmg,knock:o.knock||8,dir:o.dir||1,onEnd:q=>{swipe(q,1);sfx("foeSwing",e,{pitch:.7})}})};
/* smash at a spot in front */
const smash=(e,k,o)=>{const a=e.face;tele(e,{x:e.x+sin(a)*k,z:e.z+cos(a)*k,r:o.r,dur:o.dur,dmg:o.dmg,school:o.school||"steel",knock:o.knock||12,onEnd:q=>{boom(q,{crack:1,shake:o.shake||.6,sfx:"bossSlam"});o.end&&o.end(q)}})};

/* ---- the shut cymbals: whoever stands on the mark is locked in until they break or tire ---- */
let held=null;
const freeTrap=quiet=>{const k=held;held=null;if(!k)return;const p=k.p;if(NB.lock===p)C.setLock(k.lock&&k.lock.alive?k.lock:null);if(p.alive&&!p.gone){p.team="none";p.untargetable=true;p.model.play("open",{dur:.6,hold:true});p.op=1;C.after(.55,()=>{if(!p.gone)C.remove(p)});if(!quiet)sfx("shieldBlock",p,{pitch:.7})}};
const shutTrap=(e,x,z)=>{
  const p=prop("trapcym",x,z,{h:3,r:2,op:1,name:"Golden Cymbals"});p.model.appear(.35);p.model.play("wind",{dur:1.5,hold:true});let got=false;sfx("shieldBlock",p,{pitch:1.3,vol:.6});
  tele(e,{x,z,r:2.1,dur:1.5,dmg:14,school:"radiant",knock:0,
   onHit:h=>{if(h===HERO()&&h.alive)got=true},
   onEnd:q=>{p.model.play("shut",{dur:.4,hold:true});sfx("cymbalShut",p);NB.render.shake(.6);NB.fx.ring(x,z,3.4,{school:"radiant",dur:.5});chips("gold",x,1.2,z,0,PI,14,4,5,1.2);
    if(got&&e.alive){const hp=Math.round(e.maxHp*.018);Object.assign(p,{trap:true,team:"foe",untargetable:false,hp,maxHp:hp,op:.4,mass:99});p.onDeath=()=>{p.team="none";const b=held&&held.e;held=null;if(NB.lock===p)C.setLock(e.alive?e:null);sfx("cymbalClash",p,{pitch:1.15});NB.render.shake(.8);NB.fx.explode(x,z,3,{school:"radiant",dur:.4});if(b&&b.alive&&!b.stagger){if(b.cast){b.mute=true;C.interrupt(b,true);b.mute=false}stagger(b,3)}};
      held={p,e,t:0,tk:.9,lock:NB.lock};C.setLock(p);HERO().kx=HERO().kz=0;NB.emit("warn","Break the cymbals!")}
    else C.after(.45,()=>{if(!p.gone){p.model.play("open",{dur:.5,hold:true});C.after(.5,()=>{if(!p.gone)C.remove(p)})}})}});
  /* if the boss falls or is staggered before they close, the pair drops harmlessly */
  p.ai=()=>{if(held&&held.p===p)return;p.age=(p.age||0)+NB.dt;if(p.age<1.5&&(!e.alive||!C.teles.some(q=>q.src===e&&q.x===x&&q.z===z))&&!p.off){p.off=1;p.model.play("open",{dur:.5,hold:true});C.after(.5,()=>{if(!p.gone)C.remove(p)})}};
};
const trapStep=dt=>{const k=held;if(!k)return;const h=HERO(),p=k.p;k.t+=dt;if(p.gone){held=null;return}if(!h||!h.alive||!k.e.alive||k.t>4){freeTrap();return}
  const dx=h.x-p.x,dz=h.z-p.z,d=hyp(dx,dz);if(d>3.4){freeTrap();return}if(d>1.2){h.x=p.x+dx/d*1.2;h.z=p.z+dz/d*1.2;h.kx=h.kz=0}
  k.tk-=dt;if(k.tk<=0){k.tk=1;p.model.hit(rand(TAU),.6,false);C.damage(k.e,h,7,{school:"radiant",kind:"zone"});sfx("shieldBlock",p,{pitch:.8,vol:.7});NB.fx.ring(p.x,p.z,1.9,{school:"radiant",dur:.3})}};
/* a thrown disc: flies out along a marked lane, hangs there spinning, comes home along the same lane */
const disc=(e,ang,delay,dmg)=>{const len=Math.max(4,Math.min(13,reach(e,ang,14)+.4)),x=e.x,z=e.z,ex=x+sin(ang)*len,ez=z+cos(ang)*len;
  const back=()=>{if(!e.alive)return;tele(e,{shape:"line",x:ex,z:ez,ang:ang+PI,len,w:1.7,dur:.75,dmg,school:"radiant",knock:7,onEnd:()=>sfx("foeSwing",e,{pitch:1.4})})};
  tele(e,{shape:"line",ang,len,w:1.7,dur:.8+delay,dmg,school:"radiant",knock:7,onEnd:()=>{sfx("cymbalClash",e,{vol:.6,pitch:1.25});const p=prop("flycym",x,z,{h:.6});let t=0,b=false;
    p.ai=(o,dt)=>{t+=dt;if(!e.alive&&!p.off){p.off=1;scrap(p);return}const k=t<.22?t/.22:t<1.35?1:1-Math.min(1,(t-1.35)/.22);p.x=lerp(x,ex,k);p.z=lerp(z,ez,k);if(t>.6&&!b){b=true;back()}if(chance(dt*30))chips("gold",p.x,.9,p.z,rand(TAU),PI,1,1.5,1.5,.6);if(t>1.6&&!p.off){p.off=1;scrap(p)}}}})};

const wet=(e,x,z,r=2,dur=15)=>{e.puds=(e.puds||[]).filter(z1=>z1.t<z1.dur);if(e.puds.length>7){const o=e.puds.shift();o.t=o.dur}const z1=pool(e,x,z,r,dur,{school:"rime",visual:"field",dmg:0,status:"chill",delay:.4});e.puds.push(z1);e.pools=e.puds.slice();return z1};
/* a hero who stands still in front of a king: a marked spot under his feet, whatever the king is doing just now */
const underfoot=(e,h,o)=>{const p=inRoom(h.x,h.z,1);if(o.lob)lob(e,p.x,p.z,.95,{school:o.school,visual:o.lob,high:5});else drop(e,p.x,p.z,.95,{school:o.school,visual:o.drop,r:.01});C.telegraph({src:e,x:p.x,z:p.z,r:o.r,dur:.95,dmg:o.dmg,school:o.school,knock:4,onEnd:q=>{boom(q,{sfx:o.sfx,crack:1});o.end&&o.end(q)}})};
Object.assign(TYPES,{
/* ---------------------------------------------------------------- region 0 */
answers:{name:"King of Miraculous Answers",title:"Runaway of the Lotus Pond",region:0,role:"boss",boss:true,school:"rime",hp:1500,r:1.35,h:4.3,speed:2.7,mass:40,turn:2.8,accel:5,gap:[.9,1.4],pref:[1.6,3.8],phases:["The river comes up to look at him","He has never lost a petal before"],flush:(e,h)=>underfoot(e,h,{lob:"orb",r:1.9,dmg:14,school:"rime",sfx:"splash",end:q=>e.alive&&wet(e,q.x,q.z,1.8,8)}),blurb:"Nine years of listening to sutras in a pond, and all he learned was how to be prayed to.",
 onPhase(e,n){summon(e,"carpguard",2);if(n===3)summon(e,"prawnspear",1);for(let i=0;i<3;i++){const p=NB.room.spawnPoint?NB.room.spawnPoint(HERO()||e):inRoom(rand(-8,8),rand(-6,6),2);wet(e,p.x,p.z,2.1)}},
 atk:[
  {id:"sweep",then:["whirl","pearls"],w:4,max:4.4,go(e,t){e.face=NB.ang(e,t);const p=e.phase,s=[[0,()=>cut(e,{an:"wind",dur:.85,len:5.9,arc:2.3,dmg:20,knock:9})],[.8,()=>P(e,"strike",.35)]];
    if(p>1)s.push([1.15,()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1.2);cut(e,{an:"wind2",dur:.75,len:5.9,arc:2.3,dmg:20,knock:9,dir:-1})}],[1.85,()=>P(e,"strike2",.35)]);
    if(p>2)s.push([2.2,()=>{P(e,"raise",.85);e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1.2);smash(e,2.6,{r:3.4,dur:.85,dmg:24,school:"rime",end:q=>wet(e,q.x,q.z,2)})}],[3.0,()=>P(e,"slam",.5)]);
    act(e,[0,1.35,2.4,3.6][p],s)}},
  /* the lotus bud on a full turn: he drifts after you and gets dizzy */
  {id:"whirl",w:3,cd:10,max:9,go(e,t){const n=e.phase>1?6:4,b=.55,w=.95;act(e,w+n*b+.15,[[0,()=>{P(e,"spinW",w);sfx("foeCast",e);tele(e,{r:3.5,dur:w,follow:e,dmg:18,knock:10,onEnd:q=>{ringHit(q,"rime","hammerSpin");P(e,"spin",{loop:true})}})}],
     ...Array.from({length:n-1},(_,i)=>[w+i*b,()=>tele(e,{r:3.5,dur:b,follow:e,dmg:14,knock:8,onEnd:q=>{swipe(Object.assign({},q,{len:3.5,arc:5.5,ang:e.face+i*2}),1);sfx("hammerSpin",e)}})]),[w+(n-1)*b+.1,()=>stagger(e,1.7)]],{tick(e,a,dt){if(a.t>w&&a.t<w+(n-1)*b)glide(e,NB.ang(e,aimAt(t,e)),e.phase>2?4.3:3.5,dt)}})}},
  /* spills the river: three splashes that stay as puddles */
  {id:"spill",then:["freeze","tide"],w:4,cd:7,go(e,t){const n=2+e.phase,s=[[0,()=>{P(e,"raise",.7);sfx("foeCast",e)}],[.68,()=>P(e,"slam",.5)]];for(let i=0;i<n;i++)s.push([.3+i*.26,()=>{const h=aimAt(t,e),a=rand(TAU),k=i?rand(2,4.6):0,p=inRoom(h.x+sin(a)*k,h.z+cos(a)*k,1.3);tele(e,{x:p.x,z:p.z,r:2,dur:1,dmg:14,school:"rime",onEnd:q=>{boom(q,{sfx:"splash"});wet(e,q.x,q.z)}});lob(e,p.x,p.z,1,{school:"rime",visual:"orb",high:3.4,r:.01})}]);act(e,1.5+n*.26,s,{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
  /* and then he breathes on it */
  {id:"freeze",w:8,cd:9,when:e=>e.puds&&e.puds.filter(z=>z.t<z.dur-1).length>1,go(e){const l=(e.puds||[]).filter(z=>z.t<z.dur-.5);act(e,2.1,[[0,()=>{P(e,"raise",1.25);sfx("frost",e);for(const z of l){z.dur=Math.max(z.dur,z.t+1.5);tele(e,{x:z.x,z:z.z,r:z.r+.35,dur:1.25,dmg:17,school:"rime",status:"freeze",statusDur:.75,onEnd:q=>{z.t=z.dur;boom(q,{crack:1,sfx:"freeze"});if(e.alive)pool(e,q.x,q.z,q.r-.3,3,{school:"rime",visual:"frost",dmg:0,status:"chill"})}})}e.puds=[]}],[.5,()=>sfx("freezeOver",e)],[1.2,()=>{P(e,"slam",.5);NB.render.shake(.4)}]])}},
  /* under the water, up under your feet */
  {id:"dive",then:["pearls"],w:4,cd:11,min:2.6,go(e,t){const n=Math.min(2,e.phase),one=1.45,s=[[0,()=>{P(e,"dive",{dur:.55,hold:true});sfx("splash",e);NB.fx.ring(e.x,e.z,2.8,{school:"rime",dur:.5})}],[.5,()=>{e.inv=Math.max(e.inv,n*one+.1);e.under=true;e.ghost=true}]];
    for(let i=0;i<n;i++)s.push([.6+i*one,()=>{const h=aimAt(t,e),p=inRoom(h.x+(h.vx||0)*.2,h.z+(h.vz||0)*.2,1.5),q=C.free(p.x,p.z,e.r);e.dx=q.x;e.dz=q.z;e.ox=e.x;e.oz=e.z;e.dt0=e.act.t;P(e,"dive",{dur:.01,hold:true});tele(e,{x:q.x,z:q.z,r:3.1,dur:1.1,dmg:24,school:"rime",knock:14,onEnd:z=>{boom(z,{crack:1,shake:.6,sfx:"splash"});NB.fx.ring(z.x,z.z,4.6,{school:"rime",dur:.5});if(e.alive)wet(e,z.x,z.z,2)}})}],[.6+i*one+1.0,()=>{P(e,"breach",.62);if(i===n-1){e.inv=0;e.under=false}}]);
    act(e,.6+n*one+.35,s,{tick(e,a,dt){if(e.dt0!==undefined&&a.t>.6){const k=clamp((a.t-e.dt0)/.85,0,1);e.x=lerp(e.ox,e.dx,k*k*(3-2*k));e.z=lerp(e.oz,e.dz,k*k*(3-2*k));if(k<1&&chance(dt*26))NB.fx.burst(e.x,.15,e.z,{school:"rime",n:4,speed:2.4,size:.2,up:3})}}})}},
  {id:"tide",then:["dive","pearls"],w:3,cd:9,go(e,t){const rm=NB.room,h=aimAt(t,e),fl=chance(.5),set=(off,fl)=>()=>{const Wd=fl?rm.d:rm.w,L=fl?rm.w:rm.d,c=fl?h.z:h.x,k=((c+off+Wd/2)%4.2+4.2)%4.2;let first=true;for(let u=-Wd/2+k;u<Wd/2;u+=4.2){const f=first;first=false;tele(e,{shape:"line",x:fl?-L/2:u,z:fl?u:-L/2,ang:fl?PI/2:0,len:L,w:2,dur:1.05,dmg:17,school:"rime",onEnd:q=>{lane(q,"rime");if(f)sfx("splash",e)}})}};
    const s=[[0,()=>{P(e,"raise",1.05);set(0,fl)()}],[1.02,()=>P(e,"slam",.4)],[1.15,()=>{P(e,"raise",1);set(2.1,fl)()}],[2.15,()=>P(e,"slam",.5)]];if(e.phase>2)s.push([2.35,()=>{P(e,"raise",1);set(0,!fl)()}],[3.35,()=>P(e,"slam",.5)]);act(e,e.phase>2?3.8:2.6,s)}},
  {id:"pearls",w:3,cd:6,min:2.5,go(e,t){const a0=rand(TAU),f=i=>()=>{P(e,"slam",.4);sfx("foeShoot",e);if(e.phase>1)orbs(e,16,4,a0+i*PI/16,{speed:5.2,dmg:12,r:.32,range:20,y:1});else{const a=NB.ang(e,aimAt(t,e));for(let k=-3;k<=3;k++)shot(e,a+(k+(i%2)*.5)*.24,{speed:5.8,dmg:12,r:.32,range:18,y:1})}};act(e,2.6,[[0,()=>{P(e,"raise",.85);sfx("foeCast",e)}],[.85,f(0)],[1.25,()=>P(e,"raise",.3)],[1.6,f(1)]],{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
  /* second half: a wall of water crosses the hall. It has one gap, and it breaks on anything that stands */
  {id:"wall",phase:2,then:["pearls"],w:5,cd:13,first:3,go(e,t){const n=e.phase>2?2:1,s=[[0,()=>{P(e,"raise",1.05);sfx("foeCast",e);sfx("wave",e,{vol:.8})}],[1,()=>P(e,"slam",.5)]];const side0=chance(.5)?1:-1;
    for(let k=0;k<n;k++)s.push([k*1.7,()=>{const rm=NB.room,sd=k?-side0:side0,x0=sd*(rm.w/2-1.1),h=aimAt(t,e),D=rm.d-1.2,m=Math.floor(D/1.55),gap=clamp(Math.round((h.z+rand(-6,6)+D/2)/1.55),2,m-3);
      tele(e,{shape:"line",x:x0,z:-rm.d/2,ang:0,len:rm.d,w:2.2,dur:1.1,dmg:18,school:"rime",onEnd:q=>{sfx("splash",e);sfx("wave",e,{vol:.7});if(!e.alive)return;for(let i=0;i<=m;i++){if(i>=gap-1&&i<=gap+2)continue;shot(e,-sd*PI/2,{x:x0,z:-D/2+i*1.55,y:.8,speed:6.2,dmg:17,r:.72,range:rm.w-2.4,school:"rime",visual:"wave",knock:6})}}})}]);
    act(e,1.6+(n-1)*1.7,s,{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
  {id:"prayer",w:9,cd:26,first:9,go(e){cast(e,"Answer a Prayer",3.2,"rime",()=>{sfx("heal",e);sfx("splash",e);C.heal(e,e,e.maxHp*.025);NB.fx.ring(e.x,e.z,9,{school:"rime",dur:.8});for(let i=0;i<4;i++){const p=NB.room.spawnPoint?NB.room.spawnPoint(HERO()||e):inRoom(rand(-8,8),rand(-6,6),3);wet(e,p.x,p.z,2.4,12)}if(count("carpguard")<2)summon(e,"carpguard",e.phase>1?2:1)})}}]},

/* ---------------------------------------------------------------- region 1: one king, three bodies */
bull:{name:"Bull Demon King",title:"Great Sage Who Levels Heaven",model:"bull1",region:1,role:"boss",boss:true,school:"ember",hp:1500,r:1.1,h:3.9,speed:3.3,mass:60,turn:3,accel:5,gap:[.9,1.3],pref:[1.6,4],phases:["He puts down the cudgel, and his hands","This is what he looks like when nobody is visiting"],flush:(e,h)=>underfoot(e,h,{lob:"rock",r:1.9,dmg:20,school:"ember",sfx:"fire",end:q=>e.alive&&pool(e,q.x,q.z,1.4,3,{school:"ember",visual:"fire",dmg:5})}),blurb:"Five hundred years ago he and Wukong were sworn brothers. There was a disagreement about a son, then about a fan.",
 morph(e,n){const o=e.model;NB.scene.remove(o.root);o.dispose();const m=e.model=NB.models.foe(n===2?"bull2":"bull3");NB.scene.add(m.root);m.root.position.set(e.x,0,e.z);m.root.rotation.y=e.face;m.appear(.45);e.r=n===2?1.5:2.15;e.h=m.h;e.speed=n===2?4.4:3.6;e.pref=n===2?[2,5]:[2.4,5];C.collide(e);
   NB.fx.explode(e.x,e.z,n===2?3.5:5,{school:"ember",dur:.6});chips("iron",e.x,1.8,e.z,0,PI,n===2?40:22,8,8,1.6);if(n===3)chips("fur",e.x,2,e.z,0,PI,40,7,8,2,CC.bull3);sfx("bossRoar",e,{pitch:n===2?.9:.7});NB.render.shake(1)},
 onPhase(e,n){if(n===2)summon(e,"emberape",2);else{summon(e,"foxfire",3);summon(e,"emberape",1)}},
 atk:[
  {id:"cudgel",until:1,then:["stamp"],w:4,max:4,go(e,t){e.face=NB.ang(e,t);const re=()=>e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1.1);act(e,3.4,[[0,()=>cut(e,{an:"wind",dur:.8,len:5.6,arc:2.1,dmg:24,knock:8})],[.76,()=>P(e,"strike",.35)],[1.02,()=>{re();cut(e,{an:"wind2",dur:.68,len:5.6,arc:2.1,dmg:24,knock:8,dir:-1})}],[1.66,()=>P(e,"strike2",.35)],[1.95,()=>{re();P(e,"raise",.85);tele(e,{shape:"line",ang:e.face,len:9.5,w:2.3,dur:.85,dmg:32,knock:14,onEnd:q=>{lane(q,"ember",6);NB.fx.ground(q.x+sin(q.ang)*3,q.z+cos(q.ang)*3,2,{school:"steel",dur:3});NB.render.shake(.7);sfx("bossSlam",e)}})}],[2.76,()=>P(e,"slam",.6)]],{tick(e,a,dt){if((a.t>.76&&a.t<.9)||(a.t>1.66&&a.t<1.8))glide(e,e.face,5,dt)}})}},
  {id:"split",until:1,w:3,cd:7,min:2,go(e,t){const a0=NB.ang(e,t);e.face=a0;const set=(l,d)=>()=>{l.forEach((k,i)=>tele(e,{shape:"line",ang:a0+k,len:13,w:1.6,dur:d,dmg:24,school:"ember",onEnd:q=>{lane(q,"ember",6);if(!i){sfx("bossSlam",e);NB.render.shake(.4)}}}))};act(e,2.8,[[0,()=>{P(e,"raise",1);set([-.55,0,.55],1)()}],[.95,()=>P(e,"slam",.35)],[1.12,()=>{P(e,"raise",.95);set([-.85,-.28,.28,.85],.95)()}],[2.02,()=>P(e,"slam",.5)]])}},
  {id:"stamp",until:1,w:3,cd:5,max:4.5,go(e){act(e,2.5,[[0,()=>{P(e,"stamp",.95);tele(e,{r:4.2,dur:.95,dmg:26,knock:13,onEnd:q=>boom(q,{crack:1,shake:.8,sfx:"bossSlam"})})}],[.92,()=>P(e,"stampD",.5)],[1.05,()=>tele(e,{shape:"ring",inner:4.2,r:7.4,dur:.85,dmg:22,school:"ember",onEnd:q=>ringHit(q,"ember","fire")})]])}},
  {id:"bash",until:1,w:3,cd:6,min:4,go:(e,t,d)=>rush(e,t,{wind:.85,time:.36,len:clamp(d+2,4,11),w:2.5,dmg:26,knock:16,anim:"lean",strike:"rush",cry:"bossRoar",rec:.7})},
  {id:"rocks",until:2,then:["charge","stampede"],w:3,cd:7,min:2.5,go(e,t){const n=4+e.phase*2,s=[[0,()=>P(e,e.phase>1?"wind":"stamp",.5)],[.5,()=>P(e,e.phase>1?"slam":"stampD",.4)]];for(let i=0;i<n;i++)s.push([.45+i*.17,()=>{const h=aimAt(t,e),a=rand(TAU),k=i%3?rand(1.8,4.6):0,p=inRoom(h.x+sin(a)*k,h.z+cos(a)*k,1);sfx("foeShoot",e,{vol:.6});lob(e,p.x,p.z,1.1,{school:"ember",visual:"rock",high:4.5});tele(e,{x:p.x,z:p.z,r:1.9,dur:1.1,dmg:20,school:"ember",onEnd:q=>{boom(q,{sfx:"fire",crack:1});if(i%2)pool(e,q.x,q.z,1.4,2.8,{school:"ember",visual:"fire",dmg:5})}})}]);act(e,2+n*.17,s,{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
  /* on all fours he runs until something stops him. Let it be a wall */
  {id:"charge",phase:2,w:6,min:3,cd:9,when:(e,t)=>reach(e,NB.ang(e,t))>4.5,go(e,t){const N=e.phase>2?1:2,one=k=>{const h=aimAt(t,e),len=Math.max(3,reach(e,NB.ang(e,h)));rush(e,h,{wind:k?.75:1.05,time:len/21,len,w:e.r*2+.5,dmg:30,knock:18,anim:"lean",strike:"rush",cry:"bullCharge",rec:.4,tick(e,dt){if(e.phase>2){e.fT=(e.fT||0)-dt;if(e.fT<=0){e.fT=.11;pool(e,e.x,e.z,1.5,4,{school:"ember",visual:"fire",dmg:6,delay:.5})}}if(chance(dt*24))NB.fx.burst(e.x,.2,e.z,{school:"steel",n:5,speed:3,size:.24,up:3})},end(e){NB.render.shake(.9);NB.fx.ground(e.x,e.z,2.6,{school:"steel",dur:3});sfx("bossSlam",e);if(k<N-1)one(k+1);else stagger(e,2.6)}})};one(0)}},
  {id:"gore",phase:2,then:["kick","quake"],w:4,max:4.2,go(e,t){e.face=NB.ang(e,t);const g=(d,dur)=>()=>{e.face=NB.turn(e.face,NB.ang(e,aimAt(t,e)),1);P(e,"gore",dur);tele(e,{shape:"cone",len:4.4+e.r,arc:1.9,dur,dmg:26,knock:16,dir:d,onEnd:q=>{swipe(q,1);sfx("foeSwing",e,{pitch:.6})}})};act(e,2.5,[[0,g(1,.8)],[.76,()=>P(e,"goreS",.35)],[1.05,g(-1,.7)],[1.72,()=>P(e,"goreS",.4)]],{tick(e,a,dt){if((a.t>.76&&a.t<.92)||(a.t>1.72&&a.t<1.88))glide(e,e.face,6,dt)}})}},
  {id:"quake",phase:2,then:["charge","gore"],w:3,cd:7,go(e){const b=2.9,o=e.r-.9,n=3+(e.phase>2?1:0),s=[[0,()=>{P(e,"raise",1.05);sfx("foeCast",e)}],[1.0,()=>P(e,"slam",.8)]];for(let i=0;i<n;i++)s.push([i*.42,()=>tele(e,{shape:i?"ring":"circle",inner:i?o+i*b:0,r:o+(i+1)*b,dur:1.05,dmg:25,school:i?"ember":"steel",knock:8,onEnd:q=>{NB.fx.ring(q.x,q.z,q.r,{school:"ember",dur:.45});if(!i)NB.fx.ground(q.x,q.z,q.r*.9,{school:"steel",dur:3});sfx(i?"slam":"bossSlam",q);NB.render.shake(i?.35:.8)}})]);act(e,3.1,s.sort((x,y)=>x[0]-y[0]))}},
  {id:"kick",phase:2,w:12,cd:5,max:4,when:(e,t)=>abs(NB.wrap(NB.ang(e,t)-e.face))>1.7,go(e){const a=e.face+PI;act(e,1.4,[[0,()=>{P(e,"kickW",.65);tele(e,{shape:"cone",ang:a,len:4+e.r,arc:1.7,dur:.7,dmg:28,knock:20,onEnd:q=>{swipe(q,1);sfx("bossSlam",e,{pitch:1.3})}})}],[.64,()=>P(e,"kick",.45)]])}},
  {id:"breath",phase:3,then:["quake","charge"],w:4,cd:7,go(e,t){const a0=NB.ang(e,t),dir=chance(.5)?1:-1,l=[-.8*dir,0,.8*dir],s=[[0,()=>{P(e,"breath",1);sfx("ignite",e)}]];
    l.forEach((k,i)=>s.push([i*.6,()=>tele(e,{shape:"cone",ang:a0+k,len:11,arc:.78,dur:1,dmg:27,school:"ember",knock:8,status:"burn",statusDur:3,onEnd:q=>{const S=sin(q.ang),K=cos(q.ang);P(e,"blow",.6);sfx("fire",e);NB.render.light(q.x+S*4,1.6,q.z+K*4,"#ff8a3c",80,.5,14);for(let j=2;j<8;j++)NB.fx.burst(q.x+S*j*1.4,1,q.z+K*j*1.4,{school:"ember",n:12,speed:3+j*.5,size:.34,up:2});pool(e,q.x+S*7.8,q.z+K*7.8,2,3.5,{school:"ember",visual:"fire",dmg:6})}})]));
    act(e,2.9,s,{tick(e,a,dt){e.face=NB.turn(e.face,a0+l[clamp(Math.floor((a.t-.35)/.6),0,2)],3*dt)}})}},
  {id:"fissures",phase:3,then:["breath","charge"],w:3,cd:8,go(e){const n=8,a0=rand(TAU),set=o=>()=>{for(let i=0;i<n;i++)tele(e,{shape:"line",ang:a0+o+i/n*TAU,len:16,w:1.6,dur:1,dmg:24,school:"ember",onEnd:q=>{lane(q,"ember",6);if(!i){sfx("bossSlam",e);NB.render.shake(.45)}}})};act(e,2.7,[[0,()=>{P(e,"raise",1);set(0)()}],[.96,()=>P(e,"slam",.35)],[1.12,()=>{P(e,"raise",1);set(PI/n)()}],[2.08,()=>P(e,"slam",.4)]])}},
  /* second half: the herd. Lanes light up one after another and are run down in that order; step onto the ones that have passed */
  {id:"stampede",phase:2,then:["gore","quake"],w:5,cd:14,first:4,go(e,t){const rm=NB.room,h=aimAt(t,e),fl=chance(.5),n=e.phase>2?7:6,W=2.7,dir=chance(.5)?1:-1,L=fl?rm.w:rm.d,Q=fl?rm.d:rm.w,c=clamp(fl?h.z:h.x,-Q/2+2,Q/2-2),s=[[0,()=>{P(e,"raise",1);sfx("bossRoar",e,{vol:.8});sfx("bullCharge",e)}],[1,()=>P(e,"slam",.6)]];
    for(let i=0;i<n;i++)s.push([.1+i*.34,()=>{const o=c+dir*(i-(n-1)/2)*W;if(abs(o)>Q/2)return;const back=i%2?1:-1,a=fl?back*PI/2:back>0?0:PI,x=fl?-back*L/2:o,z=fl?o:-back*L/2;tele(e,{shape:"line",x,z,ang:a,len:L,w:2.3,dur:1.1,dmg:25,school:"ember",knock:12,onEnd:q=>{lane(q,"ember",7,{n:7});sfx("stamp",q,{vol:.8});NB.render.shake(.22);if(e.alive)shot(e,a,{x,z,y:1.2,speed:44,range:L-.5,dmg:0,pierce:99,ghost:true,r:1,school:"ember",visual:"wave"})}})}]);
    act(e,1.5+n*.34,s,{tick(e,a,dt){face(e,aimAt(t,e),2,dt)}})}},
  {id:"stoke",w:9,cd:22,first:10,go(e){cast(e,"Wake the Mountain",3.3,"ember",()=>{sfx("fire",e);C.heal(e,e,e.maxHp*.04);C.status(e,"might",{dur:8,src:e});for(let i=0;i<7;i++){const a=i/7*TAU,p=inRoom(e.x+sin(a)*5.4,e.z+cos(a)*5.4,1);pool(e,p.x,p.z,1.7,7,{school:"ember",visual:"fire",dmg:6,delay:.8})}NB.fx.ring(e.x,e.z,6,{school:"ember",dur:.8})})}}]},

/* ---------------------------------------------------------------- region 2 */
brows:{name:"Yellow Brows",title:"Buddha, by His Own Account",region:2,role:"boss",boss:true,school:"radiant",hp:1500,r:.9,h:3.6,speed:4.3,mass:30,turn:5,accel:7,gap:[.85,1.25],pref:[1.4,4],phases:["The congregation stands up","The gold is coming off everything"],flush:(e,h)=>underfoot(e,h,{drop:"coin",r:2,dmg:24,school:"radiant",sfx:"coin"}),blurb:"Struck the chimes for the laughing Buddha until one day he struck out on his own, with the cymbals, the sack and the title.",
 onPhase(e,n){if(n===2)summon(e,"arhat",2);const r=NB.room,k=n===2?2:3;for(let i=0;i<k;i++){const a=(i+.5)/k*PI*2+.4,q=C.free(sin(a)*r.w*.3,cos(a)*r.d*.28,1.1);if(count("idol")<3){NB.fx.spawn(q.x,q.z,{region:2,dur:.7});C.after(.7,()=>{if(e.alive)NB.foes.spawn("idol",q.x,q.z,{add:true})})}}},
 atk:[
  {id:"club",then:["chime","leap"],w:4,max:3.4,go(e,t){const re=()=>e.face=NB.ang(e,aimAt(t,e)),s=[[0,()=>{re();cut(e,{an:"wind",dur:.7,len:4.7,arc:1.9,dmg:24,knock:6})}],[.66,()=>P(e,"strike",.3)],[.96,()=>{re();cut(e,{an:"wind2",dur:.6,len:4.7,arc:1.9,dmg:24,knock:6,dir:-1})}],[1.52,()=>P(e,"strike2",.3)],[1.85,()=>{re();P(e,"raise",.85);smash(e,2.1,{r:3,dur:.85,dmg:32})}],[2.66,()=>P(e,"slam",.5)]];
    if(e.phase>1)s.push([2.8,()=>tele(e,{shape:"ring",x:e.x+sin(e.face)*2.1,z:e.z+cos(e.face)*2.1,inner:3,r:6.2,dur:.8,dmg:22,school:"radiant",onEnd:q=>ringHit(q,"radiant")})]);
    act(e,e.phase>1?3.9:3.3,s,{tick(e,a,dt){if((a.t>.66&&a.t<.8)||(a.t>1.52&&a.t<1.66))glide(e,e.face,6,dt)}})}},
  /* the cymbals: a marked circle, a pair hanging over it, then shut */
  {id:"cymbals",w:7,cd:15,first:5,when:()=>!held,go(e,t){const n=e.phase>2?2:1,s=[[0,()=>{P(e,"clap",{dur:1.5,hold:true})}]];for(let i=0;i<n;i++)s.push([.05+i*.7,()=>{const h=aimAt(t,e),l=i*.5,p=inRoom(h.x+(h.vx||0)*l,h.z+(h.vz||0)*l,2.1);shutTrap(e,p.x,p.z)}],[1.5+i*.7,()=>P(e,"clapS",.4)]);act(e,1.6+n*.7,s,{tick(e,a,dt){face(e,aimAt(t,e),3,dt)}})}},
  {id:"disc",then:["leap","glory"],w:3,cd:6,min:2.5,go(e,t){const a0=NB.ang(e,t);e.face=a0;const l=e.phase>2?[-.6,0,.6]:e.phase>1?[-.28,.28]:[0];act(e,2.9,[[0,()=>{P(e,"wind",.8);sfx("foeCast",e,{vol:.7});for(const k of l)disc(e,a0+k,0,24)}],[.78,()=>P(e,"strike",.35)],[2.3,()=>P(e,"clapS",.3)]])}},
  {id:"leap",then:["club","chime"],w:4,min:3.4,cd:4,go(e,t){const q0=inRoom(t.x,t.z,1.2),p=C.free(q0.x,q0.z,e.r),x0=e.x,z0=e.z;e.face=NB.ang(e,p);act(e,e.phase>1?2.3:1.6,[[0,()=>{P(e,"leap",1);sfx("leap",e);tele(e,{x:p.x,z:p.z,r:3.2,dur:1,dmg:28,knock:12,onEnd:q=>boom(q,{crack:1,shake:.7,sfx:"bossSlam"})})}],[.94,()=>P(e,"slam",.6)],...(e.phase>1?[[1.1,()=>tele(e,{shape:"ring",x:p.x,z:p.z,inner:3.2,r:6.6,dur:.85,dmg:22,school:"radiant",onEnd:q=>ringHit(q,"radiant")})]]:[])],{tick(e,a){const k=clamp((a.t-.15)/.8,0,1);e.ghost=e.flying=k>0&&k<1;if(a.t<1){const q=k*k*(3-2*k);e.x=lerp(x0,p.x,q);e.z=lerp(z0,p.z,q)}}})}},
  {id:"alms",then:["disc","leap"],w:3,cd:7,go(e,t){const n=4+e.phase*2,s=[[0,()=>{P(e,"raise",{dur:.6,hold:true});sfx("foeCast",e)}]];for(let i=0;i<n;i++)s.push([.25+i*.28,()=>{const h=aimAt(t,e),a=rand(TAU),k=i%2?rand(2.5,6):0,p=inRoom(h.x+sin(a)*k,h.z+cos(a)*k,1);tele(e,{x:p.x,z:p.z,r:2.1,dur:1.05,dmg:26,school:"radiant",onEnd:q=>{boom(q,{crack:1,sfx:"coin",shake:.25});chips("gold",q.x,.4,q.z,0,PI,6,4,5,1.1)}});drop(e,p.x,p.z,1.05,{school:"radiant",visual:"coin",r:.01})}]);s.push([.9+n*.28,()=>P(e,"idle",{loop:true})]);act(e,1.5+n*.28,s,{tick(e,a,dt){face(e,aimAt(t,e),3,dt)}})}},
  {id:"chime",w:3,cd:9,go(e){const n=5,b=2.6,rev=e.phase>2&&chance(.5),s=[[0,()=>{P(e,"clap",{dur:1,hold:true});sfx("foeCast",e)}]];for(let i=0;i<n;i++){const k=rev?n-1-i:i;s.push([i*.42,()=>{if(i===2)P(e,"clapS",{dur:2,hold:true});tele(e,{shape:k?"ring":"circle",inner:k*b,r:(k+1)*b,dur:1.05,dmg:24,school:"radiant",knock:3,onEnd:q=>{ringHit(q,"radiant","cymbalClash");NB.render.shake(.25)}})}])}act(e,3.3,s)}},
  {id:"glory",phase:2,then:["leap","disc"],w:3,cd:8,go(e){const n=e.phase>2?7:5,a0=rand(TAU),set=o=>()=>{for(let i=0;i<n;i++)tele(e,{shape:"line",ang:a0+o+i/n*TAU,len:16,w:1.7,dur:1.05,dmg:25,school:"radiant",onEnd:q=>{NB.fx.beam(q.x,1,q.z,q.x+sin(q.ang)*q.len,.6,q.z+cos(q.ang)*q.len,{school:"radiant",w:.55,dur:.3});if(!i)sfx("beam",e)}})};act(e,2.9,[[0,()=>{P(e,"raise",{dur:1,hold:true});set(0)()}],[1.15,set(PI/n)],[2.25,()=>P(e,"slam",.4)]])}},
  /* second half: two arms of light turn around him like the hand of a clock. Walk with them, or dash through behind one */
  {id:"halo",phase:2,then:["club","disc"],w:5,cd:14,first:4,go(e,t){const n=e.phase>2?15:12,g=.21,st=.27,h=aimAt(t,e),dir=chance(.5)?1:-1,a0=NB.ang(e,h)-dir*.75,s=[[0,()=>{P(e,"raise",{dur:1,hold:true});sfx("foeCast",e);sfx("ward",e)}]];
    for(let i=0;i<n;i++)s.push([.05+i*g,()=>{const f=e.phase>2&&i>9?18-i:i,a=a0+dir*f*st;if(f<0)return;for(const k of[0,PI])tele(e,{shape:"line",ang:a+k,len:13,w:1.45,dur:1.1,dmg:24,school:"radiant",onEnd:q=>{NB.fx.beam(q.x,1,q.z,q.x+sin(q.ang)*q.len,.6,q.z+cos(q.ang)*q.len,{school:"radiant",w:.5,dur:.24});if(!k&&i%2===0)sfx("beam",e,{vol:.6})}})}]);
    s.push([.1+n*g+.9,()=>P(e,"slam",.4)]);act(e,1.5+n*g,s.sort((x,y)=>x[0]-y[0]))}},
  /* the sack: the light goes in first. Run from it, or stop his hand */
  {id:"sack",w:9,cd:24,first:13,when:()=>!held,go(e){const D=3.5;let q=null;cast(e,"Open the Sack",D,"hollow",()=>{NB.fx.ring(e.x,e.z,4,{school:"hollow",dur:.5});sfx("hollow",e)},{stop(){dark.want=0;if(q)C.dropTele(q)},
     tick(dt){const h=HERO();if(!e.cast)return;dark.want=1;const k=clamp(e.cast.t/D,0,1);if(h&&h.alive){const a=NB.ang(h,e),d=NB.dist(h,e);if(!(h.dashT>0)&&d>1.6){const v=(1.6+3.1*k)*dt;h.x+=sin(a)*v;h.z+=cos(a)*v;C.collide(h)}}
       if(chance(dt*40)){const a=rand(TAU),r=rand(4,8.5),x=e.x+sin(a)*r,z=e.z+cos(a)*r;chips(chance(.5)?"gold":"petal",x,rand(.3,2),z,a+PI,.1,1,9,1.5,.9)}}});
    q=tele(e,{r:3.5,dur:D-.02,dmg:36,school:"hollow",knock:22,onEnd:z=>boom(z,{shake:.9,crack:1,sfx:"bossSlam"})});sfx("sackWind",e)}}]}
});
/* ================= reactions: how a blow lands ================= */
const liftNew=e=>{const q=e.air,m=e.model;if(!q||q.seen)return;q.seen=1;if(e.guard)guardDown(e);e.stg=0;if(m&&m.weight>1){q.h*=.55;q.dur*=.85}chips(m.chip,e.x,.2,e.z,rand(TAU),PI,4,3,3.4,.9,m.cc)};
NB.on("status",({tgt,s})=>{if(!tgt.foe||tgt.boss)return;if(s.def.stun||s.def.fear){cancel(tgt);tgt.model.play("idle",{loop:true});if(tgt.air)liftNew(tgt)}else if(s.def.silence&&tgt.cast)C.interrupt(tgt,true)});
NB.on("interrupt",({ent})=>{if(!ent.foe||ent.mute)return;cancel(ent);if(ent.brokenT>0)return;/* its armor just broke: see below */if(ent.boss)stagger(ent,ent.plate>0?1.2:3);else{ent.stg=1;ent.cd=Math.max(ent.cd,1.6);ent.model.play("idle",{loop:true});ent.model.hit&&ent.model.hit(PI,1.1,true)}});
/* the armor breaks: the foe reels with open arms for as long as it lasts, pieces fly, and a little silver falls out */
const LOOSE={elite:[4,2],king:[7,3]};
NB.on("break",({ent:e})=>{if(!e.foe||!e.alive)return;const m=e.model,h=HERO(),a=h?NB.ang(h,e):e.face+PI,S=NB.run&&NB.run.state;cancel(e);e.y=0;
  if(e.boss)stagger(e,C.BROKEN[0]);else{e.stg=0;m.play("idle",{loop:true});m.hit&&m.hit(PI,1.7,true)}
  callout(e,"Broken!","#ffd35c",1.35);sfx("shieldBlock",e,{pitch:.7});sfx("bossSlam",e,{vol:.6,pitch:1.25});NB.render.shake(.45);NB.fx.ring(e.x,e.z,e.r+2.4,{school:"radiant",dur:.5});NB.fx.ground(e.x,e.z,e.r+1.4,{school:"radiant",dur:2.6});
  chips(m.chip,e.x,e.h*.6,e.z,a,PI*.7,22,8,6.5,1.35,m.cc);chips("gold",e.x,e.h*.6,e.z,a,PI,12,5,6,1.2);
  if(S&&!S.heaven){const p=LOOSE[e.boss?"king":"elite"],n=Math.round((p[0]+p[1]*leg)*(S.goldMul||1));S.gold+=n;sfx("coin",e,{vol:.7});NB.emit("gold",{n,total:S.gold,at:e})}
  if(e.affix&&e.affix.broke)e.affix.broke(e)});
/* the hero struck back: whoever it was stops where he stands */
NB.on("strikeBack",({src:e})=>{if(!e.foe||!e.alive||e.brokenT>0)return;if(e.cast){e.mute=true;C.interrupt(e,true);e.mute=false}cancel(e);if(e.boss){if(!e.stagger)stagger(e,C.BACK.reel)}else{e.stg=Math.max(e.stg||0,C.BACK.reel);e.cd=Math.max(e.cd,1.2);e.model.play("idle",{loop:true})}e.model.hit&&e.model.hit(PI,1.5,true)});
/* back on the ground: dust, a thud, and a moment on its back */
NB.on("landed",({ent:e})=>{if(!e.foe||!e.alive)return;const m=e.model,hv=m.weight>1;m.land&&m.land(hv?.24:.36);e.stg=Math.max(e.stg||0,hv?.3:.45);e.pops=0;NB.fx.burst(e.x,.15,e.z,{school:"steel",n:hv?12:7,speed:hv?3.6:2.4,size:.3,up:.7});if(hv)NB.fx.ground(e.x,e.z,e.r+.5,{school:"steel",dur:1.2});sfx("slam",e,{vol:hv?.5:.28,pitch:hv?.9:1.35});chips(m.chip,e.x,.15,e.z,rand(TAU),PI,hv?7:4,3,3,1,m.cc)});
/* a blow under a foe in the air keeps it up a little longer, three times at most */
const juggle=(t,ev)=>{const q=t.air;t.model.knockAir&&t.model.knockAir(ev.crit?1.3:.8);if((t.pops||0)>=(t.elite||t.model.weight>1?1:3)||q.t<q.dur*.35||NB.time-(t.popT||-9)<.12)return;t.pops=(t.pops||0)+1;t.popT=NB.time;t.air={t:0,dur:.4,h:t.y*.25+.28,y0:t.y,seen:1};C.status(t,"stun",{dur:.5,src:ev.src})};
/* sent back: the one who shot it reels, and has to catch its breath */
NB.on("deflect",({p,to})=>{const f=p.onHit;p.onHit=(t,q)=>{f&&f(t,q);if(!t.foe||!t.alive||t.boss)return;const own=t===to;cancel(t);t.model.hit&&t.model.hit(NB.wrap(q.ang-t.face),1.5,true);t.stg=Math.max(t.stg||0,own?1.5:.9);t.cd=Math.max(t.cd,1.6);if(own){callout(t,"Right back","#ffd35c",1.05);if(isFar(t))tire(t,2.4)}NB.fx.ring(t.x,t.z,t.r+1,{school:"radiant",dur:.35});chips(t.model.chip,t.x,t.h*.55,t.z,q.ang,1,10,5.5,5,1.05,t.model.cc)}});
/* by the weight of the hero's blow (1 light .. 6 ultimate): the least step back in metres, and how long a foe that was not striking stands off its feet */
const STEP=[0,.12,.3,.55,.75,.95,1.1],REEL=[.09,.09,.13,.22,.28,.34,.4];
const V1=new T.Vector3();
NB.on("damage",ev=>{const t=ev.tgt,s=ev.src;
  if((t.foe||t.trap)&&ev.kind!=="dot"&&t.model&&t.model.hit){
    const m=t.model,w=s===HERO()?NB.fx.weight(ev):0,a=ev.dir??(s?NB.ang(s,t):rand(TAU)),lost=ev.amount/Math.max(1,t.maxHp),k=clamp((t.boss||t.trap?.3+ev.amount/85:.3+.55*Math.min(1.5,lost/.2)+ev.amount/170)*(ev.kind==="zone"?.5:1),.25,1.7);
    if(t.alive)m.hit(NB.wrap(a-t.face),k,ev.crit,w);
    /* never against a pull: that one has its own way */
    if(w&&t.foe&&!t.boss&&!t.fixed&&!ev.guarded&&!ev.plate){const has=t.kx*sin(a)+t.kz*cos(a),want=STEP[w]*8/Math.max(1,t.mass);if(has>-1&&has<want){t.kx+=sin(a)*(want-has);t.kz+=cos(a)*(want-has)}}
    if(t.air&&t.alive&&t.foe&&ev.kind!=="zone"&&ev.kind!=="boon")juggle(t,ev);
    /* chips fly the way the blow went; a tap knocks off one or two, a crit a handful */
    if(!ev.absorbed||ev.dealt>0){const now=NB.time;t.chipT=t.chipT||0;const n=ev.crit?7+5*k:now-t.chipT>.09?1+2.6*k:0;if(n>=1){t.chipT=now;chips(m.chip,t.x-sin(a)*t.r*.55,(t.y||0)+t.h*rand(.42,.62),t.z-cos(a)*t.r*.55,a+(ev.crit?0:rand(-.5,.5)),ev.crit?1:.8,n,(ev.crit?6.5:3.6)+k*1.6,(ev.crit?5.6:3.6),(t.r>.8?1.25:1)*(ev.crit?1.15:1),m.cc)}}
  }
  if(t.foe&&t.alive&&!t.boss&&!ev.plate&&!(t.plate>0)&&ev.kind!=="dot"){const hv=t.def.role==="heavy";t.ps+=ev.dealt*(ev.crit?1.6:1);
    if(t.born<=0&&!t.cast&&!t.fixed&&!ev.guarded){
      if(t.psCd<=0&&t.ps>t.maxHp*t.def.poise*(t.elite?1.5:1)&&!soon(t)){t.ps=0;t.psCd=3.2;t.critCd=NB.time+1;flinch(t,ev.crit?.5:.38)}
      /* a crit always rocks a light foe; heavies shrug unless their poise breaks */
      else if(ev.crit&&!hv&&!(t.critCd>NB.time)&&!soon(t)){t.critCd=NB.time+(t.elite?2.4:1.3);flinch(t,.34)}
      else if(!t.act&&ev.amount>12&&!hv){const r=s===HERO()&&!t.elite&&!(t.reelT>NB.time)?REEL[NB.fx.weight(ev)]:.09;if(r>.2)t.reelT=NB.time+.9;/* no foe is held for good by a row of heavy blows */if(t.stg<=0||r>.2)t.stg=Math.max(t.stg,r)}}}
  if(s&&s.foe&&s.alive&&t.team==="hero"&&t.alive&&s.affix&&s.affix.hit)s.affix.hit(s,t)});
/* the last blow throws a small foe: how far (m) and how fast upwards (m/s), by its weight. 0: helpers, burns. A critical throws further, a heavy foe less */
const THROW=[[.5,1.8],[1.5,3.2],[2.1,3.9],[3,4.7],[3.8,5.2],[4.6,5.8],[5.6,6.4]];
const throwOff=(e,src,ev)=>{const m=e.model,hit=!!(ev&&src&&ev.kind!=="dot"),w=hit&&src===HERO()?NB.fx.weight(ev):0,crit=hit&&!!ev.crit,hv=e.def.fixed?.3:m.weight>1?.6:1,a=hit?ev.dir??NB.ang(src,e):src?NB.ang(src,e):e.face+PI,y=e.y||0,big=w>2||crit;
  const D=(THROW[w][0]+(crit?1.2:0))*hv*rand(.9,1.1),vy=hit?(THROW[w][1]+(crit?.7:0))*(.4+.6*hv):0,air=(vy+Math.sqrt(vy*vy+42*y))/21,v=hit?D/(air+.018*vy+.086):0;/* flight, bounce and slide: see fling() */
  m.fling(sin(a)*v,cos(a)*v,vy,e.face,y,big);chips(m.chip,e.x,e.h*.5,e.z,a,big?.9:1.4,crit?14:big?10:6,big?7:4,big?6:4.5,e.r>.8?1.3:1,m.cc)};
NB.on("death",({ent,src,ev})=>{
  if(ent.trap){chips("gold",ent.x,1.4,ent.z,0,PI,46,7,7,1.8);return}
  if(!ent.foe)return;if(ent.au&&ent.au.end)ent.au.end();for(const z of ent.pools)z.t=z.dur;if(ent.affix&&ent.affix.die)ent.affix.die(ent);
  const m=ent.model,s=ent.def.school||kg(ent.def.region).school;
  if(m&&m.fling&&!ent.boss)throwOff(ent,src,ev);
  NB.fx.burst(ent.x,(ent.y||0)+ent.h*.5,ent.z,{school:s,n:ent.boss?40:ent.elite?26:14,speed:ent.boss?9:5,size:.24,up:3});if(!ent.boss){ent.y=0;ent.air=null}});
NB.system("foes",dt=>{chipStep(dt);darkStep(dt);trapStep(dt);
  /* ends the stagger window even while the boss is stunned, so it can never be locked down for good */
  for(const e of NB.ents)if(e.stagger&&e.alive&&NB.time>=e.stagEnd){e.stagger=false;e.statuses=e.statuses.filter(s=>!(s.def.stun||s.def.fear||s.def.root||s.id==="offbalance"));P(e,"idle",{loop:true});e.cd=.6}},25);
NB.on("roomStart",()=>{chipClear();dark.want=dark.k=0;dark.ls=dark.lh=-1;held=null});
/* ================= the director: places around the hero, joint attacks, answers to standing still, waves that overlap ================= */
const DIR={born:0,size:0,up:0,sizes:null,slotT:0,combo:4,flush:0,n:0,of:0,waveT:0,log:{}};
const note=k=>{DIR.log[k]=(DIR.log[k]||0)+1};
/* a far hero (farHero) gets a way out: foes stand in a wide half circle, never behind, and one fewer of them closes in */
const dealSlots=h=>{const wide=farHero(h);for(const far of[false,true]){const l=[];for(const e of NB.ents)if(e.alive&&e.foe&&!e.boss&&!e.fixed&&!e.light&&isFar(e)===far)l.push({e,a:NB.ang(h,e)});const n=l.length;if(n<2){for(const q of l)q.e.slot=undefined;continue}
  l.sort((p,q)=>p.a-q.a);/* start after the widest gap, so nobody has to cross over */let gi=0,gm=-1;for(let i=0;i<n;i++){const d=(l[i].a-l[(i+n-1)%n].a+TAU)%TAU||(n===1?TAU:0);if(d>gm){gm=d;gi=i}}
  const step=far?Math.min(TAU/n,1.25):wide?Math.min(TAU/n,PI*1.1/(n-1)):TAU/n;let sx=0,cx=0;for(let i=0;i<n;i++){const k=l[(gi+i)%n].a-i*step;sx+=sin(k);cx+=cos(k)}const a0=Math.atan2(sx,cx);for(let i=0;i<n;i++)l[(gi+i)%n].e.slot=NB.wrap(a0+i*step)}};
const idle=e=>e.alive&&e.foe&&!e.boss&&!e.fixed&&e.def.role!=="add"&&e.born<=0&&!e.act&&!e.cast&&e.stg<=0&&!e.lost&&!C.flag(e,"stun")&&!C.flag(e,"fear")&&!C.flag(e,"root")&&seen(e.x,e.z,.92);
const RUSH={carpguard:"lunge",emberape:"pounce",arhat:"advance"},SHOT={prawnspear:"throw",firecrow:"arrow",drummonk:"roll",matron:"tide",vixen:"wisps",apsara:"ribbons"},SHOT2=Object.assign({},SHOT,{matron:"pearl",apsara:"flowers"}),BLOW={clam:"snap",furnace:"fists",cymgiant:"clap"};
const doIt=(e,map)=>{const a=e.def.atk.find(q=>q.id===map[e.type]),t=C.foeTarget(e);if(a&&t)a.go(e,t,NB.dist(e,t)-t.r-e.r*.5)};
/* everybody in a joint attack first shows it: a ring at the feet and a raised weapon */
const joint=(e,delay,f)=>act(e,delay+.12,[[0,()=>{e.model.play("wind",{dur:delay+.2});NB.fx.ring(e.x,e.z,e.r+.9,{school:e.def.school||kg(e.def.region).school,dur:.4})}],[delay,()=>f(e)]]);
const COMBO=[
 /* two light foes from two sides, one after the other */
 {id:"pincer",go(l,h){const r=l.filter(e=>RUSH[e.type]&&NB.dist(e,h)>1.6&&NB.dist(e,h)<6.4);for(const a of r)for(const b of r)if(a!==b&&abs(NB.wrap(NB.ang(h,a)-NB.ang(h,b)))>1.1){joint(a,.3,e=>doIt(e,RUSH));joint(b,.78,e=>doIt(e,RUSH));callout(a,"Together!","#ffb08a");return true}}},
 /* one pins, the others shoot at the spot */
 {id:"pin",go(l,h){const nr=nearHero();if(nr&&!farFree(0))return;const p=pick(l.filter(e=>e.def.pin&&NB.dist(e,h)<9.5&&NB.dist(e,h)>2.4&&!(e.tired>0)&&(!nr||leg>2||!isFar(e))));if(!p)return;const s=l.filter(e=>e!==p&&SHOT[e.type]&&!(e.tired>0)&&NB.dist(e,h)<11).slice(0,nr?1:2);if(!s.length)return;joint(p,.25,e=>{const t=C.foeTarget(e);if(t)e.def.pin(e,t)});s.forEach((e,i)=>joint(e,1+i*.4,q=>doIt(q,nearHero()?SHOT2:SHOT)));callout(p,"Hold him!","#ffb08a");return true}},
 /* two shooters from two angles */
 {id:"crossfire",go(l,h){const nr=nearHero();if(nr&&(leg<3||!farFree(0)))return;const s=NB.shuffle(l.filter(e=>SHOT[e.type]&&!(e.tired>0)&&NB.dist(e,h)<11)).slice(0,2);if(s.length<2)return;s.forEach((e,i)=>joint(e,.25+i*.5,q=>doIt(q,nr?SHOT2:SHOT)));return true}},
 /* the big one strikes, a light one waits for whoever steps out */
 {id:"hammer",go(l,h){const b=l.find(e=>BLOW[e.type]&&NB.dist(e,h)-e.r<4),r=l.find(e=>RUSH[e.type]&&NB.dist(e,h)<6.4);if(!b||!r)return;joint(b,.25,e=>doIt(e,BLOW));joint(r,.95,e=>doIt(e,RUSH));return true}}
];
const foeList=()=>NB.ents.filter(e=>e.alive&&e.foe&&e.team==="foe");
function direct(dt){
  const h=HERO(),st=NB.game&&NB.game.state;if(!h||!h.alive||st!=="fight"&&st!=="boss"){camp.t=0;camp.on=false;return}
  const g=leg/6*2,wide=farHero(h);
  const nr=!wide;for(const e of NB.ents)if(e.foe&&e.alive&&isFar(e)&&(e.act&&e.act.tok||e.cast&&e.now&&e.now.fl)){FAR.busy=NB.time;break}
  /* a close fighter who stands at a foe and hits it is at work, not at rest */
  if(hyp(h.x-camp.x,h.z-camp.z)>2.3||nr&&NB.time-camp.hit<1.4){camp.x=h.x;camp.z=h.z;camp.t=0}else camp.t+=dt;
  const lim=by([3.4,2.9,2.5]);camp.on=camp.t>lim;
  if((DIR.slotT-=dt)<=0){DIR.slotT=.45;dealSlots(h)}
  overlap(dt,g);lostFoes(dt,h);
  if(C.flag(h,"veil"))return;
  if((DIR.flush-=dt)<=0&&camp.on&&(depth>0||g>0)){
    const b=st==="boss"&&NB.game.boss;let ok=false;
    if(b&&b.alive&&b.def.flush){if(!b.stagger&&b.born<=0&&!b.under&&b.inv<=0&&!b.cast&&C.teles.length<4){b.def.flush(b,h);ok=true}}
    else{const l=foeList().filter(e=>e.def.flush&&idle(e)&&!(e.tired>0)&&NB.dist(e,h)<12&&NB.dist(e,h)-e.r>1.7&&(!nr||!isFar(e)||farFree(0))),q=l.filter(e=>isFar(e)!==nr),e=pick(q.length&&chance(.75)?q:l);if(e){const t=C.foeTarget(e);if(t===h){e.def.flush(e,t);ok=true}}}
    if(ok){note("flush");DIR.flush=2.4;camp.t=lim-1.2;const s=NB.save.seen||(NB.save.seen={});if((s.keepMoving||0)<3){s.keepMoving=(s.keepMoving||0)+1;NB.emit("warn","Keep moving. They aim where you stand.")}}else DIR.flush=.3}
  if(st==="fight"&&(g>0||depth>0)&&(DIR.combo-=dt)<=0){
    const l=foeList().filter(e=>idle(e)&&C.foeTarget(e)===h);let ok=false;if(l.length>1)for(const c of NB.shuffle(COMBO))if(c.go(l,h)){note(c.id);ok=true;lastAtk=NB.time+.5;break}
    DIR.combo=ok?rand(.85,1.2)*by([7,5,3.8])*(wide?1.35:1.3)/FS():.4}
}
/* the next wave comes while the last one or two of this wave still stand. ignoreClear is what the room's flow looks at */
function overlap(dt,g){DIR.waveT+=dt;if(!DIR.of||DIR.n>=DIR.of&&DIR.born>=DIR.size||DIR.waveT<1.2||NB.game.state!=="fight"||(DIR.ovT=(DIR.ovT||0)-dt)>0)return;DIR.ovT=.2;const l=foeList();if(!l.length)return;let w=0;for(const e of l)w+=e.elite?9:e.def.role==="heavy"?2:e.def.role==="add"?.5:1;if(w<=Math.max(2,DIR.up*.7))for(const e of l)e.ignoreClear=true}
/* the second half of a wave comes with it. size: foes this wave brings, born: how many are there, up: the largest crowd so far. Once the last one of the last wave is up, everybody counts again */
const grown=()=>{DIR.born++;DIR.up=Math.max(DIR.up,foeList().filter(e=>!e.ignoreClear).length+1);if(DIR.n>=DIR.of&&DIR.born>=DIR.size)for(const e of NB.ents)if(e.foe)e.ignoreClear=false};
NB.on("wave",w=>{DIR.n=w.n;DIR.of=w.of;DIR.waveT=0;DIR.born=0;DIR.up=0;DIR.size=(DIR.sizes||[])[w.n-1]||0;for(const e of NB.ents)if(e.foe)e.ignoreClear=false});
NB.on("roomStart",()=>{DIR.n=DIR.of=0;DIR.waveT=0;DIR.combo=rand(3.5,5);DIR.flush=0;camp.t=0;camp.on=false});
NB.on("roomClear",()=>{DIR.of=0});
/* nobody gets lost. A foe that has neither struck nor been struck for a long while, far from the hero, walks out of the ground near him again */
function lostFoes(dt,h){if((DIR.lostT=(DIR.lostT||0)-dt)>0)return;DIR.lostT=1;for(const e of foeList()){if(e.boss||e.fixed||e.born>0){e.quiet=0;continue}
    if(e.act||e.cast||e.hitT>0||NB.dist(e,h)<5){e.quiet=0;continue}e.quiet=(e.quiet||0)+1;
    if(e.quiet>=12){e.quiet=0;note("fetched");const p=NB.room.spawnPoint?NB.room.spawnPoint(h):{x:0,z:0},q=C.free(p.x,p.z,e.r+.2);NB.fx.spawn(q.x,q.z,{region:e.def.region,dur:.5});e.x=q.x;e.z=q.z;e.kx=e.kz=0;e.born=.6;e.model.appear(.6)}}}
NB.system("director",dt=>direct(dt),24);
NB.foes_log=()=>DIR.log;
/* ================= spawning and waves ================= */
/* how fast they strike, from the first kingdom to the last. A common foe lives for a moment only, so its blow has to come in that moment */
const QUICK={common:[1.15,1.55,1.85],elite:[1,1.2,1.35],king:[1,1.15,1.3]};
const quicken=(m,k)=>{if(!(k>1)||!m.play)return;const p=m.play;m.play=function(a,o){return p.call(this,a,o&&o.dur&&!o.loop?Object.assign({},o,{dur:o.dur/k}):o)}};
/* champions: one for every kingdom, a heavy one with a name of his own */
const PLATE=.45;   /* armor of an elite, as a share of the whole */
const CHAMP=["Old Clam Who Swallowed the Bell","Furnace Number Nine","The Loudest Cymbal","The Lion Who Never Left the Gate","The Porter Who Never Puts It Down","The Tusk of the Evening Watch","Porter of Three Mountains","General Ma of the Peach Trees","The Matchmaker Who Never Failed"];
let bannerT=-9;NB.on("runStart",()=>{bannerT=-9});
NB.foes={rearm,deadly(id,map){const d=TYPES[id];if(d){d.dead=map;armDead(d)}},types:TYPES,affixes:AFFIX,boss:r=>kg(r|0).boss,kingdoms:KG,
 /* one more kingdom: {types:[rusher,ranged,heavy,caster],boss,rim,school,born:"rise"|"grow"|"drop",rush:{type:attack id},shot,shot2,blow,pant:{type:words},cost:{type:n},cap:{type:n},kingsLeft()} */
 kingdom(id,o){KG[id]=Object.assign({norm:[1,1],born:"rise"},o);Object.assign(RUSH,o.rush);Object.assign(SHOT,o.shot);Object.assign(SHOT2,o.shot,o.shot2);Object.assign(BLOW,o.blow);Object.assign(PANT,o.pant);return KG[id]},
 /* kings still to fall in this room besides the one on the banner */
 kingsLeft(){const n=NB.game&&NB.game.node,k=n&&n.type==="boss"&&kg(n.region).kingsLeft;return k?k():0},
 spawn(id,x,z,o={}){
  const type=TYPES[id]?id:"carpguard",d=TYPES[type],boss=!!d.boss,elite=!!o.elite&&!boss,cap=o.elite==="captain",champ=o.elite==="champion",df=NB.difficulty||{},fs=FS();
  /* elites do not follow the health of their kind: whole toughness df.great * foeHp, not quite half of it armor. A captain is worth two thirds, the champion of a kingdom a third more */
  const kin=(df.foeHp||1)*(boss?1:df.kin||1),whole=(df.great||800)*(df.foeHp||1)*(cap?.65:champ?1.3:1)*(d.role==="heavy"?1.1:1)*(o.hp||1);
  const hp=Math.round(elite?whole*(1-PLATE):d.hp/(boss?1:(kg(d.region).norm||[1,1])[0])*(o.hp||1)*kin),k=elite?1.2:1,model=NB.models.foe(d.model||type),h=HERO();
  const e=C.entity({type,def:d,foe:true,name:o.name||d.name,title:d.title||"",x,z,hp,maxHp:hp,boss,elite,add:!!o.add,r:d.r*(elite?1.15:1),h:d.h*(elite?1.26:1),speed:d.speed*rand(.95,1.05)*fs,mass:d.mass*(elite?1.8:1),model,ai:boss?bossAI:ai,
    pow:k/dn(d.region,boss),phase:1,hurry:1/fs,cd:boss?.6:rand(0,by([.8,.25,.15])),fresh:!boss,cds:d.atk.map(a=>a.first||(a.cast?rand(1,3):0)),born:boss?1.5:by([.6,.45,.4]),act:null,stg:0,fixed:!!d.fixed,ps:0,psCd:0,side:chance(.5)?1:-1,sideT:rand(1,3),probe:0,dev:0,pools:[],lastA:null,lx:x,lz:z,lost:false});
  e.quick=by(QUICK[boss?"king":elite?"elite":"common"]);quicken(model,e.quick);if(h){e.face=NB.ang(e,h);e.lx=h.x;e.lz=h.z}model.root.rotation.y=e.face;model.appear(boss?1.4:.6);
  if(elite){let l=Object.keys(AFFIX);if(d.role==="caster")l=l.filter(a=>a!=="smouldering");const a=AFFIX[o.affix]||AFFIX[pick(l)];e.affix=a;C.plate(e,whole*PLATE);if(champ){e.champion=true;e.name=CHAMP[d.region]||a.name+" "+e.name}else e.name=a.name+" "+e.name;e.title=e.trait=a.desc;if(o.add);else if(cap)NB.emit("warn",a.name+": "+a.desc.split(". ").pop());else if(!(bannerT>NB.time)&&NB.ui&&NB.ui.banner){bannerT=NB.time+4;NB.ui.banner(e.name,a.desc)}model.setElite(a.col,1.26);a.init&&a.init(e)}
  if(boss)model.play("raise",{dur:1.3});sfx(boss?"bossRoar":"foeSpawn",e,{vol:boss?1:.6});if(!boss&&!o.add)grown();return e},
 /* rusher, ranged, heavy, caster of each region; a wave is bought from a budget with hard caps. A "captain" is a lighter elite inside a normal fight */
 waves(node){
  const K=kg(node.region||0),df=NB.difficulty||{},[a,b,h,c]=K.types,n=depth,L=leg,x=df.x??(L*5+n)/44;
  /* a close fighter meets at most two far foes in one wave (one in the first rooms): every second one too many comes with a blade instead, the others stay at home. A far hero meets at most three */
  const few=l=>{const wide=farHero(HERO());let n0=0;const top=(L<1&&n<2?1:L<1?2:L>4?4:3)+(wide?1:0);return l.filter(q=>{if(q.type!==b&&q.type!==c||++n0<=top||q.elite)return true;q.type=a;return!wide&&(n0-top)%2===1})};
  const make=(budget,first)=>{const l=[],cap=Object.assign({[a]:9,[b]:n>2||L>0?4:3,[h]:L>1&&n>1?3:2,[c]:L>0||n>2?2:1},K.cap),cost=Object.assign({[a]:1,[b]:1.15,[h]:2.5,[c]:1.7},K.cost),have={};const add=t=>{if((have[t]||0)>=cap[t]||l.length>=18)return false;have[t]=(have[t]||0)+1;l.push({type:t});budget-=cost[t];return true};
    add(a);add(a);if(!first||L>0)add(b);let guard=0;while(budget>=1&&guard++<30){const bag=[a,a,a,b];if((n>0||L>0)&&budget>=2.5)bag.push(h,h);if(budget>=1.7&&(n>1||L>0||n>0&&!first))bag.push(c,c);add(pick(bag))}return l};
  /* three waves in every fight, four from the fourth kingdom on, each a little larger; the whole road adds the same bit per room. Common foes fall fast, so it is the number of them that makes a fight long, not their health */
  const base=(df.crowd||1)*(3.7+3.6*x),kinds=n>1||L>0?[a,b,h,c]:[a,b,h];
  const done=w=>{w=w.map(few);DIR.sizes=w.map(l=>l.length);return w};
  const more=w=>{if(L>=3)w.splice(1,0,make(base,false));return w};
  /* the last fight before the king: his champion comes with the second wave, two or three of his people around him */
  if(node.index===3&&node.type==="fight"){const w=[make(base-.3,true),make(base,false),[{type:h,elite:"champion"},...make(5,false).slice(0,6)]];return done(more(w))}
  if(node.type==="elite"){const w=[make(base-.3,true),make(base,false),[{type:pick(kinds),elite:true},...make(5,false).slice(0,6)]];return done(more(w))}
  const w=more([make(base-.3,true),make(base,false),make(base+.6,false)]);
  if(chance(Math.min(1,df.eliteChance||0))&&L*4+n>1){const l=w[w.length-1],i=l.findIndex(q=>q.type!==h);l[Math.max(0,i)].elite="captain"}
  return done(w)}
};
/* the deadly blows of the first three kings: attack, and which warning of it */
NB.foes.deadly("answers",{dive:0,tide:0});NB.foes.deadly("bull",{stamp:0,charge:0,quake:0});NB.foes.deadly("brows",{leap:0,glory:0});
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).foes={get AFFIX(){return AFFIX},get BL(){return BL},get BLOW(){return BLOW},get C(){return C},get CC(){return CC},get CK(){return CK},get CKL(){return CKL},get CN(){return CN},get COMBO(){return COMBO},get DIR(){return DIR},get E(){return E},get F(){return F},get FALL(){return FALL},get FAR(){return FAR},get FLASH(){return FLASH},get FLASHC(){return FLASHC},get FS(){return FS},get HERO(){return HERO},get HOTRIM(){return HOTRIM},get ICE(){return ICE},get MD(){return MD},get P(){return P},get PANT(){return PANT},get PI(){return PI},get RUSH(){return RUSH},get SHOT(){return SHOT},get SHOT2(){return SHOT2},get T(){return T},get TAU(){return TAU},get TYPES(){return TYPES},get V1(){return V1},get W(){return W},get WHITE(){return WHITE},get Y(){return Y},get abs(){return abs},get act(){return act},get ahead(){return ahead},get ai(){return ai},get aimAt(){return aimAt},get aimedShot(){return aimedShot},get apArm(){return apArm},get apeArm(){return apeArm},get apeLeg(){return apeLeg},get around(){return around},get bannerT(){return bannerT},get bkArm(){return bkArm},get bkLeg(){return bkLeg},get boom(){return boom},get boot(){return boot},get bossAI(){return bossAI},get box(){return box},get brow(){return brow},get built(){return built},get bullBones(){return bullBones},get bullMD(){return bullMD},get bullPose(){return bullPose},get cAlive(){return cAlive},get cE(){return cE},get cM(){return cM},get cMesh(){return cMesh},get cP(){return cP},get cQ(){return cQ},get cS(){return cS},get callT(){return callT},get callout(){return callout},get camp(){return camp},get cancel(){return cancel},get cast(){return cast},get chance(){return chance},get chipClear(){return chipClear},get chipMesh(){return chipMesh},get chipStep(){return chipStep},get chips(){return chips},get ci(){return ci},get clamLeg(){return clamLeg},get clamp(){return clamp},get cleaver(){return cleaver},get colOf(){return colOf},get cols(){return cols},get con(){return con},get cos(){return cos},get count(){return count},get cp(){return cp},get cq(){return cq},get crowLeg(){return crowLeg},get cut(){return cut},get cyl(){return cyl},get cymbal(){return cymbal},get damp(){return damp},get dark(){return dark},get darkStep(){return darkStep},get dealSlots(){return dealSlots},get depth(){return depth},get direct(){return direct},get disc(){return disc},get doIt(){return doIt},get drop(){return drop},get ee(){return ee},get face(){return face},get fan(){return fan},get farFree(){return farFree},get farHero(){return farHero},get finArm(){return finArm},get flakes(){return flakes},get flame(){return flame},get flinch(){return flinch},get flip(){return flip},get fluted(){return fluted},get foeList(){return foeList},get foxTail(){return foxTail},get freeTrap(){return freeTrap},get ftArm(){return ftArm},get ftLeg(){return ftLeg},get gArm(){return gArm},get gLeg(){return gLeg},get geoOf(){return geoOf},get giveMat(){return giveMat},get glide(){return glide},get go(){return go},get grp(){return grp},get guardDown(){return guardDown},get held(){return held},get hornL(){return hornL},get hyp(){return hyp},get ico(){return ico},get idle(){return idle},get inRoom(){return inRoom},get inside(){return inside},get irand(){return irand},get isFar(){return isFar},get joint(){return joint},get juggle(){return juggle},get l(){return l},get lane(){return lane},get lastAtk(){return lastAtk},get lastFar(){return lastFar},get lastRegion(){return lastRegion},get lat(){return lat},get leafBlade(){return leafBlade},get lerp(){return lerp},get liftNew(){return liftNew},get lob(){return lob},get look(){return look},get lostFoes(){return lostFoes},get malletArm(){return malletArm},get mats(){return mats},get mir(){return mir},get mitt(){return mitt},get move(){return move},get n(){return n},get nearHero(){return nearHero},get net(){return net},get note(){return note},get orbit(){return orbit},get orbs(){return orbs},get overlap(){return overlap},get pant(){return pant},get path(){return path},get pet(){return pet},get phaseUp(){return phaseUp},get pick(){return pick},get pickAtk(){return pickAtk},get pool(){return pool},get prop(){return prop},get pupArm(){return pupArm},get pupLeg(){return pupLeg},get px(){return px},get pz(){return pz},get qq(){return qq},get quakeLine(){return quakeLine},get rain(){return rain},get rand(){return rand},get reach(){return reach},get rest(){return rest},get ribbon(){return ribbon},get ringHit(){return ringHit},get ringScales(){return ringScales},get robeArm(){return robeArm},get runAct(){return runAct},get rush(){return rush},get scrap(){return scrap},get search(){return search},get seen(){return seen},get sees(){return sees},get seg(){return seg},get sfx(){return sfx},get shellHalf(){return shellHalf},get shoo(){return shoo},get shot(){return shot},get shutTrap(){return shutTrap},get sight(){return sight},get sin(){return sin},get sleeve(){return sleeve},get smash(){return smash},get spear(){return spear},get spend(){return spend},get sph(){return sph},get spotAt(){return spotAt},get stagger(){return stagger},get strip(){return strip},get summon(){return summon},get swing(){return swing},get swing1(){return swing1},get swing2(){return swing2},get swipe(){return swipe},get t0(){return t0},get takeMat(){return takeMat},get tele(){return tele},get tire(){return tire},get tmpC(){return tmpC},get tokenFree(){return tokenFree},get tor(){return tor},get trapStep(){return trapStep},get turns(){return turns},get underfoot(){return underfoot},get v3s(){return v3s},get va(){return va},get vb(){return vb},get veil(){return veil},get walk(){return walk},get wall(){return wall},get weigh(){return weigh},get wet(){return wet},get wing(){return wing},get ybArm(){return ybArm},get ybLeg(){return ybLeg},get KG(){return KG},get kg(){return kg},get dn(){return dn},get leg(){return leg},get by(){return by}};
})();
