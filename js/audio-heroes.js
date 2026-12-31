/* The Eighty-First Trial: what every hero sounds like. Loaded after audio.js, rendered there (once per run, in the worker, only for the hero who plays).
   NB.voices(kit) returns {ROLE,HERO}. Everything is paint into a buffer b (one channel, seconds, amplitudes around 1, levelled afterwards), i is the number of the take.

   A hero is made of matter, and all his sounds are built from it:
     use            the recorded pieces he needs (audio-samples.js), decoded when he starts
     hit(b,{at,a,s,r},i)   his weapon strikes. s is the size of the blow, 0 a tick, 1 as big as he can. a strength, r pitch
     air(b,{at,a,s,dur},i) his weapon moves
     low(b,{at,a,s})       the floor under him
     ring(b,{at,a,n,d})    what keeps ringing: n in half tones over the key note
     tex(b,{at,a,dur},i)   what flies off and falls down
     mark(b,at,a,i)        his after-beat: the short figure that follows every heavy blow of his and tells with closed eyes whose blow it was
     tint(b)               the room his fire, water, paper ... pass through, so that a common element is his
     L H l h F C     light and heavy swing, light hit (takes 0-1 first blow of a string, 2-3 second, 4-5 third, 6-7 fourth), heavy hit, finisher, critical
     say(b,i,j)      his body: j 0 effort, 1 hurt, 2 nearly dead, 3 triumph. No words
     kit             d t k c B: five small strokes for the rhythm of a named move
     sig             ability id -> {p:[gesture, element, weight]}: his signature of a skill. The element alone is heard again in the fusion after it.
                     t: seconds from the button to the main blow in the game, the starts of all layers are stretched so that the weight falls on it; w: where the weight stands in the painting, if it is not its loudest moment; dur: length (1.3, an ultimate 3);
                     lead:1 when it begins with the blow itself (then it waits for the end of the swing)
     path            one colour for each path of his builds: (b,{at,n,a,last}). A changed skill plays a rhythm of its own with it
     role            shared names he does better than ROLE; want: shared names rendered in advance (the others follow when they are first asked for)
   ROLE: how any shared name is made from the matter of a hero. A new sfx("name") in a hero's file needs nothing here, a name without a ROLE stays common. */
"use strict";
NB.voices=function(kit){
const{min,max,sin,cos,exp,pow,floor,abs,PI,rr,note,T,N,W,M,P,K,creak,gong,hiss,pluck,blow,thump,click,links,shards,bubbles,hpf,lpf,peak,drive,body,knocks,thud,crackle,throat,filt,STONE,GONG,PLATE,GLASS,WOOD,SKIN,COIN,CLAY,FEATHER,SFX}=kit;
/* ---- tools ---- */
const each=(l,f)=>l.forEach(f),scale=(b,k)=>{for(let i=0;i<b.length;i++)b[i]*=k},level=(b,a=1)=>scale(b,a/peak(b));
/* a layer painted apart: levelled to a, coloured by f, then mixed in */
const lay=(b,a,paint,f)=>{const c=new Float32Array(b.length);paint(c);f&&f(c);const k=a/peak(c);for(let i=0;i<b.length;i++)b[i]+=c[i]*k};
/* breath through a mouth without a voice: two moving formants */
const breath=(b,{at=0,dur=.3,v=[500,700,1500,1700],amp=1,a=.3,q=5})=>{const i0=kit.i0(at),n=min(b.length-i0,floor(dur*44100)),F=[filt("bp",q),filt("bp",q*1.2),filt("bp",3)];F[2].set(5200);
  for(let i=0;i<n;i++){const u=i/n;if(!(i&31)){F[0].set(v[0]+(v[1]-v[0])*u);F[1].set(v[2]+(v[3]-v[2])*u)}const x=rr(-1,1),e=u<a?u/a:pow(1-(u-a)/(1-a),1.6);b[i0+i]+=(F[0].run(x)*.55+F[1].run(x)*.4+F[2].run(x)*.12)*e*amp}};
/* a small animal or a child calls: a short glide through one bright mouth */
const chirp=(b,at,f,g,dur,amp,v=[1100,1500,2600,3000],o={})=>throat(b,f,g,dur,v,amp,Object.assign({at,am:.3,ar:55,air:.2},o));
/* flames: a body of air, licking, sparks */
const flame=(b,{at=0,a=1,dur=.3,f=300,g=1500,sparks=1})=>{N(b,f,{g,k:.05,at,type:"lp",a:.015,h:dur*.3,d:dur*.4,amp:a});N(b,f*1.6,{at,a:.02,h:dur*.4,d:dur*.35,amp:a*.6,q:.9,am:.7,ar:19});N(b,2500,{at,dust:150,a:.01,h:dur*.5,d:dur*.5,amp:a*.6*sparks,q:1.5})};
/* a wave: body, crest, drops */
const wave=(b,{at=0,a=1,dur=.4,f=2600,g=420,drops=8})=>{N(b,f,{g,k:dur*.3,at,type:"lp",a:.01,h:dur*.2,d:dur*.4,amp:a});W(b,{at,dur:dur*1.2,f:[300,900,300],pk:.3,q:.8,amp:a*.6});N(b,5000,{at:at+dur*.1,type:"hp",a:.03,d:dur*.25,amp:a*.16});bubbles(b,drops,dur,a*.35,at+dur*.2,340,900)};
/* frost runs up and locks */
const ice=(b,{at=0,a=1,dur=.3,n=12,lock=true})=>{for(let k=0;k<n;k++){const t=at+dur*pow(k/n,.7);N(b,rr(2800,6200),{at:t,d:rr(.003,.01),amp:a*rr(.3,.9),q:1.6});M(b,rr(1600,2900),GLASS,{at:t,d:rr(.01,.03),amp:a*rr(.08,.22)})}if(lock){M(b,1390,GLASS,{at:at+dur,d:.2,amp:a*.5});M(b,2085,GLASS,{at:at+dur+.004,d:.16,amp:a*.3});click(b,a*.6,at+dur)}};
/* bark, hide or cloth tears: small uneven grains. Never noise that is switched on and off at an even beat, that is the sound of a wire under current */
const tear=(b,f,{at=0,g=f,dur=.04,amp=1,q=1.2})=>{let t=0;while(t<dur){const u=t/dur;N(b,f+(g-f)*u,{at:at+t,a:.0008,d:rr(.0016,.0034),amp:amp*rr(.55,1)*(1-.3*u),q});t+=rr(.0025,.0095)}};
const paper=(b,{at=0,a=1,n=4,gap=.04,f=3600})=>{for(let k=0;k<n;k++)W(b,{at:at+k*gap+rr(0,gap*.3),dur:rr(.05,.09),f:[f*.5,f*rr(.8,1.3),f*.55],pk:.3,q:.9,amp:a*rr(.5,1)})};

/* ===================================================== any shared name, made from a hero ===================================================== */
/* a common element: painted as before, sent through the hero's room, his own matter on top */
const el=(n,k,acc)=>(b,i,H)=>{SFX[n].f(b,i%SFX[n].n);H.tint(b);level(b,k);acc&&acc(b,i,H)};
const block=(b,i,H)=>{H.hit(b,{s:.5},i);H.low(b,{a:.6,s:.3});H.ring(b,{n:-5,a:.4,d:.2})};
/* the call at the head of an ultimate: steps from the hero's own ring, seconds between them */
const CALL={monk:[[-12,-5,0,7],.05],rogue:[[12,7,0],.045],mage:[[7,4,0,-5,-12],.13],warrior:[[-12,-12,-5],.11],paladin:[[-12,0,7,12],.09],priest:[[0,4,7],.16],hunter:[[-5,2,7],.03],warlock:[[-12,-6,-1],.15],deathknight:[[-17,-12],.24],
 demonhunter:[[-7,0,5,10,12],.035],druid:[[-12,-7,-3],.1],shaman:[[0,-2,-7,-12],.08],evoker:[[-5,0,4,9],.06]};
const ROLE={
  swing:(b,i,H)=>H.air(b,{dur:rr(.2,.25),s:.25},i),swingHeavy:(b,i,H)=>H.air(b,{dur:.44,s:.75},i),whip:(b,i,H)=>H.air(b,{dur:.15,s:.1},i),heave:(b,i,H)=>H.air(b,{dur:.58,s:1},i),
  dash:(b,i,H)=>H.air(b,{dur:.26,s:.35},i),dodge:(b,i,H)=>{H.air(b,{dur:.2,s:.2},i);H.ring(b,{at:.03,a:.3,n:19,d:.12});H.ring(b,{at:.07,a:.25,n:26,d:.12})},
  leap:(b,i,H)=>{H.air(b,{dur:.4,s:.5},i);H.low(b,{a:.5,s:.2})},land:(b,i,H)=>{H.low(b,{s:.35});H.tex(b,{at:.02,a:.35,dur:.12},i)},
  gust:(b,i,H)=>{H.air(b,{dur:.9,s:1},i);H.tex(b,{at:.15,a:.3,dur:.5},i);H.mark(b,.26,.4,i)},fan:(b,i,H)=>H.air(b,{dur:.42,s:.6},i),
  fanBig:(b,i,H)=>{H.air(b,{dur:1.15,s:1},i);H.low(b,{a:.6,s:.7});H.tex(b,{at:.2,a:.3,dur:.6},i)},
  somersault:(b,i,H)=>{for(let k=0;k<3;k++)H.air(b,{at:k*.12,dur:.2,s:.3+.1*k,a:.7+.15*k},i+k)},throw:(b,i,H)=>{H.air(b,{dur:.16,s:.2},i);H.hit(b,{a:.3,s:.05},i)},
  hitSteel:(b,i,H)=>H.hit(b,{s:.25},i),hitHeavy:(b,i,H)=>{H.hit(b,{s:.65},i);H.low(b,{a:.8,s:.5});H.mark(b,.06,.5,i)},foeHit:(b,i,H)=>H.hit(b,{s:.08},i),
  stab:(b,i,H)=>{H.air(b,{dur:.07,s:.1,a:.5},i);H.hit(b,{at:.022,s:.18},i);thump(b,150,.4,.03,.022)},snap:(b,i,H)=>{H.hit(b,{s:.02,r:1.1},i);click(b,1)},
  pop:(b,i,H)=>{T(b,300,{g:720,k:.02,d:.03,amp:.8});H.hit(b,{s:.05,a:.5},i)},shard:(b,i,H)=>{H.hit(b,{s:.1},i);H.tex(b,{at:.02,a:.5,dur:.15},i)},
  cloth:(b,i,H)=>{W(b,{dur:.2,f:[700,2000,900],q:.8});H.tex(b,{a:.2,dur:.12},i)},
  procArm:(b,i,H)=>{H.air(b,{dur:.18,s:.1,a:.7},i);H.ring(b,{at:.05,a:.5,n:[7,12][i&1],d:.2})},
  slam:(b,i,H)=>{H.low(b,{s:.85});H.hit(b,{a:.8,s:.85},i);H.tex(b,{at:.05,a:.35,dur:.3},i);H.mark(b,.07,.75,i);drive(b,1.4)},
  bossSlam:(b,i,H)=>{H.low(b,{s:1,a:1.2});H.hit(b,{a:.8,s:1},i);H.low(b,{at:.11,a:.7,s:.9});H.tex(b,{at:.08,a:.5,dur:.7},i);H.ring(b,{at:.01,a:.3,n:-19,d:.5});H.mark(b,.16,.8,i);H.mark(b,.45,.45,i+1);drive(b,1.6)},
  stamp:(b,i,H)=>{H.low(b,{a:.9,s:.55});H.hit(b,{a:.8,s:.45},i);H.mark(b,.06,.55,i)},palm:(b,i,H)=>{H.low(b,{s:.4});H.hit(b,{a:.6,s:.3},i)},
  clap:(b,i,H)=>{H.hit(b,{s:.15,a:.7},i);H.hit(b,{at:.012,s:.25},i);H.low(b,{a:.4,s:.2})},
  belly:(b,i,H)=>{T(b,150,{g:62,k:.05,d:.12,vib:.12,vr:13});H.low(b,{a:.7,s:.4});H.hit(b,{a:.3,s:.3},i)},
  staff:(b,i,H)=>{H.air(b,{dur:.2,s:.3,a:.7},i);H.hit(b,{at:.03,s:.3},i)},
  staffGrow:(b,i,H)=>{T(b,90,{g:260,k:.2,a:.05,h:.16,d:.05,amp:.4,fm:1,fr:2.76,fd:.4});H.air(b,{dur:.42,s:.7,a:.8},i);H.hit(b,{at:.32,s:.8},i);H.low(b,{at:.32,a:.8,s:.6})},
  rake:(b,i,H)=>{for(let k=0;k<6;k++)H.hit(b,{at:.01+k*.022,s:.05+.03*k,a:.5+.08*k,r:1.1-.05*k},i);H.low(b,{at:.05,a:.4,s:.3})},
  bone:(b,i,H)=>{H.hit(b,{s:.15,r:1.15},i);H.hit(b,{at:rr(.03,.05),s:.05,a:.7,r:1.3},i)},woodfish:(b,i,H)=>{H.ring(b,{n:[0,2,-3][i%3],a:.5,d:.08});H.hit(b,{s:.15,a:.8},i)},
  beads:(b,i,H)=>{for(let k=0;k<6;k++)H.hit(b,{at:k*.036+rr(0,.012),s:.02,a:rr(.5,1),r:rr(1,1.4)},i)},
  ringstaff:(b,i,H)=>{H.hit(b,{s:.25,a:.7},i);H.ring(b,{n:12,a:.5,d:.14});H.tex(b,{at:.02,a:.4,dur:.2},i)},shieldBlock:block,block,
  tock:(b,i,H)=>{H.hit(b,{s:.3},i);H.ring(b,{n:12,a:.4,d:.12});H.air(b,{at:.03,dur:.2,s:.2,a:.25},i)},trap:(b,i,H)=>{H.hit(b,{s:.2},i);H.hit(b,{at:.045,s:.35,r:1.1},i);H.low(b,{at:.045,a:.4,s:.2})},
  clone:(b,i,H)=>{for(let k=0;k<3;k++){T(b,280+90*k,{at:k*.06,g:760+160*k,k:.03,d:.03,amp:.5});H.hit(b,{at:k*.06,s:.05,a:.6,r:1+.12*k},i)}H.air(b,{dur:.26,s:.3,a:.4},i)},
  gong:(b,i,H)=>{H.ring(b,{n:-12,d:1.1});H.low(b,{a:.7,s:.8});H.hit(b,{a:.35,s:.5},i);H.mark(b,.12,.6,i)},bell:(b,i,H)=>{H.ring(b,{n:-5,d:.9});H.hit(b,{a:.3,s:.3},i)},bellSmall:(b,i,H)=>{H.ring(b,{n:12,d:.3});H.hit(b,{a:.25,s:.1},i)},
  moon:(b,i,H)=>{each([0,7,14],(n,k)=>H.ring(b,{at:k*.06,n:n+(i?-5:0),a:.6,d:.5}));H.air(b,{dur:.7,s:.4,a:.25},i)},
  lotus:(b,i,H)=>{each([0,4,7,12,16],(n,k)=>H.ring(b,{at:k*.055,n,a:.5,d:.4}));H.air(b,{at:.1,dur:.6,s:.4,a:.2},i)},
  sutra:(b,i,H)=>{H.ring(b,{n:-12,d:.8,a:.8});H.ring(b,{at:.12,n:[-5,-3,0][i%3],d:.7,a:.6});H.hit(b,{a:.25,s:.1},i)},
  curtain:(b,i,H)=>{H.air(b,{dur:.6,s:.7},i);H.ring(b,{at:.12,n:0,a:.4,d:.35});H.ring(b,{at:.2,n:7,a:.35,d:.35});H.tex(b,{at:.06,a:.3,dur:.35},i)},
  procArm:(b,i,H)=>{each([0,4,7,9,12,16],(n,k)=>H.ring(b,{at:k*.034,n,a:.35+.08*k,d:.25}));H.low(b,{at:.215,s:.6});H.hit(b,{at:.215,s:.5,a:.7},i)},
  procHit:(b,i,H)=>{H.low(b,{s:.95});H.hit(b,{s:.9},i);each([0,7,12],n=>H.ring(b,{n,a:.35,d:.5}));H.tex(b,{at:.05,a:.35,dur:.3},i);H.mark(b,.09,.6,i);drive(b,1.3)},
  artDrum:(b,i,H)=>{each([[0,.55],[.075,.7],[.15,1]],([t,a])=>{H.low(b,{at:t,a,s:.6});H.hit(b,{at:t,a:a*.5,s:.2},i)});H.air(b,{at:.1,dur:.55,s:.7,a:.35},i);drive(b,1.2)},
  warDrum:(b,i,H)=>{H.low(b,{s:.95,a:1.2});H.hit(b,{a:.3,s:.4},i);H.low(b,{at:.1,a:.3,s:.7});H.mark(b,.2,.4,i)},drum:(b,i,H)=>{H.low(b,{s:.8});H.hit(b,{a:.35,s:.25},i)},wave:(b,i,H)=>{H.low(b,{s:.7});H.low(b,{at:.21,s:.85});H.hit(b,{at:.21,a:.4,s:.4},i);H.mark(b,.28,.6,i)},
  ult:(b,i,H)=>{H.low(b,{s:1,a:1.2});H.hit(b,{s:1,a:.9},i);H.low(b,{at:.14,a:.6,s:1});const[l,q]=CALL[H.cls]||CALL.monk;each(l,(n,k)=>H.ring(b,{at:.03+k*q,n,a:.45,d:1}));H.air(b,{at:.05,dur:1.2,s:1,a:.5},i);H.tex(b,{at:.15,a:.45,dur:1},i);H.mark(b,.22,.8,i);H.mark(b,.55,.6,i+1);drive(b,1.6)},
  execute:(b,i,H)=>{H.low(b,{s:.9,a:1.1});H.hit(b,{s:.9,r:.9},i);click(b,1);drive(b,1.6)},
  chain:el("chain",.8,(b,i,H)=>H.hit(b,{a:.5,s:.2},i)),chainGhost:el("chainGhost",.8,(b,i,H)=>H.ring(b,{n:-5,a:.4,d:.4})),root:el("root",.9,(b,i,H)=>H.low(b,{at:.03,a:.6,s:.4})),
  rope:el("rope",.8,(b,i,H)=>{H.air(b,{dur:.2,s:.2,a:.5},i);H.hit(b,{at:.22,a:.6,s:.1},i)}),doors:el("doors",.8,(b,i,H)=>{H.hit(b,{at:.68,a:.6,s:.8},i);H.low(b,{at:.68,a:.8,s:.9})}),
  coin:el("coin",.8,(b,i,H)=>H.ring(b,{at:.05,n:24,a:.3,d:.12})),munch:el("munch",1,(b,i,H)=>{H.hit(b,{a:.4,s:.05},i);H.mark(b,.12,.4,i)}),
  paper:el("paper",1,(b,i,H)=>{H.hit(b,{a:.5,s:.05},i);H.air(b,{dur:.16,s:.1,a:.3},i);H.mark(b,.08,.35,i)}),page:el("page",1,(b,i,H)=>H.hit(b,{at:.13,a:.35,s:.05},i)),leaf:el("leaf",1,(b,i,H)=>{H.air(b,{dur:.22,s:.2,a:.5},i);H.mark(b,.09,.3,i)}),brush:el("brush",1,(b,i,H)=>H.hit(b,{a:.25,s:.05},i)),
  water:el("water",1,(b,i,H)=>{H.hit(b,{a:.4,s:.3},i);H.mark(b,0.12,.6,i)}),splash:el("splash",1,(b,i,H)=>{H.hit(b,{a:.4,s:.15},i);H.mark(b,.06,.55,i)}),rain:el("rain",1,(b,i,H)=>H.tex(b,{at:.1,a:.25,dur:.9},i)),
  fire:el("fire",1,(b,i,H)=>{H.hit(b,{a:.4,s:.3},i);H.mark(b,0.1,.6,i)}),ignite:el("ignite",1,(b,i,H)=>H.hit(b,{a:.35,s:.1},i)),flare:el("flare",1,(b,i,H)=>{H.hit(b,{a:.45,s:.5},i);H.low(b,{a:.5,s:.6})}),lantern:el("lantern",1,(b,i,H)=>H.ring(b,{n:12,a:.3,d:.2})),
  frost:el("frost",1,(b,i,H)=>H.hit(b,{a:.3,s:.15},i)),freeze:el("freeze",1,(b,i,H)=>H.hit(b,{a:.35,s:.3},i)),freezeOver:el("freezeOver",1,(b,i,H)=>{H.hit(b,{at:.75,a:.5,s:.3},i);H.ring(b,{at:.75,n:7,a:.3,d:.3})}),
  glassShot:el("glassShot",.9,(b,i,H)=>H.hit(b,{a:.4,s:.1},i)),glassBreak:el("glassBreak",.9,(b,i,H)=>H.hit(b,{a:.6,s:.35},i)),venom:el("venom",1,(b,i,H)=>H.hit(b,{a:.3,s:.05},i)),
  heal:el("heal",.9,(b,i,H)=>each([0,4,7],(n,k)=>H.ring(b,{at:.04+.07*k,n:n+(i?5:0),a:.4,d:.35}))),drain:el("drain",.9,(b,i,H)=>H.ring(b,{at:.3,n:-5,a:.35,d:.3})),stealth:el("stealth",1,(b,i,H)=>H.tex(b,{at:.1,a:.25,dur:.3},i)),hollow:el("hollow",1,(b,i,H)=>H.hit(b,{a:.35,s:.3},i)),moth:el("moth",1,(b,i,H)=>H.tex(b,{a:.25,dur:.2},i)),
  beam:el("beam",.9,(b,i,H)=>{H.hit(b,{a:.5,s:.4},i);H.ring(b,{n:0,a:.35,d:.35})}),eye:el("eye",.9,(b,i,H)=>H.ring(b,{at:.12,n:12,a:.5,d:.3})),
  ledger:el("ledger",1,(b,i,H)=>H.hit(b,{at:.34,a:.6,s:.2},i)),creditor:el("creditor",.9,(b,i,H)=>H.hit(b,{at:.09,a:.4,s:.1},i)),
  growl:(b,i,H)=>{lay(b,1,c=>SFX.growl.f(c,i%3),c=>H.tint(c));H.say(b,i,0)},bite:el("bite",1,(b,i,H)=>H.hit(b,{at:.036,a:.5,s:.1},i)),hound:el("hound",1),
  bossRoar:(b,i,H)=>{lay(b,.8,c=>SFX.bossRoar.f(c,0),c=>H.tint(c));lay(b,.9,c=>H.say(c,i%2,3));H.low(b,{a:.6,s:1})},bullCharge:el("bullCharge",1,(b,i,H)=>H.air(b,{at:.2,dur:1,s:.8,a:.4},i)),sackWind:el("sackWind",1),
  bow:el("bow",.9,(b,i,H)=>H.air(b,{dur:.16,s:.1,a:.35},i)),bowHeavy:el("bowHeavy",.9,(b,i,H)=>{H.hit(b,{a:.4,s:.4},i);H.low(b,{a:.5,s:.4})}),arrowHit:el("arrowHit",.8,(b,i,H)=>H.hit(b,{a:.6,s:.15},i)),
  summon:el("summon",.8,(b,i,H)=>{H.hit(b,{at:.36,a:.6,s:.4},i);H.ring(b,{at:.36,n:0,a:.4,d:.3})}),ward:el("ward",.7,(b,i,H)=>H.ring(b,{n:0,a:.5,d:.4})),
  whistle:(b,i,H)=>{T(b,1350,{g:1900,k:.05,a:.01,h:.12,d:.03,amp:.6,vib:.02,vr:28});N(b,1900,{a:.01,h:.12,d:.03,amp:.15,q:3});H.air(b,{at:.1,dur:.2,s:.1,a:.2},i)},
  ctlHold:el("ctlHold",.9,(b,i,H)=>{H.air(b,{dur:.12,s:.2,a:.5},i);H.hit(b,{at:.11,a:.6,s:.25},i)}),ctlSleep:el("ctlSleep",.9,(b,i,H)=>H.ring(b,{at:.6,n:-5,a:.4,d:.6})),ctlFear:el("ctlFear",.9,(b,i,H)=>H.hit(b,{a:.5,s:.5},i)),
  ctlCharm:el("ctlCharm",.9,(b,i,H)=>H.ring(b,{at:.5,n:12,a:.4,d:.5})),ctlFreeze:el("ctlFreeze",.9,(b,i,H)=>H.hit(b,{at:.2,a:.5,s:.3},i)),
  selfGuard:el("selfGuard",.8,(b,i,H)=>{H.low(b,{at:.09,a:.7,s:.6});H.hit(b,{at:.09,a:.5,s:.5},i)}),selfRush:el("selfRush",.8,(b,i,H)=>{H.air(b,{at:.1,dur:.5,s:.5,a:.5},i);H.hit(b,{at:.34,a:.5,s:.2},i)}),
  foeWeak:el("foeWeak",.9,(b,i,H)=>H.hit(b,{a:.5,s:.4,r:.8},i)),foeSlow:el("foeSlow",.9,(b,i,H)=>H.hit(b,{a:.4,s:.2,r:.8},i)),interrupt:el("interrupt",.9,(b,i,H)=>H.hit(b,{a:.6,s:.5},i))
};
const HERO={},full=[0,.12,.26,.42];   /* how full the first, second, third and fourth light blow of a string is */

/* ===================================================== Sun Wukong ===================================================== */
/* the iron staff with gold hoops: a whirl that beats like a wheel, an iron pole that rings for a long time and bends. The monkey is never far away */
const mo=HERO.monk={use:"brakeS brakeT anvil3 agoH flexS wb1 clave2 bd2 tomL triM gong1 cowM slap1",
  tint(b){body(b,[[445,5,.9],[890,6,.5]]);hpf(b,70)},
  hit(b,{at=0,a=1,s=.5,r=1}){P(b,"brakeT",{at,r:(1.12-.7*s)*r,amp:a,d:.05+.24*s});P(b,"wb1",{at,r:(1.05-.5*s)*r,amp:a*.75});M(b,(700-420*s)*r,[[1,1,1],[2.76,.6,.6],[5.4,.3,.3]],{at,d:.05+.2*s,amp:.3*a,jit:.006});
    if(s>.55)T(b,130*r,{at:at+.012,g:310*r,k:.06,d:.06+.1*s,amp:.34*a*s,fm:1.4,fr:2.76,fd:.12})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){const wr=[17,21,14,24][i&3]*(1-.45*s);W(b,{at,dur,f:[420-240*s,1500-700*s,560-280*s],q:1.2-.3*s,pk:s>.6?.72:.45,wob:.42,wr,amp:a});T(b,170-60*s,{at,g:250-60*s,k:dur*.5,a:dur*.4,h:dur*.25,d:dur*.09,am:.95,ar:wr,fm:.5,fr:2.76,fd:1,amp:a*.35})},
  low(b,{at=0,a=1,s=.5}){P(b,"bd2",{at,r:1.35-.55*s,amp:a});thump(b,100-52*s,a*.7,.05+.13*s,at)},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"agoH",{at,r:f/696,amp:a,d:d*1.2});M(b,f*1.003,[[1,1,1],[2.76,.35,.5],[5.4,.14,.3]],{at,d,amp:a*.45,beat:.006})},
  tex(b,{at=0,a=1,dur=.2}){const n=3+floor(dur*9);for(let k=0;k<n;k++)P(b,k&1?"triM":"agoH",{at:at+dur*pow(k/n,1.2)+rr(0,.02),r:k&1?rr(.55,.7):rr(1.7,2.5),amp:a*rr(.25,.6)*(1-.5*k/n),d:.035});crackle(b,a*.6,dur*.5,at,1700,260)},
  mark(b,at,a,i=0){const g=[.075,.09,.065][i%3];let t=at;for(let k=0;k<4;k++){mo.hit(b,{at:t,s:.06,a:a*(.8-.14*k),r:1.05+.05*k});t+=g*pow(.68,k)}mo.ring(b,{at,n:-5,a:a*.4,d:.2})},
  L(b,i){mo.air(b,{dur:.24,s:[.1,.2,.05,.25,.15][i]},i);if(i===2||i===4)P(b,"triM",{at:.05,r:.62,amp:.12,d:.03})},
  H(b,i){mo.air(b,{dur:.6,s:.8+.05*i},i);T(b,[104,140,90,120][i],{g:[270,240,310,220][i],k:.3,a:.3,h:.12,d:.04,amp:.34,fm:1.1,fr:2.76,fd:.6});P(b,"flexS",{at:.2,r:.26,a:.2,amp:.12,lp:1500})},
  l(b,i){const n=i>>1,s=full[n]+.06,r=[1,1.12,1.06,.94,1.18,1.02,1.26,1.1][i];mo.hit(b,{s,r},i);P(b,"clave2",{r:.42*r,amp:.5});if(i&1)mo.hit(b,{at:[.03,.026,.05,.034][n],s:.04,a:.5,r:r*1.2},i);if(n>1)mo.ring(b,{n:[0,0,12,16][n],a:.28,d:.1});thump(b,175-25*n,.4+.12*n,.02+.008*n)},
  h(b,i){mo.hit(b,{s:[.62,.72,.8,.66,.76][i],r:[1,1.1,.9,1.2,.96][i]},i);P(b,"brakeS",{r:[.5,.44,.4,.56,.47][i],amp:.7,d:.3});thud(b,[64,72,58,80,68][i],.7,.11);if(i===3)mo.hit(b,{at:.08,s:.2,a:.6,r:1.3},i);if(i===4)mo.tex(b,{at:.05,a:.5,dur:.16},i)},
  F(b,i){mo.hit(b,{s:1,r:[1,.9,1.12,1][i]},i);P(b,"brakeS",{r:[.36,.32,.42,.36][i],amp:1,d:.7});P(b,"anvil3",{r:.42,amp:.5,lp:3000});thud(b,50,.7,.2);mo.ring(b,{n:[-5,-7,-3,-12][i],a:.5,d:.45});
    if(i===0)for(let k=0;k<5;k++)chirp(b,.3+k*.065,rr(480,620),rr(640,760),.045,.55);if(i===1)mo.air(b,{at:.1,dur:.7,s:.3,a:.45},2);if(i===2)T(b,240,{at:.08,g:560,k:.12,a:.02,d:.16,amp:.3,fm:1.2,fr:2.76,vib:.05,vr:14});
    if(i===3)for(let k=0;k<6;k++)mo.hit(b,{at:.24+.3*(1-pow(.7,k)),s:.1,a:.5-.06*k,r:1.2+.05*k},i);drive(b,1.25)},
  C(b,i){P(b,"anvil3",{r:[.62,.7,.55,.66][i],amp:1});P(b,"brakeS",{r:[.7,.8,.62,.74][i],amp:.9,d:.25});click(b,.8);mo.ring(b,{n:[7,12,4,9][i],a:.6,d:.25});if(i&1)mo.hit(b,{at:.045,s:.3,a:.7,r:1.15},i)},
  say(b,i,j){if(j===0){const f=[430,500,380,560][i%4];if(i&1)chirp(b,0,f*1.3,f*1.7,.04,.5);chirp(b,(i&1)*.06,f,f*.68,.13,1,[950,720,1900,1500],{air:.4,ar:47})}
    if(j===1){chirp(b,0,[620,700,540,660][i%4],[400,430,380,360][i%4],.2,1,[1200,700,2500,1700],{am:.55,ar:39,air:.4});if(i>1)chirp(b,.24,520,430,.07,.5)}
    if(j===2)each([0,.34,.7],(t,k)=>{chirp(b,t,330-20*k,270-20*k,.16,.6-.1*k,[700,500,1500,1200],{air:.9,am:.2});breath(b,{at:t+.16,dur:.16,amp:.5,v:[900,600,1900,1500]})});
    if(j===3){for(let k=0;k<7;k++)chirp(b,k*.075,380+42*k,520+50*k,.055,.5+.05*k);throat(b,430,[760,690][i%2],.62,[520,1050,1100,2300],1.2,{at:.58,am:.25,ar:27,air:.25});throat(b,215,[380,345][i%2],.62,[520,900,1100,1900],.7,{at:.58,am:.3,ar:27,air:.2})}},
  kit:{d(b,i){mo.hit(b,{s:.05,r:i?1.15:1})},t(b,i){mo.hit(b,{s:.3,r:i?.92:1})},k(b,i){P(b,"clave2",{r:i?.7:.62});P(b,"anvil3",{r:.9,amp:.3,d:.02})},c(b,i){mo.ring(b,{n:i?7:12,d:.3})},B(b){mo.low(b,{s:.8});mo.hit(b,{s:.9,a:.6})}},
  /* the long staff bends and knocks; the tribe pops up and chatters; the wine gulps and rings in the jar */
  path:[(b,{at,n,a})=>{T(b,note(n)*.5,{at,g:note(n)*1.02,k:.03,d:.12,amp:.5*a,fm:1.3,fr:2.76,fd:.1});P(b,"brakeT",{at:at+.01,r:note(n)/676*.8,amp:.8*a,d:.14})},
    (b,{at,n,a,last})=>{T(b,260+n*14,{at,g:760+n*28,k:.03,d:.03,amp:.6*a});chirp(b,at+.012,380+n*18,(last?700:520)+n*14,last?.12:.05,.8*a)},
    (b,{at,n,a,last})=>{T(b,170+n*6,{at,g:480+n*16,k:.03,a:.004,d:.04,amp:.8*a});M(b,note(n+7),GLASS,{at,d:.09,amp:.4*a});if(last)bubbles(b,6,.3,.4,at+.03,280,700)}],
  sig:{
    /* one stamp, the iron shoots up like a question, and somebody flies */
    mo_up:{t:.12,p:[(b,i)=>{T(b,[92,104][i&1],{at:.02,g:520,k:.16,a:.02,h:.1,d:.06,amp:.7,fm:1.5,fr:2.76,fd:.5});mo.air(b,{dur:.24,s:.3,a:.7},i)},(b,i)=>{mo.hit(b,{at:.12,s:.75,r:i?1.05:.95},i);mo.low(b,{at:.12,s:.6});each([0,7,12],(n,k)=>mo.ring(b,{at:.16+k*.05,n:n+(i?-5:0),a:.5-.08*k,d:.22}))},(b,i)=>chirp(b,.3,[520,600][i&1],[820,900][i&1],.09,.5)]},
    /* longer, longer, longer: the same iron, one step higher each time */
    mo_pokes:{p:[(b,i)=>{for(let k=0;k<3;k++)T(b,150+40*k,{at:.02+k*.06,g:300+90*k,k:.04,d:.05,amp:.35,fm:1.4,fr:2.76,fd:.2});mo.kit.k(b,i)},(b,i)=>chirp(b,.1,420,[640,560][i&1],.08,.5)]},
    /* the wheel of iron: four turns, each a little louder */
    mo_heads:{p:[(b,i)=>{for(let k=0;k<4;k++)mo.air(b,{at:.02+k*.24,dur:.26,s:.55+.1*k,a:.5+.14*k},i+k)},b=>T(b,70,{g:120,k:.6,a:.12,h:.6,d:.12,amp:.4,am:.9,ar:8,fm:1.2,fr:2.76,fd:1}),(b,i)=>{for(let k=0;k<4;k++)chirp(b,.08+k*.11,430+50*k,520+60*k,.05,.3)}],dur:1.2},
    /* the staff grows until the sky bends, the pillar of the sea lands and the sea answers */
    mo_pillar:{ult:1,t:.9,p:[b=>{T(b,55,{g:330,k:.4,a:.1,h:.42,d:.05,amp:.6,fm:1.6,fr:2.76,fd:.8});mo.air(b,{dur:.6,s:.9,a:.7},1)},b=>{P(b,"gong1",{at:.56,r:.8});mo.ring(b,{at:.58,n:-12,a:.6,d:1.1});mo.ring(b,{at:.62,n:-5,a:.4,d:1})},b=>{mo.low(b,{at:.56,s:1,a:1.4});P(b,"brakeS",{at:.56,r:.27,amp:1.2,d:1});P(b,"tomL",{at:.7,r:.6,amp:.8});wave(b,{at:.72,a:.5,dur:.9,g:260,drops:16});mo.tex(b,{at:.8,a:.4,dur:.9})}],drive:1.5},
    /* fingers snap, one hoop holds a single note without moving, and lets go */
    mo_still:{t:.18,p:[(b,i)=>{mo.kit.k(b,i);P(b,"slap1",{r:1.4,amp:.3,d:.02})},(b,i)=>{mo.ring(b,{at:.09,n:i?12:14,a:.8,d:.5});T(b,note(i?0:2),{at:.09,a:.01,h:.42,d:.03,amp:.4,am:.3,ar:7})},(b,i)=>{mo.hit(b,{at:.52,s:.3,r:.8},i);mo.low(b,{at:.52,s:.3,a:.6})}]},
    /* the cork, five gulps, the empty jar and a hiccup */
    mo_wine:{p:[b=>{T(b,230,{g:900,k:.012,d:.02,amp:1.1});M(b,480,WOOD,{d:.03,amp:.7})},b=>{for(let k=0;k<5;k++)T(b,430-20*k,{at:.13+k*.105,g:180,k:.04,a:.008,d:.03,amp:.8});bubbles(b,9,.6,.35,.1,260,620)},(b,i)=>{mo.ring(b,{at:.72,n:i?0:-5,a:.6,d:.35});chirp(b,.8,460,700,.05,.7);chirp(b,.86,420,300,.08,.6)}],dur:1.5},
    /* a quick hand, iron that leaves its owner, a giggle */
    mo_rob:{t:.18,p:[(b,i)=>mo.air(b,{dur:.24,s:.2,a:.9},i+2),b=>each([1.5,1.3,1.12,.95,.8],(r,k)=>{P(b,"anvil3",{at:.12+k*.055,r:r*.6,amp:.7-.08*k,d:.06});P(b,"cowM",{at:.12+k*.055,r:r*.8,amp:.35})}),b=>{for(let k=0;k<4;k++)chirp(b,.46+k*.08,560-30*k,430-24*k,.055,.7)}]}},
  want:"clone staffGrow slam hitHeavy staff somersault fire swingHeavy swing tock woodfish bell rope belly munch hitSteel bossSlam bossRoar ult artDrum procHit gust paper glassBreak water stamp dodge leap clap throw coin selfGuard selfRush foeWeak ctlHold",
  role:{
    staff(b,i){mo.hit(b,{s:.22+.05*(i%3),r:[1,1.1,.9][i%3]},i);mo.air(b,{dur:.2,s:.1,a:.5},i)},
    clone(b){for(let k=0;k<4;k++){T(b,280+80*k,{at:k*.05,g:820+150*k,k:.024,d:.026,amp:.6});chirp(b,.012+k*.05,430+50*k,560+60*k,.04,.5)}},
    staffGrow(b,i){T(b,[84,96,76][i%3],{g:[250,300,220][i%3],k:.2,a:.05,h:.2,d:.05,amp:.7,fm:1.5,fr:2.76,fd:.5});P(b,"flexS",{at:.03,r:.3,g:.55,k:.2,a:.1,amp:.4,lp:2200});mo.hit(b,{at:.32,s:.85},i);mo.low(b,{at:.32,s:.6,a:.7})}}};

