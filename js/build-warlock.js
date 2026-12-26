/* The Eighty-First Trial: the builds of Judge Cui. Three new skills, three ways to judge: days, clerks, the verdict */
"use strict";(()=>{
const C=NB.combat,T=THREE,PI=Math.PI,TAU=NB.TAU,K=NB.kit.far,H=NB.kit.heroes,rank=NB.rank,J=NB.own.warlock,
 {sfx,fx,lit,area,near,prop,mesh,geo,solid,clear,inked,ease,lathe,LEAN,SEAL,LINE,LEAFLET,BOOK,FORK,carry,mouth,reach,back,isTrue,needFoe,huGoal,wlBlock}=K,{write,owes,count,soulIn,collect,seen}=J,{direct,readyOn,slotOf}=NB.kit.run;
const clamp=NB.clamp,lerp=NB.lerp,sin=Math.sin,cos=Math.cos;
let node={};const V=(id,k="a")=>{const n=rank(id);if(!n)return 0;const q=node[id].v[k];return q[0]+q[1]*(n-1)};
const mine=()=>{const h=NB.hero;return h&&h.cls==="warlock"&&h.alive?h:null},ox=h=>J.wlOx(h);
/* damage of a node: grows with him, but sets nothing else off and is not written into the book */
const extra=(h,t,n,o)=>C.damage(h,t,n,Object.assign({school:"hollow",kind:"second"},o));
const around=(h,x,z,r,n,o={},each)=>{const l=C.circle("hero",x,z,r*area(h));for(const e of l){if(e===o.skip)continue;extra(h,e,n,Object.assign({from:{x,z}},o));if(each&&e.alive)each(e)}return l};
/* what the book, the brush and the clerks ask before they work */
J.mod={get pen(){return 1+V("wl_pen")},get back(){const h=NB.hero;return(1+V("wl_rest"))*(h&&C.has(h,"warlock_signed")?2:1)},get line(){return rank("wl_strike")?.7:1},get heirs(){return rank("wl_heirs")>0},get clerks(){return rank("wl_third")?3:2},get most(){return rank("wl_office")?6:4}};

/* ---- his own gestures ---- */
{const F=H.FEET;Object.assign(H.DEF.warlock.moves,{
 /* both arms open, and the pages leave the book on their own */
 wl_decree:{legs:.7,glow:1,hs:.18,sd:.1,k:[[.26,"O",{R:[-.5,-.05,.3],W:[-.4,1.35,0],L:[.2,0,.32],eR:.6,eL:.7,x:[.1,-.1,-.05,0],c:[.24,.1,0],h:[.12,.05,0],n:[.12,0,0],p:[0,-.16,.02],sq:-.08,...F.squat}],[.46,"I",{R:[-1.45,.24,.57],W:[-1.6,.75,0],L:[1.4,.22,.57],eR:.4,eL:.4,x:[1.6,.18,.4,.15],c:[-.3,0,0],h:[-.1,0,0],n:[-.22,0,0],p:[0,.05,-.05],sq:.12,lift:.12,...F.toes}],[.74,"l",{lift:.05,W:[-1.7,.6,0]}],[1,"s",{c:[-.05,0,0],h:[0,0,0],n:[0,0,0],p:[0,-.04,0],lift:0,sq:0}]]},
 /* he writes his own name, and does not enjoy it */
 wl_sign:{legs:.5,glow:.8,hs:.12,sd:.08,k:[[.2,"O",{L:[.12,.1,.44],R:[-.5,.36,.4],W:[-.2,1.2,0],eR:.7,eL:.4,x:[1.3,.12,.05,0],c:[.05,.12,0],n:[.16,.1,0],p:[0,-.05,-.02]}],[.34,"I",{R:[-.02,.1,.5],W:[.25,-.35,0],n:[.24,.06,0]}],[.44,"s",{R:[-.22,.05,.5],W:[-.1,-.3,0]}],[.54,"s",{R:[.02,-.02,.5],W:[.35,-.4,0]}],[.68,"O",{R:[-1.5,.4,.52],W:[-1.5,1.15,0],eR:.4,L:[.7,.05,.48],x:[1.4,.1,.35,.1],c:[-.22,-.2,0],n:[-.18,.1,0],lift:.05,sq:.08}],[1,"s",{c:[-.04,0,0],n:[0,0,0],lift:0,sq:0}]]},
 /* a number is changed high up in the air, slowly, with relish */
 wl_years:{legs:.6,glow:.8,hs:.18,sd:.1,k:[[.24,"O",{R:[-1.1,.36,.42],W:[-1.3,1.4,0],L:[.5,-.02,.42],eR:.6,x:[1.2,0,.1,0],c:[-.18,-.35,0],n:[-.1,.3,0],p:[0,.02,-.04],sq:.08}],[.46,"I",{R:[.35,.02,.56],W:[1.5,.1,0],eR:.3,L:[1.3,-.05,.46],c:[.2,.45,0],h:[.08,.2,0],n:[-.05,-.35,0],p:[0,-.14,.14],...H.STEP_R}],[.72,"l",{R:[.5,-.1,.5],W:[1.8,-.1,0]}],[1,"s",{c:[.04,.1,0],h:[0,0,0],n:[0,-.05,0],p:[0,-.04,.03]}]]},
 /* he stirs the sky with the brush */
 wl_stir:{legs:.5,glow:1,hs:.16,sd:.08,k:[[.24,"O",{R:[-.5,.42,.36],W:[-.8,1.5,0],eR:.7,L:[.7,-.1,.44],x:[1,0,.1,0],c:[-.2,-.1,0],n:[-.3,.05,0],p:[0,.02,-.03],sq:.06}],[.4,"s",{W:[1.2,1.55,0],R:[-.15,.48,.33]}],[.56,"I",{R:[-.12,.02,.57],W:[.05,-.15,0],eR:.3,c:[.26,.12,0],h:[.1,.08,0],n:[-.1,-.08,0],p:[0,-.14,.12],sq:-.08,...F.lunge}],[1,"s",{c:[.05,.05,0],h:[0,0,0],n:[0,0,0],p:[0,-.04,.02],sq:0}]]}
})}

/* ---- statuses ---- */
NB.defStatus("warlock_signed",{name:"Signed in Blood",desc:"Attack faster. Days heal twice as much.",glyph:"ledger",school:"hollow",dur:8,harmful:false,mods:{haste:1.3}});
NB.defStatus("warlock_aged",{name:"Old Age",desc:"Deals less damage and walks slowly.",glyph:"hourglass",school:"hollow",dur:8,mods:{dealt:.7,speed:.6}});
NB.defStatus("warlock_red",{name:"Underlined",desc:"Takes more damage.",glyph:"brush",school:"hollow",dur:5,mods:{taken:1.18}});

/* ---- things that can be seen ---- */
const cling=(t,obj,dur,up,end)=>prop(obj,{dur,end,update(p,dt){return t.alive&&!t.gone?up(p,dt):false}});
/* a beard of forty years, eyebrows included; hangs from the origin, faces +z */
const BEARD=()=>inked("wlBeard",()=>{const l=[],W="#fff6e6",G="#efe3cf";for(const[x,w,h]of[[0,.25,1],[-.2,.15,.62],[.2,.15,.62]])l.push([lathe([[.005,-h],[w*.4,-h*.76],[w*.85,-h*.42],[w,-h*.16],[w*.6,.03],[.005,.05]],9),x?G:W,{p:[x,0,x?-.04:.03],s:[1,1,.55],r:[0,0,x*.6],glow:x?.55:.8,grad:.2}]);
 for(const s of[1,-1])l.push([new T.TorusGeometry(.17,.045,6,9,PI*.8),W,{p:[s*.19,-.09,.14],r:[0,0,s>0?.35:PI*.2-.35],glow:.95,grad:0}],[new T.ConeGeometry(.055,.34,6),W,{p:[s*.2,.4,.08],r:[0,0,s*(PI/2+.4)],glow:.95,grad:0}]);return l},.024);
/* a sandglass as tall as he is; the sand is one mesh, so that it can run */
const GLASS=()=>{const g=new T.Group(),G="#c9963f";g.add(inked("wlSandglass",()=>[...[1,-1].flatMap(s=>[[new T.CylinderGeometry(.82,.9,.16,14),"#6d2a22",{p:[0,s*1.25,0]}],[new T.TorusGeometry(.86,.06,6,20),G,{p:[0,s*1.25,0],r:[PI/2,0,0],glow:.35}]]),...[0,1,2,3].map(i=>[new T.CylinderGeometry(.055,.055,2.4,7),G,{p:[sin(i*PI/2+.78)*.74,0,cos(i*PI/2+.78)*.74],glow:.25}]),[new T.TorusGeometry(.17,.05,6,14),G,{p:[0,0,0],r:[PI/2,0,0],glow:.4}]],.035));
 g.add(mesh(geo("wlSand",()=>[[lathe([[.01,.1],[.12,.12],[.5,.62],[.55,.8],[.01,.84]],14),"#f0d79a",{glow:.7,grad:0}],[new T.ConeGeometry(.42,.3,14),"#f0d79a",{p:[0,-1.02,0],glow:.7,grad:0}],[new T.CylinderGeometry(.03,.03,1.1,6),"#fff0c4",{p:[0,-.5,0],glow:1,grad:0}]]),solid(),false),mesh(geo("wlSandIn",()=>[[lathe([[.1,0],[.16,.1],[.6,.68],[.62,1.18],[.01,1.18]],16),"#e6dcff",{glow:.3,grad:0}],[lathe([[.1,0],[.16,.1],[.6,.68],[.62,1.18],[.01,1.18]],16),"#e6dcff",{r:[PI,0,0],glow:.3,grad:0}]]),clear(),false));return g};
/* a dial with twelve marks and two hands, flat, radius 1 */
const DIAL=()=>{const g=new T.Group(),c="#cdb8ff",o=(x,z,w,d,r)=>[new T.BoxGeometry(w,.03,d),c,{p:[x,0,z],r:[0,r,0],glow:.75,grad:0}];g.add(mesh(geo("wlDial",()=>[[new T.TorusGeometry(.97,.012,4,56),c,{r:[PI/2,0,0],glow:.8,grad:0}],[new T.TorusGeometry(.74,.007,4,48),"#8a68d8",{r:[PI/2,0,0],glow:.6,grad:0}],...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*TAU/12;return o(sin(a)*.86,cos(a)*.86,i%3?.018:.045,i%3?.1:.17,a)})]),solid(),false));
 g.userData.hands=[["wlHand1",.7,.022],["wlHand2",.46,.045]].map(([k,l,w])=>{const m=mesh(geo(k,()=>[o(0,l/2-.06,w,l,0),[new T.ConeGeometry(w*1.8,.12,4),c,{p:[0,0,l-.06],r:[PI/2,0,0],s:[1,1,.3],glow:.8,grad:0}],[new T.CylinderGeometry(.045,.045,.03,10),c,{glow:.8,grad:0}]]),solid(),false);g.add(m);return m});return g};
