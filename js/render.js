/* The Eighty-First Trial: renderer. Scene, tilted camera, lights, ink wash material, brush outlines, glow and the paper the picture sits on.
   Scene values: blank paper is about .5, so there is room above it for things that give light. The last pass turns that into the picture:
   coloured light becomes strong pigment, white light becomes black ink strokes, everything takes the grain of the paper. */
"use strict";
(function(){
const T=THREE,cv=document.getElementById("view");
const gl=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"});
gl.shadowMap.enabled=true;gl.shadowMap.type=T.BasicShadowMap;gl.toneMapping=T.NoToneMapping;gl.outputColorSpace=T.LinearSRGBColorSpace;gl.info.autoReset=false;
const scene=NB.scene=new T.Scene();scene.fog=new T.Fog(0x7f7a70,26,60);scene.background=new T.Color(0x7f7a70);
const cam=NB.camera=new T.PerspectiveCamera(32,1,1,140);
const hemi=new T.HemisphereLight(0xffffff,0x8a8480,.62),sun=new T.DirectionalLight(0xfff4e4,1.15);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:20,bottom:-20,near:1,far:70});
scene.add(hemi,sun,sun.target);
let sunDir=new T.Vector3(-.5,1,.35).normalize();
/* fixed pool of moving lights so shaders never recompile */
const pool=[];for(let i=0;i<6;i++){const l=new T.PointLight(0xffffff,0,12,1.8);l.position.set(0,-50,0);l.userData={t:0,dur:0};scene.add(l);pool.push(l)}

