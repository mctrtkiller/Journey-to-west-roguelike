/* The Eighty-First Trial: interface. Painted icons, portraits and frames, HUD, combat text and every screen. */
"use strict";
(function(){
/* ================================================================ painter
   Everything visual in the interface is painted here at start: no image files. */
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
const mat=(m,S)=>Array.isArray(m)?m:m==="cloth"?[lite(S.c,.35),mix(S.c,S.d,.45),dark(S.d,.45)]:m==="glow"?[lite(S.c,.85),lite(S.c,.25),mix(S.c,S.d,.4)]:m==="deep"?[mix(S.c,S.d,.4),S.d,dark(S.d,.6)]:MAT[m]||MAT.steel;
/* one painted form: body colour, brush work, lit edge top left, shaded edge bottom right, ink contour */
function form(g,r,path,m,o={}){
  const b=o.b||[24,18,104,112],ink=o.ink??3.4;
  g.save();g.lineJoin=g.lineCap="round";
  if(o.glow){g.save();g.shadowColor=css(o.glow,1);g.shadowBlur=(o.gb||14)*g.getTransform().a;g.fillStyle=css(o.glow,.9);g.fill(path);g.fill(path);g.restore()}
  if(ink){g.strokeStyle=o.inkc||"rgba(17,9,12,.94)";g.lineWidth=ink*2;g.stroke(path)}
  const L=g.createLinearGradient(b[0],b[1],b[2],b[3]);L.addColorStop(0,css(m[0]));L.addColorStop(.34,css(mix(m[0],m[1],.62)));L.addColorStop(.62,css(m[1]));L.addColorStop(1,css(m[2]));
  g.fillStyle=L;g.fill(path,o.rule||"nonzero");
  g.clip(path,o.rule||"nonzero");
  const n=o.n??16,w=b[2]-b[0],h=b[3]-b[1],A=o.ang??-.9;
  for(let i=0;i<n;i++){const x=b[0]+r()*w,y=b[1]+r()*h,k=(x-b[0]+y-b[1])/(w+h),q=6+r()*16,a=A+(r()-.5)*.7;
    brush(g,r,x-Math.cos(a)*q,y-Math.sin(a)*q,x+Math.cos(a)*q,y+Math.sin(a)*q,3+r()*5,k<.45?mix(m[0],m[1],r()*.7):mix(m[1],m[2],r()*.85),.32,(r()-.5)*6)}
  const e=o.edge??2.6;
  if(e){g.lineWidth=e;g.strokeStyle=css(m[2],.8);g.translate(-e*.62,-e*.72);g.stroke(path);g.translate(e*1.22,e*1.42);g.strokeStyle=css(lite(m[0],.4),.9);g.lineWidth=e*.8;g.stroke(path)}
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
/* soft light */
function light(g,x,y,rad,c,a=1){const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,css(lite(c,.6),a));q.addColorStop(.35,css(c,a*.5));q.addColorStop(1,css(c,0));g.save();g.globalCompositeOperation="lighter";g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2);g.restore()}
function line(g,pts,w,c,a=1,comp){g.save();if(comp)g.globalCompositeOperation=comp;g.lineCap=g.lineJoin="round";g.lineWidth=w;g.strokeStyle=css(c,a);g.stroke(typeof pts==="string"?P2(pts):pts);g.restore()}
/* tapered energy line: dark edge, colour, white core */
function streak(g,d,w,S,a=1){const p=typeof d==="string"?P2(d):d;line(g,p,w+4,dark(S.d,.5),.6*a);line(g,p,w,S.c,.9*a);line(g,p,w*.42,lite(S.c,.9),a)}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};

/* the painted ground behind an icon, with a motif for every school */
function ground(g,S,school,seed){
  const r=NB.rng(seed),mid=dark(S.d,.12),deep=dark(S.d,.78);
  const q=g.createRadialGradient(52,44,4,64,66,88);q.addColorStop(0,css(mix(S.c,S.d,.42)));q.addColorStop(.42,css(mid));q.addColorStop(1,css(deep));g.fillStyle=q;g.fillRect(0,0,128,128);
  /* level washes of a wide wet brush, darker towards the foot, then a few cloud lines and flecks of gold leaf */
  for(let i=0;i<46;i++){const x=r()*128,y=r()*128,l=22+r()*46,k=cl((y-20)/130+(x-64)/420,0,1),t=(r()-.5)*.34-.08;
    brush(g,r,x-Math.cos(t)*l,y-Math.sin(t)*l,x+Math.cos(t)*l,y+Math.sin(t)*l,7+r()*12,k<.42?mix(S.c,S.d,.38+r()*.5):mix(S.d,deep,r()*.95),.3,(r()-.5)*12)}
  for(let i=0;i<3;i++){const x=8+r()*90,y=[14,58,104][i]+r()*14,q=5+r()*4,s=r()<.5?-1:1;line(g,"M"+(x-26*s)+" "+(y+q)+"C"+(x-10*s)+" "+(y+q+2)+" "+(x+q*2*s)+" "+(y+q)+" "+(x+q*1.6*s)+" "+(y-q*.4)+"C"+(x+q*s)+" "+(y-q*1.5)+" "+(x-q*.7*s)+" "+(y-q)+" "+(x-q*.4*s)+" "+(y+q*.1)+"C"+(x-q*.1*s)+" "+(y+q*.7)+" "+(x+q*.7*s)+" "+(y+q*.4)+" "+(x+q*.6*s)+" "+(y-q*.2),1.5,lite(S.c,.35),.3)}
  for(let i=0;i<14;i++){const x=r()*128,y=r()*128,q=1+r()*2.6;g.fillStyle=css(r()<.5?"#ffe9a8":"#d9a03c",.25+r()*.4);g.fill(polyP([[x,y],[x+q*2,y+q*.4],[x+q*1.3,y+q*1.6],[x-q*.3,y+q]]))}
  g.save();g.globalAlpha=.75;
  const add=()=>g.globalCompositeOperation="lighter";
  if(school==="ember"){add();for(let i=0;i<22;i++){const x=r()*128,y=20+r()*108;brush(g,r,x,y,x+(r()-.5)*8,y-6-r()*16,1.5+r()*2.4,r()<.4?"#ffd98a":S.c,.6)}}
  else if(school==="rime"){add();for(let i=0;i<9;i++){const c=i%4,x=c%2?128:0,y=c>1?128:0,a=Math.atan2(64-y,64-x)+(r()-.5)*1.1,l=26+r()*30;line(g,"M"+x+" "+y+"L"+(x+Math.cos(a)*l)+" "+(y+Math.sin(a)*l),1+r()*2.4,S.c,.55)}}
  else if(school==="radiant"){add();for(let i=0;i<13;i++){const a=i*.4833+r()*.2;g.fillStyle=css(S.c,.1+r()*.16);g.beginPath();g.moveTo(64,60);g.lineTo(64+Math.cos(a)*110,60+Math.sin(a)*110);g.lineTo(64+Math.cos(a+.16)*110,60+Math.sin(a+.16)*110);g.fill()}}
  else if(school==="hollow"){for(let i=0;i<4;i++){const p=new Path2D();for(let t=0;t<40;t++){const a=i*1.57+t*.12,d=12+t*2.1;p[t?"lineTo":"moveTo"](64+Math.cos(a)*d,64+Math.sin(a)*d)}line(g,p,3.5-i*.4,i%2?S.c:"#120822",i%2?.32:.5)}}
  else if(school==="venom"){for(let i=0;i<13;i++){const x=r()*128,y=r()*128,q=2+r()*7;line(g,circ(x,y,q),1.4,S.c,.5);line(g,"M"+(x-q*.5)+" "+(y-q*.35)+"l.5 -.8",1.8,"#ffffff",.6)}}
  else if(school==="verdant"){for(let i=0;i<9;i++){const x=r()*128,y=100+r()*36,l=30+r()*46,b=(r()-.5)*44;g.fillStyle=css(mix(S.c,S.d,.35+r()*.5),.5);g.fill(P2("M"+x+" "+y+"q"+b*.2+" "+-l*.6+" "+b+" "+-l+"q"+(-b*.4+5)+" "+l*.5+" "+(7-b)+" "+l))}}
  else if(school==="gale"){add();for(let i=0;i<10;i++){const y=r()*128,x=r()*60-10,l=40+r()*50;line(g,"M"+x+" "+y+"q"+l*.5+" -12 "+l+" -2",1+r()*2,S.c,.4)}}
  else if(school==="glass"){for(let i=0;i<12;i++){const x=r()*128,y=r()*128,q=()=>(r()-.5)*56;g.fillStyle=css(r()<.5?S.c:"#9fe0e6",.13+r()*.12);g.fill(P2("M"+x+" "+y+"l"+q()+" "+q()+"l"+q()+" "+q()+"z"))}}
  else if(school==="spirit"){add();for(let i=0;i<4;i++)line(g,ringP(64,64,24+i*15,0),2.2-i*.3,S.c,.3)}
  else{for(let i=0;i<13;i++){const x=r()*128,y=r()*128,l=12+r()*34;line(g,"M"+x+" "+y+"l"+l+" "+-l*.7,.7+r()*1.2,r()<.6?S.c:"#1a1614",.34)}}
  g.restore();
}
function finishIcon(g,S,seed){
  const r=NB.rng(seed+9);
  const q=g.createRadialGradient(56,50,34,64,64,94);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,"rgba(8,4,10,.72)");g.fillStyle=q;g.fillRect(0,0,128,128);
  g.save();g.globalCompositeOperation="overlay";for(let i=0;i<150;i++){g.fillStyle=r()<.5?"rgba(255,245,220,.12)":"rgba(0,0,0,.14)";g.fillRect(r()*128,r()*128,1+r()*3,.7+r())}g.restore();
  const t=g.createLinearGradient(0,0,0,46);t.addColorStop(0,css(lite(S.c,.5),.3));t.addColorStop(1,css(S.c,0));g.save();g.globalCompositeOperation="screen";g.fillStyle=t;g.fillRect(0,0,128,46);g.restore();
}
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
const masters={},sized={},urls={};
const iconKey=i=>{if(!i)return"rune|";if(typeof i==="string")return i+"|";return(i.glyph||"rune")+"|"+(i.school||"")};
function master(k){
  if(masters[k])return masters[k];
  const[gn,sc]=k.split("|"),S=NB.SCHOOLS[sc]||NEUTRAL,c=cv(192),g=c.getContext("2d"),seed=hash(k);g.scale(1.5,1.5);
  ground(g,S,sc,seed);const r=NB.rng(seed+3),f=GL[gn]||GL.rune;
  g.save();g.shadowColor="rgba(6,2,8,.8)";g.translate(64,65);g.scale(.88,.88);g.translate(-64,-64);
  /* the object is painted on its own sheet so that one soft shadow falls behind all of it */
  const o=cv(264),h=o.getContext("2d");h.scale(1.5,1.5);h.translate(24,24);const put=(p,m,q)=>form(h,r,p,mat(m,S),q);
  f(put,h,S,r);
  g.shadowBlur=14;g.shadowOffsetX=4;g.shadowOffsetY=7;g.drawImage(o,-24,-24,176,176);g.restore();
  finishIcon(g,S,seed);return masters[k]=c;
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
    if(o.closed){line(g,"M"+(x-6)+" "+y+"q6 5 12 0",2.4,"#1d0f10",.95);continue}
    const e=P2("M"+(x-6.6)+" "+y+"C"+(x-3)+" "+(y-5.4)+" "+(x+3)+" "+(y-5.4)+" "+(x+6.6)+" "+y+"C"+(x+3)+" "+(y+4)+" "+(x-3)+" "+(y+4)+" "+(x-6.6)+" "+y+"Z");
    g.fillStyle=o.glowEye?css(o.eye):"#f6ecd8";if(o.glowEye){g.save();g.shadowColor=css(o.eye);g.shadowBlur=22;g.fill(e);g.fill(e);g.restore()}else{g.fill(e);g.save();g.clip(e);g.fillStyle=css(o.eye);g.fill(circ(x+.6,y-.4,3.7));g.fillStyle="#140a0c";g.fill(circ(x+.6,y-.4,1.9));g.fillStyle="rgba(30,10,10,.35)";g.fillRect(x-8,y-6,16,3.2);g.restore();g.fillStyle="#fff";g.fill(circ(x-.7,y-1.8,1.1))}
    const t=y-4.6+l*6;line(g,"M"+(x-7)+" "+(y-.2)+"Q"+x+" "+(t-1.8)+" "+(x+7)+" "+(y-.4),2.3,"#1d0f10",.96);if(l>.1){g.fillStyle=css(mix(m[1],m[2],.35));g.fill(P2("M"+(x-6.4)+" "+(y-.8)+"Q"+x+" "+(y-7.5)+" "+(x+6.4)+" "+(y-1)+"Q"+x+" "+(t-2)+" "+(x-6.4)+" "+(y-.8)+"Z"))}}}
  if(o.brow!==null){const b=o.brow||[0,0];line(g,"M58 "+(43+b[0])+"Q52 "+(38+b[1])+" 45 "+(42+b[1]),o.bw||3.2,o.bc||"#3a2018",.96);line(g,"M71 "+(43+b[0])+"Q77 "+(38+b[1])+" 84 "+(42+b[1]),o.bw||3.2,o.bc||"#3a2018",.96)}
  if(o.mouth!==null){const q=o.mouth??0;line(g,"M56 "+(74-q*.6)+"Q64 "+(75+q*1.6)+" 73 "+(73.4-q),2.4,"#4a1c1a",.95);line(g,"M59 78.6Q64 80.6 69 78.4",1.8,m[0],.45)}
}
const strands=(g,list,w,m)=>{for(const d of list){line(g,d,w+3.4,"#120a0c",.95);line(g,d,w,m[1],1);line(g,d,w*.4,m[0],.65)}};
/* an animal eye: warm iris, round or slit pupil, painted lid */
function beastEye(g,x,y,w,h,c,o={}){const e=circ(x,y,w,h);g.fillStyle="#1a0c0e";g.fill(circ(x,y,w+2,h+2));if(o.glow){g.save();g.shadowColor=css(o.glow);g.shadowBlur=26;g.fillStyle=css(c);g.fill(e);g.fill(e);g.restore()}g.save();g.clip(e);const q=g.createRadialGradient(x-w*.2,y-h*.3,0,x,y,w*1.1);q.addColorStop(0,css(lite(c,.6)));q.addColorStop(.6,css(c));q.addColorStop(1,css(dark(c,.55)));g.fillStyle=q;g.fillRect(x-w,y-h,w*2,h*2);g.fillStyle="#140a0c";g.fill(circ(x+(o.look||0),y+(o.ly||0),o.slit?w*.24:w*.45,o.slit?h*.8:w*.5));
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
   face(g,r,p,{skin:"jadey",eye:"#2f8a5c",brow:[1.8,-3.4],bc:"#231820",bw:2.9,mouth:null,lid:.26,blush:.34});line(g,"M53 53Q46 51 41 46M76 53Q84 51 88 46",2.4,"#1d0f10",.95);p(P2("M57 73Q61 70.6 64 72Q67 70.6 71.6 72.6Q65 79.6 57 73Z"),"cin",{n:0,ink:1,edge:0});line(g,"M56 73Q64 75 72.6 72",1.4,"#4a1018",.9);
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
function portrait(name){
  const k=ptKey(name);if(ptCache[k])return ptCache[k];const c=cv(320),g=c.getContext("2d"),d=PT[k],seed=hash("pt"+k),r=NB.rng(seed+1),S=NB.SCHOOLS[d.sc];g.scale(2.5,2.5);
  ground(g,{c:mix(S.c,"#8a8078",.25),d:mix(S.d,"#1c1618",.35)},"steel",seed);light(g,40,34,64,S.c,.4);
  const o=cv(320),h=o.getContext("2d");h.scale(2.5,2.5);h.translate(6.4,7);h.scale(.9,.95);d.f((p,m,q)=>form(h,r,p,mat(m,S),q),h,r);
  g.save();g.shadowColor="rgba(4,2,6,.85)";g.shadowBlur=26;g.shadowOffsetX=6;g.shadowOffsetY=6;g.drawImage(o,0,0,128,128);g.restore();
  /* coloured light from behind on the shaded side, then a warm wash and a dark foot */
  const e=cv(320),q=e.getContext("2d");q.drawImage(o,0,0);q.globalCompositeOperation="source-in";q.fillStyle=css(S.c);q.fillRect(0,0,320,320);q.globalCompositeOperation="destination-out";q.drawImage(o,-6,2);g.save();g.globalAlpha=.75;g.globalCompositeOperation="lighter";g.drawImage(e,0,0,128,128);g.restore();
  const v=g.createLinearGradient(0,78,0,128);v.addColorStop(0,"rgba(10,5,10,0)");v.addColorStop(1,"rgba(10,5,10,.7)");g.fillStyle=v;g.fillRect(0,0,128,128);const w=g.createRadialGradient(54,48,30,64,64,92);w.addColorStop(0,"rgba(0,0,0,0)");w.addColorStop(1,"rgba(8,4,8,.75)");g.fillStyle=w;g.fillRect(0,0,128,128);
  return ptCache[k]=c;
}
const ptUrls={};const portraitUrl=n=>{const k=ptKey(n);return ptUrls[k]||(ptUrls[k]=portrait(k).toDataURL())};
NB.icons.portrait=portrait;
/* ================================================================ black lacquer, cinnabar and gold leaf: plates, bars, slots, cords, the gourd, the logo */
const RIM={bronze:["#f3d592","#b9853a","#4c2d14"],brass:["#fff3bd","#f0b440","#7a4316"],iron:["#a09a94","#5c5552","#23201f"],worn:["#ddd2bc","#8c8069","#38302a"],fine:["#c4f7dc","#4fae8a","#154438"],storied:["#ffc0a6","#d95540","#5a1518"],oathbound:["#fff6c8","#ffc23c","#8a4a10"],wax:["#ff9c80","#c0342a","#4a0e12"]};
const RARE=["worn","fine","storied","oathbound"];
/* plate outline: corners cut in two small steps, like a lattice window */
function lacP(x,y,w,h,n){const p=new Path2D(),a=n*.44,X=x+w,Y=y+h;[[x+n,y],[X-n,y],[X-n,y+a],[X-a,y+a],[X-a,y+n],[X,y+n],[X,Y-n],[X-a,Y-n],[X-a,Y-a],[X-n,Y-a],[X-n,Y],[x+n,Y],[x+n,Y-a],[x+a,Y-a],[x+a,Y-n],[x,Y-n],[x,y+n],[x+a,y+n],[x+a,y+a],[x+n,y+a]].forEach((q,i)=>p[i?"lineTo":"moveTo"](q[0],q[1]));p.closePath();return p}
/* a glossy bead: prayer beads, charges, corners */
function bead(g,x,y,r,m){const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,css(m[0]));q.addColorStop(.5,css(m[1]));q.addColorStop(1,css(m[2]));g.fillStyle="rgba(10,5,6,.9)";g.fill(circ(x,y+r*.1,r*1.26));g.fillStyle=q;g.fill(circ(x,y,r));g.fillStyle="rgba(255,255,255,.8)";g.fill(circ(x-r*.34,y-r*.4,r*.22,r*.15))}
/* twisted silk cord */
function cord(g,x1,y1,x2,y2,w,seed=1,m=RIM.wax){
  const r=NB.rng(seed),L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1);g.save();g.translate(x1,y1);g.rotate(a);g.lineCap="round";
  g.strokeStyle="rgba(14,6,7,.9)";g.lineWidth=w*1.5;g.beginPath();g.moveTo(0,0);g.lineTo(L,0);g.stroke();const s=w*.72;g.save();g.beginPath();g.rect(-w,-w*.52,L+w*2,w*1.04);g.clip();
  for(let x=-s;x<L+s;x+=s){g.strokeStyle=css(mix(m[1],m[2],.15+r()*.3));g.lineWidth=s*1.2;g.beginPath();g.moveTo(x-w*.4,w*.5);g.lineTo(x+w*.4,-w*.5);g.stroke();g.strokeStyle=css(mix(m[0],m[1],.2+r()*.3),.9);g.lineWidth=s*.34;g.beginPath();g.moveTo(x-w*.32,w*.24);g.lineTo(x+w*.24,-w*.44);g.stroke()}
  g.restore();g.restore();
}
/* a flat woven knot with loops and a tassel; box about 40 wide */
function knot(g,x,y,s,o={}){
  const m=o.m||RIM.wax;g.save();g.translate(x,y);g.scale(s,s);g.lineJoin=g.lineCap="round";
  const S1=q=>{const p=new Path2D(q);g.strokeStyle="rgba(14,6,7,.95)";g.lineWidth=5.4;g.stroke(p);g.strokeStyle=css(m[1]);g.lineWidth=3.4;g.stroke(p);g.strokeStyle=css(m[0],.8);g.lineWidth=1;g.stroke(p)};
  if(o.tassel!==0){const h=o.tassel||20;for(let i=-3;i<4;i++){g.strokeStyle=css(mix(m[1],i%2?m[0]:m[2],.35));g.lineWidth=1.9;g.beginPath();g.moveTo(i*.7,18);g.quadraticCurveTo(i*1.2,22+h*.4,i*1.5,20+h);g.stroke()}}
  for(const a of[0,90,180,270]){g.save();g.rotate(a*Math.PI/180);S1("M-3.4 -7C-8 -18 8 -18 3.4 -7");g.restore()}
  g.save();g.rotate(Math.PI/4);for(const k of[-6,0,6])S1("M"+k+" -9L"+k+" 9");for(const k of[-6,0,6])for(const j of[-6,0,6]){const over=((k+j)/6+4)%2===0;if(over){g.save();g.beginPath();g.rect(j-3,k-3.4,6,6.8);g.clip();S1("M-9 "+k+"L9 "+k);g.restore()}else{g.save();g.beginPath();g.rect(j-3,k-3.4,6,6.8);g.clip();S1("M-9 "+k+"L9 "+k);S1("M"+j+" -9L"+j+" 9");g.restore()}}g.restore();
  if(o.tassel!==0)bead(g,0,17,3.6,RIM.brass);g.restore();
}
/* cloud scroll that fills a corner. sx, sy: which way it opens */
const CLOUD="M58 3.6C46 3.6 40 3 36 8C33 12 26 12 25.6 6.8C25.4 3 31 2.6 31 6.4M3.6 58C3.6 46 3 40 8 36C12 33 12 26 6.8 25.6C3 25.4 2.6 31 6.4 31M25.4 9C27 17 18 22 13.4 17C9.6 12 16 7 19.4 10.6C21.6 13.4 18 16 16.4 13.8M9 25.4C15 27 20 23 20 18M36 8.4C40 10 45 9 47 6.4M8.4 36C10 40 9 45 6.4 47";
function cloudCorner(g,x,y,sx,sy,s,m,a=1){g.save();g.translate(x,y);g.scale(sx*s,sy*s);g.lineCap=g.lineJoin="round";const p=P2(CLOUD);g.strokeStyle="rgba(8,3,4,"+.7*a+")";g.lineWidth=3.6;g.stroke(p);g.strokeStyle=css(m[1],a);g.lineWidth=1.9;g.stroke(p);g.strokeStyle=css(m[0],a*.85);g.lineWidth=.7;g.stroke(p);g.restore()}
/* a line of gold leaf: bright, uneven, rubbed off in places */
function goldLine(g,path,w,m,r,box,a=1,wear=1){
  const[x,y,W,H]=box,L=g.createLinearGradient(x,y,x+W*.3,y+H);L.addColorStop(0,css(m[0],a));L.addColorStop(.3,css(m[1],a));L.addColorStop(.55,css(mix(m[0],m[1],.35),a));L.addColorStop(1,css(mix(m[1],m[2],.6),a));
  g.save();g.lineJoin="miter";g.strokeStyle="rgba(6,2,3,.8)";g.lineWidth=w*1.9;g.stroke(path);g.strokeStyle=L;g.lineWidth=w;g.stroke(path);
  if(wear){const per=2*(W+H),n=Math.min(60,per/(w*16));g.strokeStyle="rgba(22,10,8,.5)";g.lineWidth=w*1.1;for(let i=0;i<n;i++){let d=r()*per,px,py,hz=1;if(d<W){px=x+d;py=y}else if((d-=W)<W){px=x+d;py=y+H}else if((d-=W)<H){px=x;py=y+d;hz=0}else{px=x+W;py=y+d-H;hz=0}const l=w*(.4+r()*2.2);g.lineWidth=w*(.25+r()*.6);g.beginPath();g.moveTo(px+(hz?0:(r()-.5)*w),py+(hz?(r()-.5)*w:0));g.lineTo(px+(hz?l:0),py+(hz?0:l));g.stroke()}}
  g.restore();
}
/* one plate. sizes in css px, u = px per 1/16 em. o: rim, n(otch), t(hick), tone, alpha, studs (cloud corners), seed, line, glow */
function plate(g,x,y,w,h,u,o={}){
  const m=RIM[o.rim]||o.rim||RIM.bronze,n=(o.n??12)*u,t=(o.t??4.5)*u,r=NB.rng(o.seed||hash(w+"x"+h)),out=lacP(x,y,w,h,n),c0=o.tone||"#181011",al=o.alpha??1;
  g.save();g.lineJoin="round";
  if(o.shadow!==0){g.save();g.shadowColor="rgba(0,0,0,.72)";g.shadowBlur=15*u*g.getTransform().a;g.shadowOffsetY=5*u*g.getTransform().a;g.fillStyle="#0d0809";g.fill(out);g.restore()}
  g.strokeStyle="rgba(8,3,4,.97)";g.lineWidth=3.4*u;g.stroke(out);
  g.save();if(al<1){g.globalCompositeOperation="destination-out";g.fill(out);g.globalCompositeOperation="source-over";g.globalAlpha=al}
  g.clip(out);const W=g.createLinearGradient(x,y,x+w*.16,y+h);W.addColorStop(0,css(lite(c0,.1)));W.addColorStop(.4,css(c0));W.addColorStop(1,css(dark(c0,.55)));g.fillStyle=W;g.fillRect(x,y,w,h);
  /* layers of lacquer: long level strokes, a soft sheen, flecks of leaf */
  const q=Math.min(90,w*h/(1900*u*u));for(let i=0;i<q;i++){const px=x+r()*w,py=y+r()*h,l=(26+r()*80)*u,a=(r()-.5)*.16;brush(g,r,px-Math.cos(a)*l,py-Math.sin(a)*l,px+Math.cos(a)*l,py+Math.sin(a)*l,(6+r()*12)*u,r()<.45?mix(c0,"#a8483a",.2):dark(c0,.7),.1,(r()-.5)*8*u)}
  const sh=g.createLinearGradient(x,y,x+w*.55,y+Math.max(h,w*.3));sh.addColorStop(0,"rgba(255,226,190,.12)");sh.addColorStop(.3,"rgba(255,226,190,.02)");sh.addColorStop(.31,"rgba(255,226,190,.065)");sh.addColorStop(.46,"rgba(255,226,190,0)");g.fillStyle=sh;g.fillRect(x,y,w,h);
  const f=Math.min(26,w*h/(5200*u*u));for(let i=0;i<f;i++){const e=r(),px=r()<.5?x+r()*w:(r()<.5?x+e*e*30*u:x+w-e*e*30*u),py=r()<.5?(r()<.5?y+e*e*22*u:y+h-e*e*22*u):y+r()*h,s=(.7+r()*1.7)*u;g.fillStyle=css(r()<.5?m[0]:m[1],.2+r()*.4);g.fill(polyP([[px,py],[px+s*2,py+s*.3],[px+s*1.4,py+s*1.5],[px-s*.2,py+s]]))}
  const v=g.createRadialGradient(x+w*.45,y+h*.35,Math.min(w,h)*.25,x+w/2,y+h/2,Math.max(w,h)*.68);v.addColorStop(0,"rgba(4,1,2,0)");v.addColorStop(1,"rgba(4,1,2,.62)");g.fillStyle=v;g.fillRect(x,y,w,h);
  if(o.glow){const e=g.createRadialGradient(x+w/2,y+(o.gy??.26)*h,0,x+w/2,y+(o.gy??.26)*h,Math.max(w,h)*.55);e.addColorStop(0,css(o.glow,.3));e.addColorStop(1,css(o.glow,0));g.globalCompositeOperation="lighter";g.fillStyle=e;g.fillRect(x,y,w,h)}
  g.restore();
  /* cinnabar edge, then the leaf line, then a hair line inside */
  g.save();g.clip(out);g.strokeStyle=css(o.edge||mix("#b8302a",m[2],.25));g.lineWidth=3.4*u;g.stroke(out);g.restore();
  const i1=t*.72;goldLine(g,lacP(x+i1,y+i1,w-2*i1,h-2*i1,n*.98),1.7*u,m,r,[x+i1,y+i1,w-2*i1,h-2*i1]);
  if(o.line!==0){g.strokeStyle=css(o.linec||m[1],.32);g.lineWidth=.9*u;g.stroke(lacP(x+t+3.4*u,y+t+3.4*u,w-2*t-6.8*u,h-2*t-6.8*u,n*.95))}
  if(o.studs!==0){const s=Math.min(.62,Math.min(w,h)/(150*u))*u*(o.cs||1),e=t+3.6*u;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])cloudCorner(g,a?x+w-e:x+e,b?y+h-e:y+e,a?-1:1,b?-1:1,s,m,.95)}
  g.restore();
}
/* keeps a painted canvas behind an element and repaints it when the element changes size */
const skins=new Map(),PAD=16;
const ro=new ResizeObserver(l=>{for(const e of l)paintSkin(e.target)});
function paintSkin(el){
  const s=skins.get(el);if(!s)return;const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;const dpr=Math.min(2,devicePixelRatio||1),key=w+"|"+h+"|"+dpr+"|"+U;if(s.key===key)return;s.key=key;
  const u=U/16,pd=Math.ceil(PAD*u);s.c.width=Math.round((w+pd*2)*dpr);s.c.height=Math.round((h+pd*2)*dpr);s.c.style.cssText="left:"+-pd+"px;top:"+-pd+"px;width:"+(w+pd*2)+"px;height:"+(h+pd*2)+"px";
  const g=s.c.getContext("2d");g.scale(dpr,dpr);g.translate(pd,pd);if(typeof s.o==="function")s.o(g,w,h,u);else{plate(g,0,0,w,h,u,s.o);if(s.o.studs!==0)el.dataset.cor=JSON.stringify([(s.o.t??4.5)*u+3.6*u,Math.min(.62,Math.min(w,h)/(150*u))*u*(s.o.cs||1)])}
}
function skin(el,o){let s=skins.get(el);if(!s){s={c:cv(1),o,key:""};s.c.className="skin";el.classList.add("skinned");el.prepend(s.c);skins.set(el,s);ro.observe(el)}else{s.o=o;s.key=""}if(el.isConnected)paintSkin(el);return el}
function unskin(root){for(const el of[...skins.keys()])if(root===el||root.contains(el)){ro.unobserve(el);skins.delete(el)}}

