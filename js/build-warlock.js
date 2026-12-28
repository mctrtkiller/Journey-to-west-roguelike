/* The Eighty-First Trial: the builds of Judge Cui. Three new skills, three ways to judge: days, clerks, the verdict */
"use strict";(()=>{
const C=NB.combat,T=THREE,PI=Math.PI,TAU=NB.TAU,K=NB.kit.far,H=NB.kit.heroes,rank=NB.rank,J=NB.own.warlock,
 {sfx,fx,lit,area,near,prop,mesh,geo,solid,clear,inked,ease,lathe,LEAN,SEAL,LINE,LEAFLET,BOOK,FORK,carry,mouth,reach,back,isTrue,needFoe,huGoal,huClear,wlBlock}=K,{write,owes,count,soulIn,collect,seen}=J,{direct,ready,readyOn,slotOf}=NB.kit.run;
const clamp=NB.clamp,lerp=NB.lerp,sin=Math.sin,cos=Math.cos;
let node={};const V=(id,k="a")=>{const n=rank(id);if(!n)return 0;const q=node[id].v[k];return q[0]+q[1]*(n-1)};
const mine=()=>{const h=NB.hero;return h&&h.cls==="warlock"&&h.alive?h:null},ox=h=>J.wlOx(h);
/* damage of a node: grows with him, but sets nothing else off and is not written into the book */
const extra=(h,t,n,o)=>C.damage(h,t,n,Object.assign({school:"hollow",kind:"second"},o));
const around=(h,x,z,r,n,o={},each)=>{const l=C.circle("hero",x,z,r*area(h));for(const e of l){if(e===o.skip)continue;extra(h,e,n,Object.assign({from:{x,z}},o));if(each&&e.alive)each(e)}return l};
/* what the book, the brush and the clerks ask before they work */
J.mod={get pen(){return 1+V("wl_pen")},get back(){const h=NB.hero;return(1+V("wl_rest"))*(h&&C.has(h,"warlock_signed")?2:1)},get line(){return rank("wl_strike")?.7:1},get heirs(){return rank("wl_heirs")>0},get clerks(){return rank("wl_third")?3:2},get most(){return rank("wl_office")?6:4},get spill(){return V("wl_spill")},get fly(){return rank("wl_fly")>0}};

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

NB.defStatus("warlock_candle",{name:"Candles",desc:"With five of them, your next Final Notice makes all days fall due.",glyph:"lantern",school:"hollow",dur:99,maxStacks:5,harmful:false});
NB.defStatus("warlock_nap",{name:"Taking a Nap",glyph:"moon",school:"hollow",dur:3.5,stun:true});
NB.defStatus("warlock_oxpays",{name:"The Ox Pays",desc:"Ox-Head takes a part of every blow for you.",glyph:"bull",school:"hollow",dur:8,harmful:false});
NB.defStatus("warlock_open",{name:"Open",desc:"The office works day and night.",glyph:"door",school:"hollow",dur:.6,harmful:false});
NB.defStatus("warlock_draft",{name:"Already Written",desc:"Your next Final Notice is cast faster.",glyph:"book",school:"hollow",dur:12,maxStacks:3,harmful:false});
NB.defStatus("warlock_court",{name:"Silence in Court",desc:"Shots fall down inside the fence.",glyph:"bell",school:"hollow",dur:6,harmful:false});
NB.defStatus("warlock_hush",{name:"In Court",desc:"Deals less damage and walks slowly.",glyph:"bell",school:"hollow",dur:.6,mods:{dealt:.7,speed:.6}});
NB.defStatus("warlock_case",{name:"In Session",desc:"Heavy attacks and Final Notices are stronger.",glyph:"gavel",school:"hollow",dur:12,maxStacks:5,harmful:false});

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

/* ================= the second half of his file: helpers ================= */
/* days that fall due while the rest stays in the book: they are not written down a second time */
const due=(h,t,n,o)=>collect(()=>C.damage(h,t,n,Object.assign({school:"hollow",kind:"days",crit:-9},o)));
const written=()=>C.foesOf("hero").filter(e=>e.alive&&owes(e)>1);
/* a stamp that falls on somebody and stays for a moment */
const stampOn=(e,k=1.2,dur=.45)=>{const o=SEAL(),y=(e.h||1.8)*.65;prop(o,{dur,update(p){const f=Math.min(1,p.t/.08);o.position.set(e.x,y,e.z+e.r+.25);o.rotation.z=-.15;o.scale.setScalar(Math.max(.01,k*(1.8-.8*f)*Math.min(1,(dur-p.t)*7)))}})};
/* a candle for the dead, with a flame of its own colour */
const CANDLE=()=>inked("wlCandle",()=>[[new T.CylinderGeometry(.075,.09,.34,9),"#f4ead2",{p:[0,.17,0],glow:.25,grad:.4}],[lathe([[.09,0],[.15,.01],[.16,.05],[.1,.06]],10),"#8b5a2c",{glow:.2}],[lathe([[.005,.33],[.05,.4],[.045,.47],[.005,.62]],8),"#c9a8ff",{glow:2,grad:0}]],.02);
/* five places above his head, one for every candle */
function candles(h){const v=h.vars;if(v.lights&&!v.lights.gone)return;const g=new T.Group(),l=[0,1,2,3,4].map(()=>{const o=CANDLE();g.add(o);o.userData.k=0;return o});
  v.lights=prop(g,{dur:9999,update(p,dt){if(h!==NB.hero||!h.alive||!rank("wl_candle"))return false;const n=v.lit||0;g.position.set(h.x,(h.y||0)+2.95,h.z);l.forEach((o,i)=>{const u=o.userData,a=(i-2)*.42;u.k=NB.damp(u.k,i<n?1:0,10,dt);o.visible=u.k>.03;o.position.set(sin(a)*1.15,cos(a)*.42+.04*sin(p.t*2.4+i),0);o.rotation.z=-a*.35;o.scale.setScalar(Math.max(.01,u.k*(n>4?1.25+.08*sin(p.t*9+i):1)))})}})}
/* all days on everybody fall due at once, and nobody strikes them out of the book */
function vigil(h,x,z){h.vars.lit=0;h.vars.wax=0;C.cleanse(h,"warlock_candle");const l=written();sfx("bell",h.x,{pitch:.5,vol:1.3});sfx("chainGhost",h.x,{pitch:.6});fx.ring(h.x,h.z,3,{school:"hollow",dur:.5});NB.render.shake(.18);
  l.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).forEach((e,i)=>C.after(.12+.07*Math.min(i,12),()=>{if(!e.alive||e.gone||!h.alive)return;const n=owes(e);if(n<1)return;fx.beam(h.x,2.9,h.z,e.x,1.2,e.z,{school:"hollow",w:.2,dur:.3});fx.explode(e.x,e.z,1.2+Math.min(1,n/220),{school:"hollow",dur:.4});stampOn(e,1.3);sfx("coin",e.x,{pitch:.7+.05*i,vol:.8});if(i<5)NB.hitstop(.02);due(h,e,n,{knock:4})}))}
/* every line he writes brings wax for the candles */
J.wrote=(h,t,n)=>{if(!rank("wl_candle")||(h.vars.lit||0)>4)return;const v=h.vars;v.wax=(v.wax||0)+n;const need=V("wl_candle");if(v.wax<need)return;v.wax=Math.min(need-1,v.wax-need);lightUp(h,(v.lit||0)+1)};
function lightUp(h,n){h.vars.lit=n;candles(h);const s=C.status(h,"warlock_candle",{src:h,dur:99});if(s)s.stacks=n;sfx(n>4?"bell":"ignite",h.x,{pitch:n>4?.8:1.2+.1*n,vol:n>4?1:.5});if(n>4){fx.ring(h.x,h.z,2.4,{school:"hollow",dur:.4});lit(h.x,h.z,"hollow",24)}}
/* a nightcap for people who have worked long enough */
const CAP=()=>inked("wlCap",()=>[[lathe([[.27,-.02],[.29,.04],[.27,.09]],12),"#f6efe0",{glow:.4,grad:0}],[new T.ConeGeometry(.25,.5,12),"#8d79d8",{p:[.03,.3,0],r:[0,0,-.16],glow:.3}],[new T.ConeGeometry(.13,.42,10),"#8d79d8",{p:[.2,.52,0],r:[0,0,-1.75],glow:.3}],[new T.SphereGeometry(.09,8,7),"#f6efe0",{p:[.42,.46,0],glow:.6}]],.02);
function nap(h,e){const s=C.control(e,"warlock_nap",3.5,{src:h});if(!s||s.id!=="warlock_nap")return;const o=CAP(),k=1.1*Math.max(1,Math.sqrt(e.r/.45));let n=.3;sfx("ctlFear",e.x,{pitch:1.6,vol:.3});cling(e,o,4,(p,dt)=>{const c=C.has(e,"warlock_nap");if(!c)return false;o.position.set(e.x,(e.y||0)+(e.h||1.8)*(.98+.02*sin(p.t*2.6)),e.z+.05);o.rotation.z=.1*sin(p.t*2.6);o.scale.setScalar(Math.max(.01,k*Math.min(1,p.t*7,c.t*7)));if((n-=dt)<=0){n=.8;fx.burst(e.x+.3,(e.h||1.8)+.5,e.z,{school:"hollow",n:2,speed:.6,size:.22,up:1.6})}return true})}

/* a clerk with a career: a gilded frame round the lamp and a bigger opinion */
const RANKED=()=>inked("wlRanked",()=>[[new T.TorusGeometry(.3,.035,6,20),"#e3b04b",{p:[0,0,0],r:[PI/2,0,0],glow:.7,grad:0}],...[0,1,2,3,4].map(i=>[new T.ConeGeometry(.05,.2,5),"#f0c766",{p:[sin(i*TAU/5)*.3,.12,cos(i*TAU/5)*.3],glow:.8,grad:0}])],.018);
function promote(e){e.ranked=true;const o=RANKED();cling(e,o,40,p=>{o.position.set(e.x,(e.y||0)+2.05+.05*sin(p.t*3),e.z);o.rotation.y=p.t;o.scale.setScalar(Math.max(.01,1.15*Math.min(1,p.t*6)));e.model.root.scale.setScalar(1+.25*Math.min(1,p.t*4));return true});sfx("bellSmall",e.x,{pitch:1.3,vol:.7});fx.ring(e.x,e.z,1.2,{school:"hollow",dur:.3});fx.burst(e.x,1.6,e.z,{school:"radiant",n:12,speed:4,size:.14,up:3})}
J.stamped=(e,t)=>{if(e.ranked&&rank("wl_career")>2){const u=seen(t.x,t.z,8,[t]);if(u)J.stampAt(e,u)}};
/* a block of red stone, as large as a door, for whoever is next */
function doorStamp(h,t,n){const o=wlBlock(),R=2.2*area(h),q={x:t.x,z:t.z};let done=false;fx.ring(q.x,q.z,R,{school:"hollow",dur:.35});prop(o,{dur:.8,update(p){const f=clamp(p.t/.3,0,1);if(!done&&t.alive&&f<.7){q.x=t.x;q.z=t.z}o.position.set(q.x,(1-f*f)*7+Math.max(0,p.t-.5)*16,q.z);o.rotation.set((1-f)*.2,.3,0);o.scale.setScalar(.82*Math.min(1,p.t*8,(.8-p.t)*8)+.01);if(f>=1&&!done){done=true;around(h,q.x,q.z,2.2,n,{knock:4});fx.ring(q.x,q.z,R,{school:"hollow",dur:.3});fx.burst(q.x,.4,q.z,{school:"steel",n:12,speed:6,size:.18,up:3});sfx("stamp",q.x,{pitch:.65,vol:1.1});lit(q.x,q.z,"hollow",24);NB.render.shake(.14)}}})}

/* the low fence of a court room, eight posts and a rail; the size is built in: 4.4 */
const FENCE=()=>inked("wlFence",()=>{const W="#7a4634",G="#c9963f",R=4.4,l=[];for(let i=0;i<16;i++){const a=i*TAU/16,x=sin(a)*R,z=cos(a)*R;l.push([new T.CylinderGeometry(.06,.075,.62,7),W,{p:[x,.31,z]}],[new T.SphereGeometry(.09,7,6),G,{p:[x,.66,z],glow:.4}])}for(const y of[.22,.52])l.push([new T.TorusGeometry(R,.032,5,64),y>.4?G:W,{p:[0,y,0],r:[PI/2,0,0],glow:.15}]);return l},.02);
function court(h){const x=h.x,z=h.z,R=4.4*area(h),o=FENCE(),D=6;let n=0;sfx("gong",x,{pitch:.9,vol:.8});sfx("woodfish",x,{pitch:.5,vol:1.2});fx.ring(x,z,R,{school:"hollow",dur:.5});C.status(h,"warlock_court",{src:h,dur:D});
  prop(o,{dur:D+.3,update(p,dt){if(!h.alive)return false;const u=ease(p.t*4)*Math.min(1,(p.dur-p.t)*4);o.position.set(x,-.8*(1-u),z);o.scale.set(R/4.4,1,R/4.4);if(p.t>D)return;const k=huClear(h,h.abs[6],q=>Math.hypot(q.x-x,q.z-z)<R);if(k)sfx("paper",x,{pitch:.8,vol:.8});if((n-=dt)<=0){n=.25;for(const e of C.circle("hero",x,z,R))C.status(e,"warlock_hush",{src:h,dur:.6})}}})}
/* a hammer for people who go on talking */
const GAVEL=()=>inked("wlGavel",()=>[[new T.CylinderGeometry(.42,.42,1.25,14),"#7a3b30",{r:[0,0,PI/2],glow:.1}],...[-.55,.55,-.3,.3].map(x=>[new T.TorusGeometry(.43,.05,6,18),"#d9a94c",{p:[x,0,0],r:[0,PI/2,0],glow:.35}]),[new T.CylinderGeometry(.085,.11,2.7,9),"#5a2c26",{p:[0,0,1.35],r:[PI/2,0,0]}],[new T.SphereGeometry(.17,9,7),"#d9a94c",{p:[0,0,2.7],glow:.35}]],.03);
function gavel(h,t,n){const o=GAVEL(),R=2.6*area(h),q={x:t.x,z:t.z};let done=false;o.rotation.order="YXZ";sfx("swingHeavy",q.x,{pitch:.7});prop(o,{dur:.72,update(p){const f=clamp(p.t/.26,0,1),w=f*f*f;if(!done&&t.alive){q.x=t.x;q.z=t.z}const a=-1.5*(1-w)-(p.t>.45?(p.t-.45)*3:0),L=2.7*1.5;/* the end of the handle stays where a judge would hold it */o.position.set(q.x,.62-sin(a)*L,q.z+L*(1-cos(a)));o.rotation.set(a,0,0);o.scale.setScalar(1.5*Math.min(1,p.t*9,(.72-p.t)*7)+.01);
   if(f>=1&&!done){done=true;around(h,q.x,q.z,2.6,n,{knock:6});fx.explode(q.x,q.z,R*.8,{school:"hollow",dur:.4});fx.ring(q.x,q.z,R,{school:"hollow",dur:.35});fx.ground(q.x,q.z,1.6,{school:"steel",dur:3});sfx("woodfish",q.x,{pitch:.35,vol:1.5});sfx("slam",q.x,{pitch:.9,vol:.8});lit(q.x,q.z,"hollow",32);NB.hitstop(.04);NB.render.shake(.18)}}})}
{const landed=J.landed;J.landed=(h,x,z,R,t,ab)=>{landed(h,x,z,R,t,ab);if(rank("wl_candle")&&(h.vars.lit||0)>4)C.after(.1,()=>{if(h.alive)vigil(h,x,z)})};
 const closed=J.closed;J.closed=(h,q,R,ab)=>{closed(h,q,R,ab);if(rank("wl_candle"))lightUp(h,5)}}

/* a struck name leaves its bill to the neighbours */
NB.on("execute",e=>{const h=mine(),t=e.tgt;if(!h||!t||rank("wl_late")<3)return;C.after(.2,()=>{const l=C.circle("hero",t.x,t.z,4.5*area(h)).filter(q=>q!==t);if(!l.length||!h.alive)return;fx.ring(t.x,t.z,4.5*area(h),{school:"hollow",dur:.4});sfx("page",t.x,{pitch:.9,vol:.9});for(const q of l){write(h,q,150);fx.beam(t.x,1.2,t.z,q.x,1.2,q.z,{school:"hollow",w:.14,dur:.3});stampOn(q,.7,.4)}})});
/* ================= the nodes ================= */
const ic=(glyph,school="hollow")=>({glyph,school});
NB.builds.warlock={skills:[Z,X,Q],
 bonds:[
  {name:"A Small Fee",icon:ic("coin"),v:{a:[100,0],b:[8,0]},desc:"A foe with days who hits you pays a fee: {a#} more days, and you heal {b#}. Once a second for each foe.",on:{damage(e,v,b){const h=mine(),s=e.src;if(!h||e.tgt!==h||!s||s.team!=="foe"||!s.alive||e.kind==="dot"||owes(s)<1||!readyOn(b,s,1))return;write(h,s,v.a);C.heal(h,h,v.b,{quiet:true});stampOn(s,.7,.35);fx.beam(s.x,1.1,s.z,h.x,1.3,h.z,{school:"hollow",w:.12,dur:.25})}}},
  {name:"Walk-In Clerk",icon:ic("door","spirit"),v:{a:[1,0]},desc:"Every Final Notice brings a clerk with it. He stays for 12 seconds and stamps your foes.",on:{ability(e,v){const h=mine();if(h&&e.h===h&&e.a.slot===4)C.after(.3,()=>{if(h.alive)J.callClerks(h,v.a)})}}},
  {name:"Said Loudly Once",icon:ic("sun","ember"),v:{a:[260,0]},desc:"When your fifth soul arrives, a ball of ink flies at the nearest foe and hits for {a#}.",tick(dt,v,b){const h=mine();if(!h)return;const n=h.vars.souls>4.99;if(n&&b.was===false&&ready(b,3)){const t=NB.lock&&NB.lock.alive&&NB.dist(h,NB.lock)<14?NB.lock:seen(h.x,h.z,14);if(t){const o=J.INKSUN(),x=h.x,z=h.z,D=clamp(NB.dist(h,t)/17,.22,.8);sfx("wave",h.x,{pitch:.8,vol:.8});prop(o,{dur:D,update(p){const k=p.t/D;o.position.set(lerp(x,t.x,k),1.6+1.2*sin(k*PI),lerp(z,t.z,k));o.rotation.y=p.t*3;o.scale.setScalar(.55*Math.min(1,p.t*9))},end(){if(!t.alive||t.gone||!h.alive)return;extra(h,t,v.a,{kind:"boon",knock:6});fx.explode(t.x,t.z,1.6,{school:"hollow",dur:.4});sfx("stamp",t.x,{pitch:.8});lit(t.x,t.z,"hollow",24)}})}else return}b.was=n}}],
 paths:[{id:"days",name:"Count the Days",glyph:"hourglass",school:"hollow",line:"Write their days down, then wait. The book does the rest."},{id:"office",name:"The Office",glyph:"bull",school:"spirit",line:"Why fight, when there is staff?"},{id:"verdict",name:"Final Verdict",glyph:"ledger",school:"ember",line:"Save your souls, then say it once and loudly."}],
 nodes:[
 /* count the days */
 {id:"wl_pen",path:0,row:1,name:"A Darker Ink",icon:ic("brush"),max:2,v:{a:[.35,.25]},desc:"All days you write are {a%} more."},
 {id:"wl_heirs",path:0,row:1,name:"Two Heirs",icon:ic("chain"),max:1,v:{},desc:"When a foe dies, the two nearest foes share all of its days and nothing is lost."},
 {id:"wl_rain",path:0,row:2,name:"Black Rain",icon:ic("cloud"),max:1,v:{a:[125,0]},slot:2,desc:"Two Small Strokes becomes a cloud of ink that follows a foe for 5 seconds. It slows all foes below and writes {a#} days on them every second.",
  change(ab,v){Object.assign(ab,{name:"Black Rain",icon:ic("cloud"),school:"hollow",cd:6,lock:.42,wind:.2,move:.4,anim:"wl_stir",desc:"A cloud of ink follows a foe for 5 seconds.\nIt slows all foes below and writes "+NB.n(v.a)+" days on them every second.",use:rain})}},
 {id:"wl_rest",path:0,row:2,name:"Interest",icon:ic("heart"),max:2,v:{a:[.5,.35]},desc:"Days heal you {a%} more."},
 {id:"wl_scream",path:0,row:3,pick:"summons",name:"They Know Why",icon:ic("moth"),max:1,v:{a:[140,0]},slot:6,desc:"While foes run from your Summons to Court, {a#} days are written on them every second.",change(ab,v){ab.desc="Pages stick to all foes near you, and they run from you for 2.5 seconds.\nWhile they run, "+NB.n(v.a)+" days are written on them every second. Kings only stagger."}},
 {id:"wl_knees",path:0,row:3,pick:"summons",name:"On Their Knees",icon:ic("anvil"),max:1,v:{},slot:6,desc:"Foes no longer run from Summons to Court. A stone seal holds them down, and they can do nothing for 2 seconds.",change(ab){ab.desc="Pages stick to all foes near you.\nA stone seal holds them down, and they can do nothing for 2 seconds. Kings only stagger."}},
 {id:"wl_down",path:0,row:4,name:"Down Payment",icon:ic("coin"),max:2,v:{a:[.25,.16]},desc:"Your heavy attacks also collect {a%} of the days on a foe at once. The days stay in the book.",
  on:{damage(e,v,b){const h=mine(),t=e.tgt;if(!h||!direct(e)||slotOf(e)!==1||!t.alive||!readyOn(b,t,.25))return;const n=owes(t)*v.a;if(n<2)return;C.after(.1,()=>{if(!t.alive||t.gone)return;stampOn(t,.75,.35);sfx("coin",t.x,{pitch:1.3,vol:.5});due(h,t,n)})}}},
 {id:"wl_spill",path:0,row:4,name:"Clumsy Again",icon:ic("wave"),max:1,v:{a:[115,0]},desc:"The ink you spill when you dash lies there for 5 seconds. It writes {a#} days a second on foes who stand in it."},
 {id:"wl_nine",path:0,row:5,name:"Nine Pages",icon:ic("book"),max:1,v:{a:[25,0]},desc:"The third light attack throws nine pages at all foes in reach, {a#} damage each.",
  form:{LLL(old,v){return{name:"Nine Pages",desc:"Nine pages fly at all foes in reach, "+NB.n(v.a)+" each.",anim:"wl_decree",wind:.14,range:15,use(h,aim,ab){const l=C.foesOf("hero").filter(e=>C.sees(e)&&NB.dist(h,e)<15).sort((a,b)=>(b===aim.target)-(a===aim.target)||NB.dist(h,a)-NB.dist(h,b)),m=mouth(h,aim.ang,.5);sfx("page",h.x,{pitch:.9,vol:1.2});sfx("fan",h.x,{vol:.5});fx.burst(m.x,1.4,m.z,{school:"hollow",n:10,speed:5,size:.15});lit(h.x,h.z,"hollow",18);
   for(let i=0;i<9;i++){const t=l.length?l[i%l.length]:null;C.shoot({src:h,x:m.x,z:m.z,ang:aim.ang+(i-4)*.36,speed:21+i%3*3,r:.28,range:20*area(h),homing:t?9:0,target:t,school:"hollow",visual:"paper",dmg:v.a,knock:1.5,ability:ab,onHit(t,p){fx.burst(p.x,1.1,p.z,{school:"hollow",n:6,speed:4,size:.13});sfx("paper",t.x,{vol:.4,pitch:.9+.05*i})}})}}}}}},
 {id:"wl_fly",path:0,row:6,pick:"b",name:"Time Flies",icon:ic("hourglass","ember"),max:1,v:{a:[280,0]},slot:8,desc:"Forty Years Older also writes {a#} days on every foe it hits. Their days run three times as fast while they are old.",
  change(ab,v){const use=ab.use;ab.desc+="\nIt writes "+NB.n(v.a)+" days on each of them, and their days run three times as fast.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);C.after(.56,()=>{if(h.alive)for(const e of C.foesOf("hero"))if(C.has(e,"warlock_aged"))write(h,e,v.a)})}}},
 {id:"wl_nap",path:0,row:6,pick:"b",name:"An Afternoon Nap",icon:ic("moon"),max:1,v:{a:[1,0]},slot:8,desc:"Foes hit by Forty Years Older fall asleep a second later, for 3.5 seconds. Days do not wake them. The blow that does deals {a%} more.",
  change(ab){const use=ab.use;ab.desc+="\nA second later they fall asleep for 3.5 seconds. Days do not wake them.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);C.after(1.4,()=>{if(h.alive)for(const e of C.foesOf("hero"))if(C.has(e,"warlock_aged"))nap(h,e)})}},
  on:{preDamage(e,v){if(e.src&&e.src.team==="hero"&&e.src===NB.hero&&(direct(e))&&C.has(e.tgt,"warlock_nap")){e.amount*=1+v.a;const t=e.tgt;C.after(.02,()=>{if(C.has(t,"warlock_nap")){C.cleanse(t,"warlock_nap");fx.burst(t.x,(t.h||1.8),t.z,{school:"radiant",n:10,speed:5,size:.16,up:3});sfx("bellSmall",t.x,{pitch:1.5,vol:.6})}})}}}},
 {id:"wl_late",path:0,row:7,need:"wl_down",name:"Late Fees",icon:ic("ledger"),max:3,v:{a:[.1,.05]},desc:"All days that are still in the book grow by {a%} every second.\nRank 3: when a name is struck out, all foes close by get 150 days.",
  tick(dt,v,b){if((b.n=(b.n||0)-dt)>0)return;b.n=.25;const h=mine();if(!h)return;for(const e of C.foesOf("hero")){const s=C.has(e,"warlock_days");if(!s||!(s.owe>0)||s.called)continue;s.owe=Math.min(1400*Math.max(1,h.mods.dmg),s.owe*(1+v.a*.25));count(s)}}},
 {id:"wl_strike",path:0,row:8,pick:"c",name:"Struck Out Early",icon:ic("skull"),max:1,v:{a:[290,0]},desc:"A name is struck out as soon as its days reach 70% of the health that is left. The ink then bursts for {a#} on all foes nearby."},
 {id:"wl_candle",path:0,row:8,pick:"c",name:"Five Candles",icon:ic("lantern"),max:1,v:{a:[1000,0]},slot:4,desc:"Every {a#} days you write light a candle above you. With five candles, your next Final Notice blows them out: all days on all foes fall due at once and still stay in the book.\nThe ultimate lights all five.",
  change(ab){ab.desc+="\nWith five candles, all days on all foes fall due at once and stay in the book."}},
 /* the office */
 {id:"wl_staff",path:1,row:1,name:"More Paperwork",icon:ic("ledger","spirit"),max:2,v:{a:[.45,.3]},desc:"Your clerks and Ox-Head deal {a%} more damage.",mods(m,v){m.minion+=v.a}},
 {id:"wl_third",path:1,row:1,name:"One More Chair",icon:ic("door","spirit"),max:1,v:{},slot:3,desc:"Ox-Head's Fork calls three clerks instead of two."},
 {id:"wl_ox",path:1,row:2,name:"Ox-Head Himself",icon:ic("bull","spirit"),max:1,v:{a:[115,0]},slot:3,desc:"After his Fork, Ox-Head fights for 8 seconds: each sweep hits all foes in front of him for {a#}, and they attack him instead of you.",
  change(ab,v){const use=ab.use;ab.desc="Stun a foe for "+NB.n(80)+" and hit all nearby for "+NB.n(110)+". For 1 soul, clerks come for 12 seconds.\nThen Ox-Head fights for 8 seconds, "+NB.n(v.a)+" with each sweep, and foes attack him.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);if(ab.cdT>0&&ab.cdT<=.5)return;C.after(.75,()=>{if(h.alive)rouse(h,8,1.7)})}}},
 {id:"wl_ink",path:1,row:2,name:"Red Ink",icon:ic("drop","spirit"),max:2,v:{a:[21,14]},desc:"Every stamp of a clerk also writes {a#} days."},
 {id:"wl_rush",path:1,row:3,pick:"notice",name:"Everybody Sign Here",icon:ic("fist","spirit"),max:1,v:{a:[190,0]},slot:4,desc:"When Final Notice lands, every clerk jumps after it and stamps all foes close by for {a#}."},
 {id:"wl_tall",path:1,row:3,pick:"notice",name:"The Tall Hat",icon:ic("chain","spirit"),max:1,v:{a:[110,0]},slot:4,desc:"Final Notice leaves a ghost with a tall hat for 10 seconds. Every 2 seconds his chains pull in three foes for {a#} and hold them for 1 second."},
 {id:"wl_over",path:1,row:4,name:"Overtime",icon:ic("moon","spirit"),max:2,v:{a:[3,2]},desc:"Every foe who falls keeps your clerks here for {a#} more seconds, and all of them stamp at once.",
  on:{death(e,v){const h=mine();if(!h||e.ent.team!=="foe")return;const l=clerks();if(!l.length)return;l.forEach((c,i)=>{if(c.life!==undefined)c.life=Math.min(18,c.life+v.a);c.note=Math.min(c.note,.05+.06*i);fx.burst(c.x,1.7,c.z,{school:"hollow",n:5,speed:3,size:.13,up:3})});sfx("bellSmall",h.x,{pitch:.9,vol:.5})}}},
 {id:"wl_mail",path:1,row:4,name:"Return to Sender",icon:ic("shield","spirit"),max:1,v:{a:[110,0]},desc:"A clerk who sees a shot coming catches it, once a second. The answer flies back to the sender: a stamp for {a#}.",
  tick(dt,v,b){const h=mine();if(!h)return;for(const c of clerks()){c.mail=(c.mail||0)-dt;if(c.mail>0)continue;let from=null,got=false;huClear(h,h.abs[0],p=>{if(got||Math.hypot(p.x-c.x,p.z-c.z)>2.6&&Math.hypot(p.x-h.x,p.z-h.z)>1.9)return false;got=true;from=p.src;return true});if(!got)continue;c.mail=1;c.model.play("throw");sfx("paper",c.x,{pitch:.8,vol:1});fx.ring(c.x,c.z,1.4,{school:"hollow",dur:.25});fx.burst(c.x,1.3,c.z,{school:"hollow",n:8,speed:4,size:.15});const t=from&&from.alive?from:seen(c.x,c.z,13);if(t)J.stampAt(c,t,v.a)}}},
 {id:"wl_order",path:1,row:5,name:"That Was an Order",icon:ic("hand","spirit"),max:1,v:{a:[100,0]},desc:"With the first heavy attack, all clerks and Ox-Head hit the foe at the same time for {a#} each.",
  form:{H(old,v){const use=old.use;return{desc:"Ink runs across the floor: "+NB.n(95)+" to all foes in a line. All clerks and Ox-Head hit the foe for "+NB.n(v.a)+" each.",use(h,aim,ab,c){use.call(this,h,aim,ab,c);const t=c&&c.target&&c.target.alive?c.target:near(h,aim,15,4);if(t)order(h,{x:t.x,z:t.z,t},ab)}}}}},
 {id:"wl_sign",path:1,row:6,pick:"b",name:"Signed for All of Us",icon:ic("brush","ember"),max:1,v:{a:[2,0]},slot:7,desc:"Signed in Blood also calls {a#} clerks. While it lasts, your clerks and Ox-Head work twice as fast.",
  change(ab,v){const use=ab.use;ab.desc+="\nTwo clerks come, and the whole staff works twice as fast.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);C.after(.6,()=>{if(h.alive)J.callClerks(h,v.a)})}},
  tick(dt){const h=mine();if(!h||!C.has(h,"warlock_signed"))return;for(const c of clerks())c.note-=dt;const b=ox(h);if(b){b.note-=dt;if(b.fight>0)b.cut-=dt}}},
 {id:"wl_oxpays",path:1,row:6,pick:"b",name:"The Ox Pays",icon:ic("bull"),max:1,v:{a:[.45,0]},slot:7,desc:"Signed in Blood costs you no health. For 8 seconds Ox-Head stands before you and takes {a%} of every blow.",
  change(ab,v){const use=ab.use;ab.usable=()=>true;ab.desc="Get 3 souls. For 8 seconds you attack 30% faster and days heal you twice as much.\nOx-Head pays: he stands before you and takes "+Math.round(v.a*100)+"% of every blow.";ab.use=function(h,aim,ab){const keep=J.borrow;J.borrow=()=>{};try{use.call(this,h,aim,ab)}finally{J.borrow=keep}C.status(h,"warlock_oxpays",{src:h,dur:8});const b=ox(h);if(b){fx.burst(b.x,1.4,b.z,{school:"hollow",n:12,speed:5,size:.16});sfx("creditor",b.x,{pitch:.8})}}},
  tick(){const h=mine(),b=h&&C.has(h,"warlock_oxpays")&&ox(h);if(!b||b.fight>0||b.run)return;const t=seen(h.x,h.z,14),a=t?NB.ang(h,t):h.face;b.big=.3;b.bigK=1.7;b.goal={x:h.x+sin(a)*1.5,z:h.z+cos(a)*1.5,t:.3};if(t)b.face=NB.ang(b,t)},
  on:{preDamage(e,v,b){const h=mine();if(!h||e.tgt!==h||!C.has(h,"warlock_oxpays")||!(e.amount>0))return;e.amount*=1-v.a;const o=ox(h);if(o&&readyOn(b,o,.25)){fx.beam(h.x,1.3,h.z,o.x,1.5,o.z,{school:"hollow",w:.16,dur:.25});fx.burst(o.x,1.6,o.z,{school:"steel",n:8,speed:4,size:.15});sfx("block",o.x,{vol:.6,pitch:.7})}}}},
 {id:"wl_career",path:1,row:7,need:"wl_over",name:"A Career in the Office",icon:ic("crown","spirit"),max:3,v:{a:[.6,.38]},desc:"A clerk who has worked for 4 seconds is promoted, and his stamps deal {a%} more damage.\nRank 3: promoted clerks stamp two foes at once.",
  tick(dt){for(const c of clerks()){c.work=(c.work||0)+dt;if(c.work>4&&!c.ranked)promote(c)}},on:{preDamage(e,v){if(e.src&&e.src.ranked&&e.tgt.team==="foe")e.amount*=1+v.a}}},
 {id:"wl_office",path:1,row:8,pick:"c",name:"The Whole Office",icon:ic("bull","ember"),max:1,v:{a:[170,0]},slot:5,desc:"The Book Closes also calls six clerks, and Ox-Head grows huge and fights for 10 seconds, {a#} with each sweep.",
  change(ab,v){ab.desc="The Book slams shut on foes for "+NB.n(2400)+" damage, and all their days fall due.\nSix clerks come, and a huge Ox-Head fights for 10 seconds, "+NB.n(v.a)+" with each sweep."}},
 {id:"wl_open",path:1,row:8,pick:"c",name:"Open Day and Night",icon:ic("door","ember"),max:1,v:{a:[220,0]},desc:"While at least two clerks work, the office is open: Ox-Head never stops fighting. Every 2 seconds a stamp as large as a door falls on your foe and hits all close by for {a#}.",
  tick(dt,v,b){const h=mine();if(!h)return;if(clerks().length<2){if(C.has(h,"warlock_open"))C.cleanse(h,"warlock_open");return}const s=C.has(h,"warlock_open");if(s)s.t=.6;else{C.status(h,"warlock_open",{src:h,dur:.6});sfx("gong",h.x,{pitch:1.1,vol:.6});fx.ring(h.x,h.z,2.4,{school:"hollow",dur:.35})}
   const o=ox(h);if(o&&!C.has(h,"warlock_oxpays")){if(!(o.fight>0)){if(seen(h.x,h.z,13))rouse(h,1.2,1.7)}else if(o.fight<.6)o.fight=1.2}
   if((b.n=(b.n||1)-dt)>0)return;const l=NB.lock,t=l&&l.alive&&C.sees(l)&&NB.dist(h,l)<15?l:seen(h.x,h.z,13);if(!t){b.n=.3;return}b.n=C.has(h,"warlock_signed")&&rank("wl_sign")?1:2;doorStamp(h,t,v.a)}},
 /* final verdict */
 {id:"wl_loud",path:2,row:1,name:"Louder",icon:ic("ledger","ember"),max:2,v:{a:[.24,.16]},desc:"Final Notice and The Book Closes deal {a%} more damage.",mods(m,v){m.slot[4]+=v.a;m.slot[5]+=v.a}},
 {id:"wl_ward",path:2,row:1,name:"Officially Protected",icon:ic("shield"),max:1,v:{a:[18,0]},desc:"Every soul you spend gives you a shield of {a#}."},
 {id:"wl_all",path:2,row:2,name:"Everything You Have",icon:ic("sun","ember"),max:1,v:{a:[250,0]},slot:4,desc:"Final Notice takes all your souls, 1 to 5, and hits for {a#} for each of them. The more souls, the bigger the ball.",
  change(ab,v){Object.assign(ab,{all:v.a,name:"Everything You Have",icon:ic("sun","ember"),usable:needFoe(15,J.soulful(1)),desc:"A ball of ink takes all your souls, 1 to 5.\nFor each of them it hits for "+NB.n(v.a)+", and foes close by for "+NB.n(v.a/3)+"."})}},
 {id:"wl_tired",path:2,row:2,name:"Bad Conscience",icon:ic("tear"),max:2,v:{a:[.1,.07]},desc:"Foes with days deal {a%} less damage.",on:{preDamage(e,v){if(e.src&&e.src.team==="foe"&&e.tgt&&e.tgt.team==="hero"&&C.has(e.src,"warlock_days"))e.amount*=1-v.a}}},
 {id:"wl_now",path:2,row:3,pick:"strokes",name:"Payable at Once",icon:ic("coin","ember"),max:1,v:{},slot:2,desc:"At the end of your Q skill, half of all days on the foes it hit fall due at once."},
 {id:"wl_mark",path:2,row:3,pick:"strokes",name:"Underlined",icon:ic("brush","ember"),max:1,v:{},slot:2,desc:"Foes hit by your Q skill are underlined and take 18% more damage for 5 seconds."},
 {id:"wl_weight",path:2,row:4,name:"The Weight of Evidence",icon:ic("anvil","ember"),max:2,v:{a:[.06,.03]},desc:"Heavy attacks deal {a%} more damage for every soul you hold. With all five they also stun for half a second.",
  on:{preDamage(e,v){const h=mine();if(!h||e.src!==h||!direct(e)||slotOf(e)!==1)return;e.amount*=1+v.a*Math.floor(h.vars.souls+.001)},damage(e,v,b){const h=mine();if(!h||!direct(e)||slotOf(e)!==1||h.vars.souls<4.99||!e.tgt.alive||!readyOn(b,e.tgt,1.2))return;C.status(e.tgt,"stun",{src:h,dur:.5});fx.burst(e.tgt.x,(e.tgt.h||1.8),e.tgt.z,{school:"hollow",n:8,speed:4,size:.16})}}},
 {id:"wl_draft",path:2,row:4,name:"Already Written",icon:ic("book","ember"),max:1,v:{a:[.3,0]},slot:4,desc:"Every heavy attack writes a part of your next Final Notice. It takes {a} seconds less to cast, up to three times.",
  start(h,v){const a=h.abs[4],full=a.cast;if(!full)return;Object.defineProperty(a,"cast",{configurable:true,enumerable:true,get:()=>Math.max(.08,full-(h.vars.draft||0)*v.a)})},
  on:{ability(e){const h=mine(),s=e.a.slot;if(!h||e.h!==h)return;if(s===4){if(h.vars.draft){h.vars.draft=0;C.cleanse(h,"warlock_draft")}return}if(s!==1||(h.vars.draft||0)>2)return;const n=h.vars.draft=(h.vars.draft||0)+1,q=C.status(h,"warlock_draft",{src:h,dur:12});if(q)q.stacks=n;const o=LEAFLET();o.rotation.order="YXZ";sfx("brush",h.x,{pitch:1.2+.1*n,vol:.6});cling(h,o,14,p=>{const c=C.has(h,"warlock_draft");if(!c){return false}const a=h.face+PI+(n-2)*.55;o.position.set(h.x+sin(a)*.95,1.7+.06*sin(p.t*4+n),h.z+cos(a)*.95);o.rotation.set(0,a,0);o.scale.setScalar(Math.max(.01,1.15*Math.min(1,p.t*7,c.t*6)));return true})}},
  tick(){const h=mine();if(h&&h.vars.draft&&!C.has(h,"warlock_draft"))h.vars.draft=0}},
 {id:"wl_burn",path:2,row:5,name:"The Ink Burns",icon:ic("flame","ember"),max:1,v:{a:[180,0]},desc:"The ink of the first heavy attack catches fire and burns all foes in the line for {a#}.",
  form:{H(old,v){const use=old.use;return{name:"Burning Stroke",use(h,aim,ab,c){use.call(this,h,aim,ab,c);const a=aim.ang,x=h.x,z=h.z,s=sin(a),k=cos(a),L=Math.max(5,reach(x,z,a,14));C.after(.5,()=>{if(!h.alive)return;sfx("ignite",x+s*3,{pitch:.8,vol:1.2});sfx("fire",x+s*6,{pitch:.8});NB.render.shake(.3);lit(x+s*L*.5,z+k*L*.5,"ember",36,.45,14);for(let i=0;i<7;i++){const d=1+i*(L-1)/6;C.after(i*.03,()=>{fx.explode(x+s*d,z+k*d,1.25,{school:"ember",dur:.45});fx.burst(x+s*d,.5,z+k*d,{school:"ember",n:6,speed:4,size:.22,up:5})})}
    for(const e of C.line("hero",x,z,a,L,2.2*area(h)))C.after(NB.dist(e,{x,z})*.013,()=>{if(e.alive&&!e.gone)C.damage(h,e,v.a,{school:"ember",ability:ab,kind:"second",knock:5,from:{x,z}})})})}}}}},
 {id:"wl_witness",path:2,row:6,pick:"b",name:"Every Witness Counts",icon:ic("eye","ember"),max:1,v:{a:[180,0]},slot:6,desc:"Each of the first two foes hit by Summons to Court gives you a soul and takes {a#} damage. Kings count for both.",
  change(ab,v){const use=ab.use;ab.desc+="\nThe first two each give you a soul and take "+NB.n(v.a)+" damage.";ab.use=function(h,aim,ab){const l=C.circle("hero",h.x,h.z,7*area(h)).filter(C.sees).sort((a,b)=>NB.dist(h,a)-NB.dist(h,b)).slice(0,2);use.call(this,h,aim,ab);l.forEach((e,i)=>C.after(.3+.1*i,()=>{if(!h.alive)return;soulIn(h,e.boss?2:1,e);if(e.alive&&!e.gone){fx.beam(e.x,1.2,e.z,h.x,1.5,h.z,{school:"hollow",w:.14,dur:.3});extra(h,e,v.a)}}))}}},
 {id:"wl_hush",path:2,row:6,pick:"b",name:"Silence in Court",icon:ic("bell","ember"),max:1,v:{a:[.3,0]},slot:6,desc:"Summons to Court also puts a fence round you for 6 seconds. Shots fall down inside it, and foes in it deal {a%} less damage and are slow.",
  change(ab,v){const use=ab.use;ab.desc+="\nA fence stands round you for 6 seconds. Shots fall down inside it, and foes in it deal "+Math.round(v.a*100)+"% less damage and are slow.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);court(h)}}},
 {id:"wl_again",path:2,row:7,need:"wl_draft",name:"Confirmed on Appeal",icon:ic("hammer","ember"),max:3,v:{a:[.18,.1]},slot:4,desc:"One second after a Final Notice the verdict is confirmed: all foes it hit take {a%} of the damage again.\nRank 3: this also gives you one soul back.",
  on:{damage(e,v,b){const h=mine(),t=e.tgt;if(!h||!direct(e)||slotOf(e)!==4||!t.alive)return;const n=e.amount*v.a;C.after(1,()=>{if(!h.alive||!t.alive||t.gone)return;stampOn(t,.95,.4);fx.explode(t.x,t.z,1.5,{school:"hollow",dur:.35});sfx("stamp",t.x,{pitch:.75,vol:1});extra(h,t,n,{knock:5,tags:{boon:"wl_again",raw:n}});if(rank("wl_again")>2&&ready(b,1.2,"soul"))soulIn(h,1,t)})}}},
 {id:"wl_pages",path:2,row:8,pick:"c",name:"Burning Pages",icon:ic("sun","ember"),max:1,v:{a:[280,0]},slot:5,desc:"After The Book Closes, nine burning pages fall on foes, and each one bursts for {a#}.",
  change(ab,v){ab.desc="The Book slams shut on foes for "+NB.n(2400)+" damage, and all their days fall due.\nThen nine burning pages fall from it and burst for "+NB.n(v.a)+" each."}},
 {id:"wl_case",path:2,row:8,pick:"c",name:"The Court Is in Session",icon:ic("gavel","ember"),max:1,v:{a:[.08,0],b:[160,0]},desc:"Every Final Notice makes heavy attacks and the next ones {a%} stronger for 12 seconds, up to 5 times.\nFrom three on, a huge gavel comes down with every heavy attack and hits all close by for {b#}.",
  on:{ability(e,v){const h=mine();if(!h||e.h!==h||e.a.slot!==4)return;const s=C.has(h,"warlock_case"),n=Math.min(5,(s?s.stacks:0)+1);C.after(.4,()=>{if(!h.alive)return;const q=C.status(h,"warlock_case",{src:h,dur:12});if(q)q.stacks=n;if(n===3){sfx("gong",h.x,{pitch:.8});fx.ring(h.x,h.z,3,{school:"hollow",dur:.4})}})},
   preDamage(e,v){const h=mine(),s=slotOf(e);if(!h||e.src!==h||!direct(e)||s!==1&&s!==4)return;const q=C.has(h,"warlock_case");if(q)e.amount*=1+v.a*q.stacks},
   damage(e,v,b){const h=mine();if(!h||!direct(e)||slotOf(e)!==1||!e.tgt.alive||!ready(b,.6))return;const q=C.has(h,"warlock_case");if(q&&q.stacks>2)gavel(h,e.tgt,v.b)}}}
 ]};
for(const n of NB.builds.warlock.nodes)node[n.id]=n;
})();