/* ===================================================== Lady White Bone ===================================================== */
/* two thin blades of bone: dry, quick, nothing below the knee. A rattle that goes on a moment too long, silk, and a breath without a voice */
const ro=HERO.rogue={use:"clave1 clave3 xylo vslap1 vslap2 scrape glass cabR slap3 guiX frameM vibB",
  tint(b){body(b,[[1350,4,.8],[2700,5,.6]]);hpf(b,260)},
  hit(b,{at=0,a=1,s=.5,r=1}){P(b,"clave1",{at,r:(1-.42*s)*r,amp:a,d:.03+.03*s});P(b,"xylo",{at:at+.001,r:(.85-.38*s)*r,amp:a*.7,d:.025+.04*s});click(b,a*.5,at);if(s>.5){P(b,"vslap1",{at:at+.012,r:1.2*r,len:.16+.34*s,amp:.55*a,hp:700});P(b,"slap3",{at,r:.95*r,amp:.6*a})}},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){const f=[5400,4500,6200,4900][i&3]*(1-.3*s);W(b,{at,dur:min(dur,.2+.3*s),f:[f*.42,f,f*.5],q:1.4,pk:.4,amp:a});if(s>.3)breath(b,{at:at+.02,dur,amp:a*.55*s,v:[420,760,1500,2100],a:.7});P(b,"scrape",{at,from:.08+.1*(i&3),r:1.75-.4*s,len:min(dur,.3),a:dur*.3,hp:2600,amp:a*.2})},
  low(b,{at=0,a=1,s=.5}){P(b,"frameM",{at,r:1.25-.4*s,amp:a*.8});thump(b,132-42*s,a*.4,.03+.04*s,at)},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"glass",{at,r:f/963,amp:a*.8,d:d*1.1});M(b,f*1.012,[[1,1,1],[2.32,.3,.5]],{at,a:.004,d:d*.9,amp:a*.3})},
  tex(b,{at=0,a=1,dur=.2}){knocks(b,4+floor(dur*14),rr(1500,1900),rr(900,1200),dur,a*.8,at,.009,1.3);P(b,"cabR",{at,r:.8,amp:a*.3,len:dur})},
  mark(b,at,a,i=0){for(let k=0;k<6;k++){const r=[.9,.62,1.1,.74,.5,.84][(k+i)%6];P(b,k&1?"xylo":"clave1",{at:at+[0,.045,.07,.13,.155,.24][k],r,amp:a*(.8-.09*k),d:.03})}breath(b,{at:at+.05,dur:.3,a:.2,v:[900,420,2000,1200],amp:a*.5})},
  L(b,i){ro.air(b,{dur:.15,s:[.05,.1,0,.15,.08][i]},i);if(i&1)ro.air(b,{at:.07,dur:.12,s:0,a:.6},i+1);if(i===4)P(b,"clave3",{at:.02,r:1.1,amp:.12,d:.01})},
  H(b,i){breath(b,{dur:.5,a:.85,amp:.8,v:[[380,900,1300,2300],[500,760,1700,2600],[320,980,1200,2100],[440,840,1500,2500]][i]});W(b,{at:.18,dur:.4,f:[900,4200,1500],pk:.8,q:1.3,amp:.6});knocks(b,3+i,900,1700,.26,.16,.1,.008)},
  l(b,i){const n=i>>1,r=[1,1.18,1.1,.9,1.24,1.04,1.32,.96][i];ro.hit(b,{s:.05+full[n]*.7,r},i);if(i&1)P(b,"clave3",{at:[.02,.032,.026,.018][n],r:.55*r,amp:.6,d:.02});if(n>1)P(b,"vslap2",{at:.02,r:1.5,len:.08+.05*n,amp:.25,hp:1500});if(n===3)ro.hit(b,{at:.05,s:.1,a:.7,r:r*1.2},i)},
  h(b,i){ro.hit(b,{s:[.6,.72,.8,.66,.9][i],r:[1,.88,1.1,.94,1.04][i]},i);ro.low(b,{a:.55,s:.4});knocks(b,[2,5,3,7,4][i],[980,1500,700,1300,1100][i],[700,760,1200,820,1500][i],[.05,.12,.09,.16,.1][i],.7,.03,.016)},
  F(b,i){ro.hit(b,{s:1,r:[1,.86,1.1,.94][i]},i);ro.low(b,{s:.9,a:.7});P(b,"vslap2",{at:.05,r:[1,.86,1.15,.94][i],amp:.7,hp:500});each([[0,-3,-5,-8,-10,-12,-15],[-12,-8,-5,-3,0,4,7],[0,-5,0,-8,0,-12],[7,4,0,-3,-8]][i],(n,k)=>P(b,"xylo",{at:.07+k*.052,r:note(n+24)/2113,amp:.5,d:.05}));
    ro.ring(b,{at:.06,n:[8,-4,13,1][i],a:.3,d:.4});breath(b,{at:.35,dur:.55,amp:.4,v:[900,380,2100,1200],a:.2});drive(b,1.2)},
  C(b,i){P(b,"clave3",{r:[.8,.9,.7,.85][i]});P(b,"slap3",{r:[1.2,1,1.35,1.1][i],amp:.9});P(b,"scrape",{r:2.2,from:.1,len:.25,hp:3500,amp:.5,d:.1});ro.ring(b,{n:[19,13,20,25][i],a:.35,d:.2});if(i&1)ro.hit(b,{at:.035,s:.3,a:.8,r:1.2},i)},
  say(b,i,j){if(j===0)breath(b,{dur:[.16,.2,.13,.18][i%4],amp:1,a:.12,v:[[900,1500,2600,3300],[1200,700,2400,1600],[700,1300,2000,3000],[1000,1000,2800,2300]][i%4],q:7});
    if(j===1){breath(b,{dur:.24,a:.8,v:[700,1700,1900,3400],q:8,amp:1});T(b,[760,820,700,880][i%4],{at:.05,g:[1180,1040,1240,1100][i%4],k:.08,a:.06,h:.05,d:.03,amp:.14,vib:.03,vr:11})}
    if(j===2)each([0,.62],(t,k)=>{breath(b,{at:t,dur:.3,a:.7,v:[420,800,1300,2000],amp:.8});breath(b,{at:t+.3,dur:.4,a:.15,v:[800,350,1900,1000],amp:1})});
    if(j===3){for(let k=0;k<6;k++){breath(b,{at:k*.13,dur:.1,a:.15,v:[1000-60*k,700-50*k,2400-120*k,1800-100*k],amp:1-.05*k,q:7});T(b,620-34*k,{at:k*.13,g:520-34*k,k:.05,a:.015,h:.03,d:.02,amp:.16})}P(b,"vibB",{at:.7,r:[.84,.79][i%2],a:.25,len:1.1,amp:.45});P(b,"vslap2",{at:.78,r:.8,amp:.4,hp:600})}},
  kit:{d(b,i){ro.hit(b,{s:.05,r:i?1.2:1})},t(b,i){P(b,"xylo",{r:i?.5:.56,d:.06});P(b,"clave1",{r:.6,amp:.6})},k(b,i){P(b,"clave3",{r:i?.8:.95});P(b,"slap3",{r:1.5,amp:.3})},c(b,i){ro.ring(b,{n:i?13:19,d:.25});P(b,"vslap2",{r:1.6,len:.2,amp:.2,hp:1500})},B(b,i){ro.hit(b,{s:.9},i);ro.low(b,{s:.7})}},
  /* poison drips on a hollow bone; the knives ring and click; the shade breathes in glass */
  path:[(b,{at,n,a,last})=>{T(b,300+n*12,{at,g:620+n*20,k:.02,a:.003,d:.025,amp:.7*a});P(b,"xylo",{at:at+.02,r:note(n+12)/2113,amp:.6*a,d:.05});if(last)N(b,4200,{at,a:.02,d:.1,amp:.3,am:.5,ar:39})},
    (b,{at,n,a})=>{P(b,"scrape",{at,r:1.6+n*.05,from:.12,len:.12,hp:3200,amp:.5*a});P(b,"clave1",{at:at+.03,r:pow(2,n/12)*.7,amp:.9*a,d:.03})},
    (b,{at,n,a,last})=>{breath(b,{at,dur:last?.4:.12,v:[600+n*20,900+n*20,1700,2300],amp:.8*a});ro.ring(b,{at:at+.01,n:n+1,a:.5*a,d:last?.4:.14})}],
  sig:{
    /* silk slips off, a breath behind you, the blade goes in between two ribs */
    ro_body:{t:.1,p:[b=>{W(b,{dur:.2,f:[3400,1500,500],pk:.2,q:.9});paper(b,{n:3,a:.4,f:4200})},(b,i)=>{ro.hit(b,{at:.1,s:.75,r:i?.92:1.05},i);ro.low(b,{at:.1,s:.6,a:.8});P(b,"scrape",{at:.12,r:1.5,from:.1,len:.25,hp:2400,amp:.5})},b=>{for(let k=0;k<8;k++){const u=k/8;P(b,k&1?"xylo":"clave1",{at:.2+.34*pow(u,.7),r:rr(.45,.95),amp:rr(.3,.6)*(1-.5*u),d:.04})}breath(b,{at:.2,dur:.4,a:.2,v:[800,300,1900,900],amp:.6})}]},
    /* a blade sings once, a flock of paper turns in the air, two fingers click */
    ro_gust:{t:.1,p:[(b,i)=>{P(b,"scrape",{r:1.5,from:.05,len:.3,hp:2000,amp:.8});ro.air(b,{dur:.2,s:.1,a:.6},i)},b=>{for(let k=0;k<9;k++)W(b,{at:.02+k*.026,dur:rr(.05,.09),f:[1700+k*220,3400+k*260,1900],pk:.4,q:1,amp:.8-.05*k})},(b,i)=>{for(let k=0;k<6;k++)ro.hit(b,{at:.09+k*.03,s:.06,a:.75-.07*k,r:1.1+.09*k},i)}]},
    /* a breath drawn in and not let out, a swarm of paper wings goes up, one cold tone where she stood */
    ro_money:{t:.12,p:[b=>{breath(b,{dur:.24,a:.85,v:[500,1500,1600,3100],amp:1,q:7});W(b,{dur:.3,f:[600,3200,1200],pk:.75,q:1,amp:.7})},b=>paper(b,{n:9,a:.7,gap:.03,f:3400}),(b,i)=>{ro.ring(b,{at:.2,n:i?1:6,a:.8,d:.6});ro.ring(b,{at:.22,n:i?-5:0,a:.5,d:.6});N(b,900,{at:.18,g:160,k:.3,type:"lp",a:.04,h:.1,d:.2,amp:.5})}]},
    /* a long breath in, everything under the ground begins to rattle, and the ridge breaks open */
    ro_ridge:{ult:1,t:.5,p:[b=>breath(b,{dur:.62,a:.9,v:[320,1100,1200,2700],amp:1,q:7}),b=>{each([.05,.24,.4,.52],(t,k)=>P(b,"vslap"+(1+(k&1)),{at:t,r:.7+.13*k,amp:.4+.15*k}));P(b,"vibB",{at:.1,r:.6,a:.4,amp:.5});P(b,"vibB",{at:.1,r:.636,a:.4,amp:.5})},b=>{ro.low(b,{at:.64,s:1,a:1.3});P(b,"slap3",{at:.64,r:.6});thump(b,58,.9,.22,.64);for(let k=0;k<26;k++){const u=k/26;P(b,k%3?"xylo":"clave1",{at:.66+1.3*pow(u,1.4),r:rr(.3,.9)*(1-.2*u),amp:rr(.4,1)*(1-.6*u),d:.05})}ro.ring(b,{at:.7,n:-11,a:.5,d:1});ro.ring(b,{at:.7,n:-5,a:.4,d:1})}],drive:1.4},
    /* dust in the eyes: the sound itself goes dark, one bone clicks behind you */
    ro_blind:{t:.2,p:[b=>{N(b,5200,{dust:900,a:.01,h:.05,d:.06,amp:1,q:1});W(b,{dur:.16,f:[1800,4200,2400],pk:.3})},b=>{N(b,4200,{at:.08,g:170,k:.16,type:"lp",a:.03,h:.2,d:.12,amp:1});T(b,900,{at:.08,g:120,k:.2,a:.03,h:.2,d:.12,amp:.35})},(b,i)=>{ro.hit(b,{at:.62,s:.12,r:i?.9:1.1},i);ro.hit(b,{at:.74,s:.05,a:.5,r:i?1.1:1.3},i)}]},
    /* twice along the rib, the edge sings */
    ro_sharp:{t:.32,p:[b=>each([0,.17],(t,k)=>{P(b,"guiX",{at:t,r:1.7+.3*k,amp:.7});P(b,"scrape",{at:t,r:1.2+.35*k,len:.15,hp:1800,amp:.7})}),b=>{T(b,1500,{at:.32,g:3200,k:.1,a:.02,h:.08,d:.12,amp:.4});P(b,"scrape",{at:.32,r:2.3,len:.4,hp:3500,amp:.6,d:.2})},(b,i)=>{ro.hit(b,{at:.5,s:.1,r:1.4},i);ro.ring(b,{at:.5,n:i?25:24,a:.5,d:.3})}]},
    /* tea is poured, the lid is put on, something is wrong with it */
    ro_tea:{t:.2,p:[b=>{for(let k=0;k<9;k++)T(b,340+34*k,{at:k*.034,g:560+50*k,k:.02,a:.003,d:.02,amp:.7})},b=>{M(b,1720,CLAY,{at:.34,d:.05,amp:.8});M(b,2310,CLAY,{at:.38,d:.04,amp:.6})},b=>{T(b,330,{at:.42,g:196,k:.3,a:.04,h:.15,d:.18,amp:.7,vib:.05,vr:4.5});T(b,349,{at:.42,g:204,k:.3,a:.04,h:.15,d:.18,amp:.5,vib:.05,vr:3.9});bubbles(b,6,.4,.35,.45,180,360)}],dur:1.4}},
  want:"paper bone stab hitHeavy stealth slam swing splash pop gust dash tock ringstaff coin hollow root bite clone stamp glassBreak gong hitSteel dodge beads rope ult artDrum water swingHeavy bellSmall belly selfRush foeSlow ctlHold",
  role:{bone(b,i){P(b,"xylo",{r:[.5,.62,.42][i%3],d:.06});P(b,"clave1",{at:.03,r:[.8,.65,.9][i%3],amp:.7});P(b,"vslap2",{at:.02,r:1.3,len:.14,amp:.25,hp:900})},stealth(b,i){breath(b,{dur:.5,a:.25,v:[1100,380,2600,1100],q:6});W(b,{dur:.5,f:[3800,1400,300],pk:.2,q:.8,amp:.6});ro.ring(b,{at:.05,n:i?-4:1,a:.25,d:.3})}}};

/* ===================================================== Princess Iron Fan ===================================================== */
/* the palm-leaf fan: ribs snap open one after the other, then more air than a room can hold. Wind chimes under the eaves answer. Fire and ice are only what she blows */
const ma=HERO.mage={use:"ratch1 slap2 bd3 lsh mark clave2 cabH frameS",
  tint(b){body(b,[[620,1.4,.6],[3300,1.6,.4]]);hpf(b,90)},
  ribs(b,at,n,span,a=1,r=1){for(let k=0;k<n;k++){const u=n>1?k/(n-1):0;P(b,"clave2",{at:at+span*pow(u,.75),r:(.5+.32*u)*r,amp:a*(.4+.5*u),d:.012});N(b,2300+1500*u,{at:at+span*pow(u,.75),d:.005,amp:a*.6})}},
  hit(b,{at=0,a=1,s=.5,r=1}){P(b,"slap2",{at,r:(.95-.4*s)*r,amp:a,lp:5200-2600*s});P(b,"ratch1",{at,r:(.95-.3*s)*r,len:.05+.09*s,amp:a*.55});N(b,(1500-700*s)*r,{at,g:(320-130*s)*r,k:.03+.03*s,type:"lp",a:.003,d:.03+.08*s,amp:a*.8});W(b,{at,dur:.1+.3*s,f:[900,2300-1100*s,420],pk:.18,q:.8,amp:a*.6})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur,f:[380-240*s,1500-750*s+90*(i&3),440-230*s],pk:s>.7?.34:.42,q:.72,wob:.1,wr:6,amp:a});N(b,2300-600*s,{at,a:dur*.3,h:dur*.15,d:dur*.12,amp:a*.8,q:.9,am:.95,ar:14+3*(i&3)});if(s>.55)ma.ribs(b,at,6+(i&3),.14,a*1.1)},
  low(b,{at=0,a=1,s=.5}){P(b,"bd3",{at,r:1.5-.45*s,a:.008,lp:420,amp:a});N(b,190-60*s,{at,type:"lp",a:.012,d:.06+.12*s,amp:a*.8})},
  ring(b,{at=0,a=1,n=0,d=.3}){M(b,note(n+12),[[1,1,1],[2.76,.5,.5],[5.4,.22,.28]],{at,d:d*1.1,amp:a*.6,a:.002});P(b,"mark",{at,from:.25+.05*abs(n%7),r:.62,len:min(.5,d),a:.02,d:d*.6,amp:a*.35})},
  tex(b,{at=0,a=1,dur=.2}){N(b,3900,{at,dust:620,a:.02,h:dur*.5,d:dur*.3,amp:a*.8,q:1});P(b,"lsh",{at,r:.8,amp:a*.5,len:dur})},
  mark(b,at,a,i=0){ma.ribs(b,at,6,.1,a*.8,[.9,1,.82][i%3]);W(b,{at:at+.04,dur:.5,f:[300,1500,500],pk:.4,q:.8,amp:a*.9});N(b,2100,{at:at+.04,a:.12,h:.1,d:.1,amp:a*.6,q:.9,am:.95,ar:[15,18,13][i%3]})},
  L(b,i){W(b,{dur:.16,f:[700,[2300,1900,2700,2100,1700][i],900],pk:.55,q:.8});ma.ribs(b,.01,[2,3,1,4,2][i],.05,.4,1.2)},
  H(b,i){ma.ribs(b,.02,[9,7,11,8][i],.3,.7);W(b,{dur:.62,f:[150,[820,700,960,760][i],260],q:.7,pk:.76,wob:.1,wr:8,amp:1.2});N(b,1500,{a:.36,h:.08,d:.05,amp:.35,q:.8,am:.8,ar:17})},
  l(b,i){const n=i>>1,r=[1,1.14,1.08,.92,1.2,1,1.28,1.06][i];ma.hit(b,{s:.05+full[n],r},i);if(i&1)ma.ribs(b,.02,2+n,.03+.012*n,.5,1.3);if(n>1)ma.ring(b,{n:n===2?7:12,a:.22,d:.12})},
  h(b,i){ma.hit(b,{s:[.65,.75,.85,.7,.9][i],r:[1,.9,1.12,1.04,.86][i]},i);W(b,{dur:.5,f:[320,[1700,1300,2100,1500,1100][i],190],pk:[.15,.24,.1,.34,.2][i],q:.7,amp:1});ma.low(b,{a:.7,s:.5});if(i&1)ma.ribs(b,.03,6,.12,.5,.9);if(i===4)ma.tex(b,{at:.06,a:.5,dur:.25})},
  F(b,i){ma.ribs(b,0,8,.075,.6,.9);ma.hit(b,{at:.05,s:1,a:1.5,r:[1,.9,1.1,.95][i]},i);ma.low(b,{at:.05,s:1,a:1.7});thud(b,56,.8,.14,.05);W(b,{at:.05,dur:1.4,f:[150,[1050,1400,820,1200][i],170],pk:[.2,.34,.14,.26][i],q:.65,wob:.2,wr:[7,5,9,6][i],amp:.95});N(b,1500,{at:.1,a:.08,h:.3,d:.2,amp:.4,q:.8,am:.85,ar:13+2*i});
    each([[0,7,12],[12,7,4],[0,4,9],[-5,2,7]][i],(n,k)=>ma.ring(b,{at:.14+k*.08,n,a:.3,d:.5}));ma.tex(b,{at:.2,a:.35,dur:.6});drive(b,1.2)},
  C(b,i){P(b,"slap2",{r:[1.05,.9,1.2,.98][i],amp:1.1});ma.ribs(b,0,[5,7,4,6][i],.05,.8,1.4);N(b,3000,{g:500,k:.03,type:"lp",d:.05,amp:.9});ma.ring(b,{n:[12,16,19,14][i],a:.5,d:.3});W(b,{at:.03,dur:.4,f:[900,3300,900],pk:.2,q:.9,amp:.5})},
  say(b,i,j){if(j===0)throat(b,[290,330,265,310][i%4],[235,250,220,262][i%4],[.16,.12,.2,.14][i%4],[[820,900,1350,1500],[620,760,1200,1400],[900,700,1500,1250],[760,980,1300,1700]][i%4],1,{am:.05,ar:9,air:.7});
    if(j===1)throat(b,[420,470,390,440][i%4],[300,280,320,260][i%4],.24,[1000,800,1700,1400],1,{am:.12,ar:23,air:.6});
    if(j===2)each([0,.55],(t,k)=>{breath(b,{at:t,dur:.24,a:.7,v:[600,900,1500,1900],amp:.7});throat(b,250-15*k,205,.24,[620,480,1250,1050],.8,{at:t+.26,am:.1,ar:15,air:.9})});
    if(j===3){throat(b,262,[392,349][i%2],.5,[560,900,1100,1450],1,{am:.04,ar:6,air:.45});throat(b,[392,349][i%2],[523,466][i%2],.8,[900,980,1450,1600],1.1,{at:.42,am:.04,ar:6,air:.4});ma.air(b,{at:.3,dur:1.2,s:.9,a:.35},i)}},
  kit:{d(b,i){ma.ribs(b,0,2,.02,1,i?1.2:1)},t(b,i){P(b,"slap2",{r:i?.7:.8,lp:3800});P(b,"frameS",{r:1.1,amp:.4})},k(b,i){P(b,"clave2",{r:i?.9:.8,d:.02});P(b,"cabH",{r:.8,amp:.4})},c(b,i){ma.ring(b,{n:i?12:7,d:.3})},B(b,i){ma.low(b,{s:.9});ma.hit(b,{s:.8,a:.6},i)}},
  /* the false fan spits fire; winter ticks in the palm; the wind whistles through the ribs */
  path:[(b,{at,n,a,last})=>{N(b,500,{g:1300+n*70,k:.03,at,type:"lp",a:.006,d:last?.14:.05,amp:a});crackle(b,.8*a,last?.16:.05,at,2500,300);ma.ribs(b,at,2,.02,.6*a,pow(2,n/12))},
    (b,{at,n,a,last})=>{M(b,note(n+24),GLASS,{at,d:last?.24:.07,amp:.7*a});N(b,4800,{at,d:.008,amp:.7*a,q:1.5});if(last)ice(b,{at:at+.03,dur:.12,n:6,a:.4,lock:false})},
    (b,{at,n,a,last})=>{const f=note(n+12);T(b,f*.85,{at,g:f,k:.03,a:.02,h:last?.16:.03,d:.04,amp:.35*a,vib:.012,vr:7});N(b,f,{at,a:.02,h:last?.16:.03,d:.05,amp:.8*a,q:7})}],
  sig:{
    /* the fan opens, frost climbs a trunk, the tree stands */
    mage_grove:{t:.2,p:[b=>{ma.ribs(b,0,7,.1,.9);W(b,{dur:.3,f:[300,1100,400],q:.75,amp:.7})},b=>{ice(b,{at:.1,dur:.32,n:14,a:.8,lock:false});N(b,3600,{at:.14,dust:600,a:.05,h:.2,d:.08,amp:.5,q:1})},b=>{creak(b,{at:.14,dur:.34,r0:30,r1:120,f:300,amp:.8});ma.low(b,{at:.46,s:.6});M(b,1390,GLASS,{at:.46,d:.25,amp:.4})}]},
    /* two fingers snap, a spark jumps over, it catches */
    mage_flick:{t:.12,p:[b=>{P(b,"clave2",{r:1.35,amp:1.1,d:.018});P(b,"slap2",{r:1.5,amp:.6,lp:5200});N(b,3300,{d:.012,amp:.8})},b=>{W(b,{at:.02,dur:.14,f:[1200,3400,1500],pk:.5,q:1.1,amp:.6});ma.ring(b,{at:.03,n:12,a:.5,d:.16})},b=>flame(b,{at:.11,a:.8,dur:.28,f:420,g:2600,sparks:1.2})]},
    /* five small wheels rattle over the floor, the fire climbs on, everything rolls out */
    mage_carts:{t:.3,p:[b=>{for(let k=0;k<11;k++)P(b,"clave2",{at:.03+k*.042,r:.42+.03*(k%3),amp:.5+.04*k,d:.03,lp:2400});creak(b,{at:0,dur:.4,r0:40,r1:95,f:380,amp:.5})},b=>flame(b,{at:.18,a:1.1,dur:.9,f:200,g:1700,sparks:1.5}),b=>{ma.low(b,{at:.3,s:.9,a:1.2});W(b,{at:.3,dur:.9,f:[240,1100,200],pk:.25,q:.7,wob:.2,wr:9,amp:1})}],drive:1.15},
    /* she draws the room in, the fire leaves the fan, and it lands */
    mage_false:{t:.15,p:[b=>{W(b,{dur:.34,f:[160,1000,2200],pk:.85,q:.8,amp:1});ma.ribs(b,.1,9,.2,.7)},b=>flame(b,{at:.3,a:1.1,dur:.7,f:240,g:2300,sparks:1.3}),b=>{ma.low(b,{at:.32,s:1,a:1.3});P(b,"slap2",{at:.32,r:.55,lp:2600});W(b,{at:.34,dur:.7,f:[700,360,120],pk:.12,q:.7})}],dur:1.5,drive:1.2},
    /* three beats of the fan, each bigger, and the forty-ninth wave takes the roof off */
    mage_fortynine:{ult:1,t:.73,p:[b=>each([[0,.5],[.24,.75],[.44,1]],([t,a],k)=>{ma.ribs(b,t,6+2*k,.09,.6*a);W(b,{at:t,dur:.3,f:[200,900+200*k,300],pk:.4,q:.7,amp:a})}),b=>{W(b,{at:.6,dur:2.2,f:[260,1500,220],pk:.3,q:.7,wob:.3,wr:3.3,amp:1.3});each([12,19,24],(n,k)=>N(b,note(n),{at:.7+k*.2,a:.3,h:.5,d:.4,q:9,amp:.45}));N(b,1400,{at:.6,a:.1,h:1,d:.4,q:.8,am:.9,ar:11,amp:.5})},b=>{ma.low(b,{at:.6,s:1,a:1.5});P(b,"slap2",{at:.6,r:.45,lp:2400});each([-5,0,7,12],(n,k)=>ma.ring(b,{at:.62+k*.07,n,a:.45,d:1}));P(b,"mark",{at:.8,r:.8,amp:.6})}],drive:1.4},
    /* one snap of the fan, somebody quacks, the ice closes over it */
    mage_ducks:{t:.24,p:[(b,i)=>{ma.hit(b,{s:.3},i);ma.ribs(b,0,5,.05,.8)},b=>{throat(b,330,250,.11,[1100,900,2100,1800],1,{at:.12,am:.7,ar:62,air:.3});throat(b,300,210,.13,[1000,600,2000,1200],.7,{at:.27,am:.7,ar:55,air:.3})},b=>ice(b,{at:.2,dur:.26,n:13,a:.8})]},
    /* three fans open at three places, silk stands in the air */
    mage_pictures:{t:.2,p:[b=>each([0,.11,.22],(t,k)=>ma.ribs(b,t,5,.06,.8,1+.18*k)),b=>{W(b,{at:.1,dur:.7,f:[1400,3600,2000],pk:.4,q:1,amp:.6,wob:.15,wr:12});P(b,"mark",{at:.16,r:1,amp:.7,len:.8,d:.4})},b=>each([0,7,14],(n,k)=>ma.ring(b,{at:.26+k*.09,n,a:.7,d:.45}))]},
    /* the breath before a sneeze, the sneeze, everybody shivers */
    mage_cold:{t:.24,p:[b=>{breath(b,{dur:.2,a:.85,v:[600,1100,1700,2500],amp:.7})},b=>{N(b,5200,{at:.22,g:1300,k:.05,type:"bp",d:.09,amp:1.2,q:.8});throat(b,410,250,.12,[900,600,1700,1200],.9,{at:.23,air:.8})},b=>{N(b,2600,{at:.36,a:.05,h:.3,d:.12,amp:.5,q:3,am:.9,ar:16});for(const f of[523,554])T(b,f,{at:.36,g:f*.7,k:.4,a:.04,h:.3,d:.12,amp:.25,am:.8,ar:16});ma.low(b,{at:.36,s:.3,a:.5})}]}},
  want:"leaf gust fanBig frost flare fan glassBreak slam ignite fire root splash glassShot swing swingHeavy hitHeavy bossSlam bellSmall ult artDrum curtain stab moth freezeOver paper clone rain selfRush foeSlow ctlSleep freeze",
  role:{fan(b,i){ma.ribs(b,0,[5,7,4][i%3],.07,.7);ma.air(b,{at:.03,dur:.46,s:.55},i)},fanBig(b,i){ma.ribs(b,0,9,.12,.8,.85);W(b,{at:.06,dur:1.3,f:[120,[900,760][i%2],150],pk:.26,q:.65,wob:.14,wr:6,amp:1.3});N(b,1300,{at:.08,a:.08,h:.25,d:.2,amp:.45,q:.8,am:.9,ar:[13,11][i%2]});ma.low(b,{at:.1,s:.9});drive(b,1.2)}}};