/* a cloud of ink and what falls out of it: 5 high, radius 1 */
const CLOUD=()=>{const g=new T.Group();g.add(inked("wlCloud",()=>{const q=NB.rng(17),l=[];for(let i=0;i<11;i++){const x=(i-5)/5.6,u=1-x*x*.75;l.push([new T.IcosahedronGeometry((.2+.12*q())*(.6+.5*u),2),i%3?"#372a52":"#6a56a0",{p:[x*1.02,.2*u*q()+(i%2?.16*u:0),(q()-.5)*.24],glow:.12,grad:.6}])}return l},.03));
 const rain=[0,1].map(()=>{const m=mesh(geo("wlRain",()=>{const q=NB.rng(23),l=[];for(let i=0;i<26;i++){const a=q()*TAU,r=.92*Math.sqrt(q());l.push([new T.OctahedronGeometry(1),i%3?"#2a1d44":"#c8b2ff",{p:[sin(a)*r,q()*4.2,cos(a)*r],s:[.022,.34+.16*q(),.022],glow:i%4?.25:1,grad:0}])}return l}),solid(),false);g.add(m);return m});g.userData.rain=rain;return g};
/* the one with the tall hat, who comes for everybody: white robe, long tongue, a chain in both hands */
const TALLBODY=()=>inked("wlTall",()=>{const W="#f2eee4",G="#c8c2d6",D="#2b2438";return[[lathe([[.01,-1],[.1,-.7],[.22,-.2],[.3,.25],[.27,.7],[.12,.9]],14),W,{glow:.2,grad:.5}],[lathe([[.28,.2],[.31,.27],[.28,.34]],14),D,{}],[new T.SphereGeometry(.2,12,9),"#fbf4ea",{p:[0,1.08,.02],glow:.2,grad:.1}],[lathe([[.24,1.2],[.25,1.24],[.17,1.27],[.15,1.9],[.17,2.08],[.01,2.1]],12),W,{glow:.25}],[new T.BoxGeometry(.13,.5,.03),"#b8372e",{p:[0,1.62,.165],glow:.4,grad:0}],[new T.BoxGeometry(.09,.5,.03),"#c8443a",{p:[0,.8,.23],r:[-.12,0,0],glow:.4,grad:0}],...[1,-1].flatMap(s=>[[new T.SphereGeometry(.035,6,5),"#1a1026",{p:[s*.075,1.11,.2],grad:0}],[new T.ConeGeometry(.02,.16,5),D,{p:[s*.09,1.19,.19],r:[0,0,s*1.9],grad:0}],[new T.ConeGeometry(.2,.7,9),W,{p:[s*.4,.55,.2],r:[-1,0,s*.55],glow:.18,grad:.3}],[new T.SphereGeometry(.06,7,6),"#fbf4ea",{p:[s*.52,.42,.48],glow:.2}]]),...[0,1,2,3,4,5,6,7,8].map(i=>[new T.TorusGeometry(.075,.024,5,10),"#77808e",{p:[(i-4)*.125,.36-.014*(16-(i-4)*(i-4)),.52],r:[i%2*1.5,PI/2,0],glow:.25}]),[new T.TorusGeometry(.5,.02,5,18),G,{p:[0,-.72,0],r:[PI/2,0,0],s:[.5,.5,1],glow:.6,grad:0}]]},.024);
const TALL=()=>{const root=new T.Group(),b=TALLBODY();root.add(b);let t=0,hit=0,k=0;return{root,play(){hit=.5},hit(){},appear(){},dispose(){NB.disposeTree(root)},socket(n,v){return v.set(root.position.x,1.6,root.position.z)},update(dt,e){t+=dt;hit=Math.max(0,hit-dt);const on=e&&e.alive&&(e.life===undefined||e.life>.25);k=NB.damp(k,on?1:0,on?8:12,dt);const w=hit>0?sin((1-hit/.5)*PI):0;b.position.set(0,1.3+sin(t*1.7)*.1+w*.35,-w*.25);b.rotation.set(.08-w*.5,sin(t*.9)*.14,sin(t*1.3)*.05);b.scale.set(Math.max(.01,1.25*k),Math.max(.01,1.25*k*(1+.05*w)),Math.max(.01,1.25*k))}}};

