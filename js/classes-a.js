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
function travel(h,x,z,dur,o={}){land(h);const p=spot(x,z,h.r);h.vars.go=Object.assign({x0:h.x,z0:h.z,x1:p.x,z1:p.z,t:0,dur},o);h.flying=h.ghost=true;h.kx=h.kz=0;h.lock=dur;h.moveMul=0;/* a leap is no dodge: only its first half is safe, whoever lands in a swing is hit */h.inv=Math.max(h.inv,o.hide?dur+.06:dur*.5);if(o.hide&&h.model)h.model.root.visible=false}
function land(h){if(!h.vars.go)return;h.vars.go=null;h.flying=h.ghost=false;h.y=0;if(h.model)h.model.root.visible=true}
function moveOn(h,dt){const g=h.vars.go;if(!g)return;g.t+=dt;const k=Math.min(1,g.t/g.dur);h.x=lerp(g.x0,g.x1,k);h.z=lerp(g.z0,g.z1,k);h.y=(g.hop||0)*4*k*(1-k);h.lock=Math.max(h.lock,.03);h.moveMul=0;if(g.step)g.step(k);if(k>=1){land(h);h.lock=.08;if(g.done)g.done()}}
/* a press of the main skill that cannot be paid yet must not hold up the basic attack */
const noWait=h=>{const q=h.queue;if(q&&q.length&&q[0].s===1&&h.lock<=0&&!h.cast&&C.ready(h,h.abs[1])){q.shift();NB.input.pressed[1]=0}};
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
 ["ro_dark",{name:"Out of the Dark",desc:"Every cut is an ambush: twice the damage and 2 points of grudge.",glyph:"cloak",school:"hollow",harmful:false,dur:3}],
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
/* ---- every number of his in one place. Shares are parts of his full health ---- */
const WA={L:46,LL:50,LLLa:28,LLLb:54,feed:8,more:1.5,
  need:80,rage:6,bites:[50,50,60,140],heal:.0055,
  bite:180,biteCrit:.3,biteHeal:.05,biteFeed:12,
  spin:55,slam:150,plate:8,lunch:.03,
  last:300,share:.45,weak:.3,luck:.11,back:.06,
  ult:900,giant:10,crash:60,shove:50};
const raging=h=>h.vars.rage>0,big=h=>h.vars.giant>0,plate=h=>!!C.has(h,"wa_plate");
const waReach=h=>area(h)*(big(h)?1.25:1)*(h.vars.grown||1);
const waHide=(h,sec)=>{h.vars.hide=Math.max(h.vars.hide||0,sec)};
const waNeed=h=>big(h)?WA.need/2:WA.need;
const waFeed=(n,k=WA.feed)=>{if(n)C.gain(k+WA.more*Math.min(4,n-1))};
const waHeal=(h,share,ab,quiet)=>C.heal(h,h,h.maxHp*share,{ability:ab,quiet:!!quiet});
/* the rake held at its end: up is the angle of the head above the ground (0 in front, half a turn behind him) */
const waHold=(r,x,y,z,a,up,S)=>{const L=1.95*S,d=cos(up)*L;r.position.set(x+sin(a)*d,y+sin(up)*L,z+cos(a)*d);r.rotation.set(Math.atan2(-cos(up),-sin(up)),a,0);r.scale.setScalar(S)};
const waRake=(sec,f)=>{const r=solid("rake",RAKE);return prop({dur:sec,drop(){give("rake",r)},update(dt,o){return f(r,o.t,dt,o)}})};
/* things from his kitchen, his luggage and his family */
const WAPOT=()=>[[sph(.52,14,10),"#4b4641",{p:[0,.44,0],s:[1,.82,1]}],[tor(.47,.07,6,18),"#6a625a",{p:[0,.74,0],r:[PI/2,0,0]}],[cyl(.43,.43,.05,14),"#ffb45a",{p:[0,.76,0],glow:1.1}],...[0,1,2,3].map(i=>[sph(.15,8,6),"#fff3dc",{p:[sin(i*1.6+.3)*.2,.82,cos(i*1.6+.3)*.2],s:[1,.75,1],glow:.15}]),...[-1,1].map(q=>[tor(.13,.04,5,10),"#6a625a",{p:[q*.56,.62,0]}]),...[0,1,2].map(i=>[cyl(.07,.05,.22,6),"#3a3531",{p:[sin(i*2.1)*.3,.08,cos(i*2.1)*.3]}])];
const WABUN=()=>[[sph(.3,12,9),"#fff4e0",{s:[1,.8,1],glow:.2}],[cone(.12,.16,7),"#f4dfc0",{p:[0,.25,0],glow:.15}],[sph(.05,6,5),RED,{p:[0,.32,0]}]];
/* what comes up after a good lunch */
const WAPUFF=()=>[[sph(.55,10,7),"#a9bd4a",{s:[1,.62,.9],glow:.12}],[sph(.42,10,7),"#c3cf63",{p:[.55,-.04,.1],s:[1,.66,.9],glow:.12}],[sph(.4,10,7),"#94ab42",{p:[-.55,-.05,.05],s:[1,.66,.9],glow:.12}],[sph(.34,9,7),"#c3cf63",{p:[.1,.22,-.3],glow:.12}],[tor(.22,.06,5,12,4.8),"#6d8433",{p:[.45,.24,.2],r:[-1.1,0,.4]}],[tor(.18,.05,5,12,4.8),"#6d8433",{p:[-.45,.22,.18],r:[-1.1,0,2.2]}]];
/* a bend of the river of stars, one and a half turns, thin at both ends */
const waBand=(w,y)=>{const g=new T.PlaneGeometry(1,1,90,2),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=p.getX(i)+.5,u=p.getY(i),a=k*TAU*1.5,r=2+k*3.6+.22*sin(k*31)+u*w*Math.pow(sin(PI*Math.min(1,k*.96+.02)),.45)*(1+.25*sin(k*23+u*3));p.setXYZ(i,sin(a)*r,y+.07*sin(k*19)*(1-Math.abs(u)),cos(a)*r);n.setXYZ(i,0,1,0)}return g};
const WASTARS=()=>{const l=[[waBand(2.1,0),"#2f6fa8",{glow:.3,grad:0}],[waBand(1.35,.05),"#5fa6d4",{glow:.4,grad:0}],[waBand(.42,.1),"#e6f6ff",{glow:.5,grad:0}]];
  for(let i=0;i<110;i++){const k=((i*37)%110)/110,a=k*TAU*1.5,r=2+k*3.6+((i*29%23)/23-.5)*2.2,q=.06+.13*Math.pow((i*13%11)/11,2);l.push([new T.OctahedronGeometry(q),i%4?"#f4fbff":"#ffe08a",{p:[sin(a)*r,.2+.5*((i*7)%9)/9,cos(a)*r],s:[1,1.5,1],glow:2.2,grad:0}])}return l};
/* a foe flies in a bow and lands on somebody */
function waToss(h,e,x,z,sec,ab,land){const p=spot(x,z,e.r),x0=e.x,z0=e.z;e.air=null;C.status(e,"stun",{dur:sec+.5,src:h});prop({dur:sec,drop(){if(!e.gone){e.y=0;if(e.alive&&h.alive)land(p)}},update(dt,o){if(!e.alive||e.gone){e.y=0;return false}const k=o.t/sec;e.x=lerp(x0,p.x,k);e.z=lerp(z0,p.z,k);e.y=9*k*(1-k);e.kx=e.kz=0;e.face+=dt*16}})}
const WASTICK=()=>[[cyl(.19,.09,4.4,8),RED,{p:[0,2.2,0],glow:.12}],[cyl(.21,.19,.7,8),GOLD,{p:[0,4.2,0],glow:.45}],[cyl(.23,.23,.12,8),GOLD,{p:[0,3.55,0],glow:.4}],[cyl(.115,.085,.6,8),GOLD,{p:[0,.3,0],glow:.35}]];
function waSticks(e,sec){const l=[solid("wa stick",WASTICK),solid("wa stick",WASTICK)];let x=e.x,z=e.z;
  prop({dur:sec+.36,drop(){for(const m of l)give("wa stick",m)},update(dt,o){if(!e.gone){x=e.x;z=e.z}const k=Math.min(1,o.t/sec),r=Math.max(0,o.t-sec),open=o.t<sec?1.5*(1-k*k*k)+.32:.3+.1*Math.exp(-r*9)*sin(r*60),up=r>.12?Math.pow((r-.12)/.24,2)*7:0,q=(e.r||.5)*.5;
    l.forEach((m,i)=>{const d=i?1:-1;m.scale.setScalar(Math.min(1,o.t*12));m.position.set(x+d*(open+q)+up*.5,.6+(1-k)*1.4+up,z+.35);m.rotation.set(-.35,0,-.42-d*(.05+.2*open))})}})}
