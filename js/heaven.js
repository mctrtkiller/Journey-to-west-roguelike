/* The Eighty-First Trial: Havoc in Heaven. One terrace above the clouds, no doors, and everybody comes: the small ones by the dozen, demon kings, the court, and at last a very large hand.
   The road ends after eighty-one trials. This does not end, it only stops.

   ---- the arena: NB.heavenRoom (src/solo/rooms-heaven.js) ----
   NB.heavenRoom(node) builds and returns the room, in the same shape as every room of NB.rooms.build():
     {w,d            size of the box around the floor. Wanted: 44 to 56 each, round
      walk,walkHoles floor outline [[x,z],..] (walkHoles null)
      root           the group, already in NB.scene
      obstacles      [] or very few. A crowd walks straight, so nothing long, no walls, nothing within 9 of the middle
      props          things that break, {x,z,r,h,hits,mesh,ob,onBreak(p),give}. give says what heaven.js drops there: "peach" (health), "jar" (wine: all foes slow down),
                     "gourd" (calls every light home), "lights" (some lights). About 6 to 10 on the floor. Heaven.js calls room.refill(x,z) now and then when it exists: put one new thing there
      exits          [] (no doors)       spawn {x:0,z:4}       bossSpawn {x:0,z:-9}
      mood           the mood of look 0  update(dt)  dispose()  spawnPoint(h)  clear(x,z,pad)
      look(i,sec)    change to look i (0 morning gold, 1 noon jade, 2 dusk furnace fire, 3 night stars) in sec seconds, without a stall. Called every 3 minutes. Only pale or cool
                     colours on the floor: red and orange on the floor always mean a warning}
   Without it a plain test floor is used.
   ---- the court: NB.court (src/solo/foes-heaven.js) ----
   NB.court={list:[{id,name,title,spawn(x,z,o)->foe or list of foes,dur}],palm:{start(o),stop(),on},light:["id","id"]}. light: ids of NB.foes.types (region 10) that come as light bodies.
   Any foe type whose model answers to play("wind") and play("strike") can come as a light body: its poses are taken from the real model.
   ---- for the screens (src/ui/9c-heaven.js) ----
   NB.heaven={on,open(),state,start(cls),goOn(),end(how),take()...}. NB.heaven.state: {t,min,kills,level,xp,need,next:{t,name},great:[names],theme,cls}. NB.save.heaven={open,best:{cls:{time,kills,wave,level}}} */