/* bar filling: one loaded brush drawn from left to right */
function barFill(c,w,h,col,dpr,seed=3){
  c.width=Math.max(2,Math.round(w*dpr));c.height=Math.max(2,Math.round(h*dpr));const g=c.getContext("2d"),W=c.width,H=c.height,r=NB.rng(seed),a=hex(col);
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,css(lite(a,.42)));q.addColorStop(.24,css(lite(a,.12)));q.addColorStop(.58,css(a));q.addColorStop(1,css(dark(a,.6)));g.fillStyle=q;g.fillRect(0,0,W,H);
  for(let i=0;i<W/11;i++){const x=r()*W,y=r()*H,l=H*(1+r()*3.4);brush(g,r,x-l,y,x+l,y+(r()-.5)*H*.1,H*(.12+r()*.3),y<H*.45?lite(a,.4*r()):dark(a,.62*r()),.3)}
  g.fillStyle="rgba(255,250,230,.34)";g.fillRect(0,H*.1,W,Math.max(1,H*.08));g.fillStyle="rgba(0,0,0,.3)";g.fillRect(0,H*.88,W,H*.12);
}
/* the trough of a bar: long, with pointed ends like a brush tip */
const barP=(x,y,w,h,k)=>polyP([[x+k,y],[x+w-k,y],[x+w,y+h/2],[x+w-k,y+h],[x+k,y+h],[x,y+h/2]]);
function trough(g,x,y,w,h,u,m=RIM.bronze){
  const k=Math.min(h*.42,9*u),p=barP(x-3.6*u,y-3*u,w+7.2*u,h+6*u,k+1.2*u),q=g.createLinearGradient(0,y-3*u,0,y+h+3*u);q.addColorStop(0,css(m[0]));q.addColorStop(.35,css(m[1]));q.addColorStop(1,css(m[2]));g.save();g.lineJoin="miter";g.strokeStyle="rgba(8,3,4,.95)";g.lineWidth=2.6*u;g.stroke(p);g.fillStyle=q;g.fill(p);
  const i=barP(x-1.4*u,y-1.2*u,w+2.8*u,h+2.4*u,k);const s=g.createLinearGradient(0,y,0,y+h);s.addColorStop(0,"#060203");s.addColorStop(1,"#231516");g.fillStyle=s;g.fill(i);g.restore();
}
/* square slot frame with stepped corners; the middle stays open */
const sfCache={};
function slotFrame(px,kind="bronze"){
  const k=px+kind;if(sfCache[k])return sfCache[k];const c=cv(px),g=c.getContext("2d"),s=px/64,m=RIM[kind],r=NB.rng(hash(kind));g.scale(s,s);
  const out=lacP(1.4,1.4,61.2,61.2,11),inn=lacP(6,6,52,52,9),ring=new Path2D();ring.addPath(out);ring.addPath(inn);
  g.lineJoin="miter";g.strokeStyle="rgba(8,3,4,.96)";g.lineWidth=2.4;g.stroke(out);const L=g.createLinearGradient(6,0,46,64);L.addColorStop(0,"#3a2220");L.addColorStop(.5,"#1c1011");L.addColorStop(1,"#0b0506");g.fillStyle=L;g.fill(ring,"evenodd");
  goldLine(g,lacP(3.3,3.3,57.4,57.4,10.2),kind==="iron"?1.5:2,m,r,[3.3,3.3,57.4,57.4],1,kind==="brass"||kind==="oathbound"?0:1);
  g.strokeStyle="rgba(8,3,4,.95)";g.lineWidth=2;g.stroke(inn);g.lineWidth=.8;g.strokeStyle=css(m[1],.55);g.stroke(lacP(7.3,7.3,49.4,49.4,8.7));
  if(kind!=="iron")for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=a?58:6,y=b?58:6,sx=a?-1:1,sy=b?-1:1,q=P2("M"+(x+sx*15)+" "+(y+sy*1.6)+"C"+(x+sx*9)+" "+(y+sy*1.4)+" "+(x+sx*10)+" "+(y+sy*7)+" "+(x+sx*6.4)+" "+(y+sy*6.4)+"C"+(x+sx*7)+" "+(y+sy*10)+" "+(x+sx*1.4)+" "+(y+sy*9)+" "+(x+sx*1.6)+" "+(y+sy*15));g.lineCap="round";g.strokeStyle="rgba(8,3,4,.85)";g.lineWidth=3.2;g.stroke(q);g.strokeStyle=css(m[1]);g.lineWidth=1.7;g.stroke(q);g.strokeStyle=css(m[0],.9);g.lineWidth=.6;g.stroke(q)}
  return sfCache[k]=c;
}
const slotHole=s=>lacP(6*s,6*s,52*s,52*s,9*s);

/* the gourd in two states: empty and full of light. 128 x 140 box */
const gourdSheets={};
function gourdSheet(px,full){
  const k=px+(full?"f":"c");if(gourdSheets[k])return gourdSheets[k];const c=cv(px,px*140/128),g=c.getContext("2d"),s=px/128,r=NB.rng(77);g.scale(s,s);const put=(p,m,o)=>form(g,r,p,mat(m,{c:"#ffd35c",d:"#8a4a14"}),o);
  put(P2("M62 3L70 1L71 16L58 16Z"),"wood",{n:4,ink:2.6});put(P2("M66 14C78 3 96 5 103 14C94 21 79 23 66 14Z"),"leaf",{n:6,ink:2.4});put(P2(GOURD),full?["#fffbd8","#ffbc3c","#b8420f"]:["#7a4a3a","#351c18","#120809"],{n:46,b:[22,12,106,130],ink:3.4,edge:2.8});
  g.save();g.clip(P2(GOURD));const gc=full?"#a8380e":"#c8923e",ga=full?.5:.5;for(const q of[[40,104,9,1],[88,104,9,-1],[52,38,6,1],[77,38,6,-1]])line(g,curlD(...q),2,gc,ga);line(g,"M22 122Q64 134 106 122M24 84Q64 72 104 84",1.6,gc,ga);line(g,"M34 88C28 98 29 110 36 119",5.5,"#ffffff",full?.7:.2);line(g,"M48 29C44 36 44 42 48 48",4,"#ffffff",full?.7:.2);g.restore();
  return gourdSheets[k]=c;
}
function gourdCord(g){for(const q of["M82 68C92 78 90 90 98 100","M78 70C84 82 80 94 86 106"]){line(g,q,5.4,"rgba(14,6,7,.9)",1);line(g,q,3.2,"#cf3b2c",1)}const r=NB.rng(4);form(g,r,P2("M45 57Q64 66 83 57L84 68Q64 78 44 68Z"),MAT.cin,{n:6,ink:2.4});bead(g,80,65,5,RIM.brass)}