/* half a mouth of light, lying flat with the teeth inwards: two of them close like a trap */
const WAJAW=()=>{const l=[[tor(.8,.12,6,20,PI),"#e6c3d6",{r:[-PI/2,0,0],glow:.3,grad:0}]];for(let i=0;i<8;i++){const a=.2+i*.391,far=i===1||i===6,n=far?.62:.4,q=.8-n*.5;l.push([cone(far?.15:.11,n,6),"#fffdf6",{p:[cos(a)*q,.05,-sin(a)*q],r:[-PI/2,0,PI/2+a],glow:.9,grad:0}])}return l};
/* the mouth closes on a spot (or on a foe, then it stays with it). a: the way it opens, S size, sec until the teeth meet */
function waJaws(p,a,S=1.45,sec=.075,y=1.25){
  const make=()=>ghost("wa jaw",WAJAW,{opacity:.88,rim:.8,rimColor:0xffd9e4}),up=make(),dn=make();let x=p.x,z=p.z;
  prop({dur:sec+.17,drop(){give("wa jaw",up);give("wa jaw",dn)},update(dt,o){
    if(p.alive&&!p.gone){x=p.x;z=p.z}
    const u=Math.min(1,o.t/sec),g=S*.8*(1-u*u)+.02,out=o.t-sec,f=out>.08?Math.max(.01,1-(out-.08)/.09):1,j=S*f*(1+.18*Math.exp(-Math.max(0,out)*30)*(u<1?0:1));
    up.position.set(x-sin(a)*g,y,z-cos(a)*g);dn.position.set(x+sin(a)*g,y,z+cos(a)*g);
    up.rotation.set(0,a,0);dn.rotation.set(0,a+PI,0);up.scale.setScalar(j);dn.scale.setScalar(j)}});
}
/* ---- Hungry Rage: he grows, he burns, and as long as he eats it does not end ---- */
function waRage(h,sec=WA.rage){
  const v=h.vars,again=v.rage>0;v.rage=Math.max(v.rage,sec);C.status(h,"wa_rage",{src:h,dur:v.rage});
  if(again){if(sec>=WA.rage){sfx("ignite",{pitch:1.1,vol:.45});fx("ring",h.x,h.z,2,{school:"ember",dur:.25})}return}
  sfx("bossRoar",{pitch:1.3,vol:.7});sfx("ignite",{pitch:.8});fx("explode",h.x,h.z,2.4,{school:"ember",dur:.45});fx("ring",h.x,h.z,4.2,{school:"ember",dur:.4,fill:true});
  fx("burst",h.x,1.2,h.z,{school:"ember",n:26,speed:7,size:.2,up:5});light(h.x,1.8,h.z,"ember",60,.4,11);shake(.3);
  if(v.fire||!h.model)return;
  const r=h.model.root;let u=null,last=1,tk=0;r.traverse(m=>{if(!u&&m.material&&m.material.userData.u)u=m.material.userData.u});
  v.fire=prop({dur:1e9,drop(){v.fire=null;r.scale.setScalar(1);if(u)u.tint.value.setRGB(1,1,1)},update(dt,o){
    if(!h.alive||!h.model||h.model.root!==r)return false;const on=raging(h),G=big(h);if(!on&&!G&&o.k<=0&&o.g<=0)return false;
    o.k=NB.clamp((o.k||0)+(on?dt*6:-dt*3.5),0,1);o.g=NB.clamp((o.g||0)+(G?dt*3.5:-dt*2.5),0,1);
    const beat=.5+.5*sin(o.t*13),pop=G&&o.g<1?.3*sin(o.g*PI):0,z=1+.16*o.k+.5*o.g+pop+.015*beat*o.k,x=r.scale.x;
    if(Math.abs(x-last)<.001||Math.abs(x-1)<.001)r.scale.setScalar(last=z);          /* a jumping or swelling blow has the first word */
    if(u){u.rimCol.value.set(G?"#ffd06a":"#ff6a2a");u.rim.value=Math.max(u.rim.value,(1.15+.5*beat)*o.k);u.tint.value.setRGB(1+.3*o.k,1-.16*o.k,1-.3*o.k)}
    if(on&&(tk-=dt)<=0){tk=.085;const a=NB.rand(TAU),q=.45*(1+o.g);fx("burst",h.x+sin(a)*q,h.y+NB.rand(.3,1.9),h.z+cos(a)*q,{school:"ember",n:3,speed:1.3,size:.17,up:4.5});if(NB.chance(.12))light(h.x,1.5,h.z,"ember",14,.3,5)}
  }});
}
/* ---- H: Four Mouthfuls. Fast bites to all sides, the last one with everything he has. A dodge does not take the rest away ---- */
const waRing=h=>plate(h)||big(h);
const waTable=(h,a)=>{const k=waReach(h);return waRing(h)?C.circle("hero",h.x,h.z,4.3*k):join(C.cone("hero",h.x,h.z,a,2.7,3.6*k),C.circle("hero",h.x,h.z,1.5))};
function feast(h,q,ab){
  const sure=isTrue(h,ab),gap=.1/Math.sqrt(h.mods.haste*C.mod(h,"haste")),menu=ab.menu||WA.bites,n=menu.length;waRage(h);
  menu.forEach((dmg,i)=>C.after(i*gap,()=>{
    if(!h.alive)return;const last=i===n-1,k=waReach(h),all=waTable(h,h.face),t=q.target&&all.includes(q.target)?q.target:all[0],side=h.face+(i&1?.55:-.55)*(last?0:1);
    /* a mouth for everybody he reaches, up to four; without a foe it snaps in the air */
    const l=all.length?[t,...all.filter(e=>e!==t)].slice(0,4):[{x:h.x+sin(side)*2,z:h.z+cos(side)*2}];
    l.forEach((e,j)=>waJaws(e,side+j*1.3+i*.8,(last?2.1:1.35)*(j?.8:1)*Math.min(1.5,k),last?.085:.06));
    sfx("munch",{pitch:1.3-i*.1});sfx("snap",{pitch:last?.75:1.15,vol:last?.9:.45});
    if(waRing(h))fx("slash",h.x,h.z,h.face+i*1.7,{school:"ember",len:4.1*k,arc:3.6,y:.9,dir:i&1?1:-1,heavy:last});else fx("slash",h.x,h.z,side,{school:"ember",len:3.4*k,arc:1.9,y:1.1,dir:i&1?1:-1,heavy:last});
    if(last){sfx("slam",{pitch:1.05,vol:.7});fx("ring",h.x,h.z,(waRing(h)?4.4:3)*k,{school:"ember",dur:.3});thump(h.x+sin(h.face)*1.8,h.z+cos(h.face)*1.8,"ember",1.4,34)}
    if(all.length)hit(h,all,dmg,ab,{sure,kind:last?undefined:"second",heavy:last,knock:last?11:0,from:h,stop:last?.07:.012,shake:last?.36:.1,sfx:last?["hitHeavy"]:"hitSteel",each:e=>{if(last)thrown(h,e,ab);if(ab.sip&&e===t)waHeal(h,ab.sip,ab,!last)}});
    if(last&&ab.after)ab.after(h,q,ab,all);
  }));
}
/* ---- Q: A Big Bite. One mouth as large as a door ---- */
function chomp(h,aim,ab){
  const sure=isTrue(h,ab),k=waReach(h),t=aim.target&&NB.dist(h,aim.target)-aim.target.r<4.8*k?aim.target:C.nearest("hero",h.x+aim.dx*2,h.z+aim.dz*2,3.4*k),
    a=t?NB.ang(h,t):aim.ang,d=t?NB.dist(h,t):2.6,go=t?NB.clamp(d-t.r-1.2,0,3.6):0,x=t?t.x:h.x+sin(a)*2.4,z=t?t.z:h.z+cos(a)*2.4;h.face=a;h.vars.crit=0;
  if(go>.25)travel(h,h.x+sin(a)*go,h.z+cos(a)*go,.05+go*.02,{hop:.25});
  waJaws(t||{x,z},a+PI/2,3*Math.min(1.5,k),.11,1.35);light(x,1.8,z,"ember",20,.15,6);
  C.after(.1,()=>{if(!h.alive)return;const X=t&&!t.gone?t.x:x,Z=t&&!t.gone?t.z:z,l=C.circle("hero",X,Z,2.3*k);if(t&&t.alive&&!l.includes(t))l.push(t);if(plate(h)||big(h))l.push(...waTable(h,h.face).filter(e=>!l.includes(e)));
    sfx("munch",{pitch:.75,vol:1.1});sfx("snap",{pitch:.7});fx("ring",X,Z,2.4*k,{school:"ember",dur:.28});fx("burst",X,1.2,Z,{school:"ember",n:18,speed:8,size:.2,up:3});
    if(!l.length)return;let crit=false;C.gain(WA.biteFeed);
    hit(h,l,WA.bite,ab,{sure,heavy:true,crit:WA.biteCrit,knock:5,from:h,stop:.05,shake:.3,sfx:["hitHeavy"]});crit=h.vars.crit>0;
    if(crit){waHeal(h,WA.biteHeal,ab);waRage(h);fx("beam",X,1,Z,h.x,1.3,h.z,{school:"ember",w:.22,dur:.35});fx("explode",X,Z,1.6,{school:"ember",dur:.3})}
    if(ab.after)ab.after(h,{x:X,z:Z},ab,l)});
}
/* ---- E: Hand Over the Lunch. The rake goes round on its chain and brings everybody to the table ---- */
function gatherAll(h,ab){
  const R=6.6*waReach(h),a=h.face,ch=strand("chain"),r=solid("rake",RAKE),sure=isTrue(h,ab);let tk=0,met=[];waHide(h,.5);sfx("chain",{pitch:.9});sfx("growl",{pitch:.8,vol:.7});
  prop({dur:.46,drop(){ch.drop();give("rake",r)},update(dt,o){
    if(!h.alive)return false;const k=Math.min(1,o.t/.3),b=a-1+(1.5*TAU+1)*k*(.75+.25*k),d=o.t<.3?R*.72*Math.min(1,o.t*11)+.4:Math.max(.5,R*.72*(1-(o.t-.3)/.16));
    r.position.set(h.x+sin(b)*d,1,h.z+cos(b)*d);r.rotation.set(-PI/2,b,0);r.scale.setScalar(1.5);ch.set(h.x,1.2,h.z,h.x+sin(b)*Math.max(.3,d-1.2),1,h.z+cos(b)*Math.max(.3,d-1.2),0);
    if((tk-=dt)<=0&&o.t<.3){tk=.06;fx("slash",h.x,h.z,b-.7,{school:"ember",len:R,arc:1.7,y:.95,dir:1});sfx("swing",{pitch:.75+k*.4,vol:.7})}}});
  C.after(.1,()=>{if(h.alive){met=C.circle("hero",h.x,h.z,R);hit(h,met,WA.spin,ab,{kind:"second",sure,interrupt:true,stop:0,shake:.12,sfx:"rake",each:e=>{C.status(e,"wa_lunch",{src:h});if(!e.boss)C.taunt(e,h,3)}})}});
  C.after(.27,()=>{if(!h.alive)return;met=join(met,C.circle("hero",h.x,h.z,R));met.forEach((e,i)=>{const b=NB.ang(h,e);fx("beam",e.x,.6,e.z,h.x,.6,h.z,{school:"steel",w:.12,dur:.2});C.pull(e,h.x+sin(b)*(1.35+e.r),h.z+cos(b)*(1.35+e.r),.17)})});
  C.after(.47,()=>{if(!h.alive)return;const q=3.6*waReach(h),l=C.circle("hero",h.x,h.z,q);fx("explode",h.x,h.z,q,{school:"ember",dur:.4});fx("ring",h.x,h.z,q*1.3,{school:"ember",dur:.35,fill:true});thump(h.x,h.z,"steel",q*.6,34);sfx("belly",{pitch:.7});sfx("gong",{pitch:1.1,vol:.5});
    if(l.length){hit(h,l,WA.slam,ab,{sure,heavy:true,stop:.05,shake:.34,sfx:"hitHeavy"});if(l.length>1)l.filter(e=>!e.boss&&!e.fixed).slice(0,5).forEach(e=>crash(h,e,ab))}});
  C.status(h,"wa_plate",{src:h,dur:WA.plate});
}
/* ---- R: No Leftovers. Whoever is nearly finished is dinner ---- */
const waWeak=e=>e.alive&&!e.gone&&!(e.inv>0)&&!(e.plate>0)&&e.hp<e.maxHp*(WA.weak+(NB.rank("pi5")?.1:0));
/* only: nobody but the nearly finished. any: the one he looks at, else the largest, for a bite that is lit */
const waPrey=(h,t,only,any)=>{let b=null,m=99;for(const e of C.foesOf("hero")){const d=NB.dist(h,e)-e.r,w=waWeak(e);if(d>7.5||only&&!w)continue;const v=any?d-(e===t?20:0)-(e.boss?16:e.elite?12:0):d+(w?0:20)-(e===t?3:0);if(v<m){m=v;b=e}}return b};
/* o:{mul for the further courses,prey,done(e)} */
function leftovers(h,aim,ab,o={}){
  const sure=isTrue(h,ab)||!!o.sure,e=o.prey||waPrey(h,aim.target,false,sure);
  if(!e){const m={x:h.x+aim.dx*2.6,z:h.z+aim.dz*2.6,r:.4};waSticks(m,.16);travel(h,h.x+aim.dx*1.6,h.z+aim.dz*1.6,.18,{hop:.7,done(){sfx("snap")}});return}
  const a=NB.ang(h,e),d=NB.dist(h,e),go=Math.max(0,d-e.r-1.25),sec=.13+go*.014;h.face=a;if(!e.boss)C.status(e,"stun",{dur:sec+.35,src:h});waSticks(e,sec);sfx("leap",{pitch:.8});fx("trail",h,{school:"ember",dur:sec});light(e.x,2,e.z,"ember",24,sec,6);
  travel(h,h.x+sin(a)*go,h.z+cos(a)*go,sec,{hop:1.5,done(){
    if(!e.alive||e.gone)return;const x=e.x,z=e.z,k=waReach(h),n=WA.last*(o.mul||1);h.lock=.14;sfx("snap",{pitch:.7});sfx("slam",{pitch:.8,vol:.7});NB.emit("execute",{tgt:e});waJaws(e,a,2.4,.06);fx("ring",x,z,3*k,{school:"ember",dur:.3});
    for(const b of[-.7,.7])fx("slash",h.x,h.z,h.face+b,{school:"ember",len:3.6,arc:1.1,y:1.2,dir:b<0?-1:1,heavy:true});fx("explode",x,z,2.6*k,{school:"ember",dur:.45});thump(x,z,"ember",1.5,46);
    const near=C.circle("hero",x,z,(waRing(h)?4:2.8)*k).filter(f=>f!==e);
    hit(h,[e],n,ab,{sure,heavy:true,knock:12,stop:.1,shake:.55,sfx:["hitHeavy"]});if(near.length)hit(h,near,n*WA.share,ab,{sure,kind:"second",heavy:true,knock:8,from:{x,z},stop:0,shake:.1,sfx:null});
    /* an empty bowl is a happy bowl */
    if(!e.alive){ab.cdT=0;waHeal(h,WA.back,ab);C.gain(20);sfx("munch",{pitch:.8});fx("beam",x,1,z,h.x,1.3,h.z,{school:"ember",w:.2,dur:.35})}else C.status(e,"bleed",{stacks:2,src:h});
    if(o.done)o.done(e)}});
}
/* ten seconds as large as he feels */
function waGiant(h){h.vars.giant=WA.giant;C.status(h,"wa_giant",{src:h,dur:WA.giant});waRage(h);sfx("bossRoar",{pitch:.9});C.gain(100)}
/* ---- F: the river of stars he once commanded comes down, carries everybody to him, and he is what he was ---- */
function marshal(h,ab){
  const sec=.62,R=9*Math.sqrt(area(h)),x=h.x,z=h.z,g=ghost("wa stars",WASTARS,{opacity:.9,rim:.4,rimColor:0xdff4ff}),v=h.vars;let tk=0;h.inv=Math.max(h.inv,sec+.4);sfx("moon",{pitch:.9});sfx("water",{pitch:.7});light(x,3,z,"rime",80,.6,18);
  prop({dur:sec+.5,drop(){give("wa stars",g)},update(dt,o){const j=Math.min(1,o.t/sec),r=o.t-sec,out=r>0?r/.5:0;
    g.position.set(x,r>0?.12:.12+5*Math.pow(1-j,.8),z);g.rotation.set(.16*sin(j*PI),-o.t*(4+4*j),.1*sin(j*PI));g.scale.setScalar(r>0?.9+out*.9:1.5-.6*j);g.material.opacity=.9*(1-out);
    if((tk-=dt)<=0&&r<0){tk=.05;const b=NB.rand(TAU),d=NB.rand(2.5,6);fx("beam",x+sin(b)*d,4,z+cos(b)*d,x+sin(b)*d,.2,z+cos(b)*d,{school:"rime",w:.07,dur:.22});fx("slash",x,z,j*16,{school:"rime",len:R*(1-.7*j),arc:2.4,y:.3,dir:1})}
    if(r<0)for(const e of C.circle("hero",x,z,R))if(!e.boss&&!e.fixed&&!(e.plate>0)){const d=NB.dist(e,h),b=NB.ang(h,e)+dt*5,n=Math.max(1.3+e.r,d-dt*15*(e.elite?.6:1));e.x=x+sin(b)*n;e.z=z+cos(b)*n;e.kx=e.kz=0;if(!C.stunned(e))C.status(e,"stun",{dur:.7,src:h})}}});
  C.after(sec,()=>{if(!h.alive)return;const q=6.2*Math.sqrt(area(h));waGiant(h);
    sfx("wave",{pitch:.7,vol:1.2});sfx("bossSlam",{pitch:.9});fx("explode",x,z,q,{school:"rime",dur:.75});
    for(let i=0;i<8;i++){const b=i*2.4,d=1.4+i*.55;C.after(i*.014,()=>{fx("column",x+sin(b)*d,z+cos(b)*d,{school:i%3?"rime":"radiant",dur:.6,r:.5});fx("burst",x+sin(b)*d,.4,z+cos(b)*d,{school:"radiant",n:9,speed:5,size:.2,up:5})})}
    fx("ring",x,z,q*1.3,{school:"rime",dur:.6,fill:true});light(x,2.4,z,"rime",110,.5,18);shake(.7);
    hit(h,C.circle("hero",x,z,q),WA.ult,ab,{heavy:true,knock:6,from:{x,z},stop:.12,shake:.8,sfx:"hitHeavy",each:e=>C.status(e,"stun",{dur:1.2,src:h})})});
}
/* a small bun steams over everybody who is nearly finished: the colour of dinner */
function waBuns(h){
  const l=[];return prop({dur:1e9,drop(){for(const q of l)give("wa bun",q.m)},update(dt,o){
    for(let i=l.length-1;i>=0;i--){const q=l[i];if(!waWeak(q.e)){give("wa bun",q.m);l.splice(i,1)}}
    if(l.length<10)for(const e of NB.ents)if(e.team==="foe"&&e.foe&&waWeak(e)&&!l.some(q=>q.e===e)){l.push({e,m:solid("wa bun",WABUN),t:0});if(l.length>=10)break}
    for(const q of l){q.t+=dt;const e=q.e,b=Math.min(1,q.t*7),z=(e.boss?2.4:1.6)*(b+.35*sin(b*PI))*(1+.07*sin(o.t*9));q.m.scale.setScalar(z+.01);q.m.position.set(e.x,(e.y||0)+(e.h||1.8)*(e.elite?1.25:1)+1.45+.1*sin(o.t*4.5+e.x),e.z);q.m.rotation.set(.35,o.t*1.6,0);if(q.t>.1&&(q.k=(q.k||0)-dt)<0){q.k=.32;fx("burst",e.x,q.m.position.y+.35,e.z,{school:"radiant",n:1,speed:.3,size:.13,up:1.6})}}
  }});
}
/* build his things once at the start of a run, not in the middle of a blow */
const waWarm=()=>{for(const[k,p]of[["rake",RAKE],["wa pot",WAPOT],["wa bun",WABUN],["wa stick",WASTICK]])give(k,solid(k,p));give("wa stars",ghost("wa stars",WASTARS,{opacity:.9,rim:.4,rimColor:0xdff4ff}));give("wa puff",ghost("wa puff",WAPUFF,{opacity:.86,rim:.5}));const l=[];for(let i=0;i<8;i++)l.push(ghost("wa jaw",WAJAW,{opacity:.88,rim:.8,rimColor:0xffd9e4}));for(const m of l)give("wa jaw",m)};
NB.render.warmList&&NB.render.warmList.push(()=>new T.Mesh(NB.mergeParts([[new T.PlaneGeometry(.001,.001),"#ffffff"]]),NB.paint({transparent:true,double:true})));
[["wa_plate",{name:"A Bigger Table",desc:"His bites reach everybody around him.",glyph:"spiral",school:"ember",harmful:false,dur:8}],["wa_giant",{name:"Marshal of the River",desc:"A giant in a rage that does not end. Four Mouthfuls costs half.",glyph:"crown",school:"rime",harmful:false,dur:10}]].forEach(([i,d])=>NB.defStatus(i,d));
Object.assign(NB.statuses.wa_rage,{name:"Hungry Rage",desc:"30% faster, 15% more damage. Every blow heals you a little.",mods:{haste:1.3,dealt:1.15}});
C.POW.warrior={};                     /* all his numbers are written as they strike */
const SHOVE={id:"wa_shove",school:"steel"};
NB.classes.warrior={
  id:"warrior",melee:true,procs:true,name:"Warrior",trade:"Pigsy",heroName:"Zhu Bajie",title:"Marshal of the Heavenly River, Dismissed",role:"Close range. Eats himself into a rage and never leaves it",difficulty:1,color:"#c06a8c",
  blurb:"He commanded eighty thousand sailors on the river of stars, until one drunken evening. Now he carries the luggage. He would like it noted that the luggage is heavy.",
  hp:250,speed:6.2,
  resource:{name:"Appetite",color:"#f0a04b",max:100,start:30,regen:0,desc:`Hits fill it. At ${WA.need} the right button is ready: Four Mouthfuls.`},
  passive:{name:"Hungry Rage",icon:{glyph:"pig",school:"ember"},desc:`For ${WA.rage} seconds: 30% faster, 15% more damage, and every blow heals you.\nFour Mouthfuls and a critical Big Bite start it again, and a full Appetite keeps it.`},
  play:["Hold the left button to fill Appetite. At 80 press the right button: four bites and a rage.","Bite with Q whenever it is ready. A critical bite heals you and keeps the rage going.","A steaming bun over a foe, or a glowing R: finish with R. Call the crowd with E first."],
  back:{name:"He Eats the Blow",desc:"Heals 6% of your health and starts Hungry Rage.",use(h,src){waHeal(h,.06);waRage(h);if(src){waJaws(src,h.face+PI/2,2.4,.08,1.2);fx("beam",src.x,1.2,src.z,h.x,1.3,h.z,{school:"ember",w:.24,dur:.3})}sfx("munch",{pitch:.7,vol:1.1});sfx("belly",{pitch:.7})}},
  buff:{name:"Hungry Rage",color:"#ff6a2a",get:h=>NB.clamp((h.vars.rage||0)/WA.rage,0,1)},
  next(h){
    const ok=s=>!C.ready(h,h.abs[s]),near=C.circle("hero",h.x,h.z,6),worth=near.some(e=>e.boss||e.elite);
    if(ok(4)&&(C.lit(h,4)||!!waPrey(h,null,true)||NB.rank("be3")&&near.length))return 4;
    if(ok(5)&&(worth||near.length>3))return 5;
    if(ok(3)&&!plate(h)&&(near.length>1||worth))return 3;
    if(ok(1))return 1;
    if(ok(2)&&near.length)return 2;
    return 0},
  /* the page of his builds may make the last skill a grip that works on anybody */
  glow(h,s){return s===1?h.res>=waNeed(h):s===4&&!!waPrey(h,null,true)&&!C.ready(h,h.abs[4])},
  dash:{dist:4.6,time:.2,cd:1.25,desc:`Foes you dash into take ${num(WA.shove)} damage and fly back.\nWhoever flies into a wall or another foe is stunned.`,onDash(h){land(h);h.vars.shoved=[];fx("trail",h,{school:"steel",dur:.25})}},
  init(h){waWarm();begin(h,()=>({slides:[],shoved:[],calm:0,hide:0,hid:true,rage:0,giant:0,sipT:0,crit:0,buns:null}));NB.runOn("roomStart",()=>{for(const s of["wa_rage","wa_giant","wa_plate"])C.cleanse(h,s)});
    NB.runOn("damage",e=>{const v=h.vars;if(e.tgt===h){v.calm=0;C.gain(100*e.dealt/h.maxHp*.8);return}if(e.src!==h||e.kind==="dot")return;v.calm=0;const s=e.ability?e.ability.slot:-1;
      if(e.crit&&s===2)v.crit=(v.crit||0)+1;
      if(raging(h)&&v.sipT<NB.time&&!(e.tags&&e.tags.boon)){v.sipT=NB.time+.2;waHeal(h,WA.heal,null,true)}});
    NB.runOn("death",e=>{if(h.alive&&e.ent.owesLunch){waHeal(h,WA.lunch);C.gain(8);sfx("munch");fx("beam",e.ent.x,1,e.ent.z,h.x,1.2,h.z,{school:"ember",w:.12,dur:.3})}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);v.hide-=dt;const no=v.hide>0;if(no!==v.hid){v.hid=no;away(h,no)}slides(h,dt);v.calm+=dt;if(!v.buns||!live.includes(v.buns))v.buns=waBuns(h);
    if(v.giant>0){v.giant-=dt;h.toll=0;      /* the gourd waits until he is small again */v.rage=Math.max(v.rage,1);if(v.giant<=0){v.giant=0;v.rage=WA.rage;C.status(h,"wa_rage",{src:h,dur:WA.rage});sfx("growl",{pitch:.7})}}
    if(v.rage>0){v.rage-=dt;const s=C.has(h,"wa_rage")||C.status(h,"wa_rage",{src:h});if(s){s.t=Math.max(.01,v.rage);s.dur=WA.rage}if(v.rage<=0){v.rage=0;C.cleanse(h,"wa_rage");sfx("growl",{pitch:1.3,vol:.5})}}
    if(h.res>=h.resMax&&v.rage<1)waRage(h,1.2);   /* a full Appetite keeps the fire burning by itself */
    if(v.calm>5)h.res=Math.max(0,h.res-7*dt);
    if(h.dashT>0){const l=C.circle("hero",h.x,h.z,1.05).filter(e=>!v.shoved.includes(e));if(l.length){v.shoved.push(...l);const ball=NB.rank("be7");hit(h,l,ball?180:WA.shove,SHOVE,{knock:18,stop:.02,sfx:["belly"],each:e=>{thrown(h,e,SHOVE);if(ball)C.control(e,"stun",.6,{src:h})}});C.gain(2*l.length)}}},
  abilities:[
   {id:"wa_teeth",name:"Nine Teeth",icon:{glyph:"rake",school:"steel"},school:"steel",range:4.3,cd:0,wind:.13,move:.5,
    desc:`Hold: rake hits for ${num(WA.L)}, ${num(WA.LL)} and ${num(WA.LLLa+WA.LLLb)}, again and again.\nThey fill Appetite, and sometimes light up No Leftovers.`},
   {id:"wa_heavy",name:"Four Mouthfuls",icon:{glyph:"mask",school:"ember"},school:"ember",range:4.5,cd:0,cost:waNeed,wind:.12,move:.35,
    desc:`Four fast bites at all foes in front: ${num(WA.bites[0])}, ${num(WA.bites[1])}, ${num(WA.bites[2])} and ${num(WA.bites[3])}.\nStarts Hungry Rage for ${WA.rage} seconds. Costs ${WA.need} Appetite.`},
   {id:"wa_bite",name:"A Big Bite",icon:{glyph:"pig",school:"ember"},school:"ember",range:4.8,cd:4,lock:.36,wind:.08,move:.45,
    desc:`One huge bite for ${num(WA.bite)}, very often critical. Fills ${WA.biteFeed} Appetite.\nA critical bite heals you and starts Hungry Rage again.`,
    anim(h){sfx("growl",{pitch:1.2,vol:.7});waHide(h,.36);return"gobble"},use:chomp},
   {id:"wa_lunch",name:"Hand Over the Lunch",icon:{glyph:"pot",school:"ember"},school:"ember",range:6.6,cd:12,gain:20,lock:.58,wind:.06,move:.5,keepFace:true,anim:"whirl",
    desc:`Swing the rake on its chain and pull all foes to you: ${num(WA.spin)}, then ${num(WA.slam)}.\nFor ${WA.plate} seconds your bites reach everybody around you.`,
    use(h,aim,ab){gatherAll(h,ab)}},
   {id:"wa_belly",name:"No Leftovers",icon:{glyph:"bowl",school:"ember"},school:"ember",range:7.5,cd:5,lock:.42,wind:.06,move:0,
    desc:`Only for foes below ${Math.round(WA.weak*100)}% health: ${num(WA.last)} damage, half of it to all nearby.\nLit up, it works on any foe. A kill heals you, feeds you and makes it ready again.`,
    usable:(h,a)=>C.lit(h,a)||!!waPrey(h,null,true)||"Nobody near is weak enough",
    anim(h){sfx("belly",{pitch:.8,vol:.6});gather(h,"ember",.1);return"leap"},
    use(h,aim,ab){leftovers(h,aim,ab)}},
   {id:"wa_flood",name:"Eighty Thousand Sailors",icon:{glyph:"wave",school:"rime"},school:"rime",range:9,ult:true,cd:1,lock:1,wind:.2,move:0,keepFace:true,
    desc:`The river of stars carries all foes to you and strikes for ${num(WA.ult)}.\nFor ${WA.giant} seconds you are a giant in a rage, and Four Mouthfuls costs half.`,
    anim(h){sfx("ult");h.inv=Math.max(h.inv,1);fx("column",h.x,h.z,{school:"rime",dur:.9,r:1.2});return pose("victory",.95)(h)},
    use(h,aim,ab){shake(.4);marshal(h,ab)}}
  ]};
/* for his builds (solo/build-warrior.js) */
NB.classes.warrior.kit={waRage,waGiant,leftovers,waWeak,waPrey,waSticks,waJaws,waTable,waRing,waHeal,waNeed};
/* remember the debt: statuses are gone by the time a death is announced */
NB.statuses.wa_lunch.onApply=e=>{e.owesLunch=true};NB.statuses.wa_lunch.onExpire=e=>{e.owesLunch=false};
/* ---------------- the left and the right button ---------------- */
const waLuck=(h,n)=>{if(n&&NB.chance(WA.luck)&&!C.lit(h,4))C.proc(4,9)};
NB.forms.warrior={moves:{
 L:{name:"Rake",w:1,desc:`Rakes everyone in front for ${num(WA.L)}.`,wind:.14,chain:.45,lock:.55,move:.5,lunge:2.8,range:3,arc:3,anim:"attack1",start(){sfx("swing",{pitch:.92})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,2.4,3.1*k);fx("slash",h.x,h.z,q.ang,{school:raging(h)?"ember":"steel",len:3.1*k,arc:2.4,y:1,dir:1});const n=hit(h,l,WA.L,ab,{knock:3,stop:.01,shake:.08,sfx:"rake"});waFeed(n);waLuck(h,n)}},
 LL:{name:"And Back",w:1,desc:`Rakes back for ${num(WA.LL)} and pulls foes closer.`,wind:.14,chain:.45,lock:.55,move:.5,lunge:2.8,range:3.2,arc:3,anim:"attack2",start(){sfx("swing",{pitch:.86})},
  use(h,q,ab){const k=waReach(h),l=C.cone("hero",h.x,h.z,q.ang,2.6,3.3*k);fx("slash",h.x,h.z,q.ang,{school:raging(h)?"ember":"steel",len:3.3*k,arc:2.6,y:.8,dir:-1});const n=hit(h,l,WA.LL,ab,{stop:.01,shake:.08,sfx:"rake",each:e=>haul(e,h.x+q.dx*1.5,h.z+q.dz*1.5,.3,.7)});waFeed(n);waLuck(h,n)}},
 LLL:{name:"Belly Bump",w:2,desc:`An elbow for ${num(WA.LLLa)}, then the belly for ${num(WA.LLLb)}.`,wind:.14,chain:.54,lock:.64,move:.4,lunge:2.8,range:2.6,gap:.9,arc:2.6,anim:"belly",start(){sfx("belly",{pitch:1.25,vol:.7})},
  use(h,q,ab){const k=waReach(h),L=3*k,l=C.cone("hero",h.x,h.z,q.ang,2.2,L);fx("burst",h.x+q.dx*1.2,1.1,h.z+q.dz*1.2,{school:"steel",n:7,speed:5,size:.14});const n=hit(h,l,WA.LLLa,ab,{kind:"second",stop:0,shake:.05,sfx:"hitSteel"});waFeed(n);waLuck(h,n);
   C.after(.1,()=>{if(!h.alive)return;sfx("belly");h.kx+=q.dx*5;h.kz+=q.dz*5;fx("ring",h.x+q.dx*1.2,h.z+q.dz*1.2,2.2*k,{school:"ember",dur:.25});hit(h,C.cone("hero",h.x,h.z,h.face,2.4,L),WA.LLLb,ab,{heavy:true,knock:9,stop:.03,shake:.18,sfx:"hitSteel",each:e=>thrown(h,e,ab)})})}},
 H:{name:"Four Mouthfuls",w:4,desc:`Four fast bites: ${num(WA.bites[0])}, ${num(WA.bites[1])}, ${num(WA.bites[2])} and ${num(WA.bites[3])}. Starts Hungry Rage.`,school:"ember",wind:.12,chain:.5,lock:.6,move:.4,lunge:4.4,range:3.4,gap:1.1,arc:6.3,anim:"gobble",
  start(h){sfx("growl",{pitch:1.4,vol:.8});sfx("swingHeavy",{pitch:1.1});waHide(h,.6)},use:feast}
}};
/* ================================================================ PALADIN: Sha Wujing ================================================================ */
/* every number of his skills, as it strikes. Three skulls pay for one Harvest Moon; seconds, shares of full health and damage.
   beat: how far one staff blow brings his Patience; moonlit and inTide are added to each other on the great blow */
