/* The Eighty-First Trial: rooms. The camp and the three regions as ink wash on rice paper: bare paper, a few washes, brush lines, a little
   mineral colour. Floors are painted into a canvas, props are merged into a few vertex coloured meshes, mountains and trees are painted
   flats. Rooms are made when they are entered and thrown away when they are left; the painted flats stay. */
"use strict";
(function(){
const T=THREE,TAU=Math.PI*2,PI=Math.PI,clamp=NB.clamp,lerp=NB.lerp,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot;
const NL=7;                                   /* painted lights per room (own shader, no THREE lights) */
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
  uVoid:{value:lin("#efe6d2")},uVoidR:{value:new T.Vector2(.5,5)},uWind:{value:1},uFogR:{value:new T.Vector2(26,60)},tNoise:{value:null},tBrush:{value:null},tCloud:{value:null},...NB.render.ink.u};
const GLINK=NB.render.ink.glsl,LAMB=(m,extra,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,extra);f(s);s.fragmentShader=s.fragmentShader.replace("#include <shadowmap_pars_fragment>","#include <shadowmap_pars_fragment>\n"+GLINK).replace("#include <lights_lambert_fragment>","").replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>","")}};
const OUT="vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;";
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

/* brushed prop material. Greys turn into ink wash, clean hues stay as thin mineral pigment; lit sides stay nearly bare paper,
   the edge of every shadow is dragged with a dry brush, shaded sides get texture strokes. vertex glow > 0 is self light, glow < 0 is gilding */
function envMat(o={}){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:o.double?T.DoubleSide:T.FrontSide});
  LAMB(m,{},s=>{
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+GL_SW+"attribute float glow;varying float vGl;varying vec3 vW,vN2;")
      .replace("#include <begin_vertex>",inst+"vec3 transformed=sway(position,io);vGl=glow;vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;\n#endif\nwq=modelMatrix*wq;vW=wq.xyz;vN2=mat3(modelMatrix)*nq;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+GL_L+"uniform float uT;uniform vec3 uVoid;uniform vec2 uVoidR;uniform sampler2D tBrush;varying float vGl;varying vec3 vW,vN2;")
      .replace("#include <lights_fragment_begin>",`vec3 wn=normalize(vN2)*(gl_FrontFacing?1.:-1.),an=abs(wn);bool top=an.y>max(an.x,an.z);vec2 duv=top?vW.xz:an.x>an.z?vW.zy:vW.xy;
      float br=texture2D(tBrush,duv*.23+vW.y*.013).r;vec4 pt=texture2D(tPaper,top?duv*.21:duv.yx*vec2(.16,.30)),p2=texture2D(tPaper,duv*.055+.3);float metal=clamp(-vGl,0.,1.),lit=step(.01,vGl);vec3 N=normalize(normal);
      vec3 al=diffuseColor.rgb;float L=max(.004,dot(al,vec3(.3,.59,.11))),mx=max(al.r,max(al.g,al.b)),sa=1.-min(al.r,min(al.g,al.b))/max(mx,.001),kp=smoothstep(.58,.90,sa)*.92;
      float vl=pow(L,.4545),v2=mix(vl,1.,.36*(1.-kp)*smoothstep(.16,.42,vl));al=mix(uPap*mix(1.,L/.8,1.),al,mix(.30,.96,kp));al*=pow(v2,2.2)/max(.004,dot(al,vec3(.3,.59,.11)));
      float sh=inkShade(pt.r,2.2),li=inkLight(N,sh)+(br-.5)*.55+(p2.g-.5)*.16-.30*(1.-smoothstep(.30,.86,wn.y+(br-.5)*.3))*(1.-kp*.5),tn=inkTone(li);
      vec3 col=al*mix(vec3(.80,.86,.98),vec3(1.),smoothstep(.4,.95,tn))*tn;col=mix(col,uPap*1.02,smoothstep(.90,1.05,tn)*mix(.42*smoothstep(.10,.55,vl),.14,max(kp,metal)));
      /* texture strokes on the shaded side */float cun=smoothstep(.56,.70,pt.b+(p2.g-.5)*.3)*smoothstep(1.06,.62,tn)*(1.-metal)*(1.-kp*.4);col=mix(col,uInk*1.6,cun*.58);
      col=mix(col,uPap*vec3(1.,.93,.72),metal*smoothstep(.72,.95,wn.y*.7+br*.6)*.55);col*=1.+(p2.a-.5)*.30;
      vec3 eL=envL(vW,wn);col+=al*eL*.22/(1.+.3*dot(eL,vec3(.33)));col*=${NB.render.ink.PK.toFixed(2)}*(.14+.86*inkDim());col+=(al*.8+.03)*inkSpell(-vViewPosition,N);
      float fl=.88+.12*sin(uT*2.7+vW.x*1.3+vW.z*.9);col=mix(col,diffuseColor.rgb*min(vGl,2.2)*fl*.72+uPap*.06,lit);
      col=mix(col,uVoid*.5,smoothstep(uVoidR.x,uVoidR.y,-vW.y+(p2.g-.5)*.8));`).replace(OUT,"vec3 outgoingLight=col+totalEmissiveRadiance;")});
  m.customProgramCacheKey=()=>"iwenv"+(o.double?"d":"");return m;
}
let _env,_envD,_ink,_floor,_quads,_sheet;
const env=()=>_env||(_env=envMat()),envD=()=>_envD||(_envD=envMat({double:true}));
const inkMat=()=>_ink||(_ink=new T.ShaderMaterial({side:T.BackSide,uniforms:Object.assign({c:{value:lin("#14100e")},w:{value:.034}},U),
  vertexShader:GL_SW+NB.render.ink.noise+"uniform float w;varying vec3 vP;varying float vK;void main(){vec4 q=modelMatrix*vec4(sway(position,vec3(0.)),1.);vP=q.xyz;vec4 p=viewMatrix*q;vec3 n=normalize(normalMatrix*normal);vK=bn(q.xyz*1.7);p.xyz+=n*w*(.35+1.9*vK*vK*vK+.45*vK)*(-p.z/22.);gl_Position=projectionMatrix*p;}",
  fragmentShader:"uniform vec3 c,uVoid;uniform vec2 uVoidR;uniform sampler2D tPaper;varying vec3 vP;varying float vK;void main(){float d=texture2D(tPaper,(vP.xy+vP.zz*vec2(.3,.6))*vec2(.22,.5)).b;if(d+vK*.75<.60)discard;gl_FragColor=vec4(mix(c*(.7+1.1*(1.-vK)),uVoid*.5,smoothstep(uVoidR.x,uVoidR.y,-vP.y)),1.);}"}));

/* floor: one painted canvas per room and a mask (R standing water, G embers). The canvas is only the ink: the shader lets it bleed into the
   fibres of the paper, settles the pigment in the grain and lays shadows as washes with a dark rim */
const FU={tMask:{value:null},uGlow:{value:lin("#ff5a24")},uWet:{value:lin("#2f4a63")}};
function floorMat(){
  if(_floor)return _floor;const blank=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);blank.needsUpdate=true;
  const m=_floor=new T.MeshLambertMaterial({map:blank});FU.tMask.value=blank;m.userData.blank=blank;
  LAMB(m,FU,s=>{
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>","#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+GL_L+"uniform float uT;uniform vec3 uGlow,uWet;uniform sampler2D tNoise,tMask;varying vec3 vW;").replace("#include <map_fragment>","")
      .replace("#include <lights_fragment_begin>",`vec2 w=vW.xz;vec4 pt=texture2D(tPaper,w*.165),p1=texture2D(tPaper,w*.44+.6),p2=texture2D(tPaper,w*.037+.2);
      vec2 fu=vMapUv+(vec2(pt.r,p1.r)-.5)*.0042+(vec2(p1.g,pt.g)-.5)*.0030;vec3 c=texture2D(map,fu).rgb;vec3 mk=texture2D(tMask,vMapUv).rgb;
      /* pigment settles in the grain */vec3 od=-log(clamp(c/uPap,.012,1.));c=uPap*exp(-od*(1.+(pt.r-.52)*1.5+(p2.g-.5)*.5));
      /* water standing on the paper */float rp=texture2D(tNoise,w*vec2(.05,.16)+vec2(uT*.006,uT*.004)).g+texture2D(tNoise,w*vec2(.07,.23)-vec2(uT*.005,uT*.008)).r,wt=mk.r;c=mix(c,c*mix(vec3(1.),uWet*1.9+.12,.55),smoothstep(.18,.62,wt+(pt.g-.5)*.3));c=mix(c,uPap,smoothstep(.045,.0,abs(rp-1.04))*smoothstep(.3,.7,wt)*.75);
      /* shadow */float sh=1.-inkShade(pt.r,5.5),t=smoothstep(.22,.62,sh+(pt.g-.5)*.34+(p1.r-.5)*.22);c*=mix(vec3(1.),vec3(.605,.605,.625),t*(.86+.3*(p2.g-.5)));c*=1.-t*(1.-t)*.42;
      vec3 el=envL(vW,vec3(0.,1.,0.));el/=1.+.5*max(el.r,max(el.g,el.b));float em=max(el.r,max(el.g,el.b)),dy=min(1.,inkDim()*.55+inkSun()*.45);vec3 col=c*(mix(vec3(1.),el/max(em,.001),.32*smoothstep(0.,.9,em))+el*.42*(1.-dy))*${NB.render.ink.PK.toFixed(2)}*mix(.10,1.,pow(dy,1.6));
      col+=c*inkSpell(-vViewPosition,normalize(normal))*.95;float hot=mk.g*(.72+.28*sin(uT*1.4+w.x*.8+w.y*1.1+p2.g*9.));col+=uGlow*hot*hot*.62;`).replace(OUT,"vec3 outgoingLight=col+totalEmissiveRadiance;")});
  m.customProgramCacheKey=()=>"iwfloor";return m;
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
  fragmentShader:`uniform float uT;uniform vec3 uPap,uInk;uniform sampler2D tNoise,tCloud,tPaper;uniform vec2 uFogR;varying vec2 v;varying vec4 c;varying float k,h,vS,fd;
   void main(){vec2 q=v-.5;float d=length(q)*2.;vec4 o=vec4(0.);
    if(k<.5){float a=max(0.,1.-d);a*=a*min(1.,c.a*1.5)*(.85+.15*sin(uT*7.+h*40.)*sin(uT*4.3+h*17.));vec3 hb=c.rgb/max(.001,max(c.r,max(c.g,c.b)));o=vec4(uPap*.5*mix(vec3(1.),hb*vec3(1.,1.15,1.2)+.05,.72)*a,a);}
    else if(k<1.5){float y=v.y;float n=texture2D(tNoise,vec2(v.x*.22+h,y*.2-uT*.55-h*3.)).g,n2=texture2D(tNoise,vec2(v.x*.5-h,y*.45-uT*.9)).r;float x=q.x*2.+(n-.5)*1.5*y*y+(n2-.5)*.7*y;float w=.66*pow(1.-y,.72)*smoothstep(-.04,.26,y)*(.9+.12*sin(uT*9.+h*50.));float e=1.-abs(x)/max(.02,w);float a=smoothstep(0.,.45,e+(n-.5)*2.1*y+(n2-.5)*.9*y);float core=smoothstep(.25,.95,e)*smoothstep(1.,.15,y);
      vec3 hb=c.rgb/max(.001,max(c.r,max(c.g,c.b)));float st=smoothstep(.30,.42,a+(n2-.5)*.35);vec3 fc=mix(hb*hb*.34,hb*vec3(.50,.55,.60),st);fc=mix(fc,mix(hb,vec3(1.,.86,.52),.62)*.52,smoothstep(.35,.60,core)*smoothstep(.62,.10,y));float fa=smoothstep(.06,.24,a)*min(1.,c.a);o=vec4(fc*fa,fa*.96);}
    else if(k<2.5){float x=1.-abs(q.x)*2.;float n=texture2D(tNoise,vec2(v.x*.35+h,uT*.012+h)).r;float a=smoothstep(0.,.7,x)*smoothstep(0.,.12,v.y)*smoothstep(1.,.35,v.y)*(.55+.7*n);o=vec4(c.rgb*a*c.a,0.);}
    else if(k<3.5){float a=max(0.,1.-d);a*=a*(3.-2.*a)*min(1.,c.a*1.4);vec3 hb=c.rgb/max(.001,max(c.r,max(c.g,c.b)));o=vec4(uPap*.5*mix(vec3(1.),hb*vec3(1.,1.15,1.2)+.05,.72)*a,a);}
    else if(k<4.5){float n=texture2D(tNoise,v*.45+vec2(h,uT*.006)).r,n2=texture2D(tNoise,v*.9-vec2(uT*.01,h)).g;float a=smoothstep(1.,.15,d)*smoothstep(.38,.78,n*.6+n2*.45);o=vec4(mix(uPap,c.rgb,.35)*.5*a*c.a,a*c.a);}
    else if(k<5.5){float n=texture2D(tNoise,v*.5+vec2(h,-uT*.03)).r;float a=smoothstep(1.,.2,d+(n-.5)*1.2)*smoothstep(1.,.62,d)*.8;o=vec4(c.rgb*.5*a*c.a,a*c.a);}
    else{vec3 t=texture2D(tCloud,v).rgb;float n=texture2D(tNoise,v*vec2(.7,.35)+vec2(h,uT*.004)).r;float a=smoothstep(.05,.7,t.r)*(.55+.6*n)*smoothstep(0.,.34,v.y);float gb=texture2D(tPaper,v*vec2(1.7,.8)+h).b;vec3 col=mix(uPap,c.rgb,.18+.5*(1.-v.y));col=mix(col,uInk*2.2,t.g*.72*smoothstep(.36,.52,gb+t.g*.12));o=vec4(col*.5*a*c.a,a*c.a);}
    float fo=1.-smoothstep(uFogR.x+8.,uFogR.y+16.,fd);gl_FragColor=o*fo;}`}));
}

/* the plane below the floor, in washes. mode 0 river: indigo laid on wet, ripples left as bare paper (uRiver: x, half width, strength of the moon path);
   mode 1 burnt land with rivers of cinnabar fire, mode 2 a sea of clouds: mostly paper, long grey bands with a brush line on top */
