/* The Eighty-First Trial: interface. Painted icons, portraits and frames, HUD, combat text and every screen. */
"use strict";
(function(){
/* ================================================================ painter
   Everything visual in the interface is painted here at start: no image files.
   Ink wash on rice paper: forms are laid down as wet washes, the contour is written with a slanted brush,
   and only the colour of the school (or a thin natural tint for faces and food) is allowed besides ink. */
const cl=NB.clamp,lerp=NB.lerp;
const cv=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h||w));return c};
const hex=c=>{if(Array.isArray(c))return c;if(c[0]==="#"){if(c.length===4)c="#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1,7),16);return[n>>16&255,n>>8&255,n&255]}return[200,200,200]};
const mix=(a,b,k)=>{a=hex(a);b=hex(b);return[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*k))};
const css=(c,a=1)=>{c=hex(c);return"rgba("+c[0]+","+c[1]+","+c[2]+","+a+")"};
const lite=(c,k)=>mix(c,"#fff4dc",k),dark=(c,k)=>mix(c,"#0e0a10",k);
/* one bristly brush stroke */
function brush(g,r,x1,y1,x2,y2,w,col,a,bend=0){
  const n=Math.max(3,Math.round(w/1.5)),nx=-(y2-y1),ny=x2-x1,l=Math.hypot(nx,ny)||1;g.lineCap="round";
  for(let i=0;i<n;i++){const o=((i+.5)/n-.5)*w,ox=nx/l*o,oy=ny/l*o,k=r()*.2,e=1-r()*.25;
    g.strokeStyle=css(mix(col,r()<.5?"#fff0d0":"#0c0810",r()*.16),a*(.45+r()*.55));g.lineWidth=w/n*(1.1+r()*.9);g.beginPath();
    const ax=x1+(x2-x1)*k+ox,ay=y1+(y2-y1)*k+oy,bx=x1+(x2-x1)*e+ox,by=y1+(y2-y1)*e+oy;g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2+nx/l*bend,(ay+by)/2+ny/l*bend,bx,by);g.stroke()}
}
/* materials: light, middle, dark */
const MAT={
  steel:["#fbf6e6","#a7adaf","#414a55"],iron:["#b7bcbd","#666d74","#23262f"],bronze:["#c8efd2","#4f9180","#173a37"],brass:["#fff0b4","#cf9a42","#643a17"],
  wood:["#e3b07c","#8d5834","#3c2012"],bone:["#fffae6","#dccba4","#7c6547"],leather:["#c98755","#79442d","#301811"],rope:["#f8e2b0","#c49f5e","#654621"],
  wax:["#ffb096","#b83c37","#531418"],gold:["#fff7c4","#f0b440","#8a4a14"],glass:["#ffffff","#a8dfe2","#3a7a8c"],ink:["#6d6480","#2f2939","#0d0b12"],
  skin:["#ffdfba","#cf9464","#784429"],leaf:["#d9f597","#5fa650","#1c4a2c"],cream:["#fffdf2","#efe0ba","#9a8259"],red:["#ff9a86","#c63a3a","#5c1220"],stone:["#c8c6b8","#7f7f78","#383a3e"],coal:["#5b5458","#2c282d","#100d11"],
  jade:["#e2fbe6","#5fb894","#1a5244"],lac:["#7a4438","#2a1614","#0c0707"],cin:["#ffa286","#cf3b2c","#611218"],fur:["#f3ab66","#ab552a","#491c11"],pork:["#ffd9c8","#dd9684","#7d4041"],paper:["#fffae6","#eedcae","#9c7c4a"],
  clay:["#ecb086","#9c5c3c","#472217"],silver:["#ffffff","#bcc6d0","#4c5768"],peach:["#fff3cc","#ff9f80","#b53f4c"],hide:["#ffc070","#d07a2a","#6a2f10"],teal:["#7fc4c0","#28666c","#0f2c34"],plum:["#c790b8","#6e3560","#2c1230"],night:["#6f86a8","#2d3f5e","#101828"]};
const PAPER="#efe6d2",PAPER2="#d9ccb0",INK="#14110f",INK2="#3a3532",INK3="#7c746a",INK4="#b9ae9c",CIN="#b8321f";
const PIG={steel:"#4d463f",ember:"#b8321f",ownfire:"#2b58b4",rime:"#2a5f84",glass:"#3a7d68",radiant:"#b07a22",hollow:"#5f4488",venom:"#6c8026",verdant:"#38764e",spirit:"#23746f",gale:"#50749a"};
for(const k in MAT)if(!/cin|wax|red|gold|glass/.test(k))MAT[k].own=1;
const accM=a=>{a.acc=1;return a};
const mat=(m,S)=>Array.isArray(m)?m:m==="cloth"?accM([lite(S.c,.35),mix(S.c,S.d,.45),dark(S.d,.45)]):m==="glow"?accM([lite(S.c,.85),lite(S.c,.25),mix(S.c,S.d,.4)]):m==="deep"?accM([mix(S.c,S.d,.4),S.d,dark(S.d,.6)]):MAT[m]||MAT.steel;
/* ---- from any colour to ink, wash or pigment ---- */
const lum=c=>{c=hex(c);return(c[0]*.299+c[1]*.587+c[2]*.114)/255};
const lumR=c=>{c=hex(c).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return c[0]*.2126+c[1]*.7152+c[2]*.0722};
const hsv=c=>{c=hex(c);const M=Math.max(...c),m=Math.min(...c),d=M-m;let h=0;if(d)h=M===c[0]?((c[1]-c[2])/d+6)%6:M===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;return[h*60,M?d/M:0,M/255]};
const hueD=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
const RAMP=[[0,[20,17,15]],[.2,[50,44,40]],[.42,[108,99,89]],[.62,[166,154,136]],[.82,[220,209,186]],[1,[250,244,230]]];
const ramp=L=>{for(let i=1;i<RAMP.length;i++)if(L<=RAMP[i][0]){const a=RAMP[i-1],b=RAMP[i];return mix(a[1],b[1],(L-a[0])/(b[0]-a[0]))}return RAMP[5][1]};
/* a pigment at a given strength: thin on paper, full, or dark with ink */
const pig=(p,L)=>L>.5?mix("#f8f1e2",p,Math.min(1,(1-L)*1.9)):mix(p,INK,Math.min(.74,(.5-L)*1.5));
let ACC=null,AHS=0,NAT=.62,GRN=false;let toneC=new Map();
/* S: the school (its bright colour says which tones belong to it), sc its id, nat: how much of their own colour things keep */
const inkCtx=(S,sc,nat,f)=>{const a=ACC,h=AHS,n=NAT,t=toneC,e=GRN;GRN=!nat&&/verdant|glass|venom|spirit/.test(sc);ACC=sc==="steel"?null:PIG[sc]||null;AHS=ACC?hsv(S.c)[0]:0;NAT=nat;toneC=new Map();try{return f()}finally{ACC=a;AHS=h;NAT=n;toneC=t;GRN=e}};
/* acc: 1 wears the school colour, 0 never does, left out: decided by its own hue */
function tone(c,acc){
  c=hex(c);const k=(c[0]<<16|c[1]<<8|c[2])*3+(acc?1:acc===0?2:0);let t=toneC.get(k);if(t)return t;const[h,s,v]=hsv(c),L=lum(c);
  if(ACC&&(acc||acc!==0&&s>(AHS<60?.56:.2)&&hueD(h,AHS)<34&&(v>.72||s>.7&&v>.45)))t=pig(ACC,acc?L*.86-.06:L);
  else{t=ramp(L);if(NAT&&s>.14)t=mix(t,mix(c,L>.6?"#f2e7cf":"#5a4c40",.3),NAT*Math.min(1,s*1.5))}
  toneC.set(k,t);return t;
}
/* any bright colour as a dark pigment that can be read on paper (at least 4.5 to 1 on the shaded sheet) */
const inkCs={};const inkC=c=>{const k=String(c);if(inkCs[k])return inkCs[k];let q=hex(c);const[h,s,v]=hsv(q);if(s>.1&&s<.62){const m=Math.max(...q),e=Math.min(1,s*1.7)/s;q=q.map(x=>m-(m-x)*e).map(x=>Math.max(0,x))}let i=0;while(lumR(q)>.118&&i++<60)q=q.map(x=>x*.955);return inkCs[k]="#"+q.map(x=>Math.round(x).toString(16).padStart(2,"0")).join("")};
/* a fill for bars: pigment dark enough for light writing on it */
const barC=c=>{let q=hex(inkC(c)),i=0;while(lumR(q)>.112&&i++<40)q=q.map(x=>x*.95);return q};

/* ---- noise, shared by paper, wash and dry brush ---- */
const NS=256;let nz=null;
function noise(){
  if(nz)return nz;const r=NB.rng(4711),oct=(n)=>{const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();const o=new Float32Array(NS*NS),q=n/NS;for(let y=0;y<NS;y++){const fy=y*q,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0%n*n,b=(y0+1)%n*n;for(let x=0;x<NS;x++){const fx=x*q,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),c=x0%n,d=(x0+1)%n;o[y*NS+x]=(g[a+c]*(1-sx)+g[a+d]*sx)*(1-sy)+(g[b+c]*(1-sx)+g[b+d]*sx)*sy}}return o};
  const a=oct(8),b=oct(16),c=oct(32),d=oct(64),e=oct(128),m=(l)=>{const o=new Float32Array(NS*NS);for(let i=0;i<o.length;i++){let v=0;for(const[f,k]of l)v+=f[i]*k;o[i]=v}return o};
  const dx=m([[a,.45],[b,.35],[c,.2]]),dy=new Float32Array(NS*NS);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++)dy[y*NS+x]=dx[((x+97)%NS)*NS+(y+61)%NS];
  return nz={dx,dy,wash:m([[a,.3],[b,.3],[c,.25],[d,.15]]),grain:m([[c,.2],[d,.35],[e,.45]]),fine:m([[d,.3],[e,.7]])};
}
/* a finished picture dries: edges creep into the fibres, wash settles in grains, fast strokes leave bare paper */
function weather(c,seed,o={}){
  const w=c.width,h=c.height,g=c.getContext("2d",{willReadFrequently:true}),src=g.getImageData(0,0,w,h),S=new Uint32Array(src.data.buffer),out=g.createImageData(w,h),D=out.data,A=src.data,N=noise(),k=(o.wob??2.4)*w/264,sc=264/w,ox=seed%NS,oy=(seed>>8)%NS,dry=o.dry??1,gr=o.grain??1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x*sc,v=y*sc,ni=((v*1.15+oy|0)&255)*NS+((u*1.15+ox|0)&255),fx=x+(N.dx[ni]-.5)*k*2.6,fy=y+(N.dy[ni]-.5)*k*2.6,x0=fx|0,y0=fy|0;if(x0<0||y0<0||x0>=w-1||y0>=h-1)continue;
    const tx=fx-x0,ty=fy-y0,p=(y0*w+x0)*4,a00=(1-tx)*(1-ty),a10=tx*(1-ty),a01=(1-tx)*ty,a11=tx*ty,q=p+w*4;const al=A[p+3]*a00+A[p+7]*a10+A[q+3]*a01+A[q+7]*a11;if(al<1)continue;
    const mixc=i=>(A[p+i]*A[p+3]*a00+A[p+4+i]*A[p+7]*a10+A[q+i]*A[q+3]*a01+A[q+4+i]*A[q+7]*a11)/al;let R=mixc(0),G=mixc(1),B=mixc(2);
    const L=(R*.3+G*.59+B*.11)/255,gi=((v*2.1+oy*3|0)&255)*NS+((u*2.1+ox*5|0)&255),gn=N.grain[gi]-.5;
    let e=gn*(L<.75?.34:.12)*gr;                                                     /* grain of the wash */
    if(dry&&L<.42){const s=N.grain[(((v*3.1+u*1.7+ox)|0)&255)*NS+((u*.34-v*.19+oy|0)&255)],t=N.wash[ni];const z=(s*.6+t*.5)-(.655-(dry-1)*.05);if(z>0)e+=Math.min(.55,z*5.5)*dry}    /* flying white */
    if(e>0){R+=(246-R)*e;G+=(238-G)*e;B+=(222-B)*e}else{R*=1+e;G*=1+e;B*=1+e}
    const i=(y*w+x)*4;D[i]=R;D[i+1]=G;D[i+2]=B;D[i+3]=al}
  g.putImageData(out,0,0);return c;
}
/* contour written with a slanted brush: the same line laid three times, a little apart, so it swells and thins */
let LINEW=1;
function contour(g,path,w,col,a=.95){w*=LINEW;
  g.save();g.lineJoin=g.lineCap="round";g.strokeStyle=css(col,a);const q=w*.62;g.lineWidth=w*.42;for(const k of[-1,-.5,0,.5,1.1]){g.save();g.translate(k*q*.95,k*q*.5);g.stroke(path);g.restore()}g.restore();
}
/* one form: bare paper under it, a wash from light to dark, two or three wet strokes, a pooled edge, then the contour */
function form(g,r,path,m,o={}){
  const b=o.b||[24,18,104,112],ink=o.ink??3.4,acc=m.acc||GRN&&(m===MAT.leaf||m===MAT.jade)?1:m.own?0:undefined,t=[0,1,2].map(i=>tone(m[i],acc)),dk=lum(t[1])<.4;
  g.save();g.lineJoin=g.lineCap="round";
  if(o.glow){const q=tone(o.glow,1);g.save();g.shadowColor=css(q,.8);g.shadowBlur=(o.gb||14)*g.getTransform().a;g.fillStyle=css(q,.5);g.fill(path);g.restore()}
  g.fillStyle=css("#f5edda");g.fill(path,o.rule||"nonzero");
  g.save();g.clip(path,o.rule||"nonzero");
  const L=g.createLinearGradient(b[0],b[1],b[2],b[3]);L.addColorStop(0,css(mix(t[0],"#f8f1e0",dk?.1:.45)));L.addColorStop(.36,css(mix(t[0],t[1],.42)));L.addColorStop(.6,css(t[1]));L.addColorStop(1,css(mix(t[1],t[2],.72)));g.fillStyle=L;g.fill(path,o.rule||"nonzero");
  const n=Math.ceil((o.n??16)*.42),w=b[2]-b[0],h=b[3]-b[1],A=o.ang??-.9;
  for(let i=0;i<n;i++){const x=b[0]+r()*w,y=b[1]+r()*h,k=(x-b[0]+y-b[1])/(w+h),q=7+r()*16,a=A+(r()-.5)*.8;brush(g,r,x-Math.cos(a)*q,y-Math.sin(a)*q,x+Math.cos(a)*q,y+Math.sin(a)*q,3+r()*6,k<.42?mix(t[0],t[1],r()*.6):mix(t[1],t[2],.3+r()*.7),.34,(r()-.5)*6)}
  const e=o.edge??2.6;
  if(e){g.lineWidth=e*2.6;g.strokeStyle=css(t[2],.3);g.save();g.translate(-e*.4,-e*.5);g.stroke(path);g.restore();if(dk){g.lineWidth=e*.62;g.strokeStyle=css(mix(t[0],"#f5edda",.5),.6);g.translate(e*1.5,e*1.7);g.stroke(path)}}
  g.restore();
  if(ink)contour(g,path,ink*1.02+.5,o.inkc||INK,.95);
  g.restore();
}
const P2=d=>new Path2D(d);
const xf=(p,m)=>{const q=new Path2D();q.addPath(p,m);return q};
const rot=(p,deg,x=64,y=64)=>xf(p,new DOMMatrix().translate(x,y).rotate(deg).translate(-x,-y));
const at=(p,x,y,s=1,deg=0,sy)=>xf(p,new DOMMatrix().translate(x,y).rotate(deg).scale(s,sy??s).translate(-64,-64));
const circ=(x,y,r,ry)=>{const p=new Path2D();p.ellipse(x,y,r,ry||r,0,0,7);return p};
const ringP=(x,y,a,b)=>{const p=new Path2D();p.arc(x,y,a,0,7);p.closePath();p.moveTo(x+b,y);p.arc(x,y,b,0,7,true);p.closePath();return p};
const starP=(x,y,n,a,b,ph=0)=>{const p=new Path2D();for(let i=0;i<n*2;i++){const q=ph+i*Math.PI/n-Math.PI/2,e=i%2?b:a;p[i?"lineTo":"moveTo"](x+Math.cos(q)*e,y+Math.sin(q)*e)}p.closePath();return p};
const polyP=a=>{const p=new Path2D();a.forEach((q,i)=>p[i?"lineTo":"moveTo"](q[0],q[1]));p.closePath();return p};
/* a pool of thin wash */
function light(g,x,y,rad,c,a=1){const p=tone(c,1),q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,css(p,a*.34));q.addColorStop(.45,css(p,a*.2));q.addColorStop(.8,css(p,a*.09));q.addColorStop(1,css(p,0));g.save();g.globalCompositeOperation="multiply";g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2);g.restore()}
function line(g,pts,w,c,a=1){g.save();g.lineCap=g.lineJoin="round";g.lineWidth=w;g.strokeStyle=css(tone(c),a);g.stroke(typeof pts==="string"?P2(pts):pts);g.restore()}
/* tapered energy line: a loaded stroke in the colour of the school */
function streak(g,d,w,S,a=1){const p=typeof d==="string"?P2(d):d;line(g,p,w+3.4,INK,.92*a);g.save();g.lineCap="round";g.lineWidth=w*.9;g.strokeStyle=css(ACC?pig(ACC,.56):"#e9dfca",a);g.stroke(p);g.restore()}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};

/* ---- rice paper: one tile with cloudy tone, grain and long fibres, used for every sheet ---- */
let paperT=null;
function paperTile(){
  if(paperT)return paperT;const n=NS*2,c=cv(n),g=c.getContext("2d",{willReadFrequently:true}),d=g.createImageData(n,n),N=noise(),A=d.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=N.wash[(y>>1)*NS+(x>>1)],b=N.fine[(y&255)*NS+(x&255)],f=.5+(a-.5)*.62+(b-.5)*.16,i=(y*n+x)*4;A[i]=228+f*21;A[i+1]=217+f*24;A[i+2]=191+f*30;A[i+3]=255}
  g.putImageData(d,0,0);const r=NB.rng(88);g.lineCap="round";
  for(let i=0;i<230;i++){const x=r()*n,y=r()*n,a=r()*6.283,l=8+r()*34,b=(r()-.5)*22,k=r();g.strokeStyle=k<.45?"rgba(255,251,238,"+(.25+r()*.4)+")":"rgba(120,98,66,"+(.07+r()*.13)+")";g.lineWidth=.5+r()*.9;for(const ox of[-n,0,n])for(const oy of[-n,0,n]){const X=x+ox,Y=y+oy;if(X<-60||Y<-60||X>n+60||Y>n+60)continue;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*l*.5-Math.sin(a)*b,Y+Math.sin(a)*l*.5+Math.cos(a)*b,X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke()}}
  for(let i=0;i<60;i++){g.fillStyle="rgba(96,74,46,"+(.1+r()*.2)+")";g.fillRect(r()*n,r()*n,1+r(),1+r())}
  return paperT=c;
}
/* a stroke of a real brush: many hairs along one line, each runs out of ink at its own point. pts: [x,y,width] */
function spline(pts,m=10){const P=[],n=pts.length;for(let i=0;i<n-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)];for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t;P.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}P.push(pts[n-1]);return P}
function hairs(g,r,pts,col,o={}){
  const P=spline(pts,o.m||10),n=P.length,W=Math.max(...pts.map(p=>p[2])),N=Math.max(3,Math.round(W/(o.s||1.15))),dry=o.dry??.3,a=o.a??1,gap=o.gap??.05;g.save();g.lineCap="round";g.lineJoin="round";
  const M=[];for(let i=0;i<n;i++){const p=P[Math.max(0,i-1)],q=P[Math.min(n-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;M.push([-dy/l,dx/l])}
  for(let k=0;k<N;k++){const f=(k+.5)/N*2-1,edge=Math.abs(f),load=1-dry*Math.pow(r(),1.2)*(.55+edge*.7),st=r()*.035*(1+edge),j=(r()-.5)*.1;g.strokeStyle=css(r()<.12?mix(col,"#6a625a",.35):col,a*(.86+r()*.14));g.lineWidth=W/N*(1.25+r()*.75);let on=false;g.beginPath();
    for(let i=0;i<n;i++){const t=i/(n-1);if(t<st||t>load){on=false;continue}if(r()<gap*t*t*2.4){on=false;continue}const w=Math.max(.3,P[i][2])/2*(f+j),x=P[i][0]+M[i][0]*w,y=P[i][1]+M[i][1]*w;if(on)g.lineTo(x,y);else g.moveTo(x,y);on=true}g.stroke()}
  g.restore();
}

/* the paper behind an icon: a loose wash in the colour of the school, laid down in a different way for each one */
function ground(g,S,school,seed){
  const r=NB.rng(seed),pc=PIG[school]||S.p||"#5a5048",W=(a,L=.6)=>css(mix(pc,L>.5?"#efe6d2":INK,Math.abs(L-.5)*1.2),a);
  g.save();g.translate(-(seed%200),-((seed>>>7)%200));g.scale(.5,.5);g.fillStyle=g.createPattern(paperTile(),"repeat");g.fillRect(0,0,1200,1200);g.restore();
  g.save();g.globalCompositeOperation="multiply";
  /* the pool: a few overlapping blots with a darker rim */
  for(let i=0;i<3;i++){const x=64+(r()-.5)*30,y=66+(r()-.5)*26,q=40+r()*18,p=new Path2D(),f1=r()*6.283,f2=r()*6.283,f3=r()*6.283;for(let k=0;k<=72;k++){const a=k/72*6.283,d=q*(.88+.13*Math.sin(a*2+f1)+.08*Math.sin(a*5+f2)+.035*Math.sin(a*13+f3)+.02*Math.sin(a*29+f1)),X=x+Math.cos(a)*d*1.1,Y=y+Math.sin(a)*d;p[k?"lineTo":"moveTo"](X,Y)}p.closePath();const G=g.createRadialGradient(x,y,q*.2,x,y,q*1.1);G.addColorStop(0,W(school==="steel"?.12:.26,.6));G.addColorStop(.7,W(school==="steel"?.15:.36,.58));G.addColorStop(1,W(school==="steel"?.24:.5,.54));g.fillStyle=G;g.fill(p)}
  g.lineCap="round";const L=(d,w,a)=>{g.lineWidth=w;g.strokeStyle=W(school==="steel"?a:a*1.45,.52);g.stroke(typeof d==="string"?P2(d):d)};
  if(school==="ember"||school==="ownfire"){for(let i=0;i<13;i++){const x=6+r()*116,y=70+r()*60,h=30+r()*46;L("M"+x+" "+y+"q"+(r()-.5)*22+" "+-h*.5+" "+(r()-.5)*10+" "+-h,2+r()*5,.24)}}
  else if(school==="rime"){for(let i=0;i<6;i++){const y=22+i*19+r()*6;L("M-4 "+y+"q14 -9 28 0t28 0t28 0t28 0t28 0",1.6+r()*2,.3)}}
  else if(school==="radiant"){for(let i=0;i<14;i++){const a=i*.4488+r()*.12;L("M"+(64+Math.cos(a)*44)+" "+(62+Math.sin(a)*44)+"L"+(64+Math.cos(a)*78)+" "+(62+Math.sin(a)*78),2+r()*4,.3)}}
  else if(school==="hollow"){const p=new Path2D();for(let t=0;t<70;t++){const a=t*.17,d=14+t*.95;p[t?"lineTo":"moveTo"](64+Math.cos(a)*d,64+Math.sin(a)*d)}L(p,5,.24)}
  else if(school==="venom"){for(let i=0;i<14;i++){const x=r()*128,y=r()*128,q=3+r()*8;g.fillStyle=W(.2,.55);g.fill(circ(x,y,q));L(circ(x,y,q),1.2,.3)}}
  else if(school==="verdant"){for(let i=0;i<9;i++){const x=r()*128,y=(r()<.5?0:104)+r()*24,l=26+r()*22,a=-1.57+(r()-.5)*2.2,X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l,nx=-Math.sin(a)*5,ny=Math.cos(a)*5;g.fillStyle=W(.3,.55);g.fill(P2("M"+x+" "+y+"Q"+((x+X)/2+nx)+" "+((y+Y)/2+ny)+" "+X+" "+Y+"Q"+((x+X)/2-nx)+" "+((y+Y)/2-ny)+" "+x+" "+y+"Z"))}}
  else if(school==="gale"){for(let i=0;i<8;i++){const y=8+i*15+r()*8,x=r()*40-14;L("M"+x+" "+y+"q"+(30+r()*20)+" -12 "+(60+r()*40)+" -2",1.6+r()*3.4,.26)}}
  else if(school==="glass"){for(let i=0;i<9;i++){const x=r()*128,y=r()*128,q=()=>(r()-.5)*52;g.fillStyle=W(.16,.5);g.fill(P2("M"+x+" "+y+"l"+q()+" "+q()+"l"+q()+" "+q()+"z"))}}
  else if(school==="spirit"){for(let i=0;i<3;i++)L(circ(64,64,38+i*13),2.6-i*.4,.28)}
  else for(let i=0;i<9;i++){const x=r()*110-6,y=20+r()*100,l=18+r()*32;L("M"+x+" "+y+"l"+l+" "+-l*.75,1+r()*2.6,.22)}
  for(let i=0;i<7;i++){g.fillStyle=W(.4,.4);g.fill(circ(r()*128,r()*128,.6+r()*1.7))}
  g.restore();
}
function finishIcon(g,S,seed){const q=g.createRadialGradient(60,56,52,64,64,96);q.addColorStop(0,"rgba(120,98,66,0)");q.addColorStop(1,"rgba(110,84,50,.34)");g.fillStyle=q;g.fillRect(0,0,128,128)}
/* ================================================================ icons
   GL[glyph](put,g,S,r): put(path,material,options) paints one form in a 128 box, lit from the top left */
const flameP=(x,y,s=1,d=0)=>at(P2("M64 14C70 34 96 48 95 80C94 102 80 114 64 114C47 114 33 101 33 81C33 66 42 58 45 44C51 50 54 56 55 62C62 50 66 34 64 14Z"),x,y,s,d);
const dropP=(x,y,s=1,d=0)=>at(P2("M64 20C74 42 94 58 94 80C94 98 81 110 64 110C47 110 34 98 34 80C34 58 54 42 64 20Z"),x,y,s,d);
const bladeP=(x,y,s=1,d=0)=>at(P2("M64 8C70 18 73 26 73 36L72 88L56 88L55 36C55 26 58 18 64 8Z"),x,y,s,d);
const GL={
 sword(p,g,S){const d=40;p(rot(P2("M64 4C71 14 74 22 74 32L73 84L55 84L54 32C54 22 57 14 64 4Z"),d),"steel",{b:[60,10,112,80]});line(g,rot(P2("M64 18L64 80"),d),3.4,"#5b646e",.8);line(g,rot(P2("M61 20L61 78"),d),1.4,"#ffffff",.9);
   p(rot(P2("M36 82C44 90 54 86 64 86C74 86 84 90 92 82C94 92 84 98 74 96L54 96C44 98 34 92 36 82Z"),d),"bronze");p(rot(P2("M59 96L69 96L68 114L60 114Z"),d),"leather",{n:6});p(rot(circ(64,118,7),d),"brass",{n:4})},
 twinblade(p,g,S){for(const d of[-42,42]){p(rot(P2("M64 6C74 24 77 44 70 82L57 82C61 56 60 28 64 6Z"),d),"steel",{b:[30,10,100,86]});line(g,rot(P2("M66 22C70 42 69 60 65 78"),d),1.6,"#ffffff",.85);p(rot(P2("M50 82L78 80L77 89L51 91Z"),d),"brass",{n:5});p(rot(P2("M60 90L68 90L67 112L61 112Z"),d),"leather",{n:5})}},
 hammer(p,g,S){p(rot(P2("M59 40L69 40L70 120L58 120Z"),38),"wood");p(rot(P2("M26 20L40 14L88 14L102 22L102 48L88 56L40 56L26 48Z"),38),"iron",{b:[30,10,116,80]});p(rot(P2("M54 12L74 12L74 58L54 58Z"),38),"bronze",{n:8});for(const y of[22,48])p(rot(circ(64,y,3.4),38),"brass",{n:0,ink:1.5});line(g,rot(P2("M32 24L50 20"),38),2.4,"#ffffff",.7);line(g,rot(P2("M57 98L71 94M57 106L71 102"),38),3.4,"#e8c88a",.9)},
 anchor(p,g,S){p(ringP(64,22,13,6),"iron",{rule:"evenodd",n:6});p(P2("M59 32L69 32L71 88L57 88Z"),"iron");p(P2("M40 40L88 36L89 45L41 49Z"),"wood",{n:7});
   p(P2("M64 116C40 114 24 98 20 74L10 82L16 56L38 70L29 74C34 90 46 100 58 100L58 84L70 84L70 100C84 98 94 88 99 72L89 70L108 52L118 78L108 74C104 98 88 114 64 116Z"),"iron");line(g,"M24 78C30 96 44 106 60 108",2.2,"#ffffff",.55);line(g,"M70 24C92 20 104 32 122 20",4.4,"#c49f5e",1);line(g,"M74 22C92 20 104 31 118 21",1.4,"#fff0c0",.7)},
 shield(p,g,S){p(P2("M64 10C80 19 97 22 110 22C112 62 100 98 64 120C28 98 16 62 18 22C31 22 48 19 64 10Z"),"bronze",{n:26});p(P2("M64 25C76 31 88 34 98 34C98 64 89 90 64 106C39 90 30 64 30 34C40 34 52 31 64 25Z"),"cloth",{n:22,ink:2.4});p(P2("M58 32L70 32L70 100L64 104L58 100Z"),"brass",{n:7,ink:2});p(P2("M33 54L95 54L93 66L35 66Z"),"brass",{n:7,ink:2});p(circ(64,60,12),"gold",{n:6,ink:2.4});for(const q of[[24,30],[104,30],[34,84],[94,84]])p(circ(q[0],q[1],3.4),"brass",{n:0,ink:1.4})},
 bow(p,g,S){line(g,"M36 14L92 104",2.2,"#fff7de",.95);p(P2("M34 8C78 4 116 40 104 108L98 116L92 108C98 56 74 26 40 20Z"),"wood",{n:22});line(g,"M44 13C78 14 104 44 100 96",2,"#ffe0ae",.7);p(P2("M80 34L98 52L90 58L74 42Z"),"rope",{n:6});p(at(P2("M61 10L67 10L67 112L61 112Z"),58,68,.92,-122),"bone",{n:6,ink:2.4});p(at(P2("M64 44L82 74L64 66L46 74Z"),101,42,.62,57),"steel",{n:5});p(at(P2("M64 44L78 56L78 84L64 74L50 84L50 56Z"),18,94,.5,57),"red",{n:5})},
 arrow(p,g,S){const d=45;streak(g,"M16 122L46 90",5,S,.7);p(rot(P2("M61 30L67 30L67 108L61 108Z"),d),"wood",{n:8});p(rot(P2("M64 2L82 40L64 32L46 40Z"),d),"steel",{b:[84,16,112,50]});line(g,rot(P2("M64 8L64 31"),d),1.6,"#ffffff",.8);p(rot(P2("M61 88L46 98L46 120L61 110Z"),d),"cloth",{n:7});p(rot(P2("M67 88L82 98L82 120L67 110Z"),d),"cloth",{n:7});line(g,rot(P2("M58 42L70 45M58 47L70 50"),d),2.6,"#f1dca6",.9)},
 trap(p,g,S){p(P2("M10 78C22 44 106 44 118 78L108 82C94 62 34 62 20 82Z"),"iron",{n:16});for(let i=0;i<6;i++){const x=22+i*17,y=62-Math.sin((i+.5)/6*3.14)*12;p(P2("M"+(x-6)+" "+(y+8)+"L"+(x+1)+" "+(y-15)+"L"+(x+8)+" "+(y+7)+"Z"),"steel",{n:3,ink:2.4})}
   p(P2("M10 82C20 118 108 118 118 82L108 80C94 98 34 98 20 80Z"),"iron",{n:16});for(let i=0;i<5;i++){const x=28+i*17,y=97+Math.sin((i+.5)/5*3.14)*3;p(P2("M"+(x-6)+" "+y+"L"+(x+1)+" "+(y-20)+"L"+(x+8)+" "+y+"Z"),"steel",{n:3,ink:2.4})}p(circ(64,82,11,8),"brass",{n:5});p(circ(12,80,6),"brass",{n:2});p(circ(116,80,6),"brass",{n:2})},
 orb(p,g,S){light(g,64,62,62,S.c,.8);p(circ(64,62,35),"glow",{n:26,b:[36,30,98,102]});g.save();g.clip(circ(64,62,35));for(let i=0;i<5;i++)line(g,"M"+(24+i*7)+" "+(88-i*9)+"q24 -30 48 -8t34 -16",3.4-i*.4,i%2?S.d:"#ffffff",i%2?.5:.38);g.restore();p(circ(51,46,10,6),"cream",{n:0,ink:0,edge:0});p(P2("M30 92C42 112 86 112 98 92L104 104C86 124 42 124 24 104Z"),"bronze",{n:10})},
 bolt(p,g,S){light(g,60,64,58,S.c,.7);p(P2("M80 4L30 70L57 72L36 124L98 50L69 50L98 6Z"),"glow",{n:20,glow:S.c,gb:10});line(g,"M80 12L44 63L69 64L52 104",3.4,"#ffffff",.9)},
 flame(p,g,S){light(g,64,76,60,S.c,.75);p(P2("M66 4C72 28 104 44 104 80C104 106 86 122 64 122C40 122 24 105 24 82C24 64 36 54 38 34C47 42 52 50 54 60C62 46 68 28 66 4Z"),"glow",{n:26,glow:S.d});p(P2("M66 46C68 62 86 70 86 90C86 106 76 115 64 115C51 115 41 106 41 92C41 80 49 74 52 64C57 70 59 74 60 80C64 70 67 60 66 46Z"),["#fffef0",lite(S.c,.6),S.c],{n:12,ink:0});p(P2("M65 82C67 90 75 94 75 102C75 110 70 114 64 114C57 114 53 109 53 103C53 97 60 92 65 82Z"),["#ffffff","#fffbe0",lite(S.c,.8)],{n:4,ink:0,edge:0})},
 shard(p,g,S){light(g,64,60,56,S.c,.6);const f=[["M66 4L88 34L82 104L64 122L62 50Z",1],["M66 4L46 32L44 96L64 122L62 50Z",0]];for(const[q,k]of f)p(P2(q),k?[S.c,mix(S.c,S.d,.6),dark(S.d,.3)]:["#ffffff",lite(S.c,.35),S.c],{n:10});p(P2("M34 48L44 66L40 104L28 112L22 72Z"),"glow",{n:8});p(P2("M96 56L106 74L104 108L92 114L86 84Z"),"deep",{n:8});line(g,"M56 34L53 84",2.6,"#ffffff",.9)},
 lens(p,g,S){p(rot(P2("M58 92L70 92L72 126L56 126Z"),-42,64,56),"wood",{n:8});p(ringP(64,54,41,31),"brass",{rule:"evenodd",n:18});g.save();g.clip(circ(64,54,31));light(g,64,54,60,S.c,.9);for(let i=0;i<4;i++)line(g,"M"+(30+i*15)+" 90L"+(56+i*15)+" 18",7-i,["#ffffff",S.c,"#a8f0f2",S.d][i],.32);g.restore();line(g,"M42 48C45 38 53 32 62 31",4.4,"#ffffff",.95);p(starP(74,64,4,13,3.4),["#fff",lite(S.c,.7),S.c],{n:0,ink:0,edge:0,glow:S.c});for(const a of[0,1.57,3.14,4.71])p(circ(64+Math.cos(a)*36,54+Math.sin(a)*36,3),"bronze",{n:0,ink:1.4})},
 nova(p,g,S){light(g,64,64,66,S.c,1);p(starP(64,64,12,58,25,.13),"deep",{n:16});p(starP(64,64,12,50,21),"glow",{n:22,glow:S.c});p(circ(64,64,17),["#ffffff","#fffdf0",lite(S.c,.5)],{n:5,ink:0,edge:0,glow:S.c});line(g,ringP(64,64,40,0),2.4,"#ffffff",.5)},
 star(p,g,S){light(g,64,64,60,S.c,.8);p(starP(64,66,5,56,24),"gold",{n:24,glow:S.c});for(let i=0;i<5;i++){const a=i*1.2566-1.5708;line(g,"M64 66L"+(64+Math.cos(a)*50)+" "+(66+Math.sin(a)*50),1.8,"#fffbe0",.65)}p(circ(64,66,8),"cream",{n:2,ink:0})},
 sun(p,g,S){light(g,64,64,66,S.c,.9);for(let i=0;i<12;i++)p(at(P2(i%2?"M58 8L64 -8L70 8Z":"M55 10Q64 -4 60 -22Q74 -8 73 10Z"),64+Math.sin(i*.5236)*0,64,1,i*30),"glow",{n:3,ink:2.4,b:[30,20,100,110]});
   for(let i=0;i<12;i++){const a=i*.5236;p(polyP([[64+Math.cos(a-.15)*33,64+Math.sin(a-.15)*33],[64+Math.cos(a+(i%2?0:.09))*(i%2?46:58),64+Math.sin(a+(i%2?0:.09))*(i%2?46:58)],[64+Math.cos(a+.15)*33,64+Math.sin(a+.15)*33]]),"gold",{n:2,ink:2.6})}
   p(circ(64,64,30),"gold",{n:20});line(g,"M49 60q5 -6 10 0M69 60q5 -6 10 0",3,"#7a3a10",.9);line(g,"M52 73Q64 83 76 73",3,"#7a3a10",.9);line(g,"M64 60L62 69L66 70",2,"#9a5518",.7)},
 moon(p,g,S){light(g,58,60,60,S.c,.6);p(P2("M80 12C52 12 26 34 26 66C26 98 50 118 80 118C92 118 102 114 108 108C84 106 64 90 64 64C64 40 80 24 100 20C94 14 88 12 80 12Z"),"cream",{n:26});for(const q of[[44,60,5],[52,84,7],[56,38,4]])p(circ(...q),"bone",{n:0,ink:0});p(starP(92,56,4,15,3.6),"glow",{n:0,ink:1.6,glow:S.c});p(starP(108,80,4,8,2),"glow",{n:0,ink:1})},
 eye(p,g,S){light(g,64,64,58,S.c,.6);p(P2("M6 66C28 32 100 32 122 66C100 98 28 98 6 66Z"),"cream",{n:16});g.save();g.clip(P2("M6 66C28 32 100 32 122 66C100 98 28 98 6 66Z"));p(circ(64,64,25),"glow",{n:14});for(let i=0;i<20;i++){const a=i*.314;line(g,"M"+(64+Math.cos(a)*11)+" "+(64+Math.sin(a)*11)+"L"+(64+Math.cos(a)*23)+" "+(64+Math.sin(a)*23),1.4,i%2?S.d:"#ffffff",.55)}p(circ(64,64,11),"ink",{n:3,ink:0});g.fillStyle="rgba(20,8,20,.4)";g.fillRect(0,28,128,16);g.restore();p(circ(55,54,6),["#fff","#fff","#eee"],{n:0,ink:0,edge:0});p(P2("M2 62C26 18 102 18 126 62C100 36 28 36 2 62Z"),"deep",{n:10});for(let i=0;i<5;i++)line(g,"M"+(30+i*17)+" "+(30-Math.sin((i+.5)/5*3.14)*7)+"l"+((i-2)*3)+" -11",4,"#1a0f16",.95)},
 hand(p,g,S){light(g,64,40,46,S.c,.7);p(P2("M36 118L32 82L16 60C12 52 22 46 28 54L40 68L38 26C38 16 50 16 51 26L54 58L57 16C58 6 70 6 70 16L70 58L77 22C79 12 90 14 89 25L84 64L94 46C99 38 109 43 105 52L93 92L88 118Z"),"skin",{n:24});line(g,"M54 60L55 76M70 60L70 76M84 66L81 78",2.4,"#8a4f2c",.7);p(P2("M34 104L92 104L90 124L36 124Z"),"cloth",{n:9});p(starP(64,82,4,14,4),"glow",{n:0,ink:0,glow:S.c})},
 fist(p,g,S){light(g,64,50,58,S.c,.6);p(P2("M30 46C30 34 42 32 46 38C48 28 62 28 64 36C68 28 80 30 82 38C88 32 100 36 99 48L98 78C96 92 86 98 84 122L40 122C38 104 24 94 24 76C24 66 24 54 30 46Z"),"skin",{n:24});line(g,"M46 40L48 62M64 38L65 62M82 40L81 62",3,"#7d4526",.9);p(P2("M28 68C44 60 62 62 74 70C82 76 78 86 68 84L44 82C32 82 24 76 28 68Z"),"skin",{n:9,ink:2.6});p(P2("M36 98L88 98L87 108L37 108Z"),"rope",{n:7,ink:2.4});p(P2("M37 111L87 111L87 121L38 121Z"),"rope",{n:7,ink:2.4});for(const a of[-2.4,-1.95,-1.5,-1.05,-.6])streak(g,"M"+(64+Math.cos(a)*48)+" "+(60+Math.sin(a)*42)+"L"+(64+Math.cos(a)*62)+" "+(60+Math.sin(a)*56),4,S,.9)},
 foot(p,g,S){p(P2("M44 8L80 8C78 34 78 50 84 66C94 76 112 80 116 92C118 104 112 108 104 108L42 108C32 108 32 96 36 84C44 60 44 34 44 8Z"),"leather",{n:26});p(P2("M34 100L116 100L114 114L36 114Z"),"coal",{n:7});p(P2("M40 8L84 8L82 24L42 24Z"),"cloth",{n:8});line(g,"M50 44L72 40M50 54L73 50M51 64L76 60",3.6,"#f2d59a",.9);streak(g,"M6 60L28 58",4,S);streak(g,"M2 78L26 76",5,S);streak(g,"M8 96L26 94",4,S)},
 palm(p,g,S){light(g,64,62,64,S.c,1);for(const q of[46,56])line(g,ringP(64,64,q,0),2.6,S.c,.6,"lighter");p(P2("M44 114L40 84L24 68C20 60 30 54 36 62L46 70L44 30C44 21 55 21 56 30L58 60L60 20C61 11 71 11 71 20L71 60L77 28C79 19 89 21 88 31L83 66L90 56C95 49 104 54 100 62L90 90L86 114Z"),"glow",{n:20,glow:S.c});p(circ(65,82,11),["#fff","#fff",lite(S.c,.7)],{n:0,ink:0,edge:0,glow:S.c})},
 skull(p,g,S){light(g,64,60,58,S.c,.5);p(P2("M64 10C94 10 110 32 108 60C107 74 98 80 94 88L92 106L82 102L78 114L68 106L60 114L52 105L42 110L38 90C28 82 20 74 20 58C20 32 36 10 64 10Z"),"bone",{n:28});p(P2("M32 58C34 48 52 48 56 60C54 74 36 78 32 58Z"),"coal",{n:3,ink:2});p(P2("M72 60C76 48 94 48 96 58C94 76 76 74 72 60Z"),"coal",{n:3,ink:2});for(const x of[45,84])p(circ(x,61,4.4),"glow",{n:0,ink:0,edge:0,glow:S.c});p(P2("M64 72L71 86L58 86Z"),"coal",{n:0,ink:1.4});line(g,"M50 96L51 104M62 98L62 106M74 97L74 105",2.6,"#4b3724",.9);line(g,"M74 14L68 26L76 34L70 44",2,"#5a452e",.8)},
 chain(p,g,S){const l=(x,y,d)=>p(at(ringL,x,y,1,d),"iron",{rule:"evenodd",n:9});const ringL=P2("M64 36C78 36 82 46 82 64C82 82 78 92 64 92C50 92 46 82 46 64C46 46 50 36 64 36ZM64 48C57 48 57 54 57 64C57 74 57 80 64 80C71 80 71 74 71 64C71 54 71 48 64 48Z");l(28,28,-45);l(100,100,-45);l(64,64,-45);p(at(P2("M58 40L70 40L70 88L58 88Z"),46,46,.62,-45),"steel",{n:4});p(at(P2("M58 40L70 40L70 88L58 88Z"),82,82,.62,-45),"steel",{n:4});light(g,64,64,40,S.c,.45);streak(g,"M50 78L42 88",3,S,.8);streak(g,"M80 50L90 42",3,S,.8)},
 drop(p,g,S){light(g,64,76,52,S.c,.5);p(P2("M66 6C78 34 104 54 104 82C104 106 86 122 64 122C42 122 24 106 24 82C24 56 52 36 66 6Z"),"glow",{n:28});line(g,"M40 74C36 92 46 106 58 110",5.4,"#ffffff",.75);p(circ(78,62,5,8),"cream",{n:0,ink:0,edge:0});p(dropP(108,28,.24),"glow",{n:0,ink:1.6});p(dropP(18,38,.18),"glow",{n:0,ink:1.4})},
 heart(p,g,S){light(g,64,62,60,S.c,.6);p(P2("M64 116C34 94 12 74 14 46C16 20 48 12 64 38C80 12 112 20 114 46C116 74 94 94 64 116Z"),"red",{n:32,glow:S.c});line(g,"M28 54C26 40 34 30 44 30",5.4,"#ffe8dc",.9);p(P2("M58 50L70 50L70 62L82 62L82 74L70 74L70 88L58 88L58 74L46 74L46 62L58 62Z"),"cream",{n:7,ink:2.6})},
 wing(p,g,S){const f=(x,y,s,d,m)=>p(at(P2("M64 18C78 40 80 80 66 114C54 90 48 48 64 18Z"),x,y,s,d),m,{n:9,b:[24,14,104,108]});f(88,84,.66,34,"glow");f(80,76,.82,48,"cream");f(70,66,.98,62,"glow");f(62,54,1.06,76,"cream");f(56,40,1.06,92,"glow");p(P2("M100 118C112 84 108 44 84 22C100 24 122 46 122 82C122 100 116 114 108 122Z"),"bronze",{n:12});p(circ(106,112,7),"brass",{n:3})},
 dagger(p,g,S){const d=-140;p(rot(P2("M66 6C88 20 92 52 74 82L56 80C70 56 70 30 66 6Z"),d,64,60),"steel",{b:[20,30,90,116]});line(g,rot(P2("M72 18C80 36 78 58 68 76"),d,64,60),1.8,"#fff",.9);p(rot(P2("M46 78L84 82L82 92L44 88Z"),d,64,60),"brass",{n:7});p(rot(P2("M58 90L69 91L66 116L56 115Z"),d,64,60),"cloth",{n:7});p(rot(ringP(61,121,8,3.6),d,64,60),"brass",{rule:"evenodd",n:3});for(const q of[[34,100,.16],[26,116,.11]])p(dropP(...q),"glow",{n:0,ink:1.4})},
 cloak(p,g,S){p(P2("M64 8C84 8 92 24 92 40C104 54 114 88 116 118C100 110 92 122 80 114C70 124 58 124 48 114C36 122 28 110 12 118C14 88 24 54 36 40C36 24 44 8 64 8Z"),"cloth",{n:34});p(P2("M64 20C76 20 82 30 82 44C80 58 72 64 64 66C56 64 48 58 46 44C46 30 52 20 64 20Z"),"coal",{n:4,ink:2});for(const x of[55,73])p(circ(x,44,3.6,2.6),"glow",{n:0,ink:0,edge:0,glow:S.c});p(circ(64,72,6),"brass",{n:2});line(g,"M50 76C44 92 42 104 42 112M78 76C84 92 86 104 86 112M64 82L64 114",2.4,"#0f0a12",.5)},
 smoke(p,g,S){for(const q of[[92,88,24],[36,90,26],[64,98,26],[46,60,24],[82,58,26],[64,34,21]]){p(circ(...q),[lite(S.c,.6),mix(S.c,S.d,.55),dark(S.d,.4)],{n:12,ink:2.6,b:[q[0]-q[2],q[1]-q[2],q[0]+q[2],q[1]+q[2]]});line(g,"M"+(q[0]-q[2]*.55)+" "+q[1]+"a"+q[2]*.55+" "+q[2]*.55+" 0 1 1 "+q[2]*.9+" "+q[2]*.3,2.6,"#ffffff",.3)}},
 vial(p,g,S){light(g,64,80,50,S.c,.6);p(P2("M52 32L76 32L76 54C94 62 104 76 104 92C104 112 88 122 64 122C40 122 24 112 24 92C24 76 34 62 52 54Z"),"glass",{n:10});p(P2("M31 82C44 74 52 90 66 82C78 75 88 84 98 80C104 102 88 116 64 116C40 116 26 102 31 82Z"),"glow",{n:18,ink:1.4});for(const q of[[50,98,5],[72,102,4],[62,90,3],[82,92,3.4]])line(g,circ(...q),1.6,"#ffffff",.75);line(g,"M38 74C34 82 32 90 34 98",4.4,"#ffffff",.85);p(P2("M48 26L80 26L80 38L48 38Z"),"brass",{n:5});p(P2("M54 8L74 8L72 27L56 27Z"),"wood",{n:6})},
 book(p,g,S){p(P2("M14 34C30 24 50 26 64 38C78 26 98 24 114 34L114 104C98 94 78 96 64 108C50 96 30 94 14 104Z"),"leather",{n:20});p(P2("M20 28C36 20 52 22 64 34L64 98C52 88 36 86 20 94Z"),"cream",{n:14});p(P2("M108 28C92 20 76 22 64 34L64 98C76 88 92 86 108 94Z"),"bone",{n:14});for(let i=0;i<5;i++)line(g,"M28 "+(42+i*9)+"q14 -5 28 5",2,"#6a4a34",.65);light(g,86,58,30,S.c,.9);p(starP(86,58,4,17,5),"glow",{n:0,ink:1.8,glow:S.c});line(g,circ(86,58,20),2,S.d,.8);p(P2("M60 96L68 96L69 122L64 116L59 122Z"),"red",{n:4,ink:2.2})},
 hourglass(p,g,S){light(g,64,64,54,S.c,.5);p(P2("M34 20L94 20C94 44 74 54 70 64C74 74 94 84 94 108L34 108C34 84 54 74 58 64C54 54 34 44 34 20Z"),"glass",{n:12});p(P2("M43 36L85 36C82 48 70 54 66 62L62 62C58 54 46 48 43 36Z"),"gold",{n:7,ink:1.2});p(P2("M42 104C44 92 58 84 64 82C70 84 84 92 86 104Z"),"gold",{n:7,ink:1.2});line(g,"M64 62L64 84",2.4,"#ffe9a0",1);line(g,"M42 28C44 40 50 48 56 54",3.4,"#ffffff",.8);p(P2("M26 10L102 10L102 23L26 23Z"),"bronze",{n:8});p(P2("M26 105L102 105L102 118L26 118Z"),"bronze",{n:8});p(P2("M28 22L34 22L34 106L28 106Z"),"brass",{n:4,ink:2});p(P2("M94 22L100 22L100 106L94 106Z"),"brass",{n:4,ink:2})},
 beast(p,g,S){light(g,64,70,56,S.c,.45);p(P2("M20 6L44 30C56 24 72 24 84 30L108 6C116 28 112 46 106 58L108 76L84 92L74 112L54 112L44 92L20 76L22 58C16 46 12 28 20 6Z"),"leather",{n:34});p(P2("M26 18L40 34L28 46Z"),"cloth",{n:3,ink:1.4});p(P2("M102 18L88 34L100 46Z"),"cloth",{n:3,ink:1.4});p(P2("M52 74L76 74L74 104L64 112L54 104Z"),"bone",{n:9,ink:1.6});p(P2("M54 72L74 72L68 84L60 84Z"),"coal",{n:3,ink:1.6});for(const s of[-1,1]){p(P2("M"+(64+s*12)+" 60L"+(64+s*34)+" 48L"+(64+s*28)+" 66Z"),"glow",{n:0,ink:2,glow:S.c});p(P2("M"+(64+s*4)+" 98L"+(64+s*9)+" 98L"+(64+s*8)+" 109Z"),"cream",{n:0,ink:1.4})}line(g,"M64 26L64 60M50 32L54 56M78 32L74 56",2.4,"#e3a873",.6)},
 mask(p,g,S){light(g,64,60,56,S.c,.5);p(P2("M20 26C44 10 84 10 108 26C112 62 100 98 64 120C28 98 16 62 20 26Z"),"cream",{n:28});p(P2("M30 54C38 44 52 46 57 58C48 66 36 66 30 54Z"),"ink",{n:2,ink:1.6});p(P2("M98 54C90 44 76 46 71 58C80 66 92 66 98 54Z"),"ink",{n:2,ink:1.6});for(const x of[44,84])p(circ(x,56,3.2),"glow",{n:0,ink:0,edge:0,glow:S.c});p(P2("M46 86C56 92 74 92 84 84C78 100 54 102 46 86Z"),"ink",{n:0,ink:1.4});line(g,"M64 56L60 76L67 77",2.4,"#8f7550",.8);line(g,"M86 18L78 34L88 44",2.2,"#6d5a40",.85);line(g,"M42 68L40 86",4,S.c,.9);line(g,"M22 34L6 26M106 34L122 26",4,"#b83c37",.95)},
 spiral(p,g,S){light(g,64,64,62,S.c,.7);const q=new Path2D();for(let i=0;i<78;i++){const a=i*.176,d=3+i*.66;q[i?"lineTo":"moveTo"](64+Math.cos(a)*d,64+Math.sin(a)*d)}line(g,q,15,"#150a14",.9);line(g,q,10,S.d,1);line(g,q,7,S.c,1);line(g,q,2.4,"#ffffff",.85);p(circ(64,64,6),"cream",{n:0,ink:0,edge:0,glow:S.c})},
 wave(p,g,S){p(P2("M4 112C10 60 40 20 84 18C108 18 122 34 120 54C112 42 98 40 90 50C80 62 88 84 124 92L124 124L4 124Z"),"glow",{n:32});p(P2("M12 124C20 84 46 54 72 48C64 66 66 96 104 124Z"),"deep",{n:18,ink:1.6});line(g,"M20 92C30 58 54 34 82 28",4.4,"#ffffff",.8);line(g,"M34 110C40 86 52 72 66 64",3,lite(S.c,.6),.7);for(const q of[[112,24,5],[122,36,3.6],[102,12,3.6],[96,30,3]])p(circ(...q),"cream",{n:0,ink:1.4})},
 beam(p,g,S){light(g,100,24,50,S.c,.9);const q="M16 116L104 22";line(g,q,34,S.d,.7);line(g,q,25,S.c,.9);line(g,q,14,lite(S.c,.6),1);line(g,q,6,"#ffffff",1);p(starP(100,26,8,27,9,.2),"glow",{n:4,ink:0,glow:S.c});p(circ(100,26,9),"cream",{n:0,ink:0,edge:0});streak(g,"M12 84L48 48",3,S,.8);streak(g,"M44 118L78 84",3,S,.8)},
 crown(p,g,S){light(g,64,56,56,S.c,.5);p(P2("M14 40L38 62L48 20L64 54L82 16L90 62L114 38L104 98L24 98Z"),"gold",{n:26});p(P2("M22 92L106 92L104 110L24 110Z"),"brass",{n:9});p(circ(64,101,6),"red",{n:0,ink:1.8});for(const x of[40,88])p(circ(x,101,4.4),"glow",{n:0,ink:1.6});for(const q of[[14,38,5],[48,18,5.4],[82,14,5.4],[114,36,5]])p(circ(...q),"cream",{n:0,ink:2});line(g,"M52 34L44 78",3,"#fffbe0",.75)},
 roots(p,g,S){p(P2("M54 -4L78 -4C74 20 82 32 98 44C114 56 116 84 124 104C108 96 102 78 90 68C90 88 100 104 94 126C82 112 82 92 74 78C70 96 72 112 60 128C56 110 58 94 56 78C48 92 42 108 26 120C28 100 40 86 42 68C30 78 22 94 6 98C14 80 18 60 34 46C50 34 54 18 54 -4Z"),"wood",{n:38});line(g,"M62 6C62 30 52 42 42 54M70 8C70 30 80 42 92 54M64 40C64 60 66 80 62 104",2.4,"#ffd9a4",.55);for(const q of[[20,62,.2,-40],[104,48,.22,50],[30,104,.18,10]])p(at(P2("M64 10C96 30 100 80 64 116C28 80 32 30 64 10Z"),...q),"glow",{n:0,ink:2})},
 tear(p,g,S){light(g,64,70,56,S.c,.55);p(P2("M12 38C32 16 76 14 100 36C80 54 32 56 12 38Z"),"cream",{n:9});p(circ(58,36,11),"glow",{n:4,ink:1.6});p(circ(58,36,4.6),"ink",{n:0,ink:0,edge:0});p(P2("M8 36C30 8 80 6 106 36C80 22 34 24 8 36Z"),"deep",{n:6});p(dropP(66,86,.72),"glow",{n:14,glow:S.d});line(g,"M54 88C52 96 56 104 62 108",3.6,"#ffffff",.8);p(dropP(94,66,.26),"glow",{n:0,ink:1.6})},
 rune(p,g,S){p(P2("M34 12L88 8L108 40L104 98L78 120L36 116L18 84L20 38Z"),"stone",{n:34});light(g,64,64,46,S.c,.8);const q="M64 28L64 100M40 46C40 74 88 74 88 46M46 92L82 92M56 34L72 34";line(g,q,11,"#0d0a10",.85);line(g,q,6.4,S.c,1);line(g,q,2.4,"#ffffff",.95);line(g,"M28 42L38 22L84 18",2.4,"#ffffff",.45)},
 rope(p,g,S){const L=(q,w)=>{line(g,q,w+7,"#1c100c",.95);line(g,q,w,"#a87f42",1);line(g,q,w*.55,"#d9b670",1)};const A="M20 -4C24 40 96 30 96 62C96 90 40 92 36 64C32 38 100 40 108 132",B="M36 64C40 92 96 90 96 62";L(A,14);L(B,14);const pts=[];const sv=document.createElementNS("http://www.w3.org/2000/svg","path");sv.setAttribute("d",A);const n=sv.getTotalLength();for(let i=6;i<n;i+=9){const a=sv.getPointAtLength(i),b=sv.getPointAtLength(Math.min(n,i+2)),t=Math.atan2(b.y-a.y,b.x-a.x)+.8;pts.push("M"+(a.x-Math.cos(t)*8)+" "+(a.y-Math.sin(t)*8)+"L"+(a.x+Math.cos(t)*8)+" "+(a.y+Math.sin(t)*8))}line(g,pts.join(""),2.2,"#5b3c1a",.85);line(g,"M26 14C40 34 88 34 92 56",1.8,"#fff3cf",.6);light(g,66,62,34,S.c,.4)},
 beads(p,g,S){line(g,circ(64,58,42),4,"#4a2a16",1);for(let i=0;i<11;i++){const a=i*.571-1.0,x=64+Math.cos(a)*42,y=58+Math.sin(a)*42;p(circ(x,y,11.4),i%4===2?"glow":"wood",{n:5,b:[x-11,y-11,x+11,y+11]});line(g,"M"+(x-6)+" "+(y-3)+"q2 -5 7 -5",2,"#ffffff",.7)}p(circ(64,104,9),"brass",{n:3});for(let i=-2;i<3;i++)line(g,"M"+(64+i*3)+" 112L"+(64+i*6)+" 128",3,i%2?"#b83c37":"#e8a070",1)},
 door(p,g,S){p(P2("M18 122L18 54C18 24 40 8 64 8C88 8 110 24 110 54L110 122Z"),"stone",{n:24});g.save();g.clip(P2("M32 122L32 56C32 34 46 22 64 22C82 22 96 34 96 56L96 122Z"));light(g,64,84,80,S.c,1);g.restore();p(P2("M32 122L32 56C32 34 46 22 60 22L60 122Z"),"wood",{n:16});p(P2("M32 62L60 58L60 68L32 72ZM32 96L60 94L60 104L32 106Z"),"iron",{n:6,ink:1.6});p(ringP(52,82,6,3),"brass",{rule:"evenodd",n:2,ink:1.6});p(P2("M60 24C82 24 96 36 96 56L96 122L60 122Z"),["#ffffff",lite(S.c,.35),S.c],{n:12,ink:1})},
 bag(p,g,S){p(P2("M46 38C20 54 10 82 18 102C26 122 102 122 110 102C118 82 108 54 82 38Z"),"leather",{n:30});p(P2("M40 14L54 22L64 12L74 22L88 14L82 38L46 38Z"),"leather",{n:9});p(P2("M42 34L86 34L88 45L40 45Z"),"rope",{n:7});line(g,"M50 52C40 66 36 82 38 98M78 52C88 66 92 82 90 98",2.8,"#2c160f",.55);p(P2("M50 66L78 66L78 92L50 92Z"),"cloth",{n:7,ink:2.4});line(g,"M54 70L74 88M74 70L54 88",2,"#fff0d0",.8);for(const q of[[96,30],[106,44]])p(circ(q[0],q[1],8),"gold",{n:2})},
 anvil(p,g,S){light(g,76,30,48,S.c,.6);p(P2("M6 42L36 38L114 38L114 56C96 60 86 66 84 78L88 92L104 98L104 114L28 114L28 98L46 92L48 78C44 64 20 62 6 42Z"),"iron",{n:30});line(g,"M16 44L110 42",3.4,"#ffffff",.7);p(P2("M58 26L104 22L105 34L59 38Z"),["#fff8d0","#ff9a3c","#a8301a"],{n:7,glow:"#ff8a3c"});for(const a of[-2.5,-2,-1.5,-1,-.6])streak(g,"M"+(80+Math.cos(a)*14)+" "+(24+Math.sin(a)*12)+"L"+(80+Math.cos(a)*30)+" "+(24+Math.sin(a)*24),2.6,S,.9)},
 leaf(p,g,S){light(g,64,60,56,S.c,.45);p(P2("M112 10C120 60 96 108 42 106C30 92 26 60 48 38C66 20 90 18 112 10Z"),"leaf",{n:32});line(g,"M104 20C82 46 58 76 14 122",5,"#1c4a2c",.95);line(g,"M104 20C82 46 58 76 14 122",2.2,"#eaffb0",.9);line(g,"M84 44L62 40M70 60L46 58M56 76L38 80M86 44L92 64M72 60L80 82M58 76L64 96",2.4,"#eaffb0",.6);p(dropP(92,96,.2),"cream",{n:0,ink:1.4})},
};
const NEUTRAL={c:"#d9c08a",d:"#5a3f2c"};
/* a canvas that lives in memory, so reading pixels back never waits for the graphics card */
const soft=(w,h)=>{const c=cv(w,h);c.getContext("2d",{willReadFrequently:true});return c};
const masters={},sized={},urls={};
const iconKey=i=>{if(!i)return"rune|";if(typeof i==="string")return i+"|";return(i.glyph||"rune")+"|"+(i.school||"")};
/* food keeps a thin natural tint, everything else is ink plus the colour of its school */
const NATURAL={peach:.8,lotus:.7,mushroom:.6,pepper:.8,ginseng:.65,tofu:.6,ginger:.65,honey:.75,coin:.45,gourd:.7,bowl:.5};
function master(k){
  if(masters[k])return masters[k];
  const[gn,sc]=k.split("|");
  /* "foe:<type>" is a small painted face (3q-faces2.js), every other name a form of GL; a name nobody has painted is written down */
  if(gn.startsWith("foe:")&&hasFoe(gn.slice(4)))return masters[k]=ffPaint(gn.slice(4),192);
  if(!GL[gn]&&!NB.icons.missed.includes(gn))NB.icons.missed.push(gn);
  const S=NB.SCHOOLS[sc]||NEUTRAL,c=soft(192),g=c.getContext("2d"),seed=hash(k);g.scale(1.5,1.5);
  inkCtx(S,NB.SCHOOLS[sc]?sc:"steel",NATURAL[gn]||0,()=>{
    ground(g,S,sc,seed);const r=NB.rng(seed+3),f=GL[gn]||GL.rune;
    /* the object is painted on its own sheet, dries there, and is then laid on the paper */
    const o=soft(264),h=o.getContext("2d");h.scale(1.5,1.5);h.translate(24,24);const put=(p,m,q)=>form(h,r,p,mat(m,S),q);
    f(put,h,S,r);weather(o,seed);g.translate(64,65);g.scale(.9,.9);g.translate(-64,-64);g.drawImage(o,-24,-24,176,176)});
  g.setTransform(1.5,0,0,1.5,0,0);finishIcon(g,S,seed);return masters[k]=c;
}
NB.icons={
  glyphs:Object.keys(GL),missed:[],
  get(icon,size=64){const k=iconKey(icon),q=k+size;if(sized[q])return sized[q];const m=master(k);if(size>=180)return sized[q]=m;
    const c=cv(size),g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(m,0,0,size,size);return sized[q]=c},
  url(icon){const k=iconKey(icon);return urls[k]||(urls[k]=NB.icons.get(icon,128).toDataURL())}
};
/* ================================================================ glyphs of the road west. Same rules as GL: a 128 box, light from the top left */
const mir=d=>xf(typeof d==="string"?P2(d):d,new DOMMatrix([-1,0,0,1,128,0]));
const GOURD="M58 12L70 12L69 19C82 22 91 32 89 45C87 54 80 58 77 63C93 68 107 82 107 101C107 121 88 133 64 133C40 133 21 121 21 101C21 82 35 68 51 63C48 58 41 54 39 45C37 32 46 22 59 19Z";
const curlD=(x,y,q,s=1)=>"M"+(x+q*2.6*s)+" "+(y+q*1.15)+"C"+(x+q*1.2*s)+" "+(y+q*1.5)+" "+(x-q*1.25*s)+" "+(y+q*1.2)+" "+(x-q*1.15*s)+" "+(y-q*.1)+"C"+(x-q*1.05*s)+" "+(y-q*1.25)+" "+(x+q*.85*s)+" "+(y-q*1.15)+" "+(x+q*.75*s)+" "+(y-q*.05)+"C"+(x+q*.66*s)+" "+(y+q*.7)+" "+(x-q*.4*s)+" "+(y+q*.5)+" "+(x-q*.2*s)+" "+(y-q*.15);
const steam=(g,x,y,h=34)=>{for(const[i,d]of[[0,0],[1,17],[2,-17]])line(g,"M"+(x+d)+" "+y+"q"+(i%2?-10:10)+" "+-h*.3+" 0 "+-h*.55+"t"+(i%2?3:-3)+" "+-h*.45,3.6-i*.6,"#fff8e6",.55-i*.1)};
const mix2=S=>css(mix(S.c,S.d,.4));
Object.assign(GL,{
 staff(p,g,S){const d=42;for(const[q,a]of[[54,.5],[46,.35]])line(g,rot(P2("M"+(64-q)+" 40A"+q+" "+q+" 0 0 1 "+(64-q*.2)+" "+(64-q*.98)),0),4,S.c,a,"lighter");
   p(rot(P2("M57 2L71 2L71 126L57 126Z"),d),["#8d8794","#2b262f","#0c0a0e"],{n:14,b:[30,10,100,118]});line(g,rot(P2("M60.4 24L60.4 104"),d),2,"#e7e2f0",.6);
   for(const y of[-6,104]){p(rot(P2("M54 "+y+"L74 "+y+"L74 "+(y+30)+"L54 "+(y+30)+"Z"),d),"gold",{n:9,b:[20,4,112,122]});line(g,rot(P2("M54 "+(y+7)+"L74 "+(y+7)+"M54 "+(y+23)+"L74 "+(y+23)),d),2.2,"#7a3f0e",.85)}line(g,rot(P2("M54 64L74 64M54 60L74 60"),d),1.6,"#e0a84a",.8)},
 rake(p,g,S){const d=34;p(rot(P2("M59 34L69 34L70 132L58 132Z"),d,64,62),"wood",{n:12});p(rot(P2("M57 84L71 84L71 98L57 98Z"),d,64,62),"cin",{n:5,ink:2.4});
   for(let i=0;i<9;i++){const x=13+i*11.6;p(rot(P2("M"+x+" 30L"+(x+9)+" 30L"+(x+7)+" 58Q"+(x+3)+" 66 "+(x+1)+" 56Z"),d,64,62),"silver",{n:2,ink:2.4,edge:1.4})}
   p(rot(P2("M8 14Q64 4 120 14L122 34L6 34Z"),d,64,62),"iron",{n:18,b:[14,14,118,80]});line(g,rot(P2("M12 18Q64 9 116 18"),d,64,62),2,"#ffffff",.65);p(rot(P2("M52 8L76 8L74 42L54 42Z"),d,64,62),"gold",{n:7})},
 fan(p,g,S){light(g,64,54,60,S.c,.5);const d=20,q=f=>rot(P2(f),d,64,74);p(q("M60 96L68 96L69 134L59 134Z"),"cin",{n:6});
   p(q("M64 -4C104 8 118 50 98 84C88 100 74 102 64 102C54 102 40 100 30 84C10 50 24 8 64 -4Z"),"leaf",{n:40});for(let i=0;i<8;i++){const y=88-i*12;line(g,q("M64 "+y+"Q"+(84+i)+" "+(y-10)+" "+(103-i*2.6-(i>5?i*2:0))+" "+(y-26+i)+"M64 "+y+"Q"+(44-i)+" "+(y-10)+" "+(25+i*2.6+(i>5?i*2:0))+" "+(y-26+i)),1.9,i%2?"#eaffb0":"#184a2a",.55)}
   line(g,q("M64 100L64 4"),4.6,"#1c4a2c",.9);line(g,q("M63 100L63 6"),1.8,"#f4ffc4",.95);p(q("M50 92L78 92L74 104L54 104Z"),"gold",{n:5,ink:2.4});line(g,"M8 40q20 -14 26 4M4 62q18 -10 24 4",3.4,"#ffffff",.65)},
 cloud(p,g,S){light(g,64,58,62,S.c,.6);const M=[lite(S.c,.82),lite(S.c,.25),mix(S.c,S.d,.72)];p(P2("M8 104C34 112 74 112 122 92C104 92 96 88 92 82L28 82C24 92 16 98 8 104Z"),M,{n:10});
   p(P2("M22 90C4 88 4 64 20 62C16 42 38 32 50 44C54 22 88 22 92 44C108 38 124 52 114 68C124 76 116 92 100 90Z"),M,{n:26,b:[14,24,112,98]});for(const q of[[36,64,9,1],[70,48,12,1],[94,68,9,-1],[60,78,6,1]]){line(g,curlD(...q),5,"#2a1418",.75);line(g,curlD(...q),2.6,"#ffffff",.95)}},
 gourd(p,g,S){light(g,64,84,58,S.c,.5);p(P2("M62 4L70 2L72 16L58 16Z"),"wood",{n:3});p(P2("M66 14C78 2 98 4 106 14C96 22 80 24 66 14Z"),"leaf",{n:7,ink:2.6});p(P2(GOURD),["#fff0b0","#dd8f34","#7a3512"],{n:34});
   line(g,"M50 30C46 36 46 44 50 50",5,"#ffffff",.6);line(g,"M36 82C28 94 30 108 38 118",6,"#ffffff",.55);p(P2("M46 57Q64 66 82 57L83 68Q64 78 45 68Z"),"cin",{n:5,ink:2.4});line(g,"M76 68C88 78 92 88 88 100M72 70C80 82 82 92 78 104",3.6,"#cf3b2c",1);p(starP(62,102,8,17,11,.2),"cin",{n:4,ink:2});p(circ(62,102,6),"gold",{n:1,ink:1})},
 peach(p,g,S){light(g,60,64,56,"#ffb090",.6);line(g,"M64 40C62 28 66 18 76 10",6,"#4a2714",1);for(const q of["M66 34C82 12 108 14 122 26C108 44 82 46 66 34Z","M60 36C48 14 26 14 12 24C22 42 44 46 60 36Z"])p(P2(q),"leaf",{n:10});line(g,"M70 34Q92 24 116 27M56 35Q36 24 18 25",1.8,"#eaffb0",.8);
   p(P2("M64 42C84 26 118 36 118 68C118 96 92 112 64 112C36 112 10 96 10 68C10 36 44 26 64 42Z"),"peach",{n:36,b:[20,34,112,112]});line(g,"M64 44C52 60 54 88 66 104",3.4,"#a8383e",.7);line(g,"M26 56C28 46 38 42 46 44",6,"#ffffff",.75);p(circ(64,45,7,4),"clay",{n:0,ink:1.4})},
 lotus(p,g,S){light(g,64,62,62,"#ffd0dc",.55);const P=["#ffffff","#ffb7c4","#c4506e"],f="M64 14C80 34 82 66 64 92C46 66 48 34 64 14Z";for(const q of["M6 98C24 84 48 88 56 98C44 112 18 112 6 98Z","M122 100C104 86 80 90 72 100C84 114 110 114 122 100Z"])p(P2(q),"leaf",{n:9,ink:2.8});
   for(const[a,s,k]of[[-68,.86,1],[68,.86,1],[-38,1,0],[38,1,0],[0,1.08,0]])p(at(P2(f),64+Math.sin(a/57.3)*34*s,96-Math.cos(a/57.3)*38*s,s*.96,a),k?["#ffe4ea","#f090a6","#983a58"]:P,{n:9,ink:3,b:[30,10,98,96]});for(const[a,s]of[[-52,.7],[52,.7],[-18,.74],[18,.74]])p(at(P2(f),64+Math.sin(a/57.3)*26,100-Math.cos(a/57.3)*26,s,a),P,{n:7,ink:2.8,b:[36,30,92,104]});
   p(circ(64,72,11,8),["#fff6b0","#e8b03c","#8a5a14"],{n:3,ink:2});for(const q of[[60,70],[67,70],[64,74]])p(circ(q[0],q[1],1.7),"leaf",{n:0,ink:0,edge:0})},
 sutra(p,g,S){light(g,64,60,54,S.c,.45);p(P2("M20 26C44 18 84 34 108 24L110 92C86 102 46 86 22 96Z"),"paper",{n:20});for(let i=0;i<6;i++){const x=33+i*11.5,y=36+Math.sin(i*.9)*2.6;for(let j=0;j<5;j++)if((i*5+j)%7!==6)line(g,"M"+(x-2.4)+" "+(y+j*10)+"l"+(4+(i+j)%3)+" "+((j%2)-.4)+"m-3 -2.6l"+((i+j)%2?1:-1)+" 5.4",1.9,"#2b1a18",.85)}
   p(P2("M88 74L102 72L103 86L89 88Z"),"cin",{n:3,ink:1.4});line(g,"M92 78l3 6M97 76l2 7M91 82l9 -2",1.3,"#ffe0d0",.9);for(const x of[12,106]){p(P2("M"+x+" 14L"+(x+12)+" 14L"+(x+12)+" 108L"+x+" 108Z"),"paper",{n:7});for(const y of[6,104])p(P2("M"+(x+1)+" "+y+"L"+(x+11)+" "+y+"L"+(x+11)+" "+(y+14)+"L"+(x+1)+" "+(y+14)+"Z"),"cin",{n:3,ink:2.4})}line(g,"M18 114C14 124 26 124 24 116",2.6,"#cf3b2c",1)},
 cymbal(p,g,S){light(g,64,60,60,"#ffd35c",.6);for(const[x,y,s]of[[82,72,1],[48,50,1.06]]){p(circ(x,y,38*s,38*s),"gold",{n:28,b:[x-34,y-34,x+34,y+34]});for(const q of[31,25,19])line(g,circ(x,y,q*s),1.7,"#7a3f0e",.55);p(circ(x,y,12*s),"brass",{n:6,ink:2.2,b:[x-10,y-10,x+10,y+10]});line(g,"M"+(x-28*s)+" "+(y-10*s)+"A"+30*s+" "+30*s+" 0 0 1 "+(x-6*s)+" "+(y-29*s),4,"#ffffff",.8);p(circ(x,y,3.6),"cin",{n:0,ink:1.6})}
   line(g,"M48 50C36 62 26 76 30 96C32 108 22 114 14 122M48 50C44 66 40 80 46 96",5,"#cf3b2c",1);streak(g,"M100 22Q112 30 114 44",3.4,S,.9);streak(g,"M108 10Q124 22 126 40",3,S,.7)},
 pagoda(p,g,S){light(g,88,34,40,S.c,.7);p(P2("M20 118L108 118L104 126L24 126Z"),"stone",{n:6});for(const[y,w,h]of[[118,30,26],[84,24,24],[54,18,20]]){p(P2("M"+(64-w)+" "+y+"L"+(64-w+3)+" "+(y-h)+"L"+(64+w-3)+" "+(y-h)+"L"+(64+w)+" "+y+"Z"),"cin",{n:9});for(let i=-1;i<2;i++)p(P2("M"+(64+i*w*.58-4)+" "+(y-2)+"L"+(64+i*w*.58-4)+" "+(y-h*.55)+"L"+(64+i*w*.58+4)+" "+(y-h*.55)+"L"+(64+i*w*.58+4)+" "+(y-2)+"Z"),i?"lac":["#fff6c8","#ffc65a","#d8762a"],{n:1,ink:1.6});
     const e=w+18,t=y-h;p(P2("M"+(64-e)+" "+(t+2)+"C"+(64-e*.7)+" "+(t+2)+" "+(64-w*.8)+" "+(t-6)+" "+(64-w*.55)+" "+(t-14)+"L"+(64+w*.55)+" "+(t-14)+"C"+(64+w*.8)+" "+(t-6)+" "+(64+e*.7)+" "+(t+2)+" "+(64+e)+" "+(t+2)+"L"+(64+e-6)+" "+(t+9)+"L"+(64-e+6)+" "+(t+9)+"Z"),"teal",{n:10,b:[24,t-16,104,t+12]});line(g,"M"+(64-e+6)+" "+(t+7)+"L"+(64+e-6)+" "+(t+7),2.4,"#e8b04a",.95)}p(P2("M61 22L67 22L65 2L63 2Z"),"gold",{n:1});p(circ(64,14,5),"gold",{n:1,ink:2})},
 pot(p,g,S){light(g,64,104,54,"#ff8a3c",.8);for(const[x,s,d]of[[36,.36,-8],[92,.36,8],[64,.44,0]])p(flameP(x,108,s,d),["#fff6c0","#ffa23c","#d8431a"],{n:5,ink:1.6});steam(g,62,34,38);
   p(P2("M18 48L110 48C116 84 96 108 64 108C32 108 12 84 18 48Z"),"iron",{n:30});p(circ(64,48,48,13),"coal",{n:4});p(circ(64,49,40,9),["#ffe9a0","#d98f34","#7a3f18"],{n:9,ink:1.4,edge:1});for(const q of[[48,47,6,"#7fc06a"],[72,51,7,"#f2e4c0"],[84,46,5,"#d8503a"],[60,53,4,"#7fc06a"]])p(circ(q[0],q[1],q[2],q[2]*.55),[lite(q[3],.4),q[3],dark(q[3],.4)],{n:1,ink:1.2,edge:0});
   line(g,"M88 46L112 8",7,"#2a1610",1);line(g,"M88 46L112 8",4,"#b57a44",1);for(const s of[12,116])p(ringP(s,62,9,4.6),"iron",{rule:"evenodd",n:2,ink:2.4});line(g,"M26 62C28 80 38 94 50 100",4,"#ffffff",.35);p(P2("M34 100L42 104L38 122L30 122ZM94 100L86 104L90 122L98 122Z"),"iron",{n:2,ink:2.4})},
 bowl(p,g,S){light(g,64,44,48,S.c,.5);steam(g,58,34,34);line(g,"M66 56L118 14",7,"#2a1210",1);line(g,"M66 56L118 14",4,"#cf3b2c",1);line(g,"M74 58L124 24",7,"#2a1210",1);line(g,"M74 58L124 24",4,"#cf3b2c",1);
   p(P2("M16 58C24 40 46 34 64 36C84 34 104 42 112 58Z"),"cream",{n:16});for(const q of[[38,50,9,"#7fc06a"],[58,44,10,"#f2c26a"],[80,49,9,"#7fc06a"],[94,54,7,"#d8503a"],[26,56,6,"#8a5a3a"]])p(circ(q[0],q[1],q[2],q[2]*.62),[lite(q[3],.45),q[3],dark(q[3],.4)],{n:3,ink:1.8,edge:1});
   p(P2("M10 58L118 58C116 86 98 104 82 108L46 108C30 104 12 86 10 58Z"),["#ffffff","#a9cfe0","#2f5f8a"],{n:26});line(g,"M14 68Q64 76 114 68",2.4,"#1f4a78",.85);line(g,curlD(44,88,6)+curlD(80,90,6,-1),2.4,"#1f4a78",.8);p(P2("M44 106L84 106L80 118L48 118Z"),["#ffffff","#a9cfe0","#2f5f8a"],{n:4});line(g,"M22 66C24 80 32 92 42 98",4,"#ffffff",.75)},
 mushroom(p,g,S){p(P2("M-4 112C30 92 84 104 132 78L132 100C92 122 40 116 -4 130Z"),"wood",{n:20});const E=["#f0b894","#8f4a3a","#3a1620"];for(const[x,y,s,d]of[[38,84,.74,-14],[96,70,.7,16],[66,58,1,0]])p(at(P2("M60 112C30 108 6 84 14 58C18 42 34 48 38 38C44 22 60 32 68 24C80 12 92 28 100 34C118 40 116 62 118 74C112 98 86 114 60 112Z"),x,y,s*.72,d),E,{n:18,b:[16,16,112,112]});
   for(const[x,y,s]of[[38,84,.7],[96,70,.66],[66,58,1]]){line(g,at(P2("M64 104C50 86 34 80 28 62M64 104C58 82 56 60 62 42M64 104C76 86 94 78 102 58"),x,y,s*.72),2.2,"#f8c8a8",.6);line(g,at(P2("M22 60C24 50 36 54 42 44C48 32 62 40 70 32C80 24 88 36 96 42"),x,y,s*.72),3,"#ffe6d0",.75)}},
 pepper(p,g,S){light(g,64,66,54,"#ff6a3a",.6);for(const[q,h]of[["M86 26C108 34 116 62 100 88C88 108 66 118 44 122C62 106 74 90 76 70C78 52 74 40 72 32Z","M80 28C94 6 112 8 114 2"],["M42 30C60 34 66 58 56 82C48 100 34 112 14 116C26 102 32 88 32 70C32 52 28 42 28 36Z","M36 32C36 16 26 12 24 4"]]){line(g,h,8,"#12200f",1);line(g,h,4.6,"#6fae4a",1);p(P2(q),"cin",{n:20,b:[24,28,96,116]})}line(g,"M88 38C98 50 98 66 90 80",4.4,"#ffffff",.8);line(g,"M46 42C52 54 50 66 46 76",4,"#ffffff",.75);
   p(P2("M66 34C74 22 90 20 98 28C90 36 78 38 66 34Z"),"leaf",{n:4,ink:2.4});p(P2("M22 38C28 28 42 26 50 34C42 40 32 42 22 38Z"),"leaf",{n:4,ink:2.4});p(flameP(108,108,.22,10),"glow",{n:0,ink:1.4});p(flameP(64,20,.16,-8),"glow",{n:0,ink:1.4})},
 ginseng(p,g,S){light(g,64,70,56,"#ffe9b0",.7);const F=["#fff8dc","#f0c98a","#9a6238"];line(g,"M64 30C64 18 70 12 78 6",5,"#4a6a24",1);for(const q of["M66 26C80 6 104 6 116 16C104 32 82 36 66 26Z","M62 26C50 8 28 6 14 14C24 32 46 36 62 26Z","M64 26C54 14 56 2 64 -6C74 2 74 14 64 26Z"])p(P2(q),"leaf",{n:7,ink:2.8});
   for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M44 78C26 74 16 84 14 96C22 104 38 100 48 92Z"),F,{n:5});p(m("M54 104C46 108 40 118 44 126C54 128 62 122 64 112Z"),F,{n:5})}p(P2("M64 66C84 66 94 82 90 100C86 114 76 118 64 118C52 118 42 114 38 100C34 82 44 66 64 66Z"),F,{n:12});p(circ(64,50,25,23),F,{n:16,b:[42,28,86,74]});
   line(g,"M50 52q5 5 10 0M69 52q5 5 10 0",2.8,"#5a2c18",.95);line(g,"M60 62q4 4 8 0",2.4,"#8a3a28",.95);g.fillStyle="rgba(240,110,80,.38)";g.fill(circ(48,59,5,3.4));g.fill(circ(81,59,5,3.4));line(g,"M46 40C49 34 55 31 61 31",3.6,"#ffffff",.8);line(g,"M60 100q4 3 8 0",2,"#9a6238",.8)},
 tofu(p,g,S){p(P2("M6 92L58 114L122 88L70 72Z"),"wood",{n:16});p(P2("M8 94L58 115L58 124L8 102ZM58 115L122 90L122 98L58 124Z"),"wood",{n:5,ink:2.6});const T=["#ffffff","#f4ead2","#b09a72"];const blk=(x,y,a,b,h)=>{p(polyP([[x,y],[x+a,y+a*.4],[x+a,y+a*.4+h],[x,y+h]]),["#fff8e6","#e2d2ac","#a08858"],{n:6,ink:2.8});p(polyP([[x+a,y+a*.4],[x+a+b,y+a*.4-b*.4],[x+a+b,y+a*.4-b*.4+h],[x+a,y+a*.4+h]]),["#e8d8b2","#c4ac7c","#8a7046"],{n:6,ink:2.8});p(polyP([[x,y],[x+b,y-b*.4],[x+a+b,y+a*.4-b*.4],[x+a,y+a*.4]]),T,{n:8,ink:2.8});for(let i=1;i<4;i++)line(g,"M"+(x+a*i/4)+" "+(y+a*.4*i/4)+"l"+b+" "+-b*.4+"M"+(x+b*i/4)+" "+(y-b*.4*i/4)+"l"+a+" "+a*.4,1.2,"#c9b486",.6)};
   blk(26,48,34,40,34);blk(84,74,15,18,17);for(const q of[[36,42],[58,40],[70,48]])p(circ(q[0]+8,q[1]-1,4.6,2.6),"leaf",{n:0,ink:1.4,edge:0});p(P2("M52 34q8 -6 14 2l-6 6z"),"cin",{n:0,ink:1.4})},
 ginger(p,g,S){const G=["#fff0c4","#d9a45c","#7a4a22"];p(P2("M20 92C6 80 12 60 28 62C26 44 40 32 52 42C54 26 74 20 82 34C96 26 112 40 104 54C120 58 120 80 104 82C106 98 90 106 78 98C70 114 50 114 44 100C34 108 22 102 20 92Z"),G,{n:36});for(const q of["M30 62C36 66 38 74 36 80","M52 44C58 50 60 58 56 64","M82 36C82 46 78 52 72 54","M102 56C94 58 90 62 88 68","M78 96C74 88 74 82 78 76"])line(g,q,2.4,"#7a4a22",.65);
   p(circ(44,96,17,14),["#fffbd8","#f8d868","#b8862a"],{n:7,ink:2.6});line(g,circ(44,96,10,8),1.8,"#c08a2a",.7);for(const[a,x,y]of[[-10,60,32],[14,90,30]])p(at(P2("M58 110C52 70 58 30 66 8C76 34 78 72 70 110Z"),x,y-12,.34,a),"leaf",{n:3,ink:4});line(g,"M24 70C22 78 24 84 28 88",3.6,"#ffffff",.6)},
 honey(p,g,S){light(g,62,72,54,"#ffb83c",.6);p(P2("M26 40C10 58 12 100 36 118L92 118C116 100 118 58 102 40Z"),"clay",{n:26});p(P2("M22 28L106 28L108 44L20 44Z"),"clay",{n:8});p(P2("M28 26C34 12 94 12 100 26C104 34 100 44 94 44C92 60 82 62 80 48C76 76 62 78 60 50C56 60 48 58 46 46C40 46 26 40 28 26Z"),["#fff6b8","#ffb52e","#b8600e"],{n:16,ink:2.8});line(g,"M40 24C48 18 60 17 70 18",4,"#ffffff",.9);
   for(const q of[[60,94],[76,94],[68,81]]){const h=new Path2D();for(let i=0;i<6;i++){const a=i*1.047+.52;h[i?"lineTo":"moveTo"](q[0]+Math.cos(a)*8.4,q[1]+Math.sin(a)*8.4)}h.closePath();p(h,["#fff0a0","#f0a42a","#8a4a0e"],{n:0,ink:2.2,edge:1.2})}p(circ(24,76,8,5.6),["#fff0a0","#f0b42a","#7a4a0e"],{n:0,ink:2});line(g,"M21 71l1 10M26 71l1 10",2.4,"#1d0f10",.95);p(circ(20,67,6,4),"glass",{n:0,ink:1.2});p(circ(28,66,5,4),"glass",{n:0,ink:1.2})},
 monkey(p,g,S){light(g,64,62,58,S.c,.4);for(const x of[14,114]){p(circ(x,62,14,17),"fur",{n:6});p(circ(x,63,8,10),"pork",{n:2,ink:1.6})}p(P2("M64 4C74 12 88 8 96 20C110 28 112 46 110 62C112 88 94 118 64 122C34 118 16 88 18 62C16 46 18 28 32 20C40 8 54 12 64 4Z"),"fur",{n:44});
   p(P2("M64 48C76 34 98 40 98 58C98 70 92 76 92 86C92 104 80 114 64 114C48 114 36 104 36 86C36 76 30 70 30 58C30 40 52 34 64 48Z"),["#ffe2c0","#d99a6c","#8a4e34"],{n:18,ink:2.6});for(const s of[-1,1]){const x=64+s*17;p(P2("M"+(x-10)+" 61C"+(x-5)+" 53 "+(x+5)+" 53 "+(x+10)+" 61C"+(x+5)+" 68 "+(x-5)+" 68 "+(x-10)+" 61Z"),["#fff6b0","#ffb52e","#b8600e"],{n:0,ink:2.4,edge:0,glow:S.c,gb:6});p(circ(x+1,61,3.8,4.6),"ink",{n:0,ink:0,edge:0});p(circ(x-1,58.6,1.6),"cream",{n:0,ink:0,edge:0});line(g,"M"+(64+s*7)+" 53Q"+(x)+" 44 "+(x+s*12)+" 51",4,"#5a2412",.95)}
   line(g,"M59 80q5 4 10 0",3,"#5a2412",.9);line(g,"M46 94Q64 106 84 92",3.6,"#5a1c18",.95);p(P2("M18 38C40 24 88 24 110 38L109 47C88 34 40 34 19 47Z"),"gold",{n:8,ink:2.8});line(g,curlD(56,34,5)+curlD(72,34,5,-1),3.4,"#7a3f0e",1);line(g,curlD(56,34,5)+curlD(72,34,5,-1),1.8,"#fff3b8",1)},
 pig(p,g,S){light(g,64,66,56,S.c,.4);for(let i=-3;i<4;i++)p(at(P2("M50 96L64 10L78 96Z"),64+i*9,26+Math.abs(i)*3,.34,i*9),"coal",{n:1,ink:5});for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M40 30C18 16 -4 30 2 58C6 76 18 84 26 78C24 62 32 50 44 44Z"),"pork",{n:12});p(m("M32 34C18 28 8 38 10 56C12 66 18 70 21 68C21 56 26 46 36 42Z"),["#ffb8a8","#c46a64","#7a3038"],{n:4,ink:1.6})}
   p(P2("M64 22C90 22 108 42 108 70C108 98 90 118 64 118C38 118 20 98 20 70C20 42 38 22 64 22Z"),"pork",{n:34});p(circ(64,80,25,19),["#ffe2d4","#e8a090","#94504c"],{n:10,ink:2.8});for(const x of[55,73])p(circ(x,80,4.6,7),"ink",{n:0,ink:0,edge:0});for(const s of[-1,1]){const x=64+s*20;line(g,"M"+(x-8)+" 56Q"+x+" 48 "+(x+8)+" 57",4.4,"#1d0f10",.95);p(circ(x+s*.6,58,4,4),"ink",{n:0,ink:0,edge:0});p(circ(x-1,56.6,1.4),"cream",{n:0,ink:0,edge:0});line(g,"M"+(64+s*10)+" 44Q"+x+" 36 "+(x+s*10)+" 45",3.4,"#4a201e",.9)}
   line(g,"M48 104Q64 112 80 104",3.4,"#5a1c18",.95);for(const s of[-1,1])p(P2("M"+(64+s*15)+" 105L"+(64+s*21)+" 92L"+(64+s*24)+" 104Z"),"cream",{n:0,ink:2})},
 hound(p,g,S){light(g,58,60,58,S.c,.5);p(P2("M112 128C108 96 96 82 92 64C96 48 96 32 88 18C76 22 68 30 66 40C44 44 24 58 6 72C2 78 6 86 14 88C30 90 46 88 58 92C60 106 56 118 48 128Z"),["#ffffff","#cfd2dc","#5c6480"],{n:34});p(P2("M88 18C104 26 118 48 118 68C108 66 98 58 90 46Z"),["#f2f2f6","#a4a8bc","#4a5068"],{n:8});
   p(P2("M58 54C64 48 74 50 76 56C70 62 62 62 58 54Z"),["#fff6b0","#ffb52e","#b8600e"],{n:0,ink:2.6,edge:0});p(circ(67,55,3),"ink",{n:0,ink:0,edge:0});p(circ(10,75,6,5),"coal",{n:0,ink:1.6});line(g,"M16 85C30 84 40 82 48 76",2.6,"#2a2030",.9);line(g,"M80 24C76 30 74 36 74 42",3,"#ffffff",.8);p(P2("M58 92C72 100 92 94 100 84L104 96C92 108 72 112 57 104Z"),"cin",{n:6});p(circ(74,108,6),"gold",{n:1,ink:2})},
 fish(p,g,S){light(g,60,62,58,"#ff9a5a",.6);const V=["#fff0dc","#ff9a5a","#c43a22"];p(P2("M82 60C96 32 122 22 128 4C132 34 124 50 112 64C126 80 128 104 116 126C112 104 92 92 80 76Z"),V,{n:16});p(P2("M48 40C58 14 84 10 98 18C88 26 82 38 80 48Z"),V,{n:8});p(P2("M8 66C16 38 46 30 70 42C88 50 92 62 92 68C88 86 66 100 42 98C22 96 10 84 8 66Z"),["#fff3c4","#ff7e34","#b02a1c"],{n:30});p(P2("M46 82C44 104 56 118 70 122C70 108 68 94 62 82Z"),V,{n:7});
   for(let i=0;i<11;i++){const x=44+(i%4)*11,y=52+(i/4|0)*12+(i%2)*3;line(g,"M"+x+" "+(y-5)+"q8 5 0 10",1.8,"#ffe0a0",.8)}p(circ(27,60,9),"cream",{n:0,ink:2.4});p(circ(26,60,5),"ink",{n:0,ink:0,edge:0});p(circ(24.4,58,1.8),"cream",{n:0,ink:0,edge:0});line(g,"M9 72q8 4 12 -1",3,"#5a1410",.9);line(g,"M100 40Q114 32 122 18M100 86Q112 98 116 114M66 34Q76 22 90 20",1.8,"#fff6dc",.8);for(const q of[[10,34,5],[20,20,3.6],[6,20,2.6]])line(g,circ(...q),1.8,"#ffffff",.8)},
 bull(p,g,S){light(g,64,70,56,S.c,.45);for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M44 36C24 40 4 30 4 6C-6 34 4 62 36 60Z"),"cream",{n:10});line(g,m("M8 26l8 -5M13 38l8 -7M22 47l5 -9"),2,"#8a6a3e",.7);p(m("M34 54C20 50 8 56 4 66C14 74 28 72 38 66Z"),"coal",{n:4,ink:2.8})}
   p(P2("M64 26C84 26 98 38 96 58C94 76 88 88 86 100C84 116 76 122 64 122C52 122 44 116 42 100C40 88 34 76 32 58C30 38 44 26 64 26Z"),["#8c7f92","#352c3c","#0f0b14"],{n:34});p(P2("M44 96C48 84 80 84 84 96C86 114 78 121 64 121C50 121 42 114 44 96Z"),["#e8c4b4","#a87468","#4c2a2c"],{n:9,ink:2.4});for(const s of[-1,1]){p(circ(64+s*9,101,3.6,5),"ink",{n:0,ink:0,edge:0});p(P2("M"+(64+s*10)+" 66L"+(64+s*27)+" 56L"+(64+s*25)+" 68Z"),["#fff6b0","#ff8a2c","#a82a10"],{n:0,ink:2.4,edge:0,glow:"#ff6a2a",gb:8})}p(ringP(64,113,9,5.6),"gold",{rule:"evenodd",n:1,ink:2});line(g,curlD(64,46,8),3,"#a090a8",.7)},
 bone(p,g,S){light(g,64,62,58,S.c,.45);const b="M52 20C44 6 60 -4 64 10C68 -4 84 6 76 20C70 26 71 36 71 64C71 92 70 102 76 108C84 122 68 132 64 118C60 132 44 122 52 108C58 102 57 92 57 64C57 36 58 26 52 20Z";for(const d of[-44,44]){p(rot(P2(b),d),"bone",{n:22,b:[24,14,104,114]});line(g,rot(P2("M60.5 28L60.5 96"),d),2.4,"#ffffff",.8)}line(g,"M92 30l6 8l-7 6l5 8",2,"#7c6547",.9);p(circ(64,64,11),"cin",{n:4,ink:2.4});line(g,"M58 60q6 -6 12 1M58 67q6 6 12 0",2,"#ffe0d0",.9)},
 brush(p,g,S){g.save();line(g,"M8 100C34 124 64 92 92 112C102 118 112 116 122 106",17,"#0c080c",.95);line(g,"M10 97C36 119 64 88 92 107",4,"#7a6c88",.4);g.restore();const d=36,q=f=>rot(P2(f),d,64,64);p(q("M58 -8L70 -8L71 70L57 70Z"),"cin",{n:12});for(const y of[-6,62])p(q("M55 "+y+"L73 "+y+"L73 "+(y+11)+"L55 "+(y+11)+"Z"),"gold",{n:3,ink:2.4});p(q("M55 73L73 73C82 88 74 104 63 120C52 104 46 88 55 73Z"),["#fff6e0","#a08c80","#141016"],{n:12});line(g,q("M61 78C57 90 60 100 62 112"),2,"#ffffff",.6);line(g,q("M61 4L61 58"),2.4,"#ffd8c0",.75);p(ringP(103,14,6,3.4),"gold",{rule:"evenodd",n:0,ink:1.6,edge:1})},
 ledger(p,g,S){light(g,64,60,52,S.c,.4);p(P2("M20 16L100 10L110 108L28 116Z"),"paper",{n:7});p(P2("M14 14L96 8L105 106L22 114Z"),["#6f6b8c","#2c2a44","#0e0c1c"],{n:22});line(g,"M22 14L30 112",3,"#e8dcc0",.9);for(let i=0;i<5;i++)line(g,"M"+(15+i*1.7)+" "+(24+i*19)+"l9 -1",2.6,"#e8dcc0",.9);p(P2("M44 22L72 20L77 84L49 87Z"),"paper",{n:7,ink:2.4});for(let i=0;i<4;i++)line(g,"M"+(54+i*1.1)+" "+(32+i*13)+"l13 -1m-8 -4l1 9m5 -9l-3 9",2.2,"#2b1a18",.9);
   line(g,"M50 30L76 78M74 27L54 82",5.4,"#0c080c",.92);p(P2("M80 78L98 76L100 94L82 96Z"),"cin",{n:4,ink:2});line(g,"M85 82l3 9M91 81l2 9M84 87l12 -2",1.6,"#ffe0d0",.95)},
 sack(p,g,S){light(g,84,36,44,S.c,.6);const F=["#ffe2a0","#c98a3a","#5a3010"];p(P2("M30 56C4 78 2 118 34 122L88 122C124 118 122 84 98 60C104 50 112 48 118 36C108 30 100 34 94 28C84 34 74 24 66 30C56 24 46 32 40 28C36 36 26 36 20 44C26 50 32 50 30 56Z"),F,{n:36});p(circ(68,42,36,12),"ink",{n:3,ink:2.4});g.save();g.clip(circ(68,42,35,11));for(let i=0;i<4;i++)line(g,circ(68,42,30-i*8,9-i*2.4),2,S.c,.75);g.restore();
   line(g,"M32 60C52 70 84 70 98 62",7,"#3a1010",1);line(g,"M32 60C52 70 84 70 98 62",4,"#cf3b2c",1);line(g,"M94 64C106 72 104 84 112 92M92 66C98 78 94 88 98 98",3.4,"#cf3b2c",1);p(P2("M44 82L72 80L74 106L46 108Z"),"cin",{n:6,ink:2.2});line(g,"M50 88L68 102M68 86L52 104",2.2,"#ffe0b0",.85);line(g,"M24 78C16 92 18 106 26 114",4,"#ffffff",.45);for(const q of[[24,18,3],[108,14,4],[50,10,2.6],[84,8,3]])p(circ(...q),"glow",{n:0,ink:1,edge:0})},
 drum(p,g,S){light(g,64,40,48,S.c,.4);p(P2("M12 44C4 66 4 92 20 110C48 124 82 124 108 110C124 92 124 66 116 44Z"),"cin",{n:32});p(circ(64,44,53,20),"paper",{n:16});line(g,circ(64,44,45,16),1.8,"#a88450",.6);for(let i=0;i<9;i++){const a=.2+i*.343;p(circ(64+Math.cos(a)*52,48+Math.sin(a)*20,3.6),"gold",{n:0,ink:1.8,edge:0});p(circ(64+Math.cos(a)*47,100+Math.sin(a)*15-2,3),"gold",{n:0,ink:1.6,edge:0})}line(g,curlD(56,46,9),3.2,"#cf3b2c",.8);p(ringP(64,86,12,7),"gold",{rule:"evenodd",n:3,ink:2.4});
   for(const[a,b]of[["M70 40L118 -2","66 42"],["M46 38L6 -2","46 39"]]){line(g,a,8,"#2a1210",1);line(g,a,5,"#d9a05c",1);const[x,y]=b.split(" ").map(Number);p(circ(x+2,y,6.4),"cin",{n:1,ink:2.2})}for(const q of["M20 20q-10 6 -12 16","M108 20q10 6 12 16"])streak(g,q,3,S,.8)},
 butterfly(p,g,S){light(g,64,60,58,S.c,.55);const W=["#ffffff",lite(S.c,.55),mix(S.c,S.d,.5)];g.save();g.translate(64,64);g.rotate(-.24);g.translate(-64,-64);for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M60 66C44 70 20 82 26 106C36 118 56 104 62 82Z"),W,{n:8});p(m("M62 62C56 30 30 8 8 18C-2 44 22 74 62 72Z"),W,{n:14});line(g,m("M58 64C44 50 28 34 14 26M58 66C40 62 26 54 14 42M58 74C46 82 38 92 34 104"),1.8,"#6a5878",.6);p(m("M18 28C26 24 34 30 34 38C26 42 18 38 18 28Z"),"cin",{n:0,ink:1.4});p(m("M34 92C40 88 46 92 44 98C38 102 34 98 34 92Z"),"cin",{n:0,ink:1.2});line(g,m("M62 46C56 34 50 28 42 26"),2.4,"#2a1a20",.95)}
   p(P2("M64 40C70 44 70 78 64 98C58 78 58 44 64 40Z"),"ink",{n:3,ink:2});g.restore();line(g,"M100 108q8 -4 14 2M104 118q8 -4 12 0",2,"#ffffff",.6)},
 turtle(p,g,S){light(g,64,54,58,S.c,.45);const F=["#fffdf0","#cfd2bc","#6a7260"];for(const q of["M24 92C8 96 4 112 14 118C28 118 38 108 42 98Z","M100 94C114 98 120 112 112 120C98 120 88 110 86 100Z"])p(P2(q),F,{n:6});p(P2("M88 82C96 60 104 50 116 52C130 56 128 78 116 84C108 92 98 96 88 96Z"),F,{n:10});p(P2("M6 92C6 48 34 22 62 22C92 22 108 56 106 92C80 104 34 104 6 92Z"),["#ffffff","#b9c4a8","#46584a"],{n:34});p(P2("M2 90C30 102 84 102 110 90L110 100C84 112 30 112 2 100Z"),"jade",{n:9});
   for(const q of["M56 30L78 34L84 56L66 68L46 62L42 42Z","M46 64L66 70L64 94M84 57L102 66M42 42L20 52M46 62L28 84M66 70L88 88M78 34L88 34"])line(g,q,3.4,"#3a4a3c",.75);line(g,"M22 56C30 40 44 32 58 30",4,"#ffffff",.75);p(circ(114,64,3.6),"ink",{n:0,ink:0,edge:0});p(circ(113,62.6,1.2),"cream",{n:0,ink:0,edge:0});line(g,"M108 58q6 -4 11 0",2.4,"#4a5444",.9);line(g,"M112 78q8 0 12 -6",2.4,"#4a5444",.9);p(P2("M74 24L98 18L100 34L76 40Z"),"cin",{n:3,ink:2.2});line(g,"M82 24l3 11M90 22l2 11",1.6,"#ffe0b0",.9)},
 mountain(p,g,S){p(circ(86,40,27),"cin",{n:10,ink:0,edge:0,glow:"#ff6a3a",gb:16});const R=["#bfe4c4","#3f8f86","#143a48"];for(const[x,h,w,d]of[[18,58,17,-9],[108,64,15,10],[38,84,18,-4],[84,90,18,4],[61,104,19,0]])p(at(P2("M42 128C44 90 44 40 52 14C56 2 72 2 77 14C84 40 84 90 88 128Z"),x,128-h/2,1,d,h/128),R,{n:16,b:[30,6,98,120]});for(const q of["M58 40C54 60 54 84 50 108M66 44C68 64 66 86 70 104","M36 58C34 74 34 92 30 110M86 52C88 72 86 90 92 108","M17 80C16 92 16 100 14 112M108 78C110 92 108 100 112 112"])line(g,q,2,"#0f2c38",.55);
   p(P2("M-6 118C8 104 26 110 34 104C46 94 62 108 74 102C90 94 104 108 134 98L134 134L-6 134Z"),["#ffffff","#dfe8dc","#86a8a4"],{n:12,ink:2});line(g,curlD(30,117,6)+curlD(88,115,6,-1),2,"#4a7a7a",.7)}
});
/* old ids that other files may still use keep working in the new dress */
GL.bell=GL.cymbal;GL.moth=GL.butterfly;
GL.lantern=(p,g,S)=>{light(g,64,64,66,"#ff8a4a",.9);line(g,"M64 -4L64 16",4,"#23181a",1);p(P2("M46 14L82 14L84 24L44 24Z"),"gold",{n:4});p(P2("M44 22C14 30 8 78 40 94L88 94C120 78 114 30 84 22Z"),["#fff0b0","#f2542c","#8a1a18"],{n:22,glow:"#ff7a3a",gb:8});for(const x of[-30,-16,0,16,30])line(g,"M"+(64+x*.5)+" 24C"+(64+x*1.5)+" 42 "+(64+x*1.5)+" 74 "+(64+x*.5)+" 92",1.8,"#7a1614",.65);p(circ(64,60,13,16),["#ffffff","#ffe9a0","#ffb04a"],{n:2,ink:0,edge:0,glow:"#ffd27a"});p(P2("M44 92L84 92L82 102L46 102Z"),"gold",{n:4});for(let i=-3;i<4;i++)line(g,"M"+(64+i*4)+" 102L"+(64+i*5)+" 126",2.8,i%2?"#ff8a6a":"#b82a22",1)};
GL.coin=(p,g,S)=>{const c=(x,y,q)=>{const h=new Path2D();h.addPath(circ(x,y,q));h.addPath(polyP([[x-q*.3,y-q*.3],[x-q*.3,y+q*.3],[x+q*.3,y+q*.3],[x+q*.3,y-q*.3]]));p(h,"gold",{rule:"evenodd",n:20,b:[x-q*.8,y-q*.8,x+q*.8,y+q*.8]});line(g,circ(x,y,q*.82),2.2,"#7a3f0e",.7);line(g,"M"+(x-q*.4)+" "+(y-q*.4)+"h"+q*.8+"v"+q*.8+"h"+-q*.8+"z",2,"#7a3f0e",.7);line(g,"M"+(x-q*.1)+" "+(y-q*.66)+"h"+q*.2+"M"+(x-q*.1)+" "+(y+q*.62)+"h"+q*.2+"M"+(x-q*.64)+" "+(y-q*.12)+"v"+q*.24+"M"+(x+q*.6)+" "+(y-q*.12)+"v"+q*.24,3,"#7a3f0e",.75);line(g,"M"+(x-q*.72)+" "+(y-q*.3)+"A"+q*.8+" "+q*.8+" 0 0 1 "+(x-q*.2)+" "+(y-q*.74),4,"#ffffff",.8)};c(86,84,34);c(50,50,42);line(g,"M50 50C40 70 60 84 86 84",5,"#cf3b2c",.95)};
/* later chapters: a cracked pane of ice, the scorpion of the Lute Cave, a gust of wind */
Object.assign(GL,{
 glass(p,g,S){light(g,60,60,60,S.c,.7);const I=["#ffffff",lite(S.c,.35),mix(S.c,S.d,.62)],J=[lite(S.c,.7),mix(S.c,S.d,.35),dark(S.d,.2)];
   /* the pane in five pieces round the blow, each tilted its own way */
   for(const[q,k]of[["M60 60L16 76L6 38L32 10L54 13Z",0],["M63 57L59 11L95 9L110 30Z",1],["M67 61L112 35L120 68L102 86Z",0],["M59 66L17 82L32 114L62 119Z",1],["M67 67L68 118L92 112L99 91Z",0]])p(P2(q),k?J:I,{n:8,ink:2.6});
   p(P2("M106 98L124 104L112 124L102 116Z"),I,{n:3,ink:2.6});p(P2("M114 4L126 9L119 23Z"),J,{n:2,ink:2.4});
   line(g,"M18 40L36 20M28 52L48 28",4.4,"#ffffff",.95);line(g,"M78 102L85 84",3.4,"#ffffff",.85);line(g,"M94 64L110 54",3.4,"#ffffff",.85);
   p(starP(63,62,8,20,6,.2),["#ffffff","#ffffff",lite(S.c,.7)],{n:0,ink:2,edge:0,glow:S.c})},
 scorpion(p,g,S){light(g,64,58,60,S.c,.6);const B=[lite(S.c,.6),mix(S.c,S.d,.45),dark(S.d,.5)],arm=(d,w)=>{line(g,d,w+6,"#140c16",.95);line(g,d,w,mix2(S),1)};
   for(const s of[0,1])for(const q of["M46 66C32 50 22 50 8 60","M46 74C30 64 20 66 6 80"])arm(s?mir(q):P2(q),4.4);
   for(const s of[0,1]){const m=q=>s?mir(q):P2(q);arm(m("M50 88C40 92 32 92 26 90"),6);p(m("M34 118C16 122 2 108 6 90C9 81 16 78 22 80C15 90 18 100 26 103C25 94 30 88 37 90C44 100 45 112 34 118Z"),"gold",{n:7,ink:3})}
   /* the tail rises over the back and bends forward, the sting glows */
   for(const[x,y,r]of[[63,52,13],[62,36,12],[70,21,11.4],[85,13,10.8],[100,18,10]])p(circ(x,y,r),B,{n:4,ink:2.6});p(P2("M100 22C114 20 122 30 119 42C116 54 104 56 98 70C94 58 88 48 91 38C93 30 95 25 100 22Z"),"glow",{n:5,ink:3,glow:S.c,gb:8});
   p(P2("M64 54C79 54 86 66 84 82C82 100 75 110 64 110C53 110 46 100 44 82C42 66 49 54 64 54Z"),B,{n:18,ink:3.4});line(g,"M48 73Q64 81 80 73M47 86Q64 94 81 86",3,"#140c16",.6);line(g,"M53 66C57 60 62 59 68 59",4,"#ffffff",.8);
   for(const x of[56,72]){p(circ(x,99,5),"cream",{n:0,ink:1.8,edge:0});p(circ(x,100,2.2),"ink",{n:0,ink:0,edge:0})}},
 wind(p,g,S){light(g,64,64,60,S.c,.5);const L=(q,w)=>{line(g,q,w+8,"#1a1118",.95);line(g,q,w+1,mix2(S),1);line(g,q,w*.62,lite(S.c,.25),1);line(g,q,w*.24,"#ffffff",.95)};
   L("M8 50C34 38 58 58 86 48C108 40 108 14 88 14C72 14 70 34 84 36",13);L("M4 76C36 62 66 86 100 74",11);L("M18 100C42 88 62 104 78 100C102 94 104 118 88 120C76 121 74 108 84 106",11);
   p(at(P2("M64 10C96 30 100 80 64 116C28 80 32 30 64 10Z"),112,56,.24,58),"leaf",{n:2,ink:3});p(at(P2("M64 10C96 30 100 80 64 116C28 80 32 30 64 10Z"),34,24,.2,-40),"leaf",{n:2,ink:3})},
});
/* silver ingot and merit lotus: the two purses */
const ingotG=(p,g)=>{p(P2("M4 50C12 38 26 44 34 58L94 58C102 44 116 38 124 50C122 80 104 100 84 104L44 104C24 100 6 80 4 50Z"),"silver",{n:18});p(circ(64,56,33,16),["#ffffff","#dfe6ec","#7a8698"],{n:9,ink:2.6});line(g,"M16 56C20 76 32 90 46 96",5,"#ffffff",.85)};
const meritG=(p,g)=>{light(g,64,64,60,"#ffd35c",.9);const f="M64 14C80 34 82 66 64 92C46 66 48 34 64 14Z";for(const[a,s]of[[-62,.9],[62,.9],[-32,1.04],[32,1.04],[0,1.1]])p(at(P2(f),64+Math.sin(a/57.3)*32,96-Math.cos(a/57.3)*38,s,a),"gold",{n:7,ink:4});p(circ(64,86,12),"cin",{n:3,ink:3})};
NB.icons.glyphs=Object.keys(GL);
/* ================================================================ portraits: who is who, and the parts for the older way to paint one (everybody is in 3p-faces.js) */
const SK={pale:["#fff0dc","#dcb493","#7d5548"],fair:["#ffe2c2","#d79f74","#7c4630"],tan:["#f8c795","#b87a4c","#5d3220"],brown:["#d99a68","#8c5534","#3f2016"],deep:["#b9764c","#663a27","#2b1511"],old:["#f7dcc0","#c79a7c","#6b4538"],drown:["#d8f2df","#7ba595","#274a4a"],frost:["#ffffff","#bcd3e2","#4b6484"],ash:["#f6ecea","#c4b0b0","#6a5566"],sand:["#cfe0ea","#7c97ae","#35475c"],silk:["#ffffff","#eadfe4","#8d7c94"],grave:["#e2ece0","#9db0a4","#48584f"],jadey:["#fff0de","#e6bd9c","#8d5c4a"],gilt:["#fff6c0","#e6ab4c","#80481a"]};
const HEAD="M41 46C40 28 51 20 64 20C77 20 88 28 87 46C88 60 84 74 74 83C68 88 60 88 54 83C44 74 40 60 41 46Z",BROAD="M39 46C38 28 50 20 64 20C78 20 90 28 89 46C90 62 88 76 77 85C70 90 58 90 51 85C40 76 38 62 39 46Z",GAUNT="M43 44C42 28 52 20 64 20C76 20 86 28 85 44C85 60 80 74 71 84C66 89 62 89 57 84C48 74 43 60 43 44Z";
/* features. o: skin, head, brow (inner,outer lift), eye colour, lid 0..1, age, mouth, brows colour */
function face(g,r,p,o){
  const m=SK[o.skin],hp=P2(o.head||HEAD),sh=dark(m[2],.15);
  p(P2("M50 72L78 72L80 92C76 100 70 106 64 110C58 106 52 100 48 92Z"),[mix(m[0],m[1],.6),mix(m[1],m[2],.35),m[2]],{n:8,ink:2.6});
  g.save();g.globalAlpha=.55;g.fillStyle=css(dark(m[2],.4));g.fill(P2("M48 80C56 92 72 92 80 78L80 88C70 100 58 100 48 90Z"));g.restore();
  if(!o.noEars)for(const s of[-1,1])p(circ(64+s*24,53,4.5,7),m,{n:2,ink:2.4});
  p(hp,m,{n:26,b:[40,18,92,90],edge:2});
  g.save();g.clip(hp);
  g.fillStyle=css(sh,.42);g.fill(P2("M70 16C80 26 74 40 78 50C74 58 80 66 72 74C70 82 68 90 64 92L96 92L96 16Z"));        /* shaded side */
  g.fillStyle=css("#d8513a",o.blush??.2);g.fill(circ(50,66,8,6));g.fill(circ(78,66,7,6));
  g.fillStyle=css(sh,.5);g.fill(P2("M45 49C48 44 57 44 61 50C57 56 49 56 45 49Z"));g.fill(P2("M68 50C72 44 80 44 84 49C80 56 72 56 68 50Z"));    /* sockets */
  g.fillStyle=css(m[0],.55);g.fill(P2("M61 40L65 40L65 63C62 65 60 62 61 58Z"));g.fillStyle=css(sh,.6);g.fill(P2("M65 46L70 63C70 67 66 68 62 66L65 63Z"));   /* nose */
  if(o.age){g.restore();g.save();g.clip(hp);for(const d of["M50 34C58 31 70 31 78 34","M52 29C60 27 68 27 76 29","M53 62C50 68 50 74 52 78","M76 62C79 68 79 74 77 78","M43 54L48 57M43 58L48 58M86 54L81 57"])line(g,d,1.4,sh,.5*o.age)}
  g.restore();
  if(!o.noEyes){const l=o.lid??.25;for(const s of[-1,1]){if(o.patch===s)continue;const x=64.5+s*11.2,y=50.4;
    if(o.closed){line(g,"M"+(x-6)+" "+y+"q6 5 12 0",2.4,"#14110f",.95);continue}
    const e=P2("M"+(x-6.6)+" "+y+"C"+(x-3)+" "+(y-5.4)+" "+(x+3)+" "+(y-5.4)+" "+(x+6.6)+" "+y+"C"+(x+3)+" "+(y+4)+" "+(x-3)+" "+(y+4)+" "+(x-6.6)+" "+y+"Z");
    g.fillStyle=o.glowEye?css(o.eye):"#f8f1e0";if(o.glowEye){g.save();g.shadowColor=css(o.eye);g.shadowBlur=22;g.fill(e);g.fill(e);g.restore()}else{g.fill(e);g.save();g.clip(e);g.fillStyle=css(o.eye);g.fill(circ(x+.6,y-.4,3.7));g.fillStyle="#14110f";g.fill(circ(x+.6,y-.4,1.9));g.fillStyle="rgba(30,10,10,.35)";g.fillRect(x-8,y-6,16,3.2);g.restore();g.fillStyle="#fff";g.fill(circ(x-.7,y-1.8,1.1))}
    const t=y-4.6+l*6;line(g,"M"+(x-7)+" "+(y-.2)+"Q"+x+" "+(t-1.8)+" "+(x+7)+" "+(y-.4),2.3,"#14110f",.96);if(l>.1){g.fillStyle=css(mix(m[1],m[2],.35));g.fill(P2("M"+(x-6.4)+" "+(y-.8)+"Q"+x+" "+(y-7.5)+" "+(x+6.4)+" "+(y-1)+"Q"+x+" "+(t-2)+" "+(x-6.4)+" "+(y-.8)+"Z"))}}}
  if(o.brow!==null){const b=o.brow||[0,0];line(g,"M58 "+(43+b[0])+"Q52 "+(38+b[1])+" 45 "+(42+b[1]),o.bw||3.2,o.bc||"#3a2018",.96);line(g,"M71 "+(43+b[0])+"Q77 "+(38+b[1])+" 84 "+(42+b[1]),o.bw||3.2,o.bc||"#3a2018",.96)}
  if(o.mouth!==null){const q=o.mouth??0;line(g,"M56 "+(74-q*.6)+"Q64 "+(75+q*1.6)+" 73 "+(73.4-q),2.4,"#4a1c1a",.95);line(g,"M59 78.6Q64 80.6 69 78.4",1.8,m[0],.45)}
}
const strands=(g,list,w,m)=>{for(const d of list){line(g,d,w+3.4,"#120a0c",.95);line(g,d,w,m[1],1);line(g,d,w*.4,m[0],.65)}};
/* an animal eye: warm iris, round or slit pupil, painted lid */
function beastEye(g,x,y,w,h,c,o={}){const e=circ(x,y,w,h);g.fillStyle="#14110f";g.fill(circ(x,y,w+2,h+2));if(o.glow){g.save();g.shadowColor=css(o.glow);g.shadowBlur=26;g.fillStyle=css(c);g.fill(e);g.fill(e);g.restore()}g.save();g.clip(e);const q=g.createRadialGradient(x-w*.2,y-h*.3,0,x,y,w*1.1);q.addColorStop(0,css(lite(c,.6)));q.addColorStop(.6,css(c));q.addColorStop(1,css(dark(c,.55)));g.fillStyle=q;g.fillRect(x-w,y-h,w*2,h*2);g.fillStyle="#14110f";g.fill(circ(x+(o.look||0),y+(o.ly||0),o.slit?w*.24:w*.45,o.slit?h*.8:w*.5));
  if(o.lid){g.fillStyle=css(o.lidc||"#7a4632");g.fillRect(x-w,y-h,w*2,h*2*o.lid);g.fillStyle="rgba(10,4,6,.6)";g.fillRect(x-w,y-h+h*2*o.lid,w*2,h*.22)}g.restore();g.fillStyle="#fff";g.fill(circ(x-w*.32+(o.look||0),y-h*.28+(o.lid||0)*h*.7,w*.2))}
/* everybody who talks is painted in 3p-faces.js (PF). A portrait hung up here in this old way is only used when there is none over there */
const PT={};
const ptCache={},ptKey=n=>{n=String(n||"").toLowerCase();if(PT[n]||PF[n])return n;
  for(const id in NB.classes||{}){const h=(NB.classes[id].heroName||"").toLowerCase();if(h&&(PT[id]||PF[id])&&(h===n||h.split(" ")[0]===n))return id}
  const m=[["wukong","monk"],["monkey","monk"],["bajie","warrior"],["pigsy","warrior"],["zhu","warrior"],["wujing","paladin"],["sandy","paladin"],["sanzang","priest"],["tripitaka","priest"],["pilgrim","priest"],["iron fan","mage"],["ironfan","mage"],["white bone","rogue"],["whitebone","rogue"],["erlang","hunter"],["cui","warlock"],["judge","warlock"],["earth","earth"],["tudi","earth"],["keeper","earth"],["turtle","turtle"],["guanyin","guanyin"],["bodhisattva","guanyin"],["silver horn","silverhorn"],["gold horn","goldhorn"],["green lion","greenlion"],["azure lion","azurelion"],["elephant","whiteelephant"],["golden-winged","goldenroc"],["hundred-eyed","hundredeyes"],["miraculous","goldfish"],["goldfish","goldfish"],["bull","bull"],["brow","brows"],["ox-head","ox"],["ox head","ox"],["oxhead","ox"],["creditor","ox"],["boss0","goldfish"],["boss1","bull"],["boss2","brows"]].find(q=>n.includes(q[0]));return m?m[1]:"hood"};
/* a head study: ink line, grey wash, and just enough colour to tell skin from silk */
function portrait(name){
  const k=ptKey(name);if(ptCache[k])return ptCache[k];if(PF[k])return ptCache[k]=pfPaint(k);   /* 3p-faces.js */
  const c=soft(320),g=c.getContext("2d"),d=PT[k],seed=hash("pt"+k),r=NB.rng(seed+1),S=NB.SCHOOLS[d.sc];g.scale(2.5,2.5);
  inkCtx(S,"steel",.6,()=>{
    ground(g,S,"steel",seed);
    /* one wide round stroke behind the head, in the colour of the hero */
    const P=[],a0=r()*6.283,pc=PIG[d.sc]||INK3;for(let i=0;i<=14;i++){const a=a0+i/14*5.7;P.push([64+Math.cos(a)*53,60+Math.sin(a)*52,i===0?5:i===14?3:11+Math.sin(i*1.3)*3.4])}g.save();g.globalCompositeOperation="multiply";const w=g.createRadialGradient(64,60,10,64,60,56);w.addColorStop(0,css(pc,.05));w.addColorStop(.86,css(pc,.24));w.addColorStop(1,css(pc,0));g.fillStyle=w;g.fillRect(0,0,128,128);hairs(g,r,P,pc,{dry:.45,gap:.08,s:1.3,a:.6});g.restore();
    const o=soft(320),h=o.getContext("2d");h.scale(2.5,2.5);h.translate(6.4,7);h.scale(.9,.95);LINEW=.76;d.f((p,m,q)=>form(h,r,p,mat(m,S),q),h,r);LINEW=1;weather(o,seed,{wob:1.5,dry:0,grain:.4});g.drawImage(o,0,0,128,128)});
  g.setTransform(2.5,0,0,2.5,0,0);finishIcon(g,S,seed);return ptCache[k]=c;
}
const ptUrls={};const portraitUrl=n=>{const k=ptKey(n);return ptUrls[k]||(ptUrls[k]=portrait(k).toDataURL())};
NB.icons.portrait=portrait;
/* ================================================================ faces of the heroes
   Drawn like a book illustration, on a field of 256 x 256: big soft shapes, one warm shadow on clean skin, contours that
   swell on the shaded side and thin out in the light. A shape is a list of points "x y, x y, ..."; a "!" makes a corner. */
const PF={},PFK={};let pfPaint=null;   /* PFK: the parts, for the faces in 3q-faces2.js */
/* the list of heroes shows them no bigger than a coin: closer to the face, made small in clean steps */
const pfCrop={warlock:[128,122,216],druid:[126,134,206],shaman:[126,132,206],deathknight:[128,130,196],demonhunter:[128,122,200],monk:[124,120,196],evoker:[128,116,200],warrior:[126,122,196],paladin:[129,122,186],mage:[128,112,180],rogue:[127,122,180],hunter:[127,112,190],priest:[130,116,190]},pfSmalls={};
const pfSmallUrl=k=>{if(pfSmalls[k])return pfSmalls[k];const p=portrait(k),[x,y,z]=pfCrop[k]||[128,128,240],u=p.width/256;let s=p,q=[(x-z/2)*u,(y-z/2)*u,z*u,z*u];for(const n of[208,104]){const c=cv(n),g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(s,...q,0,0,n,n);s=c;q=[0,0,n,n]}return pfSmalls[k]=s.toDataURL()};
{
const num=s=>s.split(",").map(t=>{const a=t.replace("!","").trim().split(/\s+/).map(Number);a.c=t.includes("!");return a});
const gap=(p,q)=>Math.max(.05,Math.sqrt(Math.hypot(p[0]-q[0],p[1]-q[1])));
/* a smooth line through all points (every value of a point is carried along, the third is the width of a brush) */
function flat(P,closed,m=8){
  const n=P.length,out=[],N=closed?n:n-1,K=P[0].length;
  for(let i=0;i<N;i++){const b=P[i],c=P[(i+1)%n],a=!b.c&&(closed||i>0)?P[(i-1+n)%n]:null,d=!c.c&&(closed||i<N-1)?P[(i+2)%n]:null,d1=gap(b,c),d0=a?gap(a,b):0,d2=d?gap(c,d):0,A=[],B=[];
    for(let k=0;k<K;k++){const e=c[k]-b[k];let u=a?((b[k]-a[k])/d0-(c[k]-a[k])/(d0+d1)+e/d1)*d1:null,v=d?(e/d1-(d[k]-b[k])/(d1+d2)+(d[k]-c[k])/d2)*d1:null;if(u===null&&v===null)u=v=e;else if(u===null)u=1.5*e-.5*v;else if(v===null)v=1.5*e-.5*u;A.push(u);B.push(v)}
    for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t;out.push(b.map((y,k)=>(2*t3-3*t2+1)*y+(t3-2*t2+t)*A[k]+(3*t2-2*t3)*c[k]+(t3-t2)*B[k]))}}
  if(!closed)out.push(P[n-1]);return out;
}
const path=a=>{const p=new Path2D();a.forEach((q,i)=>p[i?"lineTo":"moveTo"](q[0],q[1]));return p};
const S=(s,f)=>{let P=typeof s==="string"?num(s):s;if(f)P=P.map(q=>{const r=[-q[0],...q.slice(1)];r.c=q.c;return r});const a=flat(P,true),p=path(a);p.closePath();return{a,p}};
const O=(x,y,r,ry=r,rot=0)=>{const a=[],n=36,c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<n;i++){const t=i/n*6.2832,u=Math.cos(t)*r,v=Math.sin(t)*ry;a.push([x+u*c-v*s,y+u*s+v*c])}const p=path(a);p.closePath();return{a,p}};
const norm=(a,i,closed)=>{const n=a.length,p=a[closed?(i-1+n)%n:Math.max(0,i-1)],q=a[closed?(i+1)%n:Math.min(n-1,i+1)],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]};

/* the hand that paints. k: pixels for one unit */
function hand(g,k){
  const q={g,k};
  const paint=(sh,c,o)=>{if(!Array.isArray(c))return c;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of sh.a){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
    const cx=(x0+x1)/2,cy=(y0+y1)/2,an=o&&o.ang!==undefined?o.ang:1.25,r=(Math.abs(Math.cos(an))*(x1-x0)+Math.abs(Math.sin(an))*(y1-y0))/2,G=g.createLinearGradient(cx-Math.cos(an)*r,cy-Math.sin(an)*r,cx+Math.cos(an)*r,cy+Math.sin(an)*r);c.forEach((e,i)=>G.addColorStop(o&&o.st?o.st[i]:i/(c.length-1),e));return G};
  /* the next shape is painted far outside the picture and only its blurred shadow falls into it: a blur that costs no more than the shape itself */
  const far=(px,c)=>{const M=g.getTransform();M.e-=4000;g.setTransform(M);g.shadowOffsetX=4000;g.shadowBlur=px*2;g.shadowColor=c;g.fillStyle="#000";g.strokeStyle="#000"};
  q.fill=(sh,c,o)=>{g.fillStyle=paint(sh,c,o);g.fill(sh.p)};
  /* contour of a shape: thin towards the light (above left), full away from it */
  q.ink=(sh,w=3,c="#1c1411",o={})=>{const a=sh.a,n=a.length;let A=0;for(let i=0;i<n;i++){const p=a[i],r=a[(i+1)%n];A+=p[0]*r[1]-r[0]*p[1]}const z=A>0?-1:1,L=[],R=[],mn=o.min??.42;
    for(let i=0;i<n;i++){const m=norm(a,i,true),d=(m[0]*.5+m[1]*.86)*z,e=w*(mn+(1-mn)*Math.max(0,Math.min(1,.5+d*.62)))/2;L.push([a[i][0]+m[0]*e,a[i][1]+m[1]*e]);R.push([a[i][0]-m[0]*e,a[i][1]-m[1]*e])}
    const p=path(L);p.closePath();R.reverse().forEach((t,i)=>p[i?"lineTo":"moveTo"](t[0],t[1]));p.closePath();g.fillStyle=c;g.fill(p)};
  /* one brush stroke with its own weight at every point: "x y w, x y w" */
  q.br=(s,c="#1c1411",a=1,o={})=>{let P=typeof s==="string"?num(s):s;if(o.flip)P=P.map(t=>{const r=[-t[0],...t.slice(1)];r.c=t.c;return r});const f=flat(P,false,o.m||8),L=[],R=[];f.forEach((p,i)=>{const m=norm(f,i,false),e=Math.max(.05,p[2])/2;L.push([p[0]+m[0]*e,p[1]+m[1]*e]);R.push([p[0]-m[0]*e,p[1]-m[1]*e])});const p=path(L.concat(R.reverse()));p.closePath();g.save();g.globalAlpha*=a;g.fillStyle=c;g.fill(p);const e0=f[0],e1=f[f.length-1];for(const e of[e0,e1])if(e[2]>1.2){g.beginPath();g.arc(e[0],e[1],e[2]/2,0,7);g.fill()}g.restore()};
  /* the same line several times, side by side */
  q.clip=(sh,f)=>{g.save();g.clip(sh.p);f();g.restore()};
  q.at=(x,y,s,deg,f)=>{g.save();g.translate(x,y);g.rotate(deg/57.2958);g.scale(s,s);const o=q.k;q.k=o*s;f();q.k=o;g.restore()};
  /* a soft area without an edge. mode multiply = shadow, screen = light */
  q.soft=(sh,c,a,b,mode="multiply")=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;if(b)far(b*q.k,c);else g.fillStyle=c;g.fill(sh.p);g.restore()};
  q.glow=(x,y,r,c,a,mode="multiply",ry)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.translate(x,y);if(ry)g.scale(1,ry/r);const G=g.createRadialGradient(0,0,0,0,0,r);G.addColorStop(0,css(c,1));G.addColorStop(.5,css(c,.55));G.addColorStop(1,css(c,0));g.fillStyle=G;g.fillRect(-r,-r,r*2,r*2);g.restore()};
  /* a whole form: colours from light to dark, a soft dark side, a light rim, contour. in: what is painted on it */
  q.form=(sh,c,w=3,o={},f)=>{q.fill(sh,c,o);g.save();g.clip(sh.p);if(o.sh!==0){g.globalCompositeOperation="multiply";const w=o.sw||9;g.strokeStyle=o.sc||css(dark(c[c.length-1],.2),1);g.globalAlpha=(o.sh??.34)*(o.sc?.34:1);g.save();g.translate(-w*.45,-w*.6);
      if(w>6.5){g.lineWidth=w*2;far(w*.55*q.k,g.strokeStyle);g.stroke(sh.p)}else{g.globalAlpha*=.5;for(const e of[2.5,1.3]){g.lineWidth=w*e;g.stroke(sh.p)}}   /* a real blur only where one can see it: it is what costs time */
      g.restore();g.globalAlpha=1}g.globalCompositeOperation="source-over";if(f)f();g.restore();if(w)q.ink(sh,w,o.ink||"#1c1411",o)};
  /* rice paper shows through everything painted so far, not through what comes later (the skin) */
  q.paper=(a=.5)=>{g.save();g.globalCompositeOperation="source-atop";g.setTransform(.8,0,0,.8,0,0);g.globalAlpha=a;g.globalCompositeOperation="multiply";g.fillStyle=g.createPattern(paperTile(),"repeat");g.fillRect(0,0,1e3,1e3);g.restore()};
  return q;
}
/* ---- parts of a face. s: -1 the eye on the left of the picture, 1 the one on the right */
function eye(q,x,y,w,h,s,o){
  const g=q.g,t=o.tilt??2,up=h*.6*(1-(o.lid||0)*.62),dn=h*.4*(1-(o.sq||0)),ix=x-s*w/2,iy=y+(o.in??1.6),ox=x+s*w/2,oy=y-t,L=o.line||"#1a0f10";
  const top=[[ix,iy],[x-s*w*.24,y-up*.86+(o.in??1.6)*.2],[x+s*w*.08,y-up-t*.35],[x+s*w*.36,y-up*.6-t*.85],[ox,oy]];
  const P=top.map(p=>p.slice());P.push([x+s*w*.26,y+dn*.82-t*.3],[x-s*w*.1,y+dn]);P[0].c=P[4].c=true;const sh=S(P);
  if(o.shadow)q.soft(S([[ix-s*1,iy-1],[x-s*w*.2,y-up-5],[x+s*w*.3,y-up-5.5-t*.6],[ox+s*5,oy-4],[ox+s*2,oy+2],[x,y-up+1]]),o.shadow,o.sa??.5,1.8);
  q.fill(sh,["#d8c6bb","#fdf8ee","#fffdf6"],{ang:1.57,st:[0,.42,1]});
  const r=h*(o.r||.56),cx=x+(o.look?o.look[0]:0),cy=y+dn-r*.98+(o.look?o.look[1]:0)+.4,I=o.iris;
  q.clip(sh,()=>{const c=O(cx,cy,r*(o.nar||.96),r);const G=g.createLinearGradient(cx,cy-r,cx,cy+r);G.addColorStop(0,I[0]);G.addColorStop(.42,I[1]);G.addColorStop(1,I[2]);g.fillStyle=G;g.fill(c.p);
    g.save();g.clip(c.p);const H=g.createRadialGradient(cx,cy+r*.72,0,cx,cy+r*.6,r*.85);H.addColorStop(0,css(I[2],.95));H.addColorStop(1,css(I[2],0));g.fillStyle=H;g.fill(c.p);g.restore();
    g.lineWidth=h*.055;g.strokeStyle=css(I[0],.9);g.stroke(c.p);g.fillStyle=o.pup||"#120c10";g.beginPath();if(o.slit)g.ellipse(cx,cy,r*.2,r*.62,0,0,7);else g.arc(cx,cy,r*.42,0,7);g.fill();
    q.soft(S([[ix-s*2,iy-up-4],[ox+s*2,oy-up-4],[ox,oy+h*.13],[x+s*w*.1,y-up+h*.23],[x-s*w*.24,y-up*.8+h*.2],[ix,iy+1]]),"#5a3440",o.shd??.42,.7);
    g.fillStyle="rgba(255,255,255,.96)";g.beginPath();const hi=o.hi||1.14;g.ellipse(cx-r*.34,cy-r*.32,r*.25*hi,r*.29*hi,0,0,7);g.fill();g.fillStyle="rgba(255,255,255,.62)";g.beginPath();g.arc(cx+r*.4,cy+r*.42,r*.15*hi,0,7);g.fill()});
  const W=o.lw||h*.24;q.br(top.map((p,i)=>[p[0],p[1],W*[.22,.62,.92,1.12,.9][i]]).concat([[ox+s*W*(o.fl??1.1),oy-W*(o.fu??.55),.15]]),L);
  if(o.lash)for(const e of[[.36,.62,1],[.22,.95,.8]])q.br([[x+s*w*e[0],y-up*e[1]-t*.7,W*.6],[x+s*(w*e[0]+3.4*o.lash),y-up*e[1]-t*.7-3*o.lash*e[2],.1]],L);
  if(o.crease!==0)q.br(top.map((p,i)=>[p[0]+s*(i===4?1:0),p[1]-(o.cg||h*.27)-[-.4,.5,.6,.4,-.6][i],[.1,.9,1.1,.9,.1][i]]),o.cl||"#7c4030",o.crease??.6);
  q.br([[x-s*w*.12,y+dn+.5,.1],[x+s*w*.22,y+dn*.86+.4-t*.3,h*.055],[ox-s*.6,oy+1,.1]],o.ll||"#6a342a",.65);
  if(o.bag)q.br([[ix+s*2,iy+dn+2,.1],[x,y+dn+4,1],[x+s*w*.3,y+dn+2,.1]],o.cl||"#7c4030",o.bag);
}
/* closed eye: one calm line */
const brow=(q,s,c,a=1)=>q.br(s,c,a);
function mouth(q,x,y,w,o={}){
  const u=o.up??1.5,l=y-u-(o.l||0),r=y-u-(o.r||0),c=o.line||"#5a2018",h=o.h||3.4;
  if(o.lip){q.fill(S([[x-w*.44,l+.4],[x-w*.2,y-h*.9],[x-.2,y-h*.55],[x+w*.2,y-h*.9],[x+w*.44,r+.4],[x+w*.2,y+.9],[x,y+1.4],[x-w*.2,y+.9]].map((p,i)=>{p.c=i===0||i===4;return p})),o.lip[0]);
    q.fill(S([[x-w*.42,l+.8],[x-w*.18,y+1],[x,y+1.4],[x+w*.18,y+1],[x+w*.42,r+.8],[x+w*.2,y+h*1.25],[x,y+h*1.55],[x-w*.2,y+h*1.25]].map((p,i)=>{p.c=i===0||i===4;return p})),o.lip[1]);
    q.glow(x-w*.06,y+h*.86,w*.16,"#ffffff",.55,"screen",h*.36)}
  else q.soft(S([[x-w*.26,y+h*1.5],[x,y+h*1.3],[x+w*.26,y+h*1.5],[x,y+h*2.3]]),o.sh||"#c98468",.6,1);
  q.br([[x-w/2,l,.3],[x-w*.3,(l+y)/2+.5,1.1],[x-w*.12,y+.5,1.9],[x,y+1.1,1.5],[x+w*.12,y+.5,1.9],[x+w*.3,(r+y)/2+.5,1.1],[x+w/2,r,.3]],c,1);
}
/* a lock of hair that grows out of the mass: painted without an edge at its root, a contour that starts thin, one light */
function lock(q,x,y,l,w,a,F,b=0,li="#ffcf8e",ink="#1c1411"){q.at(x,y,1,a,()=>{const A=[[-w*.5,2],[-w*.6+b*.15,-l*.34],[-w*.34+b*.55,-l*.72],[b,-l]],B=[[b,-l],[w*.34+b*.5,-l*.66],[w*.58+b*.1,-l*.3],[w*.5,2]],P=A.concat(B.slice(1)).map(p=>p.slice());P[0].c=P[3].c=P[6].c=true;const s=S(P),g=q.g,G=g.createLinearGradient(-w*.5,-l,w*.5,0);G.addColorStop(0,F[0]);G.addColorStop(.55,F[1]);G.addColorStop(1,css(F[1],0));g.fillStyle=G;g.fill(s.p);
  g.globalAlpha=.42;g.fillStyle=F[2];g.fill(S([[b,-l],[w*.34+b*.5,-l*.66],[w*.58+b*.1,-l*.3],[w*.5,-l*.06],[w*.2,-l*.3],[w*.12+b*.5,-l*.66]].map((p,i)=>{p.c=!i||i===3;return p})).p);g.globalAlpha=1;
  q.br([[A[0][0],-l*.02,.3],[A[1][0],A[1][1],.9],[A[2][0],A[2][1],1.6],[b,-l,1.4]],ink);q.br([[b,-l,1.4],[B[1][0],B[1][1],2.4],[B[2][0],B[2][1],1.6],[B[3][0],-l*.02,.3]],ink);q.br([[-w*.3,-l*.2,.3],[-w*.3+b*.2,-l*.45,w*.13],[-w*.1+b*.7,-l*.78,.3]],li,.75)})}
const INK_="#1c1411";

/* ================================================================ the thirteen */
/* Sun Wukong: heart of a face in russet fur, golden eyes, one brow up; he has already thought of something */
PF.monk={ring:"#b8432a",wash:"#e6a34a",f(q){const g=q.g,F=["#f0a055","#c9642c","#84371a"],SKN=["#fff8ea","#fee9d0","#f6cda8"];
  /* the staff over his shoulder */
  q.at(196,96,1,24,()=>{q.form(S("-6 -120!, 6 -120!, 6 190!, -6 190!"),["#6a6470","#2f2a33","#17131a"],2.6,{ang:0,sh:0});q.form(S("-8 -122!, 8 -122!, 8 -86!, -8 -86!"),["#fff0b0","#eeb443","#a8651c"],2.6,{ang:0,sh:0});q.br("-8 -92 2, 8 -92 2","#7a4414");q.br("-3 -118 1.6, -3 -98 1.6","#fffbe0",.8)});
  /* jacket */
  robe(q,["#f6cb6a","#dc9f38","#a5661f"],{},()=>{folds(q,"#7a4412","#ffe6a0");q.at(204,246,1,10,()=>{q.form(S("-14 -11!, 13 -12!, 14 12!, -13 13!"),["#7f9cc0","#3f5c86","#243a5c"],1.8,{sh:.2,sw:3});q.br("-16 -5 1.6, -10 -6 1.6","#fff0c8");q.br("-15 5 1.6, -9 4 1.6","#fff0c8");q.br("10 -6 1.6, 16 -7 1.6","#fff0c8")})});
  q.form(S("92 196!, 128 240, 166 196!, 180 206!, 134 262!, 118 262!, 80 206!"),["#fffaf0","#f1e2c4","#cdb78e"],2.6);
  q.form(S("96 192!, 160 192!, 146 220, 128 240!, 110 220"),F,0);
  q.br("112 212 .3, 118 222 2, 118 232 .3","#6b2a14",.7);q.br("142 212 .3, 138 222 2, 136 232 .3","#6b2a14",.7);
  q.paper(.45);
  q.at(126,124,1.12,-5,()=>{
    /* ears */
    for(const s of[-1,1]){const x=s*59-2;q.form(O(x,-4,17,19,s*.2),F,3);q.fill(O(x+s*.6,-3,10.5,12.5,s*.2),["#f6b79a","#d98468"]);q.soft(O(x-s*4,-6,7,10),"#a8503a",.6,2)}
    /* fur */
    const fur=S("-2 -78, 22 -76, 42 -64, 55 -44, 59 -20, 57 4, 56 26, 46 46, 28 60, 0 66, -28 60, -48 46, -58 26, -59 4, -61 -20, -56 -44, -44 -64, -24 -76");
    q.form(fur,F,3,{sw:14,sh:.4},()=>{q.soft(S("-54 -40, -20 -78, 20 -80, 0 -62, -30 -50"),"#ffd08a",.5,5,"screen");for(const d of["50 -30 .3, 54 -10 2, 52 8 .3","-54 -26 .3, -58 -8 2, -56 8 .3"])q.br(d,"#6b2a14",.7)});
    for(const[x,y,l,w,a,b]of[[-44,-46,36,24,-24,12],[-31,-54,42,28,-10,14],[35,-56,36,28,38,10],[17,-60,42,30,24,13],[-10,-58,50,34,6,15]])lock(q,x,y,l,w,a,F,b);
    for(const[x,y,l,w,a,b]of[[56,10,34,26,152,-13],[-59,8,34,26,-152,13],[50,28,42,30,160,-13],[-53,27,42,30,-160,13],[37,44,42,32,168,-10],[-40,43,42,32,-168,10],[-19,54,38,30,-176,6],[18,55,36,28,176,-6],[-2,58,34,24,180,-3]])lock(q,x,y,l,w,a,F,b);
    /* the face */
    const f=S("-5 -25!, 6 -36, 24 -38, 40 -28, 44 -8, 39 8, 36 20, 36 34, 27 51, 8 60, -12 60, -30 51, -38 35, -38 20, -43 8, -49 -8, -46 -28, -32 -38, -15 -36");
    q.fill(f,SKN,{ang:1.4});
    q.clip(f,()=>{q.soft(S("-60 -60, 60 -60, 52 -24, 22 -29, -4 -16, -30 -29, -54 -20"),"#dd9264",.6,3.4);q.soft(S("50 -40, 62 0, 40 70, 0 72, 26 44, 32 20, 36 0"),"#e09a70",.62,6);
      q.glow(-29,8,19,"#ee6a48",.46);q.glow(26,8,19,"#ee6a48",.46);                      /* warm round the eyes */
      q.glow(-6,36,34,"#fffdf6",1,"screen",24);q.glow(-6,40,24,"#fffdf6",.7,"screen",15);q.glow(-6,-12,20,"#fffdf6",.5,"screen",22)});
    q.ink(f,1.8,"#7a3018");for(const d of["-46 -22 1.6, -41 -20 .2","-49 -10 1.8, -42.6 -9.4 .2","-47 1 1.6, -41.6 .4 .2","-39 20 1.6, -34 18.4 .2","-39.4 30 1.8, -33.4 27 .2","-34 44 1.6, -29.6 40 .2","41 -22 1.6, 36 -20 .2","45 -10 1.8, 38.6 -9.4 .2","42 1 1.6, 37 .6 .2","37 20 1.6, 32 18.6 .2","37 31 1.8, 31.4 28 .2","30 46 1.6, 26 41.6 .2","-26 -38 1.6, -24 -33 .2","16 -38 1.6, 15 -33 .2","28 -36 1.6, 25.6 -31.4 .2"])q.br(d,F[1],.55);
    /* muzzle */
    q.br("-29 26 .2, -33 35 1.4, -29 44 .2","#c67c58",.5);q.br("25 25 .2, 29 34 1.4, 25 43 .2","#c67c58",.5);
    q.soft(S("-14 23, -5 18, 4 23, 1 28, -11 28"),"#d07a58",.6,1.4);
    q.br("-12.5 22.5 .4, -10 25 2.6, -7.5 24.6 .4","#6b2a18");q.br("2.5 22.5 .4, .4 25 2.6, -2.2 24.6 .4","#6b2a18");q.br("-14 17 .2, -13.6 20 1.2, -15 23 .2","#a85a3c",.6);
    /* the smile, higher on one side */
    q.br("-24 35 .4, -17 40.6 1.7, -5 43.2 2.3, 9 41 2, 19 34.4 1.5, 22 29.6 .4","#5a1d14");q.br("20 27 .2, 23.4 29 1.7, 23.6 33 .2","#5a1d14",.9);q.br("-26 33 .2, -25 36 1.2, -22 38 .2","#5a1d14",.7);
    q.fill(S("9 41!, 14 38.2!, 13.4 44!"),"#fffaf0");q.br("9 41.2 .6, 13.2 44.2 1.1, 14.4 38 .6","#5a1d14");q.br("-12 50 .2, -4 52 1.6, 5 50 .2","#d08a68",.7);
    /* eyes */
    const E={tilt:4.2,lid:.12,iris:["#a8560a","#f6aa1a","#fff08c"],look:[1.2,0],hi:1.45,shd:.3,r:.56,line:"#2a100c",cl:"#a04a30",cg:4.2,fl:1,fu:.4};
    eye(q,-25,0,25,18,-1,E);eye(q,19,0,26,18.6,1,{...E,tilt:4.8});
    q.br("-8 -15 1.4, -20 -18.6 5.4, -34 -18 4.6, -44 -12 .4","#5a2412");q.br("4 -18 1.6, 16 -26 5.8, 31 -27.4 4.8, 42 -20 .4","#5a2412");
    /* the band and its two curls */
    const b=S("-60 -40!, -34 -56, 0 -61, 32 -57, 57 -42!, 55 -31!, 30 -45, 0 -49, -32 -44, -58 -29!");q.soft(S("-58 -36, 0 -52, 56 -36, 54 -26, 0 -42, -56 -24"),"#7a2c12",.6,2.4);
    q.form(b,["#fff3b8","#f3bf4a","#b06a1e"],2.8,{sh:.2,sw:5},()=>q.br("-54 -39 .4, -30 -52 2.2, 0 -57.4 2.4, 24 -54.6 .4","#fffce8",.9));
    for(const s of[-1,1])q.br([[-1.6+s*1.5,-48,3.4],[-1.6+s*7,-46.4,4],[-1.6+s*13,-51,4],[-1.6+s*11.6,-57.4,3.4],[-1.6+s*6.4,-57,2.6],[-1.6+s*6.8,-53,1.6]],"#5e3210");
    for(const s of[-1,1])q.br([[-1.6+s*1.5,-48,1.8],[-1.6+s*7,-46.8,2.2],[-1.6+s*12.6,-51,2.2],[-1.6+s*11.2,-57,1.8],[-1.6+s*6.8,-56.6,1.2]],"#ffe486");
  })}};

/* Tang Sanzang: twenty-five, shaved head, a face that has decided to be kind */
PF.priest={ring:"#b07a22",wash:"#f2cf7c",f(q){const g=q.g,SKN=["#fff1df","#fde0c4","#efbf9b"];
  /* the woven hat on his back, like a quiet halo */
  q.form(O(134,112,103,101),["#efdca6","#cfb26a","#93763a"],3.4,{sw:16},()=>{for(let i=0;i<30;i++){const a=i/30*6.283;q.br([[134+Math.cos(a)*50,112+Math.sin(a)*49,.6],[134+Math.cos(a)*97,112+Math.sin(a)*95,1.6]],"#7c6230",.32)}g.lineWidth=1.4;g.strokeStyle="rgba(255,244,206,.5)";for(const r of[72,86]){g.beginPath();g.ellipse(134,112,r,r*.98,0,0,7);g.stroke()}});
  g.lineWidth=7;g.strokeStyle="#c9542c";g.beginPath();g.ellipse(134,112,98,96,0,0,7);g.stroke();g.lineWidth=1.2;g.strokeStyle="#f6b27a";g.beginPath();g.ellipse(133,111,99.5,97.5,0,2.6,5.2);g.stroke();
  /* white robe, persimmon cloth over one shoulder */
  robe(q,["#fffefa","#f8f0e0","#d2c4ae"],{},()=>folds(q,"#a08e74","#ffffff"));
  q.form(S("160 200!, 178 209, 205 217, 226 228, 239 243, 245 262!, 58 262!, 96 250, 130 230, 150 212"),["#fb9f58","#e26c30","#a8401c"],3,{},()=>{for(const d of["172 208 1, 150 234 2, 112 262 2","204 218 1, 190 240 2, 170 262 2","134 232 .8, 152 246 2, 158 262 2","176 212 .8, 198 226 2, 212 248 2, 216 262 2"])q.br(d,"#ffdb94",.95);q.br("188 214 .3, 172 238 3, 148 262 .6","#7c2a12",.4)});
  q.form(S("98 198!, 128 238, 162 198!, 172 206!, 134 258!, 122 258!, 86 208!"),["#ffffff","#f6eedd","#d8c9ae"],2.4);
  q.paper(.4);
  /* neck */
  q.form(S("104 164!, 154 164!, 154 196, 160 204!, 130 240!, 98 204!, 104 194"),["#f7cfae","#f0bf98"],0,{},()=>q.soft(S("96 160, 164 160, 160 186, 136 206, 112 200, 98 184"),"#c77f5c",.7,3));
  q.br("104 178 .4, 104 194 2.2, 97 205 1","#5a2c20");q.br("154 178 .4, 154 194 2.6, 162 205 1.2","#5a2c20");
  /* beads */
  for(let i=0;i<9;i++){const t=i/8,x=92+t*80,y=212+Math.sin(t*3.1416)*38;q.form(O(x,y,6.2),i===4?["#ff8a66","#c23a28","#7a1c18"]:["#a8744c","#6a402a","#3a2016"],1.8,{sh:0});q.fill(O(x-2,y-2.2,1.5),"rgba(255,240,215,.75)")}
  q.at(128,120,1.12,4,()=>{
    /* ears with the long lobes of a good omen */
    q.form(S("44 -8, 52 -13, 58 -4, 55 12, 52 24, 47 26, 44 16"),SKN,2.2,{ink:"#5a2c20",sh:.2,sw:5});q.br("50 -6 .3, 53 0 1.4, 50 10 .3","#c07a5a",.8);
    q.form(S("-50 -8, -55 -12, -59 -2, -56 12, -53 22, -49 22, -47 12"),SKN,2,{ink:"#5a2c20",sh:.2,sw:5});
    const f=S("-2 -71, 22 -68, 42 -53, 49 -29, 48 -4, 45 14, 37 34, 23 51, 8 61, -3 63, -14 60, -30 47, -42 29, -46 12, -48 -4, -51 -28, -45 -51, -27 -66");
    q.fill(f,SKN,{ang:1.35});
    q.clip(f,()=>{q.soft(S("30 -80, 70 -60, 70 40, 20 80, 0 70, 30 44, 40 14, 40 -20, 36 -50"),"#e8a67e",.62,7);
      /* where the hair would be */
      q.soft(S("-60 -90, 60 -90, 58 -4, 49 -14, 46 -34, 28 -46, -4 -43, -34 -46, -48 -34, -52 -10, -58 -4"),"#a9a3b2",.5,4);q.glow(-20,-56,22,"#ffffff",.6,"screen",10);
      q.glow(-30,20,17,"#f08a72",.34);q.glow(24,20,18,"#f08a72",.34);
      q.soft(S("-18 -8, -10 -12, -10 4, -16 8"),"#e2a280",.4,2);q.soft(S("-10 49, -4 48, 4 49, -3 51.6"),"#dc9c7c",.6,1)});
    q.ink(f,2.5,"#4a221a");
    /* nose, mouth */
    nose(q,-7,23.6,1.02,"#dc9c7c","#8f5040",{sa:.6,sb:2,na:.58,hi:.5});
    mouth(q,-6,40,24,{up:2.6,lip:["#e08a78","#f2ad9c"],h:3.6,line:"#84382a"});
    /* eyes, calm, a little lowered */
    const E={tilt:1.6,lid:.34,iris:["#3a1c10","#80492a","#d89a5c"],look:[-.8,.4],r:.6,line:"#2a1614",cg:3.8,shd:.4,fl:.45,fu:.1};
    eye(q,-29,0,21.5,15,-1,E);eye(q,16,0,24,15.5,1,E);
    q.br("-16 -13 1, -26 -17.4 4, -38 -16.4 3.2, -46.5 -10.4 .3","#33201c");q.br("4 -13.4 1, 15 -18.4 4.2, 28 -17.6 3.4, 38.6 -11 .3","#33201c");
    /* a small mark */
    q.fill(O(-7,-31,2.4,3),["#e2563c","#a82a20"]);
  });
  /* the ringed staff */
  q.at(222,120,1,7,()=>{q.form(S("-3.6 -40!, 3.6 -40!, 4 150!, -4 150!"),["#d99a5c","#8f552c","#5a3018"],2.4,{ang:0,sh:0});
    const ring=(x,y,a,b,w)=>{g.lineCap="round";g.lineWidth=w+3;g.strokeStyle=INK_;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.stroke();g.lineWidth=w;g.strokeStyle="#e9ad3e";g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.stroke();g.lineWidth=w*.4;g.strokeStyle="#fff2b8";g.beginPath();g.ellipse(x-.6,y-.6,a,b,0,3,5);g.stroke()};
    for(const[x,y]of[[-22,-50],[22,-50],[-19,-36],[19,-36]])ring(x,y,5,7.5,1.8);ring(0,-64,20,25,4.6);q.form(S("0 -84!, 5 -74, 3 -66, 7 -58, 4 -46, 0 -38, -4 -46, -7 -58, -3 -66, -5 -74"),["#fff2b8","#e9ad3e","#a8661c"],2,{sh:0,ang:0});q.form(S("0 -106!, 6 -94, 0 -88!, -6 -94"),["#fff2b8","#e9ad3e"],2,{sh:0})})}};

/* Princess Iron Fan: the leaf behind her like a second moon, and an eyebrow that has heard enough */
PF.mage={ring:"#38764e",wash:"#9fce8a",f(q){const g=q.g,SKN=["#fff2e6","#fee2cf","#f3c0a4"],H=["#4a5468","#262a3a","#12131c"],LF=["#a9dc72","#4fa44a","#1e6a3a"];
  /* the fan */
  q.at(150,150,1,14,()=>{const l=S("0 -186!, 34 -160, 62 -118, 71 -96!, 52 -84!, 76 -80!, 81 -46, 80 -26!, 58 -14!, 79 -6!, 74 14, 54 40, 0 60, -54 40, -76 0, -80 -56, -66 -112, -34 -160");q.form(l,["#c3ea86","#5cb14c","#227040"],3.4,{sw:18},()=>{for(let i=0;i<9;i++){const y=30-i*22;for(const s of[-1,1])q.br([[0,y,2.6],[s*40,y-20,2],[s*84,y-54,.6]],"#1d6438",.55)}q.br("0 60 5, 0 -60 4, 0 -186 1","#e9f7b0",.95)});
  });
  /* hair behind */
  q.form(S("128 34, 172 44, 192 84, 192 130, 200 176, 212 214, 196 236!, 60 236!, 46 212, 58 172, 64 128, 62 84, 86 44"),H,3.2,{sw:14});
  /* dress: green, white inside, a collar of leaves */
  robe(q,["#48b088","#1f7f5d","#0f4a3a"],{d:"22 262!, 28 242, 42 228, 62 219, 84 212, 101 202, 128 214, 157 202, 176 212, 198 219, 218 228, 230 242, 236 262!"},()=>folds(q,"#08332a","#8ed8b0"));
  q.form(S("98 196!, 128 240, 160 196!, 172 208!, 134 262!, 122 262!, 86 208!"),["#ffffff","#f6eee0","#d2c4aa"],2.4);
  for(const[x,y,a,s]of[[70,220,64,1],[94,232,38,1.05],[162,232,-38,1.05],[188,220,-64,1]])q.at(x,y,s,a,()=>{const l=S("0 -22!, 9 -6, 7 12, 0 26!, -7 12, -9 -6");q.form(l,LF,2.2,{sh:.2,sw:5});q.br("0 -18 .4, 0 8 1.4, 0 22 .3","#e9f7b0",.8)});
  q.paper(.4);
  q.form(S("108 160!, 150 160!, 149 192, 158 204!, 129 240!, 100 204!, 108 190"),["#fbd5bd","#f3c0a4"],0,{},()=>q.soft(S("96 156, 164 156, 156 182, 132 202, 112 192, 100 180"),"#cd8468",.72,3));
  q.br("108 176 .4, 108 191 2, 99 205 1","#5a2622");q.br("150 176 .4, 149 192 2.4, 159 205 1.1","#5a2622");
  q.at(128,122,1.1,5,()=>{
    const f=S("0 -62, 26 -58, 43 -40, 47 -14, 45 6, 39 24, 27 42, 11 57, 0 62, -9 60, -23 48, -36 32, -42 16, -44 2, -47 -14, -44 -40, -26 -58");
    q.fill(f,SKN,{ang:1.35});
    q.clip(f,()=>{q.soft(S("-60 -70, 60 -70, 60 -10, 46 0, 38 -22, 18 -40, 0 -45, -20 -38, -38 -20, -46 4, -60 -4"),"#d98f74",.62,3.6);q.soft(S("60 -40, 60 40, 10 76, 4 62, 26 40, 38 14, 42 -10"),"#eba588",.6,6);
      q.glow(-30,17,17,"#ef6f6a",.36);q.glow(24,17,18,"#ef6f6a",.36);q.soft(S("-9 47, -4 46, 3 47, -3 49.4"),"#d98f7a",.55,.9)});
    q.ink(f,2.3,"#4a1f1c");
    q.soft(S("-7 -6, -3 6, 1 16, 2 23, -6 23, -6 8"),"#e0a088",.45,1.6);q.soft(S("-14 22, -6 25, 2 22, -3 28.4, -10 28"),"#d08870",.7,1.2);q.br("-11.6 23 .3, -9.4 24.2 1.5, -7.6 23.4 .3","#8a3c34",.9);q.br("-1 22.6 .3, -3 24 1.4, -4.6 23.4 .3","#8a3c34",.75);q.glow(-8,16,4.4,"#ffffff",.65,"screen");
    mouth(q,-5,38,20,{up:1.6,r:1.8,lip:["#c2343c","#dc545a"],h:3.9,line:"#6a1420"});
    const E={tilt:5,lid:.32,iris:["#0f4a34","#2f9a68","#a6ecb0"],look:[-1,0],r:.58,line:"#1a1018",cg:3.8,lash:1.05,shadow:"#e0605c",sa:.55,fl:1.5,fu:.8};
    eye(q,-27,0,21.5,16,-1,E);eye(q,16,-.4,24,16.5,1,E);
    q.br("-14 -10.4 1, -24 -14 3.2, -36 -15.6 2.5, -46 -12 .3","#241c28");q.br("4 -15 1, 14 -23.6 3.4, 27 -26.4 2.5, 39.6 -20 .3","#241c28");   /* the brow */
    /* a flower on the forehead */
    for(const a of[-42,0,42])q.at(-5,-27,1,a,()=>q.fill(S("0 1!, 2.6 -5, 0 -10.5!, -2.6 -5"),["#e8564a","#b8262c"]));q.fill(O(-5,-24.4,1.7),"#f3c04a");
    /* hair, parted, falling to both sides */
    q.soft(S("-8 -56, -30 -38, -42 -8, -47 24, -52 0, -40 -50"),"#7a2c28",.4,2.6);
    const L=S("-4 -58!, -24 -46, -38 -26, -43 0, -44 26, -50 56, -47 82, -56 104!, -66 88, -68 56, -62 26, -60 -4, -60 -34, -46 -62, -22 -78, 0 -80!"),R=S("-6 -58!, 16 -50, 34 -34, 43 -8, 47 18, 48 46, 56 74, 54 104!, 68 88, 70 58, 64 28, 62 -4, 60 -36, 46 -62, 22 -78, -2 -80!");
    for(const l of[L,R])q.form(l,H,3,{sw:9,sh:.45},()=>{});
    q.clip(L,()=>{q.br("-20 -70 .4, -44 -50 4, -53 -24 4.4, -53 -4 .4","#8d9cb8",.6);q.br("-10 -62 .3, -34 -44 1.6, -48 -14 1.6, -52 20 1.4, -58 60 .3","#0b0b12",.8);q.br("-12 -72 .3, -40 -58 1.4, -57 -20 1.4, -58 30 .3","#0b0b12",.6)});
    q.clip(R,()=>{q.br("14 -70 .4, 40 -52 4, 51 -26 4.6, 53 -2 .4","#8d9cb8",.6);q.br("4 -62 .3, 30 -46 1.6, 48 -14 1.6, 53 22 1.4, 60 66 .3","#0b0b12",.8);q.br("8 -72 .3, 40 -60 1.4, 57 -22 1.4, 60 30 .3","#0b0b12",.6)});
    q.br("-40 4 .3, -42 24 1.8, -38 44 1.4, -43 58 .2","#1a1a26");
    /* crown: leaves in a band of gold */
    for(const[a,x,y,s,c]of[[-64,-34,-72,.92,0],[64,32,-72,.92,0],[-36,-22,-78,1.05,1],[36,20,-78,1.05,1],[0,-1,-80,1.3,0]])q.at(x,y,s,a,()=>{const l=S("0 -32!, 10 -14, 8 2, 0 8, -8 2, -10 -14");q.form(l,c?["#fff0a8","#eab340","#a3661c"]:LF,2.5,{sh:.24,sw:5});q.br("0 -27 .4, 0 -8 1.5, 0 5 .5",c?"#fffbe0":"#e9f7b0",.85)});
    q.form(S("-40 -66!, -20 -76, 0 -79, 20 -76, 39 -66!, 38 -58!, 18 -67, 0 -70, -20 -67, -39 -58!"),["#fff3b8","#f0b843","#a8661c"],2.5,{sh:.2,sw:4});q.form(O(-1,-73.6,6,6.6),["#d8ffe6","#4fbe8c","#1c6a50"],2,{sh:0});q.fill(O(-3,-76,1.6),"#ffffff");
    /* ear drops */
    for(const[x,y]of[[-47,28],[48.5,28]]){q.br([[x,y,1.4],[x,y+8,1.4]],"#c98a2c");q.form(S([[x,y+7],[x+4,y+16],[x,y+22],[x-4,y+16]].map((p,i)=>{p.c=!i;return p})),["#d8ffe6","#4fbe8c","#1c6a50"],1.8,{sh:0});q.fill(O(x-1.2,y+15,1.1),"#fff")}
  })}};

/* ---- more parts, shared by the people among them */
/* clean skin: under the hair, on the far side of the light, a breath of colour on the cheeks */
function skin(q,f,K,o,more){q.fill(f,K,{ang:1.35});q.clip(f,()=>{if(o.top)q.soft(S(o.top),o.sc,o.ta??.6,3.6);if(o.side)q.soft(S(o.side),o.sd||o.sc,.6,6);if(o.blush)for(const[x,y,r]of o.at||[[-30,18,17],[24,18,18]])q.glow(x,y,r,o.blush,o.ba??.34);more&&more()});q.ink(f,o.w||2.4,o.ink||"#4a1f1c")}
/* the tip of a nose: shade beside and below, two short marks, one light */
function nose(q,x,y,k,sh,ln,o={}){q.at(x,y,k,0,()=>{if(o.ridge!==0)q.soft(S("0 -28, 4 -16, 8 -5, 9 1, 1 1, 1 -14"),sh,.42,1.7);q.soft(S("-8 -1, 0 3, 9 -1, 4 5.6, -3 5"),sh,o.sa??.75,o.sb??1.3);q.br("-5.8 .4 .3, -3.4 1.8 1.7, -1.6 1 .3",ln,o.na??.9);q.br("5.6 0 .3, 3.4 1.6 1.6, 1.6 1 .3",ln,(o.na??.9)*.84);q.glow(-1.4,-6,4.6,"#ffffff",o.hi??.62,"screen")})}
/* neck with its shadow. x0,x1 at the chin, y, bottom point */
function neck(q,x0,x1,y,K,sh,ln,o={}){const m=(x0+x1)/2;q.form(S([[x0,y],[x1,y],[x1-1,y+32],[x1+9,y+45],[m,y+80],[x0-8,y+45],[x0,y+30]].map((p,i)=>{p.c=i<2||i===3||i===4||i===5;return p})),[K[1],K[2]],0,{},()=>q.soft(S([[x0-12,y-4],[x1+12,y-4],[x1+6,y+22],[m+4,y+42],[x0+4,y+32],[x0-8,y+20]]),sh,o.a??.72,3));
  q.br([[x0,y+16,.4],[x0,y+31,2.1],[x0-9,y+45,1]],ln);q.br([[x1,y+16,.4],[x1-1,y+32,2.5],[x1+10,y+45,1.1]],ln)}
/* a robe over the shoulders with a crossed collar */
const robe=(q,C,o={},f)=>{q.form(S(o.d||"14 262!, 20 243, 33 228, 54 217, 80 210, 99 200, 128 214, 159 200, 178 210, 204 217, 225 228, 238 243, 244 262!"),C,3.2,{},f)};
const folds=(q,c,l,L)=>{for(const[d,e]of L||[["54 222 .3, 45 242 2.2, 47 264 .8",0],["82 213 .3, 84 236 2.4, 98 260 .5",0],["204 222 .3, 213 242 2.2, 211 264 .8",0],["176 213 .3, 175 236 2.4, 160 260 .5",0],["36 236 .3, 46 224 2.6, 66 217 .3",1],["72 224 .3, 72 240 2.6, 80 256 .3",1],["190 220 .3, 189 240 2.6, 182 256 .3",1]])q.br(d,e?l:c,e?.5:.6)};
const collar=(q,C,w=2.4)=>q.form(S("97 196!, 128 240, 161 196!, 173 208!, 134 262!, 122 262!, 85 208!"),C,w);

/* Lady White Bone: a cold beauty who shows only half of the truth */
PF.rogue={ring:"#5f4488",wash:"#c4aee2",f(q){const g=q.g,K=["#fffafa","#f5e8ec","#d9c0d2"],H=["#6a5a92","#35284f","#170f26"],BN=["#fffef8","#f2ead6","#c0b092"];
  for(let i=0;i<7;i++)q.at(128,112,1,-72+i*24,()=>q.form(S("-2.8 -30!, -2.5 -88, -7 -93, -4.6 -102, 0 -98, 4.6 -102, 7 -93, 2.5 -88, 2.8 -30!"),BN,2.6,{ang:0,sh:0}));
  q.form(S("128 44, 170 54, 190 92, 190 136, 196 182, 204 226, 196 262!, 60 262!, 52 226, 60 180, 66 134, 66 92, 86 54"),H,3.2,{sw:14});
  robe(q,["#e6dbf6","#b9a6dc","#7a66a6"],{d:"30 262!, 40 240, 64 222, 100 210, 128 214, 158 210, 196 222, 218 240, 228 262!"},()=>{q.br("84 222 .6, 78 240 2, 80 262 1","#6a5694",.5);q.br("174 222 .6, 182 240 2, 180 262 1","#6a5694",.5)});
  q.at(0,6,1,0,()=>{collar(q,["#ffffff","#f2ecf8","#c8bcdc"])});q.paper(.35);neck(q,108,149,170,K,"#8f749c","#3a2440",{a:.75});
  q.br("101 214 1, 114 226 3.4, 130 230 3.4, 146 226 3.4, 158 214 1","#7a1c2c");q.form(S("130 228!, 134 236, 130 245!, 126 236"),["#ff8a86","#c22c3a","#74141f"],1.8,{sh:0});
  q.at(128,132,1.04,-4,()=>{
    const f=S("0 -62, 26 -58, 43 -40, 47 -14, 45 6, 39 24, 28 42, 12 58, 2 63, -7 61, -22 49, -35 33, -42 16, -45 0, -48 -14, -44 -40, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 0, 47 4, 41 -16, 22 -38, 2 -46, -18 -38, -40 -16, -48 4, -60 0",sc:"#a487b4",side:"60 -40, 60 40, 10 76, 4 62, 26 40, 38 14, 42 -10",sd:"#c3a6c8",blush:"#d86a9a",ba:.24,at:[[25,19,17]],ink:"#33203a"});
    nose(q,-5,22,.96,"#bb98b8","#6a3a58",{hi:.8});mouth(q,-4,39,19,{up:.8,r:1.6,lip:["#9c2444","#c0486a"],h:3.7,line:"#4a0e28"});
    eye(q,17,0,24,16,1,{tilt:5,lid:.38,iris:["#3a1a72","#8a52d6","#dcb8ff"],look:[-1.4,0],r:.6,line:"#170f22",cl:"#7a4a7c",cg:3.8,lash:1.1,shadow:"#8a4a9c",sa:.6,fl:1.6,fu:.8,ll:"#5a2c58"});
    q.br("4 -14 .8, 15 -19 2.6, 28 -20.6 2, 40 -15 .3","#231a34");
    /* the mask */
    const m=S("-2 -64!, 5 -50, 0 -34, 3 -18, -2 -4, 1 10, -5 19, -14 25, -17 36, -27 44, -37 36, -44 20, -48 0, -52 -20, -46 -42, -28 -58");q.soft(S("0 -60, 9 -46, 4 -32, 7 -17, 2 -3, 5 12, -2 24, -11 29, -14 42, -26 50, -40 40, -20 0"),"#6a4a80",.5,2);
    q.form(m,BN,2.4,{sw:8,sh:.3,ink:"#2e2230"},()=>{q.glow(-28,-36,20,"#ffffff",.8,"screen",14);
      const e=S("-40 2, -35 -8, -24 -10.5, -13 -5, -9 4!, -16 11, -27 13, -36 10");q.soft(S("-44 2, -36 -13, -22 -14, -9 -7, -5 4, -14 14, -28 17, -40 12"),"#9c8258",.6,2);q.fill(e,["#0f0a16","#2c1c3e"]);
      q.clip(e,()=>{q.glow(-24,1,11,"#b98cff",.95,"screen");q.glow(-24,1,4.4,"#f6ecff",1,"screen")});q.br("-41 3 .3, -35 -8 2, -24 -11 2.6, -13 -5.4 2, -8 4.4 .4","#241a2c");
      /* carved lines, and the teeth she could show */
      q.br("-10 -50 .3, -14 -38 1.3, -11 -27 .3","#8c7450",.8);q.br("-16 -52 .3, -22 -36 1.3, -18 -22 .2","#8c7450",.8);q.br("-24 -52 .3, -32 -36 1.3, -29 -20 .2","#8c7450",.8);
      q.br("-9 14 .3, -5.4 10 2.4, -4 16 .4","#2c1c3e",.95);
      for(const[x,y]of[[-34,32],[-29,35],[-24,36],[-19.4,34]])q.br([[x,y-6,.3],[x+.4,y,1.4],[x+1,y+6,.4]],"#7c6644",.9);q.br("-39 27 .3, -29 29.6 1.1, -17 28 .3","#7c6644",.7)});
    /* hair */
    const L=S("0 -62!, -22 -50, -38 -30, -45 -4, -47 24, -50 54, -46 84, -54 114!, -66 96, -69 60, -64 28, -62 -4, -62 -34, -46 -62, -22 -78, 4 -80!"),R=S("-2 -62!, 18 -52, 34 -34, 43 -8, 46 20, 47 50, 53 80, 48 112!, 64 98, 70 62, 65 28, 63 -4, 61 -36, 46 -62, 22 -78, -2 -80!");
    for(const l of[L,R])q.form(l,H,3,{sw:9,sh:.45});
    q.clip(L,()=>{q.br("-18 -70 .4, -42 -52 4.4, -53 -26 4.8, -54 -2 .4","#a59ac6",.6);q.br("-8 -66 .3, -34 -46 1.6, -50 -14 1.6, -55 24 1.4, -58 70 .3","#0c0814",.8);q.br("-14 -74 .3, -44 -56 1.4, -58 -14 1.4, -61 36 .3","#0c0814",.6)});
    q.clip(R,()=>{q.br("14 -70 .4, 40 -54 4.4, 51 -28 5, 54 0 .4","#a59ac6",.6);q.br("4 -66 .3, 30 -48 1.6, 48 -14 1.6, 53 24 1.4, 57 74 .3","#0c0814",.8);q.br("10 -74 .3, 42 -58 1.4, 58 -18 1.4, 61 34 .3","#0c0814",.6)});
    q.form(S("-16 -76, -12 -92, 2 -99, 17 -92, 20 -76, 2 -70"),H,2.8,{sw:7});q.br("-8 -86 .4, 0 -93 2.6, 9 -89 .4","#a59ac6",.7);
    q.form(S("-20 -74!, 0 -79, 23 -74!, 22 -67!, 0 -72, -19 -67!"),BN,2.2,{sh:.2,sw:3});
  });
  const fly=(x,y,s,a)=>q.at(x,y,s,a,()=>{for(const m of[0,1]){q.form(S("0 0!, -5 -16, -20 -22, -24 -10, -13 0!, -19 8, -12 16, -2 8",m),["#ffffff","#f4eef8","#cbbcdc"],2.2,{sh:.15,sw:4});q.fill(O((m?1:-1)*15,-12,2.6),"#c2384a")}q.br("0 -6 .6, 0 2 2.4, 0 10 .5","#241a2c")});
  fly(222,112,.95,24);fly(40,186,.74,-20)}};

/* Erlang Shen: stern, handsome, one eye more than he needs and the good manners to keep it closed */
PF.hunter={ring:"#46688e",wash:"#a9c4de",f(q){const g=q.g,K=["#ffeeda","#f8d6b6","#e2ac86"],H=["#56607c","#262a3c","#10121c"],SV=["#ffffff","#b9c8dc","#5c6f8c"];
  /* the gold bow */
  const bw=(w,c)=>q.br([[206,-6,w*.5],[232,36,w],[238,96,w*1.1],[230,150,w*1.1],[238,206,w],[222,262,w*.6]],c);bw(12,INK_);bw(8,"#d8982e");q.br("207 0 .6, 230 38 2.2, 236 96 2.4, 228 150 2.4","#fff0b0",.85);
  q.form(S("150 60!, 176 84, 186 124, 194 166, 208 204, 204 240!, 190 226, 178 190, 160 150, 140 110!"),H,3,{sw:9},()=>{q.br("170 90 .3, 180 140 2, 198 200 .3","#0c0d16",.7);q.br("164 90 .4, 174 140 3, 190 194 .4","#93a4c4",.5)});
  robe(q,["#8ea6c4","#566e90","#2c3c58"],{},()=>folds(q,"#1a2438","#c4d6ee"));q.form(S("14 262!, 20 243, 33 228, 54 217, 80 210, 95 203!, 102 226, 86 244, 80 262!"),["#eef4fc","#a9bbd2","#647a98"],3,{},()=>{q.br("36 236 1, 62 232 2, 94 224 .6","#4c6080",.8);q.br("28 250 1, 58 246 2, 86 240 .6","#4c6080",.8)});
  collar(q,["#ffffff","#dfe6f0","#a8b4c6"]);q.paper(.4);neck(q,102,155,164,K,"#b87a58","#4a241c");
  q.at(127,122,1.1,-3,()=>{
    const f=S("0 -62, 26 -58, 44 -40, 47 -14, 46 6, 44 21, 39 35, 25 52, 11 65, 1 68, -10 66, -24 54, -38 37, -43 21, -47 4, -49 -14, -45 -40, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 2, 49 6, 42 -18, 22 -38, 2 -42, -18 -38, -42 -18, -50 6, -60 2",sc:"#c98660",side:"60 -40, 60 40, 14 80, 4 64, 28 42, 40 14, 43 -10",sd:"#dc9a72",blush:"#e8785c",ba:.2},()=>{q.soft(S("-40 30, -30 34, -24 46, -34 44"),"#dc9a72",.5,3)});
    nose(q,-6,25,1.1,"#d8946e","#8a4a36",{sa:.62,sb:2.1,na:.6,hi:.5});
    /* a straight mouth */
    mouth(q,-4,41.4,25,{up:.2,l:-.6,r:-.9,lip:["#d98874","#eba792"],h:3.4,line:"#74301f"});q.soft(S("-11 51, -4 50, 4 51, -3 53.4"),"#d08c68",.6,1.2);
    const E={tilt:3,lid:.42,iris:["#1c3a5e","#4f86ba","#b6e0f4"],look:[-1,0],r:.62,line:"#15111a",cg:3.4,fl:.6,fu:.2,lw:3.9};
    eye(q,-28,0,22,14,-1,E);eye(q,17,0,24.5,14.5,1,E);
    q.br("-13.6 -8 2, -22 -12.6 5, -36 -15.4 4.2, -48 -11.4 .3","#1c1a26");q.br("2.4 -8 2, 11 -13 5.2, 27 -16.4 4.4, 41 -12 .3","#1c1a26");q.br("-8.6 -9 .2, -8.2 -5.4 1.1, -9 -2 .2","#b0704e",.7);
    /* the third eye, asleep: a line of gold */
    q.glow(-5,-30,15,"#ffd76a",.7,"screen",18);q.br("-5 -42 .2, -7.6 -32 1.6, -5 -21 .2","#8a5410");q.br("-5 -42 .2, -2.4 -32 1.6, -5 -21 .2","#8a5410");q.br("-5 -41 .3, -5 -31 3, -5 -22 .3","#f2b73a");q.br("-5 -37 .3, -5.4 -32 1.2, -5 -27 .3","#fff6cc");
    /* hair: drawn back, two loose strands */
    q.form(S("0 -56!, -20 -51, -36 -36, -44 -12, -47 4!, -53 -10, -56 -34, -45 -60, -22 -76, 2 -80, 26 -76, 47 -60, 58 -34, 55 -10, 49 6!, 45 -12, 37 -36, 22 -51"),H,3,{sw:9},()=>{for(const d of ["-6 -60 .3, -28 -58 1.5, -48 -36 .3","6 -60 .3, 30 -58 1.5, 50 -36 .3","-14 -66 .3, -38 -56 1.4, -54 -26 .3","16 -66 .3, 40 -56 1.4, 56 -26 .3"])q.br(d,"#0c0d16",.8);q.br("-30 -66 .3, -46 -50 3, -52 -30 .3","#93a4c4",.7);q.br("28 -68 .3, 46 -52 3.2, 54 -32 .3","#93a4c4",.7)});
    q.form(S("-45 -36!, -49 -12, -46 14, -52 44, -60 58!, -61 26, -59 -8, -53 -32!"),H,2.2,{sw:4});q.form(S("45 -36!, 47 -8, 47 20, 54 56!, 60 26, 58 -6, 53 -32!"),H,2.2,{sw:4});
    /* topknot, pin, silver crown */
    q.form(S("-15 -80, -18 -96, -4 -108, 13 -106, 20 -92, 16 -78, 0 -74"),H,2.8,{sw:7});q.br("-10 -96 .4, -2 -102 2.6, 8 -100 .4","#93a4c4",.7);q.form(S("-36 -92!, 38 -87!, 38 -83!, -36 -88!"),SV,1.8,{sh:0});q.form(O(-38,-90.4,4),SV,1.8,{sh:0});
    for(const[x,y,a,z]of[[-24,-57,-22,.8],[26,-57,22,.8],[1,-60,0,1.24]])q.at(x,y,z,a,()=>{q.form(S("-9 6!, -11 -7!, 0 -25!, 11 -7!, 9 6!"),SV,2.4,{sh:.26,sw:4,ang:.5});q.br("0 -22 .3, 0 -8 1.3, 0 4 .3","#4a5c78",.8);q.br("-8 -7 .3, -4 -13 1.6, -1 -19 .3","#ffffff",.9)});
    q.form(S("-55 -36!, -32 -53, 0 -59, 33 -53, 57 -36!, 56 -26!, 32 -43, 0 -49, -32 -43, -54 -26!"),SV,2.6,{sh:.26,sw:4},()=>{q.br("-48 -36 .4, -26 -49 1.8, 2 -53 .4","#ffffff",.95);q.br("-54 -29 1.6, -32 -45 1.8, 0 -51 1.8, 33 -45 1.8, 56 -29 1.6","#d8982e",.95)});q.form(O(1,-54,5,6),["#d6f0ff","#4f86ba","#1c3a5e"],2,{sh:0});q.fill(O(-.6,-56,1.4),"#fff");
  })}};

/* Nezha: twelve, two knots of hair, and nobody has told him no in time */
PF.evoker={ring:"#c03a34",wash:"#f4b0a4",f(q){const g=q.g,K=["#fff1e0","#ffdfc8","#f4b999"],H=["#565c7a","#25263a","#0f1018"],GN=["#c6ec96","#58a850","#1f6638"],PK=["#ffffff","#f9bccb","#d8648a"],RD=["#ff9a7a","#dc3a30","#8a1820"];
  /* the red sash stands behind him */
  q.form(S("22 262!, 6 200, 2 130, 18 62, 62 16, 126 2, 190 14, 236 60, 254 128, 250 200, 232 262!, 208 262!, 226 198, 230 130, 212 76, 176 40, 126 28, 78 40, 44 76, 28 132, 32 200, 48 262!"),RD,3.2,{sw:9},()=>{q.br("12 190 .5, 10 128 3, 28 68 3, 70 28 2, 120 14 .5","#ffc2a0",.75);q.br("244 200 .5, 246 130 2, 226 70 2, 190 32 .5","#8a1820",.5)});
  q.form(S("34 262!, 44 238, 72 220, 104 210, 128 214, 154 210, 186 220, 212 238, 222 262!"),["#ffe6d2","#fbd0b2","#e0a07c"],3);
  q.form(S("74 262!, 80 238, 98 226, 128 240, 160 226, 176 238, 182 262!"),["#4f9c74","#1f6a50","#0e3f34"],2.8);
  neck(q,110,146,166,K,"#cf8466","#5a2622");
  /* lotus round his neck */
  for(const[a,s]of[[-100,.86],[100,.86],[-74,1],[74,1],[-46,1.06],[46,1.06],[-16,1.02],[16,1.02]])q.at(128+Math.sin(a/57.3)*26,214+Math.cos(a/57.3)*8,s,180-a,()=>{const l=S("0 -38!, 13 -20, 11 0, 0 8, -11 0, -13 -20");q.form(l,["#e86a90","#fbc4d0","#fff4f2"],2.5,{sh:.16,sw:5,sc:"#c8486e"});q.br("0 -30 .3, 0 -14 1.2, 0 2 .3","#d8648a",.6)});
  q.paper(.25);
  q.at(128,124,1.14,6,()=>{
    /* ears with gold rings */
    for(const s of[-1,1]){q.form(O(s*51-2,8,8,11,s*.15),K,2.2,{ink:"#5a2622",sh:.2,sw:4});g.lineWidth=4.4;g.strokeStyle=INK_;g.beginPath();g.arc(s*53-2,24,5,0,7);g.stroke();g.lineWidth=2.2;g.strokeStyle="#f0b43c";g.beginPath();g.arc(s*53-2,24,5,0,7);g.stroke()}
    /* two knots in cups of green */
    for(const s of[0,1]){const m=s?1:-1;q.at(m*45,-62,1,m*8,()=>{q.form(O(0,-6,25,23),H,3,{sw:9},()=>{q.br([[-m*4-12,-12,.4],[-m*4,-20,4],[-m*4+12,-14,.4]],"#93a2c8",.75);q.br([[-14,4,.3],[0,-6,1.6],[15,2,.3]],"#0c0d16",.7)});for(const t of[-1,0,1])q.at(t*13-m*3,17,.8,t*24,()=>q.form(S("0 -20!, 8 -8, 6 4, 0 8, -6 4, -8 -8"),GN,2,{sh:.2,sw:4}));
      /* the ribbon, tied by himself */
      for(const[a,l]of[[m*118,30],[m*150,34]])q.at(m*17,9,1,a,()=>q.form(S([[-3,2],[-5,-l*.4],[-3,-l*.75],[-6,-l],[0,-l*.88],[6,-l],[4,-l*.6],[4,-l*.3],[3,2]].map((p,i)=>{p.c=i===0||i===3||i===5||i===8;return p})),RD,2,{sh:.2,sw:3}));
      q.form(S("-24 3!, -12 9, 0 11, 12 9, 24 3!, 24 11!, 12 17, 0 19, -12 17, -24 11!"),RD,2.3,{sh:.24,sw:3},()=>q.br("-20 7 .3, -4 13 1.6, 12 12 .3","#ffc2a0",.8));q.form(O(m*17,9,4.6,4.4),RD,2,{sh:0});})}
    const f=S("0 -58, 28 -54, 46 -34, 50 -8, 51 11, 47 29, 34 44, 14 53, -2 55, -18 52, -39 41, -50 25, -53 6, -50 -30, -28 -54");
    skin(q,f,K,{top:"-64 -70, 64 -70, 62 4, 50 4, 40 -14, 22 -22, 4 -14, -14 -24, -32 -18, -50 2, -62 4",sc:"#d98a68",side:"62 -40, 62 40, 14 76, 4 58, 26 40, 40 14, 44 -10",sd:"#eeaa88",blush:"#ee6a5c",ba:.46,at:[[-33,21,17],[28,21,18]]},()=>{for(const[x,y]of[[-33,17],[-28,20],[-34,22],[22,17],[27,20],[21,22]])q.fill(O(x,y,.8),"rgba(190,90,60,.4)")});
    nose(q,-5,21,.8,"#d88a6c","#8a4030",{ridge:0});
    /* the grin */
    q.soft(S("-12 44, -3 43, 7 43.4, 2 47, -7 47.4"),"#e08a70",.7,1.1);q.fill(S("-13 35.8!, -4 38, 9 35.4!, 4 40.6, -5 41.4"),"#e58a7c");q.br("-19 32 .3, -13 35.8 1.6, -4 38 2.2, 7 36 2, 15 30.4 1.5, 18.4 25.4 .3","#6a201c");q.br("14.6 24.4 .2, 18.8 26 1.5, 20 30 .2","#6a201c",.85);q.br("-20.4 30 .2, -20 32.4 1.2, -17.6 34.4 .2","#6a201c",.7);
    const E={tilt:2.6,lid:.05,iris:["#7a2c10","#e07a2a","#ffd27a"],look:[1,.2],r:.55,line:"#20121a",cg:4.4,fl:.6,fu:.3,shd:.34};
    eye(q,-27,0,24,20,-1,E);eye(q,18,0,25.5,20.5,1,E);
    q.br("-14 -15 2, -24 -20.6 5, -36 -20 4, -45 -14 .3","#1e1a26");q.br("4 -16.4 2, 14 -23.6 5.2, 28 -24.6 4, 39 -18 .3","#1e1a26");
    /* fringe */
    q.soft(S("-52 0, -48 -40, 0 -60, 50 -40, 52 2, 42 -14, 30 -10, 14 -24, 2 -6, -12 -30, -24 -10, -38 -22"),"#8a3a28",.35,2.4);
    q.form(S("-50 18!, -58 -8, -56 -38, -38 -66, -4 -80, 32 -72, 54 -46, 60 -14, 51 20!, 49 -2, 43 -20!, 38 -30, 34 -14!, 24 -34, 14 -38, 6 -20!, 0 -38, -10 -42, -13 -26!, -22 -38, -31 -20!, -36 -34, -44 -18, -48 -2"),H,3,{sw:9,sh:.45},()=>{q.br("-46 -34 .4, -30 -58 4.4, -4 -68 4.8, 20 -64 .4","#93a2c8",.7);for(const d of["-6 -74 .3, -8 -54 1.5, -12 -30 .3","-14 -72 .3, -26 -50 1.5, -31 -26 .3","8 -74 .3, 8 -52 1.5, 6 -26 .3","22 -70 .3, 32 -48 1.5, 34 -20 .3","36 -62 .3, 50 -36 1.5, 50 0 .3","-34 -62 .3, -50 -34 1.5, -50 0 .3"])q.br(d,"#0c0d16",.75)});
    q.br("0 -76 5, 4 -90 4, 16 -96 2.6, 24 -90 .3",INK_);q.br("1 -78 1.4, 5 -89 1.4, 15 -93.6 .4","#7a88b0",.9);
    /* lotus mark */
    for(const a of[-40,0,40])q.at(-4,-22,.9,a,()=>q.fill(S("0 2!, 3 -5, 0 -12!, -3 -5"),["#ff7a5c","#c8242c"]));
  })}};

/* Little White Dragon: silver, sea-green, polite, and never quite in the room */
PF.demonhunter={ring:"#2f7f7a",wash:"#a6dcd4",f(q){const g=q.g,K=["#fffaf6","#fbe9e4","#d9c3d4"],H=["#ffffff","#f4f7fc","#b4c2da"],HI="#28324a",JD=["#d4f6e2","#74c4a6","#2a7264"];
  /* the mane, one gust to the left */
  q.form(S("132 46, 176 58, 196 98, 198 140, 206 174, 222 196, 244 204!, 226 214, 208 212, 212 230, 226 242!, 204 244, 186 236, 184 262!, 66 262!, 62 240, 40 250, 22 246!, 42 234, 50 216, 34 222, 8 212!, 34 202, 50 176, 58 144, 60 104, 84 60"),H,3,{ink:HI,sw:12,sh:.3},()=>{for(const d of["66 120 .3, 58 170 2, 30 184 .3","70 150 .3, 62 196 2, 40 218 .3","190 130 .3, 198 178 2, 216 202 .3","186 160 .3, 192 200 2, 204 226 .3"])q.br(d,"#7587ac",.75)});
  robe(q,["#ffffff","#dcebf0","#8fb0c4"],{d:"26 262!, 38 240, 62 222, 100 211, 128 216, 158 211, 196 222, 220 240, 230 262!"},()=>{for(let j=0;j<3;j++)for(let i=0;i<4;i++)for(const m of[-1,1]){const x=128+m*(50+i*17+(j&1)*8),y=232+j*11+i*3;q.br([[x-7,y-2,.2],[x,y+4,1.5],[x+7,y-2,.2]],"#6d96ac",.7)}});
  q.at(0,8,1,0,()=>collar(q,JD));q.paper(.25);neck(q,108,150,174,K,"#a898bc","#39324e",{a:.6});
  q.br("96 218 5, 112 232 6.4, 130 238 6.4, 148 232 6.4, 164 218 5","#4a2618");q.br("96 218 2.6, 112 231.4 3.8, 130 237 3.8, 148 231.4 3.8, 164 218 2.6","#a8623c");g.lineWidth=6;g.strokeStyle=INK_;g.beginPath();g.arc(130,240,8,0,7);g.stroke();g.lineWidth=3;g.strokeStyle="#f0b43c";g.stroke();
  q.at(128,136,1.06,5,()=>{
    /* antlers of jade */
    const A=[["18 -62 9, 26 -80 8, 40 -94 6.4, 46 -112 4.4, 43 -122 1.6"],["29 -84 6, 22 -98 4.6, 25 -110 1.4"],["42 -98 5, 54 -100 4, 62 -109 1.2"]];
    for(const m of[0,1]){for(const[d]of A)q.br(num(d).map(p=>[p[0],p[1],p[2]+4.6]),INK_,1,{flip:m});for(const[d]of A)q.br(d,"#6fbf9f",1,{flip:m});for(const[d]of A)q.br(num(d).map(p=>[p[0]-p[2]*.18,p[1],p[2]*.4]),"#d8f8e6",.9,{flip:m})}
    /* ears like fins */
    for(const m of[0,1]){q.form(S("44 6!, 56 -12, 74 -24!, 69 -9, 73 0!, 64 6, 64 16!, 52 20, 45 22!",m),JD,2.4,{sh:.2,sw:5});for(const d of["50 6 .3, 60 -7 1.2, 70 -19 .3","51 11 .3, 60 3 1.2, 69 0 .3"])q.br(d,"#2a7264",.8,{flip:m})}
    const f=S("0 -62, 25 -58, 42 -40, 46 -14, 45 8, 42 28, 34 47, 18 63, 4 68, -10 67, -28 55, -40 37, -44 18, -46 0, -47 -14, -43 -40, -25 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 6, 47 8, 41 -14, 24 -36, 4 -44, -20 -36, -40 -12, -47 8, -60 4",sc:"#a9a4cc",ta:.62,side:"60 -40, 60 40, 10 80, 4 64, 26 42, 38 14, 42 -10",sd:"#c8b6d2",blush:"#ef8a94",ba:.14,ink:"#3a3350"},()=>{for(const m of[-1,1])for(const[x,y]of[[0,0],[7,2],[3.5,6],[10.5,8]]){const X=m<0?-41+x:36-x*.9;q.br([[X-3,y+15,.1],[X,y+18.4,1],[X+3,y+15,.1]],"#5cae9c",.75)}});
    q.soft(S("44 14, 36 22, 26 40, 20 58, 32 46, 42 30"),"#b4a4c8",.5,2.6);nose(q,-5,24,1.08,"#c5a4b8","#7a4a5e",{hi:.8});mouth(q,-4,43,22,{up:1.3,l:-.3,sh:"#c8a0b0",line:"#6a3a4c"});
    const E={tilt:3.2,lid:.38,iris:["#0c4a4c","#28a698","#b4f6e0"],look:[-1.2,.3],r:.61,line:"#1c2234",cl:"#8a6480",cg:3.4,shadow:"#6fb8b4",sa:.28,fl:.45,fu:.1,ll:"#5a4460",lw:3.5};
    eye(q,-27,0,22,16,-1,E);eye(q,16,0,24,16.5,1,E);
    q.br("-13 -9.6 2, -23 -14 5.4, -36 -16 4.6, -47.6 -11.4 .3","#56648c");q.br("3 -9.8 2, 13 -14.8 5.6, 27 -17.4 4.8, 40 -12.4 .3","#56648c");
    q.form(S("-5 -40!, -1 -33, -5 -25!, -9 -33"),["#e8fff6","#4fbfa2","#1c6a5c"],1.5,{sh:0});q.fill(O(-6,-35,1),"#fff");
    /* silver hair, long to both sides, one strand gone its own way */
    q.soft(S("0 -60, -34 -40, -44 -8, -48 20, -56 0, -40 -56"),"#7a80aa",.45,2.4);
    const L=S("4 -62!, -16 -50, -32 -34, -40 -10, -41 16, -46 44, -42 72, -52 104!, -62 84, -64 56, -60 26, -60 -4, -59 -36, -45 -62, -20 -77, 10 -79!"),R=S("0 -62!, 20 -54, 36 -38, 43 -12, 45 14, 46 42, 53 70, 50 98!, 63 80, 66 54, 62 26, 61 -6, 59 -38, 46 -62, 24 -77, -4 -79!");
    for(const l of[L,R])q.form(l,H,2.8,{ink:HI,sw:8,sh:.26});
    q.clip(L,()=>{for(const d of["-6 -68 .3, -36 -46 2, -50 -10 1.8, -52 24 1.6, -54 66 .3","-10 -74 .3, -42 -56 1.6, -56 -14 1.6, -58 34 .3"])q.br(d,"#7587ac",.8)});q.clip(R,()=>{for(const d of["10 -68 .3, 40 -48 2, 52 -10 1.8, 53 24 1.6, 58 62 .3","14 -74 .3, 44 -58 1.6, 56 -14 1.6, 58 34 .3"])q.br(d,"#7587ac",.8)});
    q.form(S("1 -66!, -10 -56, -20 -44, -25 -32, -26 -17!, -34 -30, -34 -47, -19 -61"),H,2.3,{ink:HI,sw:4,sh:.26});q.form(S("1 -66!, 13 -57, 24 -44, 30 -28, 33 -10!, 39 -28, 36 -47, 19 -61"),H,2.3,{ink:HI,sw:4,sh:.26});q.br("-3 -62 .3, -20 -50 1.2, -28 -32 .3","#7587ac",.7);q.br("5 -62 .3, 23 -50 1.2, 33 -28 .3","#7587ac",.7);
  })}};

/* Judge Cui: has read your page, and the next one */
PF.warlock={ring:"#5f3f7c",wash:"#c9a8cc",f(q){const g=q.g,K=["#f0f7ea","#cfe0d0","#8fae9e"],H=["#544d62","#231f2c","#0d0b12"],GD=["#fff3b8","#efb843","#a3661c"],LI="#22302e";
  /* the brush behind his ear */
  q.at(186,112,1,52,()=>{q.form(S("-2.6 -4!, 2.6 -4!, 3 52!, -3 52!"),["#e86a52","#b0302a","#6a1418"],2.2,{ang:0,sh:0});q.form(S("-3.6 -9!, 3.6 -9!, 3.4 -2!, -3.4 -2!"),GD,1.8,{sh:0,ang:0});q.form(S("-3.6 -9!, -6 -18, -4 -28, 1 -38!, 5 -27, 6 -18, 3.6 -9!"),["#6a5ac0","#33286e","#140e30"],2.2,{sh:0,ang:0})});
  q.form(S("80 96!, 178 96!, 186 140, 184 180, 192 218, 188 240!, 172 226, 90 226, 72 244!, 70 214, 76 178, 74 138"),H,3,{sw:12});
  robe(q,["#c84a4c","#8e2230","#4a0e1c"],{d:"24 262!, 34 240, 60 222, 100 211, 128 216, 158 211, 198 222, 222 240, 232 262!"},()=>{q.br("64 228 .6, 58 246 2, 60 262 1","#3a0814",.5);q.br("196 228 .6, 202 246 2, 198 262 1","#3a0814",.5)});
  q.at(0,8,1,0,()=>{collar(q,["#ffffff","#f0e8da","#c6b698"]);q.br("90 214 1, 128 255 1.8","#c9962e",.9);q.br("168 214 1, 130 255 1.8","#c9962e",.9)});q.paper(.35);neck(q,110,148,176,K,"#66867c",LI,{a:.8});
  q.at(128,140,1.03,-5,()=>{
    /* ears */
    q.form(S("42 -4, 51 -10, 55 0, 52 14, 46 22, 42 14"),K,2.2,{ink:LI,sh:.25,sw:4});
    const f=S("0 -62, 26 -58, 43 -38, 45 -14, 43 6, 40 20, 31 34, 24 50, 12 67, 1 72, -8 70, -19 56, -28 38, -39 24, -42 8, -45 -12, -43 -38, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -4, 46 -2, 42 -20, 22 -28, 0 -31, -22 -28, -42 -18, -47 -2, -60 -4",sc:"#5f8278",ta:.75,side:"60 -40, 60 30, 14 84, 4 70, 22 48, 30 32, 40 12, 42 -10",sd:"#86a898",ink:LI},()=>{
      q.soft(S("-44 14, -34 20, -24 38, -20 56, -30 44, -42 26"),"#7d9f90",.75,2.4);q.soft(S("44 10, 34 20, 26 36, 22 54, 34 40, 44 24"),"#7d9f90",.8,2.4)});
    nose(q,-6,24,1.12,"#8fae9c","#33463f",{hi:.7});
    q.br("-14 22 .2, -20 27 1.1, -22 33 .2","#5a776b",.7);q.br("5 22 .2, 11 27 1.1, 13 33 .2","#5a776b",.7);
    /* half a smile */
    q.br("-15 40.6 .4, -8 41.4 1.8, -3 42 2, 5 40.4 1.7, 12 36 1.1, 14.4 33.6 .3","#2a2230");q.soft(S("-9 48, -3 47, 5 48, -2 51"),"#7a9a8c",.8,1);
    const E={tilt:2.4,lid:.5,iris:["#2a1a5c","#7a5ad0","#d2bcff"],look:[1.4,.2],r:.62,line:"#15121e",cl:"#4c6a60",cg:3.4,shadow:"#6a5a94",sa:.4,fl:1.3,fu:.1,ll:"#4c5a5a",bag:.7};
    eye(q,-27,0,22,16,-1,E);eye(q,17,0,24.5,16.5,1,E);
    q.br("-13 -9 1, -22 -14.4 3.4, -36 -17 2.6, -50 -11 1.4, -56 -3 .2","#262033");q.br("3 -11 1, 12 -20 3.6, 27 -24 2.8, 43 -17.6 1.5, 50 -8 .2","#262033");
    /* moustache and beard: thin, long, well brushed */
    q.br("-6 33 .8, -14 34 3.2, -24 41 2.8, -31 56 2.2, -30 74 1.6, -35 90 .2","#2c2638");q.br("-3 33 .8, 6 33.6 3.4, 17 40 3, 25 54 2.4, 25 74 1.6, 31 90 .2","#2c2638");
    q.form(S("-8 59!, -4 65, 2 65, 7 59!, 7 74, 3 92, 6 116!, -4 100, -8 80"),["#8a82a0","#4a4460","#211c30"],1.9,{sh:.2,sw:4});q.br("-3 68 .3, -3 86 1.2, 1 104 .3","#b9b2d0",.8);q.br("3 68 .3, 2 82 1, 2 96 .3","#14101e",.6);
    /* two locks beside the face */
    q.form(S("-42 -30!, -44 -4, -42 24, -48 58!, -56 34, -56 2, -52 -30!"),H,2.4,{sw:5});q.form(S("43 -30!, 46 -2, 46 28, 53 60!, 60 34, 59 2, 53 -30!"),H,2.4,{sw:5});
    /* the hat of his office */
    q.at(-2,-6,1,0,()=>{for(const m of[0,1]){const x=m?-1:1;q.br([[x*36,-46,7],[x*56,-50,6]],INK_);q.form(S("52 -53!, 66 -62, 92 -66, 110 -60, 112 -50, 96 -43, 70 -42, 53 -46!",m),H,2.8,{sw:6,ang:1.57});q.br([[x*62,-55,.4],[x*82,-60,2],[x*102,-57,.4]],"#8d86a4",.8);q.form(O(x*114,-55,4),GD,1.8,{sh:0})}
      q.form(S("-37 -56!, -34 -84, -26 -104, 0 -110, 28 -104, 36 -84, 39 -56!, 0 -64"),H,3,{sw:9},()=>q.br("-26 -70 .4, -24 -88 3, -14 -100 3, 4 -103 .4","#8d86a4",.8));
      q.form(S("-51 -26!, -53 -44, -44 -62, -20 -72, 4 -73, 28 -71, 48 -61, 55 -43, 53 -25!, 30 -36, 0 -40, -28 -36"),H,3,{sw:8},()=>q.br("-44 -46 .4, -36 -58 3, -14 -66 3, 8 -67 .4","#8d86a4",.75));
      q.form(S("-52 -30!, -28 -41, 0 -45, 30 -41, 54 -29!, 54 -20!, 30 -31, 0 -35, -28 -31, -52 -21!"),GD,2.5,{sh:.2,sw:3});q.form(O(0,-44,7,8.6),GD,2.2,{sh:0});q.form(O(0,-44,4.4,5.8),["#d8ffe6","#4fbe8c","#1c6a50"],1.4,{sh:0});q.fill(O(-1.4,-46.4,1.2),"#fff")});
  });
  /* the Book, open at somebody */
  q.at(198,234,1,-9,()=>{q.form(S("-50 -20!, -26 -27, 0 -18!, 27 -27, 50 -20!, 52 26!, 28 20, 1 29!, -26 20, -52 26!"),["#7c2430","#4a0e1c"],2.8,{sh:0});q.form(S("-46 -23!, -24 -30, 0 -21!, 0 24!, -24 15, -47 21!"),["#fffdf2","#f6ead0","#d8c29a"],2.2,{sh:.2,sw:6,ang:.4});q.form(S("46 -23!, 25 -30, 0 -21!, 0 24!, 25 15, 47 21!"),["#eaddc0","#fbf2dc","#e6d4ae"],2.2,{sh:.14,sw:6,ang:.2});
    for(let i=0;i<4;i++){const x=-38+i*9;q.br([[x,-18-i*1.2,1.4],[x+1,-6,1.1],[x,(i===2?2:8)-i,.6]],"#3a2a2a",.8)}for(let i=0;i<4;i++){const x=10+i*9;q.br([[x,-19-i*1.4,1.4],[x-1,-6,1.1],[x,10-i,.6]],i===1?"#c22c34":"#3a2a2a",i===1?1:.8)}q.br("14 -12 2.2, 25 -5 2.6, 24 -14 .5","#c22c34",0)})}};

/* Zhu Bajie: round, good-natured, and awake enough to know when dinner is */
PF.warrior={ring:"#8a3f63",wash:"#f0b9b4",f(q){const g=q.g,K=["#ffe5d8","#f2b9a6","#c1776d"],LI="#5a2426",BR=["#8a5f6c","#4e2f3a","#24141b"];
  robe(q,["#a86494","#6c2f60","#35122f"],{d:"2 262!, 8 238, 22 219, 46 207, 74 200, 90 192, 128 202, 166 192, 184 200, 212 207, 236 219, 248 238, 254 262!"},()=>folds(q,"#2a0c26","#d8a0c8",[["46 214 .3, 34 236 2.4, 36 264 .8",0],["70 206 .3, 66 232 2.4, 74 260 .5",0],["28 230 .3, 40 218 2.8, 58 211 .3",1],["208 212 .3, 218 230 2.2, 220 250 .5",0]]));
  q.form(S("84 196!, 104 262!, 156 262!, 174 196!, 152 210, 104 210"),[K[1],"#eaa898","#cd8078"],0,{sh:0});
  q.form(S("74 194!, 90 224, 96 262!, 118 262!, 104 220, 94 194!"),["#fff3b8","#ecb544","#a3661c"],2.6,{sh:.2,sw:4});q.form(S("184 194!, 168 224, 162 262!, 140 262!, 154 220, 164 194!"),["#fff3b8","#ecb544","#a3661c"],2.6,{sh:.2,sw:4});
  q.paper(.35);q.soft(S("80 190, 178 190, 168 220, 130 232, 92 220"),"#a8505a",.6,5);
  q.at(127,122,1.13,-4,()=>{
    /* bristles */
    for(const[x,h,a]of[[-22,20,-24],[-13,28,-15],[17,28,16],[25,19,27],[-5,35,-6],[8,34,7]])q.at(x-1,-58,1,a,()=>q.form(S([[-6,8],[-5,-h*.5],[2,-h],[6,-h*.4],[7,8]].map((p,i)=>{p.c=i===2||i===0||i===4;return p})),BR,2.4,{sh:0}));
    /* ears like sails without wind */
    for(const m of[0,1]){q.form(S(m?"30 -50!, 50 -63, 70 -57, 84 -36, 86 -8, 80 16, 82 36, 70 58!, 60 46, 57 26, 48 10, 44 -14":"30 -50!, 52 -67, 74 -62, 90 -40, 92 -12, 86 10, 87 30, 76 53!, 65 42, 61 22, 51 8, 44 -14",m),K,3,{ink:LI,sw:10,sh:.4},()=>{
      q.at(0,0,1,0,()=>{const s=S(m?"43 -34, 56 -44, 68 -34, 74 -12, 70 12, 74 34, 68 48!, 60 34, 58 16, 50 0":"44 -36, 58 -47, 73 -38, 80 -16, 76 8, 79 28, 74 44!, 65 30, 63 12, 52 -2",m);q.fill(s,["#c9625f","#e88a80","#f7b2a2"],{ang:1.5});q.clip(s,()=>{q.soft(S("30 -60, 62 -60, 58 -30, 60 0, 56 30, 40 20",m),"#a03c44",.55,4);q.br(m?"54 -30 .4, 63 -8 3, 62 14 2.4, 67 34 .4":"56 -32 .4, 68 -12 3, 67 10 2.4, 72 30 .4","#ffd2c4",.6,{flip:m})});
        /* the rim, turned over once */
        q.form(S(m?"50 -63!, 70 -58, 85 -36, 87 -8, 80 14!, 77 -4, 72 -24, 62 -40":"52 -67!, 74 -63, 91 -40, 93 -12, 86 8!, 83 -8, 78 -28, 66 -44",m),["#fff0e6","#f8cbba","#e6a595"],0,{sh:0});q.soft(S(m?"54 -46, 62 -36, 72 -20, 77 -2, 80 14, 73 4, 66 -14":"58 -50, 66 -40, 78 -24, 83 -4, 86 8, 79 0, 71 -18",m),"#b4615c",.5,2.4);q.br(m?"51 -60 .2, 62 -40 .9, 72 -24 1.3, 77 -4 1, 80 12 .2":"53 -64 .2, 66 -44 .9, 78 -28 1.3, 83 -8 1, 86 7 .2","#a5524e",.6,{flip:m})})})}
    const f=S("0 -62, 26 -59, 46 -43, 54 -18, 57 6, 58 26, 50 46, 32 60, 6 66, -18 64, -40 54, -54 38, -58 18, -56 -2, -54 -22, -45 -44, -26 -59");
    skin(q,f,K,{side:"70 -50, 74 50, 10 90, 0 66, 36 52, 50 24, 48 -14",sc:"#dc8c7e",blush:"#ea5e62",ba:.4,at:[[-42,24,17],[38,24,18]],ink:LI,w:2.8},()=>{q.glow(-14,-34,26,"#fff6ee",.6,"screen",14);q.br("-22 56 .3, -6 59 1.6, 14 57 .3","#c0706a",.7)});
    /* the smile under the snout */
    q.br("-37 36 .3, -33 41 1.8, -24 46 2.2, -5 49.4 2.6, 16 46 2.4, 30 36.6 2.1, 36 26 .4","#5a1c20");q.br("31 23 .2, 37 26.4 1.8, 39 32 .2","#5a1c20",.9);q.br("-40 34 .2, -37.6 37 1.2, -33 39.4 .2","#5a1c20",.7);q.soft(S("-20 53, -4 55, 14 53, -2 59"),"#c0706a",.5,1.4);
    for(const[x,m]of[[-28,1],[23,-1]]){const t=S([[x-4.4,46],[x-m*2.4,32],[x+5,45],[x,48]].map((p,i)=>{p.c=i===1;return p}));q.form(t,["#fffef4","#f1e2c0","#c9ad7c"],2,{sh:0,ink:LI})}
    /* snout */
    const n=S("-30 20, -24 6, -5 1, 15 5, 22 19, 17 33, -4 39, -25 34");q.soft(S("-34 24, -26 4, -4 -2, 18 4, 27 22, 18 38, -4 44, -28 38"),"#c8706a",.6,2.6);
    q.form(n,["#ffd9cd","#f5a99c","#d27a74"],2.6,{ink:LI,sh:.24,sw:7});q.glow(-12,8,13,"#fffaf4",.85,"screen",4.6);
    q.fill(O(-13,21,4,6.4,.12),["#5a1c20","#8a3638"]);q.fill(O(6,21,4,6.4,-.12),["#5a1c20","#8a3638"]);
    q.br("-14 -2 .2, -5 -5 1.4, 5 -2.6 .2","#c0706a",.7);
    /* sleepy, clever eyes */
    const E={tilt:.6,lid:.44,iris:["#3a1c12","#8a5424","#e6ac5c"],look:[1.4,.4],r:.62,line:"#2a1416",cl:"#a8544e",cg:4.4,fl:.9,fu:0,bag:.55,lw:3.8,crease:.75};
    eye(q,-29,-7,22,17,-1,E);eye(q,23,-7,23.5,17.5,1,E);
    q.br("-15 -26 1.6, -25 -31 4.8, -37 -28.6 4.2, -46 -20 .4","#3a2826");q.br("9 -27 1.6, 19 -33.6 5, 32 -32 4.4, 42 -23.6 .4","#3a2826");
  });
  /* two buns, for the road */
  for(const[x,y,z]of[[226,240,21],[190,250,18]]){q.form(S([[x-z,y+z*.5],[x-z*.86,y-z*.3],[x-z*.2,y-z*.78],[x,y-z*.95],[x+z*.2,y-z*.78],[x+z*.86,y-z*.3],[x+z,y+z*.5],[x+z*.6,y+z*.86],[x-z*.6,y+z*.86]]),["#fffefa","#f8ecd6","#d8bf98"],2.8,{sw:6,sh:.24});for(const d of[-.55,0,.55])q.br([[x,y-z*.84,.4],[x+d*z*.5,y-z*.5,1.6],[x+d*z,y-z*.2,.2]],"#b8976a",.9)}
  for(const x of[214,232])q.br([[x,212,.3],[x-5,202,2.4],[x+2,192,2.8],[x-3,178,.3]],"#ffffff",.75)}};

/* Sha Wujing: tired, kind, and the only one who counted the luggage */
PF.paladin={ring:"#2f6f80",wash:"#9fcbd0",f(q){const g=q.g,K=["#d3e6ee","#9fc3d6","#5d86a4"],LI="#1c3044",H=["#f59a62","#cb5630","#7a2618"],BN=["#fffdf2","#efe2c4","#b8a47e"];
  /* staff with a blue pearl between two branches */
  q.at(38,150,1,-5,()=>{q.form(S("-5 -60!, 5 -60!, 6 130!, -6 130!"),["#fffdf4","#e6dcc6","#a89a80"],2.6,{ang:0,sh:0});for(const m of[0,1]){q.br("2 -62 10, 13 -76 9, 19 -94 7, 14 -112 3.4",INK_,1,{flip:m});q.br("16 -86 6, 25 -98 5.4, 27 -108 2",INK_,1,{flip:m});q.br("2 -62 5.8, 13 -76 5, 19 -94 3.6, 14 -111 1",["#58b0b4"][0],1,{flip:m});q.br("16 -86 2.6, 25 -98 2.4, 27 -107 .6","#58b0b4",1,{flip:m})}q.form(O(0,-90,11.5),["#dff2ff","#5a9ff0","#1f4a9c"],2.4,{sh:0});q.fill(O(-3.6,-94,3),"#fff")});
  robe(q,["#4aa8a4","#1f6e74","#0e3c46"],{d:"4 262!, 10 238, 24 220, 48 208, 76 201, 92 192, 128 204, 166 192, 182 201, 210 208, 234 220, 246 238, 252 262!"},()=>folds(q,"#08262e","#9ae0d8",[["40 216 .3, 28 238 2.4, 30 264 .8",0],["216 216 .3, 228 238 2.4, 226 264 .8",0],["22 234 .3, 34 220 2.8, 54 212 .3",1]]));q.form(S("76 199!, 60 208, 72 232, 96 250, 128 256, 162 250, 186 232, 198 208, 182 199!, 172 228, 128 242, 86 228"),["#fff3b8","#ecb544","#a3661c"],2.4,{sh:.2,sw:4});q.paper(.35);
  q.at(129,124,1.12,3,()=>{
    /* hair: a cloud, cut by himself */
    q.form(S("-4 -86, 14 -90, 24 -80, 42 -78, 48 -64, 62 -54, 61 -38, 69 -24, 64 -8, 66 10, 56 24!, -58 24!, -66 8, -64 -10, -69 -26, -61 -40, -61 -56, -47 -65, -40 -79, -22 -80"),H,3.2,{sw:12},()=>{for(const d of["-40 -60 .3, -28 -70 2, -16 -62 .3","-8 -72 .3, 6 -80 2, 18 -70 .3","24 -64 .3, 38 -68 2, 46 -54 .3","-58 -40 .3, -50 -50 2, -42 -42 .3","50 -40 .3, 58 -34 2, 58 -20 .3","-62 -14 .3, -56 -22 2, -52 -12 .3"])q.br(d,"#5e1a14",.8);for(const d of["-36 -70 .4, -26 -76 3, -14 -74 .4","-2 -80 .4, 10 -84 3, 18 -78 .4","-56 -50 .4, -52 -56 2.6, -44 -58 .4"])q.br(d,"#ffc08a",.8)});
    for(const m of[-1,1])q.form(O(m*52,2,8,12,m*.12),K,2.2,{ink:LI,sh:.25,sw:4});
    const f=S("0 -62, 28 -58, 46 -40, 50 -14, 49 8, 46 28, 38 48, 20 62, 0 66, -20 62, -40 48, -48 28, -51 8, -52 -14, -47 -40, -28 -58");
    skin(q,f,K,{top:"-62 -72, 62 -72, 62 -10, 50 -6, 44 -26, 22 -40, 0 -36, -22 -40, -46 -26, -52 -6, -62 -10",sc:"#4f7ea4",ta:.7,side:"62 -40, 62 40, 14 80, 4 64, 34 40, 44 12, 44 -12",sd:"#6a96b4",blush:"#e0868c",ba:.24,at:[[-32,14,15],[28,14,15]],ink:LI,w:2.8});
    nose(q,-4,20,1.3,"#6f9cb8","#23394e",{hi:.8});
    /* beard: three waves and a moustache, combed */
    const b=S("-52 -2!, -45 18, -36 27, -22 27, -4 24, 15 27, 32 27, 43 18, 50 -2!, 56 22, 54 46, 58 62!, 48 62, 44 80, 46 92!, 32 88, 22 100, 16 112!, 4 102, -6 102, -18 114!, -24 100, -34 88, -48 92!, -46 78, -50 62, -60 62!, -56 44, -58 22");
    q.soft(S("-54 0, -46 14, -34 21, -4 19, 32 21, 46 14, 52 0, 50 40, -50 40"),"#3f6a8c",.5,2.4);
    q.form(b,H,3,{sw:11,sh:.42},()=>{for(const d of["-46 24 .3, -44 50 2, -52 60 .3","-32 40 .3, -34 66 2.2, -44 86 .3","-16 48 .3, -14 76 2.2, -20 104 .3","2 50 .3, 2 76 2.2, 2 98 .3","20 48 .3, 20 76 2.2, 16 102 .3","34 40 .3, 36 64 2.2, 42 86 .3","46 24 .3, 46 46 2, 52 60 .3"])q.br(d,"#5e1a14",.75);for(const d of["-40 36 .4, -38 58 3, -44 72 .4","-8 54 .4, -6 76 3, -10 92 .4","27 46 .4, 28 68 3, 24 84 .4"])q.br(d,"#ffb27a",.65)});
    q.soft(S("-14 42, -4 40, 8 42, 6 48, -12 48"),"#5e1a14",.8,1.6);q.fill(S("-13 41.4!, -4 40, 6 41.4!, 2 45.6, -8 45.8"),["#d98a86","#b8605e"]);q.br("-15 40.6 .4, -4 42.4 1.6, 8 40.4 .4","#3a1418");
    q.form(S("-4 29!, -14 26, -28 30, -38 42, -50 46!, -42 53, -28 50, -14 41, -4 38!, 6 41, 21 50, 35 52, 44 45!, 32 41, 21 30, 7 26"),["#f5a06c","#c9542e","#7c281a"],2.5,{sh:.28,sw:4},()=>{q.br("-10 33 .3, -24 38 1.6, -38 47 .3","#5e1a14",.7);q.br("3 33 .3, 17 38 1.6, 32 46 .3","#5e1a14",.7)});
    /* eyes that have seen the river from below */
    const E={tilt:-.6,lid:.38,iris:["#5a3a10","#c8902c","#ffe08a"],look:[-.6,.5],r:.6,line:"#132030",cl:"#3a5c7a",cg:4,fl:.5,fu:-.6,bag:.95,crease:.75,ll:"#2c4a62"};
    eye(q,-28,-3,22.5,16,-1,E);eye(q,19,-3,24,16.5,1,E);
    q.br("-13 -20.6 1.8, -23 -21.6 6, -36 -18.4 5.4, -48 -9.4 .4","#a83c22");q.br("4 -21 1.8, 14 -22.4 6.2, 28 -19.6 5.6, 41 -10.4 .4","#a83c22");q.br("-20 -31 .2, -6 -33 1.2, 8 -31 .2","#4f7ea4",.7);
    q.form(S("-51 -30!, -54 -50, -38 -70, -2 -79, 36 -70, 53 -50, 50 -30!, 28 -46, 0 -50, -28 -46"),H,2.6,{sw:8,sh:.3},()=>{for(const d of["-30 -48 .3, -26 -62 2, -10 -68 .3","-6 -52 .3, 2 -66 2, 18 -68 .3","18 -50 .3, 30 -60 2, 42 -54 .3"])q.br(d,"#5e1a14",.8);for(const d of["-40 -56 .4, -32 -66 3, -18 -71 .4","6 -70 .4, 20 -70 3, 32 -64 .4"])q.br(d,"#ffc08a",.8)});
    /* band */
    q.form(S("-52 -36!, -28 -50, 0 -54, 28 -50, 51 -36!, 50 -27!, 28 -40, 0 -44, -28 -40, -51 -27!"),["#6cc4bc","#2f8a8c","#14505a"],2.4,{sh:.2,sw:4});q.form(O(0,-49,6.4,7),["#fff6c8","#f0b843","#a3661c"],2,{sh:0});q.fill(O(-2,-51.4,1.6),"#fff");
  });
  /* the nine skulls, five of them in the picture */
  const sk=(x,y,z,a)=>q.at(x,y,z,a,()=>{q.form(S("-11 -2, -9 -11, 0 -14, 9 -11, 11 -2, 8 5, 6 7!, 5 13, -5 13, -6 7!, -8 5"),BN,2.4,{sh:.26,sw:4});for(const m of[-1,1])q.fill(O(m*4.4,-1.4,2.8,3.4,m*.2),"#2a1c18");q.fill(S("0 3!, 1.8 6.4!, -1.8 6.4!"),"#2a1c18");for(const t of[-2.4,0,2.4])q.br([[t,9,.7],[t,12.4,.7]],"#6a5638")});
  sk(52,214,.96,22);sk(204,213,.96,-20);sk(76,238,1,12);sk(180,238,1,-12);sk(128,249,1.02,0)}};

/* Lei Zhenzi: the hundredth son, noble as weather */
PF.deathknight={ring:"#4a4694",wash:"#b4b0ea",f(q){const g=q.g,K=["#8d9be0","#4d57a8","#23265c"],LI="#12122c",CR=["#ffb27c","#d8623a","#7e2418"],GD=["#fff0b4","#eab243","#9a5c1c"],WH=["#ffffff","#ece8f0","#aaa4c0"];
  /* a white wing and a wing of thunder */
  for(let i=0;i<5;i++)q.at(66,214,1,-78+i*17,()=>q.form(S("-9 0!, -14 -60, -11 -108, 2 -128!, 12 -106, 13 -58, 9 0!"),WH,2.6,{sw:6,sh:.24},()=>{q.br("0 -10 .5, 1 -60 1.4, 1 -118 .3","#9a94b4",.8);for(const[x,y]of[[-5,-84],[5,-66],[-4,-46]])q.fill(O(x,y,2.4,3.4),"#4a4660")}));
  for(let i=0;i<5;i++)q.at(190,214,1,78-i*17,()=>q.form(S("-9 0!, -13 -58, -12 -106, -2 -128!, 11 -108, 14 -60, 9 0!"),["#9c8cf0","#5444b4","#241a64"],2.6,{sw:6,sh:.24},()=>q.br("0 -14 .5, -2 -40 2.4, 3 -52 2.4, -1 -80 2, 2 -116 .3","#dcd4ff",.95)));
  robe(q,["#e6c88a","#a07c46","#54381c"],{d:"14 262!, 18 240, 32 224, 58 217, 86 211, 100 202, 128 214, 158 202, 172 211, 200 217, 226 224, 240 240, 244 262!"},()=>{for(const m of[-1,1])q.br([[128+m*62,240,2.4],[128+m*50,234,2.4],[128+m*46,246,2.4],[128+m*56,252,2.4],[128+m*66,250,2.4],[128+m*70,234,2],[128+m*56,226,1]],"#3f8a7c",.9)});q.paper(.35);
  q.form(S("92 178!, 166 178!, 166 208, 128 226, 92 208"),K,2.6,{sw:9});
  q.form(S("82 198!, 104 214, 128 219, 154 214, 176 198!, 184 214!, 158 231, 128 236, 100 231, 75 214!"),WH,2.8,{sh:.26,sw:6},()=>{q.br("84 207 .4, 128 227 1.6, 176 206 .4","#9a94b4",.8)});
  q.at(128,142,1.02,-4,()=>{
    /* crest, like a fire somebody is blowing on */
    for(const[a,h,w]of[[-66,56,.92],[64,54,.92],[-46,70,1.04],[44,68,1.04],[-23,80,1.1],[22,78,1.1],[0,88,1.2]])q.at(a*.36,-40,1,a*.86,()=>q.form(S([[-7*w,6],[-12*w,-h*.42],[-6*w,-h*.78],[2,-h],[10*w,-h*.7],[12*w,-h*.36],[7*w,6]].map((p,i)=>{p.c=i===3||i===0||i===6;return p})),CR,2.8,{sw:7,sh:.36},()=>{q.br([[0,0,1],[0,-h*.5,2],[1,-h*.92,.3]],"#7e2418",.75);q.br([[-6*w,-h*.3,.3],[-6*w,-h*.55,2.4],[-2,-h*.8,.3]],"#ffd8a0",.75)}));
    /* ears */
    for(const m of[0,1]){q.form(S("44 0!, 58 -16, 78 -34!, 74 -14, 66 4, 52 16, 44 16!",m),K,2.6,{ink:LI,sw:6});q.fill(S("51 0, 62 -13, 71 -24!, 67 -9, 58 4, 51 9",m),"#2a2c66");g.lineWidth=4.6;g.strokeStyle=INK_;g.beginPath();g.arc((m?-1:1)*58,18,5,0,7);g.stroke();g.lineWidth=2.4;g.strokeStyle="#f0b43c";g.stroke()}
    const f=S("0 -60, 28 -55, 45 -36, 48 -12, 49 10, 44 34, 28 52, 0 62, -28 52, -46 34, -51 10, -50 -12, -47 -36, -28 -55");
    q.form(f,K,3,{ink:LI,sw:12,sh:.5},()=>{q.soft(S("-60 -70, 60 -70, 60 -20, 46 -18, 26 -32, 0 -30, -28 -32, -48 -18, -60 -20"),"#1c1c50",.7,3.4);
      q.glow(-26,24,20,"#c6d0ff",.5,"screen",14);for(const d of["-46 4 .3, -42 12 1.6, -34 16 .3","-44 16 .3, -38 24 1.6, -30 26 .3","42 4 .3, 38 12 1.6, 31 16 .3","40 16 .3, 35 24 1.6, 27 26 .3"])q.br(d,"#b4c0ff",.5);
      /* paler round the eyes */
      q.soft(S("-46 0, -38 -14, -22 -14, -12 0, -22 14, -38 12"),"#a8c8ff",.55,3,"screen");q.soft(S("40 0, 32 -14, 14 -14, 4 0, 12 14, 32 12"),"#a8c8ff",.5,3,"screen")});
    for(const[x,y,l,w,a,b]of[[47,6,32,22,146,-10],[-49,6,32,22,-146,10],[44,24,36,24,158,-10],[-46,24,36,24,-158,10],[31,40,34,24,168,-7],[-33,40,34,24,-168,7],[13,48,30,22,176,-3],[-15,48,30,22,-176,3]])lock(q,x,y,l,w,a,K,b,"#aebaff",LI);
    /* calm eyes, a light behind them */
    const E={tilt:4,lid:.3,iris:["#4aa0e8","#a6e4ff","#f4feff"],look:[-1,0],r:.6,line:"#0c0c24",cl:"#141440",cg:3.8,crease:0,pup:"#1c3a78",fl:.7,fu:.2,ll:"#141440",shd:.3};
    q.glow(-28,0,24,"#8ed4ff",.7,"screen",17);q.glow(18,0,25,"#8ed4ff",.7,"screen",17);eye(q,-28,0,23,15.5,-1,E);eye(q,18,0,25,16,1,E);
    q.br("-13 -7.4 2.6, -23 -12.6 6.4, -37 -17 5, -50 -17 .4","#c8522e");q.br("2 -7.4 2.6, 12 -13 6.6, 27 -18 5.2, 42 -18 .4","#c8522e");
    /* the beak the apricots gave him */
    q.soft(S("-18 0, 4 -4, 16 6, 20 30, 6 54, -6 66, -18 40"),"#141440",.55,3);
    q.form(S("-14 34!, -4 40, 7 34!, 4 46, -3 52!, -10 46"),["#d99a3c","#a8641e","#5e3010"],2.4,{ink:"#2a160c",sh:.3,sw:4});
    q.form(S("-6 -17, 3 -11, 8 4, 11 20, 8 34!, 2 41, -7 62!, -12 44, -17 36!, -18 20, -15 4, -12 -11"),GD,2.8,{ink:"#2a160c",sw:7,sh:.36},()=>{q.br("-8 -10 .4, -11 8 4, -11 26 3.4, -7 44 .4","#fffbe2",.9);q.br("8 2 .3, 9 20 2, 4 34 .3","#a8641e",.6)});
    q.br("-15.4 12 .3, -14.4 17 2, -12 19.6 .3","#5e3010",.9);q.br("7.6 12 .3, 6.8 17 2, 4.6 19.6 .3","#5e3010",.9);q.br("-17 35.6 .3, -24 36 1.8, -31 31 .3",LI);q.br("8 34.6 .3, 16 35.4 1.8, 24 29.6 .3",LI);
    /* circlet with a small thunder */
    q.form(S("-50 -28!, -28 -42, 0 -46, 28 -42, 49 -28!, 48 -18!, 28 -31, 0 -35, -28 -31, -49 -18!"),GD,2.6,{sh:.24,sw:4});q.form(O(-1,-40,9,9.6),["#c8bcff","#6a58d0","#2a1c70"],2.4,{sh:0});q.br([[-5,-42,1],[-1,-45,1.8],[3,-42,1.8],[2,-37,1.8],[-2,-37,1.6],[-1.4,-40.4,.8]],"#f4f0ff");
  })}};

/* Black Wind Bear: went in to help, came out with a garden */
PF.druid={ring:"#4c7f38",wash:"#b9d68e",f(q){const g=q.g,K=["#6e6672","#38333e","#15121a"],TN=["#f4d5a6","#cc9d66","#855a34"],HT=["#fff0c0","#e6c472","#96713a"],GN=["#c6ec8c","#62a844","#235f2c"],LI="#0f0c13";
  /* flowering hoe over the shoulder */
  q.at(216,130,1,10,()=>{q.form(S("-4 -110!, 4 -110!, 4 150!, -4 150!"),["#d9a26a","#8f5c34","#4a2a18"],2.4,{ang:0,sh:0});for(const[x,y,z,c]of[[-12,-98,1.05,0],[12,-106,1.2,1],[2,-82,.9,1],[16,-84,.8,0]])q.at(x,y,z,x*2,()=>{for(let i=0;i<5;i++)q.at(0,0,1,i*72,()=>q.form(S("0 0!, 6.4 -5, 5 -13, 0 -15, -5 -13, -6.4 -5"),c?["#ffffff","#fbd3e0"]:["#fff0f4","#f29ab8"],1.7,{sh:0}));q.fill(O(0,0,3.2),"#f3c04a")})});
  q.form(S("0 262!, 6 230, 32 206, 82 192, 128 196, 174 192, 222 206, 246 230, 252 262!"),K,3.4,{sw:16});
  /* leaves on his shoulders */
  for(const[x,y,a,z]of[[44,214,-70,1.1],[62,206,-42,1.15],[84,202,-16,1],[200,212,66,1.1],[184,206,40,1.15],[164,202,16,1]])q.at(x,y,z,a,()=>{q.form(S("0 14!, -10 2, -9 -16, 0 -34!, 9 -16, 10 2"),GN,2.5,{sh:.26,sw:5});q.br("0 10 .4, 0 -8 1.6, 0 -28 .3","#eaf8b0",.85)});
  q.form(S("74 214!, 96 234, 128 240, 162 234, 184 214!, 176 246, 150 264, 108 264, 82 246"),["#ffffff","#e4edf4","#a9bccc"],2.6,{sh:.2,sw:6});q.paper(.25);
  q.at(127,138,1.1,4,()=>{
    for(const m of[-1,1]){q.form(O(m*46,-44,18,18),K,3,{ink:LI,sw:6});q.fill(O(m*46,-42,10.5,11),["#b07a62","#7a4a40"])}
    const f=S("0 -64, 30 -59, 50 -40, 58 -12, 62 10, 61 24, 69 37!, 58 39, 52 47, 55 61!, 40 60, 22 67, 0 69, -24 67, -42 60, -57 60!, -53 47, -59 39, -71 36!, -62 24, -63 10, -59 -12, -51 -40, -30 -59");
    q.form(f,K,3.2,{ink:LI,sw:15,sh:.5},()=>{q.soft(S("-70 -80, 70 -80, 70 -26, 50 -18, 0 -26, -52 -18, -70 -26"),"#0f0c16",.75,4);q.glow(-36,20,24,"#a89aa8",.5,"screen",20);
      for(const d of["-50 22 .3, -49 33 1.8, -55 43 .3","-43 38 .3, -40 49 1.8, -44 58 .3","49 22 .3, 48 33 1.8, 54 43 .3","42 38 .3, 39 49 1.8, 43 58 .3"])q.br(d,"#0c090e",.8)});
    /* the lighter mask round the eyes, the muzzle */
    q.soft(S("-44 -4, -34 -19, -18 -16, -10 0, -20 14, -38 12"),"#a08a86",.7,2.6,"screen");q.soft(S("38 -4, 28 -19, 12 -16, 2 0, 12 14, 32 12"),"#a08a86",.65,2.6,"screen");
    const m=S("-5 4, 10 7, 22 19, 27 36, 20 52, 4 60, -12 60, -28 52, -35 36, -30 19, -19 7");q.form(m,TN,2,{ink:"#3a2418",sw:9,sh:.34},()=>q.glow(-16,26,15,"#fffaf0",.7,"screen"));
    q.br("-4 26 1, -4 38 2.4, -4 41 1.2","#33201c");q.br("-24 38 .3, -20 45 2, -11 47 2.6, -4 40.6 2, 4 47 2.6, 13 44.4 2, 17.4 37 .3","#33201c");q.br("-10 53 .3, -4 54.4 1.5, 3 53 .3","#a87446",.8);
    q.form(S("-4 7, 8 9, 13 16, 7 25, -4 29!, -15 25, -21 16, -16 9"),["#5a5058","#241e26","#0c090e"],2.2,{ink:LI,sh:0});q.glow(-9,12,8,"#ffffff",.85,"screen",3.6);
    const E={tilt:.4,lid:.2,iris:["#7a3c0c","#e69a26","#ffe08e"],look:[-.6,.2],r:.66,line:"#0c090e",cl:"#0c090e",crease:0,fl:.2,fu:-.2,ll:"#0c090e",pup:"#140c08"};
    eye(q,-29,-3,21,17,-1,E);eye(q,20,-3,22,17.5,1,E);
    q.br("-17 -18 2, -26 -22.6 7, -38 -19 .6","#c99866");q.br("8 -18.6 2, 18 -23.6 7, 30 -20 .6","#c99866");
    /* the hat */
    q.at(-1,-3,1,0,()=>{q.soft(S("-60 -20, -30 -28, 0 -31, 32 -28, 60 -20, 60 -40, -60 -40"),"#08060c",.6,3);
      q.form(S("-42 -44!, -40 -66, -28 -86, 0 -93, 28 -87, 41 -66, 43 -44!, 0 -52"),HT,3,{sw:10},()=>{for(let i=-3;i<4;i++)q.br([[i*13,-46,.5],[i*11,-70,1.3],[i*6,-92,.4]],"#96713a",.55);q.br("-34 -58 .3, 0 -66 1.2, 36 -58 .3","#96713a",.6)});
      q.form(S("-43 -48!, -20 -57, 0 -59, 22 -57, 44 -48!, 44 -39!, 0 -48, -43 -39!"),["#8fd07a","#3f8a4a","#1f5030"],2.4,{sh:.2,sw:4});
      q.form(S("-96 -26!, -72 -42, -40 -49, 0 -52, 42 -49, 74 -42, 98 -26!, 70 -26, 36 -32, 0 -34, -36 -32, -68 -26"),HT,3.2,{sw:7,sh:.4},()=>{for(let i=-7;i<8;i++)q.br([[i*7,-50,.4],[i*9.6,-40,1.3],[i*13,-24,.4]],"#96713a",.55);q.br("-84 -31 .3, 0 -44 1.4, 86 -31 .3","#fffbe2",.8)});
      q.at(36,-52,1.05,10,()=>{for(let i=0;i<5;i++)q.at(0,0,1,i*72,()=>q.form(S("0 0!, 6.4 -5, 5 -13, 0 -15, -5 -13, -6.4 -5"),["#ffffff","#fbc3d6"],1.8,{sh:0}));q.fill(O(0,0,3.4),"#f3c04a")})});
  })}};

/* Tiger Might: lost his head once and has carried it with care ever since */
PF.shaman={ring:"#c07a2a",wash:"#f0cf8c",f(q){const g=q.g,K=["#ffc476","#ee8c34","#a64c18"],WH=["#ffffff","#fbf0dc","#cdb692"],DK="#2a1512",LI="#2a1410",HT=["#5e5a70","#28252f","#0e0c12"],BL=["#86a8d0","#40618c","#1c304e"];
  robe(q,BL,{d:"6 262!, 12 240, 26 222, 50 211, 78 204, 94 195, 128 206, 164 195, 180 204, 208 211, 232 222, 244 240, 250 262!"},()=>folds(q,"#101e34","#c2d8f0"));
  q.form(S("92 196!, 128 250, 166 196!, 180 206!, 136 262!, 120 262!, 78 206!"),["#fff6da","#e9cf98","#a88a54"],2.6);q.paper(.35);
  q.at(127,140,1.08,-3,()=>{
    for(const m of[-1,1]){q.form(O(m*48,-42,18,18.6),K,3,{ink:LI,sw:6});q.fill(O(m*48,-40,10.5,11.4),["#ffe9dc","#f2b49c"])}
    /* white ruff */
    const RF=["#ffffff","#fbf1de","#d6c3a2"];q.fill(S("-52 -30, 50 -30, 66 0, 62 34, 40 66, 0 78, -42 66, -64 34, -68 0"),"#f6ead4");for(const m of[-1,1])for(const[x,y,l,w,a,b]of[[48,-18,40,26,112,-10],[52,2,44,28,126,-13],[51,22,46,28,142,-13],[42,42,42,28,156,-11],[27,58,34,26,168,-7]])lock(q,x*m-1,y,l,w,a*m,RF,b*m,"#ffffff",LI);
    const f=S("0 -62, 28 -58, 48 -42, 55 -16, 57 8, 53 28, 40 48, 18 62, 0 65, -20 62, -43 48, -55 28, -59 8, -57 -16, -49 -42, -28 -58");
    q.form(f,K,3,{ink:LI,sw:13,sh:.36},()=>{q.soft(S("-70 -80, 70 -80, 70 -34, 44 -28, 0 -32, -46 -28, -70 -34"),"#7a2c10",.55,4);
      /* white cheeks and brows */
      for(const m of[0,1])q.soft(S(m?"62 4!, 44 8, 32 20, 26 40, 30 64, 66 60":"58 4!, 42 8, 30 20, 22 40, 28 64, 64 60",m),"#fff8ec",1,1.2,"source-over");
      q.soft(S("-12 -13, -22 -26, -38 -28, -47 -16, -36 -18, -24 -14"),"#fff8ec",.95,.9,"source-over");q.soft(S("2 -13, 12 -26, 28 -28, 39 -16, 28 -18, 14 -14"),"#fff8ec",.95,.9,"source-over");
      /* stripes */
      for(const d of["-58 -6 .4, -48 -3 4.4, -41 2 .4","-58 12 .4, -48 14 4.8, -39 19 .4","-53 32 .4, -44 32 4.4, -36 35 .4","-40 -44 .4, -32 -38 4, -26 -30 .4"])q.br(d,DK);for(const d of["57 -6 .4, 46 -3 4.4, 38 2 .4","57 12 .4, 46 14 4.8, 36 19 .4","52 32 .4, 42 32 4.4, 33 35 .4","37 -44 .4, 28 -38 4, 21 -30 .4"])q.br(d,DK);
      q.br("-22 -48 .4, -5 -41 4.6, 12 -48 .4",DK);q.br("-17 -37 .4, -5 -32 4.2, 7 -37 .4",DK);q.br("-11 -27 .4, -5 -23.6 3.4, 1 -27 .4",DK)});
    /* bridge and muzzle */
    q.soft(S("2 -14, 9 0, 11 14, 2 14, 3 0"),"#b8541c",.6,2);
    const m=S("-5 18, 8 16, 21 24, 24 36, 14 47, -1 47, -5 45, -9 47, -25 47, -35 36, -31 24, -18 16");
    q.br("-22 47 .3, -5 58 2.4, 12 47 .3","#5a2018");q.form(m,WH,2.2,{ink:"#4a2a20",sw:7,sh:.24});
    q.form(S("-5 10, 6 9, 11 14, 5 22, -5 27!, -15 22, -21 14, -16 9"),["#f7a898","#d3665e","#8a3034"],2.2,{ink:LI,sh:0});q.glow(-9,13,7,"#ffffff",.8,"screen",3);q.br("-5 26 1, -5 36 2.2, -5 40 1",LI);q.br("-22 42 .3, -14 45.6 2, -5 40 2.2, 4 45.6 2, 12 42 .3",LI);
    for(const[x,y]of[[-22,30],[-26,35],[-19,37],[12,30],[16,35],[9,37]])q.fill(O(x,y,1.1),"#8a5a48");
    /* beard */
    q.form(S("-16 50!, -5 55, 7 50!, 10 68, 4 86, -2 106!, -11 88, -18 68"),WH,2.6,{sh:.26,sw:5},()=>{q.br("-9 58 .3, -9 74 1.4, -4 94 .3","#b89c74",.8);q.br("1 58 .3, 1 74 1.4, -1 92 .3","#b89c74",.7)});
    /* eyes under a serious brow */
    const E={tilt:3.4,lid:.34,iris:["#3c6a14","#a6c832","#f8f6a0"],look:[-.8,.2],r:.62,line:"#1c0e0c",cl:"#7a3414",cg:3.6,fl:.8,fu:.2,lw:4.2,shd:.4,ll:"#3a1c14",bag:.5};
    eye(q,-28,-3,24,16.5,-1,E);eye(q,18,-3,25.5,17,1,E);
    q.br("-12 -11 2, -22 -17 5, -36 -21 3.8, -48 -19 .4",DK);q.br("2 -11 2, 12 -17.4 5.2, 27 -21.6 4, 40 -19.4 .4",DK);
    /* a scholar's moustache */
    q.br("-8 30 1, -18 31 5, -32 39 4.6, -43 56 3.6, -44 76 2.4, -52 92 .3",INK_);q.br("-2 30 1, 8 31 5, 23 39 4.6, 35 56 3.6, 37 76 2.4, 45 92 .3",INK_);q.br("-10 30.6 .4, -19 31.4 1.6, -32 39.4 1.5, -42 56 .4","#7c7288",.9);q.br("0 30.6 .4, 9 31.4 1.6, 22 39.4 1.5, 33 56 .4","#7c7288",.9);
    /* hat and its warning */
    q.form(S("-38 -52!, -34 -84, -36 -118!, 0 -126, 36 -118!, 34 -84, 38 -52!, 0 -62"),HT,3.2,{sw:10},()=>q.br("-27 -62 .5, -25 -86 4, -27 -112 .5","#8d88a4",.75));
    q.form(S("-14 -120!, 13 -120!, 14 -56!, -13 -56!"),["#fff2a8","#f2cb52","#c08a26"],2.2,{sh:.14,sw:4});for(const y of[-110,-98,-86]){q.br([[-7,y+4,.6],[-3,y-2,2],[3,y-2,2],[7,y+4,.6]],"#b8281e");q.br([[-4,y+7,.6],[4,y+7,1.6]],"#b8281e")}q.br("0 -78 1.6, 0 -64 2",  "#b8281e");
    q.form(S("-46 -44!, -24 -57, 0 -61, 25 -57, 46 -44!, 46 -34!, 24 -46, 0 -50, -24 -46, -46 -34!"),["#fff3b8","#ecb544","#a3661c"],2.7,{sh:.24,sw:4});
  });}};

/* ---- those who talk on the way and have a human face */
const shut=(q,x,y,w,s,c="#3a201c")=>{q.br([[x-s*w/2,y-1,.4],[x-s*w*.2,y+2.6,2],[x+s*w*.12,y+3,2.6],[x+s*w*.4,y-.2,2.6],[x+s*w*.62,y-3,.3]],c);q.br([[x-s*w*.4,y-6,.2],[x,y-8.4,1],[x+s*w*.46,y-6,.2]],c,.45);for(const t of[.1,.26,.4])q.br([[x+s*w*t,y+2.6-t*4,1.2],[x+s*w*(t+.1),y+6-t*5,.2]],c)};
/* the Old Earth God: a small roof on his head, soup on his mind */
PF.earth={ring:"#a8562c",wash:"#f0c48a",f(q){const g=q.g,K=["#ffeedc","#f8d2b4","#dc9f7c"],W=["#ffffff","#f3ede2","#c4b8a6"],LI="#4a241c";
  q.at(40,150,1,-9,()=>{q.br("0 130 11, -4 40 11, 6 -10 10, -6 -50 9, 4 -84 8, 22 -92 6, 26 -76 3",INK_);q.br("0 130 7, -4 40 7, 6 -10 6, -6 -50 5.4, 4 -84 4.6, 21 -91 3, 25 -78 1.2","#a5693c");q.br("-3 120 1, -6 40 2, 3 -10 2, -8 -48 1.8, 2 -84 1.4","#e0a878",.8)});
  robe(q,["#c99660","#8d5c36","#4c2c1a"],{},()=>folds(q,"#2e180c","#ecc698"));q.form(S("70 205!, 96 199!, 128 226, 162 199!, 190 205!, 178 230, 128 248, 82 230"),["#a8cf8c","#5f9458","#2c5430"],2.8);q.paper(.35);
  q.at(128,130,1.08,3,()=>{
    for(const m of[-1,1]){q.form(O(m*54,4,10,15,m*.12),K,2.4,{ink:LI,sh:.25,sw:5});q.br([[m*52,-4,.3],[m*56,3,1.4],[m*53,10,.3]],"#c07a5a",.8)}
    const f=S("0 -50, 30 -46, 48 -28, 52 0, 48 24, 34 44, 0 54, -34 44, -50 24, -54 0, -50 -28, -30 -46");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -14, 40 -22, 0 -26, -42 -22, -60 -14",sc:"#c98460",side:"64 -40, 64 40, 20 70, 40 20, 46 -10",sd:"#e0a27c",blush:"#ea5a46",ba:.5,at:[[-31,15,17],[28,15,17]],ink:LI},()=>{for(const d of["-16 -28 .2, 0 -30 1.2, 16 -28 .2","-12 -22 .2, 0 -24 1, 12 -22 .2"])q.br(d,"#c98460",.8)});
    q.form(O(-3,16,12.5,11),["#ffd6bc","#f4a686","#cf7458"],2,{ink:LI,sh:.2,sw:4});q.glow(-7,11,6,"#fff",.85,"screen",4);
    /* eyes that smile by themselves */
    for(const s of[-1,1]){const x=s*23-2;q.br([[x-11,2,.6],[x-5,-4.6,2.8],[x+3,-5,3],[x+11,1.4,.6]],"#2a1410");for(const d of[[13,-4,19,-7],[13.6,0,20,.4],[12.6,4,18,7]])q.br([[x+s*d[0],d[1],1.3],[x+s*d[2],d[3],.2]],"#b8745a",.8);q.br([[x-8,7,.2],[x,9.4,1.2],[x+8,7,.2]],"#b8745a",.7)}
    /* beard, whiskers, eyebrows */
    q.form(S("-50 12!, -40 30, -22 32, -3 27, 17 32, 35 30, 48 12!, 58 40, 56 68, 62 92!, 52 92, 50 116, 54 134!, 30 134, 0 136, -30 134, -56 134!, -52 114, -54 92, -64 92!, -58 66, -60 38"),W,3,{sw:12,sh:.3},()=>{for(const d of["-46 34 .3, -44 62 2, -52 80 .3","-32 44 .3, -34 78 2.2, -40 108 .3","-14 52 .3, -14 90 2.2, -8 122 .3","6 52 .3, 8 90 2.2, 4 124 .3","26 46 .3, 30 80 2.2, 32 108 .3","42 34 .3, 44 62 2, 52 80 .3"])q.br(d,"#b3a48e",.85)});
    q.fill(S("-13 41!, -4 38, 6 41!, 2 49, -9 49"),["#8a2f2a","#c8605a"]);
    q.form(S("-3 26!, -14 23, -28 28, -38 41, -52 46!, -40 54, -24 48, -12 38, -3 35!, 7 38, 19 48, 35 54, 47 46!, 33 41, 23 28, 9 23"),W,2.6,{sh:.24,sw:4});
    for(const m of[0,1])q.form(S(m?"9 -14!, 18 -26, 32 -28, 44 -19, 54 -2, 55 18!, 46 6, 38 -8, 26 -13":"13 -14!, 24 -25, 38 -26, 50 -16, 60 0, 60 22!, 51 8, 43 -6, 30 -12",m),W,2.5,{sh:.22,sw:4});
    /* the little roof */
    q.form(S("-30 -52!, -26 -72, 0 -78, 26 -72, 30 -52!"),["#c98a5a","#8a4a32","#4c2018"],2.6,{sh:.2,sw:4});
    q.form(S("-78 -52!, -66 -44, -30 -40, 0 -39, 30 -40, 64 -44, 77 -54!, 60 -58, 38 -74, 22 -92!, 0 -95, -22 -92!, -38 -74, -60 -57"),["#cfe0e2","#8fa9b2","#4c6470"],3,{sw:8},()=>{for(let i=-4;i<5;i++)q.br([[i*4.6,-94,.8],[i*8,-70,2],[i*14,-42,2.4]],"#4c6470",.6)});
    q.br("-86 -64 3, -74 -50 7, -34 -40 7.4, 0 -39 7.4, 34 -40 7.4, 72 -51 7, 85 -66 3",INK_);q.br("-85 -63 1, -73 -50.6 3.6, -34 -41 4, 0 -40 4, 34 -41 4, 71 -51.6 3.6, 84 -65 1","#a8483a");q.form(S("-26 -90!, 0 -96, 26 -90!, 24 -98!, 0 -103, -24 -98!"),["#d8745c","#a8483a","#6a2420"],2.4,{sh:0});q.form(O(0,-108,7,7.6),["#fffaf0","#ecd9b0","#b0946a"],2.4,{sh:0});
  })}};

/* Guanyin: the moon behind her and all the time in the world */
PF.guanyin={ring:"#b08a3a",wash:"#f4e2ae",f(q){const g=q.g,K=["#fff6ea","#fee6d2","#f0c2a4"],H=["#5a5468","#2a2432","#120e18"],W=["#ffffff","#f1f4f8","#b4c2d2"],GD=["#fff6c8","#f0c04c","#a8701e"];
  g.save();const M=g.createRadialGradient(128,112,20,128,112,108);M.addColorStop(0,"#fffef4");M.addColorStop(.8,"#fff1c4");M.addColorStop(1,"#f3d68c");g.fillStyle=M;g.shadowColor="rgba(240,200,110,.8)";g.shadowBlur=22;g.beginPath();g.arc(128,112,104,0,7);g.fill();g.restore();
  /* veil */
  q.form(S("128 26, 164 36, 184 72, 188 120, 200 170, 222 214, 232 262!, 24 262!, 34 214, 56 170, 68 120, 72 72, 92 36"),W,3,{ink:"#33404e",sw:16,sh:.3},()=>{for(const d of["70 130 .3, 58 190 2.6, 48 256 .6","186 130 .3, 198 190 2.6, 210 256 .6","84 190 .3, 76 224 2.4, 76 260 .6","174 190 .3, 182 224 2.4, 180 260 .6"])q.br(d,"#8fa2b8",.75)});
  q.form(S("96 200!, 128 240, 162 200!, 176 210!, 136 262!, 120 262!, 82 210!"),["#fff8e0","#f0d8a0","#bb9450"],2.4);q.paper(.2);neck(q,110,148,164,K,"#d09a80","#5a2c24");
  q.at(128,122,1.06,-4,()=>{
    q.form(S("0 -68, 30 -62, 48 -40, 50 -6, 46 22, 42 34!, -42 34!, -46 22, -50 -6, -48 -40, -30 -62"),H,0,{sh:0});
    const f=S("0 -62, 26 -58, 42 -40, 46 -14, 45 7, 39 26, 27 44, 11 58, 1 62, -9 60, -24 49, -36 33, -42 16, -44 2, -46 -14, -43 -40, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 0, 46 2, 38 -20, 18 -36, 0 -42, -20 -36, -38 -20, -46 2, -60 0",sc:"#dba287",side:"60 -40, 60 40, 10 76, 4 62, 26 42, 38 14, 42 -10",sd:"#edb498",blush:"#f0847a",ba:.32,ink:"#4a2420"});
    nose(q,-5,23,.95,"#d89a80","#8a4a3c");mouth(q,-4,39,20,{up:2,lip:["#cf5a58","#e08480"],h:3.6,line:"#742a28"});
    shut(q,-26,1,22,-1);shut(q,17,1,24,1);q.br("-14 -13 .8, -25 -18 2.6, -37 -16.6 2, -45 -11 .2","#3a2a28");q.br("5 -13.4 .8, 16 -18.6 2.7, 29 -17.4 2.1, 38 -11.6 .2","#3a2a28");
    q.fill(S("-4 -34!, -.8 -28, -4 -22.6, -7.2 -28"),["#ea5a44","#b0241e"]);
    for(const m of[0,1]){q.form(S(m?"-1 -62!, 16 -54, 34 -36, 43 -10, 46 14, 48 34!, 56 10, 54 -30, 40 -58, 18 -72, -1 -74!":"1 -62!, -18 -54, -36 -36, -44 -10, -46 14, -49 34!, -57 10, -56 -30, -42 -58, -20 -72, 1 -74!"),H,2.6,{sw:6});q.br(m?"16 -62 .3, 38 -44 3.2, 48 -16 .3":"-18 -62 .3, -40 -44 3.2, -49 -16 .3","#9a92b4",.6)}
    /* the veil's front edge, crown */
    q.form(S("0 -92, 32 -82, 56 -54, 62 -14, 64 24, 74 60!, 60 40, 53 8, 51 -28, 38 -58, 18 -72, 0 -75, -20 -72, -40 -58, -53 -28, -55 8, -61 40, -76 60!, -66 24, -64 -14, -58 -54, -34 -82"),W,2.8,{ink:"#33404e",sw:7,sh:.26},()=>q.br("-54 -40 .4, -34 -70 3.4, 0 -84 3.6, 26 -78 .4","#ffffff",1));
    for(const[x,y,a,z]of[[-26,-66,-26,.8],[26,-66,26,.8],[0,-71,0,1.2]])q.at(x,y,z,a,()=>{q.form(S("0 -26!, 8 -14, 11 0, 6 8!, -6 8!, -11 0, -8 -14"),GD,2.3,{sh:.2,sw:4});q.fill(O(0,-3,3.4,4.4),["#fff0ea","#e0605a"])});
    q.form(S("-38 -55!, -18 -65, 0 -68, 18 -65, 38 -55!, 37 -48!, 17 -58, 0 -61, -17 -58, -37 -48!"),GD,2.3,{sh:.2,sw:3});
  });
  /* the willow twig */
  q.br("212 262 4.4, 206 214 3.6, 214 168 2.8, 206 130 1","#4c6a34");for(let i=0;i<9;i++){const y=244-i*13,x=209+Math.sin(i*.9)*4;q.at(x,y,.62-i*.02,(i%2?58:-58),()=>q.form(S("0 0!, 8 -14, 6 -30, 0 -44!, -6 -30, -8 -14"),["#c6ec96","#6aa850","#2f6638"],2.6,{sh:0}))}}};

/* anyone the road brings along */
PF.hood={ring:"#6a5f52",wash:"#d8c8a4",f(q){const g=q.g,K=["#f7d3ac","#dba67c","#a56a48"],LI="#3a1c14",HT=["#fff0c0","#dcb46c","#8a6232"];
  robe(q,["#c3ae88","#87734f","#463822"],{},()=>folds(q,"#2a2012","#ecdcb8"));collar(q,["#cc7a5c","#97402f","#541a18"]);q.paper(.35);neck(q,104,152,164,K,"#8a5236",LI);
  q.at(128,126,1.08,4,()=>{
    for(const m of[-1,1])q.form(O(m*48-1,4,7,11,m*.12),K,2.2,{ink:LI,sh:.25,sw:4});
    const f=S("0 -62, 26 -58, 44 -40, 47 -14, 46 6, 44 22, 38 38, 24 54, 10 64, -8 65, -23 55, -37 39, -43 22, -47 4, -49 -14, -45 -40, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 8, 46 4, 24 -8, 0 -11, -26 -8, -48 4, -60 8",sc:"#8a4c30",ta:.75,side:"60 -40, 60 40, 14 80, 4 66, 28 44, 40 14, 43 -10",sd:"#b87850",blush:"#d86a4c",ba:.24,ink:LI});
    nose(q,-5,24,1.12,"#b87a54","#5a2a1c");mouth(q,-4,42,25,{up:2.4,r:1.4,line:"#5a2018",sh:"#a86444"});
    const E={tilt:1.2,lid:.34,iris:["#24140e","#6a4024","#b98250"],look:[-.6,.3],r:.62,line:"#1e100c",cg:3.6,fl:.4,fu:.1,bag:.5};eye(q,-27,0,21,14,-1,E);eye(q,17,0,23,14.5,1,E);
    q.br("-13 -13 1.6, -24 -17 4.6, -37 -15.6 3.8, -46 -9 .3","#2a1a14");q.br("4 -13 1.6, 15 -17.4 4.8, 29 -16.4 4, 39 -10 .3","#2a1a14");q.br("-16 52 .3, -8 56 1.2, 0 55 .3","#6a3a28",.5);
    q.form(S("-48 -34!, -50 -6, -46 16!, -56 2, -57 -30!"),["#5a4a42","#2c2220","#120c0c"],2,{sh:0});q.form(S("47 -34!, 49 -6, 45 16!, 55 2, 56 -30!"),["#5a4a42","#2c2220","#120c0c"],2,{sh:0});
    /* the wide cone of his hat */
    q.form(S("0 -96!, 34 -70, 78 -40, 104 -20!, 60 -14, 0 -22, -62 -14, -106 -20!, -80 -40, -36 -70"),HT,3.4,{sw:10,sh:.4},()=>{for(let i=-6;i<7;i++)q.br([[i*1.2,-94,.4],[i*7,-58,1.2],[i*15.6,-16,1]],"#8a6232",.6);for(const y of[0,1,2])q.br([[-34-y*24,-68+y*18,.3],[0,-74+y*17,1.4],[33+y*24,-68+y*18,.3]],"#8a6232",.55);q.br("-70 -42 .3, -30 -70 3, -4 -90 .4","#fffbe2",.7)});
    q.br("-48 -14 2, -44 24 2, -22 58 2, -6 70 1.4","#a8342a",.95);q.br("47 -14 2, 43 24 2, 22 57 2, 4 70 1.4","#a8342a",.95);
  })}};

/* Yellow Brows: his master's gold, his own opinion of himself */
PF.brows={ring:"#b07a22",wash:"#f4d27a",f(q){const g=q.g,K=["#fff0b4","#f2c25a","#b97c26"],LI="#4a2608",GD=["#fff6c8","#f0b843","#9a5c1c"],BR=["#fff2a0","#f0b52c","#a8661c"];
  /* the cymbal */
  q.form(O(128,104,100,100),["#ffeaa0","#d99a38","#8a5220"],3.4,{sw:16},()=>{for(const r of[88,72,56]){g.lineWidth=2;g.strokeStyle="rgba(110,60,16,.5)";g.beginPath();g.arc(128,104,r,0,7);g.stroke();g.lineWidth=1.2;g.strokeStyle="rgba(255,250,210,.7)";g.beginPath();g.arc(127,103,r-1.6,2.4,5.2);g.stroke()}});
  for(let i=0;i<14;i++){const a=i/14*6.283;q.form(O(128+Math.cos(a)*94,104+Math.sin(a)*94,4.4),["#ff9a7a","#c8362c","#74141a"],1.8,{sh:0})}
  robe(q,["#f8c46a","#cc7c2a","#743c14"],{},()=>folds(q,"#5a2808","#ffeab0"));collar(q,["#f08a6a","#b83428","#64101a"],2.8);q.paper(.35);neck(q,102,154,164,K,"#a8661c",LI);
  q.at(128,124,1.1,-4,()=>{
    for(const m of[-1,1])q.form(S([[m*46-1,-8],[m*55-1,-12],[m*60-1,0],[m*57-1,22],[m*51-1,30],[m*47-1,16]]),K,2.4,{ink:LI,sh:.25,sw:5});
    const f=S("0 -62, 28 -58, 47 -40, 51 -14, 50 10, 44 32, 28 52, 8 61, -8 61, -28 52, -44 34, -51 12, -53 -12, -48 -40, -28 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -24, 44 -34, 20 -44, 0 -46, -22 -44, -46 -34, -60 -24",sc:"#c07a24",side:"64 -40, 64 40, 14 78, 4 62, 32 42, 44 12, 46 -10",sd:"#d08a30",blush:"#e8602c",ba:.36,at:[[-33,18,17],[28,18,17]],ink:LI});
    nose(q,-5,22,1.25,"#c8862e","#6a3410");
    q.br("-25 37 .4, -15 42.6 2, -4 44.4 2.4, 8 41.6 2, 19 34 1.6, 22 29 .3","#5a1c10");q.br("19 28 .2, 23 30 1.6, 24 34 .2","#5a1c10",.9);q.soft(S("-12 51, -4 50, 5 51, -3 55"),"#b87420",.7,1);
    const E={tilt:3,lid:.36,iris:["#3a1a08","#9a5418","#f0b050"],look:[1.4,.2],r:.6,line:"#2c1408",cl:"#9a5c1c",cg:3.8,fl:.8,fu:.2,lw:4};eye(q,-26,0,22,15,-1,E);eye(q,18,0,24,15.5,1,E);
    /* the brows: a landscape of their own */
    q.form(S("-7 -8!, -14 -22, -28 -31, -46 -30, -62 -18, -72 2, -70 28!, -62 8, -52 -6, -38 -13, -22 -13"),BR,2.8,{ink:LI,sw:5,sh:.26},()=>{q.br("-16 -17 .3, -34 -23 1.6, -52 -15 .3","#a8661c",.8);q.br("-40 -26 .3, -58 -14 1.6, -67 8 .3","#a8661c",.8)});
    q.form(S("0 -9!, 8 -26, 22 -37, 40 -37, 57 -26, 68 -6, 67 22!, 58 2, 47 -12, 33 -19, 16 -17"),BR,2.8,{ink:LI,sw:5,sh:.26},()=>{q.br("10 -22 .3, 28 -29 1.6, 46 -21 .3","#a8661c",.8);q.br("34 -33 .3, 52 -21 1.6, 62 2 .3","#a8661c",.8)});
    /* one knot of hair, one gold ring */
    q.form(S("-16 -58, -20 -76, -10 -90, 8 -92, 20 -80, 17 -60, 0 -54"),["#5a4a42","#2c2220","#120c0c"],2.8,{sw:7});q.br("-10 -78 .4, -2 -86 2.8, 8 -84 .4","#a89a92",.7);q.form(S("-21 -66!, 0 -72, 22 -66!, 21 -56!, 0 -62, -20 -56!"),GD,2.4,{sh:.2,sw:3});q.form(O(0,-66,4.4,4.8),["#ff9a7a","#c8362c","#74141a"],1.8,{sh:0});
  })}};

/* the Old White Turtle: four hundred years of patience and one unanswered question */
PF.turtle={ring:"#4a7a6c",wash:"#bcd8c0",f(q){const g=q.g,F=["#fffef6","#e9eedb","#a3b498"],SH=["#dfeccd","#8fb08e","#3f6353"],LI="#2c3a30";
  /* the shell, and a small flag for customers */
  q.at(212,70,1,9,()=>{q.form(S("-3 -56!, 3 -56!, 4 150!, -4 150!"),["#d9a26a","#8f5c34","#4a2a18"],2.4,{ang:0,sh:0});q.form(S("-3 -52!, -26 -46, -48 -52!, -40 -34!, -50 -16!, -26 -14, -3 -20!"),["#f08a6a","#c23a2c","#78181a"],2.6,{sh:.2,sw:5});q.form(O(-24,-33,7.4),["#fff3b8","#f0b843","#a8661c"],1.8,{sh:0});q.fill(S("-26.4 -35.4!, -21.6 -35.4!, -21.6 -30.6!, -26.4 -30.6!"),"#7a3a14")});
  q.form(S("0 262!, 2 200, 22 146, 62 108, 128 94, 194 108, 234 146, 254 200, 256 262!"),SH,3.4,{sw:16},()=>{for(const d of["70 112 .6, 92 164 2.6, 74 222 2.6, 82 262 1","186 112 .6, 164 164 2.6, 184 222 2.6, 176 262 1","92 164 1, 128 154 2.6, 164 164 1","10 184 .6, 44 188 2.6, 80 206 1","246 184 .6, 212 188 2.6, 178 206 1"])q.br(d,"#2c4a3c",.7);for(const d of["30 150 .4, 56 124 3, 86 110 .4","18 206 .4, 34 200 2.4, 58 204 .4"])q.br(d,"#f4fbe4",.7)});
  q.form(S("86 262!, 90 220, 98 170!, 158 170!, 168 220, 172 262!"),F,3,{ink:LI,sw:10},()=>{for(const y of[206,224,242])q.br([[96,y,.3],[128,y+8,2.2],[162,y,.3]],"#7f9078",.7)});q.paper(.25);
  q.at(128,122,1.12,-4,()=>{
    const f=S("0 -62, 28 -58, 46 -40, 52 -14, 54 6, 62 22, 58 40, 38 54, 0 60, -40 54, -60 40, -64 22, -56 6, -54 -14, -48 -40, -30 -58");
    q.form(f,F,3.2,{ink:LI,sw:13,sh:.36},()=>{q.glow(-18,-40,28,"#ffffff",.8,"screen",16);q.glow(-42,24,15,"#f0a08a",.34);q.glow(38,24,15,"#f0a08a",.34);for(const d of["-22 -50 .3, -14 -44 1.6, -18 -35 .3","-2 -54 .3, 4 -46 1.6, 0 -37 .3","18 -50 .3, 22 -43 1.6, 17 -35 .3"])q.br(d,"#8fa088",.8);for(const[x,y]of[[-34,-34],[34,-32],[-8,-30],[10,-28]])q.fill(O(x,y,2.6,2),"rgba(120,144,116,.35)")});
    /* the widest, calmest mouth of the western road */
    q.br("-52 30 .4, -34 37 2, -4 35 2.6, 28 37 2, 46 28.6 .4",LI);q.br("46 25 .2, 49.6 28 1.4, 48 32 .2",LI,.8);q.br("-52 27 .2, -55.6 30 1.4, -54 34 .2",LI,.8);q.br("-14 45 .3, -4 47 1.3, 6 45 .3","#7f9078",.8);
    q.br("-13 14 .4, -10.4 17 2, -8 15.6 .3",LI);q.br("3 14 .4, .6 17 2, -1.8 15.6 .3",LI);
    const E={tilt:.2,lid:.46,iris:["#1c4a34","#4c9a6a","#c0ecb4"],look:[1,.6],r:.62,line:"#24302a",cl:"#7f9078",cg:4.4,fl:.4,fu:-.3,bag:1,crease:.85,ll:"#6a7a62"};eye(q,-30,-6,25,20,-1,E);eye(q,22,-6,26.5,20.5,1,E);
    /* eyebrows and whiskers, long enough to have an opinion */
    for(const m of[0,1])q.form(S(m?"8 -20!, 20 -30, 34 -31, 48 -20, 58 -2, 60 20!, 50 4, 40 -10, 26 -19":"16 -20!, 28 -31, 42 -31, 56 -18, 66 0, 66 22!, 57 6, 47 -9, 33 -19",m),["#ffffff","#f7f5ec","#c6cbb8"],2.4,{ink:LI,sh:.2,sw:4});
    q.form(S("-20 45!, -4 50, 12 45!, 15 60, 7 74, 10 96!, -4 84, -14 74, -20 60"),["#ffffff","#f7f5ec","#c6cbb8"],2.4,{ink:LI,sh:.2,sw:5},()=>{q.br("-12 54 .3, -10 68 1.3, -2 82 .3","#a3ab94",.8);q.br("0 55 .3, 1 70 1.3, 5 86 .3","#a3ab94",.8);q.br("8 53 .3, 8 64 1.2, 4 73 .3","#a3ab94",.7)});for(const m of[0,1])q.br(m?"26 41 2.6, 38 52 2.6, 36 70 2, 44 84 .3":"34 41 2.6, 46 52 2.6, 44 70 2, 52 84 .3",LI,1,{flip:m});
  })}};

/* ---- the kings and officials of the road ---- */
/* ---- the two brothers from the house of the furnace: the same horned family, the same bands on the horns, nothing else in common */
/* Silver Horn: the younger one. Collects treasures, and names */
PF.silverhorn={ring:"#4f5f9e",wash:"#b9c6ee",f(q){const g=q.g,K=["#fbf4ff","#e4d8f4","#ab98cf"],W=["#ffffff","#eef0fb","#aeb2d6"],SV=["#ffffff","#d5deef","#7f8cb0"],NV=["#7d97de","#3a5199","#18224f"],VI=["#cdb6ff","#8468cc","#3d2878"],LI="#231d40",HI="#2a2a4c";
  /* white hair down his back */
  q.form(S("128 96, 168 104, 188 138, 190 178, 204 214, 214 246, 206 262!, 50 262!, 42 246, 54 212, 66 178, 68 138, 88 104"),W,3,{ink:HI,sw:12,sh:.3},()=>{for(const d of["74 150 .3, 68 200 2.2, 54 244 .4","84 170 .3, 78 210 2, 68 250 .4","182 150 .3, 188 200 2.2, 200 244 .4"])q.br(d,"#8288b4",.75)});
  robe(q,NV,{d:"10 262!, 16 240, 34 224, 64 214, 98 204, 128 214, 158 204, 192 214, 222 224, 240 240, 246 262!"},()=>{for(const d of["92 222 .3, 96 244 2.4, 108 264 .5","166 222 .3, 162 244 2.4, 150 264 .5"])q.br(d,"#0e1436",.6)});
  /* shoulders of silver, in petals */
  for(const m of[0,1])q.at(128,0,1,0,()=>{q.form(S("60 212!, 82 196, 104 194, 122 200!, 112 212, 92 220, 72 224!",m),SV,2.6,{sh:.3,sw:6});q.form(S("62 222!, 76 210, 96 208, 112 218, 122 238, 124 262!, 86 262!, 80 240, 70 230"  ,m),SV,2.8,{sh:.34,sw:6.5},()=>{q.br("82 218 .4, 102 222 2.6, 112 244 .4","#ffffff",.9,{flip:m});q.br("88 236 .4, 98 246 1.6, 100 262 .4","#7f8cb0",.7,{flip:m})})});
  q.at(0,6,1,0,()=>collar(q,VI,2.6));q.paper(.3);neck(q,110,146,176,K,"#8a78b8",LI,{a:.65});
  /* a small moon on a band */
  q.br("98 220 4.6, 114 234 6, 128 239 6, 142 234 6, 158 220 4.6",LI);q.br("98 220 2, 114 233.4 3.2, 128 238.4 3.2, 142 233.4 3.2, 158 220 2","#d5deef");q.form(S("131 236!, 121 240, 119 250, 127 258, 137 254!, 129 253, 125 247, 126 241"),SV,2,{sh:0});
  q.at(124,152,.98,-5,()=>{
    /* the horns: one crescent, polished every morning */
    for(const m of[0,1]){q.form(S("20 -40!, 44 -48, 66 -66, 79 -92, 72 -122, 42 -147!, 55 -120, 56 -96, 46 -78, 28 -68, 6 -62!",m),SV,3,{ink:LI,sw:6.5,sh:.36},()=>{q.br("22 -57 .4, 50 -72 3.4, 65 -98 3, 57 -130 .4","#ffffff",.95,{flip:m});q.br("46 -49 .3, 68 -72 1.8, 74 -100 .3","#7f8cb0",.7,{flip:m})});
      q.form(S("35 -44.6!, 49 -51!, 42 -76!, 28 -68!",m),VI,2.2,{ink:LI,sh:.2,sw:4});q.form(S("69.4 -70!, 76.4 -82!, 57 -96!, 51 -86!",m),VI,2,{ink:LI,sh:.2,sw:3})}
    /* long pointed ears */
    for(const m of[0,1]){q.form(S("38 2!, 48 -14, 72 -30!, 68 -12, 58 6, 41 16!",m),K,2.3,{ink:LI,sh:.24,sw:5});q.br("46 2 .3, 56 -8 1.6, 64 -21 .3","#8a78b8",.7,{flip:m})}
    const f=S("0 -58, 24 -54, 40 -36, 43 -12, 41 8, 36 28, 27 47, 12 64, 2 68, -8 67, -24 52, -36 31, -42 10, -45 -12, -42 -36, -25 -54");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -2, 45 0, 38 -20, 22 -30, 4 -28, -20 -32, -38 -18, -46 0, -60 -2",sc:"#9484c4",ta:.62,side:"60 -40, 60 34, 10 82, 4 66, 24 42, 34 14, 40 -10",sd:"#b8a6d8",blush:"#d88ac0",ba:.24,ink:LI},()=>{q.soft(S("42 12, 32 20, 24 36, 20 52, 32 40"),"#a894cc",.6,2.4);q.soft(S("-40 14, -30 22, -20 38, -17 52, -28 40"),"#a894cc",.4,2.4)});
    nose(q,-5,23,1,"#b09cd0","#54407c",{hi:.8});
    /* he knows how you are called */
    q.br("-19 42.6 .3, -11 43 1.7, -4 43.6 2.1, 6 41.4 1.9, 15 36 1.4, 18.4 32 .3","#3c2050");q.br("16 30.6 .2, 19.6 33 1.5, 20 37 .2","#3c2050",.85);q.fill(S("6 41.6!, 11 38.8!, 10.6 46!"),"#ffffff");q.br("6 41.8 .5, 10.4 46 1, 11.4 38.8 .5","#3c2050");q.soft(S("-10 49, -3 48, 5 48.6, -2 52"),"#b48cc4",.7,1.1);
    const E={tilt:5.6,lid:.5,iris:["#4a146e","#a84ad8","#f4b4ff"],look:[1.6,.2],r:.62,line:"#1a1430",cl:"#6a5698",cg:3.4,shadow:"#8a5cc0",sa:.55,fl:1.4,fu:.6,ll:"#5a4688",lw:3.9};
    eye(q,-26,0,22.5,16,-1,E);eye(q,17,0,24.5,16.5,1,E);
    q.br("-12 -8.6 2, -22 -13 5, -36 -18.4 3.8, -49 -20 .3","#4a4676");q.br("3 -11 2, 12 -19.4 5.2, 27 -27 4, 42 -26.4 .3","#4a4676");
    /* hair, parted, two long strands in front */
    q.soft(S("0 -52, -30 -34, -42 -6, -52 0, -46 -50, 44 -50, 50 0, 40 -6, 28 -34"),"#7a78b4",.4,2.4);
    for(const m of[0,1])q.form(S(m?"0 -60!, -14 -50, -30 -36, -41 -12, -44 14, -50 44, -46 76, -53 104!, -65 78, -66 46, -61 14, -61 -20, -52 -48, -30 -66, 0 -72!":"0 -60!, 16 -52, 32 -38, 42 -12, 44 16, 49 44, 45 74, 51 100!, 64 76, 65 46, 60 14, 60 -20, 51 -48, 30 -66, 0 -72!"),W,2.7,{ink:HI,sw:6.5,sh:.32},()=>{q.br(m?"-10 -62 .3, -40 -44 2, -53 -8 1.8, -56 40 1.6, -55 84 .3":"10 -62 .3, 40 -44 2, 52 -8 1.8, 56 40 1.6, 54 80 .3","#8288b4",.8)});
    /* circlet and the stone that listens */
    q.form(S("-50 -34!, -26 -48, 0 -52, 26 -48, 49 -34!, 48 -25!, 26 -38, 0 -42, -26 -38, -49 -25!"),SV,2.4,{ink:LI,sh:.24,sw:4});q.form(S("0 -64!, 10 -48, 0 -28!, -10 -48"),["#ffe0ff","#d060ee","#5c1c8a"],2.4,{ink:LI,sh:0});q.glow(-2,-50,8,"#ffffff",.7,"screen",6);q.fill(O(-2.6,-51,1.8),"#fff");
  });
  /* the red gourd, corked for now. The paper on it still has room */
  q.at(206,212,1.02,12,()=>{const RD=["#ff9a86","#cc3440","#6a1222"];q.form(S("0 -52, 11 -48, 18 -36, 16 -24, 9 -15!, 24 -8, 36 10, 36 32, 22 48, 0 53, -22 48, -36 32, -36 10, -24 -8, -9 -15!, -16 -24, -18 -36, -11 -48"),RD,3,{ink:"#2a0c14",sw:9,sh:.4},()=>{q.br("-10 -40 .4, -12 -32 3, -9 -24 .4","#ffd8c8",.8);q.br("-24 6 .4, -29 22 4, -22 38 .4","#ffd8c8",.75)});
    q.form(S("-14 -20!, 0 -16, 14 -20!, 15 -11!, 0 -7, -15 -11!"),["#fff3b8","#ecb544","#a3661c"],2.2,{sh:.2,sw:3});q.form(S("-6 -60!, 6 -60!, 7 -49!, 0 -46, -7 -49!"),["#fff3b8","#ecb544","#a3661c"],2.2,{sh:.2,sw:3});
    q.form(S("-11 2!, 12 0!, 13 36!, -10 38!"),["#fffbe6","#f4e3b0","#cfae6a"],1.8,{sh:.14,sw:4,ink:"#4a2414"});for(const d of["1 4 1.6, -2 9 1.6, -8 13 .4","-2 7.4 1.4, 6.6 7 2","6.6 7 2, 3 15 1.6, -8 22 .4","-3.6 11 .6, 1 14.4 1.8","-3 21 1.6, -2.4 32 1.6","-3 21 1.4, 7 20.4 1.8","7 20.4 1.9, 6.6 32 1.6","-2.4 31 1.3, 6.6 30.6 1.3"])q.br(d,"#7a1a2a")})}};

/* Gold Horn: the elder one. Wide, warm, combed for guests, and slow to be angry twice */
PF.goldhorn={ring:"#b0522a",wash:"#f2bd6a",f(q){const g=q.g,K=["#ffd2a0","#ee9a5c","#b0572e"],HN=["#fff6c2","#f4be3e","#a5661a"],GD=["#fff3b8","#ecb544","#a3661c"],RD=["#ea6a52","#b02c2a","#560f18"],BR=["#a8663c","#6a3620","#33160e"],LF=["#c4ea84","#5aa648","#1f5c30"],LI="#421a12";
  /* the good fan, always within reach */
  q.at(212,196,1,16,()=>{for(let i=-5;i<6;i++)q.at(0,0,1,i*15,()=>{q.form(S("-5 0!, -13 -56, -12 -92, 0 -116!, 12 -92, 13 -56, 5 0!"),i&1?LF:["#a2d468","#42893c","#164a28"],2.5,{sh:.26,sw:5});q.br("0 -14 1, 0 -60 1.8, 0 -104 .3","#ecf6b0",.85)});q.form(O(0,0,17,16),GD,2.6,{sh:.24,sw:5});q.form(O(0,0,8),RD,2,{sh:0})});
  robe(q,RD,{d:"-2 262!, 4 236, 22 216, 52 206, 92 196, 128 206, 164 196, 204 206, 234 216, 252 236, 258 262!"},()=>{for(const d of["94 214 .3, 92 238 2.6, 100 264 .5","166 214 .3, 168 238 2.6, 158 264 .5"])q.br(d,"#3a0810",.6)});
  /* round shoulders of gold */
  for(const m of[0,1])q.at(128,0,1,0,()=>{q.form(S("62 218!, 78 204, 102 204, 124 218, 134 242, 134 262!, 76 262!, 68 240",m),GD,3,{sh:.36,sw:6.5},()=>{q.br("80 214 .4, 104 214 3.6, 122 234 .4","#fffbe0",.9,{flip:m});for(const d of["74 230 .3, 100 226 1.8, 126 244 .3","78 246 .3, 100 242 1.8, 124 258 .3"])q.br(d,"#a3661c",.75,{flip:m})});q.form(O(m?-100:100,232,7.6),["#ff9a7a","#c8362c","#74141a"],2,{sh:0})});
  /* petals of gold round his neck */
  for(const a of[-62,62,-38,38,-13,13])q.at(128+Math.sin(a/57.3)*48,204+Math.cos(a/57.3)*22,1.02,180-a*.8,()=>q.form(S("-10 8!, -12 -10, 0 -28!, 12 -10, 10 8!"),GD,2.3,{sh:.24,sw:4}));
  q.paper(.35);
  q.at(127,134,1.02,4,()=>{
    /* horns like the arms of a big chair */
    for(const m of[0,1]){q.form(S("26 -20!, 50 -22, 78 -32, 100 -52, 109 -80, 104 -112!, 92 -90, 80 -74, 62 -64, 42 -60, 20 -58!",m),HN,3.2,{ink:LI,sw:6.5,sh:.36},()=>{q.br("44 -50 .4, 70 -56 4.4, 90 -74 3.4, 101 -98 .4","#fffce4",.95,{flip:m});q.br("52 -26 .3, 82 -38 2, 102 -64 .3","#a5661a",.7,{flip:m})});
      q.form(S("40 -18!, 55 -20!, 55 -64!, 39 -62!",m),RD,2.4,{ink:LI,sh:.24,sw:4});q.form(S("71 -26!, 81 -32!, 73 -69!, 65 -66!",m),RD,2.1,{ink:LI,sh:.2,sw:3})}
    /* the ears of an ox, an ear-ring in each */
    for(const m of[0,1]){q.form(S("48 -10!, 64 -18, 84 -20, 104 -10!, 90 4, 72 13, 50 14!",m),K,2.6,{ink:LI,sh:.3,sw:6});q.fill(S("54 -2, 68 -10, 84 -12, 94 -8, 82 0, 68 6, 55 8",m),["#d07a52","#b85a40"]);g.lineWidth=5;g.strokeStyle=INK_;g.beginPath();g.arc((m?-1:1)*68,20,6.4,0,7);g.stroke();g.lineWidth=2.6;g.strokeStyle="#f4be3e";g.stroke()}
    const f=S("0 -58, 30 -55, 50 -38, 55 -12, 55 12, 50 34, 36 54, 0 64, -36 54, -51 34, -57 12, -57 -12, -51 -38, -30 -55");
    skin(q,f,K,{top:"-66 -70, 66 -70, 66 -10, 54 -8, 46 -22, 22 -30, 0 -26, -24 -30, -48 -22, -56 -8, -66 -10",sc:"#c06a44",ta:.7,side:"68 -40, 68 44, 14 80, 4 64, 36 42, 48 12, 48 -12",sd:"#d08456",blush:"#e85a3c",ba:.4,at:[[-37,18,17],[33,18,17]],ink:LI,w:2.8});
    /* beard in five combed locks */
    const b=S("-56 6!, -48 28, -36 38, -20 40, 0 38, 18 40, 34 38, 46 28, 54 6!, 62 34, 58 60, 50 82!, 44 78, 36 104!, 26 94, 20 100, 2 122!, -14 102, -24 96, -34 106!, -44 80, -52 84!, -60 60, -63 34");
    q.soft(S("-56 10, -46 24, -30 32, 0 30, 28 32, 44 24, 54 10, 50 44, -50 44"),"#8a3a24",.5,2.6);
    q.form(b,BR,3.2,{ink:"#24100a",sw:12,sh:.42},()=>{for(const d of["-50 34 .3, -48 58 2.2, -50 78 .3","-32 48 .3, -36 74 2.4, -35 98 .3","-12 50 .3, -12 78 2.4, -2 112 .3","12 50 .3, 16 76 2.4, 24 92 .3","34 46 .3, 36 68 2.4, 38 94 .3"])q.br(d,"#2a100a",.75);for(const d of["-42 44 .4, -43 60 3.4, -44 74 .4","-22 52 .4, -25 74 3.4, -26 90 .4","4 54 .4, 5 78 3.6, 3 104 .4","26 50 .4, 28 68 3.4, 30 86 .4"])q.br(d,"#e0a070",.6)});
    /* a mouth that likes guests, two short tusks */
    q.fill(S("-17 42!, -4 41, 11 41.6!, 4 49, -9 49.4"),["#6a1a18","#c8605a"]);q.br("-20 40 .4, -4 42.6 2, 14 39.6 .4","#3a1010");
    for(const[x,h]of[[-22,21],[18,21]])q.form(S([[x-4.6,46],[x-1.6,46-h],[x+4.6,45],[x,49]].map((p,i)=>{p.c=i===1;return p})),["#fffef4","#f1e2c0","#c9ad7c"],2,{sh:0,ink:LI});
    /* broad nose, golden ring */
    q.soft(S("-2 -20, 6 -10, 10 2, 24 16, 22 30, 0 36, -26 32, -30 20, -14 12, 0 4"),"#b85c3c",.5,2.6);
    q.fill(S("-24 23, -18 13, -9 4, -3 -2, 6 4, 13 13, 19 22, 15 30, 5 29, -3 33, -11 30, -21 31"),["#ffd2a8","#f0a274","#c9714c"],{ang:1.4});q.br("-9 4 .2, -19 13 1.2, -25 23 2.2, -21 31 1.8, -14 30 .3",LI,.9);q.br("9 7 .2, 15 14 1.4, 20 22 2.4, 15 30.6 2, 8 29 .3",LI,.95);q.br("-11 30 .3, -3 33.4 2.2, 5 29.4 .3",LI,.9);
    q.glow(-6,13,10,"#fffaf0",.85,"screen",6);q.br("-19 27 .5, -15 24.4 3.4, -10 28 .4","#5a1c14");q.br("3.4 27.6 .4, 8.6 24 3.4, 13 26.4 .5","#5a1c14");
    /* moustache */
    q.form(S("-4 33!, -16 34, -28 40, -40 40, -54 32!, -50 44, -38 52, -24 50, -12 43, -3 41!, 7 43, 20 50, 34 51, 46 43, 49 31!, 36 39, 23 39, 10 34"),BR,2.6,{ink:"#24100a",sh:.3,sw:5},()=>{q.br("-12 38 .3, -28 45 1.8, -44 42 .3","#e0a070",.7);q.br("6 38 .3, 22 45 1.8, 38 42 .3","#e0a070",.7)});
    g.lineWidth=5.4;g.strokeStyle=INK_;g.beginPath();g.arc(-3,35,7.6,-.3,3.44);g.stroke();g.lineWidth=2.9;g.strokeStyle="#f4be3e";g.stroke();
    /* heavy brow, honest eyes */
    const E={tilt:.6,lid:.4,iris:["#5a2c08","#c8801e","#ffe08a"],look:[-1,.4],r:.62,line:"#24100a",cl:"#a85034",cg:4,fl:.6,fu:0,bag:.7,crease:.6,lw:4.2};
    eye(q,-29,-6,23,16.5,-1,E);eye(q,21,-6,25,17,1,E);
    q.form(S("-9 -13!, -13 -24, -28 -30, -46 -27, -58 -14!, -44 -17, -28 -17, -16 -10"),BR,2.4,{ink:"#24100a",sh:.24,sw:4},()=>q.br("-16 -20 .3, -32 -25 1.8, -48 -20 .3","#e0a070",.7));q.form(S("1 -13!, 5 -25, 21 -31, 39 -28, 52 -15!, 37 -18, 21 -18, 8 -10"),BR,2.4,{ink:"#24100a",sh:.24,sw:4},()=>q.br("9 -21 .3, 25 -26 1.8, 41 -21 .3","#e0a070",.7));
    /* hair, band, one golden leaf */
    q.form(S("-56 -20!, -60 -44, -40 -66, 0 -74, 40 -66, 58 -44, 54 -20!, 46 -36, 24 -44, 0 -46, -26 -44, -48 -36"),BR,2.8,{ink:"#24100a",sw:6.5,sh:.34},()=>{for(const d of["-34 -46 .3, -30 -58 2, -16 -68 .3","30 -46 .3, 28 -58 2, 16 -68 .3"])q.br(d,"#e0a070",.6)});
    q.form(S("-58 -32!, -30 -48, 0 -53, 30 -48, 56 -32!, 55 -20!, 30 -36, 0 -41, -30 -36, -57 -20!"),GD,2.7,{sh:.26,sw:4},()=>q.br("-50 -32 .4, -26 -44 1.8, 4 -49 .4","#ffffff",.9));q.form(S("0 -92!, 13 -70, 12 -50, 0 -34!, -12 -50, -13 -70"),GD,2.8,{sh:.28,sw:5});q.form(O(0,-54,7,8),["#ffb09a","#d23a30","#7a141c"],2.2,{sh:0});q.fill(O(-2.4,-57,1.9),"#fff");
  })}};
/* ---- a round eye, for fish and others who never blink in good company. l: lid 0..1 */
function globe(q,x,y,r,s,o){const g=q.g,b=O(x,y,r);q.form(b,["#ffffff","#fbf6ea","#cfc4b8"],0,{sh:.22,sw:r*.34},()=>{
    const cx=x+(o.look?o.look[0]:0),cy=y+(o.look?o.look[1]:0),k=r*(o.r||.56),c=O(cx,cy,k),I=o.iris,G=g.createLinearGradient(cx,cy-k,cx,cy+k);G.addColorStop(0,I[0]);G.addColorStop(.45,I[1]);G.addColorStop(1,I[2]);g.fillStyle=G;g.fill(c.p);g.lineWidth=r*.07;g.strokeStyle=css(I[0],.95);g.stroke(c.p);
    g.fillStyle=o.pup||"#120c10";g.beginPath();g.arc(cx,cy,k*.5,0,7);g.fill();g.fillStyle="rgba(255,255,255,.96)";g.beginPath();g.ellipse(cx-k*.36,cy-k*.4,k*.27,k*.31,0,0,7);g.fill();g.fillStyle="rgba(255,255,255,.6)";g.beginPath();g.arc(cx+k*.42,cy+k*.44,k*.16,0,7);g.fill();
    if(o.l){const h=y-r+r*2*o.l,t=o.t||0,L=S([[x-r*1.2,y-r*1.4],[x+r*1.2,y-r*1.4],[x+r*1.2,h-t*s],[x+s*r*.1,h+r*.16],[x-r*1.2,h+t*s]].map((p,i)=>{p.c=i!==3;return p}));q.soft(S([[x-r*1.2,y-r*1.4],[x+r*1.2,y-r*1.4],[x+r*1.2,h+r*.24],[x,h+r*.4],[x-r*1.2,h+r*.24]]),"#5a3440",.4,1.2);q.fill(L,o.lid);q.br([[x-r*1.1,h+t*s,2.6],[x+s*r*.1,h+r*.16,3.4],[x+r*1.1,h-t*s,2.6]],o.line||INK_)}});
  q.ink(b,2.6,o.line||INK_)}

/* the King of Miraculous Answers: a pond ornament with ambitions */
PF.goldfish={ring:"#3a7f98",wash:"#a9d8e4",f(q){const g=q.g,OR=["#ffc072","#f5782c","#b03a1a"],CR=["#fffaf0","#ffe2ba","#e0a274"],LI="#4a1a10",GD=["#fff6c8","#f4c04a","#a8661c"],PK=["#ffd0c4","#ee8a80","#a83c48"],TD=["#c8f2f4","#4aa6be","#175a78"],VE=["#ffe9cc","#ffac68","#e0602c"];
  /* two veils that were fins once */
  for(const m of[0,1])q.at(128,128,1,0,()=>{q.form(S("46 -18!, 66 -52, 96 -74, 124 -70!, 112 -48, 126 -30!, 108 -12, 122 14!, 96 20, 104 48!, 74 44, 52 34!",m),VE,2.8,{ink:LI,sh:.3,sw:9},()=>{for(const d of["52 -14 .6, 82 -46 2, 118 -66 .3","54 -4 .6, 86 -20 2, 120 -28 .3","56 8 .6, 86 8 2, 114 12 .3","54 22 .6, 78 30 2, 98 42 .3"]){q.br(d,"#b03a1a",.6,{flip:m})}q.br("62 -36 .4, 86 -58 3, 108 -62 .4","#fffaf0",.7,{flip:m})})});
  /* robe of state: red lacquer, one wave of water */
  robe(q,["#d8564a","#9a2430","#4a0d1a"],{d:"14 262!, 20 240, 40 224, 76 214, 128 210, 180 214, 216 224, 236 240, 242 262!"});
  q.form(S("22 244!, 38 226, 60 214, 90 208, 128 214, 166 208, 196 214, 218 226, 234 244!, 226 254, 210 246, 198 256, 180 246, 164 258, 146 248, 128 260, 110 248, 92 258, 76 246, 58 256, 46 246, 30 254"),TD,2.8,{sh:.26,sw:7},()=>{q.br("34 238 .4, 72 224 2.6, 128 232 3, 184 224 2.6, 222 238 .4","#ffffff",.85);for(const[x,y,z,d]of[[58,238,1,1],[196,238,1,-1],[96,244,.9,1],[160,244,.9,-1]])q.br([[x-d*18*z,y+7*z,.4],[x-d*9*z,y-5*z,2.4],[x+d*4*z,y-6*z,2.6],[x+d*8*z,y+2*z,2.2],[x+d*z,y+5*z,1.6],[x-d*z,y+z,.4]],"#ffffff",.9)});q.paper(.3);
  q.at(128,134,1.08,3,()=>{
    /* the head is most of him */
    const f=S("0 -66, 30 -62, 54 -46, 66 -22, 70 4, 68 28, 58 50, 38 68, 0 76, -38 68, -59 50, -69 28, -71 4, -67 -22, -55 -46, -30 -62");
    q.form(f,OR,3.2,{ink:LI,sw:14,sh:.38},()=>{q.soft(S("-80 40, -46 30, -24 36, 0 32, 24 36, 46 30, 80 40, 70 100, -70 100"),"#fff3dc",.95,3.4,"source-over");q.glow(-22,-40,34,"#fff2c0",.75,"screen",18);
      for(const[x,y]of[[-22,-34],[0,-36],[22,-34],[-11,-25],[11,-25],[0,-14],[-52,24],[-60,14],[52,24],[60,14]])q.br([[x-7,y-3,.2],[x,y+3.4,1.7],[x+7,y-3,.2]],"#b03a1a",.55);q.glow(-40,38,18,"#f0705a",.5);q.glow(38,38,18,"#f0705a",.5);
      for(const d of["-26 62 .3, -10 66 1.4, 0 62 .3","4 66 .3, 18 66 1.4, 30 60 .3"])q.br(d,"#d09468",.7)});
    /* the eyes: set in gold, half closed, not easily impressed */
    const E={iris:["#0e4a5c","#2aa0a8","#a8f4e4"],r:.6,l:.36,lid:["#ffae5c","#e8682a"],line:"#3a140c",t:1.6};
    for(const s of[-1,1]){const x=s*42,y=-6;q.soft(O(x+2,y+4,29),"#a83a1a",.5,2);q.form(O(x,y,27.4),GD,2.6,{ink:LI,sh:.3,sw:5});for(let i=0;i<10;i++){const a=i/10*6.283+.3;q.fill(O(x+Math.cos(a)*24.2,y+Math.sin(a)*24.2,1.5),"#a8661c")}globe(q,x,y,21,s,{...E,look:[1.6,2.6]})}
    /* brows of authority */
    q.br("-16 -30 2, -30 -40 6, -50 -40 5, -66 -28 .4","#7a1f14");q.br("14 -32 2, 28 -44 6.4, 48 -46 5.4, 64 -36 .4","#7a1f14");
    q.br("-6 12 .4, -4 14.4 2, -1 14 .3",LI,.9);q.br("8 12 .4, 6 14.4 2, 3 14 .3",LI,.9);
    /* a small mouth, about to say something important */
    q.form(S("-14 34, -7 25, 0 28, 8 25, 15 33, 11 44, 0 48, -10 44"),["#ffa898","#dc4a44","#8a1a28"],2.6,{ink:LI,sh:.24,sw:4});q.fill(S("-7 35, 0 32, 8 35, 5 41, 0 42.6, -4 41"),["#4a0c14","#8a2028"]);q.br("-10 31 .3, -6 28 1.6, -1 30 .3","#ffe0d4",.9);
    /* barbels of red lacquer */
    for(const m of[0,1]){const d=m?"15 30 3, 34 36 6, 48 54 5.4, 50 76 4, 64 92 .6":"15 30 3, 32 34 6, 48 48 5.4, 56 70 4, 74 78 .6";q.br(num(d).map(p=>[p[0],p[1],p[2]+3]),LI,1,{flip:m});q.br(d,"#cc3a34",1,{flip:m});q.br(num(d).map(p=>[p[0]-.6,p[1]-1,p[2]*.3]),"#ffc0a8",.85,{flip:m})}
    /* the crown is a lotus that was told to be gold */
    for(const[a,h,w]of[[-44,34,.9],[44,34,.9],[-22,42,1],[22,42,1],[0,48,1.12]])q.at(a*.62,-62+Math.abs(a)*.1,w,a*.62,()=>{q.form(S([[-7,1],[-12,-h*.36],[-7,-h*.72],[0,-h],[7,-h*.72],[12,-h*.36],[7,1]].map((p,i)=>{p.c=i===0||i===3||i===6;return p})),["#fffbe4","#ffd878","#d88a34"],2.5,{ink:LI,sh:.24,sw:5});q.br([[0,2,.4],[0,-h*.4,1.4],[0,-h*.86,.3]],"#d88a34",.8)});
    q.form(S("-42 -60!, -20 -66, 0 -68, 20 -66, 42 -60!, 41 -49!, 20 -56, 0 -58, -20 -56, -41 -49!"),GD,2.6,{sh:.24,sw:4});for(const x of[-28,0,28])q.form(O(x,-60+Math.abs(x)*.08,4.6),x?PK:["#d8fff0","#3fae9a","#125a58"],1.8,{sh:0});
  });
  for(const[x,y,r]of[[30,70,7],[42,52,4],[222,58,5],[232,78,3.4]]){g.lineWidth=1.8;g.strokeStyle="rgba(42,96,120,.75)";g.beginPath();g.arc(x,y,r,0,7);g.stroke();q.br([[x-r*.5,y-r*.1,.3],[x-r*.3,y-r*.5,1.5],[x+r*.1,y-r*.6,.3]],"#ffffff",.95)}}};

/* the Bull Demon King: a mountain that has learned to wait */
PF.bull={ring:"#a8432a",wash:"#eab07c",f(q){const g=q.g,HD=["#8a7068","#4a3834","#1f1514"],LI="#140c0c",HN=["#fffaea","#efd2a4","#9a6a40"],GD=["#fff3b8","#ecb544","#a3661c"],IR=["#8c8c9a","#3e3e4c","#15151e"],MZ=["#d8b09c","#a87866","#5e3a34"],RD=["#f07a5a","#c02f2a","#6a1218"];
  /* red cloak, black iron */
  q.form(S("-6 262!, 0 214, 30 190, 70 196, 128 188, 186 196, 226 190, 256 214, 262 262!"),RD,3,{sw:14});
  q.form(S("44 262!, 58 226, 92 206, 128 212, 164 206, 198 226, 212 262!"),IR,3.2,{sw:12},()=>{q.br("80 236 .4, 100 220 3, 124 222 .4","#b8bccc",.6)});
  for(const m of[0,1])q.at(128,0,1,0,()=>{for(const[x,y,a]of[[70,204,20],[94,206,38]])q.at(m?-x:x,y,1,m?-a:a,()=>q.form(S("-8 8!, -3 -14, 0 -28!, 5 -12, 9 8!"),GD,2.4,{sh:.26,sw:4}));q.form(S("50 222!, 72 204, 100 206, 124 224, 136 262!, 70 262!, 58 244",m),IR,3.2,{sh:.4,sw:10},()=>{q.br("70 214 .4, 98 214 3.6, 118 232 .4","#c8ccdc",.7,{flip:m})});q.form(S("48 222!, 62 238, 78 246, 104 246, 130 238!, 134 248!, 106 256, 78 256, 58 246, 46 232!",m),GD,2.4,{sh:.24,sw:4})});
  q.paper(.35);
  q.at(127,122,1.05,-4,()=>{
    /* horns */
    for(const m of[0,1]){q.form(S("28 -18!, 54 -20, 82 -30, 102 -50, 109 -80, 100 -112!, 90 -88, 78 -70, 58 -58, 36 -54, 16 -52!",m),HN,3.4,{ink:LI,sw:11,sh:.36},()=>{q.soft(S("88 -60, 120 -60, 116 -120, 84 -120, 88 -84",m),"#7a4a30",.75,4);q.br("44 -46 .4, 70 -52 4.4, 90 -74 3, 98 -96 .4","#ffffff",.9,{flip:m});for(const d of["64 -56 .4, 70 -44 1.8, 68 -28 .4","76 -62 .4, 84 -50 1.8, 82 -32 .4","88 -72 .4, 98 -62 1.8, 98 -46 .4"])q.br(d,"#9a6a40",.6,{flip:m})});q.form(S("38 -15!, 52 -18!, 52 -60!, 37 -57!",m),GD,2.4,{sh:.26,sw:4})}
    /* ears under them */
    for(const m of[0,1]){q.form(S("44 -8!, 62 -14, 82 -6, 90 10!, 72 18, 54 14, 44 8!",m),HD,2.8,{ink:LI,sw:6});q.fill(S("54 -4, 68 -4, 78 5, 66 10, 55 7",m),"#8a5a50")}
    const f=S("0 -56, 28 -53, 46 -38, 52 -16, 48 4, 42 24, 40 46, 32 64, 14 74, -4 76, -20 74, -38 64, -45 46, -47 24, -53 4, -56 -16, -50 -38, -30 -53");
    q.form(f,HD,3.4,{ink:LI,sw:14,sh:.46},()=>{q.glow(-22,-10,26,"#c0a090",.4,"screen",30);q.soft(S("-60 -60, 60 -60, 56 -22, 30 -30, 0 -24, -34 -30, -60 -22"),"#1a0e10",.6,4);
      q.soft(S("-10 -18, 4 -18, 10 6, 14 30, -20 30, -16 6"),"#b89484",.5,4,"screen");for(const d of["-46 20 .3, -42 32 1.8, -46 46 .3","42 20 .3, 38 32 1.8, 40 46 .3"])q.br(d,"#1a0e10",.6);
      for(const d of["-6 -24 .3, -9 -12 2, -8 -2 .3","3 -24 .3, 5 -12 2, 4 -2 .3"])q.br(d,"#1a0e10",.7)});
    /* the muzzle, and the ring nobody has ever pulled */
    q.soft(S("-44 44, -34 24, -4 18, 28 24, 40 44, 30 30, -4 26, -34 30"),"#1a0e10",.5,3);
    q.form(S("-36 48, -31 34, -18 26, -3 28, 12 26, 26 34, 32 48, 26 64, 8 72, -4 73, -14 72, -32 64"),MZ,2.6,{ink:LI,sw:9,sh:.36},()=>q.glow(-17,36,15,"#fff6ee",.75,"screen",7));
    q.br("-26 45 .6, -21 39.6 6, -13.4 41 4, -11 47 .5","#2a1212");q.br("6 47 .5, 8.6 41 4, 16.6 39.6 6, 22 45 .6","#2a1212");q.br("-3 50 .4, -3 57 1.8, -3 60 .4","#5e3a34",.8);
    q.br("-24 62 .3, -14 60 2, -3 61.4 2.6, 9 60 2, 21 60.4 .3","#2a1212");q.br("21 58 .2, 24.6 61 1.4, 25 65 .2","#2a1212",.8);
    g.lineWidth=7;g.strokeStyle=INK_;g.beginPath();g.arc(-3,58,11,-.5,3.64);g.stroke();g.lineWidth=4;g.strokeStyle="#ecb544";g.stroke();g.lineWidth=1.3;g.strokeStyle="#fff6c8";g.beginPath();g.arc(-3.6,57,11,1.6,3);g.stroke();
    /* ember eyes, no hurry in them */
    q.glow(-30,-4,24,"#ff9a3c",.55,"screen",16);q.glow(23,-4,25,"#ff9a3c",.55,"screen",16);
    const E={tilt:3.2,lid:.44,iris:["#a83808","#ff9a1c","#ffe88a"],look:[-1,.3],r:.64,line:LI,cl:"#1a0e10",cg:3.8,crease:0,fl:.7,fu:.3,ll:"#1a0e10",shd:.34,pup:"#200a06"};eye(q,-30,-4,24,16,-1,E);eye(q,23,-4,25.5,16.5,1,E);
    q.form(S("-12 -8!, -17 -19, -32 -26, -50 -28, -58 -20!, -44 -18, -28 -13"),["#3a2826","#241618","#120a0c"],2,{ink:LI,sh:0});q.form(S("5 -8!, 10 -19, 25 -27, 43 -30, 52 -22!, 37 -19, 21 -13"),["#3a2826","#241618","#120a0c"],2,{ink:LI,sh:0});q.br("-20 -17 .3, -34 -23 1.6, -48 -24 .3","#a88a80",.6);q.br("13 -18 .3, 28 -24 1.6, 42 -26 .3","#a88a80",.6);
    /* the iron cap, gold on its edge, one red plume */
    q.form(S("-9 -74!, -13 -92, -4 -108, 12 -120, 26 -116!, 17 -106, 18 -96, 11 -82, 9 -72!"),RD,2.8,{sh:.3,sw:6},()=>q.br("-6 -80 .4, -4 -96 2.4, 10 -112 .4","#ffd0b0",.8));
    q.form(S("-53 -26!, -52 -50, -34 -68, -2 -76, 30 -68, 48 -50, 50 -26!, 36 -36, 18 -38, -3 -26!, -24 -38, -40 -36"),IR,3.2,{sw:10,sh:.4},()=>{q.br("-42 -48 .4, -28 -62 4, -4 -69 .4","#c8ccdc",.75)});
    q.br("-53 -26 1, -40 -36.6 3.6, -24 -38.6 3.6, -3 -26 3",INK_);q.br("-3 -26 3, 18 -38.6 3.6, 36 -36.6 3.6, 50 -26 1",INK_);q.br("-52 -28 1, -40 -37.4 4, -24 -39.6 4.4, -3 -28 3","#ecb544");q.br("-3 -28 3, 18 -39.6 4.4, 36 -37.4 4, 49 -28 1","#ecb544");
    q.form(S("-3 -84!, 5 -66, 5 -48, -3 -30!, -11 -48, -11 -66"),GD,2.5,{sh:.28,sw:4});q.form(O(-3,-54,5,6),RD,1.8,{sh:0});q.fill(O(-4.6,-56.4,1.4),"#fff");
  })}};

/* Ox-Head: night shift, constable of the dead, and nearly awake */
PF.ox={ring:"#54609c",wash:"#c2cfee",f(q){const g=q.g,O_=["#f4f7fc","#b4c0d6","#66708e"],LI="#1e2234",HN=["#fffaf0","#e6dcc8","#9a8c78"],NV=["#7080b8","#2f3c6c","#141a36"],GD=["#fff3b8","#ecb544","#a3661c"],HT=["#5a5a78","#262638","#0c0c16"];
  /* the fork of his office */
  q.at(40,120,1,-7,()=>{q.form(S("-4 -30!, 4 -30!, 5 160!, -5 160!"),["#9a7a5c","#5e4434","#2c1e18"],2.6,{ang:0,sh:0});q.form(S("-5 -26!, -22 -34, -28 -54, -24 -92!, -16 -60, -5 -48!, -4 -96!, 0 -108!, 4 -96!, 5 -48!, 16 -60, 24 -92!, 28 -54, 22 -34, 5 -26!"),["#eef2fa","#98a2b8","#4a5268"],2.8,{sh:.28,sw:5});q.form(S("-7 -32!, 7 -32!, 7 -20!, -7 -20!"),["#f07a5a","#c02f2a","#6a1218"],2,{sh:0})});
  robe(q,NV,{d:"6 262!, 12 238, 30 220, 60 210, 96 198, 128 208, 160 198, 196 210, 226 220, 244 238, 250 262!"},()=>folds(q,"#0c1028","#a8b8e4"));collar(q,["#ffffff","#eef2f8","#b4c0d0"],2.8);q.paper(.35);
  /* the lantern for the ones who come late */
  q.at(214,212,1,6,()=>{q.br("-2 -46 2, 0 -30 2.4",INK_);q.glow(0,4,44,"#a8dcff",.9,"screen");q.form(S("-20 -20!, 20 -20!, 28 6, 20 32!, -20 32!, -28 6"),["#ffffff","#c8ebff","#6aa8dc"],2.8,{sh:.2,sw:6},()=>{for(const d of["-9 -20 .6, -13 6 1.8, -9 32 .6","9 -20 .6, 13 6 1.8, 9 32 .6"])q.br(d,"#3a6a9c",.7);q.glow(0,8,15,"#ffffff",1,"screen",20)});q.form(S("-15 -28!, 15 -28!, 21 -18!, -21 -18!"),HT,2.2,{sh:0});q.form(S("-21 31!, 21 31!, 15 41!, -15 41!"),HT,2.2,{sh:0})});
  q.at(127,134,1.05,5,()=>{
    /* shorter horns, turned up, one of them chipped */
    for(const m of[0,1]){q.form(m?S("28 -26!, 50 -28, 68 -42, 74 -66!, 66 -74!, 68 -84!, 58 -64, 44 -56, 24 -54!",1):S("28 -26!, 50 -28, 70 -44, 78 -70, 74 -98!, 64 -72, 46 -58, 24 -54!"),HN,3,{ink:LI,sw:8,sh:.32},()=>q.br("40 -46 .4, 58 -54 3, 68 -72 .4","#ffffff",.9,{flip:m}))}
    for(const m of[0,1]){q.form(S("44 -8!, 62 -10, 82 2, 88 20!, 70 26, 54 18, 44 10!",m),O_,2.8,{ink:LI,sw:6});q.fill(S("54 0, 66 0, 77 11, 66 17, 55 11",m),"#c8a0a8")}
    const f=S("0 -58, 28 -54, 46 -38, 50 -14, 47 6, 40 26, 37 46, 28 64, 12 72, -4 73, -18 72, -34 64, -43 46, -46 26, -52 6, -54 -14, -50 -38, -30 -54");
    q.form(f,O_,3.2,{ink:LI,sw:13,sh:.36},()=>{q.glow(-20,-6,26,"#ffffff",.6,"screen",34);q.soft(S("-60 -60, 60 -60, 56 -22, 30 -26, 0 -28, -34 -26, -60 -22"),"#5a6890",.55,4);
      q.soft(S("52 -10, 60 40, 20 80, 30 40, 40 10"),"#7e8cb0",.55,5);for(const d of["-6 -20 .3, -8 -8 1.6, -6 4 .3","5 -18 .3, 6 -6 1.6, 4 4 .3"])q.br(d,"#7a86a4",.6)});
    q.form(S("-34 46, -29 32, -16 25, -3 27, 11 25, 24 32, 30 46, 24 62, 8 69, -4 70, -14 69, -30 62"),["#ffeae4","#e2bcb8","#a47a80"],2.5,{ink:LI,sw:8,sh:.3},()=>q.glow(-15,34,14,"#ffffff",.85,"screen",6.4));
    q.br("-24 43 .6, -19 38 5.4, -12 40 3.6, -10 45 .5","#4a2a34");q.br("5 45 .5, 7.4 40 3.6, 15 38 5.4, 20 43 .6","#4a2a34");
    /* he has been told to smile at the door */
    q.br("-22 57 .3, -12 58.4 1.8, -3 58 2.2, 8 58.4 1.8, 18 55.6 .3","#4a2a34");q.br("-3 48 .4, -3 54 1.5, -3 57 .4","#a47a80",.8);
    const E={tilt:-1.4,lid:.62,iris:["#1a3a74","#4a84d0","#c4e8ff"],look:[1.2,1.4],r:.64,line:LI,cl:"#5a6890",cg:5,fl:.4,fu:-.5,bag:1,crease:.9,ll:"#46506c"};eye(q,-30,-4,25,19,-1,E);eye(q,22,-4,26.5,19.5,1,{...E,lid:.52});
    q.br("-15 -21 2, -27 -25 5.4, -40 -21 4.4, -50 -12 .4","#4a5474");q.br("6 -22.6 2, 18 -28 5.6, 32 -25.4 4.6, 43 -16.6 .4","#4a5474");
    /* forelock, black cap, red band, a feather from the river birds */
    q.at(30,-74,1,34,()=>{q.form(S("-5 12!, -11 -10, -8 -34, 4 -58!, 11 -32, 9 -8, 5 12!"),["#ffffff","#c4daf4","#6a8cbc"],2.6,{ink:LI,sh:.26,sw:5});q.br("0 8 1, 0 -20 1.8, 3 -48 .3","#4a6a9a",.8)});
    q.form(S("-50 -36!, -48 -62, -32 -82, 0 -90, 32 -82, 46 -62, 48 -36!, 28 -48, 0 -52, -30 -48"),HT,3.2,{sw:10},()=>q.br("-38 -58 .5, -26 -74 4, 0 -81 .5","#9c9cbc",.75));
    q.form(S("-54 -34!, -28 -48, 0 -52, 28 -48, 51 -34!, 51 -22!, 28 -36, 0 -40, -28 -36, -53 -22!"),["#f07a5a","#c02f2a","#6a1218"],2.7,{sh:.24,sw:4});q.form(S("-9 -58!, 9 -58!, 11 -38!, 0 -31!, -11 -38!"),GD,2.4,{sh:.24,sw:4});q.form(O(0,-46,5.4),["#fff8d8","#f4c860"],1.8,{sh:0,ink:"#7a4414"});q.fill(S("-1.9 -47.9!, 1.9 -47.9!, 1.9 -44.1!, -1.9 -44.1!"),"#7a4414");
  })}};
/* the Green Lion: three years on a borrowed throne, and he still likes the hat */
PF.greenlion={ring:"#2c7d6c",wash:"#a4dcc4",f(q){const g=q.g,K=["#a8ecd4","#48b096","#1c6458"],LT=["#a4ecd0","#4db496","#1f6e5c"],DM=["#5cb0a4","#22706c","#0c3c40"],LI="#0c2628",MZ=["#fffef4","#fbf0d2","#cdb98c"],GD=["#fff3b8","#ecb544","#a3661c"],IR=["#5a5a6a","#24242e","#0c0c12"],RD=["#f08064","#bc3430","#5e1018"];
  robe(q,RD,{d:"0 262!, 6 238, 26 220, 58 210, 96 200, 128 210, 160 200, 198 210, 230 220, 250 238, 256 262!"},()=>{folds(q,"#3e0a10","#ffc0a0");for(const m of[-1,1])for(const[x,y]of[[78,238],[100,252],[62,256]]){g.lineWidth=3;g.strokeStyle="#ecb544";g.beginPath();g.arc(128+m*x,y,6,0,7);g.stroke()}});
  q.form(S("88 176!, 168 176!, 172 206, 128 262!, 84 206"),DM,0,{sh:0});for(const[x,y,a]of[[128,230,0],[108,212,16],[148,212,-16]])q.at(x,y,.95,180+a,()=>{q.form(S("0 26!, -13 8, -13 -12, 0 -32!, 13 -12, 13 8"),LT,2.4,{ink:LI,sh:.28,sw:5});q.br("0 8 .4, 0 -8 1.5, 0 -24 .3","#1f6e5c",.6)});
  q.at(0,8,1,0,()=>{collar(q,IR,3);q.br("92 206 1.6, 128 252 2.4","#ecb544");q.br("166 206 1.6, 128 252 2.4","#ecb544")});q.paper(.35);
  q.at(126,134,1.02,-3,()=>{
    /* a mane of leaves */
    const pt=(a,rx,ry,l,w,c,i)=>q.at(Math.sin(a)*rx-2,-Math.cos(a)*ry+4,1,a*57.3,()=>{q.form(S([[-w*.5,6],[-w*.62,-l*.4],[0,-l],[w*.62,-l*.4],[w*.5,6]].map((p,j)=>{p.c=j===0||j===4;return p})),c,2.5,{ink:LI,sh:.28,sw:5});q.br([[0,0,.4],[0,-l*.45,1.5],[0,-l*.88,.3]],i?"#9fe0cc":"#1f6e5c",.6)});
    for(let i=0;i<14;i++)pt((i-6.5)/14*5.7,58,54,44,31,i&1?LT:DM,!(i&1));for(let i=0;i<13;i++)pt((i-6)/13*5.5,46,44,38,29,i&1?DM:LT,i&1);
    for(const m of[0,1]){q.form(S("30 -36!, 34 -56, 50 -62, 62 -50, 60 -34, 48 -22!",m),K,2.8,{ink:LI,sw:6});q.fill(S("40 -38, 44 -50, 54 -48, 54 -38, 47 -31",m),"#f0b0a0")}
    const f=S("0 -58, 28 -54, 46 -38, 51 -14, 50 8, 45 28, 36 46, 18 60, -4 63, -26 60, -44 46, -52 28, -56 8, -56 -14, -50 -38, -30 -54");
    q.form(f,K,3,{ink:LI,sw:13,sh:.4},()=>{q.soft(S("-64 -64, 60 -64, 56 -24, 30 -30, -2 -26, -34 -30, -60 -24"),"#0f4a48",.5,4);q.glow(-34,18,16,"#e8fff4",.5,"screen");
      for(const d of["-54 6 .3, -46 8 3, -40 13 .3","-52 22 .3, -44 22 3, -38 26 .3","49 6 .3, 41 8 3, 35 13 .3","47 22 .3, 39 22 3, 33 26 .3"])q.br(d,"#1c6458",.8);q.br("-7 -40 .3, -10 -26 2.4, -9 -14 .3","#1c6458",.6);q.br("3 -40 .3, 6 -26 2.4, 5 -14 .3","#1c6458",.6)});
    /* muzzle, black nose */
    q.soft(S("6 -10, 12 4, 14 18, 4 16, 4 2"),"#1c6458",.5,2);
    q.form(S("-34 32, -28 20, -15 15, -3 17, 9 15, 22 20, 28 32, 20 45, 8 50, -3 48, -14 50, -27 45"),MZ,2.4,{ink:"#24342c",sw:8,sh:.28});q.form(S("-17 47!, -10 51, -3 50, 4 51, 11 47!, 8 57, -3 60, -14 57"),MZ,2.2,{ink:"#24342c",sh:.2,sw:4});
    q.br("-3 26 1.2, -3 37 2.4, -3 40 1",LI);q.br("-25 40 .3, -16 47 2.4, -3 40.4 2.4, 10 47 2.4, 19 39 .3",LI);for(const[x,l]of[[-13,9],[7,9]])q.form(S([[x-3.4,45.6],[x,45.6+l],[x+3.4,45.4]].map(p=>{p.c=true;return p})),["#ffffff","#f4e8cc"],1.5,{sh:0,ink:LI});
    q.form(S("-3 8, 10 9, 15 15, 7 24, -3 29!, -13 24, -21 15, -16 9"),["#5e5a66","#221e28","#08060c"],2.2,{ink:LI,sh:0});q.glow(-9,12.6,8,"#ffffff",.85,"screen",3.4);
    for(const[x,y]of[[-20,32],[-24,37],[-17,39],[14,32],[18,37],[11,39]])q.fill(O(x,y,1.1),"#7a6a48");
    for(const m of[0,1])for(const d of m?["28 30 .4, 50 24 1.8, 78 27 .2","28 37 .4, 50 38 1.8, 76 48 .2"]:["23 30 .4, 46 24 1.8, 76 25 .2","23 37 .4, 46 37 1.8, 74 46 .2"])q.br(num(d).map(p=>[p[0],p[1],p[2]+1.4]),LI,.65,{flip:m}),q.br(d,"#fff4d0",1,{flip:m});
    /* amber eyes under a dark brow: he listens, and he is enjoying it */
    const E={tilt:3,lid:.36,iris:["#a83408","#f58a1c","#ffe07c"],look:[1.4,.2],r:.62,line:LI,cl:"#0f4a48",cg:3.8,crease:.4,fl:.8,fu:.3,ll:"#0f4a48",lw:4.2};eye(q,-30,-6,24,17,-1,E);eye(q,22,-6,25.5,17.5,1,E);
    q.br("-13 -14 2.4, -24 -20 6.4, -38 -22 5, -52 -17 .4","#0f4448");q.br("5 -15 2.4, 16 -23 6.8, 30 -28 5.2, 44 -23 .4","#0f4448");
    /* the king's hat. Boards, beads and all */
    q.form(S("-42 -42!, -40 -62, 38 -62, 40 -42!, 20 -50, -1 -53, -22 -50"),IR,2.8,{sh:.3,sw:5});q.br("-42 -44 1.6, -22 -52 2.6, -1 -55 2.8, 20 -52 2.6, 40 -44 1.6","#ecb544");
    for(let i=0;i<7;i++){const x=-60+i*19.6;if(i>1&&i<5)continue;q.br([[x,-70,1.4],[x+1,-34,1.2]],"#a3661c");for(let j=0;j<4;j++)q.form(O(x+j*.3,-62+j*8.4,4),j&1?["#ffb09a","#d23a30","#7a141c"]:["#f0ffe8","#8cd89c","#2f8a5a"],1.5,{sh:0})}
    for(let i=2;i<5;i++){const x=-60+i*19.6;q.br([[x,-70,1.4],[x+.4,-50,1.2]],"#a3661c");for(let j=0;j<2;j++)q.form(O(x,-62+j*8.4,4),j&1?["#ffb09a","#d23a30","#7a141c"]:["#f0ffe8","#8cd89c","#2f8a5a"],1.5,{sh:0})}
    q.form(S("-72 -88!, 70 -88!, 78 -72!, -80 -72!"),IR,3.2,{sh:.2,sw:5},()=>q.br("-66 -85 .6, -10 -85 2, 50 -85 .4","#a8a8bc",.7));q.form(S("-80 -73!, 78 -73!, 78 -66!, -80 -66!"),GD,2.2,{sh:0,ang:1.57});q.form(O(-1,-92,6.4,5.6),GD,2.2,{sh:0});
  });
  /* the late king's face, off duty */
  q.at(212,214,1,13,()=>{q.br("-20 -20 1.4, -30 -48 1.6, -22 -66 1.4","#a3282a");const F=S("0 -36, 17 -32, 25 -14, 24 6, 15 28, 0 40, -15 28, -24 6, -25 -14, -17 -32");q.form(F,["#fffaf0","#f8e2c8","#cfa484"],2.8,{ink:"#4a2420",sh:.3,sw:7},()=>{q.glow(-12,8,9,"#ee8a78",.45);q.glow(12,8,9,"#ee8a78",.45);q.soft(S("-26 -34, 26 -34, 24 -18, 0 -24, -24 -18"),"#c08a6a",.5,2)});
    for(const s of[-1,1]){q.br([[s*4.6,-5,.6],[s*11,-1.6,2.2],[s*18,-6,.4]],"#3a1a16");q.br([[s*4,-13,1],[s*11,-18,2.8],[s*19,-14,.3]],"#3a1a16");q.br([[s*1.4,14,.8],[s*8,14.6,2],[s*13,22,.3]],"#3a1a16")}q.br("0 -4 .3, 3 6 1.3, 0 8 .5","#c08a6a",.9);q.fill(S("-5 18.6!, 0 17.4, 5 18.6!, 0 22"),"#c85a54");q.form(S("-3 27!, 3 27!, 1.4 38, 0 46!, -1.4 38"),["#5a4640","#241614"],1.2,{sh:0})})}};

/* the Azure Lion: eats armies, tells it well */
PF.azurelion={ring:"#3a5cb0",wash:"#b4cbf4",f(q){const g=q.g,K=["#a4ccff","#4a80de","#1c3c88"],CU=["#80aef4","#3460b8","#142c6c"],LI="#0c1636",MZ=["#fffef6","#f8ecd6","#c8b092"],GD=["#fff6c0","#f2b83c","#a4601a"],RD=["#ff9a80","#d63c30","#7a141c"];
  robe(q,RD,{d:"-2 262!, 4 238, 24 220, 58 210, 96 202, 128 212, 160 202, 198 210, 232 220, 252 238, 258 262!"},()=>folds(q,"#4a0a12","#ffc8b0"));q.form(S("76 170!, 180 170!, 186 206, 128 232, 70 206"),CU,0,{sh:0});q.paper(.3);
  q.br("52 190 6, 72 222 8, 100 238 8.6, 128 242 8.6, 156 238 8.6, 184 222 8, 204 190 6",INK_);q.br("52 190 3, 72 221.6 4.6, 100 237.4 5, 128 241.4 5, 156 237.4 5, 184 221.6 4.6, 204 190 3","#f2b83c");q.br("72 220.4 .4, 100 236 1.6, 128 240 .4","#fffbe0",.9);
  q.at(127,128,1.02,3,()=>{
    /* curls, all of them brushed */
    const curl=(x,y,r,d)=>{q.form(O(x,y,r),CU,2.8,{ink:LI,sh:.34,sw:6});q.br([[x-d*r*.62,y+r*.3,.5],[x-d*r*.42,y-r*.5,2.6],[x+d*r*.3,y-r*.54,2.8],[x+d*r*.48,y+r*.1,2.4],[x+d*r*.04,y+r*.34,2],[x-d*r*.12,y,.6]],"#cfe4ff",.85)};
    for(let i=0;i<14;i++){const a=(i-6.5)/14*5.9;curl(Math.sin(a)*78-1,-Math.cos(a)*74+6,19.5,i<7?-1:1)}for(const[x,y,d]of[[-17,78,1],[17,78,-1]])curl(x-1,y,17,d);for(let i=0;i<11;i++){const a=(i-5)/11*5.3;curl(Math.sin(a)*59-1,-Math.cos(a)*57+4,17,i<5?-1:1)}
    for(const m of[0,1]){q.form(S("30 -34!, 38 -58, 58 -76!, 66 -56, 62 -36, 50 -22!",m),K,2.8,{ink:LI,sw:6});q.fill(S("41 -36, 47 -52, 57 -62!, 58 -48, 52 -34",m),"#f0a898")}
    const f=S("0 -56, 30 -52, 50 -36, 56 -12, 56 10, 52 30, 44 48, 24 64, -2 68, -28 64, -48 48, -56 30, -60 10, -60 -12, -54 -36, -32 -52");
    q.form(f,K,3.2,{ink:LI,sw:14,sh:.42},()=>{q.soft(S("-70 -64, 66 -64, 60 -20, 30 -26, -2 -14, -34 -26, -64 -20"),"#142c6c",.45,4);q.glow(-38,14,16,"#e4f0ff",.55,"screen")});
    /* jaws: the lower one first */
    q.form(S("-37 30!, -32 48, -20 63, -3 68, 14 63, 27 48, 32 30!"),MZ,2.6,{ink:LI,sw:7,sh:.3});
    q.form(S("-31 32!, -26 46, -15 56, -3 59, 9 56, 21 46, 26 32!, -3 42"),["#a82430","#5e0e18","#2a060c"],2.2,{ink:LI,sh:0});q.form(S("-16 52, -8 46, -3 48, 3 46, 11 52, 4 58, -3 59, -11 57.6"),["#ff9e90","#d85a58"],1.6,{ink:"#4a0c14",sh:0});
    for(const[x,h,w]of[[-22,14,4.4],[16,14,4.4]])q.form(S([[x-w,50],[x,50-h],[x+w,51]].map(p=>{p.c=true;return p})),["#ffffff","#f4e6c8"],1.8,{sh:0,ink:LI});
    /* upper lip, whisker beds, red nose */
    q.form(S("-42 28, -34 15, -18 10, -3 13, 12 10, 29 15, 37 28, 30 38, 14 42, -3 36, -20 42, -36 38"),MZ,2.6,{ink:LI,sw:8,sh:.3},()=>q.glow(-20,18,14,"#ffffff",.8,"screen",7));
    for(const[x,h,w]of[[-27,17,5],[21,17,5],[-14,8,3.4],[8,8,3.4]])q.form(S([[x-w,39.4],[x+.6,39+h],[x+w,39.6]].map(p=>{p.c=true;return p})),["#ffffff","#f4e6c8"],1.8,{sh:0,ink:LI});
    for(const[x,y]of[[-26,24],[-31,29],[-23,31],[21,24],[26,29],[18,31]])q.fill(O(x,y,1.3),"#6a5a5a");q.br("-3 24 1.2, -3 35 2.2",LI);
    q.form(S("-3 2, 11 3, 18 11, 10 21, -3 25, -16 21, -24 11, -17 3"),RD,2.5,{ink:LI,sh:.26,sw:5});q.glow(-11,7,9,"#ffffff",.9,"screen",3.8);q.br("-15 16 .4, -11 14 2.6, -8 17 .4","#5a0e18");q.br("3 17 .4, 6 14 2.6, 10 16 .4","#5a0e18");
    for(const m of[0,1]){const d=m?"38 22 4, 56 28 3.6, 66 20 2.8, 80 24 .6":"32 22 4, 52 28 3.6, 62 20 2.8, 78 24 .6";q.br(num(d).map(p=>[p[0],p[1],p[2]+2.8]),LI,1,{flip:m});q.br(d,"#f2b83c",1,{flip:m})}
    /* eyes like two lamps, brows like two flames */
    q.glow(-32,-8,24,"#ffb04a",.45,"screen",17);q.glow(26,-8,25,"#ffb04a",.45,"screen",17);
    const E={tilt:3.4,lid:.26,iris:["#b03a08","#ff941e","#ffec90"],look:[1,.2],r:.6,line:LI,cl:"#142c6c",cg:3.6,crease:0,fl:.7,fu:.2,ll:"#142c6c",lw:4.4};eye(q,-32,-8,26,19,-1,E);eye(q,26,-8,27.5,19.5,1,E);
    for(const m of[0,1])q.form(S(m?"11 -11!, 14 -24, 28 -32, 40 -46, 58 -58!, 57 -48, 72 -52!, 64 -38, 72 -30!, 52 -24, 36 -19, 24 -19":"5 -11!, 8 -24, 22 -33, 34 -48, 52 -61!, 51 -51, 67 -55!, 59 -40, 68 -31!, 47 -25, 31 -19, 18 -19",m),GD,2.7,{ink:LI,sh:.26,sw:5},()=>q.br(m?"16 -20 .4, 34 -32 2.4, 50 -46 .4":"10 -20 .4, 28 -33 2.4, 45 -48 .4","#fffbe0",.9,{flip:m}));
    q.form(S("-3 -52!, 5 -38, 6 -24, -3 -12!, -12 -24, -11 -38"),GD,2.4,{ink:LI,sh:.24,sw:4});q.fill(O(-5,-32,2),"#fff");
  });
  /* a bell, so that people have a chance */
  q.form(O(128,250,15),GD,2.8,{sh:.3,sw:6});q.br("116 252 1.6, 128 254 2.4, 140 252 1.6","#7a3a14");q.br("120 243 .4, 125 240 2.4, 131 240 .4","#fffbe0",.9)}};

/* the White Elephant: six tusks, two opinions, one of them kind */
PF.whiteelephant={ring:"#3f8a78",wash:"#cfe4d4",f(q){const g=q.g,K=["#ffffff","#f3ede2","#b5a894"],PK=["#ffe2da","#f2b0a4","#b86a64"],LI="#3a2e28",GD=["#fff6c8","#f0b843","#a3661c"],JD=["#7cc8b4","#2c7c6a","#103e38"],RD=["#ff9a80","#d23a30","#74141c"],IV=["#fffef4","#f4e4c2","#c4a472"];
  /* ears like two gates */
  for(const m of[0,1])q.at(127,112,1.04,m?0:0,()=>{q.form(S("30 -44!, 48 -76, 80 -86, 108 -66, 117 -28, 108 12, 86 42, 62 52, 46 34!, 42 0",m),K,3.2,{ink:LI,sw:12,sh:.32});q.form(S("48 -36, 62 -62, 84 -68, 100 -48, 104 -18, 96 12, 78 32, 62 36, 54 10",m),PK,1.6,{ink:"#a86a5c",sh:.26,sw:8},()=>{for(const d of["60 -20 .4, 78 -32 2.2, 98 -34 .4","60 0 .4, 76 -4 2.2, 98 -4 .4","60 16 .4, 72 18 2, 86 24 .4"])q.br(d,"#c87a70",.6,{flip:m})})});
  robe(q,JD,{d:"4 262!, 10 238, 30 220, 62 210, 98 202, 128 212, 158 202, 194 210, 226 220, 246 238, 252 262!"},()=>folds(q,"#0a2a26","#c4f0dc"));
  q.form(S("84 140!, 172 140!, 178 168, 190 200, 176 222, 128 236, 80 222, 66 200, 78 168"),[K[1],K[2]],3,{ink:LI,sw:9},()=>q.soft(S("70 146, 186 146, 180 190, 128 206, 76 190"),"#9c8a74",.7,4));
  q.form(S("66 196!, 82 216, 128 228, 174 216, 190 196!, 200 212!, 180 236, 128 248, 76 236, 56 212!"),GD,2.8,{sh:.28,sw:5},()=>q.br("66 210 .4, 92 230 2.2, 140 238 .4","#fffbe0",.85));for(const[x,y]of[[84,224],[128,238],[172,224]])q.form(O(x,y,5.4),RD,2,{sh:0});q.paper(.3);
  q.at(127,112,1.06,-3,()=>{
    const f=S("-1 -66, 12 -70, 30 -66, 44 -52, 51 -30, 50 -8, 45 12, 39 30, 31 46, 14 56, -4 58, -22 56, -39 46, -46 30, -51 12, -55 -8, -55 -30, -47 -52, -32 -66, -14 -70");
    q.form(f,K,3.2,{ink:LI,sw:14,sh:.32},()=>{q.soft(S("-64 -76, 60 -76, 56 -28, 30 -36, -2 -38, -34 -36, -60 -28"),"#b0a08a",.5,4);q.soft(S("54 -30, 60 30, 20 64, 34 24, 42 0"),"#b8a894",.55,5);q.glow(-38,16,16,"#f0a898",.36);q.glow(34,16,16,"#f0a898",.36)});
    /* six tusks, capped with gold */
    const tk=(d,c)=>{for(const m of[0,1]){q.form(S(d,m),IV,2.5,{ink:LI,sh:.26,sw:4});q.form(S(c,m),GD,2,{ink:LI,sh:.2,sw:3})}};
    tk("30 10!, 44 14, 60 10, 74 -6!, 73 12, 60 25, 42 27, 28 22!","27 8!, 38 11!, 37 28!, 25 24!");tk("26 26!, 40 32, 56 32, 70 22!, 66 38, 52 46, 36 43, 23 37!","22 24!, 34 29!, 31 43!, 19 38!");tk("20 40!, 32 48, 46 52, 60 48!, 52 60, 38 62, 24 56, 16 50!","16 38!, 27 45!, 23 57!, 12 51!");
    /* the trunk, in a good curve, with a flower for whoever tells the truth */
    q.soft(S("-26 6, 16 6, 26 50, 24 110, -22 110, -24 50"),"#a89880",.45,4);
    q.form(S("-20 -8!, -24 18, -23 44, -18 68, -6 90, 14 104, 36 106, 54 94, 60 76, 54 62!, 44 64, 40 74, 32 82, 22 80, 15 68, 14 48, 17 20, 14 -8!, -3 -14"),K,3,{ink:LI,sw:9,sh:.34},()=>{for(const d of["-24 10 .3, -6 16 2, 16 9 .3","-24 25 .3, -6 31 2, 17 24 .3","-24 40 .3, -6 46 2, 15 39 .3","-22 55 .3, -4 60 2, 14 52 .3","-17 71 .3, -1 72 2, 15 63 .3","-6 88 .3, 6 82 2, 17 71 .3","11 103 .3, 17 92 2, 22 78 .3","32 106 .3, 31 94 2, 30 80 .3","49 98 .3, 43 88 1.8, 37 77 .3"])q.br(d,"#a08e78",.85);q.br("-14 -4 .4, -17 30 4, -14 56 .4","#ffffff",.95)});
    q.fill(O(50,65,5.4,3.4,-.2),"#e0a090");q.br("50 64 3, 54 52 2.6, 60 44 2","#4c8a4a");q.at(62,38,1,16,()=>{for(let i=0;i<6;i++)q.at(0,0,1,i*60,()=>q.form(S("0 0!, 6 -6, 5 -14, 0 -17!, -5 -14, -6 -6"),["#fff4f2","#ffb8c4","#e87a94"],1.7,{sh:0}));q.fill(O(0,0,3.6),"#f3c04a")});
    /* small, old, friendly eyes; they miss nothing */
    const E={tilt:.4,lid:.44,iris:["#6a3a0c","#d8922a","#ffe49a"],look:[-.8,.4],r:.64,line:"#2a1c18",cl:"#8e7c68",cg:4.4,fl:.8,fu:.1,bag:1,crease:.9,ll:"#6e5c4c"};eye(q,-34,-8,22,16,-1,E);eye(q,29,-8,23.5,16.5,1,E);
    q.br("-20 -21 1.6, -31 -25.6 4, -43 -22 3, -52 -14 .3","#8e7c68");q.br("13 -21 1.6, 24 -26 4.2, 37 -22.6 3.2, 47 -15 .3","#8e7c68");for(const d of["-47 -8 .2, -52 -11 1.4, -56 -11 .2","-47 -4 .2, -52 -4 1.4, -55 -2 .2"])q.br(d,"#8e7c68",.8);
    /* gold band, red plate with the sun on it, plume */
    for(const[a,w]of[[-34,.9],[34,.9]])q.at(a*.42,-68,w,a,()=>q.form(S("-8 6!, -11 -12, 0 -34!, 11 -12, 8 6!"),GD,2.5,{ink:LI,sh:.26,sw:4}));q.form(S("-9 -64!, -12 -84, 0 -108!, 12 -84, 9 -64!"),RD,2.7,{ink:"#3a0c10",sh:.28,sw:5},()=>q.br("-1 -68 .6, -3 -84 2, 0 -98 .3","#ffd8c4",.8));
    q.form(S("-56 -34!, -32 -52, -1 -58, 30 -52, 52 -34!, 52 -22!, 30 -39, -1 -45, -32 -39, -56 -22!"),GD,2.7,{sh:.26,sw:4},()=>q.br("-48 -35 .4, -28 -47 1.8, 2 -53 .4","#ffffff",.9));q.form(S("-15 -60!, 13 -60!, 11 -28!, -1 -20!, -13 -28!"),RD,2.6,{ink:"#3a0c10",sh:.26,sw:5});q.form(O(-1,-43,7.4),GD,2,{sh:0});q.fill(O(-3,-45.4,1.8),"#fff");
  })}};
/* the Golden-Winged Roc: ninety thousand li with one beat, and he never lets you forget it */
PF.goldenroc={ring:"#b8791f",wash:"#ffe09a",f(q){const g=q.g,FT=["#fff3b4","#ffc648","#b8681c"],F2=["#ffd986","#ea9a2c","#8a4414"],LI="#33180a",GD=["#fff8d0","#f6c44c","#a5661a"],RD=["#ff9a7c","#d2362a","#74121a"],BK=["#ffd27a","#f28a22","#99400c"],IR=["#70708c","#2c2c42","#0e0e1a"];
  /* both wings half open */
  for(const m of[0,1])for(let i=5;i>=0;i--)q.at(128+(m?-34:34),204,1,(m?-1:1)*(26+i*15),()=>{const l=134-i*6;q.form(S([[-10,0],[-16,-l*.44],[-13,-l*.82],[0,-l],[13,-l*.82],[16,-l*.44],[10,0]].map((p,j)=>{p.c=j===0||j===6;return p})),i&1?FT:F2,2.7,{ink:LI,sh:.28,sw:6},()=>{q.fill(S([[-18,-l*.86],[0,-l*.76],[18,-l*.86],[14,-l*1.1],[-14,-l*1.1]].map((p,j)=>{p.c=j!==1;return p})),"#5a2a14");q.br([[0,-10,.6],[0,-l*.5,2],[0,-l*.94,.4]],i&1?"#b8681c":"#8a4414",.75)})});
  robe(q,IR,{d:"34 262!, 40 240, 60 222, 92 208, 128 214, 164 208, 196 222, 216 240, 222 262!"});
  for(const m of[0,1])q.at(128,0,1,0,()=>q.form(S("34 210!, 58 204, 84 214, 98 236, 100 262!, 54 262!, 48 236",m),GD,3,{ink:LI,sh:.36,sw:6.5},()=>q.br("48 214 .4, 72 218 3.2, 88 238 .4","#fffce8",.9,{flip:m})));
  q.form(S("88 212!, 128 250, 168 212!, 178 222!, 136 262!, 120 262!, 78 222!"),RD,2.6,{sh:.24,sw:5});q.paper(.3);
  q.at(127,126,1.06,-5,()=>{
    /* plume: three red flames */
    for(const[a,h,w]of[[-26,46,.95],[28,44,.95],[0,60,1.1]])q.at(a*.4,-54,w,a,()=>q.form(S([[-7,8],[-12,-h*.36],[-5,-h*.76],[3,-h],[10,-h*.66],[11,-h*.3],[7,8]].map((p,i)=>{p.c=i===3||i===0||i===6;return p})),RD,2.7,{ink:"#3a0c10",sh:.32,sw:6},()=>q.br([[-3,0,.4],[-4,-h*.45,2.6],[1,-h*.84,.3]],"#ffc8a0",.8)));
    /* neck feathers, then the head */
    for(const[x,y,l,w,a,b]of[[44,14,38,26,150,-10],[-48,14,38,26,-150,10],[38,34,42,28,160,-10],[-42,34,42,28,-160,10],[24,48,42,28,170,-7],[-28,48,42,28,-170,7],[-2,54,38,28,180,0]])q.at(x,y,1,a,()=>{q.form(S([[-w*.5,4],[-w*.6,-l*.4],[b,-l],[w*.6,-l*.4],[w*.5,4]].map((p,i)=>{p.c=i===0||i===2||i===4;return p})),F2,2.6,{ink:LI,sh:.3,sw:5});q.br([[-w*.16,0,.4],[-w*.16,-l*.4,2],[b*.8,-l*.84,.3]],"#fff0b8",.7)});
    const f=S("0 -58, 27 -54, 44 -36, 48 -12, 46 10, 38 32, 22 52, 0 62, -26 52, -42 32, -50 10, -52 -12, -47 -36, -29 -54");
    q.form(f,FT,3.2,{ink:LI,sw:12,sh:.4},()=>{q.soft(S("-60 -66, 56 -66, 54 -18, 30 -30, 0 -20, -34 -30, -60 -18"),"#a5561a",.5,4);q.glow(-34,20,18,"#fffbe0",.6,"screen");
      for(const d of["-46 10 .3, -42 19 1.7, -33 23 .3","-42 24 .3, -36 32 1.7, -27 34 .3","42 10 .3, 38 19 1.7, 30 23 .3","38 24 .3, 32 32 1.7, 24 34 .3"])q.br(d,"#b8681c",.8);
      /* the pale patch round the eye, the red stroke behind it */
      q.soft(S("-48 0, -40 -14, -24 -14, -12 2, -24 13, -40 11"),"#fffdf0",.8,2,"source-over");q.soft(S("43 0, 34 -14, 16 -14, 5 2, 16 13, 34 11"),"#fffdf0",.75,2,"source-over")});
    q.br("-37 13 .4, -44 20 4.4, -54 22 .4","#d2362a");q.br("32 13 .4, 40 20 4.4, 50 21 .4","#d2362a");
    /* the eyes of one who sees the end of the road from here */
    const E={tilt:5,lid:.44,iris:["#c8700c","#ffd23c","#fffbd0"],look:[-.6,.1],r:.62,line:"#1e0e08",cl:"#8a4414",cg:3.4,crease:0,fl:1.1,fu:.4,ll:"#5a2a14",shd:.34,lw:4.4};eye(q,-28,-1,24.5,16.5,-1,E);eye(q,20,-1,26,17,1,E);
    q.form(S("-10 -3!, -15 -13, -30 -21, -50 -27!, -48 -18, -32 -13, -20 -7"),["#7a3416","#4e1e0e","#260c06"],2,{ink:LI,sh:0});q.form(S("4 -3!, 9 -13, 24 -22, 46 -29!, 43 -19, 27 -14, 14 -7"),["#7a3416","#4e1e0e","#260c06"],2,{ink:LI,sh:0});
    /* beak: a hook of amber */
    q.soft(S("-22 4, 2 -6, 18 6, 22 34, 4 60, -8 70, -22 44"),"#8a4414",.55,3);
    q.form(S("-16 38!, -4 43, 9 38!, 5 50, -3 56!, -11 50"),["#e08a28","#b05a14","#602808"],2.4,{ink:LI,sh:.3,sw:4});
    q.form(S("-4 -14, 6 -8, 13 6, 15 22, 11 37!, 4 44, -6 68!, -12 48, -21 38!, -22 22, -18 6, -12 -8"),BK,2.9,{ink:LI,sw:6.5,sh:.38},()=>{q.br("-9 -6 .4, -13 12 4.6, -13 30 4, -8 48 .4","#fff8d8",.9);q.br("9 6 .3, 11 22 2.4, 5 38 .3","#99400c",.6)});
    q.br("-18 13 .3, -16 18.6 2.4, -13 21 .3","#5a2408",.95);q.br("10.4 13 .3, 9 18.6 2.4, 6 21 .3","#5a2408",.95);q.br("-20 37.4 .3, -27 38.6 2, -34 33 .3",LI);q.br("12 36.6 .3, 20 37.4 2, 27 31.6 .3",LI);
    /* the crown: gold, naturally */
    q.form(S("-52 -28!, -28 -44, -2 -49, 26 -44, 48 -28!, 47 -16!, 25 -31, -2 -36, -28 -31, -51 -16!"),GD,2.7,{ink:LI,sh:.26,sw:4},()=>q.br("-44 -29 .4, -24 -39 1.8, 4 -44 .4","#ffffff",.95));for(const s of[-1,1])q.at(s*25-2,-40,1,s*24,()=>q.form(S("-7 6!, -7 -6, 0 -20!, 7 -6, 7 6!"),GD,2.3,{ink:LI,sh:.24,sw:3}));
    q.form(S("-15 -34!, -13 -50, -2 -66!, 9 -50, 11 -34!, -2 -28"),GD,2.6,{ink:LI,sh:.28,sw:4});q.form(O(-2,-43,6.6,7.4),RD,2.2,{ink:"#3a0c10",sh:0});q.fill(O(-4.2,-45.8,1.8),"#fff");
  })}};

/* the Hundred-Eyed Lord: two eyes politely shut. The others are at work */
PF.hundredeyes={ring:"#7f8a2c",wash:"#e6dc8c",f(q){const g=q.g,K=["#ffeec4","#f0cb8c","#b98448"],H=["#5c5666","#25212c","#0d0a12"],LI="#321a12",GD=["#fff6c0","#ecb23a","#94601c"],OR=["#ffa870","#dc5a28","#702010"],IR=["#5a5664","#26222c","#0d0a12"];
  /* long hair */
  q.form(S("128 48, 168 60, 182 98, 180 146, 190 190, 198 232, 192 262!, 66 262!, 60 232, 68 190, 76 146, 74 98, 88 60"),H,3,{sw:12},()=>{for(const d of["80 130 .3, 76 180 2.4, 68 230 .4","176 130 .3, 180 180 2.4, 188 230 .4"])q.br(d,"#8a8498",.6)});
  robe(q,["#ffd268","#e2982c","#8e5216"],{d:"2 262!, 8 238, 26 220, 58 210, 94 200, 128 212, 162 200, 198 210, 230 220, 248 238, 254 262!"},()=>folds(q,"#6a3a10","#fff0b4"));
  /* the black border of the robe, and who lives on it */
  q.form(S("92 196!, 128 246, 164 196!, 190 204!, 146 262!, 110 262!, 66 204!"),IR,3);q.form(S("99 196!, 128 236, 157 196!, 164 200!, 128 250!, 92 200!"),["#fffdf2","#f0e4c8","#c0a880"],2,{sh:.2,sw:4});q.paper(.35);neck(q,110,146,172,K,"#a8743c",LI);
  const small=(x,y,w,a,lk)=>q.at(x,y,1,a,()=>{const sh=S([[-w,0],[-w*.4,-w*.56],[w*.4,-w*.56],[w,0],[w*.4,w*.5],[-w*.4,w*.5]].map((p,i)=>{p.c=i===0||i===3;return p}));q.glow(0,0,w*1.7,"#ffd640",.5,"screen");q.fill(sh,["#fff2b0","#ffd640"]);q.clip(sh,()=>{q.fill(O(lk,0,w*.44),["#5a7a10","#a8d030"]);q.fill(O(lk,0,w*.2,w*.36),"#180c08");q.fill(O(lk-w*.16,-w*.18,w*.12),"#fff")});q.ink(sh,2.4,"#1a0c0a",{min:.7})});
  small(84,218,9.4,48,1.4);small(103,241,8.4,52,1.4);small(172,218,9.4,-48,-1.4);small(153,241,8.4,-52,-1.4);small(40,242,10,-14,1.6);small(216,242,10,14,-1.6);q.br("56 254 .4, 64 257 2, 72 253 .4","#6a3a10",.9);q.br("184 253 .4, 192 257 2, 200 254 .4","#6a3a10",.9);
  /* feelers, listening in two directions */
  for(const m of[0,1]){const d=m?"8 -88 5, 18 -108 5, 42 -116 4.4, 70 -106 3.6, 92 -84 1.4":"8 -88 5, 22 -112 5, 48 -120 4.4, 74 -104 3.6, 88 -74 1.4";q.at(127,132,1,-2,()=>{q.br(num(d).map(p=>[p[0],p[1],p[2]+3.2]),"#2a0e0a",1,{flip:m});q.br(d,"#dc5a28",1,{flip:m});q.br(num(d).map(p=>[p[0]-.6,p[1]-.9,p[2]*.32]),"#ffd0a0",.9,{flip:m});for(const[x,y]of m?[[26,-112],[42,-116],[58,-112]]:[[32,-117],[48,-120],[63,-113]])q.br([[x-1,y-3,1.2],[x+1,y+3,1.2]],"#702010",.9,{flip:m})})}
  q.at(127,132,1.02,-3,()=>{
    for(const m of[-1,1])q.form(O(m*44-1,2,6.6,11,m*.12),K,2.2,{ink:LI,sh:.25,sw:4});
    const f=S("0 -60, 26 -56, 42 -38, 44 -12, 42 8, 39 26, 32 43, 22 58, 7 67, -4 68, -15 65, -29 53, -39 34, -43 12, -46 -12, -43 -38, -26 -56");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -4, 45 -2, 38 -22, 20 -34, 0 -37, -22 -34, -40 -22, -46 -2, -60 -4",sc:"#b87c3c",ta:.68,side:"60 -40, 60 34, 12 82, 4 68, 24 46, 32 24, 40 -10",sd:"#cc9450",blush:"#e8703c",ba:.2,ink:LI},()=>{q.soft(S("-43 14, -34 20, -25 36, -20 52, -31 42"),"#c08a4c",.6,2.4);q.soft(S("43 12, 33 20, 25 36, 21 52, 33 40"),"#c08a4c",.7,2.4)});
    nose(q,-4,23,1.12,"#c48a4c","#6a3a1c",{hi:.7});
    /* eyes shut, with the patience of a spider's landlord */
    q.soft(S("-40 -2, -28 -9, -14 -2, -26 5"),"#c07a3c",.45,2);q.soft(S("6 -2, 18 -9, 32 -2, 20 5"),"#c07a3c",.45,2);shut(q,-27,0,24,-1,"#2a1410");shut(q,18,0,26,1,"#2a1410");
    q.br("-12 -11 1.8, -22 -17 5, -36 -20 4, -49 -15 1.6, -55 -4 .2","#241c26");q.br("4 -11 1.8, 14 -17.6 5.2, 28 -21 4.2, 42 -16 1.6, 49 -5 .2","#241c26");
    q.br("-18 43 .3, -10 45 1.6, -3 45.4 2.2, 7 44 1.7, 15 39.6 .3","#5a2414");q.soft(S("-9 50.6, -3 50, 5 50.4, -2 53.6"),"#b87a44",.7,1);
    /* moustache the colour of his feet, a black point of a beard */
    q.br("-6 35 1, -15 35.6 5, -27 42 4.8, -36 56 4, -38 74 3, -46 90 .4","#2a0e0a");q.br("-1 35 1, 8 35.6 5, 21 42 4.8, 31 56 4, 34 74 3, 42 90 .4","#2a0e0a");q.br("-7 35 .4, -15.4 35 2.6, -27 41.4 2.6, -36 56 2, -38 73 1.2, -44 86 .2","#dc5a28");q.br("0 35 .4, 8.4 35 2.6, 21 41.4 2.6, 31 56 2, 34 73 1.2, 40 86 .2","#dc5a28");
    q.form(S("-10 56!, -3 60, 5 56!, 6 72, 1 88, -1 104!, -7 88, -11 72"),H,2,{sh:.2,sw:4});q.br("-5 64 .3, -5 78 1.3, -2 92 .3","#a8a0b8",.7);
    /* hair drawn back, two strands, the topknot with its lotus of gold and a pin of jade */
    q.form(S("-45 -30!, -48 -6, -46 22, -54 56, -50 84!, -64 60, -62 20, -58 -16, -52 -34!"),H,2.4,{sw:5});q.form(S("43 -30!, 46 -6, 45 22, 54 54, 51 82!, 64 58, 61 20, 56 -16, 51 -34!"),H,2.4,{sw:5});
    q.form(S("0 -52!, -18 -46, -33 -32, -42 -10, -46 4!, -53 -14, -54 -38, -42 -62, -20 -75, 0 -78, 22 -75, 42 -62, 53 -38, 51 -14, 44 4!, 40 -10, 32 -32, 18 -46"),H,3,{sw:9},()=>{q.br("-46 -34 .4, -36 -54 4, -14 -66 .4","#9c94b0",.7);q.br("20 -68 .4, 40 -52 3.4, 48 -28 .4","#9c94b0",.55);for(const d of["-6 -60 .3, -28 -54 1.5, -46 -32 .3","6 -60 .3, 28 -54 1.5, 46 -32 .3"])q.br(d,"#0d0a12",.8)});
    q.form(S("-14 -70, -17 -86, -4 -98, 12 -96, 18 -84, 14 -70, 0 -66"),H,2.8,{sw:7});for(const[a,z]of[[-48,.8],[48,.8],[-24,.95],[24,.95],[0,1.06]])q.at(a*.3,-72,z,a,()=>q.form(S("-6 6!, -10 -8, 0 -28!, 10 -8, 6 6!"),GD,2.3,{sh:.26,sw:4}));
    q.form(S("-46 -90!, 46 -84!, 46 -78!, -46 -84!"),["#e8ffb0","#9ccc3c","#4c7a18"],2,{sh:0});q.form(O(-47,-87,5),["#e8ffb0","#9ccc3c","#4c7a18"],2,{sh:0});q.form(S("-18 -66!, 0 -71, 18 -66!, 18 -57!, 0 -62, -18 -57!"),GD,2.2,{sh:.2,sw:3});
  });
  /* tea with two red dates. Do have some */
  for(const x of[206,222])q.br([[x,178,.3],[x-5,168,2.4],[x+2,156,2.8],[x-3,142,.3]],"#ffffff",.8);
  q.at(214,206,1,5,()=>{q.form(S("-30 -16!, 30 -16!, 24 10, 12 22, -12 22, -24 10"),["#ffffff","#f0f0e4","#b8b8a0"],2.8,{sh:.28,sw:6},()=>q.br("-28 -4 .6, 0 2 2.6, 28 -4 .6","#4a9a84",.95));q.form(O(0,-16,30,8),["#a8c840","#dcf078"],2.4,{sh:0});q.form(O(-8,-17,6.4,4.4),["#f07050","#a01c20"],1.6,{sh:0});q.form(O(8,-14.6,6.4,4.4),["#f07050","#a01c20"],1.6,{sh:0});q.br("-12 -18.6 .4, -9 -19.6 1.4, -5 -19 .3","#ffd8c8",.9)})}};

/* ---- paper, one round stroke of ink, the figure, and a last quiet light */
pfPaint=k=>{
  const Z=384,c=soft(Z),g=c.getContext("2d"),d=PF[k],r=NB.rng(hash("pf"+k)),u=Z/256;
  g.save();g.scale(.78,.78);g.translate(-(hash(k)%200),-90);g.fillStyle=g.createPattern(paperTile(),"repeat");g.fillRect(0,0,900,900);g.restore();
  g.scale(u,u);const q=hand(g,u);
  q.glow(128,112,150,d.wash,.75);
  g.save();g.globalCompositeOperation="multiply";const P=[],a0=d.a0??(2.2+r()*1.4);for(let i=0;i<=14;i++){const a=a0+i/14*5.75;P.push([128+Math.cos(a)*108,122+Math.sin(a)*106,i===0?8:i===14?4:19+Math.sin(i*1.3)*5])}hairs(g,r,P,d.ring,{dry:.4,gap:.04,s:1.5,a:.72});g.restore();
  const o=soft(Z),h=o.getContext("2d");h.scale(u,u);h.lineJoin="round";d.f(hand(h,u));
  /* a soft shadow on the paper: the figure as a tiny dark picture, drawn large again */
  const w=soft(48),t=w.getContext("2d");t.imageSmoothingQuality="high";t.drawImage(o,2,2,44,44);t.globalCompositeOperation="source-in";t.fillStyle="#3c2818";t.fillRect(0,0,48,48);g.save();g.imageSmoothingQuality="high";g.globalAlpha=.4;g.drawImage(w,-11.6,-9,279.2,279.2);g.restore();g.drawImage(o,0,0,256,256);
  /* the light of the page: warm above left, quiet below */
  const G=g.createLinearGradient(0,0,190,256);G.addColorStop(0,"rgba(255,246,222,.18)");G.addColorStop(.45,"rgba(255,246,222,0)");G.addColorStop(1,"rgba(74,44,40,.2)");g.fillStyle=G;g.fillRect(0,0,256,256);
  return c;
};
Object.assign(PFK,{hand,num,S,O,eye,mouth,lock,skin,nose,neck,robe,folds,collar,shut,INK_});
}
/* ================================================================ faces, second book: the guests of the last kingdoms and the court of heaven.
   Painted with the parts of 3p-faces.js (PFK), on the same field of 256 x 256 and by the same rules. */
{
const{num,S,O,eye,mouth,lock,skin,nose,neck,robe,folds,collar,shut,INK_}=PFK;
/* a shape in absolute places of the picture, and its mirror image on the other side of the middle line */
const both=(q,f)=>q.at(128,0,1,0,()=>{for(const m of[0,1])f(m)});
/* a stone or a pearl with one light on it */
const bead=(q,x,y,r,C,w=1.8)=>{q.form(O(x,y,r),C,w,{sh:0});q.fill(O(x-r*.3,y-r*.34,r*.26),"#ffffff")};
/* a line of metal with a dark edge on both sides */
const wire=(q,P,C,k=1)=>{P=typeof P==="string"?num(P):P;q.br(P.map(p=>[p[0],p[1],p[2]+2.8*k]),INK_);q.br(P,C)};

/* the Six-Eared Macaque: the same face to the last hair, the other way round. He heard you before you came in */
PF.macaque={ring:"#5b35a0",wash:"#cdb0f2",f(q){const g=q.g,F=["#d6cbe8","#8c81a6","#453a60"],K=["#fefafe","#f1e8f3","#cbbad6"],GD=["#ffeba6","#cd9a30","#6e4612"],LI="#1e1430",CP=["#a04a72","#642649","#300f28"],EI=["#efcfe0","#9c719f"],VI=["#d9b6ff","#7d49b8","#3a1a62"];
  /* what he hears: small rings that come to him, not from him */
  for(const s of[-1,1])for(const[r,a]of[[36,.75],[48,.5],[60,.3]]){const P=[];for(let i=0;i<=6;i++){const t=(i/6-.5)*1.05;P.push([128+s*(70+Math.cos(t)*r),112+Math.sin(t)*r,.3+2.3*Math.sin(i/6*3.1416)])}q.br(P,"#6a549a",a)}
  /* the staff: his is black */
  q.at(56,98,1,-24,()=>{q.form(S("-6 -120!, 6 -120!, 6 190!, -6 190!"),["#5c4e78","#2b2140","#130c20"],2.6,{ang:0,sh:0});q.form(S("-8 -122!, 8 -122!, 8 -84!, -8 -84!"),GD,2.6,{ang:0,sh:0});q.br("-8 -91 2, 8 -91 2","#5e3a0e");q.br("-3 -118 1.6, -3 -96 1.6","#fff4c0",.8)});
  robe(q,["#74638f","#40335c","#1f1734"],{},()=>folds(q,"#150c24","#b9a8da"));
  /* shoulders of dark gold scales */
  both(q,m=>q.form(S("-116 262!, -115 243, -100 226, -76 215, -50 210!, -46 230, -56 250, -60 262!",m),GD,3,{ink:LI,sw:9},()=>{for(const d of["-112 240 .4, -84 224 2, -50 222 .6","-116 252 .4, -86 236 2, -48 236 .6","-116 264 .4, -88 249 2, -54 250 .6"])q.br(d,"#6a4210",.85,{flip:m});for(const d of["-98 232 .4, -94 242 1.6, -96 250 .4","-78 226 .4, -74 236 1.6, -76 246 .4","-62 222 .4, -58 234 1.6, -60 246 .4"])q.br(d,"#6a4210",.7,{flip:m})}));
  q.form(S("74 205!, 98 200, 128 214, 158 200, 183 205!, 178 226, 156 242, 128 262!, 101 242, 80 226"),CP,2.9,{ink:LI},()=>{q.br("84 212 .3, 104 226 2.6, 122 246 .4","#d48aae",.6);q.br("172 212 .3, 154 226 2.6, 136 246 .4","#210a1c",.7)});
  q.form(O(128,243,14,14.6),GD,2.6,{ink:LI,sh:.2,sw:4});q.form(O(128,243,8.4,9),["#e2fbf2","#6fc4b4","#1c5a5a"],1.8,{sh:0});q.fill(O(125,239.6,2.2),"#fff");
  q.paper(.4);
  q.at(126,126,1.06,6,()=>{
    /* six ears */
    for(const s of[-1,1])for(const[x,y,a,b,t]of[[56,-58,19,27,.62],[60,45,17.5,18.5,-.6],[73,-8,21,24,.12]]){const X=s*x-2;q.form(O(X,y,a,b,s*t),F,2.9,{ink:LI,sw:6});q.fill(O(X+s*.8,y+1,a*.63,b*.66,s*t),EI);q.soft(O(X-s*a*.26,y+b*.1,a*.36,b*.42,s*t),"#5d3d72",.55,2);q.br([[X+s*a*.1,y-b*.5,.3],[X+s*a*.5,y-b*.1,1.6],[X+s*a*.36,y+b*.36,.3]],"#fff4fb",.65)}
    const fur=S("-2 -78, 22 -76, 42 -64, 55 -44, 59 -20, 57 4, 54 26, 45 45, 28 60, 0 66, -28 60, -47 45, -56 26, -59 4, -61 -20, -56 -44, -44 -64, -24 -76");
    for(const s of[-1,1])for(const[y,l,w,a,b]of[[-30,26,22,66,6],[18,28,24,112,-7]])lock(q,s*50-2,y,l,w,s*a,F,s*b,"#f4edff",LI);
    for(const[x,y,l,w,a,b]of[[-34,-56,36,26,-18,8],[33,-57,36,26,24,8],[-14,-62,44,30,-4,8],[14,-62,42,30,13,8]])lock(q,x,y,l,w,a,F,b,"#f4edff",LI);
    q.form(fur,F,3,{sw:14,sh:.4,ink:LI},()=>{q.soft(S("-54 -40, -20 -78, 20 -80, 0 -62, -30 -50"),"#ffffff",.4,5,"screen");for(const d of["49 -34 .3, 55 -16 2, 50 0 .3","51 -8 .3, 54 10 2.2, 46 26 .3","-51 -34 .3, -58 -16 2, -54 0 .3","-54 -8 .3, -57 10 2.2, -50 26 .3"])q.br(d,"#33284c",.65);for(const d of["46 -36 .3, 50 -20 2.2, 47 -6 .3","47 -2 .3, 49 12 2, 43 26 .3","-49 -36 .3, -54 -20 2.2, -52 -6 .3","-52 -2 .3, -53 12 2, -47 28 .3"])q.br(d,"#e9defa",.6)});
    for(const[x,y,l,w,a,b]of[[36,45,40,30,163,-9],[-39,45,40,30,-163,9],[-21,54,43,30,-174,6],[18,55,42,30,173,-6],[-2,58,42,28,180,-2]])lock(q,x,y,l,w,a,F,b,"#f4edff",LI);
    const f=S("-5 -25!, 6 -36, 24 -38, 40 -28, 44 -8, 39 8, 36 20, 36 34, 27 51, 8 60, -12 60, -30 51, -38 35, -38 20, -43 8, -49 -8, -46 -28, -32 -38, -15 -36");
    q.fill(f,K,{ang:1.4});
    q.clip(f,()=>{q.soft(S("-60 -60, 60 -60, 52 -22, 22 -27, -4 -14, -30 -27, -54 -18"),"#8c70ae",.62,3.4);q.soft(S("50 -40, 62 0, 40 70, 0 72, 26 44, 32 20, 36 0"),"#a88cc0",.62,6);
      q.glow(-29,8,19,"#b36ab0",.36);q.glow(26,8,19,"#b36ab0",.36);q.glow(-6,37,33,"#fffdff",1,"screen",23);q.glow(-6,-12,18,"#fffdff",.4,"screen",20);
      /* two dark tears, painted on once and never washed off */
      q.br("-27 7 .6, -28.6 14 5, -30.6 23 3.6, -31 33 .2","#6b3fa6",.95);q.br("22.6 7 .6, 24 13 5, 25.2 21 3.6, 24.8 29 .2","#6b3fa6",.95);q.br("-28.4 11 .3, -30 18 1.3, -30.6 25 .2","#c9a8f4",.9);q.br("23 10 .3, 24.4 17 1.3, 24.8 23 .2","#c9a8f4",.9)});
    q.ink(f,1.8,"#43305e");for(const d of["-46 -22 1.6, -41 -20 .2","-49 -10 1.8, -42.6 -9.4 .2","-47 1 1.6, -41.6 .4 .2","-39 20 1.6, -34 18.4 .2","-39.4 30 1.8, -33.4 27 .2","-34 44 1.6, -29.6 40 .2","41 -22 1.6, 36 -20 .2","45 -10 1.8, 38.6 -9.4 .2","42 1 1.6, 37 .6 .2","37 20 1.6, 32 18.6 .2","37 31 1.8, 31.4 28 .2","30 46 1.6, 26 41.6 .2"])q.br(d,F[1],.6);
    q.br("-29 27 .2, -33 36 1.3, -29 45 .2","#9a7fb0",.55);q.br("26 26 .2, 30 34 1.3, 26 43 .2","#9a7fb0",.55);
    q.soft(S("-14 23, -5 18, 4 23, 1 28, -11 28"),"#9a78ae",.55,1.4);q.br("-12.5 22.5 .4, -10 25 2.6, -7.5 24.6 .4","#3c2650");q.br("2.5 22.5 .4, .4 25 2.6, -2.2 24.6 .4","#3c2650");
    /* a thin smile. It has been there the whole time */
    q.br("-24 35.6 .3, -15 40 1.3, -4 41.8 1.8, 9 40 1.6, 20 33.6 1.3, 25 27.6 .3","#3a1c40");q.br("22.6 25 .2, 26.4 27 1.5, 27 31.4 .2","#3a1c40",.85);q.br("-26 33.6 .2, -25 36.4 1, -22 38 .2","#3a1c40",.6);q.br("-11 48.6 .2, -4 50.4 1.4, 4 48.6 .2","#a88cb8",.7);
    /* gold eyes, looking at the sound */
    const E={tilt:5.4,lid:.42,slit:1,iris:["#7a4606","#e8a41c","#fff29a"],look:[2.6,.1],hi:1.3,shd:.4,r:.64,line:"#1c0f28",cl:"#6a4a86",cg:3.8,fl:1.6,fu:.8,lw:4.6,ll:"#4a2c5c"};
    eye(q,-25,0,25.5,18,-1,E);eye(q,19,0,26.5,18.6,1,E);
    q.br("-8 -10 1.4, -19 -15.4 4.6, -33 -18 3.8, -45 -14.6 .4","#33224c");q.br("4 -15 1.4, 15 -24 4.8, 29 -27.6 3.8, 42 -22.6 .4","#33224c");
    /* a flame between the brows */
    q.br("-3 -16 .3, -5.6 -24 2, -3 -32 .3","#8a3f8e",.95);q.br("-9.6 -20 .3, -12 -26 1.5, -10 -31 .2","#8a3f8e",.8);q.br("3.4 -20 .3, 5.6 -26 1.5, 3.4 -31 .2","#8a3f8e",.8);
    /* the crown he lent himself */
    q.soft(S("-58 -34, 0 -50, 56 -34, 54 -24, 0 -40, -56 -22"),"#3c2456",.6,2.4);
    for(const[x,y,a,z]of[[-45,-45,-34,.8],[43,-45,34,.8],[-25,-53,-17,1],[23,-53,17,1],[-1,-57,0,1.36]])q.at(x,y,z,a,()=>{q.form(S("-8 9!, -11 -5, -5 -18, 0 -33!, 5 -18, 11 -5, 8 9!"),GD,2.5,{ink:LI,sh:.28,sw:4});q.br("0 -27 .3, 0 -10 1.6, 0 4 .4","#5e3a0e",.7);q.br("-6 -5 .3, -4 -15 1.6, -1 -24 .3","#fffbe0",.8)});
    q.form(S("-60 -40!, -34 -55, 0 -60, 32 -56, 57 -41!, 55 -30!, 30 -44, 0 -48, -32 -43, -58 -28!"),GD,2.8,{sh:.24,sw:5,ink:LI},()=>q.br("-54 -38.6 .4, -30 -51.6 2.2, 0 -56.8 2.4, 24 -54 .4","#fffbe0",.9));
    q.form(O(-1.4,-53,7,8),VI,2.3,{ink:LI,sh:0});q.fill(O(-3.8,-56.4,2),"#fff");for(const s of[-1,1])q.form(O(s*27-1,-49,3.2),VI,1.7,{ink:LI,sh:0});
  })}};

/* the Queen of Western Liang: has read every law in the country and written most of them. The second cup is always for somebody */
PF.liangqueen={ring:"#b5566e",wash:"#f6cdc4",f(q){const g=q.g,K=["#fff7ee","#fee5d5","#f2bfa6"],H=["#66505a","#30212b","#150c13"],GD=["#fff8cc","#f2c14e","#a8681e"],JD=["#dcfbe9","#63bd98","#1f6e56"],IV=["#fffefa","#f8eeda","#cfb98f"],RS=["#ffc3c6","#de6880","#8e2c48"],LI="#4a201e",HL="#b89aa4";
  q.form(S("128 84, 172 92, 187 126, 186 164, 197 196, 206 226, 190 238, 168 222, 128 214, 88 222, 66 238, 50 226, 60 196, 70 164, 69 126, 84 92"),H,2.9,{sw:8},()=>{for(const m of[0,1]){q.br("76 150 .4, 70 184 4, 62 216 .5",HL,.6,{flip:m});q.br("86 160 .4, 82 190 1.8, 74 222 .4","#0d070c",.8,{flip:m})}});
  robe(q,["#ef93a0","#c65570","#772641"],{d:"6 262!, 14 242, 32 226, 60 214, 96 202, 128 214, 160 202, 196 214, 224 226, 242 242, 250 262!"},()=>folds(q,"#5a1830","#ffd0cc"));
  q.paper(.35);neck(q,110,147,164,K,"#cf8f76",LI);
  /* the cloud collar: ivory, gold, one stone of jade */
  q.form(S("64 214!, 84 205, 104 199!, 128 214, 152 199!, 172 205, 192 214!, 188 230, 168 234!, 160 250, 142 250!, 128 262!, 114 250!, 96 250, 88 234!, 68 230"),IV,2.9,{sw:8},()=>{const a=S("71 216!, 88 209, 104 205!, 128 220, 152 205!, 168 209, 185 216!, 181 226, 163 229!, 155 244, 140 244!, 128 255!, 116 244!, 101 244, 93 229!, 75 226");g.lineWidth=2;g.strokeStyle="#d39a34";g.stroke(a.p);for(const s of[-1,1])q.at(128+s*36,230,1,0,()=>{q.br([[-s*8,4,.4],[-s*2,-4,1.8],[s*6,-5,1.8],[s*8,1,1.4],[s*3,3,.6]],"#c65570",.85)})});
  /* a standing collar up to the throat */
  q.form(S("103 187!, 112 196, 128 200, 145 196, 154 187!, 160 202, 148 214, 128 222, 109 214, 97 202"),["#ffffff","#f7ecdc","#d6bfa0"],2.5,{sh:.24,sw:5},()=>q.br("100 199 .6, 112 209 2, 128 213 2.2, 145 209 2, 157 199 .6","#d39a34"));
  q.form(S("128 206!, 135 215, 128 228!, 121 215"),JD,2,{sh:0});q.fill(O(125.6,213,1.6),"#fff");
  q.at(128,132,1,-4,()=>{
    /* the high hair: a tower with two wings */
    q.form(S("0 -70, 30 -64, 49 -42, 54 -8, 53 20, 45 42, 30 54, 0 58, -30 54, -46 42, -54 20, -55 -8, -50 -42, -30 -64"),H,2.8,{sw:8});
    for(const m of[0,1])q.form(S("-14 -62!, -34 -64, -58 -72, -74 -90, -72 -108, -56 -112, -42 -100, -32 -84, -10 -80!",m),H,2.9,{sw:8},()=>{q.br("-28 -70 .4, -52 -80 3.6, -64 -98 .4",HL,.65,{flip:m});q.br("-22 -74 .3, -44 -86 1.5, -56 -104 .3","#0d070c",.8,{flip:m})});
    q.form(S("-24 -62, -35 -80, -32 -100, -14 -112, 12 -112, 31 -100, 35 -80, 24 -62, 0 -56"),H,3,{sw:10},()=>{q.br("-24 -80 .4, -20 -98 4.4, -2 -107 4, 14 -104 .4",HL,.7);for(const d of["-10 -66 .3, -16 -86 1.6, -6 -108 .3","10 -66 .3, 18 -86 1.6, 8 -108 .3"])q.br(d,"#0d070c",.7)});
    const f=S("0 -62, 26 -58, 42 -40, 46 -14, 45 7, 39 27, 27 45, 11 59, 1 63, -9 61, -24 50, -36 34, -42 17, -44 2, -46 -14, -43 -40, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -4, 46 0, 38 -20, 18 -36, 0 -42, -20 -36, -38 -20, -46 0, -60 -4",sc:"#d8967e",side:"60 -40, 60 40, 10 76, 4 62, 26 42, 38 14, 42 -10",sd:"#ecae96",blush:"#f0787c",ba:.36,ink:LI});
    nose(q,-5,23,.95,"#d99a84","#8a443c");mouth(q,-4,38.6,22.5,{up:2.8,r:.5,lip:["#c8405a","#e67a88"],h:3.7,line:"#701c30"});
    const E={tilt:2.6,lid:.4,iris:["#34140c","#85462a","#e6b074"],look:[-1.2,.5],r:.6,line:"#1f1014",cl:"#a05a50",cg:3.8,lash:1,shadow:"#e88a86",sa:.55,fl:1.2,fu:.5};
    eye(q,-26,0,21.5,16,-1,E);eye(q,16.4,0,23.5,16.4,1,E);
    q.br("-13.4 -15.4 1.1, -24 -19 3, -36 -17.4 2.3, -45 -11 .3","#33222a");q.br("4 -15.8 1.1, 15 -20 3.1, 28 -18.6 2.3, 38.6 -12 .3","#33222a");
    /* plum blossom on the forehead */
    for(let i=0;i<5;i++)q.at(-4.4,-29,1,i*72,()=>q.fill(S("0 0!, 2.6 -3.4, 0 -7, -2.6 -3.4"),["#f0708a","#c22e54"]));q.fill(O(-4.4,-29,1.6),"#ffd866");
    /* hair swept up from the face */
    q.soft(S("-2 -57, -24 -44, -40 -18, -46 14, -52 0, -40 -50"),"#7a2c28",.36,2.6);
    for(const m of[0,1]){q.form(S(m?"-2 -58!, 17 -51, 33 -36, 42 -12, 45 10, 43 40!, 55 20, 58 -14, 50 -48, 30 -68, -2 -75!":"2 -58!, -18 -51, -35 -36, -43 -12, -45 10, -44 40!, -56 20, -59 -14, -51 -48, -31 -68, 2 -75!"),H,2.9,{sw:8,sh:.42},()=>{q.br(m?"14 -68 .4, 38 -52 4, 51 -24 4, 52 6 .4":"-16 -68 .4, -40 -52 4, -53 -24 4, -53 6 .4",HL,.7);q.br(m?"4 -62 .3, 28 -50 1.5, 46 -20 1.5, 49 18 .3":"-4 -62 .3, -30 -50 1.5, -48 -20 1.5, -50 18 .3","#0d070c",.8)})}
    q.br("-46 22 .4, -51 40 3.4, -46 58 2.4, -52 74 .3","#1c1118");q.br("45 22 .4, 51 40 3.4, 46 58 2.4, 53 74 .3","#1c1118");
    /* jade at the ears */
    for(const s of[-1,1]){const X=s*45-.6;wire(q,[[X,24,1.2],[X,33,1.2]],"#eab543",.6);bead(q,X,25,2.6,GD,1.4);q.form(S([[X,31],[X+3.8,40],[X,47],[X-3.8,40]].map((p,i)=>{p.c=!i;return p})),JD,1.9,{sh:0});q.fill(O(X-1.2,38,1.2),"#fff")}
    /* long pins, with strings of beads that count her steps */
    for(const s of[-1,1]){wire(q,[[s*20,-74,3.4],[s*78,-84,2.4]],"#eab543",.9);const X=s*77;bead(q,s*80,-84.6,5.4,RS);for(let i=0;i<5;i++)bead(q,X+s*(i*.5),-73+i*9,i%2?3.4:3.9,i%2?JD:["#ffffff","#fbf1e2","#d8c2a4"],1.6);const y=-73+5*9-2;q.form(S([[X+s*2-3,y],[X+s*2+3,y],[X+s*3+5.6,y+21],[X+s*3-5,y+21]].map(p=>{p.c=true;return p})),RS,1.9,{sh:0})}
    /* the diadem */
    q.form(S("-43 -55!, -22 -68, 0 -72, 22 -68, 42 -55!, 44 -67!, 32 -78, 20 -76!, 14 -90, 0 -104!, -14 -90, -20 -76!, -32 -78, -45 -67!"),GD,2.8,{sh:.26,sw:5},()=>{q.br("-38 -64 .4, -20 -74 1.8, 0 -78.6 2, 20 -74 1.8, 37 -64 .4","#8a5010",.8);q.br("-9 -90 .4, -3 -97 1.6, 0 -100 .3","#fffce8",.95)});
    q.form(O(0,-85,5.6,7),JD,2,{sh:0});q.fill(O(-1.8,-88,1.7),"#fff");for(const[x,y]of[[-31,-66],[30.6,-66],[-16.6,-71.6],[16.4,-71.6],[0,-73.4]])bead(q,x,y,3,["#ffffff","#fbf1e2","#d8c2a4"],1.5);
    /* a peony on one side, from her own garden */
    q.at(43,-60,1,10,()=>{for(const l of["-20 4 38","14 16 128"]){const[x,y,a]=l.split(" ").map(Number);q.at(x,y,.62,a,()=>{q.form(S("0 -22!, 9 -6, 7 12, 0 24!, -7 12, -9 -6"),JD,2.8,{sh:.2,sw:4});q.br("0 -16 .4, 0 6 1.6, 0 18 .4","#eafff2",.8)})}
      const pt=(n,r,ph,C)=>{for(let i=0;i<n;i++)q.at(0,0,1,ph+i*360/n,()=>q.form(S([[0,2],[r*.56,-r*.3],[r*.5,-r*.86],[r*.12,-r],[0,-r*.88],[-r*.16,-r*1.02],[-r*.52,-r*.82],[-r*.54,-r*.28]].map((p,i)=>{p.c=!i;return p})),C,1.9,{ink:"#6a1c34",sh:.24,sw:3}))};pt(6,20,0,["#ffe3e0","#f59aa6","#c44c68"]);pt(5,13,30,["#ffc9cc","#e8758a","#ad3656"]);pt(4,7.4,10,["#ffb0b8","#d4526e","#92284a"]);for(const[x,y]of[[-1.6,0],[1.8,-.8],[.2,2.2]])q.fill(O(x,y,1.4),"#ffd866")});
  });
  /* a round fan of silk: one goose, going home */
  q.at(211,219,1,16,()=>{wire(q,"0 36 4.6, 0 80 4.6","#c98a4a",1);const d=O(0,0,38,40);q.form(d,["#fffef8","#fbf0de","#ead2b2"],3,{sw:7,sh:.22},()=>{q.glow(-10,-12,13,"#ffe7a8",.95,"multiply");q.br("-30 20 .4, -12 13 2, 6 18 1.6, 30 12 .3","#9dbfae",.75);q.br("-26 27 .3, -4 23 1.6, 24 25 .3","#9dbfae",.6);q.br("-3 -2 .3, 4 -7 2.4, 10 -2.4 1.6","#4a3a44");q.br("10 -2.4 1.6, 18 -8 2.4, 26 -5 .3","#4a3a44");q.br("9 -3 2.6, 13 .6 2, 17 2.6 .4","#4a3a44")});g.lineWidth=2.6;g.strokeStyle="#cf5e76";g.beginPath();g.ellipse(0,0,35.4,37.4,0,0,7);g.stroke();bead(q,0,42,4.4,JD)})}};

/* the Lady of the Lute Cave: the best manners in the three worlds, and all of them mean something else */
PF.scorpionlady={ring:"#4a2a7c",wash:"#c7a9e4",f(q){const g=q.g,K=["#fffbf6","#fdeae0","#e6bfbe"],H=["#5a4a80","#241a3c","#0d0818"],GD=["#fff6c4","#efb640","#98591a"],VI=["#a87ae0","#5a2f96","#28124c"],NG=["#4d3c72","#261a42","#100a20"],VN=["#fbffd0","#c4e84a","#5f8416"],RD=["#ff9a86","#d02a3c","#6e0f24"],LI="#1c1024",HL="#a48fda";
  /* plates of shell, open behind her like a second moon */
  for(let i=0;i<7;i++)q.at(128,130,1,-81+i*27,()=>{q.form(S("0 -20!, 18 -56, 21 -92, 0 -120!, -21 -92, -18 -56"),GD,2.8,{ink:LI,sh:.2,sw:5});q.form(S("0 -24!, 13 -58, 15.6 -90, 0 -111!, -15.6 -90, -13 -58"),["#6a4aa4","#36215f","#170c30"],1.6,{ink:LI,sw:7},()=>q.br("-5 -56 .4, -6.4 -80 2.4, -3 -98 .4","#b99aec",.75));bead(q,0,-97,4.2,VN,1.6)});
  /* long hair */
  q.form(S("128 40, 170 50, 188 86, 190 132, 198 180, 208 226, 200 262!, 56 262!, 48 226, 58 180, 66 132, 68 86, 86 50"),H,3,{ink:LI,sw:14});
  robe(q,["#6b4ea0","#35215e","#160c2c"],{d:"8 262!, 16 242, 34 227, 62 215, 98 202, 128 214, 158 202, 194 215, 222 227, 240 242, 248 262!"},()=>folds(q,"#0e0620","#a485d8"));
  both(q,m=>{["-120 262!, -112 238, -92 222, -72 217!, -70 236, -80 262!","-88 262!, -84 236, -70 218, -52 210!, -44 232, -52 262!"].forEach((d,i)=>q.form(S(d,m),VI,2.8,{ink:LI,sw:7},()=>q.br(i?"-80 246 .4, -72 228 2.2, -56 217 .4":"-110 246 .4, -98 230 2.2, -78 222 .4","#c9a6f4",.7,{flip:m})));q.br("-119 262 1.4, -111 239 2.6, -92 223.4 2.6, -72 218 1","#efb640",1,{flip:m});q.br("-87 262 1.4, -83 237 2.6, -69.4 219.6 2.6, -52 211.4 1","#efb640",1,{flip:m})});
  q.paper(.3);neck(q,109,148,166,K,"#a4708c",LI);
  /* black silk and gold, closed up to the throat */
  q.form(S("100 186!, 112 197, 128 202, 145 197, 157 186!, 166 208, 152 236, 128 262!, 105 236, 91 208"),NG,2.9,{ink:LI,sw:7},()=>{for(const y of[0,1,2])q.br([[106-y*2,216+y*13,.4],[128,229+y*14,2.2],[151+y*2,216+y*13,.4]],"#7c5cb8",.7)});
  q.br("97 195 1, 111 206 3, 128 211 3.2, 146 206 3, 160 195 1","#efb640");q.form(S("128 206!, 137 217, 128 232!, 119 217"),VN,2.2,{ink:LI,sh:0});q.fill(O(125,214,1.9),"#fff");
  /* the lute looks over her shoulder */
  q.at(40,198,1,-14,()=>{q.form(S("-8 -66!, 8 -66!, 11 80!, -11 80!"),["#e6b06a","#a5682e","#5a3010"],2.8,{ink:LI,ang:0,sh:0});for(let i=0;i<5;i++)q.br([[-9,-44+i*19,2.4],[9,-44+i*19,2.4]],"#fff2d0",.95);for(const x of[-4.4,-1.4,1.6,4.6])q.br([[x,-62,.9],[x*1.3,80,.9]],"#fffdf0",.8);
    for(const[s,y]of[[-1,-78],[-1,-94],[1,-86],[1,-102]]){q.form(S([[s*5,y-3],[s*24,y-5],[s*27,y],[s*24,y+5],[s*5,y+3]].map((p,i)=>{p.c=!i||i===4;return p})),["#fffdf0","#ecdcc0","#a8906a"],2.2,{ink:LI,sh:0,ang:1.57})}
    q.form(S("-8 -64!, -8 -106, -14 -122, -4 -134, 10 -130, 12 -116, 8 -106, 8 -64!"),NG,2.8,{ink:LI,sw:5});bead(q,-1,-121,4.4,VN)});
  q.at(128,134,1.02,4,()=>{
    const f=S("0 -62, 26 -58, 42 -40, 46 -14, 44 6, 38 25, 26 43, 11 58, 1 64, -8 62, -22 49, -35 33, -41 16, -44 0, -46 -14, -43 -40, -26 -58");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 0, 46 4, 40 -18, 20 -38, 2 -44, -18 -38, -39 -18, -47 4, -60 0",sc:"#bd7f98",side:"60 -40, 60 40, 10 78, 4 63, 25 42, 37 14, 42 -10",sd:"#d3a0b8",blush:"#e4607e",ba:.28,ink:"#3a1a30"});
    nose(q,-5,22.6,.94,"#c890a4","#74344e",{hi:.75});mouth(q,-4,39,20,{up:1.6,r:2.2,lip:["#a8142e","#d23a4c"],h:4.1,line:"#4c0a1a"});q.fill(O(13,45.6,1.2),"#4a1c2c");
    const E={tilt:6.4,lid:.42,iris:["#4a5a0a","#a8c42c","#f6ffa8"],look:[1.5,.1],r:.62,line:"#150a1c",cl:"#7a3f74",cg:3.8,lash:1.25,shadow:"#8a3f9e",sa:.7,fl:2.1,fu:1.1,ll:"#5a2848",lw:4.4};
    eye(q,-26.4,0,22,16.4,-1,E);eye(q,16.6,-.4,24.4,17,1,E);
    q.br("-13 -11 1, -23 -16 3, -36 -18.4 2.4, -46 -14 .3","#1d1228");q.br("4 -15 1, 14 -23.4 3.2, 27 -26.6 2.4, 40 -20.4 .3","#1d1228");
    for(const a of[-40,0,40])q.at(-4.6,-27,1,a,()=>q.fill(S("0 1!, 2.5 -5, 0 -10.6!, -2.5 -5"),["#a35ee0","#5a2496"]));q.fill(O(-4.6,-24.6,1.8),"#d8f060");
    q.soft(S("-6 -57, -28 -40, -41 -10, -46 22, -52 0, -40 -50"),"#54204c",.42,2.6);
    /* hair: two black wings, two long falls */
    const L=S("0 -59!, -20 -48, -37 -28, -44 -2, -45 24, -49 52, -47 80, -55 108!, -66 90, -68 58, -63 28, -62 -4, -60 -34, -46 -62, -22 -78, 2 -80!"),R=S("-2 -59!, 18 -50, 35 -32, 43 -6, 46 20, 47 48, 54 76, 53 106!, 67 88, 69 58, 64 28, 62 -4, 60 -36, 46 -62, 22 -78, -2 -80!");
    for(const l of[L,R])q.form(l,H,3,{ink:LI,sw:9,sh:.45});
    q.clip(L,()=>{q.br("-20 -70 .4, -44 -50 4.4, -54 -22 4.6, -54 0 .4",HL,.65);q.br("-8 -64 .3, -34 -46 1.6, -49 -14 1.6, -53 22 1.4, -58 66 .3","#07040e",.8);q.br("-56 40 .4, -59 62 3, -57 84 .4",HL,.45)});
    q.clip(R,()=>{q.br("16 -70 .4, 41 -52 4.4, 52 -24 4.8, 54 0 .4",HL,.65);q.br("4 -64 .3, 30 -48 1.6, 48 -14 1.6, 53 22 1.4, 60 66 .3","#07040e",.8);q.br("58 40 .4, 61 62 3, 58 84 .4",HL,.45)});
    /* pins and tassels */
    for(const s of[-1,1]){wire(q,[[s*36,-56,3.2],[s*74,-62,2.2]],"#eab543",.9);bead(q,s*76,-62.4,5,["#e9d4ff","#9c6ce0","#4a2490"]);q.br([[s*76,-56,1.4],[s*76.6,-36,1.4]],"#c98a2c");bead(q,s*76.6,-45,3.2,VN,1.5);q.form(S([[s*76.6-2.6,-37],[s*76.6+2.6,-37],[s*77+4.8,-15],[s*77-4.8,-15]].map(p=>{p.c=true;return p})),VI,1.9,{ink:LI,sh:0});
      wire(q,[[s*49,24,.9],[s*49.4,34,.9]],"#eab543",.7);q.form(S([[s*49.5,33],[s*49.5+4,43],[s*49.5,51],[s*49.5-4,43]].map((p,i)=>{p.c=!i;return p})),VN,1.8,{ink:LI,sh:0});q.fill(O(s*49.5-1.3,42,1.1),"#fff")}
    /* the crown, and the heirloom that bends over it */
    const T=[[30,-72,11.4],[47,-82,10.8],[60,-95,10],[63,-110,9.2],[53,-121,8.4],[39,-124,7.4]];
    for(let i=0;i<T.length;i++){const[x,y,r]=T[i];q.form(O(x,y,r,r*.92),i%2?["#fffbdc","#f8cf6a","#b8782a"]:GD,2.5,{ink:LI,sh:.3,sw:4});q.fill(O(x-r*.3,y-r*.34,r*.24),"#fffef0")}
    for(const[x,y,a,z,c]of[[-39,-56,-34,.86,0],[37,-56,34,.86,0],[-21,-66,-16,1.06,1],[20,-66,16,1.06,1],[-1,-68,0,1.2,0]])q.at(x,y,z,a,()=>{q.form(S("-8 8!, -10 -8, 0 -31!, 10 -8, 8 8!"),c?["#fffbdc","#f8d070","#b8782a"]:GD,2.5,{ink:LI,sh:.24,sw:4});q.br("0 -25 .3, 0 -8 1.4, 0 5 .4","#8a5010",.7);q.br("-5.6 -8 .3, -3 -17 1.6, -.6 -24 .3","#fffef0",.85)});
    q.form(S("-52 -40!, -30 -57, 0 -64, 29 -57, 51 -40!, 49 -30!, 28 -46, 0 -53, -29 -46, -50 -30!"),GD,2.7,{ink:LI,sh:.24,sw:4},()=>q.br("-46 -40 .4, -26 -54 1.8, 2 -60.6 2, 20 -57 .4","#fffef0",.95));
    q.form(O(-.6,-57,6,6.8),RD,2.2,{ink:LI,sh:0});q.fill(O(-2.6,-60,1.8),"#fff");bead(q,-1,-84,3.4,VN,1.6);
    q.form(S("36 -131!, 24 -128, 14 -119, 9 -104!, 20 -111, 29 -114, 36 -117!"),RD,2.4,{ink:LI,sh:.2,sw:3});q.br("30 -127 .3, 21 -121 1.9, 15 -112 .3","#ffd0c0",.95);
  })}};

/* the Buddha: listens to the end of the sentence, and smiles before it */
PF.buddha={ring:"#c0892c",wash:"#fbe4a6",f(q){const g=q.g,K=["#fff6da","#fbe0a8","#dfa962"],H=["#6d7fb4","#333f70","#171d3c"],GD=["#fffad0","#f4c550","#aa6c20"],LI="#5a3416",RB=["#f7a258","#d2622c","#80301a"];
  /* light: a gold rim, a field of quiet green, and day behind the head */
  g.save();g.shadowColor="rgba(250,212,120,.95)";g.shadowBlur=26;q.fill(O(128,110,104),"#f8dc8c");g.restore();
  for(let i=0;i<28;i++)q.at(128,110,1,i/28*360,()=>q.form(S("-10.4 -92!, -9 -101, 0 -109!, 9 -101, 10.4 -92!"),["#fff3b8","#f0bf50","#c98a30"],1.9,{ink:"#8a5a1c",sh:0}));
  q.form(O(128,110,95),["#fff6c8","#f2c65a","#c98c32"],2.4,{ink:"#8a5a1c",sh:0});
  g.save();const M=g.createRadialGradient(128,112,20,128,110,88);M.addColorStop(0,"#fffef0");M.addColorStop(.62,"#fff2c0");M.addColorStop(.8,"#cfe6b8");M.addColorStop(1,"#7fbd9c");g.fillStyle=M;g.beginPath();g.arc(128,110,88,0,7);g.fill();g.restore();q.ink(O(128,110,88),1.8,"#5a7a4c");
  for(let i=0;i<36;i++){const a=i/36*6.283;q.br([[128+Math.cos(a)*62,110+Math.sin(a)*62,.3],[128+Math.cos(a)*84,110+Math.sin(a)*84,1.5]],"#fffdf0",.65)}
  /* a plain robe, mended in many places, over an under-robe */
  robe(q,["#fff0cc","#f0cf92","#b98a4c"],{},()=>folds(q,"#8a5a26","#fffbe6"));
  q.form(S("156 200!, 176 208, 206 217, 228 229, 240 244, 246 262!, 48 262!, 88 250, 126 232, 146 214"),RB,3,{},()=>{for(const d of["170 208 1.4, 148 236 2.4, 104 262 2.4","206 218 1.4, 190 242 2.4, 172 262 2.4","132 234 1.2, 152 248 2.4, 160 262 2.4","178 212 1.2, 202 228 2.4, 214 250 2.4, 216 262 2.4"])q.br(d,"#ffd88a",.95);q.br("190 214 .3, 174 238 3, 148 262 .6","#6e2210",.4)});
  q.form(S("98 198!, 128 230, 158 198!, 170 207!, 132 252!, 122 250!, 86 208!"),["#fff8e2","#f3dcae","#c29a5e"],2.5);
  q.paper(.32);neck(q,102,154,166,K,"#c4853c",LI);for(const y of[190,198,206])q.br([[108+(y-190)*.3,y-1,.3],[128,y+3.6,1.5],[148-(y-190)*.3,y-1,.3]],"#a8672c",.6);
  q.at(128,126,1.08,0,()=>{
    /* ears that have heard everything and kept it */
    for(const m of[0,1]){q.form(S("47 -16, 55 -21, 61 -8, 58 14, 58 34, 53 45, 47 39, 45 14",m),K,2.4,{ink:LI,sh:.22,sw:5});q.br("52 -13 .3, 56 -5 1.5, 52 12 .3","#b87a3c",.85,{flip:m});q.br("52.4 26 .3, 53 34 1.5, 51 39 .3","#b87a3c",.6,{flip:m})}
    const f=S("0 -62, 27 -59, 45 -43, 50 -16, 49 10, 43 33, 28 52, 11 61, 0 62.6, -11 61, -28 52, -43 33, -49 10, -50 -16, -45 -43, -27 -59");
    skin(q,f,K,{top:"-60 -70, 60 -70, 60 -16, 46 -24, 24 -39, 0 -43, -24 -39, -46 -24, -60 -16",sc:"#c98a44",side:"64 -40, 64 40, 14 80, 4 63, 32 44, 43 14, 45 -10",sd:"#dfa45c",blush:"#ea7a4a",ba:.3,at:[[-30,20,17],[29,20,17]],ink:LI},()=>{q.glow(-10,-26,24,"#fffdf0",.75,"screen",15);q.soft(S("-9 50.6, 0 49.6, 9 50.6, 0 54"),"#cf9048",.6,1.2)});
    nose(q,0,24,1.14,"#cf9048","#8a4e20",{sa:.6,sb:2,na:.7,hi:.75});
    mouth(q,0,41,31,{up:4.6,r:1,lip:["#c8644c","#e39a78"],h:3.9,line:"#7a2e1c"});q.br("-20 33 .2, -19.4 36.6 1.3, -16.6 38.6 .2","#a8602c",.65);q.br("17.8 32 .2, 19.8 35.4 1.4, 17.8 38.2 .2","#a8602c",.75);
    /* eyes lowered to whoever stands down there */
    for(const s of[-1,1]){const y=3.4;
      const lid=S([[s*10.6,y+.6],[s*17,y-6.4],[s*26,y-7.6],[s*35,y-3.6],[s*39.4,y+1.6],[s*32,y+3.2],[s*24,y+3.8],[s*16.4,y+3.2]].map((p,i)=>{p.c=!i||i===4;return p}));q.fill(lid,["#fff2cc","#f6d294"]);q.soft(S([[s*10,y-1],[s*18,y-9],[s*28,y-10],[s*39,y-3],[s*30,y-5.4],[s*19,y-5]]),"#c98a44",.5,1.4);
      const op=S([[s*11,y+.8],[s*17,y+3],[s*24.4,y+3.7],[s*32,y+3],[s*39,y+1.2],[s*32,y+7],[s*24,y+8.4],[s*16.6,y+6]].map((p,i)=>{p.c=!i||i===4;return p}));q.fill(op,["#e6d2b4","#fffaf0"]);q.clip(op,()=>{q.fill(O(s*24.6,y+3,6.8,7),["#2c1808","#6a4218","#b9823c"]);q.fill(O(s*24.6,y+2.6,3,3.4),"#140c08");q.fill(O(s*24.6-2.2,y+5.4,1.1),"#fff")});
      q.br([[s*9.6,y,.4],[s*16.6,y+2.8,2],[s*24.4,y+3.7,2.9],[s*32,y+2.9,3],[s*39,y+.9,2.2],[s*42.4,y-1.6,.3]],"#38200e");q.br([[s*12,y-4.4,.2],[s*19,y-9,1.2],[s*28,y-9.8,1.3],[s*38.6,y-4,.2]],"#a8682c",.8);q.br([[s*16,y+6.6,.2],[s*24,y+9,1.2],[s*32,y+7.6,.2]],"#a8682c",.7)}
    q.br("-8.6 -14 .4, -16 -20.6 2.2, -28 -23.6 2.9, -39.6 -19 2, -46.6 -10 .3","#4c3216");q.br("8.6 -14.4 .4, 16 -21.2 2.2, 28 -24.2 2.9, 39.6 -19.6 2, 46.6 -10 .3","#4c3216");
    q.glow(0,-27,10,"#fffef0",1,"screen");q.form(O(0,-27,3.4),["#ffffff","#fff4cc","#e0b050"],1.3,{ink:"#a8702c",sh:0});
    /* hair in small blue shells */
    const curl=(x,y,r)=>{q.fill(O(x,y,r),H,{ang:.9});q.br([[x+r*.5,y+r*.4,.3],[x-r*.3,y+r*.5,1],[x-r*.44,y-r*.3,1.3],[x+r*.3,y-r*.42,1],[x+r*.2,y+r*.06,.3]],"#aebbe6",.7);q.ink(O(x,y,r),1.1,"#10142c")};
    const top=S("-22 -70, -25 -86, -14 -100, 0 -104, 14 -100, 25 -86, 22 -70, 0 -62");q.form(top,H,3,{ink:"#10142c",sw:7});q.clip(top,()=>{for(const[y,n]of[[-98,3],[-89.6,5],[-81,5],[-72.6,5]])for(let i=0;i<n;i++)curl((i-(n-1)/2)*9.8,y+Math.abs(i-(n-1)/2)*1.6,5)});q.ink(top,2.8,"#10142c");
    const cap=S("0 -80, 26 -77, 46 -61, 56 -36, 55 -6!, 50 -10, 47 -26, 38 -40, 22 -48, 0 -51, -22 -48, -38 -40, -47 -26, -50 -10, -55 -6!, -56 -36, -46 -61, -26 -77");
    q.soft(S("-54 -8, -47 -30, -24 -46, 0 -49, 24 -46, 47 -30, 54 -8, 40 -30, 0 -42, -40 -30"),"#9a5c24",.5,2.4);q.form(cap,H,3,{ink:"#10142c",sw:7});
    q.clip(cap,()=>{for(const[R,Y,n]of[[70,-10,17],[60.4,-10,15],[51,-9,13]])for(let i=0;i<n;i++){const a=-3.1416+i/(n-1)*3.1416;curl(Math.cos(a)*R*.84,Y+Math.sin(a)*R*.92+3,5.1)}});q.ink(cap,2.6,"#10142c");
    q.form(O(0,-68,6,6.6),["#ffe0c0","#e8603c","#94241c"],2.2,{ink:LI,sh:0});q.fill(O(-2,-70.6,1.8),"#fff");
  })}};
}
/* ================================================================ small faces of the foes: one picture for everybody the road and the court send out.
   Shown no bigger than a stamp (target frame, lists), so each one is a head that fills the paper, few colours, thick contour, eyes first.
   Field: 128 x 128 with 0 0 in the middle, painted with the hand of 3p-faces.js. FF[id](k): k holds the short names below.
   NB.icons.get({glyph:"foe:"+id}) gives the picture; every type of NB.foes.types gets it as its icon at start, unless it brings one of its own. */
const FF={};let ffPaint=null;const hasFoe=k=>!!(FF[k]||FFKING[k]);
/* the kings of the road have a large face already: here it is closer */
const FFKING={answers:["goldfish",128,122,214],bull:["bull",128,128,214],brows:["brows",126,120,214],greenlion:["greenlion",128,122,214],hundredeyes:["hundredeyes",127,122,206],threekings:["azurelion",128,122,214],whiteelephant:["whiteelephant",128,122,214],goldroc:["goldenroc",128,122,210],twohorns:["silverhorn",128,122,214],goldhorn:["goldhorn",128,122,214],twosages:["monk",124,120,200],truesage:["monk",124,120,200],sixears:["macaque",128,120,204],scorpionlady:["scorpionlady",128,118,206]};
{
const{num,S,O,eye,shut,INK_}=PFK,cx=c=>"#"+hex(c).map(v=>(v+256).toString(16).slice(1)).join(""),c3=c=>Array.isArray(c)?c:[cx(lite(c,.5)),c,cx(dark(c,.5))],sk=c=>Array.isArray(c)?c:[cx(lite(c,.62)),c,cx(dark(c,.2))],GD=["#fff3b0","#f0b63e","#9a5a1a"],SV=["#ffffff","#c3d2e2","#66788f"],JD=["#d8fbe6","#52b88c","#1a6248"],RD=["#ff9c80","#d63a30","#7c161c"],HR=["#5c546c","#28222f","#100c14"],WH=["#ffffff","#f4efe4","#c2b7a4"];
const kit=q=>{const k={q,g:q.g,
  f:(s,c,w=3.6,o={},h)=>q.form(typeof s==="string"?S(s):s,c3(c),w,{sw:5,sh:.3,...o},h),
  m:(s,c,w=3.6,o={},h)=>{for(const m of[0,1])q.form(S(s,m),c3(c),w,{sw:5,sh:.3,...o},h&&(()=>h({flip:m})))},
  b:(d,c=INK_,a=1)=>q.br(d,c,a),bb:(d,c=INK_,a=1)=>{q.br(d,c,a);q.br(d,c,a,{flip:1})},
  o:(x,y,r,c,w=2.6,ry=r,o={})=>q.form(O(x,y,r,ry),c3(c),w,{sh:0,...o}),oo:(x,y,r,c,w=2.6,ry=r)=>{for(const s of[-1,1])q.form(O(s*x,y,r,ry),c3(c),w,{sh:0})},
  dot:(x,y,r=2,c="#fff")=>q.fill(O(x,y,r),c),
  e:(x,y,z,c,p={})=>{for(const s of[-1,1])eye(q,s*x+(p.dx||0),y,24*z,19*z,s,{tilt:4,lid:.24,iris:[cx(dark(c,.62)),c,cx(lite(c,.42))],r:.66,line:INK_,lw:4.8,crease:0,hi:1.6,fl:.7,fu:.35,shd:.32,ll:"#3a201c",...p})},
  /* round eyes that never blink, and slits with a fire behind them */
  r:(x,y,z,c,p={})=>{for(const s of p.s||[-1,1]){const X=s*x;q.form(O(X,y,z),["#ffffff","#fffaf0","#dccfc0"],3.2,{sh:0});if(c)q.fill(O(X+(p.lx||0),y+(p.ly||0),z*.72),[cx(dark(c,.35)),c,cx(lite(c,.5))]);q.fill(O(X+(p.lx||0),y+(p.ly||0),z*(c?.42:.5)),"#17101a");q.fill(O(X+(p.lx||0)-z*.24,y+(p.ly||0)-z*.28,z*.2),"#fff");if(p.lid){q.clip(O(X,y,z),()=>q.fill(S([[X-z*1.2,y-z*1.2],[X+z*1.2,y-z*1.2],[X+z*1.2,y-z+z*2*p.lid+(p.t||0)*s*-1],[X-z*1.2,y-z+z*2*p.lid+(p.t||0)*s]].map(v=>{v.c=true;return v})),p.lc||"#7a4a3c"));q.br([[X-z,y-z+z*2*p.lid+(p.t||0)*s,2.6],[X+z,y-z+z*2*p.lid-(p.t||0)*s,2.6]])}}},
  h:(x,y,w,h,c,t=.25)=>{for(const s of[-1,1]){const e=S([[s*x-s*w/2,y+h*t],[s*x,y-h/2],[s*x+s*w/2,y-h*t*2],[s*x+s*w*.2,y+h/2]]);q.glow(s*x,y,w,c,.9,"screen");q.fill(O(s*x,y,w*.72,h*.95,s*-.2),"#1a1016");q.fill(e,["#fffbe0",c]);q.glow(s*x-1,y-1,w*.4,"#ffffff",.9,"screen")}},
  sh:(x,y,w,c)=>{for(const s of[-1,1]){shut(q,s*x,y,w,s,c||"#2a1614")}},
  /* a flat shadow under hats and hair */
  so:(s,c,a=.5,b=3)=>q.soft(S(s),c,a,b),gl:(x,y,r,c,a,m,ry)=>q.glow(x,y,r,c,a,m||"multiply",ry)};
  /* a head with a face. K skin, o.f outline, o.top shade under the hair */
  k.head=(K,o={})=>{const f=S(o.f||"0 -40, 22 -37, 34 -22, 36 -2, 32 17, 20 33, 0 43, -20 33, -32 17, -36 -2, -34 -22, -22 -37"),C=sk(K);q.fill(f,C,{ang:1.35});q.clip(f,()=>{q.soft(S(o.top||"-50 -50, 50 -50, 48 -8, 34 -14, 18 -24, 0 -27, -18 -24, -34 -14, -48 -8"),o.sc||cx(dark(C[2],.18)),.5,2.4);q.soft(S("50 -40, 50 30, 6 58, 2 43, 22 30, 31 10, 33 -12"),C[2],.55,4);if(o.bl!==0)for(const s of[-1,1])q.glow(s*20,14,12,o.blush||"#ee6a58",o.bl||.45)});q.ink(f,3.4,o.ink||"#3a1a18")};
  k.no=(c="#8a4438",y=13)=>q.br([[-3.4,y,.3],[0,y+2,2.2],[3.4,y,.3]],c);
  k.lips=(c,o={})=>{const w=o.w||9,y=o.y||25,u=o.u??1.4,L=c3(c);q.fill(S([[-w,y-u],[-w*.4,y-4],[0,y-2.4],[w*.4,y-4],[w,y-u-(o.r||0)],[w*.4,y+4.6],[-w*.4,y+4.6]].map((p,i)=>{p.c=!i||i===4;return p})),[L[1],L[1]]);q.br([[-w,y-u,.4],[0,y+.6,1.8],[w,y-u-(o.r||0),.4]],L[2])};
  /* a lady: hair C.h, dress C.d, collar C.c, eyes C.i, lips C.l, shade on the lids C.s, mark on the forehead C.m */
  k.lady=(C,top,back)=>{const H=c3(C.h||HR);if(back)back();q.form(S("0 -48, 26 -43, 41 -20, 43 8, 38 34, 26 50, -26 50, -38 34, -43 8, -41 -20, -26 -43"),H,3.6,{sw:5});k.f("-58 66!, -48 50, -26 41, 0 47, 26 41, 48 50, 58 66!",C.d);k.f("-22 36!, 0 46, 22 36!, 30 46, 8 66!, -8 66!, -30 46",C.c||WH,3);
    k.head(C.k||"#fbdcc4",{f:"0 -38, 20 -35, 31 -21, 33 -3, 29 14, 18 29, 0 41, -18 29, -29 14, -33 -3, -31 -21, -20 -35",top:"-50 -50, 50 -50, 48 0, 32 -4, 24 -20, 0 -30, -24 -20, -32 -4, -48 0",blush:C.b});
    if(C.s)for(const s of[-1,1])q.soft(S([[s*7,-1],[s*13,-11],[s*25,-12],[s*32,-8],[s*27,-2]]),C.s,.75,1.4);
    if(C.shut)k.sh(16,1,18,"#1c1018");else k.e(15.6,1,.86,C.i||"#8a4a2a",{tilt:5,lid:.3,fl:1.6,fu:.8,line:"#160e16",...(C.e||{})});
    const y=C.by||0;k.bb("7 "+(-13+y)+" 1.4, 16 "+(-18.6+y*.4)+" 3.2, 29 -15 .4","#1f151c");k.no("#a0584c",14);k.lips(C.l||"#d03a4e",{r:C.r??1,w:C.w||8});if(C.m){for(const a of[-42,0,42])q.at(0,-23,1,a,()=>q.fill(S("0 1!, 3 -5, 0 -10!, -3 -5"),C.m))}
    k.m("-1 -39!, 15 -33, 27 -18, 32 2, 36 24!, 43 4, 42 -20, 27 -43, -1 -50!",H,3.4,{sw:5},p=>q.br("9 -44 .4, 30 -32 3.4, 38 -8 .4",cx(lite(H[0],.35)),.7,p));if(top)top()};
  /* a monkey for every purse: fur F, face K, ears E */
  k.ape=(F,K,E,C={})=>{F=c3(F);for(const s of[-1,1]){k.o(s*43,-2,14,F,3.6,15);q.fill(O(s*43.6,-1,8.4,9.4),c3(E||"#f0a88c"))}
    k.f("0 -46, 24 -42, 40 -24, 42 0, 38 24, 24 42, 0 48, -24 42, -38 24, -42 0, -40 -24, -24 -42",F,3.8,{sw:7,sh:.36});const f=S("0 -16!, 8 -26, 22 -27, 32 -14, 29 4, 28 20, 17 36, 0 40, -17 36, -28 20, -29 4, -32 -14, -22 -27, -8 -26");q.fill(f,sk(K));q.clip(f,()=>{k.so("-44 -40, 44 -40, 38 -15, 18 -21, 0 -9, -18 -21, -38 -15",F[2],.5,2.4);k.gl(0,24,22,"#ffffff",.8,"screen",15)});q.ink(f,2.4,F[2]);
    if(C.e!==0)k.e(14.6,0,.88,C.i||"#7a4a24",{tilt:C.t??2,lid:C.lid??.12,...(C.p||{})});k.b("-4 13 .3, -1.8 15.4 2.4, 0 14.6 .3",F[2]);k.b("4 13 .3, 1.8 15.4 2.4, 0 14.6 .3",F[2]);if(C.brow!==0){const y=C.brow||0;k.bb("5 "+(-10+y)+" 2, 14 "+(-17.6+y*.3)+" 5, 27 "+(-14-y*.2)+" .6",cx(dark(F[2],.2)))}
    if(C.mouth!==0)k.b(C.mouth||"-13 24 .4, -5 29 2.2, 5 28.6 2.4, 14 22 .5","#5a2418")};
  /* a small blue devil with ears like sails */
  k.imp=(F,N,C={})=>{F=c3(F);k.m("30 -8!, 44 -22, 62 -28!, 60 -10, 50 6, 34 12!",F,3.6);k.m("38 -6, 48 -15, 55 -19!, 53 -9, 46 2, 38 5","#f2a8a8",0,{sh:0});k.f("0 -36, 24 -32, 37 -12, 37 10, 28 30, 0 42, -28 30, -37 10, -37 -12, -24 -32",F,3.8,{sw:7,sh:.34});k.gl(-12,-8,16,"#ffffff",.5,"screen");
    k.r(15,-1,11.5,C.i||null,{lx:C.lx??2,ly:C.ly??1.4,lid:C.lid??.2,t:C.t??-3,lc:F[1]});k.o(1,17,C.n||9.6,N||"#e8483a",3,C.n?C.n*.9:8.6);k.dot(-2,13.4,2.6,"#ffd8c8")};
  return k};

/* ---- the river ---- */
FF.carpguard=k=>{const O_="#ee6a34";k.f("-7 -40!, -11 -58, -3 -52, 2 -64, 7 -52, 14 -56, 9 -40!","#d23a34");k.m("34 4!, 52 -8, 62 -2, 56 10, 62 22, 48 26, 34 20!",O_,3.6,{},p=>k.q.br("40 12 .4, 54 4 2","#8a2a14",.7,p));k.f("0 -46, 28 -40, 44 -18, 46 8, 36 34, 14 48, -14 48, -36 34, -46 8, -44 -18, -28 -40",["#ffffff","#fdf1dc","#d8bd9c"],4,{sw:8},()=>{k.f("-50 -50!, -8 -50, 6 -36, -4 -24, -22 -26, -30 -8, -52 -4!",O_,0,{sh:0});k.f("18 -44, 44 -38, 50 -14, 38 -10, 28 -24, 16 -30",O_,0,{sh:0});for(const[x,y]of[[-28,30],[-18,37],[26,32],[34,22],[-36,20]])k.b([[x-5,y,.4],[x,y+4,1.8],[x+5,y,.4]],"#cfa27c",.8)});k.f("-34 -34!, 0 -46, 34 -34!, 32 -26!, 0 -37, -32 -26!",GD,2.6);
  k.r(25,-8,12.6,"#f0b63e",{lx:-1,ly:1,lid:.24,t:-3,lc:O_});k.b("-18 24 5, -32 26 4, -44 38 3, -52 34 .6",INK_);k.b("18 24 5, 32 26 4, 44 38 3, 52 34 .6",INK_);k.b("-18 24 2.6, -32 26 2, -44 38 1.2","#ffb07c");k.b("18 24 2.6, 32 26 2, 44 38 1.2","#ffb07c");k.o(0,24,15,"#f28a74",3.6,13);k.o(0,25,8.4,["#5a1c1c","#7c2a28"],2.4,6.8)};
FF.prawnspear=k=>{const C="#ec7452";for(const s of[-1,1])k.b([[s*8,-22,4.6],[s*30,-46,4],[s*54,-50,3],[s*62,-30,.8]],INK_),k.b([[s*8,-22,2.4],[s*30,-46,1.8],[s*54,-50,1.2]],"#f49a7a");k.f("0 -34, 22 -26, 30 -4, 26 18, 14 38, 4 62!, -4 62!, -14 38, -26 18, -30 -4, -22 -26",C,4,{sw:7},()=>{for(const y of[24,36,48])k.b([[-24,y-5,.6],[0,y+3,2.4],[24,y-5,.6]],"#8a2a1c",.75);k.b("-15 -6 .6, -17 12 4, -10 30 .6","#ffc4a4",.8)});
  k.f("-26 -20!, -24 -40, 0 -50, 24 -40, 26 -20!, 0 -30",["#6a82b4","#2c3c6c","#141c38"]);k.f("-28 -24!, 0 -34, 28 -24!, 28 -16!, 0 -25, -28 -16!",GD,2.8);k.o(0,-52,5,RD);k.b("-7 16 2.4, -14 30 2, -30 40 .6",INK_);k.b("7 16 2.4, 14 30 2, 30 40 .6",INK_);
  k.oo(25,-6,15,C,3.6);k.r(25,-6,11,"#2fb0a0",{lx:-1,ly:1,lid:.16,t:3,lc:"#c24a30"});k.b("-9 18 .4, 0 14 2.6, 9 18 .4","#6a1c14")};
FF.clam=k=>{const V=["#cdbcf0","#8a72c4","#43306c"];k.f("-58 -8!, -52 -36, -28 -52, 0 -56, 28 -52, 52 -36, 58 -8!, 40 -14, 24 -8, 0 -14, -24 -8, -40 -14",V,4,{sw:7},()=>{for(const x of[-40,-20,0,20,40])k.b([[x*.3,-54,.8],[x*1.1,-12,2.4]],"#43306c",.6);k.b("-42 -30 .5, -20 -44 3.4, 4 -48 .5","#f2eaff",.8)});
  k.f("-56 -6!, -36 -12, 0 -10, 36 -12, 56 -6!, 50 22, 26 36, 0 40, -26 36, -50 22",["#4a3672","#6a4e98","#2c1c4c"],3.6);k.r(20,8,12.4,null,{lx:0,ly:2,lid:.3,t:-4,lc:"#8a72c4"});k.gl(0,-6,16,"#fff2b0",.9,"screen");k.o(0,-8,8.4,["#ffffff","#fff0c4","#d8a860"]);k.dot(-3,-11,2.4);
  k.f("-58 6!, -42 26, -24 20, -8 30, 8 30, 24 20, 42 26, 58 6!, 54 38, 28 56, 0 60, -28 56, -54 38",V,4,{sw:7},()=>{for(const x of[-32,-12,12,32])k.b([[x*1.1,28,2],[x*.7,56,.8]],"#43306c",.6)});k.bb("47 25 5, 38 28 5","#f29aa4")};
FF.matron=k=>{const C="#b7a63c";for(let i=0;i<7;i++){const a=(-72+i*24)/57.3,x=Math.sin(a),y=-Math.cos(a);k.b([[x*26,y*26-4,8],[x*56,y*54-4,3.4]],INK_);k.b([[x*26,y*26-4,5],[x*56,y*54-4,1.4]],i%2?"#c8362c":"#7a8630");k.o(x*56,y*54-4,4.6,WH,2.2)}
  k.f("0 -34, 26 -28, 40 -8, 42 14, 32 36, 10 46, -10 46, -32 36, -42 14, -40 -8, -26 -28",C,4,{sw:8,sh:.36},()=>{for(const[x,y,r]of[[-26,30,5],[28,26,5.4],[20,38,3.6],[-34,14,4],[8,-26,4.6],[-12,-24,3.6]])k.dot(x,y,r,"rgba(82,84,24,.5)");k.gl(-14,-8,16,"#fffbd0",.7,"screen")});
  k.r(19,0,12.6,"#ee7a28",{ly:1,lid:.34,t:4,lc:"#e88a7c"});k.bb("8 -15 2, 20 -18 4.4, 34 -14 .6","#4a4a14");k.oo(26,20,7,"#ee9a6a",0,5);k.lips("#cc2c38",{w:16,y:27,u:4});k.b("-40 16 1, -44 30 3, -40 42 .6",INK_);k.oo(44,24,4.6,JD,2.4)};
/* ---- the Flaming Mountains ---- */
FF.emberape=k=>{k.ape("#6d6272","#ef8a52","#e8784a",{e:0,brow:0,mouth:0});k.f("-41 -24!, -20 -37, 0 -40, 20 -37, 41 -24!, 38 -12!, 18 -24, 0 -27, -18 -24, -38 -12!",RD,3,{},()=>k.b("-34 -24 .4, -10 -36 2.4, 16 -34 .4","#ffc4a4",.9));k.f("38 -22!, 56 -30, 60 -20, 48 -14, 58 -4, 44 -4, 36 -14!",RD,2.8);k.gl(0,2,30,"#ffb03c",.35,"screen");k.h(14.6,1,22,12,"#ffa020");k.bb("4 -4 3, 14 -12 6.4, 28 -14 1","#2a1a20");
  k.f("-17 24!, -8 20, 0 22, 8 20, 17 24!, 12 34, -12 34",["#5a1410","#8a2a1c"],2.6,{sh:0});for(const s of[-1,1])k.f(S([[s*13,23],[s*8,22],[s*10,31]].map(p=>{p.c=true;return p})),WH,1.6,{sh:0});k.gl(0,-52,16,"#ff8020",.5);k.q.at(0,-46,.5,0,()=>k.f("0 -34!, 14 -14, 12 6, 0 14, -12 6, -14 -14",["#fff6b0","#ff9a2c","#d8401c"],5,{sh:0}))};
FF.firecrow=k=>{const C=["#7484a8","#2c3450","#12162a"];k.m("8 -34!, 20 -50, 34 -58!, 32 -40, 42 -44!, 36 -26!",C,3.4);k.f("0 -42, 26 -34, 40 -12, 42 14, 34 36, 40 58!, 14 50, 0 60!, -14 50, -40 58!, -34 36, -42 14, -40 -12, -26 -34",C,4,{sw:8},()=>{k.b("-30 -10 .6, -32 14 4, -24 36 .6","#a8b8dc",.7);k.b("28 20 .4, 26 36 2.4, 18 46 .4","#0c1020",.8)});k.f("-13 -38!, -12 -52, 0 -62, 12 -52, 13 -38!",["#8fa0c8","#4a5c8c","#1c2444"],3);k.f("-17 -40!, 17 -40!, 17 -33!, -17 -33!",GD,2.4,{sh:0});
  k.gl(0,-2,34,"#ff9020",.4,"screen");k.h(19,-6,24,14,"#ff9a20");k.bb("5 -13 3, 20 -21 5, 34 -20 .8","#0e1020");k.f("0 -4!, 13 6, 11 22, 0 48!, -11 22, -13 6",["#ffd070","#f0861e","#9a3c10"],3.6,{},()=>k.b("-5 6 .4, -5 22 3, -1 38 .4","#fff2b8",.9));k.b("-10 20 .4, 0 25 2.4, 10 20 .4","#7a2c0c")};
FF.furnace=k=>{const C=["#e0987c","#a65c46","#532619"];k.o(0,-54,7,JD,3);k.f("-46 -10!, -40 -34, -18 -48, 18 -48, 40 -34, 46 -10!",C,4,{sw:7});for(const x of[-24,0,24])k.o(x,-32+Math.abs(x)*.14,6,["#fff2a0","#ff7a20","#c8301a"],2.6);k.f("-50 -8!, 50 -8!, 54 24, 40 50, 0 58, -40 50, -54 24",C,4,{sw:8});k.f("-54 -15!, 54 -15!, 55 -4!, -55 -4!",JD,3.4,{sh:0,ang:1.57});
  k.gl(0,18,42,"#ff8a20",.4,"screen");for(const s of[-1,1])k.f(S([[s*10,8],[s*40,0],[s*38,14],[s*14,18]].map(p=>{p.c=true;return p})),["#fffbc0","#ffa428","#e8501c"],3.2,{sh:0});k.f("-34 27!, 34 27!, 29 46!, -29 46!",["#ffe070","#ff8a20","#c83a14"],3.4,{sh:0});for(const x of[-20,-7,7,20])k.b([[x,27,3.6],[x*.9,46,3.6]],"#3a1610")};
const fox=(k,C,o={})=>{k.m("16 -28!, 24 -50, 38 -62!, 46 -36, 40 -14!",C,3.8,{},p=>k.q.fill(S("25 -30!, 30 -44, 37 -52!, 40 -34, 36 -22!",p.flip),"#4a2430"));k.f("0 -38, 24 -33, 42 -14, 46 8!, 30 22, 12 40, 0 46, -12 40, -30 22, -46 8!, -42 -14, -24 -33",C,4,{sw:7},()=>{k.f("0 4!, 20 8, 48 4!, 34 26, 12 44, 0 50, -12 44, -34 26, -48 4!, -20 8",WH,0,{sh:0});k.gl(-14,-22,16,"#ffffff",.4,"screen")});
  if(o.shut)k.sh(19,0,20,"#1c1018");else k.e(19,0,.94,o.i||"#3a7ae0",{tilt:7,lid:.34,fl:1.5,fu:.8});k.bb("8 -13 1.4, 18 -20 3.4, 32 -20 .4","#3a1a18");k.f("-6 27!, 0 25, 6 27!, 0 34!",["#5a4650","#241820","#120c10"],2,{sh:0});k.b("-11 36 .4, -4 39 2, 0 34 1.4, 4 39 2, 11 35 .4","#4a2024");k.oo(27,14,6,"#ee7a6a",0,4);if(o.m)for(const a of[-42,0,42])k.q.at(0,-20,1.1,a,()=>k.q.fill(S("0 1!, 3 -5, 0 -11!, -3 -5"),o.m))};
const bun=(k,c)=>{k.f("-15 -34, -18 -48, -8 -61, 8 -61, 18 -48, 15 -34",HR,3.6);k.b("-9 -46 .4, -2 -55 3.2, 8 -53 .4","#9a92b0",.8);if(c){k.b("-36 -51 5, 36 -45 5",INK_);k.b("-36 -51 2.4, 36 -45 2.4","#eab543");k.o(-38,-51,5.4,c);k.o(38,-45,5.4,c)}};
FF.vixen=k=>{bun(k,RD);fox(k,"#ec7a40",{i:"#4a7af0",m:"#5a3ac8"});k.f("-34 66!, -26 48, 0 54, 26 48, 34 66!","#6a50a8")};
FF.foxlady=k=>{for(const s of[-1,1])k.q.at(s*38,14,1,s*52,()=>k.f("0 20!, 15 0, 13 -26, 0 -44!, -13 -26, -15 0","#ee7c3c",3.6,{},()=>k.f("-16 -22!, -6 -27, 0 -20, 6 -27, 16 -22!, 14 -48!, -14 -48!",WH,0,{sh:0})));bun(k,"#e8619a");fox(k,"#f08444",{shut:1,m:"#d8346a"});k.f("-36 66!, -28 48, 0 55, 28 48, 36 66!","#ec6a9e");k.q.at(28,-34,.8,0,()=>{for(let i=0;i<5;i++)k.q.at(0,0,1,i*72,()=>k.f("0 0!, 8 -8, 0 -16, -8 -8","#f9a4c0",2.6,{sh:0}));k.o(0,0,4,GD,1.6)})};
FF.foxfire=k=>{k.gl(0,0,60,"#3a5af0",.5);k.f("4 -64!, 14 -38, 36 -28, 44 2, 38 34, 16 56, -14 58, -38 36, -46 4, -34 -20, -26 -44!, -14 -28, -4 -38",["#b8dcff","#3a62ee","#1a2690"],3.8,{sw:9,sh:.2},()=>k.f("2 -36!, 12 -14, 26 0, 24 26, 0 46, -24 26, -28 2, -14 -10",["#ffffff","#a8dcff","#5a90f8"],0,{sh:0}));
  k.q.at(0,10,.72,0,()=>{k.m("12 -26!, 20 -46, 34 -54!, 40 -28, 34 -12!",WH,4.4);k.f("0 -32, 24 -27, 40 -8!, 26 18, 8 36, 0 40, -8 36, -26 18, -40 -8!, -24 -27",WH,4.6,{sw:7});for(const s of[-1,1])k.q.fill(S([[s*8,0],[s*20,-10],[s*31,-9],[s*20,3]].map((p,i)=>{p.c=!i||i===2;return p})),"#17101a");k.oo(17,-3,3.4,"#ff6a4a",0);k.bb("28 8 .4, 20 12 4, 12 10 .4","#d8483c",.9);k.b("-5 24 .5, 0 28 4.4, 5 24 .5")})};
/* ---- the lesser temple ---- */
FF.arhat=k=>{const C=["#fff0a8","#eba63a","#9a5418"];for(const[x,a]of[[-24,-14],[-9,-5],[9,5],[24,14]])k.q.at(x*.8,-36,1,a,()=>{k.b("0 0 5, 0 -24 5",INK_);k.b("0 0 2.6, 0 -24 2.6","#c8483a");k.dot(0,-25,3.4,"#ffd860")});k.m("33 -10, 44 -18, 50 -4, 46 24, 42 38, 36 30, 34 10",C);k.head(C,{f:"0 -44, 24 -40, 37 -23, 38 -2, 35 18, 24 36, 0 44, -24 36, -35 18, -38 -2, -37 -23, -24 -40",top:"-50 -20, 50 -20, 40 -6, 14 -10, 0 -4, -14 -10, -40 -6",sc:"#b0641c",ink:"#4a2408",blush:"#e8602c"});k.gl(-13,-28,15,"#ffffff",.9,"screen");k.sh(17,2,21,"#3a1a08");k.f("-39 -14!, -18 -25, 0 -13, 18 -25, 39 -14!, 20 -13, 0 -3, -20 -13","#b8382c",2.6,{sh:0});
  k.f("-9 14, -5 4, 5 4, 9 14, 0 19",C,2.4,{ink:"#4a2408",sh:.2});k.f("-19 23!, 0 27, 19 21!, 12 35, -10 36",["#6a1c10","#a83c24"],2.6,{sh:0});k.b("-14 27 4, 0 30 4, 14 25.6 4","#fffaf0")};
FF.drummonk=k=>{k.oo(38,-4,8,"#f0c8a0",3.4,11);k.head("#fbe2c8",{f:"0 -52, 26 -46, 39 -26, 40 -4, 34 16, 20 28, 0 32, -20 28, -34 16, -40 -4, -39 -26, -26 -46",top:"-50 -60, 50 -60, 46 -30, 24 -40, 0 -42, -24 -40, -46 -30",sc:"#b8a8b4",bl:.7});for(const[x,y]of[[-9,-40],[0,-42],[9,-40],[-9,-31],[0,-33],[9,-31]])k.dot(x,y,2.6,"#6a4a4a");k.sh(17,-9,20);k.bb("7 -20 2, 18 -26 4.6, 30 -21 .6","#2a1a1a");k.o(0,6,4,["#8a3a30","#5a1c18"],1.6);
  k.f("-42 32!, 42 32!, 46 66!, -46 66!",RD,4);k.o(0,35,43,GD,3.6,20);k.o(0,34,36,["#fffaf0","#f8ecd0","#e0c8a0"],2.4,15.4);for(const a of[0,120,240])k.q.at(0,34,.8,a,()=>k.f("0 -1!, 8 -8, 0 -16!, -8 -8","#d63a30",0,{sh:0}));for(const s of[-1,1]){k.b([[s*52,10,7],[s*24,26,6]],INK_);k.b([[s*52,10,4],[s*24,26,3]],"#d8a868");k.o(s*22,27,6.4,RD,2.6)}};
FF.cymgiant=k=>{const C=["#ffe094","#e89c34","#8c4c16"];for(const s of[-1,1]){k.b([[s*52,40,9],[s*60,66,9]],INK_);k.o(s*50,38,21,["#fff6b8","#f6c23c","#a8641c"],3.8,23);k.o(s*50,38,13,["#fffbe0","#ffdc70","#d8962c"],1.8,15);k.o(s*50,38,6,RD,2.4)}k.f("-10 -44, -12 -56, 0 -63, 12 -56, 10 -44",HR,3.4);k.f("-32 -34!, -26 -48, 0 -53, 26 -48, 32 -34!, 0 -42",RD,3.4);k.m("36 -10, 47 -16, 52 0, 46 20, 38 16",C);k.head(C,{f:"0 -42, 26 -38, 40 -20, 42 4, 40 28, 26 44, 0 50, -26 44, -40 28, -42 4, -40 -20, -26 -38",top:"-50 -50, 50 -50, 44 -8, 20 -16, 0 -8, -20 -16, -44 -8",sc:"#9a5414",ink:"#4a2408",blush:"#e8602c"});k.f("-40 -28!, 0 -42, 40 -28!, 40 -19!, 0 -32, -40 -19!",GD,2.8);k.o(0,-37,6,RD);
  k.e(18,2,1,"#e0342a",{tilt:5,lid:.36});k.f("-3 2!, -14 -14, -32 -20, -44 -12!, -28 -8, -14 2, -5 8!",HR,2.4,{sh:0});k.f("3 2!, 14 -14, 32 -20, 44 -12!, 28 -8, 14 2, 5 8!",HR,2.4,{sh:0});k.f("-11 18, -6 8, 6 8, 11 18, 0 23",C,2.4,{sh:.2,ink:"#4a2408"});k.f("-24 30!, 0 25, 24 30!, 18 42, -18 42",["#4a120c","#8a2a1c"],3,{sh:0});for(const s of[-1,1])k.f(S([[s*20,40],[s*11,40],[s*17,22]].map(p=>{p.c=true;return p})),WH,2.4,{sh:0})};
FF.apsara=k=>k.lady({k:"#fff0dc",d:"#2f8a9c",c:"#f4c49a",shut:1,l:"#d8483c",b:"#f08a5a",m:"#e87a2c",r:.4},()=>{k.b("20 -30 .4, 25 -18 1.8, 21 -8 1.6, 28 4 .3","#b08a6a",.9);k.b("25 -18 .4, 31 -14 1.4","#b08a6a",.9);for(const[a,z]of[[-50,.8],[50,.8],[-25,1],[25,1],[0,1.2]])k.q.at(a*.5,-42,z,a*.8,()=>k.f("0 6!, 9 -6, 0 -21!, -9 -6",["#ffd890","#ee7e2c","#a03c14"],3,{sh:.2}));k.f("-29 -34!, 0 -46, 29 -34!, 28 -27!, 0 -38, -28 -27!",GD,2.8);k.o(0,-41,5,JD,2.2)},()=>{k.b("-60 50 7, -64 0 8, -40 -52 7, 0 -64 7, 40 -52 7, 64 0 8, 60 50 7",INK_);k.b("-60 50 3, -64 0 4, -40 -52 4, 0 -64 4","#5ac0b0");k.b("0 -64 4, 40 -52 4, 64 0 4, 60 50 3","#ee9ab4")});
FF.idol=k=>{const C=["#ffeab0","#dc9a40","#8a4c1c"];k.o(0,-6,56,RD,3.8);k.o(0,-6,47,GD,2.4);k.m("33 -12, 43 -16, 48 0, 45 26, 40 38, 35 30, 33 10",C);k.head(C,{f:"0 -40, 24 -36, 36 -20, 37 0, 33 20, 22 36, 0 44, -22 36, -33 20, -37 0, -36 -20, -24 -36",sc:"#8a4c1c",ink:"#4a2408",blush:"#d8602c"});k.sh(16.6,4,20,"#4a2408");k.bb("6 -9 .8, 17 -16 3, 31 -10 .5","#5a3010");k.no("#8a4c1c",16);k.b("-14 25 .5, 0 31 2.6, 14 25 .5","#6a2c10");
  k.f("-18 -36, -18 -52, 0 -60, 18 -52, 18 -36",["#8ab4e0","#3f6aa8","#1c305c"],3.4);k.f("0 -46, 26 -42, 40 -20, 38 -6!, 28 -22, 0 -32, -28 -22, -38 -6!, -40 -20, -26 -42",["#8ab4e0","#3f6aa8","#1c305c"],3.6,{},()=>{for(let i=-3;i<4;i++)k.o(i*11,-34+Math.abs(i)*3.4,4.6,["#9cc4ec","#4a78b8"],1.4)});k.f("8 -28!, 14 -16, 9 -6, 18 6, 14 22, 20 34!, 9 22, 12 8, 4 -4, 8 -16",["#1c1016","#2c1a20"],1.6,{sh:0})};
/* ---- the Black Rooster kingdom ---- */
FF.roosterguard=k=>{const C=["#fff2b8","#f6c04a","#b06c1c"];k.f("-20 -28!, -30 -46, -18 -48, -14 -62, -2 -52, 8 -66, 14 -50, 26 -54, 22 -38, 30 -28!",RD,3.8,{sw:6},()=>k.b("-18 -40 .4, -6 -46 3, 12 -46 .4","#ffd0b8",.8));k.f("0 -36, 24 -30, 36 -10, 38 14, 48 40!, 32 38, 26 56!, 10 46, 0 60!, -10 46, -26 56!, -32 38, -48 40!, -38 14, -36 -10, -24 -30",C,4,{sw:8},()=>{k.b("-28 -4 .5, -30 16 4, -34 32 .5","#fffbe0",.9);for(const x of[-18,0,18])k.b([[x,40,.5],[x*1.1,50,2.4]],"#b06c1c",.8)});
  k.oo(19,-4,14,"#e8563c",0,12);k.r(19,-5,10.4,"#e87a20",{lx:-1,lid:.3,t:-5,lc:"#e8563c"});k.bb("6 -13 2.4, 20 -20 4.6, 34 -18 .6","#6a3410");k.m("2 26!, 12 28, 13 42, 5 48, 1 38",RD,3);k.f("0 -2!, 13 8, 10 20, 0 32!, -10 20, -13 8",["#ffd484","#e88a24","#8c4410"],3.6,{},()=>k.b("-5 7 .4, -5 15 3, -1 25 .4","#fff6cc",.9));k.b("-9 16 .4, 0 20 2.4, 9 16 .4","#6a300c")};
FF.umbrella=k=>{bun(k);k.f("0 -40, 26 -35, 40 -16, 41 10, 32 30, 0 40, -32 30, -41 10, -40 -16, -26 -35",HR,3.6);k.f("-54 66!, -44 48, -20 40, 0 46, 20 40, 44 48, 54 66!","#96608c");k.f("-20 36!, 0 46, 20 36!, 26 46, 6 66!, -6 66!, -26 46","#d8c070",3);k.head("#fff0e2",{bl:.8,blush:"#f07870"});k.sh(16,2,20);k.bb("6 -12 1.6, 16 -17 3.4, 28 -12 .5","#1f151c");k.no("#a0584c",14);k.lips("#d03a3e",{w:7});k.m("-1 -40!, 16 -33, 28 -18, 33 0, 36 18!, 43 0, 40 -22, 26 -42, -1 -47!",HR,3.2);
  k.f("-64 -18!, -52 -42, -26 -58, 0 -64, 26 -58, 52 -42, 64 -18!, 46 -25, 32 -20, 16 -27, 0 -21, -16 -27, -32 -20, -46 -25",RD,4,{sw:7},()=>{for(const x of[-46,-30,-15,0,15,30,46])k.b([[x*.1,-63,.8],[x,-22,2.2]],"#7c161c",.75);k.b("-48 -34 .5, -28 -50 3.6, -6 -58 .5","#ffc8b0",.8)})};
FF.gatelion=k=>{const C=["#e2ece8","#93a8a8","#42565c"];k.m("40 20!, 50 24, 54 46, 48 62!, 42 60, 44 40",RD,3);for(const[x,y,r]of[[0,-46,15],[22,-42,14],[40,-28,14],[49,-8,13],[48,13,12],[40,30,12]])for(const s of x?[-1,1]:[1]){k.o(s*x,y,r,C,3.6);k.b([[s*x+r*.4,y+r*.5,.4],[s*x-r*.5,y+r*.2,2],[s*x,y-r*.5,2],[s*x+r*.3,y,.4]],"#42565c",.8)}
  k.f("0 -34, 26 -30, 38 -12, 38 10, 34 34, 20 46, -20 46, -34 34, -38 10, -38 -12, -26 -30",C,4,{sw:8});k.gl(-12,-16,16,"#ffffff",.5,"screen");k.h(18,-2,24,15,"#3ae878");k.f("-2 -2!, -14 -18, -34 -18!, -32 -10, -16 -6!",C,3,{sh:.3});k.f("2 -2!, 14 -18, 34 -18!, 32 -10, 16 -6!",C,3,{sh:.3});k.f("-14 14, -8 5, 8 5, 14 14, 6 20, -6 20",C,3.2);k.b("-8 14 1, -5 16 2.6, -3 14 .6");k.b("8 14 1, 5 16 2.6, 3 14 .6");k.f("-28 24!, 0 20, 28 24!, 24 40, -24 40",["#1c2a2c","#3a4c4e"],3.2,{sh:0});k.b("-20 26.6 6, 0 24 6, 20 26.6 6","#eef4ee");for(const x of[-12,-4,4,12])k.b([[x,22,1.4],[x,28,1.4]],"#42565c")};
FF.raincaller=k=>{k.f("-56 66!, -44 44, -20 36, 0 42, 20 36, 44 44, 56 66!","#8c9ad0");k.oo(35,2,7,"#f0c8a0",3.2,10);k.head("#f8dcb8",{bl:.35});k.e(15.6,2,.84,"#4a7a8a",{tilt:2,lid:.4});k.bb("5 -9 2, 16 -15 5, 32 -6 1.4","#f4efe4");k.bb("5 -11 .6, 16 -18 1.4, 33 -8 .5","#8a7a6a");k.no("#8a4438",14);
  k.f("-30 20!, -18 26, -5 21, 0 23, 5 21, 18 26, 30 20!, 28 42, 14 56, 0 65!, -14 56, -28 42",["#fffef4","#f3ead0","#c0ab84"],3.4,{sw:6},()=>{for(const x of[-14,0,14])k.b([[x,32,.4],[x*.8,46,2],[x*.4,58,.4]],"#b8a480",.8)});k.b("-7 27 .4, 0 30 2, 7 27 .4","#7a2c24");k.f("-22 -26!, -26 -64!, 26 -64!, 22 -26!, 0 -32",HR,3.8,{},()=>k.b("-17 -58 1, -14 -34 4","#8a82a0",.6));k.f("-29 -30!, 0 -37, 29 -30!, 29 -21!, 0 -28, -29 -21!",HR,3.2);k.f("-7 -54!, 7 -54!, 7 -40!, -7 -40!",JD,2.4,{sh:0})};
FF.falseyou=k=>{k.gl(0,0,60,"#8a9ab8",.5);k.f("0 -52, 26 -46, 42 -22, 44 6, 52 30, 44 50!, 28 44, 14 58!, 0 48, -14 58!, -28 44, -44 50!, -52 30, -44 6, -42 -22, -26 -46",["#eef4fa","#a4b6ca","#566a84"],4,{sw:10},()=>{k.b("-28 -24 .5, -34 0 5, -32 22 .5","#ffffff",.7);k.b("-10 -38 .4, 6 -30 2.6, 20 -36 .4","#7488a4",.7)});k.h(17,-2,20,17,"#40e070",0);k.b("-12 22 .5, 0 17 3, 12 22 .5","#3a4a60");k.b("-26 -20 .6, -16 -22 3, -7 -17 .6","#3a4a60",.8);k.b("26 -26 .6, 16 -26 3, 7 -19 .6","#3a4a60",.8);k.f("30 26!, 36 8, 48 14, 44 28",["#eef4fa","#a4b6ca","#566a84"],3)};
/* ---- the Yellow Flower Temple ---- */
FF.hornet=k=>{for(const s of[-1,1])k.q.at(s*34,-24,1,s*46,()=>k.f("0 14!, 14 -6, 12 -32, 0 -42, -12 -32, -14 -6",["#f0fffa","#9ce0d0","#4a9a90"],3.2,{sh:.16}));for(const s of[-1,1]){k.b([[s*8,-34,5.4],[s*18,-52,5],[s*32,-54,4.4]],INK_);k.b([[s*8,-34,2.4],[s*18,-52,2],[s*30,-54,2]],"#c84a34");k.o(s*33,-54,5.6,RD)}
  k.f("0 -42, 25 -37, 41 -16, 42 10, 30 34, 0 46, -30 34, -42 10, -41 -16, -25 -37",["#ffd880","#f09426","#9a4c10"],4,{sw:8},()=>{k.f("-16 -44!, 16 -44!, 12 -20, 0 -14, -12 -20",HR,0,{sh:0});k.f("-46 26!, -20 34, 0 36, 20 34, 46 26!, 40 60!, -40 60!",HR,0,{sh:0})});k.f("-9 -20!, -14 -4, -21 18, -40 14, -43 -4, -34 -22",["#6a5866","#281c26","#120c12"],3.4,{sh:0});k.f("9 -20!, 14 -4, 21 18, 40 14, 43 -4, 34 -22",["#6a5866","#281c26","#120c12"],3.4,{sh:0});k.oo(30,-9,4.4,"#ffffff",0,6);k.oo(24,7,2.4,"#d8b8c8",0);
  k.f("-15 22!, 0 18, 15 22!, 9 32, 0 34, -9 32",["#7a1c14","#b8402c"],2.6,{sh:0});k.m("4 23!, 12 24!, 7 33!",WH,1.8,{sh:0})};
FF.spinner=k=>{const C=["#e6d4f4","#a68cc8","#584078"];k.m("30 20!, 50 6, 62 30!, 58 34, 48 18, 36 30!",["#7a5ca0","#3c2858","#1c1030"],3);k.f("0 -58, 30 -50, 46 -26, 48 4, 42 34, 52 66!, -52 66!, -42 34, -48 4, -46 -26, -30 -50",["#6a4c94","#3a2660","#1c1036"],4,{sw:7});k.f("0 -48, 26 -41, 38 -20, 40 6, 34 30, 0 46, -34 30, -40 6, -38 -20, -26 -41",["#d8f49c","#8cc83c","#46761a"],3);k.head(C,{f:"0 -38, 20 -33, 31 -16, 32 6, 27 26, 0 38, -27 26, -32 6, -31 -16, -20 -33",blush:"#c868a8",ink:"#2c1a3c"});
  k.r(13.4,3,10.4,null,{ly:1,lid:.3,t:4,lc:"#a68cc8"});k.r(23,-13,4.6,null,{});k.r(8,-18,4.6,null,{});k.b("-26 10 1, -22 16 1.6","#584078",.6);k.b("-12 21 .5, 0 24 2.4, 12 21 .5","#4a2050");k.m("4 23!, 11 22!, 9 36!",WH,2.4,{sh:0});k.b("-14 28 .3, -6 31 1.2","#584078",.6)};
FF.porter=k=>{k.f("0 -46, 34 -38, 56 -10, 58 26, 40 54, -40 54, -58 26, -56 -10, -34 -38",["#7cc09a","#2c6450","#103024"],4,{sw:9},()=>{k.b("0 -46 2, 0 0 3","#0c241a");k.b("-42 -14 .6, -30 -32 5, -10 -40 .6","#c8f0d8",.7)});const V=["#a894cc","#54407c","#20143a"];k.f("0 -14, 26 -10, 40 8, 38 30, 22 46, -22 46, -38 30, -40 8, -26 -10",V,4,{sw:7});k.r(22,14,12,"#ee7e22",{lx:-1,ly:1,lid:.3,t:-5,lc:"#54407c"});
  k.f("-9 16!, -8 -20, -22 -42, -24 -60!, -8 -46, 0 -36, 8 -46, 24 -60!, 22 -42, 8 -20, 9 16!, 0 22",V,3.8,{sw:5},()=>k.b("-4 -30 .5, -4 -6 3, -4 12 .5","#d8c8f0",.8));k.m("6 38!, 20 34, 27 46, 18 60!, 16 50, 6 48!",["#fff6d0","#e8c878","#a07830"],3)};
const spid=k=>{for(const s of[-1,1])for(const[a,b,c,d]of[[34,-14,58,-56],[36,4,64,-26],[36,22,62,14]]){k.b([[s*a*.7,b+8,4],[s*(a+12),d+4,6],[s*c,d-4,5],[s*63,d+34,1.4]],INK_);k.b([[s*a*.7,b+8,1.6],[s*(a+12),d+4,2.6],[s*c,d-4,2],[s*63,d+34,.4]],"#7a5ca4")}};
FF.needler=k=>k.lady({d:"#e8709c",c:"#ffd8e4",shut:1,l:"#c82c4a",b:"#f07088"},()=>{for(const s of[-1,1]){k.o(s*27,-44,14.4,HR,3.6);k.b([[s*27-8,-48,.4],[s*27-2,-54,2.6],[s*27+7,-51,.4]],"#9a92b0",.8);k.b([[s*18,-36,2.6],[s*36,-36,2.6]],"#e23a50")}k.b("-24 -32 3.4, 0 -28 4.4, 24 -32 3.4",INK_);k.b("-24 -32 1.4, 0 -28 2.4, 24 -32 1.4","#e8b03c");for(const x of[-13,0,13])k.o(x,-26-Math.abs(x)*.14,3.8,RD,1.8);k.b("40 64 6.4, 58 -40 1.4",INK_);k.b("41 60 3.4, 57.4 -34 .5","#dcecf8");k.b("41 58 2, 30 52 1.6, 20 60 1.6, 6 58 .5","#e23a50")},()=>spid(k));
FF.websister=k=>k.lady({d:"#a48ad4",c:"#e4d8fa",shut:1,l:"#a83a78",b:"#e088b0"},()=>{k.f("-19 -40, -22 -54, -8 -64, 8 -64, 22 -54, 19 -40",HR,3.6);k.b("-11 -50 .4, -2 -58 3, 9 -56 .4","#9a92b0",.8);k.b("-38 -52 5, 34 -44 5",INK_);k.b("-38 -52 2.4, 34 -44 2.4","#8cc83c");k.o(-40,-52,5.4,["#e8ffb0","#9cd040","#4c7a18"]);k.b("-24 -32 3.4, 0 -28 4.4, 24 -32 3.4",INK_);k.b("-24 -32 1.4, 0 -28 2.4, 24 -32 1.4","#9cd040");for(const x of[-13,0,13])k.o(x,-26-Math.abs(x)*.14,3.6,["#e8ffb0","#9cd040","#4c7a18"],1.8)},()=>spid(k));
/* ---- the Lion Camel Ridge ---- */
FF.wolfrunner=k=>{const C=["#dfe8f2","#8596ae","#3a485e"];k.m("12 -30!, 20 -52, 32 -64!, 44 -38, 40 -14!",C,3.8,{},p=>k.q.fill(S("23 -32!, 27 -46, 32 -54!, 37 -36, 33 -24!",p.flip),"#3a2c3c"));k.f("0 -38, 24 -33, 40 -14, 52 8!, 40 12, 46 28!, 30 28, 14 46, 0 52, -14 46, -30 28, -46 28!, -40 12, -52 8!, -40 -14, -24 -33",C,4,{sw:8},()=>{k.f("0 0!, 14 10, 34 10, 24 36, 0 56, -24 36, -34 10, -14 10","#eef2f4",0,{sh:0});k.b("0 -34 .5, 0 -16 4, 0 -2 .5","#3a485e",.6)});
  k.h(18,-4,22,12,"#ffa220");k.bb("5 -7 3, 18 -17 5, 34 -18 .8","#232c3c");k.f("-10 20, -6 14, 6 14, 10 20, 0 28",["#6a6270","#241c26","#100c12"],2.6,{sh:0});k.dot(-3,18,2);k.b("-20 32 .5, -9 37 2.8, 0 30 2, 9 37 2.8, 20 32 .5");k.m("8 36!, 16 34!, 13 45!",WH,2.2,{sh:0})};
FF.warbanner=k=>{k.b("-46 -60 9, -46 64 9",INK_);k.b("-46 -60 5, -46 64 5","#b87a44");k.f("-46 -66!, -39 -54, -46 -46!, -53 -54",GD,2.6,{sh:0});k.f("-43 -44!, -14 -50, 16 -42, 56 -48!, 50 -20, 58 4, 50 34!, 20 40, -12 32, -43 38!",RD,4,{sw:7},()=>{k.b("-40 -38 2, -12 -44 2, 16 -36 2, 52 -42 2","#f0b63e");k.b("-40 32 2, -12 26 2, 20 34 2, 48 28 2","#f0b63e");k.b("-20 -40 .5, -24 -4 4, -20 28 .5","#7c161c",.5)});
  k.q.at(8,-4,.62,0,()=>{k.m("10 -26!, 18 -46, 28 -54!, 38 -30, 34 -10!",WH,4);k.f("0 -32, 24 -27, 38 -8, 34 16, 14 38, 0 42, -14 38, -34 16, -38 -8, -24 -27",WH,4.4,{sw:7});for(const s of[-1,1])k.q.fill(S([[s*6,4],[s*18,-8],[s*30,-10],[s*22,6]].map((p,i)=>{p.c=!i||i===2;return p})),"#17101a");k.b("-7 18 1, 0 23 6, 7 18 1");k.b("-14 30 .6, 0 33 3.4, 14 30 .6")})};
FF.falcon=k=>{const C=["#f0d4a4","#a4754a","#4e3220"];k.f("-10 -36!, -20 -56!, -6 -46, 0 -62!, 6 -46, 20 -56!, 10 -36!",C,3.4);k.f("0 -42, 26 -35, 40 -14, 40 12, 32 32, 0 44, -32 32, -40 12, -40 -14, -26 -35",C,4,{sw:7},()=>{k.f("0 -6!, 20 -14, 42 -8, 42 20, 20 40, -20 40, -42 20, -42 -8, -20 -14","#fff2d8",0,{sh:0});for(const[x,y]of[[-14,-30],[2,-32],[16,-28],[-4,-22],[10,-20]])k.b([[x-3,y,.4],[x,y+4,2.2],[x+3,y,.4]],"#4e3220",.8)});k.f("-46 34!, -20 40, 0 42, 20 40, 46 34!, 42 50, 0 58, -42 50",RD,3.6);k.f("22 48!, 38 50, 46 66!, 30 64!",RD,3);
  k.r(18,-3,12.6,"#f0a020",{lid:.24,t:-4,lc:"#a4754a"});k.bb("24 9 .6, 28 18 5, 24 28 .6","#4e3220",.9);k.bb("5 -14 3, 19 -22 5, 34 -18 .8","#3a2214");k.f("0 -4!, 11 6, 9 18, 0 34!, -9 18, -11 6",["#ffe0a0","#c88a3c","#704014"],3.6,{},()=>k.b("-4 6 .4, -4 16 3, -1 25 .4","#fff6d8",.9))};
FF.tuskguard=k=>{const C=["#e4e8f0","#94a0b6","#48536a"];k.m("30 -24!, 52 -34, 65 -14, 62 16, 46 32, 32 18!",C,3.8,{},p=>k.q.fill(S("38 -16, 52 -24, 58 -8, 55 10, 45 20, 38 8",p.flip),"#d8a4a8"));k.f("0 -34, 24 -30, 36 -10, 34 14, 22 28, 14 44, 12 64!, -12 64!, -14 44, -22 28, -34 14, -36 -10, -24 -30",C,4,{sw:7},()=>{for(const y of[24,34,44,54])k.b([[-14,y-2,.6],[0,y+3,2.4],[14,y-2,.6]],"#48536a",.8)});k.m("14 22!, 24 22!, 34 38, 34 54!, 24 44, 15 34",WH,3.2);
  k.f("-34 -20!, -34 -42, -16 -56, 0 -58, 16 -56, 34 -42, 34 -20!, 0 -30",GD,3.8,{sw:6});k.oo(15,-41,9.4,["#ffffff","#dce6f0","#8c9cb4"],2.8);k.f("-7 -56!, 0 -68!, 7 -56!",RD,2.8,{sh:0});k.f("-36 -26!, 0 -35, 36 -26!, 36 -16!, 0 -26, -36 -16!",GD,2.8);k.h(18,-4,18,11,"#ff9a20")};
FF.windborer=k=>{const C=["#c8f0dc","#58b096","#1e5a50"];k.m("28 -8!, 46 -20, 64 -20!, 56 -2, 42 12, 30 14!",C,3.6);k.m("36 -4, 48 -11, 56 -13!, 50 -2, 40 6","#f0a8a0",0,{sh:0});k.f("0 -32, 24 -26, 34 -6, 32 14, 20 34, 0 42, -20 34, -32 14, -34 -6, -24 -26",C,4,{sw:7});k.r(14,-2,11,"#f0c030",{lx:2,ly:1,lid:.24,t:4,lc:"#58b096"});k.b("-17 25 .5, -4 31 2.4, 10 29 2.4, 18 22 .5","#1c3a34");k.f("6 29.6!, 12 27.6!, 10 36!",WH,1.8,{sh:0});k.f("-6 4, 4 1, 16 8, 30 20!, 14 20, 0 18","#7cd0b4",3.2);
  k.f("-34 -20!, -20 -36, -8 -56, 2 -66, 12 -52, 22 -34, 34 -20!, 0 -30",RD,3.8,{sw:6},()=>k.b("-14 -32 .5, -4 -48 4, 2 -58 .5","#ffc4a8",.8));k.o(2,-62,5.4,GD);k.f("-37 -22!, 0 -33, 37 -22!, 37 -13!, 0 -24, -37 -13!",GD,2.8)};
FF.bonecitizen=k=>{const C=["#fffef4","#ece2c6","#a89470"];k.f("0 -34, 26 -28, 38 -8, 36 12, 26 22, 24 40, 10 46, -10 46, -24 40, -26 22, -36 12, -38 -8, -26 -28",C,4,{sw:7});k.o(-16,2,11.4,["#16203c","#24386c"],3,11);k.o(16,2,11.4,["#16203c","#24386c"],3,11);for(const s of[-1,1]){k.gl(s*16,3,12,"#5ac0ff",1,"screen");k.gl(s*16,3,5,"#ffffff",1,"screen")}k.f("0 12!, 5 22, 0 20, -5 22",["#3a2c20","#3a2c20"],1.6,{sh:0});k.b("-20 32 1.4, 0 35 2.4, 20 32 1.4","#4a3a28");for(const x of[-13,-4,5,14])k.b([[x,28,.6],[x,34,2],[x,41,.6]],"#4a3a28");k.b("22 -22 .4, 16 -14 1.8, 21 -8 .4","#8a7450");
  k.m("22 -38!, 60 -44, 64 -36, 60 -30, 24 -30!",HR,3.2);k.f("-27 -24!, -26 -44, 26 -44, 27 -24!, 0 -30",HR,3.8);k.f("-15 -42!, -13 -60, 13 -60, 15 -42!",HR,3.6);k.f("-30 -30!, 0 -36, 30 -30!, 30 -21!, 0 -27, -30 -21!",["#6a628a","#3a3454","#1a1628"],3);k.o(0,-29,4.4,JD,2.2)};
/* ---- Flat-Top Mountain ---- */
FF.patrolimp=k=>{k.imp("#5a9ad8",0,{lx:3});k.b("-16 30 .5, 0 34 2.8, 16 28 .5","#16284c");k.m("7 32!, 14 30!, 11 40!",WH,2,{sh:0});k.f("-36 -16!, -32 -36, -14 -48, 0 -50, 14 -48, 32 -36, 36 -16!, 0 -26",["#d07a6a","#8c3430","#42121a"],3.8,{sw:6});k.f("-6 -48!, 0 -65!, 6 -48!",SV,3,{sh:0});k.f("-39 -20!, 0 -31, 39 -20!, 39 -10!, 0 -21, -39 -10!",GD,2.8)};
FF.potimp=k=>{k.imp("#62a6e4",0,{lx:2,lid:.12,t:3});k.b("-15 29 .5, 0 36 3, 15 29 .5","#16284c");k.f("-4 34!, 8 34!, 2 44","#e8606a",2.2,{sh:0});for(const[x,y,r,c]of[[-20,-46,9,"#e8483a"],[-2,-50,10,"#7cc04a"],[16,-47,9,"#f0b63e"],[27,-44,6,"#f4efe4"]])k.o(x,y,r,c,3);k.b("-50 -34 9, -40 -34 9",INK_);k.b("50 -34 9, 40 -34 9",INK_);k.bb("50 -34 4.6, 40 -34 4.6","#7a86a0");k.f("-42 -43!, 42 -43!, 40 -18, 24 -11, -24 -11, -40 -18",["#9aa8c0","#4a5670","#1e2638"],3.8,{sw:6},()=>k.b("-34 -34 1, -30 -20 4","#d8e2f0",.8));k.f("-45 -47!, 45 -47!, 45 -39!, -45 -39!",["#c0cad8","#6a7690","#343e54"],2.8,{sh:0})};
FF.carefulghost=k=>{const C=["#e8fff0","#9ad8bc","#46846c"];k.f("0 -30, 25 -24, 38 -4, 40 22, 48 48!, 32 44, 22 60!, 8 48, -8 60!, -22 46, -38 58!, -40 22, -38 -4, -25 -24",C,4,{sw:8});k.r(14.6,0,11.6,null,{lx:-2,ly:2.6,s:[-1,1]});k.b("-27 -12 .6, -16 -19 3.4, -6 -20 .6","#1e4a40");k.b("27 -12 .6, 16 -19 3.4, 6 -20 .6","#1e4a40");k.b("-9 23 .6, -4 19 2.6, 1 23 2.6, 6 19 2.6, 10 22 .5","#1e4a40");k.gl(26,18,10,"#5ab0a0",.4);k.gl(-26,18,10,"#5ab0a0",.4);k.f("30 -16!, 35 -8, 30 -2, 25 -8","#a8e8ff",2.2,{sh:0});
  k.m("22 -40!, 40 -44, 50 -26, 46 -6!, 40 -22, 26 -30!",["#6ac0a4","#1f6e5c","#0c3430"],3.2);k.f("-26 -26!, -30 -62!, 30 -62!, 26 -26!, 0 -32",["#6ac0a4","#1f6e5c","#0c3430"],3.8,{sw:6});k.f("-8 -52!, 8 -52!, 8 -38!, -8 -38!",["#ffffff","#f4e6bc","#c0a068"],2.6,{sh:0});k.b("-3 -48 1.8, 3 -42 1.8","#c83a30");k.b("3 -48 1.8, -3 -42 1.8","#c83a30")};
FF.quickbug=k=>{const C=["#ffd890","#ee9430","#94480e"];for(const s of[-1,1]){k.b([[s*10,-34,5],[s*22,-52,4.6],[s*42,-54,4]],INK_);k.b([[s*10,-34,2],[s*22,-52,1.8],[s*40,-54,1.6]],"#8a3a7a");k.o(s*43,-54,6,RD)}k.f("0 -34, 24 -28, 34 -8, 32 16, 18 36, 0 42, -18 36, -32 16, -34 -8, -24 -28",C,4,{sw:7},()=>k.bb("36 20 3, 22 36 4, 0 42 3","#7a3a8c",.7));k.oo(25,-2,18.4,["#c48ad0","#7a3a8c","#3a1646"],3.4,19);k.r(24,-2,14.4,null,{lx:3,ly:1});k.b("-12 24 .5, 0 30 2.8, 13 23 .5","#5a2408");k.f("-3 28!, 6 27.6!, 2 35!",WH,2,{sh:0});k.f("-20 -28!, -12 -44, 4 -56!, 14 -42, 20 -28!, 0 -34",RD,3.6);k.o(4,-56,5,GD)};
FF.rockcarrier=k=>{const C=["#eaa88c","#a45a46","#4c221a"];k.f("-56 -36!, -40 -50, -10 -56, 20 -54, 50 -46, 58 -34!, 46 -20, 38 -10, -38 -10, -48 -22",["#d4e6f4","#7698bc","#34506e"],4,{sw:8},()=>{for(const d of["-34 -42 .5, -28 -28 2.4, -36 -14 .5","6 -48 .5, 2 -32 2.4, 10 -16 .5","36 -42 .5, 34 -28 2.4, 28 -16 .5"])k.b(d,"#34506e",.8)});k.f("-58 -38!, -42 -54, -28 -50, -16 -62, 0 -54, 16 -64, 28 -52, 44 -56, 60 -38!, 30 -42, 0 -44, -30 -42",["#e0f090","#8cb840","#46701c"],3.6);
  k.m("26 -8!, 32 -26, 48 -34!, 48 -14, 38 2!",["#f4f0e4","#b4aca0","#5c5650"],3.4);k.f("0 -22, 26 -18, 40 0, 40 24, 30 44, 0 54, -30 44, -40 24, -40 0, -26 -18",C,4,{sw:8});k.h(18,8,20,11,"#ffa028");k.bb("4 4 4, 18 -5 7, 34 -4 1","#3a1814");k.f("-15 28, -10 18, 10 18, 15 28, 8 36, -8 36","#d08a78",3.4);k.oo(5.4,27,3.4,"#3a1814",0,4.4);k.b("-26 40 .6, 0 44 2.8, 26 40 .6","#3a1814");k.m("15 44!, 26 41!, 25 22!",WH,2.8,{sh:0})};
/* ---- Flower-Fruit Mountain ---- */
FF.drillmonkey=k=>{k.ape("#a8683a","#fbdcb4",0,{t:1,lid:.06,brow:-1});k.f("-43 -14!, -40 -38, -20 -54, 0 -58, 20 -54, 40 -38, 43 -14!, 22 -23, 0 -26, -22 -23",["#c08a5c","#754426","#34190e"],3.9,{sw:7},()=>{k.b("-28 -30 .5, -18 -44 4, 0 -50 .5","#e8c098",.8);for(const x of[-22,-8,8,22])k.b([[x*.7,-52,.4],[x*1.2,-28,1.6]],"#34190e",.6)});k.b("-40 -10 2.6, -32 22 2.6, -18 40 1.6","#f8ecd0");k.b("40 -10 2.6, 32 22 2.6, 18 40 1.6","#f8ecd0");k.q.at(25,-38,.9,0,()=>{for(let i=0;i<5;i++)k.q.at(0,0,1,i*72,()=>k.f("0 0!, 9 -8, 0 -17, -9 -8","#ffb09c",2.8,{sh:.16}));k.o(0,0,4.6,GD,1.8)})};
FF.peachstilts=FF.peachshort=k=>{k.ape("#dca060","#fff0d4",0,{t:4,lid:.2,brow:3,mouth:"-13 28 .4, -3 25 2.4, 6 27 2.4, 13 24 .5"});k.f("0 -62, 24 -48, 48 -30, 62 -14!, 40 -16, 20 -22, 0 -23, -20 -22, -40 -16, -62 -14!, -48 -30, -24 -48",["#fff0b8","#dcb060","#86602c"],4,{sw:7},()=>{for(let i=-4;i<5;i++)k.b([[i*1.4,-60,.4],[i*13,-20,1.8]],"#86602c",.7)});for(const[a,c]of[[-34,"#5ca83c"],[8,"#8ccc50"],[46,"#5ca83c"]])k.q.at(14,-50,.8,a,()=>k.f("0 4!, 9 -8, 0 -28!, -9 -8",c,3.2,{sh:.16}));k.o(14,-49,4.4,"#ff9a86",2)};
FF.hairling=k=>{k.f("-24 -36!, -26 -56!, -10 -48, -2 -66!, 8 -48, 24 -58!, 22 -36!",["#ffd68c","#dc9440","#8a4a18"],3.6);k.ape("#dc9a48","#fff2d8",0,{t:-2,lid:0,brow:-3,i:"#c07a1c",p:{hi:1.8,r:.7},mouth:"-11 24 .4, 0 30 2.8, 11 24 .5"});k.f("-40 -20!, -20 -33, 0 -36, 20 -33, 40 -20!, 38 -11!, 18 -23, 0 -26, -18 -23, -38 -11!",GD,3);k.b("-4 -28 2, -9 -30 2, -10 -36 1.4, -5 -37 .6","#5e3210");k.b("4 -28 2, 9 -30 2, 10 -36 1.4, 5 -37 .6","#5e3210")};
FF.falsepig=k=>{const P=["#ffdcd2","#f0a49c","#a85a5c"],B=["#8a6254","#4a2c24","#20100e"];k.m("22 -30!, 38 -54, 56 -48, 58 -30, 46 -18, 34 -12!",P,3.8,{},p=>k.q.fill(S("32 -32, 42 -45, 51 -41, 50 -31, 42 -24",p.flip),"#d06a70"));k.f("0 -46, 28 -40, 44 -18, 44 10, 36 34, 20 48, -20 48, -36 34, -44 10, -44 -18, -28 -40",B,4,{sw:7});k.f("0 -22!, 12 -31, 28 -25, 34 -8, 32 14, 24 34, 0 42, -24 34, -32 14, -34 -8, -28 -25, -12 -31",P,3);
  k.e(17,-4,.92,"#7a4a2c",{tilt:-3,lid:.42,bag:.8});k.b("-28 -18 1, -18 -21 5, -6 -14 1.4","#20100e");k.b("28 -21 1, 18 -24 5, 6 -16 1.4","#20100e");k.o(0,14,17,"#f8b4ac",3.6,13);k.oo(6,14.6,3.6,["#6a2428","#8a3438"],0,5);k.gl(-7,7,7,"#ffffff",.8,"screen",4);k.b("-20 32 .5, -4 36 2.8, 16 30 .6","#6a2428");k.f("-14 -38, -12 -54, 0 -60, 10 -54, 14 -40, 0 -34",B,3.4);k.f("-54 66!, -42 50, 0 54, 42 50, 54 66!","#4a5a8c",3.6)};
FF.falsemonk=k=>{k.f("-56 66!, -44 48, 0 52, 44 48, 56 66!","#f0a83c",3.6);k.oo(36,2,7,"#f6c49c",3.2,12);k.head("#fdd8b4",{bl:.55});k.sh(16,2,21);k.bb("5 -10 1.6, 16 -15 3.4, 29 -10 .5","#2c1a18");k.no("#a0584c",14);k.b("-15 22 .5, -5 28 2.8, 6 28 2.8, 16 20 .6","#6a2018");k.b("17 17 .4, 20 20 1.8, 20 25 .4","#6a2018",.8);k.m("33 -20!, 41 -20!, 44 14, 40 36!, 33 32, 36 8",RD,3.2);
  for(const[x,y,a,z]of[[-33,-34,-26,.86],[33,-34,26,.86],[-17,-40,-12,1],[17,-40,12,1],[0,-42,0,1.14]])k.q.at(x,y,z,a,()=>{k.f("-10 10!, -11 -6, 0 -20!, 11 -6, 10 10!",["#ffb070","#dc4a30","#8a1c1c"],3.4,{sh:.2});k.o(0,-3,4.6,GD,1.6)});k.f("-39 -28!, 0 -38, 39 -28!, 38 -18!, 0 -28, -38 -18!",GD,3);for(const x of[-24,0,24])k.o(x,-31+Math.abs(x)*.2,3.6,["#d8fbff","#4ab8d8","#1a5a7a"],1.6)};
/* ---- the Women's Kingdom ---- */
FF.roseguard=k=>k.lady({k:"#fbd4b4",d:"#1f6c84",c:GD,i:"#2fa08c",l:"#d01c38",s:"#5cc0a4",m:"#e63a74",by:4},()=>{for(const s of[-1,1]){const P=[[s*12,-44,8],[s*24,-62,8],[s*46,-64,7],[s*62,-44,3]];k.b(P,INK_);k.b(P.map(p=>[p[0],p[1],p[2]-3.4]),"#f27aa4");k.b([[s*22,-63,3],[s*28,-57,3]],"#f8c84a");k.b([[s*42,-67,3],[s*44,-59,3]],"#f8c84a")}for(const[x,y,a,z]of[[-24,-38,-30,.8],[24,-38,30,.8],[0,-44,0,1.2]])k.q.at(x,y,z,a,()=>k.f("-10 8!, -10 -6, 0 -20!, 10 -6, 10 8!",GD,3.2,{sh:.2}));k.f("-34 -26!, 0 -42, 34 -26!, 32 -17!, 0 -32, -32 -17!",GD,3);k.o(0,-40,6.4,RD,2.4);k.dot(-2,-42,2);k.oo(25,-31,4.4,"#e63a74",2.2)});
FF.pinlady=k=>k.lady({d:"#e63a74",c:"#ffe0ea",i:"#a8602c",l:"#c8143c",s:"#f07aa0",m:"#f0b43c",by:-1},()=>{k.f("-24 -40, -24 -54, 0 -63, 24 -54, 24 -40, 0 -34",HR,3.6);k.b("-14 -50 .5, 0 -57 3.4, 13 -53 .5","#9a92b0",.8);k.b("-26 -40 4, 0 -46 4.6, 26 -40 4",INK_);k.b("-26 -40 1.8, 0 -46 2.4, 26 -40 1.8","#f8c84a");k.q.at(26,-38,.92,0,()=>{for(let i=0;i<6;i++)k.q.at(0,0,1,i*60,()=>k.f("0 0!, 9 -8, 0 -17, -9 -8","#f47aa2",2.8,{sh:.16}));k.o(0,0,5,GD,1.8)})},()=>{for(let i=0;i<9;i++){const a=(-84+i*21)/57.3,x=Math.sin(a),y=-Math.cos(a);k.b([[x*20,y*20-14,6],[x*52,y*47-14,5]],INK_);k.b([[x*20,y*20-14,3],[x*52,y*47-14,2.4]],"#f0b840");k.o(x*54,y*48-14,5.4,i%2?RD:JD,2.4)}});
const peony=(k,x,y,z,c,c2)=>k.q.at(x,y,z,0,()=>{for(let i=0;i<8;i++)k.q.at(0,0,1,i*45,()=>k.f("0 0!, 11 -10, 8 -21, -2 -22, -10 -18, -10 -8",c,2.8,{sh:.2,sw:3}));for(let i=0;i<5;i++)k.q.at(0,0,1,20+i*72,()=>k.f("0 0!, 8 -6, 0 -13, -8 -6",c2,2.2,{sh:.16,sw:3}));k.o(0,0,4,GD,1.6)});
FF.matchmaker=k=>{k.f("0 -52, 32 -46, 50 -22, 50 10, 40 30, -40 30, -50 10, -50 -22, -32 -46",HR,3.8);k.f("-64 66!, -54 46, -26 38, 0 44, 26 38, 54 46, 64 66!","#d8342c");k.f("-24 36!, 0 46, 24 36!, 32 46, 8 66!, -8 66!, -32 46",GD,3);k.head("#fdd8bc",{f:"0 -36, 24 -33, 37 -18, 40 2, 37 20, 24 35, 0 42, -24 35, -37 20, -40 2, -37 -18, -24 -33",bl:.7,blush:"#f05a50"});for(const s of[-1,1])k.q.soft(S([[s*7,-1],[s*14,-12],[s*28,-13],[s*36,-8],[s*29,-2]]),"#f08a6c",.8,1.4);k.e(17,1,.9,"#7a3a20",{tilt:5,lid:.42,fl:1.6,fu:.8});k.b("-34 -12 .5, -19 -19 3.6, -7 -12 1.4","#1f151c");k.b("34 -18 .5, 19 -25 3.6, 7 -16 1.4","#1f151c");k.no("#a0584c",14);k.lips("#cc1c2c",{w:10,y:26,u:2.4,r:1.4});k.dot(17,24,2.6,"#2a1614");
  k.m("0 -40!, 18 -34, 32 -20, 38 2, 42 20!, 51 0, 48 -26, 30 -46, 0 -52!",HR,3.2);peony(k,-34,-38,.62,"#fff4dc","#f8c84a");peony(k,34,-38,.62,"#fff4dc","#f8c84a");peony(k,0,-44,1,"#e8443a","#ff8a6c");for(const s of[-1,1]){k.b([[s*49,-24,2],[s*50,8,2]],"#c98a2c");k.o(s*50,10,5,RD)}};
FF.luteplayer=k=>k.lady({d:"#2c55b4",c:"#fff1d8",i:"#3a6ad0",l:"#c8283e",s:"#8ab4f4",m:"#2c55b4",by:-2},()=>{k.f("-14 -38, -14 -48, 0 -54, 14 -48, 14 -38",HR,3.4);k.f("0 -52!, 7 -44, 0 -34!, -7 -44","#5a90ee",2.6);k.b("-26 -38 3.6, 0 -36 4, 26 -38 3.6",INK_);k.b("-26 -38 1.6, 0 -36 2, 26 -38 1.6","#f8c84a")},()=>{for(const s of[-1,1]){const P=[[s*10,-40,10],[s*18,-60,10],[s*42,-62,10],[s*54,-46,10],[s*40,-30,9]];k.b(P,"#0e0a12");k.b(P.map(p=>[p[0],p[1],p[2]-5]),"#3c3448");for(const[x,y]of[[16,-55],[52,-52]]){k.b([[s*x-6,y,6],[s*x+6,y,6]],INK_);k.b([[s*x-5,y,3],[s*x+5,y,3]],"#f8c84a")}k.b([[s*54,-42,1.8],[s*55,-22,1.8]],"#c98a2c");k.o(s*55,-20,4.6,"#5a90ee")}});
FF.perfumelady=k=>k.lady({k:"#eebc92",h:["#8a6a5c","#4a2c24","#20100e"],d:"#6c2a68",c:"#ffb060",i:"#a8621c",l:"#b8283c",s:"#b070c0",m:"#ffa040",b:"#e0604a"},()=>{for(const s of[-1,1]){k.q.at(s*5,-42,1,0,()=>{k.f(S([[0,4],[s*14,-18],[s*38,-24],[s*50,-12],[s*42,2],[s*18,8]].map((p,i)=>{p.c=!i;return p})),["#ffe0a0","#f8963c","#a84c1c"],3.6,{sh:.2},()=>{k.dot(s*36,-11,5,"#fff0c8");k.b([[s*4,2,1],[s*30,-8,1.8]],"#a84c1c",.8)});k.f(S([[0,4],[s*18,8],[s*30,16],[s*20,24],[s*6,16]].map((p,i)=>{p.c=!i;return p})),["#ffd080","#e87a34","#a03c1c"],3,{sh:.2})})}k.f("-6 -48!, 0 -58, 6 -48!, 4 -30, 0 -26!, -4 -30",HR,2.8,{sh:0});k.b("-3 -54 1, -12 -64 2, -20 -62 .5");k.b("3 -54 1, 12 -64 2, 20 -62 .5")});
FF.scorpling=k=>{const V=["#c8a4f4","#7a4ac0","#341662"];for(const[x,y,r]of[[20,-40,8],[32,-50,7.4],[42,-60,6.6]])k.o(x-20,y+6,r,GD,3);k.gl(30,-56,16,"#b8f050",.7,"screen");k.f("24 -64!, 36 -60, 34 -46, 24 -44, 20 -54",["#f4ffc0","#b8e840","#5a8a1c"],3,{sh:0});k.m("30 14!, 48 4, 62 14, 62 32, 52 26, 50 38!, 36 34",V,3.6);k.f("0 -34, 26 -28, 40 -8, 40 14, 28 36, 0 44, -28 36, -40 14, -40 -8, -26 -28",V,4,{sw:8},()=>{k.b("-32 24 3, 0 34 3.6, 32 24 3","#f0b63e");k.b("-26 -14 .6, -18 -24 4.4, -2 -28 .6","#ecdcff",.8)});k.r(16,0,13,null,{lx:0,ly:1.6});k.oo(29,16,6,"#f088b0",0,4);k.b("-8 18 .5, 0 23 2.8, 8 18 .5","#2a1048");peony(k,-26,-32,.6,"#f47aa2","#ffc4d4")};
/* ---- the court of heaven ---- */
const helm=(k,C,p)=>{if(p)p();k.f("-38 -10!, -38 -32, -22 -48, 0 -54, 22 -48, 38 -32, 38 -10!, 22 -20, 0 -24, -22 -20",C,3.9,{sw:7},()=>k.b("-28 -22 .6, -20 -38 4.6, -2 -46 .6","#ffffff",.8));k.f("-41 -14!, -20 -26, 0 -29, 20 -26, 41 -14!, 40 -4!, 18 -16, 0 -19, -18 -16, -40 -4!",GD,3);k.m("36 -16!, 50 -34, 60 -34!, 56 -16, 42 -4!",GD,3)};
FF.skyguard=k=>{k.f("-56 66!, -44 48, 0 52, 44 48, 56 66!","#2f5fc0",3.6);k.f("-40 -8!, -42 20, -30 40, 0 50, 30 40, 42 20, 40 -8!",["#e8f4fc","#8fbcd8","#3e6484"],3.6);k.head("#f6cda4",{f:"0 -30, 22 -26, 30 -8, 30 14, 20 32, 0 39, -20 32, -30 14, -30 -8, -22 -26",top:"-50 -40, 50 -40, 46 2, 20 -8, 0 -11, -20 -8, -46 2"});k.e(14,2,.82,"#5a3a24",{tilt:3,lid:.3});k.bb("4 -7 2, 14 -12 4.6, 28 -9 .6","#1c1418");k.no("#8a4438",13);k.b("0 20 3, 9 20 4, 18 27 .5","#1c1418");k.b("0 20 3, -9 20 4, -18 27 .5","#1c1418");k.b("-6 27 .4, 0 28.6 1.8, 6 27 .4","#7a2c24");
  helm(k,["#f4fbff","#9cc4dc","#446a88"],()=>{k.b("0 -50 14, 6 -62 13, 24 -62 11, 40 -48 3",INK_);k.b("0 -50 9, 6 -61 8.4, 24 -60 7, 37 -49 1.4","#dc3a30")});k.o(0,-23,5.4,RD,2.4)};
FF.recruit=k=>{k.f("-46 66!, -36 48, 0 52, 36 48, 46 66!","#dc4a36",3.6);k.oo(35,16,6.4,"#f6cda4",3,9);k.head("#fbd8b4",{f:"0 -26, 24 -22, 34 -2, 33 18, 22 36, 0 43, -22 36, -33 18, -34 -2, -24 -22",top:"-50 -40, 50 -40, 48 18, 22 10, 0 8, -22 10, -48 18",bl:.7});k.r(13.4,13,9.4,"#5a3a24",{ly:1});k.b("-7 32 .5, -2 30 2.4, 3 32.6 2.4, 8 30 .5","#7a2c24");k.b("28 20 1, 32 27 4, 29 31 1","#a8e4ff");
  k.f("-46 10!, -46 -22, -26 -44, 0 -50, 26 -44, 46 -22, 46 10!, 24 0, 0 -3, -24 0",["#f4fbff","#9cc4dc","#446a88"],4,{sw:8},()=>k.b("-34 -12 .6, -24 -32 5, -4 -42 .6","#ffffff",.85));k.f("-9 -46!, 0 -66!, 9 -46!",RD,3.2);k.f("-49 6!, -24 -5, 0 -8, 24 -5, 49 6!, 48 15!, 22 5, 0 2, -22 5, -48 15!",GD,3)};
FF.gateguard=k=>{k.f("-64 66!, -56 42, -30 34, 0 42, 30 34, 56 42, 64 66!",RD,3.8);k.f("-40 2!, -46 24, -34 48, -16 58, 0 66!, 16 58, 34 48, 46 24, 40 2!",HR,3.8,{sw:7},()=>{for(const x of[-28,-14,0,14,28])k.b([[x,34,.5],[x*.9,46,2.4],[x*.6,58,.5]],"#8a82a0",.6)});k.head("#d88a50",{f:"0 -32, 26 -28, 36 -8, 35 14, 24 28, 0 32, -24 28, -35 14, -36 -8, -26 -28",ink:"#4a1c0c",top:"-50 -40, 50 -40, 46 0, 20 -8, 0 -2, -20 -8, -46 0"});k.e(16,2,.92,"#d8541c",{tilt:6,lid:.32});k.f("-3 1!, -14 -14, -30 -18, -40 -10!, -26 -7, -14 1, -5 6!",HR,2.4,{sh:0});k.f("3 1!, 14 -14, 30 -18, 40 -10!, 26 -7, 14 1, 5 6!",HR,2.4,{sh:0});k.f("-9 15, -5 8, 5 8, 9 15, 0 20","#e09a60",2.2,{sh:0});k.f("-17 25!, 0 21, 17 25!, 12 33, -12 33",["#5a1410","#8a2a1c"],2.4,{sh:0});k.b("-12 26 3, 0 24.4 3, 12 26 3","#fffaf0");
  helm(k,["#ffd89c","#c0803c","#5c3216"],()=>{k.b("0 -50 14, -8 -63 12, -28 -60 9, -40 -44 3",INK_);k.b("0 -50 9, -8 -62 7.6, -28 -58 5.4, -38 -46 1.4","#e83a30")});k.o(0,-23,6,JD,2.4)};
FF.starofficial=k=>{k.f("-58 66!, -46 46, -20 38, 0 44, 20 38, 46 46, 58 66!","#28306c",3.6);k.f("-20 36!, 0 46, 20 36!, 26 46, 6 66!, -6 66!, -26 46",WH,3);k.head("#fdeede",{f:"0 -36, 21 -33, 32 -18, 33 0, 29 18, 17 34, 0 42, -17 34, -29 18, -33 0, -32 -18, -21 -33",bl:.2});k.e(15,2,.82,"#3a3a6c",{tilt:2,lid:.46});k.bb("5 -8 2, 15 -13 4.2, 30 -8 .5","#1c1418");k.no("#8a5048",13);k.b("-1 19 2.6, -11 19 4.6, -17 32 3, -20 50 .5","#1c1418");k.b("1 19 2.6, 11 19 4.6, 17 32 3, 20 50 .5","#1c1418");k.f("-6 31!, 0 33, 6 31!, 5 48, 0 62!, -5 48",HR,2.4,{sh:0});k.b("-5 26 .5, 0 27.6 1.8, 5 26 .5","#7a2c24");
  k.m("22 -38!, 34 -48, 58 -48, 65 -40, 56 -33, 32 -33!",HR,3.2,{},p=>k.q.br("30 -40 1.6, 46 -44 2, 60 -40 1.6, 46 -36 2, 30 -39 1.6","#f0b63e",1,p));k.f("-32 -18!, -32 -40, -18 -50, 18 -50, 32 -40, 32 -18!, 0 -28",HR,3.8,{sw:6});k.f("-18 -46, -14 -60, 14 -60, 18 -46",HR,3.6);k.f("-34 -24!, 0 -34, 34 -24!, 34 -15!, 0 -25, -34 -15!",GD,2.8);k.o(0,-30,5.6,JD,2.4);for(const[x,y,r]of[[-52,-8,4.6],[-56,20,3.6],[53,-6,4.6],[57,22,3.6]]){k.gl(x,y,12,"#ffd860",.9,"screen");k.dot(x,y,r,"#ffd048");k.dot(x-1,y-1,r*.45,"#fffbe0")}};
const cloudy=k=>{for(const[x,y,r]of[[-46,56,17],[46,56,17],[-22,60,17],[22,60,17],[0,58,19]])k.o(x,y,r,["#ffffff","#e4eef6","#9cb4cc"],3.4);k.b("-50 56 .5, -44 48 2.4, -36 54 2, -42 59 .5","#7a96b4",.9);k.b("50 56 .5, 44 48 2.4, 36 54 2, 42 59 .5","#7a96b4",.9)};
FF.cloudarcher=k=>{k.lady({k:"#fdd9bc",d:"#2f9a76",c:"#ffe9b0",i:"#2f8a6c",l:"#d8404c",b:"#f07a68",by:4},()=>{k.f("-14 -40, -17 -54, -4 -64, 10 -62, 17 -52, 14 -40",HR,3.6);k.b("-8 -52 .4, 0 -59 3, 8 -56 .4","#9a92b0",.8);k.f("-36 -24!, -18 -37, 0 -41, 18 -37, 36 -24!, 35 -15!, 16 -29, 0 -32, -16 -29, -35 -15!",GD,3);k.o(0,-36,5,RD,2.4);k.q.at(30,-32,1,34,()=>k.f("0 8!, 9 -10, 4 -36!, -7 -14",JD,3.2,{sh:.2},()=>k.b("0 4 1, 2 -28 1.6","#1a6248")))});cloudy(k)};
FF.cloudpage=k=>{for(const s of[-1,1]){k.o(s*31,-38,15,HR,3.8);k.b([[s*31-8,-42,.4],[s*31-2,-48,2.8],[s*31+7,-45,.4]],"#9a92b0",.8);k.b([[s*19,-26,5],[s*32,-22,5]],"#dc4a36")}k.f("0 -44, 26 -39, 40 -18, 40 8, 30 30, -30 30, -40 8, -40 -18, -26 -39",HR,3.8);k.f("-44 66!, -34 46, 0 50, 34 46, 44 66!","#2f9a76",3.6);k.head("#ffe0c4",{bl:.8,blush:"#f4786c",f:"0 -34, 23 -30, 35 -13, 36 5, 30 22, 18 35, 0 40, -18 35, -30 22, -36 5, -35 -13, -23 -30",top:"-50 -50, 50 -50, 46 -6, 20 -14, 0 -17, -20 -14, -46 -6"});k.e(15,4,.94,"#6a4224",{tilt:-1,lid:.04,r:.72,hi:1.8});k.bb("7 -9 1, 16 -12.6 2.8, 25 -10 .5","#2a1c20");k.no("#c0705c",16);k.b("-8 24 .5, 0 29 2.8, 9 23 .5","#8a2c28");k.f("-36 -6!, -36 -26, -18 -42, 0 -46, 18 -42, 36 -26, 36 -6!, 26 -20, 12 -14, 0 -22, -12 -14, -26 -20",HR,3.4);cloudy(k)};
/* four kings, one tailor */
const lord=(k,o)=>{const C=o.k;if(o.back)o.back();k.b("-48 62 8, -62 12 9, -48 -42 8, -14 -62 6",INK_);k.b("48 62 8, 62 12 9, 48 -42 8, 14 -62 6",INK_);k.b("-48 62 4, -62 12 5, -48 -42 4, -14 -62 2.6",o.rb);k.b("48 62 4, 62 12 5, 48 -42 4, 14 -62 2.6",o.rb);k.f("-60 66!, -48 46, 0 50, 48 46, 60 66!",o.d,3.6);k.oo(38,2,7.4,C,3.2,11);if(o.full)o.full();k.head(C,{f:"0 -38, 24 -34, 36 -18, 37 2, 34 20, 22 36, 0 43, -22 36, -34 20, -37 2, -36 -18, -24 -34",blush:o.bl||"#e8602c",bl:o.ba||.4,ink:o.ink||"#3a1a18",sc:cx(dark(C,.4))});if(o.beard)o.beard();k.e(16,1,.92,o.i,{tilt:5,lid:.32,...(o.e||{})});k.bb("4 -7 2.4, 15 -16 "+(o.bw||6)+", 33 -15 .8",o.br||"#1c1418");k.f("-7 14, -4 7, 4 7, 7 14, 0 18",cx(lite(C,.25)),2,{sh:0,ink:o.ink||"#3a1a18"});if(o.lip)o.lip();else k.b("-8 26 .5, 0 28 2.2, 8 26 .5","#5a1c18");
  k.f("-11 -44, -12 -56, 0 -63, 12 -56, 11 -44",HR,3.4);for(const[x,y,a,z]of[[-31,-32,-30,.76],[31,-32,30,.76],[-16,-39,-14,.92],[16,-39,14,.92],[0,-42,0,1.1]])k.q.at(x,y,z,a,()=>{k.f("-10 9!, -11 -5, 0 -18!, 11 -5, 10 9!",GD,3.2,{sh:.2});k.dot(0,-2,3.4,o.st)});k.f("-39 -26!, 0 -38, 39 -26!, 38 -17!, 0 -28, -38 -17!",GD,3);if(o.top)o.top()};
FF.kingwind=k=>lord(k,{k:"#5a8fd6",d:"#2f5fc0",rb:"#dc3a30",i:"#f0c040",st:"#d63a30",br:"#8a2c18",bl:"#4a5ad0",ink:"#14244c",beard:()=>{k.f("-36 2!, -30 16, -14 22, 0 18, 14 22, 30 16, 36 2!, 42 24, 34 44, 20 50, 10 62, 0 54, -10 62, -20 50, -34 44, -42 24",["#ffae80","#d8502c","#7c1c14"],3.6,{sw:6},()=>{for(const x of[-24,-8,8,24])k.b([[x,34,.5],[x*1.1-3,42,2.6],[x+3,48,.5]],"#7c1c14",.7)});k.b("-8 25 .5, 0 27.6 2.4, 8 25 .5","#4a1010")},lip:()=>{},top:()=>{k.b("46 64 9, 60 -20 7, 62 -52 1.6",INK_);k.b("47 60 5, 59 -20 4, 61 -44 .6","#cfe4ff");k.b("47 60 1, 59 -20 1.4, 61 -44 .4","#4a7ad0")}});
FF.kingtune=k=>lord(k,{k:"#fbe6cc",d:"#2f9a6c",rb:"#ee6a94",i:"#6a4a2c",st:"#2fa582",e:{lid:.42},bw:4.6,beard:()=>{k.b("-1 21 3, -12 20 5, -24 28 3, -28 40 .5","#1c1418");k.b("1 21 3, 12 20 5, 24 28 3, 28 40 .5","#1c1418");k.f("-6 32!, 0 34, 6 32!, 4 46, 0 56!, -4 46",HR,2.4,{sh:0})},top:()=>k.q.at(-44,34,1,-24,()=>{k.f("-7 -46!, 7 -46!, 8 40!, -8 40!",["#ecc080","#b4783a","#643a16"],3.2,{sh:0,ang:0});for(const x of[-3,0,3])k.b([[x,-44,1],[x,40,1]],"#fffae8");for(const y of[-54,-64]){k.b([[-15,y,6],[15,y+3,6]],INK_);k.b([[-14,y,3],[14,y+3,3]],"#f4e6c4")}k.f("-7 -44!, -6 -66, 6 -66, 7 -44!",JD,3,{sh:0})})});
FF.kingrain=k=>lord(k,{k:"#6cbc84",d:"#6a2f86",rb:"#eda030",i:"#ffd84a",st:"#8a4ab0",bl:"#4a8a3a",ink:"#12301c",beard:()=>{k.f("-36 4!, -28 18, -12 22, 0 19, 12 22, 28 18, 36 4!, 40 26, 28 44, 12 52, 0 62!, -12 52, -28 44, -40 26",HR,3.6,{sw:6},()=>{for(const x of[-18,0,18])k.b([[x,32,.5],[x*.8,44,2.4],[x*.4,54,.5]],"#8a82a0",.7)});k.b("-8 25 .5, 0 27.6 2.4, 8 25 .5","#d87a6a")},lip:()=>{},top:()=>{k.f("-64 -30!, -50 -50, -24 -62, 0 -66, 24 -62, 50 -50, 64 -30!, 44 -36, 30 -31, 14 -37, 0 -32, -14 -37, -30 -31, -44 -36",["#c490e4","#6a2f92","#301244"],4,{sw:6},()=>{for(const x of[-46,-30,-14,0,14,30,46])k.b([[x*.1,-65,.8],[x,-34,1.8]],"#301244",.7);for(const[x,y,c]of[[-34,-46,"#7ce08c"],[-14,-52,"#ff8aa4"],[14,-52,"#7ce08c"],[34,-46,"#ff8aa4"]])k.dot(x,y,3.6,c)});for(const x of[-62,-30,0,30,62])k.o(x,-29+(x%62?1:0),3.2,WH,1.8)}});
FF.kingfair=k=>lord(k,{k:"#e4705a",d:"#f0922c",rb:"#2f98a4",i:"#ffd84a",st:"#2fa582",bl:"#c02c20",ink:"#4a100c",beard:()=>{k.f("-5 32!, 0 34, 5 32!, 4 44, 0 54!, -4 44",HR,2.4,{sh:0});k.b("-1 21 2.4, -10 20 4, -20 26 .5","#1c1418");k.b("1 21 2.4, 10 20 4, 20 26 .5","#1c1418")},top:()=>k.q.at(40,38,.96,0,()=>{const W=["#ffffff","#fdf2e2","#ccb4a0"];k.m("8 -20, 14 -28, 22 -24, 20 -14",W,3);k.f("0 -24, 16 -20, 24 -6, 20 8, 8 20, 0 23, -8 20, -20 8, -24 -6, -16 -20",W,3.6,{},()=>{for(const x of[-9,0,9])k.b([[x,-26,3.4],[x*.9,-14,.6]],"#7a54a0");});k.r(9,-3,5.6,null,{});k.b("-3 6 .6, 0 8.6 4, 3 6 .6","#3a1a24");k.b("-6 13 .4, 0 11 1.8, 6 13 .4","#3a1a24")})});
FF.thunderduke=k=>{const T_=["#a4e8ec","#2f98a4","#0f4654"];for(const[x,y]of[[-52,-26],[52,-26],[-58,12],[58,12]]){k.o(x,y,13,RD,3.4);k.o(x,y,8.4,["#fffaf0","#f6e6c4","#d8b888"],2);k.b([[x-3,y+2,.4],[x-2,y-3,1.6],[x+3,y-2,1.4],[x+2,y+3,.4]],"#c8362c")}for(const[a,c]of[[-46,"#d63a30"],[46,"#d63a30"],[-24,"#fff8ea"],[24,"#fff8ea"],[0,"#f0b63e"]])k.q.at(a*.36,-24,1,a,()=>k.f("0 8!, 11 -14, 5 -32, 0 -40!, -5 -32, -11 -14",c,3.4,{sh:.2},()=>k.b("0 2 1.4, 0 -30 1.8","rgba(70,20,20,.4)")));
  k.f("0 -32, 25 -27, 38 -8, 39 14, 46 38!, 30 38, 20 54!, 0 46, -20 54!, -30 38, -46 38!, -39 14, -38 -8, -25 -27",T_,4,{sw:8},()=>k.b("-28 0 .6, -30 18 4.4, -24 34 .6","#d8fafa",.8));k.f("-34 -18!, 0 -31, 34 -18!, 33 -9!, 0 -21, -33 -9!",GD,2.8);k.oo(18.6,2,14.6,"#fff4d8",0,12.6);k.e(18.6,1,.96,"#f08a1c",{tilt:6,lid:.3});k.bb("5 -6 3, 19 -16 5.4, 35 -16 .8","#0c343e");k.f("0 2!, 15 11, 12 24, 0 50!, -12 24, -15 11",["#ffdc7c","#f0932a","#9a4810"],3.7,{},()=>k.b("-6 11 .4, -6 22 3.4, -1 38 .4","#fff8d0",.9));k.b("-11 22 .4, 0 27 2.6, 11 22 .4","#7a340c")};
FF.lightningmother=k=>k.lady({k:"#fff0e4",d:"#7a4ac0",c:"#ffe48a",i:"#8a52d6",l:"#c82c5a",s:"#b88cec",m:"#f0b63e",by:3},()=>{k.f("-34 -22!, -34 -42, -16 -52, 16 -52, 34 -42, 34 -22!, 0 -34",HR,3.8,{sw:6});for(const s of[-1,1]){k.gl(s*19,-42,20,"#ffe060",.6,"screen");k.o(s*19,-42,16,GD,3.6);k.o(s*19,-42,10,["#fffef0","#ffe9a0","#e8a83c"],2.2);k.b([[s*19-5,-39,.4],[s*19-3,-46,2.4],[s*19+4,-48,.4]],"#fff")}k.f("3 -65!, -6 -48, 1 -48, -4 -34!, 8 -52, 1 -52!",["#fffbd0","#ffd23c","#d88a1c"],2.6,{sh:0});k.f("-36 -26!, 0 -37, 36 -26!, 35 -18!, 0 -28, -35 -18!",GD,2.8)},()=>{k.b("-46 60 8, -62 6 9, -46 -46 7",INK_);k.b("46 60 8, 62 6 9, 46 -46 7",INK_);k.b("-46 60 4, -62 6 5, -46 -46 3","#b88cec");k.b("46 60 4, 62 6 5, 46 -46 3","#b88cec")});
FF.oldlaojun=k=>{k.q.at(46,20,1,22,()=>{k.f("0 44!, -10 12, -26 -6, -28 -30!, -16 -24, -12 -42!, -2 -30, 6 -46!, 12 -28, 24 -34!, 20 -8, 8 12",["#d8f49c","#74b83c","#2f6a24"],3.6,{sh:.2},()=>{for(const x of[-20,-8,5,17])k.b([[0,30,1],[x*.6,-4,2],[x,-26,.6]],"#2f6a24",.7)})});k.f("-58 66!, -46 48, 0 50, 46 48, 58 66!","#5a3a94",3.6);k.oo(36,4,7.4,"#f8cba4",3.2,12);k.f("-37 -4!, -44 14, -40 34!, -30 22, -30 0!",WH,3);k.f("37 -4!, 44 14, 40 34!, 30 22, 30 0!",WH,3);k.head("#fbd4b0",{f:"0 -52, 22 -48, 34 -32, 35 -10, 35 8, 28 26, 0 38, -28 26, -35 8, -35 -10, -34 -32, -22 -48",top:"-50 -14, 50 -14, 44 0, 16 -4, 0 2, -16 -4, -44 0",sc:"#c88a64",bl:.65});k.gl(-9,-32,15,"#ffffff",.9,"screen");for(const y of[-24,-18])k.b([[-13,y,.4],[0,y-2.6,1.8],[13,y,.4]],"#c8906c",.8);
  k.sh(15.6,3,17);k.f("-5 -4!, -14 -14, -28 -14, -40 2, -44 16!, -32 6, -20 -4",WH,2.8);k.f("5 -4!, 14 -14, 28 -14, 40 2, 44 16!, 32 6, 20 -4",WH,2.8);k.o(0,13,7,"#f4b48c",2.4,6);k.f("-32 16!, -16 24, 0 20, 16 24, 32 16!, 30 40, 14 54, 0 66!, -14 54, -30 40",WH,3.6,{sw:6},()=>{for(const x of[-16,0,16])k.b([[x,34,.5],[x*.8,48,2.2],[x*.4,58,.5]],"#b8ac98",.9)});k.b("-7 26 .5, 0 29.6 2.4, 7 26 .5","#8a2c24");for(const a of[-42,42,-20,20,0])k.q.at(a*.26,-49,1,a,()=>k.f("0 5!, 7 -5, 0 -16!, -7 -5",Math.abs(a)===42?JD:["#ffffff","#ffeccc","#e8a85a"],2.6,{sh:.16}));k.f("-13 -47!, 13 -47!, 12 -40!, -12 -40!",GD,2.4,{sh:0})};
FF.lijing=k=>{k.f("-60 66!, -48 46, 0 50, 48 46, 60 66!",RD,3.6);k.oo(37,4,7,"#f4c494",3.2,11);k.head("#f8cfa0",{f:"0 -34, 23 -30, 34 -14, 35 4, 31 20, 18 34, 0 40, -18 34, -31 20, -35 4, -34 -14, -23 -30",blush:"#e8602c"});k.e(15.6,3,.88,"#8a4a1c",{tilt:5,lid:.36});k.bb("4 -5 2.4, 15 -13 5.4, 32 -12 .7","#1c1418");k.no("#8a4438",14);k.f("-12 22!, 0 19, 12 22!, 24 26, 22 44, 10 56, 0 66!, -10 56, -22 44, -24 26",HR,3.4,{sw:6},()=>{for(const x of[-11,0,11])k.b([[x,34,.5],[x*.8,48,2.2],[x*.3,58,.5]],"#8a82a0",.7)});k.b("-30 8 4, -30 26 4, -22 34 1","#1c1418");k.b("30 8 4, 30 26 4, 22 34 1","#1c1418");k.b("-7 25 .5, 0 27.4 2.2, 7 25 .5","#d8705c");
  k.f("-37 -8!, -37 -30, -20 -44, 0 -48, 20 -44, 37 -30, 37 -8!, 20 -20, 0 -24, -20 -20",GD,3.9,{sw:7},()=>k.b("-28 -20 .6, -20 -35 4.4, -2 -41 .6","#fffce0",.9));for(const[x,y,a,z]of[[-26,-36,-34,.8],[26,-36,34,.8],[-13,-44,-16,.9],[13,-44,16,.9],[0,-46,0,1.1]])k.q.at(x,y,z,a,()=>k.f("-7 6!, -8 -6, 0 -20!, 8 -6, 7 6!",["#ffd070","#f0762a","#a83018"],3,{sh:.16}));k.f("-40 -12!, 0 -28, 40 -12!, 39 -3!, 0 -18, -39 -3!",["#fffbd8","#f8d060","#a8701c"],3);k.o(0,-23,5.4,RD,2.4);
  k.q.at(-44,28,.92,-4,()=>{k.f("-3 -52!, 0 -62!, 3 -52!",GD,2.4,{sh:0});for(const[y,w]of[[-44,9],[-28,13],[-11,17],[7,21]]){k.f(S([[-w*.6,y],[w*.6,y],[w*.66,y+11],[-w*.66,y+11]].map(p=>{p.c=true;return p})),["#fffaf0","#f4d8a4","#b8884c"],2.4,{sh:0});k.f(S([[-w*.3,y-8],[w*.3,y-8],[w*1.05,y+1],[w*1.2,y-3],[w,y+4],[-w,y+4],[-w*1.2,y-3],[-w*1.05,y+1]].map(p=>{p.c=true;return p})),JD,2.8,{sh:0})}k.f("-22 18!, 22 18!, 25 28!, -25 28!",GD,2.8,{sh:0})})};

/* paper, a breath of colour of the kingdom, the head, a quiet edge */
const WASH={0:"#8cc0d8",1:"#f0a86c",2:"#f0cc74",3:"#a8cce0",4:"#ccd880",5:"#e4b890",6:"#a4cca0",7:"#f8b8a4",8:"#e4b4dc",10:"#f8dc90"};
ffPaint=(id,z=192)=>{
  const c=soft(z),g=c.getContext("2d"),K=FFKING[id];
  if(K){const p=portrait(K[0]),u=p.width/256;g.imageSmoothingQuality="high";g.drawImage(p,(K[1]-K[3]/2)*u,(K[2]-K[3]/2)*u,K[3]*u,K[3]*u,0,0,z,z);return c}
  const t=NB.foes&&NB.foes.types&&NB.foes.types[id],w=WASH[t?t.region:7]||"#d8c8a4",k=z/128,s=hash("ff"+id);
  g.save();g.scale(.5,.5);g.translate(-(s%200),-((s>>>7)%200));g.fillStyle=g.createPattern(paperTile(),"repeat");g.fillRect(0,0,900,900);g.restore();g.setTransform(k,0,0,k,0,0);
  g.save();g.globalCompositeOperation="multiply";const M=g.createRadialGradient(64,60,14,64,64,92);M.addColorStop(0,css(w,.35));M.addColorStop(1,css(w,1));g.fillStyle=M;g.fillRect(0,0,128,128);g.restore();
  const o=soft(z),h=o.getContext("2d");h.setTransform(k,0,0,k,64*k,64*k);h.lineJoin="round";const q=PFK.hand(h,k);h.scale(.94,.94);h.translate(0,2);FF[id](kit(q));
  /* a pale edge between the head and the paper, then the head */
  g.save();g.shadowColor="rgba(60,40,30,.55)";g.shadowBlur=5*k;g.shadowOffsetY=1.6*k;g.setTransform(1,0,0,1,0,0);g.drawImage(o,0,0);g.restore();
  const G=g.createLinearGradient(0,0,90,128);G.addColorStop(0,"rgba(255,250,230,.16)");G.addColorStop(.5,"rgba(255,250,230,0)");G.addColorStop(1,"rgba(60,34,40,.2)");g.fillStyle=G;g.fillRect(0,0,128,128);return c};
}
/* every foe that brings no picture of its own gets its small face; the target frame asks the entity for .icon. Kings are never shown there: their pictures
   are painted when somebody asks for "foe:<king>". The large faces of the talks of this kingdom are painted while the screen is dark between two rooms */
{
const TALK={0:["goldfish"],1:["bull"],2:["brows"],3:["greenlion"],4:["hundredeyes"],5:["azurelion","whiteelephant","goldenroc"],6:["silverhorn","goldhorn"],7:["macaque","buddha"],8:["liangqueen","scorpionlady"]};
let n=0,dark=0;const done=new Set();
NB.on("frame",dt=>{
  const F=NB.foes;if(!F||!F.types)return;
  const l=NB.ents||[];if(!n){n=1;for(const k in F.types){const t=F.types[k];if(!t.icon&&!t.boss&&t.role!=="boss"&&hasFoe(k))t.icon={glyph:"foe:"+k,school:""}}}
  for(const e of l)if(e.foe&&!e.icon&&e.def&&e.def.icon)e.icon=e.def.icon;
  const G=NB.game;if(!G||!G.fading){dark=0;return}dark+=typeof dt==="number"?dt:.016;if(dark<.2)return;
  const s=NB.run&&NB.run.state,w=s&&TALK[s.region];if(w)for(const id of w)if(PF[id]&&!done.has(id)){done.add(id);try{portraitUrl(id)}catch(e){}return}
});
}
/* ================================================================ rice paper, ink and one cinnabar seal: sheets, bars, slots, the gourd, the logo */
const RIM={bronze:["#8b8073","#2b2622","#14110f"],brass:["#efd28a","#c08e2c","#6b4a10"],iron:["#d6ccba","#a59a88","#6a6156"],worn:["#b9ae9c","#7c746a","#3a3532"],fine:["#9cc4ae","#3a7a5e","#1d4434"],storied:["#e6a393","#b0432f","#63190f"],oathbound:["#f2d88c","#c08a1e","#6b4708"],wax:["#e08a74","#b8321f","#5e140b"]};
const RARE=["worn","fine","storied","oathbound"];
/* the edge of a hand made sheet: nearly straight, never quite */
function sheetP(x,y,w,h,r,amp){const p=new Path2D(),n=(l)=>Math.max(2,Math.round(l/(amp*11)));let first=true;const go=(x0,y0,x1,y1,nx,ny)=>{const k=n(Math.hypot(x1-x0,y1-y0));for(let i=0;i<k;i++){const t=i/k,q=(i?r()-.5:-.2)*amp*1.5;p[first?"moveTo":"lineTo"](x0+(x1-x0)*t+nx*q,y0+(y1-y0)*t+ny*q);first=false}};go(x,y,x+w,y,0,1);go(x+w,y,x+w,y+h,1,0);go(x+w,y+h,x,y+h,0,1);go(x,y+h,x,y,1,0);p.closePath();return p}
/* a round blot of wet ink: prayer beads, charges, marks */
function bead(g,x,y,r,m){g.fillStyle=css(INK,.92);g.fill(circ(x+r*.06,y+r*.08,r*1.2,r*1.14));const q=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);q.addColorStop(0,css(mix(m[0],m[1],.35)));q.addColorStop(.7,css(m[1]));q.addColorStop(1,css(mix(m[1],m[2],.5)));g.fillStyle=q;g.fill(circ(x,y,r*.98))}
/* a cord drawn with the tip of the brush */
function cord(g,x1,y1,x2,y2,w,seed=1,m=RIM.bronze){const r=NB.rng(seed),L=Math.hypot(x2-x1,y2-y1),k=Math.max(2,Math.round(L/60)),nx=-(y2-y1)/L,ny=(x2-x1)/L,P=[];for(let i=0;i<=k;i++){const t=i/k,q=i%k?(r()-.5)*w*.5:0;P.push([x1+(x2-x1)*t+nx*q,y1+(y2-y1)*t+ny*q,w*(.42+r()*.24)])}hairs(g,r,P,m[1],{dry:.02,gap:.004,s:.7})}
/* three loops and a tassel in red silk, written in one go; box about 40 wide */
function knot(g,x,y,s,o={}){
  const m=o.m||RIM.wax,r=NB.rng(6),h=o.tassel??20;g.save();g.translate(x,y);g.scale(s,s);
  if(h)for(let i=-3;i<4;i++)hairs(g,r,[[i*.6,9,1.6],[i*1.3,14+h*.4,1.7],[i*1.7+(r()-.5)*2,12+h*(.9+r()*.25),.8]],mix(m[1],m[2],r()*.5),{dry:.12,s:.6});
  for(const q of[[[0,4,2],[-14,-1,3.2],[-13,-13,2.8],[-3,-8,2.4],[1,4,2]],[[0,4,2],[14,-1,3.2],[13,-13,2.8],[3,-8,2.4],[-1,4,2]],[[-2,4,2],[-6,-14,2.8],[0,-20,3],[6,-14,2.8],[2,4,2]]])hairs(g,r,q,m[1],{dry:.04,gap:.01,s:.6});
  g.fillStyle=css(m[1]);g.fill(circ(0,6,4.6,4));g.strokeStyle=css(m[2],.8);g.lineWidth=.9;g.stroke(circ(0,6,4.6,4));g.restore();
}
/* the painter's seal: five small peaks cut into cinnabar */
function sealMark(g,x,y,s,seed=3){const r=NB.rng(seed);g.save();g.translate(x,y);g.rotate(-.03);g.scale(s/40,s/40);const p=sheetP(0,0,40,40,r,1.5);g.fillStyle=css(CIN,.93);g.fill(p);g.save();g.clip(p);for(let i=0;i<26;i++){g.fillStyle=r()<.5?"rgba(240,230,210,.16)":"rgba(90,10,4,.16)";g.fill(circ(r()*40,r()*40,.6+r()*2.4,.5+r()*1.2))}g.restore();g.strokeStyle="#f3e8d2";g.lineCap="round";g.lineWidth=3.1;g.stroke(P2("M7.6 31.5L7.8 22M14 31.5L13.8 13.6M20.4 31.5L20.2 7.6M26.8 31.5L26.6 13.6M33 31.5L32.8 21.6"));g.lineWidth=2.4;g.stroke(P2("M5.6 34.2Q20 32.6 35 34"));g.restore()}
/* a frame of four brush strokes that do not quite meet */
function inkFrame(g,x,y,w,h,W,col,r,o={}){
  const e=o.e??W*1.1,j=()=>(r()-.5)*W*.9,S=(x0,y0,x1,y1,k)=>{const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/(W*42))),P=[[x0,y0,W*k*1.05]];for(let i=1;i<n+1;i++){const t=i/(n+1);P.push([x0+(x1-x0)*t+(y1===y0?0:j()*.5),y0+(y1-y0)*t+(x1===x0?0:j()*.5),W*k*(.62+r()*.62)])}P.push([x1,y1,W*k*.55]);hairs(g,r,P,col,{dry:o.dry??.16,gap:o.gap??.03,s:o.s||.8,a:o.a??.95})};
  S(x-e+j(),y+j()*.4,x+w+e*.4,y+j()*.4,o.top??1);S(x+w+j()*.4,y-e*.7,x+w+j()*.4,y+h+e*.6,o.right??.8);S(x+j()*.4,y-e*.5,x+j()*.4,y+h+e*.9,o.left??1.05);S(x-e*.5,y+h+j()*.4,x+w+e*1.3,y+h+j()*.4,o.bottom??1.25);
}
const paperFill=(g,u,seed=0)=>{const p=g.createPattern(paperTile(),"repeat"),k=Math.max(.5,u*.62);p.setTransform(new DOMMatrix([k,0,0,k,-(seed%300),-((seed>>>8)%300)]));return p};
/* far hills in very thin wash, for the foot of a large sheet */
function hills(g,x,y,w,h,r,col,a){for(let i=0;i<3;i++){const p=new Path2D(),b=y+h*(.42+i*.2),A=h*(.34-i*.07),f=1.6+r()*1.6,q=r()*6;p.moveTo(x,y+h);for(let k=0;k<=60;k++){const t=k/60;p.lineTo(x+w*t,b-A*Math.max(0,Math.sin(t*f*3+q)*.6+Math.sin(t*f*7+q*2)*.28+Math.sin(t*31+q)*.07)*(.35+t*.75))}p.lineTo(x+w,y+h);p.closePath();const L=g.createLinearGradient(0,b-A,0,b+h*.3);L.addColorStop(0,css(col,a*(.55+i*.25)));L.addColorStop(1,css(col,0));g.fillStyle=L;g.fill(p)}}
/* a full stroke of a wide brush with writing on it: the one red button of a screen */
function redStroke(g,x,y,w,h,u,r,col=CIN,ex=1){
  const d=mix(col,INK,.12),p=sheetP(x+1.5*u,y+2*u,w-3*u,h-4*u,r,2.6*u);g.save();g.lineJoin="round";g.save();g.shadowColor="rgba(50,24,10,.4)";g.shadowBlur=7*u*g.getTransform().a;g.shadowOffsetY=2.4*u*g.getTransform().a;g.fillStyle=css(d);g.fill(p);g.restore();
  for(let i=0;i<9;i++){const yy=y+h*(.1+i*.1)+(r()-.5)*2*u;hairs(g,r,[[x+w*.7,yy,3.4*u],[x+w-2*u,yy,3.6*u],[x+w+(5+r()*9)*ex*u,yy-1.4*u,2.2*u]],d,{dry:.5,gap:.1,s:.9*u});hairs(g,r,[[x+w*.2,yy,3*u],[x+u,yy,3.4*u],[x-(2+r()*4)*ex*u,yy+u,2*u]],d,{dry:.4,gap:.08,s:.9*u})}
  g.save();g.clip(p);for(let i=0;i<34;i++){const yy=y+r()*h,x0=x+r()*w*.8-10*u,l=(40+r()*90)*u;brush(g,r,x0,yy,x0+l,yy+(r()-.5)*3*u,(2+r()*6)*u,r()<.42?mix(col,"#f0b090",.16):mix(col,INK,.34),.2)}g.restore();g.restore();
}
/* one sheet. sizes in css px, u = px per 1/16 em. o: rim, t(hickness of the line), alpha, studs:0 = small sheet, seed, glow (+gy) = wash of colour, scroll, seal, tone (red = the filled stroke) */
function plate(g,x,y,w,h,u,o={}){
  const m=RIM[o.rim]||o.rim||RIM.bronze,seed=o.seed||hash(Math.round(w/u)+"x"+Math.round(h/u)),r=NB.rng(seed),T=g.getTransform().a,al=o.alpha??1,small=o.studs===0||h<90*u;
  if(o.tone){const[hu,sa,va]=hsv(o.tone);if((hu<16||hu>345)&&sa>.6&&va>.4){redStroke(g,x,y,w,h,u,r);return}}
  const wob=(small?.9:1.5)*u,out=sheetP(x,y,w,h,r,wob);
  g.save();g.lineJoin="round";
  if(o.scroll)for(const k of[0,1]){const yy=k?y+h:y,z=k?1.12:1;g.save();g.fillStyle="#2a221c";g.fill(P2("M"+(x-9*u)+" "+(yy-4.4*u*z)+"h"+(w+18*u)+"v"+8.8*u*z+"h"+-(w+18*u)+"z"));const L=g.createLinearGradient(0,yy-4.4*u,0,yy+4.4*u);L.addColorStop(0,"rgba(255,240,214,.34)");L.addColorStop(.45,"rgba(255,240,214,0)");g.fillStyle=L;g.fillRect(x-9*u,yy-4.4*u,w+18*u,8*u);for(const s of[-1,1]){const xx=s<0?x-9.6*u:x+w+9.6*u;g.fillStyle=css(k?CIN:"#2a221c");g.fill(circ(xx,yy,3.4*u,5.6*u*z))}g.restore()}
  if(o.shadow!==0){g.save();g.shadowColor="rgba(48,32,14,"+(small?.42:.5)*al+")";g.shadowBlur=(small?6:15)*u*T;g.shadowOffsetY=(small?1.8:4.4)*u*T;g.fillStyle=css(PAPER2,Math.max(.4,al));g.fill(out);g.restore()}
  g.save();if(al<1){g.globalCompositeOperation="destination-out";g.fill(out);g.globalCompositeOperation="source-over";g.globalAlpha=al}
  g.fillStyle=paperFill(g,u,seed);g.fill(out);g.globalAlpha=1;g.clip(out);
  /* age: the sheet is a little darker where hands have held it */
  const v=g.createRadialGradient(x+w*.46,y+h*.42,Math.min(w,h)*.3,x+w/2,y+h/2,Math.max(w,h)*.72);v.addColorStop(0,"rgba(122,92,48,0)");v.addColorStop(1,"rgba(122,92,48,.2)");g.fillStyle=v;g.fillRect(x,y,w,h);
  g.globalCompositeOperation="multiply";
  const rare=o.rim==="fine"||o.rim==="storied"||o.rim==="oathbound"||o.rim==="wax",wc=rare?m[1]:"#6d6358";
  if(o.glow){/* a wet wash behind the picture, run out into the paper */const cx=x+w*.5,cy=y+h*(o.gy??.26),R=Math.min(w*.62,h*.5),c=RARE.includes(o.rim)?m[1]:inkC(o.glow),a=o.rim==="worn"?.2:.4;for(let i=0;i<4;i++){const px=cx+(r()-.5)*w*.3,py=cy+(r()-.5)*R*.35,q=R*(.62+r()*.5),e=g.createRadialGradient(px,py,q*.1,px,py,q);e.addColorStop(0,css(c,a*.42));e.addColorStop(.62,css(c,a*.34));e.addColorStop(.9,css(c,a*.42));e.addColorStop(1,css(c,0));g.fillStyle=e;const b=new Path2D(),f=r()*6,f2=r()*6;for(let k=0;k<=60;k++){const t=k/60*6.283,d=q*(.86+.1*Math.sin(t*3+f)+.05*Math.sin(t*8+f2)+.02*Math.sin(t*23+f)),X=px+Math.cos(t)*d*1.25,Y=py+Math.sin(t)*d*.82;b[k?"lineTo":"moveTo"](X,Y)}b.closePath();g.fill(b)}}
  else if(rare){const L=g.createLinearGradient(x,y,x+Math.min(w,240*u),y);L.addColorStop(0,css(wc,.36));L.addColorStop(.42,css(wc,.14));L.addColorStop(1,css(wc,0));g.fillStyle=L;g.fillRect(x,y,w,h)}
  if(!small&&!o.glow&&w>230*u&&h>200*u){hills(g,x,y+h-Math.min(170*u,h*.42),w,Math.min(170*u,h*.42),r,"#5a554c",.13)}
  g.globalCompositeOperation="source-over";g.restore();
  /* the line */
  const W=(small?1.5:2.5)*u*Math.max(.8,(o.t??4.5)/4.2),q=(small?2.6:5.4)*u,c=o.rim==="iron"?"#8d8373":o.rim==="worn"?"#5d554b":rare||o.rim==="brass"?mix(m[1],INK,.18):INK2;
  inkFrame(g,x+q,y+q,w-2*q,h-2*q,W,c,r,small?{e:q*.5,bottom:1.5,top:.8}:{e:q*.8});
  if(!small&&!o.glow&&w>230*u){/* a hair line inside, as mounted pictures have */g.strokeStyle=css(INK2,.28);g.lineWidth=.8*u;const i=q+5*u;g.strokeRect(x+i,y+i,w-2*i,h-2*i)}
  if(o.seal??(!small&&!o.glow&&w>230*u&&h>200*u)){const s=17*u;sealMark(g,x+w-s-12*u,y+h-s-11*u,s,seed%97+1)}
  g.restore();
}
/* keeps a painted canvas behind an element and repaints it when the element changes size */
const skins=new Map(),PAD=16;
const ro=new ResizeObserver(l=>{for(const e of l)paintSkin(e.target)});
function paintSkin(el){
  const s=skins.get(el);if(!s)return;const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;const dpr=Math.min(2,devicePixelRatio||1),key=w+"|"+h+"|"+dpr+"|"+U;if(s.key===key)return;s.key=key;
  const u=U/16,pd=Math.ceil(PAD*u);s.c.width=Math.round((w+pd*2)*dpr);s.c.height=Math.round((h+pd*2)*dpr);s.c.style.cssText="left:"+-pd+"px;top:"+-pd+"px;width:"+(w+pd*2)+"px;height:"+(h+pd*2)+"px";
  const g=s.c.getContext("2d");g.scale(dpr,dpr);g.translate(pd,pd);if(typeof s.o==="function")s.o(g,w,h,u);else{plate(g,0,0,w,h,u,s.o);}
}
function skin(el,o){let s=skins.get(el);if(!s){s={c:cv(1),o,key:""};s.c.className="skin";el.classList.add("skinned");el.prepend(s.c);skins.set(el,s);ro.observe(el)}else{s.o=o;s.key=""}if(el.isConnected)paintSkin(el);return el}
function unskin(root){for(const el of[...skins.keys()])if(root===el||root.contains(el)){ro.unobserve(el);skins.delete(el)}}


/* bar filling: one loaded brush drawn from left to right, in a pigment dark enough to write on */
function barFill(c,w,h,col,dpr,seed=3){
  c.width=Math.max(2,Math.round(w*dpr));c.height=Math.max(2,Math.round(h*dpr));const g=c.getContext("2d"),W=c.width,H=c.height,r=NB.rng(seed),a=barC(col);
  g.fillStyle=css(a);g.fillRect(0,0,W,H);for(let i=0;i<W/9;i++){const x=r()*W,y=r()*H,l=H*(1+r()*4);brush(g,r,x-l,y,x+l,y+(r()-.5)*H*.12,H*(.1+r()*.3),r()<.42?mix(a,"#f2dcc0",.13+r()*.1):mix(a,INK,.2+r()*.3),.34)}
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,"rgba(255,240,214,.15)");q.addColorStop(.2,"rgba(255,240,214,0)");q.addColorStop(.7,"rgba(20,10,4,0)");q.addColorStop(1,"rgba(20,10,4,.32)");g.fillStyle=q;g.fillRect(0,0,W,H);
}
/* the trough of a bar: one dark stroke with pointed ends, on its own strip of paper so it stands on any ground */
const barP=(x,y,w,h,k)=>polyP([[x+k,y],[x+w-k,y],[x+w,y+h/2],[x+w-k,y+h],[x+k,y+h],[x,y+h/2]]);
function trough(g,x,y,w,h,u,m=RIM.bronze,bare){
  const k=Math.min(h*.42,9*u),r=NB.rng(Math.round(w)+7);g.save();g.lineJoin="round";
  if(!bare){g.fillStyle=css(PAPER,.94);g.strokeStyle=css(PAPER,.94);g.lineWidth=5.6*u;g.stroke(barP(x-2*u,y-1.6*u,w+4*u,h+3.2*u,k+u))}
  const p=barP(x-2.6*u,y-2*u,w+5.2*u,h+4*u,k+u);g.fillStyle="#1b1714";g.fill(p);g.strokeStyle=css(m===RIM.brass||m===RIM.wax?m[1]:"#14110f");g.lineWidth=1.3*u;g.stroke(p);
  hairs(g,r,[[x+w*.72,y+h+2*u,1.6*u],[x+w,y+h+2.2*u,1.8*u],[x+w+7*u,y+h*.86,1*u]],INK,{dry:.4,s:.7*u});hairs(g,r,[[x+k,y-2*u,1.6*u],[x-2*u,y+h*.2,1.5*u],[x-6*u,y+h*.62,.8*u]],INK,{dry:.3,s:.7*u});g.restore();
}
/* square slot: a small sheet with a brush frame; the frame colour and the dots in the corner tell the kind */
const sfCache={},slotP=NB.rng(19),SLOT=sheetP(2.6,2.6,58.8,58.8,slotP,1.1);
function slotFrame(px,kind="bronze"){
  const k=px+kind;if(sfCache[k])return sfCache[k];const c=cv(px),g=c.getContext("2d"),s=px/64,m=RIM[kind]||RIM.bronze,r=NB.rng(hash(kind)+5);g.scale(s,s);
  const col=kind==="bronze"?INK:kind==="iron"?"#8d8373":kind==="worn"?"#5d554b":m[1],W=kind==="iron"?2.6:kind==="brass"||kind==="oathbound"?4.4:3.6;
  if(kind!=="iron"&&kind!=="bronze"&&kind!=="worn")inkFrame(g,3.2,3.2,57.6,57.6,W+2.4,INK,r,{e:1,dry:.04,gap:.004,a:.9});
  inkFrame(g,3.4,3.4,57.2,57.2,W,col,NB.rng(hash(kind)+5),{e:1.4,dry:.1,gap:.02,bottom:1.2});
  const n=RARE.indexOf(kind);for(let i=0;i<n;i++){g.fillStyle=css(PAPER);g.fill(circ(11+i*8,11,4.4));g.fillStyle=css(m[1]);g.fill(circ(11+i*8,11,3))}
  return sfCache[k]=c;
}
const slotHole=s=>xf(SLOT,new DOMMatrix([s,0,0,s,0,0]));

/* the gourd in two states: bare drawing and filled with golden wash. 128 x 140 box */
const gourdSheets={};
function gourdSheet(px,full){
  const k=px+(full?"f":"c");if(gourdSheets[k])return gourdSheets[k];const S=NB.SCHOOLS.radiant,s=px/128,c=soft(px,px*140/128),g=c.getContext("2d"),r=NB.rng(77);g.scale(s,s);
  inkCtx(S,"radiant",.7,()=>{const put=(p,m,o)=>form(g,r,p,mat(m,S),o);
    put(P2("M62 3L70 1L71 16L58 16Z"),"wood",{n:4,ink:2.2});put(P2("M66 14C78 3 96 5 103 14C94 21 79 23 66 14Z"),"leaf",{n:6,ink:2});put(P2(GOURD),full?["#ffe39a","#e8a52c","#a85c14"]:["#fdf6e4","#d8ccb2","#8f8370"],{n:46,b:[22,12,106,130],ink:3.2,edge:2.8});
    g.save();g.clip(P2(GOURD));const gc=full?"#8a2a10":"#4a423a",ga=full?.7:.5;for(const q of[[40,104,9,1],[88,104,9,-1],[52,38,6,1],[77,38,6,-1]])line(g,curlD(...q),2,gc,ga);line(g,"M22 122Q64 134 106 122M24 84Q64 72 104 84",1.6,gc,ga);line(g,"M34 88C28 98 29 110 36 119",5,"#ffffff",.8);line(g,"M48 29C44 36 44 42 48 48",3.6,"#ffffff",.8);g.restore()});
  weather(c,77,{wob:1.6,dry:.8});return gourdSheets[k]=c;
}
function gourdCord(g){const r=NB.rng(4);for(const q of[[[82,68,3],[91,80,3.6],[91,92,3],[98,101,1.6]],[[78,70,3],[83,83,3.4],[81,95,3],[86,107,1.4]]])hairs(g,r,q,CIN,{dry:.1,s:.7});const p=P2("M45 57Q64 66 83 57L84 68Q64 78 44 68Z");g.fillStyle=css(CIN);g.fill(p);contour(g,p,1.6,INK,.9);g.fillStyle=css("#7a1a0c",.6);g.fill(P2("M46 66Q64 76 83 66L84 68Q64 78 44 68Z"))}

/* ---- logo: letters written with a wide brush for this game, before five stone fingers in mist ---- */
/* a stroke of a flat brush: points with widths, pressed at the start, lifted at the end */
function strokeP(pts){
  const P=[],n=pts.length;for(let i=0;i<n-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)];for(let j=0;j<12;j++){const t=j/12,t2=t*t,t3=t2*t;P.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}P.push(pts[n-1]);
  const A=[],B=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=Math.max(.4,P[i][2])/2;A.push([P[i][0]-dy/l*w,P[i][1]+dx/l*w]);B.push([P[i][0]+dy/l*w,P[i][1]-dx/l*w])}
  return polyP(A.concat(B.reverse()));
}
/* capitals on a 100 high box; every entry: width, strokes of [x,y,w] */
const LET={
 T:[84,[[[-2,17,5],[8,9,17],[44,7,13],[80,3,15],[88,8,4]],[[42,2,8],[43,16,22],[42,60,19],[42,88,22],[40,103,5]]]],
 H:[88,[[[14,-3,6],[16,10,22],[15,56,18],[14,88,21],[9,103,5]],[[74,-6,5],[73,10,22],[73,56,19],[74,88,22],[79,104,5]],[[10,53,6],[30,50,13],[56,47,11],[80,46,6]]]],
 E:[70,[[[14,-2,6],[16,10,22],[15,56,18],[15,88,21],[11,101,8]],[[8,10,8],[34,8,14],[60,3,15],[68,9,4]],[[14,52,8],[34,49,12],[56,45,12],[61,49,4]],[[8,92,10],[36,93,15],[62,89,18],[74,82,4]]]],
 I:[34,[[[14,-4,6],[17,10,23],[16,56,18],[17,88,22],[14,104,5]]]],
 G:[90,[[[80,24,4],[77,9,18],[54,2,13],[26,14,17],[11,48,22],[24,84,19],[52,97,15],[76,86,14],[80,76,8]],[[79,52,8],[78,66,21],[78,88,18],[76,104,5]],[[50,57,5],[64,54,12],[90,50,12],[95,54,4]]]],
 Y:[84,[[[0,-4,5],[8,8,22],[26,34,18],[43,54,16]],[[86,-6,4],[78,6,17],[60,34,14],[43,56,15]],[[43,48,14],[43,66,20],[42,88,22],[39,104,5]]]],
 F:[68,[[[14,-2,6],[16,10,22],[15,56,18],[14,88,21],[10,105,5]],[[8,10,8],[34,8,14],[62,2,16],[70,9,4]],[[14,54,8],[34,51,13],[55,47,13],[61,52,4]]]],
 R:[86,[[[14,-3,6],[16,10,22],[15,56,18],[14,88,21],[9,104,5]],[[8,9,8],[36,3,14],[64,12,20],[64,34,20],[42,50,13],[20,53,6]],[[34,50,8],[50,66,18],[68,88,21],[92,104,5]]]],
 S:[74,[[[68,20,4],[63,7,17],[40,1,13],[16,14,18],[18,34,20],[42,48,19],[62,66,21],[56,88,18],[32,98,14],[10,88,16],[3,74,4]]]],
 A:[92,[[[48,-6,5],[40,16,15],[24,60,15],[12,88,18],[-3,103,5]],[[42,-4,8],[52,16,21],[68,60,21],[78,88,23],[92,104,5]],[[18,66,5],[36,62,11],[62,60,11],[72,61,4]]]],
 L:[68,[[[14,-4,6],[16,10,22],[15,56,18],[15,88,21],[11,101,8]],[[8,92,10],[36,93,15],[62,88,19],[75,80,4]]]],
 "-":[40,[[[2,56,5],[14,52,15],[32,48,14],[40,50,4]]]]};
function word(t,x,y,s,gap=8){const p=new Path2D();let cx=x;for(const ch of t){const L=LET[ch];if(L){for(const d of L[1])p.addPath(strokeP(d),new DOMMatrix([s,0,0,s,cx,y]));cx+=(L[0]+gap)*s}else cx+=40*s}return p}
const wordW=(t,s,gap=8)=>[...t].reduce((a,ch)=>a+(LET[ch]?LET[ch][0]+gap:40),-gap)*s;
/* one word, stroke by stroke: a wet body, then the hairs that run dry */
function inkWord(g,t,x,y,s,gap,r,o={}){
  let cx=x;const col=o.col||INK;for(const ch of t){const L=LET[ch];if(!L){cx+=40*s;continue}
    for(const d of L[1]){const pts=d.map(q=>[cx+q[0]*s,y+q[1]*s,q[2]*s*(o.w||1)]),n=pts.length;
      const cut=Math.max(2,n-1),body=pts.slice(0,cut);g.fillStyle=css(col,.96);if(n>2){const e=pts[cut-1],z=pts[cut];body.push([lerp(e[0],z[0],.35),lerp(e[1],z[1],.35),e[2]*.72]);g.fill(strokeP(body.map((q,i)=>[q[0],q[1],q[2]*.86])))}
      hairs(g,r,pts.map((q,i)=>[q[0],q[1],q[2]*1.04]),col,{dry:o.dry??.26,gap:o.gap??.05,s:o.hair||1.5,m:12})}
    cx+=(L[0]+gap)*s}
}
function paintLogo(px){
  const W=740,H=560,c=soft(px,px*H/W),g=c.getContext("2d"),r=NB.rng(31),s=px/W;g.scale(s,s);g.translate(50,60);
  /* the sun: one flat round of cinnabar */
  const sun=sheetP(0,0,1,1,r,1);{const p=new Path2D();for(let k=0;k<=90;k++){const a=k/90*6.283,d=70*(1+.012*Math.sin(a*5)+.008*Math.sin(a*17+1)+.006*Math.sin(a*31));p[k?"lineTo":"moveTo"](424+Math.cos(a)*d,96+Math.sin(a)*d)}p.closePath();const q=g.createRadialGradient(400,70,8,424,96,74);q.addColorStop(0,css("#cf4a30",.9));q.addColorStop(.8,css(CIN,.95));q.addColorStop(1,css("#97210f",.95));g.fillStyle=q;g.fill(p)}
  /* five fingers of rock: wash, dry texture strokes, moss dots; the feet are lost in mist */
  const F=[[186,170,40,-13,1],[258,84,43,-5,2],[330,30,46,1,3],[400,92,41,7,4],[462,186,37,16,5]];
  for(const i of[1,3,2,0,4]){const[x,y,w,a,sd]=F[i],h=322-y,q=NB.rng(sd*17),L=[],R=[],n=12,o=soft(px*.62,px*.8),f=o.getContext("2d");f.scale(s,s);f.translate(150,40);
    for(let k=0;k<=n;k++){const t=k/n,ww=w*(.5+.5*Math.min(1,t*3.2))*(1+.12*t);L.push([-ww-(q()-.35)*w*.22,h*(.05+t*.95)]);R.push([ww*.94+(q()-.35)*w*.22,h*(.045+t*.95)])}
    const path=polyP([...L.slice().reverse(),[-w*.36,-h*.012],[-w*.04,-h*.045-3],[w*.3,-h*.014],...R]);
    f.fillStyle="#efe6d3";f.fill(path);f.save();f.clip(path);let u=f.createLinearGradient(-w,0,w*1.1,h*.2);u.addColorStop(0,"rgba(120,112,100,.18)");u.addColorStop(.45,"rgba(92,86,76,.42)");u.addColorStop(1,"rgba(36,32,28,.86)");f.fillStyle=u;f.fillRect(-w*1.6,-h*.2,w*3.4,h*1.4);
    for(let k=0;k<26;k++){const cx=(-.95+q()*1.9)*w,cy=h*(-.02+q()*.62),l=h*(.06+q()*.16),z=(cx/w+1)/2;hairs(f,q,[[cx,cy,1.4],[cx+(q()-.5)*6,cy+l*.5,3+q()*6*z],[cx+(q()-.5)*12,cy+l,1.2]],mix(INK,"#6a625a",q()*.5*(1-z)),{dry:.6,gap:.16,s:1.1,a:.5+z*.4})}
    for(let k=0;k<5;k++){let cx=(-.6+k*.3)*w+(q()-.5)*8,cy=h*(.03+q()*.12);const P=[[cx,cy,2]];for(let j=0;j<4;j++){cx+=(q()-.45)*11;cy+=h*(.07+q()*.09);P.push([cx,cy,2+q()*2.6])}hairs(f,q,P,INK,{dry:.35,gap:.1,s:.9,a:.8})}f.restore();
    const edge=(A,k)=>hairs(f,q,A.map((p,j)=>[p[0],p[1],(j<2?3:4.6-j*.24)*k]),INK,{dry:.35,gap:.05,s:.9});edge([[-w*.04,-h*.045-3],[-w*.36,-h*.012],...L],1);edge([[-w*.1,-h*.045-2],[w*.3,-h*.014],...R],1.35);
    for(let k=0;k<13;k++){const t=q(),m=q()<.5;f.fillStyle=css(INK,.6+q()*.35);const p=m?L:R,z=p[Math.min(n,(t*7)|0)];f.fill(circ(z[0]+(q()-.5)*7,z[1]+(q()-.5)*9,1.6+q()*2.6,1.2+q()*1.6))}
    if(i===2||i===0){/* a pine that holds on */const tx=i===2?w*.62:-w*.6,ty=i===2?-h*.0:h*.06,d=i===2?1:-1;hairs(f,q,[[tx-d*16,ty+16,4],[tx,ty+4,3.4],[tx+d*18,ty-6,2.4],[tx+d*34,ty-4,1.4]],INK,{dry:.1,s:.8});for(const z of[[2,-6,15],[20,-15,13],[33,-8,10],[12,-20,9]])for(let e=0;e<16;e++){const an=-3.05+e*.195;f.strokeStyle=css(INK,.8);f.lineWidth=1.1;f.beginPath();f.moveTo(tx+d*z[0],ty+z[1]);f.lineTo(tx+d*z[0]+Math.cos(an)*z[2],ty+z[1]+Math.sin(an)*z[2]*.55);f.stroke()}}
    f.setTransform(1,0,0,1,0,0);f.globalCompositeOperation="destination-out";u=f.createLinearGradient(0,(40+h*.5)*s,0,(40+h*.9)*s);u.addColorStop(0,"rgba(0,0,0,0)");u.addColorStop(1,"rgba(0,0,0,1)");f.fillStyle=u;f.fillRect(0,0,o.width,o.height);
    g.save();g.translate(x,y);g.rotate(a/57.3);g.drawImage(o,-150,-40,o.width/s,o.height/s);g.restore()}
  /* the circlet that would not come off: one round stroke in ochre */
  {const P=[];for(let i=0;i<=16;i++){const a=2.95-i/16*2.8;P.push([324+Math.cos(a)*190,196+Math.sin(a)*34,i===0?5:i===16?3:9+Math.sin(i*.9)*2.6])}hairs(g,r,P,"#b07a22",{dry:.3,gap:.03,s:1.1});hairs(g,r,P.map(q=>[q[0],q[1]+q[2]*.5,q[2]*.24]),"#5d3d0c",{dry:.3,gap:.1,s:.9,a:.75})}
  /* mist: strokes of bare paper across the feet */
  for(let i=0;i<8;i++){const x=170+r()*300,y=236+r()*60,q=50+r()*60,L=g.createRadialGradient(0,0,0,0,0,q);L.addColorStop(0,"rgba(240,232,214,.75)");L.addColorStop(1,"rgba(240,232,214,0)");g.save();g.translate(x,y);g.scale(1.7,.34);g.fillStyle=L;g.fillRect(-q,-q,q*2,q*2);g.restore()}
  /* words */
  if(NB.lang==="en"||!logoWords(g,r)){
  const t0="THE",t1="EIGHTY-FIRST",t2="TRIAL",s0=.34,w0=wordW(t0,s0,22),s1=.63,w1=wordW(t1,s1,6),s2=1.2,w2=wordW(t2,s2,9),x1=320-w1/2,x2=306-w2/2;
  inkWord(g,t0,x1+6,232,s0,22,r,{hair:.8,dry:.18});inkWord(g,t1,x1,276,s1,6,r,{hair:1.1,dry:.24});inkWord(g,t2,x2,344,s2,9,r,{hair:1.5,dry:.34,gap:.08,w:1.12});
  for(let i=0;i<16;i++){const k=r();g.fillStyle=css(INK,.7+r()*.3);g.fill(circ(x2-10+r()*(w2+30),340+r()*140,.8+k*k*3.2,.7+k*k*2.6))}}
  weather(c,31,{wob:1.2,dry:.75,grain:.6});
  g.setTransform(s,0,0,s,50*s,60*s);sealMark(g,562,408,46,9);
  return c;
}
/* the old turtle's shell in ink, for the shop */
const inkShell=(c,px)=>{const h=Math.round(px*.58);c.width=px;c.height=h;const g=c.getContext("2d"),k=px/1056,r=NB.rng(5);g.scale(k,k);const P=P2("M24 600C10 250 220 24 528 24C836 24 1046 250 1032 600Z");g.fillStyle=paperFill(g,2,7);g.fill(P);g.save();g.clip(P);g.globalCompositeOperation="multiply";const L=g.createRadialGradient(470,300,60,528,330,600);L.addColorStop(0,"rgba(110,134,116,.12)");L.addColorStop(.6,"rgba(84,108,92,.4)");L.addColorStop(1,"rgba(40,54,46,.78)");g.fillStyle=L;g.fillRect(0,0,1056,620);for(let i=0;i<90;i++){const x=r()*1056,y=r()*620;brush(g,r,x,y,x+60+r()*120,y+(r()-.5)*30,10+r()*26,r()<.5?"#6d8a76":"#4a4a40",.07)}g.globalCompositeOperation="source-over";
  for(const q of[[[340,40],[420,130],[640,130],[716,40]],[[420,130],[330,290],[420,450],[640,450],[730,290],[640,130]],[[420,450],[340,620]],[[640,450],[720,620]],[[330,290],[90,270]],[[730,290],[966,270]],[[330,290],[210,100]],[[730,290],[846,100]]])for(let i=0;i<q.length-1;i++){const[a,b]=[q[i],q[i+1]],mx=(a[0]+b[0])/2+(r()-.5)*12,my=(a[1]+b[1])/2+(r()-.5)*12;hairs(g,r,[[a[0],a[1],7],[mx,my,12],[b[0],b[1],5]],INK2,{dry:.4,gap:.08,s:1.4,a:.55})}g.restore();
  hairs(g,r,[[22,612,8],[40,380,20],[150,170,26],[340,60,22],[528,24,26],[720,58,20],[905,170,24],[1014,380,18],[1034,612,6]],INK,{dry:.3,gap:.04,s:1.6,m:16})};
/* the soup pot over its fire place, painted large, for the camp kitchen */
const inkPot=(c,px)=>inkCtx(NB.SCHOOLS.ember,"ember",.35,()=>{c.width=c.height=px;const g=c.getContext("2d",{willReadFrequently:true}),k=px/300,r=NB.rng(6);g.scale(k,k);light(g,150,232,140,"#ff7a2a",1.3);const put=(p,m,o)=>form(g,r,p,mat(m,NB.SCHOOLS.ember),o),T=(d,x=0,y=0,q=1)=>xf(P2(d),new DOMMatrix([q,0,0,q,x,y]));
  for(const[x,y,q]of[[40,262,30],[84,276,26],[132,282,24],[182,282,25],[226,274,27],[264,258,28]])put(circ(x,y,q,q*.62),"stone",{n:8,ink:3,b:[x-q,y-q*.6,x+q,y+q*.6]});put(T("M44 262L250 238L256 250L52 276Z"),"wood",{n:8,ink:3});put(T("M60 240L258 262L254 274L58 254Z"),"wood",{n:8,ink:3});
  put(T("M40 92L260 92C278 180 236 244 150 244C64 244 22 180 40 92Z"),"iron",{n:54,b:[40,92,250,244],ink:4});for(const x of[28,272])put(ringP(x,124,20,11),"iron",{rule:"evenodd",n:4,ink:3});g.save();g.clip(T("M40 92L260 92C278 180 236 244 150 244C64 244 22 180 40 92Z"));line(g,"M42 128Q150 152 258 128",3,"#d9a040",.6);line(g,curlD(110,172,17)+curlD(190,172,17,-1),4,"#d9a040",.5);const q=g.createRadialGradient(150,262,10,150,262,120);q.addColorStop(0,"rgba(200,70,34,.7)");q.addColorStop(1,"rgba(184,50,31,0)");g.fillStyle=q;g.fillRect(20,140,260,120);line(g,"M58 120C62 160 78 196 104 216",7,"#ffffff",.25);g.restore();
  put(circ(150,92,116,31),"coal",{n:8,ink:4});put(circ(150,94,101,23),["#ffe9a8","#dc9434","#7a3c16"],{n:26,ink:2,edge:1,b:[50,74,250,118]});weather(c,6,{wob:2,dry:.8})});
/* option "Large numbers": damage, healing and health in the fight are shown times 10. Only the display, no rule reads it. Texts of skills and blessings keep their numbers */
const bigK=()=>NB.save.options.large===true?10:1,big=v=>NB.n(v*bigK());
/* ================================================================ frame of the interface */
const C=NB.combat,ui=document.getElementById("ui");let U=16;
const el=(cls,par,html,tag="div")=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;if(par)par.append(e);return e};
/* esc: a text of the game, translated and safe for html. esc0: only safe */
const esc=s=>NB.lang==="en"?esc0(s):NB.tag(String(s??""),esc0),esc0=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const txt=(e,s)=>{if(e._t!==s){e._t=s;e.textContent=s}};
const cls=(e,c,on)=>{on=!!on;const k="_c"+c;if(e[k]!==on){e[k]=on;e.classList.toggle(c,on)}};
const sfx=(n,o)=>{try{NB.audio.sfx(n,o)}catch(x){}};
const DPR=()=>Math.min(2,devicePixelRatio||1);
const secs=t=>t>=60?Math.ceil(t/60)+"m":t>=3?Math.ceil(t)+"":Math.max(0,t).toFixed(1);
const clock=t=>{t=Math.floor(t||0);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const schoolC=s=>(NB.SCHOOLS[s]||NEUTRAL).c;      /* bright: only for things that float over the fight */
const schoolT=s=>inkC(NB.SCHOOLS[s]?PIG[s]||NB.SCHOOLS[s].c:"#3a322b");      /* the same school as writing on paper */
const RCOL=["#5a5046","#1f5f47","#8f2816","#7a5205"],rarC=r=>RCOL[cl(r|0,0,3)];      /* rarity as writing on paper; the word always stands beside it */
/* numbers and known words stand out in descriptions */
let kwRe=null,kwMap=null,kwN="";
function rich(s){
  const n=Object.keys(NB.statuses).length+NB.lang;if(n!==kwN){kwN=n;kwMap={};for(const k in NB.statuses){const d=NB.statuses[k];kwMap[NB.t(d.name)]=schoolT(d.school)}for(const k in NB.SCHOOLS)kwMap[NB.t(NB.SCHOOLS[k].name)]=schoolT(k);
    const ea=NB.lang==="zh"||NB.lang==="ja";kwRe=new RegExp((ea?"":"(?<![\\p{L}\\d])")+"("+Object.keys(kwMap).filter(x=>x&&(!ea||x.length>1)).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).sort((a,b)=>b.length-a.length).join("|")+")"+(ea?"":"(?![\\p{L}\\d])"),"gu")}
  /* the purse holds silver, whatever the ledger of the shop calls it */
  s=String(s??"").replace(/(\d%?) gold\b(?! leaf)/g,"$1 silver").replace(/\bgold found\b/g,"silver found");
  const en=NB.lang==="en";if(!en)s=NB.t(s);return(en?"":"\ue000")+esc0(s).split("\n").map(l=>l.replace(kwRe,(m)=>"\u0001"+m+"\u0002").replace(/([+\-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?(?:\s?\u2192\s?[+\-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?)?)/g,"<b>$1</b>").replace(/\u0001([^\u0002]+)\u0002/g,(m,w)=>'<i style="color:'+(kwMap[w]||"#1b1613")+'">'+w+"</i>")).join("<br>")+(en?"":"\ue001");
}
const ov=el("ov",ui,undefined,"canvas"),og=ov.getContext("2d");
const vig=el("vig",ui),hud=el("hud off",ui),scr=el("scr",ui),tipE=el("tip",ui);
const MOUSE=b=>'<svg viewBox="0 0 20 24" class="ms"><path d="M10 1C15 1 18 5 18 10V15C18 20 15 23 10 23C5 23 2 20 2 15V10C2 5 5 1 10 1Z" fill="#fbf5e6" stroke="#1b1613" stroke-width="1.6"/><path d="'+(b?"M10.6 2V10H17.4C17.4 5 15 2 10.6 2Z":"M9.4 2V10H2.6C2.6 5 5 2 9.4 2Z")+'" fill="#b8321f"/><path d="M10 2V10M2.6 10.4H17.4" stroke="#1b1613" stroke-width="1.3"/></svg>';
/* controller buttons as ink marks: a round dab, a long stroke, a trigger, a stick, a cross. Light letter on ink, with a thin edge of paper so they stand on dark ground as well */
const PADM=(()=>{const I="#1b1613",L="#f8f0de",C2="#c8402c",sv=(w,b)=>'<svg viewBox="0 0 '+w+' 26" class="pm" style="width:'+(w/26).toFixed(3)+'em">'+b+"</svg>",p=(d,f=I)=>'<path d="'+d+'" fill="'+f+'" stroke="'+L+'" stroke-width="1.3" stroke-linejoin="round"/>',
  t=(x,s,y=18.4,z=15.5)=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="700" text-anchor="middle" fill="'+L+'">'+s+"</text>",h=d=>'<path d="'+d+'" fill="none" stroke="'+L+'" stroke-width=".8" stroke-linecap="round" opacity=".5"/>',
  dab="M12.6 1.6C19.4 .9 24.7 6 24.5 12.8C24.3 19.8 19.6 24.6 12.9 24.4C6.2 24.6 1.3 19.7 1.5 13C1.4 6.5 5.9 2 12.6 1.6Z",
  bl="M9.4 4.6C17 3.2 27 3.6 34.6 4.2L37 5.6L34.9 8.1L37.4 10.6L35 13.4L37.2 16.2L34.8 18.6L36.4 21.2C28 22.4 14 22.8 6.4 21.8C2.4 20.6 1.2 16.4 1.6 12.6C2 8.4 5 5.2 9.4 4.6Z",br="M28.6 4.6C21 3.2 11 3.6 3.4 4.2L1 5.6L3.1 8.1L.6 10.6L3 13.4L.8 16.2L3.2 18.6L1.6 21.2C10 22.4 24 22.8 31.6 21.8C35.6 20.6 36.8 16.4 36.4 12.6C36 8.4 33 5.2 28.6 4.6Z",
  tl="M7.8 9.4C9 4.2 13.6 1.4 19 1.3C25.2 1.1 30.2 4 31 9.6L32.2 21.4C32.3 23.6 30.8 24.7 28.6 24.6L8.4 24.8C6.2 24.8 5 23.6 5.4 21.6Z",
  st="M15 1.3C22.8 .9 28.4 6 28.5 12.8C28.6 19.8 23 24.8 15.2 24.7C7.2 24.8 1.5 20 1.5 13C1.4 6.2 7 1.6 15 1.3Z",cr="M9.4 1.6L16.8 1.3L17.2 8.8L24.6 9.3L24.8 16.7L17.1 17.1L16.7 24.6L9.2 24.4L8.9 17L1.4 16.8L1.3 9.4L8.8 8.9Z",
  arm={U:"M10.8 3L15.6 2.8L15.8 9.4L13 11.6L10.4 9.6Z",D:"M10.6 16.4L13 14.4L15.6 16.4L15.2 23.1L10.7 23Z",L:"M2.8 10.8L9.4 10.4L11.6 13L9.6 15.6L2.9 15.4Z",R:"M16.6 10.4L23.2 10.7L23.4 15.3L16.5 15.6L14.4 13Z"},M={};
  for(const k of"ABXY")M[k]=sv(26,p(dab)+h("M4.6 9.4C6 5.8 9.2 4 12.4 3.8")+t(13,k,18.5,16.5));
  M.LB=sv(38,p(bl)+t(18.4,"LB",18.2,14));M.RB=sv(38,p(br)+t(19.6,"RB",18.2,14));M.LT=sv(38,p(tl)+h("M10.4 9.6C11.4 6.2 14.6 4 18.4 3.9")+t(18.8,"LT",18.8,14.5));M.RT=sv(38,p(tl)+h("M10.4 9.6C11.4 6.2 14.6 4 18.4 3.9")+t(18.8,"RT",18.8,14.5));
  M.START=sv(34,p("M9 5.4C14 4.4 22 4.6 26 5.2C30.6 6 32.6 9 32.5 13C32.4 17.4 30.2 20.2 25.6 20.8C20 21.5 13 21.6 8.6 20.7C4 19.8 1.6 17 1.6 12.8C1.7 8.8 4.4 6.2 9 5.4Z")+'<path d="M11 9.6L23 9.2M10.8 13.1L23.2 12.9M11.1 16.6L22.8 16.4" stroke="'+L+'" stroke-width="1.9" stroke-linecap="round"/>');
  M.BACK=sv(34,p("M9 5.4C14 4.4 22 4.6 26 5.2C30.6 6 32.6 9 32.5 13C32.4 17.4 30.2 20.2 25.6 20.8C20 21.5 13 21.6 8.6 20.7C4 19.8 1.6 17 1.6 12.8C1.7 8.8 4.4 6.2 9 5.4Z")+'<path d="M10 9L19 8.8L19 14.6L10 14.8ZM15 12L24 11.8L24 17.4L15 17.6Z" fill="'+I+'" stroke="'+L+'" stroke-width="1.5" stroke-linejoin="round"/>');
  const stk=k=>sv(30,p(st)+'<path d="M15 5.4C19.9 5.2 23.4 8.6 23.4 13C23.4 17.6 19.9 20.6 15 20.6C10 20.6 6.6 17.5 6.6 13C6.5 8.6 10 5.6 15 5.4Z" fill="none" stroke="'+L+'" stroke-width="1.5"/>'+t(15,k,17.6,12.5));M.LS=stk("L");M.RS=stk("R");
  const dp=a=>sv(26,p(cr)+[...a].map(q=>'<path d="'+arm[q]+'" fill="'+L+'"/>').join("")+(a?"":'<path d="M13 10.6C14.6 10.6 15.6 11.6 15.5 13C15.5 14.5 14.4 15.4 13 15.4C11.5 15.4 10.5 14.4 10.6 13C10.6 11.6 11.6 10.6 13 10.6Z" fill="'+L+'"/>'));
  M.DPAD=dp("");M.UP=dp("U");M.DOWN=dp("D");M.LEFT=dp("L");M.RIGHT=dp("R");M.UPDOWN=dp("UD");M.LEFTRIGHT=dp("LR");return M})();
const PADN={MENU:"START",OPTIONS:"START",VIEW:"BACK",SELECT:"BACK",L1:"LB",R1:"RB",L2:"LT",R2:"RT",L3:"LS",R3:"RS","D-PAD":"DPAD",STICK:"LS","LEFT STICK":"LS","RIGHT STICK":"RS",DU:"UP",DD:"DOWN",DL:"LEFT",DR:"RIGHT"},onPad=()=>!!(NB.input&&NB.input.device==="pad");
/* the picture of any key or button by its label: LMB and RMB give the mouse, A B X Y LB RB LT RT START BACK LS RS DPAD UP DOWN LEFT RIGHT give a controller mark, "RT+X" gives two side by side, the rest is writing */
const keyMark=l=>{l=String(l??"");const k=l.toUpperCase();if(k==="LMB")return MOUSE(0);if(k==="RMB")return MOUSE(1);return onPad()?padMark(l):esc(l)},padMark=l=>{l=String(l??"");if(l.length>2&&l.includes("+"))return'<span class="pm2">'+l.split("+").map(padMark).join("")+"</span>";const k=l.toUpperCase();return PADM[PADN[k]||k]||esc(l)};
const keyL=s=>{let v=null;try{v=NB.keyLabel&&NB.keyLabel(s)}catch(e){}return v||(s==="dash"?"Space":NB.KEYLABEL[s])},keyHtml=i=>keyMark(keyL(i));

/* the three kinds of the skills from the build: one sign and one colour each, on the action bar, on the build page and in every note */
const KIND={control:{t:"Controls foes",c:"#2a5f84",d:"M8.4 12.6C6.4 9.4 8.6 6.6 11.6 7.4C15 8.4 14.6 13.6 11.4 16.2C15 17.2 18.4 14.8 17.8 11.6C17.2 8.6 13.6 8.8 12.4 11.4"},self:{t:"Makes you stronger",c:"#2f6b4b",d:"M12 18.4V7M7.2 11.4L12 6.2L16.8 11.4"},weaken:{t:"Weakens foes",c:"#5f4488",d:"M12 5.8V17M7.2 12.8L12 18L16.8 12.8"}};
const kindMark=k=>{const q=KIND[k];return q?'<svg class="kdm" viewBox="0 0 24 24"><path d="M12.2 1.2C18.6 1 23 5.8 22.8 12.2C22.6 18.6 18.4 22.8 12 22.8C5.6 22.8 1.2 18.4 1.2 12C1.2 5.6 5.8 1.4 12.2 1.2Z" fill="'+q.c+'" stroke="#f5ecd8" stroke-width="1.5"/><path d="'+q.d+'" fill="none" stroke="#fbf4e4" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>':""};
/* small framed picture, used in every list */
const tiles={};
function tile(icon,px,kind="bronze"){px=Math.round(px);const k=iconKey(icon)+px+kind;if(tiles[k])return tiles[k];const c=cv(px),g=c.getContext("2d"),s=px/64;g.save();g.clip(slotHole(s));g.imageSmoothingQuality="high";g.drawImage(NB.icons.get(icon,192),2*s,2*s,60*s,60*s);g.restore();g.drawImage(slotFrame(px,kind),0,0);return tiles[k]=c}
const tileUrls={};const tileUrl=(icon,kind="bronze",px=128)=>{const k=iconKey(icon)+kind+px;return tileUrls[k]||(tileUrls[k]=tile(icon,px,kind).toDataURL())};
const tileImg=(icon,kind,cl="")=>'<img class="tile '+cl+'" draggable="false" src="'+tileUrl(icon,kind)+'">';
const purseUrl=f=>{const c=cv(72),g=c.getContext("2d");g.scale(.5,.5);g.translate(8,8);const r=NB.rng(4);inkCtx(NEUTRAL,"steel",.75,()=>f((p,m,o)=>form(g,r,p,mat(m,NEUTRAL),o),g));return c.toDataURL()};
const coinImg='<img class="coin" draggable="false" src="'+purseUrl(ingotG)+'">',shardImg='<img class="coin" draggable="false" src="'+purseUrl(meritG)+'">';

/* ---- painted bars ---- */
const bars=[];
function Bar(par,o){
  const e=el("bar "+(o.cls||""),par),clip=el("clip",e),trail=el("trail",clip),fill=el("fill",clip,undefined,"canvas"),shd=o.shield?el("shd",clip):null,edge=el("edge",clip);el("gloss",clip);
  const L=o.text?el("bl",e):null,R=o.text?el("br",e):null;let col=o.col,k="",v=-1,tv=-1,hold=0,sv=-1;
  if(!o.bare)skin(e,(g,w,h,u)=>trough(g,0,0,w,h,u,RIM[o.rim||"bronze"]));
  const b={e,L,R,p:1,tp:1,
    paint(){const w=e.offsetWidth,h=e.offsetHeight,q=w+"|"+h+col;if(!w||q===k)return;k=q;clip.style.setProperty("--k",Math.min(h*.42,9*U/16)+"px");barFill(fill,w,h,col,DPR(),o.seed||3)},
    color(c){if(c!==col){col=c;k="";b.paint()}},
    set(p,sh=0){p=cl(p,0,1);if(p<b.p-.0005)hold=.42;b.p=p;if(p>b.tp)b.tp=p;const q=Math.round(p*1000)/1000;if(q!==v){v=q;const t="translateX("+(q-1)*100+"%)";fill.style.transform=t;edge.style.transform=t;edge.style.opacity=q>0&&q<1?1:0}
      if(shd){const s=Math.round(Math.min(1,sh)*200)/200,z=s+"|"+q;if(z!==sv){sv=z;const x=Math.min(q,1-s);shd.style.opacity=s>0?1:0;shd.style.transform="translateX("+x*100+"%) scaleX("+s+")"}}},
    tick(dt){if(b.tp>b.p){if(hold>0)hold-=dt;else b.tp=Math.max(b.p,b.tp-dt*(.25+(b.tp-b.p)*2.4))}const q=Math.round(b.tp*1000)/1000;if(q!==tv){tv=q;trail.style.transform="translateX("+(q-1)*100+"%)"}},
    snap(p){b.p=b.tp=p;hold=0;b.set(p)}};
  bars.push(b);return b;
}
/* ---- a cast bar: own plate, icon, name, time ---- */
function CastBar(par,cl2){
  const e=el("cast "+cl2,par),ic=el("cic",e,undefined,"canvas"),b=Bar(e,{col:"#e8b45a",cls:"cb"}),nm=el("cnm",b.e),tm=el("ctm",b.e);el("rel",b.e);const nt=el("ent",b.e);let cur=null,end=0,ick="",rk=0;
  return{e,b,update(c,dt,fall){
    if(c&&c!==cur){cur=c;end=0;e.className="cast "+cl2+" on"+(c.interruptible===false?" fixed":"");b.color(c.interruptible===false?"#8b949a":schoolC(cl2==="me"?NB.ownSchool(c.school):c.school));b.paint();txt(nm,c.name||"");rk=0;nt.innerHTML="";if(c.empower){let q="";for(let k=1;k<c.empower;k++)q+='<i style="left:'+Math.min(98,k*c.step/c.dur*100).toFixed(1)+'%"></i>';nt.innerHTML=q;e.className+=" emp"}const i=(c.ability&&c.ability.icon)||c.icon||{glyph:fall||"spiral",school:c.school},k=iconKey(i)+U;if(k!==ick){ick=k;const p=Math.round(1.95*U*DPR());ic.width=ic.height=p;ic.getContext("2d").drawImage(tile(i,p,c.interruptible===false?"iron":"brass"),0,0)}}
    if(c){const p=c.dur?c.t/c.dur:1;b.set(c.channel?1-p:p);if(c.empower){const r=Math.min(c.empower,1+Math.floor(c.t/c.step+1e-4));if(r!==rk){rk=r;txt(tm,r+" / "+c.empower);[...nt.children].forEach((x,k)=>cls(x,"on",k<r-1));if(r>1){e.classList.remove("up");void e.offsetWidth;e.classList.add("up")}cls(e,"maxr",r>=c.empower)}}else txt(tm,Math.max(0,c.dur-c.t).toFixed(1))}
    else if(cur&&!end){end=.42;cur=null;if(!e.classList.contains("broken")){e.classList.add("done");b.set(1)}txt(tm,"")}
    if(end>0&&!cur){end-=dt;if(end<=0){end=0;e.classList.remove("on","done","broken")}}},
   stop(){cur=null;end=0;e.classList.remove("on","done","broken")},
   broken(){if(cur){e.classList.add("broken");b.color("#c2332e");txt(nm,"Broken off");b.set(1);cur=null;end=.7}}};
}
/* ---- a row of buffs or debuffs ---- */
function Row(par,cl2,size,harm){
  const e=el("row "+cl2,par),chips=[];
  return{e,chips,update(list){
    for(let i=0;i<list.length||i<chips.length;i++){let c=chips[i];const s=list[i];
      if(!s){if(c&&c.on){c.on=false;c.e.style.display="none";c.k="";c.s=null}continue}
      if(!c){c=chips[i]={e:el("chip",e)};c.c=el("",c.e,undefined,"canvas");c.n=el("stk",c.e);c.t=el("tmr",c.e);c.on=true}
      if(!c.on){c.on=true;c.e.style.display=""}
      const k=s.id+U;if(c.k!==k){c.k=k;const p=Math.round(size*U*DPR());c.c.width=c.c.height=p;c.c.getContext("2d").drawImage(tile({glyph:s.def.glyph,school:s.def.school},p,harm(s)?"wax":"bronze"),0,0);c.e.classList.remove("pop");void c.e.offsetWidth;c.e.classList.add("pop")}
      c.s=s;txt(c.n,s.stacks>1?s.stacks+"":"");const L=s.def.lasting;txt(c.t,L||s.t>90?"":secs(s.t));cls(c.e,"low",!L&&s.t<2.5);cls(c.e,"lasting",!!L)}}};
}

/* ================================================================ the console: a strip of paper with the portrait, health, resource, five slots and the gourd */
const K={W:40.8,H:9.3,bx:8.3,bw:23.9,hy:1.2,hh:1.5,ry:3.18,rh:.86,sy:4.62,ss:3.72,gap:.42,dash:2.85};
const con=el("con",hud);con.style.width=K.W+"em";con.style.height=K.H+"em";
skin(con,(g,w,h,u)=>{const e=16*u,r=NB.rng(12),x=3.4*e,y=.5*e,W=34*e,H=8.25*e;
  /* a strip of paper between two round pictures */
  const p=sheetP(x,y,W,H,r,1.5*u);g.save();g.shadowColor="rgba(48,32,14,.5)";g.shadowBlur=9*u*g.getTransform().a;g.shadowOffsetY=2.6*u*g.getTransform().a;g.fillStyle=PAPER;g.fill(p);g.restore();g.fillStyle=paperFill(g,u,77);g.fill(p);
  g.save();g.clip(p);g.globalCompositeOperation="multiply";const L=g.createLinearGradient(0,y,0,y+H);L.addColorStop(0,"rgba(122,92,48,.02)");L.addColorStop(1,"rgba(122,92,48,.2)");g.fillStyle=L;g.fillRect(x,y,W,H);g.restore();
  hairs(g,r,[[x+2.6*e,y+1.6*u,2*u],[x+10*e,y+2.2*u,3.4*u],[x+24*e,y+1.4*u,2.4*u],[x+W-3*e,y+2*u,1.4*u]],INK2,{dry:.3,s:.8*u});hairs(g,r,[[x+2.8*e,y+H-2*u,3*u],[x+12*e,y+H-1.6*u,4.6*u],[x+26*e,y+H-2.4*u,3.2*u],[x+W-2.6*e,y+H-1.8*u,1.8*u]],INK2,{dry:.36,s:.8*u});
  /* the seats: a disc of paper and one round stroke, begun wet and ended dry */
  const seat=(cx,cy,R,a0,col,w)=>{g.save();g.shadowColor="rgba(48,32,14,.5)";g.shadowBlur=7*u*g.getTransform().a;g.fillStyle=PAPER;g.fill(circ(cx,cy,R));g.restore();g.save();g.clip(circ(cx,cy,R));g.fillStyle=paperFill(g,u,901);g.fillRect(cx-R,cy-R,2*R,2*R);g.restore();
    const P=[];for(let i=0;i<=18;i++){const a=a0+i/18*6.15,q=R-(3+Math.sin(i*1.7)*.9)*u;P.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q,(i===0?.7:i===18?.35:1+Math.sin(i*1.1)*.3)*w*u])}hairs(g,r,P,col,{dry:.34,gap:.04,s:.8*u})};
  seat(4.1*e,4.65*e,3.95*e,2.2,INK,6.6);seat(36.55*e,4.65*e,3.95*e,.9,INK,6.6);
});
const place=(e,x,y,w,h)=>{Object.assign(e.style,{left:x+"em",top:y+"em",width:w+"em",height:h+"em"});return e};
const pic=place(el("pic",con,undefined,"canvas"),1.04,1.59,6.12,6.12);
const hpB=Bar(con,{cls:"hp",col:"#b8321f",text:1,shield:1}),rsB=Bar(con,{cls:"rs",col:"#7fd6c2",text:1,seed:8});place(hpB.e,K.bx,K.hy,K.bw,K.hh);place(rsB.e,K.bx,K.ry,K.bw,K.rh);
const slots=[],slotX=i=>K.bx+K.dash+.5+i*K.ss+(i?.1:0)+(i>1?.62:0)+Math.max(0,i-2)*.48;      /* the two mouse buttons stand together, the three skills after them */
for(let i=0;i<5;i++){const x=slotX(i),e=place(el("slot",con),x,K.sy,K.ss,K.ss),c=el("",e,undefined,"canvas");const bt=i>1?el("beat",e):null;const ke=el("key",e,keyHtml(i));slots.push({e,ke,c,bt,g:c.getContext("2d"),i,k:"",flash:0,was:true})}
/* the three skills from the build: a strip of its own behind the gourd, away as long as nothing is learned. They wait for no beat */
const xCon=el("xcon",hud),xSlots=[6,7,8].map(i=>{const e=el("slot xs",xCon),c=el("",e,undefined,"canvas"),kd=el("xkd",e),ke=el("key",e,keyHtml(i));return{e,ke,c,g:c.getContext("2d"),i,k:"",flash:0,was:true,ss:3.05,kd,on:null}});
con.before(xCon);skin(xCon,(g,w,h,u)=>{const r=NB.rng(27),p=sheetP(-8*u,0,w+8*u,h,r,1.4*u);g.save();g.shadowColor="rgba(48,32,14,.5)";g.shadowBlur=8*u*g.getTransform().a;g.shadowOffsetY=2.4*u*g.getTransform().a;g.fillStyle=PAPER;g.fill(p);g.restore();g.fillStyle=paperFill(g,u,133);g.fill(p);
  hairs(g,r,[[2*u,1.8*u,2*u],[w*.5,2.2*u,3*u],[w-3*u,1.8*u,1.2*u]],INK2,{dry:.34,s:.8*u});hairs(g,r,[[0,h-2*u,2.8*u],[w*.5,h-1.6*u,3.8*u],[w-3*u,h-2.2*u,1.4*u]],INK2,{dry:.36,s:.8*u});hairs(g,r,[[w-1.6*u,2*u,1.4*u],[w-2*u,h*.5,2.6*u],[w-1.4*u,h-2*u,1.2*u]],INK2,{dry:.4,s:.8*u})});
function drawExtra(h,dt){let n=0;for(const s of xSlots){const a=h.abs[s.i],on=!!a&&!a.locked;if(on!==s.on){s.on=on;s.e.style.display=on?"":"none";hot=null;if(on)s.kd.innerHTML=kindMark(a.kind)}if(on){n++;drawSlot(s,a,h,dt)}}if(n!==drawExtra.n){drawExtra.n=n;cls(hud,"hasx",n>0);xCon.style.width=n*3.42+.85+"em"}}
const dashE=place(el("slot dash",con),K.bx-.1,K.sy+.36,K.dash,K.dash),dashC=el("",dashE,undefined,"canvas");const dashK2=el("key sm",dashE,keyHtml("dash"));const pipsE=el("pips",dashE);let dashK="";
const bellE=place(el("bell",con),32.75,.25,7.6,8.31),halo=el("halo",bellE),bellC=el("bc",bellE,undefined,"canvas"),rings=el("rings",bellE,"<i></i><i></i>"),bellT=el("pct",bellE),bellB=el("beat rnd",bellE);const bellK2=el("key",bellE,keyHtml(5));let bellK="",bellW=false;
/* a row of seals on the upper edge: counted points, runes, charges. def.pips={name,max,color,desc,get(h)}, 3.4 = three full and the fourth at 40 % */
const ppE=place(el("ppr",con),K.bx,-.46,K.bw,1.6),ppL=[];let ppN=-1,ppV=-1,ppC="";
function drawPips(h){
  const d=h.def.pips,n=d?Math.round(typeof d.max==="function"?d.max(h):d.max):0;if(n!==ppN){ppN=n;ppV=-1;ppE.innerHTML="";ppL.length=0;for(let i=0;i<n;i++)ppL.push(el("",ppE,undefined,"i"));cls(hud,"haspips",n>0)}
  if(!n)return;const c=d.color||h.def.resource.color||"#ffd36a";if(c!==ppC){ppC=c;ppE.style.setProperty("--c",css(inkC(c)));ppE.style.setProperty("--cl",c)}
  let v=0;try{v=cl(+d.get(h)||0,0,n)}catch(x){}const q=Math.round(v*24)/24;if(q===ppV)return;const was=Math.floor(ppV+1e-6),now=Math.floor(q+1e-6);ppV=q;
  ppL.forEach((e,i)=>{const f=cl(q-i,0,1);if(e._f!==f){e._f=f;e.style.setProperty("--f",(f*100).toFixed(0)+"%")}cls(e,"on",f>=1);if(i>=was&&i<now&&was>=0){/* two names for the same movement: it starts anew without measuring the page */e._w=!e._w;cls(e,"pop",e._w);cls(e,"pop2",!e._w)}});
  cls(ppE,"full",now>=n);if(was>=0&&now>was)NB.emit("pip",{h,n:now,max:n});
}
/* the level: one step for every fallen demon king. The ring round it shows how much of this kingdom is behind the hero (up in heaven: how many lights the next step still needs) */
const lvE=place(el("lvl",con),-.35,5.75,3.1,3.1),lvT=el("",lvE,undefined,"b");let lvN=-1,lvR=-1,lvHold=0;
const heroLevel=()=>{const s=NB.run.state;return s?1+(s.step|0)+(s.heaven?s.heaven.level-1:0):1};
/* the share of the base that all steps together are worth */
const levelGain=()=>{const s=NB.run.state||{},g=NB.run.grow;return["dmg","hp"].map(k=>Math.round(((s.step|0)*g[k]+(s.sky||0)*g.sky[k])*100))};
function drawLevel(){if(NB.time<lvHold)return;const s=NB.run.state,n=heroLevel(),d=NB.game.node,H=s&&s.heaven,k=H?cl(H.xp/H.needNow,0,1):((d?d.type==="boss"?steps()-1:d.index|0:0)+(NB.game.state==="clear"?1:0))%steps()/steps(),r=Math.round(k*40)/40;if(r!==lvR){lvR=r;lvE.style.setProperty("--lvp",r*360+"deg")}
  if(n!==lvN){const up=lvN>0&&n>lvN;lvN=n;lvT.textContent=n;lvE.classList.remove("up");if(up){void lvE.offsetWidth;lvE.classList.add("up")}}}
/* a soft hint on the button that fits next: h.def.next(h) gives the slot. Asked eight times a second; a hero without it, or the option switched off, shows none */
let nextN=-1,nextT=0;
function nextHint(h,dt){if((nextT-=dt)>0)return;nextT=.12;let n=-1;if(h.def.next&&NB.save.options.next!==false&&C.foesOf("hero").length)try{n=h.def.next(h)}catch(x){n=-1}nextN=n>0?n:-1;cls(bellE,"next",nextN===5)}
/* the armor of a foe: a second bar in pale gold on the upper edge of his health bar */
function PlateBar(b){const e=el("plb",b.e),i=el("",e,undefined,"i");let k="";return t=>{const on=!!t&&t.plate>0,q=on?Math.round(cl(t.plate/t.plateMax,0,1)*200)/200:0,z=on+"|"+q;if(z===k)return;k=z;cls(e,"on",on);i.style.transform="scaleX("+q+")"}}
const buffs=Row(hud,"bf",2.2,()=>false),debs=Row(hud,"db",2.2,()=>true),heroCast=CastBar(hud,"me");

function drawSlot(s,a,h,dt){
  const lit=C.lit(h,a.slot),L=lit?h.lits&&h.lits[a.slot]||h.proc:null,left=L?Math.ceil(cl(L.t/L.dur,0,1)*60)/60:0;cls(s.e,"proc",lit);cls(s.e,"soon",lit&&L.t<2);cls(s.e,"next",!lit&&nextN===a.slot);if(s.i===1)cls(s.e,"back1",C.teles.some(q=>q.back&&q.team==="foe"&&q.dur-q.t<=(C.BACK?C.BACK.win:.3)&&C.inTele(q,h,.3)));let want=false;if(!lit&&h.def.glow){try{want=!!h.def.glow(h,a.slot)}catch(x){}}cls(s.e,"want",want);
  const cdm=a.cdMax||1,cd=lit?0:Math.max(0,a.cdT),none=lit?false:a.charges?a.ch<1:cd>0,cost=lit?0:C.cost(h,a),poor=h.res<cost-.001;let use=true;if(a.usable&&!none&&!poor){try{use=a.usable(h,a)===true}catch(x){}}
  const rdy=!none;if(rdy&&!s.was){s.flash=.5;cls(s.e,"rdy",false);void s.e.offsetWidth;cls(s.e,"rdy",true)}if(!rdy)cls(s.e,"rdy",false);s.was=rdy;if(s.flash>0)s.flash=Math.max(0,s.flash-dt);
  const act=!!(h.cast&&h.cast.ability===a)||(s.i<2&&h.lock>0&&(h.form?h.form.slot===s.i:h.comboA===a)),px=Math.round((s.ss||K.ss)*U*DPR()),fr=cd>0?Math.ceil(cd/cdm*180)/180:0,t=none?secs(cd):"",k=px+iconKey(a.icon)+fr+t+(a.charges?a.ch:"")+poor+use+act+left+Math.ceil(s.flash*40);
  cls(s.e,"press",NB.input.slot[s.i]||NB.input.pressed[s.i]>.12);if(k===s.k)return;s.k=k;
  const g=s.g,z=px/64;if(s.c.width!==px){s.c.width=s.c.height=px}g.clearRect(0,0,px,px);g.save();g.clip(slotHole(z));g.imageSmoothingQuality="high";g.drawImage(NB.icons.get(a.icon,192),2*z,2*z,60*z,60*z);
  if(poor||!use){g.globalCompositeOperation="saturation";g.fillStyle="#808080";g.fillRect(0,0,px,px);g.globalCompositeOperation="source-over";g.fillStyle=none?"rgba(232,222,200,.16)":"rgba(232,222,200,.46)";g.fillRect(0,0,px,px);if(poor&&!none){g.globalCompositeOperation="multiply";g.fillStyle=css(mix(inkC(h.def.resource.color),PAPER,.62));g.fillRect(0,38*z,px,px);g.globalCompositeOperation="source-over"}}
  if(fr>0){const a0=-Math.PI/2+(1-fr)*NB.TAU,cx=32*z;g.globalCompositeOperation="multiply";g.fillStyle=none?"#7d746a":"#b3a99a";g.beginPath();g.moveTo(cx,cx);g.arc(cx,cx,46*z,a0,Math.PI*1.5);g.closePath();g.fill();g.globalCompositeOperation="source-over";
    g.strokeStyle=css(CIN);g.lineWidth=2.2*z;g.beginPath();g.moveTo(cx,cx);g.lineTo(cx+Math.cos(a0)*46*z,cx+Math.sin(a0)*46*z);g.stroke()}
  if(s.flash>0){const f=s.flash/.5,q=g.createRadialGradient(32*z,32*z,0,32*z,32*z,46*z*(1.3-f*.5));q.addColorStop(0,"rgba(255,252,240,"+f*.95+")");q.addColorStop(.6,css(PIG[a.school]||CIN,f*.7));q.addColorStop(1,css(PIG[a.school]||CIN,0));g.fillStyle=q;g.fillRect(0,0,px,px);g.globalCompositeOperation="source-over"}
  g.restore();g.drawImage(slotFrame(px,act?"brass":none||poor?"iron":"bronze"),0,0);
  /* a lit skill: the time it still glows runs round the button */
  if(lit){const c=32*z,a0=-Math.PI/2,ring=(o,i,col)=>{g.save();g.beginPath();g.rect(o*z,o*z,(64-2*o)*z,(64-2*o)*z);g.rect(i*z,i*z,(64-2*i)*z,(64-2*i)*z);g.clip("evenodd");g.fillStyle=col;g.beginPath();g.moveTo(c,c);g.arc(c,c,48*z,a0+(1-left)*NB.TAU,a0+NB.TAU);g.closePath();g.fill();g.restore()};
    g.save();g.beginPath();g.rect(0,0,px,px);g.rect(7*z,7*z,50*z,50*z);g.clip("evenodd");g.fillStyle="rgba(24,18,14,.86)";g.fillRect(0,0,px,px);g.restore();ring(0,7,"#ffd35c");ring(1.6,4.4,"#fff6d8")}
  if(t){g.fillStyle="rgba(24,20,17,.74)";g.fill(circ(32*z,32*z,(t.length>2?17:t.length>1?15.5:12)*z,12*z));g.font="bold "+(t.length>2?21:25)*z+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=6*z;g.strokeStyle="rgba(20,17,15,.96)";g.strokeText(NB.nr(t),32*z,33*z);g.fillStyle=cd<3?"#ffdf9a":"#fbf4e4";g.fillText(NB.nr(t),32*z,33*z)}
  if(a.charges){bead(g,53*z,12*z,8.5*z,a.ch>0?RIM.brass:RIM.iron);g.font="bold "+13*z+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#1a0c0a";g.fillText(a.ch,53*z,12.8*z)}
}
const SERIF='"Trial Serif","Trial Han","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
function drawDash(h){
  const n=Math.max(1,h.mods.dashes),cd=((h.def.dash&&h.def.dash.cd)||1.1)*(h.dashMul||1),fr=h.dashN<n?Math.ceil(cl(h.dashCd/cd,0,1)*60)/60:0,px=Math.round(K.dash*U*DPR()),k=px+"|"+h.dashN+"|"+n+"|"+fr;if(k===dashK)return;dashK=k;
  if(dashC.width!==px)dashC.width=dashC.height=px;const g=dashC.getContext("2d"),z=px/64;g.clearRect(0,0,px,px);g.save();g.clip(slotHole(z));g.drawImage(NB.icons.get({glyph:"foot",school:"gale"},192),2*z,2*z,60*z,60*z);
  if(fr>0){const a0=-Math.PI/2+(1-fr)*NB.TAU;g.fillStyle=h.dashN<1?"rgba(27,22,19,.72)":"rgba(27,22,19,.3)";g.beginPath();g.moveTo(32*z,32*z);g.arc(32*z,32*z,46*z,a0,Math.PI*1.5);g.closePath();g.fill()}g.restore();g.drawImage(slotFrame(px,h.dashN?"bronze":"iron"),0,0);
  if(pipsE.children.length!==n)pipsE.innerHTML="<i></i>".repeat(n);[...pipsE.children].forEach((p,i)=>cls(p,"on",i<h.dashN));
}
function drawBell(h){
  const a=h.abs[5],p=h.toll>=100?1:Math.floor(h.toll*1.0)/100,w=Math.round(7.6*U*DPR()),k=w+"|"+p+(a?iconKey(a.icon):"");if(k===bellK)return;bellK=k;const H=Math.round(w*140/128),s=w/128,g=bellC.getContext("2d");if(bellC.width!==w){bellC.width=w;bellC.height=H}
  g.clearRect(0,0,w,H);g.save();g.translate(w*.13,H*.05);g.scale(.74,.74);const cold=gourdSheet(w,false),hot=gourdSheet(w,true);g.drawImage(cold,0,0);
  if(p>0){const top=(p>=1?0:(132-(132-16)*p))*s,wave=(i,n)=>top+Math.sin(i/n*13+p*40)*2.4*s;g.save();g.beginPath();if(p>=1)g.rect(0,0,w,H);else{g.moveTo(0,H);for(let i=0;i<=12;i++)g.lineTo(w*i/12,wave(i,12));g.lineTo(w,H)}g.clip();g.drawImage(hot,0,0);g.restore();
    if(p<1){g.save();g.clip(xf(P2(GOURD),new DOMMatrix([s,0,0,s,0,0])));g.strokeStyle="#8a2a10";g.lineWidth=2.4*s;g.beginPath();for(let i=0;i<=24;i++)g[i?"lineTo":"moveTo"](w*i/24,wave(i,24));g.stroke();const r=NB.rng(9);for(let i=0;i<7;i++){const y=top+(8+r()*60)*s;g.fillStyle="rgba(255,250,232,.75)";g.fill(circ((36+r()*56)*s,y,(1+r()*2)*s))}g.restore()}}
  g.save();g.scale(s,s);gourdCord(g);g.restore();
  if(a){const q=46*s,x=64*s-q/2,y=79*s,cp=circ(64*s,y+q/2,q/2);g.save();g.clip(cp);g.drawImage(NB.icons.get(a.icon,192),x,y,q,q);if(p<1){g.fillStyle="rgba(232,222,200,.5)";g.fillRect(x,y,q,q)}g.restore();g.lineWidth=4.6*s;g.strokeStyle="rgba(20,17,15,.95)";g.stroke(cp);g.lineWidth=1.8*s;g.strokeStyle=p>=1?css(CIN):"#cfc2a8";g.stroke(cp)}
  g.restore();txt(bellT,p>=1?"":Math.floor(p*100)+"%");
}
/* the beat Q, E, R and F share, shown as a dark fan that opens on every skill. The mouse buttons do not wait for it */
let beatV=-1,beatOn=false;
function drawBeat(h,dt){
  const on=h.beat>0&&h.beatMax>0,v=on?Math.round((1-h.beat/h.beatMax)*72)/72:1;
  if(v!==beatV){beatV=v;const t=v.toFixed(3);for(const s of slots)if(s.bt)s.bt.style.setProperty("--b",t);bellB.style.setProperty("--b",t)}
  if(on!==beatOn){beatOn=on;cls(con,"onbeat",on);if(!on)for(const s of slots){if(!s.bt)continue;s.e.classList.remove("tick");if(s.was){void s.e.offsetWidth;s.e.classList.add("tick")}}}
}

/* ================================================================ target, boss, room and boons */
const tgt=el("tgt",hud);skin(tgt,{t:4,alpha:.95,studs:0,seed:21});const tgK2=el("lkf",tgt);el("lkt",tgt,"<b>Locked on</b>");const tgI=el("tgi",tgt,undefined,"canvas"),tgN=el("tgn",tgt),tgR=el("tgr",tgt),tgB=Bar(tgt,{cls:"thp",col:"#c9502f",text:1,seed:5}),tgP=PlateBar(tgB),tgS=Row(tgt,"ts",1.75,s=>s.def.harmful),tgC=CastBar(tgt,"tc");
const bos=el("bos",hud),boLk=el("lkt",bos,"<b>Locked on</b>"),boN=el("bon",bos),boT=el("bot",bos),boW=el("bow",bos),boB=Bar(bos,{cls:"bhp",col:"#b3402b",text:1,seed:15,bare:1}),boP=PlateBar(boB),boX=el("nts",boB.e),boS=Row(bos,"bs",1.55,s=>s.def.harmful),boC=CastBar(bos,"bcast"),boF=el("bof",bos,undefined,"canvas");let boFk="";
/* the painted face of a king or foe in a round frame (3q-faces2.js); false when nobody has painted it */
const faceIn=(c,id,em)=>{const ok=!!id&&hasFoe(id);c.style.display=ok?"":"none";if(ok){const p=Math.round(em*U*DPR());c.width=c.height=p;const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(NB.icons.get({glyph:"foe:"+id,school:""},192),0,0,p,p)}return ok};
skin(tgK2,(g,w,h,u)=>{const r=NB.rng(3);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=a?w:0,y=b?h:0,sx=a?-1:1,sy=b?-1:1,L=18*u;hairs(g,r,[[x+sx*L,y,2*u],[x+sx*4*u,y,4.6*u],[x,y+sy*2*u,4.4*u],[x,y+sy*L*.8,1.6*u]],CIN,{dry:.2,s:.8*u})}});
skin(boB.e,(g,w,h,u)=>{const r=NB.rng(31);trough(g,0,0,w,h,u,RIM.bronze);for(const s of[-1,1])hairs(g,r,[[s<0?-2*u:w+2*u,h*.5,3*u],[s<0?-13*u:w+13*u,h*.36,5.4*u],[s<0?-26*u:w+26*u,h*.62,1.4*u]],INK,{dry:.5,gap:.06,s:.9*u})});
const reg=el("reg",hud);skin(reg,{t:4,alpha:.95,studs:0,seed:9});const rgN=el("rgn",reg),rgR=el("rgr",reg),rgC=el("rgc",reg,undefined,"canvas"),gold=el("gold",reg,coinImg+"<span></span>"),goldT=gold.lastChild,lifeI=el("coin xl",gold,undefined,"img"),waveT=el("wv",reg);
const boonE=el("boons",hud),toastE=el("toasts",hud),findE=el("finds",hud),edgE=el("edg",hud),warnE=el("warn",hud),promptE=el("prompt",hud);
const boKE=el("bok",bos),boK=[0,1].map(()=>{const e=el("bk",boKE),n=el("",e,"","span"),t=el("bkb",e),b=el("",t,undefined,"i");e.style.display="none";return{e,n,b,f:-1}});
const W2=()=>innerWidth;let boD=0,wave=null,regK="",boonK="",goldV=0,goldS=-1,curT=null,curB=null,stick=0,hoverT=null,hoverC=0;
const REG=NB.run.places||[];
const items=()=>{const s=NB.run.state;if(!s)return[];const g=s.gear?(Array.isArray(s.gear)?s.gear:Object.values(s.gear)):[];return[...g.filter(Boolean).map(x=>Object.assign({gearItem:true},x)),...(s.boons||[]).filter(Boolean)]};
const itemIcon=b=>b.icon||{glyph:b.glyph||"rune",school:b.school},rar=b=>cl(b.rarity|0,0,3);
const itemName=b=>b.title||b.name||"Blessing";
const steps=()=>5;
/* width of a bold line in em of #ui; fitName makes a name smaller when it has less room than that */
const msG=cv(1).getContext("2d"),inkW=(t,z=1)=>{msG.font="bold 100px "+SERIF;return msG.measureText(NB.t(t)).width/100*z},fitName=(e,t,z,max)=>{const w=inkW(t,z);e.style.fontSize=(w>max?Math.max(z*.72,z*max/w):z).toFixed(3)+"em"};
/* where there is more than one king: how many are beaten */
const kingsDone=()=>{const n=NB.game.node,k=n&&n.type==="boss"?NB.run.kingsOf(n.region):1;return k>1&&NB.foes.kingsLeft?Math.max(0,k-NB.foes.kingsLeft()):0};
function drawRegion(){
  const s=NB.run.state,nd=NB.game.node;if(!s)return;if(s.heaven){hvRegion();return}/* 9c-heaven.js */const n=steps(),i=nd&&nd.type==="boss"?n-1:Math.min(n-1,(nd&&nd.index!==undefined?nd.index:s.index)|0),k=[s.region,i,nd&&nd.type,nd&&nd.label,U,innerWidth,NB.room&&NB.room.name,wave&&wave.n,NB.game.state,kingsDone()].join("|");if(k===regK)return;regK=k;
  /* five stops to a kingdom, nine kingdoms: the count climbs to eighty-one */
  txt(rgN,(NB.room&&NB.room.name)||REG[s.region]||"");txt(rgR,"Trial "+(NB.game.state==="victory"?81:NB.run.trial(nd,nd&&nd.type==="boss"?kingsDone():wave?wave.n:NB.game.state==="clear"?2:1))+" of 81"+(nd&&nd.type==="elite"?", hard":""));txt(waveT,wave&&wave.of>1&&nd&&(nd.type==="fight"||nd.type==="elite")?"Wave "+wave.n+"/"+wave.of:"");
  /* the card grows with the name of the place, up to the target frame (with the wave label between them) or the boss bar; after that the name gets smaller */
  const nm=rgN.textContent,half=innerWidth/U/2,room=half-.9-(nd&&nd.type==="boss"?(innerWidth<=1180?18:19)+2.2:12.5+6.9),W=cl(inkW(nm,1.02)+2.1,16,Math.max(16,Math.min(21,room)));reg.style.width=W.toFixed(2)+"em";fitName(rgN,nm,1.02,W-1.9);
  const d=DPR(),w=(W-1.4)*U,h=1.7*U,u=U/16;rgC.style.width=(W-1.4).toFixed(2)+"em";rgC.width=w*d;rgC.height=h*d;const g=rgC.getContext("2d");g.scale(d,d);const r=NB.rng(8);hairs(g,r,[[4*u,h/2,1.4*u],[w*.4,h/2+u,2.6*u],[w*.7,h/2-.8*u,1.8*u],[w-8*u,h/2,1.4*u]],INK2,{dry:.1,gap:.02,s:.7*u});
  /* behind us: ink. Here: cinnabar. Ahead: bare paper. The king at the end has a square seal */
  for(let j=0;j<n;j++){const x=(11+j*(w/u-28)/(n-1))*u,y=h/2,last=j===n-1,q=(last?6.6:j===i?6.2:4.6)*u;
    if(last){g.fillStyle=css(PAPER);g.fillRect(x-q-1.4*u,y-q-1.4*u,q*2+2.8*u,q*2+2.8*u);if(j===i)sealMark(g,x-q,y-q,q*2,4);else{g.strokeStyle=css(CIN);g.lineWidth=1.8*u;g.strokeRect(x-q,y-q,q*2,q*2);g.lineWidth=1.3*u;g.lineCap="round";g.stroke(P2("M"+(x-q*.5)+" "+(y+q*.5)+"v"+-q*.5+"M"+x+" "+(y+q*.5)+"v"+-q+"M"+(x+q*.5)+" "+(y+q*.5)+"v"+-q*.5))}continue}
    g.fillStyle=css(PAPER);g.fill(circ(x,y,q+1.6*u));if(j===i){g.fillStyle=css(CIN);g.fill(circ(x,y,q*.62));g.strokeStyle=css(CIN);g.lineWidth=1.5*u;g.stroke(circ(x,y,q))}else if(j<i){g.fillStyle=css(INK);g.fill(circ(x,y,q))}else{g.strokeStyle=css(INK2);g.lineWidth=1.4*u;g.stroke(circ(x,y,q*.8))}}
}
function drawBoons(){
  const l=items(),k=U+"|"+l.map(b=>itemName(b)+(b.level||"")+rar(b)).join();if(k===boonK)return;const grew=boonK&&l.length>boonE.children.length;boonK=k;boonE.innerHTML="";cls(boonE,"many",l.length>18);
  const px=Math.round((l.length>18?1.8:2.3)*U*DPR());l.forEach((b,i)=>{const e=el("bn",boonE),c=el("",e,undefined,"canvas");c.width=c.height=px;c.getContext("2d").drawImage(tile(itemIcon(b),px,RARE[rar(b)]),0,0);if(b.level>1)el("stk",e,b.level);if(grew&&i===l.length-1)e.classList.add("pop");e._b=b});hot=null;
}
const foeIcon=e=>e.icon||{glyph:e.glyph||(e.boss?"crown":e.elite?"skull":"mask"),school:e.school||(NB.foes.kingdoms&&NB.foes.kingdoms[NB.run.state?NB.run.state.region:0]||{}).school||"rime"};
let tgK="";
function updTarget(dt){
  const h=NB.hero;hoverC-=dt;if(hoverC<=0&&!NB.game.paused){hoverC=.1;try{const t=C.aim(h).target;hoverT=t&&t.team==="foe"?t:null}catch(x){hoverT=null}}
  let t=NB.target&&NB.target.alive?NB.target:hoverT&&hoverT.alive?hoverT:null;if(t&&(t.boss||t.light&&t!==NB.lock))t=null;if(t)stick=.9;else{stick-=dt;if(stick>0&&curT&&!curT.gone)t=curT}
  cls(tgt,"on",!!t);cls(tgt,"locked",!!t&&NB.lock===t);cls(bos,"locked",!!curB&&NB.lock===curB);
  if(t){if(t!==curT){curT=t;tgC.stop();tgB.snap(cl(t.hp/t.maxHp,0,1));const k=iconKey(foeIcon(t))+U+!!t.elite;if(k!==tgK){tgK=k;const p=Math.round(3*U*DPR());tgI.width=tgI.height=p;tgI.getContext("2d").drawImage(tile(foeIcon(t),p,t.elite?"oathbound":"iron"),0,0)}txt(tgN,t.name||"Foe");txt(tgR,t.elite?(t.trait||"Elite"):"");cls(tgt,"elite",!!t.elite);cls(tgt,"long",!!t.elite&&(t.trait||"").length>42);fitName(tgN,t.name||"Foe",1.02,19.6);tgB.paint()}
    tgB.set(t.hp/t.maxHp);tgP(t);txt(tgB.L,big(Math.max(0,t.hp))+" / "+big(t.maxHp));txt(tgB.R,Math.max(0,Math.ceil(t.hp/t.maxHp*100))+"%");tgS.update(t.statuses.length>4?t.statuses.filter(s=>s.def.harmful).slice(innerWidth<1200?-4:-5):t.statuses);tgC.update(t.alive?t.cast:null,dt,"cloud")}
  else if(curT){curT=null;tgS.update([]);tgC.update(null,1)}
  tgB.tick(dt);
}
function updBoss(dt){
  let b=null,m=-1;for(const e of NB.ents)if(e.boss&&e.team==="foe"&&(e.alive||e.deadT<2)){const q=!e.alive?0:e===NB.lock?3:e===NB.game.boss?2:1;if(q>m){m=q;b=e}}
  /* other kings who stand at the same time: small bars below */
  let k2=0;for(const e of NB.ents)if(e.boss&&e.team==="foe"&&e.alive&&e!==b&&k2<2){const q=boK[k2++];q.e.style.display="";txt(q.n,e.name||"");const f=Math.round(e.hp/e.maxHp*200)/200;if(f!==q.f){q.f=f;q.b.style.transform="scaleX("+f+")"}}for(;k2<2;k2++)if(boK[k2].e.style.display!=="none")boK[k2].e.style.display="none";
  if(b){const k=b.type+"|"+U;if(k!==boFk){boFk=k;faceIn(boF,b.type,2.9)}}
  if(b!==curB){curB=b;cls(bos,"on",!!b);if(b){txt(boN,b.name||"");fitName(boN,b.name||"",1.02,24);txt(boT,b.title||"");boB.snap(1);let ph=(b.phases||(b.def&&b.def.phases)||[]);ph=(Array.isArray(ph)?ph:[]).map(x=>typeof x==="number"?x:x&&(x.at||x.hp)).filter(x=>x>0&&x<1);if(!ph.length)ph=[.67,.34];boX.innerHTML=ph.map(p=>'<i style="left:'+p*100+'%"></i>').join("");requestAnimationFrame(()=>boB.paint())}else{boS.update([]);boC.update(null,1)}}
  if(!b)return;
  /* nobody hides behind the bar: it turns to glass while a king or the hero stands there */
  if((boD-=dt)<=0){boD=.1;const u=U,x0=W2()/2-17*u,x1=W2()/2+17*u,under=e=>{if(!e||!e.alive)return false;const a=NB.project(e.x,(e.y||0)+(e.h||1.8),e.z),f=NB.project(e.x,e.y||0,e.z);return a.z<1&&a.x>x0-u&&a.x<x1+u&&a.y<3*u&&f.y>-u};cls(bos,"dim",under(NB.hero)||NB.ents.some(e=>e.boss&&e.team==="foe"&&under(e)))}
  boB.set(b.hp/b.maxHp,0);boP(b);boB.tick(dt);txt(boB.L,big(Math.max(0,b.hp))+" / "+big(b.maxHp));txt(boB.R,Math.max(0,Math.ceil(b.hp/b.maxHp*100))+"%");boS.update(b.statuses);boC.update(b.alive?b.cast:null,dt,"cloud");
  for(const i of boX.children)cls(i,"past",b.hp/b.maxHp<parseFloat(i.style.left)/100);
}

/* ================================================================ tooltips */
const abLine=(a,h)=>{const l=[],num=f=>{try{return Math.round((typeof f==="function"?f(h||{mods:C.baseMods(),vars:{},res:0},a):f||0)*10)/10}catch(x){return 0}},c=num(a.cost),cd=num(a.cd);
  l.push(a.cast?"Cast "+a.cast+" s":a.channel?"Channel "+a.channel.dur+" s":"Instant");if(a.range)l.push("Range "+a.range);const r=(h?h.def:selDef||{}).resource||{name:""};
  const top=[];if(a.ult)top.push("Needs a full gourd");else if(c)top.push(c+" "+r.name);else if(a.gain&&typeof a.gain==="number")top.push("Builds "+a.gain+" "+r.name);if(cd)top.push(cd+" s cooldown"+(a.charges>1?", "+a.charges+" charges":""));if(a.interrupt)top.push("Interrupts");return[top,l]};
let selDef=null;
function tipAbility(a,h,i){const[t,l]=abLine(a,h);return{rim:"bronze",html:'<div class="th">'+tileImg(a.icon,"bronze")+"<div><h4>"+esc(a.name)+'</h4><div class="t2"><span style="color:'+schoolT(NB.ownSchool(a.school))+'">'+(i===0?"Basic attack, hold it":esc((NB.SCHOOLS[a.school]||{name:""}).name))+"</span><span>"+(onPad()?'<span class="kc">'+keyHtml(i)+"</span>":esc(i===0?"Left mouse":i===1?"Right mouse":"Key "+keyL(i)))+'</span></div></div></div>'+(KIND[a.kind]?'<div class="t3 kdl">'+kindMark(a.kind)+"<b>"+KIND[a.kind].t+"</b></div>":"")+'<div class="t3">'+t.concat(l).map(x=>"<span>"+esc(x)+"</span>").join("")+"</div><p>"+rich(C.powText(a.desc||"",h?h.cls:selDef&&selDef.id,i))+"</p>"+(h&&h===NB.hero&&h.mods.dmg>1.005?"<p>Damage <b>+"+Math.round((h.mods.dmg-1)*100)+"%</b></p>":"")}}
function tipItem(b){const r=rar(b),R=NB.RARITY[r];return{rim:RARE[r],html:'<div class="th">'+tileImg(itemIcon(b),RARE[r])+'<div><h4 style="color:'+rarC(r)+'">'+esc(itemName(b))+(b.level>1?" "+b.level:"")+'</h4><div class="t2"><span style="color:'+rarC(r)+'">'+R.name+"</span><span>"+esc(b.gearItem?b.tag||"Gear":b.def&&b.def.patron&&NB.run.patrons&&NB.run.patrons[b.def.patron]?NB.run.patrons[b.def.patron].name:b.tag||"Blessing")+"</span></div></div></div><p>"+rich(b.desc||"")+"</p>"+(b.flavor||b.flavour||b.quote?'<p class="fl">'+esc(b.flavor||b.flavour||b.quote)+"</p>":"")}}
function tipStatus(s){const d=s.def,m=d.mods||{},L=[];const pc=(k,n)=>{if(m[k]!==undefined)L.push(n+" "+(m[k]>=1?"+":"")+Math.round((m[k]-1)*100)+"%")};pc("speed","Move speed");pc("dealt","Damage dealt");pc("taken","Damage taken");pc("haste","Attack speed");if(d.dot)L.push(big(d.dot*s.stacks*s.power)+" damage every "+d.every+" s");if(d.hot)L.push(big(d.hot*s.stacks*s.power)+" healing every "+d.every+" s");if(d.stun)L.push("Cannot act");if(d.root)L.push("Cannot move");if(d.silence)L.push("Cannot cast");if(d.veil)L.push("Foes cannot see you");
  return{rim:d.harmful?"wax":"bronze",html:'<div class="th">'+tileImg({glyph:d.glyph,school:d.school},d.harmful?"wax":"bronze")+"<div><h4>"+esc(d.name)+(s.stacks>1?" x"+s.stacks:"")+'</h4><div class="t2"><span style="color:'+schoolT(d.school)+'">'+(d.harmful?"Bad effect":"Good effect")+"</span><span>"+(d.lasting?"Lasting":secs(s.t)+" s left")+"</span></div></div></div><p>"+rich(d.desc||L.join("\n")||(d.harmful?"It hurts to have.":"It helps."))+"</p>"}}
const tipText=(t,p)=>({rim:"bronze",html:"<h4>"+esc(t)+"</h4><p>"+rich(p)+"</p>"});
let tipOn=null;
function showTip(d,r){
  if(!d)return hideTip();if(tipOn===d.html)return;tipOn=d.html;tipE.innerHTML="";const b=el("tb",tipE,d.html);tipE.classList.add("on");skins.delete(tipE);tipE.style.left=tipE.style.top="0px";
  const w=tipE.offsetWidth,h=tipE.offsetHeight,W=innerWidth,H=innerHeight,m=.6*U;let x=r.left+r.width/2-w/2,y=r.top-h-m;if(r.side==="left"||y<m){if(r.top<H*.4&&r.side!=="left"){y=r.bottom+m}else{y=r.top+r.height/2-h/2;x=r.left-w-m;if(x<m)x=r.right+m}}
  tipE.style.left=Math.round(cl(x,m,W-w-m))+"px";tipE.style.top=Math.round(cl(y,m,H-h-m))+"px";skin(tipE,{rim:d.rim,t:4.4,studs:0,seed:7});
}
function hideTip(){if(tipOn){tipOn=null;tipE.classList.remove("on")}}
/* keys or controller: every mark in the fight follows the device; with a controller the resting mouse opens no tips and takes no focus */
function relabel(){hintLabels();for(const s of slots.concat(xSlots))s.ke.innerHTML=keyHtml(s.i);bellK2.innerHTML=keyHtml(5);dashK2.innerHTML=keyHtml("dash");ui.classList.toggle("pad",onPad());document.documentElement.classList.toggle("pad",onPad());hideTip();hovE=null;rstX=NB.input.mx;rstY=NB.input.my}
NB.on("device",relabel);NB.keyMark=keyMark;NB.padMark=padMark;
/* the HUD never takes the mouse: hovering is found by comparing positions */
let hot=null,hotAt=0,hovE=null,hovT=0,rstX=null,rstY=0;      /* rst: where the mouse rested when a screen closed; no tip until it has moved */
const hotList=()=>{const L=[],add=(e,f)=>{const r=e.getBoundingClientRect();if(r.width)L.push([r,f,e])};slots.forEach((s,i)=>add(s.e,()=>NB.hero&&NB.hero.abs[i]&&tipAbility(NB.hero.abs[i],NB.hero,i)));for(const s of xSlots)if(s.on)add(s.e,()=>NB.hero&&tipAbility(NB.hero.abs[s.i],NB.hero,s.i));add(bellE,()=>NB.hero&&NB.hero.abs[5]&&tipAbility(NB.hero.abs[5],NB.hero,5));add(dashE,()=>{const d=NB.hero&&NB.hero.def&&NB.hero.def.dash;return tipText("Dash",(d&&d.desc?d.desc+"\n":"")+"Nothing can hurt you while you dash. You can dodge in the middle of any blow or spell.\nAt the last moment it is perfect: your next blow is critical and 50% stronger.")});add(ppE,()=>{const d=NB.hero&&NB.hero.def.pips;return d&&tipText(d.name,d.desc||"")});add(lvE,()=>{const s=NB.run.state,g=NB.run.grow,H=s&&s.heaven,q=H?g.sky:g,p=v=>Math.round(v*1000)/10;return tipText("Level "+lvN,(H?"Every step makes you stronger:":"Every demon king you beat makes you stronger:")+"\n+"+p(q.dmg)+"% damage and +"+p(q.hp)+"% health.")});add(pic,()=>{const p=NB.hero&&NB.hero.def.passive;return p&&tipText(p.name,p.desc)});
  add(rsB.e,()=>{const r=NB.hero&&NB.hero.def.resource;return r&&tipText(r.name,r.desc||"Fuels your abilities.")});for(const b of boonE.children)add(b,()=>tipItem(b._b));for(const w of[buffs,debs,tgS,boS])for(const c of w.chips)if(c.on)add(c.e,()=>c.s&&tipStatus(c.s));return L};
function hudHover(dt){
  if(onPad())return;  hotAt-=dt;if(!hot||hotAt<=0){hot=hotList();hotAt=.4}const x=NB.input.mx,y=NB.input.my;let f=null;if(rstX!==null){if(Math.hypot(x-rstX,y-rstY)<5)return;rstX=null}for(const q of hot){const r=q[0];if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){f=q;break}}
  if(!f){if(hovE){hovE=null;hideTip()}return}if(hovE!==f[2]){hovE=f[2];hovT=.22;hideTip()}if(hovT>0){hovT-=dt;if(hovT<=0){let r=f[0];if(con.contains(f[2])||xCon.contains(f[2])){const q=con.getBoundingClientRect();r={left:r.left,right:r.right,width:r.width,height:r.height,top:q.top,bottom:q.bottom}}showTip(f[1](),r)}}
}

/* ================================================================ HUD update, once per drawn frame */
let hudOn=false,curH=null,warnT=0,lowOn=false,resName="";
const hudNew=h=>{curH=h;wave=null;regK=boonK="";curT=null;stick=0;bellK=dashK="";ppN=ppV=lvN=-1;bellW=false;beatV=-1;nextN=-1;for(const s of slots.concat(xSlots)){s.k="";s.was=true;s.flash=0}drawExtra.n=-1;for(const s of xSlots)s.on=null;rsB.color(h.def.resource.color||"#7fd6c2");resName=h.def.resource.name||"";hpB.snap(1);const p=Math.round(6.12*U*DPR());pic.width=pic.height=p;const g=pic.getContext("2d");g.clip(circ(p/2,p/2,p/2));g.imageSmoothingQuality="high";g.drawImage(portrait(h.cls),-p*.06,-p*.03,p*1.12,p*1.12);bars.forEach(b=>b.paint())};
function hudUpdate(dt){
  const h=NB.hero;if(!hudOn||!h)return;if(h!==curH)hudNew(h);
  hpB.set(h.hp/h.maxHp,h.shield/h.maxHp);hpB.tick(dt);rsB.set(h.res/h.resMax);rsB.tick(9);
  txt(hpB.L,h.name);txt(hpB.R,big(Math.max(0,h.hp))+" / "+big(h.maxHp)+(h.shield>0?"  +"+big(h.shield):""));txt(rsB.L,resName);txt(rsB.R,Math.floor(h.res)+" / "+Math.round(h.resMax));
  nextHint(h,dt);for(const s of slots){const a=h.abs[s.i];if(a)drawSlot(s,a,h,dt)}drawExtra(h,dt);drawDash(h);drawBell(h);drawPips(h);drawLevel();drawBeat(h,dt);if(!NB.game.paused)hintUpdate(h,dt);
  const full=h.toll>=100;if(full!==bellW){bellW=full;cls(bellE,"full",full);if(full)sfx("tollFull")}cls(bellE,"press",NB.input.pressed[5]>.12);
  let a=0,b=0;const B=hudUpdate.b||(hudUpdate.b=[]),D=hudUpdate.d||(hudUpdate.d=[]);B.length=D.length=0;for(const s of h.statuses)(s.def.harmful?D:B).push(s);if(B.length>10)B.length=10;buffs.update(B);debs.update(D);cls(hud,"two",B.length>0&&D.length>0&&B.length+D.length>9);
  heroCast.update(h.cast,dt);updBoss(dt);updTarget(dt);drawRegion();drawBoons();
  const s=NB.run.state;/* one more life in the bag */{const n=s&&s.lives>0?1:0;if(lifeI._n!==n){lifeI._n=n;if(n&&!lifeI.src)lifeI.src=tileUrl({glyph:"hourglass",school:"radiant"},"brass");lifeI.style.display=n?"":"none"}}if(s){goldV=Math.abs(s.gold-goldV)<1?s.gold:lerp(goldV,s.gold,Math.min(1,dt*9));const q=Math.round(goldV);if(q!==goldS){if(q>goldS&&goldS>=0){gold._w=!gold._w;cls(gold,"bump",gold._w);cls(gold,"bump2",!gold._w)}goldS=q;goldT.textContent=q}}
  const low=h.alive&&h.hp/h.maxHp<.3;if(low!==lowOn){lowOn=low;cls(vig,"low",low);cls(hpB.e,"low",low);if(low)sfx("heart")}
  if(warnT>0){warnT-=dt;if(warnT<=0){cls(warnE,"on",false);cls(boW,"on",false)}}
  const G=NB.game,p=G.state==="clear"?(G.getOrb&&G.getOrb()?"Step into the light":""):"";if(p!==promptE._p){promptE._p=p;if(p)promptE.textContent=p;cls(promptE,"on",!!p)}
  if(!G.paused)hudHover(dt);else{rstX=NB.input.mx;rstY=NB.input.my;if(hovE){hovE=null;hideTip()}}
}
function toast(html,rim){const e=el("toast",toastE,html);skin(e,{rim,n:8,t:3.2,studs:0,alpha:.95});requestAnimationFrame(()=>e.classList.add("on"));setTimeout(()=>e.classList.remove("on"),3400);setTimeout(()=>{unskin(e);e.remove()},3900);while(toastE.children.length>3){unskin(toastE.firstChild);toastE.firstChild.remove()}}
/* the core also reports a released or cancelled hero skill as an interrupt: only a stun or fear counts as one */
const heroForced=()=>!!NB.hero&&NB.hero.statuses.some(s=>s.def.stun||s.def.fear);
/* the middle of the picture belongs to the fight: a refused button answers above the bar, a hint stands at the upper edge, in a king fight inside his plate */
NB.on("warn",t=>{if(!hudOn)return;t=String(t);const own=curH&&curH.denied===t;if(curH)curH.denied=null;if(own&&t==="Not ready yet")return;   /* the button itself turns red and shows the seconds */
  const E=!own&&curB?boW:warnE;cls(E===boW?warnE:boW,"on",false);txt(E,t);if(E===warnE)cls(warnE,"say",!own);E.classList.remove("on");void E.offsetWidth;E.classList.add("on");E._con=true;warnT=own?.9:2.6});
NB.on("wave",w=>{wave=w});
/* a king has fallen: half a second later (his slow end is over by then) the hero gets his level. Light, sound, the raised weapon and a slip at the left edge, nobody has to wait or click */
NB.on("grown",e=>{const h=e.h;if(!hudOn||!h||!h.alive)return;lvHold=NB.time+.55;C.after(.55,()=>{if(!h.alive||h.gone)return;sfx("levelUp");NB.fx.grown(h);levelSlip(e);if(!h.cast&&!(h.lock>0))h.model.play("victory",{loop:false,dur:1.5})})});
let lvS=null;
function slipOff(){const q=lvS;if(!q)return;lvS=null;q.classList.add("off");setTimeout(()=>{unskin(q);q.remove()},260)}
function levelSlip(e){
  if(lvS){unskin(lvS);lvS.remove()}const row=(t,k)=>"<p><span>"+t+"</span><i>"+big(e.was[k])+"</i><em>\u2192</em><b>"+big(e.now[k])+"</b></p>";
  const q=lvS=el("lvs",ui,'<div class="lvh"><div class="inkb" style="background-image:url('+inkUrl()+')"></div>Level '+e.level+"</div><div>"+row("Basic attack","light")+row("Right button","heavy")+row("Health","hp")+"</div>");ui.insertBefore(q,scr);/* under every page, but not dimmed with the display while somebody talks */
  skin(q.lastChild,{n:9,t:2.8,studs:0});timed.push({s:3.2,f(){if(lvS===q)slipOff()}});
}
NB.on("roomStart",slipOff);NB.on("state",s=>{if(s==="title"||s==="select")slipOff()});
for(const k of["roomStart","roomClear"])NB.on(k,()=>{wave=null;regK=""});
NB.on("rewarded",e=>{const c=e&&e.choice;if(c&&hudOn)toast(tileImg(itemIcon(c),RARE[rar(c)])+'<div><small>Gained</small><b style="color:'+rarC(rar(c))+'">'+esc(itemName(c))+"</b></div>",RARE[rar(c)])});
NB.on("interrupt",e=>{if(e.ent===NB.hero){if(heroForced())heroCast.broken();else heroCast.stop()}else if(e.ent===curT)tgC.broken();else if(e.ent===curB)boC.broken()});
NB.on("damage",e=>{if(e.tgt===NB.hero&&hudOn&&e.dealt>0){pic.classList.remove("hurt");void pic.offsetWidth;pic.classList.add("hurt")}});
/* something for the pot: equal finds are counted on one slip */
const finds={};
NB.on("ingredient",e=>{if(!e||!hudOn)return;const n=e.n||1;let f=finds[e.id];if(f&&f.e.isConnected&&f.till>NB.time+.3){f.n+=n;f.b.textContent="+"+f.n;f.e.classList.remove("bumpy");void f.e.offsetWidth;f.e.classList.add("bumpy");return}
  const t=el("find",findE,tileImg(e.icon||{glyph:"bowl",school:"verdant"},"fine")+"<b>+"+n+"</b><span>"+esc(e.name||"Something edible")+"</span>");finds[e.id]={e:t,b:t.children[1],n,till:NB.time+2.6};requestAnimationFrame(()=>t.classList.add("on"));setTimeout(()=>t.classList.remove("on"),2900);setTimeout(()=>t.remove(),3300);while(findE.children.length>4)findE.firstChild.remove()});
/* the edge of the view lights up when a blow strikes true */
NB.on("proc",e=>{if(!hudOn)return;edgE.style.setProperty("--c",schoolC(e.a.school));edgE.className="edg";void edgE.offsetWidth;edgE.className="edg on"});
NB.on("procUsed",e=>{if(!hudOn)return;edgE.style.setProperty("--c",schoolC(e.a.school));edgE.className="edg";void edgE.offsetWidth;edgE.className="edg use";const q=slots[e.a.slot]||xSlots[e.a.slot-6];if(q){q.e.classList.remove("spent");void q.e.offsetWidth;q.e.classList.add("spent")}});
/* one icon takes about 8 ms to paint. All of them are painted ahead, one per picture, but only while nothing is being fought: on the title, in menus, talks, fades and cleared rooms */
let ahead=null;
NB.on("frame",()=>{
  if(ahead&&!ahead.length)return;const G=NB.game;if(!G||!G.state)return;const calm=hudOn?G.paused||G.fading||G.state==="clear"||G.state==="safe":typeof warm==="undefined"||!warm.length;if(!calm)return;
  if(!ahead){ahead=[];const seen=new Set(),add=i=>{if(!i||!i.glyph)return;const k=iconKey(i);if(!seen.has(k)){seen.add(k);ahead.push(i)}};
    try{for(const k in NB.statuses){const s=NB.statuses[k];add({glyph:s.glyph,school:s.school})}for(const sc of["rime","ember","radiant"])for(const g of["mask","skull","crown"])add({glyph:g,school:sc});for(const f of Object.values(NB.foes.types||{}))add(f.icon);const A=NB.run.audit||{};for(const b of A.LIST||[])add({glyph:b.glyph,school:b.school});const X=NB.hero&&NB.builds[NB.hero.cls];if(X)for(const a of X.skills||[])add(a.icon)}catch(e){}return}
  const i=ahead.shift();try{NB.icons.get(i,192)}catch(e){}
});
/* ================================================================ overlay canvas: combat numbers, foe bars, edge hints */
let OW=1,OH=1,OD=1;const sprites=new Map(),digits=new Map();
/* words drawn before the font is ready are thrown away and set again */
if(document.fonts)Promise.all(["","bold ","italic ","italic bold "].map(s=>document.fonts.load(s+'20px "Trial Serif"'))).then(()=>sprites.clear(),()=>{});
NB.on("langFont",()=>sprites.clear());
/* words are set in the serif */
function sprite(s,px,fill,it,bare){/* bare: flat colour, no line around it */
  s=/[A-Za-z]{2}/.test(s)?NB.t(s):NB.nr(s);px=Math.max(7,Math.round(px));const k=s+"|"+px+fill+(it||"")+(bare?"b":"");let q=sprites.get(k);if(q){sprites.delete(k);sprites.set(k,q);return q}
  if(sprites.size>300)sprites.delete(sprites.keys().next().value);
  const f=(it?"italic ":"")+"bold "+px*OD+"px "+SERIF,c=cv(1),g=c.getContext("2d");g.font=f;const w=g.measureText(s).width,p=px*OD*.28;c.width=Math.ceil(w+p*2);c.height=Math.ceil(px*OD*1.34);
  g.font=f;g.textBaseline="middle";g.lineJoin="round";const y=c.height*.53;g.strokeStyle=css(INK,.97);g.lineWidth=Math.max(1.5,px*OD*.13);if(!bare)g.strokeText(s,p,y);const L=g.createLinearGradient(0,c.height*.18,0,c.height*.82);L.addColorStop(0,css(lite(fill,.3)));L.addColorStop(1,css(lite(fill,.1)));g.fillStyle=bare?fill:L;g.fillText(s,p,y);
  q={c,w:c.width/OD,h:c.height/OD,tw:w/OD,th:px*.8};sprites.set(k,q);return q;
}
const stamp=(q,x,y,k=1)=>og.drawImage(q.c,x-q.w*k/2,y-q.h*k/2,q.w*k,q.h*k);
/* ---- damage numbers. Every value to tune sits here; sizes are css pixels at 1280x720 and grow with the window ----
   One blow, one number. Flat white: the basic attack. Flat yellow: every skill. A critical shoots up to double its size, drops back and rests at one and a half times a normal number.
   A blast shows many criticals at once, all of them large. Only white and yellow on foes, never grey or dimmed, and no line around a digit. Everything that only trickles (burns, poison, helpers, blessings) is one smaller yellow sum beside the foe that counts up. */
const FCT=NB.fct={
  scale:1,pool:128,thin:3,edge:0,critEdge:0,space:0,critSpace:0,                  /* thin: cut off all around each stroke, in % of the height, the digit keeps its height; no line, no shadow; space between digits in % of their height */
  live:null,styles:{                                                /* h: height of a digit */
    hit:{h:20,fill:"#FFFFFF"},
    skill:{h:20,fill:"#FAE51A"},
    critHit:{h:26,fill:"#FFFFFF",crit:true},
    critSkill:{h:26,fill:"#FAE51A",crit:true},
    tick:{h:16,fill:"#FAE51A",life:1.05,at:[42,6]},            /* burn, poison, helpers, blessings: one sum per foe */
    heal:{h:18,fill:"#46E24A",prefix:"+",life:1.1,at:[-52,4]},
    taken:{h:21,fill:"#FF4B3E",prefix:"-",life:1.1,at:[52,4]}       /* damage to the hero */
  },
  normal:{life:1.2,in:.05,fade:.12},
  critical:{life:1.3,from:.3,peak:1.85,grow:.133,shrink:.15,fade:.14,jump:32},
  tier:{base:60,at:1,step:.13,min:1,max:1.2,ult:1.1},                 /* size by strength: never smaller than 1, .13 more for every ten times as much; the ultimate on top */
  counter:1.15,back:1.3,                                             /* the counter blow after a perfect dodge, the blow that strikes back */
  chain:{rest:.02,peak:.03,wait:.012},                               /* criticals in a row, for each step: resting size, extra height of the jump, longer at the top */
  wave:{gap:.01,within:.12,max:8},                                   /* criticals of one blast: seconds between two pops */
  one:{sec:.07,crit:.05},                                            /* blows of one skill on one foe closer together than this are one number that counts up */
  blast:{full:4,k:.8,peak:1.25,a:1,life:.8,most:8},               /* one blast over many foes: so many numbers at full size, then size, jump, strength and life of the others; most numbers of one blast */
  older:[1,1,1,1],                                              /* strength of the newest number of a foe, the one before, the ones before that */
  kill:{k:1.18,peak:1.6,full:5},small:{k:.95,hit:.85,peak:1.35},                 /* the blow that kills stands out, the other numbers of that foe go at once; full: so many of one blast at that size. small: blows on common foes that do not kill */
  king:1.12,                                                         /* numbers over a king are larger */
  place:{gap:.6,row:40,first:34,rowCost:62,glide:60,most:2,mostKing:4,hold:.45}, /* gap in digit heights, rows upwards from the head, most numbers of one foe, seconds a critical keeps its place */
  word:{life:1.2,px:17,fade:.35,pop:.13,from:1.9},                    /* pop, from: a big word lands from this size */
  onCrit:null                                                       /* function({tgt,amount,x,y}); also sent as event "critShown". Freeze, shake and sound listen to "damage" in fx.js and audio.js */
};
/* numerals: cut by hand in look, chunky wedge strokes, outlines from Skranji (lib/font-LICENSE.txt). Box 100 high */
const NUM={"0": [80.3, "M13 82.2Q12.4 81.3 12 80.7Q11.5 80 10.8 79.5Q10.7 78.9 10.5 78.5Q10.2 78.1 10.2 77.3Q9.9 77.1 9.8 76.7Q9.6 76.4 9.3 76L8.7 74.6Q7.7 73.6 7.8 73.4Q7.9 73.3 7.7 73.1Q7.4 72 7.4 72Q7.4 71.9 7.2 71.6L6.5 68.3Q6.1 66.7 6.1 66.3Q6.1 65.9 5.9 65.7Q5.6 64.1 5.3 63.9Q5.6 63 5.3 62.3Q4.9 61.4 4.8 61Q4.6 60.7 4.6 60.3Q4.5 59.6 4.6 59Q4.8 58.3 4.3 57.7Q4.4 56.1 4.3 55.7Q4.3 55.4 4.3 55Q4 53.6 4 53.3Q4 52.9 4.3 51.9Q4.3 51.4 4.2 50.8Q4.1 50.3 4.1 49.8Q4.3 48.1 4.1 47.7Q4 47.2 4.1 46.6Q4.4 45.5 4.3 45.2Q4.1 44.8 4.1 44.4Q4.4 43.1 4.3 43Q4.3 43 4.3 42.8Q4.4 42.1 4.4 41.4Q4.6 40.2 4.6 40.1Q4.5 40 4.5 39.7Q4.5 39.3 4.6 38.9Q4.8 38.4 4.6 38.1Q4.9 37.8 4.9 37.3Q4.9 36.9 5.2 36.6Q4.9 36.1 5.2 35.7Q5.4 35.2 5.6 34.7Q5.8 34.1 5.8 33.5Q5.8 33 6.1 32.5L6.5 31.1Q6.6 30.7 6.7 30.4Q6.8 30 7 29.7Q7.5 28.2 7.5 27.9Q7.5 27.6 7.7 27.3Q7.5 26.9 7.7 26.6Q8 26.2 8.1 25.8L8.9 24.1Q9.6 22.3 10.1 21.1Q10.6 20.1 11.1 19.8L11.9 18.2Q12.7 16.9 12.6 16.8Q12.5 16.7 12.8 16.7Q13.9 14.9 14.3 14.4Q14.6 13.8 15 13.1Q15.2 12.9 15.4 12.6Q15.6 12.4 15.8 11.8Q16.4 10.9 16.8 10.5Q17.2 10.2 17.6 9.8Q18.6 8.6 18.9 8.5Q19.1 8.5 19.1 8.2Q19.8 8.1 20.1 7.9Q20.4 7.7 20.8 7.4L21.8 6.4Q22.3 5.9 22.8 5.6Q23.2 5.3 23.8 5.1Q25.1 4.1 25.9 3.9Q26.7 3.7 27 3.1Q27.6 3.1 28.4 2.5Q28.8 2.5 29.2 2.4Q29.6 2.3 30 2.2Q30.5 2 30.8 1.9Q31.1 1.8 31.5 1.6Q32 1.6 33.1 1.4Q34.4 0.7 34.6 0.8Q34.9 0.9 35.1 0.9Q36.3 0.7 36.5 0.5Q36.8 0.3 37.1 0.2Q37.3 0.1 37.8 0.2Q38.2 0.2 38.7 0.1Q39.3 0.1 39.7 0.2Q40.2 0.2 40.7 0.1Q41.1 0.1 41.5 0Q42 -0 42.5 0.1Q42.9 0.1 43.3 0.2Q43.7 0.2 44 0.2Q44.4 0.3 44.8 0.3Q45.2 0.2 45.5 0.3Q46.9 0.9 47.2 1Q47.5 1.1 47.8 1.1Q48.4 1.4 49.5 1.6Q50.9 2.3 51.2 2.4Q51.5 2.5 52 2.7Q53.1 3.4 53.3 3.6Q53.5 3.8 54 4Q54.5 4.1 54.8 4.3L56.3 5Q58 5.9 58.3 6.3Q58.6 6.7 59.1 6.4Q59.7 7.3 60.1 7.7Q61.1 8.5 61.3 8.8Q61.6 9.1 62.2 9.3Q63.3 10.7 63.3 10.8Q64.7 11.8 65.1 12.3Q65.5 12.7 66 13Q66.6 14 67.1 14.2Q67.5 14.4 67.4 15.1Q68.1 15.5 68.4 16.1Q68.7 16.7 69.3 17.3Q70.4 19.1 70.5 19.8Q70.9 21.1 71 21.1Q71.2 21.1 71.2 21.3Q71.7 22.6 71.7 22.9Q72.3 24.4 72.6 24.9Q72.7 25.8 72.9 26Q73.1 26.3 73.2 26.6Q73.4 27.5 73.4 27.7Q73.4 27.9 73.7 28Q73.5 28.6 73.6 29.5Q73.7 30.3 74.3 30.6Q74.6 32 74.6 32.2Q74.5 32.4 74.5 32.6Q74.6 33.1 74.8 34Q75 34.8 75 35.6Q75 37 75.2 37.5Q75.4 38.1 75.5 38.7L75.7 40.1Q75.9 41.8 76 42.3Q76.1 42.7 76.1 43.2Q76.2 44.1 76.1 45.1Q76.1 46.1 76.3 47Q76.2 47.2 76.1 47.6Q75.9 48 75.9 48.4Q76.1 49.8 76.1 49.8Q76.1 50.5 76 51.4Q75.9 52.3 76.1 52.9Q76.3 54.5 76.1 55.2Q76.1 56.8 75.9 57.2Q75.8 57.6 76.1 57.9Q75.7 58.5 75.8 59.1Q75.9 59.8 75.8 60.4Q75.7 60.8 75.6 61.4Q75.5 61.9 75.4 62.3Q75.2 63.8 75 63.7Q74.9 63.6 74.9 63.9Q75 65.7 74.6 66.6Q74.5 67.2 74.3 67.6Q74.1 67.9 74 68.3Q73.5 70.2 73.4 70.7Q73.4 71.2 73.1 71.9Q72.4 73.7 72.4 74.1Q72.3 74.5 71.9 74.7L71.5 76.5Q70.8 77.8 70.6 77.8Q70.5 77.8 70.5 78Q70 79 69.7 79.3Q69.2 80.5 69.1 80.5L68.2 81.8Q67.5 82.9 67.3 83.3Q66.8 84.2 66.7 84.4Q66.6 84.5 66.4 84.8Q65.6 86 65.5 86.1Q64.6 87.1 64.4 87.3Q64.2 87.5 64.2 87.8Q63.9 88 63.7 88.3Q63.4 88.5 63.2 88.8Q62 90.1 61.9 90.2Q61.9 90.4 61.6 90.6Q60.7 91.4 60.7 91.5Q60.7 91.5 60.6 91.6Q59.1 92.8 58.8 93.2Q58.4 93.6 58 93.8Q56.7 95.1 56.6 95.3Q56.2 95.5 55.7 95.6Q55.3 95.7 54.9 95.9Q53.7 96.6 53.7 96.7Q53.7 96.8 53.6 96.8Q52.9 97.1 51.9 97.3Q50.8 97.8 50.2 97.8Q49.7 97.8 49.5 98.2Q48.2 98.5 47.9 98.8Q47.5 98.8 46.9 98.9Q46.4 99.1 46.1 99.3Q45.8 99.5 45.5 99.5Q45.1 99.4 44.7 99.4Q43.1 99.8 42.3 99.7Q41.5 99.7 40.4 99.8Q39.3 99.9 38.5 100Q37.7 100 37.1 99.9Q35.8 99.5 35.5 99.5Q35.3 99.5 35 99.4Q34 99.1 33.2 98.6Q32.8 98.4 32.4 98.2Q31.9 98.1 31.5 97.8Q31.1 97.6 30.7 97.4Q30.3 97.2 29.7 97.2Q29.2 96.6 28.5 96.4Q27.9 96.2 27.2 95.8Q26.6 95.3 26.2 95.1Q25.8 94.9 25.6 94.6Q24.5 94.1 24.5 94Q24.4 93.8 24.1 93.7Q22.9 92.8 22.9 92.8Q21.7 92 21.3 91.6Q20.9 91.3 20.4 90.9Q19.6 90.1 19.1 89.8Q18.6 88.8 18.1 88.4Q17.4 87.5 17.2 87.3Q16.8 86.7 16.3 86.4Q15.8 86 15.5 85.3Q14.7 84.8 14.3 84.4Q13.3 82.6 13 82.2ZM23.5 55.7Q24 57.6 24 58.6Q24.4 59.2 24.4 60.3Q24.9 61.3 25 61.9Q25.1 62.5 25.3 62.7Q25.7 63.9 26.3 65.3L26.9 67.4Q27.4 68.3 27.4 68.4Q27.4 68.5 27.5 68.8Q28 70.1 28.2 70.1Q28.4 70.1 28.4 70.3L29.2 71.6Q29.8 73.1 29.9 73.2Q30 73.4 30.1 73.6L31.1 74.9Q31.9 76 32 76Q33.6 77.2 33.6 77.3Q34.4 77.8 34.5 78Q34.7 78.1 35 78.1Q36.3 78.9 36.4 79Q36.5 79.1 36.8 79.1Q37.1 79.3 37.5 79.3Q37.8 79.3 38.2 79.4Q39 79.8 39.4 79.6Q39.8 79.5 40 79.5L41.5 79.6Q42.9 79.6 42.9 79.5Q43.9 79.4 44.3 79.1Q44.7 78.9 44.9 78.7Q46.4 78 46.8 77.6Q47.3 77.3 47.9 77.4Q49.1 76.3 49.2 76.2Q50.1 75.1 50.3 75Q50.5 74.9 50.6 74.6Q51.4 73.3 51.4 73.3Q51.8 72.7 52 72.2Q52.3 71.8 52.9 71.4Q53.6 69.7 53.9 69.1Q54.1 68.5 54.5 67.9Q54.6 66.5 54.9 66.2Q55 64.9 55.1 64.8Q55.3 64.7 55.3 64.4Q55.5 63.1 55.4 62.8Q56.4 60.8 56.2 59.6Q56.3 58.7 56.4 58.3Q56.6 57.9 56.3 57.7Q56.4 55.9 56.5 55.4Q56.6 55 56.6 54.6Q56.6 53.2 56.4 52.9Q56.3 52.6 56.6 52.4Q56.2 51.6 56.3 50.7Q56.4 49.8 56.2 49.2Q56.7 48.1 56.2 47.1Q56.4 46.8 56.3 46.4Q56.2 45.9 56.2 45.7L56.3 44.1Q56.3 43.1 56.1 42.3Q55.9 41.4 56 40.8L55.5 39.3Q55.3 38.7 55.1 38.2Q55 37.8 55.3 37.5Q55 37.2 55 36.6Q54.9 36 54.6 35.7Q54.5 34.6 54.4 34Q54.2 33.4 53.9 33.1Q53.7 32.6 53.7 32Q53.6 31.3 53.5 31.2Q52.8 30.2 52.8 29.8Q52.7 29.4 52.4 29Q51.7 27.9 51.1 27.6Q51 26.9 50.7 26.7Q50.4 26.4 50.1 25.8Q49.5 25.4 48.9 24.9Q48.3 24.5 47.9 23.8Q46.9 23.3 46.7 23.1Q46.6 22.9 46.5 22.8Q45.7 22.4 45.4 22.1Q45.1 21.8 44.6 21.8L43.5 20.7Q43.1 20.5 42.6 20.6Q42.1 20.7 41.8 20.6Q40.4 20.2 40.2 20.2Q39.9 20.2 39.6 20.4Q38.7 20.2 38.5 20.4Q38.2 20.5 38 20.4Q37.2 20.6 36.9 20.8Q36.7 21 36.3 20.9Q35.6 21.1 35.1 21.3Q34.6 21.5 34.1 21.8Q33.6 22.2 33.2 22.6Q32.8 22.9 32.4 23.5Q31.5 24.1 31.4 24.3Q31.3 24.5 31.3 24.8Q30.7 25 30.4 25.3Q30.1 25.7 29.7 25.8Q29.6 26.6 29.1 26.9Q28.5 27.3 28.5 28.2Q27.8 29 27.6 29.4Q27.5 29.8 27.1 30Q26.7 31.6 26.5 31.9Q26 33.3 26 33.3Q25.7 34.2 25.4 34.7Q25.2 35.2 25.1 35.8Q24.9 36.4 24.5 36.9Q24.3 38.4 24.1 38.6Q23.9 39.6 23.7 40.3Q23.5 41 23.4 41.9Q23.4 42.8 23.1 43.3Q23.1 44.4 23 45Q22.9 45.7 22.9 46.1Q22.9 47.5 22.9 47.7Q23 48 23 48.1Q23.4 49.9 23.1 51Q23 51.9 23.2 52.8Q23.4 53.8 23.2 54.8Z"], "1": [44.4, "M19.8 1.2Q20.8 1.4 21.2 1.4Q21.6 1.5 22.2 1.6Q23.6 1.9 24.1 1.6Q24.5 1.4 25.1 1.8Q25.7 1.6 26.2 1.5Q26.7 1.4 27.4 1.4Q27.8 1.4 28.3 1.4Q28.8 1.5 29.2 1.5Q30.9 1.4 31.3 1.5Q31.6 1.6 31.9 1.6Q33.3 1.6 33.6 1.5Q33.7 2 34.1 2.2Q34.5 2.3 34.7 2.5Q35.5 3.6 35.5 3.7Q35.5 3.8 35.6 4.1Q36.3 5.3 36.4 5.8Q36.8 8.6 36.7 11Q36.7 13.4 36.4 15.7Q36.3 16.5 36.2 17.3Q36 18.2 36.2 18.9Q36.5 21 36.5 22.3Q36.5 23.6 36.3 24.6Q36 27.1 36 28.4Q36 29.8 35.9 30.8Q35.9 31.1 35.9 31.9Q35.9 32.6 35.6 33.1Q35.9 33.8 35.8 34.4Q35.6 35.1 35.6 35.7Q35.6 36.6 35.9 37.2Q35.6 39.1 35.8 40.6Q35.9 42.1 35.9 43.2Q36 45.4 35.6 48Q35.5 48.4 35.5 49.4Q35.3 50.5 35.3 50.6Q35.4 50.8 35.4 51.1V53Q35.5 54.2 35.6 54.3Q35.6 54.5 35.6 54.6Q35.9 55.6 35.6 56.6Q35.4 57.6 35.4 58.6Q35.5 59.6 35.4 59.8Q35.4 59.9 35.4 60.1Q35.4 60.7 35.4 61Q35.5 61.4 35.6 61.9Q35.6 63 35.6 63.8Q35.5 64.7 35.5 65.7Q35.5 66.1 35.6 66.5Q35.6 66.9 35.6 67.2Q35.5 70 35.7 71.2Q35.9 72.4 35.9 73.7Q36 74.9 36 76Q36 77.1 36.3 78.1Q36.4 78.7 36.4 79.4Q36.3 80 36.4 80.5Q36.5 80.9 36.7 81.3Q36.8 81.7 36.9 82.1Q36.8 83.5 37 84.4Q37.2 85.2 37.3 86Q37.2 86.6 37.3 87.1Q37.5 87.5 37.5 87.9Q37.3 88.9 37.5 89.4Q37.6 89.8 37.6 90.4Q37.7 91 37.6 91.5Q37.6 92 37.8 92.7Q37.6 93.3 37.7 94Q37.8 94.6 37.8 95.4Q37.8 95.8 37.7 96.1Q37.6 96.4 37.7 96.8Q36.7 98.1 36 98Q35.3 98 34.7 98Q33.3 98 32.9 97.6Q31.1 97.8 30.6 98Q30.1 98.1 29.7 98.2Q29.3 98.4 28.9 98.4Q28.4 98.4 28.2 98.4Q27.4 98.4 27.1 98.4Q26.7 98.5 26.5 98.5Q23.8 98.5 22.6 98.8H20.8Q19.6 98.5 18.8 98.5Q18 98.5 17.7 98.4Q16.4 98.1 16.4 98Q16.4 98 16.3 98Q15.2 98 14.7 97.5Q13.8 96.3 13.9 95.7Q13.9 95.1 13.4 94.5Q13.7 93.8 13.8 93.1Q13.8 92.3 14.1 91.4Q14.2 90.9 14.2 90.4Q14.2 90 14.3 89.3Q14.5 88.8 14.5 88.4Q14.5 88 14.5 87.9Q14.5 87 14.5 86.2Q14.6 85.4 14.7 84.8Q14.9 83.3 14.9 81.9Q14.9 80.5 15.1 79.1Q15 78.7 14.9 78.5Q14.9 78.2 14.9 77.7Q14.9 77.3 15 76.9Q15.1 76.4 15.1 76Q15 73.8 15.1 72.9Q15.2 72 15.2 71Q15.2 69.6 15.3 69.4Q15.4 69.3 15.4 69.2Q15.2 67.9 15.4 67.2Q15.5 66.5 15.5 65.6Q15.8 64.3 15.8 63.8Q15.6 63 15.8 62.3Q16 61.7 16 61Q16.1 58.6 16.1 57.4Q16.1 56.3 16.1 54.6Q16.1 52.8 16.2 52.5Q16.3 52.1 16.4 51.7Q16.3 51.1 16.3 50.7Q16.4 50.3 16.4 49.9Q16.4 49.5 16.3 49.1Q16.3 48.6 16.3 48.3Q16.3 47.2 16.5 46.3Q16.7 45.4 16.5 44.4Q16.4 42.4 16.5 42.1Q16.5 40.8 16.5 40.4Q16.4 40.1 16.5 39.9Q16.5 38.2 16.4 36.8Q16.3 35.5 16.4 33.7Q16.4 32.9 16.3 32.5Q16.1 32.1 16.1 31.7Q16.1 30.7 16.3 29.8Q16.4 28.9 16 27.9Q15.6 27.7 15.2 27.9Q14.9 28 14.3 28Q12.8 28.2 12.7 28.4Q11.5 28.5 10.2 28.4Q8.9 28.2 7.6 28.4Q7.4 28.5 7 28.7Q6.6 28.9 6.2 28.9Q5.3 28.4 4.7 28.4Q4.1 28.5 3.9 28.4Q3.4 28.1 3.1 27.7Q2.8 27.2 2.6 26.7Q1.8 25.4 1.7 25.3Q1.5 25.3 1.4 25Q1.2 24.5 1.2 23.8Q1.3 23.1 1.5 22.4Q2.2 21.1 2.6 20.6Q3 20 3.2 19.7Q4.1 18.6 4.1 18.4Q4.1 18.3 4.3 18.2Q5.4 16.9 5.5 16.7Q5.6 16.5 5.8 16.2Q6.8 15.3 6.8 15.2Q6.7 15.1 6.8 15.1Q8 13.8 8.1 13.4Q8.1 13 8.5 12.7Q8.9 12.5 9.1 11.8Q9.3 11.2 9.6 10.8Q10.5 9.6 10.5 9.5Q11.2 8.4 11.2 8.3Q11.1 8.2 11.4 8.1Q11.9 7.3 11.9 6.4Q12.8 5 13.3 4.2Q14.3 3.6 14.3 3.1Q15 2.4 15.2 2.3Q15.5 2.3 15.8 2.2Q17.4 1.4 18.1 1.6Q18.7 1.8 19.4 1.4Z"], "2": [72.8, "M48.8 3.7Q50 3.2 50.4 3.6Q51.3 4.1 51.9 4.5Q52.6 4.9 52.8 5.5Q54.5 6.2 54.9 6.4Q56 7.6 56.4 7.8Q56.7 8.1 57 8.4Q57.3 9 58.1 9.5Q58.5 10.5 58.6 10.5Q58.8 10.5 58.9 10.8Q59.3 11.3 59.5 11.8Q59.7 12.4 60.1 12.7L61.7 14.8Q62.8 16.2 62.8 16.7Q62.9 17.3 63.2 17.9Q64.1 19.3 64.4 19.7Q64.7 20.1 65 20.5Q65.2 20.9 65.3 21.6Q65.3 22.3 65.6 22.9Q65.9 23.6 65.9 24.2Q65.9 24.8 66.1 25.4Q66.4 25.9 66.9 27.2Q67.4 28.5 67.4 29.4V31.2Q67.4 32.1 67.5 33Q67.7 33.8 67.7 34.8Q67.4 35.9 67.4 36.5V37.9Q67.4 38.4 67.2 39.7Q66.8 41.5 66.3 42.6Q66 43.5 65.6 44.1Q65.2 44.6 64.4 45Q64.1 45.9 63.7 46.7Q63.4 47.5 62.8 48.3L61.9 49.5Q61.5 50.2 61.1 50.7Q60.7 51.2 60.3 51.6Q58.8 53.3 58.2 53.6Q57.5 54.2 56.7 54.3L55.7 55.4Q55.4 55.7 55.1 55.9Q54.8 56.1 54.6 56.7Q54 56.9 53.7 57.2Q53.5 57.6 52.8 57.8Q51.8 58.8 51.7 58.8Q51.1 59.6 50.8 59.8Q50.4 59.9 50 60.1Q49.1 60.8 48.9 61Q48.8 61.2 48.6 61.3Q47.7 62.2 47.5 62.3Q46.7 63.1 46.6 63.1Q46.4 63.1 46.1 63.4Q45.3 64 45.1 64.3Q44.8 64.5 44.4 64.5Q43 65.7 42.4 66Q41.7 66.3 41.1 66.9Q40.8 67.1 40.6 67.4Q40.3 67.8 40 68Q38.9 68.8 38.7 68.9Q38.5 69 38.2 69.3Q37.3 69.7 37.3 69.8Q37.2 70 36.9 70.1Q36.5 70.5 36 70.8Q35.4 71.1 34.9 71.6Q34.1 72.3 33.8 72.5Q33.6 72.8 33.2 72.8Q32.5 73.4 31.6 74Q30.7 74.5 30.1 75.2Q28.9 75.5 28.2 76.4Q27.4 77.2 27 77.4L29.2 78.7Q29.8 78.6 30.6 78.7Q31.4 78.7 32.2 78.7Q32.7 78.9 33.2 78.8Q33.7 78.7 34.2 78.7H36.2Q37.8 79 39.6 78.9Q41.3 78.9 43.5 79.1Q44.7 79.3 44.7 79.2Q44.8 79.1 45.1 79.1Q45.8 79 46.6 78.7Q47.4 78.6 48 78.6Q48.6 78.6 49.3 78.5Q50.2 78.1 50.4 78.2Q50.5 78.3 50.8 78.3H52.8Q55.1 78 55.5 77.8Q56 77.7 56.4 77.5Q56.7 77.3 57.2 77.2Q58.6 77.1 58.7 77Q58.8 76.9 59 76.8Q61.1 76.8 62.1 76.4Q63.8 76 64.1 75.9Q64.4 75.8 64.8 75.6Q65.9 75.2 66.1 75.3Q66.4 75.4 66.6 75.4Q67.8 75.2 68 75.4Q68.2 75.6 68.4 75.6Q69 76.2 69 77Q69 77.8 68.4 78.5Q68.4 79.5 68.3 80.3Q68.1 81.1 67.8 81.8Q67.5 82.6 67.3 83.4Q67.2 84.2 66.9 84.9Q66.9 85.7 66.8 86.2Q66.8 86.6 66.6 87L66.5 88.5Q66.3 89.7 66.1 90Q65.9 91.4 65.9 91.5Q66 91.6 66 91.8Q65.6 92.7 65.6 93.2Q65.6 93.7 65.5 94.1Q65 95.3 64.8 95.5Q64.7 95.7 65 95.9Q63.8 97.1 63.3 97.8Q62.8 97.7 62.6 98Q62.5 98.4 62 98.6Q60.6 98.2 60.6 98.2Q59.3 98.2 58.9 98.1Q58.5 98 58.1 97.8Q57.1 97.8 57 97.7Q56.8 97.6 56.6 97.7Q55.8 97.6 55 97.5Q54.2 97.5 53.2 97.5Q52.3 97.5 51.4 97.5Q50.5 97.5 49.6 97.5Q48.8 97.5 48.1 97.5Q47.4 97.5 46.4 97.3Q46 97.3 45.6 97.3Q45.2 97.3 44.9 97.3Q43.9 97.5 42.8 97.6Q41.7 97.7 40.3 97.6H38.6Q38.2 97.6 37.9 97.7Q37.6 97.7 37.2 97.7Q36 97.8 35 97.8Q34 97.7 32.9 97.8Q32.3 97.8 31.8 97.9Q31.4 98 30.9 98Q29.6 97.7 29.4 97.8Q29.3 98 29.1 98Q27.4 98 26.9 98Q26.5 98.1 26 98.1Q25.4 98.1 24.9 98Q24.4 98 24 98.1Q22.7 98.1 22.5 98Q22.3 98 22 98.1Q20.4 98.5 19.9 98.5Q19.4 98.5 18.7 98.6H17.3Q15.5 99 14.9 98.9Q14.3 98.9 13.7 99Q12 99.3 11.6 99.2Q11.2 99.1 11 99.4Q10.3 99.1 9.4 99.2Q8.4 99.3 7.5 99Q5.7 98.4 5.3 98.1Q4.5 96.8 4.4 96.6Q4.3 96.4 4.3 96.2Q4 94.7 4.1 94.5Q4.1 94.2 4.1 94Q3.9 92.7 3.9 92.4Q4 92 4 91.6Q4 90.6 3.8 89.8Q3.6 88.9 3.6 87.8Q3.9 86.1 3.7 84.7V82.1Q3.7 80.5 3.6 80.3Q3.5 80 3.5 79.8Q3.4 79.3 3.4 78Q3.4 76.8 3.6 76.5Q3.7 75.4 3.8 75.3Q3.9 75.2 3.9 75.1Q4.1 74.5 4.3 73.8Q4.5 73.2 4.8 72.5Q6.1 71.5 6.1 71.5Q6.8 70.6 7.1 70.3Q8.8 69.2 9.2 68.7Q9.4 68.4 9.8 68.1Q10.1 67.9 10.3 67.6Q11 67 11.3 66.5Q11.6 66.1 12 65.8Q12.5 65.3 13.3 64.8Q14.5 63.8 14.5 63.8Q14.6 63.8 14.7 63.6Q15.4 63 15.7 62.7Q16 62.3 16.3 62.1Q17.2 60.9 17.3 60.9Q17.4 60.9 17.6 60.8Q18.3 60.4 18.5 60.2Q18.7 60 19.1 59.9Q20 59.2 20.4 58.9Q20.8 58.6 21.2 58.3L22.3 57.4L23.5 56.5Q24.1 55.7 24.4 55.7Q24.7 55.6 25.1 55.4Q25.8 55 25.9 54.8Q26 54.6 26.2 54.5Q27.1 53.8 27.5 53.4Q29.3 52.6 29.7 52.2Q30.1 51.7 30.7 51.5Q31 51.2 31.2 51Q31.4 50.7 31.6 50.3Q31.9 50.2 32.2 50Q32.5 49.8 32.9 49.7Q34.4 48.9 34.5 48.9Q34.6 48.9 34.7 48.8Q36.2 47.9 36.2 47.9Q37.3 47 37.3 46.8Q37.3 46.7 37.6 46.4Q38.2 46.1 38.5 45.7Q38.9 45.3 39.1 44.9Q40 44.3 40.4 43.8Q40.8 43.3 41.5 43Q42.1 42.3 42.6 41.9Q43 41.4 43.5 40.8Q44.6 39.5 44.8 39Q45.6 37.8 45.7 37.7Q45.7 37.7 45.7 37.5Q46.5 36.2 46.5 35.9Q46.5 35.5 46.6 35.1Q47.4 32.9 47.5 30.8Q47.8 29.7 47.7 28.5Q47.7 27.3 47.3 26.3Q46.1 24.8 45.8 24.4Q45.3 23.5 44.7 22.8Q43.7 22 43.4 22Q42.9 21.7 42.7 21.5Q42.5 21.3 42.2 21.1Q40.9 20.9 40.8 20.9Q39.4 20.1 39 20.2Q38.6 20.2 38 20.1Q36.9 19.8 35.6 20.1Q34.5 20 34.3 20.1Q34.1 20.2 33.8 20.4Q33.1 20.7 32.8 20.7Q32.5 20.7 32 20.9Q30.6 21.8 30.1 22Q29.6 22.2 29.3 22.4Q28.3 23.6 28.2 23.7Q28.2 23.8 27.9 24L26.9 25.1Q26.5 25.7 26.3 26Q26.2 26.3 26.1 26.6Q25.8 27.6 25.7 27.7Q25.6 27.7 25.4 28Q24.9 29.3 24.7 29.4Q24.3 30.7 24 31Q23.5 32.4 23.4 32.6L22.5 33.9Q22 35.1 21.3 35.2Q19.4 35.2 18.7 35.2Q18 35.2 17.2 35.1Q16.1 34.4 15.9 33.9Q15.4 33.7 14.9 33.3Q14.3 33 13.7 32.8Q12.8 32.4 12.7 32.2Q12.7 32.1 12.4 32Q11 31.3 10.8 31.2Q10.7 31.1 10.5 31Q9.7 30.2 9.4 30Q9.2 29.9 8.9 29.7Q8.1 28.5 7.9 28.4Q7.6 28.4 7.5 28.1Q6.5 27.2 6.5 27.1Q5.3 26 4.8 25.3Q4.5 25 4.3 24.8Q4 24.5 3.9 24.1Q3.6 23.6 3.7 23.1Q3.7 22.6 3.4 22Q3.5 20.6 3.4 20.6Q3.4 20.5 3.4 20.2Q3.6 19.3 3.9 19.1Q4.1 18.9 4.3 18.7Q4.8 17.6 4.8 17.3Q5 17 5.4 16.7Q5.7 16.4 5.9 16.1Q6.8 14.9 7 14.9Q8.1 13.6 8.7 13.3Q9.6 12.2 9.9 11.8Q10.3 11.3 10.6 11.1Q11.5 10.4 11.6 10.4Q11.8 10.3 11.9 10.2Q12.3 9.9 12.5 9.6Q12.8 9.4 13 9.1Q14.3 8.2 14.5 8.1Q16 7.4 16.3 7.3Q16.7 7.1 16.9 6.8Q17.3 6.5 17.9 6.2Q18.5 5.9 18.7 5.5Q19.5 5.3 20 4.9Q20.4 4.5 21.1 4.2L22.5 3.7Q23.2 3.6 23.9 3.2Q25.2 2.5 25.3 2.3Q25.8 2.4 26.3 2.2Q26.7 2 27.4 1.9Q28.8 1.6 29.3 1.6Q30.7 0.9 31.1 1Q31.5 1.1 31.9 1.1Q33.2 0.3 34.2 0.3Q35.3 0.3 36.4 0.3Q37.3 0.5 37.6 0.4Q37.8 0.3 38 0.6Q39.6 0.3 40.2 0.3Q40.8 0.2 41.5 0.3Q42 0.5 42.4 0.8Q42.9 1.1 43.4 1.1L46.1 1.9Q47.7 2.5 48.8 3.1Z"], "3": [73.6, "M48.8 41.9Q50.2 42.7 50.6 42.8Q51 42.8 51.3 43Q51.7 43.1 51.9 43.3Q52.2 43.5 52.6 43.6Q54 44.3 54 44.2Q54.1 44.1 54.2 44.3L55.5 45Q56.7 46.2 56.8 46.2Q58 47.2 58.1 47.2Q58.2 47.2 58.4 47.4Q58.8 47.7 59.1 48Q59.4 48.3 59.7 48.5Q59.9 48.8 60.4 49.1Q60.8 49.4 61.1 49.9Q62.2 51.7 63 51.9Q63.4 52.9 64.6 53.6Q65.1 54.3 65.2 54.7Q65.3 55.1 66 55.4Q66.1 55.7 66.3 56.2Q66.5 56.7 66.8 57L67.5 58.5Q67.5 58.8 67.7 59.2Q67.8 59.6 67.9 59.9Q68.4 61.3 68.4 62.2Q69 63.9 69.2 64.3Q69.1 64.7 69.2 65Q69.2 65.4 69.2 65.8Q69.3 66.2 69.4 66.5Q69.5 66.9 69.6 67.4Q69.6 67.8 69.5 68.2Q69.5 68.7 69.6 69Q69.7 70.2 69.7 70.7Q69.6 71.1 69.6 71.5Q69.3 72.5 69.3 73.4Q69.2 74.2 69.1 75.1Q68.8 75.9 68.8 76.5Q68.8 77.2 68.3 77.6Q68.4 78.7 68.2 79.2Q67.9 79.6 67.8 79.9Q67.3 80.9 66.8 81.7Q66 82.5 65.9 83Q65.7 83.4 65.8 83.9Q65.9 84.4 65.6 84.8Q65.1 85.4 64.8 85.7Q64.6 86 64.3 86.2Q63.4 87.5 63 88.2Q62.8 88.7 62.4 89.2Q62 89.7 61.7 90.1Q61.1 90.4 60.8 91.4Q60.3 91.5 60.1 92Q59.8 92.4 59.4 92.7Q59.1 92.9 58.7 93.3Q58.2 93.6 57.7 93.8Q56.6 94.5 56.4 94.7Q56.3 94.9 56.2 95Q55.3 95.3 55 95.4Q54.6 95.5 54.4 95.7Q52.4 96.3 51.8 96.4Q50.5 96.7 50 96.9Q48.7 97.3 48.4 97.6Q48 97.8 47.7 97.8Q46.7 97.7 46.2 98Q44.9 98.1 44.6 98Q44.3 98 43.9 98Q42.7 98.4 41.7 98.6Q40.7 98.9 40.6 98.8Q40.6 98.8 40.3 98.8Q39.5 98.8 38.6 99.4Q37.3 99.1 37.2 99.2Q37.1 99.3 36.8 99.3Q35 99.4 33.8 99.1H31.4L29.4 98.8Q29.1 98.8 28.4 98.6Q27.8 98.4 27.5 98.4Q26.9 98.2 26.3 98.2Q25.7 98.2 25.2 98.1Q24.1 98.1 23.5 97.5L22 97.2Q21.6 97.1 21.2 96.9Q20.9 96.7 20.5 96.9Q19.2 95.9 18.7 95.9Q17.3 95 16.9 94.6Q15.8 94 15.7 93.8Q15.6 93.7 15.4 93.5Q14.5 92.8 13.9 92.8Q13.6 92.2 13 92Q12.4 91.8 12.1 91.1L11.1 90.1Q10.2 89.3 10.1 89.2Q10.1 89.1 9.9 88.9Q8.7 87.9 8.5 87.6Q8.3 87.4 8 87.1Q6.7 86.1 6.5 86Q6.1 84.7 5.7 84.7Q5 83.5 4.9 83.3Q4.8 83.1 4.8 82.7Q4.9 81.1 5.1 80.8Q5.3 80.5 5.4 80.2Q5.8 79.9 6.2 79.6Q6.6 79.3 6.8 78.7Q7.6 77.7 7.9 77.6Q8.1 77.6 8 77.3Q9.4 76.3 9.6 76.1Q9.8 75.9 10.2 75.9Q11.1 74.7 11.2 74.5Q11.2 74.3 11.5 74.3Q11.9 73.7 12.1 73.6Q12.3 73.4 12.5 73.3Q12.5 72.9 12.8 72.8Q13.2 72.7 13.2 72Q14.7 70.9 15.2 70.4Q15.6 70 16.1 69.6Q16.5 69.3 16.8 69Q17 68.8 17.6 68.8Q18.1 68.7 18.4 68.9Q18.7 69 19.4 69.2Q20 70.5 20.2 70.7Q20.4 71 20.5 71.4Q22 72.3 22.1 72.5Q22.7 73.6 23 73.8Q24.4 74.9 24.7 75.1Q25.1 75.2 25.3 75.5Q26 75.8 26.4 76.1Q26.9 76.4 27.5 76.7L28.8 77.4Q30.3 78.3 30.9 78.7Q31.5 79 32.5 79Q33.3 79.5 33.6 79.4Q34 79.4 34.2 79.4Q35.9 80 36.2 80.1Q36.5 80.2 37.2 80Q39 80 39.6 79.9Q42 79.1 42.6 78.7Q42.9 78.5 43.2 78.3Q43.5 78.2 43.7 77.7Q44.3 77.8 44.7 77.3Q45.1 76.8 45.7 76.5Q46 75.9 46.4 75.4Q46.7 75 47.4 74.7L48 73.2Q48.4 72.8 48.5 72.5Q48.6 72.1 48.9 72Q48.9 71.2 49.4 70.6Q49.8 70 49.5 69.2Q49.7 68.8 49.7 68.4Q49.6 68 49.6 67.6Q49.6 67 49.7 66.7Q49.7 66.3 49.6 65.9Q49.5 65.7 49.5 65.3Q49.5 64.9 49.3 64.5Q49.2 64.1 48.9 63.9Q48.7 63.6 48.4 63.4Q48.2 62.7 47.9 62.6Q47.7 62.5 47.5 62.2Q47.3 61.9 46.9 61.8Q46.5 61.6 46.2 61.3Q44.6 60.4 44.4 60.3Q43.7 59.8 43.5 59.7Q43.4 59.6 43.1 59.4Q41.3 58.7 41.1 58.6Q40.8 58.5 40.4 58.3Q40.2 58.1 39.7 58Q39.3 57.9 39 57.8Q37.6 57.6 37.5 57.6Q36.5 57.4 36.2 57.4Q35.9 57.4 35.6 57.3Q34.4 57.3 34.1 57.2Q33.8 57 33.6 57Q33.2 56.9 32.8 57Q32.4 57.2 32 57.2Q31.6 57.2 31.3 57.1Q30.9 57 30.5 57L29.1 57.2Q27.9 57.4 27.8 57.4Q27.6 57.3 27.4 57.3Q26.2 57.4 26 57.4Q25.8 57.3 25.6 57.3Q25.2 57.4 24.6 57.6Q24 57.7 23.4 57.6Q22.3 57.2 22.1 56.8Q22 56.4 21.6 56.4Q21.2 55.4 21.2 55Q21.2 54.7 20.9 54.5Q20.4 53.2 20.3 53Q20.3 52.9 20.3 52.8Q19.6 51.1 19.4 50.8Q18.7 50.1 18.7 49.9Q18.6 49.7 18.6 49.4Q18.3 49.2 18.1 48.7Q18 48.3 17.8 47.7Q17.6 47.1 17.5 46.3Q17.4 45.5 17 44.9Q17.4 43.6 17.2 43.5Q17 43.3 17.3 43Q18.3 42.2 18.5 42.1Q18.6 41.9 18.9 41.7Q20.1 41.2 20.4 41Q21.4 40.1 22 39.9Q22.9 38.8 23.2 38.7Q23.5 38.6 23.9 38.3Q25.3 37.4 25.6 37.3Q26.5 36.5 26.6 36.5Q26.7 36.5 26.9 36.4Q28.7 35 29.2 34.6Q30.5 33.8 31.3 33.3Q31.6 33 31.9 32.6Q32.2 32.2 32.5 32.1L34.7 30.4Q36 29.5 36 29.5Q37.2 28.4 37.7 28Q38.2 27.6 38.7 27.2Q39.6 26.4 39.7 26.3Q39.8 26.2 39.9 26Q41.1 25.3 41.5 25.1Q42.2 24.5 42.4 24.4Q42.6 24.2 42.7 23.8Q43.3 23.7 43.5 23.5Q43.8 23.2 44.2 22.9Q45.5 22.2 45.5 22.1Q45.5 22 45.6 21.9Q46.1 21.5 46.2 21.3Q46.4 21 46.6 20.7Q46.5 20.4 46 20.4Q45.5 20.4 45.2 20.2Q44.8 20.1 44.4 20.2Q43.9 20.2 43.5 20.2Q42.2 20 42.1 20Q42 20.1 41.8 20.1Q41.3 20.1 41 20Q40.7 20 40.2 20.1Q38.4 19.8 37.1 20.1Q36.5 20.1 36 20Q35.4 20 34.7 20.1L32.8 20.2Q32 20.1 31.4 20Q30.7 20 29.7 20.1Q28.3 20.2 28.2 20.3Q28 20.4 27.6 20.2Q27 20.2 26.2 20.3Q25.4 20.4 24.7 20.5Q24.3 20.5 23.8 20.5Q23.4 20.5 23.1 20.6Q21.8 21 21.6 21.1Q21.4 21.3 21.2 21.3Q19.9 21.5 19.6 21.5Q19.2 21.5 18.7 21.8Q17.4 22.2 17.3 22.2Q16.1 22.3 15.9 22.4Q15.8 22.6 15.5 22.7Q13.7 23.3 13 23.6Q12.4 23.8 11.8 24.1H9.4Q8.3 22.6 8 22.4Q8 21.5 7.6 21Q7.2 20.5 7.1 19.6Q6.7 19.2 6.5 18.3Q6.1 17.4 6.1 16.6Q5.7 15.7 5.7 15.3Q5.7 14.9 5.4 14.4Q4.9 12.9 4.9 12.5Q4.5 11.1 4.5 10.9Q4.5 10.8 4.4 10.5Q3.6 9.1 3.5 8.7Q3.4 8.4 3.1 8.1Q3.1 6.8 2.7 6.2Q2.3 5.5 2.1 4.9Q2.1 3.3 2.1 3.3Q2.1 2.7 2.3 2.3Q2.5 2 2.5 1.5Q3.6 0.6 3.9 0.7Q4.3 0.9 4.5 0.9Q5.9 0.6 5.9 0.7Q5.9 0.7 6.1 0.7Q7.4 0.6 7.9 0.9Q9 0.7 9.1 0.8Q9.2 0.9 9.3 0.9Q10.6 1.1 10.8 1Q11.1 0.9 11.4 1.1Q12.4 1.1 13.4 1.1Q14.5 1.2 15 1.4Q15.6 1.5 16.3 1.5Q17 1.6 17.8 1.5Q18.5 1.4 19.4 1.5Q19.8 1.6 20.1 1.8Q20.5 1.9 21.1 2Q21.6 2 22.1 2Q22.6 1.9 23.2 2H26.2Q27.2 2 27.4 2Q27.5 1.9 27.8 2Q28.8 2.2 29.2 2.1Q29.6 2 30.1 2Q30.6 2 30.9 2.1Q31.3 2.2 31.6 2Q32.2 2 32.6 2Q33.1 1.9 33.3 2Q33.8 2 34.2 1.9Q34.6 1.8 35.1 1.8Q36.5 1.9 36.5 1.8Q36.5 1.8 36.8 1.8Q38.2 2 38.4 2Q38.6 1.9 38.7 2Q39.5 2.3 40.2 2.3Q41.5 2.4 41.7 2.4Q42 2.4 42.1 2.5Q42.5 2.7 43 2.5Q43.5 2.4 44 2.4Q44.6 2.4 45.1 2.5Q45.6 2.7 46 2.3Q47.4 2.5 47.4 2.5Q47.4 2.4 47.5 2.4Q48.4 2.4 49.2 2.4Q50 2.4 50.8 2.4Q51.7 2.4 52.6 2.4Q53.6 2.4 54.6 2.3Q55 2.3 55.6 2.2Q56.2 2 56.8 2.2Q57.2 2.3 57.7 2.2Q58.2 2.2 58.8 2.2Q59.5 2.2 60.3 2.2Q61.1 2.2 61.6 2.3Q62.6 2.7 62.9 2.7Q63.2 2.8 63.2 2.5Q64.1 3.3 64.8 4.2Q65.5 5 65.5 5.4Q65.5 5.8 65.7 6.2Q65.9 6.5 66.1 6.9Q66.3 7.2 66.3 7.6Q66.4 8 66.3 8.5Q66.1 9.1 66.3 9.8V13.8V15.3Q66.4 16 66.4 16.7Q66.4 17.5 66.4 18.6Q66.5 20 66.4 20.2Q66.4 20.5 66.4 20.7Q66.6 21.8 66.6 21.9Q66.5 22 66.5 22.3Q66.5 23.2 66.6 23.8Q66.6 24.5 66.4 25.1Q66.1 25.8 65.6 26.6Q65.3 26.8 65.1 27.1Q64.8 27.3 64.6 27.6Q63.9 28.4 63.7 28.5Q63.5 28.6 63.7 29Q63.2 29 62.9 29.2Q62.6 29.4 62.4 29.7Q61.9 30.2 61.5 30.4Q61.2 30.7 61 31.1Q59.5 32 59.1 32.3Q58.8 32.6 58.5 32.9Q57.2 33.7 57 34.1Q56.8 34.4 56.6 34.7Q55.8 35.5 55.1 35.7Q54.4 36.6 54.3 36.7Q54.2 36.8 54.1 36.8Q53.2 37.9 53.1 37.9Q52.6 38.6 52.1 38.8Q51.7 39 51.4 39.5Q50.4 40.4 50.2 40.5Q49.7 40.9 49.4 41.2Q49.1 41.5 48.8 41.9Z"], "4": [71.7, "M59.7 51.5Q61.1 51.4 61.5 51.4Q61.9 51.5 62.1 51.5Q63.8 51.4 64.6 51.1Q65.1 51.4 65.6 51.4Q66.1 51.4 66.9 51.5Q68.2 53 68.3 53.9Q68.3 54.8 68.1 55.9Q68.1 56.4 68 56.7Q67.9 57 67.9 57.4Q67.9 57.8 68.1 58.2Q68.2 58.6 68.1 59L67.9 60.8Q67.9 61 68 61.6Q68.1 62.2 67.9 62.3Q67.8 63.6 67.9 63.9Q68.1 64.3 68.1 64.8Q67.9 65.9 67.9 67.3Q67.8 68.7 68.1 69.7Q68.3 71.1 68.2 71.4Q67.2 72.8 66.8 72.9Q66.4 72.9 66.4 73.1Q65.6 72.7 64.7 73.1Q63.8 73.4 63 72.8Q62.1 73.2 61.2 72.4Q60.8 72.5 60.4 72.6Q60.1 72.7 59.8 73.1Q59.7 73.7 59.7 74.3Q59.7 75 59.7 75.8Q59.7 77.4 59.8 78.3Q59.9 79.1 59.9 79.8Q60.1 80.3 60 80.7Q59.9 81.1 59.9 81.6Q59.9 83.5 60.3 85.2Q60.4 86 60.6 87.2Q60.7 88.4 61 89.5Q60.7 90.2 60.8 91.1Q61 91.9 61 92.7Q61 93.3 61 93.7Q61.1 94.1 61 94.6V96.8Q60.1 98 59.5 98Q58.9 98 58.6 98.2Q57.9 98 57 98.2Q56 98.4 55.4 98.1Q54.6 98.4 53.7 98.3Q52.8 98.2 51.7 98.4H48.7Q46.6 98.5 45.9 98.4Q45.2 98.2 44.4 98.2Q43.9 98.2 43.5 98.4Q43 98.5 42.6 98.4Q41.2 98.1 40.8 98.1Q39.8 97.8 39.4 97.7Q39.1 97.3 38.9 96.9Q38.6 96.6 38.4 96.3Q38.5 94.6 38.5 94.2Q38.5 93.8 38.2 93.6Q38.6 92.6 38.6 92Q38.6 91.1 38.5 90.2Q38.5 89.3 38.4 88.4Q38.6 86.9 38.6 86.2Q38.6 85.6 38.6 85.2Q38.5 84 38.6 83.9Q38.7 83.8 38.7 83.5Q38.7 82.2 38.7 82.1Q38.6 82 38.6 81.8Q38.9 80.9 38.9 80.4Q39 79.9 39 79.4Q39.3 77.6 39.2 75.8Q39.1 74 39 71.9Q38.1 71.6 37.3 71.7Q36.5 71.8 35.5 71.8Q34.6 71.8 33.3 71.5L29.7 71.4Q28.4 71.1 28.3 71.2Q28.2 71.2 27.9 71.2Q26.9 71.2 26.8 71.2Q26.7 71.1 26.5 71.1Q26 71.1 25.6 71.1Q25.3 71.1 25.1 70.9Q24 71.1 23.1 71Q22.2 70.9 21.4 70.9Q21.1 70.9 20.7 71Q20.4 71.1 20 71.1Q19.8 71.1 19.1 71.1Q18.5 71.1 18.2 71.2Q17.7 71.2 17.3 71.3Q16.9 71.4 16.4 71.4Q15.9 71.5 15.4 71.7Q15 71.9 14.3 71.6Q12.9 71.4 12.9 71.4Q12.9 71.5 12.8 71.5Q12.7 71.5 12.2 71.4Q11.8 71.4 11.2 71.4Q10.5 70.3 10.2 69.8Q9.9 69.3 9.7 68.7Q9 68.1 8.7 67.4Q8.3 66.6 7.6 66.1Q7.4 65.6 7.1 65.1Q6.8 64.7 6.6 64.3Q6.2 63.6 5.7 62.8Q5.2 61.9 5.2 61.8Q5.3 61.6 5.2 61.4Q4.3 60.3 4.2 60Q4.1 59.8 4 59.5Q3.4 58.1 3 57.8Q2.6 57.6 2.6 56.9Q1.5 55.9 1.5 55.7Q1.4 55.4 1.3 55.1Q1.2 54.8 1.3 54.3Q1.5 53.3 1.6 53.1Q1.7 52.9 1.7 52.6Q1.9 51.4 1.9 50.8Q1.9 50.2 2.6 49.9Q2.8 49.4 3.1 49.2Q3.4 48.9 3.6 48.5Q4 47.9 4.1 47.5Q4.3 47.2 4.4 47Q5.8 45.3 6.2 44.3Q7 43.3 7.2 43.3Q7.4 43.2 7.4 43.1Q8 42.1 8.2 41.9Q8.4 41.8 8.7 41.5L9.4 40.2Q10.1 39.2 10.3 39Q10.6 38.8 10.7 38.6Q11.2 37.5 11.9 37.2Q12.5 35.9 12.7 35.8Q12.8 35.7 12.9 35.5Q13.7 34.2 13.7 34.2Q13.7 34.3 13.9 34.2Q14.3 33.5 14.5 33.4Q14.6 33.3 14.9 33Q15.1 32.8 15.2 32.3Q15.4 31.9 15.9 31.9Q16.7 30.6 17 30.3Q17.3 30 17.6 29.7L18.3 28.2L20.1 26.3Q21.1 25 21.2 25Q21.8 23.8 22 23.8Q22.1 23.7 22.2 23.6Q22.7 22.3 22.8 22.3Q22.9 22.3 22.9 22.2Q23.1 21.9 23.4 21.4Q23.8 20.9 24.1 20.6Q24.1 20 24.6 19.8Q25.1 19.6 25.1 18.9L26 17.8Q26.5 17.1 26.7 16.7Q26.9 16.2 27.1 15.8Q27.8 14.6 28 14.4Q28.2 14.3 28.3 14L29.3 12.9Q29.6 12.6 29.7 12.2Q29.8 11.7 30.2 11.6Q30.9 10.2 31 10Q31.1 9.8 31.3 9.5Q32 8.5 32.1 8.3Q32.2 8.1 32.4 8Q32.9 6.8 33.1 6.7Q34 5.4 34.1 5.1Q34.6 4.2 34.7 4.2Q34.9 4.1 35 3.8Q35.5 2.7 35.7 2.6Q35.9 2.5 36.2 2.4Q36.8 2 37.5 2Q38.1 2 38.9 2Q40 2.2 40.1 2Q40.2 1.9 40.4 1.9Q40.8 1.9 41.2 2Q41.6 2.2 41.8 2.2Q42.7 2.3 43.6 2.2Q44.4 2.2 45.5 2Q46.1 2 46.8 2Q47.5 2 48.2 1.9Q48.9 1.9 49.3 1.8Q49.6 1.8 49.8 1.9Q50.9 1.9 51.7 1.8Q52.6 1.8 53.6 1.8Q55.1 1.6 55.4 1.6Q55.7 1.5 56.2 1.6Q57.5 2.4 58 2.7Q58.5 2.9 58.8 4.3Q58.6 5.6 58.7 5.8Q58.8 6 58.8 6.3Q58.8 6.7 58.7 7.1Q58.6 7.4 58.6 7.7Q58.6 8.4 58.6 8.7Q58.5 9 58.4 9.4Q58.4 10.8 58.4 10.8Q58.4 11.2 58.3 11.6Q58.2 12 58.2 12.4Q58.1 14.7 58.2 15.5Q58.2 16.4 58 17.3Q58 18.4 58.1 18.7Q58.2 18.9 58.2 19.2V21.3Q58.4 22.3 58.2 23.1Q58.1 23.8 58.2 24.9Q58.4 26.2 58.4 27.3Q58.4 28.4 58.6 29.4Q58.2 30.8 58.4 31.7Q58.5 32.5 58.5 33.3Q58.5 33.8 58.5 34.2Q58.5 34.6 58.5 34.8L58.8 42.2Q58.9 42.6 58.8 43.2Q58.8 43.7 58.8 44.4L59.1 48.8Q59.3 49.4 59.3 50.1Q59.4 50.8 59.7 51.5ZM37.7 33.5Q36.8 34.7 36.7 35.1Q36.5 35.5 36.3 35.7Q36 36 35.8 36.2Q35.5 36.5 35.3 36.8Q34 38.2 33.6 38.9Q33.2 39.6 32.5 40.1Q32.4 40.6 32.2 40.9Q31.9 41.2 31.8 41.5Q30.7 42.6 30.7 42.7Q30.6 42.8 30.5 43.1Q29.6 44.3 29.4 44.6Q29.2 44.9 28.9 45.3Q27.1 46.8 26.3 48.1Q25.3 49.2 25.2 49.4Q25.1 49.7 24.9 49.9Q24.1 50.7 24 51.1Q25.1 51.7 25.6 51.6Q26.2 51.5 26.7 51.5Q28 51.9 28 51.8Q28 51.7 28.2 51.7H30.1H31.6H33.1Q34.2 52 34.7 51.9Q35.1 51.9 35.6 51.9Q36.2 51.9 36.5 51.7Q36.9 51.6 37.3 51.6Q37.8 51.6 38.3 51.8Q38.7 52 39.3 51.7Q39.4 51.4 39.3 51Q39.3 50.7 39.3 50.2L39.4 47.6V46.2Q39.1 45 39.2 45Q39.3 44.9 39.3 44.8Q39.3 43.6 39.1 43.5Q39 43.5 39 43.2Q39.1 42.1 39.2 41.9Q39.3 41.8 39.3 41.5Q39.1 40.2 39.2 39.8Q39.3 39.3 39.3 39.1Q39.3 37.2 39.1 36.6Q39 36 39 35.5Q39.1 34.4 38.9 33.4Z"], "5": [74.1, "M69.2 1.9Q69.6 2.9 69.7 3.8Q69.7 4.6 69.7 5.3Q69.7 6.7 70 7.7Q70.1 8.9 70.2 8.9Q70.3 9 70.3 9.3Q70.4 9.9 70.2 10.5Q70 11.1 70.1 11.6Q70.1 13.8 70.3 14.7Q70.4 15.7 70.1 16.6Q70.4 17.4 70.3 18.2Q70.3 18.9 70.3 19.6Q70.1 20.2 70.1 20.7Q70.1 21.3 70.1 21.9Q69.1 22 69 22.1Q68.8 22.2 68.6 22.3Q67.9 22.2 67.4 22.3Q66.9 22.4 66.3 22.4Q65.7 22.4 65.3 22.3Q64.8 22.2 64.3 22Q63.5 22 62.9 22Q62.2 22 61.7 21.8L59.3 21.7Q57.5 21.5 56.4 21.5Q55.9 21.5 55.5 21.5Q55.1 21.4 54.6 21.5Q54 21.5 53.3 21.6Q52.6 21.7 51.8 21.7Q51.3 21.7 50.9 21.5Q50.5 21.4 50 21.4L48.6 21.5Q47.4 21.5 47.2 21.5Q47 21.4 46.7 21.4Q44.4 21.5 42.9 21.4Q41.5 21.3 40 21.1Q38.7 21.1 38.3 21Q37.8 20.9 37.5 20.9Q36.3 21 36.2 20.9Q36.2 20.9 36 20.9Q34.9 20.7 34.5 20.7L32.7 20.6Q31.4 20.6 31.4 20.6Q31.4 20.5 31.3 20.5Q30.9 20.7 30.5 20.7Q30.1 20.6 29.8 20.6Q28.5 20.6 27.9 20.7Q26.7 20.9 26.5 21.1Q26.3 21.3 26.1 21Q25.6 21.5 25.6 22.2Q25.7 22.9 25.7 23.6Q25.7 24 25.6 24.4Q25.4 24.8 25.6 25.3Q25.6 26.2 25.7 26.6Q25.8 26.9 25.8 27.2Q25.6 28.2 25.6 28.4Q25.7 28.6 25.7 29Q25.7 29.5 25.6 30Q25.6 30.4 25.6 31.1Q25.6 32.9 25.7 34.8Q25.8 36.8 25.7 39Q26.2 39.1 26.6 38.9Q27 38.7 27.5 38.4Q28.3 38.2 29.3 38Q30.2 37.8 31.3 37.5L32.7 37Q34.2 36.6 35 36.4Q35.8 36.2 36.7 36.2Q37.6 36.1 38.3 36.1Q39 36.1 39.6 36.1Q40.7 36 42.5 36.1Q44.2 36.4 44.7 36.4Q45.3 36.4 45.8 36.4Q47 36.6 47.1 36.6Q47.3 36.5 47.5 36.5Q48.7 36.8 49.8 37.3Q50.4 37.3 50.7 37.3Q51 37.4 51.4 37.5Q52.8 38.1 53.2 38.1Q53.6 38.1 53.9 38.4Q54.9 38.6 55.1 38.6Q55.4 38.6 55.7 38.7Q56.4 39.1 57 39.3Q58.4 40.2 58.6 40.4Q59.9 41.3 59.9 41.3Q60.7 42.3 61 42.4Q61.3 42.6 61.3 43.2Q62 43.5 62.4 43.9Q62.8 44.4 63.2 45Q63.9 45.9 64.1 46.1Q64.2 46.3 64.4 46.6Q64.7 46.8 65 47.2Q65.2 47.5 65.5 47.7Q66.5 49.2 66.8 49.7Q67.3 51 67.3 51.2Q67.3 51.4 67.4 51.6Q68.2 52.8 68.2 53.3Q68.3 53.7 68.4 54Q68.4 54.3 68.6 54.7Q68.8 55.2 69 55.7Q69.2 56.1 69.5 56.5Q69.6 57.3 69.6 57.9Q69.6 58.6 69.6 59.2L70.1 60.8Q70.3 61.2 70.3 61.7Q70.3 62.2 70.6 62.5Q70.4 63.2 70.7 63.9Q71 64.7 71.2 65.3Q71.2 65.6 71 66.1Q70.9 66.6 71.2 66.9Q71.5 68.4 71.5 68.5Q71.2 70.2 71.2 70.6Q71.3 71 71.3 71.2Q71.2 72.4 71.2 72.8Q71.2 73.2 70.9 73.6Q70.6 74.2 70.6 74.6Q70.6 75 70.5 75.2Q70.1 75.8 70.1 76.1Q70 76.4 69.9 76.7Q69.9 77.3 69.7 77.6Q69.5 77.8 69.6 78.1Q68.8 79.5 68.4 79.8Q68.6 80.4 68.3 80.6Q68.1 80.8 68.1 81.4Q67.5 81.7 67.4 82.2Q67.3 82.7 66.9 83.1Q66.9 84.5 65.5 85.4L64.7 87Q64.1 87.9 63.8 88.2Q63 88.9 62.9 89.5Q61.7 90.5 61.3 90.7Q60.4 91.5 60.2 91.8Q59 92.7 57.5 93.1Q56.6 93.7 56.2 94Q55.8 94.2 55.3 94.5Q54.4 95.1 54.2 95.1Q54.1 95 53.9 95.1Q52.6 95.9 52.4 95.9Q50.5 96.7 50.2 96.8Q48.9 97.5 48.7 97.5Q48.4 97.5 48.2 97.6Q46.9 98.2 46.6 98.2Q46.2 98.2 46 98.4Q44.9 98.6 43.8 98.7Q42.7 98.8 41.6 99Q40 99.3 40 99.3Q39.9 99.4 39.8 99.4L37.1 99.3Q36.7 99.1 35.6 99.1Q34.1 98.8 33.2 98.8Q31.9 98.4 31.6 98.3Q31.3 98.2 31 98.2Q29.6 98 29.4 97.8Q29.3 97.7 29.1 97.7Q28.3 97.6 27.6 97.2Q26.7 96.8 26.5 96.8Q26.3 96.8 26.1 96.7Q24.9 96 24 95.8Q23.6 95.5 23.2 95.4Q22.7 95.3 22.3 95Q21.1 94.1 20.9 94Q19.6 93.2 18.7 92.9Q17.6 92 17.6 92Q16.4 91.4 16.3 91.2Q16.1 91 15.9 91Q15.6 90.6 15.2 90.4Q14.9 90.1 14.5 89.8Q14.2 89.6 13.8 89.2Q13.4 88.8 12.8 88.7Q12.9 88.2 12.7 88Q12.4 87.8 12.1 87.4Q11.2 86.1 10.8 85.6Q10.5 85.2 9.9 84.7Q9.2 83.9 8.9 83.4Q8.7 83 8.5 82.6Q8 81.3 8.3 81Q8.7 80.7 8.9 80.2Q9.9 79.4 10.2 79.4Q11.4 78.2 12.1 77.3Q13.2 76.7 13.6 76.5Q13.9 76.4 13.9 75.9Q15.2 75 15.8 74.5Q16.8 73.4 16.8 73.3Q18.2 72.4 18.3 72.3Q18.3 72.1 18.6 71.9Q19.2 71.5 19.6 71.2Q19.9 71 20.3 71Q20.8 70.1 22.5 69.6Q23.9 70.1 24 70.3Q24 70.6 24.3 70.9Q24.9 72.3 25.2 72.3Q25.6 72.4 25.4 73.1L26.5 74.2Q28.2 75.8 28.7 76.2Q28.9 76.4 29.2 76.5Q29.4 76.7 30 76.9Q31.4 77.7 31.4 77.7Q32.7 78.3 32.9 78.4Q33.2 78.5 33.4 78.6Q34.1 78.9 34.7 78.9Q35.3 79 36 79.3Q37.3 79.1 37.5 79.2Q37.6 79.3 37.7 79.3Q39 79.3 39.1 79.3Q39.5 79.3 40.2 79.1Q40.9 79 41.5 78.9Q42.9 78.6 42.9 78.5Q42.9 78.3 43 78.3Q44.7 77.8 44.8 77.7Q46.4 77.2 46.7 77Q47.1 76.8 47.5 76.8Q48.9 76 49.5 75.8Q50 75.1 50.2 74.9Q50.4 74.7 50.6 74.6Q51.4 73.8 51.4 73.7Q51.4 73.6 51.5 73.3Q52 72.5 52 72.4Q52 72.3 52.2 72Q52.8 70.6 52.8 70.5Q53.1 68.8 53.2 68.3Q53.3 67.9 53.2 67Q52.9 65.7 53 65.5Q53.1 65.3 53.1 64.9Q52.8 64 52.6 63.8Q52.3 63.5 52 63.2Q51.8 61.9 51.8 61.6Q51.1 60.7 50.9 60.6Q50.8 60.5 50.8 60.3Q50 59 49.8 59Q49.1 57.7 48.8 57.6Q48.6 57.4 48.7 57.2Q47.4 56.4 47.2 56.3Q47 56.3 46.7 56Q46.5 55.7 46.2 55.5Q46 55.2 45.7 55Q45.5 54.7 45.1 54.6Q44.8 54.6 44.4 54.3Q43.7 54.1 43.5 53.9Q43.4 53.7 43.1 53.6Q42.1 53.4 41.3 53.3Q40.4 53.2 39.6 53Q39.1 53 38.6 53.1Q38.1 53.2 37.6 53.2H35.4L33.7 53.6Q33.4 53.7 33.1 53.9Q32.8 54.1 32.4 54.2Q31.5 54.5 31 54.7Q29.8 55.2 29.7 55.4Q28.3 56.3 28.2 56.4Q28 56.5 27.8 56.8Q26.7 57.6 26.2 57.8Q26 57.9 25.4 58.2Q24.8 58.5 24.4 58.5Q22.9 58.5 22.3 58.3Q21.8 58.1 21.3 57.8Q20.1 56.9 19.9 56.8Q19.6 56.8 19.4 56.5Q18.3 55.6 18.2 55.6Q18 55.4 17.5 55.3Q17 55.2 16.7 55Q15.8 54.5 15.6 54.3Q15.5 54.1 15.1 53.9Q14.3 53.3 13.8 53Q13.2 52.8 12.7 52.6Q11.5 51.7 11.4 51.7Q11.4 51.7 11.2 51.6Q10.2 51 9.9 50.9Q9.7 50.8 9.4 50.7Q8.4 49.8 8 49.7Q7.2 48.5 7.1 48.5Q7 48.5 6.7 48.3Q6.3 47.4 6.2 47.2Q6.1 47.1 6.2 46.8Q5.9 46.4 5.9 45.9Q5.8 45.4 5.6 45Q5.6 44.1 5.8 42.9Q6.1 41.7 6.1 40.6Q6.6 39.1 6.6 39.1Q6.3 37.3 6.4 36.8Q6.5 36.4 6.5 35.9Q6.5 35.2 6.4 34.4Q6.3 33.5 6.3 32.8Q6.3 32.2 6.5 31.7Q6.6 31.2 6.6 30.7Q6.6 30.3 6.5 30Q6.3 29.7 6.3 29.3Q6.3 28.6 6.5 28Q6.6 27.5 6.6 26.8L6.5 24.8Q6.3 23.5 6.3 22.6Q6.5 21.5 6.5 21.2Q6.6 20.9 6.6 20.6Q6.5 19.5 6.5 19.1Q6.5 18.7 6.3 18.2Q6.3 17.9 6.1 17.5Q5.9 17.1 6.2 16.6L5.8 14.4Q5.6 13.3 5.6 13Q5.7 12.7 5.6 12.2Q5.6 11.3 5.5 10.9Q5.4 10.4 5.7 10.2Q5.2 8.9 5.3 7.6Q5.4 6.3 5.3 4.6Q5.9 3.4 5.9 3.3Q5.9 3.2 6.1 2.9Q7.5 2.2 7.6 2Q7.7 1.9 8 1.8Q10.1 1.4 10.5 1.2Q12.5 1.4 13.7 1.6Q14.9 1.8 16.4 1.9H18.5Q20 1.6 20.4 1.8Q20.8 1.9 21.2 1.9Q22.7 1.9 23.2 2Q23.6 2 24.3 2.2Q25.7 2 25.8 2.1Q26 2.2 26.2 2.2H27.6Q28.3 2.2 28.9 2.2Q29.4 2.3 30.2 2.3Q31.4 2.4 31.6 2.3Q31.9 2.3 32.2 2.3Q33.7 2.3 34.2 2.3Q34.6 2.4 35.1 2.2L42.6 2.3Q43.9 2.2 44 2.2Q44 2.3 44.2 2.3Q46.4 1.9 47.5 2Q48.6 2.2 49.8 2H53.5Q54.5 2 55.9 2.1Q57.2 2.2 58.6 1.9Q60.6 2.2 61.9 1.7Q63.3 1.2 65.2 1.4Q66.3 1.4 66.6 1.2Q66.9 1.1 67.3 1.1L68.7 1.8Z"], "6": [78.0, "M24.5 43Q25.6 42.3 25.8 42.4Q26 42.4 26.1 42.3Q27 41.7 27 41.5Q27 41.4 27.1 41.3Q28 40.8 28.5 40.2Q29.7 39.1 30.7 39Q31.4 38.4 31.6 38.4Q31.8 38.4 32 38.3Q33.8 37.7 34.7 37.3Q35.9 37 36 37Q36.2 36.9 36.4 36.9Q36.8 36.6 37.3 36.7Q37.7 36.8 38.1 36.6Q39.4 36 39.8 36.1Q40.3 36.1 40.8 35.9Q41.8 35.7 42.1 35.8Q42.4 35.9 42.6 35.7Q44.2 35.6 44.9 35.4Q45.7 35.2 46.5 35.3Q47 35.3 47.5 35.4Q48 35.5 48.3 35.5Q49.2 35.6 49.5 35.7Q49.7 35.7 50 35.9Q51.3 35.9 51.7 36.1Q52 36.2 52.6 36.4L54.6 36.5Q55.8 37.2 56.2 37.1Q56.7 37 57 37Q57.2 37 57.5 37.2Q57.9 37.3 58.5 37.5Q59 37.8 59.3 37.9Q59.7 38.1 60.2 38.3Q61.5 39 62.1 39.3Q62.9 40.2 63.7 40.4Q64.8 41.4 65.3 41.9Q65.7 42.3 66.3 42.8Q66.5 43.1 66.8 43.5Q67.2 43.9 67.3 44.5Q68.1 45.7 68.3 46.1Q68.6 46.4 69.1 46.8Q69.7 47.4 69.9 47.7Q70 48 70.3 48.3Q70.5 49.4 70.6 49.5Q70.8 49.7 71 49.9Q71.3 50.2 71.4 50.9Q71.5 51.6 71.8 52.1Q72.4 53.3 72.5 53.4Q72.6 53.4 72.7 53.7Q73.1 55 73.4 55.5Q73.7 56.9 74 57.9Q74.8 59.4 74.7 60.1Q74.6 60.9 74.8 61.6Q75 62.8 75.1 62.9Q75.2 63 75.2 63.1Q75.2 64 75.3 64.5Q75.4 64.9 75.4 65.3Q75.2 65.8 75.2 66.1Q75.3 66.5 75.3 66.7Q75.2 68.1 74.9 68.9L74.8 70.9Q74.8 71.6 74.5 72Q74.3 72.4 74.3 73.1Q74.3 74.6 74.2 74.9Q74.1 75.1 74 75.6Q73.2 76.9 73.1 77.6Q73 78.3 72.6 79Q72.6 80.2 72.1 80.9Q71.7 81.6 71.3 82.5Q70.8 83.8 70.6 83.8Q70.5 83.8 70.4 83.9Q70 84.9 69.7 85.3Q69.3 85.7 69.3 86.4Q68.2 87.9 68.1 88Q67.4 88.8 67.2 89.1Q67 89.5 66.9 89.7Q65.9 90.7 65.7 91.1Q65.6 91.4 65.5 91.4Q64.1 92.3 63.8 92.4Q62.5 93.3 62.1 93.7Q61.7 94.1 61.2 94.4Q59.3 95.4 58.6 95.8Q58 96.3 57 96.6Q55.5 97.6 55.5 97.6Q55 97.7 54.6 97.8Q54.2 98 53.6 98.2Q52.8 98.6 52.4 98.7Q51.9 98.8 51.7 99Q50.8 99 50.2 99Q49.6 99 49.1 99.1Q47.4 99.7 46.6 99.7Q45.7 99.8 44.8 99.9Q43.7 99.8 42.9 99.8Q42.2 99.9 41.5 99.7Q40.9 99.5 40.6 99.5Q40.2 99.5 39.6 99.4Q38.1 99.3 37.5 99.1Q36.8 99 36.2 98.9Q35.1 98.6 34.7 98.5Q33.4 98.5 33.4 98.4Q33.3 98.4 33.1 98.4Q32.5 98.2 32 98.2Q31.5 98.2 31.1 98.1Q30.3 97.7 30 97.6Q29.7 97.5 29.3 97.5Q27.9 96.8 27.6 96.8Q27.4 96.8 27.1 96.6Q26 95.9 25.6 95.5Q24.9 95.1 24.5 95.1Q24.1 95.1 24.3 94.9Q23 94.1 22.7 93.9Q22.5 93.7 22.3 93.5Q21.3 93.2 20.9 92.8Q20 91.8 19.8 91.5Q18.5 90.5 18.1 90.4Q17.7 90.2 17.3 90Q16.5 89.5 16.5 89.2Q16.4 88.9 16.1 88.8Q14.9 87.5 14.9 87Q14.2 86.6 13.9 86.4Q13.7 86.2 13.6 86.1Q12.4 84.7 12 83.8Q11.6 82.9 11 82.2Q9.9 81.2 9.9 81.1Q9.9 80.9 9.8 80.8Q9.6 80.5 9.4 80.2Q9.2 79.8 8.9 79.4Q8.7 78.6 8.5 78.4Q8.4 78.2 8.1 77.8Q7.9 77.3 7.6 76.7Q7.2 76.2 7 75.5Q5.8 72.7 5.4 71.4Q5.2 70.1 5 69.8Q4.9 69.4 5 69Q4.8 68.1 4.8 67.8Q4.8 67.4 4.6 66.9Q4.4 65.7 4.5 65.2Q4.5 64.7 4.4 64.1Q4 62.5 3.9 62.1Q3.7 61.7 3.6 61Q3.5 59.8 3.4 59.8Q3.4 59.8 3.4 59.5Q3.2 58.7 3.1 58.4Q3 58.1 2.8 57.7Q2.8 57.3 3 56.8Q3.1 56.3 3 55.6Q3 55 2.8 54.3Q2.6 53.7 2.8 53Q2.8 51.5 2.9 50.9Q3 50.3 3 49.8L3.1 48.3Q3.1 48 3.1 47.6Q3.1 47.2 3.4 46.8Q3.4 46.1 3.4 45.8Q3.4 45.5 3.5 45.3Q3.9 43.7 3.9 43.3Q4 42.8 4.3 42.4Q4.4 41 4.5 40.4Q4.6 39.9 4.9 39.5Q5 37.2 6.3 35.5Q6.7 33.9 6.8 33.7Q7 33.4 7.1 33.1L7.6 31.7Q8.7 30.6 8.8 30.2Q9.3 29 9.7 28.9Q9.7 28.1 10.1 27.8Q10.5 27.5 10.5 26.7Q11.1 25.8 11.1 25.4Q11.9 24.4 11.9 24.2Q11.9 24 12.1 23.7Q13.3 22.7 13.3 22.7Q14.2 21.8 14.5 21.6Q14.7 21.4 14.7 21Q16 19.8 16.3 19.7Q16.5 19.5 16.8 19.2Q18.5 17.4 18.6 17Q19.8 16.2 19.9 16.1Q20.7 14.9 20.8 14.9Q21.8 14.6 22.1 14.4Q22.3 14.3 22.6 14Q24.5 12 25.7 11.6Q26.1 10.9 26.6 10.6Q27.1 10.3 27.6 9.9Q28.5 9.3 28.7 9.3Q28.8 9.3 28.9 9.1Q30.1 8.5 30.5 8.1Q31.8 7.7 31.8 7.6Q31.9 7.4 32.2 7.2Q33.4 6.7 33.6 6.4Q33.8 6.2 34 6.3Q34.6 5.9 35 5.6Q35.4 5.4 35.6 5.1Q36.3 4.9 36.9 4.7Q37.5 4.5 38 4.1Q39.1 3.6 39.6 3.4Q40.2 3.3 40.8 3.1Q41.7 2.5 41.8 2.5Q42 2.4 42.1 2.3Q42.5 2.2 42.8 2Q43.1 1.9 43.5 1.8Q45.1 1.4 45.5 1.4Q46.9 0.6 47.1 0.5Q47.4 0.3 47.7 0.2Q48.6 -0.2 48.7 -0.1Q48.8 -0 49.1 -0.2Q50.1 -0.7 51 -0.7Q51.5 -0.8 52 -1Q52.6 -1.2 53.1 -1.2Q53.9 -1.1 54.2 -1.2Q54.6 -1.3 55 -1.1Q56.2 0.2 56.7 0.5Q57.6 1.8 57.5 1.9Q57.5 2 57.6 2.2L58.6 3.7Q59 4.3 59.7 5L60.4 6.3Q60.7 7.1 60.9 7.4Q61.1 7.8 61.3 8.1Q61.7 9.1 62.2 9.6Q62.9 10.5 63.2 11.1Q63.7 11.6 63.9 12.4L64.6 13.6Q64.7 15.5 63.8 16.1Q62.6 16.4 62.4 16.4Q62.1 16.4 61.9 16.6Q60.3 17.3 59.9 17.2Q59.5 17.1 59.1 17.1Q58 17.4 57.8 17.3Q57.6 17.3 57.5 17.3Q55.5 17.8 55.1 17.9Q53.7 18.4 53.1 18.4Q51.8 18.3 51.7 18.4Q51.5 18.6 51.4 18.6Q50 19.1 49.2 19.3Q48.6 19.6 48.2 19.8Q47.8 20 47.4 20.2Q46 20.7 45.2 21.3Q44.4 21.8 43.5 22.2Q42.6 22.6 42 23.3Q40.3 24.2 39.9 24.7Q39.5 25.1 38.9 25.4Q38.1 26.2 37.9 26.2Q37.7 26.3 37.6 26.6Q36.9 26.8 36.7 27.1Q36.4 27.5 35.9 27.7L34.4 29.3Q34 29.8 33.5 30Q33.1 30.3 32.7 30.7Q32.3 31 32 31.3Q31.8 31.7 31.4 32.1Q30.2 33.1 29.8 33.4Q28.7 35 28.4 35.4Q28.2 35.9 27.9 36.4Q27.5 37.2 27.2 37.5Q27 37.8 27 38.2Q26.5 38.3 26.4 38.8Q26.3 39.2 26.1 39.9Q25.4 41 25.4 41.2Q25.4 41.3 25.3 41.4Q24.9 42.2 24.7 42.4Q24.5 42.7 24.5 43ZM24.9 68.1Q25.7 69 25.8 69.4Q25.8 69.7 25.8 70Q26.1 70.2 26.3 70.5Q26.6 70.7 26.9 71Q27.8 72 28.2 72.4Q28.5 72.8 28.8 73.6Q29.8 74.2 30.5 74.5Q31.4 75.4 31.5 75.5Q32.5 76.3 33.2 76.5Q34.1 77.3 34.5 77.4Q34.9 77.4 35.1 77.7Q35.9 78.2 36.3 78.2Q36.7 78.2 36.9 78.6Q37.6 78.5 38.1 78.7Q38.6 78.9 39.3 79Q40.3 78.9 40.4 79Q40.6 79.1 40.8 79.1Q43.5 79.3 44.2 79.1L45.8 79.3Q47.9 78.6 48.3 78.1Q48.7 78.3 49.3 78Q49.8 77.6 50.2 77.8Q51.4 77.2 51.9 76.7Q52.8 75.6 52.9 75.2Q53.9 74.1 53.9 74Q53.9 73.8 54 73.7Q54.4 73.2 54.6 73Q54.8 72.8 54.9 72.5Q55.3 71.4 55.7 71Q55.4 70.5 55.9 69.9Q56.3 69.3 56.2 69.2Q56.3 67.6 56.4 67.6Q56.4 67.5 56.4 67.2Q56.4 66.3 56.2 65.8Q56 65.3 55.8 64.7Q55.5 63.8 55.5 63.6Q55.5 63.5 55.4 63.2Q55.4 62.1 55.3 61.6Q55.1 61.2 55.1 60.9Q54.6 59.6 54.6 59.2Q53.9 58.6 53.9 58.5Q53.9 58.3 53.6 58.1Q52.3 56.7 51.5 56.4Q50.9 55.7 50.4 55.7Q49.8 55.6 49.6 55.4Q49.2 55.1 48.8 55Q48.4 55 48.2 54.7Q46.5 54.7 46 54.7Q45.5 54.7 44.8 54.7L42.9 54.8Q41.1 55.1 40.6 55Q40 55 39.5 55.1Q38.9 55.2 38.4 55.4Q38 55.6 37.5 55.9Q36.9 56.1 36.5 56.4Q36 56.7 35.4 56.9Q34.7 57.4 34 57.6Q33.3 57.8 32.7 58.1Q32.4 58.6 31.9 58.8Q31.4 59 30.9 59.2Q30.2 59.8 30.1 60Q30 60.3 29.8 60.5Q28.4 61.8 28 62.3Q27.5 62.7 27.1 63.1Q26.5 63.9 26.1 64.1Q25.7 64.8 25.2 65.4Q24.8 66.1 24.3 66.9Q24.5 67.2 24.6 67.6Q24.7 67.9 24.9 68.1Z"], "7": [67.9, "M10.7 98.9Q9.8 99 9.4 98.8Q8.9 98.6 8.7 98.6Q8 98.6 7.6 98.8Q7.2 98.9 6.7 98.8Q6.2 97.5 6.3 97.4Q6.5 97.3 6.3 97.1V95.4Q6.6 94.7 7 94.1Q7.6 93.1 7.7 93.1Q7.7 93.1 8 92.8Q8.4 92.3 8.6 91.8Q8.8 91.3 9 91Q9.6 90 9.9 89.3Q10.8 87.9 11 87.6Q11.2 87.3 11.5 87Q12.3 86 12.2 85.9Q12.1 85.8 12.4 85.6Q12.8 85.2 12.9 84.9Q13 84.7 13.4 84.4Q13.4 83.9 13.7 83.4Q13.9 83 14.2 82.6Q14.5 82 14.5 81.6Q14.6 81.3 14.7 81.2Q15.6 79.9 15.6 79.9Q16.4 78.9 16.4 78.7Q16.4 78.6 16.5 78.5Q17.3 76.5 17.8 76.2Q18.2 75.8 18.5 74.9Q19.4 73.4 19.5 73.3Q20 72.5 20.1 72.1Q20.3 71.8 20.5 71.5Q21.3 70.1 21.7 70Q22.2 68.7 22.3 68.6Q22.5 68.5 22.5 68.3Q22.9 67.2 23 67Q23.1 66.7 23.4 66.7Q23.5 65.8 23.6 65.6Q23.6 65.3 23.8 65Q24.4 63.5 24.7 63.2Q25.7 61.8 25.8 61.8Q26.2 60.8 26.7 60Q26.5 59.6 26.8 59.3Q27.1 59 27.2 58.3Q27.9 57.4 28 57.2Q28.2 56.9 28.4 56.7Q28.9 55.2 29.1 55.2Q29.2 55.2 29.3 55Q30 53.7 30.5 52.9Q30.6 52.1 31 51.5Q31.5 50.5 31.6 50.3Q31.8 50.1 31.9 49.8Q32.5 48.5 32.7 48.3Q32.8 48.1 32.8 47.9Q33.7 46.3 34.2 45.4Q34.6 44.4 35 43.5Q35.5 41.8 36.8 39.9Q36.9 39.2 37.3 38.4Q37.7 37.7 37.9 37.4Q38.1 37.2 38.2 36.8Q38.6 35 39 34.7Q39.5 33.5 39.5 33.3Q39.4 33.1 39.6 33Q40.7 30.6 41.1 30.2Q41.1 29.5 41.5 29.2Q41.8 28.9 41.7 28Q42.4 26.6 42.4 26.5Q42.4 26.4 42.6 26.3Q42.7 25.7 42.9 25.3Q43.1 24.9 43.1 24.2Q43 22.9 42.6 22.8Q42.1 22.6 41.5 22.6Q40.4 22.7 40 22.6Q39.5 22.4 39.1 22.4Q38.5 22.4 37.9 22.5Q37.3 22.6 36.7 22.4Q36 22.4 35.5 22.4Q35 22.3 34.6 22.4Q32.9 22.6 32.5 22.5Q32.2 22.4 31.8 22.4H30.1Q28.9 22.4 27.1 22.4Q25.3 22.3 24.1 22.3Q22.7 22.4 22.7 22.4Q22.7 22.3 22.6 22.3Q21.1 22.4 21.1 22.4Q20.8 22.4 20.4 22.6Q20 22.7 19.6 22.8Q17.8 22.9 17.4 23.1Q17 23.3 16.7 23.5Q15.5 23.8 15.3 24Q15.1 24.2 14.6 24.1Q13.9 24 13.6 24.2Q13.3 24.4 13 24.5Q12.4 24.5 11.9 24.4Q11.4 24.4 10.7 24.6Q10.3 24.6 10 24.8Q9.7 24.9 9 24.8Q7.9 24.5 7.4 24.5Q7 24.5 6.6 24.4Q5.9 24.2 5.7 24Q5.6 23.8 5.3 23.6Q4.9 22.9 5 22.4Q5 21.8 4.8 21.3L4.6 18.9Q4.5 17.4 4.5 16.9Q4.5 16.5 4.4 16.1Q4.3 15.6 4.1 15.2Q4 14.8 4 14.3Q3.9 13.8 3.8 13.5Q3.7 13.1 3.7 12.7Q3.9 11.5 3.7 11.1Q3.6 10.7 3.6 10.3Q3.4 9 3.4 8.7Q3.5 7.6 3.4 7.2Q3.4 6.8 3.5 6.4Q3.7 4.6 3.6 4Q5.2 2.2 5.7 1.5Q6.7 1.4 7 1.3Q7.2 1.2 7.4 1.5Q8.9 1.6 9.2 1.5Q9.9 1.5 10.8 1.6Q11.6 1.6 12.4 1.6Q13 1.6 13.6 1.7Q14.2 1.8 14.9 1.9Q15.8 1.9 16.2 2Q16.7 2 17.2 2Q18.5 2.2 18.6 2.1Q18.7 2 19 2Q20.9 2.5 21.6 2.5Q22.2 2.4 22.9 2.4Q24.3 2.5 24.7 2.5Q25.2 2.4 25.7 2.4Q26.1 2.4 26.5 2.3Q26.9 2.2 27.2 2.2Q28.7 2.4 28.8 2.3Q28.9 2.3 29.1 2.3Q29.8 2.3 30.6 2.4Q31.4 2.5 32.2 2.3Q32.9 2.4 33.4 2.5Q34 2.5 34.4 2.5Q34.9 2.5 35.3 2.4Q35.8 2.3 36.3 2.3Q37.3 2.3 37.5 2.3Q37.6 2.4 37.7 2.4Q38 2.4 38.4 2.3Q38.7 2.2 39.1 2Q39.8 2.2 40.2 2.2Q40.6 2.2 40.8 2Q41.8 1.8 42.5 1.8Q42.9 1.8 43.5 1.8Q44 1.8 44.7 1.6L47 1.5Q48 1.5 48.8 1.4Q49.5 1.4 50.1 1.4Q51.4 1.6 51.5 1.6Q51.7 1.5 51.8 1.5Q53.3 1.4 54.1 1.6Q54.9 1.8 55.3 1.8Q57 1.8 57.7 1.9Q58.4 2 59 1.6Q59.5 1.9 60 2Q60.4 2 61 2.3Q62 3.6 62.2 3.9Q62.4 4.2 62.6 4.6Q62.9 4.9 63.1 5.3Q63.3 5.6 63.5 6.3L63.8 8.4Q63.9 8.7 64.1 9.1Q64.2 9.4 64.3 9.8V11.3Q64.4 11.7 64.6 12.1Q64.7 12.5 65 13.1Q65 13.8 65.2 15.1Q65.3 15.6 65.4 16Q65.5 16.4 65.6 16.9Q65.9 17.6 65.8 17.8Q65.7 18 65.7 18.3Q65.9 19.5 65.8 19.7Q65.7 20 65.7 20.2Q66.4 23.1 65 24.2Q65 25.3 64.6 25.8L64.1 27.2Q63 28.5 62.8 28.9Q62.6 29.4 62.4 29.7Q62 30.6 62 30.8Q62 31.1 61.7 31.1Q61.3 33.4 60.1 34.7Q59.5 36.2 59.3 36.8Q59 37.3 58.8 37.9Q58.1 39.3 58.1 39.5Q58.1 39.7 58 40Q57.3 40.5 57.3 40.8Q57.2 41 57.1 41.3Q56.6 42.3 56.4 42.8Q55.9 43.9 55.9 44.4Q55.8 44.8 55.8 45.3Q55.8 45.8 55.5 46.2Q55.1 47.5 55 47.7Q54.8 48 54.9 48.3Q53.7 49.5 53.7 49.5Q52.9 50.8 53 51Q53.1 51.1 52.8 51.2Q52.6 52.5 52.4 52.6Q52.2 52.6 52 52.9Q52 53.6 51.7 53.9Q51.3 54.2 51.3 54.8Q50.8 55 50.5 56.3Q50.1 57.4 50 57.7Q49.2 59.9 48.9 60.5L48.2 61.8Q47.9 62.2 47.7 63.5Q47.3 64.4 47 64.9Q46.4 66.3 46.1 66.9Q46 67.6 45.8 67.9Q45.6 68.1 45.7 68.4Q45.1 70.2 44.6 71.1Q44 72.4 43.9 72.7Q43.8 73.1 43.7 73.3Q43.1 74.7 43 75Q42.4 76.5 42.2 76.8Q42 77.1 41.7 77.3Q41.8 78.1 41.1 79.1Q40.7 80.2 40.6 80.5Q40.4 80.8 40.2 80.9Q40.2 81.6 39.9 82.1Q39.6 82.6 39.4 83.1Q38.7 84.3 38.7 84.4Q38.4 85.3 38.4 85.8Q38.4 86.2 38.2 86.5Q38.1 86.9 37.8 87.2Q37.6 87.5 37.3 87.9L36.7 89.5Q36.5 89.8 36.5 90.2Q36.5 90.5 36.4 90.9Q35.5 92.6 35.5 92.8Q34.9 93.8 34.9 94.2Q34.9 94.5 34.7 94.9Q34 96.2 34 96.5Q34.1 96.8 34 97.1Q33.7 97.6 33.2 97.9Q32.7 98.2 32.3 98.6Q31.8 98.8 31.3 98.8Q30.9 98.9 30.1 98.8Q28.2 98.6 27.1 98.7Q26 98.8 24.7 98.6Q23.6 98.8 23.4 98.7Q23.2 98.6 23 98.6Q22 98.4 20.9 98.6Q19.5 98.9 19.3 98.8Q19.1 98.8 18.9 98.8Q17.8 99 17.4 98.9Q17 98.9 16.7 98.9Q15.9 98.9 15.2 98.9Q14.5 98.9 13.6 98.6Q13.2 98.9 12.8 99Q12.5 99.1 12.1 99.1Q11.1 99.4 11 99.1Q10.8 98.9 10.7 98.9Z"], "8": [80.3, "M56 50.5Q56.3 50.7 56.7 50.7Q57.1 50.7 57.5 50.8Q59.1 51.4 59.5 51.5Q59.8 51.6 60.1 51.7Q60.8 52.3 61 52.4Q61.1 52.5 61.3 52.6Q62.2 52.9 62.5 53.1Q62.8 53.3 63 53.6L65.3 55.1Q66.6 55.7 66.6 56Q66.5 56.3 66.6 56.4Q67.8 57.6 68.3 57.9Q69.2 59.1 69.3 59.2Q69.5 59.2 69.6 59.4Q69.9 59.6 70.1 60Q70.3 60.4 70.5 60.7Q70.8 61 71.1 61.3Q71.4 61.6 71.7 62.2Q72.4 63.8 72.6 63.9Q73 64.7 73.1 64.9Q73.2 65.2 73.5 65.4Q73.5 65.7 73.5 66.1Q73.6 66.5 73.6 66.9Q73.7 67.4 73.7 67.8Q73.7 68.3 73.9 68.7Q74.6 70.3 74.6 71.4Q74.5 72.4 74.6 73.4Q74.6 74.1 74.6 74.9Q74.5 75.8 74.3 76.3Q74.3 78.3 74 78.9Q73.7 79.5 73.6 80.2Q73.4 80.8 73.3 81.4Q73.2 82 73 82.5Q72.8 82.7 72.8 83.1Q72.8 83.5 72.7 83.9Q71.9 85.4 71.7 85.8L71.2 87.5Q70.4 88.4 70.4 88.5Q70.4 88.7 70.3 88.8Q69.6 89.7 69.2 89.8Q68.3 91.1 68.3 91.1Q67.5 91.8 67.5 92.1Q67.4 92.4 67.2 92.7Q66.3 93.2 66 93.3Q65.7 93.5 65.5 93.6Q64.7 94.7 64.6 94.7Q64.4 94.6 64.2 94.9Q62.9 95.3 62.5 95.7Q61.2 96.2 61 96.4Q60.7 96.6 60.4 96.4Q59.9 96.8 59.3 97Q58.6 97.2 58 97.5Q56.4 97.8 56.4 97.9Q56.3 98 56 98Q55.7 98.1 55.3 98.3Q54.9 98.5 54.6 98.5Q54.4 98.6 53.9 98.6Q53.5 98.6 53.1 98.6Q51.9 98.6 51.7 98.7Q51.4 98.8 51 98.9Q49.8 99 49.5 99Q48.3 99.4 48 99.4Q47.7 99.4 47.7 99.7Q46.6 99.7 46 99.7Q45.5 99.7 44.6 99.7Q43.1 99.9 43 99.8Q42.9 99.7 42.6 99.7Q41.2 99.5 40.9 99.4Q40.7 99.3 40.4 99.3Q39.5 99.4 38.9 99.3Q38.4 99.3 38 99.4H36.3Q35.6 99.3 35.2 99.1Q34.7 99 34.4 99Q32.8 99 31.6 98.6Q30.2 98.1 29.6 98.1Q28.9 98.1 28.5 97.7Q28 97.8 27.7 97.7Q27.4 97.5 27 97.5Q26.5 97.3 25.4 97.3Q23.6 96.8 23.1 96.6Q21.3 96 21.1 95.9Q19.9 95.5 19.5 95Q19.1 94.7 18.8 94.6Q18.5 94.5 18.2 94.2Q16.8 93.3 16.5 93.2Q16.1 93.1 15.6 92.8Q14.6 91.8 14.5 91.8Q13 90.5 12.7 90Q12.3 89.6 11.8 88.9Q10.8 88 10.8 87.8Q10.7 87.6 10.5 87.4Q9.4 85.8 8.9 85.1Q7.9 84.2 7.9 84Q7.2 82.7 7.1 82.6Q7 82.5 6.8 82.2Q6.6 81.3 6.7 81.1Q6.7 80.9 6.5 80.7Q5.9 79.6 5.9 79.3Q5.9 79 5.8 78.7Q5.4 76.9 5.4 76.4Q5.4 75.9 5.4 75.4Q5.2 73.8 5.3 73.4Q5.4 72.9 5.2 72.4Q5.2 71.8 5.4 71.1Q5.6 70.5 5.7 69.8Q5.7 68.5 5.8 68.4Q5.8 67.4 5.9 67.2Q5.9 67.1 5.9 66.9Q6.8 65.4 6.8 65.5Q6.7 65.6 6.8 65.3Q7.2 64.3 8.1 62.8Q8.7 61.6 8.7 61.4Q8.7 61.2 8.8 60.9Q9.7 59.1 10.1 58.6Q10.6 58.1 10.8 57.4Q11.5 57 11.9 56.4Q12.8 55.2 13.3 54.7Q13.8 54.1 14.1 54Q14.5 53.9 14.6 53.7Q15.1 53 15.3 52.8Q15.5 52.6 15.8 52.8Q16.8 52.1 17.2 51.8Q17.6 51.5 18 51.2Q19.1 50.5 19.3 50.5Q19.5 50.6 19.5 50.3Q20.4 50.1 20.9 49.9Q21.4 49.8 21.8 49.5Q21.2 49.3 20.6 49Q20 48.6 19.1 48.6Q18 47.7 18 47.7Q16.4 46.8 16.1 46.6Q15.8 46.3 15.4 46.3Q15.1 45.8 14.7 45.6Q14.2 45.4 13.9 44.8Q12.9 44.4 12 43.7Q10.7 42.6 10.5 42.4Q9.9 41.4 9.9 41.4Q9.8 41.4 9.6 41.2Q8.9 40 8.7 39.9Q8.5 39.7 8.5 39.2Q7.6 38.2 7.6 37.9Q7.5 37.7 7.2 37.7Q7.1 36.8 6.7 36.3Q6.2 35.9 6.3 35.2Q5.9 33.8 5.7 33.4Q5.4 33 5.3 32.5Q5.2 31.1 4.9 30.3Q4.9 28.6 4.8 27.9Q4.6 27.1 4.6 26.3V24.5Q4.6 24 4.7 23.6Q4.8 23.2 4.9 22.6L5.2 21.1Q5.7 19.8 5.7 19.7Q5.7 19.5 5.8 19.2Q6.3 18.2 6.3 17.9Q6.3 17.6 6.6 17.6Q6.5 16.9 6.8 16.2Q7.2 15.6 7.5 14.9Q7.9 14 8.4 13.6Q9 12.4 9 12.2Q8.9 12.1 9 12.4Q10.2 11.1 10.8 10Q12 8.6 12.4 8.4Q13.2 7.6 13.3 7.6Q13.4 7.6 13.7 7.4Q15.6 5.8 16.4 5.4Q18 5 18.1 4.8Q18.3 4.6 18.6 4.6Q20.1 4.2 20.2 4.2Q20.3 4.1 20.5 4Q21.3 3.6 22 3.6Q23.2 2.9 23.5 2.9Q23.8 2.8 24 2.7Q25.6 2.2 25.8 2.1Q26.1 2 26.3 1.9Q28.5 1.4 28.8 1.4Q30.1 1.1 30.4 1.2Q30.7 1.2 31 1.1Q31.5 1.1 32.1 1Q32.7 0.9 32.9 0.7Q33.7 0.6 33.9 0.5Q34.1 0.3 34.4 0.2Q36 0.1 36.4 0.2Q36.7 0.3 36.9 0.3L41.6 0.2H43.7Q44.3 0.2 44.8 0.3Q45.3 0.5 46 0.5Q47.3 0.5 47.3 0.4Q47.3 0.3 47.4 0.3Q47.8 0.3 48.3 0.5Q48.8 0.6 49.2 0.6Q49.7 0.6 50 0.6Q50.4 0.6 50.8 0.9Q51.1 1.1 51.9 1.2Q52.7 1.4 53.2 1.5Q54.5 1.8 55.1 1.8Q56.8 2.4 57.2 2.4Q57.6 2.4 58.1 2.5Q59.1 2.8 59.5 2.9Q59.8 3.1 60.1 3.2Q61.6 3.7 61.9 3.7Q62.1 3.7 62.4 4Q63.7 4.5 63.9 4.7Q65.5 5.4 66.1 6Q67 6.8 67.2 6.7Q67.3 6.7 67.4 6.8Q68.6 8.2 69 8.5Q69.5 8.7 69.7 9.3Q70.1 9.8 70.4 10.2Q70.8 10.5 71.2 10.8Q71.3 11.5 71.9 12.5Q72.8 13.5 72.9 13.6Q73 13.6 73.1 13.6Q73.4 14.8 73.5 14.9Q73.6 15.1 73.6 15.2Q73.7 15.6 73.7 16Q73.7 16.5 73.9 16.9Q74.5 17.9 74.6 18.4Q74.8 18.8 75 19.2Q75.2 19.8 75.1 20.7Q75 21.5 75.2 22.6Q75.5 23.8 75.5 24Q75.4 24.2 75.7 24.2Q75.7 24.9 75.7 25.7Q75.8 26.4 75.7 27.1Q75 28 75.1 28.6Q75.2 29.1 75 29.8L74.8 31.3Q74.3 32.2 74.4 32.4Q74.5 32.6 74.3 32.8Q73.7 33.5 73.7 33.9Q73.7 34.3 73.5 34.6Q72.8 35.6 72.5 36.1Q72.2 36.5 72.1 37.2Q71 38.3 70.9 38.6Q69.9 40 69.3 40.4Q68.8 40.9 68.3 41.5Q67 42.3 67 42.4Q66.9 42.6 66.8 42.7Q66.5 43 65.9 43.3Q65.3 43.6 65.1 44.1Q64.1 44.8 63.5 45.5Q62.2 46.2 62.1 46.4Q62 46.6 61.7 46.7Q60.4 47.5 60.3 47.5Q60.2 47.6 60.1 47.7Q58.9 48.5 58.8 48.6Q58.4 49 58 49.2Q57.6 49.3 57.5 49.5Q56.4 49.9 56.2 50.1Q56 50.2 56 50.5ZM52.7 22.6Q51.8 21.8 51.7 21.8Q51.5 21.8 51.4 21.7Q50 20.9 49.7 20.8Q49.3 20.7 48.9 20.6Q47.4 20 47 19.8Q46.6 19.7 46.4 19.6Q45.8 19.5 45.4 19.5Q44.9 19.5 44.4 19.3Q43.4 19.1 42.6 18.8Q42.4 18.8 41.9 18.7Q41.5 18.7 41.2 18.7Q40 18.7 39.6 18.7Q38.7 18.7 38.3 18.8Q37.8 18.9 37.3 19.1Q36.3 19.1 36 19.2Q35.8 19.3 35.4 19.3Q33.6 19.5 32.5 19.8Q31.6 20.1 30.5 20.5Q29.4 20.9 28.8 21.5Q27.8 22.4 27.6 22.7Q27.4 22.9 27.2 23.2Q26.3 24.5 26.2 24.9Q26 25.3 25.7 25.5Q26 26 25.7 26.4Q25.4 26.7 25.4 27.1Q25.6 28.6 25.7 28.8Q25.8 29 26 29.3Q26.5 30.4 26.5 31.5Q28.2 32.8 28.4 33.4Q29.4 34.6 29.7 34.7Q30.9 35.7 31.1 36Q32.4 36.9 32.5 36.9Q32.5 36.9 32.7 37Q34.1 38.1 34.9 38.5Q35.8 39 36.4 39.5Q38.1 40.6 39.4 41.2Q40 40.9 40.6 40.6Q41.1 40.2 41.7 40Q43 39.3 43 39.2Q44.3 38.6 44.6 38.4Q44.8 38.3 45.1 38.2Q46.5 37.3 46.9 37.2Q47.3 37.2 47.5 36.9Q48.9 35.9 49.3 35.5Q49.7 35.1 50.1 34.7Q50.4 34.4 50.8 34.1Q51.3 33.7 51.5 33.1Q52.6 32.8 53.3 31.7Q54.1 30.7 54.4 30.4Q55.3 27.9 55.5 26.4Q54.9 25 54.9 24.8Q54.9 24.5 54.6 24.2Q53.9 23.5 53.7 23.4Q53.6 23.3 53.6 22.9ZM39.8 57.3Q38.6 58.1 38.5 58.1Q37.5 58.6 37.4 58.6Q37.3 58.6 37.2 58.7Q36.3 59.4 35.4 59.8Q33.4 60.9 33.2 61.4Q32.7 61.7 32.3 62.1Q31.9 62.5 31.6 62.7Q30.7 63.5 30.3 63.8Q29.8 64.1 29.4 64.5Q28.9 65 28.5 65.4Q28.2 65.8 27.9 66.5Q27.5 66.7 27.4 67.1Q27.2 67.5 27 67.8Q26.5 69.7 26.1 70.3Q25.7 71.4 26 72.6Q26.3 73.8 26.5 74.5Q26.7 75.4 27.2 75.9Q27.6 76.3 27.8 76.5Q28 76.8 28.4 77.1L29.7 77.8Q30.6 78.7 31 78.8Q31.4 78.9 31.8 79.1Q32.8 79.5 32.9 79.6Q32.9 79.8 33.2 79.9Q34.6 79.9 35.8 80.5Q36.9 81.1 38.2 80.7Q38.5 80.9 38.9 81.1Q39.4 81.3 39.8 81.3L42.6 80.9Q43 80.8 43.3 80.9Q43.7 80.9 44 80.9Q44.6 80.8 45 80.8Q45.5 80.8 46 80.7Q47 80.4 47.7 80.4Q48.4 80.4 48.8 80.2Q49.2 79.9 49.6 80Q49.8 79.8 50.2 79.6Q50.6 79.4 50.9 79.3Q52 78.7 52.2 78.5Q52.3 78.3 52.6 78.1Q53.6 77.4 53.8 77.1Q54 76.8 54.4 76.5Q54.5 75.9 55 75.3Q55.4 74.7 55 74.1Q55.1 72.5 55.3 72.5Q55.4 72.4 55.1 72.3Q55 71.8 55 71.6Q54.9 71.4 55 70.9Q54.6 69.7 54.1 68.9Q53.6 67.5 53.5 67.6Q53.5 67.6 53.5 67.5Q52.6 66.2 52.4 65.9Q52.3 65.6 52 65.3Q50.9 64.5 50.1 63.8Q48.9 62.8 48.9 62.8Q48.9 62.7 48.8 62.7Q47.7 61.9 47.5 61.6Q47.4 61.3 47.1 61Q46 60.4 45.7 60.4Q45.5 60.4 45.5 60.1Q44.8 60 44.3 59.7Q43.8 59.4 43.3 59.1Q42 58.6 41.6 58.2Q41.2 57.8 40.4 57.8Z"], "9": [77.5, "M53.5 56.5Q52.9 56.4 52.8 56.7Q52.6 57 52 57.2Q51.8 57.4 51.5 57.6Q51.1 57.8 50.9 58.1Q50.5 58.5 49.7 59Q48.4 60.1 47.5 60.4Q46.4 60.9 46.3 60.9Q46.2 60.9 46 61Q44.4 61.8 43.3 62.1Q42.1 62.6 41.7 62.6Q41.2 62.8 40.7 62.8Q40.3 62.7 39.9 62.8Q38.6 63.4 38.2 63.4Q37.7 63.4 37.3 63.6Q36.3 63.8 36 63.7Q35.6 63.6 35.4 63.8Q33.8 63.9 33.1 64.1Q32.3 64.3 31.5 64.1Q31.1 64.1 30.5 64.1Q30 64 29.7 64Q28.8 63.9 28.6 63.8Q28.4 63.8 28.2 63.6Q26.7 63.6 26.4 63.4Q26.1 63.2 25.7 63.1Q25.2 63 24.7 63Q24.1 63.1 23.6 63Q22.3 62.5 22.2 62.5H20.8Q19.5 61.8 19.1 61.8Q18.7 61.7 18.5 61.4Q18 61 16.9 60.5Q15.6 59.9 15.6 59.9Q14.3 58.8 14.1 58.7Q13.9 58.6 13.7 58.3L12.4 57.4Q11.9 56.7 11.4 56.2Q11 55.7 10.7 54.8Q9.7 53.3 9.3 52.9Q8.9 52.5 8.5 52.1Q7.7 50.8 7.6 50.6Q7.5 50.3 7.7 50.1Q6.7 49 6.6 48.4Q6.5 47.7 6.2 47.2Q5.7 46.2 5.6 46.1Q5.4 45.9 5.3 45.7Q4.9 44.4 4.6 43.9Q4.4 42.8 4.1 42.1Q4 41.7 3.8 41.3Q3.6 41 3.6 40.6Q3.4 40 3.4 39.2Q3.5 38.4 3.4 37.8Q3.1 36.6 3 36.5Q3 36.4 3 36.2Q2.8 35.3 2.8 34.9Q2.8 34.4 2.8 33.9Q2.8 33.7 2.8 32.9Q2.8 32.1 3 31.5Q3.2 30.6 3.2 29.8Q3.5 28.5 3.4 28.4Q3.4 28.2 3.4 28Q3.4 27.6 3.6 27.2Q3.7 26.8 3.7 26.3Q3.7 25 3.8 24.9Q3.9 24.8 3.9 24.5Q4.4 23.3 4.5 22.9Q4.5 22.6 4.6 22.3Q4.9 21.9 5 21.3Q5.2 20.6 5.4 20.4Q5.7 18.7 5.8 18.4Q6.5 17.6 6.5 17.1Q7.1 16.5 7.1 15.7Q8 14.3 8.4 13.9Q8.8 13.5 8.8 12.9Q9.4 12 9.5 12Q9.6 12 9.7 11.7Q10.6 10.4 10.8 10.2Q11 9.9 11.2 9.6L11.9 8.4Q12.8 7.7 13.2 7.4Q13.7 7.2 14.3 6.8Q15.9 5.8 16.3 5.3Q16.7 4.7 17.7 4.5Q18.7 3.7 19.4 3.4Q20.1 3.1 20.8 2.8Q21.6 2.2 21.9 2Q22.2 1.9 22.5 1.6Q23.4 1.6 24.4 0.9Q25.3 0.6 25.7 0.5Q26.1 0.3 26.3 0.1Q27.2 0.1 27.8 0.2Q28.4 0.2 28.9 -0Q29.6 -0.2 30.3 -0.4Q31 -0.6 31.8 -0.6Q32.8 -0.7 33.9 -0.8Q35 -0.8 36.3 -0.6Q38.1 -0.3 38.4 -0.2Q40.6 -0 42 0.3L44.3 0.6Q45.5 0.9 45.9 0.9Q46.4 0.9 47 1.1Q48.3 1.8 48.4 1.8Q48.4 1.8 48.7 1.9Q50.1 2.4 50.4 2.5Q50.6 2.5 51 2.7Q51.8 3.2 52.6 3.7Q53.2 4.2 53.6 4.2Q54 4.1 53.9 4.5Q55 5 55.3 5.2Q55.5 5.4 55.7 5.6Q56.8 6 56.9 6.1Q57 6.2 57.1 6.4Q58.1 7.2 58.4 7.7Q59.7 9 60.7 9.3Q61.2 9.9 61.8 10.2Q62.4 10.5 62.6 11.3Q63.5 12.2 63.6 12.4Q63.7 12.6 63.8 12.7Q64.8 13.8 65 13.7Q65.1 13.6 65.1 13.8Q65.6 14.7 66 15.5Q66.4 16.2 67 17Q67.3 17.3 67.5 17.5Q67.8 17.8 68.1 18Q68.6 19.2 68.8 19.3Q69 19.5 69.1 19.7Q69.7 20.9 70.3 21.9Q70.6 23.1 70.9 23.5Q71.2 23.8 71.4 24.5Q71.5 25 71.7 25.5Q71.8 25.9 72.1 26.6Q72.7 28.2 72.7 29Q73.1 30.6 73.1 30.6Q73.1 31.5 73.2 31.9Q73.4 32.2 73.4 32.4Q73.6 32.8 73.5 33.8Q73.5 34.8 73.7 35.5Q74 36.8 74.1 37.1Q74.3 37.4 74.3 37.7Q74.4 39 74.6 39.2Q74.8 39.5 74.8 39.9Q75 41.3 74.8 43.2Q74.8 43.9 74.6 44.4Q74.5 44.9 74.5 45.8Q74.5 47.2 74.3 47.6Q74 48 74 48.4Q73.9 48.8 74 49.2Q74.1 49.5 74.1 49.9Q74.1 50.6 74 51Q73.9 51.4 74.1 51.9Q74.4 52.6 74 53.9Q73.6 55.1 73.5 55.9Q73.1 58.1 72.8 59.2Q72.4 60.3 72.2 61.3L71.7 63Q71.5 64.1 71.3 64.4Q71 64.8 70.8 65.3Q70.6 65.8 70.4 66.3L69.5 67.8Q69.1 69.3 69 69.6Q68.8 70 68.6 70.5Q67.8 71.6 67.8 71.8Q67.2 72.9 67.1 73.3Q67 73.7 66.8 74Q66.1 74.9 66.1 75.1Q66 75.2 65.7 75.5Q64.8 76.5 64.6 76.8Q64.4 77.1 64.1 77.2Q64.1 77.6 63.7 77.8Q63.3 78 63.3 78.5Q62.9 78.6 62.7 78.9Q62.5 79.3 62.2 79.5Q60.8 80.7 60.3 81.4Q59.1 82.6 58.6 83.1Q57.5 84.2 57.5 84.4Q57.5 84.5 57.2 84.7Q56.2 84.9 55.9 85.1Q55.7 85.3 55.4 85.6Q53.7 87.4 52.4 87.9Q51.8 88.4 51.3 89Q50.8 89.6 50 89.8Q48 91.1 47.8 91.4Q47 91.4 46.6 91.7Q46.2 92 45.7 92.3Q44.3 93.1 44.3 93.2Q43.4 93.6 43.1 93.8Q42.7 94.1 42.4 94.4Q42 94.6 41.3 94.9Q40.6 95.1 40 95.5Q39 95.9 38.7 96Q38.4 96 38.1 96.2Q36.3 97.1 35.9 97.3Q34.4 98 34 97.9Q33.7 97.8 33.4 98Q32.3 98.4 32 98.5Q31.8 98.6 31.5 98.8Q30 99.3 29.8 99.4Q28.4 100 28.4 100Q28.2 100.3 27.8 100.2Q27.4 100 27 100.3Q26.5 100.4 26.1 100.6Q25.7 100.7 25.2 100.8Q24.1 100.7 23.8 100.8Q23.4 100.9 23 100.7Q22.1 99.8 22.1 99.5L20.8 98.4Q20.3 97.2 20.1 97.1Q20 97.1 20 96.9Q19.4 95.7 19.4 95.7Q18.9 95.4 18.8 95Q18.7 94.6 18.5 94.5Q18.3 94.1 18.1 93.8Q17.8 93.6 17.6 93.2Q17 92 16.9 91.8Q16.3 90.6 16.1 90.1Q16 89.6 15.8 88.9Q15.1 87.4 15.2 86.4Q15.2 85.4 15.5 85.2Q16.5 83.9 16.8 83.5Q18.1 83.1 18.4 82.9Q18.7 82.7 19 82.6Q19.5 82.4 20 82.4Q20.4 82.5 20.8 82.4Q21.4 82.2 21.8 82.1Q22.2 82 22.9 81.7Q24.1 81.4 24.5 81.3Q24.8 81.2 25.2 81.1Q26.3 81.2 26.5 81.1Q26.7 81.1 26.9 81.1Q28.4 80.4 28.5 80.3Q28.5 80.3 28.8 80.2Q29.7 79.8 30 79.6Q30.2 79.5 30.6 79.4Q31.9 78.9 32 78.8Q32.2 78.7 32.3 78.6Q33.3 78 33.5 77.8Q33.7 77.7 34 77.6Q34.6 77.3 35.1 77Q35.6 76.7 36.2 76.3Q37.7 75.2 38.2 74.8Q38.6 74.3 39.1 74.1Q40.4 73.1 40.4 72.9Q41.1 72.8 41.4 72.3Q41.7 71.9 42.2 71.6L43.7 70.2Q44.2 69.7 44.5 69.5Q44.8 69.3 45.1 69Q45.7 68.5 46.1 68.1Q46.5 67.8 46.7 67.4Q47.1 67 47.5 66.7Q47.8 66.5 48 66.1Q48.3 65.8 48.5 65.5Q48.7 65.2 49.1 65Q49.6 64 50.1 63.1Q50.6 62.2 51.1 61.2Q51.5 60.9 51.7 60.5Q51.8 60.1 52 59.6Q52.7 58.5 52.8 58.3Q52.8 58.2 52.8 57.9Q53.2 57.2 53.4 57Q53.6 56.8 53.5 56.5ZM55.4 45.3Q55.8 43 55.5 41.9Q55.3 40.8 55.9 40Q55.8 39.2 55.6 38.7Q55.4 38.2 55.4 37.7Q55.1 34.8 54.5 33.4Q53.7 32.4 53.7 32Q53.6 31.7 53.3 31.5L52.6 30.2Q51.9 29.1 51.7 28.8Q51.5 28.5 51.1 28.2Q50.4 27.2 49.9 26.8Q49.5 26.4 49.2 25.8Q48 25.1 47.8 25Q47.7 24.9 47.5 24.6Q46.2 23.6 46.1 23.6Q45.3 22.8 45.2 22.8Q45.1 22.8 44.8 22.7Q43.5 21.9 43.1 21.7Q41.8 21 41.5 21Q41.2 21 41.2 20.7Q40.6 20.9 40 20.7Q39.5 20.5 38.9 20.4Q37.7 20.5 37.6 20.4Q37.5 20.2 37.3 20.2Q34.5 20.1 33.8 20.2Q32.2 20.2 31.8 20.2Q31.5 20.2 31.3 20.5Q30.1 20.7 29.7 21.1Q29.3 20.9 28.7 21.3Q28.2 21.7 27.8 21.4Q26.7 22 26.6 22.2Q26.5 22.3 26.2 22.4Q25.3 23.8 25.2 24Q25.1 24.2 24.9 24.5Q24.1 25.3 24.1 25.4Q24.1 25.5 24 25.7L23.1 27.1Q22.7 28.9 22.2 29.5Q21.7 30 21.8 30.3L21.6 31.7Q21.6 32.9 21.8 33.5Q22 34.1 22.2 34.8Q22.2 35.9 22.3 36Q22.5 36.1 22.5 36.4Q22.9 37.8 22.9 38.7L23.4 40.1Q24.1 40.9 24.2 41Q24.3 41.2 24.4 41.3Q25.3 42.3 25.4 42.4Q26.7 43.3 27 43.3Q28.4 43.9 28.4 43.9Q28.4 44 28.5 44Q29.3 44.3 29.5 44.4Q29.7 44.5 30 44.5Q30.7 44.3 31.4 44.5Q32 44.8 33.1 44.5Q34.1 44.4 34.7 44.4Q35.3 44.4 35.6 44.4Q36.4 44.3 37.1 44.3Q37.8 44.3 38.5 44.1Q38.7 44.1 39.2 44Q39.6 43.9 39.9 43.7Q40.8 43.3 41.5 43Q42.1 42.7 42.7 42.4Q43.9 41.7 45.5 41.3Q46 40.5 47.3 40.1Q47.9 41 48.8 41.7Q49.6 42.4 50.2 43.2Q50.5 43.5 50.8 43.9Q51.1 44.3 51.4 44.5Q52 45.2 52.4 45.8Q52.8 46.4 53.3 46.7Q54.2 47.1 54.5 47.2Q54.8 47.2 55 47.2Q55.3 46.7 55.3 46.3Q55.3 45.8 55.4 45.3Z"], ".": [27.6, "M24.4 87.4Q24.3 88 24.5 88.9Q24.7 89.8 25.1 90.5Q24.5 91.4 25.1 92.2Q24.9 92.4 24.7 92.8Q24.5 93.2 24.4 93.5Q23.8 95.1 23.5 95.4Q23.2 95.7 23.1 96.2Q22.6 96.6 22.1 96.9Q21.7 97.3 21.3 97.8Q20.4 98.4 20.1 98.6Q19.9 98.9 19.4 99.1Q18.3 99.3 18.2 99.5Q18.1 99.7 17.8 99.7Q16.5 100.4 16.3 100.6Q16 100.7 15.8 100.7Q14.9 100.8 14.2 100.4Q13.6 100.3 13.3 100.4Q13 100.4 12.8 100.3Q12.5 100 12.3 99.9Q12 99.8 11.4 99.7Q10.7 99.8 10.2 99.4Q9.7 99 9.2 99.1Q8.8 98.6 7.7 98.4Q6.5 96.8 5.8 96.7Q5.7 96 5.2 95.7Q4.8 95.3 4.5 94.9Q4.3 94.4 4.1 93.8Q3.9 93.3 3.5 93.1Q3.4 92.6 3.2 92.2Q3.1 91.9 3 91.5Q2.6 90 2.7 89.8Q2.8 89.6 2.8 89.3Q3 88.8 3.1 88.4Q3.2 87.9 3.1 87.4Q4 85.6 4.6 84.8L5.3 83.4Q6.6 82.5 6.6 82.4Q6.6 82.2 6.7 82.1Q8 81.6 8.3 81.5Q8.7 81.4 8.9 81.3Q9.6 80.9 10.6 80.6Q11.6 80.3 12.5 80.4Q13.8 80.4 14.5 80.3Q15.2 80.3 15.8 80.4Q16.1 80.4 16.4 80.6Q16.7 80.8 17 81.1Q17.4 81.2 17.8 81.1Q18.2 81.1 18.5 81.3Q19.2 81.8 19.6 82Q20 82.2 20.3 82.5Q21.7 83.4 21.8 83.5Q22.1 83.9 22.3 84.4Q22.6 84.8 22.9 85.1Q23.9 86.4 23.9 86.5Z"], ",": [29.1, "M25.3 87.1Q26.1 88.2 25.8 89.1Q25.6 90 25.4 90.9Q24.4 91.4 24.1 92.2Q23.8 93.1 23.4 93.8Q22.9 94.6 22.7 95.3Q22.1 96.3 21.8 96.7Q21.6 97.2 21.3 97.7Q20.5 99 20.2 99.3Q19.9 99.7 19.6 100L17.8 103.5Q17.3 104.4 16.8 105.3Q16.3 106.1 15.9 107.1Q15.1 109.1 14.2 110Q13.8 110.5 13.4 110.9Q13 111.3 12.7 111.8Q11.5 111.8 11.4 111.7Q11.2 111.7 11 111.8Q9.6 110.9 9.2 111.1Q8.8 111.3 8.5 111Q7.9 110.6 6.9 110.2Q5.9 109.7 5.3 109.1Q4.9 109.1 3.4 108.6Q1.9 108 1.5 107.9Q0.3 107.4 0.1 107.1Q-0.1 106.6 0.1 106.3Q0.3 106 0.5 105.3Q0.8 104.8 0.9 104.1Q1 103.4 1.3 102.8Q1.5 102.1 1.8 101.7Q2.1 101.2 2.3 100.6Q2.6 99.1 2.7 98.9Q2.8 98.6 2.8 98.4Q3.5 97.7 3.6 97.1Q3.6 96.6 4.4 96Q4.5 95.3 4.8 94.6Q5 93.8 5.3 93.1Q5.6 92.4 5.6 91.7Q5.7 91 5.9 90.4Q6.5 89.1 6.6 88.5Q6.7 88 7 87.5Q7.2 86.9 7.6 86.2Q7.9 85.6 7.9 84.8Q8.7 84 8.9 82.6Q9.3 81.3 9.6 81.1Q9.8 80.8 10.1 80.8Q10.6 81.2 10.9 81.1Q11.2 81.1 11.6 81.2Q12.9 81.4 12.9 81.5Q12.9 81.6 13.2 81.6Q14.6 82 16.1 82.9Q17.6 83.8 18.1 84L19.5 84.4Q20.9 85.2 21.6 85.6Q22.3 86.1 22.9 86.4Q23.2 86.6 23.6 86.7Q23.9 86.9 24.4 87Z"], "+": [61.2, "M39.4 31.6Q39 32.8 39 33.3Q39 33.9 38.9 34.4Q38.7 34.7 38.7 35.1Q38.7 35.5 38.6 35.9Q38.5 37.3 38.4 37.7Q38.4 38.2 38.4 38.6Q38.4 39 38.4 39.3Q38.5 39.6 38.5 40.1Q38.4 41.7 38.4 42.1Q38.5 42.4 38.5 43Q38.7 44.8 38.7 45.3Q38.6 47 38.7 47.4Q38.7 47.9 38.5 48.5Q39.1 49.3 39.7 49.3Q40.3 49.3 40.3 49.2Q41.3 49.3 41.8 49.2Q42.4 49.2 42.9 49.2Q44.8 49.7 46.1 49.5Q47.4 49.3 48.7 49.2Q49.6 49.2 49.8 49.1Q50 49 50.2 49Q52.8 49.2 54.2 48.8Q55.7 48.5 56.2 48.5Q56.7 48.5 57.2 48.9Q57.1 49.4 57.1 50.5L56.7 53.8Q56.6 54.6 56.8 55.4Q57 56.3 57 57.2Q56.8 59.4 56.8 60.5Q56.7 61.7 57 62.7Q56.4 63.6 56.3 63.8Q56.2 63.9 56.2 64.1Q54.6 64.4 54.4 64.5Q54.1 64.5 53.9 64.5Q52 64.1 51.3 64.3Q50.6 64.4 50.1 64.1Q48.4 64.1 48.1 64.1Q47.8 64 47.4 64Q45.8 63.9 45.5 63.9Q45.2 63.9 44.9 63.8Q43.8 63.5 43.1 63.4Q42.5 63.4 42 63.5Q40.7 63.8 40 63.7Q39.4 63.6 39 64Q38.7 66.1 38.6 67Q38.5 67.9 38.5 68.8Q38.5 69.8 38.5 70.9Q38.6 72 38.6 73.1Q38.6 74.1 38.5 74.9Q38.4 75.8 38.5 76.7Q38.9 77.6 38.8 77.8Q38.7 78 38.7 78.1Q38.9 79.3 38.7 79.7Q38.6 80.2 38.7 80.7Q38.9 82.4 38.2 82.6Q37.5 82.9 37.1 82.5Q36.4 82.5 35.4 82.5Q34.5 82.6 33.7 82.4Q32.8 82.7 31.8 82.5Q30.6 82.2 30.2 82.4Q29.8 82.5 29.4 82.4Q28.8 82.4 28.3 82.2Q27.9 82.1 27.4 82Q26.6 82 25.8 82Q25.1 82.1 24.3 82.1Q23.4 81.1 23.2 80.7Q23 80.3 23 80Q23.2 79 23.4 78.7Q23.5 78.3 23.5 78Q23.6 76.8 23.6 76.7Q23.5 76.5 23.5 76.3Q23.4 74.7 23.4 74.2Q23.5 73.7 23.5 73.3Q23.5 72.4 23.4 72.1Q23.2 71.8 23.2 71.4Q23.2 70.7 23.2 70Q23.1 69.3 23.2 68.9Q23.4 68.4 23.2 67.8Q23 67.2 23.2 66.6Q23 65.8 22.9 65.2Q22.9 64.7 23 64Q22.6 63.8 22.3 63.8Q22 63.9 21.4 63.9Q19.9 63.8 19.9 63.8Q19.9 63.9 19.8 63.9Q19.5 63.9 18.7 63.8Q17.8 63.8 17.2 63.8L15.8 63.9Q14.6 63.9 14.4 63.8Q14.2 63.6 13.9 63.6L12.5 63.9Q12 64 11.4 63.8Q10.8 63.6 10.3 63.6Q9.4 63.6 9 63.6Q8.5 63.5 7.9 63.5Q7.5 63.5 7.1 63.6Q6.7 63.6 6.3 63.5Q4.6 63.8 4.6 63.3Q4.6 62.8 4.3 62.6Q4.5 61.3 4.5 60.9Q4.4 60.5 4.4 60.1Q4.5 58.7 4.3 58.2Q4.5 57.8 4.3 57.5Q4.1 57.2 4.1 56.8Q4 55.7 4 55.2Q4.6 53 4.5 51.5Q4.4 50.1 4.3 48.9Q5.7 49 5.8 49.2Q5.9 49.3 6.2 49.4Q7.5 49.4 8 49.2Q9.2 49.2 9.3 49.2Q9.4 49.3 9.7 49.3Q10.1 49.3 10.5 49.3Q11 49.3 11.5 49.2H15.2Q16.9 49.4 17.2 49.5Q17.6 49.7 17.8 49.8Q18.3 49.7 18.6 49.7Q18.9 49.8 19.4 49.8L21.2 49.7Q23 49.5 24 49.3Q24 48.4 24.3 47.9Q24 47.2 24 46.7Q24 46.2 24 45.3Q24.1 44.1 24.2 43.2Q24.3 42.2 24.1 41.2Q24.1 40.5 24.1 39.7Q24.1 38.8 24 38.2Q23.8 36.6 24 36.2Q24.1 35.7 24.1 35.1Q24.1 34.7 23.9 33.7Q23.5 32.2 23.6 32.1Q23.6 32 23.6 31.7Q25.1 30.8 25.3 31Q25.6 31.1 25.8 31.1Q27.1 30.8 27.2 30.9Q27.2 31 27.4 31Q28.5 30.6 28.5 30.6Q28.5 30.7 28.8 30.7Q29.7 30.7 30.5 30.8Q31.4 31 32.4 31.1Q33.7 31 33.9 31Q34.1 31.1 34.4 31.1Q36.3 31.2 37 31.2Q37.7 31.2 38.6 31Z"], "-": [60.4, "M54.8 49.5Q55.5 50.6 55.7 51.2Q55.9 52.6 56 52.9Q56 54.2 56.1 54.3Q56.2 54.3 56.2 54.5Q56.3 55.5 56.3 56Q56.3 56.5 56.3 57Q56.4 58.7 56.4 59.3Q56.3 59.9 56.3 60.5Q56.3 61.2 56.4 61.8Q56.4 62.5 56.2 63Q54.8 63.6 54.5 63.5Q54.2 63.4 54 63.4Q53.2 63.4 52.3 63.6Q51.4 63.8 50.6 63.6Q49.3 63.4 48.9 63.4Q48.4 63.5 48 63.4Q47.5 63.4 47 63.3Q46.5 63.2 45.8 63.1Q45.3 63.2 44.8 63Q44.3 62.8 44 63.1Q43.4 62.6 42.2 62.8Q41.1 63 40.4 62.5Q40 62.7 39.6 62.6Q39.3 62.5 38.9 62.5Q38.5 62.5 38.2 62.5Q37.8 62.6 37.5 62.6Q35.9 62.3 35.6 62.4Q35.4 62.5 35.1 62.5Q33.7 62.3 33.3 62.5Q32.9 62.6 32.5 62.6H30.7H29.3L27.5 62.7Q26.2 62.7 25.8 62.8Q25.4 62.8 25.1 62.8Q23.6 63 22.3 62.9Q20.9 62.8 19.5 63.2Q18.2 63 18 63H15.4Q14.2 63.1 13.9 63.2Q13.7 63.2 13.6 63.2Q11.4 63 10.1 63.2Q8.9 63.4 7.6 63.2L5.9 63.4Q4.3 63.1 4.3 62Q4.3 60.9 4.3 59.6Q4.3 58.1 4.1 57.5Q4 56.9 4.1 56.3Q4.1 55.7 4.3 55.3Q4.5 54.8 4.5 54.2Q4.4 53 4.5 52.7Q4.6 52.4 4.4 52Q4.8 50.8 5.2 50.5Q6.1 49.8 6.2 49.9Q6.3 49.9 6.5 49.7Q6.8 49.5 7.7 49.6Q8.7 49.7 9.2 49.7Q10.6 49.7 10.8 49.8Q11.1 49.9 11.4 50.1Q12.7 49.9 12.7 50Q12.7 50.1 12.8 50.1Q13.7 50.1 13.9 50Q14.2 49.9 14.3 49.9L15.9 50.1H22.5Q22.9 50.1 23.2 50.1Q23.6 50.2 23.9 49.9Q25.2 50.1 26.3 50.1H28.2Q29.2 50.1 30.3 50.3Q31.4 50.5 32.5 50.5Q33.6 50.3 33.6 50.4Q33.7 50.5 34 50.5Q35.5 50.2 36 50.3Q36.5 50.3 37.2 50.3Q38.2 50.2 39.3 50.3Q40.3 50.5 41.7 50.3Q43.1 50.6 44.3 50.5Q45.5 50.5 46.6 50.3Q48.2 50.3 49.2 50.1Q51 50.3 51.3 50.3Q52.9 50.1 53.4 50.1Q53.9 50.2 54.4 49.9Z"]},CH="0123456789,+-.",CI={};[...CH].forEach((c,i)=>CI[c]=i);
/* one sheet of ready glyphs per style, painted at the largest scale it is ever shown, so growing never blurs */
function glyphs(name){
  let a=digits.get(name);if(a)return a;const S=FCT.styles[name],u=U/16*FCT.scale,max=S.crit?FCT.critical.peak*1.6:1.4,z=u*OD*max,cut=FCT.thin,s=S.h/(100-2*cut)*z,o=(S.crit?FCT.critEdge:FCT.edge*Math.sqrt(S.h/20))*z,pd=Math.ceil(o+2),H=Math.ceil(120*s+pd*2);
  a={g:[],k:1/(OD*max),pd,H,cap:S.h*u};
  for(const ch of CH){const L=NUM[ch],c=cv(Math.ceil((L[0]-2*cut)*s+pd*2),H),g=c.getContext("2d"),p=new Path2D();p.addPath(new Path2D(L[1]),new DOMMatrix([s,0,0,s,pd-cut*s,pd-cut*s]));g.lineJoin="round";g.lineWidth=o*2;g.strokeStyle="#120c08";if(o)g.stroke(p);g.fillStyle=S.fill;g.fill(p);if(cut){g.globalCompositeOperation="destination-out";g.lineWidth=cut*(ch===","||ch==="."?.5:2)*s;g.strokeStyle="#000";g.stroke(p)}a.g.push({c,adv:(L[0]-2*cut+(S.crit?FCT.critSpace:FCT.space)*(ch===","||ch==="."?.5:1))*s})}
  digits.set(name,a);return a;
}

/* the pool: fixed objects, nothing is created during a fight. tx,ty: place beside the foe; cx,cy: where it is on the way there */
const POOL=Array.from({length:FCT.pool},()=>({on:false,t:0,life:1,st:"",e:null,at:null,n:0,g:new Uint8Array(14),w:0,h:0,v:0,k:1,sc:1,a:1,tx:0,ty:0,cx:0,cy:0,px:0,py:0,bx:0,by:0,sx:0,sy:0,vis:false,crit:false,peak:2,chain:1,moved:0,old:0,base:1,ab:null,last:0,axis:0,pushed:false,word:null,wave:0,dim:1,kb:1,big:false}));
const live=FCT.live=[],_v=new THREE.Vector3();
const clearTexts=()=>{for(const t of live){t.on=false;t.e=t.at=t.word=null}live.length=0};
function take(){for(const t of POOL)if(!t.on)return t;let q=live[0];for(const t of live)if(!t.crit){q=t;break}live.splice(live.indexOf(q),1);return q}
/* writes prefix and number with commas into the entry, without building strings */
const _d=new Uint8Array(12);
function setNum(t,v){
  const S=FCT.styles[t.st],A=glyphs(t.st);let q=Math.max(1,Math.round(v*NB.NUM*bigK())),n=0,m=0;t.v=v;if(S.prefix)t.g[n++]=CI[S.prefix];while(q>0&&m<10){_d[m++]=q%10;q=Math.floor(q/10)}for(let i=m-1;i>=0;i--){t.g[n++]=_d[i];if(i&&i%3===0)t.g[n++]=CI[NB.lang==="de"?".":","]}t.n=n;
  let w=0;for(let i=0;i<n;i++)w+=A.g[t.g[i]].adv;t.w=(w*A.k-(S.crit?FCT.critSpace:FCT.space)*A.cap/100)*t.k;t.h=A.cap*t.k;
}
const fctLin=(a,b,k)=>a+(b-a)*cl(k,0,1);
/* all numbers of one foe hang on one point over its head; it follows the foe softly and stays when the foe is gone */
const fctSpots=new WeakMap();
function fctAnchor(e){let p=fctSpots.get(e);if(!p)fctSpots.set(e,p={x:e.x,y:0,z:e.z,sx:0,sy:0,vis:false,f:-1,e,used:0});if(!p.used){p.x=e.x;p.z=e.z}p.y=(e.y||0)+(e.h||1.8);return p}
let frameNo=0;
function fctProject(p){if(p.f===frameNo)return;p.f=frameNo;_v.set(p.x,p.y,p.z).project(NB.stillCamera||NB.camera);p.vis=_v.z<1;p.sx=(_v.x+1)/2*OW;p.sy=(1-_v.y)/2*OH;const m=OH-13*U;if(p.sy>m&&Math.abs(p.sx-OW/2)<24*U)p.sy=m}
/* highest place for a number: below the frames at the top */
const topLim=(x,w,h)=>(curB&&Math.abs(x-OW/2)<21*U+w/2?9:curT&&Math.abs(x-OW/2)<13*U+w/2?6.6:x<18.5*U+w/2?6.8:1.4)*U+h*.6;
/* lowest place: above the console in the middle, and above the cast bar while the hero casts */
const botLim=(x,w,h)=>(NB.hero&&NB.hero.cast&&Math.abs(x-OW/2)<11.2*U+w/2?OH-17.4*U:Math.abs(x-OW/2)<21.5*U+w/2?OH-11.9*U:OH-4)-h/2;
const fctShown=t=>t.on&&t.t<t.life-FCT.normal.fade*.6;
/* the free place nearest to the middle over the foe: first beside the others in the same row, then a row higher or lower */
function seat(t,big,x0=1e9,y0=0){/* x0,y0: where it stands now, the new place is not far from there */
  const u=U/16*FCT.scale,P=FCT.place,p=t.at,S=FCT.styles[t.st],ax=S&&S.at?S.at[0]*u:0,ay=S&&S.at?S.at[1]*u:-P.first*u,g=P.gap*20*u,ww=t.w/2,hh=t.h/2;let best=1e9,bx=ax,by=ay;
  for(let r=0;r<7;r++){
    const row=r<4?r:3-r,y=ay-row*P.row*u,cost=(row<0?-row*1.6+1.2:row)*P.rowCost*u;if(cost>=best)continue;
    for(let i=-1;i<live.length*2;i++){
      let x=ax;if(i>=0){const o=live[i>>1];if(o===t||!fctShown(o)||big&&!o.crit&&!o.word)continue;const oy=o.at.sy+o.ty-p.sy;if(Math.abs(oy-y)>=hh+o.h/2+2*u)continue;x=o.at.sx+o.tx-p.sx+(i&1?1:-1)*(o.w/2+g+ww)}
      const c=cost+Math.abs(x-ax)*(x0<1e9?.45:1)+(x0<1e9?(Math.abs(x-x0)+Math.abs(y-y0))*.8:0);if(c>=best)continue;const X=p.sx+x,Y=p.sy+y;if(X-ww<4*u||X+ww>OW-4*u||Y<topLim(X,t.w,t.h)||Y>botLim(X,t.w,t.h))continue;
      let free=true;for(const o of live){if(o===t||!fctShown(o)||big&&!o.crit&&!o.word)continue;if(Math.abs(o.at.sx+o.tx-X)<o.w/2+ww+g*.98&&Math.abs(o.at.sy+o.ty-Y)<o.h/2+hh+2*u){free=false;break}}
      if(free){best=c;bx=x;by=y}
    }
  }
  if(best>=1e9){const X=cl(p.sx+ax,ww+4*u,OW-ww-4*u);bx=X-p.sx;by=Math.min(Math.max(ay,topLim(X,t.w,t.h)-p.sy),botLim(X,t.w,t.h)-p.sy)}
  t.tx=bx;t.ty=by;t.moved=.06;
}
/* a newcomer takes the middle and pushes the others to the next free place; a fresh critical keeps its own */
function takeMiddle(t){
  const u=U/16*FCT.scale,p=t.at,S=FCT.styles[t.st],ww=t.w/2,hh=t.h/2;t.tx=S&&S.at?S.at[0]*u:0;t.ty=S&&S.at?S.at[1]*u:-FCT.place.first*u;const X=p.sx+t.tx,Y=p.sy+t.ty;
  let ok=!(X-ww<4*u||X+ww>OW-4*u||Y<topLim(X,t.w,t.h)||Y>botLim(X,t.w,t.h));if(ok)for(const o of live)if(o!==t&&fctShown(o)&&(o.word||o.crit&&o.t<FCT.place.hold||!t.crit&&(o.pushed||o.t<.2))&&fctNear(o,t)){ok=false;break}
  if(!ok){seat(t,t.crit);if(!t.crit)return}
  for(const o of live)if(o!==t&&fctShown(o)&&fctNear(o,t)&&!(o.crit&&o.t<FCT.place.hold)){o.pushed=true;seat(o,false,o.tx,o.ty)}
}
const fctNear=(a,b)=>{const u=U/16*FCT.scale;return Math.abs(a.at.sx+a.tx-b.at.sx-b.tx)<(a.w+b.w)/2+FCT.place.gap*19*u&&Math.abs(a.at.sy+a.ty-b.at.sy-b.ty)<(a.h+b.h)/2+2*u};
const fctOver=(a,b)=>Math.abs(a.at.sx+a.tx-b.at.sx-b.tx)<(a.w+b.w)/2+1&&Math.abs(a.at.sy+a.ty-b.at.sy-b.ty)<(a.h+b.h)/2;
/* size, strength and position of an entry at its age */
function pose(t){
  const q=t.t,K=FCT.critical;let s=1,a;
  if(t.crit){const top=(t.chain-1)*FCT.chain.wait;s=q<K.grow?fctLin(K.from,t.peak,q/K.grow):q<K.grow+top?t.peak:fctLin(t.peak,1,(q-K.grow-top)/K.shrink);a=Math.min(1,.5+q*5,(t.life-q)/K.fade)}
  else a=Math.min(1,.3+.7*q/FCT.normal.in,(t.life-q)/(t.word?FCT.word.fade:FCT.normal.fade));
  const O=FCT.older,to=(t.old?O[Math.min(t.old,O.length-1)]:1)*t.base;t.dim+=(to-t.dim)*.2;t.sc=s;t.a=q<0?0:cl(a,0,1)*(t.word?1:t.dim);t.vis=t.at.vis;let x=t.at.sx+t.cx,y=t.at.sy+t.cy;
  /* while it is large a critical leaps away from its foe and drops back */
  if(t.crit&&s!==1){const l=Math.hypot(t.cx,t.cy)||1,j=(s-1)*FCT.critical.jump*U/16*FCT.scale;x+=t.cx/l*j;y+=t.cy/l*j;y=Math.max(y,topLim(x,t.w*s,t.h*s))}
  t.sx=x;t.sy=y;
}
const fctTier=(v,ult)=>{const T=FCT.tier;return cl(T.at+T.step*Math.log10(Math.max(1,v)/T.base),T.min,T.max)*(ult?T.ult:1)};
/* how far a critical leaps: fully when it is one of the strong blows of this fight, only a little when it is a small one */
let strongV=0;const leap=(v,p)=>{const f=strongV?cl((v/strongV-.08)/.3,0,1):1;return lerp(Math.min(p,1.25),p,f)};
function put(st,e,v,word,k=1,chain=1){
  const t=take(),S=FCT.styles[st]||{},p=fctAnchor(e);t.on=true;t.big=false;t.st=st;t.e=e;t.at=p;t.t=0;t.k=k;t.chain=chain;t.peak=FCT.critical.peak+(chain-1)*FCT.chain.peak;t.word=word||null;t.wave=t.axis=0;t.pushed=false;t.crit=!!S.crit;p.used++;t.old=0;t.base=S.a||1;t.dim=t.base;t.ab=null;t.last=0;
  if(word){t.life=FCT.word.life;t.w=word.tw;t.h=word.th}else{setNum(t,v);t.life=S.life||(S.crit?FCT.critical.life:FCT.normal.life)}
  fctProject(p);
  /* the others over this foe step back one place; what is too much goes at once */
  if(!word&&!S.at)for(const o of live)if(o.at===p&&!o.word&&!FCT.styles[o.st].at&&fctShown(o)&&++o.old>=(e.boss?FCT.place.mostKing:FCT.place.most))o.t=Math.max(o.t,o.life-FCT.normal.fade*.6);
  live.push(t);if(word)seat(t,false);else takeMiddle(t);t.cx=t.tx;t.cy=t.ty;pose(t);return t;
}
function moveTexts(dt){
  writeHits();if(!live.length)return;frameNo++;const f=1-Math.exp(-dt*10),g=1-Math.exp(-dt*FCT.place.glide);
  for(let i=live.length-1;i>=0;i--){const t=live[i],wait=t.t<0;t.t+=dt;t.last+=dt;if(t.t>=t.life){t.on=false;t.at.used--;t.e=t.at=t.word=null;live.splice(i,1);continue}if(wait&&t.t>=0)NB.emit("critPop",{x:t.at.x,z:t.at.z,n:t.wave,k:t.k});
    const p=t.at;if(p.f!==frameNo){const e=p.e;if(e.alive&&!e.gone){p.x+=(e.x-p.x)*f;p.z+=(e.z-p.z)*f}fctProject(p)}
    t.moved-=dt;t.cx+=(t.tx-t.cx)*g;t.cy+=(t.ty-t.cy)*g}
  /* foes that walk into each other bring their numbers together: the smaller or older one finds a new place */
  for(let i=live.length-1;i>0;i--){const a=live[i];if(!fctShown(a))continue;for(let j=i-1;j>=0;j--){const b=live[j];if(!fctShown(b)||!fctOver(a,b))continue;const q=a.crit===b.crit?(a.at.used>b.at.used?b:b.moved<=0?b:a):a.crit?b:a;if(q.moved<=0&&!(q.crit&&q.t<.32))seat(q,false,q.tx,q.ty)}}
  for(const t of live){const y=t.at.sy+t.ty,l=topLim(t.at.sx+t.tx,t.w,t.h);if((y<l-1||y>botLim(t.at.sx+t.tx,t.w,t.h)+1)&&t.moved<=0&&fctShown(t))seat(t,t.crit);pose(t)}
  makeRoom();
}
/* while a critical is large it pushes its neighbours away by its size of the moment; they come back with it */
const fctPops=t=>t.crit&&t.t>=0&&t.t<FCT.critical.grow+FCT.critical.shrink+(t.chain-1)*FCT.chain.wait;
function makeRoom(){
  let any=false;for(const t of live)if(fctPops(t))any=true;else if(t.axis)t.axis=0;if(!any)return;const u=U/16*FCT.scale,g=5*u;
  for(let n=0;n<4;n++){let hit=false;
    for(let i=0;i<live.length;i++){const a=live[i];if(a.t<0||a.a<.08)continue;for(let j=i+1;j<live.length;j++){const b=live[j];if(b.t<0||b.a<.08)continue;
      const nx=(a.w*a.sc+b.w*b.sc)/2+g-Math.abs(b.sx-a.sx),ny=(a.h*a.sc+b.h*b.sc)/2+g*.6-Math.abs(b.sy-a.sy);if(nx<=0||ny<=0)continue;hit=true;
      const ra=fctPops(a)?2+a.sc:a.crit?1:0,rb=fctPops(b)?2+b.sc:b.crit?1:0,q=ra<rb||ra===rb&&a.at.used<b.at.used?a:b,o=q===a?b:a,share=Math.abs(ra-rb)<.35?.5:1;
      if(!q.axis)q.axis=nx<ny*1.6?1:2;if(q.axis===2){const s=q.sy<=o.sy?-1:1;if(s<0&&q.sy-ny<topLim(q.sx,q.w*q.sc,q.h*q.sc))q.axis=1;else{q.sy+=s*ny*share;if(share<1)o.sy-=s*ny*.5;continue}}
      const s=q.sx<o.sx?-1:1;q.sx+=s*nx*share;if(share<1)o.sx-=s*nx*.5}}
    /* nothing is pushed out of the picture */for(const t of live){const h=t.w*t.sc/2+6*u;if(h*2<OW&&t.t>=0&&(t.sx<h||t.sx>OW-h)&&t.vis&&t.at.sx>-9*u&&t.at.sx<OW+9*u){t.sx=cl(t.sx,h,OW-h);hit=true}}
    if(!hit)break}
}
function drawText(t){
  if(!t.vis||t.t<0||t.a<=0)return;const a=t.a;
  if(t.word){const W=FCT.word;og.globalAlpha=a;stamp(t.word,t.sx,t.sy,t.big&&t.t<W.pop?lerp(W.from,1,Math.pow(t.t/W.pop,.7)):1);og.globalAlpha=1;return}
  const A=glyphs(t.st);
  og.globalAlpha=a;const k=A.k*t.sc*t.k;let x=t.sx-t.w*t.sc/2-A.pd*k;const y=t.sy-t.h*t.sc/2-A.pd*k;
  for(let i=0;i<t.n;i++){const g=A.g[t.g[i]];og.drawImage(g.c,x,y,g.c.width*k,g.c.height*k);x+=g.adv*k}
  og.globalAlpha=1;
}
let critAt=-9,critNo=0;
const nums=()=>hudOn&&NB.save.options.numbers!==false;
const say=(e,text,col,k=1)=>put("word",e,0,sprite(text,FCT.word.px*k*U/16*FCT.scale,col,false,true));
/* the few words that matter land large: Perfect, Broken, so many at once */
const shout=(e,text,col,k=1.4,life=1.2)=>{const t=say(e,text,col,k);t.big=true;t.life=life;return t};
/* the blows of one moment wait here until the picture is drawn, so that the strongest can be written large */
const HIT=Array.from({length:96},()=>({t:null,v:0,crit:false,chain:1,basic:false,ult:false,ab:null,plate:false,counter:false,back:false}));let nHit=0;const blastN=new Map();
const offView=e=>!e.boss&&NB.inView&&!NB.inView(e.x,e.z,1.02,e.h||1.8);
NB.on("damage",e=>{
  if(!nums())return;const h=NB.hero,t=e.tgt;
  if(t===h){if(e.dealt>0){for(const q of live)if(q.st==="taken"&&q.t<.12){setNum(q,q.v+e.dealt);return}put("taken",t,e.dealt)}if(e.absorbed>0)say(t,"Blocked "+big(e.absorbed),"#FFFFFF",.9);return}
  if(t.team!=="foe"||!e.src||e.src.team!=="hero"||!(e.amount>0)||offView(t))return;
  const minor=e.src!==h||e.kind==="boon"||e.kind==="dot",A=e.ability;
  if(minor&&!(t.hp>0))return queueHit(t,e,A);if(minor&&!weighty(t))return;/* what trickles on common foes is not written */
  if(minor&&t.light){/* in a crowd: one quiet sum for a small spot, not one for every foe */for(const q of live)if(q.st==="tick"&&q.t<.6&&Math.hypot(q.at.x-t.x,q.at.z-t.z)<2.6){setNum(q,q.v+e.amount);q.t=Math.min(q.t,.12);q.last=.09;return}put("tick",t,e.amount);return}
  if(minor){/* one quiet sum per foe that counts up while it trickles */
    for(const q of live)if(q.st==="tick"&&q.e===t&&fctShown(q)){setNum(q,q.v+e.amount);q.t=Math.min(q.t,FCT.normal.in);q.last=.09;return}put("tick",t,e.amount);return}
  queueHit(t,e,A);
});
const weighty=t=>!!(t.boss||t.elite||t===NB.lock);
function queueHit(t,e,A){
  for(let i=0;i<nHit;i++){const q=HIT[i];if(q.t===t&&q.ab===A){q.v+=e.amount;if(e.counter)q.counter=true;if(e.back)q.back=true;if(!e.plate)q.plate=false;if(e.crit){q.crit=true;q.chain=Math.max(q.chain,e.chain||1)}return}}
  if(nHit>=HIT.length)return;const q=HIT[nHit++];q.t=t;q.v=e.amount;q.crit=!!e.crit;q.chain=e.chain||1;q.ab=A||null;q.basic=!A||A.slot===0;q.ult=!!A&&A.slot===5;q.plate=!!e.plate&&!(t.brokenT>0);q.counter=!!e.counter||!!e.plate&&t.brokenT>0;q.back=!!e.back;
}
/* writes the blows of this moment */
function writeHits(){
  if(!nHit)return;const B=FCT.blast,L=HIT.slice(0,nHit);nHit=0;const last=new Map(),rank=q=>(q.kill?2e6:0)+(q.t.boss?1e6:0)+(q.t===NB.lock?5e5:0)+q.v;for(const q of L){q.kill=false;if(!q.t.alive||q.t.hp<=0){const o=last.get(q.t);if(!o||q.v>=o.v)last.set(q.t,q)}}for(const q of last.values())q.kill=true;L.sort((a,b)=>rank(b)-rank(a));
  for(const[k,q]of blastN)if(NB.time-q.t>.14||NB.time<q.t)blastN.delete(k);
  for(const e of L){
    const t=e.t;let sum=null;if(!e.kill&&last.has(t))continue;/* one number for a foe that falls */
    if(e.kill)for(const q of live)if(q.e===t&&!q.word&&FCT.styles[q.st]&&q.st!=="taken"&&q.st!=="heal")q.t=Math.max(q.t,q.life-FCT.normal.fade);
    /* the same skill again on the same foe at once: the number counts up instead of a new one */
    if(!e.kill)for(const q of live)if(q.e===t&&q.ab===e.ab&&q.old===0&&!q.word&&q.st!=="tick"&&q.last<(q.crit||e.crit?FCT.one.crit:FCT.one.sec)&&q.t<.7&&(q.crit||!e.crit)){sum=q;break}
    if(sum){const kk=fctTier(sum.v+e.v,e.ult)*sum.kb;if(kk>sum.k)sum.k=kk;setNum(sum,sum.v+e.v);sum.last=0;if(!sum.crit)sum.t=Math.min(sum.t,FCT.normal.in);else strongV=Math.max(strongV,sum.v),sum.peak=Math.max(sum.peak,leap(sum.v,sum.top||sum.peak)),sum.t=Math.min(sum.t,FCT.critical.grow);t._num=NB.time;continue}
    let b=blastN.get(e.ab);if(!b)blastN.set(e.ab,b={n:0,t:NB.time});b.t=NB.time;if(t.light&&b.n>=B.most)continue;/* a blow into a crowd: the strongest are written, the rest only feel it */const n=b.n++,big=weighty(t),small=e.kill?n>=FCT.kill.full&&!big:!big,kb=(e.kill?small?1:FCT.kill.k:small?(e.crit?FCT.small.k:FCT.small.hit)*(n>=B.full?B.k:1):1)*(t.boss?FCT.king:1)*(e.back?FCT.back:e.counter?FCT.counter:1),k=fctTier(e.v,e.ult)*kb;let q;
    const pop=e.crit||e.kill&&!small;
    if(pop){
      const W=FCT.wave,c=small?1:e.chain;if(Math.abs(NB.time-critAt)>W.within){critAt=NB.time;critNo=0}else critNo=Math.min(W.max,critNo+1);
      q=put(e.basic?"critHit":"critSkill",t,e.v,null,k*(1+(c-1)*FCT.chain.rest),c);const wait=critAt+W.gap*critNo-NB.time;q.wave=critNo;q.top=small?FCT.small.peak:e.crit?q.peak:FCT.kill.peak;strongV=Math.max(strongV*.985,e.v);q.peak=e.kill&&!small?q.top:leap(e.v,q.top);if(critNo&&wait>0){q.t=-wait;q.a=0}
      if(e.crit){const ev={tgt:t,amount:e.v,x:q.sx,y:q.sy,chain:e.chain||1};NB.emit("critShown",ev);if(FCT.onCrit)FCT.onCrit(ev)}}
    else q=put(e.basic?"hit":"skill",t,e.v,null,k);
    q.ab=e.ab;q.kb=kb;if(small){q.base=B.a;q.life*=B.life}q.kill=!!e.kill;
  }
}
NB.on("roomStart",()=>{strongV=0;clearTexts();for(const k in FCT.styles)glyphs(k)});
NB.on("heal",e=>{if(!nums()||e.tgt!==NB.hero||e.quiet||e.real<1)return;for(const q of live)if(q.st==="heal"&&q.t<.2){setNum(q,q.v+e.real);return}put("heal",e.tgt,e.real)});
NB.on("dodge",e=>{if(hudOn&&e.ent===NB.hero&&NB.time-perfAt>.6)say(e.ent,"Dodged","#d5ecff",.9)});
let perfAt=-9;NB.on("perfect",e=>{perfAt=NB.time;if(hudOn&&e.h===NB.hero)shout(e.h,"Perfect","#fff0b0",1.45,1)});
NB.on("strikeBack",e=>{perfAt=NB.time;if(hudOn&&e.h===NB.hero)shout(e.h,"Struck back","#ffd35c",e.deadly?2.1:1.75,1.3)});
NB.on("break",e=>{for(let i=0;i<nHit;i++)if(HIT[i].t===e.ent){HIT[i].plate=false;HIT[i].counter=true}/* the blow that breaks it is yellow and large */if(hudOn&&e.ent)shout(e.ent,"Broken","#ffd35c",e.ent.boss?2:1.75,1.5)});
/* the own healing of this fight is used up, see C.MEND */
NB.on("mendEnd",e=>{if(hudOn&&e.h===NB.hero)say(e.h,"Healing used up","#ffb49a",1.1)});
/* several foes fall in one moment: a counting word where they stood */
const fell=[];let fellT=0;
NB.on("death",e=>{const t=e.ent||e;if(!hudOn||!t||t.team!=="foe"||!t.x&&t.x!==0||NB.game.state==="clear"&&t.boss)return;if(!fell.length)fellT=.13;fell.push(t.x,t.z)});
function countFell(dt){
  if(!fell.length||(fellT-=dt)>0)return;const n=fell.length/2;let x=0,z=0;for(let i=0;i<fell.length;i+=2){x+=fell[i]/n;z+=fell[i+1]/n}fell.length=0;
  if(n<4)return;shout({x,y:0,z,h:3.4,alive:false,gone:true},n+" at once",n>=8?"#ffb02e":"#ffe27a",n>=8?2.3:1.85,1.4);NB.emit("felled",{n,x,z})}
NB.on("roomStart",()=>{fell.length=0});
NB.on("interrupt",e=>{if(hudOn&&e.ent===NB.hero&&e.ent.alive&&heroForced())say(e.ent,"Interrupted","#ff9a86",1.1)});
NB.on("cutOff",e=>{if(hudOn&&e.ent.alive)shout(e.ent,"Interrupted","#bfe6ff",e.ent.boss?1.4:1.25,.95)});
/* short calls over a foe, sent by the foe code */
NB.on("callout",e=>{if(hudOn&&e.ent&&e.ent.alive)say(e.ent,e.text,e.color||"#ffd35c",e.k||1)});
NB.on("status",e=>{const d=e.s.def;if(hudOn&&(e.tgt===NB.hero||weighty(e.tgt))&&(d.stun||d.fear||d.root||d.silence)&&e.s.id!=="broken"&&!e.tgt.light&&!(e.tgt._cc>NB.time)){e.tgt._cc=NB.time+1;say(e.tgt,d.name,e.tgt===NB.hero?"#ff9a86":"#FAE51A",.95)}});


/* Struck True: a paper talisman hangs over the hero and burns up from below while the chance lasts */
const talis={};
function talisman(p){const pad=NB.input.device==="pad",lb=NB.keyLabel?NB.keyLabel(p.slot):["","","Q","E","R"][p.slot],k=iconKey(p.ab.icon)+p.slot+U+OD+lb;if(talis.k===k)return talis.c;const s=OD*U/16,c=cv(52*s,92*s),g=c.getContext("2d"),r=NB.rng(8);g.scale(s,s);const P=sheetP(4,4,44,84,r,1.6);
  g.lineJoin="round";g.strokeStyle=css(INK,.92);g.lineWidth=3.4;g.stroke(P);g.fillStyle=PAPER;g.fill(P);g.save();g.clip(P);for(let i=0;i<22;i++)brush(g,r,r()*52,r()*92,r()*52,r()*92,2+r()*6,r()<.5?"#f8f1e0":PAPER2,.22);g.restore();g.strokeStyle=css(INK2,.8);g.lineWidth=1.1;g.stroke(sheetP(8,8,36,76,r,1.2));
  g.drawImage(tile(p.ab.icon,Math.round(36*s),"bronze"),8,12,36,36);g.textAlign="center";g.textBaseline="middle";g.fillStyle=g.strokeStyle="#1b1613";
  if(p.slot===1&&!pad){g.lineWidth=2;g.stroke(P2("M22 52C28 52 29.5 56.5 29.5 62C29.5 69 26.5 73 22 73C17.5 73 14.5 69 14.5 62C14.5 56.5 16 52 22 52Z"));g.fill(P2("M22 52C28 52 29.5 56.5 29.5 62H22Z"));g.stroke(P2("M14.5 62H29.5"))}else{g.font="bold "+(lb.length>1?15:22)+"px "+SERIF;g.fillText(lb,22,63)}
  sealMark(g,31,66,12,5);talis.k=k;return talis.c=c}
/* in close combat the talisman steps to the side away from the target, so it never sits on the damage numbers */
function awaySide(){const h=NB.hero,e=NB.lock;if(!h||!h.proc||!e||!e.alive)return 0;const d=e.x-h.x;if(Math.abs(d)>.3||!signSide.d)signSide.d=d>=0?-1:1;return -signSide.d}
function signSide(q,u){const e=NB.lock,S=signSide;let to=0,ty=0;if(e&&e.alive){const t=NB.project(e.x,(e.y||0)+(e.h||1.8),e.z),dx=t.x-q.x,dy=t.y-q.y;awaySide();if(Math.abs(dx)<230*u&&dy<130*u&&dy>-430*u){to=S.d*Math.max(0,150*u-Math.max(0,-S.d*dx)*.45),ty=dy<0?Math.max(0,1-Math.abs(dx)/(110*u))*125*u:0}}
  const n=NB.time;const k=n-(S.t??-9)>.3?1:Math.min(1,(n-S.t)*9);S.x=(S.x||0)+(to-(S.x||0))*k;S.y=(S.y||0)+(ty-(S.y||0))*k;S.t=n;return S.x}
function procSign(h){const p=h.proc;if(!p)return;const q=NB.project(h.x,(h.y||0)+(h.h||1.9)+.35,h.z),u=U/16,age=p.dur-p.t,k=age<.14?lerp(1.7,.8,Math.pow(age/.14,.6)):age<.7?.8:Math.max(.58,.8-(age-.7)*.9),c=schoolC(NB.ownSchool(p.ab.school)),w=52*u,h2=92*u,x=q.x+signSide(q,u),y=q.y+signSide.y-h2*.5*k-14*u+Math.sin(NB.time*2.4)*2.5*u,f=cl(p.t/p.dur,0,1),img=talisman(p);
  og.save();og.globalCompositeOperation="lighter";const R=66*u*k,gl=og.createRadialGradient(x,y,0,x,y,R);gl.addColorStop(0,css(c,.55+.12*Math.sin(NB.time*8)));gl.addColorStop(1,css(c,0));og.fillStyle=gl;og.fillRect(x-R,y-R,R*2,R*2);og.restore();
  og.save();og.translate(x,y-h2*.4);og.rotate(Math.sin(NB.time*3.1)*.055+(age<.3?(.3-age)*.8:0));og.scale(k,k);og.translate(0,h2*.4);const cut=h2*(.06+.9*(.34+.66*f)),b=j=>-h2/2+cut+Math.sin(j*2.1+NB.time*5)*2.2*u+Math.sin(j*5.3)*1.6*u;og.save();og.beginPath();og.moveTo(-w,-h2);og.lineTo(w,-h2);for(let j=8;j>=0;j--)og.lineTo(-w/2+w*j/8,b(j));og.closePath();og.clip();og.drawImage(img,-w/2,-h2/2,w,h2);og.restore();
  og.lineJoin="round";for(const[lw,cc]of[[5*u,css(INK,.85)],[2.4*u,CIN]]){og.strokeStyle=cc;og.lineWidth=lw;og.beginPath();for(let j=1;j<=7;j++)og[j>1?"lineTo":"moveTo"](-w/2+w*j/8,b(j));og.stroke()}for(let i=0;i<5;i++){const z=(NB.time*1.3+i*.2)%1;og.fillStyle="rgba(255,"+(200-z*120|0)+",90,"+(1-z)+")";og.beginPath();og.arc(-w*.4+w*.8*((i*.37+NB.time*.2)%1),b(4)-z*26*u,(2.2-z*1.6)*u,0,7);og.fill()}og.restore();
  /* a hero with own rules shows the name of the skill that lights up, chance shows Struck True */
  if(age<1.2){og.globalAlpha=age>.8?(1.2-age)/.4:Math.min(1,age/.08);stamp(sprite(h.def.procs?p.ab.name||"":"Struck True",18*u,"#f8f0de"),x,y-h2*.5-15*u,age<.14?lerp(1.8,1,age/.14):1);og.globalAlpha=1}}
/* the locked foe: a brush ring with four cloud hooks at its feet and a cinnabar mark above its bar */
function lockRing(){const e=NB.lock;if(!e||!e.alive)return;if(lockRing.e!==e){lockRing.e=e;lockRing.t=NB.time}const age=NB.time-lockRing.t,u=U/16,r=(e.r+.42)*(age<.22?lerp(2.2,1,Math.pow(age/.22,.5)):1),a0=NB.time*.7;og.save();og.lineCap="round";
  /* four brush strokes at the feet: thick where the brush lands, thin where it leaves, a paper line below for dark ground */
  for(const[w,c]of[[7*u,"rgba(239,230,210,.8)"],[4.2*u,CIN]])for(let i=0;i<4;i++){const b=a0+i*NB.TAU/4;og.strokeStyle=c;let x0=0,y0=0;for(let j=0;j<=9;j++){const a=b+j/9*1.2,q=NB.project(e.x+Math.sin(a)*r,.06,e.z+Math.cos(a)*r);if(j){og.lineWidth=w*(1.05-j/9*.8);og.beginPath();og.moveTo(x0,y0);og.lineTo(q.x,q.y);og.stroke()}x0=q.x;y0=q.y}}og.restore()}
function lockMark(e,x,y){const u=U/16,b=Math.sin(NB.time*5)*2.4*u,z=9*u;og.save();og.translate(x,y+b);og.lineJoin="round";og.beginPath();og.moveTo(-z*1.15,-z);og.quadraticCurveTo(0,-z*.35,z*1.15,-z);og.lineTo(0,z*.9);og.closePath();og.strokeStyle="rgba(239,230,210,.9)";og.lineWidth=5*u;og.stroke();og.strokeStyle=INK;og.lineWidth=2.6*u;og.stroke();og.fillStyle=CIN;og.fill();og.restore()}
const fillCache={};
function stripe(col){if(fillCache[col])return fillCache[col];const c=cv(1);barFill(c,96,10,col,2,9);return fillCache[col]=c}
function plateBar(x,y,w,h,p,tp,col,hot){const u=U/16,R=(d,c)=>{og.fillStyle=c;og.beginPath();og.moveTo(x-d-h*.2,y-d);og.lineTo(x+w+d,y-d*.8);og.lineTo(x+w+d+h*.3,y+h+d);og.lineTo(x-d,y+h+d*.8);og.closePath();og.fill()};R((hot?3.4:2.5)*u,hot?"#f8f0de":"rgba(239,230,210,.85)");R(1.5*u,INK);og.fillStyle="rgba(27,23,20,.92)";og.fillRect(x,y,w,h);if(tp>p){og.fillStyle="#cbbfa8";og.fillRect(x+w*p,y,w*(tp-p),h)}if(p>0){const s=stripe(col);og.drawImage(s,0,0,Math.max(1,s.width*p),s.height,x,y,w*p,h)}}
function foeBar(e,dt){
  const p=NB.project(e.x,(e.y||0)+(e.h||1.8)+.5,e.z);if(p.z>1||p.x<-60||p.x>OW+60||p.y<-20||p.y>OH+20)return;const u=U/16,hp=cl(e.hp/e.maxHp,0,1),lk=e===NB.lock;
  if(e._bp===undefined)e._bp=hp;if(e._bp>hp){e._bh=(e._bh??.3)-dt;if(e._bh<=0)e._bp=Math.max(hp,e._bp-dt*.9)}else{e._bp=hp;e._bh=.3}
  const ally=e.team==="hero";if(!(ally||lk||e.elite||e.hp<e.maxHp||e.seenT>0||e.cast))return;
  const w=(e.elite?70:ally?34:lk?58:48)*u,h=(e.elite?7.4:ally?4:lk?7.4:6)*u,x=Math.round(p.x-w/2),y=Math.round(p.y);
  plateBar(x,y,w,h,hp,e._bp,ally?PIG.verdant:"#b3402b",lk||e===NB.target);
  /* armor: a second bar in pale gold over the health. Broken: the same place runs out in white */
  let up=0;if(e.plate>0||e.brokenT>0){const pk=e.plate>0?cl(e.plate/e.plateMax,0,1):cl(e.brokenT/(C.BROKEN?C.BROKEN[0]:3.2),0,1),ph=(e.elite?6.2:5)*u;up=ph+4*u;plateBar(x,y-up,w,ph,pk,0,e.plate>0?"#e6d08c":Math.sin(NB.time*18)>-.3?"#fff8e0":"#ffcf4d",e.brokenT>0)}
  if(e.shield>0){og.fillStyle="#4b7c9c";og.fillRect(x,y,w*Math.min(1,e.shield/e.maxHp),h*.42)}
  if(e.elite)for(const s of[x-4*u,x+w+4*u])bead(og,s,y+h/2,4.4*u,RIM.oathbound);
  if(ally)return;let n=0;
  for(const s of e.statuses){if(n>=5)break;const q=15*u,sx=x+n*(q+1.5*u),sy=y-q-4*u-up;og.drawImage(tile({glyph:s.def.glyph,school:s.def.school},q*OD,s.def.harmful?"wax":"bronze"),sx,sy,q,q);if(s.stacks>1)stamp(sprite(String(s.stacks),10*u,"#fff0c8"),sx+q*.82,sy+q*.82);n++}
  if(lk)lockMark(e,p.x,y-(n?30:15)*u-up);
  const c=e.cast;if(c){const f=c.interruptible===false,k=cl(c.t/c.dur,0,1),cw=w+14*u,cx=Math.round(p.x-cw/2),cy=y+h+6*u,ch=6.5*u;plateBar(cx,cy,cw,ch,c.channel?1-k:k,0,f?"#8d8373":PIG[c.school]||PIG.ember,false);
    if(f){og.strokeStyle="rgba(20,16,20,.55)";og.lineWidth=1.4*u;og.beginPath();for(let q=cx+4*u;q<cx+cw;q+=6*u){og.moveTo(q,cy+ch);og.lineTo(q+3*u,cy)}og.stroke()}if(c.name)stamp(sprite(c.name,11*u,f?"#d9ccb0":"#f8f0de"),p.x,cy+ch+8*u)}
}
/* arrows at the edge of the view for anything that matters outside it */
function edgeHint(x,y,z,col,size,pulse,label){
  const p=NB.project(x,y,z),u=U/16,m=30*u;let px=p.x,py=p.y;if(p.z>1){px=OW-px;py=OH*2}
  if(px>4*u&&px<OW-4*u&&py>4*u&&py<OH-4*u)return;const cx=OW/2,cy=OH/2,a=Math.atan2(py-cy,px-cx),k=Math.min((OW/2-m)/Math.abs(Math.cos(a)||.001),(OH/2-m)/Math.abs(Math.sin(a)||.001));let ex=cx+Math.cos(a)*k,ey=cy+Math.sin(a)*k;
  if(ey>OH-12*U&&Math.abs(ex-cx)<21.5*U)ey=OH-12.4*U;if(curB?ey<8*U&&Math.abs(ex-cx)<19.5*U:curT&&ey<6.6*U&&Math.abs(ex-cx)<14*U)ey=(curB?8.4:6.8)*U;const s=size*u*(1+(pulse?.22*Math.sin(NB.time*11):0));
  og.save();og.translate(ex,ey);og.rotate(a);og.beginPath();og.moveTo(s,0);og.quadraticCurveTo(-s*.1,-s*.25,-s*.6,-s*.85);og.quadraticCurveTo(-s*.2,0,-s*.6,s*.85);og.quadraticCurveTo(-s*.1,s*.25,s,0);og.closePath();og.lineJoin="round";og.strokeStyle="rgba(239,230,210,.9)";og.lineWidth=5.4*u;og.stroke();og.strokeStyle=INK;og.lineWidth=2.4*u;og.stroke();og.fillStyle=col;og.fill();og.restore();
  if(label){const t=sprite(label,13*u,"#f8f0de");stamp(t,cl(ex-Math.cos(a)*20*u,t.w/2+8*u,OW-t.w/2-8*u),cl(ey-Math.sin(a)*27*u,16*u,OH-16*u))}
}
let ovClean=true;
function overlay(dt){
  const h=NB.hero;if(!hudOn||!h){if(!ovClean){og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,ov.width,ov.height);ovClean=true;clearTexts()}return}
  ovClean=false;og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,ov.width,ov.height);og.setTransform(OD,0,0,OD,0,0);if(hvGo())heroMark(h);const G=NB.game;if(G.paused)dt=0;
  lockRing();countFell(dt);nearMarks(h,dt);
  for(const e of NB.ents){if(!e.alive||e===h||e.team==="none")continue;
    if(e.team==="foe"){if(e.untargetable||e.light&&e!==NB.lock)continue;if(!e.boss)foeBar(e,dt);if(e.boss||e.elite||!NB.run.state||!NB.run.state.heaven){const dead=(e.boss||e.elite)&&C.teles.some(q=>q.deadly&&q.src===e);edgeHint(e.x,1,e.z,dead?"#f0142a":e.cast?"#d9552f":e.boss?"#c08a1e":CIN,dead?24:e.boss?17:e.elite?14:11,dead||!!e.cast)}}else if(e.minion&&!e.untargetable&&e.maxHp<9000)foeBar(e,dt)}
  if(G.state==="clear"){const o=G.getOrb&&G.getOrb();if(o)edgeHint(o.x,1,o.z,"#c79a3a",15,true,"Reward");drawSigns(dt)}
  if(h.alive)procSign(h);deadlySigns();
  for(const t of live)if(t.word||!t.crit)drawText(t);for(const t of live)if(!t.word&&t.crit)drawText(t);
}
/* drawn right after the scene, so bars sit exactly on the camera of that frame */
const draw0=NB.render.draw;NB.render.draw=function(){const r=draw0.apply(NB.render,arguments);try{overlay(NB.realDt||.016)}catch(x){NB.fail(x,"ui overlay")}return r};

/* ================================================================ signs of the exits and of the visitors
   Flat seals, one fixed picture and one fixed colour for each answer. Square: what waits. Round: what you get, or who comes.
   NB.signs.icon(id,px) canvas, NB.signs.url(id), NB.signs.list for the help page */
const CREAM="#fbf1d8";
const sgFill=(g,p,c=CREAM)=>{g.fillStyle=c;g.fill(typeof p==="string"?P2(p):p)},sgCut=(g,p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap="round";g.stroke(typeof p==="string"?P2(p):p)};
const SIGN={
 fight:{row:"wait",c:"#41566b",title:"Fight",text:"Several waves of foes.",f(g,c){for(const d of[40,-40]){const p=new Path2D();for(const q of["M64 2L74 18L72 80L56 80L54 18Z","M42 79L86 79L86 91L42 91Z","M59 90L69 90L69 112L59 112Z"])p.addPath(rot(P2(q),d));p.addPath(rot(circ(64,116,8),d));sgCut(g,p,10,c);sgFill(g,p);sgCut(g,rot(P2("M64 20L64 74"),d),3,c)}}},
 hard:{row:"wait",c:"#6a3d86",title:"Hard fight",text:"An elite foe is among them. The reward is better.",f(g,c){for(const q of["M40 46C20 42 8 26 8 4C20 20 34 24 54 30Z","M88 46C108 42 120 26 120 4C108 20 94 24 74 30Z"])sgFill(g,q,"#ffd66a");sgFill(g,"M64 28C90 28 102 44 102 64C102 78 95 86 88 91L88 108C88 113 84 116 79 116L49 116C44 116 40 113 40 108L40 91C33 86 26 78 26 64C26 44 38 28 64 28Z");sgFill(g,circ(48,66,11),c);sgFill(g,circ(80,66,11),c);sgFill(g,"M64 78L71 91L57 91Z",c);sgCut(g,"M54 101L54 114M64 101L64 114M74 101L74 114",4.5,c)}},
 king:{row:"wait",c:"#a3281c",title:"King",text:"The demon king of this land.",f(g,c){sgFill(g,"M20 92L8 36L38 60L64 14L90 60L120 36L108 92Z","#ffd66a");for(const[x,y]of[[8,34],[64,13],[120,34]])sgFill(g,circ(x,y,8.5),"#ffd66a");sgFill(g,"M20 98L108 98L108 113L20 113Z","#ffd66a");for(const x of[40,64,88])sgFill(g,circ(x,80,6),c)}},
 blessing:{row:"get",c:"#b84a7c",title:"New blessing",text:"One of three gifts from the god on the sign.",f(g,c){for(const d of[-66,66,-35,35,0]){const p=rot(P2("M64 14C82 38 86 66 64 100C42 66 46 38 64 14Z"),d,64,98);sgCut(g,p,7,c);sgFill(g,p)}sgCut(g,"M28 112Q64 124 100 112",7,CREAM)}},
 upgrade:{row:"get",c:"#b5611c",title:"Upgrade",text:"A blessing you already have becomes stronger.",f(g,c){sgFill(g,"M10 54L90 54C102 54 112 55 120 60C110 75 94 79 82 81L80 91L96 103L96 115L34 115L34 103L50 91L48 81C32 79 14 72 10 54Z");sgFill(g,"M66 2L90 26L75 26L75 45L57 45L57 26L42 26Z","#ffd66a")}},
 gear:{row:"get",c:"#3d6c9c",title:"Gear",text:"A weapon, a robe or a charm.",f(g,c){sgFill(g,"M44 12L64 26L84 12L122 42L108 66L94 57L100 116L28 116L34 57L20 66L6 42Z");sgCut(g,"M44 12L66 58L84 12M66 58L66 114",5.5,c);sgCut(g,"M36 76L93 76",8,c)}},
 silver:{row:"get",c:"#66707b",title:"Silver",text:"To spend at the turtle's shop.",f(g,c){sgFill(g,circ(64,64,53),"#eef1f2");sgCut(g,circ(64,64,43),4.5,c);sgFill(g,"M47 47L81 47L81 81L47 81Z",c);sgCut(g,"M64 28L64 37M64 91L64 100M28 64L37 64M91 64L100 64",6,c)}},
 health:{row:"get",c:"#2f8a5a",title:"Health",text:"More health for the whole journey, or armour.",f(g,c){sgFill(g,"M64 116C18 84 6 60 10 40C15 16 46 10 64 36C82 10 113 16 118 40C122 60 110 84 64 116Z");sgCut(g,"M64 46L64 86M44 66L84 66",11,c)}},
 food:{row:"get",c:"#8a5a30",title:"Ingredients",text:"For a dish at the camp kitchen.",f(g,c){sgFill(g,"M8 66C8 30 36 10 64 10C92 10 120 30 120 66C104 77 24 77 8 66Z");sgFill(g,"M48 80L80 80C80 96 84 108 91 118L37 118C44 108 48 96 48 80Z");for(const[x,y,q]of[[42,46,9],[76,34,8],[92,56,7],[62,60,6]])sgFill(g,circ(x,y,q),c)}},
 hero:{row:"get",c:"#1f7c7c",title:"Hero blessing",text:"A blessing only your hero can have.",f(g){const h=NB.hero&&NB.hero.cls||NB.save.lastClass;g.save();g.clip(circ(64,64,56));try{g.drawImage(NB.icons.portrait(h),2,2,124,124)}catch(x){}g.restore();sgCut(g,circ(64,64,55),6,CREAM)}},
 end:{row:"get",c:"#a87a22",title:"The last gate",text:"Behind the last king: trial eighty-one.",f(g,c){sgFill(g,"M4 30C30 30 44 20 64 8C84 20 98 30 124 30L116 44L12 44Z");sgFill(g,"M16 54L112 54L112 66L16 66Z");for(const x of[24,90])sgFill(g,"M"+x+" 66L"+(x+14)+" 66L"+(x+14)+" 118L"+x+" 118Z");sgFill(g,circ(64,96,17),"#ffd66a")}},
 shop:{row:"guest",c:"#2f6d63",title:"Shop",text:"The turtle comes after the fight. Spend your silver.",f(g,c){sgFill(g,"M14 84C14 44 38 22 62 22C86 22 106 46 106 84Z");sgFill(g,circ(112,70,13));sgFill(g,"M20 88L42 88L38 106L22 106ZM78 88L100 88L98 106L82 106Z");sgCut(g,"M44 82L36 56L62 38L86 56L78 82M62 38L62 24M36 56L20 58M86 56L102 60",5,c)}},
 kitchen:{row:"guest",c:"#a5522a",title:"Kitchen",text:"The pot comes after the fight. Cook a dish and heal.",f(g,c){sgFill(g,"M20 62L108 62C110 96 94 116 64 116C34 116 18 96 20 62Z");sgFill(g,"M8 48L120 48L120 60L8 60Z");sgCut(g,"M42 38q-10 -10 0 -18t0 -14M64 38q-10 -10 0 -18t0 -14M86 38q-10 -10 0 -18t0 -14",6,CREAM)}},
 story:{row:"guest",c:"#5d6a2c",title:"Story",text:"Somebody with a story comes after the fight. You choose what to do.",f(g,c){sgFill(g,"M30 24L98 24L98 104L30 104Z");for(const y of[10,100])sgFill(g,"M16 "+y+"L112 "+y+"L112 "+(y+17)+"L16 "+(y+17)+"Z");sgCut(g,"M44 42L84 42M44 58L84 58M44 74L70 74",6,c)}}
};
const sgCache={},sgUrls={};
function signIcon(id,px=64){
  const S=SIGN[id]||SIGN.fight;px=Math.max(8,Math.round(px));const k=id+"|"+px+(id==="hero"?NB.hero&&NB.hero.cls||NB.save.lastClass:"");if(sgCache[k])return sgCache[k];
  const c=cv(px),g=c.getContext("2d"),z=px/64;g.scale(z,z);const sq=S.row==="wait",p=new Path2D();if(sq)p.roundRect(2.5,2.5,59,59,9);else p.ellipse(32,32,29.5,29.5,0,0,7);
  g.fillStyle=S.c;g.fill(p);const L=g.createLinearGradient(0,0,0,64);L.addColorStop(0,"rgba(255,255,255,.20)");L.addColorStop(.5,"rgba(255,255,255,0)");L.addColorStop(1,"rgba(0,0,0,.24)");g.fillStyle=L;g.fill(p);g.strokeStyle=INK;g.lineWidth=3;g.stroke(p);
  g.save();g.translate(32,32);const q=(sq?46:id==="hero"?58:38)/128;g.scale(q,q);g.translate(-64,-64);S.f(g,S.c);g.restore();return sgCache[k]=c;
}
NB.signs={icon:signIcon,url:id=>sgUrls[id]||(sgUrls[id]=signIcon(id,96).toDataURL()),list:Object.keys(SIGN).map(id=>({id,row:SIGN[id].row,color:SIGN[id].c,title:SIGN[id].title,text:SIGN[id].text}))};

/* ---- the boards. All of one size: what waits on the coloured band, what you get on the paper below, who comes in the small row at the foot */
const BW=214,BR=47,BG=27,sgBoards=new Map();
const sgText=(g,t,x,y,px,max,col,b="bold ")=>{t=NB.t?NB.t(t):t;g.font=b+px+"px "+SERIF;const w=g.measureText(t).width;if(w>max){px=Math.max(px*.62,px*max/w);g.font=b+px+"px "+SERIF}g.fillStyle=col;g.textBaseline="middle";g.textAlign="left";g.fillText(t,x,y,max)};
function sgBoard(s){
  const u=U/16,G=s.guests||[],k=[s.wait.icon,s.wait.line,s.get.icon,s.get.line,G.map(x=>x.icon).join(),NB.lang,u,OD,NB.hero&&NB.hero.cls].join("|");let q=sgBoards.get(k);if(q)return q;if(sgBoards.size>24)sgBoards.clear();
  const h=BR*2+(G.length?BG:0),m=5,c=cv((BW+m*2)*u*OD,(h+m*2)*u*OD),g=c.getContext("2d");g.scale(u*OD,u*OD);g.translate(m,m);const col=(SIGN[s.wait.icon]||SIGN.fight).c;
  const box=new Path2D();box.roundRect(0,0,BW,h,6);g.save();g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=9*u*OD;g.shadowOffsetY=2*u*OD;g.fillStyle=PAPER;g.fill(box);g.restore();
  g.save();g.clip(box);g.fillStyle=paperFill(g,1,hash(k));g.fillRect(0,0,BW,h);g.fillStyle=col;g.fillRect(0,0,BW,BR);const L=g.createLinearGradient(0,0,0,BR);L.addColorStop(0,"rgba(255,255,255,.16)");L.addColorStop(1,"rgba(0,0,0,.18)");g.fillStyle=L;g.fillRect(0,0,BW,BR);
  if(G.length){g.fillStyle="rgba(120,96,60,.20)";g.fillRect(0,BR*2,BW,BG)}g.fillStyle=INK;g.fillRect(0,BR-.8,BW,1.8);if(G.length){g.fillStyle="rgba(20,17,15,.45)";g.fillRect(0,BR*2-.5,BW,1)}g.restore();g.lineWidth=2.6;g.strokeStyle=INK;g.stroke(box);
  const row=(a,y,t,l)=>{const px=38;g.drawImage(signIcon(a.icon,px*2*u*OD),6,y+(BR-px)/2,px,px);const two=!!a.line;sgText(g,a.title,51,y+(two?16.5:BR/2+1),18.5,BW-59,t);if(two)sgText(g,a.line,51,y+34,13.5,BW-59,l)};
  row(s.wait,0,"#fff6e0","#f3e4c2");row(s.get,BR,INK,"#4a423a");
  if(G.length){const w=(BW-10)/G.length;G.forEach((a,i)=>{const x=7+i*w;g.drawImage(signIcon(a.icon,42*u*OD),x,BR*2+3,21,21);sgText(g,a.title,x+26,BR*2+BG/2+.5,13.5,w-30,INK)})}
  q={c,w:BW*u,h:h*u,m:m*u};sgBoards.set(k,q);return q;
}
/* the plate of a visitor: his picture and what he brings */
function sgPlate(v){
  const u=U/16,k="v|"+[v.icon,v.title,NB.lang,u,OD].join("|");let q=sgBoards.get(k);if(q)return q;const S=SIGN[v.icon]||SIGN.story,t=NB.t?NB.t(v.title):v.title,G0=msG;G0.font="bold 16px "+SERIF;const w=Math.min(250,G0.measureText(t).width+48),h=36,m=5,c=cv((w+m*2)*u*OD,(h+m*2)*u*OD),g=c.getContext("2d");g.scale(u*OD,u*OD);g.translate(m,m);
  const box=new Path2D();box.roundRect(0,0,w,h,18);g.save();g.shadowColor="rgba(0,0,0,.5)";g.shadowBlur=8*u*OD;g.fillStyle=PAPER;g.fill(box);g.restore();g.save();g.clip(box);g.fillStyle=paperFill(g,1,hash(k));g.fillRect(0,0,w,h);g.restore();g.lineWidth=2.4;g.strokeStyle=S.c;g.stroke(box);g.drawImage(signIcon(v.icon,64*u*OD),3,2,32,32);sgText(g,v.title,40,h/2+1,16,w-50,INK);
  q={c,w:w*u,h:h*u,m:m*u,p:1};sgBoards.set(k,q);return q;
}
const sgEye={t:0,w:0,h:0,r:9999,b:0};
function drawSigns(dt){
  const G=NB.game,h=NB.hero,D=G.doors||[],V=G.guests||[];if(!D.length)return;const u=U/16,L=[];
  /* the card with the name of the place and the row of blessings stay readable */
  if((sgEye.t-=dt)<0){sgEye.t=.5;const r=reg.getBoundingClientRect();sgEye.w=r.right+8*u;sgEye.h=r.bottom+8*u;const f=boonE.firstChild;if(f){sgEye.r=f.getBoundingClientRect().left-8*u;sgEye.b=boonE.getBoundingClientRect().bottom+8*u}else{sgEye.r=9999;sgEye.b=0}}
  /* the notes about what was just gained at the right edge: boards stay left of them */
  let nl=0,nt=0,nb=0;for(const e of toastE.children){const r=e.getBoundingClientRect();if(!r.width)continue;if(!nb){nl=r.left;nt=r.top;nb=r.bottom}else{nl=Math.min(nl,r.left);nt=Math.min(nt,r.top);nb=Math.max(nb,r.bottom)}}
  let best=null,bd=4.6;for(const d of D){const q=Math.hypot(d.x-h.x,d.z-h.z);if(q<bd){bd=q;best=d}}
  const add=(o,q,x,y,z,base)=>{const p=NB.project(x,y,z);let px=p.x,py=p.y;if(p.z>1){px=OW-px;py=-OH*.3}const S=o._sg||(o._sg={k:0,x:null,y:0});S.k=Math.min(1,S.k+dt/.22);L.push({o,q,S,ax:px,ay:py,x:px-q.w/2,y:py-base,w:q.w,h:q.h})};
  for(const d of D)if(d.node&&d.node.sign){const a=d.ang||0;add(d,sgBoard(d.node.sign),d.x-Math.sin(a)*1.5,3.5,d.z-Math.cos(a)*1.5,(BR*2+16)*u)}
  for(const v of V)if(!v.done)add(v,sgPlate(v),v.x,v.h,v.bz,42*u);
  const clampTo=b=>{const x0=8*u,x1=OW-8*u-b.w,y1=OH-13.2*U-b.h;b.x=cl(b.x,x0,Math.max(x0,x1));b.y=cl(b.y,17*u,y1);if(b.x<sgEye.w&&b.y<sgEye.h){if(sgEye.w-b.x<sgEye.h-b.y||b.ay<0&&b.ax>sgEye.w*.45)b.x=sgEye.w;else b.y=sgEye.h}
    if(b.x+b.w>sgEye.r&&b.y<sgEye.b){if(b.x+b.w-sgEye.r<sgEye.b-b.y||b.ay<0&&b.ax<OW+60*u)b.x=sgEye.r-b.w;else b.y=sgEye.b}
    if(nb&&b.x+b.w>nl-8*u&&b.y<nb+8*u&&b.y+b.h>nt-8*u)b.x=nl-10*u-b.w};
  for(const b of L)clampTo(b);
  /* boards never cover each other: the smaller way apart */
  for(let n=0;n<6;n++){let hit=false;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],gx=8*u,ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)+gx,oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)+gx;if(ox<=gx*.1||oy<=gx*.1)continue;hit=true;
      if(b.q.p&&!a.q.p){const y=a.y-b.h-gx,up=b.ay<a.y+a.h/2&&y>17*u&&!(b.x<sgEye.w&&y<sgEye.h)&&!(b.x+b.w>sgEye.r&&y<sgEye.b);b.y=up?y:a.y+a.h+gx;continue}
      const l=a.ax<b.ax||a.ax===b.ax&&i<j;if(!a.q.p&&Math.abs(a.y-b.y)<50*u||ox<oy*2.2){a.x+=(l?-1:1)*ox/2;b.x+=(l?1:-1)*ox/2}else{const t=a.ay<b.ay;a.y+=(t?-1:1)*oy/2;b.y+=(t?1:-1)*oy/2}}
    for(const b of L)clampTo(b);if(!hit)break}
  for(const b of L){const S=b.S;if(S.x===null){S.x=b.x;S.y=b.y}else{const k=1-Math.exp(-dt*16);S.x+=(b.x-S.x)*k;S.y+=(b.y-S.y)*k}
    const cx=S.x+b.w/2,cy=S.y+b.h/2,on=b.o===best,z=(on?1.1:1)*(S.k<1?.6+.4*Math.pow(S.k,.5):1);og.globalAlpha=S.k;
    /* a point towards the door, wherever it is */
    const dx=b.ax-cx,dy=b.ay-cy,out=Math.abs(dx)>b.w/2+4*u||Math.abs(dy)>b.h/2+4*u;
    if(out){const t=Math.min((b.w/2+1*u)/Math.abs(dx||.001),(b.h/2+1*u)/Math.abs(dy||.001)),tx=cx+dx*t*z,ty=cy+dy*t*z,a=Math.atan2(dy,dx),s=(b.q.p?9:13)*u*(1+.10*Math.sin(NB.time*5));og.save();og.translate(tx,ty);og.rotate(a);og.beginPath();og.moveTo(s,0);og.lineTo(-s*.35,-s*.95);og.lineTo(-s*.35,s*.95);og.closePath();og.lineJoin="round";og.fillStyle=b.q.p?PAPER:CREAM;og.strokeStyle=INK;og.lineWidth=3.4*u;og.stroke();og.fill();og.restore()}
    const q=b.q,w=(q.w+q.m*2)*z,hh=(q.h+q.m*2)*z;og.drawImage(q.c,cx-w/2,cy-hh/2,w,hh);
    if(on){og.strokeStyle="#ffe08a";og.lineWidth=3*u;og.beginPath();og.roundRect(cx-q.w*z/2-3*u,cy-q.h*z/2-3*u,q.w*z+6*u,q.h*z+6*u,8*u);og.stroke()}og.globalAlpha=1}
}
/* ================================================================ screens */
/* fallback for the ink helpers of 1-paint.js and 5-hud.js; local ones win as soon as they exist */
if(typeof rarC!=="function")window.rarC=r=>NB.RARITY[r].c;if(typeof schoolT!=="function")window.schoolT=k=>schoolC(k);
{const e=document.createElement("style");e.textContent=/*GCSS*/".s-over .srcs{width:25em;margin:.7em auto .2em}.s-over .src{opacity:0;transform:translateX(-.6em);transition:opacity .16s,transform .16s}.s-over .src.in{opacity:1;transform:none}.s-over .src small{color:var(--dim);margin-left:.45em}.gtot{display:flex;align-items:center;justify-content:center;gap:.5em;margin:.1em 0 .5em}.gtot .count{line-height:1.05}.gtot .coin{width:2.3em;height:2.3em;margin:0;vertical-align:0}.gtot small{color:var(--dim);font-size:.95em;align-self:flex-end;margin-bottom:.7em}.gnote{font-size:1.05em;margin:.1em 0 0}.s-over .pg{margin:.5em 0 0;gap:.2em}.s-over .pg .tile{width:2.1em;height:2.1em}.cards.four{gap:1.7em}.cards.four .card{width:14.6em}.gtabs{display:flex;justify-content:center;gap:.6em;margin:0 0 .8em}.gtabs .sg{cursor:pointer;padding:.2em .9em;border-bottom:.16em solid transparent;color:var(--dim);font-weight:700}.gtabs .sg.on{color:var(--ink);border-color:var(--cin)}.glev{position:absolute;left:19em;right:27.5em;bottom:10.6em}.glev .trn{background:var(--strip);width:max-content;max-width:100%;margin:.15em auto 0;padding:.1em .8em;border-radius:.2em}.glev .trial{cursor:pointer;background:var(--strip);width:max-content;margin:0 auto;padding:.25em .9em;border-radius:.2em}.gstr{position:absolute;left:.9em;top:7.4em;width:max-content;max-width:21em;padding:.4em .9em .5em .7em;text-align:left;pointer-events:none;font-size:.86em;animation:gstr 3.2s both}.gstr .gh{font-weight:700;color:var(--red);font-size:1em}.gstr p{display:flex;align-items:center;gap:.5em;margin:.12em 0 0;line-height:1.15}.gstr .tile{width:1.45em;height:1.45em}.gstr.off{animation:none;opacity:0;transform:translateX(-1em);transition:opacity .2s,transform .2s}@keyframes gstr{0%{opacity:0;transform:translateX(-1.2em)}8%{opacity:1;transform:none}88%{opacity:1}100%{opacity:0}}.gcut{position:absolute;left:29em;right:10.5em;bottom:1.5em;font-size:.95em;line-height:1.3;color:var(--red)}.gcut~.mov{bottom:4.6em}.gask{font-size:.86em;color:var(--dim);text-align:center;margin-top:.3em}#ui.pad .ko,#ui:not(.pad) .kp{display:none!important}#ui.pad .card>.key,#ui.pad .ware>.key,#ui.pad .dish>.key,#ui.pad .vc>.key{display:none}.hint .pm{margin:0 .1em 0 .5em}.scrl{overflow-y:auto;scrollbar-width:thin;scrollbar-color:#8c7f6c transparent}.s-pause .pmid.scrl{max-height:39em;padding:.45em .5em .3em;margin:-.45em -.5em -.3em}.pbl.did{gap:.22em 1em}.pbl.did b{font-weight:600}.pbl.did i{font-size:.92em;white-space:nowrap}.pbl.did i+i{margin-left:.5em}.pbl.best{justify-content:center;margin:.55em 0 .1em;gap:.1em .8em;font-size:.82em}.pbl.best em{font-style:normal;color:var(--dim)}.gask.lost{color:var(--red);font-size:.95em;margin:0 0 .6em}.s-howto .how{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.htabs{display:flex;gap:.6em;margin:.1em 0 .7em}.htabs .sg.on{color:#fff6e6}svg.pad{display:block;width:100%;max-width:29em;margin:1.2em auto 0;overflow:visible}.hk.hp{margin:.26em 0}.hk.hp .kc{min-width:9.6em;text-align:left;text-align:center;white-space:nowrap}.hk.hp .kc .pm{margin:0 .06em}.hk.hp .kc .pm{font-size:1.6em}"/*GCSS end*/;document.head.append(e)}
const stack=[],soon=[];
const later=f=>soon.push(f),timed=[],delay=(s,f)=>timed.push({s,f});      /* a key that closes a screen must not reach the game in the same press */
function open(name,o={}){const e=el("screen s-"+name,scr);e._o=o;e._f=-1;stack.push(e);hideTip();const dm=name!=="title"&&name!=="select";cls(hud,"dim",dm);cls(ov,"dim",dm&&name!=="dialog");return e}
function close(e){const i=stack.indexOf(e);if(i<0)return;stack.splice(i,1);e.classList.add("out");hideTip();if(!stack.length){cls(hud,"dim",false);cls(ov,"dim",false)};setTimeout(()=>{unskin(e);e.remove()},200)}
const top=()=>stack[stack.length-1];
function nav(e,html,fn,c="btn"){const b=el(c,e,html);b.dataset.nav=1;b._fn=fn;b.addEventListener("mouseenter",()=>{const s=top();if(s)focus(s,items2(s).indexOf(b),true)});b.addEventListener("click",()=>{if(b.classList.contains("off")){sfx("warn");return}sfx("uiClick");b._fn(b)});return b}
const BTN={n:9,t:3.4,studs:0,tone:"#241616"},BTNP={n:9,t:3.6,rim:"brass",studs:1,cs:1.05,line:0,tone:"#8a211c",edge:"#d9a040"};
/* a key and its button on the controller; css shows the one of the device in use */
const PADKEY={Esc:"B",Enter:"A",Space:"A",Q:"LB",E:"RB"},kc2=(k,p)=>'<span class="kc ko">'+k+'</span><span class="kc kp">'+padMark(p||PADKEY[k]||k)+"</span>",slotKey=i=>'<span class="ko">'+(i<2?MOUSE(i):esc(NB.KEYLABEL[i]))+'</span><span class="kp">'+padMark(NB.keyLabel(i,"pad"))+"</span>";
const btn=(e,label,fn,o={})=>{const b=nav(e,'<span class="lb">'+esc(label)+"</span>"+(o.key?kc2(o.key,o.pad):""),fn,"btn"+(o.primary?" primary":"")+(o.cls?" "+o.cls:""));return skin(b,o.primary?BTNP:BTN)};
const items2=s=>[...s.querySelectorAll("[data-nav]")].filter(b=>b.offsetParent!==null);
function focus(s,i,quiet){const l=items2(s);if(!l.length)return;i=(i+l.length)%l.length;if(s._pe&&s._pe!==l[i]){s._pe.classList.remove("foc");s._pe=null}if(s._fe===l[i])return;if(s._fe)s._fe.classList.remove("foc");s._fe=l[i];s._fe.classList.add("foc");if(!quiet||s._f>=0)sfx("uiHover");s._f=i;if(s._o.onFocus)s._o.onFocus(l[i])}
NB.on("key",k=>{
  const s=top();if(!s)return;const o=s._o;if(o.key&&o.key(k))return;
  if(k==="Escape"){if(o.esc){sfx("uiClose");later(o.esc)}return}
  if(k==="Enter"||k==="NumpadEnter"){const b=s._fe||s.querySelector(".primary");if(b)later(()=>b.isConnected&&b.click());return}
  const d=/ArrowDown|ArrowRight|KeyS$|KeyD$/.test(k)?1:/ArrowUp|ArrowLeft|KeyW$|KeyA$/.test(k)?-1:0;if(d)focus(s,s._f<0?(d>0?0:-1):s._f+d);
});
/* ---- the controller in menus. The focus goes to the next thing in that direction on the paper. Besides buttons and cards it reaches everything
   with data-pad: _lr(-1 or 1) answers left and right, _a() answers A, _tip shows its note ---- */
const ARROW={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"};
const padItems=s=>[...s.querySelectorAll("[data-nav],[data-pad]")].filter(b=>b.offsetParent!==null);
const padFirst=s=>s._o.first&&s.querySelector(s._o.first)||padItems(s)[0];
const padNow=s=>{const l=padItems(s);return s._pe&&l.includes(s._pe)?s._pe:s._fe&&l.includes(s._fe)?s._fe:null};
function padTo(s,b,quiet){
  if(!b)return;if(s._pe&&s._pe!==b)s._pe.classList.remove("foc");s._pe=null;
  if(b.dataset.nav)focus(s,items2(s).indexOf(b),quiet);else{if(s._fe){s._fe.classList.remove("foc");s._fe=null}b.classList.add("foc");if(!quiet)sfx("uiHover")}
  s._pe=b;const p=b.closest(".scrl");if(p){const r=b.getBoundingClientRect(),q=p.getBoundingClientRect(),m=U*.6;if(r.top<q.top+m)p.scrollTop-=q.top+m-r.top;else if(r.bottom>q.bottom-m)p.scrollTop+=r.bottom-q.bottom+m}
  if(b._tip)showTip(b._tip(),b.getBoundingClientRect());else hideTip();
}
function padMove(s,k,rep){
  const c=padNow(s);if(!c){padTo(s,padFirst(s));return}if(c._lr&&(k==="left"||k==="right")){c._lr(k==="left"?-1:1);return}
  const v=k==="up"||k==="down",g=k==="down"||k==="right"?1:-1,A=c.getBoundingClientRect(),l=padItems(s).filter(e=>e!==c).map(e=>{const q=e.getBoundingClientRect(),y=(q.top+q.bottom-A.top-A.bottom)/2,x=(q.left+q.right-A.left-A.right)/2;return{e,d:g*(v?y:x),off:Math.abs(v?x:y),gap:Math.max(0,v?Math.max(q.left-A.right,A.left-q.right):Math.max(q.top-A.bottom,A.top-q.bottom))}});
  const near=(f,w)=>l.filter(f).sort((a,b)=>w(a)-w(b))[0],score=q=>q.d+q.gap*4+q.off*.35;
  const b=near(q=>q.d>6&&q.gap<=0,score)||near(q=>q.d>6&&q.gap<U*(v?60:14),score)||(!rep&&v?near(q=>q.d<-6&&q.gap<=0,q=>q.d+q.off*.35):null);if(b)padTo(s,b.e);
}
NB.on("pad",p=>{
  const s=top();if(!s)return;const o=s._o,k=p.k;if(o.pad&&o.pad(k,p.rep))return;
  if(k in ARROW){if(o.key&&o.key(ARROW[k]))return;padMove(s,k,p.rep);return}
  if(k==="lb"||k==="rb"){if(o.tab)o.tab(k==="lb"?-1:1);return}
  if((s._pa||0)<.35&&!s.classList.contains("s-title"))return;      /* a button still beating from the fight must not choose anything */
  if(k==="b"){NB.emit("key","Escape");return}
  if(k==="start"){const q=s.querySelector(".primary");if(q)later(()=>q.isConnected&&q.click());return}
  if(k==="a"){const c=padNow(s);if(!c)NB.emit("key","Enter");else if(c.dataset.nav)later(()=>c.isConnected&&c.click());else if(c._a)c._a()}
});
NB.on("device",d=>{for(const s of stack){s._pi=0;if(d!=="pad"&&s._pe){if(!s._pe.dataset.nav)s._pe.classList.remove("foc");s._pe=null;hideTip()}}});
/* tooltips inside screens: any element with a _tip function */
scr.addEventListener("mouseover",e=>{let t=e.target;while(t&&t!==scr&&!t._tip)t=t.parentElement;if(t&&t._tip)showTip(t._tip(),t.getBoundingClientRect());else hideTip()});
scr.addEventListener("mouseleave",hideTip);
const painted=(par,c,w,f)=>{const e=el(c,par,undefined,"canvas");e._paint=()=>{const px=Math.round(w*U*DPR());f(e,px)};e._paint();return e};
const goBack=(e,cb)=>()=>{close(e);cb&&cb()};

/* ---- title ---- */
let logoC=null,tUpd=null;const logo=()=>logoC||(logoC=paintLogo(1280));
const growth=()=>NB.save.growth||{};
function title(){
  const e=open("title"),L=el("tl",e);const c=el("logo",L,undefined,"canvas");e._logo=()=>{const q=logo();c.width=q.width;c.height=q.height;c.getContext("2d").drawImage(q,0,0)};e._logo();e._o.again=()=>title();const m=el("menu",L);
  btn(m,"Set out",()=>NB.game.toSelect(),{primary:1});const bb=btn(m,"Build",()=>build({cb:upd})),bf=el("nfree",bb),gb=btn(m,"Goals",()=>goals(upd)),gf=el("nfree",gb);btn(m,"Options",()=>options(upd));btn(m,"How to play",()=>howto());if(NB.app)btn(m,"Quit",()=>NB.app.quit());
  const f=el("tfoot",e),h=el("tsh",e);langRow(el("tlang",e));if(!NB.app||NB.app.coffee)nav(el("tcof",e),CUP+"<span>Buy me a coffee</span>",()=>coffee(),"cof");tUpd=upd;
  function upd(){const s=NB.save.stats,B=NB.run.build,n=B.free(NB.save.lastClass),p=B.points();txt(bf,n?n+"":"");const gn=NB.run.book.unseen();txt(gf,gn?gn+"":"");f.innerHTML=s.runs?"<span>"+s.runs+(s.runs===1?" journey":" journeys")+"</span><span>"+s.wins+(s.wins===1?" win":" wins")+"</span><span>"+NB.n(s.kills/NB.NUM)+" demons beaten</span>":"<span>Eighty trials are in the book. One is missing.</span>";h.innerHTML=(p===1?"<b>1</b> build point":"<b>"+p+"</b> build points")+(NB.classes[NB.save.lastClass]?"<br><small>"+esc(NB.classes[NB.save.lastClass].heroName)+"</small>":"");h.style.display=p?"":"none"}
  upd();const g=growth();if(g.cut){el("gcut",e,g.cut===1?"Your last journey was cut short. You keep 1 build point.":"Your last journey was cut short. You keep "+g.cut+" build points.");g.cut=0;NB.persist()}
  /* old saves: said once */
  const mv=NB.save.build&&NB.save.build.moved;if(mv){el("gcut mov",e,"Now every hero has only the points it earned itself. The shared points of older journeys are kept under Options.");delete NB.save.build.moved;NB.persist()}
  focus(e,0,true);
  return e;
}

/* ---- a coffee for the maker: PayPal opens outside the game, nothing is paid in here ---- */
const CUP='<svg viewBox="0 0 40 40"><path d="M6.5 17.5C12 16.6 24 16.5 29.5 17.4C29.6 24 28.4 30.6 24.2 33.4C20.6 34.6 15.4 34.6 11.8 33.3C7.6 30.4 6.4 24 6.5 17.5Z" fill="#b8321f" stroke="#1b1613" stroke-width="2.4" stroke-linejoin="round"/><path d="M29.6 20.2C34.6 18.8 36.6 22.6 34.4 25.8C33 27.8 30.4 28.6 28 28.4" fill="none" stroke="#1b1613" stroke-width="2.6" stroke-linecap="round"/><path d="M13.4 13C11 10.4 15.6 8.4 13.2 4.8M21 13C18.6 10 23.4 7.8 20.8 3.8" fill="none" stroke="#1b1613" stroke-width="2" stroke-linecap="round" opacity=".6"/><path d="M4 36.6C12 38 25 38 33 36.4" fill="none" stroke="#1b1613" stroke-width="2.4" stroke-linecap="round"/><path d="M10.6 21.4C10.8 25 11.8 28.4 13.6 30.4" fill="none" stroke="#f3ead6" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></svg>';
const COFFEE=(n,c)=>"https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=huangwq%40hotmail.com&item_name=A%20coffee%20for%20The%20Eighty-First%20Trial&amount="+n+"&currency_code="+c+"&no_shipping=1";
const coffee=()=>sheet("coffee","Buy me a coffee",b=>{el("cofp",b,"<p>The game is free. If you enjoy it, a coffee keeps me awake for the next kingdom.</p>");const r=el("cofr",b);for(const[n,c]of[[8,"EUR"],[10,"USD"]])btn(r,n+" "+c,()=>window.open(COFFEE(n,c),"_blank","noopener"),{primary:c==="EUR"});el("cofn",b,"PayPal opens in your browser.")});

/* ---- hero select ---- */
const ORDER=["warrior","paladin","rogue","monk","deathknight","demonhunter","druid","shaman","mage","priest","hunter","warlock","evoker"];
function select(id){
  const G=NB.game;let cur=null,abi=0,busy=false;const ids=ORDER.filter(i=>NB.classes[i]).concat(Object.keys(NB.classes).filter(i=>!ORDER.includes(i)));
  const e=open("select",{still:1,tab:d=>lev(d),pad(k){if(k==="y"||k==="back"){e._c();return true}if(k==="x"){bld();return true}if(k==="rt"&&VW){vowp();return true}return false},esc:()=>G.toTitle(),key(k){if(k==="KeyB"){bld();return true}if(k==="KeyT"&&VW){sfx("uiClick");vowp();return true}const i=ids.indexOf(cur);if(k==="ArrowDown"||k==="KeyS"){pick(ids[(i+1)%ids.length]);return true}if(k==="ArrowUp"||k==="KeyW"){pick(ids[(i+ids.length-1)%ids.length]);return true}if(k==="ArrowRight"||k==="KeyD"){show(abi+1,true);return true}if(k==="ArrowLeft"||k==="KeyA"){show(abi-1,true);return true}if(k==="Enter"||k==="Space"){later(go);return true}if(k==="KeyQ"||k==="KeyE"){lev(k==="KeyQ"?-1:1);return true}return false}});
  const L=skin(el("list",e),{alpha:.9,n:11}),R=skin(el("sheet",e),{alpha:.92,n:11}),N=el("plate",e),B=el("sbtn",e);el("lh",L,"Who walks west?");
  const rows={};for(const i of ids){const d=NB.classes[i],r=el("hrow",L);r.addEventListener("click",()=>{sfx("uiClick");pick(i)});r.addEventListener("mouseenter",()=>sfx("uiHover"));r.innerHTML='<img draggable="false" src="'+pfSmallUrl(i)+'"><div><b>'+esc(d.heroName)+"</b><small>"+esc(d.name)+"</small></div>";r._p=el("hpt",r);r._f=el("hfr",r,"","b");rows[i]=r}
  /* how far every hero has come: points of 30, the red part and the seal are the ones not spent yet */
  const far=()=>{const B=NB.run.build,cap=B.cap();for(const i of ids){const p=Math.min(cap,B.points(i)),f=B.free(i),r=rows[i];r._p.innerHTML=p+"/"+cap+'<u><i class="fr" style="width:'+p/cap*100+'%"></i><i style="width:'+(p-f)/cap*100+'%"></i></u>';txt(r._f,f?f+"":"")}};far();
  btn(B,"Back",()=>G.toTitle(),{key:"Esc"});const st=btn(B,"Walk west",()=>go(),{primary:1,key:"Enter"});
  /* trial level: shown as soon as the first win has opened one */
  const V=NB.run.levels,VW=NB.run.vows.open()?NB.run.vows:null,T0=V.open()>0||VW?el("glev",e):null,TR=T0&&el("glr",T0),T=V.open()>0?el("trial",TR):null,VB=VW?el("trial vwb",TR):null,TN=T?el("trn",T0):null;
  const vup=()=>{if(!VB)return;const n=VW.count();VB.innerHTML='<div class="tv"><small>Vows</small><b>'+(n||"0")+"</b></div>"+kc2("T","RT");cls(VB,"on",n>0)},vowp=()=>vows(vup);vup();if(VB)VB.addEventListener("click",()=>{sfx("uiClick");vowp()});
  function lev(d){if(!T)return;const n=V.get(),m=V.set(n+d);if(d)sfx(m===n?"warn":"uiClick");T.innerHTML=kc2("Q")+'<span class="ar'+(m<1?" off":"")+'" data-d="-1"></span><div class="tv"><small>Trial level</small><b>'+m+'</b></div><span class="ar r'+(m>=V.open()?" off":"")+'" data-d="1"></span>'+kc2("E");TN.innerHTML=rich(V.info(m).text)}
  if(T)T.addEventListener("click",e=>{const b=T.getBoundingClientRect();lev(e.clientX<b.left+b.width/2?-1:1)});
  lev(0);e._c=()=>{sfx("uiClick");howPlays(cur)};
  const bld=()=>build({cls:cur,cb:()=>{const i=cur;cur=null;far();pick(i)}}),xs=()=>(NB.builds[cur]||{}).skills||[];
  function go(){if(busy)return;busy=true;sfx("tollFull");G.startRun(cur);setTimeout(()=>busy=false,1500)}
  function show(i,anim){const d=NB.classes[cur],X=xs(),n=7+X.length;abi=(i+n)%n;[...R.querySelectorAll(".ab")].forEach((x,j)=>x.classList.toggle("foc",j===abi));const D=R.querySelector(".det");
    if(abi===0){const p=d.passive||{name:"",desc:""};D.innerHTML='<div class="dh"><h4>'+esc(p.name)+"</h4><span>Always on</span></div><p>"+rich(p.desc||"")+"</p>"}
    else{const a=abi>6?X[abi-7]:d.abilities[abi-1],[t,l]=abLine(a,null);D.innerHTML='<div class="dh"><h4>'+esc(a.name)+'</h4><span style="color:'+schoolT(NB.ownSchool(a.school))+'">'+esc((NB.SCHOOLS[a.school]||{name:""}).name)+'</span></div><div class="t3">'+(KIND[a.kind]?"<span class=\"kdl\">"+kindMark(a.kind)+" <b>"+KIND[a.kind].t+"</b></span>":"")+t.concat(l).map(x=>"<span>"+esc(x)+"</span>").join("")+"</div><p>"+rich(NB.combat.powText(a.desc||"",cur,abi-1))+"</p>";if(anim){NB.emit("heroLook",{cls:cur,slot:abi-1,id:a.id});const an=typeof a.anim==="string"?a.anim:a.cast?"release":"attack1";try{G.preview(cur,an==="channel"?"cast":an)}catch(x){}}}}
  function pick(i){if(i===cur||!NB.classes[i])return;cur=i;NB.emit("heroLook",{cls:i});const d=selDef=NB.classes[i];for(const k in rows)rows[k].classList.toggle("on",k===i);try{G.preview(i,"attack1")}catch(x){NB.fail(x,"preview")}
    N.innerHTML="<h2>"+esc(d.heroName)+"</h2><i>"+esc(d.title||"")+"</i>";[...R.children].forEach(x=>x.classList.contains("skin")||x.remove());
    const h=el("",R);h.innerHTML='<div class="sn"><h3>'+esc(d.name)+'</h3><div class="df" title="Difficulty">'+[1,2,3].map(j=>'<i class="'+(j<=(d.difficulty||1)?"on":"")+'"></i>').join("")+"<small>"+["","Gentle","Steady","Demanding"][d.difficulty||1]+'</small></div></div>'+(d.trade?'<p class="tr">'+esc(d.trade)+"</p>":"")+'<p class="ro">'+esc(d.role||"")+'</p><p class="bl2">'+esc(d.blurb||"")+'</p><div class="st"><span><b>'+NB.n(NB.run.build.stats(i).hp)+"</b> health</span><span><b>"+(d.speed||6.2)+'</b> speed</span><span style="color:'+inkC(d.resource.color||"#777777")+'"><b>'+d.resource.max+"</b> "+esc(d.resource.name)+"</span></div>";
    const A=el("abs",R);[d.passive&&{icon:d.passive.icon||"rune",k:"Passive"},...d.abilities.map((a,j)=>({icon:a.icon,k:slotKey(j),ult:a.ult}))].forEach((a,j)=>{const x=el("ab"+(a&&a.ult?" ult":""),A,tileImg(a&&a.icon,a&&a.ult?"brass":"bronze")+'<span class="key sm">'+((a&&a.k)||"")+"</span>");x.addEventListener("mouseenter",()=>{if(abi!==j){sfx("uiHover");show(j,true)}});x.addEventListener("click",()=>show(j,true))});
    /* second row: the three skills of the build, and how many points lie in each path */
    {const W=el("bdrow",R),S3=el("nw3",W),pk=picksNow(i);xs().forEach((a,j)=>{const x=el("ab"+(pk["zxc"[j]]?"":" un"),S3,tileImg(a.icon,"bronze")+kindMark(a.kind)+'<span class="key sm">'+slotKey(6+j)+"</span>");x.addEventListener("mouseenter",()=>{if(abi!==7+j){sfx("uiHover");show(7+j,true)}});x.addEventListener("click",()=>show(7+j,true))});
      const Q=el("bdgo",W,'<span class="lb2">Build '+kc2("B","X")+"</span>");const nf=NB.run.build.free(i);if(nf)el("nfree",Q,nf);pathDots(Q,i);Q.addEventListener("click",()=>{sfx("uiClick");bld()})}
    const D=el("det",R);/* the panel takes the height of the longest text of this hero, so it never jumps */let mh=0;for(let j=0;j<7+xs().length;j++){show(j,false);mh=Math.max(mh,D.scrollHeight)}D.style.minHeight=mh+2+"px";playMini(R,i);show(1,false)}
  pick(id&&NB.classes[id]?id:ids[0]);return e;
}

/* ---- rewards: three lacquer tablets let down on silk cords ---- */
const ropes=c=>{const p=el("ropes",c,undefined,"canvas"),d=DPR(),w=Math.round(16*U*d),h=Math.round(18*U*d);p.width=w;p.height=h;const g=p.getContext("2d"),u=U/16*d,e=16*u;for(const x of[2.4,13.6])cord(g,x*e,-4,x*e,15.7*e,4.6*u,x*10|0);cord(g,2.4*e,13.2*e,8*e,14.3*e,3.4*u,3);cord(g,13.6*e,13.2*e,8*e,14.3*e,3.4*u,4);knot(g,8*e,14.4*e,.95*u,{tassel:18});return p};
const hintHtml=n=>'<span class="ko">Press '+Array.from({length:n},(_,i)=>i+1).join(", ")+' or click to choose</span><span class="kp">'+padMark("LS")+" choose "+padMark("A")+" take</span>";
const tagOf=c=>esc(c.tag||({gear:"Gear",boon:"Blessing",heal:"Healing",gold:"Silver",dish:"Dish"})[c.kind]||"");
function cardBody(c,extra=""){const r=rar(c),R=NB.RARITY[r];return'<div class="ci">'+tileImg(itemIcon(c),RARE[r])+'</div><div class="rr" style="color:'+rarC(r)+'\">'+R.name+"</div><h3>"+esc(itemName(c))+'</h3><div class="tg">'+tagOf(c)+'</div><p class="ds">'+rich(c.desc||"")+"</p>"+(c.flavour?'<p class="fl">'+esc(c.flavour)+"</p>":"")+extra}
/* the short card: what kind it is, one line that says what it does, the button it changes and what already works there, and what you own that goes with it. Everything else stands below the cards for the one you point at */
const KINDN=c=>c.kind==="upgrade"?"Upgrade":c.kind==="gear"?({weapon:"Weapon",coat:"Robe",charm:"Charm"})[c.item&&c.item.slot]||"Gear":c.kind==="boon"?c.patron==="oath"?"Hero gift":c.patron==="pact"?"Pact":"Blessing":({heal:"Healing",gold:"Silver",maxhp:"Health",armor:"Armour",dish:"Dish",food:"Food"})[c.kind]||"";
const ATW={C:"Critical hits",T:"Struck True",S:"Shield",X:"Kills",O:"When hit",W:"By itself",R:"Every room",A:"Always"};
const atMark=a=>{const k=x=>'<span class="kc">'+keyHtml(x)+"</span>";return a==="L"?k(0):a==="H"?k(1):a==="K"?k(2)+k(3)+k(4):a==="U"?k(5):a==="D"?k("dash"):a[0]==="k"?k(+a.slice(1)):"<em>"+ATW[a]+"</em>"};
const mini=l=>l.slice(0,5).map(b=>tileImg(b.icon,"iron")).join("");
function shortCard(c){const r=rar(c),R=NB.RARITY[r],g=c.item,kn=KINDN(c);
  let h='<div class="kd"><span>'+esc(kn)+'</span><b style="color:'+rarC(r)+'">'+(c.kind==="upgrade"?esc(c.tag):R.name)+'</b></div><div class="ci">'+tileImg(itemIcon(c),RARE[r])+"</div><h3>"+esc(itemName(c))+"</h3>";
  if(g){const d=(c.compare||{}).desc||g.desc,sp=g.special?g.special.desc.split("\n"):[],l=d.split("\n").filter(x=>x&&!sp.includes(x)),lose=l.filter(x=>/^You lose/.test(x));h+='<div class="sts">'+l.filter(x=>!/^You lose/.test(x)).map(x=>{const q=/^\+([\d.,]+)%? \u2192 \+([\d.,]+)/.exec(x);return(q&&+q[2].replace(/,/g,"")<+q[1].replace(/,/g,"")?'<p class="dn">':"<p>")+rich(x)+"</p>"}).join("")+"</div>"+(c.short?'<p class="sh">'+rich(c.short)+"</p>":"")+lose.map(x=>'<p class="ls">'+rich(x)+"</p>").join("")}
  else h+='<p class="sh">'+rich(c.short||c.desc||"")+"</p>";
  if(c.at){const n=NB.run.sameButton?NB.run.sameButton(c.at,c.item&&c.item.slot).filter(b=>c.kind!=="upgrade"||b.name!==c.title):[];h+='<div class="at">'+atMark(c.at)+'<span class="nw">'+(n.length?"now "+mini(n):c.kind!=="upgrade"&&/^[LHKUDk]/.test(c.at)?"nothing here yet":"")+"</span></div>"}
  if(c.with&&c.with.length)h+='<div class="wi">'+c.with.map(b=>tileImg(b.icon,"iron")).join("")+"<span>Goes with "+c.with.map(b=>"<b>"+esc(b.name)+"</b>").join(NB.lang==="zh"||NB.lang==="ja"?"\u3001":", ")+"</span></div>";
  if(c.opens)h+='<div class="wi pa"><span>Makes a pact possible: <b>'+esc(c.opens)+"</b></span></div>";
  return h}
const cardSkin=c=>{const r=rar(c);return{rim:RARE[r],glow:NB.RARITY[r].c,gy:.2,scroll:1,n:13,t:5,tone:r===3?"#2a1c12":"#181012",seed:hash(itemName(c))}};
function reward(r,cb){
  /* in the endless mode the cards open in the middle of a fight: the blow already on its way must not choose one */
  const born=performance.now();let done=false;const take=(c,b)=>{if(done||r.heaven&&performance.now()-born<450)return;done=true;if(b)b.classList.add("taken");for(const x of cards)if(x!==b)x.classList.add("left");delay(.26,()=>{close(e);cb(c)})},cards=[];
  let D=null,first=true;const tell=b=>{if(!D||!b||!b._c)return;const c=b._c,f=first&&!onPad();first=false;D.innerHTML=f?'<p class="fl">Point at a card to read all of it.</p>':"<h4>"+esc(itemName(c))+'</h4><p class="ds">'+rich(c.item?c.item.special?c.item.special.desc:"":c.desc||"")+"</p>"+(c.flavour?'<p class="fl">'+esc(c.flavour)+"</p>":"")};
  const e=open("reward",{onFocus:b=>tell(b),key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false}});
  const P=r.patron&&NB.run.patrons&&NB.run.patrons[r.patron];el("rh",e,(P?tileImg({glyph:P.glyph,school:P.school},"brass"):"")+"<h2>"+esc(r.title||"Choose")+"</h2>"+(r.patronTitle?"<small>"+esc(r.patronTitle)+"</small>":"")+"<i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolT(r.school));
  const W=el("cards"+((r.choices||[]).length>3?" four":""),e);(r.choices||[]).forEach((c,i)=>{const b=nav(W,shortCard(c),()=>take(c,b),"card short r"+rar(c));b._c=c;b.addEventListener("mouseenter",()=>tell(b));b.style.animationDelay=i*.07+"s";skin(b,cardSkin(c));ropes(b);el("key",b,i+1);if(rar(c)===3)el("shine",b);cards.push(b)});
  D=el("cdet",e);el("hint",e,hintHtml(cards.length));focus(e,0,true);sfx("uiOpen");return e;
}

/* ---- shop: wares laid out on the plates of a very old shell ---- */
const shellArt=(c,px)=>{const h=Math.round(px*.58);c.width=px;c.height=h;const g=c.getContext("2d"),k=px/1056,r=NB.rng(5);g.scale(k,k);const P=P2("M24 600C10 250 220 24 528 24C836 24 1046 250 1032 600Z");g.save();g.shadowColor="rgba(0,0,0,.8)";g.shadowBlur=40*k;g.fillStyle="#0e1613";g.fill(P);g.restore();g.save();g.clip(P);const L=g.createLinearGradient(200,0,700,620);L.addColorStop(0,"#5c7a68");L.addColorStop(.45,"#2c4238");L.addColorStop(1,"#101c18");g.fillStyle=L;g.fillRect(0,0,1056,620);for(let i=0;i<150;i++){const x=r()*1056,y=r()*620;brush(g,r,x,y,x+60+r()*120,y+(r()-.5)*30,10+r()*26,r()<.5?"#8aa890":"#0c1814",.1)}
  for(const q of["M340 40L420 130L640 130L716 40","M420 130L330 290L420 450L640 450L730 290L640 130","M420 450L340 620M640 450L720 620","M330 290L90 270M730 290L966 270","M330 290L210 100M730 290L846 100"]){line(g,q,13,"#07100d",.7);line(g,q,3,"#a8c4a8",.28)}g.restore();g.lineWidth=16;g.strokeStyle="#07100d";g.stroke(P);g.lineWidth=7;g.strokeStyle="#9ab89a";g.stroke(P);g.lineWidth=2;g.strokeStyle="#e8f4dc";g.stroke(P)};

function shop(r,cb){
  let gone=false;const leave=()=>{if(gone)return;gone=true;close(e);cb&&cb()};const cards=[];const e=open("shop",{esc:leave,key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false}});
  const have=()=>NB.run.state?NB.run.state.gold:0;painted(e,"shell",66,inkShell);el("rh",e,'<img class="face" src="'+portraitUrl("turtle")+'"><h2>'+esc(r.title||"The shop on the shell")+"</h2><i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolT(r.school));const purse=el("purse",e,coinImg+"<b></b> silver");
  const W=el("wares",e),upd=()=>{purse.children[1].textContent=have();cards.forEach(b=>{const c=b._c;b.classList.toggle("poor",!b._sold&&have()<c.cost);b.classList.toggle("sold",!!b._sold)})};
  (r.choices||[]).forEach((c,i)=>{const R=rar(c),b=nav(W,tileImg(itemIcon(c),RARE[R])+'<div class="wt"><h3 style="color:'+rarC(R)+'">'+esc(itemName(c))+"</h3><small>"+NB.RARITY[R].name+(tagOf(c)?", "+tagOf(c):"")+'</small><p class="ds">'+rich(c.desc||"")+'</p></div><div class="co">'+coinImg+"<b>"+(c.cost??0)+"</b></div>",()=>{if(b._sold)return;const ok=c.buy?c.buy():false;if(ok){b._sold=true;b.classList.add("bought")}else{sfx("warn");b.classList.remove("no");void b.offsetWidth;b.classList.add("no")}upd()},"ware");b._c=c;b._sold=!!c.sold;skin(b,{rim:RARE[R],n:9,t:3.6,studs:0,tone:"#181012"});el("key sm",b,i+1);if(c.flavour)b._tip=()=>tipItem(c);cards.push(b)});
  const f=el("foot",e);btn(f,"Leave",leave,{key:"Esc"});upd();sfx("uiOpen");return e;
}

/* ---- camp kitchen: shelf on the left, the pot in the middle, the Old Earth God's slate on the right ---- */
const FOOD={peach:"Flat Peach",ginseng:"Ginseng Fruit",lotus:"River Lotus Root",mushroom:"Cloud-ear Mushroom",pepper:"Fire Pepper",tofu:"Stone-pressed Tofu",ginger:"Wild Ginger",honey:"Mountain Honey"};
const larder=()=>{const R=NB.run,l=R.ingredients||R.larder||R.INGREDIENTS;if(!l)return{};if(Array.isArray(l)){const o={};for(const x of l)o[x.id]=x;return o}return l};
const foodOf=(id,P)=>{const a=(P||[]).find(x=>x.id===id)||larder()[id]||{},gl=GL[a.glyph]?a.glyph:GL[id]?id:"bowl";return{id,name:a.name||FOOD[id]||id,icon:a.icon||{glyph:gl,school:a.school||"verdant"},count:a.count||0}};
const pantryNow=()=>{const s=NB.run.state,p=s&&s.pantry;return p?Object.keys(p).filter(k=>p[k]>0).map(k=>Object.assign(foodOf(k),{count:p[k]})):[]};
/* the pot over its fire, painted large, with everything around it a hungry traveller expects */
const potArt=(c,px)=>{c.width=c.height=px;const g=c.getContext("2d"),k=px/300,r=NB.rng(6);g.scale(k,k);light(g,150,232,140,"#ff7a2a",.7);const put=(p,m,o)=>form(g,r,p,mat(m,NB.SCHOOLS.ember),o),T=(d,x=0,y=0,q=1)=>xf(P2(d),new DOMMatrix([q,0,0,q,x,y]));
  for(const[x,y,q]of[[40,262,30],[84,276,26],[132,282,24],[182,282,25],[226,274,27],[264,258,28]])put(circ(x,y,q,q*.62),"stone",{n:8,ink:3,b:[x-q,y-q*.6,x+q,y+q*.6]});put(T("M44 262L250 238L256 250L52 276Z"),"wood",{n:8,ink:3});put(T("M60 240L258 262L254 274L58 254Z"),"wood",{n:8,ink:3});
  put(T("M40 92L260 92C278 180 236 244 150 244C64 244 22 180 40 92Z"),"iron",{n:54,b:[40,92,250,244],ink:4});for(const x of[28,272])put(ringP(x,124,20,11),"iron",{rule:"evenodd",n:4,ink:3});g.save();g.clip(T("M40 92L260 92C278 180 236 244 150 244C64 244 22 180 40 92Z"));line(g,"M42 128Q150 152 258 128",3,"#d9a040",.6);line(g,curlD(110,172,17)+curlD(190,172,17,-1),4,"#d9a040",.5);const q=g.createRadialGradient(150,262,10,150,262,120);q.addColorStop(0,"rgba(255,130,40,.8)");q.addColorStop(1,"rgba(255,90,20,0)");g.fillStyle=q;g.fillRect(20,140,260,120);line(g,"M58 120C62 160 78 196 104 216",7,"#ffffff",.25);g.restore();
  put(circ(150,92,116,31),"coal",{n:8,ink:4});put(circ(150,94,101,23),["#ffe9a8","#dc9434","#7a3c16"],{n:26,ink:2,edge:1,b:[50,74,250,118]})};
function kitchen(r,cb){
  const P=(r.pantry||[]).slice(),need={};for(const c of r.choices||[])for(const id in c.needs||{})need[id]=1;for(const id of Object.keys(FOOD))if(!P.some(x=>x.id===id))P.push(foodOf(id,P));for(const id in need)if(!P.some(x=>x.id===id))P.push(foodOf(id,P));
  let done=false;const cards=[],leave=()=>{if(done)return;done=true;close(e);cb&&cb(null)},e=open("kitchen",{esc:leave,key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false},onFocus:b=>show(b._c)});
  el("rh",e,'<img class="face" src="'+portraitUrl("earth")+'"><h2>'+esc(r.title||"The Camp Kitchen")+"</h2><i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolT(r.school||"ember"));
  const G=el("kit",e),S=skin(el("shelf",G),{n:11,studs:0}),M=el("potbox",G),R=el("dishes",G);el("kh",S,"The shelf");const sg=el("sgr",S),jars={};
  for(const x of P){const f=foodOf(x.id,P),n=x.count||0,j=el("jar"+(n?"":" none"),sg,tileImg(f.icon,n?"fine":"iron")+'<span class="stk">'+n+"</span><small>"+esc(f.name)+"</small>");j._tip=()=>tipText(f.name,n?"You carry "+n+".":"You have none. Foes and rooms drop it.");jars[x.id]=j}
  painted(M,"pot",19,inkPot);const fl=el("fire",M,"<i></i><i></i><i></i><i></i><i></i>");M.insertBefore(fl,M.lastChild);const st=el("steam",M,"<i></i><i></i><i></i><i></i>"),fly=el("fly",M),say2=el("potsay",M);
  function show(c){for(const id in jars){const w=c&&c.needs&&c.needs[id];cls(jars[id],"want",w);cls(jars[id],"short",w&&(P.find(x=>x.id===id).count||0)<w)}fly.innerHTML=c?Object.keys(c.needs||{}).map((id,i,a)=>'<img draggable="false" style="--i:'+i+";--n:"+a.length+'" src="'+tileUrl(foodOf(id,P).icon,"brass")+'">').join(""):"";cls(fly,"ok",c&&c.can);txt(say2,c?c.can?c.flavour||"":"Not enough on the shelf.":"");cls(say2,"no3",c&&!c.can)}
  (r.choices||[]).forEach((c,i)=>{const q=rar(c),b=nav(R,tileImg(itemIcon(c),RARE[q])+'<div class="wt"><h3 style="color:'+rarC(q)+'">'+esc(itemName(c))+'</h3><p class="ds">'+rich(c.desc||"")+'</p><div class="nd">'+(Object.keys(c.needs||{}).length?"":"<span>"+esc(c.tag||"Free")+"</span>")+Object.keys(c.needs||{}).map(id=>{const f=foodOf(id,P),h=(P.find(x=>x.id===id)||{}).count||0,w=c.needs[id];return'<span class="'+(h<w?"no2":"")+'"><img draggable="false" src="'+tileUrl(f.icon,h<w?"iron":"fine")+'">'+h+"/"+w+"</span>"}).join("")+"</div></div>",()=>{if(done)return;if(!c.can){sfx("warn");b.classList.remove("no");void b.offsetWidth;b.classList.add("no");show(c);return}done=true;show(c);b.classList.add("bought");M.classList.add("cooking");G.classList.add("busy");sfx("reward");delay(1.35,()=>{close(e);cb&&cb(c)})},"dish"+(c.can?"":" cant"));b._c=c;skin(b,{rim:RARE[q],n:9,t:3.6,studs:0});el("key sm",b,i+1);cards.push(b)});
  if(r.dish&&r.dish.name)el("now",e,"Still working: <b>"+esc(r.dish.name)+"</b>, "+r.dish.left+(r.dish.left===1?" fight":" fights")+" left. A new dish takes its place.");if(cards.length>4)R.classList.add("two");const f=el("foot",e);btn(f,"Leave the pot alone",leave,{key:"Esc"});const k0=cards.findIndex(b=>b._c.can);if(k0>=0)focus(e,k0,true);else show(null);sfx("uiOpen");return e;
}

/* ---- options ---- */
function optionRows(par){
  const o=NB.save.options,save=()=>{NB.persist()};langOpt(par);
  const slide=(n,k,max,f)=>{const r=el("opt",par,"<label>"+n+'</label><div class="sl"><input type="range" min="0" max="100"><i></i></div><b></b>'),i=r.querySelector("input"),b=r.lastChild,p=r.querySelector(".sl");const s=()=>{const v=i.value/100;b.textContent=Math.round(v*max*100)+"%";p.style.setProperty("--v",v)};r.dataset.pad=1;r._lr=d=>{i.value=+i.value+d*5;i.dispatchEvent(new Event("input"));i.dispatchEvent(new Event("change"))};i.value=Math.round((o[k]??1)/max*100);s();i.addEventListener("input",()=>{o[k]=i.value/100*max;s();f&&f()});i.addEventListener("change",()=>{save();i.blur();sfx("uiClick")})};
  slide("Music","music",1,()=>NB.audio.volume());slide("Sounds","sfx",1,()=>NB.audio.volume());slide("Screen shake","shake",1);
  const seg=(n,list,get,set,fs)=>{const r=el("opt",par,"<label>"+n+'</label><div class="seg"></div>'),g=r.lastChild,p=()=>[...g.children].forEach((c,i)=>c.classList.toggle("on",list[i][0]===get()));list.forEach(([v,t])=>{const s=el("sg",g,t);s.addEventListener("click",()=>{set(v);save();p();sfx("uiClick")})});const at=()=>list.findIndex(q=>q[0]===get());r.dataset.pad=1;r._lr=d=>{const c=g.children[at()+d];if(c)c.click()};r._a=()=>g.children[(at()+1)%list.length].click();p();if(fs){const f=()=>{if(r.isConnected)p();else document.removeEventListener("fullscreenchange",f)};document.addEventListener("fullscreenchange",f)}};
  seg("Picture",[["low","Low"],["medium","Medium"],["high","High"]],()=>o.quality,v=>{o.quality=v;try{NB.render.resize()}catch(x){}});
  seg("Lock on",[[true,"Click or Tab"],[false,"Tab only"]],()=>o.lock!==false,v=>o.lock=v);
  seg("Auto attack",[[true,"On"],[false,"Off"]],()=>o.auto!==false,v=>o.auto=v);
  seg("Combat numbers",[[true,"On"],[false,"Off"]],()=>o.numbers!==false,v=>o.numbers=v);
  seg("Large numbers",[[true,"On"],[false,"Off"]],()=>o.large===true,v=>o.large=v);
  seg("Next skill hint",[[true,"On"],[false,"Off"]],()=>o.next!==false,v=>o.next=v);
  seg("Vibration",[[true,"On"],[false,"Off"]],()=>o.vibration!==false,v=>{o.vibration=v;NB.input.rumble(160,.4,.6)});
  seg("Window",[[false,"Window"],[true,"Full screen"]],()=>NB.app?NB.app.full():!!document.fullscreenElement,v=>{if(NB.app){NB.app.full(v);return}try{const p=v?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen();if(p&&p.catch)p.catch(()=>{});if(p&&p.then)p.then(()=>{})}catch(x){}},1);
  /* only for saves that still have them, and not on the road: a build cannot change there */
  {const Q=NB.run.build.shared,r=NB.run.state;if(Q.old()&&(!r||r.ended))seg("Shared points from older journeys",[[true,"On"],[false,"Off"]],Q.on,Q.set)}
}
/* a sheet above another screen; the game keeps its own Escape for the screen below */
function sheet(name,head,build,cb){
  const G=NB.game,cp=G.closePause;G.closePause=null;const back=()=>{if(cp)G.closePause=cp;close(e);cb&&cb()},e=open(name,{esc:back}),b=skin(el("box",e),{n:14});el("bh",b,"<h2>"+head+"</h2>");build(b,e);const f=el("foot",b);btn(f,"Back",back,{key:"Esc"});sfx("uiOpen");return e;
}
const options=cb=>sheet("options","Options",(b,e)=>{e._o.again=()=>options(()=>tUpd&&tUpd());const w=el("opts",b);optionRows(w);const q=el("opt rst sav",w,"<label>Saved progress</label>");
  nav(q,"Save as a file",()=>{const a=document.createElement("a"),u=URL.createObjectURL(new Blob([NB.saveText()],{type:"application/json"}));a.href=u;a.download="eighty-first-trial-progress.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)},"link");
  const ld=nav(q,"Load a file",()=>{const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.addEventListener("change",()=>{const f=i.files[0];if(f)f.text().then(t=>{if(NB.loadText(t))location.reload();else{sfx("warn");ld.textContent="Not a file of this game"}})});i.click()},"link");
  const z=el("opt rst",w,"<label></label>"),r=nav(z,"Forget everything",()=>{if(!r._ask){r._ask=1;r.textContent="Press again to forget";return}NB.resetSave();r.textContent="Forgotten"},"link")},cb);
/* our own drawing of a controller: letters at the places where the thumbs and fingers find them */
const padArt=()=>{const I="#1b1613",P0="#f3ead6",C1="#b8321f",o=(x,y,r,f)=>'<path d="M'+(x-r)+" "+(y+.4)+"C"+(x-r-.4)+" "+(y-r*.62)+" "+(x-r*.5)+" "+(y-r-.5)+" "+(x+.3)+" "+(y-r)+"C"+(x+r*.6)+" "+(y-r+.2)+" "+(x+r+.4)+" "+(y-r*.5)+" "+(x+r)+" "+(y+.5)+"C"+(x+r-.3)+" "+(y+r*.6)+" "+(x+r*.55)+" "+(y+r+.3)+" "+x+" "+(y+r)+"C"+(x-r*.6)+" "+(y+r-.2)+" "+(x-r+.2)+" "+(y+r*.5)+" "+(x-r)+" "+(y+.4)+'Z" fill="'+f+'" stroke="'+I+'" stroke-width="2.2"/>',t=(x,y,s,f=P0,z=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="700" text-anchor="middle" fill="'+f+'">'+s+"</text>",w=(x,y,s,a="middle")=>'<text x="'+x+'" y="'+y+'" font-size="11.5" text-anchor="'+a+'" fill="#38302a">'+s+"</text>",l=d=>'<path d="'+d+'" fill="none" stroke="#6d6154" stroke-width="1.1"/>';
  const top=(x,s)=>'<path d="M'+(x-24)+" 34C"+(x-22)+" 24 "+(x+20)+" 23 "+(x+24)+" 33L"+(x+25)+" 44L"+(x-25)+' 45Z" fill="'+I+'"/>'+t(x,41,s,P0,12);
  return'<svg class="pad" viewBox="-14 0 374 212"><g transform="translate(0 -8)">'+top(98,"LT")+top(262,"RT")+'<path d="M70 58C74 48 126 47 132 56L228 56C234 47 286 48 290 58L286 66L74 66Z" fill="#8c7f6c" stroke="'+I+'" stroke-width="2"/>'+t(100,61,"LB",I,11)+t(260,61,"RB",I,11)+
    '</g><path d="M76 64C108 58 142 63 180 63C218 63 252 58 284 64C314 70 330 118 334 152C337 178 314 188 298 172C282 156 270 142 252 141L108 141C90 142 78 156 62 172C46 188 23 178 26 152C30 118 46 70 76 64Z" fill="'+P0+'" stroke="'+I+'" stroke-width="3.4" stroke-linejoin="round"/><path d="M60 84C52 98 44 122 41 146M300 84C308 98 316 122 319 146" stroke="#b9ab92" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    '<path d="M88 77L101 76L102 87L113 88L113 100L102 101L101 112L89 112L88 101L77 100L77 88L88 87Z" fill="'+I+'"/>'+o(136,119,14,"#8c7f6c")+o(136,118,7,I)+o(224,119,14,"#8c7f6c")+o(224,118,7,I)+
    o(264,76,9.5,I)+t(264,81,"Y")+o(247,93,9.5,I)+t(247,98,"X")+o(281,93,9.5,I)+t(281,98,"B")+o(264,110,9.5,C1)+t(264,115,"A")+'<path d="M147 83C152 81 160 81 165 83L165 89.6C160 91.4 152 91.4 147 89.6Z" fill="'+I+'"/>'+
    '<path d="M196 83C201 81 209 81 213 83L213 89.6C209 91.4 201 91.4 196 89.6Z" fill="'+I+'"/>'+
    w(98,11,"Skill 1")+w(262,11,"Skill 3")+l("M68 52L46 52")+w(43,56,"Ultimate","end")+l("M292 52L312 52")+w(315,56,"Skill 2","start")+l("M136 134L136 152")+w(136,163,"Walk")+l("M224 134L224 152")+w(224,163,"Take aim")+w(156,77,"How it plays")+w(207,77,"Pause")+l("M264 120L264 190")+w(264,204,"Control")+l("M95 112L95 190")+w(95,204,"Strengthen, weaken")+"</svg>"};
const howto=cb=>{let cur=NB.input.pad?1:0;const T3=["Keys","Controller","Fighting","The road"],pages=[],tabs=[],show=i=>{cur=(i+T3.length)%T3.length;pages.forEach((p,j)=>{p.style.display=j===cur?"":"none"});tabs.forEach((x,j)=>x.classList.toggle("on",j===cur))},e=sheet("howto","How to play",b=>{
  const K=(k,t)=>'<div class="hk"><span class="kc">'+k+"</span><span>"+t+"</span></div>",B=(l,t)=>'<div class="hk hp"><span class="kc">'+l.split(" ").map(padMark).join("")+"</span><span>"+t+"</span></div>",two=(a,c)=>{const p=el("how",b);el("",p,a);el("",p,c);pages.push(p);return p};
  const H=(gl,sc,t)=>'<div class="hx"><img class="tile" src="'+tileUrl({glyph:gl,school:sc},"brass")+'"><p>'+t+"</p></div>",T=el("htabs",b);T3.forEach((t,i)=>{const x=el("sg",T,t);x.addEventListener("click",()=>{sfx("uiClick");show(i)});tabs.push(x)});
  two(K(MOUSE(0),"Basic attack. Hold it, it goes on by itself")+K(MOUSE(1),"The big blow of your hero")+K("Q E R","Skills, also on 1 2 3")+K("Z X C","The three skills from your build")+K("F","Ultimate, when the gourd is full")+K("Space","Dash, twice in a row. Works in the middle of any blow, and nothing can hurt you"),
    K("W A S D","Walk")+K("Mouse","Take aim")+K("Tab","Lock on to a foe. A click does it too. Esc lets go")+K("V","How your hero plays")+K("Esc","Pause. Your build is there too")+K("1 2 3","In menus: choose a card")).classList.add("keys");
  two(padArt(),B("X","Basic attack. Hold it, it goes on by itself")+B("Y","The big blow of your hero")+B("LT RB RT","The three skills, one button each")+B("LB","Ultimate, when the gourd is full")+B("A","Skill from your build that controls foes. Without it: dash")+B("LEFT RIGHT","Skills from your build: strengthen you, weaken foes")+B("B","Dash, twice in a row. Nothing can hurt you")+B("LS","Walk. Your blows go the same way")+B("RS","Press it to lock on or let go, push it for the next foe or to aim")+B("BACK","How your hero plays")+B("START","Pause")+B("A","In menus: choose. B goes back"));
  two("<h4>Hit</h4>"+H("fist","steel","<b>Hold the attack</b>. It builds what your big blow needs.")+H("sutra","radiant","A <b>glowing button</b> is free and always critical. Press it first.")+H("star","radiant","<b>Criticals in a row</b> grow, up to the fifth. From the third on they burst.")+H("shield","radiant","Elites and kings wear <b>armour</b>, the pale gold bar. Break it: the foe is stunned and every blow is critical.")+H("cloud","rime","A <b>coloured cast bar</b> can be interrupted, a <b>grey</b> one cannot. On armour it takes away a third.")+H("rope","rime","A foe under <b>control</b> cannot act. Armour does not let it through.")+H("bowl","ember","Your skills heal only <b>a part of your health</b> in each fight. Spend <b>silver</b> at the turtle's shop on soup, armour and one more life."),
    "<h4>Do not get hit</h4>"+H("flame","ownfire","<b>Red ground</b> hurts you. Leave it before the hit lands. Your own fire is <b>blue</b>.")+H("skull","ember","A thick red rim that closes in is a <b>deadly blow</b>. It can take half of your health. The foe flashes at the last moment.")+H("foot","gale","Dash at that moment: a <b>perfect dodge</b>. Your next blow is critical and 50% stronger.")+H("fist","radiant","Or press the <b>right button</b> just before a big blow lands, when it turns gold: <b>strike back</b>. Your big blow comes out free and twice as strong. Too early, and you are hit.")+H("staff","steel","Close fighters hit <b>shots back</b> with every swing.")+H("eye","ember","<b>Lock on</b> and your basic attack repeats by itself.")+H("gourd","radiant","Hitting and being hit fills the gourd for your <b>ultimate</b>."));
  /* what the signs on the exits mean, and what a journey leaves behind */
  {const Q=NB.signs?NB.signs.list:[],G2=(t,r)=>"<h4>"+t+"</h4>"+Q.filter(q=>q.row===r).map(q=>'<div class="hx hsg"><img class="tile" src="'+NB.signs.url(q.id)+'"><p><b>'+q.title+"</b><span>"+q.text+"</span></p></div>").join("");two(G2("What waits","wait")+G2("Who comes afterwards","guest")+'<div class="hx hbp"><b class="bseal">1</b><p>Every journey gives <b>build points</b>, even a short one. Spend them on your hero under <b>Build</b>.</p></div><div class="hx hbp"><b class="bseal">2</b><p>Every <b>demon king</b> you beat lifts your hero one <b>level</b>: more damage and more health on this journey.</p></div>',G2("What you get","get")).classList.add("signs")}
},cb);const turn=d=>{sfx("uiClick");show(cur+d)};e._o.tab=turn;e._o.key=k=>{if(k==="ArrowLeft"||k==="ArrowRight"){turn(k==="ArrowLeft"?-1:1);return true}return false};show(cur);return e};

/* ---- the first moments of a page that follows the fight ---- */
const young=e=>(e._age||0)<.4;                      /* keys still held from the fight must not choose anything */
const aging=(e,f)=>{e._age=0;e._tick=dt=>{e._age+=dt;f&&f(dt)}};
/* the first moments of a journey: what is better than last time. A slip at the edge, never over the fight; it goes with the first blow. The full list is in the pause menu */
let strE=null;
function strongerOff(){const q=strE;if(!q)return;strE=null;q.classList.add("off");timed.push({s:.25,f(){unskin(q);q.remove()}})}
function stronger(l){
  if(strE){unskin(strE);strE.remove();strE=null}if(!l||!l.length)return;const n=l.slice(-3),x=l.length-n.length;
  const q=strE=el("gstr",hud,'<div class="gh">Stronger now'+(x>0?" <small>and "+x+" more</small>":"")+"</div>"+n.map(i=>"<p>"+tileImg(i.icon,"bronze")+"<span>"+esc(i.name||String(i.text).split("\n")[0])+"</span></p>").join(""));skin(q,{n:9,t:2.8,studs:0});sfx("levelUp",{vol:.5});timed.push({s:3.2,f(){if(strE===q)strongerOff()}});
}
NB.on("damage",e=>{if(strE&&(e.src===NB.hero||e.tgt===NB.hero))strongerOff()});

/* what a blessing did on this journey, in up to three short pieces */
const didOf=(d,short)=>{const l=[];if(d){if(d.dmg>=.005)l.push(Math.round(d.dmg*100)+(short?"%":"% of your damage"));if(d.heal>0)l.push("healed "+big(d.heal));if(d.ward>0)l.push("blocked "+big(d.ward))}return(short?l.slice(0,1):l).map(x=>"<i>"+x+"</i>").join("")};
const boonChip=(g,x,d,short)=>{const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+"<b>"+esc(x.name)+(x.level>1?" "+x.level:"")+"</b>"+didOf(d,short),"span");c.dataset.pad=1;return c};
/* ---- pause: the hero sheet ---- */
function pause(cb,note){
  const h=NB.hero,s=NB.run.state||{},m=h?h.mods:C.baseMods(),d=h&&h.def,e=open("pause",{first:".primary",again:()=>pause(cb,note),key(k){if(k==="KeyB"&&e._b){sfx("uiClick");later(()=>e===top()&&e._b());return true}return false},pad(k){if(k==="x"&&e._b){e._b();return true}return false}}),b=skin(el("box",e),{n:14}),pc=x=>(x>=0?"+":"")+Math.round(x*100)+"%";
  const L=el("pl",b);if(h){L.innerHTML='<div class="ph"><img src="'+portraitUrl(h.cls)+'"><div><h2>'+esc(h.name)+"</h2><small>"+esc(d.name)+(d.trade?", "+esc(d.trade):"")+"</small><span>"+clock(s.time)+", "+(s.kills||0)+" demons beaten</span></div></div>";
    const lg=levelGain(),S=[["Level "+heroLevel(),lg[0]?"+"+lg[0]+"% damage, +"+lg[1]+"% health":""],["Build",(q=>q.dmg?"+"+Math.round(q.dmg*100)+"% damage, +"+Math.round(q.more*100)+"% health":"")(NB.run.build.stats(h.cls,s.lessons||[]))],["Health",big(Math.max(0,h.hp))+" / "+big(h.maxHp)],["Damage",pc(m.dmg-1)],["Critical chance",Math.round(m.crit*100)+"%"],["Critical damage",Math.round(m.critMul*100)+"%"],["Attack speed",pc(m.haste-1)],["Move speed",pc(m.speed-1)],["Shorter cooldowns",Math.round(m.cdr*100)+"%"],["Armour",Math.round(m.armor)+" ("+Math.round(100-10000/(100+m.armor))+"% less taken)"],["Healing",pc(m.heal-1)],["Resource gained",pc(m.gain-1)],["Damage as healing",(m.leech*100).toFixed(1).replace(".0","")+"%"],["Rare rewards",pc(m.luck)]];el("sts",L,S.map(x=>"<div><span>"+x[0]+"</span><b>"+x[1]+"</b></div>").join(""))}
  const M=el("pmid scrl",b),sec=(t,l,none)=>{el("sh",M,t);const g=el("pg",M);if(!l.length)el("nn",g,none);for(const x of l){const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+(x.level>1?'<span class="stk">'+x.level+"</span>":""));c.dataset.pad=1;c._tip=()=>tipItem(x)}};
  if(h){el("sh",M,"Skills");const g=el("pg",M);[d.passive&&Object.assign({p:1},d.passive),...h.abs].filter(a=>a&&!a.locked).forEach((a,i)=>{const c=el("pi",g,tileImg(a.icon||"rune",a.ult?"brass":"bronze"));c.dataset.pad=1;c._tip=()=>a.p?tipText(a.name,a.desc):tipAbility(a,h,a.slot)})}
  const bl=s.lessons||[];el("sh",M,"Build");if(!bl.length)el("pg",M,'<div class="nn">No points spent on this hero yet.</div>');else{const V=NB.run.build.view(h.cls),by={};for(const n of[...V.common,...V.paths.flatMap(p=>p.nodes.concat(p.bond||[]))])by[n.id]=n;
    const grp=(t,l)=>{if(!l.length)return;el("pbh",M,t);const g=el("pbl",M);for(const x of l){const c=el("pi",g,tileImg(x.def.icon,"bronze")+"<b>"+esc(x.name)+"</b>"+(x.def.kind==="bond"?"<i>Bond</i>":x.def.max>1?"<i>"+x.level+"</i>":""),"span");c.dataset.pad=1;c._tip=()=>tipText(x.name,by[x.id]?by[x.id].desc:"")}};
    const at=i=>bl.filter(l=>(l.def.kind==="node"||l.def.kind==="bond")&&l.def.path===i),w=V.paths.map((p,i)=>at(i).reduce((a,l)=>a+(l.def.kind==="node"?l.level:0),0)),mn=w.indexOf(Math.max(1,...w));
    V.paths.map((p,i)=>i).sort((a,b)=>(b===mn)-(a===mn)).forEach(i=>grp(esc(V.paths[i].name)+'<span class="rol'+(i===mn?"":" s")+'">'+(i===mn?"Main direction":"Support")+"</span>",at(i)));grp("Every pilgrim",bl.filter(l=>l.def.kind==="common"))}
  const all=items();sec("Gear",all.filter(x=>x.gearItem),"No gear yet.");{const bs=all.filter(x=>!x.gearItem),o=NB.run.best(),g=bs.length?(el("sh",M,"Blessings"),el("pbl did",M)):sec("Blessings",bs,"No blessings yet.");for(const x of o.concat(bs.filter(b=>!o.includes(b))))boonChip(g,x,NB.run.did(x))._tip=()=>tipItem(x)}
  const vl=NB.run.vows.now();if(vl.length){el("sh",M,"Vows");const g=el("pg",M);for(const v of vl){const c=el("pi",g,tileImg({glyph:v.glyph,school:v.school},"bronze"));c.dataset.pad=1;c._tip=()=>tipText(v.name,v.text)}}
  const pan=pantryNow();if(pan.length){el("sh",M,"Food bundle");const g=el("pg",M);for(const x of pan){const c=el("pi",g,tileImg(x.icon,"bronze")+'<span class="stk">'+x.count+"</span>");c.dataset.pad=1;c._tip=()=>tipText(x.name,"For cooking. You carry "+x.count+".")}}
  const R=el("pr",b);if(note)el("gask lost",R,esc(note));btn(R,"Go on",()=>cb&&cb(),{primary:1,key:"Esc"});if(h){e._c=()=>howPlays(h.cls);const two=el("two2",R);btn(two,"How it plays",e._c,{key:"V",pad:"BACK",cls:"cbt"});e._b=()=>build({ro:true,cls:h.cls});btn(two,"Build",e._b,{key:"B",pad:"X",cls:"cbt"})}const O=el("opts",R);optionRows(O);const ab=btn(R,"Turn back",()=>{if(!ab._ask){ab._ask=1;ab.querySelector(".lb").textContent="Press again to turn back";ab.classList.add("sure");el("gask",R,"You keep the build points earned so far.");return}NB.game.abandon()},{cls:"quit"});sfx("uiOpen");return e;
}

/* ---- dialog ---- */
function dialog(lines,cb){
  lines=(lines||[]).filter(Boolean);if(!lines.length){cb&&cb();return}let i=-1,n=0,full="",done=false,cd=0;
  const fin=()=>{if(done)return;done=true;close(e);cb&&cb()},next=()=>{if(done)return;if(n<full.length){n=full.length;T.textContent=full;b.classList.add("rdy");return}if(++i>=lines.length){fin();return}const l=lines[i],w=l.who||"",key=l.portrait||w;full=NB.t(String(l.text||""));n=0;T.textContent="";b.classList.remove("rdy");W.textContent=w;cls(e,"narr",!w||l.portrait===null);if(w&&l.portrait!==null){I.src=portraitUrl(key);const me=NB.hero&&ptKey(key)===NB.hero.cls;cls(e,"mine",me)}C2.textContent=(i+1)+" / "+lines.length};
  const e=open("dialog",{still:1,pad(k,rep){if(k==="a"&&!rep)later(next);else if(k==="b")NB.emit("key","Escape");return true},key(k){if(k==="Escape"){sfx("uiClose");later(fin);return true}if(k==="Enter"||k==="Space"||k==="NumpadEnter"||k==="KeyE"){later(next);return true}return true}});
  const b=skin(el("box",e),{n:13,t:5}),pf=el("pf",b),I=el("",pf,undefined,"img"),W=el("who",b),T=el("tx",b);T._raw=true;el("cont",b,'<svg viewBox="0 0 24 26"><path d="M10.6 1H13.4L13.6 3.4C17 4.4 17.8 8.6 14.6 11.2C19 12.6 21 16 20 19.6C18.8 23.4 5.2 23.4 4 19.6C3 16 5 12.6 9.4 11.2C6.2 8.6 7 4.4 10.4 3.4Z" fill="#f0b440" stroke="#1a0a0a" stroke-width="1.6"/><path d="M8.6 10.8Q12 12.8 15.4 10.8" fill="none" stroke="#c0342a" stroke-width="2.2"/></svg>');const C2=el("ct",b);el("sk",e,''+kc2("Space")+' next '+kc2("Esc")+' skip');I.draggable=false;
  e.addEventListener("click",next);e._tick=dt=>{if(n>=full.length)return;cd+=dt*(T._raw&&/^(zh|ja)$/.test(NB.lang)?26:62);let k=0;while(cd>1&&n<full.length){const ch=full[n++];cd-=/[.!?。！？]/.test(ch)&&n<full.length?9:/[,;:，、]/.test(ch)?4:1;k=1}if(k)T.textContent=full.slice(0,n);if(n>=full.length)b.classList.add("rdy")};next();return e;
}

/* ---- the end of a journey: build points counted up by their sources. First key finishes the count, the next one goes on ---- */
function over(s){
  s=s||{};const vn=NB.run.vows.now().length,src=s.sources||[],sum=s.shards||0,d=NB.classes[s.classId]||{};let shown=0,val=0,tk=0,gone=false;
  const go=()=>{if(gone||young(e))return;if(!full()){finish();return}gone=true;close(e);build({cls:s.classId,after:s})};
  const e=open("over",{first:".primary",key(k){if(k==="Enter"||k==="Space"||k==="NumpadEnter"){later(go);return true}return false}}),b=skin(el("box",e),{n:15,t:5.5,rim:s.win?"oathbound":"bronze",glow:s.win?"#ffd35c":"#c0442e",gy:.1});
  b.classList.toggle("win",!!s.win);el("op",b,'<img src="'+portraitUrl(s.classId)+'">');el("oh",b,"<h1>"+esc(s.title||(s.win?"Eighty-One":"You Fell"))+"</h1><i>"+esc(d.heroName||"")+", "+clock(s.time)+(vn?", "+(vn===1?"1 vow":vn+" vows"):"")+"</i>"+(s.rank?'<b class="olv">Level '+s.rank+"</b>":""));el("ol",b,(s.lines||[]).map(x=>"<p>"+rich(x)+"</p>").join(""));
  const W=el("srcs",b),rows=src.map(x=>el("src",W,"<span>"+esc(x.label)+(x.count?"<small>"+x.count+"</small>":"")+"</span><b>+"+x.n+"</b>")),T=el("gtot",b,'<b class="bseal count">0</b><small class="gx"></small>'),C2=T.querySelector(".count"),T2=T.lastChild,GB=growBar(b,s);
  const note=s.opened?"<b>Trial level "+s.opened+" is open.</b> Choose it when you pick a hero.":"";if(note)el("gnote",b,note);goalLine(b);
  if(s.best&&s.best.length){const g=el("pbl did best",b,"<em>Your best blessings</em>");for(const x of s.best){const c=boonChip(g,x,x.share,1);c._tip=()=>tipItem(x)}}
  const l=[...Object.values(s.gear||{}).filter(Boolean),...(s.boons||[])];if(l.length){const g=el("pg",b);for(const x of l.slice(0,24)){const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+(x.level>1?'<span class="stk">'+x.level+"</span>":""));c._a=()=>later(go);c.dataset.pad=1;c._tip=()=>tipItem(x)}}
  const full=()=>shown>=rows.length&&val>=sum,put=()=>{const n=Math.round(val);C2.textContent=n;T2.innerHTML=n===1?"<b>build point</b>":"<b>build points</b>";GB.set(val);if(full())GB.done();C2.classList.remove("tick");void C2.offsetWidth;C2.classList.add("tick")};
  const finish=()=>{rows.forEach(r=>r.classList.add("in"));shown=rows.length;val=sum;put();sfx("levelUp")};
  GB.set(0);aging(e,dt=>{if(full()||e._age<.35)return;tk-=dt;if(tk<=0){tk=.17;if(shown<rows.length){rows[shown].classList.add("in");val+=src[shown].n;shown++;put();sfx("coin",{vol:.6,pitch:.9+shown*.06});if(shown>=rows.length){val=sum;put();sfx("levelUp")}}else finish()}});
  const f=el("foot",b),fr=NB.run.build.free(s.classId),gb=btn(f,fr?"Spend your points":"Go on",go,{primary:1,key:"Enter"});if(fr)el("nfree",gb,fr);return e;
}

/* ---- banner: a wide stroke of lacquer with a cinnabar edge ---- */
let inkU=null;const inkUrl=()=>{if(inkU)return inkU;const c=cv(900,200),g=c.getContext("2d"),r=NB.rng(14),t=[[8,112,30],[110,96,110],[380,102,138],[660,92,126],[860,82,60],[894,78,6]];g.fillStyle="rgba(12,4,6,.92)";g.fill(strokeP(t));g.save();g.clip(strokeP(t));for(let i=0;i<60;i++){const x=r()*700-40,y=20+r()*150;brush(g,r,x,y+10,x+200+r()*300,y-6,6+r()*16,r()<.3?"#4a423a":"#000000",.24)}g.restore();g.globalCompositeOperation="destination-out";g.lineCap="round";for(let i=0;i<70;i++){const l=r()<.5,x=l?r()*130-20:560+r()*330,y=30+r()*140;g.strokeStyle="rgba(0,0,0,"+(.4+r()*.6)+")";g.lineWidth=1+r()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(l?40:90+r()*160),y-8);g.stroke()}g.globalCompositeOperation="source-over";for(let i=0;i<40;i++){const x=150+r()*560,y=(r()<.5?44+r()*14:146+r()*12);g.fillStyle="rgba(240,180,64,"+(.2+r()*.6)+")";g.fill(polyP([[x,y],[x+3+r()*7,y+1],[x+2+r()*4,y+3+r()*3]]))}return inkU=c.toDataURL()};
let banE=null,banT=0;
function banner(t,sub,o={}){if(banE){banE.remove();banE=null}if(!t)return;const mid=o&&o.boss&&curB&&curB.hp<curB.maxHp*.98;banE=el("banner"+(mid?" phase":o&&o.boss?" boss":""),hud,'<div class="inkb" style="background-image:url('+inkUrl()+')"></div><h1>'+esc(mid&&sub?sub:t)+"</h1>"+(sub&&!mid?"<i>"+esc(sub)+"</i>":""));banT=o&&o.boss&&!mid?2.3:1.8}

function closeAll(){for(const e of stack.slice())close(e);if(banE){banE.remove();banE=null}hideTip()}
function hudSet(on){hudOn=!!on;cls(hud,"off",!hudOn);if(!hudOn){curH=null;cls(vig,"low",false);lowOn=false;hideTip();toastE.innerHTML=findE.innerHTML=""}else hot=null}
NB.ui={title,select,hud:hudSet,reward,shop,kitchen,pause,over,dialog,banner,closeAll,options,howto,toast,stronger,menuOpen:()=>stack.length>0};

/* portraits and skill pictures are painted one per frame while the title is up, so nothing stalls later */
const warm=[];for(const id of["earth","turtle"])warm.push(()=>portraitUrl(id));warm.push(inkUrl);for(const id of ORDER){warm.push(()=>{portraitUrl(id);pfSmallUrl(id)});const d=NB.classes[id];if(d)for(const a of[d.passive,...(d.abilities||[])])if(a&&a.icon)warm.push(()=>tileUrl(a.icon,a.ult?"brass":"bronze"))}

/* ---- size and clock ---- */
function fit(){
  const s=Math.min(innerWidth/1280,innerHeight/720);U=Math.round(16*(s<1?Math.pow(s,.75):1+(s-1)*.86)*10)/10;ui.style.fontSize=U+"px";OW=innerWidth;OH=innerHeight;OD=Math.min(1.5,devicePixelRatio||1);ov.width=Math.round(OW*OD);ov.height=Math.round(OH*OD);sprites.clear();digits.clear();
  hot=null;curH=null;regK=boonK=dashK=bellK=tgK="";for(const x of slots.concat(xSlots))x.k="";for(const k of skins.keys())paintSkin(k);for(const b of bars)b.paint();
}
addEventListener("resize",fit);fit();
NB.on("frame",dt=>{
  if(soon.length)for(const f of soon.splice(0)){try{f()}catch(x){NB.fail(x,"ui key")}}
  for(let i=timed.length-1;i>=0;i--)if((timed[i].s-=dt)<=0){const f=timed.splice(i,1)[0].f;try{f()}catch(x){NB.fail(x,"ui delay")}}
  if(warm.length&&stack.length&&!hudOn){const f=warm.shift();try{f()}catch(x){}}
  const t=top();if(t){t._pa=(t._pa||0)+dt;if(NB.input.pad&&!t._pi){t._pi=1;if(!t._o.still&&!padNow(t))padTo(t,padFirst(t),true)}}if(t&&t._tick)t._tick(dt);if(banE&&!NB.game.paused){banT-=dt;if(banT<=0){banE.remove();banE=null}}
  if(!NB.game.paused)moveTexts(dt);hudUpdate(dt);
});
/* pointer: a small gold sight over the world */
{const c=cv(40),g=c.getContext("2d");g.translate(20,20);for(const[w,k]of[[5.4,"rgba(246,238,220,.95)"],[2.4,"#1b1613"]]){g.strokeStyle=k;g.lineWidth=w;g.lineCap="round";for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;g.beginPath();g.arc(0,0,11.5,a-.5,a+.5);g.stroke();const b=i*Math.PI/2;g.beginPath();g.moveTo(Math.cos(b)*8,Math.sin(b)*8);g.lineTo(Math.cos(b)*14.5,Math.sin(b)*14.5);g.stroke()}}g.fillStyle="#e8402c";g.strokeStyle="rgba(16,8,8,.9)";g.lineWidth=1.6;g.beginPath();g.arc(0,0,2.6,0,7);g.fill();g.stroke();document.getElementById("view").style.cursor="url("+c.toDataURL()+") 20 20, crosshair"}
/* ---- the page of vows: nine lines to swear to, and what heaven gives back. Opened from the hero page (T, or RT on a controller) ---- */
const pct0=x=>Math.round(x*100)+"%";
/* the arrow keys walk over these pages like the stick of a controller */
const arrowKeys=e=>k=>{const d={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",KeyW:"up",KeyS:"down",KeyA:"left",KeyD:"right"}[k];if(!d||onPad())return false;padMove(e,d);return true};
function vows(cb){
  const V=NB.run.vows,rows={};let sums;
  const e=sheet("vows","Vows",b=>{
    el("vwi",b,"A harder road, if you ask for one. For every vow heaven gives you rarer blessings and rarer gear on this journey.");
    const W=el("vwl",b);
    for(const v of V.list){const r=nav(W,tileImg({glyph:v.glyph,school:v.school},"bronze")+"<div><b>"+esc(v.name)+"</b><span>"+rich(v.text)+"</span>"+(v.road?"<small>Only on the road west.</small>":"")+'</div><i class="vwm">'+"<u></u>".repeat(v.w)+"</i>",()=>{const on=V.toggle(v.id);sfx(on?"pipFull":"uiClose");if(on){r.classList.remove("hit");void r.offsetWidth;r.classList.add("hit")}upd()},"vwr");rows[v.id]=r}
    sums=el("vws",W);
  },cb);
  const none=btn(e.querySelector(".foot"),"Take no vow",()=>{V.none();sfx("uiClose");upd()});
  function upd(){const n=V.count(),w=V.weight(),a=V.rare(0),c=V.rare(),m=V.rare(V.max);for(const v of V.list)cls(rows[v.id],"on",V.on(v.id));none.classList.toggle("off",!n);
    sums.innerHTML="<div><span>Rare or better</span><b>"+(n?pct0(a)+" \u2192 "+pct0(c):pct0(a))+'</b></div><div class="vwg"><i style="width:'+c/m*100+'%"></i><u style="left:'+a/m*100+'%"></u></div><small>'+(n===0?"No vow taken.":n===1?"1 vow taken.":n+" vows taken.")+"</small>"}
  e.classList.add("mist");e._o.key=arrowKeys(e);upd();if(onPad())padTo(e,padFirst(e),true);return e;
}

/* ---- the book of goals: every line opens one blessing or one power of gear, for all heroes ---- */
function goals(cb){
  const l=NB.run.book.view(),done=l.filter(g=>g.done).length;
  const e=sheet("goals","The Book of Goals",b=>{
    el("vwi",b,'Every line you fill puts one more blessing or treasure on the road, for all heroes. <b class="gof">'+done+" of "+l.length+" filled</b>");
    const W=el("gol",b);
    for(const g of l){const r=el("gor"+(g.done?" done":"")+(g.fresh?" fresh":""),W,tileImg(g.gift.icon,g.done?"brass":"iron")+'<div class="got"><b>'+rich(g.text)+'</b><span><em>'+esc(g.gift.name)+"</em><small>"+esc(g.gift.from)+"</small></span></div>"+(g.done?'<i class="gok">'+(g.fresh?"New":"Done")+"</i>":'<div class="gop"><b>'+g.now+" / "+g.n+'</b><div><i style="width:'+Math.min(1,g.now/g.n)*100+'%"></i></div></div>'));
      r.dataset.pad=1;r._tip=()=>tipText(g.gift.name,g.gift.desc)}
  },cb);
  e.classList.add("mist");e._o.key=arrowKeys(e);NB.run.book.seen();return e;
}
/* a line that was filled on the road is told after the fight, and once more on the last page */
NB.on("goal",g=>{if(!hudOn)return;toast(tileImg(g.gift.icon,"brass")+"<div><small>A goal is reached. Now on the road:</small><b>"+esc(g.gift.name)+"</b></div>");sfx("found")});
const goalLine=b=>{const l=NB.run.book.journey();if(!l.length)return;const g=el("gnote gog",b,"<span>New on the road:</span>");for(const x of l.slice(0,5)){const c=el("gox",g,tileImg(x.gift.icon,"brass")+"<b>"+esc(x.gift.name)+"</b>","span");c._tip=()=>tipText(x.gift.name,x.gift.desc)}if(l.length>5)el("",g,"+"+(l.length-5),"span")};
/* ================================================================ how it plays: the page of one hero (key V), its short form on the hero page, the marks beside the hero in the fight, the first hints
   A hero tells this himself, every part may be missing: def.play (three short lines), def.pips (counted points), def.buff (his time window), def.resource */
const slotMark=i=>'<span class="kc ko">'+(i<2?MOUSE(i):esc(NB.KEYLABEL[i]||""))+'</span><span class="kc kp">'+padMark(NB.keyLabel(i,"pad"))+"</span>";
/* the button of a changed move, for the build page: L, LL and LLL are the basic attack, H is the right button */
const marks=(id,key)=>'<span class="mks">'+slotMark(/H$/.test(key)?1:0)+"</span>";
/* first sentence of a text, a very short one ("Hold.") takes the next one with it. Other languages: the whole line is looked up first, then cut */
const firstLine=s=>{const t=(String(s||"").split("\n").find(x=>x.trim())||"").trim();let u=NB.t(t),o="";const as=NB.lang==="zh"||NB.lang==="ja",cut=as?/^.*?[\u3002\uff01\uff1f]/:NB.lang==="de"?/^.*?[.!?](?=\s+[A-Z\u00c4\u00d6\u00dc\u201e]|$)\s*/:/^.*?[.!?](?=\s|$)\s*/;
  while(u&&o.length<(as?12:30)){const m=cut.exec(u);o+=m?m[0]:u;u=m?u.slice(m[0].length):""}return o.trim()};
/* a line of the hero as html: a single Q, E, R, F, Z, X or C becomes the picture of that button, with a controller the mouse buttons too */
const KEYSLOT={Q:2,E:3,R:4,F:5,Z:6,X:7,C:8};
function playLine(s){
  let h=rich(s).replace(/(^|[\s(>\u3000-\uffef])([QERFZXC])(?=[\s.,:;)<\u3000-\uffef]|$)/g,(m,a,k)=>a+'<span class="kc">'+keyHtml(KEYSLOT[k])+"</span>");
  if(onPad())h=h.replace(/\b(the )?(left|right) button\b/gi,(m,t,k)=>'<span class="kc">'+keyHtml(/left/i.test(k)?0:1)+"</span>");return h}
/* the three lines; a hero without them gets them from his skills */
function playOf(id){
  const d=NB.classes[id],A=d.abilities||[];if(Array.isArray(d.play)&&d.play.length)return d.play.slice(0,4);
  const l=[];if(A[0])l.push("Hold the left button: "+A[0].name+".");if(A[1])l.push("The right button: "+A[1].name+". "+firstLine(C.powText(A[1].desc||"",id,1)));if(d.passive)l.push(d.passive.name+": "+firstLine(d.passive.desc));return l}
/* points and time window as small rows: picture, name, what it is */
function playParts(id){
  const d=NB.classes[id],l=[],p=d.pips,b=d.buff,r=d.resource,seal=(c,n)=>'<span class="psl" style="--c:'+css(inkC(c||"#ffd36a"))+";--cl:"+(c||"#ffd36a")+'">'+"<i></i>".repeat(n)+"</span>";
  if(p){let n=5;try{n=typeof p.max==="function"?p.max({mods:C.baseMods(),vars:{},build:{},def:d,res:0}):p.max}catch(x){}l.push([seal(p.color,cl(n|0,1,8)),p.name,p.desc])}
  if(b)l.push(['<span class="pbf" style="--cl:'+(b.color||"#ffd36a")+'"></span>',b.name,b.desc||"Your strong time. The bar beside you runs out with it."]);
  if(r&&r.name)l.push(['<span class="pbf" style="--cl:'+(r.color||"#7fd6c2")+'"></span>',r.name,r.desc||"Fuels your skills."]);
  return l}

/* ---- the page ---- */
const IN_FIGHT={fight:1,clear:1,boss:1,safe:1};
function howPlays(id,cb){
  NB.save.seen.combos=1;const d=NB.classes[id];
  const e=sheet("combos","How it plays",(b,e)=>{
    e.classList.add("mist");
    el("cmh",b,'<img class="face" src="'+portraitUrl(id)+'"><span><b>'+esc(d.heroName)+"</b><br>"+esc(d.name)+(d.trade?", "+esc(d.trade):"")+"</span>");
    const W=el("cmg scrl",b),L=el("",W),R=el("",W);e._w=W;
    el("ply",L,playOf(id).map((s,i)=>"<p><b>"+(i+1)+"</b><span>"+playLine(s)+"</span></p>").join(""));
    for(const[p,n,t]of playParts(id))el("plp",L,p+"<div><b>"+esc(n)+"</b><p>"+rich(t||"")+"</p></div>").dataset.pad=1;
    el("plg",L,'<p><img class="tile" src="'+tileUrl({glyph:"sutra",school:"radiant"},"brass")+'"><span>A <b>glowing button</b> is free and always critical. Press it first.</span></p>'+
      '<p><img class="tile" src="'+tileUrl({glyph:"foot",school:"gale"},"brass")+'"><span>Dodge <b>at the last moment</b>. Your next blow is critical and 50% stronger.</span></p>'+
      '<p><img class="tile" src="'+tileUrl({glyph:"fist",school:"radiant"},"brass")+'"><span>'+(d.back&&d.back.name?"<b>"+esc(d.back.name)+"</b>: ":"")+playLine((d.back&&d.back.name?"the":"The")+" right button just before a big blow lands")+" strikes back, free and twice as strong."+(d.back&&d.back.desc?" "+rich(d.back.desc):"")+"</span></p>");
    const pk=picksNow(id),live=NB.hero&&NB.hero.cls===id,row=(a,s,un)=>{const x=skillWith(id,s,pk)||a,r=el("cmw nsk"+(un?" un":""),R,'<div class="nt">'+tileImg(x.icon,s===5?"brass":"bronze")+(x.kind?kindMark(x.kind):"")+'</div><div><b><span class="kc">'+slotKey(s)+"</span>"+esc(x.name)+"</b>"+(un?" <small>Not learned yet</small>":"")+"<p>"+rich(s>5?C.powText(x.desc||"",id,s):firstLine(C.powText(x.desc||"",id,s)))+"</p></div>");r.dataset.pad=1};
    (d.abilities||[]).forEach((a,s)=>{if(a)row(a,s)});
    const X=(NB.builds[id]||{}).skills||[];if(X.length){el("sh",R,"Skills from your build");X.forEach((a,j)=>row(a,6+j,!pk["zxc"[j]]))}
    const more=()=>W.classList.toggle("more",W.scrollTop+W.clientHeight<W.scrollHeight-4);W.addEventListener("scroll",more);later(more);
  },cb);
  const back=e._o.esc,go=d=>{if(e._w)e._w.scrollTop+=d*U*7};
  e._o.key=k=>{if(k==="KeyV"){sfx("uiClose");later(back);return true}if(onPad())return false;if(k==="ArrowDown"||k==="KeyS"||k==="PageDown"||k==="ArrowUp"||k==="KeyW"||k==="PageUp"){go(/Down|S$/.test(k)?1:-1);return true}return false};
  e._o.pad=k=>{if(k==="back"){NB.emit("key","KeyV");return true}return false};return e}
/* the short form on the hero page */
function playMini(par,id){
  const w=el("cmini",par,'<div class="dh"><h4>How it plays</h4><span>'+kc2("V","Y")+'</span></div><div class="ply sm">'+playOf(id).map((s,i)=>"<p><b>"+(i+1)+"</b><span>"+playLine(s)+"</span></p>").join("")+"</div>");
  w.addEventListener("click",()=>{sfx("uiClick");howPlays(id)});return w}
NB.on("key",k=>{
  if(k!=="KeyV")return;const s=top(),G=NB.game;if(s){if(s.classList.contains("s-pause")||s.classList.contains("s-select"))later(()=>s===top()&&s._c&&s._c());return}
  if(!NB.hero||!hudOn||G.paused||G.fading||G.ending||!(G.state in IN_FIGHT))return;G.hold(done=>howPlays(NB.hero.cls,done))});
NB.ui.howPlays=NB.ui.combos=howPlays;

/* ---- beside the hero: his points as small seals under his feet, his time window as a thin bar below them. The eyes stay in the fight. Drawn on the overlay ---- */
const nearS={a:0,v:-1,pop:0,b:0};
function nearMarks(h,dt){
  const P=h.def.pips,B=h.def.buff;if(!P&&!B)return;let n=0,v=0,b=0;
  try{if(P){n=Math.round(typeof P.max==="function"?P.max(h):P.max);v=cl(+P.get(h)||0,0,n)}}catch(x){n=0}try{if(B)b=cl(+B.get(h)||0,0,1)}catch(x){}
  const S=nearS,want=b>0||v>=1||C.foesOf("hero").length>0?1:0;S.a+=(want-S.a)*Math.min(1,dt*7);if(Math.floor(v)>Math.floor(S.v))S.pop=1;S.v=v;S.pop=Math.max(0,S.pop-dt*4.5);if(S.a<.03)return;
  const p=NB.project(h.x,h.y||0,h.z);if(p.z>1)return;const u=U/16,step=Math.min(15.5,96/Math.max(1,n))*u,y0=p.y+26*u;og.save();og.globalAlpha=S.a;og.lineJoin="round";
  if(n){const full=v>=n-.001,c=P.color||"#ffd36a";for(let i=0;i<n;i++){const x=p.x+(i-(n-1)/2)*step,f=cl(v-i,0,1),r=(5.5+(full?.7+.5*Math.sin(NB.time*9):0)+(i===Math.floor(v)-1?S.pop*4:0))*u,d=(q)=>{og.beginPath();og.moveTo(x,y0-q);og.lineTo(x+q*.86,y0);og.lineTo(x,y0+q);og.lineTo(x-q*.86,y0);og.closePath()};
    d(r+2.6*u);og.fillStyle="rgba(239,230,210,.92)";og.fill();d(r+1.3*u);og.fillStyle=INKS;og.fill();
    if(f>0){og.save();if(f<1){og.beginPath();og.rect(x-r,y0+r-2*r*f,2*r,2*r*f);og.clip();og.globalAlpha=S.a*.6}d(r);og.fillStyle=c;og.fill();if(f>=1){d(r*.45);og.fillStyle="rgba(255,250,235,.85)";og.fill()}og.restore()}}}
  if(b>0){const w=66*u,hh=5*u,x=p.x-w/2,y=y0+(n?12:0)*u,low=b<.25&&Math.sin(NB.time*20)<0;og.fillStyle="rgba(239,230,210,.92)";og.fillRect(x-2.6*u,y-2.6*u,w+5.2*u,hh+5.2*u);og.fillStyle=INKS;og.fillRect(x-1.3*u,y-1.3*u,w+2.6*u,hh+2.6*u);og.fillStyle=low?"#fff6dc":B.color||"#ffd36a";og.fillRect(x,y,w*b,hh)}
  og.restore()}
const INKS="#1b1714";
/* over a foe who winds up a deadly blow: a red sign that lands large and turns pale at the last moment to dodge */
function deadlySigns(){
  const u=U/16;for(const q of C.teles){if(!q.deadly||q.team!=="foe"||!q.src||!q.src.alive)continue;const e=q.src,p=NB.project(e.x,(e.y||0)+(e.h||1.8)+.9,e.z);if(p.z>1)continue;
    const left=q.dur-q.t,now=left<=(C.PERFECT?C.PERFECT[0]:.42),gold=q.back&&left<=(C.BACK?C.BACK.win:.3),k=(q.t<.16?lerp(2.4,1,q.t/.16):1)*(now?1.3+.15*Math.sin(NB.time*40):1)*(e.boss?1.35:1.1),x=cl(p.x,30*u,OW-30*u),y=Math.max(p.y-(e.boss?6:20)*u,(curB?9.4:7.6)*U);
    og.save();og.translate(x,y);og.scale(k*u,k*u);og.lineJoin="round";const a=P2("M-6 -34C-3 -37 4 -37 7 -34L3.4 -8C2 -5.6 -1.6 -5.6 -3 -8Z"),b=circ(0,3,5.2);
    for(const[w,c]of[[9,"#fff1d0"],[5,"#1a0606"]]){og.strokeStyle=c;og.lineWidth=w;og.stroke(a);og.stroke(b)}og.fillStyle=gold?"#ffb91e":now?"#fff1c4":"#f0142a";og.fill(a);og.fill(b);og.restore()}}

/* ---- first hints: one line at a time, each until it was done once. Every hint waits for the moment it speaks of ---- */
const hintE=el("fhint",hud);let hintN="",hintK="",hintT=0,hintW=2,hintC=0,basicN=0;const hintS={};
const keyHint=l=>'<span class="hks">'+l.map(i=>'<span class="kc">'+keyHtml(i)+"</span>").join("")+"</span>";
const teleNear=(h,dead)=>C.teles.some(q=>q.team==="foe"&&(!dead||q.deadly)&&q.dur-q.t>.35&&C.inTele(q,h,dead?1.5:.4));
const backNear=h=>C.teles.some(q=>q.back&&q.team==="foe"&&q.dur-q.t>.35&&C.inTele(q,h,.8));
const HINTS=[
  ["h9a",()=>keyHint([0])+"Hold it to keep attacking",()=>true],
  ["h9d",()=>keyHint(["dash"])+"Red ground hurts. Get out",h=>teleNear(h,false)&&!teleNear(h,true)],
  ["h9b",h=>keyHint([1])+esc(h.abs[1]?h.abs[1].name:"")+": your big blow",h=>h.abs[1]&&!C.ready(h,h.abs[1])],
  ["h9c",h=>keyHint([h.proc?h.proc.slot:2])+"It glows: free and critical. Press it now",h=>!!h.proc],
  ["h9e",()=>keyHint(["dash"])+"A deadly blow. Dodge when the foe flashes",h=>teleNear(h,true)],
  ["h9g",()=>keyHint([1])+"Just before a big blow lands: strike back. "+keyHint(["dash"])+" is safe",h=>backNear(h)],
  ["h9f",()=>"This foe wears armour. Break it",()=>C.foesOf("hero").some(e=>e.plate>0)]];
function hintDone(id){if(NB.save.seen[id])return;NB.save.seen[id]=1;NB.persist();if(hintN===id){hintN="";cls(hintE,"on",false);hintW=1.1}}
NB.on("form",e=>{if(e.h===NB.hero&&/^L+$/.test(e.key||"")&&++basicN>4)hintDone("h9a")});
NB.on("ability",e=>{if(e.h!==NB.hero||!e.a)return;if(e.a.slot===0&&++basicN>4)hintDone("h9a");if(e.a.slot===1)hintDone("h9b")});
NB.on("form",e=>{if(e.h===NB.hero&&e.key==="H")hintDone("h9b")});
NB.on("procUsed",()=>hintDone("h9c"));NB.on("dodge",()=>hintDone("h9d"));NB.on("perfect",()=>{hintDone("h9d");hintDone("h9e")});NB.on("break",()=>hintDone("h9f"));NB.on("strikeBack",()=>{hintDone("h9g");hintDone("h9e")});
NB.on("roomStart",()=>{hintN="";hintW=1.2;cls(hintE,"on",false)});
function hintUpdate(h,dt){
  hintC-=dt;if(hintC>0)return;const d=.15-hintC;hintC=.15;const S=NB.save.seen;if(HINTS.every(q=>S[q[0]]))return;const fight=IN_FIGHT[NB.game.state]&&NB.game.state!=="clear"&&h.alive&&C.foesOf("hero").length>0;hintW-=d;
  const on=q=>{try{return!!q[2](h)}catch(x){return false}};
  if(hintN){hintT-=d;const q=HINTS.find(x=>x[0]===hintN);if(!fight||hintT<=0||hintT<3&&!on(q)){hintN="";hintW=fight?1.5:.6;cls(hintE,"on",false)}return}
  if(!fight||hintW>0)return;const q=HINTS.find(x=>!S[x[0]]&&(hintS[x[0]]||0)<(x[0]==="h9f"?2:6)&&on(x));if(q){hintS[q[0]]=(hintS[q[0]]||0)+1;hintShow(q,h,4.5)}}
function hintShow(q,h,t){hintN=q[0];hintT=t;const k=q[0]+NB.input.device+h.cls+(h.proc?h.proc.slot:"");if(k!==hintK){hintK=k;hintE.innerHTML="<small>Try this</small><div>"+q[1](h)+"</div>"}cls(hintE,"on",true)}
function hintLabels(){hintK="";const q=hintN&&HINTS.find(x=>x[0]===hintN);if(q&&NB.hero)hintShow(q,NB.hero,hintT)}
/* ================================================================ languages: choosing one, switching at once, the painted title in other languages */
{const e=document.createElement("style");e.textContent=".tlang{position:absolute;right:1.4em;top:1em;display:flex;gap:.25em;background:var(--strip);padding:.3em .5em;border-radius:.2em}.tlang .sg{flex:none;background:none;box-shadow:none;color:var(--soft);padding:.12em .7em}.tlang .sg:hover{background:rgba(90,72,48,.14)}.tlang .sg.on{background:none;box-shadow:inset 0 -.14em 0 var(--cin);color:var(--ink);border-radius:0}.opt.lng .sg{white-space:nowrap}"+
  /* Trial Han holds the Chinese or Japanese signs and the low German quotation marks; Trial Names only the four names */
  '.l-zh #ui,.l-ja #ui,.l-de #ui{font-family:"Trial Serif","Trial Han","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif}.l-zh .pm text,.l-ja .pm text,.l-de .pm text{font-family:"Trial Serif","Trial Han",Georgia,serif}#ui .lgb{font-family:"Trial Serif","Trial Names","Trial Han",Georgia,serif}'+
  /* no slanted Chinese and Japanese, a little more air between the lines; words may break anywhere there */
  ".l-zh #ui,.l-ja #ui{line-height:1.36;letter-spacing:.01em}.l-zh #ui *,.l-ja #ui *{font-style:normal!important}#ui .screen:not(:last-child) .foc::after{visibility:hidden}#ui .sg,.hk .kc{white-space:nowrap}svg.pad{overflow:visible}.l-de .cards .card{width:17.8em}.l-de .cards.four .card{width:16.4em}.l-de .s-kitchen .foot{right:auto;left:33.5%;transform:translateX(-50%);width:auto;white-space:nowrap}.l-de .dishes.two{gap:.5em .7em}.l-de .dishes.two .dish .ds{font-size:.77em;line-height:1.2}.l-zh #ui,.l-ja #ui{line-break:strict}.l-ja #ui{word-break:auto-phrase}.l-ja #ui .card.short .sh{text-wrap:balance}.l-de #ui p,.l-de #ui h3,.l-de #ui small{hyphens:auto}";document.head.append(e)}
/* four names, each in its own language. Buttons for the mouse, the arrow keys and the controller */
function langRow(par){for(const[id,n]of NB.langs){const b=nav(par,n,()=>{if(id!==NB.lang||!NB.save.options.lang)NB.setLang(id)},"sg lgb"+(id===NB.lang?" on":""));b._id=id}return par}
const langOpt=par=>langRow(el("opt lng",par,'<label>Language</label><div class="seg"></div>').lastChild);
/* the HUD keeps its English texts in _t; menus that can be open while somebody chooses are opened again (_o.again) */
NB.on("lang",()=>{
  logoC=null;sprites.clear();for(const x of ui.querySelectorAll("*"))if(x._t!==undefined&&!x._raw){const s=x._t;x._t=undefined;txt(x,s)}
  for(const x of ui.querySelectorAll(".lkt"))x.innerHTML="<b>Locked on</b>";promptE._p=null;relabel();fit();
  const l=stack.filter(e=>e._o.again);for(const e of l){close(e);e.style.display="none"}for(const e of l)e._o.again();
  const t=top(),b=t&&[...t.querySelectorAll(".lgb")].find(x=>x._id===NB.lang);if(b)NB.input.pad?padTo(t,b,true):focus(t,items2(t).indexOf(b),true)});
/* the title is painted, not written: the font file of a language brings its outlines (NB.logoPath: {d,w,h}), brushed here like the English letters */
Object.assign(LET,{
 D:[86,[[[14,-3,6],[16,10,22],[15,56,18],[14,88,21],[10,101,6]],[[6,9,8],[36,3,14],[68,20,19],[78,48,22],[66,80,20],[38,97,15],[8,97,6]]]],
 N:[92,[[[14,-3,6],[16,10,20],[15,56,17],[14,88,20],[9,104,5]],[[10,-2,8],[26,20,19],[52,60,19],[74,92,20],[80,103,6]],[[80,-7,5],[79,10,20],[79,56,16],[78,96,12]]]],
 U:[86,[[[12,-4,6],[15,10,22],[13,50,18],[20,84,19],[42,98,16],[62,86,16],[70,62,12]],[[73,-6,5],[72,10,21],[72,56,18],[73,88,21],[79,104,5]]]],
 C:[78,[[[74,22,4],[70,8,18],[48,2,13],[24,15,17],[11,49,22],[24,84,19],[50,97,15],[72,86,13],[77,77,4]]]],
 Z:[78,[[[4,14,6],[20,9,16],[48,7,13],[74,4,14]],[[74,4,12],[52,38,15],[26,72,16],[6,94,14]],[[2,95,8],[34,95,15],[62,90,19],[78,82,4]]]],
 P:[78,[[[14,-3,6],[16,10,22],[15,56,18],[14,88,21],[9,104,5]],[[8,9,8],[36,3,14],[64,13,20],[64,38,20],[42,55,13],[20,57,6]]]]});
LET["\u00dc"]=[86,LET.U[1].concat([[[24,-31,6],[29,-24,17],[31,-17,6]],[[53,-34,6],[58,-27,17],[60,-20,6]]])];
function logoWords(g,r){
  if(NB.lang==="de"){const t0="DIE",t1="EINUNDACHTZIGSTE",t2="PR\u00dcFUNG",s1=.435,w1=wordW(t1,s1,7),s2=.8,w2=wordW(t2,s2,8),x1=316-w1/2,x2=280-w2/2;
    inkWord(g,t0,x1+4,236,.32,22,r,{hair:.8,dry:.18});inkWord(g,t1,x1,282,s1,7,r,{hair:.9,dry:.2,w:1.08});inkWord(g,t2,x2,366,s2,8,r,{hair:1.4,dry:.32,gap:.07,w:1.1});
    for(let i=0;i<16;i++){const k=r();g.fillStyle=css(INK,.7+r()*.3);g.fill(circ(x2-10+r()*(w2+30),350+r()*120,.8+k*k*3.2,.7+k*k*2.6))}return true}
  const L=NB.logoPath&&NB.logoPath[NB.lang];if(!L)return false;
  for(const q of L){const k=q.width/q.w,p=new Path2D();p.addPath(new Path2D(q.d),new DOMMatrix([k,0,0,k,q.x-q.width/2,q.y]));g.fillStyle=css(INK,.96);g.fill(p);g.save();g.clip(p);g.globalCompositeOperation="destination-out";
    /* dry hairs run through the strokes */
    g.lineCap="round";for(let i=0;i<26*q.width/400;i++){const x=q.x-q.width/2+r()*q.width,y=q.y+r()*q.h*k,l=20+r()*70,a=-.5+r()*.5;g.strokeStyle="rgba(0,0,0,"+(.3+r()*.5)+")";g.lineWidth=.5+r()*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}g.restore()}
  for(let i=0;i<16;i++){const k=r();g.fillStyle=css(INK,.7+r()*.3);g.fill(circ(150+r()*350,340+r()*130,.8+k*k*3.2,.7+k*k*2.6))}
  return true;
}
NB.on("langFont",()=>{logoC=null;const t=stack.find(e=>e._logo);if(t)t._logo()});
/* a card with a long text must stay on the page: then all cards of this page are written a little smaller */
{const R=NB.ui.reward,room=e=>{const w=e&&e.querySelector&&e.querySelector(".cards");if(!w||!w.firstElementChild)return e;const H=scr.clientHeight-U*8.2,low=()=>w.offsetTop+Math.max(...[...w.children].map(c=>c.offsetHeight));for(let k=.97;k>.72&&low()>H;k-=.03)w.style.fontSize=k.toFixed(2)+"em";return e};
NB.ui.reward=(r,cb)=>room(R(r,cb));/* the shop: the goods end above the Leave button */const S0=NB.ui.shop;NB.ui.shop=(r,cb)=>{const e=S0(r,cb),W=e.querySelector(".wares"),f=e.querySelector(".foot .btn");for(let k=.97;k>.7&&W&&f&&W.getBoundingClientRect().bottom>f.getBoundingClientRect().top-4;k-=.03)W.style.fontSize=k.toFixed(2)+"em";return e}}
/* ================================================================ the build page: three painted scrolls for every hero
   On top the three new skills and what every pilgrim can learn. Below them one hand scroll for each direction: one is unrolled and shows its whole road from left to right,
   the two others lie rolled up above or below it. The face of the hero walks along the road as the points go in, and the picture gets its colour behind him.
   A square changes or gives a skill, a round one makes something stronger, two on one sheet with "or" between them mean one of two, the crowns wait at the end.
   A line of ink joins a sign with the one it needs. A knot is the bond: what a direction lends to the main one. Everything the page knows comes from NB.run.build */
{const e=document.createElement("style");e.textContent=`
@property --p{syntax:"<length>";inherits:true;initial-value:0px}
#ui .s-build{background:radial-gradient(ellipse at 50% 46%,rgba(236,226,204,.94),rgba(226,214,188,.99))}
#ui .s-build>.box{left:50%;top:50%;transform:translate(-50%,-50%);width:80em;max-width:calc(100vw - 2.2em);height:auto;max-height:calc(100vh - 1em);padding:.8em 1.5em .75em;display:grid;grid-template-columns:minmax(0,1fr) 18em;grid-template-rows:auto auto auto auto;gap:.4em 1.4em}
.bdh{grid-column:1/-1;display:flex;align-items:center;gap:.9em;height:3.4em}.bdh .face{width:3.4em;height:3.4em;border-radius:50%;border:.16em solid #2b2420;flex:none}.bdh h2{font-size:1.5em;line-height:1.05;white-space:nowrap}.bdh small{color:var(--dim)}.bdn{flex:none;min-width:13.5em}
.fcs{flex:1;display:flex;align-items:center;justify-content:center;gap:.18em;min-width:0}.fcs img{width:2.3em;height:2.3em;border-radius:50%;border:.1em solid #5a5046;cursor:pointer;opacity:.72;transition:transform .1s,opacity .1s}.fcs img:hover{opacity:1;transform:scale(1.14)}.fcs img.on{opacity:1;border:.16em solid var(--cin);transform:scale(1.14)}
.bdq{flex:1;text-align:center;font-size:1.06em;line-height:1.25;padding:.3em 1em .36em;border-left:.24em solid var(--cin);background:rgba(184,50,31,.09)}
.pts{display:flex;align-items:center;gap:.7em;flex:none;min-width:17.6em;justify-content:flex-end}.pts>b{position:relative;isolation:isolate;min-width:1.9em;height:1.75em;display:grid;place-items:center;font-size:2.05em;line-height:1;color:#fff6e6;padding:0 .3em}.pts>b canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.pts>span{font-weight:700;font-size:1.08em;line-height:1.15}.pts small{display:block;font-weight:400;font-size:.8em}.pts.bump>b{animation:bdb .3s}.pts.none>b{filter:grayscale(1) brightness(1.15)}@keyframes bdb{35%{transform:scale(1.22) rotate(-3deg)}}
/* the band: three new skills, nine things for everybody */
.bds{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 1.1em}.bds h4{font-size:.92em;line-height:1.1;color:var(--red);margin:0 0 .3em}.sk3s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 .5em;height:3.4em;align-items:center}
.sk3{display:flex;align-items:center;gap:.6em;min-width:0}.sk3>div:last-child{min-width:0}.sk3 b{display:block;font-size:.96em;line-height:1.05}.sk3 span.kd{display:block;font-size:.76em;color:var(--soft);margin-top:.18em;line-height:1.05}.sk3 .kd .kdm{width:1.25em;height:1.25em;margin-right:.35em;vertical-align:-.28em}.sk3.sm1{gap:.45em}.sk3.sm1 b{font-size:.88em;line-height:1.02}.sk3.sm1 span.kd{font-size:.69em;margin-top:.14em;letter-spacing:-.01em}.sk3.sm1 .kdm{width:1.1em;height:1.1em;margin-right:.25em}.sk3.sm2 b{font-size:.79em}.kdm{width:1.3em;height:1.3em;flex:none;vertical-align:-.3em}
.cms{display:flex;gap:.55em;height:3.4em;align-items:center;padding:0 .2em .35em .2em}
/* the scrolls */
.bdt{position:relative;display:flex;flex-direction:column;gap:.52em;min-width:0;padding:0 .3em}.bru{display:flex;align-items:center;justify-content:space-between;gap:1em;font-size:.9em;line-height:1.2;height:1.35em;color:var(--soft);white-space:nowrap;margin:0 -.3em}.bru>span:last-child{display:flex;align-items:center;gap:.5em;font-weight:700;color:var(--ink)}
.spi{display:inline-flex;gap:.22em}.spi i{width:.72em;height:.72em;border-radius:50%;background:rgba(239,230,210,.7);box-shadow:inset 0 0 0 .11em #6d6154}.spi i.on{background:var(--cin);box-shadow:inset 0 0 0 .09em #6e1a0d}
.pth{position:relative;height:5em;isolation:isolate;box-shadow:0 .14em .5em rgba(60,40,15,.3);transition:height .24s cubic-bezier(.3,.1,.3,1)}.still>.pth{transition:none}.pth.opn{height:16.9em}.pw{position:absolute;left:0;top:0;width:100%;pointer-events:none;display:block}
.rod{position:absolute;top:-.32em;bottom:-.32em;left:-.36em;width:.86em;z-index:5;pointer-events:none;border-radius:.2em;background:linear-gradient(90deg,#120d0a,#4a3427 24%,#8a6648 40%,#4e3729 62%,#1c140f);box-shadow:.12em .1em .4em rgba(40,24,8,.45)}.rod::before,.rod::after{content:"";position:absolute;left:-.09em;right:-.09em;height:.42em;border-radius:.18em;background:linear-gradient(90deg,#1b120c,#a8741f 34%,#e0b45a 44%,#8f5f18 66%,#23170d)}.rod::before{top:-.1em}.rod::after{bottom:-.1em}.rod.r{left:auto;right:-.36em}
.bop{position:absolute;inset:0;height:16.9em;display:none;isolation:isolate}.opn>.bop{display:block}.pcl{position:absolute;inset:0;cursor:pointer;isolation:isolate}.opn>.pcl{display:none}
.unr>.bop{animation:unr .34s cubic-bezier(.3,.05,.35,1) both}.unr>.rod.r{animation:rro .34s cubic-bezier(.3,.05,.35,1) both}@keyframes unr{from{clip-path:inset(-1em 97% -1em -1em)}to{clip-path:inset(-1em -1em -1em -1em)}}@keyframes rro{from{transform:translateX(calc(-1*var(--w)))}to{transform:none}}
.wet{--p:0px;transition:--p .5s cubic-bezier(.4,.1,.4,1);-webkit-mask-image:linear-gradient(90deg,#000 calc(var(--p) - 3.4em),transparent calc(var(--p) + 1em));mask-image:linear-gradient(90deg,#000 calc(var(--p) - 3.4em),transparent calc(var(--p) + 1em))}
.pcl:hover::after,.pcl.foc::after{content:"";position:absolute;inset:0;border:.16em solid var(--cin);z-index:3;pointer-events:none}.pcl:hover::after{border-color:#7c6f5e}
.em{position:relative;flex:none;width:2.8em;height:2.8em}.em canvas{width:100%;height:100%;display:block}.pn{position:absolute;right:-.45em;bottom:-.3em;min-width:1.55em;text-align:center;font-size:.86em;font-weight:700;line-height:1.4;padding:0 .25em;color:var(--lt);background:#2b2420;border:.1em solid var(--pap);border-radius:.8em}.pn.z{background:#cfc4ae;color:#3a322b}
.pti{position:absolute;display:flex;align-items:center;gap:.8em;left:1.3em;right:1.2em;top:.5em;height:3em;z-index:2}.pcl .pti{top:1em}.pt1{flex:1;min-width:0}.pt1 h4{font-size:1.14em;line-height:1.08}.pt1 p{font-size:.8em;line-height:1.14;color:var(--soft);font-style:italic}.pt1.tight h4{font-size:1em}.pt1.tight p{font-size:.74em;line-height:1.08}.pcl .pt1{flex:0 1 19.5em;min-width:13em}
.rol{display:inline-block;font-size:.72em;font-weight:700;line-height:1.4;padding:.02em .55em .08em;margin-left:.6em;vertical-align:.12em;white-space:nowrap;border-radius:.16em .28em .14em .24em;color:#fff6e6;background:var(--cin);box-shadow:inset 0 0 0 .08em #6e1a0d}.rol.s{color:#2b2420;background:rgba(239,230,210,.75);box-shadow:inset 0 0 0 .1em #5a5046}.rol:empty{display:none}
.mns{display:flex;align-items:center;flex:1;justify-content:space-evenly;min-width:max-content}.mns canvas{width:1.95em;height:1.95em;display:block}.mns span{display:flex;gap:.12em}.mns.all canvas{width:1.72em;height:1.72em}
/* the bond */
.bnd{position:relative;display:flex;align-items:center;gap:.6em;width:14.6em;flex:none;min-width:0;cursor:pointer}.bnd .em{width:2.5em;height:2.5em}.bnd .kn{position:absolute;left:-.7em;bottom:-.8em;width:1.8em;height:2.4em;display:none}.bnd.on .kn{display:block}.bnd>div:last-child{min-width:0}.bnd small{display:flex;align-items:center;gap:.5em;font-size:.76em;line-height:1.15;color:var(--soft);white-space:nowrap}.bnd b{display:block;font-size:.94em;line-height:1.06;margin-top:.12em;color:#5a5046}.bnd.on b{color:var(--ink)}.bnd.nom{opacity:.72}.bnd .spi i{width:.66em;height:.66em}.bnd .ony{font-style:normal;font-weight:700;color:#fff6e6;background:var(--cin);padding:0 .45em .05em;border-radius:.16em .24em .14em .2em}
.bnd.foc::after,.bop .bnd:hover::after{content:"";position:absolute;inset:-.3em -.5em;border:.15em solid var(--cin);border-radius:.4em .3em .5em .34em;pointer-events:none}.bnd.tied .em{animation:nhit .5s}
/* the road with its stones: how many points open the signs under it */
.mst{position:absolute;width:1.5em;height:1.5em;margin:-.75em 0 0 -.75em;display:grid;place-items:center;font-size:1em;z-index:1}.mst.go{width:.7em;height:.7em;margin:-.35em 0 0 -.35em}.mst b{font-size:.82em;line-height:1;color:#5f5548}.mst::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:.42em .5em .36em .46em;background:#d9ccb0;box-shadow:inset 0 0 0 .1em #8d806c}.mst.on b{color:#fff6e6}.mst.on::before{background:#2b2420;box-shadow:inset 0 0 0 .1em #14110f}.mst.nxt b{color:var(--red)}.mst.nxt::before{background:#fbf4e4;box-shadow:inset 0 0 0 .14em var(--cin)}
.msl{position:absolute;z-index:1;white-space:nowrap;font-size:.76em;line-height:1.2;padding:.02em .5em .1em;margin-top:-.66em;color:var(--soft);background:var(--strip);border-radius:.3em}.msl b{color:var(--red)}.msl:empty{display:none}
.wk{position:absolute;width:2em;height:2em;margin:-1.08em 0 0 -1em;border-radius:50%;border:.13em solid #2b2420;background:var(--pap);z-index:2;pointer-events:none;transition:left .5s cubic-bezier(.4,.1,.4,1);box-shadow:0 .1em .3em rgba(40,24,8,.5)}
.vei{position:absolute;top:4.95em;bottom:.45em;right:0;z-index:3;pointer-events:none;display:none;place-items:center;background:linear-gradient(90deg,rgba(240,231,212,0),rgba(240,231,212,.8) 9%,rgba(240,231,212,.84))}.vei span{font-weight:700;font-size:.98em;line-height:1.2;color:var(--soft);background:var(--strip);padding:.35em 1em .42em;border-radius:.3em;box-shadow:0 0 0 .08em rgba(90,72,48,.4);max-width:22em;text-align:center}.bop.sup .vei{display:grid}
.or{position:absolute;transform:translate(-50%,-50%);font-size:.76em;font-style:italic;font-weight:700;line-height:1;padding:.16em .55em .24em;background:var(--pap);border-radius:.7em;box-shadow:0 0 0 .09em #3a322b;z-index:1;pointer-events:none}
.ln{position:absolute;z-index:0;pointer-events:none}.ln.w{clip-path:inset(0 100% 0 0);transition:clip-path .2s}.ln.w.on{clip-path:inset(0 0 0 0);transition:clip-path .45s cubic-bezier(.4,.1,.4,1)}.ln.hott{filter:drop-shadow(0 0 .16em rgba(184,50,31,.95)) drop-shadow(0 0 .1em rgba(184,50,31,.9))}
.ndx{position:relative;cursor:pointer;width:2.9em;height:2.9em;flex:none;isolation:isolate}.bop>.ndx{position:absolute;margin:-1.45em 0 0 -1.45em;z-index:1}.ndx>canvas{position:absolute;inset:-.28em;width:calc(100% + .56em);height:calc(100% + .56em);display:block;transition:transform .1s}.ndx.k3{width:3.1em;height:3.1em}.bop>.ndx.cr{width:3.1em;height:3.1em;margin:-1.55em 0 0 -1.55em}.bop>.ndx.cr.one{width:4.2em;height:4.2em;margin:-2.1em 0 0 -2.1em}.ndx.cm{width:2.14em;height:2.14em}
.ndx::before{content:"";position:absolute;inset:-.66em;z-index:-1;opacity:0;border-radius:50%;background:radial-gradient(circle,rgba(222,160,44,.95) 40%,rgba(214,140,40,.42) 58%,rgba(200,120,40,0) 72%);pointer-events:none}.bop>.ndx.can::before{animation:bdg 1.1s ease-in-out infinite alternate}.bds .ndx.can::before{opacity:.42}@keyframes bdg{from{opacity:.4}to{opacity:1}}
.ndx.foc>canvas,.ndx:hover>canvas{transform:scale(1.09)}.ndx::after{content:"";position:absolute;inset:-.32em;border:.17em solid var(--cin);border-radius:.42em .3em .5em .34em;opacity:0;pointer-events:none}.ndx.rd::after,.ndx.cm::after{border-radius:50%}.ndx.foc::after{opacity:1}.ndx.par::after{opacity:1;border-style:dashed;border-color:#a8701a}
.ndx .key{bottom:auto;top:-.55em;left:auto;right:-.8em;transform:none;font-size:.6em;min-width:1.7em;z-index:1}.ndx.k3 .key{top:auto;bottom:-.45em;left:50%;right:auto;transform:translateX(-50%);font-size:.74em}.ndx.lock .key,.ndx.dim .key{opacity:.7}
.rk{position:absolute;left:50%;bottom:-.42em;transform:translateX(-50%);display:flex;gap:.2em;padding:.1em .22em;background:rgba(239,230,210,.92);border-radius:.2em;z-index:1}.rk i{width:.6em;height:.6em;border-radius:.12em .18em .1em .16em;box-shadow:inset 0 0 0 .1em #6d6154;background:rgba(239,230,210,.6)}.rk i.on{background:var(--cin);box-shadow:inset 0 0 0 .08em #6e1a0d}.rk i.new{animation:stp .3s cubic-bezier(.3,.1,.4,1.3)}@keyframes stp{0%{transform:scale(3.2) rotate(-24deg);opacity:0}55%{transform:scale(.8)}100%{transform:none}}.lock .rk i{box-shadow:inset 0 0 0 .1em #8d806c}.ndx.k3 .rk{display:none}.ndx.cm .rk{gap:.13em}.ndx.cm .rk i{width:.52em;height:.52em}
.nmx{position:absolute;left:50%;top:calc(100% + .5em);transform:translateX(-50%);width:8.75em;font-size:.735em;line-height:1.04;font-weight:700;text-align:center;color:#3a322b;text-shadow:0 0 .22em #f3ebd9,0 0 .22em #f3ebd9,0 0 .3em #f3ebd9;overflow-wrap:break-word;hyphens:auto}.nmx.sm1{font-size:.67em;width:9.7em;line-height:1.02}.nmx.sm2{font-size:.62em;width:10.6em;line-height:1}.lock .nmx{color:#63584a;font-weight:400}.can .nmx{color:var(--ink)}.dim .nmx{color:#4d443a;font-weight:400}.full .nmx{color:var(--ink)}
.fl2{flex:none;cursor:pointer;font-size:.86em;font-weight:700;color:var(--soft);padding:.24em .9em .3em;border-radius:.2em .3em .18em .26em;background:rgba(239,230,210,.7);box-shadow:inset 0 0 0 .1em #7c6f5e;max-width:11.4em;text-align:center;line-height:1.1}.fl2.foc,.fl2:hover{background:#a92c1b;color:#fff6e6;box-shadow:inset 0 0 0 .1em #6e1a0d}.fl2.off{opacity:.45;pointer-events:none}
/* what the points have made of the hero: the sum of the mastery and three numbers that run from old to new */
.bst{flex:none;padding:.1em 0 .5em;margin-bottom:.45em;border-bottom:.09em solid var(--line)}.bsm{display:flex;align-items:baseline;gap:.8em;font-size:.95em;line-height:1.2;color:var(--soft);white-space:nowrap}.bsm h4{flex:1;font-size:1.08em;color:var(--red)}.bsn{display:grid;grid-template-columns:1fr 1fr 1fr;gap:.6em;margin-top:.3em}.bsn>span{position:relative}.bsn b{display:block;font-size:1.42em;line-height:1.1}.bsn small{display:block;font-size:.76em;line-height:1.1;color:var(--dim)}.bst b{font-variant-numeric:tabular-nums;color:var(--ink);transition:color .5s}.bst b.up{color:var(--grn);transition:none}.bst b.dn{color:var(--red);transition:none}.bst .bsm b{display:inline-block}.bst b.up{animation:bdb .3s}
.bsd{position:absolute;right:.1em;top:-.1em;font-size:.86em;font-weight:700;color:var(--grn);pointer-events:none;animation:bsd 1.3s ease-out both}@keyframes bsd{0%{opacity:0;transform:translateY(.7em)}18%{opacity:1;transform:none}70%{opacity:1}100%{opacity:0;transform:translateY(-.5em)}}
.fcw{position:relative;display:block;flex:none;line-height:0}.fcw>b{position:absolute;right:-.35em;top:-.45em;min-width:1.5em;padding:0 .2em;text-align:center;font-size:.68em;line-height:1.5;color:#fff6e6;background:var(--cin);border-radius:.2em .3em .18em .26em;box-shadow:0 0 0 .1em #6e1a0d;pointer-events:none}.fcw>b:empty{display:none}
/* the words on the right */
.bdi{position:relative;grid-column:2;grid-row:2/4;display:flex;flex-direction:column;min-height:0;height:0;min-height:100%;padding:.1em 0 0 1.2em}.bdi::before{content:"";position:absolute;left:0;top:.2em;bottom:.2em;width:.09em;background:var(--line)}.bds,.bdt{grid-column:1}
.bi{flex:1;min-height:0;overflow:hidden}.bih{display:flex;gap:.8em;align-items:center}.bih canvas{width:4.2em;height:4.2em;flex:none}.bih h3{font-size:1.24em;line-height:1.08}.bih small{display:block;color:var(--dim);line-height:1.15;margin-top:.2em}.bih small.kd2{color:var(--soft);font-weight:700}.bi p{margin-top:.6em!important;font-size:.98em;line-height:1.36;color:var(--soft)}.bi .fx{display:flex;flex-wrap:wrap;gap:0 1em;font-size:.86em;color:var(--dim);margin-top:.5em}#ui .bi p.nds{font-size:.9em;color:var(--dim)}#ui .bi .hd{font-size:1.02em;line-height:1.15;color:var(--red);margin-top:.9em}
.lgd{display:grid;grid-template-columns:2.5em 1fr;gap:.42em .7em;align-items:center;margin-top:.5em}#ui .bi .lgd p{margin:0!important;font-size:.92em;line-height:1.24}.lgd>span{display:grid;place-items:center;height:2.1em}.lgd canvas{width:2.1em;height:2.1em}.lgd .glo{border-radius:50%;background:radial-gradient(circle,rgba(222,160,44,.95) 48%,rgba(214,140,40,.4) 62%,rgba(200,120,40,0) 74%)}.lgd .glo canvas{width:1.75em;height:1.75em}.lgd .or{position:static;transform:none}#ui .hwl p{margin-top:.32em!important;font-size:.92em;line-height:1.26}
.ab2{margin-top:.65em;padding-left:.75em;border-left:.2em solid #b9ae9c}.ab2.nw{border-color:var(--cin)}.ab2 small{display:flex;align-items:center;gap:.4em;color:var(--dim);line-height:1.2}.ab2 h4{font-size:1.02em;line-height:1.15}.ab2 p{margin-top:.15em!important;font-size:.91em;line-height:1.3}.ab2.od h4,.ab2.od p,#ui .ab2.od p b{color:var(--dim)}.ab2.od p{font-size:.86em}.bi.cut .od p{display:none!important}
.bw{min-height:1.5em;font-weight:700;color:var(--red);line-height:1.2;padding:.35em 0 .3em}.bw.ok{color:var(--grn)}.bw.shk{animation:shake .28s}.bhk{font-size:.86em;color:var(--soft);display:flex;flex-wrap:wrap;gap:.36em 1.1em;padding-bottom:.1em}.bhk>span{display:flex;align-items:center;gap:.45em;white-space:nowrap}.bhk .kc{min-width:2em;text-align:center}
#ui .s-build .foot{grid-column:1/-1;margin:.1em 0 0;gap:.8em}#ui .s-build .foot .btn{height:2.45em;min-width:9.5em}
.spl{position:absolute;z-index:4;pointer-events:none;width:7.4em;height:7.4em;margin:-3.7em 0 0 -3.7em;mix-blend-mode:multiply;animation:spl .55s ease-out both}@keyframes spl{0%{transform:rotate(var(--r)) scale(.32);opacity:1}45%{opacity:.95}100%{transform:rotate(var(--r)) scale(1.12);opacity:0}}.spl.big{width:13em;height:13em;margin:-6.5em 0 0 -6.5em;animation-duration:.8s}
.ndx.hit>canvas{animation:nhit .24s}@keyframes nhit{0%{transform:scale(.8)}60%{transform:scale(1.14)}100%{transform:none}}

/* the three slots in the fight */
.xcon{left:calc(50% + 19.9em);bottom:.72em;height:4.75em;display:none}#ui .xcon{position:absolute}.hasx .xcon{display:block}.xs{position:absolute;top:.66em;width:3.05em;height:3.05em;--i:0}.xs:nth-of-type(1){left:.75em}.xcon{display:none}.hasx .xcon{display:flex;gap:.37em;padding:.66em 0 0 .95em}#ui .xs{position:relative;top:auto;left:auto;flex:none}.xs .key{bottom:-.5em;font-size:.72em}.xkd{position:absolute;left:-.32em;top:-.36em}.xkd .kdm{width:1.24em;height:1.24em;display:block}.hasx .finds{bottom:6.4em}
.kdl{color:var(--soft)!important;align-items:center;gap:.4em!important}
/* title and hero list */
.menu .nfree{right:.75em;top:50%;margin-top:-.85em}.bdgo .nfree{position:static;margin:0 -.1em}.nfree{position:absolute;right:-.7em;top:-.55em;min-width:1.7em;padding:0 .35em;text-align:center;font-weight:700;font-size:.92em;line-height:1.6;color:#fff6e6;background:var(--cin);border-radius:.2em .3em .18em .26em;box-shadow:0 0 0 .1em #6e1a0d,0 .12em .3em rgba(60,20,6,.4);transform:rotate(-4deg)}.nfree:empty{display:none}
.bdrow{display:flex;align-items:center;justify-content:space-between;margin:-.35em 0 .75em;gap:.3em}.bdrow .nw3{display:flex;gap:.4em}.bdrow .ab .tile{width:2.35em;height:2.35em}.bdrow .ab.un .tile{filter:grayscale(.85) opacity(.62)}.bdrow .ab .kdm{position:absolute;left:-.3em;top:-.3em;width:1.05em;height:1.05em}.bdgo{display:flex;align-items:center;gap:.5em;cursor:pointer;padding:.25em .55em .3em .3em;white-space:nowrap;border-radius:.25em}.bdgo:hover{background:rgba(60,46,30,.1)}.bdgo>.lb2{font-weight:700;font-size:.95em;display:flex;align-items:center;gap:.35em}
.pds{display:flex;gap:.42em}.pd{position:relative;width:1.95em;height:1.95em}.pd img{width:100%;height:100%;display:block}.pd b{position:absolute;right:-.4em;bottom:-.3em;min-width:1.5em;text-align:center;font-size:.74em;line-height:1.36;color:var(--lt);background:#2b2420;border:.1em solid var(--pap);border-radius:.7em}.pd b.z{background:#cfc4ae;color:#3a322b}.pd.mn b{background:var(--cin)}
/* pause: the build of this journey */
.pbl{display:flex;flex-wrap:wrap;gap:.08em .75em;margin:-.15em 0 .55em;font-size:.88em;line-height:1.3}.pbl span{display:inline-flex;align-items:center;gap:.3em}.pbl .tile{width:1.5em;height:1.5em}.pbl b{font-weight:700}.pbl i{font-style:normal;color:var(--red);font-weight:700}#ui .pbh{font-weight:700;font-size:.92em;color:var(--soft);margin:.1em 0 .2em}
.two2{display:grid;grid-template-columns:1fr 1fr;gap:.6em;margin-top:.45em}#ui .two2 .btn{min-width:0;padding:0 .5em;gap:.5em}.mov{color:var(--grn)!important;font-weight:700}
.signs .hsg{margin:.3em 0;gap:.75em}.signs .hsg .tile{width:2.35em;height:2.35em}.signs .hsg p{line-height:1.18}.signs .hsg p b{display:block;font-size:1.06em}.signs h4{margin:.2em 0 .25em!important}.bseal{color:#fff6e6;background:var(--cin);border-radius:.12em .18em .1em .15em;box-shadow:inset 0 0 0 .05em #6e1a0d;display:grid;place-items:center}.hbp{margin-top:1em!important}#ui .hbp .bseal,#ui .toast .bseal{flex:none;width:1.7em;height:1.6em;font-size:1.35em;color:#fff6e6}
/* the end of a journey */
.gtot .bseal{position:relative;display:grid;place-items:center;min-width:1.9em;height:1.7em;font-size:2em;font-weight:700;color:#fff6e6;background:var(--cin);border-radius:.12em .18em .1em .15em;box-shadow:inset 0 0 0 .05em #6e1a0d;padding:0 .25em}.gtot .bseal.tick{animation:bdb .22s}.gtot small.gx{align-self:center;margin:0;font-size:1.02em;color:var(--soft);text-align:left;line-height:1.25}
.gbr{display:flex;align-items:center;justify-content:center;gap:.7em;margin:.2em auto .35em;width:25em;max-width:100%}.gbb{position:relative;flex:1;height:.72em;border-radius:.2em .3em .18em .26em;background:rgba(60,46,30,.16);box-shadow:inset 0 0 0 .1em #6d6154;overflow:hidden}.gbb i{position:absolute;left:0;top:0;bottom:0;background:#2b2420}.gbb i.nw{background:var(--cin);transition:width .16s}.gbr>b{font-variant-numeric:tabular-nums;font-size:1.05em}
.gnx{min-height:1.5em;font-size:1.02em;line-height:1.3;color:var(--soft);opacity:0;transition:opacity .3s}.gnx.in{opacity:1}.gnx b{color:var(--ink)}.gnx i{margin:0 .35em}.gnx small{margin-right:.6em;font-size:.94em}
/* the hero list: how far each one has come */
.hpt{position:absolute;right:1.8em;bottom:.3em;display:flex;flex-direction:row-reverse;align-items:center;min-width:5.4em;text-align:right;font-size:.78em;line-height:1.1;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap}.hpt u{position:relative;width:2.6em;height:.36em;margin-right:auto;border-radius:.1em;background:rgba(60,46,30,.2);overflow:hidden;text-decoration:none}.hpt u i{position:absolute;left:0;top:0;bottom:0;background:#2b2420}.hpt u i.fr{background:var(--cin)}.hrow .hfr{position:absolute;left:.1em;top:-.02em;min-width:1.5em;padding:0 .25em;text-align:center;font-size:.76em;line-height:1.45;color:#fff6e6;background:var(--cin);border-radius:.2em .3em .18em .26em;box-shadow:0 0 0 .1em #6e1a0d}.hrow .hfr:empty{display:none}
/* the page "How it plays": the skills of the hero and those from the build */
.chg{display:inline-block;margin-left:.5em;padding:0 .4em;font-size:.7em;font-weight:700;line-height:1.45;color:#fff6e6;background:var(--cin);border-radius:.16em .24em .14em .2em;vertical-align:.12em}.nsb{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 1.4em;margin-top:.3em}.nsb .sh{grid-column:1/-1;margin:.2em 0 .25em;border-bottom:.08em solid var(--line)}#ui .cmg.hasb{max-height:calc(100vh - 17.4em)}.cmw.nsk{grid-template-columns:3.3em 1fr;align-items:start}.cmw.nsk .nt{position:relative;width:2.2em}.cmw.nsk .tile{width:2.2em;height:2.2em}.cmw.nsk .kdm{position:absolute;right:-.45em;top:-.3em;width:1.1em;height:1.1em}.cmw.nsk.un .tile{filter:grayscale(.85) opacity(.6)}.cmw.nsk .kc{font-size:.68em;margin-right:.5em;vertical-align:.1em}
`;document.head.append(e)}
const bdSkin={n:15};
const deskN=()=>NB.run.build;
/* what a node touches: the slot of the skill, or one of the two mouse buttons for a changed move */
const touch=n=>n.slot!==undefined?n.slot:n.form?{L:0,H:1}[Object.keys(n.form)[0].slice(-1)]??null:null;
const nodeDef=(id,k)=>{const B=NB.builds[id],m=/^bond(\d)$/.exec(k);return B&&(m?(B.bonds||[])[m[1]]:(B.nodes||[]).find(n=>n.id===k))||null};
/* nodes and bonds that change skills and moves, in the order of the engine: [definition, id] */
const defsOf=B=>[...(B.nodes||[]).map(d=>[d,d.id]),...(B.bonds||[]).map((d,i)=>[d,"bond"+i])].filter(q=>q[0]);
const bdStub=(id,pk)=>({cls:id,def:NB.classes[id],mods:C.baseMods(),vars:{},build:pk||{},abs:[],forms:NB.forms[id],res:0,resMax:100,statuses:[],hp:1,maxHp:1});
const valsOf=(d,r)=>{const o={};for(const k in d.v||{})o[k]=Math.round((d.v[k][0]+d.v[k][1]*(r-1))*1000)/1000;return o};
/* a skill as it is with these picks {id:rank} */
function skillWith(id,slot,pk){
  const B=NB.builds[id],base=slot>5?(B.skills||[])[slot-6]:NB.classes[id].abilities[slot];if(!base)return null;const a=C.ownAb(base,slot),h=bdStub(id,pk);
  for(const[d,k]of defsOf(B))if(d.change&&d.slot===slot&&pk[k])try{d.change(a,valsOf(d,pk[k]),h)}catch(x){}return a}
/* a blow of a mouse button as it is with these picks */
function formWith(id,key,pk){
  const F=NB.forms[id],B=NB.builds[id];let m=F&&(F.moves||{})[key];if(!m)return null;let o={name:m.name,desc:m.desc||"",base:m};
  if(B)for(const[d,k]of defsOf(B))if(d.form&&d.form[key]&&pk[k])try{const f=d.form[key],p=typeof f==="function"?f(m,valsOf(d,pk[k]),bdStub(id,pk)):f;o={name:p.name||o.name,desc:p.desc!==undefined?p.desc:o.desc,base:m,changed:1}}catch(x){}return o}
/* the picks that count now, bonds too: those of the hero on the road, else what is written in the save */
const picksNow=id=>{const s=NB.run.state,o={};if(s&&!s.ended&&NB.hero&&NB.hero.cls===id){for(const l of s.lessons)o[l.id]=l.level;return o}if(deskN())for(const l of deskN().active(id))o[l.id]=l.level;return o};

/* ---- painting ---- */
const ndC=new Map();
/* icon in its frame. shape sq rd cr; look full, can, dim, lock */
function nodePic(icon,px,shape,look,col){
  const k=[iconKey(icon),px,shape,look,col].join();let c=ndC.get(k);if(c)return c;if(ndC.size>420)ndC.clear();c=cv(px);const g=c.getContext("2d"),z=px/76,r=NB.rng(hash(shape+look)+3);g.scale(z,z);g.translate(6,6);      /* 64 for the picture, 6 around it for the brush */
  const round=shape==="rd",P=round?circ(32,32,29.4):SLOT;
  g.fillStyle=css(PAPER);g.fill(P);g.save();g.clip(P);g.imageSmoothingQuality="high";g.drawImage(NB.icons.get(icon,192),0,0,64,64);
  if(look==="dim"||look==="lock"){g.globalCompositeOperation="saturation";g.fillStyle=look==="dim"?"rgba(128,128,128,.78)":"#808080";g.fillRect(0,0,64,64);g.globalCompositeOperation="source-over";g.fillStyle=look==="dim"?"rgba(236,226,204,.34)":"rgba(236,226,204,.62)";g.fillRect(0,0,64,64)}
  else if(look==="can"){g.fillStyle="rgba(240,230,206,.16)";g.fillRect(0,0,64,64)}g.restore();
  const crown=shape==="cr",ink=look==="lock"?"#a89c88":look==="dim"?"#7c7163":look==="can"?"#a8701a":INK,W=(look==="lock"?2.4:look==="dim"?2.8:look==="can"?4.2:5)*(crown?1.12:1);
  const edge=(col,w,sd)=>{const q=NB.rng(sd);if(round){const L=[],a0=2.2+sd%3;for(let i=0;i<=18;i++){const a=a0+i/18*6.2,d=30+Math.sin(i*1.7)*.5;L.push([32+Math.cos(a)*d,32+Math.sin(a)*d,(i===0?.6:i===18?.4:1+Math.sin(i*1.1)*.28)*w])}hairs(g,q,L,col,{dry:.22,gap:.02,s:.8});if(look==="full")hairs(g,q,L,col,{dry:.05,gap:0,s:.8,a:.8})}
    else inkFrame(g,3.2,3.2,57.6,57.6,w,col,q,{e:1.6,dry:look==="full"?.06:.14,gap:.012,bottom:1.2})};
  if(look==="full"){edge(INK,W+(crown?2.6:0),7);edge(css(mix(crown?"#c08a1e":col||INK,INK,crown?.04:.22)),W*(crown?.72:.42),8)}else edge(ink,W,7);
  if(crown){/* three small peaks sit on the frame */const q=look==="full"?"#c08a1e":look==="can"?"#a8701a":look==="dim"?"#7c7163":"#a89c88";g.fillStyle=css(look==="lock"?"#e2d7bf":look==="dim"?"#d9ccb0":q);const p=P2("M18 4L20 -5L26.5 -.6L32 -6L37.5 -.6L44 -5L46 4Z");g.fill(p);contour(g,p,1.7,look==="full"?INK:q,1)}
  ndC.set(k,c);return c}
/* a splash of ink, three of them, painted once */
const splU=[];
function splash(i){if(splU[i])return splU[i];const c=cv(256),g=c.getContext("2d"),r=NB.rng(60+i*7);g.translate(128,128);
  for(let k=0;k<34;k++){const a=k/34*6.283+(r()-.5)*.24,d=52+r()*r()*66,l=10+r()*28,w=2+r()*r()*11;hairs(g,r,[[Math.cos(a)*(d-l),Math.sin(a)*(d-l),w*.4],[Math.cos(a)*d,Math.sin(a)*d,w],[Math.cos(a)*(d+l*.2),Math.sin(a)*(d+l*.2),w*.8]],r()<.2?CIN:INK,{dry:.2,s:1});g.fillStyle=css(r()<.24?CIN:INK,.9);g.fill(circ(Math.cos(a)*(d+l*.4),Math.sin(a)*(d+l*.4),w*.46,w*.42))}
  const P=[];for(let k=0;k<=20;k++){const a=k/20*6.283+i;P.push([Math.cos(a)*62,Math.sin(a)*62,14+Math.sin(k*2.1)*6])}hairs(g,r,P,INK,{dry:.5,gap:.1,s:1.2,a:.75});return splU[i]=c.toDataURL()}
/* the measures of an open scroll in em: the road on top, two lanes of signs, one sign alone in the middle */
const SC={h:16.9,c:5,road:4.22,up:6.56,lo:12.72,mid:9.4,or:10.52,x0:1.5,x1:2.3};
/* a direction as a picture: far mountains, the road, the sun behind the crowns. wet=0: pale ink on paper; wet=1: the same in the colour of the direction and with the road in ink */
function scene(c,p,w,h,d,wet,X,closed){
  c.width=Math.round(w*d);c.height=Math.round(h*d);c.style.height=h+"px";const g=c.getContext("2d"),u=U/16,pc=PIG[p.school]||INK2,seed=hash(p.id||p.name);g.scale(d,d);
  if(!wet){g.fillStyle="#f3ebd9";g.fillRect(0,0,w,h);g.globalAlpha=.55;g.fillStyle=paperFill(g,u,seed);g.fillRect(0,0,w,h);g.globalAlpha=1;const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,"rgba(120,90,50,.13)");G.addColorStop(.12,"rgba(120,90,50,0)");G.addColorStop(.88,"rgba(120,90,50,0)");G.addColorStop(1,"rgba(120,90,50,.16)");g.fillStyle=G;g.fillRect(0,0,w,h)}
  g.save();g.globalCompositeOperation="multiply";const sx=closed?w*.93:X(8),sy=closed?h*.52:SC.mid*U,sr=closed?h*.36:4.7*U;
  if(wet){const G=g.createRadialGradient(sx,sy,sr*.2,sx,sy,sr);G.addColorStop(0,"rgba(214,150,40,.34)");G.addColorStop(.82,"rgba(204,136,30,.3)");G.addColorStop(.95,"rgba(196,124,24,.16)");G.addColorStop(1,"rgba(196,124,24,0)");g.fillStyle=G;g.fill(circ(sx,sy,sr))}
  else if(!closed){const r=NB.rng(seed+1),L=[];for(let i=0;i<=26;i++){const a=2.4+i/26*6.1;L.push([sx+Math.cos(a)*sr,sy+Math.sin(a)*sr,(1.2+Math.sin(i*.9)*.7)*u*1.7])}hairs(g,r,L,"#a4977f",{dry:.5,gap:.1,s:.8*u,a:.6})}
  for(let k=0;k<3;k++){const r=NB.rng(seed+k*31),f=[r()*6,r()*6,r()*6],P=new Path2D(),top=h*(closed?.2+.16*k:.3+.13*k),amp=h*(closed?.42:.3-.05*k),b=h*(closed?1:.9+.05*k);P.moveTo(0,b);
    for(let i=0;i<=120;i++){const t=i/120,q=t*(5+k*1.7),e=Math.abs(Math.sin(q*1.35+f[0]))*.62+Math.abs(Math.sin(q*2.9+f[1]))*.26+Math.sin(q*9+f[2])*.035+(r()-.5)*.022;P.lineTo(t*w,top+amp*(1-e)-h*.1*t)}P.lineTo(w,b);P.closePath();
    const G=g.createLinearGradient(0,top-h*.08,0,b),a=wet?[.17,.2,.24][k]:[.07,.075,.08][k],m=wet?pc:"#6a5f50";G.addColorStop(0,css(m,a));G.addColorStop(.45,css(m,a*.45));G.addColorStop(1,css(m,0));g.fillStyle=G;g.fill(P)}
  if(!closed){const r=NB.rng(seed+77);for(let i=0;i<7;i++){const x=w*(.06+.88*r()),y=h*(.5+.42*r()),l=(4+r()*6)*U;hairs(g,r,[[x-l/2,y,2*u],[x-l*.2,y-3*u,7*u],[x+l*.2,y+2*u,8*u],[x+l/2,y,2*u]],wet?pc:"#8d806c",{dry:.7,gap:.2,s:1.4*u,a:wet?.16:.1})}}
  g.restore();
  if(!closed){/* the road: a dry stroke, or a wet one in ink */const r=NB.rng(seed+5),L=[],a=X(1)-.6*U,z=w-1.2*U,n=22;for(let i=0;i<=n;i++){const t=i/n;L.push([lerp(a,z,t),SC.road*U+Math.sin(i*1.9+seed%7)*1.3*u,(wet?6.4:3.4)*u*(i===0||i===n?.5:.8+.35*r())])}hairs(g,r,L,wet?mix(INK,pc,.12):"#a4977f",{dry:wet?.08:.12,gap:wet?.02:.16,s:.9*u,m:6})}
  if(!wet){/* silk above and below */const b=(closed?.34:.42)*U,r=NB.rng(seed+9);for(const y of[0,h-b]){g.fillStyle=css(mix(pc,"#8a6a3c",.22),.72);g.fillRect(0,y,w,b);g.fillStyle="rgba(250,240,214,.34)";for(let x=.5*U;x<w;x+=.9*U)g.fill(circ(x,y+b/2,b*.17,b*.17));const q=y?y:b;hairs(g,r,[[0,q,1.5*u],[w*.4,q+(r()-.5)*u,1.9*u],[w,q,1.4*u]],INK,{dry:.12,gap:.02,s:.7*u,a:.8})}
    g.strokeStyle="rgba(30,20,12,.75)";g.lineWidth=1.1*u;g.strokeRect(.5*u,.5*u,w-u,h-u)}}
/* the knot of a bond, tied in red silk */
const knotC={},knotDraw=(g,x,y,s)=>{const m=RIM.wax,r=NB.rng(6);g.save();g.translate(x,y);g.scale(s,s);
  for(let i=-3;i<4;i++)hairs(g,r,[[i*.7,10,2],[i*1.5,17,2.1],[i*1.9+(r()-.5)*2,26+r()*3,1.1]],mix(m[1],m[2],r()*.5),{dry:.1,s:.7});
  g.lineJoin="round";for(const[c,w]of[[css(INK,.85),5],[css(m[1]),3.1]]){g.strokeStyle=c;g.lineWidth=w;for(const[a,b]of[[-10.5,-1],[10.5,-1],[0,-11.5]])g.stroke(circ(a,b,4.6,4.6));g.beginPath();g.moveTo(0,-15);g.lineTo(0,-22);g.stroke()}
  const d=P2("M0 -11L10 -1L0 9L-10 -1Z");g.fillStyle=css(m[1]);g.fill(d);g.strokeStyle=css(INK,.85);g.lineWidth=1.5;g.stroke(d);g.strokeStyle=css(m[2],.9);g.lineWidth=1.3;g.stroke(P2("M-5 -6L5 4M5 -6L-5 4"));g.fillStyle=css(m[1]);g.fill(circ(0,11,3.2,2.8));g.strokeStyle=css(INK,.8);g.lineWidth=1.1;g.stroke(circ(0,11,3.2,2.8));g.restore()},knotPic=(c,h)=>{const d=DPR(),k=Math.round(h*U*d);c.width=Math.round(k*.75);c.height=k;if(!knotC[k]){const o=knotC[k]=cv(c.width,k),g=o.getContext("2d");knotDraw(g,c.width/2,k*.43,k/54)}c.getContext("2d").drawImage(knotC[k],0,0)};

/* ---- the page. o: cls, cb (back), ro (only to read), after (summary of a journey: three ways on) ---- */
function build(o={}){
  const G=NB.game,B=deskN(),ids=ORDER.filter(i=>NB.classes[i]).concat(Object.keys(NB.classes).filter(i=>!ORDER.includes(i))),ro=!!o.ro,aft=o.after;let cur=NB.classes[o.cls]?o.cls:NB.classes[NB.save.lastClass]?NB.save.lastClass:ids[0];
  const first=!NB.save.seen.build;if(!ro&&first){NB.save.seen.build=1;NB.persist()}
  let V=null,nodes=[],picQ=[],pathE=[],sel=null,gone=false,op=0,lane="up",W=0;const cp=aft?null:G.closePause;if(!aft)G.closePause=null;
  const back=()=>{if(cp)G.closePause=cp;close(e);o.cb&&o.cb()},once=f=>()=>{if(gone||young(e))return;gone=true;f()},road=once(()=>G.startRun(cur));
  const dirs={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"};
  const here=()=>e._pe&&e._pe.isConnected&&e._pe.offsetParent?e._pe:e._fe&&e._fe.isConnected&&e._fe.offsetParent?e._fe:null,now=()=>{const c=here();return c&&c._id?c:null};
  const e=open("build",{esc:aft?null:back,first:".bop>.ndx.can",onFocus:b=>{if(b._id){if(b._bond===undefined&&b._ln)lane=b._ln==="mid"?lane:b._ln}show(b)},tab:d=>turn(d),
    key(k){
      if(k in dirs){e._kb=1;step(dirs[k]);return true}
      if(k==="Backspace"||k==="Delete"||k==="KeyX"){const b=now();if(b)take(b);return true}
      if(k==="KeyQ"||k==="KeyE"){turn(k==="KeyQ"?-1:1);return true}
      if(k==="KeyB"&&!aft){sfx("uiClose");later(back);return true}
      if(k==="Space"||k==="Enter"||k==="NumpadEnter"){if(aft&&k!=="Space"&&!e._kb&&B.free(cur)){e._kb=1;padTo(e,e.querySelector(".opn .ndx.can")||e.querySelector(".ndx.can"));return true}if(aft&&(k==="Space"||!e._kb)){later(road);return true}const c=here();if(c&&c._fn)later(()=>c.isConnected&&c.click());return true}
      return false},
    pad(k){if(k==="x"){const b=now();if(b)take(b);return true}return false}});
  aging(e);const b=skin(el("box",e),bdSkin),H=el("bdh",b),S3=el("bds",b),T=el("bdt",b),I=el("bdi",b),ST=el("bst",I,'<div class="bsm"><h4>Mastery</h4><span><b class="v"></b> damage</span><span><b class="v"></b> health</span></div><div class="bsn"><span><b></b><small>Basic attack</small></span><span><b></b><small>Right button</small></span><span><b></b><small>Health</small></span></div>'),bi=el("bi",I),bw=el("bw",I),bk=el("bhk",I);
  const face=el("face",H,undefined,"img"),nm=el("bdn",H);face.draggable=false;
  let tip1=null;const mid=ro?el("bdq",H,"You can change your build between two journeys."):el("fcs",H),fc={};
  if(mid.classList.contains("fcs"))for(const i of ids){const w=el("fcw",mid,undefined,"span"),m=el("",w,undefined,"img");m.src=portraitUrl(i);m.draggable=false;m.addEventListener("click",()=>{if(i!==cur){sfx("uiClick");cur=i;lay()}});m._fr=el("",w,"","b");m._tip=()=>({rim:"bronze",html:"<h4>"+esc(NB.classes[i].heroName)+"</h4><p>"+esc(NB.classes[i].name)+"</p><p>"+rich(ptsOf(i))+"</p>"});fc[i]=m}
  /* the very first time one line stands where the other heroes are; it goes with the first point */
  if(first&&!ro){mid.style.display="none";tip1=el("bdq",H,"Every journey gives build points. Taking them back is always free.");mid.after(tip1)}
  const taught1=()=>{if(tip1){tip1.remove();tip1=null;mid.style.display=""}};
  const pt=el("pts",H,"<b><canvas></canvas><span></span></b><span></span>"),ptN=pt.firstChild.lastChild,ptT=pt.lastChild;pt._tip=()=>tipText("Build points",HOW);
  const key2=(k,p,t)=>"<span>"+(k?'<span class="kc ko">'+k+"</span>":"")+'<span class="kc kp">'+padMark(p)+"</span><span>"+t+"</span></span>";
  bk.innerHTML=ro?"":key2(MOUSE(0),"A","Add a point")+key2(MOUSE(1),"X","Take it back")+(mid.classList.contains("fcs")?'<span><span class="kc ko">Q</span><span class="kc ko">E</span><span class="kp">'+padMark("LB")+padMark("RB")+"</span><span>Another hero</span></span>":"");
  const f=el("foot",b);let bRe=null;
  if(aft){btn(f,"To the mountain",once(()=>G.toTitle()));btn(f,"Another hero",once(()=>G.toSelect()))}else btn(f,"Back",back,{key:"Esc"});
  if(!ro)bRe=btn(f,"Give everything back",()=>{const L=bRe.querySelector(".lb");if(!bRe._ask){bRe._ask=1;L.textContent="Press again to give all back";return}bRe._ask=0;L.textContent="Give everything back";B.reset(cur);sfx("uiClose");upd();say3("All points are back in your hand.",1)});
  if(aft)btn(f,"Walk west again",road,{primary:1,key:"Space",pad:"START"});
  const turn=d=>{if(!mid.classList.contains("fcs"))return;sfx("uiClick");taught1();cur=ids[(ids.indexOf(cur)+d+ids.length)%ids.length];lay()};
  /* html: names inside are marked by esc() */
  const sayH=(h,ok)=>{bw.innerHTML=h;cls(bw,"ok",ok);bw.classList.remove("shk");if(h&&!ok){void bw.offsetWidth;bw.classList.add("shk")}},say3=(t,ok)=>sayH(t?rich(t):"",ok);
  const at=x=>focus(e,items2(e).indexOf(x),true);
  /* the numbers of the hero. A point that is added lets them run from old to new, with soft ticks; another hero shows his at once */
  const SB=[...ST.querySelectorAll("b")],fmt=(v,i)=>i<2?"+"+Math.round(v)+"%":NB.n(Math.round(v));let sNow=null,sRun=null;ST._tip=()=>tipText("Mastery","Every point you spend gives +"+Math.round(NB.run.mastery.dmg*100)+"% damage and +"+Math.round(NB.run.mastery.hp*100)+"% health, whatever you learn with it.\nBonds are free and do not count.");
  const sPut=l=>{sNow=l;l.forEach((v,i)=>txt(SB[i],fmt(v,i)))};
  function stats(quick){const r=NB.run.state,s=B.stats(cur,ro&&r&&r.classId===cur?r.lessons:undefined),to=[s.dmg*100,s.more*100,s.light,s.heavy,s.hp],old=sRun?sRun.to:sNow;if(quick||!old){sRun=null;for(const b of SB)b.className="";sPut(to);return}
    if(!to.some((v,i)=>Math.abs(v-old[i])>.01))return;sRun={f:sNow,to,t:0,n:0};to.forEach((v,i)=>{const d=v-old[i],b=SB[i];b.className="";if(Math.abs(d)<.01)return;void b.offsetWidth;b.className=d>0?"up":"dn";{const d1=Math.round(v)-Math.round(old[i]);if(d1>0&&i>1){const q=el("bsd",b.parentElement,"+"+NB.n(d1));timed.push({s:1.3,f(){q.remove()}})}}})}
  function sTick(dt){if(!sRun)return;const r=sRun;r.t+=dt;const k=Math.min(1,r.t/.6),up=r.to[2]>r.f[2]||r.to[4]>r.f[4];sPut(r.to.map((v,i)=>k<1?lerp(r.f[i],v,1-(1-k)*(1-k)):v));if(up&&r.t>r.n*.13&&r.n<5){sfx("uiHover",{vol:.5,pitch:1+.07*r.n});r.n++}if(k>=1){sRun=null;delay(.5,()=>{if(!sRun)for(const b of SB)b.className=""})}}

  /* one sign */
  function node(par,n,shape,cl2,label){
    const x=el("ndx "+cl2,par),c=el("",x,undefined,"canvas"),d=n.kind==="node"?nodeDef(cur,n.id):null,t=n.kind==="skill"?n.slot:d?touch(d):null;x._id=n.id;x._c=c;x._sh=shape;x._t2=t;x.dataset.nav=1;
    if(t!==null)el("key",x,slotKey(t));x._rk=el("rk",x,"<i></i>".repeat(n.max));if(label)x._nm=el("nmx",x,esc(n.name));x._fn=()=>put2(x);
    x.addEventListener("mouseenter",()=>{at(x);hot(x)});x.addEventListener("mouseleave",()=>hot(null));x.addEventListener("click",()=>put2(x));x.addEventListener("contextmenu",()=>take(x));nodes.push(x);return x}
  const N=id=>V.by[id],sum=(p,below=99)=>p.nodes.reduce((a,n)=>a+(n.row<below?n.rank:0),0),grow1=i=>V.paths.reduce((a,p,j)=>a+(j===i?0:p.spent),0)<=V.sideMax;      /* can this direction still become the main one */
  const read=()=>{V=B.view(cur);V.by={};V.sideMax=V.sideMax||5;for(const n of[...V.skills,...V.common,...V.paths.flatMap(p=>p.nodes)])V.by[n.id]=n;for(const p of V.paths)if(p.bond)V.by[p.bond.id]=p.bond;
    if(ro){const o=picksNow(cur);for(const k in V.by){const n=V.by[k];n.can=false;if(n.kind==="bond")n.on=!!o[k];else if(o[k]!==undefined||NB.run.state)n.rank=o[k]||0}
      V.paths.forEach(p=>p.spent=sum(p));const w=V.paths.map(p=>p.spent),m=Math.max(0,...w);V.main=m?w.indexOf(m):-1;V.side=w.reduce((a,x)=>a+x,0)-m;V.paths.forEach((p,i)=>p.role=m?i===V.main?"main":"side":"")}
    V.paths.forEach((p,i)=>{for(const n of p.nodes){n.p=i;n.open=n.rank>0||sum(p,n.row)>=n.need&&(!n.after||!N(n.after)||N(n.after).rank>0)}})};
  const look=n=>n.kind==="bond"?n.on?"full":"dim":n.rank?"full":n.kind==="node"&&!n.open?"lock":n.can?"can":"dim";
  /* why not, in the words of this page (html) */
  function whyNot(n){
    if(n.kind==="bond")return n.on?"":"Nobody has to buy a bond. It comes by itself.";
    if(n.kind==="node"&&!n.rank){const p=V.paths[n.p],k=n.need-sum(p,n.row);if(n.row>3&&!grow1(n.p))return"Only your main direction goes further.";if(k>0)return rich(k===1?"It opens with 1 more point on the road before it.":"It opens with "+k+" more points on the road before it.");if(n.after&&N(n.after)&&!N(n.after).rank)return"Learn "+esc(N(n.after).name)+" first."}
    return n.why==="Complete."?"Nothing more to add here.":rich(n.why)}
  function put2(x){
    if(young(e)&&aft)return;const n=N(x._id);e._pe=e._pe===x?x:e._pe;at(x);if(ro){sfx("warn");say3("You can change your build between two journeys.");return}
    if(n.kind==="bond"){sfx(n.on?"uiHover":"warn");sayH(whyNot(n));return}
    const bo=V.paths.map(p=>p.bond&&p.bond.on),w=B.add(cur,x._id);if(w){sfx("warn");sayH(whyNot(n));return}
    taught1();const crown=x.classList.contains("cr");burst(x,crown);upd(x);const tied=bonds(bo);{const i=n.p,s=i!==undefined?V.paths[i].spent-1:N(x._id).rank;sfx(crown||tied?"buildCrown":"buildPoint",crown||tied?{}:{step:cl(s,0,8)})}if(!tied)say3("")}
  /* a bond that has just been tied: a splash of its own */
  function bonds(was){let t=null;V.paths.forEach((p,i)=>{if(p.bond&&p.bond.on&&!was[i])t=i});if(t===null)return false;const P=pathE[t];for(const x of[P._b0,P._b1])if(x&&x.offsetParent){burst(x.firstChild,1);x.classList.remove("tied");void x.offsetWidth;x.classList.add("tied")}show(P._b1.offsetParent?P._b1:P._b0);sayH("A bond is tied: "+esc(V.paths[t].bond.name)+".",1);return true}
  function take(x){if(ro){sfx("warn");return}const n=N(x._id);if(!n||n.kind==="bond")return;const w=B.sub(cur,x._id);if(w){sfx("warn");at(x);
      /* somebody further on the road still needs this point */
      const l=n.p!==undefined?V.paths[n.p].nodes.filter(q=>q.rank&&q.after===n.id):[],m=/^(.+) needs (\d+) points/.exec(w);sayH(l.length&&n.rank===1?esc(l[0].name)+" needs this one. Take that back first.":m?esc(m[1])+" needs "+m[2]+" points before it. Take that back first.":rich(w));return}sfx("uiClose");at(x);upd();say3("")}
  function burst(x,big){const p=T.contains(x)?T:S3,q=p.getBoundingClientRect(),r=x.getBoundingClientRect(),s=el("spl"+(big?" big":""),p,undefined,"img");p.style.position="relative";s.src=splash(Math.floor(NB.rand(0,3))%3);s.style.cssText="left:"+(r.left+r.width/2-q.left)+"px;top:"+(r.top+r.height/2-q.top)+"px;--r:"+Math.round(NB.rand(0,360))+"deg";timed.push({s:.85,f(){s.remove()}});x.classList.remove("hit");void x.offsetWidth;x.classList.add("hit")}
  /* the line to the sign it needs lights up under the pointer */
  function hot(x){for(const P of pathE){for(const l of P._ln||[]){const on=!!x&&(l.a===x._id||l.z===x._id);cls(l.c,"hott",on);cls(l.w,"hott",on)}}for(const q of nodes)cls(q,"par",!!x&&q.closest(".bop")&&N(x._id)&&N(x._id).after===q._id)}

  /* ---- one direction: its rolled up strip and its open scroll ---- */
  const X=r=>(SC.x0+(r-.5)*(W/U-SC.x0-SC.x1)/8)*U;
  function bondBox(par,p,i,nv){const n=p.bond;if(!n)return null;const x=el("bnd",par,'<div class="em"><canvas></canvas><canvas class="kn"></canvas></div><div><small></small><b>'+esc(n.name)+"</b></div>");x._id=n.id;x._bond=i;x._sm=x.querySelector("small");x._c=x.querySelector("canvas");x._kn=x.querySelector(".kn");
    if(nv){x.dataset.nav=1;x._fn=()=>put2(x);x.addEventListener("mouseenter",()=>at(x));x.addEventListener("click",()=>put2(x))}else x.addEventListener("mouseenter",v=>{v.stopPropagation();show(x)});return x}
  function direction(p,i){
    const P=el("pth",T);pathE.push(P);P._p=p;P._i=i;P._ln=[];P._sg=[];el("rod",P);
    /* rolled up */
    const c=P._cl=el("pcl",P);P._c0=el("pw",c,undefined,"canvas");c.dataset.nav=1;c._strip=i;c._fn=()=>{openP(i);const l=pathE[i]._up;if(NB.input.pad&&l.length)padTo(e,l[0],true)};c.addEventListener("click",()=>{sfx("paper",{vol:.7});openP(i);show(pathE[i]._cl)});c.addEventListener("mouseenter",()=>show(c));
    const head=(par,k)=>{const h=el("pti",par),em=el("em",h,'<canvas></canvas><span class="pn"></span>'),t=el("pt1",h,"<h4>"+esc(p.name)+'<span class="rol"></span></h4><p>'+esc(p.line||"")+"</p>");P._sg.push({em:em.firstChild,n:em.lastChild,rol:t.querySelector(".rol"),t});return h};
    const h0=head(c,0);P._mn=el("mns",h0);P._b0=bondBox(h0,p,i,0);
    /* unrolled */
    const O=P._op=el("bop",P);P._w0=el("pw",O,undefined,"canvas");P._w1=el("pw wet",O,undefined,"canvas");P._w2=el("pw",O,undefined,"canvas");const h1=head(O,1);P._b1=bondBox(h1,p,i,1);
    if(!ro){const F=el("fl2",h1,"Follow this direction");F.dataset.nav=1;F._path=i;F._fn=()=>{if(!V.free){sfx("warn");say3("You have no points left.");return}const was=Object.assign({},B.picks(cur)),bo=V.paths.map(p=>p.bond&&p.bond.on);B.suggest(cur,i);taught1();sfx("levelUp");upd();for(const x of nodes)if((N(x._id).rank||0)>(was[x._id]||0)){burst(x);mark(x,was[x._id]||0)}bonds(bo)};F.addEventListener("click",F._fn);F.addEventListener("mouseenter",()=>at(F));P._f=F}
    P._ms=[];P._up=[];P._lo=[];P._or=[];const lanes={};
    for(let r=1;r<=8;r++){
      const l=p.nodes.filter(n=>n.row===r);let duo=l.slice(0,2);if(l.length>1&&l[0].pick!==l[1].pick)/* a sign stands in the lane of the one it needs */if(duo.some((n,k)=>n.after&&lanes[n.after]===(k?"up":"lo")))duo=[duo[1],duo[0]];
      const s=el(r>1?"mst":"mst go",O,r>1?"<b>"+B.gate[r-1]+"</b>":"<b></b>"),m=el("msl",O);s._tip=()=>tipText(r>1?"Opens with "+B.gate[r-1]+" points in this direction.":"The road begins here.","");P._ms.push({s,m,r,l});
      const one=duo.length===1;duo.forEach((n,k)=>{const cr=r===8,sq=touch(nodeDef(cur,n.id)||{})!==null,ln=one?"mid":k?"lo":"up",x=node(O,n,cr?"cr":sq?"sq":"rd",(cr?"cr"+(one?" one":""):sq?"sq":"rd"),1);x._ln=ln;x._r=r;lanes[n.id]=ln;if(ln!=="lo")P._up.push(x);if(ln!=="up")P._lo.push(x)});
      if(!one&&duo.length&&duo[0].pick&&duo[0].pick===duo[1].pick){const q=el("or",O,"or");q._r=r;P._or.push(q)}}
    P._wk=el("wk",O,undefined,"img");P._wk.src=portraitUrl(cur);P._wk.draggable=false;el("vei",O,"<span>Only your main direction goes further.</span>");el("rod r",P);return P}
  function openP(i,quick){if(!pathE[i])return;cls(T,"still",quick);const P=pathE[i];if(op===i&&P.classList.contains("opn"))return;op=i;for(const q of pathE){q.classList.toggle("opn",q===P);q.classList.remove("unr")}paintP(P,1);if(!quick){P.style.setProperty("--w",(W-1.5*U)+"px");P.classList.add("unr");timed.push({s:.45,f(){P.classList.remove("unr")}})}upd()}

  /* everything for one hero */
  function lay(){
    const d=NB.classes[cur];selDef=d;read();nodes=[];pathE=[];picQ=[];sel=null;e._fe=null;e._pe=null;e._f=-1;lane="up";if(bRe){bRe._ask=0;bRe.querySelector(".lb").textContent="Give everything back"}
    face.src=portraitUrl(cur);nm.innerHTML="<h2>"+esc(d.heroName)+"</h2><small>"+esc(d.name)+"</small>";for(const i in fc)fc[i].classList.toggle("on",i===cur);
    S3.innerHTML=T.innerHTML="";
    const L1=el("",S3,"<h4>Three new skills</h4>"),L2=el("",S3,"<h4>Every pilgrim</h4>"),Q=el("sk3s",L1),K=el("cms",L2);
    for(const n of V.skills){const w=el("sk3",Q);node(w,n,"sq","k3");const k=KIND[n.skill.kind];el("",w,"<b>"+esc(n.name)+"</b>"+(k?'<span class="kd">'+kindMark(n.skill.kind)+k.t+"</span>":""))}
    for(const n of V.common)node(K,n,"rd","rd cm");
    for(const w of Q.children)for(const c of["sm1","sm2"]){const t=w.lastChild;if(t.offsetHeight>3.2*U||t.scrollWidth>t.clientWidth+1)w.classList.add(c)}
    T._ru=el("bru",T,"<span>The direction with the most points is your main one. The other two support it.</span><span></span>").lastChild;
    V.paths.forEach(direction);op=-1;W=T.clientWidth-.6*U;e._u=key();stamp();for(const P of pathE)place(P);openP(cl(V.main,0,V.paths.length-1),true);if(!pathE.length)upd();say3("");show(null);if(NB.input.pad)padTo(e,padFirst(e),true)}
  const key=()=>U+"|"+T.clientWidth+"|"+DPR();
  function stamp(){const u=U/16,d=DPR(),c=pt.querySelector("canvas"),q=c.parentElement;c.width=q.offsetWidth*d;c.height=q.offsetHeight*d;const g=c.getContext("2d"),r=NB.rng(5);g.scale(d,d);const p=sheetP(1.5*u,1.5*u,q.offsetWidth-3*u,q.offsetHeight-3*u,r,1.6*u);g.fillStyle=css(CIN,.95);g.fill(p);g.save();g.clip(p);for(let i=0;i<40;i++){g.fillStyle=r()<.5?"rgba(240,230,210,.14)":"rgba(90,10,4,.18)";g.fill(circ(r()*70*u,r()*60*u,(.8+r()*3)*u,(.6+r()*1.6)*u))}g.restore()}
  /* where everything stands; only sums, nothing has to be on the page */
  function place(P){const Y={up:SC.up,lo:SC.lo,mid:SC.mid};P._pt=0;for(const x of nodes)if(x.parentElement===P._op){x.style.left=X(x._r)+"px";x.style.top=Y[x._ln]*U+"px"}for(const q of P._or){q.style.left=X(q._r)+"px";q.style.top=SC.or*U+"px"}
    for(const m of P._ms){m.s.style.left=X(m.r)+"px";m.s.style.top=m.m.style.top=SC.road*U+"px";m.m.style.left=X(m.r)+.95*U+"px"}P._wk.style.top=SC.road*U+"px";P._op.querySelector(".vei").style.left=X(4)-3.6*U+"px"}
  /* pictures of a scroll: the closed one at once, the open one when it is needed or when there is time */
  function paintP(P,all){
    const d=DPR(),pc=PIG[P._p.school]||INK2,u=U/16;if(!P._pt){P._pt=1;scene(P._c0,P._p,W,SC.c*U,d,0,X,1);const n=Math.round(2.8*U*d);for(const s of P._sg){s.em.width=s.em.height=n;s.em.getContext("2d").drawImage(nodePic({glyph:P._p.glyph,school:P._p.school},n,"rd","full",pc),0,0)}for(const b of[P._b0,P._b1])if(b)knotPic(b._kn,2.4)}
    if(!all||P._pt>1)return;P._pt=2;const h=SC.h*U;scene(P._w0,P._p,W,h,d,0,X);scene(P._w1,P._p,W,h,d,1,X);
    /* two that exclude each other lie on one sheet */
    const w2=P._w2;w2.width=W*d;w2.height=h*d;w2.style.height=h+"px";const g=w2.getContext("2d"),r=NB.rng(hash(P._p.name)),sy=4.98*U,sh=11.42*U;g.scale(d,d);for(const q of P._or){const x=X(q._r)-3.12*U,w=6.24*U,p=sheetP(x,sy,w,sh,r,1.1*u);g.save();g.shadowColor="rgba(60,40,15,.35)";g.shadowBlur=5*u*d;g.shadowOffsetY=1.5*u*d;g.fillStyle="rgba(247,240,224,.93)";g.fill(p);g.restore();g.save();g.clip(p);g.globalAlpha=.4;g.fillStyle=paperFill(g,u,q._r*40);g.fillRect(x,sy,w,sh);g.restore();g.strokeStyle="rgba(70,56,38,.55)";g.lineWidth=1.1*u;g.stroke(p)}
    for(const l of P._ln){l.c.remove();l.w.remove()}P._ln=[];const at2=id=>nodes.find(x=>x._id===id&&x.parentElement===P._op),Y={up:SC.up,lo:SC.lo,mid:SC.mid};
    for(const z of nodes){if(z.parentElement!==P._op)continue;const n=N(z._id),a=n.after&&at2(n.after);if(!a)continue;const hw=x=>(x._sh==="cr"?1.75:1.55)*U,x0=X(a._r)+hw(a),x1=X(z._r)-hw(z)-.12*U,y0=Y[a._ln]*U,y1=Y[z._ln]*U,far=z._r-a._r>1,k=4.2*u;let pts;
      if(!far)pts=[[x0,y0,k],[lerp(x0,x1,.3),y0+(y1-y0)*.12-.25*U,k*.75],[lerp(x0,x1,.7),y1-(y1-y0)*.12-.1*U,k*.9],[x1,y1,k*.55]];
      else{const solo=P._ms.slice(a._r,z._r-1).every(m=>m.l.length<2),ym=(a._ln==="up"&&z._ln==="up"?SC.up-1.78:solo&&z._ln==="lo"?SC.lo+1.35:SC.or)*U,s=1.15*U;pts=[[x0-.25*U,y0+(ym<y0?-1:1)*.5*U,k],[x0+s*.75,lerp(y0,ym,.68),k*.8],[x0+s*2.1,ym,k*.85],[x1-s*2.1,ym,k*.8],[x1-s*.75,lerp(y1,ym,.68),k*.9],[x1+.2*U,y1+(ym<y1?-1:1)*.45*U,k*.55]]}
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),X0=Math.min(...xs)-.5*U,Y0=Math.min(...ys)-.5*U,W2=Math.max(...xs)-X0+.5*U,H2=Math.max(...ys)-Y0+.5*U,lay1=(cl2,col,m,o)=>{const c=el(cl2,null,undefined,"canvas");P._w1.after(c);c.width=W2*d;c.height=H2*d;c.style.cssText="left:"+X0+"px;top:"+Y0+"px;width:"+W2+"px;height:"+H2+"px";const q=c.getContext("2d");q.scale(d,d);q.translate(-X0,-Y0);hairs(q,NB.rng(hash(a._id+z._id)),pts.map(p=>[p[0],p[1],p[2]*m]),col,o);return c};
      const w=lay1("ln w",mix(INK,pc,.14),1.35,{dry:.1,gap:.02,s:.8*u}),c=lay1("ln","#8d806c",.8,{dry:.35,gap:.08,s:.8*u});P._ln.push({c,w,a:a._id,z:z._id})}
    for(const x of nodes)if(x.parentElement===P._op)x._k=""}
  function mark(x,from){const n=N(x._id);[...x._rk.children].forEach((i,k)=>{if(k>=from&&k<n.rank){i.classList.remove("new");void i.offsetWidth;i.classList.add("new")}})}
  const pipsH=(n,m)=>'<span class="spi">'+Array.from({length:m},(_,i)=>i<n?'<i class="on"></i>':"<i></i>").join("")+"</span>",htm=(x,h)=>{if(x._h!==h){x._h=h;x.innerHTML=h}};
  const colOf=x=>{const n=N(x._id);return n.kind==="skill"?(KIND[n.skill.kind]||{c:INK2}).c:n.p!==undefined||n.kind==="bond"?PIG[V.paths[n.path].school]||INK2:CIN};
  /* after every change: looks, stamps, lines, numbers */
  function upd(hit){
    read();const d=DPR();picQ.length=0;const put=(x,n,w,sh,l,c)=>{const k=l+w;if(x._k!==k){x._k=k;picQ.push([x._c,n.icon,sh,l,c,w])}};
    for(const x of nodes){const n=N(x._id),l=look(n);if(n.p!==undefined&&n.p!==op)continue;cls(x,"can",n.can&&!ro);for(const k of["lock","dim","full"])cls(x,k,l===k);[...x._rk.children].forEach((i,j)=>i.classList.toggle("on",j<n.rank));put(x,n,Math.round(((x._sh==="cr"?x.classList.contains("one")?4.2:3.1:n.kind==="skill"?3.1:n.kind==="common"?2.14:2.9)+.56)*U*d),x._sh,l,colOf(x));
      if(x._nm&&x._f0!==U+cur){x._f0=U+cur;const q=x._nm;q.classList.remove("sm1","sm2");for(const t of["sm1","sm2"]){if(q.offsetHeight<=2.35*.735*1.04*U&&q.scrollWidth<=q.clientWidth+1)break;q.classList.remove("sm1");q.classList.add(t)}}}
    if(hit)mark(hit,N(hit._id).rank-1);
    V.paths.forEach((p,i)=>{const P=pathE[i],s=p.spent,grows=grow1(i),most=[...new Set(p.nodes.map(n=>n.pick?n.row+n.pick:n.id))].reduce((a,k)=>a+(p.nodes.find(n=>(n.pick?n.row+n.pick:n.id)===k).max),0);p.most=most;
      for(const q of P._sg){txt(q.n,s);cls(q.n,"z",!s);const t=p.role==="main"?"Main direction":p.role==="side"&&s?"Support":"";if(q.rol._r!==t){q.rol._r=t;q.rol.textContent=t}cls(q.rol,"s",p.role==="side")}
      for(const b of[P._b0,P._b1]){if(!b)continue;const n=p.bond,mn=p.role==="main";cls(b,"on",n.on);cls(b,"nom",mn);htm(b._sm,mn?"<span>Bond, only as support</span>":"<span>Bond</span>"+(n.on?'<span class="ony">On</span>':pipsH(Math.min(s,n.need),n.need)));put(b,n,Math.round(2.5*U*d),"rd",n.on?"full":"dim",PIG[p.school]||INK2)}
      if(i!==op){/* the strip shows small signs: the first three rows, the main direction all of them */
        const mn=p.role==="main",l=mn?p.nodes:p.nodes.filter(n=>n.row<4),k=[mn,...l.map(n=>n.id+look(n))].join();if(P._mk!==k){P._mk=k;P._mn.innerHTML="";cls(P._mn,"all",mn);if(P._b0)P._b0.style.display=mn?"none":"";for(let r=1;r<9;r++){const g=l.filter(n=>n.row===r);if(!g.length)continue;const w=el("",P._mn,undefined,"span");for(const n of g){const c=el("",w,undefined,"canvas"),x=nodes.find(q=>q._id===n.id);picQ.push([c,n.icon,x?x._sh:"rd",look(n)==="can"?"dim":look(n),PIG[p.school]||INK2,Math.round((mn?1.72:1.95)*U*d)])}}}return}
      /* the road */
      let r0=1;for(const m of P._ms){const on=m.r===1||sum(p,m.r)>=B.gate[m.r-1];if(on&&m.r===r0+1)r0=m.r}
      const nx=P._ms[r0],have=nx?sum(p,r0+1):0,a=B.gate[r0-1],k=nx?cl((have-a)/Math.max(1,B.gate[r0]-a),0,.8):cl((s-a)/Math.max(1,most-a),0,1),x=nx?lerp(X(r0),X(r0+1),s?k:0):lerp(X(8),W-1.75*U,k);P._wk.style.left=x+"px";P._w1.style.setProperty("--p",(s?s>=most?W+4*U:x+1.6*U:-5*U)+"px");
      for(const m of P._ms){cls(m.s,"on",m.r<=r0);const n=m.r===r0+1&&(grows||m.r<4)&&!ro;cls(m.s,"nxt",n);const q=n?B.gate[m.r-1]-sum(p,m.r):0;htm(m.m,q>0?rich(q+" more"):"")}
      cls(P._op,"sup",!grows&&p.role!=="main"&&p.nodes.some(n=>n.row>3));for(const l of P._ln)cls(l.w,"on",N(l.a).rank>0&&N(l.z).rank>0);if(P._f)cls(P._f,"off",!V.free||!p.nodes.some(n=>n.can));
      for(const q of P._sg)if(q.t.offsetParent&&q.t._u!==U){q.t._u=U;q.t.classList.remove("tight");if(q.t.offsetHeight>3.1*U)q.t.classList.add("tight")}});
    for(const P of pathE){const q=P._sg[0];if(q.t.offsetParent&&q.t._u!==U){q.t._u=U;q.t.classList.remove("tight");if(q.t.offsetHeight>3.1*U)q.t.classList.add("tight")}}
    /* pictures that are ready at once, the others some in every frame */
    for(let i=0;i<picQ.length;i++)if(sizedHas(picQ[i][1])){drawPic(picQ[i]);picQ.splice(i--,1)}
    if(T._ru)htm(T._ru,"<span>"+rich("Support "+V.side+" of "+V.sideMax)+"</span>"+pipsH(V.side,V.sideMax));
    const spent=ro?Object.values(V.by).reduce((a,n)=>a+(n.rank&&n.kind!=="bond"?n.rank:0),0):V.spent,most=Math.min(V.cap,V.points),num=ro?spent:V.free;if(pt._n!==num){pt._n=num;ptN.textContent=num;pt.classList.remove("bump");void pt.offsetWidth;pt.classList.add("bump")}
    cls(pt,"none",!ro&&!num);htm(ptT,ro?"points in this build":(num===1?"point left":"points left")+"<small>"+(spent>=V.cap?spent+" of "+V.cap+" spent. The pack is full.":spent+" of "+most+" spent")+"</small>");if(bRe)cls(bRe,"off",!spent);
    if(fc[cur]&&fc[cur]._fr)txt(fc[cur]._fr,V.free?V.free+"":"");stats(sWho!==cur);sWho=cur;if(sel)show(sel)}
  let sWho="";
  const sizedHas=i=>!!sized[iconKey(i)+192],drawPic=([c,i,sh,l,col,w])=>{if(w<8)return;c.width=c.height=w;c.getContext("2d").drawImage(nodePic(i,w,sh,l,col),0,0,w,w)};
  for(const i in fc)txt(fc[i]._fr,B.free(i)?B.free(i)+"":"");
  e._tick=dt=>{e._age+=dt;sTick(dt);if(e._u&&e._u!==key()){e._u=key();ndC.clear();W=T.clientWidth-.6*U;stamp();for(const P of pathE){place(P);P._mk=""}for(const x of nodes)x._k="";for(const P of pathE)for(const b of[P._b0,P._b1])if(b)b._k="";paintP(pathE[op]||{_pt:9},1);upd()}
    if(bi._h!==bi.clientHeight){bi._h=bi.clientHeight;fitI()}if(picQ.length){const t0=performance.now();do drawPic(picQ.shift());while(picQ.length&&performance.now()-t0<9)}else{const P=pathE.find(q=>!q._pt)||e._age>.6&&pathE.find(q=>q._pt<2);if(P)paintP(P,P._pt)}};

  /* ---- arrow keys and controller: rows from top to bottom, the nearest thing in the next one. A move into a strip unrolls it ---- */
  function step(d){
    const c=here(),vis=l=>l.filter(x=>x&&x.offsetParent),mx=x=>{const r=x.getBoundingClientRect();return r.left+r.width/2},R=[{t:"band",l:vis([...S3.querySelectorAll(".ndx")])}];
    pathE.forEach((P,i)=>{if(i!==op)R.push({t:"strip",l:[P._cl],i});else{R.push({t:"ttl",l:vis([P._b1,P._f])});R.push({t:"up",l:P._up});R.push({t:"lo",l:P._lo})}});R.push({t:"foot",l:vis([...f.querySelectorAll("[data-nav]")])});
    if(!c){padTo(e,e.querySelector(".opn .ndx.can")||e.querySelector(".opn .ndx")||e.querySelector(".ndx"));return}
    let y=R.findIndex(q=>q.l.includes(c)&&(q.t!=="up"||lane==="up"||!R.some(z=>z.t==="lo"&&z.l.includes(c))));if(y<0)y=0;
    if(d==="left"||d==="right"){const l=R[y].l,k=l.indexOf(c)+(d==="left"?-1:1);if(l[k])padTo(e,l[k]);return}
    const g=d==="down"?1:-1,x0=mx(c),near=l=>l.slice().sort((a,b)=>Math.abs(mx(a)-x0)-Math.abs(mx(b)-x0))[0];
    for(let k=y+g;R[k];k+=g){const q=R[k];if(!q.l.length||q.l.includes(c)||q.t==="ttl"&&g>0&&R[y].t!=="ttl")continue;
      if(q.t==="strip"){sfx("paper",{vol:.7});openP(q.i);const P=pathE[q.i],l=g>0?P._up:P._lo;lane=g>0?"up":"lo";if(l.length){const L=lane;padTo(e,near(l));lane=L}else padTo(e,P._f||P._b1||P._cl);return}
      if(q.t==="up"||q.t==="lo")lane=q.t;const L=lane;padTo(e,near(q.l));lane=L;return}}

  /* ---- the words on the right ---- */
  function help(){
    bi.innerHTML='<h3 class="hd" style="margin-top:0">How to read the scroll</h3><div class="lgd">'+(ro?"":'<span class="glo"><canvas></canvas></span><p>A glowing sign can be learned now.</p>')+'<span><b class="or">or</b></span><p>Two signs on one sheet: you can have only one of them.</p><span><canvas></canvas></span><p>A line of ink leads from a sign to one that needs it.</p><span><canvas></canvas></span><p>'+rich("A bond is tied by "+V.sideMax+" points in a supporting direction. It helps in every fight.")+"</p><span><canvas></canvas></span><p>"+rich("The crowns stand at the end, after "+B.gate[7]+" points in one direction.")+'</p></div><h3 class="hd">Where points come from</h3><div class="hwl"><p>'+rich(HOW).replace(/<br>/g,"</p><p>")+"</p></div>";
    const d=DPR(),c=[...bi.querySelectorAll("canvas")],s=(q,w,h=w)=>{q.width=Math.round(w*U*d);q.height=Math.round(h*U*d);return q.getContext("2d")},p=V.paths[Math.max(0,V.main)]||{},n0=(p.nodes||[])[0],cr=(p.nodes||[]).find(n=>n.row===8),pc=PIG[p.school]||INK2;
    if(ro)c.unshift(document.createElement("canvas"));let g=s(c[0],1.75);if(n0)g.drawImage(nodePic(n0.icon,c[0].width,"rd","full",pc),0,0);g=s(c[1],2.1);hairs(g,NB.rng(3),[[.1*c[1].width,.7*c[1].width,.12*c[1].width],[.5*c[1].width,.5*c[1].width,.09*c[1].width],[.9*c[1].width,.3*c[1].width,.1*c[1].width]],INK,{dry:.2,s:.8*d});knotPic(c[2],2.5);c[2].style.cssText="width:1.88em;height:2.5em";g=s(c[3],2.1);if(cr)g.drawImage(nodePic(cr.icon,c[3].width,"cr","full",pc),0,0);
    fitI()}
  /* a long text is written a little smaller; when that is not enough only the name of the old skill stays */
  const fitI=()=>{const go=m=>{bi.style.fontSize="";for(let k=.96;k>m&&bi.scrollHeight>bi.clientHeight+1;k-=.03)bi.style.fontSize=k.toFixed(2)+"em";return bi.scrollHeight<=bi.clientHeight+1};bi.classList.remove("cut");if(go(.8)||!bi.querySelector(".od"))go(.68);else{bi.classList.add("cut");go(.68)}};
  function show(x){
    if(x&&x!==sel)say3("");const foot=x&&x._id===undefined&&x._path===undefined&&x._strip===undefined;
    if(!x||foot){sel=null;help();return}
    if(x._path!==undefined){sel=x;const p=V.paths[x._path];bi.innerHTML='<div class="bih"><canvas></canvas><div><h3>'+esc(p.name)+"</h3><small>"+esc(p.line||"")+"</small></div></div><p>Spends all free points along this direction. The three new skills come first.</p>";pic2({glyph:p.glyph,school:p.school},"rd","full",PIG[p.school]);fitI();return}
    if(x._strip!==undefined){sel=x;const p=V.paths[x._strip],n=p.bond;bi.innerHTML='<div class="bih"><canvas></canvas><div><h3>'+esc(p.name)+"</h3>"+(p.role==="main"?'<small class="kd2">Main direction</small>':p.role==="side"&&p.spent?'<small class="kd2">Support</small>':"")+"<small>"+p.spent+" of "+p.most+" points</small></div></div><p>"+esc(p.line||"")+"</p>"+(n?'<div class="ab2'+(n.on?" nw":"")+'"><small><span>'+(n.on?"Its bond is tied":"Its bond as support")+"</span></small><h4>"+esc(n.name)+"</h4><p>"+rich(n.desc)+"</p></div>":"");pic2({glyph:p.glyph,school:p.school},"rd","full",PIG[p.school]);fitI();return}
    sel=x;const n=N(x._id),D=n.kind==="node"||n.kind==="bond"?nodeDef(cur,n.id):null,pk=picksNow2(),sh=x._sh||"rd";let h="",sub=[];
    if(n.kind==="skill"){const k=KIND[n.skill.kind];sub.push(k?'<small class="kd2">'+kindMark(n.skill.kind)+" "+k.t+"</small>":"");const a=skillWith(cur,n.slot,pk)||n.skill,[t,l]=abLine(a,null);h='<div class="fx">'+t.concat(l).map(q=>"<span>"+esc(q)+"</span>").join("")+"</div><p>"+rich(NB.combat.powText(a.desc||"",cur,n.slot))+"</p>"}
    else{
      const bd=n.kind==="bond",have=bd?n.on:n.rank;if(bd)sub.push('<small class="kd2">'+(n.on?"Bond, switched on":"Bond")+"</small>");else if(n.row===8)sub.push('<small class="kd2">'+(n.pick&&V.paths[n.p].nodes.filter(q=>q.row===8).length>1?"Crown. Choose one of two":"Crown of this direction")+"</small>");else if(n.pick)sub.push('<small class="kd2">Choose one of these two</small>');
      const ch=D&&(D.change||D.form)?changes(D,n,pk):[];
      if(ch.length)h=ch.map(c=>'<div class="ab2 od"><small>'+c.k+"<span>"+(have?"Before":"Now")+"</span></small><h4>"+esc(c.a.name)+"</h4><p>"+rich(c.a.desc)+'</p></div><div class="ab2 nw"><small>'+c.k+"<span>"+(have?"Changed":"Becomes")+"</span></small><h4>"+esc(c.b.name)+"</h4><p>"+rich(c.b.desc)+"</p></div>").join("");
      if(bd||!h||D.v&&Object.keys(D.v).length||ch.every(c=>c.a.desc===c.b.desc))h="<p>"+rich(n.next||n.desc)+"</p>"+h;
      if(bd){const p=V.paths[x._bond!==undefined?x._bond:n.path];h+='<p class="nds">'+(p.role==="main"?"A bond works only while its direction supports another one.":n.on?rich(n.need+" points in this direction keep it tied."):rich("It is tied by "+n.need+" points in this direction, while another one is your main direction."))+"</p>"}
      else if(n.after&&N(n.after)&&!n.rank)h+='<p class="nds">Needs '+esc(N(n.after).name)+".</p>"}
    if(n.max>1)sub.push("<small>Rank "+n.rank+" of "+n.max+"</small>");else if(n.rank)sub.push("<small>Learned</small>");
    bi.innerHTML='<div class="bih"><canvas></canvas><div><h3>'+esc(n.name)+"</h3>"+sub.join("")+"</div></div>"+h;pic2(n.icon,sh,"full",colOf(x));
    if(!bw.innerHTML&&!n.can&&!n.rank&&!ro&&n.kind!=="bond"){bw.innerHTML=whyNot(n);cls(bw,"ok",false)}
    fitI();if(e._pe===x||e._kb)hot(n.kind==="node"?x:null)}
  const picksNow2=()=>picksNow(cur);
  function pic2(i,sh,l,c){const q=bi.querySelector(".bih canvas"),w=Math.round(4.4*U*DPR());q.width=q.height=w;q.getContext("2d").drawImage(nodePic(i,w,sh,l,c),0,0)}
  /* skill or moves before and after this node */
  function changes(D,n,pk){
    const A=Object.assign({},pk),Z=Object.assign({},pk);delete A[n.id];Z[n.id]=Math.max(1,n.rank);if(D.pick)for(const q of NB.builds[cur].nodes)if(q!==D&&q.path===D.path&&q.pick===D.pick){delete Z[q.id];if(!n.rank)delete A[q.id]}const l=[];
    if(D.change&&D.slot!==undefined){const a=skillWith(cur,D.slot,A),z=skillWith(cur,D.slot,Z);if(a&&z&&(a.name!==z.name||a.desc!==z.desc))l.push({k:'<span class="kc">'+slotKey(D.slot)+"</span>",a:{name:a.name,desc:NB.combat.powText(a.desc||"",cur,D.slot)},b:{name:z.name,desc:NB.combat.powText(z.desc||"",cur,D.slot)}})}
    for(const key in D.form||{}){if(l.length>1)break;const a=formWith(cur,key,A),z=formWith(cur,key,Z);if(a&&z&&(a.name!==z.name||a.desc!==z.desc))l.push({k:marks(cur,key),a,b:z})}
    return l}
  lay();sfx("uiOpen");return e;
}
const HOW="1 point for setting out, unless you turn back.\n1 point for the first demon king of a journey, then for every second one.\n1 point for the first good deed of a journey.\n1 point for 10 perfect dodges, strikes back and broken elites in one journey.\nEvery hero collects own points. 30 points fill one main direction and leave some for support and for every pilgrim.\nThe road answers a strong build: from 7 points on more foes come, and they hit harder.";
/* the three signs of the directions with the points in them, for the hero list. The main one has a red number */
function pathDots(par,id){const V=deskN().view(id),w=el("pds",par);V.paths.forEach((p,i)=>{const c=el("pd"+(i===V.main?" mn":""),w,'<img class="" draggable="false" src="'+roundUrl({glyph:p.glyph,school:p.school},p.spent?"full":"dim",PIG[p.school])+'"><b class="'+(p.spent?"":"z")+'">'+p.spent+"</b>");c._tip=()=>({rim:"bronze",html:"<h4>"+esc(p.name)+"</h4>"+(p.role==="main"?"<p>Main direction</p>":p.bond&&p.bond.on?"<p>Support. Its bond is tied: "+esc(p.bond.name)+".</p>":p.role==="side"&&p.spent?"<p>Support</p>":"")+"<p>"+esc(p.line||"")+"</p>"})});return w}
const rdU={},roundUrl=(i,l,c)=>{const k=iconKey(i)+l;return rdU[k]||(rdU[k]=nodePic(i,96,"rd",l,c).toDataURL())};
NB.ui.build=build;
/* "12 of 30 points" of one hero, and a number as the build page writes it: small ones with a tenth, so that one point can be seen */
const dec1=v=>v<100&&Math.abs(v-Math.round(v))>.04?v.toFixed(1):NB.n(v),ptsOf=id=>{const B=deskN();return Math.min(B.cap(),B.points(id))+" of "+B.cap()+" points"};
/* the bar at the end of a journey: from the points before to the points now, and what the next ones open on the main direction */
function growBar(par,s){const B=deskN(),cap=B.cap(),p0=Math.min(cap,s.before||0),p1=Math.min(cap,s.points||0),P=el("gbr",par,'<div class="gbb"><i class="nw"></i><i></i></div><b></b>'),[w,o]=P.querySelectorAll("i"),N=el("gnx",par),n=B.next(s.classId);o.style.width=p0/cap*100+"%";
  if(n)N.innerHTML="<small>"+(n.need?n.need===1?"With 1 more point":"With "+n.need+" more points":"Within reach now")+"</small>"+n.names.map(x=>"<b>"+esc(x)+"</b>").join("<span> </span><i class=\"\">or</i>");else N.style.display="none";
  return{set(v){const x=Math.min(p1,p0+v);w.style.width=x/cap*100+"%";txt(P.lastChild,Math.round(x)+"/"+cap)},done(){N.classList.add("in")}}}
/* a point found on the road: a slip at the right side */
const found1=n=>{if(!hudOn)return;toast('<b class="bseal">+'+n+"</b><div><small>Found on the road</small><b>"+(n===1?"Build point":"Build points")+"</b></div>");sfx("buildPoint",{step:4})};
NB.on("buildPoint",e=>found1(e&&e.n||1));
/* pictures of the build of the last hero, painted while the title stands still */
warm.push(()=>{const id=NB.save.lastClass,B=NB.builds[id];if(!B)return;for(const i of[...(B.skills||[]).map(a=>a.icon),...(B.nodes||[]).concat((B.bonds||[]).filter(Boolean)).map(n=>n.icon||{glyph:n.glyph,school:n.school}),...deskN().common.map(n=>({glyph:n.glyph,school:n.school}))])warm.push(()=>NB.icons.get(i,192))});
/* ================================================================ Havoc in Heaven: what the endless evening shows (rules in src/solo/heaven.js) */
{const e=document.createElement("style");e.textContent=
 ".hvb{position:absolute;left:0;right:0;top:0;height:.56em;background:rgba(27,23,20,.86);border-bottom:.14em solid rgba(239,230,210,.9);display:none}.hvb i{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(#fff0b8,#e2ad3c)}.hvb.up i{background:#fff8e4}.hv .hvb{display:block}.hv .reg{top:1.1em}.hv .bos,.hv .tgt{margin-top:.35em}.hv .gold{display:none}.hv .rgr{font-size:.95em;color:var(--ink)}"+
 ".hvn{position:absolute;left:1em;top:7em;display:none;background:var(--strip);padding:.16em .8em .2em;border-radius:.2em;font-size:.9em;line-height:1.25;max-width:19em}.hv .hvn{display:block}.hvn small{color:var(--dim);display:block;font-size:.88em}.hvn.near b{color:var(--red)}.hvn.fc{padding-left:4em;min-height:3.1em}#ui .hvf{position:absolute}.hvf{left:.45em;top:.2em;width:3em;height:3em;border-radius:50%;border:.13em solid #1b1714;background:var(--pap);box-sizing:border-box}"+
 ".hvq{position:absolute;right:1.3em;top:.42em;font-weight:700;font-size:1.02em}.hvk{position:absolute;left:1.1em;bottom:.5em;font-size:.95em;color:var(--soft)}"+
 ".sbtn{gap:.6em}.sbtn .btn{white-space:nowrap;min-width:0;padding:0 .8em;gap:.5em}.sbtn .btn .lb{font-size:1.02em}.sbtn .btn.primary{padding:0 1.6em}.sbtn .btn.hvg{padding:0 .8em}.hvl{position:absolute;left:19em;right:27.5em;bottom:.1em;text-align:center;font-size:.84em;color:var(--soft)}.hvl span{background:var(--strip);padding:.02em .7em;border-radius:.2em}.s-over .foot.two{display:flex;justify-content:center;gap:1em}.hvs{font-size:.98em;color:var(--soft);margin:.5em 0 0}"+
 ".hvt{display:flex;justify-content:center;gap:2.6em;margin:.6em 0 .5em}.hvt span{display:block;min-width:5.4em}.hvt b{display:block;font-size:1.75em;line-height:1.15}.hvt small{color:var(--dim);font-size:.88em}.hvr{color:var(--red);font-weight:700}.hvw{font-size:.98em;color:var(--soft);max-width:34em;margin:.1em auto .5em}.hvp{margin:.2em 0 .3em;font-weight:700}";document.head.append(e)}
const hvB=el("hvb",hud,"<i></i>"),hvI=hvB.firstChild,hvN=el("hvn",hud),hvN1=el("",hvN,undefined,"small"),hvN2=el("",hvN,undefined,"b"),hvF2=el("hvf",hvN,undefined,"canvas"),hvQ=el("hvq",reg),hvK=el("hvk",reg);hvN.style.transition="opacity .3s";let hvF=-1,hvOn=false,hvFk="";
const hvGo=()=>!!(NB.run.state&&NB.run.state.heaven&&!NB.run.state.ended);
/* the card at the top left: time, step, foes beaten. The bar along the upper edge fills with the lights; under the card waits the next great one */
function hvRegion(){
  const H=NB.run.state.heaven;if(regK!=="heaven"){regK="heaven";txt(rgN,"Havoc in Heaven");rgN.style.fontSize="1.02em";reg.style.width="16em";rgC.width=rgC.height=0;txt(waveT,"")}
  txt(hvQ,clock(H.t));txt(rgR,"Step "+H.level);txt(hvK,H.kills===1?"1 foe beaten":NB.n(H.kills/NB.NUM)+" foes beaten");
  const f=Math.round(cl(H.xp/H.needNow,0,1)*250)/250;if(f!==hvF){hvF=f;hvI.style.transform="scaleX("+f+")"}
  const n=H.next;if(n){const up=H.up.length;txt(hvN1,up?"After that, in "+clock(Math.max(0,n.t)):"Next, in "+clock(Math.max(0,n.t)));txt(hvN2,n.palm?"A very large hand":n.name);cls(hvN,"near",n.t<10);const k=(n.palm?"palm":n.face)+"|"+U;if(k!==hvFk){hvFk=k;if(n.palm)hvF2.style.display="none";const ok=!n.palm&&faceIn(hvF2,n.face,2.7);cls(hvN,"fc",!!ok)}}
}
NB.on("frame",()=>{const on=hvGo();if(on!==hvOn){hvOn=on;cls(hud,"hv",on);if(!on){txt(hvQ,"");txt(hvK,"");regK=""}}});

/* the hero is never lost: a pale ring at his feet and a small mark over his head, over the crowd and under every number. The more foes stand around him, the clearer */
let hmA=0;
function heroMark(h){if(!h.alive)return;let n=0;for(const m of NB.heaven.lights){const p=m.root.position;if(Math.hypot(p.x-h.x,p.z-h.z)<4.6)n++}hmA+=(cl(n/7,.2,1)-hmA)*.07;
  const u=U/16,c=NB.project(h.x,.05,h.z),a=NB.project(h.x+.98,.05,h.z),b=NB.project(h.x,.05,h.z+.98);if(c.z>1)return;const rx=Math.abs(a.x-c.x),ry=Math.abs(b.y-c.y);og.save();
  /* the half behind him is thinner, so the ring lies on the ground */
  for(const[f,t,k]of[[Math.PI,Math.PI*2,.5],[0,Math.PI,1]]){for(const[w,s]of[[4.6*u,INK],[2.4*u,"#fff6cf"]]){og.globalAlpha=hmA*k*(s===INK?.55:1);og.strokeStyle=s;og.lineWidth=w*(k<1?.75:1);og.beginPath();og.ellipse(c.x,c.y,rx,ry,0,f,t);og.stroke()}}
  if(!h.proc){const q=NB.project(h.x,(h.y||0)+(h.h||1.9)+.5,h.z),y=q.y+Math.sin(NB.time*4)*2*u,z=7.5*u;og.globalAlpha=hmA;og.lineJoin="round";og.beginPath();og.moveTo(q.x-z,y-z);og.lineTo(q.x+z,y-z);og.lineTo(q.x,y+z*.55);og.closePath();og.strokeStyle=INK;og.lineWidth=4*u;og.stroke();og.fillStyle="#fff1b0";og.fill()}
  og.restore()}

/* ---- the page at the end ---- */
function hvOver(s){
  const d=NB.classes[s.classId]||{},b0=s.old,e=open("over",{first:".primary",key(k){return false}}),b=skin(el("box",e),{n:15,t:5.5,rim:s.record?"oathbound":"bronze",glow:s.record?"#ffd35c":"#c0442e",gy:.1});b.classList.toggle("win",!!s.record);
  aging(e);let gone=false;const leave=f=>()=>{if(gone||young(e))return;gone=true;close(e);f()};
  el("op",b,'<img src="'+portraitUrl(s.classId)+'">');el("oh",b,"<h1>Havoc in Heaven</h1><i>"+esc(d.heroName||"")+"</i>");el("ol",b,(s.lines||[]).map(x=>"<p>"+rich(x)+"</p>").join(""));
  const T=el("hvt",b),cell=(v,l)=>el("",T,"<b>"+v+"</b><small>"+esc(l)+"</small>","span");cell(clock(s.time),"time");cell(NB.n(s.kills/NB.NUM),s.kills===1?"foe beaten":"foes beaten");cell(s.level,"steps");cell((s.great||[]).length,"great ones");
  if(s.great&&s.great.length)el("hvw",b,"Sent home: "+s.great.map(x=>esc(NB.t(x))).join(", "));
  el("hvp",b,s.first?"The first time up here for this hero.":s.record?'<span class="hvr">The longest evening of this hero so far.</span> Before: '+clock(b0.time):"Longest evening of this hero: "+clock(s.best.time));
  el("hvs",b,s.shards?(s.shards===1?"One build point for five full minutes.":s.shards+" build points, one for every five full minutes."):"Five full minutes are worth a build point.");
  if(s.shards){const G=growBar(b,s);G.set(s.shards);G.done()}
  goalLine(b);const f=el("foot two",b);btn(f,"Go home",leave(()=>NB.game.toTitle()));if(NB.run.build.free(s.classId))btn(f,"Spend your points",leave(()=>build({cls:s.classId,after:s})));btn(f,"Up again",leave(()=>{NB.game.paused=false;NB.heaven.start(s.classId)}),{primary:1});sfx(s.record?"levelUp":"uiOpen");return e}
const hvOver0=NB.ui.over;
NB.ui.over=s=>{if(s&&s.heaven)return hvOver(s);const e=hvOver0(s);
  /* the road is done: the hero may stay */
  if(s&&s.win&&e&&NB.heaven&&NB.hero&&NB.hero.alive){const f=e.querySelector(".foot"),t=document.createElement("div");t.className="hvs";t.innerHTML=esc(NB.t("The gate of heaven is open, and everybody you beat is up there."));f.before(t);f.classList.add("two");let gone=false;btn(f,"Havoc in Heaven",()=>{if(gone||young(e))return;gone=true;close(e);NB.heaven.goOn()})}
  return e};

/* ---- the gate on the hero page ---- */
const hvSel0=NB.ui.select;
NB.ui.select=id=>{const e=hvSel0(id),B=e.querySelector(".sbtn"),H=NB.heaven;if(!B||!H)return e;const open1=H.open(),L=el("hvl",e,"<span></span>").firstChild,cur=()=>Object.keys(NB.classes).find(k=>NB.classes[k]===selDef);let busy=false,was="";
  const b=btn(B,"Havoc in Heaven",()=>{if(!open1||busy)return;busy=true;sfx("tollFull");H.start(cur());setTimeout(()=>busy=false,1500)},{cls:"hvg"+(open1?"":" off")});
  const upd=()=>{const c=cur();if(c===was)return;was=c;const q=H.save().best[c];txt(L,!open1?"The gate of heaven opens when you have passed all eighty-one trials.":q?"Longest evening up there: "+clock(q.time)+", "+NB.n(q.kills/NB.NUM)+" foes":"This hero has not been up there yet.")};upd();aging(e,upd);return e};
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).ui={get ACC(){return ACC},get AHS(){return AHS},get ARROW(){return ARROW},get BROAD(){return BROAD},get BTN(){return BTN},get BTNP(){return BTNP},get Bar(){return Bar},get C(){return C},get CH(){return CH},get CI(){return CI},get CIN(){return CIN},get CastBar(){return CastBar},get DPR(){return DPR},get FCT(){return FCT},get FOOD(){return FOOD},get GAUNT(){return GAUNT},get GL(){return GL},get GOURD(){return GOURD},get GRN(){return GRN},get HEAD(){return HEAD},get HINTS(){return HINTS},get INK(){return INK},get INK2(){return INK2},get INK3(){return INK3},get INK4(){return INK4},get IN_FIGHT(){return IN_FIGHT},get K(){return K},get LET(){return LET},get LINEW(){return LINEW},get MAT(){return MAT},get MOUSE(){return MOUSE},get NAT(){return NAT},get NATURAL(){return NATURAL},get NEUTRAL(){return NEUTRAL},get NS(){return NS},get NUM(){return NUM},get OD(){return OD},get OH(){return OH},get ORDER(){return ORDER},get OW(){return OW},get P2(){return P2},get PAD(){return PAD},get PADKEY(){return PADKEY},get PADM(){return PADM},get PADN(){return PADN},get PAPER(){return PAPER},get PAPER2(){return PAPER2},get PIG(){return PIG},get POOL(){return POOL},get PT(){return PT},get RAMP(){return RAMP},get RARE(){return RARE},get RCOL(){return RCOL},get REG(){return REG},get RIM(){return RIM},get Row(){return Row},get SERIF(){return SERIF},get SK(){return SK},get SLOT(){return SLOT},get U(){return U},get _d(){return _d},get _v(){return _v},get abLine(){return abLine},get accM(){return accM},get aging(){return aging},get ahead(){return ahead},get arguments(){return arguments},get at(){return at},get awaySide(){return awaySide},get banE(){return banE},get banT(){return banT},get banner(){return banner},get barC(){return barC},get barFill(){return barFill},get barP(){return barP},get bars(){return bars},get bead(){return bead},get beastEye(){return beastEye},get beatOn(){return beatOn},get beatV(){return beatV},get bellB(){return bellB},get bellC(){return bellC},get bellE(){return bellE},get bellK(){return bellK},get bellK2(){return bellK2},get bellT(){return bellT},get bellW(){return bellW},get bladeP(){return bladeP},get boB(){return boB},get boC(){return boC},get boLk(){return boLk},get boN(){return boN},get boS(){return boS},get boT(){return boT},get boX(){return boX},get boonE(){return boonE},get boonK(){return boonK},get bos(){return bos},get botLim(){return botLim},get brush(){return brush},get btn(){return btn},get buffs(){return buffs},get cardBody(){return cardBody},get cardSkin(){return cardSkin},get circ(){return circ},get cl(){return cl},get clearTexts(){return clearTexts},get clock(){return clock},get closeAll(){return closeAll},get cls(){return cls},get coinImg(){return coinImg},get combos(){return combos},get con(){return con},get contour(){return contour},get cord(){return cord},get critAt(){return critAt},get critNo(){return critNo},get css(){return css},get curB(){return curB},get curH(){return curH},get curT(){return curT},get curlD(){return curlD},get cv(){return cv},get dark(){return dark},get dashC(){return dashC},get dashE(){return dashE},get dashK(){return dashK},get dashK2(){return dashK2},get debs(){return debs},get delay(){return delay},get dialog(){return dialog},get digits(){return digits},get draw0(){return draw0},get drawBeat(){return drawBeat},get drawBell(){return drawBell},get drawBoons(){return drawBoons},get drawDash(){return drawDash},get drawRegion(){return drawRegion},get drawSlot(){return drawSlot},get drawText(){return drawText},get dropP(){return dropP},get edgE(){return edgE},get edgeHint(){return edgeHint},get el(){return el},get esc(){return esc},get face(){return face},get fctAnchor(){return fctAnchor},get fctLin(){return fctLin},get fctNear(){return fctNear},get fctOver(){return fctOver},get fctPops(){return fctPops},get fctProject(){return fctProject},get fctShown(){return fctShown},get fctSpots(){return fctSpots},get fctTier(){return fctTier},get fillCache(){return fillCache},get findE(){return findE},get finds(){return finds},get finishIcon(){return finishIcon},get fit(){return fit},get fitName(){return fitName},get flameP(){return flameP},get foeBar(){return foeBar},get foeIcon(){return foeIcon},get foodOf(){return foodOf},get form(){return form},get frameNo(){return frameNo},get glyphs(){return glyphs},get goBack(){return goBack},get gold(){return gold},get goldS(){return goldS},get goldT(){return goldT},get goldV(){return goldV},get gourdCord(){return gourdCord},get gourdSheet(){return gourdSheet},get gourdSheets(){return gourdSheets},get ground(){return ground},get growth(){return growth},get hairs(){return hairs},get halo(){return halo},get hash(){return hash},get heroCast(){return heroCast},get heroForced(){return heroForced},get hex(){return hex},get hideTip(){return hideTip},get hills(){return hills},get hintC(){return hintC},get hintDone(){return hintDone},get hintE(){return hintE},get hintHtml(){return hintHtml},get hintK(){return hintK},get hintN(){return hintN},get hintShow(){return hintShow},get hintT(){return hintT},get hintUpdate(){return hintUpdate},get hintW(){return hintW},get hot(){return hot},get hotAt(){return hotAt},get hotList(){return hotList},get hovE(){return hovE},get hovT(){return hovT},get hoverC(){return hoverC},get hoverT(){return hoverT},get howto(){return howto},get hpB(){return hpB},get hsv(){return hsv},get hud(){return hud},get hudHover(){return hudHover},get hudNew(){return hudNew},get hudOn(){return hudOn},get hudSet(){return hudSet},get hudUpdate(){return hudUpdate},get hueD(){return hueD},get iconKey(){return iconKey},get ingotG(){return ingotG},get inkC(){return inkC},get inkCs(){return inkCs},get inkCtx(){return inkCtx},get inkFrame(){return inkFrame},get inkPot(){return inkPot},get inkShell(){return inkShell},get inkU(){return inkU},get inkUrl(){return inkUrl},get inkW(){return inkW},get inkWord(){return inkWord},get itemIcon(){return itemIcon},get itemName(){return itemName},get items(){return items},get items2(){return items2},get kc2(){return kc2},get keyHint(){return keyHint},get keyHtml(){return keyHtml},get keyL(){return keyL},get keyMark(){return keyMark},get kitchen(){return kitchen},get knot(){return knot},get known(){return known},get kwMap(){return kwMap},get kwN(){return kwN},get kwRe(){return kwRe},get l(){return l},get larder(){return larder},get later(){return later},get lerp(){return lerp},get light(){return light},get line(){return line},get lite(){return lite},get live(){return live},get lockMark(){return lockMark},get lockRing(){return lockRing},get logo(){return logo},get logoC(){return logoC},get lowOn(){return lowOn},get lum(){return lum},get lumR(){return lumR},get makeRoom(){return makeRoom},get marks(){return marks},get master(){return master},get masters(){return masters},get mat(){return mat},get meritG(){return meritG},get mir(){return mir},get mix(){return mix},get moveTexts(){return moveTexts},get msG(){return msG},get n(){return n},get nav(){return nav},get noise(){return noise},get nums(){return nums},get nz(){return nz},get og(){return og},get onPad(){return onPad},get optionRows(){return optionRows},get options(){return options},get ov(){return ov},get ovClean(){return ovClean},get over(){return over},get overlay(){return overlay},get padArt(){return padArt},get padFirst(){return padFirst},get padItems(){return padItems},get padMark(){return padMark},get padMove(){return padMove},get padNow(){return padNow},get padTo(){return padTo},get paintLogo(){return paintLogo},get paintSkin(){return paintSkin},get painted(){return painted},get pantryNow(){return pantryNow},get paperFill(){return paperFill},get paperT(){return paperT},get paperTile(){return paperTile},get pause(){return pause},get pic(){return pic},get pig(){return pig},get pipsE(){return pipsE},get place(){return place},get plate(){return plate},get plateBar(){return plateBar},get polyP(){return polyP},get portrait(){return portrait},get portraitUrl(){return portraitUrl},get pose(){return pose},get potArt(){return potArt},get procSign(){return procSign},get promptE(){return promptE},get ptCache(){return ptCache},get ptKey(){return ptKey},get ptUrls(){return ptUrls},get purseUrl(){return purseUrl},get put(){return put},get ramp(){return ramp},get rar(){return rar},get rarC(){return rarC},get redStroke(){return redStroke},get reg(){return reg},get regK(){return regK},get relabel(){return relabel},get resName(){return resName},get reward(){return reward},get rgC(){return rgC},get rgN(){return rgN},get rgR(){return rgR},get rich(){return rich},get ringP(){return ringP},get rings(){return rings},get ro(){return ro},get ropes(){return ropes},get rot(){return rot},get rsB(){return rsB},get rstX(){return rstX},get rstY(){return rstY},get say(){return say},get schoolC(){return schoolC},get schoolT(){return schoolT},get scr(){return scr},get sealMark(){return sealMark},get seat(){return seat},get secs(){return secs},get selDef(){return selDef},get select(){return select},get setNum(){return setNum},get sfCache(){return sfCache},get sfx(){return sfx},get shardImg(){return shardImg},get sheet(){return sheet},get sheetP(){return sheetP},get shellArt(){return shellArt},get shop(){return shop},get showTip(){return showTip},get signSide(){return signSide},get sized(){return sized},get skin(){return skin},get skins(){return skins},get slotFrame(){return slotFrame},get slotHole(){return slotHole},get slotKey(){return slotKey},get slotMark(){return slotMark},get slotP(){return slotP},get slotX(){return slotX},get slots(){return slots},get soft(){return soft},get soon(){return soon},get spline(){return spline},get sprite(){return sprite},get sprites(){return sprites},get stack(){return stack},get stamp(){return stamp},get starP(){return starP},get steam(){return steam},get steps(){return steps},get stick(){return stick},get strE(){return strE},get strands(){return strands},get streak(){return streak},get stripe(){return stripe},get strokeP(){return strokeP},get stronger(){return stronger},get tagOf(){return tagOf},get take(){return take},get takeMiddle(){return takeMiddle},get talis(){return talis},get talisman(){return talisman},get tgB(){return tgB},get tgC(){return tgC},get tgI(){return tgI},get tgK(){return tgK},get tgK2(){return tgK2},get tgN(){return tgN},get tgR(){return tgR},get tgS(){return tgS},get tgt(){return tgt},get tile(){return tile},get tileImg(){return tileImg},get tileUrl(){return tileUrl},get tileUrls(){return tileUrls},get tiles(){return tiles},get timed(){return timed},get tipAbility(){return tipAbility},get tipE(){return tipE},get tipItem(){return tipItem},get tipOn(){return tipOn},get tipStatus(){return tipStatus},get tipText(){return tipText},get title(){return title},get toast(){return toast},get toastE(){return toastE},get tone(){return tone},get toneC(){return toneC},get topLim(){return topLim},get trough(){return trough},get txt(){return txt},get unskin(){return unskin},get updBoss(){return updBoss},get updTarget(){return updTarget},get urls(){return urls},get vig(){return vig},get warm(){return warm},get warnE(){return warnE},get warnT(){return warnT},get wave(){return wave},get waveT(){return waveT},get weather(){return weather},get word(){return word},get wordW(){return wordW},get xf(){return xf},get young(){return young}};
})();