const PA={skulls:5,cost:3,
  L:62,LL:62,LLLa:26,LLLb:46,half:.5,beat:25,
  verdict:350,moonlit:.3,sure:.3,inTide:.25,mercy:.035,
  bucket:290,mark:8,
  wash:250,wet:45,tideR:4.2,tide:8,skullT:2,
  tree:180,ward:.2,heal:.18,sip:.015,low:.3,rest:25,safe:2,burst:150,
  ult:950,rings:[70,110],court:10};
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
/* nine old skulls that went this road before. Five fit round one head, three awake can judge. In his court every one counts double */
function wake(h,n){
  if(C.has(h,"pa_court"))n*=2;const v=h.vars,a=Math.floor(v.skulls+.01),over=v.skulls+n-PA.skulls;if(over>0&&v.spill)v.spill(h,Math.min(n,over));const b=Math.floor((v.skulls=Math.min(PA.skulls,v.skulls+n))+.01);if(b<=a)return;
  sfx("bone",{pitch:1+.09*b,vol:.7});if(h.wakes)for(const f of h.wakes)f(h,b-a);if(a<PA.cost&&b>=PA.cost){sfx("bellSmall",{pitch:.8});fx("ring",h.x,h.z,1.7,{school:"radiant",dur:.35});light(h.x,1.6,h.z,"radiant",26,.3,6)}
}
/* what one Harvest Moon costs him now */
const paCost=h=>PA.cost-(C.has(h,"pa_judging")?1:0);
const paAwake=h=>Math.floor((h.vars.skulls||0)+.01);
/* free when it is lit, else the skulls go back to sleep. Returns how many paid */
function paSpend(h,sure,n){if(sure)return 0;const v=h.vars;v.skulls=Math.max(0,v.skulls-n);return n}
function paRing(h){
  const v=h.vars,sz=new Float32Array(PA.skulls),im=take("skulls",()=>{const o=new T.InstancedMesh(geo("skull",SKULL),mat(),9);o.frustumCulled=false;o.castShadow=true;return o});let gap=1,hot=0,a0=0,tk=0;
  v.ring=prop({dur:1e9,drop(){give("skulls",im);v.ring=null},update(dt){const n=Math.floor(v.skulls+.01),part=v.skulls-n;if(!h.alive||!(v.skulls>0)&&sz[0]<.05)return false;
    gap=NB.damp(gap,Math.max(1,Math.ceil(v.skulls-.01)),9,dt);hot=NB.damp(hot,n>=PA.cost?1:0,7,dt);a0+=dt*(1.5+2.6*hot);im.count=PA.skulls;
    for(let i=0;i<PA.skulls;i++){sz[i]=NB.damp(sz[i],i<n?1.35+.2*hot:i===n&&part>.2?.72:.001,14,dt);const a=a0+i/gap*TAU,r=1.35+.08*sin(a0*2+i);m4.compose(v1.set(h.x+sin(a)*r,h.y+(i<n?1.35:.95)+.16*sin(NB.time*2.4+i*1.7),h.z+cos(a)*r),q1.setFromEuler(se.set(-.72+.1*sin(NB.time*3+i),.55*sin(a),.12*sin(NB.time*2+i*2),"YXZ")),vs.setScalar(Math.max(.001,sz[i])));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true;
    if(hot>.6&&(tk-=dt)<=0){tk=.11;const i=NB.irand(0,n-1),a=a0+i/gap*TAU;fx("burst",h.x+sin(a)*1.35,1.6,h.z+cos(a)*1.35,{school:"radiant",n:2,speed:.7,size:.14,up:2.4})}}});
}
/* ---- the skulls are the count, the moon is the blow: a moon as thin as an axe swings once through everybody in front ---- */
/* against one foe: moonlight on it and water under his feet are added to each other */
const paVerdict=(h,e)=>PA.verdict*(1+(e&&C.has(e,"pa_moonlit")?PA.moonlit:0)+(inWater(h)?PA.inTide:0));
function harvest(h,q,ab){
  const sure=isTrue(h,ab),k=area(h),len=5.8*k,paid=paAwake(h);paSpend(h,sure,ab.all?Math.max(paCost(h),paid):paCost(h));
  const x=h.x+q.dx*3,z=h.z+q.dz*3,l=join(paFront(h,q,2.7,5.8),C.circle("hero",h.x,h.z,1.6)),wet=inWater(h);
  sfx("slam",{pitch:.95});sfx("moon",{pitch:.75});sfx("splash",{pitch:.9});for(const i of[0,1])fx("slash",h.x,h.z,q.ang,{school:i?"radiant":"rime",len:len-i*.9,arc:3,y:1+i*.2,dir:1,heavy:!i});light(x,1.8,z,"radiant",54,.35,12);
  /* the water it cut runs on through them */
  const w=ghost("swell",SWELL,{opacity:.6,rim:.5},bendSwell),x0=h.x,z0=h.z,a=q.ang;prop({dur:.36,drop(){give("swell",w)},update(dt,o){const u=o.t/.36,d=1.6+(len-.6)*paEase(u);w.position.set(x0+q.dx*d,-.1,z0+q.dz*d);w.rotation.set(0,a,0);w.scale.set(.3+.34*u,Math.max(.02,.8*(1-u*u)),.55)}});
  if(l.length){hit(h,l,e=>paVerdict(h,e),ab,{sure,crit:e=>C.has(e,"pa_moonlit")?PA.sure:0,heavy:true,knock:9,interrupt:true,stop:.07,shake:.4,sfx:"hitHeavy",each:e=>{if(C.has(e,"pa_moonlit"))fx("column",e.x,e.z,{school:"radiant",dur:.4,r:.7})}});
    if(wet){C.heal(h,h,h.maxHp*PA.mercy,{ability:ab});fx("heal",h);sfx("heal",{vol:.5})}}
  if(ab.after)ab.after(h,q,ab,l,{sure,paid,x,z});
}
/* ---- Q: the bucket flies flat and hard, the moon jumps out and stays over their heads ---- */
const PALAMP=()=>[[cyl(.3,.3,.06,20),"#fffbe6",{r:[PI/2,0,0],glow:1.5,grad:0}],[tor(.33,.035,5,22),GOLD,{glow:.9}]];
function moonOn(h,e){
  const had=C.has(e,"pa_moonlit");C.status(e,"pa_moonlit",{src:h,dur:PA.mark});if(had)return;const m=solid("pa lamp",PALAMP);
  prop({dur:60,drop(){give("pa lamp",m)},update(dt,o){const s=C.has(e,"pa_moonlit");if(!e.alive||e.gone||!s)return false;const u=Math.min(1,o.t*7),y=(e.y||0)+(e.h||1.8)*(e.elite?1.25:1);m.position.set(e.x,y+.85+.08*sin(o.t*4+e.x),e.z);m.rotation.set(-.45,.35*sin(o.t*2.2),0);m.scale.setScalar((e.boss?2:e.elite?1.6:1.15)*(u+.35*sin(u*PI))*(s.t<1?.75+.25*sin(o.t*18):1)+.01)}});
}
function bucketOut(h,aim,ab){
  const sure=isTrue(h,ab),t=aim.target&&NB.dist(h,aim.target)<11?aim.target:null,g=t||aim.clamp(9*area(h)),p=spot(g.x,g.z,.2),r=3*area(h),x0=h.x,z0=h.z,d0=Math.hypot(p.x-x0,p.z-z0),sec=.1+d0*.013,f=solid("bucket",BUCKET);let tk=0;sfx("swing",{pitch:.85});sfx("water",{pitch:1.4,vol:.6});
  prop({dur:sec,drop(){give("bucket",f)},update(dt,o){const k=Math.min(1,o.t/sec);if(t&&t.alive&&!t.gone){p.x=t.x;p.z=t.z}const x=lerp(x0,p.x,k),z=lerp(z0,p.z,k),y=1.3+1.1*4*k*(1-k)*Math.min(1,d0/8);f.position.set(x,y,z);f.rotation.set(k*9,Math.atan2(p.x-x0,p.z-z0),0);f.scale.setScalar(1.7);if((tk-=dt)<=0){tk=.02;fx("burst",x,y,z,{school:"rime",n:3,speed:1.6,size:.2,up:.6})}}});
  C.after(sec,()=>{if(!h.alive)return;const l=C.circle("hero",p.x,p.z,r);sfx("moon",{pitch:1.1});sfx("splash");sfx("gong",{pitch:1.6,vol:.6});fx("explode",p.x,p.z,r,{school:"rime",dur:.4});fx("ring",p.x,p.z,r,{school:"radiant",dur:.35,fill:true});light(p.x,1.8,p.z,"radiant",60,.35,11);
    if(l.length){hit(h,l,PA.bucket,ab,{sure,heavy:true,interrupt:true,knock:5,from:{x:p.x,z:p.z},stop:.05,shake:.3,sfx:"hitHeavy",each:e=>{C.status(e,"stun",{dur:.6,src:h});moonOn(h,e)}});wake(h,1)}
    if(ab.after)ab.after(h,p,ab,l)});
}
/* ---- E: the river comes up under him, draws everybody in, and stays ---- */
function highTide(h,ab){
  const sure=isTrue(h,ab),x=h.x,z=h.z,R=5.4*area(h),w=ghost("tide",TIDE,{opacity:.8,rim:.3});h.vars.tideT=PA.skullT;sfx("water",{pitch:.75,vol:1.1});
  prop({dur:.5,drop(){give("tide",w)},update(dt,o){const k=o.t/.5,q=k<.4?1-.65*paEase(k/.4):.35+.65*paEase((k-.4)/.6);w.position.set(x,-.05,z);w.rotation.y=o.t*3;w.scale.set(R*q,(k<.4?.7+k:2.2*(1-(k-.4)/.6))+.01,R*q)}});
  for(const e of C.circle("hero",x,z,R*1.15)){haul(e,x,z,1.7,.8);fx("beam",e.x,.5,e.z,x,.6,z,{school:"rime",w:.18,dur:.2})}
  C.after(.2,()=>{if(!h.alive)return;sfx("wave",{pitch:1});sfx("slam",{pitch:.9});sfx("bone",{pitch:.8});fx("explode",x,z,R*.8,{school:"rime",dur:.5});for(let i=0;i<9;i++){const a=i*TAU/9;fx("burst",x+sin(a)*PA.tideR,.3,z+cos(a)*PA.tideR,{school:"rime",n:8,speed:4,size:.26,up:7})}
    light(x,2,z,"rime",60,.4,13);const p=pool(h,x,z,PA.tideR,PA.tide,ab,{keep:true});p.tideOf=true;wake(h,1);
    const l=C.circle("hero",x,z,R);if(l.length)hit(h,l,PA.wash,ab,{sure,heavy:true,knock:0,stop:.05,shake:.3,sfx:"hitHeavy",each:e=>C.status(e,"chill",{src:h})});if(ab.after)ab.after(h,p,ab,l)});
}
/* ---- R: under the moon tree. Lit up below a third of his health, there is nothing in the world that can hurt him for a moment ---- */
const PADOME=()=>[[new T.SphereGeometry(1,22,11,0,TAU,0,PI/2),"#d9f3f8",{glow:.35,grad:.4}]];
/* the ribs of the shield: thin moons that meet over his head */
const PACAGE=()=>{const l=[[tor(1.0,.035,6,48),GOLD,{p:[0,.03,0],r:[PI/2,0,0],glow:.5}],[tor(.72,.018,5,40),"#ffffff",{p:[0,.7,0],r:[PI/2,0,0],glow:.9}]];for(let i=0;i<4;i++)l.push([tor(1,.024,5,34,PI),"#ffffff",{r:[0,i/4*PI,0],glow:.9}]);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;l.push([sph(.07,8,6),"#fff3c0",{p:[sin(a)*.9,.44,cos(a)*.9],glow:1.8}])}return l};
function dome(h,sec=PA.safe){
  const m=ghost("padome",PADOME,{opacity:.3,rim:1.6,rimColor:0xe8fbff}),b=solid("pacage",PACAGE),v=h.vars;C.cleanse(h);C.status(h,"pa_dome",{src:h,dur:sec});v.domeT=v.domeOf=sec;v.knock=0;sfx("gong",{pitch:.8,vol:1.1});sfx("curtain",{pitch:.8});NB.hitstop(.05);fx("ring",h.x,h.z,3.2,{school:"radiant",dur:.4,fill:true});light(h.x,2.2,h.z,"radiant",80,.5,12);
  prop({dur:sec+.35,drop(){give("padome",m);give("pacage",b)},update(dt,o){if(!h.alive)return false;const k=Math.min(1,o.t/.16),out=Math.max(0,(o.t-sec)/.35),r=2.05*(k+.25*sin(k*PI))*(1+out*.6)*(1+.05*Math.max(0,v.knock)*sin(o.t*70));v.knock=Math.max(0,(v.knock||0)-dt*4);m.position.set(h.x,.02,h.z);m.rotation.y=o.t*.9;m.scale.set(r,r*1.12,r);b.position.copy(m.position);b.rotation.y=-o.t*.7;b.scale.copy(m.scale).multiplyScalar(1.01);b.visible=out<=0&&!(sec-o.t<.7&&sin(o.t*26)<-.3);m.material.opacity=(.26+.45*v.knock+.06*sin(o.t*5))*(1-out)}});
}
/* he leans on it, and foes would rather hit the tree */
function plantTree(h,aim,ab){
  const sure=isTrue(h,ab),paid=paAwake(h),p=spot(h.x+aim.dx*1.5,h.z+aim.dz*1.5,.5),R=3.8*area(h);paSpend(h,sure,paCost(h));
  sfx("slam",{pitch:1.1});sfx("moon");fx("explode",p.x,p.z,R,{school:"rime",dur:.45});fx("column",h.x,h.z,{school:"radiant",dur:.7,r:1});fx("ground",p.x,p.z,1,{school:"steel",dur:8});light(p.x,2.6,p.z,"radiant",60,.5,11);
  C.cleanse(h);C.heal(h,h,h.maxHp*PA.heal,{ability:ab});C.shield(h,h.maxHp*PA.ward);fx("heal",h);sfx("heal");sfx("shieldBlock",{vol:.6});if(sure)dome(h,PA.safe);
  const l=C.circle("hero",p.x,p.z,R);if(l.length)hit(h,l,PA.tree,ab,{sure,knock:10,from:p,heavy:true,stop:.06,shake:.4,sfx:"hitHeavy"});
  const tree=C.minion({name:"Moon Tree",x:p.x,z:p.z,hp:h.maxHp,maxHp:h.maxHp,speed:0,fixed:true,r:.45,h:3,mass:50,dur:8,model:figure("moontree",MOONTREE),onDeath(e){if(!h.alive)return;sfx("moon",{pitch:.8});sfx("water",{pitch:.8});fx("explode",e.x,e.z,R,{school:"rime",dur:.5});light(e.x,2,e.z,"rime",60,.4,11);const l=C.circle("hero",e.x,e.z,R);if(l.length)hit(h,l,PA.burst,ab,{kind:"second",knock:10,from:e,heavy:true,shake:.3,sfx:"hitHeavy"})}});
  let k=0,tk=0;prop({dur:8,update(dt){if(!tree.alive||tree.gone||!h.alive)return false;if((tk-=dt)>0)return;tk=1;light(tree.x,2.6,tree.z,"radiant",18,.9,8);if(NB.dist(h,tree)<4.5&&C.heal(h,h,h.maxHp*PA.sip,{quiet:true,ability:ab})>0)fx("beam",tree.x,2.4,tree.z,h.x,1.2,h.z,{school:"verdant",w:.1,dur:.35});if(k++%2===0)for(const e of C.circle("hero",tree.x,tree.z,7))if(!e.boss)C.taunt(e,tree,2.2)}});
  if(ab.after)ab.after(h,p,ab,l,{sure,paid});
}
/* ten swords of heaven for feathers. They stay as long as the status does */
function wings(h,id){
  const v=h.vars;if(v.wings&&live.includes(v.wings)){v.wings.id=id;return}
  sfx("bell",{pitch:.7});sfx("wave",{pitch:1.4,vol:.7});fx("column",h.x,h.z,{school:"radiant",dur:.7,r:1.1});fx("ring",h.x,h.z,3.4,{school:"radiant",dur:.45});light(h.x,2.2,h.z,"radiant",50,.45,12);
  const im=paMany("pa wings","pasword",PASWORD,10);let u=0;v.wings=prop({dur:1e9,id,drop(){give("pa wings",im);v.wings=null},update(dt,o){if(!h.alive||!h.model)return false;const on=!!C.has(h,o.id);u=NB.clamp(u+(on?dt*3.2:-dt*4),0,1);if(!on&&u<=0)return false;
    const e=u*u*(3-2*u)*(1+.12*sin(Math.min(1,o.t*2)*PI)),f=h.model.root.rotation.y,fl=.1*sin(o.t*4.2);for(let i=0;i<10;i++){const q=i<5?1:-1,j=i%5,el=lerp(1.35,.95-j*.36,e)+fl*(1-j*.12),ya=f+q*(PI/2+.5-.1*j)*e+(1-e)*PI,s=1.42*(1-.09*j)*Math.min(1,u*2+.02),cx=h.x-sin(f)*.32+cos(f)*q*.22,cz=h.z-cos(f)*.32-sin(f)*q*.22,d=1.05*s;paPut(im,i,cx+sin(ya)*cos(el)*d,h.y+1.35+sin(el)*d,cz+cos(ya)*cos(el)*d,-el,ya,0,s+.001)}im.instanceMatrix.needsUpdate=true}});
}
const openCourt=h=>{C.status(h,"pa_court",{src:h,dur:PA.court});wake(h,3);wings(h,"pa_court")};
/* ---- F: eight hundred miles of sand and water in three rings, then the court sits ---- */
function sands(h,ab){
  const X=h.x,Z=h.z,mo=ghost("moondisc",MOON,{opacity:.97,rim:.2}),T3=[.2,.48,.8];sfx("ult");sfx("moon",{pitch:.6});C.after(.5,()=>{if(h.alive)h.model.play("slam",{dur:.5,hit:.3})});
  prop({dur:1.7,drop(){give("moondisc",mo)},update(dt,o){const k=Math.min(1,o.t/.4),e=1-(1-k)*(1-k),out=Math.max(0,o.t-1.25)/.45;mo.position.set(X,2+4*e,Z-2.6);mo.rotation.set(-.55,0,sin(o.t)*.1);mo.scale.setScalar(Math.max(.01,(.3+.8*e)*(1-out)))}});
  T3.forEach((t,i)=>C.after(t,()=>{if(!h.alive)return;const last=i===2,r=[4.5,6.2,8.2][i]*Math.sqrt(area(h)),w=ghost("tide",TIDE,{opacity:.78,rim:.25});prop({dur:.6,drop(){give("tide",w)},update(dt,o){const k=o.t/.6,q=1-Math.pow(1-k,2.4);w.position.set(h.x,-.05,h.z);w.scale.set(.6+r*q,(1.5+i*.6)*sin(Math.min(1,k*1.05)*PI)+.01,.6+r*q)}});
    sfx("water",{pitch:.9-i*.12,vol:1.1});sfx("slam",{pitch:1-i*.1});fx("ring",h.x,h.z,r,{school:"rime",dur:.5,fill:true});fx("ground",h.x,h.z,r*.8,{school:"rime",dur:5});light(h.x,3,h.z,last?"radiant":"rime",24+i*30,.4,15);const l=C.circle("hero",h.x,h.z,r);
    if(!last){for(const e of l)haul(e,h.x,h.z,2,.6);hit(h,l,PA.rings[i],ab,{kind:"second",interrupt:true,stop:0,shake:.2,sfx:"hitHeavy"});return}
    sfx("bossSlam",{pitch:.95});fx("explode",h.x,h.z,r*.8,{school:"radiant",dur:.6});shake(.7);C.heal(h,h,h.maxHp*.2,{ability:ab});fx("heal",h);openCourt(h);
    hit(h,l,PA.ult,ab,{interrupt:true,knock:18,heavy:true,stop:.12,shake:.85,sfx:"hitHeavy",each:e=>{C.status(e,"stun",{dur:1,src:h});moonOn(h,e)}});if(ab.after)ab.after(h,h,ab,l)}));
}
[["pa_lit",{name:"In Your Water",desc:"A skull wakes every 2 seconds. Harvest Moon is stronger. 20% less damage taken.",glyph:"moon",school:"rime",harmful:false,dur:1,lasting:true,mods:{taken:.8}}],
 ["pa_moonlit",{name:"Moonlit",desc:"Takes more damage from Harvest Moon.",glyph:"moon",school:"radiant",dur:8}],
 ["pa_court",{name:"The Court Sits",desc:"Every skull counts double. 15% more damage.",glyph:"wing",school:"radiant",harmful:false,dur:10,mods:{dealt:1.15}}]].forEach(([i,d])=>NB.defStatus(i,d));
