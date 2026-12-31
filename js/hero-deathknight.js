/* The Eighty-First Trial: Lei Zhenzi, the Death Knight. Found as a baby beside an old grave in a thunderstorm, the hundredth son of a king.
   Two red apricots gave him one wing of wind and one of thunder. Told after the Investiture of the Gods in our own shapes and words.
   1 props and helpers, 2 runes, plague and soldiers, 3 class, 4 the two buttons, 5 body and poses, 6 portrait, 7 blessings and story lines. */
"use strict";
(function(){
const T=THREE,C=NB.combat,ME="deathknight",{sin,cos,PI,hypot:hyp}=Math,TAU=PI*2,lerp=NB.lerp,clamp=NB.clamp,num=v=>NB.n(v);

/* ================= 1. props and helpers ================= */
const {prop,solid,ghost,take,give,geo,mat,hit,thump,spot,travel,land,moveOn,begin,fx,sfx,light,seg,sph,cyl,box,cone,tor,isTrue,join,holdCount}=NB.kit.close;
const area=h=>h.mods.area||1,one=k=>k<0?0:k>1?1:k,ease=k=>1-(1-k)*(1-k);
const v1=new T.Vector3(),v2=new T.Vector3(),vs=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),m4=new T.Matrix4(),eu=new T.Euler(),ZA=new T.Vector3(0,0,1);
const BR="#a5834e",BR2="#4f3a22",PATINA="#5f9a88",BONE="#eee4cc",NIGHT="#2b2648",VIO="#8f78e8",SPARK="#dcc6ff",RED="#c8432c",LAC="#6e2430",HIDE="#ead9b2";
const inst=(k,g,parts,n)=>{const im=take(k,()=>{const o=new T.InstancedMesh(geo(g,parts),mat(),n);o.frustumCulled=false;o.castShadow=true;return o});im.count=n;return im};
const set=(im,i,x,y,z,rx,ry,rz,s,sy)=>{m4.compose(v1.set(x,y,z),q1.setFromEuler(eu.set(rx,ry,rz,"YXZ")),vs.set(s,sy===undefined?s:sy,s));im.setMatrixAt(i,m4)};
const front=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h));
/* later beats of a blow keep step with the pose when he is quicker */
const beat=(h,s)=>s/(h.mods.haste*C.mod(h,"haste"));
const later=(h,s,f)=>C.after(s,()=>{if(h.alive)f()});

/* a scroll of thunder: the square spiral on every old bronze */
const scroll=(x,y,z,k,c,r=[0,0,0],glow=0)=>{const P=[[-1,-1],[1,-1],[1,1],[-.55,1],[-.55,-.45],[.5,-.45],[.5,.45],[-.05,.45]],l=[],e=new T.Euler(...r),v=new T.Vector3(),pt=i=>{v.set(P[i][0]*k,P[i][1]*k,0).applyEuler(e);return[v.x+x,v.y+y,v.z+z]};for(let i=0;i<7;i++)l.push(seg(pt(i),pt(i+1),k*.13,k*.13,c,{glow,grad:0}));return l};
/* a bolt that stands on the ground and reaches the sky */
const BOLT=()=>{const P=[[0,0,0],[.34,1.25,.05],[-.12,1.55,0],[.42,3.1,.1],[-.08,3.4,0],[.5,5.2,-.1],[.02,5.5,0],[.62,8.4,.1],[.3,10.5,0]],l=[],W=[.05,.13,.17,.17,.22,.22,.27,.27,.24];for(let i=0;i<8;i++)l.push(seg(P[i],P[i+1],W[i],W[i+1],"#f3efff",{glow:2.2,grad:0}));
  for(const[a,b,w]of[[[.42,3.1,.1],[1.35,2.0,.3],.12],[[1.35,2.0,.3],[1.2,1.75,.3],.08],[[1.2,1.75,.3],[1.75,.9,.45],.07],[[-.08,3.4,0],[-1.0,2.6,-.2],.1],[[-1.0,2.6,-.2],[-.85,2.3,-.2],.07],[[-.85,2.3,-.2],[-1.5,1.3,-.3],.06],[[.5,5.2,-.1],[1.6,4.3,.2],.12],[[1.6,4.3,.2],[2.1,3.2,.3],.06]])l.push(seg(a,b,w,w*.5,SPARK,{glow:2,grad:0}));return l};
/* the lid of an old king's coffin: black lacquer, bronze nails, thunder scrolls */
const LID=()=>{const s=new T.Shape();[[-.75,-1.75],[.75,-1.75],[1.02,.95],[.62,1.75],[-.62,1.75],[-1.02,.95]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:1});
  return[[g,"#3a2432",{r:[-PI/2,0,0],p:[0,.05,0],grad:.35}],[box(1.5,.1,3.1),"#523044",{p:[0,.4,-.02],grad:.2}],...[[-.78,-1.5],[.78,-1.5],[-.98,-.9],[.98,-.9],[-.8,1.55],[.8,1.55],[-.9,.4],[.9,.4]].map(([x,z])=>[sph(.1,7,5),BR,{p:[x,.42,z],glow:.2}]),...scroll(0,.47,-.75,.42,BR,[PI/2,0,0],.35),...scroll(0,.47,.55,.42,BR,[PI/2,0,PI],.35),[box(.42,.06,.86),"#f2dfae",{p:[0,.48,1.28],glow:.3,grad:0}],[box(.2,.03,.2),RED,{p:[0,.52,1.5],glow:.3,grad:0}],[box(.05,.03,.4),"#7a2016",{p:[-.08,.52,1.14],grad:0}],[box(.05,.03,.4),"#7a2016",{p:[.07,.52,1.14],grad:0}]]};
/* a hand out of the ground. It has waited a long time for this */
const HAND=()=>{const l=[seg([0,-.4,0],[.03,.75,0],.2,.17,BONE),seg([.12,-.4,.04],[.17,.7,.04],.1,.1,"#d3c6a6"),[box(.62,.5,.24),BONE,{p:[.03,.98,0]}]];
  for(const[x,h,b,w]of[[-.26,.62,.1,.075],[-.09,.78,.02,.08],[.1,.76,-.03,.08],[.28,.62,-.1,.072]]){const a=[x,1.18,0],m=[x-b*.6,1.18+h*.5,.1],t=[x-b,1.18+h*.86,.38],u=[x-b*1.1,1.18+h*.8,.66];l.push(seg(a,m,w,w*.85,BONE),seg(m,t,w*.85,w*.7,BONE),seg(t,u,w*.7,w*.28,BONE),[sph(w*1.18,7,5),VIO,{p:m,glow:1.1}],[sph(w,7,5),VIO,{p:t,glow:1.1}])}
  l.push(seg([-.26,.85,.02],[-.56,1.12,.2],.085,.07,BONE),seg([-.56,1.12,.2],[-.5,1.3,.5],.07,.03,BONE),[sph(.09,7,5),VIO,{p:[-.56,1.12,.2],glow:1.1}]);return l};