/* ---- logo: letters written with a flat brush for this game, under five stone fingers and a gold band ---- */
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
function leafLetters(g,path,W,H,o){
  const T=g.getTransform(),mk=()=>{const c=cv(W*T.a,H*T.a),h=c.getContext("2d");h.setTransform(T.a,0,0,T.a,0,0);return[c,h]},r=NB.rng(o.seed||5),b=o.box;
  const[M,mg]=mk();mg.fillStyle="#fff";mg.fill(path);/* dry brush: the lifted end of each stroke lets the ground through */
  mg.globalCompositeOperation="destination-out";for(let i=0;i<(o.dry??26);i++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+(.55+r()*.42)*(b[3]-b[1]),l=(6+r()*16)*(o.k||1);mg.strokeStyle="rgba(0,0,0,.8)";mg.lineWidth=(.6+r()*1.1)*(o.k||1);mg.beginPath();mg.moveTo(x,y);mg.lineTo(x+(r()-.5)*4,y+l);mg.stroke()}
  const put=c=>{g.save();g.setTransform(1,0,0,1,T.e,T.f);g.drawImage(c,0,0);g.restore()};
  g.save();g.lineJoin="round";g.shadowColor="rgba(0,0,0,.85)";g.shadowBlur=20*T.a;g.shadowOffsetY=7*T.a;g.strokeStyle="#0e0506";g.lineWidth=o.ink||11;g.stroke(path);g.restore();
  for(let i=o.deep||5;i>0;i--){const[c,h]=mk();h.fillStyle=css(mix("#c8302a","#3a0a0e",i/(o.deep||5)));h.fillRect(0,0,W,H);h.globalCompositeOperation="destination-in";h.setTransform(1,0,0,1,0,0);h.drawImage(M,i*.5*T.a,i*T.a);put(c)}
  const[F,f]=mk(),q=f.createLinearGradient(0,b[1],(b[3]-b[1])*.18,b[3]);[["#fffef0",0],["#ffeeb4",.22],["#f6c25a",.52],["#d98a2c",.8],["#a8541c",1]].forEach(z=>q.addColorStop(z[1],z[0]));f.fillStyle=q;f.fillRect(0,0,W,H);
  /* sheets of leaf laid side by side, with creases */
  for(let i=0;i<(o.n||120);i++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+r()*(b[3]-b[1]),s=(8+r()*22)*(o.k||1);f.fillStyle=css(r()<.5?"#fff6cc":"#c0701e",.06+r()*.14);f.fill(polyP([[x,y],[x+s,y+s*.1*(r()-.5)],[x+s*1.05,y+s],[x-s*.05,y+s*.95]]));brush(f,r,x,y,x+(r()-.5)*s*.6,y+s*1.6,(1+r()*4)*(o.k||1),r()<.5?"#fffbe0":"#b0641c",.22)}
  f.globalCompositeOperation="destination-in";f.setTransform(1,0,0,1,0,0);f.drawImage(M,0,0);put(F);
  for(const[dx,dy,col,al]of[[1.8,2,"#ffffff",.85],[-1.8,-2.2,"#5a1c0a",.6]]){const[c,h]=mk();h.setTransform(1,0,0,1,0,0);h.drawImage(M,0,0);h.globalCompositeOperation="destination-out";h.drawImage(M,dx*T.a,dy*T.a);h.globalCompositeOperation="source-in";h.fillStyle=col;h.fillRect(0,0,c.width,c.height);g.save();g.globalAlpha=al;put(c);g.restore()}
}
function paintLogo(px){
  const W=740,H=560,c=cv(px,px*H/W),g=c.getContext("2d"),r=NB.rng(31),s=px/W;g.scale(s,s);g.translate(50,60);light(g,330,190,245,"#e0502a",.32);
  /* the sun */
  form(g,r,circ(404,118,78),["#ffd9a0","#ea4a30","#8a1a1c"],{n:40,ink:0,edge:0,b:[340,50,470,190],glow:"#ff6a3a",gb:30});
  /* five fingers of rock in the blue and green of old scrolls: ochre foot, malachite, azurite tips, split by ink */
  const F=[[190,178,40,-13,1],[262,92,43,-5,2],[332,40,45,1,3],[398,96,41,7,4],[458,188,37,16,5]],back=[1,3,2,0,4];
  const ringA=(from,to)=>{const p=new Path2D();for(let i=0;i<=40;i++){const a=from+(to-from)*i/40;p[i?"lineTo":"moveTo"](324+Math.cos(a)*176,214+Math.sin(a)*34)}return p};
  const gold=(p,w)=>{line(g,p,w+8,"#160708",.95);line(g,p,w,"#a85f1c",1);line(g,p,w*.72,"#f0b440",1);g.save();g.translate(0,-w*.2);line(g,p,w*.24,"#fffbe0",.95);g.restore()};
  gold(ringA(Math.PI,Math.PI*2),14);
  for(const i of back){const[x,y,w,a,sd]=F[i],h=336-y,q=NB.rng(sd*17),L=[],R=[];
    /* a stepped, cracked silhouette with a blunt finger tip */
    const n=9;for(let k=0;k<=n;k++){const t=k/n,ww=w*(.5+.5*Math.min(1,t*3.2))*(1+.1*t);L.push([-ww-(q()-.35)*w*.2,h*(.05+t*.95)]);R.push([ww*.94+(q()-.35)*w*.2,h*(.045+t*.95)])}
    const P=[...L.slice().reverse(),[-w*.36,-h*.012],[-w*.04,-h*.045-3],[w*.3,-h*.014],...R],path=polyP(P);
    g.save();g.translate(x,y);g.rotate(a/57.3);form(g,r,path,["#8fd8d0","#2f7f8e","#123a56"],{n:22,b:[-w,-h*.05,w,h*.6],ink:4.4,edge:0});
    g.save();g.clip(path);const u=g.createLinearGradient(0,h*.16,0,h*.8);u.addColorStop(0,"rgba(80,170,110,0)");u.addColorStop(.35,"rgba(96,176,104,.85)");u.addColorStop(.75,"rgba(196,140,66,.9)");u.addColorStop(1,"rgba(120,66,34,.95)");g.fillStyle=u;g.fillRect(-w*1.4,-h*.1,w*2.8,h*1.2);
    /* planes of light on the left, shade on the right, long cracks */
    g.fillStyle="rgba(255,255,225,.26)";g.fill(polyP([[-w*1.3,h],[-w*.92,h*.3],[-w*.5,h*.06],[-w*.1,-h*.05],[-w*.22,h*.2],[-w*.5,h*.46],[-w*.44,h]]));g.fillStyle="rgba(8,24,44,.42)";g.fill(polyP([[w*1.3,h],[w*1.1,0],[w*.3,-h*.05],[w*.46,h*.14],[w*.3,h*.4],[w*.52,h]]));
    for(let k=0;k<9;k++){let cx=(-.75+k*.19)*w+(q()-.5)*7,cy=h*(.04+q()*.3),d="M"+cx+" "+cy;for(let j=0;j<4;j++){cx+=(q()-.5)*13;cy+=h*(.05+q()*.09);d+="L"+cx+" "+cy}line(g,d,1.4+q()*2.6,k%3===1?"#f4ffe0":"#081e2c",k%3===1?.34:.6)}
    for(let k=0;k<5;k++)brush(g,q,-w*.8+q()*w*1.2,h*(.1+q()*.5),-w*.6+q()*w*1.4,h*(.12+q()*.5),4+q()*7,q()<.5?"#d8ffe0":"#0c2c40",.24);g.restore();g.restore()}
  gold(ringA(0,Math.PI),15);for(const k of[1,-1]){const p=P2(curlD(324-k*22,246,13,k));line(g,p,17,"#160708",.95);line(g,p,10,"#a85f1c",1);line(g,p,7,"#f0b440",1);line(g,p,2,"#fffbe0",.95)}
  /* cloud scrolls at the foot, half behind the letters */
  const cl1="M4 100C18 104 40 104 124 100C132 92 124 78 110 80C110 62 88 56 78 68C72 48 42 48 38 68C24 58 6 66 10 82C-4 84 -4 98 4 100Z";
  for(const[x,y,q,k]of[[112,304,1.05,1],[532,306,1.1,-1],[216,300,.8,1],[430,302,.86,-1]]){form(g,r,at(P2(cl1),x,y,q*k,0,q),["#ffffff","#e3ece0","#86aaa4"],{n:10,ink:3,edge:1.6,b:[x-60*q,y-20*q,x+60*q,y+40*q]});for(const[a,c,z]of[[40,82,8],[66,76,10],[96,88,8]])line(g,at(P2(curlD(a,c,z)),x,y,q*k,0,q),3,"#3c7a78",.7)}
  /* words */
  const t0="THE",t1="EIGHTY-FIRST",t2="TRIAL",s0=.34,w0=wordW(t0,s0,22),s1=.63,w1=wordW(t1,s1,6),s2=1.18,w2=wordW(t2,s2,9),x1=320-w1/2,x2=306-w2/2;
  leafLetters(g,word(t0,x1+4,226,s0,22),W,H,{box:[x1,224,x1+w0,262],ink:7,deep:2,n:30,k:.4,seed:8,dry:4});
  leafLetters(g,word(t1,x1,270,s1,6),W,H,{box:[x1,266,x1+w1,336],ink:9,deep:4,n:150,k:.7,seed:3,dry:22});
  leafLetters(g,word(t2,x2,338,s2,9),W,H,{box:[x2,330,x2+w2,458],ink:12,deep:6,n:170,k:1.15,seed:12,dry:30});
  /* the painter's seal: five small peaks */
  g.save();g.translate(x2+w2+20,404);g.rotate(.05);form(g,r,P2("M0 0L42 -2L44 44L2 45Z"),["#ff7a5a","#c62c24","#7a1216"],{n:6,ink:2.4,b:[0,0,44,44]});line(g,"M8 36L8 24M15.4 36L15.4 15M22.6 36L22.6 8M29.8 36L29.8 15M37 36L37 24M7 36L38 36",3.4,"#ffe6cc",.95);g.restore();
  return c;
}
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
const schoolC=s=>(NB.SCHOOLS[s]||NEUTRAL).c;
/* numbers and known words stand out in descriptions */
let kwRe=null,kwMap=null,kwN=0;
function rich(s){
  const n=Object.keys(NB.statuses).length;if(n!==kwN){kwN=n;kwMap={};for(const k in NB.statuses){const d=NB.statuses[k];kwMap[d.name]=schoolC(d.school)}for(const k in NB.SCHOOLS)kwMap[NB.SCHOOLS[k].name]=NB.SCHOOLS[k].c;kwRe=new RegExp("\\b("+Object.keys(kwMap).map(x=>x.replace(/[^\w ]/g,"\\$&")).sort((a,b)=>b.length-a.length).join("|")+")\\b","g")}
  /* the purse holds silver, whatever the ledger of the shop calls it */
  s=String(s??"").replace(/(\d%?) gold\b(?! leaf)/g,"$1 silver").replace(/\bgold found\b/g,"silver found");
  return esc(s).split("\n").map(l=>l.replace(kwRe,(m)=>"\u0001"+m+"\u0002").replace(/([+\-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?(?:\s?\u2192\s?[+\-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?)?)/g,"<b>$1</b>").replace(/\u0001([^\u0002]+)\u0002/g,(m,w)=>'<i style="color:'+(kwMap[w]||"#fff")+'">'+w+"</i>")).join("<br>");
}
const ov=el("ov",ui,undefined,"canvas"),og=ov.getContext("2d");
const vig=el("vig",ui),hud=el("hud off",ui),scr=el("scr",ui),tipE=el("tip",ui);
const MOUSE=b=>'<svg viewBox="0 0 20 24" class="ms"><path d="M10 1C15 1 18 5 18 10V15C18 20 15 23 10 23C5 23 2 20 2 15V10C2 5 5 1 10 1Z" fill="#efe0ba" stroke="#1a0f10" stroke-width="1.6"/><path d="'+(b?"M10.6 2V10H17.4C17.4 5 15 2 10.6 2Z":"M9.4 2V10H2.6C2.6 5 5 2 9.4 2Z")+'" fill="#c63a3a"/><path d="M10 2V10M2.6 10.4H17.4" stroke="#1a0f10" stroke-width="1.3"/></svg>';
const keyHtml=i=>i===0?MOUSE(0):i===1?MOUSE(1):esc(NB.KEYLABEL[i]);

/* small framed picture, used in every list */
const tiles={};
function tile(icon,px,kind="bronze"){px=Math.round(px);const k=iconKey(icon)+px+kind;if(tiles[k])return tiles[k];const c=cv(px),g=c.getContext("2d"),s=px/64;g.save();g.clip(slotHole(s));g.imageSmoothingQuality="high";g.drawImage(NB.icons.get(icon,192),5*s,5*s,54*s,54*s);g.restore();g.drawImage(slotFrame(px,kind),0,0);return tiles[k]=c}
const tileUrls={};const tileUrl=(icon,kind="bronze",px=128)=>{const k=iconKey(icon)+kind+px;return tileUrls[k]||(tileUrls[k]=tile(icon,px,kind).toDataURL())};
const tileImg=(icon,kind,cl="")=>'<img class="tile '+cl+'" draggable="false" src="'+tileUrl(icon,kind)+'">';
const purseUrl=f=>{const c=cv(72),g=c.getContext("2d");g.scale(.5,.5);g.translate(8,8);const r=NB.rng(4);f((p,m,o)=>form(g,r,p,mat(m,NEUTRAL),o),g);return c.toDataURL()};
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
  const e=el("cast "+cl2,par),ic=el("cic",e,undefined,"canvas"),b=Bar(e,{col:"#e8b45a",cls:"cb"}),nm=el("cnm",b.e),tm=el("ctm",b.e);el("rel",b.e);let cur=null,end=0,ick="";
  return{e,b,update(c,dt,fall){
    if(c&&c!==cur){cur=c;end=0;e.className="cast "+cl2+" on"+(c.interruptible===false?" fixed":"");b.color(c.interruptible===false?"#8b949a":schoolC(c.school));b.paint();txt(nm,c.name||"");const i=(c.ability&&c.ability.icon)||c.icon||{glyph:fall||"spiral",school:c.school},k=iconKey(i)+U;if(k!==ick){ick=k;const p=Math.round(1.95*U*DPR());ic.width=ic.height=p;ic.getContext("2d").drawImage(tile(i,p,c.interruptible===false?"iron":"brass"),0,0)}}
    if(c){const p=c.dur?c.t/c.dur:1;b.set(c.channel?1-p:p);txt(tm,Math.max(0,c.dur-c.t).toFixed(1))}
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

/* ================================================================ the console: portrait in a gold band, health, resource, five slots, the gourd */
const K={W:40.8,H:9.3,bx:8.3,bw:23.9,hy:1.2,hh:1.5,ry:3.18,rh:.86,sy:4.62,ss:3.72,gap:.42,dash:2.85};
const con=el("con",hud);con.style.width=K.W+"em";con.style.height=K.H+"em";
skin(con,(g,w,h,u)=>{const e=16*u,r=NB.rng(12);
  cord(g,2.6*e,8.05*e,38.4*e,8.05*e,5*u,5);plate(g,3.7*e,.45*e,33*e,8.35*e,u,{n:15,t:5,studs:0,seed:41});
  g.strokeStyle="rgba(0,0,0,.6)";g.lineWidth=2*u;g.beginPath();g.moveTo(8.2*e,4.36*e);g.lineTo(32.3*e,4.36*e);g.stroke();g.strokeStyle="rgba(217,160,70,.34)";g.lineWidth=u;g.beginPath();g.moveTo(8.2*e,4.46*e);g.lineTo(32.3*e,4.46*e);g.stroke();
  /* two round seats: a lacquer dish with a gold band, tied like the monkey's */
  const seat=(cx,cy,R,back)=>{g.fillStyle="rgba(0,0,0,.5)";g.fill(circ(cx,cy+3*u,R+2*u));g.fillStyle="#0c0607";g.fill(circ(cx,cy,R+1.6*u));const q=g.createRadialGradient(cx,cy-R*.3,0,cx,cy,R);q.addColorStop(0,back);q.addColorStop(1,"#080304");g.fillStyle=q;g.fill(circ(cx,cy,R));
    const G=g.createLinearGradient(cx-R,cy-R,cx+R*.6,cy+R);G.addColorStop(0,"#fff6cc");G.addColorStop(.3,"#f0b440");G.addColorStop(.62,"#b0701f");G.addColorStop(1,"#5a2c10");for(const[k,c]of[[6.4,"#0c0506"],[4.2,G]]){g.lineWidth=k*u;g.strokeStyle=c;g.stroke(circ(cx,cy,R-1.4*u))}g.lineWidth=u;g.strokeStyle="rgba(255,250,224,.8)";g.beginPath();g.arc(cx,cy,R-.2*u,3.4,4.9);g.stroke();g.lineWidth=1.6*u;g.strokeStyle="#a82a24";g.stroke(circ(cx,cy,R-5.4*u))};
  const cx=4.1*e,cy=4.65*e,bx=36.55*e;seat(cx,cy,3.86*e,"#3a1c1a");seat(bx,cy,3.95*e,"#4a1f1a");
  for(const k of[1,-1]){const p=P2(curlD(cx-k*5.6*u,cy-3.72*e,4*u,k));for(const[wd,c]of[[5.6*u,"#0c0506"],[3.4*u,"#d9922c"],[1.1*u,"#fff3b8"]]){g.lineWidth=wd;g.lineCap="round";g.strokeStyle=c;g.stroke(p)}}
  knot(g,bx,cy+4.05*e,.62*u,{tassel:14});knot(g,cx,cy+4.05*e,.62*u,{tassel:14});
});
const place=(e,x,y,w,h)=>{Object.assign(e.style,{left:x+"em",top:y+"em",width:w+"em",height:h+"em"});return e};
const pic=place(el("pic",con,undefined,"canvas"),1.04,1.59,6.12,6.12);
const hpB=Bar(con,{cls:"hp",col:"#bf3438",text:1,shield:1}),rsB=Bar(con,{cls:"rs",col:"#7fd6c2",text:1,seed:8});place(hpB.e,K.bx,K.hy,K.bw,K.hh);place(rsB.e,K.bx,K.ry,K.bw,K.rh);
const slots=[];
for(let i=0;i<5;i++){const x=K.bx+K.dash+.5+i*(K.ss+K.gap),e=place(el("slot",con),x,K.sy,K.ss,K.ss),c=el("",e,undefined,"canvas");const bt=el("beat",e);el("key",e,keyHtml(i));slots.push({e,c,bt,g:c.getContext("2d"),i,k:"",flash:0,was:true})}
const dashE=place(el("slot dash",con),K.bx-.1,K.sy+.36,K.dash,K.dash),dashC=el("",dashE,undefined,"canvas");el("key sm",dashE,"Space");const pipsE=el("pips",dashE);let dashK="";
const bellE=place(el("bell",con),32.75,.25,7.6,8.31),halo=el("halo",bellE),bellC=el("bc",bellE,undefined,"canvas"),rings=el("rings",bellE,"<i></i><i></i>"),bellT=el("pct",bellE),bellB=el("beat rnd",bellE);el("key",bellE,keyHtml(5));let bellK="",bellW=false;
const buffs=Row(hud,"bf",2.2,()=>false),debs=Row(hud,"db",2.2,()=>true),heroCast=CastBar(hud,"me");
/* swing timer: three beads for the phrase, one brush line for the blow */
const swE=place(el("sw",con),K.bx+3.4,-.62,K.bw-6.8,.5),swP=el("swp",swE),swF=el("swf",swE,"<i></i><u></u>"),swI=swF.children[0],swU=swF.children[1];let swT=0,swD=0,swOn=0,swL=9,swN=0,swS=-1;

function drawSlot(s,a,h,dt){
  const lit=!!(h.proc&&h.proc.slot===a.slot);cls(s.e,"proc",lit);
  const cdm=a.cdMax||1,cd=lit?0:Math.max(0,a.cdT),none=lit?false:a.charges?a.ch<1:cd>0,cost=lit?0:C.cost(h,a),poor=h.res<cost-.001;let use=true;if(a.usable&&!none&&!poor){try{use=a.usable(h,a)===true}catch(x){}}
  const rdy=!none;if(rdy&&!s.was){s.flash=.5;cls(s.e,"rdy",false);void s.e.offsetWidth;cls(s.e,"rdy",true)}if(!rdy)cls(s.e,"rdy",false);s.was=rdy;if(s.flash>0)s.flash=Math.max(0,s.flash-dt);
  const act=!!(h.cast&&h.cast.ability===a)||(s.i<2&&h.comboA===a&&h.lock>0),px=Math.round(K.ss*U*DPR()),fr=cd>0?Math.ceil(cd/cdm*180)/180:0,t=none?secs(cd):"",k=px+iconKey(a.icon)+fr+t+(a.charges?a.ch:"")+poor+use+act+lit+Math.ceil(s.flash*40);
  cls(s.e,"press",NB.input.slot[s.i]||NB.input.pressed[s.i]>.12);if(k===s.k)return;s.k=k;
  const g=s.g,z=px/64;if(s.c.width!==px){s.c.width=s.c.height=px}g.clearRect(0,0,px,px);g.save();g.clip(slotHole(z));g.imageSmoothingQuality="high";g.drawImage(NB.icons.get(a.icon,192),5*z,5*z,54*z,54*z);
  if(poor||!use){g.globalCompositeOperation="saturation";g.fillStyle="rgba(90,90,100,.85)";g.fillRect(0,0,px,px);g.globalCompositeOperation="multiply";g.fillStyle=poor?css(mix(h.def.resource.color,"#2a3350",.72)):"#77707a";g.fillRect(0,0,px,px);g.globalCompositeOperation="source-over"}
  if(fr>0){const a0=-Math.PI/2+(1-fr)*NB.TAU,cx=32*z;g.fillStyle=none?"rgba(10,5,9,.74)":"rgba(10,5,9,.34)";g.beginPath();g.moveTo(cx,cx);g.arc(cx,cx,46*z,a0,Math.PI*1.5);g.closePath();g.fill();
    g.strokeStyle=css(lite(schoolC(a.school),.5),.95);g.lineWidth=1.8*z;g.shadowColor=schoolC(a.school);g.shadowBlur=6*z;g.beginPath();g.moveTo(cx,cx);g.lineTo(cx+Math.cos(a0)*46*z,cx+Math.sin(a0)*46*z);g.stroke();g.shadowBlur=0}
  if(s.flash>0){const f=s.flash/.5,q=g.createRadialGradient(32*z,32*z,0,32*z,32*z,46*z*(1.3-f*.5));q.addColorStop(0,"rgba(255,250,230,"+f*.95+")");q.addColorStop(.6,css(schoolC(a.school),f*.6));q.addColorStop(1,css(schoolC(a.school),0));g.globalCompositeOperation="lighter";g.fillStyle=q;g.fillRect(0,0,px,px);g.globalCompositeOperation="source-over"}
  g.restore();g.drawImage(slotFrame(px,act?"brass":none||poor?"iron":"bronze"),0,0);
  if(t){g.font="bold "+(t.length>2?21:25)*z+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=5.5*z;g.strokeStyle="rgba(12,5,8,.95)";g.strokeText(t,32*z,33*z);g.fillStyle=cd<3?"#ffd98a":"#fff6de";g.fillText(t,32*z,33*z)}
  if(a.charges){bead(g,53*z,12*z,8.5*z,a.ch>0?RIM.brass:RIM.iron);g.font="bold "+13*z+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#1a0c0a";g.fillText(a.ch,53*z,12.8*z)}
}
const SERIF='"Trial Serif","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
function drawDash(h){
  const n=Math.max(1,h.mods.dashes),cd=(h.def.dash&&h.def.dash.cd)||1.1,fr=h.dashN<n?Math.ceil(cl(h.dashCd/cd,0,1)*60)/60:0,px=Math.round(K.dash*U*DPR()),k=px+"|"+h.dashN+"|"+n+"|"+fr;if(k===dashK)return;dashK=k;
  if(dashC.width!==px)dashC.width=dashC.height=px;const g=dashC.getContext("2d"),z=px/64;g.clearRect(0,0,px,px);g.save();g.clip(slotHole(z));g.drawImage(NB.icons.get({glyph:"foot",school:"gale"},192),5*z,5*z,54*z,54*z);
  if(fr>0){const a0=-Math.PI/2+(1-fr)*NB.TAU;g.fillStyle=h.dashN<1?"rgba(10,5,9,.74)":"rgba(10,5,9,.3)";g.beginPath();g.moveTo(32*z,32*z);g.arc(32*z,32*z,46*z,a0,Math.PI*1.5);g.closePath();g.fill()}g.restore();g.drawImage(slotFrame(px,h.dashN?"bronze":"iron"),0,0);
  if(pipsE.children.length!==n)pipsE.innerHTML="<i></i>".repeat(n);[...pipsE.children].forEach((p,i)=>cls(p,"on",i<h.dashN));
}
function drawBell(h){
  const a=h.abs[5],p=h.toll>=100?1:Math.floor(h.toll*1.0)/100,w=Math.round(7.6*U*DPR()),k=w+"|"+p+(a?iconKey(a.icon):"");if(k===bellK)return;bellK=k;const H=Math.round(w*140/128),s=w/128,g=bellC.getContext("2d");if(bellC.width!==w){bellC.width=w;bellC.height=H}
  g.clearRect(0,0,w,H);g.save();g.translate(w*.1,H*.03);g.scale(.8,.8);const cold=gourdSheet(w,false),hot=gourdSheet(w,true);g.drawImage(cold,0,0);
  if(p>0){const top=(p>=1?0:(132-(132-16)*p))*s,wave=(i,n)=>top+Math.sin(i/n*13+p*40)*2.4*s;g.save();g.beginPath();if(p>=1)g.rect(0,0,w,H);else{g.moveTo(0,H);for(let i=0;i<=12;i++)g.lineTo(w*i/12,wave(i,12));g.lineTo(w,H)}g.clip();g.drawImage(hot,0,0);g.restore();
    if(p<1){g.save();g.clip(xf(P2(GOURD),new DOMMatrix([s,0,0,s,0,0])));g.strokeStyle="#fffbe0";g.lineWidth=2.6*s;g.shadowColor="#ffc24a";g.shadowBlur=11*s;g.beginPath();for(let i=0;i<=24;i++)g[i?"lineTo":"moveTo"](w*i/24,wave(i,24));g.stroke();const r=NB.rng(9);for(let i=0;i<7;i++){const y=top+(8+r()*60)*s;g.fillStyle="rgba(255,248,214,.75)";g.fill(circ((36+r()*56)*s,y,(1+r()*2)*s))}g.restore()}}
  g.save();g.scale(s,s);gourdCord(g);g.restore();
  if(a){const q=46*s,x=64*s-q/2,y=79*s,cp=circ(64*s,y+q/2,q/2);g.save();g.clip(cp);g.drawImage(NB.icons.get(a.icon,192),x,y,q,q);if(p<1){g.fillStyle="rgba(12,6,8,.46)";g.fillRect(x,y,q,q)}g.restore();g.lineWidth=4.4*s;g.strokeStyle="rgba(10,4,5,.95)";g.stroke(cp);g.lineWidth=2.2*s;g.strokeStyle=p>=1?"#fff3bd":"#d9a040";g.stroke(cp)}
  g.restore();txt(bellT,p>=1?"":Math.floor(p*100)+"%");
}
/* the beat all skills share, shown as a dark fan that opens on every slot, and the rhythm of the basic blow under it */
let beatV=-1,beatOn=false;
function drawBeat(h,dt){
  const on=h.beat>0&&h.beatMax>0,v=on?Math.round((1-h.beat/h.beatMax)*72)/72:1;
  if(v!==beatV){beatV=v;const t=v.toFixed(3);for(const s of slots)if(s.i>0)s.bt.style.setProperty("--b",t);bellB.style.setProperty("--b",t)}
  if(on!==beatOn){beatOn=on;cls(con,"onbeat",on);if(!on)for(const s of slots){if(s.i<1)continue;s.e.classList.remove("tick");if(s.was){void s.e.offsetWidth;s.e.classList.add("tick")}}}
  const a=h.abs[0];if(!a)return;
  if(h.basicT<swL){swT=0;swD=Math.max(.18,h.lock+h.basicT);swOn=1;const n=a.combo||1,st=a.combo?(a.step||0):0;if(n!==swN){swN=n;swP.innerHTML="<i></i>".repeat(n>1?n:0)}[...swP.children].forEach((x,i)=>{cls(x,"on",i<=st);cls(x,"big",i===n-1&&n>2)});cls(swE,"big",n>2&&st===n-1);swU.style.left=cl((a.wind||0)/((a.lock||.3)),0,1)*100+"%";swS=st}
  swL=h.basicT;if(swOn>0){swT+=dt;const cut2=h.lock<=0&&swT<swD-.03,p=cut2?1:cl(swT/swD,0,1);swI.style.transform="scaleX("+p.toFixed(3)+")";if(p>=1){swOn-=dt*(cut2?4:1.3)}}cls(swE,"on",swOn>0||h.auto);
}

/* ================================================================ target, boss, room and boons */
const tgt=el("tgt",hud);skin(tgt,{n:9,t:3.5,alpha:.9,studs:0,rim:"iron"});const tgK2=el("lkf",tgt);el("lkt",tgt,"<b>Locked on</b>");const tgI=el("tgi",tgt,undefined,"canvas"),tgN=el("tgn",tgt),tgR=el("tgr",tgt),tgB=Bar(tgt,{cls:"thp",col:"#c9502f",text:1,seed:5}),tgS=Row(tgt,"ts",1.75,s=>s.def.harmful),tgC=CastBar(tgt,"tc");
const bos=el("bos",hud),boLk=el("lkt",bos,"<b>Locked on</b>"),boN=el("bon",bos),boT=el("bot",bos),boB=Bar(bos,{cls:"bhp",col:"#b3402b",text:1,seed:15,bare:1}),boX=el("nts",boB.e),boS=Row(bos,"bs",2,s=>s.def.harmful),boC=CastBar(bos,"bcast");
skin(tgK2,(g,w,h,u)=>{const m=RIM.oathbound,r=NB.rng(3);goldLine(g,lacP(0,0,w,h,10*u),3*u,m,r,[0,0,w,h],1,0);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])cloudCorner(g,a?w+5*u:-5*u,b?h+5*u:-5*u,a?-1:1,b?-1:1,.92*u,m,1)});
skin(boB.e,(g,w,h,u)=>{for(const s of[-1,1]){const x=s<0?-9*u:w+9*u;cord(g,x,-h*.7,x,h*.7,4*u,s+3);knot(g,x,h*.62,.8*u,{tassel:13})}trough(g,0,0,w,h,u,RIM.brass);for(const s of[-1,1])bead(g,s<0?-3*u:w+3*u,h/2,5*u,RIM.wax)});
const reg=el("reg",hud);skin(reg,{n:9,t:3.5,alpha:.9,studs:0});const rgN=el("rgn",reg),rgR=el("rgr",reg),rgC=el("rgc",reg,undefined,"canvas"),gold=el("gold",reg,coinImg+"<span></span>"),goldT=gold.lastChild,waveT=el("wv",reg);
const boonE=el("boons",hud),toastE=el("toasts",hud),findE=el("finds",hud),edgE=el("edg",hud),warnE=el("warn",hud),promptE=el("prompt",hud);
let wave=null,regK="",boonK="",goldV=0,goldS=-1,curT=null,curB=null,stick=0,hoverT=null,hoverC=0;
const REG=["The Heaven-Reaching River","The Flaming Mountains","The False Thunderclap Temple"];
const items=()=>{const s=NB.run.state;if(!s)return[];const g=s.gear?(Array.isArray(s.gear)?s.gear:Object.values(s.gear)):[];return[...g.filter(Boolean).map(x=>Object.assign({gearItem:true},x)),...(s.boons||[]).filter(Boolean)]};
const itemIcon=b=>b.icon||{glyph:b.glyph||"rune",school:b.school},rar=b=>cl(b.rarity|0,0,3);
const itemName=b=>b.title||b.name||"Blessing";
const steps=()=>{const n=NB.run.length||NB.run.rooms;return typeof n==="number"?n:7};
function drawRegion(){
  const s=NB.run.state,nd=NB.game.node;if(!s)return;const n=steps(),i=nd&&nd.type==="boss"?n-1:Math.min(n-1,(nd&&nd.index!==undefined?nd.index:s.index)|0),k=[s.region,i,nd&&nd.type,nd&&nd.label,U,wave&&wave.n].join("|");if(k===regK)return;regK=k;
  /* seven stops to a region, three regions: the count climbs to eighty-one */
  txt(rgN,(NB.room&&NB.room.name)||REG[s.region]||"");txt(rgR,"Trial "+Math.max(1,Math.round((s.region*n+i+1)/(3*n)*81))+" of 81"+(nd&&nd.type==="elite"?", hard":""));txt(waveT,wave&&wave.of>1&&nd&&(nd.type==="fight"||nd.type==="elite")?"Wave "+wave.n+"/"+wave.of:"");
  const d=DPR(),w=14.6*U,h=1.7*U,u=U/16;rgC.width=w*d;rgC.height=h*d;const g=rgC.getContext("2d");g.scale(d,d);cord(g,3*u,h/2,w-4*u,h/2,3*u,3);
  for(let j=0;j<n;j++){const x=(11+j*(w/u-28)/(n-1))*u,y=h/2,last=j===n-1,q=(last?7.6:j===i?7:5.6)*u;if(j===i){const l=g.createRadialGradient(x,y,q*.6,x,y,q*2);l.addColorStop(0,"rgba(255,210,110,.75)");l.addColorStop(1,"rgba(255,190,80,0)");g.fillStyle=l;g.fillRect(x-q*2,y-q*2,q*4,q*4)}
    bead(g,x,y,q,j===i?RIM.oathbound:j<i?MAT.jade:last?RIM.wax:["#8a6a50","#4a3022","#1c100c"]);if(j<i){g.strokeStyle="rgba(8,30,22,.7)";g.lineWidth=1.2*u;g.beginPath();g.moveTo(x-q*.4,y);g.lineTo(x-q*.05,y+q*.35);g.lineTo(x+q*.45,y-q*.35);g.stroke()}else if(last&&j!==i)line(g,"M"+(x-q*.45)+" "+(y+q*.4)+"v"+-q*.4+"M"+x+" "+(y+q*.4)+"v"+-q*.85+"M"+(x+q*.45)+" "+(y+q*.4)+"v"+-q*.4,1.5*u,"#ffe0b0",.95)}
}
function drawBoons(){
  const l=items(),k=U+"|"+l.map(b=>itemName(b)+(b.level||"")+rar(b)).join();if(k===boonK)return;const grew=boonK&&l.length>boonE.children.length;boonK=k;boonE.innerHTML="";cls(boonE,"many",l.length>18);
  const px=Math.round((l.length>18?1.8:2.3)*U*DPR());l.forEach((b,i)=>{const e=el("bn",boonE),c=el("",e,undefined,"canvas");c.width=c.height=px;c.getContext("2d").drawImage(tile(itemIcon(b),px,RARE[rar(b)]),0,0);if(b.level>1)el("stk",e,b.level);if(grew&&i===l.length-1)e.classList.add("pop");e._b=b});hot=null;
}
const foeIcon=e=>e.icon||{glyph:e.glyph||(e.boss?"crown":e.elite?"skull":"mask"),school:e.school||["rime","ember","radiant"][NB.run.state?NB.run.state.region:0]};
let tgK="";
function updTarget(dt){
  const h=NB.hero;hoverC-=dt;if(hoverC<=0&&!NB.game.paused){hoverC=.1;try{const t=C.aim(h).target;hoverT=t&&t.team==="foe"?t:null}catch(x){hoverT=null}}
  let t=NB.target&&NB.target.alive?NB.target:hoverT&&hoverT.alive?hoverT:null;if(t&&t.boss)t=null;if(t)stick=.9;else{stick-=dt;if(stick>0&&curT&&!curT.gone)t=curT}
  cls(tgt,"on",!!t);cls(tgt,"side",!!curB);cls(tgt,"locked",!!t&&NB.lock===t);cls(bos,"locked",!!curB&&NB.lock===curB);
  if(t){if(t!==curT){curT=t;tgC.stop();tgB.snap(cl(t.hp/t.maxHp,0,1));const k=iconKey(foeIcon(t))+U+!!t.elite;if(k!==tgK){tgK=k;const p=Math.round(3*U*DPR());tgI.width=tgI.height=p;tgI.getContext("2d").drawImage(tile(foeIcon(t),p,t.elite?"oathbound":"iron"),0,0)}txt(tgN,t.name||"Foe");txt(tgR,t.elite?"Elite":"");cls(tgt,"elite",!!t.elite);tgB.paint()}
    tgB.set(t.hp/t.maxHp);txt(tgB.L,NB.n(Math.max(0,t.hp))+" / "+NB.n(t.maxHp));txt(tgB.R,Math.max(0,Math.ceil(t.hp/t.maxHp*100))+"%");tgS.update(t.statuses);tgC.update(t.alive?t.cast:null,dt,"cloud")}
  else if(curT){curT=null;tgS.update([]);tgC.update(null,1)}
  tgB.tick(dt);
}
function updBoss(dt){
  let b=null;for(const e of NB.ents)if(e.boss&&e.team==="foe"&&(e.alive||e.deadT<2)){b=e;break}
  if(b!==curB){curB=b;cls(bos,"on",!!b);if(b){txt(boN,b.name||"");txt(boT,b.title||"");boB.snap(1);let ph=(b.phases||(b.def&&b.def.phases)||[]);ph=(Array.isArray(ph)?ph:[]).map(x=>typeof x==="number"?x:x&&(x.at||x.hp)).filter(x=>x>0&&x<1);if(!ph.length)ph=[.67,.34];boX.innerHTML=ph.map(p=>'<i style="left:'+p*100+'%"></i>').join("");requestAnimationFrame(()=>boB.paint())}else{boS.update([]);boC.update(null,1)}}
  if(!b)return;boB.set(b.hp/b.maxHp,0);boB.tick(dt);txt(boB.L,NB.n(Math.max(0,b.hp))+" / "+NB.n(b.maxHp));txt(boB.R,Math.max(0,Math.ceil(b.hp/b.maxHp*100))+"%");boS.update(b.statuses);boC.update(b.alive?b.cast:null,dt,"cloud");
  for(const i of boX.children)cls(i,"past",b.hp/b.maxHp<parseFloat(i.style.left)/100);
}

/* ================================================================ tooltips */
const abLine=(a,h)=>{const l=[],num=f=>{try{return Math.round((typeof f==="function"?f(h||{mods:C.baseMods(),vars:{},res:0},a):f||0)*10)/10}catch(x){return 0}},c=num(a.cost),cd=num(a.cd);
  l.push(a.cast?"Cast "+a.cast+" s":a.channel?"Channel "+a.channel.dur+" s":"Instant");if(a.range)l.push("Range "+a.range);const r=(h?h.def:selDef||{}).resource||{name:""};
  const top=[];if(a.ult)top.push("Needs a full gourd");else if(c)top.push(c+" "+r.name);else if(a.gain&&typeof a.gain==="number")top.push("Builds "+a.gain+" "+r.name);if(cd)top.push(cd+" s cooldown"+(a.charges>1?", "+a.charges+" charges":""));return[top,l]};
let selDef=null;
function tipAbility(a,h,i){const[t,l]=abLine(a,h);return{rim:"bronze",html:'<div class="th">'+tileImg(a.icon,"bronze")+"<div><h4>"+esc(a.name)+'</h4><div class="t2"><span style="color:'+schoolC(a.school)+'">'+esc((NB.SCHOOLS[a.school]||{name:""}).name)+"</span><span>"+esc(i===0?"Left mouse":i===1?"Right mouse":"Key "+NB.KEYLABEL[i])+'</span></div></div></div><div class="t3">'+t.concat(l).map(x=>"<span>"+esc(x)+"</span>").join("")+"</div><p>"+rich(a.desc||"")+"</p>"}}
function tipItem(b){const r=rar(b),R=NB.RARITY[r];return{rim:RARE[r],html:'<div class="th">'+tileImg(itemIcon(b),RARE[r])+'<div><h4 style="color:'+R.c+'">'+esc(itemName(b))+(b.level>1?" "+b.level:"")+'</h4><div class="t2"><span style="color:'+R.c+'">'+R.name+"</span><span>"+esc(b.gearItem?b.tag||"Gear":b.def&&b.def.patron&&NB.run.patrons&&NB.run.patrons[b.def.patron]?NB.run.patrons[b.def.patron].name:b.tag||"Blessing")+"</span></div></div></div><p>"+rich(b.desc||"")+"</p>"+(b.flavor||b.flavour||b.quote?'<p class="fl">'+esc(b.flavor||b.flavour||b.quote)+"</p>":"")}}
function tipStatus(s){const d=s.def,m=d.mods||{},L=[];const pc=(k,n)=>{if(m[k]!==undefined)L.push(n+" "+(m[k]>=1?"+":"")+Math.round((m[k]-1)*100)+"%")};pc("speed","Move speed");pc("dealt","Damage dealt");pc("taken","Damage taken");pc("haste","Attack speed");if(d.dot)L.push(NB.n(d.dot*s.stacks*s.power)+" damage every "+d.every+" s");if(d.hot)L.push(NB.n(d.hot*s.stacks*s.power)+" healing every "+d.every+" s");if(d.stun)L.push("Cannot act");if(d.root)L.push("Cannot move");if(d.silence)L.push("Cannot cast");if(d.veil)L.push("Foes cannot see you");
  return{rim:d.harmful?"wax":"bronze",html:'<div class="th">'+tileImg({glyph:d.glyph,school:d.school},d.harmful?"wax":"bronze")+"<div><h4>"+esc(d.name)+(s.stacks>1?" x"+s.stacks:"")+'</h4><div class="t2"><span style="color:'+schoolC(d.school)+'">'+(d.harmful?"Affliction":"Blessing")+"</span><span>"+(d.lasting?"Lasting":secs(s.t)+" s left")+"</span></div></div></div><p>"+rich(d.desc||L.join("\n")||(d.harmful?"It hurts to have.":"It helps."))+"</p>"}}
const tipText=(t,p)=>({rim:"bronze",html:"<h4>"+esc(t)+"</h4><p>"+rich(p)+"</p>"});
let tipOn=null;
function showTip(d,r){
  if(!d)return hideTip();if(tipOn===d.html)return;tipOn=d.html;tipE.innerHTML="";const b=el("tb",tipE,d.html);tipE.classList.add("on");skins.delete(tipE);tipE.style.left=tipE.style.top="0px";
  const w=tipE.offsetWidth,h=tipE.offsetHeight,W=innerWidth,H=innerHeight,m=.6*U;let x=r.left+r.width/2-w/2,y=r.top-h-m;if(r.side==="left"||y<m){if(r.top<H*.4&&r.side!=="left"){y=r.bottom+m}else{y=r.top+r.height/2-h/2;x=r.left-w-m;if(x<m)x=r.right+m}}
  tipE.style.left=Math.round(cl(x,m,W-w-m))+"px";tipE.style.top=Math.round(cl(y,m,H-h-m))+"px";skin(tipE,{rim:d.rim,n:8,t:3.2,studs:0,tone:"#241a1c",line:0,seed:7});
}
function hideTip(){if(tipOn){tipOn=null;tipE.classList.remove("on")}}
/* the HUD never takes the mouse: hovering is found by comparing positions */
let hot=null,hotAt=0,hovE=null,hovT=0;
const hotList=()=>{const L=[],add=(e,f)=>{const r=e.getBoundingClientRect();if(r.width)L.push([r,f,e])};slots.forEach((s,i)=>add(s.e,()=>NB.hero&&NB.hero.abs[i]&&tipAbility(NB.hero.abs[i],NB.hero,i)));add(bellE,()=>NB.hero&&NB.hero.abs[5]&&tipAbility(NB.hero.abs[5],NB.hero,5));add(dashE,()=>tipText("Dash","Slip through danger. Nothing can touch you while you dash.\nReturns after "+((NB.hero.def.dash&&NB.hero.def.dash.cd)||1.1)+" s."));add(pic,()=>{const p=NB.hero&&NB.hero.def.passive;return p&&tipText(p.name,p.desc)});
  add(rsB.e,()=>{const r=NB.hero&&NB.hero.def.resource;return r&&tipText(r.name,r.desc||"Fuels your abilities.")});for(const b of boonE.children)add(b,()=>tipItem(b._b));for(const w of[buffs,debs,tgS,boS])for(const c of w.chips)if(c.on)add(c.e,()=>c.s&&tipStatus(c.s));return L};
function hudHover(dt){
  hotAt-=dt;if(!hot||hotAt<=0){hot=hotList();hotAt=.4}const x=NB.input.mx,y=NB.input.my;let f=null;for(const q of hot){const r=q[0];if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){f=q;break}}
  if(!f){if(hovE){hovE=null;hideTip()}return}if(hovE!==f[2]){hovE=f[2];hovT=.22;hideTip()}if(hovT>0){hovT-=dt;if(hovT<=0){let r=f[0];if(con.contains(f[2])){const q=con.getBoundingClientRect();r={left:r.left,right:r.right,width:r.width,height:r.height,top:q.top,bottom:q.bottom}}showTip(f[1](),r)}}
}

/* ================================================================ HUD update, once per drawn frame */
let hudOn=false,curH=null,warnT=0,lowOn=false,resName="";
const hudNew=h=>{curH=h;wave=null;regK=boonK="";curT=null;stick=0;bellK=dashK="";bellW=false;beatV=-1;swL=9;swOn=0;for(const s of slots){s.k="";s.was=true;s.flash=0}rsB.color(h.def.resource.color||"#7fd6c2");resName=h.def.resource.name||"";hpB.snap(1);const p=Math.round(6.12*U*DPR());pic.width=pic.height=p;const g=pic.getContext("2d");g.clip(circ(p/2,p/2,p/2));g.drawImage(portrait(h.cls),-p*.06,-p*.03,p*1.12,p*1.12);const q=g.createRadialGradient(p*.45,p*.4,p*.3,p/2,p/2,p*.52);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,"rgba(6,2,6,.75)");g.fillStyle=q;g.fillRect(0,0,p,p);bars.forEach(b=>b.paint())};
function hudUpdate(dt){
  const h=NB.hero;if(!hudOn||!h)return;if(h!==curH)hudNew(h);
  hpB.set(h.hp/h.maxHp,h.shield/h.maxHp);hpB.tick(dt);rsB.set(h.res/h.resMax);rsB.tick(9);
  txt(hpB.L,h.name);txt(hpB.R,NB.n(Math.max(0,h.hp))+" / "+NB.n(h.maxHp)+(h.shield>0?"  +"+NB.n(h.shield):""));txt(rsB.L,resName);txt(rsB.R,Math.floor(h.res)+" / "+Math.round(h.resMax));
  for(const s of slots){const a=h.abs[s.i];if(a)drawSlot(s,a,h,dt)}drawDash(h);drawBell(h);drawBeat(h,dt);
  const full=h.toll>=100;if(full!==bellW){bellW=full;cls(bellE,"full",full);if(full)sfx("tollFull")}cls(bellE,"press",NB.input.pressed[5]>.12);
  let a=0,b=0;const B=hudUpdate.b||(hudUpdate.b=[]),D=hudUpdate.d||(hudUpdate.d=[]);B.length=D.length=0;for(const s of h.statuses)(s.def.harmful?D:B).push(s);buffs.update(B);debs.update(D);
  heroCast.update(h.cast,dt);updBoss(dt);updTarget(dt);drawRegion();drawBoons();
  const s=NB.run.state;if(s){goldV=Math.abs(s.gold-goldV)<1?s.gold:lerp(goldV,s.gold,Math.min(1,dt*9));const q=Math.round(goldV);if(q!==goldS){if(q>goldS&&goldS>=0){gold.classList.remove("bump");void gold.offsetWidth;gold.classList.add("bump")}goldS=q;goldT.textContent=q}}
  const low=h.alive&&h.hp/h.maxHp<.3;if(low!==lowOn){lowOn=low;cls(vig,"low",low);cls(hpB.e,"low",low);if(low)sfx("heart")}
  if(warnT>0){warnT-=dt;if(warnT<=0)cls(warnE,"on",false)}
  const G=NB.game,p=G.state==="clear"?(G.getOrb&&G.getOrb()?"Step into the light":G.doors&&G.doors.length?"Walk through a door":""):"";if(p!==promptE._p){promptE._p=p;if(p)promptE.textContent=p;cls(promptE,"on",!!p)}
  if(!G.paused)hudHover(dt);else if(hovE){hovE=null;hideTip()}
}
function toast(html,rim){const e=el("toast",toastE,html);skin(e,{rim,n:8,t:3.2,studs:0,alpha:.95});requestAnimationFrame(()=>e.classList.add("on"));setTimeout(()=>e.classList.remove("on"),3400);setTimeout(()=>{unskin(e);e.remove()},3900);while(toastE.children.length>3){unskin(toastE.firstChild);toastE.firstChild.remove()}}
/* the core also reports a released or cancelled hero skill as an interrupt: only a stun or fear counts as one */
const heroForced=()=>!!NB.hero&&NB.hero.statuses.some(s=>s.def.stun||s.def.fear);
NB.on("warn",t=>{if(!hudOn)return;txt(warnE,String(t));warnE.classList.remove("on");void warnE.offsetWidth;warnE.classList.add("on");warnE._con=true;warnT=1.1});
NB.on("wave",w=>{wave=w});for(const k of["roomStart","roomClear"])NB.on(k,()=>{wave=null;regK=""});
NB.on("rewarded",e=>{const c=e&&e.choice;if(c&&hudOn)toast(tileImg(itemIcon(c),RARE[rar(c)])+'<div><small>Gained</small><b style="color:'+NB.RARITY[rar(c)].c+'">'+esc(itemName(c))+"</b></div>",RARE[rar(c)])});
NB.on("interrupt",e=>{if(e.ent===NB.hero){if(heroForced())heroCast.broken();else heroCast.stop()}else if(e.ent===curT)tgC.broken();else if(e.ent===curB)boC.broken()});
NB.on("damage",e=>{if(e.tgt===NB.hero&&hudOn&&e.dealt>0){pic.classList.remove("hurt");void pic.offsetWidth;pic.classList.add("hurt")}});
/* something for the pot: equal finds are counted on one slip */
const finds={};
NB.on("ingredient",e=>{if(!e||!hudOn)return;const n=e.n||1;let f=finds[e.id];if(f&&f.e.isConnected&&f.till>NB.time+.3){f.n+=n;f.b.textContent="+"+f.n;f.e.classList.remove("bumpy");void f.e.offsetWidth;f.e.classList.add("bumpy");return}
  const t=el("find",findE,tileImg(e.icon||{glyph:"bowl",school:"verdant"},"fine")+"<b>+"+n+"</b><span>"+esc(e.name||"Something edible")+"</span>");finds[e.id]={e:t,b:t.children[1],n,till:NB.time+2.6};requestAnimationFrame(()=>t.classList.add("on"));setTimeout(()=>t.classList.remove("on"),2900);setTimeout(()=>t.remove(),3300);while(findE.children.length>4)findE.firstChild.remove()});
/* the edge of the view lights up when a blow strikes true */
NB.on("proc",e=>{if(!hudOn)return;edgE.style.setProperty("--c",schoolC(e.a.school));edgE.className="edg";void edgE.offsetWidth;edgE.className="edg on"});
NB.on("procUsed",e=>{if(!hudOn)return;edgE.style.setProperty("--c",schoolC(e.a.school));edgE.className="edg";void edgE.offsetWidth;edgE.className="edg use";const q=slots[e.a.slot];if(q){q.e.classList.remove("spent");void q.e.offsetWidth;q.e.classList.add("spent")}});
/* ================================================================ overlay canvas: combat numbers, foe bars, edge hints */
let OW=1,OH=1,OD=1;const sprites=new Map(),digits=new Map();
/* words drawn before the font is ready are thrown away and set again */
if(document.fonts)Promise.all(["","bold ","italic ","italic bold "].map(s=>document.fonts.load(s+'20px "Trial Serif"'))).then(()=>sprites.clear(),()=>{});
/* numerals: outlines of Trial Serif bold (lib/font-LICENSE.txt), in a box 100 high */
const NUM={"0":[76.7,"M38.3 8.3Q27 8.5 24.9 18.1Q22.8 27.7 22.8 34.6V69.3Q22.8 76.2 25.1 85.8Q27.4 95.5 38.3 95.5Q45.7 95.5 49.7 87.9Q53.7 80.4 53.7 69.3V34.6Q53.7 23.4 50 15.5Q46.5 8.3 38.4 8.3ZM38.3 0.6Q54 0.6 62.3 10.3Q70.6 19.9 70.6 33V70.8Q70.6 84 61.1 93.6Q51.6 103.1 38.3 103.1Q21.5 103.1 13.7 93.5Q5.9 84 5.9 70.8V33Q5.9 19.8 14.4 10.2Q22.9 0.6 38.3 0.6Z"],"1":[69.7,"M24.4 101.4Q21.3 101.4 21.3 98.6Q21.3 96 24.6 94.8Q28 93.6 28 90.1V16.6H14.2V12Q14.2 9 18.6 7.4Q23.1 5.7 29.2 4Q32.8 3.1 36 2.2Q39.3 1.3 43.7 0V90.1Q43.7 93.6 47.1 94.8Q50.5 96 50.5 98.6Q50.5 101.4 47.3 101.4Z"],"2":[76.7,"M10.2 101.4V94.4Q10.2 88.3 13.9 83.7Q17.4 79.3 25.1 71.1Q29.5 66.8 33.9 61.9Q38.3 57.1 42.3 52.3Q47.9 45.6 50.5 38.7Q52.4 33.9 52.4 29.9Q52.4 26.2 50.8 23.2Q47.5 17 41.3 14.6Q37.8 13.2 33.9 13.2Q30.9 13.2 27.7 14Q20.3 15.9 15.5 22.9Q13.7 25.6 12.9 30.1L9.5 17.8Q10.2 15.9 11.1 14.3Q14.1 9.4 19.4 5.6Q24.7 1.8 32.3 0.6Q35.3 0.2 38.2 0.2Q47.7 0.2 56.4 5.1Q67.7 11.5 67.9 26.1V26.4Q67.9 36 62.9 44.5Q57.8 53 50.9 60.6Q44 68.2 37 75.1Q30 82 27.5 86.4H49.8Q58.2 86.4 68.2 82.8V97.8Q63.3 100.9 58.5 101.1Q53.8 101.4 49.8 101.4Z"],"3":[76.7,"M50.3 96.7Q43 101.9 31.1 103.3Q29.4 103.5 27.7 103.5Q18.2 103.5 10.8 97.7L10.4 77.8Q17.3 91.3 26.4 93.7Q29.9 94.6 33 94.6Q38 94.6 42.2 92.3Q48.7 88.9 51 82.5Q52.3 78.9 52.3 75.3Q52.3 72.3 51.4 69.4Q49.4 62.9 43 58.2Q36.6 53.4 24 53.2L23.8 48.9Q29.5 47.1 35.2 44.6Q40.9 42 43.9 36.9Q46.3 32.8 46.3 28.6Q46.3 27.4 46.1 26.1Q45.2 20.9 41.8 17.4Q37.9 13.3 31.8 12.7H30.6Q24.3 12.7 20 17.5Q16.5 21.3 15.1 25.4L12.5 12.7Q18.8 5.7 25.2 3.2Q31.6 0.6 37.7 0.6Q54.6 0.8 60 14.1Q61.5 17.8 61.5 21.6Q61.5 30.7 52.1 39.7Q49.7 42 49.2 42.3Q57.4 46.3 62.1 54.4Q66 61.4 66 68.8Q66 70.2 65.9 71.1Q64.7 86.1 50.3 96.7Z"],"4":[76.7,"M43.3 73.3H3.9V63.8L44 3.5H59V61H72.6V73.3H59V90.1Q59 93.4 63.8 94.7Q68.6 95.9 68.6 98.6Q68.6 101.4 65.4 101.4H36.8Q33.6 101.4 33.6 98.6Q33.6 95.9 38.4 94.7Q43.3 93.4 43.3 90.1ZM43.3 61V21.3L17.1 61Z"],"5":[76.7,"M17.8 18.1V45.7Q17.8 45.7 20.7 44Q23.6 42.3 27 41Q33.7 38.3 41.3 38.3Q42.4 38.3 43.6 38.4Q54.6 39.2 62.5 48.9Q70 58.5 70 70.4V70.8Q69.8 83.1 59.7 93.2Q49.8 103 34.9 103H34.3Q25.2 102.8 20.2 101.4Q15.2 100 10.1 97.8Q6.2 96.2 6 93Q5.9 91.4 5.9 90Q5.9 85.2 7.7 83.4Q9.5 81.7 11 81.7Q12.1 81.7 12.8 82.4Q15.6 85.7 20.3 89.6Q24.3 93.1 31.7 93.1H32.3Q38.5 93.1 43.8 89.2Q49 85.4 51.6 79.3Q53.3 75.1 53.3 70.4Q53.3 67.2 52.5 63.6Q50.6 55.3 43.5 51.3Q38.3 48.5 34 48.5Q32.1 48.5 30.3 49Q24.2 50.9 20.2 54.4Q17.8 56.4 15.8 56.7Q14.6 57.1 13.2 57.1Q12.6 57.1 12.2 57Q11.2 57 9.5 56.9Q7.7 56.7 7.7 53.4V8Q7.7 5.1 8.4 4.3Q9.1 3.5 12.6 3.5H46.1Q49.9 3.5 54.5 3.7Q59.1 4 64 7V21.6Q54.5 18.1 46.1 18.1Z"],"6":[76.7,"M37.4 39.9Q30 40.3 24.4 48.7Q18.7 57.1 18.7 68.9Q18.7 80.7 24.5 88.6Q29.7 95.7 36.7 95.7H37.4Q44.8 95.3 50.4 86.9Q56 78.5 56 66.7Q56 55 50.2 47Q45.1 39.9 38.1 39.9ZM25.4 34.1Q27.5 32.8 36.6 32.8Q38.9 32.8 41.3 33.1Q53.2 34.4 61 41.5Q72.5 52.3 72.6 67.8Q72.6 82.3 62.4 92.8Q52.4 103.2 38.5 103.2H37.6Q22.6 102.8 13.1 92.5Q4 82.6 4 68.4V67.8Q4.2 45.8 13.7 30.1Q23.3 14.5 40.3 2.8L42.4 1.4Q44.5 0.3 47.2 0.3H47.4Q49.7 0.3 51.8 0.3Q56.4 0.3 56.4 2.4Q56.4 3.5 54.7 4.4Q43.6 12.2 36.3 19.7Q29 27.2 25.4 34.1Z"],"7":[76.7,"M28.2 90.1Q25.9 94.8 24.2 101.4L9.7 101.3Q9.5 99.2 9.5 98.3Q9.5 94.6 10.9 91.2Q12.8 87.2 14.5 83.8Q23.1 67.7 34.5 48.3Q45.9 28.9 52.3 18.1H28Q19.5 18.1 10.1 21.6V7Q14.9 4 19.5 3.7Q24.1 3.5 28 3.5H61.5Q64.8 3.5 65.6 4.3Q66.3 5 66.3 8Q66.2 13 64.1 17.3Q55.1 35.5 46.2 53.7Q37.2 71.9 28.2 90.1Z"],"8":[76.7,"M38.9 50.2Q31.1 50.2 25.6 55.2Q20.1 60.3 20.1 72.5Q20.1 84.9 25 90Q29.8 95 38.9 95Q47.9 95 52.7 90.1Q57.5 85.3 57.5 72.5Q57.5 59.9 52 55Q46.6 50.2 38.9 50.2ZM41.1 0.5Q56.2 0.7 63.4 7.9Q70.3 14.8 70.3 25.4V26.3Q69.9 43.3 56.7 46.1Q60.9 47.2 67.2 54.2Q73.4 61.1 73.9 72.7V73.9Q73.9 88.1 64 95.2Q53.9 102.6 37.7 102.7H37.1Q21.4 102.7 12.1 95Q2.6 87.2 2.6 72.8Q2.6 61.5 9.2 54.4Q15.8 47.2 20.8 46Q7.9 42.9 7.9 25.3V25Q7.9 12.8 17.2 6.5Q26 0.5 40.1 0.5ZM39.2 7.7Q31.2 7.7 27.7 12.7Q24.1 17.8 24.1 25.2Q24.1 32.8 27.1 37.8Q30.2 42.7 39.2 42.7Q48.2 42.7 51.3 37.8Q54.4 32.8 54.4 25.2Q54.4 17.8 50.8 12.7Q47.2 7.7 39.2 7.7Z"],"9":[76.7,"M39.1 63.6Q46.6 63.2 52.2 54.8Q57.8 46.4 57.8 34.6Q57.7 22.9 51.9 15Q46.8 7.9 39.9 7.9H39.2Q31.6 8.2 26.1 16.5Q20.5 24.9 20.5 36.5V36.8Q20.5 48.6 26.3 56.4Q31.3 63.6 38.3 63.6ZM51.1 69.5Q49 70.7 39.9 70.7Q37.6 70.7 35.2 70.5Q23.2 69.1 15.5 62Q4 51.3 4 35.7V35.3Q4 21.1 14 10.7Q24 0.3 38 0.3H39Q53.9 0.7 63.4 11Q72.6 21 72.6 35.3V35.7Q72.3 57.8 62.8 73.4Q53.2 89.1 36.2 100.7Q35.6 101.1 35.2 101.4Q34.7 101.7 34.1 102.1Q32 103.2 29.3 103.2Q28.4 103.2 28.3 103.1H24.7Q20 103.1 20 101.1Q20 100 21.8 99.1Q32.9 91.4 40.2 83.8Q47.5 76.3 51.1 69.5Z"],",":[33.4,"M17.5 82.6Q26.9 82.6 26.9 90V95.7Q26.9 97.4 26.2 99.4Q25.5 101.5 25.1 102.9Q22.1 111.1 13.9 116.7Q10.7 118.7 8.6 118.7Q6.7 118.7 5.6 117.6Q4.7 116.7 4.7 115.6Q4.7 114.6 5.6 113.4Q6.8 112.1 8.8 111Q14.7 107.4 15.5 103.1H17.5Q8.1 103.1 8.1 95.7V90Q8.1 82.6 17.5 82.6Z"],"+":[71.4,"M13.9 50.9H31.6V32.9Q31.6 28.9 35.3 28.9H38.9Q42.5 28.9 42.5 32.9V50.9H60.2Q64.5 50.9 64.5 54.1V57.8Q64.5 61 60.2 61H42.5V79.1Q42.5 83.1 38.9 83.1H35.3Q31.6 83.1 31.6 79.1V61H13.9Q9.6 61 9.6 57.8V54.1Q9.6 50.9 13.9 50.9Z"],"x":[76.5,"M9.9 92.5 29.3 68.8 11.3 42.6Q10.4 41.3 8.2 40.2Q6.9 39.5 5.6 39Q4.3 38.5 3.4 38Q1.1 36.7 1.1 35.6Q1.1 33.9 3.9 33.9H26.3Q28.4 33.9 29.6 35.5Q30 36.2 30 36.9Q30 38 28.6 38.7Q28.3 39 28.3 39.5Q28.3 40.2 28.9 41L39.4 56.4L49.7 43.8Q56.1 36 58 34.4Q59.1 33.3 61 33.3Q63.1 33.3 66.3 34.9L70.7 37.3Q72.1 38.1 72.1 39.4Q72.1 40.1 71.8 40.7L67.5 49.5Q63.1 47.2 61 46.2Q60.8 46.1 60.8 46.1Q60.1 46.1 58.6 47.9L45 64.5L64.4 92.6Q65.4 94.2 67.8 95.2Q68.9 95.7 69.9 96.2Q71 96.7 72.2 97.2Q74.6 98.6 74.6 99.7Q74.6 101.4 71.8 101.4H49.3Q47.3 101.4 46.1 99.7Q45.6 99 45.6 98.5Q45.6 97.4 47 96.5Q47.3 96.3 47.4 95.7V95.7Q47.4 95.1 46.8 94.1L34.9 76.9L20.9 93.9Q19.9 95.4 19.9 96.2V96.4Q19.9 96.9 20.1 97.3Q20.3 97.8 20.3 98.2Q20.3 99 19.7 99.7Q18.6 101.4 16.9 101.4H2.4Q-0.1 101.4 -0.1 99.7Q-0.1 99 0.5 98.3Q1.7 96.7 4.7 96Q7.7 95.2 9.9 92.5Z"]};
/* one numeral, painted once per size and colour: heavy black edge, clean bright face. style 1 is a critical blow: deeper edge, a lit top and a cast shadow */
function digit(ch,px,fill,st){
  const k=ch+"|"+px+fill+st;let q=digits.get(k);if(q)return q;if(digits.size>900)digits.clear();
  const L=NUM[ch],s=px*OD*.74/100,pd=px*OD*.2,W=Math.ceil(L[0]*s+pd*2),H=Math.ceil(px*OD*.74+pd*2+px*OD*.12),c=cv(W,H),g=c.getContext("2d"),p=new Path2D();p.addPath(new Path2D(L[1]),new DOMMatrix([s,0,0,s,pd,pd]));
  g.lineJoin="round";g.strokeStyle=g.fillStyle="rgba(8,3,4,.98)";g.lineWidth=Math.max(2.6,px*OD*(st?.145:.15));if(st){g.save();g.translate(px*OD*.03,px*OD*.055);g.stroke(p);g.restore()}g.stroke(p);
  const G=g.createLinearGradient(0,pd,0,pd+px*OD*.74);if(st){G.addColorStop(0,css(lite(fill,.8)));G.addColorStop(.42,css(lite(fill,.12)));G.addColorStop(1,css(mix(fill,"#ff7a1c",.3)))}else{G.addColorStop(0,css(lite(fill,.45)));G.addColorStop(.5,css(fill));G.addColorStop(1,css(dark(fill,.12)))}
  g.fillStyle=G;g.strokeStyle=G;g.lineWidth=px*OD*.022;g.fill(p);g.stroke(p);
  q={c,w:L[0]*s,pd,H};digits.set(k,q);return q;
}
/* a number is a row of ready numerals on one small canvas */
function number(s,px,fill,st=0){
  px=Math.max(8,Math.round(px));const k="#"+s+"|"+px+fill+st;let q=sprites.get(k);if(q){sprites.delete(k);sprites.set(k,q);return q}
  if(sprites.size>300)sprites.delete(sprites.keys().next().value);
  const D=[...s].map(ch=>ch==="-"?null:digit(ch,px,fill,st)).filter(Boolean),gap=px*OD*.045,pd=D[0].pd;let w=pd*2-gap;for(const d of D)w+=d.w+gap;const c=cv(w,D[0].H),g=c.getContext("2d");let x=0;for(const d of D){g.drawImage(d.c,Math.round(x),0);x+=d.w+gap}
  q={c,w:c.width/OD,h:c.height/OD,tw:(w-pd*2)/OD,th:px*.74};sprites.set(k,q);return q;
}
/* words are set in the serif */
function sprite(s,px,fill,it){
  px=Math.max(7,Math.round(px));const k=s+"|"+px+fill+(it||"");let q=sprites.get(k);if(q){sprites.delete(k);sprites.set(k,q);return q}
  if(sprites.size>300)sprites.delete(sprites.keys().next().value);
  const f=(it?"italic ":"")+"bold "+px*OD+"px "+SERIF,c=cv(1),g=c.getContext("2d");g.font=f;const w=g.measureText(s).width,p=px*OD*.28;c.width=Math.ceil(w+p*2);c.height=Math.ceil(px*OD*1.34);
  g.font=f;g.textBaseline="middle";g.lineJoin="round";const y=c.height*.53;g.strokeStyle="rgba(14,5,7,.96)";g.lineWidth=Math.max(2,px*OD*.2);g.strokeText(s,p,y);const L=g.createLinearGradient(0,c.height*.18,0,c.height*.82);L.addColorStop(0,css(lite(fill,.8)));L.addColorStop(.4,css(lite(fill,.25)));L.addColorStop(1,css(fill));g.fillStyle=L;g.fillText(s,p,y);
  q={c,w:c.width/OD,h:c.height/OD,tw:w/OD,th:px*.8};sprites.set(k,q);return q;
}
const stamp=(q,x,y,k=1)=>og.drawImage(q.c,x-q.w*k/2,y-q.h*k/2,q.w*k,q.h*k);
/* the stroke of wet ink a critical blow lands on */
const slashes={};
function slashArt(col){if(slashes[col])return slashes[col];const c=cv(360,120),g=c.getContext("2d"),r=NB.rng(21),t=[[6,78,6],[60,70,46],[170,60,64],[280,46,44],[352,30,4]];g.fillStyle="rgba(18,5,7,.8)";g.fill(strokeP(t.map(q=>[q[0],q[1],q[2]*1.12])));g.save();g.clip(strokeP(t));for(let i=0;i<46;i++){const y=26+r()*76,x=r()*200-20;brush(g,r,x,y+16-x*.08,x+110+r()*120,y+2-x*.1,3+r()*9,r()<.6?mix(col,"#c0281e",.5):dark(col,.55),.42)}g.restore();g.globalCompositeOperation="destination-out";g.lineCap="round";for(let i=0;i<34;i++){const x=150+r()*210,y=20+r()*76;g.strokeStyle="rgba(0,0,0,"+(.3+r()*.6)+")";g.lineWidth=.8+r()*2.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+40+r()*90,y-6-r()*10);g.stroke()}return slashes[col]=c}