C.POW.paladin={};                     /* all his numbers are written as they strike */
const pct=v=>Math.round(v*100)+"%";
NB.classes.paladin={
  id:"paladin",melee:true,procs:true,name:"Paladin",trade:"Sandy",heroName:"Sha Wujing",title:"Who Dropped the Crystal Cup",role:"Close range. Wakes skulls in his own water, then judges with a moon",difficulty:2,color:"#4fa3ad",
  blurb:"He served the Jade Emperor until he dropped a cup at a feast. Then came a long exile in a river of sand. He has not put the baggage down since.",
  hp:250,speed:5.8,
  resource:{name:"Patience",color:"#8fd3dc",max:100,start:0,regen:0,desc:"Every staff blow that hits fills a quarter of it. When it is full, Moon in a Bucket lights up."},
  passive:{name:"Nine Who Came Before",icon:{glyph:"skull",school:"rime"},desc:`Every second staff blow wakes a skull, and so does the bucket. Three pay for one Harvest Moon.\nIn your own water another one wakes every ${PA.skullT} seconds.`},
  play:["Staff blows, the bucket and your own water wake skulls. Stand in the water of High Tide.","Mark foes with the bucket (Q), then spend three skulls with the right button: Harvest Moon.","Three skulls also buy the Moon Tree (R): health and a shield. Below 30% health it is free."],
  pips:{name:"Skulls",max:PA.skulls,color:"#e9dfc8",glyph:"skull",desc:"Harvest Moon and the Moon Tree cost three.",get:h=>h.vars.skulls||0},
  buff:{name:"The Court Sits",color:"#ffe08a",get:h=>{const s=C.has(h,"pa_court");return s?NB.clamp(s.t/PA.court,0,1):0}},
  /* the curtain he once held for the emperor comes down between them */
  back:{name:"The Curtain Comes Down",desc:"One skull wakes and you get a shield.",use(h,src){wake(h,1);C.shield(h,h.maxHp*.12);const d=paCurtain(),a=src?NB.ang(h,src):h.face;sfx("curtain",{pitch:1.1});prop({dur:.45,drop(){give("curtain",d)},update(dt,o){const k=o.t/.45;d.position.set(h.x+sin(a)*(1+k),.05,h.z+cos(a)*(1+k));d.rotation.set(.5*k*k,a,0);d.scale.set(1.1+.3*k,Math.max(.02,Math.min(1,o.t*16)*(1-k*k)),1.1)}})}},
  next(h){
    const ok=s=>!C.ready(h,h.abs[s]),near=C.circle("hero",h.x,h.z,6.5),worth=near.some(e=>e.boss||e.elite);if(!near.length)return 0;
    const n=paAwake(h),t=near.find(e=>e.boss||e.elite)||near[0];
    if(ok(4)&&(C.lit(h,4)||h.hp<h.maxHp*.5&&n>=paCost(h)))return 4;
    if(ok(5)&&(worth||near.length>3))return 5;
    if(ok(3))return 3;
    if(ok(2)&&(C.lit(h,2)||!C.has(t,"pa_moonlit")||n<PA.cost))return 2;
    /* some pages of his builds want the whole bench */
    const full=(NB.rank("sk8")&&!C.has(h,"pa_judging")||NB.rank("sk14"))&&n<PA.skulls&&!C.lit(h,1);
    if(ok(1)&&!(full&&h.hp>h.maxHp*.4))return 1;
    if(ok(2))return 2;
    return 0},
  dash:{dist:4.2,time:.21,cd:1.3,desc:"Dashing out of your own water gives a small shield.",onDash(h){land(h);fx("trail",h,{school:"rime",dur:.25});if(inWater(h)){C.shield(h,h.maxHp*.04);sfx("water",{pitch:1.4,vol:.5});fx("ring",h.x,h.z,1.2,{school:"rime",dur:.25})}}},
  init(h){begin(h,()=>({pools:[],barred:0,screen:0,skulls:h.vars.skulls||0,domeT:0,domeOf:0,wokeT:0,tideT:PA.skullT,freeT:h.vars.freeT||0}));NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("preDamage",e=>{if(e.tgt!==h||!e.src||e.src===h)return;const v=h.vars;
      if(v.domeT>0){e.cancel=true;if(e.kind==="dot"||v.wokeT>NB.time)return;v.wokeT=NB.time+.12;v.knock=1;wake(h,1);const a=NB.ang(h,e.src),x=h.x+sin(a)*2,z=h.z+cos(a)*2;sfx("bell",{pitch:1.1+.1*(v.skulls|0)});sfx("shieldBlock");fx("burst",x,1.2,z,{school:"radiant",n:14,speed:7,size:.18,up:2});light(x,1.4,z,"radiant",34,.25,7);shake(.16);if(e.src.team==="foe"&&!e.src.boss&&!e.src.fixed&&NB.dist(h,e.src)<4){e.src.kx+=sin(a)*8;e.src.kz+=cos(a)*8}return}
      if(e.kind==="dot")return;
      if(v.screen>NB.time&&Math.abs(NB.wrap(NB.ang(h,e.src)-h.face))<=1.35){
        const b=e.amount*.7;e.amount-=b;v.barred+=b;if(v.wokeT<NB.time){v.wokeT=NB.time+.12;wake(h,1)}sfx("shieldBlock");shake(.2);const x=h.x+sin(h.face)*1.2,z=h.z+cos(h.face)*1.2;fx("burst",x,1.3,z,{school:"rime",n:12,speed:6,size:.16,up:2});light(x,1.3,z,"rime",26,.2,6)}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);const on=inWater(h);keep(h,"pa_lit",on);if(v.skulls>0&&!v.ring)paRing(h);
    if(on&&NB.game.live!==0&&(v.tideT-=dt)<=0){v.tideT=PA.skullT;fx("burst",h.x,.4,h.z,{school:"rime",n:8,speed:2,size:.2,up:4});wake(h,1)}
    /* the river does not let him go: once in a while the tree is a gift */
    v.freeT-=dt;if(h.hp<h.maxHp*(v.low||PA.low)&&h.hp>0&&v.freeT<=0&&!C.lit(h,4)){v.freeT=v.rest||PA.rest;C.proc(4,10)}
    if(C.has(h,"pa_court"))h.toll=0;
    if(v.domeT>0){v.domeT-=dt;if(h.statuses.some(s=>s.def.harmful))C.cleanse(h);if(v.domeT<=0)C.cleanse(h,"pa_dome")}},
  fill(h){h.vars.skulls=PA.skulls},
  glow(h,s){return s===1?paAwake(h)>=paCost(h):s===4&&h.hp<h.maxHp*.5&&!C.ready(h,h.abs[4])},
  abilities:[
   {id:"pa_staff",name:"Moon-Tree Staff",icon:{glyph:"staff",school:"rime"},school:"rime",range:2.9,cd:0,wind:.13,move:.45,
    desc:`Hold: staff blows for ${num(PA.L)}, ${num(PA.LL)} and ${num(PA.LLLa+PA.LLLb)}, again and again.\nEvery second one wakes a skull. Every fourth lights up Moon in a Bucket.`},
   {id:"pa_heavy",name:"Harvest Moon",icon:{glyph:"moon",school:"radiant"},school:"rime",range:4.5,cd:0,wind:.18,move:.35,
    usable:(h,a)=>C.lit(h,a)||paAwake(h)>=paCost(h)||"Three skulls must be awake",
    desc:`Costs ${PA.cost} skulls. A moon cuts all foes in front for ${num(PA.verdict)}.\n${pct(PA.moonlit)} more on moonlit foes and very often critical. ${pct(PA.inTide)} more while you stand in your water. There it also heals you.`},
   {id:"pa_bucket",name:"Moon in a Bucket",icon:{glyph:"moon",school:"rime"},school:"rime",range:9,cd:6,lock:.36,wind:.1,move:.4,
    desc:`Throw a bucket: ${num(PA.bucket)} damage, a short stun, and one skull wakes.\nFoes it hits are moonlit for ${PA.mark} seconds: Harvest Moon hurts them much more.`,
    anim:h=>{gather(h,"rime",.1);return"throw"},use:bucketOut},
   {id:"pa_lowtide",name:"High Tide",icon:{glyph:"wave",school:"rime"},school:"rime",range:5,cd:13,lock:.42,wind:.12,move:.35,keepFace:true,
    desc:`The river draws foes to you and strikes for ${num(PA.wash)}. The water stays for ${PA.tide} seconds.\nIt hurts foes for ${num(PA.wet)} a second. In it a skull wakes every ${PA.skullT} seconds and you take less damage.`,
    anim(h){gather(h,"rime",.12);return"slam"},use(h,aim,ab){highTide(h,ab)}},
   {id:"pa_tree",name:"Plant the Moon Tree",icon:{glyph:"roots",school:"verdant"},school:"rime",range:2,cd:9,lock:.36,wind:.1,move:.35,anim:"slam",
    usable:(h,a)=>C.lit(h,a)||paAwake(h)>=paCost(h)||"Three skulls must be awake",
    desc:`Costs ${PA.cost} skulls. Heals ${pct(PA.heal)} of your health, gives a shield, and deals ${num(PA.tree)}. The tree draws foes.\nBelow ${pct(PA.low)} health it lights up: free, and nothing can hurt you for ${PA.safe} seconds.`,
    use:plantTree},
   {id:"pa_sands",name:"Eight Hundred Miles of Sand",icon:{glyph:"moon",school:"radiant"},school:"rime",range:8,ult:true,cd:1,lock:1.05,move:.1,anim:"curtain",keepFace:true,
    desc:`Three rings of water, the last one for ${num(PA.ult)}. You heal ${pct(.2)}.\nThen for ${PA.court} seconds every skull counts double and you deal 15% more damage.`,
    use(h,aim,ab){h.inv=Math.max(h.inv,1.1);sands(h,ab)}}
  ]};
/* for his builds (solo/build-paladin.js) */
NB.classes.paladin.kit={PA,wake,dome,moonOn,wings,openCourt,highTide,verdictOn:paVerdict,cost:paCost,awake:paAwake,spend:paSpend};
/* ======== his props ======== */
const paAt=(l,x,y,z,s=1)=>l.map(([g,c,o={}])=>{const p=o.p||[0,0,0],q=o.s===undefined?1:o.s;return[g,c,Object.assign({},o,{p:[p[0]*s+x,p[1]*s+y,p[2]*s+z],s:Array.isArray(q)?q.map(v=>v*s):q*s})]});
const paMany=(k,g,parts,n)=>{const im=take(k,()=>{const o=new T.InstancedMesh(geo(g,parts),mat(),Math.max(n,9));o.frustumCulled=false;o.castShadow=true;return o});im.count=n;return im};
const paPut=(im,i,x,y,z,rx,ry,rz,s)=>{m4.compose(v1.set(x,y,z),q1.setFromEuler(se.set(rx,ry,rz,"YXZ")),vs.setScalar(s));im.setMatrixAt(i,m4)};
const paHelix=(r0,r1,y0,y1,turns,ph=0,n=40)=>new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>{const k=i/n,a=ph+k*turns*TAU,r=lerp(r0,r1,k);return new T.Vector3(sin(a)*r,lerp(y0,y1,k),cos(a)*r)}));
const paTube=(cv,r,seg=60)=>new T.TubeGeometry(cv,seg,r,6,false);
/* a sword of heaven, blade along +z */
const PASWORD=()=>[[cone(.13,2.1,4),"#f4f8f4",{p:[0,0,.75],r:[PI/2,0,0],s:[1,1,.4],glow:.15}],[box(.52,.09,.12),GOLD,{p:[0,0,-.3],glow:.6}],[cyl(.05,.05,.42,7),RED,{p:[0,0,-.53],r:[PI/2,0,0]}],[sph(.08,7,6),GOLD,{p:[0,0,-.76],glow:.6}],[cone(.07,.4,5),RED,{p:[0,.02,-.98],r:[-PI/2,0,0]}]];
/* a moon as thin as an axe, flat, its edge towards +z */
const PASICKLE=()=>{const p=new T.Shape(),q=(b,i)=>{const a=-.12+i/22*(PI+.24),s0=sin(-.12);return[cos(a),s0+(sin(a)-s0)*b]};for(let i=0;i<=22;i++){const[x,y]=q(1,i);i?p.lineTo(x,y):p.moveTo(x,y)}for(let i=22;i>=0;i--)p.lineTo(...q(.6,i));
  return[[new T.ExtrudeGeometry(p,{depth:.07,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1}),"#f3f6ea",{r:[PI/2,0,0],glow:.18,grad:.1}]]};
/* arms of a whirlpool, radius 1 */
const PAWHIRL=()=>[0,1,2,3].map(i=>[paTube(paHelix(1,.12,.1,.02,.8,i*PI/2),.055,40),i%2?"#dff6fa":"#5fb4c8",{s:[1,3.4,1],glow:.5,grad:.3}]);

/* a prop that belongs to one blow: gone when the blow is broken off before it lands. update(t, seconds until contact, dt); tail: seconds it stays after contact */
function paWith(h,tail,drop,update){const id=(h.formId||0)+1,w=h.formHit;return prop({dur:w+tail,drop,update(dt,o){if(o.t<w-.02&&h.formId!==id)return false;return update(o.t,w,dt)}})}
/* later beats of a blow keep step with the pose when he is quicker */
const paT=(h,s)=>s/(h.mods.haste*C.mod(h,"haste"));
/* where a blow goes that does not start at his hands: it stays with its foe until it lands */
const paSpot=(h,q,c,max)=>{const p=c.p||(c.p={x:0,z:0,on:false}),t=c.target;if(t&&t.alive){p.x=t.x;p.z=t.z}else if(!p.on){const g=q.clamp(max*area(h));p.x=g.x;p.z=g.z}p.on=true;return p};
const paEase=k=>1-(1-k)*(1-k),paOne=k=>k<0?0:k>1?1:k;
const paPool=(h,x,z,r,ab)=>{const p=spot(x,z,.2);return pool(h,p.x,p.z,r,7,ab)};
/* one staff blow, however many it meets: half a skull and a quarter of his Patience. Full Patience lights the bucket */
const paBlow=(h,l,d,ab,o)=>{const n=hit(h,l,d,ab,o);if(n&&!o.kind&&!ab.slot){C.gain(PA.beat);wake(h,PA.half);if(h.res>=h.resMax-1){h.res=0;if(!C.lit(h,2))C.proc(2,9)}}return n};
const paMove=(name,w,wind,chain,lock,anim,o)=>{const s=o.start;return Object.assign({name,w,wind,chain,lock,anim,move:.35,school:"rime"},o,{start(h,q,ab,c){if(h.bat)h.bat.r=Math.min(h.bat.r,3.8);if(s)s(h,q,ab,c)}})};
const paFront=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));
const paCurtain=()=>ghost("curtain",CURTAIN,{opacity:.78,rim:.9});

NB.forms.paladin={moves:{
 L:paMove("Oar Stroke",1,.13,.44,.56,"attack1",{move:.45,range:2.9,lunge:2.6,desc:`A wide sweep for ${num(PA.L)}.`,
  start(){sfx("swing")},
  use(h,q,ab){fx("slash",h.x,h.z,q.ang,{school:"rime",len:3.1*area(h),arc:2.4,y:1.1,dir:1});paBlow(h,paFront(h,q,2.4,3.1),PA.L,ab,{knock:2,stop:.01,sfx:"staff"})}}),
 LL:paMove("Pole the Boat",1,.13,.44,.56,"attack2",{move:.45,range:3.4,lunge:2.6,arc:2,desc:`A long push for ${num(PA.LL)} to all in a line.`,
  start(){sfx("swing",{pitch:1.08})},
  use(h,q,ab){const L=4.4*area(h),x=h.x+q.dx*L,z=h.z+q.dz*L;fx("beam",h.x+q.dx*.8,1,h.z+q.dz*.8,x,.9,z,{school:"rime",w:.42,dur:.18});fx("burst",x,.9,z,{school:"rime",n:8,speed:4,size:.18,up:1});paBlow(h,join(C.line("hero",h.x,h.z,q.ang,L,1.9),C.circle("hero",h.x,h.z,1.3)),PA.LL,ab,{knock:4,stop:.01,sfx:"staff"})}}),
 LLL:paMove("Two Ripples",2,.15,.5,.6,"stomp",{move:.45,range:2.8,lunge:2.4,arc:6.3,desc:`Two ripples hit all around for ${num(PA.LLLa)} and ${num(PA.LLLb)}.`,
  start(){sfx("swing",{pitch:.9})},
  use(h,q,ab){const x=h.x+q.dx*.7,z=h.z+q.dz*.7;sfx("moon",{pitch:1.3,vol:.6});light(x,.6,z,"rime",20,.25,6);[2.9,3.8].forEach((r,i)=>C.after(i*.12,()=>{if(!h.alive)return;r*=area(h);fx("ring",x,z,r,{school:"rime",dur:.3,fill:!i});paBlow(h,C.circle("hero",x,z,r),i?PA.LLLb:PA.LLLa,ab,{knock:i?6:0,stop:i?.02:0,kind:i?undefined:"second",heavy:!!i,sfx:i?["water","staff"]:"water"})}))}}),
 H:paMove("Harvest Moon",4,.18,.56,.68,"heavy2",{move:.45,range:4.6,lunge:4,gap:2,arc:4,desc:`Costs ${PA.cost} skulls. A moon cuts all foes in front for ${num(PA.verdict)}.`,
  start(h){sfx("swingHeavy",{pitch:.85});gather(h,"radiant",.16);const m=solid("pasickle",PASICKLE),k=area(h);
    paWith(h,.26,()=>give("pasickle",m),(t,w)=>{const u=paOne((t-w+.09)/.2),o=paOne((t-w-.1)/.16),g=paEase(paOne(t/(w*.6))),a=h.face+lerp(-2.1,1.7,u*u*(3-2*u)),d=1.5+.7*sin(u*PI);m.position.set(h.x+sin(a)*d*k,lerp(2.7,1,Math.min(1,u*2.2)),h.z+cos(a)*d*k);m.rotation.set(lerp(-.7,0,u),a,0);m.scale.setScalar(Math.max(.01,3.6*k*g*(1-o)))})},
  use:harvest})
}};
/* ================================================================ ROGUE: Lady White Bone ================================================================
   Quick cuts put points of grudge on the count, one stab spends them all. Stealth turns cuts into ambushes: twice the points, twice the weight.
   Poison gathers on foes and bursts when she stabs. Whoever dies by the stab gives everything back, so she goes through a crowd without a pause */