/* ---- the paper: one tiling texture. R fibre and grain, G soft blotches, B bristle streaks along x, A large clouds ---- */
const PK=.5;                                 /* scene value of blank paper */
function paperTex(){
  const S=512,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d",{willReadFrequently:true}),q=NB.rng(4242);
  const lat=(n,m,s)=>{const r=NB.rng(s*977+13),a=new Float32Array(n*m);for(let i=0;i<n*m;i++)a[i]=r();return(x,y)=>{x*=n;y*=m;const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),x0=X%n,x1=(X+1)%n,y0=Y%m*n,y1=(Y+1)%m*n,p=a[y0+x0],k=a[y1+x0];return p+(a[y0+x1]-p)*u+((k+(a[y1+x1]-k)*u)-(p+(a[y0+x1]-p)*u))*v}};
  g.fillStyle="#808080";g.fillRect(0,0,S,S);g.lineCap="round";
  const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)f(x+a,y+b)};
  for(let i=0;i<520;i++){const x=q()*S,y=q()*S,a=q()*6.28,l=14+q()*46,b=(q()-.5)*1.6,v=q()<.62?0:255;g.strokeStyle=`rgba(${v},${v},${v},${.05+q()*.15})`;g.lineWidth=.6+q()*1.1;wrap(x,y,70,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*l*.5,Y+Math.sin(a)*l*.5,X+Math.cos(a+b)*l,Y+Math.sin(a+b)*l);g.stroke()})}
  for(let i=0;i<150;i++){const x=q()*S,y=q()*S,r=.7+q()*1.5;g.fillStyle=`rgba(40,30,20,${.15+q()*.35})`;wrap(x,y,8,(X,Y)=>{g.beginPath();g.ellipse(X,Y,r*(1+q()),r,q()*3,0,6.3);g.fill()})}
  const im=g.getImageData(0,0,S,S).data,d=new Uint8Array(S*S*4),A=[lat(61,61,1),lat(127,127,2),lat(251,251,3)],B=[lat(7,7,4),lat(17,17,5),lat(37,37,6)],D=[lat(5,97,7),lat(11,211,8),lat(29,331,9)],E=[lat(3,3,10),lat(7,7,11),lat(15,15,12)];
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4,x=i/S,y=j/S;d[k]=Math.min(255,im[k]*.62+97*(A[0](x,y)*.30+A[1](x,y)*.40+A[2](x,y)*.30));d[k+1]=255*(B[0](x,y)*.5+B[1](x,y)*.32+B[2](x,y)*.18);d[k+2]=255*(D[0](x,y)*.34+D[1](x,y)*.38+D[2](x,y)*.28);d[k+3]=255*(E[0](x,y)*.55+E[1](x,y)*.3+E[2](x,y)*.15)}
  const t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
}
const IU={tPaper:{value:paperTex()},uRef:{value:new T.Vector2(1/.62,1/1.1)},uPap:{value:new T.Color("#efe6d2")},uInk:{value:new T.Color("#14110f")}};
/* light in four washes. Shared by heroes, foes, props and floors, so one hand painted them all */
const GLINK=`
uniform sampler2D tPaper;uniform vec2 uRef;uniform vec3 uPap,uInk;
float inkShade(float g,float r){
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 if(!receiveShadow)return 1.;vec3 p=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
 p.z+=directionalLightShadows[0].shadowBias;vec2 t=r/directionalLightShadows[0].shadowMapSize;float a=g*6.2832,c=cos(a),s=sin(a);vec2 u=vec2(c,s)*t,w=vec2(-s,c)*t;
 return (texture2DCompare(directionalShadowMap[0],p.xy+u,p.z)+texture2DCompare(directionalShadowMap[0],p.xy-u,p.z)+texture2DCompare(directionalShadowMap[0],p.xy+w*.62,p.z)+texture2DCompare(directionalShadowMap[0],p.xy-w*.62,p.z)+texture2DCompare(directionalShadowMap[0],p.xy,p.z))*.2;
#else
 return 1.;
#endif
}
float inkDim(){return clamp(dot(hemisphereLights[0].skyColor,vec3(.3333))*uRef.x,0.,1.4);}
float inkSun(){return clamp(dot(directionalLights[0].color,vec3(.3333))*uRef.y,0.,1.4);}
/* amount of light on a surface, 0..1 */
float inkLight(vec3 n,float sh){float up=dot(n,hemisphereLights[0].direction);return (.30+.14*up)*inkDim()+.62*inkSun()*clamp(dot(n,directionalLights[0].direction)*1.12+.10,0.,1.)*sh;}
/* four washes with a darker rim where the pigment pooled */
float inkTone(float x){float a=smoothstep(.17,.25,x),b=smoothstep(.40,.49,x),c=smoothstep(.70,.80,x);vec2 e=(vec2(x)-vec2(.385,.685))/.030;return mix(mix(mix(.34,.58,a),.86,b),1.05,c)-.10*exp(-e.x*e.x)-.05*exp(-e.y*e.y);}
/* short lights of spells: a wet colour wash */
vec3 inkSpell(vec3 pos,vec3 n){vec3 s=vec3(0.);
#if NUM_POINT_LIGHTS>0
 for(int i=0;i<NUM_POINT_LIGHTS;i++){vec3 d=pointLights[i].position-pos;float q=dot(d,d),r=pointLights[i].distance,a=max(0.,1.-q/(r*r));s+=pointLights[i].color*(a*a/(1.6+q))*(.35+.65*max(0.,dot(n,d)*inversesqrt(q+.01)));}
#endif
 s*=.42;return s/(1.+.55*max(s.r,max(s.g,s.b)));}
`;
/* ---- ink wash material: vertex colour + vertex glow + rim light + flash + dissolve ---- */
const paintKey="nbink";
NB.paint=(o={})=>{
  const m=new T.MeshLambertMaterial({vertexColors:true,side:o.double?T.DoubleSide:T.FrontSide,flatShading:!!o.flat,transparent:!!o.transparent,opacity:o.opacity??1});
  const u=m.userData.u={flash:{value:0},flashCol:{value:new T.Color(1,1,1)},dissolve:{value:0},rim:{value:o.rim??.5},rimCol:{value:new T.Color(o.rimColor||0xbfe4ff)},tint:{value:new T.Color(1,1,1)}};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,IU);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute float glow;varying float vGlow;varying vec3 vOP;").replace("#include <begin_vertex>","#include <begin_vertex>\nvGlow=glow;vOP=position;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying float vGlow;varying vec3 vOP;uniform float flash,dissolve,rim;uniform vec3 flashCol,rimCol,tint;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}")
     .replace("#include <shadowmap_pars_fragment>","#include <shadowmap_pars_fragment>\n"+GLINK)
     .replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=tint;float dn=0.;if(dissolve>0.){dn=h3(floor(vOP*14.));if(dn<dissolve)discard;}")
     .replace("#include <lights_lambert_fragment>","").replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>","")
     .replace("#include <lights_fragment_begin>",`vec3 N=normalize(normal);vec4 pt=texture2D(tPaper,vOP.xy*.55+vOP.z*vec2(.37,.21));float li=inkLight(N,inkShade(pt.r,1.6))+(pt.g-.5)*.26+(pt.b-.5)*.10;`)
     .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;",`
      float tn=inkTone(li),dk=inkDim();vec3 al=diffuseColor.rgb;al=mix(vec3(dot(al,vec3(.3,.59,.11))),al,.92);
      vec3 col=al*mix(vec3(.74,.84,1.02),vec3(1.),smoothstep(.3,.95,tn))*tn;col=mix(col,uPap,.12*smoothstep(.88,1.05,tn));col*=1.+(pt.a-.5)*.22;
      col*=${PK.toFixed(2)}*(.30+.70*dk);col+=(al*.8+.03)*inkSpell(-vViewPosition,N);
      float rf=1.-saturate(dot(N,normalize(vViewPosition)));rf*=rf*rf;col+=rimCol*rf*(min(rim,.6)*.16+max(0.,rim-.6)*.75);
      /* glowing parts: coloured ones shine, pale ones stay the white of the paper */
      vec3 em=vColor.rgb*vGlow;float mx=max(em.r,max(em.g,em.b)),sa=mx>0.?1.-min(em.r,min(em.g,em.b))/mx:0.;em*=mix(min(1.,.55/max(mx,.001)),1.,smoothstep(.25,.6,sa));col=max(col,em*.9)+em*.1;
      col=mix(col,flashCol*.62,flash);if(dissolve>0.&&dn<dissolve+.08)col+=flashCol*vec3(1.2,.8,.5);
      vec3 outgoingLight=col+totalEmissiveRadiance;`);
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
/* brush outline by inverted hull: the width swells and thins along the form and the line runs dry in places */
const ink={};
const GLNOI="float bn(vec3 p){return .5+.25*(sin(p.x*3.1+p.y*1.7+1.3)*cos(p.z*2.7-p.y*2.3)+sin(p.y*4.3-p.z*3.3+p.x*1.9));}";
const inkLine=(o={})=>new T.ShaderMaterial({side:T.BackSide,uniforms:Object.assign({c:{value:new T.Color(o.col||"#15100f")},w:{value:o.w||.022},dissolve:o.dissolve||{value:0}},IU),
  vertexShader:(o.sn?"attribute vec3 sn;":"")+GLNOI+"uniform float w;varying vec3 vOP;varying float vK;void main(){vOP=position;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*"+(o.sn?"sn":"normal")+");vK=bn(position*2.2);p.xyz+=n*w*(.55+1.35*vK*vK*vK+.35*vK)*max(-p.z/22.,.4);gl_Position=projectionMatrix*p;}",
  fragmentShader:"uniform vec3 c;uniform float dissolve;uniform sampler2D tPaper;varying vec3 vOP;varying float vK;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){if(dissolve>0.&&h3(floor(vOP*14.))<dissolve+.02)discard;float d=texture2D(tPaper,vOP.xy*vec2(.4,.9)+vOP.z*.5).b;if(d+vK*.55<.42)discard;gl_FragColor=vec4(c*(.6+.9*(1.-vK)),1.);}"});
NB.outline=(obj,w=.022,col="#15100f")=>{
  const key=w+col,mat=ink[key]=ink[key]||inkLine({w:w*1.25,col});
  const list=[];obj.traverse(m=>{if(m.isMesh&&!m.userData.ink&&!m.userData.noInk)list.push(m)});
  for(const m of list){const h=new T.Mesh(m.geometry,mat);h.userData.ink=true;h.castShadow=false;h.frustumCulled=m.frustumCulled;m.add(h)}return obj;
};

/* ---- post ---- */
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const V="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const mk=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:"varying vec2 v;"+f,uniforms:u,depthTest:false,depthWrite:false});
const bright=mk("uniform sampler2D t;uniform float th;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(8.));float l=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.8,l)*smoothstep(.12,.5,1.-n/max(l,.001)),1.);}",{t:{value:null},th:{value:.75}});
const blur=mk("uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}",{t:{value:null},d:{value:new T.Vector2()}});
/* the picture. ro + rays: where the eye meets the ground, so the grain lies on the floor and does not swim */
const comp=mk(`uniform sampler2D t,b1,b2,b3,tPaper;uniform float bloom,sat,con,vig,hurt,fade,dusk,flat1;uniform vec3 tint,lift,uPap,uInk,ro,r00,rx,ry;uniform vec2 off,asp;
 vec3 sgam(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.2));}
 void main(){vec3 c=texture2D(t,v).rgb;
  /* paper space */vec3 rd=r00+rx*v.x+ry*v.y;vec2 g=flat1>.5?(v-.5)*asp*9.+off:ro.xz+rd.xz*(-ro.y/min(rd.y,-.05));vec4 p=texture2D(tPaper,g*.165),p2=texture2D(tPaper,g*.031+.37);
  vec3 B1=texture2D(b1,v).rgb,B2=texture2D(b2,v).rgb,B3=texture2D(b3,v).rgb,gl=(B1*.5+B2*.7+B3*.8)*bloom;
  /* white light on paper is black ink */vec3 e=max(c-uPap*.5,vec3(0.));float em=max(e.r,max(e.g,e.b)),es=1.-min(e.r,min(e.g,e.b))/max(em,.001);float nb=max(B2.r,max(B2.g,B2.b)),ns=nb>.04?1.-min(B2.r,min(B2.g,B2.b))/nb:0.;
  float ik=(1.-smoothstep(.26,.44,es))*smoothstep(.16,.75,em+(p.b-.5)*.35)*(1.-smoothstep(.10,.35,ns*nb*3.))*.80;
  c+=gl;
  /* coloured light on paper is wet pigment: it takes its opposite out of the sheet */vec3 e2=max(c-uPap*.5,vec3(0.));float m2=max(e2.r,max(e2.g,e2.b)),s2=1.-min(e2.r,min(e2.g,e2.b))/max(m2,.001);float hc=smoothstep(.85,2.6,m2),pg=smoothstep(.10,.55,m2)*s2*(1.-hc);c*=exp(-(1.-e2/max(m2,.001))*pow(clamp(m2-.012,0.,.75),.72)*smoothstep(.10,.55,s2)*3.8*(1.-.80*hc));
  c*=tint;float V=max(c.r,max(c.g,c.b));vec3 h=c/max(V,.0001);float ov=smoothstep(.62,1.9,V);h=pow(h,vec3(1.+.95*ov*(1.-smoothstep(3.,7.,V))));
  float D=V<.38?V*2.:.76+.24*(1.-exp(-(V-.38)*8.33));float gn=clamp(h.g-h.r,0.,1.);c=mix(h,min(h+vec3(.03,.055,.042)+gn*vec3(.09,0.,.10),1.),max(pg,hc*.7))*D*mix(1.,.76-.26*gn*(1.-.45*h.b),pg);
  c=mix(c,uInk*1.3,ik*.92);
  c=sgam(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;c+=lift*(1.-l);
  /* aged paper: in the rooms the bright paper is toned down, ink and colours stay, so numbers and spells are the brightest things */
  {float k=smoothstep(.30,.86,l)*dusk;c*=mix(vec3(1.),vec3(.60,.55,.47),k);}
  /* grain: fibres catch the light on blank paper, pigment settles between them where it is wet */
  c*=1.+(p.r-.52)*mix(.34,.13,smoothstep(.35,.9,l))+(p2.g-.5)*.055;c+=(p2.a-.5)*.030;
  vec2 q=v-.5;float r=dot(q,q)*(1.+(p2.g-.5)*.9);c*=mix(vec3(1.),vec3(.80,.74,.66),vig*smoothstep(.16,.62,r));
  c=mix(c,vec3(.62,.13,.08)*(.75+.5*p.r),hurt*smoothstep(.10,.46,r+(p2.a-.5)*.25)*.85);
  /* between rooms the ink dries away to blank paper */vec3 pp=sgam(uPap)*(1.+(p.r-.52)*.13);float f=smoothstep(0.,.22,fade*1.22-(1.-(p2.g*.55+(1.-l)*.45)));c=mix(pp,c,fade>=1.?1.:f);
  gl_FragColor=vec4(c,1.);}`,
 {t:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},tPaper:IU.tPaper,uPap:IU.uPap,uInk:IU.uInk,bloom:{value:.5},sat:{value:1},con:{value:1},vig:{value:.5},hurt:{value:0},fade:{value:1},dusk:{value:0},flat1:{value:0},tint:{value:new T.Color(1,1,1)},lift:{value:new T.Color(0,0,0)},ro:{value:new T.Vector3()},r00:{value:new T.Vector3()},rx:{value:new T.Vector3()},ry:{value:new T.Vector3()},off:{value:new T.Vector2()},asp:{value:new T.Vector2(1.78,1)}});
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
const foc=new T.Vector3(),view={dist:23,pitch:.92,yaw:0,follow:null,look:.12,override:null};const still=NB.stillCamera=new T.PerspectiveCamera();let dusk=0,kick=0,shake=0,hurt=0,fade=1,fadeTo=1,fadeRate=3;
/* the picture of a fight. The hero, every king and the locked foe always stay inside it, foes who strike or were just struck as far as there is room.
   dist: nearest and farthest the camera goes; king: nearest with a king; soft: how far it goes for ordinary foes; the margins (share of half the picture, below the frames at the top and above the console) go from calm to tight on the way out */
const VF=view.frame={dist:[23,43],king:24.5,soft:28.5,pitch:[.92,.8],x:[.86,.95],top:[.72,.8],topKing:[.44,.68],bot:[.47,.66],hold:.9};
const now=view.now={dist:23,pitch:.92},PT=Array.from({length:16},()=>({x:0,z:0,y0:0,y1:0,r:0}));let nP=0,wide=0,fx0=0,fz0=0,king=false;const fogB=[26,60];
const addP=e=>{if(nP>=PT.length)return;const p=PT[nP++];p.x=e.x;p.z=e.z;p.y0=Math.min(2,(e.y||0)*.6);p.y1=(e.y||0)+(e.h||1.8)*(e.boss?1:.9);p.r=(e.r||.5)+(e.boss?1.5:.35)};
/* is there a place for the focus so that all points are inside at this distance? leaves it in fx0, fz0, as near as possible to px, pz */
function fits(d,px,pz){
  const u=NB.clamp((d-VF.dist[0])/(VF.dist[1]-VF.dist[0]),0,1),L=a=>a[0]+(a[1]-a[0])*u,p=L(VF.pitch),S=Math.sin(p),K=Math.cos(p),t=Math.tan(cam.fov*Math.PI/360),yt=L(king?VF.topKing:VF.top)*t,yb=L(VF.bot)*t,xm=L(VF.x)*t*cam.aspect;let lo=-1e9,hi=1e9;
  for(let i=0;i<nP;i++){const q=PT[i];hi=Math.min(hi,q.z+(yt*(d-q.y1*S)-q.y1*K)/(S-yt*K));lo=Math.max(lo,q.z-(yb*(d-q.y0*S)+q.y0*K)/(S+yb*K))}
  if(lo>hi)return false;fz0=NB.clamp(pz,lo,hi);lo=-1e9;hi=1e9;
  for(let i=0;i<nP;i++){const q=PT[i],m=xm*(d-S-(q.z-fz0)*K)-q.r;lo=Math.max(lo,q.x-m);hi=Math.min(hi,q.x+m)}
  if(lo>hi)return false;fx0=NB.clamp(px,lo,hi);return true}
function fitDist(from,to,px,pz){if(fits(from,px,pz))return from;if(!fits(to,px,pz))return -1;let a=from,b=to;for(let i=0;i<9;i++){const m=(a+b)/2;if(fits(m,px,pz))b=m;else a=m}fits(b,px,pz);return b}
const softL=[],kings=[];let kpx=0,kpz=0;      /* kpx, kpz: how far the kings pull the picture, always slowly */
function framing(dt,h,px,pz){
  const G=NB.game,on=G&&(G.state==="fight"||G.state==="boss"||G.state==="clear"&&king);let d=view.dist;fx0=px;fz0=pz;if(!on)king=false;
  if(on){
    nP=0;king=false;addP(h);softL.length=0;kings.length=0;let kx=0,kz=0;
    for(const e of NB.ents){if(!e.alive||e.team!=="foe")continue;if(e.boss){king=true;e._fq=e===NB.lock?-1:Math.hypot(e.x-h.x,e.z-h.z);kings.push(e)}else if(e===NB.lock)addP(e);else if(!e.untargetable){const q=Math.hypot(e.x-h.x,e.z-h.z);if(q<17&&(e.cast||e.act||e.seenT>3.2||q<9)){e._fq=q-(e.cast||e.act?4:0);softL.push(e)}}}
    /* the locked king first, then the nearer ones. He pulls the picture most, so a second one who comes or falls does not tear it away */
    kings.sort((a,b)=>a._fq-b._fq);{let w=0;kings.forEach((e,i)=>{const q=i?.4:1;kx+=(e.x-px)*q;kz+=(e.z-pz)*q;w+=q});if(w){kx=kx/w*.35;kz=kz/w*.35}}
    kpx=NB.damp(kpx,kx,2.2,dt);kpz=NB.damp(kpz,kz,2.2,dt);px+=kpx;pz+=kpz;const n0=nP;for(const e of kings)addP(e);
    const from=king?VF.king:VF.dist[0];d=fitDist(from,VF.dist[1],px,pz);
    /* farther than the camera goes: the farthest king leaves the picture first, the locked or nearest one last */
    while(d<0&&nP>n0+1){nP--;d=fitDist(from,VF.dist[1],px,pz)}
    if(d>0&&nP<n0+kings.length&&d<38)fits(d=38,px,pz);      /* and the picture stays wide, so it does not jump when he comes back */
    if(d<0){d=VF.dist[1];nP=1;fits(d,px,pz)}
    else if(softL.length){softL.sort((a,b)=>a._fq-b._fq);const top=Math.max(d,king?VF.king+4:VF.soft);for(let i=0;i<softL.length&&i<8;i++){addP(softL[i]);const q=fitDist(d,top,px,pz);if(q<0)nP--;else d=q}fits(d,px,pz)}
  }
  /* out at once, in only after a moment of rest */
  if(d>now.dist-.15)wide=VF.hold;else wide-=dt;if(dt>.0005)now.dist=d>now.dist?NB.damp(now.dist,d,d-now.dist>4?5:3.2,dt):wide<=0?NB.damp(now.dist,d,1.1,dt):now.dist;
  const u=NB.clamp((now.dist-VF.dist[0])/(VF.dist[1]-VF.dist[0]),0,1);now.pitch=view.pitch+(VF.pitch[1]-VF.pitch[0])*u;if(on&&now.dist>d+.01)fits(now.dist,px,pz);
}
const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),v3=new T.Vector3();
const R=NB.render={dusk:.68,level:()=>lv,gl,scene,cam,sun,hemi,view,resize,pool,
  /* mood: {bg (colour of the blank paper), fogNear,fogFar,sky,ground,hemi,sun,sunI,sunDir:[x,y,z],tint,lift,sat,con,vig,bloom} */
  mood(m={}){IU.uPap.value.set(m.bg||"#efe6d2");const c=new T.Color(m.bg||"#efe6d2").multiplyScalar(PK);scene.background=c;scene.fog.color.copy(c);fogB[0]=m.fogNear||26;fogB[1]=m.fogFar||60;hemi.color.set(m.sky||"#ffffff");hemi.groundColor.set(m.ground||"#8a8480");hemi.intensity=m.hemi??.62;sun.color.set(m.sun||"#fff4e4");sun.intensity=m.sunI??1.15;if(m.sunDir)sunDir.set(...m.sunDir).normalize();
    const L=c=>(c.r+c.g+c.b)/3;IU.uRef.value.set(1/(L(hemi.color)*hemi.intensity),1/(L(sun.color)*sun.intensity));
    const u=comp.uniforms;u.tint.value.set(m.tint||"#ffffff");u.lift.value.set(m.lift||"#000000");u.sat.value=m.sat??1;u.con.value=m.con??1;u.vig.value=m.vig??.5;u.bloom.value=m.bloom??.5},
  /* for the rooms: the shared ink shading (glsl), its uniforms, the paper value and the outline material */
  ink:{glsl:GLINK,noise:GLNOI,u:IU,PK,line:inkLine},
  /* short lived light. col is a css colour or number */
  light(x,y,z,col,power=30,dur=.3,range=10){let b=pool[0];for(const l of pool){if(l.userData.t<=0){b=l;break}if(l.userData.t<b.userData.t)b=l}b.position.set(x,y,z);b.color.set(col);b.distance=range;b.userData.t=b.userData.dur=dur;b.userData.p=power;return b},
  kick(a){kick=Math.max(kick,a)},
  shake(a){shake=Math.min(1.2,Math.max(shake,a))}, hurt(a){hurt=Math.min(1,Math.max(hurt,a))},
  fade(to,sec=.35){fadeTo=to;fadeRate=1/Math.max(.01,sec)}, fadeNow(v){fade=fadeTo=v},
  snap(){king=false;kpx=kpz=0;now.dist=view.dist;now.pitch=view.pitch;if(view.follow)foc.set(view.follow.x,0,view.follow.z)},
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
    if(f){let tx=f.x,tz=f.z;const rm=NB.room;if(!view.override&&rm){const a=NB.input.aim;tx+=NB.clamp((a.x-f.x)*view.look,-2,2);tz+=NB.clamp((a.z-f.z)*view.look,-2,2);const lx=Math.max(0,rm.w/2-7),lz=Math.max(0,rm.d/2-5);tx=NB.clamp(tx,-lx,lx);tz=NB.clamp(tz,-lz,lz+2.2)/* further down, so the hero never stands behind the action bar */}
      framing(dt,f,tx,tz);foc.x=NB.damp(foc.x,fx0,6,dt);foc.z=NB.damp(foc.z,fz0,6,dt)}else{now.dist=view.dist;now.pitch=view.pitch}
    const o=view.override,p=o?o.pitch??view.pitch:now.pitch,d=(o?o.dist??view.dist:now.dist)*(1-(kick=Math.max(0,kick-dt*.32))*NB.save.options.shake),yw=o?o.yaw||0:view.yaw,cx=o&&o.x!==undefined?o.x:foc.x,cz=o&&o.z!==undefined?o.z:foc.z,cy=o?o.y||0:0;
    const s=shake*NB.save.options.shake;shake=Math.max(0,shake-dt*2.6);const sx=NB.rand(-s,s)*.45,sy=NB.rand(-s,s)*.45;
    cam.position.set(cx+Math.sin(yw)*Math.cos(p)*d+sx,cy+Math.sin(p)*d+sy,cz+Math.cos(yw)*Math.cos(p)*d);cam.lookAt(cx+sx,cy,cz);
    /* the same view without shake and kick: damage numbers hang on this one and stand still */
    const d0=o?o.dist??view.dist:now.dist,df=Math.max(0,d0-view.dist);scene.fog.near=fogB[0]+df;scene.fog.far=fogB[1]+df;still.position.set(cx+Math.sin(yw)*Math.cos(p)*d0,cy+Math.sin(p)*d0,cz+Math.cos(yw)*Math.cos(p)*d0);still.lookAt(cx,cy,cz);still.projectionMatrix.copy(cam.projectionMatrix);still.updateMatrixWorld();
    sun.position.set(cx,0,cz).addScaledVector(sunDir,34);sun.target.position.set(cx,0,cz);
    const camp=!NB.game||NB.game.state==="title"||NB.game.state==="select"||NB.game.state==="boot";dusk+=((camp?0:R.dusk)-dusk)*Math.min(1,dt*3);
    fade+=NB.clamp(fadeTo-fade,-dt*fadeRate,dt*fadeRate);hurt=Math.max(0,hurt-dt*1.6);
  },
  draw(){
    gl.info.reset();gl.setRenderTarget(rt);gl.render(scene,cam);
    bright.uniforms.t.value=rt.texture;pass(bright,bl[0][0]);
    for(let i=0;i<3;i++){const[a,b]=bl[i],w=a.width,h=a.height;if(i){blur.uniforms.t.value=bl[i-1][0].texture;blur.uniforms.d.value.set(.5/w,.5/h);pass(blur,a)}
      blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(1/w,0);pass(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.d.value.set(0,1/h);pass(blur,a)}
    const u=comp.uniforms;u.t.value=rt.texture;u.b1.value=bl[0][0].texture;u.b2.value=bl[1][0].texture;u.b3.value=bl[2][0].texture;u.hurt.value=hurt;u.fade.value=fade;u.dusk.value=dusk;
    const th=Math.tan(cam.fov*Math.PI/360),e=cam.matrixWorld.elements,X=th*cam.aspect;u.ro.value.copy(cam.position);u.rx.value.set(e[0],e[1],e[2]).multiplyScalar(2*X);u.ry.value.set(e[4],e[5],e[6]).multiplyScalar(2*th);
    u.r00.value.set(-e[8]-e[0]*X-e[4]*th,-e[9]-e[1]*X-e[5]*th,-e[10]-e[2]*X-e[6]*th);u.flat1.value=u.r00.value.y+u.ry.value.y>-.28?1:0;u.asp.value.set(cam.aspect,1);pass(comp,null);
  }};
/* world to css pixels; z<1 means in front of the camera */
NB.project=(x,y,z)=>{v3.set(x,y,z).project(cam);return{x:(v3.x+1)/2*innerWidth,y:(1-v3.y)/2*innerHeight,z:v3.z}};
/* is this spot inside the picture? k: share of the half picture that counts. Without shake, so nothing flickers at the edge */
const vq=new T.Vector3();NB.inView=(x,z,k=1,y=.9)=>{vq.set(x,y,z).project(still);return vq.z<1&&Math.abs(vq.x)<=k&&Math.abs(vq.y)<=k};
NB.disposeTree=o=>{if(o.parent)o.parent.remove(o);o.traverse(m=>{if(m.geometry&&!m.userData.shared&&!m.geometry.userData.shared)m.geometry.dispose()})};
})();