"use strict";
(function(){
const T=THREE,C=NB.combat,G=NB.game,R=NB.run,TAU=Math.PI*2,PI=Math.PI,{clamp,rand,irand,chance,pick}=NB,{sin,cos,abs}=Math,hyp=Math.hypot;
const kit=NB.kit,F=kit.foes;const sfx=(n,e,o)=>NB.audio.sfx(n,Object.assign({x:e?e.x:0},o));

/* ================= light bodies: hundreds of foes from a few draw calls =================
   A real foe is posed once by its own animation, every pose of its bones goes into a small table, and all foes of one kind are drawn together from that table.
   To the rules of the fight a light body is a normal foe: every blow, hold, throw, blessing and picture effect works on it. */
const KINDS={},CAP=72,lights=[];
const BONEGL=`attribute float bone;attribute vec3 iF;attribute vec3 iX;uniform highp sampler2D tBone;varying vec3 vX;
mat4 boneMat(){int b=int(bone+.5)*3,p=int(iF.x+.5),q=int(iF.y+.5);vec4 r0=mix(texelFetch(tBone,ivec2(b,p),0),texelFetch(tBone,ivec2(b,q),0),iF.z),r1=mix(texelFetch(tBone,ivec2(b+1,p),0),texelFetch(tBone,ivec2(b+1,q),0),iF.z),r2=mix(texelFetch(tBone,ivec2(b+2,p),0),texelFetch(tBone,ivec2(b+2,q),0),iF.z);return mat4(r0.x,r1.x,r2.x,0.,r0.y,r1.y,r2.y,0.,r0.z,r1.z,r2.z,0.,r0.w,r1.w,r2.w,1.);}`;
const swap=(s,a,b)=>{if(!s.includes(a))throw new Error("heaven shader: "+a.slice(0,40));return s.replace(a,b)};
function bodyMat(tex,rim){const m=NB.paint({rough:.78}),f=m.onBeforeCompile;m.userData.u.rimCol.value.set(rim);
  m.onBeforeCompile=s=>{f(s);s.uniforms.tBone={value:tex};let v=s.vertexShader,g=s.fragmentShader;
    v=swap(v,"#include <common>","#include <common>\n"+BONEGL);v=swap(v,"#include <beginnormal_vertex>","mat4 BM=boneMat();vX=iX;vec3 objectNormal=mat3(BM)*normal;");v=swap(v,"#include <begin_vertex>","vec3 transformed=(BM*vec4(position,1.)).xyz;");s.vertexShader=v;
    g=swap(g,"#include <color_fragment>","#include <color_fragment>\nif(vX.y<0.){vec2 q=mod(floor(gl_FragCoord.xy),3.);if(mod(q.x+q.y,3.)<2.*-vX.y)discard;}");g=swap(g,"uniform float flash,dissolve,rim;","varying vec3 vX;\n#define flash vX.x\n#define dissolve vX.y\n#define rim min(vX.z,2.)\n");g=swap(g,"col+=rimCol*rf*","col+=(vX.z>2.5?vec3(1.,.145,.042):rimCol)*rf*");g=swap(g,"mix(col,flashCol*.62,flash)","mix(col,vec3(.62,.59,.53),flash)");g=swap(g,"col+=flashCol*vec3(1.2,.8,.5)","col+=rimCol*.55*vec3(1.2,.8,.5)");s.fragmentShader=g};
  m.customProgramCacheKey=()=>"nbcrowd";return m}
function shadeMat(tex){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=s=>{s.uniforms.tBone={value:tex};s.vertexShader=swap(swap(s.vertexShader,"#include <common>","#include <common>\n"+BONEGL),"#include <begin_vertex>","vX=iX;vec3 transformed=(boneMat()*vec4(position,1.)).xyz;");s.fragmentShader=swap(swap(s.fragmentShader,"#include <common>","#include <common>\nvarying vec3 vX;"),"void main() {","void main() { if(vX.y>.45)discard;")};m.customProgramCacheKey=()=>"nbcrowdshade";return m}
/* the brush line around them: the same line as every foe has (render.js) */
function lineMat(tex){const I=NB.render.ink,m=I.line({w:.03}),v=m.vertexShader;m.uniforms.tBone={value:tex};
  m.vertexShader=I.noise+BONEGL+"uniform float w;varying vec3 vOP;varying float vK;void main(){vX=iX;vOP=position;mat4 L=modelViewMatrix*instanceMatrix*boneMat();vec4 p=L*vec4(position,1.);vec3 n=normalize(mat3(L)*normal);vK=bn(position*2.2);p.xyz+=n*w*(.55+1.35*vK*vK*vK+.35*vK)*max(-p.z/22.,.4);gl_Position=abs(vX.y)>.04?vec4(2.,2.,2.,1.):projectionMatrix*p;}";return m}

/* poses of one kind. Clips: [first,length,frames a second] */
function kindOf(id){
  if(KINDS[id])return KINDS[id];const d=NB.foes.types[id];if(!d)return null;
  const M=NB.models.foe(d.model||id),bones=[];M.rig.traverse(m=>{if(m.isMesh&&!m.userData.ink&&m.geometry.attributes.glow)bones.push(m)});if(!bones.length)return null;
  const e={alive:true,statuses:[],moving:0,speed:4,x:0,y:0,z:0,h:M.h,r:d.r,def:d,face:0,id:1,type:id,act:null,foe:true},rows=[],s=M.s,t0=2.2;M.elite=null;
  const snap=()=>{M.root.updateMatrixWorld(true);const a=new Float32Array(bones.length*12);bones.forEach((b,i)=>{const q=b.matrixWorld.elements,o=i*12;a.set([q[0],q[4],q[8],q[12],q[1],q[5],q[9],q[13],q[2],q[6],q[10],q[14]],o)});rows.push(a)};
  const calm=(n,w,t)=>{for(let i=0;i<n;i++){s.w=w;s.t=t;M.update(.05,e)}},clips={},clip=(k,fps,f)=>{const a=rows.length;f();clips[k]=[a,rows.length-a,fps]};
  clip("walk",0,()=>{e.moving=4;M.play("idle",{loop:true});for(let i=0;i<12;i++){calm(i?7:20,i/12*TAU,t0+i*.045);snap()}});
  clip("idle",7,()=>{e.moving=0;for(let i=0;i<8;i++){calm(i?5:16,0,t0+(i<5?i:8-i)*.17);snap()}});
  clip("wind",16,()=>{M.play("wind",{dur:.5,hold:true});for(let i=0;i<9;i++){s.w=0;M.update(1/16,e);snap()}});
  clip("strike",22,()=>{M.play("strike",{dur:.32,hold:true});for(let i=0;i<7;i++){s.w=0;M.update(1/22,e);snap()}});
  clip("air",10,()=>{M.play("idle",{loop:true});e.air={};for(let i=0;i<14;i++)M.update(.05,e);for(let i=0;i<4;i++){M.update(.05,e);M.update(.05,e);snap()}e.air=null});
  /* one geometry with the number of its bone on every corner */
  let n=0;for(const b of bones)n+=b.geometry.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),L=new Float32Array(n*3),G=new Float32Array(n),B=new Float32Array(n);let k=0;
  bones.forEach((b,i)=>{const a=b.geometry.attributes,c=a.position.count;P.set(a.position.array,k*3);N.set(a.normal.array,k*3);L.set(a.color.array,k*3);G.set(a.glow.array,k);B.fill(i,k,k+c);k+=c});
  const W=bones.length*3,H=rows.length,data=new Float32Array(W*H*4);rows.forEach((a,i)=>data.set(a,i*W*4));const tex=new T.DataTexture(data,W,H,T.RGBAFormat,T.FloatType);tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  /* corners that are the same are kept once: the graphics card then works out a third of them */
  const seen=new Map(),ix=new Uint16Array(n);let u=0;const r3=v=>Math.round(v*400),r1=v=>Math.round(v*24);for(let i=0;i<n;i++){const a=i*3,key=B[i]+"|"+r3(P[a])+","+r3(P[a+1])+","+r3(P[a+2])+"|"+r1(N[a])+","+r1(N[a+1])+","+r1(N[a+2])+"|"+r1(L[a])+","+r1(L[a+1])+","+r1(L[a+2])+"|"+r1(G[i]);let j=seen.get(key);if(j===undefined){j=u++;seen.set(key,j);const b=j*3;for(let q=0;q<3;q++){P[b+q]=P[a+q];N[b+q]=N[a+q];L[b+q]=L[a+q]}G[j]=G[i];B[j]=B[i]}ix[i]=j}
  const g=new T.BufferGeometry(),at=(q,v,m)=>g.setAttribute(q,new T.BufferAttribute(v.slice(0,u*m),m));at("position",P,3);at("normal",N,3);at("color",L,3);at("glow",G,1);at("bone",B,1);g.setIndex(new T.BufferAttribute(ix,1));
  const iF=new T.InstancedBufferAttribute(new Float32Array(CAP*3),3),iX=new T.InstancedBufferAttribute(new Float32Array(CAP*3),3);for(const q of[iF,iX])q.setUsage(T.DynamicDrawUsage);g.setAttribute("iF",iF);g.setAttribute("iX",iX);
  const rim=(NB.kit.foes.MD[d.model||id]||{}).rim||"#bfe4ff",body=new T.InstancedMesh(g,bodyMat(tex,rim),CAP),line=new T.InstancedMesh(g,lineMat(tex),CAP);body.customDepthMaterial=shadeMat(tex);body.castShadow=body.receiveShadow=true;line.castShadow=false;line.userData.ink=true;body.setColorAt(0,new T.Color(1,1,1));body.instanceColor.setUsage(T.DynamicDrawUsage);body.instanceMatrix.setUsage(T.DynamicDrawUsage);line.instanceMatrix=body.instanceMatrix;
  for(const m of[body,line]){m.frustumCulled=false;m.count=0;m.visible=false}
  const md=NB.kit.foes.MD[d.model||id]||{},K={id,def:d,h:M.h,step:md.step||2.5,born:(NB.foes.kingdoms[d.region]||{}).born||"rise",die:md.die||"fall",chip:M.chip,cc:M.cc,weight:M.weight,clips,body,line,iF,iX,n:0,tris:n/3,group:new T.Group()};K.group.add(body,line);
  M.dispose();return KINDS[id]=K}

const ICE=new T.Color("#a9e4ff"),ONE=new T.Color(1,1,1),jm=new T.Matrix4(),jq=new T.Quaternion(),je=new T.Euler(),jp=new T.Vector3(),js=new T.Vector3(),TILT=1.42;
class Light{
  constructor(K){this.update=this.update.bind(this);this.dispose=this.dispose.bind(this);/* the rules of the fight call these two alone */this.K=K;this.root=new T.Group();this.rig=this.root;this.B={};this.h=K.h;this.chip=K.chip;this.cc=K.cc;this.weight=K.weight;this.mat=null;this.light=true;this.s={a:"idle",t:0,el:0,dur:1,loop:true};
    this.jx=this.jz=this.jt=this.jy=this.vx=this.vz=this.vt=this.vy=this.sq=0;this.fk=0;this.hitch=0;this.w=rand(12);this.it=rand(9);this.born=1;this.bornDur=0;this.fl=null;this.down=0;this.roll=0;this.whirl=0;this.clip="idle";this.g=0;this.from=0;this.mt=1;this.a=this.b=0;this.mix=0;this.dis=0;this.tint=new T.Color(1,1,1);this.rx=0;this.rz=0;this.ry=0;this.py=0;this.pz=0;this.rimv=.5;K.n++;lights.push(this)}
  play(a,o={}){const s=this.s;s.a=a;s.el=0;s.dur=o.dur||.4;s.loop=!!o.loop;s.hold=!!o.hold}
  appear(sec){this.born=0;this.bornDur=sec}
  setElite(){}
  hit(a,k,crit){const wt=this.weight,v=k*(crit?13.5:11)/wt;this.vx=clamp(this.vx+cos(a)*v,-15,15);this.vz=clamp(this.vz-sin(a)*v,-15,15);this.vt+=rand(-1,1)*(crit?7:2.4)*k/wt;this.sq=Math.max(this.sq,Math.min(.2,(crit?.15:.07)*k/wt));if(crit&&wt<2&&this.jy<=0)this.vy=2.9*Math.min(1.2,k)/wt;this.hitch=Math.max(this.hitch,Math.min(.085,(crit?.07:.035)*k));this.fk=crit?.55:.34}
  knockAir(k){this.whirl=clamp(this.whirl+rand(5,9)*k*(chance(.5)?1:-1)/this.weight,-13,13)}
  land(sec){this.down=sec;this.sq=Math.max(this.sq,.2/this.weight);this.whirl=0;this.roll=NB.wrap(this.roll)}
  fling(vx,vz,vy,face,y=0){this.down=0;this.fl={vx,vz,vy,y,n:0,a:NB.wrap(Math.atan2(vx,vz)-face),sp:hyp(vx,vz),tw:rand(-1,1)}}
  frame(clip,g){const c=this.K.clips[clip];if(clip!==this.clip){this.from=this.mix>.5?this.b:this.a;this.mt=0;this.clip=clip}
    let i=Math.floor(g),f=g-i,j=i+1;if(clip==="wind"||clip==="strike"){i=Math.min(i,c[1]-1);j=Math.min(j,c[1]-1)}else{i%=c[1];j%=c[1]}i+=c[0];j+=c[0];if(this.mt<1){this.a=this.from;this.b=f>.5?j:i;this.mix=this.mt}else{this.a=i;this.b=j;this.mix=f}}
  update(dt,e){
    const K=this.K,s=this.s;let td=dt,frz=false,chl=false,stn=false,still=null;const st=e.statuses;for(let i=0;i<st.length;i++){const d=st[i].def;if(st[i].id==="freeze")frz=true;else if(st[i].id==="chill")chl=true;else if(d.still)still=d.still;else if(d.stun)stn=true}
    if(this.hitch>0){this.hitch-=dt;td=0}if(frz||still)td=0;else if(chl)td*=.7;
    s.t+=td;s.el+=td;const dead=e.alive===false;if(!s.loop&&!s.hold&&s.el>=s.dur&&!dead){s.a="idle";s.loop=true}if(this.mt<1)this.mt=Math.min(1,this.mt+td*9);
    const mv=e.moving||0,up=e.air&&!dead;if(this.down>0&&!up)this.down-=td;
    /* which pose */
    if(up||this.down>0||dead&&this.fl&&this.fl.sp>5)this.frame("air",(this.it+=td*10)%4);
    else if(/^wind|^raise|^lean/.test(s.a))this.frame("wind",Math.min(8,s.el/s.dur*9));
    else if(/^strike|^attack/.test(s.a))this.frame("strike",Math.min(6,s.el*22));
    else if(mv>.35){this.w=(this.w+td*mv*K.step*.9*12/TAU)%12;this.frame("walk",this.w)}
    else this.frame("idle",(this.it+=td*7)%8);
    if(up||this.down>0||this.roll){this.roll+=this.whirl*td;if(!up)this.roll*=Math.exp(-12*td);if(abs(this.roll)<.01&&!up)this.roll=0}
    /* the spring of a blow */
    const jd=dt>.02?.02:dt;this.vx+=(-210*this.jx-15*this.vx)*jd;this.jx+=this.vx*jd;this.vz+=(-210*this.jz-15*this.vz)*jd;this.jz+=this.vz*jd;this.vt+=(-150*this.jt-13*this.vt)*jd;this.jt+=this.vt*jd;this.sq*=Math.exp(-11*jd);if(this.jy>0||this.vy>0){this.vy-=24*jd;this.jy+=this.vy*jd;if(this.jy<=0){this.jy=this.vy=0;this.sq=Math.max(this.sq,.09)}}
    let dis=0,rx=this.jx,rz=this.jz,ry=this.jt+this.roll,py=this.jy;if(stn&&!up&&!dead){rz+=sin(s.t*9)*.09;rx+=.12}
    if(this.born<1){this.born=Math.min(1,this.born+dt/this.bornDur);const k=this.born,o=1-(1-k)*(1-k);dis=Math.max(0,.95-k*1.25);if(K.born==="drop")py+=(1-o)*2.4;else py-=(1-o)*K.h*.6}
    if(dead){const t=e.deadT||0,f=this.fl;let big=false;if(f){big=f.sp>5;f.vy-=21*dt;f.y+=f.vy*dt;if(f.y<=0){f.y=0;if(f.vy<-3&&f.n<2){f.n++;f.vy*=-.32;f.vx*=.6;f.vz*=.6}else{f.vy=0;const q=Math.exp(-7*dt);f.vx*=q;f.vz*=q}}e.x+=f.vx*dt;e.z+=f.vz*dt;this.root.position.set(e.x,(e.y||0)+f.y,e.z)}
      let k=clamp(t/(big?.26:.34),0,1);k*=2-k;if(!big){const l=(K.die==="crumble"?.6:TILT)*k,a=f?f.a:PI;rx=cos(a)*l;rz=-sin(a)*l;py=.17*k}ry=f?f.tw*k*(big?1.1:.4):0;dis=big?clamp((t-.38)/.5,0,1):clamp((t-.22)/.55,0,1);if(dis>=1)e.deadT=9}
    this.fk=Math.max(0,this.fk-dt*4.4);this.dis=dis;this.rx=rx;this.rz=rz;this.ry=ry;this.py=py;
    this.hot=!dead&&/^wind/.test(s.a);
    const c=this.tint,k=.2;let r=1,g=1,b=1;if(still){r=still.r;g=still.g;b=still.b}else if(frz){r=ICE.r*1.15;g=ICE.g*1.15;b=ICE.b*1.15}else if(chl){r=(1+ICE.r)/2;g=(1+ICE.g)/2;b=(1+ICE.b)/2}c.r+=(r-c.r)*k;c.g+=(g-c.g)*k;c.b+=(b-c.b)*k}
  socket(n,v){v=v||new T.Vector3();v.set(0,n==="ground"?.05:n==="head"?this.h*.9:this.h*.52,n==="ground"?0:.25);this.root.updateMatrixWorld(true);return this.root.localToWorld(v)}
  dispose(){if(this.gone)return;this.gone=true;const i=lights.indexOf(this);if(i>=0){lights.splice(i,1);this.K.n--}}
}
/* once a picture: every light body writes itself into the list of its kind */
function drawLights(){
  for(const k in KINDS)KINDS[k].i=0;const near=H.on?NB.hero:null;
  for(const m of lights){const K=m.K,i=K.i,r=m.root;if(!r.visible||i>=CAP)continue;K.i++;r.updateMatrix();
    js.set(1+m.sq*.55,1-m.sq,1+m.sq*.55);jp.set(-m.rz*m.h*.1,m.py,m.rx*m.h*.1);jm.compose(jp,jq.setFromEuler(je.set(m.rx,m.ry,m.rz)),js).premultiply(r.matrix);jm.toArray(K.body.instanceMatrix.array,i*16);
    const F=K.iF.array,X=K.iX.array,L=K.body.instanceColor,o=i*3,f=m.fk;F[o]=m.a;F[o+1]=m.b;F[o+2]=m.mix;X[o]=f;let gh=0;if(near){const ex=r.position.x-near.x,ez=r.position.z-near.z;if(m.dis<=0&&ez>.15&&ez<3.4&&abs(ex)<1.45)gh=-1}X[o+1]=gh||m.dis;X[o+2]=m.hot?3:.55;if(L.array.length<CAP*3)continue;L.array[o]=m.tint.r;L.array[o+1]=m.tint.g;L.array[o+2]=m.tint.b}
  for(const k in KINDS){const K=KINDS[k],n=K.i,b=K.body,v=n>0;b.count=K.line.count=n;b.visible=K.line.visible=v;if(!v){if(K.group.parent)K.group.parent.remove(K.group);continue}if(!K.group.parent)NB.scene.add(K.group);
    for(const a of[b.instanceMatrix,b.instanceColor,K.iF,K.iX]){a.needsUpdate=true}}}
NB.on("frame",()=>{if(lights.length||drawn){drawLights();drawn=lights.length>0}});let drawn=false;

/* ================= what a light body does: come, wait its turn in the ring, one blow ================= */
const LR={rusher:{hp:.3,xp:1,wind:.62,rec:.4,dmg:7.5,gap:[1.7,3.4],speed:1.06},ranged:{hp:.28,xp:1,wind:.8,rec:.5,dmg:7.5,gap:[2.6,4.6],speed:1},heavy:{hp:.46,xp:3,wind:1.05,rec:.6,dmg:15,gap:[2.6,4.4],speed:1.12}};
/* the vow for quick foes */
const FAST={};for(const k in LR){const q=LR[k],f=x=>x/1.2;FAST[k]=Object.assign({},q,{wind:f(q.wind),rec:f(q.rec),gap:q.gap.map(f)})}
/* turns: how many may swing, shoot and stamp at the same time. H.turn is set by the minute */
const now={rusher:0,ranged:0,heavy:0};
const lightAI=(e,dt)=>{
  if(e.born>0){e.born-=dt;C.halt(e);return}if(e.stg>0){e.stg-=dt;C.halt(e);if(e.act)F.cancel(e);return}
  const t=e.taunt&&e.taunt.t>0&&e.taunt.by.alive?e.taunt.by:prey(e);if(!t){C.halt(e);return}
  const L=e.lr,a=e.act,dx=t.x-e.x,dz=t.z-e.z,d=hyp(dx,dz)||.01,gap=d-t.r-e.r,ang=Math.atan2(dx,dz);
  if(a){a.t+=dt;C.halt(e);const w=L.wind;
    if(!a.hit&&a.t<w*.7)e.face=NB.turn(e.face,ang,5*dt);
    if(!a.go&&a.t>w-.04){a.go=1;e.model.play("strike",{dur:.32})}
    if(e.role==="rusher"&&a.t>w-.06&&a.t<w+.1)F.glide(e,e.face,4,dt);
    if(!a.hit&&a.t>=w){a.hit=1;if(e.role==="ranged"){sfx("foeShoot",e,{vol:.4});C.shoot({src:e,team:"foe",x:e.x+sin(e.face)*.5,z:e.z+cos(e.face)*.5,ang:e.face,speed:7.4,range:14,r:.3,dmg:L.dmg*e.pow,school:e.def.school,visual:e.def.shotLook||"orb",y:1})}}
    if(a.t>=w+L.rec){e.act=null;e.cd=rand(L.gap[0],L.gap[1])}return}
  e.cd-=dt;const mine=e.cd<=0&&now[e.role]<H.turn[e.role]&&(t!==NB.hero||F.seen(e.x,e.z,.94));
  if(e.role==="ranged"){if(mine&&d<9.5){now.ranged++;e.face=ang;e.act={t:0,tok:false};e.model.play("wind",{dur:L.wind});F.tele(e,{shape:"line",ang,len:4.2,w:.13,dur:L.wind,dmg:0,aim:true,follow:e,track:true,school:e.def.school});return}}
  else if(mine&&gap<(e.role==="heavy"?1.5:.95)){now[e.role]++;e.face=ang;e.act={t:0,tok:false};e.model.play("wind",{dur:L.wind});
    if(e.role==="heavy")F.tele(e,{r:2.3+e.r*.4,dur:L.wind,dmg:L.dmg,hurt:"heavy",back:true,school:e.def.school,knock:8,onEnd:q=>{NB.fx.explode(q.x,q.z,q.r,{school:q.school,dur:.35});sfx("slam",e,{vol:.5})}});
    else F.tele(e,{shape:"cone",len:e.r+2.1,arc:1.25,dur:L.wind,dmg:L.dmg,school:e.def.school,knock:3,onEnd:q=>{NB.fx.slash(q.x,q.z,q.ang,{school:q.school,len:q.len,arc:q.arc,y:1,dir:e.side});sfx("foeSwing",e,{vol:.4})}});return}
  /* the ring: the more there are, the wider they stand, so they never become one heap. Whoever waits for his turn keeps a step away, so the hero can always be seen, and walks around him */
  const want=e.role==="ranged"?e.keep+wide*.35:mine?.3:1.2+e.keep*wide;let k=1,s=0;
  if(gap<want-.5){k=-.55;s=.5}else if(gap<want+.35){k=mine?1:0;s=mine?0:.42}else if(gap<want+3)s=.35;
  const n=e.drift;let x=sin(ang)*k+cos(ang)*s*e.side+sin(n)*.12,z=cos(ang)*k-sin(ang)*s*e.side+cos(n)*.12;const l=hyp(x,z)||1,m=l>1?1/l:1;const q=1-Math.exp(-7*dt);e.mvx+=(x*m-e.mvx)*q;e.mvz+=(z*m-e.mvz)*q;e.drift+=dt*e.side*.6;e.face=NB.turn(e.face,ang,7*dt)};
/* who is hunted: the hero, or a helper who stands nearer. The list is made once in a step, not once for every foe */
let hunted=[],wide=2;const prey=e=>{let b=null,m=1e9;for(const a of hunted){if(!a.alive)continue;const d=hyp(a.x-e.x,a.z-e.z)*(a===NB.hero?1:1.35);if(d<m){m=d;b=a}}return b};
function count(){now.rusher=now.ranged=now.heavy=0;hunted.length=0;let n=0,full=0,great=0;for(const e of NB.ents){if(!e.alive)continue;if(e.light){n++;if(e.act)now[e.role]++}else if(e.team==="hero"){if(!e.untargetable&&!C.flag(e,"veil"))hunted.push(e)}else if(e.foe&&e.team==="foe"){if(e.boss)great++;else full++}}wide=Math.max(1.6,Math.sqrt(n*.62));H.n=n;H.full=full;H.greats=great}
const defs={};
function lightDef(id){if(defs[id])return defs[id];const d=NB.foes.types[id],role=LR[d.role]?d.role:"ranged";return defs[id]=Object.assign({},d,{lightRole:role,role:"add",poise:.45,atk:[],flush:null,pin:null,gap:LR[role].gap,hp:({rusher:40,ranged:34,heavy:100})[role],school:d.school||(NB.foes.kingdoms[d.region]||{}).school||"spirit"})}
function lightFoe(id,x,z,o={}){const K=kindOf(id);if(!K||K.n>=CAP)return null;const d=lightDef(id),r=(R.vowOn("hurry")?FAST:LR)[d.lightRole],df=NB.difficulty,hp=Math.round(d.hp*r.hp*df.foeHp*(o.hp||1)),h=NB.hero;
  const e=C.entity({type:id,def:d,foe:true,light:true,role:d.lightRole,lr:r,name:d.name,title:"",x,z,hp,maxHp:hp,r:d.r*.94,h:d.h,speed:Math.min(5.2,Math.max(3.1,d.speed*r.speed))*rand(.88,1.1)*df.foeSpeed,mass:Math.min(d.mass,2.4)*.7,model:new Light(K),ai:lightAI,pow:1,phase:1,hurry:1,cd:rand(.6,3),cds:[],born:.45,act:null,stg:0,ps:0,psCd:0,side:chance(.5)?1:-1,pools:[],keep:d.lightRole==="ranged"?rand(5.5,8.5):Math.sqrt(rand(.03,1)),drift:rand(TAU),ignoreClear:true});
  if(h)e.face=NB.ang(e,h);e.model.root.rotation.y=e.face;e.model.appear(.45);return e}

/* ================= a plain floor to try things on, until the terrace is built ================= */
const LOOKS=[{bg:"#efdcb6",sky:"#fff6e4",ground:"#9a8a74",hemi:.62,sun:"#fff0cc",sunI:1.15,sunDir:[-.5,1,.4],vig:.42,bloom:.5},{bg:"#dbe8dc",sky:"#f6fff8",ground:"#7e9488",hemi:.66,sun:"#fffbe8",sunI:1.15,sunDir:[.2,1,.35],vig:.4,bloom:.45},{bg:"#e2bfa0",sky:"#ffe8d4",ground:"#80646a",hemi:.58,sun:"#ffd8a8",sunI:1.1,sunDir:[-.8,.9,.2],vig:.5,bloom:.6},{bg:"#8a97b8",sky:"#cfdcff",ground:"#4c5470",hemi:.55,sun:"#dfe8ff",sunI:1,sunDir:[.5,1,-.2],vig:.55,bloom:.7}];
function plainFloor(){
  const D=50,root=new T.Group(),w=[];for(let i=0;i<48;i++){const a=i/48*TAU;w.push([cos(a)*24,sin(a)*24])}const ring=(r,q,c)=>[new T.TorusGeometry(r,q,5,96),c,{r:[PI/2,0,0],s:[1,1,.2],grad:0}];
  const m=NB.part([[new T.CylinderGeometry(25.2,23,3,64),"#cfc8b8",{p:[0,-1.5,0],grad:.5}],ring(24.4,.4,"#e8dcb0"),ring(16,.08,"#a8a290"),ring(8,.08,"#a8a290"),ring(3.2,.12,"#b8a870")],null,{cast:false});m.material=NB.paint({rough:.9});root.add(m);NB.scene.add(root);
  const r={w:D,d:D,walk:w,walkHoles:null,root,obstacles:[],props:[],exits:[],spawn:{x:0,z:4},bossSpawn:{x:0,z:-9},mood:LOOKS[0],name:"Havoc in Heaven",sub:"",looks:4,look(i){NB.render.mood(r.mood=LOOKS[i%4])},update(){},clear:(x,z,p=.9)=>hyp(x,z)<24-p,spawnPoint(h){const a=rand(TAU),p={x:h.x+sin(a)*12,z:h.z+cos(a)*12,r:.6};C.collide(p);return p},dispose(){NB.scene.remove(root);m.geometry.dispose();m.material.dispose()}};return r}
const build0=NB.rooms.build;NB.rooms.build=n=>{if(!n||n.type!=="heaven")return build0(n);let r=null;if(NB.heavenRoom)try{r=NB.heavenRoom(n)}catch(x){NB.fail(x,"heaven room")}return r||plainFloor()};

/* ================= the evening ================= */
const H={on:false,n:0,full:0,greats:0,turn:{rusher:3,ranged:1,heavy:1}};
const HV=NB.heaven={get drops(){return L},get on(){return H.on},get state(){return H.on||H.over?H:null},lights,kinds:KINDS,kindOf,lightFoe,
  save(){const s=NB.save.heaven||(NB.save.heaven={open:false,best:{}});if(!s.best)s.best={};if(!s.open&&NB.save.stats&&NB.save.stats.wins>0)s.open=true;return s},
  open(){return HV.save().open}};
const S=()=>R.state;
/* who comes in which minute. [kingdom, place in its list: 0 the runner, 1 the one who throws, 2 the heavy one, 3 the one who casts] */
const THEMES=[
 {name:"The gate is open",sub:"Somebody told everybody",k:[[0,0],[6,0],[1,0]]},
 {name:"The river has come",sub:"It brought the whole family",k:[[0,0],[0,1],[0,2]]},
 {name:"Everything with wings",sub:"Look up, then run",k:[[4,0],[1,1],[5,1],[3,0]]},
 {name:"Smoke from the mountain",sub:"Eight hundred li of it",k:[[1,0],[1,1],[1,2]]},
 {name:"Monks without a temple",sub:"They have not eaten either",k:[[2,0],[2,1],[2,2]]},
 {name:"Too many legs",sub:"The cave is empty now, and all of it is here",k:[[4,0],[4,1],[4,2]]},
 {name:"The whole ridge",sub:"Lions, camels, and one very fast bird",k:[[5,0],[5,2],[5,1]]},
 {name:"The palace guard",sub:"Of a palace that has no king",k:[[3,0],[3,1],[3,2]]},
 {name:"Patrol day",sub:"Every imp who can hold a stick",k:[[6,0],[6,1],[6,2]]},
 {name:"Flower-Fruit Mountain",sub:"Half of them think you are the wrong one",k:[[7,0],[7,1],[7,2]]},
 {name:"The guard of the queen",sub:"Nobody asked them to dance",k:[[8,0],[8,1],[8,2]]},
 {name:"The heavy ones",sub:"The clouds are bending",k:[[0,2],[1,2],[2,2],[6,2],[5,0]],from:4},
 {name:"The guard of heaven",sub:"In step, and in a bad mood",k:"court",from:3},
 {name:"Everybody at once",sub:"Mind your feet",k:"all",from:6}];
const typeOf=([r,i])=>{const K=NB.foes.kingdoms[r],id=K&&K.types[i];return id&&NB.foes.types[id]&&NB.foes.types[id].region===r?id:null};
const allTypes=()=>{const l=[];for(const r in NB.foes.kingdoms)if(+r<9)for(const i of[0,0,1,2]){const t=typeOf([r,i]);if(t)l.push(t)}return l};
function kindsOf(q){if(q.k==="all")return NB.shuffle([...new Set(allTypes())]).slice(0,7);if(q.k==="court"){const l=NB.court&&NB.court.light||[];return l.filter(id=>NB.foes.types[id])}return q.k.map(typeOf).filter(Boolean)}
function chooseNext(m){let l=THEMES.slice(1).filter(q=>(q.from||0)<=m&&!H.done.includes(q)&&kindsOf(q).length>1);if(!l.length){H.done.length=0;l=THEMES.slice(1).filter(q=>(q.from||0)<=m&&kindsOf(q).length>1)}
  const q=m?pick(l):THEMES[0],k=kindsOf(q);if(!k.length)k.push("carpguard");H.soon={q,k,w:k.slice()}}
function nextTheme(){const m=H.min;if(!H.soon)chooseNext(m);const q=H.soon.q;H.kinds=H.soon.k;H.soon=null;H.done.push(q);H.theme=q;if(H.fresh||H.t>0)R.freshFight();
  H.shape=m<1?"round":pick(["round","side","two","stream"]);H.dir=rand(TAU);if(NB.ui.banner)NB.ui.banner(q.name,q.sub)}

/* a place just outside the picture, on the floor, never close to the hero */
function spot(a,far=1){const h=NB.hero,V=NB.render.view,d=(V.now?V.now.dist:27)/27;for(let i=0;i<9;i++){const b=a+(i?((i%2?1:-1)*i*.45):0),p={x:h.x+sin(b)*16.5*d*far,z:h.z+cos(b)*(cos(b)>0?10.5:14)*d*far,r:.7};C.collide(p);if(hyp(p.x-h.x,p.z-h.z)>7.5)return p}return NB.room.spawnPoint(h)}
function pack(n){const id=H.packId&&chance(.45)?H.packId:pick(H.kinds),d=NB.foes.types[id];H.packId=id;let k=n;if(d.role==="heavy")k=Math.min(3,Math.ceil(n/3));else if(d.role!=="rusher")k=Math.min(4,Math.ceil(n/2));
  let a;if(H.shape==="round")a=rand(TAU);else if(H.shape==="side")a=H.dir+rand(-.6,.6);else if(H.shape==="two")a=H.dir+(chance(.5)?0:PI)+rand(-.35,.35);else{H.dir+=.35;a=H.dir}
  for(let i=0;i<k;i++){const p=spot(a+rand(-.3,.3),1+rand(0,.12));lightFoe(id,p.x+rand(-1.2,1.2),p.z+rand(-1.2,1.2))}return k}

/* the great ones: demon kings in a mixed order, and between them the gods of the court */
/* kings with brothers: on the road they join one after the other, up here they come as they like */
const CREW={5:[["threekings","whiteelephant"],["goldroc"]],6:[["twohorns","goldhorn"]]};
function greatList(){const kings=NB.shuffle(Object.keys(NB.foes.kingdoms).filter(r=>+r<9&&NB.foes.types[NB.foes.kingdoms[r].boss]).flatMap(r=>(CREW[r]||[[NB.foes.kingdoms[r].boss]]).filter(l=>l.every(id=>NB.foes.types[id])).map(ids=>({name:NB.foes.types[ids[0]].name,r:+r,ids})))),gods=NB.shuffle((NB.court&&NB.court.list||[]).slice()).map(g=>({name:g.name,god:g})),l=[];while(kings.length||gods.length){if(kings.length)l.push(kings.shift());if(gods.length)l.push(gods.shift())}return l}
/* whose face stands beside the name of the next one */
const faceOf=q=>q.god?({fourkings:"kingwind",thunderpair:"thunderduke"})[q.god.id]||q.god.id:q.ids?q.ids[0]:NB.foes.kingdoms[q.r].boss;
const nextGreat=()=>{if(!H.line||!H.line.length)H.line=greatList();return H.line[0]};
const count2=()=>H.t<460?1:H.t<1150?2:3;
const asGreat=(e,name,k)=>{e.great=name;e.ignoreClear=true;e.hp=e.maxHp=Math.round(e.maxHp*k*kingHp()/NB.difficulty.foeHp)};
function comeGreat(q,i,of){const h=NB.hero,a=Math.atan2(-h.x,-h.z)+(i-(of-1)/2)*1.3,p={x:h.x+sin(a)*9,z:h.z+cos(a)*8,r:1.6};C.collide(p);const o=C.free(p.x,p.z,1.6);let l=[];
  try{if(q.god)l=[].concat(q.god.spawn(o.x,o.z,{heaven:true})||[]);else l=(q.ids||[NB.foes.kingdoms[q.r].boss]).map((id,j)=>{const s=j?C.free(o.x+(o.x>0?-5:5),o.z+1,1.6):o;return NB.foes.spawn(id,s.x,s.z,{boss:true})})}catch(x){NB.fail(x,"great one "+q.name)}
  for(const e of l){asGreat(e,q.name,(of>1?.8:1)*(l.length>1?.62:1));e.inv=Math.max(e.inv||0,.9)}
  if(l[0]){G.boss=l[0];H.up.push({name:q.name,l,t:H.t,r:q.r,k:of>1?.8:1});C.after(.1,()=>{NB.ui.banner(l[0].name||q.name,l[0].title||q.title||"");NB.audio.sfx("bossRoar")})}
  for(const e of lights.length?NB.ents:[])if(e.light&&e.alive&&hyp(e.x-o.x,e.z-o.z)<5){const b=NB.ang(o,e);e.kx+=sin(b)*14;e.kz+=cos(b)*14;e.stg=.5}
  NB.fx.explode(o.x,o.z,3.4,{school:"radiant",dur:.6});NB.render.shake(.5)}
/* a great one falls: every small one near him loses heart, all lights go home, and there is something to eat */
function fallen(u){H.great.push(u.name);if(u.r!==undefined)R.book.king();for(const e of NB.ents.slice())if(e.type==="rocshadow")C.remove(e);(H.fell=H.fell||[]).push(Math.round(H.t-u.t));const e=u.l[0];H.lull=3;H.xpx=0;pullAll();for(let i=0;i<14;i++)drop(e.x+rand(-2,2),e.z+rand(-2,2),Math.ceil(need(H.level)*.055));give("peach",e.x,e.z);
  for(const f of NB.ents)if(f.light&&f.alive&&hyp(f.x-e.x,f.z-e.z)<16)C.status(f,"fear",{dur:2.2});if(NB.ui.toast)NB.ui.toast(u.name+(/^The Four| and /.test(u.name)?" have had enough":" has had enough"))}

/* ---- how hard it is. The same measure as the road: p is the place on it ---- */
/* the endless evening has a strength of its own: the road (HARD in src/run/p2h.js) can change without it */
const LINE={hp:[8,1.3],great:[9000,800],king:[14,2.7]},val=k=>LINE[k][0]+LINE[k][1]*Math.max(0,H.p);
const kingHp=()=>val("king")*TUNE.king*(R.vowOn("kings")?1.4:1);
const TUNE=HV.tune={hurt:[.75,.23],king:1.3,rate:3.4,push:.22,full:.55,crowd:[24,10,84]};
function harder(){const m=H.t/60;H.p=H.p0+TUNE.rate*m+TUNE.push*m*m;const D=NB.difficulty;D.x=clamp(H.p/40,0,1.6);D.foeHp=val("hp");D.kin=1;D.great=val("great")/D.foeHp;
  /* a blow is a fixed share of his health here too, but the evening grows sharper by the minute, faster after the eleventh: so it ends for everybody some day */
  const late=1+.07*Math.max(0,m-11)+.02*Math.max(0,m-15)**2;D.most=Math.min(1.6,.55+.075*Math.max(0,m-7));D.foeDmg=(TUNE.hurt[0]+TUNE.hurt[1]*m)*(H.fresh?1:.85)*late;H.late=late;D.foeSpeed=(1+Math.min(.22,.012*m))*(R.vowOn("hurry")?1.2:1);D.eliteChance=0;D.crowd=1;
  H.want=Math.min(TUNE.crowd[2],TUNE.crowd[0]+TUNE.crowd[1]*m);H.turn.rusher=Math.min(12,3+m*.9);H.turn.ranged=Math.min(7,2+m*.45);H.turn.heavy=Math.min(5,1+m*.3)}

/* ================= lights: what foes leave behind ================= */
const LN=170,L=[];let lm=null;const lM=new T.Matrix4(),lQ=new T.Quaternion(),lE=new T.Euler(),lP=new T.Vector3(),lS=new T.Vector3();
const need=l=>Math.round((8+18*l+1.7*l*l)*(TUNE.need||1));
function drop(x,z,v){if(L.length>=LN){let b=null,m=1e9;for(let i=0;i<8;i++){const q=pick(L),d=hyp(q.x-x,q.z-z);if(d<m){m=d;b=q}}b.v+=v;return}L.push({x,z,y:.9,vy:rand(2,4),vx:rand(-2,2),vz:rand(-2,2),v,t:rand(6),go:0})}
const pullAll=()=>{for(const q of L)q.go=Math.max(q.go,.01)};
function lightsStep(dt){const h=NB.hero,r=3.3*(1+(H.pull||0));let n=0;
  for(let i=0;i<L.length;i++){const q=L[i];q.t+=dt;const dx=h.x-q.x,dz=h.z-q.z,d=hyp(dx,dz);
    if(!q.go&&q.t>.5&&d<r)q.go=.01;
    if(q.go){q.go+=dt;const v=Math.min(26,5+q.go*34);q.y+=(1-q.y)*Math.min(1,8*dt);if(d<v*dt+.5){H.xp+=q.v*(1+(H.gain||0));H.seen+=q.v;if(NB.time-H.ping>.045){H.pn=NB.time-H.ping<.5?Math.min(9,H.pn+1):0;H.ping=NB.time;sfx("coin",h,{vol:.28,pitch:1.15*Math.pow(2,[0,2,4,7,9,12,14,16,19,21][H.pn]/12)})}continue}q.x+=dx/d*v*dt;q.z+=dz/d*v*dt}
    else if(q.t>7&&d<30){/* lights do not like to wait: after a while they come by themselves */q.x+=dx/d*1.7*dt;q.z+=dz/d*1.7*dt}
    else if(q.vy||q.y>.32){q.vy-=16*dt;q.y+=q.vy*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;if(q.y<=.32){q.y=.32;q.vy=0}}
    L[n++]=q}L.length=n}
function drawDrops(){if(!lm){if(!L.length)return;lm=new T.InstancedMesh(NB.mergeParts([[new T.OctahedronGeometry(.17),"#ffeeb0",{glow:.9,grad:0,s:[.85,1.25,.85]}]]),NB.paint(),LN);lm.frustumCulled=false;lm.castShadow=false}
  if(!lm.parent)NB.scene.add(lm);lm.count=L.length;lm.visible=L.length>0;for(let i=0;i<L.length;i++){const q=L[i],k=Math.min(1.9,.8+.2*Math.sqrt(q.v));lM.compose(lP.set(q.x,q.y+sin(q.t*3)*.05,q.z),lQ.setFromEuler(lE.set(0,q.t*2.4,0)),lS.set(k,k,k));lm.setMatrixAt(i,lM)}lm.instanceMatrix.needsUpdate=true}
NB.on("frame",()=>{if(H.on||L.length)drawDrops();else if(lm&&lm.parent)NB.scene.remove(lm)});

/* ---- things to pick up: a peach heals, a gourd calls every light home, a jar of wine slows everybody but you ---- */
NB.defStatus("he_wine",{name:"Full of Wine",glyph:"bowl",school:"radiant",dur:7,mods:{speed:.45}});
const THINGS={
 peach:{h:.9,parts:()=>[[new T.SphereGeometry(.42,14,10),"#f2a0a8",{p:[0,.45,0],s:[1,.95,1]}],[new T.ConeGeometry(.16,.3,8),"#e8808e",{p:[0,.88,0]}],[new T.SphereGeometry(.2,8,6),"#5a9a58",{p:[.24,.8,0],s:[1.2,.25,.6]}],[new T.SphereGeometry(.2,8,6),"#4a8650",{p:[-.22,.82,.05],s:[1.2,.25,.6]}]],
  take(h){C.heal(h,h,h.maxHp*.22,{whole:true});sfx("heal",h);NB.fx.heal&&NB.fx.heal(h)}},
 gourd:{h:1.1,parts:()=>[[new T.SphereGeometry(.4,14,10),"#d9b45a",{p:[0,.4,0]}],[new T.SphereGeometry(.26,12,9),"#e4c26a",{p:[0,.92,0]}],[new T.CylinderGeometry(.06,.09,.22,7),"#6b4a2c",{p:[0,1.24,0]}],[new T.TorusGeometry(.2,.05,6,14),"#3c7fae",{p:[0,.7,0],r:[PI/2,0,0]}]],
  take(h){pullAll();sfx("reward",h,{vol:.7});NB.fx.ring(h.x,h.z,7,{school:"radiant",dur:.5})}},
 jar:{h:1,parts:()=>[[new T.CylinderGeometry(.3,.26,.2,12),"#6b4a32",{p:[0,.1,0]}],[new T.SphereGeometry(.42,14,10),"#7d5a3c",{p:[0,.45,0],s:[1,.95,1]}],[new T.CylinderGeometry(.2,.26,.2,12),"#8a6644",{p:[0,.86,0]}],[new T.SphereGeometry(.24,10,6),"#e8dcc0",{p:[0,.94,0],s:[1,.5,1]}],[new T.BoxGeometry(.34,.34,.03),"#e8dcc0",{p:[0,.48,.41],r:[0,0,PI/4]}]],
  take(h){for(const e of NB.ents)if(e.foe&&e.alive&&!e.boss)C.status(e,"he_wine",{dur:7,src:h});sfx("splash",h);NB.fx.ring(h.x,h.z,11,{school:"radiant",dur:.7})}}};
const lying=[];
function give(k,x,z){const D=THINGS[k];if(!D)return;const p={x,z,r:.5};C.collide(p);const g=new T.Group(),m=new T.Mesh(D.geo||(D.geo=NB.mergeParts(D.parts())),NB.paintShared);m.castShadow=true;g.add(m);NB.outline(g,.028);g.position.set(p.x,0,p.z);NB.scene.add(g);lying.push({k,g,x:p.x,z:p.z,t:0})}
function thingsStep(dt){const h=NB.hero;for(let i=lying.length-1;i>=0;i--){const q=lying[i];q.t+=dt;q.g.position.y=.12+.1*sin(q.t*3)+Math.max(0,1.6*(1-q.t*3));q.g.rotation.y+=dt*1.5;if(q.t>38)q.g.visible=sin(q.t*14)>0;const out=q.t>42;
    if(out||q.t>.35&&hyp(h.x-q.x,h.z-q.z)<1.35){lying.splice(i,1);NB.scene.remove(q.g);if(!out){THINGS[q.k].take(h);NB.emit("heavenTake",{k:q.k})}}}}
const wipe=()=>{L.length=0;for(const q of lying.splice(0))NB.scene.remove(q.g);for(const m of peaches.splice(0))NB.scene.remove(m);if(lm){NB.scene.remove(lm)}};
NB.on("propBreak",({p})=>{if(!H.on)return;const k=p.give||pick(["lights","lights","peach","gourd","jar"]);if(k==="lights")for(let i=0;i<6;i++)drop(p.x,p.z,Math.ceil(need(H.level)*.02));else give(k,p.x,p.z)});

/* ================= twelve gifts that only make sense in a crowd ================= */
const Q=NB.kit.run,peaches=[];
Q.PATRONS.heaven={name:"Havoc in Heaven",title:"",school:"radiant",glyph:"cloud",say:[]};
const own=(e,b)=>!!(e.ev&&e.ev.tags&&e.ev.tags.boon===b.id);
const gift=(id,name,glyph,school,v,desc,o)=>{const d=Q.B(id,"heaven",name,glyph,v,desc,Object.assign({max:5},o));d.school=school;return d};
const GIFTS=[
 gift("he_sleeve","A Longer Sleeve","cloak","gale",{a:[.5,.35],b:[.08,.04]},"Lights fly to you from {a%} farther away.\nThey count {b%} more.",{on:{},apply(v){H.pull=v.a;H.gain=v.b}}),
 gift("he_orbit","Peaches in Orbit","peach","verdant",{n:[2,1],a:[34,13]},"{n} peaches circle around you. Each hits for {a#} damage.",{max:6,tick(dt,v,b){orbit(dt,v,b)}}),
 gift("he_twenty","The Twentieth Blow","bolt","gale",{a:[150,58]},"Every 20th hit calls down thunder: {a#} damage around the foe.",{on:{damage(e,v,b){if(!Q.direct(e)||(b.n=(b.n||0)+1)%20)return;const t=e.tgt,x=t.x,z=t.z;NB.fx.column(x,z,{school:"gale",dur:.5,r:1.3});sfx("thunder",t,{vol:.6});C.after(.08,()=>Q.blast(b,x,z,3.2,v.a,"gale",{knock:7}))}}}),
 gift("he_elbow","Elbow Room","nova","steel",{a:[.14,.08]},"All your attacks reach {a%} farther around you.",{mods(m,v){m.area+=v.a}}),
 gift("he_bell","The Bell of the South Gate","orb","radiant",{a:[78,32]},"Every 5 seconds a bell rings around you: {a#} damage, and everybody steps back.",{tick(dt,v,b){const h=NB.hero;if(C.nearest("hero",h.x,h.z,4.6)&&Q.ready(b,5)){Q.blast(b,h.x,h.z,4.6,v.a,"radiant",{ring:true,knock:13});sfx("bell",h,{vol:.5})}}}),
 gift("he_wheels","Borrowed Fire Wheels","flame","ember",{a:[44,18]},"Your dash leaves a trail of your own fire. It burns for {a#} damage a second.",{on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,a=e.a;for(let i=0;i<4;i++)C.after(.04*i,()=>{const X=x+sin(a)*(.6+i*1.45),Z=z+cos(a)*(.6+i*1.45);if(C.onFloor(X,Z,.2))C.zone({src:h,x:X,z:Z,r:1.25,dur:2.6,every:.5,school:"ownfire",visual:"fire",onTick(l){for(const t of l)Q.hit(b,t,v.a/2,"ember")}})})}}}),
 gift("he_manners","Crowd Manners","fan","steel",{a:[.02,.01],b:[.3,.1]},"Deal {a%} more damage for every foe near you, up to {b%}.",{tick(dt,v,b){if((b.w=(b.w||0)-dt)<=0){b.w=.25;b.k=Math.min(v.b,v.a*C.circle("hero",NB.hero.x,NB.hero.z,6).length)}},on:{preDamage(e,v,b){if(e.src===NB.hero&&e.tgt.team==="foe")e.amount*=1+(b.k||0)}}}),
 gift("he_star","A Star Has Fallen","star","radiant",{a:[190,80]},"Every 7 seconds a star falls where the crowd is thickest: {a#} damage.",{tick(dt,v,b){if(!Q.ready(b,7))return;const p=thick(3);if(!p)return;NB.fx.column(p.x,p.z,{school:"radiant",dur:.9,r:2});C.after(.45,()=>{Q.blast(b,p.x,p.z,3.4,v.a,"radiant",{knock:9});sfx("slam",p,{vol:.6})})}}),
 gift("he_pestle","The Rabbit's Pestle","moon","rime",{n:[34,-3],a:[.04,.008]},"Every {n} foes you beat give back {a%} of your health.",{on:{death(e,v,b){b.n=(b.n||0)+1;if(b.n>=v.n){b.n=0;C.heal(NB.hero,NB.hero,NB.hero.maxHp*v.a)}}}}),
 gift("he_skin","Forty-Nine Days in the Oven","shield","ember",{a:[.12,.055]},"Small foes hurt you {a%} less.",{on:{preDamage(e,v){if(e.tgt===NB.hero&&e.src&&e.src.light)e.amount*=1-v.a}}}),
 gift("he_round","Once Around","staff","steel",{a:[62,25]},"Every fourth basic attack also hits everybody around you for {a#} damage.",{on:{ability(e,v,b){if(!e.a||e.a.slot>1||(b.n=(b.n||0)+1)%4)return;const h=NB.hero;C.after(.05,()=>{NB.fx.slash(h.x,h.z,h.face,{school:"steel",len:3.3,arc:TAU*.95,y:1,dir:1,heavy:true});Q.blast(b,h.x,h.z,3.3,v.a,"steel",{quiet:true,knock:4})})}}}),
 gift("he_echo","They Tell Each Other","skull","hollow",{a:[70,30]},"Every 6th foe you beat bursts: {a#} damage around it.",{on:{death(e,v,b){if(own(e,b)||(b.n=(b.n||0)+1)%6)return;const t=e.ent;C.after(.12,()=>Q.blast(b,t.x,t.z,3,v.a,"hollow",{knock:5}))}}})
];
/* the spot with most foes within r, looked for around a handful of them */
function thick(r){const l=C.foesOf("hero").filter(e=>C.sees(e));if(!l.length)return null;let b=null,m=-1;for(let i=0;i<10;i++){const c=pick(l);let n=0;for(const e of l)if(hyp(e.x-c.x,e.z-c.z)<r)n+=e.boss?3:1;if(n>m){m=n;b=c}}return{x:b.x,z:b.z}}
function orbit(dt,v,b){const h=NB.hero,n=Math.min(8,Math.round(v.n)),r=2.5*Math.sqrt(h.mods.area||1);b.a=(b.a||0)+dt*2.7;
  while(peaches.length<n){const D=THINGS.peach,m=new T.Mesh(D.geo||(D.geo=NB.mergeParts(D.parts())),NB.paintShared);m.castShadow=true;NB.outline(m,.028);NB.scene.add(m);peaches.push(m)}
  for(let i=0;i<n;i++){const a=b.a+i/n*TAU,x=h.x+sin(a)*r,z=h.z+cos(a)*r,m=peaches[i];m.position.set(x,.75,z);m.rotation.y=a*2;
    for(const t of NB.ents){if(!t.alive||t.team!=="foe"||t.untargetable)continue;const q=t.r+.5;if(abs(t.x-x)>q||abs(t.z-z)>q||(t.orbT||0)>NB.time)continue;t.orbT=NB.time+.55;Q.hit(b,t,v.a,"verdant",{knock:4,from:h})}}}