const SU=Object.assign({uMode:{value:0},uA:{value:lin("#2f4a63")},uB:{value:lin("#7f97a6")},uC:{value:lin("#c8452c")},tShore:{value:null},uExt:{value:new T.Vector4(1,1,0,0)},uRiver:{value:new T.Vector4(0,0,1,0)}},U);
function sheetMat(){
  return _sheet||(_sheet=new T.ShaderMaterial({uniforms:SU,vertexShader:"varying vec3 w;varying float fd;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 m=viewMatrix*q;fd=-m.z;gl_Position=projectionMatrix*m;}",
  fragmentShader:GL_L+`uniform float uT;uniform int uMode;uniform vec3 uA,uB,uC,uPap,uInk;uniform vec2 uFogR;uniform vec4 uExt,uRiver;uniform sampler2D tNoise,tShore,tPaper;varying vec3 w;varying float fd;
   void main(){vec2 p=w.xz;vec4 g=texture2D(tPaper,p*.165);vec2 suv=(p-uExt.zw)/uExt.xy+.5+(g.rg-.5)*.006;vec3 st=(suv.x<0.||suv.x>1.||suv.y<0.||suv.y>1.)?vec3(0.):texture2D(tShore,vec2(suv.x,1.-suv.y)).rgb;float s=st.r,pit=clamp(st.b-st.r,0.,1.);vec3 c=uPap;vec3 hot=vec3(0.);
    if(uMode==0){vec2 dr=vec2(uT*.010,uT*.004);float a=texture2D(tNoise,p*vec2(.022,.040)+dr*.4).r,b=texture2D(tNoise,p*vec2(.05,.12)-dr*1.3).g,e=texture2D(tNoise,p*vec2(.09,.36)+dr*2.).g;
      float d=.34+smoothstep(.34,.66,a)*.42+smoothstep(.45,.62,b)*.20;d*=mix(.62,1.,s);d+=smoothstep(.50,.92,s)*.42+smoothstep(.90,.985,s+(g.g-.5)*.10)*.7;
      float mw=uRiver.y*(1.+max(0.,p.y+6.)*.06),mx=(p.x-uRiver.x+(b-.5)*4.)/mw;d*=1.-exp(-mx*mx)*uRiver.z*(.55+.45*smoothstep(.45,.55,e));
      /* ripples: bare paper lines, broken */float r=texture2D(tNoise,p*vec2(.045,.085)+dr).r+b;float ln=1.-smoothstep(.0,.030,abs(fract(r*4.2+uT*.02)-.5)*.30);d*=1.-ln*smoothstep(.38,.62,e)*.80;
      float f=s*8.-uT*.35+(b-.5)*3.2;d*=1.-smoothstep(.86,.97,sin(f)*.5+.5)*smoothstep(.10,.34,s)*smoothstep(.46,.58,e)*.75;
      d*=.80+.55*g.g;d*=.74;c=uPap*exp(log(max(mix(uB,uA,clamp(d*.8,0.,1.))/uPap,vec3(.02)))*min(d,1.2)*(1.+(g.r-.52)*1.1));vec3 L=envL(w,vec3(0.,1.,0.));c*=1.+L*.7/(1.+max(L.r,max(L.g,L.b)));}
    else if(uMode==1){vec2 dr=vec2(uT*.006,-uT*.01);float n=texture2D(tNoise,p*.05+dr*.15).r,m=texture2D(tNoise,p*.13-dr*.6).g,q=texture2D(tPaper,p*vec2(.05,.10)+n*.10).b;
      float bd=abs(fract((p.x*.35+p.y)*.050+(n-.5)*1.2+.1)-.5)*2.+(g.g-.5)*.10;float wr=.10+.22*smoothstep(.45,.7,m),rv=smoothstep(wr+.05,wr-.05,bd),rim=smoothstep(wr+.26,wr+.02,bd)*(1.-rv);rv=max(rv,smoothstep(.02,.22,pit+(g.g-.5)*.12));rim*=1.-rv;
      float cl=mix(.35,1.,smoothstep(.05,.60,s)),d=(.10+smoothstep(.42,.66,m)*.24+smoothstep(.54,.66,q)*.28+rim*.95)*cl+smoothstep(.84,.98,s)*.60;c=uPap*exp(log(max(mix(uB,uA,clamp(d,0.,1.))/uPap,vec3(.015)))*min(d,1.5)*(1.+(g.r-.52)*1.2));
      float sk=smoothstep(.40,.62,texture2D(tNoise,p*vec2(.10,.16)+dr*2.2).g+(q-.5)*.4);vec3 fire=mix(uC*.62,uC*vec3(1.05,1.8,1.5)+vec3(0.,.05,.01),sk);c=mix(c,fire,max(rv*mix(.55,1.,cl),pit*rv));hot=uC*rv*sk*(.14*cl+pit*.40);}
    else{vec2 dr=vec2(uT*.0040,uT*.0008);
      #define CH(q) (texture2D(tNoise,(q)*vec2(.011,.034)+dr).r*.62+texture2D(tNoise,(q)*vec2(.030,.095)+dr*1.9).g*.38)
      float h=CH(p),h1=CH(p+vec2(0.,1.5));float ed=clamp((h1-h)*6.,0.,1.);float bnd=smoothstep(.52,.44,h);
      float d=bnd*.26+ed*.40+smoothstep(.72,.98,s)*.36;float lw=max(fwidth(h)*1.6,.006),ln=(1.-smoothstep(lw*.3,lw,abs(h-.505)))*smoothstep(.40,.62,texture2D(tPaper,p*vec2(.021,.027)+.3).a+(g.g-.5)*.2);d+=ln*.34;
      c=uPap*exp(log(max(mix(uB,uA,clamp(ln+d*.4,0.,1.))/uPap,vec3(.02)))*min(d,1.3)*(1.+(g.r-.52)*1.2));}
    float fo=smoothstep(uFogR.x,uFogR.y,fd+(g.g-.5)*5.);c=mix(c,uPap,fo);gl_FragColor=vec4(c*.5+hot*(1.-fo),1.);}`}));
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
  fragmentShader:`uniform vec3 uC1,uC2;uniform float uK;varying vec2 v;varying float r,a,sh;void main(){float d=length(v)*2.;vec3 c=mix(uC1,uC2,fract(r*13.7));
    if(uK<.5){float l=1.-abs(v.y)*2.;if(abs(v.x)*2.>l*l*.2+l*.62)discard;float vein=smoothstep(.0,.05,abs(v.x));gl_FragColor=vec4(c*sh*(.55+.45*vein)*.5*a,a);}
    else if(uK<1.5){float g=max(0.,1.-d);gl_FragColor=vec4(c*(g*g*2.+smoothstep(.45,.2,d)*3.)*a,0.);}
    else if(uK<2.5){float g=smoothstep(1.,.35,d)*a*.8;gl_FragColor=vec4(c*g*.4,g*.8);}
    else if(uK<3.5){float g=max(0.,1.-d);gl_FragColor=vec4(c*(g*g*g*1.3+smoothstep(.25,.1,d)*3.)*a,0.);}
    else{float g=smoothstep(1.,.7,d)*a*.7;gl_FragColor=vec4(c*.5*g,g);}}`}));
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
  constructor(rnd){this.rnd=rnd;this.parts=[];this.soft=[];this.dbl=[];this.quads=[];this.inst={};this.lights=[];this.flats=[];this.m=new T.Matrix4();this.stack=[];this.swp=null;this.jit=.09}
  /* o: r rotation, s scale, glow, grad, ink:false, dbl:true (two sided cloth), j colour jitter */
  a(g,c,x=0,y=0,z=0,o={}){const r=o.r||[0,0,0],s=o.s===undefined?1:o.s;_Q.setFromEuler(_E.set(r[0],r[1],r[2]));_P.set(x,y,z);if(typeof s==="number")_S.set(s,s,s);else _S.set(s[0],s[1],s[2]);_M.compose(_P,_Q,_S);const m=new T.Matrix4().multiplyMatrices(this.m,_M);
    _C.set(c);const j=o.j??this.jit,q=this.rnd,f=1+(q()-.5)*2*j,h=(q()-.5)*j*.6;const p={g,m,c:[max(0,_C.r*(f+h)),max(0,_C.g*f),max(0,_C.b*(f-h))],glow:o.glow||0,grad:o.grad??(o.glow>0?0:.34),sw:this.swp};(o.dbl?this.dbl:o.ink===false?this.soft:this.parts).push(p);return this}
  g(x,y,z,ry,s,f){this.stack.push(this.m.clone());_Q.setFromEuler(_E.set(0,ry,0));if(typeof s==="number")_S.set(s,s,s);else _S.set(...s);_M.compose(_P.set(x,y,z),_Q,_S);this.m.multiply(_M);f(this);this.m.copy(this.stack.pop());return this}
  tilt(rx,ry,rz,f){this.stack.push(this.m.clone());this.m.multiply(_M.makeRotationFromEuler(_E.set(rx,ry,rz)));f(this);this.m.copy(this.stack.pop());return this}
  w(x,y,z){_V.set(x,y,z).applyMatrix4(this.m);return[_V.x,_V.y,_V.z]}
  sway(amp,x,y,z,f){const o=this.swp;this.swp=[...this.w(x,y,z),amp];f(this);this.swp=o;return this}
  i(k,x,y,z,o={}){const L=this.inst[k]=this.inst[k]||[];const r=o.r||[0,this.rnd()*TAU,0],s=o.s===undefined?1:o.s;_Q.setFromEuler(_E.set(r[0],r[1],r[2]));if(typeof s==="number")_S.set(s,s,s);else _S.set(s[0],s[1],s[2]);_M.compose(_P.set(x,y,z),_Q,_S);const f=1+(this.rnd()-.5)*.3;const c=lin(o.c||"#ffffff");c.multiplyScalar(f);L.push({m:new T.Matrix4().multiplyMatrices(this.m,_M),c});return this}
  q(kind,x,y,z,sx,sy,col,a,ang=0){const w=this.w(x,y,z),c=lin(col);this.quads.push([w[0],w[1],w[2],sx,sy,ang,kind,c.r,c.g,c.b,a]);return this}
  /* a brush study s of the atlas, h units tall, foot at x,z; range: mountains across the far side */
  flat(s,x,z,h=4,o={}){this.flats.push({k:0,s,x,y:o.y??this.fy??-.98,z,w:h*(o.w||1),h:h*(o.up?1:1.22),al:o.al??1,a:o.a||0,f:o.f??this.rnd()<.5,up:o.up});return this}
  range(x,z,w,h,o={}){this.flats.push({k:1,x,y:o.y??this.fy??-1.0,z,w,h,al:o.al??1,f:o.f});return this}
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
/* the inks: black, dark wash, middle wash, pale wash, and the mineral colours */
const IK=[20,17,15],IK2=[58,53,50],IK3=[124,116,106],IK4=[185,174,156],PIG={cin:[176,58,40],ind:[40,84,118],mal:[92,132,112],och:[190,133,74],gold:[212,152,80]};
class Painter{
  constructor(r){this.r=r;this.rnd=r.rnd;this.X=r.w/2+3.2;this.Z0=-r.d/2-4.2;this.Z1=r.d/2+2.6;const W=2048,s=this.s=W/(this.X*2),H=Math.round((this.Z1-this.Z0)*s);cvA=cvA||canvas();cvB=cvB||canvas();cvA.width=W;cvA.height=H;cvB.width=W/4;cvB.height=Math.round(H/4);
    this.c=cvA.getContext("2d");this.k=cvB.getContext("2d");this.c.setTransform(s,0,0,s,this.X*s,-this.Z0*s);const q=s/4;this.k.setTransform(q,0,0,q,this.X*q,-this.Z0*q);this.k.fillStyle="#000";this.k.fillRect(-99,-99,198,198);this.k.globalCompositeOperation="lighter";this.c.lineCap=this.c.lineJoin=this.k.lineCap=this.k.lineJoin="round";this.pap=rgb(r.mood.bg)}
  base(c){this.c.fillStyle=css(c||this.pap);this.c.fillRect(-99,-99,198,198)}
  dab(x,z,l,w,a,c,al){const g=this.c;g.fillStyle=css(c,al);g.beginPath();g.ellipse(x,z,l,w,a,0,TAU);g.fill()}
  blob(x,z,rad,c,al,sq=1,ang=0){const g=this.c;g.save();g.translate(x,z);g.rotate(ang);g.scale(1,sq);const q=g.createRadialGradient(0,0,0,0,0,rad);q.addColorStop(0,css(c,al));q.addColorStop(.55,css(c,al*.55));q.addColorStop(1,css(c,0));g.fillStyle=q;g.fillRect(-rad,-rad,rad*2,rad*2);g.restore()}
  path(p,close=true,g=this.c){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath()}
  /* smooth a few points into a curve */
  spl(p,n=20){const c=new T.CatmullRomCurve3(p.map(q=>v3(q[0],0,q[1])));return c.getPoints(n).map(q=>[q.x,q.z])}
  /* the outline wanders more at every step, like water finding its way through paper */
  wander(p,n,amp){const q=this.rnd;for(let k=0;k<n;k++){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=hyp(b[0]-a[0],b[1]-a[1]),e=(q()+q()-1)*l*amp;o.push(a,[(a[0]+b[0])/2-(b[1]-a[1])/l*e,(a[1]+b[1])/2+(b[0]-a[0])/l*e])}p=o}return p}
  /* one wash laid on wet paper: many thin layers that do not quite agree about the edge, and a darker rim where it dried */
  washP(p,c,al=.3,o={}){const g=this.c,n=o.n||11,A=1-Math.pow(1-al,1/n),b=this.wander(p,3,o.amp||.55);g.fillStyle=css(c,A);for(let i=0;i<n;i++){this.path(this.wander(b,1,.75));g.fill()}if(o.rim!==0){g.strokeStyle=css(c,al*.42);g.lineWidth=.05;this.path(b);g.stroke();g.strokeStyle=css(c,al*.20);g.lineWidth=.16;g.stroke()}}
  wash(x,z,rx,rz,c,al=.3,o={}){const n=9,q=this.rnd,a0=o.a||0,ca=cos(a0),sa=sin(a0);this.washP(Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=.72+q()*.5,u=cos(a)*rx*k,v=sin(a)*rz*k;return[x+u*ca-v*sa,z+u*sa+v*ca]}),c,al,o)}
  /* a loaded brush: every hair carries its own ink and runs dry on its own. dry 0..1 how early, w width, o.c colour */
  stroke(p,w,al=.8,o={}){const g=this.c,q=this.rnd,n=p.length,N=o.h||clamp(Math.round(w*this.s*.42),5,44),dry=o.dry??.6,c=o.c||IK,tip=o.tip??.35,nx=[],ny=[],L=[0];for(let i=0;i<n;i++){const a=p[max(0,i-1)],b=p[min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz)||1;nx.push(-dz/l);ny.push(dx/l);if(i)L.push(L[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))}const len=L[n-1]||1,sd=q()*99;
    g.lineWidth=w/N*1.9;for(let h=0;h<N;h++){const u=(h+.5)/N*2-1+(q()-.5)*.6/N,load=.55+q()*.6-abs(u)*(o.edge??.12),st=q()*.05*len,en=len*(1-q()*q()*.12);g.strokeStyle=css(c,al*(.55+q()*.45));g.beginPath();let on=false;
      for(let i=0;i<n;i++){const t=L[i]/len,prof=o.even?1:tip+(1-tip)*Math.pow(sin(PI*clamp(o.head?t*.78+.22:t*.96+.03,0,1)),.55),wet=load-dry*1.25*t*t-(vn(L[i]*1.3+sd,h*.55,3)-.32)*dry*1.7;if(wet<.02||L[i]<st||L[i]>en){on=false;continue}const e=u*w*.5*prof,x=p[i][0]+nx[i]*e,z=p[i][1]+ny[i]*e;on?g.lineTo(x,z):g.moveTo(x,z);on=true}g.stroke()}}
  /* thin line of a pointed brush, one shape */
  brush(p,w,c,al=1,o={}){const n=p.length,g=this.c,L=[],R=[],q=this.rnd;if(n<2)return;for(let i=0;i<n;i++){const a=p[max(0,i-1)],b=p[min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz)||1,t=i/(n-1),e=w*.5*(o.even?1:(o.tip??.25)+(1-(o.tip??.25))*Math.pow(sin(PI*clamp(t*(o.head?1.25:1),0,1)),.6))*(.80+q()*.40);L.push([p[i][0]-dz/l*e,p[i][1]+dx/l*e]);R.push([p[i][0]+dz/l*e,p[i][1]-dx/l*e])}this.path(L.concat(R.reverse()));g.fillStyle=css(c,al);g.fill()}
  /* a long pointed line that breaks off and starts again */
  broken(p,w,al=.6,o={}){const q=this.rnd,n=p.length;let i=0;while(i<n-2){const l=(o.l0||5)+(q()*(o.l1||12)|0),e=min(n,i+l);if(e-i>2)this.brush(p.slice(i,e),w*(.6+q()*.9),o.c||IK,al*(.7+q()*.5),{tip:.15});i=e+(q()<(o.gap??.45)?1+(q()*3|0):-1)}}
  /* a circle in one breath: wet start, dry end */
  enso(x,z,R,w,al=.35,o={}){const a0=o.a??this.rnd()*TAU,n=64,tn=o.tn||.93,p=[];for(let i=0;i<=n;i++){const t=i/n,a=a0+t*tn*TAU,k=R*(1+.035*sin(a*2+1)+.03*t);p.push([x+cos(a)*k,z+sin(a)*k*(o.sq||.94)])}this.stroke(p,w,al,{dry:o.dry??.62,tip:.5,head:1,c:o.c||IK2})}
  ring(x,z,rad,w=.08,al=.5,o={}){const n=max(24,rad*9|0),a0=this.rnd()*TAU;this.broken(Array.from({length:n+1},(_,i)=>{const a=a0+i/n*TAU;return[x+cos(a)*rad,z+sin(a)*rad]}),w,al,Object.assign({l0:9,l1:16,gap:.5},o))}
  arcs(x,z,r0,n,step,al=.4,a0=.15,a1=2.99){for(let i=0;i<n;i++){const R=r0+i*step,m=14,s=a0+this.rnd()*.3,e=a1-this.rnd()*.3;this.broken(Array.from({length:m+1},(_,k)=>{const a=lerp(s,e,k/m);return[x+cos(a)*R,z+sin(a)*R*.62]}),.075,al*(1-i/n*.6),{gap:.35})}}
  /* a few flags of paving, drawn only where the ground was worth a line */
  flags(o={}){const q=this.rnd,X=this.r.w/2-.4,D=this.r.d/2-.4,al=o.al??.42,sd=this.r.sd;for(let z=-D;z<D;){const h=lerp(1.1,1.7,q());let x=-X-q()*2;while(x<X){const w=lerp(1.3,2.9,q()),cx=x+w/2,cz=z+h/2,m=(o.where||((a,b)=>smooth(.53,.70,fbm(a*.17+sd,b*.17+4,3))))(cx,cz);if(m>.12&&q()<.35+m){const j=()=>(q()-.5)*.14,A=[x+.07+j(),z+.07+j()],B=[x+w-.07+j(),z+.07+j()],C=[x+w-.07+j(),z+h-.07+j()],E=[x+.07+j(),z+h-.07+j()];if(q()<.42*m+.1)this.washP([A,B,C,E],o.c||IK3,.10+q()*.12,{n:4,amp:.12,rim:0});for(const[a,b,k]of[[E,C,1],[C,B,.75],[A,B,.45],[A,E,.45]])if(q()<k*(.5+m*.6)){const t0=q()*.12,t1=1-q()*.3;this.brush([.0,.3,.6,1].map(t=>{const u=lerp(t0,t1,t);return[lerp(a[0],b[0],u)+(q()-.5)*.05,lerp(a[1],b[1],u)+(q()-.5)*.05]}),(.06+q()*.10)*(.6+k*.6),IK,al*(.45+m*.7),{tip:.2,head:1})}}x+=w}z+=h}}
  /* old planks: long joints, now and then an end and its nails */
  planks(o={}){const q=this.rnd,X0=o.x0??-this.X,X1=o.x1??this.X,Z0=o.z0??this.Z0,Z1=o.z1??this.Z1,al=o.al??.5,w=o.where;for(let z=Z0;z<Z1;){const h=lerp(.62,.92,q());if(q()<.24){const x=lerp(X0,X1,q()),l=3+q()*6;if(!w||w(x,z))this.washP([[x-l/2,z+.04],[x+l/2,z+.04],[x+l/2,z+h-.04],[x-l/2,z+h-.04]],IK3,.10+q()*.14,{n:4,amp:.05,rim:0})}
      const p=[];for(let x=X0;x<=X1;x+=.45)if(!w||w(x,z))p.push([x,z+(vn(x*.5,z*3,2)-.5)*.10]);else if(p.length>4)this.broken(p.splice(0),.085,al);this.broken(p,.085,al,{l0:7,l1:22,gap:.6});
      for(let x=X0+q()*5;x<X1;x+=3.5+q()*4.5){if(w&&!w(x,z))continue;this.brush([[x,z+.03],[x+(q()-.5)*.04,z+h*.5],[x,z+h-.05]],.07,IK,al*.9);for(const e of[-.17,.17])for(const f of[.28,.72])if(q()<.7)this.dab(x+e,z+h*f,.035,.03,0,IK,al)}z+=h}}
  /* dry cracked earth: hard strokes that fork */
  crack(x,z,a,l,w=.10,al=.75,dep=2,hot=0){const q=this.rnd,p=[[x,z]],n=Math.ceil(l/.4);for(let i=0;i<n;i++){a+=(q()-.5)*1.0;x+=cos(a)*.4;z+=sin(a)*.4;p.push([x,z]);if(dep&&q()<.24)this.crack(x,z,a+(q()<.5?-1:1)*(.5+q()*.7),l*.45,w*.6,al*.9,dep-1,hot*.8)}this.brush(p,w*1.5,IK,al,{tip:.08,head:1});if(hot)this.hotLine(p,w*.8,hot)}
  /* shadow of leaves and twigs on the ground, one even pale wash */
  bamboo(x,z,ang,len,al=.18,o={}){const g=this.c,q=this.rnd,c=o.c||[92,98,100],P=(u,v)=>[x+cos(ang)*u-sin(ang)*v,z+sin(ang)*u+cos(ang)*v];const n=o.n||3;for(let k=0;k<n;k++){const v0=(k-(n-1)/2)*1.5+q()*.6,bend=(q()-.5)*2.2,L=len*(.75+q()*.4),at=t=>P(t*L,v0+bend*t*t);g.beginPath();const leaf=(X,Z,a,l,w)=>{const ca=cos(a),sa=sin(a);g.moveTo(X,Z);g.quadraticCurveTo(X+ca*l*.35-sa*w,Z+sa*l*.35+ca*w,X+ca*l,Z+sa*l);g.quadraticCurveTo(X+ca*l*.35+sa*w,Z+sa*l*.35-ca*w,X,Z)};
      const m=Math.ceil(L/1.25);for(let i=0;i<m;i++){const a=at(i/m),b=at((i+.93)/m),r=.10*(1-i/m*.55),d=Math.atan2(b[1]-a[1],b[0]-a[0]),s=sin(d)*r,e=cos(d)*r;g.moveTo(a[0]-s,a[1]+e);g.lineTo(b[0]-s,b[1]+e);g.lineTo(b[0]+s,b[1]-e);g.lineTo(a[0]+s,a[1]-e);g.closePath();if(i<1)continue;const sd=i%2?1:-1,tw=d+sd*(.6+q()*.3),tl=.7+q()*1.1,tx=b[0]+cos(tw)*tl,tz=b[1]+sin(tw)*tl;for(const[X,Z,f]of[[tx,tz,1],[lerp(b[0],tx,.5),lerp(b[1],tz,.5),.8]])for(let j=0;j<4;j++)leaf(X,Z,tw+(j-1.5)*.42+(q()-.5)*.3,(.75+q()*.75)*f,.10+q()*.05)}
      g.fillStyle=css(c,al);g.fill()}}
  /* pine shadow: a crooked bough with fans of needles */
  bough(x,z,ang,len,al=.18,c=[92,90,92]){const g=this.c,q=this.rnd,p=this.spl([0,.25,.5,.75,1].map(t=>[x+cos(ang)*len*t+(q()-.5)*len*.16,z+sin(ang)*len*t+(q()-.5)*len*.16]),18);this.brush(p,.5,c,al,{tip:.15});g.beginPath();for(let i=3;i<p.length;i+=2){const X=p[i][0]+(q()-.5)*1.6,Z=p[i][1]+(q()-.5)*1.4,a0=q()*TAU;for(let j=0;j<15;j++){const a=a0+j/15*PI*1.25,l=.55+q()*.35;g.moveTo(X,Z);g.lineTo(X+cos(a)*l,Z+sin(a)*l*.8)}}g.strokeStyle=css(c,al*1.05);g.lineWidth=.055;g.stroke()}
  /* leaf of a lotus lying in the wash, seen from above */
  lotusLeaf(x,z,R,c=PIG.ind,al=.3){const q=this.rnd,a0=q()*TAU,p=[];for(let i=0;i<=15;i++){const a=a0+.24+i/15*(TAU-.48);p.push([x+cos(a)*R*(.92+q()*.16),z+sin(a)*R*(.92+q()*.16)*.9])}p.push([x,z]);this.washP(p,c,al,{n:9,amp:.25});for(let i=0;i<9;i++){const a=a0+.4+i/8*(TAU-.8);this.brush([[x+cos(a)*R*.12,z+sin(a)*R*.11],[x+cos(a+.05)*R*.5,z+sin(a+.05)*R*.45],[x+cos(a)*R*.86,z+sin(a)*R*.77]],.07,IK2,al*1.3,{tip:.1,head:1})}}
  /* open lotus drawn in line with a breath of colour */
  lotus(x,z,R,c=[196,120,120],al=.35,o={}){const q=this.rnd,n=o.n||8;for(const[k,of]of[[1,0],[.72,.5],[.44,0]])for(let i=0;i<n;i++){const a=(i+of)/n*TAU,r=R*k,w=r*PI/n*1.05,ca=cos(a),sa=sin(a),P=(u,v)=>[x+ca*u-sa*v,z+(sa*u+ca*v)*.95],m=[[r*.12,0],[r*.42,w*.92],[r*.80,w*.62],[r,0],[r*.80,-w*.62],[r*.42,-w*.92]].map(e=>P(e[0],e[1]));const s=this.spl(m.concat([m[0]]),22);this.path(s);this.c.fillStyle=css(this.pap,.85);this.c.fill();this.c.fillStyle=css(c,al*(.5+.5*q()));this.c.fill();this.brush(s.slice(0,13),.075,o.ink||IK,.55+q()*.3,{tip:.1});this.brush(s.slice(11),.055,o.ink||IK,.45+q()*.3,{tip:.1});for(const f of[-.3,0,.3])this.brush([P(r*.3,f*w*.5),P(r*.55,f*w*.75),P(r*.74,f*w*.5)],.03,o.ink||IK,.35)}for(let i=0;i<9;i++){const a=i/9*TAU;this.dab(x+cos(a)*R*.09,z+sin(a)*R*.09,R*.022,R*.02,0,IK,.7)}}
  /* drifting cloud, two or three soft lines over blank paper */
  cloud(x,z,s,al=.4,o={}){const q=this.rnd,p=[],n=3+(q()*3|0);let X=-1.5;for(let i=0;i<n;i++){const w=.5+q()*.6,h=.22+q()*.34;for(let k=0;k<=6;k++){const a=PI*(1-k/6);p.push([x+(X+w/2-cos(PI-a)*-w/2)*s,z-(sin(a)*h)*s])}X+=w*.92}if(o.fill){this.path(p.concat([[x+1.9*s,z+.16*s],[x-1.9*s,z+.16*s]]));this.c.fillStyle=css(this.pap,.8);this.c.fill()}this.broken(p,.09*Math.sqrt(s),al,{c:o.c,l0:8,l1:14,gap:.25});for(let i=0;i<3;i++){const l=(1+q()*1.6)*s,X0=x+(q()-.5)*1.6*s;this.brush([0,.33,.66,1].map(t=>[X0+(t-.5)*l*2,z+(.14+i*.13)*s+sin(t*3)*.03]),.06*Math.sqrt(s),o.c||IK,al*.8,{tip:.1})}}
  /* the edge of the floor: thick wet strokes that run dry and start again */
  contour(O,w=.5,al=.85,inn=1){const p=[];let mx=0,mz=0;for(const a of O){mx+=a[0]/O.length;mz+=a[1]/O.length}along(O.concat([O[0]]),.4,(x,z)=>{const dx=x-mx,dz=z-mz,e=max(abs(dx),abs(dz)*1.3,.1),k=inn*.26;p.push([x-(abs(dx)>e*.75?Math.sign(dx)*k:0),z-(abs(dz)*1.3>e*.75?Math.sign(dz)*k:0)])});const q=this.rnd;let i=0;while(i<p.length-3){const l=9+(q()*22|0),e=min(p.length,i+l);if(e-i>4)this.stroke(p.slice(i,e),w*(.7+q()*.9),al,{dry:.30+q()*.35,tip:.10,head:.25,h:12});i=e-2+(q()<.35?3+(q()*3|0):0)}}
  /* a goldfish seen from above: body in one wet stroke, veil tail in washes */
  fish(x,z,ang,len,al=.3){const q=this.rnd,C=[70,104,130],ca=cos(ang),sa=sin(ang),A=(u,v)=>[x+(ca*u-sa*v)*len,z+(sa*u+ca*v)*len],L=(p,w,a,o)=>this.stroke(this.spl(p.map(k=>A(...k)),26),w,a,{dry:.5,h:8,c:IK2,tip:.15,head:1,...o});
    /* veil tail: four lobes, wet, each with a few ribs */for(const[v1,v2,l]of[[-.02,-.40,.62],[-.0,-.16,.80],[.0,.17,.78],[.02,.42,.60]]){this.washP(this.spl([A(-.14,v1),A(-.30,lerp(v1,v2,.62)),A(-l*.8,v2),A(-l,v2*.80),A(-l*.86,lerp(v1,v2,.45)),A(-.24,v1*.3)],22),C,al*.62,{n:5,amp:.10,rim:1});for(let i=0;i<4;i++){const t=(i+.5)/4,v=lerp(v1,v2,t);this.broken(this.spl([A(-.18,v*.25),A(-l*.5,v*.75),A(-l*.93,v*.95)],14),.045,al*1.5,{c:IK2,gap:.3})}}
    for(const k of[-1,1]){this.washP(this.spl([A(.14,k*.10),A(.08,k*.26),A(-.06,k*.31),A(-.02,k*.11)],16),C,al*.6,{n:5,amp:.08});L([[.14,.10*k],[.07,.27*k],[-.07,.31*k]],.07,al*1.9)}
    const b=[];for(let i=0;i<=20;i++){const t=i/20;b.push([lerp(.36,-.20,t),.135*Math.pow(sin(PI*Math.pow(t*.93+.05,.72)),.8)])}this.washP(b.concat(b.slice().reverse().map(p=>[p[0],-p[1]])).map(p=>A(...p)),this.pap||[240,232,214],.9,{n:4,amp:.02,rim:0});this.washP([A(.24,.0),A(.05,.10),A(-.14,.03),A(-.14,-.03),A(.05,-.10)],C,al*.9,{n:6,amp:.14});for(const k of[-1,1])L(b.map(p=>[p[0],p[1]*k]),.12,al*2.3);
    for(let i=0;i<3;i++)for(let j=-1;j<2;j++){const u=.10-i*.09,v=j*.05;L([[u,v-.022],[u-.03,v],[u,v+.022]],.04,al*1.4)}for(const k of[-1,1])this.dab(...A(.285,k*.085),.13,.13,0,IK,al*2.6)}
  /* a few drops shaken off the brush */
  spat(x,z,n=9,sp=1.2,al=.6,c=IK){const q=this.rnd;for(let i=0;i<n;i++){const a=q()*TAU,e=q()*q()*sp,r=.02+q()*q()*.09;this.dab(x+cos(a)*e,z+sin(a)*e,r*(1+q()*.8),r,a,c,al*(.5+q()*.5))}}
  /* long pale sweeps that give a floor its direction without filling it */
  sweep(n,al,c,o={}){const q=this.rnd,W=this.r.w,D=this.r.d;for(let i=0;i<n;i++){const x=(q()-.5)*W*.9,z=(q()-.5)*D*.9,l=(o.l0||5)+q()*(o.l1||8),a=(o.a||0)+(q()-.5)*.35,p=[];for(let k=0;k<=18;k++){const t=k/18-.5;p.push([x+cos(a)*l*t,z+sin(a)*l*t+sin(k*.35+i)*.22])}this.stroke(p,(o.w||1)*(.6+q()*.9),al*(.6+q()*.6),{c,dry:.75,tip:.55})}}
  /* mask painting: standing water and embers */
  dry(x,z,rad){const g=this.k;g.save();g.globalCompositeOperation="source-over";g.fillStyle="#000";g.beginPath();g.arc(x,z,rad,0,TAU);g.fill();g.restore()}
  wet(x,z,rad,al=.8,sq=.7,ang=0){const g=this.k;g.save();g.translate(x,z);g.rotate(ang);g.scale(1,sq);const q=g.createRadialGradient(0,0,0,0,0,rad);q.addColorStop(0,`rgba(255,0,0,${al})`);q.addColorStop(.6,`rgba(255,0,0,${al*.75})`);q.addColorStop(1,"rgba(255,0,0,0)");g.fillStyle=q;g.fillRect(-rad,-rad,rad*2,rad*2);g.restore()}
  hotLine(p,w,al=1){const g=this.k;this.path(p,false,g);g.strokeStyle=`rgba(0,255,0,${al*.3})`;g.lineWidth=w*3.2;g.stroke();g.strokeStyle=`rgba(0,255,0,${al})`;g.lineWidth=w;g.stroke()}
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
/* light through an open gate: mineral pigment, not lamp colours, because it lands on paper */
const PIGM={steel:"#6f675c",ember:"#b8321f",rime:"#2f6a92",glass:"#4d7a66",radiant:"#b98a3e",hollow:"#6a5090",venom:"#76862f",verdant:"#4d7a66",spirit:"#2f7a74",gale:"#5a7ea3"};
function openGate(r,g,node){
  if(!g||g.target)return{};const ic=node&&node.icon,col=(ic&&PIGM[ic.school])||(node&&node.type==="boss"?"#b8321f":"#b98a3e");g.target=1;
  /* pale school colours would burn out in the bloom, so deepen them */
  const pc=g.portal.material.uniforms.c.value.set(col),hs={};pc.getHSL(hs);if(hs.l>.45)pc.setHSL(hs.h,min(1,hs.s*1.15),.45-(hs.l-.45)*.35);
  let cv=null;try{cv=NB.icons.get(ic||{glyph:"lantern",school:"radiant"},128)}catch(e){}
  if(cv){const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=emblMat();m.uniforms.t.value=t;m.uniforms.c.value.set(NB.SCHOOLS[ic&&ic.school]?NB.SCHOOLS[ic.school].c:col);g.em=new T.Mesh(pl(),m);g.em.userData.shared=true;g.em.position.set(0,2.05,.55);g.em.renderOrder=8;g.em.frustumCulled=false;g.grp.add(g.em);g.tex=t}
  const mk=(w,l,z,a)=>{const m=new T.Mesh(pl(),new T.MeshBasicMaterial({map:spill(),color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.userData.shared=true;m.userData.a=a;m.rotation.x=-PI/2;m.scale.set(w,l,1);m.position.set(0,.03,z+l/2);m.renderOrder=2;g.grp.add(m);return m};
  g.spill=[mk(5,6.5,0,.5)];
  g.li=r.lights.find(l=>l.gate===g);if(!g.li){const L=r.gateL[r.gateN=(r.gateN||0)%r.gateL.length];r.gateN++;if(L){L.x=g.x;L.y=1.7;L.z=g.z+1.5;L.c.set(col);L.r=7;L.p0=2.4;g.li=L}}
  return{end(){}};
}

/* ---------------------------------------------------------------- painted flats: pictures lying on the same sheet of paper as the floor */
/* eight brush studies in one atlas, 5 x 5 units each, foot at the bottom: 0 leaning pine, 1 broad pine, 2 bamboo, 3 reeds, 4 rock, 5 pavilion, 6 dead tree, 7 boat */
let _atlas,_flatM;const ATL={C:4,R:2,S:512};
function atlas(){
  if(_atlas)return _atlas;const c=canvas();c.width=ATL.C*ATL.S;c.height=ATL.R*ATL.S;const g=c.getContext("2d");g.lineCap=g.lineJoin="round";const P=Object.create(Painter.prototype);const s=ATL.S/5;Object.assign(P,{c:g,rnd:NB.rng(812),s,pap:[239,230,210]});const q=P.rnd;
  const cell=(i,f)=>{g.setTransform(s,0,0,s,((i%ATL.C)+.5)*ATL.S,((i/ATL.C|0)+.97)*ATL.S);g.save();g.beginPath();g.rect(-2.46,-4.80,4.92,4.92);g.clip();f();g.restore()};
  const S=(p,w,al,o)=>P.stroke(P.spl(p,26),w,al,o),needles=(x,y,r,al=.8)=>{P.wash(x,y,r*1.25,r*.42,[70,88,84],.22,{n:5,rim:0});for(let i=0;i<46;i++){const u=(q()*2-1),X=x+u*r*1.05,Y=y+(q()-.35)*r*.22-(1-u*u)*r*.10,a=-PI/2+u*1.05+(q()-.5)*.5,l=r*(.26+q()*.22);P.brush([[X,Y],[X+cos(a)*l*.55,Y+sin(a)*l*.55],[X+cos(a)*l,Y+sin(a)*l]],.030,IK,al*(.55+q()*.5),{tip:.2})}};
  const grass=(x,y,n,l,al=.8)=>{for(let i=0;i<n;i++){const a=-PI/2+(q()-.5)*1.3,L=l*(.5+q()*.7),X=x+(q()-.5)*l*.9;P.brush([[X,y],[X+cos(a)*L*.5,y+sin(a)*L*.62],[X+cos(a)*L*1.15,y+sin(a)*L]],.05,IK,al*(.5+q()*.5),{tip:.06,head:1})}};
  const pine=(tr,br,cl)=>{S(tr,.42,.92,{dry:.22,tip:.36,head:1,c:IK2});S(tr.map(p=>[p[0]+.10,p[1]]),.13,.95,{dry:.7,tip:.3});S(tr.map(p=>[p[0]-.13,p[1]]),.07,.9,{dry:.6,tip:.3});for(let i=0;i<9;i++){const k=P.spl(tr,20)[2+i*1.6|0];P.brush([[k[0]-.02,k[1]],[k[0]+.05,k[1]+.05],[k[0]+.12,k[1]-.02]],.030,IK,.55)}for(const b of br)S(b,.13,.9,{dry:.6,tip:.2,head:1});for(const[x,y,r]of cl)needles(x,y,r)};
  cell(0,()=>{pine([[-.9,0],[-.7,-1.1],[-.1,-1.9],[.05,-2.8],[.75,-3.7]],[[[-.55,-1.4],[-1.2,-1.7],[-1.7,-1.75]],[[0,-2.3],[.8,-2.4],[1.5,-2.2]],[[.05,-2.9],[-.6,-3.2],[-1.1,-3.2]]],[[-1.65,-1.8,.55],[1.35,-2.3,.75],[.75,-2.55,.5],[-1.0,-3.3,.6],[.75,-3.8,.85],[.05,-3.55,.5],[1.35,-3.4,.45]]);grass(-.8,.05,9,.4)});
  cell(1,()=>{pine([[.5,0],[.35,-.8],[-.15,-1.5],[.1,-2.2]],[[[-.05,-1.4],[-.9,-1.6],[-1.6,-1.45]],[[.1,-1.9],[.9,-2.0],[1.7,-1.7]]],[[-1.5,-1.55,.7],[-.7,-1.85,.6],[1.5,-1.85,.75],[.7,-2.2,.7],[-.1,-2.5,.8]]);grass(.4,.05,10,.4)});
  cell(2,()=>{for(let k=0;k<6;k++){const x0=-1.3+k*.5+q()*.2,b=(q()-.35)*1.1,H=3.4+q()*1.1,al=k%2?.45:.85,n=7;for(let i=0;i<n;i++){const a=i/n,e=(i+.92)/n,f=t=>[x0+b*t*t,-H*t];P.stroke(P.spl([f(a),f((a+e)/2),f(e)],8),.11*(1-a*.5),al,{dry:.35,tip:.8,h:6});P.dab(...f(e),.075,.02,0,IK,al);if(i>2)for(let j=0;j<5;j++){const w=.4+q()*.5,sd=q()<.5?-1:1,t=sd*(.25+q()*.9)+PI/2-.0,X=f(e)[0]+sd*q()*.3,Y=f(e)[1]-q()*.15;P.brush([[X,Y],[X+sin(t-PI/2)*w*.5,Y+cos(t-PI/2)*w*.42],[X+sin(t-PI/2)*w,Y+cos(t-PI/2)*w]],.11,IK,al*(.6+q()*.4),{tip:.08})}}}});
  cell(3,()=>{for(let i=0;i<30;i++){const x=(q()-.5)*3.2,h=1.2+q()*2.0,b=(q()-.3)*1.0;P.brush(P.spl([[x,0],[x+b*.2,-h*.55],[x+b,-h]],9),.055,i%3?IK:IK2,.45+q()*.45,{tip:.08,head:1});if(i%4===0){P.stroke(P.spl([[x+b*.9,-h*.92],[x+b*1.1,-h*1.05],[x+b*1.5,-h*1.02]],8),.17,.6,{dry:.8,c:IK2,h:9})}}for(let i=0;i<6;i++){const x=(q()-.5)*3,y=-.06+i*.02;P.brush([[x-.7,y],[x,y+.03],[x+.7,y]],.035,IK3,.6)}});
  cell(4,()=>{const o=P.spl([[-1.9,0],[-1.7,-.9],[-1.0,-1.7],[-.2,-1.55],[.5,-2.1],[1.2,-1.3],[1.8,-.6],[2.0,0]],40);P.path(o);g.fillStyle=css(P.pap,.94);g.fill();P.stroke(o,.26,.92,{dry:.7,tip:.35});P.washP([[.3,0],[.45,-1.7],[1.2,-1.2],[1.8,-.5],[1.9,0]],IK2,.42,{n:7,rim:0});P.washP([[-1.5,0],[-.9,-.8],[-.2,-.7],[.2,0]],IK3,.30,{n:6,rim:0});for(let i=0;i<13;i++){const x=-1.4+q()*2.9,y=-1.35+q()*.8;S([[x,y],[x+.12+q()*.1,y+.35],[x+.1+q()*.35,y+.7]],.14,.55,{dry:.9,h:7})}for(let i=0;i<16;i++)P.dab(-1.5+q()*3,-.2-q()*1.5,.05+q()*.05,.035,0,IK,.75);grass(-1.6,.05,8,.45);grass(1.5,.05,9,.5)});
  cell(5,()=>{const roof=(x,y,w,h)=>{P.washP([[x-w,y],[x-w*.5,y-h*.45],[x-w*.3,y-h],[x+w*.3,y-h],[x+w*.5,y-h*.45],[x+w,y]],IK2,.55,{n:6,amp:.10});S([[x-w*1.12,y-.10],[x-w*.6,y+.03],[x,y+.05],[x+w*.6,y+.03],[x+w*1.12,y-.10]],.12,.95,{dry:.4,tip:.3});S([[x-w*.32,y-h],[x,y-h-.04],[x+w*.32,y-h]],.12,.95,{dry:.3});for(let i=-3;i<4;i++)P.brush([[x+i*w*.085,y-h],[x+i*w*.17,y-h*.45],[x+i*w*.28,y]],.03,IK,.7)};
    for(const[x,y,w]of[[-1.2,-.1,1.1],[1.2,-.1,1.1]])for(let i=0;i<1;i++);for(let i=0;i<5;i++){const x=-1.2+i*.6;P.brush([[x,-1.5],[x+.02,-.8],[x,0]],.07,IK,.8)}P.brush([[-1.5,-.62],[0,-.60],[1.5,-.62]],.06,IK,.8);P.brush([[-1.5,-.42],[0,-.40],[1.5,-.42]],.04,IK,.6);roof(0,-1.5,1.55,.8);for(const x of[-.55,0,.55])P.brush([[x,-2.8],[x,-2.3]],.06,IK,.8);P.brush([[x5(-.6),-2.32],[0,-2.32],[.6,-2.32]],.05,IK,.7);roof(0,-2.75,1.0,.75);S([[0,-3.5],[0,-3.75],[0,-3.95]],.08,.95);for(let i=0;i<4;i++)P.brush([[-1.9+q()*.6,.04+i*.02],[0,.05],[1.9-q()*.6,.04]],.04,IK3,.6);function x5(v){return v}});
  cell(6,()=>{const t=[[.2,0],[.05,-.9],[.35,-1.7],[-.1,-2.5],[.15,-3.2]];S(t,.44,.95,{dry:.55,tip:.22,head:1});for(const b of[[[.1,-1.1],[-.7,-1.6],[-1.2,-2.4],[-1.7,-2.5]],[[.3,-1.7],[1.0,-2.2],[1.3,-3.0],[1.9,-3.2]],[[-.05,-2.4],[-.7,-3.0],[-.8,-3.8]],[[.1,-3.1],[.6,-3.7],[.5,-4.3]],[[1.0,-2.2],[1.7,-2.1]],[[-.75,-1.65],[-1.4,-1.5]],[[1.25,-2.9],[.9,-3.5]],[[-1.2,-2.4],[-1.1,-3.1]]])S(b,.17,.92,{dry:.7,tip:.10,head:1});for(let i=0;i<26;i++){const a=q()*TAU,e=.9+q()*1.0,x=cos(a)*e,y=-2.9+sin(a)*e;P.brush([[x,y],[x+(q()-.5)*.35,y-.25],[x+(q()-.5)*.6,y-.45]],.035,IK,.7,{tip:.1,head:1})}});
  cell(7,()=>{S([[-1.9,-.42],[-1.0,-.12],[0,-.04],[1.0,-.12],[2.0,-.5]],.24,.95,{dry:.4,tip:.25});S([[-1.7,-.42],[0,-.20],[1.7,-.45]],.07,.8);const h=P.spl([[-.75,-.22],[-.6,-.85],[0,-1.02],[.6,-.85],[.75,-.22]],20);P.washP(h,IK3,.45,{n:5,amp:.08,rim:0});P.stroke(h,.09,.9,{dry:.5});for(let i=0;i<5;i++)P.brush([[-.5+i*.25,-.95],[-.55+i*.27,-.28]],.03,IK,.6);P.brush([[1.2,-.3],[1.32,-1.4],[1.4,-2.5]],.06,IK,.9);for(let i=0;i<5;i++)P.brush([[-1.8+i*.5,.02+i%2*.05],[-1.1+i*.5,.05],[-.5+i*.5,.02]],.035,IK3,.6)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return _atlas=t}
/* ranges of mountains, painted once by the graphics card: R ink, G mineral wash, A cover. style 0 river hills, 1 burnt crags, 2 peaks standing in cloud */
const RNG=[];
const MT_N=`float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.1);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+17.3;a*=.5;}return s;}`;
const BKM={};function bake(w,h,list,keep){const g=NB.render.gl,rt=new T.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:false}),s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;s.add(q);rt.texture.anisotropy=8;const old=g.getRenderTarget(),ac=g.autoClear,cc=g.getClearColor(new T.Color()),ca=g.getClearAlpha();g.setRenderTarget(rt);g.setClearColor(0,0);g.clear();g.autoClear=false;
  if(typeof list==="string")list=[[list,[0]]];list.forEach(([frag,ps],n)=>{const m=q.material=BKM[frag]||(BKM[frag]=new T.ShaderMaterial({uniforms:{a:{value:new T.Vector4},b:{value:new T.Vector4}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"precision highp float;varying vec2 v;uniform vec4 a,b;"+MT_N+frag,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}));ps.forEach((p,i)=>{if(p)while(p.length<8)p.push(0);rt.texture.generateMipmaps=n===list.length-1&&i===ps.length-1;if(p){m.uniforms.a.value.set(...p.slice(0,4));m.uniforms.b.value.set(...p.slice(4,8))}g.render(s,cam)});if(!keep){m.dispose();delete BKM[frag]}});
  g.setRenderTarget(old);g.autoClear=ac;g.setClearColor(cc,ca);q.geometry.dispose();return rt.texture}
function range(k){if(!RNG.length){const fr=`
 float K3(float x,float y,float z){return b.x<.5?x:b.x<1.5?y:z;}
 float prof(float x,float s){float n=fb(vec2(x,s*7.7));
  if(b.x<.5){return .20+.95*pow(n,1.25)+.10*vn(vec2(x*5.,s));}if(b.x<1.5){float r=1.-abs(2.*vn(vec2(x*1.5,s*3.1))-1.);float r2=1.-abs(2.*vn(vec2(x*3.7,s*5.3))-1.);return .10+.45*n+.42*pow(r,1.6)+.18*r2;}float t=vn(vec2(x*1.6,s*2.3));float u=smoothstep(.44,.60,t);return .02+.12*n+u*(.55+.45*vn(vec2(floor(x*1.6+.5),s*9.)))+.05*vn(vec2(x*14.,s));}
 void main(){vec2 p=vec2(v.x*4.*K3(1.15,1.5,1.25),v.y);
  float f=a.x/3.,s=a.x+b.x*4.+1.,amp=mix(.50,.40,f),base=mix(.40,.02,f);float h=base+amp*prof(p.x*mix(.8,1.25,f)+s*3.7,s),dh=(base+amp*prof((p.x+.012)*mix(.8,1.25,f)+s*3.7,s)-h)/.012;
   float wob=(fb(p*vec2(9.,34.)+s)-.5)*.016,d=h-p.y+wob;float ins=smoothstep(-.002,.004,d);if(ins<=0.)discard;
   float str=mix(.26,1.,f*f),side=smoothstep(-.6,.9,-dh);
   /* dark crest, broken */float ed=exp(-pow(max(0.,d-.004)/mix(.006,.013,f*vn(vec2(p.x*7.,s))),2.))*smoothstep(.22,.52,vn(vec2(p.x*22.,s*3.))+.12*f);
   /* strokes running down the fall line */float u=p.x+sign(dh)*d*.55;float cu=vn(vec2(u*K3(95.,60.,120.),d*K3(11.,16.,5.)+s*5.))*.65+vn(vec2(u*230.,d*24.))*.35;cu=smoothstep(K3(.56,.50,.55),K3(.72,.62,.70),cu);cu*=smoothstep(.0,.03,d)*exp(-d*K3(5.5,4.2,4.5))*smoothstep(.25,.65,fb(vec2(u*9.,d*6.+s))+.25*side);
   float wash=exp(-d*mix(7.,5.5,f))*(.36+.55*side)*(.7+.6*fb(p*vec2(5.,9.)+s*2.));
   float dn=str*(ed*1.05+cu*.95*step(.3,f)+wash*mix(.95,.60,f));
   float dots=smoothstep(.74,.80,vn(vec2(p.x*70.,p.y*62.+s)))*smoothstep(.05,.015,d)*step(.0,d)*f;dn+=dots*.8*K3(1.,0.3,1.);
   float foot=exp(-pow(d/mix(.20,.30,f),2.));ins*=foot*smoothstep(0.,.08,v.x)*smoothstep(1.,.92,v.x)*smoothstep(0.,.05,v.y);
   gl_FragColor=vec4(clamp(dn*.75,0.,1.),clamp(exp(-d*6.)*mix(.35,.75,f)*(.5+.6*vn(p*vec2(6.,8.)+s)),0.,1.),0.,1.)*ins;}`;for(let j=0;j<3;j++)RNG[j]=bake(2048,512,[[fr,[0,1,2,3].map(i=>[i,0,0,0,j,0,0,0])]],j<2)}return RNG[k]}
/* one mesh for all flats of a room. kind 0: atlas picture, 1..3: range */
function flatMat(){return _flatM||(_flatM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,uniforms:Object.assign({tA:{value:null},tR:{value:null},uPig:{value:lin("#7f97a6")}},U),
  vertexShader:"attribute vec4 aF;varying vec2 v;varying vec4 f;varying vec3 w;varying float fd;void main(){v=uv;f=aF;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 m=viewMatrix*q;fd=-m.z;gl_Position=projectionMatrix*m;}",
  fragmentShader:`uniform sampler2D tA,tR,tPaper;uniform vec3 uPap,uInk,uPig;uniform vec2 uFogR;varying vec2 v;varying vec4 f;varying vec3 w;varying float fd;void main(){vec2 g=texture2D(tPaper,w.xz*.165+w.y*.1).rg;vec4 o;
   if(f.x<.5){vec4 t=texture2D(tA,v+(g-.5)*.0022);float a=clamp(t.a*(1.+(g.r-.5)*.9),0.,1.)*smoothstep(.02,.15,f.z+(g.g-.5)*.12);o=vec4(mix(uInk,t.rgb*uPap/vec3(.863,.791,.644),.9),a);}
   else{vec4 t=texture2D(tR,v+(g-.5)*vec2(.0009,.004));vec3 od=-log(max(uInk*1.2/uPap,vec3(.01)))*t.r*(1.+(g.r-.5)*1.1)-log(max(uPig/uPap,vec3(.05)))*t.g*.85;o=vec4(uPap*exp(-od/max(t.a,.02)),t.a);}
   float a=o.a*f.y*(1.-smoothstep(uFogR.x+3.,uFogR.y+3.,fd+(g.g-.5)*6.));gl_FragColor=vec4(o.rgb*.5*a,a);}`}))}
function flatMesh(L,k){const P=[],V=[],F=[],I=[],n=L.length;L.sort((a,b)=>b.k-a.k||a.z-b.z);L.forEach((q,i)=>{const c=cos(q.a||0),s=sin(q.a||0),fx=q.f?-1:1,b=i*4;let u0=0,u1=1,v0=0,v1=1;if(q.k===0){const C=q.s%ATL.C,R=q.s/ATL.C|0;u0=C/ATL.C;u1=(C+1)/ATL.C;v1=1-R/ATL.R;v0=1-(R+1)/ATL.R}for(const[x,y]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){const X=x*q.w*fx,Z=-y*q.h;if(q.up)P.push(q.x+X,q.y+y*q.h,q.z);else P.push(q.x+X*c-Z*s,q.y+i*.0012,q.z+X*s+Z*c);V.push(lerp(u0,u1,x+.5),lerp(v0,v1,y));F.push(q.k,q.al,y,0)}I.push(b,b+1,b+2,b,b+2,b+3)});
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(V,2));g.setAttribute("aF",new T.Float32BufferAttribute(F,4));g.setIndex(I);const m=flatMat();m.uniforms.tA.value=atlas();m.uniforms.tR.value=range(k);const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;return o}

/* ---------------------------------------------------------------- room assembly */
const last={};
function assemble(node,def){
  texReady();const region=node.type==="hearth"?3:clamp(node.region|0,0,2),sd=(node.seed??(Math.random()*1e9|0))>>>0,rnd=NB.rng(sd+17),kit=Object.assign({},KIT[region],def.kit);
  const r={region,node,rnd,sd:sd%97,w:28,d:20,obstacles:[],ob(o){this.obstacles.push(o);return o},ao:[],holes:[],foam:[],extra:[],lights:[],gateL:[],paint:[],name:def.name,sub:def.sub,mood:Object.assign({},kit.mood,def.mood),tex:[]};
  const root=r.root=new T.Group(),B=new Builder(rnd);
  Object.assign(U.uVoidR.value,{x:kit.voidR[0],y:kit.voidR[1]});U.uVoid.value.set(kit.voidC);U.uPap.value.set(r.mood.bg);U.uWind.value=kit.wind;U.uFogR.value.set(r.mood.fogNear||26,r.mood.fogFar||60);FU.uGlow.value.set(kit.hot);FU.uWet.value.set(kit.wet);
  def.size&&([r.w,r.d]=def.size);
  r.exits=(def.exits||[-.3,0,.3]).map(k=>({x:k*r.w,z:-r.d/2+1,ang:0}));r.spawn={x:0,z:r.d/2-2.4};r.bossSpawn={x:0,z:-r.d/4};
  B.fy=kit.sheet?kit.sheet.y+.03:-.4;def.build(B,r);
  const O=r.outline||(r.outline=rough(rectPts(r.w,r.d,[.7,.7,2.2,.7]),1.1,.4,r.sd));kit.dress(B,r,def);
  /* floor */
  const sh=new T.Shape(O.map(p=>new T.Vector2(p[0],-p[1])));for(const h of r.holes)sh.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],-p[1]))));
  const P=new Painter(r);(def.floor||kit.floor)(P,r,def);for(const f of r.paint)f(P);
  /* a damp patch under everything that stands here, then the wet contour of the floor itself */
  for(const o of r.obstacles){if(o.void)continue;if(o.r!==undefined)P.wash(o.x+.15,o.z+.12,o.r*1.12+.15,o.r*.95+.12,IK3,.30,{n:6});else P.wash(o.x+.1,o.z+.12,o.hw*1.15+.2,o.hd*1.15+.2,IK3,.28,{n:6})}
  if((def.contour??kit.contour)!==0)P.contour(O,kit.line??.5);for(const h of r.holes)P.contour(h,.34,.85,-1);
  const fg=new T.ShapeGeometry(sh),uv=fg.attributes.uv,pp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pp.getX(i)+P.X)/(P.X*2),1-(-pp.getY(i)-P.Z0)/(P.Z1-P.Z0));fg.rotateX(-PI/2);
  const[tx,tm]=P.finish(),fm=floorMat();fm.map=tx;FU.tMask.value=tm;const floor=new T.Mesh(fg,fm);floor.receiveShadow=true;root.add(floor);
  /* cliff, sheet, shore texture */
  B.a(skirtGeo(O,kit.drop),kit.cliff,0,0,0,{ink:false,grad:.75,dbl:false});for(const h of r.holes)B.a(skirtGeo(h,kit.drop,{hole:1}),kit.cliff,0,0,0,{ink:false,grad:.75});
  if(kit.sheet){const s=kit.sheet;SU.uMode.value=s.mode;SU.uA.value.set(s.a);SU.uB.value.set(s.b);SU.uC.value.set(s.c);SU.uRiver.value.set(...(s.river||[0,4,0,0]));
    cvS=cvS||canvas();const S=384,E=[r.w+26,r.d+26];cvS.width=cvS.height=S;const k=cvS.getContext("2d");k.setTransform(1,0,0,1,0,0);k.fillStyle="#000";k.fillRect(0,0,S,S);k.setTransform(S/E[0],0,0,S/E[1],S/2,S/2);k.globalCompositeOperation="lighter";k.lineJoin="round";
    for(let i=0;i<14;i++){k.strokeStyle="rgba(255,255,255,.075)";k.lineWidth=.6+i*.62;P.path(O,true,k);k.stroke();for(const h of r.holes){P.path(h,true,k);k.stroke()}for(const f of r.foam){if(f[2]*2<i*.35-1)continue;k.beginPath();k.arc(f[0],f[1],f[2],0,TAU);k.stroke()}}
    if(s.mode===1){k.globalCompositeOperation="source-over";k.fillStyle="#00f";for(const h of r.holes){P.path(h,true,k);k.fill()}}
    const st=new T.CanvasTexture(cvS);r.shore=st;SU.tShore.value=st;SU.uExt.value.set(E[0],E[1],0,0);const m=new T.Mesh(new T.PlaneGeometry(130,130).rotateX(-PI/2),sheetMat());m.position.y=s.y;root.add(m)}
  if(B.flats.length){flatMat().uniforms.uPig.value.set(kit.pig||"#7f97a6");root.add(flatMesh(B.flats,region<3?region:0))}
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
function roof(B,x,y,z,ry,a,b,rl,h,c="#4a5a66",o={}){const L=o.lift??.42,rc=o.rc||"#38454f",g=o.gl??0,e=min(1,min(a,b)/1.5);B.g(x,y,z,ry,1,k=>{k.a(roofGeo(a,b,rl,h,L),c,0,0,0,{ink:false,grad:.38,glow:g,j:.05});k.a(rb(a*1.86,.12,b*1.86,.04),o.under||"#4a2c26",0,-.05,0);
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
    b.a(rb(w,.18,.22,.04),post,0,h+.24,d2-.1);b.a(rb(w-.2,h,d-.8,.05),"#3c3230",0,h/2+.1,-.3,{ink:false});roof(b,0,h+.42,0,0,w2+.62,d2+.62,w2*(o.rl??.62),o.rh??1.25,o.c||"#4a5a66",o.ro||{})})}