/* cut: a quick cut; amb: the same out of the dark; per: the stab for each point; burst: each poison on whoever is stabbed; step, body: Q; fan: E; ridge, tiger: F */
const RO={max:5,cut:54,wide:70,amb:80,per:30,burst:10,step:130,body:90,fan:80,poison:3,ridge:320,tiger:700,hide:3,dance:10,gown:220,wake:.4,gran:12};
const taint=(h,e,n)=>{if(!e.alive||!(n>0))return;const k=NB.rank("rp13");/* the recipe of the build: twice as much, and more fits in */if(k&&NB.chance([0,.4,.6,.8][k]))n*=2;C.status(e,"venom",{stacks:n,src:h,power:.75,maxStacks:k>2?12:0})};
const tainted=e=>{const s=C.has(e,"venom");return s?s.stacks:0};
const maiden=h=>C.has(h,"ro_maid")?.2:0;
/* out of the dark: for as long as this lasts every cut is an ambush */
const roDark=h=>!!C.has(h,"ro_dark");
/* the first blow out of hiding shows her again. Nobody saw it coming: it is always a critical one */
function ambush(h){if(!C.has(h,"veil"))return 0;C.cleanse(h,"veil");h.vars.ambT=NB.time+.75;sfx("bone",{pitch:.7});light(h.x,1.2,h.z,"hollow",40,.25,8);papers(12,h.x,h.z,{speed:6,dur:.6});NB.hitstop(.05);return 9}
/* every stab with all points wears the next of her three faces, and the face leaves a gift */
function nextFace(h,i){
  const m=solid("face"+i,FACE[i]);sfx("paper",{pitch:1+i*.12});
  prop({dur:.8,drop(){give("face"+i,m)},update(dt,o){const k=Math.min(1,o.t*9),out=Math.max(0,o.t-.58)/.22;m.position.set(h.x+cos(h.face)*1.5,h.y+2.75+.25*k+out*.5,h.z-sin(h.face)*1.5);m.rotation.set(-.55,sin(o.t*4)*.25,0);m.scale.setScalar(Math.max(.01,1.35*k*(1-out)))}});
  papers(4,h.x,h.z,{speed:2.4,dur:.6,y:1.6});const v=h.vars;
  if(i===0)C.status(h,"ro_maid",{dur:4,src:h});else if(i===1&&NB.time-(v.granT??-99)>=RO.gran)C.status(h,"ro_gran",{dur:4,src:h});else if(i===1)C.gain(15);else{C.heal(h,h,12);C.gain(15)}
}
/* ---- she keeps count: every cut is one more hairpin in the fan behind her head ---- */
function grudge(h,n){const v=h.vars,a=v.grudge;v.grudge=Math.min(RO.max,a+n);if(v.grudge<=a)return;sfx("tock",{pitch:.9+.12*v.grudge,vol:.5});if(v.grudge>=RO.max){sfx("bellSmall",{pitch:1.25,vol:.8});fx("ring",h.x,h.z,1.5,{school:"hollow",dur:.3});light(h.x,1.8,h.z,"hollow",26,.3,6)}}
/* a stab that kills: every pin is back in the fan, her feet are free, and the next stab starts at somebody else. Each kill in a row rings a step higher */
const ROSTEP=[0,2,4,7,9,12,14,16];
function spree(h){
  const v=h.vars;if(v.spT===NB.time)return;v.spT=NB.time;v.spN=NB.time-(v.spAt??-9)<5?Math.min(7,(v.spN||0)+1):0;v.spAt=NB.time;const p=Math.pow(2,ROSTEP[v.spN]/12);
  v.grudge=RO.max;v.flyT=0;h.dashN=Math.max(h.dashN,1);h.inv=Math.max(h.inv,.08);h.formNext=Math.min(h.formNext,h.formT+.1);h.str="";
  sfx("bellSmall",{pitch:1.1*p,vol:.9});for(let i=0;i<4;i++)C.after(.03+i*.035,()=>sfx("tock",{pitch:(.9+.12*i)*p,vol:.4}));
  fx("ring",h.x,h.z,2.1,{school:"hollow",dur:.32});fx("aura",h,{school:"hollow",dur:.35,r:1});papers(8,h.x,h.z,{speed:3.5,dur:.6,y:1.4});light(h.x,1.8,h.z,"hollow",34,.3,7)}
function roFan(h){
  const v=h.vars,N=RO.max,sz=new Float32Array(N),im=paMany("rofan","ropin",ROPIN,N);let was=0,tk=0;
  v.fan=prop({dur:1e9,drop(){give("rofan",im);v.fan=null},update(dt){if(!h.alive)return false;const n=v.flyT>NB.time?0:v.grudge,full=n>=N;if(n>was)for(let i=was;i<n;i++)sz[i]=1.05;was=n;let on=false;
    for(let i=0;i<N;i++){sz[i]=i<n?NB.damp(sz[i],full?.62:.54,11,dt):NB.damp(sz[i],0,30,dt);if(sz[i]>.02)on=true;const b=(i-2)*.47;q1.setFromEuler(se.set(-.5,0,-b+(full?.03*sin(NB.time*30+i*2):0),"YXZ"));v2.set(0,.34,0).applyQuaternion(q1);m4.compose(v1.set(h.x+v2.x,h.y+1.78+v2.y,h.z-.12+v2.z),q1,vs.setScalar(Math.max(.001,sz[i])));im.setMatrixAt(i,m4)}
    im.visible=on;if(on)im.instanceMatrix.needsUpdate=true;if(full&&(tk-=dt)<=0){tk=.13;const b=(NB.irand(0,4)-2)*.47;fx("burst",h.x+sin(b)*1.3,h.y+1.8+cos(b)*1.1,h.z-.6*cos(b),{school:"hollow",n:2,speed:.6,size:.13,up:1.6})}}});
}
/* and on a stab all of them fly */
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
/* points the stab counts: a lit one is always as strong as five and costs none */
const roCount=(h,ab)=>isTrue(h,ab)?RO.max:h.vars.grudge;
const ROGOWN={id:"ro_gown",name:"That Was Not Her",school:"hollow"};
/* whom does she mean: the locked foe, the one under the cursor, or the first one that way */
function roMark(h,aim,far){
  const ok=t=>t&&t.alive&&!t.gone&&!t.untargetable&&NB.dist(h,t)-t.r<far;
  if(ok(NB.lock))return NB.lock;if(ok(aim.target))return aim.target;
  let b=null,m=1e9;for(const e of C.foesOf("hero")){if(!ok(e)||!C.sees(e))continue;const a=Math.abs(NB.wrap(NB.ang(h,e)-aim.ang)),q=NB.dist(h,e)*(1+a*1.4);if(q<m){m=q;b=e}}
  return b;
}
const roFront=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));
/* the first cut out of hiding may come from far away: she is already behind you */
const roMove=(name,w,wind,chain,lock,anim,o)=>{
  const m=paMove(name,w,wind,chain,lock,anim,Object.assign({school:"hollow",move:.5},o)),u=m.use,s0=m.start;
  m.start=(h,q,ab,c)=>{const t=c.target;if(t&&t.alive&&C.has(h,"veil")&&NB.dist(h,t)<9)q.ang=roBehind(h,t,NB.ang(h,t),1);if(s0)s0(h,q,ab,c)};
  m.use=(h,q,ab,c)=>{c.sure=ambush(h);u(h,q,ab,c)};
  return m;
};
/* ---- a cut: one point, two when it is critical. Out of the dark it is an ambush: two points and twice the weight ---- */
function roHit(h,l,d,ab,o={}){
  const v=h.vars,amb=o.amb,n=hit(h,l,d,ab,Object.assign({},o,{crit:(o.crit||0)+maiden(h)+(amb?.2:0),
    each(e){taint(h,e,o.dose||1);fx("cut",e,h.face,v.cutN=(v.cutN||0)+1,amb?1.7:ab.form==="LLL"?1.35:1)}}));
  if(n)grudge(h,amb||v.critT===NB.time?2:1);
  return n;
}
const roCut=(i,o)=>{
  const s=i%2?-1:1,wide=i===2;
  return roMove(o.name,o.w,.09,o.chain,o.lock,o.anim,{school:i%2?"hollow":"steel",range:2.6,lunge:3.4,desc:o.desc,
   start(h){const amb=roDark(h)||C.has(h,"veil");sfx("stab",{pitch:1+.1*i});if(amb){sfx("stealth",{pitch:1.5,vol:.45});papers(3,h.x,h.z,{speed:3,dur:.5})}},
   use(h,q,ab,c){
    const amb=roDark(h)||c.sure>0,t=c.target;ab.w=amb?wide?3:2:o.w;
    /* every third step she changes sides */
    if(amb&&!i&&t&&t.alive&&NB.dist(h,t)<5&&!c.sure)q.ang=roBehind(h,t,NB.ang(h,t),.95);
    const a=q.ang,L=(amb?3.3:wide?3:2.7)*area(h);
    if(wide)for(const k of[-1,1])fx("slash",h.x,h.z,a+k*.5,{school:k>0?"hollow":"steel",len:L,arc:1.7,y:1.12+k*.12,dir:-k,heavy:true});
    else fx("slash",h.x,h.z,a+s*.2,{school:amb||i?"hollow":"steel",len:L,arc:amb?2.2:1.7,y:1.05+.2*i,dir:s,heavy:amb});
    if(amb){fx("beam",h.x+sin(a)*.4,1.15,h.z+cos(a)*.4,h.x+sin(a)*(L+.4),1.1,h.z+cos(a)*(L+.4),{school:"hollow",w:.26,dur:.13});light(h.x+sin(a)*1.6,1.2,h.z+cos(a)*1.6,"hollow",24,.18,6)}
    roHit(h,roFront(h,q,amb||wide?2.4:2,amb||wide?3.1:2.7),amb?RO.amb:wide?RO.wide:RO.cut,ab,{amb,crit:c.sure,knock:amb?3:1.6,heavy:amb||wide,sfx:amb?["stab","hitHeavy"]:wide?["stab","bone"]:"stab"});
   }});
};
/* ---- the stab. What each of her faces does with it, only to be seen: the basket, the cane, the beads ---- */
const roShow=[
 (h,q,c)=>{const m=solid("robasket",ROBASKET);paWith(h,.6,()=>give("robasket",m),(t,w)=>{const p=paSpot(h,q,c,3),k=paOne((t-w+.06)/.1),o=t-w,e=paOne((o-.35)/.25);if(o<0)m.position.set(p.x,-1.1+1.1*k,p.z);else m.position.set(m.position.x,Math.max(0,.1+9*o-13*o*o),m.position.z);m.rotation.set(o>0?o*9:0,h.face,0);m.scale.setScalar(1.9*(1-e)+.01)})},
 (h,q,c)=>{const m=solid("rocane",ROCANE);paWith(h,.24,()=>give("rocane",m),(t,w)=>{const a=h.face-2.4+TAU*.92*paOne((t-w*.4)/(w*.6+.16)),g=paEase(paOne(t/(w*.45))),o=paOne((t-w-.14)/.1);m.position.set(h.x,lerp(1.5,.6,g),h.z);m.rotation.set(.06,a,0);m.scale.setScalar(Math.max(.01,1.02*area(h)*g*(1-o)))})},
 (h,q,c)=>{const N=16,im=paMany("robead","robead",ROBEAD,N),x0=h.x,z0=h.z;sfx("beads");paWith(h,.3,()=>give("robead",im),(t,w)=>{const p=paSpot(h,q,c,3),u=paEase(paOne(t/(w*.45))),f=paOne((t-w*.5)/(w*.5)),o=paOne((t-w)/.3),r=lerp(2.9,.72,f*f*f)+o*o*5;for(let i=0;i<N;i++){const a=i/N*TAU+t*7,d=paOne(u*1.5-i/N*.5),x=lerp(x0,p.x+sin(a)*r,d),z=lerp(z0,p.z+cos(a)*r,d);paPut(im,i,x,1.1+.22*sin(a*2+t*4)+(o>0?2.2*o*(1-o)*2:0),z,0,a,t*6,(i?1:1.7)*(1-o)*Math.min(1,t*12))}im.instanceMatrix.needsUpdate=true})}];
/* all poison on whoever is stabbed bursts. The build can make it stay and jump over */
function roBurst(h,l,ab,sure){
  const stay=NB.rank("rp7"),got=[];
  for(const e of l){const n=tainted(e);if(!n)continue;got.push([e,n]);if(!stay)C.cleanse(e,"venom")}
  if(!got.length)return;
  C.after(.09,()=>{if(!h.alive)return;sfx("splash",{pitch:1.2,vol:.8});sfx("pop",{pitch:.8});
    for(const[e,n]of got){if(!e.alive||e.gone)continue;fx("explode",e.x,e.z,.9+.09*n,{school:"venom",dur:.35});fx("burst",e.x,1.2,e.z,{school:"venom",n:5+n,speed:6,size:.2,up:4});hit(h,[e],RO.burst*n,ab,{kind:"second",school:"venom",crit:sure?0:maiden(h),stop:0,shake:.03,sfx:null})}
    if(!stay)return;const[t,n]=got.reduce((a,b)=>b[1]>a[1]?b:a),r=4.2*area(h);fx("ring",t.x,t.z,r,{school:"venom",dur:.4});
    for(const e of C.circle("hero",t.x,t.z,r)){if(e===t)continue;fx("beam",t.x,1,t.z,e.x,1.1,e.z,{school:"venom",w:.2,dur:.2});taint(h,e,Math.max(0,n-tainted(e)))}});
}
/* a stab with all points on the count: always critical, quick hands for the whole time, and now and then the fan of pins lights up */
function roFull(h,e){
  const v=h.vars;C.status(h,"ro_fast",{dur:RO.max,src:h});
  if(NB.chance(RO.wake)&&!C.lit(h,3)&&!(v.wakeT>NB.time)){v.wakeT=NB.time+4;C.after(.12,()=>{if(h.alive){C.proc(3,9);papers(8,h.x,h.z,{speed:3,dur:.8,y:1.6})}})}
  if(!e)return;fx("cut",e,h.face,1,2.3);fx("cut",e,h.face,2,2.3);NB.hitstop(.09);shake(.4);sfx("bone",{pitch:.55,vol:1.3});sfx("execute",{pitch:1.1,vol:.8});fx("explode",e.x,e.z,1.9,{school:"hollow",dur:.4});papers(12,e.x,e.z,{speed:7,dur:.7});light(e.x,1.6,e.z,"hollow",56,.35,10);
}
NB.forms.rogue={moves:{
 L:roCut(0,{name:"Thin Cut",w:1,chain:.45,lock:.5,anim:"attack1",desc:`A quick cut for ${num(RO.cut)} damage and one poison.`}),
 LL:roCut(1,{name:"The Other Hand",w:1,chain:.45,lock:.5,anim:"attack2",desc:`The second blade: ${num(RO.cut)} damage and one poison.`}),
 LLL:roCut(2,{name:"Scissors",w:2,chain:.54,lock:.62,anim:"attack3",desc:`Both blades close at once: ${num(RO.wide)} damage in a wide arc.`}),
 H:roMove("Three Faces, One Knife",3,.2,.56,.7,(h,ab)=>roCount(h,ab)>=RO.max?["heavy1","whirl","attack3"][h.vars.faceN%3]:"attack3",{range:3.2,lunge:7.6,gap:1,arc:3,desc:`${num(RO.per)} damage for each point of grudge to all foes in front. Poison on them bursts for ${num(RO.burst)} each.\nWith ${RO.max} points it is always critical.`,
  start(h,q,ab,c){
    const v=h.vars,full=roCount(h,ab)>=RO.max;sfx("swing",{pitch:1.3});sfx("stealth",{pitch:1.3});
    if(h.rush){papers(8,h.x,h.z,{speed:3,dur:.7});fx("burst",h.x,1,h.z,{school:"hollow",n:8,speed:3,size:.2,up:1})}roHide(h);roPins(h,q,c,roCount(h,ab));
    if(full){sfx("swingHeavy",{pitch:1.1});paSpot(h,q,c,3);roShow[v.faceN%3](h,q,c)}
  },
  use(h,q,ab,c){
    const v=h.vars,free=isTrue(h,ab),n=roCount(h,ab),full=v.full=n>=RO.max,a=q.ang,t=c.target,s=sin(a),k=cos(a),r=area(h);ab.w=full?5:n>2?4:3;ab.grim=full;
    const x=t&&t.alive?t.x:h.x+s*2,z=t&&t.alive?t.z:h.z+k*2,l=join(roFront(h,q,2.7,3.7),C.circle("hero",x,z,2.2*r));
    sfx("bone",{pitch:.8});for(const g of full?[-.5,.5]:[0])fx("slash",h.x,h.z,a+g,{school:g>0?"steel":"hollow",len:(3+.15*n)*r,arc:2.5,y:1.1+g*.3,dir:g>0?1:-1,heavy:true});
    fx("beam",h.x+s*.4,1.2,h.z+k*.4,h.x+s*4,1.1,h.z+k*4,{school:"steel",w:.2+.04*n,dur:.15});light(x,1.2,z,"hollow",20+5*n,.24,7);
    const mul=n+[0,.03,.05,.07][NB.rank("rd13")]*n*n,sure=full;v.killT=0;
    const got=hit(h,l,RO.per*mul,ab,{crit:sure?9:maiden(h),knock:3+n,heavy:true,shake:.1+.03*n,sfx:["stab","hitHeavy"]});if(!got)return;
    if(!free)v.grudge=full&&NB.rank("rd13")>2?2:0;C.gain(5*n);const dead=l.some(e=>!e.alive&&e.team==="foe");
    if(full){nextFace(h,v.faceN%3);v.faceN++;roFull(h,l[0])}else if(!C.has(h,"ro_fast"))C.status(h,"ro_fast",{dur:n,src:h});
    roBurst(h,l.filter(e=>e.alive),ab,sure);if(dead)C.after(0,()=>{if(h.alive)spree(h)});
  }})
}};

