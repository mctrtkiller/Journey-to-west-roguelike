/* The Eighty-First Trial: effects, painted as ink and colour. All motion of one-shot effects is computed on the GPU from birth
   time, so the CPU only writes one buffer slot when something is born. Followers (projectiles, zones, telegraphs, auras) redraw
   themselves every tick into the "i" (immediate) section, so nothing can leak. Premultiplied blending mixes glow, paint and ink
   in one draw. The weight table near the end decides how hard a blow looks, freezes, shakes and pushes; audio.js reads the same weight. */
"use strict";
(function(){
const T=THREE,R=NB.render,TAU=Math.PI*2,rnd=Math.random,sin=Math.sin,cos=Math.cos,clamp=NB.clamp;
const rr=(a,b)=>a+(b-a)*rnd();
let drift=0;const now=()=>NB.time+drift;
const IDS=Object.keys(NB.SCHOOLS),SID={};IDS.forEach((k,i)=>SID[k]=i);
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},mix3=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const WHITE=[1,1,1],WARN=lin("#ff2b45"),WARN2=lin("#ffb9a8"),WARN3=lin("#ff0a1e"),HOT=[.56,.535,.46],DUST=lin("#a59a88"),BLOOD=lin("#8e1424"),DARK=[.012,.009,.014];
/* c main, d deep, h hot, s smoke, v variations used by debris */
const PAL={};
for(const id of IDS){const s=NB.SCHOOLS[id],c=lin(s.c),d=lin(s.d);PAL[id]={c,d,h:mix3(c,WHITE,.6),s:mix3(d,DARK,.72),v:[c,c,mix3(c,d,.5)],css:s.c,id:SID[id]}}
PAL.steel.v=[lin("#fff1cf"),lin("#ffc673"),lin("#e9e2d0")];PAL.steel.s=lin("#5b544a");
/* fire is amber, red on the floor belongs to the warnings of the foes */
PAL.ember.c=lin("#ffb23e");PAL.ember.d=lin("#b8621a");PAL.ember.css="#ffb23e";PAL.ember.v=[lin("#ffd06a"),lin("#ffa236"),lin("#ff7d22")];PAL.ember.s=lin("#231a1a");PAL.ember.h=lin("#ffeebc");
PAL.glass.v=[mix3(PAL.glass.c,WHITE,.15),lin("#a6ece2"),lin("#d6f2dc"),lin("#7fc9ac")];
PAL.radiant.c=lin("#ffe272");PAL.radiant.d=lin("#94802a");PAL.radiant.h=lin("#fff3c4");PAL.radiant.v=[lin("#ffe88a"),lin("#fff4c0"),lin("#f6d04e")];
PAL.hollow.v=[lin("#b58cff"),lin("#7d4dff"),lin("#e0c4ff")];PAL.hollow.s=lin("#120a20");
PAL.venom.v=[lin("#b9e04e"),lin("#8fc62f"),lin("#dff28a")];
PAL.verdant.v=[lin("#7fdc9a"),lin("#4fae5e"),lin("#d6d96a")];
PAL.gale.v=[lin("#d5ecff"),lin("#f2f8ff"),lin("#a9cbf0")];
PAL.rime.v=[lin("#bff0f2"),lin("#7fd0e0"),lin("#eafcfb")];PAL.rime.s=lin("#123846");
/* the heroes' own fire: blue at the foot, pale gold at the tips. The fire of foes and of the room: a hard red */
SID.ownfire=SID.ember;PAL.ownfire={c:lin("#58a6ff"),d:lin("#1d3fa8"),h:lin("#fff0c4"),s:lin("#0d1430"),k:lin("#0b1026"),v:[lin("#8cc8ff"),lin("#4a90ff"),lin("#ffe39a")],css:"#58a6ff",id:SID.ember};
PAL.ember.c=lin("#ff6a34");PAL.ember.d=lin("#a01c0c");PAL.ember.css="#ff6a34";PAL.ember.v=[lin("#ff8a3e"),lin("#ff5526"),lin("#e02a16")];PAL.ember.h=lin("#ffd0a0");
/* gold on the floor that belongs to a hero is pale yellow, it must not lean to orange */
PAL.owngold=Object.assign({},PAL.radiant,{c:lin("#fff2a0"),d:lin("#9a8a34")});
const fiery=s=>s==="ember"||s==="ownfire",mine=(s,own)=>own&&fiery(s)?"ownfire":s;
/* k: the ink a school is painted with */
const INK=lin("#17110f"),GOLD=lin("#f4cb45"),CINN=lin("#8a7420"),PAPER=lin("#f3e6c4"),PETAL=lin("#ffb7b0"),FOAM=lin("#eefaf6"),JADE=lin("#5fc7a0"),CHARM=lin("#f2c24e");
for(const id of IDS)PAL[id].k=mix3(INK,PAL[id].d,.22);PAL.ember.k=lin("#2a0f0b");PAL.hollow.k=lin("#150b26");PAL.steel.k=INK;
const pal=s=>PAL[s]||PAL.steel;

/* ---- textures: one tiling noise map (fbm, cell distance, cell edge, cell id) and one 4x4 sprite atlas (density, core) ---- */
const NS=256,fbmA=new Float32Array(NS*NS);
const noiseTex=(()=>{
  const g=NB.rng(77),oct=[4,8,16,32,64].map(n=>{const a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=g();return[n,a]});
  const CN=8,cx=[],cy=[],ci=[];for(let i=0;i<CN*CN;i++){cx.push(.12+.76*g());cy.push(.12+.76*g());ci.push(g())}
  const D=new Uint8Array(NS*NS*4);
  for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){
    let f=0,am=.5;for(const[n,a]of oct){const u=x/NS*n,v=y/NS*n,xi=u|0,yi=v|0;let p=u-xi,q=v-yi;p=p*p*(3-2*p);q=q*q*(3-2*q);const x1=(xi+1)%n,y1=(yi+1)%n,A=a[yi*n+xi],B=a[yi*n+x1],E=a[y1*n+xi],F=a[y1*n+x1];f+=am*(A+(B-A)*p+((E-A)+(A-B-E+F)*p)*q);am*=.5}
    f=clamp((f/.97-.5)*1.9+.5,0,1);fbmA[y*NS+x]=f;
    const u=x/NS*CN,v=y/NS*CN,ux=u|0,vy=v|0;let f1=9,f2=9,id=0;
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=((vy+j+CN)%CN)*CN+(ux+i+CN)%CN,dx=ux+i+cx[k]-u,dy=vy+j+cy[k]-v,d=Math.sqrt(dx*dx+dy*dy);if(d<f1){f2=f1;f1=d;id=ci[k]}else if(d<f2)f2=d}
    const o=(y*NS+x)*4;D[o]=f*255;D[o+1]=Math.min(1,f1)*255;D[o+2]=Math.min(1,(f2-f1)*1.6)*255;D[o+3]=id*255}
  const t=new T.DataTexture(D,NS,NS,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const fb=(u,v)=>fbmA[((Math.floor(v*NS)%NS+NS)%NS)*NS+((Math.floor(u*NS)%NS+NS)%NS)];
const st=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const seg=(x,y,a,b,c,d)=>{const px=x-a,py=y-b,dx=c-a,dy=d-b,k=clamp((px*dx+py*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(px-dx*k,py-dy*k)};
const poly=(x,y,v)=>{let m=-9;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);m=Math.max(m,((x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]))/l)}return m};/* counter clockwise: negative inside */
const SHV=[[-.85,-.3],[-.1,-.62],[.9,.05],[.1,.6]],CHV=[[-.7,-.45],[.15,-.72],[.75,-.2],[.55,.55],[-.25,.7],[-.78,.2]];
const facet=(x,y,cx,cy,n)=>{const a=Math.atan2(y-cy,x-cx);return[.35,.95,.6,.15,.75,.5][((Math.floor((a+Math.PI)/TAU*n)%6)+6)%6]};
const SPR=[
 (x,y,r)=>[Math.exp(-r*r*4.5)*st(1,.8,r),Math.exp(-r*r*20)],                                                       /* 0 soft */
 (x,y)=>{const t=(x+1)/2,w=(.04+.34*Math.pow(t,1.5))*(t>.86?Math.sqrt(Math.max(0,1-((t-.86)/.14)**2)):1),d=Math.pow(clamp(1-Math.abs(y)/Math.max(w,.001),0,1),1.4)*Math.pow(t,.7);return[d,d*d*t]}, /* 1 streak */
 (x,y,r)=>{const ax=Math.abs(x),ay=Math.abs(y),h=Math.pow(clamp(1-ax,0,1),2)*Math.exp(-ay*ay*900*(1+ax*2)),v=Math.pow(clamp(1-ay,0,1),2)*Math.exp(-ax*ax*900*(1+ay*2)),p=Math.abs(x+y)*.707,q=Math.abs(x-y)*.707,g=(Math.pow(clamp(1-p*1.9,0,1),2)*Math.exp(-q*q*900)+Math.pow(clamp(1-q*1.9,0,1),2)*Math.exp(-p*p*900))*.7,b=Math.exp(-r*r*26);return[clamp(h+v+g+b,0,1),clamp(b*1.4+(h+v)*.5,0,1)]}, /* 2 star */
 (x,y)=>{const d=poly(x,y,SHV);return[st(.03,-.03,d),clamp(facet(x,y,.05,-.05,6)+st(-.09,-.02,d)*.6,0,1)]},          /* 3 glass facet */
 (x,y,r)=>{const n=fb(x*.21+.3,y*.21+.6),m=fb(x*.5+.1,y*.5+.2);return[clamp((st(1,.25,r+(n-.5)*.75))*(.55+.6*m),0,1),clamp(.5+y*.35+(m-.5)*.9,0,1)]}, /* 4 smoke */
 (x,y)=>{const t=(y+1)/2,xx=x+.16*sin(y*4.2)*t,w=t<.3?.52*Math.sqrt(Math.max(0,1-((.3-t)/.3)**2)):.52*Math.pow(1-(t-.3)/.7,1.15),k=clamp(1-Math.abs(xx)/Math.max(w,.01),0,1),n=fb(x*.3,y*.25);return[st(0,.55,k)*(.65+.5*n),st(.35,1,k)*st(.95,.2,t)]}, /* 5 flame */
 (x,y)=>{const w=.42*Math.pow(Math.max(0,1-x*x),.8)*(1-.25*x),yy=y+.1*x*x,k=1-Math.abs(yy)/Math.max(w,.01);return[Math.abs(x)<.97?st(0,.12,k):0,clamp((yy>0?.8:.35)+st(.07,.02,Math.abs(yy))*.5-st(.3,.0,Math.abs(((x*4-Math.abs(yy)*3)%1+1)%1-.5))*.15,0,1)]}, /* 6 leaf */
 (x,y)=>{const d=Math.hypot(x-.35,y)-.42,t=(x+.95)/1.3,w=.42*Math.pow(clamp(t,0,1),1.4),c=x<.35?Math.abs(y)-w:d;return[st(.04,-.06,x<-.95?1:c),st(.24,.05,Math.hypot(x-.42,y-.15))]}, /* 7 drop */
 (x,y,r)=>{const e=Math.exp(-(((r-.74)/.09)**2)),h=st(.2,.06,Math.hypot(x+.32,y-.38));return[clamp(e*.9+h+st(.76,.6,r)*.14,0,1),h]},   /* 8 bubble */
 (x,y,r)=>{let a=Math.atan2(y,x);a=Math.abs(((a%(TAU/6))+TAU/6)%(TAU/6)-TAU/12);const u=r*cos(a),v=r*sin(a),arm=st(.075,.02,v)*st(.95,.85,u),b=Math.max(st(.06,.015,Math.abs(v-(u-.42)*.8))*(u>.42&&v<.24?1:0),st(.06,.015,Math.abs(v-(u-.66)*.8))*(u>.66&&v<.16?1:0));return[clamp(arm+b+Math.exp(-r*r*26),0,1),Math.exp(-r*r*22)]}, /* 9 snow */
 (x,y,r)=>{const a=Math.atan2(y,x),t=clamp(((a+Math.PI)/TAU-.34)/.66,0,1),R0=.52+.34*t,w=.2*Math.pow(t,.7)*st(1,.7,t)+.01;return[Math.pow(clamp(1-Math.abs(r-R0)/w,0,1),1.2)*st(0,.3,t),clamp(1-Math.abs(r-R0-.02)/(w*.4),0,1)*t]}, /* 10 curl */
 (x,y,r)=>[Math.exp(-(((r-.78)/.075)**2)),Math.exp(-(((r-.78)/.03)**2))],                                          /* 11 ring */
 (x,y,r)=>{const q=Math.abs(Math.hypot(x,y+.12)-.42),d=Math.min(y>-.5?q:9,seg(x,y,0,.85,0,-.85),seg(x,y,-.34,.62,.34,.62),seg(x,y,-.5,-.62,0,-.3),seg(x,y,.5,-.62,0,-.3));return[clamp(st(.085,.04,d)+Math.exp(-d*d*50)*.3,0,1),st(.05,.01,d)]}, /* 12 rune */
 (x,y)=>{const t=(x+1)/2,yy=y-.24*sin(x*4.4)*(1-t),w=.05+.24*t*t,d=t>.84?Math.hypot((x-.68)/1.0,yy)/.29:Math.abs(yy)/w;return[Math.pow(clamp(1-d,0,1),1.1)*Math.pow(t,.6),t>.6?Math.exp(-((x-.68)**2+yy*yy)*40):0]}, /* 13 wisp */
 (x,y)=>{const d=poly(x,y,CHV);return[st(.03,-.03,d),clamp(facet(x,y,-.05,.12,5)*.8+st(-.12,-.03,d)*.25,0,1)]},     /* 14 chunk */
 (x,y,r)=>{const d=Math.abs(x)*1.9+Math.abs(y);return[clamp(st(.86,.74,d)+Math.exp(-r*r*7)*.35,0,1)*st(1,.8,r),st(.5,.1,d)]}, /* 15 lozenge glint */
 (x,y,r)=>{const a=Math.atan2(y,x),n=fb(.5+cos(a)*.42,.3+sin(a)*.42),R=.3+.62*Math.pow(n,1.5);let d=r-R;for(const[u,v,q]of[[.72,.5,.1],[-.6,.66,.08],[-.82,-.2,.07],[.5,-.78,.09],[.86,-.1,.05],[-.3,-.86,.06]])d=Math.min(d,Math.hypot(x-u,y-v)-q);return[st(.03,-.03,d),clamp(st(-.02,-.22,d)*.6+(fb(x*.4+.7,y*.4)-.4)*.5,0,1)]}, /* 16 ink blot */
 (x,y)=>{const t=(x+1)/2,w=.5*Math.pow(sin(Math.PI*Math.pow(clamp(t,.001,1),.6)),.6)+.02,v=(y+.1*sin(x*2.2))/w,b=fb(x*.07+.2,y*.95+.4);return[Math.abs(v)<1?st(1,.86,Math.abs(v))*st(t*.62-.05,t*.62+.16,b+.12*(1-Math.abs(v))):0,clamp(.35+.7*b-st(.7,1,Math.abs(v))*.6,0,1)]}, /* 17 dry brush dab */
 (x,y)=>{let d=9,dp=9,p=null;for(const c of[[-.42,-.12,.4],[.3,-.08,.46],[-.03,.24,.5],[.68,-.26,.27],[-.76,-.28,.22]]){const q=Math.hypot(x-c[0],y-c[1])-c[2];if(q<d)d=q;if(q/c[2]<dp){dp=q/c[2];p=c}}d=Math.max(d,-.5-y);let l=st(.085,.03,Math.abs(d+.045));const u=x-p[0],v=y-p[1],q=Math.hypot(u,v);if(p[2]>.3&&q<p[2]-.05){const s=q/.155-Math.atan2(v,u)/TAU;l=Math.max(l,st(.3,.12,Math.abs(s-Math.floor(s)-.5))*st(p[2]-.05,p[2]-.12,q)*st(.03,.09,q))}return[st(.03,-.02,d),clamp((.78+.22*y)*(1-l),0,1)]}, /* 18 scroll cloud */
 (x,y)=>{const t=(y+1)/2,w=.56*Math.pow(Math.max(0,sin(Math.PI*Math.pow(clamp(t,0,1),.72))),.85)*(t>.8?1-(t-.8)*1.6:1),k=1-Math.abs(x)/Math.max(w,.01),vn=st(.05,.0,Math.abs(((Math.abs(x)/Math.max(w,.05)*3)%1)-.5))*.18;return[k>0?st(0,.1,k):0,clamp(.45+.5*t-vn-st(.16,.02,k)*.6,0,1)]}, /* 19 lotus petal */
 (x,y)=>{const d=poly(x,y,CHV)+(fb(x*.5+.1,y*.5)-.5)*.34,c=Math.abs(x*.7+y*.6+(fb(x*.2,y*.2)-.5)*.6);return[st(.04,-.02,d),clamp(facet(x,y,.1,-.1,5)*.65+st(.1,.0,c)*.5+fb(x*.6,y*.6+.3)*.25,0,1)]}, /* 20 gold leaf flake */
 (x,y)=>{const e=Math.max(Math.abs(x)-.4,Math.abs(y)-.92),z=Math.min(Math.abs(Math.hypot(x,y-.56)-.16),seg(x,y,0,.38,0,-.2),seg(x,y,-.22,.16,.22,.22),seg(x,y,-.24,-.02,.2,-.08),seg(x,y,0,-.2,-.22,-.5),seg(x,y,0,-.2,.24,-.44),seg(x,y,-.22,-.5,.05,-.72));return[st(.02,-.02,e),clamp(.95-st(.075,.03,z)*.95-st(-.06,-.02,e)*.5,0,1)]}, /* 21 paper charm with an invented sign */
 (x,y,r)=>{const a=Math.atan2(y,x),t=clamp(((a+Math.PI)/TAU-.18)/.82,0,1),sc=.07*Math.abs(sin(a*7)),R0=.42+.3*t,w=.05+.26*Math.pow(t,.8),q=(r-R0)/(w+sc);return[st(1,.8,Math.abs(q))*st(0,.08,t),clamp(q>.35?1:.5-.35*st(.12,.0,Math.abs(q+.2)),0,1)]}, /* 22 foam curl */
 (x,y)=>{const ax=Math.abs(x),w1=Math.hypot((ax-.44)*.9+(y-.3)*.35,(y-.3)*1.15-(ax-.44)*.3)-.4,w2=Math.hypot((ax-.34)*1.1,(y+.36)*1.0)-.29,d=Math.min(w1,w2),b=seg(x,y,0,.35,0,-.45)-.05;return[Math.max(st(.03,-.02,d),st(.03,-.01,b)),clamp((.75-st(-.07,-.01,d)*.65-st(.1,.05,Math.hypot(ax-.5,y-.32))*.5)*(b<.02?.1:1),0,1)]}, /* 23 paper butterfly */
 (x,y)=>{const t=(x+1)/2,w=.6*Math.pow(Math.max(0,sin(Math.PI*Math.pow(clamp(t,0,1),.8))),.7),yy=y+.12*x*x-.04,k=1-Math.abs(yy)/Math.max(w,.01),vn=((x*7+Math.abs(yy)*5)%1+1)%1,nt=st(.08,.02,vn)*st(.45,.1,k);return[k>0&&t>.02?st(0,.08,k)*(1-nt):0,clamp((yy>0?.85:.5)-st(.12,.02,Math.abs(vn-.5))*.25+st(.07,.02,Math.abs(yy))*.4-st(.12,.02,k)*.5,0,1)]}, /* 24 plantain leaf */
 (x,y)=>{let d=9;for(let i=0;i<6;i++){const s=(i-2.5)/2.5,t=clamp((x+.9)/1.8,0,1),yc=s*.62*Math.pow(t,1.5)+.1*sin(t*5+i);d=Math.min(d,Math.abs(y-yc)/(.055*(1-t*.75)))}return[x<-.92||x>.92?0:st(1,.35,d)*st(.92,.6,x),st(.6,.1,d)]}, /* 25 tuft of hair */
 (x,y,r)=>{const n=fb(x*.28+.4,y*.28+.1),m=fb(x*.7,y*.7+.5),q=r+(n-.5)*.7,e=st(.92,.84,q);return[e*(.34+.3*m+.55*st(.55,.86,q)),clamp(.5+(m-.5)*.8,0,1)]}, /* 26 ink wash with a dark rim */
 (x,y)=>{const t=(y+1)/2,xx=x+.2*sin(y*3.1+.6)*t,w=t<.36?.5*Math.sqrt(Math.max(0,1-((.36-t)/.36)**2)):.5*Math.pow(Math.max(0,1-(t-.36)/.64),1.5),k=clamp(1-Math.abs(xx)/Math.max(w,.01),0,1),h=Math.exp(-((x*x+(y+.35)**2)*16));return[Math.pow(st(0,.5,k),1.2)*.9,clamp(h+st(.5,1,k)*.35*(1-t),0,1)]}, /* 27 fox fire */
 (x,y)=>{const yy=y+.1*x*x,e=Math.max(Math.abs(x)-.62,Math.abs(yy)-.82),c=Math.abs(((x+.62)*4.2%1)-.5),l=st(.16,.08,c)*(fb(x*.9,yy*1.4)>.42?1:0)*st(-.12,-.2,e);return[st(.02,-.02,e),clamp(.95-l*.85-st(-.05,-.01,e)*.4-.15*x,0,1)]}, /* 28 page with columns */
 (x,y)=>{const w=.5*(1-x*x*1.05),d=Math.abs(y)-Math.max(0,w),q=Math.hypot(x,y);return[Math.max(st(.09,.03,Math.abs(d+.05))*(Math.abs(x)<.97?1:0),st(.4,.34,q),st(.02,-.05,d)*.25),clamp(st(.2,.1,q)+st(.06,.02,Math.abs(q-.33))*.8,0,1)]}, /* 29 eye */
 (x,y,r)=>[st(.9,.84,r),clamp(.95-.4*st(.45,.7,fb(x*.24+.55,y*.24+.2))-.5*st(.8,.9,r),0,1)],                                     /* 30 moon */
 (x,y)=>{const w=.13+.1*x*x,d=Math.min(Math.abs(x)<.72?Math.abs(y)-w:9,Math.hypot(x-.74,y-.14)-.17,Math.hypot(x-.74,y+.14)-.17,Math.hypot(x+.78,y)-.12);return[st(.03,-.03,d),clamp(.55+y*1.6-st(-.05,-.01,d)*.4,0,1)]} /* 31 bone */
];
const atlasTex=(()=>{const C=128,D=new Uint8Array(1024*512*4);SPR.forEach((f,i)=>{const ox=(i%8)*C,oy=(i>>3)*C;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const u=((x+.5)/C*2-1)*1.08,v=((y+.5)/C*2-1)*1.08,q=Math.abs(u)>1||Math.abs(v)>1?[0,0]:f(u,v,Math.hypot(u,v)),o=((oy+y)*1024+ox+x)*4;D[o]=clamp(q[0],0,1)*255;D[o+1]=clamp(q[1],0,1)*255;D[o+3]=255}});
  const t=new T.DataTexture(D,1024,512,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t})();
const S={soft:0,streak:1,star:2,facet:3,smoke:4,flame:5,leaf:6,drop:7,bubble:8,snow:9,curl:10,ring:11,rune:12,wisp:13,chunk:14,glint:15,blot:16,dab:17,cloud:18,petal:19,flake:20,charm:21,foam:22,fly:23,frond:24,hair:25,wash:26,fox:27,page:28,eye:29,moon:30,bone:31};

/* ---- instance layers ---- */
const U={time:{value:0},noi:{value:noiseTex},atlas:{value:atlasTex},hero:{value:new T.Vector4(0,-99,0,0)},sunD:{value:new T.Vector3(-.4,.85,.3)},sunC:{value:new T.Color(1,1,1)},sky:{value:new T.Color(.3,.3,.3)},gnd:{value:new T.Color(.1,.1,.1)}};
const layers=[];let stale=true,lastF=-1,warm=5;
class Layer{
  /* sections {name:[capacity,immediate]}; every slot is n4 vec4; slot[3]=birth, slot[7]=life for all layers */
  constructor(n4,secs,geo,mats,order){
    this.S=n4*4;this.sec={};let c=0;for(const k in secs){this.sec[k]={o:c,cap:secs[k][0],imm:secs[k][1],n:0,prev:0,lo:1e9,hi:-1,plo:1e9,phi:-1};c+=secs[k][0]}
    this.d=new Float32Array(c*this.S);this.until=-1;this.secs=Object.values(this.sec);
    const ib=this.ib=new T.InstancedInterleavedBuffer(this.d,this.S,1);ib.setUsage(T.DynamicDrawUsage);
    const g=this.g=new T.InstancedBufferGeometry();if(geo.index)g.setIndex(geo.index);for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);
    for(let i=0;i<n4;i++)g.setAttribute("i"+i,new T.InterleavedBufferAttribute(ib,4,i*4));g.instanceCount=c;
    this.m=mats.map((mt,i)=>{const m=new T.Mesh(g,mt);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.renderOrder=order+i*.1;m.userData.shared=m.userData.noInk=true;NB.scene.add(m);return m});
    layers.push(this);
  }
  put(k){const s=this.sec[k];if(s.imm&&stale)fresh();let i;if(s.imm)i=s.n<s.cap?s.n++:s.cap-1;else{i=s.n;s.n=(i+1)%s.cap}if(i<s.lo)s.lo=i;if(i>s.hi)s.hi=i;return(s.o+i)*this.S}
  settle(){for(const s of this.secs)if(s.imm){for(let i=s.n;i<s.prev;i++)this.d[(s.o+i)*this.S+7]=0;if(s.prev>s.n){s.lo=Math.min(s.lo,s.n);s.hi=Math.max(s.hi,s.prev-1)}s.prev=s.n;if(s.n)this.until=Math.max(this.until,now()+.2)}}
  wipe(){for(let i=7;i<this.d.length;i+=this.S)this.d[i]=0;for(const s of this.secs){s.n=s.prev=0;s.lo=0;s.hi=s.cap-1}this.until=-1}
  flush(drawn){let dirty=false;for(const s of this.secs){if(drawn){s.plo=1e9;s.phi=-1}if(s.hi>=0){s.plo=Math.min(s.plo,s.lo);s.phi=Math.max(s.phi,s.hi);s.lo=1e9;s.hi=-1;dirty=true}}
    if(dirty){const b=this.ib;b.clearUpdateRanges();for(const s of this.secs)if(s.phi>=0)b.addUpdateRange((s.o+s.plo)*this.S,(s.phi-s.plo+1)*this.S);b.needsUpdate=true}
    let pend=dirty;if(!pend)for(const s of this.secs)if(s.phi>=0)pend=true;const v=pend||warm>0||now()<this.until;for(const m of this.m)m.visible=v}
}
function fresh(){stale=false;for(const L of layers)for(const s of L.secs)if(s.imm)s.n=0}
/* tempo: one-shot effects run through faster (tk times their life, tv times their speed), so a blast is strong for a tenth of a second
   and then gives the picture back to the numbers and the red warnings */
let tk=1,tv=1;
const fast=(k,f)=>(...a)=>{const k0=tk,v0=tv;tk=k0*k;tv=1/Math.sqrt(tk);try{return f(...a)}finally{tk=k0;tv=v0}};
/* ---- the budget of a moment. One heavy blow gets everything it asks for; a storm of them shares one freeze, one shake, one lean of the
   camera and one flash, so ten criticals in a second read as a single great moment and the hero and the red warnings stay visible.
   It sits on the shared calls, because abilities and foes ask for freeze, shake and light by themselves too. Real time, runs through a freeze. */
const BUD={freeze:.13,rem:0,shake:0,sv:0,kick:0,kickT:0,glare:0,crit:0},lamps=[];
const stop0=NB.hitstop,shake0=R.shake,kick0=R.kick,light0=R.light,slow0=NB.slowmo;
/* the hero's blow of this tick: its weight is the leash for freeze, shake (and in audio.js the sound) that abilities ask for by themselves,
   so a tap stays a tap and only a heavy blow can feel heavy. -1: no blow in this tick, no leash */
const BLOW={t:-1,w:0,free:-1},MOST={freeze:[0,0,.03,.055,.08,.11,.13],shake:[0,0,.06,.24,.4,.62,.85]};
const leash=()=>{if(BLOW.free===NB.time)return-1;if(BLOW.t===NB.time)return BLOW.w;const h=NB.hero;return h&&h.form&&h.form.w&&h.lock>0&&h.formDone&&Math.abs(h.formT-h.formHit)<.02?h.form.w:-1};
/* the budget of the freeze is a jar of .13 s that gets .12 s back every second: no second ever stops for more than .25 s. Small blows must leave something
   in the jar (LEAVE, by weight), so that a heavy blow always finds its freeze. sure: the great blow of an ultimate and the fifth critical, always paid in full */
const LEAVE=[.08,.05,.035,.015,0,0,0];
const hold=(s,sure,leave=0)=>{const b=BUD,add=Math.min(s,.14)-b.rem;if(!(add>.003))return;const g=sure?add:Math.min(add,b.freeze-b.rem-leave);if(g<.008)return;b.rem+=g;stop0(b.rem)};
NB.hitstop=s=>{const w=leash();if(w<0)hold(s,BLOW.free===NB.time,.03);else hold(Math.min(s,MOST.freeze[w]),false,LEAVE[w])};
const shove=a=>{const v=Math.min(.85,a)/(1+.9*Math.max(0,BUD.shake-.35));if(!(v>BUD.sv))return;BUD.shake+=v-BUD.sv;BUD.sv=v;shake0(v)};
R.shake=a=>{const w=leash();shove(w<0?a:Math.min(a,MOST.shake[w]))};
const push=(a,sure)=>{if(!sure&&BUD.kickT>0&&!(a>BUD.kick*1.6))return;BUD.kick=a;BUD.kickT=.4;kick0(a)};
R.kick=a=>push(a,false);
/* slow motion: a longer one that already runs (the end of a demon king) is never cut short */
let slowLeft=0;NB.slowmo=(k,s)=>{slowLeft=s;slow0(k,s)};const slowly=(k,s)=>{if(slowLeft<s)NB.slowmo(k,s)};
const LC=new T.Color(),LW=new T.Color(1,1,1);
R.light=(x,y,z,col,p=30,d=.3,r=10)=>{col=LC.set(col).lerp(LW,.45);p*=.5;d=Math.min(d*.6,.5);r*=.85;let sum=0;for(const l of lamps)if(l.userData.t>0)sum+=l.userData.p*l.userData.t/(l.userData.dur||1);const l=light0(x,y+clamp((p-10)*.06,0,1.6),z,col,(p>22?22+(p-22)*.14:p)*clamp(1-(sum-8)/38,.18,1),d,r);if(l&&l.userData&&!lamps.includes(l))lamps.push(l);return l};
/* share of brightness left for a flash of weight w */
const share=w=>{const f=1/(1+.6*Math.max(0,BUD.glare-.9));BUD.glare+=w*f;return f};
const refill=(dt,still)=>{const b=BUD;slowLeft-=dt;b.freeze=Math.min(.13,b.freeze+dt*.12);if(still){b.rem=Math.max(0,b.rem-dt);if(NB.live())b.freeze=Math.max(-.03,b.freeze-dt)}/* what was really stopped is taken out */b.shake*=Math.exp(-dt*1.1);b.sv=Math.max(0,b.sv-2.6*dt);b.kickT-=dt;b.glare*=Math.exp(-dt*4.2);b.crit=Math.max(0,b.crit-dt*2.4)};
let lastT=-1;
const flush=dt=>{refill(Math.min(dt,.1),NB.time===lastT);if(later.length)cutsDue(dt);const f=R.gl.info.render.frame,drawn=f!==lastF;lastF=f;if(warm>0&&drawn)warm--;
  if(NB.time===lastT&&dt>0&&NB.live())drift+=Math.min(dt,.05)*.45;lastT=NB.time;
  U.time.value=now();const h=NB.hero;if(h&&h.alive)U.hero.value.set(h.x,(h.y||0)+.95,h.z,1);else U.hero.value.w=0;
  U.sunD.value.copy(R.sun.position).sub(R.sun.target.position).normalize();U.sunC.value.copy(R.sun.color).multiplyScalar(R.sun.intensity/Math.PI);U.sky.value.copy(R.hemi.color).multiplyScalar(R.hemi.intensity/Math.PI);U.gnd.value.copy(R.hemi.groundColor).multiplyScalar(R.hemi.intensity/Math.PI);
  veilStep(dt);for(const L of layers)L.flush(drawn)};
