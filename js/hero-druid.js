/* The Eighty-First Trial: the Black Wind Bear, the Druid. He went into a burning temple to help, saw a beautiful robe, and helped himself.
   Guanyin made him keeper of her island garden. Told after the 16th century novel in our own shapes and words.
   Three bodies: the gardener on two legs, the bear on all fours, and the grey wolf, his friend from the old days on the grass.
   1 props and helpers, 2 a body on four legs, 3 bear and wolf, 4 shapes and bushes, 5 class, 6 forms, 7 the gardener, 8 portrait and glyphs, 9 blessings and story lines. */
"use strict";
(function(){
const T=THREE,C=NB.combat,ME="druid",{sin,cos,PI,hypot:hyp}=Math,TAU=PI*2,lerp=NB.lerp,clamp=NB.clamp,num=v=>NB.n(v);

/* ================= 1. props and helpers ================= */
const {prop,solid,ghost,take,give,geo,mat,hit,thump,spot,travel,land,moveOn,begin,fx,sfx,light,seg,sph,cyl,box,cone,tor,isTrue,join,holdCount,haul,keep}=NB.kit.close;
const area=h=>h.mods.area||1,one=k=>k<0?0:k>1?1:k,ease=k=>1-(1-k)*(1-k);
const v1=new T.Vector3(),vs=new T.Vector3(),q1=new T.Quaternion(),m4=new T.Matrix4(),eu=new T.Euler();
const FUR="#2d2933",FUR2="#121016",MOSS="#86ad4e",MOSS2="#4c7434",FERN="#5fae5a",STRAW="#e3c57e",STRAW2="#a37f41",ROBE="#dd7a52",ROBE2="#9c4038",GOLD="#e2b653",TEAL="#5a9c9a",PEARL="#f4f8ee",JADE="#c4efcf",SUN="#ffd45e",SEED="#f3a62c",GREY="#9298a6",GREY2="#4b4e5e",PALE="#e6e0d2",PETAL="#fbfff6",VINE="#4f8a45",VINE2="#2c5a33";
const inst=(k,g,parts,n)=>{const im=take(k,()=>{const o=new T.InstancedMesh(geo(g,parts),mat(),n);o.frustumCulled=false;o.castShadow=true;return o});im.count=n;return im};
const set=(im,i,x,y,z,rx,ry,rz,s,sy)=>{m4.compose(v1.set(x,y,z),q1.setFromEuler(eu.set(rx,ry,rz,"YXZ")),vs.set(s,sy===undefined?s:sy,s));im.setMatrixAt(i,m4)};
/* a prop of one blow: gone when the blow is broken off before it lands. update(t, seconds until contact, dt); tail: seconds it stays after contact */
const during=(h,tail,drop,update)=>{const id=(h.formId||0)+1,w=h.formHit;return prop({dur:w+tail,drop,update(dt,o){if(o.t<w-.02&&h.formId!==id)return false;return update(o.t,w,dt)}})};
/* where a blow goes that does not start at his paws: it stays with its foe until it lands */
const goal=(h,q,c,max)=>{const p=c.p||(c.p={x:0,z:0,on:false}),t=c.target;if(t&&t.alive){p.x=t.x;p.z=t.z}else if(!p.on){const g=q.clamp(max*area(h));p.x=g.x;p.z=g.z}p.on=true;return p};
const front=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));
const beat=(h,s)=>s/(h.mods.haste*C.mod(h,"haste"));
const later=(h,s,f)=>C.after(s,()=>{if(h.alive)f()});
const bush3=(r,c,x)=>[new T.IcosahedronGeometry(r,1),c,x];

/* things that grow, fall or come to help */
const SEEDP=()=>[[sph(.2,8,6),SEED,{s:[.72,.5,1.3],glow:1}],[sph(.13,7,5),"#fff3bd",{p:[0,.05,.06],s:[.6,.5,1.3],glow:2.2,grad:0}]];
/* the head of a sunflower, face down, radius about 1 */
const SUNHEAD=()=>[[cyl(.62,.7,.22,18),"#6b3f1e",{p:[0,0,0],grad:.2}],[cyl(.5,.5,.06,16),"#a8682c",{p:[0,-.13,0]}],[tor(.6,.07,5,20),"#3f240f",{p:[0,-.1,0],r:[PI/2,0,0]}],...Array.from({length:14},(_,i)=>{const q=i/14*TAU;return[sph(.3,7,5),i%2?SUN:"#ffb52e",{p:[sin(q)*.98,.05,cos(q)*.98],r:[0,q,0],s:[.62,.2,1.35],glow:.8,grad:.2}]}),...Array.from({length:14},(_,i)=>{const q=(i+.5)/14*TAU;return[sph(.24,6,5),"#ffe89a",{p:[sin(q)*.84,.12,cos(q)*.84],r:[0,q,0],s:[.6,.2,1.3],glow:.9,grad:.2}]}),[cone(.34,.3,9),VINE,{p:[0,.24,0]}],seg([0,.3,0],[.1,1.1,-.2],.12,.09,VINE)];
/* the moon, radius 1: painted once with ink and always turned to whoever is looking. Half transparent until it lands, with a shadow that grows under it */
let moonT=null,shadeT=null;
const cvs=(n,f)=>{const c=document.createElement("canvas");c.width=c.height=n;f(c.getContext("2d"));const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
const moonTex=()=>moonT||(moonT=cvs(512,g=>{const R=176,O=256,rg=(r0,r1,l,x=O,y=O)=>{const q=g.createRadialGradient(x,y,r0,O,O,r1);l.forEach(([k,c])=>q.addColorStop(k,c));return q},disc=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
  g.fillStyle=rg(R*.86,256,[[0,"rgba(214,234,255,.85)"],[.3,"rgba(178,214,255,.42)"],[1,"rgba(150,200,255,0)"]]);g.fillRect(0,0,512,512);
  g.save();disc(O,O,R);g.clip();g.fillStyle=rg(8,R,[[0,"#ffffff"],[.55,"#f6fbff"],[.8,"#d9eafd"],[.94,"#a3cbf6"],[1,"#79aef0"]],O-46,O-52);g.fillRect(0,0,512,512);
  /* the side that is turned away */
  g.globalAlpha=.2;g.fillStyle="#4a74b8";g.beginPath();g.arc(O,O,R+4,-.55,2.2);g.arc(O-38,O-46,R+6,1.95,-.3,true);g.fill();g.globalAlpha=1;
  /* craters: a wash, and one brush stroke that did not go all the way round */
  for(const[x,y,r,q]of[[-58,-46,40,.4],[52,-74,24,2.2],[34,18,50,1.1],[-84,46,23,3],[-20,92,30,.2],[104,-6,18,1.6],[96,76,24,2.7],[-14,-112,16,.8],[-118,-18,13,1.9]]){g.fillStyle="rgba(112,150,204,.6)";g.beginPath();g.ellipse(O+x,O+y,r,r*.86,q,0,TAU);g.fill();g.fillStyle="rgba(255,255,255,.5)";g.beginPath();g.ellipse(O+x+r*.16,O+y+r*.18,r*.74,r*.6,q,0,TAU);g.fill();
    g.strokeStyle="#33425f";g.lineCap="round";for(let k=0;k<9;k++){g.globalAlpha=.78;g.lineWidth=2+r*(.06+.26*Math.sin((k+1)/10*PI));g.beginPath();g.ellipse(O+x,O+y,r,r*.86,q,2.7+k*.3,2.7+k*.3+.36);g.stroke()}g.globalAlpha=1}
  g.restore();
  /* the outline, thick and thin */
  g.strokeStyle="#22304f";for(let k=0;k<60;k++){const w=4+8*Math.pow(Math.abs(Math.sin(k*.11+.4)),2);if(k>43&&k<48)continue;g.globalAlpha=.85;g.lineWidth=w;g.beginPath();g.arc(O,O,R+1,k/60*TAU,(k+1.15)/60*TAU);g.stroke()}g.globalAlpha=1}));
const shadeTex=()=>shadeT||(shadeT=cvs(128,g=>{const q=g.createRadialGradient(64,64,6,64,64,63);q.addColorStop(0,"rgba(10,16,44,.95)");q.addColorStop(.6,"rgba(12,20,54,.7)");q.addColorStop(1,"rgba(16,28,70,0)");g.fillStyle=q;g.fillRect(0,0,128,128)}));
const flat=(key,size,tex,order)=>take(key,()=>{const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tex(),transparent:true,depthWrite:false}));m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=order;m.userData.noInk=true;return m});
const newMoon=()=>{const m=flat("drmoon",512/176,moonTex,7),s=flat("drshade",2,shadeTex,1);/* white above the paper value turns into ink in the last pass, so this moon stays just under it */m.material.color.setRGB(.35,.39,.43);m.visible=s.visible=false;return{set(x,y,z,r,see,roll,shade){m.visible=r>.02;m.position.set(x,y,z);m.quaternion.copy(NB.camera.quaternion);m.rotateZ(roll);m.scale.setScalar(Math.max(.001,r));m.material.opacity=one(see);s.visible=shade>.01;s.position.set(x,.07,z);s.rotation.set(-PI/2,0,0);s.scale.setScalar(Math.max(.01,r*(.55+.75*shade)));s.material.opacity=one(shade)*.62},drop(){give("drmoon",m);give("drshade",s)}}};
/* the moon falls on a goal, like everything else here, only more so */
function moonfall(h,q,c,o){const M=newMoon();fx("ring",goal(h,q,c,o.max).x,c.p.z,o.r,{school:"glass",dur:Math.max(.5,h.formHit)});during(h,o.tail,()=>M.drop(),(t,w)=>{const p=goal(h,q,c,o.max),g=ease(one(t/(w*.45))),f=one((t-w*.5)/(w*.5)),e=one((t-w-o.tail*.35)/(o.tail*.65)),b=t>w?.25*Math.abs(sin((t-w)*16))*Math.exp(-(t-w)*9):0;M.set(p.x+(o.dx||0)*(1-f),o.s*.98+o.y*(1-f*f)+b,p.z+(o.dz||0)*(1-f),o.s*Math.max(.02,g)*(1+.25*e),(t<w?.76-.12*o.s+.1*f:1)*(1-e),(1-f)*1.6,t<w?.25+.75*f*f:1-e)})}
/* half a moon that flies flat */
const SICKLE=()=>{const s=new T.Shape();s.absarc(0,0,1,-.25,PI+.25,false);s.absarc(0,-.52,1.03,PI-.12,.12,true);const g=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1,curveSegments:20});return[[g,"#f1fff2",{r:[PI/2,0,0],p:[0,.05,-.2],glow:1.5,grad:0}]]};
/* a paw as large as a cart: he keeps the original at home */
const PAWP=()=>[[sph(.98,16,11),"#3a3541",{s:[1.05,.46,.9],p:[0,.2,-.1],grad:.3}],[sph(.62,12,8),"#8a6a74",{p:[0,-.12,-.18],s:[1,.36,.8],grad:0}],...[-.8,-.28,.28,.8].flatMap((x,i)=>{const z=.78-Math.abs(x)*.36;return[[sph(.36,10,8),i%3?"#3f3a47":"#37323e",{p:[x,.2,z],s:[.95,.8,1.2],grad:.25}],[cone(.13,.72,7),"#f6edd4",{p:[x*1.08,.12,z+.66],r:[PI/2+.3,0,0],glow:.45}]]}),
  /* a short round wrist in the robe's cuff: a whole arm would lie over him and over the foes */
  [sph(.64,16,11),"#3a3541",{p:[0,.36,-.78],s:[1,.86,1.05],grad:.3}],[tor(.63,.13,8,24),ROBE,{p:[0,.34,-.8],r:[.12,0,0],glow:.25}],[tor(.65,.05,6,24),GOLD,{p:[0,.34,-.68],r:[.12,0,0],glow:.6}],...[[-.3,.68,.12],[.34,.66,-.1],[.02,.92,-.86]].map(([x,y,z],i)=>bush3(.17,i%2?MOSS:"#9cc25e",{p:[x,y,z],s:[1,.55,.9]}))];
/* a wolf in the middle of a jump, seen as a memory */
const WOLFP=()=>[[sph(.34,10,8),"#cfd6e4",{p:[0,.1,.3],s:[.82,.95,1.35],glow:.4}],[sph(.25,9,7),"#b4bccd",{p:[0,.06,-.38],s:[.8,.9,1.5],glow:.35}],[cone(.34,.7,8),"#e9eef8",{p:[0,.3,.62],r:[1.15,0,0],glow:.45}],[sph(.2,9,7),"#dfe5f0",{p:[0,.44,.95],s:[.95,.9,1.1],glow:.45}],[cone(.12,.46,7),"#f2f5fb",{p:[0,.38,1.24],r:[PI/2,0,0],glow:.45}],...[-1,1].flatMap(s=>[[cone(.075,.26,5),"#aab3c6",{p:[s*.12,.68,.86],r:[-.35,0,-s*.15],glow:.35}],[sph(.035,6,5),"#fff3a0",{p:[s*.1,.5,1.08],glow:2.6}],seg([s*.16,.02,.5],[s*.2,-.1,1.05],.1,.06,"#c4ccdc",{glow:.35}),seg([s*.2,-.1,1.05],[s*.2,.02,1.42],.06,.06,"#dfe5f0",{glow:.4}),seg([s*.15,.02,-.6],[s*.18,-.2,-1.0],.12,.07,"#b4bccd",{glow:.35}),seg([s*.18,-.2,-1.0],[s*.18,-.02,-1.45],.06,.05,"#c4ccdc",{glow:.35})]),[cone(.17,.95,7),"#9aa3b8",{p:[0,.24,-1.2],r:[-1.75,0,0],glow:.35}]];
/* the scholar in white, drawn up as high as a gate. y 0 is the ground */
const SNAKEP=()=>{const P=new T.CatmullRomCurve3([[.5,-.6,-.9],[.75,.25,-.5],[.35,.95,.1],[-.35,1.6,-.15],[-.3,2.35,-.5],[.05,2.95,-.25],[.1,3.15,.35]].map(p=>new T.Vector3(...p))).getPoints(17).map(p=>[p.x,p.y,p.z]),R=i=>.34-.09*Math.pow(i/17,2)-(i>14?.04:0),l=[];
  for(let i=0;i<17;i++)l.push(seg(P[i],P[i+1],R(i),R(i+1),i%2?"#f7fbf4":"#e3eee4",{glow:.4,grad:.2}));for(let i=1;i<17;i++)l.push([sph(R(i),9,7),"#f2f8f0",{p:P[i],glow:.4}]);for(let i=3;i<17;i+=2)l.push([sph(.12,6,5),JADE,{p:[P[i][0],P[i][1]+.04,P[i][2]+R(i)*.86],s:[1.3,.7,.5],glow:1}]);
  l.push([sph(.4,12,9),"#ffffff",{p:[.1,3.2,.6],s:[.9,.62,1.35],glow:.5}],[box(.5,.05,.7),"#c96a6a",{p:[.1,3.02,.72],r:[.12,0,0]}],[sph(.3,14,9),"#4f7d86",{p:[.1,3.42,.42],s:[1,.78,1],grad:.25}],[tor(.3,.055,6,20),"#e8f3ec",{p:[.1,3.4,.42],r:[PI/2,0,0]}],[sph(.07,8,6),"#f3c95a",{p:[.1,3.68,.42],glow:.5}],...[-1,1].flatMap(s=>[[sph(.06,7,6),"#ffdf7a",{p:[.1+s*.24,3.27,.86],glow:2.6}],[cone(.035,.24,5),"#ffffff",{p:[.1+s*.13,2.93,1.0],r:[PI,0,0],glow:.8}],seg([.1+s*.3,3.45,.3],[.1+s*.42,3.05,.34],.02,.02,ROBE2)]));return l};
/* one thorned runner of a root, bent over like a finger */
const VINEP=()=>{const P=[[0,-.5,0],[.05,.35,-.15],[0,1.0,-.1],[.02,1.5,.25],[0,1.72,.75],[0,1.6,1.1]],W=[.17,.15,.125,.1,.065,.012],l=[];for(let i=0;i<5;i++)l.push(seg(P[i],P[i+1],W[i],W[i+1],i%2?VINE:"#5d9a4c",{grad:.2}));for(let i=1;i<5;i++)l.push([sph(W[i],7,6),VINE,{p:P[i]}]);
  for(const[x,y,z,r,a]of[[.16,.5,-.12,.2,.8],[-.16,.86,-.06,.2,-.9],[.13,1.3,.14,.18,.7],[-.1,1.64,.5,.16,-.7]])l.push([sph(r,7,5),i2(y)?FERN:"#8ccf6a",{p:[x,y,z],r:[.3,0,a],s:[1.25,.2,.62]}]);for(const[x,y,z,a]of[[-.13,.35,-.16,1.5],[.12,.95,-.04,-1.5],[-.09,1.36,.16,1.5]])l.push([cone(.045,.2,5),PALE,{p:[x,y,z],r:[0,0,a]}]);l.push([sph(.1,7,5),"#ffe2ea",{p:[.03,1.76,.62],glow:.5}],[sph(.05,6,5),SUN,{p:[.03,1.84,.64],glow:1}]);return l};
const i2=y=>((y*10|0)%2)===1;
/* one petal of the moonflower, hinge at 0, points along +z */
const LEAFP=()=>{const S=new T.Shape();S.moveTo(-.1,0);S.bezierCurveTo(-.62,.55,-.6,1.35,0,2.05);S.bezierCurveTo(.6,1.35,.62,.55,.1,0);const g=new T.ExtrudeGeometry(S,{depth:.05,bevelEnabled:false,curveSegments:9});g.rotateX(PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,P.getY(i)+.1+.55*x*x+.1*z*z)}g.computeVertexNormals();return[[g,PETAL,{glow:1.0,grad:.1}],seg([0,.12,.1],[0,.36,1.7],.05,.015,"#a8e6bd",{glow:.9})]};
/* wind that has been painted: a curl and its tail */
const PUFF=()=>[[tor(.62,.24,7,18,4.6),"#2b2735",{r:[PI/2,0,0],p:[0,.1,0]}],[tor(.28,.16,6,14,4.4),"#4a4260",{r:[PI/2,0,2],p:[.05,.2,.05]}],[tor(1.0,.13,6,18,3.0),"#3b354a",{r:[PI/2,0,-.6],p:[0,-.05,0]}]];
const HEART=()=>[[sph(.36,12,9),"#fff6c8",{s:[1,.7,1],glow:1.6}],...Array.from({length:8},(_,i)=>[sph(.07,6,5),SUN,{p:[sin(i*PI/4)*.36,.3,cos(i*PI/4)*.36],glow:2}])];
/* a fern bush with a few white flowers: health in it */
const BUSHP=()=>[bush3(.2,VINE2,{p:[0,.16,0],s:[1.2,.8,1.2]}),...Array.from({length:16},(_,i)=>{const r=i%2,q=i*.785/2*2+(i>7?.39:0),u=i>7,L=u?.34:.46;return[sph(L,7,5),["#8ed46a","#5fae5a","#b6e07a","#3f8a4a"][i%4],{p:[sin(q)*(u?.16:.34),u?.42:.2,cos(q)*(u?.16:.34)],r:[u?-.95:-.42,q,0],s:[.34,.12,1],grad:.25,glow:.12}]}),...[[.3,.4,.16],[-.3,.42,.12],[.04,.72,.05],[-.08,.38,.36],[.16,.5,-.28]].flatMap(([x,y,z],k)=>[...[0,1,2,3].map(i=>[sph(.075,6,4),k%2?"#ffd0dc":"#fffdf0",{p:[x+cos(i*1.571+k)*.07,y,z+sin(i*1.571+k)*.07],s:[1,.55,1],glow:.7,grad:0}]),[sph(.045,6,4),SUN,{p:[x,y+.03,z],glow:1.3,grad:0}]])];
const RINGP=()=>[[tor(.6,.016,4,30),"#f2ffd8",{r:[PI/2,0,0],glow:1.2,grad:0}],...[0,1,2,3].map(i=>[sph(.045,6,4),"#ffffff",{p:[sin(i*PI/2)*.6,0,cos(i*PI/2)*.6],glow:1.6,grad:0}])];
const BLADE=()=>[[cone(.05,.62,4),MOSS,{p:[0,.3,0],r:[.12,0,0]}],[cone(.045,.46,4),FERN,{p:[.1,.22,.05],r:[.2,0,-.3]}],[cone(.045,.5,4),"#a9d272",{p:[-.09,.24,.02],r:[-.1,0,.28]}]];
const STEMF=()=>[seg([0,-.3,0],[.03,.62,0],.035,.03,VINE),...[0,1,2,3,4,5].map(i=>[sph(.17,7,5),PETAL,{p:[sin(i*1.047)*.18+.03,.72,cos(i*1.047)*.18],r:[-.5,i*1.047,0],s:[.6,.22,1.2],glow:.85}]),[sph(.09,7,6),SUN,{p:[.03,.74,0],glow:1.6}],[sph(.16,6,4),FERN,{p:[.14,.2,0],r:[0,0,.5],s:[1.2,.2,.5]}]];
/* the robe out of the burning temple, spread out like a tent, 2 by 2 */
const ROBEP=()=>{const g=new T.PlaneGeometry(2,2,12,12),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),r=hyp(x,y);P.setZ(i,.42*Math.exp(-r*r*1.4)-.09*r+.06*sin(x*7+y*3)*r)}g.rotateX(-PI/2);g.computeVertexNormals();const strip=(w,d,x,z,c,gl)=>[box(w,.05,d),c,{p:[x,-.06,z],glow:gl||.25,grad:0}];return[[g,ROBE,{glow:.25,grad:.2}],strip(2.04,.16,0,.95,GOLD,.5),strip(2.04,.16,0,-.95,GOLD,.5),strip(.16,2.04,.95,0,GOLD,.5),strip(.16,2.04,-.95,0,GOLD,.5),...[[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5],[0,0]].map(([x,z],i)=>[tor(i===4?.26:.17,.045,5,16),i===4?GOLD:TEAL,{p:[x,i===4?.47:.2,z],r:[PI/2,0,0],glow:.6}])]};
/* something rises out of the ground for a moment: n copies on a ring, bent inwards when `inn` */
function risen(key,parts,n,x,z,r,s,sec,o={}){const im=inst("dr"+key,"dr"+key,parts,n),a0=o.a0||0;prop({dur:sec,drop(){give("dr"+key,im)},update(dt,p){for(let i=0;i<n;i++){const a=a0+i/n*TAU+(o.mix?((i*7)%5)*.13:0),t=p.t-(i%4)*.022,u=ease(one(t/.12)),e=one((p.t-sec+.24)/.24),k=.8+((i*7)%5)*.1,q=o.mix?r*(.35+.65*(((i*5)%7)/6)):r;set(im,i,x+sin(a)*q,-1.4*s*k*(1-u)-1.5*s*e*e,z+cos(a)*q,.12*sin(p.t*14+i)*(1-e)*.4,a+(o.inn?PI:0),0,s*k*(.25+.75*u))}im.instanceMatrix.needsUpdate=true}})}
/* a thing that falls on a spot and bounces */
function drop(h,key,parts,q,c,o){const m=solid("dr"+key,parts);fx("ring",goal(h,q,c,o.max).x,c.p.z,o.r,{school:o.school,dur:Math.max(.62,h.formHit)});during(h,o.tail||.4,()=>give("dr"+key,m),(t,w)=>{const p=goal(h,q,c,o.max),g=ease(one(t/(w*.5))),f=one((t-w*.55)/(w*.45)),e=one((t-w-(o.tail||.4)+.2)/.2),b=t>w?.3*Math.abs(sin((t-w)*16))*Math.exp(-(t-w)*9):0;m.position.set(p.x+(o.dx||0)*(1-f),(o.y0||.2)+(o.y||5)*(1-f*f*f)+b-(o.sink||1.4)*e*e,p.z+(o.dz||0)*(1-f));m.rotation.set((o.rx||0)*(1-f),h.face+(o.spin||0)*(1-f),(o.rz||0)*(1-f));m.scale.setScalar(o.s*Math.max(.02,g)*(1-e*.5))});return m}
/* the grey friend jumps through: from one side of the spot to the other */
function wolfPass(x,z,a,sec=.34,len=5,s=1.25,hop=1.1,delay=0){const m=ghost("drwolf",WOLFP,{opacity:.92,rim:1.3});m.visible=false;prop({dur:sec+delay,drop(){give("drwolf",m)},update(dt,o){const t=o.t-delay;if(t<0)return;m.visible=true;const k=t/sec,d=(k-.5)*len,y=.35+4*hop*k*(1-k);m.position.set(x+sin(a)*d,y,z+cos(a)*d);m.rotation.set(-1.0*(1-2*k),a,0);m.scale.setScalar(s*Math.min(1,k*6,(1-k)*7+.15))}})}
/* the scholar in white stands up out of the grass, looks, and bows */
function snakeUp(x,z,a,s=1,sec=.8){const m=solid("drsnake",SNAKEP);prop({dur:sec,drop(){give("drsnake",m)},update(dt,o){const u=ease(one(o.t/.14)),b=one((o.t-.16)/.12),e=one((o.t-sec+.24)/.24);m.position.set(x-sin(a)*1.0,-3.4*s*(1-u)-3.6*s*e*e,z-cos(a)*1.0);m.rotation.set(-.25*(1-b)*u+.5*b*(1-e),a+(1-u)*2.4,.06*sin(o.t*17));m.scale.setScalar(s)}});fx("ground",x,z,1.6,{school:"steel",dur:3})}
/* the moonflower: six petals that open */
function flower(x,z,s,sec){const n=13,im=inst("drpetal","drpetal",LEAFP,n),m=solid("drheart",HEART);prop({dur:sec,drop(){give("drpetal",im);give("drheart",m)},update(dt,o){const e=one((o.t-sec+.3)/.3);for(let i=0;i<n;i++){const inn=i>7,a=inn?(i-8)/5*TAU+.2:i/8*TAU,u=ease(one((o.t-(inn?.05:0))/.2));set(im,i,x+sin(a)*.1*s,(inn?.24:.08)+.03*(i%2)-1.3*e*e,z+cos(a)*.1*s,-1.4*(1-u)-(inn?.62:.12),a+o.t*.3,0,s*(inn?.62:.98)*(.25+.75*u)*(1-e*.5))}im.instanceMatrix.needsUpdate=true;const u=ease(one(o.t/.2));m.position.set(x,.35*s*u-1.5*e*e,z);m.rotation.set(0,o.t,0);m.scale.setScalar(s*.8*u*(1-e*.6)+.01)}})}