const texts=[];let lane=0,streak_=0,blowT=-9,blowA=null,blowHit=false;
const T_PX={hit:31,skill:40,crit:78,dot:25,sum:33,boon:23,heal:29,taken:33,word:18},T_LIFE={hit:1.15,skill:1.35,crit:1.75,dot:1.15,sum:1.2,boon:.95,heal:1.25,taken:1.1,word:1.15};
/* lanes: numbers of one foe share columns. c: over the head, b: beside it, l: the running totals on the left */
const LANE={hit:"c",skill:"c",crit:"k",boon:"b",heal:"h",taken:"t",dot:"l",sum:"l",word:"w"};
function say(kind,e,o){
  const u=U/16;if(texts.length>46){const i=texts.findIndex(t=>t.kind==="boon"||t.kind==="hit");texts.splice(i<0?0:i,1)}
  const n=(e._ln=(e._ln||0)+1),t=Object.assign({kind,e,x:e.x,y:(e.y||0)+(e.h||1.8),z:e.z,t:0,life:T_LIFE[kind],col:"#fff1d2",big:1,ox:0,oy:0,tx:0,vy:0,ln:LANE[kind],n},o);
  t.q=t.word?sprite(t.word,T_PX[kind]*t.big*u,t.col):number(t.s,T_PX[kind]*t.big*u,t.col,kind==="crit"?1:0);
  const hot=texts.find(p=>p.e===e&&p.kind==="crit"&&p.t<.9);
  if(kind==="hit"||kind==="skill"){t.side=hot?(awaySide()||hot.sd||(hot.sd=-(hot.rs||1))):0;t.tx=t.side?t.side*(hot.q.tw*.5+t.q.tw*.5+10*u):t.many?(n%2?1:-1)*(t.q.tw*.5+3*u):((n%3)-1)*7*u;t.ox=t.side?t.tx*.6:t.tx;t.oy=-4*u;t.vy=-(kind==="skill"?170:190)*u}
  else if(kind==="crit"){t.rs=n%2?1:-1;t.oy=-46*u;t.vy=-9*u;t.rot=t.rs*-.06;/* a crit shoulders the smaller numbers aside */for(const p of texts)if(p.e===e&&p.ln==="c"&&p.t<.7){const s=awaySide()||p.side||(p.n%2?1:-1);p.side=s;p.tx=s*(t.q.tw*.5+p.q.tw*.5+8*u)}}
  else if(kind==="boon"){t.ox=t.tx=(30+(n%2)*12)*u;t.oy=8*u;t.vy=-90*u}
  else if(kind==="heal"){t.ox=t.tx=38*u;t.oy=10*u;t.vy=-70*u}
  else if(kind==="taken"){t.ox=t.tx=-(34+(lane++%2)*20)*u;t.oy=14*u;t.vy=62*u}
  else if(kind==="word"){t.oy=e===NB.hero?-20*u:(e.h||1.8)*26*u+16*u;t.vy=e===NB.hero?-34*u:12*u}
  /* never under the frames at the top of the view */
  t.lim=topLim(t);if(kind!=="taken"&&t.oy<t.lim)t.oy=t.lim;
  texts.push(t);return t;
}
/* crits have a budget. One full-size crit for each foe, three on the whole screen; more on the same foe within a short
   moment run together into one total that punches again each time it grows. A lone crit keeps all its weight. */
