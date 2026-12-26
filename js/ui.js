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
  const[gn,sc]=k.split("|"),S=NB.SCHOOLS[sc]||NEUTRAL,c=soft(192),g=c.getContext("2d"),seed=hash(k);g.scale(1.5,1.5);
  inkCtx(S,NB.SCHOOLS[sc]?sc:"steel",NATURAL[gn]||0,()=>{
    ground(g,S,sc,seed);const r=NB.rng(seed+3),f=GL[gn]||GL.rune;
    /* the object is painted on its own sheet, dries there, and is then laid on the paper */
    const o=soft(264),h=o.getContext("2d");h.scale(1.5,1.5);h.translate(24,24);const put=(p,m,q)=>form(h,r,p,mat(m,S),q);
    f(put,h,S,r);weather(o,seed);g.translate(64,65);g.scale(.9,.9);g.translate(-64,-64);g.drawImage(o,-24,-24,176,176)});
  g.setTransform(1.5,0,0,1.5,0,0);finishIcon(g,S,seed);return masters[k]=c;
}
NB.icons={
  glyphs:Object.keys(GL),
  get(icon,size=64){const k=iconKey(icon),q=k+size;if(sized[q])return sized[q];const m=master(k);if(size>=180)return sized[q]=m;
    const c=cv(size),g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(m,0,0,size,size);return sized[q]=c},
  url(icon){const k=iconKey(icon);return urls[k]||(urls[k]=NB.icons.get(icon,128).toDataURL())}
};
/* ================================================================ glyphs of the road west. Same rules as GL: a 128 box, light from the top left */
const mir=d=>xf(typeof d==="string"?P2(d):d,new DOMMatrix([-1,0,0,1,128,0]));
const GOURD="M58 12L70 12L69 19C82 22 91 32 89 45C87 54 80 58 77 63C93 68 107 82 107 101C107 121 88 133 64 133C40 133 21 121 21 101C21 82 35 68 51 63C48 58 41 54 39 45C37 32 46 22 59 19Z";
const curlD=(x,y,q,s=1)=>"M"+(x+q*2.6*s)+" "+(y+q*1.15)+"C"+(x+q*1.2*s)+" "+(y+q*1.5)+" "+(x-q*1.25*s)+" "+(y+q*1.2)+" "+(x-q*1.15*s)+" "+(y-q*.1)+"C"+(x-q*1.05*s)+" "+(y-q*1.25)+" "+(x+q*.85*s)+" "+(y-q*1.15)+" "+(x+q*.75*s)+" "+(y-q*.05)+"C"+(x+q*.66*s)+" "+(y+q*.7)+" "+(x-q*.4*s)+" "+(y+q*.5)+" "+(x-q*.2*s)+" "+(y-q*.15);
const steam=(g,x,y,h=34)=>{for(const[i,d]of[[0,0],[1,17],[2,-17]])line(g,"M"+(x+d)+" "+y+"q"+(i%2?-10:10)+" "+-h*.3+" 0 "+-h*.55+"t"+(i%2?3:-3)+" "+-h*.45,3.6-i*.6,"#fff8e6",.55-i*.1)};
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
/* silver ingot and merit lotus: the two purses */
const ingotG=(p,g)=>{p(P2("M4 50C12 38 26 44 34 58L94 58C102 44 116 38 124 50C122 80 104 100 84 104L44 104C24 100 6 80 4 50Z"),"silver",{n:18});p(circ(64,56,33,16),["#ffffff","#dfe6ec","#7a8698"],{n:9,ink:2.6});line(g,"M16 56C20 76 32 90 46 96",5,"#ffffff",.85)};
const meritG=(p,g)=>{light(g,64,64,60,"#ffd35c",.9);const f="M64 14C80 34 82 66 64 92C46 66 48 34 64 14Z";for(const[a,s]of[[-62,.9],[62,.9],[-32,1.04],[32,1.04],[0,1.1]])p(at(P2(f),64+Math.sin(a/57.3)*32,96-Math.cos(a/57.3)*38,s,a),"gold",{n:7,ink:4});p(circ(64,86,12),"cin",{n:3,ink:3})};
NB.icons.glyphs=Object.keys(GL);
/* ================================================================ portraits: painted busts for heroes, keepers and bosses */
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
const PT={
 /* Sun Wukong: russet macaque, amber eyes, patched ochre jacket, plain gold band, his staff shrunk to a needle behind the ear */
 monk:{sc:"ember",c:"#e0a03c",f(p,g,r){p(P2("M2 128C6 104 24 95 44 88L84 88C104 95 122 104 126 128Z"),["#ffdc90","#d08a2c","#6e3a10"],{n:26});p(P2("M84 100L108 104L104 122L80 118Z"),["#c9d6a0","#6f8450","#323e20"],{n:4,ink:1.8});line(g,"M82 104l4 1M80 112l4 1M106 108l-4 -1M104 116l-4 -1",1.8,"#fff0c0",.9);p(P2("M40 88L64 118L88 88L98 94L68 128L58 128L30 94Z"),["#ff9a7a","#a8302a","#4a1014"],{n:8,ink:2.8});p(P2("M44 84L84 84L74 102L64 112L54 102Z"),"fur",{n:9,ink:2.4});
   for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M36 46C24 34 12 44 16 58C18 70 30 74 38 68Z"),"fur",{n:4});p(m("M34 50C27 44 21 50 23 58C25 65 31 67 35 63Z"),"pork",{n:2,ink:1.4});p(m("M38 60C26 68 28 78 22 84C32 86 36 84 40 90C44 88 48 84 50 78Z"),"fur",{n:6,ink:3})}
   p(P2("M64 6C70 10 74 6 80 10C88 12 92 20 93 30C98 44 96 66 86 80C78 92 70 96 64 96C58 96 50 92 42 80C32 66 30 44 35 30C36 18 44 12 52 12C56 6 60 10 64 6Z"),"fur",{n:40,b:[34,8,96,96]});
   p(P2("M64 42C72 32 88 34 89 50C89 58 85 62 84 68C84 82 76 92 64 92C52 92 44 82 44 68C43 62 39 58 39 50C40 34 56 32 64 42Z"),["#ffe0b8","#dc9c68","#8a4e30"],{n:16,ink:2.2});g.fillStyle="rgba(90,30,16,.28)";g.fill(P2("M66 42C74 34 88 38 89 50C89 58 85 62 84 68C84 82 76 92 66 92C76 80 72 60 66 42Z"));g.fillStyle="rgba(222,84,50,.3)";g.fill(circ(48,68,6,4));g.fill(circ(80,68,6,4));
   for(const s of[-1,1])beastEye(g,64+s*12,52,6.6,5.6,"#ffb22e",{look:.8,lid:.2,lidc:"#c88656"});line(g,"M56 45Q50 39 41 44M72 45Q79 37 88 42",4.2,"#4a1c10",.98);line(g,"M61 64q-2 4 1 5M67 64q2 4 -1 5",2,"#6a2c1c",.9);line(g,"M50 76Q60 86 78 74",3,"#5a1a18",.98);line(g,"M78 74q3 -2 3 -5",2.4,"#5a1a18",.9);p(P2("M71 78.6L75 76.6L74.6 82Z"),"cream",{n:0,ink:1});
   p(P2("M35 32C48 20 80 20 93 32L92.6 40C80 29 48 29 35.4 40Z"),"gold",{n:8,ink:2.6});line(g,"M40 32Q64 20 88 32",1.6,"#fffbe0",.8);for(const s of[1,-1])line(g,curlD(64-s*5.4,29.4,3.6,s),3.2,"#5a2a0a",1);for(const s of[1,-1])line(g,curlD(64-s*5.4,29.4,3.6,s),1.5,"#fff6c0",1);
   line(g,"M92 38L110 24",5,"#160c0e",1);line(g,"M92 38L110 24",2.6,"#4a4250",1);line(g,"M106.6 26.6L111 23.2M91 38.8L94 36.4",3.2,"#ffd35c",1)}},
 /* Zhu Bajie: soft pig, sail ears, black bristles, plum robe, steamed buns within reach */
 warrior:{sc:"rime",c:"#d98a9a",f(p,g,r){p(P2("M-4 128C-4 100 22 92 40 86L88 86C106 92 132 100 132 128Z"),"plum",{n:28});p(P2("M40 86C48 100 80 100 88 86L98 92L84 128L44 128L30 92Z"),"pork",{n:12,ink:2.8});line(g,"M54 116q10 6 20 0",2.4,"#9a5a50",.6);
   p(P2("M6 108L26 94L118 128L84 128Z"),["#fff4d0","#d8bc84","#7a5c34"],{n:9,ink:2.6});for(let i=-4;i<5;i++)p(at(P2("M46 100L64 6L82 100Z"),64+i*7,20+Math.abs(i)*2.4,.32,i*10),"coal",{n:1,ink:2.4,edge:1.2});
   for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M42 34C26 14 2 18 0 42C-2 62 6 82 20 88C22 72 30 58 44 52Z"),"pork",{n:14});p(m("M36 38C24 26 10 32 9 46C8 58 12 70 18 75C20 62 28 52 38 47Z"),["#ffb4a6","#c0645e","#6e2c34"],{n:5,ink:1.4})}
   p(P2("M64 16C86 16 100 32 100 56C100 82 86 98 64 98C42 98 28 82 28 56C28 32 42 16 64 16Z"),"pork",{n:34,b:[30,18,100,98]});g.fillStyle="rgba(110,40,50,.22)";g.fill(P2("M72 18C90 24 100 38 100 56C100 82 86 98 68 98C84 84 88 48 72 18Z"));
   for(const s of[-1,1]){beastEye(g,64+s*16,45,6,5.4,"#7a5a2c",{lid:.44,lidc:"#e0a090",ly:.8});line(g,"M"+(64+s*9)+" 35Q"+(64+s*17)+" 28 "+(64+s*25)+" 37",3.6,"#3a1c1c",.95)}p(circ(64,65,21,15),["#ffe6da","#eba896","#96544e"],{n:9,ink:2.6});for(const x of[56.6,71.4])p(circ(x,65,3.6,5.4),"ink",{n:0,ink:0,edge:0});line(g,"M50 58Q58 52 68 53",2.6,"#ffffff",.65);
   line(g,"M44 82Q64 95 86 80",3.2,"#5a1c1c",.98);for(const s of[-1,1])p(P2("M"+(64+s*16)+" 87L"+(64+s*20)+" 75L"+(64+s*24)+" 84Z"),"cream",{n:0,ink:1.8});g.fillStyle="rgba(230,80,80,.28)";g.fill(circ(38,66,6,5));g.fill(circ(90,66,6,5));
   for(const[x,y,q]of[[100,112,14],[116,104,11]]){p(circ(x,y,q,q*.84),"cream",{n:5,ink:2.8,b:[x-q,y-q,x+q,y+q]});line(g,"M"+x+" "+(y-q*.6)+"l-5 5M"+x+" "+(y-q*.6)+"l1 6M"+x+" "+(y-q*.6)+"l6 4",1.6,"#a88c5c",.8)}}},
 /* Sha Wujing: river-grey skin, rust beard, teal robe, skull prayer beads, staff of pale moon-tree wood */
 paladin:{sc:"rime",c:"#7fb0c8",f(p,g,r){const H=["#ff9a62","#a8401e","#4a1510"];p(P2("M106 -6L116 -6L114 128L102 128Z"),["#fff8e6","#d8cbb0","#8a7a60"],{n:10});for(const y of[18,58])line(g,"M104 "+y+"l10 1M104 "+(y+5)+"l10 1",2,"#8a7a60",.8);p(P2("M24 44C16 20 36 2 64 2C92 2 112 20 104 44C112 62 104 78 98 88L30 88C24 78 16 62 24 44Z"),H,{n:28});
   p(P2("M-2 128C0 100 22 92 42 86L86 86C106 92 128 100 130 128Z"),"teal",{n:28});p(P2("M40 86L64 114L88 86L98 92L66 128L62 128L30 92Z"),["#fff4dc","#cdb78c","#6c5634"],{n:7,ink:2.6});
   face(g,r,p,{skin:"sand",head:BROAD,eye:"#e8b84a",brow:[2,-1],bc:"#8a3418",bw:5.4,mouth:null,lid:.28,age:.5,blush:0});p(P2("M37 50C42 64 46 68 55 66C60 62 68 62 73 66C82 68 86 64 91 50C98 80 90 112 65 118C40 112 30 80 37 50Z"),H,{n:36});p(P2("M64 65C57 60 47 63 40 76C50 79 59 77 64 72C69 77 80 79 89 75C81 62 71 60 64 65Z"),["#ffb47e","#b84a24","#561a10"],{n:10,ink:2.2});line(g,"M57 80Q64 83 71 79.4",2.4,"#2a0e0c",.9);strands(g,["M52 86C50 98 54 106 58 112","M76 86C78 98 74 106 70 112","M64 88L64 114"],1.8,H);
   p(P2("M38 38C42 22 54 14 66 14C80 14 88 24 91 38C78 30 52 30 38 38Z"),H,{n:14});strands(g,["M48 30C52 20 58 16 66 14","M62 28C66 18 74 16 80 18"],2.2,H);p(P2("M37 37Q64 25 92 37L91 44Q64 32 38 44Z"),"teal",{n:4,ink:2.2});p(circ(64,34.6,4),"silver",{n:0,ink:1.6});
   for(let i=0;i<7;i++){const t=i/6,x=20+t*88,y=98+Math.sin(t*3.1416)*21;p(circ(x,y,7.4),"bone",{n:3,ink:2.6,b:[x-7,y-7,x+7,y+7]});p(P2("M"+(x-3)+" "+(y+5)+"h6v4.4h-6z"),"bone",{n:0,ink:1.6,edge:0});for(const s of[-1,1])p(circ(x+s*2.8,y,1.8,2.2),"ink",{n:0,ink:0,edge:0})}}},
 /* Tang Sanzang: shaved head, woven travel hat, persimmon and cream, ringed staff */
 priest:{sc:"radiant",c:"#f0a860",f(p,g,r){p(circ(66,50,55,54),["#e0c98a","#8a7a40","#3c3418"],{n:50,b:[10,-4,122,106]});for(let i=0;i<22;i++){const a=i/22*NB.TAU;line(g,"M"+(66+Math.cos(a)*20)+" "+(50+Math.sin(a)*20)+"L"+(66+Math.cos(a)*51)+" "+(50+Math.sin(a)*50),1.3,"#3c3018",.42)}line(g,circ(66,50,40,39),1.6,"#f4e2a8",.4);line(g,circ(66,50,52.5,51.5),4,"#d4602c",.95);
   p(P2("M2 128C8 102 28 93 46 87L82 87C100 93 120 102 126 128Z"),["#ffffff","#ece2d0","#9a8a74"],{n:24});p(P2("M126 128C120 100 100 93 84 87L74 96C62 110 40 118 26 128Z"),["#ffb480","#d65f2c","#6c2310"],{n:24});for(const d of["M96 95L78 128M112 106L102 128","M62 112L112 104M44 122L118 116"])line(g,d,1.7,"#ffd890",.75);p(P2("M44 86L62 108L84 86L92 92L64 124L36 93Z"),"cream",{n:8,ink:2.6});
   face(g,r,p,{skin:"jadey",eye:"#5a3a22",brow:[-1.6,-.6],bc:"#3a2620",bw:2.8,mouth:1.8,lid:.42,blush:.24});g.save();g.clip(P2(HEAD));g.fillStyle="rgba(120,104,96,.16)";g.fill(P2("M38 42C44 32 52 30 64 30C76 30 86 33 90 42L90 16L38 16Z"));g.fillStyle="rgba(255,250,236,.75)";g.fill(circ(56,27.5,8.5,4.6));g.restore();for(const s of[-1,1])line(g,"M"+(64+s*24)+" 58q"+s*1.4+" 6 "+-s*.6+" 9",3.4,mix("#e6bd9c","#fff0de",.4),1);
   for(let i=0;i<7;i++){const a=.35+i*.4;p(circ(64+Math.cos(a)*21,96+Math.sin(a)*17,3.5),i===3?"cin":["#8a6a4a","#4e3222","#22120a"],{n:0,ink:1.3})}
   line(g,"M116 42L108 128",8,"#23140e",1);line(g,"M116 42L108 128",4.6,"#c98a4a",1);p(ringP(117,32,13,8.6),"gold",{rule:"evenodd",n:5,ink:2.4});for(const a of[-.6,.35,1.25,2.2,3.1])p(ringP(117+Math.cos(a)*13,33+Math.sin(a)*13,4.6,2.6),"gold",{rule:"evenodd",n:0,ink:1.4,edge:.8})}},
 /* Princess Iron Fan: the leaf fan behind her like a second moon */
 mage:{sc:"verdant",c:"#6fc79a",f(p,g,r){const H=["#6a5a72","#241a2c","#0a060e"];p(rot(P2("M64 -26C122 -8 138 50 112 98C100 116 28 116 16 98C-10 50 6 -8 64 -26Z"),8,64,60),"leaf",{n:60,b:[6,-20,124,112]});for(let i=0;i<8;i++){const y=92-i*14;line(g,rot(P2("M64 "+y+"Q92 "+(y-14)+" 118 "+(y-32)+"M64 "+y+"Q36 "+(y-14)+" 10 "+(y-32)),8,64,60),2.4,i%2?"#eaffb0":"#14482a",.45)}line(g,rot(P2("M64 -24L64 60"),8,64,60),3,"#f4ffc4",.7);
   p(P2("M36 44C22 62 30 80 24 98L44 96L84 96L104 98C98 80 106 62 92 44Z"),H,{n:14});p(P2("M2 128C8 104 28 95 46 88L82 88C100 95 120 104 126 128Z"),"jade",{n:28});p(P2("M42 86L64 112L86 86L98 94L68 128L58 128L30 94Z"),["#fffef4","#eadfc4","#94866a"],{n:9,ink:2.8});p(P2("M52 98L64 112L76 98L72 128L56 128Z"),["#c8f0d4","#3f8f73","#154438"],{n:5,ink:2});
   face(g,r,p,{skin:"jadey",eye:"#2f8a5c",brow:[1.8,-3.4],bc:"#231820",bw:2.9,mouth:null,lid:.26,blush:.34});line(g,"M53 53Q46 51 41 46M76 53Q84 51 88 46",2.4,"#14110f",.95);p(P2("M57 73Q61 70.6 64 72Q67 70.6 71.6 72.6Q65 79.6 57 73Z"),"cin",{n:0,ink:1,edge:0});line(g,"M56 73Q64 75 72.6 72",1.4,"#4a1018",.9);
   p(P2("M37 50C32 24 46 12 64 12C82 12 96 24 91 50C88 38 80 30 65 24C50 30 41 38 37 50Z"),H,{n:14});for(const[x,y,q]of[[46,8,11],[82,8,11],[64,2,13]])p(circ(x,y,q,q*.86),H,{n:6,b:[x-q,y-q,x+q,y+q]});strands(g,["M40 48C34 62 38 76 32 90","M88 48C94 62 90 76 96 90"],3,H);
   for(const s of[-1,1]){line(g,"M"+(64+s*16)+" 10L"+(64+s*44)+" -2",5,"#123a30",1);line(g,"M"+(64+s*16)+" 10L"+(64+s*44)+" -2",2.8,"#a8f0c8",1);line(g,"M"+(64+s*40)+" 0l"+s*2+" 16",1.6,"#ffd35c",.95);p(circ(64+s*42.4,18,3.4),"jade",{n:0,ink:1.6});p(circ(64+s*25,65,2.8,4),"jade",{n:0,ink:1.4})}p(P2("M54 14L64 4L74 14L64 21Z"),"gold",{n:3,ink:2.2});p(circ(64,13,3.2),"cin",{n:0,ink:1.2});line(g,"M64 29l0 5",2.6,"#cf3b2c",.95)}},
 /* Lady White Bone: half a skull for half a face, bone pins spread behind her head, paper butterflies */
 rogue:{sc:"hollow",c:"#cbb0ec",f(p,g,r){const H=["#8a7a9a","#2c2238","#0e0814"];for(let i=0;i<7;i++){const a=(-66+i*22)/57.3,x=66+Math.sin(a)*60,y=34-Math.cos(a)*44;line(g,"M66 22L"+x+" "+y,8,"#150a12",1);line(g,"M66 22L"+x+" "+y,4.6,"#e6d8b8",1);line(g,"M66 20L"+x+" "+(y-1),1.4,"#fffbe8",.8);for(const q of[-1,1])p(circ(x+Math.cos(a)*3.2*q,y+Math.sin(a)*3.2*q,3.6),"bone",{n:0,ink:1.8,edge:.8})}p(P2("M32 40C10 66 24 98 8 128L120 128C104 98 118 66 96 40C88 6 40 6 32 40Z"),H,{n:32});p(P2("M8 128C14 104 32 96 48 90L80 90C96 96 114 104 120 128Z"),["#ffffff","#e8dcea","#8a7694"],{n:28});p(P2("M44 88L64 116L84 88L94 94L68 128L60 128L34 94Z"),["#f4d8e4","#b88aa8","#5a3a58"],{n:7,ink:2.4});
   face(g,r,p,{skin:"silk",eye:"#a06ae0",brow:null,mouth:null,lid:.3,blush:.12});p(P2("M58 73Q62 71 64.6 72.4Q67 71 71 72.6Q65 78.6 58 73Z"),["#e86a7a","#a82a44","#4a0c1c"],{n:0,ink:1,edge:0});line(g,"M56 73.4Q64 75 74 70.6",1.5,"#4a1024",.9);
   p(P2("M38 40C34 18 48 8 66 8C82 8 94 18 91 40C82 27 72 27 58 24C50 28 42 32 38 40Z"),H,{n:14});p(circ(66,6,16,11),H,{n:8});
   p(P2("M66 21C50 19 37 28 37 46C37 54 40 60 41 66C44 74 50 78 57 77L58 68C63 66 66 62 65 56C68 46 63 34 66 21Z"),"bone",{n:20,ink:2.8});p(P2("M42 50C43 42 56 41 60 48C61 56 55 61 49 60C44 59 41 55 42 50Z"),"ink",{n:0,ink:1.6,edge:0});light(g,51.6,51,10,"#ff4a4a",1);p(circ(51.8,51,3.8),["#ffffff","#ff7a6a","#c01a24"],{n:0,ink:0,edge:0});p(P2("M61 58L65 57L64 65L60.6 65Z"),"ink",{n:0,ink:.8,edge:0});for(let i=0;i<3;i++)line(g,"M"+(46+i*4.2)+" "+(69.5+i*1.4)+"v7",1.6,"#5a4632",.9);line(g,"M58 26L54 33L59 38L56 42M44 34L48 37",1.7,"#7c6547",.95);
   const bf=(x,y,s,a)=>{for(const m of[0,1])for(const[q,k]of[["M62 62C56 30 30 8 8 18C-2 44 22 74 62 72Z",0],["M60 66C44 70 20 82 26 106C36 118 56 104 62 82Z",1]])p(at(m?mir(q):P2(q),x,y,s,a),["#ffffff","#efe2f6","#a08ab8"],{n:3,ink:1.7,edge:.8});line(g,at(P2("M64 44L64 96"),x,y,s,a),1.6,"#2a1a30",1)};bf(98,30,.25,24);bf(17,86,.25,-20);bf(113,76,.21,30)}},
 /* Erlang Shen: slate hunting coat, silver band, the third eye barely open */
 hunter:{sc:"gale",c:"#8fb4dc",f(p,g,r){const H=["#6c7488","#23283a","#0a0c14"];line(g,"M104 0C132 30 134 92 104 128",9,"#1a0f10",1);line(g,"M104 0C132 30 134 92 104 128",5.4,"#e2ab44",1);line(g,"M107 4C130 34 131 88 107 122",1.8,"#fff6c8",.9);
   p(P2("M0 128C4 100 24 92 44 86L84 86C104 92 124 100 128 128Z"),"night",{n:28});p(P2("M-2 128C-2 98 18 84 44 82L58 92C38 100 34 112 34 128Z"),["#f4f8ff","#a8b8cc","#46566e"],{n:14});p(P2("M44 82C54 92 76 92 86 82L92 96C76 106 54 106 36 96Z"),"silver",{n:9,ink:2.8});p(circ(38,96,6),"gold",{n:2,ink:2});p(P2("M72 100L92 98L100 128L80 128Z"),["#8fa8cc","#46608a","#1a2844"],{n:5,ink:2});line(g,"M78 106l14 -2M80 114l15 -2M82 122l16 -2",1.7,"#dfe8f4",.7);
   face(g,r,p,{skin:"fair",head:GAUNT,eye:"#4a78b0",brow:[2,-2.6],bc:"#1c1c28",bw:3.8,mouth:-.2,lid:.24,blush:.1});p(P2("M64.4 24C69 28 69.6 36 64.4 42C59.4 36 60 28 64.4 24Z"),["#ffffff","#ffe9a0","#d99a34"],{n:0,ink:2,edge:0,glow:"#ffe08a",gb:16});p(circ(64.4,33,2,4.4),"ink",{n:0,ink:0,edge:0});
   p(P2("M40 48C36 22 46 10 64 10C82 10 92 22 88 48C86 38 84 32 78 28C74 24 70 22 64.4 22C58 22 54 24 50 28C44 32 42 38 40 48Z"),H,{n:16});strands(g,["M41 44C38 56 40 64 38 72","M87 44C90 56 88 64 90 72"],2.6,H);p(circ(64,3,11,10),H,{n:6});p(P2("M39 32C48 20 58 17 64 17C70 17 80 20 89 32L88 38C80 27 70 24 64 24C58 24 48 27 40 38Z"),"silver",{n:6,ink:2.4});p(P2("M54 -2L74 -2L72 10L56 10Z"),"silver",{n:3,ink:2.2});p(circ(64,20.6,3.4),["#e8f4ff","#6fa0dc","#28487a"],{n:0,ink:1.6})}},
 /* Judge Cui: winged gauze hat, crimson robe, brush behind the ear, the open Book */
 warlock:{sc:"hollow",c:"#c05a6a",f(p,g,r){light(g,64,20,60,"#9a78e0",.5);p(P2("M2 128C6 102 26 94 44 87L84 87C102 94 122 102 126 128Z"),["#e07a72","#7c1c2a","#2c0812"],{n:28});p(P2("M46 86C56 96 72 96 82 86L88 98C74 108 54 108 40 98Z"),["#ffffff","#e6dccc","#94846e"],{n:6,ink:2.4});p(P2("M42 106L86 106L84 128L44 128Z"),"night",{n:6,ink:2.4});line(g,curlD(57,117,6)+curlD(73,117,6,-1),2,"#e8b04a",.95);
   face(g,r,p,{skin:"grave",head:GAUNT,eye:"#7a52c8",brow:[2.4,-2.4],bc:"#2c2140",bw:3.4,mouth:-1.2,lid:.4,age:1,blush:0});for(const s of[-1,1])line(g,"M"+(64+s*4)+" 69Q"+(64+s*16)+" 70 "+(64+s*20)+" 90",5,"#150e1e",.95);for(const s of[-1,1])line(g,"M"+(64+s*4)+" 69Q"+(64+s*16)+" 70 "+(64+s*20)+" 90",2.4,"#8a78b4",1);p(P2("M57 80L71 80C72 94 68 108 64 116C60 108 56 94 57 80Z"),["#c0aee6","#6c5a96","#2a2046"],{n:4,ink:1.6});
   for(const s of[-1,1]){line(g,"M"+(64+s*22)+" 25L"+(64+s*32)+" 23",5,"#120a10",1);p(P2("M"+(64+s*30)+" 23C"+(64+s*36)+" 8 "+(64+s*58)+" 8 "+(64+s*60)+" 20C"+(64+s*58)+" 32 "+(64+s*38)+" 34 "+(64+s*30)+" 23Z"),["#6d6480","#251d2e","#0a070e"],{n:9,ink:2.8});for(let i=0;i<4;i++)line(g,"M"+(64+s*(37+i*5.4))+" 13l"+s*2+" 17",1.2,"#8a7ea0",.5);p(circ(64+s*53,20,2.4),"gold",{n:0,ink:1})}
   p(P2("M39 34C38 24 42 10 50 6C58 -4 78 -4 82 6C90 12 90 24 89 34C80 28 48 28 39 34Z"),["#6d6480","#251d2e","#0a070e"],{n:18});p(P2("M38 32Q64 22 90 32L90 41Q64 30 38 41Z"),"ink",{n:4,ink:2.4});line(g,"M40 35Q64 25 88 35",1.4,"#a8283a",.9);p(P2("M56 12L72 12L70 26L58 26Z"),"gold",{n:4,ink:2.2});p(circ(64,19,4.4),"jade",{n:0,ink:1.4});
   line(g,"M93 60L114 34",6,"#1a0c10",1);line(g,"M93 60L114 34",3.4,"#cf3b2c",1);p(P2("M96 56C92 60 86 66 84 74C92 72 98 66 100 60Z"),"ink",{n:1,ink:1.6});
   p(P2("M74 104C84 98 96 100 102 108C110 100 120 98 130 104L128 128C118 122 110 124 104 130C96 122 86 122 76 126Z"),"paper",{n:7,ink:2.8});for(const x of[80,110])for(let i=0;i<3;i++)line(g,"M"+x+" "+(109+i*5)+"q8 -2 15 1",1.7,"#3a2420",.75);line(g,"M110 112l14 4",3.2,"#140a10",.9)}},
 /* the Old Earth God: tiny, all beard and eyebrows, soup ladle, crooked staff */
 earth:{sc:"ember",c:"#e8b06a",f(p,g,r){const W=["#ffffff","#e2dcd0","#8a8074"];line(g,"M16 128C22 96 8 78 18 58C26 44 10 34 20 18C28 8 40 14 34 24",11,"#22120c",1);line(g,"M16 128C22 96 8 78 18 58C26 44 10 34 20 18C28 8 40 14 34 24",7,"#8a5a34",1);line(g,"M15 124C20 96 7 78 17 58C25 44 10 34 20 19",2,"#e8b880",.8);
   p(P2("M14 128C18 106 34 98 48 92L84 92C98 98 114 106 118 128Z"),["#e8c890","#8a6236","#3c2410"],{n:22});p(P2("M84 104L104 108L98 126L80 122Z"),"jade",{n:4,ink:1.8});line(g,"M82 108l4 1M81 116l4 1M102 112l-4 -1",1.6,"#fff0c0",.9);
   for(const s of[-1,1])p(circ(64+s*28,54,8,12),SK.old,{n:4});p(P2("M36 50C30 22 44 8 64 8C84 8 98 22 92 50C92 66 82 82 64 82C46 82 36 66 36 50Z"),SK.old,{n:26,b:[36,8,94,84]});g.fillStyle="rgba(110,60,40,.24)";g.fill(P2("M72 10C90 16 98 30 92 50C92 66 84 78 70 82C84 60 86 34 72 10Z"));for(const d of["M46 27Q64 20 82 27","M48 33Q64 27 80 33"])line(g,d,1.6,"#8a5a44",.6);g.fillStyle="rgba(255,255,255,.4)";g.fill(circ(54,18,10,5));
   g.fillStyle="rgba(224,74,50,.36)";g.fill(circ(44,60,7,5));g.fill(circ(84,60,7,5));for(const s of[-1,1]){line(g,"M"+(64+s*12-6.5)+" 50q6.5 -6 13 0",3,"#2a1410",.98);line(g,"M"+(64+s*21)+" 47l"+s*5+" -3M"+(64+s*21)+" 51l"+s*6+" 0",1.5,"#8a5a44",.7)}p(circ(64,58,7.4,6.6),["#ffd8b8","#dc8c68","#8a4432"],{n:3,ink:1.8});
   for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M58 40C50 27 38 27 29 35C20 44 18 60 21 72C27 60 34 47 58 43.6Z"),W,{n:7,ink:2.4})}p(P2("M64 64C54 58 40 62 34 58C24 86 34 118 52 128L76 128C94 118 104 86 94 58C88 62 74 58 64 64Z"),W,{n:36});p(P2("M58 70Q64 78 71 70Q64 73 58 70Z"),["#a83a30","#6a1a18","#300808"],{n:0,ink:1.4,edge:0});strands(g,["M46 72C42 90 48 108 54 122","M82 72C86 90 80 108 74 122","M64 82L64 126"],2,W);
   p(P2("M44 14C44 0 84 0 84 14C76 19 52 19 44 14Z"),["#e08a6a","#8a3a2a","#3c1410"],{n:6,ink:2.6});p(circ(64,1,4),"jade",{n:0,ink:1.8});line(g,"M96 128L112 74",7,"#22120c",1);line(g,"M96 128L112 74",4,"#c08a50",1);p(P2("M102 74C100 60 124 56 126 70C126 82 106 86 102 74Z"),"clay",{n:4,ink:2.6});p(circ(114,69,9,4.4),["#fff0b0","#e0983c","#8a4a1a"],{n:1,ink:1.2});steam(g,113,62,28)}},
 /* the Old White Turtle: four hundred years of patience and one unanswered question */
 turtle:{sc:"rime",c:"#a8c8b0",f(p,g,r){const F=["#fffef4","#cfd6bc","#64705e"];p(P2("M-6 128C-6 70 24 40 66 40C108 40 136 70 134 128Z"),["#f8fcf0","#a8b89a","#3a4c3e"],{n:44});for(const q of["M44 46L58 70L38 92L10 86","M58 70L88 68L100 90L88 118","M88 68L96 48M38 92L46 124M100 90L128 84"])line(g,q,4,"#2f4034",.7);for(const q of[[20,70,5],[28,62,3.6],[108,72,4.6]]){p(circ(...q),"cream",{n:0,ink:2});p(circ(q[0],q[1],q[2]*.4),"ink",{n:0,ink:0,edge:0})}p(P2("M100 96C106 88 118 88 122 94C120 102 108 106 100 96Z"),"leaf",{n:3,ink:1.8});
   p(P2("M44 128C40 106 44 92 46 80L86 80C88 92 92 106 88 128Z"),F,{n:16});for(const y of[96,106,116])line(g,"M46 "+y+"q20 8 40 0",2.2,"#6a7660",.65);p(P2("M64 18C84 16 98 30 98 50C98 60 104 64 102 72C96 86 80 92 64 92C48 92 32 86 26 72C24 64 30 60 30 50C30 30 44 16 64 18Z"),F,{n:34,b:[28,18,102,92]});g.fillStyle="rgba(50,70,60,.2)";g.fill(P2("M74 18C90 22 98 34 98 50C98 60 104 64 102 72C96 86 82 92 70 92C88 72 88 40 74 18Z"));
   for(const q of["M46 28Q52 34 48 40","M60 24Q66 30 62 37","M78 26Q82 32 78 38"])line(g,q,2,"#76836a",.6);for(const s of[-1,1]){beastEye(g,64+s*18,50,8,7.4,"#5a8a6a",{lid:.46,lidc:"#aab496",ly:1.4});line(g,"M"+(64+s*18-9)+" 60q9 6 18 0",2,"#76836a",.75);line(g,"M"+(64+s*8)+" 41Q"+(64+s*18)+" 34 "+(64+s*30)+" 42",5,"#ffffff",.95)}line(g,"M60 62l-1 3M69 62l1 3",2.4,"#46543f",.9);line(g,"M32 74Q48 72 64 77Q80 72 97 73",3,"#3a4636",.95);strands(g,["M52 88C48 98 50 104 46 110","M64 90C62 102 66 108 63 118","M76 88C80 98 76 106 80 112"],3,["#ffffff","#dfe4d4","#8a9480"]);
   line(g,"M104 44L118 2",5,"#2a1510",1);line(g,"M104 44L118 2",2.8,"#c98a4a",1);p(P2("M116 6L90 2L82 12L88 22L110 26Z"),"cin",{n:6,ink:2.4});p(circ(98,14,4.6),"gold",{n:1,ink:1.6})}},
 /* Guanyin: moon behind her, a willow twig and a ledger with one line still empty */
 guanyin:{sc:"radiant",c:"#ffe9b0",f(p,g,r){p(circ(64,46,50),["#fffdf0","#ffe9b4","#d9a860"],{n:26,ink:0,edge:0,glow:"#ffe9b0",gb:20});p(P2("M14 128C24 90 28 62 34 40C40 14 52 4 64 4C76 4 88 14 94 40C100 62 104 90 114 128Z"),["#ffffff","#e6ecee","#8c9eae"],{n:36});p(P2("M30 128C34 106 42 96 50 90L78 90C86 96 94 106 98 128Z"),["#fffdf6","#ead9b8","#9c8258"],{n:12});p(P2("M48 86L64 106L80 86L86 94L68 118L60 118L42 94Z"),"jade",{n:5,ink:2.2});
   face(g,r,p,{skin:"jadey",eye:"#4a3426",closed:true,brow:[-2,-1],bc:"#3a2a26",bw:2.4,mouth:2,blush:.22});p(P2("M39 46C36 26 48 18 64 18C80 18 92 26 89 46C82 34 74 30 64 28C54 30 46 34 39 46Z"),["#6a5a62","#2a1f28","#0c080c"],{n:10});p(P2("M40 26C46 8 82 8 88 26C78 20 50 20 40 26Z"),["#ffffff","#e6ecee","#8c9eae"],{n:7,ink:2.4});p(P2("M52 19L64 2L76 19L70 25L58 25Z"),"gold",{n:6,ink:2.4});p(circ(64,16,4),"jade",{n:0,ink:1.6});p(circ(64,37,2.6),"cin",{n:0,ink:0,edge:0});for(const s of[-1,1])line(g,"M"+(64+s*24)+" 62l0 8",3,"#e2ab44",.95);
   line(g,"M100 126C106 100 98 84 110 60",3.4,"#2c4a24",1);for(let i=0;i<8;i++)p(at(P2("M64 14C76 40 76 80 64 114C52 80 52 40 64 14Z"),103+Math.sin(i*1.1)*5+(i%2?6:-6),112-i*7,.13,i%2?48:-48),"leaf",{n:0,ink:1.5,edge:.6});p(P2("M8 104L38 100L42 128L10 128Z"),["#8a86a8","#34305a","#12102a"],{n:6,ink:2.6});p(P2("M16 107L32 105L34 124L18 126Z"),"paper",{n:3,ink:1.6});for(let i=0;i<4;i++)line(g,"M"+(19+i*.4)+" "+(110+i*4)+"l12 -1.4",1.6,"#3a2420",i===3?.2:.85)}},
 /* the King of Miraculous Answers: a pond ornament with ambitions */
 goldfish:{sc:"rime",c:"#ff9a5a",f(p,g,r){const V=["#fff4e6","#ff9a62","#b83a24"];for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M34 40C14 12 -8 16 -12 40C-10 74 6 84 -8 118C20 112 36 92 40 68Z"),V,{n:16});line(g,m("M32 44C16 30 4 32 -4 40M34 54C18 54 6 62 0 74M36 64C24 76 16 88 8 104"),2,"#fff6dc",.75)}
   p(P2("M10 128C14 106 32 98 46 92L82 92C96 98 114 106 118 128Z"),["#ffe9ee","#e08aa0","#7a3050"],{n:20});for(let i=0;i<6;i++)p(at(P2("M64 14C84 40 84 80 64 110C44 80 44 40 64 14Z"),24+i*16,112+Math.abs(i-2.5)*2,.34,(i-2.5)*14),["#fff4f4","#f7a6b8","#a83e5e"],{n:3,ink:2.2,edge:1.2});
   p(P2("M64 14C96 14 108 36 106 58C104 84 88 98 64 98C40 98 24 84 22 58C20 36 32 14 64 14Z"),["#fff2c4","#ff8a3c","#b02e1c"],{n:44,b:[22,14,108,100]});p(P2("M36 72C46 62 82 62 92 72C90 90 80 97 64 97C48 97 38 90 36 72Z"),["#ffffff","#ffe2c0","#d08a60"],{n:12,ink:0,edge:0});for(let i=0;i<7;i++)line(g,"M"+(40+i*8)+" "+(27+(i%2)*6)+"q4 5 8 0",1.8,"#ffe6a8",.75);
   for(const s of[-1,1]){p(circ(64+s*24,50,14.5,14.5),"cream",{n:4,ink:2.8});beastEye(g,64+s*24,50,10,10,"#f0b030",{lid:.42,lidc:"#e8743a",look:s*-1.4,ly:1.6});line(g,"M"+(64+s*12)+" 35Q"+(64+s*24)+" 27 "+(64+s*38)+" 36",3.6,"#7a1f14",.95)}p(P2("M50 72C56 66 61 70 64 70C67 70 72 66 78 72C74 82 54 82 50 72Z"),["#ffb0a0","#d8443a","#6a1418"],{n:3,ink:2});line(g,"M50 72Q64 76 78 72",2,"#4a0c10",.95);for(const s of[-1,1])line(g,"M"+(64+s*16)+" 76q"+s*14+" 4 "+s*16+" 20",3,"#ffd08a",.95);
   const f="M64 14C80 34 82 66 64 92C46 66 48 34 64 14Z";for(const[a,s]of[[-54,.4],[54,.4],[-26,.5],[26,.5],[0,.56]])p(at(P2(f),64+Math.sin(a/57.3)*15,18-Math.cos(a/57.3)*13,s,a),["#ffffff","#ffb0c2","#b8486a"],{n:4,ink:2.2,edge:1.2});p(P2("M40 20Q64 10 88 20L86 28Q64 18 42 28Z"),"gold",{n:5,ink:2.4});for(const q of[[8,18,4],[118,24,5],[110,10,3]])line(g,circ(...q),1.8,"#e8fbff",.85)}},
 /* the Bull Demon King: black iron, white blaze, patience long gone */
 bull:{sc:"ember",c:"#ff8a3c",f(p,g,r){const B=["#9a8a94","#3a2c36","#110a10"];light(g,64,110,60,"#ff6a2a",.8);for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M42 32C20 38 -2 28 -4 -6C-18 34 -6 66 36 58Z"),"cream",{n:16});line(g,m("M0 14l9 -4M4 28l9 -6M12 40l7 -9M22 47l4 -11"),2.2,"#8a6a3e",.7);p(m("M22 51L30 34L38 36L34 58Z"),"gold",{n:3,ink:2.2})}
   p(P2("M-4 128C-2 98 24 90 42 84L86 84C104 90 130 98 132 128Z"),["#8a8a94","#34323c","#0e0c12"],{n:24});for(const x of[12,30,98,116])p(at(P2("M44 100L64 20L84 100Z"),x,94+Math.abs(x-64)*.14,.3,(x-64)*.5),"iron",{n:2,ink:2.4,edge:1.2});p(P2("M40 88L64 120L88 88L98 94L70 128L58 128L30 94Z"),"cin",{n:7,ink:2.6});
   for(const s of[0,1])p(s?mir("M34 52C22 46 10 50 4 60C12 70 26 70 36 64Z"):P2("M34 52C22 46 10 50 4 60C12 70 26 70 36 64Z"),B,{n:5,ink:2.8});p(P2("M64 16C88 16 100 30 98 50C96 66 88 74 87 86C86 104 78 112 64 112C50 112 42 104 41 86C40 74 32 66 30 50C28 30 40 16 64 16Z"),B,{n:38,b:[30,16,100,112]});p(P2("M64 28C72 40 71 62 68 78L60 78C57 62 56 40 64 28Z"),["#ffffff","#d8d0d0","#847a80"],{n:6,ink:0,edge:0});
   p(P2("M42 86C46 74 82 74 86 86C88 104 80 111 64 111C48 111 40 104 42 86Z"),["#f0ccb8","#a8705f","#46242a"],{n:9,ink:2.2});for(const s of[-1,1]){p(circ(64+s*10,90,3.8,5.4),"ink",{n:0,ink:0,edge:0});p(P2("M"+(64+s*9)+" 56L"+(64+s*28)+" 45L"+(64+s*26)+" 58Q"+(64+s*18)+" 62 "+(64+s*9)+" 56Z"),["#fff6b0","#ff8a2c","#a82a10"],{n:0,ink:2.4,edge:0,glow:"#ff6a2a",gb:12});p(circ(64+s*19,54,2.4),"ink",{n:0,ink:0,edge:0});line(g,"M"+(64+s*7)+" 50L"+(64+s*31)+" 38",5.4,"#0c070a",1);light(g,64+s*13,104,16,"#ffffff",.3)}p(ringP(64,103,11,7),"gold",{rule:"evenodd",n:2,ink:2.2});line(g,"M50 101q-4 4 -8 2M78 101q4 4 8 2",2.4,"#46242a",.9);
   p(P2("M32 40C34 12 48 4 64 4C80 4 94 12 96 40L84 32L76 38L64 26L52 38L44 32Z"),"iron",{n:16});line(g,"M40 28Q64 8 88 28",2.6,"#e2ab44",.95);p(P2("M56 8L64 -10L72 8L68 22L60 22Z"),"cin",{n:5,ink:2.4})}},
 /* Yellow Brows: a chime boy in his master's gold, brows and all; the halo is a cymbal */
 brows:{sc:"radiant",c:"#ffcf5a",f(p,g,r){p(circ(64,48,52),"gold",{n:40,b:[18,2,110,98]});for(const q of[46,40,33])line(g,circ(64,48,q),1.8,"#7a3f0e",.5);for(let i=0;i<16;i++){const a=i*.3927;p(circ(64+Math.cos(a)*49,48+Math.sin(a)*49,2.4),"cin",{n:0,ink:1.2,edge:0})}
   p(P2("M0 128C4 100 26 94 44 88L84 88C102 94 124 100 128 128Z"),["#ffd26a","#c4701e","#5a260c"],{n:26});p(P2("M42 86C50 100 78 100 86 86L96 92L70 128L58 128L32 92Z"),"cin",{n:9,ink:2.8});p(P2("M8 128L18 104L30 128Z"),["#b8a898","#5a4638","#221610"],{n:3,ink:1.8});p(P2("M104 116L112 104L120 122L110 128Z"),["#fffae6","#dccba4","#7c6547"],{n:3,ink:1.8});
   p(P2("M64 14C88 14 98 32 96 54C95 78 84 96 64 96C44 96 33 78 32 54C30 32 40 14 64 14Z"),SK.gilt,{n:32,b:[32,14,98,96]});for(const s of[-1,1])p(circ(64+s*33,56,5.4,10),SK.gilt,{n:2,ink:2.4});g.fillStyle="rgba(120,60,20,.24)";g.fill(P2("M74 16C92 24 98 38 96 54C95 78 86 92 70 96C86 74 88 40 74 16Z"));p(P2("M80 66L90 62L88 78L80 80Z"),SK.fair,{n:2,ink:1.2,edge:.8});p(P2("M42 24L52 20L50 30L42 32Z"),SK.fair,{n:2,ink:1.2,edge:.8});
   g.fillStyle="rgba(228,80,40,.34)";g.fill(circ(44,66,7,5));g.fill(circ(82,66,6,5));for(const s of[-1,1])beastEye(g,64+s*14,53,7,5,"#8a4a1a",{lid:.36,lidc:"#d89a3e",look:1});for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M60 41C52 28 38 23 24 28C12 32 4 44 0 62C12 52 22 46 30 45C24 50 18 58 16 68C28 54 44 45 60 45Z"),["#fffbd0","#ffd02e","#b8780e"],{n:12,ink:2.8});line(g,m("M54 39C42 32 26 34 10 48M50 42C40 39 30 44 22 56"),1.7,"#b8780e",.75)}
   p(P2("M58 60Q64 56 70 60Q72 68 64 68Q56 68 58 60Z"),SK.gilt,{n:3,ink:1.8});line(g,"M46 76Q62 88 82 73",3,"#5a1a14",.98);line(g,"M82 73q3 -2 2 -5",2.2,"#5a1a14",.9);p(P2("M52 79.6Q62 84.4 74 78.6Q63 88 52 79.6Z"),"cream",{n:0,ink:.8,edge:0});p(circ(64,12,11,9),["#5a4a42","#221818","#080506"],{n:5});p(P2("M54 16L74 16L72 23L56 23Z"),"cin",{n:2,ink:2});for(const s of[-1,1])p(circ(64+s*28,22,6.6),["#5a4a42","#221818","#080506"],{n:3,ink:2.4})}},
 /* Ox-Head, night shift, constable of the dead */
 ox:{sc:"hollow",c:"#9ac0e8",f(p,g,r){const O=["#e4e8f0","#8a94ac","#363e56"];light(g,64,60,64,"#8ab4e8",.5);line(g,"M16 128L22 40",7,"#120c10",1);line(g,"M16 128L22 40",4,"#5a5464",1);p(P2("M8 44C6 24 10 12 12 4C16 16 15 26 17 32L20 32L22 0C26 10 26 24 25 32L29 32C31 24 34 14 38 6C40 18 38 34 34 46Z"),"iron",{n:6,ink:2.6});
   for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M44 34C30 38 18 32 18 10C6 34 16 58 40 54Z"),"cream",{n:9});p(m("M36 52C24 48 14 54 10 62C18 70 30 68 38 62Z"),O,{n:4,ink:2.6})}p(P2("M4 128C8 102 28 94 44 88L84 88C100 94 120 102 124 128Z"),["#7a88b0","#2c3454","#0e1224"],{n:22});p(P2("M44 88L64 116L84 88L92 94L68 128L60 128L36 94Z"),["#ffffff","#d4dae6","#76809a"],{n:6,ink:2.4});
   p(P2("M64 22C86 22 97 36 95 54C93 70 86 78 85 88C84 104 77 111 64 111C51 111 44 104 43 88C42 78 35 70 33 54C31 36 42 22 64 22Z"),O,{n:34,b:[32,22,98,112]});p(P2("M44 88C48 78 80 78 84 88C86 104 78 110 64 110C50 110 42 104 44 88Z"),["#ffe6dc","#d0a49c","#6a464e"],{n:9,ink:2.2});for(const s of[-1,1]){p(circ(64+s*9,93,3.4,4.6),"ink",{n:0,ink:0,edge:0});beastEye(g,64+s*17,58,7,6.4,"#6a9adc",{lid:.5,lidc:"#a8b0c4",ly:1.4});line(g,"M"+(64+s*10)+" 48L"+(64+s*26)+" 47",4,"#2a3048",.95)}line(g,"M54 104Q64 101 75 104",2.6,"#4a2a34",.95);
   p(P2("M36 38C34 20 46 6 64 6C82 6 94 20 92 38C80 30 48 30 36 38Z"),["#5a5a74","#1e1c2c","#08070e"],{n:14});p(P2("M33 36Q64 22 95 36L95 45Q64 31 33 45Z"),"cin",{n:5,ink:2.4});p(P2("M58 26L70 26L72 40L56 40Z"),"gold",{n:3,ink:2.2});p(P2("M66 8C74 -10 92 -12 100 -4C92 2 82 8 74 14Z"),["#ffffff","#b8d0f0","#4a6a9a"],{n:4,ink:2.4});
   line(g,"M112 78L112 92",2.6,"#1a1218",1);p(P2("M102 92L122 92C128 100 128 112 122 120L102 120C96 112 96 100 102 92Z"),["#ffffff","#bfe0ff","#4a7ac0"],{n:6,ink:2.4,glow:"#9ac8ff",gb:14});line(g,"M107 94L105 118M117 94L119 118",1.6,"#2a4a80",.7)}},
 /* anyone the road brings along */
 hood:{sc:"steel",c:"#b8a888",f(p,g,r){p(P2("M4 128C8 98 26 88 42 82L86 82C102 88 120 98 124 128Z"),["#d8c8a4","#75664c","#2a2218"],{n:28});p(P2("M44 84L64 108L84 84L92 92L66 122L62 122L36 92Z"),["#c8785c","#7a2c24","#300e0e"],{n:6,ink:2.4});face(g,r,p,{skin:"brown",eye:"#5a3a22",brow:[0,0],bc:"#2a1a14",mouth:1,lid:.35,age:.5});g.fillStyle="rgba(14,8,10,.45)";g.fill(P2("M36 22L92 22L90 54C78 46 50 46 38 54Z"));p(P2("M64 -4C80 8 110 24 126 40C104 50 24 50 2 40C18 24 48 8 64 -4Z"),["#ffeec0","#c79a56","#66431f"],{n:34});for(let i=0;i<9;i++)line(g,"M64 0L"+(8+i*14)+" "+(40+Math.sin((i+.5)/9*3.1416)*6),1.5,"#6a4620",.5);line(g,"M40 48C42 70 52 84 62 92M88 48C86 70 76 84 66 92",2.2,"#a8302a",.8)}}
};
const ptCache={},ptKey=n=>{n=String(n||"").toLowerCase();if(PT[n])return n;
  for(const id in NB.classes||{}){const h=(NB.classes[id].heroName||"").toLowerCase();if(h&&PT[id]&&(h===n||h.split(" ")[0]===n))return id}
  const m=[["wukong","monk"],["monkey","monk"],["bajie","warrior"],["pigsy","warrior"],["zhu","warrior"],["wujing","paladin"],["sandy","paladin"],["sanzang","priest"],["tripitaka","priest"],["pilgrim","priest"],["iron fan","mage"],["ironfan","mage"],["white bone","rogue"],["whitebone","rogue"],["erlang","hunter"],["cui","warlock"],["judge","warlock"],["earth","earth"],["tudi","earth"],["keeper","earth"],["turtle","turtle"],["guanyin","guanyin"],["bodhisattva","guanyin"],["miraculous","goldfish"],["goldfish","goldfish"],["bull","bull"],["brow","brows"],["ox-head","ox"],["ox head","ox"],["oxhead","ox"],["creditor","ox"],["boss0","goldfish"],["boss1","bull"],["boss2","brows"]].find(q=>n.includes(q[0]));return m?m[1]:"hood"};