/* ================= Z: the summons ================= */
const Z={id:"warlock_summons",kind:"control",name:"Summons to Court",icon:{glyph:"ledger",school:"spirit"},school:"hollow",cd:15,range:7,lock:.5,wind:.22,move:.2,keepFace:true,anim:"wl_decree",
 desc:"Pages fly to all foes near you and stick to them.\nThey run from you for 2.5 seconds. Kings only stagger.",
 use(h,aim,ab){
  const R=7*area(h),l=C.circle("hero",h.x,h.z,R).filter(C.sees),knee=rank("wl_knees"),scream=rank("wl_scream");sfx("ctlFear",h.x,{pitch:.82,vol:1.1});sfx("page",h.x,{pitch:.7,vol:1.3});fx.ring(h.x,h.z,R,{school:"hollow",dur:.5});fx.burst(h.x,1.8,h.z,{school:"hollow",n:14,speed:6,size:.18,up:3});lit(h.x,h.z,"hollow",34,.35,11);NB.render.shake(.25);
  l.sort((a,b)=>NB.dist(h,a)-NB.dist(h,b)).forEach((e,i)=>{const d=.08+NB.dist(h,e)/26,o=i<12?LEAFLET():null;if(o){o.rotation.order="YXZ";const x0=h.x,z0=h.z,s=NB.rand(-.6,.6);prop(o,{dur:d,update(p){const k=p.t/d;o.position.set(lerp(x0,e.x,k)+sin(k*PI)*s,1.9+sin(k*PI)*1.1,lerp(z0,e.z,k));o.rotation.set(p.t*11+i,p.t*7,p.t*5);o.scale.setScalar(1.4)}})}
   C.after(d,()=>{if(e.alive&&!e.gone)serve(h,e,ab,knee,scream,o)})})
 }};
function serve(h,e,ab,knee,scream,o){
  const id=knee?"stun":"fear",s=C.control(e,id,knee?2:2.5,{src:h}),y=(e.h||1.8);fx.burst(e.x,y*.7,e.z,{school:"hollow",n:9,speed:5,size:.16});fx.ring(e.x,e.z,e.r+.8,{school:"hollow",dur:.3});sfx("stamp",e.x,{vol:.5,pitch:1.25});
  if(!s||s.id!==id)return;const g=LEAFLET();g.rotation.order="YXZ";let n=.5,q=0;
  if(knee&&o){/* a stone seal on the neck helps with the bowing */
   const b=wlBlock(),k=.34*Math.max(1,Math.sqrt(e.r/.5));cling(e,b,2.4,p=>{const c=C.has(e,"stun"),f=Math.min(1,p.t/.14);b.position.set(e.x,(e.y||0)+y*.86+(1-f*f)*3,e.z);b.rotation.set(0,.3,sin(p.t*34)*.05*Math.max(0,1-p.t*3));b.scale.setScalar(Math.max(.01,k*(c?Math.min(1,c.t*6):.01)));if(f>=1&&!q){q=1;fx.burst(e.x,y,e.z,{school:"steel",n:8,speed:4,size:.14});sfx("slam",e.x,{vol:.45,pitch:1.5})}return!!c&&c.t>.03})}
  if(o)cling(e,g,3,(p,dt)=>{const c=C.has(e,id);if(!c)return false;const a=e.face;g.position.set(e.x-sin(a)*(e.r+.08),(e.y||0)+y*.62,e.z-cos(a)*(e.r+.08));g.rotation.set(.12+sin(p.t*22)*.16,a+PI,sin(p.t*9)*.1);g.scale.setScalar(1.25*Math.min(1,p.t*9,c.t*7)+.01);return true});
  if(scream)prop(new T.Group(),{dur:3,update(p,dt){if(!e.alive||e.gone||!C.has(e,id)||!h.alive)return false;if((n-=dt)<=0){n=.5;write(h,e,V("wl_scream")*.5,true);fx.burst(e.x,y,e.z,{school:"hollow",n:6,speed:4,size:.15,up:4});fx.ring(e.x,e.z,1.1,{school:"hollow",dur:.3});if(o)sfx("moth",e.x,{vol:.35,pitch:1.3})}}});
}