/* ===================================================== Zhu Bajie ===================================================== */
/* the iron rake: nine teeth arrive one after the other and scrape, earth comes up with them, and behind every blow there is a belly. The rest of him is a kitchen */
const wa=HERO.warrior={use:"guiS guiL guiF anvil1 cowL darbD cajM tomS cowH",
  tint(b){body(b,[[150,2,.9],[454,8,.9],[1100,2,.3]]);lpf(b,5200)},
  teeth(b,at,n,span,a=1,r=1){for(let k=0;k<n;k++)P(b,"anvil1",{at:at+span*pow(k/n,.85),r:r*(1.5-.055*k)*rr(.97,1.03),lp:3600,d:.02,amp:a*(.45+.55*k/n)})},
  earth(b,at,a,dur){N(b,900,{at,dust:260,a:.01,h:dur*.3,d:dur*.4,amp:a*.9,q:1});N(b,300,{at,type:"lp",a:.006,d:dur*.35,amp:a*.7})},
  hit(b,{at=0,a=1,s=.5,r=1}){wa.teeth(b,at,2+floor(s*7),.018+.05*s,a*.8,r*(1.1-.35*s));P(b,"guiF",{at:at+.004,r:(1.15-.5*s)*r,len:.07+.2*s,lp:3400,amp:a*.75});P(b,"darbD",{at:at+.01+.03*s,r:(1.25-.5*s)*r,amp:a*(.35+.5*s)})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur,f:[150-50*s,520-230*s,190-60*s],q:1.1,pk:.6,amp:a});for(let k=0;k<4;k++)W(b,{at:at+dur*(.06+.2*k),dur:dur*.2,f:[700-200*s,1150-350*s+70*(i&3),700-200*s],q:4,pk:.4,amp:a*.75});P(b,"guiL",{at:at+dur*.15,from:.05*(i&3),r:.62-.12*s,len:dur*.7,a:dur*.3,lp:1500,amp:a*.3})},
  low(b,{at=0,a=1,s=.5}){P(b,"cajM",{at,r:1.35-.5*s,amp:a*.9});T(b,165-55*s,{at,g:58-10*s,k:.035+.03*s,a:.002,d:.07+.12*s,amp:a*.8,vib:.1,vr:12})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"cowL",{at,r:f/454,amp:a,d:d*.7,lp:4200});M(b,f*1.51,PLATE,{at,d:d*.4,amp:a*.25})},
  tex(b,{at=0,a=1,dur=.2}){wa.earth(b,at,a,dur);if(dur>.25)each([.3,.55,.75],(t,k)=>P(b,"cowH",{at:at+dur*t,r:.7+.1*k,amp:a*.25,d:.05,lp:3000}))},
  mark(b,at,a,i=0){T(b,[120,108,132][i%3],{at,g:64,k:.12,a:.004,h:.05,d:.1,amp:a*1.1,vib:.3,vr:[12,10,14][i%3]});P(b,"cowL",{at:at+.05,r:[.9,.8,1][i%3],amp:a*.55,d:.06,lp:3000});P(b,"cowL",{at:at+.17,r:[.94,.84,1.05][i%3],amp:a*.35,d:.05,lp:3000})},
  snort(b,at,a=1,r=1,dur=.16){throat(b,98*r,70*r,dur,[420,300,1150,850],a,{at,am:.95,ar:34,air:1.1});N(b,650,{at,a:.01,h:dur*.4,d:dur*.25,amp:a*.5,q:1.4,am:.9,ar:31})},
  L(b,i){wa.air(b,{dur:.24,s:.2+.05*i},i);if(i>2)P(b,"cowH",{at:.05,r:1.2,amp:.06,d:.03})},
  H(b,i){wa.air(b,{dur:.6,s:.9},i);if(i&1)wa.snort(b,.08,.35,[1,1.15,.9,1.05][i],.2);P(b,"guiL",{at:.12,r:.6,a:.25,len:.4,lp:1300,amp:.3})},
  l(b,i){const n=i>>1,r=[1,1.12,1.06,.92,1.16,.98,1.22,1.04][i];wa.hit(b,{s:.08+full[n]*.9,r},i);thump(b,150-18*n,.5+.12*n,.03+.01*n);if(i&1)P(b,"cowH",{at:.01,r:.9*r,amp:.3,d:.03,lp:3500});if(n>1)wa.earth(b,.03,.4,.08+.04*n)},
  h(b,i){wa.hit(b,{s:[.65,.8,.72,.9,.7][i],r:[1,.88,1.1,.95,1.04][i]},i);P(b,"guiS",{at:.05,r:[.75,.62,.85,.7,.55][i],len:.34,d:.14,lp:2800,amp:.8});thud(b,[62,56,68,52,60][i],.8,.12);wa.earth(b,.08,.5,.2);if(i===3)P(b,"cowL",{at:.02,r:.62,amp:.5,d:.16})},
  F(b,i){wa.teeth(b,0,9,.05,1.1,[.8,.7,.9,.75][i]);P(b,"guiS",{at:.06,r:[.5,.42,.6,.46][i],amp:1,d:.4,lp:2500});wa.low(b,{at:.03,s:1,a:1.3});thud(b,46,1,.24,.03);wa.earth(b,.12,.8,.6);
    if(i===0)each([.42,.56,.66,.73,.78,.81],(t,k)=>P(b,"cowL",{at:t,r:.8+.02*k,amp:.4-.04*k,d:.05}));if(i===1)wa.snort(b,.5,.6,1.1,.22);if(i===2)wa.low(b,{at:.3,s:.7,a:.7});if(i===3){wa.ring(b,{at:.07,n:-12,a:.6,d:.7});wa.low(b,{at:.24,s:.8,a:.5})}drive(b,1.4)},
  C(b,i){P(b,"cowL",{r:[1.2,1.05,1.35,.95][i],amp:1,d:.2});P(b,"anvil1",{r:[.8,.7,.9,.75][i],amp:.9,lp:5200,d:.18});wa.teeth(b,.012,5,.05,.9,1.2);wa.low(b,{s:.6,a:.7});if(i&1)P(b,"cowH",{at:.06,r:1.1,amp:.6,d:.1})},
  say(b,i,j){if(j===0){wa.snort(b,0,.9,[1,1.15,.9,1.05][i%4],[.14,.18,.2,.12][i%4]);if(i&1)throat(b,128,92,.16,[480,400,900,760],.8,{at:.12,am:.5,ar:26,air:.4})}
    if(j===1){throat(b,[210,240,190,225][i%4],[120,130,105,118][i%4],.3,[720,430,1250,900],1,{am:.55,ar:29,air:.4});if(i>1)wa.snort(b,.3,.5,1.2,.1)}
    if(j===2)each([0,.55],(t,k)=>{wa.snort(b,t,.8,1-.1*k,.2);throat(b,120,78,.3,[420,320,850,700],.9,{at:t+.2,am:.6,ar:17,air:.6})});
    if(j===3){throat(b,105,[165,150][i%2],.5,[380,640,850,1150],.9,{am:.5,ar:31,air:.4});throat(b,[165,150][i%2],[110,98][i%2],.7,[680,480,1200,900],1.2,{at:.48,am:.55,ar:27,air:.4});each([1.2,1.38,1.54,1.68],(t,k)=>throat(b,130-8*k,96-6*k,.1,[600,420,1050,800],.6-.08*k,{at:t,am:.5,ar:33,air:.6}));wa.low(b,{at:.48,s:.8,a:.8})}},
  kit:{d(b,i){P(b,"cowH",{r:i?.95:.8,d:.06,lp:4000});P(b,"anvil1",{r:1.4,amp:.3,d:.015})},t(b,i){P(b,"tomS",{r:i?1.1:1.3,d:.12});P(b,"darbD",{r:1.2,amp:.6})},k(b,i){wa.teeth(b,0,3,.03,1,i?1.2:1);P(b,"guiF",{r:1.3,len:.06,amp:.5})},c(b,i){wa.ring(b,{n:i?7:4,d:.35})},B(b,i){wa.low(b,{s:.9,a:1.1});wa.hit(b,{s:.9,a:.5},i)}},
  /* one more tooth in the ground; the stomach asks; the belly takes it */
  path:[(b,{at,n,a,last})=>{wa.teeth(b,at,last?5:3,last?.07:.03,a,pow(2,n/14));P(b,"guiL",{at:at+.02,r:.8+.05*n,len:last?.25:.08,lp:3000,amp:.6*a})},
    (b,{at,n,a,last})=>{const f=95+n*7;T(b,f,{at,g:f*(last?.6:1.7),k:.06,a:.01,h:.03,d:.05,amp:a,am:.8,ar:27+n});bubbles(b,3,.06,.4*a,at,160,300)},
    (b,{at,n,a})=>{P(b,"darbD",{at,r:.8+.05*n,amp:a});T(b,190+8*n,{at,g:80+4*n,k:.04,d:.07,amp:.7*a,vib:.14,vr:15})}],
  sig:{
    /* he runs with the rake in the ground, the furrow opens, and the irrigation follows */
    wa_plough:{t:.3,w:.44,p:[(b,i)=>{P(b,"guiS",{r:.6,g:1.1,k:.3,len:.5,lp:2600,amp:1});for(let k=0;k<5;k++)thump(b,85,.5+.06*k,.04,.02+k*.085)},b=>wave(b,{at:.42,a:.8,dur:.45,f:2000,g:300,drops:12}),b=>{wa.earth(b,.05,.9,.7);wa.low(b,{at:.44,s:.9});wa.teeth(b,.42,5,.06,.6)}]},
    /* the mouth opens, shuts like a trap, and something in it breaks */
    wa_bite:{t:.16,p:[b=>{T(b,130,{g:330,k:.08,a:.02,h:.05,d:.02,amp:.7});N(b,600,{g:1500,k:.08,a:.05,h:.05,d:.02,amp:.5,q:1.2})},b=>{M(b,300,WOOD,{at:.15,d:.05,amp:1.2});N(b,1700,{at:.15,g:600,k:.02,d:.03,amp:1,q:.9});each([.19,.23],(t,k)=>M(b,250-40*k,WOOD,{at:t,d:.03,amp:.6}))},b=>{wa.low(b,{at:.15,s:.7,a:1.1});P(b,"darbD",{at:.16,r:.8,amp:.7})}]},
    /* a lid comes off, the ladle knocks on the pot, everybody is told about it */
    wa_lunch:{t:.18,p:[b=>{P(b,"cowL",{r:.9,amp:.9,d:.3});each([.12,.2,.28],(t,k)=>P(b,"cowL",{at:t,r:1.1+.02*k,amp:.8,d:.05}))},b=>{N(b,700,{at:.3,a:.05,h:.25,d:.15,amp:.5,q:.8,am:.6,ar:14});bubbles(b,12,.6,.6,.28,180,340)},b=>{throat(b,150,[205,190][0],.18,[430,700,900,1250],1.1,{at:.34,am:.55,ar:30,air:.4});throat(b,200,118,.42,[720,420,1300,850],1.3,{at:.52,am:.6,ar:27,air:.45});wa.low(b,{at:.34,s:.6,a:.6})}]},
    /* he jumps, he lands with his mouth open, and then you hear him swallow */
    wa_belly:{t:.25,p:[b=>{W(b,{dur:.3,f:[200,900,300],q:.9,pk:.5});T(b,90,{g:260,k:.12,a:.03,h:.14,d:.03,amp:.4})},b=>{each([.36,.47,.57],(t,k)=>{N(b,1500-200*k,{at:t,d:.02,amp:.8,q:1});M(b,320-30*k,WOOD,{at:t,d:.03,amp:.7})});T(b,260,{at:.68,g:90,k:.05,a:.01,h:.05,d:.05,amp:1});bubbles(b,5,.15,.5,.7,150,280)},b=>{wa.low(b,{at:.3,s:1,a:1.3});T(b,105,{at:.3,g:52,k:.08,d:.26,amp:.9,vib:.16,vr:10});P(b,"darbD",{at:.3,r:.6,amp:.8})}]},
    /* a horn made of a pig, waves, and eighty thousand oars come down together */
    wa_flood:{ult:1,t:.82,dur:3,p:[b=>{for(const q of[1,1.5])throat(b,110*q,147*q,.42,[330,620,800,1150],q>1?.4:.75,{am:.25,ar:27,air:.2});throat(b,147,98,.35,[600,400,1100,850],1,{at:.3,am:.6,ar:25,air:.4})},b=>each([.24,.46,.78],(t,k)=>wave(b,{at:t,a:.6+.3*k,dur:.4+.3*k,f:2400,g:260-40*k,drops:8+6*k})),b=>{each([.25,.47],t=>wa.low(b,{at:t,s:.8,a:.8}));wa.low(b,{at:.8,s:1,a:1.5});thud(b,42,1.2,.32,.8);wa.teeth(b,.8,9,.08,1,.7);P(b,"guiS",{at:.84,r:.45,amp:1,d:.5,lp:2400});wa.earth(b,.9,.8,1);wa.ring(b,{at:.82,n:-12,a:.6,d:.9})}],drive:1.5},
    /* dough is slapped, folded and pinched shut */
    bj_dumpling:{t:.3,p:[b=>{each([0,.13],(t,k)=>{N(b,900,{at:t,g:220,k:.02,type:"lp",d:.05,amp:1});P(b,"cajM",{at:t,r:1.5+.2*k,amp:.7})})},b=>each([.24,.3,.36,.42,.48,.54],(t,k)=>{T(b,210+34*k,{at:t,g:130+24*k,k:.02,a:.004,d:.03,amp:.8});N(b,1300+150*k,{at:t,d:.012,amp:.5,q:1.2})}),b=>{wa.low(b,{at:.6,s:.5});T(b,420,{at:.6,g:190,k:.02,d:.04,amp:.6});P(b,"cowH",{at:.64,r:.8,amp:.4,d:.1})}]},
    /* chopsticks on the rim, five spoons without a breath, and the proof that it was good */
    bj_bowl:{p:[b=>each([0,.07],(t,k)=>{M(b,1480+260*k,CLAY,{at:t,d:.07,amp:.9});P(b,"cowH",{at:t,r:1.7,amp:.3,d:.03})}),b=>{for(let k=0;k<5;k++){N(b,1500,{at:.18+k*.1,g:500,k:.03,a:.02,d:.02,amp:.7,q:1.2,am:.8,ar:44});T(b,190,{at:.23+k*.1,g:110,k:.02,d:.03,amp:.7})}},b=>{throat(b,125,72,.38,[430,340,800,640],1.3,{at:.8,am:.8,ar:23,air:.3});P(b,"cowL",{at:.76,r:.8,amp:.5,d:.2})}],dur:1.5},
    /* he breathes in until he is twice the size, and says so */
    bj_big:{t:.2,p:[b=>{for(let k=0;k<4;k++)wa.snort(b,k*.075,.35+.15*k,.8+.16*k,.06)},b=>{throat(b,118,86,.62,[640,380,1050,760],1.4,{at:.32,am:.7,ar:24,air:.5});throat(b,59,43,.6,[320,240,700,500],.9,{at:.32,am:.5,ar:24,air:.2})},b=>{wa.low(b,{at:.32,s:.9});for(let k=0;k<5;k++)T(b,760-90*k,{at:.6+k*.055,g:420-60*k,k:.02,d:.022,amp:.3})}]}},
  want:"belly hitHeavy rake slam munch growl swingHeavy water hitSteel snap swing bossSlam gust chain wave gong bossRoar stamp shieldBlock leap ult splash woodfish glassBreak selfGuard selfRush foeWeak ctlHold artDrum procHit clone fire bite",
  role:{rake(b,i){wa.teeth(b,0,9,[.13,.1,.17][i%3],1,[1,1.15,.9][i%3]);P(b,"guiS",{at:.02,r:[.9,1.05,.78][i%3],len:.3,lp:3200,amp:.9});wa.low(b,{at:.02,s:.4,a:.6})},
    belly(b,i){T(b,[170,150,190][i%3],{g:[60,54,68][i%3],k:.05,d:.15,vib:.2,vr:[13,11,15][i%3]});P(b,"darbD",{r:[.8,.7,.9][i%3],amp:.9});N(b,500,{d:.03,amp:.4,type:"lp"})},
    munch(b,i){for(let k=0;k<3;k++){N(b,rr(900,1500),{at:k*.095+.01*i,d:.022,amp:.8,q:1});M(b,rr(240,330),WOOD,{at:k*.095+.01*i,d:.03,amp:.7});T(b,150,{at:.04+k*.095,g:95,k:.02,d:.02,amp:.4})}},growl(b,i){wa.snort(b,0,1,[1,.85,1.15][i%3],.2);throat(b,[96,84,108][i%3],[70,62,78][i%3],.36,[420,300,900,700],1,{at:.16,am:.7,ar:22,air:.4})}}};

/* ===================================================== Sha Wujing ===================================================== */
/* a long staff with a wet iron crescent, a few discs that ring after it, slow water, and nine hollow skulls that knock on each other. He never hurries */
const pa=HERO.paladin={use:"anvil2 tambS tamb2 slitL slitH agoL ocean flexS tomL tube",
  tint(b){const c=b.slice();lpf(b,1900);for(let i=0;i<b.length;i++)b[i]=b[i]*(1+.45*sin(i*.00085))+c[i]*.12;body(b,[[183,5,.8]])},
  discs(b,at,a,n=3,gap=.045){for(let k=0;k<n;k++)P(b,k&1?"tamb2":"tambS",{at:at+k*gap*(1+.25*k),r:.72+.05*k,amp:a*pow(.72,k),d:.12})},
  hit(b,{at=0,a=1,s=.5,r=1}){P(b,"anvil2",{at,r:(.62-.26*s)*r,amp:a,lp:2500-700*s,d:.1+.3*s});P(b,"slitL",{at,r:(1.5-.7*s)*r,amp:a*.6});pa.discs(b,at+.035,a*(.16+.12*s),2+floor(s*2.5));if(s>.3)bubbles(b,3+floor(5*s),.1+.2*s,a*.35,at+.02,240,520)},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){P(b,"ocean",{at,from:.6+.7*(i&3),r:.8-.3*s,len:dur,a:dur*.45,lp:1500-500*s,amp:a});W(b,{at:at+dur*.1,dur:dur*.9,f:[140,330-110*s,120],q:1.2,pk:.55,amp:a*.8});bubbles(b,3+floor(7*s),dur*.7,a*.4,at+dur*.2,200,460);pa.discs(b,at+dur*.45,a*.34,3+floor(3*s),.06+.04*s)},
  mark(b,at,a,i=0){pa.skull(b,at+.06,a,[1,.9,1.1][i%3]);pa.skull(b,at+.26,a*.6,[.88,1,.95][i%3]);pa.discs(b,at,a*.7,5,.07);bubbles(b,4,.25,a*.5,at+.05,240,520)},
  low(b,{at=0,a=1,s=.5}){P(b,"tomL",{at,r:1.05-.35*s,amp:a*.9});P(b,"slitH",{at,r:1.1-.45*s,amp:a*.6,lp:900})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"agoL",{at,r:f/1047,amp:a*.8,d:d*1.4,lp:2600});T(b,f,{at,a:.01,d,amp:a*.5,vib:.01,vr:3.2});T(b,f*1.012,{at,a:.02,d,amp:a*.35})},
  tex(b,{at=0,a=1,dur=.2}){bubbles(b,4+floor(dur*22),dur,a*.8,at,220,640);pa.discs(b,at,a*.25,3,dur*.25)},
  skull(b,at,a=1,r=1){P(b,"slitL",{at,r:2.1*r,amp:a,d:.05});P(b,"slitH",{at:at+.012,r:3*r,amp:a*.6,d:.03})},
  L(b,i){pa.air(b,{dur:.26,s:.1+.08*i},i)},
  H(b,i){P(b,"ocean",{from:.4+.9*i,r:.55,a:.4,len:.64,lp:1000,amp:1.1});each([.1,.27,.4,.49],(t,k)=>pa.discs(b,t,.25+.06*k,1));bubbles(b,8,.5,.4,.05,190,420)},
  l(b,i){const n=i>>1,r=[1,1.1,1.05,.92,1.14,1,1.18,.96][i];pa.hit(b,{s:.12+full[n],r},i);thump(b,120-12*n,.6,.05+.012*n);if(i&1)pa.skull(b,.06,.45,r);if(n===3)P(b,"tube",{r:.36*r,amp:.3,d:.2,lp:1800})},
  h(b,i){pa.hit(b,{s:[.65,.78,.72,.85,.68][i],r:[1,.9,1.08,.95,1.14][i]},i);pa.low(b,{s:.6,a:.8});pa.discs(b,.05,.45,5,.05);wave(b,{at:.03,a:.35,dur:.28,f:1300,g:260,drops:5});if(i&1)pa.skull(b,.16,.6,.9);if(i===4)pa.skull(b,.1,.5,1.2)},
  F(b,i){pa.hit(b,{s:1,r:[1,.88,1.1,.94][i]},i);pa.low(b,{s:1,a:1.2});thud(b,48,.8,.24);wave(b,{at:.05,a:.7,dur:.7,f:1500,g:200,drops:14});pa.discs(b,.08,.5,7,.055);P(b,"tube",{r:[.3,.27,.34,.25][i],amp:.6,d:.7,lp:2000});
    if(i===0)for(let k=0;k<5;k++)pa.skull(b,.4+k*.12,.6-.07*k,1-.04*k);if(i===1)pa.ring(b,{at:.1,n:-12,a:.5,d:.9});if(i===2){pa.low(b,{at:.34,s:.8,a:.6});pa.discs(b,.36,.4,4)}if(i===3)throat(b,98,92,.8,[380,340,760,700],.5,{at:.15,am:.1,ar:5,air:.12});drive(b,1.25)},
  C(b,i){P(b,"anvil2",{r:[.8,.7,.9,.75][i],amp:1,lp:4200,d:.3});P(b,"agoL",{r:[.7,.62,.8,.56][i],amp:.7,d:.3});pa.discs(b,.01,.9,5,.04);pa.low(b,{s:.5,a:.7});if(i&1)pa.skull(b,.07,.8,1.1)},
  say(b,i,j){if(j===0)throat(b,[104,112,98,108][i%4],[88,92,84,96][i%4],[.2,.16,.24,.18][i%4],[430,390,860,780],1,{am:.12,ar:9,air:.3});
    if(j===1){throat(b,[117,123,110,131][i%4],[104,110,98,117][i%4],.2,[330,300,760,700],1,{am:.05,ar:12,air:.12});breath(b,{at:.19,dur:.3,a:.15,v:[520,380,1000,800],amp:.8});if(i&1)pa.skull(b,.03,.3,1.1)};
    if(j===2){breath(b,{dur:.45,a:.6,v:[380,520,900,1200],amp:.6});throat(b,100,76,.5,[430,330,820,650],1,{at:.45,am:.25,ar:7,air:.5})}
    if(j===3){each([[0,87.3],[.0,130.8],[.42,98],[.42,146.8]],([t,f],k)=>throat(b,f*.97,f*(i%2?.945:1),.6,[360,560,740,950],k&1?.6:1,{at:t,am:.06,ar:4,air:.12}));wave(b,{at:.5,a:.35,dur:.9,f:1200,g:180,drops:14});P(b,"tube",{at:.42,r:.27,amp:.5,lp:1600})}},
  kit:{d(b,i){pa.skull(b,0,1,i?1.15:1)},t(b,i){P(b,"slitH",{r:i?1.3:1.5,amp:1});P(b,"tomL",{r:1.3,amp:.5,d:.1})},k(b,i){pa.discs(b,0,.9,2,.03);P(b,"anvil2",{r:i?.9:.8,amp:.5,d:.03,lp:3500})},c(b,i){pa.ring(b,{n:i?0:-5,d:.5});pa.discs(b,.03,.3)},B(b,i){pa.low(b,{s:.9});pa.hit(b,{s:.85,a:.6},i)}},
  /* a curtain of rings falls; the river takes it; one more judge knocks */
  path:[(b,{at,n,a,last})=>{pa.discs(b,at,.7*a,last?5:2,.035);P(b,"agoL",{at,r:note(n+12)/1047,amp:.6*a,d:last?.4:.12})},
    (b,{at,n,a,last})=>{const f=170+n*16;T(b,f,{at,g:f*1.9,k:.05,a:.01,d:.05,amp:a});P(b,"ocean",{at,from:.5+.1*n,r:.8,a:.05,len:last?.5:.12,lp:1700,amp:1.2*a})},
    (b,{at,n,a,last})=>{pa.skull(b,at,a,pow(2,n/12)*.75);if(last)P(b,"slitL",{at:at+.02,r:.8,amp:.8*a})}],
  sig:{
    /* the bucket swings on its handle, the whole moon goes out of it, and it rolls away */
    pa_bucket:{t:.25,p:[b=>{creak(b,{dur:.16,r0:60,r1:130,f:480,amp:.9});P(b,"flexS",{at:.02,r:.32,amp:.4,lp:1800})},b=>{wave(b,{at:.16,a:1,dur:.36,f:3000,g:380,drops:14});pa.ring(b,{at:.18,n:7,a:.35,d:.5})},b=>{M(b,300,WOOD,{at:.34,d:.08,amp:.9});pa.low(b,{at:.2,s:.6});each([.5,.62,.71,.78],(t,k)=>M(b,310+8*k,WOOD,{at:t,d:.04,amp:.6-.1*k}))}]},
    /* the water is pulled away, skulls lie dry and knock, then it all comes back */
    pa_lowtide:{t:.32,p:[b=>P(b,"ocean",{from:1,r:1.3,g:.5,k:.25,a:.02,len:.42,lp:2800,amp:1.3}),b=>{for(let k=0;k<6;k++)pa.skull(b,.14+k*.062,.55+.09*k,.8+.07*k)},b=>{pa.low(b,{at:.54,s:.9,a:1.1});wave(b,{at:.54,a:.7,dur:.4,f:1400,g:200,drops:8});pa.discs(b,.56,.4,4)}]},
    /* the staff is planted, wood grows through itself, silver leaves answer */
    pa_tree:{lead:1,p:[(b,i)=>{pa.low(b,{s:.9});P(b,"slitL",{r:.7,amp:1});pa.discs(b,.02,.6,4)},b=>{creak(b,{at:.1,dur:.5,r0:24,r1:95,f:260,amp:1});creak(b,{at:.2,dur:.4,r0:40,r1:130,f:520,amp:.5})},b=>each([0,7,12,16,19],(n,k)=>pa.ring(b,{at:.3+k*.075,n:n+(k&1?0:0),a:.4+.05*k,d:.5}))]},
    /* eight hundred miles: three rings of water, each lower and wider, nine skulls wake one by one */
    pa_sands:{ult:1,t:.8,dur:4,p:[b=>{P(b,"ocean",{from:0,r:.5,g:.9,k:.4,a:.5,len:.7,lp:1800,amp:1.4});throat(b,73.4,73.4,.9,[330,420,700,820],.7,{am:.08,ar:4,air:.12})},b=>each([.28,.62,1],(t,k)=>{wave(b,{at:t,a:.6+.25*k,dur:.5+.35*k,f:1900,g:240-50*k,drops:10+5*k});P(b,"agoL",{at:t,r:[.42,.35,.28][k],amp:.6,d:.8,lp:1700})}),b=>{pa.low(b,{at:.28,s:.8,a:.7});pa.low(b,{at:.62,s:.9,a:.9});pa.low(b,{at:1,s:1,a:1.5});thud(b,42,1,.36,1);for(let k=0;k<9;k++)pa.skull(b,1.1+k*.13,.7-.03*k,.72*pow(2,[0,2,4,7,9,12,14,16,19][k]/12));pa.discs(b,1.05,.6,8,.07)}],drive:1.3},
    /* sand runs, runs slower, stands */
    sw_sand:{t:.24,p:[b=>{N(b,4200,{g:900,k:.22,a:.02,h:.3,d:.08,amp:1,q:.8});N(b,3000,{dust:900,a:.02,h:.35,d:.05,amp:.7})},b=>{for(let k=0;k<11;k++)M(b,900-55*k,STONE,{at:.12+.36*pow(k/11,.6),d:.02,amp:.35+.03*k})},b=>{M(b,150,STONE,{at:.52,d:.18,amp:1.2});pa.low(b,{at:.52,s:.7});pa.discs(b,.55,.3,2)}]},
    /* he hums, and the river gets up and walks behind him */
    sw_carry:{p:[b=>throat(b,147,165,.5,[360,520,720,900],.7,{at:.3,am:.1,ar:5,air:.12}),b=>{for(let k=0;k<12;k++){const f=230+26*((k*5)%7);T(b,f*1.4,{at:.01+k*.06,g:f*2.6,k:.04,a:.004,d:.03,amp:1.2})}P(b,"ocean",{at:.4,from:2,r:.8,a:.3,len:.7,lp:1500,amp:.7})},b=>{each([0,.24,.48],t=>pa.low(b,{at:t,s:.2,a:.6}));pa.discs(b,.62,.5,5,.06);pa.ring(b,{at:.62,n:-5,a:.4,d:.4})}]},
    /* the ground thinks about it, then it swallows */
    sw_sink:{t:.3,p:[b=>{P(b,"slitH",{r:.8,amp:.8});N(b,700,{g:180,k:.2,type:"lp",a:.04,h:.3,d:.12,amp:.9})},b=>{for(let k=0;k<5;k++)T(b,170-18*k,{at:.1+k*.12,g:75-6*k,k:.05,a:.015,h:.02,d:.05,amp:1});N(b,520,{at:.12,a:.05,h:.45,d:.1,amp:.5,q:2,am:.9,ar:9})},b=>{T(b,120,{at:.72,g:320,k:.04,a:.01,d:.04,amp:.9});pa.low(b,{at:.7,s:.6,a:.6})}]}},
  want:"water hitHeavy bone slam moon splash curtain gong shieldBlock root bell swing swingHeavy wave bite leaf ult chain staff land bossSlam artDrum procHit selfGuard selfRush foeSlow ctlHold hitSteel frost",
  role:{bone(b,i){pa.skull(b,0,1,[1,.85,1.15][i%3]);pa.skull(b,[.07,.05,.09][i%3],.6,[1.2,1.1,.95][i%3])},
    moon(b,i){T(b,note(-12),{a:.05,h:.2,d:.3,amp:.5,vib:.01,vr:3});each([-5,2,7],(n,k)=>pa.ring(b,{at:k*.09,n:n+(i%2?5:0),a:.6,d:.6}));bubbles(b,5,.5,.3,.1,300,700)},
    swing(b,i){pa.air(b,{dur:.28,s:.25+.1*(i%3)},i)}}};