const MERGE=.4,FULL=3,WMAX=238;
const critPx=(s,big)=>{const u=U/16,w=number(s,T_PX.crit*u,"#ffcf4a",1).tw;return Math.min(big,WMAX*u/Math.max(1,w))};
/* the same skill gets a longer moment than two different ones */
const critOf=(e,minor,key)=>texts.find(p=>p.e===e&&p.kind==="crit"&&p.minor===minor&&NB.time-p.last<(key&&p.tk===key?.8:MERGE));
function critGrow(t,amt,isCrit){
  const heavy=isCrit&&amt>t.sum*.6;t.sum+=amt;t.cnt++;t.last=NB.time;const u=U/16,big=Math.max(t.big0,Math.min(1.2,t.big0*(1+t.cnt*.012)));t.q=number(NB.n(t.sum),T_PX.crit*critPx(NB.n(t.sum),big)*u,t.col,1);t.t=heavy?.035:Math.max(.27,Math.min(t.t,.3));if(isCrit&&!heavy)t.pop=1;t.x=t.e.x;t.z=t.e.z;t.row=0;t.label=t.cnt+" hits";return t;
}
function crit(e,o){
  const u=U/16;for(const p of texts)if(p.e===e&&p.kind==="crit"&&p.minor===o.minor){p.full=false;p.sct=.6}
  o.big=critPx(o.s,o.big);o.sum=o.amt;o.cnt=o.cn||1;if(o.cnt>1)o.label=o.cnt+" hits";o.last=NB.time;o.big0=o.big;o.sc=o.sct=1;o.full=!o.minor;
  if(o.full){let n=0,low=null;for(const p of texts)if(p.full&&p.t<1.15){n++;if(!low||p.sum<low.sum)low=p}if(n>=FULL){if(o.amt>low.sum*1.3||o.strong){low.full=false;low.sct=.5}else{o.full=false;o.hot=false;o.big*=.5;o.big0=o.big}}}
  const t=say("crit",e,o);
  /* several at once share the space, a lone one has all of it */
  let n=0;for(const p of texts)if(p.full&&p.t<1.3)n++;if(n>1)for(const p of texts)if(p.full)p.sct=n>2?.7:.82;return t;
}
/* crits of neighbouring foes never lie on each other: the older one moves up */
function critRoom(dt){
  const u=U/16;for(const t of texts){const p=anchor(t);t.sx=p.x+t.ox;t.sy=p.y}
  for(let i=texts.length-1;i>0;i--){const a=texts[i];if(a.kind!=="crit")continue;for(let j=i-1;j>=0;j--){const b=texts[j];if(b.kind!=="crit"||b.e===a.e)continue;if(Math.abs(a.sx-b.sx)>(a.q.tw*a.sc+b.q.tw*b.sc)*.5+4*u)continue;const m=need(a,b),ya=a.sy+a.oy,yb=b.sy+b.oy;if(Math.abs(ya-yb)>=m)continue;const q=yb<=ya+m*.4?b:a,o=q===b?ya:yb,w=o-m-q.sy;q.oy+=(w-q.oy)*Math.min(1,dt*22)}}
  /* small numbers of any foe slide out from under a crit, and stand clear of a neighbour's */
  for(let i=0;i<texts.length;i++){const a=texts[i];if(a.kind==="crit"||a.ln!=="c"&&a.ln!=="b")continue;const ya=a.sy+a.oy;
    for(let j=0;j<texts.length;j++){const b=texts[j];if(b===a||b.kind!=="crit"&&(b.e===a.e||j<i||b.ln!=="c"))continue;if(b.kind==="crit"&&b.t>b.life*.8)continue;const w=(a.q.tw+b.q.tw*(b.sc||1))*.5+3*u,dx=a.sx-b.sx,h=(a.q.th+b.q.th*(b.sc||1))*.44;if(Math.abs(dx)>=w||Math.abs(ya-b.sy-b.oy)>=h)continue;const s=dx<0?-1:1,m=(w-Math.abs(dx))*s*Math.min(1,dt*16);a.tx+=m;a.ox+=m;a.sx+=m}}
}
/* damage over time and blows that land many times are counted up in one place beside the foe */
function tally(kind,e,key,amt,col,o={}){
  let t=texts.find(p=>p.e===e&&p.key===key&&p.t<p.life-.2);const u=U/16;
  if(t){t.sum+=amt;t.cnt++;t.t=Math.min(t.t,.16);t.pop=1;t.x=e.x;t.z=e.z;t.big=Math.min(1.3,1+t.cnt*.014);t.q=number(NB.n(t.sum),T_PX[kind]*t.big*u,col,0);if(o.crit)t.hotT=.3;return t}
  return say(kind,e,{key,s:NB.n(amt),sum:amt+(o.from||0),cnt:1+(o.from?1:0),col,icon:o.icon,pop:1});
}
const nums=()=>hudOn&&NB.save.options.numbers!==false;
const DOT={ember:"flame",steel:"drop",venom:"vial",hollow:"skull",rime:"drop",verdant:"leaf",radiant:"sun",spirit:"spiral",glass:"shard",gale:"wave"};
NB.on("damage",e=>{
  if(!hudOn)return;const h=NB.hero,t=e.tgt;
  if(t===h){if(nums()){if(e.dealt>0)say("taken",t,{s:NB.n(e.dealt),col:"#ff5a48",big:e.dealt>h.maxHp*.15?1.4:1});if(e.absorbed>0)say("word",t,{word:"Held "+NB.n(e.absorbed),col:"#a8dfe8",big:.9})}return}
  if(t.team!=="foe"||!e.src||e.src.team!=="hero")return;const c=schoolC(e.school),own=e.src===h&&e.ability&&e.kind!=="dot"&&e.kind!=="boon",basic=!e.ability||e.ability.slot===0;
  /* one swing or cast counts once for the row of crits, however many it hits */
  if(own){if(NB.time-blowT>.14||blowA!==e.ability){if(blowA&&!blowHit)streak_=0;blowA=e.ability;blowHit=false}blowT=NB.time;if(e.crit&&!blowHit){blowHit=true;streak_++}}
  if(!nums())return;
  if(e.kind==="dot"){tally("dot",t,"d"+e.school,e.amount,c,{icon:DOT[e.school]||"drop",crit:e.crit});return}
  const minor=e.kind==="boon"||e.src.minion;
  /* the same skill striking again and again: small blows, one growing sum. Once crits run together, that number carries the sum */
  const key=own?"m"+(e.ability.id||e.ability.slot):"",v=NB.n(e.amount),K=critOf(t,minor,key);let many=false,hits=0;
  if(own){const k=key,m=t._mh||(t._mh={}),w=m[k];
    if(w&&NB.time-w.t<(basic?.24:.62)){w.n++;w.t=NB.time;many=w.n>1;hits=w.n;
      if(K&&K.tk===k&&(K.cnt>1||e.crit)){critGrow(K,e.amount,e.crit);return}
      const T=tally("sum",t,k,e.amount,basic?"#fff1d2":c,{from:w.first});w.first=0;T.label=w.n+" hits";
      if(K&&e.crit){critGrow(K,e.amount,true);K.tk=k;const q=texts.indexOf(T);if(q>=0)texts.splice(q,1);return}
    }else m[k]={t:NB.time,n:1,first:e.amount}}
  if(e.crit){if(K){critGrow(K,e.amount,true);return}
    const row=own&&blowHit&&streak_>1?streak_:0;{const q=texts.findIndex(p=>p.e===t&&p.key===key&&p.ln==="l");let from=0,cn=1;if(q>=0&&key){from=texts[q].sum-e.amount;cn=texts[q].cnt;texts.splice(q,1)}crit(t,{s:NB.n(e.amount+from),amt:e.amount+from,cn,tk:key,minor,col:minor?mix(c,"#fff0c0",.3):e.struckTrue?"#ffb52e":e.school==="steel"||basic?"#ffcf4a":c,big:(minor?.5:basic?.82:1)*(e.amount>=160?1.26:e.amount>=80?1.12:1)*(many?.7:1)*(1+Math.min(.18,row*.03)),row:minor||cn>1?0:row,hot:!minor,strong:e.struckTrue})}}
  else if(hits<4||texts.length<16)say(minor?"boon":basic?"hit":"skill",t,{s:v,col:basic&&!minor?"#fff1d2":c,big:(e.amount>=60?1.2:e.amount>=36&&basic?1.16:1)*(many?.62:1),many});
});
NB.on("roomStart",()=>{streak_=0;texts.length=0});
NB.on("heal",e=>{if(!nums()||e.tgt!==NB.hero||e.quiet||e.real<1)return;const p=texts.find(q=>q.kind==="heal"&&q.t<.45);if(p){p.sum+=e.real;p.t=Math.min(p.t,.1);p.q=number("+"+NB.n(p.sum),T_PX.heal*U/16,"#86e08a",0)}else say("heal",e.tgt,{s:"+"+NB.n(e.real),sum:e.real,col:"#86e08a",big:e.crit?1.3:1})});
NB.on("dodge",e=>{if(hudOn&&e.ent===NB.hero)say("word",e.ent,{word:"Slipped past",col:"#d5ecff"})});
NB.on("interrupt",e=>{if(hudOn&&e.ent.alive&&(e.ent!==NB.hero||heroForced()))say("word",e.ent,{word:"Broken off",col:e.ent===NB.hero?"#ff9a86":"#ffd35c",big:1.15})});
NB.on("status",e=>{const d=e.s.def;if(hudOn&&(d.stun||d.fear||d.root||d.silence)&&!(e.tgt._cc>NB.time)){e.tgt._cc=NB.time+1;say("word",e.tgt,{word:d.name,col:e.tgt===NB.hero?"#ff9a86":schoolC(d.school),big:.95})}});