NB.on("death",e=>{if(e.ent===NB.hero)for(const m of peaches.splice(0))NB.scene.remove(m)});

/* A road has twenty foes in a room, this terrace has twenty a second. Whatever heals by killing or hitting would make a hero immortal here, so there is a store:
   30% of his health, refilled by 2.6% a second. What goes beyond it counts one sixth. Peaches, soup and other whole gifts do not touch it */
const heal0=C.heal;C.heal=(src,tgt,amount,o={})=>{if(H.on&&tgt&&tgt===NB.hero&&tgt.alive&&!o.whole){const m=tgt.maxHp,want=Math.min(amount*(tgt.mods.heal||1),m-tgt.hp);if(want>0){const s=H.store===undefined?H.store=m*.3:H.store,free=Math.min(want,s);H.store=s-free;amount*=(free+(want-free)/6)/want}}return heal0(src,tgt,amount,o)};

/* ---- one step up: the world stops, choose one of three ---- */
const isGift=b=>b.patron==="heaven";
function choices(){const s=S(),out=[],add=c=>{if(c&&!out.some(q=>q.id&&q.id===c.id)){out.push(c);return true}},luck=Math.min(.5,H.level*.02);
  const fresh=GIFTS.filter(d=>!s.boons.some(b=>b.id===d.id)),got=s.boons.filter(b=>isGift(b)&&!Q.maxed(b)),rar=()=>chance(.08+luck*.3)?2:chance(.25+luck)?1:0;
  const g=()=>{if(got.length&&(chance(.25+.09*got.length)||!fresh.length))return Q.upChoice(pick(got));return fresh.length?Q.boonChoice(pick(fresh),rar()):null},p=()=>Q.offer(null,1)[0],u=()=>Q.ups(1,b=>!isGift(b))[0];
  for(const f of NB.shuffle([g,p,chance(.55)?u:chance(.5)?p:g]))add(f());for(let i=0;i<14&&out.length<3;i++)add(pick([g,p,u])());
  const spare=[()=>Q.plain("A Bowl of Soup in Between","Heal 40% of your health.","bowl","verdant","heal",()=>{C.heal(null,NB.hero,NB.hero.maxHp*.4,{whole:true})},0),()=>Q.plain("A Heavier Hand","Deal 4% more damage.","fist","steel","gift",()=>Q.bonus("dmg",.04),1),()=>Q.plain("One More Layer","Gain "+NB.n(12)+" health.","heart","verdant","gift",()=>Q.bonus("maxHp",12),1)];
  if(out.length<3||NB.hero.hp<NB.hero.maxHp*.35&&chance(.4)){if(out.length>2)out.pop();for(const f of spare)if(out.length<3)out.push(f())}return NB.shuffle(out)}
