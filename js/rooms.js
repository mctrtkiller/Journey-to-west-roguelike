/* The Eighty-First Trial: rooms. Procedural environments for the camp and the three regions, painted like an ink and colour scroll.
   Everything is painted into canvases or merged into a few vertex coloured meshes when a room is built, and thrown away when it is left. */
"use strict";
(function(){
const T=THREE,TAU=Math.PI*2,PI=Math.PI,clamp=NB.clamp,lerp=NB.lerp,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot;
const NL=10;                                  /* painted lights per room (own shader, no THREE lights) */
const v3=(x,y,z)=>new T.Vector3(x,y,z),lin=c=>new T.Color(c);
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------------------------------------------------------------- noise */
const hash=(x,y)=>{let h=(x|0)*374761393+(y|0)*668265263;h=(h^h>>>13)*1274126177|0;return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y,s=0)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,a=f*f*(3-2*f),b=g*g*(3-2*g);X+0;const k=s*131;return lerp(lerp(hash(X+k,Y),hash(X+1+k,Y),a),lerp(hash(X+k,Y+1),hash(X+1+k,Y+1),a),b)};
const fbm=(x,y,s=0)=>vn(x,y,s)*.55+vn(x*2.1,y*2.1,s+1)*.29+vn(x*4.3,y*4.3,s+2)*.16;

/* ---------------------------------------------------------------- shared textures (built once, kept) */
const TX={};
/* R soft noise, G finer noise, B cell edges (cracks), A spots; tiles */
function noiseTex(){
  if(TX.noise)return TX.noise;const S=256,d=new Uint8Array(S*S*4);
  const lat=(n,s)=>{const a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=hash(i%n+s*77,(i/n|0)+s*13);return(x,y)=>{x*=n;y*=n;const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),x0=X%n,x1=(X+1)%n,y0=Y%n*n,y1=(Y+1)%n*n;return lerp(lerp(a[y0+x0],a[y0+x1],u),lerp(a[y1+x0],a[y1+x1],u),v)}};
  const A=[lat(5,1),lat(11,2),lat(23,3),lat(47,4)],B=[lat(9,5),lat(19,6),lat(41,7),lat(83,8)],N=9,pts=[];for(let i=0;i<N*N;i++)pts.push([(i%N+.15+.7*hash(i,3))/N,((i/N|0)+.15+.7*hash(i,9))/N]);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S,k=(j*S+i)*4;let f1=9,f2=9;const cx=x*N|0,cy=y*N|0;
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const c=pts[((cy+q+N)%N)*N+(cx+p+N)%N];let dx=abs(c[0]-x),dy=abs(c[1]-y);if(dx>.5)dx=1-dx;if(dy>.5)dy=1-dy;const e=hyp(dx,dy)*N;if(e<f1){f2=f1;f1=e}else if(e<f2)f2=e}
    d[k]=255*(A[0](x,y)*.5+A[1](x,y)*.27+A[2](x,y)*.15+A[3](x,y)*.08);d[k+1]=255*(B[0](x,y)*.45+B[1](x,y)*.28+B[2](x,y)*.17+B[3](x,y)*.1);d[k+2]=255*clamp((f2-f1)*1.6,0,1);d[k+3]=255*clamp(1-f1*1.5,0,1)}
  const t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return TX.noise=t;
}
/* tiling brush stroke texture; .5 is neutral */
function brushTex(){
  if(TX.brush)return TX.brush;const S=512,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d"),r=NB.rng(77);g.fillStyle="#808080";g.fillRect(0,0,S,S);
  for(let i=0;i<1500;i++){const x=r()*S,y=r()*S,l=18+r()*50,w=3+r()*13,a=-.5+r()*1.0+(r()<.25?1.4:0),v=r()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${.05+r()*.12})`;
    for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(x+ox<-70||x+ox>S+70||y+oy<-70||y+oy>S+70)continue;g.save();g.translate(x+ox,y+oy);g.rotate(a);g.beginPath();g.ellipse(0,0,l,w,0,0,TAU);g.fill();g.restore()}}
  for(let i=0;i<900;i++){const x=r()*S,y=r()*S,v=r()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${.06+r()*.12})`;g.fillRect(x,y,1+r()*9,1+r()*1.6)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return TX.brush=t;
}

/* ---------------------------------------------------------------- shared uniforms and GLSL */
const U={uT:{value:0},uL:{value:Array.from({length:NL},()=>new T.Vector4(0,-99,0,1))},uLC:{value:Array.from({length:NL},()=>v3(0,0,0))},
  uVoid:{value:lin("#081018")},uVoidR:{value:new T.Vector2(.5,5)},uTop:{value:lin("#55704a")},uTopA:{value:.5},uSky:{value:lin("#9fc4d8")},uRim:{value:lin("#5b86a0")},uWind:{value:1},
  uFogC:{value:lin("#000")},uFogR:{value:new T.Vector2(26,60)},tNoise:{value:null},tBrush:{value:null},tCloud:{value:null}};
/* a drifting scroll cloud: R body, G brush lines. Overlapping lobes, each with a curl */
function cloudTex(){
  if(TX.cloud)return TX.cloud;const c=document.createElement("canvas");c.width=512;c.height=256;const g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,512,256);g.lineCap="round";
  const curl=(x,y,r,a0,dir,tn)=>{g.beginPath();for(let i=0;i<=40;i++){const t=i/40,a=a0+dir*t*tn*TAU,q=r*(1-t*.86);i?g.lineTo(x+cos(a)*q,y+sin(a)*q):g.moveTo(x+cos(a)*q,y+sin(a)*q)}g.stroke()};
  const L=[[150,120,50,1],[215,84,62,1],[292,96,56,-1],[352,128,44,-1],[100,152,34,1],[180,150,44,1],[262,148,50,-1],[330,166,34,-1],[398,164,26,-1]];
  for(const[x,y,r,d]of L){const q=g.createRadialGradient(x,y-r*.3,r*.1,x,y,r);q.addColorStop(0,"rgb(255,0,0)");q.addColorStop(1,"rgb(190,0,0)");g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle="rgb(190,255,0)";g.lineWidth=4.5;g.beginPath();g.arc(x,y,r-2,PI*.95,PI*2.05);g.stroke();g.lineWidth=3.2;curl(x+d*r*.10,y+r*.06,r*.66,d>0?PI:0,d,1.45)}
  /* long tails */for(const[x0,y,x1,w]of[[20,178,470,15],[70,196,500,10],[130,212,360,7]]){const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,"rgba(200,0,0,0)");q.addColorStop(.25,"rgba(220,0,0,1)");q.addColorStop(.75,"rgba(220,0,0,1)");q.addColorStop(1,"rgba(200,0,0,0)");g.strokeStyle=q;g.lineWidth=w*2;g.beginPath();g.moveTo(x0,y);g.quadraticCurveTo((x0+x1)/2,y-10,x1,y+3);g.stroke();const k=g.createLinearGradient(x0,0,x1,0);k.addColorStop(0,"rgba(190,255,0,0)");k.addColorStop(.4,"rgba(190,255,0,.9)");k.addColorStop(1,"rgba(190,255,0,0)");g.strokeStyle=k;g.lineWidth=3;g.beginPath();g.moveTo(x0,y-w);g.quadraticCurveTo((x0+x1)/2,y-w-10,x1,y-w+3);g.stroke()}
  const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.anisotropy=4;return TX.cloud=t}
const texReady=()=>{U.tNoise.value=noiseTex();U.tBrush.value=brushTex();U.tCloud.value=cloudTex()};
const GL_L=`uniform vec4 uL[${NL}];uniform vec3 uLC[${NL}];vec3 envL(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${NL};i++){vec3 d=uL[i].xyz-p;float q=dot(d,d),r=uL[i].w,a=max(0.,1.-q/(r*r));s+=uLC[i]*a*a*(.28+.72*max(0.,dot(n,d)*inversesqrt(q+.02)*.85+.15));}return s;}`;
const GL_SW=`attribute vec4 sw;uniform float uT,uWind;vec3 sway(vec3 p,vec3 o){if(sw.w==0.)return p;vec3 q=sw.xyz+o,d=p-sw.xyz;float L=length(d),h=dot(q,vec3(1.7,.3,2.3)),g=.6+.4*sin(uT*.31+q.x*.13);float a=sw.w*uWind*g*sin(uT*1.55+h-L*.55),b=sw.w*uWind*g*.6*sin(uT*1.13+h*1.9-L*.4);return p+vec3(a*L,(a*a+b*b)*L*.5*sign(-d.y),b*L);}`;
const inst="#ifdef USE_INSTANCING\n vec3 io=instanceMatrix[3].xyz;\n#else\n vec3 io=vec3(0.);\n#endif\n";

/* painted prop material: vertex colour, brush grain, dust/moss/snow on top faces, painted lights, fade into the void below the floor.
   vertex glow > 0 is self light, glow < 0 is polished metal */
function envMat(o={}){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,side:o.double?T.DoubleSide:T.FrontSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+GL_SW+"attribute float glow;varying float vGl;varying vec3 vW,vN2;")
      .replace("#include <begin_vertex>",inst+"vec3 transformed=sway(position,io);vGl=glow;vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;\n#endif\nwq=modelMatrix*wq;vW=wq.xyz;vN2=mat3(modelMatrix)*nq;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+GL_L+"uniform float uT,uTopA;uniform vec3 uTop,uVoid,uSky,uRim;const float uRimK=RIMK;uniform vec2 uVoidR;uniform sampler2D tNoise,tBrush;varying float vGl;varying vec3 vW,vN2;")
      .replace("#include <color_fragment>",`#include <color_fragment>
      vec3 wn=normalize(vN2)*(gl_FrontFacing?1.:-1.),an=abs(wn);vec2 duv=an.y>max(an.x,an.z)?vW.xz:an.x>an.z?vW.zy:vW.xy;
      float br=texture2D(tBrush,duv*.21+vW.y*.013).r,n1=texture2D(tNoise,duv*.07).r,metal=clamp(-vGl,0.,1.),lit=step(.01,vGl);
      diffuseColor.rgb*=mix((.62+.76*br)*(.8+.4*n1),1.,lit);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.46,.36)+vec3(.012,.006,.002),metal*smoothstep(.46,.62,texture2D(tNoise,duv*.31+vW.y*.05).g+(br-.5)*.4)*.8);
      vec3 eL=envL(vW,wn);float tp=smoothstep(.5,.86,wn.y+(n1-.5)*.9)*uTopA*(1.-lit)*(1.-metal*.75)*(1.-smoothstep(.25,1.1,eL.r-eL.b));diffuseColor.rgb=mix(diffuseColor.rgb,uTop*(.55+.9*br),tp);
      diffuseColor.rgb*=mix(.62+.38*smoothstep(-.05,.75,abs(vW.y)),1.,lit);`)
      .replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(roughness,.38,metal);")
      .replace("#include <emissivemap_fragment>",`float fl=.86+.14*sin(uT*2.7+vW.x*1.3+vW.z*.9);totalEmissiveRadiance+=vColor.rgb*max(0.,vGl)*fl;totalEmissiveRadiance+=diffuseColor.rgb*eL/(1.+.22*dot(eL,vec3(.4)))*(1.+metal*.6);
      float rf=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6);totalEmissiveRadiance+=uRim*rf*(.20+metal*.4)*(1.-lit)*smoothstep(-.6,.3,wn.y)*(gl_FrontFacing?1.:0.)*uRimK;
      totalEmissiveRadiance+=diffuseColor.rgb*metal*uSky*(smoothstep(.25,.95,wn.y+(br-.5)*.6)*.28+smoothstep(.80,.97,sin(wn.y*6.+wn.x*4.+wn.z*2.+br*2.))*.4);`)
      .replace("#include <opaque_fragment>","outgoingLight=mix(outgoingLight,uVoid,smoothstep(uVoidR.x,uVoidR.y,-vW.y));\n#include <opaque_fragment>");
    s.fragmentShader=s.fragmentShader.replace("RIMK",o.double?"0.":"1.");
  };
  m.customProgramCacheKey=()=>"nbenv"+(o.double?"d":"");return m;
}
let _env,_envD,_ink,_floor,_quads,_sheet;
const env=()=>_env||(_env=envMat()),envD=()=>_envD||(_envD=envMat({double:true}));
const inkMat=()=>_ink||(_ink=new T.ShaderMaterial({side:T.BackSide,uniforms:Object.assign({c:{value:lin("#120d10")},w:{value:.024}},U),
  vertexShader:GL_SW+"uniform float w;varying float vY;void main(){vec4 q=modelMatrix*vec4(sway(position,vec3(0.)),1.);vY=q.y;vec4 p=viewMatrix*q;vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w*(-p.z/22.);gl_Position=projectionMatrix*p;}",
  fragmentShader:"uniform vec3 c,uVoid;uniform vec2 uVoidR;varying float vY;void main(){gl_FragColor=vec4(mix(c,uVoid,smoothstep(uVoidR.x,uVoidR.y,-vY)),1.);}"}));

/* floor: one painted canvas per room, a mask (R wet, G ember glow, B frost sparkle), brush detail and painted lights */
const FU={tMask:{value:null},uGlow:{value:lin("#ff7a28")},uWet:{value:lin("#9fd8e8")}};
function floorMat(){
  if(_floor)return _floor;const blank=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);blank.needsUpdate=true;
  const m=_floor=new T.MeshStandardMaterial({map:blank,roughness:.92});FU.tMask.value=blank;m.userData.blank=blank;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,FU);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>","#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+GL_L+"uniform float uT;uniform vec3 uGlow,uWet,uSky;uniform sampler2D tNoise,tBrush,tMask;varying vec3 vW;")
      .replace("#include <map_fragment>",`#include <map_fragment>
      vec4 mk=texture2D(tMask,vMapUv);float br=texture2D(tBrush,vW.xz*.33).r,n1=texture2D(tNoise,vW.xz*.035).r;
      diffuseColor.rgb*=(.7+.6*br)*(.82+.36*n1);diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.56,.62),mk.r);`)
      .replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(roughness,.34,mk.r);")
      .replace("#include <emissivemap_fragment>",`vec3 el=envL(vW,vec3(0.,1.,0.));el/=1.+.22*dot(el,vec3(.4));totalEmissiveRadiance+=diffuseColor.rgb*el;
      float rp=texture2D(tNoise,vW.xz*vec2(.05,.16)+vec2(uT*.006,uT*.004)).g+texture2D(tNoise,vW.xz*vec2(.07,.23)-vec2(uT*.005,uT*.008)).r;
      float gn=1.-smoothstep(0.,.05,abs(rp-1.04));totalEmissiveRadiance+=mk.r*(uWet*(.022+.05*smoothstep(.95,1.3,rp)+.10*gn*smoothstep(.45,.6,n1))+el*.12*smoothstep(.8,1.3,rp));
      float hot=mk.g*(.72+.28*sin(uT*1.4+vW.x*.8+vW.z*1.1+n1*9.));totalEmissiveRadiance+=mix(uGlow*vec3(.75,.62,.4),uGlow*1.1+vec3(.18,.11,.02),smoothstep(.3,1.,hot))*hot*hot*1.7;
      float spk=texture2D(tNoise,vW.xz*.9).a*texture2D(tNoise,vW.xz*.37+uT*.002).g;totalEmissiveRadiance+=mk.b*uSky*smoothstep(.42,.62,spk)*.8;`);
  };
  m.customProgramCacheKey=()=>"nbfloor";return m;
}

/* soft quads, one instanced draw: flames, halos, light shafts, light pools, mist, smoke.
   kind 0 halo, 1 flame, 2 shaft, 3 pool on the ground, 4 mist (flat), 5 smoke (rising billboard), 6 scroll cloud (slow billboard) */
function quadMat(){
  return _quads||(_quads=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:U,
  vertexShader:`attribute vec4 aP,aC;attribute vec4 aS;uniform float uT;varying vec2 v;varying vec4 c;varying float k,h,vS;varying float fd;
   void main(){v=uv;c=aC;k=aS.w;vS=aS.x;h=fract(sin(dot(aP.xyz,vec3(12.9,78.2,37.7)))*43758.5);vec2 q=uv-.5;vec4 m;vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz;
    if(k<.5||k>4.5&&k<5.5){if(k>4.5){float t=fract(uT*.05+h);p.y+=t*aS.y*1.6;p.x+=sin(t*5.+h*6.)*aS.x*.35+t*aS.x*.5;q*=.5+t*1.1;c.a*=sin(t*3.1416);c.rgb*=1.-t*.4;}m=viewMatrix*vec4(p,1.);m.xy+=q*aS.xy;}
    else if(k<1.5){m=viewMatrix*vec4(p,1.);m.xy+=vec2(q.x*aS.x,uv.y*aS.y);m.z+=aS.x*.3;}
    else if(k<2.5){vec3 up=vec3(aS.z,1.,-.12)*aS.y;m=viewMatrix*vec4(p+up*uv.y,1.);m.x+=q.x*aS.x*(.75+.5*uv.y);}
    else if(k>5.5){p.x+=sin(uT*.05+h*6.)*1.3;p.y+=sin(uT*.21+h*9.)*.08;if(h>.5)v.x=1.-v.x;m=viewMatrix*vec4(p,1.);m.xy+=q*aS.xy;}
    else{float a=aS.z;vec2 r=q*aS.xy;p.xz+=vec2(r.x*cos(a)-r.y*sin(a),r.x*sin(a)+r.y*cos(a));if(k>3.5&&k<4.5){p.x+=sin(uT*.06+h*6.)*2.;p.z+=cos(uT*.045+h*9.)*.8;}m=viewMatrix*vec4(p,1.);}
    fd=-m.z;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float uT;uniform sampler2D tNoise,tCloud;uniform vec2 uFogR;varying vec2 v;varying vec4 c;varying float k,h,vS,fd;
   void main(){vec2 q=v-.5;float d=length(q)*2.;vec4 o=vec4(0.);
    if(k<.5){float a=max(0.,1.-d);a*=a;o=vec4(c.rgb*a*c.a*(.85+.15*sin(uT*7.+h*40.)*sin(uT*4.3+h*17.)),0.);}
    else if(k<1.5){float y=v.y;float n=texture2D(tNoise,vec2(v.x*.22+h,y*.2-uT*.55-h*3.)).g,n2=texture2D(tNoise,vec2(v.x*.5-h,y*.45-uT*.9)).r;float x=q.x*2.+(n-.5)*1.5*y*y+(n2-.5)*.7*y;float w=(1.-y)*(.28+.72*smoothstep(0.,.22,y))*(.86+.3*sin(uT*9.+h*50.)*.4);float e=1.-abs(x)/max(.02,w);float a=smoothstep(0.,.45,e+(n-.5)*.5*y);float core=smoothstep(.25,.95,e)*smoothstep(1.,.15,y);
      float big=smoothstep(.35,.9,c.a>0.?fd*0.+vS:0.);vec3 col=mix(c.rgb*c.rgb*vec3(.9,.42,.4),c.rgb*vec3(1.,.8,.7),smoothstep(0.,.75,a));core*=mix(1.,smoothstep(.55,.0,y)*.8,big);col=mix(col,mix(vec3(1.4,1.25,.9),vec3(1.25,.82,.36),big),core);o=vec4(col*a*c.a*mix(1.,.62,big),a*.35);}
    else if(k<2.5){float x=1.-abs(q.x)*2.;float n=texture2D(tNoise,vec2(v.x*.35+h,uT*.012+h)).r;float a=smoothstep(0.,.7,x)*smoothstep(0.,.12,v.y)*smoothstep(1.,.35,v.y)*(.55+.7*n);o=vec4(c.rgb*a*c.a,0.);}
    else if(k<3.5){float a=max(0.,1.-d);o=vec4(c.rgb*a*a*(3.-2.*a)*c.a,0.);}
    else if(k<4.5){float n=texture2D(tNoise,v*.45+vec2(h,uT*.006)).r,n2=texture2D(tNoise,v*.9-vec2(uT*.01,h)).g;float a=smoothstep(1.,.15,d)*smoothstep(.38,.78,n*.6+n2*.45);o=vec4(c.rgb*a*c.a,a*c.a);}
    else if(k<5.5){float n=texture2D(tNoise,v*.5+vec2(h,-uT*.03)).r;float a=smoothstep(1.,.2,d+(n-.5)*1.2);o=vec4(c.rgb*a*c.a,a*c.a);}
    else{vec3 t=texture2D(tCloud,v).rgb;float n=texture2D(tNoise,v*vec2(.7,.35)+vec2(h,uT*.004)).r;float a=smoothstep(.05,.7,t.r)*(.55+.6*n)*smoothstep(0.,.34,v.y);vec3 col=c.rgb*(.55+.75*v.y);col=mix(col,c.rgb*c.rgb*.35,t.g*.62);o=vec4(col*a*c.a,a*c.a);}
    float fo=1.-smoothstep(uFogR.x+8.,uFogR.y+16.,fd);gl_FragColor=o*fo;}`}));
}

/* the plane below the floor. mode 0 water with a moon path (uRiver: x, half width, strength), 1 rivers of fire, 2 sea of clouds (uRiver.xy: towards the sun) */
const SU=Object.assign({uMode:{value:0},uA:{value:lin("#06222c")},uB:{value:lin("#1d6b6d")},uC:{value:lin("#bfeee6")},tShore:{value:null},uExt:{value:new T.Vector4(1,1,0,0)},uRiver:{value:new T.Vector4(0,0,1,0)}},U);
function sheetMat(){
  return _sheet||(_sheet=new T.ShaderMaterial({uniforms:SU,vertexShader:"varying vec3 w;varying float fd;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 m=viewMatrix*q;fd=-m.z;gl_Position=projectionMatrix*m;}",
  fragmentShader:GL_L+`uniform float uT;uniform int uMode;uniform vec3 uA,uB,uC,uSky,uFogC;uniform vec2 uFogR;uniform vec4 uExt,uRiver;uniform sampler2D tNoise,tShore;varying vec3 w;varying float fd;
   void main(){vec2 p=w.xz;vec2 suv=(p-uExt.zw)/uExt.xy+.5;float s=(suv.x<0.||suv.x>1.||suv.y<0.||suv.y>1.)?0.:texture2D(tShore,vec2(suv.x,1.-suv.y)).r;vec3 c;
    if(uMode==0){vec2 dr=vec2(uT*.012,uT*.007);float a=texture2D(tNoise,p*.045+dr).r,b=texture2D(tNoise,p*.075-dr*1.3).g,e=texture2D(tNoise,p*vec2(.16,.24)+dr*2.).g;float r=a+b;
      c=mix(uA,uB,clamp(s*s*.62+(r-.98)*.9,0.,1.));float ln=1.-smoothstep(.0,.028,abs(fract(r*3.6+uT*.03)-.5)*.32);c+=uC*ln*(.05+.09*s)*smoothstep(.35,.6,e);
      c+=uSky*smoothstep(.60,.70,e*.55+b*.5)*.10;float f=s*7.-uT*.55+(b-.5)*3.;float foam=smoothstep(.72,.95,sin(f)*.5+.5)*smoothstep(.12,.42,s)*(.4+.6*smoothstep(.4,.6,e));c+=uC*foam*.10;c+=uC*smoothstep(.86,.97,s+(e-.5)*.45)*.07;
      for(int i=0;i<${NL};i++){vec2 d=p-uL[i].xz;float x=d.x+(e-.5)*1.6,z=d.y;float k=exp(-x*x*2.2/(.25+uL[i].w*.05))*exp(-max(0.,z)*.42)*step(-.4,z)*smoothstep(.36,.62,e+.12);c+=uLC[i]*k*.10;}
      float mw=uRiver.y*(1.+max(0.,p.y+6.)*.05),mx=(p.x-uRiver.x+(b-.5)*3.)/mw,mg=exp(-mx*mx);float gl1=texture2D(tNoise,p*vec2(.10,.52)+vec2(uT*.02,-uT*.015)).g,gl2=texture2D(tNoise,p*vec2(.07,.40)-vec2(uT*.018,uT*.01)).r;float dash=smoothstep(.50,.60,gl1*.55+gl2*.5);c+=uC*mg*uRiver.z*(dash*.75+.07);
      c+=uB*envL(w,vec3(0.,1.,0.))*.22;}
    else if(uMode==1){vec2 dr=vec2(uT*.006,-uT*.01);float n=texture2D(tNoise,p*.05+dr*.3).r,m=texture2D(tNoise,p*.11-dr).g,cr=texture2D(tNoise,p*.075+(n-.5)*.10).b;
      float bd=abs(fract((p.x*.35+p.y)*.055+(n-.5)*1.1+.1)-.5)*2.;float rv=smoothstep(.62,.18,bd)*(1.-s*.30);float skin=smoothstep(.50,.62,texture2D(tNoise,p*vec2(.10,.16)+dr*2.2).g);
      float ck=(1.-smoothstep(0.,.16,cr))*smoothstep(.45,.75,m+rv*.4);c=mix(uA,uB,smoothstep(.3,.8,m)*.6);c=mix(c,uC*(1.05+.7*skin*rv)+vec3(.35,.16,.02)*rv*skin,rv*(.55+.45*skin));c+=uC*exp(-bd*bd*5.)*.16+uC*uC*ck*.9;c+=uC*smoothstep(.45,1.,s)*(.35+.35*skin);c*=mix(1.,.72+.28*step(.06,abs(rv-.45)),1.-s);}
    else{vec2 dr=vec2(uT*.0045,uT*.0016),sd=uRiver.xy;
      #define CH(q) (texture2D(tNoise,(q)*.016+dr).r*.62+texture2D(tNoise,(q)*.047+dr*1.9).g*.27+texture2D(tNoise,(q)*.12-dr*1.4).g*.11)
      float h=CH(p),h1=CH(p+sd*2.2),h2=CH(p+sd*.7);float lit=clamp(.5+(h-h1)*3.6+(h-h2)*3.,0.,1.),tp=smoothstep(.40,.66,h);
      c=mix(uA,uB,smoothstep(.18,.72,lit*.62+tp*.45));c+=uC*smoothstep(.62,.98,lit)*tp*.42;
      float ln=1.-smoothstep(.0,.035,abs(fract(h*9.)-.5)*.5/9.*3.);c=mix(c,uA*.62,ln*.42*smoothstep(.3,.55,h));c=mix(c,uB*1.12,smoothstep(.2,.95,s)*.45);
      c+=uB*envL(w,vec3(0.,1.,0.))*.25;}
    c=mix(c,uFogC,smoothstep(uFogR.x,uFogR.y,fd));gl_FragColor=vec4(c,1.);}`}));
}

/* drifting things, animated on the GPU. kind 0 leaf, 1 ember, 2 snow, 3 firefly, 4 falling ash */
const moteMats=[];
function moteMat(slot){
  return moteMats[slot]||(moteMats[slot]=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  uniforms:Object.assign({uBox:{value:v3(30,9,24)},uK:{value:0},uSz:{value:.12},uC1:{value:lin("#fff")},uC2:{value:lin("#fff")},uLow:{value:-1}},U),
  vertexShader:`attribute vec4 aR;uniform float uT,uK,uSz,uLow,uWind;uniform vec3 uBox;varying vec2 v;varying float r,a,sh;
   void main(){v=uv-.5;r=aR.w;float t=uT*(.7+.6*r);vec3 p=aR.xyz;vec3 vel=uK<.5?vec3(.55,-.62,.12):uK<1.5?vec3(.25,.85,-.1):uK<2.5?vec3(.35,-.75,.15):uK<3.5?vec3(.05,.06,.03):vec3(.3,-.35,.1);vel.x*=uWind;
    p=fract(p+vel*t/uBox)*uBox;float y=p.y/uBox.y;p.xz-=uBox.xz*.5;p.y+=uLow;p.x+=sin(t*1.3+r*50.)*(uK<.5?.8:.35);p.z+=cos(t*1.1+r*31.)*(uK<.5?.6:.3);
    a=smoothstep(0.,.12,y)*smoothstep(1.,.8,y);sh=1.;float s=uSz*(.6+.9*fract(r*7.3));vec4 m;
    if(uK<.5){float A=t*2.1+r*20.,B=t*1.4+r*9.;vec3 X=vec3(cos(A),sin(A)*.6,sin(A)*.8)*s,Y=vec3(-sin(B)*.5,cos(B),sin(B)*.86)*s*1.5;m=viewMatrix*vec4(p+X*v.x*2.+Y*v.y*2.,1.);sh=.55+.45*abs(cos(A));}
    else{m=viewMatrix*vec4(p,1.);vec2 q=v*2.*s;if(uK>.5&&uK<1.5){q.y*=1.7;q=mat2(.94,-.34,.34,.94)*q;}m.xy+=q;if(uK<1.5||uK>2.5&&uK<3.5)a*=.35+.65*(.5+.5*sin(uT*(2.+r*5.)+r*60.));}
    gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform vec3 uC1,uC2,uSky;uniform float uK;varying vec2 v;varying float r,a,sh;void main(){float d=length(v)*2.;vec3 c=mix(uC1,uC2,fract(r*13.7));
    if(uK<.5){float l=1.-abs(v.y)*2.;if(abs(v.x)*2.>l*l*.2+l*.62)discard;float vein=smoothstep(.0,.05,abs(v.x));gl_FragColor=vec4(c*sh*(.55+.45*vein)*a,a);}
    else if(uK<1.5){float g=max(0.,1.-d);gl_FragColor=vec4(c*(g*g*2.+smoothstep(.45,.2,d)*3.)*a,0.);}
    else if(uK<2.5){float g=smoothstep(1.,.35,d)*a*.8;gl_FragColor=vec4(c*g*.8,g*.8);}
    else if(uK<3.5){float g=max(0.,1.-d);gl_FragColor=vec4(c*(g*g*g*1.3+smoothstep(.25,.1,d)*3.)*a,0.);}
    else{float g=smoothstep(1.,.7,d)*a*.7;gl_FragColor=vec4(c*g,g);}}`}));
}

/* ---------------------------------------------------------------- geometry kit (cached) */
const GC={},K=(k,f)=>GC[k]||(GC[k]=f());
/* box with rounded worn edges; normals are smooth so the ink hull stays closed */
const rb=(w=1,h=1,d=1,b=.07)=>K("rb"+[w,h,d,b].map(v=>v.toFixed(2)),()=>{b=min(b,w*.45,h*.45,d*.45);const g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],a=[0,0,0],q=v3(0,0,0);
  for(let i=0;i<p.count;i++){a[0]=p.getX(i);a[1]=p.getY(i);a[2]=p.getZ(i);const c=a.map((v,k)=>{const e=H[k];return abs(abs(v)-e)<1e-4?Math.sign(v)*e:Math.sign(v)*(e-b)});const inn=c.map((v,k)=>clamp(v,-H[k]+b,H[k]-b));q.set(c[0]-inn[0],c[1]-inn[1],c[2]-inn[2]).normalize();p.setXYZ(i,inn[0]+q.x*b,inn[1]+q.y*b,inn[2]+q.z*b);n.setXYZ(i,q.x,q.y,q.z)}return g});