/* sparks thrown from under the number at the moment it lands */
function sunder(t,x,y,a){const u=U/16,k=cl((t.t-.09)/.4,0,1);if(k<=0||k>=1)return;const e=1-(1-k)*(1-k),w=t.q.tw*.42,h=t.q.th*.4;og.save();og.globalCompositeOperation="lighter";og.strokeStyle=css(lite(t.col,.25),(1-k)*.9*a);og.lineCap="round";const n=t.strong?20:14;for(let i=0;i<n;i++){const g=i/n*NB.TAU+.2,c=Math.cos(g),s=Math.sin(g),l=(i%2?30:54)*u*(t.strong?1.35:1);og.lineWidth=(i%2?2.4:4.4)*(1-k)*u;og.beginPath();og.moveTo(x+c*(w+e*l*.7),y+s*(h+e*l*.55));og.lineTo(x+c*(w+e*l*1.25+6*u),y+s*(h+e*l+5*u));og.stroke()}og.restore()}
/* warnings on the ground stay readable: numbers over them turn thin at once */
const warns=[];
function findWarns(){warns.length=0;for(const q of C.teles){if(q.team!=="foe")continue;const c=q.shape==="line"||q.shape==="cone",L=(q.len||0)*.5,x=q.x+(c?Math.sin(q.ang)*L:0),z=q.z+(c?Math.cos(q.ang)*L:0),r=c?Math.max(L,1):q.r,a=NB.project(x,.05,z),b=NB.project(x+r,.05,z);if(a.z<=1)warns.push([a.x,a.y,Math.abs(b.x-a.x)])}}
/* the point a number hangs on; never behind the console */
function anchor(t){const p=NB.project(t.x,t.y,t.z),m=OH-11.4*U;if(p.y>m&&Math.abs(p.x-OW/2)<24*U)p.y=m;return p}
function drawText(t){
  const p=anchor(t);if(p.z>1)return;const u=U/16,f=t.t/t.life,q=t.t;let k=1,a=1,x=p.x+t.ox,y=p.y+t.oy+(t.dn||0);
  if(t.kind==="crit"){
    /* slam in from above, bite, settle, hold, then lift away */
    k=q<.085?lerp(2.5,.86,Math.pow(q/.085,1.7)):q<.16?lerp(.84,1.17,(q-.085)/.075):q<.27?lerp(1.17,1,(q-.16)/.11):1;a=q<.025?q/.025:f>.8?(1-f)/.2:1;k*=t.sc*(1+(t.pop>0?t.pop*.3:0))}
  else if(t.kind==="taken"){k=q<.1?lerp(1.9,1,q/.1):1;a=f>.6?(1-f)/.4:1;if(q<.18)x+=Math.sin(q*90)*3.4*u}
  else if(t.ln==="l"){k=1+(t.pop>0?t.pop*.24:0);a=f>.7?(1-f)/.3:Math.min(1,q/.05+.4)}
  else{k=q<.07?lerp(.45,1.2,q/.07):q<.14?lerp(1.2,1,(q-.07)/.07):1;a=f>.62?(1-f)/.38:1}
  if(t.kind!=="crit"||q>.55)for(const w of warns)if(Math.abs(w[0]-x)<w[2]&&Math.abs(w[1]-y)<w[2]*.8){a*=t.kind==="taken"?.8:.42;break}
  a=cl(a,0,1);if(a<=0)return;og.globalAlpha=a;
  if(t.kind==="crit"){
    if(t.hot){const s=slashArt(t.strong?"#ff9a2c":t.col),w=(t.q.tw+76*u)*t.sc,h=t.q.th*1.55*t.sc,z=cl((q-.05)/.1,0,1),fo=cl(1-(q-.5)/.75,0,1);if(z>0&&fo>0){og.globalAlpha=a*fo*.92;og.save();og.translate(x,y+h*.04);og.scale(t.rs,1);og.rotate(-.03);og.drawImage(s,0,0,s.width*z,s.height,-w/2,-h/2,w*z,h);og.restore();og.globalAlpha=a}sunder(t,x,y,a)}
    const jx=q>.08&&q<.28?Math.sin(q*125)*(1-(q-.08)/.2)*6*u:0;og.save();og.translate(x+jx,y);og.rotate(t.rot*(1-cl(q/.3,0,1)*.45));if(q>=.07&&q<.19&&t.hot){og.shadowColor=css(lite(t.col,.4));og.shadowBlur=30*u*OD}stamp(t.q,0,0,k);og.restore();
    if(t.row>1&&q>.12){const z=lerp(1.9,1,cl((q-.12)/.1,0,1)),px=(17+Math.min(12,t.row*1.7))*u,m=number("x"+t.row,px,t.row>=5?"#ff7a4a":"#fff0b0",1);stamp(m,x+t.q.tw*.5*t.sc+m.tw*.5+3*u,y-t.q.th*.42*t.sc,z)}
    if(t.label)stamp(sprite(t.label,17*u,"#ffe0a0"),x,y+(t.q.th*.5+9*u)*t.sc)
  }else if(t.ln==="l"){stamp(t.q,x,y,k);if(t.icon){const z=17*u;const i=NB.icons.get({glyph:t.icon,school:t.key.slice(1)},48),ix=x-t.q.tw*.5-z*.72;og.save();og.beginPath();og.arc(ix,y,z*.5,0,7);og.fillStyle="#120809";og.fill();og.clip();og.drawImage(i,ix-z*.55,y-z*.55,z*1.1,z*1.1);og.restore();og.strokeStyle="#d9a040";og.lineWidth=1.3*u;og.beginPath();og.arc(ix,y,z*.5,0,7);og.stroke()}
    if(t.label)stamp(sprite(t.label,14*u,"#ffe0a0"),x,y+t.q.th*.5+7*u)}
  else stamp(t.q,x,y,k);
  og.globalAlpha=1;
}
/* keep every column in order: the newest at the foot, older ones pushed up, never two on one spot */
const need=(a,b)=>(a.q.th*(a.sc||1)+b.q.th*(b.sc||1))*.5*.96+3*U/16;
function moveTexts(dt){
  const u=U/16;for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.t+=dt;if(t.t>=t.life){texts.splice(i,1);continue}if(t.pop>0)t.pop=Math.max(0,t.pop-dt*7);if(t.sc!==t.sct)t.sc=Math.abs(t.sc-t.sct)<.01?t.sct:t.sc+(t.sct-t.sc)*Math.min(1,dt*12);
    if(t.ln==="c"||t.ln==="b"||t.ln==="h"){const v=-(t.kind==="skill"?52:60)*u;t.vy+=(v-t.vy)*Math.min(1,dt*9)}else if(t.ln==="w")t.vy*=1-dt*1.2;
    if(t.ln==="l"){const e=t.e,w=((e.elite?70:e.boss?90:48)/2+20)*u,rk=lRank(t);t.tx=-(w+t.q.tw*.5);t.ox=t.ox||t.tx;t.ty=(e.boss?34:8)*u-rk*27*u-(t.t>t.life*.7?(t.t-t.life*.7)*40*u:0);t.oy+=(t.ty-t.oy)*Math.min(1,dt*18);if(e.alive&&!e.gone){t.x+=(e.x-t.x)*Math.min(1,dt*10);t.z+=(e.z-t.z)*Math.min(1,dt*10)}}else t.oy+=t.vy*dt;
    t.ox+=(t.tx-t.ox)*Math.min(1,dt*13)}
  for(let i=texts.length-1;i>0;i--){const a=texts[i];if(a.ln==="l")continue;for(let j=i-1;j>=0;j--){const b=texts[j];if(b.ln!==a.ln||(b.e!==a.e&&(a.ln==="t"||a.ln==="k"||Math.abs(b.x-a.x)>1.5||Math.abs(b.z-a.z)>1.2)))continue;const dz=b.e===a.e?0:NB.project(a.x,a.y,a.z).y-NB.project(b.x,b.y,b.z).y;
      if(Math.abs((a.ox)-(b.ox))>(a.q.tw+b.q.tw)*.5&&a.ln!=="k")continue;const m=need(a,b)*(a.ln==="k"?.92:1);if(a.ln==="t"){if(b.oy-dz<a.oy+m)b.oy+=(a.oy+m-b.oy)*Math.min(1,dt*20)}else{const w=a.oy-m+dz;if(a.ln==="w"&&a.e!==NB.hero){b.oy+=(a.oy+m-b.oy)*Math.min(1,dt*20)}else if(b.oy>w)b.oy+=(w-b.oy)*Math.min(1,dt*(a.ln==="k"?24:46));if(a.ln==="k")b.back=(b.back||0)+dt}break}}
  critRoom(dt);
  for(const t of texts)if(t.lim!==undefined&&t.ln!=="t"){t.lim=topLim(t);if(t.oy>=t.lim)continue;t.oy=t.lim;if(t.kind==="crit"?t.back>.12:true)t.t+=dt*(t.kind==="crit"?3.4:1.6)}
  ceiling(dt);
}
/* numbers of many foes that all press against the frames at the top: crits keep their place, the rest hang below in rows,
   and what does not fit in four rows leaves early */
function topLim(t){const b=NB.project(t.x,t.y,t.z),x=Math.abs(b.x-OW/2),w=t.q.tw*.4;return(curB&&x<21*U+w?9:curT&&x<13*U+w?6:b.x<18.5*U+w?6.8:1.6)*U-b.y+t.q.th*(t.kind==="crit"?.74:.5)}
function ceiling(dt){
  const u=U/16,L=[],put=[],rank=t=>t.kind==="crit"?0:t.ln==="w"?2:1;
  for(const t of texts){if(t.lim===undefined||t.ln==="t"||t.ln==="l")continue;if(t.oy<=t.lim+30*u)L.push(t);else if(t.dn)t.dn=Math.max(0,t.dn-dt*260*u)}
  L.sort((a,b)=>rank(a)-rank(b));
  for(const t of L){const p=anchor(t),c=t.sc||1,w=t.q.tw*c*.47,h=t.q.th*c*.42+(t.label?6*u:0),x=p.x+t.tx,y0=p.y+t.oy;let y=y0,n=0,hit=true;
    while(hit&&n<9){hit=false;for(const q of put)if(Math.abs(q.x-x)<q.w+w&&Math.abs(q.y-y)<q.h+h){y=q.y+q.h+h+u;n++;hit=true;break}}
    put.push({x,y,w,h});const to=y-y0;t.dn=t.dn===undefined||t.t<.03?to:t.dn+(to-t.dn)*Math.min(1,dt*18);if(n>3&&rank(t))t.t+=dt*4}
}
const lRank=t=>{let n=0;for(const p of texts){if(p===t)break;if(p.ln==="l"&&p.e===t.e)n++}return n};

/* Struck True: a paper talisman hangs over the hero and burns up from below while the chance lasts */
const talis={};
function talisman(p){const k=iconKey(p.ab.icon)+p.slot+U+OD;if(talis.k===k)return talis.c;const s=OD*U/16,c=cv(52*s,92*s),g=c.getContext("2d"),r=NB.rng(8);g.scale(s,s);const P=P2("M5 6L47 4L46 87L6 88Z");g.fillStyle="rgba(10,4,5,.95)";g.strokeStyle="rgba(10,4,5,.95)";g.lineWidth=4;g.lineJoin="round";g.stroke(P);const L=g.createLinearGradient(0,0,50,90);L.addColorStop(0,"#fff0a8");L.addColorStop(.5,"#f6cc56");L.addColorStop(1,"#d99a2c");g.fillStyle=L;g.fill(P);g.save();g.clip(P);for(let i=0;i<26;i++)brush(g,r,r()*52,r()*92,r()*52,r()*92,2+r()*5,r()<.5?"#fff6c8":"#b8741c",.12);g.restore();
  g.strokeStyle="#c0281e";g.lineWidth=1.6;g.stroke(P2("M9 10L43 8.4L42.4 83L10 84Z"));line(g,curlD(19,16,3.2)+curlD(33,16,3.2,-1),1.7,"#c0281e",.95);const i=tile(p.ab.icon,Math.round(38*s),"brass");g.drawImage(i,7,20,38,38);
  g.textAlign="center";g.textBaseline="middle";const t=["","","Q","E","R"][p.slot];g.font="bold 22px "+SERIF;g.fillStyle="#a01c18";if(p.slot===1){g.strokeStyle="#a01c18";g.lineWidth=2.2;g.stroke(P2("M26 60C33 60 34.5 65 34.5 71C34.5 79 31 83 26 83C21 83 17.5 79 17.5 71C17.5 65 19 60 26 60Z"));g.fill(P2("M26 60C33 60 34.5 65 34.5 71H26Z"));g.stroke(P2("M17.5 71H34.5"))}else g.fillText(t,26,71.5);talis.k=k;return talis.c=c}
/* in close combat the talisman steps to the side away from the target, so it never sits on the damage numbers */
function awaySide(){const h=NB.hero,e=NB.lock;if(!h||!h.proc||!e||!e.alive)return 0;const d=e.x-h.x;if(Math.abs(d)>.3||!signSide.d)signSide.d=d>=0?-1:1;return -signSide.d}
function signSide(q,u){const e=NB.lock,S=signSide;let to=0,ty=0;if(e&&e.alive){const t=NB.project(e.x,(e.y||0)+(e.h||1.8),e.z),dx=t.x-q.x,dy=t.y-q.y;awaySide();if(Math.abs(dx)<230*u&&dy<130*u&&dy>-430*u){to=S.d*Math.max(0,150*u-Math.max(0,-S.d*dx)*.45),ty=dy<0?Math.max(0,1-Math.abs(dx)/(110*u))*125*u:0}}
  const n=NB.time;const k=n-(S.t??-9)>.3?1:Math.min(1,(n-S.t)*9);S.x=(S.x||0)+(to-(S.x||0))*k;S.y=(S.y||0)+(ty-(S.y||0))*k;S.t=n;return S.x}
function procSign(h){const p=h.proc;if(!p)return;const q=NB.project(h.x,(h.y||0)+(h.h||1.9)+.35,h.z),u=U/16,age=p.dur-p.t,k=age<.14?lerp(2,.95,Math.pow(age/.14,.6)):age<1.1?.95:Math.max(.72,.95-(age-1.1)*.9),c=schoolC(p.ab.school),w=52*u,h2=92*u,x=q.x+signSide(q,u),y=q.y+signSide.y-h2*.5*k-14*u+Math.sin(NB.time*2.4)*2.5*u,f=cl(p.t/p.dur,0,1),img=talisman(p);
  og.save();og.globalCompositeOperation="lighter";const R=66*u*k,gl=og.createRadialGradient(x,y,0,x,y,R);gl.addColorStop(0,css(c,.55+.12*Math.sin(NB.time*8)));gl.addColorStop(1,css(c,0));og.fillStyle=gl;og.fillRect(x-R,y-R,R*2,R*2);og.restore();
  og.save();og.translate(x,y-h2*.4);og.rotate(Math.sin(NB.time*3.1)*.055+(age<.3?(.3-age)*.8:0));og.scale(k,k);og.translate(0,h2*.4);const cut=h2*(.06+.9*(.34+.66*f)),b=j=>-h2/2+cut+Math.sin(j*2.1+NB.time*5)*2.2*u+Math.sin(j*5.3)*1.6*u;og.save();og.beginPath();og.moveTo(-w,-h2);og.lineTo(w,-h2);for(let j=8;j>=0;j--)og.lineTo(-w/2+w*j/8,b(j));og.closePath();og.clip();og.drawImage(img,-w/2,-h2/2,w,h2);og.restore();
  og.lineJoin="round";for(const[lw,cc]of[[6*u,"rgba(60,14,6,.9)"],[3.4*u,"#ff6a1c"],[1.4*u,"#fff3b0"]]){og.strokeStyle=cc;og.lineWidth=lw;og.beginPath();for(let j=1;j<=7;j++)og[j>1?"lineTo":"moveTo"](-w/2+w*j/8,b(j));og.stroke()}for(let i=0;i<5;i++){const z=(NB.time*1.3+i*.2)%1;og.fillStyle="rgba(255,"+(200-z*120|0)+",90,"+(1-z)+")";og.beginPath();og.arc(-w*.4+w*.8*((i*.37+NB.time*.2)%1),b(4)-z*26*u,(2.2-z*1.6)*u,0,7);og.fill()}og.restore();
  if(age<1.5){og.globalAlpha=age>1.1?(1.5-age)/.4:Math.min(1,age/.08);stamp(sprite("Struck True",21*u,"#ffd35c"),x,y-h2*.5-15*u,age<.14?lerp(1.8,1,age/.14):1);og.globalAlpha=1}}