/* ===================================================== Tang Sanzang ===================================================== */
/* the ringed staff, the wooden fish, the bowl. Everything about him is round and holds its note, and when he is angry it is the bowl that says so */
const pr=HERO.priest={use:"wb3 sleigh2 tamb2 hbell3 vibB cabR frame hbell1",
  tint(b){const c=b.slice(),k=floor(.092*44100);for(let i=k;i<b.length;i++)b[i]+=.5*c[i-k]+(i>=2*k?.26*c[i-2*k]:0);body(b,[[587,9,.8],[1174,9,.4]]);hpf(b,150)},
  rings(b,at,a,n=3,gap=.028){for(let k=0;k<n;k++)P(b,k&1?"sleigh2":"tamb2",{at:at+k*gap,r:1+.09*k,amp:a*(1-.18*k),d:.09,hp:1800})},
  fish(b,at,a=1,r=1){P(b,"wb3",{at,r:.42*r,amp:a});M(b,430*r,WOOD,{at,d:.045,amp:a*.6})},
  hit(b,{at=0,a=1,s=.5,r=1}){pr.fish(b,at,a,(1.35-.55*s)*r);pr.rings(b,at+.004,a*(.3+.15*s),2+floor(3*s));const f=note(12-floor(12*s))*r;M(b,f,[[1,1,1],[2.72,.4,.5],[5.1,.15,.25]],{at,d:.06+.26*s,amp:a*(.3+.35*s),beat:.007})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){const f=note([-12,-10,-14,-7][i&3]);T(b,f*.94,{at,g:f,k:dur*.3,a:dur*.45,h:dur*.15,d:dur*.12,amp:a*.7,vib:.006,vr:5});T(b,f*2.01,{at,a:dur*.5,h:dur*.1,d:dur*.1,amp:a*.3});W(b,{at,dur,f:[900,1500-300*s,900],q:.8,pk:.55,amp:a*.5});const n=3+floor(5*s);for(let k=0;k<n;k++)P(b,k&1?"sleigh2":"tamb2",{at:at+dur*(.1+.62*k/n),r:.9+.1*((k+i)&3),amp:a*(.35+.05*k),d:.06,hp:1800})},
  mark(b,at,a,i=0){pr.ring(b,{at,n:[-5,-3,0][i%3],a:a*1.1,d:.4});pr.rings(b,at+.05,a*.6,6,.05);pr.fish(b,at+.16,a*.6,1.2)},
  low(b,{at=0,a=1,s=.5}){P(b,"frame",{at,r:1.2-.4*s,amp:a});T(b,note(-24),{at,a:.004,d:.12+.25*s,amp:a*.5})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"vibB",{at,r:f/879,amp:a*.7,d:d*2,a:.004});M(b,f,[[1,1,1],[2.71,.3,.6],[5.15,.12,.3]],{at,d:d*1.8,amp:a*.5,beat:.005})},
  tex(b,{at=0,a=1,dur=.2}){for(let k=0;k<4+dur*20;k++)P(b,"cabR",{at:at+dur*k/(4+dur*20),r:rr(.4,.55),len:.03,amp:a*rr(.4,.9),lp:5200});pr.rings(b,at+dur*.3,a*.2,2)},
  chant(b,at,f,dur,a,v=[520,360,900,760]){throat(b,f*.985,f,dur,v,a,{at,am:.08,ar:6,air:.14});throat(b,f*2.003,f*2,dur,[v[0]*1.1,v[1]*1.2,v[2]*1.5,v[3]*1.6],a*.35,{at:at+.01,am:.08,ar:6,air:.1})},
  L(b,i){pr.air(b,{dur:.22,s:.08*i},i)},
  H(b,i){pr.air(b,{dur:.62,s:.9,a:1},i);for(let k=0;k<6;k++)P(b,"sleigh2",{at:.1+.4*pow(k/6,.7),r:.8+.06*k,amp:.14+.06*k,d:.05})},
  l(b,i){const n=i>>1,r=[1,1.12,1.06,.94,1.12,1,1.19,1.06][i];pr.fish(b,0,1,r*(1.1-.08*n));pr.rings(b,.006,.32+.05*n,2+n);M(b,note([12,14,16,19][n]),[[1,1,1],[2.72,.3,.5]],{d:.05+.03*n,amp:.35+.08*n});if(i&1)P(b,"cabR",{at:.03,r:.5,len:.05,amp:.35});thump(b,190-15*n,.35,.03)},
  h(b,i){pr.hit(b,{s:[.65,.78,.7,.85,.74][i],r:[1,.89,1.12,.94,1.06][i]},i);pr.low(b,{s:.5,a:.7});pr.ring(b,{n:[0,-5,2,-3,4][i],a:.75,d:.25});pr.rings(b,.05,.4,4+(i&1),.035)},
  F(b,i){pr.hit(b,{s:1,r:[1,.9,1.1,.95][i]},i);pr.low(b,{s:1,a:1.1});P(b,"hbell1",{r:[.24,.21,.27,.2][i],amp:.9,d:1.1});pr.ring(b,{n:[-12,-17,-10,-12][i],a:.8,d:.7});pr.ring(b,{at:.02,n:[-5,-5,-3,0][i],a:.4,d:.6});pr.rings(b,.06,.5,7,.05);
    if(i===0)each([.34,.5,.62,.71,.78,.84],(t,k)=>pr.fish(b,t,.55-.06*k,1.1+.04*k));if(i===1)pr.chant(b,.2,note(-17),.8,.55);if(i===2)each([0,4,7,12],(n,k)=>pr.ring(b,{at:.3+k*.09,n,a:.35,d:.4}));if(i===3){pr.low(b,{at:.3,s:.8,a:.6});pr.rings(b,.32,.45,5)}drive(b,1.15)},
  C(b,i){P(b,"hbell3",{r:[.8,.72,.9,.66][i],amp:1,d:.35});pr.fish(b,0,.9,1.3);pr.rings(b,0,.8,4,.022);click(b,.6);pr.ring(b,{n:[12,7,14,9][i],a:.5,d:.3});if(i&1)pr.fish(b,.06,.7,1.7)},
  say(b,i,j){if(j===0)throat(b,[156,165,147,175][i%4],[139,147,131,156][i%4],[.18,.15,.22,.16][i%4],[[620,480,1300,1100],[450,380,1000,900],[560,560,1500,1350],[700,520,1200,1000]][i%4],1,{am:.06,ar:7,air:.35});
    if(j===1){throat(b,[262,277,247,294][i%4],[247,233,220,262][i%4],.13,[850,800,1500,1400],1,{am:.03,ar:14,air:.5});throat(b,[196,208,185,220][i%4],147,.2,[480,380,950,800],.6,{at:.16,am:.03,ar:6,air:.5})};
    if(j===2){pr.chant(b,0,note(-3),.32,.6,[650,500,1250,1050]);breath(b,{at:.34,dur:.25,a:.7,v:[500,800,1300,1700],amp:.8});pr.chant(b,.65,note(-5),.4,.5,[480,400,900,800]);each([0,.65],t=>pr.ring(b,{at:t,n:7,a:.35,d:.3}))}
    if(j===3){each([[0,-17],[.24,-17],[.44,-12],[.44,-5]],([t,n],k)=>pr.chant(b,t,note(n+(i%2&&k>1?2:0)),k>1?1.1:.18,k===3?.5:1,k&1?[420,560,820,950]:[600,440,1050,900]));P(b,"hbell1",{at:.44,r:.22,amp:.5});pr.rings(b,.44,.4,6,.06)}},
  kit:{d(b,i){pr.fish(b,0,1,i?1.5:1.35)},t(b,i){pr.fish(b,0,1,i?.8:.9);P(b,"frame",{r:1.5,amp:.5,d:.1})},k(b,i){pr.rings(b,0,.9,3,.018);P(b,"wb3",{r:i?.9:1,amp:.4})},c(b,i){pr.ring(b,{n:i?12:7,d:.35})},B(b,i){pr.low(b,{s:.9});pr.fish(b,0,.8,.7);pr.ring(b,{n:-12,a:.6,d:.3})}},
  /* a word that stands; something older under it; light runs upward */
  path:[(b,{at,n,a,last})=>{pr.chant(b,at,note(n-12),last?.26:.09,a);pr.fish(b,at,.6*a,1.2)},
    (b,{at,n,a,last})=>{const f=note(n-12);for(const q of[1,1.06])T(b,f*q,{at,g:f*q*.94,k:.2,a:.02,h:.03,d:last?.3:.09,amp:.6*a,fm:.6,fr:1.41});P(b,"cabR",{at,r:.35,len:.12,amp:.5*a})},
    (b,{at,n,a,last})=>{pr.ring(b,{at,n:n+12,a,d:last?.4:.12});N(b,note(n+36),{at,a:.01,d:.05,amp:.4*a,q:6})}],
  sig:{
    /* three knocks, a great bell comes down over somebody, the hum stays inside */
    priest_temple:{t:.36,p:[b=>each([0,.09,.18],(t,k)=>pr.fish(b,t,.7+.15*k,1.2-.08*k)),b=>{P(b,"hbell1",{at:.3,r:.26,amp:1.2,d:.9});M(b,note(-12),GONG,{at:.3,d:.5,amp:.6,beat:.006})},b=>{pr.low(b,{at:.3,s:.8});pr.rings(b,.34,.5,6,.04)}]},
    /* petals open like a chord that has time */
    priest_seat:{t:.16,w:.45,p:[b=>{W(b,{dur:.5,f:[500,1500,800],q:.8,pk:.6,amp:.6});pr.rings(b,0,.3,2)},b=>each([-5,0,4,7,11,14],(n,k)=>{const f=note(n);T(b,f*.97,{at:.05+k*.08,g:f,k:.05,a:.05,h:.12,d:.3,amp:.45});pr.ring(b,{at:.07+k*.08,n,a:.35,d:.4})}),b=>{pr.low(b,{at:.05,s:.4,a:.5});pr.low(b,{at:.45,s:.6,a:.8})}]},
    /* a gold hoop turns on the table faster and faster, and closes */
    priest_circlet:{t:.14,p:[b=>{let t=0;for(let k=0;k<14;k++){M(b,note(19)*(1+.004*k),[[1,1,1],[2.72,.4,.5]],{at:t,d:.04,amp:.4+.03*k});t+=.055*pow(.88,k)}},b=>{T(b,note(24),{at:.36,g:note(31),k:.12,a:.03,h:.18,d:.04,amp:.5,am:.35,ar:9});P(b,"vibB",{at:.36,r:2.67,amp:.6,am:.35,ar:9,d:.3})},(b,i)=>{P(b,"hbell3",{at:.6,r:.9,amp:.9,d:.2});pr.fish(b,.6,.9,1.4);pr.low(b,{at:.6,s:.4,a:.5})}]},
    /* five syllables nobody has to understand, a knock on each, and the last one stands in the room */
    priest_sutra:{dur:3,p:[b=>each([0,.33,.66,1,1.33,1.66,2.02],(t,k)=>pr.fish(b,t,.45+.07*k,1.15)),b=>each([[0,-12],[.33,-12],[.66,-10],[1,-12],[1.33,-15],[1.66,-12],[2.02,-5]],([t,n],k)=>pr.chant(b,t,note(n),k===6?.7:.24,k===6?1.1:.75,[[600,420,1050,850],[350,520,900,1200],[480,480,1600,1500],[650,500,1100,900],[420,600,820,1050],[560,420,1500,1300],[380,560,760,980]][k])),b=>{pr.ring(b,{at:2.02,n:-5,a:.6,d:.7});pr.low(b,{at:2.02,s:.5,a:.7})}]},
    /* light comes down leaf by leaf, a hall of voices opens its mouth, the great bell */
    priest_lotus:{ult:1,t:.5,dur:4.4,p:[b=>{for(let k=0;k<22;k++)pr.ring(b,{at:.02+k*.031,n:[24,21,19,16,14,12,9,7,4,2,0][k%11]+(k>10?5:0),a:.25+.025*k,d:.2})},b=>each([-24,-12,-5,0,4],(n,k)=>pr.chant(b,.62+k*.05,note(n),1.5,k?.55:.9,[420,640,850,1100])),b=>{P(b,"hbell1",{at:.72,r:.18,amp:1.4});pr.low(b,{at:.72,s:1,a:1.4});pr.ring(b,{at:.72,n:-24,a:.9,d:1.2});pr.fish(b,.72,1,.6);pr.rings(b,.8,.5,10,.08)}],drive:1.2},
    /* page after page after page, the voice does not go up or down, someone runs */
    priest_sermon:{t:.35,p:[b=>paper(b,{n:5,a:.8,gap:.06,f:2600}),b=>{for(let k=0;k<9;k++)pr.chant(b,.06+k*.07,note(k===8?-14:-12),.05,.8,k&1?[380,420,1400,1300]:[620,500,1000,900])},b=>{for(let k=0;k<6;k++)thump(b,140+14*k,.6-.05*k,.025,.72+k*.055);pr.fish(b,.7,.9,.9)}]},
    /* a match, a small flame, one note that does not go out */
    priest_lamp:{p:[b=>{N(b,3400,{a:.004,d:.05,amp:.9,q:1});N(b,700,{at:.04,g:1500,k:.05,type:"lp",a:.02,h:.1,d:.14,amp:.8})},b=>{const f=note(12);T(b,f,{at:.12,a:.08,h:.55,d:.2,amp:.6,vib:.004,vr:5});T(b,f*1.004,{at:.12,a:.1,h:.5,d:.2,amp:.5});T(b,f*1.5,{at:.24,a:.1,h:.4,d:.2,amp:.3})},b=>{pr.ring(b,{at:.12,n:0,a:.4,d:.5});pr.rings(b,.6,.3,4,.05);pr.low(b,{at:.1,s:.3,a:.5})}]},
    /* the same knock comes back three times, always a little closer */
    priest_guilt:{t:.24,p:[(b,i)=>{pr.fish(b,0,.45,.95);pr.fish(b,.19,.7,.9);pr.fish(b,.38,1.1,.82)},b=>{for(const q of[1,1.059,1.41])T(b,note(-12)*q,{at:.08,g:note(-12)*q*.92,k:.4,a:.2,h:.22,d:.12,amp:.5});P(b,"vibB",{at:.36,r:.32,amp:.7,rev:1,len:.3})},b=>{pr.low(b,{at:.38,s:.7});P(b,"hbell1",{at:.38,r:.2,amp:.6,d:.5,lp:1500})}]}},
  want:"sutra woodfish ringstaff bellSmall bell slam gust lotus page gong water bossSlam beads drain lantern ward glassBreak stamp munch hitHeavy hitSteel swing swingHeavy ult artDrum procHit selfGuard selfRush foeWeak ctlFear paper hollow",
  role:{woodfish(b,i){pr.fish(b,0,1,[1,1.12,.9][i%3])},ringstaff(b,i){pr.rings(b,0,.9,[4,5,3][i%3],[.03,.024,.04][i%3]);pr.fish(b,0,.45,1.2)},beads(b,i){for(let k=0;k<6;k++){P(b,"wb3",{at:k*.034+rr(0,.008),r:rr(1.1,1.4),amp:rr(.4,.8),d:.02});P(b,"cabR",{at:k*.034,r:.55,len:.03,amp:.5})}},
    sutra(b,i){pr.chant(b,0,note([-12,-10,-14][i%3]),.5,1);pr.ring(b,{n:[0,2,-2][i%3],a:.4,d:.5});pr.fish(b,0,.6)},
    bellSmall(b,i){P(b,"hbell3",{r:[.9,1.02,.8][i%3],d:.4});pr.rings(b,0,.2,2)}}};

/* ===================================================== Erlang Shen ===================================================== */
/* a gold bow and a three-pointed spear: the string bends down after the shot, a feather flutters, a point goes into wood. A hound, and a horn far off */
const hu=HERO.hunter={use:"dan1 danX4 bala triM tumba saxT anvil3 dan2 clap2",
  tint(b){hpf(b,320);body(b,[[1850,3,.9],[830,4,.4]]);const c=b.slice(),k=floor(.155*44100);for(let i=k;i<b.length;i++)b[i]+=.3*c[i-k]},
  string(b,at,a=1,r=1,d=.16){P(b,"dan1",{at,r:1.25*r,g:.8*r,k:.045,d,amp:a});P(b,"danX4",{at,r:1.1*r,amp:a*.5,d:.04});T(b,250*r,{at,g:150*r,k:.03,d:d*.55,amp:a*.5})},
  feather(b,at,a,dur,f=2600){N(b,f,{at,g:f*.62,k:dur*.6,a:.008,h:dur*.35,d:dur*.25,amp:a,q:2.2,am:.4,ar:17})},
  hit(b,{at=0,a=1,s=.5,r=1}){P(b,"bala",{at,r:(.95-.5*s)*r,amp:a,d:.05+.08*s});P(b,"triM",{at:at+.002,r:(.95-.35*s)*r,amp:a*.3,d:.03+.1*s});hu.string(b,at+.006,a*(.35+.35*s),(1.2-.5*s)*r,.07+.16*s);N(b,2100*r,{at,d:.008,amp:a*.7,q:1.2})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){const f=[3000,2600,3400,2300][i&3]*(1-.35*s);N(b,f,{at,g:f*.5,k:dur*.5,a:dur*.12,h:dur*.3,d:dur*.18,amp:a,q:2.6,am:.55+.2*s,ar:46-16*s});T(b,1500-400*s,{at,g:900-300*s,k:dur*.4,a:dur*.15,h:dur*.3,d:dur*.12,amp:a*.12,vib:.02,vr:24})},
  low(b,{at=0,a=1,s=.5}){P(b,"tumba",{at,r:1.5-.6*s,amp:a});thump(b,118-48*s,a*.5,.04+.08*s,at)},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n+12);P(b,"dan2",{at,r:f/830,amp:a*.8,d:d*1.3});M(b,f*2,[[1,1,1],[2.7,.2,.3]],{at,d:d*.6,amp:a*.2})},
  tex(b,{at=0,a=1,dur=.2}){for(let k=0;k<2+dur*8;k++)hu.feather(b,at+dur*k/(2+dur*8),a*rr(.4,.8),.07,rr(2200,3600));for(let k=0;k<3;k++)P(b,"clap2",{at:at+dur*rr(0,1),r:rr(1.2,1.8),amp:a*.25,d:.012})},
  horn(b,at,f,dur,a=1){P(b,"saxT",{at,r:f/349,a:.05,h:dur*.6,d:dur*.2,lp:1300,amp:a*.8});blow(b,f,{at,dur,amp:a*.55,from:.94});T(b,f*1.5,{at,a:.08,h:dur*.5,d:.08,amp:a*.12})},
  dog(b,at,a=1,r=1){throat(b,[330*r][0],170*r,.085,[620,900,1500,1900],a,{at,am:.7,ar:62,air:.7});N(b,900*r,{at,d:.02,amp:a*.6,q:1})},
  mark(b,at,a,i=0){hu.string(b,at,a*1.1,[.62,.7,.56][i%3],.3);hu.feather(b,at+.06,a*.9,.26,[2500,2900,2200][i%3]);P(b,"triM",{at,r:.9,amp:a*.3,d:.12})},
  L(b,i){hu.string(b,0,.6,[1.3,1.45,1.2,1.6,1.1][i],.07);hu.feather(b,.02,.7,.14,[2800,3200,2500,3500,2200][i])},
  H(b,i){for(let k=0;k<7;k++)P(b,"clap2",{at:.05+.42*pow(k/7,.8),r:.9+.06*k,amp:.16+.03*k,d:.01});T(b,110+12*i,{g:235+20*i,k:.35,a:.2,h:.22,d:.03,amp:.5,am:.5,ar:36});W(b,{dur:.6,f:[400,1100,1900],pk:.8,q:1.4,amp:.35})},
  l(b,i){const n=i>>1,r=[1,1.13,1.08,.93,1.19,1.02,1.27,1.12][i];P(b,"bala",{r:(1.15-.1*n)*r,amp:1,d:.05+.015*n});N(b,2400*r,{d:.007,amp:.8,q:1.2});hu.string(b,.004,.5+.1*n,(1.5-.1*n)*r,.06+.02*n);P(b,"triM",{r:1*r,amp:.18+.05*n,d:.03});if(i&1)hu.feather(b,.03,.4,.09,3000*r);if(n>1)thump(b,150-20*n,.45,.035)},
  h(b,i){hu.hit(b,{s:[.65,.78,.72,.86,.7][i],r:[1,.89,1.12,.95,1.05][i]},i);hu.string(b,0,.9,[.72,.64,.8,.58,.7][i],.3);hu.low(b,{s:.55,a:.8});P(b,"anvil3",{r:[.7,.8,.62,.75,.88][i],amp:.35,d:.12});if(i&1)hu.feather(b,.08,.5,.22,2100);if(i===4)hu.string(b,.09,.5,1.1,.12)},
  F(b,i){hu.hit(b,{s:1,r:[1,.88,1.1,.95][i]},i);hu.string(b,0,1.1,[.5,.44,.56,.47][i],.6);hu.low(b,{s:1,a:1.1});thud(b,52,.8,.18);P(b,"anvil3",{r:[.45,.4,.5,.42][i],amp:.5,d:.4});
    if(i===0)hu.horn(b,.18,note(-5),.7,.6);if(i===1)each([.35,.5],(t,k)=>hu.dog(b,t,.6,1-.08*k));if(i===2)each([0,7,12,19],(n,k)=>hu.ring(b,{at:.14+k*.07,n:n-12,a:.5,d:.4}));if(i===3)for(let k=0;k<6;k++)hu.feather(b,.12+k*.09,.5-.05*k,.1,3200-260*k);drive(b,1.2)},
  C(b,i){P(b,"anvil3",{r:[1.15,1,1.3,.92][i],amp:1,d:.25});P(b,"triM",{r:.8,amp:.6,d:.25});hu.string(b,0,.9,[1.1,.95,1.25,.85][i],.2);P(b,"bala",{r:.7,amp:.8});hu.ring(b,{at:.01,n:[7,12,4,9][i],a:.4,d:.3});if(i&1)hu.feather(b,.05,.6,.16,3600)},
  say(b,i,j){if(j===0)throat(b,[132,146,124,138][i%4],[118,120,112,126][i%4],[.09,.12,.08,.1][i%4],[[700,620,1150,1050],[560,500,900,850],[760,700,1300,1150],[480,440,1600,1500]][i%4],1,{am:.1,ar:20,air:.6});
    if(j===1)throat(b,[190,205,176,198][i%4],[140,150,132,138][i%4],.17,[720,600,1250,1050],1,{am:.2,ar:26,air:.7});
    if(j===2){throat(b,150,112,.2,[600,460,1050,900],1,{am:.3,ar:17,air:.6});breath(b,{at:.24,dur:.3,a:.3,v:[600,460,1300,1000],amp:.8});hu.dog(b,.7,.35,.75);throat(b,300,240,.25,[500,420,1300,1100],.4,{at:.85,am:.1,ar:20,air:.4})}
    if(j===3){hu.horn(b,0,note(-12),.42,1);hu.horn(b,.38,note([-5,-3][i%2]),1.05,1.2);each([.95,1.1,1.34],(t,k)=>hu.dog(b,t,.8,1.06-.05*k));throat(b,150,[196,185][i%2],.4,[620,760,1050,1250],.6,{at:.4,am:.1,ar:18,air:.4})}},
  kit:{d(b,i){P(b,"bala",{r:i?1.25:1.1,d:.04});N(b,2400,{d:.006,amp:.5})},t(b,i){hu.string(b,0,1,i?.85:.72,.16);P(b,"tumba",{r:1.5,amp:.6,d:.08})},k(b,i){P(b,"clap2",{r:i?1.1:1.3});P(b,"triM",{r:1.1,amp:.3,d:.02})},c(b,i){hu.ring(b,{n:i?7:0,d:.35})},B(b,i){hu.low(b,{s:.9});hu.string(b,0,.8,.5,.3);hu.hit(b,{s:.8,a:.5},i)}},
  /* claws on stone and a short bark; the string alone, tighter; powder in a jar */
  path:[(b,{at,n,a,last})=>{if(last)hu.dog(b,at,a,.9+.03*n);else{hu.feather(b,at,.8*a,.07,2200+130*n);P(b,"clap2",{at,r:1.2+.05*n,amp:.6*a,d:.015})}},
    (b,{at,n,a,last})=>hu.string(b,at,a,pow(2,(n-8)/12),last?.35:.09),
    (b,{at,n,a,last})=>{M(b,note(n),CLAY,{at,d:.06,amp:.7*a});N(b,1800,{at,g:300,k:.02,type:"lp",d:last?.12:.03,amp:a});if(last)crackle(b,.7*a,.15,at+.02,2200,300)}],
  sig:{
    /* a net leaves the hand, forty knots, it is pulled tight */
    hunter_net:{t:.36,p:[b=>{W(b,{dur:.36,f:[900,2600,1200],pk:.45,q:1.2,wob:.35,wr:15});W(b,{at:.03,dur:.3,f:[300,800,400],q:.9,amp:.5})},b=>{for(let k=0;k<13;k++)P(b,k&1?"clap2":"danX4",{at:.12+.24*pow(k/13,.8),r:1.1+.08*((k*5)%7),amp:.35+.02*k,d:.018})},(b,i)=>{creak(b,{at:.36,dur:.14,r0:60,r1:210,f:780,amp:1});hu.string(b,.5,.9,.7,.2);hu.low(b,{at:.5,s:.5})}]},
    /* two fingers in the mouth, claws on the floor, he has it already */
    hunter_hound:{t:.24,p:[b=>{T(b,1500,{g:2350,k:.045,a:.012,h:.07,d:.02,amp:.8,vib:.02,vr:30});T(b,2350,{at:.13,g:1700,k:.05,a:.01,h:.06,d:.02,amp:.8});N(b,2200,{a:.02,h:.18,d:.03,amp:.12,q:4})},b=>{hu.dog(b,.3,1,1);hu.dog(b,.43,.9,.9);hu.dog(b,.66,1.1,1.08)},b=>{for(let k=0;k<6;k++)P(b,"clap2",{at:.2+k*.03,r:1.5,amp:.3,d:.01});N(b,1500,{at:.72,d:.02,amp:1});hu.low(b,{at:.72,s:.4,a:.8})}]},
    /* the same whistle an octave deeper, bones stretch, and what lands is no longer a small dog */
    hunter_tall:{t:.48,p:[b=>{T(b,750,{g:1180,k:.07,a:.012,h:.1,d:.03,amp:.7,vib:.02,vr:20});creak(b,{at:.08,dur:.36,r0:40,r1:120,f:420,amp:.8})},(b,i)=>{throat(b,96,58,.5,[360,430,1150,980],1.1,{at:.1,am:.85,ar:26,air:.7});hu.dog(b,.62,1.1,.5);hu.dog(b,.8,.9,.46)},b=>{hu.low(b,{at:.46,s:1,a:1.4});thud(b,46,1,.24,.46);for(let k=0;k<5;k++)P(b,"clap2",{at:.46+k*.018,r:.8,amp:.4,d:.02});hu.horn(b,.5,note(-12),.4,.5)}],drive:1.15},
    /* a string over water, the point goes in, the river comes up */
    hunter_river:{t:.27,p:[(b,i)=>{hu.string(b,0,1,.9,.3);hu.feather(b,.02,.7,.18,3000)},b=>{T(b,520,{at:.2,g:140,k:.05,a:.003,d:.06,amp:1});wave(b,{at:.22,a:.9,dur:.45,f:3600,g:600,drops:16})},b=>{hu.low(b,{at:.22,s:.7});hu.ring(b,{at:.3,n:0,a:.4,d:.5});hu.ring(b,{at:.36,n:7,a:.35,d:.5})}]},
    /* ten thin beams run up a ladder, the horn, and the third eye is wide open */
    hunter_volley:{ult:1,t:.72,dur:4,p:[b=>{hu.horn(b,0,note(-12),.5,.7);T(b,note(0),{a:.3,g:note(12),k:.35,h:.4,d:.04,amp:.25})},b=>{for(let k=0;k<10;k++){const f=note([0,2,4,7,9,12,14,16,19,24][k]+12);T(b,f*1.7,{at:.06+k*.092,g:f,k:.014,d:.06,amp:.55});hu.string(b,.06+k*.092,.4,1.2+.06*k,.05)}for(const n of[12,19,24,28])T(b,note(n),{at:1.02,a:.02,h:.5,d:.35,amp:.3,vib:.006,vr:6})},b=>{hu.low(b,{at:1.02,s:1,a:1.4});thud(b,50,1,.26,1.02);P(b,"anvil3",{at:1.02,r:.38,amp:.8,d:.6});hu.string(b,1.02,1,.42,.8);hu.horn(b,1.1,note(-5),1.1,.8)}],drive:1.25},
    /* the arrow goes into the floor and the floor stops being water */
    hunter_ice:{lead:1,p:[(b,i)=>{hu.string(b,0,1,.8,.18);P(b,"bala",{at:.06,r:.7,amp:.9})},b=>ice(b,{at:.09,dur:.4,n:18,a:.9}),b=>{hu.low(b,{at:.09,s:.5});T(b,1250,{at:.5,g:620,k:.06,a:.004,h:.05,d:.1,amp:.4});hu.ring(b,{at:.5,n:12,a:.4,d:.4})}]},
    /* a cloak becomes feathers, somebody is very high up already */
    hunter_hawk:{p:[b=>{for(let k=0;k<7;k++)W(b,{at:k*.062-.0,dur:.1,f:[260,1000+130*k,380],pk:.35,q:.8,amp:.9-.06*k})},b=>{T(b,2500,{at:.32,g:1750,k:.16,a:.015,h:.14,d:.08,amp:.5,vib:.03,vr:34});throat(b,1250,860,.22,[2300,1900,3400,2900],.8,{at:.32,am:.5,ar:70,air:.6})},b=>{W(b,{at:.3,dur:.5,f:[1600,3200,2200],pk:.3,q:1.6,amp:.5});hu.low(b,{at:.02,s:.4,a:.6});hu.feather(b,.6,.5,.2,2600)}]},
    /* a disc of polished bronze turns, finds a face, and shows it */
    hunter_mirror:{t:.2,p:[b=>{for(let k=0;k<8;k++)M(b,note(12)*(1+.02*k),PLATE,{at:.045*k,d:.05,amp:.25+.05*k})},b=>{for(const n of[0,7,12,14])T(b,note(n+12),{at:.34,g:note(n+12)*1.003,a:.012,h:.2,d:.3,amp:.4,vib:.012,vr:8});N(b,5200,{at:.34,a:.01,h:.1,d:.2,amp:.25,q:2})},b=>{hu.low(b,{at:.34,s:.6});P(b,"anvil3",{at:.34,r:.6,amp:.6,d:.3});M(b,420,GLASS,{at:.36,d:.3,amp:.3})}]}},
  want:"bite slam arrowHit hound eye gust splash bow bowHeavy growl hitSteel chain trap glassBreak glassShot bowGold staffGrow swingHeavy gong hitHeavy swing leap land ult artDrum procHit selfRush foeWeak ctlFreeze munch clone fire water",
  role:{bow(b,i){hu.string(b,0,1,[1.3,1.15,1.5][i%3],.1);hu.feather(b,.02,.6,.12,[3000,2600,3400][i%3])},bowHeavy(b,i){hu.string(b,0,1.2,[.75,.66,.84][i%3],.34);hu.feather(b,.02,.8,.24,2200);hu.low(b,{s:.4,a:.6})},bowGold(b,i){hu.string(b,0,1,[.9,1][i%2],.4);each([0,7,12],(n,k)=>hu.ring(b,{at:.02+k*.03,n,a:.5,d:.45}));hu.feather(b,.03,.6,.3,3300)},
    arrowHit(b,i){P(b,"bala",{r:[.85,.95,.75][i%3],d:.09});N(b,1900,{d:.01,amp:.9});T(b,190,{at:.01,g:160,k:.05,d:.07,amp:.4,am:.9,ar:44})},hound(b,i){hu.dog(b,0,1,[1,.92,1.08][i%3]);hu.dog(b,.13,.8,[.9,1.02,.95][i%3])},growl(b,i){throat(b,[92,104,84][i%3],[70,76,64][i%3],.42,[380,460,1300,1100],1,{am:.9,ar:29,air:.7})},bite(b,i){N(b,1700,{d:.012,amp:1});P(b,"clap2",{r:.7,amp:.8});hu.dog(b,.05,.5,[1.1,1,1.2][i%3])}}};

