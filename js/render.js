/* The Eighty-First Trial: renderer. Scene, tilted camera, lights, painted material, outlines, bloom and grading. */
"use strict";
(function(){
const T=THREE,cv=document.getElementById("view");
const gl=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"});
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.NoToneMapping;gl.outputColorSpace=T.LinearSRGBColorSpace;gl.info.autoReset=false;
const scene=NB.scene=new T.Scene();scene.fog=new T.Fog(0x101820,26,60);scene.background=new T.Color(0x101820);
const cam=NB.camera=new T.PerspectiveCamera(32,1,1,140);
const hemi=new T.HemisphereLight(0x9fc4d8,0x3a2b30,1.1),sun=new T.DirectionalLight(0xffe2b8,2.4);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:20,bottom:-20,near:1,far:70});
scene.add(hemi,sun,sun.target);
let sunDir=new T.Vector3(-.5,1,.35).normalize();
/* fixed pool of moving lights so shaders never recompile */
const pool=[];for(let i=0;i<6;i++){const l=new T.PointLight(0xffffff,0,12,1.8);l.position.set(0,-50,0);l.userData={t:0,dur:0};scene.add(l);pool.push(l)}

/* ---- painted material: vertex colour + vertex glow + rim light + flash + dissolve ---- */
const paintKey="nbpaint";
NB.paint=(o={})=>{
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:o.rough??.82,metalness:o.metal??.05,side:o.double?T.DoubleSide:T.FrontSide,flatShading:!!o.flat,transparent:!!o.transparent,opacity:o.opacity??1});
  const u=m.userData.u={flash:{value:0},flashCol:{value:new T.Color(1,1,1)},dissolve:{value:0},rim:{value:o.rim??.5},rimCol:{value:new T.Color(o.rimColor||0xbfe4ff)},tint:{value:new T.Color(1,1,1)}};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute float glow;varying float vGlow;varying vec3 vOP;").replace("#include <begin_vertex>","#include <begin_vertex>\nvGlow=glow;vOP=position;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying float vGlow;varying vec3 vOP;uniform float flash,dissolve,rim;uniform vec3 flashCol,rimCol,tint;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}")
     .replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=tint;float dn=0.;if(dissolve>0.){dn=h3(floor(vOP*14.));if(dn<dissolve)discard;}")
     .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vGlow;float rf=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.);totalEmissiveRadiance+=rimCol*rf*rim;totalEmissiveRadiance=mix(totalEmissiveRadiance,flashCol*1.1,flash);if(dissolve>0.&&dn<dissolve+.08)totalEmissiveRadiance+=flashCol*2.;");
  };
  m.customProgramCacheKey=()=>paintKey+(o.flat?"f":"");
  return m;
};
NB.paintShared=NB.paint();
/* Merge parts into one mesh. list: [geometry,colour,{p,r,s,glow,grad}] where p/r/s are [x,y,z] (s may be a number),
   glow 0..4 is self light, grad 0..1 darkens the underside (default .3) for a hand painted look. */
