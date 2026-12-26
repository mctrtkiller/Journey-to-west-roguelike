/* The Eighty-First Trial: the eight Oathkept and their companions. Original characters, built and animated in code.
   1 geometry kit, 2 rig (bones, two-bone reach, cloth springs), 3 pose channels and blending, 4 shared moves,
   5 the heroes, 6 companions. */
"use strict";
(function(){
const T=THREE,V3=T.Vector3,Q4=T.Quaternion,PI=Math.PI,{clamp,lerp,damp,wrap}=NB,sin=Math.sin,cos=Math.cos,hyp=Math.hypot;
const smooth=k=>k*k*(3-2*k);

/* ================= 1. geometry kit ================= */
const kit=new Map(),memo=(k,f,deg)=>{let g=kit.get(k);if(!g){g=crease(f(),deg);kit.set(k,g)}return g};
const pk=(P,i)=>Math.round(P[i]*4e3)+"_"+Math.round(P[i+1]*4e3)+"_"+Math.round(P[i+2]*4e3);
/* soft shading across gentle bends, hard edges across sharp ones */
function crease(g,deg=52){
  g=g.index?g.toNonIndexed():g;const P=g.attributes.position.array,n=P.length/9,F=new Float32Array(n*3),U=new Float32Array(n*3),N=new Float32Array(P.length),m=new Map(),lim=cos(deg*PI/180);
  for(let i=0;i<n;i++){const k=i*9,ax=P[k+3]-P[k],ay=P[k+4]-P[k+1],az=P[k+5]-P[k+2],bx=P[k+6]-P[k],by=P[k+7]-P[k+1],bz=P[k+8]-P[k+2];
    const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=hyp(x,y,z)||1;F[i*3]=x;F[i*3+1]=y;F[i*3+2]=z;U[i*3]=x/l;U[i*3+1]=y/l;U[i*3+2]=z/l;
    for(let j=0;j<3;j++){const q=pk(P,k+j*3);let a=m.get(q);if(!a)m.set(q,a=[]);a.push(i)}}
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const k=i*9+j*3;let x=0,y=0,z=0;
    for(const f of m.get(pk(P,k)))if(U[f*3]*U[i*3]+U[f*3+1]*U[i*3+1]+U[f*3+2]*U[i*3+2]>=lim-1e-6){x+=F[f*3];y+=F[f*3+1];z+=F[f*3+2]}
    const l=hyp(x,y,z)||1;N[k]=x/l;N[k+1]=y/l;N[k+2]=z/l}
  const o=new T.BufferGeometry();o.setAttribute("position",new T.BufferAttribute(P,3));o.setAttribute("normal",new T.BufferAttribute(N,3));return o;
}
/* closed index mesh, turned right side out by its signed volume */
function solid(P,I){
  let v=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c])}
  if(v<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(P),3));g.setIndex(I);return g;
}
/* stacked rings [y,rx,rz,cx,cz]; pow>2 makes boxier sections */
const loft=(R,seg=12,pow=2,deg)=>memo("loft"+JSON.stringify([R,seg,pow,deg]),()=>{
  const P=[],I=[],f=v=>Math.sign(v)*Math.pow(Math.abs(v),2/pow);
  for(const[y,rx,rz=rx,cx=0,cz=0]of R)for(let j=0;j<seg;j++){const a=j/seg*PI*2;P.push(cx+f(sin(a))*rx,y,cz+f(cos(a))*rz)}
  for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;I.push(a,b,a+seg,b,b+seg,a+seg)}
  for(const i of[0,R.length-1]){const c=P.length/3,r=R[i];P.push(r[3]||0,r[0],r[4]||0);for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;i?I.push(a,b,c):I.push(b,a,c)}}
  return solid(P,I)},deg);
/* tapered tube through points; r may be a number, a list, or [ra,rb] pairs in a list */
const tube=(pts,r,seg=6,n=pts.length*3,deg)=>memo("tube"+JSON.stringify([pts,r,seg,n]),()=>{
  const c=new T.CatmullRomCurve3(pts.map(p=>new V3(...p))),f=c.computeFrenetFrames(n,false),P=[],I=[],at=k=>{if(typeof r==="number")return[r,r];if(r.length<2)return typeof r[0]==="number"?[r[0],r[0]]:r[0];const x=k*(r.length-1),i=Math.min(r.length-2,x|0),u=x-i,a=r[i],b=r[i+1],g=q=>typeof q==="number"?[q,q]:q;return[lerp(g(a)[0],g(b)[0],u),lerp(g(a)[1],g(b)[1],u)]};
  for(let i=0;i<=n;i++){const p=c.getPoint(i/n),q=at(i/n),A=f.normals[i],B=f.binormals[i];for(let j=0;j<seg;j++){const a=j/seg*PI*2,x=cos(a)*q[0],y=sin(a)*q[1];P.push(p.x+A.x*x+B.x*y,p.y+A.y*x+B.y*y,p.z+A.z*x+B.z*y)}}
  for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;I.push(a,b,a+seg,b,b+seg,a+seg)}
  for(const i of[0,n]){const p=c.getPoint(i/n),k=P.length/3;P.push(p.x,p.y,p.z);for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;i?I.push(a,b,k):I.push(b,a,k)}}
  return solid(P,I)},deg);
/* cloth or wing sheet with thickness; fn(u 0..1, v 0..1) -> [x,y,z] */
const sheet=(key,fn,nu,nv,th=.022)=>memo("sheet"+key,()=>{
  const P=[],I=[],e=.004,id=(s,i,j)=>s*(nu+1)*(nv+1)+j*(nu+1)+i,a=new V3(),b=new V3(),n=new V3();
  for(let s=0;s<2;s++)for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=fn(u,v),u0=Math.max(0,u-e),u1=Math.min(1,u+e),v0=Math.max(0,v-e),v1=Math.min(1,v+e),A=fn(u0,v),B=fn(u1,v),C=fn(u,v0),D=fn(u,v1);
    a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);b.set(D[0]-C[0],D[1]-C[1],D[2]-C[2]);n.crossVectors(a,b);if(n.lengthSq()<1e-14)n.set(0,0,1);n.normalize();const k=(s?-1:1)*th/2;P.push(p[0]+n.x*k,p[1]+n.y*k,p[2]+n.z*k)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let q=id(0,i,j),r=id(0,i+1,j),t=id(0,i,j+1),w=id(0,i+1,j+1);I.push(q,r,t,r,w,t);q=id(1,i,j);r=id(1,i+1,j);t=id(1,i,j+1);w=id(1,i+1,j+1);I.push(q,t,r,r,t,w)}
  const rim=(p,q)=>{const x=id(0,...p),y=id(0,...q),z=id(1,...p),w=id(1,...q);I.push(x,z,y,y,z,w)};
  for(let i=0;i<nu;i++){rim([i,0],[i+1,0]);rim([i+1,nv],[i,nv])}for(let j=0;j<nv;j++){rim([0,j+1],[0,j]);rim([nu,j],[nu,j+1])}
  return solid(P,I)},60);
const ball=memo("ball",()=>new T.SphereGeometry(1,12,9)),dot=memo("dot",()=>new T.SphereGeometry(1,8,6)),nut=memo("nut",()=>new T.IcosahedronGeometry(1,0),10);
const rod=(r0,r1,h,seg=8)=>memo("rod"+[r0,r1,h,seg],()=>new T.CylinderGeometry(r1,r0,h,seg));
const ring=(R,r,a=16,b=6,arc=PI*2)=>memo("ring"+[R,r,a,b,arc],()=>new T.TorusGeometry(R,r,b,a,arc));
const slab=(w,h,d,b=.02)=>memo("slab"+[w,h,d,b],()=>{const g=new T.BoxGeometry(1,1,1,3,3,3),P=g.attributes.position,s=[w/2,h/2,d/2],v=[0,0,0];b=Math.min(b,...s);
  for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)].map((c,k)=>{const o=Math.abs(c)>.4,sg=Math.sign(c);v[k]=o?sg:0;return sg*(s[k]-b)});const l=hyp(...v)||1;P.setXYZ(i,...q.map((c,k)=>c+v[k]/l*b))}g.deleteAttribute("uv");return g});
/* part shorthand: geometry, colour, position, scale, rotation, extras {glow,grad,c2 (colour at the foot),mat jitter} */
const a=(g,c,p,s,r,x)=>[g,c,Object.assign({p:p||[0,0,0],s:s===undefined||s===null?1:s,r:r||[0,0,0]},x)];
/* rotation given as lean then heading, for parts placed around a ring */
const yxz=(x,y,z=0)=>{_eu0.set(x,y,z,"YXZ").reorder("XYZ");return[_eu0.x,_eu0.y,_eu0.z]},_eu0=new T.Euler();
const flip=l=>l.map(([g,c,o])=>{const s=typeof o.s==="number"?[o.s,o.s,o.s]:o.s;return[g,c,Object.assign({},o,{p:[-o.p[0],o.p[1],o.p[2]],r:[o.r[0],-o.r[1],-o.r[2]],s:[-s[0],s[1],s[2]]})]});
const _qa=new T.Quaternion(),_qb=new T.Quaternion(),_vx=new T.Vector3();
/* move and turn a finished group of parts */
const xf=(l,p,r)=>l.map(([g,c,o])=>{_qa.setFromEuler(_eu0.set(r[0],r[1],r[2],"XYZ"));_vx.set(...o.p).applyQuaternion(_qa);const q=[_vx.x+p[0],_vx.y+p[1],_vx.z+p[2]];_qb.setFromEuler(_eu0.set(o.r[0],o.r[1],o.r[2],"XYZ")).premultiply(_qa);_eu0.setFromQuaternion(_qb,"XYZ");return[g,c,Object.assign({},o,{p:q,r:[_eu0.x,_eu0.y,_eu0.z]})]});
const both=l=>l.concat(flip(l));
const around=(n,f,a0=0)=>{const l=[];for(let i=0;i<n;i++){const q=a0+i/n*PI*2,r=f(sin(q),cos(q),q,i);if(r)l.push(...(Array.isArray(r[0])?r:[r]))}return l};
/* links of a chain running down +y from y0 */
const links=(n,y0,step,c,k=1)=>{const l=[];for(let i=0;i<n;i++)l.push(a(ring(.034,.0125,8,5),c,[0,y0+i*step,0],[k*.8,k*1.35,k],[0,i%2?PI/2:0,0],{grad:.1}));return l};

/* merge once per hero and bone, keep forever: a second copy of a hero costs no geometry work */
const baked=new Map(),_ca=new T.Color(),_cb=new T.Color();
function bake(key,fn,tip){
  let g=baked.get(key);if(g)return g;
  const list=fn().filter(Boolean);g=NB.mergeParts(list);if(tip)g.rotateX(PI/2);
  const P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color.array,G=g.attributes.glow.array,S=new Float32Array(P.length);let k=0;
  for(const[q,c,o]of list){
    const n=q.index?q.index.count:q.attributes.position.count,e=k+n,m=new Map(),up=tip?2:1,sg=1;let y0=1e9,y1=-1e9;
    for(let i=k;i<e;i++){const y=P[i*3+up]*sg;if(y<y0)y0=y;if(y>y1)y1=y;const h=pk(P,i*3);let v=m.get(h);if(!v)m.set(h,v=[0,0,0,[]]);const nk=Math.round(N[i*3]*50)+"_"+Math.round(N[i*3+1]*50)+"_"+Math.round(N[i*3+2]*50);if(!v[3].includes(nk)){v[3].push(nk);v[0]+=N[i*3];v[1]+=N[i*3+1];v[2]+=N[i*3+2]}}
    if(o.c2){_ca.set(c);_cb.set(o.c2)}
    for(let i=k;i<e;i++){const v=m.get(pk(P,i*3)),l=hyp(v[0],v[1],v[2])||1;S[i*3]=v[0]/l;S[i*3+1]=v[1]/l;S[i*3+2]=v[2]/l;
      if(o.c2){const t=clamp((P[i*3+up]-y0)/(y1-y0||1),0,1),f=1-(o.grad??.3)*(1-t);C[i*3]=lerp(_cb.r,_ca.r,t)*f;C[i*3+1]=lerp(_cb.g,_ca.g,t)*f;C[i*3+2]=lerp(_cb.b,_ca.b,t)*f}
      /* brush: each facet a shade of its own, tops warm, undersides cool */
      const tri=(i/3|0),j=o.glow?1:1+((tri*7919+k*31)%17/16-.5)*.09,ny=o.glow?.3:N[i*3+up]*.5+.5;
      if(!o.glow)G[i]=(.13+.15*ny)*(o.fill||1);C[i*3]*=j*lerp(.84,1.07,ny);C[i*3+1]*=j*lerp(.86,1.04,ny);C[i*3+2]*=j*lerp(.97,1,ny)}
    k=e}
  g.setAttribute("sn",new T.BufferAttribute(S,3));g.computeBoundingSphere();g.userData.shared=true;baked.set(key,g);return g;
}
/* ink line that follows dissolve and never tears at hard edges */
const inkMat=(u,col,w)=>NB.render.ink?NB.render.ink.line({col,w:w*1.25,dissolve:u.dissolve,sn:1}):new T.ShaderMaterial({side:T.BackSide,uniforms:{c:{value:new T.Color(col)},w:{value:w},dissolve:u.dissolve},
  vertexShader:"attribute vec3 sn;uniform float w;varying vec3 vOP;void main(){vOP=position;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*sn);p.xyz+=n*w*max(-p.z/22.,.4);gl_Position=projectionMatrix*p;}",
  fragmentShader:"uniform vec3 c;uniform float dissolve;varying vec3 vOP;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){if(dissolve>0.&&h3(floor(vOP*14.))<dissolve+.02)discard;gl_FragColor=vec4(c,1.);}"});

/* ================= 2. rig ================= */
const _v=new V3(),_w=new V3(),_x=new V3(),_y=new V3(),_z=new V3(),_n=new V3(),_e=new V3(),_q=new Q4(),_p=new Q4(),_m=new T.Matrix4(),_eu=new T.Euler();
const worldQ=(o,q)=>{q.identity();for(let p=o;p&&p!==NB.scene;p=p.parent)q.premultiply(p.quaternion);return q};
/* two-bone reach. s start, t goal, la lb lengths, pole = where the joint points. Leaves the real end in `end` */
function reach(s,t,la,lb,pole,sg,gu,gl,end){
  _x.subVectors(t,s);const d=clamp(_x.length(),Math.abs(la-lb)+.02,la+lb-.004);_x.normalize();
  const c=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),h=Math.sqrt(1-c*c);
  _y.copy(pole).addScaledVector(_x,-pole.dot(_x));if(_y.lengthSq()<1e-6)_y.set(0,0,sg);_y.normalize();
  end.copy(s).addScaledVector(_x,d);_e.copy(s).addScaledVector(_x,c*la).addScaledVector(_y,h*la);
  _n.crossVectors(_x,_y).multiplyScalar(-sg).normalize();
  _v.subVectors(s,_e).normalize();_w.crossVectors(_n,_v);_m.makeBasis(_n,_v,_w);gu.quaternion.setFromRotationMatrix(_m);gu.position.copy(s);
  _v.subVectors(_e,end).normalize();_w.crossVectors(_n,_v);_m.makeBasis(_n,_v,_w);gl.quaternion.setFromRotationMatrix(_m);gl.position.copy(_e);
}
/* hanging things: a tail point in the world on a spring, so capes, chains and braids lag, stream and settle by themselves */
function spring(rig,parent,p,len,o={}){
  const g=new T.Group();g.position.set(...p);parent.add(g);
  const s={g,parent,len,axis:new V3(...(o.axis||[0,-1,0])).normalize(),pre:new Q4(),k:o.k??50,d:o.d??5,gr:o.g??10,n:o.n?new V3(...o.n).normalize():null,min:o.min??0,cone:o.cone??-1,legs:!!o.legs,wob:o.wob||0,tail:new V3(),v:new V3(),on:false,ph:rig.springs.length*1.7};
  rig.springs.push(s);return s;
}
function springStep(s,rig,dt){
  const g=s.g;_v.copy(g.position).applyMatrix4(s.parent.matrixWorld);worldQ(s.parent,_q);
  _x.copy(s.axis).applyQuaternion(s.pre);_y.copy(_x).applyQuaternion(_q).multiplyScalar(s.len).add(_v);
  if(!s.on||_y.distanceToSquared(s.tail)>9){s.tail.copy(_y);s.v.set(0,0,0);s.on=true}
  _w.copy(s.tail);
  if(dt>0){const fallen=rig.ent&&rig.ent.alive===false;s.v.addScaledVector(_z.subVectors(_y,s.tail),s.k*(fallen?.2:1)*dt);s.v.y-=s.gr*(fallen?2.4:1)*dt;if(s.wob){const w=s.wob*dt;s.v.x+=sin(rig.t*2.3+s.ph)*w;s.v.z+=cos(rig.t*1.7+s.ph*1.3)*w}
    s.v.multiplyScalar(Math.exp(-s.d*dt));s.tail.addScaledVector(s.v,dt)}
  _z.subVectors(s.tail,_v);if(_z.lengthSq()<1e-8)_z.copy(_y).sub(_v);_z.normalize();_p.copy(_q).invert();_z.applyQuaternion(_p);
  if(s.n){let mn=s.min;if(s.legs)for(const k of rig.knees){const o=_n.copy(k).sub(g.position),pr=o.dot(s.n)+.1,dr=Math.max(.05,-o.y);mn=Math.max(mn,pr/hyp(pr,dr))}const q=_z.dot(s.n);if(q<mn)_z.addScaledVector(s.n,mn-q).normalize()}
  if(s.cone>-1){const q=_z.dot(_x);if(q<s.cone){_n.copy(_z).addScaledVector(_x,-q);if(_n.lengthSq()<1e-8)_n.set(1,0,0);_n.normalize();_z.copy(_x).multiplyScalar(s.cone).addScaledVector(_n,Math.sqrt(1-s.cone*s.cone))}}
  g.quaternion.setFromUnitVectors(_x,_z).multiply(s.pre);
  s.tail.copy(_z).applyQuaternion(_q).multiplyScalar(s.len).add(_v);
  if(dt>0){s.v.subVectors(s.tail,_w).divideScalar(dt);const l=s.v.length();if(l>26)s.v.multiplyScalar(26/l)}
  g.updateMatrix();g.matrixWorld.multiplyMatrices(s.parent.matrixWorld,g.matrix);
}

/* ================= 3. pose channels =================
   A pose is one flat array. Hands are polar around the chest: [yaw, height from shoulder, reach], so a lerp is a swing.
   Weapons are [yaw, pitch, roll] in the chest frame; yaw + is the hero's left, pitch + is tip up.
   lift jump height, turn whole body spin, sq squash, p hip offset, h hip, c chest, n head rotations, eR eL elbow raise,
   R W right hand and what it holds, L V left, fR fL feet [x,y,z,heel,yaw], x extras per hero,
   g gz left hand grips W at gz, d dr right hand draws back from V, flip somersault around the hips in turns (+ is forward). */
const CH={lift:[0,1],turn:[1,1],sq:[2,1],p:[3,3],h:[6,3],c:[9,3],n:[12,3],R:[15,3],eR:[18,1],L:[19,3],eL:[22,1],W:[23,3],V:[26,3],fR:[29,5],fL:[34,5],x:[39,6],g:[45,1],gz:[46,1],d:[47,1],dr:[48,1],flip:[49,1]},NC=50;
const LEGW=new Float32Array(NC);[3,4,5].forEach(i=>LEGW[i]=.75);[6,7,8].forEach(i=>LEGW[i]=.4);for(let i=29;i<39;i++)LEGW[i]=1;
const put=(A,o,k=1)=>{for(const n in o){const c=CH[n];if(!c)continue;const v=o[n],foot=n==="fR"||n==="fL"||n==="p";for(let i=0;i<c[1];i++){const q=typeof v==="number"?v:v[i];if(q!==undefined&&q!==null)A[c[0]+i]=foot&&i<3?q*k:q}}return A};
const EASE={l:t=>t,i:t=>t*t,I:t=>t*t*t,o:t=>1-(1-t)*(1-t),O:t=>1-Math.pow(1-t,3),s:smooth,b:t=>{const q=t-1;return 1+2.2*q*q*q+1.2*q*q}};
/* keys [time 0..1, ease, changes]; anything not named keeps its value from the key before */
function compile(base,def,k){let cur=base;return Object.assign({},def,{keys:(def.k||[[0,"s",{}]]).map(([t,e,o])=>{cur=put(Float32Array.from(o.$base?base:cur),o,k);return{t,e:EASE[e]||smooth,v:cur}})})}
function evalKeys(an,t,out){const K=an.keys;let i=0;while(i<K.length&&K[i].t<=t)i++;if(i===0||i===K.length){out.set(K[Math.min(i,K.length-1)].v);return}const p=K[i-1],q=K[i],u=q.e((t-p.t)/(q.t-p.t));for(let j=0;j<NC;j++)out[j]=p.v[j]+(q.v[j]-p.v[j])*u}

/* the moment of contact: `at` in the pose, or the end of its last falling-in key (ease I, or i). `hit` seconds are laid on it:
   the gathering fills the time before the blow, the blow itself never takes longer than `sd`, the follow-through is held for at least `hs` seconds */
const contact=an=>{if(an.ci===undefined){const K=an.keys;let c=-1;if(an.at!==undefined)c=K.findIndex(k=>k.t>=an.at-1e-4);else{for(let i=0;i<K.length&&c<0;i++)if(K[i].e===EASE.I)c=i;for(let i=0;i<K.length&&c<0;i++)if(K[i].e===EASE.i)c=i}
  if(an.at===undefined&&c>=0&&K[c].t>.95)c=-1;an.ci=c;an.at=c<0?-1:an.at??K[c].t;an.st=0;an.ho=1;if(c>=0){for(const k of K){if(k.t<an.at-1e-4)an.st=k.t;else if(k.t>an.at+1e-4){an.ho=k.t;break}}}}return an.at};
const warpT=(an,t,H,D)=>{const c=an.at,s=an.st;if(t<H){const b=Math.min(Math.max(.05,Math.min((c-s)/c*H,an.sd||.13)),H*.6),a=H-b;return t<a?s*t/a:s+(c-s)*(t-a)/b}
  if(c>=1)return 1;const h=an.ho,R=D-H,w=Math.min(Math.max((h-c)/(1-c)*R,an.hs||.034),R*.5),q=t-H;return h>=1?c+(1-c)*q/R:q<w?c+(h-c)*q/w:h+(1-h)*(q-w)/(R-w)};
const DEF={};   /* class id -> design, filled below */
const JOINTS=["hips","chest","head","uR","fR","uL","fL","tR","sR","oR","tL","sL","oL","W","V"];
function make(id){
  const D=DEF[id],R=Object.assign({hip:.8,hipW:.115,thigh:.37,shin:.37,ankle:.08,chest:.12,shX:.24,shY:.34,ua:.27,fa:.26,neck:.44,neckZ:.01},D.rig),K=R.hip/.8;
  const root=new T.Group();root.name="hero-"+id;
  const mat=NB.paint({rim:D.rim??.42,rimColor:D.rimCol||"#cfe6ff"}),u=mat.userData.u,ink=inkMat(u,D.ink||"#1a1216",.027);u.flashCol.value.set("#ffffff");
  let ghost=null,veiled=0;
  const B={},meshes=[],rig={id,D,R,B,root,mat,springs:[],knees:[new V3(),new V3()],t:0,P:new Float32Array(NC),handR:new V3(),handL:new V3(),extra:{}};
  const pivot=B.pivot=new T.Group();pivot.rotation.order="YXZ";root.add(pivot);
  for(const n of JOINTS)B[n]=new T.Group();
  pivot.add(B.hips,B.tR,B.sR,B.oR,B.tL,B.sL,B.oL);B.hips.add(B.chest);B.chest.add(B.head,B.uR,B.fR,B.uL,B.fL,B.W,B.V);
  B.chest.position.y=R.chest;B.head.position.set(0,R.neck,R.neckZ);for(const n of["hips","W","V","chest","head"])B[n].rotation.order="YXZ";
  /* add(bone, name, parts, {tip: built along +y but points along +z, line:false = no ink}) */
  const add=(bone,key,fn,o={})=>{const g=o.geo||bake(id+"/"+key,fn,o.tip),m=new T.Mesh(g,o.mat||mat);m.castShadow=o.cast!==false;m.receiveShadow=o.receive!==false;m.frustumCulled=false;m.matrixAutoUpdate=!!o.moves;(typeof bone==="string"?B[bone]:bone.g||bone).add(m);meshes.push(m);
    if(o.line!==false){const h=new T.Mesh(g,o.ink||ink);h.userData.ink=true;h.frustumCulled=false;h.matrixAutoUpdate=false;m.add(h);m.userData.inkMesh=h}else m.userData.noInk=true;return m};
  /* head and hair: softly shaded parts and the painted face, see 1b-face.js */
  let fk=null;const face=(bone,key,fn,o={})=>{if(!fk)fk=rig.face=faceKit(id,u,D);const m=add(bone,key,null,{...o,geo:bakeFace(id+"/"+key,fn),mat:fk.mat,ink:fk.ink});m.userData.face=true;return m};
  const pair=(b,fn,more)=>{add(b+"L",b,()=>more?fn().concat(more()):fn());add(b+"R",b+"R",()=>flip(fn()))};
  const group=par=>{const g=new T.Group();(typeof par==="string"?B[par]:par.g||par).add(g);return g};
  const cloth=(par,p,len,o)=>spring(rig,typeof par==="string"?B[par]:par.g||par,p,len,o);
  D.build({add,face,pair,group,cloth,rig,B,R});

  /* poses */
  const base=put(new Float32Array(NC),Object.assign({x:[0,0,0,0,0,0]},{fR:[-.15,0,-.06,0,-.3],fL:[.15,0,.08,0,.28],R:[-1.4,-.46,.3],L:[1.4,-.46,.3]},D.base),K);
  const runP=put(Float32Array.from(base),D.run||{},K),G=Object.assign({T:.4,sw:[.0,0,.95,.08],lean:.2,bob:.05,lift:.3,twist:.3,stride:1,roll:.06},D.gait);
  const A={};let src=null;const anim=n=>{if(A[n])return A[n];src=src||Object.assign(shared(D),D.arms?combos(D):null,D.moves);const d=src[n];return d?A[n]=compile(base,d,K):null};
  const now=rig.P,from=new Float32Array(NC),act=new Float32Array(NC);now.set(base);from.set(base);
  let cur=null,ct=0,cd=1,hitAt=0,loop=false,bt=1,bd=.1,ph=0,mv=0,lx=0,lz=1,hurt=0,hurtV=0,vis=null,look=0,bank=0,fidget=NB.rand(3,7),lastFace=0,glow=0;
  const tw=new T.Group();
  /* start a crossfade from wherever the body is; the further it is off the ground, turned or stretched, the longer it takes */
  const snap=d=>{from.set(now);from[1]=wrap(from[1]);from[49]-=Math.round(from[49]);if(D.flipX)from[D.flipX]-=Math.round(from[D.flipX]);let far=Math.abs(from[0])*.16+Math.abs(from[1])*.05+Math.abs(from[49])*.4;for(const o of[29,34])far=Math.max(far,Math.max(0,from[o+1]-.1)*.2);bt=0;bd=Math.max(d,Math.min(.24,.05+far))};
  const stop=(d=.22)=>{if(cur){cur=null;snap(d)}};

  function pose(dt,ent){
    const t=rig.t+=dt,sp=ent&&ent.alive!==false?ent.moving||0:0,run=clamp(sp/6,0,1.25),P=now;
    mv=damp(mv,sp>.25?1:0,sp>.25?16:12,dt);
    if(sp>.25){const f=vis??0,wx=ent.vx||0,wz=ent.vz||0,l=hyp(wx,wz)||1,qx=(wx*cos(f)-wz*sin(f))/l,qz=(wx*sin(f)+wz*cos(f))/l;lx=damp(lx,qx,14,dt);lz=damp(lz,qz,14,dt)}
    /* action first: decides how much the legs may run */
    let legs=1,on=0;
    if(cur){ct+=dt;const k=hitAt&&ct<cd?warpT(cur,ct,hitAt,cd):ct/cd;if(!loop&&k>=1){if(cur.hold)evalKeys(cur,1,act);else stop(cur.out||.24)}else{evalKeys(cur,loop?k%1:k,act);if(cur.fn)cur.fn(act,loop?k%1:k,t,rig)}if(cur){on=1;legs=cur.legs??0}}
    const M=mv*(1-legs*on);
    /* standing: breath and small shifts of weight */
    const br=sin(t*2.1);P.set(rig.show&&D.show?rig.showP||(rig.showP=put(Float32Array.from(base),D.show,K)):base);P[4]+=br*.008;P[3]+=sin(t*.8)*.012;P[9]+=br*.022;P[12]-=br*.02;P[13]+=sin(t*.55)*.12;P[16]+=br*.014;P[20]+=sin(t*2.1-.5)*.014;if(D.idle)D.idle(P,t,rig);
    if(M>.001){
      const cyc=G.T*lerp(1.7,1,Math.min(1,run)),duty=lerp(.62,.4,Math.min(1,run));if(dt>0)ph=(ph+dt/cyc)%1;
      const half=Math.min(.42*K*G.stride,sp*cyc*duty/2),s=sin(ph*PI*2),amp=Math.min(1,.35+run*.65),nar=lerp(1,.62,run);
      for(let i=0;i<NC;i++)P[i]+=(runP[i]-base[i])*M;
      for(let f=0;f<2;f++){const o=f?29:34,q=(ph+(f?.5:0))%1;let z,y=0,pt;
        if(q<duty){const e=q/duty;z=half*(1-2*e);pt=e<.25?-.25*(1-e*4):Math.max(0,(e-.5)*2)*.75;y=0}
        else{const e=(q-duty)/(1-duty),m=smooth(e);z=-half+2*half*m;y=sin(Math.min(1,e*1.08)*PI)*G.lift*K*amp*(1-.35*e);pt=lerp(.95,-.25,Math.pow(e,1.4))}
        const bx=base[o]*nar;P[o]=lerp(P[o],bx+lx*z,M);P[o+1]=lerp(P[o+1],y,M);P[o+2]=lerp(P[o+2],lz*z+(lz<0?.05:-.02)*K,M);P[o+3]=lerp(P[o+3],pt*(lz<-.3?.4:1),M);P[o+4]=lerp(P[o+4],base[o+4]*.35+lx*.5*(lz<-.2?-1:1),M)}
      const bob=cos((ph-duty/2)*PI*4);P[4]+=(-.035-bob*G.bob*amp)*K*M;P[2]+=-bob*.022*amp*M;
      P[7]+=-s*.22*amp*M;P[10]+=s*(.22+G.twist)*amp*M;P[13]+=-s*G.twist*.8*amp*M;P[8]+=(cos(ph*PI*2)*G.roll*amp-lx*.16*run)*M;P[6]+=G.lean*lz*Math.min(1,run)*M;P[12]-=G.lean*.55*lz*M;P[9]+=bob*.03*M;
      const w=G.sw;P[15]+=-s*w[0]*amp*M;P[16]+=Math.abs(s)*w[1]*amp*M;P[19]+=-s*w[2]*amp*M;P[20]+=Math.abs(s)*w[3]*amp*M;if(D.runFx)D.runFx(P,ph,M*amp,rig);
    }
    if(on)for(let i=0;i<NC;i++)P[i]=lerp(P[i],act[i],LEGW[i]?1-M*LEGW[i]:1);
    if(bt<1){bt=Math.min(1,bt+dt/bd);const k=hitAt&&bd>.09?smooth(bt):1-Math.pow(1-bt,1.7);for(let i=0;i<NC;i++)P[i]=from[i]+(P[i]-from[i])*k}
    /* flinch: a spring on top of whatever is happening */
    hurtV+=(-hurt*260-hurtV*17)*dt;hurt+=hurtV*dt;P[9]-=hurt*.55;P[12]-=hurt*.7;P[5]-=hurt*.16*K;P[4]-=Math.abs(hurt)*.05;P[8]+=hurt*.12;P[2]-=hurt*.1;
    if(!on){P[13]+=look*.7;P[10]+=look*.22}P[8]+=bank;
    /* before the road: the head turns to the player */
    if(rig.show&&!on){const c=NB.camera.position,hx=(ent?ent.x:0),hz=(ent?ent.z:0),hy=(ent?ent.y:0)+R.hip+R.chest+R.neck+.2,yw=wrap(Math.atan2(c.x-hx,c.z-hz)-(vis??0)),pt=clamp(-Math.atan2(c.y-hy,hyp(c.x-hx,c.z-hz)),-.4,.3),y=wrap(yw-(P[1]+P[7]+P[10]+P[13])),x=pt*.8-(P[6]+P[9]+P[12]);P[13]+=clamp(y+(D.showYaw||0),-1.1,1.1)*.92;P[12]+=clamp(x,-.8,.8)*.92}
  }

  /* the whole body turns over around a point just below the hips */
  function somersault(k){const q=k*PI*2,c=R.hip*.8,z=-c*sin(q),w=pivot.rotation.y;pivot.rotation.x=q;pivot.position.x=sin(w)*z;pivot.position.z=cos(w)*z;if(Math.abs(q)>1e-4)pivot.position.y+=c*(1-cos(q))}
  function apply(dt){
    const P=now,s=P[2];
    /* if the game already carries the hero through the air, only add what is missing */
    const en=rig.ent,air=en&&!en.fixed&&en.y>0?en.y:0;pivot.position.y=air?Math.max(0,P[0]-air):P[0];pivot.scale.set(1/Math.sqrt(1+s),1+s,1/Math.sqrt(1+s));somersault(P[49]);
    const H=B.hips;H.position.set(P[3],R.hip+P[4],P[5]);H.rotation.set(P[6],P[7],P[8]);H.updateMatrix();
    B.chest.rotation.set(P[9],P[10],P[11]);B.head.rotation.set(P[12],P[13],P[14]);
    for(let f=0;f<2;f++){const o=f?29:34,sd=f?-1:1,hp=P[o+3];
      _v.set(sd*R.hipW,-.03,0).applyMatrix4(H.matrix);const st=rig.s0||(rig.s0=new V3()),go=rig.g0||(rig.g0=new V3()),po=rig.p0||(rig.p0=new V3());st.copy(_v);
      if(D.footMax){const l=hyp(P[o],P[o+2]);if(l>D.footMax){P[o]*=D.footMax/l;P[o+2]*=D.footMax/l}}const heel=Math.max(0,hp),yw=P[o+4]+P[7]*.4;go.set(P[o]-sin(yw)*sin(heel)*.02,P[o+1]+R.ankle+sin(heel)*.14,P[o+2]-(1-cos(heel))*.1);po.set(sin(yw)+sd*.12,.05,cos(yw));
      const tb=f?B.tR:B.tL,sb=f?B.sR:B.sL,ob=f?B.oR:B.oL;reach(st,go,R.thigh,R.shin,po,-1,tb,sb,_z);
      ob.position.copy(_z);ob.quaternion.setFromEuler(_eu.set(hp,yw,0,"YXZ"));
      rig.knees[f].copy(sb.position).sub(H.position);_q.copy(H.quaternion).invert();rig.knees[f].applyQuaternion(_q)}
    const hand=(o,e,sd,bu,bf,out)=>{const st=rig.s1||(rig.s1=new V3()),go=rig.g1||(rig.g1=new V3()),po=rig.p1||(rig.p1=new V3());st.set(sd*R.shX,R.shY,0);if(o)go.copy(o);po.set(sd*(.4+.8*e),-.8+1.4*e,-.6+.25*e);reach(st,go,R.ua,R.fa,po,1,bu,bf,out)};
    const goal=(o,v)=>v.set(sin(P[o])*P[o+2],R.shY+P[o+1],cos(P[o])*P[o+2]),W=B.W,V=B.V;
    W.rotation.set(-P[24],P[23],P[25]);V.rotation.set(-P[27],P[26],P[28]);const gg=rig.gg||(rig.gg=new V3()),ho=rig.ho||(rig.ho=new V3());
    const doL=()=>{goal(19,gg);const g=clamp(P[45],0,1);if(g>0){ho.set(0,0,P[46]).applyQuaternion(W.quaternion).add(rig.handR);gg.lerp(ho,g)}hand(gg,P[22],1,B.uL,B.fL,rig.handL);V.position.copy(rig.handL)};
    const doR=()=>{goal(15,gg);const d=clamp(P[47],0,1);if(d>0){ho.set(0,0,-P[48]).applyQuaternion(V.quaternion).add(rig.handL);gg.lerp(ho,d)}hand(gg,P[18],-1,B.uR,B.fR,rig.handR);W.position.copy(rig.handR);if(D.tip)lift()};
    const lift=()=>{B.chest.updateMatrix();pivot.updateMatrix();_m.multiplyMatrices(H.matrix,B.chest.matrix).premultiply(pivot.matrix);_v.copy(W.position).applyMatrix4(_m);_p.copy(pivot.quaternion).multiply(H.quaternion).multiply(B.chest.quaternion);
      const L=typeof D.tip[0]==="function"?D.tip[0](rig,P):D.tip[0],y=_v.y+air;_x.set(0,0,1).applyQuaternion(W.quaternion).applyQuaternion(_p);const need=clamp((D.tip[1]-y)/L,-.99,.99);
      if(_x.y<need){const f=hyp(_x.x,_x.z)||1,g=Math.sqrt(1-need*need)/f;_y.set(_x.x*g,need,_x.z*g).normalize();_q.setFromUnitVectors(_x,_y);W.quaternion.premultiply(_p).premultiply(_q).premultiply(_p.invert())}};
    if(P[47]>.01||D.leftFirst){doL();doR()}else{doR();doL()}
    root.updateMatrixWorld(true);if(D.spring)D.spring(rig,P,dt);
    for(const s of rig.springs)springStep(s,rig,dt);
    if(D.after)D.after(rig,P,dt);
  }

  const M={
    root,rig,
    play(n,o={}){
      if(n==="idle"){stop(.25);return}
      if(n==="run")return;
      if(n==="hit"){hurt=0;hurtV=9;return}
      if(n==="release"&&o.hit>0)n="shoot"; /* the same gesture, but with a gathering before it */
      const d=anim(n)||anim("attack1");if(!d)return;
      if(cur===d&&loop&&d.loop)return;
      loop=o.loop??!!d.loop;cd=Math.max(.05,loop?d.d||o.dur||1:o.dur||d.d||.4);hitAt=0;let t0=d.keys[0].t*cd;
      if(o.hit>0&&!loop&&contact(d)>0){hitAt=Math.max(.05,o.hit);cd=Math.max(cd,hitAt+.08);t0=.06}
      snap(clamp(loop?.16:Math.max(t0,.05),.05,.16));if(hitAt)bd=Math.min(bd,Math.max(.05,hitAt*.5));cur=d;ct=0;
    },
    update(dt,ent){
      ent=ent||{alive:true};rig.ent=ent;dt=clamp(dt||0,0,.05);
      /* the turn of the root is instant; the body follows within a few frames, and leans into the bend */
      const f=root.rotation.y;if(vis===null){vis=f;lastFace=f}const far=wrap(f-vis);vis+=far*(1-Math.exp(-(cur?34:20)*dt));
      if(dt>0){const w=wrap(vis-lastFace)/dt;bank=damp(bank,clamp(-w*.02,-.2,.2)*mv,9,dt)}lastFace=vis;
      let g=0;if(ent===NB.hero&&NB.input&&NB.input.aim&&!NB.noControl){const q=wrap(Math.atan2(NB.input.aim.x-ent.x,NB.input.aim.z-ent.z)-vis);g=Math.abs(q)<2.2?clamp(q,-.9,.9):0}look=damp(look,g,8,dt);
      pose(dt,ent);pivot.rotation.y=wrap(vis-f)+now[1];apply(dt);
      /* looks */
      const hit=ent.hitT>0?Math.min(1,ent.hitT/.1):0,dead=ent.alive===false?ent.deadT||0:0;
      if(dead>0){u.flashCol.value.set(D.color);u.dissolve.value=clamp((dead-.75)/1.25,0,1);u.flash.value=clamp(.5-dead*2,0,.5);root.visible=u.dissolve.value<1}
      else{u.flash.value=hit*.6;if(u.dissolve.value){u.dissolve.value=0;u.flashCol.value.set("#ffffff");root.visible=true}}
      if(fk)fk.step(dt,ent,!!cur&&!loop&&cd<2.4,dead>0);
      /* close picture before the road: a finer brush, so that the face stays the strongest drawing */
      if(rig.show&&!rig.fine){rig.fine=true;for(const l of new Set([ink,fk&&fk.ink]))if(l&&l.uniforms&&l.uniforms.w)l.uniforms.w.value*=l===ink?.5:.8}
      const cast=cur&&cur.glow?cur.glow:0;glow=damp(glow,cast,10,dt);u.rim.value=(D.rim??.42)+glow*1.1;u.rimCol.value.set(D.rimCol||"#cfe6ff");if(glow>.01)u.rimCol.value.lerp(_ca.set(D.color),glow);
      const vl=!!(ent.statuses&&ent.statuses.some(s=>s.def&&s.def.veil))&&!dead;veiled=damp(veiled,vl?1:0,9,dt);
      if(vl||veiled>.03){
        if(!ghost){ghost=NB.paint({transparent:true,rim:1,rimColor:"#e7c8ff"});Object.assign(ghost.userData.u,u)}
        ghost.opacity=lerp(1,.42,veiled);if(fk&&fk.ghost)fk.ghost.opacity=lerp(1,.72,veiled);u.rim.value=lerp(u.rim.value,1.5,veiled);u.rimCol.value.lerp(_ca.set("#d9b8ff"),veiled);u.tint.value.setRGB(1,1,1).lerp(_ca.set("#c8b8ea"),veiled);
        if(meshes[0].material!==ghost)for(const m of meshes){if(m.userData.face&&!fk.ghost)fk.ghost=faceMat(u,fk.f,{transparent:true});m.material=m.userData.face?fk.ghost:ghost;m.castShadow=false;m.renderOrder=6;const k=m.userData.inkMesh;if(k){k.userData.m0=k.material;k.material=veilDepth();k.visible=true;k.renderOrder=5}}
      }else if(ghost&&meshes[0].material===ghost){u.tint.value.setRGB(1,1,1);for(const m of meshes){m.material=m.userData.face?fk.mat:mat;m.castShadow=true;m.renderOrder=0;const k=m.userData.inkMesh;if(k){if(k.userData.m0)k.material=k.userData.m0;k.visible=true;k.renderOrder=0}}}
    },
    socket(n,v){
      const s=D.sockets&&D.sockets[n],b=s?(typeof s[0]==="string"?B[s[0]]||rig.extra[s[0]]:s[0]):null;
      if(b){v.set(...s[1]);b.updateWorldMatrix(true,false);return v.applyMatrix4(b.matrixWorld)}
      if(n==="ground")return v.setFromMatrixPosition(root.matrixWorld);
      const j=n==="head"?B.head:n==="chest"?B.chest:n==="weapon"?B.W:n==="hand"?B.W:B.chest;j.updateWorldMatrix(true,false);
      return v.set(0,n==="head"?.22:n==="chest"?.22:0,n==="weapon"?.7:0).applyMatrix4(j.matrixWorld);
    },
    dispose(){NB.disposeTree(root);mat.dispose();ink.dispose();if(ghost)ghost.dispose();if(fk){fk.mat.dispose();fk.ink.dispose();if(fk.ghost)fk.ghost.dispose()}}
  };
  apply(0);return M;
}

/* ================= 1b. faces =================
   A head is one smooth surface with a real profile. Its features are painted in 2D on a canvas (four faces on one sheet: calm, blink, hurt, effort)
   and laid on the front of the head; hair and beards are a few large locks with one band of light. One material shades all of it softly:
   parts marked soft get one clean shadow, the ornaments between them keep the ink wash of the bodies. */
/* ---- 2D: painting with a brush. Units are millimetres of the face, x to the right, y down, 0,0 between the eyes ---- */
const FB=(()=>{
  const rgb=c=>{const n=parseInt(c.slice(1),16);return[n>>16&255,n>>8&255,n&255]},rgba=(c,al)=>{const[r,g,b]=rgb(c);return"rgba("+r+","+g+","+b+","+al+")"};
  const mixc=(p,q,k)=>{const x=rgb(p),y=rgb(q);return"#"+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,"0")).join("")};
  /* smooth line through points */
  const curve=(p,n=12)=>{const o=[],N=p.length-1,at=i=>p[Math.max(0,Math.min(N,i))];if(N<1)return p.slice();for(let i=0;i<N;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let j=0;j<n;j++){const t=j/n,u=t*t,w=u*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*w)))}}o.push(p[N].slice());return o};
  const wat=(w,t)=>{if(typeof w==="number")return w;const x=t*(w.length-1),i=Math.min(w.length-2,x|0);return w[i]+(w[i+1]-w[i])*(x-i)};
  /* one stroke of the brush: w is a list of widths along the way; side -1..1 pushes the weight to one side of the line */
  const stroke=(g,p,w,col,o={})=>{const c=curve(p,o.n||12),N=c.length-1,L=[],R=[],sd=o.side||0;for(let i=0;i<=N;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,k=wat(w,i/N)/2;L.push([c[i][0]+dy/l*k*(1+sd),c[i][1]-dx/l*k*(1+sd)]);R.push([c[i][0]-dy/l*k*(1-sd),c[i][1]+dx/l*k*(1-sd)])}
    g.beginPath();g.moveTo(...L[0]);for(const q of L)g.lineTo(...q);for(let i=N;i>=0;i--)g.lineTo(...R[i]);g.closePath();const f=g.globalAlpha;if(o.al!==undefined)g.globalAlpha=f*o.al;g.fillStyle=col;g.fill();g.globalAlpha=f};
  const shape=(g,p,col,n=12)=>{const c=curve(p.concat([p[0],p[1]]),n),k=n;g.beginPath();for(let i=k;i<c.length;i++)i===k?g.moveTo(...c[i]):g.lineTo(...c[i]);g.closePath();if(col){g.fillStyle=col;g.fill()}};
  /* soft closed form through points (closed Catmull) */
  const blob=(g,p,col,n=12)=>{const m=p.length,q=[p[m-1],...p,p[0],p[1]],c=curve(q,n).slice(n,n*(m+1)+1);g.beginPath();c.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();if(col){g.fillStyle=col;g.fill()}};
  /* colour that fades to nothing: shadows, blush */
  const soft=(g,x,y,rx,ry,col,al=.3,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,rgba(col,al));q.addColorStop(.35,rgba(col,al*.78));q.addColorStop(.7,rgba(col,al*.24));q.addColorStop(1,rgba(col,0));g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  /* a form whose edge fades: n copies, each moved by dx,dy */
  const feather=(g,p,col,al,n,dx,dy)=>{for(let i=0;i<n;i++){g.save();g.translate(dx*i,dy*i);blob(g,p,rgba(col,al/n*1.6));g.restore()}};
  const lin=(g,y0,y1,...st)=>{const q=g.createLinearGradient(0,y0,0,y1);st.forEach(([k,c])=>q.addColorStop(k,c));return q};
  /* an eye. side 1: outer corner to the right. w half width, up and lo: lid heights, tilt raises the outer corner, ir iris radius, iris [dark, middle, light],
     look [x,y] share of the way, lid line width lw, tail length, lash number of lashes, open 0..1, mode: undefined | "blink" | "squeeze" | "happy" */
  const eye=(g,o)=>{const w=o.w||34,sd=o.side||1,op=o.open??1,up=(o.up||24)*op,lo=(o.lo||15)*(.6+.4*op),ln=o.line||"#241519",lw=o.lw||7,tail=o.tail??8,x0=o.flat||0;
    g.save();g.translate(o.x*sd,o.y||0);g.scale(sd,1);g.rotate(-(o.tilt||0));
    const U=[[-w,3],[-w*.62,-up*.66],[-w*.02,-up],[w*.55,-up*.78],[w,-1]],D=[[w,-1],[w*.55,lo*.86],[-w*.05,lo],[-w*.62,lo*.72],[-w,3]];
    if(o.mode==="blink"||o.mode==="squeeze"||o.mode==="happy"){
      const s=o.mode==="squeeze",h=o.mode==="happy",C=h?[[-w*.9,5],[-w*.4,-up*.42],[w*.2,-up*.46],[w*.92,3]]:s?[[-w*.8,lo*.75],[-w*.3,lo*.2],[w*.3,-1],[w*1.02,-up*.12]]:[[-w*.95,1],[-w*.4,lo*.62],[w*.25,lo*.72],[w*1.02,0]];
      if(o.shade)soft(g,0,-up*.35,w*1.25,up*.95,o.shade,.4);
      stroke(g,C.concat([[w+tail*.9,(h?8:s?-up*.3:-3)]]),[lw*.2,lw*.8,lw*1.05,lw*.9,0],ln);
      if(s){stroke(g,[[-w*.7,-up*.25],[-w*.2,-up*.42],[w*.45,-up*.55]],[0,lw*.35,0],ln,{al:.4});stroke(g,[[-w*.5,lo*1.25],[0,lo*.95],[w*.6,lo*.8]],[0,lw*.3,0],ln,{al:.35})}
      else if(!h){for(let i=0;i<(o.lash||0);i++){const t=.5+.22*i,x=-w+2*w*t,y=lo*.72-Math.abs(t-.55)*lo*1.1;stroke(g,[[x,y],[x+4,y+6],[x+9,y+8.5]],[lw*.5,lw*.35,0],ln)}stroke(g,[[-w*.7,-up*.18],[0,-up*.3],[w*.7,-up*.2]],[0,lw*.22,0],ln,{al:.28})}
      g.restore();return}
    if(o.shade)soft(g,w*.12,-up*.72,w*1.3,up*1.05,o.shade,o.shadeK??.42);
    const path=()=>{const a=curve(U,10),b=curve(D,10);g.beginPath();a.concat(b).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()};
    path();g.fillStyle=lin(g,-up,lo,[0,o.white2||"#cbb9bd"],[.42,o.white||"#fbf6ee"],[1,o.white||"#fffaf2"]);g.fill();
    g.save();path();g.clip();
    const r=o.ir||18,L=o.look||[0,0],ix=(o.ix??0)+L[0]*sd*w*.4,iy=(o.iy??-2)+L[1]*8,I=o.iris||["#2a1a12","#6b4426","#c08a4c"];
    g.save();g.translate(ix,iy);g.scale(1,o.irisH||1.12);
    if(o.beam){soft(g,0,0,r*2.1,r*2.1,o.beam,.75)}
    g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=lin(g,-r,r,[0,I[0]],[.45,I[1]],[1,I[2]]);g.fill();
    const q=g.createRadialGradient(0,r*.62,0,0,r*.62,r*.95);q.addColorStop(0,rgba(I[3]||I[2],.95));q.addColorStop(1,rgba(I[3]||I[2],0));g.fillStyle=q;g.beginPath();g.arc(0,0,r*.93,0,7);g.fill();
    g.lineWidth=r*.16;g.strokeStyle=rgba(I[0],.92);g.beginPath();g.arc(0,0,r*.93,0,7);g.stroke();
    g.fillStyle=o.pupil||"#150c10";g.beginPath();if(o.slit)g.ellipse(0,0,r*o.slit,r*.66,0,0,7);else g.arc(0,-r*.04,r*(o.pr||.44),0,7);g.fill();g.restore();
    /* shade of the lid */
    g.fillStyle=lin(g,-up,-up+(up+lo)*.55,[0,"rgba(30,14,26,.62)"],[.45,"rgba(40,20,32,.22)"],[1,"rgba(40,20,32,0)"]);g.fillRect(-w-4,-up-4,2*w+8,up+lo+8);
    g.fillStyle="rgba(255,255,255,.97)";g.save();g.translate(ix-sd*r*.36,iy-r*.36);g.scale(o.spark||1,o.spark||1);g.rotate(sd*-.3);g.beginPath();g.ellipse(0,0,r*.25,r*.33,0,0,7);g.fill();g.restore();
    g.fillStyle="rgba(255,255,255,.62)";g.beginPath();g.arc(ix+sd*r*.4,iy+r*.5,r*.12,0,7);g.fill();g.restore();
    /* inner corner, lower line only outside, then the upper lid in one stroke */
    if(o.duct!==0){g.fillStyle=rgba("#c9707a",.4);g.beginPath();g.ellipse(-w+4,2.5,4,2.6,0,0,7);g.fill()}
    stroke(g,[[w*.98,0],[w*.62,lo*.84],[w*.05,lo*1.02],[-w*.42,lo*.92]],[lw*.5,lw*.34,lw*.2,0],ln,{al:o.lowA??.6});
    const T=U.concat([[w+tail,-(o.wing??5)]]);stroke(g,T,[lw*.12,lw*.55,lw*.86,lw*1.05,lw*1.12,0],ln,{side:.55});
    for(let i=0;i<(o.lash||0);i++){const t=.62+.17*i,x=-w+2*w*t,y=-up*(.92-Math.max(0,t-.5)*1.15);stroke(g,[[x,y],[x+5+i*2,y-6],[x+13+i*2,y-10+i*2]],[lw*.7,lw*.45,0],ln)}
    if(o.crease!==0)stroke(g,[[-w*.62,-up*1.02],[-w*.05,-up*1.36],[w*.55,-up*1.16],[w*.98,-up*.42]],[0,lw*.28,lw*.3,0],o.creaseCol||ln,{al:o.creaseA??.38});
    g.restore()};
  /* a brow: points from the nose outwards, thick first, then thin */
  const brow=(g,o)=>{g.save();g.scale(o.side||1,1);if(o.dy||o.dx||o.rot){g.translate(o.x0||40,0);g.rotate(o.rot||0);g.translate(-(o.x0||40)+(o.dx||0),o.dy||0)}stroke(g,o.p,o.w||[5,9,7,0],o.col||"#2a1a18",{side:o.push||0,al:o.al});
    if(o.hair)for(let i=0;i<o.hair;i++){const c=curve(o.p,12),q=c[Math.floor(c.length*(.05+.72*i/o.hair))],s=c[Math.min(c.length-1,Math.floor(c.length*(.05+.72*i/o.hair))+7)];stroke(g,[[q[0]-1,q[1]+2],[q[0]+(s[0]-q[0])*.6,q[1]-(o.w?o.w[1]:9)*.62],[s[0]+2,s[1]-(o.w?o.w[1]:9)*.72]],[4,3,0],o.col||"#2a1a18")}g.restore()};
  const nose=(g,o)=>{const y=o.y||66,w=o.w||13,c=o.col||"#b06a54";soft(g,o.lx??5,y-22,w*.75,30,c,o.br??.16);soft(g,0,y+7,w*1.7,w*.75,c,.42);stroke(g,[[-w*.72,y+1],[-w*.4,y+4.6],[0,y+3],[w*.4,y+4.6],[w*.72,y+1]],[0,3,1.3,3,0],o.line||"#8a4a3c",{al:.75});soft(g,-3,y-10,w*.42,w*.6,"#ffffff",o.hi??.4)};
  /* mouth. mode: undefined (closed) | "shout" | "grit"; c: corners up (+) or down, sk: one corner higher; lips: colour or none */
  const mouth=(g,o)=>{const w=o.w||24,y=o.y||112,c=o.c??3,sk=o.sk||0,ln=o.line||"#7a322f",lw=o.lw||4.2;g.save();g.translate(o.x||0,y);
    if(!o.mode){const P=[[-w,-c+sk*.5],[-w*.5,.8-c*.1],[-w*.13,-.6],[0,.9],[w*.13,-.6],[w*.5,.8-c*.1-sk*.3],[w,-c-sk]];
      if(o.lips){const u=o.fu||7,l=o.fl||9;shape(g,[[-w*.86,-c*.6],[-w*.42,-u*.7],[-w*.12,-u],[0,-u*.74],[w*.12,-u],[w*.42,-u*.7],[w*.86,-c*.6],[w*.5,1.5],[0,2],[-w*.5,1.5]],o.lips);shape(g,[[-w*.8,-c*.4],[-w*.4,.5],[0,1.4],[w*.4,.5],[w*.8,-c*.4],[w*.46,l*.82],[0,l],[-w*.46,l*.82]],o.lips2||o.lips);soft(g,-w*.06,l*.52,w*.3,l*.3,"#ffffff",.5)}
      else{soft(g,0,8.5,w*.62,4.6,o.low||"#c06a5c",.42);soft(g,0,15,w*.6,5,o.shade||"#b06a54",.3)}
      stroke(g,P,[0,lw*.7,lw*.95,lw*.7,lw*.95,lw*.7,0],ln);if(c>2||sk){stroke(g,[[w-1,-c-sk-3],[w+2.5,-c-sk],[w+1,-c-sk+4]],[0,2,0],ln,{al:.55})}}
    else{const s=o.mode==="shout",h=(o.h||(s?17:9)),k=s?.86:1.02,P=[[-w*k,-h*.42],[-w*.5,-h*.66],[0,-h*.58],[w*.5,-h*.66],[w*k,-h*.42],[w*.72,h*.55],[0,h*.95],[-w*.72,h*.55]];
      blob(g,P,"#5b1a22");g.save();blob(g,P);g.clip();if(s){g.fillStyle="#fff6ea";g.fillRect(-w,-h,2*w,h*.72);soft(g,0,h*.95,w*.72,h*.72,"#e07a78",.95)}else{g.fillStyle="#fff6ea";g.fillRect(-w,-h*.6,2*w,h*1.1);stroke(g,[[-w,0],[0,1.5],[w,0]],[1.2,2,1.2],"#8a4a4a",{al:.6});}g.restore();
      if(o.fang)for(const q of[-1,1])shape(g,[[q*w*.56-3.4,-h*.62],[q*w*.56+3.4,-h*.62],[q*w*.56,-h*.62+(s?11:9)]],"#fffaf0",3);
      if(o.lips){stroke(g,[[-w*k,-h*.42],[-w*.5,-h*.72],[0,-h*.62],[w*.5,-h*.72],[w*k,-h*.42]],[1,5,3.6,5,1],o.lips);stroke(g,[[-w*.76,h*.5],[0,h*1.02],[w*.76,h*.5]],[1,6,1],o.lips)}
      stroke(g,[[-w*k-1,-h*.4],[-w*.5,-h*.68],[0,-h*.6],[w*.5,-h*.68],[w*k+1,-h*.4]],[1.4,lw*.75,lw*.6,lw*.75,1.4],ln);stroke(g,[[-w*.8,h*.42],[0,h*.97],[w*.8,h*.42]],[0,lw*.6,0],ln);soft(g,0,h+9,w*.6,5,o.shade||"#b06a54",.3)}
    g.restore()};
  /* the form of the face, softly: bridge and side of the nose, the groove above the lip, light on forehead, cheekbones, nose and chin */
  const form=(g,o,e,sh)=>{const k=o.form,N=o.nose||{},y=N.y||66,w=N.w||13,m=(o.mouth&&o.mouth.y)||112,hi=o.light||"#fff4e2",d=mixc(sh,"#4a1c1c",.3);
    soft(g,17,-22,10,24,sh,.42*k);stroke(g,[[21,-34],[12,-14],[9,10],[10,y-20]],[0,3.6,2.4,0],d,{al:.34*k});soft(g,w*.95,y-12,w*.6,19,sh,.5*k);
    soft(g,2,y+11,w*1.25,6.5,d,.36*k);for(const s of[-1,1])stroke(g,[[s*w*.82,y-9],[s*w*1.08,y-1],[s*w*.72,y+4]],[0,2.7,0],d,{al:(s>0?.6:.4)*k});
    soft(g,-3,y-34,4.5,38,hi,.62*k);soft(g,-3,y-9,6.5,7.5,"#ffffff",.5*k);soft(g,2,(y+m)/2+5,5,9,sh,.34*k);soft(g,0,m+19,w*1.5,5.5,sh,.34*k);
    soft(g,-94,30,36,15,hi,.62*k);soft(g,92,31,29,13,hi,.42*k);soft(g,-14,-92,58,24,hi,.4*k);soft(g,-3,m+40,24,12,hi,.42*k)};
  /* a whole human face from one list of wishes */
  const human=o=>(g,e)=>{const E=o.eye,B=o.brow,M=o.mouth||{},sh=o.shade||"#b8705a";
    /* one warm shadow: under the hair, at the temples and along the jaw */
    if(o.top!==0)soft(g,0,o.topY??-150,190,70,sh,o.topA??.42);for(const s of[-1,1])soft(g,s*178,40,72,190,sh,o.sideA??.3);soft(g,0,o.chinY??212,120,34,sh,.34);
    if(o.blush)for(const s of[-1,1])soft(g,s*(o.bx||92),o.by||52,o.bw||44,o.bh||27,o.blush,o.ba??.34);
    if(o.under)o.under(g,e);
    nose(g,Object.assign({col:sh,line:mixc(sh,"#3a1014",.45)},o.nose));
    for(const s of[-1,1]){const k=(E.side&&E.side[s])||{};eye(g,Object.assign({},E,k,{side:s},e===1?{mode:"blink"}:e===2?{mode:"squeeze"}:e===3?{open:(k.open??E.open??1)*.94}:0));
      const r=(B.side&&B.side[s])||{};brow(g,Object.assign({},B,r,{side:s},e===2?{rot:.2,dy:(r.dy||0)+5}:e===3?{rot:(r.rot||0)-.22,dy:(r.dy||0)+9}:e===1?{dy:(r.dy||0)+2}:0))}
    if(o.form)form(g,o,e,sh);
    mouth(g,Object.assign({shade:sh},M,e===2?{mode:"grit",h:8,w:(M.w||24)*.84}:e===3?{mode:"shout"}:0));if(o.over)o.over(g,e)};
  return{feather,rgb,rgba,mixc,curve,stroke,shape,blob,soft,lin,eye,brow,nose,mouth,human};
})();

/* ---- the sheet: 2 x 2 faces, painted when a hero is first seen, shared by all copies ---- */
const FACES={},faceTex=id=>{const F=FACES[id];if(!F)return null;if(F.tex)return F.tex;const S=F.size||512,c=document.createElement("canvas");c.width=c.height=S*2;const g=c.getContext("2d"),k=S/F.w/1000;
  for(let e=0;e<4;e++){const x=(e&1)*S,y=(e>>1)*S;g.save();g.beginPath();g.rect(x,y,S,S);g.clip();g.fillStyle=F.skin;g.fillRect(x,y,S,S);g.translate(x+S/2,y+S*(1-(F.ey-F.y0)/F.w));g.scale(k,k);F.paint(g,e);g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return F.tex=t};

/* ---- smooth heads ---- */
/* monotone cubic through (x,y): no overshoot */
const mono=(X,Y)=>{const n=X.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));m.push(d[0]);for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));m.push(d[n-2]);
  return x=>{x=clamp(x,X[0],X[n-1]);let i=0;while(i<n-2&&X[i+1]<x)i++;const h=X[i+1]-X[i],t=(x-X[i])/h,u=t*t,w=u*t;return(2*w-3*u+1)*Y[i]+(w-2*u+t)*h*m[i]+(-2*w+3*u)*Y[i+1]+(w-u)*h*m[i+1]}};
/* rings [y, half width, depth in front, depth behind, centre z] from chin to crown (first and last with width 0); pow > 2 flatter front;
   bumps [x,y,sx,sy, dx,dy,dz]: soft hills and hollows on the front, mirrored when x is not 0 and nothing stands in place 7 */
const headOf=(R,bumps=[],pow=2.15)=>{const Y=R.map(r=>r[0]),f=[1,2,3].map(k=>mono(Y,R.map(r=>r[k]*r[k]))),cz=mono(Y,R.map(r=>r[4]||0)),e=2/pow,p=v=>Math.sign(v)*Math.pow(Math.abs(v),e),y0=Y[0],y1=Y[Y.length-1];
  const at=(q,y)=>{const s=sin(q),c=cos(q),rx=Math.sqrt(Math.max(0,f[0](y))),rz=Math.sqrt(Math.max(0,f[c>0?1:2](y)));let x=p(s)*rx,z=cz(y)+p(c)*rz,yy=y;
    if(c>-.1){const w=smooth(clamp((c+.1)/.4,0,1)),x0=x;for(const b of bumps)for(const m of b[0]&&!b[7]?[1,-1]:[1]){const k=w*Math.exp(-Math.pow((x0-b[0]*m)/b[2],2)-Math.pow((y-b[1])/b[3],2));if(k>.002){x+=b[4]*m*k;yy+=b[5]*k;z+=b[6]*k}}}return[x,yy,z]};
  const N=(q,y)=>{const h=.004,ya=Math.max(y0+.001,y-h),yb=Math.min(y1-.001,y+h),a=at(q-.02,y),b=at(q+.02,y),c=at(q,ya),d=at(q,yb);_v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);_w.set(d[0]-c[0],d[1]-c[1],d[2]-c[2]);_x.crossVectors(_v,_w);if(_x.lengthSq()<1e-12)_x.set(0,y>(y0+y1)/2?1:-1,0);_x.normalize();return[_x.x,_x.y,_x.z]};
  return{at,N,y0,y1}};
const lc=(()=>{const c=new T.Color(),m=new Map();return h=>{let v=m.get(h);if(!v){c.set(h);m.set(h,v=[c.r,c.g,c.b])}return v}})();
const mix3=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k];
const st=(p,q,x)=>smooth(clamp((x-p)/(q-p),0,1));
/* grid surface: fn(i,j) -> {p:[x,y,z], c:[r,g,b], u:[u,v], m} ; rows closed around j, both ends capped by a point when they are not points already */
const gridG=(ni,nj,fn)=>{const P=[],C=[],U=[],M=[],I=[];for(let i=0;i<=ni;i++)for(let j=0;j<nj;j++){const r=fn(i,j);P.push(...r.p);C.push(...r.c);U.push(...(r.u||[0,0]));M.push(r.m||0)}
  for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){const a=i*nj+j,b=i*nj+(j+1)%nj;I.push(a,b,a+nj,b,b+nj,a+nj)}
  for(const i of[0,ni]){const k=P.length/3,c=[0,0,0],d=[0,0,0];for(let j=0;j<nj;j++)for(let q=0;q<3;q++){c[q]+=P[(i*nj+j)*3+q]/nj;d[q]+=C[(i*nj+j)*3+q]/nj}P.push(...c);C.push(...d);U.push(0,0);M.push(0);for(let j=0;j<nj;j++){const a=i*nj+j,b=i*nj+(j+1)%nj;i?I.push(a,b,k):I.push(b,a,k)}}
  const g=solid(P,I);g.computeVertexNormals();g.setAttribute("color",new T.BufferAttribute(new Float32Array(C),3));g.setAttribute("uv",new T.BufferAttribute(new Float32Array(U),2));g.userData.m=M;return g};
/* the head itself. F: the face sheet it wears; col(x,y,z,q): colour where the sheet ends */
const headG=(H,id,col,ni=32,nj=46)=>{const F=FACES[id];return gridG(ni,nj,(i,j)=>{const v=i/ni,y=lerp(H.y0,H.y1,.5-.5*cos(PI*lerp(.02,.98,v))),s=j/nj*2-1,q=PI*(.56*s+.44*s*s*s),p=H.at(q,y);
  const m=F?st(.02,.3,cos(q))*st(F.y0,F.y0+.03,p[1])*(1-st(F.y0+F.w-.05,F.y0+F.w-.01,p[1])):0;return{p,c:col(p[0],p[1],p[2],q),u:F?[p[0]/F.w+.5,(p[1]-F.y0)/F.w]:[0,0],m}})};
/* hair that lies on the head: from the hairline line(q) up to the crown. th(q,v) thickness, lobes [number, depth, twist] parts it into locks, band of light [height 0..1, width, colour] */
const capG=(H,o)=>{const ni=o.ni||15,nj=o.nj||62,c=lc(o.c),c2=lc(o.c2||o.c),hl=o.hl?lc(o.hl):null,top=o.top??H.y1-.0005,th=typeof o.th==="function"?o.th:()=>o.th||.026,[ln,ld,lt=0]=o.lobes||[0,0],V=[-.06,-.02,0,.012,.035,.07];while(V.length<=ni)V.push(.07+.93*(V.length-5)/(ni-5));
  return gridG(ni,nj,(i,j)=>{const v=V[i],q=(j/nj*2-1)*PI,y0=o.line(q),w=Math.max(0,v),y=Math.min(top,top-(top-y0)*Math.pow(1-w,o.pow||1.25)),p=H.at(q,clamp(y,H.y0+.002,H.y1-.0005)),n=H.N(q,clamp(y,H.y0+.004,H.y1-.004)),
    lb=ln?Math.pow(Math.abs(cos((q+lt*w)*ln/2+(o.phase||0))),.6):1,t=v<0?v*.5:th(q,w)*Math.sqrt(st(-.004,.075,v))*(1-ld*(1-lb)*(1-w*w*.8))+(v===0?.002:0);
    let k=mix3(c2,c,st(0,.75,w)*.75+.25*lb);if(hl){const b=o.band||[.5,.2],d=(w-b[0]-.05*sin(q*(ln||6)+1)-.03*sin(q*17))/b[1];k=mix3(k,hl,Math.exp(-d*d)*(b[2]??.7)*(.45+.55*lb))}if(v<=.012)k=mix3(k,c2,.7);
    return{p:[p[0]+n[0]*t,p[1]+n[1]*t+(v<0?v*.1:0),p[2]+n[2]*t],c:k}})};
/* one lock: a flat tapering strand through points. w widths, t thickness, both lists; it lies flat towards the point `o.from` */
const lockG=(pts,w,t,o={})=>{const n=o.n||pts.length*4,nj=o.seg||8,cv=new T.CatmullRomCurve3(pts.map(p=>new V3(...p))),from=o.from||[0,.22,-.02],c=lc(o.c),c2=lc(o.c2||o.c),hl=o.hl?lc(o.hl):null,tip=o.tip?lc(o.tip):null,A=new V3(),B=new V3(),Tn=new V3(),ml=l=>typeof l==="number"?()=>l:mono(l.map((_,i)=>i/(l.length-1)),l),fw=ml(w),ft=ml(t??w),pt=o.blunt||typeof w==="number"||w[w.length-1]>.006?()=>1:k=>1-.42*smooth(clamp((k-.42)/.58,0,1)),R=[];
  for(let i=0;i<=n;i++){const k=i/n,p=cv.getPoint(k);cv.getTangent(k,Tn);B.set(p.x-from[0],p.y-from[1],p.z-from[2]);B.addScaledVector(Tn,-B.dot(Tn)).normalize();A.crossVectors(Tn,B).normalize();R.push([p,A.clone(),B.clone(),Math.max(.0012,fw(k)*pt(k)),Math.max(.0012,ft(k))])}
  const b=o.band||[.4,.16];return gridG(n,nj,(i,j)=>{const[p,a1,b1,x,y]=R[i],k=i/n,q=j/nj*PI*2,s=sin(q)*x,u=cos(q)*y*(cos(q)>0?1:.6);let cc=mix3(c2,c,st(-.2,1,cos(q))*(o.root?st(0,.35,k)*.7+.3:1));if(tip)cc=mix3(cc,tip,st(.45,1,k));if(hl){const d=(k-b[0]-.06*sin(q*2))/b[1];cc=mix3(cc,hl,Math.exp(-d*d)*(b[2]??.7)*st(-.1,.8,cos(q)))}
    return{p:[p.x+a1.x*s+b1.x*u,p.y+a1.y*s+b1.y*u,p.z+a1.z*s+b1.z*u],c:cc}})};
const mirG=l=>l.map(g=>{const h=g.clone();h.scale(-1,1,1);const I=h.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}h.computeVertexNormals();h.userData.m=g.userData.m;return h}),bothG=l=>l.concat(mirG(l));
/* a part written like the others, but shaded softly */
const sf=(g,c,p,s,r,x)=>a(g,c,p,s,r,Object.assign({grad:0},x,{soft:1})),sfs=l=>l.map(([g,c,o])=>[g,c,Object.assign({grad:0},o,{soft:1})]);
const ballS=memo("ballS",()=>new T.SphereGeometry(1,14,9));
function bakeFace(key,fn){
  let g=baked.get(key);if(g)return g;const all=fn().filter(Boolean),hard=all.filter(p=>Array.isArray(p)&&!p[2].soft),L=[];
  if(hard.length){const h=bake(key+"#",()=>hard);baked.delete(key+"#");L.push({P:h.attributes.position.array,N:h.attributes.normal.array,S:h.attributes.sn.array,C:h.attributes.color.array,G:h.attributes.glow.array,I:null,U:null,M:0,s:0})}
  for(const p of all){if(Array.isArray(p)){if(!p[2].soft)continue;const[q,c,o]=p,h=NB.mergeParts([[q,c,Object.assign({},o,{grad:0})]]),P=h.attributes.position.array,N=h.attributes.normal.array,C=h.attributes.color.array,G=h.attributes.glow.array;
      if(o.c2||o.grad){let y0=1e9,y1=-1e9;for(let i=1;i<P.length;i+=3){y0=Math.min(y0,P[i]);y1=Math.max(y1,P[i])}const k1=lc(c),k2=o.c2?lc(o.c2):k1.map(v=>v*(1-o.grad));for(let i=0;i<P.length;i+=3){const k=mix3(k2,k1,clamp((P[i+1]-y0)/(y1-y0||1),0,1));C.set(k,i)}}
      L.push({P,N,S:N,C,G,I:null,U:null,M:0,s:1})}
    else L.push({P:p.attributes.position.array,N:p.attributes.normal.array,S:p.attributes.normal.array,C:p.attributes.color.array,G:null,I:p.index.array,U:p.attributes.uv.array,M:p.userData.m||0,s:1})}
  let n=0,m=0;for(const l of L){l.n=l.P.length/3;n+=l.n;m+=l.I?l.I.length:l.n}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),S=new Float32Array(n*3),C=new Float32Array(n*3),G=new Float32Array(n),U=new Float32Array(n*2),M=new Float32Array(n*2),I=new Uint32Array(m);let k=0,j=0;
  for(const l of L){P.set(l.P,k*3);N.set(l.N,k*3);S.set(l.S,k*3);C.set(l.C,k*3);if(l.G)G.set(l.G,k);if(l.U)U.set(l.U,k*2);for(let i=0;i<l.n;i++){M[(k+i)*2]=l.M?l.M[i]||0:0;M[(k+i)*2+1]=l.s}if(l.I)for(let i=0;i<l.I.length;i++)I[j++]=l.I[i]+k;else for(let i=0;i<l.n;i++)I[j++]=k+i;k+=l.n}
  g=new T.BufferGeometry();for(const[q,v,s]of[["position",P,3],["normal",N,3],["sn",S,3],["color",C,3],["glow",G,1],["uv",U,2],["fm",M,2]])g.setAttribute(q,new T.BufferAttribute(v,s));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();g.userData.shared=true;baked.set(key,g);return g;
}
/* ---- the material: soft parts with one clean shadow, other parts with the ink wash. The key light always comes a little from where the viewer stands ---- */
const noFace=(()=>{let t;return()=>t||(t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1),t.needsUpdate=true,t)})();
function faceMat(u,f,o={}){
  const m=new T.MeshLambertMaterial({vertexColors:true,transparent:!!o.transparent}),K=NB.render.ink;m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,K.u,f);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute float glow;attribute vec2 fm;varying float vGlow;varying vec3 vOP;varying vec2 vF;varying vec2 vM;").replace("#include <begin_vertex>","#include <begin_vertex>\nvGlow=glow;vOP=position;vF=uv;vM=fm;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying float vGlow;varying vec3 vOP;varying vec2 vF;varying vec2 vM;uniform sampler2D tFace;uniform vec2 cell;uniform vec3 fSh;uniform float flash,dissolve,rim;uniform vec3 flashCol,rimCol,tint;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}")
     .replace("#include <shadowmap_pars_fragment>","#include <shadowmap_pars_fragment>\n"+K.glsl)
     .replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tFace,(clamp(vF,.006,.994)+cell)*.5).rgb,vM.x);diffuseColor.rgb*=tint;float dn=0.;if(dissolve>0.){dn=h3(floor(vOP*14.));if(dn<dissolve)discard;}")
     .replace("#include <lights_lambert_fragment>","").replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>","")
     .replace("#include <lights_fragment_begin>","vec3 N=normalize(normal);vec4 pt=texture2D(tPaper,vOP.xy*.55+vOP.z*vec2(.37,.21));float li=vM.y>.5?1.:inkLight(N,inkShade(pt.r,1.6))+(pt.g-.5)*.26+(pt.b-.5)*.10;")
     .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;",`
      float dk=inkDim();vec3 al=diffuseColor.rgb,col;
      if(vM.y>.5){vec3 Ld=normalize(normalize(directionalLights[0].direction)*.62+vec3(0.,.12,.72));float s=dot(N,Ld),k=smoothstep(-.05,.62,s);col=al*mix(fSh,vec3(1.,.985,.965),k);col=mix(col,al*vec3(.62,.6,.72),.55*smoothstep(-.1,-.75,N.y)*(1.-k*.5));/* never whiter than the paper: the picture would take it for coloured light */col=min(col,uPap*.985);}
      else{float tn=inkTone(li);al=mix(vec3(dot(al,vec3(.3,.59,.11))),al,.92);col=al*mix(vec3(.74,.84,1.02),vec3(1.),smoothstep(.3,.95,tn))*tn;col=mix(col,uPap,.12*smoothstep(.88,1.05,tn));col*=1.+(pt.a-.5)*.22;}
      col*=${K.PK.toFixed(2)}*(.30+.70*dk);col+=(al*.8+.03)*inkSpell(-vViewPosition,N);
      float rf=1.-saturate(dot(N,normalize(vViewPosition)));rf*=rf*rf;col+=rimCol*rf*(min(rim,.6)*(vM.y>.5?.07:.16)+max(0.,rim-.6)*.75);
      vec3 em=vColor.rgb*vGlow;float mx=max(em.r,max(em.g,em.b)),sa=mx>0.?1.-min(em.r,min(em.g,em.b))/mx:0.;em*=mix(min(1.,.55/max(mx,.001)),1.,smoothstep(.25,.6,sa));col=max(col,em*.9)+em*.1;
      col=mix(col,flashCol*.62,flash);if(dissolve>0.&&dn<dissolve+.08)col+=flashCol*vec3(1.2,.8,.5);
      vec3 outgoingLight=col+totalEmissiveRadiance;`)};
  m.customProgramCacheKey=()=>"nbface";return m;
}
/* hidden heroes are drawn into the depth first: only the nearest skin of them shows, nobody looks into an open head */
const veilDepth=(()=>{let m;return()=>m||(m=new T.MeshBasicMaterial({colorWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}))})();
/* clean ink line around head and hair: swells below, thins above, never breaks */
const faceInk=(u,col,w)=>new T.ShaderMaterial({side:T.BackSide,uniforms:{c:{value:new T.Color(col)},w:{value:w},dissolve:u.dissolve},
  vertexShader:"attribute vec3 sn;uniform float w;varying vec3 vOP;void main(){vOP=position;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*sn);float k=.5+.5*sin(position.x*9.+position.y*13.+position.z*7.);p.xyz+=n*w*(.62+.4*k-.3*n.y)*max(-p.z/22.,.34);gl_Position=projectionMatrix*p;}",
  fragmentShader:"uniform vec3 c;uniform float dissolve;varying vec3 vOP;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){if(dissolve>0.&&h3(floor(vOP*14.))<dissolve+.02)discard;gl_FragColor=vec4(c,1.);}"});
/* what a hero wears as a face: the uniforms, and the state of its expression. 0 calm, 1 blink, 2 hurt, 3 effort */
/* eyes blink by their own dice: a picture never touches the chances of the game */
let dice=77;const chance=(a=0,b=1)=>{dice=dice*16807%2147483647;return a+(b-a)*dice/2147483647};
const faceKit=(id,u,D)=>{const f={tFace:{value:faceTex(id)||noFace()},cell:{value:new T.Vector2(0,1)},fSh:{value:new T.Color().setRGB(...((FACES[id]&&FACES[id].sh)||[.68,.52,.53]))}};return{f,mat:faceMat(u,f),ink:faceInk(u,D.ink||"#1a1216",.021),ghost:null,bl:chance(1.8,3.6),hurt:0,now:0,
  set(e){if(this.now!==e){this.now=e;f.cell.value.set(e&1,e>1?0:1)}},
  step(dt,ent,effort,dead){this.bl-=dt;if(this.bl<-.12)this.bl=chance()<.18?.16:chance(2.2,5.2);if(ent.hitT>0)this.hurt=.34;else this.hurt-=dt;this.set(dead?1:this.hurt>0?2:effort?3:this.bl<0?1:0)}}};
if(NB.render&&NB.render.warmList)NB.render.warmList.push(()=>{const g=new T.Group(),q=bakeFace("warm#",()=>[sf(ballS,"#888888",[0,0,0],.004)]);for(const t of[false,true]){const u=NB.paint().userData.u,m=new T.Mesh(q,faceMat(u,{tFace:{value:noFace()},cell:{value:new T.Vector2()},fSh:{value:new T.Color("#ccaaaa")}},{transparent:t}));m.castShadow=m.receiveShadow=true;g.add(m);if(!t)g.add(new T.Mesh(q,faceInk(u,"#111111",.02)));else g.add(new T.Mesh(q,veilDepth()))}return g});
/* ================= 1c. the heads of the heroes: shape, painted face, hair =================
   HEADS.<name>() gives the parts for face("head",...); FACES.<name> is the sheet with the four painted expressions. */
const HEADS={};
/* colour of the skin where the sheet ends: the same side shade as on the sheet, darker in the neck */
const SKN=(c,sh,al,ey=.188)=>{const side=lc(FB.mixc(c,sh,al)),p=lc(c);return(x,y,z,q)=>{const d=Math.min(1,Math.abs(((ey-y)*1000-40)/190)),k=d<.35?1-.63*d:d<.7?.78-1.54*(d-.35):.24-.8*(d-.7);return mix3(p,side,Math.max(0,k))}};
/* human head: w width, jaw, cheek fullness, chin length, nose, brow ridge; eyes at y .188 */
const humanR=(o={})=>{const w=o.w||1,j=o.jaw||1,k=o.cheek||1,c=o.chin||0;return[[.014-c,0,0,0,.058],[.021-c*.8,.042*j*w,.062,.05,.062],[.046-c*.5,.089*j*w,.1,.075,.05],[.082,.129*w*lerp(j,k,.5),.136,.115,.026],[.13,.158*k*w,.158,.155,.007],[.185,.176*w,.171,.186,-.004],[.25,.184*w,.178,.198,-.01],[.31,.181*w,.176,.2,-.014],[.37,.157*w,.156,.178,-.016],[.415,.112*w,.115,.134,-.018],[.448,0,0,0,-.02]].map(r=>r[0]>.3&&o.low?[.3+(r[0]-.3)*o.low,...r.slice(1)]:r)};
const humanB=(o={})=>{const n=o.nose??1;return[[0,.132,.016,.018,0,-.002,.026*n],[0,.165,.0135,.034,0,0,.013*n],[0,.03-(o.chin||0),.034,.018,0,0,.011*(o.chinB??1)],[.074,.188,.036,.024,0,0,-.009],[0,.088,.03,.011,0,0,.006],[0,.105,.02,.008,0,0,-.004],[.07,.24,.05,.018,0,0,.006*(o.ridge??.6)]]};
const human=(o={})=>headOf(humanR(o),humanB(o).concat(o.bumps||[]),o.pow||2.12);
const neckG=(c,c2,r=1,x={})=>sf(rod(.05*r,.062*r,.2,14),c2,[0,-.05,-.012],1,0,x);
const earG=(c,c2,o={})=>both([sf(ballS,c,[o.x||.182,o.y||.185,-.014],[.021*(o.k||1),.046*(o.k||1),.031*(o.k||1)],[0,-.35,-.14],{c2}),sf(ballS,c2,[(o.x||.182)+.009*(o.k||1),(o.y||.185)+.003,-.004],[.013*(o.k||1),.029*(o.k||1),.017*(o.k||1)],[0,-.35,-.14])]);

/* ---------------- Sun Wukong: clever, amused, a heart of pale peach in russet fur ---------------- */
{const K={fur:"#b9602c",fur2:"#7a3018",hi:"#e79a52",face:"#f7d9b4",face2:"#e0a679",gold:"#ffc845",gold2:"#c47d1e",ln:"#3a1610"};
const H=headOf([[-.004,0,0,0,.035],[.006,.05,.06,.05,.03],[.045,.105,.095,.09,.012],[.1,.148,.128,.14,.0],[.165,.178,.15,.175,-.006],[.24,.196,.162,.195,-.012],[.31,.19,.162,.195,-.016],[.375,.156,.14,.17,-.02],[.425,.1,.095,.12,-.024],[.455,0,0,0,-.026]],
 [[0,.085,.082,.05,0,0,.07],[0,.05,.06,.03,0,0,.02],[0,.152,.024,.018,0,.002,.014],[.068,.236,.04,.03,0,0,-.012],[0,.285,.11,.02,0,0,.014],[.1,.13,.04,.035,.006,0,.012]],2.1);
/* the heart: two lobes over the brows, full cheeks, small chin */
const HEART=k=>{const r=[[0,-42],[20,-70],[56,-88],[96,-76],[118,-38],[116,2],[104,40],[100,80],[88,126],[52,162],[0,172]].map(([x,y])=>[x*k,(y-30)*k+30]);return r.concat(r.slice(1,-1).reverse().map(([x,y])=>[-x,y]))};
FACES.monk={w:.44,ey:.236,y0:.0,skin:K.fur,sh:[.66,.46,.42],paint(g,e){const B=FB;
  /* fur: darker towards the heart, a few combed strokes at its edge */
  B.soft(g,0,30,215,240,K.hi,.35);for(let i=0;i<5;i++)B.blob(g,HEART(1.14-i*.026),B.rgba(K.fur2,.11));
  B.blob(g,HEART(1),B.lin(g,-90,170,[0,"#f3cfa6"],[.4,K.face],[1,"#f6d2aa"]));
  const c=B.curve(HEART(1.02).concat([HEART(1.02)[0]]),6);for(let i=1;i<c.length-1;i+=3){const[x,y]=c[i],a=Math.atan2(y-30,x),l=(y>60?4:9)+(i*7%5)*2;const ix=x-cos(a)*l*.95,iy=y-sin(a)*l*.95;B.stroke(g,[[x+cos(a)*9,y+sin(a)*9],[x-cos(a)*2,y-sin(a)*2+3],[ix,iy+7]],[12,8,0],"#a9562a")}
  B.soft(g,0,-60,120,34,"#c07a48",.4);for(const s of[-1,1]){B.soft(g,s*60,2,46,40,"#d98a58",.42);B.soft(g,s*86,58,36,24,"#ef8f6a",.42)}
  /* muzzle, broad flat nose */
  B.soft(g,0,104,82,44,"#fff0d6",.75);B.soft(g,0,78,30,13,"#b06a48",.5);B.stroke(g,[[-13,76],[-7,81],[-1,77],[1,77],[7,81],[13,76]],[0,4.5,2,2,4.5,0],"#5a281c");B.soft(g,0,66,9,5,"#ffffff",.45);B.stroke(g,[[0,84],[0,93]],[2,0],"#8a4a34",{al:.6});
  for(const s of[-1,1]){const E={x:58,w:35,up:29,lo:18,tilt:.14,ir:20,lw:8.5,tail:9,wing:7,iris:["#7a3206","#e88d10","#ffcf45","#fff0a0"],white:"#fffaf0",line:K.ln,shade:"#9a4a28",shadeK:.5,iy:-1,look:[0,0],pr:.4};
    B.eye(g,Object.assign(E,{side:s},e===1?{mode:"blink"}:e===2?{mode:"squeeze"}:e===3?{open:.9}:{open:s>0?1:.9}));
    B.brow(g,{side:s,x0:40,p:[[17,-36],[42,-50],[72,-54],[104,-42]],w:[7,15,11,0],col:"#7a2f16",hair:5,...(e===3?{rot:-.26,dy:8}:e===2?{rot:.18,dy:2}:s>0?{dy:-7,rot:-.05}:{dy:3,rot:.08})})}
  /* a smile that knows something */
  if(e===3)B.mouth(g,{mode:"shout",y:122,w:34,h:21,fang:1,line:K.ln,shade:"#c07a50"});else if(e===2)B.mouth(g,{mode:"grit",y:122,w:32,h:11,fang:1,line:K.ln,shade:"#c07a50"});
  else{B.stroke(g,[[-46,108],[-34,117],[-14,121],[8,121],[30,115],[48,100],[53,93]],[0,4,5.4,5.6,5.2,3.6,0],K.ln);B.stroke(g,[[47,92],[54,95],[58,102]],[0,2.6,0],K.ln,{al:.7});B.stroke(g,[[-50,104],[-47,109],[-44,115]],[0,2.2,0],K.ln,{al:.6});B.soft(g,2,137,28,7,"#c07a50",.4);B.shape(g,[[22,117],[30,115],[27,126]],"#fffaf0",3)}
}};
const fur={c:K.fur,c2:K.fur2,hl:K.hi};
const L=(p,w,t,o)=>lockG(p,w,t,Object.assign({},fur,o));
HEADS.monk=()=>[neckG(K.fur,K.fur2,1.05),headG(H,"monk",(x,y,z,q)=>mix3(lc(K.fur2),lc(K.fur),st(.0,.2,y)*st(-1.1,.2,cos(q)))),
  /* ears that hear everything */
  ...both([sf(ballS,K.fur,[.222,.245,-.03],[.022,.088,.08],[0,-.95,-.2],{c2:K.fur2}),sf(ballS,K.face,[.228,.238,-.016],[.017,.07,.062],[0,-.95,-.2],{c2:K.face2}),sf(ballS,"#dc9468",[.232,.228,-.005],[.012,.044,.036],[0,-.95,-.2])]),
  /* whiskers of the cheeks: three big locks a side */
  ...bothG([L([[.15,.17,.085],[.198,.115,.075],[.232,.05,.04],[.262,.005,.0]],[.03,.062,.046,0],[.02,.032,.024,0]),L([[.12,.09,.105],[.155,.03,.1],[.172,-.035,.07],[.182,-.085,.045]],[.03,.056,.042,0],[.02,.03,.022,0])]),
  L([[0,.035,.12],[.0,-.01,.13],[.004,-.05,.12],[.012,-.085,.1]],[.04,.055,.038,0],[.02,.024,.018,0]),
  /* crest blown back over the band */
  L([[.0,.37,.115],[.004,.47,.13],[.03,.56,.09],[.075,.62,.01]],[.05,.072,.046,0],[.03,.042,.03,0]),L([[-.075,.37,.1],[-.1,.455,.1],[-.12,.53,.05],[-.125,.58,-.04]],[.045,.064,.042,0],[.03,.038,.028,0]),L([[.085,.37,.095],[.13,.445,.085],[.175,.505,.03],[.225,.54,-.05]],[.045,.062,.042,0],[.03,.038,.028,0]),
  L([[.03,.42,-.02],[.05,.485,-.08],[.05,.48,-.18],[.04,.44,-.26]],[.05,.085,.065,0],[.03,.042,.03,0]),L([[-.06,.41,-.03],[-.09,.45,-.1],[-.09,.42,-.2],[-.08,.36,-.27]],[.05,.08,.06,0],[.03,.04,.03,0]),...bothG([L([[.12,.35,-.05],[.165,.34,-.12],[.165,.27,-.2],[.15,.18,-.25]],[.05,.085,.066,0],[.03,.04,.03,0])]),L([[0,.36,-.16],[.0,.3,-.23],[-.01,.2,-.26],[-.01,.1,-.25]],[.06,.1,.075,0],[.03,.042,.03,0]),L([[0,.44,-.08],[.0,.445,-.17],[.0,.38,-.255],[.0,.28,-.29]],[.05,.085,.066,0],[.03,.042,.03,0]),
  /* the band that tightens, and the spare needle behind the ear */
  sf(ring(.1925,.0155,44,8),K.gold,[0,.35,-.016],[.99,1,1.25],[PI/2-.12,0,0],{glow:.22,c2:K.gold2}),...both([sf(ring(.026,.0085,16,7,PI*1.5),K.gold,[.024,.387,.171],[1,1,1],[-.3,.1,-.6],{glow:.22,c2:K.gold2})]),
  a(rod(.0055,.0055,.2,5),K.gold,[.215,.33,.02],1,[1.05,0,-.35],{glow:.9,grad:0})];
}

/* ---------------- Tang Sanzang: young, serene, fine features ---------------- */
{const K={skin:"#f6d6b6",sk2:"#d9a07c",scalp:"#c9b7ac",ln:"#3a2420"};
const H=human({jaw:1,cheek:.98,w:.97,nose:.95,chinB:.9,low:.86});
FACES.priest={w:.42,ey:.188,y0:-.02,skin:K.skin,sh:[.80,.64,.60],paint(g,e){const B=FB;
  /* shaved hair: a cool breath of grey with a soft edge */
  B.feather(g,[[0,-84],[56,-90],[104,-76],[132,-44],[146,-8],[170,2],[240,-20],[240,-420],[0,-460],[-240,-420],[-240,-20],[-170,2],[-146,-8],[-132,-44],[-104,-76],[-56,-90]],"#b89e90",.62,30,0,-3.2);
  B.human({form:1,shade:"#c98a66",topA:.0,sideA:.26,blush:"#ee8f78",ba:.22,by:46,
    eye:{x:70,w:37,up:24,lo:14,tilt:.05,ir:20,lw:6.4,tail:8,wing:2,open:1,iris:["#2c1710","#6b3f22","#b57a42","#e0b06c"],line:K.ln,shade:"#c48a6c",shadeK:.4,iy:-1,creaseA:.72},
    brow:{x0:36,p:[[26,-42],[52,-53],[84,-54],[114,-40]],w:[6,11.5,8.5,0],col:"#33211e"},nose:{w:11,y:58,br:.12},mouth:{w:25,y:100,c:4,lips:"#c47466",lips2:"#d98c7c",fu:6,fl:8,lw:3.8,line:"#8e4038"}})(g,e);
}};
HEADS.priest=()=>[neckG(K.skin,K.sk2,.92),headG(H,"priest",(x,y,z,q)=>mix3(SKN(K.skin,"#c98a66",.26)(x,y,z,q),lc("#cdb29c"),st(.21,.41,y+.12*(1-cos(q))*.5))),
  /* long ears of one who listens */
  ...both([sf(ballS,K.skin,[.17,.178,-.012],[.019,.05,.031],[0,-.35,-.1],{c2:K.sk2}),sf(ballS,K.skin,[.172,.118,-.006],[.014,.03,.018],[0,-.3,-.05],{c2:K.sk2}),sf(ballS,"#dda184",[.179,.184,-.002],[.011,.03,.017],[0,-.35,-.1])])];
}

/* ---------------- Princess Iron Fan: proud, green eyes, one raised brow ---------------- */
{const K={skin:"#f9dcc4",sk2:"#dba387",hair:"#2a2636",hair2:"#15131d",hi:"#6f86a6",jade:"#2f9c7c",leaf:"#63cc66",gold:"#e6b24e",red:"#cf4630",ln:"#201420"};
const H=human({jaw:.86,cheek:.99,w:.95,nose:.78,chinB:.7,ridge:.3});
FACES.mage={w:.42,ey:.188,y0:-.02,skin:K.skin,sh:[.80,.62,.60],paint(g,e){const B=FB;
  B.human({form:.9,shade:"#cc8668",topA:.5,topY:-140,sideA:.24,blush:"#f07f76",ba:.24,by:48,bx:94,
    eye:{x:71,w:39,up:28,lo:16,tilt:.12,ir:21,lw:7.6,tail:14,wing:9,lash:2,iris:["#0d3a34","#1f8a66","#6fd69a","#d2ffc8"],line:K.ln,shade:"#4f9c86",shadeK:.5,iy:-1,open:.94,creaseA:.72},
    brow:{x0:34,p:[[25,-42],[52,-56],[86,-60],[118,-44]],w:[4.5,9,6.5,0],col:"#2b2436",side:{1:{dy:-9,rot:-.06},"-1":{dy:2,rot:.05}}},nose:{w:10,y:58,br:.12},mouth:{w:23,y:100,c:2.4,sk:3,lips:"#c8323a",lips2:"#dc4b4a",fu:7,fl:9.5,lw:3.2,line:"#6e1420"},
    over(g){/* three little leaves on the brow */B.shape(g,[[0,-126],[7,-110],[0,-95],[-7,-110]],"#c8323a");for(const s of[-1,1])B.shape(g,[[s*5,-96],[s*18,-113],[s*22,-102],[s*8,-92]],"#2f9c7c");B.soft(g,-2,-113,3,5,"#ffffff",.5)}})(g,e);
}};
const h={c:K.hair,c2:K.hair2,hl:K.hi},L=(p,w,t,o)=>lockG(p,w,t,Object.assign({},h,o));
/* hairline: a peak at the parting, down past the ears, low in the neck */
const LINE=q=>{const x=Math.abs(q);return x<.12?lerp(.372,.36,x/.12):x<1.25?lerp(.36,.2,Math.pow((x-.12)/1.13,1.7)):x<1.9?lerp(.2,.06,smooth((x-1.25)/.65)):.06-.04*st(1.9,3,x)};
HEADS.mage=()=>[neckG(K.skin,K.sk2,.86),headG(H,"mage",SKN(K.skin,"#cc8668",.24)),...earG(K.skin,K.sk2,{x:.172,k:.86}),
  capG(H,Object.assign({line:LINE,th:(q,v)=>.03+.012*sin(v*PI),lobes:[16,.42,.5],band:[.46,.17,.75]},h)),
  /* two wings of hair from the parting to behind the ears, one curl left loose on each side */
  ...bothG([L([[.006,.402,.142],[.07,.385,.172],[.142,.315,.14],[.186,.215,.062],[.186,.12,.0]],[.012,.04,.052,.046,.0],[.012,.026,.034,.03,0],{band:[.42,.14]}),L([[.166,.245,.105],[.188,.15,.098],[.18,.05,.105],[.19,-.045,.09],[.176,-.12,.1]],[.008,.017,.016,.012,0],[.008,.012,.012,.009,0],{band:[.35,.14]}),
    sf(ballS,K.jade,[.186,.118,.012],[.015,.021,.015],0,{glow:.3}),sf(rod(.0035,.0035,.05,6),K.gold,[.186,.08,.012]),sf(ballS,K.red,[.186,.047,.012],[.0105,.016,.0105])].slice(0,2)),...both([sf(ballS,K.jade,[.186,.118,.012],[.015,.021,.015],0,{glow:.3}),sf(rod(.0035,.0035,.05,6),K.gold,[.186,.08,.012]),sf(ballS,K.red,[.186,.047,.012],[.0105,.016,.0105])]),
  /* the tall leaning knot: three rolled locks around a core */
  ...bun(K,L)];
function bun(K,L){const l=[sf(ballS,K.hair,[0,.5,-.115],[.082,.1,.078],[-.38,0,0],{c2:K.hair2}),L([[-.085,.44,-.03],[-.02,.52,.0],[.07,.575,-.06],[.075,.55,-.15]],[.03,.05,.05,.01],[.02,.03,.03,.01]),L([[.09,.44,-.04],[.02,.475,.012],[-.075,.52,-.03],[-.09,.56,-.12]],[.03,.045,.045,.01],[.02,.028,.028,.01]),L([[-.03,.55,-.03],[.02,.6,-.08],[.05,.6,-.14],[.02,.56,-.19]],[.02,.045,.04,0],[.02,.03,.026,0])];
  return l.concat(xf([a(ring(.084,.0165,24,7),K.gold,[0,.012,0],1,[PI/2,0,0],{soft:1,glow:.15,c2:"#a8702a",grad:0}),
    ...[-1.15,-.6,0,.6,1.15].map((r,i)=>sf(loft([[-.2+Math.abs(r)*.035,.004,.004],[-.164+Math.abs(r)*.03,.0135,.007],[-.1,.034,.011],[-.04,.024,.011],[0,.0065,.008]],10,2,60),i%2?K.gold:K.leaf,[sin(r)*.06,.03,.076-Math.abs(r)*.025],1,[-PI+.28,0,r*.92],{c2:i%2?"#c98f3a":K.jade,glow:i%2?.1:.05})),
    sf(rod(.008,.008,.42,8),K.gold,[0,.1,0],1,[0,.2,PI/2-.12]),...[-1,1].map(s=>sf(ballS,K.red,[s*.2,.1+s*.024,-s*.04],[.02,.02,.02],0,{glow:.1}))],[0,.41,-.07],[-.38,0,0]))}
}

/* ---- shared by the heads below ---- */
/* hairline: height in front, at the ear, in the neck; peak: how far the middle comes down */
const hline=(top,side=.2,nape=.05,peak=.012,w=.14)=>q=>{const x=Math.abs(q);return x<w?top-peak*(1-x/w):x<1.25?lerp(top,side,Math.pow((x-w)/(1.25-w),1.7)):x<1.9?lerp(side,nape,smooth((x-1.25)/.65)):nape};
const locks=h=>(p,w,t,o)=>lockG(p,w,t,Object.assign({},h,o));
/* a painted stripe as a thin strand on the skin: points [angle, height] */
const onSkin=(H,l,w,c,o={})=>lockG(l.map(([q,y])=>{const p=H.at(q,y),n=H.N(q,y),d=o.out??.001;return[p[0]+n[0]*d,p[1]+n[1]*d,p[2]+n[2]*d]}),w,o.t||.006,{c,c2:c,n:14,seg:8,from:[0,(H.y0+H.y1)/2,-.01]});

/* ---------------- Zhu Bajie: round, good-natured, sleepy and smart ---------------- */
{const K={skin:"#dba596",sk2:"#a96a62",snout:"#f0b0a2",sn2:"#c9786f",bris:"#54343e",br2:"#2e1a24",hi:"#8f5d66",ln:"#34161a",tusk:"#fbf0d8"};
const H=headOf([[.0,0,0,0,.02],[.01,.095,.09,.1,.02],[.05,.18,.155,.16,.012],[.11,.235,.19,.195,.004],[.18,.252,.198,.212,-.004],[.25,.246,.194,.22,-.012],[.32,.218,.178,.21,-.02],[.385,.165,.14,.17,-.028],[.43,.1,.09,.11,-.034],[.455,0,0,0,-.036]],
 [[0,.165,.12,.085,0,0,.045],[.155,.105,.06,.05,.014,0,.02],[.09,.33,.05,.025,0,0,.012],[.1,.272,.045,.028,0,0,-.008]],2.15);
FACES.warrior={w:.54,ey:.272,y0:-.01,skin:K.skin,sh:[.70,.50,.50],paint(g,e){const B=FB,S="#b06a5e";
  B.soft(g,0,-170,230,80,S,.35);for(const s of[-1,1]){B.soft(g,s*215,30,70,230,S,.4);B.soft(g,s*140,92,74,54,"#f08a80",.42)}
  B.soft(g,0,112,150,92,S,.42);B.soft(g,0,215,130,46,"#f3c3ac",.8);
  for(const s of[-1,1]){B.eye(g,Object.assign({x:104,y:-14,w:41,up:33,lo:18,tilt:-.03,ir:23,lw:9,tail:8,wing:-2,side:s,iris:["#3a1c0e","#83481c","#d08a3c","#ffcf80"],line:K.ln,shade:"#a45a52",shadeK:.5,iy:1,open:.74,creaseA:.55},e===1?{mode:"blink"}:e===2?{mode:"squeeze"}:e===3?{open:.8}:0));
    B.brow(g,{side:s,x0:70,p:[[52,-66],[82,-82],[120,-82],[156,-60]],w:[11,23,16,0],col:K.bris,hair:4,...(e===3?{rot:-.28,dy:12}:e===2?{rot:.2}:s>0?{dy:-8,rot:-.06}:{dy:2})})}
  /* a mouth with a permanent hope of dinner */
  if(e===3||e===2)B.mouth(g,{mode:"shout",y:196,w:62,h:e===3?26:16,line:K.ln,shade:S});else{B.stroke(g,[[-104,148],[-84,176],[-40,196],[0,200],[40,196],[84,174],[106,142]],[0,6,7.5,7.5,7.5,6,0],K.ln);B.stroke(g,[[96,136],[108,140],[114,150]],[0,4,0],K.ln,{al:.7});B.stroke(g,[[-94,142],[-106,146],[-111,156]],[0,4,0],K.ln,{al:.7});B.soft(g,0,218,46,8,S,.4)}
}};
const L=locks({c:K.bris,c2:K.br2,hl:K.hi});
HEADS.warrior=()=>[sf(loft([[-.09,.17,.15],[.03,.19,.17],[.09,.17,.16]],24),"#c08578",[0,-.02,-.03]),headG(H,"warrior",(x,y,z,q)=>mix3(lc(K.sk2),lc(FB.mixc(K.skin,"#b06a5e",.3)),st(-1.2,.2,cos(q)))),
  /* the snout: short, soft, slightly turned up */
  ...xf([sf(loft([[-.03,.125,.095],[.03,.102,.08],[.085,.089,.069],[.125,.09,.069],[.15,.096,.073],[.168,.094,.071],[.182,.08,.06],[.188,.045,.034],[.19,.01,.01]],30,2.2),K.snout,0,1,0),...both([sf(ballS,"#96484a",[.033,.1835,-.004],[.0145,.009,.023],[.0,.22,0])]),...[.045,.08].map((y,i)=>sf(tube([[-.045,y,-.074+i*.006],[0,y+.01,-.081+i*.006],[.045,y,-.074+i*.006]],[.001,.0035,.001],6,10),K.sn2))],[0,.152,.17],[PI/2-.14,0,0]).map(([g,c,o])=>[g,c,o]),
  ...bothG([lockG([[.082,.075,.205],[.108,.092,.222],[.12,.13,.222],[.112,.162,.214]],[.02,.019,.013,0],[.018,.017,.012,0],{c:K.tusk,c2:"#d9bf94"})]),
  /* bristles from brow to nape: a few thick ones */
  L([[0,.4,.115],[.0,.48,.125],[.02,.555,.095],[.055,.6,.04]],[.03,.046,.03,0],[.02,.03,.022,0]),...bothG([L([[.05,.395,.1],[.082,.46,.105],[.125,.52,.07],[.165,.55,.01]],[.025,.04,.028,0],[.02,.028,.02,0])]),L([[-.01,.43,.0],[-.012,.51,-.03],[.0,.54,-.1],[.01,.52,-.17]],[.04,.062,.045,0],[.02,.032,.024,0]),L([[0,.4,-.12],[.0,.44,-.19],[-.005,.41,-.27],[-.01,.35,-.31]],[.05,.066,.046,0],[.02,.032,.024,0]),L([[0,.28,-.2],[.0,.27,-.27],[.0,.2,-.31],[.0,.13,-.3]],[.05,.07,.05,0],[.02,.032,.024,0])];
HEADS.pigEar=(s,f,f2)=>sfs([a(f,K.skin,0,1,0,{c2:K.sk2}),a(f2,K.snout,0,1,0,{c2:"#d98f86"})]);
}

/* ---------------- Sha Wujing: a calm blue giant with a well kept red beard ---------------- */
{const K={skin:"#94b2c6",sk2:"#54788f",hair:"#c9532b",h2:"#7a2718",hi:"#f59a5c",ln:"#182430"};
const H=human({w:1.06,jaw:1.3,cheek:1.03,nose:1.5,ridge:1.4,chinB:1.2}),L=locks({c:K.hair,c2:K.h2,hl:K.hi});
FACES.paladin={w:.44,ey:.188,y0:-.02,skin:K.skin,sh:[.52,.58,.76],paint(g,e){const B=FB,S="#4a6c8c";
  /* beard along the jaw, clear of the mouth */
  B.human({shade:S,topA:.45,topY:-150,sideA:.34,blush:"#a987a8",ba:.24,by:44,
    eye:{x:73,w:39,up:26,lo:15,tilt:-.035,ir:21,lw:7.4,tail:9,wing:-1,open:.84,iris:["#5a3410","#c88a2a","#ffd873","#fff3c0"],white:"#fbf8ee",white2:"#a9b6c6",line:K.ln,shade:"#54749a",shadeK:.5,iy:0,creaseA:.5},
    brow:{x0:40,p:[[22,-36],[52,-52],[88,-52],[124,-28]],w:[10,18,13,0],col:"#a8401f",hair:4,rot:-.03},nose:{w:16,y:58,br:.2,lx:7,line:"#38546e",hi:.28},
    mouth:{w:24,y:103,c:3,line:"#33303f",low:"#5d7f9a",lw:4.2},
    under(g){for(const s of[-1,1])B.stroke(g,[[s*44,22],[s*70,31],[s*102,20]],[0,3,0],"#4a6c8c",{al:.55});
      const b=[[-190,30],[-150,62],[-104,74],[-62,82],[-40,100],[-30,122],[0,128],[30,122],[40,100],[62,82],[104,74],[150,62],[190,30],[210,260],[-210,260]];B.blob(g,b,B.lin(g,30,210,[0,K.hair],[1,"#9c3a20"]));for(let i=-5;i<=5;i++)if(i)B.stroke(g,[[i*20,100+Math.abs(i)*-3],[i*21,130],[i*17,170]],[0,5,0],i%2?K.hi:K.h2,{al:.4})}})(g,e);
}};
HEADS.paladin=()=>[neckG(K.skin,K.sk2,1.3),headG(H,"paladin",SKN(K.skin,"#4a6c8c",.34)),...earG(K.skin,K.sk2,{x:.19,k:1.1}),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hi,line:hline(.362,.23,.03,.02),th:(q,v)=>.036+.02*v,lobes:[13,.5,.3],band:[.4,.16,.7]}),
  /* mane combed back in broad locks */
  L([[0,.375,.15],[.01,.46,.135],[.02,.5,.04],[.02,.48,-.08]],[.03,.07,.066,0],[.02,.04,.034,0]),...bothG([L([[.06,.37,.145],[.1,.44,.12],[.135,.47,.03],[.14,.43,-.09]],[.03,.064,.06,0],[.02,.036,.03,0]),L([[.13,.335,.11],[.185,.375,.075],[.215,.37,-.01],[.21,.31,-.1]],[.03,.056,.05,0],[.02,.032,.028,0]),
    L([[.17,.27,.075],[.215,.24,.045],[.238,.16,.0],[.235,.07,-.03]],[.024,.044,.042,0],[.018,.03,.026,0]),
    /* moustache, cheeks and chin of the beard */
    L([[.17,.17,.055],[.168,.1,.082],[.142,.02,.11],[.108,-.055,.115]],[.016,.044,.05,0],[.01,.026,.026,0],{band:[.45,.16]}),L([[.12,.075,.12],[.112,.01,.14],[.08,-.065,.15],[.05,-.13,.14]],[.026,.052,.046,0],[.014,.032,.028,0],{band:[.42,.16]}),
    L([[.005,.113,.182],[.045,.108,.186],[.095,.07,.165],[.132,.0,.142],[.14,-.05,.13]],[.012,.02,.025,.018,0],[.01,.015,.016,.012,0],{c:"#d9683a",band:[.45,.2]})]),
  L([[0,.062,.16],[0,.0,.185],[.004,-.08,.175],[.01,-.16,.15]],[.04,.066,.052,0],[.014,.036,.03,0],{band:[.4,.16]})];
}

/* ---------------- Lady White Bone: a cold beauty, half of the face a fine mask of bone ---------------- */
{const K={skin:"#f3e6de",sk2:"#cdb2b8",hair:"#31273f",h2:"#17101f",hi:"#8f78b8",bone:"#fbf1dc",bone2:"#d6bf98",ln:"#23142a"};
const H=human({w:.94,jaw:.84,cheek:.97,nose:.75,chinB:.7,ridge:.3,bumps:[[-.1,.2,.07,.09,-.004,0,.007,1]]}),L=locks({c:K.hair,c2:K.h2,hl:K.hi});
const EDGE=[[16,-172],[2,-128],[14,-86],[-8,-48],[-15,-8],[-22,28],[-34,54],[-66,72],[-104,82],[-150,64]];
FACES.rogue={w:.42,ey:.188,y0:-.02,skin:K.skin,sh:[.76,.66,.74],paint(g,e){const B=FB;
  B.human({form:.9,shade:"#a98aa6",topA:.5,topY:-140,sideA:.26,blush:"#d98aa8",ba:.22,by:48,bx:94,
    eye:{x:71,w:38,up:25,lo:14,tilt:.13,ir:20,lw:7.4,tail:15,wing:10,lash:2,open:.9,iris:["#2a164e","#7a4fc0","#c49cff","#f0dcff"],line:K.ln,shade:"#8a64a8",shadeK:.55,iy:-1,creaseA:.72},
    brow:{x0:34,p:[[26,-42],[52,-55],[86,-60],[118,-48]],w:[3.5,7.5,5.5,0],col:"#3c2c4c"},nose:{w:10,y:58,br:.1,line:"#8a5a72"},mouth:{w:22,y:100,c:.6,sk:1.5,lips:"#a02a48",lips2:"#c04a62",fu:7,fl:9,lw:3.2,line:"#541226"},
    over(g,e){const p=EDGE.concat([[-230,60],[-230,-230],[16,-230]]),path=()=>{const c=B.curve(EDGE,10);g.beginPath();g.moveTo(-230,-230);g.lineTo(16,-230);for(const q of c)g.lineTo(...q);g.lineTo(-230,60);g.closePath()};
      g.save();g.shadowColor="rgba(60,30,70,.5)";g.shadowBlur=10;g.shadowOffsetX=4;g.shadowOffsetY=5;path();g.fillStyle=B.lin(g,-170,90,[0,"#f3e4c6"],[.5,K.bone],[1,"#ecd9b4"]);g.fill();g.restore();
      g.save();path();g.clip();B.soft(g,-170,-20,60,170,K.bone2,.75);B.soft(g,-70,62,60,26,K.bone2,.7);
      /* the socket: an almond of night with one violet light */
      B.soft(g,-72,-2,66,50,"#a88a68",.6);B.blob(g,[[-32,8],[-46,-16],[-74,-27],[-104,-21],[-120,-9],[-103,14],[-72,21],[-46,17]],B.lin(g,-28,22,[0,"#150b20"],[1,"#4a2f66"]));B.stroke(g,[[-32,8],[-46,-16],[-74,-27],[-104,-21],[-126,-14]],[2,5,7,7,0],K.ln,{side:-.5});
      if(e===1)B.stroke(g,[[-98,4],[-72,10],[-48,4]],[0,4,0],"#c9a4ff");else{B.soft(g,-73,-1,36,30,"#8a4fe0",.85);B.soft(g,-73,-1,17,e===3?21:17,"#cda6ff",1);B.soft(g,-74,-2,9,9,"#f6ecff",1)}
      B.stroke(g,[[-30,-46],[-52,-60],[-88,-62],[-120,-46]],[0,5,4,0],K.bone2);
      /* two old cracks, mended with gold */
      B.stroke(g,[[-60,-150],[-74,-118],[-64,-98],[-82,-72]],[0,2.6,2.2,0],"#b8893e");B.stroke(g,[[-64,-98],[-48,-84]],[1.8,0],"#b8893e");B.stroke(g,[[-112,34],[-128,46],[-124,60]],[0,2.4,0],"#b8893e");g.restore();
      B.stroke(g,EDGE,[2.5,3.4,3,3.4,3,2.4,1.5],"#5e4250")}})(g,e);
}};
HEADS.rogue=()=>[neckG(K.skin,K.sk2,.86),headG(H,"rogue",(x,y,z,q)=>x<0&&y>.13?mix3(lc("#e9d6b4"),lc(K.bone2),st(.1,-.8,cos(q))):SKN(K.skin,"#a98aa6",.26)(x,y,z,q)),...earG(K.skin,K.sk2,{x:.17,k:.86}).slice(0,2),
  sf(tube(FB.curve(EDGE.slice(1,9),3).map(([x,y])=>{const h=.188-y/1000,q=Math.asin(clamp(x/1000/.178,-.98,.98)),p=H.at(q,h);return[x/1000,h,p[2]+.0015]}),[.002,.0042,.0042,.0042,.0042,.0042,.001],8,46),K.bone),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hi,line:hline(.366,.2,.04,.0),th:(q,v)=>.028+.012*sin(v*PI),lobes:[16,.42,.5],band:[.46,.15,.8]}),
  ...bothG([L([[.004,.408,.138],[.072,.388,.17],[.146,.31,.135],[.19,.19,.07],[.184,.05,.075],[.172,-.09,.095],[.168,-.2,.09]],[.012,.038,.048,.036,.028,.02,0],[.01,.024,.03,.024,.02,.014,0],{band:[.3,.1]}),L([[.185,.22,.02],[.2,.08,-.01],[.19,-.08,-.02],[.2,-.22,-.02]],[.03,.045,.036,0],[.02,.03,.024,0],{band:[.3,.14]})])];
}

/* ---------------- Erlang Shen: handsome and stern ---------------- */
{const K={skin:"#f3cfac",sk2:"#cf9a74",hair:"#272a3a",h2:"#11131c",hi:"#6a86ad",ln:"#171420"};
const H=human({w:.99,jaw:1.13,cheek:.97,nose:1.15,ridge:1,chinB:1.1}),L=locks({c:K.hair,c2:K.h2,hl:K.hi});
FACES.hunter={w:.42,ey:.188,y0:-.02,skin:K.skin,sh:[.70,.54,.54],paint(g,e){FB.human({form:1,shade:"#bd7e5c",topA:.6,topY:-140,sideA:.3,blush:"#e08a6c",ba:.16,by:46,
    eye:{x:71,w:39,up:22,lo:12.5,tilt:.1,ir:19.5,lw:7.6,tail:10,wing:5,open:.95,iris:["#16233c","#3f6a9c","#9cc4e8","#e2f2ff"],line:K.ln,shade:"#a8704e",shadeK:.45,iy:-2,creaseA:.72},
    brow:{x0:36,p:[[22,-31],[52,-41],[88,-48],[122,-35]],w:[7,12.5,9.5,0],col:"#20222e"},nose:{w:12.5,y:58,br:.18},mouth:{w:26,y:101,c:-.4,lw:3.8,line:"#7a3c30",lips:"#c67e68",lips2:"#d69480",fu:5.5,fl:7.5}})(g,e)}};
HEADS.hunter=()=>[neckG(K.skin,K.sk2,1.1),headG(H,"hunter",SKN(K.skin,"#bd7e5c",.3)),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hi,line:hline(.35,.22,.04,.0),th:(q,v)=>.022+.012*st(1,2.2,Math.abs(q)),lobes:[18,.4,.2],band:[.3,.13,.6]}),
  ...bothG([L([[.158,.32,.1],[.178,.25,.088],[.182,.16,.084],[.166,.075,.1]],[.012,.026,.022,0],[.01,.016,.014,0],{band:[.4,.16]})])];
}

/* ---------------- Judge Cui: gaunt, dry, pale jade, an elegant ghost ---------------- */
{const K={skin:"#d5e2d0",sk2:"#93aa9c",hair:"#322d3c",h2:"#16131d",hi:"#7f7796",ln:"#1c1a26"};
const H=human({w:.92,jaw:.86,cheek:.88,nose:1.3,ridge:1,chin:.014,chinB:1.1}),L=locks({c:K.hair,c2:K.h2,hl:K.hi});
FACES.warlock={w:.42,ey:.188,y0:-.02,skin:K.skin,sh:[.56,.62,.66],paint(g,e){const B=FB;B.human({form:.8,light:"#f2fbf0",shade:"#7a9488",topA:.6,topY:-128,sideA:.36,
    eye:{x:68,w:39,up:25,lo:12.5,tilt:.1,ir:20,lw:8,tail:13,wing:7,open:.98,spark:1.35,iris:["#1e1038","#6a45b8","#c09cff","#f4eaff"],white:"#fdfcf4",white2:"#c4d0ca",line:K.ln,shade:"#5c7280",shadeK:.55,iy:0,creaseA:.55},
    brow:{x0:36,p:[[19,-31],[52,-45],[92,-61],[126,-46]],w:[5,14,9,0],col:"#1c1826",side:{1:{dy:-8,rot:-.06},"-1":{dy:2,rot:.05}}},nose:{w:12,y:60,br:.24,line:"#51685f",hi:.5},mouth:{w:24,y:103,c:.5,sk:4,lw:3.8,line:"#4c3a48",low:"#a08c94"},
    under(g){for(const s of[-1,1]){B.soft(g,s*96,78,34,60,"#6f8a80",.5);B.soft(g,s*70,26,38,13,"#7d7f98",.5);B.stroke(g,[[s*46,21],[s*72,29],[s*100,19]],[0,2.6,0],"#5c6e70",{al:.55})}}})(g,e)}};
HEADS.warlock=()=>[neckG(K.skin,K.sk2,.9),headG(H,"warlock",SKN(K.skin,"#7a9488",.36)),...earG(K.skin,K.sk2,{x:.166,k:.95}),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hi,line:hline(.33,.22,.03,.0),th:.02,lobes:[18,.4,.2],band:[.2,.1,.5]}),
  ...bothG([L([[.15,.3,.095],[.168,.23,.085],[.168,.14,.082],[.155,.055,.095]],[.01,.02,.017,0],[.008,.013,.011,0]),
    /* a moustache with better manners than most guests */
    L([[.004,.108,.176],[.03,.107,.182],[.07,.082,.17],[.098,.01,.155],[.098,-.075,.155],[.112,-.13,.16]],[.003,.0065,.0075,.006,.0042,0],[.003,.006,.0065,.006,.004,0],{band:[.4,.2]})])];
}

/* ---------------- Nezha: a cheeky boy of twelve ---------------- */
{const K={skin:"#fbdcc0",sk2:"#e2a583",hair:"#2b2837",h2:"#131119",hi:"#6f80aa",ln:"#24141c",gold:"#eeb646",red:"#e0402f"};
const H=human({w:1.03,jaw:1,cheek:1.12,chin:-.012,nose:.68,ridge:.2,chinB:.6}),L=locks({c:K.hair,c2:K.h2,hl:K.hi});
FACES.evoker={w:.42,ey:.18,y0:-.02,skin:K.skin,sh:[.80,.62,.58],paint(g,e){const B=FB,g0=e===0||e===1;B.human({form:.5,shade:"#cf8a68",topA:.5,topY:-128,sideA:.24,blush:"#f5776a",ba:.32,by:44,bx:98,bw:40,bh:25,chinY:200,
    eye:{x:73,w:39,up:31,lo:18,tilt:.07,ir:23.5,lw:8.4,tail:9,wing:6,open:1,iris:["#4a1810","#b04a1c","#f79a44","#ffdf9c"],line:K.ln,shade:"#c07a5c",shadeK:.3,iy:0,creaseA:.4},
    brow:{x0:38,p:[[24,-48],[50,-61],[82,-65],[108,-54]],w:[9,15,12,0],col:"#2a2432",side:{1:{dy:-6,rot:-.1},"-1":{dy:3,rot:.1}}},nose:{w:9.5,y:52,br:.08},
    mouth:g0?{w:1,y:300}:{w:26,y:92,h:e===3?21:9,line:"#7a2a22",fang:1},
    over(g){/* the grin, higher on one side, with one small tooth */if(g0){const P=[[-26,84],[-10,91],[12,90],[32,80],[42,68]];B.blob(g,[[-20,87],[-4,91],[16,89],[37,74],[35,88],[20,103],[0,105],[-14,97]],"#7a1f24");B.shape(g,[[-14,88],[2,91],[20,88],[36,75],[35,81],[20,94],[2,97],[-12,93]],"#fffaf0");B.soft(g,10,102,16,5,"#f08a80",.9);B.stroke(g,P,[0,4,5,4.6,0],K.ln);B.stroke(g,[[-16,96],[0,106],[20,103],[36,87]],[0,2.6,3,0],K.ln);B.stroke(g,[[38,63],[45,67],[47,74]],[0,2.6,0],K.ln,{al:.6})}
      /* lotus mark: three small petals */B.shape(g,[[0,-118],[7,-101],[0,-86],[-7,-101]],K.red);for(const s of[-1,1])B.shape(g,[[s*4,-86],[s*8,-103],[s*21,-108],[s*17,-93]],"#ff7a5a")}})(g,e)}};
HEADS.evoker=()=>[neckG(K.skin,K.sk2,.8),headG(H,"evoker",SKN(K.skin,"#cf8a68",.24,.18)),...earG(K.skin,K.sk2,{x:.188,y:.172,k:.92}),...both([sf(ring(.021,.0055,12,5),K.gold,[.2,.112,0],1,[0,PI/2,0],{glow:.3})]),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hi,line:hline(.35,.2,.07,.0),th:(q,v)=>.03+.012*sin(v*PI),lobes:[12,.35,.5],band:[.5,.16,.75]}),
  /* fringe swept to one side: five strokes, none of them combed */
  ...[[-.62,.02,.05],[-.3,.045,.052],[.02,.055,.054],[.34,.04,.05],[.66,.0,.046]].map(([q,d,w])=>L([[sin(q*.4)*.06-.03,.452,.045],[sin(q*.8)*.15-.015,.425,.15],[sin(q+.12)*.196,.352+d*.4,cos(q)*.196],[sin(q+.34)*.202,.272+d,cos(q+.3)*.204]],[.02,w,w*.8,0],[.014,.022,.018,0],{band:[.5,.14]})),
  L([[-.01,.45,.05],[-.035,.53,.07],[.02,.575,.05],[.05,.56,.02]],[.02,.022,.016,0],[.014,.015,.011,0]),...bothG([L([[.168,.33,.095],[.196,.25,.085],[.192,.16,.095],[.178,.1,.1]],[.02,.028,.022,0],[.014,.018,.014,0])]),
  /* two small knots, a little flat, every strand to be seen, each bound with a red ribbon with loose ends */
  ...both(xf([sf(ballS,K.hair,[0,.042,0],[.064,.05,.064],0,{c2:K.h2}),
    ...Array.from({length:9},(_,k)=>sf(tube([0,1,2,3,4,5].map(i=>{const t=i/5,q=k*PI*2/9+t*1.5,r=.008+.065*Math.sin(PI*(.2+t*.78));return[sin(q)*r,.004+t*.09,cos(q)*r]}),[.013,.019,.021,.019,.013,.004],5,8),k%3===1?"#4c587c":k%3?K.hair:"#363f5c",0,1,0,{c2:K.h2})),
    sf(ring(.056,.0145,14,6),K.red,[0,.002,0],1,[PI/2,0,0])],[.138,.412,-.012],[-.12,0,-.58])),
  ...bothG([lockG([[.168,.392,.03],[.212,.414,.044],[.232,.388,.05],[.186,.376,.038]],[.007,.02,.018,.005],[.005,.007,.007,.004],{c:K.red,c2:"#a01f22"}),lockG([[.17,.392,.026],[.214,.366,.036],[.222,.306,.024],[.25,.25,.034]],[.007,.018,.02,0],[.004,.006,.006,0],{c:K.red,c2:"#a01f22"}),lockG([[.17,.39,.0],[.212,.35,-.016],[.232,.29,-.034],[.224,.23,-.03]],[.007,.017,.018,0],[.004,.006,.006,0],{c:K.red,c2:"#8a1a20"})])];
}

/* ---------------- Little White Dragon: an ethereal prince ---------------- */
{const K={skin:"#f9e6da",sk2:"#d8aea6",hair:"#f3f6f7",h2:"#a9c6d2",hi:"#ffffff",tip:"#6fb9c2",jade:"#c4eed8",jade2:"#58ab92",ln:"#1c2c3a"};
const H=human({w:.95,jaw:.92,cheek:.96,nose:.85,ridge:.4,chinB:.8}),L=locks({c:K.hair,c2:K.h2,hl:K.hi,tip:"#cfe5ea"});
FACES.demonhunter={w:.42,ey:.188,y0:-.02,skin:K.skin,sh:[.76,.66,.72],paint(g,e){const B=FB;B.human({form:.7,shade:"#b98c98",topA:.5,topY:-138,sideA:.24,blush:"#ec94a0",ba:.24,by:48,
    eye:{x:71,w:38,up:26,lo:15,tilt:.1,ir:21,lw:7,tail:12,wing:7,lash:1,open:1,iris:["#0c3a4a","#1f93a0","#74e0cf","#d8fff0"],line:K.ln,shade:"#8fb0c4",shadeK:.4,iy:-1,creaseA:.4},
    brow:{x0:36,p:[[25,-41],[52,-54],[86,-58],[118,-44]],w:[4,8,6,0],col:"#7f9db0"},nose:{w:10,y:58,br:.1,line:"#a06a6c"},mouth:{w:23,y:100,c:2.6,lips:"#d8848a",lips2:"#e6a2a0",fu:5,fl:8,lw:3.3,line:"#8c3c48"},
    over(g){/* scales on the cheek that never washed off */for(const s of[-1,1])for(const[x,y,r]of[[112,26,8],[124,40,7],[110,46,6.4]]){B.shape(g,[[s*x,y-r],[s*(x+r*.8),y],[s*x,y+r],[s*(x-r*.8),y]],"#9fd6d8");B.soft(g,s*x-1.5,y-2,r*.5,r*.5,"#ffffff",.9)}}})(g,e)}};
const at=(p,r,n)=>sf(tube(p,r,14,n||p.length*8),K.jade,0,1,0,{c2:K.jade2,glow:.08});
HEADS.demonhunter=()=>[neckG(K.skin,K.sk2,.9),headG(H,"demonhunter",SKN(K.skin,"#b98c98",.24)),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hi,line:hline(.37,.2,.04,.0),th:(q,v)=>.03+.014*sin(v*PI),lobes:[15,.5,.5],band:[.45,.2,.8]}),
  ...bothG([L([[.006,.41,.14],[.075,.388,.172],[.15,.31,.142],[.196,.19,.08],[.194,.05,.085],[.176,-.08,.105],[.17,-.17,.1]],[.012,.04,.048,.036,.028,.018,0],[.01,.024,.03,.024,.02,.013,0],{band:[.3,.12]}),
    /* antlers just growing, still in jade; ears like small fins */
    ]),...both([at([[.085,.4,.03],[.115,.49,.01],[.155,.58,-.035],[.165,.675,-.035],[.148,.745,-.01]],[.03,.026,.022,.017,.004]),at([[.122,.515,-.002],[.148,.555,.055],[.16,.61,.085]],[.019,.015,.003]),at([[.155,.59,-.035],[.205,.625,-.07],[.235,.685,-.085]],[.017,.013,.003]),sf(ring(.034,.0115,16,7),K.h2,[.09,.415,.028],1,[1.35,0,-.25]),
    ...[-.5,0,.5].map((q,i)=>sf(loft([[-.19+.03*Math.abs(i-1),.003,.003],[-.15+.03*Math.abs(i-1),.015,.006],[-.09,.031,.01],[-.035,.024,.01],[0,.0065,.007]],10,2,60),K.tip,[.18,.205,-.03],1,[-.55+q*.75,-.2,1.95+q*.25],{c2:K.jade}))]),
  L([[.0,.42,.12],[-.03,.4,.18],[-.062,.345,.19],[-.05,.285,.186]],[.012,.03,.022,0],[.01,.016,.012,0],{band:[.4,.2]}),L([[.012,.42,.12],[.03,.395,.182],[.045,.35,.19],[.03,.305,.186]],[.01,.022,.016,0],[.008,.012,.01,0]),
  /* the crest of a horse he once was */
  ...[0,1,2,3].map(i=>L([[0,.42-.02*i*i*.5,.08-i*.075],[0,.5-.015*i*i*.8,.075-i*.085],[.0,.55-.02*i*i,.02-i*.095],[.0,.56-.032*i*i,-.055-i*.1]],[.03,.045,.034,0],[.02,.03,.024,0],{band:[.5,.2]})),
  sf(ballS,"#fdfcff",[0,.31,H.at(0,.31)[2]+.004],[.017,.017,.011],0,{c2:"#b9d3da"})];
}

/* ---------------- Black Wind Bear: warm and gentle ---------------- */
{const K={fur:"#413c49",f2:"#201d27",hi:"#6f6a80",tan:"#d6a873",tan2:"#f0cf9f",ln:"#17121a"};
const H=headOf([[-.1,0,0,0,.05],[-.088,.1,.1,.1,.05],[-.04,.205,.185,.19,.042],[.04,.262,.222,.24,.032],[.12,.275,.224,.255,.024],[.2,.258,.208,.245,.014],[.28,.2,.168,.2,.004],[.335,.125,.11,.13,-.002],[.365,0,0,0,-.005]],
 [[0,.085,.085,.062,0,0,.115],[0,.07,.05,.04,0,0,.03],[.098,.205,.05,.03,0,0,-.008],[.15,.09,.06,.06,.01,0,.012]],2.15);
FACES.druid={w:.58,ey:.19,y0:-.12,skin:K.fur,sh:[.56,.54,.68],paint(g,e){const B=FB;
  B.soft(g,0,-120,240,90,K.hi,.35);for(const s of[-1,1]){B.soft(g,s*250,60,80,230,K.f2,.7);for(let i=0;i<5;i++)B.stroke(g,[[s*(196-i*4),20+i*34],[s*(172-i*6),48+i*34],[s*(168-i*8),78+i*33]],[0,8,0],i%2?K.hi:K.f2,{al:.45})}
  /* muzzle and the two warm spots over the eyes */
  B.blob(g,[[0,42],[42,48],[82,72],[104,112],[96,158],[56,190],[0,200],[-56,190],[-96,158],[-104,112],[-82,72],[-42,48]],B.rgba(K.f2,.5));B.blob(g,[[0,48],[38,54],[76,76],[97,113],[90,155],[53,185],[0,194],[-53,185],[-90,155],[-97,113],[-76,76],[-38,54]],B.lin(g,40,200,[0,"#e2b782"],[.5,K.tan2],[1,"#cf9e68"]));
  for(const s of[-1,1]){B.eye(g,Object.assign({side:s,x:95,w:39,up:35,lo:25,tilt:-.02,ir:26.5,lw:9,tail:6,wing:-2,iris:["#4a2208","#b8701a","#ffc452","#fff0b0"],line:"#0e0a10",shade:"#17131c",shadeK:.6,white:"#fff6e6",iy:0,pr:.46,crease:0,lowA:.9,duct:0},e===1?{mode:"blink",line:"#0a070c"}:e===2?{mode:"squeeze",line:"#0a070c"}:{open:e===3?.8:.93}));
    B.brow(g,{side:s,x0:84,p:[[62,-54],[86,-69],[116,-67],[136,-49]],w:[8,18,14,0],col:K.tan,...(e===3?{rot:-.3,dy:8}:e===2?{rot:.2}:{rot:-.08,dy:s>0?-4:0})})}
  B.soft(g,0,92,46,20,"#8a5a34",.5);
  if(e===3||e===2)B.mouth(g,{mode:"shout",y:154,w:44,h:e===3?24:14,line:K.ln,shade:"#a87444",fang:e===3});else{B.stroke(g,[[0,104],[0,134]],[4.5,4],K.ln);B.stroke(g,[[-60,132],[-46,146],[-22,148],[0,134],[22,148],[46,146],[62,128]],[0,5.4,6.4,5,6.4,5.4,0],K.ln);B.soft(g,0,164,26,7,"#a06a44",.5)}
}};
const L=locks({c:K.fur,c2:K.f2,hl:K.hi});
HEADS.druid=()=>[headG(H,"druid",(x,y,z,q)=>mix3(lc(K.f2),lc(K.fur),st(-.9,.5,cos(q)+y))),
  sf(ballS,"#1b1620",[0,.112,H.at(0,.112)[2]+.002],[.05,.034,.03]),sf(ballS,"#8d8798",[-.012,.13,H.at(0,.112)[2]+.024],[.018,.007,.008],[-.5,0,.1]),
  ...both([sf(ballS,K.fur,[.21,.325,-.03],[.092,.095,.045],[0,.2,-.2],{c2:K.f2}),sf(ballS,"#a07a70",[.213,.322,-.0],[.056,.06,.03],[0,.2,-.2])]),
  ...bothG([L([[.235,.17,.08],[.275,.125,.075],[.305,.07,.055],[.325,.03,.03]],[.03,.052,.036,0],[.016,.026,.02,0]),L([[.215,.085,.12],[.252,.03,.115],[.275,-.03,.095],[.285,-.075,.075]],[.03,.05,.034,0],[.016,.026,.02,0])]),L([[-.02,.34,.12],[.0,.39,.13],[.035,.41,.1],[.06,.4,.06]],[.02,.035,.028,0],[.014,.022,.018,0])];
}

/* ---------------- Tiger Might: a proud old tiger ---------------- */
{const K={fur:"#ef9240",f2:"#b45c20",hi:"#ffc070",wh:"#fff6e6",wh2:"#dcc4a2",str:"#2c1712",ln:"#23120f",nose:"#b8605a"};
const H=headOf([[.0,0,0,0,.03],[.012,.085,.085,.08,.03],[.055,.165,.15,.14,.018],[.12,.214,.182,.185,.006],[.19,.232,.19,.205,.0],[.27,.226,.184,.205,-.006],[.345,.188,.16,.182,-.012],[.41,.112,.1,.115,-.016],[.445,0,0,0,-.018]],
 [[.045,.118,.045,.038,.004,0,.05],[0,.155,.035,.05,0,0,.045],[0,.06,.05,.028,0,0,.03],[.088,.235,.045,.028,0,0,-.01],[.085,.285,.05,.022,0,0,.014]],2.15);
const pr=(q,y)=>[q,y];
FACES.shaman={w:.5,ey:.232,y0:-.01,skin:K.fur,sh:[.68,.48,.42],paint(g,e){const B=FB,S=(p,w)=>B.stroke(g,p,w,K.str);
  B.soft(g,0,-110,190,80,"#d9702a",.4);
  /* white: cheeks, muzzle, over the eyes */
  for(const s of[-1,1]){B.blob(g,[[s*24,66],[s*70,50],[s*120,42],[s*176,58],[s*205,120],[s*160,190],[s*60,226],[0,228],[0,72]],B.lin(g,40,220,[0,"#fff1da"],[1,"#f3dcb8"]));B.blob(g,[[s*38,-28],[s*66,-52],[s*108,-56],[s*132,-34],[s*108,-24],[s*70,-24]],K.wh)}
  B.soft(g,0,112,74,46,"#ffffff",.8);B.soft(g,0,178,60,24,"#d8b088",.5);
  /* bridge of the nose and the nose */
  B.blob(g,[[-22,-30],[0,-40],[22,-30],[27,20],[32,56],[0,68],[-32,56],[-27,20]],B.lin(g,-30,66,[0,K.fur],[1,"#f6ad62"]));B.blob(g,[[-27,62],[0,56],[27,62],[20,78],[0,90],[-20,78]],B.lin(g,56,90,[0,"#d88078"],[1,"#8f3f40"]));B.soft(g,-7,65,9,4,"#ffffff",.6);
  /* stripes: tapering strokes, all aimed at the brow */
  S([[-62,-122],[-30,-104],[0,-100],[30,-104],[62,-122]],[0,9,12,9,0]);S([[-48,-96],[-22,-82],[0,-79],[22,-82],[48,-96]],[0,8,11,8,0]);S([[0,-76],[0,-56],[0,-38]],[9,7,0]);
  for(const s of[-1,1]){S([[s*204,-40],[s*172,-36],[s*146,-20]],[14,10,0]);S([[s*212,2],[s*180,6],[s*146,16]],[15,11,0]);S([[s*210,50],[s*182,56],[s*150,54]],[14,11,0]);S([[s*200,104],[s*172,106],[s*146,96]],[13,9,0]);S([[s*130,-112],[s*104,-94],[s*90,-76]],[13,9,0]);
    for(const[x,y]of[[58,102],[74,112],[62,120]]){g.fillStyle=B.rgba(K.str,.55);g.beginPath();g.arc(s*x,y,2.6,0,7);g.fill()}
    B.eye(g,Object.assign({side:s,x:84,w:36,up:24,lo:15,tilt:.13,ir:19.5,lw:9.5,tail:13,wing:7,iris:["#2c4a0c","#7da81e","#dff06a","#fdffc4"],line:K.ln,shade:"#7a3c18",shadeK:.4,iy:-1,open:.92,pr:.36,lowA:1,crease:0},e===1?{mode:"blink"}:e===2?{mode:"squeeze"}:e===3?{open:.84}:0));
    B.brow(g,{side:s,x0:56,p:[[36,-40],[64,-62],[102,-70],[138,-52]],w:[8,14,10,0],col:K.str,...(e===3?{rot:-.24,dy:9}:e===2?{rot:.12}:{rot:.02})})}
  if(e===3||e===2)B.mouth(g,{mode:"shout",y:140,w:46,h:e===3?30:16,line:K.ln,shade:"#b07a50",fang:1});else{S([[0,88],[0,108]],[4,4]);S([[-66,114],[-46,128],[-20,126],[0,108],[20,126],[46,128],[68,112]],[0,5,6,4.6,6,5,0]);B.soft(g,0,142,26,7,"#c08a64",.5)}
}};
const L=locks({c:K.wh,c2:K.wh2,hl:"#ffffff"}),LO=locks({c:K.fur,c2:K.f2,hl:K.hi});
HEADS.shaman=()=>[sf(rod(.09,.1,.16,18),K.f2,[0,-.03,-.02]),headG(H,"shaman",(x,y,z,q)=>mix3(lc(K.f2),lc(K.fur),st(-1.3,.1,cos(q)+y*.6))),
  /* cheek ruffs, chin beard, a scholar's moustache */
  ...bothG([LO([[.19,.24,.06],[.25,.2,.035],[.282,.13,.0],[.29,.07,-.03]],[.03,.06,.046,0],[.02,.032,.026,0]),L([[.18,.16,.09],[.235,.1,.07],[.268,.02,.035],[.27,-.05,.01]],[.03,.062,.048,0],[.02,.032,.026,0]),L([[.14,.08,.12],[.178,.02,.115],[.19,-.055,.09],[.175,-.11,.075]],[.03,.054,.042,0],[.02,.03,.024,0]),
    lockG([[.012,.13,.235],[.05,.122,.24],[.1,.07,.228],[.125,-.02,.2],[.12,-.11,.18]],[.006,.0115,.0125,.0085,0],[.006,.009,.01,.007,0],{c:"#6d4a40",c2:"#3a2420",hl:"#b89080",band:[.45,.2]})]),
  L([[0,.055,.17],[0,-.01,.198],[.006,-.1,.185],[-.004,-.2,.15]],[.03,.046,.03,0],[.018,.03,.022,0]),...bothG([L([[.06,.06,.155],[.075,.0,.17],[.075,-.07,.155],[.06,-.135,.135]],[.024,.042,.028,0],[.014,.026,.02,0])]),
  /* ears: a good one, and one with a history */
  sf(ballS,K.fur,[-.185,.4,-.03],[.082,.086,.04],[0,-.3,.4],{c2:K.f2}),sf(ballS,"#ffe9d2",[-.18,.396,-.002],[.052,.057,.028],[0,-.3,.4]),sf(ballS,K.str,[-.19,.412,-.052],[.074,.078,.03],[0,-.3,.4]),
  sf(ballS,K.fur,[.184,.385,-.03],[.082,.064,.04],[0,.3,-.7],{c2:K.f2}),sf(ballS,"#ffe9d2",[.18,.382,-.002],[.05,.04,.028],[0,.3,-.7]),sf(ballS,K.str,[.19,.395,-.052],[.074,.058,.03],[0,.3,-.7]),sf(slab(.07,.055,.025,.006),"#8fb4dc",[.228,.43,.012],1,[0,.2,-.5]),
  /* stripes at the back: the side the player sees */
  ...[[.33,.62],[.255,.74],[.17,.68]].map(([h,w])=>onSkin(H,[[PI-w,h-.022],[PI-w*.5,h+.006],[PI,h+.018],[PI+w*.5,h+.006],[PI+w,h-.022]],[0,.013,.016,.013,0],K.str)),...both([]),...[[.27,1.5],[.2,1.62],[.13,1.55]].flatMap(([h,q])=>[1,-1].map(s=>onSkin(H,[[s*(q-.28),h],[s*q,h+.012],[s*(q+.42),h+.03]],[0,.012,0],K.str)))];
}

/* ---------------- Lei Zhenzi: a noble storm bird ---------------- */
{const K={skin:"#6675bd",sk2:"#343a78",hi:"#8f9fe0",hair:"#d9602f",h2:"#8a2a1a",hh:"#ffb070",beak:"#f0c060",bk2:"#b5702c",ln:"#15132c",teal:"#5fa9b8"};
const H=human({w:.98,jaw:.92,cheek:.92,nose:.2,ridge:1.6,chinB:.6,bumps:[[0,.13,.05,.045,0,0,.03]]}),L=locks({c:K.hair,c2:K.h2,hl:K.hh}),F=locks({c:K.skin,c2:K.sk2,hl:K.hi});
FACES.deathknight={w:.42,ey:.2,y0:-.02,skin:K.skin,sh:[.50,.50,.74],paint(g,e){const B=FB;
  B.soft(g,0,-150,190,80,K.sk2,.6);for(const s of[-1,1]){B.soft(g,s*176,60,70,190,K.sk2,.6);B.soft(g,s*96,58,50,44,K.teal,.55);for(let i=0;i<4;i++)B.stroke(g,[[s*(150-i*8),18+i*28],[s*(118-i*8),40+i*28],[s*(92-i*10),70+i*26]],[0,7,0],i%2?K.hi:K.sk2,{al:.42})}
  B.soft(g,0,40,40,70,K.hi,.4);
  for(const s of[-1,1]){/* a mask of darker feathers around calm light */B.blob(g,[[s*24,6],[s*46,-24],[s*86,-36],[s*128,-34],[s*150,-46],[s*132,-8],[s*104,20],[s*64,24]],B.rgba("#2a2c66",.85));
    B.eye(g,Object.assign({side:s,x:76,w:39,up:24,lo:14.5,tilt:.17,ir:19.5,lw:8.4,tail:12,wing:8,iris:["#2c66c8","#7cc4ff","#e2f8ff","#ffffff"],white:"#cfeaff",white2:"#7f9be0",line:K.ln,iy:-1,open:.94,pr:.3,pupil:"#123a7c",duct:0,crease:0,beam:"#9fdcff"},e===1?{mode:"blink"}:e===2?{mode:"squeeze"}:e===3?{open:.86}:0));
    B.brow(g,{side:s,x0:46,p:[[24,-37],[56,-53],[98,-64],[146,-90]],w:[10,17,13,0],col:"#c9542c",hair:0,...(e===3?{rot:-.16,dy:8}:e===2?{rot:.12}:0)});B.brow(g,{side:s,x0:46,p:[[36,-43],[62,-57],[100,-69],[134,-83]],w:[2,5,4,0],col:"#ffab6a",...(e===3?{rot:-.16,dy:8}:e===2?{rot:.12}:0)})}
  if(e>1)B.mouth(g,{mode:"shout",y:126,w:28,h:16,line:K.ln,shade:K.sk2});else B.stroke(g,[[-42,112],[-24,122],[0,124],[24,122],[44,108]],[0,4.4,3,4.4,0],K.ln);
}};
HEADS.deathknight=()=>[neckG(K.skin,K.sk2,1.15),headG(H,"deathknight",SKN(K.skin,K.sk2,.6,.2)),
  /* beak: short, strong, a clean hook */
  lockG([[0,.178,.15],[0,.17,.2],[0,.143,.25],[0,.1,.272],[0,.06,.262]],[.03,.044,.04,.024,0],[.02,.032,.036,.026,0],{c:K.beak,c2:K.bk2,hl:"#fff0b8",from:[0,.05,.12],band:[.35,.2,.8],seg:16,n:26}),lockG([[0,.095,.15],[0,.09,.19],[0,.082,.222]],[.03,.026,0],[.014,.014,0],{c:"#d89c48",c2:K.bk2,from:[0,.2,.14]}),
  ...bothG([F([[.16,.22,.01],[.205,.25,-.025],[.245,.31,-.07],[.26,.35,-.1]],[.026,.036,.026,0],[.014,.018,.013,0],{tip:K.teal})]),...both([sf(ring(.02,.0065,16,7),"#e2b25c",[.182,.142,.0],1,[0,.4,0],{glow:.2})]),
  capG(H,{c:K.hair,c2:K.h2,hl:K.hh,line:hline(.35,.24,.03,.0),th:(q,v)=>.03+.02*v,lobes:[13,.5,.4],band:[.4,.16,.7]}),
  /* crest like a fire in the wind: seven big feathers */
  L([[0,.38,.13],[.0,.5,.15],[.015,.62,.09],[.03,.72,-.02]],[.03,.062,.05,0],[.018,.026,.022,0]),...bothG([L([[.06,.38,.115],[.115,.48,.125],[.17,.58,.06],[.215,.655,-.04]],[.03,.058,.046,0],[.018,.025,.02,0]),L([[.115,.36,.07],[.185,.43,.065],[.26,.49,.0],[.32,.53,-.09]],[.03,.054,.042,0],[.018,.024,.02,0]),L([[.14,.31,.0],[.215,.34,-.03],[.285,.35,-.1],[.33,.34,-.18]],[.03,.054,.042,0],[.018,.024,.02,0])]),
  L([[.03,.43,-.02],[.04,.53,-.06],[.03,.6,-.16],[.0,.62,-.27]],[.04,.066,.052,0],[.02,.028,.024,0]),L([[-.02,.4,-.1],[-.03,.46,-.19],[-.03,.47,-.3],[-.02,.44,-.4]],[.05,.07,.055,0],[.02,.03,.024,0])];
}
/* ================= 4. moves every hero knows. The hero supplies hand and weapon poses (D.pose):
   carry (dash), up (gather power), fwd (send it), wide (spin), back (wind up a throw), over (overhead), down (after a slam) ================= */
const STEP_L={fR:[-.17,0,-.36,.6,-.25],fL:[.15,0,.36,0,.1]},STEP_R={fR:[-.15,0,.36,0,-.1],fL:[.17,0,-.36,.6,.25]};
const WIDE={fR:[-.36,0,-.02,0,-.55],fL:[.36,0,.04,0,.55]},TUCK={fR:[-.13,.26,-.08,.7,0],fL:[.13,.36,.12,.3,0]};
const FLAT={h:[0,0,0],c:[0,0,0],n:[0,0,0],p:[0,0,0],sq:0,lift:0};
const REST=[1,"s",{}];
function shared(D){
  const q=D.pose;
  return{
    cast:{loop:true,d:1.1,glow:.7,k:[[0,"s",{...q.up,p:[0,-.05,-.02],fR:[-.24,0,-.1,0,-.4],fL:[.22,0,.12,0,.35]}]],fn(P,k,t){const s=sin(t*7);P[4]+=s*.012;P[16]+=s*.02;P[20]+=cos(t*7)*.02;P[9]+=sin(t*3.5)*.03;P[24]+=sin(t*9)*.03}},
    channel:{loop:true,d:.8,glow:1,k:[[0,"s",{...q.fwd,p:[0,-.09,.05],...STEP_L}]],fn(P,k,t){const s=sin(t*22),w=sin(t*6);P[17]+=s*.008-.02;P[21]+=s*.008;P[10]+=w*.04;P[5]+=s*.006;P[9]+=w*.02}},
    release:{at:.14,glow:.6,k:[[.14,"O",{...q.fwd,sq:.05,p:[0,-.07,.16],...STEP_L}],[.5,"o",{c:[(q.fwd.c||[0])[0]*.6,(q.fwd.c||[0,0])[1]*.7,0],p:[0,-.05,.1],sq:0}],REST]},
    shoot:{k:[[.2,"O",{...q.back,p:[0,-.06,-.1],...STEP_L}],[.4,"I",{...q.fwd,p:[0,-.08,.12]}],[.55,"o",{sq:-.03,p:[0,-.06,.05]}],REST]},
    throw:{k:[[.24,"O",{...q.back,p:[0,-.04,-.14],h:[-.1,-.35,0],...STEP_L}],[.42,"I",{...q.fwd,p:[0,-.12,.2],h:[.25,.3,0],sq:.04}],[.6,"o",{sq:0,p:[0,-.1,.16]}],REST]},
    slam:{legs:.8,k:[[.26,"O",{...q.over,p:[0,.03,-.06],h:[-.18,0,0],sq:.07,lift:.12,...STEP_L}],[.42,"I",{...q.down,p:[0,-.28,.12],h:[.45,.1,0],sq:-.15,lift:0}],[.54,"b",{sq:.02,p:[0,-.24,.1]}],[.72,"s",{sq:0}],REST]},
    leap:{legs:1,k:[[.12,"O",{...q.carry,p:[0,-.26,0],h:[.3,0,0],sq:-.12,lift:0}],[.42,"o",{...q.over,p:[0,0,0],h:[-.12,0,0],lift:1.25,sq:.09,...TUCK}],[.6,"s",{lift:1.05}],[.78,"I",{...q.down,p:[0,-.3,.08],h:[.42,.1,0],lift:0,sq:-.2,...STEP_L}],[.9,"b",{sq:.02,p:[0,-.22,.06]}],REST]},
    spin:{at:D.spinAt||.2,sd:9,legs:.35,d:.5,k:[[0,"s",{...q.wide,turn:0,p:[0,-.12,0],...WIDE}],[1,"l",{turn:PI*2}]],fn(P,k,t){P[9]+=sin(k*PI*2)*.06;P[8]+=cos(k*PI*2)*.06}},
    dash:{legs:1,out:.18,k:[[.18,"O",{...q.carry,h:[.62,0,0],n:[-.42,0,0],p:[0,-.2,.04],sq:.1,fR:[-.12,.2,-.62,1.25,0],fL:[.12,.12,.34,-.1,0]}],[.7,"s",{h:[.5,0,0],p:[0,-.2,0],fL:[.12,.2,.2,.3,0]}],[1,"o",{h:[.16,0,0],n:[-.1,0,0],p:[0,-.14,-.05],sq:-.06,fR:[-.17,0,-.2,.5,-.2],fL:[.17,0,.3,-.1,.15]}]]},
    victory:{loop:true,d:1.5,glow:.35,k:[[0,"s",{...q.win,p:[0,-.09,0],sq:-.07}],[.22,"o",{p:[0,.03,0],lift:.2,sq:.06,fR:[-.17,.03,-.05,.6,-.25],fL:[.17,.03,.05,.6,.25]}],[.42,"i",{lift:0,p:[0,-.12,0],sq:-.1,fR:[-.18,0,-.05,0,-.35],fL:[.18,0,.07,0,.35]}],[.6,"b",{p:[0,-.02,0],sq:0}],[1,"s",{p:[0,-.09,0],sq:-.07}]]},
    die:{legs:1,hold:true,d:.8,k:[[.16,"O",{R:[-1.7,-.05,.42],L:[1.7,-.02,.42],c:[-.35,.1,0],h:[-.25,0,0],n:[-.4,0,0],p:[0,-.03,-.14]}],[.5,"i",{R:[-1.2,-.5,.25],L:[1.2,-.5,.25],W:[-1.2,-.5,.3],V:[1.2,-.5,-.3],g:0,d:0,c:[.4,0,.1],h:[.1,0,0],n:[.5,0,.1],p:[0,-.43,-.02],fR:[-.15,.05,-.4,1.45,-.1],fL:[.15,.05,-.36,1.45,.1],sq:-.06}],[.62,"o",{sq:.02}],[1,"I",{c:[.35,.1,.2],h:[1.05,0,.35],n:[.2,.5,.2],p:[.06,-.6,.24],R:[-.7,-.1,.44],L:[.6,-.1,.46],W:[-.9,-.95,.4],V:[.9,-.95,-.4],fR:[-.17,.05,-.62,1.5,-.3],fL:[.17,.05,-.52,1.5,.2],sq:-.05}]]}
  };
}
/* anvil-heavy moves reuse: shift of weight */
const HEAVY_R={fR:[-.3,0,-.26,0,-.7],fL:[.2,0,.24,.35,.1]},HEAVY_L={fR:[-.2,0,.28,0,-.1],fL:[.32,0,-.22,.5,.6]};
/* ================= 5a. the four pilgrims =================
   Drawn from the descriptions in the 16th century novel, in our own shapes and colours.
   Everything here is local to this block, so other hero files can keep helpers of the same name. */
{
const TAU=PI*2;
/* ---- hands, feet, cloth ---- */
const fist=(y,c,k=1)=>[a(loft([[-.07,.045,.05],[-.045,.062,.064],[.03,.066,.066],[.068,.044,.046]],10,2.3),c,[0,y,-.005*k],k,0,{grad:.25}),...[-.05,-.017,.016,.049].map((o,i)=>a(ball,c,[-.002*k,y+o*k*.92,.05*k],[.056*k*(i===3||!i?.86:1),.0185*k,.036*k],0,{grad:.35})),a(tube([[-.06,.055,.02],[-.075,.03,.075],[-.03,.02,.105]],[.024,.024,.016],6,6),c,[0,y,0],k,0,{grad:.1})];
/* straw shoe: plaited sole, toe strap, foot showing */
const straw=(skin,c,c2,k=1)=>[a(loft([[-.075,.056,.12,0,.045],[-.045,.062,.128,0,.045],[0,.052,.09,0,.015],[.055,.046,.05,0,-.01]],10,2.4),skin,0,k,0,{grad:.25}),a(slab(.135,.03,.285,.014),c,[0,-.07*k,.045*k],k,0,{grad:0}),a(ring(.066,.016,12,5,PI),c,[0,-.062*k,.1*k],k,[-.25,0,0],{c2}),a(ring(.062,.013,14,5),c,[0,-.02*k,-.02*k],k,[PI/2+.35,0,0],{c2}),a(tube([[0,-.005,.05],[0,-.022,.12],[0,-.05,.16]],[.013,.011,.009],5,6),c,0,k)];
const skirt=(a0,a1,r0,r1,len,ex=1,hem=()=>0,bulge=0)=>{const m=(a0+a1)/2,hx=sin(m)*r0*ex,hz=cos(m)*r0;return(u,v)=>{const q=a0+(a1-a0)*u,r=lerp(r0,r1,Math.pow(Math.max(0,v),.85))+sin(v*PI)*bulge;return[sin(q)*r*ex-hx,-v*len-hem(u)*v*v,cos(q)*r-hz]}};
/* part of a surface, a little thicker so it lies on top on both sides: hems, seams, stripes */
const lay=(key,f,nu,nv,th,u0=0,u1=1,v0=0,v1=1)=>sheet(key,(u,v)=>f(lerp(u0,u1,u),lerp(v0,v1,v)),nu,nv,th);
const wedge=(key,f,p,q,w,th)=>sheet(key,(u,v)=>f(lerp(p[0],q[0],u),lerp(p[1],q[1],u)+(v-.5)*w*Math.pow(1-u*.96,.7)*(1+.35*sin(u*7))),5,1,th);
const hang=(cloth,par,m,r0,r1,len,y,o={})=>{const ex=o.ex||1,dx=sin(m)*(r1-r0)*ex,dz=cos(m)*(r1-r0),L=hyp(dx,len,dz);return cloth(par,[sin(m)*r0*ex,y,cos(m)*r0],L,Object.assign({axis:[dx,-len,dz],n:[sin(m),0,cos(m)],min:Math.max(-.05,hyp(dx,dz)/L*.45),legs:true,k:46,d:5.5,gr:9,cone:.35},o))};
/* a point on a lofted body: angle, height, stand-off */
const on=(R,q,y,out=0)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;const p=R[i],n=R[i+1],u=clamp((y-p[0])/(n[0]-p[0]),0,1);return[sin(q)*(lerp(p[1],n[1],u)+out)+lerp(p[3]||0,n[3]||0,u),y,cos(q)*(lerp(p[2]??p[1],n[2]??n[1],u)+out)+lerp(p[4]||0,n[4]||0,u)]};
/* one stroke of the brush: thick in the middle, dry at the ends */
const stroke=(p,r,c,x)=>a(tube(p,Array.isArray(r)?r:[r*.35,r,r*.9,r*.15],6,p.length*4),c,0,1,0,Object.assign({grad:0},x));
const tuft=(p,r,c,c2,x)=>a(tube(p,[[r,r*.6],[r*1.15,r*.7],[r*.8,r*.5],[.004,.004]],6,9),c,0,1,0,Object.assign({c2,grad:.12},x));
/* human face, drawn with strokes: lids, brows and a small nose. e: how far the lids are open */
const mien=o=>{const y=.2,s=o.skin,e=o.open??1,w=o.w||1,zf=o.zf||0,ln=o.line||"#1d1214";return[
  a(rod(.066*(o.neck||1),.074*(o.neck||1),.17,10),s,[0,-.035,0],1,0,{c2:o.skin2}),
  a(loft([[-.205,.045*(o.jaw||1),.05,0,.085],[-.175,.1*(o.jaw||1),.1,0,.06],[-.1,.155*lerp(1,o.jaw||1,.6),.158,0,.022],[0,.186,.19,0,0],[.09,.192,.2,0,-.012],[.17,.162,.172,0,-.015],[.225,.09,.1,0,-.014],[.243,.02,.02,0,-.014]],16,2.15),s,[0,y,0],[w,1,1],0,{grad:.1,c2:o.skin2,fill:2}),
  ...both([a(ball,o.white||"#f8f1e2",[.079*w,y+.004,.166+zf],[.043,.034*(.55+.45*e),.02],[0,.36,-.05],{grad:0}),a(ball,o.iris||"#5a3a22",[.076*w,y+.004,.1795+zf],[.022,.029*(.6+.4*e),.012],[0,.34,0],{grad:0,glow:o.eyeGlow||0}),a(ball,"#120c0c",[.075*w,y+.003,.1865+zf],[.0115,.0165,.009],[0,.34,0],{grad:0}),a(dot,"#ffffff",[.085*w,y+.017,.1935+zf],.0075,0,{glow:.8,grad:0}),
    a(ball,s,[.08*w,y+.044-.022*(1-e),.163+zf],[.05,.024,.026],[0,.36,o.lidTilt||-.08],{grad:0,fill:1.8}),stroke([[.034*w,y+.012,.186+zf],[.062*w,y+.034*(.5+.5*e),.1905+zf],[.1*w,y+.03*(.5+.5*e),.174+zf],[.134*w,y+(o.tail??.004),.143+zf]],.0095,ln),
    stroke([[.03*w,y+.066+(o.b0||0),.19+zf],[.075*w,y+.09+(o.b1||0),.184+zf],[.118*w,y+.082+(o.b2||0),.158+zf],[.15*w,y+.058+(o.b3||0),.12+zf]],o.browR||.013,o.brow||ln),
    a(ball,s,[.193*w,y-.012,-.012],[.024,.052,.036],[0,-.2,-.12],{c2:o.skin2}),a(ball,o.blush||"#dd8f78",[.112*w,y-.062,.139+zf],[.036,.02,.014],[0,.62,0],{grad:0,fill:1.6})]),
  a(loft([[-.032,.026,.014],[-.012,.022,.026],[.03,.013,.018],[.06,.008,.006]],8),s,[0,y-.036,.19+zf],[o.nose||1,1,o.nose||1],[-.12,0,0],{grad:.1,fill:1.7}),
  ...(o.mouth===false?[]:[stroke([[-.038,y-.112,.166+zf],[-.012,y-.118,.179+zf],[.012,y-.118,.179+zf],[.038,y-.11,.166+zf]],[.002,.0065,.0065,.002],o.lip||"#8e3f38"),a(ball,o.lip||"#b8695a",[0,y-.127,.171+zf],[.02,.008,.01],0,{grad:0,fill:1.5})])]};
/* habits: a hero who has stood still for a while does something of his own. Keys start and end in the base pose */
const habit=(P,t,rig,wait,list)=>{
  if(rig.show)return;const dt=clamp(t-(rig.ht??t),0,.05),e=rig.ent;rig.ht=t;if(!rig.hab){const b=Float32Array.from(P);rig.hab=list.map(h=>compile(b,h,(rig.D.rig.hip||.8)/.8));rig.hb=new Float32Array(NC);rig.hw=0;rig.still=0}
  rig.still=e&&(e.moving>.25||e.alive===false||e.cast)?0:rig.still+dt;
  let c=rig.still-wait,on=null;if(c>0){let all=0;for(const h of rig.hab)all+=h.d+h.gap;c%=all;for(const h of rig.hab){if(c<h.d){on=h;break}c-=h.d;if(c<h.gap)break;c-=h.gap}}
  if(on){rig.hl=on;evalKeys(on,c/on.d,rig.hb);if(on.fn)on.fn(rig.hb,c/on.d,t,rig)}
  rig.hw=on?Math.min(1,rig.hw+dt*6):Math.max(0,rig.hw-dt*7);if(rig.hw>0){const w=smooth(rig.hw);for(let i=0;i<NC;i++)P[i]=lerp(P[i],rig.hb[i],w)}
};
/* every hero may add his own words to the model, and a new move ends a habit */
make=(mk=>id=>{const m=mk(id),D=DEF[id],p=m.play;m.play=(n,o)=>{if(n!=="run")m.rig.still=0;p(n,o)};if(D.api)D.api(m,m.rig);return m})(make);

/* ---------------- Sun Wukong, the Monkey King ---------------- */
{const C={fur:"#b2572b",fur2:"#672a18",tip:"#e59a55",face:"#f3d3a6",face2:"#c08a62",soot:"#50282a",eye:"#ffb62e",coat:"#e0a63a",coat2:"#9c6320",lin:"#f3e6c6",lin2:"#c2ab7c",ind:"#3a5680",ind2:"#1d2c4a",hide:"#f4c668",hide2:"#cf8a34",strp:"#2a1512",iron:"#33343d",iron2:"#1b1c23",gold:"#ffc845",gold2:"#c47d1e",stw:"#d6bc7e",stw2:"#927640",skin:"#7c4434",skin2:"#4c241d"};
const TOR=[[-.05,.13,.112],[.07,.15,.122],[.19,.18,.135],[.29,.176,.125],[.36,.1,.086],[.4,.055,.055]],HEAD=[[.0,.06,.07,0,-.02],[.06,.14,.13,0,-.02],[.15,.192,.172,0,-.02],[.27,.202,.192,0,-.02],[.37,.165,.17,0,-.025],[.435,.085,.1,0,-.035],[.45,.02,.02,0,-.035]];
const FRONT=1.12,BACK=.74;   /* staff on both sides of the hand */
DEF.monk={flipX:40,color:"#ffb845",tip:[(rig,P)=>FRONT*Math.max(rig.sk||1,1+P[39])+.05,.1],ink:"#1f100c",rimCol:"#ffe9c2",rim:.4,
 rig:{hip:.7,hipW:.1,thigh:.34,shin:.33,ankle:.075,chest:.11,shX:.195,shY:.31,ua:.32,fa:.31,neck:.385,neckZ:.05},
 build({add,face,pair,cloth,group,rig,B}){
  B.pivot.rotation.order="YXZ";
  add("hips","hips",()=>[a(loft([[-.16,.16,.15],[-.05,.16,.145],[.1,.13,.11]],12),C.ind,0,1,0,{c2:C.ind2}),
    a(loft([[-.045,.215,.195],[.0,.196,.178],[.06,.162,.146],[.14,.142,.126]],14),C.coat,0,1,0,{c2:C.coat2}),a(loft([[.035,.176,.16],[.06,.185,.168],[.1,.172,.154],[.115,.16,.143]],14),C.ind,0,1,[0,0,-.05],{c2:C.ind2}),a(ball,C.ind,[.1,.065,.14],[.05,.042,.036],[0,.5,.3],{c2:C.ind2})]);
  /* short kilt of tiger hide: three tongues of it, black stripes, ragged edge */
  const rag=n=>u=>.045*Math.abs(sin(u*PI*n))-.01;
  for(const[n,m,w,r1,len]of[["L",.72,.78,.285,.27],["R",-.86,.72,.28,.29],["B",PI,.95,.3,.32]]){
    const s=hang(cloth,"hips",m,.175,r1,len,-.005,{ex:1.04,k:50,d:5}),f=skirt(m-w,m+w,.175,r1,len,1.04,rag(n==="B"?3:2));
    add(s,"kilt"+n,()=>[a(lay("wkK"+n,f,8,5,.026),C.hide,0,1,0,{c2:C.hide2,grad:.12}),...[.2,.47,.74].flatMap((v,i)=>[a(wedge("wkS"+n+i,f,[0,v],[.4+.07*(i%2),v+.09],.1,.038),C.strp),a(wedge("wkT"+n+i,f,[1,v+.08],[.56-.06*(i%2),v+.12],.1,.038),C.strp)]),a(wedge("wkU"+n,f,[.5,.32],[.5,.62],.1,.036),C.strp)])}
  for(const s of[0,1]){const e=cloth("hips",[.1+s*.03,.05,.16],.26+s*.07,{axis:[.05+s*.1,-1,.12],n:[.3,0,1],min:.05,legs:true,k:16,d:3,g:11,wob:1});add(e,"sash"+s,()=>[a(sheet("wkSash"+s,(u,v)=>[(u-.5)*lerp(.05,.085,v)+.03*s*v,-v*(.26+s*.07)+(u-.5)*.05*v,.012*sin(v*7+s)],2,5,.017),C.ind,0,1,0,{c2:C.ind2})])}
  add("chest","chest",()=>{const patch=(q,y,w,h,c,r)=>{const p=on(TOR,q,y,.012);return[a(slab(w,h,.018,.006),c,p,1,yxz(-.1,q,r),{grad:.1}),...[[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1]].map(([i,j])=>a(dot,C.lin,[p[0]+cos(q)*i*w*.42,p[1]+j*h*.42,p[2]-sin(q)*i*w*.42+.004*cos(q)],[.007,.007,.012],[0,q,0],{grad:0}))]};return[
    a(loft(TOR,16,2.15),C.coat,0,1,0,{c2:C.coat2}),
    /* the coat never closes: fur in the opening, plain linen edge */
    a(sheet("wkV",(u,v)=>{const y=.375-v*.25,x=(u-.5)*(.17*(1-v*.95)),g=on(TOR,0,y,.008);return[x-.004-v*.02,y,g[2]-x*x*1.6]},4,5,.022),C.fur,0,1,0,{c2:C.tip,grad:0}),...[.34,.29,.24,.19].map((y,i)=>tuft([[(i%2?.02:-.02),y,.115+i*.006],[(i%2?.026:-.03),y-.02,.142+i*.005],[(i%2?.014:-.018),y-.055,.146+i*.004]],.018,C.tip,C.fur)),
    a(tube([on(TOR,.9,.375,.03),on(TOR,.62,.33,.018),on(TOR,.3,.2,.016),on(TOR,-.1,.09,.016),on(TOR,-.6,-.03,.018)],[[.013,.026]],6,16),C.lin,0,1,0,{c2:C.lin2,grad:.05}),a(tube([on(TOR,-.9,.375,.03),on(TOR,-.62,.33,.018),on(TOR,-.32,.21,.015),on(TOR,-.14,.13,.012)],[[.012,.024]],6,12),C.lin,0,1,0,{c2:C.lin2,grad:.05}),a(tube([on(TOR,.9,.375,.03),[.05,.41,-.07],[-.05,.41,-.07],on(TOR,-.9,.375,.03)],[[.024,.014]],6,14),C.lin,0,1,0,{c2:C.lin2}),
    ...patch(.95,.13,.085,.08,C.ind,.12),...patch(PI-.35,.2,.13,.1,C.ind,-.15),...patch(PI+.5,.06,.09,.09,"#8a4a2c",.2),...patch(-.78,.06,.06,.065,C.lin2,-.2)]});
  pair("u",()=>[a(loft([[.06,.03],[.04,.075],[-.03,.092],[-.16,.088],[-.23,.094]],12),C.coat,0,1,0,{c2:C.coat2}),a(ring(.088,.021,14,6),C.lin,[0,-.232,0],1,[PI/2+.08,0,0],{c2:C.lin2}),a(rod(.05,.06,.12,8),C.fur,[0,-.27,0],1,0,{c2:C.fur2})],()=>[a(slab(.09,.085,.016,.006),C.ind,[.01,-.07,.086],1,[.05,.1,.15],{grad:.1}),...[-1,1].flatMap(i=>[-1,1].map(j=>a(dot,C.lin,[.01+i*.037,-.07+j*.034,.096],.007)))]);
  /* long forearms, fur standing off the elbow */
  pair("f",()=>[a(loft([[.035,.045],[-.04,.068,.07],[-.13,.066,.068],[-.24,.047,.049],[-.28,.043]],10),C.fur,0,1,0,{c2:C.fur2,grad:.1}),...[[-.01,.09],[-.07,.085],[-.13,.075]].map(([y,o])=>tuft([[.02,y,-.045],[.03,y+.02,-.045-o*.55],[.03,y+.055,-.05-o]],.026,C.fur,C.fur2)),...[-.225,-.25].map(y=>a(ring(.052,.011,12,5),C.lin2,[0,y,0],1,[PI/2,0,0])),...fist(-.315,C.skin,1.18)]);
  pair("t",()=>[a(loft([[.05,.08],[-.08,.106],[-.2,.1],[-.3,.075],[-.345,.066]],11),C.ind,0,1,0,{c2:C.ind2})]);
  pair("s",()=>[a(loft([[.04,.07],[-.03,.084],[-.1,.08],[-.14,.06]],11),C.ind,0,1,0,{c2:C.ind2}),a(loft([[-.1,.06],[-.18,.058],[-.3,.046],[-.33,.046]],10),C.lin,0,1,0,{c2:C.lin2}),...[-.13,-.17,-.21,-.25,-.29].map((y,i)=>a(ring(.061-i*.0028,.008,12,4),C.lin2,[0,y,0],1,[PI/2+(i%2?.18:-.18),0,0],{grad:0}))]);
  pair("o",()=>straw(C.skin,C.stw,C.stw2,1.02));
  /* tail: four joints that lag behind each other */
  let par="hips",at=[0,-.02,-.15];[[.2,-.55,-1,.04],[.2,-.1,-1,.038],[.2,.75,-.75,.036],[.19,1,.15,.034],[.15,.45,.95,.026]].forEach(([L,y,z,r],i)=>{const s=cloth(par,at,L,{axis:[0,y,z],k:[90,70,60,52,46][i],d:5.2,g:1.2,cone:.2,wob:i*1.6}),n=hyp(y,z),e=[0,y/n*L,z/n*L];add(s,"tail"+i,()=>[a(tube([[0,0,0],[0,e[1]*.5,e[2]*.5],e],i===4?[r,r*1.1,.008]:[r,r*1.02,r*.96],8,6),i===4?C.tip:C.fur,0,1,0,{grad:.15,c2:C.fur}),a(ball,C.fur,[0,0,0],r*1.02)]);par=s;at=e});
  face("head","head",HEADS.monk);
  /* the staff: one bar of black iron between two gold ends. Every piece sits on its own node, so it can grow */
  const st=rig.extra.st=group("W"),bar=rig.extra.bar=group(st),e1=rig.extra.end=group(st),e2=rig.extra.butt=group(st);
  add(bar,"bar",()=>[a(rod(.031,.031,1,9),C.iron,[0,.5,0],1,0,{c2:C.iron2,grad:.1,fill:1.7}),...[.2,.8].map(y=>a(rod(.0335,.0335,.004,9),C.gold,[0,y,0],1,0,{glow:.2}))],{tip:true});
  const end=()=>[a(loft([[-.16,.034],[-.145,.046],[-.12,.048],[-.11,.04],[0,.043],[.035,.05],[.06,.048],[.075,.03]],12),C.gold,0,1,0,{glow:.28,c2:C.gold2,grad:.1}),...[-.085,-.06,-.035].map(y=>a(ring(.0425,.0055,12,4),C.gold2,[0,y,0],1,[PI/2,0,0],{grad:0}))];
  add(e1,"end",end,{tip:true});add(e2,"end",end,{tip:true});e2.rotation.x=PI;rig.ext=1;rig.sk=1;
 },
 api(m,rig){m.setStaff=k=>{rig.ext=clamp(k||1,.4,4)}},
 /* x: 0 staff growth, 1 whole-body flip (turns), 2 standing on the planted staff */
 show:{c:[.06,-.08,.02],h:[.06,-.12,0],p:[0,-.05,-.01],n:[-.1,.1,.06]},
 base:{R:[-1.12,-.47,.5],W:[-2.5,.56,0],eR:.15,L:[.95,-.5,.5],eL:.3,c:[.16,-.14,.03],h:[.14,-.2,0],n:[-.3,.3,.08],p:[0,-.1,-.02],fR:[-.2,0,-.15,0,-.6],fL:[.17,0,.15,0,.2]},
 run:{R:[-1.75,-.3,.5],W:[-2.95,.16,0],L:[1.25,-.4,.5],n:[-.1,.05,0],c:[.12,0,0],eL:.2,p:[0,-.12,0]},
 gait:{T:.36,lean:.42,bob:.055,lift:.36,twist:.3,stride:1.2,sw:[.3,.04,1.0,.12],roll:.07},
 idle(P,t,rig){P[13]+=sin(t*.9)*.1+.12*Math.max(0,sin(t*2.7))*Math.max(0,sin(t*.37));P[14]+=sin(t*1.15)*.05;P[24]+=sin(t*1.9)*.04;P[4]+=Math.abs(sin(t*3.1))*.012;
  habit(P,t,rig,3.2,[
   /* scratch the ribs, look about */
   {d:2.4,gap:1.6,k:[[0,"s",{}],[.16,"s",{L:[.75,-.2,.24],eL:1.3,c:[.2,-.25,.16],n:[-.1,.65,.2],p:[-.03,-.13,-.02]}],[.72,"s",{L:[.72,-.18,.24],n:[-.2,-.35,-.1]}],[.86,"s",{L:[1,-.4,.5],eL:.3,c:[.16,-.14,.03]}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.14&&k<.74){const s=sin(t*34);P[20]+=s*.035;P[21]+=cos(t*34)*.012;P[11]+=s*.02}}},
   /* plant the staff, hop on top, squat there and watch the road, tail for balance */
   {d:7.5,gap:3.4,k:[[0,"s",{}],[.05,"o",{p:[0,-.3,0],h:[.3,0,0],c:[.3,0,0],R:[-.3,-.1,.42],W:[0,1.5,0],L:[.9,-.4,.5],x:[-.2,0,0]}],[.12,"o",{lift:1.3,x:[-.38,0,1],p:[0,-.18,-.02],R:[-.7,-.1,.5],fR:[-.09,.1,-.02,.5,-.5],fL:[.09,.12,.02,.4,.5],c:[.1,0,0],n:[.2,0,0]}],[.165,"i",{lift:1.14,p:[0,-.4,-.06],fR:[-.035,0,.02,.25,-.75],fL:[.035,0,.02,.25,.75],h:[.32,0,0],c:[.42,0,0],n:[-.62,0,0],R:[-.08,-.5,.34],eR:.4,L:[.25,.02,.3],eL:.5}],[.2,"b",{p:[0,-.36,-.06]}],[.45,"s",{n:[-.5,.7,.1],L:[.32,.06,.29],c:[.42,.12,0]}],[.62,"s",{n:[-.55,-.6,-.1],c:[.42,-.1,0]}],[.8,"s",{n:[-.4,.1,.1],c:[.44,0,0]}],[.86,"o",{lift:1.4,p:[0,-.12,0],fR:[-.13,.05,-.03,.7,-.3],fL:[.13,.12,.04,.5,.3],L:[1.3,-.05,.55],c:[.1,0,0],x:[-.38,0,.6]}],[.92,"i",{lift:0,x:[-.1,0,0],p:[0,-.32,0],fR:[-.2,0,-.1,0,-.5],fL:[.18,0,.12,0,.3],R:[-.8,-.3,.5],W:[-1.2,1.1,0],c:[.35,0,0]}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.16&&k<.84){P[8]+=sin(t*2.1)*.06;P[11]-=sin(t*2.1-.5)*.07;P[20]+=k<.8?Math.max(0,sin(t*1.3))*.02*sin(t*30):0}}}])},
 pose:{carry:{R:[-1.75,-.2,.5],W:[-2.9,.1,0],g:0,L:[.5,-.15,.5],c:[.1,-.1,0]},up:{R:[-.55,.42,.42],W:[-.1,1.45,0],L:[.35,-.02,.42],eR:.5,eL:.7,c:[-.12,0,0],n:[.05,0,0]},fwd:{R:[-.9,-.15,.46],W:[-2.2,.6,0],g:0,L:[.05,.06,.62],eL:.4,c:[.2,-.4,0],n:[-.14,.35,0]},
  wide:{R:[-.35,-.02,.56],W:[-1.1,.02,0],g:1,gz:-.35,eR:.6,eL:.6},back:{R:[-1.9,.15,.5],W:[-1.5,.4,0],g:0,L:[.3,.02,.54],eR:.5,c:[-.05,-.6,0],n:[0,.55,0]},over:{R:[-.2,.48,.38],W:[.1,2.35,0],g:1,gz:-.3,eR:.7,eL:.6,c:[-.36,0,0],n:[.2,0,0],x:[.5]},down:{R:[-.08,-.2,.6],W:[0,-.4,0],g:1,gz:-.3,c:[.5,.05,0],n:[-.4,0,0],x:[.9]},win:{R:[-.75,.46,.44],W:[.5,1.4,0],g:0,L:[1.35,.3,.52],eR:.5,eL:.6,c:[-.12,.05,0],n:[-.1,0,.12],x:[.2]}},
 moves:{
  /* 1: long arm, whip from over the shoulder */
  attack1:{k:[[.2,"O",{R:[-1.35,.36,.46],W:[-2.2,.95,0],g:0,L:[.35,-.02,.55],eR:.5,c:[-.14,-.6,.08],h:[.02,-.35,0],n:[.05,.72,0],p:[-.02,-.08,-.12],...STEP_L}],[.35,"I",{R:[-.06,-.08,.63],W:[.08,-.12,0],L:[2,-.25,.5],c:[.34,.38,0],h:[.2,.25,0],n:[-.3,-.42,0],p:[.02,-.2,.24],sq:.05}],[.45,"l",{p:[.02,-.205,.25],W:[.12,-.15,0],sq:0}],[.66,"o",{R:[.55,-.42,.52],W:[1.15,-.4,0],c:[.42,.72,0],n:[-.35,-.6,0]}],[1,"s",{R:[.3,-.45,.5],W:[1.35,0,0],c:[.24,.42,0],n:[-.25,-.3,0],p:[.01,-.14,.14]}]]},
  /* 2: turns his back for a blink and comes round with the other end of the arc */
  attack2:{sd:.2,k:[[.12,"O",{turn:.55,R:[.4,-.18,.46],W:[1.75,.02,0],g:1,gz:-.34,eL:.6,c:[.16,.6,0],h:[.1,.3,0],n:[-.1,-.5,0],p:[.02,-.2,-.04],sq:-.05,...STEP_R}],[.35,"i",{turn:-TAU,R:[-.45,-.04,.6],W:[-.22,.02,0],gz:-.3,g:0,L:[1.6,-.1,.56],eR:.5,c:[.22,-.32,0],h:[.1,-.2,0],n:[-.18,.35,0],p:[-.02,-.18,.2],sq:.05,fR:[-.17,0,.38,0,-.1],fL:[.2,0,-.36,.6,.25]}],[.45,"l",{W:[-.32,.02,0],sq:0}],[.66,"o",{R:[-1.25,.02,.58],W:[-1.75,.12,0],c:[.16,-.75,0],n:[-.12,.75,0]}],[1,"s",{R:[-1.2,-.12,.52],W:[-2,.3,0],c:[.16,-.4,0],n:[-.2,.45,0],p:[-.01,-.14,.12]}]]},
  /* 3: up, the staff stretches at the top of the jump, down with all of it */
  attack3:{glow:.5,k:[[.13,"O",{R:[-1.2,-.3,.46],W:[-2.5,-.05,0],g:0,L:[.5,-.2,.5],c:[.35,-.3,0],h:[.35,-.1,0],n:[-.45,.2,0],p:[0,-.34,-.06],sq:-.13,x:[-.1],...STEP_L}],[.34,"O",{lift:.8,R:[-.25,.52,.36],W:[-.1,2.75,0],g:1,gz:-.28,eR:.7,eL:.7,c:[-.5,0,0],h:[-.3,0,0],n:[.45,0,0],p:[0,.02,-.04],sq:.12,x:[.75],fR:[-.13,.2,-.42,1.1,0],fL:[.13,.36,-.18,.8,0]}],[.43,"I",{lift:.05,R:[-.06,-.16,.6],W:[0,-.32,0],c:[.62,0,0],h:[.38,0,0],n:[-.55,0,0],p:[0,-.34,.16],sq:-.14,x:[1.3],...WIDE,fL:[.24,0,.3,0,.3]}],[.55,"l",{sq:-.1,p:[0,-.345,.17]}],[.63,"b",{sq:.02,W:[0,-.24,0]}],[.82,"s",{R:[-.3,-.3,.56],W:[-.1,.05,0],x:[.1],c:[.36,.1,0],h:[.25,0,0],n:[-.4,0,0],p:[0,-.24,.1]}],[1,"s",{x:[0],g:.3,c:[.24,.05,0],p:[0,-.16,.06]}]]},
  /* cloud somersault */
  dash:{legs:1,out:.2,k:[[.12,"O",{R:[-1.4,-.15,.42],W:[-2.6,.2,0],g:0,L:[.6,-.2,.4],c:[.5,0,0],h:[.4,0,0],n:[.3,0,0],p:[0,-.16,.02],lift:.24,sq:.06,x:[-.3,0],...TUCK}],[.8,"l",{lift:.36,x:[-.3,1],c:[.62,0,0]}],[1,"o",{lift:0,x:[0,1],c:[.2,0,0],h:[.15,0,0],n:[-.25,0,0],p:[0,-.24,0],sq:-.09,fR:[-.18,0,-.22,.4,-.2],fL:[.18,0,.28,0,.15]}]]},
  leap:{legs:1,k:[[.12,"O",{R:[-1.4,-.35,.46],W:[-2.5,.1,0],c:[.4,0,0],h:[.35,0,0],n:[-.4,0,0],p:[0,-.32,0],sq:-.13,x:[0,0]}],[.55,"o",{lift:1.35,R:[-.4,.4,.4],W:[-.3,2.3,0],g:1,gz:-.3,c:[.25,0,0],h:[.2,0,0],p:[0,-.05,0],sq:.08,x:[.3,1],...TUCK}],[.78,"I",{lift:0,R:[-.06,-.16,.6],W:[0,-.36,0],c:[.55,0,0],h:[.4,0,0],n:[-.5,0,0],p:[0,-.32,.1],sq:-.2,x:[1.1,1],...STEP_L}],[.9,"b",{sq:.02,p:[0,-.26,.08],x:[.4,1]}],[1,"s",{x:[0,1]}]]},
  /* staff stood on its end and ordered to grow: for the falling pillar */
  slam:{legs:.8,glow:.6,k:[[.26,"O",{R:[-.12,.5,.4],W:[0,1.52,0],g:1,gz:-.34,eR:.7,eL:.7,c:[-.3,0,0],h:[-.12,0,0],n:[-.15,0,0],p:[0,.03,-.04],lift:.2,sq:.08,x:[1.2],...STEP_L}],[.42,"I",{R:[-.05,-.16,.58],W:[0,-.4,0],c:[.6,0,0],h:[.4,0,0],n:[-.5,0,0],p:[0,-.34,.12],lift:0,sq:-.16,x:[1.6]}],[.56,"l",{sq:-.12}],[.7,"b",{sq:.02,x:[.6]}],[1,"s",{x:[0]}]]},
  /* pluck a hair from the cheek and blow it off the palm */
  throw:{k:[[.22,"O",{L:[.32,.1,.27],eL:1.1,R:[-1.2,-.35,.5],W:[-2.4,.5,0],c:[.02,-.3,0],n:[.1,.1,.12],p:[0,-.08,-.08],...STEP_L}],[.42,"I",{L:[.1,.12,.52],eL:.6,c:[.24,.2,0],h:[.12,.1,0],n:[-.18,-.15,0],p:[0,-.14,.16],sq:.03}],[.6,"o",{L:[.7,.1,.6],c:[.2,.35,0],sq:0}],REST]},
  pluck:{k:[[.22,"O",{L:[.32,.1,.27],eL:1.1,c:[.02,-.3,0],n:[.1,.1,.12]}],[.45,"I",{L:[.1,.12,.52],eL:.6,c:[.24,.2,0],n:[-.18,-.15,0]}],[.65,"o",{L:[.7,.1,.6]}],REST]},
  spin:{at:.1,sd:9,legs:.35,d:.5,k:[[0,"s",{R:[-.2,-.02,.58],W:[-.5,.02,0],g:1,gz:-.35,eR:.6,eL:.6,turn:0,c:[.1,0,0],p:[0,-.2,0],x:[.35],...WIDE}],[1,"l",{turn:TAU}]],fn(P,k){P[9]+=sin(k*TAU)*.08;P[8]+=cos(k*TAU)*.08}},
  /* staff whirled in front like a wheel */
  channel:{loop:true,d:.34,glow:.9,k:[[0,"s",{R:[-.12,.02,.52],W:[-1.57,0,0],eR:.6,g:0,L:[1.2,-.1,.5],eL:.5,c:[.1,-.12,0],n:[-.12,.12,0],p:[0,-.16,.06],...STEP_L}],[1,"l",{W:[-1.57,TAU,0]}]],fn(P,k,t){P[10]+=sin(t*18)*.04}}
 },
 sockets:{weapon:["end",[0,0,.02]],hand:["V",[0,0,.05]]},
 spring(rig,P,dt){
  const X=rig.extra,e=rig.ent,ask=e&&e.vars&&e.vars.staff||0,own=1+P[39],k=P[39]<-.02?own:Math.max(rig.ext,ask,own),pv=rig.B.pivot;
  rig.sk=dt>0?damp(rig.sk,k,k>rig.sk?70:18,dt):rig.sk;const s=rig.sk,f=FRONT*s,b=BACK*(s<1?s:1+(s-1)*.12),fat=1+Math.max(0,s-1)*.34;
  X.bar.position.z=-b;X.bar.scale.set(fat,fat,f+b);X.end.position.z=f;X.butt.position.z=-b;X.end.scale.setScalar(fat);X.butt.scale.setScalar(fat);
  /* somersault around the hips */
  if(Math.abs(P[40])>1e-4){const q=P[40]*TAU,c=.55,y=c*(1-cos(q)),z=-c*sin(q),w=pv.rotation.y;pv.rotation.x=q;pv.position.x=sin(w)*z;pv.position.z=cos(w)*z;pv.position.y+=y}
  /* planted: the staff leaves the hand and stands under the feet */
  const m=clamp(P[41],0,1),W=rig.B.W,st=X.st;rig.root.updateMatrixWorld(true);
  if(m>0){worldQ(W,_q);worldQ(pv,_p);st.quaternion.setFromEuler(_eu.set(-PI/2,0,0,"XYZ")).premultiply(_p).premultiply(_q.invert());st.quaternion.slerp(_p.identity(),1-m);
   _v.set(0,-P[0]+b-.03,.02).applyMatrix4(pv.matrixWorld);W.worldToLocal(_v);st.position.copy(_v).multiplyScalar(m)}else if(st.position.lengthSq()>0||st.quaternion.w<1){st.position.set(0,0,0);st.quaternion.identity()}
  st.updateMatrixWorld(true)
 }
}}

/* ---------------- Zhu Bajie, once Marshal of the Heavenly River ---------------- */
{const C={skin:"#cb9788",skin2:"#80524c",belly:"#dba795",belly2:"#a0695f",snout:"#e39b90",plum:"#8c3f72",plum2:"#451c40",lin:"#ecc67c",lin2:"#a97a3c",sash:"#2b4378",sash2:"#172446",star:"#e8f2ff",trou:"#59616f",trou2:"#343944",bris:"#2c2228",tusk:"#fbf0d2",wood:"#8a5a36",wood2:"#54321f",iron:"#454b57",iron2:"#262a33",jade:"#d5f2e4",jade2:"#7fb8a8",gold:"#eab344",cloth:"#efe3c4",cloth2:"#b99f73",chk:"#3f8791",bun:"#fff6e4",stw:"#cdb06e",stw2:"#8a6c38",leaf:"#6d9a4c"};
const TOR=[[-.08,.27,.23],[.06,.315,.25],[.2,.33,.245],[.33,.295,.21],[.42,.19,.15],[.47,.1,.1]];
DEF.warrior={color:"#ff9ec4",tip:[1.12,.2],ink:"#1c1018",rimCol:"#ffe2d2",rim:.4,
 rig:{hip:.64,hipW:.165,thigh:.3,shin:.29,ankle:.085,chest:.13,shX:.33,shY:.35,ua:.3,fa:.28,neck:.43,neckZ:.09},
 build({add,face,pair,cloth,group,rig}){
  add("hips","hips",()=>[a(loft([[-.17,.25,.22],[-.04,.3,.255],[.08,.3,.25],[.16,.27,.22]],14,2.2),C.trou,0,1,0,{c2:C.trou2}),
    /* what is left of his rank: a sash cut from the river of stars */
    a(loft([[-.03,.312,.27],[.02,.325,.285],[.075,.318,.275]],20,2.2),C.sash,0,1,[.1,0,.04],{c2:C.sash2}),...around(17,(x,z,q,i)=>a(dot,C.star,[x*.333,.02+(i*37%5-2)*.011-z*.03,z*.293],[.011+(i%3)*.004,.011+(i%3)*.004,.007],[0,q,0],{glow:1.1,grad:0})),a(ball,C.sash,[-.23,.0,.2],[.075,.065,.055],[0,-.7,0],{c2:C.sash2})]);
  for(const s of[0,1]){const e=cloth("hips",[-.24-s*.03,-.03,.21],.36+s*.07,{axis:[-.12-s*.08,-1,.14],n:[-.5,0,1],min:.05,legs:true,k:18,d:3,g:11,wob:1});add(e,"sash"+s,()=>{const f=(u,v)=>[(u-.5)*lerp(.07,.12,v)-.03*s*v,-v*(.36+s*.07)+(u-.5)*.06*v,.014*sin(v*6+s)];return[a(sheet("bjSash"+s,f,2,6,.02),C.sash,0,1,0,{c2:C.sash2}),...[[.3,.3],[.7,.5],[.35,.68],[.6,.86]].map(([u,v])=>{const p=f(u,v);return a(dot,C.star,[p[0],p[1],p[2]+.012],[.011,.011,.007],0,{glow:1.1,grad:0})})]})}
  /* open robe: shoulders and back on the chest, long tails below */
  const shell=(u,v)=>{const g=lerp(.5,1.02,Math.pow(v,.8)),q=lerp(g,TAU-g,u),y=lerp(.405,-.1,v);return on(TOR,q,y,.028+.02*v)};
  add("chest","chest",()=>[a(loft(TOR,16,2.25),C.skin,0,1,0,{c2:C.skin2}),...both([a(ball,C.belly,[.135,.215,.19],[.115,.095,.075],[0,.3,0],{c2:C.belly2,grad:.1})]),a(lay("bjRobe",shell,18,6,.034),C.plum,0,1,0,{c2:C.plum2,grad:.12}),
    a(lay("bjEdgeL",shell,2,7,.052,0,.035),C.lin,0,1,0,{c2:C.lin2,grad:.05}),a(lay("bjEdgeR",shell,2,7,.052,.965,1),C.lin,0,1,0,{c2:C.lin2,grad:.05}),a(tube([[.17,.385,.12],[.17,.45,.0],[.0,.47,-.115],[-.17,.45,.0],[-.17,.385,.12]],[[.035,.024]],7,16),C.lin,0,1,0,{c2:C.lin2}),
    /* the strap of his lunch */
    a(tube([on(TOR,.9,.36,.075),on(TOR,.45,.24,.06),on(TOR,0,.17,.045),on(TOR,-.5,.09,.06),on(TOR,-1.2,.02,.08)],[[.034,.013]],6,16),C.cloth,0,1,0,{c2:C.cloth2,grad:.05}),a(tube([on(TOR,.9,.36,.075),[.17,.45,-.08],on(TOR,PI-.4,.3,.09)],[[.034,.013]],6,10),C.cloth,0,1,0,{c2:C.cloth2,grad:.05})]);
  /* the belly has its own opinion about stopping */
  const bl=rig.extra.belly=cloth("chest",[0,.0,.03],.32,{axis:[0,-.12,1],k:190,d:6.5,g:5,cone:.9});
  add(bl,"belly",()=>[a(loft([[-.3,.09,.07,0,.09],[-.25,.2,.16,0,.1],[-.12,.3,.25,0,.09],[.03,.322,.265,0,.075],[.15,.285,.21,0,.06],[.24,.2,.13,0,.05],[.28,.08,.06,0,.05]],18,2.05),C.belly,0,1,0,{c2:C.belly2,grad:.12,fill:1.4}),a(ball,"#8a5148",[0,-.045,.338],[.024,.019,.012],0,{grad:0}),stroke([[-.035,-.025,.338],[0,-.017,.343],[.035,-.025,.338]],.007,"#a0675c")]);
  for(const[n,m,w,len]of[["B",PI,1.0,.46],["L",1.62,.5,.44],["R",-1.62,.5,.44]]){const s=hang(cloth,"hips",m,.29,.43,len,.05,{ex:1.12,k:38,d:4.4}),f=skirt(m-w,m+w,.29,.43,len,1.12,u=>.05*sin(u*PI));add(s,"tail"+n,()=>[a(lay("bjT"+n,f,8,5,.03),C.plum,0,1,0,{c2:C.plum2,grad:.15}),a(lay("bjTh"+n,f,8,1,.046,0,1,.9,1),C.lin,0,1,0,{c2:C.lin2,grad:.05})])}
  /* lunch: a cloth bundle of steamed buns, one already missing */
  const bu=cloth("chest",[-.05,.32,-.27],.24,{axis:[0,-1,-.42],n:[0,0,-1],min:.3,k:60,d:4.4,g:9});
  add(bu,"lunch",()=>[a(ball,C.cloth,[0,-.15,-.09],[.215,.17,.155],0,{c2:C.cloth2}),...around(6,(x,z,q)=>a(tube([[x*.05,-.01,z*.05-.075],[x*.155,-.075,z*.115-.085],[x*.215,-.165,z*.155-.09]],[[.016,.007]],5,8),C.chk,0,1,0,{grad:0})),a(ball,C.cloth,[0,.01,-.08],[.055,.05,.05]),...both([tuft([[.02,.02,-.08],[.09,.07,-.08],[.15,.055,-.085],[.19,.0,-.09]],.045,C.cloth,C.cloth2)]),...[[.09,.015,-.16,.07],[-.075,.02,-.165,.068],[.01,.045,-.19,.062]].map(([x,y,z,r])=>a(ball,C.bun,[x,y,z],[r,r*.82,r],0,{c2:"#e6cfa6",fill:1.4}))]);
  pair("u",()=>[a(loft([[.09,.04],[.065,.11],[-.02,.14],[-.13,.138],[-.2,.142]],13),C.plum,0,1,0,{c2:C.plum2}),a(ring(.127,.036,16,7),C.lin,[0,-.205,0],[1,1,1.1],[PI/2,0,0],{c2:C.lin2}),a(ring(.124,.022,16,6),C.plum,[0,-.165,0],1,[PI/2+.1,0,0],{c2:C.plum2}),a(rod(.085,.095,.12,10),C.skin,[0,-.25,0],1,0,{c2:C.skin2})]);
  pair("f",()=>[a(loft([[.05,.08],[-.05,.112],[-.15,.1],[-.23,.074],[-.27,.07]],12),C.skin,0,1,0,{c2:C.skin2}),a(ring(.078,.015,14,5),C.stw,[0,-.205,0],1,[PI/2,0,0],{c2:C.stw2}),...fist(-.29,C.skin,1.5)]);
  pair("t",()=>[a(loft([[.08,.13],[-.08,.165],[-.2,.16],[-.32,.135]],12),C.trou,0,1,0,{c2:C.trou2})]);
  pair("s",()=>[a(loft([[.08,.12],[-.02,.145],[-.08,.14]],12),C.trou,0,1,0,{c2:C.trou2}),a(ring(.124,.03,16,6),C.trou,[0,-.085,0],1,[PI/2+.06,0,0],{c2:C.trou2}),a(loft([[-.05,.09],[-.13,.102,.108],[-.23,.075],[-.3,.066]],11),C.skin,0,1,0,{c2:C.skin2})]);
  pair("o",()=>straw(C.skin,C.stw,C.stw2,1.4));
  /* a boar who was a general: long snout, small tired eyes, black bristle ridge */
  face("head","head",HEADS.warrior);
  /* ears like two fans, always a beat late */
  for(const s of[1,-1]){const m=l=>s>0?l:flip(l),e=cloth("head",[s*.195,.345,-.03],.34,{axis:[s*.86,-.4,.12],k:44,d:3.6,g:8,wob:3.2,cone:.1});(rig.extra.ears=rig.extra.ears||[]).push(e);
   face(e,"ear"+s,()=>{const f=(u,v)=>{const w=.155*Math.pow(sin(Math.min(1,v*.86+.12)*PI),.75)*(1+.25*v),x=(u-.5)*2;return[v*.33-.02+.02*x*x-x*w*.28,-v*.17-.05*v*v-.02*x*x+x*w*.52,x*w*.8+.05*v+.02]};return m([...sfs([a(lay("bjEar",f,10,14,.036),"#dba596",0,1,0,{c2:"#b87a70"})]),a(sheet("bjEarIn",(u,v)=>{const p=f(lerp(.2,.8,u),lerp(.12,.86,v));return[p[0]+.004,p[1]+.004,p[2]]},9,12,.052),"#f0b0a2",0,1,0,{grad:0,c2:"#d98f86",soft:1}),])})}
  /* nine teeth of jade steel on a hoe-long shaft; the crest is the moon over the river he used to command */
  add("W","rake",()=>[a(rod(.034,.038,1.5,9),C.wood,[0,.3,0],1,0,{c2:C.wood2,grad:.05,fill:1.3}),...[-.4,.02,.5].map(y=>a(rod(.044,.044,.13,9),C.iron,[0,y,0],1,0,{grad:.1})),...[-.33,.09,.57].map(y=>a(ring(.044,.009,12,5),C.gold,[0,y,0],1,[PI/2,0,0],{glow:.15})),a(loft([[-.07,.03],[-.05,.052],[0,.045],[.03,.02]],10),C.gold,[0,-.45,0],1,[PI,0,0],{glow:.15}),
    a(loft([[-.1,.042],[-.03,.062],[.02,.075,.066],[.07,.05]],10),C.iron,[0,1.03,0],1,0,{c2:C.iron2}),a(ring(.064,.014,14,5),C.gold,[0,.99,0],1,[PI/2,0,0],{glow:.2}),
    a(tube([[-.385,1.01,.035],[-.2,1.055,.0],[0,1.07,-.01],[.2,1.055,.0],[.385,1.01,.035]],[[.036,.036],[.046,.05],[.055,.06],[.046,.05],[.036,.036]],8,18),C.iron,0,1,0,{c2:C.iron2,grad:.1,fill:1.6}),...both([a(ball,C.gold,[.4,1.005,.04],.045,0,{glow:.2})]),a(ring(.1,.02,18,6,PI*1.25),C.jade,[0,1.17,-.01],1,[0,0,-PI*.125],{glow:.35}),a(ball,C.gold,[0,1.165,-.01],.034,0,{glow:.35}),
    ...[-4,-3,-2,-1,0,1,2,3,4].map(i=>{const x=i*.088,y=1.055-Math.abs(i)*.0095,z=Math.abs(i)*.006;return a(tube([[x,y,z],[x*1.02,y+.03,z+.1],[x*1.03,y+.015,z+.2],[x*1.03,y-.045,z+.29]],[[.026,.026],[.024,.022],[.017,.016],[.003,.003]],6,10),C.jade,0,1,0,{glow:.42,grad:0,c2:C.jade2})})],{tip:true});
  rig.jig={y:0,v:0,hy:null,sx:0,sv:0};
 },
 /* the rake lies on the shoulder, the free hand on the belly */
 base:{R:[-.85,-.17,.36],W:[-2.35,.52,PI],eR:.35,L:[.42,-.4,.46],eL:.5,c:[-.13,.08,-.03],h:[-.04,.14,0],n:[.14,-.12,-.04],p:[0,-.05,.0],fR:[-.24,0,-.05,0,-.5],fL:[.24,0,.1,0,.5]},
 run:{R:[-.9,-.12,.38],W:[-2.5,.42,PI],eR:.4,L:[1.35,-.34,.42],eL:.4,c:[.02,0,0],n:[.0,0,0]},
 gait:{T:.46,lean:.13,bob:.085,lift:.24,twist:.2,stride:.95,sw:[.06,.02,.75,.08],roll:.17},
 idle(P,t,rig){P[4]+=sin(t*2.1)*.008;P[14]+=sin(t*.7)*.04;
  habit(P,t,rig,3.6,[
   /* pats the belly, hopes */
   {d:2.6,gap:2,k:[[0,"s",{}],[.15,"s",{L:[.3,-.3,.5],n:[.34,-.05,.05],c:[-.18,.05,0]}],[.8,"s",{n:[.36,.1,-.05]}],[1,"s",{$base:1}]],fn(P,k,t,rig){if(k>.15&&k<.8){const s=sin(t*13);P[21]+=Math.max(0,s)*.05-.03;P[20]+=s*.02;if(s>.9&&rig.jig)rig.jig.v=-.5}}},
   /* a yawn that goes down to the feet */
   {d:3.2,gap:3,k:[[0,"s",{}],[.22,"s",{n:[-.42,.15,.1],c:[-.32,.1,0],L:[.32,.22,.44],eL:.9,p:[0,.03,-.05]}],[.62,"s",{n:[-.5,.1,.12],c:[-.36,.1,0]}],[.8,"o",{n:[.32,0,0],c:[.04,0,0],p:[0,-.12,0]}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.25&&k<.62)P[12]+=sin(t*24)*.012}}])},
 pose:{carry:{R:[-1.3,-.2,.42],W:[-2.6,.3,PI],g:0,L:[.7,-.25,.46],c:[.12,0,0]},up:{R:[-.6,.32,.42],W:[-.2,1.42,0],g:0,L:[.7,.2,.46],eR:.5,eL:.6,c:[-.2,0,0],n:[-.1,0,0]},fwd:{R:[-.3,-.05,.52],W:[.05,.12,0],g:0,L:[.4,.0,.52],eL:.5,c:[.12,.15,0],n:[-.06,-.1,0]},
  wide:{R:[-.5,-.08,.54],W:[-1.2,.05,-1.4],g:1,gz:-.34,eR:.5,eL:.6},back:{R:[-1.9,.12,.46],W:[-2,.8,PI],g:0,L:[.4,-.05,.5],eR:.5,c:[-.12,-.55,0],n:[.05,.45,0]},over:{R:[-.3,.44,.36],W:[-.1,2.3,0],g:1,gz:-.36,eR:.7,eL:.7,c:[-.42,0,0],n:[.2,0,0]},down:{R:[-.1,-.22,.56],W:[0,-.4,0],g:1,gz:-.36,c:[.46,0,0],n:[-.36,0,0]},win:{R:[-.75,.4,.42],W:[-.2,1.42,0],g:0,L:[.9,.3,.48],eR:.6,eL:.6,c:[-.24,0,0],n:[-.1,0,0]}},
 moves:{
  /* 1: haymaker, teeth first, the belly arrives after the rake */
  attack1:{k:[[.21,"O",{R:[-1.75,.02,.48],W:[-2.35,.22,-1.35],g:1,gz:-.32,eR:.5,eL:.5,c:[-.06,-.72,-.06],h:[0,-.35,0],n:[.05,.78,0],p:[-.06,-.08,-.12],...HEAVY_R}],[.35,"I",{R:[-.12,-.14,.58],W:[.0,-.08,-1.45],c:[.24,.4,0],h:[.12,.3,0],n:[-.12,-.4,0],p:[.06,-.17,.2],sq:-.05,fR:[-.24,0,-.3,.6,-.3],fL:[.24,0,.28,0,.2]}],[.46,"l",{W:[.1,-.09,-1.45],p:[.065,-.172,.21]}],[.68,"o",{R:[.42,-.22,.5],W:[1.3,-.12,-1.5],c:[.2,.8,.08],n:[-.1,-.65,0],sq:0,p:[.09,-.14,.2]}],[1,"s",{W:[1.45,.05,-1.3],c:[.1,.55,0],n:[0,-.4,0],p:[.05,-.1,.12]}]]},
  /* 2: reaches out, sinks the teeth, hauls it home */
  attack2:{k:[[.19,"O",{R:[.2,.1,.44],W:[1.2,1.05,-.3],g:1,gz:-.34,eR:.5,eL:.6,c:[-.18,.62,.05],h:[-.05,.3,0],n:[.1,-.6,0],p:[.04,-.04,-.12],...STEP_R}],[.35,"I",{R:[-.1,-.1,.6],W:[-.1,-.3,0],c:[.36,-.15,0],h:[.2,-.12,0],n:[-.25,.12,0],p:[-.02,-.2,.24],sq:-.06}],[.45,"l",{p:[-.02,-.21,.25]}],[.72,"o",{R:[-.75,-.32,.34],W:[-.3,-.22,0],c:[-.2,-.42,-.06],h:[-.1,-.2,0],n:[.05,.4,0],p:[-.03,-.14,-.16],sq:.03}],[1,"s",{W:[-.4,.1,0],c:[-.08,-.3,0],p:[-.02,-.09,-.08]}]]},
  /* 3: up on his toes, everything he has, and the ground gives */
  attack3:{glow:.45,k:[[.16,"O",{R:[-.7,-.12,.42],W:[-.4,.7,0],g:1,gz:-.34,c:[.28,-.15,0],h:[.2,0,0],n:[-.2,.1,0],p:[0,-.24,.0],sq:-.09,...STEP_L}],[.36,"O",{R:[-.22,.5,.34],W:[.05,2.65,0],eR:.8,eL:.8,c:[-.58,0,0],h:[-.25,0,0],n:[.42,0,0],p:[0,.07,-.14],lift:.16,sq:.13,fR:[-.22,0,-.1,.9,-.4],fL:[.22,.12,.18,.3,.3]}],[.44,"I",{R:[-.08,-.24,.58],W:[0,-.42,0],eR:.3,eL:.4,c:[.66,0,0],h:[.42,0,0],n:[-.6,0,0],p:[0,-.34,.18],lift:0,sq:-.2,...WIDE}],[.57,"l",{sq:-.15,p:[0,-.345,.185]}],[.65,"b",{sq:.03,p:[0,-.3,.16]}],[.84,"o",{R:[-.4,-.1,.46],W:[-.1,.3,0],c:[.12,-.15,0],h:[.08,0,0],n:[-.1,.1,0],p:[0,-.12,-.06],sq:0}],[1,"s",{p:[0,-.09,-.02]}]]},
  /* lets the belly do the talking */
  belly:{legs:.6,k:[[.26,"O",{R:[-1.6,-.1,.5],W:[-2.4,.3,PI],L:[1.6,-.05,.5],eL:.5,c:[.25,0,0],h:[.35,0,0],n:[-.2,0,0],p:[0,-.2,-.22],sq:-.08,...STEP_L}],[.4,"I",{c:[-.5,0,0],h:[-.45,0,0],n:[.5,0,0],p:[0,.0,.42],sq:.09,lift:.1}],[.5,"l",{}],[.68,"b",{lift:0,sq:-.05,c:[-.12,0,0],h:[-.1,0,0],n:[.1,0,0],p:[0,-.1,.2]}],REST]},
  /* cast the rake out, bite, drag */
  throw:{k:[[.24,"O",{R:[-.9,.4,.4],W:[-1,2,0],g:1,gz:-.34,eR:.6,c:[-.3,-.35,0],h:[-.1,-.2,0],n:[.2,.3,0],p:[0,-.02,-.14],...STEP_L}],[.42,"I",{R:[-.08,-.06,.62],W:[0,-.14,0],c:[.42,.1,0],h:[.25,.1,0],n:[-.3,-.1,0],p:[0,-.2,.28],sq:.03}],[.52,"l",{}],[.78,"o",{R:[-.7,-.3,.34],W:[-.2,-.1,0],c:[-.3,-.35,0],h:[-.18,-.1,0],n:[.15,.3,0],p:[0,-.16,-.2],sq:0}],REST]},
  dash:{legs:1,out:.22,k:[[.2,"O",{R:[-1.3,-.2,.42],W:[-2.6,.25,PI],g:0,L:[.7,-.2,.5],eL:.6,c:[-.1,.35,0],h:[.1,.55,0],n:[.1,-.6,0],p:[0,-.16,.08],lift:.1,sq:.05,fR:[-.22,.16,-.34,1,0],fL:[.18,.1,.34,-.1,.2]}],[.75,"s",{lift:.12}],[1,"o",{lift:0,h:[.05,.1,0],c:[-.2,.1,0],n:[.1,0,0],p:[0,-.24,-.08],sq:-.12,fR:[-.24,0,-.16,.2,-.3],fL:[.22,0,.32,0,.2]}]]},
  spin:{at:.14,sd:9,legs:.35,d:.5,k:[[0,"s",{R:[-.35,-.1,.56],W:[-1,.0,-1.45],g:1,gz:-.34,eR:.5,eL:.6,turn:0,c:[-.12,0,0],h:[-.05,0,0],p:[0,-.14,0],...WIDE}],[1,"l",{turn:TAU}]],fn(P,k){P[9]+=sin(k*TAU)*.08;P[8]+=cos(k*TAU)*.1}}
 },
 sockets:{weapon:["W",[0,-.1,1.05]],hand:["V",[0,0,.05]]},
 spring(rig,P,dt){
  /* belly: a slow heavy mass that keeps going when he stops */
  const j=rig.jig,b=rig.extra.belly.g;_v.set(0,0,0).applyMatrix4(rig.B.chest.matrixWorld);const y=_v.y;if(j.hy===null)j.hy=y;
  if(dt>0){const vy=clamp((y-j.hy)/dt,-7,7);j.hy=y;j.v+=(-j.y*210-j.v*7.5)*dt-(vy-(j.py||0))*.55;j.py=vy;j.y=clamp(j.y+j.v*dt,-.075,.075);const tw=P[10]+P[7]+P[1],w=clamp((tw-(j.tw??tw))/dt,-14,14);j.tw=tw;j.sv+=(-j.sx*170-j.sv*7-w*.55)*dt;j.sx=clamp(j.sx+j.sv*dt,-.09,.09)}
  const br=sin(rig.t*2.1)*.012;b.position.set(j.sx,j.y,.03);b.scale.set(1-j.y*.9+br+Math.abs(j.sx)*.4,1+j.y*2.2,1-j.y*.9+br*1.4);
 }
}}

/* ---------------- Sha Wujing, once Curtain-Lifting General ---------------- */
{const C={skin:"#8badc2",skin2:"#4d6b82",hair:"#b84c2a",hair2:"#662417",robe:"#1f7775",robe2:"#0f3b47",deep:"#143f50",sand:"#e8cd8e",sand2:"#a98a50",bone:"#f3ead2",bone2:"#b5a585",sock:"#2b211f",cord:"#8c3a2b",wood:"#f0e4c6",wood2:"#b79c70",moon:"#dff4ff",gold:"#e9b94e",gold2:"#a8762c",jade:"#8fd6bf",jade2:"#3f8f82",vine:"#efe4c4",vine2:"#b7a272",trou:"#2c4456",trou2:"#18283a",stw:"#c9ae74",stw2:"#8a6f42"};
const TOR=[[-.06,.18,.15],[.08,.205,.165],[.24,.255,.185],[.35,.25,.17],[.42,.15,.125],[.47,.08,.08]];
/* one of the nine: brow, sockets, teeth */
const skull=k=>[a(ball,C.bone,[0,.012,0],[.056*k,.053*k,.052*k],0,{c2:C.bone2,grad:.15}),a(slab(.062*k,.04*k,.05*k,.014*k),C.bone,[0,-.038*k,.013*k],1,0,{c2:C.bone2}),...[1,-1].map(s=>a(dot,C.sock,[s*.022*k,.006*k,.043*k],[.0155*k,.017*k,.012*k],0,{grad:0})),a(dot,C.sock,[0,-.017*k,.047*k],[.006*k,.009*k,.006*k],0,{grad:0}),...[-.016,0,.016].map(x=>a(slab(.004*k,.024*k,.006*k,.001),C.sock,[x*k,-.045*k,.0385*k],1,0,{grad:0}))];
DEF.paladin={spinAt:.155,color:"#bfe9ff",tip:[1.24,.12],ink:"#0f1820",rimCol:"#d9f2ff",rim:.42,
 rig:{hip:.84,hipW:.13,thigh:.39,shin:.38,ankle:.085,chest:.13,shX:.295,shY:.36,ua:.31,fa:.3,neck:.44,neckZ:.05},
 build({add,face,pair,cloth,group,rig}){
  add("hips","hips",()=>[a(loft([[-.16,.2,.18],[-.03,.215,.18],[.13,.19,.16]],14),C.trou,0,1,0,{c2:C.trou2}),a(loft([[-.03,.232,.2],[.03,.225,.19],[.13,.205,.172]],16),C.robe,0,1,0,{c2:C.robe2}),
    /* belt of pale vine, three turns */
    ...[.0,.036,.072].map((y,i)=>a(ring(.222-i*.006,.022,22,6),C.vine,[0,y,0],[1,.86,1],[PI/2+(i%2?.05:-.03),i%2?.03:-.03,0],{c2:C.vine2})),a(ball,C.vine,[.06,.03,.2],[.05,.045,.04],0,{c2:C.vine2}),...[[.05,.06],[.1,-.02]].map(([x,o])=>a(tube([[.06,.02,.215],[x+.01,-.07,.235],[x+o*.4,-.2,.235]],[.02,.016,.022],6,8),C.vine,0,1,0,{c2:C.vine2}))]);
  /* long robe in four falls, a tide line of sand along the hem */
  const wave=u=>.03*sin(u*PI);
  for(const[n,m,w,r1,len]of[["F",.0,.55,.33,.56],["B",PI,.95,.42,.6],["L",1.35,.72,.4,.58],["R",-1.35,.72,.4,.58]]){const s=hang(cloth,"hips",m,.21,r1,len,.02,{ex:1.05,k:44,d:4.8}),f=skirt(m-w,m+w,.21,r1,len,1.05,wave);
    add(s,"robe"+n,()=>[a(lay("swR"+n,f,8,6,.028),C.robe,0,1,0,{c2:C.robe2,grad:.18}),a(sheet("swRh"+n,(u,v)=>{const g=.79+.035*sin(u*PI*(n==="F"?3:4));return f(u,lerp(g,.9,v))},14,1,.042),C.sand,0,1,0,{c2:C.sand2,grad:.05}),a(lay("swRe"+n,f,8,1,.04,0,1,.955,1),C.sand,0,1,0,{c2:C.sand2,grad:.05})])}
  add("chest","chest",()=>[a(loft(TOR,16,2.2),C.robe,0,1,0,{c2:C.robe2}),a(sheet("swV",(u,v)=>{const y=.43-v*.24,x=(u-.5)*(.2*(1-v*.95)),g=on(TOR,0,y,.008);return[x,y,g[2]-x*x*1.5]},4,5,.022),C.skin,0,1,0,{c2:C.skin2,grad:0}),
    a(tube([on(TOR,.95,.425,.03),on(TOR,.55,.36,.018),on(TOR,.22,.24,.018),on(TOR,-.15,.12,.018),on(TOR,-.6,-.02,.02)],[[.014,.034]],6,16),C.sand,0,1,0,{c2:C.sand2,grad:.05}),a(tube([on(TOR,-.95,.425,.03),on(TOR,-.55,.36,.018),on(TOR,-.24,.25,.016),on(TOR,-.08,.17,.012)],[[.013,.032]],6,12),C.sand,0,1,0,{c2:C.sand2,grad:.05}),a(tube([on(TOR,.95,.425,.03),[.09,.48,-.08],[-.09,.48,-.08],on(TOR,-.95,.425,.03)],[[.03,.016]],6,14),C.sand,0,1,0,{c2:C.sand2}),
    a(tube([on(TOR,-.7,.4,.04),on(TOR,-.35,.24,.03),on(TOR,.3,.1,.028),on(TOR,1.1,.0,.03)],[[.02,.01]],6,14),C.cord)]);
  /* still carries the curtain he used to lift: rolled up, jade cords, tassels that sway */
  const cu=cloth("chest",[0,.33,-.18],.16,{axis:[0,-1,-.55],n:[0,0,-1],min:.4,k:110,d:6,g:6,cone:.6});
  add(cu,"curtain",()=>xf([a(rod(.078,.078,.74,14),C.sand,0,1,[0,0,PI/2],{c2:C.sand2,grad:.1}),...around(9,(x,z)=>a(rod(.006,.006,.735,4),C.sand2,[0,x*.078,z*.078],1,[0,0,PI/2],{grad:0})),...[-.27,-.09,.09,.27].map(x=>a(ring(.08,.012,16,5),C.jade2,[x,0,0],1,[0,PI/2,0],{grad:.1})),...both([a(rod(.052,.09,.035,14),C.gold,[.385,0,0],1,[0,0,-PI/2],{glow:.12}),a(ball,C.gold,[.415,0,0],.035,0,{glow:.15})])],[0,-.05,-.05],[0,0,.24]));
  [-1,1].forEach(s=>{const e=cloth(cu,[s*.27,-.12+s*.07,-.07],.3,{axis:[s*.03,-1,-.05],n:[0,0,-1],min:.0,k:12,d:2.4,g:11,wob:2});add(e,"tassel"+s,()=>[a(tube([[0,0,0],[s*.005,-.1,-.004],[s*.009,-.17,-.009]],.007,5,7),C.jade2),...[-.05,-.09,-.13].map((y,i)=>a(ball,i%2?C.gold:C.jade,[0,y,0],.022,0,{glow:.2})),a(loft([[-.31,.03],[-.3,.036],[-.21,.024],[-.17,.018]],8),C.jade,[.004*s,0,-.008],1,0,{c2:C.jade2})])});
  /* the nine skulls that would not sink */
  const bd=cloth("chest",[0,.38,.0],.34,{axis:[0,-1,.72],n:[0,0,1],min:.52,k:64,d:5,g:9,cone:.86});
  add(bd,"skulls",()=>{const cv=new T.CatmullRomCurve3([[0,-.32,.24],[.13,-.23,.235],[.215,-.08,.21],[.235,.045,.1],[.17,.09,-.05],[0,.085,-.15],[-.17,.09,-.05],[-.235,.045,.1],[-.215,-.08,.21],[-.13,-.23,.235]].map(p=>new V3(...p)),true),pts=cv.getSpacedPoints(60).slice(0,60),l=[a(tube(pts.filter((_,i)=>i%5===0).concat([pts[0]]).map(p=>[p.x,p.y,p.z]),.011,5,48),C.cord)];
    /* nine on the front and sides, small wooden beads behind the neck */
    const at=[0,5,10,15,20,40,45,50,55];at.forEach((i,j)=>{const p=pts[i],y=Math.atan2(p.x,p.z+.06),k=j?1.06:1.34;l.push(...xf(skull(k),[p.x,p.y,p.z],[.1,y*.75,-p.x*1.1]))});for(let i=23;i<=37;i+=3.5){const p=cv.getPointAt((i/60)%1);l.push(a(ball,C.cord,[p.x,p.y,p.z],.03))}return l});
  pair("u",()=>[a(loft([[.08,.035],[.055,.1],[-.03,.118],[-.16,.108],[-.31,.105]],13),C.robe,0,1,0,{c2:C.robe2})]);
  pair("f",()=>[a(loft([[.04,.095],[-.04,.115],[-.13,.14,.15],[-.15,.135,.145]],14,2,40),C.robe,0,1,0,{c2:C.robe2}),a(ring(.139,.02,18,6),C.sand,[0,-.145,0],[1,1.06,1],[PI/2,0,0],{c2:C.sand2}),a(loft([[-.13,.075],[-.2,.068],[-.27,.058]],11),C.skin,0,1,0,{c2:C.skin2}),a(ring(.066,.016,12,5),C.cord,[0,-.225,0],1,[PI/2,0,0]),...fist(-.305,C.skin,1.35)]);
  pair("t",()=>[a(loft([[.05,.115],[-.15,.125],[-.39,.09]],11),C.trou,0,1,0,{c2:C.trou2})]);
  pair("s",()=>[a(loft([[.05,.09],[-.05,.1],[-.2,.08],[-.34,.066]],11),C.trou,0,1,0,{c2:C.trou2}),...[-.2,-.245,-.29].map(y=>a(ring(.081,.012,12,4),C.vine2,[0,y,0],1,[PI/2+.12,0,0]))]);
  pair("o",()=>straw(C.skin,C.stw,C.stw2,1.25));
  face("head","head",HEADS.paladin);
  /* beard in three heavy plaits, bone rings */
  [[0,.36,.06],[.095,.27,.045],[-.095,.27,.045]].forEach(([x,L,r],i)=>{const e=cloth("head",[x,-.03-(i?-.01:.02),.13-(i?.02:0)],L,{axis:[x*.7,-1,.22],n:[0,0,1],min:.12,k:34,d:4.2,g:10,wob:.8});face(e,"plait"+i,()=>{const d=new V3(x*.7,-1,.22).normalize().multiplyScalar(L),n=i?4:5;return[...sfs(Array.from({length:n},(_,j)=>{const t=(j+.35)/n,k=1-t*.42;return a(ballS,j%2?"#d9683a":C.hair,[d.x*t+(j%2?.008:-.008),d.y*t,d.z*t],[r*k,L/n*.78,r*k*.9],[-.2,0,j%2?.3:-.3],{c2:"#8a2f1b"})})),a(ring(r*.62,.014,12,5),C.bone,[d.x*.86,d.y*.86,d.z*.86],1,[PI/2-.2,0,0],{c2:C.bone2}),tuft([[d.x*.86,d.y*.86,d.z*.86],[d.x*.95,d.y*.95,d.z*.95],[d.x*1.05,d.y*1.05,d.z*1.05],[d.x*1.15,d.y*1.15,d.z*1.15]],r*.7,C.hair,C.hair2)]})});
  const tl=cloth("head",[0,.12,-.19],.36,{axis:[0,-1,-.3],n:[0,0,-1],min:.05,k:22,d:3.4,g:10,wob:1});face(tl,"tail",()=>[a(ring(.06,.018,12,5),C.vine,[0,-.02,-.01],1,[PI/2-.3,0,0]),...sfs([0,1,2,3,4].map(j=>a(ballS,j%2?"#d9683a":C.hair,[j%2?.014:-.014,-.05-j*.075,-.02-j*.018],[.098-j*.013,.066,.074-j*.008],[.24,0,j%2?.32:-.32],{c2:"#8a2f1b"})))]);
  /* staff cut from the tree in the moon: pale, a core of gold, pearl thread at the grip, moonstone in the burl */
  add("W","staff",()=>[a(tube([[0,-.92,0],[.012,-.6,.006],[-.008,-.25,-.004],[.006,.15,.005],[-.008,.55,-.004],[0,.92,0]],[.042,.036,.034,.035,.037,.046],9,30),C.wood,0,1,0,{c2:C.wood2,grad:.05,fill:1.5}),...[[-.9,.05],[.9,.054]].map(([y,r])=>a(rod(r,r,.05,12),C.gold,[0,y,0],1,0,{glow:.2,c2:C.gold2})),
    ...[...Array(13)].map((_,i)=>a(ring(.0375,.0085,10,4),i%3?C.bone:C.moon,[0,-.12+i*.02,0],1,[PI/2+.12,0,0],{grad:0,glow:i%3?.05:.3})),
    /* the top still thinks it is a tree: an uneven fork, a few cassia leaves, and the stone it grew around */
    a(tube([[0,.88,0],[.07,.95,.01],[.135,1.05,.015],[.12,1.17,.005],[.055,1.255,-.01]],[.04,.032,.027,.021,.007],8,18),C.wood,0,1,0,{c2:C.wood2,grad:.1,fill:1.4}),a(tube([[0,.88,0],[-.06,.94,-.01],[-.12,1.02,-.015],[-.135,1.11,-.005],[-.1,1.17,.01]],[.038,.03,.025,.018,.006],8,16),C.wood,0,1,0,{c2:C.wood2,grad:.1,fill:1.4}),
    a(tube([[.128,1.08,.012],[.18,1.13,.02],[.2,1.2,.015]],[.016,.012,.004],6,8),C.wood,0,1,0,{c2:C.wood2}),a(tube([[-.115,1.01,-.013],[-.175,1.04,-.02],[-.205,1.1,-.02]],[.015,.011,.004],6,8),C.wood,0,1,0,{c2:C.wood2}),
    ...[[.21,1.215,.02,-.5],[.165,1.15,.045,-1.1],[.045,1.275,-.01,.35],[-.215,1.115,-.02,.6],[-.165,1.065,.02,1.2],[-.085,1.19,.015,.2]].flatMap(([x,y,z,r])=>[a(ball,C.jade,[x,y,z],[.021,.047,.009],[.25,0,r],{c2:C.jade2,grad:.1,glow:.12})]),
    a(ball,C.moon,[-.002,1.065,0],[.064,.064,.064],0,{glow:1.05,grad:0}),a(tube([[-.075,1.0,.03],[0,.985,.062],[.085,1.01,.035]],.009,5,8),C.gold,0,1,0,{glow:.2}),a(tube([[-.075,1.0,-.03],[0,.985,-.062],[.085,1.01,-.035]],.009,5,8),C.gold,0,1,0,{glow:.2}),
    /* foot: a blunt club of root */
    a(loft([[-1.07,.02],[-1.05,.06],[-.98,.072],[-.92,.05]],10),C.wood,0,1,0,{c2:C.wood2}),...around(5,(x,z)=>a(ball,C.wood2,[x*.06,-1.0,z*.06],[.022,.03,.022]))],{tip:true});
 },
 /* stands like a gate: staff upright, one palm open */
 base:{R:[-.98,-.3,.46],W:[-.35,1.36,0],eR:.1,L:[.62,-.36,.42],eL:.15,c:[.0,-.05,0],h:[0,-.06,0],n:[.03,.05,0],p:[0,-.02,0],fR:[-.18,0,-.05,0,-.35],fL:[.18,0,.08,0,.35]},
 run:{R:[-1.35,-.32,.46],W:[-1.9,.42,0],L:[1.4,-.34,.44],c:[.02,0,0]},
 gait:{T:.48,lean:.16,bob:.05,lift:.24,twist:.18,stride:1.05,sw:[.2,.02,.7,.05],roll:.05},
 idle(P,t,rig){P[21]+=sin(t*1.1)*.01;
  habit(P,t,rig,4,[
   /* smooths his beard, thinking */
   {d:3.6,gap:4,k:[[0,"s",{}],[.18,"s",{L:[.12,.02,.33],eL:.7,n:[.12,-.1,.04]}],[.42,"s",{L:[.12,-.2,.38]}],[.5,"s",{L:[.12,.02,.33]}],[.76,"s",{L:[.12,-.22,.38],n:[.16,.12,.02]}],[1,"s",{$base:1}]]},
   /* bows his head to the nine he carries */
   {d:4.2,gap:3,k:[[0,"s",{}],[.2,"s",{L:[.06,-.13,.34],eL:.5,n:[.42,0,0],c:[.14,0,0],p:[0,-.05,0]}],[.75,"s",{n:[.45,0,0]}],[1,"s",{$base:1}]]}])},
 pose:{carry:{R:[-1.4,-.25,.48],W:[-2.1,.3,0],g:0,L:[.5,-.18,.5],c:[.1,.15,0]},up:{R:[-.55,.36,.42],W:[-.1,1.45,0],g:0,L:[.6,.05,.48],eR:.4,eL:.5,c:[-.1,0,0],n:[-.08,0,0]},fwd:{R:[-.8,-.2,.48],W:[-.4,1.25,0],g:0,L:[.05,.04,.6],eL:.4,c:[.14,-.3,0],n:[-.08,.26,0]},
  wide:{R:[-.4,-.06,.58],W:[-1.1,.02,0],g:1,gz:-.4,eR:.5,eL:.6},back:{R:[-1.9,.12,.5],W:[-1.8,.7,0],g:0,L:[.3,-.02,.54],eR:.5,c:[-.06,-.55,0],n:[0,.45,0]},over:{R:[-.25,.46,.36],W:[-.1,2.1,0],g:1,gz:-.4,eR:.7,eL:.7,c:[-.32,0,0],n:[.14,0,0]},down:{R:[-.08,-.2,.6],W:[0,-.4,0],g:1,gz:-.4,c:[.46,0,0],n:[-.34,0,0]},win:{R:[-.8,.32,.46],W:[-.1,1.5,0],g:0,L:[.08,.02,.36],eR:.5,eL:.6,c:[-.04,0,0],n:[.12,0,0]}},
 moves:{
  /* 1: wide unhurried stroke, all from the hips */
  attack1:{k:[[.21,"O",{R:[-1.6,.12,.5],W:[-1.95,.45,0],g:1,gz:-.42,eR:.5,eL:.5,c:[-.08,-.62,0],h:[0,-.32,0],n:[.03,.72,0],p:[-.05,-.06,-.12],...HEAVY_R}],[.35,"I",{R:[-.08,-.1,.62],W:[.05,-.1,0],c:[.24,.36,0],h:[.1,.28,0],n:[-.12,-.36,0],p:[.04,-.17,.22],sq:-.03,fR:[-.2,0,-.34,.6,-.3],fL:[.22,0,.32,0,.1]}],[.46,"l",{W:[.14,-.11,0],p:[.045,-.172,.23]}],[.7,"o",{R:[.42,-.18,.54],W:[1.2,-.16,0],c:[.2,.72,0],n:[-.1,-.6,0],sq:0}],[1,"s",{W:[1.35,.02,0],c:[.12,.5,0],n:[-.04,-.36,0],p:[.03,-.1,.14]}]]},
  /* 2: a boatman's thrust, staff level, whole weight behind it */
  attack2:{k:[[.2,"O",{R:[-1.75,-.2,.42],W:[-.12,-.02,0],g:1,gz:.46,eR:.6,eL:.3,c:[.04,-.72,0],h:[0,-.36,0],n:[0,.74,0],p:[-.03,-.14,-.16],sq:-.03,...STEP_L}],[.35,"I",{R:[-.35,-.13,.58],W:[.12,.0,0],gz:.32,c:[.26,.28,0],h:[.16,.24,0],n:[-.16,-.3,0],p:[.03,-.2,.34],sq:.03,fR:[-.17,0,-.36,.8,-.3],fL:[.18,0,.44,0,.05]}],[.46,"l",{p:[.03,-.202,.35]}],[.7,"o",{R:[-.9,-.2,.5],W:[-.1,.06,0],c:[.14,-.12,0],n:[-.1,.05,0],p:[0,-.14,.18],sq:0}],[1,"s",{p:[0,-.1,.1]}]]},
  /* 3: sinks, turns once like a millstone, and the staff comes round at full reach */
  attack3:{glow:.5,k:[[.15,"O",{turn:.5,R:[.35,-.12,.46],W:[1.6,.2,0],g:1,gz:-.42,eL:.6,c:[.1,.55,0],h:[.08,.3,0],n:[-.05,-.5,0],p:[.05,-.18,-.04],sq:-.05,...HEAVY_L}],[.32,"s",{turn:-.55,R:[-1.75,.3,.48],W:[-2.3,.75,0],eR:.6,c:[-.2,-.7,0],h:[-.05,-.35,0],n:[.12,.75,0],p:[-.05,.0,-.14],lift:.05,sq:.06,...STEP_L}],[.44,"I",{turn:0,lift:0,R:[-.06,-.18,.63],W:[.06,-.22,0],c:[.42,.4,0],h:[.24,.3,0],n:[-.32,-.4,0],p:[.05,-.32,.26],sq:-.12,fR:[-.24,0,-.42,.9,-.4],fL:[.28,0,.34,0,.3]}],[.56,"l",{p:[.05,-.325,.27],sq:-.09}],[.82,"o",{turn:TAU,R:[-.1,-.2,.58],W:[.6,-.06,0],c:[.2,.3,0],h:[.1,.1,0],n:[-.16,-.2,0],p:[0,-.2,.12],sq:0,...WIDE}],[1,"s",{W:[.8,.15,0],p:[0,-.12,.08]}]]},
  /* lifts the heavenly curtain with both arms */
  curtain:{at:.6,legs:.8,glow:.8,k:[[.3,"O",{R:[-.5,-.45,.42],W:[-.1,1.3,0],g:0,L:[.5,-.45,.44],c:[.36,0,0],h:[.2,0,0],n:[-.1,0,0],p:[0,-.24,0],sq:-.06,...WIDE}],[.6,"s",{R:[-.6,.5,.42],L:[.6,.5,.44],eR:.5,eL:.5,c:[-.24,0,0],h:[-.08,0,0],n:[-.18,0,0],p:[0,.02,0],sq:.05}],[.8,"l",{}],REST]},
  dash:{legs:1,out:.22,k:[[.2,"O",{R:[-1.3,-.2,.5],W:[-2,.25,0],g:0,L:[.2,-.08,.56],eL:.5,c:[.16,-.2,0],h:[.42,-.05,0],n:[-.4,.2,0],p:[0,-.2,.06],sq:.03,fR:[-.18,.12,-.52,1.1,0],fL:[.16,.05,.4,-.1,0]}],[1,"s",{h:[.16,0,0],n:[-.1,.05,0],p:[0,-.16,.04],sq:-.05,fR:[-.18,0,-.28,.5,-.2],fL:[.17,0,.34,0,.1]}]]}
 },
 sockets:{weapon:["W",[0,0,1.07]],hand:["V",[0,0,.05]]}
}}

/* ---------------- Tang Sanzang, called Tripitaka, the pilgrim ---------------- */
{const C={skin:"#f4d3b2",skin2:"#cf987a",per:"#ea7038",per2:"#a03a20",cream:"#fbf1da",cr2:"#cbb58d",gold:"#f0bf52",gold2:"#ad7728",bam:"#e3c987",bam2:"#9c7b41",ink:"#2c1b1b",jade:"#74c9aa",cord:"#8f3b2a",bead:"#7a4326",bead2:"#432012",wood:"#77482c",wood2:"#472818",blue:"#3f6f86",stw:"#d2b87c",stw2:"#8f7444"};
const TOR=[[-.06,.13,.11],[.08,.15,.122],[.22,.178,.132],[.31,.17,.12],[.37,.1,.088],[.41,.06,.06]];
DEF.priest={color:"#ffd58a",footMax:.32,tip:[1.02,.12],ink:"#27151a",rimCol:"#fff2d2",rim:.42,
 rig:{hip:.8,hipW:.09,thigh:.37,shin:.36,chest:.12,shX:.18,shY:.315,ua:.27,fa:.25,neck:.4,neckZ:.025},
 build({add,face,pair,cloth,rig}){
  add("hips","hips",()=>[a(loft([[-.1,.16,.14],[.04,.15,.13],[.15,.135,.115]],14),C.cream,0,1,0,{c2:C.cr2}),a(loft([[.01,.166,.146],[.03,.172,.152],[.075,.164,.145]],18),C.blue,0,1,0,{c2:"#234355"}),
    /* scroll case for the scriptures he does not have yet */
    ...xf([a(rod(.043,.043,.25,12),C.wood,0,1,0,{c2:C.wood2}),...[-.125,.125].map(y=>a(rod(.05,.05,.03,12),C.gold,[0,y,0],1,0,{glow:.12})),a(ring(.046,.009,12,5),C.cord,[0,.03,0],1,[PI/2,0,0]),a(tube([[.04,.09,.01],[.06,.17,.0],[.02,.21,-.02]],.009,5,8),C.cord)],[-.19,-.08,-.03],[.5,0,-.25])]);
  /* cream under-robe, persimmon over-robe: two bells of cloth, each on its own swing */
  const s2=cloth("hips",[0,-.04,0],.66,{k:54,d:4.4,g:8,cone:.87}),s1=cloth("hips",[0,.05,0],.48,{k:70,d:5,g:8,cone:.9});
  const fold=(r,n,k)=>q=>r*(1+k*sin(q*n));
  add(s2,"under",()=>{const f=(u,v)=>{const q=u*TAU,r=lerp(.13,.335,Math.pow(v,.8))*(1+.045*v*sin(q*9));return[sin(q)*r*1.03,-v*.655,cos(q)*r]};return[a(lay("tsUnder",f,40,5,.026),C.cream,0,1,0,{c2:C.cr2,grad:.2}),a(lay("tsUnderH",f,40,1,.04,0,1,.945,1),C.blue,0,1,0,{c2:"#234355",grad:.05})]});
  add(s1,"over",()=>{
    /* open at the front right, higher on the right hip: the wrap is not even, it was tied while walking */
    const f=(u,v)=>{const q=lerp(-.35,TAU-.75,u),L=.47+.05*sin(q-.6),r=lerp(.15,.315,Math.pow(v,.82))*(1+.03*v*sin(q*7));return[sin(q)*r*1.04,-v*L+.02,cos(q)*r]},l=[a(lay("tsOver",f,34,6,.028),C.per,0,1,0,{c2:C.per2,grad:.15}),a(lay("tsOverH",f,34,1,.042,0,1,.93,1),C.gold,0,1,0,{c2:C.gold2,grad:.05}),a(lay("tsOverE",f,1,6,.042,0,.02),C.gold,0,1,0,{c2:C.gold2,grad:.05}),a(lay("tsOverG",f,1,6,.042,.98,1),C.gold,0,1,0,{c2:C.gold2,grad:.05})];
    /* seams like rice fields seen from a hill */
    for(let i=1;i<9;i++){const u=i/9;l.push(a(lay("tsSeam"+i,f,1,6,.036,u-.0035,u+.0035,.1,.93),C.gold,0,1,0,{grad:.05,glow:.06}));}
    for(let i=0;i<9;i++)for(const v of[i%2?.38:.55,i%2?.74:.24])l.push(a(lay("tsRow"+i+"_"+v,f,3,1,.036,i/9,(i+1)/9,v-.012,v+.012),C.gold,0,1,0,{grad:.05,glow:.06}));return l});
  add("chest","chest",()=>{
    /* robe thrown over the left shoulder, the right one stays cream */
    const top=q=>lerp(.1,.36,.5+.5*sin(q)),f=(u,v)=>{const q=u*TAU,y=lerp(top(q),-.09,v);return on(TOR,q,y,.02+.006*v)};
    return[a(loft(TOR,16,2.15),C.cream,0,1,0,{c2:C.cr2}),a(lay("tsKas",f,28,5,.026),C.per,0,1,0,{c2:C.per2,grad:.12}),a(lay("tsKasH",f,28,1,.042,0,1,0,.09),C.gold,0,1,0,{c2:C.gold2,grad:.05}),...[.12,.37,.62,.87].map(u=>a(lay("tsKasS"+u,f,1,5,.036,u-.006,u+.006,.05,1),C.gold,0,1,0,{grad:.05,glow:.06})),
    a(ring(.034,.011,16,6),C.jade,on(TOR,.72,.215,.05),1,[-.1,.6,0],{glow:.35}),a(ball,C.gold,on(TOR,.72,.215,.045),[.014,.014,.01],0,{glow:.2}),
    /* crossed collar */
    a(tube([on(TOR,.95,.37,.03),on(TOR,.55,.325,.018),on(TOR,.1,.225,.014),on(TOR,-.35,.13,.014)],[[.012,.026]],6,14),C.blue,0,1,0,{c2:"#234355"}),a(tube([on(TOR,-.95,.37,.03),on(TOR,-.55,.33,.018),on(TOR,-.2,.25,.012)],[[.012,.026]],6,12),C.blue,0,1,0,{c2:"#234355"}),a(tube([on(TOR,.95,.37,.03),[.06,.42,-.055],[-.06,.42,-.055],on(TOR,-.95,.37,.03)],[[.026,.014]],6,14),C.blue,0,1,0,{c2:"#234355"}),
    /* hat cord */
    a(tube([[.1,.385,-.02],[.07,.33,.115],[.0,.275,.158],[-.07,.33,.115],[-.1,.385,-.02]],.0085,5,18),C.cord),a(ball,C.cord,[0,.27,.163],.019),a(tube([[0,.27,.165],[.012,.21,.168],[.008,.16,.165]],[.007,.007,.016],5,7),C.cord)]});
  /* wide bamboo travel hat on his back: from the front it stands behind his head like a moon */
  const ht=rig.extra.hat=cloth("chest",[0,.46,-.12],.3,{axis:[0,-1,-.62],n:[0,0,-1],min:.42,k:80,d:5.5,g:6,cone:.8});
  add(ht,"hat",()=>xf([a(loft([[-.012,.395],[.0,.41],[.014,.4],[.06,.27],[.115,.145],[.16,.055],[.178,.012]],28,2,40),C.bam,0,1,0,{c2:C.bam2,grad:.1}),a(ring(.405,.013,36,5),C.per,[0,.002,0],1,[PI/2,0,0]),a(ring(.285,.007,30,4),C.bam2,[0,.056,0],1,[PI/2,0,0],{grad:0}),a(ring(.16,.007,24,4),C.bam2,[0,.111,0],1,[PI/2,0,0],{grad:0}),...around(18,(x,z,q)=>a(tube([[x*.395,.018,z*.395],[x*.27,.0645,z*.27],[x*.145,.119,z*.145],[x*.055,.163,z*.055]],.0045,4,7),C.bam2,0,1,0,{grad:0})),a(ball,C.per,[0,.18,0],[.028,.02,.028]),
    a(loft([[-.03,.1],[.02,.115],[.03,.1]],16),C.bam2,[0,-.0,0]),a(ring(.24,.01,24,5),C.bam2,[0,.012,0],1,[PI/2,0,0])],[0,-.075,-.13],[-PI/2+.32,0,0]));
  pair("u",()=>[a(loft([[.065,.025],[.045,.062],[-.02,.078],[-.15,.08],[-.27,.085]],12),C.cream,0,1,0,{c2:C.cr2})],()=>[a(loft([[.085,.03],[.065,.078],[-.02,.096],[-.12,.108],[-.17,.112]],13),C.per,0,1,0,{c2:C.per2,grad:.1}),a(ring(.111,.013,16,5),C.gold,[0,-.168,0],1,[PI/2,0,0],{c2:C.gold2})]);
  pair("f",()=>[a(loft([[.04,.07],[-.06,.078,.082],[-.16,.082,.088]],13,2,40),C.cream,0,1,0,{c2:C.cr2}),a(loft([[-.12,.05],[-.18,.044],[-.24,.038]],9),C.skin,0,1,0,{c2:C.skin2}),...fist(-.252,C.skin,.98)]);
  /* sleeve bags: hang from the forearm, always straight down, always late */
  for(const s of[1,-1]){const m=l=>s>0?l:flip(l),e=cloth(s>0?"fL":"fR",[0,0,0],.3,{axis:[0,-.3,-1],k:0,d:3.2,g:15});add(e,"bag"+s,()=>{const f=side=>(u,v)=>{const w=.062*(1-Math.pow(v,1.6))+.008;return[side*w*Math.cos((u-.5)*1.7),lerp(.0,-.185,u)-.035*v*u,-v*(.13+.15*u)]};return m([a(lay("tsBagA",f(1),5,5,.018),C.cream,0,1,0,{c2:C.cr2,grad:0}),a(lay("tsBagB",f(-1),5,5,.018),C.cream,0,1,0,{c2:C.cr2,grad:0}),...[1,-1].map(q=>a(lay("tsBagH"+q,f(q),1,5,.03,.93,1),C.blue,0,1,0,{c2:"#234355",grad:0}))])})}
  pair("t",()=>[a(loft([[.03,.08],[-.2,.075],[-.38,.06]],9),C.cr2)]);pair("s",()=>[a(loft([[.03,.062],[-.2,.056],[-.34,.05]],9),C.cream,0,1,0,{c2:C.cr2})]);pair("o",()=>straw(C.skin,C.stw,C.stw2,1));
  /* shaved head, long ears, eyes that forgive you before you ask */
  face("head","head",HEADS.priest);
  /* nine rings on a hoop of gold, given by Guanyin and never once swung in anger before this road */
  add("W","staff",()=>[a(rod(.0235,.026,1.62,9),C.wood,[0,-.13,0],1,0,{c2:C.wood2,grad:.05,fill:1.4}),a(loft([[-.98,.012],[-.96,.034],[-.88,.036],[-.86,.028]],10),C.gold,0,1,0,{glow:.12,c2:C.gold2}),...[-.09,.09,.62].map(y=>a(ring(.029,.008,12,5),C.gold,[0,y,0],1,[PI/2,0,0],{glow:.15})),a(rod(.0305,.0305,.17,9),C.cord,[0,0,0]),
    a(loft([[.64,.028],[.68,.05],[.7,.036],[.74,.03]],12),C.gold,0,1,0,{glow:.2,c2:C.gold2}),
    a(tube([[0,.72,0],[.085,.76,0],[.155,.87,0],[.14,1.0,0],[.06,1.075,0],[0,1.13,0]],[.019,.021,.022,.021,.018,.009],8,20),C.gold,0,1,0,{glow:.25,c2:C.gold2}),a(tube([[0,.72,0],[-.085,.76,0],[-.155,.87,0],[-.14,1.0,0],[-.06,1.075,0],[0,1.13,0]],[.019,.021,.022,.021,.018,.009],8,20),C.gold,0,1,0,{glow:.25,c2:C.gold2}),
    /* a very small pagoda inside, with a light on */
    a(rod(.008,.01,.1,6),C.gold,[0,.77,0]),...[[.815,.055,.036],[.865,.045,.03],[.91,.034,.022]].flatMap(([y,r,q])=>[a(loft([[0,r],[.012,r*1.05],[.03,q*.7]],8,2,30),C.gold,[0,y+.022,0],1,0,{glow:.2,c2:C.gold2}),a(rod(q*.72,q*.72,.026,8),"#fff0b8",[0,y+.01,0],1,0,{glow:1.4,grad:0})]),a(rod(.012,.001,.045,6),C.gold,[0,.963,0],1,0,{glow:.3})],{tip:true});
  /* rings, two or one to a hook, all of them loose */
  const R1=.047,ringAt=(p,n,key)=>{const e=cloth("W",p,.07,{axis:[0,-1,0],k:0,d:1.5,g:22});add(e,key,()=>[...Array(n)].map((_,i)=>a(ring(R1,.0088,14,5),"#ffd880",[(i-(n-1)/2)*.03,-R1+.012,0],1,[0,PI/2-.25+i*.5,0],{glow:.45,grad:.1})),{cast:false});return e};
  rig.extra.rings=[ringAt([.15,0,.88],2,"rA"),ringAt([-.15,0,.88],2,"rB"),ringAt([.125,0,1.02],2,"rC"),ringAt([-.125,0,1.02],2,"rD"),ringAt([0,0,1.1],1,"rE")];
  /* prayer beads over the left hand */
  const bd=cloth("fL",[.0,-.25,.03],.26,{axis:[0,-.3,-1],k:0,d:2.2,g:15});
  add(bd,"beads",()=>{const n=15,l=[];for(let i=0;i<n;i++){const q=i/n*TAU,x=.052*sin(q),d=-.12+.115*cos(q);l.push(a(ball,i%5===0?C.jade:C.bead,[x*.55,x*.8-.01,d],i%5===0?.024:.0195,0,{c2:i%5===0?"#3c8f78":C.bead2,glow:i%5===0?.3:0}))}l.push(a(tube([[0,-.01,-.235],[0,-.01,-.27],[0,-.01,-.31]],[.007,.012,.02],6,6),C.per));return l});
 },
 /* staff upright, other hand in greeting */
 base:{R:[-1.12,-.24,.4],W:[-.6,1.44,0],eR:.1,L:[.1,-.06,.27],eL:.35,V:[.2,0,0],c:[.0,.0,0],h:[0,-.04,0],n:[.06,.04,.03],p:[0,0,0],fR:[-.095,0,-.03,0,-.25],fL:[.095,0,.05,0,.25]},
 run:{R:[-1.15,-.22,.42],W:[-1.1,1.05,0],L:[.35,-.18,.34],n:[.0,0,0],eL:.2},
 gait:{T:.37,stride:.85,lean:.17,bob:.035,lift:.2,twist:.14,sw:[.16,.03,.12,.03],roll:.04},
 idle(P,t,rig){P[12]+=sin(t*1.05)*.02;
  habit(P,t,rig,4,[
   /* a small bow, the rings answer */
   {d:3.4,gap:3.5,k:[[0,"s",{}],[.28,"s",{c:[.3,0,0],h:[.12,0,0],n:[.3,0,0],p:[0,-.03,-.05],L:[.06,-.02,.27]}],[.55,"s",{}],[1,"s",{$base:1}]]},
   /* counts a bead, looks up the road */
   {d:4.4,gap:3.5,k:[[0,"s",{}],[.18,"s",{L:[.4,-.16,.38],eL:.15,n:[.24,.25,0]}],[.55,"s",{n:[.22,.28,0]}],[.7,"s",{n:[-.16,-.35,0]}],[.9,"s",{n:[-.12,-.3,0]}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.16&&k<.6)P[20]+=Math.abs(sin(t*5))*.022}}])},
 pose:{carry:{R:[-1.3,-.18,.44],W:[-1.7,.5,0],L:[.6,-.1,.42],c:[.08,0,0]},up:{R:[-.75,.34,.38],W:[-.3,1.45,0],L:[.35,.14,.42],eR:.4,eL:.5,c:[-.1,0,0],n:[-.14,0,0]},fwd:{R:[-1,-.1,.4],W:[-.6,1.3,0],L:[.04,.06,.52],eL:.4,c:[.1,-.24,0],n:[-.06,.2,0]},
  wide:{R:[-1.25,.04,.5],W:[-1.35,.12,0],L:[1.25,.04,.5],eR:.6,eL:.6},back:{R:[-1.9,.1,.42],W:[-1.8,.9,0],L:[.2,.0,.46],c:[-.05,-.45,0],n:[0,.35,0]},over:{R:[-.4,.44,.34],W:[-.25,1.75,0],g:1,gz:-.28,eL:.6,eR:.6,c:[-.26,0,0],n:[-.04,0,0]},down:{R:[-.3,-.16,.44],W:[-.1,1.35,0],g:1,gz:.24,c:[.24,0,0],n:[-.1,0,0]},win:{R:[-1,.12,.42],W:[-.4,1.48,0],L:[.06,.0,.28],eR:.3,eL:.6,c:[.1,0,0],n:[.12,0,0]}},
 moves:{
  /* 1: the palm sends the word, the staff keeps the beat */
  attack1:{k:[[.17,"O",{R:[-1.1,-.06,.4],W:[-.7,1.5,0],L:[1,-.06,.3],eL:.4,c:[-.06,.42,0],h:[0,.12,0],n:[.03,-.42,0],p:[0,.0,-.08],...STEP_L}],[.3,"I",{R:[-1.12,-.3,.4],W:[-.55,1.4,0],L:[.04,.06,.52],eL:.3,c:[.17,-.32,0],h:[.06,-.12,0],n:[-.08,.3,0],p:[0,-.08,.15],sq:.03}],[.4,"l",{p:[0,-.082,.156]}],[.62,"o",{L:[-.12,.02,.48],c:[.12,-.38,0],sq:0}],[1,"s",{L:[.3,-.06,.38],c:[.05,-.18,0],n:[-.02,.16,0],p:[0,-.05,.08]}]]},
  /* 2: the staff head is swept across, nine rings sing after it */
  attack2:{k:[[.17,"O",{R:[-1.75,.1,.42],W:[-1.9,.95,0],L:[.35,.0,.42],eR:.5,c:[-.04,-.5,0],h:[0,-.18,0],n:[0,.5,0],p:[0,-.02,-.08],...STEP_L}],[.3,"I",{R:[-.22,-.02,.5],W:[.05,.18,0],L:[1.25,-.06,.42],c:[.18,.32,0],h:[.08,.14,0],n:[-.1,-.32,0],p:[0,-.09,.16],sq:.03}],[.4,"l",{W:[.12,.17,0]}],[.64,"o",{R:[.25,-.04,.46],W:[.95,.3,0],c:[.14,.52,0],n:[-.06,-.45,0],sq:0}],[1,"s",{R:[-.4,-.12,.44],W:[.3,.8,0],c:[.06,.25,0],n:[0,-.2,0],p:[0,-.05,.08]}]]},
  /* 3: both hands, a long breath in, and the staff strikes the road */
  attack3:{glow:.6,k:[[.13,"O",{R:[-.5,-.12,.36],W:[-.15,1.42,0],g:1,gz:-.24,c:[.14,0,0],n:[.12,0,0],p:[0,-.1,-.02],sq:-.04,...STEP_L}],[.29,"O",{R:[-.4,.42,.36],W:[-.1,1.62,0],eR:.6,eL:.6,c:[-.26,0,0],h:[-.1,0,0],n:[-.14,0,0],p:[0,.04,-.08],lift:.1,sq:.09}],[.37,"I",{R:[-.22,-.12,.5],W:[.02,1.18,0],eR:.3,eL:.3,c:[.3,0,0],h:[.16,0,0],n:[-.18,0,0],p:[0,-.17,.14],lift:0,sq:-.11}],[.49,"l",{sq:-.08,p:[0,-.172,.145]}],[.58,"b",{sq:.01}],[.82,"o",{R:[-.6,-.1,.44],W:[-.2,1.4,0],g:0,L:[.5,.1,.5],eL:.4,c:[.06,.05,0],h:[.04,0,0],n:[-.08,0,0],p:[0,-.07,.08],sq:0}],[1,"s",{p:[0,-.04,.04]}]]},
  /* seated prayer in the air */
  chant:{loop:true,d:2.4,glow:.9,k:[[0,"s",{lift:.42,R:[-1.15,-.12,.42],W:[-.5,1.5,0],L:[.06,-.02,.26],eL:.6,c:[.04,0,0],n:[.14,0,0],p:[0,-.36,0],fR:[.12,.16,.16,.2,1.2],fL:[-.12,.12,.2,.2,-1.2]}],[.5,"s",{lift:.5}],[1,"s",{lift:.42}]]},
  dash:{legs:1,out:.22,k:[[.2,"O",{R:[-1.5,-.12,.45],W:[-1.8,.35,0],L:[1.1,.0,.44],eL:.4,c:[.08,0,0],h:[.3,0,0],n:[-.15,0,0],p:[0,-.09,.02],lift:.1,sq:.05,fR:[-.09,.08,-.28,1,0],fL:[.09,.02,.08,.2,0]}],[1,"s",{h:[.08,0,0],lift:0,p:[0,-.07,0],sq:-.05,fR:[-.1,0,-.12,.3,-.2],fL:[.1,0,.16,0,.1]}]]}
 },
 sockets:{weapon:["W",[0,0,.92]],hand:["V",[0,0,.08]]}
}}
}
/* ================= 5b. four more on the road west: Princess Iron Fan, Erlang Shen, Lady White Bone, Judge Cui =================
   Own designs after the 16th century novel. Everything lives in one block, so its helpers never meet those of the other file. */
{
/* anatomy: limbs hang from their joint along -y, written for the left side (+x) */
const HEAD=[[-.215,.03,.03,0,.105],[-.195,.066,.06,0,.09],[-.15,.112,.106,0,.056],[-.08,.158,.156,0,.022],[.01,.186,.188],[.09,.193,.196,0,-.008],[.165,.158,.166,0,-.012],[.222,.088,.098,0,-.014],[.24,.02,.02,0,-.014]];
const headAt=y=>{let i=0;while(i<HEAD.length-2&&HEAD[i+1][0]<y)i++;const p=HEAD[i],q=HEAD[i+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1);return[lerp(p[1],q[1],k),lerp(p[2],q[2],k),lerp(p[4]||0,q[4]||0,k)]};
/* a point on the face: angle from the nose, height from the middle of the head, lift off the skin */
const onFace=(q,y,o=0)=>{const[rx,rz,cz]=headAt(y);return[sin(q)*(rx+o),.2+y,cos(q)*(rz+o)+cz]};
const visage=o=>{const t=o.tilt??.02,ey=o.eyeY??.005,open=o.open??1,es=o.eye||1,mw=o.mouth||1,line=o.line||"#1c1216",P=(q,y,l=.004)=>onFace(q,y,l);
  const l=[a(rod(.056,.066,.16,10),o.skin2,[0,-.03,-.01],1,0,{grad:.1}),a(loft(o.jaw?HEAD.map((r,i)=>i<5?[r[0],r[1]*lerp(o.jaw,1,i/5),...r.slice(2)]:r):HEAD,16,o.jaw?2.3:2.1),o.skin,[0,.2,0],[o.w||1,1,1],0,{grad:.1,c2:o.skin2,fill:2})];
  l.push(...both([
    a(ball,"#fbf6ee",P(.44,ey+t*.4,-.012),[.044*es,.029*open,.02],[0,.44,t*3],{grad:.05}),
    a(ball,o.iris,P(.43,ey+t*.4,-.0005),[.0215*es,.0265*open,.012],[0,.43,0],{grad:0,glow:o.irisGlow||0}),a(ball,"#120c10",P(.43,ey+t*.4,.005),[.011,.017*open,.009],[0,.43,0],{grad:0}),a(dot,"#ffffff",P(.47,ey+t*.4+.012,.012),.0065,0,{glow:1,grad:0}),
    a(tube([P(.2,ey-.008),P(.3,ey+.021*open),P(.46,ey+.032*open+t*.5),P(.62,ey+.02*open+t),P(.74,ey+.022*open+t*2)],[.003,.0075,.0095,.0085,.002],5,14),line,0,1,0,{grad:0}),
    a(tube([P(.28,ey-.02*open),P(.45,ey-.029*open+t*.3),P(.63,ey-.008+t*.8)],[.0015,.003,.0025],4,8),line,0,1,0,{grad:0}),
    a(tube([P(.16,ey+.062+(o.browIn||0),.003),P(.36,ey+.086+(o.browUp||0),.004),P(.62,ey+.07+t*1.6,.004)],[[.004,.007],[.006,.0105*(o.browK||1)],[.002,.002]],5,10),o.brow,0,1,0,{grad:0}),
    a(ball,o.blush||o.skin2,P(.68,ey-.052,-.012),[.036,.022,.016],[0,.68,.3],{grad:0,fill:1.7}),
    a(ball,o.skin,[.188*(o.w||1),.19,-.012],[.022,.044,.032],[0,0,-.12],{c2:o.skin2})]));
  const n=o.nose||1;
  l.push(a(tube([[0,.232,headAt(.03)[1]-.004],[0,.185,.2],[0,.155,.206]],[[.006,.006],[.0125*n,.0135],[.018*n,.0145]],7,8),o.skin,0,1,0,{grad:.1,fill:2}),
    a(tube([P(-.17*mw,-.108+(o.smile||0)),P(0,-.112),P(.17*mw,-.108+(o.smile||0))],[[.002,.002],[.008,.0075],[.002,.002]],5,10),o.lip,0,1,0,{grad:0}),a(ball,o.lip2||o.lip,P(0,-.124,-.003),[.021*mw,.0085,.01],0,{grad:0}));return l};
const hand=(y,c,k=1)=>[a(loft([[-.07,.036,.044],[-.042,.05,.056],[.028,.054,.058],[.064,.036,.038]],10,2.3),c,[0,y,-.005*k],k,0,{grad:.22}),...[-.045,-.015,.015,.043].map((o,i)=>a(ball,c,[-.002*k,y+o*k*.92,.044*k],[.048*k*(i===3||!i?.86:1),.016*k,.032*k],0,{grad:.3})),a(tube([[-.05,.05,.02],[-.066,.026,.066],[-.026,.018,.092]],[.02,.02,.012],6,6),c,[0,y,0],k,0,{grad:.1})];
const boot=(c,sole,k=1,x={})=>[a(loft([[-.075,.054,.12,0,.045],[-.045,.06,.128,0,.045],[0,.054,.092,0,.016],[.055,.048,.054,0,-.005]],10,2.5),c,0,k,0,{grad:.25}),a(slab(.112,x.thick||.03,.262,.012),sole,[0,-.07*k,.045*k],k,0,{grad:0}),...(x.toe?[a(tube([[0,-.05,.13],[0,-.035,.185],[0,.012,.215]],[.036,.024,.007],7,7),c,0,k)]:[])];
/* skirt ring hung on a waist: closed, pleated. rings [y,rx,rz,depth of the pleats] */
const frill=(key,R,n,seg=60,z1=0)=>memo("frill"+key,()=>{const P=[],I=[],K=R.length;R.forEach(([y,rx,rz,d=0],i)=>{for(let j=0;j<seg;j++){const q=j/seg*PI*2,k=1+d*(.5+.5*cos(q*n));P.push(sin(q)*rx*k,y+(i===K-1?z1*Math.max(0,-cos(q)):0),cos(q)*rz*k)}});
  for(let i=0;i<K-1;i++)for(let j=0;j<seg;j++){const p=i*seg+j,q=i*seg+(j+1)%seg;I.push(p,q,p+seg,q,q+seg,p+seg)}
  for(const i of[0,K-1]){const c=P.length/3;P.push(0,R[i][0]+(i?.05:0),0);for(let j=0;j<seg;j++){const p=i*seg+j,q=i*seg+(j+1)%seg;i?I.push(p,q,c):I.push(q,p,c)}}return solid(P,I)},44);
/* cloth panel on a ring around the waist, from angle q0 to q1 */
const panel=(key,q0,q1,r0,r1,len,ex=1,hem=()=>0,th=.024,wave=0)=>{const m=(q0+q1)/2,hx=sin(m)*r0*ex,hz=cos(m)*r0;return sheet("opanel"+[key,q0,q1,r0,r1,len,ex,th],(u,v)=>{const q=q0+(q1-q0)*u,r=lerp(r0,r1,Math.pow(v,.85))+wave*sin(u*PI*3)*v;return[sin(q)*r*ex-hx,-v*len-hem(u)*v*v,cos(q)*r-hz]},Math.max(5,Math.round(Math.abs(q1-q0)*4)),6,th)};
/* the lower strip of the same panel, a little thicker: a border that always fits */
const border=(key,q0,q1,r0,r1,len,ex,hem,v0,v1,th,wave=0)=>{const m=(q0+q1)/2,hx=sin(m)*r0*ex,hz=cos(m)*r0;return sheet("oborder"+[key,q0,q1,r0,r1,len,ex,th,v0,v1],(u,w)=>{const v=lerp(v0,v1,w),q=q0+(q1-q0)*u,r=lerp(r0,r1,Math.pow(v,.85))+wave*sin(u*PI*3)*v;return[sin(q)*r*ex-hx,-v*len-hem(u)*v*v,cos(q)*r-hz]},Math.max(5,Math.round(Math.abs(q1-q0)*4)),1,th)};
const hang=(cloth,par,m,r0,r1,len,y,o={})=>{const ex=o.ex||1,dx=sin(m)*(r1-r0)*ex,dz=cos(m)*(r1-r0),L=hyp(dx,len,dz);return cloth(par,[sin(m)*r0*ex,y,cos(m)*r0],L,Object.assign({axis:[dx,-len,dz],n:[sin(m),0,cos(m)],min:Math.max(-.05,hyp(dx,dz)/L*.45),legs:true,k:46,d:5.5,g:9,cone:.35},o))};
/* flat leaf or feather pointing down -y */
const petal=(w,len,th=.014,seg=8)=>loft([[-len,.004,.004],[-len*.82,w*.42,th*.7],[-len*.5,w,th],[-len*.2,w*.72,th],[0,w*.2,th*.8]],seg,2,24);
/* crossed collar, left over right */
const collar=(c,edge,w=.05,o={})=>{const z=o.z||.12,y1=o.y1??.39,y0=o.y0??.06,x=o.x||.1;return[a(tube([[x,y1,-.03],[x*.92,y1-.035,z*.55],[.0,(y1+y0)/2+.05,z+.028],[-x*1.05,y0,z*.86]],[[w*.5,.016],[w*.55,.017],[w*.55,.018],[w*.5,.014]],8,16),c,0,1,0,{grad:.1}),a(tube([[-x,y1,-.03],[-x*.92,y1-.035,z*.55],[-.012,(y1+y0)/2+.075,z+.012]],[[w*.5,.015],[w*.55,.016],[w*.5,.014]],8,14),edge,0,1,0,{grad:.1})]};
/* small flying things and floating books follow their place softly */
const drift=(o,to,k,dt)=>{if(!o.on){o.p.copy(to);o.on=true}o.p.x=damp(o.p.x,to.x,k,dt);o.p.y=damp(o.p.y,to.y,k,dt);o.p.z=damp(o.p.z,to.z,k,dt);return o.p};
const HOLD=[.49,"l",{}];
/* ---------------- Princess Iron Fan: lady of the Plantain Cave, wind in her sleeves ---------------- */
{const C={jade:"#2f9c7c",jade2:"#0f4d49",leaf:"#63cc66",leaf2:"#22824a",tip:"#c3cf55",rib:"#e6e6a0",iv:"#f8eed8",iv2:"#cbb289",red:"#cf4630",red2:"#7c1d1f",gold:"#e6b24e",iron:"#34383f",skin:"#f8d9c2",skin2:"#dda184",hair:"#211e2c",hair2:"#3b4668"};
const LEN=1.36,N=9,wide=s=>.375*Math.pow(sin(PI*clamp(s*.9+.055,0,1)),.6)*(1-.12*s);
/* one strip of the leaf between two veins; the strips lie like shingles and end in a torn, wavy edge */
const strip=(i,vein)=>{const s0=i/N,s1=(i+1.28)/N,cut=[0,.1,.02,.14,0,.08,.16,.03,.12][i],f=(u,v)=>{const s=lerp(s0,Math.min(1,s1),u),e=v*wide(Math.min(1,s))*(1-cut-.2*Math.pow(Math.abs(u*2-1),3)*v),r=lerp(.22,1.5,Math.pow(s,1.3));return[.008+e,s*LEN+e*r,-.34*e*e+(u-.5)*-.05*v+.02*sin(v*5+i*1.7)*v]};
  return vein?tube([0,.3,.6,.9].map(v=>f(.42,v)),[.013,.012,.008,.003],4,9):sheet("fanleaf"+i,f,3,6,.016)};
const seg=j=>{const l=[];for(let i=j*3;i<j*3+3;i++)l.push(a(strip(i),i%2?C.leaf:"#52bb5c",0,1,0,{c2:C.leaf2,grad:.05,glow:.1}),a(strip(i,1),C.rib,0,1,0,{grad:0,glow:.1}));
  const m=xf(both(l),[0,-j*LEN/3,0],[0,0,0]);m.push(a(rod(lerp(.03,.011,j/3),lerp(.03,.011,(j+1)/3),LEN/3+.05,7),C.rib,[0,LEN/6,0],1,0,{c2:"#a9b45e",grad:.1}));
  if(j===2)m.push(a(tube([[0,LEN/3-.05,0],[.01,LEN/3+.1,-.02],[.03,LEN/3+.27,-.09]],[[.06,.01],[.075,.011],[.004,.004]],7,8),C.tip,0,1,0,{c2:C.leaf,grad:0}));return m};
DEF.mage={wide:[.55,.2],color:"#7fe0b0",tip:[1.62,.1],ink:"#0f211f",rimCol:"#d8ffe9",footMax:.3,
 rig:{hip:.84,hipW:.09,thigh:.39,shin:.39,shX:.19,shY:.33,ua:.27,fa:.26,neck:.43,chest:.13},
 build({add,face,pair,group,cloth,rig,B}){
  add("hips","hips",()=>[a(loft([[-.12,.16,.145],[0,.15,.13],[.12,.128,.11]],14),C.iv2)]);
  /* high waisted: ivory pleats under a jade gown that opens in front and drags a train behind */
  const sk=cloth("hips",[0,.13,0],.72,{k:56,d:4.6,g:8,cone:.87});
  add(sk,"skirt",()=>[a(frill("fanSk",[[.04,.13,.112,0],[-.14,.17,.155,.05],[-.42,.235,.225,.13],[-.74,.32,.31,.2]],15,60,-.02),C.iv,0,1,0,{c2:C.iv2,grad:.12})]);
  const hem=u=>-.03+.05*Math.abs(sin(u*PI*2));
  [["L",1.42,.72,.62,.35],["R",-1.42,.72,.62,.35],["B",PI,.9,.78,.6]].forEach(([n,m,w,len,r1])=>{const s=hang(cloth,"hips",m,.14,r1,len,.12,{ex:1.05,k:36,d:4.2,g:8,wob:1});
    add(s,"gown"+n,()=>[a(panel("fan"+n,m-w,m+w,.14,r1,len,1.05,hem,.022,.02),C.jade,0,1,0,{c2:C.jade2,grad:.1}),a(border("fan"+n,m-w,m+w,.14,r1,len,1.05,hem,.93,1,.034,.02),C.gold,0,1,0,{grad:.1}),a(border("fanb"+n,m-w,m+w,.14,r1,len,1.05,hem,.87,.905,.032,.02),C.iv,0,1,0,{grad:.1})])});
  add("chest","chest",()=>[a(loft([[-.06,.135,.115],[.05,.15,.125],[.18,.175,.135],[.28,.17,.12],[.35,.1,.085],[.4,.058,.058]],14,2.1),C.jade,0,1,0,{c2:C.jade2}),a(loft([[.3,.1,.105],[.4,.057,.06]],12),C.skin,[0,0,.012],1),...collar(C.iv,C.iv2,.06,{z:.115,x:.095,y1:.385,y0:.07}),
    /* wide cinnabar sash, iron clasp shaped like a seed pod */
    a(loft([[-.06,.142,.122],[-.03,.156,.134],[.045,.16,.137],[.075,.15,.128]],16),C.red,0,1,0,{c2:C.red2}),...[-.045,.06].map(y=>a(ring(.15,.008,24,5),C.gold,[0,y,0],[1.02,.88,1],[PI/2,0,0])),a(ball,C.iron,[0,.008,.142],[.05,.05,.022],0,{grad:.1}),a(ring(.036,.008,12,5),C.gold,[0,.008,.158]),
    /* mantle of plantain leaves over the shoulders */
    ...around(11,(x,z,q,i)=>a(petal(.066,.235,.013),i%2?C.jade:C.leaf,[x*.12,.352,z*.1],1,yxz(-.72-.16*Math.abs(x),q),{c2:i%2?C.jade2:C.leaf2,grad:0}),.285),...around(11,(x,z,q,i)=>a(tube([[0,-.02,.014],[0,-.12,.017],[0,-.22,.012]],[.004,.006,.002],4,6),C.gold,[x*.12,.352,z*.1],1,yxz(-.72-.16*Math.abs(x),q),{grad:0}),.285)]);
  [.35,-.3].forEach((q,i)=>{const s=cloth("chest",[sin(q)*.1,-.03,.13],.5-i*.08,{axis:[sin(q)*.12,-1,.16],n:[0,0,1],min:.16,legs:false,k:16,d:2.8,g:9,wob:2});add(s,"tie"+i,()=>[a(sheet("fanTie"+i,(u,v)=>[(u-.5)*lerp(.05,.075,v),-v*(.5-i*.08)-Math.abs(u-.5)*.06*v,.03*sin(v*6)*v],2,7,.016),C.red,0,1,0,{c2:C.red2,grad:.1}),a(ball,C.gold,[0,-(.5-i*.08)-.015,.0],[.03,.02,.018])])});
  pair("u",()=>[a(loft([[.03,.04],[0,.07],[-.12,.068],[-.27,.066]],10),C.jade,0,1,0,{c2:C.jade2}),a(ring(.07,.009,12,5),C.gold,[0,-.24,0],1,[PI/2,0,0])]);
  pair("f",()=>[a(loft([[.02,.064,.064],[-.08,.08,.085],[-.17,.1,.115],[-.21,.108,.13]],12),C.iv,0,1,0,{c2:C.iv2,grad:.1}),a(ring(.112,.011,16,5),C.gold,[0,-.208,0],[.98,1.16,1],[PI/2,0,0]),a(rod(.032,.034,.1,8),C.skin,[0,-.2,0]),...hand(-.258,C.skin,.95),a(ring(.036,.008,10,5),C.jade,[0,-.215,0],1,[PI/2,0,0],{glow:.2})]);
  /* water sleeves: two lengths, the second drags after the first */
  rig.extra.sl=[1,-1].map(s=>{const s1=cloth(s>0?"fL":"fR",[0,-.16,0],.42,{axis:[0,-.25,-1],k:7,d:3.2,g:15,wob:1.6}),s2=cloth(s1.g,[0,-.1,-.4],.44,{axis:[0,-.1,-1],k:3,d:2.6,g:13,wob:2.6});
    add(s1,"slv1",()=>[a(sheet("fanS1",(u,v)=>[.012*sin(v*6+u*3),lerp(.1,-.07-.03*v,u)-v*.04,-v*(.2+.24*Math.pow(u,.8))],5,6,.018),C.iv,0,1,0,{c2:C.iv2,grad:.05})]);
    add(s2,"slv2",()=>[a(sheet("fanS2",(u,v)=>[.02*sin(v*5),lerp(.07,-.06,u)*lerp(1,.75,v)+.02*sin(v*7),-v*(.42+.05*sin(u*PI))+.04],4,8,.016),C.iv,0,1,0,{c2:C.iv2,grad:.05}),a(sheet("fanS2b",(u,w)=>{const v=lerp(.86,1,w);return[.02*sin(v*5),lerp(.07,-.06,u)*lerp(1,.75,v)+.02*sin(v*7),-v*(.42+.05*sin(u*PI))+.04]},4,1,.028),C.jade,0,1,0,{grad:0})]);return[s1,s2]});
  pair("s",()=>[a(loft([[.02,.055],[-.2,.05],[-.38,.045]],8),C.iv2)]);pair("o",()=>[...boot(C.red,C.iv,.88,{toe:1})]);
  face("head","head",HEADS.mage);
  const h1=cloth("head",[0,.18,-.19],.42,{axis:[0,-1,-.12],n:[0,0,-1],min:.06,k:22,d:3.6,g:12,cone:.3}),h2=cloth(h1.g,[0,-.41,-.045],.42,{axis:[0,-1,0],n:[0,0,-1],min:-.05,k:9,d:3,g:12,cone:.3});
  face(h1,"hair1",()=>[sf(tube([[0,.08,.03],[0,-.1,0],[0,-.27,-.03],[0,-.43,-.045]],[[.1,.05],[.112,.05],[.078,.04],[.04,.03]],16,16),"#2a2636",0,1,0,{c2:"#46557a"}),a(ring(.043,.012,12,5),C.red,[0,-.4,-.044],[1.1,.9,1],[PI/2,0,0])]);
  face(h2,"hair2",()=>[sf(tube([[0,.02,0],[0,-.12,-.01],[0,-.3,0],[0,-.44,.02]],[[.042,.03],[.066,.038],[.05,.028],[.004,.003]],16,16),"#46557a",0,1,0,{c2:"#2a2636"})]);
  /* the plantain-leaf fan: black iron stem with a red cord, three springy lengths of leaf */
  add("W","stem",()=>[a(rod(.021,.021,.72,8),C.iron,[0,-.02,0],1,0,{grad:.1}),a(rod(.029,.029,.17,8),C.red,[0,0,0],1,0,{c2:C.red2}),a(ball,C.gold,[0,-.4,0],[.036,.044,.036]),a(ring(.03,.009,10,5),C.gold,[0,.12,0],1,[PI/2,0,0]),a(loft([[.26,.024],[.3,.05],[.34,.056],[.39,.03]],10),C.gold,0,1,0,{c2:"#a8702a"}),a(tube([[0,.34,0],[.055,.4,0],[.09,.47,.01]],[.02,.024,.004],6,7),C.gold),a(tube([[0,.34,0],[-.055,.4,0],[-.09,.47,.01]],[.02,.024,.004],6,7),C.gold)],{tip:true});
  const f1=cloth("W",[0,0,.36],LEN/3,{axis:[0,0,1],k:520,d:17,g:3,cone:.95}),f2=cloth(f1.g,[0,0,LEN/3],LEN/3,{axis:[0,0,1],k:300,d:10,g:3,cone:.86}),f3=cloth(f2.g,[0,0,LEN/3],LEN/3,{axis:[0,0,1],k:190,d:7,g:3,cone:.8});
  [f1,f2,f3].forEach((s,j)=>add(s,"leaf"+j,()=>seg(j),{tip:true}));rig.extra.fan=[f1,f2,f3];f2.pre.setFromEuler(new T.Euler(.1,0,0));f3.pre.setFromEuler(new T.Euler(.17,0,0));
  const ts=cloth("W",[0,0,-.42],.24,{axis:[0,0,-1],k:0,d:2.4,g:14});add(ts,"tassel",()=>[a(tube([[0,0,0],[.015,-.08,0],[0,-.14,0]],.009,5,6),C.red),a(loft([[-.27,.03],[-.17,.024],[-.13,.014]],8),C.red,0,1,0,{c2:C.red2})],{tip:true});
 },
 base:{R:[-1.12,-.3,.43],W:[-.62,1.18,.25],L:[.55,-.16,.33],eL:.25,c:[-.02,.06,0],h:[0,-.1,.02],n:[.02,.06,.05],fR:[-.08,0,-.04,0,-.2],fL:[.1,0,.06,0,.25]},
 run:{R:[-1.5,-.22,.42],W:[-2.35,.42,.5],L:[1.2,-.18,.46],eL:.3,c:[.04,0,0]},
 gait:{T:.4,stride:.75,lean:.2,bob:.028,lift:.16,twist:.14,sw:[.1,.02,.35,.08],roll:.04},
 idle(P,t){P[24]+=sin(t*1.1)*.05;P[25]+=sin(t*1.1+.6)*.09;P[19]+=sin(t*.9)*.08;P[14]+=sin(t*.6)*.04},
 pose:{carry:{R:[-1.7,-.12,.45],W:[-2.7,.12,.3],L:[1.2,.05,.48],eL:.5,c:[.1,-.1,0]},
  up:{R:[-.42,.3,.4],W:[.08,1.42,0],L:[.5,.1,.42],eR:.5,eL:.5,c:[-.14,0,0],n:[-.12,0,0]},
  fwd:{R:[-.25,.02,.52],W:[.1,.62,0],L:[.35,-.02,.5],g:.0,eR:.4,eL:.4,c:[.12,.1,0],n:[-.05,-.1,0]},
  wide:{R:[-1.25,-.02,.54],W:[-1.35,.06,1.45],L:[1.3,.05,.5],eR:.4,eL:.6},
  back:{R:[-2,.18,.44],W:[-2.1,.75,1.1],L:[.4,-.02,.46],eR:.5,c:[-.06,-.6,0],n:[0,.45,0]},
  over:{R:[-.18,.44,.32],W:[0,2.35,0],L:[.4,.4,.34],eR:.7,eL:.7,g:1,gz:-.24,c:[-.34,0,0],n:[.12,0,0]},
  down:{R:[-.08,-.2,.54],W:[0,-.3,0],g:1,gz:-.24,c:[.42,.05,0],n:[-.3,0,0]},
  win:{R:[-.75,.38,.4],W:[-.35,1.3,0],L:[.35,.05,.3],eR:.5,eL:.7,c:[-.1,.05,0],n:[-.08,0,.1]}},
 moves:{
  /* forehand: the flat of the leaf pushes a wall of air from right to left */
  attack1:{k:[[.2,"O",{R:[-1.95,.08,.45],W:[-2,.42,.8],L:[.35,-.02,.48],eR:.4,c:[-.04,-.62,0],h:[0,-.25,0],n:[0,.55,0],p:[0,-.03,-.09],...STEP_L}],[.29,"s",{W:[-2.15,.5,.85]}],[.41,"I",{R:[-.02,-.02,.56],W:[.12,.06,1.02],L:[1.75,-.08,.46],c:[.18,.42,0],h:[.06,.2,0],n:[-.08,-.38,0],p:[0,-.09,.17],sq:.04}],[.48,"l",{W:[.2,.05,1.02]}],[.68,"o",{R:[.6,-.06,.47],W:[1.45,.22,.9],c:[.12,.72,0],n:[-.02,-.6,0],sq:0}],[1,"s",{W:[1.3,.5,.7],R:[.4,-.12,.42],c:[.05,.45,0],n:[0,-.38,0],p:[0,-.05,.08]}]]},
  /* backhand, returning over the same arc */
  attack2:{k:[[.2,"O",{R:[.72,.06,.42],W:[1.75,.42,-.8],L:[1.5,-.18,.36],eR:.6,c:[-.02,.66,0],h:[0,.26,0],n:[0,-.55,0],p:[.02,-.04,-.07],...STEP_R}],[.29,"s",{W:[1.9,.5,-.85]}],[.41,"I",{R:[-.5,-.02,.57],W:[-.12,.06,-1.02],L:[1.1,.02,.5],eR:.35,c:[.16,-.32,0],h:[.06,-.2,0],n:[-.06,.28,0],p:[-.02,-.09,.17],sq:.04}],[.48,"l",{W:[-.2,.05,-1.02]}],[.68,"o",{R:[-1.3,.02,.52],W:[-1.5,.24,-.9],c:[.1,-.68,0],n:[0,.55,0],sq:0}],[1,"s",{W:[-1.3,.6,-.3],R:[-1.2,-.12,.46],c:[.04,-.35,0],n:[0,.3,0],p:[0,-.05,.07]}]]},
  /* the great wave: both hands, leaf far behind her head, then the whole blade thrown forward */
  attack3:{glow:.5,k:[[.2,"O",{R:[-.2,.44,.28],W:[-.05,2.3,0],g:1,gz:-.24,eR:.8,eL:.8,c:[-.34,-.05,0],h:[-.12,0,0],n:[.14,0,0],p:[0,.02,-.12],lift:.06,sq:.07,...STEP_L}],[.32,"s",{W:[-.05,2.62,0],c:[-.42,-.05,0],lift:.12,sq:.09}],[.43,"I",{R:[-.08,-.08,.56],W:[0,.06,0],eR:.3,eL:.3,c:[.4,.04,0],h:[.18,0,0],n:[-.3,0,0],p:[0,-.19,.24],lift:0,sq:-.1}],[.55,"l",{sq:-.07}],[.74,"o",{R:[-.08,-.24,.54],W:[0,-.34,0],c:[.46,.04,0],p:[0,-.2,.24],sq:.02}],[1,"s",{g:0,L:[.9,-.1,.44],W:[-.1,.2,0],c:[.14,.04,0],h:[.05,0,0],n:[-.08,0,0],p:[0,-.08,.1],sq:0}]]},
  channel:{loop:true,d:.62,glow:1,k:[[0,"s",{R:[-.75,.06,.5],W:[-.75,.75,1.2],L:[1,.02,.5],eR:.4,eL:.5,c:[.08,-.3,0],n:[0,.25,0],p:[0,-.09,.05],...STEP_L}],[.5,"s",{R:[.12,.06,.5],W:[.75,.75,1.2],c:[.08,.3,0],n:[0,-.25,0]}],[1,"s",{R:[-.75,.06,.5],W:[-.75,.75,1.2],c:[.08,-.3,0],n:[0,.25,0]}]]},
  dash:{legs:1,out:.18,k:[[.2,"O",{R:[-1.75,.02,.46],W:[-2.85,.05,.2],L:[1.3,.1,.5],eL:.6,c:[.05,0,0],h:[.35,0,0],n:[-.2,0,0],p:[0,-.08,.02],lift:.16,sq:.06,fR:[-.08,.14,-.3,1,0],fL:[.08,.06,.04,.6,0]}],[.75,"s",{lift:.12}],[1,"o",{h:[.08,0,0],n:[-.04,0,0],p:[0,-.09,0],lift:0,sq:-.05,fR:[-.1,0,-.12,.3,-.2],fL:[.1,0,.16,0,.1]}]]}
 },
 sockets:{weapon:["W",[0,0,1.35]],hand:["V",[0,0,.05]]}
}}
/* ---------------- Erlang Shen: the hunter with a third eye, upright as a drawn line ---------------- */
{const C={sl:"#8799ab",sl2:"#465364",dk:"#222b3d",dk2:"#141a26",sv:"#dfe6ea",sv2:"#8496a8",gold:"#edb94a",gold2:"#a06a22",cape:"#5d6b7e",lin:"#d98a4e",skin:"#efc8a5",skin2:"#d39c74",hair:"#1b1c26",hair2:"#39445e",lea:"#4a3930",white:"#f4f1e6",eye:"#ffd76a"};
DEF.hunter={spinAt:.76,color:"#ffd984",ink:"#10151f",rimCol:"#dcebff",leftFirst:true,
 rig:{hip:.9,hipW:.105,thigh:.42,shin:.42,ankle:.08,shX:.225,shY:.36,ua:.285,fa:.27,neck:.46,chest:.125},
 build({add,face,pair,group,cloth,rig}){
  add("hips","hips",()=>[a(loft([[-.15,.155,.135],[-.02,.165,.14],[.13,.14,.118]],12),C.dk),a(loft([[-.012,.172,.145],[.042,.166,.14]],14),C.lea),a(slab(.085,.07,.03,.014),C.sv,[0,.016,.142]),a(ball,C.gold,[0,.016,.16],[.02,.02,.01],0,{glow:.2}),...[.7,-.7,1.3,-1.3].map(q=>a(slab(.045,.04,.02,.006),C.sv,[sin(q)*.17,.016,cos(q)*.143],1,[0,q,0]))]);
  /* hunting coat, slit four ways so that he can ride */
  const hem=u=>.03*cos((u-.5)*PI);
  [["F",.42,.36,.42,.22],["G",-.42,.36,.42,.22],["L",1.5,.6,.48,.27],["R",-1.5,.6,.48,.27],["B",PI,.82,.52,.32]].forEach(([n,m,w,len,r1])=>{const s=hang(cloth,"hips",m,.15,r1,len,.06,{ex:1.1,k:52,d:5.4,g:9});
    add(s,"coat"+n,()=>[a(panel("erl"+n,m-w,m+w,.15,r1,len,1.1,hem,.024),C.sl,0,1,0,{c2:C.sl2,grad:.1}),a(border("erl"+n,m-w,m+w,.15,r1,len,1.1,hem,.89,1,.036),C.sv,0,1,0,{c2:C.sv2,grad:.1})])});
  add("chest","chest",()=>[a(loft([[-.06,.145,.12],[.06,.165,.132],[.2,.205,.15],[.31,.2,.138],[.385,.11,.095],[.43,.066,.066]],14,2.2),C.sl,0,1,0,{c2:C.sl2}),...collar(C.white,C.sv2,.045,{z:.13,x:.1,y1:.415,y0:.1}),
    /* polished mirror over the heart, held by crossed straps */
    ...both([a(tube([[.19,.33,.03],[.12,.25,.15],[.05,.2,.15]],[[.02,.01]],5,8),C.lea),a(tube([[.18,.02,.06],[.11,.09,.14],[.05,.15,.15]],[[.02,.01]],5,8),C.lea)]),a(loft([[-.014,.078],[0,.084],[.012,.07]],16),C.sv,[0,.178,.176],1,[PI/2-.08,0,0],{c2:C.sv2}),a(ring(.078,.01,18,5),C.gold,[0,.178,.186],1,[-.08,0,0]),a(ball,"#ffffff",[-.022,.2,.19],[.022,.012,.006],[0,0,.6],{glow:.6,grad:0}),
    a(loft([[-.07,.15,.126],[-.03,.16,.136],[.03,.158,.134]],14),C.dk)]);
  pair("u",()=>[a(loft([[.045,.05],[0,.078],[-.13,.07],[-.285,.056]],10),C.sl,0,1,0,{c2:C.sl2})],()=>xf([0,1,2].flatMap(i=>[a(loft([[-.06,.118-i*.012,.122-i*.012],[-.01,.1-i*.012,.106-i*.012],[.03,.05,.055]],10,2.4),C.sv,[.0,-.02-i*.052,0],1,0,{c2:C.sv2,grad:.15}),a(ring(.118-i*.012,.008,14,4),C.gold,[0,-.078-i*.052,0],[1,1.03,1],[PI/2,0,0])]).reverse(),[.02,.045,0],[0,0,-.2]));
  pair("f",()=>[a(loft([[.02,.056],[-.07,.062],[-.22,.046]],10),C.dk),a(loft([[-.055,.07],[-.13,.066],[-.205,.056]],10),C.sv,0,1,0,{c2:C.sv2}),...[-.06,-.2].map(y=>a(ring(.068+y*.05,.008,12,4),C.gold,[0,y,0],1,[PI/2,0,0])),...hand(-.268,C.skin,1.08)]);
  pair("t",()=>[a(loft([[.05,.088],[-.12,.1],[-.3,.076],[-.42,.066]],10),C.dk,0,1,0,{c2:C.dk2})]);
  pair("s",()=>[a(loft([[.07,.082],[.02,.088],[-.1,.084],[-.28,.06],[-.4,.062]],10),C.dk2),a(loft([[.075,.04,.02],[.03,.056,.026],[-.12,.05,.024],[-.28,.026,.016]],8,2.4),C.sv,[0,0,.066],1,[.05,0,0],{c2:C.sv2}),...[.045,-.32].map(y=>a(ring(.086+(y<0?-.022:0),.01,12,5),C.gold,[0,y,0],1,[PI/2,0,0]))]);
  pair("o",()=>[...boot(C.dk2,C.lea,1.06),a(ring(.052,.007,12,4),C.gold,[0,-.025,.09],[1,1.2,1],[PI/2-.35,0,0])]);
  face("head","head",()=>[...HEADS.hunter(),
    /* cap of the three mountains: a silver band and three plain peaks */
    a(loft([[0,.193,.2],[.03,.189,.196],[.062,.165,.17],[.088,.12,.122],[.095,.07,.07]],22),C.sl,[0,.338,-.022],1,[-.14,0,0],{c2:C.sl2}),a(ring(.194,.0085,26,5),C.gold,[0,.34,-.022],[1,1.03,1],[PI/2-.14,0,0]),
    /* ridges as a scroll painter stacks them: far blue ones behind, one pale summit in front */
    ...[[.0,.165,.088,.17,C.sv,C.sv2],[.52,.115,.078,.178,C.sl,C.sl2],[-.52,.115,.078,.178,C.sl,C.sl2],[1.02,.07,.07,.182,C.sv,C.sv2],[-1.02,.07,.07,.182,C.sv,C.sv2]].map(([q,h,w,r,c,c2],i)=>a(loft([[0,w,.013],[h*.3,w*.8,.016],[h*.5,w*.52,.016],[h*.62,w*.46,.015],[h*.85,w*.24,.013],[h,w*.1,.008]],10,2.4),c,[sin(q)*(r+.012),.372+cos(q)*.02,cos(q)*(r+(i?.004:.016))-.03],1,yxz(-.2,q),{c2,grad:0})),
    a(tube([[-.05,.402,.178],[-.018,.41,.186],[.018,.402,.187],[.055,.412,.178]],[.002,.006,.006,.002],5,10),C.gold,0,1,0,{glow:.2,grad:0}),
    ...xf([sf(loft([[0,.062],[.06,.078],[.13,.07],[.18,.03],[.19,.005]],20),"#272a3a",0,1,0,{c2:"#11131c"}),a(ring(.066,.016,14,5),C.sl2,[0,.012,0],1,[PI/2,0,0]),a(rod(.01,.01,.36,6),C.gold,[0,.06,0],1,[0,0,PI/2],{glow:.15}),...[-1,1].map(s=>a(ball,C.sv,[s*.18,.06,0],[.02,.02,.02]))],[0,.42,-.1],[-.5,0,0])]);
  /* the third eye: a gold seam while it sleeps, a lamp when it opens */
  const ey=rig.extra.eye=group("head");ey.position.set(0,.29,.17);ey.rotation.x=-.12;
  const lid=rig.extra.lid=group(ey),ball3=rig.extra.ball=group(ey),ray=rig.extra.ray=group(ey);
  add(lid,"lid",()=>[a(tube([[0,-.05,.002],[0,0,.009],[0,.054,-.004]],[[.003,.003],[.0085,.007],[.003,.003]],6,10),C.gold,0,1,0,{glow:.5,grad:0})],{line:false});
  add(ball3,"eye",()=>[a(ball,"#2a1c10",[0,0,0],[.04,.062,.014],0,{grad:0}),a(ball,"#fff3c8",[0,0,.006],[.032,.053,.014],0,{glow:.75,grad:0}),a(ball,"#ffb52e",[0,0,.013],[.021,.03,.011],0,{glow:1.1,grad:0,c2:"#ff7a1e"}),a(ball,"#20140a",[0,0,.02],[.007,.022,.007],0,{grad:0})],{line:false,cast:false});
  add(ray,"ray",()=>[a(loft([[.055,.002],[.09,.009],[.34,.001]],6),"#ffe7a0",[0,0,.022],1,0,{glow:1.7,grad:0}),...[-1,1].map(s=>a(loft([[.045,.002],[.07,.008],[.2,.001]],6),"#ffe7a0",[0,0,.022],1,[0,0,s*PI/2],{glow:1.7,grad:0})),...[-1,1].map(s=>a(loft([[.055,.0015],[.075,.006],[.15,.001]],6),"#ffe7a0",[0,0,.022],1,[0,0,s*.72],{glow:1.4,grad:0}))],{line:false,cast:false});
  const hr=cloth("head",[0,.3,-.21],.4,{axis:[0,-1,-.25],n:[0,0,-1],min:.08,k:24,d:3.6,g:12,cone:.3});
  face(hr,"tail",()=>[sf(tube([[0,.05,.03],[0,-.1,-.02],[0,-.26,-.06],[0,-.42,-.1]],[[.045,.034],[.064,.038],[.046,.027],[.004,.003]],8,12),C.hair,0,1,0,{c2:C.hair2,grad:.05})]);
  /* half cape from the left shoulder, two lengths, copper lining */
  const cw=(v,s)=>lerp(.17,.27,v)*(1+.12*s),c1=cloth("chest",[.1,.36,-.1],.46,{axis:[.16,-1,-.24],n:[0,0,-1],min:.12,k:30,d:4.4,g:10,cone:.25}),c2=cloth(c1.g,[.066,-.44,-.1],.44,{axis:[.05,-1,-.1],n:[0,0,-1],min:.02,k:15,d:3.4,g:10,cone:.25});
  const cape=(lo)=>(u,v)=>{const x=(u-.5)*2,V=lo?.5+v*.5:v*.52;return[x*cw(V,0)+(lo?.03*v:.066*v),(lo?-v*.46:-v*.47+.02)-(lo?.07*(1-u)*v:0),(lo?-.05*v:-.1*v)-.035*x*x+.022*cos(x*8)*V]};
  add(c1,"cape1",()=>[a(sheet("erlC1",cape(0),10,5,.022),C.cape,0,1,0,{c2:C.sl2,grad:0}),a(sheet("erlC1i",(u,v)=>{const p=cape(0)(.03+u*.94,v);return[p[0],p[1],p[2]+.016]},10,5,.012),C.lin,0,1,0,{grad:.2}),/* his mark, stitched in gold where those he passes will see it */
    a(ring(.085,.011,20,5),C.gold,[.04,-.27,-.082],[1.25,.62,1],[.2,0,0],{glow:.25,grad:0}),a(ball,C.gold,[.04,-.27,-.082],[.03,.04,.014],[.2,0,0],{glow:.35,grad:0}),...[-.5,0,.5].map(r=>a(loft([[0,.009,.007],[.055,.002,.002]],5),C.gold,[.04+sin(r)*.085,-.27+cos(r)*.066,-.07],1,[.2,0,-r],{glow:.25,grad:0})),
    a(ball,C.sv,[.1,.03,.05],[.05,.05,.035],0,{c2:C.sv2}),a(ring(.036,.009,12,5),C.gold,[.1,.035,.08])]);
  add(c2,"cape2",()=>[a(sheet("erlC2",cape(1),10,5,.022),C.cape,0,1,0,{c2:C.sl2,grad:0}),a(sheet("erlC2i",(u,v)=>{const p=cape(1)(.03+u*.94,v);return[p[0],p[1],p[2]+.016]},10,5,.012),C.lin,0,1,0,{grad:.2}),a(sheet("erlC2h",(u,w)=>cape(1)(u,lerp(.87,1,w)),10,1,.034),C.sv,0,1,0,{c2:C.sv2,grad:0})]);
  /* quiver low on the right hip */
  const qv=cloth("hips",[-.17,.02,-.09],.3,{axis:[-.2,-1,-.45],k:60,d:7,g:8,cone:.8});
  add(qv,"quiver",()=>xf([a(loft([[-.34,.04],[-.3,.052],[.08,.066],[.11,.06]],10),C.dk,0,1,0,{c2:C.dk2}),...[-.27,.06].map(y=>a(ring(.06+y*.02,.011,12,5),C.sv,[0,y,0],1,[PI/2,0,0])),...[[.02,.02],[-.025,.015],[.0,-.028],[.035,-.015],[-.03,-.02]].flatMap(([x,z],i)=>[a(rod(.006,.006,.2,4),C.lea,[x,.18,z]),...[0,2.1,4.2].map(q=>a(slab(.034,.085,.006,.002),i===1?C.gold:C.white,[x+sin(q)*.016,.235,z+cos(q)*.016],1,[0,q+PI/2,0],{grad:0}))])],[0,-.02,0],[.4,0,-.18]));
  /* the gold bow: short, strongly recurved, cloud-curl tips */
  add("V","bow",()=>[a(tube([[0,-.9,-.13],[0,-.83,-.2],[0,-.72,-.21],[0,-.5,-.09],[0,-.25,.025],[0,-.1,.02],[0,0,0],[0,.1,.02],[0,.25,.025],[0,.5,-.09],[0,.72,-.21],[0,.83,-.2],[0,.9,-.13]],[[.012,.012],[.018,.02],[.02,.024],[.022,.034],[.026,.044],[.028,.034],[.03,.032],[.028,.034],[.026,.044],[.022,.034],[.02,.024],[.018,.02],[.012,.012]],8,48),C.gold,0,1,0,{c2:C.gold2,grad:0,glow:.08}),a(loft([[-.085,.038],[0,.044],[.085,.038]],9),C.dk),...[.11,-.11,.36,-.36].map(y=>a(ring(.036,.011,10,5),C.sv,[0,y,Math.abs(y)>.2?-.02:.02],1,[PI/2,0,0])),
    ...[1,-1].flatMap(s=>[a(ring(.034,.012,12,5,PI*1.5),C.gold,[0,s*.915,-.1],1,[0,PI/2,s>0?.3:PI-.3],{glow:.1}),a(tube([[0,s*.18,.03],[0,s*.3,.095],[0,s*.42,.06]],[.012,.014,.003],5,8),C.gold)])]);
  rig.extra.str=[0,1].map(()=>{const g=group("V");add(g,"string",()=>[a(rod(.006,.006,1,4),"#fff6dc",[0,-.5,0],1,0,{glow:.5,grad:0})],{line:false,cast:false});return g});
  const ar=rig.extra.arrow=group("V");add(ar,"arrow",()=>[a(rod(.0105,.0105,.84,5),C.white,[0,.42,0]),a(loft([[.8,.012,.012],[.85,.04,.014],[1,.002,.002]],4,2,20),"#ffe9ae",0,1,0,{glow:1.1,grad:0}),...[0,1,2].map(i=>a(slab(.05,.13,.006,.002),i?C.white:C.gold,[sin(i*2.1)*.025,.09,cos(i*2.1)*.025],1,[0,i*2.1+PI/2,0],{grad:0}))],{tip:true});
 },
 show:{L:[1.35,-.5,.46],V:[1.75,-.28,.5],R:[-1.3,-.5,.32]},
 base:{L:[1.2,-.34,.42],V:[1.5,.08,.2],R:[-1.5,-.5,.28],eL:.15,eR:.5,c:[-.03,-.08,0],h:[0,-.06,0],n:[.02,.04,0],d:0,dr:.1,p:[0,0,0],fR:[-.13,0,-.05,0,-.35],fL:[.13,0,.08,0,.3]},
 run:{L:[1.25,-.26,.42],V:[.7,-.6,.5],R:[-1.4,-.32,.38],c:[.02,0,0]},
 gait:{T:.42,stride:1.12,lean:.2,bob:.045,lift:.3,twist:.18,sw:[.85,.08,.2,.03],roll:.05},
 idle(P,t){P[13]+=Math.max(0,sin(t*.7)-.7)*1.3-Math.max(0,-sin(t*.7)-.75)*1.1},
 pose:{carry:{L:[1.5,-.1,.46],V:[1.7,-.2,1.2],R:[-1.8,-.15,.44],c:[.1,0,0]},
  up:{L:[.1,.22,.52],V:[.75,.5,.05],R:[-.6,.1,.3],d:1,dr:.56,eR:1,x:[1,1],c:[-.12,-.78,0],n:[-.05,.72,0]},
  fwd:{L:[.12,.08,.54],V:[.75,.06,.05],d:0,R:[-1.85,.04,.48],eR:.8,x:[0,1],c:[.02,-.78,0],n:[-.02,.72,0]},
  wide:{L:[1.2,-.02,.52],V:[1.3,0,1.3],R:[-1.2,-.05,.5],eR:.5},
  back:{L:[.12,.06,.52],V:[.8,.05,.05],d:1,dr:.62,eR:1,x:[1],c:[0,-.8,0],n:[0,.75,0]},
  over:{L:[.2,.38,.42],V:[.5,1,.05],R:[-.5,.3,.34],d:1,dr:.56,eR:.95,x:[1,1],c:[-.28,-.5,0],n:[-.12,.45,0]},
  down:{L:[.2,-.12,.52],V:[.5,-.6,.1],d:0,R:[-1.7,-.05,.44],x:[0,1],c:[.35,-.5,0],n:[-.2,.45,0]},
  win:{L:[.9,.4,.42],V:[.6,.3,.2],R:[-1.5,-.5,.28],eL:.6,eR:.5,x:[0,1],c:[-.1,.05,0],n:[-.12,0,0]}},
 moves:{
  attack1:{at:.4,k:[[.2,"O",{L:[.75,.07,.54],V:[.9,.04,.08],d:1,dr:.52,eR:1,x:[1],c:[0,-.8,0],n:[0,.76,0],p:[0,-.04,-.05],h:[0,-.12,0],...STEP_L}],[.37,"o",{dr:.62}],[.4,"l",{d:0,x:[0],dr:.05,R:[-1.8,.06,.48],eR:.85,p:[0,-.04,.05]}],[.49,"l",{}],[.66,"o",{V:[.9,-.14,.35],R:[-2,.02,.5]}],[1,"s",{R:[-1.5,-.1,.42],V:[.9,-.05,.15],c:[0,-.6,0],n:[0,.56,0],p:[0,-.03,.02]}]]},
  attack2:{at:.4,k:[[.2,"O",{L:[.72,-.04,.53],V:[.82,.06,-.45],d:1,dr:.52,eR:.7,x:[1],c:[.08,-.66,-.08],n:[-.04,.62,.05],h:[.06,-.12,.05],p:[.03,-.12,.02],...STEP_R}],[.37,"o",{dr:.6}],[.4,"l",{d:0,x:[0],dr:.05,R:[-1.85,-.08,.47],p:[.02,-.11,.09]}],[.49,"l",{}],[.66,"o",{V:[.86,-.08,-.7]}],[1,"s",{c:[.04,-.48,0],n:[-.02,.45,0],p:[0,-.06,.03],V:[.86,0,-.2]}]]},
  /* he rises on the draw, the eye opens, and the shot throws him half a step back */
  attack3:{glow:.45,k:[[.22,"O",{L:[.72,.2,.55],V:[.9,.2,.05],d:1,dr:.58,eR:1,x:[1,1],c:[-.2,-.84,0],n:[.06,.78,0],h:[-.1,-.1,0],p:[0,.01,-.08],lift:.1,sq:.06,fR:[-.12,.02,-.32,.5,-.2],fL:[.13,.2,.26,-.2,0]}],[.39,"o",{dr:.73,lift:.15,c:[-.24,-.86,0]}],[.43,"I",{d:0,x:[0,1],dr:.05,L:[.75,.06,.57],V:[.92,.04,.05],R:[-1.95,.16,.52],eR:.95,c:[.04,-.8,0],h:[.04,-.1,0],n:[0,.76,0],lift:0,sq:-.08,p:[0,-.14,.06],...HEAVY_R}],[.55,"l",{sq:-.05}],[.74,"o",{V:[.92,-.32,.6],R:[-2.15,-.02,.52],p:[0,-.1,-.12],c:[-.06,-.74,0],sq:0}],[1,"s",{x:[0,0],c:[0,-.5,0],n:[0,.46,0],V:[.85,-.05,.2],p:[0,-.04,-.04],R:[-1.5,-.1,.42]}]]},
  shoot:{at:.42,glow:.6,k:[[.24,"O",{L:[.8,.12,.55],V:[.95,.05,.05],d:1,dr:.62,eR:1,x:[1,1],c:[-.1,-.88,0],n:[0,.82,0],p:[0,-.08,-.12],h:[0,-.1,0],...STEP_L}],[.38,"o",{dr:.74,sq:-.03}],[.42,"l",{d:0,x:[0,1],dr:.05,R:[-1.95,.12,.52],eR:.9,p:[0,-.07,.04],sq:.04}],[.52,"l",{}],[.7,"o",{V:[.95,-.25,.5],sq:0,p:[0,-.06,-.06]}],[1,"s",{x:[0,0],c:[.02,-.5,0],n:[0,.46,0],p:[0,-.05,0],R:[-1.5,-.1,.42]}]]},
  release:{at:.1,glow:.7,k:[[.1,"O",{L:[.8,.08,.55],V:[.95,.06,.05],d:0,x:[0,1],dr:.05,R:[-1.95,.12,.52],eR:.9,c:[-.04,-.86,0],n:[0,.82,0],p:[0,-.07,.06],sq:.05,...STEP_L}],[.28,"l",{}],[.6,"o",{V:[.95,-.2,.45],sq:0}],REST]},
  channel:{loop:true,d:.3,glow:.8,k:[[0,"s",{L:[.75,.12,.54],V:[.9,.12,.05],d:1,dr:.3,eR:.95,x:[1,1],c:[-.03,-.78,0],n:[0,.74,0],p:[0,-.09,0],...STEP_L}],[.55,"o",{dr:.6}],[.6,"l",{dr:.08,x:[0,1]}],[1,"s",{dr:.3,x:[1,1]}]]},
  dash:{legs:1,out:.18,k:[[.22,"O",{L:[1.6,-.02,.48],V:[1.9,-.1,1.3],R:[-1.8,0,.48],c:[.05,0,0],h:[.42,0,0],n:[-.28,0,0],p:[0,-.1,.05],lift:.14,sq:.06,fR:[-.11,.18,-.52,1.15,0],fL:[.11,.16,.34,-.1,0]}],[.7,"s",{lift:.1}],[1,"i",{h:[.14,0,0],n:[-.08,0,0],p:[0,-.16,0],lift:0,sq:-.08,...STEP_L}]]}
 },
 sockets:{weapon:["V",[0,0,.45]],hand:["V",[0,0,.1]],eye:["eye",[0,0,.02]]},
 after(rig,P,dt){
  const V=rig.B.V,k=clamp(P[47],0,1),pull=k>.5,X=rig.extra;_y.copy(rig.handR).sub(V.position);_q.copy(V.quaternion).invert();_y.applyQuaternion(_q);
  rig.tw=pull?1:(rig.tw||0)*Math.exp(-dt*9);if(pull)_z.copy(_y);else _z.set(0,0,-.215+sin(rig.t*75)*.045*rig.tw);
  [[0,.83,-.205],[0,-.83,-.205]].forEach((t,i)=>{const g=X.str[i];g.position.set(...t);_v.set(_z.x-t[0],_z.y-t[1],_z.z-t[2]);const l=_v.length()||.01;g.scale.set(1,l,1);g.quaternion.setFromUnitVectors(_w.set(0,-1,0),_v.divideScalar(l));g.updateMatrixWorld(true)});
  const ar=X.arrow,on=P[39]>.5&&pull;ar.visible=on;if(on){ar.position.copy(_z);_v.set(0,0,.06).sub(_z).normalize();ar.quaternion.setFromUnitVectors(_w.set(0,0,1),_v);ar.updateMatrixWorld(true)}
  /* the eye snaps open and closes slowly */
  const e=rig.ent,want=Math.max(clamp(P[40],0,1),e&&e.cast?1:0),o=rig.eo=damp(rig.eo||0,want,want>(rig.eo||0)?20:5,dt),w=o>.02;
  X.ball.visible=X.ray.visible=w;X.lid.visible=o<.5;if(w){X.ball.scale.set(.15+.95*o,.8+.25*o,1);const f=o*o*(.85+.15*sin(rig.t*13));X.ray.scale.set(f,f,1);X.eye.updateMatrixWorld(true)}
 }
}}
/* ---------------- Lady White Bone: a very patient skeleton in very good silk ---------------- */
{const C={silk:"#f1ebf0",silk2:"#9a8db6",ash:"#cfc4d8",ash2:"#73668f",bone:"#f3e8cd",bone2:"#b79f78",red:"#a92a3c",red2:"#5c1426",skin:"#efe3e2",skin2:"#c0a9b8",hair:"#221a2c",hair2:"#54406b",dark:"#1a1220",paper:"#fff6e2"};
const long=(len,r,c=C.bone)=>[a(rod(r*.72,r*.72,len*.86,7),c,[0,len/2,0],1,0,{c2:C.bone2,grad:.05}),...[0,len].flatMap(y=>[a(ball,c,[r*.75,y,0],[r*1.05,r*1.1,r],0,{c2:C.bone2,grad:.1}),a(ball,c,[-r*.75,y,0],[r*1.05,r*1.1,r],0,{c2:C.bone2,grad:.1})])];
DEF.rogue={spinAt:.18,color:"#e6d8f2",ink:"#1b1424",rimCol:"#eadcff",
 rig:{hip:.86,hipW:.09,thigh:.41,shin:.4,ankle:.075,shX:.18,shY:.34,ua:.285,fa:.275,neck:.44,chest:.13},
 build({add,face,pair,group,cloth,rig}){
  add("hips","hips",()=>[a(loft([[-.14,.135,.12],[-.02,.145,.12],[.13,.112,.094]],12),C.ash,0,1,0,{c2:C.ash2}),a(loft([[.0,.15,.125],[.05,.142,.118]],14),C.red,0,1,[0,0,.08],{c2:C.red2}),...xf(long(.17,.017),[-.085,.028,.135],[0,0,-PI/2]),a(ball,C.red,[0,.03,.13],[.03,.026,.02])]);
  /* silk worn to ribbons: short outer strips over long inner ones, each on its own spring */
  const rag=(k,len)=>u=>len*(.1*Math.abs(sin(u*PI*2+k))+.16*(u>.5?u-.5:0));
  [[.62,.3,.74,.27,0],[-.95,.4,.7,.29,0],[1.75,.44,.78,.33,0],[-2,.42,.74,.33,0],[2.75,.4,.88,.38,0],[-2.95,.38,.84,.38,0],[-.2,.36,.4,.21,1],[1.15,.5,.46,.27,1],[-1.5,.5,.42,.27,1],[PI,.72,.5,.32,1]].forEach(([m,w,len,r1,o],i)=>{const s=hang(cloth,"hips",m,o?.142:.128,r1,len,.06,{ex:1.05,k:o?34:22,d:o?4:3.2,g:8,wob:1.6});
    add(s,"rag"+i,()=>[a(panel("wb"+i,m-w,m+w,o?.142:.128,r1,len,1.05,rag(i*1.3,len),.018,.018),o?C.ash:C.silk,0,1,0,{c2:o?C.ash2:C.silk2,grad:.05})])});
  add("chest","chest",()=>[a(loft([[-.06,.108,.092],[.05,.122,.1],[.17,.15,.115],[.27,.15,.106],[.34,.09,.075],[.4,.05,.05]],14,2.1),C.silk,0,1,0,{c2:C.silk2}),a(loft([[.28,.092,.092],[.4,.048,.05]],12),C.skin,[0,0,.012]),
    /* ribs worn on the outside, like jewellery */
    ...[0,1,2,3].flatMap(i=>both([a(tube([[.012,.235-i*.062,-.112],[.105+i*-.006,.25-i*.066,-.085],[.158-i*.011,.215-i*.064,.0],[.122-i*.01,.17-i*.055,.1],[.03,.165-i*.05,.142-i*.006]],[[.008,.012],[.0125,.017],[.014,.018],[.0125,.016],[.006,.008]],7,18),C.bone,0,1,0,{c2:C.bone2,grad:.05})])),a(loft([[0,.012,.01],[.08,.02,.014],[.18,.024,.016]],8),C.bone,[0,.0,.138],1,[-.06,0,0],{c2:C.bone2}),...[0,1,2,3,4].map(i=>a(nut,C.bone,[0,.28-i*.07,-.122],[.028,.024,.03],[0,.4,0],{c2:C.bone2})),
    a(tube([[-.1,.35,-.04],[-.09,.33,.06],[.01,.27,.12],[.12,.31,.05],[.1,.36,-.04]],[[.018,.008]],6,14),C.red,0,1,0,{c2:C.red2})]);
  pair("u",()=>[a(loft([[.03,.034],[0,.056],[-.12,.05],[-.285,.042]],10),C.silk,0,1,0,{c2:C.silk2}),a(tube([[-.02,.06,.03],[.05,.045,.04],[.085,-.01,.02],[.07,-.075,-.01]],[[.01,.014],[.014,.018],[.013,.016],[.004,.005]],7,10),C.bone,0,1,0,{c2:C.bone2}),a(tube([[-.02,.05,-.04],[.055,.04,-.045],[.085,-.02,-.035],[.066,-.085,-.03]],[[.01,.014],[.014,.018],[.013,.016],[.004,.005]],7,10),C.bone,0,1,0,{c2:C.bone2})]);
  pair("f",()=>[a(loft([[.02,.043],[-.08,.042],[-.22,.03]],9),C.skin,0,1,0,{c2:C.skin2}),a(loft([[.01,.05],[-.07,.052],[-.1,.044]],10),C.silk),...[.11,.145,.18].map((y,i)=>a(ring(.039-i*.002,.008,10,4),i===1?C.red:C.bone,[0,-y,0],1,[PI/2+(i%2?.2:-.15),0,0])),...hand(-.262,C.skin,.92)]);
  /* streamers from the upper arms, always a moment late */
  [1,-1].forEach(s=>{const s1=cloth(s>0?"uL":"uR",[s*.03,-.12,-.03],.42,{axis:[0,-1,-.3],k:5,d:2.6,g:9,wob:2.6}),s2=cloth(s1.g,[0,-.4,-.12],.44,{axis:[0,-1,-.1],k:3,d:2.2,g:8,wob:4});
    add(s1,"str1",()=>[a(sheet("wbS1",(u,v)=>[(u-.5)*lerp(.05,.15,Math.min(1,v*1.6)),-v*.42+.02,-.12*v+.025*sin(v*6+u*2)],4,6,.014),C.silk,0,1,0,{c2:C.ash,grad:.05})]);add(s2,"str2",()=>[a(sheet("wbS2",(u,v)=>[(u-.5)*lerp(.15,.07,v)+.03*sin(v*6),-v*(.4+.1*Math.abs(sin(u*PI*1.5)))+.03,-.05*v+.02*sin(v*8)],5,8,.013),C.ash,0,1,0,{c2:C.silk2,grad:.05})])});
  pair("t",()=>[a(loft([[.04,.066],[-.12,.07],[-.3,.05],[-.41,.042]],9),C.ash,0,1,0,{c2:C.ash2})]);
  pair("s",()=>[a(loft([[.03,.046],[-.1,.05],[-.28,.034],[-.4,.032]],9),C.skin,0,1,0,{c2:C.skin2}),a(loft([[.055,.034,.022],[.0,.042,.03],[-.06,.024,.018]],8),C.bone,[0,0,.034],1,0,{c2:C.bone2}),...[.3,.335].map((y,i)=>a(ring(.037,.008,10,4),i?C.red:C.bone,[0,-y,0],1,[PI/2+.15,0,0]))]);
  pair("o",()=>[a(loft([[-.075,.042,.1,0,.045],[-.045,.046,.1,0,.04],[0,.036,.056,0,.01],[.05,.032,.034]],10,2.3),C.skin,0,1,0,{c2:C.skin2}),...[-.03,-.01,.01,.028].map((x,i)=>a(ball,C.skin,[-x,-.06,.146-Math.abs(i-.4)*.01],[i?.011:.016,.014,.022],0,{grad:.1}))]);
  /* one half of the face is lovely. The other half is honest */
  const M=(q,y,o)=>onFace(q,y,o);
  face("head","head",()=>[...HEADS.rogue(),
    /* coil at the back of the head with seven long bones through it: a pale half sun from the front and from above */
    sf(ballS,"#31273f",[0,.39,-.175],[.105,.095,.085],0,{c2:"#17101f"}),a(ring(.082,.012,16,5),C.red,[0,.4,-.19],1,[-.45,0,0]),...[-1.32,-.86,-.42,0,.42,.86,1.32].flatMap((r,i)=>xf(long(.4-Math.abs(r)*.055,.0165),[sin(r)*.07,.4+cos(r)*.06,-.18],[-.42,0,-r])),a(ball,C.red,[0,.41,-.255],[.03,.03,.02])]);
  const h1=cloth("head",[0,.2,-.17],.44,{axis:[0,-1,-.1],n:[0,0,-1],min:.05,k:18,d:3.2,g:11,cone:.3}),h2=cloth(h1.g,[0,-.43,-.04],.46,{axis:[0,-1,0],n:[0,0,-1],min:-.05,k:7,d:2.7,g:10,cone:.25});
  face(h1,"hair1",()=>[sf(tube([[0,.12,.02],[0,-.08,0],[0,-.27,-.025],[0,-.45,-.04]],[[.13,.06],[.152,.058],[.132,.05],[.108,.042]],18,16),"#31273f",0,1,0,{c2:"#54406b"})]);face(h2,"hair2",()=>[-1,0,1].map(s=>sf(tube([[s*.05,.05,0],[s*.065,-.12,-.01],[s*.075,-.3,.01],[s*.09,-.46+Math.abs(s)*.09,.03]],[[.05,.03],[.05,.032],[.034,.02],[.003,.002]],7,12),C.hair,0,1,0,{c2:C.hair2,grad:.05})));
  /* blades: each a long curved bone, ground to an edge */
  const blade=()=>[a(rod(.017,.02,.19,7),C.red,[0,0,0],1,0,{c2:C.red2}),...xf(long(.02,.024),[0,-.115,0],[0,0,0]),a(ring(.027,.009,10,5),C.bone2,[0,.1,0],1,[PI/2,0,0]),a(tube([[0,.08,0],[0,.24,-.028],[0,.42,-.025],[0,.58,.03],[0,.7,.13]],[[.017,.034],[.015,.05],[.013,.052],[.01,.04],[.002,.004]],8,20),C.bone,0,1,0,{c2:"#dcc8a0",grad:0,glow:.12}),a(tube([[0,.14,.026],[0,.27,.022],[0,.42,.03],[0,.56,.076],[0,.69,.14]],[.0035,.006,.0065,.006,.002],4,14),"#ffffff",0,1,0,{glow:1.1,grad:0}),...[.2,.28,.36,.44].map((y,i)=>a(loft([[0,.012,.02],[.04-i*.005,.002,.003]],5),C.bone,[0,y,-.066],1,[-1.9,0,0],{c2:C.bone2}))];
  add("W","blade",blade,{tip:true});add("V","blade",blade,{tip:true});
  /* two paper butterflies that will not leave her */
  rig.extra.fly=[0,1].map(i=>{const g=group("pivot"),w=[1,-1].map(s=>{const h=group(g);add(h,"fly"+s,()=>{const l=[a(sheet("wbFly",(u,v)=>{const r=.095*Math.pow(sin(PI*clamp(v*.92+.04,0,1)),.5)*(1-.38*Math.exp(-Math.pow((v-.56)*9,2)));return[.004+u*r,.004*sin(u*PI),.075-v*.15]},3,10,.006),C.paper,0,1,0,{grad:0,glow:.55}),a(dot,C.red,[.055,.004,.035],[.013,.005,.013],0,{grad:0,glow:.3})];return s>0?l:flip(l)},{line:false,cast:false});return h});return{g,w,p:new V3(),on:false}});
 },
 show:{L:[.95,-.44,.38],V:[.7,-.6,0],eL:.2,n:[.05,.0,.06]},
 base:{R:[-.95,-.44,.36],W:[-.75,-.55,0],L:[.75,-.1,.3],V:[-.35,1.05,0],eR:.2,eL:.35,c:[-.05,.1,.03],h:[0,-.14,.04],n:[.08,.08,.1],p:[-.015,-.02,0],fR:[-.09,0,-.1,.35,-.2],fL:[.085,0,.08,0,.2]},
 run:{R:[-2.1,-.22,.44],W:[-2.75,-.1,0],L:[2.1,-.22,.44],V:[2.75,-.1,0],eR:.3,eL:.3,c:[-.04,0,0],n:[-.05,0,.08]},
 gait:{T:.4,lean:.42,bob:.012,lift:.2,twist:.1,stride:1.05,sw:[.08,.03,.08,.03],roll:.02},
 /* she breathes only when she remembers to, and her head turns a little further than it should */
 idle(P,t){const k=t%5.2,q=k>3.6?smooth(clamp((k-3.6)/.25,0,1))*(1-smooth(clamp((k-4.6)/.5,0,1))):0;P[14]+=q*.42;P[13]+=q*-.3;P[19]+=sin(t*1.2)*.06;P[27]+=sin(t*1.2)*.1;P[5]+=sin(t*.9)*.01},
 pose:{carry:{R:[-2.1,-.1,.46],W:[-2.8,-.02,0],L:[2.1,-.1,.46],V:[2.8,-.02,0],c:[.05,0,0]},
  up:{R:[-1.15,.3,.5],W:[-1.05,.95,0],L:[1.15,.3,.5],V:[1.05,.95,0],eR:.8,eL:.8,c:[-.2,0,0],n:[-.18,0,.16]},
  fwd:{R:[-.42,.08,.54],W:[-.25,.3,0],L:[.42,.06,.54],V:[.25,.3,0],eR:.5,eL:.5,c:[.16,0,0],n:[.05,0,.14]},
  wide:{R:[-1.35,.02,.54],W:[-1.9,.05,0],L:[1.35,.02,.54],V:[1.9,.05,0],eR:.6,eL:.6},
  back:{R:[-2,.24,.42],W:[-2.3,.8,0],L:[.35,-.06,.48],V:[-.2,.3,0],eR:.6,c:[-.08,-.6,0],n:[0,.5,.08]},
  over:{R:[-.6,.42,.36],W:[-.5,2.2,0],L:[.6,.42,.36],V:[.5,2.2,0],eR:.7,eL:.7,c:[-.36,0,0],n:[.14,0,0]},
  down:{R:[-.25,-.28,.5],W:[.2,-.65,0],L:[.25,-.28,.5],V:[-.2,-.65,0],c:[.46,0,0],n:[-.36,0,0]},
  win:{R:[-1.2,.3,.4],W:[-1.1,1,0],L:[.55,-.05,.26],V:[-.7,.9,0],eR:.6,eL:.5,c:[-.12,.12,.05],n:[.08,-.05,.3]}},
 moves:{
  attack1:{k:[[.18,"O",{R:[-1.95,.18,.44],W:[-2.1,.55,.6],eR:.7,L:[.6,-.12,.4],V:[-.1,.5,0],c:[-.04,-.66,0],h:[.04,-.28,0],n:[-.02,.65,.08],p:[0,-.06,-.09],...STEP_L}],[.29,"s",{W:[-2.3,.6,.6]}],[.4,"I",{R:[.12,-.08,.54],W:[.75,-.08,.4],L:[2,-.1,.46],V:[2.5,.05,0],c:[.2,.44,0],h:[.18,.2,0],n:[-.12,-.42,.05],p:[.02,-.12,.23]}],[.48,"l",{W:[.85,-.1,.4]}],[.68,"o",{R:[.8,-.18,.46],W:[1.95,-.25,.3],c:[.16,.74,0],n:[-.06,-.66,.12]}],[1,"s",{c:[.08,.46,0],n:[-.04,-.36,.08],p:[.01,-.08,.12],W:[1.7,0,0]}]]},
  attack2:{k:[[.18,"O",{L:[1.95,.16,.44],V:[2.1,.5,-.6],eL:.7,R:[-.4,-.18,.42],W:[.4,.3,0],c:[-.02,.66,0],h:[.04,.28,0],n:[-.02,-.65,-.08],p:[0,-.06,-.06],...STEP_R}],[.29,"s",{V:[2.3,.55,-.6]}],[.4,"I",{L:[-.12,-.06,.54],V:[-.75,-.05,-.4],R:[-2,-.1,.46],W:[-2.5,.05,0],c:[.2,-.44,0],h:[.18,-.2,0],n:[-.12,.42,-.05],p:[-.02,-.12,.23]}],[.48,"l",{V:[-.85,-.08,-.4]}],[.68,"o",{L:[-.8,-.16,.46],V:[-1.95,-.2,-.3],c:[.16,-.74,0],n:[-.06,.66,-.12]}],[1,"s",{c:[.08,-.46,0],n:[-.04,.36,-.08],p:[-.01,-.08,.12],V:[-1.7,0,0]}]]},
  /* floats up with folded wings of silk, hangs, then both blades close like scissors */
  attack3:{k:[[.2,"O",{R:[-1.45,.34,.46],W:[-1.5,1.05,.5],L:[1.45,.34,.46],V:[1.5,1.05,-.5],eR:.8,eL:.8,c:[-.32,0,0],h:[-.1,0,0],n:[.12,0,.16],p:[0,0,-.08],lift:.2,sq:.07,fR:[-.07,.12,-.14,1.1,0],fL:[.07,.26,.04,.9,0]}],[.32,"s",{lift:.27,c:[-.38,0,0],W:[-1.7,1.15,.5],V:[1.7,1.15,-.5]}],[.43,"I",{R:[.42,-.12,.52],W:[1.05,-.22,.3],L:[-.42,-.04,.5],V:[-1.05,-.22,-.3],eR:.4,eL:.6,c:[.44,0,0],h:[.34,0,0],n:[-.42,0,.05],p:[0,-.22,.28],lift:0,sq:-.1,...STEP_L}],[.55,"l",{sq:-.07}],[.74,"o",{R:[-1.2,-.3,.5],L:[1.2,-.26,.5],W:[-1.7,-.35,0],V:[1.7,-.35,0],c:[.34,0,0],h:[.26,0,0],p:[0,-.2,.24],sq:.02}],[1,"s",{R:[-.6,-.3,.42],L:[.6,-.2,.4],W:[-.2,0,0],V:[.2,.2,0],c:[.12,0,0],h:[.1,0,0],n:[-.1,0,.1],p:[0,-.09,.12],sq:0}]]},
  dash:{legs:1,out:.16,k:[[.18,"O",{R:[-2.2,-.02,.5],W:[-2.9,0,0],L:[2.2,-.02,.5],V:[2.9,0,0],c:[.05,0,0],h:[.9,0,0],n:[-.6,0,0],p:[0,-.12,.05],lift:.12,sq:.08,fR:[-.06,.28,-.7,1.5,0],fL:[.06,.34,-.56,1.5,0]}],[.75,"s",{h:[.78,0,0]}],[1,"o",{h:[.2,0,0],n:[-.12,0,0],p:[0,-.12,0],lift:0,sq:-.05,...STEP_L}]]}
 },
 sockets:{weapon:["W",[0,.03,.5]],hand:["V",[0,.03,.5]]},
 after(rig,P,dt){const t=rig.t;rig.extra.fly.forEach((f,i)=>{const q=t*(i?-.55:.7)+i*2.4,r=.52+.1*sin(t*.8+i*3);_v.set(sin(q)*r,1.25+i*.42+sin(t*1.9+i*2)*.12+P[0]*.6,cos(q)*r-.05);const x=f.p.x,z=f.p.z;drift(f,_v,5,dt);f.g.position.copy(f.p);if(dt>0&&hyp(f.p.x-x,f.p.z-z)>1e-5)f.g.rotation.set(.35,Math.atan2(f.p.x-x,f.p.z-z),0);const b=.25+.95*Math.abs(sin(t*(i?8.5:7.3)+i));f.w[0].rotation.z=b;f.w[1].rotation.z=-b;f.g.updateMatrixWorld(true)})}
}}
/* ---------------- Judge Cui: clerk of the dead, forty thousand names behind schedule ---------------- */
{const C={robe:"#a32a35",robe2:"#4a1022",in:"#e9dcc0",in2:"#a8946f",gz:"#24212c",gz2:"#0f0d14",jade:"#8fc6a4",gold:"#dcae52",wave:"#3f7f94",ochre:"#e0a24a",skin:"#cfd3bd",skin2:"#8d9a8a",hair:"#2a2630",hair2:"#6a6478",paper:"#f2e6c6",pap2:"#bfa878",ink:"#17131d",vio:"#c39bff",wood:"#3a1f22"};
DEF.warlock={color:"#c39bff",ink:"#100b12",rimCol:"#e2cdff",rim:.5,tip:[1.02,.1],footMax:.34,
 rig:{hip:.92,hipW:.09,thigh:.43,shin:.42,shX:.195,shY:.37,ua:.3,fa:.29,neck:.48,chest:.125},
 build({add,face,pair,group,cloth,rig,B}){
  add("hips","hips",()=>[a(loft([[-.14,.135,.115],[0,.145,.12],[.14,.125,.105]],12),C.robe2),
    /* the hoop of office: a jade belt far too wide for the man inside it */
    ...xf([a(ring(.225,.017,28,6),C.gz,[0,0,0],[1.02,.86,1],[PI/2,0,0]),...around(10,(x,z,q)=>a(slab(.062,.05,.022,.008),C.jade,[x*.232,0,z*.198],1,[0,q,0],{glow:.12,c2:"#4f8a70"}))],[0,.03,.012],[.17,0,0])]);
  const hem=u=>.02*sin(u*PI);
  [["F",0,.62,.78,.27],["L",1.5,.82,.8,.3],["R",-1.5,.82,.8,.3],["B",PI,.78,.82,.36]].forEach(([n,m,w,len,r1])=>{const s=hang(cloth,"hips",m,.135,r1,len,.1,{ex:1.06,k:n==="F"?46:34,d:4.4,g:9,wob:.8});
    add(s,"robe"+n,()=>[a(panel("cui"+n,m-w,m+w,.135,r1,len,1.06,hem,.022,.012),C.robe,0,1,0,{c2:C.robe2,grad:.1}),a(border("cui"+n,m-w,m+w,.135,r1,len,1.06,hem,.76,.93,.032,.012),C.wave,0,1,0,{c2:"#234a63",grad:0}),a(border("cuib"+n,m-w,m+w,.135,r1,len,1.06,hem,.73,.765,.038,.012),C.gold,0,1,0,{grad:0}),a(border("cuic"+n,m-w,m+w,.135,r1,len,1.06,hem,.93,1,.036,.012),C.ochre,0,1,0,{grad:0})])});
  add("chest","chest",()=>[a(loft([[-.06,.135,.112],[.08,.145,.118],[.24,.172,.13],[.34,.168,.12],[.41,.1,.085],[.45,.06,.06]],14,2.1),C.robe,0,1,0,{c2:C.robe2}),a(ring(.082,.019,18,6),C.in,[0,.425,.01],[1.05,1,1],[PI/2+.12,0,0],{c2:C.in2}),a(ring(.108,.013,18,6),C.gold,[0,.402,.012],[1.06,1,1],[PI/2+.14,0,0]),
    /* rank square: an hourglass between two waves */
    ...xf([a(slab(.2,.2,.014,.006),C.gz,[0,0,0]),...[[0,.1,.2,.012],[0,-.1,.2,.012],[.1,0,.012,.2],[-.1,0,.012,.2]].map(([x,y,w,h])=>a(slab(w,h,.024,.004),C.gold,[x,y,0])),a(loft([[-.062,.045,.01],[0,.006,.008],[.062,.045,.01]],4,2,20),C.in,[0,.012,.01],1,0,{grad:0}),...[-.05,.05].map(x=>a(tube([[x-.035,-.075,.01],[x,-.05,.012],[x+.035,-.075,.01]],.008,4,8),C.wave,0,1,0,{grad:0}))],[0,.17,.142],[-.06,0,0])]);
  pair("u",()=>[a(loft([[.035,.046],[0,.072],[-.14,.072],[-.3,.075]],10),C.robe,0,1,0,{c2:C.robe2})]);
  pair("f",()=>[a(loft([[.02,.072,.074],[-.1,.09,.1],[-.2,.106,.135],[-.235,.112,.15]],12),C.robe,0,1,0,{c2:C.robe2,grad:.05}),a(loft([[-.205,.114,.146],[-.24,.119,.16]],14),C.gold),a(loft([[-.23,.1,.135],[-.246,.094,.13]],12),C.in),a(rod(.026,.03,.1,8),C.skin,[0,-.235,0]),...hand(-.292,C.skin,.98)]);
  [1,-1].forEach(s=>{const c=cloth(s>0?"fL":"fR",[0,-.17,-.05],.34,{axis:[0,-.2,-1],k:9,d:3.4,g:14,wob:1});add(c,"cuff",()=>[a(sheet("cuiCf",(u,v)=>[.014*sin(v*5+u*2)+(u-.5)*.02,lerp(.14,-.075,u)-.05*v,-v*lerp(.12,.36,Math.pow(u,.7))],6,5,.024),C.robe,0,1,0,{c2:C.robe2,grad:.05}),a(sheet("cuiCfb",(u,w)=>{const v=lerp(.84,1,w);return[.014*sin(v*5+u*2)+(u-.5)*.02,lerp(.14,-.075,u)-.05*v,-v*lerp(.12,.36,Math.pow(u,.7))]},6,1,.036),C.gold,0,1,0,{grad:0})])});
  pair("s",()=>[a(loft([[.02,.055],[-.2,.056],[-.4,.05]],8),C.gz)]);pair("o",()=>[...boot(C.gz,"#efe9db",1.04,{toe:1,thick:.055})]);
  face("head","head",()=>[...HEADS.warlock(),
    /* gauze hat: low in front, a second storey behind */
    a(loft([[-.03,.206,.23],[.02,.208,.232],[.1,.19,.198,0,-.01],[.125,.134,.14,0,-.014]],16,2.7),C.gz,[0,.31,-.036],1,[-.05,0,0],{c2:C.gz2}),a(loft([[0,.158,.092],[.12,.156,.09],[.2,.135,.074],[.225,.08,.04]],14,2.8),C.gz,[0,.37,-.125],1,[-.12,0,0],{c2:C.gz2}),a(loft([[-.032,.212,.236],[-.008,.214,.238]],20,2.6),C.gold,[0,.31,-.036],1,[-.05,0,0]),a(ball,C.jade,[0,.345,.196],[.026,.034,.014],[-.05,0,0],{glow:.35}),a(ring(.03,.007,12,5),C.gold,[0,.345,.198],[.95,1.2,1],[-.05,0,0])]);
  /* the two wings of the hat nod to every word he does not say */
  [1,-1].forEach(s=>{const w=cloth("head",[s*.13,.375,-.17],.56,{axis:[s,.07,-.1],k:95,d:3.1,g:5,wob:2.2,cone:.72});add(w,"wing"+s,()=>{const l=[a(loft([[-.6,.018,.007],[-.575,.05,.011],[-.42,.056,.012],[-.27,.036,.011],[-.15,.013,.01],[0,.012,.01]],10,2.2),C.gz,0,1,[-.75,.1,PI/2],{c2:C.gz2,grad:0}),...[.56,.44].map(x=>a(ball,C.gold,[x,.04,-.052],[.012,.012,.012],0,{glow:.2}))];return s>0?l:flip(l)})});
  const g1=cloth("head",[0,.012,.118],.2,{axis:[0,-1,.12],n:[0,0,1],min:.12,k:20,d:3,g:9,wob:1.5}),g2=cloth(g1.g,[0,-.19,.03],.18,{axis:[0,-1,0],k:9,d:2.6,g:8,wob:2});
  face(g1,"beard1",()=>[-1,0,1].map(s=>sf(tube([[s*.012,.02,0],[s*.026,-.08,.014],[s*.022,-.2,.03]],[[.012,.01],[.017,.012],[.013,.01]],6,9),C.hair,0,1,0,{c2:C.hair2,grad:0})));face(g2,"beard2",()=>[-1,0,1].map(s=>sf(tube([[s*.026,.01,0],[s*.02,-.08,.004],[s*.045,-.17-(s?0:.05),.01]],[[.013,.01],[.01,.008],[.0015,.0015]],6,9),C.hair2,0,1,0,{c2:"#9d96ab",grad:0})));
  /* brush of office */
  add("W","shaft",()=>[a(rod(.022,.026,1.12,9),C.wood,[0,-.02,0],1,0,{grad:.05}),a(ball,C.gold,[0,-.59,0],[.034,.03,.034]),a(ring(.028,.009,10,5),C.gold,[0,-.555,0],1,[PI/2,0,0]),...[-.36,.3].map(y=>a(rod(.031,.031,.05,9),C.jade,[0,y,0],1,0,{glow:.12})),a(loft([[.46,.028],[.5,.05],[.55,.072],[.62,.082],[.64,.076]],12),C.gold,0,1,0,{c2:"#8f5f24"}),a(ring(.083,.01,16,5),C.gold,[0,.615,0],1,[PI/2,0,0])],{tip:true});
  const br=rig.extra.br=cloth("W",[0,0,.6],.5,{axis:[0,0,1],k:260,d:8.5,g:4,cone:.8});
  add(br,"bristle",()=>[a(loft([[0,.066],[.05,.092],[.13,.118],[.21,.112],[.27,.092]],14),"#f3ead6",0,1,0,{c2:"#c9b48c",grad:0}),a(loft([[.2,.116],[.27,.101],[.36,.068],[.45,.026],[.5,.003]],14),C.ink,0,1,0,{c2:"#3a2c52",grad:0}),...around(7,(x,z,q,i)=>a(ball,C.ink,[x*.112,.2-(i%3)*.016,z*.112],[.032,.055,.032],0,{grad:0})),...around(5,(x,z,q)=>a(tube([[x*.1,.27,z*.1],[x*.062,.37,z*.062],[x*.02,.47,z*.02]],[.003,.007,.002],4,8),C.vio,0,1,0,{glow:1.4,grad:0}),.3)],{tip:true});
  const td=cloth("W",[0,0,-.56],.3,{axis:[0,0,-1],k:0,d:2.2,g:14});add(td,"cord",()=>[a(tube([[0,0,0],[.02,-.08,0],[0,-.16,0]],.008,5,7),C.robe),a(ball,C.jade,[0,-.17,0],[.022,.022,.022],0,{glow:.2}),a(loft([[-.33,.028],[-.21,.022],[-.18,.01]],8),C.robe,0,1,0,{c2:C.robe2})],{tip:true});
  /* the Book of Life and Death, open at a page some monkey spoiled */
  const bk=rig.extra.book=group("pivot");bk.rotation.order="YXZ";
  const line=(x,z,l,c,g=0)=>a(slab(.013,.007,l,.002),c,[x,.062,z],1,0,{glow:g,grad:0});
  rig.extra.half=[1,-1].map(s=>{const g=group(bk);add(g,"half"+s,()=>{const l=[a(slab(.33,.026,.46,.01),C.gz,[.168,0,0]),a(slab(.3,.05,.42,.014),C.paper,[.158,.032,0],1,0,{glow:.28,c2:C.pap2,grad:.1}),...[.21,-.21].map(z=>a(slab(.05,.036,.05,.01),C.gold,[.312,.002,z]))];
      if(s>0){for(let i=0;i<7;i++)l.push(line(.05+i*.037,-.02+((i*5)%3)*.014,.3-((i*7)%4)*.045,i===4?C.robe:C.ink,i===4?.7:0));l.push(...[-.16,-.08,0,.08,.16].map(z=>a(ring(.012,.005,8,4),C.robe,[-.004,.02,z],[1,1,1.4],[0,PI/2,0])))}
      else{for(let i=0;i<7;i++)l.push(line(.05+i*.037,-.03,i>1&&i<5?.1:.3-((i*3)%4)*.05,C.ink));l.push(a(ball,C.ink,[.13,.06,.05],[.075,.006,.095],0,{grad:0}),a(ball,C.ink,[.19,.06,-.03],[.045,.006,.055],0,{grad:0}),...[[.06,.15],[.22,.11],[.24,.02],[.1,-.09]].map(([x,z],i)=>a(ball,C.ink,[x,.06,z],[.012+i*.003,.006,.014],0,{grad:0})))}
      return s>0?l:flip(l)});return g});
  rig.extra.pages=[0,1,2].map(i=>{const g=group(bk);add(g,"page",()=>[a(sheet("cuiPg",(u,v)=>[.005+u*.275,.02+.05*sin(u*PI),(v-.5)*.4],6,2,.007),C.paper,0,1,0,{glow:.3,grad:0,c2:C.pap2})],{line:false,cast:false});g.visible=false;return g});
  Object.assign(rig.extra,{bp:new V3(),bv:new V3(),bOn:false});
 },
 base:{R:[-1.05,-.3,.42],W:[-.45,1.22,0],L:[.55,-.2,.34],eR:.1,eL:.15,c:[.07,.05,0],n:[.05,.12,0],h:[-.02,-.08,0],fR:[-.1,0,-.04,0,-.35],fL:[.1,0,.07,0,.35],x:[1,0,0,0,0,0]},
 run:{R:[-1.4,-.24,.42],W:[-2.4,.55,0],L:[.95,-.14,.46],eR:.1,x:[.7,.05,.02,-.1]},
 gait:{T:.42,stride:.85,lean:.17,bob:.035,lift:.2,twist:.12,sw:[.12,.02,.25,.05],roll:.05},
 idle(P,t){P[12]+=sin(t*1.1)*.03;P[13]+=Math.max(0,sin(t*.8))*.22;P[24]+=sin(t*.9)*.03},
 pose:{carry:{R:[-1.7,-.18,.45],W:[-2.7,.2,0],L:[1.4,-.15,.48],c:[.1,0,0],x:[.2,0,-.2,0]},
  up:{R:[-.55,.32,.4],W:[-.1,1.35,0],L:[.55,.02,.5],eR:.6,eL:.5,c:[-.1,.05,0],n:[.1,.15,0],x:[1.15,-.05,.12,.1]},
  fwd:{R:[-.2,.04,.55],W:[.12,.2,0],L:[1,.02,.48],eR:.5,eL:.5,c:[.12,.2,0],n:[0,-.15,0],x:[1.3,.05,.1,.08]},
  wide:{R:[-1.3,0,.55],W:[-1.4,.04,0],L:[1.3,.02,.55],eR:.5,eL:.5,x:[1.3,.1,.1,0]},
  back:{R:[-2,.16,.44],W:[-2.2,.7,0],L:[.4,-.05,.48],eR:.6,c:[-.06,-.55,0],n:[0,.45,0],x:[1,0,.05,.05]},
  over:{R:[-.2,.44,.32],W:[-.05,2.3,0],L:[.4,.4,.34],g:1,gz:-.24,eR:.7,eL:.7,c:[-.32,0,0],n:[.1,0,0],x:[1.3,.05,.3,.1]},
  down:{R:[-.08,-.18,.55],W:[0,-.5,0],g:1,gz:-.24,c:[.44,.03,0],n:[-.28,0,0],x:[.1,.05,-.05,.1]},
  win:{R:[-.7,.3,.4],W:[-.2,1.4,0],L:[.35,-.02,.28],eR:.5,eL:.7,c:[-.04,.08,0],n:[.12,.1,.05],x:[.02,-.12,-.05,.05]}},
 moves:{
  /* two strokes of a signature */
  attack1:{k:[[.2,"O",{R:[-1.85,.16,.44],W:[-2,.5,0],L:[.6,-.05,.46],eR:.6,c:[-.04,-.58,0],h:[0,-.22,0],n:[.02,.55,0],p:[0,-.03,-.08],x:[1.1,0,.03,0],...STEP_L}],[.29,"s",{W:[-2.15,.58,0]}],[.41,"I",{R:[-.02,-.02,.57],W:[.15,-.02,0],L:[1.35,-.05,.46],eR:.3,c:[.18,.42,0],h:[.07,.2,0],n:[-.05,-.35,0],p:[0,-.09,.18],sq:.03}],[.48,"l",{W:[.22,-.04,0]}],[.68,"o",{R:[.6,-.12,.48],W:[1.5,-.12,0],c:[.13,.7,0],n:[-.02,-.58,0],sq:0}],[1,"s",{c:[.08,.45,0],n:[0,-.32,0],p:[0,-.05,.08],W:[1.35,.15,0],x:[1,0,0,0]}]]},
  attack2:{k:[[.2,"O",{R:[.62,-.2,.44],W:[1.5,-.25,0],L:[1.5,-.1,.4],eR:.4,c:[.06,.6,0],h:[.04,.24,0],n:[-.05,-.5,0],p:[.02,-.08,-.06],x:[1.1,.05,.03,0],...STEP_R}],[.29,"s",{W:[1.65,-.35,0]}],[.41,"I",{R:[-.4,.08,.57],W:[-.05,.3,0],L:[1.1,-.02,.48],eR:.5,c:[.08,-.3,0],h:[.03,-.18,0],n:[-.02,.28,0],p:[-.02,-.05,.17],sq:.04}],[.48,"l",{W:[-.12,.38,0]}],[.68,"o",{R:[-1.2,.3,.48],W:[-1.2,.95,0],eR:.7,c:[-.04,-.64,0],n:[.06,.5,0],sq:.02}],[1,"s",{R:[-1.15,.05,.45],W:[-1.1,.8,0],c:[.02,-.35,0],n:[.02,.28,0],p:[0,-.03,.06],x:[1,0,0,0],sq:0}]]},
  /* the verdict: raised in both hands, a pause to be sure, then the seal of ink */
  attack3:{glow:.5,k:[[.2,"O",{R:[-.18,.45,.3],W:[-.05,2.25,0],g:1,gz:-.26,eR:.8,eL:.8,c:[-.32,-.05,0],h:[-.12,0,0],n:[.16,0,0],p:[0,.02,-.11],lift:.05,sq:.07,x:[1.3,.05,.3,.12],...STEP_L}],[.33,"s",{W:[-.05,2.5,0],c:[-.38,-.05,0],lift:.09,sq:.09}],[.43,"I",{R:[-.06,-.1,.57],W:[0,-.34,0],eR:.3,eL:.3,c:[.46,.03,0],h:[.24,0,0],n:[-.3,0,0],p:[0,-.24,.24],lift:0,sq:-.11,x:[1.45,.08,.05,.2]}],[.56,"l",{sq:-.08}],[.75,"o",{R:[-.5,-.12,.55],W:[-.7,-.3,0],c:[.34,-.25,0],n:[-.18,.2,0],p:[0,-.18,.2],sq:.02}],[1,"s",{g:0,L:[.8,-.12,.42],R:[-.8,-.15,.47],W:[-.6,.35,0],c:[.13,-.05,0],h:[.05,0,0],n:[-.03,.1,0],p:[0,-.07,.09],x:[1,0,0,0],sq:0}]]},
  channel:{loop:true,d:.7,glow:1,k:[[0,"s",{R:[-.6,.08,.52],W:[-.35,.35,0],L:[.95,.02,.5],eR:.5,eL:.5,c:[.1,-.12,0],n:[.02,.1,0],p:[0,-.08,.05],x:[1.4,.02,.12,.12],...STEP_L}],[.25,"s",{R:[-.1,-.08,.55],W:[.2,-.05,0],c:[.14,.1,0]}],[.5,"s",{R:[-.05,.16,.53],W:[.25,.45,0],c:[.06,.12,0]}],[.75,"s",{R:[-.5,-.04,.54],W:[-.3,.0,0],c:[.13,-.08,0]}],[1,"s",{R:[-.6,.08,.52],W:[-.35,.35,0],c:[.1,-.12,0]}]]},
  dash:{legs:1,out:.2,k:[[.22,"O",{R:[-1.9,-.12,.46],W:[-2.8,.1,0],L:[1.9,-.2,.46],c:[.12,0,0],h:[.55,0,0],n:[-.4,0,0],p:[0,-.2,.05],sq:-.02,lift:.06,fR:[-.09,.1,-.34,1.1,0],fL:[.09,.05,.22,.2,0],x:[.05,-.1,-.2,-.2]}],[.7,"s",{sq:-.05}],[1,"b",{h:[.1,0,0],c:[.02,0,0],n:[0,.05,0],p:[0,-.07,0],lift:0,sq:.04,x:[.8,0,0,0],fR:[-.11,0,-.18,.4,-.2],fL:[.11,0,.18,0,.1]}]]}
 },
 sockets:{weapon:["W",[0,0,1.02]],hand:["V",[0,0,.05]],book:["book",[0,.1,0]]},
 after(rig,P,dt){
  const X=rig.extra,t=rig.t,b=X.book,o=clamp(P[39],0,1.6);
  _v.set(.56+P[40],1.1+P[41]+sin(t*1.7)*.035+(P[4]+P[0])*.8,.36+P[42]);if(!X.bOn){X.bp.copy(_v);X.bOn=true}
  if(dt>0){X.bv.addScaledVector(_w.subVectors(_v,X.bp),190*dt).multiplyScalar(Math.exp(-17*dt));X.bp.addScaledVector(X.bv,dt)}
  b.position.copy(X.bp);b.rotation.set(.66+sin(t*1.3)*.05-X.bv.y*.06,-.3+X.bv.x*.08,sin(t*1.1)*.06-X.bv.x*.1);
  const an=lerp(1.5,.2,clamp(o,0,1))-Math.max(0,o-1)*.25;X.half[0].rotation.z=an+sin(t*2.2)*.02;X.half[1].rotation.z=-an-sin(t*2.2+.5)*.02;
  /* leaves turn by themselves: idly one now and then, a flurry while he works */
  const busy=o>1.05;X.pt=(X.pt||0)+dt*(busy?2.6:.42);X.pages.forEach((p,i)=>{const k=(X.pt+i/3)%1,on=o>.6&&(busy||i===0);p.visible=on;if(on)p.rotation.z=lerp(an+.05,PI-an-.05,busy?k:smooth(clamp(k*3-1,0,1)))});
  b.updateMatrixWorld(true)}
}}
} /* end of the four */

/* ================= 6. companions ================= */
const PET={};
function petShell(color,rim,ink){
  const root=new T.Group(),mat=NB.paint({rim,rimColor:color}),u=mat.userData.u,im=inkMat(u,ink,.024),pivot=new T.Group();root.add(pivot);
  const rig={root,pivot,springs:[],knees:[],t:Math.random()*5,extra:{}},S={root,rig,pivot,mat,u,
    bone(par,p=[0,0,0]){const g=new T.Group();g.position.set(...p);g.rotation.order="YXZ";(par.g||par).add(g);return g},
    add(par,key,fn,o={}){const g=bake("pet/"+key,fn,o.tip),m=new T.Mesh(g,mat);m.castShadow=o.cast!==false;m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;(par.g||par).add(m);if(o.line!==false){const h=new T.Mesh(g,im);h.userData.ink=true;h.frustumCulled=false;h.matrixAutoUpdate=false;m.add(h)}return m},
    act:null,at:0,ad:1,al:false,hurt:0,ph:0,mv:0,vis:null,
    /* 0..1 envelope of the running action and its name */
    step(dt,e){rig.t+=dt;if(S.act){S.at+=dt;if(!S.al&&S.at>=S.ad)S.act=null}S.hurt=damp(S.hurt,0,9,dt);const sp=e.alive!==false?e.moving||0:0;S.mv=damp(S.mv,sp>.3?1:0,12,dt);S.sp=sp;
      const f=root.rotation.y;if(S.vis===null)S.vis=f;S.vis+=wrap(f-S.vis)*(1-Math.exp(-16*dt));pivot.rotation.y=wrap(S.vis-f);
      const dead=e.alive===false?e.deadT||0:0;u.flash.value=dead?0:e.hitT>0?.75*Math.min(1,e.hitT/.1):0;u.dissolve.value=clamp(dead/.8,0,1);root.visible=u.dissolve.value<1},
    k(){return S.act?S.al?(S.at/S.ad)%1:clamp(S.at/S.ad,0,1):0},
    end(dt){root.updateMatrixWorld(true);for(const s of rig.springs)springStep(s,rig,dt)}};
  return S;
}
const petApi=(S,step,sock,names)=>({root:S.root,play(n,o={}){if(n==="idle"||n==="run"){S.act=null;return}if(n==="hit"){S.hurt=1;return}n=names(n);const l=o.loop??(n==="cast"||n==="channel"||n==="victory");if(S.act===n&&l&&S.al)return;S.act=n;S.at=0;S.al=l;S.ad=l?1:Math.max(.12,o.dur||.45)},
  update(dt,e){dt=clamp(dt||0,0,.05);e=e||{};S.step(dt,e);step(dt,e);S.end(dt)},
  socket(n,v){const s=sock[n]||sock.chest;if(n==="ground")return v.setFromMatrixPosition(S.root.matrixWorld);s[0].updateWorldMatrix(true,false);return v.set(...s[1]).applyMatrix4(s[0].matrixWorld)},
  dispose(){NB.disposeTree(S.root);S.mat.dispose()}});
/* strike curve: draw back, snap out, settle */
const snapK=k=>k<.25?-smooth(k/.25)*.5:k<.42?lerp(-.5,1,Math.pow((k-.25)/.17,2)):1-smooth((k-.42)/.58);

/* Xiaotian, the hound that howls at heaven: all chest, legs and opinion */
PET.burr=()=>{
  const C={fur:"#efeae0",fur2:"#a9a7b4",grey:"#8d93a8",dark:"#3a3d4e",nose:"#231d25",sl:"#3f5f8a",sv:"#dfe6ea",gold:"#edb94a",eye:"#ffd76a",pink:"#d9aaa2"},S=petShell("#e4eeff",.45,"#171a24"),{bone,add,rig}=S;
  const mid=bone(S.pivot,[0,.6,0]),front=bone(mid,[0,0,.02]),rump=bone(mid,[0,0,-.02]),neck=bone(front,[0,.045,.27]),head=bone(neck,[0,.3,.13]),jaw=bone(head,[0,-.018,.075]);
  add(front,"xfront",()=>[a(loft([[-.08,.07,.08,0,-.02],[.03,.092,.12,0,.012],[.15,.106,.15,0,.034],[.25,.09,.128,0,.016],[.33,.05,.075,0,-.03]],14),C.fur,0,1,[PI/2,0,0],{grad:.25}),...[.0,.07,.14].map(z=>a(tube([[.03,.095,z],[.08,.05,z-.012],[.1,-.02,z-.02]],[.004,.0065,.002],4,8),C.fur2,0,1,0,{grad:0})),...[.0,.07,.14].map(z=>a(tube([[-.03,.095,z],[-.08,.05,z-.012],[-.1,-.02,z-.02]],[.004,.0065,.002],4,8),C.fur2,0,1,0,{grad:0})),...both([a(ball,C.fur,[.075,.0,.2],[.05,.1,.075],[.25,0,0],{grad:.2})])]);
  add(rump,"xrump",()=>[a(loft([[-.37,.035,.04,0,-.02],[-.31,.08,.088,0,-.006],[-.21,.096,.104,0,-.016],[-.09,.072,.07,0,-.036],[.05,.07,.078,0,-.02]],14),C.fur,0,1,[PI/2,0,0],{grad:.25}),...both([a(ball,C.fur,[.07,-.02,-.22],[.05,.105,.095],[-.2,0,0],{grad:.2})]),...[0,1,2,3,4].map(i=>a(ball,C.fur2,[0,.082+(i>1?.012:0),.02-i*.07],[.017,.01,.026],0,{grad:0}))]);
  add(neck,"xneck",()=>[a(tube([[0,-.05,-.03],[0,.08,.05],[0,.2,.09],[0,.31,.12]],[[.09,.09],[.066,.066],[.052,.052],[.05,.05]],11,12),C.fur,0,1,0,{grad:.15}),
    /* broad collar with an eye on it, a gift from his master */
    ...xf([a(loft([[-.034,.071,.071],[.034,.062,.062]],16),C.sl),...[-.034,.034].map(y=>a(ring(.068-y*.13,.0085,16,5),C.sv,[0,y,0],1,[PI/2,0,0])),a(ball,C.gold,[0,-.03,.075],[.028,.02,.012],0,{glow:.2}),a(ball,"#fff3c8",[0,-.03,.084],[.012,.014,.008],0,{glow:1.6,grad:0})],[0,.11,.062],[.42,0,0])]);
  add(head,"xhead",()=>[a(loft([[-.075,.036,.036],[-.03,.062,.058],[.03,.058,.054,0,.002],[.09,.036,.036,0,.012],[.18,.026,.024,0,.018],[.27,.02,.018,0,.022],[.285,.008,.008,0,.022]],12),C.fur,0,1,[PI/2+.08,0,0],{grad:.12}),a(ball,C.nose,[0,-.022,.287],[.016,.013,.012],0,{grad:0}),
    ...both([a(ball,C.dark,[.04,.016,.062],[.011,.013,.02],[0,.5,0],{grad:0}),a(ball,C.eye,[.044,.016,.066],[.007,.009,.013],[0,.5,0],{glow:1.7,grad:0}),a(tube([[.05,.004,.05],[.042,-.012,.12],[.03,-.02,.19]],[.002,.004,.001],4,8),C.grey,0,1,0,{grad:0}),
      /* rose ears, folded back */
      a(tube([[.035,.045,-.02],[.07,.075,-.05],[.092,.06,-.1],[.1,.015,-.13]],[[.016,.02],[.013,.032],[.01,.028],[.002,.003]],7,12),C.grey,0,1,0,{c2:C.fur2,grad:.05})])]);
  add(jaw,"xjaw",()=>[a(loft([[-.03,.028,.012],[.06,.022,.011],[.15,.014,.009],[.165,.004,.004]],8),C.fur,0,1,[PI/2+.06,0,0],{grad:.2}),a(ball,C.pink,[0,.006,.07],[.014,.005,.05],0,{grad:0})]);
  /* four long legs that really reach for the ground */
  const LG=[[.072,-.045,.2,1],[-.072,-.045,.2,1],[.074,-.03,-.24,0],[-.074,-.03,-.24,0]].map(([x,y,z,f])=>{const u=bone(S.pivot),l=bone(S.pivot),p=bone(S.pivot);
    add(u,f?"xfu":"xhu",()=>f?[a(loft([[.05,.038,.05],[-.05,.043,.056],[-.18,.031,.036],[-.27,.025,.028]],9),C.fur,0,1,0,{grad:.1})]:[a(loft([[.05,.04,.06],[-.06,.048,.078],[-.18,.03,.042],[-.28,.022,.027]],9),C.fur,0,1,0,{grad:.1})]);
    add(l,f?"xfl":"xhl",()=>f?[a(loft([[.02,.026,.029],[-.1,.023,.026],[-.26,.02,.022]],8),C.fur,0,1,0,{c2:C.fur2})]:[a(tube([[0,.02,0],[0,-.09,-.045],[0,-.135,-.062],[0,-.2,-.032],[0,-.28,0]],[[.03,.028],[.024,.024],[.025,.027],[.021,.021],[.021,.021]],8,16),C.fur,0,1,0,{c2:C.fur2})]);
    add(p,"xp",()=>[a(loft([[-.032,.028,.048,0,.018],[-.008,.028,.044,0,.016],[.02,.018,.02]],9,2.4),C.fur2,0,1,0,{grad:.2}),...[-.014,.0,.014].map(q=>a(dot,C.dark,[q,-.024,.066],[.005,.005,.007],0,{grad:0}))]);
    return{u,l,p,f,o:new V3(x,y,z),x,z:z+(f?.0:-.04),a:f?.27:.28,b:f?.26:.28}});
  const tl=[.24,.24,.24].reduce((L,len,i)=>{const s=spring(rig,i?L[i-1].g:rump,i?[0,-.03,-.235]:[0,.03,-.35],len,{axis:[0,i?-.12:-.55,-1],k:[70,34,22][i],d:4,g:3,wob:3,cone:.4});add(s,"xt"+i,()=>[a(tube([[0,0,.015],[0,-.012,-.12],[0,-.03,-.25]],[[.021-i*.005,.021-i*.005],[.019-i*.005,.02-i*.005],[.0155-i*.0052,.0155-i*.0052]],7,7),i>1?C.grey:C.fur,0,1,0,{grad:.05})]);L.push(s);return L},[]);
  const st=new V3(),go=new V3(),po=new V3(),en=new V3(),wrapK=v=>v-Math.floor(v);
  return petApi(S,(dt,e)=>{
    const t=rig.t,m=S.mv,sp=S.sp||0,run=clamp(sp/6.5,0,1.35),n=S.act,k=S.k();S.ph=wrapK(S.ph+dt*(sp>.3?lerp(1.5,2.5,Math.min(1,run)):0));
    const bite=/^(attack|release|slam|throw|shoot|spin)/.test(n||"")?snapK(k):0,leap=n==="leap"||n==="dash"?sin(k*PI):0,cast=n==="cast"||n==="channel"?1:0,die=n==="die"?smooth(k):0,win=n==="victory"?Math.abs(sin(k*PI*2)):0,hb=Math.max(0,bite),wb=Math.max(0,-bite);
    const g=S.ph*PI*2,flex=cos(g),gal=m*clamp(run*1.25,.3,1.1),air=Math.pow(Math.abs(sin(g+.35)),1.5)*.12*gal;S.cw=damp(S.cw||0,cast,9,dt);const cw=S.cw;
    S.pivot.scale.setScalar(1.1);S.pivot.position.set(0,leap*.55+win*.16+hb*.16-die*.42,hb*.38-wb*.12);S.pivot.rotation.set(-hb*.12+leap*0,0,die*1.4);
    mid.position.set(0,.6+air+sin(t*2.6)*.006*(1-m)-wb*.1-S.hurt*.06-.05*gal,0);mid.rotation.x=(sin(g+.5)*.1)*gal-leap*.3*cos(k*PI)-cw*.2-hb*.12+wb*.16;
    /* the back folds and opens: the whole secret of a sighthound */
    front.rotation.x=flex*.24*gal+hb*.1;rump.rotation.x=-flex*.34*gal-S.hurt*.2;
    const lk=(1-m)*(bite?0:1);neck.rotation.set(-.02+.5*gal-flex*.2*gal+sin(t*2.6-.4)*.02+wb*.3+hb*.65-cw*.35-leap*-.2,sin(t*.7)*.3*lk,0);head.rotation.set(-.42*gal+flex*.14*gal-hb*.7-cw*.75+sin(t*.9)*.05-S.hurt*.4,sin(t*.7+.5)*.4*lk,sin(t*.45)*.14*lk);jaw.rotation.x=.04+cw*.55+(bite<0?wb*1.3:hb<.98?hb*.7:.1)+gal*.22*(.6+.4*sin(g));
    mid.updateMatrix();front.updateMatrix();rump.updateMatrix();
    LG.forEach((l,i)=>{const sd=i%2;_m.multiplyMatrices(mid.matrix,(l.f?front:rump).matrix);st.copy(l.o).applyMatrix4(_m);
      const q=g+(l.f?PI:0)+(sd?.55:0),A=.4*Math.min(1,run)*m+(m?.06*m:0);let z=l.z+cos(q)*A+(l.f?.05:.02)*gal,y=Math.max(0,sin(q))*.24*gal*(l.f?1:.85)+Math.max(0,air-.02)*.6;
      if(l.f){z+=hb*.34-wb*.03+leap*.32+cw*.05;y+=hb*(sd?.34:.22)+leap*.18}else{z-=hb*.1+leap*.34;y+=leap*.12}z+=(sd?-1:1)*(l.f?.03:-.04)*(1-m);
      go.set(l.x*(1+.12*(1-m)),.032+y,z);po.set(0,0,l.f?-1:1);reach(st,go,l.a,l.b,po,l.f?1:-1,l.u,l.l,en);l.p.position.copy(en);l.p.rotation.x=Math.max(0,-sin(q))*0+(y>.02?.9*Math.min(1,y*5):0)});
    tl[0].pre.setFromEuler(_eu.set(.25*gal+cw*.5+win*.6,sin(t*(win?18:2.2))*(.12+win*.4)*(1-m),0));
    S.u.rim.value=.45+cw*.9},
   {head:[head,[0,.03,.05]],weapon:[head,[0,-.02,.26]],hand:[head,[0,-.02,.26]],chest:[mid,[0,0,.1]]},n=>n);
};

/* Ox-Head, constable of the Underworld: the part of him that is needed for arrests */
PET.creditor=()=>{
  const C={hide:"#6a4a48",hide2:"#35232c",muz:"#b98d80",horn:"#efe2c2",horn2:"#6b5548",tun:"#2c3352",tun2:"#12162a",red:"#b4303a",red2:"#5c1426",iron:"#7a8492",iron2:"#2f3542",gold:"#dcae52",eye:"#ffcf6b",smoke:"#5c4a92",smoke2:"#b79cff",paper:"#fff0cf",wood:"#5a3a2c"},S=petShell("#cdb4ff",.8,"#100c18"),{bone,add,rig}=S;
  const bd=bone(S.pivot,[0,1.12,0]),hd=bone(bd,[0,.47,.1]);
  add(bd,"obody",()=>[a(loft([[-.32,.17,.14],[-.2,.225,.185],[-.02,.29,.225],[.18,.36,.25],[.32,.34,.23],[.42,.19,.17],[.47,.12,.12]],16,2.3),C.tun,0,1,0,{c2:C.tun2,grad:.1}),
    a(tube([[.27,.35,-.02],[.2,.3,.2],[-.02,.1,.255],[-.25,-.1,.17]],[[.03,.014],[.05,.018],[.05,.018],[.04,.014]],8,16),C.red,0,1,0,{c2:C.red2}),a(tube([[.27,.35,-.02],[.2,.27,-.2],[-.02,.1,-.24],[-.25,-.1,-.17]],[[.03,.014],[.05,.018],[.05,.018],[.04,.014]],8,16),C.red,0,1,0,{c2:C.red2}),
    a(loft([[-.23,.232,.194],[-.15,.25,.208]],18,2.2),C.wood),a(slab(.13,.1,.04,.014),C.iron,[0,-.19,.205],1,0,{c2:C.iron2}),...around(9,(x,z)=>a(dot,C.gold,[x*.248,-.19,z*.206],.015),.4),
    /* warrant tablet on the chest */
    a(slab(.11,.17,.025,.01),C.gold,[-.12,.2,.247],1,[-.12,-.25,.05]),a(slab(.075,.13,.028,.006),C.paper,[-.12,.2,.25],1,[-.12,-.25,.05],{glow:.25,grad:0}),...[.03,0,-.03].map((y,i)=>a(slab(.05-i*.008,.01,.01,.002),C.red,[-.122,.2+y,.267],1,[-.12,-.25,.05],{grad:0})),...both([a(ball,C.hide,[.21,.3,-.03],[.16,.13,.16],[0,0,-.3],{c2:C.hide2})])]);
  /* below the belt he is only weather */
  const sm=[.3,.3,.32].reduce((L,len,i)=>{const s=spring(rig,i?L[i-1].g:bd,i?[0,-len+.02,-.03]:[0,-.26,0],len,{axis:[0,-1,-.12*i-.04],k:[60,24,12][i],d:[5,3.4,2.4][i],g:4,wob:4+i*2,cone:.5});const r=[.215,.165,.1][i],r1=[.165,.1,.012][i];
    add(s,"osm"+i,()=>[a(loft([[-len,r1,r1*.85],[-len*.66,lerp(r,r1,.55)*1.08,lerp(r,r1,.55)],[-len*.33,lerp(r,r1,.25)*.97,lerp(r,r1,.25)*.85],[.03,r,r*.84]],12),i?C.smoke:C.tun2,0,1,0,{c2:i>1?C.smoke2:i?"#7a63b8":C.smoke,glow:i*.22,grad:0}),...around(3+i%2,(x,z,q,j)=>a(tube([[x*r*.8,-.04,z*r*.7],[x*r*1.35,-.12-j*.03,z*r*1.15],[x*r*1.5,-.24-j*.03,z*r*1.3]],[[.03,.02],[.026,.016],[.002,.002]],6,8),i>1?C.smoke2:C.smoke,0,1,0,{glow:.2+i*.2,grad:0}),i*.9)]);L.push(s);return L},[]);
  add(hd,"ohead",()=>[a(loft([[-.1,.15,.15,0,-.06],[0,.165,.17,0,-.02],[.12,.155,.155,0,-.01],[.2,.1,.1,0,-.03],[.22,.03,.03,0,-.03]],14,2.3),C.hide,[0,.06,.02],1,0,{c2:C.hide2,grad:.1}),a(loft([[-.02,.12,.115],[.1,.105,.1],[.2,.1,.086],[.27,.098,.08],[.3,.06,.05]],13,2.4),C.hide,[0,.03,.05],1,[PI/2+.42,0,0],{c2:C.hide,grad:.2}),a(loft([[0,.105,.088],[.06,.112,.094],[.1,.085,.07],[.115,.03,.03]],13,2.4),C.muz,[0,-.07,.25],1,[PI/2+.42,0,0],{grad:.15}),
    ...both([a(ball,"#2a1518",[.05,-.075,.355],[.018,.013,.012],[0,.4,.4],{grad:0}),a(ball,"#1b1016",[.112,.095,.14],[.034,.028,.026],[0,.65,-.12],{grad:0}),a(ball,C.eye,[.119,.093,.156],[.02,.019,.014],[0,.65,-.12],{glow:1.9,grad:0}),a(tube([[.055,.122,.175],[.115,.142,.158],[.162,.125,.105]],[.01,.017,.006],6,8),C.hide2,0,1,0,{grad:0}),
      a(loft([[-.17,.012,.008],[-.11,.05,.018],[-.03,.036,.016],[0,.02,.014]],9),C.hide,[.15,.11,-.02],1,[.25,.2,1.75],{c2:C.hide2}),
      /* the horns: wide, level, then sharply up */
      a(tube([[.08,.2,-.02],[.2,.235,-.03],[.36,.25,-.01],[.47,.34,.02],[.5,.5,.03]],[[.055,.055],[.056,.056],[.046,.046],[.03,.03],[.004,.004]],10,24),C.horn,0,1,0,{c2:C.horn2,grad:0}),...[.17,.225,.28].map((x,i)=>a(ring(.058-i*.003,.009,12,5),i===1?C.iron:C.horn2,[x,.23+i*.006,-.026],1,[0,PI/2,0]))]),
    a(ring(.045,.011,14,6),C.iron,[0,-.13,.35],1,[.3,0,0]),a(loft([[0,.1,.06],[.05,.08,.06],[.12,.01,.02]],8),C.hide2,[0,.24,.02],1,[.5,0,0]),
    /* constable's cloth cap between the horns */
    a(loft([[0,.112,.112],[.05,.12,.12],[.1,.085,.085],[.16,.05,.05],[.18,.01,.01]],10,2.6),C.tun,[0,.24,-.05],1,[-.12,0,0],{c2:C.tun2}),a(ring(.115,.016,16,5),C.red,[0,.262,-.052],1,[PI/2-.12,0,0])]);
  /* two heavy arms, solved from shoulder to fist */
  const fistBig=k=>[a(loft([[-.1,.055,.07],[-.05,.085,.09],[.04,.085,.09],[.08,.055,.06]],10,2.4),C.hide,[0,-.3,0],k,0,{c2:C.hide2}),...[-.06,-.02,.02,.055].map(y=>a(ball,C.hide,[0,-.3+y,.07],[.07,.024,.045],0,{c2:C.hide2,grad:.3}))];
  const arms=[1,-1].map(s=>{const u=bone(bd),l=bone(bd);add(u,"oua",()=>[a(loft([[.06,.07],[0,.125],[-.12,.115],[-.24,.09]],11),C.hide,0,1,0,{c2:C.hide2}),a(loft([[.075,.06],[.02,.142],[-.08,.146],[-.1,.12]],12),C.tun,0,1,0,{c2:C.tun2})]);add(l,"ofa",()=>[a(loft([[.03,.085],[-.08,.1],[-.22,.075]],11),C.hide,0,1,0,{c2:C.hide2}),a(loft([[-.1,.106],[-.21,.09]],12),C.iron,0,1,0,{c2:C.iron2}),...fistBig(1)]);
    return{s,u,l,p:new V3(s*.45,-.05,.25),v:new V3(),sh:new V3(s*.35,.28,0),end:new V3()}});
  const fork=bone(bd);add(fork,"fork",()=>[a(rod(.024,.024,1.36,8),C.wood,[0,-.02,0],1,0,{grad:.05}),a(rod(.034,.034,.1,8),C.red,[0,.0,0]),a(loft([[-.76,.004],[-.7,.03],[-.66,.028]],7),C.iron),a(loft([[.62,.03],[.66,.045],[.72,.04]],9),C.iron,0,1,0,{c2:C.iron2}),a(tube([[-.15,1.14,0],[-.165,.96,0],[-.12,.8,0],[0,.74,0],[.12,.8,0],[.165,.96,0],[.15,1.14,0]],[[.003,.003],[.022,.022],[.028,.028],[.034,.034],[.028,.028],[.022,.022],[.003,.003]],8,30),C.iron,0,1,0,{c2:C.iron2,grad:0}),...both([a(loft([[0,.016,.012],[.07,.002,.002]],5),C.iron,[.165,.94,0],1,[0,0,-2.3])])],{tip:true});
  const lan=spring(rig,bd,[0,0,0],.34,{axis:[0,-1,0],k:2,d:1.8,g:18,wob:1.5});
  add(lan,"lantern",()=>[a(rod(.006,.006,.12,4),C.iron2,[0,-.06,0]),a(loft([[-.14,.05],[-.12,.075],[-.11,.03]],8),C.iron2),a(loft([[-.36,.06],[-.33,.105],[-.24,.125],[-.16,.1],[-.13,.06]],14),"#ffe3a8",0,1,0,{glow:.62,grad:0,c2:"#c39bff"}),...[-.19,-.24,-.29].map(y=>a(ring(.122-Math.abs(y+.24)*.35,.005,18,4),C.wood,[0,y,0],1,[PI/2,0,0])),a(loft([[-.4,.03],[-.38,.065],[-.355,.06]],8),C.iron2),a(loft([[-.55,.02],[-.45,.014],[-.4,.006]],6),C.red),a(slab(.05,.09,.005,.002),C.red,[0,-.245,.122],1,0,{grad:0,glow:.4})]);
  const pole=new V3(),tg=new V3(),fd=new V3(),UP=new V3(0,0,1);
  return petApi(S,(dt,e)=>{
    const t=rig.t,n=S.act,k=S.k(),hits=/^(attack|release|slam|throw|shoot|spin|leap)/.test(n||""),st=hits?snapK(k):0,big=n==="attack3"||n==="slam"||n==="leap",cast=n==="cast"||n==="channel"||n==="victory"?1:0,die=n==="die"?smooth(k):0,hb=Math.max(0,st),wb=Math.max(0,-st)*2;S.cw=damp(S.cw||0,cast,8,dt);const cw=S.cw;
    bd.position.set(sin(t*.9)*.04,1.14+sin(t*1.6)*.06-die*.75+cw*.12+wb*(big?.2:.05)-hb*(big?.28:.04),hb*.24-wb*.1-S.hurt*.2);bd.rotation.set(.05+S.mv*.24+hb*(big?.5:.22)-wb*(big?.3:.06)-cw*.14-S.hurt*.35+die*.7,(big?0:wb*-.55+hb*.5)+sin(t*.7)*.07,sin(t*1.1)*.03+die*.5);
    hd.rotation.set(-S.mv*.18-hb*.25+wb*.12+cw*-.2+sin(t*1.6-.6)*.04+S.hurt*-.3,(big?0:wb*.45-hb*.35)+sin(t*.6)*.18*(hits?0:1),sin(t*.8)*.05);
    arms.forEach(A=>{const R=A.s<0;if(R){tg.set(-.5,-.02+sin(t*1.8)*.03,.2);if(big){tg.lerp(_v.set(-.2,.72,.02),wb);tg.lerp(_v.set(-.1,.06,.58),hb)}else{tg.lerp(_v.set(-.58,.1,-.2),wb);tg.lerp(_v.set(-.05,.05,.62),hb)}tg.lerp(_v.set(-.42,.52,.22),cw)}
      else{tg.set(.48,.16+sin(t*1.5+1)*.03,.3);if(big){tg.lerp(_v.set(.3,.5,.1),wb);tg.lerp(_v.set(.42,.1,.3),hb)}else tg.lerp(_v.set(.6,.2,-.05),hb);tg.lerp(_v.set(.45,.62,.3),cw)}
      A.v.addScaledVector(tg.sub(A.p),640*dt).multiplyScalar(Math.exp(-28*dt));A.p.addScaledVector(A.v,dt);pole.set(A.s*.8,-.7,-.5);reach(A.sh,A.p,.27,.31,pole,1,A.u,A.l,A.end)});
    const hR=arms[1],hL=arms[0];fork.position.copy(hR.end);
    fd.set(-.12,1,.16);if(big){fd.lerp(_v.set(.05,.55,-1),wb);fd.lerp(_v.set(.08,.3,1),hb)}else{fd.lerp(_v.set(-.3,.12,1),Math.min(1,wb*1.3));fd.lerp(_v.set(.05,-.04,1),Math.min(1,hb*1.3))}fd.lerp(_v.set(0,1,.02),cw*.8).normalize();
    fork.quaternion.slerp(_q.setFromUnitVectors(UP,fd),1-Math.exp(-(hits?38:14)*dt));lan.g.position.copy(hL.end);
    S.u.rim.value=.75+cw*.9},
   {head:[hd,[0,.1,0]],weapon:[fork,[0,0,1]],hand:[arms[0].l,[0,-.32,0]],chest:[bd,[0,.1,0]]},n=>n);
};

/* ================= 5c. the string poses: heavy1-3, rise, thrust, whirl, stomp, flip, flurry, burstout, palm, draw =================
   One body for all, bent by the temper of the hero: lean, twist, low (how deep the knees go), jump, sq (squash), step.
   The hero supplies the stations of his arms (D.arms): ld load, hi overhead, lo struck down, rt drawn back to the right, mid sweep in front,
   lf swept past to the left, sc scoop from below, ri rising in front, sky, ck cocked for a stab, st stab, wd whirl, up1 arms before a stamp, dn after it,
   ga gather, op open, pw palm drawn back, pc palm out, dr reaching for the foe, dp hauled home.
   Weapon angles in the stations are measured from the front of the hero and from the level ground, the lean of the body is taken out here. */
const FEET={lunge:{fR:[-.17,0,-.4,.85,-.35],fL:[.17,0,.42,0,.08]},back:{fR:[-.2,0,-.3,0,-.7],fL:[.15,0,.28,-.2,.05]},toes:{fR:[-.17,0,-.16,.75,-.25],fL:[.16,0,.14,.5,.15]},brace:{fR:[-.33,0,-.22,.25,-.6],fL:[.29,0,.3,0,.4]},
  squat:{fR:[-.27,0,-.1,.1,-.6],fL:[.27,0,.1,0,.5]},tuck:{fR:[-.13,.3,-.16,.9,0],fL:[.13,.42,.12,.4,0]},hang:{fR:[-.13,.22,-.42,1.15,0],fL:[.13,.38,.06,.5,0]},knee:{fR:[-.12,.5,.26,.25,0],fL:[.14,0,-.04,0,.3]},stamp:{fR:[-.19,0,.32,0,-.2],fL:[.2,0,-.26,.4,.45]},
  away:{fR:[-.2,0,-.34,.1,-.6],fL:[.16,0,.24,-.35,.05]},rise:{fR:[-.13,.3,.16,.3,0],fL:[.13,.05,-.12,1.1,.1]}};
function combos(D){
  const Rg=Object.assign({hip:.8,hipW:.115,thigh:.37,shin:.37,ankle:.08},D.rig),K=Rg.hip/.8,G={hip:Rg.hip,leg:Rg.thigh+Rg.shin,ankle:Rg.ankle,w:Rg.hipW,footMax:D.footMax};
  const S=D.arms,T=Object.assign({lean:1,twist:1,low:1,jump:1,sq:1,step:1,flip:1,hold:1},D.temper);
  /* station + body: c chest, h hips, p pelvis; the head looks at the foe on its own */
  const B=(st,c,h,p,o={})=>{const cx=c[0]*T.lean,cy=c[1]*T.twist,hx=h[0]*T.lean,hy=h[1]*T.twist,r=Object.assign({},st,{c:[cx,cy,c[2]||0],h:[hx,hy,h[2]||0],n:[clamp(-(cx+hx)*.6,-.6,.5),clamp(-(cy+hy)*.85,-1.1,1.1),-((c[2]||0)+(h[2]||0))*.6],p:[p[0],p[1]*T.low,p[2]*T.step],sq:(o.sq||0)*T.sq,lift:(o.lift||0)*T.jump},o.f);
    for(const w of["W","V"])if(r[w]&&!(st.raw)){const v=r[w];r[w]=[v[0]-cy-hy,v[1]+(cx+hx)*cos(v[0]),v[2]||0]}
    for(const k in o)if(k!=="f"&&k!=="sq"&&k!=="lift")r[k]=o[k];
    /* the pelvis sinks as far as the step asks for, so both feet stay on the ground */
    if(r.lift<.04)for(const f of[r.fR,r.fL])if(f&&f[1]<.02){const he=sin(Math.max(0,f[3]))*.14,x=f[0]*K,z=(f[2]-r.p[2])*K,q=G.footMax||9,l=hyp(f[0]*K,f[2]*K),u=l>q?q/l:1,sd=f===r.fR?-1:1,d=hyp(Math.abs(x)*u-G.w*cos(hy),(f[2]*u-r.p[2])*K+sd*G.w*sin(hy)),L=G.leg*.96;r.p[1]=Math.min(r.p[1],(Math.sqrt(Math.max(.02,L*L-d*d))-G.hip+.03+G.ankle+he)/K)}
    return r};
  /* the same for a hero with the weapon in the left hand: everything the other way round */
  const flp=f=>f&&{fR:[-f.fL[0],f.fL[1],f.fL[2],f.fL[3],-f.fL[4]],fL:[-f.fR[0],f.fR[1],f.fR[2],f.fR[3],-f.fR[4]]},Bm=D.leftFirst?(st,c,h,p,o={})=>{const q=Object.assign({},o,{f:flp(o.f)});if(o.turn!==undefined)q.turn=-o.turn;return B(st,[c[0],-c[1],-(c[2]||0)],[h[0],-h[1],-(h[2]||0)],[-p[0],p[1],p[2]],q)}:B;
  const mix=(a,b,u)=>{const r={};for(const k in a){const x=a[k],y=b[k]??x;r[k]=Array.isArray(x)?x.map((q,i)=>lerp(q,y[i]??q,u)):typeof x==="number"?lerp(x,y,u):x}return r};
  const F=FEET,mv=(s,yaw,pit,dy=0)=>Object.assign({},s,s.W&&{W:[s.W[0]+yaw,s.W[1]+pit,s.W[2]||0]},s.R&&{R:[s.R[0],s.R[1]+dy,s.R[2]]});
  const fw=T.flip?{a:{flip:.3,turn:0},b:{flip:.62,turn:0},c:{flip:1,turn:0}}:{a:{turn:-.5},b:{turn:PI*1.25},c:{turn:TAU2}};
  const H=.09*T.hold,J=T.flip?Math.max(1,1/T.jump):1,up=T.flip?Object.assign({},S.hi,S.hi.W&&{W:[S.hi.W[0],1.45,S.hi.W[2]]},S.hi.V&&{V:[S.hi.V[0],1.45,S.hi.V[2]]}):S.hi,out={
    /* overhead smash: dip, rise onto the toes, everything down */
    heavy1:{legs:1,hs:H,sd:.11,k:[[.12,"O",B(S.ld,[.2,-.25],[.18,-.1],[0,-.2,-.05],{sq:-.08,f:F.back})],[.42,"O",B(S.hi,[-.42,-.08],[-.2,-.04],[0,.03,-.12],{sq:.1,lift:.05,f:F.toes})],[.5,"s",B(S.hi,[-.5,-.08],[-.22,-.04],[0,.04,-.14],{sq:.12,lift:.07})],
      [.6,"I",B(S.lo,[.5,.04],[.36,0],[0,-.3,.2],{sq:-.16,f:F.brace})],[.72,"l",{sq:-.12}],[.8,"b",{sq:.02}],[1,"s",B(S.lo,[.2,.04],[.12,0],[0,-.14,.08])]]},
    /* wide sweep from far behind to far behind */
    heavy2:{legs:1,hs:.06,sd:.12,k:[[.36,"O",Bm(S.rt,[.04,-.8],[.06,-.5],[-.07,-.18,-.14],{sq:-.07,f:F.back})],[.5,"s",Bm(S.rt,[.05,-.9],[.08,-.58],[-.08,-.2,-.16],{sq:-.09})],
      [.6,"I",Bm(S.mid,[.24,.14],[.14,.1],[.03,-.22,.16],{sq:.02,f:F.lunge})],[.69,"o",Bm(S.lf,[.2,.85],[.1,.45],[.08,-.2,.18])],[.83,"l",{}],[1,"s",Bm(S.lf,[.1,.55],[.04,.25],[.04,-.12,.1])]]},
    /* long gathering, a jump, and the crush */
    heavy3:{legs:1,glow:.5,hs:H*1.2,sd:.17,k:[[.2,"O",B(S.ld,[.34,-.2],[.3,-.1],[0,-.34,-.04],{sq:-.15,f:F.squat})],[.26,"s",{sq:-.17*T.sq}],[.46,"O",B(S.hi,[-.46,0],[-.22,0],[0,.02,-.04],{sq:.11,lift:1,f:F.hang})],[.54,"s",B(S.hi,[-.56,0],[-.24,0],[0,.02,-.05],{sq:.09,lift:1.04})],
      [.62,"i",B(S.lo3||S.lo,[.56,0],[.42,0],[0,-.36,.16],{sq:-.22,f:F.brace})],[.74,"l",{sq:-.17*T.sq}],[.83,"b",{sq:.03}],[1,"s",B(S.lo3||S.lo,[.24,0],[.16,0],[0,-.18,.08])]]},
    /* from below the knee to over the head, the whole body goes after it */
    rise:{legs:1,hs:.06,sd:.11,k:[[.34,"O",Bm(S.sc,[.38,-.55],[.3,-.3],[-.03,-.32,-.06],{sq:-.13,f:F.squat})],[.46,"s",Bm(S.sc,[.42,-.6],[.32,-.34],[-.03,-.34,-.06],{sq:-.15})],
      [.56,"I",Bm(S.ri,[.02,.1],[.02,.08],[0,-.1,.14],{sq:.05,lift:.02,f:F.lunge})],[.68,"O",Bm(S.sky,[-.3,.32],[-.14,.2],[0,.05,.14],{sq:.12,lift:.42,f:F.rise})],[.84,"s",{lift:.36*T.jump}],[1,"i",Bm(S.sky,[.04,.2],[.06,.1],[0,-.18,.08],{sq:-.05,f:F.brace})]]},
    /* one long line from the heel to the point */
    thrust:{legs:1,hs:.1,sd:.09,k:[[.36,"O",B(S.ck,[.02,-.72],[.04,-.45],[-.04,-.2,-.2],{sq:-.06,f:F.back})],[.5,"s",B(S.ck,[.03,-.8],[.05,-.5],[-.05,-.23,-.23],{sq:-.08})],
      [.58,"I",B(S.st,[.3,.32],[.24,.26],[.02,-.27,.34],{sq:.05,f:{fR:[-.15,0,-.4,1,-.3],fL:[.16,0,.56,0,.05]}})],[.7,"l",{}],[1,"s",B(S.ck,[.12,-.2],[.08,-.1],[0,-.13,.08],{f:F.lunge})]]},
    /* two full turns, the weapon at arm's length */
    whirl:{legs:.6,sd:.13,k:[[.18,"O",Bm(S.wd,[.08,-.3],[.06,-.2],[0,-.18,0],{sq:-.07,turn:-.75,f:F.squat})],[.3,"i",Bm(S.wd,[.12,0],[.06,0],[0,-.14,0],{turn:1.25})],[.86,"l",Bm(S.wd,[.12,0],[.06,0],[0,-.16,0],{sq:.03,turn:TAU2*2-.2})],[1,"o",Bm(S.wd,[.16,.3],[.08,.15],[0,-.2,.04],{sq:-.05,turn:TAU2*2,f:F.brace})]],fn(P,k){if(k>.3&&k<.9){const q=sin((k-.3)*22);P[8]+=q*.06;P[9]+=cos((k-.3)*22)*.05}}},
    /* the knee comes up to the chest, the foot goes through the floor */
    stomp:{legs:1,hs:H,sd:.1,k:[[.38,"O",B(S.up1,[-.26,.05],[-.2,0],[.07,.02,-.06],{sq:.07,f:F.knee})],[.5,"s",B(S.up1,[-.32,.05],[-.22,0],[.08,.04,-.08],{sq:.09,fR:[-.12,.56,.26,.25,0]})],
      [.58,"I",B(S.dn,[.4,0],[.3,0],[0,-.27,.1],{sq:-.17,f:F.stamp})],[.7,"l",{sq:-.13*T.sq}],[.8,"b",{sq:.02}],[1,"s",B(S.dn,[.14,0],[.1,0],[0,-.13,.04])]]},
    /* head over heels, or once around for those with more dignity, and the blow falls out of the turn */
    flip:{legs:1,hs:H,sd:.13,k:[[.12,"O",B(S.ld,[.3,-.1],[.3,0],[0,-.3,-.02],{sq:-.13,flip:0,turn:0,f:F.squat})],[.34,"o",B(S.fl||S.ld,[T.flip?.45:-.1,0],[.2,0],[0,0,0],{sq:.06,lift:.72*J,...fw.a,f:F.tuck})],[.5,"l",B(up,[-.3,0],[-.1,0],[0,0,0],{sq:.05,lift:.86*J,...fw.b})],
      [.6,"i",B(S.lo,[.5,0],[.36,0],[0,-.32,.16],{sq:-.17,lift:0,...fw.c,f:F.brace})],[.72,"l",{sq:-.12*T.sq}],[.82,"b",{sq:.02}],[1,"s",B(S.lo,[.2,0],[.12,0],[0,-.14,.08])]]},
    /* three pokes: middle, high, deep */
    flurry:{sd:.07,k:[[.13,"O",B(S.ck,[.04,-.5],[.04,-.3],[-.02,-.1,-.08],{f:STEP_L})],[.25,"I",B(S.st,[.18,.28],[.12,.2],[.02,-.14,.14])],[.35,"o",B(mix(S.ck,S.st,.25),[.02,-.4],[.02,-.22],[-.03,-.09,.02])],[.45,"I",B(mv(S.st,-.2,.24,.1),[.06,.3],[.04,.2],[-.03,-.08,.2])],
      [.55,"o",B(mix(S.ck,S.st,.2),[.08,-.48],[.06,-.28],[.02,-.13,.04])],[.65,"I",B(mv(S.st,.1,-.12,-.05),[.32,.34],[.2,.24],[.03,-.24,.28],{f:F.lunge})],[.78,"l",{}],[1,"s",B(S.ck,[.1,-.1],[.06,-.05],[0,-.1,.08],{f:STEP_L})]]},
    /* small as a fist, then everything outwards */
    burstout:{legs:1,glow:.7,hs:H*1.3,sd:.08,k:[[.4,"O",B(S.ga,[.42,-.1],[.34,0],[0,-.32,-.04],{sq:-.14,f:F.squat,n:[.3,0,0]})],[.52,"s",{sq:-.18*T.sq,n:[.38,0,0]}],[.6,"i",B(S.op,[-.3,0],[-.14,0],[0,-.05,.04],{sq:.12,lift:.14,f:{fR:[-.36,0,-.1,.3,-.5],fL:[.36,0,.1,.3,.5]},n:[-.2,0,0]})],[.7,"l",{sq:.09*T.sq,lift:.16*T.jump}],[.84,"i",{lift:0,sq:-.05*T.sq,p:[0,-.16*T.low,.02],fR:[-.34,0,-.08,0,-.5],fL:[.34,0,.08,0,.5]}],[1,"s",B(S.op,[-.06,0],[0,0],[0,-.12,0],{n:[-.05,0,0]})]]},
    /* the free hand: from the hip straight to the breastbone of the foe */
    palm:{hs:.1,sd:.08,k:[[.36,"O",Bm(S.pw,[.04,.55],[.03,.32],[.02,-.16,-.14],{sq:-.05,f:F.back})],[.5,"s",Bm(S.pw,[.05,.62],[.04,.36],[.02,-.18,-.16],{sq:-.07})],[.59,"I",Bm(S.pc,[.2,-.42],[.14,-.28],[0,-.2,.24],{sq:.04,f:F.lunge})],[.72,"l",{p:[0,null,.25*T.step]}],[1,"s",Bm(S.pc,[.08,-.25],[.05,-.12],[0,-.1,.1])]]},
    /* reach out, take hold, and haul it home with the whole back, one step away */
    draw:{legs:1,hs:.05,sd:.11,k:[[.3,"O",Bm(S.ck,[.02,-.4],[.02,-.25],[0,-.1,-.08],{f:F.back})],[.5,"I",Bm(S.dr,[.36,.16],[.24,.12],[0,-.2,.24],{sq:.04,f:F.lunge})],[.56,"l",{}],[.76,"O",Bm(S.dp,[-.24,-.45],[-.16,-.3],[-.02,-.2,-.24],{sq:-.05,f:F.away})],[.88,"l",{p:[-.02,null,-.25*T.step]}],[1,"s",Bm(S.dp,[-.08,-.25],[-.04,-.15],[0,-.1,-.1])]]}
  };
  return out;
}
const TAU2=PI*2;
/* ---- the monkey: long arms, one hand on the staff as long as it goes well, always half in the air. x: staff growth ---- */
Object.assign(DEF.monk,{temper:{lean:1.05,twist:1.05,low:1.05,jump:1.25,step:1.05,hold:.9},arms:{
  ld:{R:[-1.3,-.3,.48],W:[-2.7,-.1,0],g:0,gz:-.28,L:[.5,-.15,.52],eR:.4,eL:.4,x:[-.05]},hi:{R:[-.22,.52,.36],W:[-.08,2.45,0],g:1,gz:-.28,eR:.7,eL:.7,x:[.6]},lo:{R:[-.42,-.12,.6],W:[.08,-.22,0],g:1,gz:-.28,eR:.3,eL:.3,x:[.9]},
  rt:{R:[-1.75,.12,.5],W:[-2.9,.12,0],g:0,L:[.4,-.05,.55],eR:.5,eL:.4,x:[.2]},mid:{R:[-.2,-.08,.63],W:[-.1,-.04,0],g:0,L:[1.7,-.1,.5],eR:.4,x:[.7]},lf:{R:[.5,-.12,.55],W:[2.3,.02,0],g:0,L:[2.1,-.1,.52],x:[.5]},
  sc:{R:[-1.5,-.42,.5],W:[-2.8,-.25,0],g:0,L:[.5,-.1,.5],eR:.2,x:[0]},ri:{R:[-.25,-.12,.62],W:[0,.12,0],g:0,L:[1.2,-.3,.45],x:[.4]},sky:{R:[-.35,.56,.46],W:[.15,1.75,0],g:0,L:[1.8,-.35,.5],eR:.4,x:[.45]},
  ck:{R:[-1.9,-.14,.44],W:[-.05,.02,0],g:1,gz:.44,eR:.6,eL:.3,x:[-.1]},st:{R:[-.44,-.08,.62],W:[0,.0,0],g:0,L:[2.2,.02,.52],eR:.3,eL:.3,x:[.45]},
  wd:{R:[-1.25,-.02,.62],W:[-1.35,.02,0],g:0,L:[1.45,.05,.6],eR:.5,eL:.5,x:[.35]},
  up1:{R:[-.5,.5,.44],W:[-1.55,.18,0],g:0,L:[.7,.42,.5],eR:.6,eL:.7,x:[.1]},dn:{R:[-1,-.1,.56],W:[-1.6,-.05,0],g:0,L:[1,-.1,.56],eR:.6,eL:.6,x:[.1]},
  ga:{R:[-.9,-.16,.44],W:[-.9,1.3,0],g:0,L:[.05,-.02,.32],eR:.7,eL:.8,x:[-.3]},op:{R:[-1.35,.2,.62],W:[-1.5,.3,0],g:0,L:[1.35,.2,.62],eR:.4,eL:.4,x:[.8]},
  pw:{L:[1.5,-.2,.3],eL:.4,R:[-1.1,-.2,.5],W:[-2.4,.35,0],g:0,x:[-.1]},pc:{L:[.45,.02,.63],eL:.4,R:[-1.9,-.12,.5],W:[-2.9,.15,0],g:0},
  dr:{R:[-.44,-.02,.62],W:[.06,-.12,0],g:0,L:[.5,.0,.55],eR:.4,x:[.6]},dp:{R:[-1.4,-.28,.38],W:[-.3,.5,0],g:0,L:[.7,-.1,.5],eR:.5,x:[-.1]}}});
/* ---- the boar: slow to start, impossible to stop. Low jumps, deep squash ---- */
Object.assign(DEF.warrior,{temper:{lean:1.05,twist:.95,low:.95,jump:.62,sq:1.35,step:.95,hold:1.25},arms:{fl:{R:[-.75,.05,.52],W:[-.7,1.1,0],g:1,gz:-.34,eR:.5,eL:.5},
  ld:{R:[-.8,-.16,.42],W:[-1.2,.7,0],g:1,gz:-.34,eR:.4,eL:.4},hi:{R:[-.25,.48,.34],W:[.04,2.35,0],g:1,gz:-.34,eR:.8,eL:.8},lo:{R:[-.3,-.22,.57],W:[.05,-.3,0],g:1,gz:-.34,eR:.3,eL:.4},
  rt:{R:[-1.65,.05,.48],W:[-2.75,.2,-1.35],g:1,gz:-.32,eR:.5,eL:.5},mid:{R:[-.15,-.14,.58],W:[-.1,-.06,-1.45],g:1,gz:-.32,eR:.4,eL:.5},lf:{R:[.42,-.2,.5],W:[2.2,-.02,-1.5],g:1,gz:-.32,eR:.4,eL:.4},
  sc:{R:[-1.25,-.35,.46],W:[-2.6,-.12,PI],g:1,gz:-.3,eR:.3,eL:.3},ri:{R:[-.2,-.1,.57],W:[0,.12,PI],g:1,gz:-.3},sky:{R:[-.05,.44,.4],W:[.1,1.6,PI],g:1,gz:-.3,eR:.6,eL:.6},
  ck:{R:[-1.6,-.18,.42],W:[-.05,.04,0],g:1,gz:.42,eR:.6,eL:.4},st:{R:[-.35,-.12,.57],W:[0,.0,0],g:1,gz:.3,eR:.4,eL:.3},
  wd:{R:[-1.1,-.08,.56],W:[-1.5,.02,-1.45],g:0,L:[1.35,.05,.54],eR:.5,eL:.6},
  up1:{R:[-.75,.3,.46],W:[-.9,1.25,PI],g:0,L:[.8,.35,.5],eR:.7,eL:.7},dn:{R:[-1.05,-.1,.5],W:[-1.5,.45,PI],g:0,L:[1.05,-.15,.52],eR:.7,eL:.7},
  ga:{R:[-.8,-.2,.46],W:[-.8,1.25,PI],g:0,L:[.1,-.2,.46],eR:.6,eL:.8},op:{R:[-1.4,.12,.56],W:[-1.6,.3,-1.4],g:0,L:[1.4,.12,.56],eR:.5,eL:.5},
  pw:{L:[1.5,-.16,.34],eL:.6,R:[-1,-.18,.4],W:[-2.5,.55,PI],g:0},pc:{L:[.42,-.02,.57],eL:.5,R:[-1.7,-.12,.44],W:[-2.8,.35,PI],g:0},
  dr:{R:[-.1,-.02,.6],W:[.02,-.14,0],g:1,gz:-.34,eR:.4,eL:.5},dp:{R:[-1.05,-.3,.36],W:[-.1,.02,0],g:1,gz:.2,eR:.5,eL:.4}}});
/* ---- the river general: upright, from the hips, both hands on the staff, never more than needed ---- */
Object.assign(DEF.paladin,{temper:{lean:.78,twist:.85,low:.9,jump:.6,sq:.6,step:1,flip:0,hold:1.15},arms:{
  ld:{R:[-.9,-.24,.46],W:[-1.2,.75,0],g:1,gz:-.4,eR:.3,eL:.4},hi:{R:[-.25,.48,.36],W:[-.06,2.2,0],g:1,gz:-.4,eR:.7,eL:.7},lo:{R:[-.36,-.18,.6],W:[.06,-.24,0],g:1,gz:-.4,eR:.3,eL:.4},
  rt:{R:[-1.6,.1,.5],W:[-2.85,.25,0],g:1,gz:-.42,eR:.5,eL:.5},mid:{R:[-.12,-.1,.62],W:[-.1,-.05,0],g:1,gz:-.42,eR:.4,eL:.5},lf:{R:[.42,-.16,.54],W:[2.2,-.06,0],g:1,gz:-.42,eR:.4,eL:.4},
  sc:{R:[-1.35,-.38,.48],W:[-2.7,-.2,0],g:1,gz:-.36,eR:.2,eL:.3},ri:{R:[-.22,-.1,.6],W:[0,.1,0],g:1,gz:-.4},sky:{R:[-.12,.46,.42],W:[.1,1.6,0],g:1,gz:-.4,eR:.6,eL:.5},
  ck:{R:[-1.75,-.18,.44],W:[-.04,.02,0],g:1,gz:.46,eR:.6,eL:.3},st:{R:[-.35,-.1,.6],W:[0,.0,0],g:1,gz:.32,eR:.4,eL:.3},
  wd:{R:[-.7,-.05,.58],W:[-1.35,.02,0],g:1,gz:-.42,eR:.5,eL:.6},
  up1:{R:[-.55,.36,.44],W:[-.1,1.5,0],g:0,L:[.7,.1,.5],eR:.4,eL:.5},dn:{R:[-.55,-.04,.52],W:[-.1,1.5,0],g:0,L:[.9,-.16,.52],eR:.3,eL:.5},
  ga:{R:[-.7,-.14,.44],W:[-.5,1.4,0],g:0,L:[.05,.0,.36],eR:.5,eL:.7},op:{R:[-1.35,.12,.6],W:[-1.5,.9,0],g:0,L:[1.35,.12,.6],eR:.4,eL:.4},
  pw:{L:[1.5,-.2,.34],eL:.4,R:[-.95,-.24,.48],W:[-.7,1.35,0],g:0},pc:{L:[.42,.02,.61],eL:.4,R:[-1.3,-.2,.5],W:[-1.4,1.2,0],g:0},
  dr:{R:[-.1,-.02,.62],W:[.02,-.1,0],g:1,gz:-.42,eR:.4,eL:.5},dp:{R:[-1.2,-.26,.38],W:[-.1,.05,0],g:1,gz:.3,eR:.5,eL:.4}}});
/* ---- the pale lady: two blades of bone, no weight at all, the feet hardly touch ---- */
Object.assign(DEF.rogue,{temper:{lean:.9,twist:1.05,low:.7,jump:1.05,sq:.6,step:1.05,hold:.8},arms:{
  ld:{R:[-1.9,-.25,.46],W:[-2.8,-.1,0],L:[1.9,-.25,.46],V:[2.8,-.1,0],eR:.4,eL:.4},hi:{R:[-.75,.44,.38],W:[-.5,2.1,0],L:[.75,.44,.38],V:[.5,2.1,0],eR:.8,eL:.8},lo:{R:[-.25,-.22,.54],W:[.1,-.3,0],L:[.25,-.22,.54],V:[-.1,-.3,0],eR:.3,eL:.3},
  lo3:{R:[.2,-.2,.5],W:[.6,-.26,.3],L:[-.2,-.12,.5],V:[-.6,-.26,-.3],eR:.4,eL:.6},
  rt:{R:[-1.95,.12,.48],W:[-2.9,.25,.5],L:[-.35,-.05,.44],V:[-2.2,.25,-.5],eR:.6,eL:.5},mid:{R:[-.25,-.08,.55],W:[-.1,-.05,.4],L:[.35,-.05,.52],V:[.3,.0,-.4],eR:.5,eL:.5},lf:{R:[.7,-.1,.48],W:[2.1,.0,.4],L:[1.9,.05,.5],V:[2.9,.1,-.4],eR:.5,eL:.5},
  sc:{R:[-1.3,-.42,.48],W:[-2.4,-.35,0],L:[1.3,-.42,.48],V:[2.4,-.35,0],eR:.2,eL:.2},ri:{R:[-.35,-.1,.55],W:[-.1,.15,0],L:[.35,-.1,.55],V:[.1,.15,0]},sky:{R:[-.7,.46,.42],W:[-.5,1.35,0],L:[.7,.46,.42],V:[.5,1.35,0],eR:.5,eL:.5},
  ck:{R:[-1.9,-.1,.42],W:[-.1,.05,0],L:[.6,-.1,.44],V:[.9,.35,0],eR:.8,eL:.5},st:{R:[-.1,.0,.56],W:[0,.0,0],L:[2.1,-.05,.5],V:[2.9,.1,0],eR:.5,eL:.4},
  wd:{R:[-1.4,.0,.55],W:[-1.5,.02,0],L:[1.4,.0,.55],V:[1.5,.02,0],eR:.5,eL:.5},
  up1:{R:[-1.2,.35,.46],W:[-1.1,.9,0],L:[1.2,.35,.46],V:[1.1,.9,0],eR:.8,eL:.8},dn:{R:[-1.1,-.3,.5],W:[-1.3,-.3,0],L:[1.1,-.3,.5],V:[1.3,-.3,0],eR:.5,eL:.5},
  ga:{R:[.55,.02,.36],W:[1.2,.95,0],L:[-.55,-.06,.34],V:[-1.2,.95,0],eR:.6,eL:.6},op:{R:[-1.45,.18,.56],W:[-1.6,.35,0],L:[1.45,.18,.56],V:[1.6,.35,0],eR:.5,eL:.5},
  pw:{L:[1.6,-.1,.34],V:[.4,.9,0],eL:.6,R:[-1.2,-.2,.46],W:[-2.3,.2,0],eR:.4},pc:{L:[.5,.04,.55],V:[1.35,.45,-.6],eL:.6,R:[-2.1,-.1,.48],W:[-2.9,.1,0],eR:.4},
  dr:{R:[-.35,.06,.55],W:[.5,.12,0],L:[.4,.04,.55],V:[-.5,.12,0],eR:.6,eL:.6},dp:{R:[-1.5,-.16,.36],W:[.3,.3,0],L:[1.5,-.16,.36],V:[-.3,.3,0],eR:.7,eL:.7}}});
/* ---- the lady of the fan: air does the work. roll 0 = the flat of the leaf strikes, roll 1.1 to 1.5 = it stands up and pushes ---- */
Object.assign(DEF.mage,{temper:{lean:.72,twist:.95,low:.5,jump:.8,sq:.55,step:.62,flip:0,hold:.9},arms:{
  ld:{R:[-1.15,-.2,.44],W:[-1.9,.45,.3],g:0,gz:-.24,L:[.6,-.05,.46],eR:.4,eL:.4},hi:{R:[-.2,.44,.32],W:[0,2.25,0],g:1,gz:-.24,eR:.8,eL:.8},lo:{R:[-.08,-.1,.56],W:[0,-.12,0],g:1,gz:-.24,eR:.3,eL:.3},
  rt:{R:[-1.9,.08,.46],W:[-2.9,.4,.85],g:0,L:[.35,-.02,.48],eR:.5,eL:.4},mid:{R:[-.15,-.02,.56],W:[-.1,.05,1.1],g:0,L:[1.75,-.08,.46],eR:.4},lf:{R:[.6,-.04,.48],W:[2.25,.16,1],g:0,L:[1.95,.02,.46],eR:.4},
  sc:{R:[-1.25,-.38,.46],W:[-2.5,-.15,0],g:0,L:[.5,-.02,.46],eR:.2},ri:{R:[-.2,-.1,.56],W:[0,.12,0],g:0,L:[1.1,-.2,.44]},sky:{R:[-.35,.46,.42],W:[.1,1.7,0],g:0,L:[1.6,-.15,.46],eR:.5},
  ck:{R:[-1.75,-.1,.4],W:[-.1,.12,1.45],g:0,L:[.45,.02,.48],eR:.7,eL:.4},st:{R:[-.1,.02,.56],W:[0,.04,1.5],g:0,L:[2.1,.05,.47],eR:.5,eL:.4},
  wd:{R:[-1.25,-.02,.54],W:[-1.35,.06,1.45],g:0,L:[1.35,.06,.52],eR:.4,eL:.6},
  up1:{R:[-.6,.38,.42],W:[-.6,1.35,0],g:0,L:[.9,.32,.46],eR:.6,eL:.7},dn:{R:[-1,-.12,.5],W:[-1.3,.16,.2],g:0,L:[1.05,-.15,.48],eR:.4,eL:.5},
  ga:{R:[-.55,-.1,.42],W:[-.3,1.2,0],g:0,L:[.1,-.05,.36],eR:.5,eL:.7},op:{R:[-1.35,.16,.55],W:[-1.5,.3,1.2],g:0,L:[1.35,.16,.51],eR:.4,eL:.5},
  pw:{L:[1.45,-.1,.3],eL:.6,R:[-1.25,-.2,.44],W:[-2.4,.5,.3],g:0},pc:{L:[.42,.05,.52],eL:.4,R:[-1.95,-.08,.46],W:[-2.9,.25,.3],g:0},
  dr:{R:[-.1,.06,.56],W:[0,.0,0],g:0,L:[.5,.03,.5],eR:.4},dp:{R:[-1.2,-.12,.36],W:[-.5,.95,0],g:0,L:[.7,-.12,.36],eR:.5}}});
/* ---- the monk of the long road: small steps, straight back, the staff rings before it strikes. Beads in the left hand ---- */
Object.assign(DEF.priest,{temper:{lean:.7,twist:.8,low:.55,jump:.55,sq:.5,step:.62,flip:0,hold:1},arms:{
  ld:{R:[-.75,-.14,.4],W:[-.6,1.3,0],g:0,gz:-.26,L:[.35,-.05,.36],eR:.3,eL:.4},hi:{R:[-.35,.45,.34],W:[-.15,2,0],g:1,gz:-.26,eR:.7,eL:.6},lo:{R:[-.15,-.08,.5],W:[0,-.14,0],g:1,gz:-.26,eR:.3,eL:.3},
  rt:{R:[-1.7,.08,.42],W:[-2.75,.45,0],g:0,L:[.35,.0,.42],eR:.5,eL:.4},mid:{R:[-.25,-.04,.5],W:[-.1,.03,0],g:0,L:[1.4,-.04,.42],eR:.4},lf:{R:[.35,-.04,.46],W:[2.1,.12,0],g:0,L:[1.7,-.06,.42],eR:.4},
  sc:{R:[-1.2,-.32,.42],W:[-2.5,-.08,0],g:0,L:[.3,.04,.4],eR:.2,eL:.4},ri:{R:[-.3,-.08,.5],W:[0,.12,0],g:0,L:[.7,-.1,.4]},sky:{R:[-.4,.42,.38],W:[0,1.65,0],g:0,L:[.3,.12,.4],eR:.5,eL:.5},
  ck:{R:[-1.6,-.12,.4],W:[-.05,.05,0],g:1,gz:.34,eR:.6,eL:.3},st:{R:[-.3,-.02,.5],W:[0,.0,0],g:0,L:[1.8,.04,.43],eR:.4,eL:.4},
  wd:{R:[-1.25,.02,.5],W:[-1.35,.06,0],g:0,L:[1.3,.06,.48],eR:.5,eL:.5},
  up1:{R:[-.6,.3,.42],W:[-.3,1.5,0],g:0,L:[.1,.06,.32],eR:.4,eL:.6},dn:{R:[-.6,-.1,.46],W:[-.2,1.5,0],g:0,L:[.1,.0,.3],eR:.2,eL:.6},
  ga:{R:[-.75,-.12,.4],W:[-.5,1.4,0],g:0,L:[.05,-.05,.28],eR:.3,eL:.7},op:{R:[-1.3,.2,.5],W:[-1.3,.95,0],g:0,L:[1.3,.2,.5],eR:.4,eL:.4},
  pw:{L:[1.4,-.12,.27],eL:.5,R:[-1.1,-.18,.4],W:[-.8,1.4,0],g:0},pc:{L:[.42,.05,.51],eL:.35,R:[-1.35,-.14,.42],W:[-1.1,1.3,0],g:0},
  dr:{R:[-.25,.02,.5],W:[0,.02,0],g:0,L:[.3,.04,.48],eR:.4,eL:.4},dp:{R:[-1.05,-.16,.36],W:[-.4,1.05,0],g:0,L:[.6,-.14,.32],eR:.4,eL:.4}}});
/* ---- the judge: a tall man writing. Every blow is a brush stroke, the book opens for the heavy ones. x: the book ---- */
Object.assign(DEF.warlock,{temper:{lean:.72,twist:.88,low:.72,jump:.55,sq:.5,step:.8,flip:0,hold:1.15},arms:{
  ld:{R:[-1.1,-.2,.44],W:[-1.7,.6,0],g:0,gz:-.26,L:[.6,-.06,.46],eR:.4,eL:.3,x:[1,0,0,0]},hi:{R:[-.2,.45,.33],W:[-.05,2.2,0],g:1,gz:-.26,eR:.8,eL:.8,x:[1.3,.05,.3,.12]},lo:{R:[-.06,-.1,.57],W:[0,-.24,0],g:1,gz:-.26,eR:.3,eL:.3,x:[1.45,.08,.05,.2]},
  rt:{R:[-1.8,.12,.46],W:[-2.85,.35,0],g:0,L:[.5,-.04,.47],eR:.6,eL:.3,x:[1.1,0,.05,0]},mid:{R:[-.15,-.04,.58],W:[-.1,-.02,0],g:0,L:[1.4,-.04,.47],eR:.4,x:[1.3,0,.05,0]},lf:{R:[.55,-.06,.5],W:[2.2,.08,0],g:0,L:[1.8,-.02,.48],eR:.4},
  sc:{R:[-1.25,-.38,.48],W:[-2.5,-.12,0],g:0,L:[.5,-.08,.46],eR:.2,x:[1,0,0,0]},ri:{R:[-.22,-.08,.58],W:[0,.12,0],g:0,L:[1,-.12,.46]},sky:{R:[-.4,.48,.44],W:[.1,1.6,0],g:0,L:[1.4,-.16,.48],eR:.6,x:[1.3,.05,.3,0]},
  ck:{R:[-1.75,-.08,.42],W:[-.05,.06,0],g:0,L:[.45,.02,.5],eR:.7,eL:.3,x:[1.1,0,0,0]},st:{R:[-.1,.02,.58],W:[0,.0,0],g:0,L:[2,.0,.48],eR:.5,eL:.4,x:[1.3,0,.05,0]},
  wd:{R:[-1.3,.0,.56],W:[-1.4,.04,0],g:0,L:[1.35,.04,.55],eR:.5,eL:.5,x:[1.3,.1,.1,0]},
  up1:{R:[-.7,.32,.44],W:[-.6,1.35,0],g:0,L:[.8,.16,.5],eR:.6,eL:.5,x:[1.2,0,.2,0]},dn:{R:[-.8,-.14,.5],W:[-.7,.5,0],g:0,L:[1,-.14,.5],eR:.4,eL:.4,x:[.3,0,-.15,0]},
  ga:{R:[-.75,-.1,.4],W:[-.5,1.35,0],g:0,L:[.15,-.05,.36],eR:.5,eL:.6,x:[.02,-.1,-.05,0]},op:{R:[-1.35,.16,.57],W:[-1.5,.5,0],g:0,L:[1.35,.16,.57],eR:.5,eL:.5,x:[1.55,.15,.3,.1]},
  pw:{L:[1.45,-.14,.33],eL:.5,R:[-1.05,-.2,.44],W:[-1.2,1.1,0],g:0,x:[1,.05,0,-.1]},pc:{L:[.42,.04,.58],eL:.35,R:[-1.7,-.1,.46],W:[-2.6,.45,0],g:0,x:[1.4,.1,.1,0]},
  dr:{R:[-.12,.05,.58],W:[0,.04,0],g:0,L:[.45,.03,.54],eR:.4,x:[1.3,0,.05,.05]},dp:{R:[-1.2,-.12,.37],W:[-.6,1,0],g:0,L:[.65,-.12,.38],eR:.5,x:[.1,0,0,0]}}});
/* ---- the hunter: the bow stays in the left hand. Near blows are struck with its iron limbs, all the others are shots, let go at the moment of contact.
   x: 0 arrow on the string, 1 the third eye ---- */
Object.assign(DEF.hunter,{temper:{lean:.85,twist:1,low:.85,jump:.95,sq:.75,step:.95,hold:1},arms:{
  ld:{L:[1.1,-.2,.46],V:[1.2,-.1,1.2],R:[-1.4,-.25,.44],d:0,eR:.5,eL:.3},hi:{L:[.4,.44,.4],V:[.2,1.7,0],R:[-.8,.3,.44],d:0,eL:.8,eR:.7},lo:{L:[.2,-.14,.55],V:[0,-.2,0],R:[-1.6,-.1,.46],d:0,eL:.3,eR:.6},
  /* the sweep runs the other way: from his left to his right */
  rt:{L:[1.8,.08,.48],V:[2.8,.12,1.45],R:[-.45,-.05,.48],d:0,x:[0,0],eL:.5,eR:.5},mid:{L:[.2,-.04,.55],V:[.05,.0,1.5],R:[-1.8,-.05,.48],d:0,eL:.4,eR:.6},lf:{L:[-.4,-.04,.5],V:[-2.1,.04,1.5],R:[-2.05,.05,.5],d:0,eL:.4,eR:.6},
  sc:{L:[1.35,-.4,.48],V:[1.9,-.25,.2],R:[-.5,-.05,.46],d:0,eL:.2,eR:.4},ri:{L:[.35,-.08,.55],V:[.05,.15,0],R:[-1.3,-.2,.44],d:0},sky:{L:[.45,.46,.44],V:[.1,1.35,0],R:[-1.7,-.2,.46],d:0,eL:.6,eR:.5},
  wd:{L:[1.3,.0,.54],V:[1.4,.02,1.45],R:[-1.35,.02,.53],d:0,eL:.5,eR:.5},
  up1:{L:[.9,.3,.46],V:[1,.5,.8],R:[-.9,.32,.46],d:0,eL:.6,eR:.7},dn:{L:[1.1,-.14,.5],V:[1.3,-.1,1.2],R:[-1.1,-.14,.5],d:0,eL:.5,eR:.6},
  ga:{L:[.35,-.1,.4],V:[.9,.5,.3],R:[-.1,-.05,.36],d:0,eL:.4,eR:.7},op:{L:[1.35,.14,.54],V:[1.5,.1,1.3],R:[-1.35,.18,.53],d:0,x:[0,1],eL:.4,eR:.5},
  pw:{R:[-1.45,-.14,.32],eR:.6,L:[1.2,-.15,.46],V:[1.9,.1,1.1],d:0},pc:{R:[-.42,.04,.55],eR:.4,L:[1.9,-.08,.48],V:[2.7,.05,1.3],d:0},
  st:{L:[.75,.05,.55],V:[0,.0,.05],R:[-1.9,.1,.5],d:0},ck:{L:[1.3,-.05,.42],V:[1.1,.15,.3],R:[-.5,-.05,.44],d:0,eL:.4,eR:.4},dr:{L:[.25,.02,.55],V:[.1,-.05,1.4],R:[-.45,.02,.52],d:0,eL:.4,eR:.4},dp:{L:[1.2,-.16,.38],V:[1,.25,1.2],R:[-1.3,-.18,.34],d:0,eL:.4,eR:.6}}});
{const NOCK={L:[.75,.05,.53],V:[.9,.04,.05],d:1,eR:1,x:[1,0]},LOOSE={d:0,x:[0,0],dr:.05,R:[-1.9,.1,.5],eR:.9,eL:.15};
Object.assign(DEF.hunter.moves,{
  /* the heavy arrow: up on the toes with the string at the ear, and the whole body falls into the shot */
  heavy1:{legs:1,glow:.4,hs:.09,sd:.07,k:[[.14,"O",{...NOCK,L:[.7,-.2,.5],V:[.85,-.45,.1],dr:.34,c:[.14,-.6,0],n:[-.05,.6,0],h:[.12,-.15,0],p:[0,-.16,-.04],sq:-.05,...FEET.back}],[.44,"O",{L:[.75,.34,.52],V:[.9,.62,.05],dr:.66,x:[1,1],c:[-.3,-.84,0],h:[-.12,-.1,0],n:[.12,.78,0],p:[0,.02,-.1],sq:.08,lift:.06,...FEET.toes}],[.54,"s",{dr:.75,c:[-.36,-.86,0]}],
    [.6,"I",{...LOOSE,x:[0,1],L:[.75,-.06,.57],V:[.92,-.12,.05],c:[.26,-.78,0],h:[.14,-.1,0],n:[-.14,.76,0],p:[0,-.24,.12],sq:-.12,lift:0,...FEET.brace}],[.72,"l",{sq:-.09}],[.84,"o",{V:[.92,-.4,.6],R:[-2.15,-.02,.52],p:[0,-.16,-.04],sq:0}],[1,"s",{x:[0,0],c:[.05,-.5,0],h:[.04,-.08,0],n:[0,.46,0],p:[0,-.08,0]}]]},
  /* leaps, hangs in the air with the bow bent double, and nails the ground */
  heavy3:{legs:1,glow:.7,hs:.11,sd:.15,k:[[.2,"O",{L:[1,-.25,.46],V:[1.1,-.4,.5],R:[-.4,-.2,.4],d:0,x:[0,0],c:[.3,-.3,0],h:[.26,-.1,0],n:[-.35,.35,0],p:[0,-.3,-.02],sq:-.12,...FEET.squat}],[.46,"O",{...NOCK,L:[.75,.0,.55],V:[.9,-.3,.05],dr:.66,x:[1,1],c:[.1,-.86,0],h:[-.05,-.1,0],n:[.12,.8,0],p:[0,.02,-.05],lift:.95,sq:.09,...FEET.hang}],[.56,"s",{dr:.77,lift:1.02}],
    [.62,"i",{...LOOSE,x:[0,1],L:[.75,-.12,.56],V:[.92,-.42,.05],c:[.36,-.76,0],h:[.24,-.1,0],n:[-.2,.74,0],p:[0,-.32,.1],lift:0,sq:-.17,...FEET.brace}],[.74,"l",{sq:-.13}],[.84,"b",{sq:.02}],[1,"s",{x:[0,0],c:[.1,-.5,0],h:[.08,-.08,0],n:[-.05,.46,0],p:[0,-.12,.02]}]]},
  /* one line from the back heel to the arrowhead */
  thrust:{legs:1,glow:.3,hs:.1,sd:.06,k:[[.36,"O",{...NOCK,L:[.7,-.02,.5],V:[.85,.0,.05],dr:.62,c:[.02,-.86,0],h:[.03,-.2,0],n:[0,.84,0],p:[0,-.2,-.14],sq:-.05,...FEET.back}],[.52,"s",{dr:.74,p:[0,-.22,-.16]}],[.58,"I",{...LOOSE,L:[.76,.05,.57],V:[1.05,.0,.05],R:[-2.2,.02,.54],c:[.14,-.86,0],h:[.12,-.2,0],n:[-.1,.86,0],p:[0,-.25,.24],sq:.04,fR:[-.15,0,-.38,1,-.3],fL:[.16,0,.5,0,.05]}],[.72,"l",{}],[1,"s",{V:[.92,-.2,.35],c:[.05,-.5,0],h:[.04,-.08,0],n:[0,.48,0],p:[0,-.1,.04],sq:0}]]},
  /* over his own shoulder, and the arrow leaves before the feet are quiet */
  flip:{legs:1,hs:.08,sd:.1,k:[[.12,"O",{L:[1.1,-.2,.46],V:[1.2,-.2,1],R:[-1.2,-.2,.44],d:0,x:[0,0],c:[.3,-.1,0],h:[.26,0,0],n:[-.3,.1,0],p:[0,-.28,-.02],sq:-.11,flip:0,...FEET.squat}],[.34,"o",{L:[.6,-.1,.42],V:[1.1,.1,.3],R:[-.4,-.1,.4],c:[.4,-.2,0],h:[.2,0,0],n:[-.1,.1,0],p:[0,0,0],sq:.05,lift:.75,flip:.36,...FEET.tuck}],[.5,"l",{...NOCK,dr:.6,c:[.05,-.7,0],h:[.05,-.1,0],n:[0,.6,0],lift:.8,flip:.74}],
    [.6,"i",{...LOOSE,L:[.75,-.02,.56],V:[.92,-.08,.05],c:[.2,-.78,0],h:[.16,-.1,0],n:[-.1,.76,0],p:[0,-.28,.1],lift:0,flip:1,sq:-.12,...FEET.brace}],[.72,"l",{sq:-.09}],[.84,"b",{sq:.02}],[1,"s",{c:[.05,-.5,0],h:[.04,-.08,0],n:[0,.46,0],p:[0,-.1,0]}]]},
  /* three arrows before the first one lands: middle, high, low */
  flurry:{at:.25,sd:.04,k:[[.14,"O",{...NOCK,dr:.5,c:[0,-.74,0],n:[0,.7,0],p:[0,-.05,-.05],h:[0,-.12,0],...STEP_L}],[.22,"o",{dr:.58}],[.25,"l",{...LOOSE,p:[0,-.05,.04]}],[.3,"l",{}],[.36,"o",{...NOCK,L:[.72,.12,.53],V:[.85,.16,-.4],dr:.52,c:[-.06,-.62,-.08],n:[.02,.58,.06],p:[.03,-.04,-.02]}],[.42,"o",{dr:.58}],[.45,"l",{...LOOSE,L:[.72,.14,.55],V:[.85,.2,-.4],p:[.03,-.04,.06]}],[.5,"l",{}],
    [.56,"o",{...NOCK,L:[.76,-.08,.53],V:[.95,-.08,.4],dr:.54,c:[.1,-.84,.08],n:[-.05,.8,-.06],p:[-.03,-.16,0]}],[.62,"o",{dr:.62}],[.65,"l",{...LOOSE,L:[.76,-.08,.56],V:[.95,-.1,.4],p:[-.02,-.17,.12]}],[.78,"l",{}],[1,"s",{V:[.92,-.1,.3],c:[.02,-.5,0],h:[0,-.08,0],n:[0,.48,0],p:[0,-.06,.02]}]]}
})}
/* register next to whatever foes.js adds */
const stub=NB.models||(NB.models={}),oldHero=stub.hero,oldPet=stub.pet;
stub.hero=id=>{try{return make(DEF[id]?id:"warrior")}catch(x){NB.fail(x,"hero model "+id);return oldHero(id)}};
stub.pet=id=>{try{return(PET[id]||PET.burr)()}catch(x){NB.fail(x,"pet model "+id);return oldPet(id)}};
stub.heroIds=Object.keys(DEF);
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).heroes={get HEADS(){return HEADS},get SKN(){return SKN},get neckG(){return neckG},get earG(){return earG},get hline(){return hline},get locks(){return locks},get onSkin(){return onSkin},get humanB(){return humanB},get FB(){return FB},get FACES(){return FACES},get faceTex(){return faceTex},get headOf(){return headOf},get headG(){return headG},get capG(){return capG},get lockG(){return lockG},get mirG(){return mirG},get bothG(){return bothG},get sf(){return sf},get sfs(){return sfs},get ballS(){return ballS},get bakeFace(){return bakeFace},get faceMat(){return faceMat},get faceKit(){return faceKit},get lc(){return lc},get mix3(){return mix3},get st(){return st},get gridG(){return gridG},get mono(){return mono},get human(){return human},get noFace(){return noFace},get CH(){return CH},get DEF(){return DEF},get EASE(){return EASE},get FEET(){return FEET},get FLAT(){return FLAT},get HEAVY_L(){return HEAVY_L},get HEAVY_R(){return HEAVY_R},get JOINTS(){return JOINTS},get LEGW(){return LEGW},get NC(){return NC},get PET(){return PET},get PI(){return PI},get Q4(){return Q4},get REST(){return REST},get STEP_L(){return STEP_L},get STEP_R(){return STEP_R},get T(){return T},get TAU2(){return TAU2},get TUCK(){return TUCK},get V3(){return V3},get WIDE(){return WIDE},get _ca(){return _ca},get _cb(){return _cb},get _e(){return _e},get _eu(){return _eu},get _eu0(){return _eu0},get _m(){return _m},get _n(){return _n},get _p(){return _p},get _q(){return _q},get _qa(){return _qa},get _qb(){return _qb},get _v(){return _v},get _vx(){return _vx},get _w(){return _w},get _x(){return _x},get _y(){return _y},get _z(){return _z},get a(){return a},get around(){return around},get bake(){return bake},get baked(){return baked},get ball(){return ball},get both(){return both},get clamp(){return clamp},get combos(){return combos},get compile(){return compile},get contact(){return contact},get cos(){return cos},get crease(){return crease},get damp(){return damp},get dot(){return dot},get evalKeys(){return evalKeys},get flip(){return flip},get hyp(){return hyp},get inkMat(){return inkMat},get kit(){return kit},get l(){return l},get lerp(){return lerp},get links(){return links},get loft(){return loft},get make(){return make},get memo(){return memo},get n(){return n},get nut(){return nut},get oldHero(){return oldHero},get oldPet(){return oldPet},get petApi(){return petApi},get petShell(){return petShell},get pk(){return pk},get put(){return put},get reach(){return reach},get ring(){return ring},get rod(){return rod},get shared(){return shared},get sheet(){return sheet},get sin(){return sin},get slab(){return slab},get smooth(){return smooth},get snapK(){return snapK},get solid(){return solid},get spring(){return spring},get springStep(){return springStep},get stub(){return stub},get tube(){return tube},get warpT(){return warpT},get worldQ(){return worldQ},get wrap(){return wrap},get xf(){return xf},get yxz(){return yxz}};
})();