/* ================= 2. a body on four legs =================
   One pose is a flat list, the hero engine blends it: lift, turn (whole body), sq, b body offset, r body turn, rear (up on the hind legs), f and u front and rump bend,
   n neck, h head, j jaw, four paws as offsets from their place, t tail, flip somersault, e ears back, st stretch of the claws */
const KH=NB.kit.heroes,{DEF,a,loft,tube,ring,rod,slab,ball,dot,nut,sheet,both,flip,xf,around,reach,spring,petShell,EASE,evalKeys,contact,warpT,NC,smooth,damp,wrap,V3}=KH;
const QC={lift:[0,1],turn:[1,1],sq:[2,1],b:[3,3],r:[6,3],rear:[9,1],f:[10,2],u:[12,2],n:[14,3],h:[17,3],j:[20,1],FL:[21,3],FR:[24,3],BL:[27,3],BR:[30,3],t:[33,2],flip:[35,1],e:[36,1],st:[37,1]};
const qput=(A,o)=>{for(const n in o){const c=QC[n];if(!c)continue;const v=o[n];for(let i=0;i<c[1];i++){const q=typeof v==="number"?v:v[i];if(q!==undefined&&q!==null)A[c[0]+i]=q}}return A};
const qmake=(base,def)=>{let cur=base;return Object.assign({},def,{keys:(def.k||[[0,"s",{}]]).map(([t,e,o])=>{cur=qput(Float32Array.from(o.$base?base:cur),o);return{t,e:EASE[e]||smooth,v:cur}})})};
const BACK=[1,"s",{$base:1}];
/* D:{color,rim,ink,H,hz,build(S)->{mid,front,rump,neck,head,jaw,ears,legs},gait,base,moves,names,sockets,scale} */
function beast(D){
  const S=petShell(D.color,D.rim,D.ink),{rig,root,pivot,mat,u}=S;root.name="hero-"+D.id;u.rimCol&&u.rimCol.value.set(D.rimCol);u.flashCol.value.set("#ffffff");
  const B=D.build(S),{mid,front,rump,neck,head,jaw}=B,G=D.gait,base=qput(new Float32Array(NC),D.base||{}),A={},now=Float32Array.from(base),from=Float32Array.from(base),act=new Float32Array(NC);
  let cur=null,ct=0,cd=1,hitAt=0,loop=false,bt=1,bd=.1,ph=0,mv=0,hurt=0,hurtV=0,vis=null,look=0,bank=0,lastF=0,glow=0,veiled=0,still=0;
  const st=new V3(),go=new V3(),po=new V3(),en=new V3(),M4=new T.Matrix4(),names=n=>D.moves[n]?n:D.names&&D.names[n]||"swipe",get=n=>{n=names(n);return A[n]||(A[n]=qmake(base,D.moves[n]))};
  const snap=d=>{from.set(now);from[1]=wrap(from[1]);from[35]-=Math.round(from[35]);bt=0;bd=Math.max(d,Math.min(.2,.05+Math.abs(from[0])*.12+Math.abs(from[1])*.04+from[9]*.05))},stop=(d=.2)=>{if(cur){cur=null;snap(d)}};
  function apply(dt,ent){
    const P=now,t=rig.t,air=ent&&ent.y>0?ent.y:0,s=P[2];pivot.position.set(0,air?Math.max(0,P[0]-air):P[0],0);const k=D.scale||1,w=k/Math.sqrt(1+s);pivot.scale.set(w,k*(1+s),w);
    const q=P[35]*TAU;pivot.rotation.x=q;if(Math.abs(q)>1e-4){const c=D.H*.8*k,z=-c*sin(q),y=pivot.rotation.y;pivot.position.x=sin(y)*z;pivot.position.z=cos(y)*z;pivot.position.y+=c*(1-cos(q))}
    const R=P[9],hz=D.hz;mid.position.set(P[3],D.H+P[4]+hz*sin(R),P[5]-hz+hz*cos(R));mid.rotation.set(P[6]-R,P[7],P[8]);front.rotation.set(P[10],P[11],0);rump.rotation.set(P[12],P[13],0);
    neck.rotation.set(P[14],P[15],P[16]);head.rotation.set(P[17],P[18],P[19]);jaw.rotation.x=Math.max(0,P[20]);for(const e of B.ears)e.g.rotation.set(-P[36]*.9,0,e.s*(.05+P[36]*.3));
    mid.updateMatrix();front.updateMatrix();rump.updateMatrix();
    for(let i=0;i<4;i++){const l=B.legs[i],o=21+i*3;M4.multiplyMatrices(mid.matrix,(l.f?front:rump).matrix);st.copy(l.o).applyMatrix4(M4);const y=Math.max(0,P[o+1]);go.set(l.x+P[o],l.ank+y,l.z+P[o+2]);po.set(l.f?(l.x>0?.25:-.25):(l.x>0?.3:-.3),0,l.f?-1:1);
      reach(st,go,l.a,l.b,po,l.f?1:-1,l.u,l.l,en);l.p.position.copy(en);const up=Math.min(1,y*4);l.p.rotation.set(l.f&&y>.3?lerp(.8,-.55,one((y-.3)*1.6)):.85*up,l.f?P[o]*-.4:0,0)}
    if(D.after)D.after(B,P,t,dt,ent,S);S.end(dt);
  }
  function pose(dt,ent){
    const t=rig.t,sp=ent.alive!==false?ent.moving||0:0,P=now;mv=damp(mv,sp>.3?1:0,sp>.3?16:11,dt);still=sp>.3||cur?0:still+dt;let own=0,on=0;
    if(cur){ct+=dt;const k=hitAt&&ct<cd?warpT(cur,ct,hitAt,cd):ct/cd;if(!loop&&k>=1){if(cur.hold)evalKeys(cur,1,act);else stop(cur.out||.18)}else{evalKeys(cur,loop?k%1:k,act);if(cur.fn)cur.fn(act,loop?k%1:k,t)}if(cur){on=1;own=cur.legs??.55}}
    P.set(base);const br=sin(t*G.breath);P[4]+=br*.012;P[2]+=br*.01;P[14]+=sin(t*G.breath-.6)*.03;
    if(!on){const l=(1-mv);P[15]+=(look*.75+sin(t*.6)*.16)*l;P[18]+=look*.25*l;P[17]+=sin(t*.9)*.05*l;P[34]+=sin(t*G.wag)*G.wagA;if(D.idle)D.idle(P,t,still,l)}
    if(on)for(let i=0;i<NC;i++)P[i]=lerp(P[i],act[i],1);
    if(mv>.01){const run=clamp(sp/6.5,0,1.3);ph=(ph+dt*lerp(G.f0,G.f1,Math.min(1,run)))%1;const g=ph*TAU,flex=cos(g),gal=mv*clamp(run*1.2,.35,1.1),W=mv*(1-own*on),ai=Math.pow(Math.abs(sin(g+.35)),1.5)*G.air*gal;
      P[4]+=(ai-G.low*gal)*(on?.4:1);P[6]+=sin(g+.5)*G.rock*gal*(on?.4:1);if(!on){P[10]+=flex*G.flex*gal;P[12]-=flex*G.flex*1.4*gal;P[14]+=(G.neck-flex*.18)*gal;P[17]+=(-G.neck*.85+flex*.12)*gal;P[20]+=.12*gal*(.6+.4*sin(g));P[33]+=.35*gal;P[36]+=.5*gal;P[8]+=sin(g)*G.roll*gal}
      const f=vis||0,wx=ent.vx||0,wz=ent.vz||0,l=hyp(wx,wz)||1,lx=(wx*cos(f)-wz*sin(f))/l,lz=(wx*sin(f)+wz*cos(f))/l;
      for(let i=0;i<4;i++){const F=i<2,o=21+i*3,q=g+(F?PI:0)+(i%2?G.lag:0),Z=cos(q)*G.stride*Math.min(1,run)*mv,y=Math.max(0,sin(q))*G.lift*gal+Math.max(0,ai-.02)*.6;P[o]=lerp(P[o],P[o]+lx*Z*.8,W);P[o+1]=Math.max(P[o+1],y*W);P[o+2]=lerp(P[o+2],Z*lz+(F?.05:.02)*gal,W)}}
    if(bt<1){bt=Math.min(1,bt+dt/bd);const k=1-Math.pow(1-bt,1.8);for(let i=0;i<NC;i++)P[i]=from[i]+(P[i]-from[i])*k}
    hurtV+=(-hurt*240-hurtV*16)*dt;hurt+=hurtV*dt;P[4]-=Math.abs(hurt)*.06;P[5]-=hurt*.12;P[14]-=hurt*.4;P[8]+=hurt*.08+bank;
  }
  const M={root,rig,shape:D.id,
    play(n,o={}){if(n==="idle"){stop(.2);return}if(n==="run")return;if(n==="hit"){hurt=0;hurtV=9;return}const d=get(n);if(cur===d&&loop)return;loop=o.loop??!!d.loop;cd=Math.max(.05,loop?d.d||1:o.dur||.4);hitAt=0;let t0=.08;if(o.hit>0&&!loop&&contact(d)>0){hitAt=Math.max(.04,o.hit);cd=Math.max(cd,hitAt+.08);t0=.05}snap(loop?.14:t0);if(hitAt)bd=Math.min(bd,Math.max(.04,hitAt*.5));cur=d;ct=0;still=0},
    update(dt,ent){ent=ent||{alive:true};dt=clamp(dt||0,0,.05);rig.t+=dt;rig.ent=ent;const f=root.rotation.y;if(vis===null)vis=lastF=f;vis+=wrap(f-vis)*(1-Math.exp(-(cur?34:20)*dt));if(dt>0)bank=damp(bank,clamp(-wrap(vis-lastF)/dt*.018,-.22,.22)*mv,9,dt);lastF=vis;
      let g=0;if(ent===NB.hero&&NB.input&&NB.input.aim&&!NB.noControl){const q=wrap(Math.atan2(NB.input.aim.x-ent.x,NB.input.aim.z-ent.z)-vis);g=Math.abs(q)<2.2?clamp(q,-.9,.9):0}look=damp(look,g,8,dt);
      pose(dt,ent);pivot.rotation.y=wrap(vis-f)+now[1];apply(dt,ent);
      const dead=ent.alive===false?ent.deadT||0:0;if(dead>0){u.flashCol.value.set(D.color);u.dissolve.value=clamp((dead-.75)/1.25,0,1);u.flash.value=clamp(.5-dead*2,0,.5);root.visible=u.dissolve.value<1}else{u.flash.value=ent.hitT>0?.6*Math.min(1,ent.hitT/.1):0;if(u.dissolve.value){u.dissolve.value=0;u.flashCol.value.set("#ffffff");root.visible=true}}
      glow=damp(glow,cur&&cur.glow||0,10,dt);u.rim.value=D.rim+glow*1.1;const vl=!!(ent.statuses&&ent.statuses.some(s=>s.def&&s.def.veil));veiled=damp(veiled,vl?1:0,9,dt);if(veiled>.02)u.rim.value+=veiled*1.2},
    socket(n,v){if(n==="ground")return v.setFromMatrixPosition(root.matrixWorld);const s=B.sockets[n]||B.sockets.chest;s[0].updateWorldMatrix(true,false);return v.set(...s[1]).applyMatrix4(s[0].matrixWorld)},
    dispose(){NB.disposeTree(root);mat.dispose()}};
  apply(0,{alive:true});return M;
}
const legSet=(S,list)=>list.map(([x,y,z,f,la,lb,ank,ku,kl,kp,fu,fl,fp,fz=0])=>{const{bone,add}=S,u=bone(S.pivot),l=bone(S.pivot),p=bone(S.pivot);add(u,ku,fu);add(l,kl,fl);add(p,kp,fp);return{u,l,p,f,o:new V3(x,y,z),x:x*1.02,z:z+fz,a:la,b:lb,ank}});
/* moss that has settled in: flat cushions, and fronds of fern that stand up */
const cushion=(x,y,z,r,c=MOSS,o={})=>a(nut,c,[x,y,z],[r,r*(o.h||.42),r*(o.d||1)],[o.rx||0,x*7+z*5,o.rz||0],{c2:MOSS2,grad:.2,fill:1.3});
const frond=(x,y,z,L,q,lean,c=FERN)=>a(sheet("drfr"+[L,(q*50)|0,(lean*50)|0],(u,v)=>{const w=.075*L/.3*sin(Math.min(1,v*1.02+.06)*PI)*(1+.35*Math.abs(((v*7)%1)-.5)),d=v*L;return[(u-.5)*2*w,d*(1-.42*v*v),d*lean*(.4+.9*v)]},2,8,.014),c,[x,y,z],1,[0,q,0],{c2:VINE2,grad:.1,fill:1.3});
const shroom=(x,y,z,s=1)=>[a(rod(.012*s,.017*s,.09*s,6),"#fff4dc",[x,y+.035*s,z]),a(loft([[0,.055*s],[.022*s,.05*s],[.045*s,.022*s],[.05*s,.004]],9),"#d9604a",[x,y+.07*s,z],1,0,{c2:"#ffd9c0",grad:0})];
/* the robe, faded, far too beautiful: a band of it with a gold hem and small teal rounds */
const silk=(key,f,nu,nv,dots=[])=>[a(sheet("drs"+key,f,nu,nv,.024),ROBE,0,1,0,{c2:ROBE2,grad:.05,fill:1.25}),a(sheet("drg"+key,(u,v)=>f(u,lerp(.84,.965,v)),nu,1,.034),GOLD,0,1,0,{grad:.05,glow:.1}),a(sheet("drt"+key,(u,v)=>f(u,lerp(.74,.79,v)),nu,1,.032),TEAL,0,1,0,{grad:.05}),...dots.map(([u,v],i)=>a(sheet("drd"+key+i,(p,q)=>{const w=TAU*p,r=.055*q;return f(clamp(u+sin(w)*r*1.4,0,1),clamp(v+cos(w)*r,0,1))},9,1,.036),i%2?GOLD:TEAL,0,1,0,{grad:0,glow:.15}))];

/* ================= 3. the bear and the wolf ================= */
const BEAR={id:"bear",color:"#a9dc8a",rim:.5,rimCol:"#cfe2ff",ink:"#07060a",H:.8,hz:.5,scale:1.12,
 gait:{f0:1.35,f1:2.05,breath:1.7,wag:2,wagA:.1,air:.07,low:.03,rock:.07,flex:.14,neck:.18,roll:.07,stride:.36,lift:.26,lag:.7},
 build(S){const{bone,add,rig}=S,mid=bone(S.pivot,[0,.8,0]),front=bone(mid,[0,0,.05]),rump=bone(mid,[0,0,-.05]),neck=bone(front,[0,.12,.5]),head=bone(neck,[0,.05,.24]),jaw=bone(head,[0,-.075,.1]);
  add(front,"drbF",()=>[a(loft([[-.22,.36,.36,0,0],[0,.44,.43,0,-.03],[.2,.46,.47,0,-.06],[.4,.4,.42,0,-.05],[.54,.28,.31,0,-.06],[.62,.12,.16,0,-.08]],16,2.15),FUR,0,1,[PI/2,0,0],{c2:FUR2,grad:.1}),
    /* the hump of a digger */
    a(ball,FUR,[0,.34,.14],[.3,.24,.34],0,{c2:FUR2}),...both([a(ball,FUR,[.31,.02,.2],[.17,.34,.27],[0,0,.12],{c2:FUR2})]),
    /* white crescent on the chest, large enough to steer by */
    a(tube([[-.25,.2,.55],[-.2,-.04,.6],[0,-.17,.62],[.2,-.04,.6],[.25,.2,.55]],[[.012,.02],[.05,.045],[.066,.05],[.05,.045],[.012,.02]],8,18),"#fffbee",0,1,0,{glow:.45,grad:0}),
    ...[[-.2,.52,.12,.2],[.04,.6,.2,.19],[.22,.53,.05,.2],[-.02,.58,-.06,.2],[.3,.42,.24,.14],[-.31,.42,.2,.15]].map(([x,y,z,r],i)=>cushion(x,y,z,r,i%2?MOSS:"#9cc25e",{rz:-x*1.2})),
    ...[[-.22,.55,.12,.34,-.8,.5],[-.12,.6,.02,.3,-2.3,.45],[.2,.57,.1,.36,.9,.5],[.26,.5,-.06,.3,2.1,.6],[.02,.62,.24,.26,.1,.5]].map(l=>frond(...l)),...shroom(.12,.6,-.06,1.2),...shroom(.18,.58,-.0,.85)]);
  add(rump,"drbR",()=>[a(loft([[-.62,.1,.12,0,.02],[-.54,.27,.28,0,-.01],[-.36,.4,.4,0,-.03],[-.12,.43,.42,0,-.03],[.12,.42,.42,0,-.02]],16,2.15),FUR,0,1,[PI/2,0,0],{c2:FUR2,grad:.1}),...both([a(ball,FUR,[.27,-.08,-.3],[.2,.33,.29],[0,0,.08],{c2:FUR2})]),a(ball,FUR,[0,.1,-.63],[.09,.08,.08],0,{c2:FUR2}),
    ...[[-.12,.45,-.1,.19],[.14,.44,-.2,.18],[-.04,.42,-.34,.16],[.26,.36,-.08,.14]].map(([x,y,z,r],i)=>cushion(x,y,z,r,i%2?"#9cc25e":MOSS,{rz:-x})),frond(-.1,.45,-.14,.28,-2.6,.6),frond(.14,.44,-.24,.3,2.6,.7),
    /* the hat, pushed back on its cord */
    ...xf([a(loft([[-.02,.35],[.015,.34],[.06,.2],[.17,.13],[.2,.05]],18),STRAW,0,1,0,{c2:STRAW2,grad:.1}),...[.31,.24].map(r=>a(ring(r,.012,22,4),STRAW2,[0,.03+(.33-r)*.45,0],1,[PI/2,0,0],{grad:0})),a(ring(.17,.022,18,5),ROBE,[0,.085,0],1,[PI/2,0,0],{grad:0})],[.02,.52,.12],[-.2,0,.1])]);
  add(neck,"drbN",()=>[a(loft([[-.16,.3,.31,0,.02],[.02,.27,.27],[.2,.23,.23],[.28,.18,.18]],14,2.1),FUR,0,1,[PI/2,0,0],{c2:FUR2,grad:.1}),
    /* the robe as a neckerchief: round the neck, knot at the side */
    a(ring(.285,.055,22,7),ROBE,[0,.0,.0],[1,1.04,1],[.12,0,0],{c2:ROBE2,fill:1.25,grad:.1}),a(ring(.292,.02,22,5),GOLD,[0,.0,.05],[1,1.04,1],[.12,0,0],{grad:0,glow:.1}),a(ball,ROBE,[.2,-.24,.02],[.09,.08,.08],0,{c2:ROBE2,fill:1.25})]);
  add(head,"drbH",()=>[a(loft([[-.16,.2,.2,0,0],[-.05,.265,.25,0,-.02],[.06,.25,.235,0,-.02],[.14,.18,.17,0,.0],[.2,.13,.12,0,.02],[.34,.105,.095,0,.035],[.4,.05,.05,0,.03]],15,2.15),FUR,0,1,[PI/2,0,0],{c2:FUR2,grad:.1}),
    a(loft([[.14,.15,.12,0,.05],[.24,.125,.1,0,.045],[.36,.105,.085,0,.04],[.405,.055,.05,0,.035]],12,2.2),"#b98f63",[0,0,.002],[1.02,1,1],[PI/2,0,0],{c2:"#7d5a3b",grad:.1}),a(ball,"#0d0b10",[0,.012,.41],[.052,.038,.032],0,{grad:0}),a(dot,"#ffffff",[.016,.034,.43],[.01,.007,.007],0,{glow:.8,grad:0}),
    ...both([a(ball,"#f3d9a8",[.115,.075,.152],[.038,.038,.024],[0,.55,0],{grad:0,glow:.15}),a(ball,"#4a2812",[.119,.076,.165],[.026,.028,.017],[0,.55,0],{grad:0}),a(dot,"#ffffff",[.112,.09,.18],[.009,.009,.007],0,{glow:.7,grad:0}),a(ball,"#c99b6c",[.1,.135,.135],[.045,.02,.03],[.2,.5,-.3],{grad:0})])]);
  const ears=[1,-1].map(s=>{const g=bone(head,[s*.185,.17,-.03]);add(g,"drbE"+s,()=>[a(ball,FUR,[0,.045,0],[.095,.1,.05],0,{c2:FUR2}),a(ball,"#7a5a58",[0,.042,.03],[.058,.062,.03],0,{grad:0})]);return{g,s}});
  add(jaw,"drbJ",()=>[a(loft([[-.03,.11,.04],[.12,.095,.035],[.22,.07,.028],[.25,.02,.012]],10),"#8d6a48",0,1,[PI/2+.05,0,0],{c2:FUR2}),a(ball,"#c4585c",[0,.028,.12],[.055,.014,.09],0,{grad:0}),...both([a(loft([[0,.016],[.06,.003]],6),"#fff8e8",[.05,.02,.2],1,0,{grad:0,glow:.2})])]);
  const paw=()=>[a(loft([[-.075,.13,.17,0,.05],[-.02,.135,.17,0,.045],[.05,.105,.12,0,.015],[.09,.09,.09]],11,2.5),FUR,0,1,0,{c2:FUR2}),...[-.085,-.03,.03,.085].map(x=>a(tube([[x,-.03,.17],[x*1.08,-.035,.255],[x*1.1,-.075,.31]],[.026,.022,.004],6,7),"#efe6cf",0,1,0,{grad:0,glow:.2}))];
  const legs=legSet(S,[[.27,-.12,.26,1],[-.27,-.12,.26,1],[.26,-.14,-.34,0],[-.26,-.14,-.34,0]].map(([x,y,z,f])=>[x,y,z,f,.36,.33,.075,f?"drbU":"drbV",f?"drbL":"drbM","drbP",
    ()=>f?[a(loft([[.1,.12,.16],[-.02,.17,.2],[-.2,.145,.16],[-.37,.115,.125]],11),FUR,0,1,0,{c2:FUR2})]:[a(loft([[.1,.13,.18],[-.04,.18,.24],[-.2,.15,.18],[-.37,.11,.12]],11),FUR,0,1,0,{c2:FUR2})],
    ()=>[a(loft([[.04,.115,.125],[-.12,.115,.12],[-.33,.1,.105]],11),FUR,0,1,0,{c2:FUR2}),...(f?[cushion(x>0?.07:-.07,-.06,.03,.075)]:[])],paw,f?.04:-.02]));
  /* ends of the robe behind the shoulder */
  const tail=[];for(const[i,x]of[.16,.27].entries()){const s=spring(rig,neck,[x,-.24,-.03],.42-i*.08,{axis:[.25,-.9,-.35],k:20,d:3,g:10,wob:1.6,cone:.1});add(s,"drbS"+i,()=>silk("bs"+i,(u,v)=>[(u-.5)*lerp(.1,.2,v),-v*(.42-i*.08),.02*sin(v*7+i)-.04*v],4,6));tail.push(s)}
  return{mid,front,rump,neck,head,jaw,ears,legs,sockets:{head:[head,[0,.1,.1]],mouth:[head,[0,-.02,.4]],weapon:[head,[0,-.02,.42]],hand:[head,[0,-.05,.4]],chest:[mid,[0,.1,.3]]}}},
 idle(P,t,still,l){const k=still>4?smooth(one((still-4)/.8))*(((still-4)%9)<4?1:0):0;S1=damp(S1,k,5,1/60);P[9]+=S1*1.02;P[4]-=S1*.06;P[21]+=S1*.02;P[22]+=S1*.75;P[23]-=S1*.05;P[25]+=S1*.62;P[26]-=S1*.16;P[14]+=S1*.55+S1*.08*sin(t*5);P[17]+=S1*.35;P[29]+=S1*.18;P[32]+=S1*.18},
 names:{attack1:"paw1",attack2:"paw2",attack3:"both",heavy1:"charge",heavy2:"around",heavy3:"fall",stomp:"stamp",cast:"roar",channel:"roar",leap:"charge",shoot:"paw1",throw:"paw2",palm:"clap",burstout:"blow",victory:"stand",release:"stamp",exist:"stand"},
 moves:{
  swipe:{k:[[.24,"O",{FR:[-.25,.6,.05],r:[0,-.25,.06]}],[.4,"I",{FR:[.4,.35,.6],r:[.05,.35,-.06]}],[.55,"l",{}],BACK]},
  /* the right paw, from the shoulder, and the whole coat goes with it */
  paw1:{k:[[.24,"O",{rear:.3,FR:[-.42,.95,-.05],r:[0,-.38,.16],f:[0,-.28],n:[-.1,.45,0],b:[-.05,.02,-.1],j:.2,e:.6}],[.4,"I",{rear:.12,FR:[.62,.42,.62],r:[.08,.5,-.14],f:[.08,.3],n:[.05,-.35,0],b:[.04,-.04,.24],j:.6,sq:-.04}],[.52,"l",{FR:[.72,.3,.5]}],[.72,"o",{FR:[.4,.05,.3],r:[0,.25,0],sq:0,j:.2}],BACK]},
  paw2:{k:[[.24,"O",{rear:.34,FL:[.42,1.0,-.05],r:[0,.38,-.16],f:[0,.28],n:[-.1,-.45,0],b:[.05,.02,-.1],j:.2,e:.6}],[.4,"I",{rear:.12,FL:[-.62,.42,.62],r:[.08,-.5,.14],f:[.08,-.3],n:[.05,.35,0],b:[-.04,-.04,.24],j:.6,sq:-.04}],[.52,"l",{FL:[-.72,.3,.5]}],[.72,"o",{FL:[-.4,.05,.3],r:[0,-.25,0],sq:0,j:.2}],BACK]},
  /* up a little, and both paws down on the same spot, twice */
  both:{k:[[.18,"O",{rear:.75,FL:[.12,1.15,.12],FR:[-.12,1.15,.12],n:[-.2,0,0],j:.4,e:.7,sq:.05}],[.32,"I",{rear:.08,FL:[-.1,0,.42],FR:[.1,0,.42],b:[0,-.12,.16],n:[.15,0,0],sq:-.1,j:.7}],[.4,"l",{}],[.52,"O",{rear:.5,FL:[-.2,.9,.3],FR:[.2,.9,.3],sq:.03}],[.64,"i",{rear:.05,FL:[-.06,0,.5],FR:[.06,0,.5],b:[0,-.14,.22],sq:-.1}],[.76,"l",{}],BACK]},
  /* he turns round, looks for the place, and sits down on it */
  sit:{legs:1,k:[[.16,"O",{b:[0,-.18,-.02],sq:-.08,n:[.2,0,0]}],[.36,"O",{lift:1.05,turn:PI,rear:.75,FL:[.1,.85,.1],FR:[-.1,.85,.1],BL:[.08,.5,.45],BR:[-.08,.5,.45],n:[.3,.35,0],sq:.08}],[.46,"I",{lift:0,turn:PI,rear:1.12,b:[0,-.42,-.12],BL:[.16,.1,.55],BR:[-.16,.1,.55],FL:[.22,1.15,.12],FR:[-.22,1.15,.12],n:[.4,.6,0],sq:-.2,j:.5}],[.66,"l",{sq:-.08}],[.74,"s",{sq:.03}],[1,"s",{$base:1,turn:TAU}]]},
  /* head down, shoulder first */
  charge:{legs:1,glow:.3,k:[[.2,"O",{b:[0,-.14,-.16],r:[.1,0,0],n:[.35,0,0],FL:[0,0,-.05],FR:[0,0,-.05],e:1,sq:-.05}],[.42,"i",{lift:.24,b:[0,.0,.1],r:[-.12,0,0],FL:[0,.35,.5],FR:[0,.3,.45],BL:[0,.18,-.42],BR:[0,.2,-.4],n:[.42,0,0],h:[.1,0,0],sq:.05}],[.5,"I",{lift:.04,b:[0,-.06,.36],r:[.1,.18,0],FL:[.06,0,.5],FR:[-.06,0,.42],BL:[0,0,-.2],BR:[0,0,-.28],n:[-.35,0,0],h:[-.15,0,0],j:.8,sq:-.1}],[.64,"l",{}],[.8,"s",{sq:0,lift:0,j:.3}],BACK]},
  /* on two legs, once round, arms out. He calls it scratching his back */
  around:{legs:1,k:[[.24,"O",{rear:1.05,turn:-.75,FL:[.55,1.05,.05],FR:[-.55,1.05,.05],BL:[.06,0,.16],BR:[-.06,0,.16],n:[.45,.5,0],b:[0,.0,.05],e:.6}],[.46,"I",{turn:2.6,FL:[.95,.95,-.05],FR:[-.95,.95,-.05],n:[.5,-.4,0],j:.7,sq:.03}],[.66,"o",{turn:TAU,rear:.9}],[.8,"i",{rear:.05,FL:[.1,0,.14],FR:[-.1,0,.14],BL:[0,0,0],BR:[0,0,0],b:[0,-.1,.05],sq:-.08,j:.2,n:[0,0,0]}],[1,"s",{$base:1,turn:TAU}]]},
  /* he stands up as tall as he can. Then he stops standing */
  fall:{legs:1,glow:.4,k:[[.16,"O",{b:[0,-.14,0],sq:-.08,n:[.2,0,0]}],[.4,"O",{rear:1.38,lift:.28,FL:[.42,1.75,-.15],FR:[-.42,1.75,-.15],BL:[.04,0,.24],BR:[-.04,0,.24],n:[.2,0,0],j:.8,sq:.12,e:.8}],[.5,"s",{rear:1.46,lift:.34}],[.62,"I",{rear:-.04,lift:0,b:[0,-.46,.42],FL:[.42,.02,.72],FR:[-.42,.02,.72],BL:[.26,.04,-.36],BR:[-.26,.04,-.36],n:[.1,0,0],sq:-.2,j:.5}],[.76,"l",{sq:-.14}],[.84,"b",{sq:.02}],BACK]},
  roar:{legs:1,glow:.7,at:.3,k:[[.16,"O",{b:[0,-.1,-.12],f:[.1,0],n:[.35,0,0],sq:-.06,e:.8,FL:[.08,0,.05],FR:[-.08,0,.05]}],[.3,"I",{rear:.34,b:[0,.0,.1],n:[-.55,0,0],h:[-.25,0,0],j:1.05,sq:.07,FL:[.12,.0,.1],FR:[-.12,.0,.1]}],[.72,"l",{}],BACK],fn(P,k,t){if(k>.28&&k<.75){P[8]+=sin(t*52)*.03;P[16]+=sin(t*43)*.06}}},
  clap:{legs:1,k:[[.3,"O",{rear:1.1,FL:[.85,1.0,.0],FR:[-.85,1.0,.0],BL:[.05,0,.2],BR:[-.05,0,.2],n:[.45,0,0],b:[0,0,-.05],sq:.05,e:.5}],[.44,"I",{rear:.78,FL:[-.2,.85,.52],FR:[.2,.85,.52],n:[.4,0,0],b:[0,-.03,.22],j:.6,sq:-.05}],[.6,"l",{}],[.8,"i",{rear:.0,FL:[0,0,.2],FR:[0,0,.2],b:[0,-.08,.1],j:.1}],BACK]},
  /* fills himself with air until the moss stands up, and lets go */
  blow:{legs:1,glow:.8,k:[[.34,"O",{rear:.62,sq:.17,n:[-.35,0,0],h:[-.25,0,0],j:.7,FL:[.14,.35,.05],FR:[-.14,.35,.05],BL:[.05,0,.06],BR:[-.05,0,.06],b:[0,.03,-.12]}],[.44,"s",{sq:.2}],[.52,"I",{rear:.0,sq:-.1,n:[.12,0,0],h:[-.08,0,0],j:1.1,FL:[.16,0,.24],FR:[-.16,0,.24],b:[0,-.13,.24],e:1}],[.8,"l",{sq:-.06}],BACK],fn(P,k,t){if(k>.52&&k<.82){P[15]+=sin(t*14)*.22;P[16]+=sin(t*47)*.05}}},
  stamp:{legs:.8,k:[[.26,"O",{rear:.42,FR:[-.04,.8,.2],FL:[.04,.2,.05],n:[-.25,.15,0],j:.3}],[.42,"I",{rear:0,FR:[0,0,.34],FL:[0,0,.06],b:[0,-.12,.12],n:[.1,0,0],j:.8,sq:-.09}],[.58,"l",{}],BACK]},
  stand:{loop:true,d:2.4,legs:1,k:[[0,"s",{rear:1.12,FL:[.3,1.1,.12],FR:[-.3,1.1,.12],BL:[.05,0,.2],BR:[-.05,0,.2],n:[.5,0,0]}]],fn(P,k,t){P[22]+=.25*sin(t*4);P[25]+=.25*sin(t*4+2);P[7]+=.12*sin(t*2)}},
  /* a ball of fur goes by */
  dash:{legs:1,out:.16,k:[[.12,"O",{b:[0,-.2,0],sq:-.06,n:[.7,0,0],h:[.5,0,0]}],[.85,"l",{flip:1,sq:.02,b:[0,-.12,0],f:[.35,0],u:[-.35,0],n:[1,0,0],h:[.6,0,0],FL:[-.1,.36,-.1],FR:[.1,.36,-.1],BL:[-.1,.36,.3],BR:[.1,.36,.3],lift:.1}],[1,"o",{flip:1,b:[0,-.1,0],sq:-.05,f:[0,0],u:[0,0],n:[.1,0,0],h:[0,0,0],FL:0,FR:0,BL:0,BR:0,lift:0}]]},
  die:{legs:1,hold:true,k:[[.3,"O",{rear:.5,FL:[.1,.6,.1],FR:[-.1,.6,.1],n:[-.3,.3,0],j:.6}],[.75,"i",{rear:0,r:[0,0,1.35],b:[.1,-.42,0],FL:[.5,.2,.1],FR:[.4,.45,.1],BL:[.5,.2,0],BR:[.4,.45,0],n:[.3,0,0],j:.1,sq:-.05}],[1,"s",{}]]}
 }};