/* garden wall with a tiled coping */
function gwall(B,x,z,w,h,ry=0,o={}){B.g(x,o.y||0,z,ry,1,b=>{b.a(rb(w,h,.42,.06),o.c||pick(B.rnd,PLASTER),0,h/2,0,{grad:.55});b.a(rb(w+.02,.36,.5,.05),o.base||"#5a6a6c",0,.16,0);const g=K("coping"+w.toFixed(2),()=>{const P=[],n=max(4,Math.round(w/.2))*2;for(let i=0;i<n;i++)for(const s of[-1,1]){const at=(i,t)=>[-w/2+w*i/n,.34*(1-t)*(1-t*.3)+(i%2?.045:0),s*t*.46],A=at(i,0),B=at(i+1,0),C=at(i,1),D=at(i+1,1);s>0?P.push(...A,...C,...B,...B,...C,...D):P.push(...A,...B,...C,...B,...D,...C)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g});b.a(g,o.tile||"#4a5a66",0,h,0,{ink:false,grad:.2});b.a(rb(w,.12,.62,.04),"#3a2c2c",0,h-.03,0);b.a(cyl(.085,.085,w,7),o.rc||"#38454f",0,h+.36,0,{r:[0,0,PI/2]});
    if(o.win){const c=o.win===1?"#22303a":o.win;b.a(cyl(.42,.42,.46,18),c,0,h*.56,0,{r:[PI/2,0,0],glow:o.win===1?0:.8,ink:false});b.a(tor(.44,.07,5,20),o.rc||"#38454f",0,h*.56,.2);for(const a of[0,PI/3,-PI/3])b.a(rb(.86,.045,.05,.01),INK,0,h*.56,.25,{r:[0,0,a],ink:false})}})}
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
const rug=(P,x,z,w,h,cs)=>{const q=[[x-w/2,z-h/2],[x+w/2,z-h/2],[x+w/2,z+h/2],[x-w/2,z+h/2]],m=.22,p=[[x-w/2+m,z-h/2+m],[x+w/2-m,z-h/2+m],[x+w/2-m,z+h/2-m],[x-w/2+m,z+h/2-m]];P.washP(q,IK3,.42,{n:6,amp:.06});P.washP(p,PIG.och,.30,{n:5,amp:.06,rim:0});for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=p[i],d=p[(i+1)%4];P.stroke([0,.25,.5,.75,1].map(t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+(P.rnd()-.5)*.05]),.13,.8,{dry:.6,h:8});P.brush([0,.5,1].map(t=>[lerp(c[0],d[0],t),lerp(c[1],d[1],t)]),.05,IK,.55)}for(let i=0;i<w*5;i++)for(const k of[-1,1])P.brush([[x-w/2+i/5+.05,z+k*h/2],[x-w/2+i/5+.07,z+k*(h/2+.16)]],.03,IK,.6);P.cloud(x,z+.12,min(w,h)*.30,.45)};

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
const shellFloor=(P,r)=>{const W=r.w/2+.6,D=r.d/2+.7,q=P.rnd;P.base();P.wash(0,0,W*.95,D*.95,PIG.mal,.16,{n:8});const plate=pts=>{let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=pts.length;cz/=pts.length;P.washP(pts.map(p=>[lerp(cx,p[0],.93),lerp(cz,p[1],.93)]),q()<.5?IK3:[104,112,100],.13+q()*.16,{n:7,amp:.14});const c=pts.concat([pts[0]]),d=[];for(let i=0;i<c.length-1;i++)for(let t=0;t<1;t+=.2)d.push([lerp(c[i][0],c[i+1][0],t),lerp(c[i][1],c[i+1][1],t)]);d.push(c[0]);P.stroke(d,.24,.78,{dry:.8,tip:.5,h:12});for(let k=1;k<4;k++){const f=1-k*.21;P.broken(d.map(p=>[lerp(cx,p[0],f),lerp(cz,p[1],f)]),.055,.42-k*.07,{gap:.6})}};
  const rx=W*.66,rz=D*.38,n=5,g=.07,zig=.55,hz=x=>rz*Math.sqrt(max(.1,1-Math.pow(x/(rx*1.32),2))),xs=i=>-rx+2*rx*i/n;for(let i=0;i<n;i++){const a=xs(i),b=xs(i+1),A=i?zig:-.35,C=i<n-1?zig:.35;plate([[a+g,-hz(a)],[(a+b)/2,-hz((a+b)/2)-.1],[b-g,-hz(b)],[b+C-g,0],[b-g,hz(b)],[(a+b)/2,hz((a+b)/2)+.1],[a+g,hz(a)],[a+A+g,0]])}
  /* the plates around: their inner corners follow the spine row */
  const inn=a=>{const c=cos(a),s=sin(a);let t=20;for(let k=0;k<24;k+=.1){const x=c*k,z=s*k;if(abs(x)>rx+.45||abs(z)>hz(clamp(x,-rx,rx))+.12){t=k;break}}return[c*(t+.05),s*(t+.05)]},oe=(a,f)=>{const c=cos(a),s=sin(a);return[Math.sign(c)*Math.pow(abs(c),.8)*W*f,Math.sign(s)*Math.pow(abs(s),.8)*D*f]};
  const N=16;for(let i=0;i<N;i++){const a0=i/N*TAU+.02,a1=(i+1)/N*TAU-.02,p=[];for(let k=0;k<=4;k++)p.push(inn(lerp(a0,a1,k/4)));for(let k=4;k>=0;k--){const o=oe(lerp(a0,a1,k/4),1.05);p.push(o)}plate(p)}
  for(let i=0;i<9;i++){const a=q()*TAU;P.wash(cos(a)*W*.93,sin(a)*D*.93,1.2+q(),.7+q()*.6,PIG.mal,.26,{n:6})}rug(P,r.rugx??1.2,1.3,5.4,3)};