function refresh(){H.pull=H.gain=0;for(const b of S().boons)if(isGift(b)&&b.def.apply)b.def.apply(b.v)}
function ask(r,then){if(G.closePause)return false;G.hold(done=>NB.ui.reward(r,c=>{try{if(c&&c.apply)c.apply();R.recalc();refresh()}catch(x){NB.fail(x,"heaven gift")}done();NB.emit("rewarded",{choice:c});then&&then()}));return true}
function levelUp(){H.xp-=need(H.level);H.level++;const s=S(),h=NB.hero;s.sky=(s.sky||0)+(TUNE.step||1);/* his level on the road (step) has larger steps, up here he keeps the small ones: GROW.sky in p2h.js */R.recalc();sfx("reward",h,{vol:.8});NB.fx.column(h.x,h.z,{school:"radiant",dur:.8,r:1.3});
  for(const e of NB.ents)if(e.light&&e.alive&&hyp(e.x-h.x,e.z-h.z)<4){const a=NB.ang(h,e);e.kx+=sin(a)*9;e.kz+=cos(a)*9;if(e.act)F.cancel(e);e.stg=.35}
  ask({title:"Step "+H.level,sub:"Choose one. They will wait.",school:"radiant",heaven:true,choices:choices()})}

/* ================= begin, every step, end ================= */
const view0={};
function look(on){const v=NB.render.view,f=v.frame;if(on){if(view0.dist)return;Object.assign(view0,{dist:v.dist,f:Object.assign({},f,{dist:f.dist.slice()})});v.dist=27.5;f.dist[0]=27.5;f.dist[1]=33;f.king=28;f.soft=27.5}else if(view0.dist){v.dist=view0.dist;Object.assign(f,view0.f);f.dist=view0.f.dist;delete view0.dist}}
HV.node=()=>({type:"heaven",region:S()?S().region:0,leg:8,index:0,depth:0,seed:irand(1,2e9),reward:null});
/* called by game.js once the terrace stands and the hero is on it */
HV.begin=()=>{const s=S(),h=NB.hero;Object.assign(H,{on:true,over:false,late:1,t:0,min:0,kills:0,level:1,xp:0,seen:0,ping:-9,pn:0,great:[],up:[],line:null,done:[],soon:null,store:undefined,fell:[],lull:1.2,spawnT:0,squadT:75,eliteT:150,giftT:26,refillT:30,nextT:120,palmT:600,pull:0,gain:0,p0:s.step*3.96,cls:s.classId,look:0,fresh:!s.up,warned:false,next:null,killed0:s.kills,asked:0,theme:null,palm:false});
  s.heaven=H;R.recalc();refresh();look(true);H.needNow=need(1);harder();H.next={t:H.nextT,name:nextGreat().name,face:faceOf(nextGreat())};NB.audio.music("region5");h.toll=Math.max(h.toll,40);
  const go=()=>nextTheme();if(H.fresh){let n=0;const more=()=>{if(n++>=3){go();return}ask({title:["First blessing","Second blessing","Third blessing"][n-1],sub:"Something for the way up.",school:"radiant",heaven:true,choices:Q.offer(null,3,{fresh:1})},()=>later(.15,more))};more()}else go()};