/* ================= X: his own name ================= */
const X={id:"warlock_sign",kind:"self",name:"Signed in Blood",icon:{glyph:"drop",school:"ember"},school:"hollow",cd:16,range:0,lock:.62,wind:.24,move:.2,keepFace:true,anim:"wl_sign",usable:h=>h.hp>h.maxHp*.12+5?true:"Not enough health",
 desc:"Pay 12% of your health and get 3 souls.\nFor 8 seconds you attack 30% faster and days heal you twice as much.",
 use(h){
  const o=BOOK(),s=LINE();o.rotation.order="YXZ";J.borrow(h,h.maxHp*.12);sfx("selfRush",h.x,{pitch:.8,vol:1.1});sfx("brush",h.x,{pitch:.75,vol:1.2});
  prop(o,{dur:.95,update(p){const k=ease(p.t*5),c=clamp((p.t-.6)/.18,0,1),e=Math.min(1,(p.dur-p.t)*7),w=c*c*(PI/2-.05);o.position.set(h.x,2.75+.12*sin(p.t*7),h.z-.1);o.rotation.set(1.0,0,0);o.scale.setScalar(Math.max(.01,.78*k*e));o.userData.half[0].rotation.z=w;o.userData.half[1].rotation.z=-w}});
  s.rotation.order="YXZ";prop(s,{dur:.72,update(p){const f=clamp((p.t-.06)/.14,0,1),e=Math.min(1,(p.dur-p.t)*9);s.position.set(h.x+.35-(1-f)*.3,2.85,h.z+.35);s.rotation.z=.12;s.scale.set(.5*f*e+.01,.7*e+.01,.7*e+.01)}});
  for(let i=0;i<3;i++)C.after(.24+i*.1,()=>{if(!h.alive)return;const a=i*TAU/3+.5;soulIn(h,1,{x:h.x+sin(a)*2.6,z:h.z+cos(a)*2})});
  C.after(.6,()=>{if(!h.alive)return;NB.hitstop(.04);C.status(h,"warlock_signed",{src:h,dur:8});fx.explode(h.x,h.z,1.9,{school:"hollow",dur:.45});fx.ring(h.x,h.z,2.8,{school:"hollow",dur:.4});fx.aura(h,{school:"hollow",dur:8,r:.85});fx.burst(h.x,2.4,h.z,{school:"hollow",n:16,speed:6,size:.18});sfx("stamp",h.x,{pitch:.9,vol:1.1});lit(h.x,h.z,"hollow",34,.35,10);NB.render.shake(.3)});
 }};

/* ================= C: forty years older ================= */
const Q={id:"warlock_years",kind:"weaken",name:"Forty Years Older",icon:{glyph:"hourglass",school:"hollow"},school:"hollow",cd:16,range:13,lock:.5,wind:.24,move:.25,anim:"wl_years",
 desc:"He changes a number in the book.\nFoes in a circle grow old for 8 seconds: they deal 30% less damage and walk 40% slower.",
 use(h,aim,ab){
  const t=near(h,aim,14,6),q=t?{x:t.x,z:t.z}:aim.clamp(10),R=4.8*area(h),o=GLASS();sfx("foeSlow",q.x,{pitch:.85,vol:1.1});sfx("page",h.x,{pitch:.8});fx.ring(q.x,q.z,R,{school:"hollow",dur:.5});
  /* a dial on the floor: the hands run through forty years in half a second */
  const m=DIAL(),[g1,g2]=m.userData.hands;prop(m,{dur:1.9,update(p){const k=ease(p.t*4),e=clamp((p.dur-p.t)*3,0,1),w=clamp(p.t/.62,0,1),a=w*w*(3-2*w)*TAU;m.position.set(q.x,.07,q.z);m.scale.set(R*k*(.6+.4*e)+.01,Math.max(.01,e),R*k*(.6+.4*e)+.01);g1.rotation.y=-a*5;g2.rotation.y=-a*1.33}});
  prop(o,{dur:1.7,update(p){const k=ease(p.t*4.5),f=clamp((p.t-.24)/.3,0,1),e=clamp((p.dur-p.t)*4,0,1);o.position.set(q.x,3.3+(1-k)*2.4+(1-e)*1.4,q.z-.9);o.rotation.set(-LEAN*.35,p.t*.5,PI*(1-f*f*(3-2*f))+.1*sin(p.t*12)*Math.max(0,1-(p.t-.54)*3)*(p.t>.54?1:0));o.scale.setScalar(Math.max(.01,.86*k*e))}});
  C.after(.5,()=>{if(!h.alive)return;fx.ring(q.x,q.z,R,{school:"hollow",dur:.5,fill:true});fx.burst(q.x,2.4,q.z-.6,{school:"radiant",n:16,speed:5,size:.14});lit(q.x,q.z,"hollow",34,.4,12,3);sfx("bellSmall",q.x,{pitch:.7});NB.hitstop(.05);NB.render.shake(.3);
   C.circle("hero",q.x,q.z,R).forEach((e,i)=>{C.status(e,"warlock_aged",{src:h,dur:8});fx.burst(e.x,(e.h||1.8)*.8,e.z,{school:"steel",n:8,speed:3,size:.16,up:2});if(i>9)return;
    const b=BEARD(),y=(e.h||1.8),k=1.35*Math.max(1,Math.sqrt(e.r/.45));b.rotation.order="YXZ";cling(e,b,8.3,p=>{const s=C.has(e,"warlock_aged");if(!s)return false;const a=e.face;b.position.set(e.x+sin(a)*e.r*.45,(e.y||0)+y*.7,e.z+e.r*.75+.12);b.rotation.set(-.3+sin(p.t*3+i)*.12,sin(a)*.6,sin(p.t*2.1+i)*.1);b.scale.setScalar(Math.max(.01,k*Math.min(1,s.t*5)*(1+.35*Math.max(0,1-p.t*4))*Math.min(1,p.t*8)));return true})})});
 }};

/* ================= path 1: days ================= */
/* ink that rains: the cloud goes where the foe goes */
function rain(h,aim,ab){
  const t0=near(h,aim,14,5),short=ab.short>0;J.overdraw(h,ab);if(!t0){ab.cdT=Math.min(ab.cdT,.4);return}const o=CLOUD(),R=3.7*area(h),D=5,z={x:t0.x,z:t0.z};let t=t0,n=.3,e=0;const hit=new Set();
  sfx("brush",h.x,{pitch:.7,vol:1.2});sfx("splash",z.x,{pitch:.7,vol:.9});sfx("wave",z.x,{vol:.5,pitch:.6});fx.beam(h.x,2.2,h.z,z.x,4.4,z.z,{school:"hollow",w:.2,dur:.3});fx.ring(z.x,z.z,R,{school:"hollow",dur:.5});lit(z.x,z.z,"hollow",30,.35,10,3);NB.render.shake(.2);if(short)fx.ring(h.x,h.z,1.6,{school:"hollow",dur:.35});
  const pool=C.zone({src:h,x:z.x,z:z.z,r:R,dur:D,every:.5,school:"hollow",visual:"ink",ability:ab});
  prop(o,{dur:D+.35,update(p,dt){if(!h.alive)return false;if(!t||!t.alive||t.gone)t=seen(z.x,z.z,8);if(t&&p.t<D){const a=Math.hypot(t.x-z.x,t.z-z.z);if(a>.3){const s=Math.min(a,3.4*dt)/a;z.x+=(t.x-z.x)*s;z.z+=(t.z-z.z)*s;pool.x=z.x;pool.z=z.z}}
   const k=ease(p.t*4),q=clamp((p.dur-p.t)*3,0,1),w=o.userData.rain;o.position.set(z.x,0,z.z);o.scale.set(R*k*q+.01,1,R*k*q+.01);{const c=o.children[0],u=1-.38*ease((p.t-.8)*1.6);c.position.set(.05*sin(p.t*2),4+.5*(1-u)+.1*sin(p.t*3),-.04);c.scale.set(.56*u,R*.46*u*k*q+.01,.5*u)}for(let i=0;i<2;i++){const f=(p.t*2.4+i*.5)%1;w[i].position.y=1.4-f*3.2;w[i].scale.y=.75;w[i].visible=p.t>.12&&p.t<D}
   if((n-=dt)<=0&&p.t<D){n=.5;for(const e of C.circle("hero",z.x,z.z,R)){hit.add(e);write(h,e,V("wl_rain")*.5);C.status(e,"warlock_blot",{src:h,dur:.8});fx.burst(e.x,(e.h||1.8)*.9,e.z,{school:"hollow",n:4,speed:3,size:.12})}}
   if((e-=dt)<=0){e=1.25;sfx("rain",z.x,{vol:.55,pitch:.8})}
   if(p.t>=D&&!p.done){p.done=true;const l=[...hit].filter(e=>e.alive&&!e.gone&&NB.dist(e,z)<R+1.5);if(J.struck)J.struck(h,l,ab)}}});
}
/* a name struck out before its time: the ink has to go somewhere */
NB.on("execute",e=>{const h=mine(),t=e.tgt;if(!h||!rank("wl_strike")||!t)return;C.after(.05,()=>{const x=t.x,z=t.z,R=2.9;fx.explode(x,z,R*.9,{school:"hollow",dur:.5});fx.ring(x,z,R*area(h),{school:"hollow",dur:.35});fx.ground(x,z,1.8,{school:"hollow",dur:4});sfx("splash",x,{pitch:.8,vol:1.1});lit(x,z,"hollow",32);NB.hitstop(.04);NB.render.shake(.32);around(h,x,z,R,V("wl_strike"),{knock:6,skip:t})})});