/* a head study: ink line, grey wash, and just enough colour to tell skin from silk */
function portrait(name){
  const k=ptKey(name);if(ptCache[k])return ptCache[k];const c=soft(320),g=c.getContext("2d"),d=PT[k],seed=hash("pt"+k),r=NB.rng(seed+1),S=NB.SCHOOLS[d.sc];g.scale(2.5,2.5);
  inkCtx(S,"steel",.6,()=>{
    ground(g,S,"steel",seed);
    /* one wide round stroke behind the head, in the colour of the hero */
    const P=[],a0=r()*6.283,pc=PIG[d.sc]||INK3;for(let i=0;i<=14;i++){const a=a0+i/14*5.7;P.push([64+Math.cos(a)*53,60+Math.sin(a)*52,i===0?5:i===14?3:11+Math.sin(i*1.3)*3.4])}g.save();g.globalCompositeOperation="multiply";const w=g.createRadialGradient(64,60,10,64,60,56);w.addColorStop(0,css(pc,.05));w.addColorStop(.86,css(pc,.24));w.addColorStop(1,css(pc,0));g.fillStyle=w;g.fillRect(0,0,128,128);hairs(g,r,P,pc,{dry:.45,gap:.08,s:1.3,a:.6});g.restore();
    const o=soft(320),h=o.getContext("2d");h.scale(2.5,2.5);h.translate(6.4,7);h.scale(.9,.95);LINEW=.76;d.f((p,m,q)=>form(h,r,p,mat(m,S),q),h,r);LINEW=1;weather(o,seed,{wob:1.5,dry:.62,grain:.8});g.drawImage(o,0,0,128,128)});
  g.setTransform(2.5,0,0,2.5,0,0);finishIcon(g,S,seed);return ptCache[k]=c;
}
const ptUrls={};const portraitUrl=n=>{const k=ptKey(n);return ptUrls[k]||(ptUrls[k]=portrait(k).toDataURL())};
NB.icons.portrait=portrait;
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
  const t0="THE",t1="EIGHTY-FIRST",t2="TRIAL",s0=.34,w0=wordW(t0,s0,22),s1=.63,w1=wordW(t1,s1,6),s2=1.2,w2=wordW(t2,s2,9),x1=320-w1/2,x2=306-w2/2;
  inkWord(g,t0,x1+6,232,s0,22,r,{hair:.8,dry:.18});inkWord(g,t1,x1,276,s1,6,r,{hair:1.1,dry:.24});inkWord(g,t2,x2,344,s2,9,r,{hair:1.5,dry:.34,gap:.08,w:1.12});
  for(let i=0;i<16;i++){const k=r();g.fillStyle=css(INK,.7+r()*.3);g.fill(circ(x2-10+r()*(w2+30),340+r()*140,.8+k*k*3.2,.7+k*k*2.6))}
  weather(c,31,{wob:1.2,dry:.75,grain:.6});
  g.setTransform(s,0,0,s,50*s,60*s);sealMark(g,x2+w2+16,408,46,9);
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
/* ================================================================ frame of the interface */
const C=NB.combat,ui=document.getElementById("ui");let U=16;
const el=(cls,par,html,tag="div")=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;if(par)par.append(e);return e};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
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
let kwRe=null,kwMap=null,kwN=0;
function rich(s){
  const n=Object.keys(NB.statuses).length;if(n!==kwN){kwN=n;kwMap={};for(const k in NB.statuses){const d=NB.statuses[k];kwMap[d.name]=schoolT(d.school)}for(const k in NB.SCHOOLS)kwMap[NB.SCHOOLS[k].name]=schoolT(k);kwRe=new RegExp("\\b("+Object.keys(kwMap).map(x=>x.replace(/[^\w ]/g,"\\$&")).sort((a,b)=>b.length-a.length).join("|")+")\\b","g")}
  /* the purse holds silver, whatever the ledger of the shop calls it */
  s=String(s??"").replace(/(\d%?) gold\b(?! leaf)/g,"$1 silver").replace(/\bgold found\b/g,"silver found");
  return esc(s).split("\n").map(l=>l.replace(kwRe,(m)=>"\u0001"+m+"\u0002").replace(/([+\-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?(?:\s?\u2192\s?[+\-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?)?)/g,"<b>$1</b>").replace(/\u0001([^\u0002]+)\u0002/g,(m,w)=>'<i style="color:'+(kwMap[w]||"#1b1613")+'">'+w+"</i>")).join("<br>");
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
const slots=[],slotX=i=>K.bx+K.dash+.5+i*K.ss+(i?.1:0)+(i>1?.62:0)+Math.max(0,i-2)*.48;      /* light and heavy stand together, the three skills after them */
for(let i=0;i<5;i++){const x=slotX(i),e=place(el("slot",con),x,K.sy,K.ss,K.ss),c=el("",e,undefined,"canvas");const bt=i>1?el("beat",e):null;const ke=el("key",e,keyHtml(i));slots.push({e,ke,c,bt,g:c.getContext("2d"),i,k:"",flash:0,was:true})}
const dashE=place(el("slot dash",con),K.bx-.1,K.sy+.36,K.dash,K.dash),dashC=el("",dashE,undefined,"canvas");const dashK2=el("key sm",dashE,keyHtml("dash"));const pipsE=el("pips",dashE);let dashK="";
const bellE=place(el("bell",con),32.75,.25,7.6,8.31),halo=el("halo",bellE),bellC=el("bc",bellE,undefined,"canvas"),rings=el("rings",bellE,"<i></i><i></i>"),bellT=el("pct",bellE),bellB=el("beat rnd",bellE);const bellK2=el("key",bellE,keyHtml(5));let bellK="",bellW=false;
/* a row of seals on the upper edge: counted points, runes, charges. def.pips={name,max,color,desc,get(h)}, 3.4 = three full and the fourth at 40 % */
const ppE=place(el("ppr",con),K.bx,-.46,K.bw,1.6),ppL=[];let ppN=-1,ppV=-1,ppC="";
function drawPips(h){
  const d=h.def.pips,n=d?Math.round(typeof d.max==="function"?d.max(h):d.max):0;if(n!==ppN){ppN=n;ppV=-1;ppE.innerHTML="";ppL.length=0;for(let i=0;i<n;i++)ppL.push(el("",ppE,undefined,"i"));cls(hud,"haspips",n>0)}
  if(!n)return;const c=d.color||h.def.resource.color||"#ffd36a";if(c!==ppC){ppC=c;ppE.style.setProperty("--c",css(inkC(c)));ppE.style.setProperty("--cl",c)}
  let v=0;try{v=cl(+d.get(h)||0,0,n)}catch(x){}const q=Math.round(v*24)/24;if(q===ppV)return;const was=Math.floor(ppV+1e-6),now=Math.floor(q+1e-6);ppV=q;
  ppL.forEach((e,i)=>{const f=cl(q-i,0,1);if(e._f!==f){e._f=f;e.style.setProperty("--f",(f*100).toFixed(0)+"%")}cls(e,"on",f>=1);if(i>=was&&i<now&&was>=0){e.classList.remove("pop");void e.offsetWidth;e.classList.add("pop")}});
  cls(ppE,"full",now>=n);if(was>=0&&now>was)NB.emit("pip",{h,n:now,max:n});
}
/* the level: one step for every room */
const lvE=place(el("lvl",con),.2,6.2,2.3,2.3);let lvN=-1;
function drawLevel(){const s=NB.run.state,n=s?(s.step|0)+1:1;if(n!==lvN){const up=lvN>0&&n>lvN;lvN=n;lvE.textContent=n;lvE.classList.remove("up");if(up){void lvE.offsetWidth;lvE.classList.add("up")}}}
const buffs=Row(hud,"bf",2.2,()=>false),debs=Row(hud,"db",2.2,()=>true),heroCast=CastBar(hud,"me");

function drawSlot(s,a,h,dt){
  const lit=!!(h.proc&&h.proc.slot===a.slot);cls(s.e,"proc",lit);let want=false;if(!lit&&h.def.glow){try{want=!!h.def.glow(h,a.slot)}catch(x){}}cls(s.e,"want",want);
  const cdm=a.cdMax||1,cd=lit?0:Math.max(0,a.cdT),none=lit?false:a.charges?a.ch<1:cd>0,cost=lit?0:C.cost(h,a),poor=h.res<cost-.001;let use=true;if(a.usable&&!none&&!poor){try{use=a.usable(h,a)===true}catch(x){}}
  const rdy=!none;if(rdy&&!s.was){s.flash=.5;cls(s.e,"rdy",false);void s.e.offsetWidth;cls(s.e,"rdy",true)}if(!rdy)cls(s.e,"rdy",false);s.was=rdy;if(s.flash>0)s.flash=Math.max(0,s.flash-dt);
  const act=!!(h.cast&&h.cast.ability===a)||(s.i<2&&h.lock>0&&(h.form?h.form.slot===s.i:h.comboA===a)),px=Math.round(K.ss*U*DPR()),fr=cd>0?Math.ceil(cd/cdm*180)/180:0,t=none?secs(cd):"",k=px+iconKey(a.icon)+fr+t+(a.charges?a.ch:"")+poor+use+act+lit+Math.ceil(s.flash*40);
  cls(s.e,"press",NB.input.slot[s.i]||NB.input.pressed[s.i]>.12);if(k===s.k)return;s.k=k;
  const g=s.g,z=px/64;if(s.c.width!==px){s.c.width=s.c.height=px}g.clearRect(0,0,px,px);g.save();g.clip(slotHole(z));g.imageSmoothingQuality="high";g.drawImage(NB.icons.get(a.icon,192),2*z,2*z,60*z,60*z);
  if(poor||!use){g.globalCompositeOperation="saturation";g.fillStyle="#808080";g.fillRect(0,0,px,px);g.globalCompositeOperation="source-over";g.fillStyle=none?"rgba(232,222,200,.16)":"rgba(232,222,200,.46)";g.fillRect(0,0,px,px);if(poor&&!none){g.globalCompositeOperation="multiply";g.fillStyle=css(mix(inkC(h.def.resource.color),PAPER,.62));g.fillRect(0,38*z,px,px);g.globalCompositeOperation="source-over"}}
  if(fr>0){const a0=-Math.PI/2+(1-fr)*NB.TAU,cx=32*z;g.globalCompositeOperation="multiply";g.fillStyle=none?"#7d746a":"#b3a99a";g.beginPath();g.moveTo(cx,cx);g.arc(cx,cx,46*z,a0,Math.PI*1.5);g.closePath();g.fill();g.globalCompositeOperation="source-over";
    g.strokeStyle=css(CIN);g.lineWidth=2.2*z;g.beginPath();g.moveTo(cx,cx);g.lineTo(cx+Math.cos(a0)*46*z,cx+Math.sin(a0)*46*z);g.stroke()}
  if(s.flash>0){const f=s.flash/.5,q=g.createRadialGradient(32*z,32*z,0,32*z,32*z,46*z*(1.3-f*.5));q.addColorStop(0,"rgba(255,252,240,"+f*.95+")");q.addColorStop(.6,css(PIG[a.school]||CIN,f*.7));q.addColorStop(1,css(PIG[a.school]||CIN,0));g.fillStyle=q;g.fillRect(0,0,px,px);g.globalCompositeOperation="source-over"}
  g.restore();g.drawImage(slotFrame(px,act?"brass":none||poor?"iron":"bronze"),0,0);
  if(t){g.fillStyle="rgba(24,20,17,.74)";g.fill(circ(32*z,32*z,(t.length>2?17:t.length>1?15.5:12)*z,12*z));g.font="bold "+(t.length>2?21:25)*z+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=6*z;g.strokeStyle="rgba(20,17,15,.96)";g.strokeText(t,32*z,33*z);g.fillStyle=cd<3?"#ffdf9a":"#fbf4e4";g.fillText(t,32*z,33*z)}
  if(a.charges){bead(g,53*z,12*z,8.5*z,a.ch>0?RIM.brass:RIM.iron);g.font="bold "+13*z+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#1a0c0a";g.fillText(a.ch,53*z,12.8*z)}
}
const SERIF='"Trial Serif","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
function drawDash(h){
  const n=Math.max(1,h.mods.dashes),cd=(h.def.dash&&h.def.dash.cd)||1.1,fr=h.dashN<n?Math.ceil(cl(h.dashCd/cd,0,1)*60)/60:0,px=Math.round(K.dash*U*DPR()),k=px+"|"+h.dashN+"|"+n+"|"+fr;if(k===dashK)return;dashK=k;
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
/* the beat all skills share, shown as a dark fan that opens on every skill. Light and heavy do not wait for it */
let beatV=-1,beatOn=false;
function drawBeat(h,dt){
  const on=h.beat>0&&h.beatMax>0,v=on?Math.round((1-h.beat/h.beatMax)*72)/72:1;
  if(v!==beatV){beatV=v;const t=v.toFixed(3);for(const s of slots)if(s.bt)s.bt.style.setProperty("--b",t);bellB.style.setProperty("--b",t)}
  if(on!==beatOn){beatOn=on;cls(con,"onbeat",on);if(!on)for(const s of slots){if(!s.bt)continue;s.e.classList.remove("tick");if(s.was){void s.e.offsetWidth;s.e.classList.add("tick")}}}
}

/* ================================================================ target, boss, room and boons */
const tgt=el("tgt",hud);skin(tgt,{t:4,alpha:.95,studs:0,seed:21});const tgK2=el("lkf",tgt);el("lkt",tgt,"<b>Locked on</b>");const tgI=el("tgi",tgt,undefined,"canvas"),tgN=el("tgn",tgt),tgR=el("tgr",tgt),tgB=Bar(tgt,{cls:"thp",col:"#c9502f",text:1,seed:5}),tgS=Row(tgt,"ts",1.75,s=>s.def.harmful),tgC=CastBar(tgt,"tc");
const bos=el("bos",hud),boLk=el("lkt",bos,"<b>Locked on</b>"),boN=el("bon",bos),boT=el("bot",bos),boW=el("bow",bos),boB=Bar(bos,{cls:"bhp",col:"#b3402b",text:1,seed:15,bare:1}),boX=el("nts",boB.e),boS=Row(bos,"bs",2,s=>s.def.harmful),boC=CastBar(bos,"bcast");
skin(tgK2,(g,w,h,u)=>{const r=NB.rng(3);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=a?w:0,y=b?h:0,sx=a?-1:1,sy=b?-1:1,L=18*u;hairs(g,r,[[x+sx*L,y,2*u],[x+sx*4*u,y,4.6*u],[x,y+sy*2*u,4.4*u],[x,y+sy*L*.8,1.6*u]],CIN,{dry:.2,s:.8*u})}});
skin(boB.e,(g,w,h,u)=>{const r=NB.rng(31);trough(g,0,0,w,h,u,RIM.bronze);for(const s of[-1,1])hairs(g,r,[[s<0?-2*u:w+2*u,h*.5,3*u],[s<0?-13*u:w+13*u,h*.36,5.4*u],[s<0?-26*u:w+26*u,h*.62,1.4*u]],INK,{dry:.5,gap:.06,s:.9*u})});
const reg=el("reg",hud);skin(reg,{t:4,alpha:.95,studs:0,seed:9});const rgN=el("rgn",reg),rgR=el("rgr",reg),rgC=el("rgc",reg,undefined,"canvas"),gold=el("gold",reg,coinImg+"<span></span>"),goldT=gold.lastChild,waveT=el("wv",reg);
const boonE=el("boons",hud),toastE=el("toasts",hud),findE=el("finds",hud),edgE=el("edg",hud),warnE=el("warn",hud),promptE=el("prompt",hud);
const boKE=el("bok",bos),boK=[0,1].map(()=>{const e=el("bk",boKE),n=el("",e,"","span"),t=el("bkb",e),b=el("",t,undefined,"i");e.style.display="none";return{e,n,b,f:-1}});
let wave=null,regK="",boonK="",goldV=0,goldS=-1,curT=null,curB=null,stick=0,hoverT=null,hoverC=0;
const REG=NB.run.places||[];
const items=()=>{const s=NB.run.state;if(!s)return[];const g=s.gear?(Array.isArray(s.gear)?s.gear:Object.values(s.gear)):[];return[...g.filter(Boolean).map(x=>Object.assign({gearItem:true},x)),...(s.boons||[]).filter(Boolean)]};
const itemIcon=b=>b.icon||{glyph:b.glyph||"rune",school:b.school},rar=b=>cl(b.rarity|0,0,3);
const itemName=b=>b.title||b.name||"Blessing";
const steps=()=>6;
/* width of a bold line in em of #ui; fitName makes a name smaller when it has less room than that */
const msG=cv(1).getContext("2d"),inkW=(t,z=1)=>{msG.font="bold 100px "+SERIF;return msG.measureText(t).width/100*z},fitName=(e,t,z,max)=>{const w=inkW(t,z);e.style.fontSize=(w>max?Math.max(z*.72,z*max/w):z).toFixed(3)+"em"};
/* in the last fight: kings already beaten */
const kingsDone=()=>{const n=NB.game.node;return n&&n.type==="boss"&&n.last&&NB.foes.kingsLeft?Math.max(0,3-NB.foes.kingsLeft()):0};
function drawRegion(){
  const s=NB.run.state,nd=NB.game.node;if(!s)return;const n=steps(),i=nd&&nd.type==="boss"?n-1:Math.min(n-1,(nd&&nd.index!==undefined?nd.index:s.index)|0),k=[s.region,i,nd&&nd.type,nd&&nd.label,U,innerWidth,NB.room&&NB.room.name,wave&&wave.n,kingsDone()].join("|");if(k===regK)return;regK=k;
  /* six stops to a kingdom, six kingdoms: the count climbs to eighty-one */
  txt(rgN,(NB.room&&NB.room.name)||REG[s.region]||"");txt(rgR,"Trial "+(NB.game.state==="victory"?81:NB.run.trial(nd,nd&&nd.type==="boss"?kingsDone():wave?wave.n:1))+" of 81"+(nd&&nd.type==="elite"?", hard":""));txt(waveT,wave&&wave.of>1&&nd&&(nd.type==="fight"||nd.type==="elite")?"Wave "+wave.n+"/"+wave.of:"");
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
  let t=NB.target&&NB.target.alive?NB.target:hoverT&&hoverT.alive?hoverT:null;if(t&&t.boss)t=null;if(t)stick=.9;else{stick-=dt;if(stick>0&&curT&&!curT.gone)t=curT}
  cls(tgt,"on",!!t);cls(tgt,"side",!!curB);cls(tgt,"locked",!!t&&NB.lock===t);cls(bos,"locked",!!curB&&NB.lock===curB);
  if(t){if(t!==curT){curT=t;tgC.stop();tgB.snap(cl(t.hp/t.maxHp,0,1));const k=iconKey(foeIcon(t))+U+!!t.elite;if(k!==tgK){tgK=k;const p=Math.round(3*U*DPR());tgI.width=tgI.height=p;tgI.getContext("2d").drawImage(tile(foeIcon(t),p,t.elite?"oathbound":"iron"),0,0)}txt(tgN,t.name||"Foe");txt(tgR,t.elite?(t.trait||"Elite"):"");cls(tgt,"elite",!!t.elite);cls(tgt,"long",!!t.elite&&(t.trait||"").length>42);fitName(tgN,t.name||"Foe",1.02,19.6);tgB.paint()}
    tgB.set(t.hp/t.maxHp);txt(tgB.L,NB.n(Math.max(0,t.hp))+" / "+NB.n(t.maxHp));txt(tgB.R,Math.max(0,Math.ceil(t.hp/t.maxHp*100))+"%");tgS.update(t.statuses.length>4?t.statuses.filter(s=>s.def.harmful).slice(innerWidth<1200?-4:-5):t.statuses);tgC.update(t.alive?t.cast:null,dt,"cloud")}
  else if(curT){curT=null;tgS.update([]);tgC.update(null,1)}
  tgB.tick(dt);
}
function updBoss(dt){
  let b=null;for(const e of NB.ents)if(e.boss&&e.team==="foe"&&(e.alive||e.deadT<2)){if(!b||!b.alive&&e.alive||e.alive&&e===NB.game.boss||e.alive&&e===NB.lock)b=e}
  /* other kings who stand at the same time: small bars below */
  let k2=0;for(const e of NB.ents)if(e.boss&&e.team==="foe"&&e.alive&&e!==b&&k2<2){const q=boK[k2++];q.e.style.display="";txt(q.n,e.name||"");const f=Math.round(e.hp/e.maxHp*200)/200;if(f!==q.f){q.f=f;q.b.style.transform="scaleX("+f+")"}}for(;k2<2;k2++)if(boK[k2].e.style.display!=="none")boK[k2].e.style.display="none";
  if(b!==curB){curB=b;cls(bos,"on",!!b);if(b){txt(boN,b.name||"");fitName(boN,b.name||"",1.72,33);txt(boT,b.title||"");boB.snap(1);let ph=(b.phases||(b.def&&b.def.phases)||[]);ph=(Array.isArray(ph)?ph:[]).map(x=>typeof x==="number"?x:x&&(x.at||x.hp)).filter(x=>x>0&&x<1);if(!ph.length)ph=[.67,.34];boX.innerHTML=ph.map(p=>'<i style="left:'+p*100+'%"></i>').join("");requestAnimationFrame(()=>boB.paint())}else{boS.update([]);boC.update(null,1)}}
  if(!b)return;boB.set(b.hp/b.maxHp,0);boB.tick(dt);txt(boB.L,NB.n(Math.max(0,b.hp))+" / "+NB.n(b.maxHp));txt(boB.R,Math.max(0,Math.ceil(b.hp/b.maxHp*100))+"%");boS.update(b.statuses);boC.update(b.alive?b.cast:null,dt,"cloud");
  for(const i of boX.children)cls(i,"past",b.hp/b.maxHp<parseFloat(i.style.left)/100);
}

/* ================================================================ tooltips */
const abLine=(a,h)=>{const l=[],num=f=>{try{return Math.round((typeof f==="function"?f(h||{mods:C.baseMods(),vars:{},res:0},a):f||0)*10)/10}catch(x){return 0}},c=num(a.cost),cd=num(a.cd);
  l.push(a.cast?"Cast "+a.cast+" s":a.channel?"Channel "+a.channel.dur+" s":"Instant");if(a.range)l.push("Range "+a.range);const r=(h?h.def:selDef||{}).resource||{name:""};
  const top=[];if(a.ult)top.push("Needs a full gourd");else if(c)top.push(c+" "+r.name);else if(a.gain&&typeof a.gain==="number")top.push("Builds "+a.gain+" "+r.name);if(cd)top.push(cd+" s cooldown"+(a.charges>1?", "+a.charges+" charges":""));if(a.interrupt)top.push("Interrupts");return[top,l]};
let selDef=null;
function tipAbility(a,h,i){const[t,l]=abLine(a,h);return{rim:"bronze",html:'<div class="th">'+tileImg(a.icon,"bronze")+"<div><h4>"+esc(a.name)+'</h4><div class="t2"><span style="color:'+schoolT(NB.ownSchool(a.school))+'">'+(i===0?"Light attack":i===1?"Heavy attack":esc((NB.SCHOOLS[a.school]||{name:""}).name))+"</span><span>"+(onPad()?'<span class="kc">'+keyHtml(i)+"</span>":esc(i===0?"Left mouse":i===1?"Right mouse":"Key "+keyL(i)))+'</span></div></div></div><div class="t3">'+t.concat(l).map(x=>"<span>"+esc(x)+"</span>").join("")+"</div><p>"+rich(a.desc||"")+"</p>"}}
function tipItem(b){const r=rar(b),R=NB.RARITY[r];return{rim:RARE[r],html:'<div class="th">'+tileImg(itemIcon(b),RARE[r])+'<div><h4 style="color:'+rarC(r)+'">'+esc(itemName(b))+(b.level>1?" "+b.level:"")+'</h4><div class="t2"><span style="color:'+rarC(r)+'">'+R.name+"</span><span>"+esc(b.gearItem?b.tag||"Gear":b.def&&b.def.patron&&NB.run.patrons&&NB.run.patrons[b.def.patron]?NB.run.patrons[b.def.patron].name:b.tag||"Blessing")+"</span></div></div></div><p>"+rich(b.desc||"")+"</p>"+(b.flavor||b.flavour||b.quote?'<p class="fl">'+esc(b.flavor||b.flavour||b.quote)+"</p>":"")}}
function tipStatus(s){const d=s.def,m=d.mods||{},L=[];const pc=(k,n)=>{if(m[k]!==undefined)L.push(n+" "+(m[k]>=1?"+":"")+Math.round((m[k]-1)*100)+"%")};pc("speed","Move speed");pc("dealt","Damage dealt");pc("taken","Damage taken");pc("haste","Attack speed");if(d.dot)L.push(NB.n(d.dot*s.stacks*s.power)+" damage every "+d.every+" s");if(d.hot)L.push(NB.n(d.hot*s.stacks*s.power)+" healing every "+d.every+" s");if(d.stun)L.push("Cannot act");if(d.root)L.push("Cannot move");if(d.silence)L.push("Cannot cast");if(d.veil)L.push("Foes cannot see you");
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
function relabel(){comboLabels();for(const s of slots)s.ke.innerHTML=keyHtml(s.i);bellK2.innerHTML=keyHtml(5);dashK2.innerHTML=keyHtml("dash");ui.classList.toggle("pad",onPad());document.documentElement.classList.toggle("pad",onPad());hideTip();hovE=null;rstX=NB.input.mx;rstY=NB.input.my}
NB.on("device",relabel);NB.keyMark=keyMark;NB.padMark=padMark;
/* the HUD never takes the mouse: hovering is found by comparing positions */
let hot=null,hotAt=0,hovE=null,hovT=0,rstX=null,rstY=0;      /* rst: where the mouse rested when a screen closed; no tip until it has moved */
const hotList=()=>{const L=[],add=(e,f)=>{const r=e.getBoundingClientRect();if(r.width)L.push([r,f,e])};slots.forEach((s,i)=>add(s.e,()=>NB.hero&&NB.hero.abs[i]&&tipAbility(NB.hero.abs[i],NB.hero,i)));add(bellE,()=>NB.hero&&NB.hero.abs[5]&&tipAbility(NB.hero.abs[5],NB.hero,5));add(dashE,()=>{const d=NB.hero&&NB.hero.def&&NB.hero.def.dash;return tipText("Dash",(d&&d.desc?d.desc+"\n":"")+"Nothing can hurt you while you dash.")});add(ppE,()=>{const d=NB.hero&&NB.hero.def.pips;return d&&tipText(d.name,d.desc||"")});add(lvE,()=>tipText("Level "+lvN,"Every room behind you makes you stronger by the same step:\n+"+Math.round(NB.run.grow.dmg*100)+"% damage and +"+Math.round(NB.run.grow.hp*1000)/10+"% health."));add(pic,()=>{const p=NB.hero&&NB.hero.def.passive;return p&&tipText(p.name,p.desc)});
  add(rsB.e,()=>{const r=NB.hero&&NB.hero.def.resource;return r&&tipText(r.name,r.desc||"Fuels your abilities.")});for(const b of boonE.children)add(b,()=>tipItem(b._b));for(const w of[buffs,debs,tgS,boS])for(const c of w.chips)if(c.on)add(c.e,()=>c.s&&tipStatus(c.s));return L};
function hudHover(dt){
  if(onPad())return;  hotAt-=dt;if(!hot||hotAt<=0){hot=hotList();hotAt=.4}const x=NB.input.mx,y=NB.input.my;let f=null;if(rstX!==null){if(Math.hypot(x-rstX,y-rstY)<5)return;rstX=null}for(const q of hot){const r=q[0];if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){f=q;break}}
  if(!f){if(hovE){hovE=null;hideTip()}return}if(hovE!==f[2]){hovE=f[2];hovT=.22;hideTip()}if(hovT>0){hovT-=dt;if(hovT<=0){let r=f[0];if(con.contains(f[2])){const q=con.getBoundingClientRect();r={left:r.left,right:r.right,width:r.width,height:r.height,top:q.top,bottom:q.bottom}}showTip(f[1](),r)}}
}

/* ================================================================ HUD update, once per drawn frame */
let hudOn=false,curH=null,warnT=0,lowOn=false,resName="";
const hudNew=h=>{curH=h;wave=null;regK=boonK="";curT=null;stick=0;bellK=dashK="";ppN=ppV=lvN=-1;bellW=false;beatV=-1;comboReset();for(const s of slots){s.k="";s.was=true;s.flash=0}rsB.color(h.def.resource.color||"#7fd6c2");resName=h.def.resource.name||"";hpB.snap(1);const p=Math.round(6.12*U*DPR());pic.width=pic.height=p;const g=pic.getContext("2d");g.clip(circ(p/2,p/2,p/2));g.drawImage(portrait(h.cls),-p*.06,-p*.03,p*1.12,p*1.12);bars.forEach(b=>b.paint())};
function hudUpdate(dt){
  const h=NB.hero;if(!hudOn||!h)return;if(h!==curH)hudNew(h);
  hpB.set(h.hp/h.maxHp,h.shield/h.maxHp);hpB.tick(dt);rsB.set(h.res/h.resMax);rsB.tick(9);
  txt(hpB.L,h.name);txt(hpB.R,NB.n(Math.max(0,h.hp))+" / "+NB.n(h.maxHp)+(h.shield>0?"  +"+NB.n(h.shield):""));txt(rsB.L,resName);txt(rsB.R,Math.floor(h.res)+" / "+Math.round(h.resMax));
  for(const s of slots){const a=h.abs[s.i];if(a)drawSlot(s,a,h,dt)}drawDash(h);drawBell(h);drawPips(h);drawLevel();drawBeat(h,dt);comboUpdate(h,dt);
  const full=h.toll>=100;if(full!==bellW){bellW=full;cls(bellE,"full",full);if(full)sfx("tollFull")}cls(bellE,"press",NB.input.pressed[5]>.12);
  let a=0,b=0;const B=hudUpdate.b||(hudUpdate.b=[]),D=hudUpdate.d||(hudUpdate.d=[]);B.length=D.length=0;for(const s of h.statuses)(s.def.harmful?D:B).push(s);if(B.length>10)B.length=10;buffs.update(B);debs.update(D);cls(hud,"two",B.length>0&&D.length>0&&B.length+D.length>9);
  heroCast.update(h.cast,dt);updBoss(dt);updTarget(dt);drawRegion();drawBoons();
  const s=NB.run.state;if(s){goldV=Math.abs(s.gold-goldV)<1?s.gold:lerp(goldV,s.gold,Math.min(1,dt*9));const q=Math.round(goldV);if(q!==goldS){if(q>goldS&&goldS>=0){gold.classList.remove("bump");void gold.offsetWidth;gold.classList.add("bump")}goldS=q;goldT.textContent=q}}
  const low=h.alive&&h.hp/h.maxHp<.3;if(low!==lowOn){lowOn=low;cls(vig,"low",low);cls(hpB.e,"low",low);if(low)sfx("heart")}
  if(warnT>0){warnT-=dt;if(warnT<=0){cls(warnE,"on",false);cls(boW,"on",false)}}
  const G=NB.game,p=G.state==="clear"?(G.getOrb&&G.getOrb()?"Step into the light":G.doors&&G.doors.length?"Walk through a door":""):"";if(p!==promptE._p){promptE._p=p;if(p)promptE.textContent=p;cls(promptE,"on",!!p)}
  if(!G.paused)hudHover(dt);else{rstX=NB.input.mx;rstY=NB.input.my;if(hovE){hovE=null;hideTip()}}
}
function toast(html,rim){const e=el("toast",toastE,html);skin(e,{rim,n:8,t:3.2,studs:0,alpha:.95});requestAnimationFrame(()=>e.classList.add("on"));setTimeout(()=>e.classList.remove("on"),3400);setTimeout(()=>{unskin(e);e.remove()},3900);while(toastE.children.length>3){unskin(toastE.firstChild);toastE.firstChild.remove()}}
/* the core also reports a released or cancelled hero skill as an interrupt: only a stun or fear counts as one */
const heroForced=()=>!!NB.hero&&NB.hero.statuses.some(s=>s.def.stun||s.def.fear);
/* the middle of the picture belongs to the fight: a refused button answers above the bar, a hint stands at the upper edge, in a king fight inside his plate */
NB.on("warn",t=>{if(!hudOn)return;t=String(t);const own=curH&&curH.denied===t;if(curH)curH.denied=null;if(own&&t==="Not ready yet")return;   /* the button itself turns red and shows the seconds */
  const E=!own&&curB?boW:warnE;cls(E===boW?warnE:boW,"on",false);txt(E,t);if(E===warnE)cls(warnE,"say",!own);E.classList.remove("on");void E.offsetWidth;E.classList.add("on");E._con=true;warnT=own?.9:2.6});
NB.on("wave",w=>{wave=w});NB.on("grown",e=>{if(!hudOn||!e.h||!e.h.alive)return;C.after(.5,()=>{if(e.h.alive&&!e.h.gone){say(e.h,"Level "+e.level,"#ffe08a",1.15);NB.fx.ring(e.h.x,e.h.z,1.7,{school:"radiant",dur:.5})}})});for(const k of["roomStart","roomClear"])NB.on(k,()=>{wave=null;regK=""});
NB.on("rewarded",e=>{const c=e&&e.choice;if(c&&hudOn)toast(tileImg(itemIcon(c),RARE[rar(c)])+'<div><small>Gained</small><b style="color:'+rarC(rar(c))+'">'+esc(itemName(c))+"</b></div>",RARE[rar(c)])});
NB.on("interrupt",e=>{if(e.ent===NB.hero){if(heroForced())heroCast.broken();else heroCast.stop()}else if(e.ent===curT)tgC.broken();else if(e.ent===curB)boC.broken()});
NB.on("damage",e=>{if(e.tgt===NB.hero&&hudOn&&e.dealt>0){pic.classList.remove("hurt");void pic.offsetWidth;pic.classList.add("hurt")}});
/* something for the pot: equal finds are counted on one slip */
const finds={};
NB.on("ingredient",e=>{if(!e||!hudOn)return;const n=e.n||1;let f=finds[e.id];if(f&&f.e.isConnected&&f.till>NB.time+.3){f.n+=n;f.b.textContent="+"+f.n;f.e.classList.remove("bumpy");void f.e.offsetWidth;f.e.classList.add("bumpy");return}
  const t=el("find",findE,tileImg(e.icon||{glyph:"bowl",school:"verdant"},"fine")+"<b>+"+n+"</b><span>"+esc(e.name||"Something edible")+"</span>");finds[e.id]={e:t,b:t.children[1],n,till:NB.time+2.6};requestAnimationFrame(()=>t.classList.add("on"));setTimeout(()=>t.classList.remove("on"),2900);setTimeout(()=>t.remove(),3300);while(findE.children.length>4)findE.firstChild.remove()});
/* the edge of the view lights up when a blow strikes true */
NB.on("proc",e=>{if(!hudOn)return;edgE.style.setProperty("--c",schoolC(e.a.school));edgE.className="edg";void edgE.offsetWidth;edgE.className="edg on"});
NB.on("procUsed",e=>{if(!hudOn)return;edgE.style.setProperty("--c",schoolC(e.a.school));edgE.className="edg";void edgE.offsetWidth;edgE.className="edg use";const q=slots[e.a.slot];if(q){q.e.classList.remove("spent");void q.e.offsetWidth;q.e.classList.add("spent")}});
/* one icon takes about 8 ms to paint. All of them are painted ahead, one per picture, but only while nothing is being fought: on the title, in menus, talks, fades and cleared rooms */
let ahead=null;
NB.on("frame",()=>{
  if(ahead&&!ahead.length)return;const G=NB.game;if(!G||!G.state)return;const calm=hudOn?G.paused||G.fading||G.state==="clear"||G.state==="safe":typeof warm==="undefined"||!warm.length;if(!calm)return;
  if(!ahead){ahead=[];const seen=new Set(),add=i=>{if(!i||!i.glyph)return;const k=iconKey(i);if(!seen.has(k)){seen.add(k);ahead.push(i)}};
    try{for(const k in NB.statuses){const s=NB.statuses[k];add({glyph:s.glyph,school:s.school})}for(const sc of["rime","ember","radiant"])for(const g of["mask","skull","crown"])add({glyph:g,school:sc});for(const f of Object.values(NB.foes.types||{}))add(f.icon);const A=NB.run.audit||{};for(const b of A.LIST||[])add({glyph:b.glyph,school:b.school});for(const l of NB.run.lessons.list())add(l.icon)}catch(e){}return}
  const i=ahead.shift();try{NB.icons.get(i,192)}catch(e){}
});
/* ================================================================ overlay canvas: combat numbers, foe bars, edge hints */
let OW=1,OH=1,OD=1;const sprites=new Map(),digits=new Map();
/* words drawn before the font is ready are thrown away and set again */
if(document.fonts)Promise.all(["","bold ","italic ","italic bold "].map(s=>document.fonts.load(s+'20px "Trial Serif"'))).then(()=>sprites.clear(),()=>{});
/* words are set in the serif */
function sprite(s,px,fill,it){
  px=Math.max(7,Math.round(px));const k=s+"|"+px+fill+(it||"");let q=sprites.get(k);if(q){sprites.delete(k);sprites.set(k,q);return q}
  if(sprites.size>300)sprites.delete(sprites.keys().next().value);
  const f=(it?"italic ":"")+"bold "+px*OD+"px "+SERIF,c=cv(1),g=c.getContext("2d");g.font=f;const w=g.measureText(s).width,p=px*OD*.28;c.width=Math.ceil(w+p*2);c.height=Math.ceil(px*OD*1.34);
  g.font=f;g.textBaseline="middle";g.lineJoin="round";const y=c.height*.53;g.strokeStyle=css(INK,.97);g.lineWidth=Math.max(1.5,px*OD*.13);g.strokeText(s,p,y);const L=g.createLinearGradient(0,c.height*.18,0,c.height*.82);L.addColorStop(0,css(lite(fill,.3)));L.addColorStop(1,css(lite(fill,.1)));g.fillStyle=L;g.fillText(s,p,y);
  q={c,w:c.width/OD,h:c.height/OD,tw:w/OD,th:px*.8};sprites.set(k,q);return q;
}
const stamp=(q,x,y,k=1)=>og.drawImage(q.c,x-q.w*k/2,y-q.h*k/2,q.w*k,q.h*k);
/* ---- damage numbers. Every value to tune sits here; sizes are css pixels at 1280x720 and grow with the window ----
   One blow, one number. Flat white: light attack. Flat yellow: heavy attacks, fusions and skills. A critical shoots up, drops back and stands still.
   What to look at: the newest number of a foe is bright, older ones step back. In a blast the strongest blows are written large, the rest small. Everything that only trickles (burns, poison, helpers, blessings)
   is one quiet sum beside the foe that counts up. */
const FCT=NB.fct={
  scale:1,pool:96,edge:1.35,critEdge:1.25,space:0,critSpace:0,                  /* thin dark line, no shadow; space between digits in % of their height */
  live:null,styles:{                                                /* h: height of a digit */
    hit:{h:20,fill:"#FFFFFF"},
    skill:{h:21,fill:"#FAE51A"},
    critHit:{h:29,fill:"#FFFFFF",crit:true},
    critSkill:{h:29,fill:"#FAE51A",crit:true},
    tick:{h:14,fill:"#EBD9A0",life:1.05,at:[42,6],a:.82},            /* burn, poison, helpers, blessings: one sum per foe */
    heal:{h:18,fill:"#46E24A",prefix:"+",life:1.1,at:[-52,4]},
    taken:{h:21,fill:"#FF4B3E",prefix:"-",life:1.1,at:[52,4]}       /* damage to the hero */
  },
  normal:{life:1.15,in:.08,fade:.3},
  critical:{life:1.4,from:.15,peak:1.72,grow:.12,shrink:.15,fade:.35,jump:26},
  tier:{base:25,at:.9,step:.17,min:.84,max:1.26,ult:1.18},             /* size by strength: .9 at 25 damage, .17 more for every ten times as much; the ultimate on top */
  chain:{rest:.045,peak:.09,wait:.03},                               /* criticals in a row, for each step: resting size, extra height of the jump, longer at the top */
  wave:{gap:.012,within:.12,max:9},                                  /* criticals of one blast: seconds between two pops */
  one:{sec:.15,crit:.11},                                            /* blows of one skill on one foe closer together than this are one number that counts up */
  blast:{full:3,k:.74,peak:1.28,a:.86,life:.8},                      /* one blast over many foes: so many large numbers, then size, jump, strength and life of the others */
  older:[1,.62,.4],                                                  /* strength of the newest number of a foe, the one before, the ones before that */
  king:1.12,                                                         /* numbers over a king are larger */
  place:{gap:.6,row:40,first:34,rowCost:62,glide:60,most:3,mostKing:4,hold:.4}, /* gap in digit heights, rows upwards from the head, most numbers of one foe, seconds a critical keeps its place */
  word:{life:1.2,px:17,fade:.35},
  onCrit:null                                                       /* function({tgt,amount,x,y}); also sent as event "critShown". Freeze, shake and sound listen to "damage" in fx.js and audio.js */
};
/* numerals: our own drawing, even strokes with flared ends; comma, plus and minus from Marcellus (lib/font-LICENSE.txt). Box 100 high */
const NUM={"0": [91.5, "M81.5 50 81.4 54.3 81 58.5 80.3 62.7 79.4 66.8 78.2 70.8 76.7 74.7 75.1 78.4 73.1 81.9 71 85.1 68.6 88.1 65.9 90.9 63.1 93.3 60.1 95.4 57 97.1 53.7 98.4 50.3 99.4 46.9 99.9 43.5 100 40.1 99.9 36.7 99.4 33.3 98.4 30 97.1 26.9 95.4 23.9 93.3 21.1 90.9 18.4 88.1 16 85.1 13.9 81.9 11.9 78.4 10.3 74.7 8.8 70.8 7.6 66.8 6.7 62.7 6 58.5 5.6 54.3 5.5 50 5.6 45.7 6 41.5 6.7 37.3 7.6 33.2 8.8 29.2 10.3 25.3 11.9 21.6 13.9 18.1 16 14.9 18.4 11.9 21.1 9.1 23.9 6.7 26.9 4.6 30 2.9 33.3 1.6 36.7 0.6 40.1 0.1 43.5 0 46.9 0.1 50.3 0.6 53.7 1.6 57 2.9 60.1 4.6 63.1 6.7 65.9 9.1 68.6 11.9 71 14.9 73.1 18.1 75.1 21.6 76.7 25.3 78.2 29.2 79.4 33.2 80.3 37.3 81 41.5 81.4 45.7ZM66.5 50 66.4 46.7 66.1 43.3 65.6 40.1 64.9 36.9 64.1 33.9 63 30.9 61.9 28.2 60.6 25.6 59.2 23.3 57.6 21.1 56 19.2 54.3 17.5 52.6 16.1 50.9 14.9 49.1 13.9 47.2 13.2 45.4 12.7 43.5 12.5 41.6 12.7 39.8 13.2 37.9 13.9 36.1 14.9 34.4 16.1 32.7 17.5 31 19.2 29.4 21.1 27.8 23.3 26.4 25.6 25.1 28.2 24 30.9 22.9 33.9 22.1 36.9 21.4 40.1 20.9 43.3 20.6 46.7 20.5 50 20.6 53.3 20.9 56.7 21.4 59.9 22.1 63.1 22.9 66.1 24 69.1 25.1 71.8 26.4 74.4 27.8 76.7 29.4 78.9 31 80.8 32.7 82.5 34.4 83.9 36.1 85.1 37.9 86.1 39.8 86.8 41.6 87.3 43.5 87.5 45.4 87.3 47.2 86.8 49.1 86.1 50.9 85.1 52.6 83.9 54.3 82.5 56 80.8 57.6 78.9 59.2 76.7 60.6 74.4 61.9 71.8 63 69.1 64.1 66.1 64.9 63.1 65.6 59.9 66.1 56.7 66.4 53.3Z"], "1": [51.5, "M22.8 1H28.8L29.9 0H37.4L36.7 1H38V79.4L38.1 83.5L38.5 87.6L39.2 91.8L40.2 95.9L41.5 100H19.3L20.6 95.9L21.6 91.8L22.3 87.6L22.7 83.5L22.8 79.4V14.2L6.5 19L5.5 15.5L20.4 8.5L22.8 6.4Z"], "2": [86.5, "M20.4 24.9 5.5 16.1 6.5 14.8 7.6 13.5 8.7 12.2 9.9 11 11 9.8 12.2 8.7 13.5 7.8 14.7 6.8 16 6 17.2 5.2 18.5 4.5 19.8 3.8 21.1 3.2 22.4 2.7 23.7 2.2 25 1.8 26.3 1.4 27.6 1.1 28.9 0.8 30.2 0.6 31.5 0.4 32.8 0.2 34.1 0.1 35.4 0 36.7 0 38 0 40 0 42 0.1 43.9 0.3 45.8 0.6 47.7 1 49.5 1.4 51.2 2 52.9 2.7 54.6 3.4 56.1 4.2 57.7 5.2 59.1 6.2 60.5 7.4 61.8 8.6 63 9.9 64.1 11.3 65.1 12.8 66 14.3 66.8 15.9 67.5 17.6 68.1 19.3 68.6 21.1 69 22.9 69.2 24.7 69.4 26.5 69.4 28.6 69.3 31.3 68.9 34.2 68.2 37 67.4 39.7 66.3 42.4 65.1 45 63.7 47.6 62.2 50.2 60.6 52.8 58.8 55.3 57 57.8 55 60.4 52.9 62.9 50.8 65.4 48.6 67.9 46.2 70.5 43.9 73.1 41.4 75.6 39 78.2 36.4 80.8 33.9 83.4 31.3 86.1 29.8 87.5H68.9L76.5 84.9L75.5 92.3V100H10.1V87.5H11.7L11 86.8L13.6 84L16.3 81.3L19 78.6L21.6 76L24.2 73.4L26.7 70.8L29.2 68.2L31.6 65.7L33.9 63.2L36.1 60.8L38.3 58.3L40.3 56L42.3 53.6L44.1 51.3L45.8 49L47.4 46.8L48.8 44.7L50.1 42.5L51.2 40.5L52.2 38.5L53 36.6L53.6 34.8L54.1 33.1L54.4 31.4L54.6 29.9L54.7 28.3L54.7 27.4L54.6 26.3L54.5 25.4L54.3 24.4L54.1 23.6L53.9 22.7L53.6 21.9L53.3 21.1L52.9 20.4L52.6 19.7L52.1 19L51.6 18.3L51.1 17.7L50.5 17L49.9 16.4L49.2 15.8L48.4 15.3L47.6 14.8L46.6 14.3L45.6 13.9L44.5 13.5L43.4 13.2L42.2 12.9L40.8 12.7L39.5 12.5L37.9 12.5L37 12.5L36.1 12.6L35.2 12.6L34.3 12.8L33.4 12.9L32.5 13.1L31.6 13.3L30.8 13.6L30 13.8L29.2 14.2L28.4 14.5L27.6 14.9L26.9 15.3L26.2 15.8L25.6 16.3L25 16.9L24.4 17.5L23.8 18.1L23.3 18.8L22.8 19.5L22.3 20.2L21.9 21L21.5 21.9L21.1 22.8L20.8 23.7Z"], "3": [82.5, "M17.4 21 6.8 8 7.8 7.4 8.9 6.8 10 6.2 11 5.6 12.1 5 13.2 4.5 14.3 4 15.4 3.6 16.5 3.2 17.6 2.8 18.7 2.4 19.8 2.1 20.8 1.8 21.9 1.5 23 1.3 24.1 1 25.2 0.8 26.3 0.7 27.4 0.5 28.5 0.4 29.6 0.2 30.8 0.1 31.9 0.1 33 0 34.1 0 35.3 0 37.1 0 39 0.1 40.8 0.3 42.6 0.5 44.3 0.9 46 1.3 47.6 1.8 49.2 2.3 50.8 3 52.2 3.7 53.7 4.6 55 5.5 56.3 6.5 57.5 7.6 58.7 8.8 59.7 10 60.7 11.3 61.5 12.7 62.3 14.2 63 15.7 63.5 17.2 64 18.8 64.3 20.4 64.6 22 64.7 23.7 64.8 25.4 64.7 27.3 64.5 29.2 64.2 31.1 63.7 33 63.1 34.7 62.4 36.5 61.5 38.1 60.5 39.7 59.4 41.1 58.3 42.5 57 43.8 55.6 45 55.4 45.2 56 45.5 57.9 46.5 59.7 47.5 61.4 48.6 63.1 49.9 64.6 51.2 66 52.7 67.3 54.2 68.5 55.9 69.6 57.7 70.5 59.5 71.2 61.5 71.8 63.5 72.2 65.5 72.4 67.6 72.5 69.7 72.4 72 72.2 74.3 71.8 76.5 71.2 78.6 70.5 80.7 69.6 82.6 68.6 84.5 67.4 86.2 66.2 87.9 64.8 89.4 63.3 90.8 61.7 92.1 60.1 93.3 58.4 94.3 56.6 95.3 54.8 96.2 52.9 96.9 51 97.6 49.1 98.2 47 98.7 45 99.1 42.9 99.5 40.8 99.7 38.7 99.9 36.5 100 34.3 100 33.1 100 31.9 100 30.8 100 29.7 99.9 28.5 99.9 27.4 99.8 26.3 99.7 25.2 99.6 24.1 99.5 23 99.4 21.9 99.3 20.8 99.2 19.7 99.1 18.7 99 17.6 98.8 16.5 98.6 15.4 98.5 14.3 98.3 13.2 98.1 12.1 97.9 11 97.6 9.9 97.4 8.8 97.1 7.7 96.8 6.6 96.5 5.5 96.2 12.9 80.7 13.6 81.3 14.3 81.8 14.9 82.3 15.6 82.8 16.3 83.3 17 83.7 17.7 84.1 18.4 84.5 19.2 84.9 19.9 85.2 20.7 85.6 21.5 85.8 22.3 86.1 23.1 86.4 23.9 86.6 24.8 86.8 25.6 86.9 26.5 87.1 27.4 87.2 28.4 87.3 29.3 87.4 30.2 87.5 31.2 87.5 32.2 87.5 33.2 87.6 34.2 87.6 36 87.5 37.7 87.4 39.4 87.2 41 86.9 42.6 86.6 44.1 86.2 45.5 85.8 46.8 85.3 48.1 84.7 49.3 84.1 50.4 83.5 51.4 82.8 52.3 82.1 53.1 81.3 53.9 80.5 54.6 79.7 55.2 78.9 55.7 78.1 56.2 77.2 56.6 76.3 56.9 75.3 57.2 74.3 57.4 73.3 57.6 72.2 57.7 71 57.7 69.7 57.7 68.7 57.6 67.7 57.5 66.8 57.3 66 57 65.1 56.7 64.3 56.4 63.5 56 62.8 55.4 62 54.8 61.2 54.1 60.4 53.3 59.7 52.4 58.9 51.4 58.2 50.3 57.5 49 56.8 47.7 56.2 46.2 55.6 44.6 55.1 42.9 54.7 41.1 54.3 39.1 53.9 37.1 53.6 35 53.4 34.5 53.4 33 53.6 31.1 53.8 31 53.3 30.3 53.3 30.4 47.5 29.8 41.3 30.5 41.2 30.5 40.8 33 40.9 33.1 40.8 34.7 40.5 36.1 40.2 37.5 39.8 38.9 39.3 40.1 38.8 41.3 38.3 42.4 37.7 43.4 37.2 44.3 36.5 45.1 35.9 45.9 35.2 46.6 34.6 47.2 33.9 47.7 33.2 48.2 32.5 48.6 31.8 48.9 31.1 49.2 30.4 49.4 29.6 49.6 28.9 49.8 28.1 49.9 27.2 50 26.3 50 25.3 50 24.5 50 23.8 49.9 23 49.7 22.3 49.6 21.6 49.4 21 49.2 20.3 49 19.7 48.7 19.2 48.4 18.6 48 18 47.6 17.5 47.2 16.9 46.7 16.4 46.1 15.9 45.5 15.4 44.8 14.9 44.1 14.5 43.2 14 42.3 13.7 41.3 13.3 40.3 13 39.1 12.8 37.9 12.6 36.6 12.5 35.2 12.4 34.4 12.4 33.5 12.5 32.7 12.5 31.8 12.6 31 12.7 30.2 12.9 29.4 13 28.7 13.2 27.9 13.4 27.2 13.6 26.4 13.9 25.7 14.2 25 14.5 24.4 14.8 23.7 15.2 23.1 15.6 22.4 16 21.8 16.4 21.2 16.9 20.6 17.4 20.1 17.9 19.5 18.5 19 19 18.5 19.6 18 20.3Z"], "4": [99.5, "M57.1 0 59 1.5H71.3V64.2H81.8L89.5 62.6L87 76.2H86.5V76.7H71.3V79.5L71.4 83.6L71.8 87.7L72.5 91.8L73.5 95.9L74.8 100H52.7L54 95.9L55 91.8L55.6 87.7L56 83.6L56.1 79.5V76.7H8.2V67.1L5.5 65L7.6 62.3L9.8 59.6L11.9 56.9L16.2 51.5L18.4 48.8L20.5 46.1L22.7 43.3L24.8 40.6L29.1 35.2L31.3 32.5L35.6 27.1L37.7 24.4L39.9 21.7L42 19L44.2 16.3L46.3 13.5L50.6 8.1L52.8 5.4ZM56.1 24.4 55.5 25.1 53.4 27.8 49.1 33.3 46.9 36 42.6 41.4 40.5 44.1 36.2 49.5 31.9 54.9 29.7 57.6 25.4 63.1 24.5 64.2H56.1V24.4Z"], "5": [82.5, "M13.9 2 19.8 2.4V1H61.3L69 0L66.1 15.7L58.9 13.3H28L28 13.9L27.9 15.7L27.7 19.4L27.6 21.2L27.4 24.9L27.3 26.7L27.1 30.4L27 32.2L26.9 34L26.8 35.4L27.2 35.3L28.2 35.1L29.2 35L30.2 34.8L31.2 34.7L32.2 34.6L33.2 34.6L34.2 34.5L35.1 34.5L36.2 34.4L37.2 34.4L39.4 34.5L41.6 34.6L43.7 34.8L45.8 35.1L47.9 35.5L49.9 36L51.8 36.6L53.7 37.2L55.6 38L57.3 38.9L59 40L60.7 41.1L62.2 42.3L63.7 43.6L65.1 45.1L66.3 46.6L67.5 48.2L68.6 49.9L69.5 51.7L70.3 53.6L71 55.6L71.5 57.6L72 59.6L72.3 61.7L72.4 63.9L72.5 66.1L72.4 68.5L72.2 71L71.8 73.3L71.2 75.6L70.5 77.8L69.6 80L68.6 82L67.4 83.9L66.1 85.7L64.7 87.5L63.3 89L61.7 90.5L60 91.9L58.2 93.2L56.4 94.3L54.5 95.3L52.6 96.3L50.6 97.1L48.6 97.8L46.5 98.4L44.4 98.9L42.2 99.3L40 99.6L37.8 99.8L35.6 100L33.4 100L32.1 100L31 100L29.8 100L28.7 99.9L27.6 99.9L26.5 99.8L25.4 99.7L24.3 99.7L23.2 99.6L22.1 99.5L21.1 99.4L20 99.3L18.9 99.2L17.9 99.1L16.8 99L15.8 98.9L14.8 98.7L13.7 98.6L12.7 98.4L11.6 98.2L10.6 98L9.6 97.8L8.5 97.5L7.5 97.3L6.4 97L5.5 96.7L12.9 81.3L13.5 81.8L14 82.3L14.6 82.8L15.2 83.2L15.8 83.6L16.4 84L17.1 84.4L17.7 84.7L18.4 85.1L19.1 85.4L19.9 85.7L20.6 86L21.4 86.2L22.2 86.4L23 86.7L23.8 86.9L24.7 87L25.6 87.2L26.5 87.3L27.4 87.4L28.3 87.5L29.3 87.5L30.2 87.6L31.2 87.6L32.3 87.7L33.2 87.7L35 87.6L36.7 87.5L38.3 87.2L39.9 86.9L41.5 86.5L42.9 86.1L44.4 85.6L45.7 85L47 84.3L48.2 83.6L49.4 82.9L50.5 82L51.5 81.2L52.4 80.3L53.2 79.3L54 78.4L54.7 77.4L55.3 76.3L55.8 75.2L56.3 74.1L56.7 72.9L57.1 71.7L57.4 70.4L57.6 69L57.7 67.6L57.7 66L57.7 64.7L57.6 63.4L57.5 62.1L57.2 60.9L57 59.8L56.7 58.8L56.3 57.8L55.9 56.8L55.4 55.9L54.9 55L54.4 54.2L53.7 53.4L53.1 52.6L52.3 51.9L51.5 51.2L50.6 50.5L49.6 49.9L48.6 49.3L47.4 48.8L46.2 48.3L44.9 47.8L43.5 47.5L42 47.2L40.5 47L38.9 46.8L37.1 46.8L36.4 46.8L35.6 46.8L34.9 46.9L34.2 46.9L33.5 47L32.7 47.1L32.1 47.3L31.4 47.4L30.7 47.5L30 47.7L29.4 47.9L28.7 48.1L28.1 48.3L27.4 48.6L26.8 48.8L26.2 49.1L25.5 49.4L24.9 49.7L24.3 50.1L23.7 50.4L23 50.8L22.4 51.2L21.8 51.6L21.1 52.1L20.5 52.5L19.8 53L15.1 46.3L11.5 46.1L11.7 42.4L11.8 40.6L12 36.9L12.1 35.1L12.2 33.2L12.3 31.4L12.4 29.5L12.6 25.9L12.7 24L12.9 20.4L13 18.5L13.2 14.9L13.3 13L13.5 9.4L13.6 7.5Z"], "6": [88.5, "M78.5 67.3 78.3 70.4 77.9 73.3 77.1 76.3 76.1 79.1 74.8 81.8 73.3 84.4 71.5 86.9 69.4 89.1 67.2 91.2 64.8 93.1 62.3 94.7 59.6 96.2 56.9 97.4 54 98.4 51 99.1 48 99.6 45 99.9 42 100 39 99.9 36 99.6 33 99.1 30 98.4 27.1 97.4 24.4 96.2 21.7 94.7 19.2 93.1 16.8 91.2 14.6 89.1 12.5 86.9 10.7 84.4 9.2 81.8 7.9 79.1 6.9 76.3 6.1 73.3 5.7 70.4 5.5 67.3 5.5 66.7 5.5 66.7 5.5 65 5.6 63.3 5.7 61.5 5.9 59.8 6.1 58.1 6.4 56.4 6.7 54.6 7.1 53 7.5 51.3 8 49.6 8.5 47.9 9.1 46.3 9.7 44.7 10.4 43 11.1 41.4 11.9 39.8 12.7 38.3 13.6 36.7 14.5 35.2 15.4 33.6 16.4 32.1 17.5 30.6 18.5 29.1 19.7 27.6 20.8 26.2 22 24.8 23.3 23.2 24.8 21.6 26.3 20 27.8 18.5 29.4 17.1 31 15.7 32.7 14.4 34.4 13.2 36.1 12.1 37.9 11 39.7 9.9 41.5 9 43.3 8.1 45.2 7.2 47.1 6.5 49.1 5.7 51 5.1 53 4.4 55 3.8 57 3.2 59.1 2.7 61.1 2.1 63.2 1.6 65.3 1 67.5 0.5 69.6 0 70.7 16 68.7 15.8 66.9 15.7 65.2 15.6 63.4 15.6 61.7 15.8 60 16 58.3 16.3 56.7 16.7 55.1 17.2 53.6 17.7 52.1 18.4 50.6 19 49.1 19.8 47.7 20.5 46.3 21.3 45 22.2 43.7 23.1 42.4 24.1 41.1 25.1 39.9 26.1 38.7 27.2 37.5 28.4 36.3 29.6 35.2 30.9 34.1 32.2 32.9 33.6 31.9 34.9 31 36.1 33 35.6 36 35.1 39 34.8 42 34.7 45 34.8 48 35.1 51 35.6 54 36.3 56.9 37.3 59.6 38.5 62.3 40 64.8 41.6 67.2 43.5 69.4 45.6 71.5 47.8 73.3 50.3 74.8 52.9 76.1 55.6 77.1 58.4 77.9 61.4 78.3 64.3ZM63.7 67.3 63.6 65.7 63.4 64.1 63 62.5 62.5 60.9 61.9 59.4 61.1 57.8 60.2 56.4 59.1 54.9 57.9 53.6 56.5 52.3 55.1 51.2 53.4 50.1 51.7 49.2 49.9 48.4 48 47.8 46.1 47.3 44 47 42 46.8 40 47 37.9 47.3 36 47.8 34.1 48.4 32.3 49.2 30.6 50.1 28.9 51.2 27.5 52.3 26.1 53.6 24.9 54.9 23.8 56.4 22.9 57.8 22.1 59.4 21.5 60.9 21 62.5 20.6 64.1 20.4 65.7 20.3 67.3 20.4 69 20.6 70.6 21 72.2 21.5 73.8 22.1 75.3 22.9 76.9 23.8 78.3 24.9 79.8 26.1 81.1 27.5 82.4 28.9 83.5 30.6 84.6 32.3 85.5 34.1 86.3 36 86.9 37.9 87.4 40 87.7 42 87.9 44 87.7 46.1 87.4 48 86.9 49.9 86.3 51.7 85.5 53.4 84.6 55.1 83.5 56.5 82.4 57.9 81.1 59.1 79.8 60.2 78.3 61.1 76.9 61.9 75.3 62.5 73.8 63 72.2 63.4 70.6 63.6 69Z"], "7": [84.5, "M15.5 13.1 8 16.8 5.5 0 12.8 1H72V8.3L74.5 9.7L73.1 12.1L71.8 14.6L70.5 17.2L69.1 19.8L67.7 22.6L66.4 25.4L65 28.3L63.7 31.2L62.3 34.3L60.9 37.4L59.6 40.6L58.2 44L56.9 47.3L55.5 50.8L54.2 54.4L52.9 58L51.6 61.8L50.3 65.6L49 69.5L47.8 73.5L46.5 77.6L45.3 81.8L44.3 86.1L43.5 90.5L43.1 95.2L43 100L23.5 95.4L25.8 91L27.7 86.6L29.4 82.2L30.8 77.8L32.1 73.5L33.4 69.3L34.7 65.1L36 61.1L37.4 57.1L38.7 53.3L40.1 49.5L41.5 45.8L42.9 42.2L44.3 38.7L45.7 35.2L47.2 31.9L48.6 28.6L50 25.4L51.5 22.3L52.9 19.3L54.4 16.3L55.8 13.5L56 13.1H15.5Z"], "8": [89.5, "M73.9 26.2 73.7 28.7 73.3 31.2 72.6 33.6 71.7 36 70.5 38.2 69.1 40.3 67.5 42.2 65.7 44 64 45.5 65.2 46.2 67.7 47.9 69.9 49.7 72 51.8 73.9 54 75.5 56.4 76.9 58.9 78 61.6 78.8 64.3 79.3 67.2 79.5 70.1 79.3 72.9 78.8 75.8 78 78.6 76.9 81.2 75.5 83.8 73.9 86.2 72 88.4 69.9 90.4 67.7 92.3 65.2 93.9 62.7 95.4 60 96.6 57.2 97.7 54.4 98.6 51.5 99.2 48.5 99.7 45.5 99.9 42.5 100 39.5 99.9 36.5 99.7 33.5 99.2 30.6 98.6 27.8 97.7 25 96.6 22.3 95.4 19.8 93.9 17.3 92.3 15.1 90.4 13 88.4 11.1 86.2 9.5 83.8 8.1 81.2 7 78.6 6.2 75.8 5.7 72.9 5.5 70.1 5.7 67.2 6.2 64.3 7 61.6 8.1 58.9 9.5 56.4 11.1 54 13 51.8 15.1 49.7 17.3 47.9 19.8 46.2 21 45.5 19.3 44 17.5 42.2 15.9 40.3 14.5 38.2 13.3 36 12.4 33.6 11.7 31.2 11.3 28.7 11.1 26.2 11.3 23.7 11.7 21.2 12.4 18.8 13.3 16.4 14.5 14.2 15.9 12.1 17.5 10.2 19.3 8.4 21.2 6.7 23.2 5.3 25.4 4 27.7 2.9 30 2 32.4 1.2 34.9 0.7 37.4 0.3 40 0 42.5 0 45 0 47.6 0.3 50.1 0.7 52.6 1.2 55 2 57.3 2.9 59.6 4 61.8 5.3 63.8 6.7 65.7 8.4 67.5 10.2 69.1 12.1 70.5 14.2 71.7 16.4 72.6 18.8 73.3 21.2 73.7 23.7ZM64.5 70.1 64.4 68.8 64.2 67.6 63.9 66.3 63.5 65 62.9 63.7 62.2 62.4 61.3 61.2 60.2 59.9 59 58.7 57.7 57.6 56.1 56.5 54.5 55.6 52.7 54.7 50.8 54 48.8 53.4 46.7 53 44.6 52.7 42.5 52.6 40.4 52.7 38.3 53 36.2 53.4 34.2 54 32.3 54.7 30.5 55.6 28.9 56.5 27.3 57.6 26 58.7 24.8 59.9 23.7 61.2 22.8 62.4 22.1 63.7 21.5 65 21.1 66.3 20.8 67.6 20.6 68.8 20.5 70.1 20.6 71.3 20.8 72.6 21.1 73.8 21.5 75.1 22.1 76.4 22.8 77.7 23.7 79 24.8 80.2 26 81.4 27.3 82.5 28.9 83.6 30.5 84.6 32.3 85.4 34.2 86.1 36.2 86.7 38.3 87.1 40.4 87.4 42.5 87.6 44.6 87.4 46.7 87.1 48.8 86.7 50.8 86.1 52.7 85.4 54.5 84.6 56.1 83.6 57.7 82.5 59 81.4 60.2 80.2 61.3 79 62.2 77.7 62.9 76.4 63.5 75.1 63.9 73.8 64.2 72.6 64.4 71.3ZM59.3 26.2 59.2 25.2 59.1 24.2 58.9 23.2 58.6 22.2 58.1 21.2 57.6 20.1 56.9 19.1 56.1 18.1 55.2 17.1 54.2 16.2 53 15.4 51.7 14.6 50.4 13.9 48.9 13.3 47.4 12.8 45.8 12.4 44.2 12.2 42.5 12.1 40.8 12.2 39.2 12.4 37.6 12.8 36.1 13.3 34.6 13.9 33.3 14.6 32 15.4 30.8 16.2 29.8 17.1 28.9 18.1 28.1 19.1 27.4 20.1 26.9 21.2 26.4 22.2 26.1 23.2 25.9 24.2 25.8 25.2 25.7 26.2 25.8 27.2 25.9 28.2 26.1 29.2 26.4 30.2 26.9 31.2 27.4 32.3 28.1 33.3 28.9 34.3 29.8 35.2 30.8 36.2 32 37 33.3 37.8 34.6 38.5 36.1 39.1 37.6 39.6 39.2 40 40.6 40.2 42.5 40.1 44.4 40.2 45.8 40 47.4 39.6 48.9 39.1 50.4 38.5 51.7 37.8 53 37 54.2 36.2 55.2 35.2 56.1 34.3 56.9 33.3 57.6 32.3 58.1 31.2 58.6 30.2 58.9 29.2 59.1 28.2 59.2 27.2Z"], "9": [88.5, "M5.5 32.7 5.7 29.6 6.1 26.7 6.9 23.7 7.9 20.9 9.2 18.2 10.7 15.6 12.5 13.1 14.6 10.9 16.8 8.8 19.2 6.9 21.7 5.3 24.4 3.8 27.1 2.6 30 1.6 33 0.9 36 0.4 39 0.1 42 0 45 0.1 48 0.4 51 0.9 54 1.6 56.9 2.6 59.6 3.8 62.3 5.3 64.8 6.9 67.2 8.8 69.4 10.9 71.5 13.1 73.3 15.6 74.8 18.2 76.1 20.9 77.1 23.7 77.9 26.7 78.3 29.6 78.5 32.7 78.5 33.3 78.5 33.3 78.5 35 78.4 36.7 78.3 38.5 78.1 40.2 77.9 41.9 77.6 43.6 77.3 45.4 76.9 47 76.5 48.7 76 50.4 75.5 52.1 74.9 53.7 74.3 55.3 73.6 57 72.9 58.6 72.1 60.2 71.3 61.7 70.4 63.3 69.5 64.8 68.6 66.4 67.6 67.9 66.5 69.4 65.5 70.9 64.3 72.4 63.2 73.8 62 75.2 60.7 76.8 59.2 78.4 57.7 80 56.2 81.5 54.6 82.9 53 84.3 51.3 85.6 49.6 86.8 47.9 87.9 46.1 89 44.3 90.1 42.5 91 40.7 91.9 38.8 92.8 36.9 93.5 34.9 94.3 33 94.9 31 95.6 29 96.2 27 96.8 24.9 97.3 22.9 97.9 20.8 98.4 18.7 99 16.5 99.5 14.4 100 13.3 84 15.3 84.2 17.1 84.3 18.8 84.4 20.6 84.4 22.3 84.2 24 84 25.7 83.7 27.3 83.3 28.9 82.8 30.4 82.3 31.9 81.6 33.4 81 34.9 80.2 36.3 79.5 37.7 78.7 39 77.8 40.3 76.9 41.6 75.9 42.9 74.9 44.1 73.9 45.3 72.8 46.5 71.6 47.7 70.4 48.8 69.1 49.9 67.8 51.1 66.4 52.1 65.1 53 63.9 51 64.4 48 64.9 45 65.2 42 65.3 39 65.2 36 64.9 33 64.4 30 63.7 27.1 62.7 24.4 61.5 21.7 60 19.2 58.4 16.8 56.5 14.6 54.4 12.5 52.2 10.7 49.7 9.2 47.1 7.9 44.4 6.9 41.6 6.1 38.6 5.7 35.7ZM20.3 32.7 20.4 34.3 20.6 35.9 21 37.5 21.5 39.1 22.1 40.6 22.9 42.2 23.8 43.6 24.9 45.1 26.1 46.4 27.5 47.7 28.9 48.8 30.6 49.9 32.3 50.8 34.1 51.6 36 52.2 37.9 52.7 40 53 42 53.2 44 53 46.1 52.7 48 52.2 49.9 51.6 51.7 50.8 53.4 49.9 55.1 48.8 56.5 47.7 57.9 46.4 59.1 45.1 60.2 43.6 61.1 42.2 61.9 40.6 62.5 39.1 63 37.5 63.4 35.9 63.6 34.3 63.7 32.7 63.6 31 63.4 29.4 63 27.8 62.5 26.2 61.9 24.7 61.1 23.1 60.2 21.7 59.1 20.2 57.9 18.9 56.5 17.6 55.1 16.5 53.4 15.4 51.7 14.5 49.9 13.7 48 13.1 46.1 12.6 44 12.3 42 12.1 40 12.3 37.9 12.6 36 13.1 34.1 13.7 32.3 14.5 30.6 15.4 28.9 16.5 27.5 17.6 26.1 18.9 24.9 20.2 23.8 21.7 22.9 23.1 22.1 24.7 21.5 26.2 21 27.8 20.6 29.4 20.4 31Z"], ",": [35.4, "M9.4 93.9Q9.4 92 10.2 90.4Q10.9 88.7 12.1 87.5Q13.3 86.3 14.9 85.6Q16.6 84.9 18.4 84.9Q20.4 84.9 22 85.7Q23.7 86.5 24.9 87.9Q26.1 89.2 26.7 91Q27.4 92.8 27.4 94.8Q27.4 97.8 26.1 101.3Q24.9 104.6 22.8 108.1Q20.8 111.5 18.2 114.8Q15.7 118.1 13.1 121L12.1 122.1L8 118.6L9 117.4Q12.3 113.5 14.4 109.6Q16 106.4 16.5 102.7Q13.9 102.2 11.9 100.2Q9.4 97.7 9.4 93.9Z"], "+": [94.7, "M52.4 45.9H86.7V56.1H52.4V90.3H42.2V56.1H8V45.9H42.2V11.7H52.4V45.9Z"], "-": [66.1, "M8 56.7H58.1V69.6H8Z"], "!": [43.9, "M15.3 67.4Q14.7 61 14 53.8Q13.4 46.5 12.8 39.4Q12.2 32.3 11.8 26Q11.5 19.8 11.2 15Q10.9 10.3 10.9 8V0H34.6V8Q34.6 10.3 34.4 15Q34.2 19.8 33.7 26Q33.3 32.3 32.7 39.4Q32.1 46.5 31.5 53.8Q30.8 61 30.2 67.4ZM11.8 100V80.5H33.7V100Z"]},CH="0123456789,+-",CI={};[...CH].forEach((c,i)=>CI[c]=i);
/* one sheet of ready glyphs per style, painted at the largest scale it is ever shown, so growing never blurs */
function glyphs(name){
  let a=digits.get(name);if(a)return a;const S=FCT.styles[name],u=U/16*FCT.scale,max=S.crit?FCT.critical.peak*1.6:1.4,z=u*OD*max,s=S.h/100*z,o=(S.crit?FCT.critEdge:FCT.edge*Math.sqrt(S.h/20))*z,pd=Math.ceil(o+2),H=Math.ceil(120*s+pd*2);
  a={g:[],k:1/(OD*max),pd,H,cap:S.h*u};
  for(const ch of CH){const L=NUM[ch],c=cv(Math.ceil(L[0]*s+pd*2),H),g=c.getContext("2d"),p=new Path2D();p.addPath(new Path2D(L[1]),new DOMMatrix([s,0,0,s,pd,pd]));g.lineJoin="round";g.lineWidth=o*2;g.strokeStyle="#120c08";g.stroke(p);g.fillStyle=S.fill;g.fill(p);a.g.push({c,adv:(L[0]+(S.crit?FCT.critSpace:FCT.space)*(ch===","?.5:1))*s})}
  digits.set(name,a);return a;
}

/* the pool: fixed objects, nothing is created during a fight. tx,ty: place beside the foe; cx,cy: where it is on the way there */
const POOL=Array.from({length:FCT.pool},()=>({on:false,t:0,life:1,st:"",e:null,at:null,n:0,g:new Uint8Array(14),w:0,h:0,v:0,k:1,sc:1,a:1,tx:0,ty:0,cx:0,cy:0,px:0,py:0,bx:0,by:0,sx:0,sy:0,vis:false,crit:false,peak:2,chain:1,moved:0,old:0,base:1,ab:null,last:0,axis:0,pushed:false,word:null,wave:0,dim:1,kb:1}));
const live=FCT.live=[],_v=new THREE.Vector3();
const clearTexts=()=>{for(const t of live){t.on=false;t.e=t.at=t.word=null}live.length=0};
function take(){for(const t of POOL)if(!t.on)return t;let q=live[0];for(const t of live)if(!t.crit){q=t;break}live.splice(live.indexOf(q),1);return q}
/* writes prefix and number with commas into the entry, without building strings */
const _d=new Uint8Array(12);
function setNum(t,v){
  const S=FCT.styles[t.st],A=glyphs(t.st);let q=Math.max(1,Math.round(v*NB.NUM)),n=0,m=0;t.v=v;if(S.prefix)t.g[n++]=CI[S.prefix];while(q>0&&m<10){_d[m++]=q%10;q=Math.floor(q/10)}for(let i=m-1;i>=0;i--){t.g[n++]=_d[i];if(i&&i%3===0)t.g[n++]=CI[","]}t.n=n;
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
function put(st,e,v,word,k=1,chain=1){
  const t=take(),S=FCT.styles[st]||{},p=fctAnchor(e);t.on=true;t.st=st;t.e=e;t.at=p;t.t=0;t.k=k;t.chain=chain;t.peak=FCT.critical.peak+(chain-1)*FCT.chain.peak;t.word=word||null;t.wave=t.axis=0;t.pushed=false;t.crit=!!S.crit;p.used++;t.old=0;t.base=S.a||1;t.dim=t.base;t.ab=null;t.last=0;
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
    if(!hit)break}
}
function drawText(t){
  if(!t.vis||t.t<0||t.a<=0)return;const a=t.a;
  if(t.word){og.globalAlpha=a;stamp(t.word,t.sx,t.sy,1);og.globalAlpha=1;return}
  const A=glyphs(t.st);
  og.globalAlpha=a;const k=A.k*t.sc*t.k;let x=t.sx-t.w*t.sc/2-A.pd*k;const y=t.sy-t.h*t.sc/2-A.pd*k;
  for(let i=0;i<t.n;i++){const g=A.g[t.g[i]];og.drawImage(g.c,x,y,g.c.width*k,g.c.height*k);x+=g.adv*k}
  og.globalAlpha=1;
}
let critAt=-9,critNo=0;
const nums=()=>hudOn&&NB.save.options.numbers!==false;
const say=(e,text,col,k=1)=>put("word",e,0,sprite(text,FCT.word.px*k*U/16*FCT.scale,col));
/* the blows of one moment wait here until the picture is drawn, so that the strongest can be written large */
const HIT=Array.from({length:64},()=>({t:null,v:0,crit:false,chain:1,basic:false,ult:false,ab:null}));let nHit=0;const blastN=new Map();
const offView=e=>!e.boss&&NB.inView&&!NB.inView(e.x,e.z,1.02,e.h||1.8);
NB.on("damage",e=>{
  if(!nums())return;const h=NB.hero,t=e.tgt;
  if(t===h){if(e.dealt>0){for(const q of live)if(q.st==="taken"&&q.t<.12){setNum(q,q.v+e.dealt);return}put("taken",t,e.dealt)}if(e.absorbed>0)say(t,"Blocked "+NB.n(e.absorbed),"#a8dfe8",.9);return}
  if(t.team!=="foe"||!e.src||e.src.team!=="hero"||!(e.amount>0)||offView(t))return;
  const minor=e.src!==h||e.kind==="boon"||e.kind==="dot",A=e.ability;
  if(minor){/* one quiet sum per foe that counts up while it trickles */
    for(const q of live)if(q.st==="tick"&&q.e===t&&fctShown(q)){setNum(q,q.v+e.amount);q.t=Math.min(q.t,FCT.normal.in);q.last=.09;return}put("tick",t,e.amount);return}
  for(let i=0;i<nHit;i++){const q=HIT[i];if(q.t===t&&q.ab===A){q.v+=e.amount;if(e.crit){q.crit=true;q.chain=Math.max(q.chain,e.chain||1)}return}}
  if(nHit>=HIT.length)return;const q=HIT[nHit++];q.t=t;q.v=e.amount;q.crit=!!e.crit;q.chain=e.chain||1;q.ab=A||null;q.basic=!A||A.slot===0&&(!A.form||/^L+$/.test(A.form));q.ult=!!A&&A.slot===5;
});
/* writes the blows of this moment */
function writeHits(){
  if(!nHit)return;const B=FCT.blast,L=HIT.slice(0,nHit);nHit=0;L.sort((a,b)=>(b.t.boss?1e6:0)+(b.t===NB.lock?1e5:0)+b.v-(a.t.boss?1e6:0)-(a.t===NB.lock?1e5:0)-a.v);
  for(const[k,q]of blastN)if(NB.time-q.t>.14||NB.time<q.t)blastN.delete(k);
  for(const e of L){
    const t=e.t;let sum=null;
    /* the same skill again on the same foe at once: the number counts up instead of a new one */
    for(const q of live)if(q.e===t&&q.ab===e.ab&&q.old===0&&!q.word&&q.st!=="tick"&&q.last<(q.crit||e.crit?FCT.one.crit:FCT.one.sec)&&q.t<.7&&(q.crit||!e.crit)){sum=q;break}
    if(sum){const kk=fctTier(sum.v+e.v,e.ult);if(kk>sum.k)sum.k=kk*sum.kb;setNum(sum,sum.v+e.v);sum.last=0;if(!sum.crit)sum.t=Math.min(sum.t,FCT.normal.in);else sum.t=Math.min(sum.t,FCT.critical.grow);t._num=NB.time;continue}
    let b=blastN.get(e.ab);if(!b)blastN.set(e.ab,b={n:0,t:NB.time});b.t=NB.time;const small=b.n++>=B.full&&!t.boss&&t!==NB.lock,kb=(small?B.k:1)*(t.boss?FCT.king:1),k=fctTier(e.v,e.ult)*kb;let q;
    if(e.crit){
      const W=FCT.wave,c=small?1:e.chain;if(Math.abs(NB.time-critAt)>W.within){critAt=NB.time;critNo=0}else critNo=Math.min(W.max,critNo+1);
      q=put(e.basic?"critHit":"critSkill",t,e.v,null,k*(1+(c-1)*FCT.chain.rest),c);const wait=critAt+W.gap*critNo-NB.time;q.wave=critNo;if(small)q.peak=B.peak;if(critNo&&wait>0){q.t=-wait;q.a=0}
      const ev={tgt:t,amount:e.v,x:q.sx,y:q.sy,chain:e.chain||1};NB.emit("critShown",ev);if(FCT.onCrit)FCT.onCrit(ev)}
    else q=put(e.basic?"hit":"skill",t,e.v,null,k);
    q.ab=e.ab;q.kb=kb;if(small){q.base=B.a;q.life*=B.life}
  }
}
NB.on("roomStart",()=>{clearTexts();for(const k in FCT.styles)glyphs(k)});
NB.on("heal",e=>{if(!nums()||e.tgt!==NB.hero||e.quiet||e.real<1)return;for(const q of live)if(q.st==="heal"&&q.t<.2){setNum(q,q.v+e.real);return}put("heal",e.tgt,e.real)});
NB.on("dodge",e=>{if(hudOn&&e.ent===NB.hero)say(e.ent,"Dodged","#d5ecff")});
NB.on("interrupt",e=>{if(hudOn&&e.ent.alive&&(e.ent!==NB.hero||heroForced()))say(e.ent,"Interrupted",e.ent===NB.hero?"#ff9a86":"#ffd35c",1.1)});
/* short calls over a foe, sent by the foe code */
NB.on("callout",e=>{if(hudOn&&e.ent&&e.ent.alive)say(e.ent,e.text,e.color||"#ffd35c",e.k||1)});
NB.on("status",e=>{const d=e.s.def;if(hudOn&&(d.stun||d.fear||d.root||d.silence)&&!(e.tgt._cc>NB.time)){e.tgt._cc=NB.time+1;say(e.tgt,d.name,e.tgt===NB.hero?"#ff9a86":schoolC(d.school),.95)}});

/* warnings on the ground stay readable: numbers over them turn thin at once */
const warns=[];
function findWarns(){warns.length=0;for(const q of C.teles){if(q.team!=="foe")continue;const c=q.shape==="line"||q.shape==="cone",L=(q.len||0)*.5,x=q.x+(c?Math.sin(q.ang)*L:0),z=q.z+(c?Math.cos(q.ang)*L:0),r=c?Math.max(L,1):q.r,a=NB.project(x,.05,z),b=NB.project(x+r,.05,z);if(a.z<=1)warns.push([a.x,a.y,Math.abs(b.x-a.x)])}}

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
function procSign(h){const p=h.proc;if(!p)return;const q=NB.project(h.x,(h.y||0)+(h.h||1.9)+.35,h.z),u=U/16,age=p.dur-p.t,k=age<.14?lerp(2,.95,Math.pow(age/.14,.6)):age<1.1?.95:Math.max(.72,.95-(age-1.1)*.9),c=schoolC(NB.ownSchool(p.ab.school)),w=52*u,h2=92*u,x=q.x+signSide(q,u),y=q.y+signSide.y-h2*.5*k-14*u+Math.sin(NB.time*2.4)*2.5*u,f=cl(p.t/p.dur,0,1),img=talisman(p);
  og.save();og.globalCompositeOperation="lighter";const R=66*u*k,gl=og.createRadialGradient(x,y,0,x,y,R);gl.addColorStop(0,css(c,.55+.12*Math.sin(NB.time*8)));gl.addColorStop(1,css(c,0));og.fillStyle=gl;og.fillRect(x-R,y-R,R*2,R*2);og.restore();
  og.save();og.translate(x,y-h2*.4);og.rotate(Math.sin(NB.time*3.1)*.055+(age<.3?(.3-age)*.8:0));og.scale(k,k);og.translate(0,h2*.4);const cut=h2*(.06+.9*(.34+.66*f)),b=j=>-h2/2+cut+Math.sin(j*2.1+NB.time*5)*2.2*u+Math.sin(j*5.3)*1.6*u;og.save();og.beginPath();og.moveTo(-w,-h2);og.lineTo(w,-h2);for(let j=8;j>=0;j--)og.lineTo(-w/2+w*j/8,b(j));og.closePath();og.clip();og.drawImage(img,-w/2,-h2/2,w,h2);og.restore();
  og.lineJoin="round";for(const[lw,cc]of[[5*u,css(INK,.85)],[2.4*u,CIN]]){og.strokeStyle=cc;og.lineWidth=lw;og.beginPath();for(let j=1;j<=7;j++)og[j>1?"lineTo":"moveTo"](-w/2+w*j/8,b(j));og.stroke()}for(let i=0;i<5;i++){const z=(NB.time*1.3+i*.2)%1;og.fillStyle="rgba(255,"+(200-z*120|0)+",90,"+(1-z)+")";og.beginPath();og.arc(-w*.4+w*.8*((i*.37+NB.time*.2)%1),b(4)-z*26*u,(2.2-z*1.6)*u,0,7);og.fill()}og.restore();
  if(age<1.5){og.globalAlpha=age>1.1?(1.5-age)/.4:Math.min(1,age/.08);stamp(sprite("Struck True",20*u,"#f8f0de"),x,y-h2*.5-15*u,age<.14?lerp(1.8,1,age/.14):1);og.globalAlpha=1}}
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
  if(e.shield>0){og.fillStyle="#4b7c9c";og.fillRect(x,y,w*Math.min(1,e.shield/e.maxHp),h*.42)}
  if(e.elite)for(const s of[x-4*u,x+w+4*u])bead(og,s,y+h/2,4.4*u,RIM.oathbound);
  if(ally)return;let n=0;
  for(const s of e.statuses){if(n>=5)break;const q=15*u,sx=x+n*(q+1.5*u),sy=y-q-4*u;og.drawImage(tile({glyph:s.def.glyph,school:s.def.school},q*OD,s.def.harmful?"wax":"bronze"),sx,sy,q,q);if(s.stacks>1)stamp(sprite(String(s.stacks),10*u,"#fff0c8"),sx+q*.82,sy+q*.82);n++}
  if(lk)lockMark(e,p.x,y-(n?30:15)*u);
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
  ovClean=false;og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,ov.width,ov.height);og.setTransform(OD,0,0,OD,0,0);const G=NB.game;if(G.paused)dt=0;
  lockRing();findWarns();
  for(const e of NB.ents){if(!e.alive||e===h||e.team==="none")continue;
    if(e.team==="foe"){if(e.untargetable)continue;if(!e.boss)foeBar(e,dt);edgeHint(e.x,1,e.z,e.cast?"#d9552f":e.boss?"#c08a1e":CIN,e.boss?17:e.elite?14:11,!!e.cast)}else if(e.minion&&!e.untargetable&&e.maxHp<9000)foeBar(e,dt)}
  if(G.state==="clear"){const o=G.getOrb&&G.getOrb();if(o)edgeHint(o.x,1,o.z,"#c79a3a",15,true,"Reward");for(const d of G.doors||[])edgeHint(d.x,1.4,d.z,"#4d7a66",15,true,(d.node&&d.node.label)||"Road")}
  if(h.alive)procSign(h);
  for(const t of live)if(t.word||!t.crit)drawText(t);for(const t of live)if(!t.word&&t.crit)drawText(t);
}
/* drawn right after the scene, so bars sit exactly on the camera of that frame */
const draw0=NB.render.draw;NB.render.draw=function(){const r=draw0.apply(NB.render,arguments);try{overlay(NB.realDt||.016)}catch(x){NB.fail(x,"ui overlay")}return r};
/* ================================================================ screens */
/* fallback for the ink helpers of 1-paint.js and 5-hud.js; local ones win as soon as they exist */
if(typeof rarC!=="function")window.rarC=r=>NB.RARITY[r].c;if(typeof schoolT!=="function")window.schoolT=k=>schoolC(k);
{const e=document.createElement("style");e.textContent=/*GCSS*/".s-over .srcs{width:25em;margin:.7em auto .2em}.s-over .src{opacity:0;transform:translateX(-.6em);transition:opacity .16s,transform .16s}.s-over .src.in{opacity:1;transform:none}.s-over .src small{color:var(--dim);margin-left:.45em}.gtot{display:flex;align-items:center;justify-content:center;gap:.5em;margin:.1em 0 .5em}.gtot .count{line-height:1.05}.gtot .coin{width:2.3em;height:2.3em;margin:0;vertical-align:0}.gtot small{color:var(--dim);font-size:.95em;align-self:flex-end;margin-bottom:.7em}.gnote{font-size:1.05em;margin:.1em 0 0}.s-over .pg{margin:.5em 0 0;gap:.2em}.s-over .pg .tile{width:2.1em;height:2.1em}.s-lesson .cards{top:27%}.s-lesson .card{min-height:19.5em;padding-bottom:2.4em}.s-lesson .card .ds{font-size:1.06em;color:var(--ink)}.s-lesson .kind{margin:.1em 0 .15em}.s-lesson .card .lvl{margin-top:.8em}.cards.four{gap:1.7em}.cards.four .card{width:14.6em}.s-lessons>.box{width:70em;max-width:98%}.gtabs{display:flex;justify-content:center;gap:.6em;margin:0 0 .8em}.gtabs .sg{cursor:pointer;padding:.2em .9em;border-bottom:.16em solid transparent;color:var(--dim);font-weight:700}.gtabs .sg.on{color:var(--ink);border-color:var(--cin)}.s-lessons .vg{min-height:25.5em;align-content:start;gap:.45em .8em}.s-lessons .vc{min-height:3.9em;padding:.35em .75em .4em;cursor:default;align-items:center}.s-lessons .vc.new{opacity:.62}.s-lessons .vc:hover{transform:none}.s-lessons .vc h3 small{font-weight:400;color:var(--dim);margin-left:.3em;font-size:.86em}.s-lessons .vc h3{display:flex;align-items:center;gap:.35em}.s-lessons .vc .lvl{margin-left:auto}.s-lessons .vc .lvl i{width:.85em;height:.36em}.s-lessons .vc .wt{flex:1;padding-right:0}.s-vigil .vc{position:relative}.s-vigil .vc>.key{left:auto;right:.5em;bottom:auto;top:.35em;transform:none}.s-vigil .vc.full>.key,.s-vigil .vc.poor>.key{display:none}.glev{position:absolute;left:19em;right:27.5em;bottom:10.6em}.glev .trn{background:var(--strip);width:max-content;max-width:100%;margin:.15em auto 0;padding:.1em .8em;border-radius:.2em}.glev .trial{cursor:pointer;background:var(--strip);width:max-content;margin:0 auto;padding:.25em .9em;border-radius:.2em}.gstr{position:absolute;left:.9em;top:7.4em;width:max-content;max-width:21em;padding:.4em .9em .5em .7em;text-align:left;pointer-events:none;font-size:.86em;animation:gstr 3.2s both}.gstr .gh{font-weight:700;color:var(--red);font-size:1em}.gstr p{display:flex;align-items:center;gap:.5em;margin:.12em 0 0;line-height:1.15}.gstr .tile{width:1.45em;height:1.45em}.gstr.off{animation:none;opacity:0;transform:translateX(-1em);transition:opacity .2s,transform .2s}@keyframes gstr{0%{opacity:0;transform:translateX(-1.2em)}8%{opacity:1;transform:none}88%{opacity:1}100%{opacity:0}}.gcut{position:absolute;left:3.6em;bottom:3.2em;font-size:.95em;color:var(--red)}.gask{font-size:.86em;color:var(--dim);text-align:center;margin-top:.3em}#ui.pad .ko,#ui:not(.pad) .kp{display:none!important}#ui.pad .card>.key,#ui.pad .ware>.key,#ui.pad .dish>.key,#ui.pad .vc>.key{display:none}.hint .pm{margin:0 .1em 0 .5em}.scrl{overflow-y:auto;scrollbar-width:thin;scrollbar-color:#8c7f6c transparent}.s-pause .pmid.scrl{max-height:39em;padding:.45em .5em .3em;margin:-.45em -.5em -.3em}.s-lessons .vg.scrl{max-height:calc(100vh - 15.5em);padding:.5em .7em;margin:-.5em -.7em}.gask.lost{color:var(--red);font-size:.95em;margin:0 0 .6em}.s-howto .how{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.htabs{display:flex;gap:.6em;margin:.1em 0 .7em}.htabs .sg.on{color:#fff6e6}svg.pad{display:block;width:100%;max-width:29em;margin:1.2em auto 0;overflow:visible}.hk.hp{margin:.26em 0}.hk.hp .kc{min-width:9.6em;text-align:left;text-align:center;white-space:nowrap}.hk.hp .kc .pm{margin:0 .06em}.hk.hp .kc .pm{font-size:1.6em}"/*GCSS end*/;document.head.append(e)}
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
let logoC=null;const logo=()=>logoC||(logoC=paintLogo(1280));
const growth=()=>NB.save.growth||{};
function title(){
  const e=open("title"),L=el("tl",e);const c=el("logo",L,undefined,"canvas"),q=logo();c.width=q.width;c.height=q.height;c.getContext("2d").drawImage(q,0,0);const m=el("menu",L);
  btn(m,"Set out",()=>NB.game.toSelect(),{primary:1});btn(m,"Lessons",()=>lessons());btn(m,"Merit",()=>vigil(upd));btn(m,"Options",()=>options(upd));btn(m,"How to play",()=>howto());
  const f=el("tfoot",e),h=el("tsh",e);
  function upd(){const s=NB.save.stats,n=NB.run.lessons.list().filter(l=>l.level).length;f.innerHTML=s.runs?"<span>"+s.runs+(s.runs===1?" journey":" journeys")+"</span><span>"+s.wins+(s.wins===1?" win":" wins")+"</span><span>"+NB.n(s.kills/NB.NUM)+" demons beaten</span><span>"+n+(n===1?" lesson":" lessons")+" learned</span>":"<span>Eighty trials are in the book. One is missing.</span>";h.innerHTML=shardImg+"<b>"+NB.save.shards+"</b> merit"}
  upd();const g=growth();if(g.cut){el("gcut",e,"Your last journey was cut short. You keep "+g.cut+" merit.");g.cut=0;NB.persist()}
  focus(e,0,true);
  /* a lesson that was still open when the page was closed */
  if(g.owed)delay(.35,()=>{if(top()===e&&growth().owed)lesson(upd,"You still have a lesson from your last journey.")});
  return e;
}

/* ---- hero select ---- */
const ORDER=["warrior","paladin","rogue","monk","deathknight","demonhunter","druid","shaman","mage","priest","hunter","warlock","evoker"];
function select(id){
  const G=NB.game;let cur=null,abi=0,busy=false;const ids=ORDER.filter(i=>NB.classes[i]).concat(Object.keys(NB.classes).filter(i=>!ORDER.includes(i)));
  const e=open("select",{still:1,tab:d=>lev(d),pad(k){if(k==="y"||k==="back"){e._c();return true}return false},esc:()=>G.toTitle(),key(k){const i=ids.indexOf(cur);if(k==="ArrowDown"||k==="KeyS"){pick(ids[(i+1)%ids.length]);return true}if(k==="ArrowUp"||k==="KeyW"){pick(ids[(i+ids.length-1)%ids.length]);return true}if(k==="ArrowRight"||k==="KeyD"){show(abi+1,true);return true}if(k==="ArrowLeft"||k==="KeyA"){show(abi-1,true);return true}if(k==="Enter"||k==="Space"){later(go);return true}if(k==="KeyQ"||k==="KeyE"){lev(k==="KeyQ"?-1:1);return true}return false}});
  const L=skin(el("list",e),{alpha:.9,n:11}),R=skin(el("sheet",e),{alpha:.92,n:11}),N=el("plate",e),B=el("sbtn",e);el("lh",L,"Who walks west?");
  const rows={};for(const i of ids){const d=NB.classes[i],r=el("hrow",L);r.addEventListener("click",()=>{sfx("uiClick");pick(i)});r.addEventListener("mouseenter",()=>sfx("uiHover"));r.innerHTML='<img draggable="false" src="'+portraitUrl(i)+'"><div><b>'+esc(d.heroName)+"</b><small>"+esc(d.name)+"</small></div>";rows[i]=r}
  btn(B,"Back",()=>G.toTitle(),{key:"Esc"});const st=btn(B,"Walk west",()=>go(),{primary:1,key:"Enter"});
  /* trial level: shown as soon as the first win has opened one */
  const V=NB.run.levels,T=V&&V.open()>0?el("glev",e):null;
  function lev(d){if(!T)return;const n=V.get(),m=V.set(n+d);if(d)sfx(m===n?"warn":"uiClick");T.innerHTML='<div class="trial">'+kc2("Q")+'<span class="ar'+(m<1?" off":"")+'" data-d="-1"></span><div class="tv"><small>Trial level</small><b>'+m+'</b></div><span class="ar r'+(m>=V.open()?" off":"")+'" data-d="1"></span>'+kc2("E")+'</div><div class="trn">'+rich(V.info(m).text)+"</div>";}
  if(T)T.addEventListener("click",e=>{const q=e.target.closest(".trial"),b=q&&q.getBoundingClientRect();if(b)lev(e.clientX<b.left+b.width/2?-1:1)});
  lev(0);e._c=()=>{sfx("uiClick");combos(cur)};
  function go(){if(busy)return;busy=true;sfx("tollFull");G.startRun(cur);setTimeout(()=>busy=false,1500)}
  function show(i,anim){const d=NB.classes[cur],n=7;abi=(i+n)%n;[...R.querySelectorAll(".ab")].forEach((x,j)=>x.classList.toggle("foc",j===abi));const D=R.querySelector(".det");
    if(abi===0){const p=d.passive||{name:"",desc:""};D.innerHTML='<div class="dh"><h4>'+esc(p.name)+"</h4><span>Always on</span></div><p>"+rich(p.desc||"")+"</p>"}
    else{const a=d.abilities[abi-1],[t,l]=abLine(a,null);D.innerHTML='<div class="dh"><h4>'+esc(a.name)+'</h4><span style="color:'+schoolT(NB.ownSchool(a.school))+'">'+esc((NB.SCHOOLS[a.school]||{name:""}).name)+'</span></div><div class="t3">'+t.concat(l).map(x=>"<span>"+esc(x)+"</span>").join("")+"</div><p>"+rich(a.desc||"")+"</p>";if(anim){const an=typeof a.anim==="string"?a.anim:a.cast?"release":"attack1";try{G.preview(cur,an==="channel"?"cast":an)}catch(x){}}}}
  function pick(i){if(i===cur||!NB.classes[i])return;cur=i;const d=selDef=NB.classes[i];for(const k in rows)rows[k].classList.toggle("on",k===i);try{G.preview(i,"attack1")}catch(x){NB.fail(x,"preview")}
    N.innerHTML="<h2>"+esc(d.heroName)+"</h2><i>"+esc(d.title||"")+"</i>";[...R.children].forEach(x=>x.classList.contains("skin")||x.remove());
    const h=el("",R);h.innerHTML='<div class="sn"><h3>'+esc(d.name)+'</h3><div class="df" title="Difficulty">'+[1,2,3].map(j=>'<i class="'+(j<=(d.difficulty||1)?"on":"")+'"></i>').join("")+"<small>"+["","Gentle","Steady","Demanding"][d.difficulty||1]+'</small></div></div>'+(d.trade?'<p class="tr">'+esc(d.trade)+"</p>":"")+'<p class="ro">'+esc(d.role||"")+'</p><p class="bl2">'+esc(d.blurb||"")+'</p><div class="st"><span><b>'+NB.n(d.hp)+"</b> health</span><span><b>"+(d.speed||6.2)+'</b> speed</span><span style="color:'+inkC(d.resource.color||"#777777")+'"><b>'+d.resource.max+"</b> "+esc(d.resource.name)+"</span></div>";
    const A=el("abs",R);[d.passive&&{icon:d.passive.icon||"rune",k:"Passive"},...d.abilities.map((a,j)=>({icon:a.icon,k:slotKey(j),ult:a.ult}))].forEach((a,j)=>{const x=el("ab"+(a&&a.ult?" ult":""),A,tileImg(a&&a.icon,a&&a.ult?"brass":"bronze")+'<span class="key sm">'+((a&&a.k)||"")+"</span>");x.addEventListener("mouseenter",()=>{if(abi!==j){sfx("uiHover");show(j,true)}});x.addEventListener("click",()=>show(j,true))});const D=el("det",R);/* the panel takes the height of the longest text of this hero, so it never jumps */let mh=0;for(let j=0;j<7;j++){show(j,false);mh=Math.max(mh,D.scrollHeight)}D.style.minHeight=mh+2+"px";comboMini(R,i);show(1,false)}
  pick(id&&NB.classes[id]?id:ids[0]);return e;
}

/* ---- rewards: three lacquer tablets let down on silk cords ---- */
const ropes=c=>{const p=el("ropes",c,undefined,"canvas"),d=DPR(),w=Math.round(16*U*d),h=Math.round(18*U*d);p.width=w;p.height=h;const g=p.getContext("2d"),u=U/16*d,e=16*u;for(const x of[2.4,13.6])cord(g,x*e,-4,x*e,15.7*e,4.6*u,x*10|0);cord(g,2.4*e,13.2*e,8*e,14.3*e,3.4*u,3);cord(g,13.6*e,13.2*e,8*e,14.3*e,3.4*u,4);knot(g,8*e,14.4*e,.95*u,{tassel:18});return p};
const hintHtml=n=>'<span class="ko">Press '+Array.from({length:n},(_,i)=>i+1).join(", ")+' or click to choose</span><span class="kp">'+padMark("LS")+" choose "+padMark("A")+" take</span>";
const tagOf=c=>esc(c.tag||({gear:"Gear",boon:"Blessing",heal:"Healing",gold:"Silver",dish:"Dish"})[c.kind]||"");
function cardBody(c,extra=""){const r=rar(c),R=NB.RARITY[r];return'<div class="ci">'+tileImg(itemIcon(c),RARE[r])+'</div><div class="rr" style="color:'+rarC(r)+'\">'+R.name+"</div><h3>"+esc(itemName(c))+'</h3><div class="tg">'+tagOf(c)+'</div><p class="ds">'+rich(c.desc||"")+"</p>"+(c.flavour?'<p class="fl">'+esc(c.flavour)+"</p>":"")+extra}
const cardSkin=c=>{const r=rar(c);return{rim:RARE[r],glow:NB.RARITY[r].c,gy:.2,scroll:1,n:13,t:5,tone:r===3?"#2a1c12":"#181012",seed:hash(itemName(c))}};
function reward(r,cb){
  let done=false;const take=(c,b)=>{if(done)return;done=true;if(b)b.classList.add("taken");for(const x of cards)if(x!==b)x.classList.add("left");delay(.26,()=>{close(e);cb(c)})},cards=[];
  const e=open("reward",{key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false}});
  const P=r.patron&&NB.run.patrons&&NB.run.patrons[r.patron];el("rh",e,(P?tileImg({glyph:P.glyph,school:P.school},"brass"):"")+"<h2>"+esc(r.title||"Choose")+"</h2>"+(r.patronTitle?"<small>"+esc(r.patronTitle)+"</small>":"")+"<i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolT(r.school));
  const W=el("cards"+((r.choices||[]).length>3?" four":""),e);(r.choices||[]).forEach((c,i)=>{const b=nav(W,cardBody(c),()=>take(c,b),"card r"+rar(c));b.style.animationDelay=i*.07+"s";skin(b,cardSkin(c));ropes(b);el("key",b,i+1);if(rar(c)===3)el("shine",b);cards.push(b)});
  el("hint",e,hintHtml(cards.length));focus(e,0,true);sfx("uiOpen");return e;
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
  const o=NB.save.options,save=()=>{NB.persist()};
  const slide=(n,k,max,f)=>{const r=el("opt",par,"<label>"+n+'</label><div class="sl"><input type="range" min="0" max="100"><i></i></div><b></b>'),i=r.querySelector("input"),b=r.lastChild,p=r.querySelector(".sl");const s=()=>{const v=i.value/100;b.textContent=Math.round(v*max*100)+"%";p.style.setProperty("--v",v)};r.dataset.pad=1;r._lr=d=>{i.value=+i.value+d*5;i.dispatchEvent(new Event("input"));i.dispatchEvent(new Event("change"))};i.value=Math.round((o[k]??1)/max*100);s();i.addEventListener("input",()=>{o[k]=i.value/100*max;s();f&&f()});i.addEventListener("change",()=>{save();i.blur();sfx("uiClick")})};
  slide("Music","music",1,()=>NB.audio.volume());slide("Sounds","sfx",1,()=>NB.audio.volume());slide("Screen shake","shake",1);
  const seg=(n,list,get,set)=>{const r=el("opt",par,"<label>"+n+'</label><div class="seg"></div>'),g=r.lastChild,p=()=>[...g.children].forEach((c,i)=>c.classList.toggle("on",list[i][0]===get()));list.forEach(([v,t])=>{const s=el("sg",g,t);s.addEventListener("click",()=>{set(v);save();p();sfx("uiClick")})});const at=()=>list.findIndex(q=>q[0]===get());r.dataset.pad=1;r._lr=d=>{const c=g.children[at()+d];if(c)c.click()};r._a=()=>g.children[(at()+1)%list.length].click();p()};
  seg("Picture",[["low","Low"],["medium","Medium"],["high","High"]],()=>o.quality,v=>{o.quality=v;try{NB.render.resize()}catch(x){}});
  seg("Lock on",[[true,"Click or Tab"],[false,"Tab only"]],()=>o.lock!==false,v=>o.lock=v);
  seg("Auto attack",[[true,"On"],[false,"Off"]],()=>o.auto!==false,v=>o.auto=v);
  seg("Combat numbers",[[true,"Shown"],[false,"Hidden"]],()=>o.numbers!==false,v=>o.numbers=v);
  seg("Vibration",[[true,"On"],[false,"Off"]],()=>o.vibration!==false,v=>{o.vibration=v;NB.input.rumble(160,.4,.6)});
  seg("Window",[[false,"Window"],[true,"Full screen"]],()=>!!document.fullscreenElement,v=>{try{const p=v?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen();if(p&&p.catch)p.catch(()=>{});if(p&&p.then)p.then(()=>{})}catch(x){}});
}
/* a sheet above another screen; the game keeps its own Escape for the screen below */
function sheet(name,head,build,cb){
  const G=NB.game,cp=G.closePause;G.closePause=null;const back=()=>{if(cp)G.closePause=cp;close(e);cb&&cb()},e=open(name,{esc:back}),b=skin(el("box",e),{n:14});el("bh",b,"<h2>"+head+"</h2>");build(b,e);const f=el("foot",b);btn(f,"Back",back,{key:"Esc"});sfx("uiOpen");return e;
}
const options=cb=>sheet("options","Options",b=>{const w=el("opts",b);optionRows(w);const z=el("opt rst",w,"<label>Saved progress</label>"),r=nav(z,"Forget everything",()=>{if(!r._ask){r._ask=1;r.textContent="Press again to forget";return}NB.resetSave();r.textContent="Forgotten"},"link")},cb);
/* our own drawing of a controller: letters at the places where the thumbs and fingers find them */
const padArt=()=>{const I="#1b1613",P0="#f3ead6",C1="#b8321f",o=(x,y,r,f)=>'<path d="M'+(x-r)+" "+(y+.4)+"C"+(x-r-.4)+" "+(y-r*.62)+" "+(x-r*.5)+" "+(y-r-.5)+" "+(x+.3)+" "+(y-r)+"C"+(x+r*.6)+" "+(y-r+.2)+" "+(x+r+.4)+" "+(y-r*.5)+" "+(x+r)+" "+(y+.5)+"C"+(x+r-.3)+" "+(y+r*.6)+" "+(x+r*.55)+" "+(y+r+.3)+" "+x+" "+(y+r)+"C"+(x-r*.6)+" "+(y+r-.2)+" "+(x-r+.2)+" "+(y+r*.5)+" "+(x-r)+" "+(y+.4)+'Z" fill="'+f+'" stroke="'+I+'" stroke-width="2.2"/>',t=(x,y,s,f=P0,z=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="700" text-anchor="middle" fill="'+f+'">'+s+"</text>",w=(x,y,s,a="middle")=>'<text x="'+x+'" y="'+y+'" font-size="11.5" text-anchor="'+a+'" fill="#38302a">'+s+"</text>",l=d=>'<path d="'+d+'" fill="none" stroke="#6d6154" stroke-width="1.1"/>';
  const top=(x,s)=>'<path d="M'+(x-24)+" 34C"+(x-22)+" 24 "+(x+20)+" 23 "+(x+24)+" 33L"+(x+25)+" 44L"+(x-25)+' 45Z" fill="'+I+'"/>'+t(x,41,s,P0,12);
  return'<svg class="pad" viewBox="0 0 360 196"><g transform="translate(0 -8)">'+top(98,"LT")+top(262,"RT")+'<path d="M70 58C74 48 126 47 132 56L228 56C234 47 286 48 290 58L286 66L74 66Z" fill="#8c7f6c" stroke="'+I+'" stroke-width="2"/>'+t(100,61,"LB",I,11)+t(260,61,"RB",I,11)+
    '</g><path d="M76 64C108 58 142 63 180 63C218 63 252 58 284 64C314 70 330 118 334 152C337 178 314 188 298 172C282 156 270 142 252 141L108 141C90 142 78 156 62 172C46 188 23 178 26 152C30 118 46 70 76 64Z" fill="'+P0+'" stroke="'+I+'" stroke-width="3.4" stroke-linejoin="round"/><path d="M60 84C52 98 44 122 41 146M300 84C308 98 316 122 319 146" stroke="#b9ab92" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    '<path d="M88 77L101 76L102 87L113 88L113 100L102 101L101 112L89 112L88 101L77 100L77 88L88 87Z" fill="'+I+'"/>'+o(136,119,14,"#8c7f6c")+o(136,118,7,I)+o(224,119,14,"#8c7f6c")+o(224,118,7,I)+
    o(264,76,9.5,I)+t(264,81,"Y")+o(247,93,9.5,I)+t(247,98,"X")+o(281,93,9.5,I)+t(281,98,"B")+o(264,110,9.5,C1)+t(264,115,"A")+'<path d="M147 83C152 81 160 81 165 83L165 89.6C160 91.4 152 91.4 147 89.6Z" fill="'+I+'"/>'+
    '<path d="M196 83C201 81 209 81 213 83L213 89.6C209 91.4 201 91.4 196 89.6Z" fill="'+I+'"/>'+
    w(98,11,"Skill 1")+w(262,11,"Skill 3")+l("M68 52L46 52")+w(43,56,"Ultimate","end")+l("M292 52L312 52")+w(315,56,"Skill 2","start")+l("M136 134L136 152")+w(136,163,"Walk")+l("M224 134L224 152")+w(224,163,"Aim")+w(156,77,"Combos")+w(207,77,"Pause")+"</svg>"};
const howto=cb=>{let cur=NB.input.pad?1:0;const T3=["Keys","Controller","Fighting"],pages=[],tabs=[],show=i=>{cur=(i+3)%3;pages.forEach((p,j)=>{p.style.display=j===cur?"":"none"});tabs.forEach((x,j)=>x.classList.toggle("on",j===cur))},e=sheet("howto","How to play",b=>{
  const K=(k,t)=>'<div class="hk"><span class="kc">'+k+"</span><span>"+t+"</span></div>",B=(l,t)=>'<div class="hk hp"><span class="kc">'+l.split(" ").map(padMark).join("")+"</span><span>"+t+"</span></div>",two=(a,c)=>{const p=el("how",b);el("",p,a);el("",p,c);pages.push(p);return p};
  const H=(gl,sc,t)=>'<div class="hx"><img class="tile" src="'+tileUrl({glyph:gl,school:sc},"brass")+'"><p>'+t+"</p></div>",hero=NB.hero&&NB.hero.cls||NB.save.lastClass,M=(key,t)=>'<div class="hx hm">'+marks(hero,key,INK)+"<p>"+t+"</p></div>",T=el("htabs",b);T3.forEach((t,i)=>{const x=el("sg",T,t);x.addEventListener("click",()=>{sfx("uiClick");show(i)});tabs.push(x)});
  two(K(MOUSE(0),"Light attack. Hold it to go on")+K(MOUSE(1),"Heavy attack")+K("Q E R","Skills, also on 1 2 3")+K("F","Ultimate, when the gourd is full")+K("Space","Dash. Nothing can hurt you while you dash"),
    K("W A S D","Walk")+K("Mouse","Aim")+K("Tab","Lock on to a foe. A click does it too. Esc lets go")+K("C","Combos: every move of your hero")+K("Esc","Pause")).classList.add("keys");
  two(padArt(),B("X","Light attack. Hold it to go on")+B("Y","Heavy attack")+B("LT RB RT","The three skills, one button each")+B("LB","Ultimate, when the gourd is full")+B("B","Dash, A too. Nothing can hurt you")+B("LS","Walk. Your blows go the same way")+B("RS","Press it to lock on or let go, push it for the next foe or to aim")+B("BACK","Combos: every move of your hero")+B("START","Pause")+B("A","In menus: choose. B goes back"));
  two("<h4>Combos</h4>"+M("LLH","Every blow counts. <b>Light and heavy</b> in a different order give a different move.")+M("L2H","Use a <b>skill in between</b>. The next blow becomes a <b>fusion</b>, stronger with every blow before it.")+M("HL","Some strings are <b>hidden arts</b>. When the next step glows, press it.")+H("star","radiant","<b>Criticals in a row</b> grow, up to the fifth. From the third on they burst.")+H("staff","steel","Close fighters hit <b>shots back</b> with every swing."),
    "<h4>In a fight</h4>"+H("eye","ember","<b>Lock on</b> and your light attack repeats by itself.")+H("drum","steel","After a skill, the skills wait for a <b>beat</b>. Light and heavy do not.")+H("sutra","radiant","A critical can light up a skill: <b>Struck True</b>. It is free and always critical.")+H("cloud","rime","A <b>coloured cast bar</b> can be interrupted, a <b>grey</b> one cannot.")+H("flame","ownfire","<b>Red ground</b> hurts you. Leave it before the hit lands. Your own fire is <b>blue</b>.")+H("gourd","radiant","Hitting and being hit fills the gourd for your <b>ultimate</b>.")+H("book","spirit","When you die you keep your <b>merit</b> and learn a <b>lesson</b>."));
},cb);const turn=d=>{sfx("uiClick");show(cur+d)};e._o.tab=turn;e._o.key=k=>{if(k==="ArrowLeft"||k==="ArrowRight"){turn(k==="ArrowLeft"?-1:1);return true}return false};show(cur);return e};

/* ---- merit: lasting upgrades. The same list on the title and after a journey; affordable ones first, keys 1 to 9 buy ---- */
function meritList(b,e){
  el("vs",b,"Spend merit on upgrades. They last for ever.");const p=el("purse",b,shardImg+"<b></b> merit"),W=el("vg",b),order=NB.run.vigil.list(true).map(v=>v.id),cards=[];
  const now=()=>{const m={};for(const v of NB.run.vigil.list())m[v.id]=v;return m};
  const upd=()=>{p.children[1].textContent=NB.save.shards;const m=now();cards.forEach(c=>{const v=m[c._id],full=v.level>=v.max;c.classList.toggle("full",full);c.classList.toggle("poor",!full&&!v.can);c.querySelector(".cd").innerHTML=Array.from({length:v.max},(_,j)=>'<i class="'+(j<v.level?"on":"")+'"></i>').join("");c.querySelector(".ds").innerHTML=rich(v.desc);c.querySelector(".co").innerHTML=full?"Done":shardImg+"<b>"+v.cost+"</b>"})};
  const m0=now();order.forEach((id,i)=>{const v=m0[id],c=nav(W,tileImg(v.icon,"bronze")+'<div class="wt"><h3>'+esc(v.name)+'</h3><div class="cd"></div><p class="ds"></p></div><div class="co"></div>',()=>{if(NB.run.vigil.buy(id)){sfx("levelUp");c.classList.remove("bought");void c.offsetWidth;c.classList.add("bought")}else{sfx("warn");c.classList.remove("no");void c.offsetWidth;c.classList.add("no")}upd()},"vc");c._id=id;if(i<9)el("key sm",c,i+1);skin(c,{n:8,t:3.2,studs:0});cards.push(c)});
  upd();return k=>{const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false};
}
const vigil=cb=>{let keys=null;const e=sheet("vigil","Merit",(b,e)=>{keys=meritList(b,e)},cb);e._o.key=k=>keys(k);return e};

/* ---- lessons: one card of three after every death ---- */
const young=e=>(e._age||0)<.4;                      /* keys still held from the fight must not choose anything */
const aging=(e,f)=>{e._age=0;e._tick=dt=>{e._age+=dt;f&&f(dt)}};
const strokes=(n,m)=>m>1?'<span class="lvl">'+Array.from({length:m},(_,i)=>"<i"+(i<n?' class="on"':"")+"></i>").join("")+"</span>":"";
const kindTag=g=>'<span class="kind '+g+'">'+(g==="str"?"Strength":"Ability")+"</span>";
function lesson(cb,note){
  const r=NB.run.lessons.offer();if(!r){cb&&cb();return null}let done=false;const cards=[];
  const e=open("lesson",{key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m){if(cards[m[1]-1]&&!young(e))cards[m[1]-1].click();return true}return(k==="Enter"||k==="Space"||k==="NumpadEnter")&&young(e)}});e.classList.add("mist");aging(e);
  el("rh",e,"<h2>"+esc(r.title)+"</h2><i>"+esc(note||r.sub)+"</i>");
  const take=(c,b)=>{if(done||young(e))return;done=true;c.apply();sfx("levelUp");b.classList.add("taken");for(const x of cards)if(x!==b)x.classList.add("left");delay(.32,()=>{close(e);if(NB.run.lessons.owed())lesson(cb,"One more. Choose again.");else cb&&cb()})};
  const W=el("cards",e);r.choices.forEach((c,i)=>{const b=nav(W,'<div class="ci">'+tileImg(c.icon,RARE[rar(c)])+"</div>"+(c.id==="merit"?"":kindTag(c.group))+"<h3>"+esc(c.title)+'</h3><div class="tg">'+esc(c.only?c.tag+", only for "+c.only:c.tag)+'</div><p class="ds">'+rich(c.desc)+"</p>"+strokes(c.level+1,c.max),()=>take(c,b),"card r"+rar(c));b.style.animationDelay=i*.06+"s";skin(b,{rim:RARE[rar(c)],glow:NB.RARITY[rar(c)].c,gy:.2,scroll:1,n:13,t:5,seed:hash(c.title)});el("key",b,i+1);cards.push(b)});
  el("hint",e,hintHtml(cards.length));focus(e,0,true);sfx("uiOpen");return e;
}
/* every lesson there is, learned or not */
function lessons(cb){
  const all=NB.run.lessons.list(),T=[["abl","Abilities",l=>l.group==="abl"&&!l.cls],["str","Strength",l=>l.group==="str"],["own","For one hero",l=>!!l.cls]];let cur=0,W,tabs=[];
  const e=sheet("lessons","Lessons",b=>{
    el("vs",b,"Every death teaches one lesson. You have learned "+all.filter(l=>l.level).length+" of "+all.length+".");const g=el("gtabs",b);T.forEach((t,i)=>{const l=all.filter(t[2]),x=el("sg",g,t[1]+" "+l.filter(q=>q.level).length+"/"+l.length);x.addEventListener("click",()=>{sfx("uiClick");show(i)});tabs.push(x)});W=el("vg scrl",b)},cb);
  function show(i){cur=(i+T.length)%T.length;tabs.forEach((x,j)=>x.classList.toggle("on",j===cur));for(const c of[...W.children])unskin(c);W.innerHTML="";for(const l of all.filter(T[cur][2]).sort((a,b)=>(b.level>0)-(a.level>0))){const c=el("vc"+(l.level?"":" new"),W,tileImg(l.icon,l.level?"brass":"iron")+'<div class="wt"><h3>'+esc(l.name)+"<small>"+(l.only?esc(l.only):l.level?"":"Not learned yet")+'</small>'+strokes(l.level,l.max)+'</h3><p class="ds">'+rich(l.next||l.desc)+"</p></div>");c.dataset.pad=1;skin(c,{n:8,t:3.2,studs:0})}}
  e._o.key=k=>{if(k==="ArrowRight"||k==="KeyD"){sfx("uiClick");show(cur+1);return true}if(k==="ArrowLeft"||k==="KeyA"){sfx("uiClick");show(cur-1);return true}return false};e._o.tab=d=>{sfx("uiClick");show(cur+d)};show(0);e.classList.add("mist");return e;
}
/* ---- after a journey: spend merit, then straight back on the road ---- */
function spend(s){
  const G=NB.game,e=open("vigil",{first:".primary",key(k){if(/^Arrow/.test(k)){e._kb=1;return false}if(k==="Space"||(k==="Enter"||k==="NumpadEnter")&&!e._kb){if(!young(e))later(go);return true}return keys(k)}}),b=skin(el("box",e),{n:14});el("bh",b,"<h2>Merit</h2>");const keys=meritList(b,e);aging(e);
  let gone=false;const once=f=>()=>{if(gone)return;gone=true;f()},go=once(()=>G.startRun(s.classId||NB.save.lastClass));
  const f=el("foot",b);btn(f,"To the mountain",once(()=>G.toTitle()));btn(f,"Another hero",once(()=>G.toSelect()));btn(f,"Walk west again",go,{primary:1,key:"Space",pad:"START"});sfx("uiOpen");return e;
}
/* the first moments of a journey: what is better than last time. A slip at the edge, never over the fight; it goes with the first blow. The full list is in the pause menu */
let strE=null;
function strongerOff(){const q=strE;if(!q)return;strE=null;q.classList.add("off");timed.push({s:.25,f(){unskin(q);q.remove()}})}
function stronger(l){
  if(strE){unskin(strE);strE.remove();strE=null}if(!l||!l.length)return;const n=l.slice(-3),x=l.length-n.length;
  const q=strE=el("gstr",hud,'<div class="gh">Stronger now'+(x>0?" <small>and "+x+" more</small>":"")+"</div>"+n.map(i=>"<p>"+tileImg(i.icon,"bronze")+"<span>"+esc(i.name||String(i.text).split("\n")[0])+"</span></p>").join(""));skin(q,{n:9,t:2.8,studs:0});sfx("levelUp",{vol:.5});timed.push({s:3.2,f(){if(strE===q)strongerOff()}});
}
NB.on("damage",e=>{if(strE&&(e.src===NB.hero||e.tgt===NB.hero))strongerOff()});

/* ---- pause: the hero sheet ---- */
function pause(cb,note){
  const h=NB.hero,s=NB.run.state||{},m=h?h.mods:C.baseMods(),d=h&&h.def,e=open("pause",{first:".primary"}),b=skin(el("box",e),{n:14}),pc=x=>(x>=0?"+":"")+Math.round(x*100)+"%";
  const L=el("pl",b);if(h){L.innerHTML='<div class="ph"><img src="'+portraitUrl(h.cls)+'"><div><h2>'+esc(h.name)+"</h2><small>"+esc(d.name)+(d.trade?", "+esc(d.trade):"")+"</small><span>"+clock(s.time)+", "+(s.kills||0)+" demons beaten</span></div></div>";
    const S=[["Health",NB.n(Math.max(0,h.hp))+" / "+NB.n(h.maxHp)],["Damage",pc(m.dmg-1)],["Critical chance",Math.round(m.crit*100)+"%"],["Critical damage",Math.round(m.critMul*100)+"%"],["Attack speed",pc(m.haste-1)],["Move speed",pc(m.speed-1)],["Shorter cooldowns",Math.round(m.cdr*100)+"%"],["Armour",Math.round(m.armor)+" ("+Math.round(100-10000/(100+m.armor))+"% less taken)"],["Healing",pc(m.heal-1)],["Resource gained",pc(m.gain-1)],["Damage as healing",(m.leech*100).toFixed(1).replace(".0","")+"%"],["Rare rewards",pc(m.luck)]];el("sts",L,S.map(x=>"<div><span>"+x[0]+"</span><b>"+x[1]+"</b></div>").join(""))}
  const M=el("pmid scrl",b),sec=(t,l,none)=>{el("sh",M,t);const g=el("pg",M);if(!l.length)el("nn",g,none);for(const x of l){const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+(x.level>1?'<span class="stk">'+x.level+"</span>":""));c.dataset.pad=1;c._tip=()=>tipItem(x)}};
  if(h){el("sh",M,"Skills");const g=el("pg",M);[d.passive&&Object.assign({p:1},d.passive),...h.abs].filter(Boolean).forEach((a,i)=>{const c=el("pi",g,tileImg(a.icon||"rune",a.ult?"brass":"bronze"));c.dataset.pad=1;c._tip=()=>a.p?tipText(a.name,a.desc):tipAbility(a,h,a.slot)})}
  sec("Lessons",(s.lessons||[]).map(l=>({name:l.name,level:l.level,rarity:l.def.cls?3:l.def.kind==="abl"?2:1,icon:{glyph:l.def.glyph,school:l.def.school},desc:NB.run.lessons.list().find(q=>q.id===l.id).desc,tag:"Lesson"})),"No lessons yet. Every death teaches one.");const all=items();sec("Gear",all.filter(x=>x.gearItem),"No gear yet.");sec("Blessings",all.filter(x=>!x.gearItem),"No blessings yet.");
  const pan=pantryNow();if(pan.length){el("sh",M,"Food bundle");const g=el("pg",M);for(const x of pan){const c=el("pi",g,tileImg(x.icon,"bronze")+'<span class="stk">'+x.count+"</span>");c.dataset.pad=1;c._tip=()=>tipText(x.name,"For cooking. You carry "+x.count+".")}}
  const R=el("pr",b);if(note)el("gask lost",R,esc(note));btn(R,"Go on",()=>cb&&cb(),{primary:1,key:"Esc"});if(h&&formList(h.cls)){e._c=()=>combos(h.cls);btn(R,"Combos",e._c,{key:"C",pad:"BACK",cls:"cbt"})}const O=el("opts",R);optionRows(O);const ab=btn(R,"Turn back",()=>{if(!ab._ask){ab._ask=1;ab.querySelector(".lb").textContent="Press again to turn back";ab.classList.add("sure");el("gask",R,"You keep your merit, but learn no lesson.");return}NB.game.abandon()},{cls:"quit"});sfx("uiOpen");return e;
}