/* ================================================================ region 0: the Heaven-Reaching River, a flooded shrine village at night */
const R_ST=["#8a8c88","#74777a","#9a9a92","#66696c","#a6a49a"],R_TL=["#4a5a66","#56656e","#3e4c58"],R_WD=["#6a5e54","#58504a","#7a6e60"];
const R_floor=(P,r,o={})=>{const q=P.rnd,W=r.w/2,D=r.d/2,deck=o.deck,sd=r.sd%2?1:-1;P.base();
  /* indigo gathers at the rim, the middle stays bare paper */
  for(const[x,z,a,b,al]of[[-sd*W*.92,-D*.55,4.6,3.2,.30],[sd*W*.95,D*.45,4.2,3.4,.26],[-sd*W*.55,D*.95,6,1.7,.20],[sd*W*.35,-D*1.0,6.5,1.5,.18]])P.wash(x,z,a,b,PIG.ind,al,{a:(q()-.5)*.4});
  P.wash((q()-.5)*W*.7,(q()-.3)*D*.6,4.6,1.5,[138,146,150],.16,{a:(q()-.5)*.5});
  if(deck!==1){P.flags({where:deck?(x,z)=>deck(x,z)?0:smooth(.50,.68,fbm(x*.17+r.sd,z*.17+4,3)):r.node.type==="boss"?(x,z)=>hyp(x,z-.4)<10.4?0:.45:undefined});P.sweep(3,.16,[96,108,116],{w:1.1})}
  if(deck)P.planks({where:deck===1?null:deck,al:.5});
  if(o.leaf!==0)P.bamboo(sd*(W+.5),-D*.35+q()*3,sd>0?PI-.25+q()*.3:-.10+q()*.3,8.5+q()*2,.15,{n:3});
  for(let i=0;i<4;i++){const x=(q()-.5)*r.w*.9,z=(q()-.5)*r.d*.8;P.wet(x,z,1.0+q()*.9,.55,.42,(q()-.5)*.5)}P.spat(sd*W*.4,D*.4,12,2,.5)};
const pads=(B,r,x,z,n=5,sp=1.6)=>{const q=B.rnd;for(let i=0;i<n;i++)B.i("pad",x+(q()-.5)*sp*2,-1.0+q()*.03,z+(q()-.5)*sp*1.5,{s:.8+q()*.7,c:pick(q,["#4f8f70","#3f7c6c","#6aa07a"])});if(q()<.75)B.i("lily",x+(q()-.5)*sp,-.96,z+(q()-.5)*sp,{s:1.1+q()*.5,c:pick(q,["#f6c8d0","#fbe8ea","#f0a4b4"])})};
const leafStand=(B,r,x,z,n=4)=>{const q=B.rnd;for(let i=0;i<n;i++)B.i("leafy",x+(q()-.5)*1.8,-1.05,z+(q()-.5)*1.4,{s:[.9+q()*.6,.8+q()*.45,.9+q()*.6],c:pick(q,["#4a9074","#3a7a68","#7ab088"])});if(q()<.7)lotusF(B,x+(q()-.5),.15+q()*.25,z+(q()-.5),.42,pick(q,["#f0a0b0","#fae0e4"]),q()<.4?.25:.7);r.foam.push([x,z,.5])};
const stilt=(B,r,x,z,h=1.4)=>{B.a(cyl(.13,.16,h+2,7),pick(B.rnd,R_WD),x,h/2-1.2,z,{r:[(B.rnd()-.5)*.12,0,(B.rnd()-.5)*.14]});B.a(tor(.16,.04,4,10),"#a88c68",x,h-.55,z,{r:[PI/2,0,0]});if(r)r.foam.push([x,z,.25])};
const boats=(B,x,z,n,sp=3)=>{const q=B.rnd;for(let i=0;i<n;i++){const X=x+(q()-.5)*sp*2,Z=z+(q()-.5)*sp;B.i("pboat",X,-.98,Z,{s:.85+q()*.35,c:pick(q,["#d8402c","#c8342a","#e05a38"])});B.halo(X,-.6,Z,1.1,"#ff7a3c",.10)}};
KIT[0]={drop:1.6,cliff:"#6c6f70",voidC:"#dcdccf",voidR:[.55,1.5],wind:1,hot:"#ff9a48",wet:"#2f4a63",pig:"#7f97a6",line:.32,
  sheet:{mode:0,y:-1.05,a:"#2f4a63",b:"#8fa3ae",c:"#c8452c",river:[3,2.4,.80,0]},
  mood:{bg:"#ebe4d3",fogNear:26,fogFar:41,sky:"#ffffff",ground:"#8a8f98",hemi:.62,sun:"#fff6ea",sunI:1.15,sunDir:[-.62,1,.30],vig:.42,bloom:.5},
  floor:(P,r,d)=>R_floor(P,r,d.fl||{}),
  motes:()=>[{kind:0,n:14,size:.075,c1:"#b8483c",c2:"#d8a49a",low:-1}],
  dress(B,r,def){const q=B.rnd,W=r.w/2,D=r.d/2,O=r.outline,deck=def.fl&&def.fl.deck===1,ex=(x,k=3.0)=>r.exits.some(e=>abs(e.x-x)<k);
    /* shore stones stand in small families; most of the edge is only a line */
    if(def.rim!==0)along(O,()=>deck?1.5+q()*.3:.62+q()*.3,(x,z,a)=>{if(z<-D-1&&ex(x,1.8))return;const n=z>D-.5;if(deck){B.g(x,0,z,a,1,b=>b.a(rb(1.75,.20,.30,.06),pick(q,R_WD),0,-.05,0,{r:[0,(q()-.5)*.05,(q()-.5)*.03]}));if(q()<.30)stilt(B,r,x,z+(n?.25:-.1),n?.45:.85+q()*.4);return}if(fbm(x*.24+r.sd,z*.24,9)<(n?.60:.55))return;const k=n?.62:1;B.a(rock(q()*5|0),pick(q,R_ST),x,n?-.20:-.04,z+(n?.12:0),{s:[(.42+q()*.42)*k,n?.30:.30+q()*.36,(.36+q()*.3)*k],r:[(q()-.5)*.5,a+(q()-.5),(q()-.5)*.5]})});
    for(const h of r.holes)along(h,()=>.95+q()*.2,(x,z,a)=>B.g(x,0,z,a,1,b=>b.a(rb(1.0,.24,.36,.08),deck?pick(q,R_WD):pick(q,R_ST),0,.0+q()*.04,0,{r:[0,(q()-.5)*.06,0]})));
    /* white garden walls between the gates, the hills behind them only a breath of ink */
    if(!def.noFar){const xs=r.exits.map(e=>e.x).sort((a,b)=>a-b);for(let i=0;i<2;i++){const a=xs[i]+2.5,b=xs[i+1]-2.5;if(b-a>.9)gwall(B,(a+b)/2,-D-1.0,b-a,1.35+q()*.3,0,{win:b-a>1.8?1:0,tile:pick(q,R_TL),c:"#ece6d8"})}
      B.range((q()-.5)*6,-D-1.6,r.w+22,6.6,{al:.95});B.flat(5,(xs[0]+xs[1])/2+(q()-.5),-D-2.3,2.7,{al:.85});B.flat(q()<.5?0:1,W-1.2,-D-1.5,3.6);B.flat(2,-W+1.0,-D-1.4,3.6,{al:.9})}
    if(!def.noSide)for(const s of[-1,1]){B.flat(3,s*(W+2.0),-D*.45+q()*2,2.7);B.flat(q()<.5?7:3,s*(W+4.1),D*.30+q()*2,q()<.5?2.4:2.8,{al:.9});B.flat(4,s*(W+3.6),-D*.05+q()*2,2.0,{al:.85});B.range(s*(W+9),-D*.55,16,4.2,{al:.55,f:s<0});
      if(q()<.6){sampan(B,s*(W+2.6),-1.2,D*.55-q()*3,(q()-.5)*.6,.95,{hood:1});r.foam.push([s*(W+2.6),D*.4,1.0])}else for(let j=0;j<3;j++)stilt(B,r,s*(W+1.8+q()*1.8),(q()-.5)*6,.6+q()*.9);leafStand(B,r,s*(W+1.7+q()*.6),-D+3+q()*3,3)}
    for(let i=0;i<6;i++){const a=q()*TAU,x=cos(a)*(W+3.0+q()*2.4),z=sin(a)*(D+2.6+q()*2);if(abs(x)<W+1.6&&abs(z)<D+1.7)continue;pads(B,r,x,z,3)}
    boats(B,W+2.8,-D*.25,2,1.3);boats(B,-W*.3,D+2.4,2,2.6);
    const free=(x,z)=>inside(O,x,z)&&!r.obstacles.some(o=>o.r?hyp(o.x-x,o.z-z)<o.r+.3:abs(o.x-x)<o.hw+.3&&abs(o.z-z)<o.hd+.3)&&!r.exits.some(e=>hyp(e.x-x,e.z-z)<2);
    for(let i=0;i<13;i++){const s=q()<.5?-1:1,x=q()<.7?s*(W-.3-q()*.8):(q()-.5)*r.w,z=abs(x)>W-1.6?(q()-.5)*r.d:s*(D-.2-q()*.4);if(free(x,z))B.i("tuft",x,0,z,{c:pick(q,["#4c5a50","#5c665a","#3f4a46"]),s:.9+q()*.7})}
    for(let i=0;i<7;i++){const s=i%2?1:-1;B.mist(s*(W+4+q()*4),-.5,(q()-.5)*r.d*1.2,10+q()*5,4+q()*2,"#e8e6da",.75)}for(let i=0;i<3;i++)B.mist((i-1)*r.w*.38+q()*2,-.4,-D-3.4-q(),12,2.6,"#efeadc",.85);B.scroll(-W*.55,.7,-D-4.2,6,"#9aa7ae",.55);B.scroll(W*.62,.7,-D-3.6,5,"#9aa7ae",.5)}};
/* moonlight falling through a round window */
const moonPool=()=>{};
/* moon gate: a round opening in a plastered wall, two half moon leaves */
const circ=(R,y,n=40)=>Array.from({length:n},(_,i)=>{const a=-PI/2+i/n*TAU;return[cos(a)*R,y+sin(a)*R]});
GATE[0]={shape:circ(1.44,1.56),door(part,g){part(b=>{const w=K("moonwall",()=>{const s=new T.Shape();s.moveTo(-2.3,0);s.lineTo(2.3,0);s.lineTo(2.3,3.35);s.lineTo(-2.3,3.35);const h=new T.Path();h.absarc(0,1.56,1.45,0,TAU,true);s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:16});g.translate(0,0,-.25);return g});b.a(w,"#c2c4b8",0,0,0,{grad:.5});b.a(tor(1.5,.13,7,36),"#4a5a66",0,1.56,.28,{});b.a(tor(1.5,.035,5,36),GOLD,0,1.56,.42,{glow:-.8,ink:false});b.a(rb(4.7,.4,.72,.08),"#5a7078",0,.12,0);
      roof(b,0,3.4,-.42,0,2.7,.86,2.15,.62,"#4a5a66",{lift:.34,rc:"#38454f",pearl:"#f0e4c8",pg:.5});for(const k of[-1,1]){b.a(rb(.42,3.5,.66,.08),"#8c3a30",k*2.2,1.75,0);lampion(b,k*2.2,3.2,.62,.72,"#ff7a40",{light:k>0,r:4.6,p:1.0});for(let i=0;i<3;i++)b.a(tube(at3(k*1.86,.55+i*.09,.29,.34-.08*i),.022,.022,{n:14,m:4}),"#6c8c94",0,0,0,{ink:false})}b.a(rb(3.0,.14,1.4,.06),"#7a9098",0,.02,.8)});g.fix=g.doors.pop();
    for(const k of[-1,1])part(b=>{const s=new T.Shape();s.absarc(0,0,1.42,PI/2,PI/2+PI,false);if(k>0){/* right half */}const e=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:18});b.a(e,"#a83a28",-k*1.42,1.56,-.06,{s:[k<0?1:-1,1,1],grad:.35});for(let i=0;i<3;i++)for(let j=0;j<4;j++){const X=.24+i*.36,Y=-.84+j*.56;if(hyp(X,Y)<1.28)b.a(sph(7,5),GOLD,-k*1.42+k*X,1.56+Y,.1,{s:.075,glow:-.9})}b.a(tor(.17,.04,5,12),GOLD,-k*1.42+k*.2,1.42,.15,{glow:-.9})},k*1.42)},
  move(g,k){g.doors[0].rotation.y=k*1.95;g.doors[1].rotation.y=-k*1.95}};
/* small cloud curl as 3d points */
const at3=(x,y,z,r)=>Array.from({length:12},(_,i)=>{const t=i/11,a=PI*.9+t*1.4*TAU,e=r*(1-t*.8);return[x+cos(a)*e,y+sin(a)*e,z]});