/* ===================================================== Judge Cui ===================================================== */
/* brush, book and seal: wet ink, dry paper, and a stamp that ends every sentence. Behind the shelves the clerks whisper, and somebody carries chains */
const wl=HERO.warlock={use:"cajB bd2 brake2 tube treeM wb2 cajS frameS",
  tint(b){lpf(b,3300);body(b,[[290,3,.9],[740,5,.6]]);const c=b.slice();for(let i=0;i<b.length;i++)b[i]=c[i]*(1-.35*max(0,sin(i*.0011)))},
  ink(b,at,a=1,r=1){T(b,240*r,{at,g:610*r,k:.03,a:.004,d:.03,amp:a*.7});N(b,1300*r,{at,g:500*r,k:.03,a:.004,d:.03,amp:a*.6,q:1.4});T(b,420*r,{at:at+.035,g:820*r,k:.02,a:.003,d:.016,amp:a*.35})},
  hair(b,at,dur,a=1,f=2100){N(b,f,{at,g:f*.6,k:dur*.6,a:dur*.25,h:dur*.35,d:dur*.18,amp:a,q:.9,am:.5,ar:27});N(b,f*2.2,{at,dust:380,a:dur*.2,h:dur*.4,d:dur*.15,amp:a*.5,q:1})},
  stamp(b,at,a=1,s=.5){P(b,"cajB",{at,r:1.25-.5*s,amp:a});P(b,"wb2",{at,r:.5-.16*s,amp:a*.6,lp:1500});N(b,620-250*s,{at,type:"lp",d:.02+.03*s,amp:a});N(b,2600,{at:at+.012,d:.02+.02*s,amp:a*.25,q:.8})},
  hit(b,{at=0,a=1,s=.5,r=1}){wl.stamp(b,at,a,s);wl.ink(b,at+.012,a*(.6-.25*s),(1.15-.5*s)*r);W(b,{at:at+.02,dur:.08+.12*s,f:[1500,2900*r,1300],pk:.3,q:.9,amp:a*.3})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){wl.hair(b,at,dur,a*(1-.4*s),[2100,1750,2500,1900][i&3]*(1-.35*s));if(s>.4){W(b,{at,dur,f:[160,520,200],q:.9,pk:.6,amp:a});for(let k=0;k<4;k++)W(b,{at:at+dur*(.15+.17*k),dur:.07,f:[1300,2500,1200],pk:.3,q:1,amp:a*.35})}},
  low(b,{at=0,a=1,s=.5}){P(b,"bd2",{at,r:1.15-.45*s,amp:a,lp:900});T(b,98-36*s,{at,g:44,k:.09,a:.004,d:.06+.14*s,amp:a*.6})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n-12);P(b,"tube",{at,r:f/525,amp:a*.8,d:d*2,lp:1900});for(const[q,k]of[[1,1],[1.19,.5],[2.42,.3]])T(b,f*q,{at,g:f*q*.985,k:.4,a:.006,d:d*1.2,amp:a*.35*k})},
  chains(b,at,a,dur,r=1){for(let k=0;k<4+dur*14;k++)P(b,"treeM",{at:at+dur*rr(0,1),from:rr(0,.5),r:rr(.28,.42)*r,len:.05,d:.025,amp:a*rr(.4,1),lp:3400})},
  tex(b,{at=0,a=1,dur=.2}){for(let k=0;k<3+dur*12;k++)W(b,{at:at+dur*k/(3+dur*12),dur:rr(.05,.09),f:[1200,rr(2100,3300),1000],pk:.3,q:1,amp:a*rr(.4,.8)})},
  clerks(b,at,dur,a){const n=floor(dur/.055);for(let k=0;k<n;k++){const v=[[420,480,1500,1700],[650,600,1100,1000],[330,360,2000,1900],[520,700,900,1200]][(k*7+3)%4];breath(b,{at:at+k*.055+rr(0,.02),dur:.055,a:.3,v,amp:a*rr(.5,1),q:7})}},
  mark(b,at,a,i=0){wl.stamp(b,at+.03,a*.8,.3);wl.stamp(b,at+.15,a*.5,.15);wl.tex(b,{at:at+.05,a:a*.8,dur:.3});wl.ring(b,{at:at+.03,n:[-1,0,-4][i%3],a:a*.4,d:.25})},
  L(b,i){wl.hair(b,0,.2,1,[2100,2500,1800,2300,2000][i]);if(i&1)wl.ink(b,.1,.2,1.3)},
  H(b,i){wl.hair(b,0,.5,.8,[1200,1400,1050,1300][i]);W(b,{dur:.6,f:[110,420,160],q:.9,pk:.72,amp:1});wl.tex(b,{at:.14,a:.35,dur:.3})},
  l(b,i){const n=i>>1,r=[1,1.15,1.08,.92,1.2,1,1.28,1.08][i];wl.ink(b,0,.9,r);P(b,"cajS",{r:(1.35-.12*n)*r,amp:.7+.08*n});N(b,1500,{type:"lp",d:.01,amp:.6});if(i&1)wl.hair(b,.02,.08,.6,2600);if(n>0)W(b,{at:.03,dur:.06+.02*n,f:[1500,2900,1300],pk:.3,q:1,amp:.25+.1*n});if(n>1)wl.stamp(b,.01,.45+.15*n,.15*n)},
  h(b,i){wl.stamp(b,0,1.1,[.6,.75,.85,.7,.9][i]);wl.low(b,{s:.55,a:.8});wl.ink(b,.03,.55,[.8,.7,.9,.6,.75][i]);wl.tex(b,{at:.04,a:.35,dur:.12});if(i&1)wl.ring(b,{at:.01,n:[0,0,0,-4,0][i],a:.4,d:.2});if(i===4)wl.chains(b,.06,.6,.2)},
  F(b,i){wl.stamp(b,0,1.3,1);wl.low(b,{s:1,a:1.2});thud(b,44,.9,.22);P(b,"tube",{r:[.25,.22,.28,.21][i],amp:1,d:1.1,lp:1500});for(const q of[1,1.19])T(b,note(-24)*q,{g:note(-24)*q*.97,k:.5,a:.004,d:.55,amp:.4});wl.tex(b,{at:.08,a:.45,dur:.5});
    if(i===0)wl.clerks(b,.3,.7,.6);if(i===1)wl.chains(b,.18,.8,.7);if(i===2){wl.stamp(b,.26,.7,.6);wl.stamp(b,.44,.45,.5)}if(i===3){wl.ink(b,.2,.6,.55);wl.ink(b,.32,.4,.7);wl.hair(b,.34,.4,.4,1500)}drive(b,1.35)},
  C(b,i){P(b,"brake2",{r:[.55,.48,.62,.52][i],amp:.9,d:.22,lp:3000});wl.stamp(b,0,1.2,.8);P(b,"frameS",{r:.7,amp:.6});wl.ring(b,{n:[12,9,14,7][i],a:.5,d:.25});W(b,{at:.03,dur:.16,f:[1800,3800,1500],pk:.2,q:.8,amp:.5});if(i&1)wl.stamp(b,.085,.6,.4)},
  say(b,i,j){if(j===0)throat(b,[118,126,110,132][i%4],[110,104,106,112][i%4],[.14,.2,.12,.16][i%4],[[330,340,1000,950],[500,380,1300,1000],[300,290,850,820],[420,460,1700,1600]][i%4],1,{am:.3,ar:21,air:.5});
    if(j===1)throat(b,[170,182,160,188][i%4],[125,130,116,122][i%4],.26,[420,360,1900,1500],1,{am:.4,ar:33,air:.6});
    if(j===2){wl.clerks(b,0,.4,.8);throat(b,112,88,.45,[400,320,950,800],1,{at:.45,am:.5,ar:15,air:.7})}
    if(j===3){wl.clerks(b,0,.5,.7);each([0,.2,.4],(t,k)=>wl.stamp(b,t,.4+.2*k,.3+.2*k));for(const q of[1,1.5])throat(b,87*q,[82,92][i%2]*q,.9,[560,360,850,720],q>1?.6:1.2,{at:.5,am:.35,ar:18,air:.3});P(b,"tube",{at:.5,r:.21,amp:.8,lp:1300})}},
  kit:{d(b,i){P(b,"cajS",{r:i?1.6:1.4});wl.ink(b,0,.4,1.3)},t(b,i){wl.stamp(b,0,1,i?.35:.45)},k(b,i){P(b,"wb2",{r:i?.62:.55,lp:2600});W(b,{dur:.05,f:[1500,3000,1400],pk:.3,q:1,amp:.4})},c(b,i){wl.ring(b,{n:i?12:7,d:.35})},B(b,i){wl.low(b,{s:.9});wl.stamp(b,0,1,.9)}},
  /* the brush counts; the clerks whisper and carry chains; a small seal, then a larger one */
  path:[(b,{at,n,a,last})=>{wl.ink(b,at,a,pow(2,(n-4)/12));wl.hair(b,at,last?.2:.06,.6*a,1700+90*n)},
    (b,{at,n,a,last})=>{wl.clerks(b,at,last?.28:.1,.9*a);wl.chains(b,at,.6*a,last?.25:.05,pow(2,(n-6)/12))},
    (b,{at,n,a,last})=>{wl.stamp(b,at,a,last?.7:.25);wl.ring(b,{at,n,a:.45*a,d:last?.35:.1})}],
  sig:{
    /* one stroke down, one stroke across, and the ink is still wet */
    warlock_strokes:{t:.32,p:[b=>{wl.hair(b,0,.16,1.2,2300);wl.hair(b,.2,.2,1.2,1600)},b=>{wl.ink(b,.12,1,1.1);wl.ink(b,.36,1.1,.8);each([.48,.58,.72],(t,k)=>T(b,330-40*k,{at:t,g:700-60*k,k:.02,a:.003,d:.02,amp:.6}))},b=>{wl.stamp(b,.14,.7,.3);wl.stamp(b,.38,1,.5)}]},
    /* an ox breathes, two iron points go into the floor, chains follow */
    warlock_fork:{t:.13,p:[b=>{throat(b,78,62,.24,[340,280,760,640],1.1,{am:.9,ar:25,air:1});N(b,480,{a:.04,h:.1,d:.06,amp:.7,q:1.3})},b=>{each([.26,.3],(t,k)=>{P(b,"brake2",{at:t,r:.42-.05*k,amp:1,d:.35,lp:2600});M(b,190-20*k,PLATE,{at:t,d:.3,amp:.5})});wl.chains(b,.34,1,.5)},b=>{wl.low(b,{at:.26,s:.95,a:1.1});wl.stamp(b,.26,.8,.7)}]},
    /* somebody's breath goes the wrong way, and the clerks write along */
    warlock_breath:{t:.1,p:[b=>{for(let k=0;k<3;k++)breath(b,{at:k*.6,dur:.5,a:.75,v:[420,620,1300,1100],amp:.9});W(b,{dur:1.9,f:[180,520,150],pk:.5,q:1.2,wob:.25,wr:5,amp:.8})},b=>{for(let k=0;k<8;k++)T(b,170+22*k,{at:.1+k*.22,g:320+40*k,k:.12,a:.03,h:.06,d:.08,amp:.35,am:.4,ar:9});wl.clerks(b,.2,1.5,.45)},b=>{wl.low(b,{s:.5,a:.7});wl.ring(b,{at:.05,n:-7,a:.35,d:1.2})}],dur:2.2},
    /* a large, slow drop that gathers itself, and falls on the page */
    warlock_notice:{p:[b=>{T(b,60,{g:120,k:.3,a:.15,h:.22,d:.04,amp:.8,am:.6,ar:11});N(b,300,{g:900,k:.3,a:.2,h:.18,d:.04,amp:.6,q:1.6,am:.5,ar:11})},b=>{for(let k=0;k<6;k++)T(b,130+30*k,{at:.05+k*.065,g:260+40*k,k:.03,a:.006,d:.03,amp:.5});T(b,300,{at:.46,g:70,k:.05,a:.003,d:.12,amp:1.2});bubbles(b,9,.35,.5,.5,120,300)},b=>{wl.low(b,{at:.46,s:1,a:1.2});wl.stamp(b,.46,1,1);wl.ring(b,{at:.48,n:-7,a:.5,d:.5})}]},
    /* all pages at once, the covers meet, and below something is locked */
    warlock_close:{ult:1,t:1.1,dur:3.4,p:[b=>{for(let k=0;k<16;k++)W(b,{at:.62*(1-pow(.86,k)),dur:.06,f:[1000+60*k,2100+130*k,1100],pk:.3,q:.9,amp:.35+.04*k});W(b,{dur:.7,f:[90,300,900],q:.8,pk:.85,amp:1})},b=>{wl.clerks(b,.05,.55,1);each([-24,-17,-12,-11],(n,k)=>T(b,note(n),{at:.7,g:note(n)*.95,k:.8,a:.005,d:.9-.12*k,amp:.45}));wl.chains(b,.95,1,1)},b=>{wl.stamp(b,.7,1.8,1);wl.low(b,{at:.7,s:1,a:1.7});thud(b,40,1.3,.34,.7);P(b,"cajB",{at:.7,r:.5,amp:1.2});P(b,"tube",{at:.72,r:.18,amp:1.2,lp:1300});wl.stamp(b,1.5,.5,.8);wl.stamp(b,1.72,.35,.6)}],drive:1.5},
    /* names are read out very fast, a page flies, somebody has to come along */
    warlock_summons:{t:.3,p:[b=>wl.clerks(b,0,.42,1.2),b=>{for(let k=0;k<8;k++)W(b,{at:.2+k*.05,dur:.08,f:[1100+130*k,2300+260*k,1300],pk:.35,q:1,amp:.8})},b=>{wl.stamp(b,.62,1.1,.7);wl.chains(b,.66,.7,.35);wl.ring(b,{at:.62,n:-4,a:.4,d:.4})}]},
    /* the nail in the finger, three drops, a line, signed */
    warlock_sign:{t:.3,p:[b=>{P(b,"brake2",{r:1.7,amp:.35,d:.03});throat(b,150,120,.1,[380,340,1700,1500],.6,{at:.02,am:.2,ar:20,air:.8})},b=>{each([.16,.29,.4],(t,k)=>{T(b,480+90*k,{at:t,g:1050+160*k,k:.018,a:.002,d:.025,amp:1});M(b,note(12+3*k),GLASS,{at:t+.01,d:.06,amp:.2})});T(b,58,{at:.16,a:.01,d:.05,amp:.8});T(b,58,{at:.4,a:.01,d:.05,amp:.8})},b=>{wl.hair(b,.5,.26,1.3,1900);wl.ink(b,.72,.8,.7)}]},
    /* the brush scratches out a number, the clock runs, knees creak */
    warlock_years:{t:.3,p:[b=>each([0,.08,.16],(t,k)=>wl.hair(b,t,.07,1.2,2600-300*k)),b=>{let t=.24;for(let k=0;k<10;k++){P(b,"wb2",{at:t,r:(k&1?.85:1)*(1-.045*k),amp:.8-.03*k,lp:2600,d:.03});t+=.032*pow(1.16,k)}for(const n of[0,1,6])T(b,note(n),{at:.24,g:note(n)*.66,k:.6,a:.1,h:.35,d:.15,amp:.25})},b=>{creak(b,{at:.72,dur:.32,r0:60,r1:16,f:340,amp:1});wl.low(b,{at:.72,s:.4,a:.6})}],dur:1.4}},
  want:"brush page stamp slam chainGhost creditor gong paper hitHeavy woodfish bellSmall splash wave summon chain coin staffGrow swing swingHeavy hitSteel hollow ledger moth ult artDrum procHit bossSlam selfRush foeSlow ctlFear growl clone fire water gust",
  role:{stamp(b,i){wl.stamp(b,0,1.2,[.5,.65,.4][i%3]);wl.ink(b,.02,.3,.7)},brush(b,i){wl.hair(b,0,[.2,.26,.16][i%3],1.1,[2000,1700,2400][i%3]);wl.ink(b,[.12,.16,.08][i%3],.5,[1,.85,1.2][i%3])},page(b,i){for(let k=0;k<2;k++)W(b,{at:k*.06,dur:.09,f:[1100,[2600,2200,3000][i%3],1000],pk:.3,q:.9,amp:1-.3*k});wl.stamp(b,.12,.3,.2)},
    chainGhost(b,i){wl.chains(b,0,1,[.5,.4,.6][i%3]);wl.ring(b,{n:[0,-2,3][i%3],a:.35,d:.4})},creditor(b,i){wl.clerks(b,0,[.3,.24,.36][i%3],1);wl.stamp(b,.1,.4,.25)}}};

/* ===================================================== Lei Zhenzi ===================================================== */
/* a bronze hammer, the awl that guides it, two wings, and a storm that is always one valley away. He is a great drum: the skin is deep, wood and bronze of the hammer stand on it,
   thunder rolls off behind. Nothing of his hisses, buzzes or trembles fast: there is no spark and no bolt to be heard, only what follows them */