/* ---- dialog ---- */
function dialog(lines,cb){
  lines=(lines||[]).filter(Boolean);if(!lines.length){cb&&cb();return}let i=-1,n=0,full="",done=false,cd=0;
  const fin=()=>{if(done)return;done=true;close(e);cb&&cb()},next=()=>{if(done)return;if(n<full.length){n=full.length;T.textContent=full;b.classList.add("rdy");return}if(++i>=lines.length){fin();return}const l=lines[i],w=l.who||"",key=l.portrait||w;full=String(l.text||"");n=0;T.textContent="";b.classList.remove("rdy");W.textContent=w;cls(e,"narr",!w||l.portrait===null);if(w&&l.portrait!==null){I.src=portraitUrl(key);const me=NB.hero&&ptKey(key)===NB.hero.cls;cls(e,"mine",me)}C2.textContent=(i+1)+" / "+lines.length};
  const e=open("dialog",{still:1,pad(k,rep){if(k==="a"&&!rep)later(next);else if(k==="b")NB.emit("key","Escape");return true},key(k){if(k==="Escape"){sfx("uiClose");later(fin);return true}if(k==="Enter"||k==="Space"||k==="NumpadEnter"||k==="KeyE"){later(next);return true}return true}});
  const b=skin(el("box",e),{n:13,t:5}),pf=el("pf",b),I=el("",pf,undefined,"img"),W=el("who",b),T=el("tx",b);el("cont",b,'<svg viewBox="0 0 24 26"><path d="M10.6 1H13.4L13.6 3.4C17 4.4 17.8 8.6 14.6 11.2C19 12.6 21 16 20 19.6C18.8 23.4 5.2 23.4 4 19.6C3 16 5 12.6 9.4 11.2C6.2 8.6 7 4.4 10.4 3.4Z" fill="#f0b440" stroke="#1a0a0a" stroke-width="1.6"/><path d="M8.6 10.8Q12 12.8 15.4 10.8" fill="none" stroke="#c0342a" stroke-width="2.2"/></svg>');const C2=el("ct",b);el("sk",e,''+kc2("Space")+' next '+kc2("Esc")+' skip');I.draggable=false;
  e.addEventListener("click",next);e._tick=dt=>{if(n>=full.length)return;cd+=dt*62;let k=0;while(cd>1&&n<full.length){const ch=full[n++];cd-=/[.!?]/.test(ch)&&n<full.length?9:/[,;:]/.test(ch)?4:1;k=1}if(k)T.textContent=full.slice(0,n);if(n>=full.length)b.classList.add("rdy")};next();return e;
}