LAY[0]=[
 {id:"ferry",name:"The Ferry Shrine",sub:"No boat has crossed since the fish moved in",size:[30,21],build(B,r){
   censer(B,r,0,-2.2,1.25,{});stele(B,r,-8.2,-4.4,1.05,.25);stele(B,r,8.4,-4.2,1.0,-.25);lampPole(B,r,-10.4,3.6,2.6,1);lampPole(B,r,10.6,3.4,2.6,-1);
   for(const s of[-1,1]){r.ob({x:s*5.6,z:3.8,r:.8,low:true});jar(B,s*5.4,0,3.7,.95,"#5a6a72",RED[0]);jar(B,s*6.1,0,4.1,.7,"#5c4a3c","#d8c090")}
   r.paint.push(P=>{P.enso(0,-2.2,4.2,.62,.46);P.enso(0,-2.3,5.0,.15,.30);P.lotusLeaf(6.4,1.6,1.5);P.lotusLeaf(8.0,2.9,.95);P.lotusLeaf(-6.8,3.0,1.2,PIG.mal,.22);P.arcs(6.6,1.8,2.1,3,.55,.34)});moonPool(B,-4.6,1.4,1.1);moonPool(B,5,-1,.9)}},
 {id:"pier",name:"Lotus Pier",sub:"The planks complain, the flower does not",size:[28,20],fl:{deck:1},build(B,r){
   r.holes.push(ellPts(4.0,2.3,24,0,-.6,2.6));r.ob({x:0,z:-.6,hw:3.0,hd:2.1,low:true,void:1});r.ob({x:-3.05,z:-.6,r:1.0,low:true,void:1});r.ob({x:3.05,z:-.6,r:1.0,low:true,void:1});
   lotusF(B,0,-.75,-.7,1.75,"#f2a2b4",.85,{heart:1.6});B.light(0,1.3,-.2,"#ffc0a8",8,2.4,.1);B.halo(0,.3,-.6,4.4,"#ff9ab0",.22);r.foam.push([0,-.7,.9]);for(const p of[[-2.6,.2],[2.5,-1.6],[2.7,.5],[-2.3,-1.8]])pads(B,r,p[0],p[1],2,.5);
   for(const[x,z]of[[-9,-4.4],[9.2,-4.2],[-9.2,4.4],[9,4.6]]){r.ob({x,z,r:.75,low:true});for(let i=0;i<3;i++)B.a(cyl(.2,.22,1.0+i*.22,8),R_WD[i],x+cos(i*2.1)*.28,.45+i*.1,z+sin(i*2.1)*.28);B.a(tor(.55,.07,5,16),"#b89868",x,.5,z,{r:[PI/2,0,0]});B.a(tor(.54,.07,5,16),"#a88858",x,.64,z,{r:[PI/2,.1,0]})}lampPole(B,r,-11.4,0,2.6,1);lampPole(B,r,11.4,0,2.6,-1);
   sampan(B,-r.w/2-1.9,-1.15,2.2,.1,1,{hood:1});rope(B,[-r.w/2-1.3,-.2,3.6],[-9.4,.6,4.4],.35);moonPool(B,-5.4,3,1);
   r.paint.push(P=>{for(let i=0;i<3;i++)P.ring(0,-.6,5.2+i*.75,.09,.42-i*.10);P.lotusLeaf(-6.4,3.6,1.3,PIG.mal,.24);P.wet(-6.2,-1.0,1.6,.6,.5)})}},
 {id:"altar",name:"The Altar of Two Chairs",sub:"One boy, one girl, every autumn. Not this one",size:[27,22],build(B,r){
   const z=-4.4;r.ob({x:0,z,hw:2.5,hd:1.25,low:true});B.g(0,0,z,0,1,b=>{b.a(rb(5.2,.3,2.7,.08),"#58707a",0,.15,0);b.a(rb(3.4,.9,1.0,.05),"#a83a28",0,.75,-.45);b.a(rb(3.6,.12,1.2,.04),"#c89858",0,1.24,-.45);b.a(rb(1.1,.7,.05,.02),GOLD,0,.8,.08,{glow:-.6});for(const s of[-1,1]){/* small chairs */b.g(s*1.75,.3,.62,s*-.25,1,b=>{b.a(rb(.62,.08,.56,.03),RED[0],0,.46,0);b.a(rb(.62,.66,.08,.03),RED[1],0,.84,-.26);for(const k of[-1,1])for(const j of[-1,1])b.a(rb(.07,.46,.07,.02),RED[1],k*.26,.23,j*.22);b.a(sph(8,6),s<0?"#d8b058":"#e88a98",0,.56,.02,{s:[.2,.09,.2]})})}
     basket(b,-1.0,1.3,-.45,.6,"#a88450",["#f0a078","#f4b48c"]);basket(b,1.0,1.3,-.45,.6,"#a88450",["#e8d8c0","#f0e8d8"]);censer(b,null,0,-.45,.42,{y:1.28,light:0});for(const s of[-1,1])b.a(cyl(.09,.12,3.3,7),RED[1],s*2.4,1.8,-1.0)});lampLine(B,[-2.4,3.3,z-1],[2.4,3.3,z-1],5,.45,["#ff7a3c"],.52);charmLine(B,[-2.4,2.6,z-.98],[2.4,2.6,z-.98],9,.3);B.light(0,2.0,z+1.4,"#ff9a58",9,2.7);
   for(const[x,zz]of[[-7.6,1.8],[7.6,1.8]]){r.ob({x,z:zz,r:1.35,low:true});B.a(lathe("basin",[[0,0],[1.1,0],[1.35,.5],[1.42,.68],[1.2,.7],[1.12,.5],[0,.46]],20),"#6c868e",x,0,zz);B.a(disc(20),"#1d5a70",x,.52,zz,{s:1.14,ink:false,glow:.12});for(let i=0;i<4;i++)B.i("pad",x+cos(i*1.7)*.55,.55,zz+sin(i*1.7)*.5,{s:.5,c:"#4f8f70"});lotusF(B,x,.56,zz,.6,"#f4b0bc",.7,{glow:.12})}
   lampPole(B,r,-10.6,-3.6,2.6,1);lampPole(B,r,10.6,-3.6,2.6,-1);for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(2.7+i*.1),zz=-1.2+i*2.6;B.i("pboat",x,.03,zz,{s:.75,c:"#d8402c",r:[0,s*.4,0]});B.halo(x,.4,zz,1.3,"#ff8a48",.24)}
   r.paint.push(P=>{P.c.save();runner(P,-1.75,1.75,-4,9.2,PIG.ind);P.c.restore();for(let i=0;i<4;i++)P.cloud(0,-1.0+i*2.7,.62,.45)})}},
 {id:"nets",name:"The Net Yard",sub:"Well mended nets. The fish are still winning",size:[31,21],fl:{deck:(x,z)=>x>3.4||z>4.6},build(B,r){
   netRack(B,r,-6.4,-3.2,3.6,.12);netRack(B,r,3.4,-4.6,3.4,-.1);netRack(B,r,9.8,1.6,3.2,PI/2-.1);
   sampan(B,-2.6,1.25,2.6,1.15,1.05,{rz:PI,c:"#64503e"});r.ob({x:-3.9,z:3.15,r:1.05,low:true});r.ob({x:-2.5,z:2.55,r:1.15,low:true});r.ob({x:-1.2,z:1.95,r:1.05,low:true});
   r.ob({x:7.6,z:-4.4,r:1.1,low:true});basket(B,7.2,0,-4.6,1.2);basket(B,8.2,0,-4.0,.95,"#a88450",["#9cc0cc","#c8d8d8"]);jar(B,7.7,0,-5.2,.8,"#5a6a72");r.ob({x:-11.6,z:3.2,r:1.0,low:true});crate(B,-11.7,0,3.1,.95,.3);basket(B,-11.7,.95,3.1,.7);jar(B,-12.4,0,4.2,.8);
   lampPole(B,r,-11.4,-4.4,2.6,1);lampPole(B,r,5.4,4.2,2.5,1);B.light(-2,1.7,-1,"#8fc4f0",7,1.2,0);
   r.paint.push(P=>{for(let i=0;i<7;i++){const x=-8+i*1.5,z=-1.2;P.broken(P.spl([[x,z],[x+1.4,z+1.2],[x+3.4,z+1.7],[x+5.6,z+.9]],22),.05,.34,{gap:.25})}for(let i=0;i<8;i++){const x=-1.6-i*1.05;P.broken(P.spl([[x+4,-1.4],[x+2.6,0],[x+2.1,1.8]],16),.05,.30,{gap:.25})}P.arcs(7,1,1.2,4,.6,.34)});moonPool(B,1.4,-1.8,1.2)}},
 {id:"bridge",name:"The Bridge That Gave Up",sub:"Halfway over, it thought better of it",size:[29,22],build(B,r){
   cutCorners(r,[.7,.7,2.2,.7],[0,0,[7,6],0]);for(let i=0;i<5;i++)B.a(rb(6.2-i*.5,.3,.9,.08),pick(B.rnd,R_ST),-r.w/2+3.2,-.3-i*.26,r.d/2-5.3+i*.8);
   /* hump bridge climbing out over the right edge */const bz=-3.6,x0=4.6;r.ob({x:9.7,z:bz,hw:5.0,hd:1.55});for(let i=0;i<9;i++){const x=x0+i*1.16,y=2.7*sin(min(1,(i+.6)/9.6)*PI*.5);B.a(rb(1.24,.34,2.9,.07),pick(B.rnd,R_ST),x,y+.02,bz,{r:[0,0,.30*cos((i+.5)/10*PI*.5)]});if(y>.5)B.a(rb(1.15,y,2.5,.1),pick(B.rnd,["#4c646e","#587078"]),x,y/2-.12,bz,{grad:.6});for(const k of[-1,1])if(!(i>6&&k<0)){B.a(rb(.24,.95,.24,.05),"#8ea6a8",x,y+.55,bz+k*1.3);B.a(rb(1.22,.14,.18,.04),"#7f98a0",x,y+.80,bz+k*1.3,{r:[0,0,.30*cos((i+.5)/10*PI*.5)]});if(i%2)B.a(sph(8,6),"#a8bcbc",x,y+1.12,bz+k*1.3,{s:.16})}}B.a(cyl(.95,.95,2.56,20),"#0c1a24",10.6,.35,bz,{r:[PI/2,0,0],ink:false,j:0});B.a(tor(1.0,.13,5,22,PI),"#8ea6a8",10.6,.35,bz+1.28);
   for(let i=0;i<4;i++)B.a(rock(i),pick(B.rnd,R_ST),r.w/2+1.4+i*.7,-1.0,bz+1.6+cos(i*2)*.7,{s:.55+B.rnd()*.4});
   stele(B,r,-7.6,-4.4,1.05,.3);lampPole(B,r,-1.6,-5.6,2.6,-1);lampPole(B,r,10.8,3.4,2.6,-1);r.ob({x:2.6,z:3.6,r:1.0,low:true});B.a(rock(2),R_ST[1],2.6,.2,3.6,{s:[.95,.5,.75]});B.i("tuft",2.4,.5,3.6,{s:1.4,c:"#4c8468"});B.a(rock(4),R_ST[3],3.5,.1,4.1,{s:.4});
   r.paint.push(P=>{P.enso(-2.6,-.4,3.3,.55,.44,{tn:.80});P.arcs(4.6,.4,1.4,4,.62,.36);P.lotusLeaf(-7.4,1.0,1.1)});moonPool(B,4,1.6,1)}}
];
LAY[0].rest={id:"rest",name:"The Dry Kitchen",sub:"One floor above the flood, and the soup is on",size:[24,18],fl:{deck:1},build(B,r){
  soupPot(B,r,0,-1.4,1.05);foodTable(B,r,4.5,-3.0,-.28);r.ob({x:-4.5,z:-3.4,r:1.0,low:true});luggage(B,null,-4.4,-3.4,.3,.95);mat(B,-3.7,1.2,1.4,2.4,.6,["#5f8a86","#d8c498","#8a3f3a"]);mat(B,3.6,1.5,1.4,2.4,-.6,["#8a3f3a","#d8c498","#41606e"]);
  washing(B,[-8.6,2.6,-5.6],[-3.6,2.7,-6.6],[["robe","#c88a40","#7a3a2c"],["socks","#d8d0bc"],["pants","#6a4a70","#d8b060"]]);for(const[x,z]of[[-8.6,-5.6],[-3.6,-6.6]]){B.a(cyl(.07,.09,2.8,6),R_WD[0],x,1.35,z);r.ob({x,z,r:.35})}lampLine(B,[3.2,3.2,-r.d/2+.2],[10,3.2,-r.d/2+1],4,.4);
  r.ob({x:9.2,z:-4.6,r:1.2,low:true});jar(B,8.9,0,-4.9,1);jar(B,9.7,0,-4.2,.8,"#5a6a72","#d8c090");sack(B,8.4,0,-4.0,.9);r.ob({x:-9.4,z:3.2,r:1.0,low:true});crate(B,-9.4,0,3.1,1,.2);basket(B,-9.4,1,3.1,.7,"#a88450",["#f0a078"]);lampPole(B,r,9.4,3.4,2.5,-1);
  r.paint.push(P=>{P.wash(0,-.8,5.2,3.6,PIG.och,.30);P.enso(0,-1.2,3.2,.34,.34)})}};
LAY[0].shop={id:"shop",name:"The Old White Turtle, Moored",sub:"Mind the tail. He has been waiting a long time",size:[24,18],exits:[-.25,0,.25],rim:0,noSide:true,rug:["#8a3428","#d8b060","#2f5a62"],floor:shellFloor,build(B,r){
  r.rug=["#8a3428","#d8b060","#2f5a62"];turtle(B,r);stall(B,r,1.7,-2.9,["#4a5a66","#e4d8b4"]);lampPole(B,r,8.6,1.6,2.4,-1);for(const s of[-1,1])for(let i=0;i<4;i++)leafStand(B,r,s*(r.w/2+3+B.rnd()*2),-6+i*4,5);roof(B,r.w/2+6,-1.2,-3,1.3,2.3,1.7,1.2,1.3,R_TL[0])}};
LAY[0].event={id:"event",name:"The Empty Basket",sub:"Woven before breakfast, to catch one fish",size:[25,19],build(B,r){
  r.holes.push(ellPts(3.1,2.4,22,0,-2.2,2.3));r.ob({x:0,z:-2.2,r:2.4,low:true,void:1});r.ob({x:-1.2,z:-2.2,r:1.9,low:true,void:1});r.ob({x:1.2,z:-2.2,r:1.9,low:true,void:1});
  /* bamboo tripod with a fish basket hanging open above the pool */for(const[x,z]of[[-2.9,-3.6],[2.9,-3.6],[0,-5.4]])B.a(tube([[x,-1,z],[x*.5,2.4,lerp(z,-2.6,.5)],[x*.03,4.6,-2.6]],.10,.07,{n:12,m:7,bump:.12}),"#8fa85c");B.a(tor(.2,.07,5,10),"#a88c68",0,4.5,-2.6,{r:[PI/2,0,0]});
  B.sway(.05,0,4.4,-2.5,b=>{b.a(cyl(.025,.025,1.5,5),"#c8a870",0,3.75,-2.5);b.g(0,.95,-2.4,.3,1.15,b=>b.tilt(.22,0,.12,b=>{b.a(lathe("fishbasket",[[0,.1],[.42,.08],[.62,.3],[.80,.7],[.98,1.0],[1.06,1.02],[.90,.72],[.70,.3],[.46,0],[0,0]],20),"#b48c50",0,0,0,{grad:.5});for(let i=0;i<6;i++)b.a(tor([.52,.65,.75,.84,.93,1.02][i],.042,4,24),i%2?"#dcb878":"#8a6636",0,.10+i*.18,0,{r:[PI/2,0,0]});for(let i=0;i<14;i++){const a=i/14*TAU;b.a(tube([[cos(a)*.50,.02,sin(a)*.50],[cos(a)*.76,.5,sin(a)*.76],[cos(a)*1.05,1.04,sin(a)*1.05]],.035,.035,{n:6,m:4}),i%2?"#dcb878":"#a07c44",0,0,0,{ink:false})}b.a(tor(1.04,.075,6,26),"#e0c088",0,1.03,0,{r:[PI/2,0,0]});b.a(tor(1.02,.055,5,20,PI),"#e0c088",0,1.03,0,{s:[1,1.35,1]});b.a(tor(.13,.05,5,10),"#a88c68",0,2.42,0);
b.a(sph(12,8),"#ffd890",0,.62,0,{s:[.62,.16,.62],glow:.7,ink:false,j:0})}))});
  B.light(0,2.0,-1.0,"#ffd488",9,2.7);B.halo(0,2.1,-2.2,4.4,"#ffd080",.26);for(let i=0;i<9;i++)B.a(sph(5,4),"#a8e0f0",cos(i*2.4)*.7,.9-i*.18,-2.2+sin(i*2.4)*.4,{s:.05,glow:1.4,ink:false});lotusF(B,-1.6,-.95,-1.5,.7,"#f2a2b4",.8);lotusF(B,1.7,-.95,-2.9,.6,"#fae0e4",.7);pads(B,r,.8,-1.2,2,.6);pads(B,r,-1.4,-3.2,2,.6);
  stele(B,r,-8.6,-3.4,1,.4);lampPole(B,r,8.8,-3.6,2.6,-1);r.paint.push(P=>{for(let i=0;i<4;i++)P.ring(0,-2.2,3.9+i*1.30,.11,.52-i*.11);P.lotusLeaf(5.6,2.4,1.2);P.lotusLeaf(-6.4,1.6,1.0,PIG.mal,.24)})}};
LAY[0].boss={id:"boss",name:"The Stolen Palace",sub:"The turtle built it. The goldfish moved in",size:[33,24],noFar:true,exits:[-.27,0,.27],fl:{rim:0},build(B,r){const q=B.rnd,D=r.d/2,W=r.w/2;
  cutCorners(r,[.7,.7,2.6,.7],[[4.6,4.4],[4.6,4.4],[4.6,3.8],[4.6,3.8]]);
  /* palace front in two halves; the gates stand between them */
  for(const s of[-1,1])for(const[cx,w]of[[4.45,3.6],[13.6,4.2]]){hall(B,s*cx,-.4,-D-2.2,0,w,2.4,2.5,{lit:1,glow:"#ffb870",c:"#c88a3c",post:RED[0],wall:"#2f5a66",base:"#7f98a0",rh:1.15,ro:{rc:"#8a4a2c",pearl:"#fff0d8",pg:1.2,gl:-.25}});B.light(s*cx,2,-D+.8,"#ffa868",7,1.6)}
  /* coral and shells at the corners, and his weapon grown huge: lotus buds on stalks */
  for(const s of[-1,1]){for(const f of[-1,1]){const x=s*(W-1.6),z=f*(D-1.4);for(let i=0;i<4;i++){const a=i*1.6+q();B.a(tube([[x+cos(a)*.3,-1.2,z+sin(a)*.3],[x+cos(a)*.8,.2,z+sin(a)*.6],[x+cos(a+.4)*1.2,(f>0?.5:1.4)+q()*.4,z+sin(a+.4)*.8]],.2,.06,{n:8,m:6,bump:.2}),pick(q,["#c8504a","#d8745c","#a83c48"]));B.a(tube([[x+cos(a)*.7,.0,z+sin(a)*.55],[x+cos(a-.7)*1.3,(f>0?.3:.9),z+sin(a-.7)*.9]],.12,.04,{n:6,m:5}),"#d8745c")}}}
  for(const[x,z]of[[-10.4,-4.4],[10.4,-4.4],[-10.4,5],[10.4,5]]){r.ob({x,z,r:1.0});B.a(lathe("lplinth",[[0,.5],[.8,.5],[.95,.36],[.8,.2],[1.05,.1],[1.05,0],[0,0]],16),"#7f98a0",x,0,z);B.a(tube([[x,.4,z],[x+.06,.9,z],[x,1.3,z]],.1,.08,{n:5,m:6}),"#4f8f70");lotusF(B,x,1.2,z,.95,"#f4a8b8",.18,{glow:.35});B.light(x,2.2,z+.4,"#ff9ab0",7.5,1.9,.12);B.halo(x,1.8,z,3.2,"#ff90a8",.22)}
  r.paint.push(P=>{const z0=.4;P.enso(0,z0,9.5,.95,.52,{sq:1,a:2.4});P.ring(0,z0,8.7,.08,.40);P.ring(0,z0,3.35,.10,.45);for(const a of[.5,.5+PI]){P.fish(cos(a)*6.0,z0+sin(a)*6.0,a+PI/2+.12,5.6,.34)}for(let i=0;i<7;i++){const a=i/7*TAU+.2;P.arcs(cos(a)*10.6,z0+sin(a)*8.8,.5,3,.42,.30)}P.lotus(0,z0,2.7,[196,128,122],.30)})}};

/* ================================================================ region 1: the Flaming Mountains, ochre rock, rivers of fire, cool violet shade */
const F_RK=["#6e6054","#7c6850","#544a44","#84705a"],F_CR=[["#4a423e","#7c6c5c","#a08058"],["#544a44","#6e6056","#96784e"],["#463e3c","#847058","#b08c58"]],F_BK=["#2c2624","#38302c","#221e1c"];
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
const F_floor=(P,r,o={})=>{const q=P.rnd,W=r.w/2,D=r.d/2,sd=r.sd%2?1:-1;P.base();
  for(const[x,z,a,b,c,al]of[[sd*W*.8,-D*.7,6,3.2,PIG.och,.30],[-sd*W*.85,D*.4,5,3.6,PIG.och,.26],[sd*W*.2,D*.9,7,1.8,PIG.och,.20],[-sd*W*.7,-D*.9,5,1.8,[118,106,84],.22]])P.wash(x,z,a,b,c,al,{a:(q()-.5)*.5});P.wash((q()-.5)*W*.6,(q()-.4)*D*.6,5,1.7,PIG.och,.14,{a:(q()-.5)*.6});
  /* sand blown in long dry sweeps, a few flags of an old road */
  P.sweep(o.sweep??6,.24,[150,120,82],{w:1.25,l0:6,l1:9,a:sd*.12});P.sweep(3,.18,IK3,{w:.7,a:sd*.10});if(o.pave!==0)P.flags({c:[132,112,92],al:.40});
  /* the ground splits near the rim, where the heat is */
  for(let i=0;i<8;i++){const s=i%2?1:-1,x=s*(W-.1-q()*.8),z=(q()-.5)*r.d*.92;P.crack(x,z,s>0?PI+(q()-.5):(q()-.5),1.6+q()*2.0,.12,.78,1,.55)}
  if(o.leaf!==0)P.bough(-sd*(W+.3),-D*.2+q()*3,sd>0?.18:PI-.18,6.5+q()*2,.16);P.spat(sd*W*.35,-D*.3,14,2.2,.55)};
KIT[1]={lk:.7,drop:2.0,cliff:"#4a3f3a",voidC:"#2e2622",voidR:[.9,2.4],wind:1.3,hot:"#ff5a24",wet:"#6a5a50",pig:"#c89a5a",line:.38,
  sheet:{mode:1,y:-1.7,a:"#241c1a",b:"#b08a5c",c:"#c23a1c"},
  mood:{bg:"#ecdcba",fogNear:26,fogFar:41,sky:"#fffaf0",ground:"#8c8078",hemi:.62,sun:"#fff2dc",sunI:1.15,sunDir:[.66,.95,.30],vig:.46,bloom:.55},
  floor:(P,r,d)=>F_floor(P,r,d.fl||{}),
  motes:()=>[{kind:1,n:46,size:.050,c1:"#ff5a24",c2:"#ff8a34",low:-2},{kind:4,n:34,size:.045,c1:"#3a3532",c2:"#7c746a",low:-1}],
  dress(B,r,def){const q=B.rnd,W=r.w/2,D=r.d/2,O=r.outline,ex=(x,k=2.9)=>r.exits.some(e=>abs(e.x-x)<k);
    if(def.rim!==0)along(O,()=>.8+q()*.5,(x,z,a)=>{if(z<-D-1.2&&ex(x,1.6))return;const n=z>D-.4;if(fbm(x*.26+r.sd,z*.26,9)<(n?.56:.47))return;const k=n?.62:1;B.a(rock(q()*5|0),pick(q,F_BK.concat(F_RK)),x,n?-.18:.0,z+(n?.12:0),{s:[(.55+q()*.4)*k,n?.34:.40+q()*.5,(.44+q()*.28)*k],r:[(q()-.5)*.6,a+(q()-.5)*.6,(q()-.5)*.6]})});
    for(const h of r.holes)along(h,()=>.8+q()*.4,(x,z,a)=>B.a(rock(q()*5|0),pick(q,F_BK),x,.0,z,{s:[.50,.26,.36],r:[0,a,0]}));
    if(!def.noFar){for(const e of r.exits)for(const k of[-1,1])crag(B,e.x+k*3.0,-.8,-D-1.5,1.3+q()*.4,2.2+q()*.8,pick(q,F_CR),{lean:.3});
      const xs=r.exits.map(e=>e.x).sort((a,b)=>a-b);[0,1].forEach(i=>{const x=(xs[i]+xs[i+1])/2,w=xs[i+1]-xs[i]-6.0,k=(r.sd+i)%3;if(w<1.4){B.a(rock(i),F_RK[1],x,.2,-D-1.3,{s:[.8,.7,.6]});return}if(k===0)paifang(B,x,-D-1.5,min(3.2,w*.9),2.3);else if(k===1)maw(B,x,-D-1.7,min(1,w/3.2));else{burntTree(B,null,x,-D-1.4,.95,3.2);B.a(rock(2),F_RK[2],x+1,.1,-D-1,{s:[.6,.4,.5]})}});
      B.range((q()-.5)*6,-D-1.9,r.w+20,7.4);B.flat(6,W-1.0,-D-1.4,4.0);B.flat(4,-W+1.0,-D-1.3,2.6)}
    if(!def.noSide)for(const s of[-1,1]){B.flat(6,s*(W+2.6),-D*.35+q()*2,4.2);B.flat(4,s*(W+3.2),D*.35+q()*2,3.0);B.range(s*(W+9),-D*.35,15,5.4,{al:.7,f:s<0});crag(B,s*(W+2.9+q()),-1.9,D*.05+q()*3,1.5+q()*.8,2.0+q()*1.6,pick(q,F_CR));if(q()<.6)burntTree(B,null,s*(W+2.6),-D*.75,.8,2.8,{y:-1.2,fl:0});B.flame(s*(W+3.4),-1.6,D*.62,1.7,"#ff5a22",1.0);B.light(s*(W+1.5),0,s*D*.25,"#ff5a1c",6.5,1.3,.3)}
    const free=(x,z)=>inside(O,x,z)&&!r.obstacles.some(o=>o.r?hyp(o.x-x,o.z-z)<o.r+.3:abs(o.x-x)<o.hw+.3&&abs(o.z-z)<o.hd+.3)&&!r.exits.some(e=>hyp(e.x-x,e.z-z)<2);
    for(let i=0;i<16;i++){const s=q()<.5?-1:1,x=q()<.7?s*(W-.2-q()*1.0):(q()-.5)*r.w,z=abs(x)>W-1.7?(q()-.5)*r.d:s*(D-.15-q()*.4);if(!free(x,z))continue;q()<.6?B.i("dry",x,0,z,{c:pick(q,["#7a6040","#5c4a38","#4a3c34"]),s:.9+q()*.7}):B.i("chip",x,0,z,{c:pick(q,F_RK),s:.7+q()*.5})}
    for(let i=0;i<6;i++){const s=i%2?1:-1;B.mist(s*(W+4+q()*3),-.9,(q()-.5)*r.d*1.2,9+q()*4,4,"#ecdcba",.65)}for(let i=0;i<3;i++)B.mist((i-1)*r.w*.38+q()*2,-.4,-D-3.6-q(),12,2.6,"#f0e2c4",.8);B.scroll(-W*.6,.6,-D-4.0,6,"#b89a78",.5);B.scroll(W*.5,.6,-D-4.4,6,"#b89a78",.5)}};