let S1=0;

const WOLF={id:"wolf",color:"#d5ecff",rim:.55,rimCol:"#eaf4ff",ink:"#10121a",H:.76,hz:.4,scale:1.36,
 gait:{f0:1.6,f1:2.7,breath:2.6,wag:2.4,wagA:.16,air:.14,low:.06,rock:.1,flex:.3,neck:.42,roll:.03,stride:.5,lift:.28,lag:.5},
 build(S){const{bone,add,rig}=S,mid=bone(S.pivot,[0,.76,0]),front=bone(mid,[0,0,.03]),rump=bone(mid,[0,0,-.03]),neck=bone(front,[0,.09,.36]),head=bone(neck,[0,.24,.2]),jaw=bone(head,[0,-.045,.08]);
  const tuft=(p,r,c,c2)=>a(tube(p,[[r,r*.55],[r*1.15,r*.65],[r*.7,r*.42],[.004,.004]],6,8),c,0,1,0,{c2,grad:.1});
  add(front,"drwF",()=>[a(loft([[-.14,.15,.17,0,-.03],[.02,.19,.23,0,.0],[.18,.215,.27,0,.03],[.32,.18,.23,0,.0],[.42,.1,.13,0,-.04]],14),GREY,0,1,[PI/2,0,0],{c2:PALE,grad:.12}),...both([a(ball,GREY,[.13,.02,.2],[.09,.2,.14],[.15,0,.1],{c2:GREY2})]),
    /* the dark saddle, and hair that stands up along it */
    a(loft([[-.12,.11,.06],[.1,.15,.09],[.3,.11,.07]],10),GREY2,[0,.17,0],1,[PI/2,0,0],{grad:.1}),...[-.08,.03,.14,.25,.34].map((z,i)=>tuft([[0,.2,z],[(i%2?.03:-.03),.33,z-.05],[(i%2?.05:-.05),.37,z-.17],[(i%2?.05:-.05),.36,z-.27]],.075,i%2?GREY2:"#666a7c",GREY2)),
    ...[[-.13,.22,.02,.1],[.1,.25,-.05,.09]].map(([x,y,z,r])=>cushion(x,y,z,r,MOSS)),frond(-.12,.24,.02,.2,-2.6,.8)]);
  add(rump,"drwR",()=>[a(loft([[-.46,.05,.07,0,-.03],[-.38,.13,.15,0,-.02],[-.22,.155,.18,0,-.03],[-.06,.13,.14,0,-.05],[.1,.145,.165,0,-.03]],14),GREY,0,1,[PI/2,0,0],{c2:"#c4c0ba",grad:.12}),...both([a(ball,GREY,[.11,-.03,-.24],[.08,.19,.16],[-.2,0,0],{c2:GREY2})]),a(loft([[-.4,.05,.04],[-.2,.1,.07],[.1,.11,.06]],10),GREY2,[0,.125,0],1,[PI/2,0,0],{grad:.1})]);
  add(neck,"drwN",()=>[a(tube([[0,-.1,-.08],[0,.06,.03],[0,.2,.14],[0,.28,.2]],[[.2,.17],[.17,.15],[.13,.12],[.11,.1]],12,12),GREY,0,1,0,{c2:PALE,grad:.1}),
    /* the ruff: a wolf is half hair */
    ...Array.from({length:11},(_,i)=>{const q=i/11*TAU,x=sin(q),y=cos(q),up=y>.3;return tuft([[x*.12,.1+y*.11,.12-y*.05],[x*.2,.08+y*.2,.05-y*.09],[x*.25,.02+y*.24,-.06-y*.1],[x*.26,-.05+y*.24,-.18-y*.08]],.07,up?GREY2:Math.abs(x)>.75?GREY:PALE,up?"#34374a":GREY)}),
    ...[-.05,.05].map(x=>tuft([[x,-.02,.14],[x*1.4,-.12,.18],[x*1.5,-.22,.15],[x,-.3,.08]],.06,"#f2ede0","#c9c3b4")),
    /* the robe again: this time it is a scarf */
    a(ring(.165,.048,20,7),ROBE,[0,.13,.09],[1.05,1,1],[1.02,0,0],{c2:ROBE2,fill:1.3,grad:.1}),a(ring(.17,.016,20,5),GOLD,[0,.148,.105],[1.05,1,1],[1.02,0,0],{grad:0,glow:.12})]);
  add(head,"drwH",()=>[a(loft([[-.1,.09,.09,0,-.01],[-.02,.125,.115,0,-.01],[.06,.115,.1,0,.0],[.12,.07,.066,0,.02],[.22,.05,.046,0,.03],[.31,.04,.034,0,.034],[.33,.015,.014,0,.034]],13,2.15),GREY,0,1,[PI/2,0,0],{c2:"#d8d3c8",grad:.1}),a(ball,"#0f0e13",[0,-.014,.33],[.026,.02,.018],0,{grad:0}),
    a(tube([[0,.1,.02],[0,.066,.13],[0,.02,.27]],[[.05,.02],[.03,.014],[.018,.008]],7,8),GREY2,0,1,0,{grad:0}),
    /* a small crescent on the brow: this wolf has been somebody else */
    a(tube([[-.05,.118,.03],[-.028,.108,.066],[0,.102,.078],[.028,.108,.066],[.05,.118,.03]],[[.004,.006],[.014,.012],[.018,.014],[.014,.012],[.004,.006]],6,12),"#fffbee",0,1,0,{glow:.8,grad:0}),
    ...both([a(ball,"#0f0e13",[.066,.032,.105],[.026,.017,.02],[0,.6,-.3],{grad:0}),a(ball,"#ffe9a0",[.07,.034,.114],[.019,.012,.013],[0,.6,-.3],{glow:.9,grad:0}),tuft([[.08,-.01,.0],[.13,-.02,-.05],[.16,-.05,-.12],[.16,-.09,-.18]],.05,PALE,GREY)])]);
  const ears=[1,-1].map(s=>{const g=bone(head,[s*.075,.09,-.045]);add(g,"drwE"+s,()=>[a(loft([[-.01,.046,.03],[.07,.036,.02],[.15,.016,.01],[.19,.003]],8),GREY2,0,1,[-.12,0,-s*.16],{c2:GREY,grad:.05}),a(loft([[.0,.026,.01],[.07,.02,.008],[.13,.004]],6),"#c9a49a",[0,0,.022],1,[-.12,0,-s*.16],{grad:0})]);return{g,s}});
  add(jaw,"drwJ",()=>[a(loft([[-.03,.05,.02],[.1,.036,.017],[.2,.026,.014],[.225,.006,.006]],9),PALE,0,1,[PI/2+.04,0,0],{c2:GREY}),a(ball,"#c4585c",[0,.014,.1],[.024,.008,.08],0,{grad:0}),...both([a(loft([[0,.009],[.045,.002]],5),"#fffdf2",[.024,.006,.18],1,0,{grad:0,glow:.3}),a(loft([[0,.006],[.028,.002]],5),"#fffdf2",[.032,.008,.12],1,0,{grad:0,glow:.3})])]);
  const paw=()=>[a(loft([[-.045,.052,.085,0,.03],[-.01,.052,.08,0,.026],[.03,.036,.04]],10,2.4),PALE,0,1,0,{c2:GREY}),...[-.03,0,.03].map(x=>a(tube([[x,-.012,.095],[x*1.1,-.016,.14],[x*1.15,-.04,.17]],[.012,.01,.002],5,6),"#26232c",0,1,0,{grad:0}))];
  const legs=legSet(S,[[.125,-.06,.24,1],[-.125,-.06,.24,1],[.115,-.06,-.26,0],[-.115,-.06,-.26,0]].map(([x,y,z,f])=>[x,y,z,f,f?.34:.35,f?.33:.35,.045,f?"drwU":"drwV",f?"drwL":"drwM","drwP",
    ()=>f?[a(loft([[.06,.06,.09],[-.06,.068,.09],[-.22,.05,.056],[-.34,.04,.044]],10),GREY,0,1,0,{c2:GREY2,grad:.1})]:[a(loft([[.06,.07,.11],[-.08,.08,.13],[-.22,.052,.072],[-.35,.036,.042]],10),GREY,0,1,0,{c2:GREY2,grad:.1})],
    ()=>f?[a(loft([[.02,.042,.047],[-.12,.038,.042],[-.33,.032,.035]],9),PALE,0,1,0,{c2:GREY,grad:.1})]:[a(tube([[0,.02,0],[0,-.1,-.06],[0,-.16,-.08],[0,-.25,-.04],[0,-.35,0]],[[.045,.042],[.036,.036],[.036,.038],[.03,.03],[.031,.031]],8,14),PALE,0,1,0,{c2:GREY,grad:.1})],paw,f?.05:-.06]));
  /* a brush of a tail, and two long ends of silk that never quite catch up */
  let par=rump,at=[0,.03,-.43];const tl=[.24,.24,.22].map((L,i)=>{const s=spring(rig,par.g||par,at,L,{axis:[0,i?-.1:-.5,-1],k:[80,44,30][i],d:4.4,g:3,wob:2.4,cone:.35}),r=[.05,.09,.075][i],r1=[.09,.082,.012][i];s.i=i;add(s,"drwT"+i,()=>[a(tube([[0,0,.02],[0,-.01,-L*.5],[0,-.02,-L-.03]],[[r,r],[(r+r1)/2*1.12,(r+r1)/2*1.12],[r1,r1]],9,8),i>1?"#eceae4":i?GREY:GREY2,0,1,0,{c2:i>1?GREY2:GREY2,grad:.05})]);par=s;at=[0,-.02,-L];return s});
  for(const[i,x]of[-.06,.07].entries()){let p=neck,q=[x,.2,-.1];for(let k=0;k<2;k++){const L=.36-.05*k-.04*i,s=spring(rig,p.g||p,q,L,{axis:[x*2,k?-.2:.05,-1],k:k?16:30,d:2.8,g:4.5,wob:3.4,cone:.1});const w0=.1+.05*k,w1=.15+.04*k;add(s,"drwS"+i+k,()=>k?silk("ws"+i,(u,v)=>[(u-.5)*lerp(w0,w1,v),.02*sin(v*6+i)-.05*v,-v*L],3,5):[a(sheet("drswa"+i,(u,v)=>[(u-.5)*lerp(.07,w0+.05,v),.015*sin(v*5+i),-v*L],3,5,.02),ROBE,0,1,0,{c2:ROBE2,fill:1.3,grad:.05})]);p=s;q=[0,0,-L]}}
  return{mid,front,rump,neck,head,jaw,ears,legs,tail:tl,sockets:{head:[head,[0,.05,.05]],mouth:[head,[0,-.02,.32]],weapon:[head,[0,-.03,.32]],hand:[head,[0,-.03,.3]],chest:[mid,[0,.05,.2]]}}},
 after(B,P,t){B.tail[0].pre.setFromEuler(EU.set(P[33],P[34],0))},
 /* sits, and scratches where the hat would be */
 idle(P,t,still,l){const c=(still-4)%8,k=still>4&&c<5?1:0;S2=damp(S2,k,6,1/60);if(S2<.01)return;P[9]+=S2*.62;P[4]-=S2*.33;P[27]+=S2*.04;P[28]+=0;P[29]+=S2*.3;P[30]-=S2*.04;P[32]+=S2*.3;P[14]-=S2*.1;P[17]+=S2*.3;P[33]-=S2*.3;if(c>1.6&&c<3.2){P[31]+=S2*(.62+.1*sin(t*34));P[32]+=S2*.12;P[30]-=S2*.05;P[16]-=S2*.42;P[19]-=S2*.35}},
 names:{attack1:"claw1",attack2:"claw2",attack3:"rake",heavy1:"bite",heavy2:"shake",heavy3:"maul",stomp:"howl",cast:"howl",channel:"howl",leap:"pounce",shoot:"claw1",throw:"claw2",palm:"claw1",burstout:"howl",victory:"howl",release:"howl",exist:"howl"},
 moves:{
  swipe:{k:[[.2,"O",{FR:[-.15,.5,.05]}],[.36,"I",{FR:[.25,.35,.55]}],[.5,"l",{}],BACK]},
  claw1:{legs:.8,k:[[.2,"O",{FR:[-.28,.72,-.02],r:[-.12,-.34,.18],f:[-.1,-.2],n:[-.1,.3,0],b:[-.03,-.03,-.12],e:.8,j:.2}],[.42,"I",{FR:[.42,.26,.66],r:[.05,.46,-.2],f:[.12,.3],n:[.2,-.3,0],b:[.05,-.05,.34],j:.7,FL:[0,0,.3]}],[.56,"l",{}],BACK]},
  claw2:{legs:.8,k:[[.2,"O",{FL:[.28,.72,-.02],r:[-.12,.34,-.18],f:[-.1,.2],n:[-.1,-.3,0],b:[.03,-.03,-.12],e:.8,j:.2}],[.42,"I",{FL:[-.42,.26,.66],r:[.05,-.46,.2],f:[.12,-.3],n:[.2,.3,0],b:[-.05,-.05,.34],j:.7,FR:[0,0,.3]}],[.56,"l",{}],BACK]},
  /* both paws, crossing, all four feet off the ground */
  rake:{legs:1,k:[[.2,"O",{rear:.7,lift:.12,FL:[.3,1.05,.1],FR:[-.3,1.05,.1],n:[.2,0,0],e:1,j:.4}],[.38,"I",{rear:.24,lift:.18,FL:[-.3,.4,.6],FR:[.3,.4,.6],b:[0,0,.3],n:[.3,0,0],j:.8,BL:[0,.15,-.2],BR:[0,.15,-.2]}],[.52,"o",{rear:.4,FL:[.1,.8,.4],FR:[-.1,.8,.4],lift:.1}],[.62,"i",{rear:.0,FL:[-.2,.05,.5],FR:[.2,.05,.5],lift:0,b:[0,-.08,.3],BL:0,BR:0}],[.74,"l",{}],BACK]},
  /* a long low jump: he is a line in the air */
  pounce:{legs:1,k:[[.14,"O",{b:[0,-.22,-.12],r:[.06,0,0],n:[.2,0,0],e:1,FL:[0,0,.08],FR:[0,0,.08]}],[.4,"O",{lift:.25,b:[0,.1,.1],r:[-.22,0,0],f:[-.18,0],u:[-.2,0],FL:[.02,.62,.62],FR:[-.02,.56,.56],BL:[0,.34,-.55],BR:[0,.38,-.5],n:[.3,0,0],j:.7,t:[.5,0]}],[.66,"I",{lift:0,b:[0,-.12,.3],r:[.16,0,0],f:[.1,0],u:[.2,0],FL:[.08,0,.5],FR:[-.08,0,.44],BL:[0,.05,-.1],BR:[0,.02,-.1],n:[.35,0,0],j:.95,t:[.2,0]}],[.78,"l",{}],BACK]},
  /* low, then nothing but teeth */
  bite:{legs:1,glow:.3,k:[[.24,"O",{b:[0,-.2,-.2],r:[.1,0,0],n:[-.3,0,0],h:[.2,0,0],j:.9,e:1,FL:[.04,0,.12],FR:[-.04,0,.12]}],[.46,"I",{b:[0,.02,.46],r:[-.06,0,0],n:[.62,0,0],h:[-.35,0,0],j:1.1,FL:[0,.22,.6],FR:[0,.16,.55],BL:[0,0,-.25],BR:[0,0,-.32],lift:.08}],[.52,"l",{j:0}],[.72,"s",{b:[0,-.1,.2],lift:0,FL:[.05,0,.24],FR:[-.05,0,.24],r:[.08,0,0]}],BACK],fn(P,k,t){if(k>.52&&k<.8)P[16]+=sin(t*46)*.25*(1-one((k-.52)/.28))}},
  /* does not let go, and turns round with it */
  shake:{legs:.9,k:[[.24,"O",{b:[0,-.1,-.1],r:[0,-.5,.2],n:[.2,-.7,0],j:.9,e:1}],[.44,"I",{r:[.06,.6,-.2],f:[0,.35],n:[.5,.7,0],j:.05,b:[0,-.06,.24],FL:[0,.1,.3],FR:[.1,.2,.3]}],[.54,"i",{r:[.06,-.5,.18],f:[0,-.35],n:[.5,-.7,0]}],[.64,"i",{r:[.04,.45,-.12],f:[0,.3],n:[.5,.6,0]}],[.76,"s",{r:[0,-.2,0],n:[.3,-.2,0],f:[0,0]}],BACK]},
  /* up, over, and down with both paws and all his teeth */
  maul:{legs:1,glow:.4,k:[[.16,"O",{b:[0,-.26,-.12],r:[.05,0,0],n:[.2,0,0],e:1,sq:-.06}],[.42,"O",{lift:1.15,b:[0,0,0],r:[-.5,0,0],f:[-.2,0],u:[-.1,0],FL:[.12,.85,.45],FR:[-.12,.85,.45],BL:[0,.2,-.5],BR:[0,.24,-.5],n:[.4,0,0],j:.8,t:[.5,0],sq:.06}],[.5,"s",{r:[.1,0,0],lift:1.2}],[.6,"I",{lift:0,r:[.34,0,0],f:[.2,0],b:[0,-.16,.32],FL:[.06,0,.42],FR:[-.06,0,.42],BL:[0,.2,-.1],BR:[0,.2,-.1],n:[.7,0,0],h:[.15,0,0],j:1.05,sq:-.12}],[.7,"l",{j:.1}],[.84,"s",{b:[0,-.08,.12],BL:0,BR:0,r:[.1,0,0],sq:0}],BACK],fn(P,k,t){if(k>.62&&k<.84)P[16]+=sin(t*48)*.3}},
  /* three quick bites and a fourth for luck */
  latch:{legs:.9,at:.24,k:[[.14,"O",{n:[-.2,.3,0],j:1,b:[0,-.06,-.08],e:1}],[.24,"I",{n:[.5,.1,0],j:0,b:[0,-.02,.34],r:[0,.15,0],FL:[0,.08,.3]}],[.34,"O",{n:[-.1,-.35,0],j:1,b:[0,0,.1],r:[0,-.15,0]}],[.44,"I",{n:[.5,-.1,0],j:0,b:[0,-.04,.36],r:[0,-.2,0],FR:[0,.08,.3]}],[.56,"O",{n:[-.3,.1,0],j:1.1,b:[0,.05,.02],r:[-.12,0,0],lift:.12}],[.68,"I",{n:[.7,0,0],j:0,b:[0,-.12,.44],r:[.14,0,0],lift:0,sq:-.06}],[.8,"l",{}],BACK]},
  howl:{legs:.8,glow:.9,at:.3,k:[[.18,"O",{b:[0,-.1,-.06],n:[.3,0,0],h:[.2,0,0],sq:-.04}],[.3,"I",{b:[0,-.03,-.04],rear:.16,n:[-.75,0,0],h:[-.85,0,0],j:.75,e:.8,t:[-.3,0],sq:.05}],[.76,"l",{}],BACK],fn(P,k,t){if(k>.28&&k<.8){P[14]+=sin(t*31)*.02;P[15]+=sin(t*3)*.1}}},
  sit:{loop:true,d:2.4,legs:1,k:[[0,"s",{rear:.62,b:[0,-.33,0],BL:[.04,0,.3],BR:[-.04,0,.3],FL:[0,0,-.1],FR:[0,0,-.1],n:[.1,0,0],h:[.3,0,0],t:[-.3,0]}]],fn(P,k,t){P[34]+=.35*sin(t*3);P[15]+=.12*sin(t*1.1)}},
  sithowl:{loop:true,d:2.4,legs:1,glow:.8,k:[[0,"s",{rear:.66,b:[0,-.33,0],BL:[.04,0,.3],BR:[-.04,0,.3],FL:[0,0,-.1],FR:[0,0,-.1],n:[-.6,0,0],h:[-.95,0,0],j:.7,e:.8,t:[-.3,0]}]],fn(P,k,t){P[14]+=.02*sin(t*31)}},
  spin:{legs:1,k:[[.16,"O",{turn:-.6,b:[0,-.1,0]}],[.4,"I",{turn:3.4,lift:.3,FL:[.2,.4,.4],FR:[-.2,.4,.4],u:[0,.6],t:[.6,.6]}],[.66,"o",{turn:TAU,lift:0,FL:0,FR:0,u:0}],[1,"s",{$base:1,turn:TAU}]]},
  dash:{legs:1,out:.14,k:[[.1,"O",{b:[0,-.12,0],e:1}],[.5,"O",{lift:.24,r:[-.08,0,0],f:[-.2,0],u:[-.24,0],FL:[.02,.5,.62],FR:[-.02,.44,.56],BL:[0,.34,-.62],BR:[0,.38,-.56],n:[.55,0,0],h:[-.4,0,0],t:[.4,0]}],[1,"i",{lift:0,b:[0,-.08,.06],r:[.05,0,0],f:[.15,0],u:[.25,0],FL:[0,0,.3],FR:[0,0,.24],BL:[0,.05,.25],BR:[0,.02,.2],n:[.3,0,0]}]]},
  die:{legs:1,hold:true,k:[[.3,"O",{rear:.3,n:[-.5,.3,0],j:.7,FL:[.05,.3,.1],FR:[-.05,.2,.1]}],[.7,"i",{rear:0,r:[0,0,1.42],b:[.1,-.5,0],FL:[.42,.12,.12],FR:[.32,.34,.12],BL:[.42,.12,-.05],BR:[.32,.34,-.05],n:[.3,0,0],j:.1}],[1,"s",{}]]}
 }};