/* ---- the end of a journey: merit counted up by its sources. First key finishes the count, the next one goes on ---- */
function over(s){
  s=s||{};const src=s.sources||[],sum=s.shards||0,d=NB.classes[s.classId]||{};let shown=0,val=0,tk=0,gone=false;
  const go=()=>{if(gone||young(e))return;if(!full()){finish();return}gone=true;close(e);NB.run.lessons.owed()?lesson(()=>spend(s)):spend(s)};
  const e=open("over",{first:".primary",key(k){if(k==="Enter"||k==="Space"||k==="NumpadEnter"){later(go);return true}return false}}),b=skin(el("box",e),{n:15,t:5.5,rim:s.win?"oathbound":"bronze",glow:s.win?"#ffd35c":"#c0442e",gy:.1});
  b.classList.toggle("win",!!s.win);el("op",b,'<img src="'+portraitUrl(s.classId)+'">');el("oh",b,"<h1>"+esc(s.title||(s.win?"Eighty-One":"You Fell"))+"</h1><i>"+esc(d.heroName||"")+", "+clock(s.time)+"</i>");el("ol",b,(s.lines||[]).map(x=>"<p>"+rich(x)+"</p>").join(""));
  const W=el("srcs",b),rows=src.map(x=>el("src",W,"<span>"+esc(x.label)+(x.count?"<small>"+x.count+"</small>":"")+"</span><b>+"+x.n+"</b>")),T=el("gtot",b,shardImg+'<b class="count">0</b><small>merit, '+((s.merit??NB.save.shards)|0)+" in all</small>"),C2=T.querySelector(".count");
  const note=s.opened?"<b>Trial level "+s.opened+" is open.</b> Choose it when you pick a hero.":s.lesson?"You also learned something.":"";if(note)el("gnote",b,note);
  const l=[...Object.values(s.gear||{}).filter(Boolean),...(s.boons||[])];if(l.length){const g=el("pg",b);for(const x of l.slice(0,24)){const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+(x.level>1?'<span class="stk">'+x.level+"</span>":""));c._a=()=>later(go);c.dataset.pad=1;c._tip=()=>tipItem(x)}}
  const full=()=>shown>=rows.length&&val>=sum,put=()=>{C2.textContent=Math.round(val);C2.classList.remove("tick");void C2.offsetWidth;C2.classList.add("tick")};
  const finish=()=>{rows.forEach(r=>r.classList.add("in"));shown=rows.length;val=sum;put();sfx("levelUp")};
  aging(e,dt=>{if(full()||e._age<.35)return;tk-=dt;if(tk<=0){tk=.17;if(shown<rows.length){rows[shown].classList.add("in");val+=src[shown].n;shown++;put();sfx("coin",{vol:.6,pitch:.9+shown*.06});if(shown>=rows.length){val=sum;put();sfx("levelUp")}}else finish()}});
  const f=el("foot",b);btn(f,NB.run.lessons.owed()?"Choose a lesson":"Go on",go,{primary:1,key:"Enter"});return e;
}