/* ---- Q: she is behind somebody. What stood there a moment ago draws the foes and bursts ---- */
function roStep(h,aim,ab,make){
  const v=h.vars,x=h.x,z=h.z,sure=isTrue(h,ab),t=roMark(h,aim,9*area(h));v.from={x,z};
  sfx("stealth",{pitch:1.1});sfx("paper",{pitch:.8});fx("burst",x,1,z,{school:"hollow",n:16,speed:4,size:.26,up:2});papers(10,x,z,{speed:4,dur:.9});h.inv=Math.max(h.inv,.32);
  (make||roLeave)(h,x,z,ab,sure);
  if(!t){travel(h,x+aim.dx*5,z+aim.dz*5,.14,{hide:true});C.status(h,"veil",{dur:2,src:h});return}
  const a=roBehind(h,t,NB.ang(h,t),1);h.kx=h.kz=0;fx("beam",x,1.1,z,h.x,1.1,h.z,{school:"hollow",w:.34,dur:.2});fx("trail",h,{school:"hollow",dur:.2});
  C.after(.1,()=>{if(!h.alive)return;const g=t.alive?h.face=NB.ang(h,t):a,l=join(C.cone("hero",h.x,h.z,g,2.4,3.4*area(h)),t.alive?[t]:[]);v.ambT=NB.time+.75;
    for(const s of[-.35,.35])fx("slash",h.x,h.z,g+s,{school:s>0?"hollow":"steel",len:3.4*area(h),arc:2,y:1.1+s,dir:s>0?-1:1,heavy:true});fx("beam",h.x,1.2,h.z,h.x+sin(g)*4,1.1,h.z+cos(g)*4,{school:"steel",w:.3,dur:.15});light(t.x,1.4,t.z,"hollow",40,.26,8);sfx("bone",{pitch:.75});
    const n=hit(h,l,RO.step,ab,{sure,crit:9,knock:4,heavy:true,stop:.05,shake:.22,sfx:["stab","hitHeavy"],each:e=>{taint(h,e,2);fx("cut",e,g,v.cutN=(v.cutN||0)+1,1.9)}});
    if(n)grudge(h,2);v.stepT=NB.time+3;if(l.some(e=>!e.alive))roBack(h);
  });
}
/* the one she came for is dead: she can do it again at once */
function roBack(h){const v=h.vars,a=h.abs[2];if(!(v.stepT>NB.time)||!a)return;v.stepT=0;a.cdT=0;C.gain(10);sfx("bellSmall",{pitch:1.6,vol:.6});fx("ring",h.x,h.z,1.6,{school:"steel",dur:.25});papers(5,h.x,h.z,{speed:3,dur:.5,y:1.5})}
function roLeave(h,x,z,ab,sure){
  const r=3.4*area(h),body=h.vars.body=C.minion({name:"A Body",x,z,face:h.face,hp:45,maxHp:45,speed:0,fixed:true,ghost:true,r:.45,mass:20,dur:1.3,sway:.09,model:figure("gown",GOWN),onDeath(e){
    sfx("paper",{pitch:.7});sfx("bone",{pitch:.7});fx("explode",e.x,e.z,r,{school:"hollow",dur:.4});light(e.x,1.3,e.z,"hollow",45,.35,9);papers(24,e.x,e.z,{speed:8,dur:1});e.model.root.visible=false;
    if(h.alive)hit(h,C.circle("hero",e.x,e.z,r),RO.body,ab,{sure,kind:"second",knock:8,from:e,heavy:true,stop:.03,shake:.25,sfx:"hitHeavy",each:f=>taint(h,f,2)})}});
  for(const e of C.circle("hero",x,z,8))if(!e.boss)C.taunt(e,body,1.3);
}
/* ---- E: a flock of pins to all sides. Each foe it finds is one more thing to remember ---- */
function roScatter(h,aim,ab){
  const v=h.vars,sure=isTrue(h,ab),R0=5.4*area(h),N=18,im=paMany("rofling","ropin",ROPIN,N),x=h.x,z=h.z,seen=new Set();let n=0;
  sfx("paper",{pitch:1.1});sfx("swing",{pitch:1.5});sfx("ringstaff",{pitch:1.6,vol:.5});papers(sure?26:16,x,z,{speed:9,dur:.6,y:1.1});fx("ring",x,z,R0,{school:"hollow",dur:.32});if(sure){fx("ring",x,z,R0*.7,{school:"radiant",dur:.3});light(x,1.5,z,"hollow",60,.3,11)}
  h.inv=Math.max(h.inv,.2);
  prop({dur:.34,drop(){give("rofling",im)},update(dt,o){
    const k=paEase(paOne(o.t/.26)),d=.5+R0*k,out=paOne((o.t-.24)/.1);
    for(let i=0;i<N;i++){const a=i/N*TAU+.4*k+h.face*0;m4.compose(v1.set(x+sin(a)*d,1.05+.12*(i%3),z+cos(a)*d),q1.setFromEuler(se.set(-PI/2,a,0,"YXZ")),vs.setScalar((sure?.95:.72)*(1-out)+.001));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true;
    const l=C.circle("hero",x,z,Math.min(R0,d+.3)).filter(e=>!seen.has(e));if(!l.length)return;l.forEach(e=>seen.add(e));
    n+=hit(h,l,RO.fan,ab,{sure,interrupt:true,crit:maiden(h),knock:2.5,from:{x,z},stop:.03,shake:.14,sfx:["stab","bone"],each:e=>{taint(h,e,RO.poison);fx("cut",e,NB.ang({x,z},e),v.cutN=(v.cutN||0)+1,1.3)}});
    grudge(h,sure?RO.max:l.length)}});
}
/* ---- R: nobody there ---- */
function roVanish(h){
  const v=h.vars;sfx("stealth",{pitch:.9});sfx("gust",{pitch:1.4,vol:.6});papers(34,h.x,h.z,{speed:7,dur:1.1});papers(12,h.x,h.z,{ref:h,r:1.4,dur:RO.hide,y:1.1});fx("explode",h.x,h.z,2.2,{school:"hollow",dur:.35});fx("ring",h.x,h.z,2.6,{school:"hollow",dur:.35});light(h.x,1.5,h.z,"hollow",44,.35,9);
  h.inv=Math.max(h.inv,.4);C.status(h,"veil",{dur:RO.hide,src:h});C.status(h,"swift",{dur:RO.hide,src:h});roShade(h,RO.hide+.6);
}
function roShade(h,sec){const s=C.has(h,"ro_dark");if(s&&s.t>sec)return;h.vars.darkMax=sec;C.status(h,"ro_dark",{dur:sec,src:h})}
/* ---- F: the ridge wakes, she dances, and at the end comes the one the ridge is named after ---- */
function roRidge(h,aim,ab){
  const v=h.vars,r=6.5*area(h),x=h.x,z=h.z,B=.36;sfx("ult");sfx("bone",{pitch:.5,vol:1.2});h.inv=Math.max(h.inv,.9);ridge(h,r,[B]);fx("ground",x,z,r,{school:"steel",dur:4});shake(.4);papers(26,x,z,{ref:h,r:5,dur:1.2,y:1.6,spread:4});
  C.after(B,()=>{if(!h.alive)return;sfx("bone",{pitch:.7,vol:1.2});sfx("slam",{pitch:1});fx("ring",x,z,r,{school:"hollow",dur:.35});light(x,3,z,"hollow",36,.3,14);
    for(const e of C.circle("hero",x,z,r+1))haul(e,x,z,2.4,.4);hit(h,C.circle("hero",x,z,r),RO.ridge,ab,{heavy:true,stop:.07,shake:.55,sfx:"hitHeavy",each:e=>taint(h,e,4)});
    grudge(h,RO.max);roShade(h,RO.dance);fx("aura",h,{school:"hollow",dur:RO.dance,r:1});v.tigerT=NB.time+RO.dance;v.tigerAb=ab});
}
function roTiger(h,ab){
  const t=NB.lock&&NB.lock.alive&&NB.dist(h,NB.lock)<12?NB.lock:C.nearest("hero",h.x,h.z,12);if(!t)return;
  const m=solid("rotiger",ROTIGER),a=NB.ang(h,t),x0=h.x-sin(a)*3.4,z0=h.z-cos(a)*3.4,W=.5,p={x:t.x,z:t.z};let tk=0;sfx("bossRoar",{pitch:1.5,vol:.55});sfx("growl",{pitch:.8});fx("ring",x0,z0,2.4,{school:"hollow",dur:.4});
  prop({dur:W+.3,drop(){give("rotiger",m)},update(dt,q){const T0=q.t;if(T0<W&&t.alive){p.x=t.x;p.z=t.z}const k=paOne((T0-W*.38)/(W*.62)),g=paEase(paOne(T0/(W*.35))),o=paOne((T0-W-.08)/.22);m.position.set(lerp(x0,p.x-sin(a)*1.6*(1-o),k)+sin(a)*o*1.4,4.4*k*(1-k)-1.2*(1-g)-.25*k-1.6*o,lerp(z0,p.z-cos(a)*1.6*(1-o),k)+cos(a)*o*1.4);m.rotation.set(lerp(-.55,.5,k),a,0);m.scale.setScalar(Math.max(.01,1.85*g*(1-o*.9)));if((tk-=dt)<=0){tk=.05;papers(2,m.position.x,m.position.z,{speed:2,dur:.6,y:m.position.y+1})}}});
  C.after(W,()=>{if(!h.alive)return;const r=4.2*area(h),s=sin(a),k=cos(a);sfx("bite",{pitch:.6,vol:1.4});sfx("slam",{pitch:.7});for(const g of[-.7,0,.7])fx("slash",p.x-s*2.6+k*g*1.3,p.z-k*2.6-s*g*1.3,a,{school:g?"steel":"hollow",len:5,arc:1,y:1.1+g*.3,dir:1,heavy:!g});fx("explode",p.x,p.z,r,{school:"hollow",dur:.55});thump(p.x,p.z,"hollow",3,50);light(p.x,2,p.z,"hollow",80,.5,14);papers(24,p.x,p.z,{speed:9,dur:1});
    hit(h,C.circle("hero",p.x,p.z,r),RO.tiger,ab,{crit:9,knock:12,heavy:true,stop:.09,shake:.7,from:{x:h.x,z:h.z},sfx:"hitHeavy",each:e=>taint(h,e,3)})});
}
/* the numbers in the texts are the true ones: no factor on her skills */
C.POW.rogue={2:[1],3:[1],4:[1],5:[1]};
NB.classes.rogue={
  id:"rogue",melee:true,procs:true,name:"Rogue",trade:"Demon of White Tiger Ridge",heroName:"Lady White Bone",title:"Struck Down Three Times",role:"Close range. Counts to five with quick cuts, then one deadly stab",difficulty:3,color:"#d8c9e6",
  blurb:"The monkey hit her three times, in three disguises. She left a body each time and kept the grudge. Now she walks west behind them.",
  play:["Hold the attack: every cut adds a point of grudge.","At 5 points press the right button: a sure critical stab. If it kills, all 5 points come back.","Strike out of the dark with Q and R. When E lights up, it fills all 5 points."],
  hp:240,speed:6.7,
  resource:{name:"Composure",color:"#cdb9e4",max:100,start:100,regen:11,desc:"Fuels skills. Fills by itself, and each point you spend gives 5."},
  passive:{name:"She Keeps Count",icon:{glyph:"bone",school:"hollow"},desc:`Every cut adds a point of grudge, a critical one 2, up to ${RO.max}. The stab spends them all.\nWith all ${RO.max} it is always critical, her blades are 30% faster for ${RO.max} seconds and she wears the next of her three faces: more critical chance, the next hit misses you (at most every ${RO.gran} seconds), or ${num(12)} health.\nIf the stab kills, all ${RO.max} come back at once. A dodge at the last moment gives all ${RO.max} too.`},
  /* struck back: what the foe hits is a gown of paper, and she stands behind it */
  back:{name:"That Was Not Her",desc:`The blow tears a paper gown that bursts for ${num(RO.gown)} damage. You stand behind the foe.\nGives 1 point of grudge.`,use(h,src){
    const x=h.x,z=h.z;grudge(h,1);sfx("stealth",{pitch:1.2});papers(12,x,z,{speed:4,dur:.9});roBody(h,x,z,h.face,.32,RO.gown,3.2,ROGOWN);if(!src||!src.alive)return;
    const a=NB.ang(h,src);fx("beam",x,1.1,z,src.x,1.1,src.z,{school:"hollow",w:.4,dur:.2});h.kx=h.kz=0;roBehind(h,src,a,1);fx("burst",h.x,1,h.z,{school:"hollow",n:14,speed:4,size:.22,up:2})}},
  pips:{name:"Grudge",max:RO.max,color:"#d9b8ff",glyph:"bone",desc:"Cuts add points, the stab spends them all. If it kills, they all come back.",get:h=>h.vars.grudge||0},
  buff:{name:"Quick Hands",color:"#e9d6ff",get(h){const d=C.has(h,"ro_dark"),s=C.has(h,"ro_fast");return d?Math.min(1,d.t/(h.vars.darkMax||RO.hide)):s?Math.min(1,s.t/RO.max):0}},
  dash:{dist:5.2,time:.18,cd:.95,desc:"Foes you dash through are poisoned.",onDash(h){land(h);h.vars.grazed=[];sfx("paper",{pitch:1.3,vol:.6});fx("trail",h,{school:"hollow",dur:.22});papers(6,h.x,h.z,{speed:2.5,dur:.7})}},
  init(h){
    begin(h,()=>({grazed:[],grudge:h.vars.grudge||0,faceN:h.vars.faceN||0,flyT:0,tigerT:0,stepT:0}));NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("damage",e=>{if(e.src===h&&e.crit&&e.ability&&e.ability.slot===0&&e.kind==="hit")h.vars.critT=NB.time});
    NB.runOn("death",e=>{if(e.ent&&e.ent.team==="foe"&&e.src===h)C.after(0,()=>{if(h.alive)roBack(h)})});
    NB.runOn("perfect",e=>{if(e.h===h)grudge(h,RO.max)});
    NB.runOn("preDamage",e=>{if(e.tgt!==h||!e.src||e.kind==="dot"||!C.has(h,"ro_gran"))return;e.cancel=true;h.vars.granT=NB.time;C.cleanse(h,"ro_gran");h.inv=Math.max(h.inv,.35);sfx("paper",{pitch:.8});sfx("dodge");papers(14,h.x,h.z,{speed:5,dur:.8});fx("burst",h.x,1,h.z,{school:"hollow",n:12,speed:4,size:.2,up:2})})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);noWait(h);if(!v.fan&&v.grudge>0)roFan(h);
    if(v.tigerT&&NB.time>=v.tigerT){v.tigerT=0;roTiger(h,v.tigerAb)}
    if(roDark(h)&&(v.shT=(v.shT||0)-dt)<=0){v.shT=.12;papers(1,h.x,h.z,{speed:1.4,dur:.7,y:1.1})}
    if(h.dashT>0)for(const e of C.circle("hero",h.x,h.z,.8))if(!v.grazed.includes(e)){v.grazed.push(e);taint(h,e,1);fx("burst",e.x,1.1,e.z,{school:"hollow",n:5,speed:2.5,size:.14,up:1})}},
  glow:(h,s)=>s===1&&h.vars.grudge>=RO.max,
  /* what a good player presses now */
  next(h){
    const n=h.vars.grudge,up=s=>!C.ready(h,h.abs[s]),t=NB.lock&&NB.lock.alive?NB.lock:C.nearest("hero",h.x,h.z,9),near=C.circle("hero",h.x,h.z,5).length;if(!t)return 0;
    if(n>=RO.max||n>1&&t.hp<RO.per*n*h.mods.dmg&&!t.plate)return 1;
    if(C.lit(h,3)&&near)return 3;
    if(up(5)&&near)return 5;
    if(!roDark(h)){if(up(2)&&n<4)return 2;if(up(4)&&(n<3||NB.rank("rp3")))return 4}
    if(up(3)&&(near>1&&n<4||near&&tainted(t)<3))return 3;
    return 0;
  },
  abilities:[
   {id:"ro_blades",name:"Two Thin Blades",icon:{glyph:"twinblade",school:"hollow"},school:"steel",range:2.5,cd:0,combo:3,move:.6,lock:.42,wind:.09,anim:"attack1",
    desc:`Very fast cuts for ${num(RO.cut)} damage. Each poisons and adds a point of grudge, a critical one 2.`},
   {id:"ro_heavy",name:"Three Faces, One Knife",icon:{glyph:"mask",school:"hollow"},school:"hollow",range:3.2,cd:0,lock:.64,wind:.2,anim:"attack3",usable:(h,a)=>h.vars.grudge>0||C.lit(h,1)||"No grudge yet. Cut first",
    desc:`Leap at a foe and stab all in front for ${num(RO.per)} damage for each point of grudge. Poison on them bursts for ${num(RO.burst)} each.\n${RO.max} points: always critical, and it may light Scatter Like Paper.`},
   {id:"ro_body",name:"Leave a Body Behind",icon:{glyph:"cloak",school:"hollow"},school:"hollow",range:9,cd:8,cost:20,lock:.32,move:.4,anim:"attack3",
    desc:`Step behind a foe and stab for ${num(RO.step)}: always critical, 2 points. The body you leave draws foes and bursts for ${num(RO.body)}.\nIf a foe falls within 3 seconds, you can do it again at once.`,
    use:(h,aim,ab)=>roStep(h,aim,ab)},
   {id:"ro_gust",name:"Scatter Like Paper",icon:{glyph:"butterfly",school:"hollow"},school:"hollow",range:5,cd:6,cost:25,lock:.26,move:.7,interrupt:true,anim:"spin",
    desc:`Pins fly to all sides for ${num(RO.fan)} damage and ${RO.poison} poison. Every foe hit adds a point.\nInterrupts foes. When it is lit it fills all ${RO.max} points.`,
    use:roScatter},
   {id:"ro_money",name:"Nobody There",icon:{glyph:"mask",school:"steel"},school:"hollow",range:8,cd:15,cost:0,lock:.14,move:1,anim:"release",
    desc:`Vanish for ${RO.hide} seconds. The next blow is critical and comes from behind.\nFor as long every cut is an ambush: ${num(RO.amb)} damage and 2 points.`,
    use:h=>roVanish(h)},
   {id:"ro_ridge",name:"What the Ridge Is Made Of",icon:{glyph:"skull",school:"hollow"},school:"hollow",range:6.5,ult:true,cd:1,lock:.7,move:.1,anim:pose("victory",.8),
    desc:`Giant ribs close on all foes nearby for ${num(RO.ridge)}. Then for ${RO.dance} seconds every cut is an ambush.\nAt the end the White Tiger of the ridge leaps on a foe for ${num(RO.tiger)}.`,
    use:roRidge}
  ]};
/* for the build of hers, in a file of its own */
(NB.kit=NB.kit||{}).rogue={RO,roStep,roLeave,roBack,roScatter,roVanish,roShade,roDark,roMark,roTiger,noWait};
/* ================================================================ MONK: Sun Wukong ================================================================
   He never does the same thing twice. Four tricks and as many ways to order them: each new one makes everything heavier, up to six times.
   Knocks give Mischief, tricks spend it, and now and then the long thrust lights up the rising staff */
/* ---- every number of his in one place ---- */
const MO={L:52,LL:52,LLL:95,H:145,up:290,poke:52,shove:150,spin:56,ult:850,ult2:380,copy:42,cloud:20,wrong:240,apeHit:16,hair:120,pin:220,
  fat:1,chi:6,steps:6,more:.1,sip:9,tap:.15,light:.4,crowd:.2,copies:3,stay:12};