const BRZ=[[1,1,1],[1.51,.5,.7],[2.03,.34,.5],[2.76,.2,.34],[3.9,.08,.2]];
const dk=HERO.deathknight={use:"timp timp4 bd1 bd3 wb1 frame brakeB hbell1",
  /* his wind, rain and frost are heard under a dark cloud */
  tint(b){body(b,[[160,2,.5],[340,2.5,.35]]);lpf(b,2300)},
  /* thunder far away: low noise in waves of uneven length, an echo between hills. Never a steady beat */
  roll(b,at,a=1,dur=.8,f=150){const n=2+floor(dur*3);for(let k=0;k<n;k++){const u=k/n;N(b,f*rr(.85,1.2)*(1-.3*u),{at:at+dur*.8*u*rr(.85,1.1),type:"lp",a:rr(.05,.11),h:dur*.08,d:dur*rr(.13,.2),amp:a*rr(.65,1)*(1-.5*u)})}},
  /* the hammer meets the awl: wood first, dull bronze behind it */
  knock(b,at,a=1,s=.3,r=1){P(b,"wb1",{at,r:(.64-.26*s)*r,amp:a*.8,d:.04+.03*s,lp:1900});M(b,(410-150*s)*r,BRZ,{at:at+.001,a:.001,d:.04+.13*s,amp:a*.34});P(b,"brakeB",{at,r:(.5-.16*s)*r,amp:a*.3,d:.06+.14*s,lp:1500})},
  thunder(b,at,a=1,dur=.4,s=.5){P(b,"timp",{at,r:1-.38*s,amp:a,d:.2+.5*dur});dk.roll(b,at+.03,a*.9,dur+.2,190-60*s)},
  /* thunder close by: the air is torn low and wide, like sailcloth */
  clap(b,at,a=1,s=.5){N(b,1000,{at,g:170,k:.03+.02*s,type:"lp",a:.002,d:.05+.05*s,amp:a});P(b,"bd1",{at,r:1.1-.3*s,amp:a*.8});dk.roll(b,at+.05,a*.8,.3+.5*s,170)},
  hit(b,{at=0,a=1,s=.5,r=1}){dk.knock(b,at,a*.8,s,r);P(b,"timp4",{at,r:(1.05-.4*s)*r,amp:a*(.6+.4*s),d:.1+.22*s,lp:1800});T(b,(170-50*s)*r,{at,g:(80-30*s)*r,k:.025,d:.05+.09*s,amp:a*.7})},
  /* one beat of a big wing: broad, soft, low. The heavy one gathers the air first */
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur,f:[120,(430-110*s)*[1,1.1,.92,1.05,.97][i%5],150],q:.65,pk:s>.5?.66:.5,amp:a});W(b,{at:at+dur*.08,dur:dur*.85,f:[280,820-240*s,300],q:.7,pk:.5,amp:a*.28});if(s>.5)W(b,{at,dur:dur*.45,f:[90,240,110],q:.7,pk:.5,amp:a*.6})},
  low(b,{at=0,a=1,s=.5}){P(b,s>.7?"bd3":"bd1",{at,r:1.25-.4*s,amp:a});dk.thunder(b,at+.01,a*.45,.12+.4*s,s)},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"brakeB",{at,r:f/524,amp:a*.6,d:d*1.3,lp:2600});M(b,f,[[1,1,1],[1.47,.6,.8],[2.09,.45,.6],[2.56,.26,.4]],{at,a:.002,d:d*1.1,amp:a*.4})},
  /* what flies off: gravel and splinters */
  tex(b,{at=0,a=1,dur=.2}){N(b,650,{at,dust:80,a:.006,h:dur*.5,d:dur*.3,amp:a,q:.8});for(let k=0;k<2+dur*7;k++)M(b,rr(260,560),WOOD,{at:at+dur*rr(0,1),d:rr(.008,.016),amp:a*rr(.2,.45)})},
  bird(b,at,f,g,dur,a=1){throat(b,f*.72,g*.72,dur,[950,700,1700,1350],a,{at,am:.12,ar:9,air:.55});throat(b,f*.36,g*.36,dur,[620,480,1200,1000],a*.6,{at,am:.1,ar:7,air:.3})},
  mark(b,at,a,i=0){each([[0,.1,.17],[0,.06,.18],[0,.12,.19]][i%3],(t,k)=>P(b,k===2?"timp4":"frame",{at:at+t,r:[[.95,.8,.8],[.8,.95,.72],[1.05,.86,.86]][i%3][k],amp:a*(.7-.1*k),d:.12}));dk.roll(b,at+.12,a*.6,.5,130)},
  L(b,i){dk.air(b,{dur:.28,s:.15+.05*i},i)},
  H(b,i){dk.air(b,{dur:.62,s:.95},i);T(b,46,{g:[74,82,68,88][i],k:.35,a:.3,h:.16,d:.05,amp:.4})},
  l(b,i){const n=i>>1,r=[1,1.12,1.06,.93,1.16,1,1.22,.97][i];dk.hit(b,{s:.08+full[n],r},i);if(i&1)dk.knock(b,.05,.35,.1,1.2*r);if(n===3)dk.ring(b,{n:-5,a:.35,d:.2})},
  h(b,i){dk.hit(b,{s:[.65,.8,.72,.88,.7][i],r:[1,.9,1.1,.95,1.05][i]},i);dk.low(b,{s:.6,a:.9});if(i&1)dk.knock(b,.09,.5,.4,.85);if(i===2)dk.ring(b,{at:.01,n:-5,a:.5,d:.3});if(i===4)dk.tex(b,{at:.05,a:.6,dur:.3})},
  F(b,i){dk.hit(b,{s:1,r:[1,.9,1.1,.95][i]},i);dk.low(b,{s:1,a:1.3});thud(b,46,.9,.2);dk.roll(b,.1,1,1,120);P(b,"hbell1",{at:.005,r:[.21,.18,.24,.2][i],amp:.6,d:.8,lp:1800});
    if(i===0)each([.2,.3,.38,.56],(t,k)=>dk.knock(b,t,.45-.07*k,.3,.8+.08*k));if(i===1)each([.24,.36,.46,.54,.6],(t,k)=>P(b,"timp4",{at:t,r:.8+.05*k,amp:.5-.05*k,d:.15}));if(i===2)dk.bird(b,.18,520,360,.35,.45);if(i===3){dk.thunder(b,.4,.7,.8,.9);dk.tex(b,{at:.3,a:.5,dur:.5})}drive(b,1.35)},
  C(b,i){dk.knock(b,0,1.2,.5,[1,.85,1.15,.95][i]);P(b,"brakeB",{r:[.7,.6,.8,.65][i],amp:.8,d:.3,lp:2600});P(b,"timp4",{r:1.1,amp:.7,d:.12});dk.ring(b,{n:[7,12,4,14][i]-12,a:.5,d:.25});dk.low(b,{s:.5,a:.6});if(i&1)dk.knock(b,.06,.7,.3,1.15)},
  say(b,i,j){if(j===0)dk.bird(b,0,[330,360,300,345][i%4],[270,250,262,300][i%4],[.12,.15,.1,.13][i%4],1);
    if(j===1)dk.bird(b,0,[470,520,440,500][i%4],[290,310,270,330][i%4],.22,1);
    if(j===2)each([0,.42],(t,k)=>{dk.bird(b,t,300-30*k,210,.24,.8);breath(b,{at:t+.24,dur:.18,a:.5,v:[700,500,1700,1300],amp:.6})});
    if(j===3){dk.bird(b,0,300,[620,580][i%2],.4,.9);dk.bird(b,.38,[620,580][i%2],[420,440][i%2],.8,1.2);dk.thunder(b,.4,.9,1.2,1);for(let k=0;k<3;k++)W(b,{at:.7+k*.24,dur:.22,f:[160,640,180],pk:.3,q:.7,amp:.8})}},
  kit:{d(b,i){dk.knock(b,0,1,.1,i?1.2:1)},t(b,i){P(b,"timp4",{r:i?1:.86,d:.2});dk.knock(b,0,.3,.1,1.2)},k(b,i){P(b,"frame",{r:i?1.25:1.1,d:.06});P(b,"wb1",{r:.8,amp:.4,d:.03})},c(b,i){dk.ring(b,{n:i?7:0,d:.4})},B(b,i){dk.low(b,{s:.95,a:1.1});dk.hit(b,{s:.8,a:.5},i)}},
  /* a debt is counted on the grave bell; the hammer walks over drums; the drums of the Ministry */
  path:[(b,{at,n,a,last})=>{dk.ring(b,{at,n:n-5,a,d:last?.5:.14});thump(b,70,.6*a,.06,at)},
    (b,{at,n,a,last})=>{dk.knock(b,at,a,last?.6:.2,.7+.05*n);if(last)dk.roll(b,at+.04,a*.7,.4,150)},
    (b,{at,n,a,last})=>{P(b,"timp4",{at,r:.7+.035*n,amp:a,d:last?.5:.14});P(b,"frame",{at,r:1.1,amp:.5*a,d:.08})}],
  sig:{
    /* a chain goes up into a cloud, the cloud closes over it, and somebody comes down with it */
    dk_chain:{t:.48,p:[b=>{for(let k=0;k<9;k++)P(b,"brakeB",{at:.02+k*.026,r:.9+.04*k,amp:.35+.03*k,d:.018,lp:2400});W(b,{dur:.3,f:[300,1000,500],pk:.6,q:.9,amp:.7})},b=>{N(b,900,{at:.24,g:160,k:.06,type:"lp",a:.03,h:.05,d:.09,amp:.9});dk.roll(b,.28,.8,.45,150)},b=>{dk.low(b,{at:.46,s:.8});dk.hit(b,{at:.46,s:.6,a:.8})}]},
    /* small thunders wander about and grow by eating each other */
    dk_sparks:{t:.25,p:[b=>W(b,{dur:.3,f:[220,700,400],q:.8,amp:.8}),b=>{let t=.05;for(let k=0;k<13;k++){P(b,k&1?"timp4":"frame",{at:t,r:1.7-.07*k,amp:.35+.05*k,d:.07+.008*k});t+=.085*pow(.93,k)*(k%3===2?1.5:.8)}},b=>{T(b,note(-17),{at:.1,a:.3,h:.4,d:.12,amp:.35});dk.roll(b,.15,.6,.6,130);dk.low(b,{at:.7,s:.4,a:.7})}]},
    /* a heart, the heart again, and everything that was taken comes back in one blow */
    dk_payback:{t:.2,p:[b=>each([0,.1,.3,.4],(t,k)=>T(b,k&1?62:74,{at:t,g:48,k:.04,a:.004,d:.05,amp:.9+.15*(k>>1)})),b=>{T(b,110,{at:.12,g:260,k:.3,a:.32,h:.06,d:.03,amp:.4});W(b,{at:.1,dur:.44,f:[120,300,520],pk:.88,q:.8,amp:.7});P(b,"hbell1",{at:.1,r:.4,rev:1,len:.44,amp:.8,lp:2000})},b=>{dk.clap(b,.54,.9,.6);dk.low(b,{at:.55,s:1,a:1.3});dk.hit(b,{at:.55,s:.9});dk.ring(b,{at:.56,n:-5,a:.6,d:.5})}]},
    /* the drums of the Ministry climb out of the ground, the sky looks for him, and finds him */
    dk_ministry:{ult:1,t:.98,dur:4,p:[b=>{let t=0;for(let k=0;k<12;k++){P(b,k%3?"timp4":"timp",{at:t,r:(k%3?.85:.8)+.02*k,amp:.4+.07*k,d:.25});t+=.1*pow(.94,k)}},b=>{dk.clap(b,.86,1.2,1);dk.roll(b,.2,.6,.7,110);each([1.03,1.14,1.32,1.55],(t,k)=>dk.knock(b,t,.6-.1*k,.5,.9+.06*k));dk.bird(b,.5,280,560,.34,.6)},b=>{dk.low(b,{at:.88,s:1,a:1.6});thud(b,40,1.3,.4,.88);dk.thunder(b,.92,1.3,1.8,1);P(b,"hbell1",{at:.88,r:.16,amp:1.1,lp:1800});P(b,"brakeB",{at:.88,r:.34,amp:1,d:.9,lp:2200})}],drive:1.5},
    /* small clouds puff out and lift; the chains hang down and swing */
    lz_up:{t:.3,p:[b=>{for(let k=0;k<4;k++)N(b,300+90*k,{at:k*.085,g:800+120*k,k:.05,type:"lp",a:.02,d:.05,amp:.9})},b=>{T(b,90,{at:.08,g:230,k:.4,a:.1,h:.45,d:.06,amp:.4});for(let k=0;k<5;k++)dk.ring(b,{at:.14+k*.1,n:-5+[0,2,4,7,9][k],a:.4,d:.12})},b=>{for(let k=0;k<6;k++)P(b,"brakeB",{at:.66+k*.05,r:1.1-.05*k,amp:.35-.04*k,d:.02,lp:2400});dk.tex(b,{at:.6,a:.5,dur:.3})}]},
    /* two wings close like two heavy doors, and it is quiet inside */
    lz_coat:{t:.2,p:[b=>each([0,.16],(t,k)=>W(b,{at:t,dur:.3,f:[200,700-160*k,140],pk:.3,q:.7,amp:1.2})),b=>{N(b,1300,{at:.3,g:180,k:.12,type:"lp",a:.03,h:.2,d:.14,amp:.7});T(b,note(-12),{at:.34,a:.08,h:.3,d:.15,amp:.45,am:.25,ar:4})},b=>{P(b,"bd1",{at:.32,r:.85,amp:1.1});P(b,"frame",{at:.36,r:.7,amp:.7});dk.ring(b,{at:.34,n:-12,a:.5,d:.4})}]},
    /* rain on a lid, thunder that has no hurry */
    lz_rain:{t:.3,p:[b=>{for(let k=0;k<30;k++){const t=.9*rr(0,1);N(b,rr(900,1900),{at:t,a:.002,d:.006,amp:.3+.35*t,q:.9});if(k%4===0)M(b,rr(420,760),WOOD,{at:t,d:.018,amp:.3})}},b=>{N(b,1300,{type:"lp",a:.35,h:.4,d:.12,amp:.4});dk.thunder(b,.12,1.2,.8,.8)},b=>{dk.clap(b,.62,.7,.5);dk.low(b,{at:.64,s:.6,a:.8})}]}},
  want:"slam gust artDrum beam swingHeavy procHit hitHeavy warDrum heal root woodfish fan drain ledger bone chainGhost gong frost bullCharge munch hitSteel swing whip chain hollow ult bossSlam bell water rain leap land selfGuard foeSlow ctlHold clone",
  role:{warDrum(b,i){P(b,"timp",{r:[.8,.72][i%2],amp:1.2});P(b,"timp4",{at:.004,r:.7,amp:.6});dk.knock(b,0,.3,.3)},
    /* a bolt of his is never heard, only the clap behind it */
    beam(b,i){dk.clap(b,0,1,[.4,.55,.3][i%3]);dk.knock(b,.004,.5,.3,[1,.85,1.12][i%3])}}};

/* ===================================================== the Little White Dragon ===================================================== */
/* two moons of shed horn that sing when they turn, spray behind them, and under the prince something much larger that growls */
const dh=HERO.demonhunter={use:"fing cymBow2 hatL triO tomH did2 rub1 ocean glass",
  tint(b){const c=b.slice();for(let i=140;i<b.length;i++)b[i]=c[i]+.85*c[i-floor(80+52*sin(i*.00031))];hpf(b,240);body(b,[[2550,4,.6]])},
  sing(b,at,a=1,r=1,d=.2){P(b,"fing",{at,r:.62*r,amp:a*.7,d,am:.45,ar:19});for(const[q,k]of[[1,1],[1.013,.8],[2.41,.45]])T(b,1980*r*q*.93,{at,g:1980*r*q,k:.02,a:.002,d:d*.6*k,amp:a*.3*k})},
  spray(b,at,a=1,dur=.12){N(b,5200,{at,g:2600,k:dur*.6,type:"bp",a:.006,h:dur*.25,d:dur*.35,amp:a,q:.6});N(b,3400,{at:at+.02,dust:420,a:.01,h:dur*.5,d:dur*.5,amp:a*.6,q:2})},
  hit(b,{at=0,a=1,s=.5,r=1}){N(b,(4200-1400*s)*r,{at,g:1300*r,k:.018,d:.014+.02*s,amp:a,q:.8});dh.sing(b,at+.002,a*(.75+.1*s),(1.12-.5*s)*r,.09+.3*s);dh.sing(b,at+.03+.055*s,a*.7,(1.3-.55*s)*r,.06+.2*s);if(s>.5)N(b,3900*r,{at:at+.03+.055*s,g:1300*r,k:.018,d:.02,amp:a*.7,q:.8});dh.spray(b,at+.02,a*(.3+.35*s),.08+.2*s);if(s>.3)P(b,"tomH",{at,r:1.15-.35*s,amp:a*s*.8})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){const f=[3000,3600,2600,3300][i&3]*(1-.4*s);W(b,{at,dur:dur*.8,f:[f*.4,f,f*.45],q:2.2,pk:.4,amp:a});W(b,{at:at+dur*.18,dur:dur*.8,f:[f*.5,f*1.25,f*.5],q:2.2,pk:.4,amp:a*.7});if(s>.3)P(b,"ocean",{at,from:1+(i&3),r:1.1-.3*s,len:dur,a:dur*.3,amp:a*.6*s});T(b,1500-500*s,{at,g:2100-700*s,k:dur*.3,a:dur*.3,h:dur*.1,d:dur*.12,amp:a*.09,vib:.02,vr:19})},
  low(b,{at=0,a=1,s=.5}){P(b,"tomH",{at,r:1.05-.35*s,amp:a});T(b,140-50*s,{at,g:52,k:.05,d:.07+.12*s,amp:a*.6});if(s>.6)P(b,"rub1",{at:at+.02,r:.9,a:.03,len:.5*s,d:.2,amp:a*.6})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n+12);P(b,"glass",{at,r:f/963,amp:a*.6,d:d*1.2,am:.3,ar:7});T(b,f,{at,a:.006,d:d*1.1,amp:a*.5,vib:.006,vr:6});T(b,f*2.004,{at,a:.004,d:d*.6,amp:a*.18})},
  tex(b,{at=0,a=1,dur=.2}){dh.spray(b,at,a*.9,dur);bubbles(b,2+floor(dur*12),dur,a*.4,at,700,1500)},
  growl(b,at,a=1,dur=.5,r=1){P(b,"rub1",{at,r:1.1*r,a:dur*.15,len:dur,d:dur*.6,amp:a});P(b,"did2",{at,r:.55*r,a:dur*.1,len:dur,amp:a*.6,lp:1500,am:.5,ar:21});throat(b,74*r,58*r,dur*.8,[380,560,950,1250],a*.8,{at,am:.7,ar:19,air:.35})},
  mark(b,at,a,i=0){for(let k=0;k<3;k++)dh.sing(b,at+k*.055,a*(.7-.14*k),[.8,.72,.9][i%3]*pow(2,[0,5,12][k]/12),.16);dh.spray(b,at+.02,a*.9,.3);W(b,{at,dur:.4,f:[600,2800,900],pk:.3,q:1,amp:a*.5})},
  L(b,i){dh.air(b,{dur:.22,s:.05*i},i);if(i&1)dh.sing(b,.05,.08,1.2,.08)},
  H(b,i){dh.air(b,{dur:.55,s:.8},i);P(b,"cymBow2",{from:.2+.2*i,r:[.7,.8,.62,.9][i],a:.35,len:.6,amp:.35});P(b,"ocean",{from:3+i*.5,r:.8,a:.4,len:.64,amp:.7})},
  l(b,i){const n=i>>1,r=[1,1.1,1.06,.93,1.15,1,1.22,1.08][i];dh.hit(b,{s:.05+full[n]*.8,r},i);if(i&1)dh.hit(b,{at:[.04,.034,.045,.03][n],s:.05,a:.55,r:r*1.15},i);if(n>1)thump(b,160-20*n,.4,.03);if(n===3)dh.ring(b,{at:.01,n:7,a:.25,d:.15})},
  h(b,i){dh.hit(b,{s:[.65,.78,.72,.88,.7][i],r:[1,.88,1.12,.94,1.05][i]},i);dh.low(b,{s:.5,a:.9});wave(b,{at:.05,a:.8,dur:.34,f:5200,g:900,drops:6});dh.sing(b,.01,.5,[.62,.55,.7,.58,.66][i],.45);if(i&1)dh.hit(b,{at:.08,s:.4,a:.6,r:1.1},i);if(i===4)dh.growl(b,.03,.4,.3,1.3)},
  F(b,i){dh.hit(b,{s:1,r:[1,.9,1.1,.94][i]},i);dh.low(b,{s:1,a:1.2});wave(b,{at:.04,a:.9,dur:.6,f:5200,g:500,drops:12});dh.sing(b,.03,.7,[.6,.52,.68,.56][i],.7);P(b,"triO",{at:.02,r:.5,amp:.4,d:.6});
    if(i===0)dh.growl(b,.12,.7,.7);if(i===1)each([.12,.24,.36],(t,k)=>dh.sing(b,t,.4-.08*k,.8+.14*k,.25));if(i===2)each([0,4,9,12],(n,k)=>dh.ring(b,{at:.14+k*.075,n,a:.4,d:.4}));if(i===3){dh.low(b,{at:.22,s:.8,a:.7});dh.spray(b,.24,.6,.5)}drive(b,1.2)},
  C(b,i){P(b,"fing",{r:[.95,.8,1.1,.88][i],amp:1,d:.35});P(b,"triO",{r:[.7,.6,.8,.65][i],amp:.6,d:.3});N(b,5200,{g:1800,k:.012,d:.02,amp:1.1,q:.8});P(b,"hatL",{r:1.1,amp:.4,d:.08});dh.spray(b,.02,.6,.14);dh.low(b,{s:.3,a:.6});if(i&1)dh.sing(b,.05,.7,1.3,.2)},
  say(b,i,j){if(j===0)throat(b,[205,220,196,232][i%4],[185,175,200,190][i%4],[.11,.15,.09,.12][i%4],[[520,480,1500,1400],[680,560,1300,1200],[420,400,1900,1800],[600,700,1150,1300]][i%4],1,{am:.04,ar:9,air:.8});
    if(j===1){throat(b,[290,310,270,325][i%4],[215,205,220,200][i%4],.2,[640,520,1650,1350],1,{am:.08,ar:17,air:.6});if(i>1)dh.growl(b,.05,.35,.25,1.8)}
    if(j===2){breath(b,{dur:.3,a:.6,v:[500,700,1600,1900],amp:.8});dh.growl(b,.28,.8,.5,1.4);throat(b,200,165,.3,[480,400,1300,1100],.6,{at:.75,am:.08,ar:9,air:.9})}
    if(j===3){throat(b,220,[330,294][i%2],.4,[540,760,1300,1600],.7,{am:.04,ar:7,air:.5});P(b,"did2",{at:.3,r:.5,g:.8,k:.3,len:1.4,a:.1,amp:1.1,lp:2600});throat(b,82,[140,128][i%2],.9,[420,820,1000,1700],1.4,{at:.34,am:.65,ar:23,air:.4});dh.growl(b,.4,1,1.1,.9);dh.spray(b,.5,.5,.9)}},
  kit:{d(b,i){dh.hit(b,{s:.05,r:i?1.15:1})},t(b,i){P(b,"tomH",{r:i?1.25:1.1,d:.14});dh.spray(b,.01,.4,.06)},k(b,i){P(b,"fing",{r:i?1.1:.95,d:.05});N(b,4600,{d:.01,amp:.6})},c(b,i){dh.ring(b,{n:i?7:4,d:.4})},B(b,i){dh.low(b,{s:.95});dh.hit(b,{s:.85,a:.7},i)}},
  /* hooves and spray; a door of the crystal palace; a pearl jumps on the floor */
  path:[(b,{at,n,a,last})=>{each(last?[0,.05,.12]:[0,.045],(t,k)=>P(b,"tomH",{at:at+t,r:1.3+.04*n+.1*k,amp:.8*a,d:.05}));dh.spray(b,at+.01,.5*a,last?.2:.05)},
    (b,{at,n,a,last})=>{const f=note(n+7);for(const q of[1,1.5,2.52])T(b,f*q,{at,a:.02,d:last?.5:.12,amp:.4*a/q,vib:.008,vr:5});P(b,"ocean",{at,from:2,r:.7,len:last?.5:.1,a:.03,amp:.8*a,lp:1500})},
    (b,{at,n,a,last})=>{const f=note(n+24);let t=0,g=.09;for(let k=0;k<(last?6:2);k++){M(b,f*(1+.01*k),GLASS,{at:at+t,d:.05,amp:a*pow(.75,k)});T(b,f*.5,{at:at+t,d:.02,amp:.4*a*pow(.75,k)});t+=g;g*=.72}}],
  sig:{
    /* one step back, the tide takes the step with it, and rolls out over everybody */
    dh_wave:{t:.15,p:[(b,i)=>{dh.air(b,{dur:.24,s:.2},i);P(b,"tomH",{r:1.4,amp:.6,d:.06})},b=>{P(b,"ocean",{at:.06,from:0,r:1.5,g:.7,k:.25,a:.25,len:.95,amp:1.4});wave(b,{at:.28,a:1,dur:.5,f:4800,g:500,drops:16})},b=>{dh.low(b,{at:.3,s:.8});dh.sing(b,.3,.4,.7,.4)}]},
    /* two lamps are uncovered, and the light has a voice */
    dh_eyes:{dur:1.9,p:[b=>each([0,.11],(t,k)=>dh.ring(b,{at:t,n:k?7:0,a:.8,d:.3})),b=>{for(const[n,k]of[[12,1],[19,.7],[24,.5],[26,.35]])T(b,note(n),{at:.18,a:.05,h:1.05,d:.14,amp:.4*k,am:.45,ar:12,vib:.005,vr:12});N(b,note(36),{at:.18,a:.05,h:1.05,d:.1,amp:.3,q:9,am:.5,ar:12})},b=>{dh.low(b,{at:.18,s:.5,a:.7});for(let k=0;k<11;k++)N(b,3800,{at:.05+k*.12,d:.012,amp:.5,q:1.4})},b=>{dh.low(b,{at:1.32,s:.9});dh.spray(b,1.33,.8,.4);dh.growl(b,1.3,.5,.6,1.4)}]},
    /* both moons out: seven turns, each a little higher, and the last cut goes the other way */
    dh_dance:{t:1.13,dur:1.7,p:[(b,i)=>{for(let k=0;k<7;k++)W(b,{at:k*.095,dur:.13,f:[1300+160*k,3000+260*k,1300],pk:.4,q:2,amp:.6+.05*k})},b=>{for(let k=0;k<7;k++)dh.sing(b,.04+k*.095,.45+.05*k,.72*pow(2,[0,2,4,7,9,12,14][k]/12),.14)},(b,i)=>{dh.hit(b,{at:.74,s:.9});dh.low(b,{at:.74,s:.7});dh.spray(b,.76,.6,.3)}]},
    /* the sky goes dark, something with whiskers breathes in, and then he comes down as what he is */
    dh_dragon:{ult:1,t:1.05,dur:3.4,p:[b=>{P(b,"did2",{r:.4,g:.95,k:.45,a:.3,len:.85,amp:1.1,lp:2200});throat(b,66,150,.7,[380,860,900,1800],1.1,{am:.6,ar:21,air:.4});P(b,"cymBow2",{r:.6,a:.4,len:.8,amp:.4})},b=>{throat(b,152,82,1,[900,420,1900,1050],1.6,{at:.72,am:.65,ar:24,air:.5});P(b,"did2",{at:.72,r:1,g:.5,k:.5,len:1.5,amp:1.2,lp:3000});P(b,"rub1",{at:.72,r:1.3,g:.8,k:.4,amp:1})},b=>{dh.low(b,{at:.72,s:1,a:1.7});thud(b,42,1.3,.36,.72);wave(b,{at:.76,a:1,dur:1.4,f:5200,g:260,drops:26});dh.sing(b,.74,.6,.5,1.2);each([0,7,12,19],(n,k)=>dh.ring(b,{at:1.1+k*.1,n,a:.35,d:.6}))}],drive:1.4},
    /* wet rope round a post, twice round, and a knot */
    dh_tie:{t:.25,p:[b=>each([0,.13,.24],(t,k)=>W(b,{at:t,dur:.13,f:[700+120*k,2100+300*k,900],q:1.6,pk:.4,amp:1})),b=>{each([.1,.22,.33],(t,k)=>creak(b,{at:t,dur:.09,r0:90+20*k,r1:210,f:880+90*k,amp:.9}));dh.spray(b,.1,.5,.3);bubbles(b,6,.3,.4,.12,600,1100)},b=>{M(b,340,WOOD,{at:.46,d:.08,amp:1.2});P(b,"tomH",{at:.46,r:.95,amp:.9});dh.ring(b,{at:.47,n:12,a:.25,d:.25})}]},
    /* nobody asked him to: one drop, ten drops, all of them, and he laughs */
    dh_rain:{p:[b=>{let t=0;for(let k=0;k<12;k++){const f=900+130*((k*5)%9);T(b,f,{at:t,g:f*1.9,k:.014,a:.002,d:.014,amp:.9-.04*k});t+=.13*pow(.8,k)}},b=>{N(b,4200,{at:.3,a:.22,h:.4,d:.2,amp:.55,q:.5});N(b,5200,{at:.25,dust:700,a:.15,h:.5,d:.15,amp:.7,q:2})},b=>{dh.growl(b,.34,.55,.5,1.5);each([0,4,7,12],(n,k)=>dh.ring(b,{at:.36+k*.07,n:n+12,a:.3,d:.25}))}]},
    /* paper is unrolled, jade comes down on it, the palace answers with one bell */
    dh_letter:{t:.16,p:[b=>paper(b,{n:4,a:.8,gap:.05,f:4200}),b=>{M(b,720,STONE,{at:.26,d:.12,amp:1.2});dh.ring(b,{at:.27,n:-5,a:.6,d:.7});dh.ring(b,{at:.29,n:2,a:.5,d:.7})},b=>{dh.low(b,{at:.26,s:.8,a:1.1});dh.spray(b,.3,.4,.3);T(b,note(-17),{at:.27,a:.01,h:.2,d:.2,amp:.4})}]}},
  want:"splash hitHeavy water slam stab gust wave bellSmall glassShot swing swingHeavy bossRoar stamp bite doors chain glassBreak fire pop dash somersault clap leap beam ult whip artDrum procHit bossSlam selfRush foeWeak ctlHold rope paper hitSteel munch",
  role:{splash(b,i){dh.spray(b,0,1,[.16,.2,.13][i%3]);N(b,2600,{g:700,k:.05,type:"lp",a:.003,d:.06,amp:.8});bubbles(b,5,.18,.5,.03,700,1500);dh.sing(b,.01,.2,[1,1.15,.9][i%3],.1)},water(b,i){P(b,"ocean",{from:[.5,2,3.5][i%3],r:1.25,a:.05,len:.5,amp:1.2});dh.spray(b,.05,.6,.3);bubbles(b,7,.4,.45,.08,600,1300)},
    bossRoar(b,i){throat(b,[150,136][i%2],[84,78][i%2],.95,[880,420,1850,1050],1.4,{am:.65,ar:24,air:.5});P(b,"did2",{r:.9,g:.5,k:.5,len:1.3,amp:1.1,lp:2800});dh.growl(b,.1,.8,1)},bite(b,i){N(b,2600,{d:.012,amp:1});dh.sing(b,.004,.6,1.3,.07);dh.growl(b,.02,.6,.2,1.7)}}};