/* the great drum of the Ministry, lying on its back */
const DRUM=()=>[[new T.LatheGeometry([[1.25,0],[1.5,.18],[1.62,.55],[1.62,.8],[1.5,1.15],[1.34,1.3]].map(p=>new T.Vector2(...p)),24),RED,{grad:.45}],[cyl(1.34,1.34,.07,24),HIDE,{p:[0,1.3,0],grad:0,glow:.1}],[tor(1.36,.1,6,28),BR,{p:[0,1.27,0],r:[PI/2,0,0],glow:.15}],[tor(1.28,.1,6,28),BR,{p:[0,.05,0],r:[PI/2,0,0]}],...Array.from({length:16},(_,i)=>[sph(.075,6,5),"#e9c06a",{p:[sin(i*PI/8)*1.52,1.12,cos(i*PI/8)*1.52],glow:.35}]),...[0,1,2,3].map(i=>[tor(.2,.05,5,12),BR,{p:[sin(i*PI/2+.4)*1.68,.68,cos(i*PI/2+.4)*1.68],r:[0,i*PI/2+.4,0]}]),...scroll(0,1.36,0,.62,LAC,[PI/2,0,0]),[tor(1.02,.045,4,26),LAC,{p:[0,1.35,0],r:[PI/2,0,0],grad:0}]];
/* one brother of ninety-nine: a pale robe, a hat, a spear, and a hurry */
const BROTHER=()=>[[cone(.42,1.25,8),"#a99ae0",{p:[0,.62,0],glow:.35,grad:.5}],[sph(.2,9,7),"#e8e2ff",{p:[0,1.38,.05],glow:.5}],[cone(.15,.34,6),NIGHT,{p:[0,1.62,-.02]}],[box(.62,.1,.12),"#c9bff2",{p:[0,1.08,0],glow:.3}],seg([.3,.55,-.75],[.3,1.2,1.15],.03,.03,BONE,{glow:.3}),[cone(.08,.34,4),"#ffffff",{p:[.3,1.26,1.3],r:[1.24,0,0],glow:.9}],[cone(.3,.9,6),"#8f7fd0",{p:[0,.7,-.55],r:[-1.2,0,0],glow:.4}]];
/* wind with a temper: three arms of a small storm, radius 1, height 1 */
const TWIST=()=>[0,1,2].map(i=>{const p=Array.from({length:22},(_,j)=>{const k=j/21,a=i*2.094+k*TAU*1.3,r=.34+.66*k*k;return new T.Vector3(sin(a)*r,k,cos(a)*r)});return[new T.TubeGeometry(new T.CatmullRomCurve3(p),36,.03,5,false),i?"#e6dcc6":"#fff8ea",{glow:.3,grad:.3,s:[1,1,1]}]});
/* a grave-bell chain made of the storm */
const SLINK=()=>[[tor(.19,.062,5,9),"#efe4ff",{r:[PI/2,0,0],s:[1,1.5,1],glow:1.1,grad:0}]];
function chain(){const N=40,L=.36,im=inst("dkchain","dkchain",SLINK,N);im.count=0;return{set(ax,ay,az,bx,by,bz,wob=0){const d=hyp(bx-ax,by-ay,bz-az),n=clamp(Math.ceil(d/L),1,N),t=NB.time*30;im.count=n;v2.set(bx-ax,by-ay,bz-az).normalize();q1.setFromUnitVectors(ZA,v2);
  for(let i=0;i<n;i++){const k=(i+.5)/n,w=wob*sin(k*PI);v1.set(ax+(bx-ax)*k+sin(t+i*1.9)*w,ay+(by-ay)*k+cos(t*1.3+i*2.3)*w,az+(bz-az)*k+sin(t*.8+i*1.4)*w);q2.setFromAxisAngle(ZA,i%2?PI/2:0).premultiply(q1);m4.compose(v1,q2,vs.set(1,1,d/n/L));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true},drop(){give("dkchain",im)}}}
/* one bolt from the sky, with everything it does to the eyes */
function strike(x,z,k=1,o={}){const m=ghost("dkbolt",BOLT,{opacity:.95,rim:.2}),r=NB.rand(TAU);let f=0;prop({dur:o.dur||.24,drop(){give("dkbolt",m)},update(dt,p){f+=dt;const e=one(p.t/(o.dur||.24));m.position.set(x,0,z);m.rotation.set(0,r+(f*22|0)*1.7,0);const s=k*(1.1-.75*e*e);m.scale.set(s,Math.max(1,k),s);m.visible=((p.t*46)|0)%4!==3}});
  fx("beam",x,9,z,x,.3,z,{school:"gale",w:.5*k,dur:.2});light(x,2.6,z,"hollow",34*k,.3,8+3*k)}
/* sparks that hop from one to another */
const arc=(a,b,w=.16,s="gale")=>fx("beam",a.x,1.15,a.z,b.x,1.15,b.z,{school:s,w,dur:.2});

/* ================= 2. runes, plague, soldiers ================= */
/* n runes, only `at` of them come back at a time, `time` seconds each; thunder for every rune spent; every `free` runes light the storm ground */
const RUNE={n:6,time:6,at:2,heavy:2,thunder:12,hit:3,free:5},PLAGUE=26,MAN=34,WAKE=3;
/* every number of his skills, as it strikes. back: share of the wounds of the last five seconds, least: share of his full health */
const HIT={L:86,LL:86,LLL:48,crit:.12,H:305,Q:240,E:200,storm:28,stormR:4,stormT:8,R:225,cost:40,F:950,drums:60,army:10},BACK=.45,LEAST=.05;
const tell=(k,e)=>{const S=NB.kit.run&&NB.kit.run.S;if(S&&!S.ended&&S.boons)for(const b of S.boons){const f=b.def.dk&&b.def.dk[k];if(f)try{f(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id)}}};
const fresh=()=>({runes:[1,1,1,1,1,1],wounds:[],men:[],glow:0});
const full=h=>{let n=0;for(const r of h.vars.runes||[])if(r>=1)n++;return n};
const heat=h=>{const l=h.vars.runes;if(!l)return 6;let n=0,m=0;for(const r of l)if(r>=1)n++;else if(r>m)m=r;return n+m*.99};
/* every rune he spends is Thunder, and every few of them the storm answers for nothing */
function spend(h,n=1){const l=h.vars.runes;let k=0;for(let i=5;i>=0&&k<n;i--)if(l[i]>=1){l[i]=0;k++}if(!k)return 0;l.sort((a,b)=>b-a);C.gain(RUNE.thunder*k);h.vars.glow=1;h.vars.paidRunes=(h.vars.paidRunes||0)+k;const f=h.vars.free=(h.vars.free||0)+k;if(f>=RUNE.free){h.vars.free=f-RUNE.free;C.after(.35,()=>{if(h.alive&&!C.lit(h,3))C.proc(3,10)})}tell("rune",{h,n:k});return k}
function recharge(h,dt){const l=h.vars.runes;if(!l)return;const k=dt/RUNE.time*(1+(h.mods.dkRune||0))*(C.has(h,"dk_cloak")?2:1)*(C.has(h,"dk_army")?2:1)*h.mods.haste*C.mod(h,"haste");let n=0;for(let i=0;i<6&&n<RUNE.at;i++)if(l[i]<1){l[i]+=k;n++;if(l[i]>=1){l[i]=1;if(NB.time-(h.vars.tick||0)>.25){h.vars.tick=NB.time;sfx("bellSmall",{pitch:.8+.08*full(h),vol:.28})}}}for(let i=1;i<6;i++)for(let j=i;j>0&&l[j]>l[j-1];j--){const t=l[j];l[j]=l[j-1];l[j-1]=t}}
const need=n=>(h,ab)=>C.lit(h,ab)||full(h)>=n||(n>1?"Two runes are needed":"No rune left"),needRune=need(1);
/* what he took in the last five seconds */
const hurtOf=h=>{let s=0;const l=h.vars.wounds;if(l)for(const w of l)if(NB.time-w.t<5)s+=w.a;return s};

NB.defStatus("dk_plague",{name:"Plague",glyph:"bolt",school:"hollow",dur:10,every:1,dot:PLAGUE,desc:"Sparks in the blood. They jump to foes nearby when you hit, and when the foe falls.",onTick(t,s){if(NB.fx.stats&&NB.ents.length>14&&NB.chance(.5))return;fx("burst",t.x,1.1+NB.rand(.5),t.z,{school:"hollow",n:4,speed:3,size:.12,up:2})}});
NB.defStatus("dk_storm",{name:"In the Storm",desc:"Slowed, and struck by lightning.",glyph:"cloud",school:"gale",dur:.6,mods:{speed:.7}});
NB.defStatus("dk_army",{name:"The Ministry Marches",desc:"Runes come back twice as fast. Six soldiers may fight with you.",glyph:"drum",school:"radiant",harmful:false,dur:10});
NB.defStatus("dk_called",{name:"Called Out",glyph:"chain",school:"gale",dur:4,desc:"Must fight you."});
const sick=e=>e.dkSick>NB.time;
function infect(h,t,ab,o={}){if(!t.alive||t.inv>0)return;const s=C.status(t,"dk_plague",{src:h,power:1+(h.mods.dkSick||0)});if(s){t.dkSick=NB.time+s.t;if(!o.quiet){fx("burst",t.x,1.2,t.z,{school:"hollow",n:10,speed:5,size:.18,up:2})}}}
/* the plague looks for company */
function leap(h,from,n,r,why){let k=0;const l=C.circle("hero",from.x,from.z,r).filter(e=>e!==from&&!sick(e)).sort((a,b)=>NB.dist(a,from)-NB.dist(b,from));for(const t of l){if(k>=n)break;k++;const x=from.x,z=from.z;later(h,.05*k,()=>{if(!t.alive)return;arc({x,z},t,.14,"hollow");infect(h,t)})}if(k)sfx("beam",{pitch:1.6,vol:.35})}

/* drum soldiers of the storm: what is left of a foe, a drum, and orders */
const MANB=()=>[[new T.LatheGeometry([[.2,.38],[.33,.46],[.38,.62],[.33,.8],[.2,.88]].map(p=>new T.Vector2(...p)),12),LAC,{r:[0,0,0],glow:.1}],[tor(.335,.035,5,16),BR,{p:[0,.8,0],r:[PI/2,0,0]}],[tor(.335,.035,5,16),BR,{p:[0,.46,0],r:[PI/2,0,0]}],
  [cyl(.21,.21,.05,12),HIDE,{p:[0,.63,.35],r:[PI/2,0,0],grad:0,glow:.2}],[tor(.21,.03,5,14),BR,{p:[0,.63,.36]}],[sph(.24,10,8),"#8d86c8",{p:[0,1.1,.02],s:[.95,1,.95],glow:.3}],[cone(.3,.3,9),BR,{p:[0,1.35,0]}],[tor(.27,.04,5,14),BR,{p:[0,1.22,0],r:[PI/2,0,0]}],[cone(.05,.3,5),RED,{p:[0,1.6,0]}],
  ...[-1,1].flatMap(s=>[[sph(.05,6,5),"#e6f4ff",{p:[s*.09,1.1,.22],glow:2.4}],seg([s*.13,.42,0],[s*.17,.06,.04],.09,.07,"#4a4480"),[box(.15,.08,.26),BR2,{p:[s*.17,.04,.07]}],[sph(.13,8,6),BR,{p:[s*.37,.84,0]}]])];
const MANA=()=>[-1,1].flatMap(s=>[seg([s*.4,0,0],[s*.42,-.12,.26],.07,.06,"#8d86c8",{glow:.2}),seg([s*.42,-.1,.2],[s*.2,-.02,.66],.03,.03,"#7a5234"),[sph(.085,7,6),BONE,{p:[s*.19,-.01,.68],glow:.4}]]);
function drummer(){
  const m=NB.paint({rim:1.3,rimColor:0xb9a8ff}),root=new T.Group(),b=new T.Mesh(geo("dkman",MANB),m),w=new T.Mesh(geo("dkmanarm",MANA),m);b.castShadow=w.castShadow=true;root.add(b,w);w.position.y=.84;NB.outline(root,.02);let t=NB.rand(6),act=0,dur=.4,born=0;
  return{root,play(){},hit(d=.4){act=dur=d},update(dt,e){t+=dt;born+=dt;act=Math.max(0,act-dt);const u=m.userData.u,mv=one((e.moving||0)/3),up=one(born/.45),k=act>0?1-act/dur:0,s=act>0?(k<.5?-1.5*k/.5:-1.5+2.1*one((k-.5)/.16)):.12*sin(t*9);
      u.flash.value=e.hitT>0?.8:Math.max(0,.8-born*2);u.flashCol.value.set(born<.6?"#cdbfff":"#ffffff");root.scale.setScalar(1.18);b.position.y=-1.5*(1-ease(up))+Math.abs(sin(t*7))*.07*mv;b.rotation.z=sin(t*7)*.09*mv;b.rotation.x=.08*mv+(act>0&&k>.5?.16:0);w.position.y=.84+b.position.y;w.rotation.set(s,0,b.rotation.z);
      if(!e.alive){u.dissolve.value=Math.min(1,e.deadT*2.4);for(const c of[b,w])for(const i of c.children)i.visible=false}},
    socket(n,v){return v.set(0,1,.5).applyMatrix4(root.matrixWorld)},dispose(){m.dispose();NB.disposeTree(root)}};
}
const MANAB={id:"dk_soldier",name:"Drum Soldier",school:"hollow"};
function enlist(h,x,z,dur=9){const v=h.vars,most=3+(h.mods.dkMen||0)+(C.has(h,"dk_army")?3:0);v.men=v.men.filter(e=>e.alive&&!e.gone);if(v.men.length>=most)return null;const p=spot(x,z,.4);
  const e=C.minion({name:"Drum Soldier",x:p.x,z:p.z,face:h.face,hp:h.maxHp*.35,maxHp:h.maxHp*.35,speed:5.6,r:.36,h:1.4,mass:1.4,dur,model:drummer(),ai(e,dt){e.wait=(e.wait??.5)-dt;const t=C.nearest("hero",e.x,e.z,14);
      if(!t){const d=NB.dist(e,h);if(d>2.6)C.moveTo(e,h.x,h.z);else C.halt(e);return}
      const d=NB.dist(e,t)-t.r-e.r;e.face=NB.turn(e.face,NB.ang(e,t),9*dt);if(d>.75)C.moveTo(e,t.x,t.z);else{C.halt(e);if(e.wait<=0){e.wait=1.05;e.model.hit(.42);C.after(.24,()=>{if(!e.alive||!t.alive)return;sfx("woodfish",{pitch:.55,vol:.7});fx("ring",e.x,e.z,1.5,{school:"hollow",dur:.25});C.damage(e,t,MAN,{school:"hollow",ability:MANAB,kind:"minion",knock:1.5})})}}},
    onDeath(e){tell("soldier",e);NB.emit("dkSoldier",{h,e});fx("burst",e.x,.8,e.z,{school:"hollow",n:12,speed:4,size:.2,up:2})}});
  v.men.push(e);fx("ground",p.x,p.z,1,{school:"steel",dur:2.5});fx("ring",p.x,p.z,1.5,{school:"hollow",dur:.4});fx("burst",p.x,.4,p.z,{school:"hollow",n:12,speed:4,size:.2,up:4});sfx("artDrum",{pitch:1.3,vol:.5});return e}

/* ================= 3. class ================= */
/* his own lunge for skills: the same slide the forms have */
const slide=(h,t,far,sec)=>{if(!t||!t.alive||C.flag(h,"root"))return;const d=clamp(NB.dist(h,t)-t.r-1.25,0,far);if(d<.15)return;h.rush={a:NB.ang(h,t),v:d/(sec*.8),t:sec*.8,wait:sec*.2,t0:t};if(d>2)h.inv=Math.max(h.inv,sec+.05)};
const pickFoe=(h,aim,r)=>{const L=NB.lock;if(L&&L.alive&&!L.untargetable&&NB.dist(h,L)-L.r<r)return L;if(aim.target&&NB.dist(h,aim.target)-aim.target.r<r)return aim.target;let b=null,m=1e9;for(const e of C.foesOf("hero")){const d=NB.dist(h,e)-e.r;if(d>r)continue;const q=d*(1+Math.abs(NB.wrap(NB.ang(h,e)-aim.ang)));if(q<m){m=q;b=e}}return b};
const hold=new T.Vector3(),grip=h=>{if(h.model&&h.model.socket)h.model.socket("hand",hold);else hold.set(h.x,1.3,h.z);if(!isFinite(hold.x)||hyp(hold.x-h.x,hold.z-h.z)>4)hold.set(h.x,1.3,h.z);return hold};

C.POW[ME]={};                         /* all his numbers are written as they strike */
const pct=v=>Math.round(v*100)+"%";
NB.classes[ME]={
  id:ME,melee:true,procs:true,name:"Death Knight",trade:"The Hundredth Son",heroName:"Lei Zhenzi",title:"Who Ate Two Apricots",role:"Close range. Few and huge blows, runes, plague, and healing from his own wounds",difficulty:2,color:"#8f78e8",
  blurb:"Found beside a grave in a thunderstorm. A king adopted him, having ninety-nine sons already. He ate two red apricots and grew one wing of wind and one of thunder. He was only hungry.",
  hp:355,speed:6,mods(m){m.armor+=18},
  resource:{name:"Thunder",color:"#a996ff",max:100,start:25,regen:0,desc:`Every rune you use gives ${RUNE.thunder}, every blow a little. Paid Back uses it.`},
  pips:{name:"Runes",max:RUNE.n,color:"#8fc4ff",glyph:"rune",desc:`Down He Comes uses two, the storm ground one.\nTwo at a time come back. Every ${RUNE.free} you use light up E.`,get:h=>heat(h)},
  passive:{name:"The Thunder Is Awake",icon:{glyph:"drum",school:"gale"},desc:`A critical swing lights up Down He Comes: it needs no rune and is critical.\nFoes who die with your plague or by Down He Comes rise as drum soldiers, 3 at most. They stay 9 seconds.`},
  play:["Swing the cudgel. A critical swing lights up the right button: one huge blow for nothing.","Two runes also buy that blow. Lay the storm ground (E) first: it gives the plague.","You will be hit. Paid Back (R) turns Thunder into the health you just lost."],
  buff:{name:"The Ministry Marches",color:"#ffe08a",get:h=>{const s=C.has(h,"dk_army");return s?clamp(s.t/HIT.army,0,1):0}},
  back:{name:"The Drum Answers",desc:"One rune comes back and a drum soldier rises.",use(h,src){const l=h.vars.runes;if(l){const i=l.findIndex(r=>r<1);if(i>=0)l[i]=1;l.sort((a,b)=>b-a)}sfx("warDrum",{pitch:.9});enlist(h,h.x-sin(h.face+.7)*1.8,h.z-cos(h.face+.7)*1.8)}},
  next(h){
    const ok=s=>!C.ready(h,h.abs[s]),near=C.circle("hero",h.x,h.z,7),worth=near.some(e=>e.boss||e.elite);if(!near.length)return ok(2)&&C.nearest("hero",h.x,h.z,10)?2:0;
    const hurt=hurtOf(h)/h.maxHp,low=h.hp/h.maxHp;
    if(ok(4)&&(low<.6||hurt>.15&&low<.85))return 4;
    if(ok(5)&&(worth||near.length>3))return 5;
    if(C.lit(h,1)&&ok(1))return 1;
    if(C.lit(h,3)&&ok(3))return 3;
    if(ok(3)&&!h.vars.storm&&near.length)return 3;
    if(ok(1))return 1;
    if(ok(2))return 2;
    if(ok(4)&&h.res>=75)return 4;
    return 0},
  dash:{dist:4.3,time:.21,cd:1.4,desc:"One beat of two wings. Foes you leave behind are slowed.",onDash(h){land(h);sfx("gust",{pitch:1.5,vol:.45});fx("trail",h,{school:"gale",dur:.25});const l=C.circle("hero",h.x,h.z,2.4);for(const e of l)C.status(e,"chill",{src:h,dur:2});fx("ring",h.x,h.z,2.2,{school:l.length?"rime":"gale",dur:.28})}},
  glow(h,slot){if(!h.vars.runes)return false;if(slot===4)return h.res>=HIT.cost&&hurtOf(h)>h.maxHp*.12&&h.hp<h.maxHp*.85;if(slot===1)return full(h)>=RUNE.heavy;return false},
  init(h){begin(h,fresh);NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("damage",e=>{if(e.tgt===h){if(e.dealt>0){const l=h.vars.wounds;l.push({t:NB.time,a:e.dealt});if(l.length>24)l.shift()}return}
      if(e.src===h&&e.crit&&e.ability&&e.ability.slot===0&&e.kind!=="dot"&&e.kind!=="boon")waken(h);
      if(e.src!==h||e.kind==="dot"||e.kind==="boon"||!e.tgt.alive||!sick(e.tgt)||e.tgt.dkHop>NB.time)return;e.tgt.dkHop=NB.time+.7;leap(h,e.tgt,1+(h.mods.dkHop||0),4.6)});
    NB.runOn("death",e=>{const t=e.ent;if(t===h||t.team!=="foe"||t.dkGone)return;const ill=sick(t),v=e.ev,hard=v&&v.src===h&&v.ability&&v.ability.slot===1;if(!ill&&!hard)return;t.dkGone=true;if(ill)leap(h,t,3,5.5);if(!t.boss)enlist(h,t.x,t.z)})},
  update(h,dt){moveOn(h,dt);holdCount(h);recharge(h,dt);const v=h.vars;if(v.glow>0)v.glow=Math.max(0,v.glow-dt*2.2);if(C.has(h,"dk_army"))h.toll=0;
    if(C.lit(h,1)){v.glow=Math.max(v.glow,.7);if((v.wkT=(v.wkT||0)-dt)<=0){v.wkT=.08;const p=grip(h);fx("burst",p.x+NB.rand(-.4,.4),p.y+NB.rand(-.2,.9),p.z+NB.rand(-.4,.4),{school:"gale",n:2,speed:1.6,size:.16,up:1.8})}}},
  abilities:[
   {id:"dk_cudgel",name:"The Long Cudgel",icon:{glyph:"staff",school:"gale"},school:"steel",range:2.9,cd:0,wind:.17,move:.4,
    desc:`Hold: slow, heavy swings for ${num(HIT.L)}, ${num(HIT.LL)} and two wing slaps for ${num(HIT.LLL)} each.\nA critical one lights up Down He Comes.`},
   {id:"dk_heavy",name:"Down He Comes",icon:{glyph:"bolt",school:"hollow"},school:"hollow",range:3.2,cd:0,wind:.26,move:.2,usable:need(RUNE.heavy),
    desc:`Use ${RUNE.heavy} runes. Fly to a foe and crush all around it for ${num(HIT.H)}.\nWhoever dies by it rises as a drum soldier.`},
   {id:"dk_chain",name:"Come Down Here",icon:{glyph:"chain",school:"gale"},school:"gale",range:10,cd:8,lock:.5,wind:.12,move:.15,anim:"draw",
    desc:`Chains pull up to six foes in front to your feet: ${num(HIT.Q)} damage. They are slowed.\nDemon kings pull you instead.`,use:haulIn},
   {id:"dk_sparks",name:"Something Going Round",icon:{glyph:"cloud",school:"hollow"},school:"hollow",range:7.5,cd:9,lock:.4,wind:.12,move:.4,anim:"palm",usable:needRune,
    desc:`Use a rune: a bolt for ${num(HIT.E)}, and the plague for all it hits: ${num(PLAGUE)} a second.\nA storm stays there for ${HIT.stormT} seconds, slows foes and strikes them for ${num(HIT.storm)} a second.`,use:stormGround},
   {id:"dk_payback",name:"Paid Back",icon:{glyph:"heart",school:"ember"},school:"hollow",range:6,cd:1.5,cost:HIT.cost,lock:.6,wind:.2,move:.2,
    desc:`Use ${HIT.cost} Thunder, no runes. Crush foes in front for ${num(HIT.R)}.\nHeals ${pct(BACK)} of the damage you took in the last 5 seconds, at least ${pct(LEAST)} of your health.`,
    anim(h){const t=pickFoe(h,C.aim(h),6);if(t){h.face=NB.ang(h,t);slide(h,t,4.4,.2)}sfx("swingHeavy",{pitch:.7});sfx("drain",{pitch:.8,vol:.6});fx("aura",h,{school:"hollow",dur:.26,r:1.1});return"heavy1"},
    use(h,aim,ab){const sure=isTrue(h,ab),r=3.8*area(h),x=h.x+aim.dx*1.9,z=h.z+aim.dz*1.9,owed=hurtOf(h),back=Math.max(h.maxHp*LEAST,owed*BACK)*(1+(h.mods.dkBack||0));sfx("slam",{pitch:.85});thump(x,z,"hollow",2,30);fx("slash",h.x,h.z,aim.ang,{school:"hollow",len:r,arc:2.5,y:1,heavy:true});fx("explode",x,z,2.4*area(h),{school:"ember",dur:.32});
      const l=join(front(h,aim,2.5,3.8),C.circle("hero",x,z,2.3*area(h)));if(!l.length)return;hit(h,l,HIT.R,ab,{sure,knock:6,heavy:true,stop:.07,shake:.4,sfx:"hitHeavy"});
      l.slice(0,5).forEach((e,i)=>later(h,.05+i*.04,()=>{fx("beam",e.x,1.1,e.z,h.x,1.3,h.z,{school:"ember",w:.2,dur:.26});seekBlood(h,e.x,e.z)}));later(h,.24,()=>{C.heal(h,h,back,{ability:ab});fx("heal",h);sfx("heal",{pitch:.75});light(h.x,1.6,h.z,"ember",26,.35,7);tell("paid",{h,back})})}},
   {id:"dk_ministry",name:"The Thunder Ministry",icon:{glyph:"drum",school:"radiant"},school:"gale",range:8,ult:true,cd:1,lock:1.25,move:0,anim:"muster",keepFace:true,
    desc:`Drums, then one bolt for ${num(HIT.F)} on all foes near you. Three soldiers rise.\nFor ${HIT.army} seconds runes come back twice as fast and six soldiers may fight with you.`,
    use(h,aim,ab){march(h,ab)}}
  ]};
/* ---- a critical swing: the next Down He Comes is a gift ---- */
function waken(h){const v=h.vars;if(C.lit(h,1)||v.wokeT>NB.time)return;v.wokeT=NB.time+WAKE;C.proc(1,8);sfx("artDrum",{pitch:.95,vol:.8});fx("aura",h,{school:"gale",dur:.45,r:1.3});fx("ring",h.x,h.z,2.2,{school:"gale",dur:.32});light(h.x,2,h.z,"gale",36,.3,8)}
/* ---- Q: chains for everybody in front. A king is too heavy, so the chain pulls him ---- */
function haulIn(h,aim,ab){
  const sure=isTrue(h,ab),L=10*area(h),t=pickFoe(h,aim,L+.5),g=grip(h).clone(),a0=t?NB.ang(h,t):aim.ang;h.face=a0;sfx("chainGhost");sfx("whip",{pitch:.7});
  const l=C.cone("hero",h.x,h.z,a0,1.9,L).sort((a,b)=>NB.dist(a,h)-NB.dist(b,h));if(t){const i=l.indexOf(t);if(i>0)l.splice(i,1);if(i)l.unshift(t)}l.length=Math.min(l.length,6);
  if(!l.length){const c=chain(),x=h.x+sin(a0)*8,z=h.z+cos(a0)*8;prop({dur:.34,drop(){c.drop()},update(dt,o){const k=o.t<.14?o.t/.14:1-(o.t-.14)/.2,p=grip(h);c.set(p.x,p.y,p.z,lerp(p.x,x,k),1.1,lerp(p.z,z,k),.12)}});return}
  const king=l[0].boss||l[0].fixed,sec=.26;if(king)travel(h,l[0].x-sin(a0)*(l[0].r+h.r+.75),l[0].z-cos(a0)*(l[0].r+h.r+.75),sec+.08,{hop:.5});
  l.slice(0,3).forEach(e=>{const c=chain();prop({dur:.08+sec,drop(){c.drop()},update(dt,o){if(e.gone)return false;const p=grip(h),k=one(o.t/.08);c.set(p.x,p.y,p.z,lerp(p.x,e.x,k),1.15,lerp(p.z,e.z,k),.1)}})});l.slice(3).forEach(e=>fx("beam",g.x,1.2,g.z,e.x,1.2,e.z,{school:"gale",w:.3,dur:.3}));
  later(h,.08,()=>{sfx("chain",{pitch:.75});l.forEach((e,i)=>{if(!e.alive)return;C.interrupt(e);fx("burst",e.x,1.3,e.z,{school:"gale",n:10,speed:6,size:.18,up:2});if(!e.boss)C.taunt(e,h,4);if(e.boss||e.fixed)return;const b=a0+(i-(l.length-1)/2)*Math.min(.6,2.4/l.length),d=h.r+e.r+.8+(i%2)*.35,p=spot(h.x+sin(b)*d,h.z+cos(b)*d,e.r);C.pull(e,p.x,p.z,sec)})});
  later(h,.1+sec,()=>{const m=l.filter(e=>e.alive&&!e.gone),x=h.x+sin(a0)*1.7,z=h.z+cos(a0)*1.7;thump(x,z,"hollow",1.8,28);sfx("slam",{pitch:1.05});fx("explode",x,z,2.6*area(h),{school:"gale",dur:.36});if(m.length)hit(h,m,HIT.Q,ab,{sure,knock:0,heavy:true,stop:.05,shake:.32,sfx:["hitHeavy","chain"],each:e=>{C.status(e,"chill",{src:h,dur:4});if(e===l[0])C.status(e,"dk_called",{src:h})}});if(ab.after)ab.after(h,ab,m)});
}
/* ---- E: a bolt, the plague, and weather that stays. Only one storm at a time ---- */
function stormGround(h,aim,ab){
  const sure=isTrue(h,ab);if(!sure)spend(h);const t=pickFoe(h,aim,8),q=t||aim.clamp(6),g=grip(h).clone(),n=5,ps=[];for(let i=0;i<n;i++)ps.push(NB.rand(-1,1));sfx("hollow",{pitch:1.2});sfx("beam",{pitch:.7,vol:.7});
  const im=inst("dkspark","dkspark",()=>[[new T.OctahedronGeometry(.17),SPARK,{glow:2,grad:0}]],n);
  prop({dur:.14,drop(){give("dkspark",im)},update(dt,o){const k=one(o.t/.13),x=t&&t.alive?t.x:q.x,z=t&&t.alive?t.z:q.z;for(let i=0;i<n;i++){const w=sin(k*PI)*ps[i]*1.3,a=Math.atan2(x-g.x,z-g.z);set(im,i,lerp(g.x,x,k)+cos(a)*w,lerp(g.y,1.2,k)+sin(k*PI)*.8*ps[(i+2)%n],lerp(g.z,z,k)-sin(a)*w,o.t*20,i,o.t*15,1+.6*sin(o.t*50+i))}im.instanceMatrix.needsUpdate=true}});
  later(h,.13,()=>{const p=spot(t&&t.alive?t.x:q.x,t&&t.alive?t.z:q.z,.3),x=p.x,z=p.z,r=(sure?4.4:3.6)*area(h),l=C.circle("hero",x,z,r);strike(x,z,sure?2:1.3,{dur:.3});if(sure)for(let i=0;i<4;i++){const a=i*PI/2+.6;later(h,.03+i*.03,()=>strike(x+sin(a)*r*.65,z+cos(a)*r*.65,.8))}
    fx("explode",x,z,r,{school:sure?"gale":"hollow",dur:.42});fx("ring",x,z,r,{school:"hollow",dur:.35,fill:true});sfx("procHit",{pitch:sure?.8:1.2,vol:sure?1:.6});sfx("slam",{pitch:1.1,vol:.7});light(x,1.8,z,"hollow",sure?70:44,.3,11);
    if(l.length)hit(h,l,HIT.E,ab,{sure,interrupt:true,knock:3,heavy:true,stop:.05,shake:sure?.45:.28,sfx:["hitHeavy","bone"],each:e=>infect(h,e)});weatherOver(h,x,z,ab);if(ab.after)ab.after(h,{x,z},ab,l,sure)});
}
function weatherOver(h,x,z,ab){
  const v=h.vars;if(v.storm)v.storm.over=true;const R=HIT.stormR*area(h),w=ghost("dktwist",TWIST,{opacity:.6,rim:.3}),s=v.storm=prop({dur:HIT.stormT,x,z,drop(){w.material.opacity=.6;give("dktwist",w);if(v.storm===s)v.storm=null},update(dt,o){
    if(o.over||!h.alive)return false;const u=Math.min(1,o.t*5)*Math.min(1,(HIT.stormT-o.t)*3);w.position.set(x,.03,z);w.rotation.set(0,-o.t*4,0);w.scale.set(R*.92*u+.01,.5*u+.01,R*.92*u+.01);w.material.opacity=.34*u;
    if((o.f=(o.f||0)-dt)<=0){o.f=.16;const a=NB.rand(TAU),d=R*Math.sqrt(Math.random());fx("burst",x+sin(a)*d,.2,z+cos(a)*d,{school:NB.chance(.5)?"gale":"hollow",n:3,speed:2,size:.17,up:4})}
    const near=C.circle("hero",x,z,R);for(const e of near){const q=C.has(e,"dk_storm");if(q)q.t=.4;else C.status(e,"dk_storm",{src:h,dur:.5})}
    if((o.n=(o.n??.7)-dt)<=0){o.n=1;const a=NB.rand(TAU),e=near.length?NB.pick(near):null;strike(e?e.x:x+sin(a)*R*.6,e?e.z:z+cos(a)*R*.6,.6);sfx("beam",{pitch:1.4,vol:.35});if(near.length)hit(h,near,HIT.storm,ab,{kind:"second",school:"gale",stop:0,shake:.05,sfx:null,each:e=>{if(!sick(e))infect(h,e,ab,{quiet:true})}})}}});
  fx("ground",x,z,R*.9,{school:"hollow",dur:HIT.stormT});return s;
}
/* drops of what they owe him */
const BLOOD=()=>[[sph(.13,8,6),"#ff6a4a",{glow:1.5,grad:0,s:[1,1,1.5]}]];
function seekBlood(h,x0,z0){const m=solid("dkblood",BLOOD),a=NB.rand(-1,1);prop({dur:.24,drop(){give("dkblood",m)},update(dt,o){const k=o.t/.24,q=sin(k*PI);m.position.set(lerp(x0,h.x,k)+a*q,1.1+q*.9,lerp(z0,h.z,k));m.rotation.set(0,Math.atan2(h.x-x0,h.z-z0),0);m.scale.setScalar(1.3-.6*k)}})}
/* the ultimate: two beats of the drums in a widening ring, the wings go up, and the sky comes down along the cudgel. Then the Ministry stays */
function march(h,ab){
  const N=18,X=h.x,Z=h.z,A=area(h),B=[.22,.5],S=.98;sfx("gong",{pitch:.7});h.inv=Math.max(h.inv,1.3);h.vars.runes.fill(1);
  const im=inst("dkmarch","dkman",MANB,N),ar=inst("dkmarcha","dkmanarm",MANA,N);fx("ring",X,Z,7.5*A,{school:"hollow",dur:.6});for(let i=0;i<N;i+=3){const a=i/N*TAU;fx("ground",X+sin(a)*2.6,Z+cos(a)*2.6,.9,{school:"steel",dur:4})}
  prop({dur:S+.5,drop(){give("dkmarch",im);give("dkmarcha",ar)},update(dt,o){const t=o.t,out=one((t-S)/.4);for(let i=0;i<N;i++){const a=i/N*TAU+.17,row=i%2,up=ease(one((t-row*.05-(i%5)*.02)/.2)),r=(2.3+row*1.1)+one((t-.2)/.7)*3.1*A;let k=9;for(const b of B){const d=t-b;if(d>-.2&&d<.16)k=d}const s=k<9?(k<0?-1.5*(1+k/.2):.5):-.2,y=-1.7*(1-up)+Math.abs(sin(t*11+row*PI/2))*.12-1.8*out;
      set(im,i,X+sin(a)*r,y,Z+cos(a)*r,0,a,0,1.35*(1-out*.5));set(ar,i,X+sin(a)*r,y+.84*1.35,Z+cos(a)*r,s,a,0,1.35*(1-out*.5))}im.instanceMatrix.needsUpdate=ar.instanceMatrix.needsUpdate=true}});
  B.forEach((t,i)=>later(h,t,()=>{const r=(5+i*2.4)*A;sfx("artDrum",{pitch:.9-i*.1,vol:1.1});sfx("slam",{pitch:1.2-i*.1,vol:.7});fx("ring",X,Z,r,{school:"hollow",dur:.4,fill:true});light(X,2.4,Z,"hollow",20+i*10,.3,13);NB.render.shake(.18+i*.08);const l=C.circle("hero",X,Z,8*A);for(const e of l){C.interrupt(e);NB.kit.close.haul(e,X,Z,2.2,.35)}hit(h,l,HIT.drums,ab,{kind:"second",knock:0,stop:0,sfx:null,each:e=>C.status(e,"chill",{src:h,dur:2.5})})}));
  later(h,S-.52,()=>{h.model.play("skyfall",{dur:.84,hit:.52});h.lock=Math.max(h.lock,.78);sfx("gust",{pitch:.8});fx("aura",h,{school:"gale",dur:.5,r:1.6})});
  later(h,S,()=>{const R=8*A;sfx("procHit",{pitch:.6,vol:1.2});sfx("slam",{pitch:.7});strike(h.x+sin(h.face)*1.1,h.z+cos(h.face)*1.1,2.6,{dur:.5});for(let i=0;i<7;i++){const a=i/7*TAU+.3;later(h,.03+i*.025,()=>strike(h.x+sin(a)*R*.72,h.z+cos(a)*R*.72,.95))}
    fx("explode",h.x,h.z,R*.8,{school:"gale",dur:.6});fx("ring",h.x,h.z,R,{school:"hollow",dur:.55,fill:true});fx("ground",h.x,h.z,4.6*A,{school:"steel",dur:6});light(h.x,4,h.z,"hollow",70,.5,18);
    hit(h,C.circle("hero",h.x,h.z,R),HIT.F,ab,{interrupt:true,knock:12,heavy:true,stop:.12,shake:.9,sfx:"hitHeavy",from:{x:h.x,z:h.z},each:e=>{infect(h,e);C.status(e,"stun",{dur:1,src:h})}});C.status(h,"dk_army",{src:h,dur:HIT.army});for(let i=0;i<3;i++){const a=h.face+PI+(i-1)*1.1;enlist(h,h.x+sin(a)*2.2,h.z+cos(a)*2.2,HIT.army)}if(ab.after)ab.after(h,ab)});
}

/* ================= 4. the two buttons ================= */
/* a grave stone */
const STELE=()=>[[box(.62,1.5,.24),"#7d7f92",{p:[0,.55,0],grad:.35}],[cyl(.31,.31,.24,12),"#8d8fa2",{p:[0,1.3,0],r:[PI/2,0,0]}],[box(.86,.24,.44),"#5d5f72",{p:[0,-.1,0]}],...scroll(0,1.12,.14,.17,SPARK,[0,0,0],1.4),[box(.05,.62,.03),"#44465a",{p:[0,.52,.125]}],[box(.05,.42,.03),"#44465a",{p:[.14,.58,.125]}],[box(.05,.42,.03),"#44465a",{p:[-.14,.58,.125]}]];
const CRAG=()=>[[new T.DodecahedronGeometry(.34,0),"#6a6480",{s:[1,1.5,.9],grad:.4}],[new T.DodecahedronGeometry(.2,0),"#8b86a6",{p:[.2,-.2,.12]}]];
/* something heavy rises out of the ground for a moment: n copies on a ring */
function risen(key,parts,n,x,z,r,s,sec,a0=0){const im=inst(key,key,parts,n);prop({dur:sec,drop(){give(key,im)},update(dt,o){for(let i=0;i<n;i++){const a=a0+i/n*TAU,t=o.t-i%3*.02,u=ease(one(t/.1)),e=one((o.t-sec+.22)/.22),k=.82+((i*7)%5)*.09;set(im,i,x+sin(a)*r,-1.5*s*k*(1-u)-1.9*s*e*e,z+cos(a)*r,.3+.05*(i%2),a,.14*sin(i*2.7),s*k)}im.instanceMatrix.needsUpdate=true}})}
/* broken floor flies up */
function rubble(x,z,n,v,s=1){const im=inst("dkcrag","dkcrag",CRAG,n);prop({dur:.7,drop(){give("dkcrag",im)},update(dt,o){const t=o.t;for(let i=0;i<n;i++){const a=i*2.4,q=v*(.5+((i*7)%6)*.12),y=.1+(4+((i*5)%4)*1.3)*t-11*t*t;set(im,i,x+sin(a)*(.5+q*t),Math.max(-.1,y),z+cos(a)*(.5+q*t),t*(5+i%4),i,t*6,s*(.6+.25*(i%3))*Math.min(1,(.7-t)*5))}im.instanceMatrix.needsUpdate=true}})}
const wingArc=(h,ang,len,dir)=>{fx("slash",h.x,h.z,ang,{school:"gale",len,arc:2.4,y:1.25,dir})};

const M=(name,w,wind,chain,lock,anim,o)=>{const s=o.start;return Object.assign({name,w,wind,chain,lock,anim,move:.4,school:"hollow"},o,{start(h,q,ab,c){if(h.bat)h.bat.r=Math.min(h.bat.r,3.8);if(s)s(h,q,ab,c)}})};
/* a swing that hits brings a little Thunder */
const swing=(h,l,d,ab,o)=>{o.crit=HIT.crit;const n=hit(h,l,d,ab,o);if(n&&!o.kind)C.gain(RUNE.hit);return n};

NB.forms[ME]={moves:{
 L:M("Grave Digger",1,.17,.58,.7,"attack1",{school:"steel",range:3,lunge:2.8,desc:`One slow swing from below for ${num(HIT.L)}.`,
  start(){sfx("swingHeavy",{pitch:1.25,vol:.7})},
  use(h,q,ab){fx("slash",h.x,h.z,q.ang,{school:"hollow",len:3.4*area(h),arc:2.5,y:1,dir:1});swing(h,front(h,q,2.5,3.4),HIT.L,ab,{knock:5,stop:.02,sfx:"staff",shake:.14})}}),
 LL:M("And Fill It In",1,.17,.58,.7,"attack2",{school:"steel",range:3,lunge:2.8,desc:`The same swing back for ${num(HIT.LL)}.`,
  start(){sfx("swingHeavy",{pitch:1.35,vol:.7})},
  use(h,q,ab){fx("slash",h.x,h.z,q.ang,{school:"hollow",len:3.4*area(h),arc:2.5,y:.95,dir:-1});swing(h,front(h,q,2.5,3.4),HIT.LL,ab,{knock:5,stop:.02,sfx:"staff",shake:.14})}}),
 LLL:M("Left Wing, Right Wing",2,.15,.62,.74,"wings2",{school:"gale",range:3,lunge:2.6,arc:2.8,desc:`Each wing slaps once for ${num(HIT.LLL)}.`,
  start(){sfx("gust",{pitch:1.3,vol:.6})},
  use(h,q,ab){[1,-1].forEach((d,i)=>later(h,beat(h,i*.15),()=>{const a=h.face;wingArc(h,a+d*.25,3.6*area(h),d);sfx("fan",{pitch:1.1-i*.15,vol:.7});swing(h,C.cone("hero",h.x,h.z,a,2.8,3.6*area(h)),HIT.LLL,ab,{knock:i?8:2,stop:i?.02:0,kind:i?undefined:"second",heavy:!!i,sfx:i?"artDrum":"palm",school:i?"hollow":"gale"})}))}}),
 /* free, it brings the weather with it; paid, it brings the grave stones */
 H:M("Down He Comes",5,.26,.74,.88,"heavy1",{move:.25,range:3.2,lunge:7.6,gap:1.1,arc:4,desc:`Fly to a foe and crush all around it for ${num(HIT.H)}.`,
  start(h,q,ab,c){const on=c.hot=isTrue(h,ab);h.vars.glow=1;sfx("swingHeavy",{pitch:.75});sfx("gust",{pitch:1.2,vol:.5});if(on)sfx("warDrum",{pitch:1.15,vol:.8});fx("aura",h,{school:on?"gale":"hollow",dur:Math.max(.2,h.formHit),r:on?1.2:.9});if(c.target&&NB.dist(h,c.target)>3.4)fx("trail",h,{school:"hollow",dur:h.formHit})},
  use(h,q,ab,c){const sure=isTrue(h,ab)||c.hot,x=h.x+q.dx*1.9,z=h.z+q.dz*1.9,t=c.target,r=2.9*area(h);if(!sure)spend(h,RUNE.heavy);else if(!h.back)C.gain(RUNE.thunder);
    thump(x,z,"hollow",2.2,34);fx("slash",h.x,h.z,q.ang,{school:"hollow",len:3.6,arc:1.7,y:1.3,heavy:true});fx("explode",x,z,r,{school:sure?"gale":"hollow",dur:.38});risen("dkstele",STELE,sure?7:5,x,z,r*.62,sure?1.15:.95,.7,q.ang);rubble(x,z,sure?12:8,sure?5:3.6,.7);sfx("slam",{pitch:sure?.7:.85});sfx("procHit",{pitch:.75,vol:.6});light(x,1.8,z,sure?"gale":"hollow",sure?70:40,.3,11);
    strike(x,z,sure?1.9:1,{dur:sure?.34:.22});if(sure){for(let i=0;i<3;i++)later(h,.04+i*.04,()=>strike(x+NB.rand(-1.8,1.8),z+NB.rand(-1.8,1.8),.8));fx("ring",x,z,r*1.4,{school:"gale",dur:.36})}
    const l=join(t&&t.alive&&NB.dist(h,t)-t.r<3.6?[t]:[],join(front(h,q,1.8,3.6),C.circle("hero",x,z,r)));if(l.length)hit(h,l,HIT.H*(1+(h.mods.dkHard||0)),ab,{sure,knock:8,interrupt:true,heavy:true,stop:sure?.09:.07,shake:sure?.55:.42,sfx:["hitHeavy","staff"]});if(ab.after)ab.after(h,{x,z},ab,l,sure)}})
}};

/* for his builds (solo/build-deathknight.js) */
NB.classes[ME].kit={RUNE,HIT,PLAGUE,BACK,LEAST,spend,full,weatherOver,infect,sick,leap,enlist,strike,arc,seekBlood,inst,set,rubble,chain,drummer,pickFoe,grip,hurtOf,slide,later,front,ease,one,needRune,MANAB,LID,BROTHER,DRUM,TWIST,HAND,scroll,BR,BONE,NIGHT,VIO,SPARK,LAC};

/* ================= 5. body: a gaunt giant, blue as a bruise, one wing of wind and one of thunder =================
   x: 0 wings open (0 folded like a cloak), 1 raised, 2 both swept forward, 3 left forward, 4 right forward */
{
const{DEF,a,loft,tube,ring,rod,slab,ball,dot,nut,sheet,both,flip,xf,around,links,STEP_L,STEP_R,WIDE,TUCK,REST,HEAVY_L,HEAVY_R,FEET,compile,evalKeys,NC,smooth,damp,V3}=NB.kit.heroes;
const K={skin:"#5b69a8",skin2:"#2c2f63",teal:"#4f8f9c",hair:"#d9542a",hair2:"#7a2016",tip:"#f59a52",brz:"#d3a355",brz2:"#7d5226",pat:"#5f9a88",cloth:"#34305a",cloth2:"#17162c",wrap:"#eadfc4",wrap2:"#a8987a",glow:"#dcc0ff",eye:"#bfe9ff",beak:"#e8b85c",beak2:"#a86a2c",fea:"#f6ecd4",fea2:"#c3ab84",mem:"#4a3c8c",mem2:"#231c4a",iron:"#4b4a63",iron2:"#22212f"};
const TOR=[[-.08,.165,.14],[.05,.175,.145],[.2,.25,.18],[.33,.285,.185],[.42,.2,.15],[.5,.075,.08]];
const on=(R,q,y,out=0)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;const p=R[i],n=R[i+1],u=clamp((y-p[0])/(n[0]-p[0]),0,1);return[sin(q)*(lerp(p[1],n[1],u)+out),y,cos(q)*(lerp(p[2],n[2],u)+out)]};
const tuft=(p,r,c,c2,x)=>a(tube(p,[[r,r*.6],[r*1.2,r*.75],[r*.8,r*.5],[.004,.004]],6,9),c,0,1,0,Object.assign({c2,grad:.12},x));
const line=(p,r,c,x)=>a(tube(p,[r*.35,r,r*.9,r*.15],6,p.length*4),c,0,1,0,Object.assign({grad:0},x));
/* thunder scroll as one flat band, for bronze that is worn */
const meander=(k,r,c,x)=>a(tube([[-1,-1,0],[1,-1,0],[1,1,0],[-.55,1,0],[-.55,-.4,0],[.45,-.4,0],[.45,.4,0]].map(p=>[p[0]*k,p[1]*k,0]),[[r,r*.7]],4,36),c,0,1,0,Object.assign({grad:0},x));
const put=(p,at,r=[0,0,0])=>xf([p],at,r)[0];
/* a big hand, all knuckles */
const claw=(y,k)=>[a(loft([[-.075,.05,.05],[-.04,.07,.066],[.035,.07,.066],[.07,.045,.046]],10,2.3),K.skin,[0,y,0],k,0,{c2:K.skin2,grad:.2}),...[-.052,-.017,.018,.052].map((o,i)=>a(ball,K.skin,[0,y+o*k,.052*k],[.06*k*(i===3||!i?.86:1),.02*k,.04*k],0,{c2:K.teal,grad:.3})),a(tube([[-.06,.055,.02],[-.08,.03,.08],[-.03,.02,.112]],[.026,.026,.014],6,6),K.skin,[0,y,0],k,0,{c2:K.skin2})];
/* cloth that has been in the ground: ragged hem */
const rag=(m,w,r0,r1,len,teeth)=>{const hx=sin(m)*r0,hz=cos(m)*r0;return(u,v)=>{const q=m-w+2*w*u,r=lerp(r0,r1,Math.pow(v,.85)),t=Math.abs(((u*teeth)%1)*2-1),L=len*(1-.2*t*v*v-.07*sin(u*9+m*3)*v);return[sin(q)*r-hx,-v*L,cos(q)*r-hz]}};
const drape=(cloth,par,m,r0,r1,len,y,o)=>{const dx=sin(m)*(r1-r0),dz=cos(m)*(r1-r0),L=hyp(dx,len,dz);return cloth(par,[sin(m)*r0,y,cos(m)*r0],L,Object.assign({axis:[dx,-len,dz],n:[sin(m),0,cos(m)],min:Math.max(-.05,hyp(dx,dz)/L*.45),legs:true,k:40,d:5,gr:9,cone:.4},o))};

/* the wing of wind, lying to the left (+x): five long feathers over seven short ones */
const quill=(key,L,w,c,c2,x)=>a(sheet("dkq"+key,(u,v)=>{const s=(u-.5)*w*Math.pow(sin(Math.min(1,v*.9+.12)*PI),.6),y=s-.1*L*v*v+(u<.5?-.02*sin(v*24)*v:0);return[v*L,y,.05*sin(v*2.4)-Math.abs(u-.5)*.05]},2,7,.018),c,0,1,0,Object.assign({c2,grad:.1},x));
const FE=(n,a0,a1,L0,L1,w,c,c2,z,x0,x1)=>Array.from({length:n},(_,i)=>{const u=i/(n-1),L=lerp(L0,L1,u*u*.4+u*.6);return a(...quill(n+"_"+i+"_"+(L0*100|0),L,w,i%2?c:c2,K.fea2,{}).slice(0,2),[lerp(x0,x1,u),.0,z-.012*i],1,[0,0,lerp(a0,a1,u)],{c2:K.fea2,grad:.1})});
const windIn=()=>[a(tube([[0,0,0],[.2,.1,-.01],[.42,.12,0]],[.06,.05,.045],8,12),K.fea,0,1,0,{c2:K.fea2}),...FE(4,-.9,-1.5,.52,.44,.24,K.fea,"#e6d6b4",-.02,.4,.1),a(ring(.055,.018,10,5),K.brz,[.12,.06,0],1,[0,PI/2,.4])];
const windOut=()=>[a(tube([[0,0,0],[.25,.05,.01],[.5,.02,.01]],[.05,.038,.016],8,12),K.fea,0,1,0,{c2:K.fea2}),...FE(7,.04,-1.32,1.28,.6,.27,"#fff8e6",K.fea,-.02,.42,.0),...FE(6,-.08,-1.25,.66,.4,.23,K.fea2,"#d6c39c",.018,.36,.0)];
/* the wing of thunder: a dark sail between bones of lightning. Built to the left as well and turned over */
const RIB=[[.12,1.3],[-.32,1.2],[-.76,1.0],[-1.2,.78]],dirp=(q,r)=>[cos(q)*r,sin(q)*r,0];
const zig=(q,L,r,s)=>{const P=[0,.24,.3,.55,.61,.84,.88,1].map((k,i)=>{const o=(i%2?.05:-.045)*(i&&i<7?1:0)*s,p=dirp(q,k*L);return[p[0]-sin(q)*o,p[1]+cos(q)*o,.012]});return a(tube(P,[r,r*.95,r*.9,r*.8,r*.7,r*.6,r*.5,r*.12],5,28,20),K.glow,0,1,0,{glow:1.5,grad:0})};
const sail=(key,u0,u1,f)=>sheet("dkm"+key,(u,v)=>{const x=u*3,i=Math.min(2,x|0),k=x-i,q=lerp(RIB[i][0],RIB[i+1][0],k),L=lerp(RIB[i][1],RIB[i+1][1],k)*(1-.24*sin(k*PI))*f,p=dirp(q,lerp(u0,u1,v)*L);return[p[0],p[1],-.03*sin(k*PI)*v-.008]},12,6,.018);
const stormIn=()=>[a(tube([[0,0,0],[.2,.1,-.01],[.42,.12,0]],[.06,.046,.05],8,12),K.iron,0,1,0,{c2:K.iron2}),a(sheet("dkmi",(u,v)=>{const x=lerp(.05,.44,u);return[x-.05*v,lerp(.06,.12,u)-v*(.5-.1*sin(u*PI)),-.01-.02*sin(v*3)]},4,5,.018),K.mem,0,1,0,{c2:K.mem2,grad:.2}),a(ring(.055,.018,10,5),K.brz,[.12,.06,0],1,[0,PI/2,.4]),line([[.06,.05,.02],[.2,.04,.02],[.17,-.08,.02],[.34,-.12,.015],[.28,-.3,.012]],.016,K.glow,{glow:1.5}),a(tube([[.42,.12,0],[.47,.22,.01],[.53,.27,.03]],[.04,.028,.004],7,8),K.wrap,0,1,0,{c2:K.wrap2})];
const stormOut=()=>[a(sail("a",.0,1,1),K.mem,0,1,0,{c2:K.mem2,grad:.25,glow:.06}),...RIB.map(([q,L],i)=>zig(q,L*1.03,.03-.003*i,i%2?1:-1))];

/* the long cudgel: heavy six-sided bronze head, a band of thunder scrolls, a ring, and the bell from the grave he was found by */
const CUDGEL=()=>{const f=(y,r)=>[...Array(6)].map((_,i)=>{const q=i*PI/3;return a(slab(.012,y[1]-y[0],.012,.003),K.glow,[sin(q)*r,(y[0]+y[1])/2,cos(q)*r],1,[0,q,0],{glow:1.7,grad:0})});return[
  a(rod(.032,.034,1.55,8),K.iron,[0,.0,0],1,0,{c2:K.iron2}),...[...Array(11)].map((_,i)=>a(ring(.036,.011,9,4),i%2?K.wrap:K.wrap2,[0,-.16+i*.032,0],1,[PI/2+.16,0,0],{grad:0})),
  a(loft([[-.86,.02],[-.84,.055],[-.74,.06],[-.7,.038]],8),K.brz,0,1,0,{c2:K.brz2}),a(rod(.06,.05,.07,8),K.brz,[0,.63,0],1,0,{c2:K.brz2}),
  a(loft([[.66,.07],[.7,.1],[.84,.105],[.88,.088],[1.18,.105],[1.22,.128],[1.38,.13],[1.45,.09],[1.47,.05]],6,2,30),K.brz,0,1,0,{c2:K.brz2,grad:.35}),...[.7,.86,1.2,1.4].map((y,i)=>a(ring(i>1?.128:.106,.014,6,5),K.pat,[0,y,0],1,[PI/2,0,PI/6],{grad:.1})),...f([.9,1.17],.099),
  ...[...Array(6)].map((_,i)=>{const q=(i+.5)*PI/3;return put(meander(.034,.0085,K.glow,{glow:1.3}),[sin(q)*.116,1.3,cos(q)*.116],[0,q,0])}),...[...Array(6)].map((_,i)=>{const q=(i+.5)*PI/3;return a(ball,K.brz,[sin(q)*.1,.77,cos(q)*.1],.018,0,{grad:0})}),
  a(ring(.075,.018,14,6),K.brz,[0,1.52,0],1,[0,0,0],{c2:K.brz2})]};
const BELL=()=>[...links(2,-.075,.05,K.pat,.8),a(loft([[-.3,.085],[-.285,.088],[-.24,.07],[-.14,.058],[-.1,.04],[-.09,.012]],12),K.brz,0,1,0,{c2:K.pat,grad:.2}),a(ring(.08,.012,14,5),K.pat,[0,-.27,0],1,[PI/2,0,0]),a(ball,K.wrap,[0,-.315,0],.026,0,{glow:.4}),...around(4,(x,z,q)=>a(slab(.01,.08,.01,.002),K.brz2,[x*.068,-.19,z*.068],1,[0,q,0]))];

const habit=(P,t,rig,wait,list)=>{if(rig.show)return;const dt=clamp(t-(rig.ht??t),0,.05),e=rig.ent;rig.ht=t;if(!rig.hab){const b=Float32Array.from(P);rig.hab=list.map(h=>compile(b,h,rig.D.rig.hip/.8));rig.hb=new Float32Array(NC);rig.hw=0;rig.still=0}
  rig.still=e&&(e.moving>.25||e.alive===false||e.cast)?0:rig.still+dt;let c=rig.still-wait,o=null;if(c>0){let all=0;for(const h of rig.hab)all+=h.d+h.gap;c%=all;for(const h of rig.hab){if(c<h.d){o=h;break}c-=h.d;if(c<h.gap)break;c-=h.gap}}
  if(o){evalKeys(o,c/o.d,rig.hb);if(o.fn)o.fn(rig.hb,c/o.d,t,rig)}rig.hw=o?Math.min(1,rig.hw+dt*6):Math.max(0,rig.hw-dt*7);if(rig.hw>0){const w=smooth(rig.hw);for(let i=0;i<NC;i++)P[i]=lerp(P[i],rig.hb[i],w)}};

DEF[ME]={color:"#b9a8ff",tip:[1.5,.13],ink:"#0e0c1c",rimCol:"#cfc6ff",rim:.5,spinAt:.16,
 rig:{hip:.93,hipW:.12,thigh:.44,shin:.42,ankle:.09,chest:.15,shX:.32,shY:.4,ua:.35,fa:.34,neck:.5,neckZ:.07},
 build({add,face,pair,cloth,group,rig}){
  add("hips","hips",()=>[a(loft([[-.18,.17,.15],[-.02,.19,.16],[.16,.165,.135]],12),K.cloth,0,1,0,{c2:K.cloth2}),a(loft([[-.03,.205,.175],[.03,.21,.18],[.09,.19,.165]],14,2.4),K.brz,0,1,0,{c2:K.brz2}),a(ring(.2,.02,20,5),K.pat,[0,.08,0],[1,.86,1],[PI/2,0,0]),
    /* buckle: a round mirror with a scroll, bone cord hanging from it */
    a(rod(.075,.075,.03,14),K.brz,[0,.02,.185],1,[PI/2,0,0],{c2:K.brz2}),put(meander(.032,.008,K.glow,{glow:1.1}),[0,.02,.206]),...[-1,1].map(s=>a(tube([[s*.05,-.02,.2],[s*.08,-.14,.22],[s*.06,-.3,.225]],[.016,.013,.02],6,8),K.wrap,0,1,0,{c2:K.wrap2}))]);
  for(const[n,m,w,r1,len,t]of[["F",0,.42,.3,.54,3],["B",PI,.72,.36,.66,5],["L",1.35,.62,.35,.58,4],["R",-1.35,.62,.35,.58,4]]){const s=drape(cloth,"hips",m,.19,r1,len,.0),f=rag(m,w,.19,r1,len,t);
    add(s,"rag"+n,()=>[a(sheet("dkr"+n,f,t*4,6,.026),K.cloth,0,1,0,{c2:K.cloth2,grad:.2}),...(n==="B"?[]:[a(sheet("dkrs"+n,(u,v)=>{const p=f(lerp(.2,.8,u),lerp(.12,.62,v)),q=m;return[p[0]+sin(q)*.02,p[1],p[2]+cos(q)*.02]},4,3,.024),K.brz,0,1,0,{c2:K.pat,grad:.25})])])}
  add("chest","chest",()=>[a(loft(TOR,16,2.2),K.skin,0,1,0,{c2:K.skin2}),
    /* bronze from the grave: breast plate, ribs of it below, green where the damp got in */
    a(loft([[.13,.232,.185],[.2,.268,.21],[.33,.3,.215],[.4,.235,.18]],16,2.3),K.brz,0,1,0,{c2:K.pat,grad:.3}),...[.09,.03,-.03].map((y,i)=>a(ring(.2-i*.012,.024,18,5),i%2?K.brz:K.pat,[0,y,0],[1,.82,1],[PI/2,0,0],{c2:K.brz2})),
    ...[-1,1].map(s=>put(meander(.062,.013,K.glow,{glow:1.25}),[s*.12,.29,.2],[0,s*.42,s>0?0:PI])),a(tube([on(TOR,1.1,.44,.03),on(TOR,.5,.41,.05),on(TOR,0,.38,.055),on(TOR,-.5,.41,.05),on(TOR,-1.1,.44,.03)],[[.03,.024]],7,16),K.wrap,0,1,0,{c2:K.wrap2}),
    a(tube([on(TOR,1.1,.44,.03),[.09,.5,-.1],[-.09,.5,-.1],on(TOR,-1.1,.44,.03)],[[.034,.028]],7,12),K.wrap,0,1,0,{c2:K.wrap2}),
    /* where the wings grow: two bronze clasps */
    ...both([a(ball,K.brz,[.13,.34,-.17],[.07,.08,.05],0,{c2:K.brz2})])]);
  /* shoulders: a stepped bronze plate on the hitting side, grave cloth on the other */
  add("uR","uR",()=>flip([a(loft([[.13,.05],[.1,.13],[.02,.175],[-.02,.17]],10,2.6),K.brz,[.02,0,0],1,[0,0,-.18],{c2:K.brz2}),a(loft([[-.0,.155],[-.05,.165],[-.1,.15]],10,2.6),K.pat,[.02,0,0],1,[0,0,-.18],{c2:K.brz2}),put(meander(.05,.011,K.glow,{glow:1.2}),[.03,.03,.165],[-.2,.1,0]),a(tube([[.08,.12,0],[.14,.2,-.01],[.16,.3,-.05]],[.04,.028,.004],7,8),K.wrap,0,1,0,{c2:K.wrap2}),a(loft([[.02,.078],[-.18,.07],[-.36,.066]],10),K.skin,0,1,0,{c2:K.skin2})]));
  add("uL","uL",()=>[a(loft([[.09,.05],[.05,.105],[-.05,.108],[-.14,.088]],10),K.wrap,0,1,0,{c2:K.wrap2}),...[.03,-.03,-.09].map((y,i)=>a(ring(.103-i*.006,.012,12,4),K.wrap2,[0,y,0],1,[PI/2+(i%2?.2:-.16),0,0])),a(loft([[-.1,.074],[-.24,.07],[-.36,.064]],10),K.skin,0,1,0,{c2:K.skin2})]);
  pair("f",()=>[a(loft([[.04,.07],[-.06,.076],[-.2,.066],[-.3,.055]],10),K.skin,0,1,0,{c2:K.skin2}),a(loft([[-.09,.088],[-.13,.096],[-.27,.082],[-.3,.076]],8,2.6),K.brz,0,1,0,{c2:K.pat}),...[-.05,-.025].map((y,i)=>a(ring(.078,.012,12,4),K.wrap,[0,y,0],1,[PI/2+(i?.18:-.12),0,0])),...claw(-.34,1.42)]);
  pair("t",()=>[a(loft([[.05,.1],[-.14,.105],[-.44,.075]],10),K.cloth,0,1,0,{c2:K.cloth2}),a(loft([[-.33,.085],[-.4,.098],[-.47,.08]],8,2.5),K.brz,0,1,0,{c2:K.brz2})]);
  pair("s",()=>[a(loft([[.05,.075],[-.08,.082],[-.24,.066],[-.38,.056]],10),K.skin2,0,1,0,{}),a(loft([[-.06,.078,.1,0,.012],[-.2,.078,.092,0,.012],[-.35,.07,.08,0,.006]],8,2.6),K.brz,0,1,0,{c2:K.pat}),...[-.02,-.05,-.36].map((y,i)=>a(ring(.08-.004*i,.013,12,4),K.wrap,[0,y,0],1,[PI/2+(i%2?.15:-.12),0,0],{c2:K.wrap2}))]);
  /* heavy feet: bronze shoes with three claws */
  pair("o",()=>[a(loft([[-.09,.09,.17,0,.055],[-.055,.092,.175,0,.05],[.0,.075,.12,0,.02],[.06,.062,.065,0,-.01]],10,2.6),K.brz,0,1,0,{c2:K.brz2,grad:.3}),...[-.055,0,.055].map(x=>a(tube([[x,-.03,.17],[x*1.15,-.045,.25],[x*1.2,-.085,.3]],[.028,.022,.004],6,7),K.wrap,0,1,0,{c2:K.wrap2})),a(ring(.07,.014,12,5),K.pat,[0,.02,-.005],1,[PI/2+.2,0,0])]);
  /* head: hollow cheeks, a nose that is nearly a beak, and hair like a fire in the wind */
  face("head","head",()=>{const y=.2;return[...NB.kit.heroes.HEADS.deathknight(),
    /* thin bronze band with one scroll on the brow */
    a(ring(.1865,.0135,40,7),K.brz,[0,y+.128,-.01],[1,1.0,1],[PI/2-.12,0,0],{c2:K.brz2,glow:.1}),put(meander(.026,.0075,K.glow,{glow:1.4}),[0,y+.146,.184],[-.18,0,0])]});
  /* the loose end of the mane */
  const m1=cloth("head",[0,.3,-.2],.42,{axis:[0,-.55,-1],n:[0,0,-1],min:-.1,k:20,d:3.2,g:9,wob:1.4});face(m1,"mane",()=>NB.kit.heroes.sfs([[-.09,.03,.36,.06],[.0,-.02,.46,.075],[.09,.02,.38,.06],[-.05,-.07,.33,.055],[.06,-.08,.35,.055]].map(([x,y,L,r],i)=>tuft([[x*.7,y+.02,.04],[x*1.2,y-.05*L,-.35*L],[x*1.5,y-.34*L,-.72*L],[x*1.3,y-.52*L,-L]],r,i%2?K.hair:"#ee7a3c",K.hair2))));

  /* wings: shoulder, then elbow */
  const W=rig.extra.wings=[1,-1].map(s=>{const r=group("chest"),e=group(r);r.position.set(s*.13,.36,-.19);e.position.set(s*.42,.12,0);r.rotation.order=e.rotation.order="YXZ";const f=s>0?l=>l:flip;add(r,"wi"+s,()=>f(s>0?windIn():stormIn()));add(e,"wo"+s,()=>f(s>0?windOut():stormOut()));return{s,r,e}});
  rig.wg={o:0,r:0,f:0,l:0,q:0,v:0,t:0};
  add("W","cudgel",CUDGEL,{tip:true});
  const be=cloth("W",[0,0,1.58],.3,{axis:[0,-1,0],k:14,d:1.5,g:16,wob:.6});add(be,"bell",BELL);
 },
 /* the head of the cudgel rests on the ground: it is heavy, and so is the day */
 base:{R:[-.62,-.26,.46],W:[-.42,-.86,0],eR:.25,L:[1.12,-.52,.5],eL:.25,c:[.12,-.16,0],h:[.03,-.1,0],n:[-.08,.18,0],p:[0,-.05,0],fR:[-.21,0,-.08,0,-.45],fL:[.19,0,.12,0,.3]},
 run:{R:[-1.45,-.44,.52],W:[-2.72,-.46,0],L:[1.05,-.34,.5],c:[.12,0,0],n:[-.14,0,0],eL:.3,p:[0,-.08,0],x:[.16,-.1,-.15]},
 gait:{T:.56,lean:.24,bob:.08,lift:.22,twist:.24,stride:1.12,sw:[.1,.02,.8,.08],roll:.09},
 idle(P,t,rig){P[21]+=sin(t*.9)*.01;P[39]+=.03+.03*sin(t*1.3);P[40]+=.03*sin(t*1.3-.5);
  habit(P,t,rig,3.4,[
   /* first one wing, then the other, then both back under his arms */
   {d:4.4,gap:3,k:[[0,"s",{}],[.16,"O",{x:[.75,.5,-.3,0,0],c:[-.12,.1,0],n:[-.2,.5,.1],p:[0,.02,0]}],[.36,"s",{x:[.8,.55,-.35,0,0]}],[.44,"i",{x:[.5,.1,.1,0,0],n:[-.1,.4,.1]}],[.56,"O",{x:[.85,.45,-.3,0,0],n:[-.2,-.5,-.1],c:[-.12,-.3,0]}],[.78,"s",{}],[1,"s",{$base:1}]],fn(P,k,t){if(k>.16&&k<.78){P[40]+=sin(t*26)*.05}}},
   /* finds an apricot stone in his belt, looks at it, puts it back */
   {d:4.6,gap:3.4,k:[[0,"s",{}],[.14,"s",{L:[.2,-.62,.32],eL:.4,n:[.34,.1,0]}],[.3,"s",{L:[.24,-.06,.42],eL:.5,n:[.2,.2,.06],c:[.06,.0,0]}],[.56,"s",{n:[.18,.26,-.12],L:[.24,-.03,.42]}],[.7,"s",{L:[.2,-.62,.32],n:[.3,.1,0]}],[.8,"s",{n:[-.1,-.4,0]}],[1,"s",{$base:1}]]}])},
 runFx(P,ph,m){const s=sin(ph*TAU*2);P[40]+=s*.1*m;P[39]+=Math.abs(s)*.05*m},
 pose:{carry:{R:[-1.35,-.36,.52],W:[-2.7,-.3,0],g:0,L:[.7,-.2,.52],c:[.12,.1,0],x:[1,.35,-.45]},up:{R:[-.5,.34,.44],W:[-.15,1.35,0],g:0,L:[.7,.16,.54],eR:.5,eL:.5,c:[-.14,0,0],n:[-.12,0,0],x:[.7,.4,-.2]},fwd:{R:[-1.2,-.3,.52],W:[-2.2,-.2,0],g:0,L:[.05,.04,.66],eL:.4,c:[.18,-.35,0],n:[-.1,.32,0],x:[.5,.1,-.2]},
  wide:{R:[-.45,-.08,.62],W:[-1.1,0,0],g:1,gz:-.36,eR:.5,eL:.6,x:[.8,.1,0]},back:{R:[-1.85,.12,.54],W:[-2.3,.7,0],g:0,L:[.35,.0,.58],eR:.5,c:[-.1,-.6,0],n:[.02,.48,0],x:[.6,.2,-.3]},over:{R:[-.25,.5,.4],W:[-.04,2.3,0],g:1,gz:-.36,eR:.8,eL:.8,c:[-.42,0,0],n:[.2,0,0],x:[1,.7,-.3]},down:{R:[-.08,-.22,.64],W:[0,-.4,0],g:1,gz:-.36,c:[.5,0,0],n:[-.38,0,0],x:[.9,-.3,.2]},win:{R:[-.7,.42,.5],W:[-.25,1.35,0],g:0,L:[1.1,.12,.58],eR:.6,eL:.6,c:[-.2,0,0],n:[-.14,0,0],x:[1,.6,-.1]}},
 moves:{
  /* 1: from the ground up, a spade with no spade on it */
  attack1:{k:[[.22,"O",{R:[-1.5,-.3,.56],W:[-2.55,-.42,0],g:1,gz:-.38,eR:.3,eL:.4,c:[.18,-.72,.06],h:[.1,-.36,0],n:[-.1,.78,0],p:[-.06,-.2,-.14],sq:-.05,x:[.2,0,-.3],...HEAVY_R}],[.36,"I",{R:[-.12,-.12,.65],W:[.02,-.06,0],c:[.22,.3,0],h:[.12,.26,0],n:[-.12,-.34,0],p:[.05,-.2,.24],sq:.02,x:[.45,.1,.1],fR:[-.2,0,-.36,.7,-.3],fL:[.23,0,.32,0,.1]}],[.47,"l",{W:[.16,.04,0],p:[.055,-.2,.25]}],[.7,"o",{R:[.3,.2,.56],W:[1.15,.62,0],c:[-.04,.74,-.06],n:[.05,-.6,0],p:[.06,-.08,.18],sq:0}],[1,"s",{R:[.3,.12,.54],W:[1.35,.5,0],c:[.02,.52,0],n:[0,-.38,0],p:[.03,-.09,.12],x:[.2,0,0]}]]},
  /* 2: and back down across, the whole back in it */
  attack2:{k:[[.22,"O",{R:[.35,.26,.54],W:[1.75,.78,0],g:1,gz:-.38,eR:.6,eL:.5,c:[-.14,.72,-.05],h:[-.04,.34,0],n:[.12,-.72,0],p:[.05,-.03,-.12],x:[.2,.1,-.3],...HEAVY_L}],[.36,"I",{R:[-.2,-.14,.65],W:[-.04,-.14,0],c:[.32,-.12,0],h:[.18,-.12,0],n:[-.22,.12,0],p:[-.03,-.24,.24],sq:-.04,x:[.45,-.1,.1],fR:[-.22,0,.36,0,-.1],fL:[.22,0,-.34,.6,.3]}],[.47,"l",{W:[-.18,-.17,0],p:[-.03,-.245,.25]}],[.7,"o",{R:[-1.05,-.34,.58],W:[-1.5,-.34,0],c:[.3,-.72,.05],n:[-.2,.66,0],sq:0}],[1,"s",{R:[-1.05,-.32,.54],W:[-1.75,-.36,0],c:[.18,-.45,0],n:[-.1,.4,0],p:[-.02,-.13,.12],x:[.2,0,0]}]]},
  /* 3 and all blows without a name: up, and down */
  attack3:{glow:.45,k:[[.16,"O",{R:[-.9,-.24,.48],W:[-1.4,.4,0],g:1,gz:-.36,c:[.26,-.2,0],h:[.2,0,0],n:[-.2,.1,0],p:[0,-.24,0],sq:-.07,...STEP_L}],[.36,"O",{R:[-.22,.52,.38],W:[.02,2.5,0],eR:.8,eL:.8,c:[-.5,0,0],h:[-.24,0,0],n:[.36,0,0],p:[0,.06,-.14],lift:.16,sq:.1,x:[1,.7,-.3],fR:[-.2,0,-.1,.9,-.4],fL:[.2,.12,.18,.3,.3]}],[.44,"I",{R:[-.1,-.22,.64],W:[0,-.4,0],eR:.3,eL:.4,c:[.6,0,0],h:[.4,0,0],n:[-.55,0,0],p:[0,-.34,.18],lift:0,sq:-.16,x:[.9,-.4,.3],...WIDE}],[.57,"l",{sq:-.12}],[.66,"b",{sq:.02,p:[0,-.3,.16]}],[1,"s",{R:[-.4,-.14,.52],W:[-.1,.1,0],c:[.14,-.1,0],h:[.08,0,0],n:[-.1,.1,0],p:[0,-.12,0],x:[.2,0,0]}]]},
  /* a slap from the left, a slap from the right */
  wings2:{legs:.5,k:[[.18,"O",{R:[-1.4,-.4,.5],W:[-2.6,-.35,0],g:0,L:[1.5,-.1,.5],eL:.5,c:[-.06,.62,0],h:[0,.25,0],n:[0,-.55,0],p:[0,-.08,-.06],x:[1,.35,-.45,-.2,.2],...STEP_L}],[.34,"I",{c:[.2,-.75,0],h:[.1,-.3,0],n:[-.1,.7,0],p:[0,-.14,.16],x:[1,-.05,-.2,1.65,-.2]}],[.44,"l",{}],[.55,"i",{c:[.2,.75,0],h:[.1,.3,0],n:[-.1,-.7,0],x:[1,-.05,-.2,-.2,1.65],p:[0,-.16,.2]}],[.66,"l",{}],REST]},
  /* both at once. The sound comes a moment later */
  applause:{legs:.8,glow:.6,k:[[.3,"O",{R:[-1.5,.08,.56],W:[-2.4,.2,0],g:0,L:[1.5,.1,.56],eR:.5,eL:.6,c:[-.36,0,0],h:[-.14,0,0],n:[.2,0,0],p:[0,.05,-.14],sq:.08,lift:.1,x:[1,.75,-.85,0,0],...STEP_L}],[.38,"s",{x:[1,.8,-.95,0,0]}],[.46,"I",{R:[-1.2,-.3,.5],W:[-2.2,-.1,0],L:[1.2,-.3,.5],c:[.42,0,0],h:[.24,0,0],n:[-.3,0,0],p:[0,-.24,.22],lift:0,sq:-.12,x:[1,.0,1.62,0,0],...FEET.brace}],[.6,"l",{sq:-.08}],[.7,"b",{sq:.02,x:[1,.0,1.5,0,0]}],REST]},
  /* holds the cudgel out and shakes the bell on it */
  bell:{legs:.4,k:[[.2,"O",{R:[-1.1,.2,.5],W:[-1.1,1.1,0],g:0,L:[1,-.35,.5],c:[-.1,-.4,0],n:[.05,.4,0],p:[0,-.04,-.08],x:[.3,.1,0],...STEP_L}],[.34,"I",{R:[-.1,.12,.66],W:[.04,.28,0],eR:.4,c:[.16,.28,0],h:[.08,.12,0],n:[-.12,-.28,0],p:[0,-.12,.16]}],[.75,"l",{}],REST],fn(P,k,t){if(k>.34&&k<.76){const s=sin(t*46)*(1-(k-.34)/.42);P[24]+=s*.14;P[16]+=s*.03}}},
  /* calls the Ministry: three times the foot of the cudgel on the ground */
  muster:{legs:1,glow:.8,at:.5,k:[[.1,"O",{R:[-.42,.2,.52],W:[-.1,1.5,0],g:1,gz:-.4,eR:.6,eL:.6,c:[-.18,0,0],n:[-.1,0,0],p:[0,.0,0],sq:.05,x:[.5,.3,-.2],...WIDE}],[.178,"i",{R:[-.42,-.3,.56],c:[.22,0,0],n:[-.2,0,0],p:[0,-.24,.04],sq:-.1,x:[.55,0,0]}],[.26,"O",{R:[-.42,.26,.52],c:[-.2,0,0],n:[-.14,0,0],p:[0,.0,0],sq:.06,x:[.75,.4,-.2]}],[.339,"i",{R:[-.42,-.3,.56],c:[.24,0,0],n:[-.2,0,0],p:[0,-.26,.04],sq:-.12,x:[.8,.05,0]}],[.42,"O",{R:[-.42,.34,.52],c:[-.26,0,0],n:[-.2,0,0],p:[0,.03,0],sq:.08,x:[1,.7,-.3]}],[.5,"I",{R:[-.42,-.32,.56],c:[.28,0,0],n:[-.22,0,0],p:[0,-.3,.05],sq:-.15,x:[1,.1,0]}],[.62,"l",{}],[.78,"s",{sq:0,p:[0,-.14,.02]}],REST]},
  /* goes up, and comes down with the weather */
  skyfall:{legs:1,glow:1,k:[[.12,"O",{R:[-.9,-.3,.48],W:[-1.3,.5,0],g:1,gz:-.36,c:[.36,0,0],h:[.3,0,0],n:[-.4,0,0],p:[0,-.34,0],sq:-.14,x:[1,.9,-.3],...FEET.squat}],[.36,"O",{lift:1.35,R:[-.2,.52,.4],W:[0,2.1,0],eR:.8,eL:.8,c:[-.46,0,0],h:[-.2,0,0],n:[.24,0,0],p:[0,.04,0],sq:.12,x:[1,-.3,.1],...FEET.hang}],[.52,"s",{lift:1.5,W:[0,2.4,0],c:[-.54,0,0],x:[1,.85,-.4]}],[.62,"i",{lift:0,R:[-.08,-.24,.66],W:[0,-.42,0],c:[.62,0,0],h:[.42,0,0],n:[-.5,0,0],p:[0,-.36,.16],sq:-.2,x:[1,.3,-.2],...FEET.brace}],[.76,"l",{sq:-.15}],[.86,"b",{sq:.02}],[1,"s",{R:[-.3,-.16,.56],W:[-.1,-.1,0],c:[.24,0,0],h:[.14,0,0],n:[-.2,0,0],p:[0,-.16,.08],x:[.5,.1,0]}]]},
  /* one apricot, two apricots, and then the wings again */
  feast:{legs:1,glow:.8,at:.6,k:[[.1,"O",{L:[1.1,.42,.58],eL:.6,R:[-1.1,-.3,.5],W:[-2.4,-.3,0],c:[-.14,.25,0],n:[-.16,.4,0],p:[0,-.04,0],...WIDE}],[.2,"i",{L:[.12,.14,.36],eL:.9,c:[.04,0,0],n:[.06,.05,0],x:[.5,.3,0]}],[.3,"O",{L:[1.0,.46,.58],c:[-.18,.25,0],n:[-.2,.4,0]}],[.4,"i",{L:[.12,.14,.36],c:[.1,0,0],n:[.1,0,0],p:[0,-.2,0],sq:-.08,x:[.3,-.2,.4]}],[.52,"O",{L:[1.35,.3,.62],R:[-1.35,.24,.6],W:[-1.5,.7,0],c:[-.4,0,0],n:[-.36,0,0],p:[0,.04,0],lift:.12,sq:.12,x:[1,1,-.4]}],[.6,"i",{L:[1.2,-.2,.6],R:[-1.2,-.2,.6],W:[-1.4,-.1,0],c:[.3,0,0],h:[.2,0,0],n:[-.4,0,0],p:[0,-.3,.04],lift:0,sq:-.15,x:[1,.1,0],...FEET.brace}],[.76,"l",{}],REST]},
  dash:{legs:1,out:.2,k:[[.2,"O",{R:[-1.35,-.34,.52],W:[-2.75,-.12,0],g:0,L:[.6,-.2,.52],eL:.4,c:[.2,.1,0],h:[.5,0,0],n:[-.52,0,0],p:[0,-.12,.06],lift:.26,sq:.05,x:[1,.7,-.5],fR:[-.13,.16,-.6,1.2,0],fL:[.13,.24,-.3,1,0]}],[.55,"I",{x:[1,-.55,-.7],lift:.3}],[1,"o",{lift:0,h:[.16,0,0],n:[-.1,0,0],c:[.14,0,0],p:[0,-.22,.02],sq:-.1,x:[.5,.1,-.2],fR:[-.2,0,-.26,.5,-.2],fL:[.19,0,.32,0,.15]}]]}
 },
 temper:{lean:1.08,twist:1,low:1,jump:1,sq:1.05,step:1.05,flip:0,hold:1.4},
 arms:{fl:{R:[-.8,.06,.58],W:[-.9,.9,0],g:1,gz:-.36,eR:.5,eL:.5,x:[1,.2,-.2]},
  ld:{R:[-.95,-.24,.5],W:[-1.5,.5,0],g:1,gz:-.36,eR:.4,eL:.4,x:[.5,.1,-.2]},hi:{R:[-.25,.52,.4],W:[0,2.35,0],g:1,gz:-.36,eR:.8,eL:.8,x:[1,.75,-.3]},lo:{R:[-.3,-.22,.65],W:[.05,-.28,0],g:1,gz:-.36,eR:.3,eL:.4,x:[.95,-.35,.25]},
  rt:{R:[-1.6,-.12,.56],W:[-2.8,-.08,0],g:1,gz:-.36,eR:.4,eL:.5,x:[.3,0,-.3]},mid:{R:[-.14,-.16,.66],W:[-.08,-.12,0],g:1,gz:-.36,eR:.4,eL:.5,x:[.6,.1,.1]},lf:{R:[.42,-.18,.58],W:[2.2,-.06,0],g:1,gz:-.36,eR:.4,eL:.4,x:[.8,.2,-.2]},
  sc:{R:[-1.3,-.4,.52],W:[-2.6,-.3,0],g:1,gz:-.34,eR:.2,eL:.3,x:[.3,-.2,.1]},ri:{R:[-.22,-.1,.65],W:[0,.12,0],g:1,gz:-.36,x:[.7,0,0]},sky:{R:[-.1,.5,.46],W:[.1,1.6,0],g:1,gz:-.36,eR:.6,eL:.6,x:[1,.8,-.2]},
  ck:{R:[-1.7,-.18,.48],W:[-.05,.03,0],g:1,gz:.48,eR:.6,eL:.3,x:[.3,0,-.3]},st:{R:[-.36,-.12,.66],W:[0,0,0],g:1,gz:.34,eR:.4,eL:.3,x:[.7,.1,-.5]},
  wd:{R:[-1.05,-.08,.62],W:[-1.45,.02,0],g:0,L:[1.35,.05,.62],eR:.5,eL:.6,x:[1,.12,0]},
  up1:{R:[-.7,.24,.5],W:[-.5,1.25,0],g:0,L:[.85,.3,.54],eR:.6,eL:.6,x:[.8,.5,-.2]},dn:{R:[-.95,-.16,.56],W:[-1.2,.3,0],g:0,L:[1.05,-.16,.58],eR:.5,eL:.6,x:[.8,-.2,0]},
  ga:{R:[-.75,-.2,.48],W:[-.7,1.2,0],g:0,L:[.08,-.08,.4],eR:.6,eL:.8,x:[.35,-.3,.9]},op:{R:[-1.4,.16,.62],W:[-1.6,.5,0],g:0,L:[1.4,.16,.62],eR:.5,eL:.5,x:[1,.55,-.4]},
  pw:{L:[1.5,-.18,.38],eL:.5,R:[-1.05,-.34,.52],W:[-2.4,-.3,0],g:0,x:[.3,0,-.3]},pc:{L:[.42,.0,.66],eL:.4,R:[-1.6,-.3,.52],W:[-2.8,-.2,0],g:0,x:[.6,.1,-.4]},
  dr:{R:[-1.2,-.3,.52],W:[-2.4,-.2,0],g:0,L:[.42,.02,.66],eL:.4,x:[.5,.1,.2]},dp:{R:[-1.3,-.36,.48],W:[-2.6,-.3,0],g:0,L:[1.1,-.22,.4],eL:.7,x:[.8,.2,-.5]}},
 sockets:{weapon:["W",[0,0,1.4]],hand:["V",[0,0,.06]]},
 after(rig,P,dt){
  const g=rig.wg,e=rig.ent,q=dt>0;const go=(k,v,up)=>{g[k]=q?damp(g[k],v,up,dt):g[k]};
  go("o",P[39],P[39]>g.o?26:13);go("r",P[40],22);go("f",P[41],24);go("l",P[42],26);go("q",P[43],26);
  /* folded wings lag behind the body when it turns or drops */
  const o=clamp(g.o,0,1),w=1-o,t=rig.t,sway=sin(t*1.7)*.025*w;
  for(const{s,r,e:el}of rig.extra.wings){const f=g.f+(s>0?g.l:g.q),nz=s*.07;
   r.rotation.set(.1*w,s*(lerp(.4,.32,o)-f*.95),s*(lerp(.2,.3,o)+g.r*.62+sway));
   el.rotation.set(0,s*(lerp(.12,.06,o)-f*.42),s*(lerp(-1.6,-.2,o)+g.r*.4*o+nz*w));
   const k=lerp(.86,1,o);el.scale.set(lerp(.94,1,o),k,1)}
 }
};
if(NB.models&&NB.models.heroIds&&!NB.models.heroIds.includes(ME))NB.models.heroIds.push(ME);
if(NB.kit.fx&&NB.kit.fx.CLS)NB.kit.fx.CLS[ME]="hollow";
}