const PUFF={id:"mo_cloud",school:"gale"};
/* the staff on his model: 1 at rest, 2 for a big blow, 3 when it stops pretending to be a stick */
const grow=(h,l,sec)=>{const v=h.vars;if(l>=(v.staffT>0?v.staffL:0)){v.staffL=l;v.staffT=sec}sfx("staffGrow",{pitch:1.15-l*.12,vol:.5+l*.15})};
/* ---- Mischief: knocks fill it, the long thrust costs 1 and the rising staff 2 ---- */
const chi=(h,n)=>{const v=h.vars,a=Math.floor(v.chi+.01);v.chi=NB.clamp(v.chi+n*h.mods.gain,0,MO.chi);if(Math.floor(v.chi+.01)>a)sfx("tock",{pitch:.95+.09*v.chi,vol:.35})};
const cheeky=n=>(h,a)=>h.vars.chi>=n-.01||C.lit(h,a)||"Not enough Mischief";
const moPay=(h,a,n)=>{if(!isTrue(h,a))h.vars.chi=Math.max(0,h.vars.chi-n)};
/* ---- never the same trick twice in a row: the buttons count, not the knocks in between ---- */
function trick(h,slot){
  const v=h.vars,was=v.step;
  if(v.last===slot){v.step=NB.rank("st13")>2?Math.max(0,was-2):0;if(was>1){sfx("belly",{pitch:1.5,vol:.7});fx("burst",h.x,1.7,h.z,{school:"steel",n:9,speed:3,size:.2,up:1.5});const n=NB.save.seen||(NB.save.seen={});if((n.moSame||0)<4&&v.toldT<NB.time){n.moSame=(n.moSame||0)+1;v.toldT=NB.time+6;NB.emit("warn","They have seen that one already. Try another.")}}return}
  v.last=slot;v.step=Math.min(MO.steps,was+1);v.stepT=NB.time;if(v.step===was){if(was>=MO.steps)C.heal(h,h,MO.sip*h.maxHp/280,{quiet:true});return}
  sfx("woodfish",{pitch:.8+.12*v.step,vol:.7});fx("ring",h.x,h.z,.9+.16*v.step,{school:"radiant",dur:.28});if(v.step>=MO.steps){sfx("bell",{pitch:1.25});sfx("staffGrow",{pitch:1.3});light(h.x,1.8,h.z,"radiant",40,.35,8);fx("burst",h.x,1.6,h.z,{school:"radiant",n:16,speed:5,size:.16,up:4})}
}
/* ---- one tap is enough: the rising staff ends any foe but a king that is nearly done. The gold ring round its head is the one he wears himself ---- */
const WRONG={id:"mo_wrong",name:"Wrong Monkey",school:"radiant"};
const TOUCH={id:"mo_touch",name:"One Tap Is Enough",school:"radiant"};
const moDone=e=>e.alive&&!e.gone&&!e.boss&&!(e.inv>0)&&!(e.plate>0)&&e.hp<e.maxHp*MO.tap;
function touch(h,e){
  if((e.tapT||0)>NB.time||!e.alive||e.gone)return;e.tapT=NB.time+.4;const x=e.x,z=e.z;fx("column",x,z,{school:"radiant",dur:.4,r:.7});fx("ring",x,z,2.4,{school:"radiant",dur:.3});fx("burst",x,(e.h||1.8)+.2,z,{school:"radiant",n:20,speed:7,size:.2,up:3});light(x,2,z,"radiant",56,.3,9);NB.emit("execute",{tgt:e});sfx("woodfish",{pitch:1.7});sfx("execute",{pitch:1.2,vol:.7});NB.hitstop(.07);shake(.28);
  C.damage(h,e,Math.max(900,(e.hp+(e.shield||0))*1.3),{school:"radiant",ability:TOUCH,kind:"touch",crit:-9});if(!e.alive){chi(h,2);peach(h,x,z,8)}
}
/* a peach from their pocket */
function peach(h,x,z,n){const m=solid("mo peach",PEACH);prop({dur:.42,drop(){give("mo peach",m);if(h.alive){C.heal(h,h,n,{ability:TOUCH});sfx("munch",{pitch:1.3})}},update(dt,o){const j=o.t/.42;m.scale.setScalar(.9-.3*j);m.position.set(lerp(x,h.x,j),1.2+6.7*j*(1-j),lerp(z,h.z,j));m.rotation.set(o.t*12,o.t*5,0)}})}
const BAND=()=>[[tor(.34,.05,7,26),GOLD,{r:[PI/2,0,0],glow:.9}],...[-1,1].map(q=>[tor(.09,.035,5,10,4.6),GOLD,{p:[q*.09,.05,.34],r:[0,q*.4,q>0?0:PI],glow:.9}])];
function moBands(h){const l=[];return prop({dur:1e9,drop(){for(const q of l)give("mo band",q.m)},update(dt,o){
    for(let i=l.length-1;i>=0;i--)if(!moDone(l[i].e)){give("mo band",l[i].m);l.splice(i,1)}
    if(l.length<10)for(const e of NB.ents)if(e.team==="foe"&&e.foe&&moDone(e)&&!l.some(q=>q.e===e)){l.push({e,m:solid("mo band",BAND),t:0});if(l.length>=10)break}
    for(const q of l){q.t+=dt;const e=q.e,b=Math.min(1,q.t*5),z=(1.9+1.8*(1-b)*(1-b))*Math.max(.8,(e.r||.5)/.5)*(1+.06*sin(o.t*12));q.m.scale.setScalar(z);q.m.position.set(e.x,(e.y||0)+(e.h||1.8)*(e.elite?1.25:1)*1.02+(1-b)*1.5,e.z);q.m.rotation.set(.12,o.t*2.2,.1*sin(o.t*3))}}})}
