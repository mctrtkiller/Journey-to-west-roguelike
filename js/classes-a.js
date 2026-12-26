/* The Eighty-First Trial: the four close fighters, told from the novel in our own way.
   Zhu Bajie (warrior) rakes foes into a heap and lands on it. Sha Wujing (paladin) owns moonlit water and nine old skulls.
   Lady White Bone (rogue) stacks bone chill, changes faces and leaves bodies behind. Sun Wukong (monk) has a staff that grows and hairs that help. */
"use strict";
(function(){
const T=THREE,C=NB.combat,TAU=NB.TAU,sin=Math.sin,cos=Math.cos,PI=Math.PI,num=v=>NB.n(v);
const sfx=(n,o)=>NB.audio.sfx(n,o);
const fx=(k,...a)=>{const f=NB.fx[k];return f&&f.apply(NB.fx,a)||{}};
const light=(x,y,z,s,p,d,r)=>NB.render.light(x,y,z,NB.SCHOOLS[s].c,p,d,r);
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
const MONKEY=()=>[[sph(.21,9,7),"#cf8238",{p:[0,.44,0],s:[1,1.2,.9]}],[sph(.16,8,6),"#f0d3a0",{p:[0,.42,.09],s:[.85,1.05,.8]}],[cone(.27,.24,8),"#f2b548",{p:[0,.27,0]}],[sph(.235,10,8),"#cf8238",{p:[0,.86,0]}],
  ...[-1,1].flatMap(q=>[[sph(.105,8,6),"#f5dcae",{p:[q*.075,.9,.15],s:[1,1.1,.7]}],[sph(.036,6,5),"#ffb52e",{p:[q*.08,.91,.225],glow:1.8}],[sph(.08,7,5),"#f0c08a",{p:[q*.24,.88,0],s:[.5,1,1]}],seg([q*.12,.24,0],[q*.15,.02,.03],.07,.06,"#8d4d22"),seg([q*.19,.56,0],[q*.3,.36,.16],.06,.05,"#cf8238")]),
  [sph(.09,8,6),"#f5dcae",{p:[0,.79,.18],s:[1.2,.8,.8]}],[tor(.19,.035,5,12,4.4),"#8d4d22",{p:[0,.46,-.3],r:[0,PI/2,0]}],[cone(.06,.3,5),"#d58a3c",{p:[.04,1.16,-.03],r:[-.3,0,-.3]}]];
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

[["wa_full",{name:"Ravenous",glyph:"bowl",school:"ember",harmful:false,dur:1,lasting:true,mods:{dealt:1.15,taken:.72}}],
 ["wa_soak",{name:"Waterlogged",glyph:"drop",school:"rime",dur:5,mods:{speed:.55,taken:1.15}}],
 ["wa_lunch",{name:"Owes Him Lunch",glyph:"pot",school:"ember",dur:8,mods:{dealt:.8}}],
 ["pa_lit",{name:"In the Moonwater",glyph:"moon",school:"rime",harmful:false,dur:1,lasting:true,mods:{taken:.92}}],
 ["ro_chill",{name:"Bone Chill",glyph:"bone",school:"hollow",dur:6,maxStacks:8,every:1,dot:3}],
 ["ro_maid",{name:"The Maiden",glyph:"mask",school:"glass",harmful:false,dur:3}],
 ["ro_gran",{name:"The Grandmother",glyph:"mask",school:"hollow",harmful:false,dur:2.5}],
 ["mo_tied",{name:"Tied with Gold Rope",glyph:"rope",school:"radiant",dur:5}],
 ["mo_full",{name:"Up to Something",glyph:"staff",school:"radiant",harmful:false,dur:1,lasting:true}]
].forEach(([i,d])=>NB.defStatus(i,d));

/* ================================================================ WARRIOR: Zhu Bajie ================================================================ */
/* Heads Together: a foe he hauls or throws that meets a wall or another foe */
function thrown(h,e,ab){if(e.boss||e.fixed||!e.alive)return;const l=h.vars.slides,s=l.find(q=>q.e===e);if(s){s.t=.55;s.ab=ab}else l.push({e,t:.55,ab})}
function crash(h,e,ab){
  if(!e.alive||(e.crashT||0)>NB.time)return;e.crashT=NB.time+1.5;
  C.damage(h,e,16,{school:"steel",ability:ab,kind:"crash"});C.status(e,"stun",{dur:.6,src:h});
  fx("burst",e.x,1.1,e.z,{school:"steel",n:10,speed:6,size:.16,up:3});fx("ring",e.x,e.z,1.1,{school:"steel",dur:.25});sfx("hitHeavy",{vol:.7,pitch:1.15});
}
const probe={x:0,z:0,r:0};
function slides(h,dt){const l=h.vars.slides;for(let i=l.length-1;i>=0;i--){const q=l[i],e=q.e;q.t-=dt;const v=Math.hypot(e.kx,e.kz);if(q.t<=0||!e.alive){l.splice(i,1);continue}if(v<4.5)continue;
  let o=null;for(const f of NB.ents)if(f!==e&&f.alive&&f.team==="foe"&&Math.hypot(f.x-e.x,f.z-e.z)<(f.r+e.r)*.92+.18){o=f;break}
  if(o){crash(h,e,q.ab);crash(h,o,q.ab);l.splice(l.indexOf(q),1);continue}
  const px=probe.x=e.x+e.kx/v*.3,pz=probe.z=e.z+e.kz/v*.3;probe.r=e.r;C.collide(probe);if(Math.hypot(probe.x-px,probe.z-pz)>.12){crash(h,e,q.ab);const n=l.indexOf(q);if(n>=0)l.splice(n,1)}}}
/* the rake on its chain: out along a line, hooks up to four foes, comes home with them */
function rakeIn(h,aim,ab){
  const R=8*area(h),a=aim.ang,s=sin(a),c=cos(a),sure=isTrue(h,ab),an=solid("rake",RAKE),ch=strand("chain"),got=[];let x=h.x+s*.8,z=h.z+c*.8,d=.8,back=0,puff=0;away(h,true);
  prop({dur:3,drop(){give("rake",an);ch.drop();away(h,false)},update(dt){
    if(!h.alive)return false;
    if(!back){const st=32*dt;x+=s*st;z+=c*st;d+=st;
      for(const e of C.circle("hero",x,z,.95))if(!got.includes(e)&&got.length<4){got.push(e);hit(h,[e],46,ab,{interrupt:true,heavy:true,sure,stop:.05,shake:.22,sfx:["rake","hitHeavy"]});C.gain(6);if(e.boss)C.status(e,"bleed",{stacks:3,maxStacks:3,power:.8,src:h});light(e.x,1.4,e.z,"steel",22,.2,6)}
      if(got.length>=4||d>=R||C.blocked(x,z,.2)){back=1;sfx("chain",{pitch:.85})}}
    else{const dx=h.x-x,dz=h.z-z,l=Math.hypot(dx,dz)||1,st=Math.min(l,25*dt);x+=dx/l*st;z+=dz/l*st;
      if((puff-=dt)<0){puff=.06;fx("ground",x,z,.5,{school:"steel",dur:1.4});fx("burst",x,.2,z,{school:"steel",n:4,speed:3,size:.1,up:2})}
      const held=got.filter(e=>e.alive&&!e.boss&&!e.fixed);
      held.forEach((e,i)=>{const o=(i-(held.length-1)/2)*.75;e.x=NB.damp(e.x,x+c*o,22,dt);e.z=NB.damp(e.z,z-s*o,22,dt);e.kx=e.kz=0;if(!C.stunned(e))C.status(e,"stun",{dur:.35,src:h})});
      if(l<1.9){if(held.length>1){held.forEach(e=>crash(h,e,ab));shake(.32)}else if(held[0]){thrown(h,held[0],ab);haul(held[0],h.x,h.z,1.1)}return false}}
    an.scale.setScalar(1.15);an.position.set(x,.5,z);an.rotation.set(-PI/2+(back?.22:0),a,0);hand(h,hv);ch.set(hv.x,hv.y,hv.z,x-s*2,.75,z-c*2,back?.05:.35);
  }});
}
/* a rake twice his size drags a furrow that fills with river water */
function plough(h,aim,ab){
  const a=aim.ang,s=sin(a),c=cos(a),k=area(h),L=7.5*k,S=19,w=2.6*k,sure=isTrue(h,ab),r=solid("rake",RAKE),x0=h.x+s*.6,z0=h.z+c*.6,met=[];let d=0,tk=0;sfx("rake",{pitch:.75});sfx("water",{pitch:.9});
  prop({dur:L/S+.28,drop(){give("rake",r)},update(dt,o){d=Math.min(L,o.t*S);const x=x0+s*d,z=z0+c*d,out=Math.max(0,o.t-L/S)/.28;r.scale.setScalar(1.95*(1-out*.9));r.position.set(x,.35+out*1.5,z);r.rotation.set(-.8+sin(o.t*40)*.04,a,0);if(out>0)return;
    if((tk-=dt)<=0){tk=.045;fx("ground",x,z,w*.55,{school:"rime",dur:4});fx("burst",x,.3,z,{school:tk?"rime":"steel",n:7,speed:5,size:.18,up:5})}
    for(const e of C.line("hero",x0,z0,a,d+.7,w)){const al=(e.x-x0)*s+(e.z-z0)*c;if(!met.includes(e)){met.push(e);hit(h,[e],52,ab,{heavy:true,sure,stop:.035,shake:.24,sfx:["rake","hitHeavy"]});C.status(e,"wa_soak",{src:h});light(e.x,1.2,e.z,"rime",20,.2,6)}
      if(!e.boss&&!e.fixed&&e.alive&&al<L&&al>d-.8){const v=S*.62*(e.elite?.5:1)/Math.max(1,Math.sqrt(e.mass));e.kx=s*v;e.kz=c*v;thrown(h,e,ab)}}}});
}
/* three waves, eighty thousand oars */
function flood(h,a,ab){
  const s=sin(a),c=cos(a),x0=h.x-s*3.5,z0=h.z-c*3.5,k=area(h),W=11*k,L=18,S=13.5;
  [85,85,130].forEach((dmg,i)=>{const w=ghost("swell",SWELL,{opacity:.6,rim:.7,rimColor:0xbfeef2},bendSwell),met=[],t0=i*.46;let tk=0,said=false;w.visible=false;
    prop({dur:t0+L/S,drop(){give("swell",w)},update(dt,o){if(o.t<t0)return;if(!said){said=true;sfx("water",{pitch:1-i*.14,vol:1.2});if(i===2)sfx("wave",{pitch:.8})}
      const d=(o.t-t0)*S,q=Math.min(1,d/3,(L-d)/3.5+.03),x=x0+s*d,z=z0+c*d,b=i===2?1.3:1;w.visible=true;w.position.set(x,-.1,z);w.rotation.set(0,a,0);w.scale.set(k*(.75+.25*q),Math.max(.03,q)*b*.72,b*.9);
      if((tk-=dt)<=0){tk=.07;const o1=NB.rand(-W/2,W/2);fx("ground",x+c*o1*.6,z-s*o1*.6,1.7,{school:"rime",dur:4});fx("burst",x+c*o1,1.3*q*b,z-s*o1,{school:"rime",n:8,speed:5,size:.2,up:4})}
      for(const e of C.foesOf("hero")){const dx=e.x-x0,dz=e.z-z0,al=dx*s+dz*c;if(Math.abs(dx*c-dz*s)>W/2+e.r)continue;
        if(!met.includes(e)&&al<d+1.3+e.r&&al>d-1.8){met.push(e);hit(h,[e],dmg,ab,{heavy:true,stop:i===2?.07:.03,shake:.4+i*.15,sfx:"hitHeavy",each:f=>{C.status(f,"wa_soak",{src:h});if(i===2)C.status(f,"stun",{dur:1.3,src:h})}})}
        if(e.alive&&!e.boss&&!e.fixed&&al<d+1.4&&al>d-1.5){const v=S*.7*(e.elite?.5:1)/Math.max(1,Math.sqrt(e.mass));e.kx=s*v;e.kz=c*v;thrown(h,e,ab)}}}})});
}
const SHOVE={id:"wa_shove",school:"steel"};
NB.classes.warrior={
  id:"warrior",name:"Warrior",trade:"Pigsy",heroName:"Zhu Bajie",title:"Marshal of the Heavenly River, Dismissed",role:"Brawler. Rakes foes into a heap, then lands on it",difficulty:1,color:"#c06a8c",
  blurb:"He commanded eighty thousand sailors on the river of stars, until one drunken evening and one careless rebirth. Now he carries the luggage. He would like it noted that the luggage is heavy.",
  hp:340,speed:6,
  resource:{name:"Appetite",color:"#f0a04b",max:100,start:20,regen:0,desc:"Fighting makes him hungry: it rises when he hits and when he is hit. At 60 or more he is Ravenous: 15% more damage, 20% longer swings, and 28% less damage taken, because a hungry pig notices nothing. It fades after 4 s without a fight."},
  passive:{name:"Heads Together",icon:{glyph:"pig",school:"steel"},desc:`Foes he hauls or throws into a wall or into each other take ${num(16)} damage and are stunned 0.6 s.`},
  dash:{dist:4.3,time:.2,cd:1.25,onDash(h){land(h);h.vars.shoved=[];fx("trail",h,{school:"steel",dur:.25})}},
  init(h){begin(h,()=>({slides:[],shoved:[],calm:0,away:false,hunger:0}));
    NB.runOn("damage",e=>{const v=h.vars;if(e.tgt===h){v.calm=0;C.gain(e.dealt*.35)}else if(e.src===h){v.calm=0;if(e.tgt.boss&&C.has(e.tgt,"wa_lunch")&&e.kind!=="dot"&&(v.lunchT||0)<NB.time){v.lunchT=NB.time+.4;C.heal(h,h,3,{quiet:true})}}});
    NB.runOn("death",e=>{if(h.alive&&e.ent.owesLunch){C.heal(h,h,14);C.gain(10);sfx("munch");fx("beam",e.ent.x,1,e.ent.z,h.x,1.2,h.z,{school:"ember",w:.12,dur:.3})}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);slides(h,dt);v.calm+=dt;if(v.calm>4)h.res=Math.max(0,h.res-9*dt);keep(h,"wa_full",h.res>=60);
    if(h.dashT>0){const l=C.circle("hero",h.x,h.z,1.05).filter(e=>!v.shoved.includes(e));if(l.length){v.shoved.push(...l);hit(h,l,11,SHOVE,{knock:18,stop:.02,sfx:["belly"],each:e=>thrown(h,e,SHOVE)});C.gain(3*l.length)}}},
  abilities:[
   phrase({id:"wa_teeth",name:"Nine Teeth",icon:{glyph:"rake",school:"steel"},school:"steel",range:2.7,cd:0,move:.45,combo:3,
    desc:`Two steady sweeps of the rake for ${num(25)}, then a big overhead bite for ${num(40)} that throws foes back. Each swing that hits gives 6 Appetite, and 2 more per extra foe.`,
    anim:three(["attack1","attack2","attack3"],["swing","swing","swingHeavy"],2.7,h=>gather(h,"steel",.36)),
    use(h,aim,ab){const s=ab.step||0,last=s===2,k=area(h)*(C.has(h,"wa_full")?1.2:1),len=(last?3.1:2.8)*k,arc=last?1.5:2.3;
      fx("slash",h.x,h.z,aim.ang,{school:"steel",len,arc,y:last?1.3:1,dir:s%2?-1:1,heavy:last});
      const n=hit(h,C.cone("hero",h.x,h.z,aim.ang,arc,len),last?40:25,ab,{knock:last?16:2.5,heavy:last,stop:last?.06:.02,shake:last?.28:.09,sfx:last?["rake","hitHeavy"]:"rake",each:last?e=>thrown(h,e,ab):null});
      if(last){sfx("slam",{vol:.6,pitch:1.1});thump(h.x+aim.dx*2,h.z+aim.dz*2,"steel",1.2,20)}
      if(n)C.gain(6+2*Math.min(4,n-1))}}),
   {id:"wa_rakein",name:"Come Here, All of You",icon:{glyph:"chain",school:"steel"},school:"steel",range:8,cd:4.6,lock:.5,wind:.24,move:.1,interrupt:true,
    desc:`Throw the rake 8 m on its chain. It hooks up to 4 foes for ${num(46)}, interrupts them and drags them to your feet. 6 Appetite for each. Bosses do not budge, but bleed for ${num(14)} per s for 5 s.`,
    anim:h=>{sfx("swingHeavy",{pitch:1.1});gather(h,"steel",.24);return"throw"},
    use(h,aim,ab){sfx("chain");rakeIn(h,aim,ab)}},
   {id:"wa_plough",name:"Plough the Back Field",icon:{glyph:"wave",school:"rime"},school:"rime",range:7.5,cd:6.5,cost:25,lock:.56,wind:.28,move:.15,
    desc:`He was a good farmer for three years, before the wedding. Tear a furrow 7.5 m long: ${num(52)} damage, foes are swept to its end and Waterlogged for 5 s (45% slower, 15% more damage taken).`,
    anim:h=>{sfx("swingHeavy",{pitch:.85});gather(h,"rime",.28);return"slam"},
    use(h,aim,ab){shake(.2);plough(h,aim,ab)}},
   {id:"wa_lunch",name:"Hand Over the Lunch",icon:{glyph:"pot",school:"ember"},school:"ember",range:6,cd:12,lock:.36,wind:.14,move:.6,anim:"belly",
    desc:`Everyone within 6 m takes ${num(24)}, turns on you for 3 s and owes you lunch for 8 s: 20% less damage from them, and ${num(14)} health and 10 Appetite for you when they fall. A boss pays ${num(3)} health per blow instead.`,
    use(h,aim,ab){const r=6*area(h),l=C.circle("hero",h.x,h.z,r);sfx("belly",{pitch:.75});sfx("growl",{pitch:.8,vol:.7});fx("ring",h.x,h.z,r,{school:"ember",dur:.45,fill:true});fx("aura",h,{school:"ember",dur:.8,r:1.2});shake(.2);
      hit(h,l,24,ab,{stop:.03,shake:.2,sfx:"hitSteel",each:e=>{if(!e.alive)return;C.status(e,"wa_lunch",{src:h});if(!e.boss)C.taunt(e,h,3)}});C.gain(4*l.length)}},
   {id:"wa_belly",name:"Belly First",icon:{glyph:"pig",school:"ember"},school:"steel",range:5.5,cd:7.5,cost:h=>{if(h.vars)h.vars.hunger=h.res;return Math.max(20,h.res)},lock:.62,wind:.28,move:0,
    desc:`Breathe in, then charge 5.5 m behind your belly. Costs all your Appetite, at least 20: ${num(56)} damage plus ${num(5.5)} for every 10 Appetite spent, up to ${num(111)}. Foes fly, and anything they hit is sorry. If the belly meets anybody he feels fed: ${num(3)} health for every 10 Appetite spent.`,
    anim(h,a){a.fed=isTrue(h,a)?100:Math.min(100,h.vars.hunger);sfx("belly",{pitch:.6,vol:.6});gather(h,"ember",.28);return"belly"},
    use(h,aim,ab){const f=ab.fed||20,R=5.5*area(h),d=NB.clamp(aim.dist,2.4,R),sure=isTrue(h,ab),met=[],dmg=56+.55*f,r=1.35*area(h);sfx("dash",{pitch:.7});fx("trail",h,{school:"ember",dur:.3});
      const bump=l=>{l=l.filter(e=>!met.includes(e));if(!l.length)return;met.push(...l);sfx("belly");hit(h,l,dmg,ab,{sure,knock:27,heavy:true,stop:.05+f*.0004,shake:.34+f*.002,sfx:["hitHeavy"],each:e=>thrown(h,e,ab)});
        const g=h.vars.go;if(g&&l.some(e=>e.boss||e.fixed||e.mass>4)){g.x1=h.x;g.z1=h.z;g.t=g.dur}};
      travel(h,h.x+aim.dx*d,h.z+aim.dz*d,.12+d*.028,{hop:.7,step:()=>bump(C.circle("hero",h.x,h.z,r)),done(){sfx("slam",{pitch:.9});h.lock=.16;const q=2.5*area(h);fx("explode",h.x,h.z,q,{school:"steel",dur:.35});thump(h.x,h.z,"steel",q*.7,30);shake(.3);bump(C.circle("hero",h.x,h.z,q));if(met.length){C.heal(h,h,.3*f,{ability:ab});sfx("munch",{pitch:.8})}}})}},
   {id:"wa_flood",name:"Eighty Thousand Sailors",icon:{glyph:"wave",school:"rime"},school:"rime",range:12,ult:true,cd:1,lock:.85,wind:.25,move:0,
    desc:`The old marshal gives one order, and the Heavenly River remembers him. Three waves roll 15 m forward and carry everything along: ${num(85)}, ${num(85)} and ${num(130)} damage. The last one stuns for 1.3 s. Fills your Appetite.`,
    anim:h=>{sfx("ult");h.inv=Math.max(h.inv,.9);fx("column",h.x,h.z,{school:"rime",dur:1,r:1.2});return pose("victory",.95)(h)},
    use(h,aim,ab){light(h.x,3,h.z,"rime",90,.6,18);fx("ring",h.x,h.z,4,{school:"rime",dur:.5});shake(.5);flood(h,aim.ang,ab);C.gain(100)}}
  ]};
/* remember the debt: statuses are gone by the time a death is announced */
NB.statuses.wa_lunch.onApply=e=>{e.owesLunch=true};NB.statuses.wa_lunch.onExpire=e=>{e.owesLunch=false};

/* ================================================================ PALADIN: Sha Wujing ================================================================ */
const BITE={id:"pa_skull",school:"rime"};
const pools=h=>h.vars.pools=h.vars.pools.filter(p=>C.zones.includes(p)&&p.t<p.dur);
function pool(h,x,z,r,dur,ab,o={}){
  const l=pools(h);while(l.length>=4)l.shift().t=1e3;
  const p=C.zone(Object.assign({src:h,x,z,r:r*area(h),dur,every:.5,school:"rime",visual:"light",onTick(list){for(const e of list)C.damage(h,e,3,{school:"rime",ability:ab,kind:"dot"})}},o));
  l.push(p);fx("ground",x,z,r*area(h)*.95,{school:"rime",dur});light(x,1.4,z,"rime",20,.4,7);return p;
}
const inWater=h=>pools(h).some(p=>Math.hypot(h.x-p.x,h.z-p.z)<p.r+.2);
/* nine old skulls that went this road before: they circle him, take blows, and bite back */
function wake(h,n){
  const v=h.vars,was=v.skulls;v.skulls=Math.min(9,v.skulls+n);if(v.skulls>was)sfx("bone",{pitch:1.2,vol:.6});if(v.ring||!v.skulls)return;
  const im=take("skulls",()=>{const o=new T.InstancedMesh(geo("skull",SKULL),mat(),9);o.frustumCulled=false;o.castShadow=true;return o});let n0=0;
  v.ring=prop({dur:1e9,drop(){give("skulls",im);v.ring=null},update(dt,o){n0=NB.damp(n0,v.skulls,8,dt);const n=v.skulls;if(!n||!h.alive)return false;im.count=n;
    for(let i=0;i<n;i++){const a=o.t*1.5+i/Math.max(1,n0)*TAU,r=1.3+.08*sin(o.t*3+i);m4.compose(v1.set(h.x+sin(a)*r,h.y+1.25+.16*sin(o.t*2.4+i*1.7),h.z+cos(a)*r),q1.setFromAxisAngle(UP,a+.25),vs.setScalar(1.05));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true}});
}
function bite(h,t){const v=h.vars;if(v.skulls<1||!t||!t.alive)return false;v.skulls--;sfx("bone",{pitch:.9});seek("skull",SKULL,t,.26,{x:h.x,z:h.z,y:1.5,s:1.5,land:e=>hit(h,[e],20,BITE,{kind:"skull",stop:.02,shake:.12,sfx:"bone",heavy:true})});return true}
NB.classes.paladin={
  id:"paladin",name:"Paladin",trade:"Sandy",heroName:"Sha Wujing",title:"Who Dropped the Crystal Cup",role:"Guardian. Fights from his own water and outlasts everyone",difficulty:2,color:"#4fa3ad",
  blurb:"He lifted the curtain for the Jade Emperor until a cup slipped at a feast. Then came a long exile in a river of sand, waiting for somebody worth following. He has not put the baggage down since.",
  hp:205,speed:5.8,
  resource:{name:"Patience",color:"#8fd3dc",max:100,start:60,regen:2,desc:"Comes back at 2 per s, or 10 per s while you stand in your own moonwater. Staff blows that hit give 5."},
  passive:{name:"Nine Who Came Before",icon:{glyph:"skull",school:"rime"},desc:`Every third staff blow spills moonwater for 7 s (at most 4 pools): foes in it take ${num(3)} every 0.5 s, you take 8% less. Bursting a pool wakes one of the nine skulls. A skull halves the next blow that lands on you and bites back for ${num(20)}.`},
  dash:{dist:4.2,time:.21,cd:1.3,onDash(h){land(h);fx("trail",h,{school:"rime",dur:.25});if(inWater(h)){C.shield(h,8,60);sfx("water",{pitch:1.4,vol:.5});fx("ring",h.x,h.z,1.2,{school:"rime",dur:.25})}}},
  init(h){begin(h,()=>({pools:[],barred:0,skulls:0,biteT:0}));
    NB.runOn("preDamage",e=>{if(e.tgt!==h||!e.src||e.src===h||e.kind==="dot")return;const c=h.cast,v=h.vars;
      if(c&&c.ability&&c.ability.id==="pa_curtain"&&Math.abs(NB.wrap(NB.ang(h,e.src)-h.face))<=1.35){
        const b=e.amount*.7;e.amount-=b;v.barred+=b;C.gain(4);sfx("shieldBlock");shake(.2);const x=h.x+sin(h.face)*1.2,z=h.z+cos(h.face)*1.2;fx("burst",x,1.3,z,{school:"rime",n:12,speed:6,size:.16,up:2});light(x,1.3,z,"rime",26,.2,6);return}
      if(v.skulls>0&&v.biteT<NB.time&&e.src.team==="foe"){v.biteT=NB.time+.3;e.amount*=.5;fx("burst",h.x,1.5,h.z,{school:"rime",n:8,speed:5,size:.16,up:2});bite(h,e.src)}})},
  update(h,dt){moveOn(h,dt);holdCount(h);const on=inWater(h);keep(h,"pa_lit",on);if(on)C.gain(8*dt)},
  abilities:[
   phrase({id:"pa_staff",name:"Moon-Tree Staff",icon:{glyph:"staff",school:"rime"},school:"rime",range:2.7,cd:0,move:.4,combo:3,
    desc:`Two steady swings for ${num(23)}, then a big one for ${num(38)} that spills a 2 m pool of moonwater. The big blow also sends one waking skull at a foe.`,
    anim:three(["attack1","attack2","attack3"],["swing","swing","swingHeavy"],2.7,h=>gather(h,"rime",.36)),
    use(h,aim,ab){const s=ab.step||0,last=s===2,len=(last?2.9:2.8)*area(h);fx("slash",h.x,h.z,aim.ang,{school:"rime",len,arc:last?1.7:2.2,y:1.1,dir:s%2?-1:1,heavy:last});
      const l=C.cone("hero",h.x,h.z,aim.ang,last?1.8:2.2,len),n=hit(h,l,last?38:23,ab,{knock:last?10:2.5,heavy:last,stop:last?.06:.02,shake:last?.26:.09,sfx:last?["moon","hitHeavy"]:"staff"});
      if(n)C.gain(5);if(last){const p=spot(h.x+aim.dx*1.7,h.z+aim.dz*1.7,.2);sfx("water",{vol:.8});thump(p.x,p.z,"rime",1.4,22);pool(h,p.x,p.z,2,7,ab);bite(h,C.nearest("hero",h.x,h.z,8))}}}),
   {id:"pa_curtain",name:"Lower the Curtain",icon:{glyph:"shield",school:"rime"},school:"rime",range:3.4,cd:5,cost:15,hold:true,interrupt:true,channel:{dur:2,tick:.1,move:.4},anim:"channel",
    desc:`Hold up to 2 s: heaven's curtain hangs before you and blows from the front do 70% less. Let go and it lifts, then slams down in a 3.4 m cone for ${num(48)} plus all it held back (up to ${num(60)}), interrupting and throwing foes back.`,
    use(h){h.vars.barred=0;sfx("curtain")},
    tick(h,aim,ab,n){if(n)return;const d=ghost("curtain",CURTAIN,{opacity:.78,rim:.9});let up=0;
      prop({dur:4,drop(){give("curtain",d)},update(dt,o){const held=h.cast&&h.cast.ability===ab,k=Math.min(1,o.t*8);if(held&&!up){d.position.set(h.x,(1-k)*1.6,h.z);d.rotation.set(0,h.face,sin(o.t*5)*.02);d.scale.set(1,k,1);return}
        if(!h.alive||C.stunned(h))return false;up+=dt;const f=h.face,q=up<.2?up/.2:1,z=up<.2?0:Math.min(1,(up-.2)/.07);if(up>.44)return false;d.rotation.set(z*.9,f,0);d.position.set(h.x+sin(f)*z*1.6,q*1.5*(1-z)-z*.3,h.z+cos(f)*z*1.6);d.scale.set(1+z*.35,1,1+z*.35)}})},
    onEnd(h,ab){const b=Math.min(60,h.vars.barred);h.vars.barred=0;C.after(.01,()=>{if(!h.alive||C.stunned(h))return;h.lock=Math.max(h.lock,.48);h.moveMul=.2;h.model.play("curtain",{dur:.5});sfx("curtain",{pitch:1.25});sfx("swingHeavy",{pitch:.8});
      C.after(.26,()=>{if(!h.alive)return;const a=h.face,s=sin(a),c=cos(a),len=3.4*area(h);h.kx+=s*10;h.kz+=c*10;fx("slash",h.x,h.z,a,{school:"rime",len,arc:1.8,y:1,dir:1,heavy:true});fx("burst",h.x+s*1.6,1.1,h.z+c*1.6,{school:"radiant",n:10+b*.4|0,speed:8,size:.2,up:3});thump(h.x+s*2,h.z+c*2,"rime",1.5,30+b);sfx("slam");
        hit(h,C.cone("hero",h.x,h.z,a,1.9,len),48+b,ab,{interrupt:true,knock:24,heavy:true,stop:.06+b*.0008,shake:.32+b*.005,sfx:["moon","hitHeavy"]})})})}},
   {id:"pa_bucket",name:"Moon in a Bucket",icon:{glyph:"moon",school:"rime"},school:"rime",range:9,cd:6,cost:25,lock:.44,wind:.18,move:.3,
    desc:`Everyone knows you cannot carry the moon home in a bucket. Throw it up to 9 m: ${num(56)} damage in 2.7 m, and a pool of moonwater that size for 9 s.`,
    anim:h=>{sfx("water",{pitch:1.3,vol:.6});gather(h,"rime",.18);return"throw"},
    use(h,aim,ab){const q=aim.clamp(9*area(h)),p=spot(q.x,q.z,.2),r=2.7,sure=isTrue(h,ab),x0=h.x,z0=h.z,f=solid("bucket",BUCKET);sfx("swing",{pitch:.8});fx("ring",p.x,p.z,r*area(h),{school:"rime",dur:.42});
      prop({dur:.4,drop(){give("bucket",f)},update(dt,o){const k=o.t/.4;f.position.set(lerp(x0,p.x,k),1.4*(1-k)+9*k*(1-k),lerp(z0,p.z,k));f.rotation.x=k*7;f.scale.setScalar(1.25)}});
      C.after(.4,()=>{sfx("water");sfx("moon",{vol:.8});fx("explode",p.x,p.z,r*area(h),{school:"rime",dur:.45});light(p.x,1.6,p.z,"rime",55,.4,11);shake(.28);
        hit(h,C.circle("hero",p.x,p.z,r*area(h)),56,ab,{sure,knock:7,from:p,heavy:true,stop:.05,shake:.32,sfx:"hitHeavy"});pool(h,p.x,p.z,r,9,ab)})}},
   {id:"pa_lowtide",name:"Low Tide",icon:{glyph:"spiral",school:"rime"},school:"rime",range:99,cd:7,cost:10,lock:.46,wind:.16,move:.3,anim:"curtain",
    desc:`Call every pool home. One after another they burst for ${num(52)} (half to a foe already burst), mend you for ${num(3)} and wake a skull. The pools are gone.`,
    usable:h=>pools(h).length>0||"No moonwater on the ground",
    use(h,aim,ab){const l=pools(h).slice(),seen=new Map(),sure=isTrue(h,ab);h.vars.pools=[];sfx("moon");fx("aura",h,{school:"rime",dur:.7,r:1.3});
      l.forEach((p,i)=>C.after(.08+i*.14,()=>{if(!h.alive)return;const r=p.r+.4;p.t=1e3;sfx("water",{pitch:1+i*.12});fx("explode",p.x,p.z,r,{school:"rime",dur:.4});fx("column",p.x,p.z,{school:"rime",dur:.45,r:r*.5});fx("beam",p.x,.6,p.z,h.x,1.2,h.z,{school:"rime",w:.22,dur:.35});light(p.x,1.6,p.z,"rime",50,.3,10);
        hit(h,C.circle("hero",p.x,p.z,r),e=>seen.has(e)?26:52,ab,{sure,knock:6,from:p,heavy:true,stop:.035,shake:.26,sfx:"hitHeavy",each:e=>seen.set(e,1)});C.heal(h,h,3,{ability:ab});sfx("heal",{pitch:1+i*.12,vol:.6});wake(h,1)}))}},
   {id:"pa_tree",name:"Plant the Moon Tree",icon:{glyph:"moon",school:"verdant"},school:"rime",range:2,cd:18,cost:30,cast:.6,castMove:.35,lock:.4,wind:.19,anim:"slam",
    desc:`Take 0.6 s to plant a cutting of the tree your staff came from: ${num(45)} damage in 3.4 m. It stands 8 s with ${num(140)} health, foes within 7 m turn on it, and its moonwater mends you ${num(4)} per s. When it falls it bursts for ${num(70)}.`,
    onStart(h){sfx("moon",{pitch:.7,vol:.7});fx("ring",h.x,h.z,2.4,{school:"rime",dur:.6})},
    use(h,aim,ab){const p=spot(h.x+aim.dx*1.7,h.z+aim.dz*1.7,.5),R=3.4*area(h);sfx("slam",{pitch:1.1});sfx("moon");fx("explode",p.x,p.z,R,{school:"rime",dur:.45});fx("column",p.x,p.z,{school:"rime",dur:.7,r:.9});fx("ground",p.x,p.z,1,{school:"steel",dur:8});light(p.x,2.6,p.z,"rime",55,.5,11);
      hit(h,C.circle("hero",p.x,p.z,R),45,ab,{knock:8,from:p,heavy:true,stop:.06,shake:.4,sfx:"hitHeavy"});
      const tree=C.minion({name:"Moon Tree",x:p.x,z:p.z,hp:140,maxHp:140,speed:0,fixed:true,r:.45,h:3,mass:50,dur:8,model:figure("moontree",MOONTREE),onDeath(e){if(!h.alive)return;sfx("moon",{pitch:.8});sfx("water",{pitch:.8});fx("explode",e.x,e.z,R,{school:"rime",dur:.5});light(e.x,2,e.z,"rime",60,.4,11);shake(.3);hit(h,C.circle("hero",e.x,e.z,R),70,ab,{knock:10,from:e,heavy:true,stop:.05,shake:.36,sfx:"hitHeavy"})}});
      let k=0;pool(h,p.x,p.z,3.4,8,ab,{follow:tree,onTick(list,z){for(const e of list)C.damage(h,e,3,{school:"rime",ability:ab,kind:"dot"});if(k%4===0)for(const e of C.circle("hero",z.x,z.z,7))if(!e.boss)C.taunt(e,tree,2.2);
        if(k%2===1){light(z.x,2.6,z.z,"rime",20,.9,8);if(h.alive&&Math.hypot(h.x-z.x,h.z-z.z)<z.r+.2)C.heal(h,h,4,{quiet:true,ability:ab})}k++}})}},
   {id:"pa_sands",name:"Eight Hundred Miles of Sand",icon:{glyph:"moon",school:"radiant"},school:"rime",range:7.5,ult:true,cd:1,lock:1.5,move:.1,anim:"curtain",
    desc:`The moon rises, and the river he waited in comes when it is called. Three rings of sand and water within 4.5, 6 and 7.5 m: ${num(75)}, ${num(95)} and ${num(150)} damage. Each interrupts and mends ${num(9)}. All nine skulls wake.`,
    use(h,aim,ab){const X=h.x,Z=h.z;sfx("ult");sfx("moon",{pitch:.6});C.status(h,"fortify",{dur:2.6,src:h});for(const t of[.67,1.17])C.after(t,()=>{if(h.alive)h.model.play("slam",{dur:.44})});const mo=ghost("moondisc",MOON,{opacity:.97,rim:.2});
      prop({dur:2.3,drop(){give("moondisc",mo)},update(dt,o){const k=Math.min(1,o.t/.5),e=1-(1-k)*(1-k),out=Math.max(0,o.t-1.8)/.5;mo.position.set(X,2+4*e,Z-2.6);mo.rotation.set(-.55,0,sin(o.t)*.1);mo.scale.setScalar(Math.max(.01,(.3+.8*e)*(1-out)))}});
      [[.36,4.5,75],[.86,6,95],[1.36,7.5,150]].forEach(([t,r,d],i)=>C.after(t,()=>{if(!h.alive)return;r*=area(h);const w=ghost("tide",TIDE,{opacity:.78,rim:.25});prop({dur:.6,drop(){give("tide",w)},update(dt,o){const k=o.t/.6,q=1-Math.pow(1-k,2.4);w.position.set(h.x,-.05,h.z);w.scale.set(.6+r*q,(1.5+i*.5)*sin(Math.min(1,k*1.05)*PI)+.01,.6+r*q)}});
        sfx("water",{pitch:.9-i*.12,vol:1.1});sfx("slam",{pitch:1-i*.1});fx("ring",h.x,h.z,r,{school:"rime",dur:.5,fill:true});fx("ground",h.x,h.z,r*.8,{school:"rime",dur:5});light(h.x,3,h.z,"rime",22+i*8,.4,15);
        hit(h,C.circle("hero",h.x,h.z,r),d,ab,{interrupt:true,knock:i===2?22:3,heavy:true,stop:.05+i*.03,shake:.35+i*.25,sfx:"hitHeavy"});C.heal(h,h,9,{ability:ab});fx("heal",h);wake(h,3);if(i===2)pool(h,h.x,h.z,4,8,ab)}))}}
  ]};

/* ================================================================ ROGUE: Lady White Bone ================================================================ */
const chill=(h,e,n)=>{if(e.alive&&n>0)C.status(e,"ro_chill",{stacks:n,src:h})};
const cold=e=>{const s=C.has(e,"ro_chill");return s?s.stacks:0};
const behind=(h,e)=>!!C.has(h,"ro_maid")||Math.abs(NB.wrap(NB.ang(e,h)-e.face))>1.9;
const backCrit=h=>e=>behind(h,e)?.2:0;
/* the first strike out of hiding */
function ambush(h){if(!C.has(h,"veil"))return 1;C.cleanse(h,"veil");sfx("bone",{pitch:.7});light(h.x,1.2,h.z,"hollow",30,.25,7);papers(8,h.x,h.z,{speed:5,dur:.6});return 2}
/* Three Faces: every skill puts on the next one */
function nextFace(h){
  const v=h.vars,i=v.shape=(v.shape+1)%3,m=solid("face"+i,FACE[i]);sfx("paper",{pitch:1+i*.12});
  prop({dur:1,drop(){give("face"+i,m)},update(dt,o){const k=Math.min(1,o.t*7),out=Math.max(0,o.t-.78)/.22;m.position.set(h.x,h.y+2.75+.25*k+out*.5,h.z);m.rotation.set(-.55,sin(o.t*4)*.25,0);m.scale.setScalar(Math.max(.01,1.35*k*(1-out)))}});
  papers(4,h.x,h.z,{speed:2.4,dur:.6,y:1.6});
  if(i===0)C.status(h,"ro_maid",{dur:3,src:h});else if(i===1)C.status(h,"ro_gran",{dur:2.5,src:h});else{C.heal(h,h,6);C.gain(15)}
}
/* ribs of the ridge: they rise in a ring and close on every beat */
function ridge(h,r,beats){
  const N=16,x=h.x,z=h.z,im=take("ribs",()=>{const o=new T.InstancedMesh(geo("rib",RIB),mat(),N);o.frustumCulled=false;o.castShadow=true;return o});im.count=N;
  prop({dur:2.1,drop(){give("ribs",im)},update(dt,o){const t=o.t,up=Math.min(1,t/.3),e=1-(1-up)*(1-up),out=Math.max(0,t-1.75)/.35;let grip=0;for(const b of beats){const d=t-b;if(d>-.16&&d<.34)grip=d<0?(d+.16)/.16:1-d/.34}
    for(let i=0;i<N;i++){const a=i/N*TAU+.1,q=r*(.98-.3*grip),big=i%2?1.12:.92;m4.compose(v1.set(x+sin(a)*q,-3.4*(1-e)-3.6*out,z+cos(a)*q),q1.setFromEuler(se.set(.12+.42*grip,a+PI,0,"YXZ")),vs.setScalar(big*r/6.5));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true}});
}
const CUT={id:"ro_paper",school:"hollow"};
NB.classes.rogue={
  id:"rogue",name:"Rogue",trade:"Demon of White Tiger Ridge",heroName:"Lady White Bone",title:"Struck Down Three Times",role:"Assassin. Chills foes to the bone, then takes the bone",difficulty:3,color:"#d8c9e6",
  blurb:"The monkey hit her once as a maiden, once as a grandmother, once as an old man. She left a body each time and kept the grudge. Now she walks west behind them, to see if the road takes demons too.",
  hp:185,speed:6.7,
  resource:{name:"Composure",color:"#cdb9e4",max:100,start:100,regen:9,desc:"Returns at 9 per s. After 1 s without striking or being struck it returns at 27 per s. Strike, slip away, strike again."},
  passive:{name:"Three Faces",icon:{glyph:"mask",school:"hollow"},desc:`Each of Q, E, R and your heavy puts on the next face. Maiden: for 3 s nobody is on guard and every hit counts as from behind. Grandmother: the next blow within 2.5 s strikes only empty clothes. Grandfather: mends ${num(6)} and gives back 15 Composure.`},
  dash:{dist:5.2,time:.18,cd:.95,onDash(h){land(h);h.vars.grazed=[];sfx("paper",{pitch:1.3,vol:.6});fx("trail",h,{school:"hollow",dur:.22});papers(6,h.x,h.z,{speed:2.5,dur:.7})}},
  init(h){begin(h,()=>({quiet:0,grazed:[],cutT:0,shape:2}));
    NB.runOn("ability",e=>{if(e.h===h&&e.a.slot>0&&e.a.slot<5)nextFace(h)});
    NB.runOn("preDamage",e=>{if(e.tgt!==h||!e.src||e.kind==="dot"||!C.has(h,"ro_gran"))return;e.cancel=true;C.cleanse(h,"ro_gran");h.inv=Math.max(h.inv,.35);sfx("paper",{pitch:.8});sfx("dodge");papers(14,h.x,h.z,{speed:5,dur:.8});fx("burst",h.x,1,h.z,{school:"hollow",n:12,speed:4,size:.2,up:2})});
    NB.runOn("damage",e=>{const v=h.vars;if(e.tgt===h){v.quiet=0;return}if(e.src!==h||e.kind==="dot"||e.kind==="paper")return;v.quiet=0;
      if(e.crit&&v.cutT<NB.time){v.cutT=NB.time+.15;const f=e.tgt;C.after(.02,()=>{const t=C.nearest("hero",f.x,f.z,7);if(!t)return;papers(1,h.x,h.z,{ref:t,r:.2,dur:.45,size:1.6});C.after(.32,()=>{if(t.alive&&C.damage(h,t,10,{school:"hollow",ability:CUT,kind:"paper"})>0){chill(h,t,1);sfx("paper",{pitch:1.5,vol:.4});fx("burst",t.x,1.2,t.z,{school:"hollow",n:5,speed:3,size:.12,up:1})}})})}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);v.quiet+=dt;if(v.quiet>1)C.gain(18*dt);
    if(h.dashT>0)for(const e of C.circle("hero",h.x,h.z,.8))if(!v.grazed.includes(e)){v.grazed.push(e);chill(h,e,1);fx("burst",e.x,1.1,e.z,{school:"hollow",n:5,speed:2.5,size:.14,up:1})}},
  abilities:[
   phrase({id:"ro_blades",name:"Two Thin Blades",icon:{glyph:"twinblade",school:"hollow"},school:"steel",range:2.3,cd:0,move:.6,combo:3,
    desc:`Left for ${num(21)}, right for ${num(21)}, then both crossed for ${num(35)}. They leave 0, 1 and 2 stacks of Bone Chill: ${num(3)} per s each, up to 8. Hits from behind add 1 and crit 20% more often. A crit looses a paper butterfly for ${num(10)} and 1 chill.`,
    anim:three(["attack1","attack2","attack3"],["stab","stab","swing"],2.3,h=>gather(h,"hollow",.36)),
    use(h,aim,ab){const s=ab.step||0,last=s===2,k=ambush(h),len=(last?2.7:2.5)*area(h);
      if(last){for(const q of[-1,1])fx("slash",h.x,h.z,aim.ang+q*.35,{school:q>0?"hollow":"steel",len,arc:2,y:1.1+q*.2,dir:q,heavy:true})}else fx("slash",h.x,h.z,aim.ang,{school:"steel",len,arc:1.7,y:1+s*.2,dir:s?-1:1});
      const n=hit(h,C.cone("hero",h.x,h.z,aim.ang,last?2.4:1.9,len),(last?35:21)*k,ab,{knock:last?6:1.5,heavy:last||k>1,stop:k>1?.08:last?.055:.018,shake:k>1?.35:last?.22:.07,sfx:last?["bone","hitHeavy"]:"stab",crit:backCrit(h),each:e=>chill(h,e,s+(behind(h,e)?1:0)+(k>1?3:0))});
      if(last&&n)light(h.x+aim.dx*1.6,1.2,h.z+aim.dz*1.6,"hollow",20,.2,6)}}),
   {id:"ro_marrow",name:"Down to the Marrow",icon:{glyph:"bone",school:"hollow"},school:"hollow",range:2.9,cd:2.6,cost:30,lock:.5,wind:.24,move:.3,
    desc:`Reach into one foe and take back all the chill you left there: ${num(42)} damage plus ${num(8)} per stack. At 5 stacks or more it shatters, dealing 45% to foes within 3 m and leaving 2 chill on them.`,
    anim:h=>{sfx("swing",{pitch:1.25});gather(h,"hollow",.24);stepIn(h,2.9,1);return"attack3"},
    use(h,aim,ab){const len=2.9*area(h),l=C.cone("hero",h.x,h.z,aim.ang,1.7,len);let t=l.includes(aim.target)?aim.target:null;if(!t)for(const e of l)if(!t||cold(e)>cold(t)||cold(e)===cold(t)&&NB.dist(h,e)<NB.dist(h,t))t=e;
      const k=ambush(h);fx("slash",h.x,h.z,aim.ang,{school:"hollow",len,arc:1,y:1.2,dir:-1,heavy:true});if(!t)return;
      const n=cold(t),d=(42+8*n)*k,x=t.x,z=t.z;C.cleanse(t,"ro_chill");sfx("bone",{pitch:.75,vol:1+n*.06});
      hit(h,[t],d,ab,{knock:8,heavy:true,stop:.05+n*.007,shake:.2+n*.035,crit:backCrit(h),sfx:["stab","hitHeavy"],each:e=>{if(k>1)chill(h,e,3)}});
      if(n){fx("burst",x,1.2,z,{school:"radiant",n:4+n*2,speed:4+n*.5,size:.18,up:4});light(x,1.3,z,"hollow",20+n*4,.25,8)}
      if(n>=5){const r=3*area(h);fx("explode",x,z,r,{school:"hollow",dur:.4});fx("ground",x,z,r*.7,{school:"steel",dur:3});papers(8,x,z,{speed:6,dur:.7});hit(h,C.circle("hero",x,z,r).filter(e=>e!==t),d*.45,ab,{knock:6,from:{x,z},stop:.03,shake:.3,sfx:"bone",each:e=>chill(h,e,2)})}}},
   {id:"ro_body",name:"Leave a Body Behind",icon:{glyph:"cloak",school:"hollow"},school:"hollow",range:8,cd:11,cost:20,lock:.12,move:1,anim:"release",
    desc:`It worked twice on a monk. Step out of your body and go Unseen for 2.5 s. The body (${num(45)} health) draws foes within 8 m, then bursts into paper for ${num(54)} and 2 chill in 3 m. Your first strike from hiding does double damage and adds 3 chill.`,
    use(h,aim,ab){const x=h.x,z=h.z,r=3*area(h),sure=isTrue(h,ab);sfx("stealth");sfx("paper",{pitch:.8});fx("burst",x,1,z,{school:"hollow",n:18,speed:4,size:.26,up:2});papers(12,x,z,{speed:4,dur:1});h.inv=Math.max(h.inv,.25);
      const body=C.minion({name:"A Body",x,z,face:h.face,hp:45,maxHp:45,speed:0,fixed:true,ghost:true,r:.45,mass:20,dur:2.5,sway:.09,model:figure("gown",GOWN),onDeath(e){sfx("paper",{pitch:.7});sfx("bone",{pitch:.7});fx("explode",e.x,e.z,r,{school:"hollow",dur:.4});light(e.x,1.3,e.z,"hollow",45,.35,9);papers(28,e.x,e.z,{speed:8,dur:1});
        hit(h,C.circle("hero",e.x,e.z,r),54,ab,{sure,knock:8,from:e,heavy:true,stop:.05,shake:.3,sfx:"hitHeavy",each:f=>chill(h,f,2)});e.model.root.visible=false}});
      C.status(h,"veil",{dur:2.5,src:h});C.status(h,"swift",{dur:1.2,src:h});for(const e of C.circle("hero",x,z,8))if(!e.boss)C.taunt(e,body,2.4)}},
   {id:"ro_gust",name:"Scatter Like Paper",icon:{glyph:"butterfly",school:"hollow"},school:"hollow",range:6.5,cd:6,charges:2,cost:15,lock:.26,move:0,interrupt:true,anim:"dash",
    desc:`Come apart into cut paper and blow up to 6.5 m through everything: ${num(40)} damage, 2 chill and an interrupt. Nothing can touch you on the way. 2 charges.`,
    use(h,aim,ab){const q=aim.dist<2.5?{x:h.x+aim.dx*2.5,z:h.z+aim.dz*2.5}:aim.clamp(6.5*area(h)),met=[],sure=isTrue(h,ab);sfx("paper");sfx("dash",{pitch:1.4,vol:.6});papers(18,h.x,h.z,{ref:h,r:1,dur:.4,y:1.1});fx("trail",h,{school:"hollow",dur:.3});
      const cut=()=>{const l=C.circle("hero",h.x,h.z,1.1).filter(e=>!met.includes(e));if(l.length){met.push(...l);hit(h,l,40,ab,{sure,interrupt:true,stop:.03,shake:.18,sfx:["stab","paper"],crit:backCrit(h),each:e=>chill(h,e,2)})}};
      travel(h,q.x,q.z,.24,{hide:true,step:cut,done(){papers(10,h.x,h.z,{speed:4,dur:.6});h.face=met.length?NB.ang(h,met[met.length-1]):aim.ang}})}},
   {id:"ro_money",name:"Money for the Dead",icon:{glyph:"butterfly",school:"radiant"},school:"hollow",range:8,cd:13,cost:35,lock:.44,wind:.2,move:.5,
    desc:`Throw a fistful of grave paper: ${num(26)} damage in 2.4 m. The paper takes wing and hunts from foe to foe for 6 s, dealing ${num(6)} every 0.5 s and leaving 1 chill every second.`,
    anim:h=>{sfx("paper",{pitch:.8});gather(h,"hollow",.2);return"throw"},
    use(h,aim,ab){const p=aim.clamp(8),d={x:p.x,z:p.z,alive:true},r=2.4*area(h);let k=0;sfx("gust",{pitch:1.3,vol:.6});papers(38,p.x,p.z,{ref:d,r,dur:6.4,y:1.2,spread:1.2});fx("ring",p.x,p.z,r,{school:"hollow",dur:.4});fx("explode",p.x,p.z,r*.8,{school:"hollow",dur:.35});
      hit(h,C.circle("hero",p.x,p.z,r),26,ab,{heavy:true,stop:.04,shake:.2,sfx:"paper",each:e=>chill(h,e,1)});
      C.zone({src:h,x:p.x,z:p.z,r,dur:6,every:.5,delay:.3,school:"hollow",visual:"storm",follow:d,onTick(l){k++;for(const e of l){C.damage(h,e,6,{school:"hollow",ability:ab,kind:"dot"});if(k%2)chill(h,e,1)}if(l.length&&k%3===0)sfx("paper",{vol:.3,pitch:1.2})}});
      prop({dur:6,update(){const dt=NB.dt,t=C.nearest("hero",d.x,d.z,14);if(t&&NB.dist(t,d)>.3){const a=NB.ang(d,t),s=Math.min(5.4*dt,NB.dist(t,d));d.x+=sin(a)*s;d.z+=cos(a)*s}}})}},
   {id:"ro_ridge",name:"What the Ridge Is Made Of",icon:{glyph:"skull",school:"hollow"},school:"hollow",range:6.5,ult:true,cd:1,lock:1.4,move:.1,anim:pose("victory",1.55),
    desc:`No face at all, this time. Ribs as long as boats rise in a 6.5 m ring and close three times: ${num(62)} damage and 2 chill each. Then all chill there breaks at once for ${num(14)} per stack. Nothing can touch you inside.`,
    use(h,aim,ab){const B=[.4,.85,1.3],r=6.5*area(h),x=h.x,z=h.z;sfx("ult");sfx("bone",{pitch:.5,vol:1.2});h.inv=Math.max(h.inv,1.75);ridge(h,r,B);fx("ground",x,z,r,{school:"steel",dur:5});shake(.4);papers(26,x,z,{ref:h,r:5,dur:1.9,y:1.6,spread:4});
      B.forEach((t,i)=>C.after(t,()=>{if(!h.alive)return;sfx("bone",{pitch:.8-i*.08,vol:1.2});sfx("slam",{pitch:1.1-i*.1});fx("ring",x,z,r,{school:"hollow",dur:.35,fill:true});light(x,3,z,"hollow",22+i*6,.3,14);
        for(const e of C.circle("hero",x,z,r+1))haul(e,x,z,2.4,.3);hit(h,C.circle("hero",x,z,r),62,ab,{heavy:true,stop:.05+i*.012,shake:.45,sfx:"hitHeavy",each:e=>chill(h,e,2)})}));
      C.after(1.68,()=>{if(!h.alive)return;sfx("bone",{pitch:.6,vol:1.3});for(const e of C.circle("hero",x,z,r+1)){const n=cold(e);if(!n)continue;C.cleanse(e,"ro_chill");fx("explode",e.x,e.z,1.5,{school:"hollow",dur:.45});hit(h,[e],14*n,ab,{heavy:true,stop:.09,shake:.8,sfx:"hitHeavy"})}})}}
  ]};

/* ================================================================ MONK: Sun Wukong ================================================================ */
const PUFF={id:"mo_cloud",school:"gale"};
const full=h=>h.res>=h.resMax-.01;
const price=n=>h=>full(h)?h.res:n;
/* the staff on his model: 1 at rest, 2 for a big blow, 3 when it stops pretending to be a stick */
const grow=(h,l,sec)=>{const v=h.vars;if(l>=(v.staffT>0?v.staffL:0)){v.staffL=l;v.staffT=sec}sfx("staffGrow",{pitch:1.15-l*.12,vol:.5+l*.15})};
/* every skill starts here: at nine Mischief it spends them all, grows, and he finishes a stolen peach */
const ready=(name,s,o={})=>(h,a)=>{const big=h.vars.full&&!isTrue(h,a);a.pw=big?1.5:1;a.big=big?1.3:1;grow(h,big?3:2,o.sec||.6);sfx(s,{pitch:o.pitch||1});gather(h,big?"radiant":"gale",o.wind||.24);
  if(big){C.heal(h,h,30);fx("column",h.x,h.z,{school:"radiant",dur:.5,r:.8});light(h.x,2,h.z,"radiant",45,.35,9)}return name};
/* hairs that have not been used yet repeat f from where they stand, then go up in smoke */
function repeat(h,f){const l=h.vars.clones.filter(e=>e.alive&&!e.gone);h.vars.clones=[];
  l.forEach((e,i)=>{e.life=Math.max(e.life,1.6);e.busy=1.6;C.after(.12+i*.13,()=>{if(!e.alive||!h.alive)return;const t=C.nearest("hero",e.x,e.z,11);if(t)e.face=NB.ang(e,t);e.model.hit(.34);sfx("clone",{pitch:1.1+i*.12,vol:.7});f(e,t,.45)});C.after(.85+i*.13,()=>{if(e.alive&&!e.gone)C.kill(e,null)})})}
/* the staff as a ram, from any hand */
function ram(h,o,a,ab,k){
  const own=o===h,L=(own?8:6.5)*area(h)*ab.big,w=(own?1.7:1.2)*ab.big,th=(own?1.5:.8)*ab.big,s=sin(a),c=cos(a),x=o.x,z=o.z,sure=isTrue(h,ab)||ab.lit;
  const g=take("ram",()=>{const q=new T.Group();q.rod=new T.Mesh(geo("rod",STAFFROD),mat());q.a=new T.Mesh(geo("cap",STAFFCAP),mat());q.b=new T.Mesh(geo("cap",STAFFCAP),mat());for(const m of[q.rod,q.a,q.b]){m.castShadow=true;q.add(m)}return NB.outline(q,.02)});if(own)away(h,true);
  prop({dur:.44,drop(){give("ram",g);if(own)away(h,false)},update(dt,q){const t=q.t,e=t<.08?t/.08:t<.26?1:Math.max(.05,1-(t-.26)/.18),len=.9+(L-.9)*e;g.position.set(x+s*.4,1.05,z+c*.4);g.rotation.y=a;g.rod.scale.set(th,th,len);g.a.scale.setScalar(th);g.b.scale.setScalar(th*(1+.25*e));g.b.position.z=len}});
  const n=hit(h,C.line("hero",x,z,a,L,w),48*ab.pw*k,ab,{sure,interrupt:true,knock:own?20:6,from:{x:x-s,z:z-c},heavy:true,stop:own?.065:.02,shake:own?.32:.12,sfx:own?["staff","hitHeavy"]:"staff",kind:own?undefined:"clone"});
  fx("beam",x+s,1.05,z+c,x+s*L,1.05,z+c*L,{school:"radiant",w:.3*th,dur:.16});light(x+s*L*.7,1.3,z+c*L*.7,"radiant",own?36:16,.22,8);if(own){sfx("slam",{vol:.7,pitch:1.2});fx("ring",x+s*L,z+c*L,1.4,{school:"radiant",dur:.28})}return n;
}
/* ropes between everyone who is tied */
function tieRopes(list){const l=list.slice(0,6),r=[];for(let i=1;i<l.length;i++)r.push(strand("rope"));if(!r.length)return;
  prop({dur:5.2,drop(){r.forEach(s=>s.drop())},update(){let on=0;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if(a.alive&&b.alive&&!a.gone&&!b.gone&&C.has(a,"mo_tied")&&C.has(b,"mo_tied")){on++;r[i-1].set(a.x,.9,a.z,b.x,.9,b.z,.25)}else r[i-1].set(0,-9,0,0,-9,.1)}return on>0}})}
function lasso(h,o,p,ab,k){
  const own=o===h,s=strand("rope"),r=(own?3:2)*area(h)*ab.big,sure=isTrue(h,ab)||ab.lit;prop({dur:.36,drop(){s.drop()},update(dt,q){const j=Math.min(1,q.t/.22);if(own)hand(h,hv);else hv.set(o.x,.8,o.z);s.set(hv.x,hv.y,hv.z,lerp(hv.x,p.x,j),1+2*j*(1-j),lerp(hv.z,p.z,j),.2)}});
  C.after(.22,()=>{sfx("rope",{pitch:.8});fx("ring",p.x,p.z,r,{school:"radiant",dur:.35});light(p.x,1.2,p.z,"radiant",30,.3,8);const l=C.circle("hero",p.x,p.z,r);
    hit(h,l,42*ab.pw*k,ab,{sure,heavy:own,stop:own?.045:.015,shake:own?.22:.08,sfx:"hitSteel",kind:own?undefined:"clone"});const t=l.filter(e=>e.alive);t.forEach(e=>{haul(e,p.x,p.z,.7);C.status(e,"mo_tied",{src:h})});if(own)tieRopes(t)});
}
/* heels first into the furnace */
function kick(h,o,x,z,ab,k){
  const own=o===h,r=(own?2.8:1.9)*area(h)*ab.big,sure=isTrue(h,ab)||ab.lit;sfx("slam",{pitch:own?1:1.3,vol:own?1:.6});sfx("fire",{vol:own?.9:.5});fx("explode",x,z,r,{school:"ember",dur:.4});fx("ground",x,z,r*.7,{school:"ember",dur:4});light(x,1.4,z,"ember",own?55:25,.35,10);
  hit(h,C.circle("hero",x,z,r),50*ab.pw*k,ab,{sure,knock:6,from:{x,z},heavy:true,stop:own?.065:.02,shake:own?.36:.14,sfx:"hitHeavy",kind:own?undefined:"clone",each:e=>C.status(e,"stun",{dur:.6,src:h})});
  if(own)C.zone({src:h,x,z,r,dur:3,every:.5,delay:.4,school:"ember",visual:"fire",onTick(l){for(const e of l)C.damage(h,e,4,{school:"ember",ability:ab,kind:"dot"})}});
}
/* the staff that measured the sea, dropped from where he left it */
function pillar(h,x,z,ab,k,size){
  if(Math.abs(x-h.x)<1.7&&z>h.z-1.5&&z<h.z+1.6)z=Math.max(-NB.room.d/2+1,h.z-1.7);
  const g=take("pillar",()=>{const m=new T.Mesh(geo("pillar",PILLAR),NB.paint({rim:.5,transparent:true}));m.castShadow=true;m.rotation.order="YXZ";return NB.outline(m,.02)}),r=4.6*area(h)*size,air=.9;let op=1;g.material.opacity=1;g.children.forEach(c=>c.visible=true);fx("ring",x,z,r,{school:"radiant",dur:air});
  prop({dur:air+1.5,drop(){give("pillar",g)},update(dt,o){const q=Math.min(1,o.t/air),out=Math.max(0,o.t-air-1)/.5;g.scale.setScalar(1.25*size);g.position.set(x,q<1?34*Math.pow(1-q,1.5):-.9*size-out*15*size,z);g.rotation.y=o.t*(q<1?9:0)+.4;
    /* seen from the camera the shaft covers what stands behind it: turn to glass while that is the hero */
    const dz=z-h.z,y=g.position.y,over=Math.abs(x-h.x)<1.25*size+.75&&dz>Math.max(0,y)/1.31-.7&&dz<(y+14*size)/1.31+1;op=NB.damp(op,over?.3:1,over?22:9,dt);g.material.opacity=op;g.children.forEach(c=>c.visible=op>.8)}});
  C.after(air,()=>{sfx("slam",{pitch:.6+.3*(1-size),vol:1.2*size});sfx("staff",{pitch:.5});fx("explode",x,z,r,{school:"radiant",dur:.7});fx("ring",x,z,r*1.6,{school:"gale",dur:.6,fill:size===1});fx("ground",x,z,r,{school:"steel",dur:7});light(x,2.5,z,"radiant",30*size,.45,16);if(size===1)shake(.7);
    const l=C.circle("hero",x,z,r);hit(h,l,330*k,ab,{knock:10,from:{x,z},heavy:true,stop:.13*size,shake:size,sfx:"hitHeavy",kind:size===1?undefined:"clone",each:e=>C.status(e,"stun",{dur:1.4,src:h})});
    if(size===1)hit(h,C.circle("hero",x,z,r*1.65).filter(e=>!l.includes(e)),110,ab,{knock:18,from:{x,z},heavy:true,stop:0,shake:.3})});
}
/* one plucked hair */
function hairling(h,i,x,z){
  return C.minion({name:"Hair Monkey",x,z,face:h.face,hp:35,maxHp:35,speed:8,r:.3,h:1.2,mass:.5,dur:9,ghost:true,busy:.35,model:hairMonkey(),onDeath(e){sfx("clone",{pitch:.8,vol:.6});fx("burst",e.x,.7,e.z,{school:"gale",n:12,speed:3.5,size:.24,up:1.5});e.model.root.visible=false},
    ai(e,dt){if(!h.alive||(e.busy-=dt)>0){C.halt(e);return}const a=h.face+PI+(i-1)*1.05,x=h.x+sin(a)*1.9,z=h.z+cos(a)*1.9,d=Math.hypot(x-e.x,z-e.z);if(d>.25)C.moveTo(e,x,z,Math.min(1,d/1.2));else C.halt(e);const t=C.nearest("hero",e.x,e.z,9);e.face=NB.turn(e.face,t?NB.ang(e,t):h.face,12*dt)}});
}
NB.classes.monk={
  id:"monk",name:"Monk",trade:"The Monkey King",heroName:"Sun Wukong",title:"Equal to Heaven, on Probation",role:"Trickster. Counts his mischief, then spends it all at once",difficulty:3,color:"#e2a83e",
  blurb:"Born from a stone, crossed his own name out of the Book of the Dead, and broke most of Heaven's good china. Five hundred years under a mountain were meant to teach him patience. He is still waiting for the lesson.",
  hp:290,speed:6.5,
  resource:{name:"Mischief",color:"#ffc24d",max:9,start:3,regen:0,desc:"Each staff blow that lands gives 1 Mischief, the big one 2. Other skills spend it. It never fades, and neither does he."},
  passive:{name:"As Heavy as He Likes",icon:{glyph:"staff",school:"radiant"},desc:`At nine Mischief your next skill spends it all: the staff grows, 50% more damage and 30% more reach, and you finish a stolen peach for ${num(30)} health. Forty-nine days in a furnace also left him hard to dent: he takes 14% less damage.`},
  dash:{dist:5.4,time:.22,cd:1.2,onDash(h){land(h);sfx("somersault");fx("trail",h,{school:"gale",dur:.25});const v=h.vars,q={x:h.x,z:h.z,t:3,n:3};v.clouds.push(q);if(v.clouds.length>2)v.clouds.shift().t=0;
    const m=ghost("cloud",CLOUD,{opacity:.88,rim:.8});m.rotation.y=h.face;prop({dur:3.3,drop(){give("cloud",m)},update(dt,o){if(q.t<=0||q.n<=0){q.out=(q.out||0)+dt*5;if(q.out>=1)return false}const k=Math.min(1,o.t*7),e=1-(q.out||0);m.position.set(q.x,.42+.08*sin(o.t*3),q.z);m.scale.set(1.55*k*e+.01,1.4*k*e+.01,1.55*k*e+.01)}})}},
  init(h){begin(h,()=>({clouds:[],clones:[],full:false,staff:1,staffT:0,staffL:1}));
    /* shared pain: fixed amount, no second helping of bonuses, no echo */
    NB.runOn("preDamage",e=>{if(e.tgt===h){e.amount*=.86;return}if(e.kind==="tied"){e.amount=h.vars.share;e.critChance=0}
      else if(e.src===h&&C.has(e.tgt,"mo_tied")&&!NB.ents.some(f=>f!==e.tgt&&f.alive&&f.team==="foe"&&C.has(f,"mo_tied")))e.amount*=1.25});
    NB.runOn("damage",e=>{if(e.kind==="tied"||e.kind==="dot"||!e.src||e.src.team!=="hero"||!C.has(e.tgt,"mo_tied"))return;const amt=e.amount*.35;if(amt<1)return;
      for(const f of C.foesOf("hero"))if(f!==e.tgt&&C.has(f,"mo_tied")){h.vars.share=amt;C.damage(h,f,amt,{school:"radiant",ability:e.ability,kind:"tied"})}})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);const was=v.full;v.full=full(h);keep(h,"mo_full",v.full);if(v.full&&!was){sfx("staffGrow",{pitch:1.3});sfx("beads",{pitch:1.3});fx("ring",h.x,h.z,1.5,{school:"radiant",dur:.4});light(h.x,1.6,h.z,"radiant",22,.35,6)}
    v.staffT-=dt;v.staff=v.staffT>0?v.staffL:v.full?1.5:1;
    for(let i=v.clouds.length-1;i>=0;i--){const q=v.clouds[i];q.t-=dt;if(q.t<=0||q.n<=0){v.clouds.splice(i,1);continue}
      for(const e of C.circle("hero",q.x,q.z,1.15)){if(e.flying||(e.tripT||0)>NB.time||q.n<=0)continue;e.tripT=NB.time+4;q.n--;C.status(e,"stun",{dur:.7,src:h});hit(h,[e],12,PUFF,{stop:0,shake:.08,sfx:"clone"})}}},
  abilities:[
   phrase({id:"mo_iron",name:"Obliging Iron",icon:{glyph:"staff",school:"steel"},school:"steel",range:2.7,cd:0,move:.5,combo:3,
    desc:`The staff does what it is asked. Thrust for ${num(22)}, sweep for ${num(22)}, then it grows and comes down for ${num(37)} on everything 3.4 m ahead. Each blow that lands gives 1 Mischief, the big one 2. Your hair monkeys join the big one for ${num(10)} each.`,
    anim:three(["attack1","attack2","attack3"],["swing","swing","swingHeavy"],2.7,h=>{grow(h,2,.6);gather(h,"radiant",.36)}),
    use(h,aim,ab){const s=ab.step||0,last=s===2,k=area(h);let l;
      if(s===0){l=C.line("hero",h.x,h.z,aim.ang,3.1*k,1.5);fx("slash",h.x,h.z,aim.ang,{school:"steel",len:3.2*k,arc:.55,y:1.1,dir:1})}
      else if(s===1){l=C.cone("hero",h.x,h.z,aim.ang,2.5,2.9*k);fx("slash",h.x,h.z,aim.ang,{school:"gale",len:2.9*k,arc:2.5,y:.9,dir:-1})}
      else{const L=3.4*k;l=[...new Set([...C.line("hero",h.x,h.z,aim.ang,L,1.9),...C.cone("hero",h.x,h.z,aim.ang,1.4,3*k)])];fx("slash",h.x,h.z,aim.ang,{school:"radiant",len:L,arc:1.1,y:1.3,dir:1,heavy:true});sfx("slam",{vol:.7,pitch:1.15});thump(h.x+aim.dx*2.7*k,h.z+aim.dz*2.7*k,"radiant",1.3,26);fx("ground",h.x+aim.dx*1.6,h.z+aim.dz*1.6,.8,{school:"steel",dur:2});
        for(const e of h.vars.clones)if(e.alive&&!e.gone){const t=C.nearest("hero",e.x,e.z,6);if(!t)continue;e.face=NB.ang(e,t);e.model.hit(.3);C.after(.12+NB.rand(.08),()=>{if(!t.alive||!e.alive)return;fx("slash",e.x,e.z,e.face,{school:"steel",len:Math.min(5,NB.dist(e,t)+.4),arc:.5,y:.8,dir:1});hit(h,[t],10,PUFF,{school:"steel",kind:"clone",stop:0,shake:.04,sfx:"staff"})})}}
      if(hit(h,l,last?37:22,ab,{knock:last?11:2.5,heavy:last,stop:last?.065:.02,shake:last?.3:.09,sfx:last?["staff","hitHeavy"]:"staff"}))C.gain(last?2:1)}}),
   {id:"mo_longer",name:"A Little Longer",icon:{glyph:"staff",school:"radiant"},school:"radiant",range:8,cd:3.2,cost:price(2),lock:.6,wind:.22,move:.15,interrupt:true,anim:ready("attack1","swingHeavy",{wind:.22}),
    desc:`Ask the staff for a little more length. It shoots 8 m ahead for ${num(48)} damage, interrupts and drives foes back. Costs 2 Mischief.`,
    use(h,aim,ab){ab.lit=isTrue(h,ab);ram(h,h,aim.ang,ab,1);const c={...ab,slot:ab.slot,school:ab.school,id:ab.id};repeat(h,(e,t,k)=>ram(h,e,e.face,c,k))}},
   {id:"mo_rope",name:"Borrowed Gold Rope",icon:{glyph:"rope",school:"radiant"},school:"radiant",range:8,cd:8,cost:price(3),lock:.46,wind:.18,move:.3,anim:ready("throw","rope",{wind:.18}),
    desc:`He took it from two demon kings and never found the time to give it back. Loop it up to 8 m: foes within 3 m are drawn together for ${num(42)} damage and tied for 5 s, and each suffers 35% of every blow the others take. A foe tied alone takes 25% more from you. Costs 3 Mischief.`,
    use(h,aim,ab){ab.lit=isTrue(h,ab);const p=aim.clamp(8*area(h)),c={...ab,slot:ab.slot,school:ab.school,id:ab.id};lasso(h,h,p,ab,1);repeat(h,(e,t,k)=>lasso(h,e,t?{x:t.x,z:t.z}:p,c,k))}},
   {id:"mo_furnace",name:"Kick Over the Furnace",icon:{glyph:"flame",school:"ember"},school:"ember",range:7,cd:6,cost:price(2),lock:.44,move:0,anim:ready("leap","somersault",{sec:.8}),
    desc:`Forty-nine days in an alchemist's furnace gave him sore eyes and strong opinions. Somersault up to 7 m and kick it over: ${num(50)} damage and a 0.6 s stun within 2.8 m, and coals that do ${num(4)} every 0.5 s for 3 s. Costs 2 Mischief.`,
    use(h,aim,ab){ab.lit=isTrue(h,ab);const p=spot(aim.clamp(7*area(h)).x,aim.clamp(7*area(h)).z,.45),a=aim.ang,f=solid("furnace",FURNACE),fx0=p.x+sin(a)*.5,fz0=p.z+cos(a)*.5,c={...ab,slot:ab.slot,school:ab.school,id:ab.id};
      prop({dur:1.25,drop(){give("furnace",f)},update(dt,o){const k=Math.min(1,o.t*6),q=NB.clamp((o.t-.36)/.2,0,1),out=Math.max(0,o.t-.95)/.3;f.position.set(fx0+sin(a)*q*.8,0,fz0+cos(a)*q*.8);f.rotation.set(q*q*1.5,a,0);f.scale.setScalar(Math.max(.01,1.15*k*(1-out)))}});
      travel(h,p.x,p.z,.36,{hop:2.4,done(){h.lock=Math.max(h.lock,.16);h.model.play("slam",{dur:.3});kick(h,h,h.x,h.z,ab,1)}});
      repeat(h,(e,t,k)=>{const x0=e.x,z0=e.z,x1=t?t.x:p.x,z1=t?t.z:p.z;e.flying=true;prop({dur:.32,drop(){e.y=0},update(dt,o){const j=Math.min(1,o.t/.3);e.x=lerp(x0,x1,j);e.z=lerp(z0,z1,j);e.y=6*j*(1-j)}});C.after(.3,()=>{if(e.alive)kick(h,e,e.x,e.z,c,k)})})}},
   {id:"mo_hairs",name:"A Handful of Hairs",icon:{glyph:"monkey",school:"radiant"},school:"radiant",range:7,cd:13,cost:price(3),lock:.46,wind:.22,move:.4,anim:ready("pluck","paper",{wind:.22}),
    desc:`Pluck, chew, spit, say the word. Three small monkeys leap at the nearest foes for ${num(32)} each and stay up to 9 s. The next skill you use, they all repeat at 45% strength from where they stand, then go up in smoke. They join your ultimate at 25%. Costs 3 Mischief.`,
    use(h,aim,ab){const v=h.vars,sure=isTrue(h,ab);for(const e of v.clones)if(e.alive&&!e.gone)C.kill(e,null);v.clones=[];sfx("clone");fx("burst",h.x,1.6,h.z,{school:"radiant",n:16,speed:5,size:.16,up:3});light(h.x,2,h.z,"radiant",36,.3,8);const near=C.foesOf("hero").filter(e=>NB.dist(e,h)<7*area(h)+e.r).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));
      for(let i=0;i<3;i++){const a=aim.ang+(i-1)*.9,t=near.length?near[i%near.length]:null,b=t?NB.ang(t,h)+(i-1)*.7:0,p=t?spot(t.x+sin(b)*(t.r+.7),t.z+cos(b)*(t.r+.7),.3):spot(h.x+sin(a)*2.2,h.z+cos(a)*2.2,.3),e=hairling(h,i,h.x,h.z),x0=h.x,z0=h.z;e.flying=true;v.clones.push(e);
        prop({dur:.3,drop(){e.y=0;e.flying=false},update(dt,o){const k=Math.min(1,o.t/.26);e.x=lerp(x0,p.x,k);e.z=lerp(z0,p.z,k);e.y=6.5*k*(1-k);if(t)e.face=Math.atan2(t.x-e.x,t.z-e.z)}});
        C.after(.2+i*.07,()=>{e.model.hit(.26);if(t&&t.alive)hit(h,[t],32*ab.pw,ab,{sure,heavy:true,stop:.03,shake:.16,sfx:["staff"],knock:2,from:e})})}}},
   {id:"mo_pillar",name:"The Pillar That Held the Sea",icon:{glyph:"mountain",school:"radiant"},school:"radiant",range:9,ult:true,cd:1,lock:.95,move:0,anim:"leap",
    desc:`The Dragon King only ever used it to measure the water. Throw the staff out of sight. After 0.9 s it lands at its proper size: ${num(330)} damage in 4.6 m with a 1.4 s stun, ${num(110)} to foes just outside. Fills your Mischief.`,
    use(h,aim,ab){const p=aim.clamp(9),v=h.vars;sfx("ult");grow(h,3,.3);h.inv=Math.max(h.inv,.8);away(h,true);prop({dur:2.1,drop(){away(h,false)},update(){}});ab.pw=ab.big=1;pillar(h,p.x,p.z,ab,1,1);h.res=h.resMax;
      repeat(h,(e,t,k)=>{const q=t?{x:t.x,z:t.z}:{x:p.x+NB.rand(-3,3),z:p.z+NB.rand(-3,3)};pillar(h,q.x,q.z,ab,.25,.45)})}}
  ]};
})();