/* ================= path 2: the clerks ================= */
/* Ox-Head takes the fork himself: he wants to be the one they look at */
function fight(e,dt){
  const h=NB.hero;e.fight-=dt;const over=e.fight<=0,k=over?1:e.fightK||1.7;e.hp=e.maxHp;C.halt(e);e.grow=NB.damp(e.grow,k,10,dt);e.model.root.scale.setScalar(e.grow);if(over){e.untargetable=true;e.big=0;fx.burst(e.x,1,e.z,{school:"hollow",n:12,speed:4,size:.17});return}
  e.untargetable=false;e.cut=(e.cut||0)-dt;const l=NB.lock,t=l&&l.alive&&C.sees(l)&&NB.dist(h,l)<13?l:seen(e.x,e.z,12);if(!t){const a=h.face+2.3,x=h.x+sin(a)*1.8,z=h.z+cos(a)*1.8;e.speed=8;if(Math.hypot(x-e.x,z-e.z)>.4)C.moveTo(e,x,z);return}
  const d=NB.dist(e,t)-t.r;e.face=NB.turn(e.face,NB.ang(e,t),12*dt);if(d>1.7&&!(e.swing>0)){e.speed=9.5;C.moveTo(e,t.x,t.z)}e.swing=(e.swing||0)-dt;if(d>2.4||e.cut>0)return;e.cut=1;e.swing=.4;const a=e.face,big=k>2,R=(big?4.4:3.4)*area(h),o=FORK();o.rotation.order="YXZ";e.model.play("attack1",{dur:.42});sfx("swingHeavy",e.x,{pitch:.75,vol:.8});
  prop(o,{dur:.36,update(p){const f=clamp((p.t-.04)/.22,0,1),q=a+1.7-3.4*f*f*(3-2*f),L=R*1.02;o.position.set(e.x+sin(q)*L,1.15*k*.62,e.z+cos(q)*L);o.rotation.set(-PI/2+.06,q,0);o.scale.setScalar(Math.max(.01,R*.27*Math.min(1,p.t*14)*Math.min(1,(.36-p.t)*12)))}});
  C.after(.16,()=>{if(!e.alive||!NB.hero)return;const l=C.cone("hero",e.x,e.z,a,3.6,R);for(const f of l){C.damage(e,f,big?V("wl_office"):V("wl_ox")||60,{school:"hollow",kind:"second",knock:6,from:e});C.taunt(f,e,2.2)}fx.slash(e.x,e.z,a,{school:"hollow",len:R,arc:3.4,heavy:true});if(l.length){sfx("hitHeavy",e.x,{vol:.8,pitch:.85});NB.hitstop(.03);NB.render.shake(big?.32:.22)}});
}
function rouse(h,sec,k){const b=ox(h);if(!b)return;b.goal=b.run=null;b.busy=0;b.fight=Math.max(b.fight||0,sec);b.fightK=Math.max(b.fight>0?b.fightK||0:0,k);b.cut=.35;b.swing=0;sfx("bullCharge",b.x,{pitch:.8});fx.explode(b.x,b.z,2,{school:"hollow",dur:.45});fx.ring(b.x,b.z,3,{school:"hollow",dur:.4});lit(b.x,b.z,"hollow",30);NB.render.shake(.3)}
NB.on("roomStart",()=>{const h=mine(),b=h&&ox(h);if(!b)return;if(!b.worn){b.worn=true;const ai=b.ai;b.ai=(e,dt)=>{if(e.fight>0&&NB.hero&&NB.hero.alive&&!e.run)fight(e,dt);else ai(e,dt)}}b.fight=0;b.untargetable=true});
NB.on("damage",e=>{const h=mine();if(!h||!e.src||!e.src.clerk||e.tgt.team!=="foe"||!rank("wl_ink"))return;write(h,e.tgt,V("wl_ink"))});
const clerks=()=>NB.ents.filter(e=>e.clerk&&e.alive&&!e.gone);
/* a clerk leaves his place, sits down on the foe with the whole stamp, and is back before anybody complains */
function rush(h,e,x,z,t,i){
  const x0=e.x,z0=e.z,a=i*2.4,ai=e.ai;if(e.dive)return;e.dive=true;let q=-.07*i,hit=false;e.ai=(e,dt)=>{C.halt(e);q+=dt;const k=clamp(q/.24,0,1);if(t&&t.alive){x=t.x;z=t.z}if(k<1){e.x=lerp(x0,x+sin(a)*.5,k*k);e.z=lerp(z0,z+cos(a)*.5,k*k);e.face=Math.atan2(x-e.x,z-e.z)}
   else if(!hit){hit=true;e.model.play("throw");const o=SEAL();prop(o,{dur:.42,update(p){const s=Math.min(1,p.t*14),w=Math.min(1,(.42-p.t)*6);o.position.set(x+sin(a)*.6,1.3+.25*i%1,z+cos(a)*.5+.4);o.rotation.z=a;o.scale.setScalar(Math.max(.01,(1.5-.45*s)*w))}});for(const f of C.circle("hero",x,z,2.2*area(h)))C.damage(e,f,V("wl_rush"),{school:"hollow",kind:"boon",knock:3});fx.burst(x,1.2,z,{school:"hollow",n:12,speed:7,size:.18});fx.ring(x,z,2.1,{school:"hollow",dur:.25});sfx("stamp",x,{pitch:.9+.09*i});lit(x,z,"hollow",20);NB.render.shake(.16)}
   if(q>.5){e.ai=ai;e.dive=false;e.note=.6}};
}
/* the ghost with the tall hat: every two seconds he throws his chains and reels them in */
function tall(h,x,z){
  for(const e of NB.ents)if(e.tallhat&&e.alive)C.remove(e);const p=C.free(x,z,.5);fx.column(x,z,{school:"hollow",dur:.6,r:.8});fx.burst(x,1.6,z,{school:"hollow",n:18,speed:5,size:.2,up:4});sfx("chainGhost",x,{pitch:.6,vol:1.2});sfx("summon",x,{pitch:.7});
  C.minion({name:"The Tall Hat",type:"clerk",tallhat:true,x:p.x,z:p.z,face:0,model:TALL(),hp:9999,maxHp:9999,r:.4,h:2.6,speed:2.2,dur:10,note:.55,untargetable:true,ghost:true,flying:true,ai(e,dt){const h=NB.hero;C.halt(e);if(!h)return;const t=seen(e.x,e.z,11);if(t){e.face=NB.turn(e.face,NB.ang(e,t),5*dt);if(NB.dist(e,t)>3)C.moveTo(e,t.x,t.z)}if((e.note-=dt)>0||!t)return;e.note=2;e.model.play("throw");sfx("chain",e.x,{pitch:.7});
   const l=C.circle("hero",e.x,e.z,8.5).sort((a,b)=>NB.dist(a,e)-NB.dist(b,e)).slice(0,3);for(const f of l){C.shoot({src:e,x:e.x,z:e.z,ang:NB.ang(e,f),speed:30,r:.35,range:12,homing:16,target:f,school:"hollow",visual:"chain",onHit(f){C.damage(e,f,V("wl_tall"),{school:"hollow",kind:"second"});if(!f.alive)return;const a=NB.ang(e,f);if(C.pull(f,e.x+sin(a)*(f.r+1),e.z+cos(a)*(f.r+1),.28))C.after(.3,()=>{if(f.alive&&!f.gone)C.control(f,"root",1,{src:NB.hero})});fx.beam(e.x,1.3,e.z,f.x,1,f.z,{school:"hollow",w:.12,dur:.35});fx.burst(f.x,1,f.z,{school:"steel",n:6,speed:4,size:.13})}})}}});
}
/* everybody stamps at once */
function order(h,q,ab){
  const n=V("wl_order"),l=clerks(),t=q.t&&q.t.alive?q.t:seen(q.x,q.z,5);if(!t)return;sfx("whip",h.x,{pitch:1.1,vol:.7});
  l.forEach((e,i)=>C.after(.05*i,()=>{if(!e.alive||!t.alive||t.gone)return;e.note=1.05;e.model.play("throw");const o=SEAL(),p=C.shoot({src:e,x:e.x,z:e.z,ang:NB.ang(e,t),speed:27,r:.4,range:18,homing:14,target:t,school:"hollow",visual:"bolt",onHit(f){C.damage(e,f,n,{school:"hollow",kind:"second",knock:3});fx.ring(f.x,f.z,1.3,{school:"hollow",dur:.25});fx.burst(f.x,1.2,f.z,{school:"hollow",n:9,speed:6,size:.15});sfx("stamp",f.x,{vol:.6,pitch:1.1+.06*i})}});carry(p,o,(o,s)=>{o.scale.setScalar(1.05);o.rotation.z=s*13})}));
  const b=ox(h);if(!b)return;const a=NB.ang(t,b),o=FORK();if(!(b.fight>0)){b.goal={x:t.x+sin(a)*(t.r+1.5),z:t.z+cos(a)*(t.r+1.5),t:.55};b.big=.6;b.bigK=1.5}b.model.play("attack1",{dur:.4});
  C.after(.22,()=>{if(!t.alive||t.gone||!b.alive){return}prop(o,{dur:.4,update(p){const f=Math.min(1,p.t/.08);o.position.set(t.x,(1-f*f)*3,t.z);o.rotation.set(.2,.4,0);o.scale.setScalar(Math.max(.01,.8*Math.min(1,(.4-p.t)*8)))}});C.after(.08,()=>{if(!t.alive)return;C.damage(b,t,n,{school:"hollow",kind:"second",knock:4});fx.ring(t.x,t.z,1.9,{school:"hollow",dur:.3});fx.burst(t.x,.6,t.z,{school:"steel",n:9,speed:5,size:.16});sfx("hitHeavy",t.x,{vol:.8});NB.render.shake(.2)})});
}