/* rock arch closed by two slabs, sealed with paper charms */
const roundTop=(iw,sh)=>[[-iw/2,0],...archTop(iw,sh,0).map(p=>[p[0],p[1]]),[iw/2,0]];
GATE[1]={shape:roundTop(2.5,1.6),door(part,g){part(b=>{const q=b.rnd;for(let i=0;i<11;i++){const t=i/10,a=PI*(1.16-t*1.32),R=1.86+q()*.16,x=cos(a)*R*1.02,y=1.55+sin(a)*R;b.a(rock(i),pick(q,F_RK),x,max(.35,y),(q()-.5)*.15,{s:[.72+q()*.22,.66+q()*.2,.74],r:[q()*3,q()*3,a]})}for(const k of[-1,1]){b.a(rock(2),F_RK[2],k*2.05,.4,.25,{s:[.85,.75,.8]});b.a(rock(4),F_RK[3],k*2.5,.15,.8,{s:[.45,.35,.4]});b.i("dry",k*2.3,.75,.4,{s:1.2,c:"#b08a50"})}b.a(tube([[-1.5,3.75,.1],[-.6,4.15,-.05],[.5,4.1,-.05],[1.4,3.7,.1]],.34,.3,{n:10,m:7,bump:.2,ridge:.1}),F_RK[3]);charmLine(b,[-1.9,3.1,.72],[1.9,3.1,.72],7,.22,["#e0c88c","#c84a30"]);b.a(rb(3.0,.16,1.4,.06),"#8a6654",0,.0,.8);for(const k of[-1,1])hornLamp(b,k*2.35,1.05,.75,k>0)});g.fix=g.doors.pop();
    for(const k of[-1,1])part(b=>{const s=new T.Shape(),h=archTop(2.5,1.6,0).filter(p=>k<0?p[0]<=.001:p[0]>=-.001);if(k<0){s.moveTo(0,0);s.lineTo(-1.25,0);h.forEach(p=>s.lineTo(p[0],p[1]))}else{s.moveTo(0,0);h.forEach(p=>s.lineTo(p[0],p[1]));s.lineTo(1.25,0)}s.lineTo(0,0);b.a(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:6}),"#6e4a48",0,0,-.1,{grad:.45});for(const y of[.55,1.35,2.1])b.a(rb(1.0,.13,.12,.03),F_BK[1],k*.56,y,.14,{glow:-.4});b.a(tor(.2,.05,5,12),"#5a4a4c",k*.34,1.1,.24,{glow:-.6});b.a(rb(.26,.8,.03,.01),"#e0c88c",k*.2,1.95,.16,{r:[0,0,k*.12],ink:false})},0)},
  move(g,k){for(let i=0;i<2;i++){const s=i?1:-1,d=g.doors[i];d.position.x=s*k*1.32;d.position.z=-.12*k;d.position.y=sin(k*24)*.02*(1-k);d.visible=k<.995}}};
function hornLamp(B,x,y,z,l){B.a(rock(1),F_RK[0],x,y-.75,z,{s:[.34,.5,.34]});B.a(lathe("pan",[[0,0],[.3,.03],[.55,.28],[.5,.3],[0,.12]],12),"#5a4a4c",x,y-.3,z,{s:.62,glow:-.5});B.flame(x,y-.16,z+.05,.5,"#ff8a34",2);if(l)B.light(x,y+.5,z+.4,"#ff8a40",4.4,1.1,.2)}
LAY[1]=[
 {id:"market",name:"The Dry Market",sub:"Everyone here is selling shade",size:[30,21],build(B,r){
   stand(B,r,-8.4,-4.6,.12,["#c8683c","#e0c08c"],0);stand(B,r,8.6,-4.4,-.12,["#5a6a8c","#e0c08c"],1);stand(B,r,-9.8,2.6,.9,["#a8443a","#d8a868"],2);
   /* the town's water jar, cracked and empty */B.g(.2,0,-2.6,.3,1,b=>b.tilt(0,0,.1,b=>{b.a(lathe("bigjar",[[0,0],[.7,0],[1.15,.7],[1.25,1.3],[1.05,1.9],[.72,2.15],[.82,2.36],[.7,2.36],[.6,2.15],[0,1.7]],20),"#5f6e74",0,0,0,{grad:.5});for(const y of[.55,1.35])b.a(tor(y<1?1.06:1.24,.05,5,24),"#c8a868",0,y,0,{r:[PI/2,0,0]});b.a(tube([[.3,1.9,1.0],[.05,1.4,1.24],[.3,.9,1.24],[.0,.4,.98]],.07,.03,{n:9,m:5}),"#1c1420",0,0,0,{ink:false});for(let i=0;i<5;i++)b.a(tube(at3(cos(i*.7-.4)*.0+sin(i*1.257)*1.2,1.0,cos(i*1.257)*1.2,.26),.03,.03,{n:12,m:4}),"#c8dcd8",0,0,0,{ink:false})}));r.ob({x:.2,z:-2.6,r:1.4});for(let i=0;i<4;i++)B.a(rb(.5,.08,.4,.03),"#5f6e74",1.7+cos(i*2)*.6,.05,-1.2+sin(i*2)*.5,{r:[(i%2)*.2,i,0]});
   r.ob({x:7.4,z:3.4,r:1.1,low:true});sack(B,7.0,0,3.3,.95);sack(B,7.9,0,3.0,.85,"#a8946c");basket(B,7.6,0,4.1,.95,"#a88450",["#d8402a","#c03424"]);lampPole(B,r,11.4,1.4,2.6,-1,"#ff9a4a");
   r.paint.push(P=>{P.wash(.6,-1.2,2.6,1.5,[190,176,158],.34);rug(P,-9.4,5.4,2.6,1.7);rug(P,8.4,-2.2,2.8,1.7)})}},
 {id:"brick",name:"Where the Furnace Brick Fell",sub:"Someone kicked it out of heaven. He has said sorry",size:[29,21],build(B,r){
   B.g(-.2,.55,-2.2,.45,1,b=>b.tilt(.16,0,.2,b=>{b.a(rb(3.9,2.0,2.3,.16),"#8a4a38",0,.35,0,{grad:.5});b.a(rb(3.6,.14,2.0,.05),"#b0643c",0,1.36,0);/* broken and whole bars, the furnace maker's mark */for(let i=0;i<3;i++){const z=-.55+i*.55;if(i===1)for(const k of[-1,1])b.a(rb(1.0,.05,.24,.02),"#ff9a3c",k*.68,1.45,z,{glow:1.7,ink:false});else b.a(rb(2.4,.05,.24,.02),"#ff9a3c",0,1.45,z,{glow:1.7,ink:false})}for(const k of[-1,1])b.a(tube([[k*1.1,1.3,1.16],[k*.7,.9,1.2],[k*1.0,.4,1.2],[k*.6,-.2,1.2]],.06,.02,{n:9,m:4}),"#ff8a2c",0,0,0,{glow:2.2,ink:false})}));r.ob({x:-1.1,z:-1.8,r:1.5});r.ob({x:.8,z:-2.7,r:1.5});B.light(-.2,2.4,-.6,"#ff8a3c",9,2.6);B.halo(0,1.4,-1.8,4.6,"#ff7a2c",.24);
   for(let i=0;i<13;i++){const a=i/13*TAU+.2,R=3.0+B.rnd()*.4;if(sin(a)>.75)continue;B.a(rock(i),pick(B.rnd,F_RK),-.2+cos(a)*R,.12,-2.2+sin(a)*R*.8,{s:[.42+B.rnd()*.2,.26,.36]})}burntTree(B,r,9.4,-4.8,.95,3);burntTree(B,r,-9.8,-4.0,.85,2.7);r.ob({x:-7.6,z:4.0,r:1.05,low:true});B.a(rock(1),F_RK[1],-7.6,.25,4.0,{s:[1.05,.6,.9]});B.a(rock(3),F_RK[3],-6.7,.1,4.6,{s:.4});r.ob({x:7.8,z:3.2,r:.95,low:true});B.a(rock(4),F_RK[2],7.8,.2,3.2,{s:[.95,.55,.85]});
   r.paint.push(P=>{P.wash(-.2,-2.2,4.3,3.4,IK2,.34,{n:12});P.wash(-.2,-2.2,2.8,2.2,IK,.42);for(let i=0;i<11;i++){const a=i/11*TAU+.1;P.crack(-.2+cos(a)*2.2,-2.2+sin(a)*1.8,a,1.6+P.rnd()*2.1,.14,.85,1,.8)}P.spat(-.2,-2.2,34,6.4,.7)})}},
 {id:"grove",name:"The Burnt Grove",sub:"Forty pagoda trees and not one shadow",size:[30,22],build(B,r){
   for(const[x,z,s,h]of[[-8.6,-4.8,1.05,3.2],[8.8,-4.6,1.0,3.0],[-10.6,2.8,.9,2.6],[10.6,3.4,.95,2.7]])burntTree(B,r,x,z,s,h);B.light(-7.6,2,-3.4,"#ff7a2c",6.5,1.6);B.light(8,2,-3.4,"#ff7a2c",6.5,1.6);
   /* little stone pagoda somebody still sweeps around */r.ob({x:0,z:-2.0,r:1.25});B.g(0,0,-2.0,0,1,b=>{b.a(rb(2.2,.3,2.2,.08),F_RK[2],0,.15,0);let y=.3;for(let i=0;i<4;i++){const w=1.25-i*.2;b.a(rb(w,.52,w,.06),PLASTER[1],0,y+.26,0,{grad:.4});b.a(rb(w*.36,.34,.06,.02),i?INK:"#ffb060",0,y+.26,w/2,{glow:i?0:1.6,ink:false});roof(b,0,y+.54,0,0,w*.86,w*.86,.08,.34,"#a8623c",{lift:.2,rc:"#6e3a2e"});y+=.80}b.a(lathe("finial",[[0,.7],[.05,.5],[.14,.36],[.06,.24],[.18,.1],[.1,0],[0,0]],10),GOLD,0,y-.05,0,{glow:-.8})});B.light(0,1.0,-.2,"#ffb060",6,1.6);
   r.ob({x:4.4,z:3.6,r:.9,low:true});B.a(tube([[2.9,.25,3.9],[4.2,.34,3.6],[5.9,.24,3.3]],.34,.24,{n:10,m:8,ridge:.22,bump:.12}),F_BK[1]);r.ob({x:3.4,z:3.8,r:.55,low:true});r.ob({x:5.4,z:3.4,r:.55,low:true});
   r.paint.push(P=>{for(const[R,a]of[[2.5,.55],[3.2,.46],[3.9,.38],[4.6,.30]])P.ring(0,-2,R,.10,a,{gap:.25});for(const[x,z]of[[-8.6,-4.8],[8.8,-4.6],[-10.6,2.8],[10.6,3.4]])P.wash(x,z,2.2,1.6,IK2,.30)})}},
 {id:"fords",name:"The Fire Fords",sub:"Step on the dark stones, and do not stop to think",size:[31,22],build(B,r){
   const ch=(x0,x1)=>{const p=[],n=7;for(let i=0;i<=n;i++){const t=i/n;p.push([lerp(x0,x1,t),-1.4-.9*sin(t*PI)-.25+vn(t*5,x0)*.4])}for(let i=n;i>=0;i--){const t=i/n;p.push([lerp(x0,x1,t),-1.4+.9*sin(t*PI)+.25+vn(t*5,x0+9)*.4])}return p};
   for(const[a,b]of[[-12.2,-5.4],[-2.6,2.6],[5.4,12.2]]){r.holes.push(ch(a,b));r.ob({x:(a+b)/2,z:-1.3,hw:(b-a)/2-.5,hd:.75,low:true,void:1});B.light((a+b)/2,-.3,-.6,"#ff6a20",6.5,2.4,.25);B.halo((a+b)/2,-.8,-1.3,5,"#ff5a1c",.20);B.flame(lerp(a,b,.35),-2.1,-1.3,1.4,"#ff7426",1.2)}
   r.ob({x:-9.6,z:4.0,r:.85});crag(B,-9.6,-.2,4.0,1.4,2.0,F_CR[0],{led:4});r.ob({x:9.8,z:3.6,r:.85});crag(B,9.8,-.2,3.6,1.5,2.2,F_CR[2],{led:4});r.ob({x:0,z:3.8,r:1.15,low:true});B.a(rb(2.0,.34,1.5,.12),F_RK[2],0,.17,3.8);censer(B,null,0,3.8,.62,{y:.32,c:"#5a4a4c",lr:5});burntTree(B,r,-10.8,-6.6,.75,2.4);
   r.paint.push(P=>{for(const x of[-4,4])for(let i=0;i<4;i++){const X=x+(i%2?.35:-.35),Z=-4+i*1.7;P.wash(X,Z,.95,.62,IK2,.55,{n:7});P.enso(X,Z,.92,.15,.75,{sq:.68})}})}},
 {id:"well",name:"The Well With No Bottom",sub:"The bucket came back on fire",size:[28,21],build(B,r){
   r.ob({x:0,z:-1.6,r:1.75});for(let j=0;j<3;j++)for(let i=0;i<13;i++){const a=(i+j*.5)/13*TAU;B.a(rb(.78,.34,.46,.1),pick(B.rnd,F_RK),cos(a)*1.45,.18+j*.32,-1.6+sin(a)*1.4,{r:[0,PI/2-a,0]})}B.a(disc(20),"#ff6a1c",0,.42,-1.6,{s:1.25,glow:1.0,ink:false,j:0});B.a(disc(20),"#160a10",0,.66,-1.62,{s:[1.25,1,.4],ink:false,j:0});
   for(const k of[-1,1])B.a(tube([[k*1.75,0,-1.7],[k*1.5,1.4,-1.7],[k*1.42,2.5,-1.7]],.12,.09,{n:6,m:7}),"#6a4838");B.a(cyl(.16,.16,3.1,9),"#8a6048",0,2.4,-1.7,{r:[0,0,PI/2]});for(let i=0;i<5;i++)B.a(tor(.18,.04,5,12),"#c8a468",-.2+i*.1,2.4,-1.7,{r:[0,PI/2,0]});B.a(tube([[1.6,2.4,-1.7],[1.9,2.4,-1.7],[1.9,2.0,-1.7],[2.2,2.0,-1.7]],.05,.05,{n:8,m:5}),"#4a3a3c");B.a(cyl(.022,.022,1.2,4),"#c8a468",0,1.75,-1.55);B.a(cyl(.26,.2,.4,10),"#8a6048",0,1.05,-1.55);B.flame(0,1.15,-1.5,.7,"#ff8a34",2);B.light(0,2.0,-.2,"#ff7a2c",8.5,2.5);B.halo(0,1.0,-1.4,4,"#ff6a24",.24);
   let k=0;for(const[x,z]of[[-7.8,-4.4],[7.8,-4.4],[-8.8,3.2],[8.8,3.2]]){r.ob({x,z,r:1.15,low:true});jar(B,x-.35,0,z,1.1,["#5f6e74","#8a5a34","#5c4a3c","#5f6e74"][k],"#d8c090");jar(B,x+.6,0,z+.25,.8,["#8a5a34","#5f6e74"][k%2],RED[0]);jar(B,x+.2,0,z-.65,.75,"#5c4a3c","#d8c090");k++}
   r.paint.push(P=>{P.enso(0,-1.6,3.4,.60,.50);for(let i=0;i<9;i++){const a=i/9*TAU+.2;P.crack(cos(a)*2.0,-1.6+sin(a)*1.8,a,1.1+P.rnd()*1.2,.10,.78,1,i%3?.3:.75)}})}}
];
LAY[1].rest={id:"rest",name:"The Shade Kitchen",sub:"One awning, one pot, no breeze at all",size:[24,18],build(B,r){
  soupPot(B,r,0,-1.2,1.05,{soup:"#d8703c"});foodTable(B,r,4.6,-2.8,-.28);luggage(B,r,-3.9,-4.4,.2,.95);mat(B,-3.7,1.4,1.4,2.4,.6,["#5a6a8c","#e0c08c","#a8443a"]);mat(B,3.7,1.7,1.4,2.4,-.6,["#a8443a","#e0c08c","#46587c"]);
  /* cloth awning on four poles */B.g(-7.6,0,-2.2,.25,1,b=>{for(const i of[-1,1])for(const j of[-1,1])b.a(cyl(.07,.08,j<0?2.7:2.1,6),"#7a5440",i*1.8,(j<0?2.7:2.1)/2,j*1.3);for(let i=0;i<7;i++)b.sway(.02,0,2.4,-1.3,b=>b.a(rb(.58,.05,2.9,.02),i%2?"#e0c08c":"#5a6a8c",-1.74+i*.58,2.32-.10*sin(i/6*PI),0,{r:[.22,0,0],j:.05,grad:.05}))});r.ob({x:-7.6,z:-2.2,r:1.5,low:true});crate(B,-7.6,0,-2.4,.9,.2);sack(B,-8.5,0,-1.7,.9);jar(B,-6.7,0,-2.0,.9,"#5f6e74","#d8c090");
  washing(B,[5.2,2.6,-6.8],[10.2,2.6,-5.4],[["robe","#5a7a80","#d8c498"],["towel","#d8c498","#a8443a"],["robe","#d0a050","#7a3a2c"]]);for(const[x,z]of[[5.2,-6.8],[10.2,-5.4]]){B.a(cyl(.07,.09,2.8,6),"#7a5440",x,1.35,z);r.ob({x,z,r:.35})}lampPole(B,r,9.2,2.8,2.5,-1,"#ff9a4a");r.paint.push(P=>{P.wash(0,-.6,5.4,3.6,PIG.och,.34);P.enso(0,-1.0,3.2,.34,.34)})}};
LAY[1].shop={id:"shop",name:"The Old White Turtle, Lightly Baked",sub:"He found the only warm spring on the mountain",size:[24,18],exits:[-.25,0,.25],rim:0,noSide:true,floor:shellFloor,
  kit:{sheet:{mode:0,y:-1.05,a:"#1c3a40",b:"#4f8a80",c:"#ffe4c0",river:[0,9,.10,0]},voidC:"#24302e",cliff:"#8a7a60"},build(B,r){const q=B.rnd;
  r.rug=["#46587c","#e0a850","#7a3038"];turtle(B,r,{skin:"#c4b494",dark:"#988c70"});stall(B,r,1.7,-2.9,["#c8683c","#ecd8a8"]);lampPole(B,r,8.6,1.6,2.4,-1,"#ff9a4a");for(const s of[-1,1])for(let i=0;i<4;i++){const x=s*(r.w/2+4.2+q()*2),z=-7+i*4.6;q()<.6?crag(B,x,-2.0,z,2.0,2.6+q()*1.6,pick(q,F_CR)):burntTree(B,null,x,z,.9,3,{y:-1});B.smoke(s*(r.w/2+2),-.8,z+1,2.2,3,"#e8d8c8",.22)}for(let i=0;i<5;i++)B.smoke((i-2)*5,-.8,r.d/2+1.8,2,2.4,"#e8d8c8",.2)}};
LAY[1].event={id:"event",name:"The Folded Leaf",sub:"One green thing left, and it is watching you",size:[25,19],build(B,r){
  r.ob({x:0,z:-2.9,r:1.9});for(let i=0;i<8;i++){const a=i/8*TAU;B.a(rock(i),F_RK[i%4],cos(a)*1.5,.2,-2.9+sin(a)*1.3,{s:[.62,.46,.55]})}B.a(sph(14,8),"#5a7a48",0,.05,-2.9,{s:[1.5,.62,1.3]});for(const[ry,l,w,bd,c,y]of[[PI,4.4,1.45,1.12,"#3f9460",.55],[PI-.95,3.9,1.2,1.3,"#57a86c",.5],[PI+.95,3.9,1.2,1.3,"#4c9c62",.5],[PI-1.9,3.1,.95,1.45,"#74b878",.45],[PI+1.9,3.1,.95,1.45,"#66ae70",.45],[.1,1.7,.62,1.2,"#a4d488",.5]])leafFan(B,sin(ry)*.3,y,-2.8+cos(ry)*.3,l,w,ry,bd,c);
  B.light(0,3.0,-.6,"#e4f4d0",8.5,1.7,.08);for(let i=0;i<9;i++)B.a(sph(5,4),"#c8f4ff",(B.rnd()-.5)*2.6,.5+B.rnd()*2.4,-1.4+B.rnd()*.5,{s:[.03,.07,.03],glow:1.5,ink:false});for(let i=0;i<26;i++){const a=B.rnd()*TAU,e=1.9+B.rnd()*1.7;B.i("tuft",cos(a)*e,0,-2.9+sin(a)*e*.8,{s:1+B.rnd()*.8,c:pick(B.rnd,["#5a9a50","#7ab060","#4a8a58"])})}
  for(const[x,z,k]of[[-8.4,-3.6,0],[8.6,-3.4,2]]){r.ob({x,z,r:.95});crag(B,x,-.2,z,1.7,2.5,F_CR[k],{led:4})}
  r.paint.push(P=>{P.wash(0,-2.4,3.9,2.7,PIG.mal,.42,{n:12});P.wash(.4,-1.5,2.4,1.5,[62,98,78],.34);P.spat(0,-2,26,5,.6,[52,84,66]);P.enso(0,-2.5,5.0,.30,.32)})}};
LAY[1].boss={id:"boss",name:"The Threshing Ring",sub:"He married a warm hill and kept the yoke",size:[33,24],noFar:true,fl:{pv:.40},build(B,r){const q=B.rnd,W=r.w/2,D=r.d/2;
  cutCorners(r,[.7,.7,2.4,.7],[[4.6,4.4],[4.6,4.4],[4.6,3.8],[4.6,3.8]],.5);for(const s of[-1,1]){const x=s*r.w*.15;maw(B,x,-D-1.6,1.06,{horns:1});for(const e of[s*r.w*.3+s*3.1,s*2.75])crag(B,e,-.6,-D-1.5,1.1,2.4,F_CR[1],{lean:.2});crag(B,s*(W+.4),-1.6,-D-.8,3.0,5,F_CR[0]);maw(B,s*(W-1.2),-D+1.4,.8,{y:-.5,ry:s*-.5,light:0})}
  for(let x=-W-6;x<=W+6;x+=3.6)crag(B,x,-2.6,-D-5.8-q()*2.4,2.6+q(),3.4+q()*2,pick(q,F_CR));for(const s of[-1,1])for(let i=0;i<2;i++)burntTree(B,null,s*(W-1.2-i*1.7),D-1.2-i*.1+.6*i,.7,1.7,{y:-.7,fl:0});
  for(const[x,z]of[[-10.2,-4],[10.2,-4],[-10.2,5],[10.2,5]])hornFire(B,r,x,z,1);
  r.paint.push(P=>{const z0=.4;P.wash(0,z0,8.6,8.0,PIG.och,.22,{n:9});/* the roller went round and round: ruts in one long dry spiral */for(const of of[0,.42]){const p=[];for(let i=0;i<=300;i++){const a=i/300*TAU*3.6,R=2.2+i/300*6.6+of;p.push([cos(a)*R,z0+sin(a)*R])}for(let i=0;i<300;i+=34)P.stroke(p.slice(i,i+38),.24,.34,{c:[120,96,70],dry:.8,h:7,tip:.6})}
    for(let i=0;i<260;i++){const a=P.rnd()*TAU,e=2+P.rnd()*7,x=cos(a)*e,z=z0+sin(a)*e,b=a+PI/2+(P.rnd()-.5)*.9,l=.12+P.rnd()*.22;P.brush([[x-cos(b)*l,z-sin(b)*l],[x,z],[x+cos(b)*l,z+sin(b)*l]],.035,PIG.och,.65)}
    P.enso(0,z0,9.6,1.05,.70,{sq:1,a:.6});for(const k of[-1,1])P.stroke(P.spl([[k*.7,z0+1.7],[k*2.0,z0+1.6],[k*3.0,z0+.6],[k*3.3,z0-.8],[k*2.5,z0-2.2]],30),.95,.50,{dry:.7,tip:.10,head:1,c:IK2});P.stroke(P.spl([[-.95,z0+1.3],[-.7,z0+2.6],[0,z0+3.3],[.7,z0+2.6],[.95,z0+1.3]],20),.30,.46,{dry:.7,c:IK2});for(let i=0;i<9;i++){const a=i/9*TAU+.3;P.crack(cos(a)*10,z0+sin(a)*9.3,a,1.6+P.rnd()*2,.13,.8,1,i%2?.75:.3)}P.spat(6,6,26,5,.6)})}};