/* the locked foe: a brush ring with four cloud hooks at its feet and a cinnabar mark above its bar */
function lockRing(){const e=NB.lock;if(!e||!e.alive)return;if(lockRing.e!==e){lockRing.e=e;lockRing.t=NB.time}const age=NB.time-lockRing.t,u=U/16,r=(e.r+.42)*(age<.22?lerp(2.2,1,Math.pow(age/.22,.5)):1),a0=NB.time*1.1;og.save();og.lineCap=og.lineJoin="round";for(const[w,c]of[[7.4*u,"rgba(12,4,5,.8)"],[4*u,"#d9382a"],[1.6*u,"#ffe9a8"]]){og.lineWidth=w;og.strokeStyle=c;for(let i=0;i<4;i++){const b=a0+i*NB.TAU/4;og.beginPath();for(let j=0;j<=9;j++){const t=j/9,a=b+t*1.12,q=r+(t>.72?(t-.72)*1.1:0),p=NB.project(e.x+Math.sin(a)*q,.06,e.z+Math.cos(a)*q);j?og.lineTo(p.x,p.y):og.moveTo(p.x,p.y)}const p=NB.project(e.x+Math.sin(b+1.0)*(r+.42),.06,e.z+Math.cos(b+1.0)*(r+.42));og.lineTo(p.x,p.y);og.stroke()}}og.restore()}
function lockMark(e,x,y){const u=U/16,b=Math.sin(NB.time*5)*2.4*u,z=9*u;og.save();og.translate(x,y+b);og.lineJoin="round";og.beginPath();og.moveTo(-z*1.15,-z);og.quadraticCurveTo(0,-z*.35,z*1.15,-z);og.lineTo(0,z*.9);og.closePath();og.strokeStyle="rgba(12,4,5,.95)";og.lineWidth=5*u;og.stroke();og.strokeStyle="#ffd98a";og.lineWidth=2.4*u;og.stroke();const g=og.createLinearGradient(0,-z,0,z);g.addColorStop(0,"#ff8a6a");g.addColorStop(1,"#a81e18");og.fillStyle=g;og.fill();og.restore()}
const fillCache={};
function stripe(col){if(fillCache[col])return fillCache[col];const c=cv(1);barFill(c,96,10,col,2,9);return fillCache[col]=c}
function plateBar(x,y,w,h,p,tp,col,rim){const u=U/16,P=(d)=>{const k=h*.5+d*.6;og.beginPath();og.moveTo(x-d,y-d);og.lineTo(x+w+d,y-d);og.lineTo(x+w+d+k,y+h/2);og.lineTo(x+w+d,y+h+d);og.lineTo(x-d,y+h+d);og.lineTo(x-d-k,y+h/2);og.closePath();og.fill()};og.fillStyle="rgba(12,4,6,.93)";P(2.2*u);og.fillStyle=rim;P(1.1*u);og.fillStyle="#160a0b";P(0);if(tp>p){og.fillStyle="#ffe7b8";og.fillRect(x+w*p,y,w*(tp-p),h)}if(p>0){const s=stripe(col);og.drawImage(s,0,0,Math.max(1,s.width*p),s.height,x,y,w*p,h)}}
function foeBar(e,dt){
  const p=NB.project(e.x,(e.y||0)+(e.h||1.8)+.5,e.z);if(p.z>1||p.x<-60||p.x>OW+60||p.y<-20||p.y>OH+20)return;const u=U/16,hp=cl(e.hp/e.maxHp,0,1),lk=e===NB.lock;
  if(e._bp===undefined)e._bp=hp;if(e._bp>hp){e._bh=(e._bh??.3)-dt;if(e._bh<=0)e._bp=Math.max(hp,e._bp-dt*.9)}else{e._bp=hp;e._bh=.3}
  const ally=e.team==="hero";if(!(ally||lk||e.elite||e.hp<e.maxHp||e.seenT>0||e.cast))return;
  const w=(e.elite?70:ally?34:lk?58:48)*u,h=(e.elite?7.4:ally?4:lk?7.4:6)*u,x=Math.round(p.x-w/2),y=Math.round(p.y);
  plateBar(x,y,w,h,hp,e._bp,ally?"#5fa86a":e.elite?"#e0922c":"#cf4030",lk?"#fff0b0":e===NB.target?"#ffd98a":e.elite?"#d9a040":"#7a5a34");
  if(e.shield>0){og.fillStyle="rgba(190,236,240,.85)";og.fillRect(x,y,w*Math.min(1,e.shield/e.maxHp),h*.42)}
  if(e.elite)for(const s of[x-4*u,x+w+4*u])bead(og,s,y+h/2,4.4*u,RIM.oathbound);
  if(ally)return;let n=0;
  for(const s of e.statuses){if(n>=5)break;const q=15*u,sx=x+n*(q+1.5*u),sy=y-q-4*u;og.drawImage(tile({glyph:s.def.glyph,school:s.def.school},q*OD,s.def.harmful?"wax":"bronze"),sx,sy,q,q);if(s.stacks>1)stamp(sprite(String(s.stacks),10*u,"#fff0c8"),sx+q*.82,sy+q*.82);n++}
  if(lk)lockMark(e,p.x,y-(n?30:15)*u);
  const c=e.cast;if(c){const f=c.interruptible===false,k=cl(c.t/c.dur,0,1),cw=w+14*u,cx=Math.round(p.x-cw/2),cy=y+h+6*u,ch=6.5*u;plateBar(cx,cy,cw,ch,c.channel?1-k:k,0,f?"#8b949a":schoolC(c.school),f?"#b9c0c0":"#f0b440");
    if(f){og.strokeStyle="rgba(20,16,20,.55)";og.lineWidth=1.4*u;og.beginPath();for(let q=cx+4*u;q<cx+cw;q+=6*u){og.moveTo(q,cy+ch);og.lineTo(q+3*u,cy)}og.stroke()}if(c.name)stamp(sprite(c.name,11*u,f?"#cfd4d4":"#ffe9b0"),p.x,cy+ch+8*u)}
}
/* arrows at the edge of the view for anything that matters outside it */
function edgeHint(x,y,z,col,size,pulse,label){
  const p=NB.project(x,y,z),u=U/16,m=30*u;let px=p.x,py=p.y;if(p.z>1){px=OW-px;py=OH*2}
  if(px>4*u&&px<OW-4*u&&py>4*u&&py<OH-4*u)return;const cx=OW/2,cy=OH/2,a=Math.atan2(py-cy,px-cx),k=Math.min((OW/2-m)/Math.abs(Math.cos(a)||.001),(OH/2-m)/Math.abs(Math.sin(a)||.001));let ex=cx+Math.cos(a)*k,ey=cy+Math.sin(a)*k;
  if(ey>OH-10.4*U&&Math.abs(ex-cx)<21.5*U)ey=OH-10.8*U;if(curB?ey<8*U&&Math.abs(ex-cx)<19.5*U:curT&&ey<6.6*U&&Math.abs(ex-cx)<14*U)ey=(curB?8.4:6.8)*U;const s=size*u*(1+(pulse?.22*Math.sin(NB.time*11):0));
  og.save();og.translate(ex,ey);og.rotate(a);og.beginPath();og.moveTo(s,0);og.quadraticCurveTo(-s*.1,-s*.25,-s*.6,-s*.85);og.quadraticCurveTo(-s*.2,0,-s*.6,s*.85);og.quadraticCurveTo(-s*.1,s*.25,s,0);og.closePath();og.lineJoin="round";og.strokeStyle="rgba(12,4,6,.92)";og.lineWidth=5*u;og.stroke();const q=og.createLinearGradient(-s,0,s,0);q.addColorStop(0,css(dark(col,.35)));q.addColorStop(1,css(lite(col,.35)));og.fillStyle=q;og.fill();og.restore();
  if(label){const t=sprite(label,13*u,"#ffe9b0");stamp(t,cl(ex-Math.cos(a)*20*u,t.w/2+8*u,OW-t.w/2-8*u),cl(ey-Math.sin(a)*27*u,16*u,OH-16*u))}
}
let ovClean=true;
function overlay(dt){
  const h=NB.hero;if(!hudOn||!h){if(!ovClean){og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,ov.width,ov.height);ovClean=true;texts.length=0}return}
  ovClean=false;og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,ov.width,ov.height);og.setTransform(OD,0,0,OD,0,0);const G=NB.game;if(G.paused)dt=0;
  lockRing();findWarns();
  for(const e of NB.ents){if(!e.alive||e===h||e.team==="none")continue;
    if(e.team==="foe"){if(e.untargetable)continue;if(!e.boss)foeBar(e,dt);edgeHint(e.x,1,e.z,e.cast?"#ffc24a":e.boss?"#ff8a3c":"#d9382a",e.boss?17:e.elite?14:11,!!e.cast)}else if(e.minion&&!e.untargetable&&e.maxHp<9000)foeBar(e,dt)}
  if(G.state==="clear"){const o=G.getOrb&&G.getOrb();if(o)edgeHint(o.x,1,o.z,"#ffe08a",15,true,"Reward");for(const d of G.doors||[])edgeHint(d.x,1.4,d.z,"#7fd6a8",15,true,(d.node&&d.node.label)||"Road")}
  if(h.alive)procSign(h);
  for(const t of texts)if(t.kind!=="crit")drawText(t);for(const t of texts)if(t.kind==="crit")drawText(t);
}
/* drawn right after the scene, so bars sit exactly on the camera of that frame */
const draw0=NB.render.draw;NB.render.draw=function(){const r=draw0.apply(NB.render,arguments);try{overlay(NB.realDt||.016)}catch(x){NB.fail(x,"ui overlay")}return r};
/* ================================================================ screens */
const stack=[],soon=[];
const later=f=>soon.push(f),timed=[],delay=(s,f)=>timed.push({s,f});      /* a key that closes a screen must not reach the game in the same press */
function open(name,o={}){const e=el("screen s-"+name,scr);e._o=o;e._f=-1;stack.push(e);hideTip();const dm=name!=="title"&&name!=="select";cls(hud,"dim",dm);cls(ov,"dim",dm&&name!=="dialog");return e}
function close(e){const i=stack.indexOf(e);if(i<0)return;stack.splice(i,1);e.classList.add("out");hideTip();if(!stack.length){cls(hud,"dim",false);cls(ov,"dim",false)};setTimeout(()=>{unskin(e);e.remove()},200)}
const top=()=>stack[stack.length-1];
function nav(e,html,fn,c="btn"){const b=el(c,e,html);b.dataset.nav=1;b._fn=fn;b.addEventListener("mouseenter",()=>{const s=top();if(s)focus(s,items2(s).indexOf(b),true)});b.addEventListener("click",()=>{if(b.classList.contains("off")){sfx("warn");return}sfx("uiClick");b._fn(b)});return b}
const BTN={n:9,t:3.4,studs:0,tone:"#241616"},BTNP={n:9,t:3.6,rim:"brass",studs:1,cs:1.05,line:0,tone:"#8a211c",edge:"#d9a040"};
const btn=(e,label,fn,o={})=>{const b=nav(e,'<span class="lb">'+esc(label)+"</span>"+(o.key?'<span class="kc">'+o.key+"</span>":""),fn,"btn"+(o.primary?" primary":"")+(o.cls?" "+o.cls:""));return skin(b,o.primary?BTNP:BTN)};
const items2=s=>[...s.querySelectorAll("[data-nav]")].filter(b=>b.offsetParent!==null);
function focus(s,i,quiet){const l=items2(s);if(!l.length)return;i=(i+l.length)%l.length;if(s._fe===l[i])return;if(s._fe)s._fe.classList.remove("foc");s._fe=l[i];s._fe.classList.add("foc");if(!quiet||s._f>=0)sfx("uiHover");s._f=i;if(s._o.onFocus)s._o.onFocus(l[i])}
NB.on("key",k=>{
  const s=top();if(!s)return;const o=s._o;if(o.key&&o.key(k))return;
  if(k==="Escape"){if(o.esc){sfx("uiClose");later(o.esc)}return}
  if(k==="Enter"||k==="NumpadEnter"){const b=s._fe||s.querySelector(".primary");if(b)later(()=>b.isConnected&&b.click());return}
  const d=/ArrowDown|ArrowRight|KeyS$|KeyD$/.test(k)?1:/ArrowUp|ArrowLeft|KeyW$|KeyA$/.test(k)?-1:0;if(d)focus(s,s._f<0?(d>0?0:-1):s._f+d);
});
/* tooltips inside screens: any element with a _tip function */
scr.addEventListener("mouseover",e=>{let t=e.target;while(t&&t!==scr&&!t._tip)t=t.parentElement;if(t&&t._tip)showTip(t._tip(),t.getBoundingClientRect());else hideTip()});
scr.addEventListener("mouseleave",hideTip);
const painted=(par,c,w,f)=>{const e=el(c,par,undefined,"canvas");e._paint=()=>{const px=Math.round(w*U*DPR());f(e,px)};e._paint();return e};
const goBack=(e,cb)=>()=>{close(e);cb&&cb()};

/* ---- title ---- */
let logoC=null;const logo=()=>logoC||(logoC=paintLogo(1280));
function title(){
  const e=open("title"),L=el("tl",e);const c=el("logo",L,undefined,"canvas"),q=logo();c.width=q.width;c.height=q.height;c.getContext("2d").drawImage(q,0,0);const m=el("menu",L);
  btn(m,"Set out",()=>NB.game.toSelect(),{primary:1});btn(m,"Merit",()=>vigil());btn(m,"Options",()=>options());btn(m,"How to play",()=>howto());
  const s=NB.save.stats,f=el("tfoot",e);f.innerHTML=s.runs?"<span>"+s.runs+(s.runs===1?" journey":" journeys")+"</span><span>"+s.wins+(s.wins===1?" full count":" full counts")+"</span><span>"+NB.n(s.kills/NB.NUM)+" demons beaten</span>":"<span>Eighty trials are in the book. One is missing.</span>";el("tsh",e,shardImg+"<b>"+NB.save.shards+"</b> merit");focus(e,0,true);return e;
}

/* ---- hero select ---- */
const ORDER=["warrior","paladin","rogue","monk","mage","priest","hunter","warlock"];
function select(id){
  const G=NB.game;let cur=null,abi=0,busy=false;const ids=ORDER.filter(i=>NB.classes[i]).concat(Object.keys(NB.classes).filter(i=>!ORDER.includes(i)));
  const e=open("select",{esc:()=>G.toTitle(),key(k){const i=ids.indexOf(cur);if(k==="ArrowDown"||k==="KeyS"){pick(ids[(i+1)%ids.length]);return true}if(k==="ArrowUp"||k==="KeyW"){pick(ids[(i+ids.length-1)%ids.length]);return true}if(k==="ArrowRight"||k==="KeyD"){show(abi+1,true);return true}if(k==="ArrowLeft"||k==="KeyA"){show(abi-1,true);return true}if(k==="Enter"||k==="Space"){later(go);return true}return false}});
  const L=skin(el("list",e),{alpha:.9,n:11}),R=skin(el("sheet",e),{alpha:.92,n:11}),N=el("plate",e),B=el("sbtn",e);el("lh",L,"Who walks west?");
  const rows={};for(const i of ids){const d=NB.classes[i],r=el("hrow",L);r.addEventListener("click",()=>{sfx("uiClick");pick(i)});r.addEventListener("mouseenter",()=>sfx("uiHover"));r.innerHTML='<img draggable="false" src="'+portraitUrl(i)+'"><div><b>'+esc(d.heroName)+"</b><small>"+esc(d.name)+"</small></div>";rows[i]=r}
  btn(B,"Back",()=>G.toTitle(),{key:"Esc"});const st=btn(B,"Walk west",()=>go(),{primary:1,key:"Enter"});
  function go(){if(busy)return;busy=true;sfx("tollFull");G.startRun(cur);setTimeout(()=>busy=false,1500)}
  function show(i,anim){const d=NB.classes[cur],n=7;abi=(i+n)%n;[...R.querySelectorAll(".ab")].forEach((x,j)=>x.classList.toggle("foc",j===abi));const D=R.querySelector(".det");
    if(abi===0){const p=d.passive||{name:"",desc:""};D.innerHTML='<div class="dh"><h4>'+esc(p.name)+"</h4><span>Always on</span></div><p>"+rich(p.desc||"")+"</p>"}
    else{const a=d.abilities[abi-1],[t,l]=abLine(a,null);D.innerHTML='<div class="dh"><h4>'+esc(a.name)+'</h4><span style="color:'+schoolC(a.school)+'">'+esc((NB.SCHOOLS[a.school]||{name:""}).name)+'</span></div><div class="t3">'+t.concat(l).map(x=>"<span>"+esc(x)+"</span>").join("")+"</div><p>"+rich(a.desc||"")+"</p>";if(anim){const an=typeof a.anim==="string"?a.anim:a.cast?"release":"attack1";try{G.preview(cur,an==="channel"?"cast":an)}catch(x){}}}}
  function pick(i){if(i===cur||!NB.classes[i])return;cur=i;const d=selDef=NB.classes[i];for(const k in rows)rows[k].classList.toggle("on",k===i);try{G.preview(i,"attack1")}catch(x){NB.fail(x,"preview")}
    N.innerHTML="<h2>"+esc(d.heroName)+"</h2><i>"+esc(d.title||"")+"</i>";[...R.children].forEach(x=>x.classList.contains("skin")||x.remove());
    const h=el("",R);h.innerHTML='<div class="sn"><h3>'+esc(d.name)+'</h3><div class="df" title="Difficulty">'+[1,2,3].map(j=>'<i class="'+(j<=(d.difficulty||1)?"on":"")+'"></i>').join("")+"<small>"+["","Gentle","Steady","Demanding"][d.difficulty||1]+'</small></div></div>'+(d.trade?'<p class="tr">'+esc(d.trade)+"</p>":"")+'<p class="ro">'+esc(d.role||"")+'</p><p class="bl2">'+esc(d.blurb||"")+'</p><div class="st"><span><b>'+NB.n(d.hp)+"</b> health</span><span><b>"+(d.speed||6.2)+'</b> speed</span><span style="color:'+css(lite(d.resource.color||"#fff",.25))+'"><b>'+d.resource.max+"</b> "+esc(d.resource.name)+"</span></div>";
    const A=el("abs",R);[d.passive&&{icon:d.passive.icon||"rune",k:"Passive"},...d.abilities.map((a,j)=>({icon:a.icon,k:keyHtml(j),ult:a.ult}))].forEach((a,j)=>{const x=el("ab"+(a&&a.ult?" ult":""),A,tileImg(a&&a.icon,a&&a.ult?"brass":"bronze")+'<span class="key sm">'+((a&&a.k)||"")+"</span>");x.addEventListener("mouseenter",()=>{if(abi!==j){sfx("uiHover");show(j,true)}});x.addEventListener("click",()=>show(j,true))});const D=el("det",R);/* the panel takes the height of the longest text of this hero, so it never jumps */let mh=0;for(let j=0;j<7;j++){show(j,false);mh=Math.max(mh,D.scrollHeight)}D.style.minHeight=mh+2+"px";show(1,false)}
  pick(id&&NB.classes[id]?id:ids[0]);return e;
}

/* ---- rewards: three lacquer tablets let down on silk cords ---- */
const ropes=c=>{const p=el("ropes",c,undefined,"canvas"),d=DPR(),w=Math.round(16*U*d),h=Math.round(18*U*d);p.width=w;p.height=h;const g=p.getContext("2d"),u=U/16*d,e=16*u;for(const x of[2.4,13.6])cord(g,x*e,-4,x*e,15.7*e,4.6*u,x*10|0);cord(g,2.4*e,13.2*e,8*e,14.3*e,3.4*u,3);cord(g,13.6*e,13.2*e,8*e,14.3*e,3.4*u,4);knot(g,8*e,14.4*e,.95*u,{tassel:18});return p};
const tagOf=c=>esc(c.tag||({gear:"Gear",boon:"Blessing",heal:"Comfort",gold:"Silver",dish:"Dish"})[c.kind]||"");
function cardBody(c,extra=""){const r=rar(c),R=NB.RARITY[r];return'<div class="ci">'+tileImg(itemIcon(c),RARE[r])+'</div><div class="rr" style="color:'+R.c+'">'+R.name+"</div><h3>"+esc(itemName(c))+'</h3><div class="tg">'+tagOf(c)+'</div><p class="ds">'+rich(c.desc||"")+"</p>"+(c.flavour?'<p class="fl">'+esc(c.flavour)+"</p>":"")+extra}
const cardSkin=c=>{const r=rar(c);return{rim:RARE[r],glow:NB.RARITY[r].c,gy:.2,n:13,t:5,tone:r===3?"#2a1c12":"#181012",seed:hash(itemName(c))}};
function reward(r,cb){
  let done=false;const take=(c,b)=>{if(done)return;done=true;if(b)b.classList.add("taken");for(const x of cards)if(x!==b)x.classList.add("left");delay(.26,()=>{close(e);cb(c)})},cards=[];
  const e=open("reward",{key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false}});
  const P=r.patron&&NB.run.patrons&&NB.run.patrons[r.patron];el("rh",e,(P?tileImg({glyph:P.glyph,school:P.school},"brass"):"")+"<h2>"+esc(r.title||"Choose")+"</h2>"+(r.patronTitle?"<small>"+esc(r.patronTitle)+"</small>":"")+"<i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolC(r.school));
  const W=el("cards",e);(r.choices||[]).forEach((c,i)=>{const b=nav(W,cardBody(c),()=>take(c,b),"card r"+rar(c));b.style.animationDelay=i*.07+"s";skin(b,cardSkin(c));ropes(b);el("key",b,i+1);if(rar(c)===3)el("shine",b);cards.push(b)});
  el("hint",e,"Press "+cards.map((_,i)=>i+1).join(", ")+" or click to choose");focus(e,0,true);sfx("uiOpen");return e;
}

/* ---- shop: wares laid out on the plates of a very old shell ---- */
const shellArt=(c,px)=>{const h=Math.round(px*.58);c.width=px;c.height=h;const g=c.getContext("2d"),k=px/1056,r=NB.rng(5);g.scale(k,k);const P=P2("M24 600C10 250 220 24 528 24C836 24 1046 250 1032 600Z");g.save();g.shadowColor="rgba(0,0,0,.8)";g.shadowBlur=40*k;g.fillStyle="#0e1613";g.fill(P);g.restore();g.save();g.clip(P);const L=g.createLinearGradient(200,0,700,620);L.addColorStop(0,"#5c7a68");L.addColorStop(.45,"#2c4238");L.addColorStop(1,"#101c18");g.fillStyle=L;g.fillRect(0,0,1056,620);for(let i=0;i<150;i++){const x=r()*1056,y=r()*620;brush(g,r,x,y,x+60+r()*120,y+(r()-.5)*30,10+r()*26,r()<.5?"#8aa890":"#0c1814",.1)}
  for(const q of["M340 40L420 130L640 130L716 40","M420 130L330 290L420 450L640 450L730 290L640 130","M420 450L340 620M640 450L720 620","M330 290L90 270M730 290L966 270","M330 290L210 100M730 290L846 100"]){line(g,q,13,"#07100d",.7);line(g,q,3,"#a8c4a8",.28)}g.restore();g.lineWidth=16;g.strokeStyle="#07100d";g.stroke(P);g.lineWidth=7;g.strokeStyle="#9ab89a";g.stroke(P);g.lineWidth=2;g.strokeStyle="#e8f4dc";g.stroke(P)};