/* ================= path 3: the verdict ================= */
/* pages that burn while they fall */
function burning(h){for(let i=0;i<9;i++)C.after(.4+i*.16,()=>{
  if(!h.alive)return;const l=C.foesOf("hero").filter(e=>C.sees(e)&&NB.dist(e,h)<16),t=l.length?NB.pick(l):null,q=t?{x:t.x,z:t.z}:C.free(h.x+NB.rand(-5,5),h.z+NB.rand(-5,5),.4),o=LEAFLET(),R=2,f=new T.Group();o.rotation.order="YXZ";f.add(o);let e=0;sfx("page",q.x,{vol:.5,pitch:1+.05*i});
  prop(f,{dur:.44,update(p,dt){const k=p.t/.44;if(t&&t.alive){q.x=t.x;q.z=t.z}f.position.set(q.x+(1-k)*1.6,.3+(1-k*k)*8,q.z);o.rotation.set(-1.1+k*2,k*4,k*7);o.scale.setScalar(3.1);if((e-=dt)<=0){e=.035;fx.burst(f.position.x,f.position.y,f.position.z,{school:"ember",n:4,speed:2,size:.26,up:2})}},end(){if(!h.alive)return;fx.explode(q.x,q.z,R,{school:"ember",dur:.5});fx.ring(q.x,q.z,R*area(h),{school:"ember",dur:.3});lit(q.x,q.z,"ember",30,.3,9);sfx("fire",q.x,{pitch:.9});sfx("slam",q.x,{vol:.5,pitch:1.3});NB.render.shake(.24);around(h,q.x,q.z,R,V("wl_pages"),{school:"ember",kind:"boon",knock:5})}})})}