let S2=0;const EU=new T.Euler();
if(NB.models){const old=NB.models.pet;NB.models.shape=n=>beast(n==="wolf"?WOLF:BEAR)}

/* ================= 4. shapes, honey, sun and moon, bushes ================= */
const SH=["gardener","bear","wolf"],shapeOf=h=>h&&h.vars&&h.vars.shape||"gardener",now=()=>{const h=NB.hero;return h&&h.cls===ME?shapeOf(h):"gardener"};
const FRESH=1.25,DUE=.35,JAR=25,FURY=.35,SHELL=12,PER=.1,MEND=3,RAKE=6;
/* blessings of his that wait for a change, a bush or a bite */
const tell=(k,e)=>{const S=NB.kit.run&&NB.kit.run.S;if(S&&!S.ended&&S.boons)for(const b of S.boons){const f=b.def.dr&&b.def.dr[k];if(f)try{f(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id)}}};
[["dr_bear",{name:"The Bear",desc:"You take 25% less damage. Hits you take fill the Honey.",glyph:"bearpaw",school:"verdant",harmful:false,dur:1,lasting:true,mods:{taken:.75,speed:.96}}],
 ["dr_wolf",{name:"The Wolf",desc:"You run 20% faster. Claws leave wounds and collect points.",glyph:"greywolf",school:"gale",harmful:false,dur:1,lasting:true,mods:{speed:1.2}}],
 ["dr_mend",{name:"Healing",desc:"The bushes heal you every second.",glyph:"leaf",school:"verdant",harmful:false,dur:4,every:1,hot:MEND}],
 ["dr_rake",{name:"Bleeding",desc:"Loses health every second.",glyph:"drop",school:"gale",dur:5,maxStacks:3,every:1,dot:RAKE}]].forEach(([i,d])=>NB.defStatus(i,d));

function bodies(h){if(!h.drBody){h.drBody={gardener:h.model,bear:beast(BEAR),wolf:beast(WOLF)};h.bodies=SH.map(s=>h.drBody[s]);h.drFa={}}return h}
/* only the body: a blow may borrow another one for a moment */
function wear(h,s){const m=h.drBody[s];if(h.model===m)return false;C.swapModel(h,m);h.vars.pop=.16;return true}
const BIG={gardener:1.13,bear:1,wolf:1};
const SKIN={gardener:"radiant",bear:"verdant",wolf:"gale"},TALL={gardener:1.95,bear:1.5,wolf:1.3};
const puff=(h,s)=>{const c=SKIN[s];fx("burst",h.x,.9,h.z,{school:"verdant",n:16,speed:6,size:.2,up:2.4});fx("ring",h.x,h.z,s==="bear"?2.6:2,{school:c,dur:.28,fill:true});light(h.x,1.5,h.z,c,30,.22,8)};
/* the change itself: at once, with a leaf or two. The next blow is the first of a new body */
function become(h,s,quiet){const v=h.vars;bodies(h);const was=shapeOf(h);wear(h,s);v.shape=s;h.h=TALL[s];h.formAbs=h.drFa[s]||(h.drFa[s]={});keep(h,"dr_bear",s==="bear");keep(h,"dr_wolf",s==="wolf");if(was===s)return false;if(quiet)return true;v.fresh=3.5;v.changed=NB.time;puff(h,s);sfx("grown",{pitch:s==="bear"?.7:s==="wolf"?1.3:1,vol:.7});tell("change",{h,from:was,to:s});return true}
const point=(h,n)=>{const v=h.vars;v.pts=clamp(v.pts+n,0,5)};
/* every heavy blow is worth more when its shape has something ready: the moon that is due, a jar of honey, or counted points */
function might(h,x,z){const v=h.vars,s=shapeOf(h);let k=1;
  if(s==="gardener"){if(v.due!=="sun"){k+=DUE+(h.mods.drDue||0);fx("ring",x,z,1.7,{school:"glass",dur:.3});light(x,2,z,"glass",26,.24,7)}v.due="sun"}
  else if(s==="bear"){if(h.res>=JAR){h.res-=JAR;k+=FURY+(h.mods.drFury||0);C.shield(h,SHELL+(h.mods.drShell||0),36+(h.mods.drShell||0)*2);fx("burst",h.x,1.2,h.z,{school:"radiant",n:12,speed:5,size:.2,up:3});sfx("munch",{pitch:.7,vol:.8});tell("honey",{h})}}
  else if(v.pts>=1){const n=Math.floor(v.pts);v.pts=0;k+=n*(PER+(h.mods.drPer||0));for(let i=0;i<n;i++)fx("slash",x,z,h.face-.9+i*.45,{school:"gale",len:2.2+.15*i,arc:.7,y:.7+.2*i,dir:i%2?1:-1});sfx("execute",{pitch:1.2,vol:.35+.1*n});tell("bite",{h,n,x,z})}
  return k}
/* the first blow of a new shape */
const first=h=>{const v=h.vars;if(!(v.fresh>0))return 1;v.fresh=0;fx("burst",h.x+sin(h.face)*1.2,1.1,h.z+cos(h.face)*1.2,{school:SKIN[shapeOf(h)],n:16,speed:8,size:.24,up:3});sfx("procHit",{pitch:1.1,vol:.45});tell("fresh",{h});return FRESH+(h.mods.drFresh||0)};

/* bushes: they grow where foes fall, and where he plants them */
const BMAX=8,BLIFE=11,bushes=[];let bushIm=null,ringIm=null;
function plant(x,z,big){if(bushes.length>=BMAX)bushes.splice(bushes.findIndex(b=>!b.big)>=0?bushes.findIndex(b=>!b.big):0,1);const p=spot(x,z,.4);bushes.push({x:p.x,z:p.z,t:0,big:!!big,s:NB.rand(TAU)});fx("burst",p.x,.4,p.z,{school:"verdant",n:big?16:8,speed:3.5,size:.16,up:4});sfx("leaf",{pitch:big?.8:1.1,vol:.6})}
function eat(h,b){const s=C.status(h,"dr_mend",{src:h,power:b.big?2:1,dur:4});if(s&&!b.big&&s.power>1)s.power=2;fx("heal",h);sfx("heal",{pitch:b.big?.9:1.15,vol:.8});C.gain(8);tell("bush",{h,x:b.x,z:b.z,big:b.big})}
function bushStep(h,dt){for(let i=bushes.length-1;i>=0;i--){const b=bushes[i];b.t+=dt;if(b.t>BLIFE){bushes.splice(i,1);continue}if(h.alive&&b.t>.35&&hyp(h.x-b.x,h.z-b.z)<(b.big?1.7:1.2)+(h.mods.drFar||0)){bushes.splice(i,1);fx("burst",b.x,.6,b.z,{school:"verdant",n:14,speed:5,size:.18,up:3});eat(h,b)}}bushDraw()}
function bushDraw(){if(!bushIm){if(!bushes.length)return;bushIm=new T.InstancedMesh(geo("drbush",BUSHP),mat(),BMAX);ringIm=new T.InstancedMesh(geo("drbring",RINGP),mat(),BMAX);bushIm.frustumCulled=ringIm.frustumCulled=false;bushIm.castShadow=true}
  if(bushIm.parent!==NB.scene)NB.scene.add(bushIm,ringIm);bushIm.count=ringIm.count=bushes.length;if(!bushes.length)return;
  bushes.forEach((b,i)=>{const k=Math.min(1,b.t*4),e=one((BLIFE-b.t)*2),o=(b.big?1.55:1)*(k<1?k*(1.35-.35*k):1)*(.2+.8*e),w=sin(NB.time*2.2+b.s);set(bushIm,i,b.x,0,b.z,.05*w,b.s,.06*w,o);set(ringIm,i,b.x,.06,b.z,0,0,0,(b.big?1.7:1.15)*k*e*(1+.06*sin(NB.time*5+b.s))+.001,1)});bushIm.instanceMatrix.needsUpdate=ringIm.instanceMatrix.needsUpdate=true}
const noBush=()=>{bushes.length=0;if(bushIm)bushIm.count=ringIm.count=0};
NB.on("roomStart",noBush);NB.on("state",s=>{if(s==="title"||s==="select")noBush()});

/* ================= 5. class ================= */
const slide=(h,t,far,sec)=>{if(!t||!t.alive||C.flag(h,"root"))return;const d=clamp(NB.dist(h,t)-t.r-1.25,0,far);if(d<.15)return;h.rush={a:NB.ang(h,t),v:d/(sec*.8),t:sec*.8,wait:sec*.2,t0:t};if(d>2)h.inv=Math.max(h.inv,sec+.05)};
const pickFoe=(h,aim,r)=>{const L=NB.lock;if(L&&L.alive&&!L.untargetable&&NB.dist(h,L)-L.r<r)return L;if(aim.target&&NB.dist(h,aim.target)-aim.target.r<r)return aim.target;let b=null,m=1e9;for(const e of C.foesOf("hero")){const d=NB.dist(h,e)-e.r;if(d>r||!C.sees(e))continue;const q=d*(1+Math.abs(NB.wrap(NB.ang(h,e)-aim.ang)));if(q<m){m=q;b=e}}return b};
const by=(g,b,w)=>({enumerable:true,configurable:true,get(){const s=now();return s==="bear"?b:s==="wolf"?w:g}}),shaped=(o,m)=>{for(const k in m)Object.defineProperty(o,k,by(...m[k]));return o};
const fresh=()=>({shape:"gardener",due:"sun",pts:0,fresh:0,changed:-9,pop:0,hand:0,borrow:0});
const HEALJ=22,COSTJ=40;

NB.classes[ME]=Object.defineProperty({
  id:ME,name:"Druid",trade:"Gardener of Potalaka",heroName:"Black Wind Bear",title:"Who Went In to Help",role:"All ranges. Three shapes: gardener from afar, bear in the thick of it, wolf on the hunt",difficulty:3,color:"#8fc46a",
  blurb:"He ran into a burning temple to help, saw a beautiful robe, and helped himself. Guanyin gave him a garden instead of a punishment. He has kept the hat, the garden, and most of the robe.",
  hp:290,speed:6,
  resource:{name:"Honey",color:"#eab03c",max:100,start:30,regen:0,desc:`Light hits and bushes fill it, and every hit you take as the bear.\nThe bear's heavy attacks use ${JAR}: ${FURY*100}% more damage and a shield.`},
  pips:{name:"Points",max:5,color:"#ffb27a",glyph:"greywolf",desc:`Each light hit as the wolf gives one, 5 at most.\nHis heavy attacks use them all: ${PER*100}% more damage each.`,get:h=>h.vars.pts||0},
  passive:{name:"Something Always Grows",icon:{glyph:"leaf",school:"verdant"},desc:`A small bush grows where a foe falls.\nWalk through it: it heals ${num(MEND)} a second for 4 seconds.`},
  dash:shaped({onDash(h){const s=shapeOf(h);land(h);if(s==="bear"){sfx("somersault",{pitch:.7,vol:.8});fx("trail",h,{school:"verdant",dur:.26,w:.9});for(const e of C.circle("hero",h.x,h.z,2))haul(e,h.x+(e.x-h.x)*3,h.z+(e.z-h.z)*3,0,.35)}else{sfx("dash",{pitch:s==="wolf"?1.25:.9,vol:.7});fx("trail",h,{school:s==="wolf"?"gale":"verdant",dur:.24})}}},
    {dist:[4.2,4.2,5.6],time:[.21,.24,.18],cd:[1.3,1.4,.95],desc:["Gardener: a quick hop. The bear rolls, the wolf leaps further.","A roll. Foes in the way are pushed aside.","A long leap, soon ready again."]}),
  glow(h,slot){const v=h.vars,s=shapeOf(h);if(!v.shape)return false;if(slot>1){if(!C.nearest("hero",h.x,h.z,11)||h.abs[slot].cdT>0)return false;if(slot===3)return s!=="bear"?h.hp<h.maxHp*.45:h.res>=COSTJ&&h.hp<h.maxHp*.6;return slot===2&&s==="bear"&&h.res<JAR&&h.hp>h.maxHp*.5}
    if(!C.nearest("hero",h.x,h.z,14))return false;if(s==="gardener")return slot===(v.due==="sun"?0:1);if(slot===0)return false;return s==="bear"?h.res>=JAR:v.pts>=5},
  init(h){bodies(h);begin(h,fresh);const home=()=>{become(h,"gardener",true);h.vars.fresh=0};home();NB.runOn("roomStart",home);
    NB.runOn("form",e=>{if(e.h===h){if(h.vars.go)land(h);if(h.vars.borrow&&h.vars.borrowT!==NB.time){h.vars.borrow=0;wear(h,shapeOf(h));h.model.play(typeof e.ab==="object"&&NB.forms[ME].moves[e.key]?NB.forms[ME].moves[e.key].anim:"idle",{dur:.4,hit:e.wind})}}});
    NB.runOn("damage",e=>{if(e.tgt===h){if((e.dealt>0||e.absorbed>0)&&shapeOf(h)==="bear"&&e.kind!=="dot"){C.gain(clamp((e.dealt+(e.absorbed||0))*.8,7,20));fx("burst",h.x,1.3,h.z,{school:"radiant",n:6,speed:4,size:.14,up:3})}}});
    NB.runOn("death",e=>{const t=e.ent;if(t&&t!==h&&t.team==="foe"&&!t.add)plant(t.x,t.z,t.boss)})},
  update(h,dt){const v=h.vars;moveOn(h,dt);holdCount(h);bushStep(h,dt);if(v.fresh>0)v.fresh-=dt;const s=shapeOf(h);keep(h,"dr_bear",s==="bear");keep(h,"dr_wolf",s==="wolf");
    if(v.borrow>0&&(v.borrow-=dt)<=0){v.borrow=0;wear(h,s)}
    const m=h.model,B=BIG[m.shape||"gardener"]||1;if(v.pop>0){v.pop=Math.max(0,v.pop-dt);const k=1-v.pop/.16;m.root.scale.setScalar(B*(k<.5?lerp(.62,1.18,k*2):lerp(1.18,1,k*2-1)))}else if(m.root.scale.x!==B)m.root.scale.setScalar(B)},
  abilities:[
   shaped({id:"dr_light",cd:0,combo:3,school:"radiant"},{name:["Sun Seeds","Wide Paws","Fast Claws"],icon:[{glyph:"sunseed",school:"radiant"},{glyph:"bearpaw",school:"verdant"},{glyph:"clawmarks",school:"gale"}],range:[7.4,2.7,2.5],lock:[.42,.5,.3],wind:[.14,.15,.08],anim:["attack1","paw1","claw1"],
    desc:[`Throw glowing seeds for ${num(22)}. The fourth is a whole sunflower: ${num(80)}.\nWhen the sun is due, a light attack deals ${DUE*100}% more.`,`Slow swipes that hit everybody in front for ${num(29)}.\nThe fourth: he sits down. ${num(92)} damage.`,`Very fast claws for ${num(15)}. Each gives a point and opens a wound.\nThe fourth goes right through the foe for ${num(58)}.`]}),
   shaped({id:"dr_heavy",cd:0,school:"glass"},{name:["Moonfall","Out of the Way","Teeth"],icon:[{glyph:"moon",school:"glass"},{glyph:"bearhead",school:"verdant"},{glyph:"greywolf",school:"gale"}],range:[8.5,3.2,3],lock:[.98,1,.76],wind:[.3,.32,.24],anim:["heavy1","charge","bite"],
    desc:[`Moonlight falls on a foe for ${num(100)}, up to 9 steps away.\nWhen the moon is due, a heavy attack deals ${DUE*100}% more.`,`Charge a foe up to 8 steps away for ${num(104)}.\nWith ${JAR} Honey: ${FURY*100}% more damage and a shield of ${num(SHELL)}.`,`Leap at a foe and bite for ${num(88)}.\nUses all points: ${PER*100}% more damage for each.`]}),
   shaped({id:"dr_wolf",name:"Long Grey Legs",school:"gale",range:10,cd:5,lock:.5,wind:.24,move:0,
    anim(h){const v=h.vars,t=pickFoe(h,C.aim(h),10.5),w=beat(h,.23);become(h,"wolf");v.prey=t;if(t)h.face=NB.ang(h,t);const d=t?Math.max(0,NB.dist(h,t)-t.r-1.05):6;fx("trail",h,{school:"gale",dur:.3,w:.7});sfx("growl",{pitch:1.35,vol:.8});sfx("leap",{pitch:1.1});if(!C.flag(h,"root"))travel(h,h.x+sin(h.face)*d,h.z+cos(h.face)*d,w,{hop:.75+d*.07});return"pounce"},
    use(h,aim,ab){const t=h.vars.prey,a=h.face,x=t&&t.alive&&NB.dist(h,t)-t.r<2.6?t.x:h.x+sin(a)*1.3,z=t&&t.alive&&NB.dist(h,t)-t.r<2.6?t.z:h.z+cos(a)*1.3,l=C.circle("hero",x,z,2*area(h));for(const i of[-1,0,1])fx("slash",x-sin(a)*.6,z-cos(a)*.6,a+i*.35,{school:"gale",len:2.6,arc:1.2,y:.9+i*.22,dir:i||1,heavy:!i});thump(x,z,"gale",1.5,24);
      if(hit(h,l,e=>e===t||!t?190:120,ab,{sure:isTrue(h,ab),knock:5,heavy:true,stop:.05,shake:.28,sfx:["hitHeavy","bite"],each:e=>C.status(e,"dr_rake",{src:h,power:1+(h.mods.drBleed||0)})})){point(h,2);C.gain(6)}}},{icon:[{glyph:"greywolf",school:"gale"},{glyph:"greywolf",school:"gale"},{glyph:"clawmarks",school:"gale"}],desc:[`Become the wolf and pounce on a foe: ${num(190)} damage and 2 points.\nThe first attack after a change deals 25% more.`,`Become the wolf and pounce on a foe: ${num(190)} damage and 2 points.\nThe first attack after a change deals 25% more.`,`Stay the wolf and pounce again: ${num(190)} damage and 2 points.\nFoes it hits bleed.`]}),
   shaped({id:"dr_bear",name:"Winter Coat",school:"verdant",range:4.5,cd:6,lock:.6,wind:.18,move:0,
    anim(h){const v=h.vars;v.snack=shapeOf(h)==="bear"&&h.res>=COSTJ;become(h,"bear");fx("aura",h,{school:"verdant",dur:.24,r:1.5});return"roar"},
    use(h,aim,ab){const r=4.6*area(h),v=h.vars,x=h.x,z=h.z;sfx("bossRoar",{pitch:1.25,vol:.9});sfx("growl",{pitch:.6});sfx("land",{pitch:.8});for(let i=0;i<3;i++)later(h,i*.07,()=>fx("ring",x,z,r*(.5+i*.25),{school:i%2?"radiant":"verdant",dur:.34,fill:!i}));fx("ground",x,z,2,{school:"verdant",dur:3});light(x,1.6,z,"verdant",44,.3,10);
      for(let i=0;i<9;i++){const a=i/9*TAU;fx("burst",x+sin(a)*r*.6,.7,z+cos(a)*r*.6,{school:"verdant",n:5,speed:6,size:.2,up:3})}
      const l=C.circle("hero",x,z,r);hit(h,l,150,ab,{sure:isTrue(h,ab),interrupt:true,knock:9,heavy:true,stop:.05,shake:.36,sfx:"hitHeavy",each:e=>C.taunt(e,h,4)});C.shield(h,30+(h.mods.drShell||0),42+(h.mods.drShell||0)*2);
      if(v.snack){h.res=Math.max(0,h.res-COSTJ);sfx("munch",{pitch:.75});C.heal(h,h,HEALJ*(1+(h.mods.drSnack||0)),{ability:ab});fx("heal",h);fx("burst",h.x,1.4,h.z,{school:"radiant",n:16,speed:4,size:.2,up:3});tell("snack",{h})}else C.gain(30)}},{icon:[{glyph:"bearhead",school:"verdant"},{glyph:"honey",school:"radiant"},{glyph:"bearhead",school:"verdant"}],desc:[`Become the bear and roar: ${num(150)} damage, foes near you are taunted.\nGives a shield of ${num(30)} and 30 Honey.`,`Stay the bear and roar again for ${num(150)}.\nWith ${COSTJ} Honey he eats it and heals ${num(HEALJ)}.`,`Become the bear and roar: ${num(150)} damage, foes near you are taunted.\nGives a shield of ${num(30)} and 30 Honey.`]}),
   {id:"dr_roots",name:"Roots First",icon:{glyph:"vines",school:"verdant"},school:"verdant",range:5.2,cd:7,lock:.62,wind:.22,move:.1,anim(h){become(h,"gardener");sfx("root",{pitch:1.1});return"sow"},
    desc:`Become the gardener. Vines hold all near foes for 2 seconds: ${num(170)} damage.\nPlants a big bush that heals ${num(MEND*2)} a second for 4 seconds.`,
    use(h,aim,ab){const r=5.2*area(h),x=h.x,z=h.z,l=C.circle("hero",x,z,r);sfx("root",{pitch:.7,vol:1.2});sfx("rake",{pitch:.7});risen("vine",VINEP,8,x,z,r*.62,1.35,1,{a0:aim.ang});risen("vine2",VINEP,6,x,z,1.7,.8,.8,{a0:aim.ang+.4,inn:false});l.slice(0,6).forEach(e=>risen("vineh"+(vk=(vk+1)%12),VINEP,4,e.x,e.z,.85+e.r*.3,.8,1.5,{inn:true}));
      for(let i=0;i<3;i++)later(h,i*.06,()=>fx("ring",x,z,r*(.45+i*.27),{school:i%2?"radiant":"verdant",dur:.34}));fx("ground",x,z,3,{school:"verdant",dur:4});light(x,1.6,z,"verdant",44,.32,11);
      hit(h,l,170,ab,{sure:isTrue(h,ab),knock:0,heavy:true,stop:.05,shake:.3,sfx:["hitHeavy","root"],each:e=>C.status(e,"root",{src:h,dur:2})});plant(x+aim.dx*1.9,z+aim.dz*1.9,true);if(l.length)C.gain(10)}},
   {id:"dr_moon",name:"Three Friends on the Grass",icon:{glyph:"fullmoon",school:"glass"},school:"glass",range:8,ult:true,cd:1,lock:2.5,move:0,anim(h){become(h,"gardener",true);h.face=PI;return"sitdown"},
    desc:`Three old friends sit down under a full moon.\nThen the moon comes down: ${num(2700)} damage to all near you.`,use(h,aim,ab){friends(h,ab,aim)}}
  ]},"melee",{enumerable:true,get(){return now()!=="gardener"}});