/* ===================================================== the Black Wind Bear ===================================================== */
/* a garden rake in the hands of a bear: three rips in a row, wood that complains, leaves that come down afterwards. He would rather be planting */
const dr=HERO.druid={use:"guiX mar slitL mbira tomL rub3 cabH lshH guiH bala",
  tint(b){for(let i=0;i<b.length;i++){const t=(i/44100)%.11;b[i]*=.35+.65*min(1,t<.004?t/.004:exp(-(t-.004)/.07))}lpf(b,4300);body(b,[[246,5,1],[610,3,.6]])},
  rip(b,at,a=1,r=1,gap=.024,n=3){for(let k=0;k<n;k++){const t=at+k*gap;tear(b,(1500+420*k)*r,{at:t,g:700*r,dur:.034,amp:a*1.5*(1-.16*k),q:1});P(b,"guiX",{at:t,r:(1.15+.16*k)*r,amp:a*.6*(1-.16*k),d:.05,lp:4200})}},
  wood(b,at,a=1,r=1){P(b,"mar",{at,r:.62*r,amp:a,d:.14});P(b,"slitL",{at,r:.95*r,amp:a*.7})},
  leaves(b,at,a,dur){for(let k=0;k<4+dur*22;k++)P(b,k&1?"cabH":"lshH",{at:at+dur*rr(0,1),r:rr(.5,.8),amp:a*rr(.3,.8),d:.03,lp:6500})},
  hit(b,{at=0,a=1,s=.5,r=1}){dr.rip(b,at,a*.85,(1.15-.45*s)*r,.016+.02*s,3);dr.wood(b,at+.006,a*(.5+.4*s),(1.35-.6*s)*r);if(s>.3)P(b,"tomL",{at:at+.008,r:1.1-.35*s,amp:a*s*.9})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur,f:[260-70*s,650-250*s+60*(i&3),200],q:.75,pk:.4,amp:a*.7});P(b,"rub3",{at,from:.1+.15*(i&3),r:1.7-.6*s,len:dur,a:dur*.3,amp:a*.9*s,lp:1100});dr.leaves(b,at+dur*.12,a*(.5+.4*s),dur*.8);creak(b,{at:at+dur*.1,dur:dur*.6,r0:26+8*(i&3),r1:70,f:380+60*(i&3),amp:a*.5})},
  mark(b,at,a,i=0){creak(b,{at,dur:.24,r0:[90,110,80][i%3],r1:20,f:[380,440,330][i%3],amp:a*.9});dr.wood(b,at+.05,a*.7,[.9,.8,1][i%3]);dr.leaves(b,at+.08,a*.9,.3)},
  low(b,{at=0,a=1,s=.5}){P(b,"tomL",{at,r:.95-.35*s,amp:a});T(b,104-34*s,{at,g:46,k:.06,a:.003,d:.08+.16*s,amp:a*.6});N(b,220,{at,type:"lp",a:.004,d:.06*(1+s),amp:a*.7})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"mbira",{at,r:f/246,amp:a,d:d*1.4});P(b,"mar",{at,r:f/1320*2,amp:a*.35,d:d*.6})},
  tex(b,{at=0,a=1,dur=.2}){dr.leaves(b,at,a*.9,dur);creak(b,{at,dur:dur*.6,r0:40,r1:22,f:430,amp:a*.3})},
  roar(b,at,a=1,dur=.5,r=1){throat(b,98*r,66*r,dur,[640,380,1050,780],a,{at,am:.8,ar:26,air:.6});P(b,"rub3",{at,r:1.1*r,a:.04,len:dur*1.2,d:dur*.6,amp:a*.8});throat(b,49*r,40*r,dur,[300,240,620,500],a*.6,{at,am:.5,ar:26,air:.2})},
  L(b,i){dr.air(b,{dur:.26,s:.15+.06*i},i)},
  H(b,i){dr.air(b,{dur:.6,s:.9},i);if(i&1)dr.roar(b,.1,.3,.3,1.2);creak(b,{at:.12,dur:.34,r0:18,r1:70,f:330,amp:.5})},
  l(b,i){const n=i>>1,r=[1,1.13,1.07,.92,1.17,1,1.24,1.05][i];dr.rip(b,0,1,r,[.018,.022,.026,.03][n],2+(n>0));dr.wood(b,.004,.5+.12*n,(1.3-.12*n)*r);thump(b,145-18*n,.5+.1*n,.035+.01*n);if(i&1)dr.leaves(b,.04,.4,.09);if(n===3)P(b,"rub3",{at:.02,r:1.4,len:.2,amp:.5,d:.1})},
  h(b,i){dr.rip(b,0,1,[.75,.66,.84,.7,.6][i],[.038,.045,.034,.05,.04][i],i===3?4:3);dr.wood(b,.01,1,[.85,.74,.95,.7,.8][i]);dr.low(b,{s:.6,a:.9});P(b,"guiH",{at:.02,r:[.9,.8,1,.75,.85][i],amp:.6});dr.leaves(b,.08,.45,.25);if(i&1)creak(b,{at:.08,dur:.2,r0:80,r1:24,f:380,amp:.6})},
  F(b,i){dr.rip(b,0,1.1,[.55,.5,.62,.52][i],.06,4);dr.low(b,{at:.02,s:1,a:1.9});thud(b,45,1.2,.22,.02);dr.wood(b,.02,1.3,[.5,.45,.56,.48][i]);creak(b,{at:.08,dur:.5,r0:90,r1:14,f:260,amp:.7});dr.leaves(b,.15,.55,.9);
    if(i===0)dr.roar(b,.14,.6,.5);if(i===1)each([0,4,7,9,12],(n,k)=>dr.ring(b,{at:.2+k*.08,n:n-5,a:.5,d:.4}));if(i===2){dr.low(b,{at:.3,s:.8,a:.7});dr.rip(b,.29,.6,.7,.04)}if(i===3){dr.wood(b,.3,.6,.7);dr.wood(b,.46,.4,.8);dr.wood(b,.58,.3,.85)}drive(b,1.35)},
  C(b,i){dr.rip(b,0,1.1,[1.2,1.05,1.35,1.1][i],.014,4);P(b,"bala",{r:[.6,.52,.7,.56][i],amp:1.1});N(b,2600,{g:700,k:.02,d:.03,amp:1,q:.8});dr.ring(b,{at:.01,n:[7,4,12,9][i],a:.7,d:.3});dr.low(b,{s:.5,a:.8});if(i&1)dr.roar(b,.05,.4,.16,1.5)},
  say(b,i,j){if(j===0)throat(b,[86,94,78,90][i%4],[70,74,68,80][i%4],[.2,.16,.24,.18][i%4],[[420,320,900,760],[540,400,800,700],[360,300,760,680],[480,520,1000,900]][i%4],1,{am:.6,ar:21,air:.5});
    if(j===1){throat(b,[150,165,140,158][i%4],[84,90,80,88][i%4],.28,[760,420,1200,850],1,{am:.7,ar:25,air:.5});if(i>1)throat(b,120,105,.1,[420,380,900,850],.4,{at:.36,am:.5,ar:20,air:.8})}
    if(j===2)each([0,.6],(t,k)=>{throat(b,150-20*k,92,.4,[420,330,820,650],.8,{at:t,am:.4,ar:13,air:.6});breath(b,{at:t+.36,dur:.2,a:.4,v:[420,320,900,760],amp:.8})});
    if(j===3){dr.roar(b,0,.7,.35,.9);throat(b,[112,104][i%2],[64,60][i%2],1.1,[860,400,1300,800],1.5,{at:.34,am:.8,ar:23,air:.6});dr.roar(b,.34,1,1.1,1);dr.low(b,{at:.34,s:.9})}},
  kit:{d(b,i){P(b,"bala",{r:i?.85:.75,d:.05});P(b,"mar",{r:1,amp:.4,d:.05})},t(b,i){dr.wood(b,0,1,i?.95:.85);P(b,"tomL",{r:1.25,amp:.5,d:.1})},k(b,i){dr.rip(b,0,1,i?1.2:1,.02,2)},c(b,i){dr.ring(b,{n:i?7:4,d:.45})},B(b,i){dr.low(b,{s:.95,a:1.1});dr.wood(b,0,.7,.6)}},
  /* lamplight on the kalimba; a paw; a shoot that grows with a creak */
  path:[(b,{at,n,a,last})=>{dr.ring(b,{at,n:n+5,a,d:last?.6:.18});if(last)N(b,3600,{at,a:.05,d:.2,amp:.15,q:2})},
    (b,{at,n,a,last})=>{dr.rip(b,at,a,.8+.03*n,.014,last?3:2);if(last)dr.roar(b,at+.03,.6*a,.2,1.1+.02*n)},
    (b,{at,n,a,last})=>{creak(b,{at,dur:last?.24:.07,r0:50+5*n,r1:120+9*n,f:360+30*n,amp:a});T(b,190+14*n,{at,g:420+24*n,k:.04,a:.006,d:.04,amp:.6*a});if(last)dr.leaves(b,at+.1,.6*a,.2)}],
  sig:{
    /* four grey feet, a howl that does not wait for the end, teeth */
    dr_wolf:{t:.22,p:[b=>{for(let k=0;k<6;k++)P(b,"tomL",{at:.03+k*.05+(k&1?.012:0),r:1.6,amp:.45+.05*k,d:.04});W(b,{dur:.4,f:[400,1300,600],pk:.6,q:1,amp:.6})},b=>{throat(b,270,[440][0],.2,[420,520,900,1000],1,{at:.1,am:.1,ar:30,air:.25});throat(b,440,350,.4,[520,400,1000,850],1.1,{at:.3,am:.1,ar:30,air:.25})},b=>{N(b,2100,{at:.7,d:.02,amp:1.1});dr.rip(b,.7,.9,1,.02);dr.low(b,{at:.71,s:.4,a:.7})}]},
    /* one large animal decides that it is awake */
    dr_bear:{t:.17,p:[b=>{throat(b,70,84,.26,[300,360,700,800],.8,{am:.7,ar:17,air:.6})},b=>dr.roar(b,.22,1.4,.75,.95),b=>{dr.low(b,{at:.24,s:.9,a:1.1});P(b,"tomL",{at:.42,r:.7,amp:.8});dr.leaves(b,.3,.6,.7)}]},
    /* the ground opens in small steps and a bush says pop */
    dr_roots:{t:.2,p:[b=>{dr.rip(b,0,.8,.8,.03);N(b,700,{at:.02,dust:240,a:.02,h:.2,d:.1,amp:.9})},b=>{for(let k=0;k<5;k++)creak(b,{at:.08+k*.09,dur:.11,r0:40+12*k,r1:100+30*k,f:260+70*k,amp:.8+.05*k})},b=>{T(b,240,{at:.58,g:640,k:.03,a:.004,d:.05,amp:.9});dr.wood(b,.58,.8,.8);each([0,4,7,12],(n,k)=>dr.ring(b,{at:.6+k*.05,n,a:.5,d:.3}));dr.leaves(b,.6,.7,.35)}]},
    /* three old friends sit down, somebody pours, and the moon falls into the garden */
    dr_moon:{ult:1,t:1.05,dur:4,p:[b=>{each([0,.16,.32],(t,k)=>{dr.wood(b,t,.7,.9-.12*k);P(b,"tomL",{at:t,r:1.1-.12*k,amp:.5})});each([0,2,4,7,9,12,16],(n,k)=>dr.ring(b,{at:.1+k*.09,n,a:.55,d:.6}))},b=>{for(const n of[12,19,24])T(b,note(n),{at:.4,g:note(n-7),k:.5,a:.25,h:.15,d:.06,amp:.3,vib:.01,vr:5});T(b,1400,{at:.5,g:190,k:.12,a:.1,h:.2,d:.05,amp:.35})},b=>{dr.low(b,{at:.84,s:1,a:1.7});thud(b,42,1.2,.36,.84);dr.wood(b,.84,1.1,.4);dr.rip(b,.86,.7,.55,.06,4);each([-12,-5,0,7],(n,k)=>dr.ring(b,{at:.86+k*.03,n,a:.6,d:1.1}));creak(b,{at:.95,dur:.7,r0:70,r1:10,f:240,amp:.8});dr.leaves(b,1,.6,1.4)}],drive:1.35},
    /* petals are lighter than anybody thinks, until there are enough of them */
    dr_petals:{p:[b=>{for(let k=0;k<12;k++)W(b,{at:.02+k*.05,dur:.1,f:[900+40*k,1900+120*k,1200],pk:.4,q:.8,amp:.35+.04*k})},b=>each([0,4,7,9,12,16,19],(n,k)=>dr.ring(b,{at:.08+k*.062,n:n+12,a:.6,d:.25})),b=>{T(b,150,{at:.12,g:420,k:.35,a:.12,h:.32,d:.06,amp:.5});dr.low(b,{at:.04,s:.3,a:.5})}]},
    /* plank after plank */
    dr_bark:{t:.25,p:[b=>creak(b,{dur:.3,r0:30,r1:160,f:420,amp:1}),b=>each([.12,.2,.27,.33,.38,.42],(t,k)=>{P(b,"mar",{at:t,r:.5+.045*k,amp:.8,d:.06});M(b,300+45*k,WOOD,{at:t,d:.03,amp:.8})}),b=>{dr.low(b,{at:.46,s:.7});dr.wood(b,.46,1,.55);dr.roar(b,.5,.35,.25,.85)}]},
    /* something stings, there and there and there, and now it itches */
    dr_nettles:{p:[b=>dr.leaves(b,0,1.2,.22),b=>{let t=.1;for(let k=0;k<10;k++){T(b,rr(1500,2500),{at:t,g:700,k:.008,d:.008,amp:.9});N(b,4200,{at:t,d:.005,amp:.6});t+=.03+.03*((k*3)%4)/2}N(b,2900,{at:.3,a:.1,h:.35,d:.1,amp:.4,q:2.4,am:.9,ar:23})},b=>{dr.rip(b,.02,.6,1.1,.02);P(b,"rub3",{at:.35,r:1.5,len:.4,a:.1,amp:.6})}]}},
  want:"hitHeavy root growl slam rake bite leaf bell moon bossSlam bow swingHeavy gust sackWind munch bossRoar stab fanBig staffGrow whip leap land swing bone fan ult artDrum procHit selfGuard foeWeak ctlHold hitSteel gong water",
  role:{rake(b,i){dr.rip(b,0,1.1,[.8,.9,.7][i%3],[.04,.034,.05][i%3],4);dr.wood(b,.01,.5,.9);N(b,700,{at:.04,dust:220,a:.01,h:.05,d:.08,amp:.8})},growl(b,i){dr.roar(b,0,1,[.4,.34,.46][i%3],[.9,1,.82][i%3])},root(b,i){creak(b,{dur:.3,r0:[30,40,24][i%3],r1:[120,150,95][i%3],f:[300,360,260][i%3],amp:1.1});dr.wood(b,.02,.6,.8);dr.leaves(b,.1,.5,.2)},
    leaf(b,i){dr.leaves(b,0,1.1,[.22,.3,.18][i%3]);dr.ring(b,{at:.02,n:[7,9,4][i%3],a:.25,d:.15})},bossRoar(b,i){throat(b,[118,108][i%2],[62,58][i%2],1,[900,400,1350,800],1.5,{am:.8,ar:23,air:.6});dr.roar(b,.05,1,1,.9)},bell(b,i){dr.ring(b,{n:[-5,0,-3][i%3],a:1,d:.8});dr.ring(b,{at:.05,n:[2,7,4][i%3],a:.5,d:.7});dr.wood(b,0,.3,1)}}};

/* ===================================================== Tiger Might ===================================================== */
/* a sword of peach wood, three rain bells on its guard, and the magistrate's block that ends every discussion. The weather comes when it is told to */
const sh=HERO.shaman={use:"wb2 cajB slap3 hbell2 agoH tomH gong1 timp4 clave1 bd2 snrL",
  tint(b){const c=b.slice();for(const[k,g]of[[floor(.058*44100),.6],[floor(.116*44100),.3]])for(let i=k;i<b.length;i++)b[i]+=g*c[i-k];body(b,[[920,6,1],[1800,5,.5]]);drive(b,1.6);hpf(b,120)},
  block(b,at,a=1,s=.5,r=1){P(b,"wb2",{at,r:(.86-.34*s)*r,amp:a});P(b,"slap3",{at,r:(.9-.3*s)*r,amp:a*.8});P(b,"cajB",{at,r:1.5-.5*s,amp:a*(.4+.4*s)});M(b,(860-330*s)*r,WOOD,{at,d:.03+.03*s,amp:a*.6})},
  bells(b,at,a=1,n=3,r=1,gap=.03){for(let k=0;k<n;k++)P(b,"hbell2",{at:at+k*gap,r:(.62+[0,.09,.21,.31][k&3])*r,amp:a*(1-.15*k),d:.22})},
  hit(b,{at=0,a=1,s=.5,r=1}){sh.block(b,at,a,s,r);if(s>.12)sh.block(b,at+.045+.025*s,a*.42,s*.4,r*1.25);sh.bells(b,at+.012,a*(.14+.1*s),2+floor(s*2),1.1-.2*s)},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){for(const[t,k]of[[0,1],[.42,.75]])W(b,{at:at+dur*t,dur:dur*.5,f:[900-300*s,2400-900*s+120*(i&3),900-300*s],q:1.5,pk:.25,amp:a*k});sh.bells(b,at+dur*.06,a*.4,3,1.15-.2*s,dur*.24);sh.block(b,at+dur*.42,a*.16,0,1.3)},
  mark(b,at,a,i=0){sh.block(b,at,a*.8,.15,[1.2,1.3,1.1][i%3]);sh.block(b,at+[.1,.085,.12][i%3],a*.5,.05,[1.4,1.5,1.3][i%3]);sh.bells(b,at+.02,a*.9,3,[1,.9,1.1][i%3],.055)},
  low(b,{at=0,a=1,s=.5}){P(b,"tomH",{at,r:.95-.35*s,amp:a});P(b,"bd2",{at,r:1-.3*s,amp:a*.6});if(s>.5)N(b,140,{at:at+.03,type:"lp",a:.02,h:.1*s,d:.25*s,amp:a*.7,am:.6,ar:11})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n);P(b,"agoH",{at,r:f/696*2,amp:a*.4,d});for(const[q,k,e]of[[1,1,1],[2,.5,.7],[2.4,.35,.6],[3,.3,.45],[4.5,.15,.3]])M(b,f*q,[[1,1,1]],{at,d:d*1.6*e,amp:a*.5*k})},
  tex(b,{at=0,a=1,dur=.2}){for(let k=0;k<2+dur*7;k++)sh.block(b,at+dur*pow(k/(2+dur*7),1.2),a*.22,0,rr(1.2,1.6));sh.bells(b,at,a*.18,3,1.3,dur*.3)},
  bolt(b,at,a=1){P(b,"snrL",{at,r:1.3,amp:a*.8,d:.05});N(b,3800,{at,g:260,k:.05,type:"lp",a:.0008,d:.09,amp:a*1.2});P(b,"timp4",{at:at+.01,r:.7,amp:a*.8});N(b,150,{at:at+.05,type:"lp",a:.03,h:.12,d:.22,amp:a,am:.65,ar:12})},
  rasp(b,at,f,g,dur,a=1){throat(b,f,g,dur,[760,560,1450,1200],a,{at,am:.8,ar:41,air:.7});throat(b,f*.5,g*.5,dur,[420,360,1000,850],a*.4,{at,am:.6,ar:20,air:.2})},
  L(b,i){sh.air(b,{dur:.22,s:.06*i},i);if(i>2)P(b,"wb2",{at:.03,r:1.3,amp:.08,d:.02})},
  H(b,i){W(b,{dur:.34,f:[300,1100,400],q:1.2,pk:.4});W(b,{at:.26,dur:.38,f:[400,1700,500],q:1.2,pk:.6});for(let k=0;k<6;k++)sh.bells(b,.04+.085*k,.2+.05*k,1,.9+.08*k);if(i&1)sh.rasp(b,.12,92,110,.3,.25)},
  l(b,i){const n=i>>1,r=[1,1.12,1.06,.93,1.17,1.01,1.24,1.06][i];sh.block(b,0,1,.1+full[n]*.8,r);sh.block(b,[.05,.055,.06,.066][n],.4+.08*n,0,1.3*r);sh.bells(b,.008,.2+.05*n,1+n,[1,1.12,1.25,1][n]*r);thump(b,150-18*n,.35,.03)},
  h(b,i){sh.hit(b,{s:[.65,.78,.72,.88,.7][i],r:[1,.9,1.1,.94,1.05][i]},i);sh.low(b,{s:.5,a:.9});if(i&1)sh.bolt(b,.05,.5);sh.bells(b,.03,.35,4,[.8,.9,.74,.84,.7][i],.04);if(i===2)sh.ring(b,{at:.01,n:-5,a:.6,d:.3});if(i===4){sh.block(b,.11,.6,.4,.9);sh.block(b,.2,.35,.3,.95)}},
  F(b,i){sh.block(b,0,1.4,1,[1,.9,1.1,.95][i]);sh.low(b,{s:1,a:1.2});thud(b,48,.8,.2);P(b,"gong1",{at:.01,r:[.95,.84,1.05,.75][i],amp:.7,d:.8});sh.bells(b,.05,.5,4,.6,.09);
    if(i===0){sh.block(b,.22,.8,.8);sh.block(b,.44,.6,.8)}if(i===1)sh.bolt(b,.14,1);if(i===2)each([0,7,12,16],(n,k)=>sh.ring(b,{at:.12+k*.09,n:n-5,a:.6,d:.5}));if(i===3){sh.rasp(b,.16,130,88,.4,.7);sh.block(b,.62,.5,.6)}drive(b,1.3)},
  C(b,i){sh.block(b,0,1.3,.7,[1.1,1,1.2,.92][i]);P(b,"clave1",{r:[.7,.62,.8,.66][i],amp:1});sh.ring(b,{n:[7,12,4,9][i],a:.9,d:.3});sh.bells(b,0,.8,3,1.2,.02);sh.low(b,{s:.4,a:.7});if(i&1)sh.block(b,.07,.8,.5,1.25)},
  say(b,i,j){if(j===0)sh.rasp(b,0,[122,136,112,128][i%4],[104,100,98,110][i%4],[.13,.17,.11,.15][i%4]);
    if(j===1){sh.rasp(b,0,[190,205,178,212][i%4],[108,114,100,118][i%4],.25);if(i>1)N(b,2600,{at:.22,a:.02,d:.06,amp:.3,q:1})}
    if(j===2)each([0,.5],(t,k)=>{sh.rasp(b,t,118-12*k,82,.32,.8);breath(b,{at:t+.3,dur:.18,a:.5,v:[640,480,1500,1200],amp:.7})});
    if(j===3){sh.rasp(b,0,110,[180,168][i%2],.36,.9);sh.rasp(b,.34,[186,172][i%2],[92,88][i%2],.85,1.3);sh.block(b,0,.5,.5);sh.block(b,.34,1,.9);sh.bolt(b,.36,.7);sh.bells(b,.4,.35,4,.7,.12)}},
  kit:{d(b,i){sh.block(b,0,1,0,i?1.2:1.05)},t(b,i){sh.block(b,0,1,i?.5:.6)},k(b,i){P(b,"clave1",{r:i?.62:.7});P(b,"slap3",{r:1.3,amp:.4})},c(b,i){sh.bells(b,0,1,2,i?1:.84,.02);sh.ring(b,{n:i?7:4,a:.6,d:.3})},B(b,i){sh.low(b,{s:.95});sh.block(b,0,.9,.95)}},
  /* thunder is stamped; deer and goat, one after the other; a file gets a bell */
  path:[(b,{at,n,a,last})=>{if(last)sh.bolt(b,at,a);else{P(b,"timp4",{at,r:.8+.03*n,amp:.8*a,d:.12});N(b,2600,{at,g:500,k:.02,type:"lp",d:.03,amp:.7*a})}},
    (b,{at,n,a,last})=>{const g=n&1;throat(b,(g?330:235)+6*n,(g?300:215)+4*n,last?.22:.07,[620,560,1300+300*g,1250],a,{at,am:g?.9:.2,ar:g?17:30,air:.3});P(b,"clave1",{at,r:.6,amp:.4*a})},
    (b,{at,n,a,last})=>{sh.bells(b,at,a,last?3:1,pow(2,(n-4)/12),.035);sh.block(b,at,.5*a,.1,1.1)}],
  sig:{
    /* the first word of thunder, handed on from head to head */
    sh_chain:{p:[b=>{sh.block(b,0,.9,.6);sh.bells(b,.01,.4,3)},b=>{let t=.08;for(let k=0;k<5;k++){N(b,3900-500*k,{at:t,g:420,k:.03,type:"lp",a:.0008,d:.045,amp:1.1-.13*k});T(b,1500-190*k,{at:t,type:1,g:150,k:.02,d:.05,amp:.7-.08*k});P(b,"snrL",{at:t,r:1.5-.12*k,amp:.6,d:.03});t+=.115+.018*k}},b=>{P(b,"timp4",{at:.09,r:.75,amp:.9});N(b,140,{at:.2,type:"lp",a:.1,h:.35,d:.25,amp:1,am:.65,ar:10})}]},
    /* wood on wood, and the wind gets up from its chair */
    sh_tablet:{lead:1,p:[(b,i)=>{sh.block(b,0,.8,.9)},b=>{W(b,{at:.02,dur:1.1,f:[260,1700,300],pk:.25,q:.9,wob:.35,wr:4.2,amp:1.8});for(const n of[7,12])N(b,note(n+12),{at:.06,a:.12,h:.4,d:.18,q:11,amp:1})},b=>{sh.low(b,{s:.8});sh.ring(b,{at:.02,n:0,a:.5,d:.6});sh.bells(b,.3,.25,4,.9,.1)}]},
    /* a lid, a hiss, and somebody should not have stood there */
    sh_oil:{t:.25,p:[b=>{each([0,.06,.11,.15],(t,k)=>M(b,430+90*k,PLATE,{at:t,d:.09,amp:1-.12*k}));T(b,150,{at:.1,g:330,k:.05,a:.01,d:.05,amp:.7})},b=>{N(b,5600,{at:.22,type:"hp",a:.004,h:.25,d:.22,amp:.8,am:.4,ar:37});crackle(b,1.2,.5,.22,1800,420);bubbles(b,18,.6,.6,.24,320,760);N(b,480,{at:.22,g:1300,k:.06,type:"lp",a:.01,h:.1,d:.12,amp:.9})},b=>{sh.low(b,{at:.21,s:.6});sh.block(b,.21,.6,.5)}]},
    /* four slaps on the altar: wind, clouds, thunder, rain. Then the answer */
    sh_altar:{ult:1,t:1.05,dur:4.2,p:[b=>each([.19,.34,.49,.64],(t,k)=>{sh.block(b,t,1+.12*k,.7+.08*k,1-.05*k);sh.ring(b,{at:t,n:[-5,0,2,7][k],a:.6,d:.4})}),b=>{N(b,130,{at:.3,type:"lp",a:.2,h:.3,d:.1,amp:.9,am:.6,ar:9});sh.bolt(b,.86,1.5);sh.bolt(b,1.02,.8);N(b,4200,{at:1.05,a:.3,h:.7,d:.4,amp:.45,q:.5});N(b,5200,{at:1.05,dust:600,a:.3,h:.7,d:.3,amp:.5,q:2})},b=>{sh.low(b,{at:.86,s:1,a:1.6});thud(b,41,1.2,.36,.86);P(b,"gong1",{at:.86,r:.62,amp:1.2});sh.bells(b,.95,.4,4,.55,.16)}],drive:1.5},
    /* brush, a wet pop, and a small voice that is very surprised */
    sh_frog:{t:.26,p:[b=>{N(b,2300,{a:.03,h:.08,d:.04,amp:.8,am:.5,ar:31});sh.block(b,.17,.7,.3,1.1)},b=>{T(b,210,{at:.2,g:760,k:.02,a:.002,d:.035,amp:1.1});each([.36,.53],(t,k)=>{throat(b,175+30*k,215+30*k,.1,[620,820,1150,1450],1.2,{at:t,am:.95,ar:44,air:.1})})},b=>{wave(b,{at:.2,a:.45,dur:.2,f:2200,g:400,drops:6});sh.low(b,{at:.2,s:.3,a:.5})}]},
    /* two fingers in the mouth; hooves come from the left, hooves come from the right */
    sh_escort:{p:[b=>{T(b,1250,{g:1900,k:.06,a:.012,h:.09,d:.02,amp:.7,vib:.02,vr:27});T(b,1500,{at:.17,g:2150,k:.04,a:.012,h:.06,d:.02,amp:.7})},b=>{throat(b,250,205,.18,[560,460,1150,950],.9,{at:.3,am:.15,ar:25,air:.4});throat(b,390,340,.24,[720,600,1700,1500],.9,{at:.48,am:.95,ar:16,air:.3})},b=>{for(let k=0;k<11;k++){M(b,k%3===2?520:700,WOOD,{at:.26+k*.052+(k%3===1?.014:0),d:.03,amp:.5+.03*k})}sh.low(b,{at:.8,s:.5,a:.8})}]},
    /* one knock for silence, names on paper, three knocks for the sentence */
    sh_summons:{lead:1,p:[(b,i)=>sh.block(b,0,1.3,1),b=>{paper(b,{at:.14,n:7,a:.8,gap:.045,f:3000});for(let k=0;k<4;k++)sh.bells(b,.16+k*.08,.35,1,[1,1.2,1.33,1.5][k])},b=>{each([.54,.65,.79],(t,k)=>sh.block(b,t,.8+.2*k,.5+.2*k,1-.06*k));sh.low(b,{at:.79,s:.7});P(b,"gong1",{at:.79,r:1.3,amp:.5,d:.3})}]}},
  want:"hitHeavy procHit slam stamp splash fire gust beam woodfish bell tock bullCharge paper root hitSteel swing bellSmall growl swingHeavy whip brush somersault page gong ult artDrum bossSlam selfRush foeWeak ctlCharm interrupt warDrum water chain clone",
  role:{beam(b,i){sh.bolt(b,0,1.1);sh.bells(b,.01,.2,3)},stamp(b,i){sh.block(b,0,1.2,[.7,.85,.6][i%3]);sh.low(b,{s:.4,a:.6})},woodfish(b,i){sh.block(b,0,1,.05,[1,1.12,.9][i%3])},tock(b,i){sh.block(b,0,1.2,.6,[1,.92][i%2]);sh.block(b,.075,.45,.1,1.25);sh.bells(b,.02,.2,2)},
    bell(b,i){sh.ring(b,{n:[0,2,-3][i%3],a:1,d:.8});sh.bells(b,0,.5,3,.7,.05)},bellSmall(b,i){sh.bells(b,0,1,3,[1,1.1,.92][i%3],.022)},growl(b,i){sh.rasp(b,0,[100,112,92][i%3],[80,86,74][i%3],.4)}}};