/* ---- where the four places in his own file call back ---- */
J.struck=(h,l,ab)=>{
  if(rank("wl_mark"))for(const e of l){if(!e.alive)continue;C.status(e,"warlock_red",{src:h,dur:5});const s=LINE();s.rotation.order="YXZ";cling(e,s,5.2,p=>{const u=C.has(e,"warlock_red");if(!u)return false;const f=Math.min(1,p.t*8)*Math.min(1,u.t*5),k=Math.max(.7,e.r*1.35);s.position.set(e.x,(e.y||0)+(e.h||1.8)+.28,e.z);s.rotation.set(LEAN,0,.04);s.scale.set(k*f+.01,1.2*f+.01,1.2*f+.01);return true})}
  if(rank("wl_now")){let sum=0;for(const e of l){const s=e.alive&&C.has(e,"warlock_days");if(!s||!(s.owe>4))continue;const n=s.owe*.5;s.owe-=n;count(s);sum+=n;collect(()=>C.damage(h,e,n,{school:"hollow",ability:ab,kind:"days",crit:-9,knock:3}));fx.explode(e.x,e.z,1.1+Math.min(1,n/150),{school:"hollow",dur:.35});const o=SEAL(),y=(e.h||1.8);prop(o,{dur:.45,update(p){const f=Math.min(1,p.t/.08);o.position.set(e.x,y*.65,e.z+e.r+.2);o.rotation.z=-.15;o.scale.setScalar(Math.max(.01,(2-.9*f)*Math.min(1,(.45-p.t)*7)))}})}if(sum>0){sfx("coin",h.x,{pitch:.8});sfx("chainGhost",l[0].x,{pitch:.8});NB.hitstop(.04);NB.render.shake(clamp(.15+sum*.0006,.15,.5))}}
};
J.spent=(h,n)=>{const v=V("wl_ward");if(!v)return;C.shield(h,v*n);const o=SEAL();prop(o,{dur:.5,update(p){o.position.set(h.x,1.15,h.z+.7);o.scale.setScalar(Math.max(.01,(1.2+p.t)*Math.min(1,p.t*9,(.5-p.t)*5)))}});fx.ring(h.x,h.z,1.5,{school:"hollow",dur:.35});sfx("ward",h.x,{pitch:.8,vol:.8})};
J.landed=(h,x,z,R,t,ab)=>{if(rank("wl_rush")){const u=t||seen(x,z,4);clerks().forEach((e,i)=>rush(h,e,x,z,u,i))}if(rank("wl_tall"))tall(h,x,z)};
J.closed=(h,q,R,ab)=>{if(rank("wl_office")){J.callClerks(h,6);rouse(h,10,2.5)}if(rank("wl_pages"))burning(h)};