let vk=0;
/* the ultimate. Nobody says anything for a second. Then the moon comes to see what they are doing */
function friends(h,ab,aim){
  const X=h.x,Z=h.z,A=area(h),R=8*A,HIT=1.72,N=70,face=h.face=PI,L=C.circle("hero",X,Z,R),wolf=h.drBody.wolf;let gx=X+sin(face)*3.4,gz=Z+cos(face)*3.4;if(L.length){let sx=0,sz=0;for(const e of L){sx+=e.x;sz+=e.z}const p={x:sx/L.length-X,z:sz/L.length-Z},d=hyp(p.x,p.z)||1,q=clamp(d,2.6,5);gx=X+p.x/d*q;gz=Z+p.z/d*q}
  C.status(h,"fortify",{dur:2.4,src:h});h.inv=Math.max(h.inv,2);sfx("moon",{pitch:.7,vol:1.2});sfx("leaf",{pitch:.7});fx("ring",X,Z,R,{school:"glass",dur:1.1});fx("ground",X,Z,R*.75,{school:"verdant",dur:5});for(const e of L){C.interrupt(e);C.status(e,"root",{src:h,dur:1.8})}
  /* grass, all at once */
  const g=inst("drblade","drblade",BLADE,N),f=inst("drstem","drstem",STEMF,16);
  /* the friends: grey to the left, white to the right, as always */
  const s=sin(face),c=cos(face),wx=X-c*-1.75-s*.35,wz=Z+s*-1.75-c*.35,sx=X+c*-2.05-s*.5,sz=Z-s*-1.9-c*.5,sn=solid("drsnake",SNAKEP),moon=newMoon(),ent={alive:true,x:wx,z:wz,y:0,moving:0,statuses:[]};let up=false,howl=false;
  prop({dur:HIT+1,drop(){give("drblade",g);give("drstem",f);give("drsnake",sn);moon.drop();if(up&&h.model!==wolf)NB.scene.remove(wolf.root)},update(dt,o){const t=o.t,out=one((t-HIT-.45)/.5);
    for(let i=0;i<N;i++){const a=i*2.39996,r=.8+R*.8*Math.sqrt((i+.5)/N),u=ease(one((t-r*.035)/.22));set(g,i,X+sin(a)*r,-.75*(1-u)-1*out,Z+cos(a)*r,.12*sin(t*3+a),a,.1*sin(t*2.6+r),(1+.4*((i*7)%5)/5)*(.2+.8*u))}for(let i=0;i<16;i++){const a=i*2.39996+1,r=1.6+R*.7*Math.sqrt((i+.5)/16),u=ease(one((t-.12-r*.04)/.25));set(f,i,X+sin(a)*r,-.9*(1-u)-1.2*out,Z+cos(a)*r,.1*sin(t*2+a),a,.1*sin(t*2.4+r),(.8+.1*(i%4))*(.2+.8*u))}g.instanceMatrix.needsUpdate=f.instanceMatrix.needsUpdate=true;
    if(h.model!==wolf){if(!up){up=true;NB.scene.add(wolf.root);wolf.play("sit",{loop:true})}const u=ease(one((t-.1)/.2)),e=one((t-HIT-.35)/.25),k=Math.max(.01,u*(1-e));wolf.root.position.set(wx,0,wz);wolf.root.rotation.y=face-.35;if(!howl&&t>.95){howl=true;wolf.play("sithowl",{loop:true})}wolf.update(dt,ent);wolf.root.scale.setScalar(k)}
    {const u=ease(one((t-.18)/.25)),e=one((t-HIT-.3)/.3);sn.position.set(sx-s*.3,-2.6*(1-u)-2.8*e*e,sz-c*.3);sn.rotation.set(-.12+.05*sin(t*3),face+.35+(1-u)*2,.04*sin(t*2.2));sn.scale.setScalar(.64)}
    /* the moon: comes up over the trees, stops, looks, and falls */
    const u=ease(one((t-.12)/.55)),d=one((t-HIT+.26)/.26),e=one((t-HIT-.16)/.3),b=t>HIT?.4*Math.exp(-(t-HIT)*9)*Math.abs(sin((t-HIT)*18)):0,S=(.4+.85*u+.45*d*d)*A;moon.set(lerp(X+lerp(3,.0,u),gx,d),lerp(lerp(.2,2.8,u),S,d*d)+b+1.6*sin(d*PI),lerp(Z-lerp(6.5,1.9,u),gz,d),S*(1+.3*e)*Math.max(.03,u),(t<HIT?.95-.25*d:1)*(1-e)*u,.12*sin(t*1.4)-1.5*d,d>0?(t<HIT?.15+.85*d*d:1-e):.12*u)}});
  light(X,5,Z,"glass",50,1.5,16);later(h,.95,()=>{sfx("hound",{pitch:.7,vol:.9});for(let i=0;i<2;i++)later(h,i*.16,()=>fx("ring",wx,wz,1.6+i*1.2,{school:"glass",dur:.4}))});later(h,HIT-.26,()=>{sfx("swingHeavy",{pitch:.45});sfx("gust",{pitch:.6})});
  later(h,HIT,()=>{sfx("bossSlam",{pitch:.75,vol:1.2});sfx("bell",{pitch:.4,vol:1.2});sfx("glassBreak",{pitch:.6});fx("explode",gx,gz,R*.75,{school:"glass",dur:.6});for(let i=0;i<4;i++)later(h,i*.06,()=>fx("ring",gx,gz,R*(.4+i*.22),{school:i%2?"radiant":"glass",dur:.45,fill:!i}));for(let i=0;i<8;i++){const a=i/8*TAU;fx("burst",gx+sin(a)*3,.5,gz+cos(a)*3,{school:i%2?"verdant":"glass",n:9,speed:10,size:.26,up:7})}fx("column",gx,gz,{school:"glass",dur:.5,r:1.8});fx("ground",gx,gz,4.6,{school:"glass",dur:6});light(gx,3,gz,"glass",90,.5,20);
    hit(h,join(C.circle("hero",h.x,h.z,R),C.circle("hero",gx,gz,R*.7)),2700,ab,{interrupt:true,knock:16,heavy:true,stop:.12,shake:.95,sfx:"hitHeavy",from:{x:gx,z:gz}});h.vars.due="moon";for(let i=0;i<2;i++)plant(h.x+(i?1.6:-1.6)*c,h.z-(i?1.6:-1.6)*s,false)})}

/* ================= 6. the 21 forms: twelve blows (seven of them once for every shape), six after a change, three arts ================= */
const M=(name,w,wind,chain,lock,anim,o)=>{const s=o.start;return Object.assign({name,w,wind,chain,lock,anim,move:.3,school:"radiant"},o,{start(h,q,ab,c){if(h.bat)h.bat.r=Math.min(h.bat.r,3.8);if(s)s(h,q,ab,c)}})};
/* light blows fill the honey, turn the sky, and as the wolf they count and open wounds */
const lightly=(h,l,more)=>{const v=h.vars;C.gain(more?1:4);if(shapeOf(h)==="wolf"){point(h,1);for(const e of l)if(e.alive)C.status(e,"dr_rake",{src:h,power:1+(h.mods.drBleed||0)})}};
const bl=(h,l,d,ab,o={})=>{const n=hit(h,l,d,ab,o);if(n&&!ab.slot)lightly(h,l,!!o.kind);return n};
/* what a light blow is worth: the sun that is due, and a new body */
const sun=(h,x,z)=>{const v=h.vars;let k=first(h);if(shapeOf(h)==="gardener"){if(v.due!=="moon"){k*=1+DUE+(h.mods.drDue||0);fx("ring",h.x,h.z,1.3,{school:"radiant",dur:.24})}v.due="moon"}return k};
const heavy=(h,x,z)=>might(h,x,z)*first(h);
/* a seed in the air: always finds its foe, bursts into small suns */
function seed(h,q,c,d,ab,o={}){const t=c.target&&c.target.alive?c.target:null,g=t||q.clamp(7.4),a=h.face,x0=h.x+sin(a)*.8+cos(a)*(o.side??.3),z0=h.z+cos(a)*.8-sin(a)*(o.side??.3),D=clamp(hyp(g.x-x0,g.z-z0)*.021,.07,.17),m=solid("drseed",SEEDP),k=o.bow||0;
  prop({dur:D,drop(){give("drseed",m)},update(dt,p){const e=one(p.t/D),x=t?t.x:g.x,z=t?t.z:g.z,w=sin(e*PI);m.position.set(lerp(x0,x,e)+cos(a)*k*w,lerp(1.35,1.05,e)+w*(.35+Math.abs(k)*.2),lerp(z0,z,e)-sin(a)*k*w);m.rotation.set(p.t*22,Math.atan2(x-x0,z-z0),0);m.scale.setScalar((o.s||1.35)*(1+.2*w))}});
  fx("beam",x0,1.35,z0,lerp(x0,g.x,.55),1.35,lerp(z0,g.z,.55),{school:"radiant",w:.16,dur:.14});
  later(h,D,()=>{const x=t?t.x:g.x,z=t?t.z:g.z,l=t&&t.alive?[t]:C.circle("hero",x,z,1.1);fx("burst",x,1.1,z,{school:"radiant",n:9,speed:6,size:.18,up:3});fx("ring",x,z,.95,{school:"radiant",dur:.18});light(x,1.2,z,"radiant",16,.12,5);bl(h,l,d,ab,{knock:2,from:{x:x0,z:z0},shake:.07,kind:o.kind,stop:o.kind?0:undefined,sfx:o.kind?"glassShot":["hitSteel","glassShot"]})})}
const paws=(h,q,d,r,arc,o={})=>{const a=q.ang;for(let i=-1;i<2;i++)fx("slash",h.x,h.z,a+i*.07*d,{school:i?"verdant":"radiant",len:r*(1-.1*Math.abs(i)),arc,y:.75+i*.2,dir:d,heavy:!i&&o.heavy})};
const claws=(h,q,d,r,y=.8)=>{for(let i=0;i<3;i++)fx("slash",h.x,h.z,q.ang+(i-1)*.16*d,{school:"gale",len:r-.12*i,arc:1.5,y:y-.2+i*.2,dir:d})};
const near=(h,q,c,ox,r)=>{const t=c.target;return t&&t.alive&&NB.dist(h,t)-t.r<r?{x:t.x,z:t.z}:{x:h.x+q.dx*ox,z:h.z+q.dz*ox}};
/* a goal that keeps some distance from him, so that a large thing does not land on his own hat */
const off=(h,q,c,max,least)=>{const p=goal(h,q,c,max),d=hyp(p.x-h.x,p.z-h.z);if(d>=least)return p;const a=d>.4?Math.atan2(p.x-h.x,p.z-h.z):h.face;return{x:h.x+sin(a)*least,z:h.z+cos(a)*least}};
const by3=(g,b,w)=>h=>{const s=shapeOf(h);return s==="bear"?b:s==="wolf"?w:g};

const SHARED={
 LH:M("The Wolf Cuts In",3,.3,.74,.94,by3("whistle","roar","howl"),{range:7.6,lunge:4,gap:3,school:"gale",desc:`A grey friend jumps through the foe and lifts it: ${num(105)} damage.`,
  start(h,q,ab,c){sfx("bow",{pitch:1.5,vol:.5});sfx("growl",{pitch:1.4,vol:.7});const p=goal(h,q,c,6),a=q.ang+1.25;fx("ring",p.x,p.z,1.3,{school:"gale",dur:h.formHit});wolfPass(p.x,p.z,a,.36,6.4,1.5,.85,Math.max(0,h.formHit-.17))},
  use(h,q,ab,c){const p=goal(h,q,c,6),k=heavy(h,p.x,p.z);sfx("bite");for(const i of[-1,1])fx("slash",p.x-sin(q.ang+1.25),p.z-cos(q.ang+1.25),q.ang+1.25+i*.2,{school:"gale",len:2.9,arc:1.7,y:1+i*.2,dir:i,heavy:i>0});bl(h,C.circle("hero",p.x,p.z,1.9*area(h)),105*k,ab,{heavy:true,sfx:["hitHeavy","swingHeavy"],each:e=>C.lift(e,2.3,.85)})}}),
 LLH:M("The Scholar Stands Up",3,.34,.84,1.04,by3("stomp","stamp","howl"),{range:7,lunge:3.6,gap:2.6,school:"glass",desc:`The white snake rises under the foe: ${num(158)} damage and a root.`,
  start(h,q,ab,c){sfx("root",{pitch:1.3});const p=goal(h,q,c,6);fx("ring",p.x,p.z,2.2,{school:"glass",dur:h.formHit})},
  use(h,q,ab,c){const p=goal(h,q,c,6),k=heavy(h,p.x,p.z),r=2.4*area(h);sfx("whip",{pitch:.7});sfx("slam",{pitch:1.1});snakeUp(p.x-sin(q.ang)*-.9,p.z-cos(q.ang)*-.9,q.ang+PI,1.05*area(h),.95);fx("explode",p.x,p.z,r,{school:"glass",dur:.4});fx("burst",p.x,.4,p.z,{school:"verdant",n:20,speed:8,size:.24,up:6});light(p.x,2.2,p.z,"glass",34,.28,9);bl(h,C.circle("hero",p.x,p.z,r),158*k,ab,{knock:0,heavy:true,shake:.26,from:p,sfx:"hitHeavy",each:e=>C.status(e,"root",{src:h,dur:1.2})})}}),
 LLLH:M("Three Friends",4,.3,1.02,1.24,by3("heavy3","fall","maul"),{range:7,lunge:4,gap:2,school:"verdant",desc:`First the wolf, then the snake, then a very large paw: ${num(240)} damage in all.`,
  start(h,q,ab,c){sfx("growl",{pitch:1.4});sfx("swingHeavy",{pitch:.6});const p=goal(h,q,c,6);fx("ring",p.x,p.z,2.8*area(h),{school:"verdant",dur:h.formHit+.34});wolfPass(p.x,p.z,q.ang-1.2,.32,6,1.4,.8,Math.max(0,h.formHit-.15));
    /* only its shadow comes early, the paw itself takes the last fifth of a second */const m=solid("drpaw",PAWP),s=flat("drshade",2,shadeTex,1),W=h.formHit+beat(h,.36);m.visible=s.visible=false;prop({dur:W+.42,drop(){give("drpaw",m);give("drshade",s)},update(dt,o){if(!h.alive)return false;const f=one((o.t-W+.2)/.2),e=one((o.t-W-.2)/.22),u=one(o.t/W);m.visible=f>0;s.visible=true;s.position.set(p.x,.07,p.z);s.rotation.set(-PI/2,0,0);s.scale.setScalar(area(h)*(.5+1.7*u*u));s.material.opacity=(.15+.45*u)*(1-e);m.position.set(p.x-sin(h.face)*(1-f)*1.2,.15+5.6*(1-f*f)-1.8*e*e,p.z-cos(h.face)*(1-f)*1.2);m.rotation.set(-.6*(1-f),h.face,0);m.scale.setScalar(1.5*area(h)*(.55+.45*f))}})},
  use(h,q,ab,c){const p=goal(h,q,c,6),x=p.x,z=p.z,k=heavy(h,x,z);claws({x:x-q.dx,z:z-q.dz},q,1,2.6);bl(h,C.circle("hero",x,z,2*area(h)),40*k,ab,{knock:0,sfx:"bite",stop:.02});
    later(h,beat(h,.17),()=>{snakeUp(x+cos(q.ang)*.9,z-sin(q.ang)*.9,q.ang-1.9,.9,.6);fx("burst",x,.4,z,{school:"glass",n:14,speed:7,size:.22,up:5});bl(h,C.circle("hero",x,z,2.2*area(h)),55*k,ab,{kind:"second",knock:0,stop:.02,shake:.14,sfx:"hitSteel",school:"glass"})});
    later(h,beat(h,.36),()=>{const r=2.9*area(h);sfx("slam",{pitch:.7});thump(x,z,"verdant",2.4,34);fx("explode",x,z,r,{school:"verdant",dur:.42});fx("ground",x,z,2.6,{school:"verdant",dur:4});NB.hitstop(.06);NB.render.shake(.42);bl(h,C.circle("hero",x,z,r),145*k,ab,{kind:"second",knock:8,heavy:true,from:{x,z},sfx:"hitHeavy"})})}}),
 HL:M("Pollen",2,.18,.46,.62,by3("sneeze","blow","shake"),{range:6.4,lunge:1.5,gap:3.6,arc:3,school:"radiant",desc:`A cloud of pollen: ${num(45)} damage. Foes in front sneeze and are stunned.`,
  start(){sfx("paper",{pitch:1.2})},
  use(h,q,ab){const k=sun(h);sfx("fan",{pitch:.8});sfx("rain",{pitch:1.4,vol:.5});for(let i=0;i<9;i++){const a=q.ang+(((i*5)%9)/8-.5)*1.5,d=1.4+((i*7)%9)/9*4.4;later(h,d*.018,()=>fx("burst",h.x+sin(a)*d,.9,h.z+cos(a)*d,{school:i%3?"radiant":"verdant",n:9,speed:2.6,size:.3,up:1.2}))}fx("ring",h.x+q.dx*2.6,h.z+q.dz*2.6,2.6,{school:"radiant",dur:.34,fill:true});bl(h,front(h,q,1.9,6.4),45*k,ab,{interrupt:true,knock:3,sfx:"hitSteel",each:e=>C.status(e,"stun",{src:h,dur:.8})})}}),
 HHL:M("Somebody Planted That",2,.24,.62,.82,by3("stomp","stamp","claw1"),{range:7.4,lunge:2,gap:3,school:"verdant",desc:`Vines grow round a foe and hold it: ${num(80)} damage and a root.`,
  start(h,q,ab,c){sfx("root",{pitch:1.4});const p=goal(h,q,c,7);fx("ring",p.x,p.z,1.7,{school:"verdant",dur:h.formHit})},
  use(h,q,ab,c){const p=goal(h,q,c,7),k=sun(h);sfx("root",{pitch:.9});risen("vine",VINEP,5,p.x,p.z,1.15,1.05,1.15,{a0:q.ang,inn:true});fx("burst",p.x,.4,p.z,{school:"verdant",n:16,speed:6,size:.22,up:5});fx("ground",p.x,p.z,1.6,{school:"verdant",dur:3});bl(h,C.circle("hero",p.x,p.z,2*area(h)),80*k,ab,{knock:0,heavy:true,from:p,sfx:["hitHeavy","root"],each:e=>C.status(e,"root",{src:h,dur:1.2})})}})
};
const OWN={gardener:{
 L:M("Sun Seed",1,.14,.32,.44,"attack1",{range:7.6,lunge:0,desc:`Flick a glowing seed at a foe for ${num(22)} damage.`,
  start(){sfx("bow",{pitch:1.4,vol:.6})},use(h,q,ab,c){seed(h,q,c,22*sun(h),ab)}}),
 LL:M("Another One",1,.14,.32,.44,"attack2",{range:7.6,lunge:0,desc:`A second seed, from the other side: ${num(22)} damage.`,
  start(){sfx("bow",{pitch:1.55,vol:.6})},use(h,q,ab,c){seed(h,q,c,22*sun(h),ab,{side:-.4,bow:-.6})}}),
 LLL:M("The Whole Bag",1,.16,.38,.54,"attack3",{range:7.6,lunge:0,desc:`Three seeds at once for ${num(12)} damage each.`,
  start(){sfx("paper",{pitch:1.3})},use(h,q,ab,c){const k=sun(h);[0,-1.5,1.5].forEach((b,i)=>later(h,beat(h,i*.05),()=>seed(h,q,c,12*k,ab,{bow:b,s:1.15,kind:i?"second":undefined})))}}),
 LLLL:M("Sunflower",2,.36,.66,.86,"call",{range:7.6,lunge:0,desc:`A sunflower as large as a table falls on the foe: ${num(80)} damage.`,
  start(h,q,ab,c){sfx("leaf",{pitch:.7});drop(h,"sunh",SUNHEAD,q,c,{max:7,r:1.8*area(h),school:"radiant",tail:.42,y:4.8,y0:.35,s:1.45*area(h),sink:1.2,spin:4})},
  use(h,q,ab,c){const p=goal(h,q,c,7),r=2*area(h),k=sun(h);sfx("slam",{pitch:1.15});sfx("artDrum",{pitch:1.1});fx("explode",p.x,p.z,r,{school:"radiant",dur:.36});for(let i=0;i<8;i++){const a=i/8*TAU;fx("burst",p.x+sin(a)*1.2,.3,p.z+cos(a)*1.2,{school:"radiant",n:4,speed:6,size:.2,up:5})}light(p.x,1.6,p.z,"radiant",38,.25,9);bl(h,C.circle("hero",p.x,p.z,r),80*k,ab,{knock:9,heavy:true,shake:.24,stop:.04,from:p,sfx:"hitHeavy"})}}),
 H:M("Moonfall",3,.3,.72,.92,"heavy1",{school:"glass",range:8.6,lunge:0,desc:`Moonlight falls on a foe up to 9 steps away for ${num(100)}.`,
  start(h,q,ab,c){sfx("moon",{pitch:1.2});moonfall(h,q,c,{max:8,r:1.6*area(h),tail:.3,y:4.6,s:.62*area(h),dx:-1.4,dz:-1.4})},
  use(h,q,ab,c){const p=goal(h,q,c,8),r=1.8*area(h),k=heavy(h,p.x,p.z);sfx("bell",{pitch:1.3,vol:.7});sfx("glassBreak",{pitch:.9,vol:.8});fx("column",p.x,p.z,{school:"glass",dur:.32,r:.9});fx("explode",p.x,p.z,r,{school:"glass",dur:.36});light(p.x,2,p.z,"glass",36,.25,9);bl(h,C.circle("hero",p.x,p.z,r),100*k,ab,{knock:5,heavy:true,shake:.24,stop:.04,from:p,sfx:"hitHeavy"})}}),
 HH:M("Half a Moon",3,.32,.78,.98,"heavy2",{school:"glass",range:9,lunge:0,desc:`Mow with a flying half moon: ${num(100)} damage to all in a line.`,
  start(){sfx("swingHeavy",{pitch:.9})},
  use(h,q,ab){const m=solid("drsickle",SICKLE),x0=h.x,z0=h.z,a=q.ang,L=9*area(h),D=.34,met=new Set(),k=heavy(h,x0+q.dx*2,z0+q.dz*2);sfx("moon",{pitch:1.5});sfx("rake",{pitch:1.2});fx("slash",x0,z0,a,{school:"glass",len:3,arc:2.6,y:.9,heavy:true});
    prop({dur:D+.14,drop(){give("drsickle",m)},update(dt,o){const f=one(o.t/D),d=1+L*ease(f),e=one((o.t-D)/.14);m.position.set(x0+sin(a)*d,.75,z0+cos(a)*d);m.rotation.set(0,a+o.t*21,0);m.scale.setScalar(1.55*area(h)*(1-e));if(!h.alive)return;const l=C.line("hero",x0,z0,a,d+.6,2.7*area(h)).filter(e=>!met.has(e));if(!l.length)return;const one1=!met.size;for(const e of l)met.add(e);bl(h,l,100*k,ab,{kind:one1?undefined:"second",knock:6,heavy:true,from:{x:x0,z:z0},shake:.24,stop:one1?.04:.02,sfx:["hitHeavy","glassShot"]})}})}}),
 HHH:M("The Whole Moon",4,.54,1.06,1.28,"heavy3",{school:"glass",range:8.4,lunge:0,desc:`Call down a full moon: ${num(205)} damage around it and a stun.`,
  start(h,q,ab,c){sfx("moon",{pitch:.8});moonfall(h,q,c,{max:7.5,r:3*area(h),tail:.42,y:5,s:1.2*area(h),dx:-1.2,dz:-1.2})},
  use(h,q,ab,c){const p=goal(h,q,c,7.5),r=3.2*area(h),k=heavy(h,p.x,p.z);sfx("bossSlam",{pitch:1});sfx("bell",{pitch:.7});fx("explode",p.x,p.z,r,{school:"glass",dur:.5});fx("ring",p.x,p.z,r*1.2,{school:"radiant",dur:.42});fx("ground",p.x,p.z,2.6,{school:"glass",dur:4});for(let i=0;i<7;i++){const a=i/7*TAU;fx("burst",p.x+sin(a)*1.8,.4,p.z+cos(a)*1.8,{school:"glass",n:6,speed:8,size:.24,up:6})}light(p.x,2.4,p.z,"glass",56,.35,12);bl(h,C.circle("hero",p.x,p.z,r),205*k,ab,{interrupt:true,knock:6,heavy:true,stop:.07,shake:.44,from:p,sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:1})})}})
},bear:{
 L:M("Paw",1,.15,.37,.5,"paw1",{school:"verdant",range:2.9,lunge:2.6,arc:2.8,desc:`A wide paw hits everybody in front for ${num(29)} damage.`,
  start(){sfx("swingHeavy",{pitch:1.05,vol:.7})},use(h,q,ab){const k=sun(h);paws(h,q,1,3.2*area(h),2.4);bl(h,front(h,q,2.6,3.2),29*k,ab,{knock:5,shake:.13,sfx:"palm"})}}),
 LL:M("Other Paw",1,.15,.37,.5,"paw2",{school:"verdant",range:2.9,lunge:2.6,arc:2.8,desc:`The other paw is just as wide: ${num(29)} damage.`,
  start(){sfx("swingHeavy",{pitch:1.15,vol:.7})},use(h,q,ab){const k=sun(h);paws(h,q,-1,3.2*area(h),2.4);bl(h,front(h,q,2.6,3.2),29*k,ab,{knock:5,shake:.13,sfx:"palm"})}}),
 LLL:M("Looking for Beetles",1,.18,.46,.62,"both",{school:"verdant",range:2.9,lunge:2.4,desc:`He digs with both paws, twice, for ${num(18)} damage each.`,
  start(){sfx("rake",{pitch:.8})},use(h,q,ab){const k=sun(h);[0,1].forEach(i=>later(h,beat(h,i*.18),()=>{const x=h.x+sin(h.face)*1.7,z=h.z+cos(h.face)*1.7;sfx("slam",{pitch:1.35-.1*i,vol:.7});fx("ring",x,z,2,{school:"verdant",dur:.22,fill:true});fx("ground",x,z,1.2,{school:"steel",dur:2.4});fx("burst",x,.3,z,{school:"steel",n:12,speed:6,size:.24,up:6});bl(h,C.circle("hero",x,z,2.2*area(h)),18*k,ab,{knock:2,kind:i?"second":undefined,shake:.14,stop:i?0:.02,sfx:"palm"})}))}}),
 LLLL:M("Take a Seat",2,.36,.7,.9,"sit",{school:"verdant",range:2.8,lunge:3,gap:.9,arc:6.3,desc:`He sits down. Everybody under and around him takes ${num(92)}.`,
  start(){sfx("somersault",{pitch:.6})},use(h,q,ab,c){const p=near(h,q,c,1,2.4),k=sun(h),r=2.9*area(h);sfx("bossSlam",{pitch:1.15});sfx("artDrum",{pitch:.7});thump(h.x+q.dx*.7,h.z+q.dz*.7,"verdant",2.3,28);fx("explode",h.x+q.dx*.7,h.z+q.dz*.7,r*.9,{school:"verdant",dur:.36});fx("ring",h.x,h.z,r,{school:"radiant",dur:.3});bl(h,C.circle("hero",h.x+q.dx*.8,h.z+q.dz*.8,r),92*k,ab,{knock:15,heavy:true,stop:.05,shake:.36,from:h,sfx:"hitHeavy"})}}),
 H:M("Out of the Way",3,.31,.76,.96,"charge",{school:"verdant",range:3,lunge:7.6,gap:1,desc:`Head down, through up to 8 steps of garden: ${num(104)} damage.`,
  start(h){sfx("bullCharge",{pitch:.9});fx("trail",h,{school:"verdant",dur:h.formHit,w:.9});h.vars.runX=h.x;h.vars.runZ=h.z},
  use(h,q,ab,c){const v=h.vars,x=h.x+q.dx*1.4,z=h.z+q.dz*1.4,k=heavy(h,x,z),d=hyp(h.x-v.runX,h.z-v.runZ);sfx("slam",{pitch:.95});thump(x,z,"verdant",1.9,28);fx("explode",x,z,2*area(h),{school:"verdant",dur:.3});fx("slash",h.x,h.z,q.ang,{school:"radiant",len:3,arc:2,y:.9,heavy:true});
    const t=c.target;bl(h,join(t&&t.alive&&NB.dist(h,t)-t.r<3.2?[t]:[],join(front(h,q,2.2,3),d>1?C.line("hero",v.runX,v.runZ,q.ang,d+1,2.4):[])),104*k,ab,{knock:16,heavy:true,shake:.32,stop:.05,sfx:["hitHeavy","slam"]})}}),
 HH:M("Scratching His Back",3,.36,.82,1.02,"around",{school:"verdant",range:3.4,lunge:3.2,arc:6.3,desc:`Up on two legs and once round: ${num(104)} damage to all near him.`,
  start(){sfx("growl",{pitch:.8});sfx("swingHeavy",{pitch:.7})},use(h,q,ab){const r=4.1*area(h),k=heavy(h,h.x+q.dx*2,h.z+q.dz*2);for(const i of[0,1])fx("slash",h.x,h.z,q.ang+i*PI,{school:i?"radiant":"verdant",len:r-.3*i,arc:3.6,y:1.2-.3*i,dir:1,heavy:true});fx("ring",h.x,h.z,r,{school:"verdant",dur:.32});sfx("fanBig",{pitch:.9});for(let i=0;i<6;i++){const a=q.ang+i*1.05;fx("burst",h.x+sin(a)*2.6,.8,h.z+cos(a)*2.6,{school:"verdant",n:5,speed:6,size:.2,up:3})}bl(h,C.circle("hero",h.x,h.z,r),104*k,ab,{knock:11,heavy:true,shake:.28,stop:.04,sfx:["hitHeavy","palm"]})}}),
 HHH:M("Falling Over on Purpose",4,.56,1.1,1.34,"fall",{school:"verdant",range:3.6,lunge:4,gap:1.6,arc:3,desc:`He stands up tall and lets go: ${num(205)} damage in front and a stun.`,
  start(h,q){sfx("growl",{pitch:.55});fx("aura",h,{school:"verdant",dur:h.formHit,r:1.4})},use(h,q,ab){const x=h.x+q.dx*2,z=h.z+q.dz*2,r=3.3*area(h),k=heavy(h,x,z);sfx("bossSlam",{pitch:.8,vol:1.2});sfx("slam",{pitch:.7});thump(x,z,"verdant",2.8,38);for(let i=0;i<3;i++)later(h,i*.05,()=>fx("ring",x,z,r*(.6+.3*i),{school:i%2?"steel":"verdant",dur:.36,fill:!i}));fx("ground",x,z,2.8,{school:"steel",dur:5});for(let i=0;i<8;i++){const a=i/8*TAU;fx("burst",x+sin(a)*2,.2,z+cos(a)*2,{school:"steel",n:6,speed:7,size:.3,up:6})}light(x,1.4,z,"verdant",46,.32,11);bl(h,C.circle("hero",x,z,r),205*k,ab,{interrupt:true,knock:4,heavy:true,stop:.08,shake:.55,from:{x:h.x,z:h.z},sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:1})})}})
},wolf:{
 L:M("Claw",1,.08,.21,.32,"claw1",{school:"gale",range:2.5,lunge:3,gap:.9,arc:2,desc:`A fast claw for ${num(15)} damage. It bleeds and gives a point.`,
  start(){sfx("swing",{pitch:1.5,vol:.7})},use(h,q,ab){const k=sun(h);claws(h,q,1,2.7*area(h));bl(h,front(h,q,2,2.8),15*k,ab,{knock:1,sfx:"stab",shake:.06,stop:.014})}}),
 LL:M("Other Claw",1,.08,.21,.32,"claw2",{school:"gale",range:2.5,lunge:3,gap:.9,arc:2,desc:`And back again for ${num(15)}. It bleeds and gives a point.`,
  start(){sfx("swing",{pitch:1.65,vol:.7})},use(h,q,ab){const k=sun(h);claws(h,q,-1,2.7*area(h));bl(h,front(h,q,2,2.8),15*k,ab,{knock:1,sfx:"stab",shake:.06,stop:.014})}}),
 LLL:M("Too Many Claws",1,.1,.34,.46,"rake",{school:"gale",range:2.5,lunge:3,gap:.9,desc:`Three claws in one jump for ${num(11)} each. Every one gives a point.`,
  start(){sfx("swing",{pitch:1.3})},use(h,q,ab){const k=sun(h);[0,1,2].forEach(i=>later(h,beat(h,i*.065),()=>{claws(h,{ang:h.face},i%2?-1:1,2.9*area(h),.6+i*.3);bl(h,C.cone("hero",h.x,h.z,h.face,2.2,3*area(h)),11*k,ab,{knock:1,kind:i?"second":undefined,stop:i?0:.016,shake:.07,sfx:"stab"})}))}}),
 LLLL:M("Straight Through",2,.18,.46,.6,"pounce",{school:"gale",range:4,lunge:2,gap:1.4,desc:`Jump right through the foe and out behind it: ${num(58)} damage.`,
  start(){sfx("growl",{pitch:1.6,vol:.6})},use(h,q,ab,c){const k=sun(h),a=q.ang,t=c.target,d=t&&t.alive?NB.dist(h,t)+t.r+1.5:4,x0=h.x,z0=h.z;sfx("dash",{pitch:1.2});fx("trail",h,{school:"gale",dur:.2,w:.8});bl(h,C.line("hero",x0,z0,a,d+.8,2.4*area(h)),58*k,ab,{knock:3,heavy:true,shake:.2,stop:.03,sfx:["hitHeavy","stab"]});for(let i=0;i<3;i++)fx("slash",x0+sin(a)*d*.5,z0+cos(a)*d*.5,a+(i-1)*.5,{school:"gale",len:3.2,arc:1.6,y:.6+i*.3,dir:i%2?1:-1,heavy:i===1});if(!C.flag(h,"root"))travel(h,x0+sin(a)*d,z0+cos(a)*d,.13,{hop:.5})}}),
 H:M("Teeth",3,.24,.58,.76,"bite",{school:"gale",range:2.8,lunge:7.4,gap:.9,desc:`Leap at a foe up to 8 steps away and bite for ${num(88)}.`,
  start(h){sfx("growl",{pitch:1.2});fx("trail",h,{school:"gale",dur:h.formHit})},use(h,q,ab,c){const p=near(h,q,c,1.3,3),k=heavy(h,p.x,p.z);jaws(h,p.x,p.z,q.ang,1.2);sfx("bite",{pitch:.9,vol:1.2});bl(h,join(c.target&&c.target.alive&&NB.dist(h,c.target)-c.target.r<3?[c.target]:[],front(h,q,1.7,2.9)),88*k,ab,{knock:4,heavy:true,shake:.24,stop:.045,sfx:"hitHeavy"})}}),
 HH:M("Does Not Let Go",3,.28,.68,.86,"shake",{school:"gale",range:2.8,lunge:4,gap:.9,arc:4,desc:`Bite and shake: ${num(92)} damage around him, and foes are slowed.`,
  start(){sfx("growl",{pitch:.95})},use(h,q,ab,c){const p=near(h,q,c,1.4,3),k=heavy(h,p.x,p.z),r=3.2*area(h);jaws(h,p.x,p.z,q.ang+.6,1.1);sfx("bite",{pitch:.75});fx("slash",h.x,h.z,q.ang,{school:"gale",len:r,arc:4.6,y:.9,dir:1,heavy:true});later(h,.09,()=>fx("slash",h.x,h.z,q.ang+.4,{school:"gale",len:r*.9,arc:4,y:1.2,dir:-1}));bl(h,front(h,q,4.6,3.2),92*k,ab,{knock:8,heavy:true,shake:.26,stop:.045,sfx:["hitHeavy","bone"],each:e=>C.status(e,"chill",{src:h})})}}),
 HHH:M("The Old Appetite",4,.42,.9,1.1,"maul",{school:"gale",range:3,lunge:6,gap:.9,desc:`High up, and down with all four paws and the teeth: ${num(185)} damage.`,
  start(){sfx("growl",{pitch:.7});sfx("leap",{pitch:.9})},use(h,q,ab,c){const p=near(h,q,c,1.3,3),k=heavy(h,p.x,p.z),r=2.6*area(h);jaws(h,p.x,p.z,q.ang,1.8);sfx("bite",{pitch:.6,vol:1.3});sfx("slam",{pitch:1.05});thump(p.x,p.z,"gale",2,30);for(let i=0;i<4;i++)fx("slash",p.x-q.dx,p.z-q.dz,q.ang+(i-1.5)*.4,{school:"gale",len:3,arc:1.3,y:.5+i*.25,dir:i%2?1:-1,heavy:true});bl(h,C.circle("hero",p.x,p.z,r),185*k,ab,{interrupt:true,knock:6,heavy:true,stop:.07,shake:.42,from:p,sfx:"hitHeavy",each:e=>C.status(e,"dr_rake",{src:h,stacks:3,power:1+(h.mods.drBleed||0)})})}})
}};
/* the bite itself, for everybody who was looking elsewhere: two rows of light that shut */
const FANG=()=>{const l=[];for(let i=0;i<7;i++){const q=(i-3)*.3;l.push([cone(i===1||i===5?.12:.085,i===1||i===5?.62:.38,5),"#f6fbff",{p:[sin(q)*.95,(i===1||i===5?-.31:-.19),cos(q)*.95],r:[PI,0,0],glow:1.5,grad:0}])}l.push([tor(.95,.05,5,18,2.1),"#d5ecff",{r:[PI/2,0,PI/2+1.05-PI],p:[0,0,0],glow:1,grad:0}]);return l};
function jaws(h,x,z,a,s){const u=solid("drfang",FANG),d=solid("drfang",FANG);prop({dur:.2,drop(){give("drfang",u);give("drfang",d)},update(dt,o){const k=one(o.t/.05),e=one((o.t-.12)/.08),g=.75*(1-k*k);for(const[m,i]of[[u,1],[d,-1]]){m.position.set(x-sin(a)*.55*s,.95+i*(g+.12)*s,z-cos(a)*.55*s);m.rotation.set(i>0?0:PI,i>0?a:-a+PI,0,"YXZ");m.scale.setScalar(s*(1-e))}}});light(x,1,z,"gale",24,.16,7)}
const ALL={gardener:Object.assign({},OWN.gardener,SHARED),bear:Object.assign({},OWN.bear,SHARED),wolf:Object.assign({},OWN.wolf,SHARED)};