const waits=[];const later=(s,f)=>waits.push({s,f});NB.on("frame",dt=>{for(let i=waits.length-1;i>=0;i--)if((waits[i].s-=dt)<=0){const f=waits.splice(i,1)[0].f;try{f()}catch(x){NB.fail(x,"heaven")}}});
/* a fresh hero straight from the hero page, or the one who has just walked eighty-one trials */
HV.start=cls=>G.startRun(cls,{heaven:true});
HV.goOn=()=>{const s=S();if(!s||!NB.hero||!NB.hero.alive)return false;s.up=true;s.sky=s.sky||1;/* the last kings of the road gave no level, here they count as a step */s.ended=false;s.summary=null;G.ending=false;G.paused=false;NB.ui.closeAll();NB.ui.hud(true);NB.clearRunSubs();Q.listen();R.recalc();const h=NB.hero;h.hp=h.maxHp;h.model.play("idle",{loop:true});G.fading=false;G.enter(HV.node());return true};
/* the result. Points: one for every full five minutes, three at most. No journey is counted, no level opens */
HV.end=how=>{const s=S();if(H.over)return s.summary;const sv=HV.save(),old=sv.best[H.cls],min=Math.floor(H.t/60),pts=Math.min(3,Math.floor(H.t/300)),B=NB.save.build||(NB.save.build={v:1,points:0,arts:{},heroes:{},by:{}});if(!B.by)B.by={};const before=R.build.points(H.cls);
  H.on=false;H.over=true;s.ended=true;H.kills=s.kills-H.killed0;const rec=!old||H.t>old.time;if(rec)sv.best[H.cls]={time:H.t,kills:H.kills,wave:min+1,level:H.level};if(pts)B.by[H.cls]=(B.by[H.cls]||0)+pts;NB.save.stats.kills+=H.kills;NB.persist();look(false);
  const who=s.hurtBy&&s.hurtBy.name;return s.summary={heaven:true,win:false,turned:how==="turned",classId:H.cls,title:"Havoc in Heaven",lines:[how==="turned"?"You went home. They are still at it.":who?"Stopped by "+who.replace(/^The /,"the ")+".":"Enough for one evening."],time:H.t,kills:H.kills,level:H.level,great:H.great.slice(),wave:min+1,best:sv.best[H.cls],old:old||null,record:rec,first:!old,shards:pts,sources:pts?[{id:"heaven",label:"Five minutes in heaven",n:pts,count:pts}]:[],before,points:R.build.points(H.cls),gained:{list:[],sum:pts},depth:s.depth,region:s.region,place:"heaven",killer:who||"",gold:s.gold,lesson:false,opened:0,deaths:0,cooked:s.cooked,count:81,run:NB.save.stats.runs,wins:NB.save.stats.wins,
    boons:s.boons.map(b=>({id:b.id,name:b.name,desc:b.desc,icon:b.icon,rarity:b.rarity,level:b.level,patron:b.patron,patronName:b.patronName})),gear:Object.assign({},s.gear)}};