/* ================= the nodes ================= */
const ic=(glyph,school="hollow")=>({glyph,school});
NB.builds.warlock={skills:[Z,X,Q],
 paths:[{id:"days",name:"Count the Days",glyph:"hourglass",school:"hollow",line:"Write their days down, then wait. The book does the rest."},{id:"office",name:"The Office",glyph:"bull",school:"spirit",line:"Why fight, when there is staff?"},{id:"verdict",name:"Final Verdict",glyph:"ledger",school:"ember",line:"Save your souls, then say it once and loudly."}],
 nodes:[
 /* count the days */
 {id:"wl_pen",path:0,row:1,name:"A Darker Ink",icon:ic("brush"),max:2,v:{a:[.3,.2]},desc:"All days you write are {a%} more."},
 {id:"wl_heirs",path:0,row:1,name:"Two Heirs",icon:ic("chain"),max:1,v:{},desc:"When a foe dies, the two nearest foes share all of its days and nothing is lost."},
 {id:"wl_rain",path:0,row:2,name:"Black Rain",icon:ic("cloud"),max:1,v:{a:[100,0]},slot:2,desc:"Two Small Strokes becomes a cloud of ink that follows a foe for 5 seconds. It slows all foes below and writes {a#} days on them every second.",
  change(ab,v){Object.assign(ab,{name:"Black Rain",icon:ic("cloud"),school:"hollow",cd:6,lock:.42,wind:.2,move:.4,anim:"wl_stir",desc:"A cloud of ink follows a foe for 5 seconds.\nIt slows all foes below and writes "+NB.n(v.a)+" days on them every second.",use:rain})}},
 {id:"wl_rest",path:0,row:2,name:"Interest",icon:ic("heart"),max:2,v:{a:[.4,.3]},desc:"Days heal you {a%} more."},
 {id:"wl_scream",path:0,row:3,pick:"summons",name:"They Know Why",icon:ic("moth"),max:1,v:{a:[90,0]},slot:6,desc:"While foes run from your Summons to Court, {a#} days are written on them every second.",change(ab,v){ab.desc="Pages stick to all foes near you, and they run from you for 2.5 seconds.\nWhile they run, "+NB.n(v.a)+" days are written on them every second. Kings only stagger."}},
 {id:"wl_knees",path:0,row:3,pick:"summons",name:"On Their Knees",icon:ic("anvil"),max:1,v:{},slot:6,desc:"Foes no longer run from Summons to Court. A stone seal holds them down, and they can do nothing for 2 seconds.",change(ab){ab.desc="Pages stick to all foes near you.\nA stone seal holds them down, and they can do nothing for 2 seconds. Kings only stagger."}},
 {id:"wl_nine",path:0,row:4,name:"Nine Pages",icon:ic("book"),max:1,v:{a:[12,0]},desc:"The third light attack throws nine pages at all foes in reach, {a#} damage each.",
  form:{LLL(old,v){return{name:"Nine Pages",desc:"Nine pages fly at all foes in reach, "+NB.n(v.a)+" each.",anim:"wl_decree",wind:.14,range:15,use(h,aim,ab){const l=C.foesOf("hero").filter(e=>C.sees(e)&&NB.dist(h,e)<15).sort((a,b)=>(b===aim.target)-(a===aim.target)||NB.dist(h,a)-NB.dist(h,b)),m=mouth(h,aim.ang,.5);sfx("page",h.x,{pitch:.9,vol:1.2});sfx("fan",h.x,{vol:.5});fx.burst(m.x,1.4,m.z,{school:"hollow",n:10,speed:5,size:.15});lit(h.x,h.z,"hollow",18);
   for(let i=0;i<9;i++){const t=l.length?l[i%l.length]:null;C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang+(i-4)*.36,speed:21+i%3*3,r:.28,range:20*area(h),homing:t?9:0,target:t,school:"hollow",visual:"paper",dmg:v.a,knock:1.5,ability:ab,onHit(t,p){fx.burst(p.x,1.1,p.z,{school:"hollow",n:6,speed:4,size:.13});sfx("paper",t.x,{vol:.4,pitch:.9+.05*i})}})}}}}}},
 {id:"wl_strike",path:0,row:5,name:"Struck Out Early",icon:ic("skull"),max:1,v:{a:[160,0]},desc:"A name is struck out as soon as its days reach 70% of the health that is left. The ink then bursts for {a#} on all foes nearby."},
 /* the office */
 {id:"wl_staff",path:1,row:1,name:"More Paperwork",icon:ic("ledger","spirit"),max:2,v:{a:[.3,.2]},desc:"Your clerks and Ox-Head deal {a%} more damage.",mods(m,v){m.minion+=v.a}},
 {id:"wl_third",path:1,row:1,name:"One More Chair",icon:ic("door","spirit"),max:1,v:{},slot:3,desc:"Ox-Head's Fork calls three clerks instead of two."},
 {id:"wl_ox",path:1,row:2,name:"Ox-Head Himself",icon:ic("bull","spirit"),max:1,v:{a:[75,0]},slot:3,desc:"After his Fork, Ox-Head fights for 8 seconds: each sweep hits all foes in front of him for {a#}, and they attack him instead of you.",
  change(ab,v){const use=ab.use;ab.desc="Stun a foe for "+NB.n(80)+" and hit all nearby for "+NB.n(110)+". For 1 soul, clerks come for 12 seconds.\nThen Ox-Head fights for 8 seconds, "+NB.n(v.a)+" with each sweep, and foes attack him.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);if(ab.cdT>0&&ab.cdT<=.5)return;C.after(.75,()=>{if(h.alive)rouse(h,8,1.7)})}}},
 {id:"wl_ink",path:1,row:2,name:"Red Ink",icon:ic("drop","spirit"),max:2,v:{a:[12,8]},desc:"Every stamp of a clerk also writes {a#} days."},
 {id:"wl_rush",path:1,row:3,pick:"notice",name:"Everybody Sign Here",icon:ic("fist","spirit"),max:1,v:{a:[120,0]},slot:4,desc:"When Final Notice lands, every clerk jumps after it and stamps all foes close by for {a#}."},
 {id:"wl_tall",path:1,row:3,pick:"notice",name:"The Tall Hat",icon:ic("chain","spirit"),max:1,v:{a:[70,0]},slot:4,desc:"Final Notice leaves a ghost with a tall hat for 10 seconds. Every 2 seconds his chains pull in three foes for {a#} and hold them for 1 second."},
 {id:"wl_order",path:1,row:4,name:"That Was an Order",icon:ic("hand","spirit"),max:1,v:{a:[60,0]},desc:"With the first heavy attack, all clerks and Ox-Head hit the foe at the same time for {a#} each.",
  form:{H(old,v){const use=old.use;return{desc:"Ink runs across the floor: "+NB.n(95)+" to all foes in a line. All clerks and Ox-Head hit the foe for "+NB.n(v.a)+" each.",use(h,aim,ab,c){use.call(this,h,aim,ab,c);const t=c&&c.target&&c.target.alive?c.target:near(h,aim,15,4);if(t)order(h,{x:t.x,z:t.z,t},ab)}}}}},
 {id:"wl_office",path:1,row:5,name:"The Whole Office",icon:ic("bull","ember"),max:1,v:{a:[120,0]},slot:5,desc:"The Book Closes also calls six clerks, and Ox-Head grows huge and fights for 10 seconds, {a#} with each sweep.",
  change(ab,v){ab.desc="The Book slams shut on foes for "+NB.n(2400)+" damage, and all their days fall due.\nSix clerks come, and a huge Ox-Head fights for 10 seconds, "+NB.n(v.a)+" with each sweep."}},
 /* final verdict */
 {id:"wl_loud",path:2,row:1,name:"Louder",icon:ic("ledger","ember"),max:2,v:{a:[.18,.12]},desc:"Final Notice and The Book Closes deal {a%} more damage.",mods(m,v){m.slot[4]+=v.a;m.slot[5]+=v.a}},
 {id:"wl_ward",path:2,row:1,name:"Officially Protected",icon:ic("shield"),max:1,v:{a:[14,0]},desc:"Every soul you spend gives you a shield of {a#}."},
 {id:"wl_all",path:2,row:2,name:"Everything You Have",icon:ic("sun","ember"),max:1,v:{a:[250,0]},slot:4,desc:"Final Notice takes all your souls, 1 to 5, and hits for {a#} for each of them. The more souls, the bigger the ball.",
  change(ab,v){Object.assign(ab,{all:v.a,name:"Everything You Have",icon:ic("sun","ember"),usable:needFoe(15,J.soulful(1)),desc:"A ball of ink takes all your souls, 1 to 5.\nFor each of them it hits for "+NB.n(v.a)+", and foes close by for "+NB.n(v.a/3)+"."})}},
 {id:"wl_tired",path:2,row:2,name:"Bad Conscience",icon:ic("tear"),max:2,v:{a:[.08,.05]},desc:"Foes with days deal {a%} less damage.",on:{preDamage(e,v){if(e.src&&e.src.team==="foe"&&e.tgt&&e.tgt.team==="hero"&&C.has(e.src,"warlock_days"))e.amount*=1-v.a}}},
 {id:"wl_now",path:2,row:3,pick:"strokes",name:"Payable at Once",icon:ic("coin","ember"),max:1,v:{},slot:2,desc:"At the end of your Q skill, half of all days on the foes it hit fall due at once."},
 {id:"wl_mark",path:2,row:3,pick:"strokes",name:"Underlined",icon:ic("brush","ember"),max:1,v:{},slot:2,desc:"Foes hit by your Q skill are underlined and take 18% more damage for 5 seconds."},
 {id:"wl_burn",path:2,row:4,name:"The Ink Burns",icon:ic("flame","ember"),max:1,v:{a:[110,0]},desc:"The ink of the first heavy attack catches fire and burns all foes in the line for {a#}.",
  form:{H(old,v){const use=old.use;return{name:"Burning Stroke",use(h,aim,ab,c){use.call(this,h,aim,ab,c);const a=aim.ang,x=h.x,z=h.z,s=sin(a),k=cos(a),L=Math.max(5,reach(x,z,a,14));C.after(.5,()=>{if(!h.alive)return;sfx("ignite",x+s*3,{pitch:.8,vol:1.2});sfx("fire",x+s*6,{pitch:.8});NB.render.shake(.3);lit(x+s*L*.5,z+k*L*.5,"ember",36,.45,14);for(let i=0;i<7;i++){const d=1+i*(L-1)/6;C.after(i*.03,()=>{fx.explode(x+s*d,z+k*d,1.25,{school:"ember",dur:.45});fx.burst(x+s*d,.5,z+k*d,{school:"ember",n:6,speed:4,size:.22,up:5})})}
    for(const e of C.line("hero",x,z,a,L,2.2*area(h)))C.after(NB.dist(e,{x,z})*.013,()=>{if(e.alive&&!e.gone)C.damage(h,e,v.a,{school:"ember",ability:ab,kind:"second",knock:5,from:{x,z}})})})}}}}},
 {id:"wl_pages",path:2,row:5,name:"Burning Pages",icon:ic("sun","ember"),max:1,v:{a:[190,0]},slot:5,desc:"After The Book Closes, nine burning pages fall on foes, and each one bursts for {a#}.",
  change(ab,v){ab.desc="The Book slams shut on foes for "+NB.n(2400)+" damage, and all their days fall due.\nThen nine burning pages fall from it and burst for "+NB.n(v.a)+" each."}}
 ]};
for(const n of NB.builds.warlock.nodes)node[n.id]=n;
})();
