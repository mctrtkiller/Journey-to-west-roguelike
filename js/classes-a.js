/* The Eighty-First Trial: the four close fighters, told from the novel in our own way.
   Zhu Bajie (warrior) fills his Appetite, flies into a rage and eats what is nearly finished. Sha Wujing (paladin) stands in his water, wakes skulls and lets three of them judge.
   Lady White Bone (rogue) counts a grudge with light cuts and pays it back with one heavy blow. Sun Wukong (monk) is stronger the longer he never repeats himself. */
"use strict";
(function(){
const T=THREE,C=NB.combat,TAU=NB.TAU,sin=Math.sin,cos=Math.cos,PI=Math.PI,num=v=>NB.n(v);
const sfx=(n,o)=>NB.audio.sfx(n,Object.assign({own:1},o));   /* own: played in the matter of the hero, see audio-heroes.js */
const fx=(k,...a)=>{const f=NB.fx[k];return f&&f.apply(NB.fx,NB.ownFx(k,a))||{}};
const light=(x,y,z,s,p,d,r)=>NB.render.light(x,y,z,NB.SCHOOLS[NB.ownSchool(s)].c,p,d,r);
const shake=a=>NB.render.shake(a),area=h=>h.mods.area,lerp=NB.lerp;

/* ======== props: meshes that fx has no word for ======== */
const G={},bin={},live=[];
const geo=(k,f,post)=>{if(!G[k]){G[k]=NB.mergeParts(f());if(post)post(G[k]);G[k].userData.shared=true}return G[k]};
let M=null;const mat=()=>M||(M=NB.paint({rim:.6}));
const take=(k,make)=>{const o=(bin[k]||(bin[k]=[])).pop()||make();o.visible=true;o.scale.setScalar(1);o.rotation.set(0,0,0);NB.scene.add(o);return o};
const give=(k,o)=>{NB.scene.remove(o);bin[k].push(o)};
const solid=(k,parts)=>take(k,()=>{const o=new T.Mesh(geo(k,parts),mat());o.castShadow=true;o.rotation.order="YXZ";return NB.outline(o,.02)});
const ghost=(k,parts,o,post)=>take(k,()=>{const m=new T.Mesh(geo(k,parts,post),NB.paint(Object.assign({transparent:true,double:true},o)));m.castShadow=false;m.rotation.order="YXZ";return m});
/* o:{dur,update(dt,o)->false to stop,drop()} */
const prop=o=>{o.t=0;live.push(o);return o};
const unprop=o=>{const i=live.indexOf(o);if(i>=0){live.splice(i,1);o.drop&&o.drop()}};
const wipe=()=>{while(live.length){const o=live.pop();o.drop&&o.drop()}swarm.length=0};
NB.on("roomStart",wipe);NB.on("state",s=>{if(s==="title"||s==="select")wipe()});
NB.system("melee props",dt=>{
  for(let i=live.length-1;i>=0;i--){const o=live[i];if(!o)continue;o.t+=dt;let go=false;try{go=o.t<o.dur&&o.update(dt,o)!==false}catch(x){NB.fail(x,"melee prop")}if(!go)unprop(o)}
  flyPaper(dt);
},56);

const sph=(r,a=10,b=8)=>new T.SphereGeometry(r,a,b),cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n),tor=(r,t,a=6,b=14,c=TAU)=>new T.TorusGeometry(r,t,a,b,c);
const UP=new T.Vector3(0,1,0),sa=new T.Vector3(),sq=new T.Quaternion(),se=new T.Euler();
/* a tapered stick from a to b */
const seg=(a,b,r1,r2,col,o={})=>{sa.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=sa.length();se.setFromQuaternion(sq.setFromUnitVectors(UP,sa.normalize()));return[cyl(r2,r1,l,7),col,Object.assign({p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r:[se.x,se.y,se.z]},o)]};
const IRON="#8fa6b4",GOLD="#dba63c",RED="#b23c2a",WOOD="#6b4630",BONE="#e9dfc8",INK="#2b2630",PALE="#efe4cc",TEAL="#1f7480";

/* the nine-toothed rake: head at y 0, teeth towards -z */
const RAKE=()=>{const l=[[cyl(.055,.065,1.85,7),WOOD,{p:[0,.98,0]}],[cyl(.085,.085,.16,8),GOLD,{p:[0,1.92,0]}],[cyl(.082,.082,.5,8),RED,{p:[0,1.35,0]}],[cyl(.11,.15,.3,8),GOLD,{p:[0,.16,0]}],[box(1.36,.17,.17),IRON]];
  for(const x of[-.7,.7])l.push([sph(.13,8,6),GOLD,{p:[x,0,0]}]);for(let i=-4;i<=4;i++)l.push([cone(.066,.46,5),"#eef6ee",{p:[i*.15,-.02,-.27],r:[-PI/2,0,0],glow:.3}]);return l};
const STAFFROD=()=>[[cyl(.1,.1,1,9),"#322f39",{p:[0,0,.5],r:[PI/2,0,0],grad:.1}]];
const STAFFCAP=()=>[[cyl(.15,.15,.36,10),GOLD,{r:[PI/2,0,0],glow:.45}],[tor(.155,.035,5,12),RED,{p:[0,0,-.2]}],[tor(.155,.035,5,12),RED,{p:[0,0,.12]}],[sph(.14,9,7),GOLD,{p:[0,0,.18],s:[1,1,.5],glow:.6}]];
/* the same staff as a pillar of the sea, standing on its end */
const PILLAR=()=>{const l=[[cyl(.62,.62,9.6,14),"#322f39",{p:[0,5.6,0],grad:.15}]];for(const y of[.75,10.7])l.push([cyl(.8,.8,1.5,14),GOLD,{p:[0,y,0],glow:.45,grad:.2}]);for(const y of[.1,1.5,9.95])l.push([tor(.8,.1,6,18),RED,{p:[0,y,0],r:[PI/2,0,0]}]);
  for(let i=0;i<9;i++)l.push([box(.16,.5,.1),GOLD,{p:[sin(i*.7)*.62,2.4+i*.8,cos(i*.7)*.62],r:[0,i*.7,.5],glow:.9}]);return l};
/* a small helper made from one hair */
const MONKEY=()=>{const F="#b9602c",F2="#8d4420",CR="#f7d9b4",flat={grad:0},leaf=(p,r,s,c=F)=>[sph(.1,8,7),c,{p,r,s}];return[
  /* body in a short tiger skirt, the colours of the king himself */
  [sph(.2,14,10),F,{p:[0,.44,0],s:[.92,1.2,.84]}],[sph(.15,12,9),"#dfa877",{p:[0,.47,.075],s:[.8,1.05,.75]}],[cyl(.19,.27,.2,14),"#eeb04a",{p:[0,.29,0]}],[tor(.2,.026,6,16),"#c8402e",{p:[0,.39,0],r:[PI/2,0,0]}],
  /* head: fur, one cream face, cheeks, a small snout */
  [sph(.245,20,14),F,{p:[0,.87,0],s:[1,1,.94]}],[sph(.19,18,12),CR,{p:[0,.855,.08],s:[.98,.98,.84]}],[sph(.075,12,8),"#fbe6c8",{p:[0,.785,.2],s:[1.25,.8,.75]}],[sph(.016,8,6),"#7a3a24",{p:[0,.812,.256],s:[1.3,.8,.7]}],[tor(.034,.007,5,10,PI),"#6e2f22",{p:[0,.787,.249],r:[0,0,PI]}],
  /* the tuft, five flames, and a thin gold band */
  ...[[-.13,1.08,-.02,.55],[-.07,1.13,.0,.28],[0,1.16,.01,0],[.07,1.13,0,-.28],[.13,1.08,-.02,-.55]].map(([x,y,z,r])=>leaf([x,y,z],[-.1,0,r],[.44,1.25,.5],x?F:"#d0763a")),[tor(.222,.014,6,24),GOLD,{p:[0,.985,.0],r:[PI/2+.12,0,0],glow:.3}],
  ...[-1,1].flatMap(q=>[
    [sph(.052,12,10),"#fffaf0",{p:[q*.078,.885,.212],s:[.92,1.12,.62],...flat}],[sph(.036,10,8),"#5a3412",{p:[q*.075,.882,.236],s:[.95,1.15,.5],...flat}],[sph(.012,6,5),"#ffffff",{p:[q*.075-.012,.9,.256],glow:.5,...flat}],[cap3(q),F2,flat],
    [sph(.085,12,9),F,{p:[q*.25,.87,-.01],s:[.5,1,.95]}],[sph(.056,10,8),"#f0a98a",{p:[q*.268,.868,.02],s:[.42,1,.95]}],leaf([q*.19,.72,.06],[0,0,q*.5],[.55,1,.6]),leaf([q*.09,.665,.09],[.2,0,q*.2],[.5,.9,.6]),
    seg([q*.1,.26,0],[q*.13,.05,.02],.062,.05,F2),[sph(.062,10,7),"#6b3a22",{p:[q*.13,.035,.045],s:[.95,.6,1.35]}],seg([q*.17,.56,0],[q*.27,.38,.15],.056,.046,F),[sph(.055,10,7),"#7a3f26",{p:[q*.275,.37,.165]}]]),
  [tor(.19,.03,7,20,4.4),F2,{p:[0,.46,-.28],r:[0,PI/2,0]}]]};
/* one brow of the small monkey */
const cap3=q=>{const g=new T.CapsuleGeometry(.011,.05,3,7);g.rotateZ(PI/2+q*.28);g.translate(q*.08,.955,.215);return g};
const TWIG=()=>[[cyl(.032,.032,1.15,6),"#322f39"],[cyl(.05,.05,.16,7),GOLD,{p:[0,.56,0],glow:.5}],[cyl(.05,.05,.16,7),GOLD,{p:[0,-.56,0],glow:.5}]];
/* what the somersault leaves behind */
const CLOUD=()=>[[sph(.55,10,7),"#fff6e4",{s:[1,.46,.8],glow:.28}],[sph(.42,10,7),"#fff6e4",{p:[.55,-.04,.1],s:[1,.5,.85],glow:.28}],[sph(.4,10,7),"#fbe6d2",{p:[-.55,-.05,.05],s:[1,.5,.9],glow:.28}],[sph(.34,9,7),"#fbe6d2",{p:[.1,.1,-.3],s:[1.1,.5,.8],glow:.28}],
  [tor(.2,.055,5,12,4.8),"#e59a78",{p:[.5,.14,.2],r:[-1.1,0,.4],glow:.3}],[tor(.17,.05,5,12,4.8),"#e59a78",{p:[-.45,.14,.18],r:[-1.1,0,2.2],glow:.3}]];
/* a three-legged alchemist's furnace */
const FURNACE=()=>[[sph(.62,12,9),"#7f6a3a",{p:[0,.86,0],s:[1,.86,1]}],[cyl(.44,.56,.22,12),"#a4853f",{p:[0,1.4,0]}],[sph(.4,10,7),"#ff9b3a",{p:[0,1.46,0],s:[1,.5,1],glow:2.6}],[tor(.63,.07,6,18),GOLD,{p:[0,.92,0],r:[PI/2,0,0]}],
  ...[0,1,2].map(i=>seg([sin(i*2.1)*.4,.5,cos(i*2.1)*.4],[sin(i*2.1)*.6,0,cos(i*2.1)*.6],.12,.08,"#6a5630")),...[0,1,2,3].map(i=>[sph(.13,7,6),"#ffb45a",{p:[sin(i*1.57+.4)*.57,.8,cos(i*1.57+.4)*.57],glow:2.2}]),...[-1,1].map(q=>[tor(.16,.045,5,10),GOLD,{p:[q*.68,1.2,0]}])];
const SKULL=()=>[[sph(.2,10,8),BONE,{s:[.95,1,1.05],glow:.18}],[box(.2,.13,.17),BONE,{p:[0,-.17,.06],glow:.12}],...[-1,1].flatMap(q=>[[sph(.062,7,6),INK,{p:[q*.08,-.01,.155]}],[sph(.028,6,5),"#bdf3ff",{p:[q*.08,-.01,.205],glow:2.4}]]),[cone(.03,.07,4),INK,{p:[0,-.08,.19]}],[sph(.065,7,6),RED,{p:[0,.23,0]}]];
/* the moon tree his staff was cut from */
const MOONTREE=()=>[[cyl(.62,.75,.22,9),"#8b9a9c",{p:[0,.1,0]}],seg([0,.1,0],[.08,1.2,0],.2,.14,PALE),seg([.08,1.2,0],[-.06,2.25,0],.14,.1,PALE),seg([.05,1.45,0],[.62,2.2,.1],.08,.05,PALE),seg([0,1.7,0],[-.6,2.4,-.1],.08,.05,PALE),seg([0,1.6,0],[.05,2.3,.5],.07,.04,PALE),
  ...[[.66,2.4,.12,.4],[-.66,2.6,-.08,.42],[.06,2.5,.58,.36],[.1,2.95,-.35,.44],[-.2,3.15,.18,.36]].map(([x,y,z,r],i)=>[new T.IcosahedronGeometry(r,1),i%2?"#d9efe6":"#bfe0d8",{p:[x,y,z],s:[1,.74,1],glow:.32}]),[sph(.46,14,11),"#f1fbff",{p:[.02,2.72,.12],glow:1.9,grad:0}],...[0,1,2,3,4].map(i=>[sph(.055,6,5),"#fff3c0",{p:[sin(i*1.3)*.7,2.1+.12*(i%3),cos(i*1.3)*.5],glow:2}])];
const BUCKET=()=>[[cyl(.32,.24,.4,11),"#8a5f3c"],[tor(.315,.03,5,14),GOLD,{p:[0,.14,0],r:[PI/2,0,0]}],[tor(.27,.03,5,14),GOLD,{p:[0,-.1,0],r:[PI/2,0,0]}],[cyl(.29,.29,.05,12),"#dff7ff",{p:[0,.19,0],glow:2.4}],[tor(.31,.025,5,12,PI),WOOD,{p:[0,.2,0]}]];
/* heaven's curtain: bead strings and silk on a bent rod, curved round the man who holds it */
const CURTAIN=()=>{const l=[],R=1.3;for(let i=-9;i<=9;i++){const a=i*.115,x=sin(a)*R,z=cos(a)*R;if(i<9){const b=(i+1)*.115;l.push(seg([x,2.25,z],[sin(b)*R,2.25,cos(b)*R],.055,.055,GOLD,{glow:.4}))}
    if(i%3===0)l.push([box(.3,1.95,.03),i%2?TEAL:"#2f97a0",{p:[x*.98,1.25,z*.98],r:[0,a,0],glow:.35}]);else for(let j=0;j<10;j++)l.push([new T.OctahedronGeometry(j===9?.085:.06),(i+j)%4?"#d9f6ff":"#ffe6a0",{p:[x,2.1-j*.2,z],glow:1.1,grad:0}])}
  for(const q of[-1,1])l.push([sph(.13,8,6),GOLD,{p:[sin(q*1.035)*R,2.25,cos(q*1.035)*R],glow:.6}]);return l};
const MOON=()=>[[sph(1.35,20,16),"#b9cdd2",{glow:.42,grad:.35}],...[[.3,.5,1.18,.34],[-.5,.1,1.2,.26],[.1,-.45,1.22,.3],[.75,-.1,1.06,.18],[-.2,.85,.98,.18]].map(([x,y,z,r])=>[sph(r,9,7),"#8aa9b3",{p:[x,y,z*.93],s:[1,1,.3],glow:.3}]),[tor(1.85,.04,5,40),"#9fd3df",{glow:.8}]];
/* the first body: a gown with nobody in it */
const GOWN=()=>[[cone(.62,1.35,10),"#f5ece0",{p:[0,.67,0],grad:.35}],[cyl(.2,.3,.5,9),"#eaddd0",{p:[0,1.28,0]}],[tor(.27,.05,5,14),RED,{p:[0,1.1,0],r:[PI/2,0,0]}],seg([.2,1.42,0],[.52,.7,.12],.1,.2,"#f5ece0"),seg([-.2,1.42,0],[-.52,.7,.12],.1,.2,"#f5ece0"),[sph(.23,10,8),"#fffaf0",{p:[0,1.7,.02],s:[.9,1.1,.85],glow:.25}],[sph(.25,10,8),INK,{p:[0,1.78,-.06],s:[1,.95,.9]}],[sph(.13,8,6),INK,{p:[0,2.04,-.08]}],
  seg([-.3,2.06,-.08],[.3,2.0,-.08],.025,.025,BONE,{glow:.4}),seg([-.2,2.16,-.1],[.24,1.92,-.06],.022,.022,BONE,{glow:.4})];
/* three faces: maiden, grandmother, grandfather */
const FACE=[()=>[[sph(.34,14,10),"#fff4e8",{s:[.9,1.08,.5],glow:.55}],[sph(.36,12,9),INK,{p:[0,.12,-.1],s:[1,1,.45]}],[sph(.16,8,7),INK,{p:[0,.5,-.08]}],...[-1,1].flatMap(q=>[[box(.13,.028,.03),INK,{p:[q*.12,.03,.17],r:[0,0,q*.18]}],[sph(.06,8,6),"#ef8f80",{p:[q*.17,-.1,.13],s:[1,.8,.4],glow:.5}]]),[sph(.045,7,5),RED,{p:[0,-.19,.16],s:[1.2,.8,.5],glow:.5}]],
  ()=>[[sph(.34,14,10),"#ecd6b8",{s:[.95,1,.5],glow:.5}],[sph(.36,12,9),"#c9c3bb",{p:[0,.13,-.1],s:[1,.95,.45],glow:.2}],[sph(.18,8,7),"#c9c3bb",{p:[0,.48,-.1],glow:.2}],...[-1,1].flatMap(q=>[[box(.13,.024,.03),INK,{p:[q*.12,.02,.17],r:[0,0,-q*.35]}],[box(.12,.018,.03),"#a07c5c",{p:[q*.16,-.08,.155],r:[0,0,-q*.6]}],[box(.1,.018,.03),"#a07c5c",{p:[q*.12,.13,.165],r:[0,0,q*.2]}]]),[box(.14,.025,.03),"#8d3a30",{p:[0,-.18,.16]}]],
  ()=>[[sph(.34,14,10),"#e2c49c",{s:[.92,1,.5],glow:.5}],[cyl(.3,.34,.2,10),INK,{p:[0,.34,-.03],s:[1,1,.7]}],...[-1,1].flatMap(q=>[[box(.17,.05,.05),"#fffaf0",{p:[q*.13,.1,.17],r:[0,0,-q*.35],glow:.6}],[box(.1,.024,.03),INK,{p:[q*.12,.01,.17]}]]),[cone(.2,.62,8),"#fffaf0",{p:[0,-.42,.1],r:[PI,0,0],s:[1,1,.5],glow:.6}]]];
/* one rib as long as a boat */
const RIB=()=>{const P=new T.CatmullRomCurve3([[0,-.5,0],[0,.9,-.6],[0,2.2,-.6],[0,3.3,.05],[0,3.85,.95],[0,3.7,1.95]].map(p=>new T.Vector3(...p))).getPoints(11).map(p=>[p.x,p.y,p.z]),R=i=>.29*Math.pow(1-i/11.2,.62)+.012,l=[];for(let i=0;i<11;i++)l.push(seg(P[i],P[i+1],R(i+1),R(i),i%2?"#e4d2ac":"#d9c59c",{glow:.07,grad:.35}));for(let i=1;i<11;i++)l.push([sph(R(i),8,6),"#e4d2ac",{p:P[i],glow:.07}]);l.push([sph(.4,9,7),"#b3a27f",{p:[0,-.3,0],s:[1,.8,1]}]);return l};
/* a wall of water, crest forward (+z), 11 wide */
const SWELL=()=>{const p=new T.Shape();[[-1.9,-.3],[-1.1,.6],[-.3,1.6],[.35,2.15],[.95,2.1],[1.25,1.65],[.95,1.75],[.55,1.55],[.3,.9],[.5,.2],[.9,-.3]].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));
  const l=[[new T.ExtrudeGeometry(p,{depth:11,steps:44,bevelEnabled:false}),"#2a7f9c",{p:[5.5,0,0],r:[0,-PI/2,0],glow:.06,grad:.8}]];
  for(let i=0;i<30;i++){const x=-5.4+i*.372;l.push([sph(.15+.11*((i*7)%5)/5,7,5),"#eaf8f8",{p:[x,2.0+.16*((i*3)%4)/4,.95+.2*((i*5)%3)/3],glow:.3,grad:0}])}for(let i=0;i<16;i++)l.push([sph(.16,6,5),"#dff8ff",{p:[-5+i*.66,.15,.95+.15*(i%3)],glow:.5,grad:0}]);return l};
const bendSwell=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),u=x/5.5;p.setY(i,p.getY(i)*(1-.42*u*u+.09*sin(x*2.3)));p.setZ(i,p.getZ(i)-1.5*u*u+.16*sin(x*1.7+1))}g.computeVertexNormals()};
/* a ring of sand and water of radius 1, scaled outwards */
const TIDE=()=>[[new T.LatheGeometry([[.8,-.1],[.86,.4],[.94,.82],[1.0,.9],[1.03,.74],[.99,.62],[.98,.3],[1.02,-.1]].map(p=>new T.Vector2(...p)),44),"#8f7550",{glow:0,grad:.6}],[new T.LatheGeometry([[.95,.84],[1.0,.96],[1.05,.76],[1.0,.8]].map(p=>new T.Vector2(...p)),44),"#86b9bf",{glow:.12,grad:.2}]];

/* a chain or rope between two points: one instanced mesh */
const LINK=()=>[[tor(.12,.042,5,8),"#a9b4ba",{r:[PI/2,0,0],s:[1,1.55,1]}]];
const TWIST=()=>[[cyl(.07,.07,.16,6),"#ffd877",{p:[0,0,-.08],r:[PI/2,0,0],glow:.9}],[cyl(.058,.058,.16,6),"#c98a2c",{p:[0,0,.08],r:[PI/2,0,0],glow:.5}]];
const v1=new T.Vector3(),v2=new T.Vector3(),vs=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),m4=new T.Matrix4(),ZA=new T.Vector3(0,0,1);
function strand(kind){
  const N=44,L=kind==="chain"?.31:.32,im=take(kind,()=>{const o=new T.InstancedMesh(geo(kind,kind==="chain"?LINK:TWIST),mat(),N);o.frustumCulled=false;o.castShadow=true;return o});im.count=0;
  return{set(ax,ay,az,bx,by,bz,sag=0){
    const len=Math.hypot(bx-ax,by-ay,bz-az),n=NB.clamp(Math.ceil(len/L),1,N),st=len/n/L;im.count=n;
    for(let i=0;i<n;i++){const k=(i+.5)/n;v1.set(ax+(bx-ax)*k,ay+(by-ay)*k-sag*4*k*(1-k),az+(bz-az)*k);v2.set(bx-ax,by-ay-sag*4*(1-2*k),bz-az).normalize();
      q1.setFromUnitVectors(ZA,v2);if(kind==="chain")q1.multiply(q2.setFromAxisAngle(ZA,i%2?PI/2:0));m4.compose(v1,q1,vs.set(1,1,st));im.setMatrixAt(i,m4)}
    im.instanceMatrix.needsUpdate=true},drop(){give(kind,im)}};
}
/* funeral paper cut into butterflies: one instanced mesh for all of them */
const FORE=()=>{const q=new T.Shape();q.moveTo(0,.02);q.lineTo(.13,.17);q.lineTo(.3,.27);q.lineTo(.44,.24);q.lineTo(.4,.1);q.lineTo(.27,-.02);q.lineTo(.1,-.05);q.lineTo(0,-.03);const a=new T.Path();a.absarc(.29,.14,.05,0,TAU);q.holes.push(a);return q};
const HIND=()=>{const q=new T.Shape();q.moveTo(0,-.01);q.lineTo(.14,-.02);q.lineTo(.27,-.1);q.lineTo(.24,-.2);q.lineTo(.15,-.17);q.lineTo(.14,-.31);q.lineTo(.07,-.16);q.lineTo(0,-.06);return q};
const WING=sx=>{const f=new T.ShapeGeometry(FORE(),8),b=new T.ShapeGeometry(HIND(),4);return[[b,"#c4ae8c",{p:[0,-.004,0],r:[PI/2,0,0],s:[sx,1,1],glow:.16,grad:0}],[f,"#e2d3b2",{p:[0,.004,0],r:[PI/2,0,0],s:[sx,1,1],glow:.2,grad:0}],[new T.CircleGeometry(.032,10),RED,{p:[.17*sx,.012,.07],r:[-PI/2,0,0],glow:.6,grad:0}],[new T.CircleGeometry(.024,8),RED,{p:[.17*sx,.01,-.1],r:[-PI/2,0,0],glow:.6,grad:0}]]};
const SPINE=[new T.CapsuleGeometry(.022,.2,3,5),INK,{r:[PI/2,0,0]}];
const PAPERS=130,swarm=[];let paperMesh=null;
/* o:{ref:{x,z},r,y,dur,speed,spread,size} without ref they scatter */
function papers(n,x,z,o={}){for(let i=0;i<n&&swarm.length<PAPERS;i++){const a=NB.rand(TAU),s=NB.rand(.4,1)*(o.speed||4),y=(o.y||1)+NB.rand(-.4,.5),q=NB.rand(o.spread||.3);
  swarm.push({x:x+sin(a)*q,y,h:y,z:z+cos(a)*q,vx:sin(a)*s,vy:NB.rand(.4,2),vz:cos(a)*s,t:0,dur:(o.dur||1)*NB.rand(.7,1.2),ph:NB.rand(9),a,w:NB.rand(3,6)*(NB.chance(.5)?1:-1),r:(o.r||1)*NB.rand(.35,1),ref:o.ref||null,s:(o.size||1)*NB.rand(.75,1.25),f:a})}}
function flyPaper(dt){
  if(!swarm.length){if(paperMesh)paperMesh.count=0;return}
  if(!paperMesh){paperMesh=new T.InstancedMesh(geo("paper",()=>[...WING(1),...WING(-1),SPINE]),NB.paint({double:true,rim:.15}),PAPERS);paperMesh.frustumCulled=false;paperMesh.castShadow=false;NB.scene.add(paperMesh)}
  for(let i=swarm.length-1;i>=0;i--){const m=swarm[i];m.t+=dt;if(m.t>=m.dur){swarm[i]=swarm[swarm.length-1];swarm.pop();continue}
    const ox=m.x,oz=m.z;
    if(m.ref){m.a+=m.w*dt;m.x=NB.damp(m.x,m.ref.x+sin(m.a)*m.r,7,dt);m.z=NB.damp(m.z,m.ref.z+cos(m.a)*m.r,7,dt);m.y=m.h+sin(m.t*5+m.ph)*.3}
    else{m.x+=m.vx*dt;m.z+=m.vz*dt;m.y+=m.vy*dt;const k=Math.exp(-1.6*dt);m.vx=m.vx*k+sin(m.t*9+m.ph)*6*dt;m.vz=m.vz*k+cos(m.t*7+m.ph)*6*dt}
    if(Math.abs(m.x-ox)+Math.abs(m.z-oz)>.0005)m.f=Math.atan2(m.x-ox,m.z-oz)}
  paperMesh.count=swarm.length;
  for(let i=0;i<swarm.length;i++){const m=swarm[i],k=m.s*Math.min(1,m.t*8,(m.dur-m.t)*5)*1.15;m4.compose(v1.set(m.x,m.y,m.z),q1.setFromAxisAngle(UP,m.f),vs.set(k*(.3+.7*Math.abs(cos(m.t*14+m.ph))),k,k));paperMesh.setMatrixAt(i,m4)}
  paperMesh.instanceMatrix.needsUpdate=true;
}
/* a standing thing that foes can hit (moon tree, empty gown) */
function figure(key,parts){
  const m=NB.paint({rim:.6}),root=new T.Group(),b=new T.Mesh(geo(key,parts),m);b.castShadow=true;root.add(b);NB.outline(b,.022);let t=NB.rand(6);
  return{root,play(){},update(dt,e){t+=dt;const u=m.userData.u;u.flash.value=e.hitT>0?.8:0;b.rotation.z=sin(t*2.6)*(e.sway||.02);b.scale.y=Math.min(1,(e.born=(e.born||0)+dt)*6);if(!e.alive){for(const c of b.children)c.visible=false;u.dissolve.value=Math.min(1,e.deadT*2)}},
    socket(n,v){return v.set(0,1.6,0).applyMatrix4(root.matrixWorld)},dispose(){m.dispose();NB.disposeTree(root)}};
}
function hairMonkey(){
  const m=NB.paint({rim:1.5,rimColor:0xffe2a0}),root=new T.Group(),b=new T.Mesh(geo("hairmonkey",MONKEY),m),s=new T.Mesh(geo("twig",TWIG),m);b.castShadow=s.castShadow=true;root.add(b,s);NB.outline(root,.02);let t=NB.rand(6),act=0,dur=.3,born=0;
  return{root,play(){},hit(d=.3){act=dur=d},update(dt,e){t+=dt;born+=dt;act=Math.max(0,act-dt);const u=m.userData.u,k=act>0?1-act/dur:0,mv=Math.min(1,(e.moving||0)/4),w=act>0?(k<.45?-2.3*k/.45:-2.3+3.7*Math.min(1,(k-.45)/.2)):0,pop=Math.min(1,born*5);
      u.flash.value=e.hitT>0?.8:Math.max(0,.7-born*3);root.scale.setScalar(1.42*pop*(1+.25*sin(Math.min(1,born*4)*PI)));b.position.y=Math.abs(sin(t*(5+mv*8)))*(.05+.12*mv);b.rotation.z=sin(t*(5+mv*8))*.1;b.rotation.x=.1*mv+(act>0?(k<.45?-.35:.45):0);
      s.position.set(.33,.5+b.position.y,.22+(act>0&&k>.45?.25:0));s.rotation.set(.35+w,0,-.25)},
    socket(n,v){return v.set(.3,.6,.4).applyMatrix4(root.matrixWorld)},dispose(){m.dispose();NB.disposeTree(root)}};
}

/* ======== shared fighting helpers ======== */
/* Struck True, read once when a skill starts, so blows that land late are sure crits too */
const isTrue=(h,ab)=>h.trueAb===ab&&h.trueT>0;
function blow(h,e,dmg,o,sure){if(!sure)return C.damage(h,e,dmg,o);const a=h.trueAb,t=h.trueT;h.trueAb=o.ability;h.trueT=1;const d=C.damage(h,e,dmg,o);h.trueAb=a;h.trueT=t;return d}
/* damage a list. o:{knock,heavy,stop,shake,sfx,interrupt,crit(e)|n,kind,from,school,sure,each(e,dealt)} returns foes hit.
   Crits get their stop, shake and camera punch from fx.js; here only the weight of the blow itself. */
const felt={ab:null,t:-9};
function hit(h,list,dmg,ab,o={}){
  let n=0;const sc=o.school||ab.school;
  for(const e of list){
    if(o.interrupt&&C.interrupt(e)){fx("ring",e.x,e.z,1.3,{school:sc,dur:.3});C.charge(3)}
    const d=blow(h,e,typeof dmg==="function"?dmg(e):dmg,{school:sc,ability:ab,knock:o.knock,crit:typeof o.crit==="function"?o.crit(e):o.crit,kind:o.kind,from:o.from},o.sure);
    if(d<=0)continue;n++;fx("burst",e.x,1.1,e.z,{school:sc,n:o.heavy?12:6,speed:o.heavy?7:4.5,size:o.heavy?.2:.13,up:2});
    if(o.each)o.each(e,d);
  }
  /* fx.js weighs every blow; a skill adds its own push only on the first beat, never on repeats, clones or thrown foes */
  if(n){const again=felt.ab===ab&&Math.abs(NB.time-felt.t)<.58;if(!o.kind){if(!again){if(o.stop!==0)NB.hitstop(o.stop??.02);shake(o.shake??.08)}felt.ab=ab;felt.t=NB.time}if(o.sfx!==null)for(const s of[].concat(o.sfx||"hitSteel"))sfx(s,{pitch:NB.rand(.94,1.08)})}
  return n;
}
/* the second beat of the same blow, a moment later on the same foes. Its kind keeps it out of the "on hit" effects: they count the blow once. A raised guard hears it as one blow too */
function beat2(h,list,sec,dmg,ab,o={}){const l=list.filter(e=>e.alive);if(l.length)C.after(sec,()=>{if(!h.alive)return;const m=l.filter(e=>e.alive&&!e.gone&&!(e.guard>NB.time&&ab.slot===0));if(m.length){if(o.at)o.at(m);hit(h,m,dmg,ab,Object.assign({kind:"second",heavy:true},o))}})}
const join=(a,b)=>[...new Set([...a,...b])].filter(e=>e.alive&&!e.gone);
/* pull towards a point; an impulse k travels k/8 units */
function haul(e,x,z,stop=0,k=1){if(e.boss||e.fixed)return;const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d<=stop+.05)return;const v=Math.min(60,(d-stop)*8*k*(e.elite?.65:1));e.kx=dx/d*v;e.kz=dz/d*v}
/* nearest standable point inside the room */
function spot(x,z,r=.5){const m=NB.room;if(m){x=NB.clamp(x,-m.w/2+r+.05,m.w/2-r-.05);z=NB.clamp(z,-m.d/2+r+.05,m.d/2-r-.05)}return C.free(x,z,r)}
/* move the hero along a line or an arc. o:{hop,hide,step(k),done()} */
function travel(h,x,z,dur,o={}){land(h);const p=spot(x,z,h.r);h.vars.go=Object.assign({x0:h.x,z0:h.z,x1:p.x,z1:p.z,t:0,dur},o);h.flying=h.ghost=true;h.kx=h.kz=0;h.lock=dur;h.moveMul=0;h.inv=Math.max(h.inv,dur+.06);if(o.hide&&h.model)h.model.root.visible=false}
function land(h){if(!h.vars.go)return;h.vars.go=null;h.flying=h.ghost=false;h.y=0;if(h.model)h.model.root.visible=true}
function moveOn(h,dt){const g=h.vars.go;if(!g)return;g.t+=dt;const k=Math.min(1,g.t/g.dur);h.x=lerp(g.x0,g.x1,k);h.z=lerp(g.z0,g.z1,k);h.y=(g.hop||0)*4*k*(1-k);h.lock=Math.max(h.lock,.03);h.moveMul=0;if(g.step)g.step(k);if(k>=1){land(h);h.lock=.08;if(g.done)g.done()}}
/* a status that lasts as long as a condition is true */
function keep(h,id,on){const s=C.has(h,id);if(on){if(s)s.t=s.dur;else C.status(h,id,{src:h})}else if(s)C.cleanse(h,id)}
const hand=(h,v)=>{if(h.model&&h.model.socket){h.model.socket("weapon",v)}else v.set(h.x,1.1,h.z);if(!isFinite(v.x)||Math.hypot(v.x-h.x,v.z-h.z)>4)v.set(h.x,1.1,h.z);return v};
const hv=new T.Vector3();
/* every fighter starts here: room changes drop unfinished business */
function begin(h,fresh){Object.assign(h.vars,fresh());NB.runOn("roomStart",()=>{land(h);Object.assign(h.vars,fresh())})}
/* a small thing that flies from o to a foe and does o.land(t) there */
function seek(key,parts,t,sec,o){const m=solid(key,parts),x0=o.x,y0=o.y||1.6,z0=o.z;prop({dur:sec+.02,drop(){give(key,m)},update(dt,q){const k=Math.min(1,q.t/sec);m.scale.setScalar(o.s||1);m.position.set(lerp(x0,t.x,k),lerp(y0,1.1,k)+3*k*(1-k),lerp(z0,t.z,k));m.rotation.set(q.t*11,Math.atan2(t.x-x0,t.z-z0),0)}});C.after(sec,()=>{if(t.alive)o.land(t)})}

/* ---- the beat of the basic blow: steady, steady, BIG. Hit moments sit on the models: contact at 0.22, 0.22 and 0.36 s ---- */
const BEAT3={lock:[.6,.6,.72],wind:[.22,.22,.36]};
const phrase=o=>Object.defineProperties(o,{
  lock:{enumerable:true,get(){const h=NB.hero;return BEAT3.lock[h&&h.comboA===this?((this.step??-1)+1)%3:0]}},
  wind:{enumerable:true,get(){return BEAT3.wind[this.step||0]}}});
/* a skill between two blows does not lose the count */
const holdCount=h=>{if(h.comboA===h.abs[0]&&(h.cast||h.lock>0))h.comboT=Math.max(h.comboT,.5)};
/* lean into the blow: close the last bit of distance, never when the player walks away */
function stepIn(h,len,max){const mv=NB.input.move;if(mv.x*sin(h.face)+mv.z*cos(h.face)<-.25)return;let b=null,m=99;for(const e of C.cone("hero",h.x,h.z,h.face,1.2,len+max)){const d=NB.dist(h,e)-e.r;if(d<m){m=d;b=e}}if(!b)return;const g=NB.clamp(m-1.3,0,max);if(g>.05){h.kx+=sin(h.face)*g*9;h.kz+=cos(h.face)*g*9}}
const three=(names,snd,len,cue)=>(h,a)=>{const s=a.step||0;stepIn(h,len,s===2?1.4:1.15);sfx(snd[s],{pitch:s===2?.88:.96+s*.06});if(s===2&&cue)cue(h,a);return names[s]};
/* a thrown weapon is not in the hand */
const away=(h,on)=>{h.vars.away=on;const r=h.model&&h.model.rig,w=r&&r.B&&r.B.W;if(w)w.visible=!on};
/* looping poses need somebody to end them */
const pose=(name,sec)=>h=>{C.after(sec,()=>{if(h.alive&&!h.cast&&h.model)h.model.play("idle")});return name};
/* the ground answers a big blow */
function thump(x,z,s,r,p){fx("ground",x,z,r,{school:s==="rime"||s==="ember"?s:"steel",dur:2.4});fx("ring",x,z,r*1.35,{school:s,dur:.28});light(x,1.1,z,s,p||18,.2,7)}
const gather=(h,s,d)=>{fx("aura",h,{school:s,dur:d,r:1});light(h.x,1.7,h.z,s,10,d,5)};

[["wa_rage",{name:"Hungry Rage",desc:"15% more damage, 15% faster blows, 25% less damage taken.",glyph:"flame",school:"ember",harmful:false,dur:7,mods:{dealt:1.15,haste:1.15,taken:.75}}],
 ["wa_soak",{name:"Slowed",glyph:"drop",school:"rime",dur:5,mods:{speed:.55,taken:1.15}}],
 ["wa_lunch",{name:"Weakened",glyph:"pot",school:"ember",dur:8,mods:{dealt:.75}}],
 ["pa_lit",{name:"In Your Water",desc:"Light blows wake skulls twice as fast. 20% less damage taken.",glyph:"moon",school:"rime",harmful:false,dur:1,lasting:true,mods:{taken:.8}}],
 ["pa_dome",{name:"Under the Moon Tree",desc:"Nothing can hurt you.",glyph:"shield",school:"radiant",harmful:false,dur:3}],
 ["ro_maid",{name:"The Maiden",desc:"20% more critical chance.",glyph:"mask",school:"glass",harmful:false,dur:3}],
 ["ro_fast",{name:"Quick Hands",desc:"30% faster blows. She runs faster too.",glyph:"twinblade",school:"steel",harmful:false,dur:4,mods:{haste:1.3,speed:1.12}}],
 ["ro_gran",{name:"The Grandmother",desc:"The next hit misses you.",glyph:"mask",school:"hollow",harmful:false,dur:2.5}],
 ["mo_tied",{name:"Tied",desc:"Damage to one tied foe also hurts the others.",glyph:"rope",school:"radiant",dur:5}]
].forEach(([i,d])=>NB.defStatus(i,d));
/* one plain word for every status of the core, the same word as in all descriptions (see words-list.txt) */
{const W={burn:"Burning",bleed:"Bleeding",venom:"Poisoned",blight:"Cursed",chill:"Slowed",freeze:"Frozen",stun:"Stunned",root:"Rooted",silence:"Silenced",fear:"Scared",mark:"Exposed",weaken:"Weakened",haste:"Quick",swift:"Faster",might:"Stronger",fortify:"Tougher",regen:"Healing",veil:"Hidden"};
for(const i in W)if(NB.statuses[i])NB.statuses[i].name=W[i];if(NB.statuses.fear)NB.statuses.fear.desc="Runs away."}
/* ================================================================ WARRIOR: Zhu Bajie ================================================================ */
/* flat as a pancake for a moment: the picture only. Wukong's rolling pin borrows it */
function waFlat(e,sec=.8){if(e.boss||e.fixed||!e.model||!e.model.root||(e.flatT||0)>NB.time)return;e.flatT=NB.time+sec;const r=e.model.root,s=r.scale.x;prop({dur:sec,drop(){r.scale.setScalar(s)},update(dt,o){const k=o.t/sec,y=k<.68?.2+.05*sin(o.t*30)*(1-k):lerp(.2,1,(k-.68)/.32)+.3*sin((k-.68)/.32*PI);r.scale.set(s*(1.5-.5*y),s*y,s*(1.5-.5*y))}})}
/* Heads Together: a foe he hauls or throws that meets a wall or another foe */
function thrown(h,e,ab){if(e.boss||e.fixed||!e.alive)return;const l=h.vars.slides,s=l.find(q=>q.e===e);if(s){s.t=.55;s.ab=ab}else l.push({e,t:.55,ab})}
function crash(h,e,ab){
  if(!e.alive||(e.crashT||0)>NB.time)return;e.crashT=NB.time+1.5;
  C.damage(h,e,WA.crash,{school:"steel",ability:ab,kind:"crash"});C.status(e,"stun",{dur:.6,src:h});
  fx("burst",e.x,1.1,e.z,{school:"steel",n:10,speed:6,size:.16,up:3});fx("ring",e.x,e.z,1.1,{school:"steel",dur:.25});sfx("hitHeavy",{vol:.7,pitch:1.15});
}
const probe={x:0,z:0,r:0};
function slides(h,dt){const l=h.vars.slides;for(let i=l.length-1;i>=0;i--){const q=l[i],e=q.e;q.t-=dt;const v=Math.hypot(e.kx,e.kz);if(q.t<=0||!e.alive){l.splice(i,1);continue}if(v<4.5)continue;
  let o=null;for(const f of NB.ents)if(f!==e&&f.alive&&f.team==="foe"&&Math.hypot(f.x-e.x,f.z-e.z)<(f.r+e.r)*.92+.18){o=f;break}
  if(o){crash(h,e,q.ab);crash(h,o,q.ab);l.splice(l.indexOf(q),1);continue}
  const px=probe.x=e.x+e.kx/v*.3,pz=probe.z=e.z+e.kz/v*.3;probe.r=e.r;C.collide(probe);if(Math.hypot(probe.x-px,probe.z-pz)>.12){crash(h,e,q.ab);const n=l.indexOf(q);if(n>=0)l.splice(n,1)}}}
/* ---- every number of his in one place ---- */
const WA={L:21,LL:23,LLLa:16,LLLb:18,LLLL:80,H:100,HH:112,HHH:240,LH:140,LHb:90,LLHt:28,LLH:130,LLLH:310,HL:52,HHL:92,F2L:240,F2H:380,F3L:240,F3H:380,F4L:230,F4Ht:45,F4H:340,kin:850,bags:900,stars:880,
  row:110,wave:200,lunch:180,feed:14,left:200,last:900,back:24,small:90,ult:2800,crash:30,shove:20,rage:7,weak:.25};
const waReach=h=>area(h)*(C.has(h,"wa_rage")?1.2:1)*(h.vars.grown||1);
const waHide=(h,sec)=>{h.vars.hide=Math.max(h.vars.hide||0,sec)};
const waNext=h=>(h.formId||0)+1;
const waFeed=(n,k)=>{if(n)C.gain(.38*k+.6*Math.min(4,n-1))};
/* the rake held at its end: up is the angle of the head above the ground (0 in front, half a turn behind him) */
const waHold=(r,x,y,z,a,up,S)=>{const L=1.95*S,d=cos(up)*L;r.position.set(x+sin(a)*d,y+sin(up)*L,z+cos(a)*d);r.rotation.set(Math.atan2(-cos(up),-sin(up)),a,0);r.scale.setScalar(S)};
const waRake=(sec,f)=>{const r=solid("rake",RAKE);return prop({dur:sec,drop(){give("rake",r)},update(dt,o){return f(r,o.t,dt,o)}})};
const waHop=(h,high,sec,id,fat=0)=>{const r=h.model.root;prop({dur:sec+(fat?.3:0),drop(){if(!h.vars.go)h.y=0;r.scale.setScalar(1)},update(dt,o){if(o.t<sec&&h.formId!==id||h.dashT>0)return false;const k=Math.min(1,o.t/sec);h.y=o.t>=sec?0:k<.6?high*sin(k/.6*PI/2):high*(1-Math.pow((k-.6)/.4,2));
  if(fat){const q=o.t>sec?1-(o.t-sec)/.3:1,b=1+fat*Math.min(1,k*1.6)*q,p=o.t>sec?sin(q*PI)*.45:0;r.scale.set(b*(1+p*.5),b*(1-p),b*(1+p*.5))}}})};
/* things from his kitchen, his luggage and his family */
const WAPOT=()=>[[sph(.52,14,10),"#4b4641",{p:[0,.44,0],s:[1,.82,1]}],[tor(.47,.07,6,18),"#6a625a",{p:[0,.74,0],r:[PI/2,0,0]}],[cyl(.43,.43,.05,14),"#ffb45a",{p:[0,.76,0],glow:1.1}],...[0,1,2,3].map(i=>[sph(.15,8,6),"#fff3dc",{p:[sin(i*1.6+.3)*.2,.82,cos(i*1.6+.3)*.2],s:[1,.75,1],glow:.15}]),...[-1,1].map(q=>[tor(.13,.04,5,10),"#6a625a",{p:[q*.56,.62,0]}]),...[0,1,2].map(i=>[cyl(.07,.05,.22,6),"#3a3531",{p:[sin(i*2.1)*.3,.08,cos(i*2.1)*.3]}])];
const WABUN=()=>[[sph(.3,12,9),"#fff4e0",{s:[1,.8,1],glow:.2}],[cone(.12,.16,7),"#f4dfc0",{p:[0,.25,0],glow:.15}],[sph(.05,6,5),RED,{p:[0,.32,0]}]];
const WABAGS=()=>[[box(1.5,.95,1.05),"#8a5532",{p:[0,.5,0]}],[box(1.58,.2,1.12),"#6b3d24",{p:[0,1.02,0]}],...[-.5,.5].map(x=>[box(.12,1.04,1.14),GOLD,{p:[x,.53,0],glow:.15}]),[box(.26,.26,.08),GOLD,{p:[0,.82,.56],glow:.4}],[sph(.56,12,9),"#3f7f86",{p:[-.28,1.42,0],s:[1.2,.75,.95]}],[cone(.2,.34,7),"#3f7f86",{p:[-.28,1.92,0]}],[tor(.17,.045,5,10),RED,{p:[-.28,1.79,0],r:[PI/2,0,0]}],[cyl(.24,.24,1.25,9),"#d9c08c",{p:[.42,1.3,.1],r:[0,.3,PI/2]}],[cyl(.25,.25,.1,9),RED,{p:[.42,1.3,.1],r:[0,.3,PI/2]}],[sph(.26,9,7),"#4b4641",{p:[.62,1.62,-.12],s:[1,.8,1]}],[cyl(.045,.045,3.1,7),WOOD,{p:[0,2.05,0],r:[0,0,PI/2]}]];
const WABOAR=()=>[[sph(.5,12,9),"#6d4a45",{p:[0,.62,-.08],s:[.8,.82,1.25]}],[sph(.34,11,8),"#7d5650",{p:[0,.66,.55],s:[.9,.95,1]}],[cyl(.15,.19,.26,9),"#e0998c",{p:[0,.56,.88],r:[PI/2,0,0]}],...[-1,1].flatMap(q=>[[cone(.045,.24,5),"#fbf0d2",{p:[q*.17,.6,.86],r:[.35,0,-q*.45],glow:.2}],[cone(.11,.24,5),"#5a3a37",{p:[q*.2,.98,.44],r:[-.2,0,-q*.45]}],[sph(.045,6,5),"#ffd27a",{p:[q*.16,.76,.82],glow:1.2}],seg([q*.24,.45,.32],[q*.26,0,.62],.11,.07,"#4a302e"),seg([q*.24,.45,-.42],[q*.26,0,-.74],.12,.07,"#4a302e")]),...[0,1,2,3,4].map(i=>[cone(.07,.3,4),INK,{p:[0,1.04-.05*Math.abs(i-1.5),.32-i*.2],r:[-.7,0,0]}]),seg([0,.72,-.66],[.1,.92,-.86],.035,.02,"#4a302e")];
/* what comes up after a good lunch */
const WAPUFF=()=>[[sph(.55,10,7),"#a9bd4a",{s:[1,.62,.9],glow:.12}],[sph(.42,10,7),"#c3cf63",{p:[.55,-.04,.1],s:[1,.66,.9],glow:.12}],[sph(.4,10,7),"#94ab42",{p:[-.55,-.05,.05],s:[1,.66,.9],glow:.12}],[sph(.34,9,7),"#c3cf63",{p:[.1,.22,-.3],glow:.12}],[tor(.22,.06,5,12,4.8),"#6d8433",{p:[.45,.24,.2],r:[-1.1,0,.4]}],[tor(.18,.05,5,12,4.8),"#6d8433",{p:[-.45,.22,.18],r:[-1.1,0,2.2]}]];
/* a bend of the river of stars, one and a half turns, thin at both ends */
const waBand=(w,y)=>{const g=new T.PlaneGeometry(1,1,90,2),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=p.getX(i)+.5,u=p.getY(i),a=k*TAU*1.5,r=2+k*3.6+.22*sin(k*31)+u*w*Math.pow(sin(PI*Math.min(1,k*.96+.02)),.45)*(1+.25*sin(k*23+u*3));p.setXYZ(i,sin(a)*r,y+.07*sin(k*19)*(1-Math.abs(u)),cos(a)*r);n.setXYZ(i,0,1,0)}return g};
const WASTARS=()=>{const l=[[waBand(2.1,0),"#2f6fa8",{glow:.3,grad:0}],[waBand(1.35,.05),"#5fa6d4",{glow:.4,grad:0}],[waBand(.42,.1),"#e6f6ff",{glow:.5,grad:0}]];
  for(let i=0;i<110;i++){const k=((i*37)%110)/110,a=k*TAU*1.5,r=2+k*3.6+((i*29%23)/23-.5)*2.2,q=.06+.13*Math.pow((i*13%11)/11,2);l.push([new T.OctahedronGeometry(q),i%4?"#f4fbff":"#ffe08a",{p:[sin(a)*r,.2+.5*((i*7)%9)/9,cos(a)*r],s:[1,1.5,1],glow:2.2,grad:0}])}return l};
/* the rake on its chain: out along a line, hooks up to four foes, comes home with them */
function rakeIn(h,aim,ab){
  const R=8.4*area(h),a=aim.ang,s=sin(a),c=cos(a),stopAt=aim.target?NB.clamp(aim.dist+1.6,3.2,R):R,an=solid("rake",RAKE),ch=strand("chain"),got=[];let x=h.x+s*.8,z=h.z+c*.8,d=.8,back=0,puff=0;waHide(h,3);
  prop({dur:2,drop(){give("rake",an);ch.drop();h.vars.hide=0},update(dt){
    if(!h.alive)return false;h.vars.hide=.1;
    if(!back){const st=46*dt;x+=s*st;z+=c*st;d+=st;const l=C.circle("hero",x,z,1).filter(e=>!got.includes(e)).slice(0,4-got.length);
      if(l.length){const n=got.length;got.push(...l);hit(h,l,WA.H,ab,{interrupt:true,heavy:true,stop:n?.01:.045,shake:.2,sfx:["rake","hitHeavy"]});C.gain(3*l.length);for(const e of l){if(e.boss)C.status(e,"bleed",{stacks:3,maxStacks:3,power:1.6,src:h});light(e.x,1.4,e.z,"steel",22,.2,6)}}
      if(got.length>=4||d>=(got.length?stopAt:R)||Math.abs(x)>NB.room.w/2||Math.abs(z)>NB.room.d/2){back=1;sfx("chain",{pitch:.85})}}
    else{const dx=h.x-x,dz=h.z-z,l=Math.hypot(dx,dz)||1,st=Math.min(l,34*dt);x+=dx/l*st;z+=dz/l*st;
      if((puff-=dt)<0){puff=.06;fx("ground",x,z,.5,{school:"steel",dur:1.4});fx("burst",x,.2,z,{school:"steel",n:4,speed:3,size:.1,up:2})}
      const held=got.filter(e=>e.alive&&!e.boss&&!e.fixed);
      held.forEach((e,i)=>{const o=(i-(held.length-1)/2)*.75;e.x=NB.damp(e.x,x+c*o,26,dt);e.z=NB.damp(e.z,z-s*o,26,dt);e.kx=e.kz=0;if(!C.stunned(e))C.status(e,"stun",{dur:.5,src:h})});
      if(l<1.9){if(held.length>1){held.forEach(e=>crash(h,e,ab));shake(.3)}else if(held[0]){thrown(h,held[0],ab);haul(held[0],h.x,h.z,1.1)}return false}}
    an.scale.setScalar(1.25);an.position.set(x,.5,z);an.rotation.set(-PI/2+(back?.22:0),a,0);hand(h,hv);ch.set(hv.x,hv.y,hv.z,x-s*2,.75,z-c*2,back?.05:.35);
  }});
}
/* a foe flies in a bow and lands on somebody */
function waToss(h,e,x,z,sec,ab,land){const p=spot(x,z,e.r),x0=e.x,z0=e.z;e.air=null;C.status(e,"stun",{dur:sec+.5,src:h});prop({dur:sec,drop(){if(!e.gone){e.y=0;if(e.alive&&h.alive)land(p)}},update(dt,o){if(!e.alive||e.gone){e.y=0;return false}const k=o.t/sec;e.x=lerp(x0,p.x,k);e.z=lerp(z0,p.z,k);e.y=9*k*(1-k);e.kx=e.kz=0;e.face+=dt*16}})}
/* build his things once at the start of a run, not in the middle of a blow */
const waWarm=()=>{for(const[k,p]of[["rake",RAKE],["wa pot",WAPOT],["wa bun",WABUN],["wa bags",WABAGS],["wa boar",WABOAR],["wa stick",WASTICK]])give(k,solid(k,p));give("wa stars",ghost("wa stars",WASTARS,{opacity:.9,rim:.4,rimColor:0xdff4ff}));give("wa puff",ghost("wa puff",WAPUFF,{opacity:.86,rim:.5}));give("wa drain",ghost("wa drain",TIDE,{opacity:.75,rim:.7,rimColor:0xbfeef2}));give("swell",ghost("swell",SWELL,{opacity:.6,rim:.7,rimColor:0xbfeef2},bendSwell))};
NB.render.warmList&&NB.render.warmList.push(()=>new T.Mesh(NB.mergeParts([[new T.PlaneGeometry(.001,.001),"#ffffff"]]),NB.paint({transparent:true,double:true})));
/* he runs behind a rake twice his size: the furrow fills with river water, whoever stands in it comes along */
function plough(h,aim,ab){
  const a=aim.ang,s=sin(a),c=cos(a),k=area(h),S=19,w=2.6*k,sure=isTrue(h,ab),r=solid("rake",RAKE),x0=h.x,z0=h.z,met=[],L=aim.target?NB.clamp(aim.dist+1.2,3.4,7.5*k):7.5*k;let tk=0,out=0;sfx("rake",{pitch:.75});sfx("water",{pitch:.9});sfx("dash",{pitch:.7});waHide(h,L/S+.25);fx("trail",h,{school:"rime",dur:L/S+.1});
  prop({dur:3,drop(){give("rake",r);h.vars.hide=0},update(dt){const g=h.vars.go;if(!g||g.plough!==ab)out+=dt/.24;if(out>=1||!h.alive)return false;r.scale.setScalar(1.95*(1-out*.9));r.position.set(h.x+s*1.5,.35+out*1.8,h.z+c*1.5);r.rotation.set(-.8+sin(NB.time*40)*.04,a,0)}});
  travel(h,x0+s*L,z0+c*L,L/S,{plough:ab,step(){const g=h.vars.go,x=h.x+s*1.4,z=h.z+c*1.4,d=Math.hypot(h.x-x0,h.z-z0);
    if(NB.time-tk>.045){tk=NB.time;fx("ground",x,z,w*.55,{school:"rime",dur:4});fx("burst",x,.3,z,{school:"rime",n:7,speed:5,size:.18,up:5})}
    for(const e of C.line("hero",x0,z0,a,d+2.1,w)){const al=(e.x-x0)*s+(e.z-z0)*c;if(!met.includes(e)){met.push(e);hit(h,[e],WA.row,ab,{kind:"second",heavy:true,sure,sfx:"rake"});C.status(e,"wa_soak",{src:h});C.status(e,"bleed",{stacks:2,src:h});light(e.x,1.2,e.z,"rime",20,.2,6);if((e.boss||e.fixed)&&g){g.x1=h.x;g.z1=h.z;g.t=g.dur}}
      if(!e.boss&&!e.fixed&&e.alive&&al>d-.8){const v=S*.72*(e.elite?.5:1)/Math.max(1,Math.sqrt(e.mass));e.kx=s*v;e.kz=c*v;thrown(h,e,ab)}}},
   /* at the end of the furrow the water breaks over everybody at once */
   done(){const x=h.x+s*1.6,z=h.z+c*1.6,R=3.5*k,l=join(met,C.circle("hero",x,z,R));h.lock=.14;fx("explode",x,z,R,{school:"rime",dur:.4});fx("ring",x,z,R,{school:"rime",dur:.35});light(x,1.6,z,"rime",30,.3,9);sfx("water",{pitch:1.1});if(l.length)hit(h,l,WA.wave,ab,{heavy:true,sure,stop:.045,shake:.3,sfx:"hitHeavy"})}});
}
/* ---- a full Appetite: he grows, he burns, and nobody tells him to wait ---- */
function waRage(h){
  const v=h.vars,again=v.rage>0;v.rage=WA.rage;h.res=h.resMax;C.status(h,"wa_rage",{src:h,dur:WA.rage});
  sfx("bossRoar",{pitch:1.3,vol:.75});sfx("ignite",{pitch:.8});fx("explode",h.x,h.z,2.4,{school:"ember",dur:.45});fx("ring",h.x,h.z,4.2,{school:"ember",dur:.4,fill:true});fx("burst",h.x,1.2,h.z,{school:"ember",n:26,speed:7,size:.2,up:5});light(h.x,1.8,h.z,"ember",60,.4,11);NB.hitstop(.06);shake(.42);
  for(const e of C.circle("hero",h.x,h.z,3.2))if(!e.boss&&!e.fixed){const a=NB.ang(h,e);e.kx+=sin(a)*9;e.kz+=cos(a)*9}
  if(again||!h.model)return;
  const r=h.model.root;let u=null,last=1,tk=0;r.traverse(m=>{if(!u&&m.material&&m.material.userData.u)u=m.material.userData.u});
  prop({dur:999,drop(){r.scale.setScalar(1);if(u)u.tint.value.setRGB(1,1,1)},update(dt,o){
    if(!h.alive||!h.model||h.model.root!==r)return false;const on=h.vars.rage>0;if(!on&&o.k<=0)return false;
    o.k=NB.clamp((o.k||0)+(on?dt*6:-dt*3.5),0,1);const beat=.5+.5*sin(o.t*13),z=1+.2*o.k+(o.t<.5?.25*sin(o.t/.5*PI):0)+.015*beat*o.k,x=r.scale.x;
    if(Math.abs(x-last)<.001||Math.abs(x-1)<.001)r.scale.setScalar(last=z);          /* a jumping or swelling blow has the first word */
    if(u){u.rimCol.value.set("#ff6a2a");u.rim.value=Math.max(u.rim.value,(1.15+.5*beat)*o.k);u.tint.value.setRGB(1+.3*o.k,1-.16*o.k,1-.3*o.k)}
    if(on&&(tk-=dt)<=0){tk=.085;const a=NB.rand(TAU);fx("burst",h.x+sin(a)*.45,h.y+NB.rand(.3,1.9),h.z+cos(a)*.45,{school:"ember",n:3,speed:1.3,size:.17,up:4.5});if(NB.chance(.12))light(h.x,1.5,h.z,"ember",14,.3,5)}
  }});
}
/* ---- No Leftovers: whoever is nearly finished is dinner ---- */
const waWeak=e=>e.alive&&!e.gone&&!(e.inv>0)&&e.hp<e.maxHp*(WA.weak+(NB.rank("pi5")?.1:0));
const waPrey=(h,t,only)=>{let b=null,m=99;for(const e of C.foesOf("hero")){const d=NB.dist(h,e)-e.r,w=waWeak(e);if(d>7.5||only&&!w)continue;const v=d+(w?0:20)-(e===t?3:0);if(v<m){m=v;b=e}}return b};
const WASTICK=()=>[[cyl(.19,.09,4.4,8),RED,{p:[0,2.2,0],glow:.12}],[cyl(.21,.19,.7,8),GOLD,{p:[0,4.2,0],glow:.45}],[cyl(.23,.23,.12,8),GOLD,{p:[0,3.55,0],glow:.4}],[cyl(.115,.085,.6,8),GOLD,{p:[0,.3,0],glow:.35}]];
function waSticks(e,sec){const l=[solid("wa stick",WASTICK),solid("wa stick",WASTICK)];let x=e.x,z=e.z;
  prop({dur:sec+.36,drop(){for(const m of l)give("wa stick",m)},update(dt,o){if(!e.gone){x=e.x;z=e.z}const k=Math.min(1,o.t/sec),r=Math.max(0,o.t-sec),open=o.t<sec?1.5*(1-k*k*k)+.32:.3+.1*Math.exp(-r*9)*sin(r*60),up=r>.12?Math.pow((r-.12)/.24,2)*7:0,q=(e.r||.5)*.5;
    l.forEach((m,i)=>{const d=i?1:-1;m.scale.setScalar(Math.min(1,o.t*12));m.position.set(x+d*(open+q)+up*.5,.6+(1-k)*1.4+up,z+.35);m.rotation.set(-.35,0,-.42-d*(.05+.2*open))})}})}
/* o:{mul for a bite that does not finish,prey,done(e)} */
function leftovers(h,aim,ab,o={}){
  const sure=isTrue(h,ab),e=o.prey||waPrey(h,aim.target);
  if(!e){const m={x:h.x+aim.dx*2.6,z:h.z+aim.dz*2.6,r:.4};waSticks(m,.16);travel(h,h.x+aim.dx*1.6,h.z+aim.dz*1.6,.18,{hop:.7,done(){sfx("snap")}});return}
  const a=NB.ang(h,e),d=NB.dist(h,e),go=Math.max(0,d-e.r-1.25),sec=.15+go*.014,weak=waWeak(e);h.face=a;if(!e.boss)C.status(e,"stun",{dur:sec+.35,src:h});waSticks(e,sec);sfx("leap",{pitch:.8});fx("trail",h,{school:"ember",dur:sec});if(weak)light(e.x,2,e.z,"ember",24,sec,6);
  travel(h,h.x+sin(a)*go,h.z+cos(a)*go,sec,{hop:weak?1.7:.9,done(){
    if(!e.alive||e.gone)return;const w=waWeak(e),x=e.x,z=e.z;h.lock=.18;sfx("snap",{pitch:w?.7:1});if(w){NB.emit("execute",{tgt:e});sfx("slam",{pitch:.8,vol:.7})}fx("ring",x,z,w?2.6:1.5,{school:"ember",dur:.3});
    for(const o of w?[-.7,.7]:[0])fx("slash",h.x,h.z,h.face+o,{school:w?"ember":"steel",len:3.6,arc:1.1,y:1.2,dir:o<0?-1:1,heavy:w});
    if(w){fx("explode",x,z,2.4,{school:"ember",dur:.45});thump(x,z,"ember",1.5,46)}
    hit(h,[e],w?WA.last:WA.left*(o.mul||1),ab,{sure,heavy:true,knock:w?12:5,stop:w?.11:.05,shake:w?.6:.26,sfx:["hitHeavy"]});if(e.alive)C.status(e,"bleed",{stacks:2,src:h});
    /* an empty bowl is a happy bowl */
    else{ab.cdT=0;C.heal(h,h,WA.back,{ability:ab});C.gain(20);sfx("munch",{pitch:.8});fx("beam",x,1,z,h.x,1.3,h.z,{school:"ember",w:.2,dur:.35});for(const f of C.circle("hero",x,z,3.4))if(!f.boss)C.status(f,"stun",{dur:.6,src:h})}
    if(o.done)o.done(e)}});
}
/* a small bun steams over everybody who is nearly finished: the colour of dinner */
function waBuns(h){
  const l=[];return prop({dur:1e9,drop(){for(const q of l)give("wa bun",q.m)},update(dt,o){
    for(let i=l.length-1;i>=0;i--){const q=l[i];if(!waWeak(q.e)){give("wa bun",q.m);l.splice(i,1)}}
    if(l.length<10)for(const e of NB.ents)if(e.team==="foe"&&e.foe&&waWeak(e)&&!l.some(q=>q.e===e)){l.push({e,m:solid("wa bun",WABUN),t:0});if(l.length>=10)break}
    for(const q of l){q.t+=dt;const e=q.e,b=Math.min(1,q.t*7),z=(e.boss?2.4:1.6)*(b+.35*sin(b*PI))*(1+.07*sin(o.t*9));q.m.scale.setScalar(z+.01);q.m.position.set(e.x,(e.y||0)+(e.h||1.8)*(e.elite?1.25:1)+1.45+.1*sin(o.t*4.5+e.x),e.z);q.m.rotation.set(.35,o.t*1.6,0);if(q.t>.1&&(q.k=(q.k||0)-dt)<0){q.k=.32;fx("burst",e.x,q.m.position.y+.35,e.z,{school:"radiant",n:1,speed:.3,size:.13,up:1.6})}}
  }});
}
/* three waves, eighty thousand oars */
function flood(h,a,ab){
  const s=sin(a),c=cos(a),x0=h.x-s*3.5,z0=h.z-c*3.5,k=area(h),W=11*k,L=18,S=13.5;
  [WA.small,WA.small,WA.ult].forEach((dmg,i)=>{const w=ghost("swell",SWELL,{opacity:.6,rim:.7,rimColor:0xbfeef2},bendSwell),met=[],t0=i*.46;let tk=0,said=false;w.visible=false;
    prop({dur:t0+L/S,drop(){give("swell",w)},update(dt,o){if(o.t<t0)return;if(!said){said=true;sfx("water",{pitch:1-i*.14,vol:1.2});if(i===2)sfx("wave",{pitch:.8})}
      const d=(o.t-t0)*S,q=Math.min(1,d/3,(L-d)/3.5+.03),x=x0+s*d,z=z0+c*d,b=i===2?1.3:1;w.visible=true;w.position.set(x,-.1,z);w.rotation.set(0,a,0);w.scale.set(k*(.75+.25*q),Math.max(.03,q)*b*.72,b*.9);
      if((tk-=dt)<=0){tk=.07;const o1=NB.rand(-W/2,W/2);fx("ground",x+c*o1*.6,z-s*o1*.6,1.7,{school:"rime",dur:4});fx("burst",x+c*o1,1.3*q*b,z-s*o1,{school:"rime",n:8,speed:5,size:.2,up:4})}
      for(const e of C.foesOf("hero")){const dx=e.x-x0,dz=e.z-z0,al=dx*s+dz*c;if(Math.abs(dx*c-dz*s)>W/2+e.r)continue;
        if(!met.includes(e)&&al<d+1.3+e.r&&al>d-1.8){met.push(e);hit(h,[e],dmg,ab,{heavy:true,stop:i===2?.07:.03,shake:.4+i*.15,sfx:"hitHeavy",each:f=>{C.status(f,"wa_soak",{src:h});if(i===2)C.status(f,"stun",{dur:1.3,src:h})}})}
        if(e.alive&&!e.boss&&!e.fixed&&al<d+1.4&&al>d-1.5){const v=S*.7*(e.elite?.5:1)/Math.max(1,Math.sqrt(e.mass));e.kx=s*v;e.kz=c*v;thrown(h,e,ab)}}}})});
}
const SHOVE={id:"wa_shove",school:"steel"};
NB.classes.warrior={
  id:"warrior",melee:true,name:"Warrior",trade:"Pigsy",heroName:"Zhu Bajie",title:"Marshal of the Heavenly River, Dismissed",role:"Close range. Fights until he rages, then finishes the weak",difficulty:1,color:"#c06a8c",
  blurb:"He commanded eighty thousand sailors on the river of stars, until one drunken evening. Now he carries the luggage. He would like it noted that the luggage is heavy.",
  hp:250,speed:6,
  resource:{name:"Appetite",color:"#f0a04b",max:100,start:0,regen:0,desc:`Fills when you hit and when you are hit. Full, it starts a rage of ${WA.rage} seconds.`},
  passive:{name:"Hungry Rage",icon:{glyph:"pig",school:"ember"},desc:"A full Appetite starts a rage: more damage, faster blows, a thicker skin.\nThe finishing bite costs nothing while you rage."},
  dash:{dist:4.3,time:.2,cd:1.25,desc:`Foes you dash into take ${num(WA.shove)} damage and fly back.\nWhoever flies into a wall or another foe is stunned.`,onDash(h){land(h);h.vars.shoved=[];fx("trail",h,{school:"steel",dur:.25})}},
  init(h){waWarm();begin(h,()=>({slides:[],shoved:[],calm:0,hide:0,hid:true,rage:0,buns:null}));NB.runOn("roomStart",()=>C.cleanse(h,"wa_rage"));
    NB.runOn("damage",e=>{const v=h.vars;if(e.tgt===h){v.calm=0;C.gain(e.dealt*.3)}else if(e.src===h){v.calm=0;if(e.tgt.boss&&C.has(e.tgt,"wa_lunch")&&e.kind!=="dot"&&(v.lunchT||0)<NB.time){v.lunchT=NB.time+.4;C.heal(h,h,3,{quiet:true})}}});
    NB.runOn("death",e=>{if(h.alive&&e.ent.owesLunch){C.heal(h,h,WA.feed);C.gain(10);sfx("munch");fx("beam",e.ent.x,1,e.ent.z,h.x,1.2,h.z,{school:"ember",w:.12,dur:.3})}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);v.hide-=dt;const no=v.hide>0;if(no!==v.hid){v.hid=no;away(h,no)}slides(h,dt);v.calm+=dt;if(!v.buns||!live.includes(v.buns))v.buns=waBuns(h);
    if(v.rage>0){v.rage-=dt;h.res=Math.max(0,h.resMax*v.rage/WA.rage);const s=C.has(h,"wa_rage");if(s)s.t=Math.max(.01,v.rage);if(v.rage<=0){v.rage=0;h.res=0;C.cleanse(h,"wa_rage");sfx("growl",{pitch:1.3,vol:.5})}}
    else if(h.res>=h.resMax)waRage(h);else if(v.calm>4)h.res=Math.max(0,h.res-9*dt);
    if(h.dashT>0){const l=C.circle("hero",h.x,h.z,1.05).filter(e=>!v.shoved.includes(e));if(l.length){v.shoved.push(...l);const ball=NB.rank("be7");hit(h,l,ball?260:WA.shove,SHOVE,{knock:18,stop:.02,sfx:["belly"],each:e=>{thrown(h,e,SHOVE);if(ball)C.control(e,"stun",.6,{src:h})}});C.gain(2*l.length)}}},
  glow(h,s){return s===4&&!!waPrey(h,null,true)&&!C.ready(h,h.abs[4])},
  abilities:[
   {id:"wa_teeth",name:"Nine Teeth",icon:{glyph:"rake",school:"steel"},school:"steel",range:4.3,cd:0,wind:.13,move:.45,
    desc:`Quick rake hits for about ${num(WA.L)} damage. The fourth hits for ${num(WA.LLLL)}.\nHits fill Appetite.`},
   {id:"wa_heavy",name:"Come Here, You",icon:{glyph:"chain",school:"steel"},school:"steel",range:8.4,cd:0,wind:.22,move:.3,
    desc:`Throw the rake for ${num(WA.H)} and drag up to 4 foes back.\nAfter light hits or a skill it becomes another move.`},
   {id:"wa_plough",name:"Plough the Back Field",icon:{glyph:"wave",school:"rime"},school:"rime",range:7.5,cd:7.5,gain:15,lock:.6,wind:.15,move:.15,
    desc:`Charge into foes for ${num(WA.row)}, then a wave hits them for ${num(WA.wave)}.\nThey bleed, are slowed and take 15% more damage.`,
    anim:h=>{sfx("swingHeavy",{pitch:.85});gather(h,"rime",.15);return"belly"},
    use(h,aim,ab){shake(.2);plough(h,aim,ab)}},
   {id:"wa_lunch",name:"Hand Over the Lunch",icon:{glyph:"pot",school:"ember"},school:"ember",range:6,cd:12,gain:20,lock:.36,wind:.14,move:.6,anim:"belly",
    desc:`Shout at nearby foes for ${num(WA.lunch)} and make them attack you.\nThey deal less damage, and killing them heals you for ${num(WA.feed)}.`,
    use(h,aim,ab){const r=6*area(h),l=C.circle("hero",h.x,h.z,r);sfx("belly",{pitch:.75});sfx("growl",{pitch:.8,vol:.7});fx("ring",h.x,h.z,r,{school:"ember",dur:.45,fill:true});fx("aura",h,{school:"ember",dur:.8,r:1.2});shake(.2);
      hit(h,l,WA.lunch,ab,{stop:.03,shake:.2,sfx:"hitSteel",each:e=>{if(!e.alive)return;C.status(e,"wa_lunch",{src:h});if(!e.boss)C.taunt(e,h,3)}})}},
   {id:"wa_belly",name:"No Leftovers",icon:{glyph:"bowl",school:"ember"},school:"ember",range:7.5,cd:6,cost:h=>C.has(h,"wa_rage")?0:30,lock:.5,wind:.1,move:0,
    desc:`Leap on a foe for ${num(WA.left)}. Below ${WA.weak*100}% health it takes ${num(WA.last)} instead.\nA kill heals you for ${num(WA.back)} and makes this ready again.`,
    anim(h){sfx("belly",{pitch:.8,vol:.6});gather(h,"ember",.12);return"leap"},
    use(h,aim,ab){leftovers(h,aim,ab)}},
   {id:"wa_flood",name:"Eighty Thousand Sailors",icon:{glyph:"wave",school:"rime"},school:"rime",range:12,ult:true,cd:1,lock:.85,wind:.25,move:0,
    desc:`Three waves sweep foes away. The last one hits for ${num(WA.ult)} and stuns.\nThen he starts to rage.`,
    anim:h=>{sfx("ult");h.inv=Math.max(h.inv,.9);fx("column",h.x,h.z,{school:"rime",dur:1,r:1.2});return pose("victory",.95)(h)},
    use(h,aim,ab){light(h.x,3,h.z,"rime",90,.6,18);fx("ring",h.x,h.z,4,{school:"rime",dur:.5});shake(.5);flood(h,aim.ang,ab);C.after(1.5,()=>{if(h.alive)waRage(h)})}}
  ]};
/* remember the debt: statuses are gone by the time a death is announced */
/* for his builds (solo/build-warrior.js) */
NB.classes.warrior.kit={waRage,leftovers,waWeak,waPrey,waSticks};
NB.statuses.wa_lunch.onApply=e=>{e.owesLunch=true};NB.statuses.wa_lunch.onExpire=e=>{e.owesLunch=false};
/* ---------------- Zhu Bajie's strings: rake, belly, river, dinner ----------------
   H hooks, LH throws one into the others, LLH swings the rake on its chain, LLLH sits down */
NB.forms.warrior={moves:{
 L:{name:"Rake",w:1,desc:`Rakes everyone in front for ${num(WA.L)}.`,wind:.13,chain:.28,lock:.45,move:.4,lunge:2.6,range:2.8,arc:3,anim:"attack1",start(){sfx("swing",{pitch:.92})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,2.3,2.8*k);fx("slash",h.x,h.z,q.ang,{school:"steel",len:2.8*k,arc:2.3,y:1,dir:1});waFeed(hit(h,l,WA.L,ab,{knock:2.5,stop:0,shake:.06,sfx:"rake"}),6)}},
 LL:{name:"And Back",w:1,desc:`Rakes back for ${num(WA.LL)} and pulls foes closer.`,wind:.13,chain:.28,lock:.45,move:.4,lunge:2.6,range:3,arc:3,anim:"attack2",start(){sfx("swing",{pitch:.86})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,2.5,3.2*k);fx("slash",h.x,h.z,q.ang,{school:"steel",len:3.2*k,arc:2.5,y:.8,dir:-1});waFeed(hit(h,l,WA.LL,ab,{stop:0,shake:.06,sfx:"rake",each:e=>haul(e,h.x+q.dx*1.5,h.z+q.dz*1.5,.3,.7)}),6)}},
 LLL:{name:"Belly Bump",w:1,desc:`An elbow for ${num(WA.LLLa)}, then the belly for ${num(WA.LLLb)}.`,wind:.1,chain:.32,lock:.5,move:.3,lunge:2.6,range:2.4,gap:.9,arc:2.6,anim:"belly",start(){sfx("belly",{pitch:1.25,vol:.7})},
  use(h,q,ab){const k=waReach(h),L=2.5*k,l=C.cone("hero",h.x,h.z,q.ang,2,L);fx("burst",h.x+q.dx*1.2,1.1,h.z+q.dz*1.2,{school:"steel",n:7,speed:5,size:.14});waFeed(hit(h,l,WA.LLLa,ab,{stop:0,shake:.05,sfx:"hitSteel"}),6);
   C.after(.11,()=>{if(!h.alive)return;sfx("belly");h.kx+=q.dx*5;h.kz+=q.dz*5;fx("ring",h.x+q.dx*1.2,h.z+q.dz*1.2,1.5,{school:"ember",dur:.25});hit(h,C.cone("hero",h.x,h.z,h.face,2.2,L),WA.LLLb,ab,{kind:"second",knock:6,stop:0,shake:.1,sfx:"hitSteel"})})}},
 LLLL:{name:"Nine Holes",w:2,desc:`Nine teeth in the ground for ${num(WA.LLLL)}. Foes fly back and bleed.`,wind:.29,chain:.44,lock:.62,move:.15,lunge:3,range:3.2,arc:2.8,anim:"attack3",start(h){sfx("swingHeavy",{pitch:.95});gather(h,"steel",.29)},
  use(h,q,ab){const k=waReach(h),x=h.x+q.dx*2.2*k,z=h.z+q.dz*2.2*k,l=C.cone("hero",h.x,h.z,q.ang,1.7,3.5*k);fx("slash",h.x,h.z,q.ang,{school:"steel",len:3.4*k,arc:1.5,y:1.3,dir:1,heavy:true});sfx("slam",{vol:.7,pitch:1.1});thump(x,z,"steel",1.3,22);for(let i=-4;i<=4;i+=2)fx("ground",x+q.dz*i*.3,z-q.dx*i*.3,.45,{school:"steel",dur:3});
   waFeed(hit(h,l,WA.LLLL,ab,{knock:17,heavy:true,stop:.05,shake:.26,sfx:["rake","hitHeavy"],each:e=>{C.status(e,"bleed",{stacks:2,src:h});thrown(h,e,ab)}}),9)}},

 H:{name:"Come Here, You",w:3,desc:`The rake flies out on a chain, hooks up to 4 foes for ${num(WA.H)} and drags them back.`,wind:.22,chain:.6,lock:.76,move:.05,lunge:3.2,range:8.4,gap:6.6,safe:false,arc:.9,anim:"throw",start(h){sfx("swingHeavy",{pitch:1.1});gather(h,"steel",.22)},use(h,q,ab){sfx("chain");rakeIn(h,q,ab)}},
 HH:{name:"Dig Them Up",w:3,desc:`Heaves up the ground in three rows for ${num(WA.HH)}. Foes fly with it.`,wind:.28,chain:.6,lock:.8,move:.05,lunge:6,range:4,gap:1.5,arc:2.6,anim:"rise",
  start(h,aim,ab,c){const w=h.formHit,id=waNext(h);waHide(h,w+.34);sfx("rake",{pitch:.7});waRake(w+.34,(r,t)=>{if(h.formId!==id&&t<w)return false;const k=Math.min(1,t/w),u=Math.max(0,t-w)/.34;waHold(r,h.x,1.15,h.z,h.face,t<w?lerp(1.2,-.42,k*k):lerp(-.42,2.1,1-Math.pow(1-u,3)),(h.vars.grown||1)*1.35*(u>.8?(1-u)*5:1)+.01)})},
  use(h,q,ab){const k=waReach(h),s=q.dx,c=q.dz,got=[];sfx("slam",{pitch:.95});shake(.2);[0,1,2].forEach(i=>C.after(i*.07,()=>{if(!h.alive)return;const d=1.7+i*1.75*k,W=1.5+i*.45;for(let j=-1;j<=1;j++){const x=h.x+s*d+c*j*W*.7,z=h.z+c*d-s*j*W*.7;fx("ground",x,z,1.1,{school:"steel",dur:4});fx("burst",x,.2,z,{school:"steel",n:10,speed:4,size:.3,up:9})}fx("explode",h.x+s*d,h.z+c*d,W,{school:"steel",dur:.35});
    const l=C.circle("hero",h.x+s*d,h.z+c*d,W*1.05*k).filter(e=>!got.includes(e));got.push(...l);const n=hit(h,l,WA.HH,ab,{heavy:true,stop:i?.015:.05,shake:.24,sfx:["rake","hitHeavy"],each:e=>C.lift(e,2.3,.74)});if(!i)waFeed(n,8)}))}},
 HHH:{name:"Big Rake, Big Hole",w:4,desc:`A rake as tall as a house comes down for ${num(WA.HHH)} and throws foes back.`,wind:.46,chain:.98,lock:1.14,move:0,lunge:5,range:5,gap:2.6,arc:3,anim:"heavy1",
  start(h,aim,ab,c){const w=h.formHit,id=waNext(h);sfx("swingHeavy",{pitch:.7});sfx("growl",{pitch:.7,vol:.6});gather(h,"steel",w);waHide(h,w+.42);waRake(w+.42,(r,t)=>{if(h.formId!==id&&t<w)return false;const k=Math.min(1,t/w),S=(h.vars.grown||1)*(1.2+1.7*Math.min(1,k*1.5))*(t<w+.24?1:Math.max(.02,1-(t-w-.24)/.18));waHold(r,h.x,1.1-.7*k*k,h.z,h.face,k<.45?lerp(1.9,2.5,k/.45):2.5*(1-Math.pow((k-.45)/.55,2.4)),S)})},
  use(h,q,ab){const k=waReach(h),s=q.dx,c=q.dz,x=h.x+s*4.6,z=h.z+c*4.6;sfx("slam",{pitch:.7,vol:1.1});sfx("rake",{pitch:.6});fx("explode",x,z,3.1*k,{school:"steel",dur:.5});thump(x,z,"steel",2.7*k,45);for(let i=-3;i<=3;i++)C.after(Math.abs(i)*.012,()=>{fx("ground",x+c*i*.75,z-s*i*.75,.8,{school:"steel",dur:6});fx("burst",x+c*i*.75,.2,z-s*i*.75,{school:"steel",n:7,speed:5,size:.24,up:7})});shake(.42);
   waFeed(hit(h,join(C.line("hero",h.x,h.z,q.ang,5.6*k,2.6),C.circle("hero",x,z,3.1*k)),WA.HHH,ab,{heavy:true,knock:20,stop:.08,shake:.45,sfx:"hitHeavy",each:e=>{C.status(e,"stun",{dur:.9,src:h});thrown(h,e,ab)}}),10)}},

 LH:{name:"Shovel Toss",w:3,desc:`Scoops up a foe for ${num(WA.LH)} and throws it at the next: ${num(WA.LHb)} to all it lands on.`,wind:.2,chain:.5,lock:.7,move:.1,lunge:7,range:3,arc:3,anim:"rise",start(){sfx("swingHeavy",{pitch:1.05})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,1.9,3.3*k);fx("slash",h.x,h.z,q.ang,{school:"steel",len:3.2*k,arc:1.6,y:.5,dir:1,heavy:true});fx("burst",h.x+q.dx*1.6,.3,h.z+q.dz*1.6,{school:"steel",n:14,speed:5,size:.22,up:7});const e=q.target&&l.includes(q.target)?q.target:l[0];
   waFeed(hit(h,l,WA.LH,ab,{heavy:true,interrupt:true,stop:.05,shake:.26,sfx:["rake","hitHeavy"]}),8);if(!e||!e.alive||e.boss||e.fixed)return;
   let t=null,m=99;for(const f of C.foesOf("hero"))if(f!==e){const d=NB.dist(f,e);if(d<8&&d>.4){const v=(d<1.6?6:0)+Math.abs(d-4);if(v<m){m=v;t=f}}}
   waToss(h,e,t?t.x:h.x+q.dx*6.5,t?t.z:h.z+q.dz*6.5,.44,ab,p=>{fx("explode",p.x,p.z,2.2,{school:"steel",dur:.35});thump(p.x,p.z,"steel",1.4,24);sfx("slam",{pitch:1.05});shake(.24);const o=C.circle("hero",p.x,p.z,2.3).filter(f=>f!==e);if(o.length){hit(h,o,WA.LHb,ab,{kind:"second",heavy:true,knock:9,from:p,stop:.04,shake:.28,sfx:"hitHeavy"});crash(h,e,ab);o.slice(0,3).forEach(f=>crash(h,f,ab))}})}},
 LLH:{name:"Rake on a Chain",w:3,desc:`Whirls the rake twice: 3 hits of ${num(WA.LLHt)}, then ${num(WA.LLH)} and everyone flies.`,wind:.18,chain:.76,lock:.94,move:.35,lunge:4,range:3,arc:6.3,anim:"whirl",start(h){sfx("chain",{pitch:.9});waHide(h,h.formHit+.56)},
  use(h,q,ab){const R=4.1*waReach(h),a=q.ang,ch=strand("chain"),r=solid("rake",RAKE);h.inv=Math.max(h.inv,.35);let tk=0;
   prop({dur:.54,drop(){ch.drop();give("rake",r)},update(dt,o){if(!h.alive||h.dashT>0)return false;const k=Math.min(1,o.t/.38),b=a-1+(2*TAU+1)*k*(.75+.25*k),d=(o.t<.38?R*.62*Math.min(1,o.t*9)+.4:Math.max(.5,R*.62*(1-(o.t-.38)/.16)));r.position.set(h.x+sin(b)*d,1,h.z+cos(b)*d);r.rotation.set(-PI/2,b,0);r.scale.setScalar(1.35);if(o.t<.38)h.face=b;ch.set(h.x,1.2,h.z,h.x+sin(b)*Math.max(.3,d-1.2),1,h.z+cos(b)*Math.max(.3,d-1.2),0);
     if((tk-=dt)<=0&&o.t<.36){tk=.075;fx("slash",h.x,h.z,b-.7,{school:"steel",len:R,arc:1.7,y:.95,dir:1});sfx("swing",{pitch:.75+k*.4,vol:.7})}}});
   [0,.12,.24].forEach((t,i)=>C.after(t,()=>{if(h.alive&&!(h.dashT>0))waFeed(hit(h,C.circle("hero",h.x,h.z,R),WA.LLHt,ab,{kind:"second",stop:0,shake:.09,sfx:"rake"}),i?1:6)}));
   C.after(.38,()=>{if(!h.alive)return;h.face=a;fx("ring",h.x,h.z,R*1.25,{school:"steel",dur:.35});fx("explode",h.x,h.z,R*.75,{school:"steel",dur:.4});for(const o of[0,PI])fx("slash",h.x,h.z,a+o,{school:"steel",len:R,arc:3.1,y:1,dir:1,heavy:true});hit(h,C.circle("hero",h.x,h.z,R*1.05),WA.LLH,ab,{knock:28,from:h,heavy:true,stop:.06,shake:.34,sfx:["rake","hitHeavy"],each:e=>thrown(h,e,ab)})})}},
 LLLH:{name:"Take a Seat",w:4,desc:`Jumps high, blows himself up like a ball and sits down for ${num(WA.LLLH)}. Foes stay flat.`,wind:.46,chain:.86,lock:1.04,move:0,lunge:7,range:3,gap:.5,bat:false,anim:"heavy3",
  start(h){const w=h.formHit;h.inv=Math.max(h.inv,w+.1);sfx("belly",{pitch:.7});waHop(h,3.8,w,waNext(h),.75);waHide(h,w+.2);fx("ring",h.x,h.z,1.6,{school:"gale",dur:.3})},
  use(h,q,ab){const R=3.5*waReach(h),x=h.x,z=h.z;sfx("bossSlam",{pitch:1.15,vol:.8});sfx("belly",{pitch:.55});fx("explode",x,z,R,{school:"steel",dur:.5});fx("ring",x,z,R*1.5,{school:"gale",dur:.45});thump(x,z,"steel",R*.75,50);shake(.5);
   waFeed(hit(h,C.circle("hero",x,z,R),WA.LLLH,ab,{heavy:true,knock:10,from:h,stop:.09,shake:.5,sfx:"hitHeavy",each:e=>{waFlat(e,1.1);C.status(e,"stun",{dur:1.2,src:h})}}),10)}},

 HL:{name:"Trip Them Up",w:2,desc:`The handle sweeps their legs: ${num(WA.HL)} damage and a longer stun.`,wind:.13,chain:.33,lock:.5,move:.2,lunge:3.5,range:3,arc:4.5,anim:"attack2",start(){sfx("swing",{pitch:1.05})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,4.6,3.2*k);fx("slash",h.x,h.z,q.ang,{school:"gale",len:3.2*k,arc:4.2,y:.3,dir:-1});waFeed(hit(h,l,WA.HL,ab,{stop:.025,shake:.14,sfx:"hitSteel",each:e=>{C.lift(e,.7,.36);C.status(e,"stun",{dur:1.3,src:h})}}),8)}},
 HHL:{name:"Quick Bite",w:2,desc:`Hits for ${num(WA.HHL)} while eating a bun: 30 Appetite and ${num(10)} health.`,wind:.16,chain:.4,lock:.56,move:.3,lunge:4,range:2.8,gap:.9,arc:3,school:"ember",anim:"belly",
  start(h){const m=solid("wa bun",WABUN),w=h.formHit+.12;prop({dur:w,drop(){give("wa bun",m)},update(dt,o){const k=o.t/w;m.scale.setScalar(k<.8?1.5:1.5*(1-k)*5+.01);m.position.set(h.x+sin(h.face)*(.7-.5*k),1.5+3.4*k*(1-k)*1.6,h.z+cos(h.face)*(.7-.5*k));m.rotation.set(o.t*9,0,o.t*4)}})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,2.4,2.9*k);sfx("belly");sfx("munch");fx("ring",h.x+q.dx,h.z+q.dz,1.9*k,{school:"ember",dur:.3});fx("burst",h.x+q.dx*1.2,1,h.z+q.dz*1.2,{school:"ember",n:10,speed:5,size:.18});if(hit(h,l,WA.HHL,ab,{knock:9,heavy:true,stop:.035,shake:.2,sfx:"hitSteel",each:e=>thrown(h,e,ab)})){C.gain(30);C.heal(h,h,10,{ability:ab})}}}
},
fuse:{
 /* after Plough the Back Field */
 "2L":{name:"Big Splash",w:4,desc:`Shoves the river out of the furrow: a wave for ${num(WA.F2L)} that carries foes away.`,wind:.17,chain:.5,lock:.68,move:.1,range:7.5,arc:2.6,school:"rime",anim:"palm",start(){sfx("water",{pitch:1.2})},
  use(h,q,ab,c){const k=area(h),s=q.dx,z1=q.dz,x0=h.x-s*.6,z0=h.z-z1*.6,L=8*k,S=22,W=5*k,w=ghost("swell",SWELL,{opacity:.6,rim:.7,rimColor:0xbfeef2},bendSwell),met=[];let tk=0;sfx("wave",{pitch:1.25,vol:.8});
   prop({dur:L/S+.1,drop(){give("swell",w)},update(dt,o){const d=Math.min(L,o.t*S),e=Math.min(1,o.t*9)*(o.t>L/S?Math.max(.05,1-(o.t-L/S)/.1):1),x=x0+s*d,z=z0+z1*d;w.position.set(x,-.1,z);w.rotation.set(0,q.ang,0);w.scale.set(.46*k,.72*e,.62);if((tk-=dt)<=0){tk=.045;const r=NB.rand(-W/2,W/2);fx("ground",x+z1*r*.7,z-s*r*.7,1.1,{school:"rime",dur:3});fx("burst",x+z1*r,1,z-s*r,{school:"rime",n:7,speed:4,size:.2,up:4})}
     const l=C.foesOf("hero").filter(f=>{const dx=f.x-x0,dz=f.z-z0,al=dx*s+dz*z1;return Math.abs(dx*z1-dz*s)<W/2+f.r&&al<d+1+f.r&&al>d-1.6});const m=l.filter(f=>!met.includes(f));if(m.length){const first=!met.length;met.push(...m);hit(h,m,WA.F2L*c.power,ab,{heavy:true,stop:first?.055:.015,shake:.3,sfx:["water","hitHeavy"],each:f=>C.status(f,"wa_soak",{src:h})})}
     for(const f of l)if(f.alive&&!f.boss&&!f.fixed){const v=S*.6*(f.elite?.5:1);f.kx=s*v;f.kz=z1*v;thrown(h,f,ab)}}})}},
 "2H":{name:"Pull the Plug",w:4,desc:`The ground drains, foes are sucked in, then the river comes back up for ${num(WA.F2H)}.`,wind:.24,chain:.9,lock:1.05,move:0,range:8,arc:2.6,school:"rime",anim:"stomp",start(h){sfx("rake",{pitch:.8});gather(h,"rime",.24)},
  use(h,q,ab,c){const k=area(h),t=q.target,p=t?{x:t.x,z:t.z}:{x:h.x+q.dx*3.5,z:h.z+q.dz*3.5},R=5.2*k,g=ghost("wa drain",TIDE,{opacity:.75,rim:.7,rimColor:0xbfeef2}),sec=.44;let tk=0;sfx("water",{pitch:.6,vol:1.2});
   prop({dur:sec,drop(){give("wa drain",g)},update(dt,o){const j=o.t/sec,r=lerp(R,1.1,j*j);g.position.set(p.x,-.1,p.z);g.rotation.y=j*9;g.scale.set(r,.75+.7*j,r);if((tk-=dt)<=0){tk=.055;const b=j*16;fx("slash",p.x,p.z,b,{school:"rime",len:r+.4,arc:2.2,y:.3,dir:1})}
     for(const e of C.circle("hero",p.x,p.z,R))if(!e.boss&&!e.fixed){const d=NB.dist(e,p),b=NB.ang(p,e)+dt*7,n=Math.max(.6,d-dt*13*(e.elite?.6:1));e.x=p.x+sin(b)*n;e.z=p.z+cos(b)*n;e.kx=e.kz=0;if(!C.stunned(e))C.status(e,"stun",{dur:.7,src:h})}}});
   C.after(sec,()=>{if(!h.alive)return;const r=3.2*k;sfx("wave",{pitch:.9});sfx("bossSlam",{pitch:1.3,vol:.7});fx("explode",p.x,p.z,r,{school:"rime",dur:.6});fx("column",p.x,p.z,{school:"rime",dur:.8,r:1.5});for(let i=0;i<6;i++){const b=i/6*TAU;fx("beam",p.x+sin(b)*.8,.1,p.z+cos(b)*.8,p.x+sin(b)*2,5.6,p.z+cos(b)*2,{school:"rime",w:.4,dur:.4});fx("burst",p.x+sin(b),1.5,p.z+cos(b),{school:"rime",n:10,speed:5,size:.28,up:9})}fx("ring",p.x,p.z,r*1.6,{school:"rime",dur:.5});light(p.x,2.4,p.z,"rime",60,.45,12);shake(.45);
     hit(h,C.circle("hero",p.x,p.z,r),WA.F2H*c.power,ab,{heavy:true,stop:.09,shake:.48,sfx:"hitHeavy",each:e=>{C.lift(e,3.6,.95);C.status(e,"wa_soak",{src:h})}})})}},
 /* after Hand Over the Lunch */
 "3L":{name:"Soup Is Ready",w:4,desc:`Throws the hot pot: ${num(WA.F3L)} damage where it lands, and a stun.`,wind:.18,chain:.5,lock:.66,move:.2,range:9,arc:2.6,school:"ember",anim:"throw",start(){sfx("belly",{pitch:1.1,vol:.6})},
  use(h,q,ab,c){const t=q.target||C.nearest("hero",h.x+q.dx*5,h.z+q.dz*5,4),R=2.6*area(h),boom=(x,z)=>{fx("explode",x,z,R,{school:"ember",dur:.45});fx("ground",x,z,R*.7,{school:"ember",dur:4});fx("burst",x,1.2,z,{school:"radiant",n:16,speed:6,size:.24,up:4});light(x,1.5,z,"ember",40,.3,9);sfx("gong",{pitch:1.5,vol:.6});sfx("splash");hit(h,C.circle("hero",x,z,R),WA.F3L*c.power,ab,{heavy:true,knock:6,from:{x,z},stop:.06,shake:.32,sfx:"hitHeavy",each:e=>{C.status(e,"stun",{dur:.9,src:h});C.status(e,"burn",{stacks:2,src:h})}})};
   if(t)seek("wa pot",WAPOT,t,.16+NB.dist(t,h)*.018,{x:h.x,y:1.8,z:h.z,s:1.7,land(e){boom(e.x,e.z)}});else{const p={x:h.x+q.dx*5,z:h.z+q.dz*5,alive:true};seek("wa pot",WAPOT,p,.26,{x:h.x,y:1.8,z:h.z,s:1.7,land(){boom(p.x,p.z)}})}}},
 "3H":{name:"Dinner Gong",w:4,desc:`Beats the big pot like a gong: ${num(WA.F3H)} to everyone who hears it, and a long stun.`,wind:.36,chain:.84,lock:1,move:0,range:5,lunge:3,gap:2,arc:6.3,school:"ember",anim:"heavy2",
  start(h,aim,ab,c){const w=h.formHit,id=waNext(h),m=solid("wa pot",WAPOT);sfx("swingHeavy",{pitch:.8});prop({dur:w+.55,drop(){give("wa pot",m)},update(dt,o){if(h.formId!==id&&o.t<w)return false;const r=o.t-w,k=Math.min(1,o.t*7),j=r>0?Math.exp(-r*6)*sin(r*55):0,S=2.5*k*(r>.38?Math.max(.01,1-(r-.38)/.17):1);m.position.set(h.x+sin(h.face)*1.9,1.35+(1-k)*2,h.z+cos(h.face)*1.9);m.rotation.set(PI/2-.35+j*.25,h.face+PI,j*.15);m.scale.set(S*(1+j*.12)+.01,S*(1-j*.08)+.01,S*(1+j*.12)+.01);c.gx=m.position.x;c.gz=m.position.z}})},
  use(h,q,ab,c){const R=6*area(h),x=c.gx??h.x,z=c.gz??h.z;sfx("gong",{pitch:.75,vol:1.2});sfx("hitHeavy",{pitch:.8});fx("burst",x,1.4,z,{school:"radiant",n:26,speed:9,size:.2,up:3});for(let i=0;i<4;i++)C.after(i*.07,()=>fx("ring",x,z,R*(.55+.2*i),{school:i%2?"radiant":"ember",dur:.42,fill:i===0}));light(x,2,z,"ember",70,.4,13);shake(.45);
   hit(h,C.circle("hero",h.x,h.z,R),WA.F3H*c.power,ab,{heavy:true,interrupt:true,knock:11,from:h,stop:.09,shake:.48,sfx:null,each:e=>C.status(e,"stun",{dur:1.6,src:h})})}},
 /* after No Leftovers */
 "4L":{name:"Excuse Me",w:4,desc:`A burp you can see: ${num(WA.F4L)} to everyone in front, and they fly.`,wind:.2,chain:.48,lock:.66,move:.1,range:7,arc:2,school:"gale",anim:"burstout",start(){sfx("belly",{pitch:.55})},
  use(h,q,ab,c){const L=7.5*area(h),a=q.ang,s=q.dx,z1=q.dz,x0=h.x,z0=h.z;sfx("growl",{pitch:.55,vol:1.1});sfx("gust",{pitch:.8});for(let i=0;i<5;i++)C.after(i*.035,()=>{const d=1.2+i*1.45;fx("slash",x0+s*(d-1),z0+z1*(d-1),a,{school:i%2?"verdant":"gale",len:1.6+i*.35,arc:1.5+i*.12,y:1.2,dir:i%2?1:-1,heavy:i===4});fx("ring",x0+s*d,z0+z1*d,.8+i*.45,{school:i%2?"verdant":"gale",dur:.32});fx("burst",x0+s*d,1.2,z0+z1*d,{school:"gale",n:9,speed:5,size:.32,up:1.5})});shake(.28);
   for(let i=0;i<5;i++){const m=ghost("wa puff",WAPUFF,{opacity:.86,rim:.5}),b=a+[0,-.42,.42,-.2,.2][i],e=[L,L*.8,L*.8,L*.5,L*.5][i],T0=.34+i*.03;prop({dur:T0+.22,drop(){give("wa puff",m)},update(dt,o){const k=1-Math.pow(1-Math.min(1,o.t/T0),2.2),q=(.5+1.7*k)*(o.t>T0?Math.max(.01,1-(o.t-T0)/.22):1);m.position.set(x0+sin(b)*(.9+e*k),1.15,z0+cos(b)*(.9+e*k));m.rotation.set(0,b+o.t*3,0);m.scale.set(q,q*.9,q)}})}
   hit(h,join(C.cone("hero",h.x,h.z,a,1.7,L),C.circle("hero",h.x,h.z,2.4)),WA.F4L*c.power,ab,{heavy:true,knock:30,stop:.06,shake:.32,sfx:"hitHeavy",each:e=>{C.status(e,"stun",{dur:.7,src:h});thrown(h,e,ab)}})}},
 "4H":{name:"Second Helping",w:4,desc:`Bounces on two foes for ${num(WA.F4Ht)}, then lands on the third for ${num(WA.F4H)}.`,wind:.12,chain:.98,lock:1.12,move:0,range:7,bat:false,school:"ember",anim:"leap",start(h){sfx("belly",{pitch:.9});h.inv=Math.max(h.inv,1.05)},
  use(h,q,ab,c){const k=area(h),r=h.model.root,H=.25,hops=[];let from={x:h.x,z:h.z},last=null;for(let i=0;i<3;i++){const l=C.circle("hero",from.x,from.z,7).sort((a,b)=>NB.dist(a,from)-NB.dist(b,from)),t=i===0&&q.target?q.target:l.find(e=>e!==last)||last||l[0]||null;const p=spot(t?t.x:from.x+q.dx*2,t?t.z:from.z+q.dz*2,.4);hops.push({t,x0:from.x,z0:from.z,p});from=p;last=t}
   let i=0;prop({dur:H*3+.3,drop(){if(!h.vars.go)h.y=0;r.scale.setScalar(1)},update(dt,o){if(!h.alive||h.dashT>0)return false;if(i<3){const j=hops[i],e=Math.min(1,(o.t-i*H)/H),P=j.t&&j.t.alive?spot(j.t.x,j.t.z,.4):j.p;h.x=lerp(j.x0,P.x,e);h.z=lerp(j.z0,P.z,e);h.y=(i===2?3.6:2.2)*4*e*(1-e);h.kx=h.kz=0;if(Math.hypot(P.x-j.x0,P.z-j.z0)>.3)h.face=Math.atan2(P.x-j.x0,P.z-j.z0);const S=1.35+.2*i;r.scale.set(S,S,S);
       if(e>=1){const end=i===2,R=(end?3.8:2.2)*k,x=h.x,z=h.z;if(!end){hops[i+1].x0=x;hops[i+1].z0=z}h.y=0;sfx("belly",{pitch:1-.15*i});fx("explode",x,z,R,{school:end?"ember":"steel",dur:.4});thump(x,z,"steel",R*.6,end?45:20);if(end){sfx("slam",{pitch:.75});shake(.45)}
         hit(h,C.circle("hero",x,z,R),end?WA.F4H*c.power:WA.F4Ht,ab,{kind:end?undefined:"second",heavy:true,knock:end?20:4,from:h,stop:end?.09:.02,shake:end?.5:.18,sfx:end?"hitHeavy":"hitSteel",each:f=>{C.status(f,"stun",{dur:.7,src:h});if(end)thrown(h,f,ab);else waFlat(f,.5)}});i++}}
     else{const u=Math.min(1,(o.t-H*3)/.3),p=sin(u*PI)*.35,S=1.75-.75*u;r.scale.set(S*(1+p*.5),S*(1-p),S*(1+p*.5))}}})}}
},
arts:{
 /* he has carried it for ten thousand miles and nobody ever said thank you */
 "HL3H":{name:"Drop the Luggage",w:5,desc:`He lets go of the luggage at last. It lands for ${num(WA.bags)} and flattens everyone.`,wind:.3,chain:1,lock:1.15,move:0,range:8,bat:false,anim:"throw",start(h){sfx("swingHeavy",{pitch:.75});h.inv=Math.max(h.inv,1)},
  use(h,q,ab){const t=q.target,p=t?{x:t.x,z:t.z}:{x:h.x+q.dx*NB.clamp(q.dist,2.5,7.5),z:h.z+q.dz*NB.clamp(q.dist,2.5,7.5)},R=4.6*area(h),sec=.42,m=solid("wa bags",WABAGS);fx("ring",p.x,p.z,R,{school:"steel",dur:sec+.1});sfx("bossRoar",{pitch:1.7,vol:.35});if(t)C.status(t,"stun",{dur:.6,src:h});
   prop({dur:sec+1.25,drop(){give("wa bags",m)},update(dt,o){const k=Math.min(1,o.t/sec),r=o.t-sec,b=r>0?Math.abs(sin(r*13))*.9*Math.exp(-r*6):0,out=r>.85?Math.max(.01,1-(r-.85)/.4):1,sq=r>0?Math.exp(-r*14)*.35:0;m.position.set(p.x,17*(1-k*k)+b,p.z);m.rotation.set(r>0?.06*sin(r*40)*Math.exp(-r*7):.5*(1-k),.35+(1-k)*2.5,r>0?.05*cos(r*34)*Math.exp(-r*7):.35*(1-k));m.scale.set(3.3*out*(1+sq*.4),3.3*out*(1-sq),3.3*out*(1+sq*.4))}});
   C.after(sec,()=>{if(!h.alive)return;sfx("bossSlam",{pitch:.8});sfx("slam",{pitch:.5,vol:1.2});fx("explode",p.x,p.z,R,{school:"steel",dur:.7});fx("ring",p.x,p.z,R*1.7,{school:"gale",dur:.55,fill:true});thump(p.x,p.z,"steel",R*.8,70);fx("burst",p.x,2,p.z,{school:"radiant",n:26,speed:8,size:.2,up:6});shake(.95);hit(h,C.circle("hero",p.x,p.z,R),WA.bags,ab,{heavy:true,knock:14,from:p,stop:.13,shake:1,sfx:"hitHeavy",each:e=>{waFlat(e,1.2);C.status(e,"stun",{dur:1.6,src:h})}});C.gain(30)})}},
 /* one good burp, and they come */
 "LL4LH":{name:"The Relatives",w:5,desc:`The whole family runs through, eleven boars wide awake: ${num(WA.kin)} damage.`,wind:.34,chain:1,lock:1.15,move:.2,range:9,bat:false,anim:"victory",start(h){sfx("growl",{pitch:1.3});h.inv=Math.max(h.inv,1.2);fx("ring",h.x,h.z,3,{school:"steel",dur:.35})},
  use(h,q,ab){const a=q.ang,s=q.dx,c=q.dz,k=area(h),S=25,L=21,x0=h.x-s*7.5,z0=h.z-c*7.5,met=[],herd=[];sfx("bullCharge",{pitch:1.1});sfx("growl",{pitch:.9});for(let i=0;i<11;i++)herd.push({m:solid("wa boar",WABOAR),o:((i%5)-2)*1.45*k+(i>4?.7:0),b:i*.62+NB.rand(.5),s:NB.rand(1.25,1.9),p:NB.rand(6)});let tk=0;
   prop({dur:(L+7)/S,drop(){herd.forEach(b=>give("wa boar",b.m))},update(dt,o){const d=o.t*S;for(const b of herd){const e=d-b.b,x=x0+s*e+c*b.o,z=z0+c*e-s*b.o,on=e>0&&e<L,g=Math.abs(sin(o.t*17+b.p));b.m.visible=on;b.m.position.set(x,g*.7,z);b.m.rotation.set(-.28*cos(o.t*17+b.p),a,0);b.m.scale.setScalar(b.s*Math.min(1,Math.max(.01,Math.min(e,L-e)*.5)))}
     if((tk-=dt)<=0){tk=.05;const w=NB.rand(-3.2,3.2);fx("ground",x0+s*d+c*w,z0+c*d-s*w,.9,{school:"steel",dur:3});fx("burst",x0+s*(d-1)+c*w,.3,z0+c*(d-1)-s*w,{school:"steel",n:8,speed:4,size:.26,up:4});shake(.16)}
     const l=C.foesOf("hero").filter(f=>{if(met.includes(f))return false;const dx=f.x-x0,dz=f.z-z0,al=dx*s+dz*c;return Math.abs(dx*c-dz*s)<3.9*k+f.r&&al<d+.6+f.r&&al>-1&&d<L+2});if(l.length){const first=!met.length;met.push(...l);sfx("bossSlam",{pitch:1.35,vol:.7});for(const f of l)fx("explode",f.x,f.z,1.7,{school:"steel",dur:.35});hit(h,l,WA.kin,ab,{heavy:true,stop:first?.12:.03,shake:first?.9:.4,sfx:"hitHeavy",from:{x:h.x-s*6,z:h.z-c*6},knock:26,each:f=>{C.lift(f,2.6,.8);C.status(f,"stun",{dur:1.5,src:h});thrown(h,f,ab)}})}}})}},
 /* what he was marshal of, before the drunken evening */
 "LH2L":{name:"River of Stars",w:5,desc:`The river he once commanded bends down from the sky: ${num(WA.stars)} damage all around.`,wind:.7,chain:1.02,lock:1.18,move:0,range:12,arc:6.3,school:"rime",anim:"channel",
  start(h,aim,ab,c){const w=h.formHit,id=waNext(h),g=ghost("wa stars",WASTARS,{opacity:.9,rim:.4,rimColor:0xdff4ff}),t=aim.target,far=t&&NB.dist(h,t)>3.5,x=far?(h.x+2*t.x)/3:h.x,z=far?(h.z+2*t.z)/3:h.z,k=Math.sqrt(area(h));c.x=x;c.z=z;h.inv=Math.max(h.inv,w+.35);sfx("moon",{pitch:.9});sfx("water",{pitch:.7});fx("aura",h,{school:"rime",dur:w,r:1.4});let tk=0;
   prop({dur:w+.45,drop(){give("wa stars",g);if(!h.vars.go)h.y=0},update(dt,o){if(h.formId!==id&&o.t<w)return false;const j=Math.min(1,o.t/w),r=o.t-w,out=r>0?r/.45:0;g.position.set(x,r>0?.12:.12+5*Math.pow(1-j,.8)*(j>.6?1-Math.pow((j-.6)/.4,2):1),z);g.rotation.set(.16*sin(j*PI),-o.t*(3.2+3*j),.1*sin(j*PI));g.scale.setScalar(k*(r>0?1+out*.7:.25+.85*Math.min(1,j*1.7)));g.material.opacity=.9*(1-out);if(o.t<w)h.y=1.1*sin(Math.min(1,j*1.4)*PI/2)*(j<.86?1:Math.max(0,(1-j)/.14));if((tk-=dt)<=0&&r<0){tk=.05;const b=NB.rand(TAU),d=NB.rand(2.5,5.5);fx("beam",x+sin(b)*d,4,z+cos(b)*d,x+sin(b)*d,.2,z+cos(b)*d,{school:"rime",w:.07,dur:.22})}}})},
  use(h,q,ab,c){const x=c.x,z=c.z,R=6.2*Math.sqrt(area(h));h.y=0;h.model.play("release",{dur:.4});sfx("wave",{pitch:.7,vol:1.2});sfx("bell",{pitch:1.2});fx("explode",x,z,R,{school:"rime",dur:.75});for(let i=0;i<9;i++){const b=i*2.4,d=1.4+i*.52;C.after(i*.014,()=>{fx("column",x+sin(b)*d,z+cos(b)*d,{school:i%3?"rime":"radiant",dur:.6,r:.5});fx("burst",x+sin(b)*d,.4,z+cos(b)*d,{school:"radiant",n:9,speed:5,size:.2,up:5})})}fx("ring",x,z,R*1.3,{school:"rime",dur:.6,fill:true});light(x,2.4,z,"rime",110,.5,18);shake(.75);
   hit(h,C.circle("hero",x,z,R),WA.stars,ab,{heavy:true,knock:14,from:{x,z},stop:.13,shake:.9,sfx:"hitHeavy",each:e=>{C.status(e,"wa_soak",{src:h});C.status(e,"stun",{dur:1.4,src:h})}});C.gain(40)}}
}};
/* ================================================================ PALADIN: Sha Wujing ================================================================ */
/* the numbers of his skills. Skulls: how many he can keep awake, what one Low Tide costs */
const PA={skulls:5,cost:3,wet:14,bucket:270,stun:1.5,judge:280,wash:140,mercy:12,tree:280,burst:150,safe:3,ult:2600};
const pools=h=>h.vars.pools=h.vars.pools.filter(p=>C.zones.includes(p)&&p.t<p.dur);
/* a foe in several pools is hurt by one of them at a time */
const paWet=(h,e,ab)=>{if(e.paWet>NB.time&&e.paWet-NB.time<1)return;e.paWet=NB.time+.6;C.damage(h,e,PA.wet,{school:"rime",ability:ab,kind:"dot"})};
function pool(h,x,z,r,dur,ab,o={}){
  if(h.vars.wide&&o.visual!=="none")r*=h.vars.wide;const l=pools(h),own=o.keep?[]:l.filter(p=>!p.keep),most=NB.rank("ri7")?6:4;while(own.length>=most){const q=own.shift();l.splice(l.indexOf(q),1);q.t=1e3}
  /* all pools beat together, once a second */
  const p=C.zone(Object.assign({src:h,x,z,r:r*area(h),dur,every:1,school:"rime",visual:"light",onTick(list){for(const e of list)paWet(h,e,ab)}},o));p.tk=1-NB.time%1;
  l.push(p);fx("ground",x,z,r*area(h)*.95,{school:"rime",dur});light(x,1.4,z,"rime",20,.4,7);return p;
}
const inWater=h=>pools(h).some(p=>Math.hypot(h.x-p.x,h.z-p.z)<p.r+.2);
/* nine old skulls that went this road before. Light blows wake them, one after another; five fit round one head. Three awake can judge */
function wake(h,n){
  const v=h.vars,a=Math.floor(v.skulls+.01),over=v.skulls+n-PA.skulls;if(over>0&&v.spill)v.spill(h,Math.min(n,over));const b=Math.floor((v.skulls=Math.min(PA.skulls,v.skulls+n))+.01);if(b<=a)return;
  sfx("bone",{pitch:1+.09*b,vol:.7});if(h.wakes)for(const f of h.wakes)f(h,b-a);if(a<PA.cost&&b>=PA.cost){sfx("bellSmall",{pitch:.8});fx("ring",h.x,h.z,1.7,{school:"radiant",dur:.35});light(h.x,1.6,h.z,"radiant",26,.3,6)}
}
/* what one Low Tide costs him now */
const paCost=h=>PA.cost-(C.has(h,"pa_judging")?1:0);
function paRing(h){
  const v=h.vars,sz=new Float32Array(PA.skulls),im=take("skulls",()=>{const o=new T.InstancedMesh(geo("skull",SKULL),mat(),9);o.frustumCulled=false;o.castShadow=true;return o});let gap=1,hot=0,a0=0,tk=0;
  v.ring=prop({dur:1e9,drop(){give("skulls",im);v.ring=null},update(dt){const n=Math.floor(v.skulls+.01),part=v.skulls-n;if(!h.alive||!(v.skulls>0)&&sz[0]<.05)return false;
    gap=NB.damp(gap,Math.max(1,Math.ceil(v.skulls-.01)),9,dt);hot=NB.damp(hot,n>=PA.cost?1:0,7,dt);a0+=dt*(1.5+2.6*hot);im.count=PA.skulls;
    for(let i=0;i<PA.skulls;i++){sz[i]=NB.damp(sz[i],i<n?1.35+.2*hot:i===n&&part>.2?.72:.001,14,dt);const a=a0+i/gap*TAU,r=1.35+.08*sin(a0*2+i);m4.compose(v1.set(h.x+sin(a)*r,h.y+(i<n?1.35:.95)+.16*sin(NB.time*2.4+i*1.7),h.z+cos(a)*r),q1.setFromEuler(se.set(-.72+.1*sin(NB.time*3+i),.55*sin(a),.12*sin(NB.time*2+i*2),"YXZ")),vs.setScalar(Math.max(.001,sz[i])));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true;
    if(hot>.6&&(tk-=dt)<=0){tk=.11;const i=NB.irand(0,n-1),a=a0+i/gap*TAU;fx("burst",h.x+sin(a)*1.35,1.6,h.z+cos(a)*1.35,{school:"radiant",n:2,speed:.7,size:.14,up:2.4})}}});
}
/* three skulls rise over one foe and look down on it, then the water falls. It falls on everybody who stands in his pools too */
function judge(h,aim,ab){
  const sure=isTrue(h,ab),t=aim.target||C.nearest("hero",h.x,h.z,9),q=t||aim.clamp(4),p={x:q.x,z:q.z},T0=.3,x0=h.x,z0=h.z,im=paMany("skulls","skull",SKULL,3);sfx("bone",{pitch:.7,vol:1.2});sfx("moon",{pitch:.8});fx("ring",p.x,p.z,2.7*area(h),{school:"radiant",dur:T0});
  prop({dur:T0+.4,drop(){give("skulls",im)},update(dt,o){const k=paOne(o.t/T0),e=paEase(k),f=paOne((o.t-T0-.12)/.28);if(k<1&&t&&t.alive&&!t.gone){p.x=t.x;p.z=t.z}for(let i=0;i<3;i++){const a=i/3*TAU+k*4.2,r=1.35-.25*k,x=lerp(x0,p.x,e)+sin(a)*r,z=lerp(z0,p.z,e)+cos(a)*r;paPut(im,i,x,lerp(1.4,3.7,e)+f*2,z,-.62+.45*paOne((o.t-T0+.08)/.08)*(1-f),.35*sin(a),.1*sin(o.t*40)*k,lerp(1.5,3.2,e)*(1-f))}im.instanceMatrix.needsUpdate=true}});
  C.after(T0,()=>{if(!h.alive)return;const R=2.7*area(h),met=[],fall=(x,z,r,big)=>{fx("column",x,z,{school:big?"radiant":"rime",dur:.5,r:big?1.2:r*.45});fx("explode",x,z,r,{school:"rime",dur:.45});light(x,2,z,big?"radiant":"rime",big?80:34,.35,12);
      const l=C.circle("hero",x,z,r).filter(e=>!met.includes(e));met.push(...l);hit(h,l,big?PA.judge:PA.wash,ab,{sure,interrupt:big,knock:5,from:{x,z},heavy:true,stop:big?.08:.03,shake:big?.42:.2,sfx:"hitHeavy"})};
    sfx("gong",{pitch:1.05});sfx("slam",{pitch:1.05});sfx("splash");for(let i=0;i<3;i++){const a=i/3*TAU+4.2;fx("beam",p.x+sin(a)*1.1,3.6,p.z+cos(a)*1.1,p.x,.4,p.z,{school:"radiant",w:.32,dur:.22})}fall(p.x,p.z,R,true);
    pools(h).forEach((w,i)=>C.after(.06+i*.05,()=>{if(h.alive&&w.t<w.dur){sfx("water",{pitch:1+i*.12,vol:.7});fall(w.x,w.z,w.r+.3)}}));
    if(inWater(h)){C.heal(h,h,PA.mercy,{ability:ab});fx("heal",h);sfx("heal",{vol:.6})}});
}
/* ---- under the moon tree: for three seconds there is nothing in the world that can hurt him ---- */
const PADOME=()=>[[new T.SphereGeometry(1,22,11,0,TAU,0,PI/2),"#d9f3f8",{glow:.35,grad:.4}]];
/* the ribs of the shield: thin moons that meet over his head */
const PACAGE=()=>{const l=[[tor(1.0,.035,6,48),GOLD,{p:[0,.03,0],r:[PI/2,0,0],glow:.5}],[tor(.72,.018,5,40),"#ffffff",{p:[0,.7,0],r:[PI/2,0,0],glow:.9}]];for(let i=0;i<4;i++)l.push([tor(1,.024,5,34,PI),"#ffffff",{r:[0,i/4*PI,0],glow:.9}]);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;l.push([sph(.07,8,6),"#fff3c0",{p:[sin(a)*.9,.44,cos(a)*.9],glow:1.8}])}return l};
function dome(h){
  const m=ghost("padome",PADOME,{opacity:.3,rim:1.6,rimColor:0xe8fbff}),b=solid("pacage",PACAGE),v=h.vars;C.cleanse(h);C.status(h,"pa_dome",{src:h,dur:PA.safe});v.domeT=PA.safe;v.knock=0;sfx("gong",{pitch:.8,vol:1.1});sfx("curtain",{pitch:.8});NB.hitstop(.05);fx("ring",h.x,h.z,3.2,{school:"radiant",dur:.4,fill:true});light(h.x,2.2,h.z,"radiant",80,.5,12);
  prop({dur:PA.safe+.35,drop(){give("padome",m);give("pacage",b)},update(dt,o){if(!h.alive)return false;const k=Math.min(1,o.t/.16),out=Math.max(0,(o.t-PA.safe)/.35),r=2.05*(k+.25*sin(k*PI))*(1+out*.6)*(1+.05*Math.max(0,v.knock)*sin(o.t*70));v.knock=Math.max(0,(v.knock||0)-dt*4);m.position.set(h.x,.02,h.z);m.rotation.y=o.t*.9;m.scale.set(r,r*1.12,r);b.position.copy(m.position);b.rotation.y=-o.t*.7;b.scale.copy(m.scale).multiplyScalar(1.01);b.visible=out<=0&&!(PA.safe-o.t<.7&&sin(o.t*26)<-.3);m.material.opacity=(.26+.45*v.knock+.06*sin(o.t*5))*(1-out)}});
}
NB.classes.paladin={
  id:"paladin",melee:true,name:"Paladin",trade:"Sandy",heroName:"Sha Wujing",title:"Who Dropped the Crystal Cup",role:"Close range. Stands in his own water, judges, cannot be broken",difficulty:2,color:"#4fa3ad",
  blurb:"He served the Jade Emperor until he dropped a cup at a feast. Then came a long exile in a river of sand. He has not put the baggage down since.",
  hp:250,speed:5.8,
  resource:{name:"Patience",color:"#8fd3dc",max:100,start:60,regen:2,desc:"Fuels the bucket and the tree. Fills when you hit and in your own water."},
  passive:{name:"Nine Who Came Before",icon:{glyph:"skull",school:"rime"},desc:`Every second light hit wakes a skull. In your own water every one does.\nYour water hurts foes for ${num(PA.wet)} a second and protects you.`},
  pips:{name:"Skulls",max:PA.skulls,color:"#e9dfc8",glyph:"skull",desc:"Light hits wake them. Low Tide costs three.",get:h=>h.vars.skulls||0},
  dash:{dist:4.2,time:.21,cd:1.3,desc:`Dashing out of a pool gives ${num(8)} shield.`,onDash(h){land(h);fx("trail",h,{school:"rime",dur:.25});if(inWater(h)){C.shield(h,8,60);sfx("water",{pitch:1.4,vol:.5});fx("ring",h.x,h.z,1.2,{school:"rime",dur:.25})}}},
  init(h){begin(h,()=>({pools:[],barred:0,screen:0,skulls:h.vars.skulls||0,domeT:0,wokeT:0}));NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("preDamage",e=>{if(e.tgt!==h||!e.src||e.src===h)return;const v=h.vars;
      if(v.domeT>0){e.cancel=true;if(e.kind==="dot"||v.wokeT>NB.time)return;v.wokeT=NB.time+.12;v.knock=1;wake(h,1);const a=NB.ang(h,e.src),x=h.x+sin(a)*2,z=h.z+cos(a)*2;sfx("bell",{pitch:1.1+.1*(v.skulls|0)});sfx("shieldBlock");fx("burst",x,1.2,z,{school:"radiant",n:14,speed:7,size:.18,up:2});light(x,1.4,z,"radiant",34,.25,7);shake(.16);if(e.src.team==="foe"&&!e.src.boss&&!e.src.fixed&&NB.dist(h,e.src)<4){e.src.kx+=sin(a)*8;e.src.kz+=cos(a)*8}return}
      if(e.kind==="dot")return;
      if(v.screen>NB.time&&Math.abs(NB.wrap(NB.ang(h,e.src)-h.face))<=1.35){
        const b=e.amount*.7;e.amount-=b;v.barred+=b;C.gain(4);if(v.wokeT<NB.time){v.wokeT=NB.time+.12;wake(h,1)}sfx("shieldBlock");shake(.2);const x=h.x+sin(h.face)*1.2,z=h.z+cos(h.face)*1.2;fx("burst",x,1.3,z,{school:"rime",n:12,speed:6,size:.16,up:2});light(x,1.3,z,"rime",26,.2,6)}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);const on=inWater(h);keep(h,"pa_lit",on);if(on)C.gain(8*dt);if(v.skulls>0&&!v.ring)paRing(h);
    if(v.domeT>0){v.domeT-=dt;if(h.statuses.some(s=>s.def.harmful))C.cleanse(h);if(v.domeT<=0)C.cleanse(h,"pa_dome")}},
  fill(h){h.vars.skulls=PA.skulls},
  glow(h,s){return s===3&&h.vars.skulls>=paCost(h)&&!C.ready(h,h.abs[3])},
  abilities:[
   {id:"pa_staff",name:"Moon-Tree Staff",icon:{glyph:"staff",school:"rime"},school:"rime",range:2.7,cd:0,combo:3,lock:.46,wind:.13,anim:"attack1",
    desc:`Quick hits for about ${num(24)}. The fourth is a full turn for ${num(78)}.\nEvery second hit wakes a skull, in your own water every one.`},
   {id:"pa_heavy",name:"Tide and Tree",icon:{glyph:"wave",school:"rime"},school:"rime",range:3,cd:0,lock:.9,wind:.3,anim:"attack3",
    desc:`Ride a wave to a foe for ${num(115)}. Then curtain and moon tree.\nAfter light blows it lifts, pulls or reaches far, up to ${num(320)}.`},
   {id:"pa_bucket",name:"Moon in a Bucket",icon:{glyph:"moon",school:"rime"},school:"rime",range:9,cd:6,cost:25,lock:.44,wind:.18,move:.3,
    desc:`Throw a full bucket: ${num(PA.bucket)} damage and a stun for ${PA.stun} seconds.\nIt leaves a pool of your own water.`,
    anim:h=>{sfx("water",{pitch:1.3,vol:.6});gather(h,"rime",.18);return"throw"},
    use(h,aim,ab){const q=aim.clamp(9*area(h)),p=spot(q.x,q.z,.2),r=3.1,sure=isTrue(h,ab),x0=h.x,z0=h.z,f=solid("bucket",BUCKET);sfx("swing",{pitch:.8});fx("ring",p.x,p.z,r*area(h),{school:"rime",dur:.42});
      prop({dur:.4,drop(){give("bucket",f)},update(dt,o){const k=o.t/.4;f.position.set(lerp(x0,p.x,k),1.4*(1-k)+9*k*(1-k),lerp(z0,p.z,k));f.rotation.x=k*7;f.scale.setScalar(1.25)}});
      C.after(.4,()=>{sfx("water");sfx("moon",{vol:.8});fx("explode",p.x,p.z,r*area(h),{school:"rime",dur:.45});light(p.x,1.6,p.z,"rime",55,.4,11);shake(.28);
        const l=C.circle("hero",p.x,p.z,r*area(h));hit(h,l,PA.bucket,ab,{sure,heavy:true,stop:.07,shake:.38,sfx:"hitHeavy",each:e=>C.status(e,"stun",{dur:PA.stun,src:h})});sfx("gong",{pitch:1.7,vol:.7});pool(h,p.x,p.z,r,9,ab);
        /* somebody always ends up wearing it */
        const e=l.filter(e=>e.alive&&!e.boss).sort((a,b)=>NB.dist(a,p)-NB.dist(b,p))[0];if(!e)return;const b=solid("bucket",BUCKET);prop({dur:PA.stun+.3,drop(){give("bucket",b)},update(dt,o){if(e.gone||!e.alive&&o.t<PA.stun)o.t=Math.max(o.t,PA.stun);const u=Math.max(0,(o.t-PA.stun)/.3),z=1.9*Math.min(1.8,e.r/.5)*(1+.3*Math.exp(-o.t*9)*sin(o.t*40));b.position.set(e.x+u*1.2,(e.y||0)+(e.h||1.8)-.12+u*1.4-u*u*2.6,e.z);b.rotation.set(PI+.16*sin(o.t*7)+u*5,o.t*1.2,.14*sin(o.t*9));b.scale.setScalar(z*(1-u*.7))}})})}},
   {id:"pa_lowtide",name:"Low Tide",icon:{glyph:"skull",school:"radiant"},school:"rime",range:9,cd:2.5,lock:.46,wind:.12,move:.35,
    usable:h=>(h.vars.skulls||0)>=paCost(h)||!!(h.proc&&h.proc.slot===3)||"Three skulls must be awake",
    desc:`Costs ${PA.cost} skulls: ${num(PA.judge)} damage to a foe, ${num(PA.wash)} to all in your water.\nHeals you for ${num(PA.mercy)} if you stand in your water.`,
    anim(h,a){if(!isTrue(h,a))h.vars.skulls=Math.max(0,h.vars.skulls-paCost(h));gather(h,"radiant",.14);return"curtain"},
    use(h,aim,ab){judge(h,aim,ab)}},
   {id:"pa_tree",name:"Plant the Moon Tree",icon:{glyph:"moon",school:"verdant"},school:"rime",range:2,cd:18,cost:30,lock:.4,wind:.12,move:.35,anim:"slam",
    desc:`Plant a tree for ${num(PA.tree)} damage. Nothing can hurt you for ${PA.safe} seconds.\nBlows you stop wake skulls. The tree heals you and draws foes.`,
    use(h,aim,ab){const p=spot(h.x+aim.dx*1.7,h.z+aim.dz*1.7,.5),R=3.4*area(h);sfx("slam",{pitch:1.1});sfx("moon");fx("explode",p.x,p.z,R,{school:"rime",dur:.45});fx("column",p.x,p.z,{school:"rime",dur:.7,r:.9});fx("ground",p.x,p.z,1,{school:"steel",dur:8});light(p.x,2.6,p.z,"rime",55,.5,11);dome(h);
      hit(h,C.circle("hero",p.x,p.z,R),PA.tree,ab,{knock:8,from:p,heavy:true,stop:.06,shake:.4,sfx:"hitHeavy"});
      const tree=C.minion({name:"Moon Tree",x:p.x,z:p.z,hp:140,maxHp:140,speed:0,fixed:true,r:.45,h:3,mass:50,dur:8,model:figure("moontree",MOONTREE),onDeath(e){if(!h.alive)return;sfx("moon",{pitch:.8});sfx("water",{pitch:.8});fx("explode",e.x,e.z,R,{school:"rime",dur:.5});light(e.x,2,e.z,"rime",60,.4,11);shake(.3);hit(h,C.circle("hero",e.x,e.z,R),PA.burst,ab,{knock:10,from:e,heavy:true,stop:.05,shake:.36,sfx:"hitHeavy"})}});
      let k=0;pool(h,p.x,p.z,3.4,8,ab,{follow:tree,onTick(list,z){for(const e of list)paWet(h,e,ab);if(k%2===0)for(const e of C.circle("hero",z.x,z.z,7))if(!e.boss)C.taunt(e,tree,2.2);
        {light(z.x,2.6,z.z,"rime",20,.9,8);if(h.alive&&Math.hypot(h.x-z.x,h.z-z.z)<z.r+.2)C.heal(h,h,4,{quiet:true,ability:ab})}k++}})}},
   {id:"pa_sands",name:"Eight Hundred Miles of Sand",icon:{glyph:"moon",school:"radiant"},school:"rime",range:7.5,ult:true,cd:1,lock:1.5,move:.1,anim:"curtain",
    desc:`Three rings of water hit all nearby foes. The last one deals ${num(PA.ult)}.\nYou heal, and all your skulls wake.`,
    use(h,aim,ab){const X=h.x,Z=h.z;sfx("ult");sfx("moon",{pitch:.6});C.status(h,"fortify",{dur:2.6,src:h});for(const t of[.67,1.17])C.after(t,()=>{if(h.alive)h.model.play("slam",{dur:.44})});const mo=ghost("moondisc",MOON,{opacity:.97,rim:.2});
      prop({dur:2.3,drop(){give("moondisc",mo)},update(dt,o){const k=Math.min(1,o.t/.5),e=1-(1-k)*(1-k),out=Math.max(0,o.t-1.8)/.5;mo.position.set(X,2+4*e,Z-2.6);mo.rotation.set(-.55,0,sin(o.t)*.1);mo.scale.setScalar(Math.max(.01,(.3+.8*e)*(1-out)))}});
      [[.36,4.5,60],[.86,6,90],[1.36,7.5,PA.ult]].forEach(([t,r,d],i)=>C.after(t,()=>{if(!h.alive)return;r*=area(h);const w=ghost("tide",TIDE,{opacity:.78,rim:.25});prop({dur:.6,drop(){give("tide",w)},update(dt,o){const k=o.t/.6,q=1-Math.pow(1-k,2.4);w.position.set(h.x,-.05,h.z);w.scale.set(.6+r*q,(1.5+i*.5)*sin(Math.min(1,k*1.05)*PI)+.01,.6+r*q)}});
        sfx("water",{pitch:.9-i*.12,vol:1.1});sfx("slam",{pitch:1-i*.1});fx("ring",h.x,h.z,r,{school:"rime",dur:.5,fill:true});fx("ground",h.x,h.z,r*.8,{school:"rime",dur:5});light(h.x,3,h.z,"rime",22+i*8,.4,15);
        hit(h,C.circle("hero",h.x,h.z,r),d,ab,{interrupt:true,knock:i===2?22:3,heavy:true,stop:.05+i*.03,shake:.35+i*.25,sfx:"hitHeavy"});C.heal(h,h,9,{ability:ab});fx("heal",h);wake(h,3);if(i===2)pool(h,h.x,h.z,4,8,ab)}))}}
  ]};

/* for his builds (solo/build-paladin.js) */
NB.classes.paladin.kit={PA,wake,judge,dome,cost:paCost};
/* ======== his props ======== */
const paAt=(l,x,y,z,s=1)=>l.map(([g,c,o={}])=>{const p=o.p||[0,0,0],q=o.s===undefined?1:o.s;return[g,c,Object.assign({},o,{p:[p[0]*s+x,p[1]*s+y,p[2]*s+z],s:Array.isArray(q)?q.map(v=>v*s):q*s})]});
const paMany=(k,g,parts,n)=>{const im=take(k,()=>{const o=new T.InstancedMesh(geo(g,parts),mat(),Math.max(n,9));o.frustumCulled=false;o.castShadow=true;return o});im.count=n;return im};
const paPut=(im,i,x,y,z,rx,ry,rz,s)=>{m4.compose(v1.set(x,y,z),q1.setFromEuler(se.set(rx,ry,rz,"YXZ")),vs.setScalar(s));im.setMatrixAt(i,m4)};
const paHelix=(r0,r1,y0,y1,turns,ph=0,n=40)=>new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>{const k=i/n,a=ph+k*turns*TAU,r=lerp(r0,r1,k);return new T.Vector3(sin(a)*r,lerp(y0,y1,k),cos(a)*r)}));
const paTube=(cv,r,seg=60)=>new T.TubeGeometry(cv,seg,r,6,false);
/* the crystal cup he once dropped at a feast */
const PACUP=()=>[[new T.LatheGeometry([[0,0],[.46,.02],[.5,.07],[.3,.12],[.1,.2],[.075,.5],[.13,.6],[.38,.74],[.56,1.0],[.62,1.32],[.6,1.56],[.55,1.54],[.55,1.3],[.48,1.02],[.3,.82],[0,.76]].map(p=>new T.Vector2(...p)),20),"#e4f4f4",{glow:.12,grad:.45}],[tor(.6,.035,5,26),GOLD,{p:[0,1.55,0],r:[PI/2,0,0],glow:.8}],[tor(.12,.03,5,14),GOLD,{p:[0,.6,0],r:[PI/2,0,0],glow:.8}],
  ...Array.from({length:8},(_,i)=>[new T.OctahedronGeometry(.075),i%2?"#ffe6a0":"#8fd3dc",{p:[sin(i*.785)*.6,1.16,cos(i*.785)*.6],glow:1.6}])];
const PASHARD=()=>[[new T.OctahedronGeometry(.3),"#eef9fa",{s:[.45,1.35,.2],glow:.15}]];
/* a sword of heaven, blade along +z */
const PASWORD=()=>[[cone(.13,2.1,4),"#f4f8f4",{p:[0,0,.75],r:[PI/2,0,0],s:[1,1,.4],glow:.15}],[box(.52,.09,.12),GOLD,{p:[0,0,-.3],glow:.6}],[cyl(.05,.05,.42,7),RED,{p:[0,0,-.53],r:[PI/2,0,0]}],[sph(.08,7,6),GOLD,{p:[0,0,-.76],glow:.6}],[cone(.07,.4,5),RED,{p:[0,.02,-.98],r:[-PI/2,0,0]}]];
/* nine skulls and a gourd: they once carried a monk over the river */
const PARAFT=()=>[...Array.from({length:9},(_,i)=>paAt(SKULL(),sin(i/9*TAU)*1.15,.12,cos(i/9*TAU)*1.15,1.35)).flat(),[sph(.62,12,9),"#c8622e",{p:[0,.1,-.22],s:[1,.72,1]}],[sph(.4,11,8),"#d97a3a",{p:[0,.14,.55],s:[1,.75,1]}],[tor(.34,.06,5,14),RED,{p:[0,.14,.24],r:[.1,0,0]}],[cyl(.05,.07,.24,6),"#6a8a3a",{p:[0,.2,.98],r:[PI/2,0,0]}],[tor(1.15,.05,5,30),GOLD,{p:[0,-.02,0],r:[PI/2,0,0],glow:.5}]];
/* a moon as thin as an axe, flat, its edge towards +z */
const PASICKLE=()=>{const p=new T.Shape(),q=(b,i)=>{const a=-.12+i/22*(PI+.24),s0=sin(-.12);return[cos(a),s0+(sin(a)-s0)*b]};for(let i=0;i<=22;i++){const[x,y]=q(1,i);i?p.lineTo(x,y):p.moveTo(x,y)}for(let i=22;i>=0;i--)p.lineTo(...q(.6,i));
  return[[new T.ExtrudeGeometry(p,{depth:.07,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1}),"#f3f6ea",{r:[PI/2,0,0],glow:.18,grad:.1}]]};
/* a water spout, standing */
const PASPOUT=()=>[[new T.LatheGeometry([[1.05,0],[.7,.35],[.52,1],[.5,1.9],[.62,2.8],[.95,3.5],[1.15,3.75],[.8,3.6]].map(p=>new T.Vector2(...p)),22),"#3f9ab8",{glow:.25,grad:.5}],...[0,1,2].map(i=>[paTube(paHelix(1.0,.95,.05,3.6,1.6,i*2.09),.1,46),"#e4f8fb",{glow:.55,grad:0}]),...Array.from({length:10},(_,i)=>[sph(.2,6,5),"#eefbff",{p:[sin(i*.63)*1.0,3.65+.12*(i%3),cos(i*.63)*1.0],glow:.6,grad:0}])];
/* arms of a whirlpool, radius 1 */
const PAWHIRL=()=>[0,1,2,3].map(i=>[paTube(paHelix(1,.12,.1,.02,.8,i*PI/2),.055,40),i%2?"#dff6fa":"#5fb4c8",{s:[1,3.4,1],glow:.5,grad:.3}]);
const PAFRUIT=()=>[[sph(.24,10,8),"#fff1c0",{glow:2}],[tor(.27,.03,4,14),GOLD,{r:[PI/2,0,.4],glow:.8}],[cone(.08,.22,5),"#8fc9a0",{p:[0,.3,0],glow:.3}]];

/* a prop that belongs to one blow: gone when the blow is broken off before it lands. update(t, seconds until contact, dt); tail: seconds it stays after contact */
function paWith(h,tail,drop,update){const id=(h.formId||0)+1,w=h.formHit;return prop({dur:w+tail,drop,update(dt,o){if(o.t<w-.02&&h.formId!==id)return false;return update(o.t,w,dt)}})}
/* later beats of a blow keep step with the pose when he is quicker */
const paT=(h,s)=>s/(h.mods.haste*C.mod(h,"haste"));
/* where a blow goes that does not start at his hands: it stays with its foe until it lands */
const paSpot=(h,q,c,max)=>{const p=c.p||(c.p={x:0,z:0,on:false}),t=c.target;if(t&&t.alive){p.x=t.x;p.z=t.z}else if(!p.on){const g=q.clamp(max*area(h));p.x=g.x;p.z=g.z}p.on=true;return p};
const paEase=k=>1-(1-k)*(1-k),paOne=k=>k<0?0:k>1?1:k;
const paPool=(h,x,z,r,ab)=>{const p=spot(x,z,.2);return pool(h,p.x,p.z,r,7,ab)};
/* light and heavy blows keep his patience up */
const paBlow=(h,l,d,ab,o)=>{const n=hit(h,l,d,ab,o);if(n&&!o.kind){C.gain(ab.slot?6:4);if(!ab.slot)wake(h,(inWater(h)?1:.5)*(o.wake||1))}return n};
const paMove=(name,w,wind,chain,lock,anim,o)=>{const s=o.start;return Object.assign({name,w,wind,chain,lock,anim,move:.35,school:"rime"},o,{start(h,q,ab,c){if(h.bat)h.bat.r=Math.min(h.bat.r,3.8);if(s)s(h,q,ab,c)}})};
const paFront=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));
const paCurtain=()=>ghost("curtain",CURTAIN,{opacity:.78,rim:.9});

NB.forms.paladin={moves:{
 L:paMove("Oar Stroke",1,.13,.3,.46,"attack1",{move:.45,range:2.8,lunge:2.6,desc:`A wide sweep for ${num(24)} damage.`,
  start(){sfx("swing")},
  use(h,q,ab){fx("slash",h.x,h.z,q.ang,{school:"rime",len:2.9*area(h),arc:2.2,y:1.1,dir:1});paBlow(h,paFront(h,q,2.2,2.9),24,ab,{knock:2,sfx:"staff"})}}),
 LL:paMove("Pole the Boat",1,.13,.3,.46,"attack2",{move:.45,range:3.4,lunge:2.6,arc:2,desc:`Push the staff forward: ${num(24)} damage to all in a line.`,
  start(){sfx("swing",{pitch:1.08})},
  use(h,q,ab){const L=4*area(h),x=h.x+q.dx*L,z=h.z+q.dz*L;fx("beam",h.x+q.dx*.8,1,h.z+q.dz*.8,x,.9,z,{school:"rime",w:.34,dur:.16});fx("burst",x,.9,z,{school:"rime",n:6,speed:4,size:.16,up:1});paBlow(h,C.line("hero",h.x,h.z,q.ang,L,1.7),24,ab,{knock:4,sfx:"staff"})}}),
 LLL:paMove("Two Ripples",1,.15,.34,.52,"stomp",{range:2.8,lunge:2.4,arc:6.3,desc:`Knock on the ground. Two ripples hit all around for ${num(15)} each.`,
  start(){sfx("swing",{pitch:.9})},
  use(h,q,ab){const x=h.x+q.dx*.9,z=h.z+q.dz*.9;sfx("moon",{pitch:1.3,vol:.6});light(x,.6,z,"rime",16,.25,6);[2.6,3.3].forEach((r,i)=>C.after(i*.12,()=>{if(!h.alive)return;r*=area(h);fx("ring",x,z,r,{school:"rime",dur:.3});paBlow(h,C.circle("hero",x,z,r),15,ab,{knock:2,stop:0,kind:i?"second":undefined,sfx:"water"})}))}}),
 LLLL:paMove("Full Moon",2,.24,.52,.74,"attack3",{range:2.8,lunge:2.6,arc:6.3,desc:`One full turn for ${num(78)} damage. Leaves a pool and wakes a skull.`,
  start(h){sfx("swingHeavy",{pitch:.9});gather(h,"rime",.24)},
  use(h,q,ab){const r=3.3*area(h);fx("slash",h.x,h.z,q.ang,{school:"rime",len:r,arc:5.9,y:1.05,dir:1,heavy:true});sfx("water",{vol:.8});thump(h.x+q.dx*1.6,h.z+q.dz*1.6,"rime",1.4,20);
    paBlow(h,C.circle("hero",h.x,h.z,r),78,ab,{knock:9,heavy:true,wake:2,sfx:["moon","hitHeavy"]});paPool(h,h.x+q.dx*1.2,h.z+q.dz*1.2,2.2,ab)}}),

 H:paMove("The Long Ferry",3,.27,.75,.95,"thrust",{range:3,lunge:7.6,gap:1.1,desc:`Ride a wave to a foe up to 8 steps away: ${num(115)} damage. It also slows.`,
  start(h,q,ab,c){c.x=h.x;c.z=h.z;sfx("water",{pitch:1.15});sfx("swingHeavy");const w=ghost("swell",SWELL,{opacity:.72,rim:.5},bendSwell);
    paWith(h,.34,()=>give("swell",w),(t,hit)=>{const k=paOne(t/hit),o=paOne((t-hit)/.34),a=h.face,d=.2+2.2*o;w.position.set(h.x+sin(a)*d,-.1,h.z+cos(a)*d);w.rotation.set(0,a,0);w.scale.set(.3+.12*o,Math.max(.02,(.35+.45*k)*(1-o)),.5)})},
  use(h,q,ab,c){const d=Math.hypot(h.x-c.x,h.z-c.z),t=c.target,l=join(t&&t.alive?[t]:[],join(paFront(h,q,2.1,3.3),d>1?C.line("hero",c.x,c.z,Math.atan2(h.x-c.x,h.z-c.z),d,1.9):[])),x=h.x+q.dx*1.7,z=h.z+q.dz*1.7;h.kx+=q.dx*6;h.kz+=q.dz*6;fx("explode",x,z,2*area(h),{school:"rime",dur:.4});sfx("slam",{pitch:1.1});sfx("splash");
    paBlow(h,l,115,ab,{knock:9,heavy:true,sfx:["water","hitHeavy"],each:e=>C.status(e,"chill",{src:h})})}}),
 HH:paMove("Lower the Curtain",3,.32,.82,1,"curtain",{range:3.4,lunge:3.4,arc:3,desc:`Lift the curtain, then drop it on them: ${num(130)} damage, plus what it stopped.\nIt stops hits from the front and sends shots back.`,
  start(h){const v=h.vars;v.barred=0;v.screen=NB.time+h.formHit+.16;if(h.bat){h.bat.a=0;h.bat.b=h.formHit+.16;h.bat.r=4}sfx("curtain");const d=paCurtain();
    paWith(h,.24,()=>give("curtain",d),(t,w)=>{const a=h.face,s=sin(a),c=cos(a),up=paEase(paOne(t/(w*.55))),z=paOne((t-w+.08)/.08),o=paOne((t-w)/.24);d.rotation.set(z*1.15,a,0);d.position.set(h.x+s*(z*1.5+o*.5),(1-up)*1.6+.7*sin(paOne(t/w)*PI)*.6-z*.35,h.z+c*(z*1.5+o*.5));d.scale.set(1+z*.45,Math.max(.02,up*(1-o*.6)),1+z*.45)})},
  use(h,q,ab){const v=h.vars,b=Math.min(60,v.barred||0),x=h.x+q.dx*2,z=h.z+q.dz*2;v.barred=0;sfx("curtain",{pitch:1.25});sfx("slam");fx("slash",h.x,h.z,q.ang,{school:"rime",len:4*area(h),arc:2.1,y:.8,dir:1,heavy:true});thump(x,z,"rime",1.7,26+b);
    paBlow(h,paFront(h,q,2.3,4),130+b,ab,{interrupt:true,knock:20,heavy:true,sfx:["moon","hitHeavy"]})}}),
 HHH:paMove("Fell the Moon Tree",4,.46,1.02,1.26,"heavy3",{range:5.4,lunge:2.6,gap:2.4,arc:2,desc:`The old tree comes down in a long line: ${num(250)} damage and a pool.`,
  start(h){sfx("root",{pitch:.7});sfx("swingHeavy",{pitch:.7});const m=solid("moontree",MOONTREE);
    paWith(h,.5,()=>give("moontree",m),(t,w)=>{const a=h.face,up=paEase(paOne(t/(w*.45))),f=paOne((t-w*.58)/(w*.42)),o=paOne((t-w-.3)/.2);m.rotation.set(-.12*up+(PI/2-.04+.12)*f*f*f,a,.02*sin(t*30)*(1-f));m.position.set(h.x+sin(a)*1.1+cos(a)*.1,-3*(1-up)-.2-1.4*o,h.z+cos(a)*1.1-sin(a)*.1);m.scale.setScalar(2.05)})},
  use(h,q,ab){const L=7.6*area(h),x=h.x+q.dx*5.6,z=h.z+q.dz*5.6;sfx("slam",{pitch:.8});sfx("root");fx("explode",x,z,1.7*area(h),{school:"verdant",dur:.4});for(const d of[2,3.8])fx("ground",h.x+q.dx*d,h.z+q.dz*d,1.5,{school:"steel",dur:3});fx("ring",h.x+q.dx*3.5,h.z+q.dz*3.5,3.2,{school:"rime",dur:.34});light(x,1.6,z,"rime",40,.35,10);
    paBlow(h,join(C.line("hero",h.x,h.z,q.ang,L,2.6*area(h)),C.circle("hero",x,z,2.3*area(h))),250,ab,{knock:6,heavy:true,from:{x:h.x,z:h.z},sfx:["hitHeavy","moon"]});paPool(h,x,z,2.4,ab)}}),

 LH:paMove("Water Spout",3,.27,.7,.92,"rise",{range:3,lunge:6.2,desc:`Water shoots up under a foe: ${num(140)} damage, and it flies.`,
  start(h,q,ab,c){sfx("water",{pitch:1.3});const p=paSpot(h,q,c,2.2);fx("ring",p.x,p.z,1.3,{school:"rime",dur:.3})},
  use(h,q,ab,c){const p=paSpot(h,q,c,2.2),r=2*area(h),m=ghost("paspout",PASPOUT,{opacity:.85,rim:.5}),x=p.x,z=p.z;prop({dur:.62,drop(){give("paspout",m)},update(dt,o){const k=paEase(paOne(o.t/.12)),e=paOne((o.t-.34)/.28);m.position.set(x,-.05,z);m.rotation.set(0,-o.t*15,0);m.scale.set((.75+.35*e)*area(h),Math.max(.02,1.05*k*(1-e)),(.75+.35*e)*area(h))}});
    sfx("splash",{pitch:.8});fx("explode",x,z,r,{school:"rime",dur:.4});paBlow(h,C.circle("hero",x,z,r),140,ab,{heavy:true,sfx:["water","hitHeavy"],each:e=>C.lift(e,2.3,.8)})}}),
 LLH:paMove("Whirlpool",3,.2,.9,1.1,"whirl",{range:3.4,lunge:3,arc:6.3,desc:`Pull everybody in for ${num(30)} and ${num(30)}, then break over them for ${num(150)}.`,
  start(h){sfx("water",{pitch:.85});sfx("swing",{pitch:.8});const m=ghost("pawhirl",PAWHIRL,{opacity:.88,rim:.4});const b=paT(h,.44);paWith(h,b+.16,()=>give("pawhirl",m),(t,w)=>{const k=paOne(t/.16),e=paOne((t-w-b)/.16),r=4.3*area(h)*k*(1-.55*paOne((t-w)/b))*(1+1.1*e);m.position.set(h.x,.02,h.z);m.rotation.set(0,t*17,0);m.scale.set(r,1.6*(1-e*.9),r)})},
  use(h,q,ab){const r=4.2*area(h);[0,paT(h,.2)].forEach((t,i)=>C.after(t,()=>{if(!h.alive)return;const l=C.circle("hero",h.x,h.z,r);fx("slash",h.x,h.z,q.ang+i*2.6,{school:"rime",len:r*.86,arc:4,y:.6,dir:1});for(const e of l)haul(e,h.x,h.z,1.7,.55);paBlow(h,l,30,ab,{stop:0,kind:i?"second":undefined,sfx:"water"})}));
    C.after(paT(h,.44),()=>{if(!h.alive)return;fx("explode",h.x,h.z,3.6*area(h),{school:"rime",dur:.45});sfx("slam");sfx("moon",{pitch:.9});hit(h,C.circle("hero",h.x,h.z,3.8*area(h)),150,ab,{kind:"second",knock:7,heavy:true,shake:.2,sfx:"hitHeavy"})})}}),
 LLLH:paMove("Nine Go Out",4,.34,1,1.2,"throw",{range:9,lunge:0,desc:`The skulls fly out in a long row for ${num(80)} damage.\nThey come back for ${num(240)} and drag foes to you.`,
  start(h){sfx("bone",{pitch:.8});sfx("chain");gather(h,"rime",.34);const im=paMany("skulls","skull",SKULL,9),ln=strand("chain"),L=10*area(h);const y=1.7;
    paWith(h,.62,()=>{give("skulls",im);ln.drop()},(t,w)=>{const a=h.face,s=sin(a),c=cos(a),q=t-w,f=q<0?1.1*paOne(t/w):q<.2?1.1+(L-1.1)*paEase(q/.2):q<.3?L:Math.max(.9,L*(1-Math.pow((q-.3)/.3,2))),b=q>.3;let hx=0,hz=0;for(let i=0;i<9;i++){const d=Math.max(.5+i*.06,f-i*1.05*Math.min(1,f/L+.1)),o=q<0?sin(t*14+i*.7)*.5*(1-f/1.1*.6)+cos(i*2.1)*.5:sin(i*1.3+t*22)*.42,x=h.x+s*d+c*o,z=h.z+c*d-s*o;if(!i){hx=x;hz=z}paPut(im,i,x,y+(q<0?.35*sin(i*1.9+t*9):.1*sin(i+t*20)),z,b?0:.15*sin(t*30),a+(b?PI:0),0,(i?2:3)*Math.min(1,t*9))}im.instanceMatrix.needsUpdate=true;ln.set(h.x+s*.6,y,h.z+c*.6,hx,y,hz,.05)})},
  use(h,q,ab){const L=10*area(h),a=q.ang,x=h.x,z=h.z,line=()=>C.line("hero",x,z,a,L,2.3*area(h));sfx("swingHeavy",{pitch:1.1});fx("beam",x+q.dx,1.1,z+q.dz,x+q.dx*L,1.1,z+q.dz*L,{school:"rime",w:.4,dur:.24});paBlow(h,line(),80,ab,{knock:3,sfx:"bone"});
    C.after(.42,()=>{if(!h.alive)return;const l=line();for(const e of l)haul(e,h.x,h.z,1.9);sfx("bone",{pitch:.65,vol:1.2});sfx("chain",{pitch:.8});fx("slash",h.x+q.dx*2,h.z+q.dz*2,a+PI,{school:"rime",len:3.2,arc:1.4,y:1,heavy:true});fx("beam",x+q.dx*L,1.1,z+q.dz*L,x+q.dx,1.1,z+q.dz,{school:"rime",w:.6,dur:.22});hit(h,l,240,ab,{kind:"second",heavy:true,shake:.24,sfx:"hitHeavy",each:e=>fx("burst",e.x,1.2,e.z,{school:"radiant",n:12,speed:7,size:.2,up:3})})})}}),

 HL:paMove("Drawing Tide",2,.15,.4,.56,"draw",{range:7,lunge:0,arc:3,desc:`Draw foes in front to you and slow them: ${num(55)} damage.`,
  start(){sfx("water",{pitch:.8})},
  use(h,q,ab){const L=7*area(h),a=q.ang,w=ghost("swell",SWELL,{opacity:.72,rim:.5},bendSwell),x=h.x,z=h.z;prop({dur:.32,drop(){give("swell",w)},update(dt,o){const k=o.t/.32,d=lerp(L*.95,1.2,k*k);w.position.set(x+q.dx*d,-.1,z+q.dz*d);w.rotation.set(0,a+PI,0);w.scale.set(.5-.2*k,Math.max(.02,.6*sin(Math.min(1,k+.15)*PI)),.45)}});
    const l=paFront(h,q,1.7,7);for(const e of l){haul(e,h.x,h.z,1.6);fx("beam",e.x,.8,e.z,h.x,1,h.z,{school:"rime",w:.2,dur:.22})}paBlow(h,l,55,ab,{sfx:"water",each:e=>C.status(e,"chill",{src:h})})}}),
 HHL:paMove("Wring It Out",2,.2,.54,.74,"palm",{range:3.4,lunge:3,desc:`Wring the wet curtain over them: ${num(110)} damage, a pool, and one more skull wakes.`,
  start(h,q,ab,c){sfx("curtain",{pitch:1.4});const d=paCurtain();paSpot(h,q,c,2);paWith(h,.3,()=>give("curtain",d),(t,w)=>{const p=paSpot(h,q,c,2),k=paOne(t/w),o=paOne((t-w)/.3);d.position.set(p.x-sin(t*22)*.25,1.5+.5*k,p.z-cos(t*22)*.25);d.rotation.set(0,t*22,.12);d.scale.set(lerp(.9,.24,k),Math.max(.02,.85*(1-o*.8)),lerp(.9,.24,k))})},
  use(h,q,ab,c){const p=paSpot(h,q,c,2),r=2.5*area(h);sfx("splash");sfx("water",{pitch:.75});fx("column",p.x,p.z,{school:"rime",dur:.4,r:.8});fx("explode",p.x,p.z,r,{school:"rime",dur:.4});paBlow(h,C.circle("hero",p.x,p.z,r),110,ab,{knock:3,heavy:true,from:p,sfx:"hitHeavy"});paPool(h,p.x,p.z,2.2,ab);wake(h,1)}})
},fuse:{
 "2L":paMove("Bucket on a Pole",4,.2,.56,.76,"whirl",{range:3.4,lunge:4,arc:6.3,desc:`Swing the bucket once around: ${num(265)} damage to all it meets.`,
  start(h){sfx("swingHeavy",{pitch:.9});sfx("water",{pitch:1.2});const b=solid("bucket",BUCKET),ln=strand("rope"),R=3.1*area(h);let tk=0;
    paWith(h,.2,()=>{give("bucket",b);ln.drop()},(t,w,dt)=>{const a=h.face-PI*1.25+(PI*1.25)*(t/w),r=R*paOne(t/(w*.6)),x=h.x+sin(a)*r,z=h.z+cos(a)*r;b.position.set(x,1.15,z);b.rotation.set(0,a,-1.1);b.scale.setScalar(2.1);ln.set(h.x,1.35,h.z,x-sin(a)*.4,1.25,z-cos(a)*.4,.02);if((tk-=dt)<=0){tk=.03;fx("burst",x,.9,z,{school:"rime",n:4,speed:3,size:.2,up:2})}})},
  use(h,q,ab,c){const r=3.9*area(h);fx("slash",h.x,h.z,q.ang,{school:"rime",len:r,arc:5.6,y:.9,dir:1,heavy:true});fx("ring",h.x,h.z,r,{school:"rime",dur:.32});sfx("splash",{pitch:.9});paBlow(h,C.circle("hero",h.x,h.z,r),265*c.power,ab,{knock:10,heavy:true,sfx:["water","hitHeavy"],each:e=>C.status(e,"chill",{src:h})})}}),
 "2H":paMove("The Moon Climbs Out",4,.42,1.02,1.22,"rise",{range:9,lunge:0,desc:`The moon rises from the wet ground: ${num(440)} damage, and foes fly.`,
  start(h,q,ab,c){sfx("moon",{pitch:.7});const m=ghost("moondisc",MOON,{opacity:.97,rim:.2});const p=paSpot(h,q,c,8);fx("ring",p.x,p.z,3*area(h),{school:"rime",dur:.4,fill:true});
    paWith(h,.62,()=>give("moondisc",m),(t,w)=>{const g=paSpot(h,q,c,8),k=paOne((t-w+.12)/.3),o=paOne((t-w-.36)/.26);m.position.set(g.x,-2.6+paEase(k)*6,g.z-.3);m.rotation.set(-.35,0,t*1.2);m.scale.setScalar(Math.max(.01,1.35*area(h)*(1-o)))})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=3.2*area(h);sfx("splash",{pitch:.7});sfx("slam",{pitch:.9});fx("explode",p.x,p.z,r,{school:"rime",dur:.5});fx("column",p.x,p.z,{school:"radiant",dur:.5,r:1});light(p.x,2.4,p.z,"rime",60,.45,12);paBlow(h,C.circle("hero",p.x,p.z,r),440*c.power,ab,{heavy:true,from:p,sfx:["hitHeavy","water"],each:e=>C.lift(e,3,.95)})}}),
 "3L":paMove("Let Them Bite",4,.24,.58,.78,"throw",{range:7.5,lunge:0,desc:`Three great skulls close on a foe: ${num(280)} damage. One more wakes.`,
  start(h,q,ab,c){sfx("bone",{pitch:.7});paSpot(h,q,c,5);const im=paMany("skulls","skull",SKULL,3),x0=h.x,z0=h.z;paWith(h,.22,()=>give("skulls",im),(t,w)=>{const p=paSpot(h,q,c,5),k=paOne(t/w),o=paOne((t-w)/.22);for(let i=0;i<3;i++){const a=h.face+PI+(i-1)*2.1,r=lerp(3.4,.75,k*k)-.15*o,u=Math.min(1,k*2.2),x=lerp(x0,p.x+sin(a)*r,u),z=lerp(z0,p.z+cos(a)*r,u);paPut(im,i,x,1.3+.5*sin(k*PI),z,.5*sin(k*PI)-.35*(1-o),Math.atan2(p.x-x,p.z-z),0,(1.6+2.6*k)*(1-o*.85))}im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab,c){const p=paSpot(h,q,c,5);sfx("bone",{pitch:.55,vol:1.3});sfx("bite",{pitch:.8});for(const i of[-1,0,1])fx("slash",p.x-sin(h.face+i*2.1)*.6,p.z-cos(h.face+i*2.1)*.6,h.face+i*2.1,{school:i?"rime":"radiant",len:1.7,arc:1.6,y:1.2});paBlow(h,C.circle("hero",p.x,p.z,2*area(h)),280*c.power,ab,{heavy:true,from:p,sfx:"hitHeavy"});wake(h,1)}}),
 "3H":paMove("High Tide",4,.42,1.12,1.3,"burstout",{range:6,lunge:0,desc:`After low tide comes high tide. A wall of water: ${num(440)} damage.`,
  start(h){sfx("wave",{pitch:1});sfx("water",{pitch:.7});gather(h,"rime",.42)},
  use(h,q,ab,c){const a=q.ang,k=area(h),x0=h.x-q.dx*.6,z0=h.z-q.dz*.6,L=10.5*k,W=7.4*k,met=[],w=ghost("swell",SWELL,{opacity:.8,rim:.55},bendSwell);sfx("slam",{pitch:.8});let tk=0;
    prop({dur:.62,drop(){give("swell",w)},update(dt,o){const u=o.t/.62,d=1.2+(L-1.2)*(1-Math.pow(1-u,1.6)),g=Math.min(1,o.t/.08)*Math.min(1,(1-u)*3.2),x=x0+q.dx*d,z=z0+q.dz*d;w.position.set(x,-.1,z);w.rotation.set(0,a,0);w.scale.set(W/11,Math.max(.02,1.25*g),1.15);if((tk-=dt)<=0){tk=.07;const r=NB.rand(-W/2,W/2);fx("burst",x+q.dz*r,1.7*g,z-q.dx*r,{school:"rime",n:7,speed:5,size:.22,up:4});fx("ground",x,z,2,{school:"rime",dur:3})}
      if(!h.alive)return;const l=C.line("hero",x0,z0,a,d+.9,W).filter(e=>!met.includes(e));if(l.length){const first=!met.length;met.push(...l);paBlow(h,l,440*c.power,ab,{kind:first?undefined:"second",knock:26,heavy:true,from:{x:x0,z:z0},sfx:["water","hitHeavy"]})}}})}}),
 "4L":paMove("Shake the Tree",4,.3,.62,.84,"stomp",{range:7,lunge:0,desc:`Moon fruit rains on foes: ${num(270)} damage. You heal ${num(6)}.`,
  start(h,q,ab,c){sfx("leaf");sfx("root",{pitch:1.3});paSpot(h,q,c,6);const im=paMany("pafruit","pafruit",PAFRUIT,9);paWith(h,.3,()=>give("pafruit",im),(t,w)=>{const p=paSpot(h,q,c,6);for(let i=0;i<9;i++){const a=i*2.4,r=i?.7+.24*i:0,d=(i%3)*.03,k=paOne((t-d)/(w-d)),o=paOne((t-w)/.3),y=7*(1-k*k)+.25+1.5*o*(1-o)*2;paPut(im,i,p.x+sin(a)*r*(1+o*.4),y,p.z+cos(a)*r*(1+o*.4),t*5+i,i,0,1.7*(1-o*.9)*Math.min(1,t*8))}im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab,c){const p=paSpot(h,q,c,6),r=3*area(h);sfx("ingredient",{pitch:.8});sfx("slam",{pitch:1.2});fx("explode",p.x,p.z,r,{school:"verdant",dur:.45});fx("ring",p.x,p.z,r,{school:"radiant",dur:.32});light(p.x,1.6,p.z,"radiant",36,.3,9);if(paBlow(h,C.circle("hero",p.x,p.z,r),270*c.power,ab,{knock:5,heavy:true,from:p,sfx:"hitHeavy"}))C.heal(h,h,6,{ability:ab})}}),
 "4H":paMove("Harvest Moon",4,.42,1.05,1.25,"heavy2",{range:4.6,lunge:4,gap:2.2,arc:4,desc:`A new moon swings like an axe: ${num(460)} damage in a wide arc.`,
  start(h){sfx("moon",{pitch:.6});sfx("swingHeavy",{pitch:.75});gather(h,"rime",.42);const m=solid("pasickle",PASICKLE),k=area(h);
    paWith(h,.3,()=>give("pasickle",m),(t,w)=>{const u=paOne((t-w+.13)/.2),o=paOne((t-w-.1)/.2),g=paEase(paOne(t/(w*.6))),a=h.face+lerp(-2.1,1.7,u*u*(3-2*u)),d=1.5+.7*sin(u*PI);m.position.set(h.x+sin(a)*d*k,lerp(2.7,1,Math.min(1,u*2.2)),h.z+cos(a)*d*k);m.rotation.set(lerp(-.7,0,u),a,0);m.scale.setScalar(Math.max(.01,3.3*k*g*(1-o)))})},
  use(h,q,ab,c){const len=5.4*area(h);sfx("slam");for(const i of[0,1])fx("slash",h.x,h.z,q.ang,{school:i?"radiant":"rime",len:len-i*.9,arc:3.7,y:1+i*.2,dir:1,heavy:!i});light(h.x+q.dx*3,1.6,h.z+q.dz*3,"rime",50,.35,11);paBlow(h,paFront(h,q,3.6,5.4),460*c.power,ab,{knock:14,heavy:true,sfx:["moon","hitHeavy"]})}})
},arts:{
 LH2H:paMove("The Crystal Cup",5,.72,1.16,1.38,"throw",{range:9,lunge:0,desc:`The cup from the feast. It slips again: ${num(950)} damage.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.1);sfx("glassShot",{pitch:.7});const p=paSpot(h,q,c,8),m=solid("pacup",PACUP);fx("ring",p.x,p.z,4.4*area(h),{school:"glass",dur:.7});
    paWith(h,0,()=>give("pacup",m),(t,w)=>{const g=paSpot(h,q,c,8),k=paOne(t/w),y=k<.4?8.2+.5*sin(t*9):8.2*(1-Math.pow((k-.4)/.6,2.2));m.position.set(g.x,y,g.z);m.rotation.set(.5*sin(t*4)*(1-k)+.55*k,t*3,.25);m.scale.setScalar(3*area(h)*paEase(paOne(t/.18)))})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=4.6*area(h),x=p.x,z=p.z,im=paMany("pashard","pashard",PASHARD,22);sfx("glassBreak",{pitch:.7,vol:1.3});sfx("slam",{pitch:.8});sfx("gong",{pitch:1.4,vol:.7});
    prop({dur:.8,drop(){give("pashard",im)},update(dt,o){for(let i=0;i<22;i++){const a=i*2.4,v=3+((i*7)%6)*1.1,q0=o.t,y=1+(5+((i*5)%4)*1.4)*q0-9.5*q0*q0;paPut(im,i,x+sin(a)*(.6+v*q0),Math.max(.08,y),z+cos(a)*(.6+v*q0),q0*(6+i%5)+i,i,q0*7,(1.1+.5*(i%3))*Math.min(1,(.8-q0)*4))}im.instanceMatrix.needsUpdate=true}});
    fx("explode",x,z,r,{school:"glass",dur:.6});fx("explode",x,z,r*.6,{school:"rime",dur:.4});fx("column",x,z,{school:"glass",dur:.5,r:1.4});light(x,2.4,z,"glass",80,.5,14);paBlow(h,C.circle("hero",x,z,r),950,ab,{knock:14,heavy:true,from:p,sfx:"hitHeavy"})}}),
 HL3H:paMove("The Ferry of Nine Skulls",5,.34,1.12,1.3,"burstout",{range:9,lunge:0,bat:false,desc:`Nine skulls and a gourd once made a boat. It runs them all over: ${num(900)} damage.\nAll your skulls wake.`,
  start(h){h.inv=Math.max(h.inv,h.formHit+.7);sfx("bone",{pitch:.6});sfx("water",{pitch:.8});const m=solid("paraft",PARAFT);let tk=0;
    paWith(h,.62,()=>give("paraft",m),(t,w,dt)=>{const k=paEase(paOne(t/(w*.8))),o=paOne((t-w-.44)/.18),a=h.face;m.position.set(h.x,h.y*.3+.12-1.2*(1-k)-1.4*o,h.z);m.rotation.set(-.12*(t>w?1:0),a,.05*sin(t*18));m.scale.setScalar(1.25*k+.01);if(t>w&&t<w+.45&&(tk-=dt)<=0){tk=.03;fx("burst",h.x-sin(a)*1.6,.4,h.z-cos(a)*1.6,{school:"rime",n:10,speed:6,size:.24,up:4});fx("ground",h.x,h.z,1.7,{school:"rime",dur:4})}})},
  use(h,q,ab,c){const met=[],d=(c.target?NB.clamp(q.dist+3.6,5.5,11.5):9)*1;sfx("wave",{pitch:1.2});sfx("bone",{pitch:.7,vol:1.2});fx("trail",h,{school:"rime",dur:.5});
    travel(h,h.x+q.dx*d,h.z+q.dz*d,.44,{hop:.35,step(){const l=C.circle("hero",h.x,h.z,2.2*area(h)).filter(e=>!met.includes(e));if(!l.length)return;const first=!met.length;met.push(...l);sfx("bone",{pitch:.55,vol:1.3});for(const e of l)fx("burst",e.x,1.1,e.z,{school:"rime",n:16,speed:8,size:.26,up:4});paBlow(h,l,900,ab,{kind:first?undefined:"second",knock:18,heavy:true,sfx:["hitHeavy","water"]})},done(){wake(h,PA.skulls);h.lock=.3;fx("ring",h.x,h.z,2.6,{school:"rime",dur:.35})}})}}),
 LLH4L:paMove("Swords of the Seventh Day",5,.78,1.18,1.36,"channel",{range:9,lunge:0,desc:`Every seventh day heaven sent swords after him. Now they are yours: ${num(1050)} damage.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.1);sfx("moon",{pitch:1.2});sfx("stab",{pitch:.7});paSpot(h,q,c,8);const N=14,im=paMany("pasword","pasword",PASWORD,N),R=4.2*area(h);let tk=0;
    paWith(h,.34,()=>give("pasword",im),(t,w,dt)=>{const p=paSpot(h,q,c,8),f=paOne((t-w+.14)/.14),o=paOne((t-w-.1)/.24);for(let i=0;i<N;i++){const a=i/N*TAU+t*(1-f)*1.4,on=paOne((t-i*.03)*9),r=lerp(R,.75+.3*(i%3),f*f),y=lerp(4.6+.5*(i%2),.75,f*f);paPut(im,i,p.x+sin(a)*r,y,p.z+cos(a)*r,lerp(.75,.85,f),a+PI,0,1.45*on*(1-o))}im.instanceMatrix.needsUpdate=true;if((tk-=dt)<=0&&t<w-.2){tk=.12;light(p.x,4,p.z,"radiant",18,.2,9)}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=4.2*area(h);sfx("gong",{pitch:1.2});sfx("slam",{pitch:1.1});for(let i=0;i<5;i++){const a=i*1.257;fx("beam",p.x+sin(a)*3.4,4,p.z+cos(a)*3.4,p.x,.6,p.z,{school:"radiant",w:.35,dur:.2})}fx("explode",p.x,p.z,r,{school:"radiant",dur:.6});light(p.x,2.4,p.z,"radiant",80,.5,14);paBlow(h,C.circle("hero",p.x,p.z,r),1050,ab,{knock:8,heavy:true,from:p,sfx:"hitHeavy"})}})
}};
/* ================================================================ ROGUE: Lady White Bone ================================================================ */
/* grudge: how many points she can count, what one adds to a heavy blow. Heavy blows are written without any grudge */
const RO={max:5,more:.2,L:26,LLL:17,LLLL:100,H:100,HH:114,HHH:200,LH:114,LLH:122,LLLH:195,F2H:260,F3H:250,F4H:260,per:10,ult:2400};
const taint=(h,e,n)=>{if(!e.alive||!(n>0))return;const k=NB.rank("rp13");/* the recipe of the build: twice as much, and more fits in */if(k&&NB.chance([0,.4,.6,.8][k]))n*=2;C.status(e,"venom",{stacks:n,src:h,power:.75,maxStacks:k>2?12:0})};
const tainted=e=>{const s=C.has(e,"venom");return s?s.stacks:0};
const maiden=h=>C.has(h,"ro_maid")?.2:0;
/* the first blow out of hiding shows her again. Nobody saw it coming: it is always a critical one */
function ambush(h){if(!C.has(h,"veil"))return 0;C.cleanse(h,"veil");h.vars.ambT=NB.time+.75;sfx("bone",{pitch:.7});light(h.x,1.2,h.z,"hollow",40,.25,8);papers(12,h.x,h.z,{speed:6,dur:.6});NB.hitstop(.05);return 9}
/* a heavy blow after light ones wears the face it is named for, and the face leaves a gift */
function nextFace(h,i){
  const m=solid("face"+i,FACE[i]);sfx("paper",{pitch:1+i*.12});
  prop({dur:1,drop(){give("face"+i,m)},update(dt,o){const k=Math.min(1,o.t*7),out=Math.max(0,o.t-.78)/.22;m.position.set(h.x+cos(h.face)*1.5,h.y+2.75+.25*k+out*.5,h.z-sin(h.face)*1.5);m.rotation.set(-.55,sin(o.t*4)*.25,0);m.scale.setScalar(Math.max(.01,1.35*k*(1-out)))}});
  papers(4,h.x,h.z,{speed:2.4,dur:.6,y:1.6});const v=h.vars;
  if(i===0)C.status(h,"ro_maid",{dur:3,src:h});else if(i===1){if(v.granT<NB.time){v.granT=NB.time+5;C.status(h,"ro_gran",{dur:2.5,src:h})}}else{C.heal(h,h,4);C.gain(8)}
}
/* ---- she keeps count: every light cut is one more hairpin in the fan behind her head ---- */
function grudge(h,n){const v=h.vars,a=v.grudge;v.grudge=Math.min(RO.max,a+n);if(v.grudge<=a)return;sfx("tock",{pitch:.9+.12*v.grudge,vol:.5});if(v.grudge>=RO.max){sfx("bellSmall",{pitch:1.25,vol:.8});fx("ring",h.x,h.z,1.5,{school:"hollow",dur:.3});light(h.x,1.8,h.z,"hollow",26,.3,6)}}
/* a heavy blow that kills: every pin is back in the fan, her feet are free, and the next heavy blow starts behind somebody else. Each kill in a row rings a step higher */
const ROSTEP=[0,2,4,7,9,12,14,16];
function spree(h){
  const v=h.vars;if(v.spT===NB.time)return;v.spT=NB.time;v.spN=NB.time-(v.spAt??-9)<5?Math.min(7,(v.spN||0)+1):0;v.spAt=NB.time;const p=Math.pow(2,ROSTEP[v.spN]/12);
  v.grudge=RO.max;v.flyT=0;h.dashN=Math.max(h.dashN,1);h.inv=Math.max(h.inv,.3);h.formNext=Math.min(h.formNext,h.formT+.1);h.str="";
  sfx("bellSmall",{pitch:1.1*p,vol:.9});for(let i=0;i<4;i++)C.after(.03+i*.035,()=>sfx("tock",{pitch:(.9+.12*i)*p,vol:.4}));
  fx("ring",h.x,h.z,2.1,{school:"hollow",dur:.32});fx("aura",h,{school:"hollow",dur:.35,r:1});papers(8,h.x,h.z,{speed:3.5,dur:.6,y:1.4});light(h.x,1.8,h.z,"hollow",34,.3,7)}
function roFan(h){
  const v=h.vars,N=RO.max,sz=new Float32Array(N),im=paMany("rofan","ropin",ROPIN,N);let was=0,tk=0;
  v.fan=prop({dur:1e9,drop(){give("rofan",im);v.fan=null},update(dt){if(!h.alive)return false;const n=v.flyT>NB.time?0:v.grudge,full=n>=N;if(n>was)for(let i=was;i<n;i++)sz[i]=1.05;was=n;let on=false;
    for(let i=0;i<N;i++){sz[i]=i<n?NB.damp(sz[i],full?.62:.54,11,dt):NB.damp(sz[i],0,30,dt);if(sz[i]>.02)on=true;const b=(i-2)*.47;q1.setFromEuler(se.set(-.5,0,-b+(full?.03*sin(NB.time*30+i*2):0),"YXZ"));v2.set(0,.34,0).applyQuaternion(q1);m4.compose(v1.set(h.x+v2.x,h.y+1.78+v2.y,h.z-.12+v2.z),q1,vs.setScalar(Math.max(.001,sz[i])));im.setMatrixAt(i,m4)}
    im.visible=on;if(on)im.instanceMatrix.needsUpdate=true;if(full&&(tk-=dt)<=0){tk=.13;const b=(NB.irand(0,4)-2)*.47;fx("burst",h.x+sin(b)*1.3,h.y+1.8+cos(b)*1.1,h.z-.6*cos(b),{school:"hollow",n:2,speed:.6,size:.13,up:1.6})}}});
}
/* and on a heavy blow all of them fly */
function roPins(h,q,c,n){
  const v=h.vars,t=c.target;if(!n||!t)return;v.flyT=NB.time+h.formHit+.05;const im=paMany("rofan","ropin",ROPIN,n),x0=h.x,z0=h.z,p={x:t.x,z:t.z},w=h.formHit;im.visible=true;
  paWith(h,.12,()=>give("rofan",im),(T,w)=>{if(t.alive&&T<w){p.x=t.x;p.z=t.z}const o=paOne((T-w)/.12);for(let i=0;i<n;i++){const b=(i-(n-1)/2)*.5,k=paOne((T-i*.012)/(w-.04)),u=k*k*k,sx=x0+sin(b)*1.7,sz0=z0-1,x=lerp(sx,p.x+sin(b*2)*.25,u),z=lerp(sz0,p.z,u),y=lerp(1.9+cos(b)*1.1,1.1,u);
    v2.set(p.x-x,1.1-y,p.z-z);const L=v2.length();if(L>.05)q2.setFromUnitVectors(vs.set(0,-1,0),v2.multiplyScalar(1/L));q1.setFromEuler(se.set(-.5,0,-b,"YXZ")).slerp(q2,Math.min(1,k*2.2));m4.compose(v1.set(x,y,z),q1,vs.setScalar(.62*(1-o)+.001));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true});
}
/* ribs of the ridge: they rise in a ring and close on every beat */
function ridge(h,r,beats){
  const N=16,x=h.x,z=h.z,im=take("ribs",()=>{const o=new T.InstancedMesh(geo("rib",RIB),mat(),N);o.frustumCulled=false;o.castShadow=true;return o});im.count=N;
  prop({dur:2.1,drop(){give("ribs",im)},update(dt,o){const t=o.t,up=Math.min(1,t/.3),e=1-(1-up)*(1-up),out=Math.max(0,t-1.75)/.35;let grip=0;for(const b of beats){const d=t-b;if(d>-.16&&d<.34)grip=d<0?(d+.16)/.16:1-d/.34}
    for(let i=0;i<N;i++){const a=i/N*TAU+.1,q=r*(.98-.3*grip),big=i%2?1.12:.92;m4.compose(v1.set(x+sin(a)*q,-3.4*(1-e)-3.6*out,z+cos(a)*q),q1.setFromEuler(se.set(.12+.42*grip,a+PI,0,"YXZ")),vs.setScalar(big*r/6.5));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true}});
}
NB.classes.rogue={
  id:"rogue",melee:true,name:"Rogue",trade:"Demon of White Tiger Ridge",heroName:"Lady White Bone",title:"Struck Down Three Times",role:"Close range. Counts with light cuts, pays back with one heavy blow",difficulty:3,color:"#d8c9e6",
  blurb:"The monkey hit her three times, in three disguises. She left a body each time and kept the grudge. Now she walks west behind them.",
  hp:240,speed:6.7,
  resource:{name:"Composure",color:"#cdb9e4",max:100,start:100,regen:11,desc:"Fuels skills. Fills fast, all by itself."},
  passive:{name:"She Keeps Count",icon:{glyph:"bone",school:"hollow"},desc:`Every light cut adds a point of grudge, up to ${RO.max}.\nA heavy blow spends them all: ${RO.more*100}% more damage for each.\nWith all ${RO.max} it is always critical, and her blades are 30% faster for 4 seconds.\nIf it kills, all ${RO.max} come back at once.`},
  pips:{name:"Grudge",max:RO.max,color:"#d9b8ff",glyph:"bone",desc:"Light cuts add points, heavy blows spend them. Hidden arts fill them all.",get:h=>h.vars.grudge||0},
  dash:{dist:5.2,time:.18,cd:.95,desc:"Foes you dash through are poisoned.",onDash(h){land(h);h.vars.grazed=[];sfx("paper",{pitch:1.3,vol:.6});fx("trail",h,{school:"hollow",dur:.22});papers(6,h.x,h.z,{speed:2.5,dur:.7})}},
  init(h){begin(h,()=>({grazed:[],granT:0,grudge:h.vars.grudge||0,fin:1,flyT:0}));NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("preDamage",e=>{if(e.tgt!==h||!e.src||e.kind==="dot"||!C.has(h,"ro_gran"))return;e.cancel=true;C.cleanse(h,"ro_gran");h.inv=Math.max(h.inv,.35);sfx("paper",{pitch:.8});sfx("dodge");papers(14,h.x,h.z,{speed:5,dur:.8});fx("burst",h.x,1,h.z,{school:"hollow",n:12,speed:4,size:.2,up:2})})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);if(!v.fan&&v.grudge>0)roFan(h);
    if(h.dashT>0)for(const e of C.circle("hero",h.x,h.z,.8))if(!v.grazed.includes(e)){v.grazed.push(e);taint(h,e,1);fx("burst",e.x,1.1,e.z,{school:"hollow",n:5,speed:2.5,size:.14,up:1})}},
  glow:(h,s)=>s===1&&h.vars.grudge>=RO.max,
  abilities:[
   {id:"ro_blades",name:"Two Thin Blades",icon:{glyph:"twinblade",school:"hollow"},school:"steel",range:2.4,cd:0,combo:3,move:.6,lock:.36,wind:.09,anim:"attack1",
    desc:`Very fast cuts for about ${num(RO.L)} that poison. The fourth hits for ${num(RO.LLLL)}.\nEach adds a point of grudge.`},
   {id:"ro_heavy",name:"Three Faces, One Knife",icon:{glyph:"mask",school:"hollow"},school:"hollow",range:3,cd:0,lock:.8,wind:.24,anim:"attack3",
    desc:`Vanish and stab a foe in the back for ${num(RO.H)}.\nHeavy blows deal ${RO.more*100}% more for each point of grudge.`},
   {id:"ro_body",name:"Leave a Body Behind",icon:{glyph:"cloak",school:"hollow"},school:"hollow",range:8,cd:11,cost:30,lock:.12,move:1,anim:"release",
    desc:`Vanish. Your next blow comes from behind and is always critical.\nThe body you leave draws foes and bursts for ${num(220)}.`,
    use(h,aim,ab){const x=h.x,z=h.z,r=3.4*area(h),sure=isTrue(h,ab);sfx("stealth");sfx("paper",{pitch:.8});fx("burst",x,1,z,{school:"hollow",n:18,speed:4,size:.26,up:2});papers(12,x,z,{speed:4,dur:1});h.inv=Math.max(h.inv,.25);
      const body=h.vars.body=C.minion({name:"A Body",x,z,face:h.face,hp:45,maxHp:45,speed:0,fixed:true,ghost:true,r:.45,mass:20,dur:2.5,sway:.09,model:figure("gown",GOWN),onDeath(e){sfx("paper",{pitch:.7});sfx("bone",{pitch:.7});fx("explode",e.x,e.z,r,{school:"hollow",dur:.4});light(e.x,1.3,e.z,"hollow",45,.35,9);papers(28,e.x,e.z,{speed:8,dur:1});
        hit(h,C.circle("hero",e.x,e.z,r),220,ab,{sure,knock:8,from:e,heavy:true,stop:.05,shake:.3,sfx:"hitHeavy",each:f=>taint(h,f,2)});e.model.root.visible=false}});
      C.status(h,"veil",{dur:2.5,src:h});C.status(h,"swift",{dur:1.2,src:h});for(const e of C.circle("hero",x,z,8))if(!e.boss)C.taunt(e,body,2.4)}},
   {id:"ro_gust",name:"Scatter Like Paper",icon:{glyph:"butterfly",school:"hollow"},school:"hollow",range:6.5,cd:6,charges:2,cost:30,lock:.26,move:0,interrupt:true,anim:"dash",
    desc:`Fly through foes for ${num(40)}, then their cuts open for ${num(210)}.\nInterrupts them, and the next hit misses you.`,
    use(h,aim,ab){const q=aim.dist<2.5?{x:h.x+aim.dx*2.5,z:h.z+aim.dz*2.5}:aim.clamp(6.5*area(h)),met=[],sure=isTrue(h,ab);sfx("paper");sfx("dash",{pitch:1.4,vol:.6});papers(18,h.x,h.z,{ref:h,r:1,dur:.4,y:1.1});fx("trail",h,{school:"hollow",dur:.3});
      const cut=()=>{const l=C.circle("hero",h.x,h.z,1.1).filter(e=>!met.includes(e));if(l.length){met.push(...l);hit(h,l,40,ab,{kind:"second",sure,interrupt:true,stop:.02,shake:.18,sfx:["stab","paper"],crit:maiden(h),each:e=>taint(h,e,2)})}};
      travel(h,q.x,q.z,.24,{hide:true,step:cut,done(){C.status(h,"ro_gran",{dur:2.5,src:h});papers(10,h.x,h.z,{speed:4,dur:.6});h.face=met.length?NB.ang(h,met[met.length-1]):aim.ang;beat2(h,met,.14,210,ab,{kind:"",sure,stop:.045,shake:.28,crit:maiden(h),sfx:["bone","hitHeavy"],at(l){for(const e of l)fx("slash",e.x,e.z,h.face+1.2,{school:"hollow",len:1.5,arc:1.6,heavy:true})}})}})}},
   {id:"ro_money",name:"Money for the Dead",icon:{glyph:"butterfly",school:"radiant"},school:"hollow",range:8,cd:13,cost:45,lock:.44,wind:.2,move:.5,
    desc:`Throw paper butterflies for ${num(180)} damage.\nThey hunt foes for 6 seconds: ${num(20)} a second and poison.`,
    anim:h=>{sfx("paper",{pitch:.8});gather(h,"hollow",.2);return"throw"},
    use(h,aim,ab){const p=aim.clamp(8),d={x:p.x,z:p.z,alive:true},r=2.7*area(h);let k=0;sfx("gust",{pitch:1.3,vol:.6});papers(38,p.x,p.z,{ref:d,r,dur:6.4,y:1.2,spread:1.2});fx("ring",p.x,p.z,r,{school:"hollow",dur:.4});fx("explode",p.x,p.z,r*.8,{school:"hollow",dur:.35});
      hit(h,C.circle("hero",p.x,p.z,r),180,ab,{heavy:true,stop:.04,shake:.2,sfx:"paper",each:e=>taint(h,e,1)});
      C.zone({src:h,x:p.x,z:p.z,r,dur:6,every:1,tk:.4,school:"hollow",visual:"storm",follow:d,onTick(l){k++;for(const e of l){C.damage(h,e,20,{school:"hollow",ability:ab,kind:"dot"});taint(h,e,1)}if(l.length&&k%2===0)sfx("paper",{vol:.3,pitch:1.2})}});
      prop({dur:6,update(){const dt=NB.dt,t=C.nearest("hero",d.x,d.z,14);if(t&&NB.dist(t,d)>.3){const a=NB.ang(d,t),s=Math.min(5.4*dt,NB.dist(t,d));d.x+=sin(a)*s;d.z+=cos(a)*s}}})}},
   {id:"ro_ridge",name:"What the Ridge Is Made Of",icon:{glyph:"skull",school:"hollow"},school:"hollow",range:6.5,ult:true,cd:1,lock:1.4,move:.1,anim:pose("victory",1.55),
    desc:`Giant ribs close three times on all nearby foes, then everything breaks:\n${num(RO.ult)} damage, and ${num(50)} more for each poison on a foe.`,
    use(h,aim,ab){const B=[.4,.85,1.3],r=6.5*area(h),x=h.x,z=h.z;sfx("ult");sfx("bone",{pitch:.5,vol:1.2});h.inv=Math.max(h.inv,1.75);ridge(h,r,B);fx("ground",x,z,r,{school:"steel",dur:5});shake(.4);papers(26,x,z,{ref:h,r:5,dur:1.9,y:1.6,spread:4});
      B.forEach((t,i)=>C.after(t,()=>{if(!h.alive)return;sfx("bone",{pitch:.8-i*.08,vol:1.2});sfx("slam",{pitch:1.1-i*.1});fx("ring",x,z,r,{school:"hollow",dur:.35,fill:true});light(x,3,z,"hollow",22+i*6,.3,14);
        for(const e of C.circle("hero",x,z,r+1))haul(e,x,z,2.4,.3);hit(h,C.circle("hero",x,z,r),60,ab,{heavy:true,stop:.05+i*.012,shake:.45,sfx:"hitHeavy",each:e=>taint(h,e,2)})}));
      C.after(1.68,()=>{if(!h.alive)return;sfx("bone",{pitch:.6,vol:1.3});const l=C.circle("hero",x,z,r+1),cn=l.map(tainted);fx("explode",x,z,r*.7,{school:"hollow",dur:.6});l.forEach(e=>{C.cleanse(e,"venom");fx("explode",e.x,e.z,1.5,{school:"hollow",dur:.45})});hit(h,l,e=>RO.ult+50*cn[l.indexOf(e)],ab,{heavy:true,stop:.09,shake:.8,sfx:"hitHeavy"});grudge(h,RO.max)})}}
  ]};

/* ======== her props ======== */
/* the maiden's basket: she said it was rice */
const ROBASKET=()=>[[new T.LatheGeometry([[0,0],[.42,.02],[.58,.22],[.64,.5],[.68,.52],[.68,.44],[.6,.18]].map(p=>new T.Vector2(...p)),18),"#b88a4c"],[tor(.67,.05,5,22),"#7d5628",{p:[0,.5,0],r:[PI/2,0,0]}],[tor(.6,.04,5,20,PI),"#7d5628",{p:[0,.5,0]}],[sph(.55,12,7),"#fff8e6",{p:[0,.42,0],s:[1,.34,1],glow:.4}],...[[.2,.62,.1],[-.24,.6,-.06],[.02,.64,-.26]].map(([x,y,z])=>[sph(.13,8,6),"#7fae5a",{p:[x,y,z],s:[1.1,.8,1],glow:.2}]),[box(.5,.03,.5),RED,{p:[.3,.5,.42],r:[.5,.5,.2]}]];
/* the grandmother's cane, along +z */
const ROCANE=()=>{const P=[[0,0,.3],[.1,.03,1.1],[-.08,0,1.9],[.1,.02,2.7],[-.02,.02,3.4]],l=[];for(let i=0;i<4;i++)l.push(seg(P[i],P[i+1],.11-.008*i,.1-.008*i,i%2?"#8a5f36":"#a06f3e"),[sph(.13,7,6),"#6d4826",{p:P[i+1]}]);l.push([tor(.34,.085,6,14,4.2),"#a06f3e",{p:[-.02,.02,3.72],r:[PI/2,0,-1.9]}],[sph(.2,9,7),"#d97a3a",{p:[.18,-.16,3.1],s:[1,1.15,1],glow:.2}],[sph(.13,8,6),"#d97a3a",{p:[.18,.04,3.1],glow:.2}]);return l};
/* one bead of the grandfather's string */
const ROBEAD=()=>[[sph(.3,11,9),"#8a3b22",{glow:.35}],[tor(.17,.045,5,12),GOLD,{r:[0,PI/2,0],p:[.22,0,0],glow:.8}],[tor(.17,.045,5,12),GOLD,{r:[0,PI/2,0],p:[-.22,0,0],glow:.8}]];
/* a hairpin of bone, point down */
const ROPIN=()=>[[cone(.12,2.4,7),"#f3ead4",{p:[0,1.2,0],r:[PI,0,0],glow:.35}],[sph(.2,9,7),RED,{p:[0,2.5,0],glow:.5}],[tor(.17,.045,5,12),GOLD,{p:[0,2.32,0],r:[PI/2,0,0],glow:.5}],[sph(.08,7,5),"#bfe0d8",{p:[.24,2.42,0],glow:.5}],[sph(.06,6,5),"#bfe0d8",{p:[.3,2.24,0],glow:.5}]];
/* the coffin stands open, its lid comes from the front (+z) */
const ROCOFFIN=()=>[[box(1.9,3.3,.16),"#4a1f1a",{p:[0,1.65,-.5]}],...[-1,1].flatMap(q=>[[box(.16,3.3,1),"#6b2a20",{p:[q*.95,1.65,0]}],[box(.06,3.1,.08),GOLD,{p:[q*.95,1.65,.52],glow:.3}]]),[box(2.06,.16,1.06),"#6b2a20",{p:[0,.08,0]}],[box(2.2,.2,1.2),"#6b2a20",{p:[0,3.36,0],r:[-.06,0,0]}],[box(2.3,.08,1.3),GOLD,{p:[0,3.5,0],r:[-.06,0,0],glow:.3}],[box(1.5,2.9,.04),"#1a1016",{p:[0,1.65,-.4]}]];
const ROLID=()=>[[box(2.1,3.4,.2),"#7a3024",{p:[0,1.7,0]}],[box(1.8,3.1,.06),"#5a231b",{p:[0,1.7,.11]}],[tor(.42,.07,5,22),GOLD,{p:[0,2.2,.16],glow:.5}],[box(.1,.6,.06),GOLD,{p:[0,2.2,.16],glow:.5}],[box(.6,.1,.06),GOLD,{p:[0,2.2,.16],glow:.5}],[box(.5,1.2,.05),"#f0d27a",{p:[0,.95,.16],r:[0,0,.05],glow:.4}],[box(.06,.8,.06),RED,{p:[0,.95,.19],r:[0,0,.05],glow:.6}]];
/* a white tiger with no skin on, in the middle of its leap, nose to +z */
const ROTIGER=()=>{const W="#f7f0e0",D="#d9cbb0",l=[],S=[[0,1.05,-1.3],[0,1.22,-.7],[0,1.25,0],[0,1.3,.6],[0,1.52,1.1]];for(let i=0;i<4;i++)l.push(seg(S[i],S[i+1],.13,.13,W,{glow:.3}));for(let i=0;i<13;i++)l.push([cone(.09,.3,4),i%2?INK:W,{p:[0,1.3+.02*i+(i>9?.05*(i-9):0),-1.2+i*.17],r:[-.5,0,0],glow:.2}]);
  for(let i=0;i<6;i++)l.push([tor(.4-.03*Math.abs(i-3),.05,5,14,PI*1.55),i%2?D:W,{p:[0,.92,-.5+i*.22],r:[0,0,-PI*.275+PI],s:[.8,1,1],glow:.3}]);
  /* skull, jaws, ears */
  l.push([sph(.4,12,9),W,{p:[0,1.72,1.45],s:[.95,.85,1.05],glow:.35}],[box(.42,.24,.5),W,{p:[0,1.62,1.88],glow:.35}],[box(.36,.12,.56),D,{p:[0,1.22,1.72],r:[.55,0,0],glow:.3}],[sph(.08,6,5),INK,{p:[0,1.72,2.14]}]);
  for(const q of[-1,1]){l.push([sph(.12,8,6),INK,{p:[q*.18,1.8,1.76]}],[sph(.07,7,5),"#c79bff",{p:[q*.18,1.8,1.84],glow:3}],[cone(.055,.32,5),"#fffaf0",{p:[q*.14,1.4,2.06],r:[PI,0,0],glow:.6}],[cone(.045,.24,5),"#fffaf0",{p:[q*.12,1.26,1.98],glow:.6}],[cone(.12,.24,5),W,{p:[q*.27,2.08,1.3],r:[-.2,0,-q*.3],glow:.3}],[box(.24,.05,.05),INK,{p:[q*.18,2.0,1.6],r:[0,0,q*.5]}]);
    for(const[z,a,b,c]of[[.75,1.05,.62,1.0],[-1.15,-1.75,.7,-2.4]]){const o=q*.34;l.push(seg([o*.6,1.1,z],[o,b,a],.11,.08,W,{glow:.3}),seg([o,b,a],[o,.55,z+(c-z)*1.05+(z>0?.5:0)],.08,.06,D,{glow:.3}));const f=[o,.5,z+(c-z)*1.05+(z>0?.58:0)];l.push([sph(.14,8,6),W,{p:f,s:[1,.6,1.3],glow:.3}]);for(const t of[-.09,0,.09])l.push([cone(.03,.2,4),"#fffaf0",{p:[f[0]+t,f[1]-.03,f[2]+.2],r:[1.7,0,0],glow:.7}])}}
  for(let i=0;i<6;i++)l.push(seg([.05*sin(i),1.05+.12*i,-1.3-.22*i],[.05*sin(i+1),1.05+.12*(i+1),-1.3-.22*(i+1)],.07-.007*i,.065-.007*i,i%2?INK:W,{glow:.25}));return l};
const ROTHREAD=()=>[[cyl(.045,.045,1,5),"#ff3b2e",{p:[0,0,.5],r:[PI/2,0,0],glow:1.6,grad:0}]];
const ROWING=(shape,sx,col,y,k)=>[[new T.ShapeGeometry(shape,8),"#241b2e",{p:[-.012*sx,y-.012,0],r:[PI/2,0,0],s:[sx*k*1.09,1.1*k,1],grad:0}],[new T.ShapeGeometry(shape,8),col,{p:[0,y,0],r:[PI/2,0,0],s:[sx*k,k,1],glow:.12,grad:0}]];
const ROMOTH=()=>[...[-1,1].flatMap(q=>[...ROWING(HIND(),q,"#9c86c4",0,1.15),...ROWING(FORE(),q,"#efe2f6",.03,1.1),...[[.2,.12,.045],[.36,.2,.03],[.16,-.14,.035]].map(([x,z,r])=>[new T.CircleGeometry(r,12),RED,{p:[x*q,.05,z],r:[-PI/2,0,0],glow:.5,grad:0}])]),[new T.CapsuleGeometry(.035,.3,3,7),INK,{p:[0,.03,0],r:[PI/2,0,0]}],[sph(.045,7,6),RED,{p:[0,.05,.2],glow:.6}],...[-1,1].map(q=>seg([0,.05,.2],[q*.1,.12,.36],.008,.005,INK))];

/* out of sight, and behind the foe in the same breath, or beside it when there is a wall. Returns the new direction */
const ROSIDE=[0,.8,-.8,1.6,-1.6,2.4,-2.4,PI];
function roBehind(h,t,ang,far=1){const d=t.r+far;papers(5,h.x,h.z,{speed:3,dur:.6});h.rush=null;for(const w of ROSIDE){const x=t.x+sin(ang+w)*d,z=t.z+cos(ang+w)*d,p=spot(x,z,h.r);if(Math.hypot(p.x-x,p.z-z)<.5){h.x=p.x;h.z=p.z;papers(4,h.x,h.z,{speed:2,dur:.5});break}}return h.face=NB.ang(h,t)}
/* while a blow rushes she is only paper */
function roHide(h){if(!h.rush)return;const t0=h.rush.wait;let tk=0;paWith(h,.01,()=>{if(h.model)h.model.root.visible=true},(t,w,dt)=>{h.model.root.visible=t<t0||t>=w-.01;if(t>=t0&&(tk-=dt)<=0){tk=.035;papers(2,h.x,h.z,{speed:1.6,dur:.5,y:1.1,size:1.2})}})}
/* a gown nobody wears any more, for the length of a blow */
const roGown=(put,x,y,z,ry,s)=>{put.position.set(x,y,z);put.rotation.set(0,ry,0);put.scale.setScalar(s)};
/* a body left behind that bursts by itself */
function roBody(h,x,z,face,sec,dmg,r,ab,o={}){const m=solid("gown",GOWN);prop({dur:sec,drop(){give("gown",m)},update(dt,q){const k=q.t/sec;m.position.set(x,0,z);m.rotation.set(.1*sin(q.t*20)*k,face,.14*sin(q.t*26)*k);m.scale.setScalar(1.05*Math.min(1,q.t*16)*(1+.22*k*k))}});
  C.after(sec,()=>{if(!h.alive)return;r*=area(h);sfx("bone",{pitch:.75});sfx("paper",{pitch:.7});fx("explode",x,z,r,{school:"hollow",dur:.4});papers(12,x,z,{speed:6,dur:.8});hit(h,C.circle("hero",x,z,r),dmg,ab,{kind:"second",knock:5,from:{x,z},heavy:true,sfx:"hitHeavy",each:e=>taint(h,e,2)})})}
/* one of her three faces answers a heavy blow after light ones */
const roFace=nextFace;
/* the body she left with Q: the three dead take it along */
const roTake=h=>{const b=h.vars.body;h.vars.body=null;if(!b||!b.alive||b.gone)return null;const p={x:b.x,z:b.z};C.remove(b);return p};
/* every cut poisons. Light ones add a point, heavy ones are worth all of them, and only a blow that lands spends them */
const roHit=(h,l,d,ab,o={})=>{const v=h.vars,big=ab.slot===1&&!v.art,each=o.each,n=hit(h,l,big?d*v.fin:d,ab,Object.assign({},o,{crit:(o.crit||0)+maiden(h),each(e,q){if(o.dose!==0)taint(h,e,o.dose||1);if(!ab.slot)fx("cut",e,h.face,v.cutN=(v.cutN||0)+1,ab.w>1?1.35:1);if(each)each(e,q)}}));
  if(n&&big&&l.some(t=>!t.alive&&t.team==="foe"))C.after(0,()=>{if(h.alive)spree(h)});
  if(n&&!o.kind){if(v.art)grudge(h,RO.max);else if(!ab.slot)grudge(h,o.pt||1);else if(v.grudge>0){const g=v.grudge,e=l[0];v.grudge=g>=RO.max&&NB.rank("rd13")>2?2:0;if(g>=RO.max&&e){C.status(h,"ro_fast",{src:h});fx("cut",e,h.face,1,2.3);fx("cut",e,h.face,2,2.3);NB.hitstop(.09);shake(.4);sfx("bone",{pitch:.55,vol:1.3});sfx("execute",{pitch:1.1,vol:.8});fx("explode",e.x,e.z,1.9,{school:"hollow",dur:.4});papers(12,e.x,e.z,{speed:7,dur:.7});light(e.x,1.6,e.z,"hollow",56,.35,10)}}}return n};
const roMove=(name,w,wind,chain,lock,anim,o)=>{const m=paMove(name,w,wind,chain,lock,anim,Object.assign({school:"hollow",move:.5},o)),u=m.use,s0=m.start;
  m.start=(h,q,ab,c)=>{const v=h.vars,t=c.target;/* out of hiding she is already behind you */if(t&&t.alive&&C.has(h,"veil")&&NB.dist(h,t)<9)q.ang=roBehind(h,t,NB.ang(h,t),1);if(s0)s0(h,q,ab,c);if(ab.slot===1&&w<5)roPins(h,q,c,v.grudge)};
  m.use=(h,q,ab,c)=>{const v=h.vars;c.sure=ambush(h);v.art=w>4;v.full=v.grudge>=RO.max;/* all points at once: an execution. Always critical, and it weighs what a finisher weighs */if(ab.slot===1&&!v.art){if(v.full)c.sure=9;ab.w=v.full?w>3?5:4:w;ab.grim=v.full}v.fin=1+(RO.more+[0,.06,.09,.12][NB.rank("rd13")])*v.grudge;u(h,q,ab,c)};return m};
const roFront=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));

NB.forms.rogue={moves:{
 L:roMove("Thin Cut",1,.09,.22,.36,"attack1",{school:"steel",range:2.5,lunge:2.8,desc:`A quick cut for ${num(RO.L)} damage. It poisons.`,
  start(){sfx("stab")},
  use(h,q,ab,c){fx("slash",h.x,h.z,q.ang+.2,{school:"steel",len:2.6*area(h),arc:1.6,y:1.05,dir:1});roHit(h,roFront(h,q,1.9,2.6),RO.L,ab,{crit:c.sure,knock:1.6,sfx:"stab"})}}),
 LL:roMove("The Other Hand",1,.09,.22,.36,"attack2",{range:2.5,lunge:2.8,desc:`The second blade: ${num(RO.L)} damage.`,
  start(){sfx("stab",{pitch:1.12})},
  use(h,q,ab,c){fx("slash",h.x,h.z,q.ang-.2,{school:"hollow",len:2.6*area(h),arc:1.6,y:1.25,dir:-1});roHit(h,roFront(h,q,1.9,2.6),RO.L,ab,{crit:c.sure,knock:1.6,sfx:"stab"})}}),
 LLL:roMove("Three Stitches",1,.09,.29,.42,"flurry",{school:"steel",range:2.9,lunge:2.8,arc:2,desc:`Three fast stabs for ${num(RO.LLL)} each.`,
  start(){sfx("stab",{pitch:1.25})},
  use(h,q,ab,c){[0,.1,.19].forEach((t,i)=>C.after(paT(h,t),()=>{if(!h.alive)return;const a=h.face+(i-1)*.16,L=3.2*area(h),o=(i-1)*.22,x=h.x+cos(a)*o,z=h.z-sin(a)*o,y=1+.18*(i%2);fx("beam",x+sin(a)*.6,y,z+cos(a)*.6,x+sin(a)*L,y,z+cos(a)*L,{school:i===1?"hollow":"steel",w:.16,dur:.1});roHit(h,C.line("hero",h.x,h.z,h.face,L,1.7),RO.LLL,ab,{crit:c.sure,knock:1,stop:0,kind:i?"second":undefined,dose:i?0:1,sfx:"stab"})}))}}),
 LLLL:roMove("Scissors",2,.17,.44,.64,"attack3",{range:2.6,lunge:2.8,desc:`Both blades close at once: ${num(RO.LLLL)} damage and two points of grudge.`,
  start(h){sfx("swing",{pitch:1.2})},
  use(h,q,ab,c){for(const s of[-1,1])fx("slash",h.x,h.z,q.ang+s*.55,{school:s>0?"hollow":"steel",len:3*area(h),arc:1.7,y:1.15+s*.12,dir:-s,heavy:true});const x=h.x+q.dx*2,z=h.z+q.dz*2;fx("burst",x,1.2,z,{school:"hollow",n:10,speed:7,size:.18,up:1});light(x,1.3,z,"hollow",18,.2,6);roHit(h,roFront(h,q,2.4,2.9),RO.LLLL,ab,{crit:c.sure,dose:2,pt:2,knock:6,heavy:true,sfx:["bone","hitHeavy"]})}}),

 H:roMove("Behind You",3,.24,.62,.8,"attack3",{range:3,lunge:7.6,gap:1,desc:`Vanish, and stab a foe up to 8 steps away in the back: ${num(RO.H)} damage.`,
  start(h){sfx("stealth",{pitch:1.3});sfx("swing",{pitch:1.3});if(h.rush){papers(8,h.x,h.z,{speed:3,dur:.7});fx("burst",h.x,1,h.z,{school:"hollow",n:8,speed:3,size:.2,up:1})}roHide(h)},
  use(h,q,ab,c){const t=c.target;let a=q.ang;if(t&&t.alive)a=roBehind(h,t,a,.95);else{h.kx+=q.dx*14;h.kz+=q.dz*14}q.ang=a;const s=sin(a),k=cos(a);sfx("bone",{pitch:.8});fx("slash",h.x,h.z,a,{school:"hollow",len:3*area(h),arc:2.3,y:1.1,dir:-1,heavy:true});fx("beam",h.x+s*.4,1.2,h.z+k*.4,h.x+s*3.4,1.1,h.z+k*3.4,{school:"steel",w:.3,dur:.14});light(h.x+s*1.5,1.2,h.z+k*1.5,"hollow",26,.22,7);roHit(h,roFront(h,q,2.3,3),RO.H,ab,{crit:c.sure,knock:4,heavy:true,sfx:["stab","hitHeavy"]})}}),
 HH:roMove("Ribs Come Up",3,.27,.68,.88,"heavy1",{range:5,lunge:2.4,gap:1.8,desc:`Ribs break out of the ground in a row: ${num(RO.HH)} damage.`,
  start(h){sfx("root",{pitch:1.2});fx("ground",h.x,h.z,1,{school:"hollow",dur:1.5})},
  use(h,q,ab,c){const k=area(h),L=6.4*k,x=h.x,z=h.z,a=q.ang,im=paMany("roribs","rib",RIB,7);sfx("bone",{pitch:.7,vol:1.2});sfx("slam",{pitch:1.3});prop({dur:.62,drop(){give("roribs",im)},update(dt,o){for(let i=0;i<7;i++){const d=(1.2+i*.82)*k,u=paEase(paOne((o.t-i*.022)/.07)),e=paOne((o.t-.36-i*.02)/.14),w=(i%2?.42:-.42);paPut(im,i,x+q.dx*d+q.dz*w,-2.5*(1-u)-2.6*e,z+q.dz*d-q.dx*w,-.25,a+(i%2?-.7:.7),i%2?.25:-.25,.5+.05*i)}im.instanceMatrix.needsUpdate=true}});
    for(let i=0;i<3;i++)C.after(i*.045,()=>{const d=(1.6+i*2)*k;fx("ground",x+q.dx*d,z+q.dz*d,1.3,{school:"steel",dur:3});fx("burst",x+q.dx*d,.4,z+q.dz*d,{school:"hollow",n:9,speed:4,size:.22,up:5})});roHit(h,C.line("hero",x,z,a,L,2.3*k),RO.HH,ab,{crit:c.sure,knock:3,heavy:true,sfx:["bone","hitHeavy"]})}}),
 HHH:roMove("Down to the Marrow",4,.42,1.02,1.22,"flip",{range:3,lunge:4,arc:2,desc:`One deep stab for ${num(RO.HHH)}. It uses up poison: ${num(RO.per)} more for each.\nFrom 5 poison it bursts: ${num(110)} to all nearby.`,
  start(h,q,ab,c){sfx("swing",{pitch:.8});gather(h,"hollow",.42);const m=paMany("ropin1","ropin",ROPIN,1);paSpot(h,q,c,2);paWith(h,.24,()=>give("ropin1",m),(t,w)=>{const p=paSpot(h,q,c,2),k=paOne((t-w+.14)/.14),o=paOne((t-w-.1)/.14);paPut(m,0,p.x-sin(h.face)*.25*(1-k),lerp(3.6,.35,k*k),p.z-cos(h.face)*.25*(1-k),-.35,h.face,0,1.5*Math.min(1,t*7)*(1-o));m.instanceMatrix.needsUpdate=true})},
  use(h,q,ab,c){const l=roFront(h,q,1.9,3.2);let t=l.includes(c.target)?c.target:null;if(!t)for(const e of l)if(!t||tainted(e)>tainted(t))t=e;const g=c.p,x=t?t.x:g.x,z=t?t.z:g.z;fx("column",x,z,{school:"hollow",dur:.4,r:.7});sfx("bone",{pitch:.6,vol:1.3});if(!t)return;const n=tainted(t);C.cleanse(t,"venom");
    fx("burst",x,1.2,z,{school:"radiant",n:8+n*2,speed:5+n*.6,size:.2,up:5});light(x,1.3,z,"hollow",26+n*5,.3,9);fx("ground",x,z,1.4,{school:"steel",dur:3});roHit(h,[t],RO.HHH+RO.per*n,ab,{crit:c.sure,dose:0,knock:7,heavy:true,shake:.16+n*.02,sfx:["stab","hitHeavy"]});
    if(n>=5){const r=3.7*area(h);fx("explode",x,z,r,{school:"hollow",dur:.45});papers(12,x,z,{speed:7,dur:.8});const o=C.circle("hero",x,z,r).filter(e=>e!==t);if(o.length)C.after(.06,()=>roHit(h,o.filter(e=>e.alive),110,ab,{kind:"second",dose:2,knock:8,from:{x,z},heavy:true,sfx:"bone"}))}}}),

 LH:roMove("The Maiden's Basket",3,.24,.72,.92,"rise",{range:3,lunge:6.2,desc:`Her basket throws a foe into the air: ${num(RO.LH)} damage.\nThe Maiden's gift: more critical chance.`,
  start(h,q,ab,c){sfx("paper",{pitch:1.2});roFace(h,0);paSpot(h,q,c,2);const m=solid("robasket",ROBASKET);paWith(h,.7,()=>give("robasket",m),(t,w)=>{const p=paSpot(h,q,c,2),k=paOne((t-w+.06)/.1),o=t-w,e=paOne((o-.45)/.25);if(o<0)m.position.set(p.x,-1.1+1.1*k,p.z);else m.position.set(m.position.x,Math.max(0,.1+9*o-13*o*o),m.position.z);m.rotation.set(o>0?o*9:0,h.face,0);m.scale.setScalar(1.9*(1-e)+.01)})},
  use(h,q,ab,c){const p=paSpot(h,q,c,2),r=1.9*area(h);sfx("bone",{pitch:1.1});sfx("leap",{pitch:1.2});fx("explode",p.x,p.z,r,{school:"glass",dur:.35});fx("ring",p.x,p.z,r,{school:"hollow",dur:.3});roHit(h,C.circle("hero",p.x,p.z,r),RO.LH,ab,{crit:c.sure,heavy:true,sfx:["bone","hitHeavy"],each:e=>C.lift(e,2.2,.78)})}}),
 LLH:roMove("The Grandmother's Cane",3,.26,.88,1.08,"whirl",{range:3.8,lunge:3,gap:1.8,arc:6.3,desc:`A long cane sweeps everybody off their feet: ${num(RO.LLH)} damage and a short stun.\nThe Grandmother's gift: the next hit misses you.`,
  start(h){sfx("swingHeavy",{pitch:1.1});roFace(h,1);const m=solid("rocane",ROCANE);paWith(h,.26,()=>give("rocane",m),(t,w)=>{const a=h.face-2.6+TAU*1.02*paOne((t-w*.45)/(w*.55+.2))*1,g=paEase(paOne(t/(w*.45))),o=paOne((t-w-.16)/.1);m.position.set(h.x,lerp(1.5,.6,g),h.z);m.rotation.set(.06,a,0);m.scale.setScalar(Math.max(.01,1.02*area(h)*g*(1-o)))})},
  use(h,q,ab,c){const r=4.1*area(h);fx("slash",h.x,h.z,q.ang,{school:"hollow",len:r,arc:5.9,y:.55,dir:1,heavy:true});fx("ring",h.x,h.z,r,{school:"steel",dur:.3});sfx("staff",{pitch:.7});roHit(h,C.circle("hero",h.x,h.z,r),RO.LLH,ab,{crit:c.sure,knock:3,heavy:true,sfx:["staff","hitHeavy"],each:e=>C.status(e,"stun",{dur:.6,src:h})})}}),
 LLLH:roMove("The Grandfather's Beads",4,.42,1.08,1.28,"throw",{range:9,lunge:0,desc:`His prayer beads close around a far foe: ${num(RO.LLLH)} damage and poison.\nThe Grandfather's gift: ${num(4)} health and Composure.`,
  start(h,q,ab,c){sfx("beads");sfx("chain",{pitch:1.3});roFace(h,2);paSpot(h,q,c,7);const N=16,im=paMany("robead","robead",ROBEAD,N),x0=h.x,z0=h.z;
    paWith(h,.34,()=>give("robead",im),(t,w)=>{const p=paSpot(h,q,c,7),u=paEase(paOne(t/(w*.45))),f=paOne((t-w*.5)/(w*.5)),o=paOne((t-w)/.34),r=lerp(2.9,.72,f*f*f)+o*o*5;for(let i=0;i<N;i++){const a=i/N*TAU+t*7,d=paOne(u*1.5-i/N*.5),x=lerp(x0,p.x+sin(a)*r,d),z=lerp(z0,p.z+cos(a)*r,d);paPut(im,i,x,1.1+.22*sin(a*2+t*4)+(o>0?2.2*o*(1-o)*2:0),z,0,a,t*6,(i?1:1.7)*(1-o)*Math.min(1,t*12))}im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=2.1*area(h);sfx("beads",{pitch:.7});sfx("bone",{pitch:.6,vol:1.2});fx("ring",p.x,p.z,r*1.3,{school:"radiant",dur:.3});fx("explode",p.x,p.z,r,{school:"hollow",dur:.42});for(let i=0;i<3;i++){const a=i*2.1;fx("slash",p.x-sin(a)*.5,p.z-cos(a)*.5,a,{school:i?"hollow":"radiant",len:1.7,arc:1.8,y:1.1})}roHit(h,C.circle("hero",p.x,p.z,r),RO.LLLH,ab,{crit:c.sure,dose:3,knock:2,heavy:true,from:p,sfx:["bone","hitHeavy"]})}}),

 HL:roMove("An Old Skin",2,.12,.36,.5,"dash",{range:2.8,lunge:3.4,desc:`Slip through a foe for ${num(55)}. The skin you leave there bursts for ${num(60)}.`,
  start(){sfx("paper",{pitch:1.1});sfx("stab",{pitch:.9})},
  use(h,q,ab,c){const t=c.target,x=h.x,z=h.z,a=q.ang,l=roFront(h,q,2,2.9);fx("slash",x,z,a,{school:"steel",len:2.7*area(h),arc:1.5,y:1.1,dir:1});roBody(h,x,z,a,.5,60,2.9,ab);roHit(h,l,55,ab,{crit:c.sure,sfx:"stab"});const d=t&&t.alive?NB.dist(h,t)+t.r+1.1:3;fx("trail",h,{school:"hollow",dur:.2});travel(h,x+q.dx*d,z+q.dz*d,.1,{hide:true,done(){if(t&&t.alive)h.face=NB.ang(h,t);papers(5,h.x,h.z,{speed:3,dur:.5});h.lock=.2}})}}),
 HHL:roMove("Pin the Shadow",2,.2,.52,.7,"throw",{range:7,lunge:0,desc:`Hairpins nail a shadow to the ground: ${num(105)} damage and a stun.`,
  start(h,q,ab,c){sfx("stab",{pitch:1.3});paSpot(h,q,c,6);const im=paMany("ropin","ropin",ROPIN,5);paWith(h,.6,()=>give("ropin",im),(t,w)=>{const p=paSpot(h,q,c,6),o=paOne((t-w-.42)/.18);for(let i=0;i<5;i++){const a=i/5*TAU+.3,k=paOne((t-i*.012)/(w-.05)),r=lerp(1.7,.95,k*k);paPut(im,i,p.x+sin(a)*r,lerp(6,.1,k*k),p.z+cos(a)*r,.3,a+PI,0,.8*(1-o))}im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab,c){const p=paSpot(h,q,c,6),r=1.7*area(h);sfx("bone",{pitch:1.2});fx("ground",p.x,p.z,1.5,{school:"hollow",dur:2.4});fx("ring",p.x,p.z,r,{school:"hollow",dur:.28,fill:true});roHit(h,C.circle("hero",p.x,p.z,r),105,ab,{crit:c.sure,pt:2,heavy:true,from:p,sfx:["stab","bone"],each:e=>C.status(e,"stun",{dur:1.2,src:h})})}})
},fuse:{
 "2L":roMove("Two of Her",4,.2,.54,.74,"attack3",{range:3,lunge:6.5,gap:1,desc:`The body you left stabs with you, from the other side: ${num(240)} damage.`,
  start(h,q,ab,c){sfx("clone",{pitch:.9});roHide(h);paSpot(h,q,c,3);const m=solid("gown",GOWN),a=q.ang;paWith(h,.3,()=>give("gown",m),(t,w)=>{const p=paSpot(h,q,c,3),k=paOne(t/w),o=paOne((t-w-.06)/.24),d=lerp(5,1.2,k*k)-o*.3;roGown(m,p.x-sin(a)*-d,.1*sin(k*PI),p.z-cos(a)*-d,a+PI,1.1*(1-o));m.rotation.x=.45*k})},
  use(h,q,ab,c){const p=paSpot(h,q,c,3),a=q.ang;for(const s of[0,PI])fx("slash",p.x-sin(a+s)*1.4,p.z-cos(a+s)*1.4,a+s,{school:s?"hollow":"steel",len:3*area(h),arc:2.2,y:1.1+(s?.2:0),dir:1,heavy:true});sfx("bone",{pitch:.85});light(p.x,1.3,p.z,"hollow",34,.26,8);papers(10,p.x,p.z,{speed:5,dur:.7});roHit(h,C.circle("hero",p.x,p.z,2*area(h)),240*c.power,ab,{crit:c.sure,dose:2,pt:2,knock:2,heavy:true,sfx:["stab","hitHeavy"]})}}),
 "2H":roMove("Three Bodies Fall",4,.46,1.06,1.26,"burstout",{range:8.5,lunge:0,desc:`The body you left and two more fall on one foe and burst: ${num(RO.F2H)} damage.`,
  start(h,q,ab,c){sfx("paper",{pitch:.6});sfx("hollow");paSpot(h,q,c,7);const ms=[0,1,2].map(()=>solid("gown",GOWN)),a0=q.ang+PI,b0=roTake(h);let tk=0;paWith(h,0,()=>{for(const m of ms)give("gown",m)},(t,w,dt)=>{const p=paSpot(h,q,c,7);ms.forEach((m,i)=>{const a=a0+i*TAU/3,k=paOne((t-i*.03)/(w-.07)),u=k*k*k,d=lerp(4.6,.75,u),y=.9*sin(k*PI),own=!i&&b0;roGown(m,own?lerp(b0.x,p.x+sin(a)*.75,u):p.x+sin(a)*d,y,own?lerp(b0.z,p.z+cos(a)*.75,u):p.z+cos(a)*d,a+PI,1.35*Math.min(1,t*9));m.rotation.x=1.15*k*k});if((tk-=dt)<=0){tk=.08;papers(3,p.x,p.z,{speed:2,dur:.6,spread:3})}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=3.4*area(h);sfx("bone",{pitch:.55,vol:1.4});sfx("slam",{pitch:.9});fx("explode",p.x,p.z,r,{school:"hollow",dur:.5});fx("explode",p.x,p.z,r*.6,{school:"steel",dur:.35});papers(30,p.x,p.z,{speed:9,dur:1.1});light(p.x,1.6,p.z,"hollow",60,.4,11);roHit(h,C.circle("hero",p.x,p.z,r),RO.F2H*c.power,ab,{crit:c.sure,dose:2,knock:10,heavy:true,from:p,sfx:"hitHeavy"})}}),
 "3L":roMove("A Hundred Paper Cuts",4,.12,.66,.86,"spin",{range:3.4,lunge:4,desc:`The butterflies cut six times for ${num(15)}, then all at once for ${num(160)}.`,
  start(h){sfx("paper",{pitch:1.2})},
  use(h,q,ab,c){const p=paSpot(h,q,c,2.5),t=c.target,ref=t&&t.alive?t:p,r=2.6*area(h);papers(26,p.x,p.z,{ref,r:1.5,dur:.5,y:1.1,spread:.6,size:1.25});for(let i=0;i<6;i++)C.after(i*.055,()=>{if(!h.alive)return;const g=paSpot(h,q,c,2.5),a=i*2.4+1;fx("slash",g.x-sin(a)*1.1,g.z-cos(a)*1.1,a,{school:i%2?"steel":"hollow",len:2.3,arc:.9,y:.8+.15*(i%4),dir:i%2?1:-1});roHit(h,C.circle("hero",g.x,g.z,r),15,ab,{crit:c.sure,stop:0,dose:0,pt:2,kind:i?"second":undefined,sfx:i%2?"paper":"stab"})});
    C.after(.42,()=>{if(!h.alive)return;const g=paSpot(h,q,c,2.5);sfx("bone",{pitch:.8});fx("explode",g.x,g.z,r,{school:"hollow",dur:.4});papers(18,g.x,g.z,{speed:8,dur:.8});roHit(h,C.circle("hero",g.x,g.z,r),160*c.power,ab,{crit:c.sure,dose:2,kind:"second",knock:6,heavy:true,from:g,sfx:"hitHeavy"})})}}),
 "3H":roMove("The Great Butterfly",4,.46,1.06,1.26,"release",{range:9,lunge:0,desc:`One butterfly as big as a roof folds its wings on them: ${num(RO.F3H)} damage.`,
  start(h,q,ab,c){sfx("gust",{pitch:.7});sfx("paper",{pitch:.5});paSpot(h,q,c,7);const m=ghost("romoth",ROMOTH,{opacity:1,rim:.3}),x0=h.x,z0=h.z;paWith(h,.16,()=>give("romoth",m),(t,w)=>{const p=paSpot(h,q,c,7),k=paOne(t/w),o=paOne((t-w)/.16),s=9*area(h)*paEase(paOne(t/(w*.5))),fold=k<.72?.75+.3*sin(t*22):lerp(.8,.12,(k-.72)/.28);m.position.set(lerp(x0,p.x,paEase(paOne(k*1.5))),lerp(3.6,1.6,k*k*k),lerp(z0,p.z,paEase(k)));m.rotation.set(-.35*(1-k)+.55,h.face,0);m.scale.set(Math.max(.01,s*fold*(1-o)),s,s*(1-o)+.01)})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=3.4*area(h);sfx("fanBig",{pitch:1.2});sfx("bone",{pitch:.7});for(const s of[-1,1])fx("slash",p.x,p.z,q.ang+s*PI/2,{school:s>0?"radiant":"hollow",len:r,arc:2.6,y:1,dir:s,heavy:true});fx("explode",p.x,p.z,r*.9,{school:"hollow",dur:.45});papers(26,p.x,p.z,{speed:9,dur:1});light(p.x,1.8,p.z,"radiant",50,.35,11);roHit(h,C.circle("hero",p.x,p.z,r),RO.F3H*c.power,ab,{crit:c.sure,dose:3,knock:4,heavy:true,from:p,sfx:"hitHeavy"})}}),
 "4L":roMove("Burn the Money",4,.2,.58,.78,"cast",{school:"ember",range:8,lunge:0,desc:`Paper money goes up in flames: ${num(240)} damage, and foes burn.`,
  start(h,q,ab,c){sfx("ignite",{pitch:1.2});const p=paSpot(h,q,c,7);papers(20,p.x,p.z,{ref:p,r:2.6,dur:.35,y:1.2,spread:1.5,size:1.3});fx("beam",h.x,1.4,h.z,p.x,1,p.z,{school:"ember",w:.2,dur:.2})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=3.2*area(h);sfx("fire",{pitch:.9});fx("explode",p.x,p.z,r,{school:"ember",dur:.5});fx("column",p.x,p.z,{school:"ember",dur:.45,r:1});light(p.x,1.8,p.z,"ember",55,.4,11);roHit(h,C.circle("hero",p.x,p.z,r),240*c.power,ab,{crit:c.sure,pt:2,knock:4,heavy:true,from:p,sfx:"hitHeavy",each:e=>C.status(e,"burn",{stacks:3,src:h})})}}),
 "4H":roMove("Shut the Lid",4,.48,1.08,1.28,"palm",{range:8,lunge:0,desc:`A coffin opens behind them. Get in: ${num(RO.F4H)} damage.`,
  start(h,q,ab,c){sfx("doors",{pitch:1.4,vol:.7});paSpot(h,q,c,6);const b=solid("rocoffin",ROCOFFIN),l=solid("rolid",ROLID),a=q.ang;
    paWith(h,.34,()=>{give("rocoffin",b);give("rolid",l)},(t,w)=>{const p=paSpot(h,q,c,6),u=paEase(paOne(t/(w*.42))),k=paOne((t-w+.13)/.13),o=paOne((t-w-.16)/.18),y=-3.8*(1-u)-4*o*o,s=1.12*area(h);for(const[m,d,up]of[[b,.35,0],[l,-.32-3.1*(1-k*k),.5*(1-k)]]){m.position.set(p.x+sin(a)*d,y+up*(m===l?1:0),p.z+cos(a)*d);m.rotation.set(0,a+PI,0);m.scale.setScalar(s)}l.rotation.x=.5*(1-k)*u})},
  use(h,q,ab,c){const p=paSpot(h,q,c,6),r=2.4*area(h);for(const e of C.circle("hero",p.x,p.z,r+1.2))haul(e,p.x,p.z,.3,.7);sfx("stamp",{pitch:.7,vol:1.4});sfx("slam",{pitch:.8});fx("ring",p.x,p.z,r*1.4,{school:"hollow",dur:.36,fill:true});thump(p.x,p.z,"hollow",2,44);fx("burst",p.x,1.4,p.z,{school:"steel",n:18,speed:8,size:.22,up:2});roHit(h,C.circle("hero",p.x,p.z,r),RO.F4H*c.power,ab,{crit:c.sure,dose:2,heavy:true,from:p,sfx:"hitHeavy"})}})
},arts:{
 LH3H:roMove("The White Tiger",5,.62,1.16,1.38,"leap",{range:9.5,lunge:0,desc:`The ridge is named after somebody. ${num(950)} damage where it lands.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.15);sfx("bossRoar",{pitch:1.5,vol:.55});sfx("growl",{pitch:.8});paSpot(h,q,c,8);const m=solid("rotiger",ROTIGER),a=q.ang,x0=h.x-sin(a)*3.4,z0=h.z-cos(a)*3.4;fx("ring",x0,z0,2.4,{school:"hollow",dur:.4,fill:true});let tk=0;
    paWith(h,.3,()=>give("rotiger",m),(t,w,dt)=>{const p=paSpot(h,q,c,8),k=paOne((t-w*.38)/(w*.62)),g=paEase(paOne(t/(w*.35))),o=paOne((t-w-.08)/.22),d=1+.5*o;m.position.set(lerp(x0,p.x-sin(a)*1.6*(1-o),k)+sin(a)*o*1.4,4.4*k*(1-k)-1.2*(1-g)-.25*k-1.6*o,lerp(z0,p.z-cos(a)*1.6*(1-o),k)+cos(a)*o*1.4);m.rotation.set(lerp(-.55,.5,k),a,0);m.scale.setScalar(Math.max(.01,1.85*g*(1-o*.9)));if((tk-=dt)<=0){tk=.05;papers(2,m.position.x,m.position.z,{speed:2,dur:.6,y:m.position.y+1})}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=4.2*area(h);sfx("bite",{pitch:.6,vol:1.4});sfx("slam",{pitch:.7});for(const s of[-.7,0,.7])fx("slash",p.x-q.dx*2.6+q.dz*s*1.3,p.z-q.dz*2.6-q.dx*s*1.3,q.ang,{school:s?"steel":"hollow",len:5,arc:1,y:1.1+s*.3,dir:1,heavy:!s});fx("explode",p.x,p.z,r,{school:"hollow",dur:.55});thump(p.x,p.z,"hollow",3,50);light(p.x,2,p.z,"hollow",80,.5,14);papers(24,p.x,p.z,{speed:9,dur:1});roHit(h,C.circle("hero",p.x,p.z,r),950,ab,{crit:c.sure,dose:3,knock:12,heavy:true,from:{x:h.x,z:h.z},sfx:"hitHeavy"})}}),
 HL2L:roMove("Red Thread",5,.72,1.14,1.34,"draw",{range:9,lunge:0,desc:`She has tied them all together. One pull: ${num(850)} damage to each.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.1);sfx("rope",{pitch:1.3});sfx("bone",{pitch:1.4});const N=9,im=paMany("rothread","rothread",ROTHREAD,N),p=paSpot(h,q,c,6),l=C.circle("hero",p.x,p.z,7*area(h)).sort((a,b)=>NB.dist(a,p)-NB.dist(b,p)).slice(0,8);c.tied=l;
    paWith(h,.12,()=>give("rothread",im),(t,w)=>{let ax=h.x,az=h.z,ay=1.25,n=0;for(let i=0;i<l.length;i++){const e=l[i],k=paOne((t-i*.06)/.12);if(k<=0)break;const ex=e.x,ez=e.z,ey=(e.y||0)+1.1,dx=(ex-ax)*k,dy=(ey-ay)*k,dz=(ez-az)*k,L=Math.hypot(dx,dy,dz)||.01,wob=t>w-.12?0:.07*sin(t*40+i);m4.compose(v1.set(ax,ay+wob,az),q1.setFromUnitVectors(ZA,v2.set(dx/L,dy/L,dz/L)),vs.set(1.5,1.5,L));im.setMatrixAt(n++,m4);ax=ex;ay=ey;az=ez}im.count=n;im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab,c){const l=(c.tied||[]).filter(e=>e.alive&&!e.gone);sfx("bone",{pitch:.6,vol:1.3});sfx("rope",{pitch:.7});sfx("gong",{pitch:1.5,vol:.7});let x=0,z=0;for(const e of l){x+=e.x;z+=e.z}if(!l.length)return;x/=l.length;z/=l.length;for(const e of l){haul(e,x,z,1,.9);fx("beam",e.x,1.1,e.z,x,1.1,z,{school:"ember",w:.2,dur:.18});fx("burst",e.x,1.2,e.z,{school:"ember",n:10,speed:6,size:.18,up:2});fx("slash",e.x,e.z,NB.ang(e,{x,z})+PI/2,{school:"hollow",len:1.8,arc:1.6,y:1.1,heavy:true})}fx("ring",x,z,4*area(h),{school:"ember",dur:.35});light(x,1.8,z,"ember",60,.4,12);roHit(h,l,850,ab,{crit:c.sure,dose:3,heavy:true,sfx:"hitHeavy"})}}),
 LLH4H:roMove("Every Face at Once",5,.78,1.2,1.4,"burstout",{range:9,lunge:0,desc:`Maiden, grandmother, grandfather: all three look at them. ${num(1000)} damage.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.1);sfx("hollow",{pitch:.7});sfx("paper",{pitch:.6});paSpot(h,q,c,8);const ms=[0,1,2].map(i=>solid("face"+i,FACE[i])),R=4.6*area(h);let tk=0;
    paWith(h,.12,()=>ms.forEach((m,i)=>give("face"+i,m)),(t,w,dt)=>{const p=paSpot(h,q,c,8),f=paOne((t-w+.16)/.16),g=paEase(paOne(t/.24)),o=paOne((t-w)/.12);ms.forEach((m,i)=>{const a=i*TAU/3+PI+t*2.6*(1-f*.3),r=lerp(R,.7,f*f),x=p.x+sin(a)*r,z=p.z+cos(a)*r;m.position.set(x,1.3+.5*g+.25*sin(t*6+i),z);m.rotation.set(-.6,.3*sin(a+t*3),.12*sin(t*9+i));m.scale.setScalar(Math.max(.01,3.9*area(h)*g*(1-o)))});if((tk-=dt)<=0){tk=.09;papers(3,p.x,p.z,{speed:3,dur:.6,spread:3,y:1.5})}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=4.4*area(h);sfx("cymbalClash",{pitch:.9});sfx("bone",{pitch:.5,vol:1.4});fx("explode",p.x,p.z,r,{school:"hollow",dur:.6});fx("explode",p.x,p.z,r*.55,{school:"radiant",dur:.4});fx("column",p.x,p.z,{school:"hollow",dur:.5,r:1.4});light(p.x,2.4,p.z,"hollow",80,.5,14);papers(34,p.x,p.z,{speed:10,dur:1.2});roHit(h,C.circle("hero",p.x,p.z,r),1000,ab,{crit:c.sure,dose:4,knock:10,heavy:true,from:p,sfx:"hitHeavy"})}})
}};
/* ================================================================ MONK: Sun Wukong ================================================================ */
const PUFF={id:"mo_cloud",school:"gale"};
/* the staff on his model: 1 at rest, 2 for a big blow, 3 when it stops pretending to be a stick */
const grow=(h,l,sec)=>{const v=h.vars;if(l>=(v.staffT>0?v.staffL:0)){v.staffL=l;v.staffT=sec}sfx("staffGrow",{pitch:1.15-l*.12,vol:.5+l*.15})};
/* ---- Mischief: light blows fill it, skills cost some of it ---- */
const chi=(h,n)=>{const v=h.vars,a=Math.floor(v.chi+.01);v.chi=NB.clamp(v.chi+n*h.mods.gain,0,MO.chi);if(Math.floor(v.chi+.01)>a)sfx("tock",{pitch:.95+.09*v.chi,vol:.35})};
const cheeky=n=>(h,a)=>h.vars.chi>=n-.01||!!(h.proc&&h.proc.slot===a.slot)||"Not enough Mischief";
const ready=(name,s,o={})=>(h,a)=>{if(!isTrue(h,a))h.vars.chi=Math.max(0,h.vars.chi-a.chi);a.pw=a.big=1;grow(h,2,o.sec||.6);sfx(s,{pitch:o.pitch||1});gather(h,"radiant",o.wind||.24);return name};
/* ---- never the same trick twice: every big blow or skill that is not one of his last three makes the next ones harder ---- */
function trick(h,key){
  const v=h.vars,l=v.last,was=v.step;if(/^L{1,3}$/.test(key))return;
  if(l.includes(key)){v.step=NB.rank("st13")>2?Math.max(0,was-2):0;l.length=0;l.push(key);if(was>1){sfx("belly",{pitch:1.5,vol:.7});fx("burst",h.x,1.7,h.z,{school:"steel",n:9,speed:3,size:.2,up:1.5});const n=NB.save.seen||(NB.save.seen={});if((n.moSame||0)<4&&v.toldT<NB.time){n.moSame=(n.moSame||0)+1;v.toldT=NB.time+6;NB.emit("warn","They have seen that one already. Try another.")}}return}
  l.push(key);if(l.length>3)l.shift();v.step=Math.min(MO.steps,was+1);if(v.step===was)return;
  sfx("woodfish",{pitch:.8+.14*v.step,vol:.7});fx("ring",h.x,h.z,.9+.16*v.step,{school:"radiant",dur:.28});if(v.step>=MO.steps){sfx("bell",{pitch:1.25});sfx("staffGrow",{pitch:1.3});light(h.x,1.8,h.z,"radiant",40,.35,8);fx("burst",h.x,1.6,h.z,{school:"radiant",n:16,speed:5,size:.16,up:4})}
}
/* ---- one tap is enough: a light blow ends any common foe that is nearly done. The gold ring round its head is the one he wears himself ---- */
const TOUCH={id:"mo_touch",name:"One Tap Is Enough",school:"radiant"};
const moDone=e=>e.alive&&!e.gone&&!e.boss&&!(e.inv>0)&&e.hp<e.maxHp*MO.tap;
function touch(h,e){
  if((e.tapT||0)>NB.time)return;e.tapT=NB.time+.4;C.after(.05,()=>{if(!e.alive||e.gone||!h.alive)return;const x=e.x,z=e.z;fx("column",x,z,{school:"radiant",dur:.4,r:.55});fx("ring",x,z,1.9,{school:"radiant",dur:.3});fx("burst",x,(e.h||1.8)+.2,z,{school:"radiant",n:16,speed:6,size:.18,up:3});light(x,2,z,"radiant",46,.3,8);NB.emit("execute",{tgt:e});sfx("woodfish",{pitch:1.7});NB.hitstop(.05);shake(.22);
    C.damage(h,e,Math.max(MO.touch,(e.hp+(e.shield||0))*1.3),{school:"radiant",ability:TOUCH,kind:"touch",crit:-9});if(!e.alive){chi(h,1);C.heal(h,h,8,{ability:TOUCH})}})}
const BAND=()=>[[tor(.34,.05,7,26),GOLD,{r:[PI/2,0,0],glow:.9}],...[-1,1].map(q=>[tor(.09,.035,5,10,4.6),GOLD,{p:[q*.09,.05,.34],r:[0,q*.4,q>0?0:PI],glow:.9}])];
function moBands(h){const l=[];return prop({dur:1e9,drop(){for(const q of l)give("mo band",q.m)},update(dt,o){
    for(let i=l.length-1;i>=0;i--)if(!moDone(l[i].e)){give("mo band",l[i].m);l.splice(i,1)}
    if(l.length<10)for(const e of NB.ents)if(e.team==="foe"&&e.foe&&moDone(e)&&!l.some(q=>q.e===e)){l.push({e,m:solid("mo band",BAND),t:0});if(l.length>=10)break}
    for(const q of l){q.t+=dt;const e=q.e,b=Math.min(1,q.t*5),z=(1.9+1.8*(1-b)*(1-b))*Math.max(.8,(e.r||.5)/.5)*(1+.06*sin(o.t*12));q.m.scale.setScalar(z);q.m.position.set(e.x,(e.y||0)+(e.h||1.8)*(e.elite?1.25:1)*1.02+(1-b)*1.5,e.z);q.m.rotation.set(.12,o.t*2.2,.1*sin(o.t*3))}}})}
/* hairs that have not been used yet repeat f from where they stand, then go up in smoke */
function repeat(h,f){const l=h.vars.clones.filter(e=>e.alive&&!e.gone);
  /* the tribe of the build stays where it is: a fifth of the damage, and nobody goes up in smoke */
  if(h.vars.tribe){l.forEach((e,i)=>{e.busy=.7;C.after(.12+i*.09,()=>{if(!e.alive||!h.alive)return;const t=C.nearest("hero",e.x,e.z,11);if(t)e.face=NB.ang(e,t);e.model.hit(.34);sfx("clone",{pitch:1.1+i*.1,vol:.5});f(e,t,.2)})});return}
  h.vars.clones=[];
  l.forEach((e,i)=>{e.life=Math.max(e.life,1.6);e.busy=1.6;C.after(.12+i*.13,()=>{if(!e.alive||!h.alive)return;const t=C.nearest("hero",e.x,e.z,11);if(t)e.face=NB.ang(e,t);e.model.hit(.34);sfx("clone",{pitch:1.1+i*.12,vol:.7});f(e,t,.5)});C.after(.85+i*.13,()=>{if(e.alive&&!e.gone)C.kill(e,null)})})}
/* ropes between everyone who is tied */
function tieRopes(list){const l=list.slice(0,6),r=[];for(let i=1;i<l.length;i++)r.push(strand("rope"));if(!r.length)return;
  prop({dur:5.2,drop(){r.forEach(s=>s.drop())},update(){let on=0;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if(a.alive&&b.alive&&!a.gone&&!b.gone&&C.has(a,"mo_tied")&&C.has(b,"mo_tied")){on++;r[i-1].set(a.x,.9,a.z,b.x,.9,b.z,.25)}else r[i-1].set(0,-9,0,0,-9,.1)}return on>0}})}
function lasso(h,o,p,ab,k){
  const own=o===h,s=strand("rope"),r=(own?4.3:2.4)*area(h)*ab.big,sure=isTrue(h,ab)||ab.lit;prop({dur:.36,drop(){s.drop()},update(dt,q){const j=Math.min(1,q.t/.22);if(own)hand(h,hv);else hv.set(o.x,.8,o.z);s.set(hv.x,hv.y,hv.z,lerp(hv.x,p.x,j),1+2*j*(1-j),lerp(hv.z,p.z,j),.2)}});
  C.after(.22,()=>{sfx("rope",{pitch:.8});fx("ring",p.x,p.z,r,{school:"radiant",dur:.35});light(p.x,1.2,p.z,"radiant",30,.3,8);const l=C.circle("hero",p.x,p.z,r);
    hit(h,l,MO.rope*ab.pw*k,ab,{sure,heavy:own,stop:own?.045:.015,shake:own?.22:.08,sfx:"hitSteel",kind:own?undefined:"clone"});const t=l.filter(e=>e.alive);t.forEach(e=>{haul(e,p.x,p.z,.7);C.status(e,"mo_tied",{src:h})});if(own)tieRopes(t)});
}
/* heels first into the furnace */
function kick(h,o,x,z,ab,k){
  const own=o===h,r=(own?3.6:2.2)*area(h)*ab.big,sure=isTrue(h,ab)||ab.lit;sfx("slam",{pitch:own?1:1.3,vol:own?1:.6});sfx("fire",{vol:own?.9:.5});fx("explode",x,z,r,{school:"ember",dur:.4});fx("ground",x,z,r*.7,{school:"ember",dur:4});light(x,1.4,z,"ember",own?55:25,.35,10);
  hit(h,C.circle("hero",x,z,r),MO.kick*ab.pw*k,ab,{sure,knock:6,from:{x,z},heavy:true,stop:own?.065:.02,shake:own?.36:.14,sfx:"hitHeavy",kind:own?undefined:"clone",each:e=>C.status(e,"stun",{dur:.6,src:h})});
  if(own)C.zone({src:h,x,z,r,dur:3,every:1,tk:.5,school:"ember",visual:"fire",onTick(l){for(const e of l)C.damage(h,e,MO.fire,{school:"ember",ability:ab,kind:"dot"})}});
}
/* the staff that measured the sea, dropped from where he left it */
function pillar(h,x,z,ab,k,size){
  if(Math.abs(x-h.x)<1.7&&z>h.z-1.5&&z<h.z+1.6)z=Math.max(-NB.room.d/2+1,h.z-1.7);
  const g=take("pillar",()=>{const m=new T.Mesh(geo("pillar",PILLAR),NB.paint({rim:.5,transparent:true}));m.castShadow=true;m.rotation.order="YXZ";return NB.outline(m,.02)}),r=4.6*area(h)*size,air=.9;let op=1;g.material.opacity=1;g.children.forEach(c=>c.visible=true);fx("ring",x,z,r,{school:"radiant",dur:air});
  prop({dur:air+1.5,drop(){give("pillar",g)},update(dt,o){const q=Math.min(1,o.t/air),out=Math.max(0,o.t-air-1)/.5;g.scale.setScalar(1.25*size);g.position.set(x,q<1?34*Math.pow(1-q,1.5):-.9*size-out*15*size,z);g.rotation.y=o.t*(q<1?9:0)+.4;
    /* seen from the camera the shaft covers what stands behind it: turn to glass while that is the hero */
    const dz=z-h.z,y=g.position.y,over=Math.abs(x-h.x)<1.25*size+.75&&dz>Math.max(0,y)/1.31-.7&&dz<(y+14*size)/1.31+1;op=NB.damp(op,over?.3:1,over?22:9,dt);g.material.opacity=op;g.children.forEach(c=>c.visible=op>.8)}});
  C.after(air,()=>{sfx("slam",{pitch:.6+.3*(1-size),vol:1.2*size});sfx("staff",{pitch:.5});fx("explode",x,z,r,{school:"radiant",dur:.7});fx("ring",x,z,r*1.6,{school:"gale",dur:.6,fill:size===1});fx("ground",x,z,r,{school:"steel",dur:7});light(x,2.5,z,"radiant",30*size,.45,16);if(size===1)shake(.7);
    const l=C.circle("hero",x,z,r);hit(h,l,MO.ult*k,ab,{knock:10,from:{x,z},heavy:true,stop:.13*size,shake:size,sfx:"hitHeavy",kind:size===1?undefined:"clone",each:e=>C.status(e,"stun",{dur:1.4,src:h})});
    if(size===1)hit(h,C.circle("hero",x,z,r*1.65).filter(e=>!l.includes(e)),MO.ult2,ab,{knock:18,from:{x,z},heavy:true,stop:0,shake:.3})});
}
/* a monkey of the build fights on its own: runs to the nearest foe and knocks on its head, once a second */
function apeWork(h,e,dt){const t=C.nearest("hero",e.x,e.z,10);if(!t)return false;const d=NB.dist(e,t)-t.r;e.face=NB.turn(e.face,NB.ang(e,t),14*dt);e.cdA=(e.cdA||0)-dt;
  if(d>.85){C.moveTo(e,t.x,t.z,1);return true}C.halt(e);if(e.cdA<=0){e.cdA=NB.rand(.85,1.15)*(NB.rank("mk13")>2?.77:1);e.model.hit(.3);C.after(.14,()=>{if(e.alive&&t.alive&&h.alive)hit(h,[t],MO.apeHit,PUFF,{school:"steel",kind:"clone",stop:0,shake:.02,sfx:"staff",from:e})})}return true}
/* one plucked hair */
function hairling(h,i,x,z){
  return C.minion({name:"Hair Monkey",x,z,face:h.face,hp:35,maxHp:35,speed:8,r:.3,h:1.2,mass:.5,dur:9,ghost:true,busy:.35,model:hairMonkey(),onDeath(e){sfx("clone",{pitch:.8,vol:.6});fx("burst",e.x,.7,e.z,{school:"gale",n:12,speed:3.5,size:.24,up:1.5});e.model.root.visible=false},
    ai(e,dt){if(!h.alive||(e.busy-=dt)>0){C.halt(e);return}if((h.vars.tribe||e.wild)&&apeWork(h,e,dt))return;const a=h.face+PI+(i-1)*1.05,x=h.x+sin(a)*1.9,z=h.z+cos(a)*1.9,d=Math.hypot(x-e.x,z-e.z);if(d>.25)C.moveTo(e,x,z,Math.min(1,d/1.2));else C.halt(e);const t=C.nearest("hero",e.x,e.z,9);e.face=NB.turn(e.face,t?NB.ang(e,t):h.face,12*dt)}});
}
/* ---- every number of his in one place: blows, skills, helpers ---- */
const MO={L:20,LL:22,LLL:14,LLLL:78,H:112,HH:120,HHH:235,LH:132,LLHt:24,LLH:130,LLLH:300,HL:60,HHL:100,F2L:215,F2H:350,F3L:215,F3H:370,F4Lt:22,F4L:180,F4H:360,big:900,ring:850,peach:820,peachS:24,
  rope:205,kick:250,fire:30,hair:110,ult:2800,ult2:1100,cloud:20,ape:18,apeHit:12,fat:1,chi:6,steps:5,more:.06,tap:.15,touch:800};
/* his own staff is out of his hand for some seconds */
const moHide=(h,sec)=>{h.vars.hide=Math.max(h.vars.hide||0,sec)};
/* the string this blow belongs to; read inside start(), before the engine counts it */
const moNext=h=>(h.formId||0)+1;
/* the staff as a thing of its own: any length, any thickness. moSet puts its near end somewhere and points it */
const moTake=()=>take("ram",()=>{const q=new T.Group();q.rotation.order="YXZ";q.rod=new T.Mesh(geo("rod",STAFFROD),mat());q.a=new T.Mesh(geo("cap",STAFFCAP),mat());q.b=new T.Mesh(geo("cap",STAFFCAP),mat());for(const m of[q.rod,q.a,q.b]){m.castShadow=true;q.add(m)}return NB.outline(q,.02)});
const moSet=(g,x,y,z,yaw,pitch,len,th,roll=0)=>{th*=MO.fat;g.position.set(x,y,z);g.rotation.set(pitch,yaw,roll);g.rod.scale.set(th,th,Math.max(.01,len));g.a.scale.setScalar(th);g.b.scale.setScalar(th*1.18);g.b.position.z=len};
const moStaff=(sec,f)=>{const g=moTake();return prop({dur:sec,drop(){give("ram",g)},update(dt,o){return f(g,o.t,dt,o)}})};
/* it shoots out from a point, stays a moment and is short again */
function moPole(x,z,a,L,th,o={}){const s=sin(a),c=cos(a),G0=o.grow||.05,H=o.hold??.16,B=o.back||.17;moStaff(G0+H+B,(g,t)=>{const e=t<G0?t/G0:t<G0+H?1:Math.max(.03,1-(t-G0-H)/B);const n=o.near??.4;moSet(g,x+s*n,o.y||1.05,z+c*n,a,0,Math.max(.5,.5+(L-n-.5)*e),th*(t<G0+H?1:.4+.6*e));g.a.scale.setScalar(Math.min(1.9,g.a.scale.x))})}
/* a jump that comes down at the moment of the hit */
const moHop=(h,high,sec,id)=>prop({dur:sec,drop(){if(!h.vars.go)h.y=0},update(dt,o){if(h.formId!==id||h.dashT>0)return false;const k=o.t/sec;h.y=k<.62?high*sin(k/.62*PI/2):high*(1-Math.pow((k-.62)/.38,2))}});
/* hairs that stand around join the big beats with a tap of their own */
const moJoin=h=>{for(const e of h.vars.clones)if(e.alive&&!e.gone){const t=C.nearest("hero",e.x,e.z,6);if(!t)continue;e.face=NB.ang(e,t);e.model.hit(.3);C.after(.12+NB.rand(.08),()=>{if(!t.alive||!e.alive)return;fx("slash",e.x,e.z,e.face,{school:"steel",len:Math.min(5,NB.dist(e,t)+.4),arc:.5,y:.8,dir:1});hit(h,[t],MO.ape,PUFF,{school:"steel",kind:"clone",stop:0,shake:.04,sfx:"staff"})})}};
/* one ape made of nothing but smoke: jumps from a to b in sec, stays, is gone */
function moApe(x0,z0,x1,z1,sec,stay,o={}){const m=solid("hairmonkey",MONKEY),t=solid("twig",TWIG),f=o.face??Math.atan2(x1-x0,z1-z0),S=o.s||1.5;
  prop({dur:sec+stay,drop(){give("hairmonkey",m);give("twig",t);fx("burst",x1,.7,z1,{school:"gale",n:8,speed:3,size:.22,up:1.5})},update(dt,q){const k=Math.min(1,q.t/sec),w=q.t-sec,b=w>0?Math.abs(sin(w*(o.beat||9)))*.25:0,y=(o.hop||2)*4*k*(1-k)+(o.y1||0)*k+b;m.position.set(lerp(x0,x1,k),y,lerp(z0,z1,k));m.rotation.set(k<1?-.5+k*.9:0,f,k<1&&o.roll?k*TAU:0);m.scale.setScalar(S);
    t.scale.setScalar(S);t.position.set(m.position.x+cos(f)*.45+sin(f)*.35,y+.8,m.position.z-sin(f)*.45+cos(f)*.35);t.rotation.set(w>0&&o.beat?.4+1.3*Math.abs(cos(w*o.beat)):.3,f,0)}})}
const moTied=h=>C.foesOf("hero").filter(e=>(C.has(e,"mo_tied")||C.has(e,"mo_tipsy"))&&NB.dist(e,h)<13);
/* ropes from his hand to everyone in the list, as long as f(o) is true */
const moLines=(h,l,sec)=>{const s=l.map(()=>strand("rope"));prop({dur:sec,drop(){s.forEach(q=>q.drop())},update(){hand(h,hv);l.forEach((e,i)=>s[i].set(hv.x,hv.y,hv.z,e.x,.9+(e.y||0),e.z,.1))}})};
/* heavy blows give none: that is what light ones are for */
const moGain=(n,k)=>{const h=NB.hero;if(n&&h&&!(h.form&&h.form.slot===1))chi(h,k)};
/* a peach of the garden in Heaven, round and fat */
const PEACH=()=>[[sph(.5,16,12),"#f2937c",{s:[1,.98,1],glow:.1}],[sph(.47,14,10),"#ffd3a6",{p:[0,-.06,.1],s:[.95,.9,.9],glow:.12}],[cone(.2,.3,9),"#e8604f",{p:[0,.5,0],r:[.1,0,.12],glow:.1}],seg([0,.55,0],[.06,.82,0],.045,.03,WOOD),[sph(.24,9,6),"#5f9c58",{p:[.26,.66,.05],s:[1.25,.25,.55],r:[0,.3,-.45]}],[sph(.22,9,6),"#74ad62",{p:[-.2,.68,-.06],s:[1.2,.25,.5],r:[0,-.5,.5]}]];
/* the circle a brush would draw in one breath: thick where it starts, thin where it ends. 64 pieces, shown one by one */
const ENSO=()=>{const l=[];for(let i=0;i<64;i++){const a=i/64*TAU,k=i/64,w=.62-.42*k+.1*sin(i*1.7);l.push([box(.54,.05,w),i%9===4?"#ffe9a8":"#ffc64a",{p:[sin(a)*5,.05,cos(a)*5],r:[0,a,0],glow:1.5,grad:0}])}return l};
const COAL=()=>[[new T.IcosahedronGeometry(.3,0),"#3a2420"],[new T.IcosahedronGeometry(.26,0),"#ff8a2c",{r:[.6,.5,0],glow:2.6,grad:0}]];
/* build his things once at the start of a run, not in the middle of a blow */
const moWarm=()=>{for(const[k,p]of[["mo peach",PEACH],["mo coal",COAL],["hairmonkey",MONKEY],["twig",TWIG],["furnace",FURNACE],["mo band",BAND]])give(k,solid(k,p));give("ram",moTake());give("mo enso",ghost("mo enso",ENSO,{opacity:.95,rim:.2}))};
NB.classes.monk={
  id:"monk",melee:true,name:"Monk",trade:"The Monkey King",heroName:"Sun Wukong",title:"Equal to Heaven, on Probation",role:"Close range. Never does the same thing twice",difficulty:3,color:"#e2a83e",
  blurb:"Born from a stone, he broke most of Heaven's good china. Five hundred years under a mountain were meant to teach him patience. He is still waiting for the lesson.",
  hp:280,speed:6.5,
  resource:{name:"Surprise",color:"#ffc24d",max:5,start:0,regen:0,desc:"The longer he does not repeat himself, the harder he hits."},
  passive:{name:"As Heavy as He Likes",icon:{glyph:"staff",school:"radiant"},desc:`Each new big blow or skill adds ${Math.round(MO.more*100)}% damage, up to ${Math.round(MO.more*100*MO.steps)}%.\nRepeat one of your last three and you start again.`},
  pips:{name:"Mischief",max:6,color:"#ffc24d",glyph:"monkey",desc:"Light hits give it, skills cost it.",get:h=>h.vars.chi||0},
  dash:{dist:5.4,time:.22,cd:1.2,desc:`Leaves a cloud that stuns foes and deals ${num(MO.cloud)} damage.`,onDash(h){land(h);sfx("somersault");fx("trail",h,{school:"gale",dur:.25});const v=h.vars;if(v.dashDo)return v.dashDo(h);const q={x:h.x,z:h.z,t:3,n:3};v.clouds.push(q);if(v.clouds.length>2)v.clouds.shift().t=0;
    const m=ghost("cloud",CLOUD,{opacity:.88,rim:.8});m.rotation.y=h.face;prop({dur:3.3,drop(){give("cloud",m)},update(dt,o){if(q.t<=0||q.n<=0){q.out=(q.out||0)+dt*5;if(q.out>=1)return false}const k=Math.min(1,o.t*7),e=1-(q.out||0);m.position.set(q.x,.42+.08*sin(o.t*3),q.z);m.scale.set(1.55*k*e+.01,1.4*k*e+.01,1.55*k*e+.01)}})}},
  init(h){moWarm();begin(h,()=>({clouds:[],clones:[],chi:h.vars.chi??2,step:h.vars.step||0,last:h.vars.last||[],toldT:0,bands:null,staff:1,staffT:0,staffL:1,ties:null,hide:0,hid:true}));
    NB.runOn("ability",e=>{if(e.h===h)trick(h,e.a.form||e.a.id)});
    NB.runOn("damage",e=>{if(e.src===h&&e.ability&&e.ability.slot===0&&(e.kind==="hit"||e.kind==="second")&&e.tgt.hp>0&&moDone(e.tgt))touch(h,e.tgt)});
    /* shared pain: fixed amount, no second helping of bonuses, no echo */
    NB.runOn("preDamage",e=>{if(e.src===h&&e.kind!=="tied"&&e.kind!=="dot"&&e.kind!=="touch"&&e.kind!=="boon"&&!(e.ability&&e.ability.ult))e.amount*=1+MO.more*h.vars.step;if(e.kind==="tied"){e.amount=h.vars.share;e.critChance=0}
      else if(e.src===h&&C.has(e.tgt,"mo_tied")&&!NB.ents.some(f=>f!==e.tgt&&f.alive&&f.team==="foe"&&C.has(f,"mo_tied")))e.amount*=1.25});
    /* what one moment owes a tied foe arrives as one blow */
    NB.runOn("damage",e=>{const v=h.vars;if(e.kind==="tied"||e.kind==="dot"||!e.src||e.src.team!=="hero"||!C.has(e.tgt,"mo_tied"))return;const amt=e.amount*.25;if(amt<1)return;
      for(const f of C.foesOf("hero"))if(f!==e.tgt&&C.has(f,"mo_tied")){if(!v.ties){v.ties=new Map();C.after(.05,()=>{const m=v.ties;v.ties=null;if(m)for(const[t,a]of m)if(t.alive){v.share=a;C.damage(h,t,a,{school:"radiant",ability:v.tieAb,kind:"tied"})}})}v.tieAb=e.ability;v.ties.set(f,Math.max(v.ties.get(f)||0,amt))}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);v.hide-=dt;const no=v.hide>0;if(no!==v.hid){v.hid=no;away(h,no)}h.res=NB.damp(h.res,v.step,16,dt);if(Math.abs(h.res-v.step)<.02)h.res=v.step;if(!v.bands||!live.includes(v.bands))v.bands=moBands(h);
    /* the staff shows it: a little thicker and longer with every new trick */
    const own=1+.17*v.step+.13*(v.grown||0);v.staffT-=dt;v.staff=v.staffT>0?Math.max(v.staffL,own):own;if(v.step>=MO.steps&&(v.spark=(v.spark||0)-dt)<0){v.spark=.09;hand(h,hv);const a=NB.rand(TAU);fx("burst",hv.x+sin(a)*.5,hv.y+NB.rand(-.3,.7),hv.z+cos(a)*.5,{school:"radiant",n:2,speed:.8,size:.13,up:1.8})}
    for(let i=v.clouds.length-1;i>=0;i--){const q=v.clouds[i];q.t-=dt;if(q.t<=0||q.n<=0){v.clouds.splice(i,1);continue}
      for(const e of C.circle("hero",q.x,q.z,1.15)){if(e.flying||(e.tripT||0)>NB.time||q.n<=0)continue;e.tripT=NB.time+4;q.n--;C.status(e,"stun",{dur:.7,src:h});hit(h,[e],MO.cloud,PUFF,{stop:0,shake:.08,sfx:"clone"})}}},
  give:(h,n)=>chi(h,n),
  fill(h){h.vars.chi=MO.chi;h.vars.step=0;h.vars.last.length=0},
  glow(h,s){if(s!==0)return false;for(const e of NB.ents)if(e.team==="foe"&&e.foe&&moDone(e)&&NB.dist(h,e)-e.r<5)return true;return false},
  abilities:[
   {id:"mo_iron",name:"Obliging Iron",icon:{glyph:"staff",school:"steel"},school:"steel",range:4.4,cd:0,wind:.12,move:.5,
    desc:`Quick staff hits for about ${num(MO.L)} damage that give Mischief.\nBelow ${MO.tap*100}% health one hit ends any foe but a king.`},
   {id:"mo_heavy",name:"A Little Longer",icon:{glyph:"staff",school:"radiant"},school:"radiant",range:8.4,cd:0,wind:.22,move:.3,
    desc:`The staff shoots far forward for ${num(MO.H)} damage.\nAfter light hits or a skill it becomes another move.`},
   {id:"mo_rope",name:"Borrowed Gold Rope",icon:{glyph:"rope",school:"radiant"},school:"radiant",range:8,cd:8,chi:3,usable:cheeky(3),lock:.46,wind:.18,move:.3,anim:ready("throw","rope",{wind:.18}),
    desc:`Costs 3 Mischief. Pulls foes together for ${num(MO.rope)} and ties them.\nHitting one also deals 25% to the others.`,
    use(h,aim,ab){ab.lit=isTrue(h,ab);const p=aim.clamp(8*area(h)),c={...ab,slot:ab.slot,school:ab.school,id:ab.id};lasso(h,h,p,ab,1);repeat(h,(e,t,k)=>lasso(h,e,t?{x:t.x,z:t.z}:p,c,k))}},
   {id:"mo_furnace",name:"Kick Over the Furnace",icon:{glyph:"flame",school:"ember"},school:"ember",range:7,cd:6,chi:2,usable:cheeky(2),lock:.44,move:0,anim:ready("leap","somersault",{sec:.8}),
    desc:`Costs 2 Mischief. Jump on foes for ${num(MO.kick)} and stun them.\nLeaves fire for 3 seconds: ${num(MO.fire)} damage a second.`,
    use(h,aim,ab){ab.lit=isTrue(h,ab);const p=spot(aim.clamp(7*area(h)).x,aim.clamp(7*area(h)).z,.45),a=aim.ang,f=solid("furnace",FURNACE),fx0=p.x+sin(a)*.5,fz0=p.z+cos(a)*.5,c={...ab,slot:ab.slot,school:ab.school,id:ab.id};
      prop({dur:1.25,drop(){give("furnace",f)},update(dt,o){const k=Math.min(1,o.t*6),q=NB.clamp((o.t-.36)/.2,0,1),out=Math.max(0,o.t-.95)/.3;f.position.set(fx0+sin(a)*q*.8,0,fz0+cos(a)*q*.8);f.rotation.set(q*q*1.5,a,0);f.scale.setScalar(Math.max(.01,1.15*k*(1-out)))}});
      travel(h,p.x,p.z,.36,{hop:2.4,done(){h.lock=Math.max(h.lock,.16);h.model.play("slam",{dur:.3});kick(h,h,h.x,h.z,ab,1)}});
      repeat(h,(e,t,k)=>{const x0=e.x,z0=e.z,x1=t?t.x:p.x,z1=t?t.z:p.z;e.flying=true;prop({dur:.32,drop(){e.y=0},update(dt,o){const j=Math.min(1,o.t/.3);e.x=lerp(x0,x1,j);e.z=lerp(z0,z1,j);e.y=6*j*(1-j)}});C.after(.3,()=>{if(e.alive)kick(h,e,e.x,e.z,c,k)})})}},
   {id:"mo_hairs",name:"A Handful of Hairs",icon:{glyph:"monkey",school:"radiant"},school:"radiant",range:7,cd:13,chi:3,usable:cheeky(3),lock:.46,wind:.22,move:.4,anim:ready("pluck","paper",{wind:.22}),
    desc:`Costs 3 Mischief. Three small monkeys attack for ${num(MO.hair)} each and stay.\nThey copy your next skill at half damage, then vanish.`,
    use(h,aim,ab){const v=h.vars,sure=isTrue(h,ab);for(const e of v.clones)if(e.alive&&!e.gone)C.kill(e,null);v.clones=[];sfx("clone");fx("burst",h.x,1.6,h.z,{school:"radiant",n:16,speed:5,size:.16,up:3});light(h.x,2,h.z,"radiant",36,.3,8);const near=C.foesOf("hero").filter(e=>NB.dist(e,h)<7*area(h)+e.r).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));
      for(let i=0;i<3+NB.rank("mk13");i++){const a=aim.ang+(i-1)*.9,t=near.length?near[i%near.length]:null,b=t?NB.ang(t,h)+(i-1)*.7:0,p=t?spot(t.x+sin(b)*(t.r+.7),t.z+cos(b)*(t.r+.7),.3):spot(h.x+sin(a)*2.2,h.z+cos(a)*2.2,.3),e=hairling(h,i,h.x,h.z),x0=h.x,z0=h.z;e.flying=true;v.clones.push(e);
        prop({dur:.3,drop(){e.y=0;e.flying=false},update(dt,o){const k=Math.min(1,o.t/.26);e.x=lerp(x0,p.x,k);e.z=lerp(z0,p.z,k);e.y=6.5*k*(1-k);if(t)e.face=Math.atan2(t.x-e.x,t.z-e.z)}});
        C.after(.2+i*.07,()=>{e.model.hit(.26);if(t&&t.alive)hit(h,[t],MO.hair*ab.pw,ab,{sure,heavy:true,stop:.03,shake:.16,sfx:["staff"],knock:2,from:e})})}}},
   {id:"mo_pillar",name:"The Pillar That Held the Sea",icon:{glyph:"mountain",school:"radiant"},school:"radiant",range:9,ult:true,cd:1,lock:.95,move:0,anim:"leap",
    desc:`A giant pillar falls on foes for ${num(MO.ult)} damage and stuns them.\nFills your Mischief.`,
    use(h,aim,ab){const p=aim.clamp(9),v=h.vars;sfx("ult");grow(h,3,.3);h.inv=Math.max(h.inv,.8);moHide(h,2.1);ab.pw=ab.big=1;pillar(h,p.x,p.z,ab,1,1);v.chi=MO.chi;
      repeat(h,(e,t,k)=>{const q=t?{x:t.x,z:t.z}:{x:p.x+NB.rand(-3,3),z:p.z+NB.rand(-3,3)};pillar(h,q.x,q.z,ab,.36,.45)})}}
  ]};
/* ---------------- Sun Wukong's strings: light taps, heavy surprises ----------------
   The staff is never the same length twice. L taps, H reaches; LH throws up, LLH clears the ring around him, LLLH clears the room */
NB.forms.monk={moves:{
 L:{name:"Tap",w:1,desc:`A quick knock on the head for ${num(MO.L)}.`,wind:.12,chain:.25,lock:.42,move:.45,lunge:2.7,range:2.8,arc:2.6,anim:"attack1",start(){sfx("swing",{pitch:1.02})},
  use(h,q,ab){const k=area(h),l=C.line("hero",h.x,h.z,q.ang,3.1*k,1.6);fx("slash",h.x,h.z,q.ang,{school:"steel",len:3.1*k,arc:.6,y:1.15,dir:1});moGain(hit(h,l,MO.L,ab,{knock:2.5,stop:0,shake:.05,sfx:"staff"}),1)}},
 LL:{name:"Other End",w:1,desc:`The other end of the staff hits everyone in front for ${num(MO.LL)}.`,wind:.12,chain:.26,lock:.44,move:.45,lunge:2.7,range:2.8,arc:3.2,anim:"attack2",start(){sfx("swing",{pitch:1.1})},
  use(h,q,ab){const k=area(h),l=C.cone("hero",h.x,h.z,q.ang,2.7,2.9*k);fx("slash",h.x,h.z,q.ang,{school:"gale",len:2.9*k,arc:2.6,y:.85,dir:-1});moGain(hit(h,l,MO.LL,ab,{knock:2.5,stop:0,shake:.06,sfx:"staff"}),1)}},
 /* three pokes, each a hand longer than the last */
 LLL:{name:"Longer, Longer, Longer",w:1,desc:`Three pokes for ${num(MO.LLL)} each. Every poke reaches further.`,wind:.1,chain:.37,lock:.5,move:.3,lunge:2.7,range:3.2,arc:2.4,anim:"flurry",start(h){grow(h,1.5,.45);sfx("swing",{pitch:1.2})},
  use(h,q,ab){const k=area(h),a=q.ang,poke=i=>{const L=(3.1+i*1.1)*k,b=a+[.1,-.1,0][i],l=C.line("hero",h.x,h.z,b,L,1.7);moPole(h.x+cos(a)*[.25,-.25,0][i],h.z-sin(a)*[.25,-.25,0][i],b,L,.9+i*.25,{grow:.03,hold:.04,back:.08,y:.95+i*.12});fx("beam",h.x+sin(b)*L*.7,1.05,h.z+cos(b)*L*.7,h.x+sin(b)*L,1.05,h.z+cos(b)*L,{school:"steel",w:.12,dur:.1});sfx("swing",{pitch:1.2+i*.12,vol:.6});
     const n=hit(h,l,MO.LLL,ab,{knock:i===2?5:1,kind:i?"second":undefined,stop:0,shake:.05,sfx:"staff"});if(!i)moGain(n,1)};poke(0);for(const i of[1,2])C.after(i*.117/(h.mods.haste||1),()=>{if(h.alive)poke(i)})}},
 LLLL:{name:"Head over Heels",w:2,desc:`A somersault onto their heads for ${num(MO.LLLL)}. Two Mischief.`,wind:.27,chain:.42,lock:.58,move:.2,lunge:3,range:3.2,arc:3.4,school:"radiant",anim:"flip",start(h){grow(h,2.1,.55);moHop(h,1.5,h.formHit,moNext(h));sfx("somersault",{pitch:1.2});fx("trail",h,{school:"gale",dur:.25})},
  use(h,q,ab){const k=area(h),L=3.6*k,x=h.x+q.dx*2.3*k,z=h.z+q.dz*2.3*k,l=join(C.line("hero",h.x,h.z,q.ang,L,2.1),C.circle("hero",x,z,1.7*k));fx("slash",h.x,h.z,q.ang,{school:"radiant",len:L,arc:1.2,y:1.3,dir:1,heavy:true});sfx("slam",{vol:.7,pitch:1.15});thump(x,z,"radiant",1.4,24);moJoin(h);
   moGain(hit(h,l,MO.LLLL,ab,{knock:12,heavy:true,stop:.05,shake:.24,sfx:["staff","hitHeavy"]}),2)}},

 H:{name:"A Little Longer",w:3,desc:`The staff shoots far forward for ${num(MO.H)} and interrupts.`,wind:.22,chain:.56,lock:.72,move:.1,lunge:3.2,range:8.4,gap:6.6,safe:false,arc:.8,school:"radiant",anim:"thrust",start(h){grow(h,1.8,.22);sfx("swingHeavy",{pitch:1.1});gather(h,"radiant",.22)},
  use(h,q,ab){const k=area(h),L=8.4*k,s=q.dx,c=q.dz;moHide(h,.36);moPole(h.x,h.z,q.ang,L,1.6);sfx("staffGrow",{pitch:.95});fx("beam",h.x+s,1.05,h.z+c,h.x+s*L,1.05,h.z+c*L,{school:"radiant",w:.34,dur:.16});fx("ring",h.x+s*L,h.z+c*L,1.4,{school:"radiant",dur:.28});fx("ground",h.x+s*1.4,h.z+c*1.4,.9,{school:"steel",dur:2});moJoin(h);
   moGain(hit(h,C.line("hero",h.x,h.z,q.ang,L,2.1),MO.H,ab,{interrupt:true,knock:15,from:{x:h.x-s,z:h.z-c},heavy:true,stop:.05,shake:.28,sfx:["staff","hitHeavy"]}),1)}},
 /* six steps of staff go once round. Whoever stands in the way is hit when it comes past */
 HH:{name:"Mind Your Heads",w:3,desc:`A staff as long as a boat mast sweeps all around for ${num(MO.HH)}.`,wind:.27,chain:.62,lock:.82,move:.1,lunge:7,range:4,gap:1.8,arc:6.3,school:"gale",anim:"heavy2",
  start(h,aim,ab,c){const w=h.formHit,a=aim.ang,id=moNext(h);c.a=a;c.L=5.6*area(h);sfx("staffGrow",{pitch:.8});sfx("swingHeavy",{pitch:.85});moHide(h,w+.42);gather(h,"gale",w);
   moStaff(w+.46,(g,t)=>{if(h.formId!==id&&t<w)return false;const k=Math.min(1,t/w),yaw=a+(t<w?-2.1*(1-k*k):TAU*Math.min(1,(t-w)/.34)),e=t<w?.25+.75*k:t<w+.34?1:Math.max(.05,1-(t-w-.34)/.12);moSet(g,h.x+sin(yaw)*.3,.8,h.z+cos(yaw)*.3,yaw,0,c.L*e,1.7)})},
  use(h,q,ab,c){const a=c.a??q.ang,L=c.L||5.6,got=new Set(),late=NB.time;sfx("swingHeavy",{pitch:.7});for(let i=0;i<4;i++)C.after(i*.08,()=>fx("slash",h.x,h.z,a+i*PI/2+.6,{school:"gale",len:L,arc:1.7,y:.8,dir:1,heavy:i===0}));fx("ring",h.x,h.z,L,{school:"gale",dur:.4});moJoin(h);
   let n=0;prop({dur:.36,update(dt,o){const on=TAU*Math.min(1,(o.t)/.34)+.25,l=C.circle("hero",h.x,h.z,L).filter(e=>{if(got.has(e))return false;let d=NB.wrap(NB.ang(h,e)-a);if(d<-.6)d+=TAU;return d<=on});if(!l.length)return;l.forEach(e=>got.add(e));const m=hit(h,l,MO.HH,ab,{knock:15,from:h,heavy:true,stop:n?.015:.05,shake:.22,sfx:["staff","hitHeavy"]});if(!n&&m)moGain(m,1);n+=m}})}},
 /* laid sideways, thick as a barrel, and then it rolls */
 HHH:{name:"The Rolling Pin",w:4,desc:`Lands a staff as thick as a barrel for ${num(MO.HHH)}. It rolls on and flattens the rest.`,wind:.42,chain:.95,lock:1.12,move:0,lunge:6,range:4,gap:1.7,arc:3.4,anim:"heavy3",
  start(h,aim,ab,c){const w=h.formHit,a=aim.ang,s=sin(a),z1=cos(a),id=moNext(h),k0=area(h),L=5.4*k0,th=5;c.a=a;c.D=2.3;c.L=L;moHop(h,2.6,w,id);moHide(h,w+.75);sfx("staffGrow",{pitch:.6,vol:1});gather(h,"steel",w);let tk=0;
   moStaff(w+.78,(g,t,dt)=>{if(h.formId!==id&&t<w)return false;const k=Math.min(1,t/w),r=Math.max(0,t-w),go=5.6*(1-Math.pow(1-Math.min(1,r/.55),2)),D=lerp(.6,c.D,k)+go,o=Math.max(0,r-.55)/.23,y=t<w?.52+4.6*(k<.6?k/.6:1-Math.pow((k-.6)/.4,2)):.52+Math.abs(sin(r*13))*.35*Math.max(0,1-r*2.2),T0=t<w?th*(.3+.7*k):th*(1-o*.95),q=L*(t<w?.4+.6*k:1);
     if(t<w){c.x=h.x;c.z=h.z}const x=c.x+s*D,z=c.z+z1*D;moSet(g,x-z1*q/2,y,z+s*q/2,a+PI/2,0,q,T0,D*2);if(t>w&&o===0&&(tk-=dt)<=0){tk=.07;const e=NB.rand(-L/2,L/2);fx("ground",x+z1*e,z-s*e,1.1,{school:"steel",dur:2.4});fx("burst",x+z1*e,.3,z-s*e,{school:"steel",n:5,speed:4,size:.16,up:3})}})},
  use(h,q,ab,c){const a=c.a,s=sin(a),z1=cos(a),x0=c.x??h.x,z0=c.z??h.z,W=c.L/2,got=[];const box0=(lo,hi)=>C.foesOf("hero").filter(e=>{const dx=e.x-x0,dz=e.z-z0,al=dx*s+dz*z1;return!got.includes(e)&&al>lo-e.r&&al<hi+e.r&&Math.abs(dx*z1-dz*s)<W+e.r});
   const x=x0+s*c.D,z=z0+z1*c.D;fx("explode",x,z,3,{school:"steel",dur:.4});thump(x,z,"steel",2.4,40);sfx("slam",{pitch:.75});shake(.35);moJoin(h);const l=box0(-.8,4.1);got.push(...l);moGain(hit(h,l,MO.HHH,ab,{knock:4,heavy:true,stop:.07,shake:.4,sfx:"hitHeavy",each:e=>{waFlat(e,1);C.status(e,"stun",{dur:1,src:h})}}),1);
   prop({dur:.55,update(dt,o){const D=c.D+5.6*(1-Math.pow(1-o.t/.55,2)),m=box0(D-1.2,D+.7);if(m.length){got.push(...m);hit(h,m,MO.HHH*.7,ab,{heavy:true,stop:.02,shake:.2,sfx:"hitHeavy",each:e=>{waFlat(e,1);C.status(e,"stun",{dur:.8,src:h})}})}}})}},

 /* he plants it under their feet and lets it grow */
 LH:{name:"Up You Go",w:3,desc:`The staff grows under their feet: ${num(MO.LH)} damage and up into the air.`,wind:.2,chain:.46,lock:.66,move:.2,lunge:7,range:2.9,arc:3.4,school:"radiant",anim:"rise",start(h){grow(h,1.6,.4);sfx("swingHeavy",{pitch:1.25})},
  use(h,q,ab){const k=area(h),l=join(C.line("hero",h.x,h.z,q.ang,3.4*k,2.5),C.circle("hero",h.x+q.dx*1.7,h.z+q.dz*1.7,1.8*k)).slice(0,6);sfx("staffGrow",{pitch:1.35});moHide(h,.4);fx("ring",h.x+q.dx*1.7,h.z+q.dz*1.7,2.1*k,{school:"radiant",dur:.3});moJoin(h);if(!l.length)moStaff(.36,(g,t)=>moSet(g,h.x+q.dx*1.7,0,h.z+q.dz*1.7,q.ang,-PI/2,3.4*sin(t/.36*PI),1.3));
   moGain(hit(h,l,MO.LH,ab,{knock:0,interrupt:true,heavy:true,stop:.05,shake:.26,sfx:["staff","hitHeavy"],each:e=>{const up=C.lift(e,3,.92),x=e.x,z=e.z;fx("beam",x,.1,z,x,3.6,z,{school:"radiant",w:.3,dur:.18});moStaff(.62,(g,t)=>moSet(g,x,0,z,q.ang,-PI/2,t<.44?up?Math.max(.4,e.y+.1):2.4*Math.min(1,t*12):Math.max(.05,3*(1-(t-.44)/.18)),1.4))}}),1)}},
 LLH:{name:"Round the Pole",w:3,desc:`Plants the staff and spins around it, heels out: 3 kicks of ${num(MO.LLHt)}, then ${num(MO.LLH)}.`,wind:.18,chain:.74,lock:.92,move:0,lunge:5,range:2.6,arc:6.3,school:"gale",anim:"whirl",
  start(h){const w=h.formHit;sfx("staffGrow",{pitch:1.15});moHide(h,w+.54)},
  use(h,q,ab){const k=area(h),a=q.ang,p=spot(h.x+q.dx*.95,h.z+q.dz*.95,.3),R=3.3*k,id=h.formId;h.inv=Math.max(h.inv,.5);sfx("slam",{vol:.5,pitch:1.4});fx("ground",p.x,p.z,.7,{school:"steel",dur:2});fx("ring",p.x,p.z,R,{school:"gale",dur:.45});
   moStaff(.54,(g,t)=>moSet(g,p.x,0,p.z,a+t*30,-PI/2,3.4*Math.min(1,t*14)*(t<.42?1:1-(t-.42)/.12),1.4));
   const r0=Math.hypot(h.x-p.x,h.z-p.z)||.95,b0=Math.atan2(h.x-p.x,h.z-p.z);prop({dur:.38,drop(){h.y=0},update(dt,o){if(h.dashT>0||!h.alive)return false;const b=b0+TAU*Math.min(1,o.t/.36);h.x=p.x+sin(b)*r0;h.z=p.z+cos(b)*r0;h.y=.75*sin(o.t/.38*PI);h.face=b+PI/2;h.kx=h.kz=0}});
   const n0=[0,.12,.24].map((t,i)=>C.after(t,()=>{if(!h.alive)return;fx("slash",p.x,p.z,a+PI+i*2.1,{school:"gale",len:R,arc:2.6,y:.9,dir:1});const n=hit(h,C.circle("hero",p.x,p.z,R),MO.LLHt,ab,{kind:"second",knock:0,stop:0,shake:.08,sfx:"hitSteel"});if(!i)moGain(n,1)}));
   C.after(.37,()=>{if(!h.alive)return;h.face=a;fx("explode",p.x,p.z,R*.9,{school:"gale",dur:.35});fx("slash",p.x,p.z,a,{school:"radiant",len:R*1.05,arc:3.1,y:1,dir:1,heavy:true});fx("slash",p.x,p.z,a+PI,{school:"radiant",len:R*1.05,arc:3.1,y:1,dir:1,heavy:true});sfx("gust",{pitch:1.1});moJoin(h);hit(h,C.circle("hero",p.x,p.z,R*1.08),MO.LLH,ab,{knock:26,from:p,heavy:true,stop:.06,shake:.32,sfx:"hitHeavy"})})}},
 /* as wide as a gate: whoever stands in front goes to the far wall */
 LLLH:{name:"Everybody Out",w:4,desc:`A staff as wide as a gate rams the line for ${num(MO.LLLH)} and pushes it across the room.`,wind:.42,chain:.86,lock:1.02,move:0,lunge:4,range:8,gap:2,arc:1.2,school:"radiant",anim:"burstout",
  start(h){const w=h.formHit;grow(h,1,.1);sfx("staffGrow",{pitch:.55,vol:1.1});moHide(h,w+.5);gather(h,"radiant",w);const id=moNext(h);moStaff(w,(g,t)=>{if(h.formId!==id&&t>.03)return false;const k=t/w;moSet(g,h.x+sin(h.face)*(.5+.6*k),1.1,h.z+cos(h.face)*(.5+.6*k),h.face,0,.7+.5*k,1+3.6*k*k);g.a.scale.setScalar(1.2)})},
  use(h,q,ab){const k=area(h),L=12.5*k,s=q.dx,c=q.dz,x=h.x,z=h.z;moPole(x,z,q.ang,L,4.6,{grow:.1,hold:.2,back:.2,y:1.15,near:1.1});sfx("slam",{pitch:.7});fx("beam",x+s,1.1,z+c,x+s*L,1.1,z+c*L,{school:"radiant",w:.95,dur:.24});for(const d of[2,5,8,11])C.after(d*.009,()=>fx("ring",x+s*d,z+c*d,1.7,{school:"radiant",dur:.3}));fx("explode",x+s*3,z+c*3,2.4,{school:"radiant",dur:.4});light(x+s*5,1.6,z+c*5,"radiant",55,.3,12);shake(.35);moJoin(h);
   moGain(hit(h,C.line("hero",x,z,q.ang,L,3),MO.LLLH,ab,{interrupt:true,heavy:true,stop:.08,shake:.42,sfx:["staff","hitHeavy"],each:e=>{if(e.boss||e.fixed||!e.alive)return;const al=(e.x-x)*s+(e.z-z)*c,v=Math.max(0,L-al)*8.5*(e.elite?.6:1);e.kx=s*v;e.kz=c*v;C.status(e,"stun",{dur:.9,src:h});fx("trail",e,{school:"radiant",dur:.35})}}),1)}},

 /* quick ones after a heavy: they set the table */
 HL:{name:"Come Back Here",w:2,desc:`Hooks foes by the collar from far away: ${num(MO.HL)} damage, pulled close and stunned.`,wind:.15,chain:.34,lock:.5,move:.2,range:9,arc:1,anim:"draw",start(){sfx("swing",{pitch:.9})},
  use(h,q,ab){const k=area(h),L=9*k,s=q.dx,c=q.dz,l=C.line("hero",h.x,h.z,q.ang,L,2.6).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h)).slice(0,5),far=l.length?NB.clamp(NB.dist(h,l[l.length-1])+.7,2,L):L*.7;moHide(h,.26);moStaff(.26,(g,t)=>moSet(g,h.x+s*.4,1,h.z+c*.4,q.ang,0,Math.max(.8,far*(t<.05?1:1-(t-.05)/.21)),1.1));sfx("rope",{pitch:1.2});fx("slash",h.x+s*(far-1),h.z+c*(far-1),q.ang+PI,{school:"steel",len:1.6,arc:2.4,y:1,dir:-1});
   moGain(hit(h,l,MO.HL,ab,{stop:.02,shake:.12,interrupt:true,sfx:"staff",each:e=>{C.status(e,"stun",{dur:.8,src:h});if(!e.boss&&!e.fixed)haul(e,h.x+s*1.2,h.z+c*1.2,.55)}}),1);
   const b=l[0];if(b&&(b.boss||b.fixed)){const go=NB.dist(h,b)-b.r-1.1;if(go>.4){h.rush={a:q.ang,v:go/.18,t:.18,wait:0,t0:b};h.inv=Math.max(h.inv,.24)}}}},
 HHL:{name:"Steal a Peach",w:2,desc:`${num(MO.HHL)} damage and a peach from their pocket: 3 Mischief and ${num(8)} health.`,wind:.16,chain:.4,lock:.56,move:.3,lunge:5,range:2.8,arc:3,school:"radiant",anim:"palm",start(){sfx("somersault",{pitch:1.5,vol:.6})},
  use(h,q,ab){const k=area(h),l=C.cone("hero",h.x,h.z,q.ang,2,3*k);fx("slash",h.x,h.z,q.ang,{school:"radiant",len:3*k,arc:1.6,y:.7,dir:-1});if(hit(h,l,MO.HHL,ab,{knock:3,stop:.03,shake:.16,sfx:"hitSteel"})){const e=l[0],x=e.x,z=e.z,m=solid("mo peach",PEACH);chi(h,3);
    prop({dur:.42,drop(){give("mo peach",m);if(h.alive){C.heal(h,h,8,{ability:ab});sfx("munch",{pitch:1.3})}},update(dt,o){const j=o.t/.42;m.scale.setScalar(.9-.3*j);m.position.set(lerp(x,h.x,j),1.2+4.2*j*(1-j)*1.6,lerp(z,h.z,j));m.rotation.set(o.t*12,o.t*5,0)}})}}}
},
fuse:{
 /* after Borrowed Gold Rope */
 "2L":{name:"Pull the Knot",w:4,desc:`Everyone on the rope flies into one heap for ${num(MO.F2L)}.`,wind:.18,chain:.5,lock:.68,move:.1,lunge:2,range:8,arc:3.2,school:"radiant",anim:"draw",
  start(h){sfx("rope",{pitch:1.1});const l=moTied(h).slice(0,6);if(l.length)moLines(h,l,h.formHit+.14)},
  use(h,q,ab,c){const x=h.x+q.dx*1.9,z=h.z+q.dz*1.9,l=join(moTied(h),C.cone("hero",h.x,h.z,q.ang,1.6,q.target?NB.clamp(q.dist,3.4,8):3.4)).slice(0,8);l.forEach(e=>{haul(e,x,z,.45);C.status(e,"stun",{dur:.8,src:h})});sfx("gust",{pitch:1.3});
   C.after(.16,()=>{fx("explode",x,z,2.4,{school:"radiant",dur:.35});thump(x,z,"radiant",1.5,28);hit(h,l.filter(e=>e.alive&&!e.gone),MO.F2L*c.power,ab,{heavy:true,stop:.06,shake:.3,sfx:["hitSteel","hitHeavy"]})})}},
 "2H":{name:"Swing Them Round",w:4,desc:`Whirls tied foes around his head and lets go: ${num(MO.F2H)} to all around.`,wind:.16,chain:.92,lock:1.05,move:.1,lunge:5,range:4,arc:6.3,school:"radiant",anim:"whirl",start(h){sfx("rope",{pitch:.8});sfx("swingHeavy",{pitch:.8});moHide(h,h.formHit+.6)},
  use(h,q,ab,c){const R=4.6*area(h),all=join(moTied(h),C.circle("hero",h.x,h.z,3.2)),l=all.filter(e=>!e.boss&&!e.fixed).slice(0,6),d0=l.map(e=>NB.dist(e,h)),b0=l.map(e=>NB.ang(h,e)),n=l.length,a=q.ang,rs=l.map(()=>strand("rope"));h.inv=Math.max(h.inv,.6);let puff=0,done=false;
   const letGo=()=>{if(done)return;done=true;for(const e of l){if(e.gone)continue;if(!e.alive){e.y=0;continue}const b=NB.ang(h,e);e.kx=(sin(b)*.7+cos(b)*.7)*24;e.kz=(cos(b)*.7-sin(b)*.7)*24;if(!C.lift(e,.9,.34))e.y=0}};
   prop({dur:.44,drop(){rs.forEach(s=>s.drop());letGo()},update(dt,o){if(!h.alive||h.dashT>0)return false;const k=o.t/.44,w=TAU*1.6*Math.pow(k,1.35);h.face=a+w;hand(h,hv);l.forEach((e,i)=>{if(!e.alive||e.gone){rs[i].set(0,-9,0,0,-9,.1);return}const b=b0[i]+w+NB.wrap(i/n*TAU+a-b0[i])*Math.min(1,k*3),r=lerp(d0[i],3.1,Math.min(1,k*3.2));e.x=h.x+sin(b)*r;e.z=h.z+cos(b)*r;e.y=1.3*Math.min(1,k*3);e.kx=e.kz=0;e.air=null;if(!C.stunned(e))C.status(e,"stun",{dur:.9,src:h});rs[i].set(hv.x,1.9,hv.z,e.x,e.y+.9,e.z,.05)});
     if((puff-=dt)<=0){puff=.1;fx("slash",h.x,h.z,a+w,{school:"radiant",len:3.9,arc:1.9,y:1.5,dir:1});sfx("swing",{pitch:.8+k*.6})}}});
   C.after(.44,()=>{if(!h.alive)return;letGo();h.face=a;fx("explode",h.x,h.z,R*.8,{school:"radiant",dur:.45});fx("ring",h.x,h.z,R*1.4,{school:"gale",dur:.45});sfx("slam",{pitch:.8});shake(.35);hit(h,join(all,C.circle("hero",h.x,h.z,R)),MO.F2H*c.power,ab,{heavy:true,knock:n?0:16,from:h,stop:.09,shake:.45,sfx:"hitHeavy"})})}},
 /* after Kick Over the Furnace */
 "3L":{name:"Kick the Coals",w:4,desc:`Kicks a hot coal at each of up to 5 foes: ${num(MO.F3L)} damage and fire.`,wind:.15,chain:.46,lock:.62,move:.2,range:9,arc:3,school:"ember",anim:"attack2",start(){sfx("somersault",{pitch:1.3,vol:.7})},
  use(h,q,ab,c){const l=C.cone("hero",h.x,h.z,q.ang,3.4,9*area(h)).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h)).slice(0,5);sfx("fire",{pitch:1.2,vol:.7});fx("slash",h.x,h.z,q.ang,{school:"ember",len:2.6,arc:2.8,y:.5,dir:1,heavy:true});fx("burst",h.x+q.dx,.4,h.z+q.dz,{school:"ember",n:14,speed:6,size:.2,up:3});
   if(!l.length)for(const i of[-1,0,1]){const b=q.ang+i*.4;seek("mo coal",COAL,{x:h.x+sin(b)*6,z:h.z+cos(b)*6,alive:false},.3,{x:h.x,y:.5,z:h.z,land(){}})}
   l.forEach((e,i)=>seek("mo coal",COAL,e,.13+NB.dist(e,h)*.016+i*.03,{x:h.x,y:.5,z:h.z,s:1.35,land(t){fx("explode",t.x,t.z,1.5,{school:"ember",dur:.35});light(t.x,1.2,t.z,"ember",26,.25,6);hit(h,[t],MO.F3L*c.power,ab,{heavy:true,knock:7,from:h,stop:i?.01:.05,shake:.26,sfx:i?"hitHeavy":["fire","hitHeavy"],each:f=>C.status(f,"burn",{stacks:3,src:h,power:1.5})})}}))}},
 "3H":{name:"Furnace on a Stick",w:4,desc:`Spears the furnace and brings it down: ${num(MO.F3H)} damage and a burning floor.`,wind:.4,chain:.86,lock:1.05,move:0,lunge:5,range:4.4,gap:2.4,arc:3.4,school:"ember",anim:"heavy1",
  start(h,aim,ab,c){const w=h.formHit,id=moNext(h);c.D=3.5;sfx("staffGrow",{pitch:.75});sfx("fire",{pitch:.8,vol:.8});moHide(h,w+.3);gather(h,"ember",w);const f=solid("furnace",FURNACE);let tk=0;prop({dur:w+.12,drop(){give("furnace",f)},update(dt,o){if(h.formId!==id&&o.t<w)return false;const k=Math.min(1,o.t/w),p=c.pitch=lerp(-2.7,.06,k*k*(1.2*k-.2)),y=1.3-sin(p)*c.D,d=cos(p)*c.D;f.position.set(h.x+sin(h.face)*d,Math.max(0,y-.75),h.z+cos(h.face)*d);f.rotation.set(p*.8+.2,h.face,0);f.scale.setScalar(o.t<w?1.5:1.5*(1-(o.t-w)/.12)+.01);if((tk-=dt)<=0&&k<1){tk=.05;fx("burst",f.position.x,f.position.y+1,f.position.z,{school:"ember",n:4,speed:2,size:.22,up:1})}}});
   moStaff(w+.3,(g,t)=>{if(h.formId!==id&&t<w)return false;moSet(g,h.x,1.3,h.z,h.face,c.pitch??-2.7,c.D*(t<w?1:Math.max(.1,1-(t-w)/.3)),1.6)})},
  use(h,q,ab,c){const k=area(h),x=h.x+q.dx*c.D,z=h.z+q.dz*c.D,r=3.5*k;sfx("slam",{pitch:.8});sfx("fire",{vol:1});fx("explode",x,z,r,{school:"ember",dur:.55});fx("ground",x,z,r*.8,{school:"ember",dur:5});fx("ring",x,z,r*1.5,{school:"ember",dur:.4});light(x,1.6,z,"ember",70,.4,12);shake(.4);
   hit(h,C.circle("hero",x,z,r),MO.F3H*c.power,ab,{heavy:true,knock:12,from:{x,z},stop:.09,shake:.5,sfx:"hitHeavy",each:e=>C.status(e,"stun",{dur:.9,src:h})});
   C.zone({src:h,x,z,r,dur:2.4,every:.8,tk:.6,school:"ember",visual:"fire",onTick(l){for(const e of l)C.damage(h,e,MO.fire,{school:"ember",ability:ab,kind:"dot"})}})}},
 /* after A Handful of Hairs */
 "4L":{name:"Monkey Pile",w:4,desc:`Three more monkeys jump on one foe: 3 bites of ${num(MO.F4Lt)}, then ${num(MO.F4L)} all around.`,wind:.14,chain:.66,lock:.8,move:.4,range:9,arc:2.6,school:"radiant",anim:"pluck",start(){sfx("paper",{pitch:1.2})},
  use(h,q,ab,c){const t=q.target||C.nearest("hero",q.dist<9?q.x:h.x+q.dx*5,q.dist<9?q.z:h.z+q.dz*5,5),p={x:t?t.x:h.x+q.dx*4,z:t?t.z:h.z+q.dz*4},R=2.5*area(h);sfx("clone",{pitch:1.1});
   for(let i=0;i<3;i++){const b=q.ang+PI+(i-1)*1.5,at=.1+i*.08;moApe(h.x+(i-1)*.6*q.dz,h.z-(i-1)*.6*q.dx,p.x+sin(b)*.55,p.z+cos(b)*.55,at,.52-at,{s:1.75,hop:2.4,y1:.55+i*.55,beat:22,face:b+PI,roll:true});C.after(at,()=>{if(!h.alive)return;sfx("clone",{pitch:1.2+i*.15});if(t&&t.alive)hit(h,[t],MO.F4Lt,ab,{kind:"second",stop:0,shake:.08,sfx:"hitSteel",each:e=>C.status(e,"stun",{dur:.7,src:h})})})}
   C.after(.52,()=>{if(!h.alive)return;const x=t&&t.alive?t.x:p.x,z=t&&t.alive?t.z:p.z;fx("explode",x,z,R,{school:"radiant",dur:.4});fx("burst",x,1,z,{school:"gale",n:22,speed:6,size:.3,up:3});thump(x,z,"radiant",1.6,30);sfx("slam",{pitch:1.1});hit(h,C.circle("hero",x,z,R),MO.F4L*c.power,ab,{heavy:true,knock:12,from:{x,z},stop:.06,shake:.34,sfx:["clone","hitHeavy"]})})}},
 "4H":{name:"Four Corners",w:4,desc:`Three monkeys and he ram one spot from four sides for ${num(MO.F4H)}.`,wind:.36,chain:.74,lock:.94,move:0,range:8,arc:2.4,school:"radiant",anim:"thrust",
  start(h,aim,ab,c){const w=h.formHit,t=aim.target,d=NB.clamp(aim.dist,2.4,8),p=c.p=t?{x:t.x,z:t.z}:{x:h.x+aim.dx*d,z:h.z+aim.dz*d};c.a=aim.ang;c.R=3.7;sfx("clone");gather(h,"radiant",w);grow(h,1.6,w);if(t)C.status(t,"stun",{dur:w+.8,src:h});for(const i of[1,2,3]){const b=aim.ang+PI+i*PI/2,x=p.x+sin(b)*c.R,z=p.z+cos(b)*c.R;moApe(h.x,h.z,x,z,w*.72,.62,{s:1.9,hop:3,face:b+PI,roll:true})}},
  use(h,q,ab,c){const p=c.p,k=area(h),d=NB.dist(h,p),l=C.circle("hero",p.x,p.z,2*k);moHide(h,.4);moPole(h.x,h.z,NB.ang(h,p),d+1.5,2,{hold:.24});l.push(...C.line("hero",h.x,h.z,NB.ang(h,p),d+1.5,1.8));for(const i of[1,2,3]){const b=c.a+PI+i*PI/2,x=p.x+sin(b)*c.R,z=p.z+cos(b)*c.R;moPole(x,z,b+PI,c.R+1.7,2,{hold:.24});l.push(...C.line("hero",x,z,b+PI,c.R+1.7,1.8))}
   sfx("staffGrow",{pitch:1});sfx("slam",{pitch:1});fx("explode",p.x,p.z,2.6*k,{school:"radiant",dur:.5});fx("ring",p.x,p.z,4.2,{school:"radiant",dur:.4});fx("ground",p.x,p.z,1.8,{school:"steel",dur:4});light(p.x,1.6,p.z,"radiant",60,.35,11);shake(.35);hit(h,join(l,[]),MO.F4H*c.power,ab,{heavy:true,interrupt:true,stop:.09,shake:.48,sfx:["staff","hitHeavy"],each:e=>C.status(e,"stun",{dur:.8,src:h})})}}
},
arts:{
 /* the old trick from the war with Heaven: he is as tall as he says he is */
 "LH3H":{name:"As Big as He Says",w:5,desc:`He grows as tall as a tower and hits once for ${num(MO.big)}.`,wind:.72,chain:1.05,lock:1.2,move:0,range:9,bat:false,school:"radiant",anim:"heavy1",
  start(h,aim,ab,c){const w=h.formHit,id=moNext(h),r=h.model.root,d=NB.clamp(aim.dist,3,5.6);c.D=d;h.inv=Math.max(h.inv,w+.5);grow(h,2.2,w+.25);sfx("ult",{pitch:1.2,vol:.8});sfx("bossRoar",{pitch:1.35,vol:.6});fx("column",h.x,h.z,{school:"radiant",dur:.8,r:1.6});fx("aura",h,{school:"radiant",dur:w,r:2});fx("ring",h.x,h.z,4,{school:"radiant",dur:.5});shake(.25);
   prop({dur:w+.42,drop(){r.scale.setScalar(1)},update(dt,o){if(h.formId!==id&&o.t<w||!h.alive)return false;const t=o.t,k=Math.min(1,t/(w*.55)),q=k<1?1+2.7*(1-Math.pow(1-k,3))+.35*sin(k*PI):3.7;r.scale.setScalar(t<w+.16?q:Math.max(1,3.7-2.7*Math.min(1,(t-w-.16)/.24)))}})},
  use(h,q,ab,c){const k=area(h),R=4.8*k,x=h.x+q.dx*c.D,z=h.z+q.dz*c.D;sfx("bossSlam",{pitch:.9});sfx("slam",{pitch:.55,vol:1.2});fx("explode",x,z,R,{school:"radiant",dur:.7});fx("ring",x,z,R*1.7,{school:"gale",dur:.55,fill:true});fx("ground",x,z,R*.9,{school:"steel",dur:7});fx("slash",h.x,h.z,q.ang,{school:"radiant",len:c.D+3,arc:.9,y:2.4,dir:1,heavy:true});light(x,2.5,z,"radiant",110,.5,18);shake(.9);
   hit(h,join(C.circle("hero",x,z,R),C.line("hero",h.x,h.z,q.ang,c.D+1,3)),MO.big,ab,{heavy:true,knock:16,from:{x,z},stop:.13,shake:1,sfx:"hitHeavy",each:e=>{waFlat(e,.9);C.status(e,"stun",{dur:1.4,src:h})}})}},
 /* he once drew a line in the dust that no demon could cross */
 "LL2LH":{name:"The Circle in the Dust",w:5,desc:`Draws a circle no demon can stand in: ${num(MO.ring)} to all inside and a shield of ${num(60)}.`,wind:.68,chain:.95,lock:1.12,move:0,range:5,arc:6.3,school:"radiant",anim:"spin",
  start(h,aim,ab,c){const w=h.formHit,id=moNext(h),k=area(h),a=aim.ang,x=h.x,z=h.z,g=ghost("mo enso",ENSO,{opacity:.95,rim:.2});c.x=x;c.z=z;h.inv=Math.max(h.inv,w+.35);g.position.set(x,.03,z);g.rotation.y=a;moHide(h,w+.2);sfx("brush",{pitch:.8});sfx("beads",{pitch:.9});gather(h,"radiant",w);let tk=0;const D=5*Math.sqrt(k);
   prop({dur:w+.62,drop(){g.geometry.setDrawRange(0,Infinity);give("mo enso",g)},update(dt,o){if(h.formId!==id&&o.t<w)return false;const q=Math.min(1,o.t/(w*.9)),e=q*q*(3-2*q),i=Math.floor(e*64);g.geometry.setDrawRange(0,i*36);const S=D/5*(o.t<w?1:1+.1*sin(Math.min(1,(o.t-w)*6)*PI));g.scale.set(S,o.t<w?1:1+18*Math.max(0,.3-(o.t-w)),S);g.material.opacity=o.t<w+.25?.95:.95*Math.max(0,1-(o.t-w-.25)/.37);if(q<1){h.face=a+e*TAU;if((tk-=dt)<=0){tk=.035;fx("burst",x+sin(h.face)*D,.2,z+cos(h.face)*D,{school:"radiant",n:4,speed:2.5,size:.18,up:3})}}}});
   moStaff(w+.2,(s,t)=>{if(h.formId!==id&&t<w)return false;const q=Math.min(1,t/(w*.9)),yaw=a+q*q*(3-2*q)*TAU;moSet(s,x+sin(yaw)*.3,1.35,z+cos(yaw)*.3,yaw,.24,(D+.1)*(t<w?1:Math.max(.05,1-(t-w)/.2)),1.3)})},
  use(h,q,ab,c){const x=c.x,z=c.z,R=5.2*Math.sqrt(area(h));sfx("bell",{pitch:.9});sfx("ult",{pitch:1.4,vol:.7});for(let i=0;i<8;i++){const b=i/8*TAU;C.after(i*.012,()=>fx("column",x+sin(b)*R*.96,z+cos(b)*R*.96,{school:"radiant",dur:.55,r:.45}))}fx("explode",x,z,R,{school:"radiant",dur:.7});fx("ring",x,z,R,{school:"radiant",dur:.7,fill:true});light(x,2.2,z,"radiant",110,.5,18);shake(.7);C.shield(h,60);
   hit(h,C.circle("hero",x,z,R+.2),MO.ring,ab,{heavy:true,knock:30,from:{x,z},stop:.13,shake:.9,sfx:"hitHeavy",each:e=>C.status(e,"stun",{dur:1.3,src:h})})}},
 /* he was once put in charge of the garden. It was a mistake */
 "HL4L":{name:"Peach Harvest",w:5,desc:`Stolen peaches rain down, and the last one is huge: ${num(MO.peach)} damage. Heals ${num(30)}.`,wind:.2,chain:1.1,lock:1.2,move:.3,range:9,bat:false,school:"radiant",anim:"victory",start(h){sfx("paper",{pitch:.8});h.inv=Math.max(h.inv,1)},
  use(h,q,ab){const t=q.target,c0=t?{x:t.x,z:t.z}:{x:h.x+q.dx*NB.clamp(q.dist,2,8),z:h.z+q.dz*NB.clamp(q.dist,2,8)},R=4.2*area(h);
   const drop=(x,z,s,at,sec,land)=>C.after(at,()=>{const m=solid("mo peach",PEACH),w=NB.rand(-5,5);let hop=0;prop({dur:sec+.45,drop(){give("mo peach",m)},update(dt,o){const k=Math.min(1,o.t/sec),r=o.t-sec;if(r>0&&!hop){hop=1;land()}const f=r>0?Math.max(0,1-r/.45):1;m.scale.set(s*(r>0?1+.35*sin(Math.min(1,r*8)*PI):1)*Math.min(1,f*3),s*(r>0?1-.4*sin(Math.min(1,r*8)*PI):1.08)*Math.min(1,f*3),s*Math.min(1,f*3));m.position.set(x+(r>0?w*r*.5:0),s*.45+(r>0?(s>2?.5:1.6)*4*(r/.45)*(1-r/.45):15*(1-k*k)),z+(r>0?r:0));m.rotation.set(o.t*(s>2?1.2:w),w,o.t*(s>2?.8:w))}})});
   fx("ring",c0.x,c0.z,R,{school:"radiant",dur:.85});
   for(let i=0;i<10;i++){const l=C.circle("hero",c0.x,c0.z,R+1),e=l.length&&i%2===0?l[i/2%l.length]:null,b=NB.rand(TAU),d=Math.sqrt(NB.rand(1))*R,x=e?e.x:c0.x+sin(b)*d,z=e?e.z:c0.z+cos(b)*d;drop(x,z,NB.rand(.8,1.25),i*.045,.24,()=>{sfx("leaf",{pitch:NB.rand(.9,1.3),vol:.6});fx("burst",x,.4,z,{school:"radiant",n:7,speed:4,size:.18,up:3});const m=C.circle("hero",x,z,.9);if(m.length)hit(h,m.slice(0,2),MO.peachS,ab,{kind:"second",stop:0,shake:.06,sfx:"hitSteel"})})}
   const big={x:c0.x,z:c0.z};drop(big.x,big.z,6,.36,.36,()=>{const e=t&&t.alive&&NB.dist(t,big)<R?t:null,x=big.x,z=big.z;sfx("bossSlam",{pitch:1.1});sfx("slam",{pitch:.7});fx("explode",x,z,R,{school:"radiant",dur:.7});fx("ring",x,z,R*1.5,{school:"ember",dur:.5});fx("ground",x,z,R*.7,{school:"steel",dur:6});light(x,2.2,z,"radiant",95,.5,16);shake(.85);hit(h,C.circle("hero",x,z,R),MO.peach,ab,{heavy:true,knock:12,from:{x,z},stop:.13,shake:.9,sfx:"hitHeavy",each:f=>{waFlat(f,1);C.status(f,"stun",{dur:1.3,src:h})}});C.heal(h,h,30,{ability:ab});sfx("munch")})}}
}};
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).close={get BEAT3(){return BEAT3},get BONE(){return BONE},get BUCKET(){return BUCKET},get C(){return C},get CLOUD(){return CLOUD},get COAL(){return COAL},get CURTAIN(){return CURTAIN},get ENSO(){return ENSO},get FACE(){return FACE},get FORE(){return FORE},get FURNACE(){return FURNACE},get G(){return G},get GOLD(){return GOLD},get GOWN(){return GOWN},get HIND(){return HIND},get INK(){return INK},get IRON(){return IRON},get LINK(){return LINK},get M(){return M},get MO(){return MO},get MONKEY(){return MONKEY},get MOON(){return MOON},get MOONTREE(){return MOONTREE},get PACUP(){return PACUP},get PAFRUIT(){return PAFRUIT},get PALE(){return PALE},get PAPERS(){return PAPERS},get PARAFT(){return PARAFT},get PASHARD(){return PASHARD},get PASICKLE(){return PASICKLE},get PASPOUT(){return PASPOUT},get PASWORD(){return PASWORD},get PAWHIRL(){return PAWHIRL},get PEACH(){return PEACH},get PI(){return PI},get PILLAR(){return PILLAR},get PUFF(){return PUFF},get RAKE(){return RAKE},get RED(){return RED},get RIB(){return RIB},get ROBASKET(){return ROBASKET},get ROBEAD(){return ROBEAD},get ROCANE(){return ROCANE},get ROCOFFIN(){return ROCOFFIN},get ROLID(){return ROLID},get ROMOTH(){return ROMOTH},get ROPIN(){return ROPIN},get ROSIDE(){return ROSIDE},get ROTHREAD(){return ROTHREAD},get ROTIGER(){return ROTIGER},get ROWING(){return ROWING},get SHOVE(){return SHOVE},get SKULL(){return SKULL},get SPINE(){return SPINE},get STAFFCAP(){return STAFFCAP},get STAFFROD(){return STAFFROD},get SWELL(){return SWELL},get T(){return T},get TAU(){return TAU},get TEAL(){return TEAL},get TIDE(){return TIDE},get TWIG(){return TWIG},get TWIST(){return TWIST},get UP(){return UP},get WA(){return WA},get WABAGS(){return WABAGS},get WABOAR(){return WABOAR},get WABUN(){return WABUN},get WAPOT(){return WAPOT},get WAPUFF(){return WAPUFF},get WASTARS(){return WASTARS},get WING(){return WING},get WOOD(){return WOOD},get ZA(){return ZA},get grudge(){return grudge},get taint(){return taint},get tainted(){return tainted},get RO(){return RO},get ambush(){return ambush},get area(){return area},get away(){return away},get beat2(){return beat2},get begin(){return begin},get bendSwell(){return bendSwell},get bin(){return bin},get blow(){return blow},get box(){return box},get cone(){return cone},get cos(){return cos},get crash(){return crash},get cyl(){return cyl},get felt(){return felt},get figure(){return figure},get flood(){return flood},get flyPaper(){return flyPaper},get fx(){return fx},get gather(){return gather},get geo(){return geo},get ghost(){return ghost},get give(){return give},get grow(){return grow},get hairMonkey(){return hairMonkey},get hairling(){return hairling},get hand(){return hand},get haul(){return haul},get hit(){return hit},get holdCount(){return holdCount},get hv(){return hv},get inWater(){return inWater},get isTrue(){return isTrue},get join(){return join},get keep(){return keep},get kick(){return kick},get l(){return l},get land(){return land},get lasso(){return lasso},get lerp(){return lerp},get light(){return light},get live(){return live},get m4(){return m4},get maiden(){return maiden},get mat(){return mat},get moApe(){return moApe},get moGain(){return moGain},get moHide(){return moHide},get moHop(){return moHop},get moJoin(){return moJoin},get moLines(){return moLines},get moNext(){return moNext},get moPole(){return moPole},get moSet(){return moSet},get moStaff(){return moStaff},get moTake(){return moTake},get moTied(){return moTied},get moWarm(){return moWarm},get moveOn(){return moveOn},get n(){return n},get nextFace(){return nextFace},get num(){return num},get paAt(){return paAt},get paBlow(){return paBlow},get paCurtain(){return paCurtain},get paEase(){return paEase},get paFront(){return paFront},get paHelix(){return paHelix},get paMany(){return paMany},get paMove(){return paMove},get paOne(){return paOne},get paPool(){return paPool},get paPut(){return paPut},get paSpot(){return paSpot},get paT(){return paT},get paTube(){return paTube},get paWet(){return paWet},get paWith(){return paWith},get paperMesh(){return paperMesh},get papers(){return papers},get phrase(){return phrase},get pillar(){return pillar},get plough(){return plough},get pool(){return pool},get pools(){return pools},get pose(){return pose},get probe(){return probe},get prop(){return prop},get q1(){return q1},get q2(){return q2},get rakeIn(){return rakeIn},get ready(){return ready},get repeat(){return repeat},get ridge(){return ridge},get roBehind(){return roBehind},get roBody(){return roBody},get roFace(){return roFace},get roFront(){return roFront},get roGown(){return roGown},get roHide(){return roHide},get roHit(){return roHit},get roMove(){return roMove},get roTake(){return roTake},get sa(){return sa},get se(){return se},get seek(){return seek},get seg(){return seg},get sfx(){return sfx},get shake(){return shake},get sin(){return sin},get slides(){return slides},get solid(){return solid},get sph(){return sph},get spot(){return spot},get sq(){return sq},get stepIn(){return stepIn},get strand(){return strand},get swarm(){return swarm},get take(){return take},get three(){return three},get thrown(){return thrown},get thump(){return thump},get tieRopes(){return tieRopes},get tor(){return tor},get travel(){return travel},get unprop(){return unprop},get v1(){return v1},get v2(){return v2},get vs(){return vs},get waBand(){return waBand},get waFeed(){return waFeed},get waFlat(){return waFlat},get waHide(){return waHide},get waHold(){return waHold},get waHop(){return waHop},get waNext(){return waNext},get waRake(){return waRake},get waReach(){return waReach},get waToss(){return waToss},get waWarm(){return waWarm},get wake(){return wake},get wipe(){return wipe}};
})();