const _c=new T.Color(),_m=new T.Matrix4(),_e=new T.Euler(),_q=new T.Quaternion();
NB.mergeParts=list=>{
  let n=0;const gs=list.map(([g,c,o={}])=>{const q=g.index?g.toNonIndexed():g.clone();const s=o.s===undefined?[1,1,1]:typeof o.s==="number"?[o.s,o.s,o.s]:o.s,p=o.p||[0,0,0],r=o.r||[0,0,0];
    _m.compose(new T.Vector3(...p),_q.setFromEuler(_e.set(...r)),new T.Vector3(...s));q.applyMatrix4(_m);
    if(_m.determinant()<0){const a=q.attributes;for(const k of["position","normal"])for(let i=0;i<a[k].count;i+=3)for(let j=0;j<3;j++){const A=a[k].array,t=A[(i+1)*3+j];A[(i+1)*3+j]=A[(i+2)*3+j];A[(i+2)*3+j]=t}}
    n+=q.attributes.position.count;return q});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),G=new Float32Array(n);let k=0;
  gs.forEach((q,i)=>{const o=list[i][2]||{},a=q.attributes.position,b=q.attributes.normal;P.set(a.array,k*3);N.set(b.array,k*3);q.computeBoundingBox();const y0=q.boundingBox.min.y,h=Math.max(.001,q.boundingBox.max.y-y0),gr=o.grad??.3;_c.set(list[i][1]);
    for(let j=0;j<a.count;j++){const f=1-gr*(1-(a.getY(j)-y0)/h);C[(k+j)*3]=_c.r*f;C[(k+j)*3+1]=_c.g*f;C[(k+j)*3+2]=_c.b*f;G[k+j]=o.glow||0}k+=a.count;q.dispose()});
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setAttribute("color",new T.BufferAttribute(C,3));g.setAttribute("glow",new T.BufferAttribute(G,1));return g;
};
NB.part=(list,mat,o={})=>{const m=new T.Mesh(NB.mergeParts(list),mat||NB.paintShared);m.castShadow=o.cast!==false;m.receiveShadow=o.receive!==false;return m};
/* ink outline by inverted hull; adds a child to every mesh below obj */
const ink={};
NB.outline=(obj,w=.022,col="#15100f")=>{
  const key=w+col,mat=ink[key]=ink[key]||new T.ShaderMaterial({side:T.BackSide,uniforms:{c:{value:new T.Color(col)},w:{value:w}},vertexShader:"uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w*(-p.z/22.);gl_Position=projectionMatrix*p;}",fragmentShader:"uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}"});
  const list=[];obj.traverse(m=>{if(m.isMesh&&!m.userData.ink&&!m.userData.noInk)list.push(m)});
  for(const m of list){const h=new T.Mesh(m.geometry,mat);h.userData.ink=true;h.castShadow=false;h.frustumCulled=m.frustumCulled;m.add(h)}return obj;
};

/* ---- post ---- */
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const V="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const mk=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:"varying vec2 v;"+f,uniforms:u,depthTest:false,depthWrite:false});
const bright=mk("uniform sampler2D t;uniform float th;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.7,l),1.);}",{t:{value:null},th:{value:1}});
const blur=mk("uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}",{t:{value:null},d:{value:new T.Vector2()}});
const comp=mk("uniform sampler2D t,b1,b2,b3;uniform float bloom,sat,con,vig,hurt,fade,time;uniform vec3 tint,lift;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(t,v).rgb;c+=(texture2D(b1,v).rgb*.5+texture2D(b2,v).rgb*.7+texture2D(b3,v).rgb*.8)*bloom;c=aces(c*tint*.92);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;c+=lift*(1.-l);vec2 q=v-.5;float r=dot(q,q);c*=1.-vig*smoothstep(.12,.6,r);c=mix(c,vec3(.55,.05,.04),hurt*smoothstep(.1,.5,r));c*=fade;gl_FragColor=vec4(c,1.);}",
 {t:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},bloom:{value:.8},sat:{value:1.08},con:{value:1.05},vig:{value:.75},hurt:{value:0},fade:{value:1},time:{value:0},tint:{value:new T.Color(1,1,1)},lift:{value:new T.Color(.012,.018,.035)}});
let rt,bl=[],W=1,H=1;
/* automatic resolution: steps down when frames are slow, up again when there is room */
const LV=[[1,4],[.87,4],[.77,2],[.67,2],[.58,0]];let lv=0,ema=16,hold=2,upBan=0;
function resize(){
  const q=NB.save.options.quality,pr=Math.min(devicePixelRatio||1,q==="high"?1.5:1)*(q==="low"?.7:1)*LV[lv][0];
  gl.setPixelRatio(1);W=Math.max(2,Math.round(innerWidth*pr));H=Math.max(2,Math.round(innerHeight*pr));gl.setSize(W,H,false);
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  if(rt)rt.dispose();bl.forEach(b=>b.forEach(x=>x.dispose()));
  rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:q==="low"?0:LV[lv][1]});
  bl=[2,4,8].map(k=>[0,1].map(()=>new T.WebGLRenderTarget(Math.max(2,W/k|0),Math.max(2,H/k|0),{type:T.HalfFloatType,depthBuffer:false})));
  const s=q==="low"?1024:2048;if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
}
addEventListener("resize",resize);resize();
NB.on("frame",dt=>{
  if(NB.manual||dt<=0||document.hidden)return;const ms=dt*1000;if(ms>45){hold=Math.max(hold,.5);return}      /* single hitches do not count */
  ema+=(ms-ema)*.04;hold-=dt;upBan-=dt;if(hold>0)return;
  if(ema>19.5&&lv<LV.length-1){lv++;hold=1.6;upBan=25;ema=16;resize()}
  else if(ema<12.5&&lv>0&&upBan<=0){lv--;hold=3;resize()}
});
function pass(m,to){quad.material=m;gl.setRenderTarget(to);gl.render(qs,qc)}