/* ================= 6. portrait: a thin blue face in front of two wings that do not match ================= */
{const U=NB.kit.ui,{PT,SK,P2,circ,line,face,strands,mir,rot,ringP}=U;SK.storm=["#a9b4ea","#5a63a4","#23224f"];
const H=["#ffb06a","#d0482a","#5a140f"],BZ=["#f6dca0","#a97f45","#4a2f1a"],LT="#c9beff";
/* the portrait is painted in src/ui/3p-faces.js */}

/* ================= 7. blessings, lesson, weapon names and what he says on the road ================= */
{const R=()=>NB.kit.run,{O,ready,readyOn,blast,abId,foe,skillOf,HERO,WEAPON}=NB.kit.run,add=(m,k,v)=>{m[k]=(m[k]||0)+v};
HERO[ME]="Lei Zhenzi";WEAPON[ME]=["staff",["Thunder Cudgel","Bronze Grave Cudgel"]];if(NB.kit.run.NATURAL)NB.kit.run.NATURAL[ME]=["chill"];
O(ME,"stormseason","Storm Season","rune","gale",{a:[.4,.2]},"Your runes come back {a%} faster.",{mods(m,v){add(m,"dkRune",v.a)}});
O(ME,"wordgetsaround","Word Gets Around","skull","hollow",{a:[.6,.3]},"Your plague deals {a%} more damage and jumps to one more foe.",{mods(m,v){add(m,"dkSick",v.a);add(m,"dkHop",1)}});
O(ME,"fullrollcall","Full Roll Call","drum","hollow",{a:[200,100]},"You can have one more drum soldier.\nWhen a soldier leaves, he deals {a#} damage around him.",{mods(m){add(m,"dkMen",1)},dk:{soldier(e,v,b){blast(b,e.x,e.z,2.8,v.a,"hollow",{ring:true,knock:4})}}});
O(ME,"signedreceipt","A Signed Receipt","heart","ember",{a:[.3,.15],b:[.03,.015]},"\u0001 heals {a%} more and gives a shield of {b#}.".replace("\u0001",NB.classes[ME].abilities[4].name),{hp:"b",mods(m,v){add(m,"dkBack",v.a)},dk:{paid(e,v){C.shield(e.h,v.b)}}});
O(ME,"heavierthanitlooks","Heavier Than It Looks","hammer","steel",{a:[.25,.12]},"Down He Comes deals {a%} more damage.",{mods(m,v){add(m,"dkHard",v.a)}});
O(ME,"oneforeachrune","Small Change","bolt","gale",{a:[110,55]},"Whenever you spend runes, a bolt strikes the nearest foe for {a#}.",{dk:{rune(e,v,b){const t=C.nearest("hero",e.h.x,e.h.z,11);if(!t||!ready(b,.25))return;C.after(.1,()=>{if(!t.alive)return;strike(t.x,t.z,.75);blast(b,t.x,t.z,1.4,v.a,"gale")})}}});
O(ME,"ninetyninehats","Ninety-Nine Older Brothers","shield","hollow",{a:[.06,.015]},"Take {a%} less damage for each drum soldier with you.",{on:{preDamage(e,v){if(e.tgt!==NB.hero||!NB.hero.vars.men)return;let n=0;for(const m of NB.hero.vars.men)if(m.alive&&!m.gone)n++;if(n)e.amount*=1-Math.min(.5,v.a*n)}}});

const{REGION,MEET,REST,SHOP,HOME,WIN,FETCHED,BANTER,WHO,EVENTS}=NB.kit.run;
[ "h:I flew over it once. From up there it looked like a puddle. I would like to be up there now.",
  "h:Thunder is no use here. It doesn't even get to be rain. It dries on the way down.",
  "h:A father who isn't his father, sitting very straight. I know that chair. I had ninety-nine brothers in front of it.",
  "h:Somebody has left a king out in the wet. I was left out in the wet. It makes you strange, but it can be survived.",
  "h:Threads. If you had wings, you would feel about threads the way I do.",
  "h:One of them has bigger wings than mine. I'm not going to say anything about it. I just want it noted that I saw."
].forEach((t,i)=>{if(REGION[i])REGION[i][ME]=t});
[ ["f:Is that thunder? Make it stop. It turns the milk in my pond.","h:You keep milk in your pond?","f:Not any more!"],
  ["b:The wings are new. What did you eat?","h:Two apricots. Nobody had written on them.","b:Always ask what it is, boy. I tell mine that every week."],
  ["y:Whose son are you, storm bird?","h:Everybody's, a bit. I was found. He took me home and I was number one hundred.","y:And he learned your name?","h:He learned all of them."],
  ["k:We do not receive the weather in this hall.","h:You rain on time, they told me. I came to see who does it.","k:We have people for that."],
  ["c:Such an interesting colour. Does it hurt anywhere?","h:Only when somebody looks at it.","c:Oh dear. With how many eyes?"],
  ["r:Those are wings? I've seen better on a goose.","h:They don't match, either. I ate what there was.","r:I swallowed a city.","h:Yes. That's the difference between us."]
].forEach((l,i)=>{if(MEET[i])MEET[i][ME]=l});
REST[ME]=["h:I am eating nothing that I haven't been introduced to. What is it? Slowly, please. From the top.","h:My father carried nobody on his back until I carried him. He held on by my ears. He said it was a lovely view, and he had his eyes shut."];
SHOP[ME]=["w:No fruit today. I heard about you and fruit.","h:It was two apricots.","w:And look."];
HOME[ME]=["e:You came down the chimney.","h:You haven't got a chimney.","e:I have now. Sit. It lets the steam out."];
if(FETCHED)FETCHED[ME]=["y:He has a thousand pupils. He won't have noticed.","h:Mine had a hundred sons, and he counted us every night. Out loud. Come on, before yours gets to the end."];
WIN[ME]=["r:How did you catch me? Nobody catches me.","h:You looked back to see how far ahead you were. I only ever look for the people I'm supposed to carry. It's quicker."];
if(WHO&&!WHO.Z)WHO.Z=[HERO[ME],ME];
BANTER.push(["Z:What is this?","e:Soup.","Z:And what does it do?"],["W:They say you flew over five gates with an old man on your back.","Z:He was my father. He asked me to go round the clouds. He had a cold.","W:That's further.","Z:Yes."],["B:Two apricots, and you got wings? What did you wash them down with?","Z:I was seven.","B:I'm only asking. I've had nine peaches today, and nothing."],["T:You were found beside a grave, in the rain?","Z:They heard somebody complaining, and it wasn't the dead.","T:Then somebody was listening. That is most of it."]);
const say={goldpill:"h:I know about small round things that somebody left lying about. No, thank you.",well:"h:I could just fly him up. Why does nobody ever ask me first?",hotspring:"h:If I go in, there will be steam, and then somebody will scream. I know how it goes.",orderboard:"h:My brothers had a board like that. Ninety-nine names, and mine written up the side.",childintree:"h:Nobody has ever pretended to be lost at me before. I was the real thing.",cymbals:"h:It's very quiet. I miss me."};
for(const e of EVENTS||[])if(say[e.id])(e.own||(e.own={}))[ME]=say[e.id];
}
})();