/* ---- banner: a wide stroke of lacquer with a cinnabar edge ---- */
let inkU=null;const inkUrl=()=>{if(inkU)return inkU;const c=cv(900,200),g=c.getContext("2d"),r=NB.rng(14),t=[[8,112,30],[110,96,110],[380,102,138],[660,92,126],[860,82,60],[894,78,6]];g.fillStyle="rgba(12,4,6,.92)";g.fill(strokeP(t));g.save();g.clip(strokeP(t));for(let i=0;i<60;i++){const x=r()*700-40,y=20+r()*150;brush(g,r,x,y+10,x+200+r()*300,y-6,6+r()*16,r()<.3?"#4a423a":"#000000",.24)}g.restore();g.globalCompositeOperation="destination-out";g.lineCap="round";for(let i=0;i<70;i++){const l=r()<.5,x=l?r()*130-20:560+r()*330,y=30+r()*140;g.strokeStyle="rgba(0,0,0,"+(.4+r()*.6)+")";g.lineWidth=1+r()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(l?40:90+r()*160),y-8);g.stroke()}g.globalCompositeOperation="source-over";for(let i=0;i<40;i++){const x=150+r()*560,y=(r()<.5?44+r()*14:146+r()*12);g.fillStyle="rgba(240,180,64,"+(.2+r()*.6)+")";g.fill(polyP([[x,y],[x+3+r()*7,y+1],[x+2+r()*4,y+3+r()*3]]))}return inkU=c.toDataURL()};
let banE=null,banT=0;
function banner(t,sub,o={}){if(banE){banE.remove();banE=null}if(!t)return;const mid=o&&o.boss&&curB&&curB.hp<curB.maxHp*.98;banE=el("banner"+(mid?" phase":o&&o.boss?" boss":""),hud,'<div class="inkb" style="background-image:url('+inkUrl()+')"></div><h1>'+esc(mid&&sub?sub:t)+"</h1>"+(sub&&!mid?"<i>"+esc(sub)+"</i>":""));banT=o&&o.boss&&!mid?2.3:1.8}