/* ================================================================ region 2: the False Thunderclap Temple, a counterfeit paradise over a sea of clouds */
const T_GD=["#c8ac74","#b89c68","#d4bc88"],T_LQ=["#8c2c26","#742420","#a43a2c"],T_MUD=["#5c4436","#4c382e","#6c5240"],T_ST=["#7c868c","#6c767e","#8a9294"],BONE="#c4b492",T_RF="#c88c34",T_RC="#7a3226";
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
const T_floor=(P,r,o={})=>{const q=P.rnd,W=r.w/2,D=r.d/2,sd=r.sd%2?1:-1;P.base();
  for(const[x,z,a,b,al]of[[-sd*W*.75,-D*.6,6,3.0,.26],[sd*W*.85,D*.5,5,3.2,.24],[sd*W*.1,-D*.95,7,1.6,.18]])P.wash(x,z,a,b,PIG.gold,al,{a:(q()-.5)*.3});P.wash((q()-.5)*W*.8,(q()-.3)*D*.7,5,1.5,[150,142,136],.15,{a:(q()-.5)*.3});
  /* ruled lines of a grand court, begun with care and soon given up */
  const vis=(x,z)=>fbm(x*.13+r.sd,z*.13+9,2);for(let x=-Math.ceil(W/2.6)*2.6;x<=W;x+=2.6){let p=[];for(let z=-D;z<=D;z+=.5){if(vis(x,z)>.53)p.push([x,z]);else{if(p.length>3)P.broken(p,.06,.42,{l0:8,l1:14,gap:.3});p=[]}}if(p.length>3)P.broken(p,.06,.42,{l0:8,l1:14,gap:.3})}for(let z=-Math.ceil(D/1.9)*1.9;z<=D;z+=1.9){let p=[];for(let x=-W;x<=W;x+=.5){if(vis(x,z)>.53)p.push([x,z]);else{if(p.length>3)P.broken(p,.06,.42,{l0:8,l1:14,gap:.3});p=[]}}if(p.length>3)P.broken(p,.06,.42,{l0:8,l1:14,gap:.3})}
  /* gold leaf come loose */for(let i=0;i<110;i++){const x=(q()*2-1)*W,z=(q()*2-1)*D;if(fbm(x*.26,z*.26,r.sd+8)<.54)continue;const a=q()*TAU,l=.05+q()*.12;P.path([0,1.7,3.1,4.6].map((k,j)=>[x+cos(a+k)*l*(j%2?.6:1.2),z+sin(a+k)*l*(j%2?.6:1.2)]));P.c.fillStyle=css(PIG.gold,.35+q()*.5);P.c.fill()}
  for(const s of[-1,1])P.cloud(s*W*.62,D*.45*s,1.5,.30);P.sweep(2,.14,[150,140,128],{w:1.2});
  if(o.rim!==0){const m=.9;for(const[a,b]of[[[-W+m,-D+m],[W-m,-D+m]],[[W-m,-D+m],[W-m,D-m]],[[W-m,D-m],[-W+m,D-m]],[[-W+m,D-m],[-W+m,-D+m]]])for(const[k,w,al]of[[0,.10,.5],[.32,.045,.4]]){const p=[],n=30,dx=a[1]===b[1]?0:-Math.sign(a[0])*k,dz=a[1]===b[1]?-Math.sign(a[1])*k:0;for(let i=0;i<=n;i++)p.push([lerp(a[0],b[0],i/n)+dx,lerp(a[1],b[1],i/n)+dz]);P.broken(p,w,al,{l0:10,l1:18,gap:.35})}}};
KIT[2]={drop:2.4,cliff:"#8c7c6c",voidC:"#efe2c6",voidR:[.8,2.2],wind:.8,hot:"#ff8a3c",wet:"#8a7a5c",pig:"#c9a75a",line:.32,
  sheet:{mode:2,y:-1.9,a:"#3a3532",b:"#b9ae9c",c:"#c79a3a",river:[0,0,0,0]},
  mood:{bg:"#f0e5cc",fogNear:27,fogFar:43,sky:"#fffdf6",ground:"#958a80",hemi:.62,sun:"#fff0d0",sunI:1.15,sunDir:[-.80,.92,.30],vig:.42,bloom:.5},
  floor:(P,r,d)=>T_floor(P,r,d.fl||{}),
  motes:()=>[{kind:0,n:26,size:.062,c1:"#c79a3a",c2:"#dcb868",low:-2}],
  dress(B,r,def){const q=B.rnd,W=r.w/2,D=r.d/2,O=r.outline,ex=(x,k=2.9)=>r.exits.some(e=>abs(e.x-x)<k);
    if(def.rim!==0)along(O,()=>1.55,(x,z,a)=>{if(z<-D-1.2&&ex(x,1.6))return;B.g(x,0,z,a,1,b=>b.a(rb(1.58,.24,.50,.06),pick(q,T_ST),0,-.05,0))});
    for(const h of r.holes)along(h,()=>1.0,(x,z,a)=>B.g(x,0,z,a,1,b=>b.a(rb(1.04,.26,.34,.05),T_ST[0],0,.04,0)));
    if(!def.noSide)for(const s of[-1,1])balustrade(B,[s*(W+.42),-D-.6],[s*(W+.42),D-1.1],pick(q,["#9c3428","#a03c2c"]),"#c79a3a",{gap:.16});
    if(!def.noFar){const xs=r.exits.map(e=>e.x).sort((a,b)=>a-b);for(let i=0;i<2;i++){const x=(xs[i]+xs[i+1])/2,w=xs[i+1]-xs[i]-5.6;if(w>1.4&&(r.sd+i)%2)hall(B,x,-.3,-D-2.2,0,min(4.4,w),2.2,2.0,{lit:0,c:T_RF,post:T_LQ[2],wall:"#e6dcc6",base:"#a09a90",rh:1.05,ro:{rc:T_RC,gl:-.35,lift:.5}});else balustrade(B,[xs[i]+2.5,-D-.9],[xs[i+1]-2.5,-D-.9])}
      for(const s of[-1,1]){const x=s*(max(...xs)+2.7);if(W+.6-abs(x)>1)balustrade(B,[x,-D-1],[s*(W+.4),-D-1])}
      B.range((q()-.5)*8,-D-1.8,r.w+22,7.4);B.flat(5,(q()-.5)*r.w*.5,-D-3.0,3.0,{al:.75});B.flat(0,W+.6,-D-1.8,3.8)}
    if(!def.noSide)for(const s of[-1,1]){B.range(s*(W+9),-D*.25,16,5.6,{al:.8,f:s<0});B.flat(q()<.5?0:1,s*(W+3.0),-D*.1+q()*3,3.8);B.flat(5,s*(W+5.0),D*.55,3.0,{al:.7});for(let i=0;i<3;i++)B.scroll(s*(W+3.2+q()*2),-1.0,-D*.7+i*D*.7+q()*2,5.6+q()*2,"#b8ab98",.85)}
    for(let i=0;i<4;i++)B.scroll((i-1.5)*r.w*.32+q()*2,-.8,D+2.4+q(),6+q()*2,"#b8ab98",.8);
    const free=(x,z)=>inside(O,x,z)&&!r.obstacles.some(o=>o.r?hyp(o.x-x,o.z-z)<o.r+.3:abs(o.x-x)<o.hw+.3&&abs(o.z-z)<o.hd+.3)&&!r.exits.some(e=>hyp(e.x-x,e.z-z)<2.1);
    for(let i=0;i<14;i++){const s=q()<.5?-1:1,x=q()<.6?s*(W-.2-q()*1.8):(q()-.5)*r.w,z=abs(x)>W-2?(q()-.5)*r.d:s*(D-q()*1.2);if(free(x,z))B.i("flake",x,.01,z,{s:.8+q()*.8,c:pick(q,T_GD)})}
    for(let i=0;i<6;i++){const s=i%2?1:-1;B.mist(s*(W+5+q()*4),-1.2,(q()-.5)*r.d*1.2,11+q()*4,4.5,"#f0e5cc",.7)}for(let i=0;i<3;i++)B.scroll((i-1)*r.w*.36+q()*2,.4+q()*.4,-D-4.2-q(),7+q()*2,"#c8b894",.7)}};
/* temple gate: lacquer posts, bracket beam, golden roof, two studded leaves */
GATE[2]={shape:[[-1.25,0],[-1.25,2.85],[1.25,2.85],[1.25,0]],door(part,g){part(b=>{for(const k of[-1,1]){b.a(cyl(.27,.31,3.3,11),T_LQ[2],k*1.62,1.7,.1,{grad:.4});b.a(lathe("pbase",[[0,.34],[.36,.34],[.46,.22],[.42,.08],[.5,0],[0,0]],12),T_ST[2],k*1.62,0,.1);b.a(tor(.29,.05,5,14),GOLD,k*1.62,2.85,.1,{r:[PI/2,0,0],glow:-.8});b.a(tor(.31,.05,5,14),GOLD,k*1.62,.55,.1,{r:[PI/2,0,0],glow:-.8});b.a(rb(.7,2.9,.34,.05),T_LQ[0],k*2.2,1.45,-.1,{grad:.4});b.a(rb(.42,1.6,.06,.02),GOLD,k*2.2,1.6,.09,{glow:-.75,ink:false});peel(b,k*2.2,.62,.1,.2,{s:[.24,.3,.06]});for(let i=0;i<3;i++)b.a(rb(.3-.05*i,.16,.34+.12*i,.04),i%2?GOLD:"#4f606c",k*1.62,3.3+i*.13,.14,{glow:i%2?-.7:0})}
      b.a(rb(4.4,.34,.44,.06),T_LQ[2],0,3.05,.06);b.a(rb(3.0,.10,.06,.02),GOLD,0,3.05,.30,{glow:-.8,ink:false});for(let i=0;i<5;i++)b.a(sph(7,5),"#4a90a0",-1.2+i*.6,3.05,.32,{s:.07,glow:.3,ink:false});roof(b,0,3.55,-.45,0,2.85,.92,2.2,.72,T_RF,{lift:.46,rc:T_RC,gl:-.35,pearl:GOLD2});b.a(rb(3.1,.14,1.5,.05),T_ST[0],0,.02,.8);for(const k of[-1,1])lampion(b,k*2.25,3.05,.62,.66,"#ffa040",{light:k>0,r:4.6,p:1.0})});g.fix=g.doors.pop();
    for(const k of[-1,1])part(b=>{b.a(rb(1.22,2.8,.14,.03),T_LQ[2],-k*.61,1.42,0,{grad:.3});for(let i=0;i<3;i++)for(let j=0;j<5;j++)b.a(sph(7,5),GOLD,-k*(.24+i*.36),.45+j*.5,.1,{s:.08,glow:-.9});b.a(tor(.16,.04,5,12),GOLD2,-k*1.04,1.3,.17,{glow:-.9});b.a(rb(1.2,.12,.05,.02),GOLD,-k*.61,.14,.08,{glow:-.8,ink:false})},k*1.22)},
  move(g,k){g.doors[0].rotation.y=k*1.95;g.doors[1].rotation.y=-k*1.95}};
const runner=(P,x0,x1,z0,z1,c=PIG.gold)=>{P.washP([[x0,z0],[x1,z0],[x1+.05,(z0+z1)/2],[x1,z1],[x0,z1],[x0-.05,(z0+z1)/2]],c,.32,{n:7,amp:.10});for(const[x,w,a]of[[x0,.16,.75],[x1,.16,.75],[x0+.26,.05,.5],[x1-.26,.05,.5]])P.stroke(Array.from({length:22},(_,i)=>[x+(vn(i*.6,x*9)-.5)*.06,lerp(z0,z1,i/21)]),w,a,{dry:.7,h:w>.1?9:5})};
LAY[2]=[
 {id:"smiles",name:"The Hall of Five Hundred Smiles",sub:"None of them reach the eyes",size:[31,21],build(B,r){
   for(const s of[-1,1]){arhat(B,r,s*9.8,-5.2,s*-.75,1.05,{v:s>0?1:2});arhat(B,r,s*10.8,-.2,s*-1.2,1.05,{v:s>0?3:0});arhat(B,r,s*10.2,4.6,s*-1.75,1.0,{v:s>0?2:1})}censer(B,r,0,-2.8,1.3,{c:"#c88e34",e:GOLD2,smoke:"#e0c8b0"});for(const s of[-1,1]){r.ob({x:s*4.4,z:-4.4,r:.5,low:true});B.a(candG(),GOLD,s*4.4,0,-4.4,{glow:-.8});B.a(cyl(.08,.08,.5,8),"#b8402c",s*4.4,1.1,-4.4);B.flame(s*4.4,1.35,-4.4,.35,"#ffb050",2);B.light(s*4.4,1.7,-4,"#ffb060",5.5,1.4)}
   r.paint.push(P=>{runner(P,-1.6,1.6,-.4,9.2);P.enso(0,-2.8,3.1,.42,.46);P.lotus(0,-2.8,2.4,PIG.gold,.32);for(let i=0;i<3;i++)P.cloud(0,2.2+i*2.4,.62,.45)})}},
 {id:"cymbals",name:"The Cymbal Court",sub:"Do not stand between them",size:[30,22],build(B,r){
   cymbal(B,-4.6,.26,-2.4,2.5,.08,.4,.05,{wear:1});r.ob({x:-4.6,z:-2.4,r:2.25,low:true});
   /* the twin stands in a frame, waiting */r.ob({x:4.9,z:-3.2,hw:2.45,hd:.75});B.g(4.9,0,-3.2,0,1,b=>{for(const k of[-1,1]){b.a(cyl(.13,.16,3.9,8),T_LQ[2],k*2.2,1.95,0);b.a(sph(8,6),GOLD,k*2.2,3.98,0,{s:.2,glow:-.8});b.a(rb(.4,.24,1.5,.06),T_LQ[1],k*2.2,.12,0)}b.a(rb(4.9,.22,.24,.05),T_LQ[0],0,3.6,0);b.a(cyl(.03,.03,1.0,5),"#c8a468",-.5,3.0,.05);b.a(cyl(.03,.03,1.0,5),"#c8a468",.5,3.0,.05)});cymbal(B,4.9,1.95,-3.05,1.8,PI/2-.22,0,0,{wear:1});B.light(4.9,2.6,-.6,"#ffb868",7,.8);
   drum(B,r,-10.4,3.8,1.0,.9);drum(B,r,10.6,3.6,1.0,-.9);banner(B,r,-11.2,-4.6);banner(B,r,11.4,-5.0);
   r.paint.push(P=>{for(const[x,z]of[[-4.6,-2.4],[4.9,-1.4]])for(let i=0;i<4;i++)P.ring(x,z,2.9+i*.85,.09,.48-i*.10);P.lotus(.2,3.0,1.6,PIG.gold,.30)})}},
 {id:"hand",name:"The Open Hand",sub:"It promised to hold up the world. It is mostly plaster",size:[29,22],build(B,r){
   bigHand(B,-.4,0,-2.4,.32,1.05);r.ob({x:-.4,z:-2.4,r:2.0});r.ob({x:-1.2,z:-4.8,r:1.75});r.ob({x:1.1,z:-4.6,r:1.45});r.ob({x:.4,z:.2,r:1.2,low:true});r.ob({x:2.0,z:-2.6,r:1.2});B.light(-.4,3.4,.6,"#ffc070",8.5,.85);for(let i=0;i<9;i++)B.i("flake",-.4+cos(i*2.4)*2.9,.01,-2+sin(i*2.4)*2.6,{s:1.5,c:T_GD[i%3]});
   arhat(B,r,-10.2,-4.4,.8,1,{v:3});arhat(B,r,10.4,-4.6,-.8,1,{v:1});banner(B,r,-11.4,3.6);banner(B,r,10.6,4.0);r.ob({x:6.6,z:3.0,r:.8,low:true});B.a(rock(2),T_GD[1],6.6,.15,3.0,{s:[.7,.42,.6],glow:-.7});B.a(rock(3),T_MUD[0],7.2,.12,3.4,{s:[.4,.3,.36]});
   r.paint.push(P=>{P.enso(-.4,-2.2,5.0,.60,.46);P.ring(-.4,-2.2,4.3,.07,.38);for(const[x,z]of[[-6.6,2.6],[5.8,1.4],[1.6,5.2]])P.cloud(x,z,1.1,.40)})}},
 {id:"drums",name:"The Drum Terrace",sub:"No drummer, and always a beat late",size:[30,21],build(B,r){
   r.ob({x:0,z:-3.6,hw:2.6,hd:1.75});B.a(rb(5.7,.26,3.9,.08),T_ST[1],0,.12,-3.6);B.a(rb(5.46,.07,3.66,.03),"#a87830",0,.30,-3.6,{glow:-.75});B.a(rb(5.2,.26,3.4,.08),T_LQ[1],0,.40,-3.6);for(let i=0;i<9;i++)B.a(sph(7,5),T_LQ[2],-2.3+i*.575,.38,-1.88,{s:[.25,.13,.09],ink:false});drum(B,null,0,-3.9,1.85,0,{y:.5});B.light(0,3.2,-.4,"#ffb868",8,.9);for(const k of[-1,1]){B.a(tube([[k*2.1,.5,-2.5],[k*1.9,1.3,-2.2],[k*1.3,2.0,-2.3]],.07,.09,{n:6,m:6}),"#8a6440");B.a(sph(9,7),"#c8583c",k*1.2,2.1,-2.32,{s:.24})}
   for(const s of[-1,1]){drum(B,r,s*8.2,-4.2,1.05,s*-.5);drum(B,r,s*10.0,2.8,1.05,s*-1.3);banner(B,r,s*12.2,-1.0,3.4,s>0?"#4f606c":T_LQ[2])}cymbal(B,-4.6,.12,4.0,.85,0,0,.05);cymbal(B,-5.0,.42,4.1,.8,.16,1,.1);r.ob({x:-4.8,z:4.0,r:.85,low:true});
   r.paint.push(P=>{for(let i=0;i<5;i++)P.ring(0,-3.6,4.1+i*1.45,.13-.015*i,.55-i*.09,{gap:.35})})}},
 {id:"shelves",name:"The Scripture Shelves",sub:"Ten thousand scrolls, every one of them blank",size:[31,21],build(B,r){
   for(const s of[-1,1]){shelf(B,r,s*7.4,-5.0,4.6,0);shelf(B,r,s*10.6,1.6,4.2,s*-PI/2,{h:1.5})}
   /* reading desk with one unrolled sheet and nothing on it */r.ob({x:0,z:-1.8,hw:1.6,hd:.85,low:true});B.g(0,0,-1.8,0,1,b=>{b.a(rb(3.2,.14,1.5,.04),T_LQ[2],0,.86,0);for(const i of[-1,1]){b.a(rb(.16,.86,1.2,.04),T_LQ[1],i*1.3,.43,0);b.a(tube([[i*1.6,.88,0],[i*1.82,1.0,0],[i*1.76,1.2,0]],.08,.04,{n:5,m:5}),GOLD,0,0,0,{glow:-.8})}b.a(rb(1.7,.03,.86,.01),"#f4ecd4",-.1,.95,.05,{ink:false});for(const i of[-1,1])b.a(cyl(.07,.07,.95,8),"#e8dcb8",-.1+i*.86,1.0,.05,{r:[PI/2,0,0]});b.a(tube([[1.15,.94,.2],[1.22,1.2,.1],[1.24,1.55,.0]],.03,.03,{n:5,m:5}),"#6a4430");b.a(lathe("inkpot",[[0,.16],[.14,.14],[.18,.05],[.14,0],[0,0]],9),INK,.98,.93,-.25)});lampion(B,-1.35,2.5,-1.9,.8,"#ffb050",{light:1,r:7,p:1.1});B.a(tube([[-1.9,0,-2.5],[-1.9,1.9,-2.5],[-1.35,2.55,-1.95]],.06,.045,{n:8,m:6}),T_LQ[1]);
   for(let i=0;i<34;i++){const a=i*2.4,e=2.4+B.rnd()*5.6,x=cos(a)*e*1.25,z=-1+sin(a)*e*.75;if(abs(x)>8.6||abs(z)>7)continue;B.i("scr",x,0,z,{r:[0,B.rnd()*3,0],s:1.15,c:pick(B.rnd,["#f0e6ca","#e4d6b0"])})}arhat(B,r,-3.6,-6.6,.2,.85,{v:2});arhat(B,r,3.6,-6.6,-.2,.85,{v:0});
   r.paint.push(P=>{for(let i=0;i<7;i++){const x=(P.rnd()-.5)*18,z=-2.4+P.rnd()*8.4,a=(P.rnd()-.5)*1.2,l=1.9+P.rnd()*1.8,ca=cos(a),sa=sin(a),A=(u,v)=>[x+ca*u-sa*v,z+sa*u+ca*v];P.washP([A(-l,-.42),A(l,-.42),A(l,.42),A(-l,.42)],[250,246,234],.85,{n:5,amp:.04,rim:0});for(const v of[-.42,.42])P.stroke([-1,-.5,0,.5,1].map(t=>A(t*l,v)),.08,.75,{h:6});for(const u of[-l,l])P.stroke([A(u,-.5),A(u,0),A(u,.5)],.17,.85,{h:8,dry:.3});for(const v of[-.2,0,.2])P.broken(Array.from({length:12},(_,k)=>A(lerp(-l*.86,l*.86,k/11),v)),.028,.35)}})}}
];
LAY[2].rest={id:"rest",name:"The Gate Cook's Yard",sub:"All that incense was only ever lunch",size:[24,18],build(B,r){
  soupPot(B,r,0,-1.2,1.05,{steam:"#f0dcc8",soup:"#c8b46a"});foodTable(B,r,4.6,-2.8,-.28);luggage(B,r,-4.4,-3.6,.3,.95);mat(B,-3.7,1.4,1.4,2.4,.6,["#46607c","#e4d6b0","#a43a2c"]);mat(B,3.7,1.7,1.4,2.4,-.6,["#a43a2c","#e4d6b0","#3f6a68"]);
  washing(B,[-9.8,2.7,-4.4],[-6.0,2.7,-6.8],[["robe","#d8963c","#7a3a2c"],["pants","#6a4a70","#d8b060"],["socks","#d8d0bc"]]);for(const[x,z]of[[-9.8,-4.4],[-6.0,-6.8]]){B.a(cyl(.07,.09,2.8,6),T_LQ[1],x,1.35,z);r.ob({x,z,r:.35})}arhat(B,r,9.6,-5.0,-.7,.9,{v:1});/* somebody put an apron on him */B.g(9.6,0,-5.0,-.7,.9,b=>b.a(rb(.9,.75,.05,.02),"#e4dcc8",0,1.1,.74,{r:[-.12,0,0]}));r.ob({x:-9.4,z:2.8,r:1,low:true});crate(B,-9.4,0,2.8,1,.2);basket(B,-9.4,1,2.8,.7,"#a88450",["#f0a078"]);jar(B,-10.4,0,3.8,.8,"#5a6a72");lampPole(B,r,9.2,3.0,2.5,-1,"#ffa850");
  r.paint.push(P=>{P.wash(0,-.6,5.2,3.6,PIG.gold,.30);P.enso(0,-1.0,3.2,.34,.34)})}};
LAY[2].shop={id:"shop",name:"The Old White Turtle, Afloat",sub:"He says a cloud is only slow water",size:[24,18],exits:[-.25,0,.25],rim:0,noSide:true,floor:shellFloor,build(B,r){const q=B.rnd;
  r.rug=["#7a2c2c","#e0b458","#46607c"];turtle(B,r,{skin:"#cdbfa4",dark:"#a08c74"});stall(B,r,1.7,-2.9,["#a43a2c","#f0dcae"]);lampPole(B,r,8.6,1.6,2.4,-1,"#ffa850");for(let i=0;i<20;i++){const a=i/20*TAU,x=cos(a)*(r.w/2+3.4+q()*1.6),z=sin(a)*(r.d/2+3.0+q()*1.2);B.i("puff",x,-2.3+q()*.5,z,{s:1.3+q()*.8,r:[0,(q()-.5)*.8,0],c:pick(q,["#f0c8a8","#e4b498","#fad8b4"])})}}};