function shop(r,cb){
  let gone=false;const leave=()=>{if(gone)return;gone=true;close(e);cb&&cb()};const cards=[];const e=open("shop",{esc:leave,key(k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m&&cards[m[1]-1]){cards[m[1]-1].click();return true}return false}});
  const have=()=>NB.run.state?NB.run.state.gold:0;painted(e,"shell",66,shellArt);el("rh",e,'<img class="face" src="'+portraitUrl("turtle")+'"><h2>'+esc(r.title||"The shop on the shell")+"</h2><i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolC(r.school));const purse=el("purse",e,coinImg+"<b></b> silver");
  const W=el("wares",e),upd=()=>{purse.children[1].textContent=have();cards.forEach(b=>{const c=b._c;b.classList.toggle("poor",!b._sold&&have()<c.cost);b.classList.toggle("sold",!!b._sold)})};
  (r.choices||[]).forEach((c,i)=>{const R=rar(c),b=nav(W,tileImg(itemIcon(c),RARE[R])+'<div class="wt"><h3 style="color:'+NB.RARITY[R].c+'">'+esc(itemName(c))+"</h3><small>"+NB.RARITY[R].name+(tagOf(c)?", "+tagOf(c):"")+'</small><p class="ds">'+rich(c.desc||"")+'</p></div><div class="co">'+coinImg+"<b>"+(c.cost??0)+"</b></div>",()=>{if(b._sold)return;const ok=c.buy?c.buy():false;if(ok){b._sold=true;b.classList.add("bought")}else{sfx("warn");b.classList.remove("no");void b.offsetWidth;b.classList.add("no")}upd()},"ware");b._c=c;b._sold=!!c.sold;skin(b,{rim:RARE[R],n:9,t:3.6,studs:0,tone:"#181012"});el("key sm",b,i+1);if(c.flavour)b._tip=()=>tipItem(c);cards.push(b)});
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
  el("rh",e,'<img class="face" src="'+portraitUrl("earth")+'"><h2>'+esc(r.title||"The Camp Kitchen")+"</h2><i>"+esc(r.sub||"")+"</i>").style.setProperty("--c",schoolC(r.school||"ember"));
  const G=el("kit",e),S=skin(el("shelf",G),{n:11,studs:0}),M=el("potbox",G),R=el("dishes",G);el("kh",S,"The shelf");const sg=el("sgr",S),jars={};
  for(const x of P){const f=foodOf(x.id,P),n=x.count||0,j=el("jar"+(n?"":" none"),sg,tileImg(f.icon,n?"fine":"iron")+'<span class="stk">'+n+"</span><small>"+esc(f.name)+"</small>");j._tip=()=>tipText(f.name,n?"You carry "+n+".":"None in the bundle. Foes and rooms drop it.");jars[x.id]=j}
  painted(M,"pot",19,potArt);const fl=el("fire",M,"<i></i><i></i><i></i><i></i><i></i>");M.insertBefore(fl,M.lastChild);const st=el("steam",M,"<i></i><i></i><i></i><i></i>"),fly=el("fly",M),say2=el("potsay",M);
  function show(c){for(const id in jars){const w=c&&c.needs&&c.needs[id];cls(jars[id],"want",w);cls(jars[id],"short",w&&(P.find(x=>x.id===id).count||0)<w)}fly.innerHTML=c?Object.keys(c.needs||{}).map((id,i,a)=>'<img draggable="false" style="--i:'+i+";--n:"+a.length+'" src="'+tileUrl(foodOf(id,P).icon,"brass")+'">').join(""):"";cls(fly,"ok",c&&c.can);txt(say2,c?c.can?c.flavour||"":"Not enough on the shelf.":"");cls(say2,"no3",c&&!c.can)}
  (r.choices||[]).forEach((c,i)=>{const q=rar(c),b=nav(R,tileImg(itemIcon(c),RARE[q])+'<div class="wt"><h3 style="color:'+NB.RARITY[q].c+'">'+esc(itemName(c))+'</h3><p class="ds">'+rich(c.desc||"")+'</p><div class="nd">'+(Object.keys(c.needs||{}).length?"":"<span>"+esc(c.tag||"Free")+"</span>")+Object.keys(c.needs||{}).map(id=>{const f=foodOf(id,P),h=(P.find(x=>x.id===id)||{}).count||0,w=c.needs[id];return'<span class="'+(h<w?"no2":"")+'"><img draggable="false" src="'+tileUrl(f.icon,h<w?"iron":"fine")+'">'+h+"/"+w+"</span>"}).join("")+"</div></div>",()=>{if(done)return;if(!c.can){sfx("warn");b.classList.remove("no");void b.offsetWidth;b.classList.add("no");show(c);return}done=true;show(c);b.classList.add("bought");M.classList.add("cooking");G.classList.add("busy");sfx("reward");delay(1.35,()=>{close(e);cb&&cb(c)})},"dish"+(c.can?"":" cant"));b._c=c;skin(b,{rim:RARE[q],n:9,t:3.6,studs:0});el("key sm",b,i+1);cards.push(b)});
  if(r.dish&&r.dish.name)el("now",e,"Still in your belly: <b>"+esc(r.dish.name)+"</b>, "+r.dish.left+(r.dish.left===1?" fight":" fights")+" left. A new dish takes its place.");if(cards.length>4)R.classList.add("two");const f=el("foot",e);btn(f,"Leave the pot alone",leave,{key:"Esc"});const k0=cards.findIndex(b=>b._c.can);if(k0>=0)focus(e,k0,true);else show(null);sfx("uiOpen");return e;
}

/* ---- options ---- */
function optionRows(par){
  const o=NB.save.options,save=()=>{NB.persist()};
  const slide=(n,k,max,f)=>{const r=el("opt",par,"<label>"+n+'</label><div class="sl"><input type="range" min="0" max="100"><i></i></div><b></b>'),i=r.querySelector("input"),b=r.lastChild,p=r.querySelector(".sl");const s=()=>{const v=i.value/100;b.textContent=Math.round(v*max*100)+"%";p.style.setProperty("--v",v)};i.value=Math.round((o[k]??1)/max*100);s();i.addEventListener("input",()=>{o[k]=i.value/100*max;s();f&&f()});i.addEventListener("change",()=>{save();i.blur();sfx("uiClick")})};
  slide("Music","music",1,()=>NB.audio.volume());slide("Sounds","sfx",1,()=>NB.audio.volume());slide("Screen shake","shake",1);
  const seg=(n,list,get,set)=>{const r=el("opt",par,"<label>"+n+'</label><div class="seg"></div>'),g=r.lastChild,p=()=>[...g.children].forEach((c,i)=>c.classList.toggle("on",list[i][0]===get()));list.forEach(([v,t])=>{const s=el("sg",g,t);s.addEventListener("click",()=>{set(v);save();p();sfx("uiClick")})});p()};
  seg("Picture",[["low","Low"],["medium","Medium"],["high","High"]],()=>o.quality,v=>{o.quality=v;try{NB.render.resize()}catch(x){}});
  seg("Lock on",[[true,"Click or Tab"],[false,"Tab only"]],()=>o.lock!==false,v=>o.lock=v);
  seg("Auto attack",[[true,"On"],[false,"Off"]],()=>o.auto!==false,v=>o.auto=v);
  seg("Combat numbers",[[true,"Shown"],[false,"Hidden"]],()=>o.numbers!==false,v=>o.numbers=v);
  seg("Window",[[false,"Window"],[true,"Full screen"]],()=>!!document.fullscreenElement,v=>{try{const p=v?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen();if(p&&p.catch)p.catch(()=>{});if(p&&p.then)p.then(()=>{})}catch(x){}});
}
/* a sheet above another screen; the game keeps its own Escape for the screen below */
function sheet(name,head,build,cb){
  const G=NB.game,cp=G.closePause;G.closePause=null;const back=()=>{if(cp)G.closePause=cp;close(e);cb&&cb()},e=open(name,{esc:back}),b=skin(el("box",e),{n:14});el("bh",b,"<h2>"+head+"</h2>");build(b,e);const f=el("foot",b);btn(f,"Back",back,{key:"Esc"});sfx("uiOpen");return e;
}
const options=cb=>sheet("options","Options",b=>{const w=el("opts",b);optionRows(w);const z=el("opt rst",w,"<label>Saved progress</label>"),r=nav(z,"Forget everything",()=>{if(!r._ask){r._ask=1;r.textContent="Click again to forget";return}NB.resetSave();r.textContent="Forgotten"},"link")},cb);
const howto=cb=>sheet("howto","How to play",b=>{
  const K=(k,t)=>'<div class="hk"><span class="kc">'+k+"</span><span>"+t+"</span></div>",g=el("how",b);
  const H=(gl,sc,t)=>'<div class="hx"><img class="tile" src="'+tileUrl({glyph:gl,school:sc},"brass")+'"><p>'+t+"</p></div>";
  el("",g,"<h4>Hands and feet</h4>"+K("W A S D","Walk")+K("Mouse","Aim")+K("Tab","Lock on to the next foe, or click one. Esc lets go")+K(MOUSE(0),"Basic attack, hold or let it repeat. It builds your resource")+K(MOUSE(1),"Heavy attack")+K("Q E R","Skills, also on 1 2 3")+K("F","Ultimate, once the gourd is full")+K("Space","Dash. Nothing can touch you while you dash")+K("Esc","Rest, with your blessings and gear"));
  el("",g,"<h4>How a fight reads</h4>"+H("staff","ember","<b>Lock on</b> and your basic attack repeats by itself in reach: steady, steady, <b>big</b>. The line above your health shows the swing.")+H("drum","steel","All skills share one <b>beat</b>. The dark fan over the slots opens; press the next skill as it closes.")+H("sutra","radiant","A critical hit may leave you <b>Struck True</b>. A paper talisman hangs over you: that skill is ready, free and sure to crit until it burns up.")+H("cloud","rime","A <b>coloured cast bar</b> can be broken by a skill that interrupts. A <b>grey, hatched bar</b> cannot. Shapes on the ground show where a blow <b>will land</b>.")+H("gourd","radiant","Every blow, given or taken, fills <b>the gourd</b>. When it glows, pull the stopper.")+H("pot","ember","Foes and rooms drop <b>ingredients</b>. In the camp kitchen the Old Earth God turns them into dishes that heal and last for the next rooms."));
},cb);

/* ---- merit: lasting upgrades, one jade bead for every level written into the book ---- */
const vigil=cb=>sheet("vigil","Merit",(b,e)=>{
  el("vs",b,"Guanyin writes down every good deed, even the clumsy ones. Spend them, and the road is a little kinder next time.");const p=el("purse",b,shardImg+"<b></b> merit"),W=el("vg",b),L=NB.run.vigil.list();if(!L.length)el("vs",W,"The page is still empty.");
  const upd=()=>{p.children[1].textContent=NB.save.shards;const l=NB.run.vigil.list();[...W.querySelectorAll(".vc")].forEach((c,i)=>{const v=l[i],full=v.level>=v.max;c.classList.toggle("full",full);c.classList.toggle("poor",!full&&NB.save.shards<v.cost);c.querySelector(".cd").innerHTML=Array.from({length:v.max},(_,j)=>'<i class="'+(j<v.level?"on":"")+'"></i>').join("");c.querySelector(".ds").innerHTML=rich(v.desc)+(v.next?'<em>Next: '+rich(v.next)+"</em>":"");c.querySelector(".co").innerHTML=full?"Written in full":shardImg+"<b>"+v.cost+"</b>"})};
  L.forEach(v=>{const c=nav(W,tileImg(v.icon,"bronze")+'<div class="wt"><h3>'+esc(v.name)+'</h3><div class="cd"></div><p class="ds"></p></div><div class="co"></div>',()=>{if(NB.run.vigil.buy(v.id)){sfx("levelUp");c.classList.remove("bought");void c.offsetWidth;c.classList.add("bought")}else sfx("warn");upd()},"vc");skin(c,{n:8,t:3.2,studs:0,tone:"#181012"})});upd();
},cb);

/* ---- pause: the hero sheet ---- */
function pause(cb){
  const h=NB.hero,s=NB.run.state||{},m=h?h.mods:C.baseMods(),d=h&&h.def,e=open("pause"),b=skin(el("box",e),{n:14}),pc=x=>(x>=0?"+":"")+Math.round(x*100)+"%";
  const L=el("pl",b);if(h){L.innerHTML='<div class="ph"><img src="'+portraitUrl(h.cls)+'"><div><h2>'+esc(h.name)+"</h2><small>"+esc(d.name)+(d.trade?", "+esc(d.trade):"")+"</small><span>"+clock(s.time)+", "+(s.kills||0)+" demons beaten</span></div></div>";
    const S=[["Health",NB.n(Math.max(0,h.hp))+" / "+NB.n(h.maxHp)],["Damage",pc(m.dmg-1)],["Critical chance",Math.round(m.crit*100)+"%"],["Critical damage",Math.round(m.critMul*100)+"%"],["Attack speed",pc(m.haste-1)],["Move speed",pc(m.speed-1)],["Shorter cooldowns",Math.round(m.cdr*100)+"%"],["Armour",Math.round(m.armor)+" ("+Math.round(100-10000/(100+m.armor))+"% less taken)"],["Healing",pc(m.heal-1)],["Resource gained",pc(m.gain-1)],["Life returned",(m.leech*100).toFixed(1).replace(".0","")+"%"],["Luck",pc(m.luck)]];el("sts",L,S.map(x=>"<div><span>"+x[0]+"</span><b>"+x[1]+"</b></div>").join(""))}
  const M=el("pm",b),sec=(t,l,none)=>{el("sh",M,t);const g=el("pg",M);if(!l.length)el("nn",g,none);for(const x of l){const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+(x.level>1?'<span class="stk">'+x.level+"</span>":""));c._tip=()=>tipItem(x)}};
  if(h){el("sh",M,"Skills");const g=el("pg",M);[d.passive&&Object.assign({p:1},d.passive),...h.abs].filter(Boolean).forEach((a,i)=>{const c=el("pi",g,tileImg(a.icon||"rune",a.ult?"brass":"bronze"));c._tip=()=>a.p?tipText(a.name,a.desc):tipAbility(a,h,a.slot)})}
  const all=items();sec("Gear",all.filter(x=>x.gearItem),"Nothing but the clothes you fell over in.");sec("Blessings",all.filter(x=>!x.gearItem),"Heaven has not noticed you yet. Give it time.");
  const pan=pantryNow();if(pan.length){el("sh",M,"Food bundle");const g=el("pg",M);for(const x of pan){const c=el("pi",g,tileImg(x.icon,"bronze")+'<span class="stk">'+x.count+"</span>");c._tip=()=>tipText(x.name,"For the camp kitchen. You carry "+x.count+".")}}
  const R=el("pr",b);btn(R,"Go on",()=>cb&&cb(),{primary:1,key:"Esc"});const O=el("opts",R);optionRows(O);const ab=btn(R,"Turn back",()=>{if(!ab._ask){ab._ask=1;ab.querySelector(".lb").textContent="Click again to turn back";ab.classList.add("sure");return}NB.game.abandon()},{cls:"quit"});sfx("uiOpen");return e;
}

/* ---- dialog ---- */
function dialog(lines,cb){
  lines=(lines||[]).filter(Boolean);if(!lines.length){cb&&cb();return}let i=-1,n=0,full="",done=false,cd=0;
  const fin=()=>{if(done)return;done=true;close(e);cb&&cb()},next=()=>{if(done)return;if(n<full.length){n=full.length;T.textContent=full;b.classList.add("rdy");return}if(++i>=lines.length){fin();return}const l=lines[i],w=l.who||"",key=l.portrait||w;full=String(l.text||"");n=0;T.textContent="";b.classList.remove("rdy");W.textContent=w;cls(e,"narr",!w||l.portrait===null);if(w&&l.portrait!==null){I.src=portraitUrl(key);const me=NB.hero&&ptKey(key)===NB.hero.cls;cls(e,"mine",me)}C2.textContent=(i+1)+" / "+lines.length};
  const e=open("dialog",{key(k){if(k==="Escape"){sfx("uiClose");later(fin);return true}if(k==="Enter"||k==="Space"||k==="NumpadEnter"||k==="KeyE"){later(next);return true}return true}});
  const b=skin(el("box",e),{n:13,t:5}),pf=el("pf",b),I=el("",pf,undefined,"img"),W=el("who",b),T=el("tx",b);el("cont",b,'<svg viewBox="0 0 24 26"><path d="M10.6 1H13.4L13.6 3.4C17 4.4 17.8 8.6 14.6 11.2C19 12.6 21 16 20 19.6C18.8 23.4 5.2 23.4 4 19.6C3 16 5 12.6 9.4 11.2C6.2 8.6 7 4.4 10.4 3.4Z" fill="#f0b440" stroke="#1a0a0a" stroke-width="1.6"/><path d="M8.6 10.8Q12 12.8 15.4 10.8" fill="none" stroke="#c0342a" stroke-width="2.2"/></svg>');const C2=el("ct",b);el("sk",e,'<span class="kc">Space</span> next <span class="kc">Esc</span> skip');I.draggable=false;
  e.addEventListener("click",next);e._tick=dt=>{if(n>=full.length)return;cd+=dt*62;let k=0;while(cd>1&&n<full.length){const ch=full[n++];cd-=/[.!?]/.test(ch)&&n<full.length?9:/[,;:]/.test(ch)?4:1;k=1}if(k)T.textContent=full.slice(0,n);if(n>=full.length)b.classList.add("rdy")};next();return e;
}

/* ---- the end of a run ---- */
function over(s){
  s=s||{};const e=open("over"),b=skin(el("box",e),{n:15,t:5.5,rim:s.win?"oathbound":"bronze",glow:s.win?"#ffd35c":"#c0442e",gy:.1}),d=NB.classes[s.classId]||{};
  b.classList.toggle("win",!!s.win);el("op",b,'<img src="'+portraitUrl(s.classId)+'">');el("oh",b,"<h1>"+esc(s.title||(s.win?"The Count Is Full":"Back Under the Mountain"))+"</h1><i>"+esc(d.heroName||"")+(d.name?", "+esc(d.name):"")+"</i>");el("ol",b,(s.lines||[]).map(x=>"<p>"+rich(x)+"</p>").join(""));
  el("os",b,[["Time",clock(s.time)],["Demons beaten",s.kills||0],["Rooms",s.depth||0]].map(x=>"<div><b>"+x[1]+"</b><small>"+x[0]+"</small></div>").join("")+'<div class="shd2">'+shardImg+"<b>+"+(s.shards||0)+"</b><small>Merit</small></div>");
  const l=[...Object.values(s.gear||{}).filter(Boolean),...(s.boons||[])];if(l.length){const g=el("pg",b);for(const x of l.slice(0,24)){const c=el("pi",g,tileImg(itemIcon(x),RARE[rar(x)])+(x.level>1?'<span class="stk">'+x.level+"</span>":""));c._tip=()=>tipItem(x)}}
  const f=el("foot",b);btn(f,"To the mountain",()=>NB.game.toTitle());btn(f,"Walk west again",()=>NB.game.startRun(s.classId||NB.save.lastClass),{primary:1,key:"Enter"});focus(e,-1,true);return e;
}

/* ---- banner: a wide stroke of lacquer with a cinnabar edge ---- */
let inkU=null;const inkUrl=()=>{if(inkU)return inkU;const c=cv(900,200),g=c.getContext("2d"),r=NB.rng(14),t=[[8,112,30],[110,96,110],[380,102,138],[660,92,126],[860,82,60],[894,78,6]];g.fillStyle="rgba(12,4,6,.92)";g.fill(strokeP(t));g.save();g.clip(strokeP(t));for(let i=0;i<60;i++){const x=r()*700-40,y=20+r()*150;brush(g,r,x,y+10,x+200+r()*300,y-6,6+r()*16,r()<.3?"#7a1c18":"#000000",.24)}g.restore();g.globalCompositeOperation="destination-out";g.lineCap="round";for(let i=0;i<70;i++){const l=r()<.5,x=l?r()*130-20:560+r()*330,y=30+r()*140;g.strokeStyle="rgba(0,0,0,"+(.4+r()*.6)+")";g.lineWidth=1+r()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(l?40:90+r()*160),y-8);g.stroke()}g.globalCompositeOperation="source-over";for(let i=0;i<40;i++){const x=150+r()*560,y=(r()<.5?44+r()*14:146+r()*12);g.fillStyle="rgba(240,180,64,"+(.2+r()*.6)+")";g.fill(polyP([[x,y],[x+3+r()*7,y+1],[x+2+r()*4,y+3+r()*3]]))}return inkU=c.toDataURL()};
let banE=null,banT=0;
function banner(t,sub,o={}){if(banE){banE.remove();banE=null}if(!t)return;const mid=o&&o.boss&&curB&&curB.hp<curB.maxHp*.98;banE=el("banner"+(mid?" phase":o&&o.boss?" boss":""),hud,'<div class="inkb" style="background-image:url('+inkUrl()+')"></div><h1>'+esc(mid&&sub?sub:t)+"</h1>"+(sub&&!mid?"<i>"+esc(sub)+"</i>":""));banT=o&&o.boss&&!mid?3.4:2.9}

function closeAll(){for(const e of stack.slice())close(e);if(banE){banE.remove();banE=null}hideTip()}
function hudSet(on){hudOn=!!on;cls(hud,"off",!hudOn);if(!hudOn){curH=null;cls(vig,"low",false);lowOn=false;hideTip();toastE.innerHTML=findE.innerHTML=""}else hot=null}
NB.ui={title,select,hud:hudSet,reward,shop,kitchen,pause,over,dialog,vigil,banner,closeAll,options,howto,toast};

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
  const t=top();if(t&&t._tick)t._tick(dt);if(banE&&!NB.game.paused){banT-=dt;if(banT<=0){banE.remove();banE=null}}
  if(!NB.game.paused)moveTexts(dt);hudUpdate(dt);
});
/* pointer: a small gold sight over the world */
{const c=cv(40),g=c.getContext("2d");g.translate(20,20);for(const[w,k]of[[5.4,"rgba(16,8,8,.85)"],[2.4,"#ffe9b0"]]){g.strokeStyle=k;g.lineWidth=w;g.lineCap="round";for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;g.beginPath();g.arc(0,0,11.5,a-.5,a+.5);g.stroke();const b=i*Math.PI/2;g.beginPath();g.moveTo(Math.cos(b)*8,Math.sin(b)*8);g.lineTo(Math.cos(b)*14.5,Math.sin(b)*14.5);g.stroke()}}g.fillStyle="#e8402c";g.strokeStyle="rgba(16,8,8,.9)";g.lineWidth=1.6;g.beginPath();g.arc(0,0,2.6,0,7);g.fill();g.stroke();document.getElementById("view").style.cursor="url("+c.toDataURL()+") 20 20, crosshair"}
})();