const glow=(vs,fs,o)=>new T.ShaderMaterial(Object.assign({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor},o));
const grid=(nx,x0,y0)=>{const g=new T.BufferGeometry(),p=[],ix=[];for(let i=0;i<=nx;i++)for(let j=0;j<2;j++)p.push(x0+(1-x0)*i/nx,y0+(1-y0)*j,0);for(let i=0;i<nx;i++){const a=i*2;ix.push(a,a+2,a+3,a,a+3,a+1)}g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
const DEAD="gl_Position=vec4(2.,2.,2.,1.);",BIAS=b=>`gl_Position=projectionMatrix*mv;{vec4 bq=projectionMatrix*(mv+vec4(0.,0.,${b},0.));gl_Position.z=bq.z/bq.w*gl_Position.w;}`;
const FH=`precision highp float;uniform float time;uniform sampler2D noi;
vec4 N(vec2 p){return textureLod(noi,p,0.);}
#define ss smoothstep
#define TAU 6.2831853
`;

/* ---- the greatest moments: brush strokes of ink close in from the edges and point at the blow. The middle stays clear for foes, numbers and warnings ---- */
const VU=Object.assign({at:{value:new T.Vector3(0,0,1.78)},vk:{value:new T.Vector3(0,0,0)}},U),VEIL={k:0,t:9,hold:.1,out:.25,x:0,z:0},VP=new T.Vector3();
const veil=new T.Mesh(new T.PlaneGeometry(2,2),glow("varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}",FH+`uniform vec3 at,vk;varying vec2 p;
void main(){vec2 q=(p-at.xy)*vec2(at.z,1.);float d=length(q),an=atan(q.y,q.x)/TAU,o=vk.y;
 float b=N(vec2(an*2.+o,.31+o)).r,f=N(vec2(an*9.+o,d*.10+o)).r,g=N(vec2(an*26.+o,d*.06)).r;
 float s=ss(.0,.75,d-mix(.72,1.28,b)),t=ss(.46,.66,f)*ss(-.12,.55,d-mix(.62,.98,g));
 float a=clamp(s*.85+t*.62*(1.-s*.6),0.,.9)*vk.x;if(a<.004)discard;gl_FragColor=vec4(vec3(.013,.010,.009)*a,a);}`,{uniforms:VU,depthTest:false}));
veil.frustumCulled=false;veil.renderOrder=40;veil.userData.shared=veil.userData.noInk=true;NB.scene.add(veil);
const darken=(k,hold,out,x,z)=>{const V=VEIL;if(V.t<V.hold+V.out&&V.k*clamp(1-(V.t-V.hold)/V.out,0,1)>k)return;V.k=k;V.t=0;V.hold=hold;V.out=out;V.x=x;V.z=z;VU.vk.value.y=rnd()};
const veilStep=dt=>{const V=VEIL;V.t+=dt;const a=V.k*Math.min(1,.55+V.t*14)*clamp(1-(V.t-V.hold)/V.out,0,1);veil.visible=warm>0||a>.004;if(!veil.visible)return;VU.vk.value.x=a;const c=NB.camera;VP.set(V.x,.8,V.z).project(c);VU.at.value.set(clamp(VP.x,-.55,.55),clamp(VP.y,-.4,.4),c.aspect)};

/* ---- particles. i0 pos,birth i1 vel,life i2 size0,size1,rot,spin i3 rgb,alpha i4 sprite,add,gravity,drag i5 centre xz,swirl,pull i6 stretch,erode,fadeIn,hot ---- */
const LP=new Layer(7,{r:[7000,false],i:[420,true]},grid(1,-1,-1),[glow(`
attribute vec4 i0,i1,i2,i3,i4,i5,i6;uniform float time;uniform vec4 hero;varying vec2 vU;varying vec4 vC,vM;
vec3 at(float t){float dr=i4.w,d=dr>.001?(1.-exp(-dr*t))/dr:t;vec3 p=i0.xyz+i1.xyz*d;p.y-=i4.z*(dr>.001?(t-d)/dr:.5*t*t);
 float k=t/i1.w,a=i5.z*t,s=1.-i5.w*k*k,c=cos(a),n=sin(a);vec2 q=p.xz-i5.xy;p.xz=i5.xy+vec2(q.x*c-q.y*n,q.x*n+q.y*c)*s;
 if(i4.z>2.&&p.y<.05)p.y=.05+.32*abs(sin(p.y*2.2))*exp(p.y*.7);return p;}
void main(){float t=time-i0.w,L=i1.w;if(t<0.||t>=L){${DEAD}return;}
 float k=t/L,e=1.-(1.-k)*(1.-k),s=mix(i2.x,i2.y,e),gl=0.;vec3 p=at(t);vec4 mv=viewMatrix*vec4(p,1.);vec2 c=position.xy,o;
 if(i6.x>0.){vec2 dv=(viewMatrix*vec4(at(t+.012)-p,0.)).xy/.012;float l=length(dv);dv=l>.0001?dv/l:vec2(1.,0.);o=dv*(c.x*(s+i6.x*l)-i6.x*l)+vec2(-dv.y,dv.x)*c.y*s;}
 else{float a=i2.z+i2.w*t,f=1.;if(i6.x<0.){f=cos(i2.w*1.6*t+i2.z*3.);gl=pow(abs(sin(i2.w*1.6*t+i2.z*3.)),18.)*(1.-k);f=max(abs(f),.16);}vec2 q=vec2(c.x,c.y*f)*s;o=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));}
 float al=i3.w*(i6.z>0.?smoothstep(0.,i6.z,k):1.)*(1.-smoothstep(.55,1.,k));
 if(hero.w>0.){vec2 h=(viewMatrix*vec4(hero.xyz,1.)).xy;al*=mix(1.,mix(.28,1.,smoothstep(.35,1.3,length(mv.xy-h)/(.55+s*.55))),smoothstep(.28,.6,s));}
 mv.xy+=o;${BIAS("min(s,1.4)*.75+.12")}
 float n=floor(i4.x+.5);vU=(vec2(mod(n,8.),floor(n/8.))+c*.5+.5)/vec2(8.,4.);vC=vec4(i3.rgb*(1.+gl*2.5),al);vM=vec4(i4.y*(1.-gl*.3),i6.y>0.?i6.y*k:-1.,i6.y,i6.w);}`,`
precision highp float;uniform sampler2D atlas;varying vec2 vU;varying vec4 vC,vM;
void main(){vec2 s=texture2D(atlas,vU).rg;float a=s.r;if(vM.y>=0.)a=smoothstep(vM.y*.85,vM.y*.85+mix(1.,.5,vM.z),s.r);a*=vC.a;if(a<.004)discard;
 vec3 c=vM.w<0.?vC.rgb*mix(1.,.25+1.5*s.g,-vM.w):vC.rgb+(vC.rgb/max(.001,max(vC.r,max(vC.g,vC.b)))*.45+vec3(.55,.5,.42))*(s.g*vM.w);gl_FragColor=vec4(c*a,a*(1.-vM.x));}`)],20);
let PD=LP.d,pl=0,bud=400,Q=1;
/* particle kinds: sp sprite, add glow share, gr gravity, dr drag, st stretch (>0 along velocity, <0 tumbling), er erosion, hot white core (<0 shaded facets), fin fade in, rot, spin */
const K={
 spark:{sp:S.streak,add:.9,gr:17,dr:1.6,st:.026,hot:1.1}, ray:{sp:S.streak,add:1,gr:0,dr:5,st:.05,hot:.8}, needle:{sp:S.streak,add:.9,gr:0,dr:7,st:.035,hot:1.2},
 mote:{sp:S.soft,add:1,gr:-1.1,dr:1.6,hot:1.3,fin:.18}, still:{sp:S.soft,add:1,gr:0,dr:2,hot:1,fin:.2}, glow:{sp:S.soft,add:.9,gr:0,dr:0,hot:.35}, star:{sp:S.star,add:1,gr:0,dr:0,hot:1.3,rot:[-.25,.25]},
 flare:{sp:S.star,add:1,gr:0,dr:0,hot:.35,rot:[.5,.8]},
 flame:{sp:S.flame,add:.72,gr:-5,dr:2.4,er:1,hot:1,rot:[-.35,.35],spin:.8}, fire:{sp:S.smoke,add:.45,gr:-2.5,dr:4,er:1,hot:.28,spin:1.4}, smoke:{sp:S.smoke,add:0,gr:-1,dr:2.2,er:.85,hot:-.7,spin:.7,fin:.12},
 dustp:{sp:S.smoke,add:0,gr:0,dr:3.6,er:.7,hot:-.35,spin:.5,fin:.2},
 mist:{sp:S.smoke,add:.25,gr:-.15,dr:2.4,er:.55,hot:-.4,spin:.5,fin:.15}, dark:{sp:S.smoke,add:0,gr:-.5,dr:3,er:.9,hot:-.3,spin:1.2},
 chunk:{sp:S.chunk,add:0,gr:20,dr:.7,st:-1,hot:-1,spin:9}, facet:{sp:S.facet,add:.18,gr:17,dr:.8,st:-1,hot:-.9,spin:8}, ice:{sp:S.facet,add:.4,gr:11,dr:2.6,hot:-.7,spin:3}, snow:{sp:S.snow,add:.8,gr:1.4,dr:2.4,hot:.6,spin:2},
 leaf:{sp:S.leaf,add:0,gr:2.6,dr:2,st:-1,hot:-.9,spin:5}, drop:{sp:S.drop,add:.12,gr:16,dr:.6,st:.022,hot:.7}, bubble:{sp:S.bubble,add:.45,gr:-2.2,dr:1.8,hot:.7,fin:.15},
 ink:{sp:S.drop,add:0,gr:15,dr:.8,st:.024,hot:-.25}, blot:{sp:S.blot,add:0,gr:0,dr:7,er:.45,hot:-.5}, wash:{sp:S.wash,add:0,gr:-.5,dr:3.2,er:.55,hot:-.4,spin:.5,fin:.05},
 cloud:{sp:S.cloud,add:0,gr:-.25,dr:3.4,hot:-1,rot:[-.22,.22],fin:.08}, petal:{sp:S.petal,add:.05,gr:1.8,dr:2.2,st:-1,hot:-.8,spin:3}, flake:{sp:S.flake,add:.3,gr:3.4,dr:2.4,st:-1,hot:-.9,spin:6},
 charm:{sp:S.charm,add:0,gr:1.3,dr:2.4,st:-1,hot:-1,rot:[-.5,.5],spin:2.4}, page:{sp:S.page,add:0,gr:1.5,dr:2.2,st:-1,hot:-1,rot:[-.5,.5],spin:2.6}, foam:{sp:S.foam,add:.06,gr:7,dr:1.5,hot:-.75,spin:3},
 fly:{sp:S.fly,add:.08,gr:-.7,dr:1.5,st:-1,hot:-.85,rot:[-.5,.5],spin:1.7}, frond:{sp:S.frond,add:0,gr:2.2,dr:1.8,st:-1,hot:-.9,spin:4}, hair:{sp:S.hair,add:.45,gr:1.6,dr:2.6,hot:.5,spin:4},
 fox:{sp:S.fox,add:.75,gr:-1.8,dr:2,er:.4,hot:.9,rot:[-.3,.3],fin:.1}, eye:{sp:S.eye,add:.85,gr:0,dr:0,hot:.6,rot:[0,0]}, moon:{sp:S.moon,add:.5,gr:0,dr:0,hot:-.6,rot:[0,0]}, bone:{sp:S.bone,add:0,gr:15,dr:.8,hot:-.9,spin:10},
 dab:{sp:S.dab,add:.25,gr:0,dr:7,st:.03,hot:-.35},
 curl:{sp:S.curl,add:.55,gr:0,dr:3,hot:.5,spin:11,fin:.1}, wisp:{sp:S.wisp,add:.85,gr:-1.4,dr:1.1,st:.05,hot:1,fin:.12}, rune:{sp:S.rune,add:.85,gr:-.7,dr:1.5,hot:.5,rot:[-.3,.3],fin:.15}, ring:{sp:S.ring,add:.9,gr:0,dr:0,hot:.8}, glint:{sp:S.glint,add:.9,gr:-.6,dr:2,hot:1,rot:[0,0]}
};
for(const k in K){const o=K[k];K[k]=Object.assign({sp:0,add:1,gr:0,dr:0,st:0,er:0,hot:0,fin:0,rot:null,spin:0},o)}
/* one particle: kind, position, velocity, life, size start and end, colour, intensity, alpha, delay */
function E(k,x,y,z,vx,vy,vz,L,s0,s1,c,I=1,al=1,dl=0,sec="r"){
  /* what glows is gone within .2 s and rises less: white and yellow numbers stand above the heads and need a calm ground */
  if(tk!==1&&sec==="r"){L*=tk;const gl=k.add>.2;if(gl&&L>.2)L=.14+.06*rnd();dl*=tk;vx*=tv;vy*=gl?tv*.7:tv;vz*=tv}
  const o=pl=LP.put(sec),d=PD,t=now()+dl;if(sec==="r"){bud--;if(t+L>LP.until)LP.until=t+L}
  d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=t;d[o+4]=vx;d[o+5]=vy;d[o+6]=vz;d[o+7]=L;d[o+8]=s0;d[o+9]=s1;d[o+10]=k.rot?rr(k.rot[0],k.rot[1]):rnd()*TAU;d[o+11]=k.spin?k.spin*rr(.5,1.2)*(rnd()<.5?-1:1):0;
  d[o+12]=c[0]*I;d[o+13]=c[1]*I;d[o+14]=c[2]*I;d[o+15]=al;d[o+16]=k.sp;d[o+17]=k.add;d[o+18]=k.gr;d[o+19]=k.dr;d[o+20]=0;d[o+21]=0;d[o+22]=0;d[o+23]=0;d[o+24]=k.st;d[o+25]=k.er;d[o+26]=k.fin;d[o+27]=k.hot;
}
/* turns the last particle around (cx,cz) with w rad/s and pulls it in by `pull` 0..1 over its life */
const swirl=(cx,cz,w,pull=0)=>{PD[pl+20]=cx;PD[pl+21]=cz;PD[pl+22]=w;PD[pl+23]=pull};
/* billboard for this tick only */
const B=(k,x,y,z,s,rot,c,I,al)=>{E(k,x,y,z,0,0,0,1e6,s,s,c,I,al,0,"i");PD[pl+3]=now();PD[pl+10]=rot;PD[pl+11]=0;PD[pl+18]=0;PD[pl+26]=0;if(k.st>0)PD[pl+24]=0};
/* particle count scaled by quality and the running budget */
const cnt=n=>{const v=n*Q*(bud>0?1:.35);return Math.floor(v+rnd())};

/* ---- ground programs share one layout. i0 x,z,ang,birth i1 halfX,halfZ,offsetZ,life i2 rgb,alpha i3 rgb2,type i4 a,b,c,d i5 seed,add,k(<0 = by age),y ---- */
const GV=`attribute vec4 i0,i1,i2,i3,i4,i5;uniform float time;varying vec2 vP;varying vec4 vC,vD,vE,vK;
void main(){float t=time-i0.w,L=i1.w;if(t<0.||t>=L){${DEAD}return;}vP=vec2(position.x*i1.x,position.y*i1.y+i1.z);float s=sin(i0.z),c=cos(i0.z);
 vec4 mv=viewMatrix*vec4(i0.x+vP.x*c+vP.y*s,i5.w,i0.y-vP.x*s+vP.y*c,1.);${BIAS(".16")}vC=i2;vD=i3;vE=i4;vK=vec4(i5.z<0.?t/L:i5.z,t,i5.x,i5.y);}`;
const GF=FH+`varying vec2 vP;varying vec4 vC,vD,vE,vK;
void main(){vec2 p=vP;float d=length(p),an=atan(p.x,p.y),k=vK.x,t=vK.y,sd=vK.z,ty=floor(vD.w+.5),al=vC.a,a=0.,px=max(fwidth(d),.002),R=max(vE.x,.01);vec3 c=vC.rgb,c2=vD.rgb,o=vec3(0.);
`;
/* A: telegraphs 0-3, shock ring 4, glow 5, flash disc 6, sigil 8, mark 9, hero foot 10, danger dot 11 */
const LA=new Layer(6,{i:[150,true],r:[110,false],w:[44,true],v:[24,false]},grid(1,-1,-1),[glow(GV,GF+`
 if(ty<3.5){float s,f,L=R,md=vE.z,foe=min(vE.w,1.),dead=step(1.5,vE.w),last=fract(vE.w)*1.05,
   gold=dead>.5?step(2.995,vE.w)*step(1.-.714*(1.-last),k):step(1.002,vE.w)*step(fract(vE.w)/.49,k);const vec3 GO=vec3(.62,.57,.05);/* gold: the blow can be struck back now */
  if(ty<.5){s=d-R;f=d/R;}
  else if(ty<1.5){float h=vE.y*.5,q=abs(an)-h;s=h>3.1?d-R:max(d-R,abs(q)<1.57?sin(q)*d:(q>0.?d:-d));f=d/R;}
  else if(ty<2.5){vec2 q=abs(p-vec2(0.,R*.5))-vec2(vE.y*.5,R*.5);s=max(q.x,q.y);f=clamp(p.y/R,0.,1.);}
  else{s=max(d-R,vE.y-d);L=max(.05,R-vE.y);f=clamp((d-vE.y)/L,0.,1.);}
  px=max(fwidth(s),.002);float in_=ss(px,-px,s);
  /* a deadly blow: a thick rim on the ground, a second one closes in from outside and meets it when the blow lands. In the last moment to dodge the whole ground flashes. last: share of the time when that begins */
  if(md<.5&&dead>.5){float beat=.5+.5*sin(t*13.),now=step(last,k)*step(.01,last),fl=.5+.5*sin(t*52.),bw=.15,bor=ss(bw+px,bw-px,abs(s+bw)),
    hat=ss(.5,.58,abs(fract((p.x+p.y)*.85-time*.9)-.5)*2.);
   float fa=in_*(.34+.08*beat+.2*now*fl);o=c*.7*fa;a=fa;float st=in_*hat*(.5-.3*now*fl);o=mix(o,vec3(.05,.004,.004),st);a=mix(a,1.,st);o=mix(o,c2,in_*now*fl*.42);a=mix(a,1.,in_*now*fl*.42);
   float far=(1.-k)*(1.-k)*1.5+.02,cw=.07+.06*k,cl_=ss(cw+px,cw-px,abs(s-far))*ss(0.,.12,k);
   float ha=exp(-max(s,0.)*3.2)*(1.-in_)*(.35+.35*now);o+=c*ha*.5;a=min(1.,a+ha*.3);
   float ed=ss(.075+px,.075-px,abs(s-.02));o=mix(o,vec3(.05,.004,.004),ed);a=mix(a,1.,ed);
   o=mix(o,mix(mix(c*1.05,c2,now*fl),GO,gold),bor);a=mix(a,1.,bor);
   float cb=ss(cw+.08+px,cw+.08-px,abs(s-far))*ss(0.,.12,k);o=mix(o,vec3(.05,.004,.004),cb);a=mix(a,1.,cb);
   o=mix(o,mix(c2,GO,gold),cl_);a=mix(a,1.,cl_);float g=min(1.,t*10.);o*=g;a*=g;}
  else if(md<.5){float bw=mix(.03,.042,foe),bor=ss(bw+px,bw-px,abs(s+bw)),fl=ss(px/L,-px/L,f-k),late=ss(.72,.8,k)*(.5+.5*sin(t*34.)),
    hat=ss(.62,.72,abs(fract(f*L*.8-time*.8)-.5)*2.),fr=exp(-abs(f-k)*L*7.)*in_;
   float fa=in_*mix(.10+.13*fl,.07+.13*fl+.05*hat+.07*late*fl,foe);o=c*(.5+.42*fl+.3*hat*foe+.4*late*fl)*fa;a=fa;
   o+=mix(c,c2,.35)*fr*mix(.4,.34,foe);a=min(1.,a+fr*.35);float ha=exp(-max(s,0.)*6.)*(1.-in_);o+=c*ha*mix(.25,.1,foe);a=min(1.,a+ha*.1*foe);
   float ba=bor*mix(.75,.86,foe);o=mix(o,mix(c2*.9,c*(.8+late*.5),foe),ba);a=mix(a,1.,ba);float ed=ss(.03+px,.03-px,abs(s-.012))*foe;o=mix(o,vec3(.1,.012,.008),ed);a=mix(a,1.,ed);
   float gi=ss(.17+px,.17-px,abs(s+.07))*gold;o=mix(o,vec3(.07,.03,.004),gi);a=mix(a,1.,gi);float gb=ss(.12+px,.12-px,abs(s+.07))*gold;o=mix(o,GO,gb);a=mix(a,1.,gb);float g=min(1.,t*9.);o*=g;a*=g;}
  else if(md<1.5){float e=1.-k,s2=s-k*.3,i2=ss(.05,-.05,s2),b=ss(.12,0.,abs(s2+.03));o=(mix(c,vec3(1.,.8,.7),e*e*.45)*.95*i2*e*e*e+c2*1.6*b*e*e);a=(i2*.45*e*e*e+b*e*e)*.85;}
  else{float n=N(p*.35+sd).r,e=ss(k-.1,k+.25,n);a=in_*.25*e*(1.-k);o=mix(c,vec3(.4),.6)*a;}}
 else if(ty<4.5){float b=vE.y,sy=floor(vE.z+.5),e=1.-pow(1.-k,3.),n=N(vec2(an/TAU*2.+sd,d*.12-t*.35)).r,dd=d,r=mix(.12,1.,e)*R,th=b*(1.-k*.72)+.02,m=1.;
  if(sy==0.){r+=(n-.5)*R*.05;}else if(sy==1.){r+=(n-.5)*R*.3;}else if(sy==2.){r*=1.+.035*sin(an*13.+n*5.+sd*9.);m=.75+.5*ss(.5,.7,n);}else if(sy==10.){float f=cos(an);dd=d*mix(1.9,1.,ss(-.5,.95,f));m=ss(.05,.8,f)*1.25;}
  else if(sy==3.){float w=TAU/18.,q=mod(an+sd*6.,2.*w)-w;dd=d*cos(q)/cos(w)*1.02;m=.65+.6*step(.5,fract((an+sd*6.)/(4.*w)));}
  else if(sy==4.){r*=1.+.09*pow(abs(sin(an*10.+sd)),6.);}else if(sy==5.){r=R*mix(1.,.06,k*k);r+=(n-.5)*R*.18;}
  else if(sy==6.){r+=(n-.5)*R*.22;m=.6+.7*n;}else if(sy==7.){r*=1.+.07*sin(an*8.+sd*9.);}
  else if(sy==9.){m=ss(.38,.62,N(vec2(an/TAU+t*.9+sd,.4+d*.02)).r)*1.5;}
  float x=(dd-r)/th,g=x>0.?ss(.45,0.,x):exp(x*1.5);if(sy==5.)g=x<0.?ss(-.45,0.,x):exp(-x*1.1);
  if(sy==2.){float y=(dd-r*.8)/th;g=max(g*.8,.75*exp(-y*y*9.)*ss(.42,.6,N(vec2(an/TAU*3.+sd,.7)).r));}if(sy==8.){float y=(dd-r*.72)/th,z=(dd-r*.45)/th;g=max(exp(-x*x*5.),max(.7*exp(-y*y*6.),.45*exp(-z*z*7.)));}
  g*=ss(k*1.15-.3,k*1.15+.12,n+.12)*m*ss(R*1.29,R*1.12,d);float br=N(vec2(an/TAU*2.+sd*3.,x*.24+sd)).r;g*=mix(1.,ss(.2,.62,br+.22*(1.-k)),.72);float ik=exp(-pow((x-.4)*4.,2.))*ss(.3,.6,br+.1*(1.-k))*m*(1.-k)*al;float hot=exp(-x*x*26.)*(sy==5.?.35:1.),f=(1.-k)*al;o=(mix(c2,c,ss(-1.8,0.,x))*1.1+mix(c,vec3(1.,.93,.8),.6)*hot*.42*(1.-k))*g*f*(1.-ik*.6);a=max(min(1.,g*f*(1.-vK.w*.8)),ik*.6);}
 else if(ty<5.5){float g=exp(-d*d/(R*R)*4.)*(1.-ss(.75,1.,d/R));if(vE.y>.5)g*=(1.-k)*(1.-k);o=c*g*al;a=g*al*(1.-vK.w);}
 else if(ty<6.5){float n=N(p*.22+sd).r,f=1.-k,g=ss(R,R*.35,d)*ss(k*1.1-.45,k*1.1+.35,n+.1)*f*al;o=mix(c,vec3(1.,.96,.9),f*f*f*.2)*g*(.4+.4*f);a=g*(1.-vK.w*.8);}
 else if(ty<8.5){float n=max(3.,vE.z),w=TAU/n,sp=vE.w,l=0.,pr=vE.y,a1=an+time*sp,a2=an-time*sp*.7,lw=.02+px*.5;
  l=max(l,ss(lw+px,lw-px,abs(d-R*.97)));l=max(l,.8*ss(lw+px,lw-px,abs(d-R*.74)));
  float q=mod(a1,w)-w*.5,e1=d*cos(q)-R*.74*cos(w*.5);l=max(l,.75*ss(lw+px,lw-px,abs(e1)));q=mod(a1+w*.5,w)-w*.5;e1=d*cos(q)-R*.74*cos(w*.5);l=max(l,.75*ss(lw+px,lw-px,abs(e1)));
  float tk=abs(fract(a2/TAU*n*3.)-.5)*TAU/(n*3.)*d;l=max(l,ss(.03+px,.03-px,tk)*step(R*.8,d)*step(d,R*.91));
  if(pr>=0.){float u=(an+3.14159)/TAU;l=max(l,1.5*ss(.035+px,.035-px,abs(d-R*.86))*step(u,pr));}
  float g=exp(-pow(d/R*1.6,2.))*.12;if(vK.z>=1.)l*=1.-k;o=(c*1.35*l+c*g)*al;a=l*.55*al*(1.-vK.w*.6);}
 else if(ty<9.5){float q=mod(an+time*1.1,TAU/4.)-TAU/8.,b=ss(.05+px,.05-px,abs(d-R))*ss(.5,.42,abs(q)),n=ss(.09+px,.09-px,abs(q)*d+max(0.,abs(d-R*.86)-.02)*.6)*step(R*.68,d)*step(d,R);float l=max(b,n);o=c*1.5*l*al;a=l*al;}
 else if(ty<10.5){float b=ss(.028+px,.028-px,abs(d-R)),h=abs(an),q=R*1.42-d-h*R*.75,ch=ss(-px,px,q)*step(R*1.1,d)*ss(.55,.5,h);float l=max(b*.7,ch);a=l*al;o=c*a*1.1;float g=ss(R*1.5,R*.3,d)*.12*al;o+=c*g*.6;a+=g*.3;}
 else{float b=ss(.045+px,.045-px,abs(d-R*.82)),i=ss(R*.8,R*.3,d);o=c*(b*1.2+i*.35)*al;a=(b+i*.45)*al;}
 if(max(a,max(o.r,max(o.g,o.b)))<.003)discard;gl_FragColor=vec4(o,clamp(a,0.,1.));}`)],12);
/* D: decals, one design per school. a = radius, b = school */
const LD=new Layer(6,{r:[64,false]},grid(1,-1,-1),[glow(GV,GF+`
 float gr=1.-pow(1.-min(t/.16,1.),3.),q=d/(R*mix(.35,1.,gr)),y=floor(vE.y+.5);if(q>1.25)discard;vec2 u=p/R;
 vec4 n=N(u*.32+sd),m=N(u*.9+sd*1.7),ra=N(vec2(an/TAU+sd,q*.2+sd));float fade=1.-ss(.55,1.,k),heat=exp(-t*3.2),e,l;
 if(y<.5){e=q+(m.r-.5)*.5;l=ss(.17*(1.15-q),.02,n.b)*ss(1.,.5,e);float du=ss(1.,.2,e)*.32*m.r;a=max(l*.85,du);o=vec3(.02,.016,.014)*a+vec3(1.,.55,.2)*l*heat*heat*.9;}
 else if(y<1.5){e=q+(m.r-.5)*.75;l=ss(1.,.4,e);float rim=ss(0.,.45,l)*ss(1.,.4,l),v=ss(.13,0.,n.b)*l;a=l*.8;o=vec3(.012,.007,.006)*a+c*(rim*1.3+v*1.5)*(heat+.3*ss(.4,.75,N(u*.7+t*.05).r)*(1.-k));}
 else if(y<2.5){e=q+(m.r-.5)*.5+(ra.r-.5)*.25;l=ss(.95,.88,e);float rp=sin(q*19.-t*7.)*exp(-t*1.6),fm=ss(.80,.88,e)*ss(.97,.9,e)*ss(.35,.6,N(u*2.1+sd).r);a=l*(.42+.2*m.r);o=mix(c2*.35,c2,.35+.3*n.r)*a+c*l*(ss(.55,.95,rp)*.5+heat*.16)+vec3(.86,.97,.95)*fm*(.5+heat*.5);a=max(a,fm*.75);}
 else if(y>10.5){float w=an/TAU*7.+(N(vec2(an/TAU+sd,.2)).r-.5)*1.5,dl=abs(fract(w)-.5)*TAU/7.*d,zz=(N(vec2(q*.7+sd,floor(w)*.13)).r-.5)*.34*d;float ln=ss(.13*(1.12-q),.02,abs(dl*1.-abs(zz)*.8))*ss(1.02,.7,q);e=q+(m.r-.5)*.55;l=max(ln,ss(.13*(1.1-q),.015,n.b)*ss(.9,.35,e));float du=ss(.95,.15,e)*.42*m.r;a=max(l*.95,du);o=vec3(.02,.013,.011)*a+(c*.9+vec3(.5,.12,.02))*l*ss(.75,.05,q)*(heat*1.3+.16*(1.-k));if(vE.y>y+.2){float co=ss(.045*(1.12-q),.0,abs(dl*1.-abs(zz)*.8))*ss(.95,.3,q);o=vec3(.02,.013,.009)*a+mix(c2,c,ss(.6,.1,q))*co*ss(.9,.05,q)*(heat*1.5+.10*(1.-k));}}
 else if(y>9.5){e=q+(ra.r-.5)*.55;l=ss(1.,.7,e);float w=TAU/6.,g=abs(mod(an+sd,w)-w*.5),yy=d*sin(g),xx=d*cos(g),br=abs(fract(xx/R*7.-yy/R*7.)-.5);float arm=max(ss(.05,.01,yy),ss(.2,.05,br)*ss(.24*R*(1.-q*.7),0.,yy)*.7);
  a=l*.5+arm*l*.35;o=mix(c2,c,.55+.4*m.r)*a*.8+(ss(.12,0.,n.b)*.35+arm*.8)*l*c*(1.+heat);}
 else if(y<3.5){float w=an/TAU*11.+(N(vec2(an/TAU+sd,.2)).r-.5)*1.4,id=fract(sin(floor(w)*91.7+sd*37.)*43758.5),f=fract(w),l1=min(f,1.-f)*TAU/11.*d,z=q*3.1+id*.8,g=fract(z),l2=min(g,1.-g)/3.1*R,fc=fract(sin((floor(w)+floor(z)*17.)*12.98+sd*9.)*43758.5);
  l=ss(.035,0.,min(l1,l2))*ss(1.05,.85,q);a=l*.8+ss(1.,.8,q)*(.08+.16*fc);o=mix(c,vec3(.65,.95,.9),fc)*(l*1.1+ss(1.,.8,q)*(.05+.35*pow(fc,4.)+heat*.5*fc));}
 else if(y<4.5){float r1=ss(.05,.01,abs(q-.93)),r2=ss(.035,.008,abs(q-.52)),rs=ss(.55,.9,cos(an*12.))*step(.56,q)*step(q,.88)*ss(.9,.6,q),in_=ss(.5,0.,q);l=max(max(r1,r2),rs);a=l*.35+in_*.1;float dm=.22+.78*exp(-t*2.6);o=c*(l*(.6+heat*1.5)+in_*(.2+heat))*dm;a*=dm;}
 else if(y<5.5){float n2=N(vec2(an/TAU*3.+sd,.6)).r;e=q*mix(1.,.8,gr)+(n2-.5)*.85*q+(m.r-.5)*.2;l=ss(.86,.74,e);float rim=ss(.6,.8,e)*ss(1.,.82,e);a=l*.86;o=vec3(.012,.006,.024)*a+c*rim*(.7+heat)+c2*l*m.r*.3;if(vE.y>y+.2){a=l*.95;o=vec3(.020,.013,.008)*a;}}
 else if(y<6.5){e=q+(m.r-.5)*.55+(n.g-.35)*.55;l=ss(.92,.84,e);float rim=ss(.7,.88,e)*l;vec4 bb=N(u*.6+vec2(0.,t*.02));a=l*.72;o=mix(c2*.55,c*.8,rim*.7+.5*ss(.3,.12,bb.g)*step(.6,bb.a))*a+vec3(.8,1.,.6)*ss(.62,.7,m.r)*l*.12;}
 else if(y<7.5){float w=an/TAU*7.+(N(vec2(an/TAU+sd,q*.5)).r-.5)*1.1+sd,dl=abs(fract(w)-.5)*TAU/7.*d,mo=ss(1.,.3,q+(m.r-.5)*.9);l=ss(.1*(1.25-q),.02,dl)*ss(1.05,.85,q)*step(q,1.05*gr);vec4 fq=N(u*.8+sd);float fl=ss(.15,.07,fq.g)*mo*step(.72,fq.a);a=mo*.42+l*.55;o=mix(c2*.7,c*.6,m.r)*mo*.42+c2*.35*l+vec3(1.,.9,.45)*fl*.8;a=max(a,fl*.8);}
 else if(y<8.5){float w=sin(q*17.-t*6.);l=ss(.55,.95,w)*ss(1.05,.2,q);a=l*.2+ss(1.,0.,q)*.1;o=c*l*(.5+heat)*(1.-k)+c*ss(1.,0.,q)*.12;}
 else{float w=sin(an*3.+q*8.+sd*6.);l=ss(.45,.95,w)*ss(1.05,.7,q)*ss(.05,.3,q)*ss(.3,.6,ra.r+.12);a=l*.4;o=mix(c,vec3(.6,.62,.66),.4)*l*(.4+heat*.8);}
 fade*=al*mix(.42,1.,exp(-t*1.6))*ss(1.24,1.02,q);if(a+o.r+o.g+o.b<.004)discard;gl_FragColor=vec4(o*fade,clamp(a*fade,0.,1.));}`)],10);
/* Z: zones 0 (a radius, b look, c foe, d activity) and arrival marks 1 (b region) */
const LZ=new Layer(6,{i:[56,true],r:[40,false]},grid(1,-1,-1),[glow(GV,GF+`
 float q=d/R,y=floor(vE.y+.5),l=0.,T=time,m;vec2 u=p*.16+sd;if(q>1.12)discard;float in_=ss(1.,.97,q);
 if(ty<.5){
 if(y<.5){vec4 n=N(u+vec2(T*.03,T*.02)),e=N(u*2.3-vec2(T*.04,0.));l=n.r*.6+e.r*.4;a=in_*(.10+.12*l);o=c*in_*(ss(.45,1.,q)*.22+ss(.35,.9,l)*.16);}
 else if(y<1.5){vec2 fp=vec2(p.x+(N(p*.12+T*.05).r-.5)*1.1,p.y);vec4 n=N(vec2(fp.x*.34,fp.y*.15-T*.26)+sd),e=N(vec2(fp.x*.6,fp.y*.27-T*.44)+sd*2.);float w=q+(N(vec2(an/TAU*2.+sd,T*.13)).r-.5)*.26;m=ss(1.02,.9,w);float h=ss(.36,.9,n.r*.62+e.r*.5+(1.-q)*.12),ln=ss(.10,.02,abs(h-.52))*.8,tp=ss(.12,.02,abs(h-.8));a=m*(.42+.5*h);o=(vec3(.10,.018,.012)*(1.-h)+mix(c2,c,h)*h*.85+vec3(1.,.72,.26)*ss(.72,1.,h)*.35+c*tp*.25)*m*(1.-ln*.55);if(vE.z<.5){float br=(1.-h)*.12+h*.95;o=(mix(vec3(.012,.05,.26),vec3(.16,.48,1.),clamp(br,0.,1.))*(.30+.75*br)+vec3(1.,.90,.62)*ss(.66,.98,h)*.75+vec3(.45,.75,1.)*tp*.35)*m*(1.-ln*.4);}}
 else if(y<2.5){vec4 n=N(u*1.1),e=N(u*2.7+.3);float w=q+(N(vec2(an/TAU+sd,.5)).r-.5)*.22;m=ss(1.,.93,w);a=m*(.34+.18*n.r);o=mix(c2,c,.45+.5*n.r)*a*.75+(ss(.1,0.,n.b)*.55+ss(.09,0.,e.b)*.22)*c*m;o+=vec3(1.)*pow(e.a,24.)*.5*m*(.5+.5*sin(T*3.+n.a*30.));}
 else if(y<3.5){float r1=pow(.5+.5*cos(an*8.+T*.35),5.),r2=pow(.5+.5*cos(an*5.-T*.5+1.),7.);l=(r1*.3+r2*.25)*ss(0.,.35,q)*(1.-q*.55)+ss(.03,.0,abs(q-.62))*.5+ss(.02,.0,abs(q-.58))*.3;a=in_*(.1+l*.15);o=c*in_*(l*.75+.12*(1.2-q));}
 else if(y<4.5){vec4 n=N(u*.9+vec2(T*.02,-T*.015)),e=N(u*1.8-vec2(T*.03,T*.01));float g=ss(.34,.1,n.g+(e.r-.5)*.25),w=q+(n.r-.5)*.2;m=ss(1.,.92,w);a=m*.66;o=(mix(c2*.35,c2*.9,e.r)+c*g*.55+c*ss(.05,.0,abs(n.g-.27))*.35)*a;}
 else if(y<5.5){float g=N(vec2(an/TAU*2.+q*.9-T*.45,q*.7+T*.1)).r,h=N(vec2(an/TAU*3.+q*1.4-T*.8,q*.5)).r;l=ss(.5,.8,g)*.6+ss(.58,.85,h)*.6;l*=ss(.04,.3,q);a=in_*(.16+l*.4);o=in_*(c*l*.55+c2*.18);}
 else if(y<6.5){float w=an/TAU*8.+sin(q*7.+sd*9.)*.35+(N(vec2(an/TAU+sd,q*.6)).r-.5)*.9,dl=abs(fract(w)-.5)*TAU/8.*d,g2=min(1.,t*2.5);l=ss(.10,.035,dl)*step(q,g2);float w2=an/TAU*8.-sin(q*8.+sd*5.)*.4+.4,d2=abs(fract(w2)-.5)*TAU/8.*d;float l2=ss(.07,.02,d2)*step(q,g2);vec4 n=N(u*1.6);a=in_*(.28+.1*n.r);o=c2*.4*a;m=max(l,l2*.7)*in_;o=mix(o,c2*.75+c*.35*ss(.06,.0,dl),m*.9);a=max(a,m*.9);float th=ss(.14,.07,N(u*1.5).g)*in_;o+=c*th*.5;a=max(a,th*.6);}
 else if(y>11.5){vec4 n=N(u*.8+vec2(T*.025,-T*.018)),e=N(u*1.9-vec2(T*.04,T*.02));float w=q+(N(vec2(an/TAU*2.+sd,T*.05)).r-.5)*.14;m=ss(1.,.95,w);vec2 mc=p-vec2(R*.16,R*.14);mc.x+=(sin(p.y*9.+T*2.4)*.012+(n.r-.5)*.05)*R*ss(.12,-.2,mc.y/R);float md=length(mc)/R,mo=ss(.30,.28,md)*(1.-.85*ss(.25,.6,sin(mc.y/R*46.+T*3.))*ss(.02,-.20,mc.y/R)),mh=exp(-md*md*7.),rp=ss(.90,1.,sin((q+n.r*.10)*24.-T*2.6))*ss(.2,.7,q),fo=ss(.86,.93,w)*ss(1.,.95,w)*ss(.36,.58,e.r),bk=ss(.45,.6,e.r);a=m*(.62+.14*n.r);o=mix(vec3(.010,.035,.055),c2*.55,n.r*.6)*a+(mix(vec3(.93,.95,.84),c,.25)*(mo*(.62-.18*bk)+mh*.20)+c*rp*.42+vec3(.88,.97,.96)*fo*.75)*m;a=max(a,max(mo*.9,fo*.8)*m);}
 else if(y>10.5){float n8=TAU/8.,w1=mod(an+T*.10,n8)-n8*.5,w2=mod(an-T*.07+n8*.5,n8)-n8*.5,p1=.93-.30*pow(abs(w1)/(n8*.5),1.7),p2=.60-.24*pow(abs(w2)/(n8*.5),1.7);float o1=ss(p1+.01,p1-.02,q),o2=ss(p2+.01,p2-.02,q),l1=ss(.028,.008,abs(q-p1))+ss(.03,.0,abs(abs(w1)*q-n8*.5*q+.0))*ss(p1,p1-.1,q)*step(.5,q),l2=ss(.028,.008,abs(q-p2)),vn=ss(.35,.1,abs(fract(abs(w1)/n8*7.)-.5))*.25,co=ss(.20,.17,q),br=.75+.25*sin(T*2.2);a=o1*(.20+.20*(1.-o2));o=(mix(c2*.8,mix(c,vec3(1.,.95,.70),.6),ss(.3,.95,q))*(.30+vn*.6)*o1*(1.-o2)+mix(c,vec3(1.,.97,.80),.55)*o2*(1.-co)*(.26+vn*.5)+c*co*.55*br);o+=(l1*.75+l2*.7)*mix(c,vec3(1.,.9,.7),.4)*o1;a=max(a,min(1.,(l1+l2)*.6*o1+o2*.42));a*=in_;o*=in_;}
 else if(y>9.5){vec4 n=N(vec2(an/TAU*2.+T*.05+d*.045,d*.11-T*.035)+sd),e=N(p*.55+sd);float w=q+(N(vec2(an/TAU*2.+sd,.3)).r-.5)*.2;m=ss(1.,.92,w);float sw=fract(d*1.15+(n.r-.5)*.75+an/TAU*2.-T*.42),st1=ss(.0,.35,sw)*ss(1.,.55,sw),gr=step(.80,e.a)*ss(.32,.12,e.g);a=m*(.72+.12*n.r);o=(mix(vec3(.30,.19,.08),vec3(.78,.58,.30),st1*.65+n.r*.35)*.72+vec3(1.,.86,.55)*gr*.28-ss(.45,.0,q)*vec3(.10,.07,.035)*2.)*a;o=max(o,vec3(0.))+c*ss(.86,.97,w)*m*.12;}
 else if(y<7.5){float w=fract(d*.55-T*.8),g=exp(-pow((w-.5)*7.,2.))*(1.-q*.45),nt=ss(.2,.0,abs(fract(an/TAU*12.)-.5)-.36);l=g*mix(.55,1.,nt);a=in_*(.1+l*.25);o=c*in_*(l*.85+.1);}
 else if(y<8.5){float w=q+(N(vec2(an/TAU*2.+sd,T*.06)).r-.5)*.34;vec4 n=N(u*1.1+vec2(T*.03,-T*.05)),e=N(u*.6+n.r*.2-T*.02);m=ss(1.,.93,w);a=m*.86;o=vec3(.014,.008,.026)*m+c2*ss(.5,.8,e.r)*.4*m+c*ss(.82,.96,w)*m*.75;}
 else{vec4 n=N(u*.95);float gl=pow(.5+.5*sin(T*1.7+n.a*40.),10.),e=ss(.1,.02,n.b);a=in_*(.16+.2*n.a);o=in_*(mix(c,vec3(.62,.95,.9),n.a)*(.16+.6*gl)+mix(c,vec3(1.),.4)*e*.6);}
 float foe=vE.z;if(foe>.5){float lu=dot(o,vec3(.45,.35,.2));float ha=ss(.62,.72,abs(fract((p.x+p.y*1.15)*.95+T*.10)-.5)*2.)*in_*ss(0.,.25,q);o=mix(o,vec3(1.,.13,.09)*(lu*1.25+.10*in_),.8)+vec3(.95,.07,.06)*ha*.20;a=min(1.,max(a,.20*in_)+ha*.12);}
 float wd=mix(.035,.06,foe),b=ss(wd+px,wd-px,abs(d-R+wd));
 if(foe>.5){float pu=.8+.25*sin(T*5.);o=mix(o,vec3(1.,.05,.08)*1.35*pu,b);a=mix(a,1.,b);float gg=ss(R*.72,R,d)*in_*.4;o+=vec3(1.,.03,.06)*gg*.5;a=min(1.,a+gg*.4);}
 else{float ds=ss(.5+.02,.5-.02,abs(fract(an/TAU*24.+T*.12)-.5)*1.6),b2=ss(.02+px,.02-px,abs(d-R*1.0-.10))*ds;float bb=max(b,b2*.8);o=mix(o,mix(c,vec3(1.),.25)*1.15,bb);a=mix(a,.85,bb);}
 float f=al*vE.w;o*=f;a*=f;}
 else{ /* arrival: water ripples, glowing root crack, rime seal */
  float g=ss(0.,.35,k)*(1.-ss(.82,1.,k));
  if(y<.5){l=0.;for(int i=0;i<3;i++){float z=fract(k*1.6+float(i)*.33);l+=ss(.09,.0,abs(q-z))*(1.-z);}m=ss(1.,.2,q+(N(u*1.3+T*.05).r-.5)*.5);a=m*.7*g+l*.4;o=vec3(.004,.02,.022)*m*g+c*l*.9+c*ss(.6,.75,N(u*1.5+vec2(0.,T*.2)).r)*m*.35*g;}
  else if(y<1.5){vec4 n=N(p/R*.36+sd);float w=q+(N(p*.3+sd).r-.5)*.5;m=ss(1.*ss(0.,.5,k)+.05,.3*k,w);l=ss(.2,.03,n.b)*m;a=m*.5*g+l;o=(vec3(.02,.01,.008)*m+c*l*(.8+1.5*k)+vec3(1.,.8,.35)*ss(.08,0.,n.b)*m*k)*g;}
  else{float gr=ss(0.,.55,k),w=TAU/10.,z=mod(an+k*.8,w)-w*.5,pt=(.92-.22*pow(abs(z)/(w*.5),1.6))*gr;l=ss(.04,.01,abs(q-pt))+ss(.035,.01,abs(q-.52*gr))+ss(.03,.01,abs(q-.24*gr));vec4 n=N(p/R*.45+sd);float gf=ss(pt+.02,pt-.02,q),pl=ss(.42+.5*k,.36+.5*k,n.r+.12);a=gf*(.75)*g;o=(mix(vec3(.13,.07,.04),mix(c2,c,.35+.65*n.a)*.8,pl)*gf*.75+c*l*gf*1.1)*g;a=max(a,l*gf*.8*g);}
  o*=al;a*=al;}
 if(a+o.r+o.g+o.b<.004)discard;gl_FragColor=vec4(o,clamp(a,0.,1.));}`)],11);
/* write one ground shape */
function G(L,sec,ty,x,z,ang,R0,life,c,I,al,c2,I2,a,b,cc,d,o){
  const held=sec==="i"||sec==="w",q=held||L===LD?1:tk,p=L.last=L.put(sec),D=L.d,t=now(),dl=((o&&o.dl)||0)*q;life*=q;
  D[p]=x;D[p+1]=z;D[p+2]=ang;D[p+3]=t+dl-((o&&o.age)||0);D[p+4]=(o&&o.hx)||R0;D[p+5]=(o&&o.hz)||R0;D[p+6]=(o&&o.oz)||0;D[p+7]=held?1e6:life;
  D[p+8]=c[0]*I;D[p+9]=c[1]*I;D[p+10]=c[2]*I;D[p+11]=al;D[p+12]=c2[0]*I2;D[p+13]=c2[1]*I2;D[p+14]=c2[2]*I2;D[p+15]=ty;D[p+16]=a;D[p+17]=b;D[p+18]=cc;D[p+19]=d;
  D[p+20]=(o&&o.seed!==undefined)?o.seed:rnd();D[p+21]=(o&&o.add!==undefined)?o.add:.7;D[p+22]=held?((o&&o.k)||0):-1;D[p+23]=(o&&o.y)||.04;
  if(!held&&t+dl+life>L.until)L.until=t+dl+life;
}
const shock=(x,z,r,s,life,th,al=1,dl=0,I=1)=>{const p=pal(s);if(r>1.6)I*=(.5+.5*share(r*.05))/(1+.1*Math.max(0,r-2.5));if(r>3)th=Math.min(th,.42);O.dl=dl;O.add=s==="hollow"?.25:.7;G(LA,"r",4,x,z,rnd()*TAU,r*1.3,life,p.c,I,al,p.d,1,r,th,p.id,0,O);O.dl=0;O.add=.7};
const O={dl:0,add:.7};
const pool=(x,z,r,c,I,al,life)=>life?G(LA,"r",5,x,z,0,r,life,c,I,al,c,1,r,1,0,0,GA):G(LA,"i",5,x,z,0,r,0,c,I,al,c,1,r,0,0,0,GA),GA={add:1,seed:0};
const flashDisc=(x,z,r,c,I,al,life)=>{const f=share(r*.14);I*=f;al*=.4+.6*f;G(LA,"r",6,x,z,0,r,life,c,I,al,c,1,r,0,0,0,GF6)},GF6={add:.8};
const decal=(x,z,r,s,life,al=1,dl=0)=>{const p=s==="crack"?CRK:s==="frost"?FRS:pal(s);if(s==="radiant")life=Math.min(life,2);if(r>2)al*=Math.max(.4,2/r);/* a wide mark stays a stain, not a carpet */if(s==="hollow")al*=.7;OD.dl=dl;G(LD,"r",0,x,z,rnd()*TAU,r*1.25,life,p.c,1,al,p.d,1,r,p.id,0,0,OD)},CRK={c:GOLD,d:CINN,id:11},FRS={c:PAL.rime.c,d:PAL.rime.d,id:10},OD={dl:0};

/* ---- slash arcs. i0 pos,birth i1 ang,arc,radius,life i2 inner,dir,tilt,seed i3 rgb,alpha i4 rgb2,style i5 k(<0 = by age),add,lean,- ---- */
const LS=new Layer(6,{r:[48,false],i:[40,true]},grid(30,0,0),[glow(`attribute vec4 i0,i1,i2,i3,i4,i5;uniform float time;varying vec2 vU;varying vec4 vC,vD,vK;
void main(){float t=time-i0.w,L=i1.w;if(t<0.||t>=L){${DEAD}return;}float u=position.x,k=i5.x<0.?t/L:i5.x,th=i1.x+i2.y*(u-.5)*i1.y,r=mix(i2.x,i1.z,position.y)*(i5.x<0.?mix(.9,1.06,1.-(1.-k)*(1.-k)):1.),a=th-i1.x;
 vec3 p=i0.xyz+vec3(sin(th)*r,(i2.z*sin(a)+i5.z*cos(a))*r,cos(th)*r);vec4 mv=viewMatrix*vec4(p,1.);${BIAS(".3")}vU=vec2(u,position.y);vC=i3;vD=i4;vK=vec4(k,i2.w,i5.y,i5.x<0.?0.:1.);}`,FH+`varying vec2 vU;varying vec4 vC,vD,vK;
void main(){float k=vK.x,sd=vK.y,y=floor(vD.w+.5),h=vK.w>.5?1.:1.-pow(1.-min(k*2.6,1.),2.2);if(vU.x>h)discard;float uu=vU.x/max(h,.01),W=ss(0.,.7,uu)*sqrt(max(0.,1.-pow(max(0.,uu-.78)/.22,2.)));if(vK.w>.5)W=pow(max(0.,1.-pow(abs(uu*2.-1.),2.4)),.7);
 vec4 n=N(vec2(vU.x*.8+sd,vU.y*.45+sd)),m=N(vec2(vU.x*.35-time*.4+sd,vU.y*1.5+sd));
 if(y==0.)W*=.62;if(y==1.||y==6.)W*=.7+.6*n.r;if(y==2.)W*=.75+.5*n.a;if(y==5.)W*=.75+.5*m.r;
 float e=(1.-vU.y)/max(W,.001);if(e>1.)discard;float f=pow(1.-e,1.15),er=vK.w>.5?0.:max(0.,(k-.22)/.78),st=ss(.25,.75,m.r);
 float a=f*(.45+.65*st);if(y==0.)a=f*(.25+.75*ss(.35,.6,N(vec2(vU.x*.2+sd,vU.y*2.6+sd)).r));
 if(y==3.)a=f*(.35+.9*n.a);if(y==9.){a=f*(ss(.35,.65,fract(vU.y*5.+n.r*.6))*.9+.12);}if(y==8.){a=f*(.35+.65*(.5+.5*sin(e*13.)));}
 if(y==4.)a=f*(.6+.5*pow(abs(sin(vU.x*46.)),4.));if(y==7.)a=f*(.45+.6*ss(.2,.0,abs(fract(vU.x*9.-vU.y*1.5)-.5)));
 float br=N(vec2(vU.x*.26+sd,vU.y*2.1+sd*3.)).r;a*=mix(1.,ss(.2,.58,br+.26*(1.-e)),.8);a*=ss(er*1.1-.12,er*1.1+.14,n.r*.75+(1.-e)*.35);float hot=ss(.2,.02,e)*(1.-er*.8)+ss(.8,.97,uu)*step(k,.4)*.55*f;float fade=vC.a*(1.-ss(.75,1.,k)*step(vK.w,.5));
 vec3 c=mix(vD.rgb,vC.rgb,ss(.9,.2,e));if(y==3.)c=mix(c,vec3(.62,.95,.9),n.a*.5);
 float live=ss(er*1.1-.12,er*1.1+.14,n.r*.75+.35),ik=max(ss(.085,.03,e)*.9,ss(.5,.95,e)*ss(.55,.3,br)*.5)*live*ss(0.,.1,uu);float ho=ss(.26,.1,e)*ss(.05,.1,e)*(1.-er);vec3 o=c*a*.92+mix(c,vec3(1.,.93,.78),.55)*(ho*.5+hot*.12)*live;float A=clamp(a*(1.-vK.z*.45)+ho*.3,0.,1.);o*=1.-ik*.85;A=max(A,ik*.85);
 if(y==5.){float core=f*ss(.12,.35,e);o=mix(o,vec3(.012,.006,.024),core*.85);A=max(A,core*.85);}
 gl_FragColor=vec4(o*fade,A*fade);}`)],14);
function slashArc(x,y,z,ang,arc,r,inner,dir,s,life,al,I,tilt,lean,dl,k,q){const p=q||pal(s),sec=k===undefined?"r":"i",o=LS.put(sec),D=LS.d,t=now()+dl;
  D[o]=x;D[o+1]=y;D[o+2]=z;D[o+3]=t;D[o+4]=ang;D[o+5]=arc;D[o+6]=r;D[o+7]=k===undefined?life:1e6;D[o+8]=inner;D[o+9]=dir;D[o+10]=tilt;D[o+11]=k===undefined?rnd():.37;
  D[o+12]=p.c[0]*I;D[o+13]=p.c[1]*I;D[o+14]=p.c[2]*I;D[o+15]=al;D[o+16]=p.d[0]*I;D[o+17]=p.d[1]*I;D[o+18]=p.d[2]*I;D[o+19]=p.id;D[o+20]=k===undefined?-1:k;D[o+21]=.55;D[o+22]=lean;if(sec==="r"&&t+life>LS.until)LS.until=t+life}

/* ---- beams and camera facing shapes. i0 p1,birth i1 p2,life i2 halfWidth,type,seed,alpha i3 rgb,add i4 rgb2,style i5 k(<0 = by age),halfHeight,param,-
   types: 0 beam 1 lightning 2 pillar 3 chain 4 comet 5 brush stroke | 10 shell 11 orb 12 ink splash (param = screen angle of the blow) ---- */
const LB=new Layer(6,{r:[160,false],i:[130,true]},grid(1,0,-1),[glow(`attribute vec4 i0,i1,i2,i3,i4,i5;uniform float time;uniform vec4 hero;varying vec4 vU,vC,vD,vK;varying vec3 vP;varying vec2 vH;
void main(){float t=time-i0.w,L=i1.w;if(t<0.||t>=L){${DEAD}return;}float k=i5.x<0.?t/L:i5.x,w=i2.x,ty=i2.y;vec4 a=viewMatrix*vec4(i0.xyz,1.),b=viewMatrix*vec4(i1.xyz,1.),mv;float x=position.x,y=position.y;
 if(ty>9.5){mv=a;mv.xy+=vec2((x*2.-1.)*w,y*i5.y);vU=vec4(x*2.-1.,y,1.,w);}
 else{vec2 d=b.xy-a.xy;float l=length(d);d=l>.0005?d/l:vec2(0.,1.);if(ty<1.5||ty>2.5)w*=ty<1.5?1.-k*k*.7:1.;else w*=i5.x<0.?mix(.35,1.,smoothstep(0.,.12,k))*(1.-k*k*.8):1.;
  float c0=w*(ty>1.5&&ty<2.5?.75:1.),wl=distance(i0.xyz,i1.xyz);mv=mix(a,b,x);mv.xy+=d*(x<.5?-c0:w)+vec2(-d.y,d.x)*y*w;float s=wl/max(l,.001);vU=vec4(mix(-c0,l+w,x)*s,y,wl,w);}
 ${BIAS("(ty>11.5?1.:ty>9.5?w*.8:ty>4.5?1.5:.45)")}vC=vec4(i3.rgb,i2.w);vD=i4;vK=vec4(k,t,i2.z,i3.w);vP=vec3(ty,i5.z,0.);vH=hero.w>0.?mv.xy-(viewMatrix*vec4(hero.xyz,1.)).xy:vec2(9.);}`,FH+`varying vec4 vU,vC,vD,vK;varying vec3 vP;varying vec2 vH;
void main(){float x=vU.x,y=vU.y,L=vU.z,w=vU.w,k=vK.x,sd=vK.z,ty=floor(vP.x+.5),sy=floor(vD.w+.5),a=0.,al=vC.a,ad=vK.w;vec3 c=vC.rgb,c2=vD.rgb,o=vec3(0.);
 if(ty>11.5||(ty>4.5&&ty<5.5))al*=mix(.22,1.,ss(.45,1.35,length(vH)));if(ty>1.5&&ty<2.5&&vC.a<1.5)al*=mix(.4,1.,ss(.3,1.1,length(vH)));
 if(ty<.5){float n=N(vec2(x*.13-time*2.1+sd,y*.22+sd)).r,n2=N(vec2(x*.05-time*.9,y*.4+sd)).r,cap=ss(-w,0.,x)*ss(L+w,L,x),f=pow(1.-k,1.3)*al*cap,q=y+(n-.5)*(sy==1.?.9:sy==4.?.12:.45),co=exp(-q*q*34.),sh=exp(-y*y*4.)*(1.-ss(.75,1.,abs(y)))*(.25+n*.9);
  if(sy==0.){co=exp(-y*y*90.);sh*=.35;}
  if(sy==8.||sy==7.){float p1=y-.5*sin(x*2.6-time*16.),p2=y+.5*sin(x*2.6-time*16.);co=max(exp(-p1*p1*60.),exp(-p2*p2*60.))+exp(-y*y*40.)*.5;}
  if(sy==9.){co=exp(-pow(y-.45*sin(x*1.3-time*12.),2.)*70.)+exp(-pow(y+.55*sin(x*.9-time*9.+2.),2.)*70.)+co*.5;}
  if(sy==2.){float q2=y+(N(vec2(x*.1+sd,.3)).a-.5)*.7;co=exp(-q2*q2*40.);sh*=.6+N(vec2(x*.12-time*.5,y*.12)).a;}
  if(sy==3.){co=exp(-y*y*60.)+ .7*exp(-pow(y-.4,2.)*90.)+.7*exp(-pow(y+.4,2.)*90.);c=mix(c,vec3(.62,.95,.9),ss(-.2,.6,y));}
  if(sy==6.){co*=.6+.8*ss(.3,.1,N(vec2(x*.12-time*1.4,y*.1+sd)).g);}
  o=(mix(c2,c,.4+n2*.6)*sh*.9+c*co*.8+mix(c,vec3(1.,.95,.82),.6)*co*co*.5)*f;a=clamp((sh*.45+co)*f*(1.-ad),0.,1.);
  if(sy==5.){float q3=exp(-q*q*16.);float dk=ss(.42,.75,q3)*min(1.,f*2.2);o=(c*sh*1.0+c*ss(.12,.42,q3)*1.0)*f*(1.-dk)+vec3(.012,.006,.024)*dk;a=clamp(dk+sh*.35*f,0.,1.);}}
 else if(ty<1.5){float m=clamp(x/max(L,.01),0.,1.),en=pow(4.*m*(1.-m),.6),fl=floor(time*26.),of=(N(vec2(x*.12+sd+fl*.371,.5+sd)).r-.5)*1.5*en,o2=(N(vec2(x*.2+sd-fl*.213,.8)).r-.5)*2.2*en,q=y-of,q2=y-o2,f=(1.-k)*al*ss(-w*.5,0.,x)*ss(L+w*.5,L,x),co=exp(-q*q*260.),gl=exp(-q*q*14.)*.5*(1.-ss(.8,1.,abs(y)))+exp(-q2*q2*300.)*.5;
  o=(c*gl+c*co+vec3(1.)*co*.9)*f;a=clamp((co+gl*.4)*f*(1.-ad),0.,1.);}
 else if(ty<2.5){float h=clamp(x/L,0.,1.),bt=ss(-1.,-.7,x/(w*.75)/max(.05,sqrt(max(0.,1.-y*y)))),n=N(vec2(y*.22+sd,x*.09-time*.55)).r,n2=N(vec2(y*.5+sd,x*.05-time*.9)).r,co=exp(-y*y*7.),ed=exp(-pow((abs(y)-.82)*9.,2.)),f=al*bt*pow(1.-h,1.4)*(vP.y>.5?1.:pow(1.-k,1.2));
  float s=co*(.35+.7*n)+ed*.4*n2+ss(.55,.8,n2)*co*.5;s*=1.-ss(.9,1.,abs(y));if(sy==5.){o=(c*(ed*.9+ss(.55,.8,n2)*.4))*f+c2*co*.25*f;a=clamp(co*.75*f+ed*.2*f,0.,1.);}
  else{o=(mix(c2,c,.5+n*.5)*s+vec3(1.,.96,.9)*exp(-y*y*40.)*.35*(1.-h))*f;a=clamp(s*f*(1.-ad),0.,1.);}}
 else if(ty<3.5){float pd=w*2.6,z=x/pd,i=mod(floor(z),2.),fx=(fract(z)-.5)*pd,yy=y*w,r;if(i<.5){vec2 q=abs(vec2(fx,yy))-vec2(pd*.24,0.);q.x=max(q.x,0.);r=abs(length(q)-w*.55)-w*.17;}else{vec2 q=abs(vec2(fx,yy))-vec2(pd*.42,w*.13);r=length(max(q,0.))-w*.06;}
  if(x<0.||x>L)discard;float ii=ss(.02,-.02,r),ou=ss(.075,.045,r),f=al*(1.-ss(.6,1.,k)),fl=.55+.6*N(vec2(x*.2-time*.7+sd,.4)).r,gh=exp(-max(r,0.)*14.)*.5;o=(mix(c2*.6,mix(c,vec3(.92,.96,1.),.45),.4+.5*ss(-1.,1.,y))*ii*fl*1.15+c*gh*fl)*f;a=(ou*.62+gh*.12)*f;}
 else if(ty<4.5){float m=clamp((x+w)/(L+2.*w),0.,1.),n=N(vec2(x*.16-time*2.6+sd,y*.2+sd)).r,wd=mix(.08,.92,pow(m,1.5))*(m>.86?sqrt(max(0.,1.-pow((m-.86)/.14,2.))):1.),q=abs(y)/max(wd,.01);float s=ss(1.,.15,q)*pow(m,1.2)*(.55+.75*n),co=ss(.5,.0,q)*ss(.35,.95,m);
  if(sy==5.){o=c*s*(1.-co)*1.2*al+vec3(.012,.006,.02)*co;a=clamp(co+s*.4,0.,1.)*al;}else{o=(mix(c2,c,m)*s*1.1+vec3(1.,.96,.9)*co*1.1)*al;a=clamp((s*.5+co*.6)*al,0.,1.)*(1.-ad*.5);}}
 else if(ty<5.5){float u=clamp((x+w)/(L+2.*w),0.,1.),hd=min(1.,k*5.+.2),q=u/hd;if(q>=1.)discard;float wb=(N(vec2(u*.35+sd,.13)).r-.5)*.55;
  /* pressure: lands heavy, thins out, flicks to a point */
  float pr=(.30+.70*ss(0.,.13,q))*mix(1.,.16,pow(q,1.35))*sqrt(max(0.,1.-pow(q,7.)))*(.8+.4*N(vec2(u*.8+sd,.61)).r)*sqrt(ss(-.01,.05,q)),v=(y-wb*(1.-.3*u))/max(pr,.001),av=abs(v)*(.86+.34*N(vec2(u*1.7+sd,v*.4+sd)).r);if(av>1.)discard;
  float b1=N(vec2(u*.16+sd,v*.95+sd*5.)).r,b2=N(vec2(u*.30+sd*2.,v*1.7+sd*7.)).r,br=b1*.5+b2*.5,er=ss(.28,1.,k),th=.16+.36*pow(q,1.3)+er*1.05,dr=ss(th-.08,th+.09,br+.17*(1.-av*av)),rim=ss(.66,.93,av+(b2-.5)*.45),mx=ss(-.42,-.05,v+(b1-.5)*.55);
  float shy=ss(.60,.80,b2)*(1.-av)*pow(1.-k,2.);vec3 cc=mix(c2,c,mx)*(.42+.62*b1);o=(cc*(1.+.3*(1.-k))+mix(c,vec3(1.,.93,.74),.5)*shy*.55)*(1.-rim*.9);a=dr*al;o*=a;a*=.97;}
 else if(ty<10.5){float r=length(vec2(x,y));if(r>1.)discard;float z=sqrt(1.-r*r),fr=pow(1.-z,2.2);vec2 q=vec2(x,y)/(.35+z)*.42;vec4 n=N(q*.55+vec2(sd,sd-time*.03));float cell=ss(.16,.04,n.b),sw=exp(-pow((y*.7+x*.7-1.6+fract(time*.33)*4.4)*3.,2.)),hit=vP.y,edge=ss(1.,.965,r);
  float s=fr*.75+cell*(.10+.35*fr+.5*hit)+sw*.12*(.4+cell)+hit*.25;s*=edge;o=c*s*al*1.05+vec3(1.)*(ss(.93,.96,r)*edge*.28+hit*cell*.4)*al;a=clamp(s*.45*al,0.,1.);}
 else if(ty>11.5){float r=length(vec2(x,y)),an=atan(y,x),g=1.-pow(1.-min(k*4.+.5,1.),2.),f=cos(an-vP.y),fw=ss(-.5,1.,f);vec2 dr=vec2(cos(vP.y),sin(vP.y)),pp=vec2(x,y)/g;float al1=dot(pp,dr),ac=dot(pp,vec2(-dr.y,dr.x));
  vec4 m=N(pp*.42+sd),m2=N(pp*.95+sd*2.3);float n1=N(vec2(an/TAU*2.+sd,.17)).r,n2=N(vec2(an/TAU*6.+sd,.57)).r,R=(.24+.26*n1)*mix(.85,1.25,fw),bd=ss(.035,-.03,length(vec2(al1*mix(1.,.8,step(0.,al1)),ac))-R-(m2.r-.5)*.16);
  /* lines of thrown ink ahead of the blow, then drops */
  float ry=ss(.56,.72,n2)*ss(R*.6,R,r/g)*ss(.98,.35,r/g+(1.-fw)*.5)*fw,dp=ss(.20,.13,m2.g)*step(.35,m2.a)*ss(1.,.62,length(pp))*ss(-.2,.6,f+.35*m.a)*step(R*.9,r/g);bd=max(bd,max(ry*.95,dp));
  float er=ss(.22,1.,k);bd*=ss(er*1.1-.1,er*1.1+.1,m.r*.8+.25*(1.-r));float ed=ss(.10,.0,abs(r/g-R));a=bd*al*(.66+.26*ed);o=mix(c2,c,.08+.34*m.r*(1.-ed))*(1.-.45*ed)*a;}
 else{float r=length(vec2(x,y))*1.55,z=sqrt(max(0.,1.-r*r)),T=time;vec2 q=vec2(x,y)*1.55/(.6+z);vec4 n=N(q*.16+vec2(sd+T*.12,sd-T*.21)),m=N(q*.27-vec2(sd+T*.17,T*.09));float body=ss(1.,.93,r),rim=pow(1.-z,1.6)*body,halo=exp(-max(0.,r-.9)*5.5)*(1.-body)*ss(1.55,1.25,r),co=exp(-r*r*5.);
  float fx=n.r*m.r*2.2;if(sy==2.||sy==3.||sy==0.){fx=n.a*.9+ss(.12,.0,n.b)*.7;}if(sy==6.)fx=ss(.35,.12,n.g)+m.r*.4;if(sy==4.)fx=.6+.6*pow(abs(sin(atan(y,x)*4.+T*2.)),3.)*ss(.2,.9,r);if(sy==9.)fx=ss(.3,.7,N(vec2(atan(y,x)/TAU+r*.5-T*.9,r*.3)).r)*1.3;
  vec3 b=mix(c2*.7,c,clamp(fx,0.,1.));if(sy==3.)b=mix(b,vec3(.62,.95,.9),n.a*.6);
  if(sy==5.){o=(c*ss(.62,.9,r)*body*1.4+c*halo*.8+c*ss(.75,.95,fx)*body*.5+vec3(.012,.006,.024)*body)*al;a=(body*.96+halo*.35)*al;}
  else{o=(b*body*(.75+.4*rim)+c*rim*.6+c*halo*.55+mix(c,vec3(1.,.97,.9),.6)*co*.75)*al;a=(body*.85+halo*.2)*al;}}
 if(a+o.r+o.g+o.b<.004)discard;gl_FragColor=vec4(o,clamp(a,0.,1.));}`)],16);
function beamPut(sec,ty,x1,y1,z1,x2,y2,z2,w,life,s,al,I,add,k,hh,par,dl,seed,q){const p=q||pal(s),o=LB.put(sec),D=LB.d;if(sec==="r"){life*=tk;dl=(dl||0)*tk}const t=now()+(dl||0);
  D[o]=x1;D[o+1]=y1;D[o+2]=z1;D[o+3]=t;D[o+4]=x2;D[o+5]=y2;D[o+6]=z2;D[o+7]=sec==="i"?1e6:life;D[o+8]=w;D[o+9]=ty;D[o+10]=seed===undefined?rnd():seed;D[o+11]=al;
  D[o+12]=p.c[0]*I;D[o+13]=p.c[1]*I;D[o+14]=p.c[2]*I;D[o+15]=add;D[o+16]=p.d[0]*I;D[o+17]=p.d[1]*I;D[o+18]=p.d[2]*I;D[o+19]=p.id;D[o+20]=sec==="i"?(k||0):-1;D[o+21]=hh||w;D[o+22]=par||0;if(sec==="r"&&t+life>LB.until)LB.until=t+life}
const orb=(x,y,z,r,s,al,seed)=>beamPut("i",11,x,y,z,x,y,z,r*1.55,0,s,al,1,.5,0,r*1.55,0,0,seed);

/* ---- ribbons: each step of a moving point is one quad with matching ends. i0 p0,birth0 i1 p1,life i2 dir0,halfWidth i3 dir1,birth1 i4 rgb,alpha i5 add,style,-,- ---- */
const LR=new Layer(6,{r:[2200,false]},grid(1,0,-1),[glow(`attribute vec4 i0,i1,i2,i3,i4,i5;uniform float time;varying vec4 vC;varying vec4 vU;
void main(){float L=i1.w,x=position.x,t0=time-i0.w,t1=time-i3.w;if(t1<0.||t1>=L){${DEAD}return;}float g=clamp((x<.5?t0:t1)/L,0.,1.);vec4 mv=viewMatrix*vec4(x<.5?i0.xyz:i1.xyz,1.);vec2 d=(viewMatrix*vec4(x<.5?i2.xyz:i3.xyz,0.)).xy;float l=length(d);d=l>.0005?d/l:vec2(1.,0.);
 mv.xy+=vec2(-d.y,d.x)*position.y*i2.w*(i5.y>1.5?1.+g*.8:1.-g*.75);${BIAS(".3")}vC=i4;vU=vec4(position.y,g,fract(i0.w*.5)*2.+(x<.5?0.:i3.w-i0.w),i5.x);}`,FH+`varying vec4 vC,vU;
void main(){float y=abs(vU.x),g=vU.y,n=N(vec2(vU.z*1.5,vU.x*.25+.4)).r;float a=ss(1.,.2,y)*(1.-g)*ss(g*.9-.2,g*.9+.25,n+.15)*vC.a;if(a<.004)discard;float co=ss(.45,0.,y)*(1.-g)*(1.-g);gl_FragColor=vec4((vC.rgb+vec3(1.,.95,.88)*co*.7*vU.w)*a,a*(1.-vU.w));}`)],15);
function rib(s,x,y,z,w,L,c,I,al,add=.7,sty=0){const t=now();if(!s.n){s.n=1;s.x=x;s.y=y;s.z=z;s.b=t;return}
  let dx=x-s.x,dy=y-s.y,dz=z-s.z;const l=Math.hypot(dx,dy,dz);if(l<.05)return;if(l>5){s.x=x;s.y=y;s.z=z;s.b=t;s.n=1;return}dx/=l;dy/=l;dz/=l;if(s.n===1){s.tx=dx;s.ty=dy;s.tz=dz;s.n=2}
  const o=LR.put("r"),D=LR.d;D[o]=s.x;D[o+1]=s.y;D[o+2]=s.z;D[o+3]=s.b;D[o+4]=x;D[o+5]=y;D[o+6]=z;D[o+7]=L;D[o+8]=s.tx;D[o+9]=s.ty;D[o+10]=s.tz;D[o+11]=w;D[o+12]=dx;D[o+13]=dy;D[o+14]=dz;D[o+15]=t;D[o+16]=c[0]*I;D[o+17]=c[1]*I;D[o+18]=c[2]*I;D[o+19]=al;D[o+20]=add;D[o+21]=sty;
  s.x=x;s.y=y;s.z=z;s.b=t;s.tx=dx;s.ty=dy;s.tz=dz;if(t+L>LR.until)LR.until=t+L}

/* ---- solid shapes: arrows, knives, coins, bells, rocks, crystals. i0 pos,birth i1 scale,life i2 quaternion i3 rgb,glow. Glowing parts take the school colour ---- */
const SV=`attribute vec4 i0,i1,i2,i3;attribute vec3 color;attribute float glow;uniform float time;varying vec3 vN,vW,vA;varying vec4 vG;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float gs(){float t=time-i0.w,L=i1.w;if(t<0.||t>=L)return 0.;if(L>1e5)return 1.;float k=t/L,b=min(t/.11,1.);return(1.-pow(1.-b,3.))*(1.+.18*sin(b*3.14159))*(1.-smoothstep(.72,1.,k));}`;
const solidM=new T.ShaderMaterial({uniforms:U,vertexShader:SV+`void main(){float s=gs();if(s<=0.){${DEAD}return;}vec3 p=qr(i2,position*i1.xyz*s)+i0.xyz;vN=qr(i2,normalize(normal/i1.xyz));vA=glow>0.?color*i3.rgb:color;vG=vec4(glow*i3.w,0.,0.,0.);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;uniform vec3 sunD,sunC,sky,gnd;varying vec3 vN,vW,vA;varying vec4 vG;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float l=max(0.,dot(n,sunD)),f=pow(1.-max(0.,dot(n,v)),3.);gl_FragColor=vec4(vA*(sunC*l+mix(gnd,sky,n.y*.5+.5)+vG.x)+vec3(.35,.4,.45)*f*.5,1.);}`});
const inkM=new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:SV+`void main(){float s=gs();if(s<=0.){${DEAD}return;}vec4 mv=viewMatrix*vec4(qr(i2,position*i1.xyz*s)+i0.xyz,1.);vec3 n=normalize((viewMatrix*vec4(qr(i2,normalize(normal/i1.xyz)),0.)).xyz);mv.xyz+=n*.024;vA=vec3(0.);gl_Position=projectionMatrix*mv;}`,fragmentShader:"precision highp float;void main(){gl_FragColor=vec4(.02,.013,.012,1.);}"});
const iceM=glow(SV+`void main(){float s=gs();if(s<=0.){${DEAD}return;}vec3 p=qr(i2,position*i1.xyz*s)+i0.xyz;vN=qr(i2,normalize(normal/i1.xyz));vA=i3.rgb;vG=vec4(position,i3.w);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,FH+`uniform vec3 sunD,sunC,sky;varying vec3 vN,vW,vA;varying vec4 vG;
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;float f=pow(1.-max(0.,dot(n,v)),1.6),l=max(0.,dot(n,sunD));vec4 m=N(vG.xy*.35+vG.z*.21);float cr=ss(.09,.01,m.b),a=.30+.5*f+cr*.25;vec3 o=vA*(.28+.5*l+.9*f+cr*.8)+vec3(1.)*(pow(l,12.)*.7+f*f*.35);gl_FragColor=vec4(o*a*vG.w,a*.9*vG.w);}`,{side:T.FrontSide});
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||6),HP=Math.PI/2,geoOf=l=>{const g=NB.mergeParts(l);g.userData.shared=true;return g};
const rockG=(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,q=NB.rng(5),m={};for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2),f=m[k]=m[k]||.74+q()*.42;p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f)}g.computeVertexNormals();return g})();
const crystalG=geoOf([[cyl(0,.3,.5,6),"#fff",{p:[0,1.25,0],grad:0}],[cyl(.3,.24,1.1,6),"#fff",{p:[0,.45,0],grad:0}],[cyl(0,.17,.9,5),"#fff",{p:[.3,.35,.1],r:[.2,0,-.45],grad:0}],[cyl(0,.15,.7,5),"#fff",{p:[-.27,.28,.12],r:[.3,0,.5],grad:0}]]);
const iceG=geoOf([[cyl(.55,.8,1.5,7),"#fff",{p:[0,.7,0],r:[.05,.3,.04],grad:0}],[cyl(.1,.55,.5,7),"#fff",{p:[-.03,1.68,0],r:[.05,.3,.04],grad:0}],[cyl(.05,.36,1.2,5),"#fff",{p:[.55,.45,.25],r:[.25,0,-.32],grad:0}],[cyl(.05,.34,1,5),"#fff",{p:[-.55,.4,.2],r:[.2,.4,.36],grad:0}],[cyl(.04,.3,.9,5),"#fff",{p:[.05,.35,.6],r:[.45,.2,0],grad:0}]]);
const SOL={};const solid=(k,cap,geo,mats,ring)=>SOL[k]=new Layer(4,{i:[cap,true],r:[ring||2,false]},geo,mats||[solidM,inkM],mats?13:1);
solid("shard",40,geoOf([[new T.OctahedronGeometry(1,0),"#fff",{s:[.3,.22,1],glow:.75,grad:0}],[new T.OctahedronGeometry(1,0),"#cfd8dc",{s:[.16,.3,.62],p:[0,0,-.25],glow:.3,grad:0}]]));
solid("arrow",40,geoOf([[cyl(.035,.035,1.25,5),"#7a5a3a",{r:[HP,0,0]}],[new T.OctahedronGeometry(1,0),"#fff",{s:[.11,.05,.26],p:[0,0,.72],glow:.9,grad:0}],[box(.02,.2,.3),"#efe6d2",{p:[0,.04,-.55]}],[box(.22,.02,.3),"#d9cbb0",{p:[0,0,-.55]}]]));
solid("knife",32,geoOf([[box(.09,.05,.34),"#4b3a35",{p:[0,0,-.34]}],[box(.26,.06,.06),"#b99a5a",{p:[0,0,-.15]}],[box(.13,.035,.4),"#f0ece0",{p:[0,0,.07],glow:.35}],[new T.OctahedronGeometry(1,0),"#ffffff",{s:[.09,.025,.3],p:[-.07,0,.38],r:[0,-.5,0],glow:.6,grad:0}]]));
solid("coin",32,geoOf([[cyl(1,1,.2,10),"#c79a45",{r:[HP,0,0],s:.34}],[new T.TorusGeometry(.8,.12,4,10),"#ffe9ae",{s:.34,glow:.8,grad:0}],[box(.36,.36,.26),"#2a1f1a",{s:.34,r:[0,0,.785],grad:0}]]));
solid("gong",24,geoOf([[new T.LatheGeometry([[0,.16],[.2,.14],[.24,.04],[.62,0],[.72,-.05],[.74,-.16],[.68,-.16]].map(p=>new T.Vector2(...p)),18),"#d9a441",{grad:.25}],[new T.LatheGeometry([[.68,-.16],[.64,-.06],[.24,-.02],[0,.08]].map(p=>new T.Vector2(...p)),18),"#8a5a24",{grad:0}],[new T.TorusGeometry(.72,.035,4,20),"#fff",{r:[HP,0,0],p:[0,-.1,0],glow:1,grad:0}],[box(.09,.05,.5),"#c23b22",{p:[0,-.1,-.92]}],[new T.TorusGeometry(.42,.018,3,18),"#7c4f1c",{r:[HP,0,0],p:[0,.03,0]}]]));
const paperG=(()=>{const g=new T.BoxGeometry(.62,.02,1,3,1,4),a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+.16*Math.pow(a.getZ(i),2)*2-.1*Math.abs(a.getX(i)));g.computeVertexNormals();return g})();
solid("charm",32,geoOf([[paperG,"#f0c95a",{grad:0}],[box(.05,.03,.62),"#c22a1a",{p:[0,.045,.02]}],[box(.34,.03,.05),"#c22a1a",{p:[0,.05,.2]}],[box(.28,.03,.05),"#c22a1a",{p:[.02,.05,-.02]}],[new T.TorusGeometry(.09,.022,3,10),"#fff",{r:[HP,0,0],p:[0,.075,.36],glow:.9,grad:0}],[box(.05,.03,.24),"#c22a1a",{p:[.1,.06,-.28],r:[0,.6,0]}],[box(.05,.03,.24),"#c22a1a",{p:[-.1,.06,-.28],r:[0,-.6,0]}]]));
solid("paper",32,geoOf([[paperG,"#f6eedb",{grad:0}],[box(.03,.03,.7),"#3a3230",{p:[-.17,.03,0]}],[box(.03,.03,.5),"#3a3230",{p:[-.02,.045,.08]}],[box(.03,.03,.62),"#3a3230",{p:[.13,.035,.03]}],[box(.64,.024,.05),"#fff",{p:[0,.12,.49],glow:.9,grad:0}]]));
const leafG=(()=>{const g=new T.PlaneGeometry(1,2,6,10).rotateX(-HP),a=g.attributes.position;for(let i=0;i<a.count;i++){const z=a.getZ(i),x=a.getX(i),t=(z+1)/2,w=Math.pow(Math.max(0,sin(Math.PI*Math.pow(clamp(t,.0,1),.8))),.7)*.62;a.setX(i,x*2*w);a.setY(i,.12*Math.abs(x*2)*w*2-.22*z*z)}const t=g.toNonIndexed();t.computeVertexNormals();const b=t.clone(),q=b.attributes.position;for(let i=0;i<q.count;i+=3)for(let k=0;k<3;k++){const v=q.array[i*3+3+k];q.array[i*3+3+k]=q.array[i*3+6+k];q.array[i*3+6+k]=v}for(let i=0;i<q.count;i++)q.setY(i,q.getY(i)-.02);b.computeVertexNormals();return[t,b]})();
solid("leaf",32,geoOf([[leafG[0],"#5fae5c",{grad:0}],[leafG[1],"#3d7f4a",{grad:0}],[box(.05,.05,1.7),"#e8f0b8",{p:[0,.0,0],glow:.35}],[cyl(.03,.05,.4,5),"#8a7a3a",{r:[HP,0,0],p:[0,-.22,-1.05]}],...[-.5,-.2,.1,.4].flatMap(z=>[-1,1].map(s=>[box(.42,.02,.03),"#9fd884",{p:[s*.24,.06-.2*z*z,z+.08],r:[0,s*-.5,s*.16]}]))]));
solid("brush",16,geoOf([[cyl(.07,.07,1.1,7),"#6b2a20",{r:[HP,0,0],p:[0,0,-.55]}],[cyl(.1,.08,.16,7),"#d9a441",{r:[HP,0,0],p:[0,0,.05]}],[cyl(.0,.14,.55,7),"#2a2024",{r:[HP,0,0],p:[0,0,.38]}],[new T.OctahedronGeometry(1,0),"#fff",{s:[.04,.04,.12],p:[0,0,.66],glow:1,grad:0}]]));
solid("hook",12,geoOf([[new T.TorusGeometry(.3,.08,5,9,Math.PI*1.25),"#aeb6d6",{r:[HP,0,-.4],p:[0,0,.2]}],[box(.12,.12,.5),"#9aa0a0",{p:[0,0,-.12]}],[new T.TorusGeometry(.12,.05,4,8),"#8a6a3a",{r:[HP,0,0],p:[0,0,-.42]}],[new T.OctahedronGeometry(1,0),"#fff",{s:[.09,.07,.2],p:[.27,0,.42],glow:.6,grad:0}]]));
solid("rock",24,geoOf([[rockG,"#776a60",{grad:.45}],[new T.OctahedronGeometry(1,0),"#fff",{s:[.98,.16,.2],r:[.4,.3,.5],glow:1.1,grad:0}]]));
solid("crystal",4,crystalG,[iceM],90);solid("ice",16,iceG,[iceM]);
const _q=new T.Quaternion(),_e=new T.Euler(0,0,0,"YXZ");
function put(kind,x,y,z,sx,sy,sz,yaw,pitch,roll,c,I,gl,life,dl){const L=SOL[kind],sec=life?"r":"i",o=L.put(sec),D=L.d;_q.setFromEuler(_e.set(pitch,yaw,roll,"YXZ"));const t=now()+(dl||0);
  D[o]=x;D[o+1]=y;D[o+2]=z;D[o+3]=t;D[o+4]=sx;D[o+5]=sy;D[o+6]=sz;D[o+7]=life||1e6;D[o+8]=_q.x;D[o+9]=_q.y;D[o+10]=_q.z;D[o+11]=_q.w;D[o+12]=c[0]*I;D[o+13]=c[1]*I;D[o+14]=c[2]*I;D[o+15]=gl;if(life&&t+life>L.until)L.until=t+life}

/* ---- brush primitives ---- */
const CR=new T.Vector3(),CU=new T.Vector3();
/* stroke across a body, facing the camera. th is the angle on screen, c main paint, d second edge */
const stroke=(x,y,z,len,w,th,c,d,life,al=1,I=1,dl=0)=>{const e=NB.camera.matrixWorld.elements,co=cos(th)*len/2,si=sin(th)*len/2;CR.set(e[0],e[1],e[2]);CU.set(e[4],e[5],e[6]);
  const X=CR.x*co+CU.x*si,Y=CR.y*co+CU.y*si,Z=CR.z*co+CU.z*si;QP.c=c;QP.d=d;beamPut("r",5,x-X,y-Y,z-Z,x+X,y+Y,z+Z,w,life,"steel",al,I,0,0,w,0,dl,undefined,QP)},QP={c:null,d:null,id:0};
/* ink thrown behind a hit; th = direction of the blow on screen */
const splash=(x,y,z,r,th,c,k,life,al=1,dl=0)=>{QP.c=c;QP.d=k;beamPut("r",12,x,y,z,x,y,z,r,life,"steel",al,1,0,0,r,th,dl,undefined,QP)};
const inkDrops=(x,y,z,a,sp,n,v,k,sz=1,dl=0)=>{for(let i=cnt(n);i>0;i--){const t=a+rr(-sp,sp)*rnd(),s=v*rr(.4,1.3);E(K.ink,x,y,z,sin(t)*s,rr(1,4.5),cos(t)*s,rr(.35,.6),rr(.06,.14)*sz,.03,k,1,.95,dl)}};
const goldDust=(x,y,z,n,v,up,sz=1,dl=0)=>{for(let i=cnt(n);i>0;i--){const t=rnd()*TAU,s=v*rr(.3,1.1);E(i%3?K.flake:K.mote,x+sin(t)*.2,y+rr(-.3,.3),z+cos(t)*.2,sin(t)*s,up*rr(.4,1.3),cos(t)*s,rr(.6,1.1),(i%3?rr(.06,.13):.05)*sz,.03,i&1?GOLD:PAL.radiant.v[1],i%3?1.05:1.7,1,dl);if(rnd()<.5)swirl(x,z,rr(-2,2))}};
const clouds=(x,y,z,n,v,sz,c=PAPER,al=.8,dl=0)=>{const m=cnt(n),t0=rnd()*TAU;for(let i=0;i<m;i++){const t=t0+i/m*TAU+rr(-.3,.3),s=v*rr(.7,1.2);E(K.cloud,x+sin(t)*.25,y+rr(0,.15),z+cos(t)*.25,sin(t)*s,rr(.1,.5),cos(t)*s,rr(.4,.7),sz*.55,sz*rr(.9,1.25),c,.72,al,dl);if(sin(t)<0)PD[pl+8]*=-1,PD[pl+9]*=-1}};
/* ---- school characters: what flies off when something of this school hits. a angle, sp half spread, n count, v speed, up, sz size ---- */
const vary=p=>p.v[Math.floor(rnd()*p.v.length)];
const DEBF=(...a)=>DEB._f(...a);
const DEB={
 steel(x,y,z,a,sp,n,v,up,sz){const p=PAL.steel;for(let i=cnt(n);i>0;i--){const t=a+rr(-sp,sp)*rnd(),s=v*rr(.6,1.7);E(K.spark,x,y,z,sin(t)*s,up*rr(-.2,1.3),cos(t)*s,rr(.18,.5),.05*sz,.012,vary(p),2.1,1)}
  for(let i=cnt(n*.22);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.2,.7);E(K.chunk,x,y,z,sin(t)*s,up*rr(.4,1.2),cos(t)*s,rr(.4,.7),rr(.05,.1)*sz,.03,p.s,1,1)}inkDrops(x,y,z,a,sp,n*.16,v*.7,INK,sz*.9)},
 ownfire(x,y,z,a,sp,n,v,up,sz){DEBF(PAL.ownfire,x,y,z,a,sp,n,v,up,sz)},
 ember(x,y,z,a,sp,n,v,up,sz){DEBF(PAL.ember,x,y,z,a,sp,n,v,up,sz)},
 _f(p,x,y,z,a,sp,n,v,up,sz){for(let i=cnt(n*.55);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.15,.75);E(K.flame,x,y,z,sin(t)*s,up*rr(0,.9),cos(t)*s,rr(.26,.55),rr(.14,.3)*sz,.06*sz,vary(p),1.7,.95)}
  for(let i=cnt(n*.5);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.4,1.3);E(K.mote,x,y,z,sin(t)*s,up*rr(.2,1.2),cos(t)*s,rr(.5,1.1),.055*sz,.015,vary(p),2.4,1);swirl(x,z,rr(-1.6,1.6))}
  for(let i=cnt(n*.18);i>0;i--)E(K.smoke,x,y+.2,z,rr(-1,1),rr(.8,1.8),rr(-1,1),rr(.6,1),.22*sz,.6*sz,p.s,1,.5,.08)},
 rime(x,y,z,a,sp,n,v,up,sz){const p=PAL.rime;for(let i=cnt(n*.8);i>0;i--){const t=a+rr(-sp,sp)*rnd(),s=v*rr(.35,1.25);E(K.drop,x,y,z,sin(t)*s,up*rr(.3,1.7),cos(t)*s,rr(.4,.8),rr(.06,.15)*sz,.03,vary(p),1.05,.95)}
  for(let i=cnt(n*.22);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.2,.6);E(K.foam,x,y,z,sin(t)*s,up*rr(.4,1.1),cos(t)*s,rr(.35,.6),rr(.12,.2)*sz,rr(.2,.3)*sz,FOAM,.9,.9)}
  for(let i=cnt(n*.18);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.1,.45);E(K.mist,x,y-.2,z,sin(t)*s,rr(0,.5),cos(t)*s,rr(.4,.8),.22*sz,.55*sz,p.c,.55,.28)}},
 glass(x,y,z,a,sp,n,v,up,sz){const p=PAL.glass;for(let i=cnt(n*.8);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.35,1.35);E(K.facet,x,y,z,sin(t)*s,up*rr(.3,1.7),cos(t)*s,rr(.5,1),rr(.07,.2)*sz,.05,vary(p),1.25,.95)}
  for(let i=cnt(n*.3);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.8,1.7);E(K.needle,x,y,z,sin(t)*s,up*rr(-.1,.6),cos(t)*s,rr(.12,.28),.03*sz,.01,vary(p),1.7,1)}
  for(let i=cnt(n*.12);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.2,.7);E(K.frond,x,y,z,sin(t)*s,up*rr(.4,1.3),cos(t)*s,rr(.6,1),rr(.12,.2)*sz,.08*sz,JADE,.9,1)}},
 radiant(x,y,z,a,sp,n,v,up,sz){const p=PAL.radiant,m=cnt(n*.65),t0=rnd()*TAU;for(let i=0;i<m;i++){const t=sp>2?t0+i/m*TAU:a+(i/Math.max(1,m-1)*2-1)*sp,s=v*(i&1?1.5:1);E(K.ray,x,y,z,sin(t)*s,up*.35,cos(t)*s,rr(.22,.36),.07*sz,.02,p.v[i%3],1.8,1)}
  for(let i=cnt(n*.45);i>0;i--)E(K.mote,x+rr(-.4,.4)*sz,y+rr(-.3,.3),z+rr(-.4,.4)*sz,rr(-.8,.8),rr(.4,1.8),rr(-.8,.8),rr(.6,1.2),.06*sz,.015,vary(p),1.7,.9);
  for(let i=cnt(n*.24);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.2,.7);E(K.flake,x,y,z,sin(t)*s,up*rr(.4,1.4),cos(t)*s,rr(.6,1.1),rr(.07,.13)*sz,.03,GOLD,1,1)}
  for(let i=cnt(n*.12);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.15,.5);E(K.petal,x,y,z,sin(t)*s,up*rr(.4,1.2),cos(t)*s,rr(.8,1.3),rr(.1,.16)*sz,.08*sz,PETAL,.95,1);swirl(x,z,rr(-1.6,1.6))}},
 hollow(x,y,z,a,sp,n,v,up,sz){const p=PAL.hollow,w=rnd()<.5?5:-5;for(let i=cnt(n*.6);i>0;i--){const t=rnd()*TAU,q=rr(.6,1.4)*sz;E(K.wisp,x+sin(t)*q,y+rr(-.5,.6)*sz,z+cos(t)*q,0,rr(-.3,.3),0,rr(.24,.42),.1*sz,.03,vary(p),1.5,.95);PD[pl+24]=.018;PD[pl+18]=0;swirl(x,z,w,.96)}
  for(let i=cnt(n*.3);i>0;i--)E(K.dark,x+rr(-.2,.2),y,z+rr(-.2,.2),rr(-1,1),rr(0,1),rr(-1,1),rr(.35,.6),.32*sz,.12*sz,p.s,1,.85);
  for(let i=cnt(n*.35);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.4,1);E(K.needle,x,y,z,sin(t)*s,up*rr(0,.7),cos(t)*s,rr(.2,.35),.045*sz,.01,p.c,1.8,1,.16)}
  for(let i=cnt(n*.16);i>0;i--){const t=rnd()*TAU;E(K.fox,x+sin(t)*.3*sz,y+rr(-.2,.4),z+cos(t)*.3*sz,sin(t)*.8,rr(.6,1.6),cos(t)*.8,rr(.4,.8),rr(.12,.2)*sz,.05,p.v[2],1,.85)}
  inkDrops(x,y,z,a,sp,n*.2,v*.7,p.k,sz)},
 venom(x,y,z,a,sp,n,v,up,sz){const p=PAL.venom;for(let i=cnt(n*.8);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.2,.95);E(K.drop,x,y,z,sin(t)*s,up*rr(.3,1.7),cos(t)*s,rr(.4,.8),rr(.05,.12)*sz,.03,vary(p),1.1,1)}
  for(let i=cnt(n*.35);i>0;i--)E(K.bubble,x+rr(-.4,.4)*sz,y+rr(-.5,.2),z+rr(-.4,.4)*sz,rr(-.6,.6),rr(.2,1),rr(-.6,.6),rr(.5,1.1),rr(.05,.09)*sz,rr(.1,.17)*sz,p.c,1.2,.9);
  for(let i=cnt(n*.12);i>0;i--)E(K.mist,x,y,z,rr(-1,1),rr(.2,.8),rr(-1,1),rr(.6,1),.25*sz,.7*sz,p.d,1,.4);inkDrops(x,y,z,a,sp,n*.12,v*.6,p.k,sz)},
 verdant(x,y,z,a,sp,n,v,up,sz){const p=PAL.verdant;for(let i=cnt(n*.75);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.3,1.1);E(K.leaf,x,y,z,sin(t)*s,up*rr(.3,1.4),cos(t)*s,rr(.7,1.4),rr(.09,.17)*sz,.07*sz,vary(p),.95,1);swirl(x,z,rr(-1.8,1.8))}
  for(let i=cnt(n*.4);i>0;i--)E(K.mote,x+rr(-.4,.4)*sz,y,z+rr(-.4,.4)*sz,rr(-1,1),rr(.2,1.4),rr(-1,1),rr(.6,1.2),.05*sz,.02,p.v[2],1.5,.9);
  for(let i=cnt(n*.12);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.2,.6);E(K.frond,x,y,z,sin(t)*s,up*rr(.4,1.2),cos(t)*s,rr(.7,1.2),rr(.16,.26)*sz,.1*sz,p.v[1],.9,1);swirl(x,z,rr(-2,2))}},
 spirit(x,y,z,a,sp,n,v,up,sz){const p=PAL.spirit,m=cnt(n*.55),w=rnd()<.5?4.5:-4.5;for(let i=0;i<m;i++){const t=i/m*TAU+rnd()*.6,s=v*rr(.2,.45);E(K.wisp,x+sin(t)*.15,y,z+cos(t)*.15,sin(t)*s,up*rr(.2,.9),cos(t)*s,rr(.5,.9),.11*sz,.04,vary(p),1.4,.9);swirl(x,z,w)}
  for(let i=cnt(n*.35);i>0;i--)E(K.mote,x+rr(-.3,.3),y,z+rr(-.3,.3),rr(-1,1),rr(.3,1.6),rr(-1,1),rr(.5,1),.05*sz,.015,p.h,1.5,.9);if(n>4)clouds(x,y-.25,z,n*.14,v*.32,.3*sz,mix3(PAPER,p.c,.45),.75)},
 gale(x,y,z,a,sp,n,v,up,sz){const p=PAL.gale,w=rnd()<.5?1:-1;for(let i=cnt(n*.3);i>0;i--){const t=a+rr(-sp,sp),s=v*rr(.25,.8);E(K.curl,x,y+rr(-.3,.3),z,sin(t)*s,up*rr(0,.4),cos(t)*s,rr(.3,.55),.2*sz,.5*sz,p.c,1,.6);PD[pl+11]=w*rr(9,15)}
  for(let i=cnt(n*.6);i>0;i--){const t=rnd()*TAU,q=rr(.2,.5)*sz;E(K.needle,x+sin(t)*q,y+rr(-.5,.5),z+cos(t)*q,sin(t)*v*.45,up*rr(-.1,.4),cos(t)*v*.45,rr(.25,.45),.045*sz,.01,vary(p),1.4,.85);PD[pl+27]=.4;swirl(x,z,w*rr(6,10))}if(n>4)clouds(x,y-.25,z,n*.12,v*.3,.28*sz,mix3(PAPER,p.c,.6),.7)}
};
const deb=(s,x,y,z,a,sp,n,v,up,sz)=>(DEB[s]||DEB.steel)(x,y,z,a,sp,n,v,up,sz);
const starFlash=(x,y,z,s,c,I,L)=>{const f=share(s*.6);s*=.55+.45*f;I*=clamp(.36/(.25*c[0]+.6*c[1]+.15*c[2]),.4,1.05)*(.25+.75*f);E(K.star,x,y,z,0,0,0,L,s*.6,s,c,I*.8,1);E(K.glow,x,y,z,0,0,0,L*.8,s*.42,s*.28,c,I*.22,.5)};
/* dust kicked out along the floor */
const dust=(x,z,r,n,al=.4)=>{for(let i=cnt(n);i>0;i--){const t=rnd()*TAU,v=r*rr(1.6,3);E(K.dustp,x+sin(t)*r*.4,.12,z+cos(t)*r*.4,sin(t)*v,rr(.2,.7),cos(t)*v,rr(.45,.85),r*.14+.12,r*.34+.3,DUST,.62,al*.5);PD[pl+18]=0;PD[pl+19]=3.6}if(n>2)clouds(x,.14,z,n*.45,r*1.9,.18+r*.2,DUSTP,al*1.5)},DUSTP=lin("#cdbd9d");

/* ---- effects that live for a while and follow something ---- */
let live=[];
const NONE={update(){},end(){}};
const addLive=o=>{live.push(o);return o};

/* ---- projectiles ---- */
const i7=q=>q.k7=!q.k7;
const gq={c:null,d:null,id:4},GQ=P=>{gq.c=GOLD;gq.d=PAL.radiant.d;return gq};
class Shot{
  constructor(p){this.p=p;this.s=mine(NB.SCHOOLS[p.school]?p.school:"steel",p.team==="hero");this.v=p.visual||"bolt";this.r=Math.max(.16,p.r||.3);this.t=0;this.a={};this.b={};this.seed=rnd();this.em=0;this.spin=rnd()*TAU;this.dead=false;this.ret=0;this.foe=p.team==="foe";p.step=p.ability&&p.ability.step||0;
    const P=PAL[this.s],y=p.y||1.1;starFlash(p.x,y,p.z,this.r*2.2+.25,P.c,1.1,.1)}
  every(dt,rate){this.em+=dt*rate*Q;const n=this.em|0;this.em-=n;return n}
  update(dt,p){
    if(this.dead)return;this.t+=dt;const P=PAL[this.s],s=this.s,r=this.r,t=this.t,a=p.ang||0,sx=sin(a),cz=cos(a),arc=p.arcY?p.arcY*sin(Math.PI*clamp((p.trav||0)/(p.range||1),0,1)):0,x=p.x,z=p.z,y=(p.y||1.1)+arc;let n;
    this.x=x;this.y=y;this.z=z;
    if(this.ret){/* sent home: a white hot star that drags a stroke of ink with a pale gold heart. It no longer looks like the shot of a foe */
      const g=clamp((t-this.ret)*9,0,1),w=r*.6+.2;pool(x,z,r*2.2+.8,STRAW,.16,1);rib(this.g,x,y,z,w*1.5,.36,INK,1,.95,0);rib(this.g2,x,y+.02,z,w*.8,.3,STRAW,1,1,0);
      B(K.star,x,y,z,(r*2+.75)*(1.7-.7*g),t*9,PALE,1,1);B(K.still,x,y,z,r*1.2+.2,0,PALE,1.1,1);if(this.every(dt,24))E(i7(this)?K.ink:K.flake,x,y,z,rr(-1,1),rr(.2,1.4),rr(-1,1),rr(.3,.5),.12,.03,this.k7?INK:STRAW,1,1);return}
    else if(this.foe){G(LA,"i",11,x,z,0,r*1.5+.2,0,WARN,1,.85,WARN,1,r*1.5+.15,0,0,0,GA);B(K.glow,x,y,z,r*2.6+.25,0,WARN,.55,.5)}else pool(x,z,r*2.4+.6,P.c,.12,.8);
    switch(this.v){
     case"orb":orb(x,y,z,r*1.15,s,1,this.seed);rib(this.a,x,y,z,r*.75,.3,P.c,.8,.6,.75);
      for(n=this.every(dt,26);n>0;n--){const q=rnd()*TAU;if(s==="hollow"){E(K.wisp,x+sin(q)*r*2.4,y+rr(-1,1)*r,z+cos(q)*r*2.4,0,0,0,.26,.09,.03,P.c,1.3,.8);PD[pl+18]=0;swirl(x+sx*.8,z+cz*.8,6,.9)}else E(fiery(s)?K.flame:s==="rime"?K.drop:s==="venom"?K.drop:s==="verdant"?K.leaf:K.mote,x+sin(q)*r*.7,y+rr(-.6,.6)*r,z+cos(q)*r*.7,rr(-.7,.7),rr(-.2,.8),rr(-.7,.7),rr(.3,.6),r*.32,r*.1,vary(P),1.4,.85)}break;
     case"shard":put("shard",x,y,z,r*.75,r*.75,r*1.5,a,0,t*13,s==="glass"?PAL.glass.v[(this.seed*4)|0]:P.c,1,1);rib(this.a,x-sx*r,y,z-cz*r,r*.4,.2,P.c,1.1,.75);if(this.every(dt,16))E(s==="rime"?K.drop:K.facet,x,y,z,rr(-1,1),rr(0,1.4),rr(-1,1),rr(.3,.5),r*.3,r*.12,vary(P),1.3,.9);break;
     case"arrow":{const k=clamp(r/.3,.8,1.7);put("arrow",x-sx*.25,y,z-cz*.25,k,k,k,a,p.arcY?-Math.atan(p.arcY*Math.PI/(p.range||8)*cos(Math.PI*(p.trav||0)/(p.range||1))):0,t*5,P.c,1,1);rib(this.a,x-sx*.5,y,z-cz*.5,r*.24,.22,P.c,.9,.7,.6);if(s!=="steel"&&this.every(dt,14))E(fiery(s)?K.flame:s==="verdant"?K.leaf:s==="venom"?K.drop:K.mote,x,y,z,rr(-.5,.5),rr(0,.8),rr(-.5,.5),.4,r*.4,r*.15,vary(P),1.4,.9);break}
     case"knife":{const k=clamp(r/.26,.85,1.8);put("knife",x,y,z,k,k,k,a+t*24,0,.12,P.c,1,1);rib(this.a,x+sin(a+t*24)*.3*k,y,z+cos(a+t*24)*.3*k,r*.2,.16,P.h,1,.7,.7);rib(this.b,x,y,z,r*.42,.18,P.c,.45,.45,.6);break}
     case"flame":B(K.glow,x,y,z,r*1.9,0,P.c,1,.7);B(K.glow,x,y,z,r*.7,0,P.h,1.7,1);for(n=this.every(dt,60);n>0;n--)E(K.flame,x+rr(-.4,.4)*r,y+rr(-.4,.4)*r,z+rr(-.4,.4)*r,sx*2,rr(0,.8),cz*2,rr(.2,.4),r*rr(.7,1.1),r*.25,vary(P),1.5,.9);if(this.every(dt*.2,60)>0)E(K.smoke,x,y+.1,z,0,.8,0,.6,r*.6,r*1.5,P.s,1,.35);break;
     case"coin":case"charm":{const k=clamp(r/.24,.85,2)*.62,w=sin(t*15);put("charm",x,y,z,k,k,k,a,.22*w,.5*sin(t*11+1),P.c,1,1);B(K.glow,x,y,z,r*1.7,0,P.c,.35,.5);rib(this.a,x,y,z,r*.55,.26,CHARM,.7,.75,.35);if(this.every(dt,9))E(K.mote,x-sx*.3,y,z-cz*.3,rr(-.5,.5),rr(0,.7),rr(-.5,.5),.45,.06,.015,vary(P),1.4,.9);break}
     case"paper":{const k=clamp(r/.24,.85,2)*.66,w=sin(t*13);put("paper",x,y,z,k,k,k,a+.25*sin(t*7),.3*w,.7*sin(t*9+this.seed*6),P.c,1,1);rib(this.a,x,y,z,r*.5,.24,PAPER,.6,.6,.2);rib(this.b,x+cz*r,y-.05,z-sx*r,r*.12,.3,P.c,1,.7,.6);if(this.every(dt,7))E(rnd()<.5?K.fly:K.page,x-sx*.3,y,z-cz*.3,rr(-.7,.7),rr(.2,.9),rr(-.7,.7),rr(.45,.7),.14,.07,PAPER,.85,1);break}
     case"leaf":{const k=clamp(r/.3,.8,2.2)*.62,q=a+t*17;put("leaf",x,y,z,k,k,k,q,0,.18*sin(t*8),JADE,1,1);rib(this.a,x+sin(q)*k,y,z+cos(q)*k,r*.28,.2,P.c,.8,.7,.45);rib(this.b,x-sin(q)*k,y,z-cos(q)*k,r*.28,.2,JADE,.8,.6,.45);if(this.every(dt,9))E(rnd()<.5?K.curl:K.frond,x-sx*.3,y,z-cz*.3,rr(-.8,.8),rr(.1,.9),rr(-.8,.8),rr(.35,.55),.18,.1,rnd()<.5?PAL.gale.c:JADE,.85,.85);break}
     case"brush":{const k=clamp(r/.3,.9,2);put("brush",x-sx*.1,y+.05*sin(t*20),z-cz*.1,k*.8,k*.8,k*.8,a,.12*sin(t*16),t*3,P.c,1,1);const w=sin(t*14)*r*.8;rib(this.a,x+cz*w,y,z-sx*w,r*.85,.38,INK,1,.95,0);rib(this.b,x+cz*w,y+.03,z-sx*w,r*.3,.3,P.c,1,.8,.5);if(this.every(dt,16))E(K.ink,x+cz*w,y,z-sx*w,-sx*rr(0,2),rr(0,1.4),-cz*rr(0,2),rr(.35,.55),r*.4,.03,P.k,1,.95);break}
     case"hair":{const q=t*20;for(let i=0;i<3;i++){const s1=(i-1)*.7,o=sin(q+i*2.1)*r*.55,X=x+cz*(s1*r+o*.4),Z=z-sx*(s1*r+o*.4);rib(i===0?this.a:i===1?this.b:(this.c=this.c||{}),X,y+cos(q+i*2.1)*r*.5,Z,r*.14,.24,i===1?GOLD:PAL.radiant.v[2],1.05,.9,.55)}B(K.hair,x-sx*.25,y,z-cz*.25,r*1.7,Math.atan2(-cz*.8,sx),GOLD,.95,1);B(K.glow,x,y,z,r*1.2,0,GOLD,.5,.6);if(this.every(dt,9))E(K.flake,x,y,z,rr(-.6,.6),rr(0,.9),rr(-.6,.6),.4,.08,.02,GOLD,1,1);break}
     case"bell":case"gong":{put("gong",x,y,z,r*1.75,r*1.75,r*1.75,a+t*2,.95+.12*sin(t*26),0,P.c,1,1);const w=Math.max(r*2.1,.7);for(let i=0;i<3;i++){const k=((t*2.6+i/3)%1);slashArc(x-sx*(.1+k*.9),y-.2,z-cz*(.1+k*.9),a,1.5,w*(1+.35*k),w*(.8+.35*k),1,s,0,(1-k)*.8,.85,0,0,0,.18,GQ(P))}if(this.every(dt,8))E(K.flake,x,y,z,rr(-1,1),rr(.2,1.2),rr(-1,1),.5,.09,.03,GOLD,1,1);break}
     case"chain":{put("hook",x,y,z,r*3.2,r*3.2,r*3.2,a,0,0,P.c,1,1.4);B(K.glow,x,y,z,r*3,0,P.c,.4,.6);if(this.every(dt,10))E(K.fox,x-sx*.4,y,z-cz*.4,rr(-.5,.5),rr(.3,1),rr(-.5,.5),.5,.2,.06,mix3(FOAM,P.c,.4),.9,.8);const q=p.src;if(q)beamPut("i",3,q.x+sin(q.face||0)*.5,1,q.z+cos(q.face||0)*.5,x-sx*r*1.2,y,z-cz*r*1.2,.13,0,s,1,1,0,0);if(this.every(dt,18))E(K.spark,x,y,z,rr(-2,2),rr(0,2),rr(-2,2),.3,.035,.01,P.c,1.6,1);break}
     case"spirit":{const w=t*13,F1=mix3(FOAM,P.c,.25);B(K.glow,x,y,z,r*2,0,P.c,.5,.55);B(K.fox,x,y+r*.35,z,r*1.75,.16*sin(t*9),F1,.95,1);B(K.fox,x+.03,y+r*.2,z+.02,r*1.0,-.2*sin(t*11),FOAM,1,.9);if(this.every(dt,8))E(K.fox,x-sx*.3,y,z-cz*.3,rr(-.4,.4),rr(.2,.8),rr(-.4,.4),rr(.35,.6),r*.9,r*.3,F1,.9,.8);const ox=cos(a)*sin(w)*r*1.1,oz=-sin(a)*sin(w)*r*1.1,oy=cos(w)*r*.9;rib(this.a,x+ox,y+oy,z+oz,r*.3,.42,P.c,1.3,.9,.85);rib(this.b,x-ox,y-oy,z-oz,r*.3,.42,P.h,1,.8,.85);if(this.every(dt,12))E(K.mote,x,y,z,rr(-.5,.5),rr(0,.7),rr(-.5,.5),.6,.05,.015,P.h,1.6,.9);break}
     case"wave":{const w=Math.max(r,.5),al=clamp(t*8,0,1);if(s==="rime"){for(n=this.every(dt,22);n>0;n--){const q=rr(-1,1);E(K.foam,x+cz*q*w*1.35-sx*.35*q*q,y-.05,z-sx*q*w*1.35-cz*.35*q*q,-sx*.6,rr(.6,2),-cz*.6,rr(.3,.5),.2,.34,FOAM,.9,.95)}}slashArc(x-sx*w*1.15,y-.25,z-cz*w*1.15,a,1.75,w*1.95,w*1.0,1,s,0,al,1.05,0,0,0,.2);slashArc(x-sx*w*1.45,y-.35,z-cz*w*1.45,a,1.5,w*1.9,w*1.1,-1,s,0,al*.45,.9,0,0,0,.2);
       for(n=this.every(dt,34);n>0;n--){const q=rr(-1,1);E(fiery(s)?K.flame:s==="verdant"?K.leaf:s==="rime"?K.drop:s==="venom"?K.drop:K.needle,x+cz*q*w*1.2-sx*.4*q*q,y-.4,z-sx*q*w*1.2-cz*.4*q*q,-sx*1.5,rr(0,1.6),-cz*1.5,rr(.25,.45),.08,.02,vary(P),1.5,.9)}if(this.every(dt*.3,34))dust(x,z,.4,1,.3);break}
     case"rock":put("rock",x,y,z,r*1.05,r*1.05,r*1.05,a,t*8,t*2,P.c,1.2,1);for(n=this.every(dt,20);n>0;n--)E(K.smoke,x,y,z,rr(-.4,.4),rr(0,.5),rr(-.4,.4),rr(.35,.65),r*.4,r*.85,DUST,.5,.45);if(this.every(dt*.4,20))E(K.chunk,x,y,z,rr(-1,1),1,rr(-1,1),.5,r*.2,r*.1,PAL.steel.s,1,1);break;
     case"spore":{const w=r*(1+.08*sin(t*14));orb(x,y,z,w,s==="steel"?"verdant":s,.95,this.seed);for(let i=0;i<5;i++){const q=t*3+i*1.257;B(K.still,x+sin(q)*r*1.7,y+sin(q*2.1)*r*.6,z+cos(q)*r*1.7,.075,0,P.h,1.5,.95)}for(n=this.every(dt,16);n>0;n--)E(K.mote,x,y,z,rr(-.5,.5),rr(-.3,.4),rr(-.5,.5),rr(.6,1),r*.24,.02,P.c,1.2,.8);break}
     default:{const l=clamp((p.trav||0)+.1,.1,1.5+r*1.5);beamPut("i",4,x-sx*l,y,z-cz*l,x,y,z,r*.62,0,s,1,1,.55,0,0,0,0,this.seed);B(K.star,x,y,z,r*1.5,t*3,P.h,.9,.8);if(s==="gale"||s==="spirit")rib(this.a,x+cz*sin(t*16)*r,y,z-sx*sin(t*16)*r,r*.22,.28,P.c,1,.8);else rib(this.a,x-sx*.3,y,z-cz*.3,r*.45,.22,P.c,.6,.55);
       if(this.every(dt,18))E(fiery(s)?K.flame:s==="rime"?K.drop:s==="venom"?K.drop:s==="verdant"?K.leaf:s==="glass"?K.facet:K.mote,x-sx*.3,y,z-cz*.3,rr(-.8,.8),rr(0,.8),rr(-.8,.8),rr(.3,.5),.08,.02,vary(P),1.5,.9)}
    }
  }
  end(p){if(this.dead)return;this.dead=true;if(this.x===undefined)return;const q=p&&p.x!==undefined?p:this.p,P=PAL[this.s],a=(q.ang||0)+Math.PI,hit=q.hits&&q.hits.length&&!(q.trav>=(q.range||0))&&!q.wall;
    if(q.wall){starFlash(this.x,this.y,this.z,.55+this.r,P.c,1.3,.12);deb(this.s,this.x,this.y,this.z,a,1.1,7,4,3,.8);dust(this.x,this.z,.4,3)}
    else if(!hit){E(K.ring,this.x,this.y,this.z,0,0,0,.2,this.r*.6,this.r*1.6,P.c,.8,.6);deb(this.s,this.x,this.y,this.z,a+Math.PI,.9,3,2.4,1.5,.6)}
    else shock(this.x,this.z,this.r*2+.5,this.s,.25,.18,.55)}
}

/* ---- zones ---- */
const LOOK={field:0,fire:1,frost:2,light:3,rot:4,storm:5,vines:6,bells:7,gongs:7,ink:8,glass:9,sand:10,lotus:11,moonwater:12};
const OZ={seed:0,add:.5,age:0,k:0},SAND=lin("#d8b06a");
class Zone{
  constructor(z){this.s=mine(NB.SCHOOLS[z.school]?z.school:"steel",z.team==="hero");this.v=LOOK[z.visual]??0;this.foe=z.team!=="hero"&&!z.calm;this.t=0;this.seed=rnd();this.em=0;this.em2=0;this.dead=false;const P=PAL[this.s];shock(z.x,z.z,z.r,this.s,.45,.35,.7);if(this.v===12)deb("rime",z.x,.3,z.z,0,Math.PI,7+z.r*2,3+z.r,4,1);if(this.v===11)goldDust(z.x,.4,z.z,8,2+z.r*.6,2.4);if(this.v===2||this.v===9)deb(this.s,z.x,.3,z.z,0,Math.PI,8,4+z.r,3,1);this.x=z.x;this.z=z.z;this.r=z.r;this.P=z.team==="hero"&&this.s==="radiant"?PAL.owngold:P}
  draw(al){const P=this.P;OZ.seed=this.seed;OZ.age=this.t;G(LZ,"i",0,this.x,this.z,0,this.r+.25,0,P.c,1,al,P.d,1,this.r,this.v,this.foe?1:0,1,OZ)}
  update(dt,z){if(this.dead)return;this.t+=dt;this.x=z.x;this.z=z.z;const r=this.r=z.r*Math.min(1,.35+this.t*5),P=this.P,x=z.x,q=z.z,v=this.v,left=z.dur!==undefined?z.dur-(z.t||0):9;let al=clamp(this.t*6,0,1)*clamp(left*4,.0,1);if(z.delay&&z.t<z.delay)al*=.45+.15*sin(z.t*18);
    this.draw(al);
    const A=r*r;this.em+=dt*Q*Math.min(70,[2.5,7,2.6,2.2,4,4,1.5,1.6,2.5,2,2.6,1.5,1.4][v]*A);let n=this.em|0;this.em-=n;if(bud<0)n=n>>1;
    for(;n>0;n--){const a=rnd()*TAU,d=r*Math.sqrt(rnd())*.95,px=x+sin(a)*d,pz=q+cos(a)*d;
      switch(v){
       case 1:E(K.flame,px,.1,pz,rr(-.3,.3),rr(.6,1.8),rr(-.3,.3),rr(.35,.7),rr(.2,.42),.08,vary(P),1.35,.85);if(rnd()<.35){E(K.mote,px,.3,pz,rr(-.5,.5),rr(1.4,3),rr(-.5,.5),rr(.8,1.4),.05,.015,vary(P),2.2,1);swirl(x,q,rr(-.6,.6))}if(rnd()<.08)E(K.smoke,px,.6,pz,0,1.4,0,1.1,.35,.8,P.s,1,.3);break;
       case 2:if(rnd()<.6)E(K.snow,px,rr(.3,1.8),pz,rr(-.5,.5),rr(-.3,.2),rr(-.5,.5),rr(.8,1.4),rr(.06,.11),.05,P.h,1.1,.85);else{E(K.mist,px,.2,pz,rr(-.4,.4),.1,rr(-.4,.4),rr(.9,1.5),.35,.8,P.c,.6,.22)}break;
       case 3:E(K.mote,px,rr(.1,.5),pz,0,rr(.5,1.5),0,rr(.9,1.6),.06,.02,vary(P),1.6,.85);if(rnd()<.16)E(K.ray,px,.1,pz,0,7,0,.5,.05,.02,P.c,1,.6);break;
       case 4:if(rnd()<.6)E(K.bubble,px,.08,pz,0,rr(.1,.5),0,rr(.6,1.1),.05,rr(.13,.24),P.c,1,.85);else E(K.mist,px,.2,pz,rr(-.3,.3),.3,rr(-.3,.3),rr(1,1.7),.3,.85,P.d,.9,.3);break;
       case 5:{E(rnd()<.35?K.curl:K.needle,px,rr(.1,1.7),pz,cos(a)*.01,rr(.1,.8),0,rr(.4,.8),rnd()<.35?.25:.05,.03,vary(P),1.1,.6);PD[pl+27]=.3;PD[pl+19]=0;swirl(x,q,3.4*(1.3-d/r*.5)*-1,-.12)}break;
       case 6:E(K.leaf,px,.2,pz,rr(-.5,.5),rr(.5,1.6),rr(-.5,.5),rr(.7,1.3),rr(.08,.14),.07,vary(P),.95,1);break;
       case 7:if(rnd()<.4)E(K.flake,px,rr(.2,.7),pz,0,rr(.4,1),0,rr(.6,1),.11,.03,GOLD,1,1);else E(K.mote,px,.2,pz,0,rr(.4,1.2),0,1,.05,.015,P.c,1.6,.8);break;
       case 8:if(rnd()<.5){E(K.wisp,px,.1,pz,0,rr(.7,1.9),0,rr(.6,1),.12,.03,P.c,1.1,.8);swirl(x,q,1.6,.4)}else E(K.dark,px,.15,pz,0,rr(.3,.9),0,rr(.6,1),.28,.1,P.s,1,.8);break;
       case 9:E(rnd()<.5?K.glint:K.facet,px,.15,pz,rr(-.4,.4),rr(1,2.6),rr(-.4,.4),rr(.5,.9),.1,.04,vary(P),1.3,.95);break;
       case 10:{E(K.dustp,px,.15,pz,0,rr(.1,.4),0,rr(.5,.9),.16,.42,SAND,.7,.4);PD[pl+18]=0;swirl(x,q,1.6,.35);if(rnd()<.35){E(K.chunk,px,.1,pz,rr(-.4,.4),rr(1.4,2.6),rr(-.4,.4),.5,.05,.03,SAND,.9,1)}}break;
       case 11:if(rnd()<.45){E(K.petal,px,.15,pz,rr(-.4,.4),rr(.7,1.6),rr(-.4,.4),rr(1,1.7),rr(.12,.18),.1,PETAL,.95,1);swirl(x,q,rr(.4,1.2))}else E(K.mote,px,.15,pz,0,rr(.5,1.4),0,rr(.8,1.4),.06,.02,rnd()<.5?GOLD:P.c,1.6,.85);break;
       case 12:if(rnd()<.4)E(K.foam,px,.12,pz,0,rr(.6,1.4),0,rr(.35,.6),.1,.2,FOAM,.75,.8);else{E(K.still,px,.1,pz,0,rr(.2,.7),0,rr(.8,1.4),.05,.02,rnd()<.6?PAL.radiant.v[1]:P.c,1.3,.8)}break;
       default:E(K.mote,px,.1,pz,0,rr(.4,1.3),0,rr(.6,1.1),.055,.015,vary(P),1.6,.85)}}
    if(v===5){this.em2-=dt;if(this.em2<=0){this.em2=rr(.12,.35);const a=rnd()*TAU,b=a+rr(1,2.4),y=rr(.2,1);beamPut("r",1,x+sin(a)*r*.9,y,q+cos(a)*r*.9,x+sin(b)*r*.8,y+rr(-.2,.6),q+cos(b)*r*.8,.4,.14,this.s,.8,1.1,.9)}}
    if(v===7){this.em2-=dt;if(this.em2<=0){this.em2=1.1;shock(x,q,r,this.s,.7,.3,.45)}}
  }
  end(){if(this.dead)return;this.dead=true;if(this.t<=0)return;shock(this.x,this.z,this.r,this.s,.35,.2,.4);for(let i=cnt(5);i>0;i--){const a=rnd()*TAU;E(K.mote,this.x+sin(a)*this.r*.8,.2,this.z+cos(a)*this.r*.8,0,rr(.6,1.4),0,.7,.06,.015,this.P.c,1.4,.8)}}
}

/* ---- telegraphs: foes always in one warning red with a pale border, heroes in their school colour ---- */
const OT={seed:0,add:0,age:0,k:0,hx:0,hz:0,oz:0};
/* a deadly blow (q.deadly) has its own look: see the ground program. .42 s before it lands the foe himself lights up: that is the last moment to dodge.
   A blow that can be struck back (q.back) turns gold C.BACK.win seconds before it lands: its rim, and the foe who strikes.
   Events for sound and signs: "deadlySign" {q} when a deadly one begins, "deadlyNow" {q} at the last moment to dodge, "backNow" {q} at the moment to strike back, only when it would hit the hero */
/* HOT is a white that stays white: on this paper, light brighter than about .56 turns into ink (see render.js) */
const LASTMOMENT=()=>C.PERFECT?C.PERFECT[0]:.42,BACKWIN=()=>C.BACK?C.BACK.win:.3,GILT=[.62,.57,.05],glowing=new Map();
NB.system("fx deadly",dt=>{for(const[e,w]of glowing){const t=w.t;const m=e.model&&e.model.mat,u=m&&m.userData&&m.userData.u;if(!e.alive||e.gone||t<=NB.time){glowing.delete(e);if(u)u.flash.value=0;continue}
  const f=.5+.5*Math.cos((t-NB.time)*46);if(u){u.flash.value=.3+.6*f;w.gold?u.flashCol.value.setRGB(.62,.57,.08):u.flashCol.value.setRGB(.92,.88*f,.76*f)}}},79);
class Tele{
  constructor(q){this.q=q;this.foe=q.team!=="hero";this.sh=q.shape==="cone"?1:q.shape==="line"?2:q.shape==="ring"?3:0;const P=pal(mine(q.school,!this.foe));this.big=this.foe&&q.deadly===true;this.c=this.big?WARN3:this.foe?WARN:P.c;this.c2=this.big?HOT:this.foe?WARN2:P.h;this.dead=false;this.seed=rnd();this.drawn=false;this.told=this.gilt=false;if(this.big)NB.emit("deadlySign",{q})}
  /* the moment to strike back: a gold ring closes round the foe */
  gild(q){this.gilt=true;const e=q.src,h=NB.hero;if(!e||!e.alive||!h||!h.alive||!C.inTele(q,h,.5))return;NB.emit("backNow",{q});const left=Math.max(.1,q.dur-q.t);glowing.set(e,{t:NB.time+left,gold:true});
    const y=(e.y||0)+(e.h||1.8)*.6,b=1+e.r*.8;E(K.ring,e.x,y,e.z,0,0,0,left,2.3*b,.5*b,GILT,1,1);E(K.star,e.x,y,e.z,0,0,0,.2,2.6*b,.7,GILT,1,1);E(K.star,e.x,y+.05,e.z,0,0,0,.12,1.3*b,.3,HOT,1,1)}
  /* the last moment to dodge */
  now(q){this.told=true;NB.emit("deadlyNow",{q});const e=q.src;if(!e||!e.alive)return;glowing.set(e,{t:NB.time+Math.max(.1,q.dur-q.t)});const y=(e.y||0)+(e.h||1.8)*.72,b=1+e.r;
    E(K.star,e.x,y,e.z,0,0,0,.26,2.4*b,.5,PALE,1,1);for(let i=0;i<8;i++){const a=i/8*TAU;E(K.needle,e.x+sin(a)*1.9*b,y,e.z+cos(a)*1.9*b,-sin(a)*8*b,0,-cos(a)*8*b,.2,.12,.03,i&1?HOT:INK,1,1)}}
  draw(sec,mode,k,life){const q=this.q,line=this.sh===2,L=line||this.sh===1?q.len:q.r,m=this.big?1.75:.6;OT.seed=this.seed;OT.age=sec==="i"?q.t:0;OT.k=k;if(line){OT.hx=q.w/2+m;OT.hz=q.len/2+m;OT.oz=q.len/2}else{OT.hx=OT.hz=L+m;OT.oz=0}
    G(LA,this.foe?sec==="i"?"w":"v":sec,this.sh,q.x,q.z,q.ang||0,0,life,this.c,1,1,this.c2,1,L,this.sh===1?q.arc:line?q.w:this.sh===3?q.inner||0:0,mode,this.big?(q.back?3:2)+clamp(1-LASTMOMENT()/Math.max(.1,q.dur),0,.99)*.95:this.foe?q.back?1.005+clamp(1-BACKWIN()/Math.max(.1,q.dur),0,.98)*.49:1:0,OT)}
  update(dt,q){if(this.dead)return;this.q=q;this.drawn=true;if(this.big&&!this.told&&q.dur-q.t<=LASTMOMENT())this.now(q);if(this.foe&&q.back&&!this.gilt&&q.dur-q.t<=BACKWIN())this.gild(q);this.draw("i",0,clamp(q.t/q.dur,0,1),0)}
  end(hit){if(this.dead)return;this.dead=true;if(!this.drawn)return;this.draw("r",hit===false?2:1,0,hit===false?.25:.24);if(hit===false)return;
    if(this.big){const q=this.q,L=this.sh===2?q.len*.5:0,x=q.x+sin(q.ang||0)*L,z=q.z+cos(q.ang||0)*L,r=Math.min(5,this.sh===1||this.sh===2?q.len*.5:q.r);O.add=.3;G(LA,"r",4,x,z,0,r*1.7,.34,WARN3,1,1,INK,1,r*1.3,.4,0,0,O);O.add=.7;blot(x,z,r*.7,.4,.6);shove(.4);if(q.src)glowing.delete(q.src)}
    const q=this.q,s=mine(NB.SCHOOLS[q.school]?q.school:"steel",!this.foe);let n=cnt(this.foe?7:4);const L=this.sh===1||this.sh===2?q.len:q.r;
    for(;n>0;n--){let a,d,px,pz;if(this.sh===2){d=rnd()*L;const w=rr(-.5,.5)*q.w;px=q.x+sin(q.ang)*d+cos(q.ang)*w;pz=q.z+cos(q.ang)*d-sin(q.ang)*w}else{a=this.sh===1?q.ang+rr(-.5,.5)*q.arc:rnd()*TAU;d=this.sh===3?rr(q.inner,q.r):L*Math.sqrt(rnd());px=q.x+sin(a)*d;pz=q.z+cos(a)*d}
      E(K.smoke,px,.15,pz,rr(-.8,.8),rr(.5,1.3),rr(-.8,.8),rr(.4,.7),.22,.5,DUST,.5,.4);if(rnd()<.6)deb(s,px,.2,pz,0,Math.PI,2,2.5,3.5,.8)}}
}

/* ---- one-shots ---- */
const CLS={mage:"glass",paladin:"radiant",priest:"spirit",rogue:"venom",warrior:"steel",hunter:"verdant",warlock:"hollow",monk:"gale"};
const ofEnt=e=>CLS[e.cls]||(NB.SCHOOLS[e.school]?e.school:"spirit");
const OS={seed:0,add:.7,age:0,k:0};
const sigil=(x,z,r,s,al,prog=-1,spin=.6,life=0)=>{const p=pal(s);OS.seed=life?1:0;G(LA,life?"r":"i",8,x,z,0,r*1.06,life,p.c,1,al,p.d,1,r,prog,3+p.id%6,spin,OS)};
const F={};
F.projectile=p=>new Shot(p);F.zone=z=>new Zone(z);F.telegraph=q=>new Tele(q);
const iq={c:null,d:null,id:0};
F.slash=(x,z,ang,o={})=>{
  const s=o.school||"steel",r=o.len||2.4,arc=o.arc||1.9,y=o.y??.95,dir=o.dir<0?-1:1,hv=!!o.heavy,L=hv?.36:.25,inr=r*(hv?.22:.36),tl=rr(-.16,.16),ln=rr(-.05,.1);
  slashArc(x,y,z,ang,arc,r,inr,dir,s,L,hv?.95:.9,hv?1.02:.95,tl,ln,-.04);if(hv){iq.c=pal(s).k;iq.d=INK;slashArc(x,y-.12,z,ang-dir*.06,arc*1.04,r*1.09,r*.84,dir,s,L*1.05,.8,1,tl,ln,-.03,undefined,iq);slashArc(x,y-.18,z,ang,arc*.9,r*1.05,r*.86,dir,s,L*.8,.55,.95,tl,ln,.0)}else slashArc(x,y-.18,z,ang,arc*.92,r*1.07,r*.84,dir,s,L*.8,.5,.9,tl,ln,-.01);
  const n=cnt((hv?15:7)*(arc/1.9));for(let i=0;i<n;i++){const k=(i+rnd())/n,a=ang+dir*(k-.5)*arc,q=r*rr(.72,1);deb(s,x+sin(a)*q,y+tl*sin(a-ang)*q,z+cos(a)*q,a+dir*.9,.5,hv?1.6:1.1,hv?6:4.5,hv?3:2,hv?.9:.7)}
  if(hv){shock(x+sin(ang)*r*.55,z+cos(ang)*r*.55,r*.7,s,.35,.3,.7);dust(x+sin(ang)*r*.6,z+cos(ang)*r*.6,r*.4,5)}
  return NONE};
F.burst=fast(.7,(x,y,z,o={})=>{const s=o.school||"steel",sz=o.size||1,p=pal(s);starFlash(x,y,z,.7*sz+.35,p.c,1.3,.13);deb(s,x,y,z,0,Math.PI,o.n||14,o.speed||6,o.up??3,sz);return NONE});
/* a ring that lasts longer than .6 announces something and nearly keeps its time */
F.ring=(x,z,r,o={})=>(o.dur>.6?ringS:ringF)(x,z,r,o);
const ring=(x,z,r,o)=>{const s=o.school||"steel",d=o.dur||.5,p=pal(s);shock(x,z,r,s,d,Math.min(.5,.2+r*.07),1);if(o.fill)flashDisc(x,z,r,p.c,.7/(1+.06*r),.6,d*.8);const n=cnt(4+r*2);for(let i=0;i<n;i++){const a=i/n*TAU+rnd()*.4,q=r*.45;deb(s,x+sin(a)*q,.25,z+cos(a)*q,a,.3,1,r*1.7,1.4,.75)}return NONE},ringF=fast(.62,ring),ringS=fast(.85,ring);
/* layered blast: flash, core, ring, debris, smoke, scar, light; each school breaks its own way */
F.explode=fast(.5,(x,z,r,o={})=>{
  const s=o.school||"ember",p=pal(s),L=o.dur||.55,y=.55,dl=s==="hollow"?.17:0,m=Math.min(r,5),gf=share(.3+.28*m);
  if(dl){for(let i=cnt(12+r*5);i>0;i--){const a=rnd()*TAU,q=r*rr(.6,1.2);E(K.wisp,x+sin(a)*q,rr(.2,1.6),z+cos(a)*q,0,0,0,rr(.15,.24),.16,.05,vary(p),1.5,.95);PD[pl+18]=0;PD[pl+24]=.02;swirl(x,z,7,.97)}shock(x,z,r*.9,s,.22,.4,.8);beamPut("r",11,x,.9,z,x,.9,z,m*.5,.34,s,1,1,.4,0,m*.5,0,0)}
  splash(x,y+.3,z,m*.95,rnd()*TAU,p.c,p.k,.4,.85,dl);E(K.star,x,y+.4,z,0,0,0,.15,m*.5*(.5+.5*gf),m*.8*(.5+.5*gf),p.c,.75*gf,.85,dl);E(K.glow,x,y+.3,z,0,0,0,.16,m*.45,m*.3,p.c,.26*gf,.5*gf,dl);inkDrops(x,y,z,0,Math.PI,3+r*1.5,3+r,p.k,1.1,dl);
  G(LA,"r",6,x,z,0,r*.98,.22,p.c,.7*gf,.65*gf,p.c,1,r*.95,0,0,0,GF6);if(dl)LA.d[LA.last+3]+=dl;
  shock(x,z,r*1.02,s,L*.85,.25+r*.13,1,dl);decal(x,z,r*(s==="hollow"?.7:.82),s,1+r*.12,.55,dl*.3);
  R.light(x,1.6,z,p.css,14+m*4,.34,r*2.2+4);if(s==="steel"||fiery(s)||s==="verdant"||s==="gale")dust(x,z,r*.8,4+r*2,.45);
  const n=12+r*6;
  if(fiery(s)){for(let i=cnt(7+r*4);i>0;i--){const a=rnd()*TAU,q=rnd()*r*.4,v=r*rr(.8,2.6);E(K.fire,x+sin(a)*q,rr(.2,1),z+cos(a)*q,sin(a)*v,rr(.5,3),cos(a)*v,L*rr(.6,1.15),m*rr(.14,.2)+.12,m*rr(.26,.38)+.15,rnd()<.4?p.v[0]:p.v[1],.95,.95)}for(let i=cnt(3+r*1.6);i>0;i--){const a=rnd()*TAU,q=rnd()*r*.5;E(K.smoke,x+sin(a)*q,.7,z+cos(a)*q,sin(a)*.8,rr(1,2.4),cos(a)*.8,rr(.9,1.5),m*.18,m*.42,p.s,1,.5,L*.35)}deb(s,x,y,z,0,Math.PI,n,r*2.6+2,6,1+m*.12)}
  else if(s==="rime"){const c=cnt(9+r*4);for(let i=0;i<c;i++){const a=i/c*TAU+rr(-.15,.15),v=r*rr(.7,1.15);E(K.drop,x+sin(a)*r*.25,.2,z+cos(a)*r*.25,sin(a)*v,rr(5,8.5),cos(a)*v,rr(.7,1),rr(.12,.24),.05,vary(p),1.05,.95)}for(let i=cnt(5+r*2.4);i>0;i--){const a=rnd()*TAU,v=r*rr(.8,1.6);E(K.foam,x+sin(a)*r*.3,.25,z+cos(a)*r*.3,sin(a)*v,rr(1.5,4),cos(a)*v,rr(.5,.8),rr(.22,.32),rr(.4,.55),FOAM,.95,.95)}for(let i=cnt(3+r);i>0;i--){const a=rnd()*TAU,v=r*rr(.8,1.8);E(K.mist,x,.3,z,sin(a)*v,rr(0,.5),cos(a)*v,rr(.7,1.1),m*.16,m*.36,p.c,.5,.28)}shock(x,z,r*.7,s,L*.9,.22,.8,.07);deb(s,x,y,z,0,Math.PI,n*.6,r*2.2+2,5,1.1)}
  else if(s==="glass"){for(let i=cnt(8+r*4);i>0;i--){const a=rnd()*TAU,v=r*rr(.6,1.8);E(K.facet,x,.5,z,sin(a)*v,rr(3,8),cos(a)*v,rr(.8,1.3),rr(.16,.34)*(.7+m*.12),.08,vary(p),1.3,.95)}shock(x,z,r*.66,s,L*.7,.2,.9,.05);deb(s,x,y,z,0,Math.PI,n,r*2.8+2,5,1)}
  else if(s==="radiant"){beamPut("r",2,x,0,z,x,3.4+m*.4,z,r*.34,L*.75,s,.8,1,.7,0,0,0,0);const c=cnt(12+r*2);for(let i=0;i<c;i++){const a=i/c*TAU,v=r*(i&1?7:4.6);E(K.ray,x+sin(a)*.3,.35,z+cos(a)*.3,sin(a)*v,.2,cos(a)*v,L*.8,.12,.03,p.v[i%3],1.4,1)}goldDust(x,y,z,8+r*3,r*1.4+1,5);for(let i=cnt(4+r*2);i>0;i--){const a=rnd()*TAU,v=r*rr(.3,.8);E(K.petal,x,.6,z,sin(a)*v,rr(2,5),cos(a)*v,rr(1.1,1.7),rr(.15,.24),.12,PETAL,.95,1);swirl(x,z,rr(-1.8,1.8))}deb(s,x,y,z,0,Math.PI,n*.5,r*2.2+2,3,1.1)}
  else if(s==="hollow"){for(let i=cnt(7+r*3);i>0;i--){const a=rnd()*TAU,v=r*rr(1.2,3);E(K.dark,x,rr(.3,1),z,sin(a)*v,rr(.2,1.8),cos(a)*v,rr(.5,.9),m*.2,m*.1,p.s,1,.9,dl)}for(let i=cnt(10+r*4);i>0;i--){const a=rnd()*TAU,v=r*rr(2,4.5);E(K.needle,x,.7,z,sin(a)*v,rr(0,3),cos(a)*v,rr(.3,.55),.07,.015,vary(p),1.9,1,dl)}}
  else if(s==="venom"){for(let i=cnt(12+r*6);i>0;i--){const a=rnd()*TAU,v=r*rr(.5,1.5);E(K.drop,x,.4,z,sin(a)*v,rr(4,9),cos(a)*v,rr(.7,1.1),rr(.09,.2),.05,vary(p),1.1,1)}for(let i=cnt(5+r*2);i>0;i--){const a=rnd()*TAU,q=rnd()*r*.8;E(K.mist,x+sin(a)*q,.4,z+cos(a)*q,rr(-.6,.6),rr(.3,.9),rr(-.6,.6),rr(1,1.8),m*.16,m*.42,p.d,.95,.45)}deb(s,x,.3,z,0,Math.PI,n*.6,r*1.4,2,1.2)}
  else if(s==="verdant"){for(let i=cnt(16+r*7);i>0;i--){const a=rnd()*TAU,q=r*rr(.15,.6);const pf=i%4===0;E(pf?K.frond:K.leaf,x+sin(a)*q,.3,z+cos(a)*q,sin(a)*r*.8,rr(2,6),cos(a)*r*.8,rr(.9,1.6),pf?rr(.3,.45):rr(.12,.22),.09,vary(p),1,1);swirl(x,z,2.6)}deb(s,x,y,z,0,Math.PI,n*.5,r*2,4,1.1)}
  else if(s==="spirit"){const c=cnt(9+r*3);for(let i=0;i<c;i++){const a=i/c*TAU;E(K.wisp,x+sin(a)*r*.2,.4,z+cos(a)*r*.2,sin(a)*r*.75,rr(1.4,3),cos(a)*r*.75,rr(.7,1.1),.17,.05,vary(p),1.3,.9);swirl(x,z,i&1?3.6:-3.6)}clouds(x,.35,z,4+r*1.6,r*1.7,.3+m*.12,mix3(PAPER,p.c,.4),.85);shock(x,z,r*.7,s,L,.22,.7,.1);deb(s,x,y,z,0,Math.PI,n*.5,r*2,3,1)}
  else if(s==="gale"){for(let i=cnt(12+r*5);i>0;i--){const a=rnd()*TAU,q=r*rr(.15,.75);E(rnd()<.4?K.curl:K.needle,x+sin(a)*q,rr(.1,2.2),z+cos(a)*q,sin(a)*r*.4,rr(.4,2),cos(a)*r*.4,rr(.45,.8),rnd()<.4?.4:.07,.04,vary(p),1.1,.7);PD[pl+19]=1;PD[pl+27]=.4;swirl(x,z,rr(6,9))}clouds(x,.35,z,5+r*1.8,r*1.9,.3+m*.12,mix3(PAPER,p.c,.6),.85);deb(s,x,y,z,0,Math.PI,n*.6,r*2.6,3,1.2)}
  else{deb(s,x,y,z,0,Math.PI,n*1.3,r*3+2,6,1.15);for(let i=cnt(4+r*2);i>0;i--){const a=rnd()*TAU,v=r*rr(.5,1.3);E(K.chunk,x,.2,z,sin(a)*v,rr(3,7),cos(a)*v,rr(.6,1),rr(.1,.2),.07,p.s,1,1)}}
  return NONE});
F.beam=(x1,y1,z1,x2,y2,z2,o={})=>{const s=o.school||"radiant",w=o.w||.35,d=o.dur||.28,p=pal(s);beamPut("r",s==="gale"?1:0,x1,y1,z1,x2,y2,z2,s==="gale"?w*2.4:w*1.5,d,s,1,1,.65,0,0,0,0);if(s==="gale")beamPut("r",1,x1,y1,z1,x2,y2,z2,w*2.4,d*.8,s,.7,1,.8,0,0,0,.02);
  const a=Math.atan2(x2-x1,z2-z1),l=Math.hypot(x2-x1,z2-z1),k=clamp(d*3,.25,1);E(K.star,x2,y2,z2,0,0,0,Math.min(.2,d),w*1.6,w*3,p.c,1.1,.9);E(K.glow,x1,y1,z1,0,0,0,Math.min(.2,d),w*1.8,w,p.c,.8,.8);deb(s,x2,y2,z2,a+Math.PI,1.2,8*k,5,3,.8);
  for(let i=cnt(l*1.6*k);i>0;i--){const q=rnd();E(s==="hollow"?K.wisp:s==="venom"?K.drop:s==="verdant"?K.leaf:s==="rime"?K.drop:K.mote,x1+(x2-x1)*q,y1+(y2-y1)*q,z1+(z2-z1)*q,rr(-1,1),rr(-.3,1.2),rr(-1,1),rr(.3,.6),.08,.02,vary(p),1.4,.85)}return NONE};
class Pillar{constructor(x,z,o){this.x=x;this.z=z;this.s=NB.SCHOOLS[o.school]?o.school:"radiant";this.r=o.r||.8;this.t=0;this.seed=rnd();this.dead=false;sigil(x,z,this.r*1.9,this.s,1,-1,1,.7);shock(x,z,this.r*2.4,this.s,.6,.35)}
  update(dt){this.t+=dt;const{x,z,s,r,t}=this,P=pal(s),g=clamp(t*2.5,0,1);beamPut("i",2,x,0,z,x,6*g,z,r*(.72+.04*sin(t*2.3)),0,s,.75*g,1,.75,0,0,1,0,this.seed);beamPut("i",2,x,0,z,x,7.5*g,z,r*.26,0,s,.8*g,1.2,.9,0,0,1,0,this.seed+.4);sigil(x,z,r*1.55,s,.85*g,-1,.5);pool(x,z,r*3,P.c,.3*g,1);
   B(K.glow,x,1.15+.1*sin(t*2),z,.62,0,P.c,.75,.7);B(K.glint,x,1.15+.1*sin(t*2),z,.36,sin(t*1.4)*.25,P.h,1.35,1);for(let i=0;i<3;i++){const a=t*1.5+i*TAU/3;B(K.star,x+sin(a)*r*.95,1.15+.35*sin(t*1.9+i*2),z+cos(a)*r*.95,.16,a,P.h,1.1,.9)}
   if(rnd()<dt*13*Q){const a=rnd()*TAU,q=r*rr(.2,1.3);E(K.mote,x+sin(a)*q,.1,z+cos(a)*q,0,rr(.8,2),0,rr(1,1.8),.06,.015,vary(P),1.6,.9);swirl(x,z,.9)}return!this.dead}
  end(){if(this.dead)return;this.dead=true;F.burst(this.x,1.1,this.z,{school:this.s,n:22,speed:5,up:4,size:1.2});shock(this.x,this.z,3,this.s,.6,.4)}}
F.column=(x,z,o={})=>o.reward?addLive(new Pillar(x,z,o)):column(x,z,o);
const column=fast(.5,(x,z,o)=>{const s=o.school||"radiant",d=o.dur||.8,r=o.r||.9,p=pal(s);
  const gf=share(.7);beamPut("r",2,x,0,z,x,8,z,r,d,s,.4+.6*gf,1.1*gf,.7,0,0,0,0);beamPut("r",2,x,0,z,x,8,z,r*.4,d*.7,s,.4+.6*gf,1.3*gf,.9,0,0,0,0);sigil(x,z,r*1.6,s,.9,-1,1.4,d);pool(x,z,r*3.2,p.c,.4,1,d);shock(x,z,r*2,s,.45,.3,.8);R.light(x,2,z,p.css,24,d*.7,9);
  for(let i=cnt(10+r*8);i>0;i--){const a=rnd()*TAU,q=r*Math.sqrt(rnd());E(i%4===0?K.ray:K.mote,x+sin(a)*q,.1,z+cos(a)*q,0,rr(2,6),0,d*rr(.6,1.2),.07,.02,vary(p),1.7,.9);PD[pl+19]=.8}deb(s,x,.4,z,0,Math.PI,8,4+r,3,1);return NONE});
F.heal=e=>{if(!e)return NONE;const x=e.x,z=e.z,p=PAL.verdant,g=PAL.radiant,m=cnt(9);sigil(x,z,1.05,"verdant",.8,-1,1.2,.8);for(let i=0;i<m;i++){const a=i/m*TAU;E(i%3?K.mote:K.petal,x+sin(a)*.75,.1+rnd()*.3,z+cos(a)*.75,0,rr(1.6,2.8),0,rr(.7,1.05),i%3?.075:.17,.04,i%3?(i%2?p.c:g.c):PETAL,i%3?1.6:.95,.95);PD[pl+18]=0;PD[pl+19]=.5;swirl(x,z,3.4,.35)}E(K.glow,x,.9,z,0,0,0,.35,.5,.9,p.c,.35,.5);return NONE};
class Aura{constructor(e,o){this.e=e;this.s=NB.SCHOOLS[o.school]?o.school:"radiant";this.r=o.r||1.1;this.d=o.dur||1e9;this.t=0;this.em=0;this.dead=false;shock(e.x,e.z,this.r*1.3,this.s,.35,.25,.7)}
  update(dt){const e=this.e;this.t+=dt;if(this.t>this.d||e.alive===false||e.gone||this.dead)return false;const P=PAL[this.s],r=this.r,g=clamp(this.t*5,0,1)*clamp((this.d-this.t)*4,0,1),x=e.x,z=e.z;sigil(x,z,r,this.s,.5*g,-1,.8);pool(x,z,r*1.5,P.c,.16*g,1);
   this.em+=dt*Q*Math.min(16,5+r*3);while(this.em>1){this.em--;const a=rnd()*TAU,s=this.s;E(fiery(s)?K.flame:s==="verdant"?K.leaf:s==="gale"?K.curl:s==="hollow"?K.wisp:s==="venom"?K.bubble:s==="rime"?K.snow:s==="spirit"?K.wisp:s==="glass"?K.facet:K.mote,x+sin(a)*r*.9,rr(.05,.5),z+cos(a)*r*.9,0,rr(.7,1.7),0,rr(.6,1),s==="gale"?.2:.1,.03,vary(P),1.3,.8*g);PD[pl+18]=0;swirl(x,z,2.4)}return true}
  end(){this.dead=true}}
F.aura=(e,o={})=>e?addLive(new Aura(e,o)):NONE;
const hexC={};
class Trail{constructor(e,o){this.e=e;this.s=NB.SCHOOLS[o.school]?o.school:"gale";this.c=o.c||PAL[this.s].c;this.d=o.dur||.5;this.w=o.w||.42;this.t=0;this.a={};this.b={};this.f={};this.em=0;this.dead=false}
  update(dt){const e=this.e;this.t+=dt;if(this.dead||this.t>this.d||e.gone)return false;const y=(e.y||0),h=(e.h||1.8);rib(this.a,e.x,y+h*.52,e.z,this.w,.28,this.c,.6,.6,.45);rib(this.b,e.x,y+h*.86,e.z,.05,.34,this.c,.9,.5);rib(this.f,e.x,y+.15,e.z,.06,.3,this.c,.8,.45);
   this.em+=dt*26*Q;while(this.em>1){this.em--;const s=this.s;E(fiery(s)?K.flame:s==="verdant"?K.leaf:s==="hollow"?K.dark:s==="rime"?K.snow:s==="glass"?K.facet:K.mote,e.x+rr(-.3,.3),y+rr(.2,h*.8),e.z+rr(-.3,.3),0,rr(0,.8),0,rr(.3,.6),s==="hollow"?.28:.1,.03,s==="hollow"?PAL.hollow.s:vary(PAL[s]),1.2,.8)}return true}
  end(){this.dead=true}}
F.trail=(e,o={})=>e?addLive(new Trail(e,o)):NONE;
F.ground=(x,z,r,o={})=>{const d=o.dur||4;decal(x,z,r,o.school||"steel",Math.min(d,1.2+d*.25),.65);return NONE};
const REG=["rime","ember","radiant","gale","verdant","radiant","hollow"],RC=[lin("#7fd8d2"),lin("#ff7a2a"),lin("#ffc64a"),lin("#8fb4ff"),lin("#a9e06a"),lin("#ffb04a"),lin("#c79bff")],RD=[lin("#0f4a5a"),lin("#5a1a0c"),lin("#9a5a18"),lin("#1c2a5e"),lin("#28401a"),lin("#6a2a10"),lin("#3a1c5e")],OA={seed:0,add:.6};
F.spawn=(x,z,o={})=>{const g=clamp(o.region||0,0,6)|0,d=o.dur||.8,c=RC[g],r=1.15;OA.seed=rnd();G(LZ,"r",1,x,z,rnd()*TAU,r*1.15,d+.35,c,1,1,RD[g],1,r,g,0,0,OA);
  for(let i=cnt(12);i>0;i--){const a=rnd()*TAU,q=r*Math.sqrt(rnd()),w=rnd()*d*.8,X=x+sin(a)*q,Z=z+cos(a)*q;if(g===0){const q2=rnd();E(q2<.45?K.bubble:q2<.75?K.foam:K.mote,X,.05,Z,0,rr(.5,1.6),0,rr(.5,.8),q2<.45?.05:.1,q2<.75?.16:.03,q2<.45?c:FOAM,1,.9,w)}else if(g===1)E(rnd()<.55?K.flame:K.mote,X,.05,Z,0,rr(1.2,3.4),0,rr(.4,.7),rr(.1,.24),.03,vary(PAL.ember),1.5,.9,w);else{const q2=rnd();E(q2<.7?K.flake:K.cloud,X,q2<.7?.1:.2,Z,0,rr(.5,2),0,rr(.6,1),q2<.7?rr(.09,.17):.25,q2<.7?.04:.45,q2<.7?GOLD:PAPER,1,.9,w)}}
  for(let i=cnt(12);i>0;i--){const a=rnd()*TAU,v=rr(1.5,4);E(g===0?K.drop:g===1?K.chunk:K.flake,x,.2,z,sin(a)*v,rr(3,6.5),cos(a)*v,rr(.5,.8),g===1?.1:g?.16:.11,.04,g===1?PAL.steel.s:g?GOLD:c,1.05,1,d)}splash(x,.7,z,.95,rnd()*TAU,c,g===0?PAL.rime.k:g===1?PAL.ember.k:INK,.34,.8,d);
  E(K.star,x,.7,z,0,0,0,.18,.7,1.5,c,1.2,.9,d);shock(x,z,1.9,REG[g],.4,.3,.9,d);return NONE};
F.clear=()=>{VEIL.t=9;live.length=later.length=0;souls=0;armed=null;for(const L of layers)L.wipe();stale=true;bud=400};
F.stats=()=>({budget:Object.assign({},BUD),live:live.length,layers:layers.map(L=>L.secs.map(s=>s.n)),bud});

/* ---- reactions to combat events ---- */
const C=NB.combat;let hitN=0,souls=0,saveMe=false;
const memo=e=>e._fx||(e._fx={hit:0,shell:0,ice:0,em:0,seed:rnd()});
/* weight of a blow: 0 ticks and helpers, 1 light, 2 light finisher, 3 heavy, 4 finisher or fusion, 5 art, 6 the one big hit of the ultimate.
   It is the weight of the move (ability.w), but a small hit inside a great move only counts for what it is. Skills without a weight go by their number.
   Shared with audio.js, so picture and sound always agree */
const LEAST=[0,0,30,62,125,330,900],SKILL=[0,0,34,90,250,620];
const weight=e=>{if(e.wt!==undefined)return e.wt;const a=e.ability,h=NB.hero;let w=0;
  if(e.src&&e.src===h&&e.kind!=="dot"&&e.kind!=="boon"){
    let v=e.amount;if(e.crit)v/=(e.critMul||2)*(1+(C.CHAIN?C.CHAIN.mul:0)*((e.chain||1)-1));v/=Math.max(.4,h.mods.dmg||1);if(a&&a.slot===5&&e.pow)v/=e.pow;/* the ultimate keeps its full weight, however much it takes */
    if(e.kind==="shot"&&(w=sentBack(e.tgt)))return e.wt=w;
    const sl=a&&a.slot,T=a&&a.w||sl===5?LEAST:SKILL;w=sl===5?6:a&&a.w?a.w:sl>0?5:1;while(w>1&&v<T[w])w--;/* a blow that spends everything and brings the foe down is one step greater */if(a&&a.grim&&w===4&&e.tgt&&e.tgt.hp<=0)w=5;
    if(e.kind==="clone"||e.kind==="tied")w=1}
  return e.wt=w};
/* a shot that was batted back: heavy or light */
const sentBack=t=>{const l=C.shots;for(let i=l.length-1;i>=0;i--){const q=l[i];if(q.returned&&q.hits.length&&q.hits[q.hits.length-1]===t)return q.batHard?3:2}return 0};
F.weight=weight;F.leash=leash;
/* the cut of a thin blade: one long pale line through the whole body, the next one the other way, splinters of bone behind it. k: size */
const MOON=[2.1,2.3,2.9];
F.cut=(t,a,n,k=1)=>{if(!t)return;const big=t.r>.8?1.35:1,y=(t.y||0)+clamp((t.h||1.8)*.45,.6,1.5),x=t.x-sin(a)*t.r*.4,z=t.z-cos(a)*t.r*.4,d=n&1?1:-1,th=d*rr(.42,.8),L=(1.75+.25*rnd())*k*big,P=pal("hollow");
  stroke(x,y,z,L*1.06,.17*Math.sqrt(k)*big,th,INK,INK,.15,.55);stroke(x,y+.03,z,L,.14*Math.sqrt(k)*big,th,MOON,MOON,.17,1,2);if(k>2)stroke(x,y+.03,z,L*.8,.1*big,th,P.c,MOON,.24,1,1.6,.05);
  for(let i=cnt(k>2?9:3);i>0;i--){const q=a+rr(-1,1),v=rr(3,6.5)*Math.sqrt(k);E(i%3?K.bone:K.chunk,x,y,z,sin(q)*v,rr(1.5,4),cos(q)*v,rr(.28,.46),rr(.09,.15),.05,i%3?PALE:P.d,1,1)}};
/*          freeze  shake  push   stroke length, width, life   splash star debris  crack  ring */
const IMP=[[0,0,0,          0,0,0,          0,.3,.5,      0,0],
           [.014,0,0,       1.0,.055,.11,   0,.3,.42,     0,0],
           [.03,.05,.005,   1.6,.10,.16,    .55,.5,.9,    0,0],
           [.055,.22,.016,  2.3,.16,.2,     .85,.62,1.3,  1.25,2],
           [.08,.38,.028,   3.0,.24,.24,    1.1,.8,1.7,   1.75,2.9],
           [.11,.62,.044,   3.8,.32,.28,    1.35,1,2,     2.9,4.2],
           [.13,.85,.075,   4.6,.4,.32,     1.6,1.2,2.2,  4.4,6]];
/*            freeze shake push    by the place in the chain of criticals */
const LADDER=[[0,0,0],[.03,.15,.009],[.042,.2,.013],[.06,.3,.021],[.07,.42,.031],[.09,.62,.05]];
/* the blow that kills stops a little longer than the same blow without a kill */
const LAST=[0,.02,.02,.025,.025,.02,0];let greatT=-9;
let heat=0,side=1,stopT=0,lastW=0;
/* attack direction as an angle on screen */
const scr=a=>{const e=NB.camera.matrixWorld.elements,X=sin(a),Z=cos(a);return Math.atan2(e[4]*X+e[6]*Z,e[0]*X+e[2]*Z)};
/* ---- a critical: the number is the star, the picture only gives it a short knock. One flick of ink across the hips with a pale edge, a spark,
   a few drops and a small mark on the floor, all below the place of the numbers and gone before they rest. In a blast every foe has its own,
   the further ones smaller and at the moment their number appears ---- */
const later=[],BL={at:-9,n:0};
const critCut=q=>{const{x,z,a,g,big,n,s}=q,P=pal(s),k=(n?.62:1)*q.up,r=q.r,y=q.y,X=x-sin(a)*r*.5,Z=z-cos(a)*r*.5,th=scr(a),dir=cos(th)<0?Math.PI:0;side=-side;
  const w=dir+side*rr(.1,.34),L=(2.15+.45*g)*k*big,wd=(.2+.04*g)*(n?.75:1)*q.up*big;
  stroke(X,y,Z,L,wd,w,INK,P.k,.12,.95);stroke(X,y+.05,Z,L*.86,wd*.46,w+side*.05,P.h,P.c,.1,1,1.1);
  if(!n&&g>1.1)stroke(X,y-.04,Z,L*.62,wd*.7,w-side*.85,INK,CINN,.1,.9,1,.015);
  E(K.star,X,y,Z,0,0,0,.075,.45*k*big,1.2*k*big,P.h,.85,1);
  const R1=(.95+r*.6)*(n?.75:1);O.add=0;G(LA,"r",4,x,z,a,R1*1.3,.14,INK,1,.85,INK,1,R1,.26,0,0,O);O.add=.7;
  for(let i=cnt(n?3:5+2*g);i>0;i--){const t=a+rr(-.8,.8),v=rr(2.5,6);E(i%3?K.ink:K.chunk,X,y-.1,Z,sin(t)*v,rr(-.5,2),cos(t)*v,rr(.12,.2),rr(.07,.13),.03,i%3?INK:P.v[0],1,1)}
  splash(X,y,Z,(n?.55:1.25*Math.min(1.35,q.up))*big,th,P.d,INK,.13,.8);if(!n){if(q.own)deb(s,X,y,Z,a,.8,2.5,4,1,.7);if(q.lucky)trueHit(X,y,Z,g)}};
const cutsDue=dt=>{let j=0;for(let i=0;i<later.length;i++){const q=later[i];if((q.wait-=dt)<=.001)critCut(q);else later[j++]=q}later.length=j};
/* what the body feels: all hits of one tick are one blow. The heaviest one decides, a critical adds its step of the chain */
const FEEL={w:0,g:0,n:0,shot:false,x:0,z:0,a:0,r:0,s:"steel",crit:0,chain:0,kill:0};
const PAD=[null,null,null,[70,.3,.35],[110,.6,.4],[220,1,.7],[400,1,1]];
const knock=()=>{const q=FEEL,w=q.w,ch=q.chain,cr=q.crit,kill=q.kill;q.w=q.chain=q.crit=q.kill=0;if(!w)return;
  const I=IMP[w],L=LADDER[ch||(cr?1:0)],again=stopT>0&&w<=lastW&&!ch;if(again&&w<4&&!kill)return;lastW=w;stopT=w>=4?.12:NB.hero&&NB.hero.cls==="rogue"?.09:w>1?.16:.22;/* a light blow stops one or two pictures, at most four or five times a second */
  const calm=1/(1+.3*Math.max(0,heat-1.2)),sh=q.shot?.6:1,late=cr&&!ch?.5:1,small=w<3&&ch<3?.4:1,great=w===6&&NB.time-greatT>2.5;if(cr)heat++;
  const top=Math.max(w,ch>=5?5:ch>=4?4:ch);
  hold(Math.max(I[0]*(again?.5:1),L[0]*late*(top>3?1:calm))+(cr&&w>2&&w<5?.012:0)+(kill?LAST[w]:0),great||ch>=5,kill||ch>2?.01:cr&&w<3?.04:LEAVE[w]);
  shove(Math.max(I[1]*sh,L[1]*late*calm*small)*(again?.6:1));const p=Math.max(I[2]*sh,L[2]*late*calm*small);if(p&&!again)push(p,top>=4);
  /* no lamp here: on this paper a lamp turns the floor red, and red on the floor means danger. Pale rings and stars are the light of a blow */
  /* slow motion and dark edges belong to two moments only: the one big blow of the ultimate (here) and the fifth critical in a row (critChain). A strong skill has its freeze, its shake and the broken ground */
  if(great){greatT=NB.time;slowly(.22,.46);darken(1,.2,.42,q.x,q.z)}
  if(PAD[top]&&NB.input.rumble)NB.input.rumble(...PAD[top]);
  if(I[9]&&!again)quake(w,q.x,q.z,q.a,q.s)};
/* the ground answers a heavy blow: once per blow, on the floor only, never in front of the numbers */
const quake=(w,x,z,a,s)=>{const P=pal(s),I=IMP[w],R1=I[10];x+=sin(a)*.25;z+=cos(a)*.25;
  blot(x,z,I[9]*(w>4?1:1.08),w>4?.3+.05*w:.2+.04*w,w===3?.88:.95);rift(x,z,I[9],.7+.4*w,w>4?1:.9);
  if(w===3){O.add=.25;G(LA,"r",4,x,z,a,R1*1.3,.22,P.c,.9,.95,INK,1,R1,.3,0,0,O);O.add=.7;dust(x,z,.6,3,.4);chips(x,z,5,2.6,1);return}
  /* 4 and up: the floor goes dark for a blink, a thin pale ring runs out of it, stones jump */
  O.add=0;G(LA,"r",4,x,z,a,R1*1.3,.2+.03*w,INK,1,.9,INK,1,R1,.3+.05*w,0,0,O);O.add=.7;
  O.dl=.02;G(LA,"r",4,x,z,a,R1*1.24,.2+.03*w,PALE,.9,.9,P.c,.8,R1*.95,.16+.03*w,0,0,O);O.dl=0;
  chips(x,z,w*w*.55,2.6+w*.5,w>4?1.5:1.2);dust(x,z,.5+w*.22,w+1,.5);inkDrops(x,.35,z,a,1.3,w*1.5,3+w*.6,INK,1.1);
  if(w>4){const n=cnt(w*4);for(let i=0;i<n;i++){const t=i/n*TAU+rr(-.1,.1),v=R1*rr(5,8);E(K.dab,x+sin(t)*.7,.12,z+cos(t)*.7,sin(t)*v,.1,cos(t)*v,rr(.18,.28),.36,.07,i%4?INK:PALE,1,1)}
    iq.c=INK;iq.d=P.d;slashArc(x,.16,z,a,TAU*.93,R1*.72,R1*.55,side,"steel",.3,.95,1,0,0,.015,undefined,iq)}};
/* ink thrown on the floor (under the red warnings, which are painted later) and the crack in it */
const blot=(x,z,r,life,al,dl=0)=>{OD.dl=dl;G(LD,"r",0,x,z,rnd()*TAU,r*1.25,life,INKC,1,al,INKC,1,r,5.3,0,0,OD)},rift=(x,z,r,life,al,dl=0)=>{OD.dl=dl;G(LD,"r",0,x,z,rnd()*TAU,r*1.25,life,PALE,1,al,GOLD,1,r,11.3,0,0,OD);OD.dl=0};
const INKC=lin("#1c1512"),STRAW=lin("#ffdf9a"),PALE=lin("#fff3d2"),chips=(x,z,n,v,sz)=>{for(let i=cnt(n);i>0;i--){const t=rnd()*TAU,q=v*rr(.4,1.1);E(K.chunk,x+sin(t)*.4,.12,z+cos(t)*.4,sin(t)*q,rr(2,4.4),cos(t)*q,rr(.3,.5),rr(.08,.17)*sz,.05,i%3?PAL.steel.s:INK,1,1)}};
NB.on("damage",fast(.62,e=>{const t=e.tgt;if(!t)return;const s=mine(NB.SCHOOLS[e.school]?e.school:"steel",t.team==="foe"),h=t.h||1.8,y0=t.y||0,m=memo(t),big=t.r>.8?1.35:1,w=weight(e);
  if(e.absorbed){m.shell=.3;if(!(e.dealt>0)){const a=e.src?NB.ang(t,e.src):0;deb("glass",t.x+sin(a)*t.r,y0+h*.55,t.z+cos(a)*t.r,a,.8,4,4,2,.7)}}
  if(e.kind==="dot"){if(bud>120)deb(s,t.x+rr(-.25,.25),y0+h*rr(.4,.8),t.z+rr(-.25,.25),0,Math.PI,1.6,1.8,1.6,.6);return}
  hitN++;const a=e.src?NB.ang(e.src,t):rnd()*TAU,k=1/Math.sqrt(hitN),x=t.x-sin(a)*t.r*.6,z=t.z-cos(a)*t.r*.6,y=y0+h*.42+rr(-.1,.12),P=pal(s);
  if(t===NB.hero){splash(x,y,z,.8,scr(a),WARN,INK,.38,.7);E(K.star,x,y,z,0,0,0,.22,.4,.8,WARN,1.2,1);deb(s,x,y,z,a,1.2,8*k,5,3,.9);G(LA,"r",4,t.x,t.z,0,1.5,.48,WARN,1,.9,WARN,.6,1.15,.22,0,0,O);return}
  /* g: how strong this one is within its weight */
  const own=(t.foe||t.trap)&&t.model&&t.model.hit?1:0,I=IMP[w],amt=e.amount,g=e.crit?clamp(Math.sqrt(amt/70),.8,1.7):w===1?clamp(amt/24,.7,1.15):w?1:clamp(amt/24,.4,1.1);
  if(w){const q=FEEL;if(BLOW.t!==NB.time){BLOW.t=NB.time;BLOW.w=0}if(w>BLOW.w)BLOW.w=w;if(w>q.w){q.w=w;q.x=x;q.z=z;q.a=a;q.r=t.r;q.s=s;q.shot=e.kind==="shot"&&w<3}if(e.crit)q.crit++}
  if(e.crit&&w){
    /* its place in the blast: same rule and same rhythm as the numbers */
    const W=NB.fct&&NB.fct.wave||BW,lone=Math.abs(NB.time-BL.at)>W.within;if(lone){BL.at=NB.time;BL.n=0}else BL.n=Math.min(W.max,BL.n+1);
    const q={x:t.x,z:t.z,y:y0+clamp(h*.3,.42,1.15),r:t.r,a,g:g*clamp(1.1-.1*BUD.crit,.7,1),big,n:BL.n,s,own,up:.8+.1*w+.13*((e.chain||1)-1),lucky:e.struckTrue&&lone,wait:BL.at+W.gap*BL.n-NB.time};if(lone)BUD.crit=Math.min(6,BUD.crit+1);
    if(q.n&&q.wait>.001&&later.length<24)later.push(q);else{const k0=tk,v0=tv;tk=tv=1;critCut(q);tk=k0;tv=v0}return}
  /* a helper's touch and a light blow are a tick: one short thin line, one spark */
  const th=scr(a),lead=hitN===1;
  if(I[6]&&hitN<6)splash(x,y,z,I[6]*g*big*(lead?1:.75),th,P.c,P.k,.2+.03*w,.9);
  if(I[3]&&hitN<7){side=-side;const L=I[3]*g*big*(lead?1:.82),W1=I[4]*g*big;stroke(x,y,z,L,W1,th+side*rr(.25,w===1?.7:.5),w>2?INK:P.c,w>2?P.c:P.d,I[5]/.62,w===1?.8:.95,1,-.03);
    if(w>2){stroke(x,y+.04,z,L*.88,W1*.42,th+side*.3,P.h,P.c,I[5]/.7,1,1.05,-.03);if(w>3&&lead)stroke(x,y-.05,z,L*.8,W1*.7,th-side*.8,INK,P.d,I[5]/.62,.95,1,.01)}
    else if(w===2&&hitN<4)shock(t.x,t.z,.95,s,.26,.2,.5)}
  starFlash(x,y,z,(I[7]*(.75+.25*g)+.08)*big,P.c,1,.09+.014*w);
  if(w)for(let i=0;i<2;i++){const q=a+(i?1.25:-1.25)+rr(-.25,.25);E(K.needle,x,y,z,sin(q)*(6+w),rr(-1,1),cos(q)*(6+w),.12+.02*w,.04+.02*w,.02,P.h,1.1,1)}
  deb(s,x,y,z,a,.85,(1+5.5*I[8]*g)*k*(own?.65:1),3.6+1.5*I[8],1.6+.7*I[8],(.55+.16*I[8])*big)
}));
/* ---- criticals in a row. 1 and 2 are cuts (the second larger), from the third on the ground bursts: ink thrown flat over the floor, a pale ring
   on its rim, gone in .3 s. Dark ink behind white and yellow numbers makes them clearer, not weaker. The fifth is the great one ---- */
NB.on("critChain",e=>{const n=e.n,x=e.x,z=e.z,s="steel";FEEL.chain=Math.max(FEEL.chain,n);if(n<2)return;if(n===2){blot(x,z,1.05,.24,.75);O.add=.35;G(LA,"r",4,x,z,0,1.35*1.3,.2,PALE,1,.9,INK,1,1.35,.24,0,0,O);O.add=.7;return}const r=e.r||[0,0,0,2.6,3.1,4][n],top=n>=5,lf=top?.42:.24+.02*n;
  blot(x,z,r*(top?1.05:.9),top?.62:.4,1);rift(x,z,r*(top?.95:.7),top?2.6:1.4,1,.03);O.add=0;G(LA,"r",4,x,z,0,r*1.3,lf,INK,1,1,INK,1,r,.75,1,0,O);O.add=.45;
  O.dl=.02;G(LA,"r",4,x,z,0,r*1.3,lf,PALE,1,1,GOLD,1,r*1.02,.2+.03*n,0,0,O);O.dl=0;O.add=.7;
  const m=cnt(8+n*4);for(let i=0;i<m;i++){const t=i/m*TAU+rr(-.12,.12),v=r*rr(5.5,8.5);E(i%4?K.ink:K.dab,x+sin(t)*.3,.2,z+cos(t)*.3,sin(t)*v,rr(.4,1.6),cos(t)*v,rr(.16,.26),i%4?rr(.12,.24):.34,.05,i%4?INK:STRAW,1,1)}
  chips(x,z,n*2.2,r*1.1,1+.1*n);dust(x,z,r*.32,n,.45);
  if(top){
    /* shock wave, pillar of ink with a pale heart, the ring runs twice as far, edges close in */
    O.add=.35;O.dl=.05;G(LA,"r",4,x,z,0,r*2.05,.44,PALE,1,.9,GOLD,.9,r*1.6,.42,0,0,O);O.dl=0;O.add=.7;
    pillar(x,z,6.6);
    iq.c=INK;iq.d=CINN;slashArc(x,.18,z,rnd()*TAU,TAU*.94,r*1.02,r*.8,side,"steel",.36,1,1,0,0,.02,undefined,iq);goldDust(x,.5,z,12,r*1.5,5,1.15,.04);
    darken(.62,.07,.22,x,z);slowly(.45,.13)}});
/* three brush strokes shot up out of the ground, set behind the foe as the camera sees it, so foe and number stand clear in front */
const pillar=(x,z,L)=>{const m=NB.camera.matrixWorld.elements,q=1.4,l=Math.hypot(m[8],m[10])||1,X=x-m[8]/l*1.05-m[8]*q+m[4]*L/2,Y=.05-m[9]*q+m[5]*L/2,Z=z-m[10]/l*1.05-m[10]*q+m[6]*L/2,up=Math.PI/2+side*.05;
  stroke(X,Y,Z,L,1.05,up,INK,INK,.42,1,1,0);stroke(X+m[0]*side*.5,Y-.3,Z,L*.8,.55,up-side*.12,INK,INK,.36,1,1,.015);stroke(X,Y,Z,L*.9,.26,up-side*.02,PALE,STRAW,.3,1,1,.025);inkDrops(x,L*.6,z,0,Math.PI,9,3,INK,1.2)};
/* ---- a shot batted back: a star of sparks at the meeting point, a blink of a freeze, and the shot flies home in gold ---- */
NB.on("deflect",e=>{const p=e.p,f=p&&p.fx,y=p&&p.y||1.1,x=e.x,z=e.z,hv=e.heavy?1.25:1,h=e.h;if(p)p.batHard=!!e.heavy;
  if(f&&f.update&&f.a){f.foe=false;f.ret=f.t||.001;f.g={};f.g2={};f.a={};f.b={}}
  splash(x,y,z,1.35*hv,rnd()*TAU,INK,INK,.16,1);E(K.star,x,y,z,0,0,0,.15,1.3*hv,2.7*hv,PALE,1.1,1);E(K.ring,x,y,z,0,0,0,.17,.3,1.5*hv,STRAW,1,1);
  for(let i=0;i<8;i++){const q=i/8*TAU+.2,v=(i&1?12:8)*hv;E(K.dab,x,y,z,sin(q)*v,(i%3-1)*3,cos(q)*v,.14,.2,.05,i&1?INK:PALE,1.05,1)}
  const b=e.to?NB.ang(e,e.to):h?h.face:0;deb("steel",x,y,z,b,.7,9*hv,8,3,1);stroke(x,y,z,1.7*hv,.16,scr(b)+1.25,INK,STRAW,.18,.95);
  O.add=.35;G(LA,"r",4,x,z,0,1.7*1.3,.22,STRAW,1,.9,INK,1,1.7,.22,0,0,O);O.add=.7;
  hold(.034);push(.008);shove(.1);NB.input.rumble&&NB.input.rumble(60,.15,.9)});
/* ---- a blow begins. Heavy: the feet grip the ground. Fusion: a shimmer in the colour of the skill runs into the weapon. Art: one brush stroke closes round the hero ---- */
class Brush{constructor(h,w,s){this.h=h;this.w=Math.max(.16,w);this.s=s;this.t=0;this.a=(h.face||0)+Math.PI;this.d=side;this.r1={};this.r2={}}
  update(dt){const h=this.h;this.t+=dt;if(!h.alive||h.gone)return false;const k=clamp(this.t/this.w,0,1),out=clamp((this.t-this.w)/.12,0,1);if(out>=1)return false;const e=k*(1.5-.5*k),A=TAU*1.02*e,P=pal(this.s),y=(h.y||0)+.4;
    const R=1.9-.2*e,L=this.w+.42,A0=this.A||0;let q=0;for(let i=1;i<4;i++){q=this.a+this.d*(A0+(A-A0)*i/3);rib(this.r1,h.x+sin(q)*R,y-.1,h.z+cos(q)*R,.42*(1.1-.4*k),L,INK,1,1,0);rib(this.r2,h.x+sin(q)*(R+.24),y,h.z+cos(q)*(R+.24),.045,L*.7,P.c,.9,1,.2)}this.A=A;if(k<1)stroke(h.x+sin(q)*R,y-.06,h.z+cos(q)*R,.95,.36*(1.1-.4*k),scr(Math.atan2(cos(q)*this.d,-sin(q)*this.d)),INK,INK,.034,1,1);
    if(rnd()<dt*40*Q){E(K.ink,h.x+sin(q)*1.7,y,h.z+cos(q)*1.7,cos(q)*2*this.d,rr(1,2.4),-sin(q)*2*this.d,.35,.15,.04,INK,1,.95)}return true}end(){}}
NB.on("form",e=>{const h=e.h;if(!h)return;const s=e.ab&&NB.SCHOOLS[e.ab.school]?e.ab.school:"steel",P=pal(s),x=h.x,z=h.z;side=-side;
  if(e.kind==="art"){addLive(new Brush(h,e.wind||.3,s));dust(x,z,.9,4,.4);return}
  if(e.kind==="fuse"){hand(h,V);const n=cnt(9);for(let i=0;i<n;i++){const t=i/n*TAU,q=rr(.9,1.4);E(i&1?K.wisp:K.mote,V.x+sin(t)*q,V.y+rr(-.5,.6),V.z+cos(t)*q,0,0,0,.2,.13,.04,vary(P),1.3,1);PD[pl+18]=0;PD[pl+24]=i&1?.02:0;swirl(V.x,V.z,9,.95)}
    shock(x,z,1.25,s,.24,.2,.7);E(K.star,V.x,V.y,V.z,0,0,0,.16,.3,.9,P.h,1,.9,.06)}
  if(e.w>=3)dust(x-sin(h.face)*.3,z-cos(h.face)*.3,.4,2,.3)});
/* ---- the perfect dodge: a fifth of a second of slow time, the hero lights up white and gold, and his weapon keeps a cold star until the counter blow has landed ---- */
const MINT=[.42,.54,.6],IRON=lin("#f3e0a6");
class Counter{constructor(h){this.h=h;this.t=0;this.a={};this.b={}}
  update(dt){const h=this.h;if(!(h.counter>0)||!h.alive||h.gone)return false;this.t+=dt;const t=this.t,k=h.counter<.8?.5+.5*sin(NB.time*26):1;hand(h,V);
    B(K.star,V.x,V.y,V.z,.62+.1*sin(t*16),t*2.2,MINT,1,.95*k);B(K.glow,V.x,V.y,V.z,.55,0,PALE,.5,.5*k);
    const q=t*7;rib(this.a,h.x+sin(q)*.8,(h.y||0)+.35,h.z+cos(q)*.8,.06,.34,MINT,1.1,.8*k,.5);rib(this.b,h.x-sin(q)*.8,(h.y||0)+1.15,h.z-cos(q)*.8,.05,.34,GOLD,1.1,.8*k,.5);return true}end(){}}
let counterFx=null;
NB.on("perfect",e=>{const h=e.h;if(!h)return;const x=h.x,z=h.z,y=(h.y||0)+(h.h||1.8)*.5;
  NB.slowmo(.18,.2);darken(.3,.06,.24,x,z);push(.012,true);
  flashDisc(x,z,2.3,HOT,1,.8,.26);E(K.star,x,y,z,0,0,0,.26,3.8,.9,HOT,1,1);E(K.star,x,y+.05,z,0,0,0,.34,1.2,2.6,MINT,1,1);E(K.ring,x,y,z,0,0,0,.26,.5,2.7,HOT,1,1);O.add=.4;G(LA,"r",4,x,z,0,2.6*1.3,.42,MINT,1,1,GOLD,1,2.6,.26,0,0,O);O.add=.7;
  stroke(x,y,z,3.8,.24,.42,HOT,MINT,.22,1,1);stroke(x,y,z,3,.18,Math.PI-.42,HOT,GOLD,.22,1,1,.02);
  for(let i=cnt(14);i>0;i--){const a=rnd()*TAU,v=rr(3,8);E(i%3?K.glint:K.flake,x,y,z,sin(a)*v,rr(.5,4),cos(a)*v,rr(.3,.6),rr(.12,.24),.03,i&1?MINT:GOLD,1.2,1)}
  R.light(x,1.8,z,"#dff2ff",26,.35,9);if(NB.input.rumble)NB.input.rumble(90,.3,.8);
  if(!counterFx||!live.includes(counterFx))counterFx=addLive(new Counter(h))});
/* ---- strike back: the hero goes through the great blow of a foe. A short stop, white and gold along the way of his weapon, the blow of the foe bursts and flies back at him. Then his own great blow lands (e.back) ---- */
NB.on("strikeBack",e=>{const h=e.h,f=e.src;if(!h)return;const a=f?NB.ang(h,f):h.face||0,d=f?Math.min(3.2,Math.max(.6,NB.dist(h,f)-f.r*.6)):1.4,y=(h.y||0)+(h.h||1.8)*.55,x=h.x+sin(a)*d*.6,z=h.z+cos(a)*d*.6,th=scr(a),s=e.deadly?1.2:1;
  hold(.12,true);darken(.36,.05,.3,h.x,h.z);push(.034,true);shove(.55);if(f)glowing.delete(f);
  flashDisc(x,z,2.6*s,HOT,1,.85,.24);stroke(x,y,z,6.4*s,.38,th,INK,INK,.3,1);stroke(x,y+.04,z,6*s,.25,th,HOT,HOT,.28,1,1);stroke(x,y,z,5*s,.16,th+.12,GILT,GILT,.32,1,1,.03);stroke(x,y,z,3.6*s,.3,th-1.35,INK,INK,.24,1);stroke(x,y+.04,z,3.3*s,.18,th-1.35,GILT,HOT,.22,1,1);
  E(K.star,x,y,z,0,0,0,.24,1.2,4.6*s,HOT,1,1);E(K.star,x,y+.05,z,0,0,0,.34,3.4*s,.8,GILT,1,1);E(K.ring,x,y,z,0,0,0,.26,.5,3.2*s,GILT,1,1);O.add=.1;G(LA,"r",4,x,z,0,3.2*s*1.3,.36,INK,1,1,INK,1,3.2*s,.5,0,0,O);O.dl=.02;G(LA,"r",4,x,z,0,3.1*s*1.3,.4,GILT,1,1,HOT,1,3.1*s,.24,0,0,O);O.dl=0;O.add=.7;
  for(let i=0;i<18;i++){const q=a+rr(-.9,.9),v=rr(6,13);E(i%3?K.facet:K.needle,x,y+rr(-.4,.5),z,sin(q)*v,rr(1,6),cos(q)*v,rr(.4,.75),rr(.16,.32)*s,.04,i%3===0?GILT:i&1?WARN3:INK,1,1)}
  R.light(x,2,z,"#ffd98a",30,.35,10);if(NB.input.rumble)NB.input.rumble(220,1,1)});
/* the counter blow, a blow on armor and the armor that breaks */
let counterAt=-9,backAt=-9,plateN=0,plateAt=-9;
NB.on("damage",e=>{const t=e.tgt;if(!t||t.team!=="foe"||e.kind==="dot")return;const y=(t.y||0)+(t.h||1.8)*.5,a=e.dir||(e.src?NB.ang(e.src,t):0);
  if(e.back&&NB.time-backAt>.3){backAt=counterAt=NB.time;const th=scr(a),x=t.x,z=t.z;hold(.1,true);push(.036,true);shove(.7);stroke(x,y,z,5.4,.5,th,INK,INK,.28,1);stroke(x,y+.04,z,5,.32,th,HOT,GILT,.26,1,1);
    starFlash(x,y,z,2.1,GILT,1,.18);O.add=.2;G(LA,"r",4,x,z,0,3.6*1.3,.4,GILT,1,1,INK,1,3.6,.34,0,0,O);O.add=.7;blot(x,z,2.4,.45,1);chips(x,z,12,5,1.3);dust(x,z,1.7,9,.6)}
  if(e.counter&&!e.back&&NB.time-counterAt>.3){counterAt=NB.time;const X=t.x-sin(a)*t.r*.5,Z=t.z-cos(a)*t.r*.5,th=scr(a);hold(.09,true);push(.026,true);shove(.35);
    stroke(X,y,Z,4.2,.34,th+.5,INK,INK,.24,1);stroke(X,y+.04,Z,3.9,.2,th+.5,PALE,MINT,.22,1,1.2);stroke(X,y,Z,3.2,.24,th-.7,INK,GOLD,.22,1,1,.03);starFlash(X,y,Z,1.6,MINT,1.1,.16);
    O.add=.35;G(LA,"r",4,t.x,t.z,0,2.4*1.3,.3,MINT,1,1,INK,1,2.4,.3,0,0,O);O.add=.7}
  if(e.plate){if(NB.time-plateAt>.01){plateAt=NB.time;plateN=0}if(plateN++>4)return;const x=t.x-sin(a)*t.r*.8,z=t.z-cos(a)*t.r*.8,b=a+Math.PI;
    deb("steel",x,y,z,b,1.1,6,7,4,1.1);E(K.star,x,y,z,0,0,0,.12,.5,1.2,IRON,1.1,1);E(K.ring,t.x,y,t.z,0,0,0,.18,.7+t.r,1.05+t.r*1.1,IRON,.9,.8);for(let i=0;i<3;i++){const q=b+rr(-.9,.9);E(K.needle,x,y,z,sin(q)*11,rr(1,4),cos(q)*11,.16,.09,.02,i?IRON:GOLD,1.3,1)}}});
NB.on("break",e=>{const t=e.ent;if(!t)return;const x=t.x,z=t.z,y=(t.y||0)+(t.h||1.8)*.5,b=1+t.r*.6;
  hold(.13,true);push(.034,true);shove(.6);flashDisc(x,z,3*b,PALE,.9,.8,.24);blot(x,z,2.2*b,.5,1);rift(x,z,2.6*b,3,1,.02);
  for(let i=0;i<16;i++){const q=i/16*TAU+rr(-.15,.15),v=rr(4,9);E(i%3?K.facet:K.chunk,x+sin(q)*t.r,y+rr(-.4,.6),z+cos(q)*t.r,sin(q)*v,rr(2.5,7),cos(q)*v,rr(.6,1),rr(.16,.32)*b,.08,i%3?IRON:GOLD,1.15,1)}
  deb("steel",x,y,z,0,Math.PI,22,9,5,1.3);chips(x,z,12,4.5,1.4);dust(x,z,1.4*b,8,.6);
  E(K.star,x,y,z,0,0,0,.22,1.6*b,4.2*b,PALE,1.1,1);E(K.ring,x,y,z,0,0,0,.22,.5,1.9*b,HOT,.9,1);O.add=.1;G(LA,"r",4,x,z,0,2.7*b*1.3,.34,INK,1,1,INK,1,2.7*b,.5,0,0,O);O.dl=.03;G(LA,"r",4,x,z,0,2.6*b*1.3,.36,HOT,.9,1,HOT,.9,2.6*b,.2,0,0,O);O.dl=0;O.add=.7;
  R.light(x,2,z,"#ffe9c0",26,.3,9);if(NB.input.rumble)NB.input.rumble(260,1,.8)});
/* several foes fall in one moment: one great thud under all of them */
NB.on("felled",e=>{const k=Math.min(1.6,.8+e.n*.08),x=e.x,z=e.z;hold(.05+.004*Math.min(12,e.n));shove(.25+.03*e.n);push(.012+.001*e.n);blot(x,z,2.4*k,.34,.7);
  O.add=.35;G(LA,"r",4,x,z,0,4.2*k*1.3,.42,GILT,1,.9,INK,1,4.2*k,.3,0,0,O);O.add=.7;chips(x,z,10,4.5,1.2);dust(x,z,1.7*k,8,.5)});
/* a thrown body meets the ground: a puff of dust and a dab of ink under it. big: it came down hard */
F.thud=(x,z,r,big)=>{if(NB.time-thudT>.1){thudT=NB.time;thudN=0}if(++thudN>5)return;blot(x,z,r*(big?1.15:.8),big?.3:.2,big?.6:.4);dust(x,z,r*(big?.8:.6),big?6:3,.5);if(big)chips(x,z,3,2.2,.9)};let thudT=0,thudN=0;
/* back on the ground after a flight */
NB.on("landed",e=>{const t=e.ent;if(!t)return;const q=.5+t.r*.8;blot(t.x,t.z,.75+t.r*.8,.34,.6);dust(t.x,t.z,q,6,.6);chips(t.x,t.z,4,2.4,1);shock(t.x,t.z,.9+t.r,"steel",.24,.24,.55);if(t.r>.8)shove(.12)});
/* the fall of a demon king and the end of the hero keep their own great freeze */
NB.on("death",e=>{if(e.ent&&(e.ent.boss||e.ent===NB.hero))BLOW.free=NB.time});
const BW={gap:.03,within:.12,max:9};
/* ---- Struck True: the weapon is armed in gold until the lit skill is spent ---- */
let armed=null;
const trueHit=(x,y,z,g)=>{for(let i=0;i<8;i++){const q=i/8*TAU+.2,v=11;E(K.dab,x,y,z,sin(q)*v,rr(0,.8),cos(q)*v,.15,.17,.05,i&1?GOLD:CINN,1.1,1)}E(K.ring,x,y,z,0,0,0,.14,.4,1.2*g,GOLD,.8,.8)};
class Armed{constructor(h,p){this.h=h;this.p=p;this.t=0;this.em=0;this.a={};this.seed=rnd()}
  update(dt){const h=this.h;if(!h.proc||!h.alive||h.gone){armed=null;return false}this.p=h.proc;this.t+=dt;const t=this.t,x=h.x,z=h.z,y=(h.y||0),k=clamp(t*4,0,1),lo=this.p.t<1.6?.55+.45*sin(NB.time*22):1;hand(h,V);
    /* a slow gold thread climbs round the hero; the weapon carries a small flame */
    const q=t*5.2,cy=y+.25+1.35*(.5-.5*cos(t*2.1));rib(this.a,x+sin(q)*.72,cy,z+cos(q)*.72,.075,.5,GOLD,1.1,.8*k*lo,.6);B(K.fox,V.x,V.y+.12,V.z,.34*k,.2*sin(t*8),GOLD,1.05,.85*lo);B(K.star,V.x,V.y,V.z,.36+.05*sin(t*13),t,PAL.radiant.v[1],.85,.8*lo);
    this.em+=dt*13*Q;while(this.em>1){this.em--;const w=rnd()*TAU;E(rnd()<.6?K.flake:K.mote,x+sin(w)*.6,y+rr(.1,.5),z+cos(w)*.6,0,rr(1.2,2.2),0,rr(.5,.9),.08,.02,GOLD,1.1,.95);PD[pl+18]=0;swirl(x,z,3)}return true}end(){}}
NB.on("proc",e=>{const h=e.h;if(!h)return;const x=h.x,z=h.z,y=(h.y||0)+1;
  /* lit again, or while another skill is lit: only a short flash of gold at the weapon */
  if(e.again||armed&&live.includes(armed)){hand(h,V);E(K.star,V.x,V.y,V.z,0,0,0,.24,1.4,.4,GOLD,1,1);E(K.ring,x,y,z,0,0,0,.24,1.5,.5,GOLD,1,.9);return}
  /* arming: gold is drawn in from all sides, then snaps into the weapon */
  for(let i=cnt(16);i>0;i--){const a=rnd()*TAU,q=rr(1.5,2.4);E(i%2?K.flake:K.wisp,x+sin(a)*q,rr(.2,2),z+cos(a)*q,0,rr(-.2,.6),0,rr(.22,.34),i%2?.14:.12,.05,GOLD,1.1,1);PD[pl+18]=0;PD[pl+19]=0;PD[pl+24]=i%2?PD[pl+24]:.02;swirl(x,z,8,.92)}
  O.dl=0;G(LA,"r",4,x,z,rnd()*TAU,2.2*1.3,.3,PAL.owngold.c,1,1,PAL.owngold.d,1,2.2,.3,5,0,O);sigil(x,z,1.5,"owngold",.9,-1,2.2,.55);
  stroke(x,y+.1,z+.1,2.5,.26,.5,GOLD,CINN,.34,1,1,.1);stroke(x,y+.1,z+.1,2.5,.26,Math.PI-.5,GOLD,CINN,.34,1,1,.15);hand(h,V);E(K.star,V.x,V.y,V.z,0,0,0,.26,1.5,.4,GOLD,1,1,.2);clouds(x,.2,z,5,2.4,.36,PAL.radiant.v[1],.7,.12);R.light(x,1.6,z,"#ffc64a",16,.4,7);
  armed=addLive(new Armed(h,h.proc))});
NB.on("procUsed",e=>{const h=e.h;if(!h)return;const x=h.x,z=h.z,f=h.face||0;
  /* release: rays of paint fly out along the ground, a gold ring lifts, the camera leans in */
  const n=cnt(12);for(let i=0;i<n;i++){const a=f+i/n*TAU,v=10+4*(i&1);E(K.dab,x+sin(a)*.4,.45,z+cos(a)*.4,sin(a)*v,rr(.2,1.4),cos(a)*v,rr(.26,.36),.3,.08,i&1?GOLD:CINN,1.1,1)}
  O.dl=-.03;G(LA,"r",4,x,z,f,3.1*1.3,.42,PAL.owngold.c,1,1,PAL.owngold.d,1,3.1,.42,1,0,O);O.dl=0;flashDisc(x,z,2.2,PALE,.6,.7,.24);goldDust(x,1,z,14,5,5,1.15);clouds(x,.2,z,6,3.6,.45,PAL.radiant.v[1],.8);splash(x,1,z,1.3,scr(f),GOLD,INK,.26,.75,-.02);decal(x,z,1.3,"crack",1.6,.55);
  R.kick(.012);R.shake(.12);R.light(x,1.7,z,"#ffc64a",26,.34,9)});
/* ---- lock on: four brush corners snap onto the foe ---- */
class Lock{constructor(e){this.e=e;this.t=0}update(dt){this.t+=dt;const e=this.e,k=this.t/.26;if(k>=1||e.gone||!e.alive)return false;const u=1-Math.pow(1-k,3),r=e.r+.38+(1-u)*1.5,al=k<.75?1:(1-k)*4;for(let i=0;i<4;i++){const a=.785+i*TAU/4+(1-u)*.9;slashArc(e.x,.1,e.z,a,.85,r,r*.84,1,"radiant",0,al,1,0,0,0,.2,LQ)}return true}end(){}}
const LQ={c:GOLD,d:CINN,id:4};let lockAt=-9;
NB.on("lock",e=>{const t=e.ent;if(!t)return;addLive(new Lock(t));const y=(t.y||0)+(t.h||1.8)*.55,quick=NB.time-lockAt<.12;lockAt=NB.time;if(quick)return;E(K.ring,t.x,y,t.z,0,0,0,.2,1.15+t.r,.4+t.r*.5,GOLD,.9,.85);for(let i=0;i<4;i++){const a=.785+i*TAU/4,q=t.r+1;E(K.needle,t.x+sin(a)*q,y,t.z+cos(a)*q,-sin(a)*9,0,-cos(a)*9,.13,.07,.02,GOLD,1.2,1)}});
NB.on("heal",e=>{if(!(e.real>0)||!e.tgt)return;const t=e.tgt,p=PAL.verdant,m=memo(t);if(m.healT>NB.time)return;m.healT=NB.time+.25;const n=cnt(clamp(e.real/6,2,8));for(let i=0;i<n;i++){const a=rnd()*TAU;E(i%3?K.mote:K.glint,t.x+sin(a)*.5,rr(.2,1),t.z+cos(a)*.5,0,rr(1,2),0,rr(.5,.9),i%3?.06:.1,.02,i%2?p.c:PAL.radiant.c,1.6,.9);swirl(t.x,t.z,2)}});
NB.on("shield",e=>{const t=e.tgt;if(!t)return;memo(t).shell=.3;const s=ofEnt(t);E(K.ring,t.x,1,t.z,0,0,0,.3,1.6,.95,PAL[s].c,1,.8);shock(t.x,t.z,1.5,s,.35,.2,.6)});
NB.on("status",e=>{const t=e.tgt,id=e.s&&e.s.id;if(!t||bud<0)return;const y=(t.y||0)+(t.h||1.8)*.55,m=memo(t);if(m["on"+id]>NB.time)return;m["on"+id]=NB.time+.5;
  if(id==="freeze"){deb("rime",t.x,y,t.z,0,Math.PI,12,3.5,3,1);shock(t.x,t.z,1.4,"rime",.35,.25,.8);decal(t.x,t.z,1.1,"frost",2.4,.7)}else if(id==="stun"){E(K.star,t.x,y+.9,t.z,0,0,0,.22,.5,1.1,PAL.radiant.c,1.4,1)}else if(id==="root"){decal(t.x,t.z,1.1,"verdant",2.2);deb("verdant",t.x,.2,t.z,0,Math.PI,9,2.4,3.5,.9)}
  else if(id==="mark"){E(K.ring,t.x,y,t.z,0,0,0,.3,1.7,.55,PAL.radiant.c,1.2,.9)}else if(id==="fear"||id==="silence"||id==="weaken"||id==="blight")deb("hollow",t.x,y,t.z,0,Math.PI,6,3,2,.8);else if(id==="might")deb("ember",t.x,.4,t.z,0,Math.PI,8,2,4,.8);else if(id==="haste"||id==="swift")deb("gale",t.x,.6,t.z,0,Math.PI,8,3,2,.9);else if(id==="fortify"){E(K.ring,t.x,1,t.z,0,0,0,.28,1.5,.8,PAL.steel.c,1.1,.9)}else if(id==="veil"){for(let i=cnt(9);i>0;i--)E(K.dark,t.x+rr(-.4,.4),rr(.2,1.6),t.z+rr(-.4,.4),rr(-1,1),rr(.2,1),rr(-1,1),rr(.5,.9),.35,.6,PAL.hollow.s,1,.75)}});
class Soul{constructor(x,y,z,c,i,n){this.x=x;this.y=y;this.z=z;this.c=c;this.a=i/n*TAU;this.w=(i&1?1:-1)*rr(3,5);this.t=0;this.L=rr(.9,1.3);this.s={};this.q=0;souls++}
  update(dt){this.t+=dt;const k=this.t/this.L;if(k>=1){souls--;return false}this.a+=this.w*dt;this.q+=dt*(1.2-k)*1.1;this.y+=dt*(1+3.6*k);const X=this.x+sin(this.a)*this.q,Z=this.z+cos(this.a)*this.q;rib(this.s,X,this.y,Z,.085*(1-k*.5),.36,this.c,1.1,.8*(1-k*k),.85);B(K.glow,X,this.y,Z,.2*(1-k*.6),0,PAL.spirit.h,1.2,1-k*k);return true}end(){}}
class Later{constructor(l){this.l=l;this.t=0}update(dt){this.t+=dt;while(this.l.length&&this.l[0][0]<=this.t)this.l.shift()[1]();return this.l.length>0}end(){}}
NB.on("death",e=>{const t=e.ent;if(!t)return;if(t.team==="foe"&&!t.boss&&e.ev&&e.ev.kind!=="dot"&&e.src===NB.hero)FEEL.kill=1;const y=(t.y||0)+(t.h||1.8)*.5,s=e.ev&&NB.SCHOOLS[e.ev.school]?e.ev.school:"spirit",x=t.x,z=t.z,n=t.boss?9:t===NB.hero?7:t.minion||t.light?1:t.elite?4:2;
  /* a crowd falls all at once: the first few get the whole picture, the rest dust and drops */
  if(t.light){if(NB.time-crowdT>.09){crowdT=NB.time;crowdN=0}if(++crowdN>3){if(crowdN<9){dust(x,z,.9,2,.35);inkDrops(x,y,z,0,Math.PI,2,4.5,INK,1.1)}return}}
  for(let i=0;i<n&&souls<26;i++)addLive(new Soul(x,y,z,t.team==="hero"?PAL.radiant.c:PAL.spirit.c,i,n));
  if(t.minion){deb(ofEnt(t),x,y,z,0,Math.PI,8,3,2,.9);return}
  const to=t.boss||!e.ev?0:e.ev.dir||0;/* splinters fly the way the blow went */
  dust(x,z,.8+t.r,8,.5);shock(x,z,1.3+t.r*1.4,s,.4,.28,.8);deb(s,x,y,z,to,to?1:Math.PI,(t.elite?22:13)*(t.foe?.45:1),5.5,5,1.05);E(K.star,x,y,z,0,0,0,.16,.7,1.5+t.r,pal(s).c,.9,1);decal(x,z,.9+t.r*.5,"steel",2.6,.5);splash(x,y,z,1.1+t.r*.9,rnd()*TAU,pal(s).c,INK,.42,.85);inkDrops(x,y,z,0,Math.PI,t.foe?(t.elite?8:4):t.elite?12:7,4.5,INK,1.2);
  if(t.elite)F.ring(x,z,2.6,{school:"spirit",dur:.6});
  if(t.boss){const g=NB.run&&NB.run.state?NB.run.state.region||0:0,S2=REG[g]||"radiant",l=[];for(let i=0;i<5;i++)l.push([.12+i*.22,()=>{const a=rnd()*TAU,q=rr(.6,2);F.burst(x+sin(a)*q,rr(.6,2.4),z+cos(a)*q,{school:S2,n:16,speed:7,up:4,size:1.2});F.ring(x+sin(a)*q,z+cos(a)*q,2.2,{school:S2})}]);l.push([1.3,()=>{F.explode(x,z,5,{school:S2,dur:.9});F.column(x,z,{school:"radiant",dur:1.6,r:1.6})}]);addLive(new Later(l))}
  if(t===NB.hero)F.column(x,z,{school:"radiant",dur:1.6,r:1})});
let crowdT=0,crowdN=0;
NB.on("lethal",()=>{saveMe=true});
NB.on("dash",e=>{const h=e.h;if(!h)return;const c=h.def&&h.def.color,s=ofEnt(h);if(c&&!hexC[c])hexC[c]=lin(c);addLive(new Trail(h,{school:s,dur:(h.dashT||.2)+.1,c:c?hexC[c]:null,w:.5}));dust(h.x-sin(e.a)*.2,h.z-cos(e.a)*.2,.6,6,.45);shock(h.x,h.z,1.1,"gale",.25,.18,.45);
  for(let i=cnt(6);i>0;i--)E(K.needle,h.x+rr(-.5,.5),rr(.3,1.6),h.z+rr(-.5,.5),sin(e.a)*14,0,cos(e.a)*14,rr(.14,.26),.05,.01,c?hexC[c]:PAL.gale.c,1,.7)});
NB.on("dodge",e=>{const t=e.ent;if(!t)return;shock(t.x,t.z,1.8,"gale",.4,.18,.8);E(K.star,t.x,1.2,t.z,0,0,0,.2,.4,1,PAL.gale.h,1.2,.9)});
NB.on("summon",e=>{const t=e.ent;if(!t)return;const s=ofEnt(t);shock(t.x,t.z,1.2,s,.35,.22,.8);sigil(t.x,t.z,.9,s,.8,-1,1.5,.6);deb(s,t.x,.5,t.z,0,Math.PI,9,3,3,.9)});
const V=new T.Vector3();
const hand=(e,out)=>{if(e===NB.hero&&e.model&&e.model.socket){try{const v=e.model.socket("weapon",out);if(v&&isFinite(v.x)&&Math.hypot(v.x-e.x,v.z-e.z)<3)return out}catch(x){}}return out.set(e.x+sin(e.face||0)*(e.r+.35),(e.y||0)+(e.h||1.8)*.62,e.z+cos(e.face||0)*(e.r+.35))};
class Cast{constructor(e,c){this.e=e;this.c=c;this.s=mine(NB.SCHOOLS[c.school]?c.school:"steel",e.team==="hero");this.em=0;this.seed=rnd()}
  update(dt){const e=this.e,c=this.c;if(e.cast!==c||!e.alive)return false;const s=this.s,P=PAL[s],k=c.channel?.6:clamp(c.t/c.dur,0,1),foe=e.team==="foe",R0=(foe?.75:.7)+e.r*.9;hand(e,V);sigil(e.x,e.z,R0,s,foe?.75:.55,c.channel?-1:k,1.2);pool(e.x,e.z,R0*1.8,P.c,.08+.14*k,1);
   orb(V.x,V.y,V.z,.07+.13*k,s,.9,this.seed);B(K.star,V.x,V.y,V.z,.2+.35*k,NB.time*2,P.c,.8,.4+.5*k);
   this.em+=dt*Q*(12+26*k);while(this.em>1){this.em--;const a=rnd()*TAU,q=rr(.7,1.4),L=rr(.28,.5);E(s==="hollow"||s==="spirit"?K.wisp:s==="rime"?K.snow:s==="glass"?K.facet:s==="verdant"?K.leaf:K.mote,V.x+sin(a)*q,V.y+rr(-.7,.7)*q,V.z+cos(a)*q,0,0,0,L,.085,.03,vary(P),1.4,.9);PD[pl+18]=0;PD[pl+19]=0;PD[pl+24]=PD[pl+24]>0?.02:PD[pl+24];PD[pl+5]=(V.y-PD[pl+1])/L;swirl(V.x,V.z,s==="gale"?9:3,.95)}return true}end(){}}
NB.on("castStart",e=>{if(e.ent&&e.cast)addLive(new Cast(e.ent,e.cast))});
NB.on("castEnd",e=>{const t=e.ent,c=e.cast;if(!t||!c||c.channel)return;hand(t,V);const q=mine(c.school,t.team==="hero"),P=pal(q);starFlash(V.x,V.y,V.z,.95,P.c,1.3,.13);shock(t.x,t.z,1.5,q,.32,.2,.7);deb(q,V.x,V.y,V.z,t.face||0,.8,7,5,2,.8)});
NB.on("interrupt",e=>{const t=e.ent,c=e.cast;if(!t||!c)return;if(t===NB.hero){if(!c.channel)E(K.ring,t.x,1.2,t.z,0,0,0,.2,.7,.2,PAL.gale.c,.8,.6);return}
  /* only a cast that the hero has cut off. Not a foe who stops by himself (mute), not the end of a cast that belongs to a strike back or to broken armour: those have their own moment. Picture, sound and word listen to "cutOff" {ent,cast,piece}, piece: a part of the armour falls */
  if(t.team!=="foe"||t.mute||!t.alive||NB.time-struckAt<.3)return;const had=t.plate||0;C.after(.001,()=>{if(t.brokenT>0||t.gone||NB.time-struckAt<.3)return;NB.emit("cutOff",{ent:t,cast:c,piece:had>0&&t.plate<had})})});
let struckAt=-9;NB.on("strikeBack",()=>{struckAt=NB.time});
/* a cast cut off: one pale slash through the ring of the spell, its two halves fly apart, blue splinters. From armour a plate comes loose and drops to the floor */
NB.on("cutOff",e=>{const t=e.ent,b=1+t.r*.45,x=t.x,z=t.z,y=(t.y||0)+(t.h||1.8)*.72;hold(.05,true);push(.012);
  E(K.ring,x,y,z,0,0,0,.12,1.5*b,1.35*b,MINT,1,1);E(K.ring,x-.12,y+.1,z,-3.4,1.2,0,.26,.8*b,.5*b,MINT,1,.9,.09);E(K.ring,x+.12,y-.1,z,3.4,-.6,0,.26,.8*b,.5*b,MINT,1,.9,.09);
  stroke(x,y,z,3*b,.24,-.62,INK,INK,.24,1);stroke(x,y+.03,z,2.8*b,.14,-.62,HOT,MINT,.22,1,1);starFlash(x,y,z,1.1,HOT,.9,.13);
  for(let i=cnt(9);i>0;i--){const a=rnd()*TAU,v=rr(3,6.5);E(i%3?K.facet:K.needle,x,y,z,sin(a)*v,rr(.5,4),cos(a)*v,rr(.3,.5),rr(.1,.18),.03,i&1?MINT:PAL.gale.d,1,1)}
  if(e.piece){const s=rnd()<.5?-1:1;for(let i=0;i<4;i++)E(i?K.facet:K.chunk,x+s*t.r*.7,y-.1*i,z+.1,s*rr(1.4,3),rr(2,3.6),rr(.4,1.6),rr(.75,1),rr(.34,.52)*b,.2,i&1?GILT:[.2,.23,.25],1,1);deb("steel",x+s*t.r*.7,y-.2,z,s*1.57,.9,8,6,4,1.1);
    C.after(.32,()=>{dust(x+s*(t.r+.9),z+.4,.6,4,.4);chips(x+s*(t.r+.9),z+.4,5,2.5,1.1)})}
  if(NB.input.rumble)NB.input.rumble(110,.5,.6)});

/* ---- the level of the hero is seen in his weapon. In four steps (level 3, 5, 7, 9) his strokes get a second, wider edge of light, his shots and beams a
   broader tail, and the weapon itself shines and draws its own line through the air. One place for all heroes, in their own colour; whose colour leans to red
   (that is the colour of the warnings) takes the paint of his light attack instead ---- */
const UP={k:0,h:null,c:null,l:null,own:false,p:new T.Vector3(),q:new T.Vector3(),d:new T.Vector3(),d0:new T.Vector3(),q0:new T.Vector3(),l0:-1,a:{},b:{},in:0,em:0,pq:{c:null,d:null,id:0}};
const upSteps=()=>{const s=NB.run&&NB.run.state;return s?clamp(Math.floor(((s.step|0)+(s.sky||0)/5.4)/2+1e-6),0,4)/4:0};
const upPaint=h=>{const c=new T.Color(h.def.color||"#ffe08a"),q=c.getHSL({}),red=q.h<.085||q.h>.87,P=pal(mine(NB.SCHOOLS[h.abs[0]&&h.abs[0].school]?h.abs[0].school:"steel",true));if(!red&&q.h<.13)c.setHSL(.13,q.s,q.l);/* orange turns to salmon on some floors, gold does not */UP.h=h;const gold=!red&&q.h<.2;UP.c=red?P.c:mix3([c.r,c.g,c.b],WHITE,gold?.45:.05);UP.l=mix3(UP.c,WHITE,gold?.7:.45);/* on a warm floor gold needs a lot of white, else it looks like a warning */UP.pq.c=UP.l;UP.pq.d=UP.c};
/* the heroes call their effects through NB.ownFx, foes do not: so this stroke is his */
const own0=NB.ownFx,slash0=F.slash,beam0=F.beam,shot0=Shot.prototype.update;
NB.ownFx=(k,a)=>{UP.own=k==="slash"||k==="beam";return own0(k,a)};
const upMine=()=>{const o=UP.own;UP.own=false;return o&&UP.h===NB.hero?UP.k:0};
F.slash=(x,z,ang,o={})=>{const k=upMine();slash0(x,z,ang,o);if(!k)return NONE;const r=o.len||2.4,arc=o.arc||1.9,y=o.y??.95,d=o.dir<0?-1:1,hv=o.heavy?1.25:1;
  slashArc(x,y+.03,z,ang,arc*(1+.08*k),r*(1.03+.09*k),r*(.93-.3*k),d,"steel",(.24+.14*k)*hv,.3+.6*k,.85+.4*k,0,0,.01,undefined,UP.pq);
  for(let i=cnt((2+7*k)*hv);i>0;i--){const q=rnd(),a=ang+d*(q-.5)*arc,s=r*rr(.85,1.05),v=rr(4,8)*(.7+.5*k);E(i&1?K.spark:K.needle,x+sin(a)*s,y,z+cos(a)*s,sin(a+d*.9)*v,rr(.5,3),cos(a+d*.9)*v,rr(.22,.4),.05+.035*k,.012,i%3?UP.c:UP.l,1.5,1,.1*q)}
  return NONE};
F.beam=(x1,y1,z1,x2,y2,z2,o={})=>{const k=upMine();beam0(x1,y1,z1,x2,y2,z2,o);if(k)beamPut("r",0,x1,y1,z1,x2,y2,z2,(o.w||.35)*(1.7+1.5*k),(o.dur||.28)*(1+.3*k),"steel",.2+.4*k,.9,.8,0,0,0,0,undefined,UP.pq);return NONE};
Shot.prototype.update=function(dt,p){shot0.call(this,dt,p);const k=UP.k;if(!k||this.dead||this.foe||this.ret||p.src!==UP.h)return;const x=this.x,y=this.y,z=this.z,r=Math.min(this.r,.6);const a=p.ang||0,l=clamp(p.trav||0,.2,.9+2.1*k);beamPut("i",4,x-sin(a)*l,y,z-cos(a)*l,x,y,z,r*(.7+.75*k)+.05,0,"steel",.35+.5*k,.9+.5*k,.75,0,0,0,0,this.seed,UP.pq);B(K.glow,x,y,z,r*(1.5+1.3*k)+.1,0,UP.c,.3+.35*k,.3+.35*k);
  this.ue=(this.ue||0)+dt*26*k*Q;if(this.ue>1){this.ue--;E(K.mote,x+rr(-r,r)*.5,y+rr(-r,r)*.5,z+rr(-r,r)*.5,rr(-.8,.8),rr(-.2,1),rr(-.8,.8),rr(.2,.4),.05+.05*k,.012,UP.l,1.5,.95)}};
NB.system("fx level",dt=>{const h=NB.hero,U1=UP;if(!h||!h.alive||!h.def||!h.model||!h.model.socket){U1.k=0;return}if(U1.h!==h){upPaint(h);U1.a={};U1.b={};U1.em=0}
  const k=U1.k=upSteps(),W=h.model.rig&&h.model.rig.B&&h.model.rig.B.W;if(!k||W&&W.visible===false||h.model.root&&h.model.root.visible===false){U1.a.n=U1.b.n=0;U1.l0=-1;return}
  const p=hand(h,U1.p),q=U1.q;try{h.model.socket("hand",q)}catch(x){q.copy(p)}
  /* the shine lies along the weapon; whoever fights with bare hands or teeth has it as a point */
  const d=U1.d.copy(p).sub(q),l=d.length(),pu=.85+.15*sin(NB.time*3.1);if(l>.01)d.divideScalar(l);
  if(l>.5&&l<3)beamPut("i",0,q.x+d.x*l*.25,q.y+d.y*l*.25,q.z+d.z*l*.25,p.x,p.y,p.z,.13+.16*k,0,"steel",(.08+.24*k)*pu,1,1,0,0,0,0,.3,U1.pq);
  B(K.glow,p.x,p.y,p.z,.22+.3*k,0,U1.c,(.25+.35*k)*pu,.2);if(k>.7)B(K.star,p.x,p.y,p.z,.3+.35*(k-.7)/.3*pu,NB.time*.7,U1.l,.8,.8);
  /* while a blow runs and the tip is fast, it draws its line. Between two pictures it turns round the hand, so the line is a bow and has no corners */
  const v=U1.l0>=0?Math.hypot(p.x-U1.x,p.y-U1.y,p.z-U1.z)/Math.max(dt,.001):0;
  if(h.lock>0&&(h.form||h.comboT>0)&&!(h.dashT>0)&&v>5&&v<200){const g=clamp((v-5)/14,.15,1),n=l>.5&&U1.l0>.5?clamp(Math.ceil(d.angleTo(U1.d0)/.16),1,14):1;
    for(let i=1;i<=n;i++){const j=i/n,e=V.copy(U1.d0).lerp(d,j).normalize().multiplyScalar(U1.l0+(l-U1.l0)*j),X=n>1?U1.q0.x+(q.x-U1.q0.x)*j+e.x:p.x,Y=n>1?U1.q0.y+(q.y-U1.q0.y)*j+e.y:p.y,Z=n>1?U1.q0.z+(q.z-U1.q0.z)*j+e.z:p.z;
      const w=U1.in=Math.min(1,U1.in+1/(n>1?9:4));/* it begins thin */
      rib(U1.a,X,Y,Z,(.1+.24*k)*(.5+.5*g)*w,.12+.13*k,U1.c,.85+.5*k,(.35+.5*k)*g*w,.7);if(k>.4)rib(U1.b,X,Y,Z,(.03+.07*k)*w,.1+.12*k,U1.l,1.2,.9*g*w,.8)}
    U1.em+=dt*34*k*Q}else{U1.a.n=U1.b.n=U1.in=0;U1.em+=dt*5*Math.max(0,k-.4)*Q}
  U1.d0.copy(d);U1.q0.copy(q);U1.l0=l;U1.x=p.x;U1.y=p.y;U1.z=p.z;
  if(U1.em>1){U1.em=Math.min(1.5,U1.em-1);const t=rnd()*.7+.3;E(K.mote,q.x+(p.x-q.x)*t+rr(-.08,.08),q.y+(p.y-q.y)*t+rr(-.08,.08),q.z+(p.z-q.z)*t+rr(-.08,.08),rr(-.5,.5),rr(.2,1.2),rr(-.5,.5),rr(.35,.6),.05+.05*k,.012,rnd()<.5?U1.c:U1.l,1.5,.95)}
},79);
/* ---- a new level: a column of gold light goes up round the hero, walks with him and is gone before anything else begins ---- */
class Rise{constructor(h){this.h=h;this.t=0;this.n=0;this.em=0;this.seed=rnd();R.light(h.x,2.2,h.z,PAL.radiant.css,34,1.2,11);R.shake(.16);flashDisc(h.x,h.z,2.4,PALE,.8,.8,.35);goldDust(h.x,.6,h.z,16,5,7,1.2)}
  update(dt){const h=this.h,t=this.t+=dt,x=h.x,z=h.z;if(t>1.7||h.gone||!h.alive)return false;const g=clamp(t*7,0,1),o=clamp((1.7-t)*2.2,0,1),al=g*o,w=1+.5*(1-g)-.35*(1-o);
    beamPut("i",2,x,0,z,x,9.5*g,z,2.5*w,0,"owngold",.95*al,1.15,.72,0,0,1,0,this.seed);beamPut("i",2,x,0,z,x,11*g,z,.85*w,0,"owngold",al,1.35,.9,0,0,1,0,this.seed+.4);sigil(x,z,1.9,"owngold",.95*al,-1,1.6);pool(x,z,4.2,PALE,.42*al,1);
    while(this.n<3&&t>=this.n*.2){const n=this.n++;O.dl=0;G(LA,"r",4,x,z,rnd()*TAU,(2.2+n*.9)*1.3,.6,PAL.owngold.c,1,1,PAL.owngold.d,1,2.2+n*.9,.3-.05*n,4,0,O)}
    this.em+=dt*70*o*Q;while(this.em>1){this.em--;const a=rnd()*TAU,q=rr(.5,1.5);E(this.n&&rnd()<.3?K.flake:rnd()<.5?K.ray:K.mote,x+sin(a)*q,rr(.05,.6),z+cos(a)*q,0,rr(3.5,8),0,rr(.6,1),.1,.02,vary(PAL.radiant),1.6,.95);PD[pl+18]=-1;PD[pl+19]=.7;swirl(x,z,2.6,.2)}
    if(t>.3&&!this.s){this.s=1;hand(h,V);E(K.star,V.x,V.y,V.z,0,0,0,.5,2.6,.5,PAL.radiant.h,1.2,1);E(K.ring,V.x,V.y,V.z,0,0,0,.4,.3,1.7,PALE,1.1,.9)}return true}end(){}}
F.grown=h=>h?addLive(new Rise(h)):NONE;

/* ---- status looks, redrawn every tick ---- */
const every=(dt,rate)=>rnd()<dt*rate*Q;
let sfx=0,sfz=0,sfs=0,sfc=0;const surf=e=>{const a=rr(-1.9,1.9),q=e.r*1.05+.12;sfs=sin(a);sfc=cos(a);sfx=e.x+sfs*q;sfz=e.z+sfc*q};
const LOOKS={ /* surf puts a point on the outside of the body, mostly on the camera side, so the look is never hidden inside the model */
 burn(e,s,dt,h){const P=e.team==="foe"?PAL.ownfire:PAL.ember;if(every(dt,12+s.stacks*3)){surf(e);E(K.flame,sfx,rr(.15,h*.62),sfz,0,rr(.6,1.4),0,rr(.28,.42),rr(.2,.32)*(1+e.r*.4),.06,vary(P),1.4,.9)}if(every(dt,5)){surf(e);E(K.mote,sfx,h*.5,sfz,rr(-.5,.5),1.2,rr(-.5,.5),.45,.05,.015,P.v[0],2,1)}},
 bleed(e,s,dt,h){if(every(dt,7+s.stacks*2.5)){surf(e);E(K.drop,sfx,h*rr(.4,.75),sfz,sfs*rr(.6,1.8),rr(.4,1.6),sfc*rr(.6,1.8),.6,.1,.06,BLOOD,1.5,1)}},
 venom(e,s,dt,h){const P=PAL.venom;if(every(dt,5+s.stacks*1.2)){surf(e);E(K.bubble,sfx,h*rr(.2,.85),sfz,0,.4,0,rr(.5,.9),.05,rr(.1,.19),P.c,1.3,.95)}if(every(dt,4+s.stacks*.8)){surf(e);E(K.drop,sfx,h*rr(.4,.7),sfz,0,0,0,.5,.085,.06,P.c,1,1)}},
 blight(e,s,dt,h){if(every(dt,7+s.stacks*3)){surf(e);E(K.dark,sfx,rr(.1,h*.8),sfz,0,rr(.6,1.2),0,rr(.55,.95),.16,.42,PAL.hollow.s,1,.8)}if(every(dt,7)){surf(e);E(K.wisp,sfx,h*rr(.2,.7),sfz,0,.7,0,.7,.1,.03,PAL.hollow.c,1.3,.9);swirl(e.x,e.z,4)}},
 chill(e,s,dt,h){if(every(dt,8)){surf(e);E(K.snow,sfx,h*rr(.3,1),sfz,0,0,0,.9,.12,.07,PAL.rime.h,1.2,.95)}if(every(dt,7)){surf(e);E(K.mist,sfx,.2,sfz,sfs*.4,.1,sfc*.4,.9,.28,.6,PAL.rime.c,.75,.38)}},
 freeze(e,s,dt,h,m){m.ice=2;const k=clamp((s.dur-s.t)*9,.2,1),w=.62+e.r*.85,j=s.t<.35?sin(NB.time*70)*.03:0;put("ice",e.x+j,-.05,e.z,w*k,h*.56*k,w*k,m.seed*TAU,0,0,PAL.rime.c,1,1);if(every(dt,3))E(K.mist,e.x,.2,e.z,rr(-.5,.5),0,rr(-.5,.5),1,.3,.7,PAL.rime.c,.7,.3)},
 stun(e,s,dt,h){const q=.42+e.r*.35;for(let i=0;i<3;i++){const a=NB.time*4.4+i*TAU/3;B(K.star,e.x+sin(a)*q,h+.02+.05*sin(a*2),e.z+cos(a)*q,.2,a,PAL.radiant.c,1.1,1)}if(every(dt,8)){const a=NB.time*4.4;E(K.mote,e.x+sin(a)*q,h+.02,e.z+cos(a)*q,0,0,0,.35,.06,.01,PAL.radiant.c,1.5,.8)}},
 broken(e,s,dt,h){const q=.5+e.r*.45,k=s.t<.7?.5+.5*sin(NB.time*24):1;for(let i=0;i<5;i++){const a=NB.time*3.6+i*TAU/5;B(K.star,e.x+sin(a)*q,h+.08+.07*sin(a*2),e.z+cos(a)*q,.34,a,i&1?PALE:GOLD,1.1,k)}
  if(every(dt,14)){surf(e);E(K.chunk,sfx,h*rr(.3,.8),sfz,sfs*rr(.5,1.6),rr(.5,2),sfc*rr(.5,1.6),.5,.12,.04,IRON,1,1)}},
 root(e,s,dt,h){G(LZ,"i",0,e.x,e.z,0,1.1+e.r,0,PAL.verdant.c,1,.8,PAL.verdant.d,1,.75+e.r*.6,6,0,1,OR);if(every(dt,3))E(K.leaf,e.x+rr(-.6,.6),.2,e.z+rr(-.6,.6),0,1.2,0,.7,.1,.06,PAL.verdant.c,.9,1)},
 silence(e,s,dt,h){const y=h+.35+.05*sin(NB.time*3);B(K.glow,e.x,y,e.z,.4,0,PAL.hollow.c,.4,.6);B(K.rune,e.x,y,e.z,.27,Math.PI*.25*sin(NB.time*1.2),PAL.hollow.v[2],1.3,1)},
 fear(e,s,dt,h){if(every(dt,16)){surf(e);E(K.wisp,sfx,h*.8,sfz,rr(-.4,.4),rr(1.6,2.8),rr(-.4,.4),.5,.09,.03,PAL.hollow.v[2],1.2,.85)}},
 mark(e,s,dt,h){OK_.seed=0;const c=PAL.radiant.v[0];G(LA,"i",9,e.x,e.z,0,.95+e.r,0,c,1,.9,c,1,.62+e.r*.8,0,0,0,OK_);B(K.glint,e.x,h+.1+.05*sin(NB.time*4),e.z,.18,0,c,1.1,1)},
 weaken(e,s,dt,h){if(every(dt,13)){surf(e);E(K.ray,sfx,h*1.1,sfz,0,-5,0,.45,.055,.02,PAL.hollow.v[2],.9,.8)}},
 haste(e,s,dt,h){if(every(dt,16)){surf(e);E(K.ray,sfx,rr(.1,h*.8),sfz,sfs*.4,.4,sfc*.4,.45,.055,.02,PAL.gale.c,1,.8);PD[pl+19]=0;swirl(e.x,e.z,8)}},
 swift(e,s,dt,h){if(e.moving>1&&every(dt,24)&&(surf(e),1))E(K.needle,sfx,rr(.2,1.4),sfz,-(e.vx||0)*.7,0,-(e.vz||0)*.7,.28,.045,.01,PAL.gale.c,1,.7)},
 might(e,s,dt,h){if(every(dt,15)){surf(e);E(K.mote,sfx,rr(.1,.7),sfz,0,rr(1.6,3),0,.6,.085,.015,vary(PAL.ember),2,1);swirl(e.x,e.z,3)}},
 fortify(e,s,dt,h){const q=.62+e.r*.5;for(let i=0;i<4;i++){const a=NB.time*1.9+i*TAU/4;B(K.glint,e.x+sin(a)*q,(e.y||0)+.95,e.z+cos(a)*q,.24,0,PAL.steel.c,.75,.8)}},
 regen(e,s,dt,h){if(every(dt,9)){surf(e);E(rnd()<.6?K.leaf:K.mote,sfx,.2,sfz,0,1.5,0,1,.12,.05,PAL.verdant.c,1.1,.9);PD[pl+18]=0;swirl(e.x,e.z,2.4)}},
 veil(e,s,dt,h){if(every(dt,13)&&(surf(e),1))E(K.dark,sfx,rr(.1,h*.8),sfz,rr(-.3,.3),rr(.2,.8),rr(-.3,.3),.6,.16,.36,PAL.hollow.s,1,.45)}
};
const OR={seed:.3,add:.4,age:5,k:0},OK_={seed:0,add:.6,k:0};
NB.system("fx",dt=>{
  if(stale)fresh();Q={low:.5,medium:.75}[NB.save.options.quality]||1;bud=Math.min(420,bud+dt*2600);knock();hitN=0;stopT-=dt;if(stopT<=0)lastW=0;heat=Math.max(0,heat-dt*.8);
  let j=0;for(let i=0;i<live.length;i++){const o=live[i];let on=false;try{on=o.update(dt)}catch(x){NB.fail(x,"fx live")}if(on)live[j++]=o}
  live.length=j;
  const hero=NB.hero;if(saveMe){saveMe=false;if(hero&&hero.alive){F.explode(hero.x,hero.z,3,{school:"radiant"});F.column(hero.x,hero.z,{school:"radiant",dur:1.1,r:1})}}
  for(const e of NB.ents){if(!e.alive||e.team==="none")continue;const l=e.statuses,m=e._fx;if(!l.length&&!m&&!(e.shield>0))continue;const f=m||memo(e),h=(e.y||0)+(e.h||1.8);
    for(let i=0;i<l.length;i++){const k=LOOKS[l[i].id];if(k)k(e,l[i],dt,h,f)}
    if(f.ice>0&&--f.ice===0){deb("rime",e.x,h*.5,e.z,0,Math.PI,18,5,4,1.25);deb("glass",e.x,h*.5,e.z,0,Math.PI,5,4,4,.9);shock(e.x,e.z,1.6,"rime",.3,.25,.7);starFlash(e.x,h*.5,e.z,1.1,PAL.rime.c,1.1,.12)}
    if(f.shell>0)f.shell-=dt;if(e.shield>0||f.shell>0){const k=clamp(f.shell/.3,0,1),q=.72+e.r*.75,al=Math.min(1,.45+.5*clamp(e.shield/(e.maxHp*.25),0,1))*(e.shield>0?1:k);beamPut("i",10,e.x,(e.y||0)+(e.h||1.8)*.5,e.z,e.x,1,e.z,q,0,ofEnt(e),al,1,.7,0,Math.max(q,(e.h||1.8)*.62),k*.9,0,f.seed)}
  }
  if(hero&&hero.alive&&!NB.noControl){const c=hero.def&&hero.def.color;if(c&&!hexC[c])hexC[c]=lin(c);const q=c?hexC[c]:PAL.gale.c;G(LA,"i",10,hero.x,hero.z,hero.face||0,1.15,0,mix3k(q),1,.75,q,1,.62,0,0,0,OK_)}
  for(const L of layers)L.settle();stale=true;
},80);
const _m3=[1,1,1],mix3k=c=>{_m3[0]=c[0]*.5+.5;_m3[1]=c[1]*.5+.47;_m3[2]=c[2]*.5+.4;return _m3};
NB.on("frame",flush);
NB.fx=F;
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).fx={get Armed(){return Armed},get Aura(){return Aura},get B(){return B},get BIAS(){return BIAS},get BL(){return BL},get BLOOD(){return BLOOD},get BLOW(){return BLOW},get BUD(){return BUD},get BW(){return BW},get Brush(){return Brush},get C(){return C},get CHARM(){return CHARM},get CHV(){return CHV},get CINN(){return CINN},get CLS(){return CLS},get CR(){return CR},get CRK(){return CRK},get CU(){return CU},get Cast(){return Cast},get DARK(){return DARK},get DEAD(){return DEAD},get DEB(){return DEB},get DUST(){return DUST},get DUSTP(){return DUSTP},get E(){return E},get F(){return F},get FEEL(){return FEEL},get FH(){return FH},get FOAM(){return FOAM},get FRS(){return FRS},get G(){return G},get GA(){return GA},get GF(){return GF},get GF6(){return GF6},get GOLD(){return GOLD},get GQ(){return GQ},get GV(){return GV},get HP(){return HP},get IDS(){return IDS},get IMP(){return IMP},get INK(){return INK},get INKC(){return INKC},get JADE(){return JADE},get K(){return K},get LA(){return LA},get LADDER(){return LADDER},get LB(){return LB},get LC(){return LC},get LD(){return LD},get LEAST(){return LEAST},get LOOK(){return LOOK},get LOOKS(){return LOOKS},get LP(){return LP},get LQ(){return LQ},get LR(){return LR},get LS(){return LS},get LW(){return LW},get LZ(){return LZ},get Later(){return Later},get Layer(){return Layer},get MOST(){return MOST},get NONE(){return NONE},get NS(){return NS},get O(){return O},get OA(){return OA},get OD(){return OD},get OK_(){return OK_},get OR(){return OR},get OS(){return OS},get OT(){return OT},get OZ(){return OZ},get PAD(){return PAD},get PAL(){return PAL},get PALE(){return PALE},get PAPER(){return PAPER},get PD(){return PD},get PETAL(){return PETAL},get Pillar(){return Pillar},get Q(){return Q},get QP(){return QP},get R(){return R},get RC(){return RC},get RD(){return RD},get REG(){return REG},get S(){return S},get SAND(){return SAND},get SHV(){return SHV},get SID(){return SID},get SKILL(){return SKILL},get SOL(){return SOL},get SPR(){return SPR},get STRAW(){return STRAW},get SV(){return SV},get Shot(){return Shot},get Soul(){return Soul},get T(){return T},get TAU(){return TAU},get Tele(){return Tele},get Trail(){return Trail},get U(){return U},get V(){return V},get VEIL(){return VEIL},get VP(){return VP},get VU(){return VU},get WARN(){return WARN},get WARN2(){return WARN2},get WHITE(){return WHITE},get Zone(){return Zone},get _e(){return _e},get _m3(){return _m3},get _q(){return _q},get addLive(){return addLive},get armed(){return armed},get atlasTex(){return atlasTex},get beamPut(){return beamPut},get blot(){return blot},get box(){return box},get bud(){return bud},get chips(){return chips},get clamp(){return clamp},get clouds(){return clouds},get cnt(){return cnt},get column(){return column},get cos(){return cos},get critCut(){return critCut},get crystalG(){return crystalG},get cutsDue(){return cutsDue},get cyl(){return cyl},get darken(){return darken},get deb(){return deb},get decal(){return decal},get drift(){return drift},get dust(){return dust},get every(){return every},get facet(){return facet},get fast(){return fast},get fb(){return fb},get fbmA(){return fbmA},get flashDisc(){return flashDisc},get flush(){return flush},get fresh(){return fresh},get geoOf(){return geoOf},get glow(){return glow},get goldDust(){return goldDust},get gq(){return gq},get grid(){return grid},get hand(){return hand},get heat(){return heat},get hexC(){return hexC},get hitN(){return hitN},get hold(){return hold},get i7(){return i7},get iceG(){return iceG},get iceM(){return iceM},get inkDrops(){return inkDrops},get inkM(){return inkM},get iq(){return iq},get kick0(){return kick0},get knock(){return knock},get l(){return l},get lamps(){return lamps},get lastF(){return lastF},get lastT(){return lastT},get lastW(){return lastW},get later(){return later},get layers(){return layers},get leafG(){return leafG},get leash(){return leash},get light0(){return light0},get lin(){return lin},get live(){return live},get lockAt(){return lockAt},get memo(){return memo},get mix3(){return mix3},get mix3k(){return mix3k},get n(){return n},get noiseTex(){return noiseTex},get now(){return now},get ofEnt(){return ofEnt},get orb(){return orb},get pal(){return pal},get paperG(){return paperG},get pillar(){return pillar},get pl(){return pl},get poly(){return poly},get pool(){return pool},get push(){return push},get put(){return put},get quake(){return quake},get refill(){return refill},get rib(){return rib},get rift(){return rift},get ring(){return ring},get ringF(){return ringF},get ringS(){return ringS},get rnd(){return rnd},get rockG(){return rockG},get rr(){return rr},get saveMe(){return saveMe},get scr(){return scr},get seg(){return seg},get sentBack(){return sentBack},get sfc(){return sfc},get sfs(){return sfs},get sfx(){return sfx},get sfz(){return sfz},get shake0(){return shake0},get share(){return share},get shock(){return shock},get shove(){return shove},get side(){return side},get sigil(){return sigil},get sin(){return sin},get slashArc(){return slashArc},get slow0(){return slow0},get slowLeft(){return slowLeft},get slowly(){return slowly},get solid(){return solid},get solidM(){return solidM},get souls(){return souls},get splash(){return splash},get st(){return st},get stale(){return stale},get starFlash(){return starFlash},get stop0(){return stop0},get stopT(){return stopT},get stroke(){return stroke},get surf(){return surf},get swirl(){return swirl},get tk(){return tk},get trueHit(){return trueHit},get tv(){return tv},get vary(){return vary},get veil(){return veil},get veilStep(){return veilStep},get warm(){return warm},get weight(){return weight}};
})();