LAY[2].event={id:"event",name:"The Face Under the Gold",sub:"It has been smiling for a very long time",size:[25,19],build(B,r){
  falseFace(B,0,.75,-3.3,1.75,-.72,{half:1});r.ob({x:0,z:-3.4,r:2.6});r.ob({x:-1.6,z:-3.9,r:1.9});r.ob({x:1.6,z:-3.9,r:1.9});B.light(.2,4.2,.8,"#ffb868",9,.8);for(let i=0;i<14;i++){const a=PI*.05+i/13*PI*.9;B.i("flake",cos(a)*(2.8+B.rnd()),.01,-3+sin(a)*(2.7+B.rnd()),{s:1.5+B.rnd(),c:T_GD[i%3]})}for(let i=0;i<5;i++)B.a(rock(i),pick(B.rnd,T_MUD),1.6+i*.42,.1,-.9+cos(i*2)*.35,{s:.22+B.rnd()*.16});
  for(const s of[-1,1]){r.ob({x:s*5.4,z:-1.2,r:.55,low:true});B.a(candG(),GOLD,s*5.4,0,-1.2,{glow:-.8});B.a(cyl(.08,.08,.5,8),"#b8402c",s*5.4,1.1,-1.2);B.flame(s*5.4,1.35,-1.2,.35,"#ffb050",2);B.halo(s*5.4,1.5,-1.2,1.8,"#ffb050",.2)}arhat(B,r,-9.4,-3.8,.9,.95,{v:3});arhat(B,r,9.4,-3.8,-.9,.95,{v:2});
  r.paint.push(P=>{P.enso(0,-3,4.6,.50,.50);P.ring(0,-3,5.7,.08,.42);for(let i=0;i<7;i++){const a=PI*.14+i/6*PI*.72;P.crack(cos(a)*3.0,-3+sin(a)*2.9,a,1+P.rnd()*1.6,.09,.7,1)}})}};
LAY[2].boss={id:"boss",name:"The Counterfeit Throne",sub:"Everything here is gold, down to the first scratch",size:[34,24],noFar:true,noSide:true,exits:[-.33,0,.33],fl:{rim:0},build(B,r){const q=B.rnd,W=r.w/2,D=r.d/2;
  cutCorners(r,[.7,.7,2.4,.7],[[4.6,4.4],[4.6,4.4],[4.6,3.8],[4.6,3.8]],.2);
  /* two faces of the same lie, leaning on the far edge between the gates */
  falseFace(B,-5.6,1.0,-D-2.3,1.22,-.80,{});falseFace(B,5.6,1.0,-D-2.3,1.22,-.80,{half:1});for(const s of[-1,1])B.light(s*5.6,3.0,-D+1.4,"#ffb868",8,.8);
  /* his hands hold the terrace up, or so we are told: fingers over both rims */
  for(const s of[-1,1]){for(let i=0;i<4;i++){const z=-4.4+i*3.1,l=[1.0,1.18,1.12,.9][i],bone=s>0&&i===2;r.ob({x:s*(W-.55),z,r:.95});const g=T_GD[i%3],G={glow:-.75,grad:.2},tip=[s*(W-1.1*l),.42,z+.1];if(bone){B.a(tube([[s*(W+4.4),-5,z],[s*(W+3.0),-.8,z],[s*(W+1.8),1.15,z]],1.0,.74,{n:10,m:11}),g,0,0,0,G);B.a(rock(2),T_MUD[0],s*(W+1.6),1.22,z,{s:[.42,.70,.72],ink:false});B.a(tube([[s*(W+1.6),1.25,z],[s*(W+.4),1.3,z+.05],[s*(W-.5),.75,z+.1],tip],.24,.15,{n:9,m:7}),BONE);for(const t of[.5,1.5])B.a(sph(8,6),BONE,s*(W+t-.4),t>1?1.32:1.12,z+.05,{s:.29})}else{B.a(tube([[s*(W+4.4),-5,z],[s*(W+3.0),-.8,z],[s*(W+1.5),1.25,z],[s*(W-.2),1.2,z+.05],tip],1.05,.52,{n:17,m:12}),g,0,0,0,G);B.a(sph(11,8),g,tip[0],tip[1],tip[2],{s:.53,...G});B.a(sph(10,6),GOLD2,s*(W-.95*l),.80,z+.1,{s:[.42,.16,.32],r:[0,0,s*.55],glow:-.7,ink:false});B.a(tor(.80,.06,5,18),T_MUD[1],s*(W+1.0),1.12,z,{r:[0,PI/2,0],s:[1,1,1],ink:false});if(i%2)peel(B,s*(W+.4),1.86,z+.3,.36,{s:[.5,.2,.4]})}}
    for(let i=0;i<5;i++)B.i("puff",s*(W+5.0+q()*2),-2.6+q()*.6,-6+i*3.6,{s:1.6+q()*.7,r:[0,q(),0],c:pick(q,["#f0c8a8","#e4b498"])});for(const f of[-1,1]){const x=s*(W-4.9),z=f>0?5.4:-4.8;r.ob({x,z,r:.7});B.a(lathe("tall",[[0,1.5],[.46,1.5],[.5,1.38],[.22,1.2],[.16,.7],[.3,.5],[.2,.34],[.56,.1],[.56,0],[0,0]],14),T_GD[0],x,0,z,{glow:-.8});for(let i=0;i<5;i++)B.a(rock(i),"#ff8a34",x+cos(i*2.4)*.22,1.52,z+sin(i*2.4)*.22,{s:.12,glow:1.6,ink:false});B.flame(x,1.5,z,.85,"#ffa03c",2);B.light(x,2.4,z+.3,"#ffa850",7,1.6,.22);B.halo(x,2,z,2.8,"#ffa040",.22)}}
  for(let i=0;i<4;i++)roof(B,(i-1.5)*9,-2.6,-D-9-q()*3,(q()-.5)*.3,3,2,1.6,1.6,T_RF,{rc:T_RC,gl:-.3});
  r.paint.push(P=>{const z0=.4;P.wash(0,z0,7.6,7.0,[222,150,92],.13,{n:10});P.enso(0,z0,9.4,.90,.56,{sq:1,a:1.2});for(const R of[8.6,6.2,3.2])P.ring(0,z0,R,.09,.46);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,x=cos(a)*4.7,z=z0+sin(a)*4.7;P.wash(x,z,.8,.8,PIG.gold,.34,{n:6});P.enso(x,z,.84,.13,.62);P.ring(x,z,.32,.05,.5)}for(let i=0;i<10;i++){const a=i/10*TAU;P.cloud(cos(a)*7.4,z0+sin(a)*7.4,.72,.38)}P.lotus(0,z0,2.75,PIG.gold,.40)})}};

/* ================================================================ the camp at the foot of Five Elements Mountain, dusk */
/* the mountain that fell on a monkey: five worn fingers in one painting, evening sun behind them. R ink, G mineral wash, B cinnabar, A cover. 14 x 7 units, foot of the picture at y -3 */
let _peak,_peakM;const PK_N=`vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}float sq(float x){return x*x;}
#define P0 vec2 p=vec2((v.x-.5)*14.,v.y*7.-3.)
#define OUT_(i,g,r,al) gl_FragColor=vec4(clamp((i)*.78,0.,1.),clamp(g,0.,1.),clamp(r,0.,1.),1.)*(al)*smoothstep(0.,.03,v.x)*smoothstep(1.,.97,v.x)*smoothstep(0.,.10,v.y)
`;
const peakTex=()=>_peak||(_peak=bake(2048,1024,[
 /* the sun, one full brush of cinnabar let dry */[PK_N+`void main(){P0;vec2 c=p-vec2(2.95,1.75);float r=length(c)+(fb(p*2.6)-.5)*.07,sn=smoothstep(.80,.765,r),lo=smoothstep(.95,1.75,p.y+(fb(p*vec2(1.2,4.))-.5)*.6);
   OUT_(0.,0.,.64+.42*fb(p*vec2(1.6,4.5)+9.)+.30*exp(-sq((r-.75)/.035)),sn*mix(.06,1.,lo));}`,[0]],
 /* one finger. a: foot, lean, length. b: width, seed, depth, taper */[PK_N+`void main(){P0;float s=b.y,L=a.w,f=b.z;vec2 q=rot(p-a.xy,a.z);q.x+=(vn(vec2(q.y*.85,s))-.5)*.42*smoothstep(0.,1.5,q.y);float t=clamp(q.y/L,0.,1.),sd=step(0.,q.x),j1=.42+.07*sin(s*1.7),j2=.70+.05*sin(s*2.9);
   float sg=t<j1?t/j1:t<j2?(t-j1)/(j2-j1):(t-j2)/(1.-j2);
   /* broad at the root, worn thin towards the tip, with shoulders of its own on either side */
   float w=b.x*mix(1.45,b.w,pow(t,.9))*(1.+.07*(sg-.5)*step(t,j2));w+=(vn(vec2(q.y*1.9,s+sd*31.))-.5)*.34*(1.-.5*t)+(vn(vec2(q.y*6.5,s+sd*7.))-.5)*.13+(vn(vec2(q.y*19.,s+sd*3.))-.5)*.04;
   float tp=L-w*1.15,d=q.y<tp?w-abs(q.x):w-length(vec2(q.x+.10*sin(s),(q.y-tp)*.87)),ins=smoothstep(0.,.018,d);float foot=smoothstep(-1.5,.35,p.y+(fb(p*vec2(.8,2.0)+4.+s)-.5)*1.7),cv=ins*foot;if(cv<.002)discard;
   float u=q.x/w,th=mix(.024,.072,smoothstep(-.5,.9,u))*(.40+1.2*vn(vec2(q.y*2.1,s+sd)));
   float br=smoothstep(.20,.40,vn(vec2(q.y*2.4+s,sd*9.))+.14*sd)*mix(1.,smoothstep(.25,.6,vn(vec2(d*150.,q.y*4.))),.55),ed=exp(-d*d/(th*th))*br;
   /* the fall line: long torn strokes, dense on the shaded side */
   float wv=vn(vec2(q.y*1.6+s,u*2.))*.9+vn(vec2(q.y*5.,u*4.))*.25,cu=vn(vec2(u*8.+s+wv,q.y*.95+s))*.60+vn(vec2(u*31.+wv*2.,q.y*3.2+s))*.40,dn=smoothstep(.34,.82,fb(vec2(u*1.9+s,q.y*.9))+.30*u+.16*sq(1.-sg));cu=smoothstep(.50,.64,cu)*dn;
   float cl=exp(-sq((u-.18*sin(s*3.)-(wv-.55)*.55)/.05))*smoothstep(.35,.6,vn(vec2(q.y*1.7,s+8.)));
   float k=(smoothstep(-.35,1.05,u)*.66+sq(1.-sg)*.20)*3.+(fb(p*vec2(2.4,1.3)+s)-.5)*1.4,ws=max(0.,floor(k)+smoothstep(.55,1.,fract(k)))/3.;
   float ab=max(0.,1.-abs((t-j1)*L-.05+(u*.35)*sin(s))/.20)*smoothstep(.42,.6,vn(vec2(u*2.4+s,1.)))+max(0.,1.-abs((t-j2)*L-.05-(u*.3)*sin(s))/.17)*smoothstep(.42,.6,vn(vec2(u*2.4+s,5.))),cr=smoothstep(.26,.0,d)*step(tp-.4,q.y);float dt=smoothstep(.66,.71,vn(vec2(q.x*15.,q.y*17.)+s))*clamp(ab*1.2+cr,0.,1.);
   OUT_(f*(ed*1.15+cu*.80+cl*.55+ws*.38+dt*.85),(ab*.42+cr*.36+.20*smoothstep(.1,1.,u))*mix(.6,1.,f)*(.5+.8*fb(p*3.+s)),0.,cv);}`,
  [[-2.75,-2.3,.40,4.35,.80,2,.62,.62],[2.75,-2.3,-.32,3.95,.76,15.1,.66,.62],[-1.42,-2.3,.15,4.95,.82,28.2,.84,.58],[1.46,-2.3,-.13,4.60,.80,41.3,.88,.58],[.02,-2.3,.01,5.35,.92,54.4,1,.52]]],
 /* the heel of the palm in three folds */[PK_N+`void main(){P0;float fi=a.x,s=fi*9.+50.,x=p.x+fi*1.7,h=mix(-.75,-1.45,fi/2.)+.62*exp(-sq((p.x-.3*fi)/(2.6+fi)))+(vn(vec2(x*1.1,s))-.5)*.75+(vn(vec2(x*3.4,s))-.5)*.24-.028*p.x*p.x,d=h-p.y,ins=smoothstep(0.,.018,d);if(ins<=0.)discard;
   float dh=(vn(vec2((x+.05)*1.1,s))-vn(vec2(x*1.1,s)))*15.;float ed=exp(-sq(d/(.030+.05*vn(vec2(x*2.,s)))))*smoothstep(.24,.44,vn(vec2(x*2.7,s+2.)));float ux=p.x+sign(-dh)*d*.5,cu=smoothstep(.52,.68,vn(vec2(ux*9.,d*1.8+s))*.6+vn(vec2(ux*34.,d*4.))*.4)*smoothstep(.35,.7,fb(vec2(ux*1.4,d+s))-.10*sign(dh)+.05);
   float ft=smoothstep(1.25,.05,d+(fb(p*vec2(1.,2.4)+s)-.5)*.7),wd=smoothstep(5.2,3.2,abs(p.x)+(fb(p*1.3)-.5)*1.6),dt=smoothstep(.68,.73,vn(vec2(x*14.,p.y*16.)))*smoothstep(.22,.03,d);
   OUT_((ed*1.1+cu*.75+dt*.8+.20*smoothstep(.0,.5,d)*fb(p*2.+s))*mix(.75,1.,fi/2.),.36*exp(-d*3.5)*(.5+.8*fb(p*3.)),0.,ins*ft*wd);}`,[[0,0,0,0],[1,0,0,0],[2,0,0,0]]],
 /* the hollow just wide enough for one */[PK_N+`void main(){P0;vec2 c=(p-vec2(1.02,-1.36))/vec2(.36,.34);float r=length(c)+(vn(p*9.)-.5)*.30;OUT_(1.25,0.,0.,smoothstep(1.,.86,r)*step(-1.75,p.y));}`,[0]],
 /* the seal over the gate of his prison, torn through the middle */[PK_N+`void main(){P0;vec2 e=rot(p-vec2(1.13,-.86),.14);float b=step(abs(e.x),.105)*step(e.y,.30)*step(-.20+.10*vn(vec2(e.x*46.,3.))+e.x*.5,e.y);float g=step(abs(e.x+.028*sin(e.y*38.)),.017)*step(-.10,e.y)*step(e.y,.24);OUT_(g*1.1,0.,.95,b);}`,[0]],
 /* geese going home */[PK_N+`void main(){P0;float k=a.x;vec2 c=(p-vec2(-4.9+k*.36+.05*sin(k*3.),2.25+.17*abs(k-2.)+.04*sin(k*7.)))/(.16-.008*k);c=rot(c,.12);float y=abs(c.x)*.62-c.x*c.x*.38;OUT_(1.,0.,0.,.9*smoothstep(.17,.06,abs(c.y-y)*(1.+abs(c.x)*.8))*step(abs(c.x),1.));}`,[0,1,2,3,4,5].map(k=>[k,0,0,0])]]));
function peak(r){const m=_peakM||(_peakM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:Object.assign({tM:{value:null},uG:{value:lin("#6d9a86")},uC:{value:lin("#b8321f")}},U),vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform sampler2D tM,tPaper;uniform vec3 uPap,uInk,uG,uC;varying vec2 v;void main(){vec2 g=texture2D(tPaper,v*vec2(2.3,1.15)).rg;vec4 t=texture2D(tM,v+(g-.5)*.0011);t.rgb/=max(t.a,.02);vec3 od=-log(max(uInk*1.1/uPap,vec3(.01)))*t.r*(1.+(g.r-.5)*.9)-log(max(uG/uPap,vec3(.05)))*t.g*1.05-log(max(uC/uPap,vec3(.012)))*t.b*(1.+(g.r-.5)*.5);gl_FragColor=vec4(uPap*exp(-od)*.5*t.a,t.a);}"}));m.uniforms.tM.value=peakTex();
  const o=new T.Mesh(new T.PlaneGeometry(14,7),m);o.position.set(0,.5,-16);o.renderOrder=2;r.root.add(o);return o}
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
KIT[3]=Object.assign({},KIT[0],{drop:.5,cliff:"#cfc3aa",voidC:"#eadcc2",wind:.7,hot:"#ff8a3c",wet:"#7c8a80",sheet:null,pig:"#8fa39a",
  mood:{bg:"#eee0c6",fogNear:30,fogFar:60,sky:"#fffaf0",ground:"#8c8278",hemi:.62,sun:"#fff0d8",sunI:1.15,sunDir:[-.72,.86,.46],vig:.40,bloom:.5},
  contour:0,floor(P,r){const q=P.rnd;P.base();P.wash(-7.5,-3.6,5.2,2.0,PIG.mal,.26,{n:10});P.wash(8.2,-2.6,5.0,2.2,PIG.mal,.24,{n:10});P.wash(6.5,3.8,5.5,2.2,PIG.mal,.15,{n:10});P.wash(-6.5,3.8,5.0,2.4,PIG.och,.16);
    /* the trodden way: from the bed to the pot, and off to the west */P.wash(-1.2,-2.7,3.0,1.5,PIG.och,.30);P.wash(0,.2,2.9,2.3,PIG.och,.26);for(const[pts,w,a]of[[[[-.4,7],[.6,4.4],[.1,2.0]],1.3,.20],[[[1.2,-.6],[3.4,-2.2],[6.4,-3.4],[10,-6.2]],1.1,.22]])P.stroke(P.spl(pts,30),w,a,{c:PIG.och,dry:.8,tip:.6});
    P.enso(0,.02,1.95,.26,.55,{a:2.2});P.sweep(3,.13,[128,118,96],{w:.9});P.spat(3.5,2.2,16,2.4,.5);P.spat(-4.0,3.0,12,1.8,.45);for(const[x,z,s]of[[-3.4,1.6,.9],[4.8,1.0,.8],[2.6,4.6,.8]])P.wet(x,z,s,s*.4,.35,q()*.5)},
  motes:()=>[{kind:0,n:14,size:.06,c1:"#b8483c",c2:"#c99a4a",low:.2,box:[18,3.4,12]}],dress(B,r){const q=B.rnd;for(const[cx,cz,n]of[[-7.4,-4.4,12],[7.0,-4.9,12],[9.6,-1.4,8],[3.2,-5.6,7],[-9,1.0,7],[5.6,2.8,6],[-5.2,3.8,6]])for(let i=0;i<n;i++){const x=cx+(q()-.5)*3.0,z=cz+(q()-.5)*1.5;if(hyp(x,z)>2.9&&!r.obstacles.some(o=>hyp(o.x-x,o.z-z)<(o.r||1)+.1))B.i("tuft",x,0,z,{s:.7+q()*.8,c:pick(q,["#4c5a50","#5f6c5c","#3f4a42"])})}
    B.range(1.5,-18.5,46,4.6,{y:-2.7,al:.75});B.flats[B.flats.length-1].up=1;for(let i=0;i<6;i++)B.mist((i-2.5)*5+q()*2,-1.9-q()*.3,-r.d/2-3-q()*2.5,11+q()*4,2.3,"#f0e4cc",.80);for(let i=0;i<4;i++)B.mist((i-1.5)*7+q()*2,-.25,-r.d/2-.6,9,1.5,"#eee0c6",.85)}});
LAY[3]={hearth:{id:"hearth",name:"The Foot of Five Elements Mountain",sub:"Soup first. The west will still be there",size:[26,14],build(B,r){const q=B.rnd;r.exitsOn=false;r.stage={x:0,y:.16,z:0};
  /* worn millstone for the hero */B.a(lathe("mill",[[0,.16],[1.12,.16],[1.24,.10],[1.24,-.1],[0,-.1]],28),"#8c8a80",0,0,0,{grad:.2});for(let i=0;i<12;i++){const a=i/12*TAU;B.a(rb(.74,.012,.035,.004),"#5c5850",cos(a)*.70,.166,sin(a)*.70,{r:[0,-a+.35,0],ink:false})}B.a(tor(1.15,.03,5,30),"#6c6a62",0,.155,0,{r:[PI/2,0,0],ink:false});
  soupPot(B,r,-1.12,-3.25,.74,{soup:"#e8b050",steam:"#f0d8c8",r:6.2,p:1.5});const cook=earthGod(r,-2.42,-3.35);r.ob({x:-2.42,z:-3.35,r:.7});foodTable(B,r,-4.3,-3.2,.35,2.4);
  luggage(B,r,2.35,-4.3,-.22,.72);B.flat(0,8.3,-5.6,5.6,{up:1,y:-.12,f:true});B.flat(1,-7.6,-6.0,4.4,{up:1,y:-.12,f:false,al:.8});horse(B,r,4.5,-3.2,-.95,.90);washing(B,[-10.4,2.35,-5.0],[-6.4,2.5,-5.4],[["robe","#c87a3c","#6a3a34"],["pants","#4f6a80","#d8b060"],["towel","#e4d8c0","#b8402c"],["socks","#d8d0bc"]],.3);for(const[x,z,h]of[[-10.4,-5.0,2.5],[-6.4,-5.4,2.65]])B.a(tube([[x,-.1,z],[x+.05,h*.6,z],[x,h,z]],.08,.055,{n:7,m:6,bump:.1}),"#6a4a38");
  mat(B,-4.3,.4,1.4,2.3,.5,["#46607c","#e4d6b0","#a43a2c"]);lampPole(B,r,-6.6,-2.2,2.0,1,"#ffa050",{r:5,p:1.0});jar(B,-3.5,0,-4.9,.9,"#8a5a34","#3f7a74");jar(B,-4.1,0,-5.3,.7,"#5a6a72");sack(B,-3.0,0,-4.7,.8);
  for(const[x,z,s]of[[-7.6,-5.4,1.1],[-8.8,-1.8,.9]])B.a(rock(x&3),pick(q,["#7c7468","#6c6a64"]),x,.2,z,{s:[s,s*.7,s*.8]});
  const M=peak(r);r.tick=(dt,t)=>{cook(t);const o=NB.render.view.override,y=o&&o.yaw||0;M.position.x=y<-.1?4.4:.1};r.tick(0,0)}}};

/* regions still being painted borrow from the river */
for(const i of[1,2])if(!KIT[i]){KIT[i]=KIT[0];GATE[i]=GATE[0];LAY[i]=LAY[0]}
if(!KIT[3])KIT[3]=Object.assign({},KIT[0],{dress(){},sheet:null});if(!LAY[3].hearth)LAY[3]={hearth:{id:"hearth",name:"The Foot of Five Elements Mountain",sub:"",size:[24,16],fl:{rim:0},build(B,r){r.exitsOn=false;r.stage={x:0,y:.12,z:0};soupPot(B,r,-2.6,-3.4,.8)}}};

/* ---------------------------------------------------------------- entry */
function choose(node){if(node.type==="hearth")return LAY[3].hearth;const L=LAY[clamp(node.region|0,0,2)];if(L[node.type]&&!Array.isArray(L[node.type]))return L[node.type];
  if(node.layout!==undefined)return L[node.layout%L.length];let i=(node.seed??(Math.random()*1e6|0))%L.length;const k=node.region|0,h=last[k]=last[k]||[];for(let n=0;n<L.length&&h.includes(i);n++)i=(i+1)%L.length;h.push(i);if(h.length>L.length-2)h.shift();return L[i]}
NB.rooms={build:node=>{const r=assemble(node||{type:"fight",region:0},choose(node||{}));if(r.post)r.post(r.root);return r},layouts:LAY.map(l=>Array.isArray(l)?l.map(x=>x.id):Object.keys(l))};
})();