/* ===================================================== Nezha ===================================================== */
/* a spear with a flame for a tip, two wheels that never stop humming, and a gold ring that always comes back. He is seven years old and not sorry */
const ev=HERO.evoker={use:"triO chimeH darbT darbD bong hatC tambT",
  tint(b){for(let i=0;i<b.length;i++)b[i]*=.65+.35*(.5+.5*sin(i*6.2832*12/44100));hpf(b,190);body(b,[[1320,7,.8],[2650,5,.6]])},
  puff(b,at,a=1,s=.5,r=1){N(b,520*r,{at,g:(2100-700*s)*r,k:.022+.03*s,type:"lp",a:.003,h:.01+.03*s,d:.025+.08*s,amp:a});N(b,2700,{at,dust:420,a:.004,h:.03+.08*s,d:.03+.12*s,amp:a*.8,q:1.3})},
  wheel(b,at,a,dur,f=52,g=170){T(b,f,{at,g,k:dur*.35,a:dur*.15,h:dur*.5,d:dur*.12,amp:a*.9,am:.3,ar:13});T(b,f*4,{at,g:g*4,k:dur*.35,a:dur*.2,h:dur*.45,d:dur*.12,amp:a*.25,am:.45,ar:13});N(b,1000,{at,g:2100,k:dur*.4,a:dur*.15,h:dur*.5,d:dur*.12,amp:a*.6,q:.9,am:.45,ar:13})},
  gold(b,at,a=1,r=1,d=.3){P(b,"triO",{at,r:.72*r,amp:a*.7,d,am:.35,ar:13});P(b,"chimeH",{at,r:1.18*r,amp:a*.35,d:d*.7});T(b,1560*r,{at,a:.002,d:d*.5,amp:a*.25})},
  hit(b,{at=0,a=1,s=.5,r=1}){ev.puff(b,at,a*(.75+.2*s),s,r);P(b,"darbT",{at,r:(1.35-.6*s)*r,amp:a*.8});ev.gold(b,at+.003,a*(.45+.3*s),(1.1-.3*s)*r,.06+.28*s);each([.028,.056],(t,k)=>P(b,"darbT",{at:at+t*(1+s),r:(1.5-.5*s+.12*k)*r,amp:a*(.5-.15*k)}));if(s>.4)P(b,"darbD",{at:at+.004,r:1.2-.4*s,amp:a*s})},
  air(b,{at=0,a=1,s=.5,dur=.3},i=0){ev.wheel(b,at,a*(.5+.3*s),dur,48+5*(i&3),180-60*s);W(b,{at,dur:dur*.5,f:[900,3300-900*s,1500],pk:.3,q:1.4,amp:a*.55})},
  low(b,{at=0,a=1,s=.5}){P(b,"darbD",{at,r:1.05-.4*s,amp:a});T(b,170-60*s,{at,g:62-12*s,k:.03+.03*s,d:.06+.13*s,amp:a*.7})},
  ring(b,{at=0,a=1,n=0,d=.3}){const f=note(n+12);P(b,"chimeH",{at,r:f/1322*2,amp:a*.35,d});M(b,f,[[1,1,1],[2.76,.45,.5],[5.4,.2,.25]],{at,d:d*.9,amp:a*.5});T(b,f*2,{at,a:.002,d:d*.4,amp:a*.15,am:.5,ar:13})},
  tex(b,{at=0,a=1,dur=.2}){N(b,3000,{at,dust:380,a:.01,h:dur*.5,d:dur*.3,amp:a*1.2,q:1.4});for(let k=0;k<1+dur*8;k++)P(b,"tambT",{at:at+dur*rr(0,1),r:rr(.7,1.1),amp:a*.25,d:.03})},
  mark(b,at,a,i=0){let t=at,g=[.1,.115,.09][i%3];for(let k=0;k<5;k++){ev.gold(b,t,a*(.8-.12*k),[1,.9,1.1][i%3]*(1+.03*k),.05);t+=g;g*=.74}ev.puff(b,at,a*.6,.5,1.2);ev.wheel(b,at,a*.5,.3,60,200)},
  kid(b,at,f,g,dur,a=1,v=[900,1150,2300,2700]){throat(b,f,g,dur,v,a,{at,am:.05,ar:9,air:.3})},
  L(b,i){W(b,{dur:.12,f:[1500,[3400,3000,3800,2700,3200][i],1700],pk:.4,q:1.2});ev.wheel(b,0,.35,.24,60+6*i,190)},
  H(b,i){ev.wheel(b,0,1,.6,[42,48,38,54][i],[230,260,210,280][i]);N(b,400,{g:1500,k:.3,type:"lp",a:.35,h:.1,d:.05,amp:.7});if(i&1)ev.gold(b,.3,.12,1.1,.15)},
  l(b,i){const n=i>>1,r=[1,1.13,1.08,.94,1.2,1.03,1.3,1.12][i];N(b,3100*r,{d:.006,amp:.8,q:1});P(b,"darbT",{r:(1.35-.08*n)*r,amp:.9});ev.puff(b,.004,.5+.1*n,.05+.1*n,r*1.1);ev.gold(b,.002,.22+.05*n,1.15*r,.05+.03*n);if(i&1)P(b,"bong",{at:[.034,.03,.026,.038][n],r:1.2*r,amp:.6});if(n>1)P(b,"darbD",{r:1.3-.1*n,amp:.5})},
  h(b,i){ev.hit(b,{s:[.65,.78,.72,.86,.7][i],r:[1,.9,1.12,.95,1.05][i]},i);ev.low(b,{s:.5,a:.9});ev.gold(b,0,.7,[.8,.72,.9,.76,.85][i],.3);if(i&1)ev.wheel(b,.04,.5,.3,60,210);if(i===2)ev.puff(b,.1,.7,.6);if(i===4)each([.07,.13,.18],(t,k)=>P(b,"darbT",{at:t,r:1.2+.1*k,amp:.5}))},
  F(b,i){ev.hit(b,{s:1,r:[1,.9,1.1,.95][i]},i);ev.low(b,{s:1,a:1.2});thud(b,54,.8,.18);flame(b,{at:.03,a:.9,dur:.55,f:300,g:2100,sparks:1.2});ev.gold(b,0,1,[.52,.46,.58,.5][i],.8);
    if(i===0)each([.2,.27,.34,.41,.48],(t,k)=>ev.ring(b,{at:t,n:[0,4,7,9,12][k],a:.45,d:.25}));if(i===1){let t=.25,g=.14;for(let k=0;k<7;k++){ev.gold(b,t,.5-.05*k,.8+.02*k,.06);t+=g;g*=.78}}if(i===2)ev.wheel(b,.12,.9,.8,44,210);if(i===3){ev.low(b,{at:.18,s:.8,a:.7});ev.low(b,{at:.32,s:.9,a:.8});ev.puff(b,.32,.8,1)}drive(b,1.25)},
  C(b,i){ev.gold(b,0,1.1,[1.05,.9,1.2,.98][i],.4);P(b,"darbT",{r:1,amp:1});ev.puff(b,0,1,.4,1.3);ev.ring(b,{n:[12,16,7,19][i],a:.5,d:.3});ev.low(b,{s:.35,a:.7});if(i&1)ev.gold(b,.06,.7,1.3,.2)},
  say(b,i,j){if(j===0)ev.kid(b,0,[410,440,390,470][i%4],[360,470,345,400][i%4],[.09,.12,.08,.1][i%4],1,[[950,900,2100,2000],[700,1000,1700,2400],[1050,950,2400,2200],[600,560,2700,2600]][i%4]);
    if(j===1)ev.kid(b,0,[560,600,530,620][i%4],[400,420,380,390][i%4],.2,1,[1150,850,2500,2000]);
    if(j===2)each([0,.5],(t,k)=>{ev.kid(b,t,420-30*k,350,.22,.8,[700,560,1900,1600]);breath(b,{at:t+.22,dur:.18,a:.5,v:[900,700,2300,1900],amp:.6})});
    if(j===3){ev.kid(b,0,392,440,.13,.7);ev.kid(b,.16,440,[587,554][i%2],.2,.9);ev.kid(b,.38,[587,554][i%2],[784,740][i%2],.75,1.2,[850,1200,1900,2800]);each([1.18,1.28,1.37,1.45],(t,k)=>ev.kid(b,t,620-40*k,520-40*k,.05,.6));ev.puff(b,.38,.9,1);ev.gold(b,.38,.6,.8,.7)}},
  kit:{d(b,i){P(b,"darbT",{r:i?1.3:1.15});N(b,3000,{d:.005,amp:.5})},t(b,i){P(b,"darbD",{r:i?1.2:1.05,d:.18});ev.puff(b,0,.4,.1)},k(b,i){P(b,"bong",{r:i?1.25:1.1});P(b,"hatC",{r:1.2,amp:.4})},c(b,i){ev.ring(b,{n:i?7:12,d:.3});ev.gold(b,0,.3,1,.2)},B(b,i){ev.low(b,{s:.95});ev.hit(b,{s:.85,a:.6},i)}},
  /* it spits; a drop and a petal; another arm, another drum */
  path:[(b,{at,n,a,last})=>{ev.puff(b,at,a,last?.8:.15,pow(2,n/16));if(last)ev.wheel(b,at,.5*a,.25,70+6*n,200)},
    (b,{at,n,a,last})=>{const f=note(n+12);T(b,f*.6,{at,g:f*1.3,k:.018,a:.002,d:.025,amp:.9*a});pluck(b,f,{at:at+.012,amp:.5*a,len:last?.7:.25,bright:.5})},
    (b,{at,n,a,last})=>{P(b,"darbT",{at,r:.9+.05*n,amp:a});P(b,"tambT",{at,r:1,amp:.5*a});if(last)ev.gold(b,at,.8*a,.8+.03*n,.35)}],
  sig:{
    /* cheeks full of air, and then he says what he thinks */
    evoker_breath:{t:.12,p:[b=>breath(b,{dur:.18,a:.85,v:[700,1300,2100,3200],amp:.8}),b=>{flame(b,{at:.18,a:1.3,dur:.7,f:380,g:2700,sparks:1.4});N(b,1000,{at:.18,a:.02,h:.45,d:.15,amp:.8,q:1,am:.6,ar:29})},b=>{ev.kid(b,.18,300,520,.4,.5,[800,1200,1700,2600]);ev.low(b,{at:.19,s:.7})}]},
    /* a thin blue line of water that can be steered */
    evoker_stream:{t:2.2,dur:2.9,p:[b=>pluck(b,note(12),{amp:.8,len:.6,bright:.6}),b=>{N(b,2300,{at:.02,a:.05,h:1.95,d:.12,amp:.8,q:1.6,am:.5,ar:21});for(let k=0;k<34;k++){const f=note([12,14,16,19,21,24][(k*5)%6]);T(b,f,{at:.03+k*.03,g:f*1.5,k:.02,a:.003,d:.02,amp:.7})}},b=>{wave(b,{at:1.06,a:1,dur:.3,f:3200,g:500,drops:8});ev.low(b,{at:1.06,s:.5,a:.8})}]},
    /* a bud under the floor, it holds its breath, it opens all at once */
    evoker_storm:{t:.14,dur:1.9,p:[b=>{W(b,{dur:.3,f:[900,2600,1400],pk:.5,q:1.1,amp:.9});ev.gold(b,.02,.6,1.3,.2)},b=>{ev.wheel(b,.1,1,.9,70,250);each([.14,.29,.44,.59,.74,.89],(t,k)=>{ev.gold(b,t,.55+.06*k,.92+.05*k,.14);P(b,"darbT",{at:t+.004,r:1.1+.05*k,amp:.5})})},b=>{ev.gold(b,1.05,1.2,.6,.6);ev.ring(b,{at:1.05,n:0,a:.6,d:.6});ev.low(b,{at:1.05,s:.9,a:1.1});ev.hit(b,{at:1.05,s:.8,a:.7})}]},
    evoker_bloom:{t:.24,p:[b=>{T(b,110,{g:260,k:.3,a:.1,h:.2,d:.03,amp:.8,am:.5,ar:15});each([0,.12,.22,.29],(t,k)=>P(b,"bong",{at:t,r:.9+.12*k,amp:.4+.1*k}))},b=>each([0,4,7,11,14,19],(n,k)=>{pluck(b,note(n),{at:.36+k*.018,amp:.7,len:.9,bright:.7});ev.ring(b,{at:.37+k*.03,n,a:.4,d:.35})}),b=>{ev.low(b,{at:.36,s:.9,a:1.1});ev.puff(b,.36,.9,.8);W(b,{at:.36,dur:.4,f:[600,2300,900],pk:.2,q:.8,amp:.7})}]},
    /* the wheels scream once round the room, three heads laugh, six arms land */
    evoker_flight:{ult:1,t:2.05,dur:4.2,p:[b=>{T(b,60,{g:340,k:.4,a:.08,h:.68,d:.04,amp:.6,am:.3,ar:14});N(b,600,{g:2300,k:.4,a:.08,h:.7,d:.05,amp:1,q:.9,am:.45,ar:14});W(b,{dur:.9,f:[300,2600,500],pk:.7,q:.9,wob:.35,wr:5})},b=>{flame(b,{at:.1,a:.9,dur:.9,f:300,g:2200,sparks:1.4});each([.5,.6,.7],(t,k)=>ev.kid(b,t,[440,523,659][k],[523,659,784][k],.12,.7));flame(b,{at:.92,a:1.2,dur:1,f:260,g:2500,sparks:1.3})},b=>{each([.72,.78,.84],(t,k)=>P(b,"darbT",{at:t,r:1+.12*k,amp:.6}));ev.low(b,{at:.92,s:1,a:1.7});thud(b,46,1.2,.34,.92);ev.gold(b,.92,1.2,.42,1.6);each([0,7,12,16,19],(n,k)=>ev.ring(b,{at:.94+k*.05,n:n-5,a:.5,d:.9}));ev.low(b,{at:1.1,s:.9,a:.8})}],drive:1.4},
    /* a long red sash, crack, crack, and everybody is one parcel */
    evoker_sash:{t:.24,p:[b=>{W(b,{dur:.42,f:[600,1900,2600],pk:.7,q:1,wob:.25,wr:14,amp:1});N(b,3600,{a:.1,h:.2,d:.08,amp:.35,q:1.2,am:.5,ar:12})},b=>each([.4,.5],(t,k)=>{N(b,2600+500*k,{at:t,g:900,k:.01,d:.02,amp:1.2,q:.8});P(b,"hatC",{at:t,r:1.1,amp:.5});ev.ring(b,{at:t+.01,n:7+5*k,a:.5,d:.2})}),b=>{T(b,300,{at:.52,g:120,k:.05,a:.004,d:.08,amp:.9});ev.low(b,{at:.52,s:.5});ev.kid(b,.62,520,600,.08,.5)}]},
    /* petal by petal he shuts himself in, and hums */
    evoker_petals:{t:.24,p:[b=>each([0,.07,.14,.21,.28,.35],(t,k)=>W(b,{at:t,dur:.12,f:[1500-120*k,2700-200*k,1200],pk:.35,q:.9,amp:.8})),b=>{each([19,16,14,12,7,4],(n,k)=>pluck(b,note(n),{at:.03+k*.07,amp:.7,len:.8,bright:.5}));ev.kid(b,.46,392,392,.36,.5,[420,420,1000,1000])},b=>{ev.low(b,{at:.44,s:.4,a:.8});ev.gold(b,.44,.4,.6,.5)}]},
    /* rings are thrown over necks: ding, ding, ding, and each is heavier than it looks */
    evoker_yoke:{t:.24,p:[b=>ev.wheel(b,0,.9,.3,70,240),b=>each([.16,.28,.4],(t,k)=>{ev.gold(b,t,1,1-.13*k,.4);P(b,"chimeH",{at:t,r:.8-.08*k,amp:.6,d:.3})}),b=>{each([.2,.32,.44],(t,k)=>{ev.low(b,{at:t,s:.4+.15*k,a:.7});M(b,300-30*k,PLATE,{at:t,d:.08,amp:.5})})}]}},
  want:"splash gong flare fire bell lotus ignite stab gust water rope fanBig bellSmall bossSlam coin swingHeavy hitHeavy hitSteel swing slam wave dash leap throw ult artDrum procHit selfGuard foeSlow ctlHold drum beam clone interrupt",
  role:{fire(b,i){flame(b,{a:1.2,dur:[.32,.26,.4][i%3],f:[380,450,330][i%3],g:2500,sparks:1.3});ev.wheel(b,0,.4,.3,70,220);P(b,"darbD",{r:1.2,amp:.4})},ignite(b,i){ev.puff(b,0,1,.4,[1,1.15,.9][i%3]);ev.gold(b,.005,.25,1.2,.1)},stab(b,i){W(b,{dur:.06,f:[1700,3600,2000],pk:.4,q:1.2,amp:.5});P(b,"darbT",{at:.02,r:[1.3,1.45,1.2][i%3],amp:1});ev.puff(b,.022,.5,.1,1.2);ev.gold(b,.022,.25,1.2,.08)},
    lotus(b,i){each([0,4,7,11,14],(n,k)=>pluck(b,note(n+(i&1?-5:0)),{at:k*.03,amp:.8,len:.9,bright:.7}));ev.ring(b,{at:.14,n:12,a:.4,d:.4})},gong(b,i){ev.gold(b,0,1,[.5,.45][i%2],1.1);ev.ring(b,{n:-12,a:.6,d:.8});ev.low(b,{s:.8,a:.8})},bell(b,i){ev.ring(b,{n:[-5,0,-3][i%3],a:1,d:.7});ev.gold(b,0,.5,.7,.5)}}};

/* ===================================================== the weapon itself ===================================================== */
/* One loud voice for every weapon, so different from all the others that a single blow names the hero with closed eyes. No two share pitch, length and rhythm at once:
     monk iron pole, long and wobbling    rogue a thin blade that goes through, and the bone under it cracks     mage a push of air without any knock     warrior nine teeth, one after the other
     paladin a wet spade and thin discs   priest one clean note of the bowl              hunter the string bends down, a point in wood   warlock ink, then the stamp
     deathknight a great drum, thunder rolls after it    demonhunter a moon that sings and turns        druid three rips and a growl              shaman the wooden block, three bells falling
     evoker a burst of sparks, the gold ring comes back
   hit(b,{at,a,s,r},i), air(b,{at,a,s,dur},i), fin(b,i) and crit(b,i) are added to the finisher and to the critical blow. eq cleans the finer painting under it, under: how far (dB) that one stays below;
   low: the weight under his hits (see weight in audio.js: pitch, length, skin, soft start, dB more or less), no two alike; swing: dB more or less for his swings */
const BAR=[[1,1,1],[2.76,.75,.7],[5.4,.5,.4],[8.93,.25,.22]],BOWL=[[1,1,1],[2.71,.28,.55],[5.15,.07,.3]];
const CORE={
  monk:{low:[60,.045,.35],under:-13,eq(b){hpf(b,120)},
    hit(b,{at=0,a=1,s=.5,r=1}){const f=(640-270*s)*r;M(b,f,BAR,{at,d:.12+.42*s,amp:a,beat:.034-.006*s});M(b,f*2.02,WOOD,{at,d:.012,amp:a*.8});T(b,f*.5,{at:at+.01,g:f*.62,k:.09,d:.08+.2*s,amp:a*.45,am:.8,ar:15-5*s})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){const wr=(s>.5?11:19)+(i&1)*2;T(b,150-40*s,{at,g:215-50*s,k:dur*.5,a:dur*.4,h:dur*.25,d:dur*.08,am:1,ar:wr,amp:a});W(b,{at,dur,f:[300,900-300*s,350],q:1.6,pk:.6,amp:a*.9,wob:.5,wr})},
    fin(b,i){M(b,[146,130,164,146][i],BAR,{at:.02,d:1,amp:.9,beat:.05})},crit(b,i){M(b,[690,760,620,720][i],BAR,{d:.45,amp:.8,beat:.022})}},
  warrior:{low:[50,.055,.6,.0015,2],under:-11,eq(b){lpf(b,2600);hpf(b,60)},
    hit(b,{at=0,a=1,s=.5,r=1}){const n=4+floor(5.4*s),g=.021+.004*s;for(let k=0;k<n;k++){const t=at+k*g*(.72+.07*k)+rr(-.003,.003),f=(860-46*k)*r*rr(.96,1.04);M(b,f,PLATE,{at:t,d:.014,amp:a*(1.4-.07*k)});N(b,1500*r,{at:t,d:.005,amp:a*.9,q:.8});T(b,170,{at:t,g:90,k:.01,d:.014,amp:a*.7})}
      if(s>.4)N(b,700,{at:at+n*g,g:260,k:.12,a:.02,h:.06*s,d:.09*s,amp:a*.45,q:.7})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur,f:[90,300-90*s,110],q:1.1,pk:.62,amp:a});const n=s>.5?7:3;for(let k=0;k<n;k++)M(b,rr(520,700),PLATE,{at:at+dur*(.1+.75*k/n),d:.012,amp:a*.16})},
    fin(b,i){for(let k=0;k<9;k++){const t=.3+k*.05;M(b,(420-20*k)*[1,.9,1.1,.95][i],PLATE,{at:t,d:.02,amp:.5-.035*k})}},crit(b,i){P(b,"cowL",{r:[1.5,1.3,1.7,1.4][i],amp:1.1,d:.2})}},
  paladin:{low:[55,.05,.25,.004],under:-9,eq(b){hpf(b,420)},
    hit(b,{at=0,a=1,s=.5,r=1},i=0){N(b,2600*r,{at,g:5200*r,k:.05,a:.006,h:.02+.04*s,d:.025+.04*s,amp:a,q:.7});const n=5+floor(9*s);for(let k=0;k<n;k++)M(b,rr(4300,7600)*r,[[1,1,1],[1.38,.7,.8]],{at:at+.02+(.1+.4*s)*pow(k/n,1.25),d:.03+.07*s,amp:a*.62*(1-.55*k/n)});
      T(b,260,{at:at+.05+.05*s,g:620,k:.035,a:.008,d:.03+.02*s,amp:a*.4});if(s>.5)T(b,210,{at:at+.21,g:520,k:.05,a:.01,d:.05,amp:a*.45})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){const n=3+floor(7*s);for(let k=0;k<n;k++)M(b,rr(4800,7800),[[1,1,1],[1.38,.7,.8]],{at:at+dur*.8*k/n+rr(0,.01),d:.035,amp:a*.4});W(b,{at,dur,f:[1200,3400,1500],q:.9,pk:.5,amp:a*.5})},
    fin(b,i){wave(b,{at:.12,a:.55,dur:.8,f:1900,g:380,drops:14})},crit(b,i){for(const f of[3520,4699,5920])M(b,f*[1,.94,1.06,1][i],[[1,1,1],[1.38,.5,.7]],{d:.3,amp:.6})}},
  rogue:{low:[76,.05,.35,.001,4],under:-15,eq(b){hpf(b,900)},
    hit(b,{at=0,a=1,s=.5,r=1},i=0){const n=s>.55?4:2;let t=at;for(let k=0;k<n;k++){const last=k===n-1,f=(k&1?2900:2150)*r*(1-.12*s);M(b,f,WOOD,{at:t,d:.006,amp:a*(last?1:.75)});N(b,5200,{at:t,type:"hp",d:.0035,amp:a*.7});t+=n===2?.044:.036-.006*k}
      if(s>.55)N(b,8200,{at:t-.02,type:"hp",a:.004,h:.02,d:.018,amp:a*.5});
      /* the blade goes through: a short fall of air, then the knock in the body. The heavy one breaks something */
      N(b,4200*r,{at,g:900,k:.03+.02*s,a:.0015,d:.04+.05*s,amp:a*1.15,q:.7});T(b,(250-90*s)*r,{at:at+.006,g:(110-48*s)*r,k:.016+.012*s,a:.001,d:.045+.1*s,amp:a*(1.1+.5*s)});
      if(s>.55){N(b,1500,{at:at+.012,g:260,k:.045,type:"lp",a:.001,d:.06+.07*s,amp:a*1.2});for(let k=0;k<3;k++)M(b,rr(620,980)*r,WOOD,{at:at+.03+.026*k,d:.02,amp:a*(.7-.15*k)})}},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){for(let k=0;k<(s>.5?3:2);k++)W(b,{at:at+k*(s>.5?.13:.055),dur:s>.5?.12:.06,f:[5200,9800,6200],q:1.8,pk:.35,amp:a*(k?1:.75)})},
    fin(b,i){let t=.16;for(let k=0;k<9;k++){M(b,[2300,1900,2700,1600][(k+i)&3],WOOD,{at:t,d:.006,amp:.8-.07*k});t+=.034+.007*k}},crit(b,i){N(b,9000,{type:"hp",a:.002,h:.03,d:.03,amp:.5});M(b,[3400,3700,3100,3500][i],WOOD,{d:.012,amp:.8});N(b,5200,{g:700,k:.05,a:.001,d:.09,amp:1.1,q:.7});T(b,[210,190,230,200][i],{at:.005,g:62,k:.03,d:.16,amp:1.4});M(b,[1480,1320,1560,1400][i],[[1,1,1],[2.76,.35,.5]],{at:.01,a:.002,d:.16,amp:.28})}},
  mage:{low:[52,.055,.2,.008,-2],under:-15,eq(b){lpf(b,1300)},
    hit(b,{at=0,a=1,s=.5,r=1},i=0){const u=.2+.42*s;W(b,{at,dur:u,f:[130*r,(560-170*s)*r,110*r],q:.8,pk:.24,amp:a*1.2});N(b,210*r,{at,type:"lp",a:.028+.02*s,h:.03,d:.05+.09*s,amp:a});W(b,{at:at+.03,dur:u*1.1,f:[380,1100,300],q:.9,pk:.3,amp:a*.4,wob:.35,wr:13})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){ma.ribs(b,at,s>.5?9:4,s>.5?.22:.06,a*.35,1);W(b,{at:at+.02,dur:dur*.95,f:[140,520-160*s,160],q:.75,pk:.65,amp:a*1.1})},
    fin(b,i){W(b,{at:.1,dur:1.4,f:[90,[420,520,360,460][i],80],q:.7,pk:.25,amp:1.2,wob:.25,wr:7})},crit(b,i){ma.ribs(b,0,7,.08,.7,1.2);W(b,{at:.02,dur:.55,f:[200,1500,160],q:.8,pk:.16,amp:1.2})}},
  priest:{low:[72,.045,.5],under:-14,eq(b){hpf(b,300)},
    hit(b,{at=0,a=1,s=.5,r=1},i=0){const f=note(s>.8?5:s>.45?12:[12,14,16,19][floor(i/2)&3]);M(b,f,BOWL,{at,a:.003,d:.16+.6*s,amp:a,beat:.005});M(b,f*2,[[1,1,1]],{at,a:.002,d:.05+.1*s,amp:a*.25})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){const f=note([12,14,9,16,7][i%5]);T(b,f*.97,{at,g:f,k:dur*.4,a:dur*.55,h:dur*.1,d:dur*.12,amp:a*.8});for(let k=0;k<3;k++)M(b,2350+190*k,[[1,1,1],[2.7,.3,.5]],{at:at+dur*(.15+.2*k),d:.05,amp:a*.22})},
    fin(b,i){M(b,note([0,-3,2,0][i]),BOWL,{d:1.7,amp:1,beat:.004});M(b,note([7,4,9,12][i]),BOWL,{at:.16,d:1.1,amp:.55})},crit(b,i){M(b,note([24,26,21,28][i]),BOWL,{d:.5,amp:.9,beat:.003})}},
  hunter:{low:[78,.036,.25],under:-14,eq(b){hpf(b,240)},
    hit(b,{at=0,a=1,s=.5,r=1}){const f=(262-90*s)*r;T(b,2500*r,{at,g:1250*r,k:.05+.03*s,a:.004,h:.02,d:.022+.02*s,amp:a*.7});T(b,f*2.1,{at,g:f,k:.022+.02*s,d:.07+.13*s,type:1,amp:a*.9});K(b,f,{at,amp:a*1.1,damp:pow(.001,1/(f*(.2+.45*s))),bright:.85,s:.35,pos:.12});const t=at+.06+.03*s;M(b,(520-120*s)*r,WOOD,{at:t,d:.02+.012*s,amp:a*1.1});thump(b,130,a*.4,.03,t)},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){if(s>.5){creak(b,{at,dur:dur*.72,r0:28,r1:95,f:430,amp:a});T(b,120,{at,g:210,k:dur*.6,a:dur*.6,d:.03,type:1,amp:a*.2});T(b,1500,{at:at+dur*.74,g:2700,k:.05,a:.01,h:.04,d:.03,amp:a*.6})}else{T(b,300,{at,g:170,k:.02,d:.04,type:1,amp:a*.5});T(b,2900,{at:at+.02,g:1700,k:.07,a:.006,h:.05,d:.025,amp:a*.8})}},
    fin(b,i){for(const n of[0,-5,-12])K(b,note(n-12)*[1,.94,1.06,1][i],{at:.012*-n*.5,amp:.8,damp:pow(.001,1/(note(n-12)*1.3)),bright:.8,s:.4,pos:.1})},crit(b,i){T(b,560,{g:196*[1,1.1,.92,1][i],k:.03,d:.14,type:1,amp:.8});M(b,760,WOOD,{at:.05,d:.04,amp:1.1})}},
  warlock:{low:[66,.04,.6,.0015,2],under:-11,eq(b){hpf(b,240)},
    hit(b,{at=0,a=1,s=.5,r=1}){const t=at+.045+.035*s;T(b,330*r,{at,g:1500*r,k:.03+.02*s,a:.005,d:.028+.014*s,amp:a*1.5});W(b,{at,dur:.1+.06*s,f:[700,2300,900],q:5,pk:.5,amp:a});paper(b,{at:t+.03,a:a*.5,n:2+floor(3*s),gap:.045,f:4200});for(let k=0;k<2+4*s;k++)T(b,rr(330,620),{at:at+rr(0,.05),g:rr(900,1400),k:.018,a:.003,d:.012,amp:a*.4});M(b,(205-60*s)*r,[[1,1,1],[1.62,.5,.6],[2.4,.3,.4]],{at:t,d:.03+.024*s,amp:a*.8});N(b,420,{at:t,type:"lp",d:.014,amp:a*.5})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur:dur*.8,f:[500,1500-400*s,420],q:5,pk:.5,amp:a,wob:.25,wr:11});paper(b,{at:at+dur*.4,a:a*.5,n:s>.5?5:2,gap:.05})},
    fin(b,i){M(b,104,[[1,1,1],[1.62,.6,.7]],{at:.34,d:.12,amp:1.2});N(b,300,{at:.34,type:"lp",d:.05,amp:1});for(let k=0;k<6;k++)T(b,rr(260,420),{at:.5+.07*k,g:rr(700,1000),k:.02,a:.004,d:.02,amp:.35-.04*k})},crit(b,i){T(b,300,{g:1700,k:.04,a:.004,d:.05,amp:1.1})}},
  /* the skin of a great drum, the hammer on it, thunder that rolls away. swing: his wings beat softly, far below the blow */
  deathknight:{low:[47,.062,.8,.0015,-.5],under:-12,swing:-4,eq(b){lpf(b,1500)},
    hit(b,{at=0,a=1,s=.5,r=1}){const f=(70-22*s)*r;T(b,f*2.7,{at,g:f,k:.02+.01*s,a:.0015,d:.05+.1*s,amp:a});M(b,f*1.9,SKIN,{at,d:.05+.09*s,amp:a*.6});M(b,(450-150*s)*r,WOOD,{at,d:.02+.014*s,amp:a*.9});M(b,(620-190*s)*r,BRZ,{at:at+.002,a:.001,d:.05+.16*s,amp:a*.34});N(b,1300*r,{at,g:260,k:.02,type:"lp",a:.001,d:.026,amp:a*.7});dk.roll(b,at+.07,a*(.3+.45*s),.16+.62*s,170)},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){dk.air(b,{at,a,s,dur},i)},
    fin(b,i){dk.roll(b,.14,1.3,1.25,[120,105,135,112][i]);P(b,"timp4",{at:[.3,.24,.36,.28][i],r:.62,amp:.6,d:.4})},crit(b,i){dk.clap(b,0,1.25,[.7,.85,.6,.95][i]);M(b,[520,470,560,500][i],BRZ,{a:.001,d:.35,amp:.6});M(b,[1040,940,1120,1000][i],WOOD,{d:.014,amp:.9});T(b,[120,108,132,114][i],{g:44,k:.035,d:.2,amp:1.2})}},
  demonhunter:{low:[74,.038,.2],under:-13,eq(b){hpf(b,800)},
    hit(b,{at=0,a=1,s=.5,r=1}){/* the blade passes twice, the second time a fifth higher, that is how it turns */const f=(1500-400*s)*r,d=.1+.24*s;for(const[t,k,m]of[[0,1,1],[.08+.06*s,1.5,.85]]){T(b,f*k*.74,{at:at+t,g:f*k*1.2,k:.05+.08*s,a:.005+.012*k*t,h:d*.3,d:d*.42,amp:a*m,vib:.014,vr:8});T(b,f*k*1.5,{at:at+t,g:f*k*2.4,k:.05+.08*s,a:.01,h:d*.2,d:d*.3,amp:a*m*.22})}N(b,7000,{at,type:"hp",a:.002,d:.025,amp:a*.35})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){const f=[1050,1250,930,1150,1400][i%5];T(b,f*.7,{at,g:f*1.5,k:dur*.5,a:dur*.35,h:dur*.25,d:dur*.1,amp:a*.75,am:.5,ar:s>.5?9:14});T(b,f*1.05,{at:at+dur*.08,g:f*2.2,k:dur*.5,a:dur*.35,h:dur*.2,d:dur*.1,amp:a*.35,am:.5,ar:s>.5?9:14})},
    fin(b,i){for(const[t,n]of[[0,12],[.09,19],[.18,24]])T(b,note(n+[0,-2,2,0][i])*.8,{at:t,g:note(n+[0,-2,2,0][i]),k:.06,a:.01,h:.25,d:.25,amp:.7,am:.7,ar:12})},crit(b,i){T(b,1300,{g:[3300,3700,3000,3500][i],k:.12,a:.003,h:.1,d:.13,amp:1,am:.4,ar:13})}},
  druid:{low:[54,.055,.5,.003],under:-11,eq(b){lpf(b,3400);hpf(b,70)},
    hit(b,{at=0,a=1,s=.5,r=1},i=0){const g=.052+.026*s;for(let k=0;k<3;k++)tear(b,(950+240*k)*r,{at:at+k*g,g:(1900+360*k)*r,dur:g*.6,amp:a*(1.3+.2*k),q:1.4});throat(b,(92-16*s)*r,(66-8*s)*r,.16+.34*s,[420,330,900,700],a*(.7+.5*s),{at:at+.01,am:.55,ar:31,air:.35})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){throat(b,82,118-20*s,dur*.9,[360,620,800,1100],a,{at,am:.6,ar:33,air:.5});if(s>.5)creak(b,{at:at+dur*.2,dur:dur*.5,r0:22,r1:48,f:300,amp:a*.6})},
    fin(b,i){throat(b,[74,66,82,70][i],46,1.1,[520,300,1000,620],1.5,{at:.2,am:.6,ar:24,air:.4})},crit(b,i){for(let k=0;k<3;k++)tear(b,1100,{at:k*.06,g:2700,dur:.038,amp:1.5,q:1.3})}},
  shaman:{low:[80,.042,.6],under:-11,eq(b){hpf(b,260)},
    hit(b,{at=0,a=1,s=.5,r=1},i=0){const f=(1080-260*s)*r;M(b,f,[[1,1,1],[1.52,.8,.8],[2.4,.35,.5]],{at,d:.02+.016*s,amp:a*1.5});click(b,a*.6,at);const l=[[24,21,17],[26,21,19],[24,19,16],[28,24,21]][i&3],g=.07+.035*s;l.forEach((n,k)=>M(b,note(n),GLASS,{at:at+.05+g*k,d:.07+.13*s,amp:a*(.55+.08*k)}))},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){W(b,{at,dur,f:[900,2100-600*s,1000],q:9,pk:.5,amp:a});M(b,note([24,26,21,28,19][i%5]),GLASS,{at:at+dur*.45,d:.09,amp:a*.4})},
    fin(b,i){M(b,640,[[1,1,1],[1.52,.8,.8]],{at:.3,d:.05,amp:1.3});[28,26,24,21,19,16,12].forEach((n,k)=>M(b,note(n),GLASS,{at:.36+.075*k,d:.22,amp:.5}))},crit(b,i){M(b,[1500,1650,1400,1560][i],[[1,1,1],[1.52,.8,.8]],{d:.035,amp:1.4});M(b,note(31),GLASS,{at:.03,d:.3,amp:.6})}},
  evoker:{low:[68,.042,.45],under:-11,eq(b){hpf(b,180)},
    hit(b,{at=0,a=1,s=.5,r=1}){const u=.1+.24*s;T(b,420*r,{at,g:120,k:.02,d:.03+.02*s,amp:a*.9});N(b,420*r,{at,g:1500,k:.06,a:.012,h:u*.45,d:u*.5,amp:a,q:.7});N(b,1700,{at:at+.02,dust:150+110*s,a:.005,h:u,d:u*.7,amp:a*1.7,q:1.1});M(b,1865*r,[[1,1,1],[1.5,.4,.7],[2.76,.3,.4]],{at:at+.12+.09*s,d:.09+.14*s,amp:a*.8})},
    air(b,{at=0,a=1,s=.5,dur=.3},i=0){N(b,600,{at,g:1900,k:dur*.7,a:dur*.45,h:dur*.2,d:dur*.1,amp:a*.8,q:.8,am:.4,ar:12});N(b,2300,{at,dust:110,a:dur*.4,h:dur*.3,d:.03,amp:a*.7,q:1.2});T(b,233,{at,g:311,k:dur*.5,a:dur*.4,h:dur*.2,d:dur*.08,amp:a*.12})},
    fin(b,i){flame(b,{at:.05,a:1,dur:.9,f:420,g:2200,sparks:2.4});each([.34,.46,.55,.62],(t,k)=>M(b,1865*[1,1.06,.94,1][i],[[1,1,1],[1.5,.4,.7]],{at:t,d:.16,amp:.6-.08*k}))},crit(b,i){for(let k=0;k<4;k++){N(b,2600,{at:k*.028,d:.008,amp:1.1,q:.8});T(b,700,{at:k*.028,g:200,k:.01,d:.012,amp:.7})}}}
};
for(const c in CORE)HERO[c].core=CORE[c];

return{ROLE,HERO}};