function closeAll(){for(const e of stack.slice())close(e);if(banE){banE.remove();banE=null}hideTip()}
function hudSet(on){hudOn=!!on;cls(hud,"off",!hudOn);if(!hudOn){curH=null;cls(vig,"low",false);lowOn=false;hideTip();toastE.innerHTML=findE.innerHTML=""}else hot=null}
NB.ui={title,select,hud:hudSet,reward,shop,kitchen,pause,over,dialog,vigil,banner,closeAll,options,howto,toast,lesson,lessons,spend,stronger,menuOpen:()=>stack.length>0};

/* portraits and skill pictures are painted one per frame while the title is up, so nothing stalls later */
const warm=[];for(const id of["earth","turtle"])warm.push(()=>portraitUrl(id));warm.push(inkUrl);for(const id of ORDER){warm.push(()=>portraitUrl(id));const d=NB.classes[id];if(d)for(const a of[d.passive,...(d.abilities||[])])if(a&&a.icon)warm.push(()=>tileUrl(a.icon,a.ult?"brass":"bronze"))}

/* ---- size and clock ---- */
function fit(){
  const s=Math.min(innerWidth/1280,innerHeight/720);U=Math.round(16*(s<1?Math.pow(s,.75):1+(s-1)*.86)*10)/10;ui.style.fontSize=U+"px";OW=innerWidth;OH=innerHeight;OD=Math.min(1.5,devicePixelRatio||1);ov.width=Math.round(OW*OD);ov.height=Math.round(OH*OD);sprites.clear();digits.clear();
  hot=null;curH=null;regK=boonK=dashK=bellK=tgK="";for(const x of slots)x.k="";for(const k of skins.keys())paintSkin(k);for(const b of bars)b.paint();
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
/* ================================================================ combos: painted marks, the strip over the action bar, slips for finds, first hints, the page of all moves
   A string is written as marks: L a thin brush stroke, H a thick dot of ink, a skill its small icon. Moves come from NB.forms[class], what was used before from NB.save.forms[class] */
const mkC={};
function markCv(t,px,col=INK){
  const k=t+px+col;if(mkC[k])return mkC[k];const c=cv(px),g=c.getContext("2d"),r=NB.rng(t==="H"?23:41);g.scale(px/40,px/40);
  if(t==="H"){const p=new Path2D();for(let i=0;i<=40;i++){const a=i/40*6.283,q=12.6+Math.sin(a*2+.6)*.9+Math.sin(a*5+2)*.6;p[i?"lineTo":"moveTo"](20+Math.cos(a)*q*1.06,20.4+Math.sin(a)*q)}p.closePath();g.fillStyle=css(col);g.fill(p);hairs(g,r,[[11,13,5],[22,9,8],[32,15,5]],col,{dry:.3,s:1});hairs(g,r,[[9,25,6],[18,31.5,9],[35,28,2]],col,{dry:.6,gap:.12,s:1});g.fillStyle="rgba(248,241,226,.2)";g.fill(circ(16,15,4.4,2.8))}
  else{hairs(g,r,[[27.6,4,3.4],[26,11,6],[21,22,5.4],[12,35.6,1.1]],col,{dry:.1,gap:.01,s:.7});hairs(g,r,[[26.4,5,3],[25,12,4.6],[20.4,22,3.6],[14,32,1]],col,{dry:.1,gap:0,s:.7})}
  return mkC[k]=c}
const mkU={},markUrl=(t,col=INK)=>{const k=t+col;return mkU[k]||(mkU[k]=markCv(t,80,col).toDataURL())};
const skillOf=(id,t)=>{const h=NB.hero,a=h&&h.cls===id?h.abs[+t]:(NB.classes[id].abilities||[])[+t];return a&&a.icon||"rune"};
/* a string as html; from the place `hide` on only question marks */
const marks=(id,key,col=INK,hide=99)=>'<span class="mks">'+[...key].map((t,i)=>i>=hide?'<b class="mq">?</b>':t==="L"||t==="H"?'<img class="mk '+t+'" draggable="false" src="'+markUrl(t,col)+'">':'<img class="mk S" draggable="false" src="'+tileUrl(skillOf(id,t))+'">').join("")+"</span>";
const known=(id,k)=>!!(NB.save.forms&&NB.save.forms[id]&&NB.save.forms[id][k]);
const formList=id=>{const F=NB.forms&&NB.forms[id];if(!F||!F.moves)return null;const f=F.fuse||{},a=F.arts||{},M=F.moves,pick=(l,o)=>l.filter(k=>o[k]).map(k=>({k,m:o[k],on:known(id,k)}));
  return[["Light",pick(["L","LL","LLL","LLLL"],M)],["Heavy",pick(["H","HH","HHH"],M)],["Light into heavy",pick(["LH","LLH","LLLH"],M)],["Heavy into light",pick(["HL","HHL"],M)],["After a skill",pick(["2L","2H","3L","3H","4L","4H"],f)],["Hidden arts",pick(Object.keys(a),a),1]]};
const formCount=id=>{const l=(formList(id)||[]).flatMap(g=>g[1]);return[l.filter(x=>x.on).length,l.length]};

/* ---- the strip: what was pressed so far, and what light and heavy would be next. It touches the page only when something has changed ---- */
const cmb=el("cmb",hud),cmL=el("cml",cmb),cmN=el("cmn",cmL,"<span></span><i></i>"),cmNt=cmN.firstChild,cmNb=cmN.lastChild,cmM=el("cmm",cmL),cmR=el("cmr",cmb),cmT=el("cmt",cmb);
const cmK=Array.from({length:8},()=>{const e=el("mk",cmM,undefined,"canvas");e.style.display="none";return e});
const cmX=["L","H"].map((c,i)=>{const e=el("nx",cmR);return{e,k:el("kc",e,keyHtml(i)),n:el("nxn",e)}});
const cS={hist:"",str:"",wove:"",cls:"",u:0,seg:0,own:false,live:false,off:0,name:0,art:0,q:-1,wait:0};
function comboLabels(){cmX.forEach((x,i)=>x.k.innerHTML=keyHtml(i));hintK="";const q=hintN&&[...HINTS,HSHOT].find(x=>x[0]===hintN);if(q)hintShow(q,hintT)}
function comboReset(){cS.hist=cS.str=cS.wove="";cS.u=cS.seg=cS.name=cS.art=cS.off=0;cS.live=false;cls(cmb,"on",false);cls(cmb,"art",false);txt(cmNt,"")}
/* l: letters, the first `pale` of them belong to an older string, the ones from `wait` on are pressed but not struck yet */
function comboMarks(id,l,pale,wait,col){
  const px=Math.round(1.5*U*DPR());cmK.forEach((c,i)=>{const t=l[i],k=t?t+px+(col||"")+(t>"1"&&t<"6"?iconKey(skillOf(id,t)):""):"";if(t){cls(c,"old",i<pale);cls(c,"wait",i>=wait)}if(c._k===k)return;const pop=t&&i===l.length-1;c._k=k;c.style.display=t?"":"none";if(!t)return;c.width=c.height=px;const g=c.getContext("2d");if(t==="L"||t==="H")g.drawImage(markCv(t,px,col),0,0);else g.drawImage(tile(skillOf(id,t),Math.round(px*.94),"bronze"),px*.03,px*.03);
    cls(c,"S",t!=="L"&&t!=="H");cls(c,"l",t==="L");if(pop){c.classList.remove("in");void c.offsetWidth;c.classList.add("in")}})}
/* marks of an older string stay, pale, only while they can still become a hidden art */
function artPart(id,hi){const F=NB.forms[id],A=F&&F.arts;let b=0;if(A)for(const k in A)for(let n=Math.min(k.length-1,hi.length);n>b;n--)if(hi.endsWith(k.slice(0,n))){b=n;break}return b}
const waiting=h=>{const q=h.queue;let s="";if(q)for(let i=0;i<q.length&&i<2;i++)s+=q[i].s?"H":"L";return s},waitKey=h=>{const q=h.queue;return!q||!q.length?0:(q[0].s+1)*10+(q[1]?q[1].s+1:0)};      /* up to two blows wait for their turn */
function comboSet(h,hi,st,wo){
  const was=cS.hist;if(hi!==was&&hi&&!cS.own)cS.seg=Math.min(6,(was?cS.seg:0)+1);cS.own=false;cS.hist=hi;cS.str=st;cS.wove=wo;cS.cls=h.cls;cS.u=U;cS.wait=waitKey(h);cS.live=!!hi;
  cls(cmb,"end",!hi);if(!hi)return;cS.art=0;cls(cmb,"art",false);
  const l=Math.max(cS.seg,artPart(h.cls,hi)),show=hi.slice(-l);comboMarks(h.cls,show+waiting(h),show.length-cS.seg,show.length);
  const N=C.nextForms(h);cmX.forEach((x,i)=>{const f=i?N.H:N.L;x.e.style.display=f?"":"none";if(!f)return;const ok=known(h.cls,f.key);txt(x.n,ok?f.m.name:"?");cls(x.e,"new",!ok);cls(x.e,"glow",f.kind==="art");cls(x.e,"again",f.kind==="move"&&f.key.length===1)});
  cls(cmb,"on",true)}
function comboUpdate(h,dt){
  if(NB.game.paused)return;const live=h.strT>0&&!!h.hist&&!!NB.forms[h.cls],hi=live?h.hist:"",st=live?h.str:"",wo=live&&h.woveT>0?h.wove:"";
  if(hi!==cS.hist||st!==cS.str||wo!==cS.wove||h.cls!==cS.cls||U!==cS.u||live&&waitKey(h)!==cS.wait)comboSet(h,hi,st,wo);
  if(live){cS.off=1;const q=Math.round(cl(h.strT/(wo?C.FORM.weave:C.FORM.window),0,1)*48);if(q!==cS.q){cS.q=q;cmT.style.transform="scaleX("+(q/48).toFixed(3)+")"}}
  else if(cS.off>0&&(cS.off-=dt)<=0)cls(cmb,"on",false);
  if(cS.name>0&&(cS.name-=dt)<=0)cls(cmN,"on",false);
  slipUpdate(dt);hintUpdate(h,dt)}
NB.on("form",e=>{
  if(!hudOn||e.h!==NB.hero)return;const k=e.key;cS.own=true;cS.seg=e.kind==="move"&&k.length===1?1:Math.min(6,cS.seg+1);
  if(e.kind==="art"||e.kind==="fuse"||k.length>2){txt(cmNt,e.name);cmN.classList.remove("on");void cmN.offsetWidth;cls(cmN,"on",false);cls(cmN,"on",true);cS.name=e.kind==="art"?1.5:.9}
  if(e.kind==="art"){if(!cmNb._i){cmNb._i=1;cmNb.style.backgroundImage="url("+inkUrl()+")"}cS.hist=cS.str=cS.wove="";cS.own=false;cS.seg=0;cS.art=1;cS.off=1.5;cS.live=false;cls(cmb,"end",true);cls(cmb,"art",true);cls(cmb,"on",true);comboMarks(e.h.cls,k,0,9,CIN)}
  hintForm(e)});

/* ---- a slip of paper for every move used for the first time ---- */
const slipE=el("slips",hud),slipQ=[],slipOn=[null,null,null];let slipGap=0;
NB.on("formFound",e=>{if(hudOn&&NB.hero&&e.cls===NB.hero.cls)slipQ.push(e)});NB.on("runStart",()=>{slipQ.length=0});
function slipUpdate(dt){
  slipGap-=dt;if(!slipQ.length||slipGap>0)return;const i=slipOn.indexOf(null);if(i<0)return;const e=slipQ.shift(),art=e.kind==="art";slipGap=.3;
  const s=slipOn[i]=el("fslip"+(art?" art":""),slipE,"<small>"+(art?"Hidden art":"New combo")+"</small><div>"+marks(e.cls,e.key,art?CIN:INK)+"<b>"+esc(e.name)+"</b></div>");s.style.top=i*4.1+"em";if(!NB.save.seen.combos)el("kc",s,keyMark(keyL("combos")||"C"));
  delay(2.2,()=>{s.remove();if(slipOn[i]===s)slipOn[i]=null})}

/* ---- first hints: one line at a time, each until it was done once ---- */
const hintE=el("fhint",hud);let hintN="",hintK="",hintT=0,hintW=2,hintC=0;
const HINTS=[
  ["h84a",()=>onPad()?keyHint([0])+"Press it three times":keyHint([0])+"Left click three times",e=>e.kind==="move"&&/^LLL/.test(e.key)],
  ["h84b",()=>keyHint([0,0,1])+(onPad()?"Now light, light, heavy":"Now left, left, right"),e=>e.key==="LLH"],
  ["h84c",()=>keyHint([2])+"Use a skill, then attack at once",e=>e.kind==="fuse"]],
  HSHOT=["h84d",()=>keyHint([0])+"Swing at a shot to send it back"];
const keyHint=l=>'<span class="hks">'+l.map(i=>'<span class="kc">'+keyHtml(i)+"</span>").join("")+"</span>";
const hintSeen=id=>NB.save.seen[id];
function hintDone(id){if(hintSeen(id))return;NB.save.seen[id]=1;NB.persist();if(hintN===id){hintN="";cls(hintE,"on",false);hintW=1.1}}
function hintForm(e){for(const q of HINTS)if(q[2](e)){hintDone(q[0]);return}}
NB.on("deflect",()=>{if(hudOn)hintDone(HSHOT[0])});
NB.on("roomStart",()=>{hintN="";hintW=1.6;cls(hintE,"on",false)});
function hintUpdate(h,dt){
  hintC-=dt;if(hintC>0)return;const d=.2-hintC;hintC=.2;const G=NB.game,S=NB.save.seen;if(S.h84a&&S.h84b&&S.h84c&&(S.h84d||!h.def.melee))return;
  const fight=G.state==="fight"&&h.alive&&C.foesOf("hero").length>0&&!C.foesOf("hero").some(e=>e.boss);hintW-=d;
  if(fight&&h.def.melee&&!S.h84d&&hintN!=="h84d"&&C.shots.some(p=>p.team==="foe"&&!p.ghost&&p.dmg>0&&NB.dist(p,h)<9))hintShow(HSHOT,5);
  if(hintN){hintT-=d;if(!fight||hintT<=0){hintN="";hintW=fight?14:1;cls(hintE,"on",false)}return}
  if(!fight||hintW>0||!NB.forms[h.cls])return;const q=HINTS.find(x=>!S[x[0]]);if(q)hintShow(q,8)}
function hintShow(q,t){hintN=q[0];hintT=t;const k=q[0]+NB.input.device;if(k!==hintK){hintK=k;hintE.innerHTML="<small>Try this</small><div>"+q[1]()+"</div>"}cls(hintE,"on",true)}

/* ---- the page of all combos of one hero ---- */
const IN_FIGHT={fight:1,clear:1,boss:1,safe:1};
function combos(id,cb){
  const L=formList(id);NB.save.seen.combos=1;
  const e=sheet("combos","Combos",(b,e)=>{
    e.classList.add("mist");if(!L){el("vs",b,"Nothing written yet.");return}const[n,all]=formCount(id),d=NB.classes[id];
    el("cmh",b,'<img class="face" src="'+portraitUrl(id)+'"><span><b>'+esc(d.heroName)+"</b><br>"+n+" of "+all+' found</span><i></i><span class="lg"><img class="mk L" src="'+markUrl("L")+'">light '+slotMark(0)+'</span><span class="lg"><img class="mk H" src="'+markUrl("H")+'">heavy '+slotMark(1)+"</span>");
    const W=el("cmg scrl",b),cols=[el("",W),el("",W)];e._w=W;
    L.forEach((g,i)=>{const P=cols[i<3?0:1];el("sh",P,g[0]+(g[2]?"<small>Mix in a skill, or try an odd order</small>":""));for(const x of g[1]){const art=!!g[2],r=el("cmw"+(x.on?"":" new")+(art?" art":""),P,marks(id,x.k,art?CIN:INK,art&&!x.on?2:99)+"<div><b>"+(x.on?esc(x.m.name):"?")+"</b>"+(x.on&&x.m.desc?"<p>"+rich(x.m.desc)+"</p>":"")+"</div>");r.dataset.pad=1}});const more=()=>W.classList.toggle("more",W.scrollTop+W.clientHeight<W.scrollHeight-4);W.addEventListener("scroll",more);later(more);
  },cb);
  const back=e._o.esc,go=d=>{if(e._w)e._w.scrollTop+=d*U*7};
  e._o.key=k=>{if(k==="KeyC"){sfx("uiClose");later(back);return true}if(onPad())return false;if(k==="ArrowDown"||k==="KeyS"||k==="PageDown"||k==="ArrowUp"||k==="KeyW"||k==="PageUp"){go(/Down|S$/.test(k)?1:-1);return true}return false};
  e._o.pad=k=>{if(k==="back"){NB.emit("key","KeyC");return true}return false};return e}
const slotMark=i=>'<span class="kc ko">'+MOUSE(i)+'</span><span class="kc kp">'+padMark(NB.keyLabel(i,"pad"))+"</span>";
/* the small view on the hero list */
function comboMini(par,id){
  const L=formList(id);if(!L)return;const[n,all]=formCount(id),w=el("cmini",par),l=[...L[0][1].slice(1),...L[1][1].slice(1),...L[2][1],...L[3][1]];
  w.innerHTML='<div class="dh"><h4>Combos</h4><span>'+n+" of "+all+" found "+kc2("C","Y")+'</span></div><div class="cmg2">'+l.map(x=>'<div class="'+(x.on?"":"new")+'">'+marks(id,x.k)+"<b>"+(x.on?esc(x.m.name):"?")+"</b></div>").join("")+"</div>";w.addEventListener("click",()=>{sfx("uiClick");combos(id)});return w}
NB.on("key",k=>{
  if(k!=="KeyC")return;const s=top(),G=NB.game;if(s){if(s.classList.contains("s-pause")||s.classList.contains("s-select"))later(()=>s===top()&&s._c&&s._c());return}
  if(!NB.hero||!hudOn||G.paused||G.fading||G.ending||!(G.state in IN_FIGHT)||!NB.forms[NB.hero.cls])return;G.hold(done=>combos(NB.hero.cls,done))});
NB.ui.combos=combos;
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).ui={get ACC(){return ACC},get AHS(){return AHS},get ARROW(){return ARROW},get BROAD(){return BROAD},get BTN(){return BTN},get BTNP(){return BTNP},get Bar(){return Bar},get C(){return C},get CH(){return CH},get CI(){return CI},get CIN(){return CIN},get CastBar(){return CastBar},get DPR(){return DPR},get FCT(){return FCT},get FOOD(){return FOOD},get GAUNT(){return GAUNT},get GL(){return GL},get GOURD(){return GOURD},get GRN(){return GRN},get HEAD(){return HEAD},get HINTS(){return HINTS},get HSHOT(){return HSHOT},get INK(){return INK},get INK2(){return INK2},get INK3(){return INK3},get INK4(){return INK4},get IN_FIGHT(){return IN_FIGHT},get K(){return K},get LET(){return LET},get LINEW(){return LINEW},get MAT(){return MAT},get MOUSE(){return MOUSE},get NAT(){return NAT},get NATURAL(){return NATURAL},get NEUTRAL(){return NEUTRAL},get NS(){return NS},get NUM(){return NUM},get OD(){return OD},get OH(){return OH},get ORDER(){return ORDER},get OW(){return OW},get P2(){return P2},get PAD(){return PAD},get PADKEY(){return PADKEY},get PADM(){return PADM},get PADN(){return PADN},get PAPER(){return PAPER},get PAPER2(){return PAPER2},get PIG(){return PIG},get POOL(){return POOL},get PT(){return PT},get RAMP(){return RAMP},get RARE(){return RARE},get RCOL(){return RCOL},get REG(){return REG},get RIM(){return RIM},get Row(){return Row},get SERIF(){return SERIF},get SK(){return SK},get SLOT(){return SLOT},get U(){return U},get _d(){return _d},get _v(){return _v},get abLine(){return abLine},get accM(){return accM},get aging(){return aging},get ahead(){return ahead},get arguments(){return arguments},get artPart(){return artPart},get at(){return at},get awaySide(){return awaySide},get banE(){return banE},get banT(){return banT},get banner(){return banner},get barC(){return barC},get barFill(){return barFill},get barP(){return barP},get bars(){return bars},get bead(){return bead},get beastEye(){return beastEye},get beatOn(){return beatOn},get beatV(){return beatV},get bellB(){return bellB},get bellC(){return bellC},get bellE(){return bellE},get bellK(){return bellK},get bellK2(){return bellK2},get bellT(){return bellT},get bellW(){return bellW},get bladeP(){return bladeP},get boB(){return boB},get boC(){return boC},get boLk(){return boLk},get boN(){return boN},get boS(){return boS},get boT(){return boT},get boX(){return boX},get boonE(){return boonE},get boonK(){return boonK},get bos(){return bos},get botLim(){return botLim},get brush(){return brush},get btn(){return btn},get buffs(){return buffs},get cS(){return cS},get cardBody(){return cardBody},get cardSkin(){return cardSkin},get circ(){return circ},get cl(){return cl},get clearTexts(){return clearTexts},get clock(){return clock},get closeAll(){return closeAll},get cls(){return cls},get cmK(){return cmK},get cmL(){return cmL},get cmM(){return cmM},get cmN(){return cmN},get cmNb(){return cmNb},get cmNt(){return cmNt},get cmR(){return cmR},get cmT(){return cmT},get cmX(){return cmX},get cmb(){return cmb},get coinImg(){return coinImg},get comboLabels(){return comboLabels},get comboMarks(){return comboMarks},get comboMini(){return comboMini},get comboReset(){return comboReset},get comboSet(){return comboSet},get comboUpdate(){return comboUpdate},get combos(){return combos},get con(){return con},get contour(){return contour},get cord(){return cord},get critAt(){return critAt},get critNo(){return critNo},get css(){return css},get curB(){return curB},get curH(){return curH},get curT(){return curT},get curlD(){return curlD},get cv(){return cv},get dark(){return dark},get dashC(){return dashC},get dashE(){return dashE},get dashK(){return dashK},get dashK2(){return dashK2},get debs(){return debs},get delay(){return delay},get dialog(){return dialog},get digits(){return digits},get draw0(){return draw0},get drawBeat(){return drawBeat},get drawBell(){return drawBell},get drawBoons(){return drawBoons},get drawDash(){return drawDash},get drawRegion(){return drawRegion},get drawSlot(){return drawSlot},get drawText(){return drawText},get dropP(){return dropP},get edgE(){return edgE},get edgeHint(){return edgeHint},get el(){return el},get esc(){return esc},get face(){return face},get fctAnchor(){return fctAnchor},get fctLin(){return fctLin},get fctNear(){return fctNear},get fctOver(){return fctOver},get fctPops(){return fctPops},get fctProject(){return fctProject},get fctShown(){return fctShown},get fctSpots(){return fctSpots},get fctTier(){return fctTier},get fillCache(){return fillCache},get findE(){return findE},get findWarns(){return findWarns},get finds(){return finds},get finishIcon(){return finishIcon},get fit(){return fit},get fitName(){return fitName},get flameP(){return flameP},get foeBar(){return foeBar},get foeIcon(){return foeIcon},get foodOf(){return foodOf},get form(){return form},get formCount(){return formCount},get formList(){return formList},get frameNo(){return frameNo},get glyphs(){return glyphs},get goBack(){return goBack},get gold(){return gold},get goldS(){return goldS},get goldT(){return goldT},get goldV(){return goldV},get gourdCord(){return gourdCord},get gourdSheet(){return gourdSheet},get gourdSheets(){return gourdSheets},get ground(){return ground},get growth(){return growth},get hairs(){return hairs},get halo(){return halo},get hash(){return hash},get heroCast(){return heroCast},get heroForced(){return heroForced},get hex(){return hex},get hideTip(){return hideTip},get hills(){return hills},get hintC(){return hintC},get hintDone(){return hintDone},get hintE(){return hintE},get hintForm(){return hintForm},get hintHtml(){return hintHtml},get hintK(){return hintK},get hintN(){return hintN},get hintSeen(){return hintSeen},get hintShow(){return hintShow},get hintT(){return hintT},get hintUpdate(){return hintUpdate},get hintW(){return hintW},get hot(){return hot},get hotAt(){return hotAt},get hotList(){return hotList},get hovE(){return hovE},get hovT(){return hovT},get hoverC(){return hoverC},get hoverT(){return hoverT},get howto(){return howto},get hpB(){return hpB},get hsv(){return hsv},get hud(){return hud},get hudHover(){return hudHover},get hudNew(){return hudNew},get hudOn(){return hudOn},get hudSet(){return hudSet},get hudUpdate(){return hudUpdate},get hueD(){return hueD},get iconKey(){return iconKey},get ingotG(){return ingotG},get inkC(){return inkC},get inkCs(){return inkCs},get inkCtx(){return inkCtx},get inkFrame(){return inkFrame},get inkPot(){return inkPot},get inkShell(){return inkShell},get inkU(){return inkU},get inkUrl(){return inkUrl},get inkW(){return inkW},get inkWord(){return inkWord},get itemIcon(){return itemIcon},get itemName(){return itemName},get items(){return items},get items2(){return items2},get kc2(){return kc2},get keyHint(){return keyHint},get keyHtml(){return keyHtml},get keyL(){return keyL},get keyMark(){return keyMark},get kindTag(){return kindTag},get kitchen(){return kitchen},get knot(){return knot},get known(){return known},get kwMap(){return kwMap},get kwN(){return kwN},get kwRe(){return kwRe},get l(){return l},get larder(){return larder},get later(){return later},get lerp(){return lerp},get lesson(){return lesson},get lessons(){return lessons},get light(){return light},get line(){return line},get lite(){return lite},get live(){return live},get lockMark(){return lockMark},get lockRing(){return lockRing},get logo(){return logo},get logoC(){return logoC},get lowOn(){return lowOn},get lum(){return lum},get lumR(){return lumR},get makeRoom(){return makeRoom},get markCv(){return markCv},get markUrl(){return markUrl},get marks(){return marks},get master(){return master},get masters(){return masters},get mat(){return mat},get meritG(){return meritG},get meritList(){return meritList},get mir(){return mir},get mix(){return mix},get mkC(){return mkC},get mkU(){return mkU},get moveTexts(){return moveTexts},get msG(){return msG},get n(){return n},get nav(){return nav},get noise(){return noise},get nums(){return nums},get nz(){return nz},get og(){return og},get onPad(){return onPad},get optionRows(){return optionRows},get options(){return options},get ov(){return ov},get ovClean(){return ovClean},get over(){return over},get overlay(){return overlay},get padArt(){return padArt},get padFirst(){return padFirst},get padItems(){return padItems},get padMark(){return padMark},get padMove(){return padMove},get padNow(){return padNow},get padTo(){return padTo},get paintLogo(){return paintLogo},get paintSkin(){return paintSkin},get painted(){return painted},get pantryNow(){return pantryNow},get paperFill(){return paperFill},get paperT(){return paperT},get paperTile(){return paperTile},get pause(){return pause},get pic(){return pic},get pig(){return pig},get pipsE(){return pipsE},get place(){return place},get plate(){return plate},get plateBar(){return plateBar},get polyP(){return polyP},get portrait(){return portrait},get portraitUrl(){return portraitUrl},get pose(){return pose},get potArt(){return potArt},get procSign(){return procSign},get promptE(){return promptE},get ptCache(){return ptCache},get ptKey(){return ptKey},get ptUrls(){return ptUrls},get purseUrl(){return purseUrl},get put(){return put},get ramp(){return ramp},get rar(){return rar},get rarC(){return rarC},get redStroke(){return redStroke},get reg(){return reg},get regK(){return regK},get relabel(){return relabel},get resName(){return resName},get reward(){return reward},get rgC(){return rgC},get rgN(){return rgN},get rgR(){return rgR},get rich(){return rich},get ringP(){return ringP},get rings(){return rings},get ro(){return ro},get ropes(){return ropes},get rot(){return rot},get rsB(){return rsB},get rstX(){return rstX},get rstY(){return rstY},get say(){return say},get schoolC(){return schoolC},get schoolT(){return schoolT},get scr(){return scr},get sealMark(){return sealMark},get seat(){return seat},get secs(){return secs},get selDef(){return selDef},get select(){return select},get setNum(){return setNum},get sfCache(){return sfCache},get sfx(){return sfx},get shardImg(){return shardImg},get sheet(){return sheet},get sheetP(){return sheetP},get shellArt(){return shellArt},get shop(){return shop},get showTip(){return showTip},get signSide(){return signSide},get sized(){return sized},get skillOf(){return skillOf},get skin(){return skin},get skins(){return skins},get slipE(){return slipE},get slipGap(){return slipGap},get slipOn(){return slipOn},get slipQ(){return slipQ},get slipUpdate(){return slipUpdate},get slotFrame(){return slotFrame},get slotHole(){return slotHole},get slotKey(){return slotKey},get slotMark(){return slotMark},get slotP(){return slotP},get slotX(){return slotX},get slots(){return slots},get soft(){return soft},get soon(){return soon},get spend(){return spend},get spline(){return spline},get sprite(){return sprite},get sprites(){return sprites},get stack(){return stack},get stamp(){return stamp},get starP(){return starP},get steam(){return steam},get steps(){return steps},get stick(){return stick},get strE(){return strE},get strands(){return strands},get streak(){return streak},get stripe(){return stripe},get strokeP(){return strokeP},get strokes(){return strokes},get stronger(){return stronger},get tagOf(){return tagOf},get take(){return take},get takeMiddle(){return takeMiddle},get talis(){return talis},get talisman(){return talisman},get tgB(){return tgB},get tgC(){return tgC},get tgI(){return tgI},get tgK(){return tgK},get tgK2(){return tgK2},get tgN(){return tgN},get tgR(){return tgR},get tgS(){return tgS},get tgt(){return tgt},get tile(){return tile},get tileImg(){return tileImg},get tileUrl(){return tileUrl},get tileUrls(){return tileUrls},get tiles(){return tiles},get timed(){return timed},get tipAbility(){return tipAbility},get tipE(){return tipE},get tipItem(){return tipItem},get tipOn(){return tipOn},get tipStatus(){return tipStatus},get tipText(){return tipText},get title(){return title},get toast(){return toast},get toastE(){return toastE},get tone(){return tone},get toneC(){return toneC},get topLim(){return topLim},get trough(){return trough},get txt(){return txt},get unskin(){return unskin},get updBoss(){return updBoss},get updTarget(){return updTarget},get urls(){return urls},get vig(){return vig},get vigil(){return vigil},get waitKey(){return waitKey},get waiting(){return waiting},get warm(){return warm},get warnE(){return warnE},get warnT(){return warnT},get warns(){return warns},get wave(){return wave},get waveT(){return waveT},get weather(){return weather},get word(){return word},get wordW(){return wordW},get xf(){return xf},get young(){return young}};
})();