NB.on("state",s=>{if(H.on&&(s==="title"||s==="select")){H.on=false;look(false)}if(s==="title"||s==="select"){wipe();H.over=false}});
NB.on("roomStart",e=>{if(e.node&&e.node.type!=="heaven"&&(H.on||H.over||L.length||lying.length)){H.on=H.over=false;look(false);wipe()}});

NB.on("death",e=>{const t=e.ent;if(!H.on||!t.foe||t.team!=="foe")return;H.kills++;if(t.gaveLight)return;t.gaveLight=1;
  const v=t.light?t.lr.xp:t.boss?0:t.elite?14:t.add?1:4;if(v)for(let i=0,n=v>4?4:1;i<n;i++)drop(t.x,t.z,v/n);if(t.elite&&!t.light)give(chance(.5)?"peach":pick(["gourd","jar"]),t.x,t.z)});
NB.system("heaven",dt=>{
  if(!H.on)return;const h=NB.hero;if(!h||!h.alive||G.state!=="fight")return;H.t+=dt;count();harder();const m=Math.floor(H.t/60);
  H.store=Math.min(h.maxHp*.3,(H.store===undefined?h.maxHp*.3:H.store)+h.maxHp*.026*dt);lightsStep(dt);thingsStep(dt);
  if(H.asked<NB.time&&H.xp>=need(H.level)&&!G.paused){H.asked=NB.time+.25;levelUp();return}
  /* the bodies of a new kind are made one at a time, a few seconds before they are needed */
  if(H.t%60>48&&!H.soon)chooseNext(m+1);if(H.soon&&H.soon.w.length&&(H.bakeT=(H.bakeT||0)-dt)<=0){H.bakeT=.5;kindOf(H.soon.w.shift())}
  if(m!==H.min){H.min=m;nextTheme();if(m%3===0&&NB.room.look)NB.room.look(H.look=(H.look+1)%4,18)}
  /* the great ones */
  for(const e of NB.ents)if(e.boss&&e.alive&&e.foe&&!e.great&&e.team==="foe"){/* a second one that a king brought along: he belongs to him */const u=H.up.find(q=>q.r===(e.def&&e.def.region))||H.up[H.up.length-1];if(!u)continue;asGreat(e,u.name,u.k);u.l.push(e)}
  for(let i=H.up.length-1;i>=0;i--){const u=H.up[i];if(u.l.every(e=>!e.alive||e.gone||!e.boss)){H.up.splice(i,1);fallen(u)}}
  const P=NB.court&&NB.court.palm;if(P&&H.t>=H.palmT){H.palmT+=600;H.nextT=Math.max(H.nextT,H.t+50);try{P.start({minute:m})}catch(x){NB.fail(x,"palm")}}
  if(H.t>=H.nextT){H.nextT+=120;const n=count2(),l=[];for(let i=0;i<n;i++){nextGreat();l.push(H.line.shift())}l.forEach((q,i)=>comeGreat(q,i,n));NB.audio.music("boss"+(l[0].r!==undefined&&l[0].r<7?l[0].r:5));H.song=true}
  else if(H.song&&!H.up.length){H.song=false;NB.audio.music("region"+pick([0,1,2,3,4,5,6]))}
  H.next.t=H.nextT-H.t;H.next.name=nextGreat().name;H.next.face=faceOf(nextGreat());H.next.palm=!!P&&H.palmT<H.nextT;
  /* the crowd. While a great one is here it is thinner, so he can be read */
  H.needNow=need(H.level);H.lull-=dt;const want=H.want*(H.up.length?.55:1)*(P&&P.on?.4:1);
  if((H.spawnT-=dt)<=0&&H.lull<=0){const gap=want-H.n;if(gap>1){const k=pack(Math.min(gap,4+Math.floor(H.t/60),10));H.spawnT=gap>want*.4?.1:.1+.07*k}else H.spawnT=.25}
  /* full bodies among them: small groups, and one with a name now and then */
  if((H.squadT-=dt)<=0){H.squadT=rand(15,22);if(H.full<8&&H.up.length<2){const l=(H.kinds||[]).slice(),a=rand(TAU),n=Math.min(4,2+Math.floor(H.t/240));for(let i=0;i<n;i++){const p=spot(a+rand(-.3,.3)),K=NB.foes.kingdoms[NB.foes.types[pick(l)].region];full(pick(K?K.types:l),p)}}}
  if((H.eliteT-=dt)<=0){H.eliteT=rand(38,52)-Math.min(16,H.t/60);if(H.full<9){const p=spot(rand(TAU));full(pick(H.kinds),p,H.t>420&&chance(.35)?"champion":true)}}
  if((H.giftT-=dt)<=0){H.giftT=rand(30,42);if(lying.length<4){const a=rand(TAU),p={x:h.x+sin(a)*8,z:h.z+cos(a)*7,r:.6};C.collide(p);give(h.hp<h.maxHp*.5&&chance(.6)?"peach":pick(["peach","gourd","jar"]),p.x,p.z)}}
  if((H.refillT-=dt)<=0){H.refillT=22;if(NB.room.refill)NB.room.refill(h.x,h.z)}
  /* nobody is left behind */
  if((H.farT=(H.farT||0)-dt)<=0){H.farT=.5;for(const e of NB.ents)if(e.light&&e.alive&&!e.act&&!e.statuses.length&&hyp(e.x-h.x,(e.z-h.z)*1.3)>25){const p=spot(rand(TAU));e.x=p.x;e.z=p.z;e.born=.3;e.model.appear(.3)}}
},19);
function full(id,p,elite){const D=NB.difficulty,e=NB.foes.spawn(id,p.x,p.z,{elite,hp:TUNE.full*(elite?.75:1)});if(e){e.ignoreClear=true;e.inv=.3}return e}
/* every shader is made while the screen is black */
NB.render.warmList.push(()=>{const K=kindOf("carpguard");if(!K)return null;const g=new T.Group(),b=K.body,l=K.line;jm.identity();b.setMatrixAt(0,jm);b.count=l.count=1;b.visible=l.visible=true;K.group.position.y=-60;return K.group});
})();