/* a body that is only borrowed for a moment, inside one blow */
const flash=(h,s,anim,sec,hitAt)=>{const v=h.vars;v.borrow=sec;v.borrowT=NB.time;wear(h,s);puff(h,s);sfx("grown",{pitch:s==="bear"?.7:s==="wolf"?1.3:1,vol:.6});h.model.play(anim,{dur:sec*1.1,hit:hitAt})};
NB.forms[ME]=Object.defineProperty({shapes:ALL,become,fuse:{
 "2L":M("And Again, and Again",4,.12,.66,.84,"latch",{school:"gale",range:2.8,lunge:4,gap:.9,desc:`Two quick bites and a long one: ${num(205)} damage. Gives 3 points.`,
  start(){sfx("growl",{pitch:1.3})},
  use(h,q,ab,c){const k=sun(h)*c.power;[45,45,115].forEach((d,i)=>later(h,beat(h,[0,.12,.29][i]),()=>{const g={ang:h.face,dx:sin(h.face),dz:cos(h.face)},p=near(h,g,c,1.3,3.4),last=i===2;jaws(h,p.x,p.z,h.face+(i-1)*.7*(last?0:1),last?1.6:1);sfx("bite",{pitch:1.15-.2*i});if(last){thump(p.x,p.z,"gale",1.6,26);NB.hitstop(.05);NB.render.shake(.3)}bl(h,C.circle("hero",p.x,p.z,1.9*area(h)),d*k,ab,{kind:i?"second":undefined,knock:last?7:0,heavy:last,from:h,sfx:last?"hitHeavy":"stab"})}))}}),
 "2H":M("The Whole Family",4,.44,1.06,1.28,"howl",{school:"gale",range:7,lunge:2,gap:2.4,arc:6.3,desc:`He howls, and five grey cousins run through the foe: ${num(285)} damage.`,
  start(h,q,ab,c){sfx("hound",{pitch:.8,vol:1.1});const p=goal(h,q,c,6),D=h.formHit;fx("ring",p.x,p.z,3.2*area(h),{school:"gale",dur:D});for(let i=0;i<5;i++)wolfPass(p.x+(i-2)*.35,p.z+((i*3)%5-2)*.3,q.ang+i/5*TAU+.6,.34,9,1.55,.7,Math.max(0,D-.2+(i%3)*.035))},
  use(h,q,ab,c){const p=goal(h,q,c,6),k=heavy(h,p.x,p.z)*c.power,r=3.3*area(h);sfx("bite",{pitch:.7,vol:1.2});sfx("slam",{pitch:1});for(let i=0;i<6;i++)fx("slash",p.x,p.z,q.ang+i*1.05,{school:"gale",len:r,arc:1.4,y:.5+.18*i,dir:i%2?1:-1,heavy:i%2});fx("explode",p.x,p.z,r,{school:"gale",dur:.4});light(p.x,1.6,p.z,"gale",50,.32,11);bl(h,C.circle("hero",p.x,p.z,r),285*k,ab,{knock:7,heavy:true,stop:.07,shake:.48,from:p,sfx:"hitHeavy",each:e=>C.status(e,"dr_rake",{src:h,stacks:3,power:1+(h.mods.drBleed||0)})})}}),
 "3L":M("Applause",4,.27,.7,.92,"clap",{school:"verdant",range:3.6,lunge:4,gap:1.2,arc:3,desc:`Clap both paws round a foe: ${num(210)} damage and a short stun.`,
  start(){sfx("growl",{pitch:.7})},
  use(h,q,ab,c){const x=h.x+q.dx*2,z=h.z+q.dz*2,k=sun(h)*c.power;sfx("cymbalShut",{pitch:.7,vol:.8});sfx("artDrum",{pitch:.75});for(const d of[-1,1])fx("slash",h.x,h.z,q.ang+d*.45,{school:d>0?"verdant":"radiant",len:3.9*area(h),arc:1.7,y:1.1,dir:-d,heavy:true});fx("explode",x,z,2.4*area(h),{school:"verdant",dur:.36});fx("ring",x,z,3.2,{school:"radiant",dur:.3});light(x,1.5,z,"verdant",42,.28,10);bl(h,front(h,q,2.3,4.2),210*k,ab,{knock:9,heavy:true,stop:.06,shake:.36,sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:.7})})}}),
 "3H":M("Black Wind",4,.5,1.14,1.36,"blow",{school:"verdant",range:7,lunge:1,gap:3,arc:3,desc:`A deep breath, and a storm of leaves: ${num(265)} damage. All foes in front fly.`,
  start(h){sfx("gust",{pitch:.6});sfx("sackWind",{pitch:.8});fx("aura",h,{school:"hollow",dur:h.formHit,r:1.6})},
  use(h,q,ab,c){const k=heavy(h,h.x+q.dx*2.4,h.z+q.dz*2.4)*c.power,L=9*area(h),im=inst("drleaf","drleaf",()=>[[sph(.2,6,4),MOSS,{s:[.62,.14,1.25],glow:.3}],[sph(.12,5,4),"#cde88a",{p:[.02,.02,0],s:[.3,.2,1.6],glow:.6}]],44),x0=h.x,z0=h.z,a=q.ang,S=[0,1,2,3,4,5,6].map(()=>ghost("drpuff",PUFF,{opacity:.62,rim:.5}));sfx("bossRoar",{pitch:1,vol:1});sfx("gust",{pitch:.8});
    prop({dur:.62,drop(){give("drleaf",im);S.forEach(m=>give("drpuff",m))},update(dt,o){const t=o.t;for(let i=0;i<44;i++){const u=(((i*7)%44)/44-.5)*1.5,d=1+L*ease(one(t/(.34+.2*((i*3)%7)/7)))*(.45+.55*((i*5)%11)/11),e=one((t-.42)/.2);set(im,i,x0+sin(a+u)*d,.5+((i*3)%9)*.17+.4*sin(t*18+i),z0+cos(a+u)*d,t*13+i,a+i,t*9,1.35*(1-e)+.001)}im.instanceMatrix.needsUpdate=true;S.forEach((m,i)=>{const u=(i-3)*.2,d=1.2+L*(.62+.1*((i*3)%4))*ease(one((t-.015*i)/.4)),e=one((t-.26)/.3);m.position.set(x0+sin(a+u)*d,.8,z0+cos(a+u)*d);m.rotation.set(0,i*2+t*9,.2*sin(t*20+i));m.scale.setScalar(Math.max(.001,(.4+.75*ease(one(t/.25)))*(1-e)))})}});
    for(let i=0;i<4;i++)later(h,i*.05,()=>fx("slash",x0+sin(a)*i*1.5,z0+cos(a)*i*1.5,a,{school:i%2?"hollow":"verdant",len:3+i*.6,arc:1.9,y:1,dir:i%2?1:-1,heavy:true}));light(x0+sin(a)*3,1.6,z0+cos(a)*3,"verdant",50,.3,12);
    bl(h,join(C.cone("hero",x0,z0,a,1.75,L),C.circle("hero",x0,z0,2.2)),265*k,ab,{interrupt:true,knock:24,heavy:true,stop:.07,shake:.5,sfx:"hitHeavy"})}}),
 "4L":M("Weeding",4,.28,.72,.92,"heavy2",{school:"verdant",range:5.6,lunge:2,gap:2,arc:4,desc:`One long pull with the rake: ${num(190)} damage. Foes come along.`,
  start(){sfx("rake",{pitch:.7,vol:1.2})},
  use(h,q,ab,c){const k=sun(h)*c.power,r=6*area(h),l=front(h,q,2.6,6);for(let i=0;i<4;i++)fx("slash",h.x,h.z,q.ang+(i-1.5)*.12,{school:i%2?"radiant":"verdant",len:r*(1-.1*i),arc:2.6,y:.35+.1*i,dir:-1,heavy:!i});sfx("root",{pitch:1.2});for(let i=0;i<5;i++){const a=q.ang+(i-2)*.42;fx("burst",h.x+sin(a)*4,.2,h.z+cos(a)*4,{school:"verdant",n:9,speed:6,size:.24,up:7})}bl(h,l,190*k,ab,{knock:0,heavy:true,stop:.055,shake:.34,sfx:"hitHeavy"});for(const e of l)haul(e,h.x,h.z,2.3,.75)}}),
 "4H":M("Moonflower",4,.46,1.1,1.32,"heavy3",{school:"glass",range:8,lunge:0,desc:`A white flower opens under the foe, full of moonlight: ${num(260)} damage.`,
  start(h,q,ab,c){sfx("leaf",{pitch:.6});sfx("moon",{pitch:1});const p=goal(h,q,c,7.5);fx("ring",p.x,p.z,3*area(h),{school:"glass",dur:h.formHit});later(h,Math.max(0,h.formHit-.16),()=>{const g=goal(h,q,c,7.5);flower(g.x,g.z,1.5*area(h),1.05)})},
  use(h,q,ab,c){const p=goal(h,q,c,7.5),k=heavy(h,p.x,p.z)*c.power,r=3.3*area(h);sfx("lotus",{pitch:.7,vol:1.2});sfx("bell",{pitch:.8});fx("column",p.x,p.z,{school:"glass",dur:.5,r:1.2});fx("explode",p.x,p.z,r,{school:"glass",dur:.5});fx("ring",p.x,p.z,r*1.2,{school:"radiant",dur:.42});for(let i=0;i<8;i++){const a=i/8*TAU;later(h,.03*i,()=>fx("burst",p.x+sin(a)*1.6,.5,p.z+cos(a)*1.6,{school:"glass",n:6,speed:4,size:.24,up:8}))}light(p.x,2,p.z,"glass",60,.4,13);bl(h,C.circle("hero",p.x,p.z,r),260*k,ab,{interrupt:true,knock:4,heavy:true,stop:.075,shake:.5,from:p,sfx:"hitHeavy",each:e=>C.status(e,"root",{src:h,dur:1})})}})
},arts:{
 L2L3L:M("Who Are You Today",5,.2,1.4,1.62,"paw1",{school:"verdant",range:8,lunge:0,bat:false,desc:`Wolf, gardener and bear, one after the other: ${num(760)} damage in all.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,1.4);const p=goal(h,q,c,7);fx("ring",p.x,p.z,3.2*area(h),{school:"verdant",dur:1});sfx("drum",{pitch:1.2});flash(h,"wolf","pounce",.36,h.formHit)},
  use(h,q,ab,c){const A=area(h),t=c.target,P=()=>goal(h,q,c,7),p0=P(),d=t&&t.alive?NB.dist(h,t)+t.r+1.6:4.5,x0=h.x,z0=h.z;h.vars.fresh=0;
    /* the wolf goes through */
    sfx("bite",{pitch:.9});sfx("dash");fx("trail",h,{school:"gale",dur:.25,w:.9});for(let i=0;i<4;i++)fx("slash",p0.x,p0.z,q.ang+i*.8,{school:"gale",len:3.2,arc:1.6,y:.5+.25*i,dir:i%2?1:-1,heavy:i===1});bl(h,join(C.line("hero",x0,z0,q.ang,d+.6,3*A),C.circle("hero",p0.x,p0.z,2.4*A)),160,ab,{knock:0,heavy:true,stop:.05,shake:.3,sfx:"hitHeavy"});travel(h,x0+q.dx*d,z0+q.dz*d,.15,{hop:.6,done(){h.lock=1.1}});
    /* the gardener turns round and throws a sunflower */
    later(h,.2,()=>{const p=P();h.face=Math.atan2(p.x-h.x,p.z-h.z);flash(h,"gardener","call",.4,.26);drop({formHit:.28,formId:(h.formId||0)-1,face:h.face,mods:h.mods},"sunh",SUNHEAD,q,c,{max:7,r:2.2*A,school:"radiant",tail:.36,y:4.6,y0:.35,s:1.6*A,sink:1.2,spin:4});later(h,.28,()=>{const g=P();sfx("slam",{pitch:1.1});fx("explode",g.x,g.z,2.4*A,{school:"radiant",dur:.36});light(g.x,1.6,g.z,"radiant",44,.25,10);bl(h,C.circle("hero",g.x,g.z,2.6*A),200,ab,{kind:"second",knock:0,heavy:true,shake:.32,stop:.04,from:g,sfx:"hitHeavy",school:"radiant"})})});
    /* and the bear comes down on both */
    later(h,.62,()=>{const p=P(),a=h.face=Math.atan2(p.x-h.x,p.z-h.z),D=Math.max(0,hyp(p.x-h.x,p.z-h.z)-1.6);flash(h,"bear","fall",.62,.3);travel(h,h.x+sin(a)*D,h.z+cos(a)*D,.29,{hop:1.5,done(){h.lock=.4;const x=h.x+sin(h.face)*1.6,z=h.z+cos(h.face)*1.6,r=3.8*A;sfx("bossSlam",{pitch:.75,vol:1.2});thump(x,z,"verdant",3,44);for(let i=0;i<3;i++)later(h,i*.06,()=>fx("ring",x,z,r*(.6+.35*i),{school:["verdant","radiant","gale"][i],dur:.42,fill:!i}));fx("explode",x,z,r,{school:"verdant",dur:.5});fx("ground",x,z,3.2,{school:"steel",dur:5});light(x,2,z,"verdant",70,.45,14);NB.hitstop(.09);NB.render.shake(.65);bl(h,C.circle("hero",x,z,r),400,ab,{kind:"second",interrupt:true,knock:14,heavy:true,from:{x,z},sfx:["hitHeavy","artDrum"]})}})})}}),
 HH4LH:M("The Night Garden",5,.6,1.2,1.42,"call",{school:"glass",range:9,lunge:0,desc:`Flowers everywhere, and moonlight for every foe: ${num(740)} damage.`,
  start(h,q){h.inv=Math.max(h.inv,h.formHit+.3);sfx("leaf",{pitch:.6});sfx("moon",{pitch:.7,vol:1.2});const N=64,R=10*area(h),X=h.x,Z=h.z,im=inst("drstem","drstem",STEMF,64),W=h.formHit;prop({dur:W+1.05,drop(){give("drstem",im)},update(dt,o){const e=one((o.t-W-.6)/.45);for(let i=0;i<N;i++){const a=i*2.39996,r=1.1+(R-1)*Math.sqrt((i+.5)/N),u=ease(one((o.t-r*.045)/.2)),b=o.t>W?1+.25*Math.exp(-(o.t-W)*6)*sin((o.t-W)*22):1;set(im,i,X+sin(a)*r,-.95*(1-u)-1.2*e*e,Z+cos(a)*r,.16*sin(o.t*3+a),a,.1*sin(o.t*2.4+r),(1.15+.12*(i%4))*(.2+.8*u),(1.15+.12*(i%4))*(.2+.8*u)*b)}im.instanceMatrix.needsUpdate=true}});fx("ring",X,Z,R,{school:"glass",dur:W+.1});fx("ground",X,Z,R*.6,{school:"verdant",dur:5});light(X,4,Z,"glass",46,W+.3,16)},
  use(h,q,ab){const R=10*area(h),l=C.circle("hero",h.x,h.z,R);sfx("bell",{pitch:.6,vol:1.2});sfx("bossSlam",{pitch:1.1});for(let i=0;i<3;i++)later(h,i*.07,()=>fx("ring",h.x,h.z,R*(.4+.3*i),{school:i%2?"radiant":"glass",dur:.45,fill:!i}));l.slice(0,8).forEach((e,i)=>later(h,i*.015,()=>{fx("column",e.x,e.z,{school:"glass",dur:.45,r:.9});fx("explode",e.x,e.z,1.9,{school:"glass",dur:.4})}));light(h.x,3,h.z,"glass",80,.45,16);bl(h,l,740,ab,{interrupt:true,knock:4,heavy:true,stop:.09,shake:.6,sfx:"hitHeavy",each:e=>C.status(e,"root",{src:h,dur:1.2})})}}),
 LLH3H:M("He Brought the Robe Back",5,.62,1.24,1.46,"blow",{school:"radiant",range:8,lunge:0,bat:false,desc:`The famous robe falls over everybody: ${num(760)} damage and a stun.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.3);sfx("beads",{pitch:.8});sfx("bell",{pitch:1.2});const m=solid("drrobe",ROBEP),R=4.6*area(h),X=h.x,Z=h.z;{const p=off(h,q,c,6,3.3);fx("ring",p.x,p.z,R,{school:"radiant",dur:h.formHit})}
    during(h,.62,()=>give("drrobe",m),(t,w)=>{const p=off(h,q,c,6,3.3),f=ease(one(t/(w*.72))),d=one((t-w*.72)/(w*.28)),e=one((t-w-.34)/.26),s=lerp(.25,1,f*f)*R*.72,b=t>w?1+.12*Math.exp(-(t-w)*7)*sin((t-w)*30):1;m.position.set(lerp(X,p.x,f),lerp(1.2+2.6*sin(f*PI*.5),.55,d*d)+.1,lerp(Z,p.z,f));m.rotation.set(.5*(1-f)+.1*sin(t*13)*(1-d),h.face+(1-f)*5,.1*sin(t*11)*(1-d));m.scale.set(s*b*(1-e),s*(.5+.5*d)*(1-e)+.001,s*b*(1-e))})},
  use(h,q,ab,c){const p=off(h,q,c,6,3.3),r=4.7*area(h);sfx("fanBig",{pitch:.7});sfx("bossSlam",{pitch:.95});sfx("bell",{pitch:.5,vol:1.2});for(let i=0;i<4;i++)later(h,i*.05,()=>fx("ring",p.x,p.z,r*(.45+.22*i),{school:i%2?"glass":"radiant",dur:.42,fill:!i}));fx("explode",p.x,p.z,r,{school:"radiant",dur:.5});for(let i=0;i<9;i++){const a=i/9*TAU;fx("burst",p.x+sin(a)*r*.8,.4,p.z+cos(a)*r*.8,{school:"radiant",n:8,speed:6,size:.24,up:6})}light(p.x,2.6,p.z,"radiant",80,.5,16);bl(h,C.circle("hero",p.x,p.z,r),760,ab,{interrupt:true,knock:3,heavy:true,stop:.09,shake:.62,from:p,sfx:"hitHeavy",each:e=>C.status(e,"stun",{src:h,dur:1.2})})}})
}},"moves",{enumerable:true,get(){return ALL[now()]}});