const bx=()=>K("bx",()=>new T.BoxGeometry(1,1,1));
const cyl=(a=.5,b=.5,h=1,n=10,open)=>K("cy"+[a,b,h,n,open],()=>new T.CylinderGeometry(a,b,h,n,1,!!open));
const cone=(r=.5,h=1,n=8)=>K("co"+[r,h,n],()=>new T.ConeGeometry(r,h,n));
const sph=(n=10,m=7)=>K("sp"+n+m,()=>new T.SphereGeometry(1,n,m));
const tor=(R=1,r=.1,n=6,m=18,arc=TAU)=>K("to"+[R,r,n,m,arc.toFixed(2)],()=>new T.TorusGeometry(R,r,n,m,arc));
const disc=(n=24)=>K("di"+n,()=>new T.CircleGeometry(1,n).rotateX(-PI/2));
const pl=()=>K("pl",()=>new T.PlaneGeometry(1,1));
const lathe=(name,pts,n=14)=>K("la"+name+n,()=>{let a=0;for(let i=1;i<pts.length;i++)a+=(pts[i][0]+pts[i-1][0])*(pts[i][1]-pts[i-1][1]);const q=a<0?pts.slice().reverse():pts;return new T.LatheGeometry(q.map(p=>new T.Vector2(max(.0001,p[0]),p[1])),n)});
/* jittered stone, flat shaded; five shapes */
const rock=(i=0)=>K("rk"+(i%=5),()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=.74+.5*hash(Math.round(x*40)+i*91,Math.round(y*40)*7+Math.round(z*40)*13);p.setXYZ(k,x*f,y*f*.9,z*f)}g.computeVertexNormals();return g});
/* crystal / icicle: a faceted spike standing on 0 */
const spike=(n=5)=>K("sk"+n,()=>{const g=new T.CylinderGeometry(.0,.32,1,n,3).toNonIndexed(),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)+.5,w=y<.2?1.0:y<.5?1.15:y<.9?1.0:0;p.setX(k,p.getX(k)*(y<.99?w:1)+y*y*.12);p.setY(k,y)}g.computeVertexNormals();return g});
/* tapered tube along points: roots, branches, ropes, horns */
function tube(pts,r0,r1,o={}){const n=o.n||12,m=o.m||6,cv=new T.CatmullRomCurve3(pts.map(p=>v3(...p)),!!o.closed),fr=cv.computeFrenetFrames(n,!!o.closed),P=[],N=[],I=[],a=v3(0,0,0),q=v3(0,0,0);
  for(let i=0;i<=n;i++){const t=i/n;cv.getPointAt(t,a);let r=o.rf?o.rf(t):lerp(r0,r1,Math.pow(t,o.pow||1));if(o.bump)r*=1+o.bump*(vn(i*.9,pts.length*7.1,o.seed||0)-.5)*2;
    for(let j=0;j<m;j++){const w=j/m*TAU+(o.twist||0)*t;q.copy(fr.normals[i]).multiplyScalar(cos(w)).addScaledVector(fr.binormals[i],sin(w));const f=o.ridge?1+o.ridge*((j%2)-.5):1;P.push(a.x+q.x*r*f,a.y+q.y*r*f,a.z+q.z*r*f);N.push(q.x,q.y,q.z)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=(j+1)%m,A=i*m+j,B=i*m+k,C=(i+1)*m+j,D=(i+1)*m+k;I.push(A,B,C,B,D,C)}
  for(const e of[0,n]){const c=P.length/3;cv.getPointAt(e/n,a);cv.getTangentAt(e/n,q);const s=e?1:-1;P.push(a.x,a.y,a.z);N.push(q.x*s,q.y*s,q.z*s);for(let j=0;j<m;j++){const A=e*m+j,B=e*m+(j+1)%m;e?I.push(c,A,B):I.push(c,B,A)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}
/* pointed or round arch panel, front face at +z; hole width iw, springing height sh, wall W x H */
const arch=(W,H,iw,sh,dp=.5,pointed=1)=>K("ar"+[W,H,iw,sh,dp,pointed],()=>{const s=new T.Shape();s.moveTo(-W/2,0);s.lineTo(-iw/2,0);s.lineTo(-iw/2,sh);if(pointed){s.quadraticCurveTo(-iw/2,sh+iw*.62,0,sh+iw*.95);s.quadraticCurveTo(iw/2,sh+iw*.62,iw/2,sh)}else s.absarc(0,sh,iw/2,PI,0,true);s.lineTo(iw/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(-W/2,H);const g=new T.ExtrudeGeometry(s,{depth:dp,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1,curveSegments:7});g.translate(0,0,-dp/2);return g});
const archTop=(iw,sh,pointed=1)=>{const a=[];const n=12;for(let i=0;i<=n;i++){const t=i/n;if(pointed){const u=t<.5?t*2:2-t*2,e=t<.5?-1:1;const x=(1-u)*(1-u)*iw/2+2*u*(1-u)*iw/2,y=(1-u)*(1-u)*sh+2*u*(1-u)*(sh+iw*.62)+u*u*(sh+iw*.95);a.push([x*e,y,0])}else a.push([-cos(t*PI)*iw/2,sh+sin(t*PI)*iw/2,0])}return a};

/* ---------------------------------------------------------------- builder: collects parts, makes few meshes */
const _M=new T.Matrix4(),_N=new T.Matrix3(),_Q=new T.Quaternion(),_E=new T.Euler(),_P=v3(0,0,0),_S=v3(1,1,1),_V=v3(0,0,0),_C=new T.Color();
function mergeList(list){
  let n=0;for(const p of list){const g=p.g;n+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),G=new Float32Array(n),W=new Float32Array(n*4);let k=0;
  for(const p of list){const g=p.g,ix=g.index?g.index.array:null,pa=g.attributes.position.array,na=g.attributes.normal.array,c=ix?ix.length:pa.length/3,m=p.m.elements,flip=p.m.determinant()<0;_N.getNormalMatrix(p.m);const q=_N.elements,k0=k;let y0=1e9,y1=-1e9;
    for(let i=0;i<c;i++){let e=i;if(flip)e=i-i%3+[0,2,1][i%3];const j=(ix?ix[e]:e)*3,x=pa[j],y=pa[j+1],z=pa[j+2],a=na[j],b=na[j+1],d=na[j+2],t=k*3;const Y=m[1]*x+m[5]*y+m[9]*z+m[13];P[t]=m[0]*x+m[4]*y+m[8]*z+m[12];P[t+1]=Y;P[t+2]=m[2]*x+m[6]*y+m[10]*z+m[14];if(Y<y0)y0=Y;if(Y>y1)y1=Y;
      let X=q[0]*a+q[3]*b+q[6]*d,Z=q[2]*a+q[5]*b+q[8]*d,R=q[1]*a+q[4]*b+q[7]*d;const l=1/(hyp(X,R,Z)||1);N[t]=X*l;N[t+1]=R*l;N[t+2]=Z*l;G[k]=p.glow;if(p.sw){const w=k*4;W[w]=p.sw[0];W[w+1]=p.sw[1];W[w+2]=p.sw[2];W[w+3]=p.sw[3]}k++}
    const h=max(.001,y1-y0),gr=p.grad;for(let i=k0;i<k;i++){const f=1-gr*(1-(P[i*3+1]-y0)/h);C[i*3]=p.c[0]*f;C[i*3+1]=p.c[1]*f;C[i*3+2]=p.c[2]*f}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setAttribute("color",new T.BufferAttribute(C,3));g.setAttribute("glow",new T.BufferAttribute(G,1));g.setAttribute("sw",new T.BufferAttribute(W,4));return g;
}
/* geometries used by instanced scatter; colours multiply the instance colour */
const IG={};
const instGeo=k=>K("inst:"+k,()=>{const B=new Builder(NB.rng(5));IG[k](B);const g=mergeList(B.parts);g.userData.shared=true;return g});
class Builder{
  constructor(rnd){this.rnd=rnd;this.parts=[];this.soft=[];this.dbl=[];this.quads=[];this.inst={};this.lights=[];this.m=new T.Matrix4();this.stack=[];this.swp=null;this.jit=.09}
  /* o: r rotation, s scale, glow, grad, ink:false, dbl:true (two sided cloth), j colour jitter */
  a(g,c,x=0,y=0,z=0,o={}){const r=o.r||[0,0,0],s=o.s===undefined?1:o.s;_Q.setFromEuler(_E.set(r[0],r[1],r[2]));_P.set(x,y,z);if(typeof s==="number")_S.set(s,s,s);else _S.set(s[0],s[1],s[2]);_M.compose(_P,_Q,_S);const m=new T.Matrix4().multiplyMatrices(this.m,_M);
    _C.set(c);const j=o.j??this.jit,q=this.rnd,f=1+(q()-.5)*2*j,h=(q()-.5)*j*.6;const p={g,m,c:[max(0,_C.r*(f+h)),max(0,_C.g*f),max(0,_C.b*(f-h))],glow:o.glow||0,grad:o.grad??(o.glow>0?0:.34),sw:this.swp};(o.dbl?this.dbl:o.ink===false?this.soft:this.parts).push(p);return this}
  g(x,y,z,ry,s,f){this.stack.push(this.m.clone());_Q.setFromEuler(_E.set(0,ry,0));if(typeof s==="number")_S.set(s,s,s);else _S.set(...s);_M.compose(_P.set(x,y,z),_Q,_S);this.m.multiply(_M);f(this);this.m.copy(this.stack.pop());return this}
  tilt(rx,ry,rz,f){this.stack.push(this.m.clone());this.m.multiply(_M.makeRotationFromEuler(_E.set(rx,ry,rz)));f(this);this.m.copy(this.stack.pop());return this}
  w(x,y,z){_V.set(x,y,z).applyMatrix4(this.m);return[_V.x,_V.y,_V.z]}
  sway(amp,x,y,z,f){const o=this.swp;this.swp=[...this.w(x,y,z),amp];f(this);this.swp=o;return this}
  i(k,x,y,z,o={}){const L=this.inst[k]=this.inst[k]||[];const r=o.r||[0,this.rnd()*TAU,0],s=o.s===undefined?1:o.s;_Q.setFromEuler(_E.set(r[0],r[1],r[2]));if(typeof s==="number")_S.set(s,s,s);else _S.set(s[0],s[1],s[2]);_M.compose(_P.set(x,y,z),_Q,_S);const f=1+(this.rnd()-.5)*.3;const c=lin(o.c||"#ffffff");c.multiplyScalar(f);L.push({m:new T.Matrix4().multiplyMatrices(this.m,_M),c});return this}
  q(kind,x,y,z,sx,sy,col,a,ang=0){const w=this.w(x,y,z),c=lin(col);this.quads.push([w[0],w[1],w[2],sx,sy,ang,kind,c.r,c.g,c.b,a]);return this}
  halo(x,y,z,s,col,a=.35){return this.q(0,x,y,z,s,s,col,a)}
  flame(x,y,z,s,col="#ff9a3c",a=2.2){this.q(1,x,y,z,s*.8,s*1.6,col,a);return this}
  shaft(x,y,z,w,h,col,a=.1,tilt=.4){return this.q(2,x,y,z,w,h,col,a,tilt)}
  pool(x,z,sx,sz,col,a=.3,ang=0,y=.025){return this.q(3,x,y,z,sx,sz,col,a,ang)}
  mist(x,y,z,sx,sz,col,a=.3){return this.q(4,x,y,z,sx,sz,col,a,this.rnd()*TAU)}
  scroll(x,y,z,w,col,a=.6,h=w*.5){return this.q(6,x,y,z,w,h,col,a)}
  smoke(x,y,z,s,h,col,a=.35){return this.q(5,x,y,z,s,h,col,a)}
  light(x,y,z,col,r=6,p=1.6,fl=.18){const w=this.w(x,y,z);this.lights.push({x:w[0],y:w[1],z:w[2],c:lin(col),r,p,fl,ph:this.rnd()*50});return this}
  /* parent the finished meshes */
  mesh(root,o={}){
    const add=(l,mat,ink)=>{if(!l.length)return null;const m=new T.Mesh(mergeList(l),mat);m.castShadow=o.cast!==false;m.receiveShadow=true;root.add(m);if(ink){const h=new T.Mesh(m.geometry,inkMat());h.userData.ink=true;h.userData.shared=true;h.frustumCulled=false;m.frustumCulled=false;m.add(h)}return m};
    add(this.parts,env(),o.ink!==false);const s=add(this.soft,env(),false);if(s&&!o.softCast)s.castShadow=false;add(this.dbl,envD(),false);
    for(const k in this.inst){const L=this.inst[k],g=instGeo(k),m=new T.InstancedMesh(g,IG[k].dbl?envD():env(),L.length);L.forEach((q,i)=>{m.setMatrixAt(i,q.m);m.setColorAt(i,q.c)});m.castShadow=!!IG[k].cast;m.receiveShadow=true;m.frustumCulled=false;m.userData.shared=true;root.add(m);(root.userData.inst=root.userData.inst||[]).push(m)}
    if(this.quads.length)root.add(quadMesh(this.quads));return this}
}
function quadMesh(L){
  const g=new T.InstancedBufferGeometry(),b=pl();g.setAttribute("position",b.attributes.position.clone());g.setAttribute("uv",b.attributes.uv.clone());g.setIndex(b.index.clone());
  /* far things first: flat pools and mist, then shafts, smoke, flames, halos */
  const ord=[5,4,1,0,0,2,1];L.sort((a,b)=>ord[a[6]]-ord[b[6]]||a[2]-b[2]);const n=L.length,P=new Float32Array(n*4),S=new Float32Array(n*4),C=new Float32Array(n*4);
  L.forEach((q,i)=>{P.set([q[0],q[1],q[2],0],i*4);S.set([q[3],q[4],q[5],q[6]],i*4);C.set([q[7],q[8],q[9],q[10]],i*4)});
  g.setAttribute("aP",new T.InstancedBufferAttribute(P,4));g.setAttribute("aS",new T.InstancedBufferAttribute(S,4));g.setAttribute("aC",new T.InstancedBufferAttribute(C,4));g.instanceCount=n;const m=new T.Mesh(g,quadMat());m.frustumCulled=false;m.renderOrder=3;return m;
}
function moteMesh(slot,kind,n,o,room){
  const g=new T.InstancedBufferGeometry(),b=pl(),R=new Float32Array(n*4),r=NB.rng(kind*7+3);for(let i=0;i<n*4;i++)R[i]=r();g.setAttribute("position",b.attributes.position.clone());g.setAttribute("uv",b.attributes.uv.clone());g.setIndex(b.index.clone());g.setAttribute("aR",new T.InstancedBufferAttribute(R,4));g.instanceCount=n;
  const m=moteMat(slot),u=m.uniforms;u.uK.value=kind;u.uBox.value.set(...(o.box||[room.w+10,9,room.d+10]));u.uSz.value=o.size||.1;u.uC1.value.set(o.c1||"#fff");u.uC2.value.set(o.c2||o.c1||"#fff");u.uLow.value=o.low??-1;const s=new T.Mesh(g,m);s.frustumCulled=false;s.renderOrder=4;if(o.at)s.position.set(...o.at);return s;
}

/* ---------------------------------------------------------------- floor painter: works in world units on two canvases */
const pick=(q,a)=>a[q()*a.length|0];
const rgb=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const css=(c,a=1)=>`rgba(${clamp(c[0],0,255)|0},${clamp(c[1],0,255)|0},${clamp(c[2],0,255)|0},${a})`;
const tone=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
let cvA,cvB,cvS;const canvas=()=>document.createElement("canvas");
class Painter{
  constructor(r){this.r=r;this.rnd=r.rnd;this.X=r.w/2+3.2;this.Z0=-r.d/2-4.2;this.Z1=r.d/2+2.6;const W=2048,s=this.s=W/(this.X*2),H=Math.round((this.Z1-this.Z0)*s);cvA=cvA||canvas();cvB=cvB||canvas();cvA.width=W;cvA.height=H;cvB.width=W/4;cvB.height=Math.round(H/4);
    this.c=cvA.getContext("2d");this.k=cvB.getContext("2d");this.c.setTransform(s,0,0,s,this.X*s,-this.Z0*s);const q=s/4;this.k.setTransform(q,0,0,q,this.X*q,-this.Z0*q);this.k.fillStyle="#000";this.k.fillRect(-99,-99,198,198);this.k.globalCompositeOperation="lighter";this.c.lineCap=this.c.lineJoin=this.k.lineCap=this.k.lineJoin="round";this.hx=-.05;this.hz=-.035}
  base(c){this.c.fillStyle=css(c);this.c.fillRect(-99,-99,198,198)}
  dab(x,z,l,w,a,c,al){const g=this.c;g.fillStyle=css(c,al);g.beginPath();g.ellipse(x,z,l,w,a,0,TAU);g.fill()}
  blob(x,z,rad,c,al,sq=1,ang=0){const g=this.c;g.save();g.translate(x,z);g.rotate(ang);g.scale(1,sq);const q=g.createRadialGradient(0,0,0,0,0,rad);q.addColorStop(0,css(c,al));q.addColorStop(.55,css(c,al*.55));q.addColorStop(1,css(c,0));g.fillStyle=q;g.fillRect(-rad,-rad,rad*2,rad*2);g.restore()}
  /* scattered strokes; where(x,z) gives 0..1 density, dir(x,z) the stroke angle */
  dabs(n,cols,o={}){const q=this.rnd,X=this.X,Z0=this.Z0,Z1=this.Z1;for(let i=0;i<n;i++){const x=(q()*2-1)*X,z=lerp(Z0,Z1,q());if(o.where&&o.where(x,z)<q())continue;const c=cols[q()*cols.length|0],l=lerp(o.l0||.15,o.l1||.5,q());this.dab(x,z,l,l*lerp(o.t0||.2,o.t1||.5,q()),o.dir?o.dir(x,z)+(q()-.5)*.8:q()*PI,tone(c,.85+q()*.3),lerp(o.a0||.1,o.a1||.35,q()))}}
  path(p,close=true,g=this.c){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath()}
  line(p,w,c,al=1){this.path(p,false);const g=this.c;g.strokeStyle=css(c,al);g.lineWidth=w;g.stroke()}
  ring(x,z,rad,w,c,al=1,a0=0,a1=TAU){const g=this.c;g.beginPath();g.arc(x,z,rad,a0,a1);g.strokeStyle=css(c,al);g.lineWidth=w;g.stroke()}
  /* one hewn stone: body, strokes, lit and shaded edges, now and then a crack */
  stone(p,c,o={}){const g=this.c,q=this.rnd;let cx=0,cz=0;for(const a of p){cx+=a[0];cz+=a[1]}cx/=p.length;cz/=p.length;const rad=hyp(p[0][0]-cx,p[0][1]-cz);
    this.path(p);g.fillStyle=g.strokeStyle=css(c);g.lineWidth=.09;g.fill();g.stroke();
    for(let i=0;i<(o.n??4);i++){const a=q()*TAU,e=q()*rad*.5;this.dab(cx+cos(a)*e,cz+sin(a)*e*.8,rad*(.18+q()*.3),rad*(.06+q()*.14),-.5+q()*.8,tone(c,q()<.5?1.22:.76),.10+q()*.16)}
    const hl=tone(mixc(c,[235,240,225],.25),1.15),sh=tone(c,.42),n=p.length;g.lineWidth=o.e||.055;
    for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],nx=(b[1]-a[1]),nz=-(b[0]-a[0]),l=hyp(nx,nz)||1,d=(nx/l*this.hx+nz/l*this.hz)/.061*(o.cw||1);g.strokeStyle=d>0?css(hl,.42*d):css(sh,.6*-d);g.beginPath();g.moveTo(lerp(a[0],cx,.05),lerp(a[1],cz,.05));g.lineTo(lerp(b[0],cx,.05),lerp(b[1],cz,.05));g.stroke()}
    if(o.ink!==0){const ic=o.inkc||tone(c,.22);for(let i=0;i<n;i++){if(q()<.10)continue;const a=p[i],b=p[(i+1)%n],t0=q()*.10,t1=1-q()*.12,j=.05;this.brush([[lerp(a[0],b[0],t0)+(q()-.5)*j,lerp(a[1],b[1],t0)+(q()-.5)*j],[lerp(a[0],b[0],.5)+(q()-.5)*j,lerp(a[1],b[1],.5)+(q()-.5)*j],[lerp(a[0],b[0],t1)+(q()-.5)*j,lerp(a[1],b[1],t1)+(q()-.5)*j]],(o.iw||.075)*(.6+q()*.9),ic,o.ia??.55)}}
    if(q()<(o.crack??.13)){const a=q()*TAU;let x=cx+cos(a)*rad*.8,z=cz+sin(a)*rad*.7;const l=[[x,z]];for(let i=0;i<4;i++){x-=cos(a)*rad*.38+(q()-.5)*.25;z-=sin(a)*rad*.33+(q()-.5)*.25;l.push([x,z])}this.line(l,.035,sh,.85);this.line(l.map(e=>[e[0]+.03,e[1]+.03]),.02,hl,.35)}}
  /* paving in rows, running bond, slightly crooked. o: h,w ranges, cols, where, ang, gap */
  pave(o){const g=this.c,q=this.rnd,R=hyp(this.X,this.Z1-this.Z0);g.save();if(o.ang)g.rotate(o.ang);const X=o.ang?R:this.X+1,Z0=o.ang?-R:this.Z0-.5,Z1=o.ang?R:this.Z1+.5,ca=cos(o.ang||0),sa=sin(o.ang||0),G=o.gap||.05,J=o.jit??.07;
    for(let z=Z0;z<Z1;){const h=lerp(o.h[0],o.h[1],q());let x=o.grid?-Math.ceil(X/o.w[0])*o.w[0]:-X-q()*o.w[1];while(x<X){const w=lerp(o.w[0],o.w[1],q()),cx=x+w/2,cz=z+h/2,wx=cx*ca-cz*sa,wz=cx*sa+cz*ca,j=()=>(q()-.5)*J*2;if(abs(wx)<this.X+1&&wz>this.Z0-1&&wz<this.Z1+1&&(!o.where||o.where(wx,wz))){const n=fbm(wx*.16+7,wz*.16+3,this.r.sd),c=mixc(o.cols[q()*o.cols.length|0],o.cols[min(o.cols.length-1,n*o.cols.length|0)],.6);this.stone([[x+G+j(),z+G+j()],[x+w-G+j(),z+G+j()],[x+w-G+j(),z+h-G+j()],[x+G+j(),z+h-G+j()]],tone(c,.8+n*.42),o)}x+=w}z+=h}g.restore()}
  /* ring paving around a centre */
  rings(cx,cz,r0,r1,o){const q=this.rnd;let rad=r0;while(rad<r1-.1){const h=min(lerp(o.h[0],o.h[1],q()),r1-rad),n=max(5,Math.round((rad+h/2)*TAU/lerp(o.w[0],o.w[1],q()))),a0=q()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU,b=a0+(i+1)/n*TAU-.035/max(.5,rad)*2,m=(a+b)/2;const wx=cx+cos(m)*rad,wz=cz+sin(m)*rad;if(o.where&&!o.where(wx,wz))continue;const nn=fbm(wx*.16+7,wz*.16+3,this.r.sd),c=o.cols[(q()*o.cols.length)|0],ri=rad+.04,ro=rad+h-.04,p=[];const K=max(1,Math.ceil((b-a)*ro/1.2));for(let k=0;k<=K;k++)p.push([cx+cos(lerp(a,b,k/K))*ro,cz+sin(lerp(a,b,k/K))*ro]);for(let k=K;k>=0;k--)p.push([cx+cos(lerp(a,b,k/K))*ri,cz+sin(lerp(a,b,k/K))*ri]);this.stone(p,tone(c,.82+nn*.4),Object.assign({cw:1},o))}rad+=h}}
  /* one stroke of a loaded brush: swells in the middle, thins to the ends, drawn as a single shape */
  brush(p,w,c,al=1,o={}){const n=p.length,g=this.c,L=[],R=[],q=this.rnd;if(n<2)return;for(let i=0;i<n;i++){const a=p[max(0,i-1)],b=p[min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz)||1,t=i/(n-1),e=w*.5*(o.even?1:(o.tip??.25)+(1-(o.tip??.25))*Math.pow(sin(PI*clamp(t*(o.head?1.25:1),0,1)),.6))*(.86+q()*.28);L.push([p[i][0]-dz/l*e,p[i][1]+dx/l*e]);R.push([p[i][0]+dz/l*e,p[i][1]-dx/l*e])}this.path(L.concat(R.reverse()));g.fillStyle=css(c,al);g.fill();
    if(o.dry)for(let k=0;k<o.dry;k++){const f=(q()-.5)*.8,a=q()*.5,b=.55+q()*.45;const s=[];for(let i=Math.floor(a*(n-1));i<=b*(n-1);i++){const u=L[i],v=R[n-1-i];s.push([lerp(u[0],v[0],.5+f),lerp(u[1],v[1],.5+f)])}if(s.length>1)this.line(s,w*.05,tone(c,q()<.5?1.6:.6),al*.5)}}
  /* smooth a few points into a curve */
  spl(p,n=20){const c=new T.CatmullRomCurve3(p.map(q=>v3(q[0],0,q[1])));return c.getPoints(n).map(q=>[q.x,q.z])}
  curl(x,z,r,a0,dir,tn=1.35){const p=[];for(let i=0;i<=26;i++){const t=i/26,a=a0+dir*t*tn*TAU,e=r*(1-t*.86);p.push([x+cos(a)*e,z+sin(a)*e])}return p}
  /* cloud scroll: three curls riding on two long strokes */
  cloud(x,z,s,ang,c,al=.6,fill,fa=.5){const ca=cos(ang),sa=sin(ang),at=p=>p.map(q=>[x+(q[0]*ca-q[1]*sa)*s,z+(q[0]*sa+q[1]*ca)*s]),L=[[-.55,.06,.32,1],[.62,.10,.27,-1],[.04,-.18,.43,1]];
    for(const[a,b,r,d]of L){if(fill){const o=at([[a,b]])[0],g=this.c;g.fillStyle=css(fill,fa);g.beginPath();g.arc(o[0],o[1],r*s,0,TAU);g.fill()}this.brush(at(this.curl(a,b,r,d>0?PI*.86:PI*.14,d,1.5)),.075*s,c,al,{tip:.35})}
    this.brush(at([[-1.25,.40],[-.7,.33],[0,.30],[.7,.36],[1.5,.30]]),.085*s,c,al);this.brush(at([[-.6,.48],[.1,.44],[1.0,.52]]),.055*s,c,al*.8)}
  /* open lotus seen from above; R outer radius */
  lotus(x,z,R,cs,o={}){const g=this.c,q=this.rnd,n=o.n||8,rows=o.rows||[[1,0],[.74,.5],[.46,0]];rows.forEach(([k,of],j)=>{const c=cs[j%cs.length];for(let i=0;i<n;i++){const a=(i+of)/n*TAU+(o.rot||0),r=R*k,w=r*PI/n*1.12,ca=cos(a),sa=sin(a),P=(u,v)=>[x+ca*u-sa*v,z+sa*u+ca*v],A=P(r*.12,0),B1=P(r*.45,w),C1=P(r*.86,w*.62),T0=P(r,0),B2=P(r*.45,-w),C2=P(r*.86,-w*.62);
      const path=()=>{g.beginPath();g.moveTo(...A);g.bezierCurveTo(...B1,...C1,...T0);g.bezierCurveTo(...C2,...B2,...A);g.closePath()};path();g.fillStyle=css(tone(c,.88+q()*.24),o.al??.9);g.fill();g.strokeStyle=css(o.line||[230,196,110],o.la??.7);g.lineWidth=o.lw||.06;g.stroke();for(const f of[-.35,0,.35]){this.brush([P(r*.3,f*w*.5),P(r*.6,f*w*.75),P(r*.82,f*w*.4)],.04*Math.sqrt(R/3),tone(c,.62),.45)}}});g.beginPath();g.arc(x,z,R*.15,0,TAU);g.fillStyle=css(o.heart||[226,186,92],o.al??.9);g.fill();for(let i=0;i<7;i++){const a=i/7*TAU;this.dab(x+cos(a)*R*.085,z+sin(a)*R*.085,R*.02,R*.02,0,[90,60,30],.8)}}
  /* fish scales around a centre, outer rows first so that inner rows lap over them */
  scales(x,z,r0,r1,s,cs,o={}){const g=this.c,q=this.rnd;let k=0;for(let r=r1;r>r0;r-=s*.62,k++){const n=max(6,Math.round(r*TAU/(s*1.5)));for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU,X=x+cos(a)*r,Z=z+sin(a)*r,c=tone(pick(q,cs),.84+q()*.3);g.beginPath();g.arc(X,Z,s*.82,0,TAU);g.fillStyle=css(c);g.fill();g.strokeStyle=css(o.line||[200,170,100],o.la??.5);g.lineWidth=.05;g.stroke();g.beginPath();g.arc(X,Z,s*.5,a-1.1,a+1.1);g.strokeStyle=css(tone(c,1.35),.35);g.lineWidth=.05;g.stroke()}}}
  /* old planks; ang 0 lays them along x */
  planks(o){const g=this.c,q=this.rnd,X=o.x0??-this.X-1,X1=o.x1??this.X+1,Z0=o.z0??this.Z0-.5,Z1=o.z1??this.Z1+.5,v=o.vert;const A=v?Z0:X,B=v?Z1:X1,C=v?X:Z0,D=v?X1:Z1,pt=(a,b)=>v?[b,a]:[a,b];
    for(let b=C;b<D-.05;){const h=min(lerp(o.h[0],o.h[1],q()),D-b);let a=A-q()*2;while(a<B){const w=lerp(o.w[0],o.w[1],q()),a0=max(A,a),a1=min(B,a+w);if(a1-a0>.1&&(!o.where||o.where(...pt((a0+a1)/2,b+h/2)))){const n=fbm(a0*.2+4,b*.4,this.r.sd),c=tone(pick(q,o.cols),.8+n*.42),j=()=>(q()-.5)*.05,G=.035;this.path([pt(a0+G+j(),b+G+j()),pt(a1-G+j(),b+G+j()),pt(a1-G+j(),b+h-G+j()),pt(a0+G+j(),b+h-G+j())]);g.fillStyle=css(c);g.fill();
      for(let i=0;i<5;i++){const y=b+h*(.12+q()*.76),s=lerp(a0,a1,q()*.6),l=.4+q()*1.8;this.brush([pt(s,y),pt(min(a1,s+l*.5),y+(q()-.5)*.06),pt(min(a1,s+l),y)],.03+q()*.04,tone(c,q()<.6?.6:1.35),.45)}this.brush([pt(a0+.05,b+h-.03),pt((a0+a1)/2,b+h-.03+j()),pt(a1-.05,b+h-.03)],.09,tone(c,.25),.75);this.line([pt(a0+.08,b+.07),pt(a1-.08,b+.07)],.03,tone(c,1.5),.35);for(const e of[a0+.18,a1-.18])for(const f of[.28,.72])this.dab(...pt(e,b+h*f),.035,.035,0,tone(c,.3),.9)}a+=w}b+=h}}
  /* mask painting */
  dry(x,z,rad){const g=this.k;g.save();g.globalCompositeOperation="source-over";g.fillStyle="#000";g.beginPath();g.arc(x,z,rad,0,TAU);g.fill();g.restore()}
  wet(x,z,rad,al=.8,sq=.7,ang=0){this.mk(x,z,rad,al,sq,ang,"255,0,0")}
  hot(x,z,rad,al=.5,sq=1){this.mk(x,z,rad,al,sq,0,"0,255,0")}
  frost(x,z,rad,al=.7,sq=.8){this.mk(x,z,rad,al,sq,0,"0,0,255")}
  mk(x,z,rad,al,sq,ang,c){const g=this.k;g.save();g.translate(x,z);g.rotate(ang);g.scale(1,sq);const q=g.createRadialGradient(0,0,0,0,0,rad);q.addColorStop(0,`rgba(${c},${al})`);q.addColorStop(.6,`rgba(${c},${al*.75})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(-rad,-rad,rad*2,rad*2);g.restore()}
  hotLine(p,w,al=1){const g=this.k;this.path(p,false,g);g.strokeStyle=`rgba(0,255,0,${al*.3})`;g.lineWidth=w*3.2;g.stroke();g.strokeStyle=`rgba(0,255,0,${al})`;g.lineWidth=w;g.stroke()}
  /* branching crack; hot cracks also glow */
  crack(x,z,a,l,w,c,hot=0,dep=2){const q=this.rnd,p=[[x,z]];let n=Math.ceil(l/.45);for(let i=0;i<n;i++){a+=(q()-.5)*.9;x+=cos(a)*.45;z+=sin(a)*.45;p.push([x,z]);if(dep&&q()<.22)this.crack(x,z,a+(q()<.5?-1:1)*(.5+q()*.6),l*.45,w*.6,c,hot*.8,dep-1)}for(let i=1;i<p.length;i++){const k=1-i/p.length*.75;this.line([p[i-1],p[i]],w*k,c,.9)}if(hot)this.hotLine(p,w*.75,hot)}
  finish(){const t=new T.CanvasTexture(cvA);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.CanvasTexture(cvB);return[t,m]}
}

/* ---------------------------------------------------------------- floor shapes */
/* corner list -> closed outline with small steps, pushed outwards by noise so it never cuts into the room */
function rough(pts,step=1,amp=.35,seed=0){const out=[],n=pts.length;let ar=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}const sg=ar>0?1:-1;
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz),k=max(1,Math.round(l/step)),nx=dz/l*sg,nz=-dx/l*sg;for(let j=0;j<k;j++){const t=j/k,x=a[0]+dx*t,z=a[1]+dz*t,f=amp*(j?fbm(x*.7+seed,z*.7+3,seed)*1.3-.1:.2);out.push([x+nx*f,z+nz*f])}}return out}
const rectPts=(w,d,m,cut=[0,0,0,0])=>{const l=-w/2-m[0],r=w/2+m[1],f=-d/2-m[2],n=d/2+m[3],p=[],C=(x,z,sx,sz,c)=>{if(!c)p.push([x,z]);else{const[a,b]=typeof c==="number"?[c,c]:c;if(sx*sz>0)p.push([x,z+sz*b],[x+sx*a,z+sz*b],[x+sx*a,z]);else p.push([x+sx*a,z],[x+sx*a,z+sz*b],[x,z+sz*b])}};
  C(l,f,1,1,cut[0]&&[(cut[0][0]||cut[0])+m[0],(cut[0][1]||cut[0])+m[2]]);C(r,f,-1,1,cut[1]&&[(cut[1][0]||cut[1])+m[1],(cut[1][1]||cut[1])+m[2]]);C(r,n,-1,-1,cut[3]&&[(cut[3][0]||cut[3])+m[1],(cut[3][1]||cut[3])+m[3]]);C(l,n,1,-1,cut[2]&&[(cut[2][0]||cut[2])+m[0],(cut[2][1]||cut[2])+m[3]]);return p};
/* cut corners out of the floor and block exactly the same area. c: [far left, far right, near left, near right], each 0 or [w,d] */
function cutCorners(r,m,c,amp=.4){r.outline=rough(rectPts(r.w,r.d,m,c),1.1,amp,r.sd);c.forEach((k,i)=>{if(k)r.ob({x:(i%2?1:-1)*(r.w/2-k[0]/2+.5),z:(i>1?1:-1)*(r.d/2-k[1]/2+.5),hw:k[0]/2+.35,hd:k[1]/2+.35,low:true,void:1})})}
const ellPts=(rx,rz,n=40,cx=0,cz=0,pw=2)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=cos(a),s=sin(a);return[cx+Math.sign(c)*Math.pow(abs(c),2/pw)*rx,cz+Math.sign(s)*Math.pow(abs(s),2/pw)*rz]});
const inside=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
/* walk along a polygon */
function along(p,step,f){const n=p.length;let k=0,carry=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=hyp(b[0]-a[0],b[1]-a[1]);while(carry<l){const t=carry/l;f(lerp(a[0],b[0],t),lerp(a[1],b[1],t),Math.atan2(-(b[1]-a[1]),b[0]-a[0]),k++);carry+=typeof step==="function"?step():step}carry-=l}}
/* cliff below an outline */
function skirtGeo(p,h,o={}){const rows=[[0,0],[-.12,.06],[-.5,-.05],[-1.1,.12],[-h*.5,-.1],[-h,o.out??.35]],n=p.length,P=[];let ar=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}const sg=(ar>0?1:-1)*(o.hole?-1:1);
  const nr=p.map((_,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],x=(b[1]-a[1])*sg,z=-(b[0]-a[0])*sg,l=hyp(x,z)||1;return[x/l,z/l]});
  const at=(i,k)=>{i%=n;const r=rows[k],j=k?(vn(i*.8,k*1.7,5)-.5)*(k>2?.9:.25):0;return[p[i][0]+nr[i][0]*(r[1]+j),r[0]+(k>1?j*.3:0),p[i][1]+nr[i][1]*(r[1]+j)]};
  for(let i=0;i<n;i++)for(let k=0;k<rows.length-1;k++){const a=at(i,k),b=at(i+1,k),c=at(i,k+1),d=at(i+1,k+1);P.push(...a,...c,...b,...b,...c,...d)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
  /* make normals point outwards */
  const N=g.attributes.normal,Q=g.attributes.position;let dot=0;for(let i=0;i<n;i++){const k=i*(rows.length-1)*6+12;dot+=N.getX(k)*nr[i][0]+N.getZ(k)*nr[i][1]}if(dot<0){for(let i=0;i<Q.count;i+=3)for(const A of[Q.array])for(let j=0;j<3;j++){const t=A[(i+1)*3+j];A[(i+1)*3+j]=A[(i+2)*3+j];A[(i+2)*3+j]=t}g.computeVertexNormals()}
  return g}

/* ---------------------------------------------------------------- gates */
let _portal,_embl;
const portalMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{o:{value:0},c:{value:lin("#fff")},uT:U.uT,tNoise:U.tNoise,top:{value:new T.Vector2(1.2,1.5)}},vertexShader:"varying vec2 v;varying vec3 q;void main(){v=uv;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`uniform float o,uT;uniform vec3 c;uniform sampler2D tNoise;varying vec2 v;varying vec3 q;void main(){vec2 p=vec2(q.x,q.y-1.7);float a=atan(p.y,p.x),r=length(p*vec2(1.,.75));float n=texture2D(tNoise,vec2(a*.159*2.+uT*.03+r*.25,r*.22-uT*.07)).r,m=texture2D(tNoise,vec2(a*.159*3.-uT*.05,r*.35-uT*.12)).g;
   float w=smoothstep(.42,.74,n*.6+m*.5),e=smoothstep(.2,1.9,r);vec3 k=c*c*.35+c*(w*.9+e*.5)+vec3(1.)*smoothstep(.62,.8,m)*w*.5+c*exp(-r*r*2.)*.6;gl_FragColor=vec4(mix(vec3(.004,.006,.01),k*1.15,o),.97);}`});
const emblMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:null},o:{value:0},c:{value:lin("#fff")},uT:U.uT},vertexShader:"varying vec2 v;uniform float o,uT;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0.,sin(uT*1.6)*.07,0.,1.);m.xy+=(uv-.5)*1.75*(.3+.7*o);m.z+=.5;gl_Position=projectionMatrix*m;}",
  fragmentShader:`uniform sampler2D t;uniform float o,uT;uniform vec3 c;varying vec2 v;void main(){vec2 p=(v-.5)*2.;float r=length(p);vec4 i=texture2D(t,(p/.76)*.5+.5);float disc=smoothstep(.74,.70,r);vec3 k=mix(c*c*.10,i.rgb*1.35,i.a)*disc;float a=atan(p.y,p.x);float ring=smoothstep(.70,.735,r)*smoothstep(.83,.80,r);float tick=smoothstep(.2,.6,sin(a*9.+uT*.5));k+=(c*1.7+.25)*ring*(.55+.6*tick);float gl=max(0.,1.-abs(r-.8)/.2);k+=c*gl*gl*.35;float A=max(disc*.96,ring);gl_FragColor=vec4(k*o,max(A,gl*gl*.0)*o);}`,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
function gate(r,i,x,root){
  const z=-r.d/2-.55,g={x,z,open:0,target:0,seed:i},R=r.region,grp=new T.Group();grp.position.set(x,0,z);root.add(grp);g.grp=grp;
  const pts=GATE[R].shape,sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
  g.portal=new T.Mesh(new T.ShapeGeometry(sh),portalMat());g.portal.position.z=-.28;g.portal.material.toneMapped=false;grp.add(g.portal);
  g.doors=[];const part=(f,px=0)=>{const B=new Builder(NB.rng(31+i)),h=new T.Group();f(B);h.position.x=px;B.mesh(h);for(const l of B.lights){l.x+=x+px;l.z+=z;l.p*=.8;r.extra.push(l)}grp.add(h);g.doors.push(h);return h};GATE[R].door(part,g);
  g.update=dt=>{if(g.open===g.target)return;g.open=min(1,g.open+dt/1.1);const k=smooth(0,1,g.open);GATE[R].move(g,k);g.portal.material.uniforms.o.value=smooth(.15,.9,g.open);if(g.em){g.em.material.uniforms.o.value=smooth(.45,1,g.open)}if(g.spill)for(const s of g.spill)s.material.opacity=smooth(.2,1,g.open)*s.userData.a;if(g.li)g.li.p=g.li.p0*smooth(.2,1,g.open)};
  return g;
}
let spillTex;
function spill(){if(spillTex)return spillTex;const c=canvas();c.width=128;c.height=256;const g=c.getContext("2d"),im=g.createImageData(128,256);for(let y=0;y<256;y++)for(let x=0;x<128;x++){const v=y/255,u=abs(x/127-.5)*2,w=.42+.58*v,a=smooth(1,.35,u/w)*Math.pow(1-v,1.35)*smooth(0,.03,v);const k=(y*128+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255*a;im.data[k+3]=255}g.putImageData(im,0,0);return spillTex=new T.CanvasTexture(c)}
function openGate(r,g,node){
  if(!g||g.target)return{};const ic=node&&node.icon,col=NB.SCHOOLS[ic&&ic.school]?NB.SCHOOLS[ic.school].c:node&&node.type==="boss"?"#ff6a4a":"#ffe08a";g.target=1;
  /* pale school colours would burn out in the bloom, so deepen them */
  const pc=g.portal.material.uniforms.c.value.set(col),hs={};pc.getHSL(hs);if(hs.l>.45)pc.setHSL(hs.h,min(1,hs.s*1.15),.45-(hs.l-.45)*.35);
  let cv=null;try{cv=NB.icons.get(ic||{glyph:"lantern",school:"radiant"},128)}catch(e){}
  if(cv){const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=emblMat();m.uniforms.t.value=t;m.uniforms.c.value.set(col);g.em=new T.Mesh(pl(),m);g.em.userData.shared=true;g.em.position.set(0,2.05,.55);g.em.renderOrder=8;g.em.frustumCulled=false;g.grp.add(g.em);g.tex=t}
  const mk=(w,l,z,a)=>{const m=new T.Mesh(pl(),new T.MeshBasicMaterial({map:spill(),color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.userData.shared=true;m.userData.a=a;m.rotation.x=-PI/2;m.scale.set(w,l,1);m.position.set(0,.03,z+l/2);m.renderOrder=2;g.grp.add(m);return m};
  g.spill=[mk(5,6.5,0,.85)];
  g.li=r.lights.find(l=>l.gate===g);if(!g.li){const L=r.gateL[r.gateN=(r.gateN||0)%r.gateL.length];r.gateN++;if(L){L.x=g.x;L.y=1.7;L.z=g.z+1.5;L.c.set(col);L.r=7;L.p0=2.4;g.li=L}}
  return{end(){}};
}

/* ---------------------------------------------------------------- room assembly */
const last={};
function assemble(node,def){
  texReady();const region=node.type==="hearth"?3:clamp(node.region|0,0,2),sd=(node.seed??(Math.random()*1e9|0))>>>0,rnd=NB.rng(sd+17),kit=Object.assign({},KIT[region],def.kit);
  const r={region,node,rnd,sd:sd%97,w:28,d:20,obstacles:[],ob(o){this.obstacles.push(o);return o},ao:[],holes:[],foam:[],extra:[],lights:[],gateL:[],paint:[],name:def.name,sub:def.sub,mood:Object.assign({},kit.mood,def.mood),tex:[]};
  const root=r.root=new T.Group(),B=new Builder(rnd);
  Object.assign(U.uVoidR.value,{x:kit.voidR[0],y:kit.voidR[1]});U.uVoid.value.set(kit.voidC);U.uTop.value.set(kit.top[0]);U.uTopA.value=kit.top[1];U.uSky.value.set(kit.sky);U.uRim.value.set(kit.rim);U.uWind.value=kit.wind;U.uFogC.value.set(r.mood.bg);U.uFogR.value.set(r.mood.fogNear||26,r.mood.fogFar||60);FU.uGlow.value.set(kit.hot);FU.uWet.value.set(kit.wet);
  def.size&&([r.w,r.d]=def.size);
  r.exits=(def.exits||[-.3,0,.3]).map(k=>({x:k*r.w,z:-r.d/2+1,ang:0}));r.spawn={x:0,z:r.d/2-2.4};r.bossSpawn={x:0,z:-r.d/4};
  def.build(B,r);
  const O=r.outline||(r.outline=rough(rectPts(r.w,r.d,[.7,.7,2.2,.7]),1.1,.4,r.sd));kit.dress(B,r,def);
  /* floor */
  const sh=new T.Shape(O.map(p=>new T.Vector2(p[0],-p[1])));for(const h of r.holes)sh.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],-p[1]))));
  const P=new Painter(r);(def.floor||kit.floor)(P,r,def);for(const f of r.paint)f(P);
  for(const o of r.obstacles){if(o.void)continue;if(o.r!==undefined)P.blob(o.x+.12,o.z-.05,o.r*1.55+.35,[0,0,0],.55,.92);else{const g=P.c;for(let i=0;i<5;i++){const e=.55-i*.12;g.fillStyle="rgba(0,0,0,.12)";g.beginPath();const a=o.x-o.hw-e,b=o.z-o.hd-e;g.roundRect?g.roundRect(a,b,(o.hw+e)*2,(o.hd+e)*2,.4):g.rect(a,b,(o.hw+e)*2,(o.hd+e)*2);g.fill()}}}
  for(const a of r.ao)P.blob(a[0],a[1],a[2],[0,0,0],a[3]||.4,a[4]||1);
  /* darker towards every edge, so the fight stays in the light */
  const g=P.c;g.save();P.path(O);g.lineJoin="round";for(let i=0;i<6;i++){g.strokeStyle=css(kit.edge||[0,0,0],.12);g.lineWidth=.5+i*.75;g.stroke()}for(const h of r.holes){P.path(h);for(let i=0;i<4;i++){g.strokeStyle=css(kit.edge||[0,0,0],.14);g.lineWidth=.3+i*.35;g.stroke()}}g.restore();
  const fg=new T.ShapeGeometry(sh),uv=fg.attributes.uv,pp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pp.getX(i)+P.X)/(P.X*2),1-(-pp.getY(i)-P.Z0)/(P.Z1-P.Z0));fg.rotateX(-PI/2);
  const[tx,tm]=P.finish(),fm=floorMat();fm.map=tx;FU.tMask.value=tm;const floor=new T.Mesh(fg,fm);floor.receiveShadow=true;root.add(floor);
  /* cliff, sheet, shore texture */
  B.a(skirtGeo(O,kit.drop),kit.cliff,0,0,0,{ink:false,grad:.75,dbl:false});for(const h of r.holes)B.a(skirtGeo(h,kit.drop,{hole:1}),kit.cliff,0,0,0,{ink:false,grad:.75});
  if(kit.sheet){const s=kit.sheet;SU.uMode.value=s.mode;SU.uA.value.set(s.a);SU.uB.value.set(s.b);SU.uC.value.set(s.c);SU.uRiver.value.set(...(s.river||[0,4,0,0]));
    cvS=cvS||canvas();const S=384,E=[r.w+26,r.d+26];cvS.width=cvS.height=S;const k=cvS.getContext("2d");k.setTransform(1,0,0,1,0,0);k.fillStyle="#000";k.fillRect(0,0,S,S);k.setTransform(S/E[0],0,0,S/E[1],S/2,S/2);k.globalCompositeOperation="lighter";k.lineJoin="round";
    for(let i=0;i<14;i++){k.strokeStyle="rgba(255,255,255,.075)";k.lineWidth=.6+i*.62;P.path(O,true,k);k.stroke();for(const h of r.holes){P.path(h,true,k);k.stroke()}for(const f of r.foam){if(f[2]*2<i*.35-1)continue;k.beginPath();k.arc(f[0],f[1],f[2],0,TAU);k.stroke()}}
    const st=new T.CanvasTexture(cvS);r.shore=st;SU.tShore.value=st;SU.uExt.value.set(E[0],E[1],0,0);const m=new T.Mesh(new T.PlaneGeometry(130,130).rotateX(-PI/2),sheetMat());m.position.y=s.y;root.add(m)}
  if(kit.fk)for(const q of B.quads)if(q[6]===1)q[10]*=kit.fk;
  B.mesh(root);

  if(r.exitsOn!==false){r.gates=r.exits.map((e,i)=>gate(r,i,e.x,root))}
  (def.motes||kit.motes)(r).forEach((m,i)=>root.add(moteMesh(i,m.kind,m.n,m,r)));
  /* lights: strongest first, two kept free for opened gates */
  const ng=r.gates?3:0;if(kit.lk)for(const l of B.lights.concat(r.extra))l.p*=kit.lk;r.lights=B.lights.concat(r.extra).sort((a,b)=>b.p*b.r-a.p*a.r).slice(0,NL-ng);for(let i=0;i<ng;i++){const l={x:0,y:-50,z:0,c:lin("#000"),r:1,p:0,fl:.08,ph:i*3};r.gateL.push(l);r.lights.push(l)}
  for(let i=0;i<NL;i++){const l=r.lights[i];if(!l){U.uL.value[i].set(0,-99,0,1);U.uLC.value[i].set(0,0,0)}}
  NB.scene.add(root);
  const near=(x,z,q)=>r.obstacles.some(o=>o.r!==undefined?hyp(x-o.x,z-o.z)<o.r+q:abs(x-o.x)<o.hw+q&&abs(z-o.z)<o.hd+q);
  r.clear=(x,z,q=.9)=>abs(x)<r.w/2-q&&abs(z)<r.d/2-q&&!near(x,z,q);
  r.spawnPoint=h=>{h=h||r.spawn;let b=null,bs=-1e9;for(let i=0;i<60;i++){const x=(Math.random()-.5)*(r.w-3),z=(Math.random()-.5)*(r.d-3);if(!r.clear(x,z,1.15))continue;const d=hyp(x-h.x,z-h.z);if(r.exits.some(e=>hyp(x-e.x,z-e.z)<1.8))continue;if(d>=5.5&&d<=13)return{x,z};const s=d<5.5?d*3-30:-abs(d-9);if(s>bs){bs=s;b={x,z}}}return b||{x:0,z:0}};
  r.openExit=(i,n)=>r.gates?openGate(r,r.gates[i],n):{};
  let tt=0;const put=dt=>{tt+=dt;U.uT.value+=dt;for(let i=0;i<r.lights.length&&i<NL;i++){const l=r.lights[i],f=l.p*(1-l.fl+l.fl*(.5+.5*sin(tt*9.1+l.ph)*sin(tt*5.3+l.ph*2.1)+.35*sin(tt*2.3+l.ph)));U.uL.value[i].set(l.x,l.y,l.z,l.r);U.uLC.value[i].set(l.c.r*f,l.c.g*f,l.c.b*f)}};
  r.update=dt=>{put(dt);if(r.gates)for(const g of r.gates)g.update(dt);if(r.tick)r.tick(dt,tt)};put(0);
  r.dispose=()=>{if(r.dead)return;r.dead=true;if(root.parent)root.parent.remove(root);root.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry&&!m.userData.shared&&!m.geometry.userData.shared)m.geometry.dispose()});tx.dispose();tm.dispose();if(r.shore)r.shore.dispose();fm.map=fm.userData.blank;FU.tMask.value=fm.userData.blank;
    if(r.gates)for(const g of r.gates){g.portal.material.dispose();if(g.em){g.em.material.dispose();g.tex.dispose()}if(g.spill)for(const s of g.spill)s.material.dispose()}for(const m of r.own||[])m.dispose()};
  return r;
}
NB.render.warmList.push(()=>{const g=new T.Group();for(const m of[portalMat(),emblMat()])g.add(new T.Mesh(new T.PlaneGeometry(.001,.001),m));return g});

/* ---------------------------------------------------------------- props used everywhere */
const jarG=()=>lathe("jar",[[0,0],[.28,0],[.46,.3],[.5,.56],[.42,.84],[.26,.98],[.3,1.06],[0,1.06]],13);
const KIT=[],GATE=[],LAY=[[],[],[],[]];
const RED=["#b8402c","#9c3428","#c8563a"],GOLD="#d8a648",GOLD2="#f2d084",INK="#241e26",PLASTER=["#cfc7b2","#bfb7a4","#d8d0bc"];
function rope(B,a,b,sag=.6,w=.045,c="#a08660",n=10){const p=[];for(let i=0;i<=6;i++){const t=i/6;p.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sin(t*PI)*sag,lerp(a[2],b[2],t)])}B.a(tube(p,w,w,{n,m:5,ridge:.3,twist:9}),c,0,0,0,{grad:.1})}
const sagAt=(a,b,sag,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sin(t*PI)*sag,lerp(a[2],b[2],t)];
function crate(B,x,y,z,s=.8,ry=0,c="#7a5a3a"){B.g(x,y,z,ry,s,b=>{b.a(rb(1,1,1,.05),c,0,.5,0);for(const k of[-1,1]){b.a(rb(1.08,.14,.1,.03),"#5c4028",0,.5+k*.42,.5);b.a(rb(.12,1.02,.1,.03),"#5c4028",k*.46,.5,.5);b.a(rb(1.08,.1,.14,.03),"#5c4028",0,1,k*.44)}})}
/* glazed jar with a cloth lid */
function jar(B,x,y,z,s=.8,c="#5c4a3c",lid="#b8402c"){B.g(x,y,z,B.rnd()*3,s,b=>{b.a(jarG(),c,0,0,0,{grad:.5});b.a(lathe("jarlid",[[0,.18],[.24,.14],[.36,.02],[.38,-.12],[.3,0],[0,.06]],10),lid,0,1.06,0);b.a(tor(.31,.03,4,12),"#d8c090",0,1.02,0,{r:[PI/2,0,0]})})}
function basket(B,x,y,z,s=.6,c="#a88450",fill){B.g(x,y,z,B.rnd()*3,s,b=>{b.a(lathe("bsk",[[0,0],[.36,0],[.5,.42],[.46,.44],[.34,.1],[0,.1]],12),c);for(const h of[.12,.27])b.a(tor(.41+h*.2,.03,4,14),"#806038",0,h,0,{r:[PI/2,0,0]});b.a(tor(.48,.045,5,14),"#c8a468",0,.43,0,{r:[PI/2,0,0]});if(fill)for(let i=0;i<9;i++)b.a(sph(8,6),pick(b.rnd,fill),cos(i*2.4)*.26*(i%3?1:.3),.42+(i%3?0:.12),sin(i*2.4)*.26*(i%3?1:.3),{s:.15})})}
function sack(B,x,y,z,s=.7,c="#b8a47c"){B.g(x,y,z,B.rnd()*3,s,b=>{b.a(lathe("sack",[[0,1.05],[.1,1.0],[.16,.84],[.4,.62],[.5,.3],[.44,.04],[0,0]],11),c,0,0,0,{r:[0,0,.06]});b.a(tor(.15,.035,4,10),"#7a5a3a",.03,.84,0,{r:[PI/2,0,0]})})}
/* reed mat or quilt on the ground */
function mat(B,x,z,w,l,ry,cols,y=.03){B.g(x,y,z,ry,1,b=>{const n=6;for(let i=0;i<n;i++)b.a(rb(w,.06,l/n+.02,.025),cols[i%cols.length],0,.03,(i+.5-n/2)*l/n,{j:.05,grad:.1});b.a(cyl(.13,.13,w*.62,8),cols[1%cols.length],0,.18,-l/2+.26,{r:[0,0,PI/2]})})}
const blade=(B,x,z,h,w,c,lean=0,ry=0,o={})=>B.sway(o.sw??.10,x,0,z,b=>b.a(K("blade",()=>{const g=new T.BufferGeometry(),P=[],N=[],I=[];for(let i=0;i<=3;i++){const t=i/3,W=(1-t*t)*.5;P.push(-W,t,t*t*.35,W,t,t*t*.35);N.push(0,.5,.86,0,.5,.86);if(i<3)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}),c,x,0,z,{s:[w,h,h],r:[lean,ry,0],grad:.6}));
IG.reed=B=>{B.jit=.2;for(let i=0;i<7;i++)blade(B,cos(i*2.4)*.16,sin(i*2.4)*.16,.8+B.rnd()*.7,.09,i%3?"#5f8a70":"#93a468",B.rnd()*.3,i*2.4);for(let i=0;i<2;i++)B.sway(.1,i*.12-.06,0,0,b=>{b.a(cyl(.015,.02,1.5,4),"#6f8658",i*.12-.06,.75,.05);b.a(cyl(.045,.045,.3,6),"#6a4028",i*.12-.06,1.5,.05)})};IG.reed.dbl=1;
IG.tuft=B=>{B.jit=.2;for(let i=0;i<6;i++)blade(B,cos(i*2.4)*.07,sin(i*2.4)*.07,.24+B.rnd()*.2,.05,"#ffffff",.3+B.rnd()*.3,i*2.4)};IG.tuft.dbl=1;
IG.rub=B=>{B.a(rock(0),"#ffffff",0,.1,0,{s:[.3,.22,.26]});B.a(rock(2),"#dddddd",.3,.06,.12,{s:[.16,.13,.18]});B.a(rock(3),"#eeeeee",-.2,.04,.24,{s:.11})};IG.rub.cast=1;
/* cloud bank puff and curled cloud ornament */
IG.puff=B=>{B.jit=.03;for(const[x,y,z,s]of[[0,0,0,1],[.95,-.12,.1,.72],[-.92,-.1,.12,.76],[.42,.34,-.25,.66],[-.4,.3,-.2,.62],[1.6,-.25,.1,.44],[-1.55,-.24,.1,.46],[.2,-.12,.55,.62]])B.a(sph(12,8),"#ffffff",x,y,z,{s:[s,s*.74,s*.86],grad:.55})};
/* ---- roofs: the camera looks down, so they carry the silhouette ---- */
/* hipped roof with a hollow curve, rising corners and tile rows. a,b half eaves, rl half ridge */
const roofY=(t,u,h,lift)=>h*Math.pow(1-t,1.55)+lift*Math.pow(t,3)*Math.pow(abs(u),4);
const roofGeo=(a,b,rl,h,lift)=>K("roof"+[a,b,rl,h,lift].map(v=>v.toFixed(2)),()=>{const P=[],side=(n,f)=>{const M=5;n=n*2;for(let i=0;i<n;i++)for(let j=0;j<M;j++){const at=(i,j)=>{const u=-1+2*i/n,t=j/M,p=f(u,t);return[p[0],roofY(t,u,h,lift)+(i%2?.055:0)*(t>0?1:.3),p[1]]};const A=at(i,j),B=at(i+1,j),C=at(i,j+1),D=at(i+1,j+1);P.push(...A,...C,...B,...B,...C,...D)}};
  const n1=max(4,Math.round(a/.21)),n2=max(3,Math.round(b/.21));side(n1,(u,t)=>[u*lerp(rl,a,t),b*t]);side(n1,(u,t)=>[-u*lerp(rl,a,t),-b*t]);side(n2,(u,t)=>[lerp(rl,a,t),-u*b*t]);side(n2,(u,t)=>[-lerp(rl,a,t),u*b*t]);
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});
function roof(B,x,y,z,ry,a,b,rl,h,c="#3b7f86",o={}){const L=o.lift??.42,rc=o.rc||"#2c5a62",g=o.gl??0,e=min(1,min(a,b)/1.5);B.g(x,y,z,ry,1,k=>{k.a(roofGeo(a,b,rl,h,L),c,0,0,0,{ink:false,grad:.38,glow:g,j:.05});k.a(rb(a*1.86,.12,b*1.86,.04),o.under||"#4a2c26",0,-.05,0);
    for(const s of[-1,1]){const E=[];for(let i=0;i<=8;i++){const u=-1+i/4;E.push([u*a,roofY(1,u,h,L)+.02,s*b])}k.a(tube(E,.055*e,.055*e,{n:10,m:5}),rc);const F=[];for(let i=0;i<=6;i++){const u=-1+i/3;F.push([s*a,roofY(1,u,h,L)+.02,u*b])}k.a(tube(F,.055*e,.055*e,{n:8,m:5}),rc);
      for(const q of[-1,1]){const H=[];for(let i=0;i<=5;i++){const t=i/5;H.push([q*lerp(rl,a,t),roofY(t,1,h,L)+.08,s*b*t])}H.push([q*(a+.2*e),L+.3*e,s*(b+.2*e)]);k.a(tube(H,.11*e,.07*e,{n:10,m:6}),rc)}
      /* curled ridge ends */if(e>.75)k.a(tube([[s*rl,h+.04,0],[s*(rl+.22),h+.22,0],[s*(rl+.16),h+.48,0],[s*(rl-.06),h+.44,0]],.12,.05,{n:8,m:6}),o.fin||rc,0,0,0,{glow:o.fg||0})}
    k.a(rb(rl*2+.3*e,.24*e,.22*e,.06),rc,0,h+.1*e,0);if(o.pearl)k.a(sph(10,8),o.pearl,0,h+.42,0,{s:.2,glow:o.pg??-.8})})}
/* ribbed paper lantern hanging from y */
function lampion(B,x,y,z,s=1,col="#ff7a3c",o={}){B.sway(o.sw??.07,x,y,z,k=>k.g(x,y,z,0,s,b=>{b.a(cyl(.018,.018,.3,4),"#40342a",0,-.15,0);b.a(cyl(.12,.15,.08,8),GOLD,0,-.32,0,{glow:-.6});b.a(lathe("lampion",[[0,.0],[.17,-.02],[.31,-.14],[.36,-.3],[.31,-.46],[.17,-.58],[0,-.6]],12),col,0,-.34,0,{glow:o.glow??1.25,j:.03});for(const h of[-.46,-.62,-.78])b.a(tor([.325,.36,.325][[-.46,-.62,-.78].indexOf(h)],.014,4,16),"#7a2a1c",0,h,0,{r:[PI/2,0,0],ink:false});b.a(cyl(.15,.12,.08,8),GOLD,0,-.96,0,{glow:-.6});b.a(cone(.07,.34,5),RED[0],0,-1.18,0)}));B.halo(x,y-.64*s,z,2.3*s,col,.24);if(o.light)B.light(x,y-.6*s,z+.4,col,o.r||6,o.p||1.7)}
function lampPole(B,r,x,z,h=2.5,dir=1,col="#ff8a48",o={}){if(r)r.ob({x,z,r:.36});const w=o.wood||"#5a4236";B.a(tube([[x,-.1,z],[x+.04*dir,h*.6,z],[x-.02*dir,h,z]],.10,.07,{n:7,m:6}),w);B.a(tube([[x-.22*dir,h-.18,z],[x+.2*dir,h-.05,z],[x+.72*dir,h+.12,z],[x+.86*dir,h+.3,z]],.055,.035,{n:8,m:5}),w);B.a(rock(1),o.foot||"#5b625c",x,.06,z,{s:[.36,.22,.32]});lampion(B,x+.6*dir,h+.04,z,.95,col,{light:o.light!==false,r:o.r||6.5,p:o.p||1.8})}
/* a rope of lanterns or paper charms */
function lampLine(B,a,b,n=5,sag=.7,cs=["#ff7a3c"],s=.6){rope(B,a,b,sag,.035,"#5a4232");for(let i=0;i<n;i++){const p=sagAt(a,b,sag,(i+1)/(n+1));lampion(B,p[0],p[1],p[2],s,cs[i%cs.length])}}
function charmLine(B,a,b,n=9,sag=.5,cs=["#d8c48c","#b8402c"]){rope(B,a,b,sag,.03,"#7a5c40");for(let i=0;i<n;i++){const p=sagAt(a,b,sag,(i+.7)/(n+.4));B.sway(.16,p[0],p[1],p[2],k=>{const c=cs[i%cs.length];k.a(rb(.2,.52,.02,.008),c,p[0],p[1]-.3,p[2],{j:.06,grad:.1,ink:false});for(let j=0;j<3;j++)k.a(rb(.09+.03*(j%2),.025,.03,.006),"#6a2a20",p[0],p[1]-.18-j*.11,p[2]+.004,{ink:false,j:0})})}}
/* stone tablet riding on a small stone tortoise; carved with waves, not words */
function stele(B,r,x,z,s=1,ry=0,o={}){if(r)r.ob({x,z,r:1.12*s});const c=o.c||"#7a8c88",d=o.d||"#5c6e6c";B.g(x,0,z,ry,s,b=>{b.a(sph(12,8),d,0,.34,0,{s:[.95,.42,1.1],grad:.5});b.a(tor(.9,.09,5,18),c,0,.26,0,{s:[1,1.15,1],r:[PI/2,0,0]});b.a(tube([[0,.35,.9],[0,.5,1.25],[0,.62,1.42]],.22,.18,{n:5,m:7}),c);b.a(sph(9,7),c,0,.66,1.52,{s:[.22,.19,.27]});for(const k of[-1,1])for(const e of[-1,1])b.a(sph(8,6),d,k*.82,.14,e*.72,{s:[.28,.17,.22]});
  b.a(rb(1.05,1.9,.34,.08),c,0,1.55,-.05,{grad:.5});b.a(cyl(.525,.525,.36,16),c,0,2.48,-.05,{r:[PI/2,0,0]});b.a(tor(.3,.05,5,14),d,0,2.5,.15,{ink:false});b.a(sph(8,6),o.glow||"#8fe0dc",0,2.5,.15,{s:.1,glow:1.6,ink:false});for(let i=0;i<5;i++)b.a(tube([[-.36,2.05-i*.24,.13],[-.12,2.12-i*.24,.14],[.1,2.02-i*.24,.14],[.36,2.09-i*.24,.13]],.022,.022,{n:8,m:4}),i%2?d:(o.glow||"#8fe0dc"),0,0,0,{ink:false,glow:i%2?0:.8})})}
/* three legged bronze censer with smoke */
function censer(B,r,x,z,s=1,o={}){if(r)r.ob({x,z,r:.95*s,low:s<1});const c=o.c||"#4f7a6c",e=o.e||GOLD;B.g(x,o.y||0,z,o.ry||0,s,b=>{for(let i=0;i<3;i++){const a=i*TAU/3+PI/2;b.a(tube([[cos(a)*.5,.9,sin(a)*.5],[cos(a)*.72,.5,sin(a)*.72],[cos(a)*.62,.0,sin(a)*.62]],.16,.11,{n:6,m:6}),c,0,0,0,{glow:-.5})}b.a(lathe("censer",[[0,.5],[.4,.52],[.76,.74],[.84,1.02],[.74,1.26],[.86,1.34],[.84,1.42],[.68,1.42],[.6,1.3],[0,1.26]],16),c,0,0,0,{glow:-.55});b.a(tor(.83,.05,5,20),e,0,1.03,0,{r:[PI/2,0,0],glow:-.8});for(const k of[-1,1])b.a(tor(.24,.07,5,12),c,k*.82,1.56,0,{glow:-.5});b.a(disc(14),"#8a7a70",0,1.36,0,{s:.66,ink:false});for(let i=0;i<5;i++){const X=(i-2)*.2,Z=(i%2-.5)*.22;b.a(cyl(.02,.02,.75,4),"#b8402c",X,1.7,Z,{r:[(i%2-.5)*.1,0,(i-2)*-.07],ink:false});b.a(sph(5,4),"#ff9a4c",X+(i-2)*.027,2.08,Z,{s:.04,glow:3,ink:false})}});
  B.smoke(x,2.0*s+(o.y||0),z,1.1*s,3.2*s,o.smoke||"#8aa0a8",.34);B.smoke(x+.1,2.0*s+(o.y||0),z,.8*s,2.6*s,o.smoke||"#8aa0a8",.28);if(o.light!==0)B.light(x,1.9*s,z+.5,o.col||"#ff9a54",o.lr||5.5,1.3)}
/* one storey hall seen from the front; eave height h */
function hall(B,x,y,z,ry,w,d,h,o={}){const q=B.rnd,w2=w/2,d2=d/2,wall=o.wall||PLASTER[1],post=o.post||RED[1];B.g(x,y,z,ry,1,b=>{b.a(rb(w+.5,.34,d+.5,.08),o.base||"#66706c",0,.17,0);b.a(rb(w-.5,h,.16,.04),wall,0,h/2+.2,d2-.35,{grad:.5});const n=max(2,Math.round(w/1.5));for(let i=0;i<=n;i++)b.a(cyl(.12,.13,h+.2,8),post,-w2+.2+(w-.4)*i/n,h/2+.25,d2-.12);
    for(let i=0;i<n;i++){const X=-w2+.2+(w-.4)*(i+.5)/n,W=(w-.4)/n-.34,lit=q()<(o.lit??.5);b.a(rb(W,h*.62,.07,.02),lit?(o.glow||"#ffb060"):"#2c3238",X,h*.52+.2,d2-.25,{glow:lit?.95:0,ink:false,j:.04});for(let k=1;k<4;k++)b.a(rb(.04,h*.62,.05,.01),INK,X-W/2+W*k/4,h*.52+.2,d2-.2,{ink:false});for(let k=1;k<4;k++)b.a(rb(W,.04,.05,.01),INK,X,h*.21+.2+h*.62*k/4,d2-.2,{ink:false})}
    b.a(rb(w,.18,.22,.04),post,0,h+.24,d2-.1);b.a(rb(w-.2,h,d-.8,.05),"#3c3230",0,h/2+.1,-.3,{ink:false});roof(b,0,h+.42,0,0,w2+.62,d2+.62,w2*(o.rl??.62),o.rh??1.25,o.c||"#3b7f86",o.ro||{})})}
/* garden wall with a tiled coping */
function gwall(B,x,z,w,h,ry=0,o={}){B.g(x,o.y||0,z,ry,1,b=>{b.a(rb(w,h,.42,.06),o.c||pick(B.rnd,PLASTER),0,h/2,0,{grad:.55});b.a(rb(w+.02,.36,.5,.05),o.base||"#5a6a6c",0,.16,0);const g=K("coping"+w.toFixed(2),()=>{const P=[],n=max(4,Math.round(w/.2))*2;for(let i=0;i<n;i++)for(const s of[-1,1]){const at=(i,t)=>[-w/2+w*i/n,.34*(1-t)*(1-t*.3)+(i%2?.045:0),s*t*.46],A=at(i,0),B=at(i+1,0),C=at(i,1),D=at(i+1,1);s>0?P.push(...A,...C,...B,...B,...C,...D):P.push(...A,...B,...C,...B,...D,...C)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});b.a(g,o.tile||"#3b7f86",0,h,0,{ink:false,grad:.2});b.a(rb(w,.12,.62,.04),"#3a2c2c",0,h-.03,0);b.a(cyl(.085,.085,w,7),o.rc||"#2c5a62",0,h+.36,0,{r:[0,0,PI/2]});
    if(o.win){const c=o.win===1?"#22303a":o.win;b.a(cyl(.42,.42,.46,18),c,0,h*.56,0,{r:[PI/2,0,0],glow:o.win===1?0:.8,ink:false});b.a(tor(.44,.07,5,20),o.rc||"#2c5a62",0,h*.56,.2);for(const a of[0,PI/3,-PI/3])b.a(rb(.86,.045,.05,.01),INK,0,h*.56,.25,{r:[0,0,a],ink:false})}})}
/* layered crag: a few stepped, faceted columns leaning together, ochre at the foot and lit ledges on top */
const cragGeo=i=>K("crag"+i,()=>{const P=[],m=7,lv=[[0,1.12],[.16,1.0],[.17,.86],[.40,.80],[.41,.93],[.44,.90],[.66,.66],[.67,.78],[.71,.74],[.93,.46],[.95,.54],[1,.42]],at=(k,j)=>{const[y,r]=lv[k],a=j%m/m*TAU,f=.82+.42*hash(j%m+i*17,3)+.10*hash(j%m,k+i*5);return[cos(a)*r*f*.5+y*.10*(i%3-1),y,sin(a)*r*f*.46]};for(let k=0;k<lv.length-1;k++)for(let j=0;j<m;j++){const A=at(k,j),B=at(k,j+1),C=at(k+1,j),D=at(k+1,j+1);P.push(...A,...C,...B,...B,...C,...D)}const n=lv.length-1;for(let j=0;j<m;j++){P.push(...at(n,j),.10*(i%3-1),1.03,0,...at(n,j+1))}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});
function crag(B,x,y,z,w,h,cs=["#8a6a48","#3f7a74","#5aa088"],o={}){const q=B.rnd,L=[[0,0,1,1],[-.62,.16,.72,.62],[.58,.26,.66,.46],[.16,.52,.50,.28]];for(let i=0;i<4;i++){const[a,b,s,t]=L[i];B.a(cragGeo(q()*4|0),i===3?cs[0]:i?cs[1+(i%2)]:cs[1],x+a*w*.72,y,z+b*w*.72,{s:[w*s*1.05,h*t*(.92+q()*.16),w*s],r:[0,q()*TAU,(a*-.10)],grad:.55})}B.a(rock(2),cs[0],x-w*.5,y+.05,z+w*.62,{s:w*.2})}
/* lotus: standing flower, bud, leaf. open 0..1 */
function lotusF(B,x,y,z,s=1,c="#f0a8b4",open=.7,o={}){B.g(x,y,z,B.rnd()*6,s,b=>{const pet=K("petal",()=>{const g=new T.SphereGeometry(1,7,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=p.getY(i),k=(Y+1)/2;p.setXYZ(i,p.getX(i)*.42*sin(min(1,k*1.15+.12)*PI*.92),k,p.getZ(i)*.12+k*k*.22-.04)}g.computeVertexNormals();return g});for(const[n,t,l,of]of[[8,1.15,1,0],[7,.72,.94,.4],[5,.32,.8,.2]])for(let i=0;i<n;i++){const a=(i+of)/n*TAU;b.g(cos(a)*.12,0,sin(a)*.12,-a+PI/2,1,k=>k.tilt(t*open+.05,0,0,k=>k.a(pet,c,0,0,0,{s:[1,l,1],grad:-.18,glow:o.glow||0,j:.05,ink:o.ink})))}b.a(cyl(.17,.1,.2,9),"#d8c060",0,.18,0,{glow:o.heart||.4})})}
IG.pad=B=>{const g=K("lily",()=>{const g=new T.CircleGeometry(1,14,.25,TAU-.5).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const r=hyp(p.getX(i),p.getZ(i));p.setY(i,r>.9?.10:0)}g.computeVertexNormals();return g});B.a(g,"#ffffff",0,.03,0,{s:.55,grad:0});B.a(g,"#d0e0d0",.8,.04,.34,{s:.36,r:[0,2,0],grad:0});B.a(g,"#e8f0e0",-.62,.04,.5,{s:.28,r:[0,4,0],grad:0})};IG.pad.dbl=1;
IG.lily=B=>{for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=i*1.05+j*.5,t=j?.5:1.0;B.a(cone(.10,.34,4),"#ffffff",cos(a)*.13*(j?.5:1),.12+j*.05,sin(a)*.13*(j?.5:1),{r:[sin(a)*t,0,-cos(a)*t],grad:.3})}B.a(sph(6,4),"#ffd98a",0,.14,0,{s:.06,glow:1.0})};
/* parasol leaf on a stalk, standing in the water */
IG.leafy=B=>{B.sway(.05,0,0,0,b=>{b.a(cyl(.025,.035,1.3,5),"#b8d0a8",0,.65,0);b.a(K("parasol",()=>{const g=new T.CircleGeometry(1,16).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const r=hyp(p.getX(i),p.getZ(i)),a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,r*r*.16+(r>.9?sin(a*5)*.09:0))}g.computeVertexNormals();return g}),"#ffffff",0,1.28,0,{s:.62,r:[.18,0,.12],grad:0})})};IG.leafy.dbl=1;
/* balustrade piece, 1.2 long, and its post */
IG.rail=B=>{B.a(rb(1.24,.13,.16,.04),"#ffffff",0,.62,0);B.a(rb(1.2,.1,.12,.03),"#e0e0e0",0,.2,0);B.a(rb(.94,.26,.05,.02),"#c8c8c8",0,.41,0)};IG.rail.cast=1;
IG.railp=B=>{B.a(rb(.24,.86,.24,.05),"#ffffff",0,.43,0);B.a(lathe("bud",[[0,.32],[.07,.24],[.13,.12],[.09,0],[0,0]],8),"#ffffff",0,.86,0,{glow:-.5})};IG.railp.cast=1;
function balustrade(B,p0,p1,c="#9c3428",cp=GOLD,o={}){const dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=hyp(dx,dz),n=max(1,Math.round(l/1.3)),ry=Math.atan2(-dz,dx),q=B.rnd;for(let i=0;i<=n;i++){const t=i/n,x=p0[0]+dx*t,z=p0[1]+dz*t;B.i("railp",x,0,z,{r:[0,ry,0],c:cp});if(i<n&&q()>(o.gap??.08))B.i("rail",x+dx/n/2,0,z+dz/n/2,{r:[0,ry,0],s:[l/n/1.24,1,1],c})}}
/* scrolls: tied roll, instanced */
IG.scr=B=>{B.a(cyl(.09,.09,.62,8),"#ffffff",0,.09,0,{r:[0,0,PI/2]});for(const k of[-1,1])B.a(cyl(.04,.04,.12,6),"#7a4a30",k*.36,.09,0,{r:[0,0,PI/2]});B.a(cyl(.096,.096,.1,8),"#b84030",0,.09,0,{r:[0,0,PI/2]})};
/* paper boat with a lit wick, folded from red paper */
IG.pboat=B=>{B.sway(.035,0,-.6,0,b=>{const g=K("pboat",()=>{const P=[],T3=(a,b,c)=>P.push(...a,...b,...c);const A=[-.72,.40,0],Bb=[.72,.40,0],k0=[-.34,0,0],k1=[.34,0,0],L=[0,.24,.3],R=[0,.24,-.3];for(const S of[L,R]){T3(A,k0,S);T3(k0,k1,S);T3(k1,Bb,S)}T3([-.24,.2,0],[.24,.2,0],[0,.62,0]);const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});b.a(g,"#ffffff",0,0,0,{grad:.2});b.a(sph(6,5),"#ffd890",0,.3,.1,{s:.07,glow:2.6})})};IG.pboat.dbl=1;
/* flat river boat */
function sampan(B,x,y,z,ry,s=1,o={}){B.g(x,y,z,ry,s,b=>b.tilt(o.rx||0,0,o.rz||0,b=>{const c=o.c||"#5c4636",g=K("sampan",()=>{const P=[],n=10,pr=[[.62,.42],[.5,.06],[0,0],[-.5,.06],[-.62,.42]],at=(i,j)=>{const t=i/n*2-1,w=1-.5*Math.pow(abs(t),2.6),u=Math.pow(abs(t),2.4)*.62;return[pr[j][0]*w,pr[j][1]+u,t*2.7]};for(let i=0;i<n;i++)for(let j=0;j<4;j++){const A=at(i,j),B=at(i+1,j),C=at(i,j+1),D=at(i+1,j+1);P.push(...A,...B,...C,...B,...D,...C)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});b.a(g,c,0,0,0,{dbl:true,grad:.4});for(const k of[-1,1])b.a(tube([-1,-.6,0,.6,1].map(t=>[k*.62*(1-.5*Math.pow(abs(t),2.6)),.44+Math.pow(abs(t),2.4)*.62,t*2.7]),.06,.06,{n:12,m:5}),"#7a5c44");for(let i=0;i<4;i++)b.a(rb(1.06,.07,.34,.03),"#7e6048",0,.34,-1.4+i*.9);if(o.hood)b.a(K("hood",()=>new T.CylinderGeometry(.72,.72,1.5,12,1,true,-PI/2,PI)),"#a08850",0,.3,-.1,{r:[-PI/2,0,0],dbl:true,grad:.2})}))}
/* fishing net on a frame */
function netRack(B,r,x,z,w=3,ry=0){if(r){const s=abs(sin(ry)),k=abs(cos(ry));r.ob({x,z,hw:w/2*k+.3*s,hd:w/2*s+.3*k,low:true})}B.g(x,0,z,ry,1,b=>{for(const k of[-1,1]){b.a(cyl(.07,.09,2.1,6),"#6a5038",k*w/2,1.05,0,{r:[0,0,k*-.05]});b.a(cyl(.05,.05,1.3,5),"#5a4430",k*w/2,.55,.28,{r:[-.5,0,0]})}b.a(cyl(.05,.05,w+.5,6),"#7a5e42",0,1.98,0,{r:[0,0,PI/2]});b.sway(.03,0,2,0,b=>{for(let i=0;i<=8;i++){const X=-w/2+.15+(w-.3)*i/8;b.a(tube([[X,1.95,0],[X+(i%2?.12:-.1),1.2,.14],[X,.42+.12*sin(i*2),.08]],.016,.016,{n:5,m:3}),"#a8b8a8",0,0,0,{ink:false})}for(let j=0;j<5;j++)b.a(tube([[-w/2+.12,1.75-j*.29,.05],[0,1.62-j*.29,.14],[w/2-.12,1.75-j*.29,.05]],.016,.016,{n:8,m:3}),"#a8b8a8",0,0,0,{ink:false})});for(let i=0;i<4;i++)b.a(sph(7,5),i%2?"#b8402c":"#c8a050",-w/2+.4+(w-.8)*i/3,.36,.1,{s:.1})})}
/* leather topped drum lying in a stand */
function drum(B,r,x,z,s=1,ry=0,o={}){if(r)r.ob({x,z,r:1.15*s});B.g(x,o.y||0,z,ry,s,b=>{for(const k of[-1,1]){b.a(tube([[k*.62,0,-.7],[k*.74,.55,-.3],[k*.66,1.0,0]],.1,.08,{n:6,m:6}),RED[1]);b.a(tube([[k*.62,0,.7],[k*.74,.55,.3],[k*.66,1.0,0]],.1,.08,{n:6,m:6}),RED[1])}b.a(rb(1.6,.12,.16,.04),RED[0],0,.16,.55);b.a(rb(1.6,.12,.16,.04),RED[0],0,.16,-.55);b.tilt(PI/2-.3,0,0,b=>{b.a(lathe("drum",[[0,.62],[.78,.6],[.98,.3],[1.04,0],[.98,-.3],[.78,-.6],[0,-.62]],18),o.c||"#a83826",0,.3,-1.35,{grad:.2});b.a(disc(20),"#e8d4a8",0,.93,-1.35,{s:.76,grad:0,ink:false});b.a(tor(.24,.05,4,16),"#b8402c",0,.935,-1.35,{r:[PI/2,0,0],ink:false,s:[1,1,.3]});for(let i=0;i<14;i++){const a=i/14*TAU;b.a(sph(5,4),GOLD,cos(a)*.84,.84,-1.35+sin(a)*.84,{s:.055,glow:-.8,ink:false})}})})}
/* corner pieces of an oval floor: stepped blocks so nobody walks off the rim */
function ovalFloor(r,rx,rz,pw=2.6,n=5){r.outline=ellPts(rx,rz,64,0,0,pw);const W=r.w/2,D=r.d/2;for(let i=0;i<n;i++){const x0=W*(1-.62*(1-i/n)),x1=W*(1-.62*(1-(i+1)/n))+.02,z=Math.pow(max(0,1-Math.pow(min(1,(x0+x1)/2/rx),pw)),1/pw)*rz-.75;if(z>=D-.05)continue;for(const a of[-1,1])for(const b of[-1,1])r.ob({x:a*(x0+x1)/2,z:b*(z+D+1)/2,hw:(x1-x0)/2,hd:(D+1-z)/2,low:true,void:1})}}

/* ---------------------------------------------------------------- set pieces for safe rooms */
/* clay ring stove with the big soup pot */
function soupPot(B,r,x,z,s=1,o={}){const q=B.rnd;if(r)r.ob({x,z,r:1.25*s,low:true});B.g(x,o.y||0,z,0,s,b=>{for(let i=0;i<9;i++){const a=i/9*TAU+.17;if(abs(NB.wrap(a-PI/2))<.42)continue;b.a(rock(i),pick(q,["#7a6256","#6a5650","#8a7060"]),cos(a)*.98,.26,sin(a)*.94,{s:[.36,.40,.32],r:[0,a,0]})}b.a(disc(16),"#2a1512",0,.04,0,{s:1.0,ink:false});for(let i=0;i<5;i++)b.a(cyl(.09,.11,1.3,7),pick(q,["#5a3a28","#3a2620"]),0,.2+i*.03,.35,{r:[PI/2-.12,i/5*PI-.9,0]});for(let i=0;i<8;i++)b.a(rock(i),"#ff7a2c",cos(i*2.4)*.42,.14,.25+sin(i*2.4)*.4,{s:.1,glow:1.6,ink:false});
    b.a(lathe("soup",[[0,.42],[.5,.46],[.92,.76],[1.06,1.14],[1.0,1.42],[1.12,1.50],[1.1,1.58],[.94,1.56],[.9,1.42],[0,1.40]],18),"#3e4448",0,0,0,{glow:-.35});b.a(disc(18),o.soup||"#e0a850",0,1.44,0,{s:.92,glow:.28,ink:false});for(let i=0;i<9;i++)b.a(i%3?sph(7,5):cyl(.12,.12,.05,8),["#f0e0c0","#5c4a48","#d86a3a","#8fb060"][i%4],cos(i*2.4)*.55*(.4+i*.07),1.46,sin(i*2.4)*.55*(.4+i*.07),{s:i%3?[.1,.05,.1]:1,ink:false});for(const k of[-1,1])b.a(tor(.17,.05,5,10),"#3e4448",k*1.12,1.36,0,{r:[0,PI/2,0],glow:-.35});
    b.flame(-.3,.1,.75,.8,"#ff8a34",1.9);b.flame(.28,.08,.8,.9,"#ff7a2a",1.8);b.flame(0,.08,.9,.7,"#ffa040",1.7)});B.light(x,1.0*s,z+1.5*s,"#ff8a3c",o.r||10.5,o.p||3.0,.22);B.halo(x,.7*s,z+.6,5*s,"#ff7a30",.2);for(const k of[0,.3,-.3])B.smoke(x+k,1.6*s,z,1.2*s,2.8*s,o.steam||"#c8b8a8",.26)}
/* trestle table with the day's shopping: peaches, tofu, lotus root, mushrooms, honey, ginger, peppers */
function foodTable(B,r,x,z,ry=0,w=2.8){const q=B.rnd;if(r){const s=abs(sin(ry)),k=abs(cos(ry));r.ob({x,z,hw:w/2*k+.5*s,hd:.5*k+w/2*s,low:true})}B.g(x,0,z,ry,1,b=>{b.a(rb(w,.12,1.0,.04),"#8a6444",0,.84,0);for(const k of[-1,1]){b.a(rb(.12,.84,.12,.03),"#6a4a34",k*(w/2-.2),.42,.34);b.a(rb(.12,.84,.12,.03),"#6a4a34",k*(w/2-.2),.42,-.34)}const Y=.9,L=-w/2;
    b.a(rb(.62,.07,.46,.03),"#c8a070",L+.5,Y+.04,.15);for(let i=0;i<4;i++)b.a(cyl(.11,.11,.05,9),"#f0dcc4",L+.32+i*.11,Y+.1,.15,{r:[.4,0,.1]});b.a(tube([[L+.15,Y+.08,-.25],[L+.42,Y+.12,-.28],[L+.72,Y+.09,-.24]],.1,.09,{n:8,m:7,bump:.25}),"#d8b898");
    b.a(rb(.5,.22,.36,.04),"#f4ecd8",L+1.15,Y+.12,-.16);b.a(rb(.24,.22,.36,.04),"#eee4cc",L+1.55,Y+.12,-.12,{r:[0,.3,0]});for(let i=0;i<3;i++)b.a(cyl(.27,.27,.13,12),i%2?"#c8a064":"#b88c50",L+1.95,Y+.07+i*.14,-.05);b.a(cyl(.04,.05,.08,6),"#8a6238",L+1.95,Y+.52,-.05);
    for(const[a,c,f]of[[L+1.2,Y+.08,.28],[L+1.42,Y+.08,.32],[L+1.32,Y+.21,.3]])b.a(sph(9,7),"#f0a078",a,c,f,{s:[.12,.11,.12]});for(let i=0;i<4;i++){b.a(cyl(.03,.04,.12,5),"#e8dcc0",L+2.35+i%2*.18,Y+.06,.2+i*.07-.2);b.a(sph(8,5),"#6a4a44",L+2.35+i%2*.18,Y+.14,i*.07,{s:[.11,.07,.11]})}for(let i=0;i<3;i++)b.a(cone(.045,.24,5),"#d8402a",L+.85+i*.09,Y+.06,.34,{r:[PI/2,0,i*.5-.5]});
    b.a(jarG(),"#a86a34",w/2-.28,Y,-.2,{s:.36});b.a(rb(.1,.02,.34,.01),"#c8d0d4",L+.92,Y+.07,.1,{glow:-.5})})}
/* the washing: robes, a small jacket, one very wide pair of trousers */
function washing(B,a,b,list,sag=.35){rope(B,a,b,sag,.035,"#a88c68");const n=list.length;const ry=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);list.forEach(([k,c,c2],i)=>{const p=sagAt(a,b,sag,(i+.6)/(n+.2));B.sway(.05,p[0],p[1],p[2],q=>q.g(p[0],p[1],p[2],ry,1,b=>{const y=-.02;if(k==="robe"){b.a(rb(.92,1.15,.07,.03),c,0,y-.6,0,{grad:.2});b.a(rb(1.75,.36,.07,.03),c,0,y-.2,0,{grad:.1});b.a(rb(.94,.13,.09,.03),c2,0,y-1.12,0);b.a(rb(.12,1.1,.09,.02),c2,.05,y-.56,.02,{r:[0,0,.12]})}else if(k==="pants"){b.a(rb(1.5,.42,.07,.03),c,0,y-.22,0);for(const s of[-1,1])b.a(rb(.66,.92,.07,.03),c,s*.42,y-.78,0,{r:[0,0,s*.07],grad:.2});b.a(rb(1.52,.12,.09,.03),c2,0,y-.06,0)}else if(k==="towel"){for(let j=0;j<4;j++)b.a(rb(.62,.26,.05,.02),j%2?c:c2,0,y-.14-j*.25,0,{j:.04,grad:.05})}else for(const s of[-1,1])b.a(tube([[s*.13,y,0],[s*.13,y-.3,0],[s*.13+.12,y-.38,.04]],.07,.06,{n:5,m:6}),c)}))})}
/* carrying pole with two wicker trunks, a hat, scroll rolls */
function luggage(B,r,x,z,ry=0,s=1){if(r)r.ob({x,z,r:1.0*s,low:true});B.g(x,0,z,ry,s,b=>{for(const k of[-1,1]){b.g(k*.72,0,0,k*.2,1,b=>{b.a(rb(.78,.62,.6,.06),"#a07c4c",0,.31,0);b.a(rb(.84,.14,.66,.05),k<0?"#9c3428":"#3f7a74",0,.66,0);for(const j of[-1,1])b.a(rb(.06,.72,.66,.02),"#6a4a30",j*.24,.36,.0);b.a(tube([[-.24,.7,0],[0,1.2,0],[.24,.7,0]],.025,.025,{n:8,m:4}),"#c8a870")})}b.a(cyl(.045,.045,2.7,7),"#8a6440",0,1.14,.05,{r:[0,0,PI/2+.06]});b.a(cone(.44,.24,14),"#d8c080",.72,.9,.05,{r:[.2,0,.1]});b.a(tor(.43,.02,4,16),"#8a6440",.72,.79,.03,{r:[PI/2+.2,0,0],ink:false});for(let i=0;i<4;i++)b.a(cyl(.07,.07,.5,7),i%2?"#e8dcb8":"#d8c898",-.72+(i%2)*.13-.07,.8+(i>1?.12:0),-.05,{r:[PI/2,.2,0]})})}
/* the white horse with its nose in the grass */
function horse(B,r,x,z,ry=0,s=1,o={}){if(r)r.ob({x,z,r:1.15*s});B.g(x,0,z,ry,s,b=>{const c=o.c||"#eeeae2",d="#c8c0ba",mn="#b8a898";b.a(tube([[0,1.42,-.95],[0,1.5,-.5],[0,1.38,.1],[0,1.46,.62],[0,1.5,.8]],1,1,{n:14,m:12,rf:t=>.30+.20*sin(PI*clamp(t*1.02,0,1))}),c,0,0,0,{grad:.3});
    for(const[X,Z,kn]of[[-.24,.62,.04],[.24,.68,-.02],[-.25,-.78,-.1],[.25,-.72,-.12]]){b.a(tube([[X,1.35,Z],[X*1.05,.74,Z+kn],[X,.38,Z-.03],[X,.06,Z+.02]],.19,.075,{n:9,m:7,pow:.7}),c);b.a(cyl(.085,.12,.14,8),"#5a4c48",X,.07,Z+.03)}
    if(o.up){b.a(tube([[0,1.5,.7],[0,1.95,1.05],[0,2.25,1.2]],.29,.17,{n:8,m:9}),c);b.a(tube([[0,2.3,1.1],[0,2.18,1.45],[0,2.0,1.76]],.19,.12,{n:7,m:8}),c)}else{b.a(tube([[0,1.55,.66],[0,1.42,1.12],[0,1.0,1.46],[0,.66,1.6]],.30,.15,{n:10,m:9}),c);b.a(tube([[0,.74,1.5],[0,.44,1.72],[0,.15,1.86]],.185,.115,{n:7,m:8}),c);b.a(sph(7,5),"#8a7c78",0,.12,1.88,{s:[.11,.09,.1]});for(const k of[-1,1]){b.a(cone(.055,.2,5),c,k*.12,.86,1.5,{r:[.7,0,-k*.5]});b.a(sph(5,4),"#1c1618",k*.145,.52,1.62,{s:.036,ink:false})}
      for(let i=0;i<7;i++){const t=i/6;b.sway(.05,0,1.6,.8,b=>b.a(sph(7,5),mn,(i%2-.5)*.1,lerp(1.86,.92,t*t*.4+t*.6)+.02,lerp(.62,1.32,t),{s:[.12,.24,.15],r:[.9,0,(i%2-.5)*.6]}))}}
    b.sway(.10,0,1.5,-.95,b=>b.a(tube([[0,1.55,-.98],[0,1.4,-1.26],[0,.95,-1.36],[.05,.5,-1.3]],.09,.13,{n:9,m:6}),mn));if(o.saddle!==false){b.a(rb(1.06,.1,.72,.04),"#9c3428",0,1.80,.05);for(const k of[-1,1])b.a(rb(.08,.62,.7,.03),"#9c3428",k*.52,1.5,.05,{r:[0,0,k*.1]});for(const k of[-1,1])b.a(rb(.1,.1,.72,.03),GOLD,k*.55,1.2,.05,{glow:-.5});b.a(lathe("saddle",[[0,.2],[.2,.15],[.36,.02],[.36,-.05],[0,-.05]],10),"#6a4430",0,1.88,.05,{s:[.9,1,1.05]})}})}
/* sweets, jars and lamps under an awning: the turtle's goods */
function stall(B,r,x,z,cl,o={}){const q=B.rnd,wood=o.wood||"#6a4a38";if(r)r.ob({x,z:z-.55,hw:2.55,hd:1.35,low:true});B.g(x,0,z,0,1,b=>{b.a(rb(4.8,.14,1.3,.05),"#8a6444",0,.94,.1);b.a(rb(4.5,.86,.95,.06),wood,0,.45,.05);for(let i=0;i<7;i++)b.a(rb(.5,.6,.06,.02),i%2?RED[1]:"#3f6a6e",-1.95+i*.65,.46,.55,{ink:false});for(const k of[-1,1]){b.a(cyl(.08,.1,2.9,7),wood,k*2.35,1.45,-.75);b.a(cyl(.07,.09,2.3,7),wood,k*2.35,1.15,.75)}
    for(let i=0;i<9;i++)b.a(rb(.58,.07,2.1,.03),cl[i%2],-2.28+i*.57,2.6,-.1,{r:[.36,0,0],j:.04,grad:.05});for(let i=0;i<9;i++)b.sway(.05,-2.28+i*.57,2.24,.88,b=>{b.a(rb(.55,.24,.05,.02),cl[i%2],-2.28+i*.57,2.12,.88,{j:.04});b.a(cone(.27,.2,3),cl[i%2],-2.28+i*.57,1.92,.88,{r:[PI,0,0],s:[1,1,.12]})});
    jar(b,-2.0,1.0,.05,.5,"#3f6a6e",RED[0]);jar(b,-1.5,1.0,-.1,.62,"#8a5a34","#d8c090");for(let i=0;i<7;i++)b.i("scr",-.95+(i%3)*.12,1.0+(i/3|0)*.17,.0+(i%3)*.2-.1,{r:[0,.1,0],s:.9,c:pick(q,["#efe4c4","#e0d0a4"])});basket(b,.0,1.0,.1,.62,"#a88450",["#f0a078","#f4b48c"]);b.a(sph(12,9),"#a8e6dc",.72,1.24,.0,{s:.2,glow:.8});b.a(cyl(.16,.2,.08,9),GOLD,.72,1.05,0,{glow:-.6});b.a(rb(.46,.22,.34,.04),RED[0],1.28,1.12,.1,{r:[0,.2,0]});b.a(rb(.5,.06,.38,.02),GOLD,1.28,1.25,.1,{r:[0,.2,0],glow:-.7});for(let i=0;i<3;i++)b.a(tor(.1,.03,5,12),i%2?GOLD2:"#7ad0b0",1.75+i*.14,1.03,.15-i*.08,{r:[PI/2,0,0],glow:-.4});b.a(cone(.3,.2,12),"#d8c080",2.05,1.12,-.2);
    crate(b,3.15,0,-.35,.8,.2);jar(b,3.15,.8,-.35,.6,"#5c4a3c","#3f7a74")});for(const k of[-1.7,1.7])lampion(B,x+k,2.25,z+.85,.62,"#ff8a48");if(r)r.ob({x:x+3.15,z:z-.35,r:.6,low:true});B.light(x,2.2,z+1.7,"#ffb068",8.5,2.3)}
/* painted woven carpet */
const rug=(P,x,z,w,h,cs)=>{const[a,b,c]=cs.map(rgb),g=P.c;g.save();g.translate(x,z);g.fillStyle="rgba(0,0,0,.35)";g.fillRect(-w/2-.06,-h/2+.02,w+.18,h+.14);g.fillStyle=css(a);g.fillRect(-w/2,-h/2,w,h);g.fillStyle=css(c);g.fillRect(-w/2+.42,-h/2+.36,w-.84,h-.72);g.strokeStyle=css(b,.85);g.lineWidth=.07;for(const k of[.16,.42])g.strokeRect(-w/2+k,-h/2+k*.86,w-2*k,h-1.72*k);g.fillStyle=css(b);for(let i=0;i<w*7;i++){g.fillRect(-w/2+i/7,-h/2-.12,.04,.14);g.fillRect(-w/2+i/7,h/2,.04,.14)}g.restore();for(const s of[-1,1])P.cloud(x+s*w*.27,z+.05,.62,s>0?0:PI,b,.7);P.lotus(x,z,min(w,h)*.24,[tone(a,1.2),b],{al:.8,la:.4,n:8});P.dabs(160,[tone(a,1.3),tone(c,.7)],{where:(X,Z)=>abs(X-x)<w/2-.1&&abs(Z-z)<h/2-.1?1:0,l0:.1,l1:.4,a0:.08,a1:.2,dir:()=>0})};

/* ---------------------------------------------------------------- the Old White Turtle: the shop stands on his shell */
function turtle(B,r,o={}){const W=r.w/2,D=r.d/2,sk=o.skin||"#b8b8a0",sd=o.dark||"#8c9080",y=o.y??-.9;
  ovalFloor(r,W+.6,D+.7,2.9,5);
  /* head on a long neck, laid over the rim so that he can watch his goods */
  const hx=-W+4.1,hz=-2.7;r.ob({x:hx+.3,z:hz+.1,r:1.5});r.ob({x:hx-1.8,z:hz-.5,r:1.2});r.ob({x:-W+.7,z:hz-1,r:1.3});
  B.a(tube([[-W-1.4,y-.5,hz-1.6],[-W-.5,.45,hz-1.35],[-W+.9,1.12,hz-1.0],[-W+2.4,1.12,hz-.55],[hx-.2,1.0,hz-.1]],1.35,.92,{n:18,m:12,ridge:.05,bump:.05}),sk,0,0,0,{grad:.4});for(let i=0;i<8;i++){const t=.12+i*.1;B.a(tor(1,.07,5,16,PI*1.1),sd,lerp(-W-.6,hx-.8,t+.1),.02+1.02*sin(min(1,t*1.3)*PI*.52),lerp(hz-1.4,hz-.1,t+.1),{s:[1.22-.30*t,1.16-.30*t,1],r:[0,PI/2-.25,-.15],ink:false})}
  B.g(hx,1.02,hz,.62,1.08,b=>{b.a(sph(16,11),sk,0,.05,.2,{s:[1.0,.78,1.1],grad:.35});b.a(sph(14,9),sk,0,-.10,.98,{s:[.80,.52,.72]});b.a(sph(10,7),sd,0,.12,1.52,{s:[.34,.22,.24]});for(const k of[-1,1])b.a(sph(5,4),"#3a3830",k*.13,.2,1.70,{s:.045,ink:false});b.a(tube([[-.80,-.14,.9],[-.5,-.22,1.38],[0,-.18,1.66],[.5,-.22,1.38],[.80,-.14,.9]],.04,.04,{n:12,m:4}),"#4a4438",0,0,0,{ink:false});
    for(const k of[-1,1]){b.a(sph(10,8),"#f4e8c4",k*.70,.30,.70,{s:.23});b.a(sph(8,6),"#5a3a1c",k*.80,.27,.82,{s:.13,ink:false});b.a(sph(5,4),"#ffffff",k*.83,.35,.90,{s:.04,glow:1,ink:false});b.a(sph(12,7),sk,k*.70,.42,.68,{s:[.31,.17,.31],r:[.3,0,-k*.3]});b.sway(.03,k*.6,.6,.6,b=>{for(let i=0;i<4;i++)b.a(sph(8,6),"#f6f2e8",k*(.50+i*.16),.66-i*.085-(i>2?.08:0),.70+.05*i,{s:[.17,.12-.012*i,.14],r:[0,0,-k*(.3+i*.25)]})})}
    b.sway(.04,0,-.4,1.2,b=>{for(let i=0;i<3;i++)b.a(sph(9,7),"#f0ecdc",(i-1)*.17,-.56-(i===1?.16:0),1.12,{s:[.17,.32,.16],r:[-.15,0,(i-1)*.18]})});for(let i=0;i<6;i++)b.a(rock(i),"#6f8f5c",cos(i*2.4)*.42,.70+.05*(i%2),-.15+sin(i*2.4)*.42,{s:[.28,.1,.26]});b.i("tuft",.1,.76,-.1,{s:1.2,c:"#8aa860"});lotusF(b,-.3,.72,-.25,.30,"#f4b0bc",.7,{ink:false})});
  /* paddles and tail */
  for(const[sx,sz,a]of[[-1,1,.55],[1,1,-.4],[1,-1,.35]])B.sway(.03,sx*(W-1.8),y,sz*(D-.8),b=>b.a(sph(14,8),sk,sx*(W+.3),y+.05,sz*(D+.5),{s:[2.7,.34,1.25],r:[0,sx*sz*-a,sx*-.12],grad:.4}));
  B.a(cone(.6,2.6,8),sk,W+1.6,y+.15,.4,{r:[0,0,-PI/2-.1]});for(const f of[[-W-1.4,-D*.4,1.2],[W+1.4,D*.4,1.2],[0,D+1.4,1]])r.foam.push(f);
  /* growth on the rim */
  along(r.outline,()=>1.15+B.rnd()*.5,(x,z,a)=>{B.g(x,0,z,a,1,b=>b.a(rb(1.25,.46,.8,.2),pick(B.rnd,["#a8a48c","#98967e","#b4ae96"]),0,-.12,.05,{r:[.2,0,0]}));if(B.rnd()<.35)B.i("tuft",x*.97,.08,z*.96,{s:1+B.rnd(),c:pick(B.rnd,["#7a9a5a","#93a868"])})})}
/* shell plates: one row along the spine, a ring of long plates around it */
const shellFloor=(P,r)=>{const W=r.w/2+.6,D=r.d/2+.7,q=P.rnd,cs=["#8e8f78","#9a9a80","#838870","#a2a088"].map(rgb);P.base(rgb("#4c5142"));const plate=(pts,c)=>{P.stone(pts,c,{n:4,crack:0,ink:1,iw:.16,ia:.7,e:.12});let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=pts.length;cz/=pts.length;for(let k=1;k<6;k++){const f=1-k*.17;P.path(pts.map(p=>[lerp(cx,p[0],f),lerp(cz,p[1],f)]));P.c.strokeStyle=css(tone(c,k%2?.72:1.2),.34);P.c.lineWidth=.05+.03*(k%2);P.c.stroke()}P.blob(cx,cz,1.5,[214,206,170],.16,.8)};
  const rx=W*.66,rz=D*.38,n=5,g=.07,zig=.55,hz=x=>rz*Math.sqrt(max(.1,1-Math.pow(x/(rx*1.32),2))),xs=i=>-rx+2*rx*i/n;for(let i=0;i<n;i++){const a=xs(i),b=xs(i+1),A=i?zig:-.35,C=i<n-1?zig:.35;plate([[a+g,-hz(a)],[(a+b)/2,-hz((a+b)/2)-.1],[b-g,-hz(b)],[b+C-g,0],[b-g,hz(b)],[(a+b)/2,hz((a+b)/2)+.1],[a+g,hz(a)],[a+A+g,0]],pick(q,cs))}
  /* the plates around: their inner corners follow the spine row */
  const inn=a=>{const c=cos(a),s=sin(a);let t=20;for(let k=0;k<24;k+=.1){const x=c*k,z=s*k;if(abs(x)>rx+.45||abs(z)>hz(clamp(x,-rx,rx))+.12){t=k;break}}return[c*(t+.05),s*(t+.05)]},oe=(a,f)=>{const c=cos(a),s=sin(a);return[Math.sign(c)*Math.pow(abs(c),.8)*W*f,Math.sign(s)*Math.pow(abs(s),.8)*D*f]};
  const N=16;for(let i=0;i<N;i++){const a0=i/N*TAU+.02,a1=(i+1)/N*TAU-.02,p=[];for(let k=0;k<=4;k++)p.push(inn(lerp(a0,a1,k/4)));for(let k=4;k>=0;k--){const o=oe(lerp(a0,a1,k/4),1.05);p.push(o)}plate(p,tone(pick(q,cs),.92))}
  for(let i=0;i<60;i++){const a=q()*TAU,e=.72+q()*.3;P.blob(cos(a)*W*e,sin(a)*D*e,.6+q()*1.2,rgb("#4f6a40"),.38,.65,q()*3)}P.dabs(1500,["#55703f","#6d8848","#43583a"].map(rgb),{where:(x,z)=>smooth(.66,1,hyp(x/W,z/D))*(.3+vn(x*2,z*2)),l0:.04,l1:.14,t0:.5,t1:.9,a0:.3,a1:.7});rug(P,r.rugx??1.2,1.3,5.4,3,r.rug||["#8a3428","#d8b060","#2f5a62"])};

/* ================================================================ region 0: the Heaven-Reaching River, a flooded shrine village at night */
const R_ST=["#66808a","#587078","#78909a","#4c646e","#8398a0"],R_TL=["#2f7480","#3b8a8c","#2a6078"],R_WD=["#6a5040","#5c4538","#78604c"];
/* cloud scrolls painted along the rim, broken off at the gates */
const scrollRim=(P,r,c,al=.4,o={})=>{const q=P.rnd,W=r.w/2-(o.in??1.25),D=r.d/2-(o.in??1.25),st=o.step||3.4,s=o.s||.95;const put=(x,z,a)=>{if(r.exits&&z<-D+1&&r.exitsOn!==false&&r.exits.some(e=>abs(e.x-x)<2.4))return;if(q()<(o.gap??.12))return;P.cloud(x,z,s*(.85+q()*.3),a,c,al,o.fill,o.fa??.3)};for(let x=-W+1.6;x<=W-1.6;x+=st){put(x,-D,0);put(x+st*.4,D,PI)}for(let z=-D+2.6;z<=D-2.4;z+=st){put(-W,z,-PI/2);put(W,z,PI/2)}};
const R_floor=(P,r,o={})=>{const q=P.rnd,W=r.w/2,D=r.d/2;P.base(rgb("#1c2f3a"));P.dabs(1200,["#1e3440","#2a4650","#13232e","#38505a"].map(rgb),{l0:.05,l1:.3,t0:.4,t1:.9,a0:.3,a1:.8});
  const deck=o.deck;if(deck!==1)P.pave({h:[.95,1.6],w:[1.1,2.7],cols:["#4a6470","#566f78","#435c6a","#627a80","#50696e"].map(rgb),where:(x,z)=>(!deck||!deck(x,z))&&fbm(x*.5+20,z*.5,r.sd+11)<.77,ang:o.ang??(r.sd%5-2)*.03,jit:.10,crack:.05,gap:.05,e:.06,n:3,iw:.10,ia:.6});
  if(deck)P.planks({h:[.52,.74],w:[2.6,5.4],cols:["#5e5048","#6a5a4e","#524640","#72645a"].map(rgb),where:deck===1?null:deck,vert:o.vert});
  const moss=(x,z)=>smooth(.54,.72,fbm(x*.22+3,z*.22,r.sd+4))*.7+smooth(W-3.4,W+1,abs(x))*.5+smooth(D-3,D+1,abs(z))*.35,mk=deck===1?.45:1;
  for(let i=0;i<34*mk;i++){const x=(q()*2-1)*P.X,z=lerp(P.Z0,P.Z1,q());if(moss(x,z)>.3+q()*.5)P.blob(x,z,.7+q()*1.4,rgb("#2f6a5e"),.38,.65,q()*3)}
  P.dabs(3400*mk,["#2f6656","#3f7c62","#28544c","#5a9070"].map(rgb),{where:(x,z)=>{const m=moss(x,z);return m<.42?0:m*m*(.35+vn(x*2.2,z*2.2,r.sd))},l0:.03,l1:.12,t0:.5,t1:.95,a0:.25,a1:.65});
  /* loose washes of ink so the stone reads as painted paper */
  for(let i=0;i<9;i++){const x=(q()-.5)*r.w,z=(q()-.5)*r.d,l=3+q()*5,a=(q()-.5)*.5,p=[];for(let k=0;k<=8;k++)p.push([x+cos(a)*l*(k/8-.5),z+sin(a)*l*(k/8-.5)+sin(k*.7)*.12]);P.brush(p,.5+q()*.8,q()<.6?rgb("#12242e"):rgb("#7f9aa0"),.10,{dry:5})}
  for(let i=0;i<8;i++){const x=(q()-.5)*r.w*.95,z=(q()-.5)*r.d*.95,s=1+q()*1.7,a=q()*2;for(let k=0;k<4;k++){const X=x+(q()-.5)*s*1.3,Z=z+(q()-.5)*s*.7;P.blob(X,Z,s*.8,[8,22,36],.40,.6,a);P.wet(X,Z,s*.75,.75,.55,a)}}
  for(const s of[-1,1])for(let i=0;i<5;i++)P.wet(s*(W+.2),(i-2)*r.d*.24,2.3,.7,1.1);if(o.rim!==0)scrollRim(P,r,rgb("#9cc4c8"),.34,{fill:rgb("#1e3a48"),fa:.35})};
const pads=(B,r,x,z,n=5,sp=1.6)=>{const q=B.rnd;for(let i=0;i<n;i++)B.i("pad",x+(q()-.5)*sp*2,-1.0+q()*.03,z+(q()-.5)*sp*1.5,{s:.8+q()*.7,c:pick(q,["#4f8f70","#3f7c6c","#6aa07a"])});if(q()<.75)B.i("lily",x+(q()-.5)*sp,-.96,z+(q()-.5)*sp,{s:1.1+q()*.5,c:pick(q,["#f6c8d0","#fbe8ea","#f0a4b4"])})};
const leafStand=(B,r,x,z,n=4)=>{const q=B.rnd;for(let i=0;i<n;i++)B.i("leafy",x+(q()-.5)*1.8,-1.05,z+(q()-.5)*1.4,{s:[.9+q()*.6,.8+q()*.45,.9+q()*.6],c:pick(q,["#4a9074","#3a7a68","#7ab088"])});if(q()<.7)lotusF(B,x+(q()-.5),.15+q()*.25,z+(q()-.5),.42,pick(q,["#f0a0b0","#fae0e4"]),q()<.4?.25:.7);r.foam.push([x,z,.5])};
const stilt=(B,r,x,z,h=1.4)=>{B.a(cyl(.13,.16,h+2,7),pick(B.rnd,R_WD),x,h/2-1.2,z,{r:[(B.rnd()-.5)*.12,0,(B.rnd()-.5)*.14]});B.a(tor(.16,.04,4,10),"#a88c68",x,h-.55,z,{r:[PI/2,0,0]});if(r)r.foam.push([x,z,.25])};
const boats=(B,x,z,n,sp=3)=>{const q=B.rnd;for(let i=0;i<n;i++){const X=x+(q()-.5)*sp*2,Z=z+(q()-.5)*sp;B.i("pboat",X,-.98,Z,{s:.85+q()*.35,c:pick(q,["#d8402c","#c8342a","#e05a38"])});B.halo(X,-.6,Z,1.5,"#ff8a48",.26);B.pool(X,Z+.3,2.2,1.6,"#ff7a3c",.22,0,-1.0)}};
KIT[0]={drop:3.2,cliff:"#3e5562",voidC:"#06141f",voidR:[.7,2.7],top:["#2f7a66",.5],sky:"#a8d0f0",rim:"#5f98c8",wind:1,hot:"#ff9a48",wet:"#a8d4f0",edge:[4,12,22],
  sheet:{mode:0,y:-1.05,a:"#041222",b:"#14506e",c:"#b8dcf0",river:[3,2.6,.55,0]},
  mood:{bg:"#081828",fogNear:25,fogFar:49,sky:"#8fbce8",ground:"#24344c",hemi:1.08,sun:"#cfe2ff",sunI:2.3,sunDir:[-.5,1,.25],tint:"#f4faff",lift:"#02080e",sat:1.13,con:1.06,vig:.72,bloom:.85},
  floor:(P,r,d)=>R_floor(P,r,d.fl||{}),
  motes:()=>[{kind:3,n:40,size:.12,c1:"#ffd890",c2:"#a8f0e0",low:-.4},{kind:0,n:16,size:.08,c1:"#f0a8b8",c2:"#fbe0e4",low:-1}],
  dress(B,r,def){const q=B.rnd,W=r.w/2,D=r.d/2,O=r.outline,deck=def.fl&&def.fl.deck===1,ex=(x,k=3.0)=>r.exits.some(e=>abs(e.x-x)<k);
    if(def.rim!==0)along(O,()=>deck?1.5+q()*.3:1.05+q()*.35,(x,z,a)=>{if(z<-D-1&&ex(x,1.6))return;const n=z>D-.5;if(deck){B.g(x,0,z,a,1,b=>b.a(rb(1.75,.24,.34,.06),pick(q,R_WD),0,-.04,0,{r:[0,(q()-.5)*.05,(q()-.5)*.03]}));if(q()<.42)stilt(B,r,x,z+(n?.25:-.1),n?.5:.95+q()*.4);return}if(q()<.14)return;B.g(x,0,z,a,1,b=>b.a(rb(1.14,.40,.66,.10),pick(q,R_ST),0,n?-.07:-.0+q()*.05,0,{r:[(q()-.5)*.08,(q()-.5)*.10,(q()-.5)*.05]}))});
    for(const h of r.holes)along(h,()=>.95+q()*.2,(x,z,a)=>B.g(x,0,z,a,1,b=>b.a(rb(1.0,.30,.42,.08),deck?pick(q,R_WD):pick(q,["#7f98a0","#8ea6a8","#6c868e"]),0,.02+q()*.04,0,{r:[0,(q()-.5)*.06,0]})));
    /* village between the gates, standing up to its windows in the river */
    if(!def.noFar){let x=-W-4;while(x<W+5){const w=3+q()*1.6,c=x+w/2;if(ex(c,2.5+w/2)){const n=r.exits.find(e=>abs(e.x-c)<2.5+w/2);x=max(x+.4,n.x+2.55);const nx=r.exits.filter(e=>e.x>x+.1).map(e=>e.x-2.55).concat(W+6).sort((a,b)=>a-b)[0];if(nx-x<w){if(nx-x>1.1)gwall(B,(x+nx)/2,-D-1.0,nx-x,1.5+q()*.5,0,{win:nx-x>1.8?"#ffb870":0,tile:pick(q,R_TL)});x=nx+.01}continue}
        hall(B,c,-1.5,-D-3.0-q()*.6,0,w,2.4,2.0+q()*.5,{lit:.45,c:pick(q,R_TL),rh:1.05,glow:"#ffb468",wall:pick(q,["#a8b0ac","#98a4a4"]),post:"#7a3430"});r.foam.push([c,-D-2.2,1.2]);x+=w+.7+q()*.8}
      for(let i=0;i<4;i++){const c=(i-1.5)*r.w*.36+q()*2;roof(B,c,-1.1,-D-7.4-q()*1.5,(q()-.5)*.4,2.2+q()*.6,1.7,1.2,1.3,pick(q,R_TL))}}
    /* roofs and stilts of the drowned streets on both sides */
    if(!def.noSide)for(const s of[-1,1]){const n=2+(q()*2|0);for(let i=0;i<n;i++){const z=-D+3+i*(r.d-3)/n+q()*1.5,x=s*(W+4.3+q()*1.2);const k=q();if(k<.5){roof(B,x,-1.25-q()*.3,z,PI/2+(q()-.5)*.5,2.0+q()*.5,1.6,1.1,1.25,pick(q,R_TL),{fin:"#2c5a62"});r.foam.push([x,z,1.7])}else if(k<.75){sampan(B,s*(W+2.6),-1.2,z,(q()-.5)*.6,.95,{hood:1});lampion(B,s*(W+2.6),1.1,z-1.7,.7,"#ff8a48",{light:1,r:5,p:1.2});B.a(cyl(.04,.05,2.4,5),R_WD[0],s*(W+2.6)+.1,-.1,z-1.7);r.foam.push([s*(W+2.6),z,1.0])}else for(let j=0;j<5;j++)stilt(B,r,s*(W+1.8+q()*2.4),z+(q()-.5)*3,.6+q()*1.0)}
      for(let i=0;i<3;i++)leafStand(B,r,s*(W+1.7+q()*.8),-D+2.5+i*r.d*.33+q()*2,3+q()*3)}
    for(let i=0;i<14;i++){const a=q()*TAU,x=cos(a)*(W+3.2+q()*3),z=sin(a)*(D+2.8+q()*2.5);if(abs(x)<W+1.6&&abs(z)<D+1.7)continue;pads(B,r,x,z,3)}
    boats(B,-W-2.6,D*.35,3,1.4);boats(B,W+2.8,-D*.25,3,1.4);boats(B,-W*.3,D+2.5,4,3.4);boats(B,W*.5,D+2.4,2,2);if(!def.noFar)boats(B,3,-D-4.6,3,2.4);
    const free=(x,z)=>inside(O,x,z)&&!r.obstacles.some(o=>o.r?hyp(o.x-x,o.z-z)<o.r+.3:abs(o.x-x)<o.hw+.3&&abs(o.z-z)<o.hd+.3)&&!r.exits.some(e=>hyp(e.x-x,e.z-z)<2);
    for(let i=0;i<30;i++){const s=q()<.5?-1:1,x=q()<.6?s*(W-.3-q()*1.0):(q()-.5)*r.w,z=abs(x)>W-1.6?(q()-.5)*r.d:s*(D-.2-q()*.5);if(!free(x,z))continue;q()<.6?B.i("tuft",x,0,z,{c:pick(q,["#4c8468","#6a9a6c","#3f7460"]),s:.9+q()*.7}):B.i("rub",x,0,z,{c:pick(q,R_ST),s:.6+q()*.6})}
    /* moonlight, mist and painted clouds */
    for(let i=0;i<4;i++)B.shaft((i-1.5)*r.w*.24+q()*2,-.2,-D+1+q()*r.d*.55,1.8+q()*1.6,9,"#9cc8f0",.045+q()*.025,-.5);
    for(let i=0;i<8;i++){const s=i%2?1:-1;B.mist(s*(W+2.5+q()*4),-.55,(q()-.5)*r.d*1.2,9+q()*5,5+q()*3,"#4a7896",.28)}for(let i=0;i<4;i++)B.scroll((i-1.5)*r.w*.32+q()*2,1.0+q()*.5,-D-5.6-q()*1.5,7+q()*3,"#7ca8c8",.42);for(const s of[-1,1])for(let i=0;i<2;i++)B.scroll(s*(W+4.0+q()*1.6),.55,-D*.5+i*D+q()*2,4.6+q()*1.6,"#6c9cc0",.36)}};
/* moonlight falling through a round window */
const moonPool=(B,x,z,s=1,a=.22)=>B.pool(x,z,5.2*s,4*s,"#90c4f4",a,.3);
/* moon gate: a round opening in a plastered wall, two half moon leaves */
const circ=(R,y,n=40)=>Array.from({length:n},(_,i)=>{const a=-PI/2+i/n*TAU;return[cos(a)*R,y+sin(a)*R]});
GATE[0]={shape:circ(1.44,1.56),door(part,g){part(b=>{const w=K("moonwall",()=>{const s=new T.Shape();s.moveTo(-2.3,0);s.lineTo(2.3,0);s.lineTo(2.3,3.35);s.lineTo(-2.3,3.35);const h=new T.Path();h.absarc(0,1.56,1.45,0,TAU,true);s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:16});g.translate(0,0,-.25);return g});b.a(w,"#c2c4b8",0,0,0,{grad:.5});b.a(tor(1.5,.13,7,36),"#2f7480",0,1.56,.28,{});b.a(tor(1.5,.035,5,36),GOLD,0,1.56,.42,{glow:-.8,ink:false});b.a(rb(4.7,.4,.72,.08),"#5a7078",0,.12,0);
      roof(b,0,3.4,-.42,0,2.7,.86,2.15,.62,"#2f7480",{lift:.34,rc:"#24505c",pearl:"#f0e4c8",pg:.5});for(const k of[-1,1]){b.a(rb(.42,3.5,.66,.08),"#8c3a30",k*2.2,1.75,0);lampion(b,k*2.2,3.2,.62,.72,"#ff7a40",{light:k>0,r:4.6,p:1.0});for(let i=0;i<3;i++)b.a(tube(at3(k*1.86,.55+i*.09,.29,.34-.08*i),.022,.022,{n:14,m:4}),"#6c8c94",0,0,0,{ink:false})}b.a(rb(3.0,.14,1.4,.06),"#7a9098",0,.02,.8)});g.fix=g.doors.pop();
    for(const k of[-1,1])part(b=>{const s=new T.Shape();s.absarc(0,0,1.42,PI/2,PI/2+PI,false);if(k>0){/* right half */}const e=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:18});b.a(e,"#a83a28",-k*1.42,1.56,-.06,{s:[k<0?1:-1,1,1],grad:.35});for(let i=0;i<3;i++)for(let j=0;j<4;j++){const X=.24+i*.36,Y=-.84+j*.56;if(hyp(X,Y)<1.28)b.a(sph(7,5),GOLD,-k*1.42+k*X,1.56+Y,.1,{s:.075,glow:-.9})}b.a(tor(.17,.04,5,12),GOLD,-k*1.42+k*.2,1.42,.15,{glow:-.9})},k*1.42)},
  move(g,k){g.doors[0].rotation.y=k*1.95;g.doors[1].rotation.y=-k*1.95}};
/* small cloud curl as 3d points */
const at3=(x,y,z,r)=>Array.from({length:12},(_,i)=>{const t=i/11,a=PI*.9+t*1.4*TAU,e=r*(1-t*.8);return[x+cos(a)*e,y+sin(a)*e,z]});

/* inlaid medallion: lotus inside a ring of clouds */
const R_medal=(P,x,z,R,o={})=>{const d=rgb("#18303c"),g=rgb(o.g||"#8cc4c0"),c=rgb("#d0b478");P.rings(x,z,.2,R,{h:[.7,1.0],w:[1.0,1.7],cols:["#5e7c84","#6c8a8c","#527078"].map(rgb),crack:.03,n:2,ink:0});P.ring(x,z,R+.05,.36,d,.85);P.ring(x,z,R+.05,.12,g,.8);P.ring(x,z,R*.60,.16,d,.7);P.ring(x,z,R*.60,.055,c,.8);const n=Math.round(R*2.1);for(let i=0;i<n;i++){const a=i/n*TAU;P.cloud(x+cos(a)*R*.80,z+sin(a)*R*.80,R*.15,a+PI/2,g,.6)}P.lotus(x,z,R*.52,["#b07a88","#c898a0","#d8b4b4"].map(rgb),{al:.75,la:.5,line:c})};
LAY[0]=[
 {id:"ferry",name:"The Ferry Shrine",sub:"No boat has crossed since the fish moved in",size:[30,21],build(B,r){
   censer(B,r,0,-2.2,1.25,{});stele(B,r,-8.2,-4.4,1.05,.25);stele(B,r,8.4,-4.2,1.0,-.25);lampPole(B,r,-10.4,3.6,2.6,1);lampPole(B,r,10.6,3.4,2.6,-1);
   for(const s of[-1,1]){r.ob({x:s*5.6,z:3.8,r:.8,low:true});jar(B,s*5.4,0,3.7,.95,"#3f6a72",RED[0]);jar(B,s*6.1,0,4.1,.7,"#5c4a3c","#d8c090")}
   r.paint.push(P=>R_medal(P,0,-2.2,3.9));moonPool(B,-4.6,1.4,1.1);moonPool(B,5,-1,.9)}},
 {id:"pier",name:"Lotus Pier",sub:"The planks complain, the flower does not",size:[28,20],fl:{deck:1},build(B,r){
   r.holes.push(ellPts(4.0,2.3,24,0,-.6,2.6));r.ob({x:0,z:-.6,hw:3.0,hd:2.1,low:true,void:1});r.ob({x:-3.05,z:-.6,r:1.0,low:true,void:1});r.ob({x:3.05,z:-.6,r:1.0,low:true,void:1});
   lotusF(B,0,-.75,-.7,1.75,"#f2a2b4",.85,{heart:1.6});B.light(0,1.3,-.2,"#ffc0a8",8,2.4,.1);B.halo(0,.3,-.6,4.4,"#ff9ab0",.22);r.foam.push([0,-.7,.9]);for(const p of[[-2.6,.2],[2.5,-1.6],[2.7,.5],[-2.3,-1.8]])pads(B,r,p[0],p[1],2,.5);
   for(const[x,z]of[[-9,-4.4],[9.2,-4.2],[-9.2,4.4],[9,4.6]]){r.ob({x,z,r:.75,low:true});for(let i=0;i<3;i++)B.a(cyl(.2,.22,1.0+i*.22,8),R_WD[i],x+cos(i*2.1)*.28,.45+i*.1,z+sin(i*2.1)*.28);B.a(tor(.55,.07,5,16),"#b89868",x,.5,z,{r:[PI/2,0,0]});B.a(tor(.54,.07,5,16),"#a88858",x,.64,z,{r:[PI/2,.1,0]})}lampPole(B,r,-11.4,0,2.6,1);lampPole(B,r,11.4,0,2.6,-1);
   sampan(B,-r.w/2-1.9,-1.15,2.2,.1,1,{hood:1});rope(B,[-r.w/2-1.3,-.2,3.6],[-9.4,.6,4.4],.35);moonPool(B,-5.4,3,1);
   r.paint.push(P=>{P.ring(0,-.6,5.4,.12,rgb("#c8a868"),.35);for(let i=0;i<12;i++){const a=i/12*TAU;P.cloud(cos(a)*6.0,-.6+sin(a)*4.9,.55,a+PI/2,rgb("#a8c8c4"),.38)}})}},
 {id:"altar",name:"The Altar of Two Chairs",sub:"One boy, one girl, every autumn. Not this one",size:[27,22],build(B,r){
   const z=-4.4;r.ob({x:0,z,hw:2.5,hd:1.25,low:true});B.g(0,0,z,0,1,b=>{b.a(rb(5.2,.3,2.7,.08),"#58707a",0,.15,0);b.a(rb(3.4,.9,1.0,.05),"#a83a28",0,.75,-.45);b.a(rb(3.6,.12,1.2,.04),"#c89858",0,1.24,-.45);b.a(rb(1.1,.7,.05,.02),GOLD,0,.8,.08,{glow:-.6});for(const s of[-1,1]){/* small chairs */b.g(s*1.75,.3,.62,s*-.25,1,b=>{b.a(rb(.62,.08,.56,.03),RED[0],0,.46,0);b.a(rb(.62,.66,.08,.03),RED[1],0,.84,-.26);for(const k of[-1,1])for(const j of[-1,1])b.a(rb(.07,.46,.07,.02),RED[1],k*.26,.23,j*.22);b.a(sph(8,6),s<0?"#d8b058":"#e88a98",0,.56,.02,{s:[.2,.09,.2]})})}
     basket(b,-1.0,1.3,-.45,.6,"#a88450",["#f0a078","#f4b48c"]);basket(b,1.0,1.3,-.45,.6,"#a88450",["#e8d8c0","#f0e8d8"]);censer(b,null,0,-.45,.42,{y:1.28,light:0});for(const s of[-1,1])b.a(cyl(.09,.12,3.3,7),RED[1],s*2.4,1.8,-1.0)});lampLine(B,[-2.4,3.3,z-1],[2.4,3.3,z-1],5,.45,["#ff7a3c"],.52);charmLine(B,[-2.4,2.6,z-.98],[2.4,2.6,z-.98],9,.3);B.light(0,2.0,z+1.4,"#ff9a58",9,2.7);
   for(const[x,zz]of[[-7.6,1.8],[7.6,1.8]]){r.ob({x,z:zz,r:1.35,low:true});B.a(lathe("basin",[[0,0],[1.1,0],[1.35,.5],[1.42,.68],[1.2,.7],[1.12,.5],[0,.46]],20),"#6c868e",x,0,zz);B.a(disc(20),"#1d5a70",x,.52,zz,{s:1.14,ink:false,glow:.12});for(let i=0;i<4;i++)B.i("pad",x+cos(i*1.7)*.55,.55,zz+sin(i*1.7)*.5,{s:.5,c:"#4f8f70"});lotusF(B,x,.56,zz,.6,"#f4b0bc",.7,{glow:.12})}
   lampPole(B,r,-10.6,-3.6,2.6,1);lampPole(B,r,10.6,-3.6,2.6,-1);for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(2.7+i*.1),zz=-1.2+i*2.6;B.i("pboat",x,.03,zz,{s:.75,c:"#d8402c",r:[0,s*.4,0]});B.halo(x,.4,zz,1.3,"#ff8a48",.24)}
   r.paint.push(P=>{const a=rgb("#74343a"),d=rgb("#4a242e"),g=rgb("#c8a058");P.c.save();P.path([[-1.9,-4],[1.9,-4],[1.85,8.6],[1.1,9.3],[.4,8.7],[-.4,9.4],[-1.1,8.9],[-1.9,9.2]]);P.c.clip();P.c.fillStyle=css(a,.9);P.c.fillRect(-3,-5,6,16);P.dabs(420,[a,d,rgb("#905048")],{where:(x,z)=>abs(x)<2?1:0,l0:.1,l1:.6,a0:.1,a1:.32,dir:()=>PI/2});for(let i=0;i<4;i++)P.cloud(0,-1.2+i*2.8,.95,0,g,.5);for(const s of[-1,1]){P.brush([[s*1.6,-4],[s*1.58,2],[s*1.6,9]],.12,g,.6,{even:1});P.line([[s*1.38,-4],[s*1.38,9]],.04,g,.45)}P.c.restore()})}},
 {id:"nets",name:"The Net Yard",sub:"Well mended nets. The fish are still winning",size:[31,21],fl:{deck:(x,z)=>x>3.4||z>4.6},build(B,r){
   netRack(B,r,-6.4,-3.2,3.6,.12);netRack(B,r,3.4,-4.6,3.4,-.1);netRack(B,r,9.8,1.6,3.2,PI/2-.1);
   sampan(B,-2.6,1.25,2.6,1.15,1.05,{rz:PI,c:"#64503e"});r.ob({x:-3.9,z:3.15,r:1.05,low:true});r.ob({x:-2.5,z:2.55,r:1.15,low:true});r.ob({x:-1.2,z:1.95,r:1.05,low:true});
   r.ob({x:7.6,z:-4.4,r:1.1,low:true});basket(B,7.2,0,-4.6,1.2);basket(B,8.2,0,-4.0,.95,"#a88450",["#9cc0cc","#c8d8d8"]);jar(B,7.7,0,-5.2,.8,"#3f6a72");r.ob({x:-11.6,z:3.2,r:1.0,low:true});crate(B,-11.7,0,3.1,.95,.3);basket(B,-11.7,.95,3.1,.7);jar(B,-12.4,0,4.2,.8);
   lampPole(B,r,-11.4,-4.4,2.6,1);lampPole(B,r,5.4,4.2,2.5,1);B.light(-2,1.7,-1,"#8fc4f0",7,1.2,0);
   r.paint.push(P=>{for(let i=0;i<7;i++){const x=-9+i*2.1+P.rnd(),z=-.6+(P.rnd()-.5)*2;P.brush([[x,z],[x+.5,z-.12],[x+1.0,z+.06],[x+1.3,z-.16]],.16,rgb("#9cc0c8"),.22)}P.cloud(0,-1,1.8,0,rgb("#9cc4c8"),.28)});moonPool(B,1.4,-1.8,1.2)}},
 {id:"bridge",name:"The Bridge That Gave Up",sub:"Halfway over, it thought better of it",size:[29,22],build(B,r){
   cutCorners(r,[.7,.7,2.2,.7],[0,0,[7,6],0]);for(let i=0;i<5;i++)B.a(rb(6.2-i*.5,.3,.9,.08),pick(B.rnd,R_ST),-r.w/2+3.2,-.3-i*.26,r.d/2-5.3+i*.8);
   /* hump bridge climbing out over the right edge */const bz=-3.6,x0=4.6;r.ob({x:9.7,z:bz,hw:5.0,hd:1.55});for(let i=0;i<9;i++){const x=x0+i*1.16,y=2.7*sin(min(1,(i+.6)/9.6)*PI*.5);B.a(rb(1.24,.34,2.9,.07),pick(B.rnd,R_ST),x,y+.02,bz,{r:[0,0,.30*cos((i+.5)/10*PI*.5)]});if(y>.5)B.a(rb(1.15,y,2.5,.1),pick(B.rnd,["#4c646e","#587078"]),x,y/2-.12,bz,{grad:.6});for(const k of[-1,1])if(!(i>6&&k<0)){B.a(rb(.24,.95,.24,.05),"#8ea6a8",x,y+.55,bz+k*1.3);B.a(rb(1.22,.14,.18,.04),"#7f98a0",x,y+.80,bz+k*1.3,{r:[0,0,.30*cos((i+.5)/10*PI*.5)]});if(i%2)B.a(sph(8,6),"#a8bcbc",x,y+1.12,bz+k*1.3,{s:.16})}}B.a(cyl(.95,.95,2.56,20),"#0c1a24",10.6,.35,bz,{r:[PI/2,0,0],ink:false,j:0});B.a(tor(1.0,.13,5,22,PI),"#8ea6a8",10.6,.35,bz+1.28);
   for(let i=0;i<4;i++)B.a(rock(i),pick(B.rnd,R_ST),r.w/2+1.4+i*.7,-1.0,bz+1.6+cos(i*2)*.7,{s:.55+B.rnd()*.4});
   stele(B,r,-7.6,-4.4,1.05,.3);lampPole(B,r,-1.6,-5.6,2.6,-1);lampPole(B,r,10.8,3.4,2.6,-1);r.ob({x:2.6,z:3.6,r:1.0,low:true});B.a(rock(2),R_ST[1],2.6,.2,3.6,{s:[.95,.5,.75]});B.i("tuft",2.4,.5,3.6,{s:1.4,c:"#4c8468"});B.a(rock(4),R_ST[3],3.5,.1,4.1,{s:.4});
   r.paint.push(P=>R_medal(P,-2.6,-.4,3.0));moonPool(B,4,1.6,1)}}
];
LAY[0].rest={id:"rest",name:"The Dry Kitchen",sub:"One floor above the flood, and the soup is on",size:[24,18],fl:{deck:1},build(B,r){
  soupPot(B,r,0,-1.4,1.05);foodTable(B,r,4.5,-3.0,-.28);r.ob({x:-4.5,z:-3.4,r:1.0,low:true});luggage(B,null,-4.4,-3.4,.3,.95);mat(B,-3.7,1.2,1.4,2.4,.6,["#5f8a86","#d8c498","#8a3f3a"]);mat(B,3.6,1.5,1.4,2.4,-.6,["#8a3f3a","#d8c498","#41606e"]);
  washing(B,[-8.6,2.6,-5.6],[-3.6,2.7,-6.6],[["robe","#c88a40","#7a3a2c"],["socks","#d8d0bc"],["pants","#6a4a70","#d8b060"]]);for(const[x,z]of[[-8.6,-5.6],[-3.6,-6.6]]){B.a(cyl(.07,.09,2.8,6),R_WD[0],x,1.35,z);r.ob({x,z,r:.35})}lampLine(B,[3.2,3.2,-r.d/2+.2],[10,3.2,-r.d/2+1],4,.4);
  r.ob({x:9.2,z:-4.6,r:1.2,low:true});jar(B,8.9,0,-4.9,1);jar(B,9.7,0,-4.2,.8,"#3f6a72","#d8c090");sack(B,8.4,0,-4.0,.9);r.ob({x:-9.4,z:3.2,r:1.0,low:true});crate(B,-9.4,0,3.1,1,.2);basket(B,-9.4,1,3.1,.7,"#a88450",["#f0a078"]);lampPole(B,r,9.4,3.4,2.5,-1);
  r.paint.push(P=>P.blob(0,-.8,5.6,rgb("#c87a3a"),.26))}};
LAY[0].shop={id:"shop",name:"The Old White Turtle, Moored",sub:"Mind the tail. He has been waiting a long time",size:[24,18],exits:[-.25,0,.25],rim:0,noSide:true,rug:["#8a3428","#d8b060","#2f5a62"],floor:shellFloor,build(B,r){
  r.rug=["#8a3428","#d8b060","#2f5a62"];turtle(B,r);stall(B,r,1.7,-2.9,["#2f7480","#e4d8b4"]);lampPole(B,r,8.6,1.6,2.4,-1);for(const s of[-1,1])for(let i=0;i<4;i++)leafStand(B,r,s*(r.w/2+3+B.rnd()*2),-6+i*4,5);roof(B,r.w/2+6,-1.2,-3,1.3,2.3,1.7,1.2,1.3,R_TL[0])}};
LAY[0].event={id:"event",name:"The Empty Basket",sub:"Woven before breakfast, to catch one fish",size:[25,19],build(B,r){
  r.holes.push(ellPts(3.1,2.4,22,0,-2.2,2.3));r.ob({x:0,z:-2.2,r:2.4,low:true,void:1});r.ob({x:-1.2,z:-2.2,r:1.9,low:true,void:1});r.ob({x:1.2,z:-2.2,r:1.9,low:true,void:1});
  /* bamboo tripod with a fish basket hanging open above the pool */for(const[x,z]of[[-2.9,-3.6],[2.9,-3.6],[0,-5.4]])B.a(tube([[x,-1,z],[x*.5,2.4,lerp(z,-2.6,.5)],[x*.03,4.6,-2.6]],.10,.07,{n:12,m:7,bump:.12}),"#8fa85c");B.a(tor(.2,.07,5,10),"#a88c68",0,4.5,-2.6,{r:[PI/2,0,0]});
  B.sway(.05,0,4.4,-2.5,b=>{b.a(cyl(.025,.025,1.5,5),"#c8a870",0,3.75,-2.5);b.g(0,.95,-2.4,.3,1.15,b=>b.tilt(.22,0,.12,b=>{b.a(lathe("fishbasket",[[0,.1],[.42,.08],[.62,.3],[.80,.7],[.98,1.0],[1.06,1.02],[.90,.72],[.70,.3],[.46,0],[0,0]],20),"#b48c50",0,0,0,{grad:.5});for(let i=0;i<6;i++)b.a(tor([.52,.65,.75,.84,.93,1.02][i],.042,4,24),i%2?"#dcb878":"#8a6636",0,.10+i*.18,0,{r:[PI/2,0,0]});for(let i=0;i<14;i++){const a=i/14*TAU;b.a(tube([[cos(a)*.50,.02,sin(a)*.50],[cos(a)*.76,.5,sin(a)*.76],[cos(a)*1.05,1.04,sin(a)*1.05]],.035,.035,{n:6,m:4}),i%2?"#dcb878":"#a07c44",0,0,0,{ink:false})}b.a(tor(1.04,.075,6,26),"#e0c088",0,1.03,0,{r:[PI/2,0,0]});b.a(tor(1.02,.055,5,20,PI),"#e0c088",0,1.03,0,{s:[1,1.35,1]});b.a(tor(.13,.05,5,10),"#a88c68",0,2.42,0);
b.a(sph(12,8),"#ffd890",0,.62,0,{s:[.62,.16,.62],glow:.7,ink:false,j:0})}))});
  B.light(0,2.0,-1.0,"#ffd488",9,2.7);B.halo(0,2.1,-2.2,4.4,"#ffd080",.26);for(let i=0;i<9;i++)B.a(sph(5,4),"#a8e0f0",cos(i*2.4)*.7,.9-i*.18,-2.2+sin(i*2.4)*.4,{s:.05,glow:1.4,ink:false});lotusF(B,-1.6,-.95,-1.5,.7,"#f2a2b4",.8);lotusF(B,1.7,-.95,-2.9,.6,"#fae0e4",.7);pads(B,r,.8,-1.2,2,.6);pads(B,r,-1.4,-3.2,2,.6);
  stele(B,r,-8.6,-3.4,1,.4);lampPole(B,r,8.8,-3.6,2.6,-1);r.paint.push(P=>{for(let i=0;i<4;i++)P.ring(0,-2.2,3.9+i*1.45,.10,rgb("#9cd0d0"),.42-i*.09);for(let i=0;i<9;i++){const a=PI*.08+i/8*PI*.84;P.cloud(cos(a)*5.4,-2.2+sin(a)*5.0,.7,a+PI/2,rgb("#9cc4c8"),.42)}})}};
LAY[0].boss={id:"boss",name:"The Stolen Palace",sub:"The turtle built it. The goldfish moved in",size:[33,24],noFar:true,exits:[-.27,0,.27],fl:{rim:0},build(B,r){const q=B.rnd,D=r.d/2,W=r.w/2;
  cutCorners(r,[.7,.7,2.6,.7],[[4.6,4.4],[4.6,4.4],[4.6,3.8],[4.6,3.8]]);
  /* palace front in two halves; the gates stand between them */
  for(const s of[-1,1])for(const[cx,w]of[[4.45,3.6],[13.6,4.2]]){hall(B,s*cx,-.4,-D-2.2,0,w,2.4,2.5,{lit:1,glow:"#ffb870",c:"#c88a3c",post:RED[0],wall:"#2f5a66",base:"#7f98a0",rh:1.15,ro:{rc:"#8a4a2c",pearl:"#fff0d8",pg:1.2,gl:-.25}});B.light(s*cx,2,-D+.8,"#ffa868",7,1.6)}
  /* coral and shells at the corners, and his weapon grown huge: lotus buds on stalks */
  for(const s of[-1,1]){for(const f of[-1,1]){const x=s*(W-1.6),z=f*(D-1.4);for(let i=0;i<4;i++){const a=i*1.6+q();B.a(tube([[x+cos(a)*.3,-1.2,z+sin(a)*.3],[x+cos(a)*.8,.2,z+sin(a)*.6],[x+cos(a+.4)*1.2,(f>0?.5:1.4)+q()*.4,z+sin(a+.4)*.8]],.2,.06,{n:8,m:6,bump:.2}),pick(q,["#c8504a","#d8745c","#a83c48"]));B.a(tube([[x+cos(a)*.7,.0,z+sin(a)*.55],[x+cos(a-.7)*1.3,(f>0?.3:.9),z+sin(a-.7)*.9]],.12,.04,{n:6,m:5}),"#d8745c")}}}
  for(const[x,z]of[[-10.4,-4.4],[10.4,-4.4],[-10.4,5],[10.4,5]]){r.ob({x,z,r:1.0});B.a(lathe("lplinth",[[0,.5],[.8,.5],[.95,.36],[.8,.2],[1.05,.1],[1.05,0],[0,0]],16),"#7f98a0",x,0,z);B.a(tube([[x,.4,z],[x+.06,.9,z],[x,1.3,z]],.1,.08,{n:5,m:6}),"#4f8f70");lotusF(B,x,1.2,z,.95,"#f4a8b8",.18,{glow:.35});B.light(x,2.2,z+.4,"#ff9ab0",7.5,1.9,.12);B.halo(x,1.8,z,3.2,"#ff90a8",.22)}
  r.paint.push(P=>{const d=rgb("#14283a"),g=rgb("#d0a860"),t=rgb("#8cc8cc");P.scales(0,.4,6.2,8.8,1.35,["#3f6878","#4a7884","#355a70","#5a8a8c"].map(rgb),{line:g,la:.42});P.rings(0,.4,.4,6.0,{h:[1.2,1.5],w:[1.6,2.4],cols:["#506e7a","#5c7c84","#48646f"].map(rgb),crack:.03,ink:0});for(const[R,w]of[[9.5,.6],[6.1,.34],[3.3,.26]]){P.ring(0,.4,R,w,d,.88);P.ring(0,.4,R,w*.34,g,.8)}for(let i=0;i<9;i++){const a=i/9*TAU;P.cloud(cos(a)*4.65,.4+sin(a)*4.65,.85,a+PI/2,t,.6)}P.lotus(0,.4,2.9,["#a86a7c","#c08c98","#d8b4b8"].map(rgb),{al:.8,la:.6});for(let i=0;i<12;i++){const a=i/12*TAU;P.wet(cos(a)*11.4,sin(a)*9.2,2.4,.85,.6,a)}})}};

/* ================================================================ region 1: the Flaming Mountains, ochre rock, rivers of fire, cool violet shade */
const F_RK=["#8a5a44","#a06a48","#74493f","#b47c50"],F_CR=[["#6e4a44","#a85c38","#c8864a"],["#74504a","#96503a","#b87844"],["#6a4648","#b0683c","#d09a58"]],F_BK=["#33262e","#3e2e34","#2a2028"];
IG.emb=B=>{for(let i=0;i<4;i++)B.a(rock(i),i%2?"#ff8a34":"#2a1a1c",cos(i*1.7)*.16,.05,sin(i*1.7)*.16,{s:.06+i*.014,glow:i%2?1.0:0})};
IG.dry=B=>{B.jit=.2;for(let i=0;i<7;i++)blade(B,cos(i*2.4)*.08,sin(i*2.4)*.08,.3+B.rnd()*.3,.035,"#ffffff",.35+B.rnd()*.4,i*2.4)};IG.dry.dbl=1;
IG.chip=B=>{B.a(rb(.5,.12,.34,.04),"#ffffff",0,.05,0,{r:[.05,.3,0]});B.a(rb(.3,.1,.26,.04),"#e0d8d0",.42,.04,.2,{r:[0,.9,.06]});B.a(rock(3),"#d8d0c8",-.36,.05,.2,{s:.12})};IG.chip.cast=1;
/* pagoda tree burnt to charcoal, embers still in the bark */
function burntTree(B,r,x,z,s=1,h=3,o={}){const q=B.rnd,y=o.y||0;if(r)r.ob({x,z,r:.75*s});const lx=(q()-.5)*1.2*s,top=[x+lx,y+h*.62,z+.1];B.a(tube([[x,y-.9,z],[x+.05,y+.15,z],[x-lx*.35,y+h*.32,z+.05],top],1,1,{n:12,m:9,ridge:.26,bump:.12,twist:2.4,rf:t=>s*(t<.3?lerp(.74,.40,smooth(0,.3,t)):lerp(.40,.25,(t-.3)/.7))}),F_BK[0],0,0,0,{grad:.15});
  for(let i=0;i<4;i++){const a=i/4*TAU+q();B.a(tube([[x+cos(a)*s*.35,y+.35*s,z+sin(a)*s*.35],[x+cos(a)*s*.9,y+.10,z+sin(a)*s*.8],[x+cos(a+.3)*s*1.4,y-.25,z+sin(a+.3)*s*1.2]],s*.2,s*.05,{n:6,m:6,ridge:.2}),F_BK[1])}
  for(let i=0;i<5;i++){const a=i*2.4+q(),l=(.8+q()*.7)*s,e=[top[0]+cos(a)*l*1.1,top[1]+.5*s+q()*.9*s,top[2]+sin(a)*l*.8];B.a(tube([top,[lerp(top[0],e[0],.5),lerp(top[1],e[1],.35),lerp(top[2],e[2],.55)],e,[e[0]+cos(a+.8)*l*.5,e[1]+.35*s,e[2]+sin(a+.8)*l*.35]],s*.17,s*.035,{n:9,m:6,bump:.2,seed:i}),F_BK[i%3]);if(o.leaf!==0&&i%2===0)B.i("cinder",e[0],e[1]+.1,e[2],{s:s*(.55+q()*.3),c:pick(q,["#c8482a","#a83828","#d8803a"])})}
  if(o.burn!==0){for(let i=0;i<3;i++){const a=PI*.15+i*PI*.33,e=s*.36;B.a(tube([[x+cos(a)*e*1.25,y+.35*s,z+sin(a)*e*1.25],[x+cos(a+.2)*e-lx*.12,y+h*.2,z+sin(a+.2)*e+.03],[x+cos(a-.1)*e*.85-lx*.3,y+h*.34,z+sin(a-.1)*e*.85+.06]],.05*s,.015,{n:6,m:4}),"#ff7a28",0,0,0,{glow:2.0,ink:false})}if(o.fl!==0)B.flame(top[0],top[1]+.1,top[2]+.2,.85*s,"#ff7a2a",1.6)}}
/* a tuft of singed, still glowing foliage: flat cards, layered like brush dabs */
IG.cinder=B=>{B.jit=.25;const g=K("dab",()=>{const s=new T.Shape();s.moveTo(0,-.5);s.quadraticCurveTo(.42,0,0,.5);s.quadraticCurveTo(-.42,0,0,-.5);return new T.ShapeGeometry(s,3).rotateX(-PI/2)});for(let i=0;i<34;i++){const y=1-(i+.5)/34*1.6,R=Math.sqrt(max(0,1-y*y)),a=i*2.39996,f=.8+B.rnd()*.3;B.a(g,y>.4?"#ffffff":"#b8a0a0",cos(a)*R*f,y*f*.5,sin(a)*R*f,{s:.55+B.rnd()*.25,r:[(1-y)*.7*sin(a),B.rnd()*6,-(1-y)*.7*cos(a)],grad:0})}};IG.cinder.dbl=1;IG.cinder.cast=1;
/* market gate: red posts, two tiers, one side sagging */
function paifang(B,x,z,w=3.4,h=2.6,o={}){B.g(x,o.y||0,z,o.ry||0,1,b=>{const t=o.sag??.07;for(const k of[-1,1]){b.a(rb(.62,.5,.62,.08),F_RK[0],k*w/2,.2,0);b.a(cyl(.16,.19,h,9),RED[1],k*w/2,h/2+.2,0,{r:[0,0,k<0?0:t]})}b.tilt(0,0,-t*.7,b=>{b.a(rb(w+.5,.24,.24,.05),RED[0],0,h*.72,0);b.a(rb(w+.7,.26,.28,.05),RED[0],0,h,0);b.a(rb(w*.5,.44,.1,.03),"#2f4a58",0,h*.86,.06);for(let i=0;i<3;i++)b.a(tube([[-w*.18+i*w*.09,h*.80,.13],[-w*.14+i*w*.09,h*.9,.13],[-w*.10+i*w*.09,h*.82,.13],[-w*.05+i*w*.09,h*.9,.13]],.02,.02,{n:7,m:4}),GOLD2,0,0,0,{glow:-.6,ink:false});roof(b,0,h+.2,0,0,w*.66,.72,w*.42,.55,"#a8623c",{lift:.32,rc:"#6e3a2e"})})})}
/* rock mouth with a furnace glow */
function maw(B,x,z,s=1,o={}){const q=B.rnd;B.g(x,o.y||0,z,o.ry||0,s,b=>{for(const k of[-1,1]){b.a(rock(k+2),F_RK[2],k*1.45,.7,0,{s:[.95,1.2,.9]});b.a(rock(k+3),F_RK[1],k*1.2,1.6,-.1,{s:[.7,.55,.7]})}b.a(rock(4),F_RK[1],0,1.95,-.15,{s:[1.5,.62,.85]});b.a(rock(2),F_RK[3],.2,2.35,-.3,{s:[1.0,.32,.6]});b.a(arch(2.4,2.0,1.4,.5,.3,0),F_BK[1],0,0,.35);b.a(rb(1.5,1.3,.1,.05),"#ff7a26",0,.66,.2,{glow:1.7,ink:false});for(let i=0;i<5;i++)b.a(cone(.13,.5,5),F_BK[0],-.56+i*.28,1.22,.52,{r:[PI,0,0]});if(o.horns)for(const k of[-1,1])b.a(tube([[k*.75,2.05,.3],[k*1.55,2.25,.55],[k*2.05,2.8,.6],[k*1.85,3.35,.55]],.32,.05,{n:13,m:9,ridge:.06}),"#e0d2b4",0,0,0,{grad:.1})});B.halo(x,.8*s+(o.y||0),z+1*s,3.6*s,"#ff6a24",.28);if(o.light!==0)B.light(x,1*s,z+1.9*s,"#ff7428",7,1.8,.2)}
function stand(B,r,x,z,ry,cl,goods=0){const s=abs(sin(ry)),k=abs(cos(ry));r.ob({x,z,hw:1.45*k+.85*s,hd:.85*k+1.45*s,low:true});B.g(x,0,z,ry,1,b=>{const wd="#7a5440";b.a(rb(2.6,.12,1.1,.04),"#94694a",0,.82,.1);for(const i of[-1,1])for(const j of[-1,1])b.a(cyl(.06,.07,j<0?2.4:2.0,6),wd,i*1.25,(j<0?2.4:2.0)/2,j*.62+.05);for(let i=0;i<5;i++)b.a(rb(.55,.06,1.65,.02),cl[i%2],-1.1+i*.55,2.22,.05,{r:[.28,0,0],j:.05,grad:.05});for(let i=0;i<5;i++)b.sway(.05,-1.1+i*.55,1.95,.85,b=>b.a(rb(.52,.24,.04,.015),cl[i%2],-1.1+i*.55,1.85,.86,{j:.05}));
  if(goods===0){for(let i=0;i<3;i++)basket(b,-.8+i*.8,.88,.1,.55,"#a88450",[["#f0a078","#f4b48c"],["#d8402a","#c03424"],["#d8c8a0","#c8a878"]][i])}else if(goods===1){for(let i=0;i<4;i++)jar(b,-.9+i*.6,.88,.05+(i%2)*.2,.42,["#8a5a34","#5c4a3c","#a86a44"][i%3],"#d8c090")}else for(let i=0;i<3;i++){b.a(cyl(.32,.32,.15,12),"#c8a064",-.75+i*.75,.96,.1);b.a(cyl(.32,.32,.15,12),"#b88c50",-.75+i*.75,1.11,.1);for(let j=0;j<4;j++)b.a(sph(7,5),"#f4e8d0",-.75+i*.75+cos(j*1.6)*.15,1.2,.1+sin(j*1.6)*.15,{s:[.12,.08,.12]})}})}
/* pleated plantain leaf standing on its stalk. l length, w half width, bend forward */
const plantain=(l,w,bd)=>K("plantain"+[l,w,bd],()=>{const P=[],n=22,m=4,at=(i,j)=>{const t=i/n,u=j/m,W=w*Math.pow(sin(PI*clamp(t*.94+.04,0,1)),.62)*(1-.18*t),pl=(i%2?.10:-.02)*abs(u)*w,a=bd*t*t;return[u*W,l*t*cos(a*.55)-abs(u)*W*.22+(-abs(u))*W*.10*t,sin(a)*l*t*.62+abs(u)*W*.38+pl-(abs(u)>.9?.05*(i%3):0)]};for(let i=0;i<n;i++)for(let j=-m;j<m;j++){const A=at(i,j),B=at(i,j+1),C=at(i+1,j),D=at(i+1,j+1);P.push(...A,...B,...C,...B,...D,...C)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});
function leafFan(B,x,y,z,l,w,ry,bd=.9,c="#4aa864",tl=0){B.g(x,y,z,ry,1,b=>b.tilt(0,0,tl,b=>b.sway(.02,0,0,0,b=>{b.a(tube([[0,-1.2,-.05],[0,0,0]],.17,.13,{n:4,m:7}),"#8fb858");b.a(plantain(l,w,bd),c,0,0,0,{dbl:true,grad:.35,j:.04});const R=[];for(let i=0;i<=9;i++){const t=i/9,a=bd*t*t;R.push([0,l*t*cos(a*.55),sin(a)*l*t*.62+.05])}b.a(tube(R,.12,.03,{n:16,m:6}),"#c8d880",0,0,0,{ink:false})})))}
function hornFire(B,r,x,z,s=1){if(r)r.ob({x,z,r:.85*s});B.g(x,0,z,0,s,b=>{b.a(rb(1.1,.36,1.1,.08),F_RK[2],0,.18,0);b.a(cyl(.3,.42,.7,9),F_BK[1],0,.7,0,{glow:-.3});b.a(lathe("pan",[[0,0],[.3,.03],[.55,.28],[.5,.3],[0,.12]],12),"#5a4a4c",0,1.0,0,{glow:-.5,s:1.25});for(const k of[-1,1])b.a(tube([[k*.45,1.2,0],[k*.95,1.35,.05],[k*1.15,1.8,.05],[k*.98,2.2,.05]],.17,.03,{n:10,m:7}),"#e0d2b4",0,0,0,{grad:.1});for(let i=0;i<6;i++)b.a(rock(i),"#ff7a2c",cos(i*2.4)*.3,1.32,sin(i*2.4)*.3,{s:.13,glow:1.6,ink:false})});B.flame(x,1.3*s,z+.1,1.0*s,"#ff8a34",2);B.light(x,2.2*s,z+.4,"#ff8a40",7,1.8,.25);B.halo(x,1.8*s,z,3.1*s,"#ff6a24",.24)}
const F_floor=(P,r,o={})=>{const q=P.rnd,W=r.w/2,D=r.d/2,nz=(x,z)=>fbm(x*.17+5,z*.17,r.sd),flow=(x,z)=>(fbm(x*.08,z*.08,r.sd+2)-.5)*2.4;P.base(rgb("#6c5a5e"));
  for(let i=0;i<64;i++){const x=(q()*2-1)*P.X,z=lerp(P.Z0,P.Z1,q()),n=nz(x,z);P.blob(x,z,1.4+q()*2.6,n>.5?rgb("#a6825e"):rgb("#574a68"),.5,.6+q()*.4,q()*3)}
  P.dabs(1500,["#94765c","#a6845e","#6e5c64","#b0906a","#5c4e6c"].map(rgb),{l0:.12,l1:.6,t0:.10,t1:.3,a0:.10,a1:.28,dir:flow});
  if(o.pave!==0)P.pave({h:[1.0,1.7],w:[1.2,2.8],cols:["#a08a74","#94796a","#ab9070","#857078","#b0987a"].map(rgb),where:(x,z)=>fbm(x*.21+13,z*.21,r.sd+7)<(o.pv??.55)&&fbm(x*.6,z*.6,r.sd+3)<.72,ang:o.ang??(r.sd%5-2)*.05,jit:.15,crack:.10,gap:.07,e:.06,n:3,iw:.11,ia:.6,inkc:rgb("#2c1a28")});
  /* blown sand, in long dry strokes */
  for(let i=0;i<16;i++){const x=(q()-.5)*r.w,z=(q()-.5)*r.d,l=2.5+q()*5,a=flow(x,z)*.6,p=[];for(let k=0;k<=8;k++)p.push([x+cos(a)*l*(k/8-.5),z+sin(a)*l*(k/8-.5)+sin(k*.8+i)*.16]);P.brush(p,.35+q()*.8,q()<.65?rgb("#ccaa7c"):rgb("#4c3e60"),.16,{dry:6})}
  P.dabs(420,["#d4b484","#bc9468"].map(rgb),{where:(x,z)=>nz(x,z)>.45?.8:.2,l0:.05,l1:.2,a0:.1,a1:.35});
  /* cracks breathe heat, but only near the rim */
  for(let i=0;i<9;i++){const s=i%2?1:-1,x=s*(W-.3-q()*1.5),z=(q()-.5)*r.d*.9;P.blob(x,z,1.3,[30,12,14],.5);P.crack(x,z,s>0?PI:0,1.2+q()*1.4,.09,rgb("#200e12"),.7,1)}
  for(let i=0;i<6;i++)P.blob((q()-.5)*r.w,(q()-.5)*r.d,1+q()*1.8,rgb("#9a8a90"),.14,.55,q()*3);
  scrollRim(P,r,rgb("#d8955c"),.34,{fill:rgb("#4a2c38"),fa:.32,gap:.2})};
KIT[1]={lk:.62,drop:3.4,cliff:"#7a4a3c",voidC:"#3a1210",voidR:[1.1,3.6],top:["#b0844e",.42],sky:"#ffd0a8",rim:"#a88ae0",wind:1.3,hot:"#ff7424",wet:"#ffb890",edge:[34,18,40],
  sheet:{mode:1,y:-2.2,a:"#1c0c12",b:"#4a221e",c:"#ff6418"},
  mood:{bg:"#3a1a20",fogNear:25,fogFar:50,sky:"#b8b0f0",ground:"#5c4480",hemi:1.22,sun:"#ffe4bc",sunI:2.7,sunDir:[.62,.85,.3],tint:"#fffaf4",lift:"#0a0412",sat:1.10,con:1.05,vig:.72,bloom:.88},
  floor:(P,r,d)=>F_floor(P,r,d.fl||{}),
  motes:()=>[{kind:1,n:96,size:.052,c1:"#ff8a34",c2:"#ffc060",low:-2},{kind:4,n:46,size:.045,c1:"#b8a0a4",c2:"#6a5058",low:-1}],
  dress(B,r,def){const q=B.rnd,W=r.w/2,D=r.d/2,O=r.outline,ex=(x,k=2.9)=>r.exits.some(e=>abs(e.x-x)<k);
    if(def.rim!==0)along(O,()=>1.15+q()*.6,(x,z,a)=>{if(z<-D-1.2&&ex(x,1.6))return;const n=z>D-.4;if(q()<.12)return;B.a(rock(q()*5|0),pick(q,F_RK),x,n?-.08:.02,z,{s:[.62+q()*.25,n?.24:.36+q()*.3,.48+q()*.2],r:[0,a+(q()-.5)*.6,0]})});
    for(const h of r.holes)along(h,()=>.8+q()*.4,(x,z,a)=>{B.a(rock(q()*5|0),pick(q,["#6e4640","#5a3a3c","#845440"]),x,.0,z,{s:[.55,.28,.4],r:[0,a,0]});if(q()<.3)B.i("emb",x,.1,z+.2,{s:1.2})});
    if(!def.noFar){/* crags, burnt trees and what is left of the market between the gates */
      for(const e of r.exits)for(const k of[-1,1])crag(B,e.x+k*3.0,-.8,-D-1.5,1.3+q()*.4,2.4+q()*.8,pick(q,F_CR),{lean:.3});
      const gaps=[];const xs=r.exits.map(e=>e.x).sort((a,b)=>a-b);gaps.push((xs[0]+xs[1])/2,(xs[1]+xs[2])/2);gaps.forEach((x,i)=>{const w=xs[i+1]-xs[i]-6.0;const k=(r.sd+i)%3;if(w<1.4){B.a(rock(i),F_RK[1],x,.2,-D-1.3,{s:[.8,.7,.6]});return}if(k===0)paifang(B,x,-D-1.5,min(3.2,w*.9),2.3);else if(k===1)maw(B,x,-D-1.7,min(1,w/3.2));else{burntTree(B,null,x,-D-1.4,.95,3.2);B.a(rock(2),F_RK[2],x+1,.1,-D-1,{s:[.6,.4,.5]})}});
      for(let x=-W-7;x<=W+7;x+=3.0+q()*1.6){const far=-D-5.6-q()*3;crag(B,x,-2.6,far,2.2+q()*1.2,3.0+q()*2.2,pick(q,F_CR))}for(let i=0;i<4;i++)B.flame((i-1.5)*r.w*.34+q()*3,-2.1,-D-4.4,2.6,"#ff6a22",1.1);
      for(const s of[-1,1])crag(B,s*(W+1.2),-1.6,-D-1.2,2.4,4.2,pick(q,F_CR))}
    if(!def.noSide)for(const s of[-1,1]){for(let i=0;i<4;i++){const z=-D+2+i*(r.d-3)/3.2+q(),x=s*(W+2.7+q()*1.9),k=q();if(k<.5)crag(B,x,-2.5,z,1.6+q()*.9,2.3+q()*1.9,pick(q,F_CR));else if(k<.78)burntTree(B,null,x,z,.8+q()*.3,2.8+q(),{y:-1.6});else{B.a(rock(i),F_RK[2],x,-1.9,z,{s:[1.4,.9,1.2]});B.flame(x-s*.9,-2.1,z+.8,1.9+q()*.6,"#ff6a22",1.25)}}B.light(s*(W+1.5),0,s*D*.25,"#ff5a1c",6.5,1.5,.3)}
    const free=(x,z)=>inside(O,x,z)&&!r.obstacles.some(o=>o.r?hyp(o.x-x,o.z-z)<o.r+.3:abs(o.x-x)<o.hw+.3&&abs(o.z-z)<o.hd+.3)&&!r.exits.some(e=>hyp(e.x-x,e.z-z)<2);
    for(let i=0;i<46;i++){const s=q()<.5?-1:1,x=q()<.62?s*(W-.2-q()*1.3):(q()-.5)*r.w,z=abs(x)>W-1.7?(q()-.5)*r.d:s*(D-.15-q()*.5);if(!free(x,z))continue;const k=q();k<.45?B.i("dry",x,0,z,{c:pick(q,["#b08a50","#94703e","#7a5a4a"]),s:.9+q()*.7}):k<.8?B.i("chip",x,0,z,{c:pick(q,F_RK),s:.7+q()*.6}):B.i("emb",x,0,z,{s:1+q()})}
    for(let i=0;i<4;i++)B.shaft((i-1.5)*r.w*.25,-.2,-D+2+q()*r.d*.45,1.8+q()*1.5,8,"#ffc080",.035+q()*.02,.5);
    for(let i=0;i<8;i++){const s=i%2?1:-1;B.mist(s*(W+3+q()*3),-1.1,(q()-.5)*r.d*1.2,8+q()*4,5,"#8a3a28",.30)}for(let i=0;i<3;i++)B.scroll((i-1)*r.w*.40+q()*2,.6+q()*.5,-D-4.6-q(),7+q()*2.5,"#c87850",.42);for(const s of[-1,1])B.scroll(s*(W+3.8),.2,(q()-.5)*D,5+q()*1.5,"#b06a58",.36)}};
/* rock arch closed by two slabs, sealed with paper charms */
const roundTop=(iw,sh)=>[[-iw/2,0],...archTop(iw,sh,0).map(p=>[p[0],p[1]]),[iw/2,0]];
GATE[1]={shape:roundTop(2.5,1.6),door(part,g){part(b=>{const q=b.rnd;for(let i=0;i<11;i++){const t=i/10,a=PI*(1.16-t*1.32),R=1.86+q()*.16,x=cos(a)*R*1.02,y=1.55+sin(a)*R;b.a(rock(i),pick(q,F_RK),x,max(.35,y),(q()-.5)*.15,{s:[.72+q()*.22,.66+q()*.2,.74],r:[q()*3,q()*3,a]})}for(const k of[-1,1]){b.a(rock(2),F_RK[2],k*2.05,.4,.25,{s:[.85,.75,.8]});b.a(rock(4),F_RK[3],k*2.5,.15,.8,{s:[.45,.35,.4]});b.i("dry",k*2.3,.75,.4,{s:1.2,c:"#b08a50"})}b.a(tube([[-1.5,3.75,.1],[-.6,4.15,-.05],[.5,4.1,-.05],[1.4,3.7,.1]],.34,.3,{n:10,m:7,bump:.2,ridge:.1}),F_RK[3]);charmLine(b,[-1.9,3.1,.72],[1.9,3.1,.72],7,.22,["#e0c88c","#c84a30"]);b.a(rb(3.0,.16,1.4,.06),"#8a6654",0,.0,.8);for(const k of[-1,1])hornLamp(b,k*2.35,1.05,.75,k>0)});g.fix=g.doors.pop();
    for(const k of[-1,1])part(b=>{const s=new T.Shape(),h=archTop(2.5,1.6,0).filter(p=>k<0?p[0]<=.001:p[0]>=-.001);if(k<0){s.moveTo(0,0);s.lineTo(-1.25,0);h.forEach(p=>s.lineTo(p[0],p[1]))}else{s.moveTo(0,0);h.forEach(p=>s.lineTo(p[0],p[1]));s.lineTo(1.25,0)}s.lineTo(0,0);b.a(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:6}),"#6e4a48",0,0,-.1,{grad:.45});for(const y of[.55,1.35,2.1])b.a(rb(1.0,.13,.12,.03),F_BK[1],k*.56,y,.14,{glow:-.4});b.a(tor(.2,.05,5,12),"#5a4a4c",k*.34,1.1,.24,{glow:-.6});b.a(rb(.26,.8,.03,.01),"#e0c88c",k*.2,1.95,.16,{r:[0,0,k*.12],ink:false})},0)},
  move(g,k){for(let i=0;i<2;i++){const s=i?1:-1,d=g.doors[i];d.position.x=s*k*1.32;d.position.z=-.12*k;d.position.y=sin(k*24)*.02*(1-k);d.visible=k<.995}}};
function hornLamp(B,x,y,z,l){B.a(rock(1),F_RK[0],x,y-.75,z,{s:[.34,.5,.34]});B.a(lathe("pan",[[0,0],[.3,.03],[.55,.28],[.5,.3],[0,.12]],12),"#5a4a4c",x,y-.3,z,{s:.62,glow:-.5});B.flame(x,y-.16,z+.05,.5,"#ff8a34",2);if(l)B.light(x,y+.5,z+.4,"#ff8a40",4.4,1.1,.2)}
LAY[1]=[
 {id:"market",name:"The Dry Market",sub:"Everyone here is selling shade",size:[30,21],build(B,r){
   stand(B,r,-8.4,-4.6,.12,["#c8683c","#e0c08c"],0);stand(B,r,8.6,-4.4,-.12,["#5a6a8c","#e0c08c"],1);stand(B,r,-9.8,2.6,.9,["#a8443a","#d8a868"],2);
   /* the town's water jar, cracked and empty */B.g(.2,0,-2.6,.3,1,b=>b.tilt(0,0,.1,b=>{b.a(lathe("bigjar",[[0,0],[.7,0],[1.15,.7],[1.25,1.3],[1.05,1.9],[.72,2.15],[.82,2.36],[.7,2.36],[.6,2.15],[0,1.7]],20),"#4f7a80",0,0,0,{grad:.5});for(const y of[.55,1.35])b.a(tor(y<1?1.06:1.24,.05,5,24),"#c8a868",0,y,0,{r:[PI/2,0,0]});b.a(tube([[.3,1.9,1.0],[.05,1.4,1.24],[.3,.9,1.24],[.0,.4,.98]],.07,.03,{n:9,m:5}),"#1c1420",0,0,0,{ink:false});for(let i=0;i<5;i++)b.a(tube(at3(cos(i*.7-.4)*.0+sin(i*1.257)*1.2,1.0,cos(i*1.257)*1.2,.26),.03,.03,{n:12,m:4}),"#c8dcd8",0,0,0,{ink:false})}));r.ob({x:.2,z:-2.6,r:1.4});for(let i=0;i<4;i++)B.a(rb(.5,.08,.4,.03),"#4f7a80",1.7+cos(i*2)*.6,.05,-1.2+sin(i*2)*.5,{r:[(i%2)*.2,i,0]});
   r.ob({x:7.4,z:3.4,r:1.1,low:true});sack(B,7.0,0,3.3,.95);sack(B,7.9,0,3.0,.85,"#a8946c");basket(B,7.6,0,4.1,.95,"#a88450",["#d8402a","#c03424"]);lampPole(B,r,11.4,1.4,2.6,-1,"#ff9a4a");
   r.paint.push(P=>{P.blob(.6,-1.2,2.4,rgb("#c8b8a8"),.28,.6);rug(P,-9.4,5.4,2.6,1.7,["#74404a","#d8a458","#3c4a68"]);rug(P,8.4,-2.2,2.8,1.7,["#3c4a68","#d8a458","#74404a"])})}},
 {id:"brick",name:"Where the Furnace Brick Fell",sub:"Someone kicked it out of heaven. He has said sorry",size:[29,21],build(B,r){
   B.g(-.2,.55,-2.2,.45,1,b=>b.tilt(.16,0,.2,b=>{b.a(rb(3.9,2.0,2.3,.16),"#8a4a38",0,.35,0,{grad:.5});b.a(rb(3.6,.14,2.0,.05),"#b0643c",0,1.36,0);/* broken and whole bars, the furnace maker's mark */for(let i=0;i<3;i++){const z=-.55+i*.55;if(i===1)for(const k of[-1,1])b.a(rb(1.0,.05,.24,.02),"#ff9a3c",k*.68,1.45,z,{glow:1.7,ink:false});else b.a(rb(2.4,.05,.24,.02),"#ff9a3c",0,1.45,z,{glow:1.7,ink:false})}for(const k of[-1,1])b.a(tube([[k*1.1,1.3,1.16],[k*.7,.9,1.2],[k*1.0,.4,1.2],[k*.6,-.2,1.2]],.06,.02,{n:9,m:4}),"#ff8a2c",0,0,0,{glow:2.2,ink:false})}));r.ob({x:-1.1,z:-1.8,r:1.5});r.ob({x:.8,z:-2.7,r:1.5});B.light(-.2,2.4,-.6,"#ff8a3c",9,2.6);B.halo(0,1.4,-1.8,4.6,"#ff7a2c",.24);
   for(let i=0;i<13;i++){const a=i/13*TAU+.2,R=3.0+B.rnd()*.4;if(sin(a)>.75)continue;B.a(rock(i),pick(B.rnd,F_RK),-.2+cos(a)*R,.12,-2.2+sin(a)*R*.8,{s:[.42+B.rnd()*.2,.26,.36]})}burntTree(B,r,9.4,-4.8,.95,3);burntTree(B,r,-9.8,-4.0,.85,2.7);r.ob({x:-7.6,z:4.0,r:1.05,low:true});B.a(rock(1),F_RK[1],-7.6,.25,4.0,{s:[1.05,.6,.9]});B.a(rock(3),F_RK[3],-6.7,.1,4.6,{s:.4});r.ob({x:7.8,z:3.2,r:.95,low:true});B.a(rock(4),F_RK[2],7.8,.2,3.2,{s:[.95,.55,.85]});
   r.paint.push(P=>{P.blob(-.2,-2.2,4.4,[34,14,18],.62,.8);for(let i=0;i<11;i++){const a=i/11*TAU+.1;P.crack(-.2+cos(a)*2.2,-2.2+sin(a)*1.8,a,1.4+P.rnd()*1.9,.12,rgb("#200e12"),.85,1)}})}},
 {id:"grove",name:"The Burnt Grove",sub:"Forty pagoda trees and not one shadow",size:[30,22],build(B,r){
   for(const[x,z,s,h]of[[-8.6,-4.8,1.05,3.2],[8.8,-4.6,1.0,3.0],[-10.6,2.8,.9,2.6],[10.6,3.4,.95,2.7]])burntTree(B,r,x,z,s,h);B.light(-7.6,2,-3.4,"#ff7a2c",6.5,1.6);B.light(8,2,-3.4,"#ff7a2c",6.5,1.6);
   /* little stone pagoda somebody still sweeps around */r.ob({x:0,z:-2.0,r:1.25});B.g(0,0,-2.0,0,1,b=>{b.a(rb(2.2,.3,2.2,.08),F_RK[2],0,.15,0);let y=.3;for(let i=0;i<4;i++){const w=1.25-i*.2;b.a(rb(w,.52,w,.06),PLASTER[1],0,y+.26,0,{grad:.4});b.a(rb(w*.36,.34,.06,.02),i?INK:"#ffb060",0,y+.26,w/2,{glow:i?0:1.6,ink:false});roof(b,0,y+.54,0,0,w*.86,w*.86,.08,.34,"#a8623c",{lift:.2,rc:"#6e3a2e"});y+=.80}b.a(lathe("finial",[[0,.7],[.05,.5],[.14,.36],[.06,.24],[.18,.1],[.1,0],[0,0]],10),GOLD,0,y-.05,0,{glow:-.8})});B.light(0,1.0,-.2,"#ffb060",6,1.6);
   r.ob({x:4.4,z:3.6,r:.9,low:true});B.a(tube([[2.9,.25,3.9],[4.2,.34,3.6],[5.9,.24,3.3]],.34,.24,{n:10,m:8,ridge:.22,bump:.12}),F_BK[1]);r.ob({x:3.4,z:3.8,r:.55,low:true});r.ob({x:5.4,z:3.4,r:.55,low:true});
   r.paint.push(P=>{for(const[R,a]of[[2.6,.5],[3.5,.38],[4.4,.26]])for(let i=0;i<40;i++){const t=i/40*TAU;P.brush([[cos(t)*R,-2+sin(t)*R*.92],[cos(t+.07)*R,-2+sin(t+.07)*R*.92],[cos(t+.14)*R,-2+sin(t+.14)*R*.92]],.08,rgb("#c8a478"),a)}for(const[x,z]of[[-8.6,-4.8],[8.8,-4.6],[-10.6,2.8],[10.6,3.4]])P.blob(x,z,2.4,[32,16,24],.55,.8)})}},
 {id:"fords",name:"The Fire Fords",sub:"Step on the dark stones, and do not stop to think",size:[31,22],build(B,r){
   const ch=(x0,x1)=>{const p=[],n=7;for(let i=0;i<=n;i++){const t=i/n;p.push([lerp(x0,x1,t),-1.4-.9*sin(t*PI)-.25+vn(t*5,x0)*.4])}for(let i=n;i>=0;i--){const t=i/n;p.push([lerp(x0,x1,t),-1.4+.9*sin(t*PI)+.25+vn(t*5,x0+9)*.4])}return p};
   for(const[a,b]of[[-12.2,-5.4],[-2.6,2.6],[5.4,12.2]]){r.holes.push(ch(a,b));r.ob({x:(a+b)/2,z:-1.3,hw:(b-a)/2-.5,hd:.75,low:true,void:1});B.light((a+b)/2,-.3,-.6,"#ff6a20",6.5,2.4,.25);B.halo((a+b)/2,-.8,-1.3,5,"#ff5a1c",.20);B.flame(lerp(a,b,.35),-2.1,-1.3,1.4,"#ff7426",1.2)}
   r.ob({x:-9.6,z:4.0,r:.85});crag(B,-9.6,-.2,4.0,1.4,2.0,F_CR[0],{led:4});r.ob({x:9.8,z:3.6,r:.85});crag(B,9.8,-.2,3.6,1.5,2.2,F_CR[2],{led:4});r.ob({x:0,z:3.8,r:1.15,low:true});B.a(rb(2.0,.34,1.5,.12),F_RK[2],0,.17,3.8);censer(B,null,0,3.8,.62,{y:.32,c:"#5a4a4c",lr:5});burntTree(B,r,-10.8,-6.6,.75,2.4);
   r.paint.push(P=>{for(const x of[-4,4])for(let i=0;i<4;i++)P.stone(Array.from({length:7},(_,k)=>{const a=k/7*TAU;return[x+(i%2?.35:-.35)+cos(a)*(.95+P.rnd()*.15),-4+i*1.7+sin(a)*(.66+P.rnd()*.1)]}),rgb("#4a3a48"),{n:3,crack:.2,iw:.16,ia:.8});for(const x of[-9,0,9])P.blob(x,-1.3,3.8,rgb("#d0582a"),.18,.5)})}},
 {id:"well",name:"The Well With No Bottom",sub:"The bucket came back on fire",size:[28,21],build(B,r){
   r.ob({x:0,z:-1.6,r:1.75});for(let j=0;j<3;j++)for(let i=0;i<13;i++){const a=(i+j*.5)/13*TAU;B.a(rb(.78,.34,.46,.1),pick(B.rnd,F_RK),cos(a)*1.45,.18+j*.32,-1.6+sin(a)*1.4,{r:[0,PI/2-a,0]})}B.a(disc(20),"#ff6a1c",0,.42,-1.6,{s:1.25,glow:1.0,ink:false,j:0});B.a(disc(20),"#160a10",0,.66,-1.62,{s:[1.25,1,.4],ink:false,j:0});
   for(const k of[-1,1])B.a(tube([[k*1.75,0,-1.7],[k*1.5,1.4,-1.7],[k*1.42,2.5,-1.7]],.12,.09,{n:6,m:7}),"#6a4838");B.a(cyl(.16,.16,3.1,9),"#8a6048",0,2.4,-1.7,{r:[0,0,PI/2]});for(let i=0;i<5;i++)B.a(tor(.18,.04,5,12),"#c8a468",-.2+i*.1,2.4,-1.7,{r:[0,PI/2,0]});B.a(tube([[1.6,2.4,-1.7],[1.9,2.4,-1.7],[1.9,2.0,-1.7],[2.2,2.0,-1.7]],.05,.05,{n:8,m:5}),"#4a3a3c");B.a(cyl(.022,.022,1.2,4),"#c8a468",0,1.75,-1.55);B.a(cyl(.26,.2,.4,10),"#8a6048",0,1.05,-1.55);B.flame(0,1.15,-1.5,.7,"#ff8a34",2);B.light(0,2.0,-.2,"#ff7a2c",8.5,2.5);B.halo(0,1.0,-1.4,4,"#ff6a24",.24);
   let k=0;for(const[x,z]of[[-7.8,-4.4],[7.8,-4.4],[-8.8,3.2],[8.8,3.2]]){r.ob({x,z,r:1.15,low:true});jar(B,x-.35,0,z,1.1,["#4f7a80","#8a5a34","#5c4a3c","#4f7a80"][k],"#d8c090");jar(B,x+.6,0,z+.25,.8,["#8a5a34","#4f7a80"][k%2],RED[0]);jar(B,x+.2,0,z-.65,.75,"#5c4a3c","#d8c090");k++}
   r.paint.push(P=>{P.ring(0,-1.6,3.3,.4,rgb("#2c1a28"),.55);P.ring(0,-1.6,3.3,.1,rgb("#d8955c"),.55);for(let i=0;i<12;i++){const a=i/12*TAU;P.cloud(cos(a)*4.3,-1.6+sin(a)*3.9,.7,a+PI/2,rgb("#d8955c"),.42);P.crack(cos(a+.2)*2.0,-1.6+sin(a+.2)*1.8,a+.2,.9+P.rnd(),.07,rgb("#200e12"),i%3?.3:.75,0)}})}}
];
LAY[1].rest={id:"rest",name:"The Shade Kitchen",sub:"One awning, one pot, no breeze at all",size:[24,18],build(B,r){
  soupPot(B,r,0,-1.2,1.05,{soup:"#d8703c"});foodTable(B,r,4.6,-2.8,-.28);luggage(B,r,-3.9,-4.4,.2,.95);mat(B,-3.7,1.4,1.4,2.4,.6,["#5a6a8c","#e0c08c","#a8443a"]);mat(B,3.7,1.7,1.4,2.4,-.6,["#a8443a","#e0c08c","#46587c"]);
  /* cloth awning on four poles */B.g(-7.6,0,-2.2,.25,1,b=>{for(const i of[-1,1])for(const j of[-1,1])b.a(cyl(.07,.08,j<0?2.7:2.1,6),"#7a5440",i*1.8,(j<0?2.7:2.1)/2,j*1.3);for(let i=0;i<7;i++)b.sway(.02,0,2.4,-1.3,b=>b.a(rb(.58,.05,2.9,.02),i%2?"#e0c08c":"#5a6a8c",-1.74+i*.58,2.32-.10*sin(i/6*PI),0,{r:[.22,0,0],j:.05,grad:.05}))});r.ob({x:-7.6,z:-2.2,r:1.5,low:true});crate(B,-7.6,0,-2.4,.9,.2);sack(B,-8.5,0,-1.7,.9);jar(B,-6.7,0,-2.0,.9,"#4f7a80","#d8c090");
  washing(B,[5.2,2.6,-6.8],[10.2,2.6,-5.4],[["robe","#5a7a80","#d8c498"],["towel","#d8c498","#a8443a"],["robe","#d0a050","#7a3a2c"]]);for(const[x,z]of[[5.2,-6.8],[10.2,-5.4]]){B.a(cyl(.07,.09,2.8,6),"#7a5440",x,1.35,z);r.ob({x,z,r:.35})}lampPole(B,r,9.2,2.8,2.5,-1,"#ff9a4a");r.paint.push(P=>P.blob(0,-.6,6,rgb("#e08a40"),.22))}};
LAY[1].shop={id:"shop",name:"The Old White Turtle, Lightly Baked",sub:"He found the only warm spring on the mountain",size:[24,18],exits:[-.25,0,.25],rim:0,noSide:true,floor:shellFloor,
  kit:{sheet:{mode:0,y:-1.05,a:"#1c3a40",b:"#4f8a80",c:"#ffe4c0",river:[0,9,.10,0]},voidC:"#24302e",cliff:"#8a7a60"},build(B,r){const q=B.rnd;
  r.rug=["#46587c","#e0a850","#7a3038"];turtle(B,r,{skin:"#c4b494",dark:"#988c70"});stall(B,r,1.7,-2.9,["#c8683c","#ecd8a8"]);lampPole(B,r,8.6,1.6,2.4,-1,"#ff9a4a");for(const s of[-1,1])for(let i=0;i<4;i++){const x=s*(r.w/2+4.2+q()*2),z=-7+i*4.6;q()<.6?crag(B,x,-2.0,z,2.0,2.6+q()*1.6,pick(q,F_CR)):burntTree(B,null,x,z,.9,3,{y:-1});B.smoke(s*(r.w/2+2),-.8,z+1,2.2,3,"#e8d8c8",.22)}for(let i=0;i<5;i++)B.smoke((i-2)*5,-.8,r.d/2+1.8,2,2.4,"#e8d8c8",.2)}};
LAY[1].event={id:"event",name:"The Folded Leaf",sub:"One green thing left, and it is watching you",size:[25,19],build(B,r){
  r.ob({x:0,z:-2.9,r:1.9});for(let i=0;i<8;i++){const a=i/8*TAU;B.a(rock(i),F_RK[i%4],cos(a)*1.5,.2,-2.9+sin(a)*1.3,{s:[.62,.46,.55]})}B.a(sph(14,8),"#5a7a48",0,.05,-2.9,{s:[1.5,.62,1.3]});for(const[ry,l,w,bd,c,y]of[[PI,4.4,1.45,1.12,"#3f9460",.55],[PI-.95,3.9,1.2,1.3,"#57a86c",.5],[PI+.95,3.9,1.2,1.3,"#4c9c62",.5],[PI-1.9,3.1,.95,1.45,"#74b878",.45],[PI+1.9,3.1,.95,1.45,"#66ae70",.45],[.1,1.7,.62,1.2,"#a4d488",.5]])leafFan(B,sin(ry)*.3,y,-2.8+cos(ry)*.3,l,w,ry,bd,c);
  B.light(0,3.0,-.6,"#e4f4d0",8.5,1.7,.08);for(let i=0;i<9;i++)B.a(sph(5,4),"#c8f4ff",(B.rnd()-.5)*2.6,.5+B.rnd()*2.4,-1.4+B.rnd()*.5,{s:[.03,.07,.03],glow:1.5,ink:false});for(let i=0;i<26;i++){const a=B.rnd()*TAU,e=1.9+B.rnd()*1.7;B.i("tuft",cos(a)*e,0,-2.9+sin(a)*e*.8,{s:1+B.rnd()*.8,c:pick(B.rnd,["#5a9a50","#7ab060","#4a8a58"])})}
  for(const[x,z,k]of[[-8.4,-3.6,0],[8.6,-3.4,2]]){r.ob({x,z,r:.95});crag(B,x,-.2,z,1.7,2.5,F_CR[k],{led:4})}
  r.paint.push(P=>{for(let i=0;i<16;i++){const a=P.rnd()*TAU,e=P.rnd()*2.8;P.blob(cos(a)*e,-2.6+sin(a)*e*.8,1.3,rgb("#4a7a48"),.42)}P.dabs(900,["#5a8a4c","#74a05a","#3f6e44"].map(rgb),{where:(x,z)=>smooth(4.4,2.2,hyp(x,(z+2.6)*1.15)),l0:.04,l1:.16,t0:.4,t1:.9,a0:.3,a1:.7});P.wet(0,-1.6,2.6,.7,.6);for(let i=0;i<9;i++){const a=PI*.05+i/8*PI*.9;P.cloud(cos(a)*5.4,-2.6+sin(a)*4.8,.72,a+PI/2,rgb("#8fd0a0"),.42)}})}};
LAY[1].boss={id:"boss",name:"The Threshing Ring",sub:"He married a warm hill and kept the yoke",size:[33,24],noFar:true,fl:{pv:.40},build(B,r){const q=B.rnd,W=r.w/2,D=r.d/2;
  cutCorners(r,[.7,.7,2.4,.7],[[4.6,4.4],[4.6,4.4],[4.6,3.8],[4.6,3.8]],.5);for(const s of[-1,1]){const x=s*r.w*.15;maw(B,x,-D-1.6,1.06,{horns:1});for(const e of[s*r.w*.3+s*3.1,s*2.75])crag(B,e,-.6,-D-1.5,1.1,2.4,F_CR[1],{lean:.2});crag(B,s*(W+.4),-1.6,-D-.8,3.0,5,F_CR[0]);maw(B,s*(W-1.2),-D+1.4,.8,{y:-.5,ry:s*-.5,light:0})}
  for(let x=-W-6;x<=W+6;x+=3.6)crag(B,x,-2.6,-D-5.8-q()*2.4,2.6+q(),3.4+q()*2,pick(q,F_CR));for(const s of[-1,1])for(let i=0;i<2;i++)burntTree(B,null,s*(W-1.2-i*1.7),D-1.2-i*.1+.6*i,.7,1.7,{y:-.7,fl:0});
  for(const[x,z]of[[-10.2,-4],[10.2,-4],[-10.2,5],[10.2,5]])hornFire(B,r,x,z,1);
  r.paint.push(P=>{const d=rgb("#2c1a28"),g=rgb("#d8a05c"),z0=.4;P.c.save();P.c.beginPath();P.c.arc(0,z0,9.4,0,TAU);P.c.clip();P.blob(0,z0,13,rgb("#a88a68"),.95);P.blob(0,z0,8,rgb("#b89a74"),.5);
    /* the roller went round and round: one long spiral of paired ruts, straw trodden in */for(const of of[0,.34]){const p=[];for(let i=0;i<=420;i++){const a=i/420*TAU*4.5,R=1.6+i/420*7.4+of;p.push([cos(a)*R,z0+sin(a)*R])}for(let i=0;i<420;i+=21)P.brush(p.slice(i,i+23),.15,rgb("#6e5448"),.42,{tip:.6})}
    P.dabs(1500,["#d8bc80","#c8a468","#e4cc94"].map(rgb),{where:(x,z)=>.35+.65*fbm(x*.5,z*.5,4),l0:.10,l1:.34,t0:.07,t1:.12,a0:.25,a1:.6,dir:(x,z)=>Math.atan2(z-z0,x)+PI/2});
    P.dabs(500,["#9c7c60","#b8946a","#846a62"].map(rgb),{l0:.15,l1:.7,t0:.06,t1:.16,a0:.12,a1:.32,dir:(x,z)=>Math.atan2(z-z0,x)+PI/2});P.c.restore();
    P.ring(0,z0,9.5,.7,d,.85);P.ring(0,z0,9.5,.2,g,.75);P.ring(0,z0,5.6,.3,d,.7);P.ring(0,z0,5.6,.1,g,.7);
    /* four yokes and a pair of horns laid in iron */for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,x=cos(a)*7.5,z=z0+sin(a)*7.5,c=cos(a+PI/2),s=sin(a+PI/2),f=(u,v)=>[x+c*u-s*v,z+s*u+c*v];const y=P.spl([f(-1.5,.35),f(-.8,-.3),f(0,.15),f(.8,-.3),f(1.5,.35)]);P.brush(y,.44,d,.8);P.brush(y,.17,g,.8)}
    P.dab(0,z0+.35,3.75,3.75,0,rgb("#7c6058"),.55);for(const k of[-1,1]){const h=P.spl([[k*.55,z0+1.0],[k*1.7,z0+1.05],[k*2.8,z0+.35],[k*3.15,z0-.9],[k*2.45,z0-2.1]]);P.brush(h,1.05,d,.9,{tip:.12,head:1});P.brush(h,.62,rgb("#d8c49c"),.85,{tip:.10,head:1,dry:5})}P.brush(P.spl([[-.95,z0+.35],[-.75,z0+1.7],[0,z0+2.55],[.75,z0+1.7],[.95,z0+.35]]),.34,d,.9,{even:1});P.brush(P.spl([[-.42,z0+2.0],[0,z0+2.25],[.42,z0+2.0]]),.16,g,.85);for(const k of[-1,1])P.dab(k*.45,z0+1.15,.20,.12,k*.4,g,.9);for(let i=0;i<9;i++){const a=i/9*TAU+.3;P.crack(cos(a)*9.9,z0+sin(a)*9.9*.92,a,1.6+P.rnd()*2,.11,rgb("#200e12"),i%2?.8:.3,1)}})}};

/* ================================================================ region 2: the False Thunderclap Temple, a counterfeit paradise over a sea of clouds */
const T_GD=["#bc8a34","#ac7a2c","#c8983c"],T_LQ=["#8c2c26","#742420","#a43a2c"],T_MUD=["#5c4436","#4c382e","#6c5240"],T_ST=["#7c868c","#6c767e","#8a9294"],BONE="#c4b492",T_RF="#c88c34",T_RC="#7a3226";
IG.flake=B=>{B.jit=.12;for(let i=0;i<6;i++)B.a(K("flk",()=>{const s=new T.Shape();s.moveTo(-.5,-.2);s.lineTo(-.1,-.45);s.lineTo(.46,-.12);s.lineTo(.3,.4);s.lineTo(-.28,.36);return new T.ShapeGeometry(s).rotateX(-PI/2)}),"#ffffff",cos(i*2.4)*.3*(.4+i*.12),.03+i*.008,sin(i*2.4)*.3*(.4+i*.12),{s:.16+B.rnd()*.14,r:[(B.rnd()-.5)*.5,i*1.7,(B.rnd()-.5)*.5],grad:0,glow:-.7})};IG.flake.dbl=1;
/* a place where the gold has come off: mud, straw, now and then a rib */
function peel(B,x,y,z,s,o={}){const q=B.rnd;B.a(rock(q()*5|0),pick(q,T_MUD),x,y,z,{s:o.s||[s,s*.8,s*.5],ink:false});if(o.bone)for(let i=0;i<3;i++)B.a(tube([[x-s*.6,y-s*.3+i*s*.3,z+s*.38],[x,y-s*.22+i*s*.3,z+s*.62],[x+s*.6,y-s*.3+i*s*.3,z+s*.38]],s*.09,s*.07,{n:7,m:5}),BONE,0,0,0,{ink:false})}
/* gilded arhat puppet of the temple: seated, round, smiling too widely, hollow eyed */
function arhat(B,r,x,z,ry=0,s=1,o={}){const q=B.rnd;if(r)r.ob({x,z,r:1.08*s});const g=pick(q,T_GD),v=o.v??(q()*4|0);B.g(x,0,z,ry,s,b=>{b.a(lathe("aplinth",[[0,.62],[.84,.62],[1.0,.5],[.82,.32],[1.04,.14],[1.04,0],[0,0]],16),T_LQ[1],0,0,0,{grad:.4});b.a(tor(.98,.045,5,20),GOLD,0,.5,0,{r:[PI/2,0,0],glow:-.8});
    b.a(sph(14,9),g,0,1.18,0,{s:[.80,.66,.70],glow:-.75});for(const k of[-1,1]){b.a(sph(10,7),g,k*.56,.80,.28,{s:[.46,.22,.42],glow:-.75});b.a(tube([[k*.62,1.62,.02],[k*.92,1.25,.14],[k*(v%2?.62:.30),v%2?.98:1.12,.62]],.19,.13,{n:7,m:7}),g,0,0,0,{glow:-.75});b.a(sph(8,6),g,k*(v%2?.60:.26),v%2?.98:1.13,.68,{s:.15,glow:-.75})}
    b.tilt(0,0,(v-1.5)*.08,b=>{b.a(sph(14,10),g,0,2.02,.06,{s:[.47,.50,.47],glow:-.75});for(const k of[-1,1]){b.a(sph(7,6),g,k*.48,1.94,.02,{s:[.09,.24,.12],glow:-.75});b.a(sph(8,5),"#1a1014",k*.17,2.10,.44,{s:[.105,.045,.07],ink:false});b.a(tube([[k*.06,2.22,.46],[k*.18,2.28,.43],[k*.30,2.20,.38]],.022,.016,{n:6,m:4}),T_MUD[1],0,0,0,{ink:false})}b.a(sph(6,5),g,0,1.99,.52,{s:[.07,.09,.08],glow:-.75});b.a(tube([[-.27,1.93,.42],[-.15,1.80,.49],[0,1.76,.51],[.15,1.80,.49],[.27,1.93,.42]],.042,.042,{n:10,m:5}),"#1a1014",0,0,0,{ink:false});b.a(tor(.80,.035,5,26),GOLD2,0,2.06,-.34,{glow:-.8});
      if(v===1||o.skull){peel(b,.24,2.28,.20,.27);b.a(sph(9,7),BONE,.17,2.14,.27,{s:[.24,.26,.24],ink:false});b.a(sph(6,5),"#1a1014",.19,2.11,.49,{s:[.09,.10,.05],ink:false})}});
    if(v!==0)peel(b,-.30,1.28,.52,.32,{bone:v===2});if(v===3)peel(b,.52,.86,.55,.26);peel(b,.1,.9,-.55,.4)});for(let i=0;i<2;i++)B.i("flake",x+(q()-.5)*1.9*s,.01,z+(.9+q()*.4)*s,{s:1+q(),c:pick(q,T_GD)})}
const candG=()=>lathe("candle",[[0,.9],[.16,.88],[.2,.7],[.14,.5],[.3,.36],[.12,.2],[.36,0],[0,0]],12);
const cymGeo=()=>lathe("cymbal",[[0,.46],[.14,.45],[.26,.36],[.30,.16],[.52,.08],[.84,.05],[1,.0],[.99,-.03],[.8,0],[.5,.03],[.26,.1],[.2,.3],[0,.38]],28);
function cymbal(B,x,y,z,s,rx=0,ry=0,rz=0,o={}){B.g(x,y,z,ry,s,b=>b.tilt(rx,0,rz,b=>{b.a(cymGeo(),T_GD[0],0,0,0,{glow:-.85,grad:.1});for(const R of[.45,.64,.82])b.a(tor(R,.012,4,34),T_MUD[0],0,.13-.10*R,0,{r:[PI/2,0,0],ink:false});b.a(tube([[0,.44,0],[.10,.62,.05],[.30,.55,.2],[.52,.25,.42],[.62,.12,.78]],.06,.035,{n:10,m:5}),T_LQ[2]);if(o.wear)for(let i=0;i<3;i++)b.a(disc(9),T_MUD[i%3],cos(i*2+1)*.66,.085,sin(i*2+1)*.66,{s:[.17,1,.11],r:[0,i,0],ink:false})}))}
/* a hand the size of a boat, lying palm up; only plaster, and one finger has told on it */
function bigHand(B,x,y,z,ry,s=1){B.g(x,y,z,ry,s,b=>{const g=T_GD[0],G={glow:-.75,grad:.3};b.a(sph(18,10),g,0,.30,0,{s:[1.75,.62,1.55],...G});b.a(tube([[0,.05,1.2],[0,.18,2.0],[0,.12,2.9]],.98,1.02,{n:7,m:12}),g,0,0,0,G);b.a(tor(1.05,.10,6,22),GOLD2,0,.16,2.55,{s:[1,.98,1],glow:-.8});
    const f=[[-1.25,-.8,-1.75,1.0],[-.45,-1.2,-.62,1.12],[.42,-1.2,.55,1.08]];f.forEach(([x0,z0,x1,l],i)=>{b.a(tube([[x0,.35,z0],[lerp(x0,x1,.5),.42,z0-l*.9],[x1,.75,z0-l*1.75],[x1*.96,1.35,z0-l*2.05]],.42,.29,{n:12,m:10}),g,0,0,0,G);b.a(sph(8,5),GOLD2,x1*.96,1.40,z0-l*2.02+.14,{s:[.20,.24,.12],r:[-.5,0,0],glow:-.7,ink:false});b.a(tor(.40,.035,4,14),T_MUD[0],lerp(x0,x1,.5),.43,z0-l*.92,{r:[0,(x0-x1)*.4,0],ink:false})});
    /* the broken one */b.a(tube([[1.2,.35,-.7],[1.5,.42,-1.35]],.40,.38,{n:4,m:10}),g,0,0,0,G);b.a(rock(3),T_MUD[0],1.54,.43,-1.46,{s:[.37,.36,.16],ink:false});b.a(cyl(.09,.11,.7,7),BONE,1.62,.46,-1.7,{r:[PI/2-.1,0,-.2]});b.a(sph(7,5),BONE,1.68,.50,-2.04,{s:.14});b.a(tube([[2.25,.24,-1.9],[2.7,.26,-2.4],[2.75,.24,-3.0]],.38,.27,{n:8,m:9}),g,0,0,0,G);peel(b,2.2,.26,-1.86,.3,{s:[.3,.3,.18]});
    b.a(tube([[1.45,.35,.7],[2.15,.55,.35],[2.55,1.05,-.05],[2.5,1.55,-.1]],.46,.30,{n:10,m:10}),g,0,0,0,G);b.a(tor(.95,.06,5,30),T_LQ[2],0,.86,-.05,{r:[PI/2,0,0],ink:false,s:[1,.86,1]});lotusFlat(b,0,.90,-.05,.66);peel(b,-1.15,.55,.75,.42,{s:[.5,.2,.4]});peel(b,-.9,.62,-1.6,.25,{s:[.22,.2,.3]})})}
const lotusFlat=(B,x,y,z,s)=>{for(let i=0;i<8;i++){const a=i/8*TAU;B.a(sph(7,4),i%2?T_LQ[2]:"#c8583c",x+cos(a)*.52*s,y,z+sin(a)*.46*s,{s:[.42*s,.03,.20*s],r:[0,-a,0],ink:false})}B.a(sph(8,4),GOLD2,x,y+.02,z,{s:[.2*s,.04,.2*s],ink:false,glow:.4})};
/* huge smiling mask, leaning back so that it looks at whoever comes in. half: one side has fallen off */
function falseFace(B,x,y,z,s=1,tl=-.75,o={}){B.g(x,y,z,o.ry||0,s,b=>b.tilt(tl,0,o.rz||0,b=>{const g=o.c||T_GD[0],G={glow:-.75,grad:.25};b.a(sph(22,14),g,0,0,0,{s:[1.62,1.95,1.05],...G});for(let j=0;j<4;j++)for(let i=0;i<9-j;i++){const a=PI*(.12+.76*(i+.5)/(9-j)),R=1.72-j*.30;b.a(sph(7,5),"#34587a",cos(a)*R*.94,1.05+sin(a)*R*.62+j*.03,-.10+j*.22,{s:.23,ink:false})}
    for(const k of[-1,1]){b.a(tube([[k*1.55,.75,-.1],[k*1.78,.2,.0],[k*1.70,-.9,.05],[k*1.55,-1.35,.05]],.20,.24,{n:9,m:8}),g,0,0,0,G);if(!(o.half&&k>0)){b.a(tube([[k*.22,.42,1.02],[k*.62,.62,.98],[k*1.12,.44,.76]],.075,.05,{n:9,m:5}),"#2a1a18",0,0,0,{ink:false});b.a(sph(12,7),g,k*.66,.18,.88,{s:[.48,.24,.22],...G});b.a(tube([[k*.24,.12,1.02],[k*.66,.02,1.10],[k*1.08,.14,.86]],.075,.05,{n:9,m:5}),"#1a1014",0,0,0,{ink:false})}}
    b.a(tube([[0,.52,1.02],[0,.05,1.18],[0,-.28,1.30]],.12,.22,{n:7,m:8}),g,0,0,0,G);b.a(sph(8,6),T_LQ[2],0,.80,1.0,{s:.10,glow:.4,ink:false});b.a(tube([[-.98,-.55,.80],[-.55,-.92,1.02],[0,-1.05,1.08],[.55,-.92,1.02],[.98,-.55,.80]],.085,.085,{n:14,m:7}),"#702620");b.a(tube([[-.92,-.57,.86],[-.5,-.86,1.10],[0,-.96,1.16],[.5,-.86,1.10],[.92,-.57,.86]],.03,.03,{n:14,m:5}),"#1a1014",0,0,0,{ink:false});
    if(o.half){for(const[a,c,d,q]of[[.95,.75,.62,.62],[1.05,.05,.60,.60],[.95,-.45,.62,.48],[.62,1.2,.62,.46]])b.a(rock((a*7|0)%5),T_MUD[(c*3+3|0)%3],a,c,d,{s:[q,q*.95,q*.55],ink:false});const dk="#140c10",N={ink:false};b.a(sph(14,10),BONE,.66,.62,.66,{s:[.60,.66,.50]});b.a(tube([[.16,.52,1.10],[.52,.66,1.20],[.98,.58,1.00],[1.20,.36,.74]],.10,.09,{n:9,m:6}),BONE);b.a(tube([[1.18,.40,.74],[1.02,-.12,.94],[.66,-.24,1.08],[.36,-.10,1.14]],.11,.10,{n:9,m:6}),BONE);b.a(sph(10,8),dk,.70,.20,.92,{s:[.36,.32,.24],r:[0,.2,-.22],...N});b.a(sph(6,5),"#ff8a3c",.70,.18,1.14,{s:.05,glow:2.2,...N});b.a(sph(7,5),dk,.22,-.20,1.20,{s:[.11,.20,.10],r:[0,0,.25],...N});
      b.a(rb(1.0,.34,.3,.08),dk,.56,-.66,.86,{r:[0,.3,.18],...N});b.a(tube([[.10,-.42,1.12],[.55,-.42,1.06],[.98,-.28,.86]],.10,.08,{n:7,m:6}),BONE);b.a(tube([[.10,-.98,1.08],[.60,-.94,1.02],[1.05,-.70,.80],[1.24,-.20,.56]],.13,.11,{n:9,m:6}),BONE);for(let i=0;i<6;i++){const t=i/5;b.a(rb(.12,.17,.09,.03),BONE,.14+t*.74,-.55+t*.10,1.15-t*.20,{r:[0,.3,.08],...N});if(i!==3)b.a(rb(.11,.15,.09,.03),BONE,.16+t*.74,-.82+t*.12,1.13-t*.20,{r:[0,.3,.1],...N})}}else{peel(b,-.95,-.2,.80,.30,{s:[.30,.34,.16]});peel(b,.45,1.25,.70,.34,{s:[.40,.24,.2]})}}))}
/* lacquer shelves full of blank scrolls */
function shelf(B,r,x,z,w=4.2,ry=0,o={}){if(r){const s=abs(sin(ry)),k=abs(cos(ry));r.ob({x,z,hw:w/2*k+.55*s,hd:.55*k+w/2*s,low:!!o.low})}const h=o.h||2.0,q=B.rnd;B.g(x,0,z,ry,1,b=>{for(const k of[-1,1])b.a(rb(.16,h,.9,.04),T_LQ[1],k*w/2,h/2,0);b.a(rb(w,h,.1,.02),"#3c1c1c",0,h/2,-.38);const n=Math.round(h/.62);for(let j=0;j<=n;j++){const Y=.1+j*(h-.14)/n;b.a(rb(w,.09,.9,.03),T_LQ[j===n?2:0],0,Y,0);b.a(rb(w,.03,.03,.01),GOLD,0,Y+.0,.46,{glow:-.8,ink:false});if(j<n)for(let i=0;i<w*2.6;i++){if(q()<.14)continue;const X=-w/2+.26+i*(w-.5)/(w*2.6-1);b.i("scr",X,Y+.05,.12+(q()-.5)*.1,{r:[0,PI/2+(q()-.5)*.1,0],s:1.05,c:pick(q,["#f0e6ca","#e4d6b0","#e8dcc0"])});if(q()<.6)b.i("scr",X+.09,Y+.22,.10,{r:[0,PI/2,0],s:1.0,c:"#ece0c0"})}else for(let i=0;i<w*1.3;i++)b.i("scr",-w/2+.4+q()*(w-.8),Y+.05+(i%2)*.1,(q()-.5)*.4,{r:[0,q()*3,0],s:1.1,c:"#ece0c0"})}for(const k of[-1,1])b.a(tube([[k*w/2,h,0],[k*(w/2+.22),h+.16,0],[k*(w/2+.18),h+.4,0]],.10,.04,{n:6,m:5}),GOLD,0,0,0,{glow:-.8})})}
function banner(B,r,x,z,h=3.4,c=T_LQ[2]){if(r)r.ob({x,z,r:.4});B.a(cyl(.06,.08,h,7),T_LQ[1],x,h/2,z);B.a(sph(8,6),GOLD,x,h+.08,z,{s:.13,glow:-.8});B.a(rb(1.0,.07,.07,.02),GOLD,x+.42,h-.18,z,{glow:-.8});B.sway(.05,x+.5,h-.2,z,b=>{for(let i=0;i<6;i++)b.a(rb(.74-(i===5?.2:0),.36,.04,.015),i%5===0?GOLD:c,x+.5,h-.40-i*.345,z+.03*sin(i),{j:.04,grad:.05,ink:false});b.a(tor(.17,.035,5,14),GOLD2,x+.5,h-1.0,z+.05,{glow:-.6,ink:false})});B.a(rock(1),T_ST[1],x,.06,z,{s:[.36,.22,.34]})}
const T_floor=(P,r,o={})=>{const q=P.rnd,W=r.w/2,D=r.d/2;P.base(rgb("#4c4a56"));P.pave({grid:1,h:[1.75,1.75],w:[2.5,2.5],cols:["#6e7a82","#7a848a","#646e78","#848c8e","#707680"].map(rgb),gap:.055,jit:.03,crack:.05,e:.07,n:4,iw:.09,ia:.5,inkc:rgb("#2c2430")});
  /* thin gold seams, rubbed away in places */const g=rgb("#c89a4c");for(let x=-Math.ceil(P.X/2.5)*2.5;x<P.X;x+=2.5)for(let z=P.Z0;z<P.Z1;z+=1.2)if(fbm(x*.3,z*.3,r.sd)>.50)P.brush([[x,z],[x+.01,z+.6],[x,z+1.15]],.05,g,.55);for(let z=P.Z0-.5;z<P.Z1;z+=1.75)for(let x=-P.X;x<P.X;x+=1.3)if(fbm(x*.3+9,z*.3,r.sd)>.50)P.brush([[x,z],[x+.6,z+.01],[x+1.25,z]],.05,g,.55);
  /* leaf that has flaked onto the stone, and mud trodden in from behind the statues */
  P.dabs(700,["#d8ac58","#e8c478","#b88a3c"].map(rgb),{where:(x,z)=>smooth(.56,.72,fbm(x*.26,z*.26,r.sd+8))*.8+smooth(W-3,W,abs(x))*.25,l0:.05,l1:.22,t0:.4,t1:.8,a0:.25,a1:.7});for(let i=0;i<9;i++)P.blob((q()-.5)*r.w,(q()-.5)*r.d,1+q()*1.7,rgb("#5a463c"),.20,.6,q()*3);
  for(let i=0;i<9;i++){const x=(q()-.5)*r.w,z=(q()-.5)*r.d,l=3+q()*5,p=[];for(let k=0;k<=8;k++)p.push([x+l*(k/8-.5),z+sin(k*.7+i)*.14]);P.brush(p,.5+q()*.8,q()<.5?rgb("#3c3448"):rgb("#c8b090"),.10,{dry:5})}for(let i=0;i<7;i++){const x=(q()-.5)*r.w*.9,z=(q()-.5)*r.d*.9;P.wet(x,z,1.6+q()*1.6,.40,.6,q()*2)}
  if(o.rim!==0){/* lacquer border */const m=.95;for(const[a,b]of[[[-W+m,-D+m],[W-m,-D+m]],[[W-m,-D+m],[W-m,D-m]],[[W-m,D-m],[-W+m,D-m]],[[-W+m,D-m],[-W+m,-D+m]]]){P.line([a,b],1.35,rgb("#5c2a2c"),.55);for(const k of[-.62,.62]){const dx=a[1]===b[1]?0:k,dz=a[1]===b[1]?k:0;P.line([[a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz]],.06,g,.6)}}scrollRim(P,r,rgb("#d8b060"),.5,{in:.95,s:.62,step:2.5,gap:.06})}};
KIT[2]={drop:6.5,cliff:"#7c4c44",voidC:"#c08c7c",voidR:[1.6,5.2],top:["#d8b070",.30],sky:"#ffe0b0",rim:"#ffb878",wind:.8,hot:"#ff9a3c",wet:"#ffd8a0",edge:[44,20,34],
  sheet:{mode:2,y:-5,a:"#6e4a6c",b:"#d89a72",c:"#ffdca0",river:[-.85,-.52,0,0]},
  mood:{bg:"#c08a74",fogNear:30,fogFar:74,sky:"#c8c0e8",ground:"#6a4458",hemi:1.0,sun:"#ffd694",sunI:2.75,sunDir:[-.80,.86,.30],tint:"#fffaf2",lift:"#0a0510",sat:1.10,con:1.06,vig:.66,bloom:.85},
  floor:(P,r,d)=>T_floor(P,r,d.fl||{}),
  motes:()=>[{kind:0,n:54,size:.07,c1:"#f0c060",c2:"#d89a38",low:-2},{kind:3,n:22,size:.10,c1:"#ffe0a0",c2:"#ffc070",low:-.5}],
  dress(B,r,def){const q=B.rnd,W=r.w/2,D=r.d/2,O=r.outline,ex=(x,k=2.9)=>r.exits.some(e=>abs(e.x-x)<k);
    if(def.rim!==0)along(O,()=>1.55,(x,z,a)=>{if(z<-D-1.2&&ex(x,1.6))return;B.g(x,0,z,a,1,b=>{b.a(rb(1.58,.30,.56,.06),T_LQ[1],0,-.02,0);b.a(rb(1.58,.05,.08,.02),GOLD,0,.10,.27,{glow:-.8,ink:false})})});
    for(const h of r.holes)along(h,()=>1.0,(x,z,a)=>B.g(x,0,z,a,1,b=>b.a(rb(1.04,.26,.34,.05),T_LQ[0],0,.04,0)));
    if(!def.noSide)for(const s of[-1,1])balustrade(B,[s*(W+.42),-D-.6],[s*(W+.42),D-1.1],pick(q,["#9c3428","#8c2c26"]),"#d8a648",{gap:.13});
    if(!def.noFar){const xs=r.exits.map(e=>e.x).sort((a,b)=>a-b);for(let i=0;i<2;i++){const x=(xs[i]+xs[i+1])/2,w=xs[i+1]-xs[i]-5.6;if(w>1.4)hall(B,x,-.3,-D-2.2,0,min(4.4,w),2.2,2.0,{lit:.9,glow:"#ffc060",c:T_RF,post:T_LQ[2],wall:T_LQ[0],base:"#8a9294",rh:1.05,ro:{rc:T_RC,gl:-.35,pearl:GOLD2,lift:.5}});else balustrade(B,[xs[i]+2.5,-D-.9],[xs[i+1]-2.5,-D-.9])}
      for(const s of[-1,1]){const x=s*(max(...xs)+2.7);if(W+.6-abs(x)>1)balustrade(B,[x,-D-1],[s*(W+.4),-D-1])}
      for(let i=0;i<5;i++){const x=(i-2)*r.w*.32+(q()-.5)*4;roof(B,x,-3.0-q()*.8,-D-9-q()*4,(q()-.5)*.3,2.6+q(),1.9,1.5,1.5,T_RF,{rc:T_RC,gl:-.3})}}
    /* cloud banks, roofs of other halls that may only be painted boards */
    for(let i=0;i<16;i++){const a=i/16*TAU+q()*.3,x=cos(a)*(W+5.4+q()*3.5),z=sin(a)*(D+4.6+q()*3);if(z>D+1.5&&abs(x)<W+2){B.i("puff",x,-3.4,D+3.8+q()*1.5,{s:1.8+q(),r:[0,q()*.8,0],c:"#d8a890"});continue}B.i("puff",x,-3.4+q()*1.2,z,{s:1.7+q()*1.5,r:[0,(q()-.5)*.8,0],c:pick(q,["#e8b898","#dca890","#f0c8a4"])})}
    if(!def.noSide)for(const s of[-1,1]){roof(B,s*(W+7.2+q()),-2.8,-D*.35+q()*3,PI/2+(q()-.5)*.4,2.7,1.9,1.5,1.5,T_RF,{rc:T_RC,gl:-.3});if(q()<.6)falseFace(B,s*(W+5.0),-2.6,D*.55,1.25,-.95,{ry:s*-.5})}
    const free=(x,z)=>inside(O,x,z)&&!r.obstacles.some(o=>o.r?hyp(o.x-x,o.z-z)<o.r+.3:abs(o.x-x)<o.hw+.3&&abs(o.z-z)<o.hd+.3)&&!r.exits.some(e=>hyp(e.x-x,e.z-z)<2.1);
    for(let i=0;i<34;i++){const s=q()<.5?-1:1,x=q()<.6?s*(W-.2-q()*1.8):(q()-.5)*r.w,z=abs(x)>W-2?(q()-.5)*r.d:s*(D-q()*1.2);if(free(x,z))B.i("flake",x,.01,z,{s:.8+q()*.8,c:pick(q,T_GD)})}
    for(let i=0;i<4;i++)B.shaft((i-1.5)*r.w*.24+q()*2,-.2,-D+1+q()*r.d*.5,2.0+q()*1.8,9,"#ffd48c",.05+q()*.025,-.6);
    for(let i=0;i<8;i++){const s=i%2?1:-1;B.mist(s*(W+3+q()*4),-1.6-q(),(q()-.5)*r.d*1.2,10+q()*4,6,"#e0a88c",.22)}for(let i=0;i<4;i++)B.scroll((i-1.5)*r.w*.32+q()*2,.4+q()*.6,-D-6-q()*1.5,8+q()*3,"#f0c49c",.55);for(const s of[-1,1])for(let i=0;i<2;i++)B.scroll(s*(W+4.2+q()*2),-1.2,-D*.45+i*D+q()*2,5.6+q()*2,"#ecb894",.5)}};
/* temple gate: lacquer posts, bracket beam, golden roof, two studded leaves */
GATE[2]={shape:[[-1.25,0],[-1.25,2.85],[1.25,2.85],[1.25,0]],door(part,g){part(b=>{for(const k of[-1,1]){b.a(cyl(.27,.31,3.3,11),T_LQ[2],k*1.62,1.7,.1,{grad:.4});b.a(lathe("pbase",[[0,.34],[.36,.34],[.46,.22],[.42,.08],[.5,0],[0,0]],12),T_ST[2],k*1.62,0,.1);b.a(tor(.29,.05,5,14),GOLD,k*1.62,2.85,.1,{r:[PI/2,0,0],glow:-.8});b.a(tor(.31,.05,5,14),GOLD,k*1.62,.55,.1,{r:[PI/2,0,0],glow:-.8});b.a(rb(.7,2.9,.34,.05),T_LQ[0],k*2.2,1.45,-.1,{grad:.4});b.a(rb(.42,1.6,.06,.02),GOLD,k*2.2,1.6,.09,{glow:-.75,ink:false});peel(b,k*2.2,.62,.1,.2,{s:[.24,.3,.06]});for(let i=0;i<3;i++)b.a(rb(.3-.05*i,.16,.34+.12*i,.04),i%2?GOLD:"#3f6a78",k*1.62,3.3+i*.13,.14,{glow:i%2?-.7:0})}
      b.a(rb(4.4,.34,.44,.06),T_LQ[2],0,3.05,.06);b.a(rb(3.0,.10,.06,.02),GOLD,0,3.05,.30,{glow:-.8,ink:false});for(let i=0;i<5;i++)b.a(sph(7,5),"#4a90a0",-1.2+i*.6,3.05,.32,{s:.07,glow:.3,ink:false});roof(b,0,3.55,-.45,0,2.85,.92,2.2,.72,T_RF,{lift:.46,rc:T_RC,gl:-.35,pearl:GOLD2});b.a(rb(3.1,.14,1.5,.05),T_ST[0],0,.02,.8);for(const k of[-1,1])lampion(b,k*2.25,3.05,.62,.66,"#ffa040",{light:k>0,r:4.6,p:1.0})});g.fix=g.doors.pop();
    for(const k of[-1,1])part(b=>{b.a(rb(1.22,2.8,.14,.03),T_LQ[2],-k*.61,1.42,0,{grad:.3});for(let i=0;i<3;i++)for(let j=0;j<5;j++)b.a(sph(7,5),GOLD,-k*(.24+i*.36),.45+j*.5,.1,{s:.08,glow:-.9});b.a(tor(.16,.04,5,12),GOLD2,-k*1.04,1.3,.17,{glow:-.9});b.a(rb(1.2,.12,.05,.02),GOLD,-k*.61,.14,.08,{glow:-.8,ink:false})},k*1.22)},
  move(g,k){g.doors[0].rotation.y=k*1.95;g.doors[1].rotation.y=-k*1.95}};
const runner=(P,x0,x1,z0,z1)=>{const a=rgb("#6c2c30"),g=rgb("#d0a450");P.c.fillStyle=css(a,.88);P.c.fillRect(x0,z0,x1-x0,z1-z0);P.dabs(300,[a,rgb("#582228"),rgb("#84403c")],{where:(x,z)=>x>x0&&x<x1&&z>z0&&z<z1?1:0,l0:.1,l1:.6,a0:.1,a1:.3,dir:()=>PI/2});for(const x of[x0+.22,x1-.22])P.brush([[x,z0],[x,(z0+z1)/2],[x,z1]],.10,g,.7,{even:1})};
LAY[2]=[
 {id:"smiles",name:"The Hall of Five Hundred Smiles",sub:"None of them reach the eyes",size:[31,21],build(B,r){
   for(const s of[-1,1]){arhat(B,r,s*9.8,-5.2,s*-.75,1.05,{v:s>0?1:2});arhat(B,r,s*10.8,-.2,s*-1.2,1.05,{v:s>0?3:0});arhat(B,r,s*10.2,4.6,s*-1.75,1.0,{v:s>0?2:1})}censer(B,r,0,-2.8,1.3,{c:"#c88e34",e:GOLD2,smoke:"#e0c8b0"});for(const s of[-1,1]){r.ob({x:s*4.4,z:-4.4,r:.5,low:true});B.a(candG(),GOLD,s*4.4,0,-4.4,{glow:-.8});B.a(cyl(.08,.08,.5,8),"#b8402c",s*4.4,1.1,-4.4);B.flame(s*4.4,1.35,-4.4,.35,"#ffb050",2);B.light(s*4.4,1.7,-4,"#ffb060",5.5,1.4)}
   r.paint.push(P=>{runner(P,-1.6,1.6,0,9.2);P.ring(0,-2.8,2.9,.34,rgb("#4a2830"),.8);P.ring(0,-2.8,2.9,.11,rgb("#d0a450"),.8);P.lotus(0,-2.8,2.4,["#7a3a3c","#944c44","#b0685a"].map(rgb),{al:.8,la:.6});for(let i=0;i<3;i++)P.cloud(0,1.8+i*2.5,.8,0,rgb("#d0a450"),.6)})}},
 {id:"cymbals",name:"The Cymbal Court",sub:"Do not stand between them",size:[30,22],build(B,r){
   cymbal(B,-4.6,.26,-2.4,2.5,.08,.4,.05,{wear:1});r.ob({x:-4.6,z:-2.4,r:2.25,low:true});
   /* the twin stands in a frame, waiting */r.ob({x:4.9,z:-3.2,hw:2.45,hd:.75});B.g(4.9,0,-3.2,0,1,b=>{for(const k of[-1,1]){b.a(cyl(.13,.16,3.9,8),T_LQ[2],k*2.2,1.95,0);b.a(sph(8,6),GOLD,k*2.2,3.98,0,{s:.2,glow:-.8});b.a(rb(.4,.24,1.5,.06),T_LQ[1],k*2.2,.12,0)}b.a(rb(4.9,.22,.24,.05),T_LQ[0],0,3.6,0);b.a(cyl(.03,.03,1.0,5),"#c8a468",-.5,3.0,.05);b.a(cyl(.03,.03,1.0,5),"#c8a468",.5,3.0,.05)});cymbal(B,4.9,1.95,-3.05,1.8,PI/2-.22,0,0,{wear:1});B.light(4.9,2.6,-.6,"#ffb868",7,.8);
   drum(B,r,-10.4,3.8,1.0,.9);drum(B,r,10.6,3.6,1.0,-.9);banner(B,r,-11.2,-4.6);banner(B,r,11.4,-5.0);
   r.paint.push(P=>{const g=rgb("#d0a450"),d=rgb("#4a2830");for(const[x,z,n]of[[-4.6,-2.4,3],[4.9,-1.4,3]])for(let i=0;i<n;i++)P.ring(x,z,3.0+i*.9,.08,g,.5-i*.12);P.ring(.2,2.6,2.2,.26,d,.7);P.ring(.2,2.6,2.2,.09,g,.8);P.lotus(.2,2.6,1.7,["#7a3a3c","#944c44","#b0685a"].map(rgb),{al:.75,la:.6})})}},
 {id:"hand",name:"The Open Hand",sub:"It promised to hold up the world. It is mostly plaster",size:[29,22],build(B,r){
   bigHand(B,-.4,0,-2.4,.32,1.05);r.ob({x:-.4,z:-2.4,r:2.0});r.ob({x:-1.2,z:-4.8,r:1.75});r.ob({x:1.1,z:-4.6,r:1.45});r.ob({x:.4,z:.2,r:1.2,low:true});r.ob({x:2.0,z:-2.6,r:1.2});B.light(-.4,3.4,.6,"#ffc070",8.5,.85);for(let i=0;i<9;i++)B.i("flake",-.4+cos(i*2.4)*2.9,.01,-2+sin(i*2.4)*2.6,{s:1.5,c:T_GD[i%3]});
   arhat(B,r,-10.2,-4.4,.8,1,{v:3});arhat(B,r,10.4,-4.6,-.8,1,{v:1});banner(B,r,-11.4,3.6);banner(B,r,10.6,4.0);r.ob({x:6.6,z:3.0,r:.8,low:true});B.a(rock(2),T_GD[1],6.6,.15,3.0,{s:[.7,.42,.6],glow:-.7});B.a(rock(3),T_MUD[0],7.2,.12,3.4,{s:[.4,.3,.36]});
   r.paint.push(P=>{P.ring(-.4,-2.2,5.0,.4,rgb("#4a2830"),.6);P.ring(-.4,-2.2,5.0,.12,rgb("#d0a450"),.7);for(let i=0;i<13;i++){const a=i/13*TAU;P.cloud(-.4+cos(a)*4.15,-2.2+sin(a)*4.0,.62,a+PI/2,rgb("#d0a450"),.5)}})}},
 {id:"drums",name:"The Drum Terrace",sub:"No drummer, and always a beat late",size:[30,21],build(B,r){
   r.ob({x:0,z:-3.6,hw:2.6,hd:1.75});B.a(rb(5.7,.26,3.9,.08),T_ST[1],0,.12,-3.6);B.a(rb(5.46,.07,3.66,.03),"#a87830",0,.30,-3.6,{glow:-.75});B.a(rb(5.2,.26,3.4,.08),T_LQ[1],0,.40,-3.6);for(let i=0;i<9;i++)B.a(sph(7,5),T_LQ[2],-2.3+i*.575,.38,-1.88,{s:[.25,.13,.09],ink:false});drum(B,null,0,-3.9,1.85,0,{y:.5});B.light(0,3.2,-.4,"#ffb868",8,.9);for(const k of[-1,1]){B.a(tube([[k*2.1,.5,-2.5],[k*1.9,1.3,-2.2],[k*1.3,2.0,-2.3]],.07,.09,{n:6,m:6}),"#8a6440");B.a(sph(9,7),"#c8583c",k*1.2,2.1,-2.32,{s:.24})}
   for(const s of[-1,1]){drum(B,r,s*8.2,-4.2,1.05,s*-.5);drum(B,r,s*10.0,2.8,1.05,s*-1.3);banner(B,r,s*12.2,-1.0,3.4,s>0?"#3f6a78":T_LQ[2])}cymbal(B,-4.6,.12,4.0,.85,0,0,.05);cymbal(B,-5.0,.42,4.1,.8,.16,1,.1);r.ob({x:-4.8,z:4.0,r:.85,low:true});
   r.paint.push(P=>{const g=rgb("#d0a450");for(let i=0;i<5;i++){P.ring(0,-3.6,4.2+i*1.5,.22-.03*i,rgb("#4a2830"),.45-i*.07);P.ring(0,-3.6,4.2+i*1.5,.07,g,.6-i*.1)}})}},
 {id:"shelves",name:"The Scripture Shelves",sub:"Ten thousand scrolls, every one of them blank",size:[31,21],build(B,r){
   for(const s of[-1,1]){shelf(B,r,s*7.4,-5.0,4.6,0);shelf(B,r,s*10.6,1.6,4.2,s*-PI/2,{h:1.5})}
   /* reading desk with one unrolled sheet and nothing on it */r.ob({x:0,z:-1.8,hw:1.6,hd:.85,low:true});B.g(0,0,-1.8,0,1,b=>{b.a(rb(3.2,.14,1.5,.04),T_LQ[2],0,.86,0);for(const i of[-1,1]){b.a(rb(.16,.86,1.2,.04),T_LQ[1],i*1.3,.43,0);b.a(tube([[i*1.6,.88,0],[i*1.82,1.0,0],[i*1.76,1.2,0]],.08,.04,{n:5,m:5}),GOLD,0,0,0,{glow:-.8})}b.a(rb(1.7,.03,.86,.01),"#f4ecd4",-.1,.95,.05,{ink:false});for(const i of[-1,1])b.a(cyl(.07,.07,.95,8),"#e8dcb8",-.1+i*.86,1.0,.05,{r:[PI/2,0,0]});b.a(tube([[1.15,.94,.2],[1.22,1.2,.1],[1.24,1.55,.0]],.03,.03,{n:5,m:5}),"#6a4430");b.a(lathe("inkpot",[[0,.16],[.14,.14],[.18,.05],[.14,0],[0,0]],9),INK,.98,.93,-.25)});lampion(B,-1.35,2.5,-1.9,.8,"#ffb050",{light:1,r:7,p:1.1});B.a(tube([[-1.9,0,-2.5],[-1.9,1.9,-2.5],[-1.35,2.55,-1.95]],.06,.045,{n:8,m:6}),T_LQ[1]);
   for(let i=0;i<34;i++){const a=i*2.4,e=2.4+B.rnd()*5.6,x=cos(a)*e*1.25,z=-1+sin(a)*e*.75;if(abs(x)>8.6||abs(z)>7)continue;B.i("scr",x,0,z,{r:[0,B.rnd()*3,0],s:1.15,c:pick(B.rnd,["#f0e6ca","#e4d6b0"])})}arhat(B,r,-3.6,-6.6,.2,.85,{v:2});arhat(B,r,3.6,-6.6,-.2,.85,{v:0});
   r.paint.push(P=>{const w=rgb("#e4dabc"),d=rgb("#8a7a64");for(let i=0;i<8;i++){const x=(P.rnd()-.5)*18,z=-3+P.rnd()*9,a=(P.rnd()-.5)*1.4,l=1.6+P.rnd()*1.8,p=[];for(let k=0;k<=8;k++)p.push([x+cos(a)*l*(k/8-.5)*2,z+sin(a)*l*(k/8-.5)*2+sin(k*.8)*.08]);P.brush(p,.74,rgb("#2c2430"),.4,{even:1});P.brush(p,.66,w,.62,{even:1});for(const f of[-.24,.24])P.line(p.map(q=>[q[0]-sin(a)*f,q[1]+cos(a)*f]),.03,d,.5)}})}}
];
LAY[2].rest={id:"rest",name:"The Gate Cook's Yard",sub:"All that incense was only ever lunch",size:[24,18],build(B,r){
  soupPot(B,r,0,-1.2,1.05,{steam:"#f0dcc8",soup:"#c8b46a"});foodTable(B,r,4.6,-2.8,-.28);luggage(B,r,-4.4,-3.6,.3,.95);mat(B,-3.7,1.4,1.4,2.4,.6,["#46607c","#e4d6b0","#a43a2c"]);mat(B,3.7,1.7,1.4,2.4,-.6,["#a43a2c","#e4d6b0","#3f6a68"]);
  washing(B,[-9.8,2.7,-4.4],[-6.0,2.7,-6.8],[["robe","#d8963c","#7a3a2c"],["pants","#6a4a70","#d8b060"],["socks","#d8d0bc"]]);for(const[x,z]of[[-9.8,-4.4],[-6.0,-6.8]]){B.a(cyl(.07,.09,2.8,6),T_LQ[1],x,1.35,z);r.ob({x,z,r:.35})}arhat(B,r,9.6,-5.0,-.7,.9,{v:1});/* somebody put an apron on him */B.g(9.6,0,-5.0,-.7,.9,b=>b.a(rb(.9,.75,.05,.02),"#e4dcc8",0,1.1,.74,{r:[-.12,0,0]}));r.ob({x:-9.4,z:2.8,r:1,low:true});crate(B,-9.4,0,2.8,1,.2);basket(B,-9.4,1,2.8,.7,"#a88450",["#f0a078"]);jar(B,-10.4,0,3.8,.8,"#3f6a72");lampPole(B,r,9.2,3.0,2.5,-1,"#ffa850");
  r.paint.push(P=>P.blob(0,-.6,5.6,rgb("#d89848"),.22))}};
LAY[2].shop={id:"shop",name:"The Old White Turtle, Afloat",sub:"He says a cloud is only slow water",size:[24,18],exits:[-.25,0,.25],rim:0,noSide:true,floor:shellFloor,build(B,r){const q=B.rnd;
  r.rug=["#7a2c2c","#e0b458","#46607c"];turtle(B,r,{skin:"#cdbfa4",dark:"#a08c74"});stall(B,r,1.7,-2.9,["#a43a2c","#f0dcae"]);lampPole(B,r,8.6,1.6,2.4,-1,"#ffa850");for(let i=0;i<20;i++){const a=i/20*TAU,x=cos(a)*(r.w/2+3.4+q()*1.6),z=sin(a)*(r.d/2+3.0+q()*1.2);B.i("puff",x,-2.3+q()*.5,z,{s:1.3+q()*.8,r:[0,(q()-.5)*.8,0],c:pick(q,["#f0c8a8","#e4b498","#fad8b4"])})}}};
LAY[2].event={id:"event",name:"The Face Under the Gold",sub:"It has been smiling for a very long time",size:[25,19],build(B,r){
  falseFace(B,0,.75,-3.3,1.75,-.72,{half:1});r.ob({x:0,z:-3.4,r:2.6});r.ob({x:-1.6,z:-3.9,r:1.9});r.ob({x:1.6,z:-3.9,r:1.9});B.light(.2,4.2,.8,"#ffb868",9,.8);for(let i=0;i<14;i++){const a=PI*.05+i/13*PI*.9;B.i("flake",cos(a)*(2.8+B.rnd()),.01,-3+sin(a)*(2.7+B.rnd()),{s:1.5+B.rnd(),c:T_GD[i%3]})}for(let i=0;i<5;i++)B.a(rock(i),pick(B.rnd,T_MUD),1.6+i*.42,.1,-.9+cos(i*2)*.35,{s:.22+B.rnd()*.16});
  for(const s of[-1,1]){r.ob({x:s*5.4,z:-1.2,r:.55,low:true});B.a(candG(),GOLD,s*5.4,0,-1.2,{glow:-.8});B.a(cyl(.08,.08,.5,8),"#b8402c",s*5.4,1.1,-1.2);B.flame(s*5.4,1.35,-1.2,.35,"#ffb050",2);B.halo(s*5.4,1.5,-1.2,1.8,"#ffb050",.2)}arhat(B,r,-9.4,-3.8,.9,.95,{v:3});arhat(B,r,9.4,-3.8,-.9,.95,{v:2});
  r.paint.push(P=>{for(const[R,a]of[[4.4,.75],[5.6,.5]]){P.ring(0,-3,R,.3,rgb("#4a2830"),a*.8);P.ring(0,-3,R,.1,rgb("#d0a450"),a)}for(let i=0;i<9;i++){const a=PI*.08+i/8*PI*.84;P.cloud(cos(a)*5.0,-3+sin(a)*5.0,.6,a+PI/2,rgb("#d0a450"),.6)}for(let i=0;i<8;i++){const a=PI*.12+i/7*PI*.76;P.crack(cos(a)*3.0,-3+sin(a)*2.9,a,1+P.rnd()*1.4,.07,rgb("#2c2028"),0,1)}})}};
LAY[2].boss={id:"boss",name:"The Counterfeit Throne",sub:"Everything here is gold, down to the first scratch",size:[34,24],noFar:true,noSide:true,exits:[-.33,0,.33],fl:{rim:0},build(B,r){const q=B.rnd,W=r.w/2,D=r.d/2;
  cutCorners(r,[.7,.7,2.4,.7],[[4.6,4.4],[4.6,4.4],[4.6,3.8],[4.6,3.8]],.2);
  /* two faces of the same lie, leaning on the far edge between the gates */
  falseFace(B,-5.6,1.0,-D-2.3,1.22,-.80,{});falseFace(B,5.6,1.0,-D-2.3,1.22,-.80,{half:1});for(const s of[-1,1])B.light(s*5.6,3.0,-D+1.4,"#ffb868",8,.8);
  /* his hands hold the terrace up, or so we are told: fingers over both rims */
  for(const s of[-1,1]){for(let i=0;i<4;i++){const z=-4.4+i*3.1,l=[1.0,1.18,1.12,.9][i],bone=s>0&&i===2;r.ob({x:s*(W-.55),z,r:.95});const g=T_GD[i%3],G={glow:-.75,grad:.2},tip=[s*(W-1.1*l),.42,z+.1];if(bone){B.a(tube([[s*(W+4.4),-5,z],[s*(W+3.0),-.8,z],[s*(W+1.8),1.15,z]],1.0,.74,{n:10,m:11}),g,0,0,0,G);B.a(rock(2),T_MUD[0],s*(W+1.6),1.22,z,{s:[.42,.70,.72],ink:false});B.a(tube([[s*(W+1.6),1.25,z],[s*(W+.4),1.3,z+.05],[s*(W-.5),.75,z+.1],tip],.24,.15,{n:9,m:7}),BONE);for(const t of[.5,1.5])B.a(sph(8,6),BONE,s*(W+t-.4),t>1?1.32:1.12,z+.05,{s:.29})}else{B.a(tube([[s*(W+4.4),-5,z],[s*(W+3.0),-.8,z],[s*(W+1.5),1.25,z],[s*(W-.2),1.2,z+.05],tip],1.05,.52,{n:17,m:12}),g,0,0,0,G);B.a(sph(11,8),g,tip[0],tip[1],tip[2],{s:.53,...G});B.a(sph(10,6),GOLD2,s*(W-.95*l),.80,z+.1,{s:[.42,.16,.32],r:[0,0,s*.55],glow:-.7,ink:false});B.a(tor(.80,.06,5,18),T_MUD[1],s*(W+1.0),1.12,z,{r:[0,PI/2,0],s:[1,1,1],ink:false});if(i%2)peel(B,s*(W+.4),1.86,z+.3,.36,{s:[.5,.2,.4]})}}
    for(let i=0;i<5;i++)B.i("puff",s*(W+5.0+q()*2),-2.6+q()*.6,-6+i*3.6,{s:1.6+q()*.7,r:[0,q(),0],c:pick(q,["#f0c8a8","#e4b498"])});for(const f of[-1,1]){const x=s*(W-4.9),z=f>0?5.4:-4.8;r.ob({x,z,r:.7});B.a(lathe("tall",[[0,1.5],[.46,1.5],[.5,1.38],[.22,1.2],[.16,.7],[.3,.5],[.2,.34],[.56,.1],[.56,0],[0,0]],14),T_GD[0],x,0,z,{glow:-.8});for(let i=0;i<5;i++)B.a(rock(i),"#ff8a34",x+cos(i*2.4)*.22,1.52,z+sin(i*2.4)*.22,{s:.12,glow:1.6,ink:false});B.flame(x,1.5,z,.85,"#ffa03c",2);B.light(x,2.4,z+.3,"#ffa850",7,1.6,.22);B.halo(x,2,z,2.8,"#ffa040",.22)}}
  for(let i=0;i<4;i++)roof(B,(i-1.5)*9,-2.6,-D-9-q()*3,(q()-.5)*.3,3,2,1.6,1.6,T_RF,{rc:T_RC,gl:-.3});
  r.paint.push(P=>{const d=rgb("#3c222e"),g=rgb("#d8ac58"),z0=.4;P.rings(0,z0,1.0,9.2,{h:[1.35,1.75],w:[1.9,2.9],cols:["#626e78","#6e7a82","#586470","#76808a"].map(rgb),crack:.05,n:4,iw:.09,ia:.5,inkc:rgb("#2c2430")});for(const[R,w]of[[9.4,.7],[6.2,.36],[3.1,.3]]){P.ring(0,z0,R,w,rgb("#5c2a2c"),.9);P.ring(0,z0,R+w*.42,.07,g,.85);P.ring(0,z0,R-w*.42,.07,g,.85)}for(let i=0;i<16;i++){const a=i/16*TAU;P.cloud(cos(a)*7.8,z0+sin(a)*7.8,.92,a+PI/2,g,.55)}
    /* a ring of cymbals and a lotus that was painted in a hurry */for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,x=cos(a)*4.65,z=z0+sin(a)*4.65;P.dab(x,z,.86,.86,0,d,.7);P.dab(x,z,.76,.76,0,rgb("#a8823f"),.8);for(const e of[.6,.44,.2])P.ring(x,z,e,.05,d,.6);P.dab(x-.2,z-.2,.16,.08,-.7,rgb("#f0d898"),.6)}P.lotus(0,z0,2.8,["#7a3034","#94463c","#b0644c","#c88a5c"].map(rgb),{al:.88,la:.85,line:g,rows:[[1,0],[.76,.5],[.52,0]]});P.brush(P.spl([[1.6,z0+1.6],[2.1,z0+2.3],[1.9,z0+3.4],[2.2,z0+4.2]]),.16,rgb("#7a3034"),.6)})}};

/* ================================================================ the camp at the foot of Five Elements Mountain, dusk */
/* a hanging scroll of evening sky far behind everything */
function duskSky(r){const c=document.createElement("canvas");c.width=1024;c.height=512;const g=c.getContext("2d"),q=NB.rng(81);let k=g.createLinearGradient(0,0,0,512);for(const[t,a]of[[0,"#3a4668"],[.16,"#6a5a7c"],[.34,"#b47a78"],[.50,"#e0a070"],[.62,"#d89a78"],[.80,"#a07c84"],[1,"#7c6a7c"]])k.addColorStop(t,a);g.fillStyle=k;g.fillRect(0,0,1024,512);
  k=g.createRadialGradient(300,236,4,300,236,190);k.addColorStop(0,"rgba(255,214,140,.85)");k.addColorStop(.12,"rgba(255,190,110,.5)");k.addColorStop(1,"rgba(255,170,100,0)");g.fillStyle=k;g.fillRect(0,0,1024,512);g.fillStyle="#e8603c";g.beginPath();g.arc(300,236,22,0,TAU);g.fill();
  /* long dry brush strokes */for(let i=0;i<150;i++){const y=q()*300,x=q()*1024,l=80+q()*260;g.strokeStyle=q()<.5?"rgba(255,226,180,.07)":"rgba(70,56,96,.08)";g.lineWidth=1+q()*7;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+(q()-.5)*14,x+l,y+(q()-.5)*8);g.stroke()}
  /* three ranges, washed out towards the foot */
  [["#7a6a8c",262,34,.0075],["#4f6a7c",300,44,.011],["#3c5a5c",346,40,.016]].forEach(([col,y0,h,f],n)=>{const top=x=>y0-h*(.35+.65*Math.abs(Math.sin(x*f+n*2.1)))*(.6+.5*Math.sin(x*f*.37+n))-6*Math.sin(x*f*5.3+n);g.beginPath();g.moveTo(0,512);for(let x=0;x<=1024;x+=6)g.lineTo(x,top(x));g.lineTo(1024,512);g.closePath();const w=g.createLinearGradient(0,y0-h,0,y0+78);w.addColorStop(0,col);w.addColorStop(1,"rgba(216,160,130,0)");g.fillStyle=w;g.globalAlpha=.82;g.fill();g.globalAlpha=.5;g.strokeStyle="#2c2434";g.lineWidth=1.6;g.beginPath();for(let x=0;x<=1024;x+=6)x?g.lineTo(x,top(x)):g.moveTo(x,top(x));g.stroke();g.globalAlpha=1});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,fog:false,depthWrite:false}),s=new T.Mesh(new T.PlaneGeometry(92,34),m);s.position.set(2,-5.4,-42);s.renderOrder=-5;r.root.add(s);(r.own=r.own||[]).push(t,m)}
/* five stone fingers on one broad palm, cut in ledges like a painted cliff. The hollow at the foot is just wide enough for one monkey */
const slabGeo=i=>K("fslab"+i,()=>{const P=[],m=8,lv=[[0,.86],[.10,1.0],[.80,.94],[.90,.86],[1,.66]],at=(k,j)=>{const[y,w]=lv[k],a=(j%m+.5)/m*TAU,sq=1/Math.pow(Math.pow(abs(cos(a)),4)+Math.pow(abs(sin(a)),4),.25),f=.90+.16*hash(j%m+i*13,2)+.07*hash(j%m,k+i*7);return[cos(a)*w*f*sq,y,sin(a)*w*f*sq*.8]};for(let k=0;k<lv.length-1;k++)for(let j=0;j<m;j++){const A=at(k,j),B=at(k,j+1),C=at(k+1,j),D=at(k+1,j+1);P.push(...A,...C,...B,...B,...C,...D)}const n=lv.length-1;for(let j=0;j<m;j++)P.push(0,1.05,0,...at(n,j+1),...at(n,j));const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});
function fiveFingers(r){const g=new T.Group(),B=new Builder(NB.rng(500)),q=B.rnd,C=["#7c6a70","#6c5e6a","#8a7470"],G=["#3f7a74","#4f8a70","#356a72"];
  /* foot x, foot y, lean, length, width */const F=[[-3.05,-1.75,.52,2.5,.80],[-1.62,-.55,.17,2.95,.74],[-.02,-.35,.0,3.25,.78],[1.52,-.55,-.15,2.85,.74],[2.86,-.95,-.32,2.15,.64]];
  F.forEach(([x,y,ln,L,w],i)=>B.g(x,y,0,0,1,b=>b.tilt(-.05,0,ln,b=>{let Y=0;[[.40,1],[.33,.90],[.27,.78]].forEach(([h,k],j)=>{const H=L*h;b.a(slabGeo((i+j*2)%5),C[(i+j)%3],(hash(i,j)-.5)*.08,Y,0,{s:[w*k,H*1.03,w*k],r:[(j-1)*.05,(hash(j,i)-.5)*.35,(hash(i+3,j)-.5)*.07],grad:.42});
      /* a ledge at every joint, green where the rain sits */if(j)for(let n=0;n<4;n++){const a=PI*(.10+.27*n);b.a(rock(n+i),G[(n+i+j)%3],cos(a)*w*k*1.02,Y+.02,sin(a)*w*k*.84,{s:[w*.30,w*.11,w*.24],r:[0,a,0]})}Y+=H*.985});
    for(let n=0;n<3;n++)b.a(rock(n),G[(n+i)%3],(n-1)*w*.32,Y+.02,.05,{s:[w*.34,w*.16,w*.36]});
    for(const t of[.44,.75]){const sd=(i+(t>.5))%2?-1:1,a=sd*w*.86,yy=L*t;b.a(tube([[a,yy,.3],[a+sd*.16,yy+.14,.42],[a+sd*.17,yy+.34,.46]],.045,.03,{n:5,m:5}),"#4a3630");for(let j=0;j<3;j++)b.a(sph(8,5),G[(j+i)%3],a+sd*(.10+j*.10),yy+.30+(j%2)*.13,.46+(j-1)*.08,{s:[.26,.08,.18]})}})));
  /* the palm, heel towards us, and the skirts of the mountain */for(const[x,y,z,w,h,k]of[[-1.7,-4.6,.1,1.55,4.3,0],[.1,-4.6,.2,1.7,4.6,1],[1.8,-4.6,.1,1.5,4.2,2],[-3.3,-4.6,.1,1.2,3.3,3],[3.2,-4.6,-.1,1.15,3.5,4]])B.a(slabGeo(k),C[k%3],x,y,z,{s:[w,h,w],r:[0,(k-2)*.12,0],grad:.4});
  for(let i=0;i<10;i++)B.a(cragGeo(i%4),i%3===2?G[i%3]:C[i%3],-6.2+i*1.38,-4.7,.7+(i%2)*.7,{s:[1.35,2.3+(i%3)*.45+abs(i-4.5)*.10,1.2],r:[0,i*1.7,0],grad:.5});
  B.a(sph(12,9),"#120d12",.95,-1.35,1.80,{s:[.56,.52,.30],ink:false});for(let i=0;i<8;i++){const a=PI*(-.06+i/7*1.12);B.a(rock(i),C[i%3],.95+cos(a)*.68,-1.35+sin(a)*.62,1.92,{s:[.23,.20,.22]})}
  /* the seal that held it all down, torn in half */B.sway(.05,1.0,.1,1.5,b=>{b.a(rb(.40,.62,.03,.01),"#e8bc58",.98,-.28,1.96,{r:[-.1,0,.10],glow:.42,ink:false});b.a(cone(.20,.2,3),"#e8bc58",1.04,-.66,2.0,{r:[PI,0,.2],s:[1,1,.1],glow:.42,ink:false});for(let i=0;i<3;i++)b.a(tube([[.87+i*.11,-.06,1.99],[.92+i*.11,-.28,2.01],[.86+i*.12,-.48,2.02]],.022,.012,{n:6,m:4}),"#b03424",0,0,0,{ink:false})});
  for(let i=0;i<5;i++)B.scroll(-5.2+i*2.6,-1.95+(i%2)*.30,2.8+(i%2)*.5,4.4+q()*1.2,"#e8bca4",.62);for(const[x,y,w]of[[-3.5,.55,3.0],[3.6,.35,3.2]])B.scroll(x,y,1.5,w,"#f0c8ac",.45);
  B.mesh(g,{cast:false});g.position.set(-.2,0,-16);r.root.add(g);return g}
/* the Old Earth God: as tall as a table, wearing the roof of his own shrine as a hat */
function earthGod(r,x,z){const g=new T.Group(),q=NB.rng(9);const b=new Builder(q),sk="#d89a70",rb1="#8a6440",rb2="#6c4c34",ms="#5f8050",wh="#f2ece0";
  /* stool */b.a(cyl(.44,.40,.12,12),"#8a6444",0,.50,0);for(let i=0;i<3;i++){const a=i/3*TAU+.4;b.a(cyl(.05,.06,.5,6),"#6a4a34",cos(a)*.27,.25,sin(a)*.27,{r:[sin(a)*.12,0,-cos(a)*.12]})}
  b.a(lathe("egrobe",[[0,.92],[.20,.88],[.30,.66],[.40,.34],[.50,.06],[.46,0],[0,0]],16),rb1,0,.56,0,{grad:.35});b.a(tor(.47,.035,5,20),"#d0a458",0,.64,0,{r:[PI/2,0,0]});for(const[a,y,c]of[[.5,.26,"#a87c4c"],[1.9,.32,"#6f7f5c"],[2.7,.2,"#9c5438"]])b.a(rb(.18,.17,.03,.01),c,cos(a)*.44,.56+y,sin(a)*.44,{r:[-.25,PI/2-a,0],ink:false});for(const k of[-1,1])b.a(sph(8,5),"#4a3a34",k*.18,.60,.42,{s:[.13,.08,.18]});
  /* moss shawl */for(let i=0;i<9;i++){const a=i/9*TAU;b.a(sph(8,5),i%2?ms:"#73945c",cos(a)*.25,1.38-.04*(i%2),sin(a)*.22,{s:[.17,.11,.17]})}
  /* head */b.a(sph(14,10),sk,0,1.66,.06,{s:[.27,.27,.26],grad:.15});b.a(sph(8,6),"#cc8460",0,1.63,.33,{s:[.075,.07,.07]});for(const k of[-1,1]){b.a(sph(7,6),sk,k*.27,1.63,.04,{s:[.06,.12,.08]});b.a(sph(5,4),"#241a1c",k*.10,1.70,.295,{s:[.030,.036,.02],ink:false});b.a(tube([[k*.05,1.79,.31],[k*.14,1.83,.30],[k*.26,1.74,.27],[k*.30,1.60,.27]],.045,.02,{n:7,m:5}),wh);b.a(sph(6,5),"#e08a68",k*.16,1.60,.27,{s:[.055,.04,.03],ink:false})}
  b.sway(.02,0,1.5,.3,b=>{b.a(tube([[0,1.55,.24],[0,1.34,.40],[.02,1.02,.50],[0,.74,.56],[.04,.60,.58]],1,1,{n:12,m:9,ridge:.12,rf:t=>.17*(1-t*t*.86)+.02}),wh,0,0,0,{grad:.15});for(const k of[-1,1])b.a(tube([[k*.03,1.57,.35],[k*.16,1.52,.36],[k*.24,1.36,.38]],.045,.015,{n:6,m:5}),wh)});
  /* hat */b.g(0,1.86,.03,0,.20,b=>roof(b,0,0,0,0,1.9,1.55,1.1,1.0,"#4a7078",{rc:"#8a3a2c",lift:.7,pearl:GOLD2}));b.a(cyl(.20,.24,.08,10),"#a03a2c",0,1.86,.03);
  /* left hand on his staff */b.a(tube([[-.24,1.30,.05],[-.46,1.14,.14],[-.56,1.12,.30]],.12,.09,{n:6,m:7}),rb1);b.a(sph(7,5),sk,-.58,1.12,.34,{s:.075});b.a(tube([[-.62,-.0,.42],[-.56,.6,.36],[-.64,1.1,.36],[-.54,1.6,.34],[-.66,1.98,.32],[-.52,2.12,.30]],.045,.06,{n:14,m:6,bump:.2}),"#6a4a34");for(let i=0;i<3;i++)b.a(sph(6,4),"#86b45c",-.50+.09*cos(i*2.2),2.18+.05*i,.30+.09*sin(i*2.2),{s:[.10,.035,.06],r:[0,i*2,.4]});b.mesh(g);
  /* stirring arm with a ladle as long as himself */const arm=new T.Group(),a=new Builder(q);a.a(tube([[0,0,0],[.22,-.02,.10],[.42,.04,.16]],.12,.10,{n:6,m:7}),rb1);a.a(sph(7,5),sk,.46,.05,.17,{s:.08});a.a(tube([[.34,.52,.10],[.46,.05,.17],[.66,-.62,.26]],.028,.028,{n:7,m:5}),"#a87c4c");a.a(sph(8,5),"#8a6040",.67,-.66,.26,{s:[.12,.07,.12]});a.mesh(arm);arm.position.set(.22,1.32,.06);g.add(arm);g.position.set(x,0,z);g.rotation.y=.30;r.root.add(g);
  return t=>{arm.rotation.y=sin(t*1.5)*.20;arm.rotation.z=cos(t*1.5)*.07;arm.rotation.x=sin(t*1.5+.8)*.08;const p=sin(t*1.5);g.scale.set(1.32*(1-.006*p),1.32*(1+.010*p),1.32);g.rotation.z=sin(t*.75)*.018}}
/* old peach tree: bent trunk, foliage in flat strokes */
function peachTree(B,x,z,s=1){const q=B.rnd;B.g(x,0,z,0,s,b=>{b.a(tube([[0,-.1,0],[.18,.8,.05],[-.10,1.6,0],[.32,2.3,.1],[.95,2.7,.15]],.30,.12,{n:15,m:8,bump:.16,ridge:.1}),"#5c4238");b.a(tube([[-.05,1.55,0],[-.6,2.1,.15],[-1.15,2.3,.2]],.14,.07,{n:8,m:6,bump:.15}),"#5c4238");for(const[a,y,c,w]of[[1.0,2.9,.1,.95],[.3,3.05,-.1,.8],[-1.15,2.5,.2,.80],[-.6,2.8,-.1,.7],[1.7,2.6,.2,.6]])b.sway(.05,a,y,c,b=>{for(let i=0;i<4;i++)b.a(sph(9,6),pick(q,["#5c8058","#4c7462","#7a9a5c"]),a+(q()-.5)*w,y+(q()-.4)*w*.4,c+(q()-.5)*w*.8,{s:[w*.62,w*.24,w*.5],r:[0,q()*3,(q()-.5)*.3]});for(let i=0;i<2;i++)b.a(sph(8,6),"#f0987c",a+(q()-.5)*w,y-w*.24,c+.3+q()*.2,{s:.10})})})}
KIT[3]=Object.assign({},KIT[0],{drop:7,cliff:"#7a5a4c",voidC:"#c49080",voidR:[1.5,5.0],top:["#7f9a5c",.55],sky:"#f0c4b0",rim:"#ffb488",wind:.9,hot:"#ff8a3c",wet:"#e8b890",edge:[36,26,30],sheet:null,
  mood:{bg:"#c49080",fogNear:24,fogFar:64,sky:"#b0b4e8",ground:"#5a5048",hemi:1.12,sun:"#ffd6b0",sunI:2.2,sunDir:[-.78,.74,.42],tint:"#fff8f0",lift:"#0a0712",sat:1.08,con:1.05,vig:.6,bloom:.8},
  floor(P,r){const q=P.rnd;P.base(rgb("#5c7050"));P.dabs(2600,["#6a8458","#527050","#7e9462","#466450"].map(rgb),{l0:.10,l1:.55,t0:.2,t1:.5,a0:.25,a1:.6});for(let i=0;i<12;i++)P.blob((q()-.5)*r.w,(q()-.5)*r.d,1+q()*2,rgb("#8a7450"),.35,.6,q()*3);
    /* trodden earth between the bed, the pot and the road west */P.blob(0,0,3.6,rgb("#947e64"),.60,.8);P.blob(-1.4,-2.6,2.7,rgb("#86705a"),.55,.7,.3);for(const pts of[[[0,8],[.4,4.5],[0,1]],[[0,0],[2.4,-1.8],[4.6,-2.4]]])P.brush(P.spl(pts),1.7,rgb("#98805c"),.40,{even:1,dry:4});
    P.dabs(500,["#b09468","#7c6248"].map(rgb),{where:(x,z)=>hyp(x,z)<3.5?1:0,l0:.05,l1:.3,a0:.15,a1:.4});P.ring(0,0,1.9,.10,rgb("#5c4636"),.45);P.ring(0,0,2.5,.05,rgb("#5c4636"),.3)},
  motes:()=>[{kind:0,n:26,size:.075,c1:"#ffe08a",c2:"#c8e07a",low:.2,box:[18,3.4,12]}],dress(B,r){const q=B.rnd;for(let i=0;i<70;i++){const a=q()*TAU,e=.55+q()*.48,x=cos(a)*r.w/2*e,z=sin(a)*r.d/2*e;if(z<r.d/2-1&&hyp(x,z)>2.9&&!r.obstacles.some(o=>hyp(o.x-x,o.z-z)<(o.r||1)+.1))B.i("tuft",x,0,z,{s:.8+q()*.9,c:pick(q,["#7f9a5c","#93a868","#6a8a58"])})}
    for(let i=0;i<9;i++)B.mist((i-4)*3.6+q(),-1.1-q()*.5,-r.d/2-2.2-q()*2.5,8+q()*3,4.5,"#e8b8a0",.36)}});
LAY[3]={hearth:{id:"hearth",name:"The Foot of Five Elements Mountain",sub:"Soup first. The west will still be there",size:[26,14],build(B,r){const q=B.rnd;r.exitsOn=false;r.stage={x:0,y:.16,z:0};
  /* worn millstone for the hero */B.a(lathe("mill",[[0,.16],[1.12,.16],[1.24,.10],[1.24,-.1],[0,-.1]],28),"#8c8a80",0,0,0,{grad:.2});for(let i=0;i<12;i++){const a=i/12*TAU;B.a(rb(.74,.012,.035,.004),"#5c5850",cos(a)*.70,.166,sin(a)*.70,{r:[0,-a+.35,0],ink:false})}B.a(tor(1.15,.03,5,30),"#6c6a62",0,.155,0,{r:[PI/2,0,0],ink:false});
  soupPot(B,r,-1.12,-3.25,.74,{soup:"#e8b050",steam:"#f0d8c8",r:6.2,p:1.5});const cook=earthGod(r,-2.42,-3.35);r.ob({x:-2.42,z:-3.35,r:.7});foodTable(B,r,-4.3,-3.2,.35,2.4);
  luggage(B,r,2.05,-4.1,-.22,.78);peachTree(B,-5.2,-4.9,1.0);r.ob({x:-5.2,z:-4.9,r:.6});horse(B,r,4.5,-3.2,-.95,.90);washing(B,[5.0,2.35,-5.0],[9.4,2.5,-4.6],[["robe","#c87a3c","#6a3a34"],["pants","#4f6a80","#d8b060"],["towel","#e4d8c0","#b8402c"],["socks","#d8d0bc"]],.3);for(const[x,z,h]of[[5.0,-5.0,2.5],[9.4,-4.6,2.65]])B.a(tube([[x,-.1,z],[x+.05,h*.6,z],[x,h,z]],.08,.055,{n:7,m:6,bump:.1}),"#6a4a38");
  mat(B,-4.3,.4,1.4,2.3,.5,["#46607c","#e4d6b0","#a43a2c"]);lampPole(B,r,-6.6,-2.2,2.0,1,"#ffa050",{r:5,p:1.0});jar(B,-3.5,0,-4.9,.9,"#8a5a34","#3f7a74");jar(B,-4.1,0,-5.3,.7,"#3f6a72");sack(B,-3.0,0,-4.7,.8);
  for(const[x,z,s]of[[-7.6,-5.4,1.1],[8.6,-5.2,1.2],[9.6,-2.6,.8],[-8.8,-1.8,.9]])B.a(rock(x&3),pick(q,["#7c7468","#6c6a64"]),x,.2,z,{s:[s,s*.7,s*.8]});
  duskSky(r);const M=fiveFingers(r);r.tick=(dt,t)=>{cook(t);const o=NB.render.view.override,y=o&&o.yaw||0;M.position.x=y<-.1?4.0:-.1};r.tick(0,0)}}};

/* regions still being painted borrow from the river */
for(const i of[1,2])if(!KIT[i]){KIT[i]=KIT[0];GATE[i]=GATE[0];LAY[i]=LAY[0]}
if(!KIT[3])KIT[3]=Object.assign({},KIT[0],{dress(){},sheet:null});if(!LAY[3].hearth)LAY[3]={hearth:{id:"hearth",name:"The Foot of Five Elements Mountain",sub:"",size:[24,16],fl:{rim:0},build(B,r){r.exitsOn=false;r.stage={x:0,y:.12,z:0};soupPot(B,r,-2.6,-3.4,.8)}}};

/* ---------------------------------------------------------------- entry */
function choose(node){if(node.type==="hearth")return LAY[3].hearth;const L=LAY[clamp(node.region|0,0,2)];if(L[node.type]&&!Array.isArray(L[node.type]))return L[node.type];
  if(node.layout!==undefined)return L[node.layout%L.length];let i=(node.seed??(Math.random()*1e6|0))%L.length;const k=node.region|0,h=last[k]=last[k]||[];for(let n=0;n<L.length&&h.includes(i);n++)i=(i+1)%L.length;h.push(i);if(h.length>L.length-2)h.shift();return L[i]}
NB.rooms={build:node=>{const r=assemble(node||{type:"fight",region:0},choose(node||{}));if(r.post)r.post(r.root);return r},layouts:LAY.map(l=>Array.isArray(l)?l.map(x=>x.id):Object.keys(l))};
})();