/* ---- camera ---- */
const foc=new T.Vector3(),view={dist:23,pitch:.92,yaw:0,follow:null,look:.12,override:null};let kick=0,shake=0,hurt=0,fade=1,fadeTo=1,fadeRate=3;
const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),v3=new T.Vector3();
const R=NB.render={level:()=>lv,gl,scene,cam,sun,hemi,view,resize,pool,
  /* mood: {bg,fogNear,fogFar,sky,ground,hemi,sun,sunI,sunDir:[x,y,z],tint,lift,sat,con,vig,bloom} */
  mood(m={}){const c=new T.Color(m.bg||"#101820");scene.background=c;scene.fog.color.copy(c);scene.fog.near=m.fogNear||26;scene.fog.far=m.fogFar||60;hemi.color.set(m.sky||"#9fc4d8");hemi.groundColor.set(m.ground||"#3a2b30");hemi.intensity=m.hemi??1.1;sun.color.set(m.sun||"#ffe2b8");sun.intensity=m.sunI??2.4;if(m.sunDir)sunDir.set(...m.sunDir).normalize();
    const u=comp.uniforms;u.tint.value.set(m.tint||"#ffffff");u.lift.value.set(m.lift||"#030509");u.sat.value=m.sat??1.08;u.con.value=m.con??1.05;u.vig.value=m.vig??.75;u.bloom.value=m.bloom??.8},
  /* short lived light. col is a css colour or number */
  light(x,y,z,col,power=30,dur=.3,range=10){let b=pool[0];for(const l of pool){if(l.userData.t<=0){b=l;break}if(l.userData.t<b.userData.t)b=l}b.position.set(x,y,z);b.color.set(col);b.distance=range;b.userData.t=b.userData.dur=dur;b.userData.p=power;return b},
  kick(a){kick=Math.max(kick,a)},
  shake(a){shake=Math.min(1.2,Math.max(shake,a))}, hurt(a){hurt=Math.min(1,Math.max(hurt,a))},
  fade(to,sec=.35){fadeTo=to;fadeRate=1/Math.max(.01,sec)}, fadeNow(v){fade=fadeTo=v},
  snap(){if(view.follow)foc.set(view.follow.x,0,view.follow.z)},
  ground(px,py){ndc.set(px/innerWidth*2-1,1-py/innerHeight*2);ray.setFromCamera(ndc,cam);return ray.ray.intersectPlane(plane,v3)?{x:v3.x,z:v3.z}:{x:foc.x,z:foc.z}},
  /* camera, lights and fades; runs every tick, also when nothing is drawn */
  /* prepare every material variant once while the screen is black, so nothing stalls in a fight */
  warmList:[],focus:()=>foc,
  warm(){
    if(!R.warmed){
      const g=R.warmed=new T.Group(),geo=NB.mergeParts([[new T.TetrahedronGeometry(.01),"#888"]]),one=new T.Matrix4();
      for(const o of[{},{double:true},{transparent:true,opacity:.5},{transparent:true,opacity:.5,double:true}]){
        const m=NB.paint(o),a=new T.Mesh(geo,m),b=new T.InstancedMesh(geo,m,1),c=new T.InstancedMesh(geo,m.clone(),1);c.material=NB.paint(o);b.setMatrixAt(0,one);c.setMatrixAt(0,one);c.setColorAt(0,new T.Color(1,1,1));
        for(const q of[a,b,c]){q.castShadow=q.receiveShadow=true;g.add(q)}}
      const k=new T.Mesh(geo,NB.paintShared);k.castShadow=true;NB.outline(k);g.add(k);
    }
    const g=R.warmed;for(const f of R.warmList.splice(0)){try{const o=f();if(o)g.add(o)}catch(x){NB.fail(x,"warm")}}
    g.traverse(o=>o.frustumCulled=false);scene.add(g);R.update(.0001);gl.setRenderTarget(rt);gl.render(scene,cam);gl.setRenderTarget(null);scene.remove(g);
  },
  update(dt){
    for(const l of pool){const u=l.userData;if(u.t>0){u.t-=dt;l.intensity=u.p*Math.max(0,u.t/u.dur)}else l.intensity=0}
    const f=view.follow;
    if(f){let tx=f.x,tz=f.z;const rm=NB.room;if(!view.override&&rm){const a=NB.input.aim;tx+=NB.clamp((a.x-f.x)*view.look,-2,2);tz+=NB.clamp((a.z-f.z)*view.look,-2,2);const lx=Math.max(0,rm.w/2-7),lz=Math.max(0,rm.d/2-5);tx=NB.clamp(tx,-lx,lx);tz=NB.clamp(tz,-lz,lz+2.2)/* further down, so the hero never stands behind the action bar */}foc.x=NB.damp(foc.x,tx,7,dt);foc.z=NB.damp(foc.z,tz,7,dt)}
    const o=view.override,p=o?o.pitch??view.pitch:view.pitch,d=(o?o.dist??view.dist:view.dist)*(1-(kick=Math.max(0,kick-dt*.32))*NB.save.options.shake),yw=o?o.yaw||0:view.yaw,cx=o&&o.x!==undefined?o.x:foc.x,cz=o&&o.z!==undefined?o.z:foc.z,cy=o?o.y||0:0;
    const s=shake*NB.save.options.shake;shake=Math.max(0,shake-dt*2.6);const sx=NB.rand(-s,s)*.45,sy=NB.rand(-s,s)*.45;
    cam.position.set(cx+Math.sin(yw)*Math.cos(p)*d+sx,cy+Math.sin(p)*d+sy,cz+Math.cos(yw)*Math.cos(p)*d);cam.lookAt(cx+sx,cy,cz);
    sun.position.set(cx,0,cz).addScaledVector(sunDir,34);sun.target.position.set(cx,0,cz);
    fade+=NB.clamp(fadeTo-fade,-dt*fadeRate,dt*fadeRate);hurt=Math.max(0,hurt-dt*1.6);
  },
  draw(){
    gl.info.reset();gl.setRenderTarget(rt);gl.render(scene,cam);
    bright.uniforms.t.value=rt.texture;pass(bright,bl[0][0]);
    for(let i=0;i<3;i++){const[a,b]=bl[i],w=a.width,h=a.height;if(i){blur.uniforms.t.value=bl[i-1][0].texture;blur.uniforms.d.value.set(.5/w,.5/h);pass(blur,a)}
      blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(1/w,0);pass(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.d.value.set(0,1/h);pass(blur,a)}
    const u=comp.uniforms;u.t.value=rt.texture;u.b1.value=bl[0][0].texture;u.b2.value=bl[1][0].texture;u.b3.value=bl[2][0].texture;u.hurt.value=hurt;u.fade.value=fade;pass(comp,null);
  }};
/* world to css pixels; z<1 means in front of the camera */
NB.project=(x,y,z)=>{v3.set(x,y,z).project(cam);return{x:(v3.x+1)/2*innerWidth,y:(1-v3.y)/2*innerHeight,z:v3.z}};
NB.disposeTree=o=>{if(o.parent)o.parent.remove(o);o.traverse(m=>{if(m.geometry&&!m.userData.shared&&!m.geometry.userData.shared)m.geometry.dispose()})};
})();