/* ================= 7. the gardener: a very large bear who is careful where he puts his feet =================
   x: 0 size of the sun, 1 size of the moon, 2 how far both are lifted */
{
const QH={c:9,n:12,R:15,L:19,W:23},STEP=KH.STEP_L;
const TOR=[[-.2,.3,.28,0,.02],[-.06,.365,.36,0,.035],[.1,.375,.36,0,.03],[.26,.36,.31,0,.0],[.38,.29,.24,0,-.01],[.47,.17,.16,0,-.01],[.54,.06,.06]];
const skirt=(m,w,r0,r1,len)=>{const hx=sin(m)*r0,hz=cos(m)*r0;return(u,v)=>{const q=m-w+2*w*u,r=lerp(r0,r1,Math.pow(v,.8)),d=.018*sin(u*TAU*2.5+m)*v;return[sin(q)*(r+d)-hx,-v*len*(1-.05*sin(u*PI)),cos(q)*(r+d)-hz]}};
const drape=(cloth,par,m,r0,r1,len,y,o)=>{const dx=sin(m)*(r1-r0),dz=cos(m)*(r1-r0),L=hyp(dx,len,dz);return cloth(par,[sin(m)*r0,y,cos(m)*r0],L,Object.assign({axis:[dx,-len,dz],n:[sin(m),0,cos(m)],min:Math.max(-.05,hyp(dx,dz)/L*.4),legs:true,k:40,d:5,gr:9,cone:.4},o))};
const mitt=(y,k)=>[a(loft([[-.1,.06,.06],[-.05,.1,.09],[.03,.1,.09],[.08,.07,.07]],11,2.3),FUR,[0,y,0],k,0,{c2:FUR2,grad:.2}),a(ball,"#6d5560",[0,y-.01,.075*k],[.05*k,.045*k,.02*k],0,{grad:0}),...[-.066,-.022,.022,.066].map(x=>a(tube([[x,-.06,.05],[x*1.05,-.1,.085],[x*1.05,-.15,.08]],[.02,.017,.003],6,6),"#efe6cf",[0,y,0],k,0,{grad:0,glow:.15}))];
/* a hoe that was cut from living wood and has not noticed yet that it is a hoe */
const HOE=()=>{const petal=(x,y,z,r,c)=>[...[0,1,2,3,4].map(i=>a(ball,c,[x+cos(i*1.257)*r*.62,y+sin(i*1.257)*r*.62,z],[r*.5,r*.5,r*.24],0,{grad:0,glow:.25})),a(ball,SUN,[x,y,z+r*.18],[r*.3,r*.3,r*.22],0,{grad:0,glow:.8})],leaf=(x,y,z,r,q,s=1)=>a(ball,FERN,[x,y,z],[.055*s,.13*s,.02*s],[r,q,0],{c2:MOSS2});return[
  a(tube([[.02,-.92,0],[-.015,-.5,.012],[.02,-.05,-.01],[-.02,.4,.012],[.025,.8,-.01],[0,1.16,.0],[.0,1.36,.0]],[.03,.037,.034,.036,.034,.04,.032],8,36),"#8b5a34",0,1,0,{c2:"#5b3820",grad:.2}),a(rod(.034,.02,.07,7),STRAW2,[.02,-.94,0]),
  ...[-.28,-.24,-.2].map((y,i)=>a(ring(.041,.011,10,4),i%2?ROBE:ROBE2,[0,y,0],1,[PI/2+.1,0,0],{grad:0})),
  /* the head: a rake on one side, a hoe on the other */
  a(tube([[0,1.2,-.02],[0,1.25,.16],[0,1.23,.34],[0,1.1,.47]],[.036,.034,.032,.03],8,14),"#8b5a34",0,1,0,{c2:"#5b3820"}),a(slab(.36,.05,.045,.012),"#9aa08f",[0,1.09,.47],1,[.3,0,0],{c2:"#6e7466"}),...[-.15,-.075,0,.075,.15].map(x=>a(tube([[x,1.08,.47],[x*1.06,.97,.5],[x*1.1,.87,.47]],[.019,.015,.004],6,6),"#c9cdbb",0,1,0,{grad:0,glow:.12})),
  a(slab(.23,.27,.022,.01),"#a7ab9a",[0,1.12,-.17],1,[.5,0,0],{c2:"#6e7466"}),a(slab(.25,.03,.026,.008),"#e4e8d4",[0,1.0,-.235],1,[.5,0,0],{grad:0,glow:.15}),
  /* and it blossoms, all year round */
  leaf(.07,1.36,.02,0,.6),leaf(-.07,1.34,.02,.2,-.8),leaf(.05,.92,.05,.3,1.2,.8),leaf(-.06,.66,-.03,.2,-1,.7),...petal(.02,1.45,.03,.12,"#ffd0dc"),...petal(-.09,1.36,.06,.075,"#fffaf0"),...petal(.1,1.3,.07,.07,"#ffd0dc"),...petal(.05,.8,.05,.055,"#fffaf0")]};

DEF[ME]={color:"#a9dc8a",tip:[1.5,.16],ink:"#07060a",rimCol:"#cfe2ff",rim:.55,spinAt:.12,
 rig:{hip:.7,hipW:.17,thigh:.33,shin:.31,ankle:.09,chest:.2,shX:.37,shY:.36,ua:.35,fa:.35,neck:.52,neckZ:.1},
 build({add,pair,cloth,group,rig}){
  add("hips","drghips",()=>[a(loft([[-.24,.2,.19],[-.1,.32,.31,0,.01],[.08,.355,.36,0,.03],[.2,.33,.33,0,.03]],16),FUR,0,1,0,{c2:FUR2}),
    /* the robe out of the temple: he could not get it over his shoulders, so it became an apron */
    a(loft([[-.05,.372,.378,0,.035],[.04,.392,.402,0,.04],[.13,.378,.385,0,.035]],20),ROBE,0,1,0,{c2:ROBE2,fill:1.25}),a(ring(.385,.024,30,5),GOLD,[0,.12,.035],[1,1.02,1],[PI/2,0,0],{grad:0,glow:.15}),a(ring(.39,.02,30,5),TEAL,[0,-.02,.037],[1,1.02,1],[PI/2,0,0],{grad:0}),
    a(ball,ROBE,[.13,.05,.41],[.1,.085,.075],[0,0,.4],{c2:ROBE2,fill:1.3}),...[[.2,-.09,.43,.5],[.08,-.1,.45,-.15]].map(([x,y,z,r],i)=>a(sheet("drgk"+i,(u,v)=>[(u-.5)*lerp(.06,.15,v),-v*.27,.02*sin(v*6)],3,5,.02),i?ROBE:"#e98a60",[x-.03,y+.12,z],1,[0,0,r],{c2:ROBE2,grad:.05,fill:1.2}))]);
  for(const[n,m,w,r1,len]of[["F",-.32,.62,.47,.4],["B",PI,.95,.52,.46],["L",1.32,.62,.5,.43],["R",-1.42,.62,.5,.43]]){const s=drape(cloth,"hips",m,.37,r1,len,-.0),f=skirt(m,w,.37,r1,len);add(s,"drgs"+n,()=>silk("g"+n,f,9,6,[[.3,.42],[.7,.42]]))}
  add("chest","drgchest",()=>[a(loft(TOR,18,2.1),FUR,0,1,0,{c2:FUR2,grad:.12}),
    /* the crescent */
    a(tube([[-.25,.33,.225],[-.2,.17,.315],[0,.075,.372],[.2,.17,.315],[.25,.33,.225]],[[.014,.02],[.055,.045],[.075,.05],[.055,.045],[.014,.02]],8,20),"#fffbee",0,1,0,{glow:.45,grad:0}),
    /* a cord for the seed bag, and the bag */
    a(tube([[.27,.42,.12],[.12,.28,.31],[-.12,.05,.38],[-.33,-.08,.2]],[.017],6,18),STRAW2,0,1,0,{grad:0}),a(loft([[-.12,.05,.05],[-.08,.11,.09],[.02,.12,.095],[.08,.07,.06],[.12,.09,.075]],11),"#c9a468",[-.4,-.16,.13],1,[0,-.9,0],{c2:STRAW2,grad:.2}),...[[-.42,-.03,.17],[-.37,-.035,.2]].map(p=>a(ball,SUN,p,[.024,.018,.03],0,{glow:.9,grad:0})),
    /* moss that nobody ever told to stop */
    ...[[.3,.42,-.0,.17],[.19,.48,-.1,.15],[.37,.33,-.06,.13],[-.3,.42,-.0,.17],[-.19,.48,-.1,.15],[-.36,.34,-.07,.13],[0,.45,-.19,.17],[.1,.33,-.26,.14],[-.13,.3,-.27,.13]].map(([x,y,z,r],i)=>cushion(x,y,z,r,i%2?MOSS:"#9cc25e",{rz:-x*1.8,rx:z<-.15?-.9:0})),
    ...[[.3,.46,-.02,.27,1.1,.5],[.23,.5,-.1,.25,2.2,.45],[-.3,.46,-.02,.29,-1.1,.5],[-.22,.5,-.1,.24,-2.3,.45],[-.36,.4,.05,.2,-.5,.6],[.06,.5,-.17,.27,2.9,.5]].map(l=>frond(...l)),...shroom(-.26,.49,.05,1.15),...shroom(-.33,.45,.1,.8)]);
  pair("u",()=>[a(loft([[.11,.07],[.07,.145,.14],[-.04,.155,.15],[-.2,.13,.125],[-.37,.11,.108]],12),FUR,0,1,0,{c2:FUR2}),cushion(.06,.09,0,.12,MOSS,{rz:-.5}),cushion(.1,.02,.05,.08,"#9cc25e",{rz:-1})]);
  pair("f",()=>[a(loft([[.05,.112],[-.08,.12],[-.24,.105],[-.32,.085]],12),FUR,0,1,0,{c2:FUR2}),...[-.22,-.255].map((y,i)=>a(ring(.112-.004*i,.014,14,4),i?GOLD:ROBE,[0,y,0],1,[PI/2+(i?.1:-.08),0,0],{grad:0})),...mitt(-.35,1.3)]);
  pair("t",()=>[a(loft([[.08,.14],[-.06,.175,.18],[-.22,.15,.155],[-.35,.12]],12),FUR,0,1,0,{c2:FUR2})]);
  pair("s",()=>[a(loft([[.05,.12],[-.1,.122],[-.3,.1]],11),FUR,0,1,0,{c2:FUR2})]);
  /* feet: bare, and wider than the footprints in the flower bed that he says are not his */
  pair("o",()=>[a(loft([[-.09,.12,.19,0,.06],[-.045,.125,.19,0,.055],[.02,.1,.13,0,.02],[.07,.09,.09]],12,2.5),FUR,0,1,0,{c2:FUR2}),...[-.08,-.028,.028,.08].map(x=>a(tube([[x,-.035,.19],[x*1.06,-.045,.27],[x*1.08,-.085,.31]],[.024,.02,.004],6,6),"#efe6cf",0,1,0,{grad:0,glow:.2}))]);
  add("head","drghead",()=>{const y=.14,q=[.0,y,.03];return[...xf([
    a(loft([[-.17,.2,.2,0,0],[-.05,.27,.255,0,-.01],[.06,.255,.24,0,-.01],[.14,.19,.18,0,-.01],[.2,.135,.125,0,.0],[.33,.105,.095,0,.01],[.39,.05,.05,0,.01]],15,2.15),FUR,0,1,[PI/2,0,0],{c2:FUR2,grad:.1}),
    a(loft([[.14,.155,.125,0,.03],[.24,.13,.105,0,.025],[.35,.106,.088,0,.02],[.395,.055,.05,0,.015]],12,2.2),"#b98f63",[0,-.004,.002],[1.02,1,1],[PI/2,0,0],{c2:"#7d5a3b",grad:.1}),a(ball,"#0d0b10",[0,.032,.4],[.055,.04,.034],0,{grad:0}),a(dot,"#ffffff",[.016,.055,.424],[.011,.008,.007],0,{glow:.8,grad:0}),
    a(tube([[-.075,-.055,.33],[-.03,-.082,.365],[.03,-.082,.365],[.075,-.055,.33]],[.01],5,10),"#3a2620",0,1,0,{grad:0}),
    ...both([a(ball,"#f3e3c4",[.112,.073,.176],[.043,.046,.026],[0,.5,0],{grad:0}),a(ball,"#5a3216",[.115,.074,.19],[.031,.035,.02],[0,.5,0],{grad:0}),a(ball,"#0b0a0e",[.118,.074,.2],[.018,.021,.014],[0,.5,0],{grad:0}),a(dot,"#ffffff",[.108,.09,.213],[.009,.009,.007],0,{glow:.7,grad:0}),a(ball,"#c99b6c",[.1,.14,.16],[.046,.019,.03],[.2,.5,-.25],{grad:0}),a(ball,FUR,[.21,.2,-.05],[.1,.105,.05],0,{c2:FUR2}),a(ball,"#7a5a58",[.21,.198,-.018],[.06,.064,.03],0,{grad:0})])],q,[0,0,0]),
    /* the hat: straw, sun-bleached, two holes for the ears, one flower that moved in */
    ...xf([a(loft([[-.035,.45,.45],[-.005,.445,.445],[.05,.3,.3],[.085,.2,.2],[.2,.165,.165],[.255,.07,.07],[.26,.01,.01]],24,2,24),STRAW,0,1,0,{c2:STRAW2,grad:.12}),...[.42,.35,.28].map((r,i)=>a(ring(r,.011,28,4),STRAW2,[0,-.004+(.44-r)*.42,0],1,[PI/2,0,0],{grad:0})),a(ring(.198,.03,22,6),ROBE,[0,.105,0],[1,1,1.2],[PI/2,0,0],{c2:ROBE2,grad:0}),...[0,1,2,3,4].map(i=>a(ball,"#fffaf0",[.17+cos(i*1.257)*.05,.125+sin(i*1.257)*.05,.13],[.035,.035,.018],[0,.9,0],{grad:0,glow:.4})),a(ball,SUN,[.185,.125,.142],[.026,.026,.02],0,{glow:1,grad:0}),frond(-.16,.1,-.08,.2,-2,.5)],[0,.335,-.085],[-.5,0,.09])]});
  /* the sun and the moon keep him company; the larger one is due */
  const X=rig.extra;X.sun=group("chest");X.moon=group("chest");add(X.sun,"drgsun",()=>[a(ball,SUN,0,.1,0,{glow:1.8,grad:0}),...around(8,(x,z,q)=>a(loft([[0,.03],[.08,.004]],5),"#ffb52e",[x*.115,z*.115,0],1,[0,0,-q],{glow:1.4,grad:0}))]);
  add(X.moon,"drgmoon",()=>[a(tube([[-.05,.1,0],[.045,.075,0],[.085,0,0],[.045,-.075,0],[-.05,-.1,0]],[[.008,.012],[.035,.035],[.048,.042],[.035,.035],[.008,.012]],8,18),"#eafff0",0,1,0,{glow:1.7,grad:0})]);rig.sm={s:.7,m:.7,q:0};
  add("W","drhoe",HOE,{tip:true})
 },
 base:{R:[-.72,-.02,.6],W:[-.05,1.42,0],eR:.35,L:[.72,-.3,.56],eL:.4,c:[.03,-.1,0],h:[0,-.06,0],n:[-.12,.12,0],p:[0,-.03,0],fR:[-.24,0,-.03,0,-.35],fL:[.24,0,.07,0,.35]},
 run:{R:[-1.0,-.12,.58],W:[-.35,1.05,0],L:[.95,-.3,.56],c:[.14,0,0],n:[-.12,0,0],eL:.4,p:[0,-.05,0]},
 gait:{T:.6,lean:.2,bob:.07,lift:.2,twist:.16,stride:.92,sw:[.1,.02,.8,.08],roll:.13},
 idle(P,t,rig){const e=rig.ent,dt=clamp(t-(rig.ht??t),0,.05);rig.ht=t;rig.still=e&&(e.moving>.25||e.alive===false||e.cast)?0:(rig.still||0)+dt;const c=(rig.still-4)%9;rig.sf=damp(rig.sf||0,rig.still>4&&c>0&&c<3.6?1:0,4,Math.max(dt,.001));const k=rig.sf;
  /* he smells the flower on his own hoe */
  if(k>.01){P[QH.n]+=.22*k;P[QH.n+1]-=.55*k;P[QH.n+2]-=.12*k;P[QH.c]+=.1*k;P[QH.c+1]-=.18*k;P[QH.W+1]-=.16*k;P[QH.W]+=.3*k;P[QH.n]+=.05*k*sin(t*7)}},
 pose:{carry:{R:[-.95,-.05,.58],W:[-.3,1.25,0],g:0,L:[.7,-.2,.58],c:[.08,.1,0]},up:{R:[-.5,.36,.56],W:[-.1,1.4,0],g:0,L:[.7,.2,.6],eR:.5,eL:.5,c:[-.14,0,0],n:[-.12,0,0]},fwd:{R:[-1.0,-.1,.58],W:[-.6,.9,0],g:0,L:[.05,.08,.68],eL:.4,c:[.16,-.3,0],n:[-.1,.28,0]},
  wide:{R:[-.45,-.06,.66],W:[-1.1,.05,0],g:1,gz:-.4,eR:.5,eL:.6},back:{R:[-1.6,.12,.6],W:[-2.1,.6,0],g:0,L:[.35,.0,.64],eR:.5,c:[-.1,-.5,0],n:[.02,.42,0]},over:{R:[-.25,.55,.5],W:[-.04,2.2,0],g:1,gz:-.4,eR:.8,eL:.8,c:[-.36,0,0],n:[.2,0,0]},down:{R:[-.08,-.2,.7],W:[0,-.4,0],g:1,gz:-.4,c:[.4,0,0],n:[-.32,0,0]},win:{R:[-.7,.46,.58],W:[-.15,1.4,0],g:0,L:[.9,.3,.62],eR:.6,eL:.6,c:[-.16,0,0],n:[-.14,0,0]}},
 moves:{
  /* flicks a seed with the back of the rake */
  attack1:{legs:.4,k:[[.2,"O",{R:[-1.35,.08,.6],W:[-1.9,.75,0],g:0,L:[.5,.05,.62],eR:.5,c:[-.08,-.5,0],n:[.02,.45,0],p:[-.03,-.05,-.08],...STEP}],[.34,"I",{R:[-.1,.02,.7],W:[.05,.2,0],L:[.9,-.2,.56],c:[.18,.42,0],h:[.05,.15,0],n:[-.1,-.36,0],p:[.03,-.1,.16]}],[.5,"l",{W:[.2,.12,0]}],[1,"s",{$base:1}]]},
  attack2:{legs:.4,k:[[.2,"O",{R:[.3,.1,.62],W:[1.5,.7,0],g:0,L:[1.1,-.05,.58],eR:.5,c:[-.06,.5,0],n:[0,-.45,0],p:[.03,-.05,-.08],...STEP}],[.34,"I",{R:[-.5,.04,.7],W:[-.3,.2,0],L:[1.0,-.2,.56],c:[.18,-.36,0],h:[.05,-.15,0],n:[-.1,.32,0],p:[-.03,-.1,.16]}],[.5,"l",{W:[-.5,.14,0]}],[1,"s",{$base:1}]]},
  /* the whole bag */
  attack3:{legs:.5,k:[[.24,"O",{R:[-1.1,.0,.58],W:[-.7,1.2,0],g:0,L:[1.3,-.3,.5],eL:.6,c:[.05,.65,0],n:[.05,-.55,0],p:[0,-.12,-.1],sq:-.04,...STEP}],[.4,"I",{L:[-.1,.22,.72],eL:.4,c:[-.05,-.4,.05],h:[0,-.2,0],n:[-.1,.36,0],p:[0,-.03,.18],sq:.03}],[.58,"l",{L:[-.35,.3,.68]}],[1,"s",{$base:1}]]},
  /* both arms up: come down, please */
  call:{legs:.7,glow:.6,k:[[.24,"O",{R:[-.6,-.2,.56],W:[-.2,1.2,0],g:0,L:[.6,-.3,.56],c:[.22,0,0],n:[.05,0,0],p:[0,-.18,0],sq:-.07}],[.42,"O",{R:[-.8,.62,.55],W:[-.3,1.75,0],L:[.8,.62,.55],eR:.6,eL:.6,c:[-.3,0,0],n:[-.42,0,0],p:[0,.05,0],sq:.08}],[.52,"I",{R:[-.5,.02,.68],W:[-.1,.85,0],L:[.5,-.02,.68],c:[.24,0,0],n:[-.14,0,0],p:[0,-.2,.08],sq:-.1}],[.66,"l",{}],[1,"s",{$base:1}]]},
  whistle:{legs:.4,k:[[.24,"O",{L:[.2,.2,.42],eL:.9,R:[-1,-.05,.58],W:[-.4,1.3,0],g:0,c:[-.12,-.12,0],n:[-.12,.1,.05],p:[0,-.02,-.05],sq:.03}],[.42,"I",{c:[.06,.1,0],n:[-.22,-.05,0],sq:-.03,p:[0,-.06,.05]}],[.58,"s",{L:[.3,.3,.7],eL:.3,c:[.1,-.2,0]}],[.76,"l",{}],[1,"s",{$base:1}]]},
  /* everybody in the garden knows this one is coming */
  sneeze:{legs:.7,k:[[.42,"O",{R:[-.9,.05,.56],W:[-.4,1.25,0],g:0,L:[.7,.1,.56],c:[-.34,0,0],n:[-.4,0,.08],p:[0,.0,-.12],sq:.09}],[.54,"I",{c:[.42,0,0],h:[.12,0,0],n:[.2,0,0],L:[.9,-.3,.5],p:[0,-.2,.16],sq:-.13}],[.68,"l",{}],[1,"s",{$base:1}]]},
  /* the foot of the hoe goes into the ground, and the ground answers */
  sow:{legs:.8,glow:.7,k:[[.26,"O",{R:[-.35,.42,.52],W:[-.05,1.5,0],g:1,gz:-.42,eR:.6,eL:.6,c:[-.16,0,0],n:[-.1,0,0],p:[0,.04,0],lift:.12,sq:.07,...KH.WIDE}],[.4,"I",{R:[-.28,-.2,.6],W:[-.02,1.5,0],c:[.24,0,0],n:[-.18,0,0],p:[0,-.26,.05],lift:0,sq:-.13}],[.66,"l",{}],[1,"s",{$base:1}]]},
  /* down on the grass, the hoe across his knees */
  sitdown:{legs:1,glow:.3,at:.12,k:[[.05,"O",{p:[0,.04,0],lift:.12,sq:.05,R:[-.7,.1,.58],W:[-1.2,.3,0],L:[.8,.0,.6]}],[.12,"I",{p:[0,-.5,-.12],lift:0,sq:-.1,h:[-.1,0,0],c:[.1,.0,0],n:[-.18,0,0],R:[-.72,-.36,.56],W:[-1.35,.06,0],L:[.72,-.36,.56],g:0,fR:[-.3,.05,.42,-.7,-.5],fL:[.3,.05,.42,-.7,.5]}],[.18,"s",{sq:0}],[.3,"s",{c:[-.12,0,0],n:[-.5,0,0]}],[.58,"s",{n:[-.56,.0,.05]}],[.66,"O",{c:[.26,0,0],n:[.24,0,0],sq:-.07,R:[-.5,.36,.48],L:[.5,.4,.46],eR:.9,eL:.9}],[.84,"l",{}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.14&&k<.6)P[QH.n+2]+=.1*sin(t*2.6)}},
  dash:{legs:1,out:.16,k:[[.3,"O",{lift:.34,p:[0,-.02,.04],R:[-1.1,.1,.6],W:[-.6,1.1,0],g:0,L:[1.1,.12,.6],c:[.2,0,0],h:[.2,0,0],n:[-.3,0,0],sq:.05,fR:[-.2,.16,-.4,1,-.2],fL:[.2,.24,.1,.4,.2]}],[1,"i",{lift:0,p:[0,-.24,.02],sq:-.1,c:[.16,0,0],h:[.08,0,0],n:[-.1,0,0],fR:[-.26,0,-.1,0,-.3],fL:[.26,0,.2,0,.3]}]]}
 },
 temper:{lean:1,twist:.9,low:.8,jump:.9,sq:1.1,step:.95,flip:0,hold:1.3},
 arms:{fl:{R:[-.8,.1,.66],W:[-.9,.9,0],g:1,gz:-.4,eR:.5,eL:.5},ld:{R:[-.9,-.12,.62],W:[-1.4,.6,0],g:1,gz:-.4,eR:.4,eL:.4},hi:{R:[-.25,.56,.5],W:[0,2.2,0],g:1,gz:-.4,eR:.8,eL:.8},lo:{R:[-.28,-.18,.72],W:[.04,-.26,0],g:1,gz:-.4,eR:.3,eL:.4},
  rt:{R:[-1.35,-.06,.64],W:[-2.4,.05,0],g:1,gz:-.4,eR:.4,eL:.5},mid:{R:[-.14,-.12,.72],W:[-.08,-.08,0],g:1,gz:-.4,eR:.4,eL:.5},lf:{R:[.4,-.12,.66],W:[2,.0,0],g:1,gz:-.4,eR:.4,eL:.4},sc:{R:[-1.1,-.26,.64],W:[-2.3,-.2,0],g:1,gz:-.4,eR:.2,eL:.3},
  ri:{R:[-.22,-.04,.72],W:[0,.2,0],g:1,gz:-.4},sky:{R:[-.1,.54,.54],W:[.05,1.6,0],g:1,gz:-.4,eR:.6,eL:.6},ck:{R:[-1.4,-.1,.6],W:[-.05,.05,0],g:1,gz:.48,eR:.6,eL:.3},st:{R:[-.34,-.08,.72],W:[0,.04,0],g:1,gz:.34,eR:.4,eL:.3},
  wd:{R:[-1.05,-.02,.66],W:[-1.3,.5,0],g:0,L:[1.25,.06,.66],eR:.5,eL:.6},up1:{R:[-.7,.3,.58],W:[-.3,1.35,0],g:0,L:[.85,.34,.6],eR:.6,eL:.6},dn:{R:[-.9,-.12,.62],W:[-.9,.6,0],g:0,L:[1.0,-.14,.64],eR:.5,eL:.6},ga:{R:[-.7,-.1,.56],W:[-.5,1.25,0],g:0,L:[.12,-.02,.52],eR:.6,eL:.8},
  op:{R:[-1.3,.2,.66],W:[-1,.9,0],g:0,L:[1.3,.2,.66],eR:.5,eL:.5},pw:{L:[1.35,-.14,.52],eL:.5,R:[-1,-.2,.58],W:[-.8,1.1,0],g:0},pc:{L:[.4,.04,.72],eL:.4,R:[-1.2,-.16,.6],W:[-1,1,0],g:0},dr:{R:[-1.05,-.16,.6],W:[-.7,1.1,0],g:0,L:[.4,.06,.7],eL:.4},dp:{R:[-1.1,-.2,.58],W:[-.9,1,0],g:0,L:[1.0,-.16,.54],eL:.7}},
 sockets:{weapon:["W",[0,0,1.3]],hand:["V",[0,0,.06]]},
 after(rig,P,dt){const S=rig.sm,e=rig.ent,own=e&&e===NB.hero&&e.cls===ME,t=rig.t,d=own&&e.vars?e.vars.due:Math.sin(t*.9)>0?"sun":"moon",q=dt>0;S.s=q?damp(S.s,d!=="moon"?1.5:.62,9,dt):S.s;S.m=q?damp(S.m,d==="moon"?1.6:.62,9,dt):S.m;S.q+=dt*1.1;const X=rig.extra,o=S.q;for(const[g,k,w]of[[X.sun,S.s,0],[X.moon,S.m,PI]]){g.position.set((w?1:-1)*(.66+.06*sin(o+w)),.6+.07*sin(t*2.2+w)+.22*(k-1),-.2+.08*cos(o+w));g.scale.setScalar(k*(1+.08*sin(t*5+w)));g.rotation.set(0,w?.2:0,w?.35:t*1.4)}}
};
if(NB.models&&NB.models.heroIds&&!NB.models.heroIds.includes(ME))NB.models.heroIds.push(ME);
if(NB.kit.fx&&NB.kit.fx.CLS)NB.kit.fx.CLS[ME]="verdant";
}

