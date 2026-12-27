/* The Eighty-First Trial: the terrace above the clouds, for Havoc in Heaven (interface: top of heaven.js).
   Nine rings of jade around one round stone: nine slabs in the first, eighty-one in the last, and a post of the balustrade for every trial of the road.
   Everything is painted once, when the room is made. A look of the day is only a set of numbers, so the light can change while everybody is busy.
   Pictures drawn for an empty arena: the floor, the rim and its brush line, the things that break and their brush line, all that lies outside, and what floats in the air. */
"use strict";
(function(){
const R=NB.kit.rooms,T=THREE,{K,U,TAU,PI,GOLD,GOLD2,LAMB,OUT,rb,cyl,cone,sph,tor,disc,lathe,tube,lin,css,rgb,snd,FXY}=R;
const {clamp,lerp,rand,pick}=NB,{sin,cos,abs,min,max,hypot:hyp,atan2,floor,round,sqrt}=Math;
const RW=24,R0=1.6,DR=2.5,NS=9,SA=TAU/NS;      /* where feet stop, the round stone, one ring, sectors */
const at=(a,r)=>[sin(a)*r,-cos(a)*r];          /* angle 0 = far side, then clockwise as the camera sees it */
const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const painter=(c,seed)=>{const g=c.getContext("2d");g.lineCap=g.lineJoin="round";return Object.assign(Object.create(R.Painter.prototype),{c:g,rnd:NB.rng(seed),pap:[240,234,216]})};
const poly=(P,p,c,al=1)=>{P.path(p);P.c.fillStyle=css(c,al);P.c.fill()};
const line=(P,p,w,c,al=1,close)=>{P.path(p,!!close);P.c.strokeStyle=css(c,al);P.c.lineWidth=w;P.c.stroke()};
const arc=(P,r,a,b,w,c,al=1)=>{P.c.beginPath();P.c.arc(0,0,r,a,b);P.c.strokeStyle=css(c,al);P.c.lineWidth=w;P.c.stroke()};
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ================================================================ the floor, two drawings
   They hold no colours but amounts: red = brush line, green = stone (128 is the slab itself, more is white jade, less is deep jade), blue = gold inlay.
   One sector of forty degrees is drawn very finely and laid nine times, one drawing goes over the whole floor once: the dragon and the stars. */
const LN=(t=128,k=170)=>[k,t,0],GD=(t=150)=>[0,t,255],ST=t=>[0,t,0];
const SX=25.6,SZ=9.2;
function sector(){
  const W=2048,H=1472,c=canvas(W,H),P=painter(c,31),g=P.c,q=P.rnd,s=P.s=W/SX;g.setTransform(s,0,0,s,0,SZ*s);g.fillStyle=css(ST(128));g.fillRect(0,-SZ,SX,SZ*2);
  const h=SA/2+.03,turn=(a,f)=>{g.save();g.rotate(a);f();g.restore()},each=f=>{for(const a of[-SA,0,SA])turn(a,f)},halves=f=>{for(const a of[-SA/2,SA/2])turn(a,f)};
  /* slabs: ring j has 9 j of them */
  for(let j=1;j<=9;j++){const r=R0+(j-1)*DR,n=j;for(let i=0;i<=n;i++){const a=-SA/2+i*SA/n;turn(a,()=>{line(P,[[r+.03,0],[r+DR-.03,0]],.26,LN(120,60),.25);line(P,P.spl([[r+.05,.012],[r+DR*.35,-.012],[r+DR*.7,.014],[r+DR-.05,0]],8),.062,LN(110,210),.9)})}
    arc(P,r,-h,h,.30,LN(120,60),.25);arc(P,r,-h,h,.07,LN(110,215),.95)}
  /* the outer ring: a petal on every slab, tips towards the sky */
  const petal=(r0,r1,w,t,gold,k=.62)=>{const p=P.spl([[r0,-w*.42],[lerp(r0,r1,.45),-w],[lerp(r0,r1,.82),-w*k],[r1,0],[lerp(r0,r1,.82),w*k],[lerp(r0,r1,.45),w],[r0,w*.42]],30);poly(P,p,ST(t));line(P,p,gold?.075:.06,gold?GD(t):LN(t,190),1)};
  for(let i=0;i<10;i++)turn(-SA/2+i*SA/9,()=>petal(21.75,24.0,.62,96,0));
  for(let i=0;i<9;i++)turn(-SA/2+(i+.5)*SA/9,()=>{petal(21.7,24.02,.70,178,1);line(P,[[21.9,0],[22.7,0],[23.35,0]],.05,LN(178,150),.8);for(const k of[-1,1])line(P,P.spl([[21.95,k*.14],[22.6,k*.30],[23.1,k*.20]],10),.045,LN(178,130),.8)});
  for(const[r,w]of[[21.62,.13],[21.38,.05],[24.12,.11]])arc(P,r,-h,h,w,GD());
  arc(P,24.75,-h,h,1.1,ST(92));
  /* band of small waves between the dragon and the stars */
  arc(P,17.0,-h,h,.62,ST(84));for(const r of[16.66,17.34])arc(P,r,-h,h,.075,GD(120));{const n=11;for(let i=0;i<=n;i++)turn(-SA/2+i*SA/n,()=>{for(const e of[.40,.24])line(P,Array.from({length:9},(_,k)=>{const b=PI*(k/8);return[17.24-sin(b)*e*1.05,cos(b)*e*1.25]}),.045,LN(150,20),.9);P.dab(17.16,0,.05,.05,0,GD(150),1)})}
  /* ring three: cloud heads, as on the robes of the court */
  const ruyi=(r,s,t)=>{const p=P.spl([[r+1.15*s,0],[r+.92*s,.52*s],[r+.40*s,.66*s],[r+.12*s,1.16*s],[r-.42*s,1.22*s],[r-.62*s,.72*s],[r-.30*s,.42*s],[r-.62*s,.0],[r-.30*s,-.42*s],[r-.62*s,-.72*s],[r-.42*s,-1.22*s],[r+.12*s,-1.16*s],[r+.40*s,-.66*s],[r+.92*s,-.52*s],[r+1.15*s,0]],60);poly(P,p,ST(t));line(P,p,.07,GD(t),1);for(const k of[-1,1]){line(P,Array.from({length:26},(_,i)=>{const u=i/25,b=-.4+u*6.2,e=.50*s*(1-u*.78);return[r-.16*s+cos(b)*e*.8,k*(.76*s+sin(b)*e*.8)]}),.055,LN(t,170),.9);line(P,P.spl([[r-.25*s,k*.18*s],[r+.35*s,k*.26*s],[r+.78*s,0]],12),.05,LN(t,150),.85)}};
  halves(()=>ruyi(7.75,1.0,146));ruyi(7.75,1.16,166);
  for(const[r,w]of[[9.1,.11],[9.34,.045],[6.6,.07],[6.38,.04]])arc(P,r,-h,h,w,GD());for(let i=0;i<=8;i++)turn(-SA/2+i*SA/8,()=>P.dab(9.22,0,.045,.045,0,GD(),1));
  /* the middle: a flower of nine petals, one for each slab of the first ring */
  halves(()=>petal(1.4,4.35,.92,148,1,.7));petal(1.3,4.05,.98,188,1,.72);for(const k of[-2,-1,0,1,2])line(P,P.spl([[1.75,k*.12],[2.5,k*.24],[3.45,k*.12]],10),.035,LN(188,120),.8);
  for(const[r,w]of[[4.5,.10],[4.72,.04]])arc(P,r,-h,h,w,GD());
  g.fillStyle=css(ST(196));g.beginPath();g.moveTo(0,0);g.arc(0,0,1.42,-h,h);g.fill();arc(P,1.44,-h,h,.10,GD(190));arc(P,1.18,-h,h,.04,GD(190));for(let i=0;i<3;i++)turn(-SA/2+(i+.5)*SA/3,()=>P.dab(1.0,0,.05,.05,0,GD(190),1));
  halves(()=>line(P,[[.42,0],[.86,0]],.05,GD(190),1));arc(P,.40,-h,h,.05,GD(190));
  return c}

/* the dragon goes round once and looks for his pearl at the far side. Tail and head almost meet, he has not noticed */
const DT=[.62,5.72],drR=a=>12.85+1.62*sin(a*5+.6)+.22*sin(a*11);
const drP=t=>{const a=lerp(DT[0],DT[1],t),p=at(a,drR(a));return p};
const drW=t=>t<.42?.14+.92*Math.pow(t/.42,.75):t<.86?1.06:lerp(1.06,.80,(t-.86)/.14);
function dragon(P){
  const g=P.c,q=P.rnd,n=520,X=[],N=[],L=[0];for(let i=0;i<=n;i++)X.push(drP(i/n));for(let i=0;i<=n;i++){const a=X[max(0,i-1)],b=X[min(n,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;N.push([(b[1]-a[1])/l,-(b[0]-a[0])/l]);if(i)L.push(L[i-1]+hyp(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1]))}/* N points away from the middle: his back */
  const off=(i,k)=>{i=clamp(round(i),0,n);const w=drW(i/n);return[X[i][0]+N[i][0]*w*k,X[i][1]+N[i][1]*w*k]},len=L[n],atL=l=>{let a=0,b=n;while(b-a>1){const m=a+b>>1;L[m]<l?a=m:b=m}return a};
  const body=[];for(let i=0;i<=n;i+=3)body.push(off(i,1));for(let i=n;i>=0;i-=3)body.push(off(i,-1));
  /* a soft shadow, so he lies on the slabs and not in them */g.save();g.translate(.10,.16);line(P,body,.34,LN(104,70),.35,true);g.restore();
  /* legs first, then the body over them */
  const fat=(p,w,t,ln)=>{const X=P.spl(p,18),A=[],B=[];X.forEach(([x,z],i)=>{const a=X[max(0,i-1)],b=X[min(18,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz)||1,u=i/18*(w.length-1),k=min(w.length-2,floor(u)),e=lerp(w[k],w[k+1],u-k);A.push([x-dz/l*e,z+dx/l*e]);B.push([x+dz/l*e,z-dx/l*e])});const O=A.concat(B.reverse());poly(P,O,ST(t));line(P,O,.065,ln||LN(t,200),1,true);return X};
  const leg=(t,k)=>{const i=round(t*n),b=off(i,k*.45),Nn=N[i],D=[Nn[0]*k,Nn[1]*k],f=[X[i+4][0]-X[i-4][0],X[i+4][1]-X[i-4][1]],l=hyp(...f),F=[f[0]/l,f[1]/l],to=(u,v)=>[b[0]+F[0]*u+D[0]*v,b[1]+F[1]*u+D[1]*v];
    for(let c=0;c<4;c++)P.brush(P.spl([to(-.70,.98+c*.05),to(-1.25-.1*c,1.0+.10*c),to(-1.75-.16*c,.72+.24*c)],8),.20,c%2?ST(196):GD(170),1,{tip:.05,head:1});
    const W=to(.78,1.66);for(const[u,v]of[[.95,-.38],[1.12,.06],[.86,.52],[-.42,.72]]){const m=[W[0]+F[0]*u*.55+D[0]*v*.55,W[1]+F[1]*u*.55+D[1]*v*.55],e=[W[0]+F[0]*u*1.25+D[0]*(v*1.05-.22),W[1]+F[1]*u*1.25+D[1]*(v*1.05-.22)];fat([W,[(W[0]+m[0])/2,(W[1]+m[1])/2],m],[.15,.13,.12],204);P.brush(P.spl([m,[(m[0]+e[0])/2+D[0]*.06,(m[1]+e[1])/2+D[1]*.06],e],8),.24,GD(200),1,{tip:.04,head:1})}
    const A=fat([to(-.10,-.1),to(-.62,.62),to(-.52,1.12),to(.12,1.36),W],[.62,.46,.32,.22,.24],204);for(let q2=3;q2<15;q2+=2){const c=A[q2];line(P,Array.from({length:6},(_,j)=>[c[0]+cos(j*.5+q2)*.13,c[1]+sin(j*.5+q2)*.13]),.036,LN(196,120),.7)}};
  leg(.31,1);leg(.375,-1);leg(.735,1);leg(.81,-1);
  /* fin along the back */
  for(let l=1.2;l<len-1.5;l+=.62){const i=atL(l),w=drW(i/n),h=.24+.40*w,a=off(i-3,.92),b=off(i+5,.92),c=off(i,1),e=[c[0]+N[i][0]*h-(b[0]-a[0])*.9,c[1]+N[i][1]*h-(b[1]-a[1])*.9];poly(P,P.spl([a,[(a[0]+e[0])/2+N[i][0]*.05,(a[1]+e[1])/2+N[i][1]*.05],e,[(b[0]+e[0])/2+N[i][0]*.14,(b[1]+e[1])/2+N[i][1]*.14],b],12),ST(92),1);line(P,P.spl([a,e,b],10),.04,GD(110),1)}
  /* tail: a brush that has just been washed */
  for(let k=-3;k<=3;k++){const b=X[2],d=[X[0][0]-X[6][0],X[0][1]-X[6][1]],l=hyp(...d),u=[d[0]/l,d[1]/l],v=[-u[1],u[0]],m=1.5-.22*abs(k);P.brush(P.spl([b,[b[0]+u[0]*m*.5+v[0]*k*.17,b[1]+u[1]*m*.5+v[1]*k*.17],[b[0]+u[0]*m*1.05+v[0]*(k*.32+.25*sin(k*2)),b[1]+u[1]*m*1.05+v[1]*(k*.32+.25*sin(k*2))]],12),.22,k%2?ST(200):GD(170),1,{tip:.06,head:1})}
  poly(P,body,ST(204));
  g.save();P.path(body);g.clip();
  /* belly on the inner side */{const b=[];for(let i=0;i<=n;i+=3)b.push(off(i,-.42));for(let i=n;i>=0;i-=3)b.push(off(i,-1.15));poly(P,b,ST(166));for(let l=.6;l<len;l+=.44){const i=atL(l);line(P,[off(i,-.42),off(i+2,-.75),off(i+1,-1.05)],.045,LN(150,160),.8)}line(P,Array.from({length:n/3|0},(_,i)=>off(i*3,-.42)),.05,LN(170,180),.9)}
  /* scales */for(let l=.8,r=0;l<len-.2;l+=.36,r++){const i=atL(l),w=drW(i/n);for(let k=0;k<4;k++){const v=-.24+(k+(r%2)*.5)*.36;if(v>1)continue;const c=off(i,v),d=[N[i][1]*-1,N[i][0]],e=.21*min(1,w);P.c.beginPath();const A=[];for(let j=0;j<=6;j++){const b=-1.35+j*.45;A.push([c[0]+d[0]*cos(b)*e*1.1+N[i][0]*sin(b)*e,c[1]+d[1]*cos(b)*e*1.1+N[i][1]*sin(b)*e])}line(P,A,.036,LN(196,130),.75)}}
  g.restore();
  line(P,body,.085,LN(196,215),1,true);line(P,Array.from({length:n/3|0},(_,i)=>off(i*3,.80)),.045,GD(200),1);
  /* the head, in its own frame: x forward, y towards his back */
  const e=X[n],u=[X[n][0]-X[n-6][0],X[n][1]-X[n-6][1]],ul=hyp(...u),A=atan2(u[1],u[0]);g.save();g.translate(e[0],e[1]);g.rotate(A+.10);g.scale(1.28,-1.28*Math.sign(N[n][0]*-u[1]/ul*-1+N[n][1]*u[0]/ul*-1)||1.28);
  const H=(p,m=30)=>P.spl(p,m),hair=(a,b,c,w,col)=>P.brush(H([a,b,c],16),w,col,1,{tip:.05,head:1});
  /* mane */for(let i=0;i<9;i++){const k=i/8;hair([-.35-k*.5,.55-k*1.25],[-1.5-.3*sin(i*2),1.25-k*2.2],[-2.7-.5*sin(i*1.7+1),1.05+.5*cos(i*1.3)-k*2.3],.30,i%2?ST(150):GD(180))}
  /* horn */for(const[d,t]of[[.18,186],[0,214]]){P.brush(H([[-.25+d,.60],[-.9+d,1.30],[-1.7+d,1.45],[-2.25+d,1.95]],18),.30,ST(t),1,{tip:.2,head:1});P.brush(H([[-1.05+d,1.32],[-1.15+d,1.8],[-1.45+d,2.15]],12),.20,ST(t),1,{tip:.1,head:1});line(P,H([[-.25+d,.66],[-.9+d,1.36],[-1.7+d,1.52],[-2.25+d,1.97]],16),.045,GD(t),1)}
  /* lower jaw, beard */for(let i=0;i<5;i++)hair([.25+i*.22,-.55],[.05+i*.12,-1.05],[-.55+i*.10,-1.55-.12*i],.17,i%2?GD(180):ST(196));
  const jaw=H([[-.7,-.15],[.2,-.18],[.85,-.38],[1.35,-.34],[1.55,-.52],[1.25,-.74],[.5,-.78],[-.35,-.72],[-.9,-.55]],40);poly(P,jaw,ST(190));line(P,jaw,.06,LN(180,215),1,true);
  poly(P,H([[.05,.02],[.75,-.10],[1.30,-.22],[1.15,-.34],[.6,-.36],[.1,-.18]],20),ST(60));P.brush(H([[.3,-.16],[.85,-.25],[1.45,-.08],[1.75,-.22]],12),.15,ST(170),1,{tip:.2,head:1});
  const top=H([[-.95,-.35],[-.9,.45],[-.45,.80],[.05,.72],[.30,.52],[.75,.46],[1.20,.62],[1.55,.52],[1.70,.24],[1.52,.02],[1.05,.06],[.55,-.02],[.10,.06],[-.35,-.20]],54);poly(P,top,ST(214));line(P,top,.07,LN(200,225),1,true);
  for(let i=0;i<5;i++)poly(P,[[.45+i*.21,.02],[.52+i*.21,-.16],[.60+i*.21,.03]],ST(240));
  line(P,H([[1.62,.36],[1.46,.42],[1.38,.30],[1.48,.24]],10),.05,LN(210,220),1);
  P.dab(.22,.36,.23,.17,.1,ST(240),1);P.dab(.27,.35,.09,.11,0,[240,40,0],1);line(P,H([[-.08,.40],[.18,.58],[.50,.42]],10),.10,GD(180),1);
  for(let i=0;i<3;i++)line(P,H([[-.75+i*.18,.30-i*.02],[-.62+i*.18,.05],[-.70+i*.18,-.20]],8),.045,LN(200,140),.8);
  /* whiskers */hair([1.45,.30],[2.35,1.05],[1.85,1.95],.11,GD(200));hair([1.40,.08],[2.3,-.75],[1.7,-1.75],.11,GD(200));
  g.restore();
  /* the pearl and the fire around it */
  const[px,pz]=at(-.02,12.7);for(let i=0;i<7;i++){const a=i/7*TAU+.3;P.brush(P.spl([[px+cos(a)*.7,pz+sin(a)*.7],[px+cos(a+.35)*1.25,pz+sin(a+.35)*1.25],[px+cos(a+.95)*1.55,pz+sin(a+.95)*1.55]],10),.36,i%2?GD(170):ST(196),1,{tip:.06,head:1})}
  P.dab(px,pz,.80,.80,0,ST(232),1);P.enso(px,pz,.80,.07,1,{c:GD(230),sq:1,dry:0});P.enso(px-.08,pz-.08,.42,.05,1,{c:LN(230,120),sq:1,tn:.6,dry:0})}
/* a cloud with a tail, lying on the floor. d: the way the tail goes */
function cloudlet(P,x,z,s,a,d=1){const g=P.c;g.save();g.translate(x,z);g.rotate(a);g.scale(s*d,s);const o=P.spl([[-2.2,.30],[-1.1,.12],[-.95,-.35],[-.45,-.62],[.05,-.42],[.45,-.72],[.98,-.45],[1.05,0],[.7,.32],[-.2,.36],[-1.2,.38],[-2.2,.30]],50);poly(P,o,ST(160));line(P,o,.055/s,LN(150,150),.9);for(const[u,v,e,k]of[[-.45,-.18,.36,1],[.52,-.22,.40,-1]])line(P,Array.from({length:22},(_,i)=>{const t=i/21,b=PI*.95+k*t*7.2,q=e*(1-t*.84);return[u+cos(b)*q,v+sin(b)*q]}),.05/s,LN(150,140),.9);g.restore()}
/* pictures of the sky: a few are real, the rest are what Taibai Jinxing drew when nobody looked. r,a in ring units, joined in order unless told otherwise */
const STARS=[
 {a:.02,p:[[-.24,20.7],[-.175,19.9],[-.125,19.55],[-.07,18.95],[-.055,18.05],[.045,17.95],[.075,18.95]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],b:[0,1,2,4,5,6]},
 {a:.78,p:[[-.13,18.1],[-.06,18.8],[.02,18.2],[.09,19.2],[.03,20.2],[-.07,20.5]]},{a:1.42,p:[[-.16,20.4],[-.09,19.5],[0,19.9],[.07,18.9],[.15,18.5],[.10,20.6]]},{a:2.06,p:[[-.1,18],[-.1,19.4],[0,20.6],[.1,19.4],[.1,18]],l:[[0,1],[1,2],[2,3],[3,4],[4,0]]},{a:2.75,p:[[-.17,19.2],[-.08,18.3],[0,19.3],[.08,18.3],[.17,19.2]]},
 {a:3.42,p:[[-.13,20.6],[-.05,20.0],[-.07,18.7],[.05,18.1],[.12,19.2],[.03,20.0]]},{a:4.08,p:[[-.15,18.2],[-.05,18.5],[.05,18.2],[.15,18.6],[0,20.4]],l:[[0,1],[1,2],[2,3],[1,4],[2,4]]},{a:4.75,p:[[-.14,19.9],[-.04,20.5],[.04,19.3],[-.03,18.2],[.13,18.0]]},{a:5.45,p:[[-.13,18.3],[-.11,19.9],[-.01,20.6],[.1,20.0],[.13,18.6],[.01,19.2]]}];
const S0=25.6;
function whole(){
  const W=2048,c=canvas(W,W),P=painter(c,81),g=P.c,q=P.rnd,s=P.s=W/(S0*2);g.fillStyle=css(ST(128));g.fillRect(0,0,W,W);g.setTransform(s,0,0,s,S0*s,S0*s);
  /* the road of stars: a deeper ring */for(const[w,al]of[[4.0,1]]){g.beginPath();g.arc(0,0,19.36,0,TAU);g.strokeStyle=css(ST(104),al);g.lineWidth=w;g.stroke()}
  for(let i=0;i<150;i++){const a=q()*TAU,r=17.6+q()*3.5,e=.025+q()*q()*.05;P.dab(...at(a,r),e,e,0,GD(108),.75)}
  for(const f of STARS){const X=f.p.map(([a,r])=>at(f.a+a,r)),L=f.l||X.slice(1).map((_,i)=>[i,i+1]);for(const[i,j]of L){const a=X[i],b=X[j],l=hyp(b[0]-a[0],b[1]-a[1]),k=.30/l;line(P,[[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],[lerp(b[0],a[0],k),lerp(b[1],a[1],k)]],.05,GD(116),.75)}X.forEach((p,i)=>{const e=.13+.06*((i*7)%3);P.dab(p[0],p[1],e+.11,e+.11,0,ST(150),1);P.dab(p[0],p[1],e,e,0,GD(200),1)})}
  /* clouds in the bays of the dragon */
  for(let i=0;i<11;i++){const a=DT[0]+.25+i*.455;if(a>DT[1]-.35)break;const o=drR(a)>12.85?-1:1,r=12.85+o*(2.35+.2*sin(i*3));cloudlet(P,...at(a,r),.80+.12*(i%3),a+(o>0?0:PI)*0,i%2?1:-1)}
  for(const[a,r,k]of[[.30,10.9,1],[.34,14.9,-1],[-.27,15.6,1],[-.05,10.4,-1]])cloudlet(P,...at(a,r),.72,a,k);
  dragon(P);return c}

/* ================================================================ how the hours look. All of it goes over into the next one softly */
const LOOK=[
 {/* morning: gold in the clouds */
  mood:{bg:"#fff9ee",sky:"#fff6e4",ground:"#9a8a74",sun:"#fff0cc",tint:"#ffffff",lift:"#000000",hemi:.62,sunI:1.18,sat:1.04,con:1.03,vig:.30,bloom:.5,dusk:.40,sunDir:[-.55,1,.42]},
  c:{A:"#efe9d4",B:"#dbe2cc",hi:"#fffcf2",lo:"#9dbcab",gold:"#c9ab66",ink:"#5a6a58",lamp:"#ffe2a8",deep:"#f6c67c",shade:"#f3cf9e",lit:"#fffaec",rim:"#c08c56",pic:"#ffffff",mist:"#ffe6be",glow:"#ffe08c",disc:"#fff3c4",mote:"#ffd9cf"},
  n:{lampK:.18,star:0,fire:.55,mistK:.16,gx:-30,gz:-66,gr:30,gk:.75,disk:1,petal:1,spark:0,dust:0,bow:.95,cs:.09}},
 {/* noon: clear jade */
  mood:{bg:"#fafff8",sky:"#f6fff8",ground:"#7e9488",sun:"#fffbe8",tint:"#fdfffe",lift:"#000000",hemi:.66,sunI:1.2,sat:1.06,con:1.04,vig:.26,bloom:.45,dusk:.36,sunDir:[.18,1,.32]},
  c:{A:"#dcefe0",B:"#bfe0d2",hi:"#fbfff8",lo:"#78b4a4",gold:"#c4ae6c",ink:"#3a665e",lamp:"#fff2c8",deep:"#4aa8c4",shade:"#a6d4de",lit:"#fcffff",rim:"#4f94a8",pic:"#ffffff",mist:"#e4f6f6",glow:"#ffffff",disc:"#fffef0",mote:"#ffc8d4"},
  n:{lampK:.08,star:0,fire:.5,mistK:.10,gx:-8,gz:-74,gr:26,gk:.35,disk:.35,petal:1,spark:0,dust:0,bow:.95,cs:.11}},
 {/* dusk: below, Laojun has opened the furnace. The stone stays cool */
  mood:{bg:"#fff6f6",sky:"#ffeadc",ground:"#80646a",sun:"#ffdcb8",tint:"#fff6f4",lift:"#04000a",hemi:.60,sunI:1.12,sat:1.05,con:1.05,vig:.42,bloom:.6,dusk:.50,sunDir:[-.82,.95,.12]},
  c:{A:"#c4c1d8",B:"#aaacca",hi:"#f0ecf6",lo:"#7a7cac",gold:"#d9cba6",ink:"#3a365e",lamp:"#ffdcae",deep:"#4a2260",shade:"#87487c",lit:"#f3a596",rim:"#4a2050",pic:"#e4c2cc",mist:"#a85480",glow:"#ff8238",disc:"#ff7040",mote:"#ffa060"},
  n:{lampK:.75,star:.15,fire:1.25,mistK:.24,gx:33,gz:-50,gr:22,gk:.95,disk:1,petal:.25,spark:1,dust:0,bow:.90,cs:.08}},
 {/* night: the stars are below as well */
  mood:{bg:"#f2f5ff",sky:"#dfe6ff",ground:"#4c5470",sun:"#e6ecff",tint:"#e6ebff",lift:"#00020c",hemi:.60,sunI:1.08,sat:1.02,con:1.06,vig:.50,bloom:.7,dusk:.62,sunDir:[.5,1,-.18]},
  c:{A:"#949db6",B:"#7f89a4",hi:"#d6dcea",lo:"#596482",gold:"#d6dff0",ink:"#1e2642",lamp:"#ffe4b0",deep:"#080e2c",shade:"#1c2a5a",lit:"#5a70ac",rim:"#90a6e0",pic:"#7e8cc4",mist:"#1c285a",glow:"#a8bcf8",disc:"#fbf6e0",mote:"#dfe8ff"},
  n:{lampK:1,star:1,fire:1.0,mistK:.24,gx:-30,gz:-66,gr:20,gk:.40,disk:1,petal:.12,spark:.12,dust:1,bow:.62,cs:.05}}];
const CK=Object.keys(LOOK[0].c),NK=Object.keys(LOOK[0].n),MC=["bg","sky","ground","sun","tint","lift"],MN=["hemi","sunI","sat","con","vig","bloom","dusk"];
const made=LOOK.map(l=>({c:Object.fromEntries(CK.map(k=>[k,lin(l.c[k])])),n:l.n,m:Object.assign(Object.fromEntries(MC.map(k=>[k,lin(l.mood[k])])),l.mood.sunDir&&{sunDir:new T.Vector3(...l.mood.sunDir).normalize().toArray()},Object.fromEntries(MN.map(k=>[k,l.mood[k]])))}));

/* ================================================================ materials */
const q9="const float SA=6.2831853/9.;";
function floorMat(V,tS,tW){
  const m=new T.MeshLambertMaterial();
  LAMB(m,Object.assign({tS:{value:tS},tW:{value:tW}},V),s=>{
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>","#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+q9+`uniform float uT,nlampK,nstar,ncs;uniform vec3 cA,cB,chi,clo,cgold,cink,clamp_;uniform vec4 uPl[3];uniform sampler2D tS,tW,tNoise;varying vec3 vW;float h1(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}`)
     .replace("#include <lights_fragment_begin>",`vec2 w=vW.xz;vec4 pt=texture2D(tPaper,w*.165),p2=texture2D(tPaper,w*.047+.2);
      /* the hand that drew it was not a ruler */vec2 p=w+(vec2(pt.r,p2.g)-.5)*.055;float r=length(p),a=atan(p.x,-p.y),k=floor(a/SA+.5),b=k*SA;vec2 d=vec2(sin(b),-cos(b)),e=vec2(cos(b),sin(b));
      vec2 dx=dFdx(w),dy=dFdy(w),sc=vec2(1./${SX.toFixed(1)},-1./${(SZ*2).toFixed(1)});vec3 s=texture2DGradEXT(tS,vec2(dot(p,d),dot(p,e))*sc+vec2(0.,.5),vec2(dot(dx,d),dot(dx,e))*sc,vec2(dot(dy,d),dot(dy,e))*sc).rgb;
      vec3 o=texture2D(tW,vec2(p.x,-p.y)/${(S0*2).toFixed(1)}+.5).rgb;float cv=smoothstep(.035,.09,abs(o.g-.502)),rs=r<17.2||r>21.4?1.:.72;
      float tn=(s.g-.502)*(1.-cv)+(o.g-.502),ln=max(s.r*(1.-cv*.88)*rs,o.r),gd=max(s.b*(1.-cv),o.b);
      /* every slab is a piece of its own */float j=floor((r-${R0})/${DR}),n=(j+1.)*9.;float id=floor((a+SA*.5)/6.2831853*n+.0001);id=j<0.?0.:mod(id,n);float h=h1(vec2(id,j+3.)),h2=h1(vec2(j*7.1,id+1.7));
      vec3 c=mix(cA,cB,clamp(.10+.62*h+.22*(p2.r-.5)+.10*mod(j,2.),0.,1.))*(1.+(h2-.5)*.075);vec4 nz=texture2D(tNoise,w*.045+h*vec2(3.,5.));c=mix(c,chi,smoothstep(.62,.80,nz.r)*.28);c=mix(c,clo,smoothstep(.10,.0,nz.b)*.10);
      c=tn>0.?mix(c,chi,min(1.,tn*1.55)):mix(c,clo,min(1.,-tn*1.9));
      /* gold laid into the stone. Now and then a light goes over it, from the middle to the edge */float sw=r-mod(uT*2.6,64.)+6.;sw=exp(-sw*sw*.30);c=mix(c,cgold*(.86+.30*smoothstep(.35,.75,pt.b)+.34*sw),gd*.88);c=mix(c,cink,ln*.62);
      c*=1.+(pt.r-.52)*.16;c*=1.-ncs*smoothstep(.46,.66,texture2D(tNoise,w*.012+vec2(uT*.0035,uT*.0012)).r);
      /* shadow */float sh=1.-inkShade(pt.r,5.),t=smoothstep(.22,.62,sh+(pt.g-.5)*.34);c*=mix(vec3(1.),vec3(.56,.585,.67),t*.92);c*=1.-t*(1.-t)*.36;c*=1.-.26*smoothstep(23.4,25.,r);
      vec3 col=min(c,uPap)*${NB.render.ink.PK.toFixed(2)};
      /* lamps: nine at the rim, a few that stand around */float a9=(fract(a/SA)-.5)*SA*r*step(8.,r);{float q=(r-24.4)*(r-24.4)+a9*a9;float g=exp(-q*.16)*.55;for(int i=0;i<3;i++){vec2 v=w-uPl[i].xy;g+=uPl[i].z*exp(-dot(v,v)*.22);}col+=col*mix(clamp_,vec3(1.),.35)*g*nlampK*1.0;col=min(col,uPap*${NB.render.ink.PK.toFixed(2)});}
      if(nstar>.01){float z=smoothstep(17.3,17.6,r)*smoothstep(21.4,21.1,r),k2=smoothstep(.55,.95,o.b)*z;float tw=.55+.45*sin(uT*1.7+dot(w,vec2(1.9,1.3)));col+=vec3(.20,.24,.34)*k2*tw*nstar;}
      col+=c*inkSpell(-vViewPosition,normalize(normal))*.95;`).replace(OUT,"vec3 outgoingLight=col+totalEmissiveRadiance;")});
  m.customProgramCacheKey=()=>"nbterrace";return m}

/* everything outside in one picture. aK.x: 0 the sea of clouds, 1 a painted place, 2 a cloud, 3 light of a lamp, 4 rainbow, 5 sun and moon, 6 fire, 7 a crane. aK.y strength, aK.z its own number, aK.w how far away it feels */
function farMat(V,tA){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:Object.assign({tA:{value:tA}},V,{uT:U.uT,tNoise:U.tNoise,tPaper:U.tPaper,uPap:U.uPap}),
  vertexShader:`attribute vec4 aK;attribute vec2 aO;uniform float uT;varying vec2 v;varying vec4 k;varying vec3 w;void main(){v=uv;k=aK;vec3 p=position;vec2 o=aO;float t=aK.x;
    if(t>1.5&&t<2.5){p.x+=sin(uT*.035+aK.z*6.3)*3.2;p.z+=cos(uT*.028+aK.z*11.)*1.2;p.y+=sin(uT*.17+aK.z*17.)*.16;}
    if(t>6.5){float a=uT*.055*(.8+.4*fract(aK.z*7.))+aK.z*6.2832,R=33.+7.*fract(aK.z*3.7);p=vec3(-R*.25+sin(a)*R*1.25,-9.-5.*fract(aK.z*5.3),-22.-cos(a)*R*.62);float f=cos(a)>0.?1.:-1.;o.x*=f;o.y*=.62+.38*sin(uT*(3.1+aK.z)+aK.z*20.)*smoothstep(-.2,.6,sin(uT*.31+aK.z*9.));o+=vec2(0.,o.x*.12*f);}
    vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);p+=X*o.x+Y*o.y;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:q9+`uniform float uT,nlampK,nstar,nfire,nmistK,ngx,ngz,ngr,ngk,ndisk,nbow;uniform vec3 clamp_,cdeep,cshade,clit,crim,cpic,cmist,cglow,cdisc,uPap;uniform sampler2D tA,tNoise,tPaper;varying vec2 v;varying vec4 k;varying vec3 w;
   float h1(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
   vec3 bow(float x){x=x*6.;vec3 a=vec3(.93,.52,.58),b=vec3(.97,.72,.52),c=vec3(.98,.90,.58),d=vec3(.60,.84,.62),e=vec3(.48,.80,.88),f=vec3(.52,.62,.90),g=vec3(.72,.56,.88);return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):x<4.?mix(d,e,x-3.):x<5.?mix(e,f,x-4.):mix(f,g,x-5.);}
   float warm(vec2 p){vec2 d=(p-vec2(ngx,ngz))/ngr;return clamp(exp(-dot(d,d)*1.4)*ngk*(.92+.08*sin(uT*2.3)*sin(uT*1.1)),0.,1.);}
   void main(){vec4 o=vec4(0.);
    if(k.x<.5){/* sea of clouds, row behind row, each with a lit back and a brush line */
      vec2 p=w.xz;vec4 g=texture2D(tPaper,p*.05);vec3 c=cdeep;vec2 dr=vec2(uT*.0009,0.);
      if(nstar>.01){for(int i=0;i<2;i++){vec2 q=p*(i==0?.55:.30),f=floor(q);float h=h1(f+float(i)*9.);vec2 u=fract(q)-.5-vec2(h1(f+3.),h1(f+7.))*.6+.3;float b=smoothstep(.16*h*h+.05,0.,length(u))*step(.35,h);c+=vec3(.55,.62,.80)*b*(.5+.5*sin(uT*(1.+h*2.)+h*50.))*nstar;}
        float mw=(p.x*.35+p.y+58.+7.*(texture2D(tNoise,p*.013).r-.5));c+=(vec3(.16,.19,.34)*exp(-mw*mw*.012)*(.5+texture2D(tNoise,p*.06).g))*nstar;}
      float wr=warm(p);c=mix(c,cglow,wr*.55);
      for(int i=0;i<4;i++){float f=float(i);vec2 q=p*vec2(.0125,.030)*(1.-f*.13)+vec2(f*.37,f*.21)+dr*(1.+f*.8);float n=texture2D(tNoise,q).r*.68+texture2D(tNoise,q*vec2(2.7,2.3)+.4).g*.32,n1=texture2D(tNoise,q+vec2(0.,.055)).r*.68+texture2D(tNoise,(q+vec2(0.,.055))*vec2(2.7,2.3)+.4).g*.32;
        float th=.57-f*.022+nstar*.05,a=smoothstep(th,th+.05,n);float up=clamp((n-n1)*5.+.55,0.,1.);vec3 cc=mix(cshade,clit,up*(.55+.15*f));cc=mix(cc,cglow,wr*(.20+.55*up));float l=(1.-smoothstep(.0,.012,abs(n-th-.026)))*smoothstep(.42,.60,texture2D(tPaper,p*vec2(.021,.027)+f*.3).a+(g.g-.5)*.2);cc=mix(cc,crim,l*.55);c=mix(c,cc,a*(.80+.05*f));}
      o=vec4(min(c,uPap),1.);}
    else if(k.x<1.5){vec4 t=texture2D(tA,v);vec3 c=t.rgb/max(t.a,.02)*cpic;c=mix(c,cmist,clamp(nmistK*k.w+.55*smoothstep(.30,.0,k.z),0.,1.));c=mix(c,cglow,warm(w.xz)*.16);float a=t.a*k.y*smoothstep(.02,.20,k.z);o=vec4(c*a,a);}
    else if(k.x<2.5){vec4 t=texture2D(tA,v);float a=t.a*k.y;vec3 d=t.rgb/max(t.a,.02);vec3 c=mix(cshade,clit,clamp(pow(d.r,.72)*1.05-.04,0.,1.));c=mix(c,cglow,warm(w.xz)*(.08+.50*d.r));c=mix(c,crim,d.g*(.70-.35*k.w));c=mix(c,mix(cshade,clit,.35),k.w*.42);o=vec4(c*a,a);}
    else if(k.x<3.5){float d=length(v-.5)*2.,a=max(0.,1.-d);a*=a;a*=k.y*nlampK;o=vec4(clamp_*a*.85,a*.35);}
    else if(k.x<4.5){vec4 g=texture2D(tPaper,vec2(v.x*1.3,v.y*4.));float e=smoothstep(0.,.035,v.x)*smoothstep(1.,.965,v.x);vec3 c=bow(clamp(v.x+(g.r-.5)*.03,0.,1.));float s=abs(fract(v.x*7.)-.5);c=mix(c,vec3(1.),.34*smoothstep(.40,.5,s));c*=nbow*(1.+(g.b-.5)*.25);c=mix(c,vec3(1.,.97,.88)*nbow,(1.-e)*.8);float fl=smoothstep(.70,.98,texture2D(tNoise,vec2(v.x*1.1+k.z,v.y*2.2-uT*.10)).g*1.35);c+=fl*.18;float a=k.y*(.80+.12*fl)*smoothstep(1.,.62,v.y)*smoothstep(0.,.02,v.y);o=vec4(c*a,a);}
    else if(k.x<5.5){vec2 q=(v-.5)*2.;float d=length(q),a=smoothstep(.60,.585,d);float n=texture2D(tNoise,q*.35+.3).r;vec3 c=cdisc*(1.-.16*smoothstep(.45,.62,n)*nstar);c=mix(c,crim,smoothstep(.025,.0,abs(d-.575))*.35);c=min(c,uPap*.96);float gl=max(0.,1.-d);gl*=gl;o=vec4(c*a*ndisk+cdisc*gl*.42*ndisk*(1.-a),max(a*ndisk,gl*.12));}
    else if(k.x<6.5){vec2 q=v;q.x+=(texture2D(tNoise,vec2(v.x*3.,v.y*2.-uT*.8)).r-.5)*.010*k.z;vec4 t=texture2D(tA,q);float a=t.a*k.y*min(1.,nfire)*(.82+.18*sin(uT*7.)*sin(uT*4.7));o=vec4(t.rgb/max(t.a,.02)*a*(.75+.5*nfire),a);}
    else{vec4 t=texture2D(tA,v);float a=t.a*k.y;o=vec4(t.rgb*cpic*k.y,a);}
    gl_FragColor=vec4(o.rgb*.5,o.a);}`})}

/* what floats around the hero: petals by day, sparks of the furnace beyond the rim at dusk, dust of stars at night, and the light of the lamps that stand on the floor */
function airMat(V){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:Object.assign({uAt:{value:new T.Vector2()}},V,{uT:U.uT}),
  vertexShader:`attribute vec4 aR;attribute float aK;uniform float uT,npetal,nspark,ndust,nlampK;uniform vec2 uAt;uniform vec4 uPl[3];varying vec2 v;varying float a,s,kk;
   void main(){v=uv-.5;kk=aK;float t=uT*(.7+.6*aR.w);vec4 m;s=1.;
    if(aK>2.5){int i=int(aR.x+.5);vec4 l=uPl[i];a=l.z*nlampK;m=viewMatrix*vec4(l.x,1.15,l.y,1.);m.xy+=v*3.4;}
    else{vec3 B=vec3(40.,9.,34.),V=aK<.5?vec3(.62,-.55,.16):aK<1.5?vec3(.3,1.05,-.1):vec3(.10,.07,.05);vec3 p=aR.xyz*B+V*t;p.xz-=uAt;p=mod(p,B);float y=p.y/B.y;p.xz+=uAt-B.xz*.5;p.x+=sin(t*1.3+aR.w*50.)*.6;p.z+=cos(t*1.1+aR.w*31.)*.5;
     float r=length(p.xz);if(aK<.5){a=npetal*smoothstep(0.,.10,y)*smoothstep(1.,.8,y);p.y-=.1;}else if(aK<1.5){p.y=p.y*1.6-6.;a=nspark*smoothstep(25.6,27.,r)*smoothstep(0.,.2,y)*smoothstep(1.,.6,y);}else{a=ndust*(.35+.65*(.5+.5*sin(uT*(1.5+aR.w*3.)+aR.w*60.)))*smoothstep(0.,.15,y)*smoothstep(1.,.7,y);p.y+=.2;}
     float z=(aK<.5?.105:aK<1.5?.10:.075)*(.6+.9*fract(aR.w*7.3));if(aK<.5){float A=t*2.1+aR.w*20.,C=t*1.4+aR.w*9.;vec3 X=vec3(cos(A),sin(A)*.6,sin(A)*.8)*z,Y=vec3(-sin(C)*.5,cos(C),sin(C)*.86)*z*1.4;m=viewMatrix*vec4(p+X*v.x*2.+Y*v.y*2.,1.);s=.72+.28*abs(cos(A));}else{m=viewMatrix*vec4(p,1.);m.xy+=v*z*2.;}}
    if(a<.004)m=vec4(9.,9.,9.,1.);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform vec3 cmote,clamp_;varying vec2 v;varying float a,s,kk;void main(){float d=length(v)*2.;if(kk<.5){float l=1.-abs(v.y)*2.;if(abs(v.x)*2.>l*l*.2+l*.62)discard;gl_FragColor=vec4(cmote*s*.5*a,a);}else if(kk<1.5){float g=max(0.,1.-d);gl_FragColor=vec4(cmote*(g*g*1.4+smoothstep(.45,.2,d)*1.6)*a,0.);}else if(kk<2.5){float g=max(0.,1.-d);gl_FragColor=vec4(cmote*.5*(g*g*.7+smoothstep(.3,.1,d))*a,0.);}else{float g=max(0.,1.-d);g*=g*a;gl_FragColor=vec4(clamp_*g*.30,g*.10);}}`})}

/* ================================================================ the far pictures: one sheet, painted once */
const AT=2048,CELL={hall:[0,0,1024,768,16],garden:[1024,0,1024,768,16],gate:[0,768,1024,768,16],oven:[1024,768,768,768,12],crane:[1792,768,256,256,4],crane2:[1792,1024,256,256,4],fire:[1792,1280,256,256,4],c0:[0,1536,1024,512,16],c1:[1024,1536,512,256,8],c2:[1536,1536,512,256,8],c3:[1024,1792,512,256,8],c4:[1536,1792,512,256,8]};
function pictures(){
  const c=canvas(AT,AT),P=painter(c,303),g=P.c,q=P.rnd,F=(p,c,al)=>poly(P,p,rgb(c),al);
  const cell=(k,f,fy=.985)=>{const[x,y,w,h,u]=CELL[k],s=P.s=w/u;g.setTransform(1,0,0,1,0,0);g.save();g.beginPath();g.rect(x+2,y+2,w-4,h-4);g.clip();g.setTransform(s,0,0,s,x+w/2,y+h*fy);f(u/2,h/s);g.restore()};
  const L=(p,w,c,al=1)=>line(P,p,w,rgb(c),al),box=(x,y,w,h,c)=>F([[x-w/2,y],[x+w/2,y],[x+w/2,y-h],[x-w/2,y-h]],c);
  /* a roof seen from the front: eaves that lift, tiles, a ridge with its two fishes */
  const roof=(x,y,w,h,c,d,o={})=>{const e=w*.5,O=P.spl([[x-e*1.16,y-h*.26],[x-e*.98,y-h*.02],[x-e*.5,y+h*.07],[x,y+h*.09],[x+e*.5,y+h*.07],[x+e*.98,y-h*.02],[x+e*1.16,y-h*.26]],30),k=o.k??.58,M=O.concat([[x+e*(k+.14),y-h*.62],[x+e*k,y-h],[x-e*k,y-h],[x-e*(k+.14),y-h*.62]]);
    F(O.map(p=>[p[0],p[1]+h*.13]).concat([[x+e*.9,y-h*.2],[x-e*.9,y-h*.2]]),o.under||"#5c3a44");F(M,c);const n=round(w*2.6);for(let i=-n;i<=n;i++){const u=i/n;L([[x+u*e*1.02,y+h*.08-h*.16*u*u*u*u*1.4],[x+u*e*(k+.10),y-h*.60],[x+u*e*k*.98,y-h*.97]],.035,d,.75)}
    L(O,.09,o.rim||"#f6d884");L([[x-e*k,y-h],[x+e*k,y-h]],.16,o.rim||"#f0c860");for(const s of[-1,1]){L(P.spl([[x+s*e*k,y-h],[x+s*e*(k+.03),y-h*1.16],[x+s*e*(k-.05),y-h*1.24]],8),.13,o.rim||"#f0c860");L(P.spl([[x+s*e*k,y-h],[x+s*e*(k+.14),y-h*.62],[x+s*e*.98,y-h*.02],[x+s*e*1.16,y-h*.26]],16),.10,o.rim||"#f0c860")}
    L(M.concat([M[0]]),.045,"#3c2a34",.85)};
  const wall=(x,y,w,h,n,o={})=>{box(x,y,w,h,o.c||"#f2e2c4");box(x,y-h*.72,w,h*.28,o.t||"#3f8c94");L([[x-w/2,y-h*.72],[x+w/2,y-h*.72]],.05,"#f0c860");for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*w/n;box(X,y-h*.06,w/n*.56,h*.60,o.d||"#a84a40");for(let j=-1;j<2;j++)L([[X+j*w/n*.16,y-h*.08],[X+j*w/n*.16,y-h*.64]],.03,"#f4cf80",.9);L([[X-w/n*.28,y-h*.36],[X+w/n*.28,y-h*.36]],.03,"#f4cf80",.9)}for(let i=0;i<=n;i++)box(x-w/2+i*w/n,y,.17,h,o.p||"#b8443c");L([[x-w/2,y],[x+w/2,y],[x+w/2,y-h],[x-w/2,y-h],[x-w/2,y]],.045,"#3c2a34",.8)};
  const base=(x,y,w,h)=>{F([[x-w/2,y],[x+w/2,y],[x+w/2-.25,y-h],[x-w/2+.25,y-h]],"#f0ebdc");L([[x-w/2+.2,y-h],[x+w/2-.2,y-h]],.10,"#ffffff");const n=round(w*1.7);for(let i=0;i<=n;i++){const X=x-w/2+.3+i*(w-.6)/n;L([[X,y-h],[X,y-h-.30]],.07,"#ffffff");L([[X,y-.05],[X,y-h+.05]],.03,"#b8b4a4",.8)}L([[x-w/2+.2,y-h-.22],[x+w/2-.2,y-h-.22]],.05,"#ffffff");L([[x-w/2,y],[x+w/2,y]],.05,"#6c6a68",.8)};
  const steps=(x,y,w,h)=>{F([[x-w*.62,y],[x+w*.62,y],[x+w*.42,y-h],[x-w*.42,y-h]],"#faf6ea");const n=round(h/.15);for(let i=0;i<n;i++){const t=i/n,e=lerp(.62,.42,t)*w;L([[x-e,y-t*h],[x+e,y-t*h]],.03,"#a8a498",.9)}F([[x-w*.14,y],[x+w*.14,y],[x+w*.10,y-h],[x-w*.10,y-h]],"#8cc4bc");for(const s of[-1,1])L([[x+s*w*.62,y],[x+s*w*.42,y-h]],.10,"#e0dcc8")};
  const tree=(x,y,s,cs)=>{P.brush(P.spl([[x,y],[x+.10*s,y-.5*s],[x-.05*s,y-1.0*s]],10),.22*s,rgb("#6a4438"),1,{tip:.5});for(let i=0;i<34;i++){const a=q()*TAU,e=sqrt(q())*.86*s,u=cos(a)*e*1.15,v=sin(a)*e*.72;P.dab(x+u,y-1.35*s+v,.26*s,.19*s,q()*3,rgb(cs[clamp(floor((v/s+.72)/.5),0,2)]),1)}for(let i=0;i<7;i++){const a=q()*TAU,e=sqrt(q())*.72*s,X=x+cos(a)*e*1.1,Y=y-1.30*s+sin(a)*e*.6;P.dab(X,Y,.13*s,.13*s,0,rgb("#f47a70"),1);P.dab(X-.03*s,Y-.04*s,.06*s,.05*s,0,rgb("#ffd0b4"),1)}};
  const isle=(w,h,top,side,y=0)=>{const O=P.spl([[-w/2,y-h*.42],[-w*.40,y-h*.74],[-w*.18,y-h*.94],[w*.08,y-h],[w*.33,y-h*.86],[w/2,y-h*.46],[w*.42,y-h*.18],[w*.22,y-h*.02],[-w*.10,y+.02],[-w*.36,y-h*.12],[-w/2,y-h*.42]],50);F(O,side);F(O.map(([a,b])=>[a*.985,min(b,y-h*.30-(1-a*a/(w*w/4))*0)-.10]),top);return O};
  /* the hall where the dragon kings complain: three terraces, two roofs, more stairs than anybody needs */
  cell("hall",()=>{for(const s of[-1,1]){wall(s*5.9,-2.2,2.3,1.35,3);roof(s*5.9,-3.45,3.2,1.0,"#e2a83c","#a86a28");base(s*5.9,-1.2,3.0,1.0);wall(s*3.95,-4.6,1.5,1.0,2);roof(s*3.95,-5.5,2.2,.8,"#e2a83c","#a86a28")}
    base(0,0,12.4,.9);base(0,-.9,10.4,.9);base(0,-1.8,8.8,.8);wall(0,-2.6,7.0,2.0,7);roof(0,-4.45,9.0,1.35,"#ecb444","#ac7028",{k:.70});wall(0,-5.7,5.2,.85,7,{t:"#2f7c8c"});roof(0,-6.45,7.0,1.75,"#f2c050","#b47a2c",{k:.50});
    F([[-.75,-6.0],[.75,-6.0],[.75,-5.25],[-.75,-5.25]],"#28506c");L([[-.75,-6.0],[.75,-6.0],[.75,-5.25],[-.75,-5.25],[-.75,-6.0]],.08,"#f0c860");for(let i=-1;i<2;i++)L([[i*.4,-5.85],[i*.4,-5.4]],.09,"#f6dc90");
    steps(0,.0,2.6,2.6);for(const s of[-1,1]){/* a dragon on each pillar */box(s*4.55,-1.7,.34,3.3,"#f6f2e4");L(P.spl(Array.from({length:14},(_,i)=>[s*4.55+cos(i*1.25)*.24,-1.8-i*.23]),40),.13,"#5fb0a4");P.dab(s*4.55+.12,-4.95,.30,.22,0,rgb("#5fb0a4"),1);P.dab(s*4.55,-5.15,.40,.10,0,rgb("#ffffff"),1)}});
  /* three thousand peach trees. The first twelve hundred can be seen from here */
  cell("garden",()=>{const O=isle(14.6,5.6,"#9cc474","#6c9468");line(P,O,.07,rgb("#3c5a48"),.7);for(let i=0;i<9;i++)P.dab((q()-.5)*11,-2.2-q()*2.4,1.3+q(),.35+q()*.2,0,rgb(pick(["#b4d684","#84b068","#a8cc7c"])),.8);
    P.brush(P.spl([[1.2,-.5],[.2,-1.6],[1.4,-2.6],[.2,-3.6],[.9,-4.8]],30),.75,rgb("#f4e6c4"),1,{even:1});P.brush(P.spl([[-6.0,-1.6],[-3.6,-1.5],[-1.6,-.9],[-1.2,-.1]],24),.62,rgb("#78c4cc"),1,{even:1});P.brush(P.spl([[-5.8,-1.7],[-3.6,-1.62],[-1.7,-1.0]],20),.16,rgb("#e4faf6"),.9);
    wall(3.9,-4.55,2.0,1.0,3,{t:"#4c9c7c"});roof(3.9,-5.45,3.0,1.0,"#58a88c","#2c6a5c");
    const Q=[];for(let i=0;i<260&&Q.length<19;i++){const x=(q()-.5)*13.0,y=-.9-q()*4.5;if(abs(x)>6.4-abs(y+2.6)*.8||abs(x-.8)<.85||abs(x-3.9)<1.7&&y<-3.4||y>-1.9&&x<-.6)continue;if(Q.some(t=>hyp(t[0]-x,(t[1]-y)*1.9)<1.25))continue;Q.push([x,y])}Q.sort((a,b)=>a[1]-b[1]);for(const[x,y]of Q)tree(x,y,.98+q()*.30,pick([["#ffd8dc","#f8a8b8","#dc7c98"],["#ffe8e4","#fcbcc4","#e48ca4"],["#fff4f0","#ffd0d0","#f0a0b0"]]));
    /* somebody sits in one of them and eats */{const[x,y]=Q[floor(Q.length*.6)];P.dab(x+.35,y-2.2,.16,.20,0,rgb("#a86a34"),1);P.dab(x+.36,y-2.48,.14,.13,0,rgb("#f0c890"),1);P.brush(P.spl([[x+.25,y-2.05],[x-.05,y-1.8],[x-.20,y-2.05]],8),.06,rgb("#a86a34"),1)}});
  /* the southern gate, closed for the day. It did not help the last time */
  cell("gate",()=>{base(0,0,13.6,.9);for(const s of[-1,1]){box(s*5.3,-.9,2.5,3.4,"#c4d4dc");for(let i=0;i<5;i++)for(let j=0;j<4;j++)L([[s*5.3-1.2+j*.62+(i%2)*.3,-1.1-i*.66],[s*5.3-1.2+j*.62+(i%2)*.3+.5,-1.1-i*.66]],.04,"#7c94a4",.9);F([[s*5.3-.45,-.9],[s*5.3+.45,-.9],[s*5.3+.45,-2.1],[s*5.3,-2.6],[s*5.3-.45,-2.1]],"#4c6474");wall(s*5.3,-4.3,2.2,1.0,3,{t:"#3f78a4"});roof(s*5.3,-5.2,3.3,1.05,"#4c90b8","#2a5c80");L([[s*7.4,-.9],[s*7.4,-6.6]],.09,"#7a5444");F(P.spl([[s*7.4,-6.5],[s*6.7,-6.3],[s*6.35,-5.5],[s*6.7,-4.6],[s*7.4,-4.9]],16),"#e6a04c")}
    for(const x of[-3.4,-1.35,1.35,3.4]){box(x,-.9,.52,abs(x)<2?5.6:4.5,"#5aa898");L([[x-.13,-1.0],[x-.13,abs(x)<2?-6.3:-5.2]],.10,"#b4e4d4");box(x,-.75,.85,.45,"#f6f2e4")}box(0,-5.2,8.0,.62,"#2f6c8c");for(let i=0;i<14;i++)P.dab(-3.7+i*.57,-5.5,.16,.10,0,rgb("#f0c860"),1);
    for(const s of[-1,1])roof(s*2.55,-5.8,3.0,1.05,"#4c90b8","#2a5c80");box(0,-6.4,3.4,.5,"#2f6c8c");roof(0,-6.85,4.5,1.55,"#5aa4cc","#2c648c");
    F([[-.95,-5.05],[.95,-5.05],[.95,-4.25],[-.95,-4.25]],"#28405c");L([[-.95,-5.05],[.95,-5.05],[.95,-4.25],[-.95,-4.25],[-.95,-5.05]],.09,"#f0c860");for(let i=-1;i<2;i++)L([[i*.5,-4.9],[i*.5,-4.42]],.10,"#f6dc90");
    for(const s of[-1,1]){F([[s*.05,-.9],[s*1.05,-.9],[s*1.05,-4.15],[s*.05,-4.15]],"#b85048");for(let i=0;i<4;i++)for(let j=0;j<3;j++)P.dab(s*(.28+j*.28),-1.4-i*.75,.07,.07,0,rgb("#f6d884"),1)}steps(0,.05,3.4,.95);
    for(const s of[-1,1]){/* two guards. The left one is asleep */P.dab(s*2.35,-1.45,.26,.48,0,rgb("#6c7cb4"),1);P.dab(s*2.35+(s<0?.1:0),-2.08,.18,.18,0,rgb("#f4d0a8"),1);P.dab(s*2.35+(s<0?.1:0),-2.22,.22,.12,0,rgb("#e8b84c"),1);L([[s*2.75,-.95],[s*2.75,-3.0]],.07,"#7a5444");P.dab(s*2.75,-3.1,.08,.22,0,rgb("#e8eef4"),1)}});
  /* the furnace of the eight signs. Somebody was inside for forty-nine days and came out in a worse mood */
  const flames=(x,y,s,cs)=>{cs.forEach(([c,k],n)=>{for(let i=-3;i<=3;i++){const h=(2.2-.42*abs(i)+.3*sin(i*5+n))*s*k,X=x+i*.36*s;P.brush(P.spl([[X,y],[X+.16*s*sin(i*3+n),y-h*.45],[X-.10*s*sin(i*2),y-h*.8],[X+.14*s,y-h]],14),.66*s*k,rgb(c),1,{tip:.03,head:1.1})}})};
  cell("oven",()=>{base(0,0,9.4,.8);F(P.spl([[-3.9,-.85],[0,-.55],[3.9,-.85],[0,-1.35],[-3.9,-.85]],30),"#d8d4cc");
    for(const x of[-1.7,0,1.7]){P.brush(P.spl([[x*.85,-2.6],[x*1.25,-1.9],[x*1.12,-.75]],12),.62,rgb("#3c6c68"),1,{even:1});P.dab(x*1.12,-.80,.42,.20,0,rgb("#28504e"),1)}
    F(P.spl([[-2.2,-5.0],[-2.75,-4.2],[-2.7,-3.1],[-1.8,-2.3],[0,-2.05],[1.8,-2.3],[2.7,-3.1],[2.75,-4.2],[2.2,-5.0]],36),"#4f8c80");F(P.spl([[.4,-5.0],[2.2,-5.0],[2.75,-4.2],[2.7,-3.1],[1.8,-2.3],[.8,-2.1],[1.6,-3.4]],30),"#3a6c66");P.brush(P.spl([[-2.25,-4.5],[-2.4,-3.7],[-2.0,-2.9]],12),.26,rgb("#a4d8c4"),.8);
    F([[-2.72,-4.15],[2.72,-4.15],[2.72,-3.35],[-2.72,-3.35]],"#c89838");for(let i=0;i<7;i++)for(let j=0;j<3;j++){const X=-2.25+i*.75,b=(i*5+j*3)%2;if(b)L([[X-.24,-3.98+j*.24],[X+.24,-3.98+j*.24]],.09,"#5c3a20");else for(const s of[-1,1])L([[X+s*.24,-3.98+j*.24],[X+s*.07,-3.98+j*.24]],.09,"#5c3a20")}L([[-2.74,-4.17],[2.74,-4.17]],.09,"#f8dc8c");L([[-2.7,-3.33],[2.7,-3.33]],.09,"#f8dc8c");
    box(0,-4.95,4.9,.34,"#d8a848");for(const s of[-1,1]){L(P.spl([[s*2.3,-5.2],[s*2.9,-5.6],[s*2.75,-6.3],[s*2.15,-6.1]],14),.26,"#d8a848")}
    F(P.spl([[-1.9,-5.25],[-1.4,-6.1],[0,-6.55],[1.4,-6.1],[1.9,-5.25]],24),"#5c9c8c");for(let i=-1;i<2;i++)P.dab(i*.95,-5.7+abs(i)*.1,.26,.20,0,rgb("#ffb04c"),1);P.dab(0,-6.75,.3,.3,0,rgb("#e8b84c"),1);
    F(P.spl([[-.85,-2.35],[-.6,-3.0],[0,-3.22],[.6,-3.0],[.85,-2.35],[0,-2.2]],20),"#ff9c3c");F(P.spl([[-.5,-2.35],[-.3,-2.75],[0,-2.95],[.3,-2.75],[.5,-2.35],[0,-2.28]],20),"#fff0a8");
    /* the boy with the fan */P.dab(-3.75,-1.35,.42,.52,0,rgb("#7c8cc8"),1);P.dab(-3.72,-2.05,.30,.30,0,rgb("#f6d4ac"),1);for(const s of[-1,1])P.dab(-3.72+s*.22,-2.36,.13,.13,0,rgb("#2c2430"),1);L([[-3.4,-1.5],[-3.0,-1.95]],.10,"#f6d4ac");F(P.spl([[-3.05,-1.85],[-3.2,-2.7],[-2.6,-2.85],[-2.5,-2.2],[-3.0,-1.85]],18),"#e8d8a0")});
  cell("fire",()=>{flames(0,0,1.18,[["#ff6a28",1],["#ffa83c",.70],["#fff0a0",.40]])});
  /* cranes: they were here before the havoc and will be here after it */
  const crane=k=>()=>{const W="#ffffff";for(const s of[-1,1]){const u=k?.35:1;F(P.spl([[s*.1,-2.0],[s*.9,-2.35-.25*u],[s*1.75,-2.2-.75*u],[s*1.55,-1.95-.35*u],[s*.9,-1.75],[s*.15,-1.7]],22),W);for(let i=0;i<5;i++)P.brush([[s*(1.0+i*.14),-2.05-.12*i*u],[s*(1.25+i*.14),-1.80-.18*i*u]],.11,rgb("#2c3440"),1,{tip:.3})}
    F(P.spl([[-.55,-1.72],[0,-2.12],[.6,-1.95],[.55,-1.70],[0,-1.58]],18),W);L(P.spl([[.5,-1.86],[.95,-2.0],[1.3,-2.35],[1.6,-2.42]],12),.10,W);P.dab(1.62,-2.44,.11,.09,0,rgb(W),1);P.dab(1.62,-2.52,.07,.04,0,rgb("#e0483c"),1);L([[1.7,-2.42],[1.95,-2.36]],.05,"#c89c4c");L([[-.5,-1.70],[-1.25,-1.45]],.05,"#4c4440");F([[-.5,-1.9],[-.95,-1.72],[-.5,-1.62]],"#2c3440")};
  cell("crane",crane(0));cell("crane2",crane(1));
  /* clouds: red says how much light, green says brush line. The hours give the colours */
  const puff=(L0,tails)=>(X,H)=>{const tl=(x0,y,x1,w)=>{const G=g.createLinearGradient(x0,0,x1,0);G.addColorStop(0,"rgba(120,0,0,0)");G.addColorStop(.2,"rgba(150,0,0,1)");G.addColorStop(.8,"rgba(150,0,0,1)");G.addColorStop(1,"rgba(120,0,0,0)");g.strokeStyle=G;g.lineWidth=w;g.beginPath();g.moveTo(x0,y);g.quadraticCurveTo((x0+x1)/2,y-w*.5,x1,y);g.stroke();const D=g.createLinearGradient(x0,0,x1,0);D.addColorStop(0,"rgba(190,230,0,0)");D.addColorStop(.4,"rgba(190,230,0,.9)");D.addColorStop(1,"rgba(190,230,0,0)");g.strokeStyle=D;g.lineWidth=.05;g.beginPath();g.moveTo(x0+.3,y-w*.48);g.quadraticCurveTo((x0+x1)/2,y-w*1.0,x1-.4,y-w*.48);g.stroke()};
    for(const t of tails)tl(...t);for(const[x,y,r,d]of L0){const G=g.createRadialGradient(x-r*.12,y-r*.42,r*.05,x,y,r);G.addColorStop(0,"rgb(255,0,0)");G.addColorStop(.55,"rgb(220,0,0)");G.addColorStop(1,"rgb(128,0,0)");g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle="rgb(150,235,0)";g.lineWidth=.065;g.beginPath();g.arc(x,y,r-.03,PI*1.02,PI*1.98);g.stroke();
      if(r<.62||(L0.indexOf(L0.find(l=>l[0]===x&&l[1]===y))%3===1))continue;const n=44,p=[];for(let i=0;i<=n;i++){const t=i/n,a=(d>0?PI*1.12:-PI*.12)+d*t*8.2,e=r*.62*(1-t*.88);p.push([x+d*r*.10+cos(a)*e,y+r*.02+sin(a)*e])}g.lineWidth=.055;g.strokeStyle="rgba(150,235,0,.95)";P.path(p,false);g.stroke()}};
  cell("c0",puff([[-4.6,-2.2,1.35,1],[-2.7,-3.4,1.75,1],[-.3,-4.4,2.1,1],[2.3,-3.7,1.85,-1],[4.6,-2.4,1.4,-1],[-3.6,-1.6,1.1,1],[-1.4,-2.2,1.6,1],[1.2,-2.2,1.6,-1],[3.3,-1.6,1.15,-1]],[[-7.8,-.9,7.8,1.3],[-7.0,-1.7,5.6,.7],[-5.0,-.35,7.4,.55]]));
  cell("c1",puff([[-1.7,-1.5,.8,1],[-.4,-2.1,1.05,1],[1.1,-1.6,.85,-1],[.2,-1.2,.75,-1]],[[-3.9,-.6,3.9,.8],[-3.2,-1.05,2.9,.4]]));
  cell("c2",puff([[-.9,-1.4,.75,1],[.4,-1.9,.95,-1],[1.6,-1.3,.65,-1]],[[-3.9,-.75,3.7,.6],[-2.0,-.35,3.8,.4]]));
  cell("c3",puff([[-2.2,-1.2,.6,1],[-1.2,-1.8,.85,1],[.2,-2.2,.95,1],[1.5,-1.8,.8,-1],[2.4,-1.2,.55,-1],[-.3,-1.3,.8,1],[.9,-1.2,.7,-1]],[[-3.8,-.6,3.8,.85]]));
  cell("c4",puff([],[[-3.9,-1.9,2.2,.5],[-2.2,-1.2,3.9,.75],[-3.6,-.6,1.5,.5]]));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.premultiplyAlpha=true;return t}

/* ================================================================ where things lie outside. Bridges at the far side, left and right */
/* the four places, seen from the middle: hall, furnace, gate, garden */const SEE=[0,.58,1.08,-1.03];
const BR=[-SA,SA,-2*SA,2*SA],GAP=6.7*PI/180;
function farMesh(V,tA,rnd){
  const P=[],O=[],Vv=[],Kk=[],I=[],q=rnd;
  const quad=(p,o,u,k)=>{const b=P.length/3;for(let i=0;i<4;i++){P.push(...(p.length===4?p[i]:p[0]));O.push(...(o?o[i]:[0,0]));Vv.push(...u[i]);Kk.push(...(typeof k==="function"?k(i):k))}I.push(b,b+1,b+2,b,b+2,b+3)};
  const UV=(k,f)=>{const[x,y,w,h]=CELL[k],a=(x+2)/AT,b=(x+w-2)/AT,c=1-(y+h-2)/AT,d=1-(y+2)/AT;return f?[[b,c],[a,c],[a,d],[b,d]]:[[a,c],[b,c],[b,d],[a,d]]},Q1=[[0,0],[1,0],[1,1],[0,1]];
  /* a picture that looks at the camera; w wide, foot at x,y,z */
  const pic=(k,x,y,z,w,t,al,far,o={})=>{const[, ,cw,ch]=CELL[k],h=w*ch/cw;quad([[x,y,z]],[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],UV(k,o.f),i=>[t,al,t===1?(i>1?1:0):o.s??q(),far])};
  const glow=(x,y,z,s,a,o=[0,0])=>quad([[x,y,z]],[[o[0]-s,o[1]-s],[o[0]+s,o[1]-s],[o[0]+s,o[1]+s],[o[0]-s,o[1]+s]],Q1,[3,a,q(),0]);
  const cl=(x,y,z,w,al=.95,far=0,k)=>pic(k||pick(["c0","c1","c2","c3","c1","c4"]),x,y,z,w,2,al,far,{f:q()<.5});
  const Y=-34;quad([[-125,Y,34],[125,Y,34],[125,Y,-150],[-125,Y,-150]],null,Q1,[0,1,0,1]);
  /* distance decides the order */
  const place=(k,x,y,z,w,far,n)=>{for(let i=0;i<3;i++)cl(x+(i-1)*w*.55,y+w*.04,z-3.5,w*.62,.85,far*.8,"c0");pic(k,x,y,z,w,1,1,far);if(n)n(x,y,z);for(let i=0;i<5;i++)cl(x+(i-2)*w*.27+q()*1.2,y-1.3-q()*.5,z+1.2+q()*1.2,w*(.36+q()*.12),.96,far*.5,i%2?"c1":"c3")};
  for(let i=0;i<14;i++){const a=(q()-.5)*3.6,r=50+q()*16;cl(sin(a)*r,-28+q()*4,-cos(a)*r*.9,14+q()*10,.85,.7)}
  /* sun and moon stand on a low bank */quad([[-27,-26,-52]],[[-8.5,-8.5],[8.5,-8.5],[8.5,8.5],[-8.5,8.5]],Q1,[5,1,0,1]);
  for(let i=0;i<5;i++)cl(-33+i*3+q(),-31.6-q(),-51+q(),7+q()*3,.96,.6,i%2?"c1":"c3");
  place("oven",30,-25,-46,11,.75,(x,y,z)=>{pic("fire",x,y+5.0,z-3.4,5.0,6,1,.6,{s:1});glow(x,y,z,4.2,1.1,[0,3.0]);glow(x,y,z,5.5,.9,[0,7.0])});
  place("garden",-38,-21,-23,20,.7,(x,y,z)=>glow(x,y,z,2.0,.8,[4.9,6.7]));
  place("gate",39,-21,-21,18,.7,(x,y,z)=>{for(const[u,v,s]of[[0,3.9,2.4],[-6,5.8,1.7],[6,5.8,1.7]])glow(x,y,z,s,.75,[u,v])});
  place("hall",0,-22,-49,14.6,.7,(x,y,z)=>{for(const[u,v,s,a]of[[0,3.2,2.6,.8],[-5.4,2.6,1.4,.7],[5.4,2.6,1.4,.7],[0,5.6,1.7,.6]])glow(x,y,z,s,a,[u,v])});
  for(let i=0;i<7;i++){const k=i%2?"crane":"crane2",u=UV(k),w=1.35;quad([[0,0,0]],[[-w,-w],[w,-w],[w,w],[-w,w]],u,[7,1,(i*.137+.05)%1,0])}
  /* rainbow bridges */
  for(const A of BR){const n=30,far=abs(A)<1,g=Math.sign(A),B=at(A,24.9),E=far?[g*5.5,-21,-50]:[g*39,-20,-20],C1=far?at(A,33):[g*31,-10],f=t=>{const u=1-t,p=k=>u*u*(k?B[1]:B[0])+2*u*t*C1[k]+t*t*E[k?2:0],y=.10+(far?2.2:.9)*sin(PI*min(1,t*1.25))*(1-t*.3)+E[1]*Math.pow(t,far?1.7:1.6);return[p(0),y,p(1)]};
    const row=t=>{const c=f(t),d=f(min(1,t+.02)),b=f(max(0,t-.02)),x=d[0]-b[0],z=d[2]-b[2],l=hyp(x,z)||1,w=lerp(2.55,1.7,t);return[[c[0]+z/l*w,c[1],c[2]-x/l*w],[c[0]-z/l*w,c[1],c[2]+x/l*w]]};
    for(let i=0;i<n;i++){const a=row(i/n),b=row((i+1)/n);quad([a[0],a[1],b[1],b[0]],null,[[0,i/n],[1,i/n],[1,(i+1)/n],[0,(i+1)/n]],[4,1,abs(A)+g*.3,0])}}
  /* the banks the terrace rests on: thick at the wall, thinner further out */
  const ring=[],free=(a,k)=>!SEE.some(b=>abs(NB.wrap(a-b))<k),way=a=>{a=abs(NB.wrap(a));return a>.98&&a<1.56};
  for(let i=0;i<30;i++){const a=i/30*TAU+(q()-.5)*.12;ring.push([a,32+q()*6,-15-q()*4,free(a,.24)?14+q()*8:8+q()*3,.45])}for(let i=0;i<34;i++){const a=i/34*TAU+(q()-.5)*.1;if(way(a))continue;ring.push([a,28.8+q()*2.6,-9.0-q()*2.6,7.5+q()*q()*8,.15])}for(let i=0;i<24;i++){const a=i/24*TAU+(q()-.5)*.14;if(way(a)||BR.some(b=>abs(NB.wrap(a-b))<.13))continue;ring.push([a,27.0+q()*1.0,-5.6-q()*1.4,4.5+q()*3.5,0])}
  for(const[a,r,y,w,f]of ring){const[x,z]=at(a,r);cl(x,y,z,w,.95,f,w>11?(q()<.75?"c0":"c4"):undefined)}
  /* lamps of the nine tall posts, two more at every bridge */
  for(let i=0;i<9;i++){const[x,z]=at((i+.5)*SA,24.98);glow(x,2.16,z,1.9,1)}for(const A of BR)for(const s of[-1,1]){const[x,z]=at(A+s*GAP,25.05);glow(x,3.5,z,1.7,.9)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("aO",new T.Float32BufferAttribute(O,2));g.setAttribute("uv",new T.Float32BufferAttribute(Vv,2));g.setAttribute("aK",new T.Float32BufferAttribute(Kk,4));g.setIndex(I);
  const m=new T.Mesh(g,farMat(V,tA));m.frustumCulled=false;m.renderOrder=-6;return m}

/* ================================================================ the rim: eighty-one posts, one for every trial of the road */
const WJ="#f1f0e2",WJ2="#dfe6d8",JD="#8fc4b4",JD2="#5c9c90",WARM="#fff0c4";
function rim(rnd){
  const B=new R.Builder(rnd),a1=TAU/81,open=a=>BR.some(b=>abs(NB.wrap(a-b))<GAP-.01),put=(a,r,f,y=0)=>{const[x,z]=at(a,r);B.g(x,y,z,-a,1,f)};B.jit=.03;
  /* the edge, a foot of three steps, a carved band and what the clouds hide */
  B.a(lathe("terr1",[[24.55,.02],[24.55,.16],[24.66,.22],[25.52,.22],[25.62,.14],[25.62,-.30],[25.36,-.42],[25.36,-1.34]],162),WJ,0,0,0,{grad:.10});
  B.a(lathe("terr2",[[25.36,-1.34],[25.60,-1.46],[25.72,-1.62],[25.72,-1.92],[25.40,-2.10],[25.06,-2.3],[25.06,-3.5]],162),JD,0,0,0,{grad:.30});
  B.a(lathe("terr3",[[25.06,-3.5],[25.32,-3.62],[25.32,-3.95],[24.9,-4.2],[24.2,-5.6],[22.6,-8.4]],108),WJ2,0,0,0,{grad:.5});
  B.a(tor(25.53,.045,5,162),GOLD2,0,.17,0,{r:[PI/2,0,0],glow:-.6,ink:false});B.a(tor(25.74,.05,5,162),GOLD,0,-1.76,0,{r:[PI/2,0,0],glow:-.6,ink:false});
  /* lotus leaves along the band, every second one white */
  for(let i=0;i<81;i++)put((i)*a1,25.40,b=>{b.a(sph(7,5),i%2?WJ:JD2,0,-.88,0,{s:[.74,.36,.12],grad:.35});b.a(sph(6,4),i%2?JD2:WJ,0,-2.95,-.32,{s:[.62,.5,.12],grad:.4})});
  const bud=K("terbud",()=>new T.LatheGeometry([[.001,.52],[.05,.44],[.15,.30],[.19,.18],[.15,.06],[.10,0],[.001,0]].reverse().map(p=>new T.Vector2(...p)),8));
  const pan=K("terpan",()=>{const w=1.62,s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,.36);s.quadraticCurveTo(w*.34,.36,w*.28,.46);s.quadraticCurveTo(0,.62,-w*.28,.46);s.quadraticCurveTo(-w*.34,.36,-w/2,.36);s.lineTo(-w/2,0);for(const k of[-1,1]){const h=new T.Path();h.absellipse(k*.40,.20,.20,.095,0,TAU,true);s.holes.push(h)}return new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:false,curveSegments:5}).translate(0,0,-.065)});
  const big=i=>i%9===4;     /* the joints of the nine sectors */
  for(let i=0;i<81;i++){const a=(i+.5)*a1;if(open(a))continue;const gate=BR.some(b=>abs(abs(NB.wrap(a-b))-GAP)<.02);
    if(!open(a+a1/2)&&!open(a+a1*1.0))put(a+a1/2,25.06,b=>{b.a(pan,i%2?WJ:WJ2,0,.20,0,{grad:.12});b.a(cyl(.075,.075,1.72,6),WJ,0,.86,0,{r:[0,0,PI/2],grad:0})});
    if(gate)continue;
    if(big(i))put(a,25.02,b=>{/* a tall post with a lamp */b.a(rb(.56,.36,.56,.05),WJ,0,.38,0);b.a(cyl(.17,.20,1.15,8),WJ,0,1.10,0);b.a(tor(.19,.045,5,12),GOLD2,0,1.58,0,{r:[PI/2,0,0],glow:-.6});b.a(cyl(.36,.20,.12,8),JD,0,1.72,0);b.a(sph(9,7),WARM,0,2.08,0,{s:[.28,.31,.28],glow:.92,ink:false});for(let k=0;k<4;k++){const c=k*PI/2+PI/4;b.a(cyl(.03,.03,.62,4),GOLD,cos(c)*.27,2.06,sin(c)*.27,{ink:false})}b.a(cone(.50,.30,8),JD2,0,2.52,0);b.a(sph(6,5),GOLD2,0,2.74,0,{s:.08,glow:-.6})});
    else put(a,25.06,b=>{b.a(rb(.27,.82,.27,.04),WJ,0,.60,0,{grad:.12});b.a(rb(.36,.07,.36,.02),i%2?JD:GOLD2,0,1.03,0,{ink:false,glow:i%2?0:-.5});b.a(bud,i%3?WJ:JD,0,1.06,0,{grad:.2})})}
  /* two columns with cloud wings at every bridge, and a cord of silk: nobody leaves early */
  for(const A of BR){for(const s of[-1,1])put(A+s*GAP,25.05,b=>{b.a(rb(.92,.42,.92,.06),WJ,0,.40,0);b.a(cyl(.27,.31,2.6,10),WJ,0,1.9,0);b.a(tube(Array.from({length:12},(_,i)=>[cos(i*1.05)*.33,.75+i*.205,sin(i*1.05)*.33]),.085,.06,{n:26,m:5}),JD,0,0,0);b.a(cyl(.42,.28,.16,10),GOLD,0,3.26,0,{glow:-.5});b.a(sph(9,7),WARM,0,3.52,0,{s:[.27,.27,.27],glow:.92,ink:false});b.a(cone(.36,.26,8),JD2,0,3.90,0);b.a(sph(6,5),GOLD2,0,4.08,0,{s:.09,glow:-.6});for(const[u,v,e]of[[.62,2.72,.30],[.98,2.80,.22],[-.40,2.70,.20],[1.24,2.92,.13]])b.a(sph(8,6),WJ,u*-s,v,0,{s:[e*1.15,e*.72,e*.5]})});
    const p=[],w=25.05*sin(GAP);for(let i=0;i<=10;i++){const t=i/10*2-1;p.push([t*w,1.30-.48*(1-t*t),0])}put(A,25.05*cos(GAP),b=>{b.a(tube(p,.055,.055,{n:20,m:5}),"#f6dfe6",0,0,0,{grad:0});for(const t of[-.5,0,.5])b.a(cone(.11,.30,6),GOLD2,t*w,1.30-.48*(1-t*t)-.22,0,{glow:-.5})})}
  const root=new T.Group();B.mesh(root,{cast:false});return root}

/* ================================================================ things that break. All of them live in one mesh with ten places */
const WINE="#5f97b0",PK=["#ff9a86","#ff7f7a","#ffb48a"];
const FORM={
 /* a dish of peaches on a foot */
 peach(b){b.a(lathe("tdish",[[0,.10],[.34,.10],[.22,.26],[.16,.42],[.30,.52],[.66,.64],[.70,.72],[.60,.70],[0,.60]].reverse(),14),WJ,0,0,0,{grad:.35});b.a(cyl(.36,.42,.12,12),JD,0,.06,0);b.a(tor(.68,.035,4,18),GOLD2,0,.71,0,{r:[PI/2,0,0],glow:-.6,ink:false});
  const p=(x,y,z,s,c)=>{b.a(sph(10,7),c,x,y,z,{s:[s,s*.98,s],grad:.30});b.a(cone(.5,.8,7),"#ee7c78",x,y+s*.92,z,{s:s*.55,ink:false,grad:0});for(const k of[-1,1])b.a(sph(6,4),"#6fa85c",x+k*s*.55,y+s*.35,z+.10,{s:[s*.62,s*.13,s*.26],r:[.3,0,k*-.7],ink:false})};for(let i=0;i<4;i++){const a=i*PI/2+.4;p(cos(a)*.34,.92,sin(a)*.34,.27,PK[i%3])}p(0,1.24,0,.31,PK[1])},
 /* wine that was meant for the banquet */
 jar(b){b.a(lathe("tjar",[[0,0],[.34,0],[.40,.10],[.60,.42],[.64,.72],[.52,1.00],[.28,1.16],[.26,1.26],[.34,1.32],[0,1.32]].reverse(),16),"#eef2ea",0,0,0,{grad:.35});b.a(tor(.625,.075,5,20),WINE,0,.52,0,{r:[PI/2,0,0],ink:false});b.a(tor(.56,.05,5,20),WINE,0,.94,0,{r:[PI/2,0,0],ink:false});for(let i=0;i<5;i++){const a=i*TAU/5;b.a(sph(6,4),WINE,cos(a)*.625,.73,sin(a)*.625,{s:[.12,.10,.04],r:[0,PI/2-a,0],ink:false})}b.a(sph(10,6),WINE,0,1.36,0,{s:[.38,.20,.38]});b.a(tor(.31,.05,5,14),GOLD2,0,1.24,0,{r:[PI/2,0,0],glow:-.5,ink:false});b.a(rb(.34,.34,.03,.01),"#fbf4dc",0,.70,.655,{r:[-.05,0,PI/4],ink:false})},
 /* a gourd: it calls every light home */
 gourd(b){b.a(cyl(.44,.52,.16,12),JD2,0,.08,0);b.a(tor(.44,.07,5,16),WJ,0,.18,0,{r:[PI/2,0,0]});b.a(lathe("tgourd",[[0,.14],[.30,.16],[.52,.40],[.52,.68],[.34,.92],[.20,1.04],[.24,1.16],[.35,1.32],[.31,1.52],[.12,1.66],[.09,1.78],[0,1.78]].reverse(),16),"#efc65c",0,0,0,{grad:.38,glow:-.25});b.a(tor(.215,.055,5,14),"#5f7fc0",0,1.05,0,{r:[PI/2,0,0]});for(const k of[-1,1])b.a(tube([[k*.1,1.05,.2],[k*.24,.86,.44],[k*.20,.62,.55]],.035,.02,{n:6,m:4}),"#5f7fc0",0,0,0,{ink:false});b.a(cyl(.09,.10,.13,7),"#a8744a",0,1.82,0)},
 /* a lamp that has watched every banquet and says nothing */
 lights(b){b.a(cyl(.40,.48,.16,8),WJ2,0,.08,0);b.a(cyl(.13,.17,.60,8),WJ,0,.44,0);b.a(cyl(.42,.22,.14,8),JD,0,.80,0);b.a(sph(10,8),WARM,0,1.14,0,{s:[.40,.32,.40],glow:.95,ink:false});for(let k=0;k<4;k++){const c=k*PI/2+PI/4;b.a(cyl(.035,.035,.58,4),GOLD,cos(c)*.42,1.14,sin(c)*.42)}b.a(cone(.47,.30,8),"#3f8478",0,1.60,0);b.a(tor(.45,.035,4,8),GOLD2,0,1.47,0,{r:[PI/2,0,0],glow:-.6,ink:false});b.a(sph(7,5),GOLD2,0,1.80,0,{s:.10,glow:-.6})}};
const KINDS=["peach","jar","gourd","lights"],SCH={peach:"verdant",jar:"rime",gourd:"radiant",lights:"radiant"};
const PIECE={peach:["#f9a49c","#f1f0e2","#6fa85c"],jar:["#eef2ea","#5f97b0","#fbf4dc"],gourd:["#efc65c","#5c9c90","#f1f0e2"],lights:["#8fc4b4","#fff0c4","#dfe6d8"]};
const MAXP=10;
function things(rnd){
  const tpl={};let cap=0;for(const k of KINDS){const B=new R.Builder(rnd);B.jit=.03;FORM[k](B);const g=R.mergeList(B.parts),s=B.soft.length?R.mergeList(B.soft):null,A={};const n=g.attributes.position.count,m=s?s.attributes.position.count:0;for(const[a,z]of[["position",3],["normal",3],["color",3],["glow",1],["sw",4]]){const f=new Float32Array((n+m)*z);f.set(g.attributes[a].array);if(s)f.set(s.attributes[a].array,n*z);A[a]=f}A.n=n+m;tpl[k]=A;cap=max(cap,n+m);g.dispose();if(s)s.dispose()}
  const g=new T.BufferGeometry(),N=cap*MAXP;for(const[a,z]of[["position",3],["normal",3],["color",3],["glow",1],["sw",4]]){const b=new T.BufferAttribute(new Float32Array(N*z),z);b.setUsage(T.DynamicDrawUsage);g.setAttribute(a,b)}
  const mesh=new T.Mesh(g,R.env());mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;const ink=new T.Mesh(g,R.inkMat());ink.userData.ink=true;ink.frustumCulled=false;mesh.add(ink);
  const touch=(a,i)=>{const b=g.attributes[a],z=b.itemSize;b.addUpdateRange(i*cap*z,cap*z);b.needsUpdate=true};
  /* s: size, y: height, l: lean */
  const place=(i,k,x,z,ry,s,y,l=0)=>{const t=tpl[k],P=g.attributes.position.array,M=g.attributes.normal.array,c=cos(ry),n=sin(ry),o=i*cap*3,w=s>0?lerp(1.12,1,min(1,s)):1;for(let j=0;j<t.n;j++){const a=j*3,X=t.position[a],Y=t.position[a+1],Z=t.position[a+2];P[o+a]=x+(X*c+Z*n)*s*w+Y*l*s;P[o+a+1]=y+Y*s;P[o+a+2]=z+(Z*c-X*n)*s*w;const u=t.normal[a],q=t.normal[a+2];M[o+a]=u*c+q*n;M[o+a+1]=t.normal[a+1];M[o+a+2]=q*c-u*n}P.fill(0,o+t.n*3,o+cap*3);touch("position",i);touch("normal",i)};
  const paint=(i,k)=>{const t=tpl[k];g.attributes.color.array.set(t.color,i*cap*3);g.attributes.glow.array.set(t.glow,i*cap);g.attributes.glow.array.fill(0,i*cap+t.n,(i+1)*cap);touch("color",i);touch("glow",i)};
  const clear=i=>{g.attributes.position.array.fill(0,i*cap*3,(i+1)*cap*3);touch("position",i)};
  return{mesh,g,place,paint,clear,verts:N}}

/* the rim is one long ring, but only a piece of it is ever seen: its triangles are put in order around the circle, and only the piece in front of the camera is drawn. The first piece is there twice, so that it can go over the end */
function arcs(root){const L=[];root.traverse(m=>{if(m.isMesh&&!L.some(l=>l.g===m.geometry))L.push({g:m.geometry})});
  for(const l of L){const p=l.g.attributes.position.array,ix=l.g.index&&l.g.index.array,n=(ix?ix.length:p.length/3)/3|0,v=i=>ix?ix[i]:i,A=new Float32Array(n),O=new Uint32Array(n);for(let i=0;i<n;i++){let x=0,z=0;for(let j=0;j<3;j++){const q=v(i*3+j)*3;x+=p[q];z+=p[q+2]}let a=Math.atan2(x,-z);if(a<0)a+=TAU;A[i]=a;O[i]=i}
    O.sort((a,b)=>A[a]-A[b]);const I=new Uint32Array(n*6);for(let i=0;i<n;i++)for(let j=0;j<3;j++)I[i*3+j]=I[(i+n)*3+j]=v(O[i]*3+j);l.g.setIndex(new T.BufferAttribute(I,1));l.n=n;
    /* where every one of 180 steps begins */l.at=new Uint32Array(181);let k=0;for(let i=0;i<=180;i++){while(k<n&&A[O[k]]<i/180*TAU)k++;l.at[i]=i===180?n:k}}
  return(mid,half)=>{for(const l of L){if(half>=PI){l.g.setDrawRange(0,l.n*3);continue}let a=Math.floor((mid-half)/TAU*180),b=Math.ceil((mid+half)/TAU*180);while(a<0){a+=180;b+=180}while(a>=180){a-=180;b-=180}const s=l.at[a],e=b<=180?l.at[b]:l.n+l.at[b-180];l.g.setDrawRange(s*3,(e-s)*3)}}}

/* ================================================================ the room */
NB.heavenRoom=node=>{
  R.texReady();const rnd=NB.rng(((node&&node.seed)??(Math.random()*1e9|0))>>>0),own=[],root=new T.Group(),D=55;
  /* what the shared stone and brush need to know about this place */
  U.uVoidR.value.set(3.2,8.5);U.uWind.value=1;U.uFogR.value.set(60,140);for(let i=0;i<U.uL.value.length;i++){U.uL.value[i].set(0,-99,0,1);U.uLC.value[i].set(0,0,0)}
  const V={uPl:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))}};for(const k of CK)V["c"+(k==="lamp"?"lamp_":k)]={value:new T.Color()};for(const k of NK)V["n"+k]={value:0};
  const tex=(c,f)=>{const t=new T.CanvasTexture(c);t.anisotropy=f;own.push(t);return t};
  const tS=tex(sector(),8),tW=tex(whole(),8),tA=pictures();own.push(tA);
  const fg=new T.CircleGeometry(25.2,120).rotateX(-PI/2),fm=floorMat(V,tS,tW),floorM=new T.Mesh(fg,fm);floorM.receiveShadow=true;floorM.frustumCulled=false;root.add(floorM);own.push(fm);
  const rm=rim(rnd),arc=arcs(rm);root.add(rm);const far=farMesh(V,tA,rnd);root.add(far);own.push(far.material);
  /* what floats: 70 petals, 46 sparks, 60 grains of light, 3 lamps */
  const air=(()=>{const L=[[0,70],[1,46],[2,60],[3,3]],n=L.reduce((a,b)=>a+b[1],0),g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1),Rr=new Float32Array(n*4),Kk=new Float32Array(n);let i=0;for(const[k,m]of L)for(let j=0;j<m;j++,i++){Kk[i]=k;for(let e=0;e<4;e++)Rr[i*4+e]=rnd();if(k===3)Rr[i*4]=j}g.setAttribute("position",b.attributes.position);g.setAttribute("uv",b.attributes.uv);g.setIndex(b.index);g.setAttribute("aR",new T.InstancedBufferAttribute(Rr,4));g.setAttribute("aK",new T.InstancedBufferAttribute(Kk,1));g.instanceCount=n;const m=new T.Mesh(g,airMat(V));m.frustumCulled=false;m.renderOrder=4;own.push(m.material);return m})();root.add(air);
  const TH=things(rnd);root.add(TH.mesh);

  const walk=Array.from({length:48},(_,i)=>{const a=i/48*TAU;return[cos(a)*(RW+.03),sin(a)*(RW+.03)]});
  const r={w:D,d:D,walk,walkHoles:null,root,obstacles:[],props:[],exits:[],spawn:{x:0,z:4},bossSpawn:{x:0,z:-9},name:"Havoc in Heaven",sub:"One terrace, no doors, and everybody is coming",looks:4,zones:[],lights:[],region:10,node,dead:false,hold:false};

  /* ---- the light of the hour. now: what is shown, from: where the change began */
  const blank=()=>({c:Object.fromEntries(CK.map(k=>[k,new T.Color()])),n:{},m:Object.assign(Object.fromEntries(MC.map(k=>[k,new T.Color()])),{sunDir:[0,1,0],fogNear:44,fogFar:120})});
  const now=blank(),from=blank();r.mood=now.m;let to=null,lt=0,ls=1;r.lookNow=0;
  const mix=(o,a,b,k)=>{for(const q of CK)o.c[q].copy(a.c[q]).lerp(b.c[q],k);for(const q of NK)o.n[q]=lerp(a.n[q],b.n[q],k);for(const q of MC)o.m[q].copy(a.m[q]).lerp(b.m[q],k);for(const q of MN)o.m[q]=lerp(a.m[q],b.m[q],k);for(let i=0;i<3;i++)o.m.sunDir[i]=lerp(a.m.sunDir[i],b.m.sunDir[i],k)};
  const show=()=>{for(const k of CK)V["c"+(k==="lamp"?"lamp_":k)].value.copy(now.c[k]);for(const k of NK)V["n"+k].value=now.n[k];U.uVoid.value.copy(now.c.shade).lerp(now.c.lit,.55);if(NB.room===r&&!r.hold){NB.render.mood(now.m);NB.render.dusk=now.m.dusk}};
  r.look=(i,sec=6)=>{i=((i%4)+4)%4;r.lookNow=i;if(!(sec>0)){mix(now,made[i],made[i],0);to=null;show();return}mix(from,now,now,0);to=made[i];lt=0;ls=sec};
  mix(now,made[0],made[0],0);show();

  /* ---- things on the floor */
  const slot=Array(MAXP).fill(null);
  const lamps=()=>{let n=0;for(const p of slot)if(p&&p.give==="lights"&&n<3){V.uPl.value[n].set(p.x,p.z,p.pop<1?p.pop:1,0);n++}for(;n<3;n++)V.uPl.value[n].set(0,0,0,0)};
  const add=(k,x,z,pop)=>{const i=slot.indexOf(null);if(i<0)return null;const p={x,z,r:k==="peach"?.66:.58,h:1.3,hits:1,solid:false,low:true,kind:"heaven",give:k,ry:rnd()*TAU,pop:pop?0:1,wob:0,onBreak(){slot[i]=null;TH.clear(i);lamps();FXY("burst",x,.6,z,{school:SCH[k],n:16,speed:6,up:5});FXY("ring",x,z,1.7,{school:SCH[k],dur:.35});snd(k==="peach"?"propBreak":"glassBreak",x);crumbs(k,x,z)}};
    slot[i]=p;p.i=i;TH.paint(i,k);TH.place(i,k,x,z,p.ry,pop?0:1,0);r.props.push(p);lamps();return p};
  /* pieces: the picture effects know how to throw them */
  const crumbs=(k,x,z)=>{const c=PIECE[k],f=NB.kit.foes&&NB.kit.foes.chips;if(typeof f==="function")f(k==="peach"?"petal":"clay",x,.7,z,0,PI,k==="peach"?14:11,k==="peach"?3.4:4.6,5,k==="peach"?1.15:.95,c)};
  const freeAt=(x,z,gap=3.4)=>{const e=hyp(x,z);return e>9.6&&e<21.4&&!r.props.some(p=>hyp(p.x-x,p.z-z)<gap)};
  /* one more, near enough to be seen and never under somebody's feet */
  r.refill=(x=0,z=0)=>{const n=more(x,z);/* when the floor is nearly empty, a second one comes somewhere else */if(n)for(let k=0;k<2&&r.props.length<6;k++)more((k?.5:-.6)*x,(k?-.9:-.6)*z);return n};
  const more=(x,z)=>{if(r.dead||r.props.length>=MAXP)return null;const c=KINDS.map(k=>[r.props.filter(p=>p.give===k).length+rnd()*.9,k]).sort((a,b)=>a[0]-b[0])[0][1];for(let i=0;i<40;i++){const a=rnd()*TAU,d=6+rnd()*(4+i*.35),X=x+sin(a)*d,Z=z+cos(a)*d*.85;if(!freeAt(X,Z,i<26?3.4:2))continue;if(NB.ents.some(e=>e.alive&&hyp(e.x-X,e.z-Z)<e.r+.7)&&i<34)continue;FXY("ring",X,Z,1.5,{school:"radiant",dur:.5});return add(c,X,Z,true)}return null};
  {const L=["peach","lights","jar","gourd","lights","peach","jar","lights"],a0=.62;L.forEach((k,i)=>{const[x,z]=at(a0+i/L.length*TAU+(rnd()-.5)*.22,(i%2?18.4:12.4)+(rnd()-.5)*1.6);add(k,x,z)})}

  r.clear=(x,z,p=.9)=>hyp(x,z)<RW-p&&!r.props.some(q=>hyp(q.x-x,q.z-z)<q.r+p*.7);
  r.spawnPoint=h=>{h=h||r.spawn;for(let i=0;i<30;i++){const a=rand(TAU),d=rand(8,13),x=h.x+sin(a)*d,z=h.z+cos(a)*d*.85;if(r.clear(x,z,1.2))return{x,z}}const e=hyp(h.x,h.z)||1;return{x:-h.x/e*4,z:-h.z/e*4}};
  r.openExit=()=>({});r.visitorSpots=()=>[];r.visitor=()=>null;
  /* nobody walks through a jar, but nobody plans his way around one either: whoever touches it is led past */
  const aside=()=>{const L=NB.ents,Q=r.props;for(let j=0;j<Q.length;j++){const p=Q[j];for(let i=0;i<L.length;i++){const e=L[i];if(!e.alive||e.flying||e.boss||e.fixed||e.y>.7)continue;const dx=e.x-p.x,dz=e.z-p.z,q=p.r+e.r*.8;if(dx>q||dx<-q||dz>q||dz<-q)continue;const d=sqrt(dx*dx+dz*dz);if(d>=q||d<.001)continue;if(e===NB.hero&&(e.dashT>0||e.rush))continue;e.x=p.x+dx/d*q;e.z=p.z+dz/d*q;NB.combat.collide(e);if(e.model){e.model.root.position.x=e.x;e.model.root.position.z=e.z}}}
    /* the edge holds, also for whoever is thrown against it */for(let i=0;i<L.length;i++){const e=L[i];if(!e.alive||e.boss||e.fixed)continue;const q=e.x*e.x+e.z*e.z;if(q>585.6){const k=24.1/sqrt(q);e.x*=k;e.z*=k;if(e.model){e.model.root.position.x=e.x;e.model.root.position.z=e.z}}}};
  let held=0;r.update=dt=>{held=r.hold?held+dt:0;U.uT.value+=dt;
    if(to){lt+=dt;const k=min(1,lt/ls),s=k*k*(3-2*k);mix(now,from,to,s);show();if(k>=1)to=null}
    if(dt>0)aside();
    for(const p of slot)if(p&&p.pop<1){p.pop=min(1,p.pop+dt*2.6);const k=p.pop,s=k<1?1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2):1;TH.place(p.i,p.give,p.x,p.z,p.ry,max(.01,s),(1-k)*(1-k)*2.2);if(p.give==="lights")lamps()}
    if(!r.hold)NB.render.dusk=now.m.dusk;const f=NB.render.focus(),d=NB.render.view.now.dist;air.material.uniforms.uAt.value.set(f.x,f.z);
    /* in the middle of the terrace nothing of the rim can be seen, so it is not drawn */const o=NB.render.view.override,out=o||hyp(f.x,f.z)+d*.66>RW-1.2;rm.visible=!!out;/* whoever holds the light of the room (the very large hand) brings his own sky */far.visible=!!out&&held<1;
    if(out){const e=max(.01,hyp(f.x,f.z)),q=d*(.32+.37*NB.render.cam.aspect)+3,c=(e*e+650-q*q)/(51*e);arc(Math.atan2(f.x,-f.z),o||c<=-1?PI:c>=1?.01:Math.acos(c))}};
  r.dispose=()=>{if(r.dead)return;r.dead=true;if(root.parent)root.parent.remove(root);root.traverse(m=>{if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()});for(const o of own)o.dispose();r.props.length=0;slot.fill(null);U.uWind.value=1;NB.render.dusk=.68};
  NB.scene.add(root);r.parts={floor:floorM,rim:rm,far,air,things:TH.mesh,sheets:[tS,tW,tA]};
  /* every shader of this place is made now, while the picture is black, and not when the first foe swings */NB.render.warmList.push(()=>null);
  return r};
})();
