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
  if(dt>0){s.v.addScaledVector(_z.subVectors(_y,s.tail),s.k*dt);s.v.y-=s.gr*dt;if(s.wob){const w=s.wob*dt;s.v.x+=sin(rig.t*2.3+s.ph)*w;s.v.z+=cos(rig.t*1.7+s.ph*1.3)*w}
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
  const add=(bone,key,fn,o={})=>{const g=bake(id+"/"+key,fn,o.tip),m=new T.Mesh(g,mat);m.castShadow=o.cast!==false;m.receiveShadow=o.receive!==false;m.frustumCulled=false;m.matrixAutoUpdate=!!o.moves;(typeof bone==="string"?B[bone]:bone.g||bone).add(m);meshes.push(m);
    if(o.line!==false){const h=new T.Mesh(g,ink);h.userData.ink=true;h.frustumCulled=false;h.matrixAutoUpdate=false;m.add(h);m.userData.inkMesh=h}else m.userData.noInk=true;return m};
  const pair=(b,fn,more)=>{add(b+"L",b,()=>more?fn().concat(more()):fn());add(b+"R",b+"R",()=>flip(fn()))};
  const group=par=>{const g=new T.Group();(typeof par==="string"?B[par]:par.g||par).add(g);return g};
  const cloth=(par,p,len,o)=>spring(rig,typeof par==="string"?B[par]:par.g||par,p,len,o);
  D.build({add,pair,group,cloth,rig,B,R});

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
    const br=sin(t*2.1);P.set(base);P[4]+=br*.008;P[3]+=sin(t*.8)*.012;P[9]+=br*.022;P[12]-=br*.02;P[13]+=sin(t*.55)*.12;P[16]+=br*.014;P[20]+=sin(t*2.1-.5)*.014;if(D.idle)D.idle(P,t,rig);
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
      const cast=cur&&cur.glow?cur.glow:0;glow=damp(glow,cast,10,dt);u.rim.value=(D.rim??.42)+glow*1.1;u.rimCol.value.set(D.rimCol||"#cfe6ff");if(glow>.01)u.rimCol.value.lerp(_ca.set(D.color),glow);
      const vl=!!(ent.statuses&&ent.statuses.some(s=>s.def&&s.def.veil))&&!dead;veiled=damp(veiled,vl?1:0,9,dt);
      if(vl||veiled>.03){
        if(!ghost){ghost=NB.paint({transparent:true,rim:1,rimColor:"#e7c8ff"});Object.assign(ghost.userData.u,u)}
        ghost.opacity=lerp(1,.42,veiled);u.rim.value=lerp(u.rim.value,1.5,veiled);u.rimCol.value.lerp(_ca.set("#d9b8ff"),veiled);u.tint.value.setRGB(1,1,1).lerp(_ca.set("#7a6aa8"),veiled);
        if(meshes[0].material!==ghost)for(const m of meshes){m.material=ghost;m.castShadow=false;if(m.userData.inkMesh)m.userData.inkMesh.visible=false}
      }else if(ghost&&meshes[0].material===ghost){u.tint.value.setRGB(1,1,1);for(const m of meshes){m.material=mat;m.castShadow=true;if(m.userData.inkMesh)m.userData.inkMesh.visible=true}}
    },
    socket(n,v){
      const s=D.sockets&&D.sockets[n],b=s?(typeof s[0]==="string"?B[s[0]]||rig.extra[s[0]]:s[0]):null;
      if(b){v.set(...s[1]);b.updateWorldMatrix(true,false);return v.applyMatrix4(b.matrixWorld)}
      if(n==="ground")return v.setFromMatrixPosition(root.matrixWorld);
      const j=n==="head"?B.head:n==="chest"?B.chest:n==="weapon"?B.W:n==="hand"?B.W:B.chest;j.updateWorldMatrix(true,false);
      return v.set(0,n==="head"?.22:n==="chest"?.22:0,n==="weapon"?.7:0).applyMatrix4(j.matrixWorld);
    },
    dispose(){NB.disposeTree(root);mat.dispose();ink.dispose();if(ghost)ghost.dispose()}
  };
  apply(0);return M;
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
  const dt=clamp(t-(rig.ht??t),0,.05),e=rig.ent;rig.ht=t;if(!rig.hab){const b=Float32Array.from(P);rig.hab=list.map(h=>compile(b,h,(rig.D.rig.hip||.8)/.8));rig.hb=new Float32Array(NC);rig.hw=0;rig.still=0}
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
 build({add,pair,cloth,group,rig,B}){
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
  add("head","head",()=>[a(rod(.055,.07,.14,9),C.fur,[0,-.02,-.01],1,0,{c2:C.fur2}),a(loft(HEAD,14,2.1),C.fur,0,1,0,{c2:C.fur2,grad:.15,fill:1.5}),
    /* bare face with hollow cheeks and a long upper lip; the eyes sit in a smoke stain, the furnace left its mark there */
    a(loft([[.0,.045,.055],[.05,.095,.085],[.12,.118,.098],[.19,.132,.102],[.26,.15,.1],[.315,.12,.08],[.34,.045,.05]],14,2.1),C.face,[0,0,.1],1,0,{c2:C.face2,grad:.05,fill:2.1}),a(ball,C.fur,[0,.345,.158],[.045,.05,.03],[.35,0,0],{fill:1.5}),
    a(loft([[-.03,.118,.078],[.03,.108,.072],[.07,.082,.056],[.092,.045,.03],[.098,.012,.01]],14,2.3),C.face,[0,.098,.165],1,[PI/2+.12,0,0],{grad:.12,fill:2.1}),a(ball,C.face2,[0,.03,.17],[.075,.032,.06],0,{grad:.1,fill:1.6}),
    a(loft([[-.03,.036,.02],[0,.027,.022],[.05,.018,.016],[.09,.014,.01]],8),C.face,[0,.185,.2],1,[-.3,0,0],{grad:0,fill:1.9}),...both([a(ball,C.soot,[.0165,.158,.2385],[.0125,.0085,.01],[.3,.3,.5],{grad:0})]),
    stroke([[-.088,.078,.2],[-.045,.05,.246],[.01,.046,.256],[.055,.058,.241],[.1,.104,.186]],[.004,.0085,.0085,.0075,.005],"#4b1f1c"),a(rod(.009,.001,.026,5),"#fff6df",[.062,.052,.229],1,[PI,0,0],{glow:.2}),
    ...both([a(ball,C.soot,[.062,.243,.182],[.055,.046,.03],[0,.34,.25],{grad:0}),stroke([[.1,.24,.17],[.135,.268,.13],[.158,.31,.075]],[.018,.013,.003],C.soot),a(ball,C.eye,[.06,.24,.2],[.034,.033,.0165],[0,.3,.18],{glow:.85,grad:0,c2:"#ff7a1c"}),a(ball,"#1b0b0a",[.056,.24,.2125],[.012,.0165,.008],[0,.28,0],{grad:0}),a(dot,"#ffffff",[.068,.253,.217],.008,0,{glow:1.2,grad:0}),
      a(ball,C.face,[.062,.283,.186],[.056,.022,.032],[0,.3,.2],{grad:0,fill:1.8}),stroke([[.018,.281,.216],[.055,.3,.216],[.1,.32,.19],[.142,.332,.14]],[.007,.0145,.012,.003],C.fur2),
      /* ears that hear everything */
      a(ball,C.face2,[.232,.235,-.03],[.026,.092,.084],[0,-.42,-.12],{c2:"#94583f",fill:1.5}),a(ball,"#8d4d3a",[.247,.232,-.008],[.016,.06,.05],[0,-.42,-.12],{grad:.2}),tuft([[.205,.31,-.05],[.235,.335,-.06],[.268,.35,-.09],[.285,.345,-.12]],.026,C.fur,C.fur2),
      tuft([[.125,.03,.07],[.168,.005,.055],[.2,.0,.01],[.22,.02,-.05]],.044,C.fur,C.fur2),tuft([[.14,.085,.075],[.183,.08,.06],[.215,.092,.02],[.232,.125,-.03]],.04,C.fur,C.fur2),tuft([[.142,.145,.082],[.18,.15,.072],[.205,.17,.04],[.215,.2,.0]],.032,C.tip,C.fur)]),tuft([[0,.02,.13],[.0,-.022,.14],[.0,-.05,.125],[.0,-.07,.1]],.05,C.fur,C.fur2),
    /* short crest blown back */
    ...[[0,.405,.06,1],[.075,.395,.04,.85],[-.075,.395,.04,.9],[.04,.42,-.04,1],[-.05,.42,-.05,.95],[.12,.36,-.03,.75],[-.12,.36,-.03,.75]].map(([x,y,z,k])=>tuft([[x*.9,y-.01,z],[x*1.15,y+.035*k,z-.07],[x*1.3,y+.03*k,z-.16*k],[x*1.4,y-.02*k,z-.24*k]],.055*k,C.fur,C.fur2)),...[[.12,.24],[0,.26],[-.12,.24],[.07,.13],[-.07,.13]].map(([x,y])=>tuft([[x*.8,y+.04,-.17],[x,y,-.23],[x*1.1,y-.07,-.27],[x*1.1,y-.13,-.25]],.055,C.fur,C.fur2)),
    /* the band that tightens: hammered gold, three words scratched in, no ornament */
    a(ring(.1955,.0165,26,5),C.gold,[0,.345,-.016],[.98,1,1.3],[PI/2-.12,0,0],{glow:.32,c2:C.gold2}),...[-.045,0,.045].map(x=>a(slab(.007,.026,.008,.003),C.gold2,[x,.3665-Math.abs(x)*.02,.1805-x*x*2.2],1,[0,x*4,x*6],{grad:0})),
    /* and the spare needle behind the ear */
    a(rod(.0055,.0055,.2,5),C.gold,[.225,.325,.02],1,[1.05,0,-.35],{glow:.9,grad:0})]);
  /* the staff: one bar of black iron between two gold ends. Every piece sits on its own node, so it can grow */
  const st=rig.extra.st=group("W"),bar=rig.extra.bar=group(st),e1=rig.extra.end=group(st),e2=rig.extra.butt=group(st);
  add(bar,"bar",()=>[a(rod(.031,.031,1,9),C.iron,[0,.5,0],1,0,{c2:C.iron2,grad:.1,fill:1.7}),...[.2,.8].map(y=>a(rod(.0335,.0335,.004,9),C.gold,[0,y,0],1,0,{glow:.2}))],{tip:true});
  const end=()=>[a(loft([[-.16,.034],[-.145,.046],[-.12,.048],[-.11,.04],[0,.043],[.035,.05],[.06,.048],[.075,.03]],12),C.gold,0,1,0,{glow:.28,c2:C.gold2,grad:.1}),...[-.085,-.06,-.035].map(y=>a(ring(.0425,.0055,12,4),C.gold2,[0,y,0],1,[PI/2,0,0],{grad:0}))];
  add(e1,"end",end,{tip:true});add(e2,"end",end,{tip:true});e2.rotation.x=PI;rig.ext=1;rig.sk=1;
 },
 api(m,rig){m.setStaff=k=>{rig.ext=clamp(k||1,.4,4)}},
 /* x: 0 staff growth, 1 whole-body flip (turns), 2 standing on the planted staff */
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
{const C={skin:"#b58478",skin2:"#6d4648",belly:"#dba795",belly2:"#a0695f",snout:"#e39b90",plum:"#8c3f72",plum2:"#451c40",lin:"#ecc67c",lin2:"#a97a3c",sash:"#2b4378",sash2:"#172446",star:"#e8f2ff",trou:"#59616f",trou2:"#343944",bris:"#2c2228",tusk:"#fbf0d2",wood:"#8a5a36",wood2:"#54321f",iron:"#454b57",iron2:"#262a33",jade:"#d5f2e4",jade2:"#7fb8a8",gold:"#eab344",cloth:"#efe3c4",cloth2:"#b99f73",chk:"#3f8791",bun:"#fff6e4",stw:"#cdb06e",stw2:"#8a6c38",leaf:"#6d9a4c"};
const TOR=[[-.08,.27,.23],[.06,.315,.25],[.2,.33,.245],[.33,.295,.21],[.42,.19,.15],[.47,.1,.1]];
DEF.warrior={color:"#ff9ec4",tip:[1.12,.2],ink:"#1c1018",rimCol:"#ffe2d2",rim:.4,
 rig:{hip:.64,hipW:.165,thigh:.3,shin:.29,ankle:.085,chest:.13,shX:.33,shY:.35,ua:.3,fa:.28,neck:.43,neckZ:.09},
 build({add,pair,cloth,group,rig}){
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
  add("head","head",()=>[a(loft([[-.09,.17,.15],[.03,.19,.17],[.09,.17,.16]],12),C.skin,[0,-.02,-.03],1,0,{c2:C.skin2}),a(loft([[.02,.1,.1,0,.03],[.07,.2,.17,0,.025],[.16,.245,.21,0,.005],[.28,.235,.215,0,-.015],[.38,.185,.185,0,-.03],[.44,.1,.11,0,-.04],[.455,.02,.02,0,-.04]],16,2.2),C.skin,0,1,0,{c2:C.skin2,grad:.1,fill:1.5}),
    ...both([a(ball,C.skin,[.13,.1,.115],[.115,.09,.1],[0,.3,.1],{c2:"#96685f",fill:1.4})]),a(ball,C.belly,[0,.045,.13],[.13,.055,.1],0,{c2:C.belly2}),
    ...xf([a(loft([[-.06,.15,.125],[.05,.118,.1],[.14,.096,.082],[.2,.098,.084],[.225,.09,.077]],14,2.2),C.skin,0,1,0,{c2:C.snout,grad:0,fill:1.6}),a(loft([[.205,.104,.09],[.235,.108,.094],[.25,.092,.078],[.254,.03,.02]],16,2.3),C.snout,0,1,0,{grad:.05,fill:1.6}),...both([a(ball,"#5a2a2c",[.038,.253,-.004],[.018,.008,.031],[0,.2,0],{grad:0})]),...[.06,.1,.14].map((y,i)=>stroke([[-.055,y,-.092+i*.012],[0,y+.012,-.103+i*.012],[.055,y,-.092+i*.012]],.006,C.skin2))],[0,.165,.15],[PI/2-.1,0,0]),
    /* mouth with a permanent hope of dinner */
    stroke([[-.13,.11,.2],[-.075,.07,.29],[0,.06,.325],[.075,.07,.29],[.13,.11,.2]],[.004,.011,.011,.011,.004],"#45191d"),...both([a(tube([[.083,.066,.275],[.112,.09,.292],[.122,.14,.29],[.112,.175,.28]],[.022,.02,.013,.003],7,9),C.tusk,0,1,0,{grad:.05,glow:.1}),
      a(ball,"#fbf3df",[.098,.292,.178],[.036,.029,.018],[0,.42,0],{grad:0}),a(ball,"#7a4a1c",[.095,.288,.191],[.019,.021,.011],[0,.4,0],{grad:0}),a(ball,"#140c0c",[.093,.287,.1985],[.0105,.013,.008],[0,.4,0],{grad:0}),a(dot,"#ffffff",[.102,.299,.2045],.0065,0,{glow:.9,grad:0}),a(ball,C.skin,[.099,.316,.176],[.048,.021,.028],[0,.42,-.22],{grad:0,fill:1.6}),stroke([[.055,.298,.2],[.09,.312,.205],[.13,.295,.178],[.155,.272,.145]],.0095,"#2a1517"),stroke([[.06,.26,.195],[.095,.251,.197],[.13,.262,.17]],.006,"#8c5a54"),
      tuft([[.045,.335,.18],[.09,.362,.19],[.14,.35,.165],[.18,.31,.125]],.026,C.bris,C.bris)]),
    /* bristle ridge from brow to nape */
    ...[[.41,.13],[.45,.065],[.465,-.01],[.455,-.085],[.415,-.15],[.35,-.2],[.27,-.225],[.18,-.225],[.09,-.2]].flatMap(([y,z],i)=>[-1,0,1].map(j=>{const k=(1-Math.abs(i-2.5)*.07)*(j?.75:1),up=cos(i*.36),bk=sin(i*.36);return tuft([[j*.045,y-.02,z],[j*.06,y+.05*k*up,z-.05*bk-.01],[j*.068,y+.1*k*up,z-.095*k*bk-.04],[j*.07,y+.13*k*up-.01,z-.13*k*bk-.08]],.036*k,C.bris,"#5b3f45")}))]);
  /* ears like two fans, always a beat late */
  for(const s of[1,-1]){const m=l=>s>0?l:flip(l),e=cloth("head",[s*.195,.345,-.03],.34,{axis:[s*.86,-.4,.12],k:44,d:3.6,g:8,wob:3.2,cone:.1});(rig.extra.ears=rig.extra.ears||[]).push(e);
   add(e,"ear"+s,()=>{const f=(u,v)=>{const w=.155*Math.pow(sin(Math.min(1,v*.86+.12)*PI),.75)*(1+.25*v),x=(u-.5)*2;return[v*.33-.02+.02*x*x-x*w*.28,-v*.17-.05*v*v-.02*x*x+x*w*.52,x*w*.8+.05*v+.02]};return m([a(lay("bjEar",f,6,8,.036),C.skin,0,1,0,{c2:C.skin2,grad:.1,fill:1.3}),a(sheet("bjEarIn",(u,v)=>{const p=f(lerp(.2,.8,u),lerp(.12,.86,v));return[p[0]+.004,p[1]+.004,p[2]]},5,7,.052),C.snout,0,1,0,{grad:.1,c2:"#b56c66"}),...[-.35,0,.35].map(q=>tuft([[-.03*q,.06*q,.02+q*.1],[.05,.02+q*.08,.02+q*.13],[.09,.005+q*.1,.025+q*.15],[.13,-.03+q*.11,.03+q*.17]],.02,C.bris,C.bris))])})}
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
{const C={skin:"#87a3b3",skin2:"#4a6275",hair:"#b84c2a",hair2:"#662417",robe:"#1f7775",robe2:"#0f3b47",deep:"#143f50",sand:"#e8cd8e",sand2:"#a98a50",bone:"#f3ead2",bone2:"#b5a585",sock:"#2b211f",cord:"#8c3a2b",wood:"#f0e4c6",wood2:"#b79c70",moon:"#dff4ff",gold:"#e9b94e",gold2:"#a8762c",jade:"#8fd6bf",jade2:"#3f8f82",vine:"#efe4c4",vine2:"#b7a272",trou:"#2c4456",trou2:"#18283a",stw:"#c9ae74",stw2:"#8a6f42"};
const TOR=[[-.06,.18,.15],[.08,.205,.165],[.24,.255,.185],[.35,.25,.17],[.42,.15,.125],[.47,.08,.08]];
/* one of the nine: brow, sockets, teeth */
const skull=k=>[a(ball,C.bone,[0,.012,0],[.056*k,.053*k,.052*k],0,{c2:C.bone2,grad:.15}),a(slab(.062*k,.04*k,.05*k,.014*k),C.bone,[0,-.038*k,.013*k],1,0,{c2:C.bone2}),...[1,-1].map(s=>a(dot,C.sock,[s*.022*k,.006*k,.043*k],[.0155*k,.017*k,.012*k],0,{grad:0})),a(dot,C.sock,[0,-.017*k,.047*k],[.006*k,.009*k,.006*k],0,{grad:0}),...[-.016,0,.016].map(x=>a(slab(.004*k,.024*k,.006*k,.001),C.sock,[x*k,-.045*k,.0385*k],1,0,{grad:0}))];
DEF.paladin={spinAt:.155,color:"#bfe9ff",tip:[1.24,.12],ink:"#0f1820",rimCol:"#d9f2ff",rim:.42,
 rig:{hip:.84,hipW:.13,thigh:.39,shin:.38,ankle:.085,chest:.13,shX:.295,shY:.36,ua:.31,fa:.3,neck:.44,neckZ:.05},
 build({add,pair,cloth,group,rig}){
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
  add("head","head",()=>[...mien({skin:C.skin,skin2:C.skin2,iris:"#f0d36a",eyeGlow:.35,white:"#fbf6da",open:.62,brow:C.hair,browR:.021,b0:-.012,b1:-.004,b2:-.006,b3:-.022,lidTilt:-.05,w:1.06,jaw:1.35,nose:1.35,neck:1.25,blush:"#6f8798",lip:"#4d5f72",tail:-.008,mouth:false}),...both([a(ball,C.skin,[.105,.135,.15],[.05,.03,.03],[0,.5,.2],{grad:0,fill:1.6})]),
    /* tangled red mane, tied low */
    a(loft([[-.16,.16,.1,0,-.1],[-.06,.215,.16,0,-.075],[.05,.222,.2,0,-.045],[.15,.2,.195,0,-.03],[.225,.125,.13,0,-.035],[.258,.03,.03,0,-.04]],14,2.1),C.hair,[0,.2,0],1,0,{c2:C.hair2,grad:.15}),
    ...[[0,.43,.12],[.07,.42,.1],[-.07,.42,.1],[.135,.38,.07],[-.135,.38,.07],[.03,.455,.02],[-.05,.455,.01],[.1,.44,-.05],[-.1,.44,-.05]].map(([x,y,z],i)=>tuft([[x*.7,y-.01,z],[x*1.15,y+.055,z-.045],[x*1.5,y+.05-(i%3)*.012,z-.14],[x*1.75,y-.02,z-.22]],.062,i%3===1?"#cf6a3a":C.hair,C.hair2)),
    ...both([tuft([[.19,.32,.06],[.24,.27,.03],[.255,.18,.01],[.235,.08,-.01]],.052,C.hair,C.hair2),tuft([[.18,.26,-.06],[.25,.19,-.09],[.265,.1,-.1],[.24,.02,-.1]],.055,C.hair,C.hair2),
      /* moustache flowing into the beard */
      tuft([[.012,.112,.21],[.07,.105,.212],[.12,.055,.185],[.135,-.02,.165]],.034,"#cf6a3a",C.hair2)]),
    a(loft([[-.15,.07,.05,0,.05],[-.09,.13,.085,0,.045],[0,.175,.115,0,.025],[.06,.185,.1,0,.0],[.12,.185,.06,0,-.03]],14,2.2),C.hair,[0,.05,.085],1,[.06,0,0],{c2:C.hair2,grad:.15}),a(ball,"#2f3d4d",[0,.088,.2],[.038,.009,.012],0,{grad:0})]);
  /* beard in three heavy plaits, bone rings */
  [[0,.36,.06],[.095,.27,.045],[-.095,.27,.045]].forEach(([x,L,r],i)=>{const e=cloth("head",[x,-.03-(i?-.01:.02),.13-(i?.02:0)],L,{axis:[x*.7,-1,.22],n:[0,0,1],min:.12,k:34,d:4.2,g:10,wob:.8});add(e,"plait"+i,()=>{const d=new V3(x*.7,-1,.22).normalize().multiplyScalar(L),n=i?4:5;return[...Array.from({length:n},(_,j)=>{const t=(j+.35)/n,k=1-t*.42;return a(ball,j%2?"#cf6a3a":C.hair,[d.x*t+(j%2?.008:-.008),d.y*t,d.z*t],[r*k,L/n*.78,r*k*.9],[-.2,0,j%2?.3:-.3],{c2:C.hair2,grad:.15})}),a(ring(r*.62,.014,12,5),C.bone,[d.x*.86,d.y*.86,d.z*.86],1,[PI/2-.2,0,0],{c2:C.bone2}),tuft([[d.x*.86,d.y*.86,d.z*.86],[d.x*.95,d.y*.95,d.z*.95],[d.x*1.05,d.y*1.05,d.z*1.05],[d.x*1.15,d.y*1.15,d.z*1.15]],r*.7,C.hair,C.hair2)]})});
  const tl=cloth("head",[0,.12,-.19],.36,{axis:[0,-1,-.3],n:[0,0,-1],min:.05,k:22,d:3.4,g:10,wob:1});add(tl,"tail",()=>[a(ring(.06,.018,12,5),C.vine,[0,-.02,-.01],1,[PI/2-.3,0,0]),...[-.03,0,.035].map((x,i)=>tuft([[x*.5,.02,0],[x*1.4,-.13,-.06],[x*2,-.27,-.09],[x*1.6,-.39-.02*i,-.1]],.075,i===1?"#cf6a3a":C.hair,C.hair2))]);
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
 build({add,pair,cloth,rig}){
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
  add("head","head",()=>[...mien({skin:C.skin,skin2:C.skin2,iris:"#5b3a22",open:.68,brow:"#3a2420",browR:.0095,b0:.006,b1:.004,b2:-.008,b3:-.02,w:.96,jaw:.92,nose:.85,neck:.9,blush:"#f0b799",lip:"#c0675a",tail:-.004}),
    a(loft([[.0,.183,.19,0,-.012],[.05,.1895,.1985,0,-.013],[.09,.189,.1985,0,-.015],[.17,.16,.1725,0,-.017],[.226,.09,.102,0,-.016],[.245,.02,.02,0,-.016]],18,2.15),"#dcc3b0",[0,.203,-.004],[.96,1,1],[-.1,0,0],{grad:0,fill:1.8}),
    ...both([a(ball,C.skin,[.186,.13,-.006],[.017,.045,.02],[0,-.2,-.05],{c2:C.skin2,fill:1.5}),a(ball,"#e0a184",[.196,.195,.004],[.011,.028,.018],[0,-.2,-.1],{grad:0})])]);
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
DEF.mage={color:"#7fe0b0",tip:[1.62,.1],ink:"#0f211f",rimCol:"#d8ffe9",footMax:.3,
 rig:{hip:.84,hipW:.09,thigh:.39,shin:.39,shX:.19,shY:.33,ua:.27,fa:.26,neck:.43,chest:.13},
 build({add,pair,group,cloth,rig,B}){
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
  add("head","head",()=>[...visage({skin:C.skin,skin2:C.skin2,iris:"#2f8f6d",brow:"#2b2430",tilt:.028,lip:"#c23a35",lip2:"#d55a4c",blush:"#ee9f8c",browIn:.02,browUp:.006,w:.95,smile:.006}),
    /* three little leaves painted on the brow */
    ...[-.55,0,.55].map(r=>a(ball,r?C.red:C.jade,[sin(r)*.018,.315+cos(r)*.014,.186-Math.abs(r)*.004],[.0075,.021,.006],[-.3,0,-r],{grad:0,glow:.25})),
    /* black hair drawn up from a centre parting into a tall leaning knot */
    a(loft([[-.21,.12,.06,0,-.12],[-.12,.185,.12,0,-.092],[0,.204,.168,0,-.052],[.09,.208,.198,0,-.026],[.165,.178,.182,0,-.02],[.235,.105,.115,0,-.03],[.262,.03,.03,0,-.035]],16,2.1),C.hair,[0,.2,0],1,0,{c2:C.hair2,grad:.1}),
    ...both([a(tube([[.004,.43,.13],[.075,.41,.17],[.158,.335,.135],[.19,.22,.06],[.178,.1,.02]],[[.012,.012],[.036,.024],[.044,.03],[.036,.024],[.006,.006]],8,16),C.hair,0,1,0,{c2:C.hair2,grad:.05}),a(tube([[.172,.2,.09],[.186,.08,.082],[.17,-.04,.095],[.176,-.12,.08]],[[.008,.012],[.01,.014],[.007,.01],[.002,.002]],5,12),C.hair,0,1,0,{c2:C.hair2}),
      a(ball,C.jade,[.2,.125,.012],[.017,.024,.017],0,{glow:.35}),a(rod(.0035,.0035,.06,4),C.gold,[.2,.085,.012]),a(ball,C.red,[.2,.048,.012],[.011,.016,.011])]),
    ...xf([a(loft([[0,.075,.07],[.05,.098,.09],[.13,.094,.086,0,-.01],[.21,.066,.062,0,-.03],[.26,.02,.02,0,-.045]],12),C.hair,0,1,0,{c2:C.hair2,grad:.1}),a(tube([[-.09,.05,.02],[-.02,.1,.09],[.075,.15,.05],[.06,.19,-.05]],[[.02,.016],[.03,.022],[.03,.022],[.01,.01]],7,12),"#2f2d42"),a(ring(.082,.018,18,6),C.gold,[0,.012,0],1,[PI/2,0,0]),
      /* crown: a fan of slim leaves around the knot, iron pin through it */
      ...[-1.15,-.6,0,.6,1.15].map((r,i)=>a(petal(.032,.2-Math.abs(r)*.035,.01),i%2?C.gold:C.leaf,[sin(r)*.06,.03,.072-Math.abs(r)*.025],1,[-PI+.28,0,r*.92],{c2:i%2?"#a8702a":C.jade,grad:0,glow:i%2?.1:.15})),a(rod(.009,.009,.42,6),C.iron,[0,.1,0],1,[0,.2,PI/2-.12]),...[-1,1].map(s=>a(petal(.024,.09,.01),C.gold,[s*.2,.1+s*.024,-s*.04],1,[0,0,s>0?PI/2:-PI/2],{glow:.15}))],[0,.41,-.07],[-.38,0,0])]);
  const h1=cloth("head",[0,.18,-.19],.42,{axis:[0,-1,-.12],n:[0,0,-1],min:.06,k:22,d:3.6,g:12,cone:.3}),h2=cloth(h1.g,[0,-.41,-.045],.42,{axis:[0,-1,0],n:[0,0,-1],min:-.05,k:9,d:3,g:12,cone:.3});
  add(h1,"hair1",()=>[a(tube([[0,.08,.03],[0,-.1,0],[0,-.27,-.03],[0,-.43,-.045]],[[.05,.1],[.045,.115],[.036,.08],[.03,.045]],9,12),C.hair,0,1,0,{c2:C.hair2,grad:.05}),a(ring(.043,.012,12,5),C.red,[0,-.4,-.044],[1.1,.9,1],[PI/2,0,0])]);
  add(h2,"hair2",()=>[a(tube([[0,.02,0],[0,-.12,-.01],[0,-.3,0],[0,-.44,.02]],[[.03,.045],[.036,.062],[.026,.045],[.003,.004]],8,12),C.hair,0,1,0,{c2:C.hair2,grad:.05})]);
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
 build({add,pair,group,cloth,rig}){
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
  add("head","head",()=>[...visage({skin:C.skin,skin2:C.skin2,iris:"#5a7fa8",brow:C.hair,browK:1.9,tilt:.012,browIn:.004,browUp:-.006,lip:"#a8614c",open:.62,eye:.88,mouth:1.7,nose:1.45,w:1,jaw:1.34,eyeY:-.004,blush:"#dda27e"}),
    a(loft([[-.2,.13,.07,0,-.11],[-.1,.19,.13,0,-.085],[.01,.206,.172,0,-.05],[.1,.207,.2,0,-.024],[.17,.174,.182,0,-.02],[.235,.1,.112,0,-.03],[.26,.03,.03,0,-.035]],16,2.1),C.hair,[0,.2,0],1,0,{c2:C.hair2,grad:.1}),...both([a(tube([[.19,.26,.075],[.198,.16,.06],[.178,.05,.08]],[[.012,.02],[.012,.016],[.002,.003]],6,10),C.hair)]),
    /* cap of the three mountains: a silver band and three plain peaks */
    a(loft([[0,.193,.2],[.03,.189,.196],[.062,.165,.17],[.088,.12,.122],[.095,.07,.07]],22),C.sl,[0,.338,-.022],1,[-.14,0,0],{c2:C.sl2}),a(ring(.194,.0085,26,5),C.gold,[0,.34,-.022],[1,1.03,1],[PI/2-.14,0,0]),
    /* ridges as a scroll painter stacks them: far blue ones behind, one pale summit in front */
    ...[[.0,.165,.088,.17,C.sv,C.sv2],[.52,.115,.078,.178,C.sl,C.sl2],[-.52,.115,.078,.178,C.sl,C.sl2],[1.02,.07,.07,.182,C.sv,C.sv2],[-1.02,.07,.07,.182,C.sv,C.sv2]].map(([q,h,w,r,c,c2],i)=>a(loft([[0,w,.013],[h*.3,w*.8,.016],[h*.5,w*.52,.016],[h*.62,w*.46,.015],[h*.85,w*.24,.013],[h,w*.1,.008]],10,2.4),c,[sin(q)*(r+.012),.372+cos(q)*.02,cos(q)*(r+(i?.004:.016))-.03],1,yxz(-.2,q),{c2,grad:0})),
    a(tube([[-.05,.402,.178],[-.018,.41,.186],[.018,.402,.187],[.055,.412,.178]],[.002,.006,.006,.002],5,10),C.gold,0,1,0,{glow:.2,grad:0}),
    ...xf([a(loft([[0,.062],[.06,.078],[.13,.07],[.19,.022]],10),C.hair,0,1,0,{c2:C.hair2}),a(ring(.066,.016,14,5),C.sl2,[0,.012,0],1,[PI/2,0,0]),a(rod(.01,.01,.36,6),C.gold,[0,.06,0],1,[0,0,PI/2],{glow:.15}),...[-1,1].map(s=>a(ball,C.sv,[s*.18,.06,0],[.02,.02,.02]))],[0,.42,-.1],[-.5,0,0])]);
  /* the third eye: a gold seam while it sleeps, a lamp when it opens */
  const ey=rig.extra.eye=group("head");ey.position.set(0,.293,.183);ey.rotation.x=-.18;
  const lid=rig.extra.lid=group(ey),ball3=rig.extra.ball=group(ey),ray=rig.extra.ray=group(ey);
  add(lid,"lid",()=>[a(tube([[0,-.05,.002],[0,0,.009],[0,.054,-.004]],[[.003,.003],[.0085,.007],[.003,.003]],6,10),C.gold,0,1,0,{glow:.5,grad:0})],{line:false});
  add(ball3,"eye",()=>[a(ball,"#2a1c10",[0,0,0],[.04,.062,.014],0,{grad:0}),a(ball,"#fff3c8",[0,0,.006],[.032,.053,.014],0,{glow:.75,grad:0}),a(ball,"#ffb52e",[0,0,.013],[.021,.03,.011],0,{glow:1.1,grad:0,c2:"#ff7a1e"}),a(ball,"#20140a",[0,0,.02],[.007,.022,.007],0,{grad:0})],{line:false,cast:false});
  add(ray,"ray",()=>[a(loft([[.055,.002],[.09,.009],[.34,.001]],6),"#ffe7a0",[0,0,.022],1,0,{glow:1.7,grad:0}),...[-1,1].map(s=>a(loft([[.045,.002],[.07,.008],[.2,.001]],6),"#ffe7a0",[0,0,.022],1,[0,0,s*PI/2],{glow:1.7,grad:0})),...[-1,1].map(s=>a(loft([[.055,.0015],[.075,.006],[.15,.001]],6),"#ffe7a0",[0,0,.022],1,[0,0,s*.72],{glow:1.4,grad:0}))],{line:false,cast:false});
  const hr=cloth("head",[0,.3,-.21],.4,{axis:[0,-1,-.25],n:[0,0,-1],min:.08,k:24,d:3.6,g:12,cone:.3});
  add(hr,"tail",()=>[a(tube([[0,.05,.03],[0,-.1,-.02],[0,-.26,-.06],[0,-.42,-.1]],[[.034,.045],[.036,.062],[.026,.045],[.003,.004]],8,12),C.hair,0,1,0,{c2:C.hair2,grad:.05})]);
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
 build({add,pair,group,cloth,rig}){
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
  add("head","head",()=>[...visage({skin:C.skin,skin2:C.skin2,iris:"#8d6fb8",brow:"#3a2c48",tilt:.03,lip:"#a02338",lip2:"#c23c4e",blush:"#d6a6b4",w:.94,open:.9,browUp:.006}),
    a(sheet("wbMask",(u,v)=>{const y=lerp(.185,-.085-.05*sin(u*PI*.9),v),q=lerp(.03+.05*sin(v*PI*2),-1.5+.25*v,u),b=.012*sin(u*PI)*sin(v*PI)+.014*Math.exp(-Math.pow((v-.38)*9,2));return M(q,y,.016+b)},14,12,.02),C.bone,0,1,0,{c2:"#dcc7a0",grad:.05}),
    a(ball,C.dark,M(-.45,.0,.022),[.054,.056,.026],[0,-.45,.15],{grad:0}),a(ball,"#ff5a5a",M(-.44,-.002,.038),[.015,.015,.012],0,{glow:2.6,grad:0}),a(loft([[-.026,.012,.008],[.02,.003,.004]],5),C.dark,M(-.08,-.055,.03),1,[-.1,-.1,.12],{grad:0}),a(tube([M(-.2,.17,.03),M(-.5,.125,.034),M(-.62,.09,.032),M(-.9,.1,.03)],[.002,.0045,.004,.0015],4,12),C.dark,0,1,0,{grad:0}),
    ...[0,1,2,3,4].map(i=>a(slab(.021,.034,.012,.006),C.bone,M(-.1-i*.15,-.112+i*.006,.012),1,[0,-.1-i*.15,0],{c2:C.bone2,grad:0})),a(tube([M(-.02,-.114,.018),M(-.4,-.108,.02),M(-.74,-.094,.014)],.0035,4,10),C.dark,0,1,0,{grad:0}),
    /* hair: smooth from the parting, falling loose */
    a(loft([[-.24,.13,.06,0,-.12],[-.12,.188,.12,0,-.092],[0,.205,.166,0,-.052],[.09,.208,.196,0,-.028],[.165,.178,.182,0,-.02],[.235,.105,.115,0,-.03],[.262,.03,.03,0,-.035]],16,2.1),C.hair,[0,.2,0],1,0,{c2:C.hair2,grad:.1}),...both([a(tube([[.004,.44,.12],[.08,.415,.165],[.168,.33,.12],[.198,.18,.062],[.185,-.02,.075],[.17,-.2,.085]],[[.012,.012],[.034,.02],[.04,.026],[.026,.02],[.018,.016],[.002,.003]],8,20),C.hair,0,1,0,{c2:C.hair2,grad:.05})]),
    /* coil at the back of the head with seven long bones through it: a pale half sun from the front and from above */
    a(ball,C.hair,[0,.39,-.175],[.105,.095,.085],0,{c2:C.hair2}),a(ring(.082,.012,16,5),C.red,[0,.4,-.19],1,[-.45,0,0]),...[-1.32,-.86,-.42,0,.42,.86,1.32].flatMap((r,i)=>xf(long(.4-Math.abs(r)*.055,.0165),[sin(r)*.07,.4+cos(r)*.06,-.18],[-.42,0,-r])),a(ball,C.red,[0,.41,-.255],[.03,.03,.02])]);
  const h1=cloth("head",[0,.2,-.17],.44,{axis:[0,-1,-.1],n:[0,0,-1],min:.05,k:18,d:3.2,g:11,cone:.3}),h2=cloth(h1.g,[0,-.43,-.04],.46,{axis:[0,-1,0],n:[0,0,-1],min:-.05,k:7,d:2.7,g:10,cone:.25});
  add(h1,"hair1",()=>[a(tube([[0,.12,.02],[0,-.08,0],[0,-.27,-.025],[0,-.45,-.04]],[[.06,.13],[.058,.155],[.05,.135],[.042,.105]],10,12),C.hair,0,1,0,{c2:C.hair2,grad:.05})]);add(h2,"hair2",()=>[-1,0,1].map(s=>a(tube([[s*.05,.05,0],[s*.065,-.12,-.01],[s*.075,-.3,.01],[s*.09,-.46+Math.abs(s)*.09,.03]],[[.03,.045],[.032,.048],[.02,.032],[.002,.003]],7,12),C.hair,0,1,0,{c2:C.hair2,grad:.05})));
  /* blades: each a long curved bone, ground to an edge */
  const blade=()=>[a(rod(.017,.02,.19,7),C.red,[0,0,0],1,0,{c2:C.red2}),...xf(long(.02,.024),[0,-.115,0],[0,0,0]),a(ring(.027,.009,10,5),C.bone2,[0,.1,0],1,[PI/2,0,0]),a(tube([[0,.08,0],[0,.24,-.028],[0,.42,-.025],[0,.58,.03],[0,.7,.13]],[[.017,.034],[.015,.05],[.013,.052],[.01,.04],[.002,.004]],8,20),C.bone,0,1,0,{c2:"#dcc8a0",grad:0,glow:.12}),a(tube([[0,.14,.026],[0,.27,.022],[0,.42,.03],[0,.56,.076],[0,.69,.14]],[.0035,.006,.0065,.006,.002],4,14),"#ffffff",0,1,0,{glow:1.1,grad:0}),...[.2,.28,.36,.44].map((y,i)=>a(loft([[0,.012,.02],[.04-i*.005,.002,.003]],5),C.bone,[0,y,-.066],1,[-1.9,0,0],{c2:C.bone2}))];
  add("W","blade",blade,{tip:true});add("V","blade",blade,{tip:true});
  /* two paper butterflies that will not leave her */
  rig.extra.fly=[0,1].map(i=>{const g=group("pivot"),w=[1,-1].map(s=>{const h=group(g);add(h,"fly"+s,()=>{const l=[a(sheet("wbFly",(u,v)=>{const r=.095*Math.pow(sin(PI*clamp(v*.92+.04,0,1)),.5)*(1-.38*Math.exp(-Math.pow((v-.56)*9,2)));return[.004+u*r,.004*sin(u*PI),.075-v*.15]},3,10,.006),C.paper,0,1,0,{grad:0,glow:.55}),a(dot,C.red,[.055,.004,.035],[.013,.005,.013],0,{grad:0,glow:.3})];return s>0?l:flip(l)},{line:false,cast:false});return h});return{g,w,p:new V3(),on:false}});
 },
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
 build({add,pair,group,cloth,rig,B}){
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
  add("head","head",()=>[...visage({skin:C.skin,skin2:C.skin2,iris:"#8a6fd0",irisGlow:.6,brow:C.hair,browK:1.15,browIn:.022,browUp:-.004,tilt:-.016,open:.72,lip:"#6f5358",nose:1.25,w:.9,blush:"#a59a9c"}),
    /* bags under the eyes, one for every dynasty */
    ...both([a(tube([onFace(.24,-.046,.003),onFace(.46,-.062,.004),onFace(.66,-.044,.002)],[.002,.0055,.002],5,8),C.skin2,0,1,0,{grad:0})]),
    ...both([a(tube([onFace(.05,-.086,.004),onFace(.3,-.1,.006),[.082,.05,.142],[.088,-.05,.15]],[[.005,.004],[.0085,.0065],[.007,.006],[.0012,.0012]],6,14),C.hair,0,1,0,{c2:C.hair2,grad:0})]),
    a(loft([[-.2,.115,.07,0,-.105],[-.1,.172,.12,0,-.08],[.02,.19,.165,0,-.05],[.1,.193,.19,0,-.026]],14,2.1),C.hair,[0,.2,0],1,0,{grad:.1}),...both([a(tube([[.174,.24,.07],[.18,.14,.062],[.172,.04,.07]],[[.01,.016],[.009,.013],[.002,.002]],5,8),C.hair)]),
    /* gauze hat: low in front, a second storey behind */
    a(loft([[-.03,.202,.206],[.02,.204,.208],[.1,.186,.176,0,-.012],[.125,.13,.12,0,-.016]],16,2.7),C.gz,[0,.31,-.012],1,[-.05,0,0],{c2:C.gz2}),a(loft([[0,.158,.092],[.12,.156,.09],[.2,.135,.074],[.225,.08,.04]],14,2.8),C.gz,[0,.37,-.125],1,[-.12,0,0],{c2:C.gz2}),a(loft([[-.032,.208,.212],[-.008,.21,.214]],20,2.6),C.gold,[0,.31,-.012],1,[-.05,0,0]),a(ball,C.jade,[0,.345,.196],[.026,.034,.014],[-.05,0,0],{glow:.35}),a(ring(.03,.007,12,5),C.gold,[0,.345,.198],[.95,1.2,1],[-.05,0,0])]);
  /* the two wings of the hat nod to every word he does not say */
  [1,-1].forEach(s=>{const w=cloth("head",[s*.13,.375,-.17],.56,{axis:[s,.07,-.1],k:95,d:3.1,g:5,wob:2.2,cone:.72});add(w,"wing"+s,()=>{const l=[a(loft([[-.6,.018,.007],[-.575,.05,.011],[-.42,.056,.012],[-.27,.036,.011],[-.15,.013,.01],[0,.012,.01]],10,2.2),C.gz,0,1,[-.75,.1,PI/2],{c2:C.gz2,grad:0}),...[.56,.44].map(x=>a(ball,C.gold,[x,.04,-.052],[.012,.012,.012],0,{glow:.2}))];return s>0?l:flip(l)})});
  const g1=cloth("head",[0,.012,.118],.2,{axis:[0,-1,.12],n:[0,0,1],min:.12,k:20,d:3,g:9,wob:1.5}),g2=cloth(g1.g,[0,-.19,.03],.18,{axis:[0,-1,0],k:9,d:2.6,g:8,wob:2});
  add(g1,"beard1",()=>[-1,0,1].map(s=>a(tube([[s*.012,.02,0],[s*.026,-.08,.014],[s*.022,-.2,.03]],[[.012,.01],[.017,.012],[.013,.01]],6,9),C.hair,0,1,0,{c2:C.hair2,grad:0})));add(g2,"beard2",()=>[-1,0,1].map(s=>a(tube([[s*.026,.01,0],[s*.02,-.08,.004],[s*.045,-.17-(s?0:.05),.01]],[[.013,.01],[.01,.008],[.0015,.0015]],6,9),C.hair2,0,1,0,{c2:"#9d96ab",grad:0})));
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
(NB.kit=NB.kit||{}).heroes={get CH(){return CH},get DEF(){return DEF},get EASE(){return EASE},get FEET(){return FEET},get FLAT(){return FLAT},get HEAVY_L(){return HEAVY_L},get HEAVY_R(){return HEAVY_R},get JOINTS(){return JOINTS},get LEGW(){return LEGW},get NC(){return NC},get PET(){return PET},get PI(){return PI},get Q4(){return Q4},get REST(){return REST},get STEP_L(){return STEP_L},get STEP_R(){return STEP_R},get T(){return T},get TAU2(){return TAU2},get TUCK(){return TUCK},get V3(){return V3},get WIDE(){return WIDE},get _ca(){return _ca},get _cb(){return _cb},get _e(){return _e},get _eu(){return _eu},get _eu0(){return _eu0},get _m(){return _m},get _n(){return _n},get _p(){return _p},get _q(){return _q},get _qa(){return _qa},get _qb(){return _qb},get _v(){return _v},get _vx(){return _vx},get _w(){return _w},get _x(){return _x},get _y(){return _y},get _z(){return _z},get a(){return a},get around(){return around},get bake(){return bake},get baked(){return baked},get ball(){return ball},get both(){return both},get clamp(){return clamp},get combos(){return combos},get compile(){return compile},get contact(){return contact},get cos(){return cos},get crease(){return crease},get damp(){return damp},get dot(){return dot},get evalKeys(){return evalKeys},get flip(){return flip},get hyp(){return hyp},get inkMat(){return inkMat},get kit(){return kit},get l(){return l},get lerp(){return lerp},get links(){return links},get loft(){return loft},get make(){return make},get memo(){return memo},get n(){return n},get nut(){return nut},get oldHero(){return oldHero},get oldPet(){return oldPet},get petApi(){return petApi},get petShell(){return petShell},get pk(){return pk},get put(){return put},get reach(){return reach},get ring(){return ring},get rod(){return rod},get shared(){return shared},get sheet(){return sheet},get sin(){return sin},get slab(){return slab},get smooth(){return smooth},get snapK(){return snapK},get solid(){return solid},get spring(){return spring},get springStep(){return springStep},get stub(){return stub},get tube(){return tube},get warpT(){return warpT},get worldQ(){return worldQ},get wrap(){return wrap},get xf(){return xf},get yxz(){return yxz}};
})();