/* ================= 8. glyphs and portrait ================= */
{const U=NB.kit.ui,{PT,GL,P2,circ,line,light:glim,mir,rot,ringP,beastEye}=U;
const BK=["#6a6274","#2c2833","#0d0b11"],TN=["#e8c391","#b08553","#5e4026"],RB=["#f6ad84","#d8683f","#76281f"],HT=["#fff0b8","#deb95f","#7d5c25"],GN=["#c8e98a","#6fa345","#274d22"],GY=["#d3d8e6","#878da0","#3b3e50"],CR=["#fffdf2","#e8dfc6","#9c8f74"];
/* one seed, and what it is going to be */
GL.sunseed=(p,g,S)=>{glim(g,60,62,60,S.c,.75);for(let i=0;i<11;i++)p(rot(P2("M56 34C52 20 58 6 64 0C70 6 76 20 72 34Z"),i*360/11,64,60),i%2?["#fff0a8","#ffc02e","#b8701a"]:["#ffe07a","#f59a1c","#94500f"],{n:3,ink:2.4});p(circ(64,60,25),["#a8703c","#6b3f1e","#2f1809"],{n:9,ink:3});for(const[x,y]of[[58,52],[70,50],[64,61],[54,64],[74,63],[62,72],[71,73]])p(circ(x,y,2.6,3.6),"gold",{n:0,ink:1});p(P2("M92 92C108 88 122 96 126 112C112 122 96 118 88 106C86 100 88 94 92 92Z"),"cream",{n:5,ink:2.8,glow:S.c});line(g,"M96 98L118 110M94 104L110 113",2.4,"#4a4038",.85)};
GL.bearpaw=(p,g,S)=>{glim(g,64,70,58,S.c,.5);p(P2("M30 74C30 56 46 48 64 48C82 48 98 56 98 74C100 94 88 116 64 116C40 116 28 94 30 74Z"),BK,{n:16});p(P2("M42 82C42 70 52 66 64 66C76 66 86 70 86 82C86 96 78 104 64 104C50 104 42 96 42 82Z"),["#d9b0a8","#a07078","#573842"],{n:7,ink:2.4});for(const[x,y,a]of[[24,48,-26],[48,30,-9],[80,30,9],[104,48,26]]){p(rot(P2("M"+(x-6)+" "+(y-12)+"C"+(x-4)+" "+(y-24)+" "+(x-1)+" "+(y-30)+" "+x+" "+(y-34)+"C"+(x+1)+" "+(y-30)+" "+(x+4)+" "+(y-24)+" "+(x+6)+" "+(y-12)+"Z"),a,x,y),CR,{n:0,ink:2.2});p(circ(x,y,12,14.5),BK,{n:5,ink:2.8});p(circ(x,y+2,6,7.6),["#d9b0a8","#a07078","#573842"],{n:0,ink:1.4})}};
GL.clawmarks=(p,g,S)=>{glim(g,64,62,58,S.c,.55);for(const[x,y,k]of[[-26,10,.86],[0,0,1.05],[27,8,.84]])p(P2("M"+(78+x)+" "+(12+y)+"C"+(84+x)+" "+(44+y)+" "+(66+x)+" "+(84+y*k)+" "+(38+x)+" "+(114+y*.4)+"C"+(46+x)+" "+(80+y)+" "+(58+x)+" "+(40+y)+" "+(78+x)+" "+(12+y)+"Z"),"glow",{n:5,ink:3,glow:S.c});for(const[x,y]of[[30,118],[60,122],[92,112]])p(U.dropP?U.dropP(x,y,.18):circ(x,y,4),"cin",{n:0,ink:1.6})};
const bear=(p,g,o={})=>{for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M36 40C22 40 14 26 22 16C32 6 50 12 52 28Z"),BK,{n:5});p(m("M34 32C28 32 25 25 29 21C34 17 42 21 43 28Z"),["#c79b90","#7d5a58","#3c2a2c"],{n:0,ink:1.6})}
  p(P2("M64 20C88 20 104 38 104 62C104 74 98 82 90 88C86 104 76 114 64 114C52 114 42 104 38 88C30 82 24 74 24 62C24 38 40 20 64 20Z"),BK,{n:26});p(P2("M64 66C76 66 86 74 86 88C86 102 76 110 64 110C52 110 42 102 42 88C42 74 52 66 64 66Z"),TN,{n:8,ink:2.6});p(P2("M52 74C54 68 74 68 76 74C76 82 68 86 64 86C60 86 52 82 52 74Z"),"coal",{n:0,ink:2.4});line(g,"M58 74Q62 71 66 73",2,"#ffffff",.6)};
GL.bearhead=(p,g,S)=>{glim(g,64,64,60,S.c,.5);bear(p,g);p(P2("M50 90C56 94 72 94 78 90C80 100 74 108 64 108C54 108 48 100 50 90Z"),["#c25a5c","#7c2c34","#30101a"],{n:0,ink:2.4});for(const s of[-1,1])p(P2("M"+(64+s*9-3)+" 92l6 0l-3 9Z"),"cream",{n:0,ink:1.2});for(const s of[-1,1]){p(circ(64+s*19,56,7,6),"glow",{n:0,ink:3,glow:S.c});p(circ(64+s*18,56,2.4,3.4),"coal",{n:0,ink:0})}line(g,"M34 48L56 52M94 48L72 52",4.4,"#0c0a10",1);line(g,"M34 42Q44 38 54 44M94 42Q84 38 74 44",2.6,"#c79a64",.95)};
GL.greywolf=(p,g,S)=>{glim(g,60,64,60,S.c,.55);p(P2("M8 104C12 76 26 58 44 48L38 8L62 34C74 34 86 42 92 54L122 72C126 78 122 84 116 86L92 92C84 100 78 106 74 122L20 126C14 120 8 112 8 104Z"),GY,{n:30});p(P2("M44 16L54 36L46 42Z"),["#c9a49a","#8a6668","#443036"],{n:0,ink:1.8});p(P2("M66 34L76 10L80 40Z"),GY,{n:3,ink:2.8});p(P2("M92 72L122 74C124 80 120 84 114 85L88 90C80 88 84 74 92 72Z"),CR,{n:4,ink:1.8});p(circ(121,74,5,4),"coal",{n:0,ink:1.6});for(const x of[92,101,109])p(P2("M"+x+" 85l6 -1l-2 9Z"),"cream",{n:0,ink:1.2});p(P2("M70 56L88 60L74 66Z"),"glow",{n:0,ink:2.4,glow:S.c});line(g,"M20 100C30 84 40 78 52 74M22 114C34 98 46 92 60 90M48 58L44 74",3,"#eef1f8",.6);line(g,"M66 50L90 56",3.4,"#23253a",1)};
GL.honey=GL.honey||((p,g,S)=>{glim(g,64,70,58,S.c,.6);p(P2("M30 48L98 48C112 62 114 100 96 118L32 118C14 100 16 62 30 48Z"),["#f3c98a","#b9803e","#5c3714"],{n:18});p(P2("M28 34L100 34L100 50L28 50Z"),["#e3b07c","#8d5834","#3c2012"],{n:5});p(P2("M34 48L96 48C98 62 92 60 90 72C88 82 80 80 78 68C74 60 68 64 66 78C64 92 54 90 52 76C50 64 42 66 38 60Z"),["#fff3a8","#f5b32c","#a8620e"],{n:3,ink:2.4,glow:S.c})});
GL.vines=(p,g,S)=>{glim(g,64,70,58,S.c,.55);const V=["M20 126C10 86 26 60 48 48C60 40 58 24 46 16","M64 128C58 98 74 78 72 54C70 36 80 20 94 14","M108 126C120 96 108 70 92 62C84 56 90 40 106 40"];for(const d of V){line(g,d,13,"#14210f",1);line(g,d,8.6,"#5d9a4c",1);line(g,d,3,"#b9e08a",.85)}for(const[x,y,a]of[[28,72,-60],[46,62,40],[70,92,70],[62,70,-50],[110,86,60],[84,30,-30],[18,104,-80],[98,58,20]])p(rot(P2("M"+x+" "+y+"c-9 -8 -8 -20 0 -26c8 6 9 18 0 26Z"),a,x,y),GN,{n:2,ink:2.2});for(const[x,y]of[[44,14],[96,13],[108,40]]){for(let i=0;i<5;i++)p(circ(x+Math.cos(i*1.257)*6,y+Math.sin(i*1.257)*6,4.6),["#fff6f8","#ffc8d6","#b0687c"],{n:0,ink:1.4});p(circ(x,y,3.4),"glow",{n:0,ink:1})}};
GL.fullmoon=(p,g,S)=>{glim(g,64,52,64,S.c,.9);p(circ(64,50,40),["#ffffff","#e4f4e8","#93b8a6"],{n:20,glow:S.c});for(const q of[[50,38,7],[78,34,5],[80,58,8],[56,64,5],[64,48,4]])p(circ(...q),["#d8ecdf","#b5d4c4","#86a898"],{n:0,ink:0});p(P2("M-4 128C6 100 30 98 64 98C98 98 122 100 132 128Z"),GN,{n:16});
  /* three backs: a wolf, a bear in a hat, and a white snake */
  p(P2("M20 106C18 92 24 84 30 82L30 74L36 80L42 76L42 86C46 94 46 102 44 108Z"),GY,{n:0,ink:2.4});p(P2("M50 110C48 92 54 86 64 86C74 86 80 92 78 110Z"),BK,{n:0,ink:2.4});p(P2("M44 88C52 78 58 74 64 74C70 74 76 78 84 88C72 92 56 92 44 88Z"),HT,{n:0,ink:2.2});line(g,"M98 108C86 100 104 96 96 88C92 82 98 78 104 80",9,"#1a1c18",1);line(g,"M98 108C86 100 104 96 96 88C92 82 98 78 104 80",5.4,"#f6fbf2",1)};
/* the gardener himself: more hat than face, more bear than hat */
PT[ME]={sc:"verdant",c:"#8fc46a",f(p,g,r){
  glim(g,64,30,70,"#eaffd0",.6);
  /* the hoe over his shoulder, in flower */
  p(rot(P2("M104 -6L110 -6L112 134L104 134Z"),9,108,64),["#c08a56","#7e5230","#351f10"],{n:6,ink:2.6});for(const[x,y,k,c]of[[116,10,8,0],[104,2,6,1],[124,24,5.4,1]]){for(let i=0;i<5;i++)p(circ(x+Math.cos(i*1.257)*k,y+Math.sin(i*1.257)*k,k*.78),c?CR:["#fff0f4","#ffc4d2","#b0647a"],{n:0,ink:1.8});p(circ(x,y,k*.55),"gold",{n:0,ink:1.2})}
  /* shoulders like a hill, with a hill's plants */
  p(P2("M-6 130C-6 104 14 92 38 88L90 88C114 92 134 104 134 130Z"),BK,{n:30});
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);for(const d of["M10 104C4 90 0 80 -8 74C2 74 12 82 18 98Z","M22 98C20 84 22 74 18 64C28 70 32 84 31 95Z","M34 94C36 84 42 78 42 70C48 78 46 88 42 94Z"])p(m(d),GN,{n:2,ink:2.2});p(m("M-6 112C-4 98 12 92 34 92C42 96 40 104 30 106C16 106 8 110 2 120Z"),GN,{n:9,ink:2.6})}
  /* the crescent */
  p(P2("M34 100C38 122 52 130 64 130C76 130 90 122 94 100C88 112 78 117 64 117C50 117 40 112 34 100Z"),CR,{n:5,ink:2.4,glow:"#f4fff0"});
  /* one end of the robe, just so that everybody can see it */
  p(P2("M84 98C96 94 108 98 116 108L108 130L88 130C92 118 90 108 84 98Z"),RB,{n:7,ink:2.6});line(g,"M90 100C100 98 108 102 113 109",3,"#ffe08a",.95);p(circ(103,116,4.6),["#a8e0dc","#4f9a98","#1f4a4c"],{n:0,ink:1.6});
  g.save();g.translate(64,70);g.scale(.84,.84);g.translate(-64,-66);bear(p,g);
  line(g,"M64 86L64 93M64 93Q56 101 48 96M64 93Q72 101 80 96",2.8,"#2c1a12",.95);
  for(const s of[-1,1]){beastEye(g,64+s*19,57,6.6,6.2,"#ffb53a",{lid:.26,lidc:"#3a343f",look:.6});line(g,"M"+(64+s*10)+" 46Q"+(64+s*20)+" 38 "+(64+s*30)+" 46",4.6,"#c79a64",.95)}g.restore();
  /* the hat */
  p(P2("M-2 42C8 30 30 22 40 20L88 20C98 22 120 30 130 42C112 52 88 46 64 46C40 46 16 52 -2 42Z"),HT,{n:26,ink:3});p(P2("M36 26C34 6 46 -6 64 -6C82 -6 94 6 92 26C76 32 52 32 36 26Z"),HT,{n:14,ink:3});p(P2("M35 18C50 25 78 25 93 18L93 27C78 34 50 34 35 27Z"),RB,{n:4,ink:2.4});for(const d of["M8 41C30 32 46 34 64 34C82 34 98 32 120 41","M18 45C36 38 50 40 64 40C78 40 92 38 110 45"])line(g,d,1.8,"#8a6428",.8);
  for(let i=0;i<5;i++)p(circ(90+Math.cos(i*1.257)*5.6,19+Math.sin(i*1.257)*5.6,4.4),CR,{n:0,ink:1.6});p(circ(90,19,3.4),"gold",{n:0,ink:1.2})}}}

/* ================= 9. blessings, lesson, dish, names of the hoe, and what he says on the road ================= */
{const R=NB.kit.run,{O,ready,readyOn,blast,abId,foe,skillOf,LESSONS,HERO,WEAPON,DISHES}=R,add=(m,k,v)=>{m[k]=(m[k]||0)+v};
HERO[ME]="Black Wind Bear";WEAPON[ME]=["rake",["Garden Rake","Flowering Hoe"]];if(R.NATURAL)R.NATURAL[ME]=["root"];
O(ME,"springcleaning","A Change of Coat","beast","verdant",{a:[.2,.08]},"The first attack after a change deals {a%} more damage.",{mods(m,v){add(m,"drFresh",v.a)}});
O(ME,"bothlamps","Both Lamps Lit","sunseed","radiant",{a:[.18,.08]},"As the gardener, the sun or moon that is due deals {a%} more damage.",{mods(m,v){add(m,"drDue",v.a)}});
O(ME,"nottheonlyjar","Not the Only Jar","honey","radiant",{a:[.15,.06],b:[14,6]},"As the bear, a heavy attack with Honey deals {a%} more.\nIts shield is {b#} larger.",{mods(m,v){add(m,"drFury",v.a);add(m,"drShell",v.b)}});
O(ME,"countingteeth","Counting Teeth","clawmarks","gale",{a:[.05,.02],b:[.4,.2]},"As the wolf, each point gives your bite {a%} more damage.\nBleeding deals {b%} more.",{mods(m,v){add(m,"drPer",v.a);add(m,"drBleed",v.b)}});
O(ME,"visitorswelcome","Visitors Welcome","leaf","verdant",{a:[52,20]},"Every bush you walk through bursts for {a#} damage.\nYou reach bushes from further away.",{mods(m){add(m,"drFar",.5)},dr:{bush(e,v,b){blast(b,e.x,e.z,e.big?4:3,v.a,"verdant",{ring:true,knock:4})}}});
O(ME,"thegateisopen","The Gate Is Open","wing","gale",{a:[40,16]},"Every change throws leaves at all foes near you for {a#} damage.",{dr:{change(e,v,b){if(ready(b,1))blast(b,e.h.x,e.h.z,3.6,v.a,"verdant",{ring:true,knock:7})}}});
O(ME,"secondsupper","Second Supper","pot","ember",{a:[70,28]},"A bite with five points tears for {a#} damage around the foe.",{dr:{bite(e,v,b){if(e.n<5)return;C.after(.08,()=>blast(b,e.x,e.z,2.6,v.a,"gale",{ring:true}))}}});
LESSONS.push({id:"druid1",kind:"abl",cls:ME,name:"Plant It and Wait",glyph:"vines",school:"verdant",max:2,v:{a:[.3,.2]},desc:v=>skillOf(ME,"dr_roots")+" deals "+Math.round(v.a*100)+"% more damage and plants a second bush.",
  on:{preDamage(e,v){if(e.src===NB.hero&&abId(e)==="dr_roots")e.amount*=1+v.a},damage(e,v,b){if(e.src===NB.hero&&abId(e)==="dr_roots"&&foe(e.tgt)&&ready(b,2)){const h=NB.hero;plant(h.x-sin(h.face)*2,h.z-cos(h.face)*2,false)}}}});
const jar={id:"gardenlunch",name:"Honey From the Second Shelf",glyph:"honey",school:"radiant",cls:ME,needs:{honey:1,mushroom:1},heal:.4,fights:5,rarity:2,v:{a:.2,b:.1},desc:"the first attack after a change deals {a%} more. Move {b%} faster.",say:"The first shelf is for guests. He would like to know who has been at the first shelf.",mods(m,v){add(m,"drFresh",v.a);m.speed+=v.b}};
if(DISHES){DISHES.push(jar);NB.defStatus("dish_"+jar.id,{name:jar.name,glyph:jar.glyph,school:jar.school,harmful:false,dur:9999,maxStacks:9,dish:true,desc:"The first attack after a change deals 20% more. You move 10% faster."})}

const{REGION,MEET,REST,SHOP,HOME,WIN,FETCHED,BANTER,WHO,EVENTS}=R;
[ "h:So much water, and nobody is watering anything with it. I'll need a very long hose, or a word with somebody.",
  "h:I know what a fire looks like when a person walks in to help and comes out with something else. I'll keep my paws behind my back.",
  "h:A temple with the wrong man in it. I visited one of those. The robe was real, at least. I still have most of it.",
  "h:Look at these flower beds. A king lives here, and nobody has pulled a weed for three years. That is how you can tell.",
  "h:Spiders are good for a garden. I always said so. I may have been thinking of smaller ones.",
  "h:A lion, an elephant and a very large bird, on one hill. We were three friends on a hill as well. We only talked about the weather."
].forEach((t,i)=>{if(REGION[i])REGION[i][ME]=t});
[ ["f:A bear! At a river! I know what bears do at rivers!","h:I came to look at your lotus. Is it getting enough sun?","f:It... has been a bit pale."],
  ["b:I hear you work for Guanyin now. My boy works for Guanyin now.","h:He waters the left side. He is good with the seedlings. He shouts at the slugs.","b:He gets that from his mother."],
  ["y:You have a robe that is not yours, and I have a face that is not mine. We should be friends.","h:I gave mine back.","y:All of it?","h:We're here to talk about you."],
  ["k:The palace has a gardener.","h:Then please wake him. Your peonies are crying.","k:Peonies do not cry.","h:Not in front of you."],
  ["c:What a splendid coat. Would you be willing to part with it?","h:I once asked somebody the same thing about a robe.","c:And did he part with it?","h:He was asleep. It became a whole chapter."],
  ["r:What are you supposed to be? A bear, a dog, or a hat?","h:It depends who's asking.","r:The one who swallowed a city is asking.","h:Then all three. Excuse me, this takes a moment. No, it's done."]
].forEach((l,i)=>{if(MEET[i])MEET[i][ME]=l});
REST[ME]=["h:Is there honey in it? There could be honey in it. I brought some. I bring some everywhere. It isn't a problem.","h:We used to sit on the grass, a wolf, a snake and I, and talk about the moon. They would have liked this soup. The snake would have asked what was in it."];
SHOP[ME]=["w:You break it, you buy it.","h:I'll go in on my hind legs, then.","w:That is what I meant."];
HOME[ME]=["e:Somebody has weeded my path.","h:It was only two weeds. One was a fence post. I've put it back."];
if(FETCHED)FETCHED[ME]=["y:Is he angry?","h:He laughs when he is angry. That's worse. Come along. When Guanyin came for me, I got a garden out of it. You can never tell."];
WIN[ME]=["r:I had wings a thousand miles wide. You are a gardener.","h:Yes. It's the same work. You sit still, you look at the big thing that doesn't belong there, and you start at the roots."];
const me=["M","G","U","K","P"].find(k=>WHO&&!WHO[k]);
if(me){WHO[me]=[HERO[ME],ME];BANTER.push(...[
  ["W:You. The robe.","M:Good evening. I wrote a letter about that.","W:It said \"Sorry\" and then it was about roses.","M:They were doing very well."],
  ["S:How is the garden?","M:Quiet. Red Boy planted a pepper. It planted eleven more by itself.","S:And the robe?","M:It's an apron now. Don't tell the abbot."],
  ["B:Is it true that you eat honey all day?","M:Only at the start of the day. And then you lose track.","B:Sit here. No, here. Next to me."],
  ["M:Is this mint?","e:That is my hat.","M:It's coming along nicely."]].map(l=>l.map(t=>t.startsWith("M:")?me+t.slice(1):t)))}
const say={robes:"h:We've met. You wanted one robe, I wanted one robe, and in the end there was only one fire. I was sorry about the fire.",goldpill:"h:I used to talk about these on the grass, for hours. A wolf, a snake and I. None of us had ever actually seen one.",ginsengtree:"h:Whoever planted this knew what he was doing. May I just look at the roots? I won't touch. I'll touch a little.",deer:"h:Hello. You are eating my work.",washing:"h:That one is very nice. No. No, I am a gardener now.",hotspring:"h:I'll leave the moss on, if nobody minds. It doesn't like to be rushed.",childintree:"h:Children do not grow on trees. I would know. I'm nearly sure."};
for(const e of EVENTS||[])if(say[e.id])(e.own||(e.own={}))[ME]=say[e.id];
}
})();