/* whoever fights at his side does f too, from where he stands: copies of himself for a third of it, small monkeys for a tenth */
function repeat(h,f){h.vars.clones.filter(e=>e.alive&&!e.gone).slice(0,6).forEach((e,i)=>{e.busy=.55;C.after(.12+i*.08,()=>{if(!e.alive||!h.alive)return;const t=C.nearest("hero",e.x,e.z,9);if(!t)return;e.face=NB.ang(e,t);if(e.twin)e.model.play("thrust",{dur:.45});else e.model.hit(.34);sfx("clone",{pitch:1.1+i*.1,vol:.4});f(e,t,e.twin?.35:.1)})})}
/* the staff that measured the sea, dropped from where he left it */
function pillar(h,x,z,ab,k,size){
  if(Math.abs(x-h.x)<1.7&&z>h.z-1.5&&z<h.z+1.6)z=Math.max(-NB.room.d/2+1,h.z-1.7);
  const g=take("pillar",()=>{const m=new T.Mesh(geo("pillar",PILLAR),NB.paint({rim:.5,transparent:true}));m.castShadow=true;m.rotation.order="YXZ";return NB.outline(m,.02)}),r=4.6*area(h)*size,air=.9;let op=1;g.material.opacity=1;g.children.forEach(c=>c.visible=true);fx("ring",x,z,r,{school:"radiant",dur:air});
  prop({dur:air+1.5,drop(){give("pillar",g)},update(dt,o){const q=Math.min(1,o.t/air),out=Math.max(0,o.t-air-1)/.5;g.scale.setScalar(1.25*size);g.position.set(x,q<1?34*Math.pow(1-q,1.5):-.9*size-out*15*size,z);g.rotation.y=o.t*(q<1?9:0)+.4;
    /* seen from the camera the shaft covers what stands behind it: turn to glass while that is the hero */
    const dz=z-h.z,y=g.position.y,over=Math.abs(x-h.x)<1.25*size+.75&&dz>Math.max(0,y)/1.31-.7&&dz<(y+14*size)/1.31+1;op=NB.damp(op,over?.3:1,over?22:9,dt);g.material.opacity=op;g.children.forEach(c=>c.visible=op>.8)}});
  C.after(air,()=>{sfx("slam",{pitch:.6+.3*(1-size),vol:1.2*size});sfx("staff",{pitch:.5});fx("explode",x,z,r,{school:"radiant",dur:.7});fx("ring",x,z,r*1.6,{school:"gale",dur:.6,fill:size===1});fx("ground",x,z,r,{school:"steel",dur:7});light(x,2.5,z,"radiant",30*size,.45,16);if(size===1)shake(.7);
    const l=C.circle("hero",x,z,r);hit(h,l,MO.ult*k,ab,{knock:8,from:{x,z},heavy:true,stop:.13*size,shake:size,sfx:"hitHeavy",kind:size===1?undefined:"clone",each:e=>C.status(e,"stun",{dur:1.4,src:h})});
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
/* one ape made of nothing but smoke: jumps from a to b in sec, stays, is gone */
function moApe(x0,z0,x1,z1,sec,stay,o={}){const m=solid("hairmonkey",MONKEY),t=solid("twig",TWIG),f=o.face??Math.atan2(x1-x0,z1-z0),S=o.s||1.5;
  prop({dur:sec+stay,drop(){give("hairmonkey",m);give("twig",t);fx("burst",x1,.7,z1,{school:"gale",n:8,speed:3,size:.22,up:1.5})},update(dt,q){const k=Math.min(1,q.t/sec),w=q.t-sec,b=w>0?Math.abs(sin(w*(o.beat||9)))*.25:0,y=(o.hop||2)*4*k*(1-k)+(o.y1||0)*k+b;m.position.set(lerp(x0,x1,k),y,lerp(z0,z1,k));m.rotation.set(k<1?-.5+k*.9:0,f,k<1&&o.roll?k*TAU:0);m.scale.setScalar(S);
    t.scale.setScalar(S);t.position.set(m.position.x+cos(f)*.45+sin(f)*.35,y+.8,m.position.z-sin(f)*.45+cos(f)*.35);t.rotation.set(w>0&&o.beat?.4+1.3*Math.abs(cos(w*o.beat)):.3,f,0)}})}
/* a peach of the garden in Heaven, round and fat */
const PEACH=()=>[[sph(.5,16,12),"#f2937c",{s:[1,.98,1],glow:.1}],[sph(.47,14,10),"#ffd3a6",{p:[0,-.06,.1],s:[.95,.9,.9],glow:.12}],[cone(.2,.3,9),"#e8604f",{p:[0,.5,0],r:[.1,0,.12],glow:.1}],seg([0,.55,0],[.06,.82,0],.045,.03,WOOD),[sph(.24,9,6),"#5f9c58",{p:[.26,.66,.05],s:[1.25,.25,.55],r:[0,.3,-.45]}],[sph(.22,9,6),"#74ad62",{p:[-.2,.68,-.06],s:[1.2,.25,.5],r:[0,-.5,.5]}]];
/* one of him more: the same clothes, the same staff, the same manners */
function moCopy(h,i,x,z,sec){
  const m=NB.models.hero("monk"),mm=m.rig&&m.rig.mat;if(mm)mm.userData.u.tint.value.setRGB(1.35,1.14,.62);sfx("clone",{pitch:.9+.1*i});fx("burst",x,1.1,z,{school:"gale",n:16,speed:5,size:.26,up:2});fx("column",x,z,{school:"radiant",dur:.35,r:.6});
  const e=C.minion({name:"One of Him",x,z,face:h.face,hp:999,maxHp:999,speed:9.5,r:.4,h:1.8,mass:5,dur:sec,ghost:true,untargetable:true,busy:.2,cdA:.1*i,model:m,
    ai(q,dt){q.cdA-=dt;if((q.busy-=dt)>0){C.halt(q);return}const t=C.nearest("hero",q.x,q.z,14);if(!t){const a=h.face+PI+(i-1)*1.05,X=h.x+sin(a)*2.2,Z=h.z+cos(a)*2.2,d=Math.hypot(X-q.x,Z-q.z);if(d>.4)C.moveTo(q,X,Z,Math.min(1,d));else C.halt(q);return}
      const d=NB.dist(q,t)-t.r;q.face=NB.turn(q.face,NB.ang(q,t),16*dt);if(d>1.3){C.moveTo(q,t.x,t.z,1);return}C.halt(q);if(q.cdA>0)return;q.cdA=.62;q.n=((q.n??i)+1)%3;m.play(["attack1","attack2","flurry"][q.n],{dur:.42});
      C.after(.13,()=>{if(!q.alive||!h.alive)return;fx("slash",q.x,q.z,q.face,{school:q.n?"radiant":"steel",len:2.8,arc:1.9,y:1.05,dir:q.n?1:-1});hit(h,C.cone("hero",q.x,q.z,q.face,2.1,2.9),MO.copy,PUFF,{school:"radiant",kind:"clone",stop:0,shake:.04,knock:2,sfx:"staff",from:q})})},
    onDeath(q){m.root.visible=false;sfx("clone",{pitch:.7,vol:.6});fx("burst",q.x,1,q.z,{school:"gale",n:16,speed:4,size:.26,up:2})}});
  e.twin=true;return e;
}
/* build his things once at the start of a run, not in the middle of a blow */
const moWarm=()=>{for(const[k,p]of[["mo peach",PEACH],["hairmonkey",MONKEY],["twig",TWIG],["mo band",BAND]])give(k,solid(k,p));give("ram",moTake())};
NB.defStatus("mo_whirl",{name:"Mind Your Heads",desc:"Half the damage taken.",glyph:"spiral",school:"gale",harmful:false,dur:1,mods:{taken:.5}});

/* ---- Q: he plants the staff under somebody and lets it grow ---- */
function moUp(h,aim,ab){
  const sure=isTrue(h,ab),t=roMark(h,aim,6.5*area(h));moPay(h,ab,2);grow(h,1.6,.5);sfx("swingHeavy",{pitch:1.25});
  const blow=()=>{
    if(!h.alive)return;const on=t&&t.alive&&!t.gone,a=on?NB.ang(h,t):aim.ang;h.face=a;h.model.play("rise",{dur:.44,hit:.07});
    C.after(.07,()=>{if(!h.alive)return;const k=area(h),x=on?t.x:h.x+sin(a)*1.7,z=on?t.z:h.z+cos(a)*1.7,l=join(on&&t.alive?[t]:[],C.circle("hero",x,z,2.3*k));h.vars.upAt={x,z};sfx("staffGrow",{pitch:1.35});sfx("slam",{pitch:1.2,vol:.7});moHide(h,.4);fx("ring",x,z,2.4*k,{school:"radiant",dur:.3});if(sure){fx("column",x,z,{school:"radiant",dur:.45,r:1.1});light(x,2.2,z,"radiant",80,.4,12);thump(x,z,"radiant",2,40)}
      if(!l.length)moStaff(.36,(g,q)=>moSet(g,x,0,z,a,-PI/2,3.4*sin(q/.36*PI),1.3));
      const up=e=>{const f=C.lift(e,3,.92),X=e.x,Z=e.z;e.upT=NB.time+2;fx("beam",X,.1,Z,X,3.6,Z,{school:"radiant",w:.3,dur:.18});moStaff(.62,(g,q)=>moSet(g,X,0,Z,a,-PI/2,q<.44?f?Math.max(.4,e.y+.1):2.4*Math.min(1,q*12):Math.max(.05,3*(1-(q-.44)/.18)),e===t?1.9:1.3))};
      l.slice(0,6).forEach(up);const done=l.filter(moDone);done.forEach(e=>touch(h,e));
      hit(h,l.filter(e=>e.alive&&!done.includes(e)),e=>MO.up*(e===l[0]?1:.5)*(e.boss&&e.hp<e.maxHp*MO.tap?2:1),ab,{sure,interrupt:true,heavy:true,stop:sure?.09:.06,shake:sure?.42:.3,sfx:["staff","hitHeavy"],each:e=>{if(moDone(e))C.after(.12,()=>touch(h,e))}});
      repeat(h,(e,q,k)=>{const X=q.x,Z=q.z;fx("beam",X,.1,Z,X,3,Z,{school:"radiant",w:.24,dur:.16});hit(h,[q],MO.up*k,ab,{kind:"clone",heavy:true,stop:0,shake:.06,sfx:"hitSteel",from:e})})})};
  if(t&&NB.dist(h,t)-t.r>1.7){const a=NB.ang(h,t),d=NB.dist(h,t)-t.r-1.1;sfx("somersault",{pitch:1.4,vol:.6});fx("trail",h,{school:"gale",dur:.2});travel(h,h.x+sin(a)*d,h.z+cos(a)*d,.13,{hop:.9,done(){h.lock=Math.max(h.lock,.34);blow()}})}else blow();
}
/* ---- E: longer, longer, longer. He may walk while he does it ---- */
function moPokes(h,aim,ab,n){
  const v=h.vars,k=area(h),big=n===8,L=(3.6+Math.min(n,8)*.42)*k,a=aim.ang+(big?0:[.12,-.12,0][n%3]),o=big?0:[.28,-.28,0][n%3],x=h.x+cos(a)*o,z=h.z-sin(a)*o,sure=v.pokeSure;
  moHide(h,.26);h.model.play(big?"thrust":["attack1","attack2","flurry"][n%3],{dur:big?.34:.2,hit:.04});moPole(x,z,a,L,(.9+.09*n)*(big?1.9:1),{grow:.03,hold:big?.12:.05,back:.08,y:.95+.1*(n%3)});
  fx("beam",x+sin(a)*L*.5,1.05,z+cos(a)*L*.5,x+sin(a)*L,1.05,z+cos(a)*L,{school:n%2?"steel":"radiant",w:big?.5:.16,dur:.12});sfx(big?"swingHeavy":"swing",{pitch:1+n*.06,vol:.6});if(big){sfx("staffGrow",{pitch:.9});fx("ring",x+sin(a)*L,z+cos(a)*L,1.6,{school:"radiant",dur:.3})}
  hit(h,C.line("hero",h.x,h.z,a,L,big?3:2.3),big?MO.shove:MO.poke,ab,{sure,knock:big?18:.6,kind:n?"second":undefined,interrupt:!n||big,heavy:big,stop:big?.06:.012,shake:big?.32:.07,sfx:big?["staff","hitHeavy"]:"staff"});
}
/* ---- R: round and round. The more heads there are, the harder it hits ---- */
function moWhirl(h,aim,ab){
  const v=h.vars,R=4.7*area(h),a0=h.face;C.status(h,"mo_whirl",{dur:1.05,src:h});moHide(h,1.15);sfx("staffGrow",{pitch:.8});sfx("swingHeavy",{pitch:.85});h.model.play("spin",{loop:true});let tk=0;v.whirl=isTrue(h,ab);v.heads=0;
  moStaff(1.12,(g,t,dt)=>{if(!h.alive||h.dashT>0||t>.12&&t<.9&&!(h.cast&&h.cast.ability===ab))return false;const w=a0+t*21,e=Math.min(1,t*9)*(t<.95?1:Math.max(.05,1-(t-.95)/.17));h.face=w;moSet(g,h.x-sin(w)*R*.42*e,1+.1*sin(t*30),h.z-cos(w)*R*.42*e,w,0,R*1.4*e,1.8);if((tk-=dt)<=0&&t<.95){tk=.1;fx("slash",h.x,h.z,w,{school:tk&&Math.floor(t*10)%2?"radiant":"gale",len:R,arc:2.3,y:.95,dir:1})}});
}
function moTurn(h,ab,n){
  const R=4.7*area(h),l=C.circle("hero",h.x,h.z,R),m=1+MO.crowd*NB.clamp(l.length-1,0,6);sfx("swingHeavy",{pitch:.75+.08*n});fx("ring",h.x,h.z,R,{school:n%2?"radiant":"gale",dur:.3});if(!l.length)return;
  if(!n){chi(h,Math.min(3,l.length));repeat(h,(e,t,k)=>{fx("slash",e.x,e.z,e.face,{school:"gale",len:2.8,arc:5.5,y:.9,dir:1,heavy:true});hit(h,C.circle("hero",e.x,e.z,2.9),MO.spin*3*k,ab,{kind:"clone",heavy:true,stop:0,shake:.06,sfx:"hitSteel",from:e})})}
  if(n<3)for(const e of l)if(NB.dist(h,e)>2.6)haul(e,h.x,h.z,1.9,.16);
  hit(h,l,MO.spin*m,ab,{sure:h.vars.whirl,kind:n?"second":undefined,knock:n===3?14:0,from:h,heavy:l.length>2||n===3,stop:n?.02:.045,shake:.12+.02*l.length,sfx:["staff","hitHeavy"]});
}
/* ---- F: the pillar falls, and out of the dust come three more of him ---- */
function moPillar(h,aim,ab){
  const p=aim.clamp(9),v=h.vars;sfx("ult");grow(h,3,.3);h.inv=Math.max(h.inv,1);moHide(h,2.1);pillar(h,p.x,p.z,ab,1,1);v.chi=MO.chi;for(const e of v.clones)if(e.twin&&e.alive)C.kill(e,null);
  C.after(1,()=>{if(!h.alive)return;v.clones=v.clones.filter(e=>e.alive&&!e.gone);const n=MO.copies+NB.rank("mk13");for(let i=0;i<n;i++){const a=i/n*TAU+.5,q=spot(p.x+sin(a)*2.6,p.z+cos(a)*2.6,.4);v.clones.push(moCopy(h,i,q.x,q.z,MO.stay))}v.copyT=NB.time+MO.stay});
}
C.POW.monk={2:[1],3:[1],4:[1],5:[1]};
NB.classes.monk={
  id:"monk",melee:true,procs:true,name:"Monk",trade:"The Monkey King",heroName:"Sun Wukong",title:"Equal to Heaven, on Probation",role:"Close range. Never does the same thing twice",difficulty:3,color:"#e2a83e",
  blurb:"Born from a stone, he broke most of Heaven's good china. Five hundred years under a mountain were meant to teach him patience. He is still waiting for the lesson.",
  play:["Hold the attack to knock and fill Mischief.","Then never press the same button twice in a row: each new trick adds 10% damage, up to 60%.","When Q lights up it is free and critical. It also ends any foe with a gold ring."],
  hp:280,speed:6.5,
  resource:{name:"Surprise",color:"#ffc24d",max:MO.steps,start:0,regen:0,desc:"Each new trick adds a step, the same one twice in a row loses them all."},
  passive:{name:"As Heavy as He Likes",icon:{glyph:"staff",school:"radiant"},desc:`Each trick that is not the same as the last one adds ${Math.round(MO.more*100)}% damage, up to ${Math.round(MO.more*100*MO.steps)}%. The right button, Q, E, R and all other skills count.\nThe same trick twice in a row, and you start again. At the top every new trick heals you for ${num(MO.sip)}.`},
  pips:{name:"Mischief",max:MO.chi,color:"#ffc24d",glyph:"monkey",desc:"Knocks and Mind Your Heads give it, the long thrust costs 1, Up You Go costs 2.",get:h=>h.vars.chi||0},
  /* struck back: the blow lands on the staff, which stands there like a pillar, and the one behind the foe is also him */
  back:{name:"Wrong Monkey",desc:`Your staff catches the blow and grows thick. A copy of you steps out behind the foe, strikes for ${num(MO.wrong)} and stays for 5 seconds.\nGives 1 Mischief and two steps of Surprise.`,use(h,src){
    const v=h.vars,a=src?NB.ang(h,src):h.face,x=h.x+sin(a)*.9,z=h.z+cos(a)*.9,X=src?src.x+sin(a)*(src.r+1.3):h.x+sin(a)*4,Z=src?src.z+cos(a)*(src.r+1.3):h.z+cos(a)*4;chi(h,1);v.step=Math.min(MO.steps,v.step+2);grow(h,2.6,.5);
    /* the staff stands upright between them and takes it */
    moStaff(.34,(g,q)=>moSet(g,x,1.3,z,a+PI/2,-PI/2+.5*Math.max(0,q-.14)*5,3.6*Math.min(1,q*18),2.8));fx("ring",x,z,2.6,{school:"steel",dur:.25});fx("burst",x,1.5,z,{school:"radiant",n:26,speed:9,size:.2,up:4});light(x,1.6,z,"radiant",110,.35,13);sfx("staffGrow",{pitch:.7});sfx("bell",{pitch:.62});
    C.after(.2,()=>{if(!h.alive)return;const q=spot(X,Z,.4),e=moCopy(h,1,q.x,q.z,5);e.face=NB.ang(e,src||h);e.busy=1;v.clones.push(e);e.model.play("flip",{dur:.5});C.after(.24,()=>{if(!e.alive||!h.alive)return;const f=e.face,x=e.x+sin(f)*1.6,z=e.z+cos(f)*1.6;moStaff(.3,(g,q)=>moSet(g,e.x+sin(f)*2,.5+1.8*Math.max(0,1-q*9),e.z+cos(f)*2,f,.35*Math.max(0,1-q*9),4.6,2.6));fx("slash",e.x,e.z,f,{school:"radiant",len:4.4,arc:1.6,y:1.3,dir:1,heavy:true});thump(x,z,"radiant",2.6,50);
      hit(h,C.cone("hero",e.x,e.z,f,2.4,4.2),MO.wrong,WRONG,{kind:"second",crit:9,heavy:true,knock:6,from:e,stop:.07,shake:.4,sfx:["staff","hitHeavy"],school:"radiant"})})})}},
  buff:{name:"Three More of Him",color:"#ffd98a",get:h=>NB.clamp(((h.vars.copyT||0)-NB.time)/MO.stay,0,1)},
  dash:{dist:5.4,time:.22,cd:1.2,desc:`Leaves a cloud that stuns foes and deals ${num(MO.cloud)} damage.`,onDash(h){land(h);sfx("somersault");fx("trail",h,{school:"gale",dur:.25});const v=h.vars;if(v.dashDo)return v.dashDo(h);const q={x:h.x,z:h.z,t:3,n:3};v.clouds.push(q);if(v.clouds.length>2)v.clouds.shift().t=0;
    const m=ghost("cloud",CLOUD,{opacity:.88,rim:.8});m.rotation.y=h.face;prop({dur:3.3,drop(){give("cloud",m)},update(dt,o){if(q.t<=0||q.n<=0){q.out=(q.out||0)+dt*5;if(q.out>=1)return false}const k=Math.min(1,o.t*7),e=1-(q.out||0);m.position.set(q.x,.42+.08*sin(o.t*3),q.z);m.scale.set(1.55*k*e+.01,1.4*k*e+.01,1.55*k*e+.01)}})}},
  init(h){
    moWarm();begin(h,()=>({clouds:[],clones:[],chi:h.vars.chi??2,step:h.vars.step||0,last:h.vars.last??-1,toldT:0,litT:0,bands:null,staff:1,staffT:0,staffL:1,hide:0,hid:true,copyT:0}));
    NB.runOn("ability",e=>{if(e.h===h&&e.a.slot>1)trick(h,e.a.slot)});
    NB.runOn("perfect",e=>{if(e.h===h)chi(h,3)});
    NB.runOn("preDamage",e=>{if(e.src===h&&e.kind!=="dot"&&e.kind!=="touch"&&e.kind!=="boon")e.amount*=1+MO.more*h.vars.step})},
  update(h,dt){const v=h.vars;moveOn(h,dt);noWait(h);v.hide-=dt;const no=v.hide>0;if(no!==v.hid){v.hid=no;away(h,no)}h.res=NB.damp(h.res,v.step,16,dt);if(Math.abs(h.res-v.step)<.02)h.res=v.step;if(!v.bands||!live.includes(v.bands))v.bands=moBands(h);
    /* the staff shows it: a little thicker and longer with every new trick */
    const own=1+.14*v.step+.13*(v.grown||0);v.staffT-=dt;v.staff=v.staffT>0?Math.max(v.staffL,own):own;if(v.step>=MO.steps&&(v.spark=(v.spark||0)-dt)<0){v.spark=.09;hand(h,hv);const a=NB.rand(TAU);fx("burst",hv.x+sin(a)*.5,hv.y+NB.rand(-.3,.7),hv.z+cos(a)*.5,{school:"radiant",n:2,speed:.8,size:.13,up:1.8})}
    for(let i=v.clouds.length-1;i>=0;i--){const q=v.clouds[i];q.t-=dt;if(q.t<=0||q.n<=0){v.clouds.splice(i,1);continue}
      for(const e of C.circle("hero",q.x,q.z,1.15)){if(e.flying||(e.tripT||0)>NB.time||q.n<=0)continue;e.tripT=NB.time+4;q.n--;C.status(e,"stun",{dur:.7,src:h});hit(h,[e],MO.cloud,PUFF,{stop:0,shake:.08,sfx:"clone"})}}},
  give:(h,n)=>chi(h,n),
  fill(h){h.vars.chi=MO.chi;h.vars.step=0;h.vars.last=-1},
  glow(h,s){if(s!==2||C.ready(h,h.abs[2]))return false;for(const e of NB.ents)if(e.team==="foe"&&e.foe&&moDone(e)&&NB.dist(h,e)-e.r<6)return true;return false},
  /* what a good player presses now: something else than before, the lit one first */
  next(h){
    const v=h.vars,ok=s=>v.last!==s&&!C.ready(h,h.abs[s]),near=C.circle("hero",h.x,h.z,4.5).length,t=NB.lock&&NB.lock.alive?NB.lock:C.nearest("hero",h.x,h.z,8);if(!t)return 0;
    if(ok(2)&&(C.lit(h,2)||moDone(t)))return 2;
    if(ok(5)&&near)return 5;
    if(ok(4)&&(NB.rank("mk3")||near>1||near&&v.chi<3))return 4;
    if(ok(3)&&near)return 3;
    if(ok(2))return 2;
    if(ok(1)&&NB.dist(h,t)-t.r<7)return 1;
    return 0;
  },
  abilities:[
   {id:"mo_iron",name:"Obliging Iron",icon:{glyph:"staff",school:"steel"},school:"steel",range:4.4,cd:0,wind:.12,move:.5,
    desc:`Knocks for ${num(MO.L)} damage that give 1 Mischief each. The third is a somersault for ${num(MO.LLL)} and gives 2.`},
   {id:"mo_heavy",name:"A Little Longer",icon:{glyph:"staff",school:"radiant"},school:"radiant",range:7.6,cd:0,wind:.16,move:.3,usable:cheeky(1),
    desc:`Costs 1 Mischief. The staff shoots far through all foes in line for ${num(MO.H)} damage and interrupts them.\nIt often lights Up You Go.`},
   {id:"mo_up",name:"Up You Go",icon:{glyph:"mountain",school:"radiant"},school:"radiant",range:7,cd:7,usable:cheeky(2),lock:.44,move:.1,interrupt:true,anim:"rise",
    desc:`Costs 2 Mischief. The staff grows under a foe for ${num(MO.up)} damage, half for foes beside it, and up into the air they go.\nAnyone but a king below ${MO.tap*100}% health is finished at once: 2 Mischief and ${num(8)} health.`,use:moUp},
   {id:"mo_pokes",name:"Longer, Longer, Longer",icon:{glyph:"staff",school:"steel"},school:"steel",range:4,cd:9,interrupt:true,anim:"flurry",channel:{dur:1.7,tick:.19,move:.9},
    desc:`Eight fast pokes for ${num(MO.poke)}, each one longer, then a shove for ${num(MO.shove)}.\nYou can walk while you do it.`,
    use(h,aim,ab){h.vars.pokeSure=isTrue(h,ab);repeat(h,(e,t,k)=>{for(let i=0;i<3;i++)C.after(i*.14,()=>{if(!t.alive||!e.alive)return;const a=NB.ang(e,t);moPole(e.x,e.z,a,3+i,1,{grow:.03,hold:.04,back:.08});hit(h,C.line("hero",e.x,e.z,a,3+i,1.8),MO.poke*2.4*k,ab,{kind:"clone",stop:0,shake:.04,sfx:"staff",from:e})})})},
    tick:moPokes},
   {id:"mo_heads",name:"Mind Your Heads",icon:{glyph:"spiral",school:"gale"},school:"gale",range:4,cd:9,keepFace:true,anim:"spin",channel:{dur:.95,tick:.3,move:.85},
    desc:`Spins the long staff around four times for ${num(MO.spin)}, ${Math.round(MO.crowd*100)}% more for each further foe. Every foe gives Mischief, up to 3.\nYou take half the damage and can walk.`,
    use:moWhirl,tick:(h,aim,ab,n)=>moTurn(h,ab,n)},
   {id:"mo_pillar",name:"The Pillar That Held the Sea",icon:{glyph:"pagoda",school:"radiant"},school:"radiant",range:9,ult:true,cd:1,lock:.8,move:0,anim:"leap",
    desc:`A giant pillar falls on foes for ${num(MO.ult)} damage and stuns them. Three copies of you come out of the dust.\nFor ${MO.stay} seconds they fight, and copy your tricks for 35%. Fills your Mischief.`,use:moPillar}
  ]};
/* ---------------- his knocks, and the long thrust ---------------- */
NB.forms.monk={moves:{
 L:{name:"Tap",w:1,desc:`A quick knock on the head for ${num(MO.L)}.`,wind:.12,chain:.34,lock:.44,move:.5,lunge:3,range:2.8,arc:2.6,anim:"attack1",start(){sfx("swing",{pitch:1.02})},
  use(h,q,ab){const k=area(h),l=join(C.line("hero",h.x,h.z,q.ang,3.2*k,1.9),C.cone("hero",h.x,h.z,q.ang,1.7,2.5*k));fx("slash",h.x,h.z,q.ang,{school:"steel",len:3.2*k,arc:.8,y:1.15,dir:1});if(hit(h,l,MO.L,ab,{knock:2.5,stop:.012,shake:.07,sfx:"staff"}))chi(h,1)}},
 LL:{name:"Other End",w:1,desc:`The other end of the staff hits everyone in front for ${num(MO.LL)}.`,wind:.12,chain:.34,lock:.44,move:.5,lunge:3,range:2.8,arc:3.2,anim:"attack2",start(){sfx("swing",{pitch:1.1})},
  use(h,q,ab){const k=area(h);fx("slash",h.x,h.z,q.ang,{school:"gale",len:2.9*k,arc:2.6,y:.85,dir:-1});if(hit(h,C.cone("hero",h.x,h.z,q.ang,2.7,2.9*k),MO.LL,ab,{knock:2.5,stop:.012,shake:.07,sfx:"staff"}))chi(h,1)}},
 LLL:{name:"Head over Heels",w:2,desc:`A somersault onto their heads for ${num(MO.LLL)}. Two Mischief.`,wind:.25,chain:.46,lock:.58,move:.2,lunge:3,range:3.2,arc:3.4,school:"radiant",anim:"flip",start(h){grow(h,2.1,.55);moHop(h,1.5,h.formHit,moNext(h));sfx("somersault",{pitch:1.2});fx("trail",h,{school:"gale",dur:.25})},
  use(h,q,ab){const k=area(h),L=3.6*k,x=h.x+q.dx*2.3*k,z=h.z+q.dz*2.3*k,l=join(C.line("hero",h.x,h.z,q.ang,L,2.1),C.circle("hero",x,z,2*k));fx("slash",h.x,h.z,q.ang,{school:"radiant",len:L,arc:1.2,y:1.3,dir:1,heavy:true});sfx("slam",{vol:.7,pitch:1.15});thump(x,z,"radiant",1.4,24);
   if(hit(h,l,MO.LLL,ab,{knock:8,heavy:true,stop:.045,shake:.2,sfx:["staff","hitHeavy"]}))chi(h,2);h.vars.nap=l}},
 H:{name:"A Little Longer",w:3,desc:`Costs 1 Mischief. The staff shoots far forward for ${num(MO.H)} and interrupts.`,wind:.16,chain:.42,lock:.56,move:.15,lunge:3.4,range:7.6,gap:4.4,safe:false,arc:.8,school:"radiant",anim:"thrust",
  start(h,q,ab){moPay(h,ab,1);trick(h,1);grow(h,1.8,.22);sfx("swingHeavy",{pitch:1.1});gather(h,"radiant",.16)},
  use(h,q,ab,c){const k=area(h),L=8*k,s=q.dx,z1=q.dz;moHide(h,.36);moPole(h.x,h.z,q.ang,L,1.9);sfx("staffGrow",{pitch:.95});fx("beam",h.x+s,1.05,h.z+z1,h.x+s*L,1.05,h.z+z1*L,{school:"radiant",w:.4,dur:.16});fx("ring",h.x+s*L,h.z+z1*L,1.4,{school:"radiant",dur:.28});fx("ground",h.x+s*1.4,h.z+z1*1.4,.9,{school:"steel",dur:2});
   const n=hit(h,C.line("hero",h.x,h.z,q.ang,L,2.4),MO.H,ab,{sure:isTrue(h,ab),interrupt:true,knock:8,from:{x:h.x-s,z:h.z-z1},heavy:true,stop:.05,shake:.26,sfx:["staff","hitHeavy"]});
   repeat(h,(e,t,m)=>{const a=NB.ang(e,t);moPole(e.x,e.z,a,5,1.2);hit(h,C.line("hero",e.x,e.z,a,5,2),MO.H*m,ab,{kind:"clone",stop:0,shake:.05,sfx:"staff",from:e})});
   if(n&&h.vars.litT<NB.time&&!C.lit(h,2)&&(NB.chance(MO.light+.2*(h.vars.miss||0))||(h.vars.miss=(h.vars.miss||0)+1,false))&&(h.vars.miss=0,h.vars.litT=NB.time+3))C.after(.1,()=>{if(h.alive)C.proc(2,9)})}}
}};
/* for the build of his, in a file of its own */
(NB.kit=NB.kit||{}).monk={MO,moUp,moPokes,moWhirl,moTurn,moPay,moCopy,moPole,moStaff,moSet,moHide,moApe,hairling,repeat,touch,moDone,PUFF,cheeky};
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).close={get BEAT3(){return BEAT3},get BONE(){return BONE},get BUCKET(){return BUCKET},get C(){return C},get CLOUD(){return CLOUD},get CURTAIN(){return CURTAIN},get FACE(){return FACE},get FORE(){return FORE},get FURNACE(){return FURNACE},get G(){return G},get GOLD(){return GOLD},get GOWN(){return GOWN},get HIND(){return HIND},get INK(){return INK},get IRON(){return IRON},get LINK(){return LINK},get M(){return M},get MO(){return MO},get MONKEY(){return MONKEY},get MOON(){return MOON},get MOONTREE(){return MOONTREE},get PALE(){return PALE},get PAPERS(){return PAPERS},get PASICKLE(){return PASICKLE},get PASWORD(){return PASWORD},get PAWHIRL(){return PAWHIRL},get PEACH(){return PEACH},get PI(){return PI},get PILLAR(){return PILLAR},get PUFF(){return PUFF},get RAKE(){return RAKE},get RED(){return RED},get RIB(){return RIB},get ROBASKET(){return ROBASKET},get ROBEAD(){return ROBEAD},get ROCANE(){return ROCANE},get ROCOFFIN(){return ROCOFFIN},get ROLID(){return ROLID},get ROPIN(){return ROPIN},get ROSIDE(){return ROSIDE},get ROTIGER(){return ROTIGER},get SHOVE(){return SHOVE},get SKULL(){return SKULL},get SPINE(){return SPINE},get STAFFCAP(){return STAFFCAP},get STAFFROD(){return STAFFROD},get SWELL(){return SWELL},get T(){return T},get TAU(){return TAU},get TEAL(){return TEAL},get TIDE(){return TIDE},get TWIG(){return TWIG},get TWIST(){return TWIST},get UP(){return UP},get WA(){return WA},get WABUN(){return WABUN},get WAPOT(){return WAPOT},get WAPUFF(){return WAPUFF},get WASTARS(){return WASTARS},get WING(){return WING},get WOOD(){return WOOD},get ZA(){return ZA},get grudge(){return grudge},get taint(){return taint},get tainted(){return tainted},get RO(){return RO},get ambush(){return ambush},get area(){return area},get away(){return away},get beat2(){return beat2},get begin(){return begin},get bendSwell(){return bendSwell},get bin(){return bin},get blow(){return blow},get box(){return box},get cone(){return cone},get cos(){return cos},get crash(){return crash},get cyl(){return cyl},get felt(){return felt},get figure(){return figure},get flyPaper(){return flyPaper},get fx(){return fx},get gather(){return gather},get geo(){return geo},get ghost(){return ghost},get give(){return give},get grow(){return grow},get hairMonkey(){return hairMonkey},get hairling(){return hairling},get hand(){return hand},get haul(){return haul},get hit(){return hit},get holdCount(){return holdCount},get hv(){return hv},get inWater(){return inWater},get isTrue(){return isTrue},get join(){return join},get keep(){return keep},get l(){return l},get land(){return land},get lerp(){return lerp},get light(){return light},get live(){return live},get m4(){return m4},get maiden(){return maiden},get mat(){return mat},get moApe(){return moApe},get moHide(){return moHide},get moHop(){return moHop},get moNext(){return moNext},get moPole(){return moPole},get moSet(){return moSet},get moStaff(){return moStaff},get moTake(){return moTake},get moWarm(){return moWarm},get moveOn(){return moveOn},get n(){return n},get nextFace(){return nextFace},get num(){return num},get paAt(){return paAt},get paBlow(){return paBlow},get paCurtain(){return paCurtain},get paEase(){return paEase},get paFront(){return paFront},get paHelix(){return paHelix},get paMany(){return paMany},get paMove(){return paMove},get paOne(){return paOne},get paPool(){return paPool},get paPut(){return paPut},get paSpot(){return paSpot},get paT(){return paT},get paTube(){return paTube},get paWet(){return paWet},get paWith(){return paWith},get paperMesh(){return paperMesh},get papers(){return papers},get phrase(){return phrase},get pillar(){return pillar},get pool(){return pool},get pools(){return pools},get pose(){return pose},get probe(){return probe},get prop(){return prop},get q1(){return q1},get q2(){return q2},get ready(){return ready},get repeat(){return repeat},get ridge(){return ridge},get roBehind(){return roBehind},get roBody(){return roBody},get roFront(){return roFront},get roGown(){return roGown},get roHide(){return roHide},get roHit(){return roHit},get roMove(){return roMove},get sa(){return sa},get se(){return se},get seek(){return seek},get seg(){return seg},get sfx(){return sfx},get shake(){return shake},get sin(){return sin},get slides(){return slides},get solid(){return solid},get sph(){return sph},get spot(){return spot},get sq(){return sq},get stepIn(){return stepIn},get strand(){return strand},get swarm(){return swarm},get take(){return take},get three(){return three},get thrown(){return thrown},get thump(){return thump},get tor(){return tor},get travel(){return travel},get unprop(){return unprop},get v1(){return v1},get v2(){return v2},get vs(){return vs},get waBand(){return waBand},get waFeed(){return waFeed},get waFlat(){return waFlat},get waHide(){return waHide},get waHold(){return waHold},get waRake(){return waRake},get waReach(){return waReach},get waToss(){return waToss},get waWarm(){return waWarm},get wake(){return wake},get wipe(){return wipe}};
})();
