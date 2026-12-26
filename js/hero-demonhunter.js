/* The Eighty-First Trial: the Little White Dragon, third prince of the West Sea (class demonhunter).
   He burned his father's pearl, was to lose his head, and was given a saddle instead. Fourteen years a horse, and never one word about it.
   1 class and pearls, 2 the prince (body), 3 the white dragon (second body), 4 the blows, 5 portrait, words for the road. */
"use strict";
(function(){
const T=THREE,C=NB.combat,K=NB.kit.close,F_=NB.kit.fx,sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2,num=v=>NB.n(v);
const{solid,ghost,prop,unprop,take,give,geo,mat,hit,blow,join,haul,spot,travel,land,moveOn,hv,begin,stepIn,thump,isTrue,seg,sph,cyl,box,cone,tor,fx,sfx,light,shake,area,lerp,m4,v1,v2,vs,q1,q2,se,ZA,UP,paWith,paSpot,paMany,paPut,paEase,paOne,paT,paMove,paTube}=K;
const{DEF,loft,tube,sheet,ball,dot,nut,rod,ring,slab,a,yxz,flip,xf,both,around,memo,STEP_L,STEP_R,WIDE,TUCK,smooth,hyp,clamp,damp,wrap}=NB.kit.heroes;
const JADE="#bfe9d4",JADE2="#4f9f88",BRASS="#d9a945",REIN="#7a3a2a",FOAM_="#eefbff",SEA="#2f8fa6",PEARLC="#fffdf2";
const isD=h=>!!h.vars.dragon;

/* ======== pearls: they fall out of struck foes and lie where the next rush will pass ======== */
const PEARL=()=>[[sph(.235,16,12),PEARLC,{glow:1.5,grad:0}],[sph(.07,8,6),"#ffffff",{p:[-.09,.14,.15],glow:3,grad:0}],
  ...[[-.13,.17,-.1,.42,.2],[.13,.17,-.1,-.42,.2],[0,.27,-.06,0,.27]].map(([x,y,z,r,l])=>[cone(.06,l,6),"#c9f4f4",{p:[x,y,z],r:[-.35,0,r],glow:1.6,grad:0}]),
  [tor(.33,.022,5,22),"#dffcff",{r:[PI/2,0,0],p:[0,-.2,0],glow:1.4,grad:0}]];
const MOST=10,pearls=[];let pearlMesh=null;
function dropPearl(h,x,z,far=1){
  if(pearls.length>=MOST)pearls.shift();
  const q=Math.atan2(x-h.x,z-h.z)+NB.rand(-1,1),d=NB.rand(1,2.3)*far,p=spot(x+sin(q)*d,z+cos(q)*d,.35);
  pearls.push({x0:x,z0:z,x:p.x,z:p.z,px:x,pz:z,y:1,t:0,s:NB.rand(TAU)});
}
const PLIFE=9;
function pearlStep(h,dt){
  for(let i=pearls.length-1;i>=0;i--){const p=pearls[i];p.t+=dt;
    if(p.t<.4){const k=p.t/.4;p.px=lerp(p.x0,p.x,k);p.pz=lerp(p.z0,p.z,k);p.y=1.1*(1-k)+.38*k+4*k*(1-k)*1.15}
    else{p.y=.38+.09*sin(p.t*4+p.s);const dx=h.x-p.x,dz=h.z-p.z,d=hyp(dx,dz);
      if(h.alive&&d<(h.mods.dhFar?5.4:2.7)){const s=Math.min(d,(5+p.t*3)*dt);p.x+=dx/(d||1)*s;p.z+=dz/(d||1)*s}p.px=p.x;p.pz=p.z;
      if(h.alive&&d<(h.dashT>0?1.9:1.05)){pearls.splice(i,1);takePearl(h,p);continue}
      if(p.t>PLIFE)pearls.splice(i,1)}}
  pearlDraw();
}
function pearlDraw(){
  if(!pearlMesh){if(!pearls.length)return;pearlMesh=new T.InstancedMesh(geo("dhpearl",PEARL),mat(),MOST);pearlMesh.frustumCulled=false;pearlMesh.castShadow=true}
  if(pearlMesh.parent!==NB.scene)NB.scene.add(pearlMesh);
  pearlMesh.count=pearls.length;
  for(let i=0;i<pearls.length;i++){const p=pearls[i],k=Math.min(1,p.t*9,(PLIFE-p.t)*3)*(1+.06*sin(p.t*7+p.s));paPut(pearlMesh,i,p.px,p.y,p.pz,-.35,.25*sin(p.t*2+p.s),.12*sin(p.t*5+p.s),1.12*Math.max(.01,k))}
  if(pearls.length)pearlMesh.instanceMatrix.needsUpdate=true;
}
const HEALS=4,FEEDS=12;
/* his own blessings listen here */
const tell=(k,e)=>{const S=NB.kit.run&&NB.kit.run.S;if(S&&!S.ended&&S.boons)for(const b of S.boons){const f=b.def.dh&&b.def.dh[k];if(f)try{f(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id)}}};
function takePearl(h,p){
  const v=h.vars;v.got=(v.got||0)+1;v.row=NB.time-v.rowT<1.6?Math.min(9,v.row+1):0;v.rowT=NB.time;
  C.heal(h,h,HEALS+(h.mods.dhHeal||0),{quiet:true});C.gain(FEEDS);if(v.dragon&&v.dragMore<5){v.dragMore+=.5;v.dragT+=.5}
  sfx("bellSmall",{pitch:1.3+v.row*.09,vol:.45});fx("burst",p.px,.7,p.pz,{school:"glass",n:7,speed:3,size:.14,up:3});light(p.px,1,p.pz,"glass",12,.18,4);tell("pearl",{h,row:v.row});
}
const noPearls=()=>{pearls.length=0;if(pearlMesh)pearlMesh.count=0};
NB.on("roomStart",noPearls);NB.on("state",s=>{if(s==="title"||s==="select")noPearls()});

/* ======== the two bodies ======== */
const DRAGON="whitedragon";
function bodies(h){if(!h.dragon){h.prince=h.model;h.dragon=NB.models.hero(DRAGON);h.bodies=[h.prince,h.dragon]}return h}
function become(h){const v=h.vars;if(v.dragon)return;bodies(h);C.swapModel(h,h.dragon);v.dragon=true;v.dragMore=0;v.dragT=99;h.h=2.6}
function unbecome(h){const v=h.vars;if(!v.dragon)return;v.dragon=false;v.dragT=0;C.swapModel(h,h.prince);h.h=1.8;C.cleanse(h,"dh_dragon");
  h.model.play("draw",{dur:.4});h.inv=Math.max(h.inv,.5);sfx("splash");sfx("water",{pitch:1.2});fx("explode",h.x,h.z,2.6,{school:"rime",dur:.45});for(const e of C.circle("hero",h.x,h.z,3))haul(e,h.x+(e.x-h.x)*3,h.z+(e.z-h.z)*3,0,.4)}

/* one point in front of the face, on either body */
const mouth=(h,v)=>{h.model.socket("mouth",v);if(!isFinite(v.x)||hyp(v.x-h.x,v.z-h.z)>4)v.set(h.x+sin(h.face)*.4,1.4,h.z+cos(h.face)*.4);return v};
/* water: the colours of rime, but it flows in strands instead of breaking like ice */
let wet_=null;const WATER=()=>wet_||(wet_=Object.assign({},F_.PAL.rime,{id:9}));
/* light out of the eyes, or water out of the throat: follows him as long as the channel lasts */
function gaze(h,ab,len){
  const o={t:0,em:0,seed:NB.rand(1),update(dt){if(!h.alive||!h.cast||h.cast.ability!==ab)return false;o.t+=dt;const k=Math.min(1,o.t/.12),L=len*area(h)*k,s=sin(h.face),c=cos(h.face),wet=isD(h),p=mouth(h,hv),x=h.x+s*L,z=h.z+c*L,fl=1+.1*sin(o.t*47);
    if(wet){F_.beamPut("i",0,p.x,p.y,p.z,x,.7,z,2*fl,0,"rime",.9,1,.2,0,2,0,0,o.seed,WATER());F_.beamPut("i",0,p.x,p.y,p.z,x,.7,z,1.05*fl,0,"rime",1,1.25,.5,0,1.05,0,0,o.seed+.3,WATER())}
    else{for(let e=-1;e<2;e+=2)F_.beamPut("i",0,p.x+c*.085*e,p.y+.05,p.z-s*.085*e,x+c*.3*e,.45,z-s*.3*e,.3*fl,0,"radiant",1,1.25,.8,0,.3,0,0,o.seed+e*.2);F_.beamPut("i",0,p.x,p.y,p.z,x,.45,z,1.05*fl,0,"glass",.55,.9,.5,0,1.05,0,0,o.seed+.5)}
    o.em-=dt;if(o.em<=0){o.em=.07;const q=NB.rand(.3,1);fx("burst",h.x+s*L*q,wet?.7:.5,h.z+c*L*q,{school:wet?"rime":"radiant",n:wet?5:3,speed:3.5,size:.12,up:3})}return true},end(){}};
  F_.addLive(o);
}

const RUSH={id:"dh_rush",name:"Rush",slot:0,school:"glass",w:1};
[["dh_dragon",{name:"White Dragon",desc:"You hit 25% harder and take 25% less damage.",glyph:"dragon",school:"rime",harmful:false,dur:10,lasting:true,mods:{taken:.75,dealt:1.25,speed:1.12}}],
 ["dh_air",{name:"Gliding",desc:"Press Out With the Tide again to dive back in.",glyph:"wave",school:"rime",harmful:false,dur:2.5,mods:{speed:1.25}}]].forEach(([i,d])=>NB.defStatus(i,d));

const Q_WAIT=2.5,Q_CD=8,EYE_L=9.5;
NB.classes.demonhunter={
  id:"demonhunter",melee:true,name:"Demon Hunter",trade:"Third Prince of the West Sea",heroName:"Little White Dragon",title:"Fourteen Years a Horse",role:"Close range. Fastest of all, lives on pearls",difficulty:2,color:"#c9e9ee",
  blurb:"He burned his father's pearl and was to lose his head for it. They gave him a saddle instead. He has carried the monk without one word, and he is done with being furniture.",
  hp:235,speed:7,
  resource:{name:"Fury",color:"#7fd6d6",max:100,start:0,regen:0,desc:"Light blows and pearls fill it. Eyes Like Lanterns and Both Moons Out burn it."},
  passive:{name:"His Father's Pearls",icon:{glyph:"pearl",school:"glass"},desc:`Your hits knock pearls out of foes. Walk over them.\nEach pearl gives ${num(HEALS)} health and ${FEEDS} Fury.`},
  mods(m){m.dashes+=1},
  dash:{name:"Rush",dist:5.8,time:.17,cd:1.05,desc:`Two in a row. Cuts everybody on the way for ${num(42)}.`,
    onDash(h){land(h);h.vars.grazed.length=0;sfx("dash",{pitch:1.35,vol:.8});sfx("gust",{pitch:1.6,vol:.45});fx("trail",h,{school:isD(h)?"rime":"glass",dur:.26,w:isD(h)?.8:.5})}},
  init(h){
    begin(h,()=>({grazed:[],glideT:0,luck:0,lastP:0,row:0,rowT:-9,dragon:false,dragT:0,dragMore:0,danceN:0,eye:null}));bodies(h);
    NB.runOn("roomStart",()=>{if(h.model!==h.prince)C.swapModel(h,h.prince);h.h=1.8;C.cleanse(h,"dh_dragon")});
    NB.runOn("form",e=>{if(e.h===h&&h.vars.go)land(h)});
    NB.runOn("damage",e=>{const v=h.vars,f=e.tgt;if(e.src!==h||!f||f.team!=="foe"||e.kind==="dot"||e.kind==="boon")return;const ab=e.ability||RUSH,w=ab.w||1;
      v.luck+=(1+(h.mods.dhLuck||0))*(ab.slot===5?0:ab.slot===3||ab.slot===4?.1:ab===RUSH?.2:w>=4?.8:w===3?.5:w===2?.45:.2);if(e.crit)v.luck+=.12;
      while(v.luck>=1){v.luck-=1;if(NB.time-v.lastP>.05){v.lastP=NB.time;dropPearl(h,f.x,f.z)}}});
    NB.runOn("death",e=>{const f=e.ent||e.e||e.tgt;if(f&&f.team==="foe"&&NB.time-h.vars.lastP>.02){h.vars.lastP=NB.time;dropPearl(h,f.x,f.z,.7);if(f.elite||f.boss)dropPearl(h,f.x,f.z)}});
  },
  update(h,dt){
    const v=h.vars;moveOn(h,dt);pearlStep(h,dt);
    if(h.comboA===h.abs[0]&&(h.cast||h.lock>0))h.comboT=Math.max(h.comboT,.5);
    if(v.glideT>0&&(v.glideT-=dt)<=0){v.glideT=0;const q=h.abs[2];q.cdT=q.cdMax=Q_CD-Q_WAIT}
    if(h.dashT>0){const r=isD(h)?1.7:1.15;for(const e of C.circle("hero",h.x,h.z,r))if(!v.grazed.includes(e)){v.grazed.push(e);const side=v.grazed.length&1?1:-1;fx("slash",e.x-sin(h.dashA)*.9,e.z-cos(h.dashA)*.9,h.dashA+side*.5,{school:isD(h)?"rime":"glass",len:2.1,arc:1.5,y:1+.12*side,dir:side});hit(h,[e],42,RUSH,{knock:1,stop:.015,shake:.07,sfx:"stab"});C.gain(5)}}
    /* the eyes turn after the hand, a little late: that is the sweep */
    const c=h.cast;if(c&&c.ability===h.abs[3])h.face=wrap(h.face+clamp(wrap(C.aim(h).ang-h.face),-3.4*dt,3.4*dt));
    if(c&&c.ability===h.abs[4])h.inv=Math.max(h.inv,.12);
    if(v.dragon&&v.dragT<50){v.dragT-=dt;const s=C.has(h,"dh_dragon");if(s){const m=10+(h.mods.dhLong||0);s.dur=m;s.t=Math.max(0,m-v.dragT)}if(v.dragT<=0&&!v.go&&!h.cast)unbecome(h)}
  },
  glow(h,s){const v=h.vars;if(s===2)return v.glideT>0;if(s===3)return h.res>=80&&!!C.nearest("hero",h.x,h.z,EYE_L);if(s===4)return h.res>=40&&C.circle("hero",h.x,h.z,3.4).length>1;return false},
  abilities:[
   {id:"dh_blades",name:"Two Moons of Shed Horn",icon:{glyph:"twinblade",school:"glass"},school:"glass",range:2.6,cd:0,combo:3,move:.7,lock:.33,wind:.085,anim:"attack1",
    desc:`Very fast cuts for ${num(18)}. The third flies through the foe, the fourth flies back for ${num(66)}.\nEvery light blow adds Fury.`},
   {id:"dh_heavy",name:"No More Reins",icon:{glyph:"dragon",school:"rime"},school:"rime",range:3,cd:0,lock:.7,wind:.22,anim:"attack3",
    desc:`Rush through a foe up to 8 steps away for ${num(102)}.\nAfter light blows he climbs, dances or pours, for up to ${num(320)}.`},
   {id:"dh_wave",name:"Out With the Tide",icon:{glyph:"wave",school:"rime"},school:"rime",range:9,cd:Q_CD,lock:.2,move:0,interrupt:true,anim:h=>h.vars.glideT>0?"dive":"vault",
    desc:`Leap back on a wave: ${num(70)} damage, and foes are interrupted.\nPress again within ${Q_WAIT} seconds to dive back in for ${num(230)}.`,
    use(h,aim,ab){const v=h.vars,sure=isTrue(h,ab),D=isD(h),k=area(h);
      if(v.glideT>0){v.glideT=0;C.cleanse(h,"dh_air");const near=e=>e&&e.alive&&NB.dist(h,e)<10*k,t=near(aim.target)?aim.target:near(NB.lock)?NB.lock:C.nearest("hero",aim.x,aim.z,3),p=t?{x:t.x,z:t.z}:aim.clamp(9*k),d=hyp(p.x-h.x,p.z-h.z)||1;h.face=Math.atan2(p.x-h.x,p.z-h.z);const s=sin(h.face),c=cos(h.face),b=t?t.r+.5:0,sec=clamp(d/30,.14,.32);
        sfx("leap",{pitch:1.3});sfx("gust",{pitch:1.3});fx("trail",h,{school:"rime",dur:sec+.1,w:D?.9:.6});
        travel(h,p.x-s*b,p.z-c*b,sec,{hop:.55,done(){const r=2.9*k,x=h.x+s*.8,z=h.z+c*.8;sfx("splash");sfx("slam",{pitch:1.35,vol:.7});fx("explode",x,z,r,{school:"rime",dur:.42});for(const e of[-1,1])cut(h,h.face+e*.5,{len:3.2,arc:2,y:1+.15*e,dir:-e,heavy:true});light(x,1.3,z,"rime",32,.25,8);hit(h,C.circle("hero",x,z,r),230,ab,{sure,knock:5,heavy:true,interrupt:true,stop:.05,shake:.28,sfx:"hitHeavy",from:{x,z}});dropPearl(h,x,z);tell("dive",{h,x,z});h.lock=.14}});return}
      const x=h.x,z=h.z;sfx("wave",{pitch:1.4,vol:.8});sfx("somersault",{pitch:1.2,vol:.7});swell(x,z,aim.ang,3.6*k,.34,.55);fx("ring",x,z,2.6*k,{school:"rime",dur:.3});
      hit(h,C.cone("hero",x-aim.dx*.8,z-aim.dz*.8,aim.ang,2.6,4.4*k),70,ab,{sure,knock:9,from:{x:x-aim.dx,z:z-aim.dz},interrupt:true,stop:.03,shake:.16,sfx:["splash","hitSteel"]});
      travel(h,x-aim.dx*5.4,z-aim.dz*5.4,.36,{hop:1.7,done(){h.lock=.05}});v.glideT=Q_WAIT+.36;C.status(h,"dh_air",{dur:Q_WAIT+.36,src:h});ab.cdT=.4;C.gain(8)}},
   {id:"dh_eyes",name:"Eyes Like Lanterns",icon:{glyph:"eye",school:"radiant"},school:"radiant",range:EYE_L,cd:4,cost:35,keepFace:true,anim:"gaze",channel:{dur:1.44,tick:.12,move:.55},
    desc:`Pearl light pours from his eyes, right through everybody: ${num(32)} damage, twelve times.\nTurn while it burns to sweep the room.`,
    use(h,aim,ab){h.face=aim.ang;sfx("beam",{pitch:isD(h)?.8:1.2});sfx(isD(h)?"water":"moon",{pitch:1.1,vol:.7});gaze(h,ab,EYE_L)},
    tick(h,aim,ab,n){const D=isD(h),L=EYE_L*area(h),l=C.line("hero",h.x,h.z,h.face,L,D?2.6:1.7);h.vars.eye={x:h.x,z:h.z,a:h.face,L};if(l.length)hit(h,l,32,ab,{school:D?"rime":"radiant",kind:n%4?"second":undefined,stop:0,shake:.05,knock:D?2.5:.6,sure:isTrue(h,ab),sfx:n%3?null:D?"splash":"glassShot"})}},
   {id:"dh_dance",name:"Both Moons Out",icon:{glyph:"moon",school:"glass"},school:"glass",range:3.6,cd:6,cost:40,keepFace:true,anim:"dance",channel:{dur:1.12,tick:.16,move:1.15},
    desc:`Whirl through them, untouchable: ${num(36)} damage to all around, seven times.\nThe last turn hits for ${num(160)}.`,
    use(h){h.vars.danceN=0;h.inv=Math.max(h.inv,.3);sfx("gust",{pitch:1.2})},
    tick(h,aim,ab,n){const D=isD(h),r=3.5*area(h)*(D?1.3:1),q=n*2.1+h.face;h.vars.danceN=n+1;sfx("swing",{pitch:1.1+.05*n,vol:.7});
      fx("slash",h.x,h.z,q,{school:n&1?"glass":"rime",len:r,arc:4.6,y:.65+.28*(n%3),dir:1});if(D)fx("slash",h.x,h.z,q+PI,{school:"rime",len:r*.9,arc:3,y:.4,dir:1,heavy:true});
      const l=C.circle("hero",h.x,h.z,r);for(const e of l)haul(e,h.x,h.z,1.6,.12);hit(h,l,36,ab,{kind:n%3?"second":undefined,stop:0,shake:.06,sure:isTrue(h,ab),sfx:n&1?"stab":null})},
    onEnd(h,ab){if(!h.alive||h.vars.danceN<6)return;h.vars.danceN=0;const r=4*area(h)*(isD(h)?1.3:1);h.inv=Math.max(h.inv,.25);sfx("swingHeavy",{pitch:1.2});for(const s of[0,PI])fx("slash",h.x,h.z,h.face+s,{school:s?"rime":"glass",len:r,arc:3.1,y:1,dir:1,heavy:true});fx("ring",h.x,h.z,r,{school:"glass",dur:.32});light(h.x,1.4,h.z,"glass",34,.25,9);
      const near=C.circle("hero",h.x,h.z,r);tell("dance",{h,n:near.length});
      hit(h,near,160,ab,{heavy:true,knock:8,stop:.05,shake:.3,sure:isTrue(h,ab),sfx:"hitHeavy"})}},
   {id:"dh_dragon",name:"The Third Prince",icon:{glyph:"dragon",school:"rime"},school:"rime",range:8,ult:true,cd:1,lock:1.2,move:0,anim:"ascend",
    desc:`He comes down as what he is: ${num(2600)} damage where he lands.\nFor 10 seconds he is the white dragon. Pearls keep him one for longer.`,
    use(h,aim,ab){const v=h.vars,p=aim.target?{x:aim.target.x,z:aim.target.z}:aim.clamp(8),r=6.2*area(h),x0=h.x,z0=h.z,sure=isTrue(h,ab);h.inv=Math.max(h.inv,1.7);sfx("ult");sfx("water",{pitch:.7,vol:1.1});h.res=h.resMax;
      fx("column",x0,z0,{school:"rime",dur:.9,r:1.3});fx("ring",x0,z0,4,{school:"rime",dur:.5});spout(x0,z0,.95,1);shake(.25);C.after(.35,()=>fx("ring",p.x,p.z,r,{school:"rime",dur:.7}));
      travel(h,p.x,p.z,1.05,{hop:6.2,step(k){if(k>.4&&!v.dragon){become(h);h.model.play("dive",{dur:.75,hit:.6});sfx("bossRoar",{pitch:1.5,vol:.8});fx("explode",h.x,h.z,2.4,{school:"rime",dur:.4});fx("burst",h.x,h.y+1.5,h.z,{school:"rime",n:40,speed:11,up:4,size:.26});light(h.x,h.y+1.5,h.z,"rime",70,.4,16)}},
        done(){become(h);const sec=10+(h.mods.dhLong||0);v.dragT=sec;h.inv=Math.max(h.inv,.6);const x=h.x,z=h.z;sfx("slam",{pitch:.6,vol:1.3});sfx("splash",{pitch:.7,vol:1.2});sfx("bossSlam",{pitch:1.1});
          fx("explode",x,z,r*.9,{school:"rime",dur:.75});fx("explode",x,z,r*.5,{school:"glass",dur:.5});thump(x,z,"rime",4,80);light(x,2.5,z,"rime",95,.6,18);for(let i=0;i<4;i++)swell(x,z,h.face+i*PI/2,r*.95,.5,1);spout(x,z,.6,1.35);
          hit(h,C.circle("hero",x,z,r),2600,ab,{sure,heavy:true,knock:18,from:{x,z},stop:.1,shake:.9,sfx:"hitHeavy"});for(let i=0;i<4;i++)dropPearl(h,x,z,1.6);C.status(h,"dh_dragon",{dur:sec,src:h});h.lock=.3}})}}
  ]};

/* ======== shapes his blows share ======== */
/* the edge of a blow: a crescent for the prince, three claws for the dragon */
function cut(h,ang,o={}){
  const A=area(h),d=o.dir||1,y=o.y??1.1,x=o.x??h.x,z=o.z??h.z;
  if(isD(h)){const L=(o.len||2.7)*A*1.28,s=sin(ang),c=cos(ang);for(let i=-1;i<2;i++)fx("slash",x+c*i*.42,z-s*i*.42,ang,{school:i?"rime":"glass",len:L*(1-.08*Math.abs(i)),arc:Math.min(4,o.arc||1.8)*.8,y:Math.max(.35,y+i*.3),dir:d,heavy:o.heavy&&!i});return}
  fx("slash",x,z,ang,{school:o.school||"glass",len:(o.len||2.7)*A,arc:o.arc||1.8,y,dir:d,heavy:o.heavy});
}
/* the tail comes round, or water out of the throat: only the dragon has these */
const tail=(h,len=4.4)=>{if(!isD(h))return;const L=len*area(h);sfx("whip",{pitch:.7});fx("slash",h.x,h.z,h.face,{school:"rime",len:L,arc:5.6,y:.5,dir:1,heavy:true});for(let i=0;i<7;i++){const q=i*.9;fx("burst",h.x+sin(q)*L*.8,.3,h.z+cos(q)*L*.8,{school:"rime",n:5,speed:4,size:.16,up:5})}};
const spit=(h,ang,len)=>{if(!isD(h))return;const L=len*area(h),p=mouth(h,hv),x=h.x+sin(ang)*L,z=h.z+cos(ang)*L;sfx("water",{pitch:1.2});for(const[w,l]of[[1.6,.32],[.8,.26]])F_.beamPut("r",0,p.x,p.y,p.z,x,.6,z,w,l,"rime",1,1.15,.35,0,w,0,0,undefined,WATER());fx("burst",x,.6,z,{school:"rime",n:14,speed:6,size:.2,up:5})};
const roar=h=>{if(isD(h))sfx("growl",{pitch:1.35,vol:.6})};
/* a wall of water that runs a little way: length, seconds, height */
function swell(x,z,ang,len,sec,s){const w=ghost("dhswell",K.SWELL,{opacity:.72,rim:.6,rimColor:0xdffaff},K.bendSwell),dx=sin(ang),dz=cos(ang);let tk=0;
  return prop({dur:sec,drop(){give("dhswell",w)},update(dt,o){const k=o.t/sec,d=len*(1-(1-k)*(1-k)),up=Math.min(1,o.t/.07)*(1-Math.pow(k,3));w.position.set(x+dx*d,-.15-(1-up)*1.2*s,z+dz*d);w.rotation.set(0,ang,0);w.scale.set(.52*s*(.7+.5*k),.85*s*Math.max(.02,up),.62*s);if((tk-=dt)<=0){tk=.07;const e=NB.rand(-1,1)*2*s;fx("burst",x+dx*d+dz*e,.5,z+dz*d-dx*e,{school:"rime",n:3,speed:3,size:.15,up:4})}}})}
/* water standing on its end */
const SPOUT=()=>[[new T.LatheGeometry([[1.15,0],[.7,.3],[.48,1],[.44,1.9],[.52,2.7],[.78,3.35],[1.02,3.6],[.7,3.45]].map(p=>new T.Vector2(...p)),22),"#5fb3c6",{glow:.2,grad:.5}],
  ...[0,1,2,3,4].map(i=>[paTube(K.paHelix(.98,.8,.05,3.3+.12*(i%2),.8+.18*(i%3),i*1.257),.05-.006*(i%3),30),"#eaf9fb",{glow:.34,grad:.1}]),
  ...Array.from({length:22},(_,i)=>{const q=i*2.4,k=(i%5)/4;return[sph(.07+.055*((i*7)%4)/3,7,5),"#f4fbfb",{p:[sin(q)*(.8+.55*k),3.45+.42*((i*3)%5)/4-.5*k,cos(q)*(.8+.55*k)],s:[1,1.25,1],glow:.36,grad:.1}]}),
  ...Array.from({length:12},(_,i)=>[sph(.13+.05*(i%3),7,5),"#eef8f9",{p:[sin(i*.524)*1.05,.08,cos(i*.524)*1.05],s:[1.2,.7,1.2],glow:.34,grad:.2}])];
function spout(x,z,sec,s=1){const m=ghost("dhspout",SPOUT,{opacity:.85,rim:.5,rimColor:0xe6fbff});return prop({dur:sec,drop(){give("dhspout",m)},update(dt,o){const k=o.t/sec,u=paEase(paOne(o.t/.14))*(1-Math.pow(paOne((k-.6)/.4),2)),g=s*(.6+.4*u+.5*k*k);m.position.set(x,-.05,z);m.rotation.set(0,o.t*13,0);m.scale.set(g,Math.max(.01,s*1.05*u),g)}})}

/* ======== 2 the prince ======== */
/* his white is the white of the paper in this room: any whiter, and the picture takes it for coloured light */
const white=rig=>{const X=rig.extra,b=NB.scene.background;if(!X.tint){X.tint=null;rig.root.traverse(o=>{const u=!X.tint&&o.isMesh&&o.material&&o.material.userData.u;if(u&&u.tint)X.tint=u.tint.value})}if(!X.tint||!b||!b.isColor)return;const m=Math.max(b.r,b.g,b.b,.001);X.tint.setRGB(b.r/m,b.g/m,b.b/m)};
{
/* anatomy: limbs hang from their joint along -y, written for the left side (+x) */
const HEAD=[[-.215,.03,.03,0,.105],[-.195,.066,.06,0,.09],[-.15,.112,.106,0,.056],[-.08,.158,.156,0,.022],[.01,.186,.188],[.09,.193,.196,0,-.008],[.165,.158,.166,0,-.012],[.222,.088,.098,0,-.014],[.24,.02,.02,0,-.014]];
const headAt=y=>{let i=0;while(i<HEAD.length-2&&HEAD[i+1][0]<y)i++;const p=HEAD[i],q=HEAD[i+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1);return[lerp(p[1],q[1],k),lerp(p[2],q[2],k),lerp(p[4]||0,q[4]||0,k)]};
/* a point on the face: angle from the nose, height from the middle of the head, lift off the skin */
const onFace=(q,y,o=0)=>{const[rx,rz,cz]=headAt(y);return[sin(q)*(rx+o),.2+y,cos(q)*(rz+o)+cz]};
const visage=o=>{const t=o.tilt??.02,ey=o.eyeY??.005,open=o.open??1,es=o.eye||1,mw=o.mouth||1,line=o.line||"#1c1216",P=(q,y,l=.004)=>onFace(q,y,l);
  const l=[a(rod(.056,.066,.16,10),o.skin2,[0,-.03,-.01],1,0,{grad:.1}),a(loft(o.jaw?HEAD.map((r,i)=>i<5?[r[0],r[1]*lerp(o.jaw,1,i/5),...r.slice(2)]:r):HEAD,16,o.jaw?2.3:2.1),o.skin,[0,.2,0],[o.w||1,1,1],0,{grad:.1,c2:o.skin2,fill:3})];
  l.push(...both([
    a(ball,"#fbf6ee",P(.44,ey+t*.4,-.012),[.044*es,.029*open,.02],[0,.44,t*3],{grad:.05}),
    a(ball,o.iris,P(.43,ey+t*.4,-.0005),[.0215*es,.0265*open,.012],[0,.43,0],{grad:0,glow:o.irisGlow||0}),a(ball,"#120c10",P(.43,ey+t*.4,.005),[.011,.017*open,.009],[0,.43,0],{grad:0}),a(dot,"#ffffff",P(.47,ey+t*.4+.012,.012),.0065,0,{glow:1,grad:0}),
    a(tube([P(.2,ey-.008),P(.3,ey+.021*open),P(.46,ey+.032*open+t*.5),P(.62,ey+.02*open+t),P(.74,ey+.022*open+t*2)],[.003,.0075,.0095,.0085,.002],5,14),line,0,1,0,{grad:0}),
    a(tube([P(.28,ey-.02*open),P(.45,ey-.029*open+t*.3),P(.63,ey-.008+t*.8)],[.0015,.003,.0025],4,8),line,0,1,0,{grad:0}),
    a(tube([P(.16,ey+.062+(o.browIn||0),.003),P(.36,ey+.086+(o.browUp||0),.004),P(.62,ey+.07+t*1.6,.004)],[[.004,.007],[.006,.0105*(o.browK||1)],[.002,.002]],5,10),o.brow,0,1,0,{grad:0}),
    a(ball,o.blush||o.skin2,P(.68,ey-.052,-.012),[.036,.022,.016],[0,.68,.3],{grad:0,fill:1.7}),
    a(ball,o.skin,[.188*(o.w||1),.19,-.012],[.022,.044,.032],[0,0,-.12],{c2:o.skin2})]));
  const n=o.nose||1;
  l.push(a(tube([[0,.232,headAt(.03)[1]-.004],[0,.185,.2],[0,.155,.206]],[[.006,.006],[.0125*n,.0135],[.018*n,.0145]],7,8),o.skin,0,1,0,{grad:.1,fill:3}),
    a(tube([P(-.17*mw,-.108+(o.smile||0)),P(0,-.112),P(.17*mw,-.108+(o.smile||0))],[[.002,.002],[.008,.0075],[.002,.002]],5,10),o.lip,0,1,0,{grad:0}),a(ball,o.lip2||o.lip,P(0,-.124,-.003),[.021*mw,.0085,.01],0,{grad:0}));return l};
const hand=(y,c,k=1)=>[a(loft([[-.07,.036,.044],[-.042,.05,.056],[.028,.054,.058],[.064,.036,.038]],10,2.3),c,[0,y,-.005*k],k,0,{grad:.22}),...[-.045,-.015,.015,.043].map((o,i)=>a(ball,c,[-.002*k,y+o*k*.92,.044*k],[.048*k*(i===3||!i?.86:1),.016*k,.032*k],0,{grad:.3})),a(tube([[-.05,.05,.02],[-.066,.026,.066],[-.026,.018,.092]],[.02,.02,.012],6,6),c,[0,y,0],k,0,{grad:.1})];
const boot=(c,sole,k=1,x={})=>[a(loft([[-.075,.054,.12,0,.045],[-.045,.06,.128,0,.045],[0,.054,.092,0,.016],[.055,.048,.054,0,-.005]],10,2.5),c,0,k,0,{grad:.25}),a(slab(.112,x.thick||.03,.262,.012),sole,[0,-.07*k,.045*k],k,0,{grad:0}),...(x.toe?[a(tube([[0,-.05,.13],[0,-.035,.185],[0,.012,.215]],[.036,.024,.007],7,7),c,0,k)]:[])];
const panel=(key,q0,q1,r0,r1,len,ex=1,hem=()=>0,th=.024,wave=0)=>{const m=(q0+q1)/2,hx=sin(m)*r0*ex,hz=cos(m)*r0;return sheet("opanel"+[key,q0,q1,r0,r1,len,ex,th],(u,v)=>{const q=q0+(q1-q0)*u,r=lerp(r0,r1,Math.pow(v,.85))+wave*sin(u*PI*3)*v;return[sin(q)*r*ex-hx,-v*len-hem(u)*v*v,cos(q)*r-hz]},Math.max(5,Math.round(Math.abs(q1-q0)*4)),6,th)};
const hang=(cloth,par,m,r0,r1,len,y,o={})=>{const ex=o.ex||1,dx=sin(m)*(r1-r0)*ex,dz=cos(m)*(r1-r0),L=hyp(dx,len,dz);return cloth(par,[sin(m)*r0*ex,y,cos(m)*r0],L,Object.assign({axis:[dx,-len,dz],n:[sin(m),0,cos(m)],min:Math.max(-.05,hyp(dx,dz)/L*.45),legs:true,k:46,d:5.5,g:9,cone:.35},o))};
const petal=(w,len,th=.014,seg=8)=>loft([[-len,.004,.004],[-len*.82,w*.42,th*.7],[-len*.5,w,th],[-len*.2,w*.72,th],[0,w*.2,th*.8]],seg,2,24);
const collar=(c,edge,w=.05,o={})=>{const z=o.z||.12,y1=o.y1??.39,y0=o.y0??.06,x=o.x||.1;return[a(tube([[x,y1,-.03],[x*.92,y1-.035,z*.55],[.0,(y1+y0)/2+.05,z+.028],[-x*1.05,y0,z*.86]],[[w*.5,.016],[w*.55,.017],[w*.55,.018],[w*.5,.014]],8,16),c,0,1,0,{grad:.1}),a(tube([[-x,y1,-.03],[-x*.92,y1-.035,z*.55],[-.012,(y1+y0)/2+.075,z+.012]],[[w*.5,.015],[w*.55,.016],[w*.5,.014]],8,14),edge,0,1,0,{grad:.1})]};
const P_={coat:"#fbfaf5",coat2:"#e2e6e4",scale:"#e9ecea",scale2:"#9fb9c2",sea:"#2b7488",sea2:"#123a4c",dark:"#22384f",dark2:"#111c2c",skin:"#f4e2d4",skin2:"#c9a3a0",mane:"#fdfcf8",mane2:"#cfe6e2",tip:"#3f9fae",jade:"#c4eed8",jade2:"#58ab92",rein:"#8a3b2c",rein2:"#4a1d1c",brass:"#e0ae4a",brass2:"#8d6424",red:"#cf3f2e",ink:"#16202c"};
/* scales in rows on a bent sheet of armour: each one a small shield */
const scales=(n,f,w,l,c=P_.scale,c2=P_.scale2)=>{const o=[];for(let i=0;i<n;i++){const[p,r]=f(i);o.push(a(petal(w,l,.011,6),c,p,1,r,{c2,grad:.1}))}return o};
/* a moon ground from shed horn: he holds it by the middle, the long horn of it looks forward */
const moonBlade=()=>[a(rod(.021,.021,.25,8),P_.rein,[0,0,0],1,0,{c2:P_.rein2}),a(ring(.026,.009,10,5),P_.brass,[0,.105,0],1,[PI/2,0,0]),a(ring(.026,.009,10,5),P_.brass,[0,-.105,0],1,[PI/2,0,0]),
  a(tube([[0,.115,.0],[0,.17,.07],[0,.2,.16]],[.017,.015,.02],6,8),P_.jade2,0,1,0,{grad:.1}),a(tube([[0,-.115,.0],[0,-.17,.07],[0,-.19,.15]],[.017,.015,.02],6,8),P_.jade2,0,1,0,{grad:.1}),
  a(tube([[0,-.52,-.13],[0,-.42,.07],[0,-.23,.215],[0,0,.265],[0,.25,.225],[0,.5,.1],[0,.72,-.1],[0,.86,-.3]],[[.004,.006],[.015,.05],[.021,.082],[.023,.092],[.021,.084],[.017,.062],[.011,.036],[.002,.003]],8,34),P_.jade,0,1,0,{c2:"#9fdcc4",grad:0,glow:.22}),
  a(tube([[0,-.5,-.11],[0,-.4,.12],[0,-.22,.285],[0,0,.345],[0,.25,.3],[0,.5,.155],[0,.72,-.06],[0,.85,-.28]],[.003,.009,.011,.012,.011,.01,.007,.002],5,30),"#ffffff",0,1,0,{glow:1,grad:0})];
DEF.demonhunter={spinAt:.18,color:"#c9e9ee",ink:P_.ink,rimCol:"#dffaff",
 rig:{hip:.87,hipW:.088,thigh:.415,shin:.405,ankle:.078,shX:.178,shY:.335,ua:.28,fa:.275,neck:.445,chest:.13},
 build({add,pair,group,cloth,rig}){
  add("hips","hips",()=>[a(loft([[-.15,.13,.118],[-.02,.143,.12],[.13,.116,.098]],12),P_.dark,0,1,0,{c2:P_.dark2}),a(loft([[-.005,.153,.13],[.075,.146,.122],[.1,.13,.108]],14),P_.sea,0,1,0,{c2:P_.sea2}),
    a(loft([[.02,.158,.135],[.052,.157,.134]],14),P_.rein,0,1,[0,0,.1],{c2:P_.rein2}),a(ring(.036,.011,14,6),P_.brass,[0,.036,.142],1),a(dot,PEARLC,[0,.036,.146],[.02,.02,.014],0,{glow:.8,grad:0})]);
  /* the coat falls in long split tails like the fins of a fish: white, and the sea at the hems */
  const fin=(k,d)=>u=>.2*Math.pow(Math.abs(u-.5)*2,1.6)*d+.03*sin(u*PI*4+k);
  [[2.62,.46,.98,.4,0],[-2.62,.46,1.02,.42,0],[1.62,.4,.72,.32,0],[-1.62,.4,.74,.33,0],[.72,.3,.56,.24,0],[-.72,.3,.6,.25,0],[PI,.5,.62,.3,1]].forEach(([m,w,len,r1,o],i)=>{const s=hang(cloth,"hips",m,o?.15:.14,r1,len,.075,{ex:1.05,k:i<2?17:30,d:3,g:6.5,wob:2.4});
    add(s,"tail"+i,()=>[a(panel("dhT"+i,m-w,m+w,o?.15:.14,r1,len,1.05,fin(i,-1),.02,.022),o?P_.sea:P_.coat,0,1,0,{c2:o?P_.sea2:P_.tip,grad:.04,glow:.36})])});
  add("chest","chest",()=>[a(loft([[-.06,.112,.095],[.05,.127,.104],[.17,.158,.12],[.27,.156,.11],[.34,.092,.078],[.385,.055,.055]],14,2.1),P_.coat,0,1,0,{c2:P_.coat2,glow:.36}),a(loft([[.3,.075,.076],[.4,.05,.052]],12),P_.skin,[0,0,.01]),...collar(P_.coat,P_.sea,.05,{z:.118}),
    /* a mantle of silver scales over the shoulders */
    ...[0,1,2].flatMap(r=>scales(13-r,i=>{const n=12-r,q=lerp(-2.55,2.55,i/n)+PI,R=.104+r*.052;return[[sin(q)*R*1.32,.375-r*.045,cos(q)*R*.98],yxz(.95-r*.22,q)]},.042,.088)),
    /* the bridle they put on him, torn: one strap round the neck, one across the heart, and the ring */
    a(tube([[-.085,.4,-.02],[-.06,.385,.07],[0,.362,.1],[.06,.385,.07],[.085,.4,-.02],[0,.41,-.085],[-.085,.4,-.02]],[[.011,.022]],6,24),P_.rein,0,1,0,{c2:P_.rein2}),a(tube([[.155,.3,.04],[.07,.215,.135],[-.05,.1,.135],[-.135,-.02,.07]],[[.012,.024]],6,16),P_.rein,0,1,0,{c2:P_.rein2}),
    a(ring(.056,.0135,18,7),P_.brass,[0,.318,.142],1,[-.22,0,0],{c2:P_.brass2,glow:.12}),a(dot,P_.brass,[.07,.215,.152],.02),a(dot,P_.brass,[-.05,.1,.152],.02)]);
  /* the rein nobody holds any more */
  const r1=cloth("chest",[.035,.285,.155],.3,{axis:[.1,-1,.1],n:[0,0,1],min:.12,k:9,d:2.4,g:11,wob:1.2}),r2=cloth(r1.g,[.03,-.29,.02],.3,{axis:[.05,-1,0],k:4,d:2,g:10,wob:1.8});
  add(r1,"rein1",()=>[a(tube([[0,.02,0],[.02,-.13,.02],[.03,-.3,.02]],[[.006,.02]],6,10),P_.rein,0,1,0,{c2:P_.rein2})]);add(r2,"rein2",()=>[a(tube([[0,.02,0],[-.015,-.12,.015],[.01,-.24,0]],[[.006,.02],[.006,.018],[.005,.014]],6,10),P_.rein,0,1,0,{c2:P_.rein2}),a(dot,P_.brass,[.01,-.25,0],.022),a(loft([[-.17,.034,.034],[-.08,.027,.027],[0,.012,.012]],8),P_.red,[.01,-.255,0],1,0,{c2:"#8a1f1c"})]);
  pair("u",()=>[a(loft([[.035,.036],[0,.06],[-.13,.055],[-.285,.045]],10),P_.coat,0,1,0,{c2:P_.coat2,glow:.36}),...scales(5,i=>{const q=lerp(-.5,2.7,i/4);return[[sin(q)*.05+.004,.045,cos(q)*.05],yxz(.42,q)]},.04,.1),...scales(4,i=>{const q=lerp(-.1,2.3,i/3);return[[sin(q)*.058,-.01,cos(q)*.058],yxz(.26,q)]},.038,.09)]);
  pair("f",()=>[a(loft([[.02,.047],[-.05,.052],[-.2,.036],[-.235,.033]],10),P_.sea,0,1,0,{c2:P_.sea2}),...scales(4,i=>{const q=lerp(.1,2.6,i/3);return[[sin(q)*.047,-.03,cos(q)*.047],yxz(.12,q)]},.034,.085),...scales(3,i=>{const q=lerp(.4,2.3,i/2);return[[sin(q)*.044,-.095,cos(q)*.044],yxz(.08,q)]},.03,.075),a(ring(.036,.009,12,5),P_.brass,[0,-.205,0],1,[PI/2,0,0]),
    /* a fin at the elbow */a(petal(.05,.26,.012),P_.tip,[.028,-.02,-.05],1,[2.5,.35,0],{c2:P_.coat,grad:0}),...hand(-.262,P_.skin,.92)]);
  pair("t",()=>[a(loft([[.05,.07],[-.12,.075],[-.3,.056],[-.41,.047]],10),P_.dark,0,1,0,{c2:P_.dark2})]);
  pair("s",()=>[a(loft([[.03,.05],[-.1,.054],[-.28,.037],[-.4,.034]],10),P_.dark2,0,1,0,{c2:P_.dark2}),a(loft([[.05,.03,.02],[-.04,.046,.034],[-.2,.038,.03],[-.33,.02,.018]],8),P_.scale,[0,0,.024],1,0,{c2:P_.scale2}),a(ring(.05,.01,12,5),P_.brass,[0,.01,0],1,[PI/2+.1,0,0]),a(petal(.04,.2,.012),P_.tip,[.012,-.16,-.04],1,[2.7,.2,0],{c2:P_.coat,grad:0})]);
  /* white boots, and under them, because a trade is a trade, good horseshoes */
  pair("o",()=>[...boot(P_.coat,P_.brass,.95,{thick:.034}),a(loft([[-.05,.057,.075],[.0,.06,.062]],10,2.4),P_.sea,[0,.02,.0],1,0,{c2:P_.sea2})]);
  add("head","head",()=>[...visage({skin:P_.skin,skin2:P_.skin2,iris:"#1f9fae",irisGlow:.5,brow:"#8fa9b4",tilt:.02,lip:"#c0605a",lip2:"#d4807a",blush:"#eab3a6",w:.97,open:1.12,eye:1.16,browUp:.004,browK:1.3,line:"#1a2836"}),
    /* white mane: a cap, locks to both sides, and a crest that stands up like that of a horse */
    a(loft([[-.24,.125,.06,0,-.12],[-.12,.19,.125,0,-.095],[0,.21,.17,0,-.054],[.09,.214,.2,0,-.028],[.17,.184,.186,0,-.02],[.24,.108,.118,0,-.03],[.268,.03,.03,0,-.035]],16,2.1),P_.mane,[0,.2,0],1,0,{c2:P_.mane2,glow:.44,grad:.05}),
    ...both([a(tube([[.01,.445,.1],[.09,.42,.17],[.185,.33,.13],[.215,.2,.08],[.2,.03,.1],[.17,-.12,.13]],[[.012,.014],[.036,.024],[.042,.03],[.032,.026],[.022,.018],[.002,.003]],8,20),P_.mane,0,1,0,{c2:P_.mane2,glow:.44,grad:.04}),
      a(tube([[.02,.45,.09],[.055,.41,.2],[.075,.33,.225],[.05,.26,.212]],[[.012,.012],[.026,.016],[.02,.012],[.002,.002]],7,14),P_.mane,0,1,0,{c2:P_.mane2,glow:.44,grad:.04}),
      /* antlers just growing, still in jade */
      a(tube([[.085,.4,.045],[.115,.5,.02],[.16,.6,-.03],[.17,.71,-.03],[.15,.79,.0]],[.034,.028,.024,.018,.006],7,18),P_.jade,0,1,0,{c2:P_.jade2,grad:.05,glow:.16}),a(tube([[.125,.535,.005],[.15,.575,.07],[.165,.64,.105]],[.021,.016,.005],6,9),P_.jade,0,1,0,{c2:P_.jade2,grad:.05,glow:.16}),a(tube([[.16,.615,-.03],[.215,.65,-.07],[.25,.72,-.085]],[.018,.014,.005],6,9),P_.jade,0,1,0,{c2:P_.jade2,grad:.05,glow:.16}),a(ring(.036,.012,10,5),P_.mane2,[.088,.415,.043],1,[1.35,0,-.25]),
      /* ears like small fins */
      ...[-.5,0,.5].map((q,i)=>a(petal(.032,.19-.03*Math.abs(i-1),.01),P_.tip,[.185,.215,-.035],1,[-.55+q*.75,-.2,1.95+q*.25],{c2:P_.jade,grad:0}))]),
    ...[0,1,2,3,4].map(i=>a(petal(.05,.23-.018*i,.03),P_.mane,[0,.46-.012*i*i,.06-i*.07],1,[2.55-i*.3,0,0],{c2:P_.mane2,glow:.44,grad:0})),
    /* two silver scales on the cheek that never washed off, one pearl on the forehead */
    ...both([a(petal(.016,.034,.006,6),P_.scale,onFace(.86,-.03,.006),1,[.1,.86,.5],{c2:P_.tip,grad:0})]),a(dot,PEARLC,onFace(0,.128,.012),[.02,.02,.012],0,{glow:1,grad:0})]);
  const m1=cloth("head",[0,.24,-.17],.44,{axis:[0,-1,-.35],n:[0,0,-1],min:.12,k:15,d:2.8,g:7,cone:.2,wob:1}),m2=cloth(m1.g,[0,-.42,-.08],.44,{axis:[0,-1,-.15],n:[0,0,-1],min:0,k:6,d:2.3,g:6,cone:.2,wob:2}),m3=cloth(m2.g,[0,-.42,-.03],.4,{axis:[0,-1,-.1],k:4,d:2,g:5,cone:.1,wob:3});
  add(m1,"mane1",()=>[a(tube([[0,.16,.02],[0,.02,-.02],[0,-.2,-.05],[0,-.45,-.08]],[[.06,.13],[.075,.19],[.066,.17],[.05,.135]],10,12),P_.mane,0,1,0,{c2:P_.mane2,glow:.36,grad:.03}),...both([a(tube([[.13,.1,.03],[.19,-.06,-.0],[.2,-.22,-.03],[.24,-.36,-.02]],[[.03,.04],[.034,.045],[.022,.03],[.002,.003]],7,12),P_.mane,0,1,0,{c2:P_.mane2,glow:.44,grad:.03})])]);
  add(m2,"mane2",()=>[-1,0,1].map(s=>a(tube([[s*.055,.05,0],[s*.075,-.14,-.01],[s*.1,-.31,.01],[s*.13,-.44+Math.abs(s)*.05,.02]],[[.036,.06],[.036,.06],[.026,.042],[.012,.018]],7,12),P_.mane,0,1,0,{c2:P_.mane2,glow:.44,grad:.03})));
  add(m3,"mane3",()=>[-1,0,1].map(s=>a(tube([[s*.1,.06,.01],[s*.09,-.12,0],[s*.14,-.28,.02],[s*.13,-.42+Math.abs(s)*.08,.05]],[[.022,.034],[.026,.038],[.016,.024],[.002,.002]],7,12),P_.mane2,0,1,0,{c2:P_.tip,grad:.03})));
  add("W","moon",moonBlade,{tip:true});add("V","moon",moonBlade,{tip:true});
 },
 /* up on his toes, one moon low behind him, one in front of the heart */
 base:{lift:.05,R:[-1.15,-.36,.42],W:[-1.5,-.3,-1.1],L:[.55,-.06,.42],V:[-.75,.55,1.2],eR:.35,eL:.5,c:[-.06,.26,.03],h:[.02,-.3,.02],n:[.05,.08,.02],p:[0,-.02,0],fR:[-.1,.02,-.17,.75,-.35],fL:[.09,0,.12,.45,.12]},
 run:{lift:.07,R:[-2.25,-.12,.48],W:[-2.7,-.05,-1.2],L:[2.25,-.12,.48],V:[2.7,-.05,1.2],eR:.4,eL:.4,c:[.05,0,0],n:[-.12,0,0]},
 gait:{T:.4,lean:.62,bob:.02,lift:.34,twist:.12,stride:1.25,sw:[.06,.04,.06,.04],roll:.03},
 idle(P,t){const s=sin(t*1.7);P[0]+=.025+.025*s;P[32]+=.12*s;P[37]+=.08*s;P[19]+=sin(t*1.1)*.05;P[27]+=sin(t*1.3)*.07;P[24]+=sin(t*1.5+1)*.05},
 pose:{carry:{R:[-2.25,.0,.5],W:[-2.9,.0,-1.2],L:[2.25,.0,.5],V:[2.9,.0,1.2],c:[.05,0,0]},
  up:{R:[-1.2,.32,.5],W:[-1.1,1,-1],L:[1.2,.32,.5],V:[1.1,1,1],eR:.8,eL:.8,c:[-.24,0,0],n:[-.16,0,0]},
  fwd:{R:[-.4,.06,.55],W:[-.2,.15,-1.2],L:[.4,.06,.55],V:[.2,.15,1.2],eR:.6,eL:.6,c:[.2,0,0],n:[0,0,0]},
  wide:{R:[-1.4,.05,.56],W:[-1.9,.04,1.3],L:[1.4,.05,.56],V:[1.25,.04,1.3],eR:.6,eL:.6},
  back:{R:[-2.05,.26,.45],W:[-2.4,.7,-1],L:[.4,-.02,.5],V:[-.2,.3,1.2],eR:.7,c:[-.08,-.62,0],n:[0,.52,.05]},
  over:{R:[-.6,.44,.38],W:[-.5,2.1,0],L:[.6,.44,.38],V:[.5,2.1,0],eR:.8,eL:.8,c:[-.4,0,0],n:[.16,0,0]},
  down:{R:[-.3,-.26,.52],W:[.15,-.5,1],L:[.3,-.26,.52],V:[-.15,-.5,-1],c:[.46,0,0],n:[-.4,0,0]},
  win:{R:[-1.25,.36,.42],W:[-1.1,1.1,-1],L:[.6,-.05,.3],V:[-.75,.9,1.2],eR:.7,eL:.5,c:[-.14,.12,.05],n:[-.02,-.05,.1]}},
 after(rig){white(rig)},
 temper:{lean:1.05,twist:1.1,low:.5,jump:1.5,sq:.6,step:1.2,hold:.65},
 arms:{ld:{R:[-1.95,-.2,.48],W:[-2.8,-.05,-1],L:[1.95,-.2,.48],V:[2.8,-.05,1],eR:.5,eL:.5},hi:{R:[-.8,.46,.4],W:[-.5,2,0],L:[.8,.46,.4],V:[.5,2,0],eR:.9,eL:.9},lo:{R:[-.22,-.2,.55],W:[.15,-.3,1],L:[.22,-.2,.55],V:[-.15,-.3,-1],eR:.4,eL:.4},
  lo3:{R:[.2,-.18,.52],W:[.7,-.25,1.1],L:[-.2,-.08,.52],V:[-.7,-.25,-1.1],eR:.4,eL:.6},rt:{R:[-2,.14,.5],W:[-2.9,.2,1.1],L:[-.3,-.02,.46],V:[-2.2,.2,-1.1],eR:.7,eL:.5},mid:{R:[-.25,-.05,.56],W:[-.1,-.03,1.2],L:[.35,-.02,.53],V:[.3,0,-1.1],eR:.5,eL:.5},lf:{R:[.75,-.08,.5],W:[2.2,0,1.2],L:[1.95,.06,.52],V:[2.9,.1,-1],eR:.5,eL:.5},
  sc:{R:[-1.3,-.4,.5],W:[-2.4,-.3,0],L:[1.3,-.4,.5],V:[2.4,-.3,0],eR:.2,eL:.2},ri:{R:[-.35,-.08,.56],W:[-.1,.15,0],L:[.35,-.08,.56],V:[.1,.15,0]},sky:{R:[-.75,.48,.44],W:[-.6,1.35,0],L:[.75,.48,.44],V:[.6,1.35,0],eR:.6,eL:.6},
  ck:{R:[-1.95,-.06,.45],W:[-.1,.05,1.1],L:[.6,-.06,.46],V:[.9,.35,1],eR:.8,eL:.5},st:{R:[-.1,.02,.57],W:[0,0,1.2],L:[2.15,0,.52],V:[2.9,.1,1],eR:.5,eL:.5},wd:{R:[-1.45,.04,.56],W:[-1.9,.02,1.3],L:[1.45,.04,.56],V:[1.25,.02,1.3],eR:.6,eL:.6},
  up1:{R:[-1.2,.38,.48],W:[-1.1,.9,-1],L:[1.2,.38,.48],V:[1.1,.9,1],eR:.9,eL:.9},dn:{R:[-1.15,-.26,.52],W:[-1.4,-.25,-1],L:[1.15,-.26,.52],V:[1.4,-.25,1],eR:.6,eL:.6},ga:{R:[.55,.04,.38],W:[1.2,.9,.8],L:[-.55,-.04,.36],V:[-1.2,.9,-.8],eR:.7,eL:.7},op:{R:[-1.5,.2,.57],W:[-1.7,.3,-1.1],L:[1.5,.2,.57],V:[1.7,.3,1.1],eR:.6,eL:.6},
  pw:{L:[1.6,-.08,.36],V:[.4,.9,1],eL:.7,R:[-1.25,-.18,.48],W:[-2.4,.15,-1],eR:.5},pc:{L:[.45,.06,.56],V:[1.35,.4,-1],eL:.6,R:[-2.2,-.08,.5],W:[-2.9,.1,-1],eR:.5},dr:{R:[-.35,.08,.56],W:[.5,.1,1],L:[.4,.06,.56],V:[-.5,.1,-1],eR:.6,eL:.6},dp:{R:[-1.55,-.12,.4],W:[-.2,.25,-1],L:[1.55,-.12,.4],V:[.2,.25,1],eR:.7,eL:.7}},
 moves:{
  attack1:{k:[[.18,"O",{lift:.06,R:[-1.95,.2,.46],W:[-2.2,.45,1.1],eR:.8,L:[.9,-.05,.42],V:[1.6,.3,1],c:[-.02,-.72,0],h:[.06,-.3,0],n:[0,.72,.05],p:[0,-.04,-.1],...STEP_L}],[.29,"s",{W:[-2.4,.5,1.1]}],[.4,"I",{lift:.02,R:[.2,-.04,.55],W:[.85,-.05,1.2],L:[2.1,.02,.48],V:[2.7,.05,1],c:[.24,.5,0],h:[.24,.24,0],n:[-.18,-.5,.05],p:[.02,-.13,.28],fR:[-.12,.12,-.5,1.1,-.2],fL:[.14,0,.42,0,.08]}],[.48,"l",{W:[.98,-.06,1.2]}],[.68,"o",{R:[.9,-.1,.47],W:[2.1,-.1,1],c:[.18,.8,0],n:[-.08,-.72,.08]}],[1,"s",{c:[.08,.45,0],n:[-.04,-.36,.05],p:[.01,-.08,.12],W:[1.9,.05,.6]}]]},
  attack2:{k:[[.18,"O",{lift:.06,L:[1.95,.2,.46],V:[2.2,.45,-1.1],eL:.8,R:[-.9,-.05,.42],W:[-1.6,.3,-1],c:[-.02,.72,0],h:[.06,.3,0],n:[0,-.72,-.05],p:[0,-.04,-.1],...STEP_R}],[.29,"s",{V:[2.4,.5,-1.1]}],[.4,"I",{lift:.02,L:[-.2,-.04,.55],V:[-.85,-.05,-1.2],R:[-2.1,.02,.48],W:[-2.7,.05,-1],c:[.24,-.5,0],h:[.24,-.24,0],n:[-.18,.5,-.05],p:[-.02,-.13,.28],fR:[-.14,0,.42,0,-.08],fL:[.12,.12,-.5,1.1,.2]}],[.48,"l",{V:[-.98,-.06,-1.2]}],[.68,"o",{L:[-.9,-.1,.47],V:[-2.1,-.1,-1],c:[.18,-.8,0],n:[-.08,.72,-.08]}],[1,"s",{c:[.08,-.45,0],n:[-.04,.36,-.05],p:[-.01,-.08,.12],V:[-1.9,.05,-.6]}]]},
  /* both moons far back, the body one line, and through */
  attack3:{legs:1,k:[[.2,"O",{R:[-2,.16,.5],W:[-2.5,.3,1.1],L:[2,.16,.5],V:[2.5,.3,-1.1],eR:.7,eL:.7,c:[.05,0,0],h:[.35,0,0],n:[-.3,0,0],p:[0,-.2,-.12],sq:-.08,...STEP_L}],[.32,"s",{lift:.12,h:[.72,0,0],n:[-.6,0,0],p:[0,-.12,.05],sq:.08,fR:[-.08,.26,-.68,1.45,0],fL:[.08,.34,-.5,1.45,0]}],[.43,"I",{R:[.5,-.08,.55],W:[1.3,-.08,1.2],L:[-.5,.02,.53],V:[-1.3,-.02,-1.2],c:[.3,0,0],h:[.62,0,0],n:[-.62,0,0],lift:.14}],[.6,"o",{R:[-1.3,-.12,.55],W:[-2,-.1,1.1],L:[1.3,-.08,.55],V:[2,-.05,-1.1],c:[.12,0,0],h:[.35,0,0],n:[-.3,0,0],p:[0,-.2,.12],lift:0,fR:[-.18,0,-.42,.8,-.35],fL:[.17,0,.44,0,.1]}],[1,"s",{c:[.04,0,0],h:[.1,0,0],n:[-.05,0,0],p:[0,-.1,.08]}]]},
  /* a spinning flight through somebody, and the way back the other way round */
  skim:{legs:1,at:.4,sd:.16,k:[[.16,"O",{lift:.08,turn:-.7,R:[-1.5,.04,.55],W:[-2,.02,1.3],L:[1.5,.04,.55],V:[1.3,.02,1.3],eR:.6,eL:.6,h:[.3,0,0],c:[.1,0,0],n:[-.2,0,0],p:[0,-.18,0],...STEP_L}],[.4,"i",{lift:.3,turn:PI*1.2,h:[.42,0,0],n:[-.3,0,0],p:[0,-.02,.05],fR:[-.1,.3,-.4,1.3,0],fL:[.1,.42,-.2,1,0]}],[.66,"o",{turn:TAU,lift:.18,h:[.25,0,0]}],[1,"s",{turn:TAU,lift:0,h:[.1,0,0],n:[-.05,0,0],p:[0,-.12,.02],...STEP_L}]]},
  skimback:{legs:1,at:.42,sd:.16,glow:.4,k:[[.2,"O",{lift:.1,turn:.7,R:[-1.7,.24,.52],W:[-2.2,.5,1.2],L:[1.7,.24,.52],V:[2.2,.5,-1.2],eR:.8,eL:.8,h:[.2,0,0],c:[-.15,0,0],n:[0,0,0],p:[0,-.16,-.05],...STEP_R}],[.42,"i",{lift:.42,turn:-PI*1.6,R:[.35,-.02,.55],W:[1.1,-.05,1.2],L:[-.35,.04,.53],V:[-1.1,0,-1.2],h:[.45,0,0],c:[.2,0,0],n:[-.4,0,0],p:[0,0,.05],fR:[-.1,.42,-.35,1.3,0],fL:[.1,.3,-.5,1.2,0]}],[.66,"o",{turn:-TAU,lift:.14,R:[-1.2,-.16,.55],W:[-1.9,-.1,1.1],L:[1.2,-.12,.55],V:[1.9,-.1,-1.1],h:[.3,0,0]}],[1,"s",{turn:-TAU,lift:0,h:[.12,0,0],c:[.05,0,0],n:[-.05,0,0],p:[0,-.14,.02],...STEP_L}]]},
  dash:{legs:1,out:.16,k:[[.16,"O",{R:[-2.4,.05,.54],W:[-2.95,.02,-1.2],L:[2.4,.05,.54],V:[2.95,.02,1.2],eR:.4,eL:.4,c:[.1,0,0],h:[1.08,0,0],n:[-.85,0,0],p:[0,-.08,.08],lift:.2,sq:.12,fR:[-.05,.34,-.82,1.5,0],fL:[.05,.42,-.7,1.5,0]}],[.75,"s",{h:[.95,0,0],lift:.16}],[1,"o",{h:[.2,0,0],n:[-.12,0,0],p:[0,-.12,0],lift:.02,sq:-.05,...STEP_L}]]},
  /* over backwards, off the back of the wave */
  vault:{legs:1,out:.2,k:[[.14,"O",{R:[-.6,.3,.5],W:[-.5,1.3,-1],L:[.6,.3,.5],V:[.5,1.3,1],eR:.7,eL:.7,c:[-.3,0,0],h:[-.3,0,0],n:[0,0,0],p:[0,-.1,-.1],flip:-.08,fR:[-.14,.1,.2,.3,0],fL:[.14,.2,.3,0,0]}],[.72,"l",{flip:-.86,R:[-1.6,.1,.55],W:[-2,.2,-1.1],L:[1.6,.1,.55],V:[2,.2,1.1],c:[.2,0,0],h:[.1,0,0],...TUCK}],[1,"o",{flip:-1,c:[.12,0,0],h:[.06,0,0],n:[-.1,0,0],p:[0,-.16,0],fR:[-.2,0,-.24,.6,-.3],fL:[.18,0,.2,0,.2]}]]},
  dive:{legs:1,k:[[.2,"O",{lift:.35,R:[-1.6,.36,.5],W:[-1.9,.9,1],L:[1.6,.36,.5],V:[1.9,.9,-1],eR:.8,eL:.8,c:[-.2,0,0],h:[.6,0,0],n:[-.4,0,0],p:[0,0,0],sq:.08,fR:[-.08,.4,-.5,1.4,0],fL:[.08,.52,-.3,1.2,0]}],[.62,"I",{lift:0,R:[.4,-.1,.55],W:[1.1,-.2,1.2],L:[-.4,-.04,.54],V:[-1.1,-.15,-1.2],c:[.42,0,0],h:[.4,0,0],n:[-.5,0,0],p:[0,-.26,.2],sq:-.12,...STEP_L}],[.76,"l",{sq:-.05}],[1,"s",{c:[.14,0,0],h:[.1,0,0],n:[-.1,0,0],p:[0,-.12,.08],sq:0}]]},
  gaze:{loop:true,d:.9,glow:1,k:[[0,"s",{lift:.16,R:[-1.75,-.12,.54],W:[-2.4,-.2,-1.1],L:[1.75,-.12,.54],V:[2.4,-.2,1.1],eR:.5,eL:.5,c:[.2,0,0],h:[.12,0,0],n:[-.12,0,0],p:[0,-.02,-.04],fR:[-.1,.16,-.34,1.2,-.1],fL:[.1,.3,.02,.8,.1]}]],fn(P,k,t){P[0]+=.03*sin(t*6);P[12]+=.012*sin(t*41);P[9]+=.01*sin(t*37)}},
  dance:{loop:true,d:.32,glow:.6,k:[[0,"l",{turn:0,lift:.14,R:[-1.42,.05,.57],W:[-1.9,.03,1.3],L:[1.42,.05,.57],V:[1.25,.03,1.3],eR:.6,eL:.6,c:[.08,0,0],h:[.05,0,0],n:[-.05,0,0],p:[0,-.08,0],fR:[-.14,.05,-.12,.9,-.2],fL:[.14,.22,.06,.7,.2]}],[1,"l",{turn:TAU}]],fn(P,k,t){P[8]+=.2*sin(t*5.3);P[9]+=.14*cos(t*4.1);P[0]+=.1*sin(t*6.5);P[16]+=.16*sin(t*5);P[20]-=.16*sin(t*5)}},
  ascend:{legs:1,glow:1,k:[[.07,"O",{R:[.5,-.1,.36],W:[1.2,.5,.8],L:[-.5,-.16,.34],V:[-1.2,.5,-.8],c:[.4,0,0],h:[.3,0,0],n:[.2,0,0],p:[0,-.34,0],sq:-.16,fR:[-.2,0,-.1,.3,-.5],fL:[.2,0,.1,.2,.5]}],[.26,"O",{turn:TAU,R:[-1.45,.4,.55],W:[-1.5,1,-1.1],L:[1.45,.4,.55],V:[1.5,1,1.1],eR:.8,eL:.8,c:[-.4,0,0],h:[-.2,0,0],n:[-.35,0,0],p:[0,0,0],sq:.14,fR:[-.07,.1,-.12,1.4,0],fL:[.07,.16,-.05,1.4,0]}],[1,"s",{turn:TAU,c:[.1,0,0],h:[.3,0,0]}]]},
  /* fourteen years of practice: both feet, backwards */
  kick:{legs:1,at:.52,sd:.09,hs:.09,k:[[.24,"O",{turn:PI*.7,R:[-1,-.2,.45],W:[-1.6,-.2,-1],L:[1,-.2,.45],V:[1.6,-.2,1],c:[.5,0,0],h:[.4,0,0],n:[-.1,.4,0],p:[0,-.3,0],sq:-.1,fR:[-.15,0,-.06,0,-.2],fL:[.15,0,.06,0,.2]}],[.4,"s",{turn:PI,c:[.6,0,0],h:[.85,0,0],n:[-.3,.5,0],p:[0,-.2,.1],lift:.12,fR:[-.12,.42,.08,.6,0],fL:[.12,.42,.08,.6,0]}],[.52,"I",{lift:.34,R:[-.7,-.5,.52],W:[-1.8,.2,-1],L:[.7,-.5,.52],V:[1.8,.2,1],c:[.5,0,0],h:[1.35,0,0],n:[-.5,.6,0],p:[0,-.06,.12],sq:.14,fR:[-.1,.78,-.86,1.5,0],fL:[.1,.86,-.84,1.5,0]}],[.64,"l",{}],[.84,"o",{turn:TAU,lift:.08,sq:0,R:[-1.2,-.2,.48],L:[1,-.12,.46],c:[.1,0,0],h:[.2,0,0],n:[-.1,0,0],p:[0,-.16,0],fR:[-.18,0,-.2,.5,-.3],fL:[.17,0,.2,0,.15]}],[1,"s",{turn:TAU,lift:0,c:[.02,0,0],h:[.05,0,0]}]]}
 },
 sockets:{weapon:["W",[0,-.1,.5]],hand:["V",[0,-.1,.5]],mouth:["head",[0,.22,.24]]}
};
}

/* ======== 3 the white dragon ========
   The front of him is a rig like that of every hero (chest, head, two arms with claws), so every pose and every blow works.
   The rest is one long body drawn anew each frame through a chain of points that follows his hips over the ground. */
const HIDE={back:"#fdfcf8",back2:"#eceeea",belly:"#f7f3e4",belly2:"#e6dcc0",fin:"#4cb8a4",fin2:"#f6f6e4",jade:"#c4eed8",jade2:"#58ab92",claw:"#e6b650",dark:"#1d3a48",mouth:"#b2322c"};
const EN=9,ECOS=Array.from({length:EN},(_,j)=>cos(j/EN*TAU)),ESIN=Array.from({length:EN},(_,j)=>sin(j/EN*TAU));
/* a body of any shape through n control points. rad: radius at each point, o:{rings,glow,water,frames:[ring..]} */
function eel(n,rad,o={}){
  const R=o.rings||38,F0=o.fin0??3,F1=R-(o.fin1??5),nf=Math.max(0,F1-F0),V=R*EN+nf*6,P=new Float32Array(V*3),N=new Float32Array(V*3),COL=new Float32Array(V*3),G=new Float32Array(V),I=[],c1=new T.Color(),c2=new T.Color(),pts=new Float32Array(n*3);
  const put=(i,c,g)=>{COL[i*3]=c.r;COL[i*3+1]=c.g;COL[i*3+2]=c.b;G[i]=g};
  for(let s=0;s<R;s++)for(let j=0;j<EN;j++){const b=ESIN[j]>.45,k=s/(R-1);c1.set(o.water?(b?"#d8f6f8":s%2?"#5fb9c8":"#7fd0da"):b?(s%2?HIDE.belly:HIDE.belly2):(s+j)%2?HIDE.back:HIDE.back2);if(!o.water)c1.lerp(c2.set(HIDE.fin),Math.pow(k,6)*.7);put(s*EN+j,c1,o.glow??.36);
    if(s<R-1){const a=s*EN+j,q=s*EN+(j+1)%EN;I.push(a,q,a+EN,q,q+EN,a+EN)}}
  for(let f=0;f<nf;f++){const b=R*EN+f*6;for(let k=0;k<6;k++)put(b+k,c1.set((k===2||k===5)===!o.water?HIDE.fin:HIDE.fin2),(o.glow??.36)+.06);I.push(b,b+1,b+2,b+3,b+5,b+4,b,b+2,b+5,b,b+5,b+3)}
  const g=new T.BufferGeometry(),pa=new T.BufferAttribute(P,3),na=new T.BufferAttribute(N,3);pa.setUsage(T.DynamicDrawUsage);na.setUsage(T.DynamicDrawUsage);g.setAttribute("position",pa);g.setAttribute("normal",na);g.setAttribute("sn",na);g.setAttribute("color",new T.BufferAttribute(COL,3));g.setAttribute("glow",new T.BufferAttribute(G,1));g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);
  const fr={};for(const f of o.frames||[])fr[f]={p:new T.Vector3(),t:new T.Vector3(),s:new T.Vector3(),n:new T.Vector3()};
  const finH=o.finH??.2;
  return{g,pts,fr,
    /* sx sy sz: the left side at the head. The frame is carried along the body from there, so the belly stays below */
    set(sx,sy,sz,k0=1){
      for(let s=0;s<R;s++){
        const f=s/(R-1)*(n-1),i=Math.min(n-2,f|0),t=f-i,A=Math.max(0,i-1)*3,B=i*3,D=(i+1)*3,E=Math.min(n-1,i+2)*3,t2=t*t,t3=t2*t,w0=-.5*t3+t2-.5*t,w1=1.5*t3-2.5*t2+1,w2=-1.5*t3+2*t2+.5*t,w3=.5*t3-.5*t2,d0=-1.5*t2+2*t-.5,d1=4.5*t2-5*t,d2=-4.5*t2+4*t+.5,d3=1.5*t2-t;
        const x=pts[A]*w0+pts[B]*w1+pts[D]*w2+pts[E]*w3,y=pts[A+1]*w0+pts[B+1]*w1+pts[D+1]*w2+pts[E+1]*w3,z=pts[A+2]*w0+pts[B+2]*w1+pts[D+2]*w2+pts[E+2]*w3;
        let tx=pts[A]*d0+pts[B]*d1+pts[D]*d2+pts[E]*d3,ty=pts[A+1]*d0+pts[B+1]*d1+pts[D+1]*d2+pts[E+1]*d3,tz=pts[A+2]*d0+pts[B+2]*d1+pts[D+2]*d2+pts[E+2]*d3,l=Math.sqrt(tx*tx+ty*ty+tz*tz)||1;tx/=l;ty/=l;tz/=l;
        const q=sx*tx+sy*ty+sz*tz;sx-=tx*q;sy-=ty*q;sz-=tz*q;l=Math.sqrt(sx*sx+sy*sy+sz*sz);if(l<1e-4){sx=tz;sy=0;sz=-tx;l=Math.sqrt(sx*sx+sz*sz)||1}sx/=l;sy/=l;sz/=l;
        const nx=ty*sz-tz*sy,ny=tz*sx-tx*sz,nz=tx*sy-ty*sx,r=(rad[i]+(rad[i+1]-rad[i])*t)*k0;
        for(let j=0;j<EN;j++){const v=(s*EN+j)*3,c=ECOS[j],e=ESIN[j],ux=sx*c+nx*e,uy=sy*c+ny*e,uz=sz*c+nz*e;P[v]=x+ux*r;P[v+1]=y+uy*r;P[v+2]=z+uz*r;N[v]=ux;N[v+1]=uy;N[v+2]=uz}
        const w=s-F0;if(w>=0&&w<nf){let v=(R*EN+w*6)*3;const h=(finH*(.75+.5*(w%2))*Math.min(1,(w+1.5)/4)+r*.18)*k0,L=r*1.15+.05*k0;for(let m=0;m<2;m++){const e=m?-.2:.2;
          for(let c=0;c<3;c++,v+=3){const al=c===0?-L*.5:c===1?L*.75:L*1.05,up=c===2?r+h:r*.86,sd=c===2?0:e*r;P[v]=x-nx*up+tx*al+sx*sd;P[v+1]=y-ny*up+ty*al+sy*sd;P[v+2]=z-nz*up+tz*al+sz*sd;const o2=m?-1:1,b=c===2?.9:.2;N[v]=sx*o2*(1-b)-nx*b;N[v+1]=sy*o2*(1-b)-ny*b;N[v+2]=sz*o2*(1-b)-nz*b}}}
        const q2=fr[s];if(q2){q2.p.set(x,y,z);q2.t.set(tx,ty,tz);q2.s.set(sx,sy,sz);q2.n.set(nx,ny,nz)}
      }
      pa.needsUpdate=na.needsUpdate=true}};
}

/* his head, nose to +z. The jaw is a part of its own: it opens, and it can come out of the ground as big as a boat */
const skull=()=>[
  a(tube([[0,.1,-.26],[0,.13,-.06],[0,.125,.12],[0,.085,.3],[0,.075,.5],[0,.075,.58]],[[.13,.12],[.205,.175],[.185,.15],[.13,.092],[.118,.074],[.07,.045]],10,22),HIDE.back,0,1,0,{c2:HIDE.back2,grad:.05,glow:.36}),
  a(ball,HIDE.back,[0,.125,.535],[.112,.07,.082],0,{c2:HIDE.back2,glow:.36}),a(tube([[0,.19,.42],[0,.215,.28],[0,.27,.13]],[[.03,.02],[.045,.03],[.02,.015]],7,10),HIDE.fin,0,1,0,{grad:0}),
  ...both([a(ball,HIDE.dark,[.056,.155,.585],[.026,.02,.02],0,{grad:0}),a(tube([[.09,.165,.6],[.125,.16,.53],[.12,.2,.47]],[.004,.018,.004],6,8),HIDE.fin,0,1,0,{grad:0}),
    a(ball,"#ffe9a0",[.158,.18,.15],[.042,.052,.062],[0,.35,.2],{glow:1.7,grad:0}),a(ball,HIDE.dark,[.186,.184,.17],[.02,.044,.024],[0,.35,.2],{grad:0}),
    a(tube([[.08,.25,.27],[.16,.265,.19],[.225,.27,.06],[.27,.33,-.06]],[[.012,.012],[.038,.03],[.036,.03],[.004,.004]],7,14),HIDE.fin,0,1,0,{c2:HIDE.back,grad:0}),
    a(tube([[.02,.05,.565],[.1,.03,.5],[.13,.04,.34],[.17,.02,.14]],[[.008,.01],[.02,.018],[.018,.016],[.004,.004]],6,14),HIDE.belly,0,1,0,{grad:.1}),
    ...[[.045,.56,.075],[.098,.47,.12],[.11,.36,.08],[.125,.26,.07]].map(([x,z,l])=>a(rod(.019,.002,l,5),"#fffdf2",[x,.035-l/2,z],1,[PI,0,0],{glow:.5,grad:0})),
    /* antlers, grown at last */
    a(tube([[.1,.25,-.06],[.16,.42,-.16],[.25,.6,-.3],[.3,.8,-.36],[.27,.98,-.33]],[.046,.04,.034,.026,.006],8,22),HIDE.jade,0,1,0,{c2:HIDE.jade2,grad:.05,glow:.3}),a(tube([[.18,.47,-.19],[.25,.55,-.06],[.27,.66,.02]],[.03,.022,.005],7,10),HIDE.jade,0,1,0,{c2:HIDE.jade2,grad:.05,glow:.3}),a(tube([[.27,.68,-.33],[.38,.74,-.42],[.46,.86,-.44]],[.026,.02,.005],7,10),HIDE.jade,0,1,0,{c2:HIDE.jade2,grad:.05,glow:.3}),
    /* fins for ears */
    ...[-.7,-.2,.3,.8].map((q,i)=>a(petal_(.055,.36-.05*Math.abs(i-1.2),.014),HIDE.fin,[.19,.12-.02*i,-.12],1,[-.9+q*.7,-.25,1.85+q*.35],{c2:HIDE.fin2,grad:0}))])];
const jaw=()=>[a(tube([[0,0,-.06],[0,-.035,.12],[0,-.045,.32],[0,-.02,.47],[0,.0,.52]],[[.13,.06],[.135,.062],[.095,.045],[.075,.036],[.02,.015]],9,18),HIDE.belly,0,1,0,{c2:HIDE.belly2,grad:.1,fill:1.6}),a(tube([[0,.03,.0],[0,.012,.2],[0,.02,.42]],[[.09,.03],[.085,.03],[.03,.014]],7,10),HIDE.mouth,0,1,0,{glow:.35,grad:0}),
  ...both([[.05,.45,.08],[.08,.36,.06],[.09,.24,.055]].map(([x,z,l])=>a(rod(.015,.002,l,5),"#fffdf2",[x,.03+l/2,z],1,0,{glow:.5,grad:0}))),
  ...[-1,0,1].map(s=>a(petal_(.05,.34-.08*Math.abs(s),.02),HIDE.fin,[s*.055,-.05,.36],1,[.45,0,s*.35],{c2:HIDE.fin2,grad:0}))];
function petal_(w,len,th=.014){return loft([[-len,.004,.004],[-len*.82,w*.42,th*.7],[-len*.5,w,th],[-len*.2,w*.72,th],[0,w*.2,th*.8]],8,2,24)}
const claws=(y,k=1)=>[a(ball,HIDE.back,[0,y,.02*k],[.085*k,.06*k,.095*k],0,{c2:HIDE.back2,glow:.36}),...[-.6,-.2,.2,.6].map(q=>a(tube([[sin(q)*.06*k,y+.01*k,cos(q)*.08*k],[sin(q)*.13*k,y+.01*k,cos(q)*.17*k],[sin(q)*.17*k,y-.07*k,cos(q)*.25*k]],[.034*k,.028*k,.003],6,9),HIDE.claw,0,1,0,{c2:"#9a6a22",grad:0,glow:.25})),a(tube([[-.05*k,y,-.02],[-.11*k,y-.02*k,-.06*k],[-.13*k,y-.09*k,-.05*k]],[.028*k,.022*k,.003],6,8),HIDE.claw,0,1,0,{c2:"#9a6a22",grad:0,glow:.25})];

const LINKS=13,GAP=.35,FRONT=4,RINGS=40,LEGR=22;
const WHIP={heavy2:1,whirl:2,spin:1,kick:1,stomp:.6,skimback:1,skim:.5},ROAR={heavy1:1,heavy3:1,burstout:1,palm:1,release:1,shoot:1,cast:1,channel:1,gaze:1,dive:1,ascend:1,victory:1,throw:1,rise:1,flip:1};
const far=(o,k)=>{const r={};for(const n in o)r[n]=(n==="R"||n==="L")?[o[n][0],o[n][1],o[n][2]*k]:n==="W"||n==="V"?[o[n][0],o[n][1],0]:o[n];return r};
const long_=(o,k)=>{const r={};for(const n in o)r[n]=far(o[n],k);return r};
const wv=new T.Vector3(),inv=new T.Matrix4(),bm=new T.Matrix4(),bx=new T.Vector3(),by=new T.Vector3(),bz=new T.Vector3();
{const PR=DEF.demonhunter;
DEF[DRAGON]={spinAt:.18,color:"#c9e9ee",ink:"#14222e",rimCol:"#e6ffff",rim:.5,
 rig:{hip:.98,hipW:.1,thigh:.3,shin:.3,ankle:.05,chest:.16,shX:.25,shY:.24,ua:.36,fa:.36,neck:.66,neckZ:.14},
 build({add,pair,group,cloth,rig,B}){
  const X=rig.extra,rad=[.15,.185,.27,.285];for(let i=0;i<LINKS;i++){const k=i/(LINKS-1);rad.push(lerp(.29,.05,Math.pow(k,1.15))+.02*sin(k*9))}
  const E=X.eel=eel(FRONT+LINKS,rad,{rings:RINGS,frames:[LEGR,RINGS-1]}),bg=group(rig.root),m=add(bg,"eel",()=>[a(dot,"#ffffff",0,.01)]);m.geometry=E.g;if(m.userData.inkMesh)m.userData.inkMesh.geometry=E.g;
  X.x=new Float32Array(LINKS+1);X.y=new Float32Array(LINKS+1);X.z=new Float32Array(LINKS+1);X.on=false;X.t=0;X.jawA=0;X.fast=0;
  add("chest","ruff",()=>around(9,(s,c,q,i)=>c<-.9?null:a(petal_(.07,.3+.05*(i%2),.03),i%2?HIDE.back:HIDE.fin,[s*.14,.5,c*.13+.03],1,yxz(.5,q),{c2:i%2?HIDE.fin:HIDE.fin2,grad:0,fill:1.6})));
  add("head","skull",skull);
  /* a pearl under the chin: his own, this time */
  X.jaw=group("head");X.jaw.position.set(0,.045,.0);add(X.jaw,"jaw",jaw);
  add("head","mane0",()=>around(11,(s,c,q,i)=>c<-.2?null:a(petal_(.085,.46+.1*(i%2),.03),i%2?HIDE.back:HIDE.fin2,[s*.15,.13+c*.11,-.16],1,[PI/2+.35*c,0,-s*.0-q+PI],{c2:HIDE.fin,grad:0,glow:.36})));
  const mane=(p,k)=>{const h1=cloth("head",p,.46,{axis:[p[0]*.8,-.55,-1],k:16,d:2.8,g:5,wob:1.5,cone:.2}),h2=cloth(h1.g,[p[0]*.35,-.22,-.4],.46,{axis:[0,-.6,-1],k:5,d:2.2,g:5,wob:3,cone:.1});
    add(h1,"m1"+k,()=>[a(tube([[0,.05,.06],[p[0]*.2,-.08,-.18],[p[0]*.35,-.24,-.44]],[[.06,.09],[.062,.1],[.05,.075]],8,12),HIDE.back,0,1,0,{c2:HIDE.back2,grad:0,glow:.36})]);add(h2,"m2"+k,()=>[a(tube([[0,.03,.04],[0,-.1,-.2],[0,-.24,-.36],[0,-.28,-.56]],[[.052,.08],[.05,.075],[.03,.045],[.002,.003]],8,14),HIDE.back,0,1,0,{c2:HIDE.fin,grad:0,fill:3})])};
  mane([.13,.16,-.16],"l");mane([-.13,.16,-.16],"r");mane([0,.26,-.18],"m");
  for(const s of[1,-1]){const w1=cloth("head",[s*.1,.1,.55],.42,{axis:[s*.9,.1,-.5],k:12,d:2.4,g:3,wob:4}),w2=cloth(w1.g,[s*.3,.02,-.17],.42,{axis:[s*.6,-.2,-.8],k:4,d:1.9,g:3,wob:6});
    add(w1,"w1"+s,()=>[a(tube([[0,0,0],[s*.17,.06,-.05],[s*.32,.02,-.18]],[.024,.02,.016],6,12),HIDE.fin,0,1,0,{c2:HIDE.fin2,grad:0,glow:.25})]);add(w2,"w2"+s,()=>[a(tube([[0,0,0],[s*.14,.02,-.13],[s*.2,-.06,-.32],[s*.3,-.05,-.42]],[.016,.013,.009,.002],6,14),HIDE.fin2,0,1,0,{c2:HIDE.fin,grad:0,glow:.25})])}
  pair("u",()=>[a(ball,HIDE.back,[0,-.02,0],[.12,.13,.13],0,{c2:HIDE.back2,glow:.36}),a(loft([[.02,.1],[-.16,.095],[-.36,.07]],10),HIDE.back,0,1,0,{c2:HIDE.back2,glow:.36}),...[0,1,2].map(i=>a(petal_(.06,.2,.018),i%2?HIDE.back2:HIDE.fin,[.06,.05-.09*i,-.03],1,[.35,0,.3],{c2:HIDE.fin,grad:0}))]);
  pair("f",()=>[a(loft([[.03,.075],[-.12,.078],[-.33,.05]],10),HIDE.back,0,1,0,{c2:HIDE.back2,glow:.36}),...[-.35,0,.35].map((q,i)=>a(petal_(.05,.34-.06*Math.abs(i-1),.016),HIDE.fin,[.02,-.03,-.05],1,[2.35+.2*i,q,0],{c2:HIDE.fin2,grad:0})),...claws(-.37)]);
  X.legs=[1,-1].map(s=>{const g=group(rig.root);add(g,"leg"+s,()=>{const l=[a(ball,HIDE.back,[.12,-.02,0],[.13,.2,.2],[0,0,.3],{c2:HIDE.back2,glow:.36}),a(tube([[.15,-.1,.02],[.22,-.22,-.1],[.24,-.3,-.18]],[.1,.075,.05],8,10),HIDE.back,0,1,0,{c2:HIDE.back2,glow:.36}),a(tube([[.24,-.28,-.18],[.26,-.4,-.1],[.27,-.47,.0]],[.052,.045,.045],7,8),HIDE.back,0,1,0,{c2:HIDE.back2,glow:.36}),a(petal_(.05,.26,.016),HIDE.fin,[.24,-.28,-.2],1,[1.9,0,0],{c2:HIDE.fin2,grad:0}),...claws(0,.8).map(([q,c,o])=>[q,c,Object.assign({},o,{p:[o.p[0]+.27,o.p[1]-.5,o.p[2]+.03]})])];return s>0?l:flip(l)});return g});
  X.tuft=group(rig.root);add(X.tuft,"tuft",()=>[...[-.9,-.45,0,.45,.9].flatMap((q,i)=>[a(petal_(.1,.75-.16*Math.abs(q),.028),i%2?HIDE.back:HIDE.fin,[0,0,.04],1,[PI/2+q*.75,0,0],{c2:i%2?HIDE.fin:HIDE.fin2,grad:0,fill:1.6})]),...[-.5,.5].map(q=>a(petal_(.08,.55,.028),HIDE.fin2,[0,0,.04],1,[PI/2,q,0],{c2:HIDE.fin,grad:0}))]);
 },
 /* he does not stand, he hangs in the air and looks at you */
 base:{lift:.26,R:[-.85,-.3,.56],L:[.85,-.2,.56],W:[-.4,.2,0],V:[.4,.2,0],eR:.5,eL:.5,h:[-.05,0,0],c:[.14,0,0],n:[-.05,0,0],p:[0,-.04,0]},
 run:{lift:.22,h:[.62,0,0],c:[.3,0,0],n:[-.82,0,0],p:[0,-.12,.1],R:[-2.1,-.3,.6],L:[2.1,-.3,.6],eR:.2,eL:.2},
 gait:{T:.62,lean:.1,bob:.03,lift:0,twist:.05,stride:.2,sw:[.1,.05,.1,.05],roll:.05},
 idle(P,t){P[0]+=.07*sin(t*1.6);P[13]+=.16*sin(t*.7);P[12]+=.05*sin(t*1.1);P[16]+=.05*sin(t*1.9);P[20]+=.05*sin(t*1.9+1.3)},
 pose:long_(PR.pose,1.3),arms:long_(PR.arms,1.3),temper:{lean:1.05,twist:1.05,low:.55,jump:1.25,sq:.4,step:1.1,hold:.8},
 moves:Object.assign({},...Object.keys(PR.moves).map(n=>({[n]:Object.assign({},PR.moves[n],{k:PR.moves[n].k.map(([t,e,o])=>[t,e,far(o,1.3)])})})),{
  /* the claws rake crosswise, the whole neck goes after them */
  attack1:{k:[[.2,"O",{lift:.4,R:[-1.7,.42,.62],L:[1,-.2,.5],eR:.9,c:[-.2,-.6,0],h:[-.12,-.3,0],n:[.12,.7,0],p:[0,0,-.18]}],[.3,"s",{R:[-1.8,.46,.62]}],[.4,"I",{lift:.2,R:[.5,-.2,.7],L:[1.8,-.1,.55],c:[.4,.55,0],h:[.38,.3,0],n:[-.5,-.6,0],p:[0,-.12,.34]}],[.6,"o",{R:[1,-.35,.6],c:[.34,.7,0]}],[1,"s",{lift:.24,R:[-.4,-.3,.55],c:[.14,.2,0],h:[.05,.1,0],n:[-.1,-.2,0],p:[0,-.05,.1]}]]},
  attack2:{k:[[.2,"O",{lift:.4,L:[1.7,.42,.62],R:[-1,-.2,.5],eL:.9,c:[-.2,.6,0],h:[-.12,.3,0],n:[.12,-.7,0],p:[0,0,-.18]}],[.3,"s",{L:[1.8,.46,.62]}],[.4,"I",{lift:.2,L:[-.5,-.2,.7],R:[-1.8,-.1,.55],c:[.4,-.55,0],h:[.38,-.3,0],n:[-.5,.6,0],p:[0,-.12,.34]}],[.6,"o",{L:[-1,-.35,.6],c:[.34,-.7,0]}],[1,"s",{lift:.24,L:[.4,-.3,.55],c:[.14,-.2,0],h:[.05,-.1,0],n:[-.1,.2,0],p:[0,-.05,.1]}]]},
  /* the head goes first and bites its way through */
  attack3:{legs:1,k:[[.22,"O",{lift:.34,R:[-1.6,.2,.6],L:[1.6,.2,.6],eR:.8,eL:.8,c:[-.3,0,0],h:[-.2,0,0],n:[.1,0,0],p:[0,.04,-.28]}],[.32,"s",{c:[-.36,0,0]}],[.43,"I",{lift:.12,R:[-.3,-.1,.72],L:[.3,-.1,.72],c:[.55,0,0],h:[.8,0,0],n:[-1.1,0,0],p:[0,-.2,.42]}],[.62,"o",{R:[-1.5,-.3,.6],L:[1.5,-.3,.6],h:[.6,0,0]}],[1,"s",{lift:.24,c:[.16,0,0],h:[.1,0,0],n:[-.2,0,0],p:[0,-.05,.06]}]]},
  gaze:{loop:true,d:.9,glow:.6,k:[[0,"s",{lift:.3,R:[-1.3,-.35,.6],L:[1.3,-.35,.6],eR:.6,eL:.6,c:[.35,0,0],h:[.2,0,0],n:[-.42,0,0],p:[0,-.02,.16]}]],fn(P,k,t){P[0]+=.03*sin(t*7);P[12]+=.02*sin(t*39);P[13]+=.02*sin(t*31)}},
  dive:{legs:1,k:[[.25,"O",{lift:.3,R:[-1.2,.5,.66],L:[1.2,.5,.66],eR:.9,eL:.9,c:[.1,0,0],h:[.9,0,0],n:[-.7,0,0],p:[0,.1,0]}],[.5,"s",{h:[1.25,0,0],n:[-.9,0,0]}],[.62,"I",{lift:0,R:[-.5,-.4,.7],L:[.5,-.4,.7],c:[.5,0,0],h:[.55,0,0],n:[-.9,0,0],p:[0,-.34,.24],sq:-.08}],[.78,"l",{sq:-.02}],[1,"s",{lift:.2,sq:0,c:[.18,0,0],h:[.05,0,0],n:[-.15,0,0],p:[0,-.08,.06]}]]},
  dash:{legs:1,out:.18,k:[[.16,"O",{lift:.22,R:[-2.3,-.2,.66],L:[2.3,-.2,.66],eR:.2,eL:.2,c:[.35,0,0],h:[1.05,0,0],n:[-1.25,0,0],p:[0,-.12,.14]}],[.8,"s",{}],[1,"o",{h:[.3,0,0],n:[-.4,0,0],p:[0,-.08,0]}]]}
 }),
 sockets:{weapon:["R",[0,0,0]],hand:["head",[0,.05,.6]],mouth:["head",[0,.05,.62]]},
 api(m,rig){const p=m.play,X=rig.extra;m.play=(n,o={})=>{const H=o.hit||(o.dur||.5)*.4;if(n!=="run"&&n!=="hit"){X.loop=n==="dance";X.wh=X.loop?{t:0,H:.32,n:1,loop:true}:WHIP[n]?{t:0,H,n:WHIP[n]}:X.wh&&!X.wh.loop?X.wh:null;X.ro=ROAR[n]?{t:0,a:Math.max(0,H-.14),b:n==="gaze"||n==="victory"?99:H+.3}:null}p(n,o)};const s=m.socket;m.socket=(n,v)=>{if(n==="weapon"){rig.B.fR.updateWorldMatrix(true,false);return v.set(0,-.42,.12).applyMatrix4(rig.B.fR.matrixWorld)}return s(n,v)}},
 after(rig,P,dt){white(rig);
  const X=rig.extra,B=rig.B,E=X.eel,q=E.pts,root=rig.root,x=X.x,y=X.y,z=X.z,face=root.rotation.y,ent=rig.ent,t=X.t+=dt;
  const mv=ent&&ent.moving>.5?1:0;X.fast=damp(X.fast,mv,5,dt);
  /* front: head, neck, chest, hips */
  inv.copy(root.matrixWorld).invert();
  const pt=(i,b,px,py,pz)=>{wv.set(px,py,pz).applyMatrix4(b.matrixWorld);return wv},set=i=>{wv.applyMatrix4(inv);q[i*3]=wv.x;q[i*3+1]=wv.y;q[i*3+2]=wv.z};
  pt(0,B.head,0,.1,-.14);set(0);pt(1,B.chest,0,.52,.05);set(1);pt(2,B.chest,0,.22,.0);set(2);pt(3,B.hips,0,.04,-.02);
  const hx=wv.x,hy=wv.y,hz=wv.z;set(3);
  /* the chain. After a jump in space he starts anew, straight behind himself */
  if(!X.on||(x[0]-hx)*(x[0]-hx)+(z[0]-hz)*(z[0]-hz)>12){X.on=true;for(let i=0;i<=LINKS;i++){x[i]=hx-sin(face)*GAP*i;z[i]=hz-cos(face)*GAP*i;y[i]=Math.max(.3,hy-.2*i)}}
  x[0]=hx;y[0]=hy;z[0]=hz;
  const W=X.wh;let ww=0,wa=0;if(W){W.t+=dt;const out=W.loop?1:1-paOne((W.t-W.H*1.15)/.3);ww=paOne(W.t/.09)*out;if(!W.loop&&W.t>W.H*1.15+.3)X.wh=null}
  let pa=face+PI;const curl=(1-X.fast)*(.2+.05*sin(t*.5)),rate=(1-X.fast)*2.2+.5;
  for(let i=1;i<=LINKS;i++){
    let an=Math.atan2(x[i]-x[i-1],z[i]-z[i-1]);
    if(i===1)an=pa+clamp(wrap(an-pa),-.9,.9);else an=pa+clamp(wrap(an-pa),-.62,.62);
    an+=wrap(pa+(i>1?curl:0)-an)*Math.min(1,rate*dt);
    if(ww>0){if(W.loop)wa=face+PI+W.t*TAU/.32*1-i*.42;else{const k=paOne((W.t-i*.013)/(W.H*1.2));wa=face+PI+TAU*W.n*k*k*(3-2*k)}an+=wrap(wa-an)*ww}
    x[i]=x[i-1]+sin(an)*GAP;z[i]=z[i-1]+cos(an)*GAP;pa=an;
    const k=i/LINKS,rest=lerp(.86,.34,smooth(Math.min(1,k*2.4)))+(k>.7?.75*Math.pow((k-.7)/.3,2):0),yt=Math.max(.24-.12*k,(ent&&ent.y>.2||hy>1.9?y[i-1]-.02:rest)+.07*sin(t*3.1-i*.8)+ww*.25*(1-k));
    y[i]+=(yt-y[i])*Math.min(1,dt*(hy>1.9?9:8));
    /* the swimming wave is only drawn, the chain itself stays calm */
    const am=(.05+.24*Math.min(1,k*1.8))*(1-ww*.7)*(1+.25*X.fast),s=sin(t*(2.6+4.5*X.fast)-i*.78)*am,px=cos(an)*s,pz=-sin(an)*s;wv.set(x[i]+px,y[i],z[i]+pz);set(FRONT+i-1);
  }
  E.set(1,0,0);
  const L=E.fr[LEGR],U=E.fr[RINGS-1];
  const sit=(g,f,sw)=>{bx.copy(f.s);by.copy(f.n).negate();bz.copy(f.t).negate();g.matrixAutoUpdate=false;bm.makeBasis(bx,by,bz);if(sw)bm.multiply(inv.makeRotationX(sw));g.matrix.copy(bm).setPosition(f.p);g.matrixWorldNeedsUpdate=true};
  sit(X.legs[0],L,.35*sin(t*(2.2+4*X.fast))+.5*X.fast);sit(X.legs[1],L,.35*sin(t*(2.2+4*X.fast)+2)+.5*X.fast);
  bx.copy(U.s);by.copy(U.n);bz.copy(U.t);X.tuft.matrixAutoUpdate=false;bm.makeBasis(bx.negate(),by.negate(),bz);X.tuft.matrix.copy(bm).setPosition(U.p);X.tuft.matrixWorldNeedsUpdate=true;
  /* the jaw */
  const r=X.ro;let o=.08+.04*sin(t*2);if(r){r.t+=dt;if(r.t>r.a&&r.t<r.b)o=.72;if(r.t>r.b)X.ro=null}X.jawA=damp(X.jawA,o,o>X.jawA?26:9,dt);X.jaw.rotation.x=X.jawA;X.jaw.updateMatrix();
 }
};}

/* ======== 4 the blows ======== */
const SC=h=>isD(h)?1.3:1,front=(h,q,arc,len)=>C.cone("hero",h.x,h.z,q.ang,arc,len*area(h)*SC(h)),row=(h,q,len,w)=>C.line("hero",h.x-q.dx*.6,h.z-q.dz*.6,q.ang,(len+.6)*area(h),w*area(h)*SC(h));
const dhHit=(h,l,d,ab,o={})=>{const n=hit(h,l,d,ab,o);if(n&&!o.kind)C.gain(ab.slot?5:7);return n};
const mv=(name,w,wind,chain,lock,anim,o)=>paMove(name,w,wind,chain,lock,anim,Object.assign({school:"glass",move:.6},o));
/* the way he is about to fly: the cut is never shorter than that, also when a table held him up */
const way=(h,c,over)=>{const t=c.target;return(t&&t.alive?Math.min(11,NB.dist(h,t)+t.r):1.4)+over};
/* he does not stop at a foe, he goes through it and looks back from the other side */
function through(h,q,c,over,sec,hop=.35){const t=c.target,d=way(h,c,over);fx("trail",h,{school:isD(h)?"rime":"glass",dur:sec+.08,w:.55*SC(h)});travel(h,h.x+q.dx*d,h.z+q.dz*d,sec,{hop,done(){if(t&&t.alive)h.face=NB.ang(h,t);h.lock=.1}})}
const pale=(l,g=.6)=>l.map(([q,c,o={}])=>[q,c,o.glow===undefined?Object.assign({},o,{glow:g}):o]);
const splashes=(x,z,r,n,s=1)=>{for(let i=0;i<n;i++){const q=i/n*TAU+.3;fx("burst",x+sin(q)*r,.3,z+cos(q)*r,{school:"rime",n:7,speed:4*s,size:.17*s,up:6*s})}};

/* ---- things from his story ---- */
/* one moon of shed horn, lying flat, its edge to +z */
const MOON1=()=>[[tube([[-.86,0,-.42],[-.6,0,.06],[-.26,0,.31],[0,0,.36],[.26,0,.31],[.6,0,.06],[.86,0,-.42]],[[.004,.006],[.03,.075],[.04,.12],[.042,.135],[.04,.12],[.03,.075],[.004,.006]],8,30),"#c9f2de",{glow:.75,grad:0}],[tube([[-.84,0,-.38],[-.62,0,.15],[-.27,0,.43],[0,0,.49],[.27,0,.43],[.62,0,.15],[.84,0,-.38]],[.003,.013,.016,.017,.016,.013,.003],5,28),"#ffffff",{glow:1.4,grad:0}],[rod(.03,.03,.34,7),REIN,{p:[0,0,.02],r:[0,0,PI/2]}]];
/* a stone pillar like those before the palace: a small dragon round it, a cloud through it, a beast on the plate */
const PILLAR=()=>{const l=[[cyl(.62,.78,.34,8),"#c9cfc9",{p:[0,.17,0]}],[cyl(.52,.6,.22,8),"#e6e9e2",{p:[0,.44,0]}],[cyl(.36,.42,4.3,12),"#f1f2ea",{p:[0,2.6,0],glow:.3,grad:.2}],[cyl(.62,.4,.3,12),"#e6e9e2",{p:[0,4.85,0],glow:.3}],[cyl(.66,.66,.1,12),"#c9cfc9",{p:[0,5.04,0]}]];
  l.push([paTube(K.paHelix(.46,.44,.6,4.5,2.6,0),.1,70),"#58b7bd",{glow:.4,grad:.1}],[sph(.17,9,7),"#58b7bd",{p:[sin(2.6*TAU)*.52,4.5,cos(2.6*TAU)*.52],s:[1,.8,1.4],glow:.4}]);for(const q of[-1,1])l.push([sph(.5,10,6),"#eef6f4",{p:[q*.72,3.75,0],s:[1.2,.34,.36],r:[0,0,q*.18],glow:.5}],[sph(.26,8,6),"#eef6f4",{p:[q*1.12,3.95,0],s:[1,.5,.6],glow:.5}],[cone(.035,.45,5),JADE,{p:[q*.07,5.75,-.04],r:[0,0,-q*.2],glow:.5}]);
  l.push([sph(.24,9,7),"#eef1e8",{p:[0,5.24,0],s:[.9,1,1.2],glow:.4}],[sph(.17,9,7),"#eef1e8",{p:[0,5.5,.12],glow:.4}]);return l};
/* the wine cup of the palace, and wine that stands higher than the cup */
const CUP=()=>[[new T.LatheGeometry([[0,.05],[.7,.06],[.78,.0],[.72,.16],[1.15,.42],[1.5,.95],[1.62,1.55],[1.54,1.55],[1.4,.98],[1.0,.5],[0,.36]].map(p=>new T.Vector2(...p)),26),"#f4f7f2",{glow:.35,grad:.25}],...[[1.36,.72],[1.58,1.38]].map(([r,y])=>[tor(r,.045,5,30),"#2b6f8a",{p:[0,y,0],r:[PI/2,0,0]}]),...Array.from({length:9},(_,i)=>[tor(.15,.035,4,10,4.4),"#2b6f8a",{p:[sin(i*.698)*1.5,1.04,cos(i*.698)*1.5],r:[0,i*.698,0]}])];
const WINE=()=>[[new T.LatheGeometry([[0,0],[1.4,0],[1.46,.3],[1.4,1.1],[1.33,2.2],[1.26,3.1],[1.02,3.5],[.5,3.68],[0,3.72]].map(p=>new T.Vector2(...p)),24),"#f3e6b4",{glow:.22,grad:.4}],[tor(1.05,.13,6,26),"#fff6dc",{p:[0,3.46,0],r:[PI/2,0,0],s:[1,1,1],glow:.8}],...Array.from({length:7},(_,i)=>[sph(.13,6,5),"#ffe7a8",{p:[sin(i*2.3)*1.2,.6+i*.42,cos(i*2.3)*1.2],glow:1.2}])];
/* the whole gorge going round: three arms of river, foam on their backs, radius 1 */
const GORGE=()=>[0,1,2].flatMap(n=>{const at=(k,o=0)=>{const g=n/3*TAU+k*4.3,r=1.02-.84*k+o;return[sin(g)*r,.05*sin(k*9),cos(g)*r]},P=Array.from({length:11},(_,i)=>at(i/10));
  const w=[.006,.05,.085,.1,.1,.095,.088,.08,.07,.055,.02];return[[tube(P,w.map(v=>[v,v*.75]),8,46),n?"#4fa7bd":"#7cc6d2",{glow:.22,grad:.45}],[tube(P.map((q,i)=>[q[0]*1.02,q[1]+w[i]*.72,q[2]*1.02]),w.map(v=>[v*.34,v*.2]),6,46),"#f4fdff",{glow:.7,grad:0}],
   ...[.08,.2,.33,.47,.62].map((k,i)=>{const q=at(k,.075-.01*i);return[sph(.05-.004*i,8,6),"#f4fdff",{p:[q[0],.05,q[2]],glow:.7,grad:.1}]})]});
/* a candlestick of red iron, taller than a man, base at y 0 */
const CANDLE=()=>[[cyl(.12,.5,.26,10),"#a02c22",{p:[0,.13,0]}],[tor(.46,.05,5,18),BRASS,{p:[0,.05,0],r:[PI/2,0,0],glow:.3}],[cyl(.06,.08,2.1,8),"#b8382a",{p:[0,1.25,0]}],...[.55,1.1,1.65].map(y=>[sph(.13,9,7),y===1.1?BRASS:"#8a2119",{p:[0,y,0],s:[1,.7,1],glow:y===1.1?.4:0}]),[cyl(.42,.16,.2,12),"#a02c22",{p:[0,2.36,0]}],[tor(.41,.035,5,18),BRASS,{p:[0,2.46,0],r:[PI/2,0,0],glow:.3}],[cyl(.13,.15,.62,9),"#fff3dc",{p:[0,2.75,0],glow:.5}],[cone(.15,.5,7),"#ff9b2f",{p:[0,3.28,0],glow:2.4,grad:0}],[cone(.08,.28,6),"#fff0b0",{p:[0,3.2,.05],glow:2.6,grad:0}]];
/* the first horse, before he ate it. A good horse, by all accounts */
const HORSE=()=>pale([[tube([[0,1.2,-.85],[0,1.26,-.4],[0,1.16,.15],[0,1.28,.62]],[[.2,.24],[.29,.36],[.27,.34],[.2,.29]],10,16),"#fbfcf6"],[tube([[0,1.24,.5],[0,1.66,.86],[0,2.02,1.02]],[[.18,.3],[.13,.21],[.11,.15]],9,12),"#fbfcf6"],[tube([[0,2.12,.92],[0,2.0,1.22],[0,1.8,1.52],[0,1.76,1.6]],[[.11,.13],[.12,.15],[.085,.095],[.04,.05]],9,14),"#fbfcf6"],
  ...[-1,1].flatMap(q=>[[cone(.05,.2,5),"#e3eeea",{p:[q*.08,2.28,.92],r:[-.2,0,-q*.2]}],[sph(.03,6,5),"#1d3a48",{p:[q*.115,2.02,1.2],glow:0}],[tube([[q*.13,1.1,.5],[q*.15,.82,.98],[q*.15,.66,1.36],[q*.15,.44,1.62]],[.12,.085,.055,.045],7,12),"#f1f6f2"],[tube([[q*.14,1.16,-.7],[q*.16,.84,-1.02],[q*.16,.66,-1.42],[q*.16,.42,-1.72]],[.15,.1,.06,.045],7,12),"#f1f6f2"],[cyl(.06,.075,.1,7),BRASS,{p:[q*.15,.4,1.68],r:[-.9,0,0],glow:.3}],[cyl(.06,.075,.1,7),BRASS,{p:[q*.16,.38,-1.77],r:[.9,0,0],glow:.3}]]),
  ...[0,1,2,3,4,5].map(i=>[petal_(.09,.5,.03),i%2?"#fbfcf6":"#7fd0d6",{p:[0,2.2-i*.17,.86-i*.13],r:[1.9-i*.06,0,0]}]),[tube([[0,1.32,-.86],[0,1.5,-1.2],[0,1.4,-1.7],[0,1.1,-2.1]],[[.06,.07],[.11,.14],[.09,.12],[.004,.005]],8,14),"#7fd0d6"]],.62);
const SCALE1=()=>[[petal_(.17,.42,.03),"#f4faf8",{p:[0,0,.2],r:[-PI/2,0,0],glow:.7,grad:0}],[petal_(.08,.24,.045),"#5fc4cc",{p:[0,.0,.14],r:[-PI/2,0,0],glow:.8,grad:0}]];
/* a pill the size of a walnut, they said. It depends on the walnut */
const PILL=()=>[[sph(1.25,22,16),"#2e2a26",{grad:.5}],[tor(1.26,.09,5,40),BRASS,{r:[PI/2,0,.3],glow:.9}],...Array.from({length:16},(_,i)=>{const y=1-(i+.5)/8,r=Math.sqrt(1-y*y),q=i*2.4;return[sph(.09+.04*(i%3),6,5),"#ffd36a",{p:[cos(q)*r*1.24,y*1.24,sin(q)*r*1.24],glow:1.6}]})];
const BURNP=()=>[[sph(1,22,16),PEARLC,{glow:1.6,grad:.1}],[tor(1.02,.06,5,34),"#ff8a2f",{r:[1.2,0,.4],glow:1.8}],...Array.from({length:9},(_,i)=>{const q=i*.7,r=.55+.35*(i%2);return[cone(.34,1.3+.5*(i%3),6),i%2?"#ff7a22":"#ffb43c",{p:[sin(q)*r,.95+.2*(i%3),cos(q)*r],r:[cos(q)*.35,0,-sin(q)*.35],glow:2,grad:0}]})];

NB.forms.demonhunter={moves:{
 L:mv("First Moon",1,.085,.2,.33,"attack1",{range:2.7,lunge:3.2,move:.75,desc:`A very quick cut for ${num(18)} damage.`,
  start(){sfx("swing",{pitch:1.35,vol:.8})},
  use(h,q,ab){cut(h,q.ang+.15,{len:2.7,arc:1.9,y:1.05,dir:1});dhHit(h,front(h,q,2.1,2.7),18,ab,{knock:1,sfx:"stab"})}}),
 LL:mv("Second Moon",1,.085,.2,.33,"attack2",{range:2.7,lunge:3.2,move:.75,desc:`The other blade, just as quick: ${num(18)} damage.`,
  start(){sfx("swing",{pitch:1.48,vol:.8})},
  use(h,q,ab){cut(h,q.ang-.15,{len:2.7,arc:1.9,y:1.25,dir:-1,school:"rime"});dhHit(h,front(h,q,2.1,2.7),18,ab,{knock:1,sfx:"stab"})}}),
 LLL:mv("Through the Reeds",1,.1,.3,.42,"skim",{range:3,lunge:3.4,gap:.9,desc:`Fly right through the foe, and cut the whole way: ${num(28)} damage.`,
  start(){sfx("dash",{pitch:1.5,vol:.7})},
  use(h,q,ab,c){const d=3.6*SC(h);for(const s of[-1,1])cut(h,q.ang+s*.7,{len:2.4,arc:1.3,y:1+.15*s,dir:-s,school:s>0?"glass":"rime"});const l=row(h,q,Math.max(d,way(h,c,1.7)),2);through(h,q,c,1.7,.13);dhHit(h,l,28,ab,{knock:0,sfx:["stab","swing"]})}}),
 LLLL:mv("And Back Again",2,.16,.42,.6,"skimback",{school:"rime",range:3.2,lunge:5.5,gap:.9,desc:`Fly back through them with both blades crossed: ${num(66)} damage.`,
  start(){sfx("swingHeavy",{pitch:1.45,vol:.8});sfx("gust",{pitch:1.5,vol:.6})},
  use(h,q,ab,c){const x=h.x+q.dx*1.4,z=h.z+q.dz*1.4;for(const s of[-1,1])cut(h,q.ang+s*.5,{len:3.3,arc:1.9,y:1.1+.14*s,dir:-s,heavy:true,school:s>0?"glass":"rime"});tail(h,4);light(x,1.2,z,"glass",20,.2,6);fx("burst",x,1.1,z,{school:"glass",n:12,speed:7,size:.17,up:2});const l=join(row(h,q,Math.max(4.2,way(h,c,2.1)),2.6),isD(h)?front(h,q,6.3,3):[]);through(h,q,c,2.1,.15,.6);dhHit(h,l,66,ab,{knock:4,heavy:true,sfx:["stab","hitHeavy"]})}}),

 H:mv("No More Reins",3,.22,.56,.74,"attack3",{school:"rime",range:3,lunge:7.8,gap:.8,desc:`Rush up to 8 steps and straight through a foe: ${num(102)} damage.`,
  start(h){roar(h);sfx("dash",{pitch:1.1});sfx("swingHeavy",{pitch:1.4,vol:.7});if(h.rush)fx("trail",h,{school:"rime",dur:.3,w:.6})},
  use(h,q,ab,c){const l=row(h,q,Math.max(4.2,way(h,c,2.4)),2.3);if(isD(h)){sfx("bite",{pitch:1.1});cut(h,q.ang,{len:3,arc:1.6,y:1,heavy:true})}else for(const s of[-1,1])cut(h,q.ang+s*.35,{len:3.4,arc:2.2,y:1.05+.1*s,dir:-s,heavy:s>0,school:s>0?"glass":"rime"});light(h.x+q.dx*1.6,1.2,h.z+q.dz*1.6,"rime",24,.2,7);through(h,q,c,2.4,.14);dhHit(h,l,102,ab,{knock:3,heavy:true,sfx:["stab","hitHeavy"]})}}),
 HH:mv("The Horse Remembers",3,.28,.66,.86,"kick",{school:"steel",range:3,lunge:2.6,gap:.9,desc:`Turn around and kick with both feet: ${num(124)} damage. Foes fly far.`,
  start(){sfx("swingHeavy",{pitch:1})},
  use(h,q,ab){const x=h.x+q.dx*1.5,z=h.z+q.dz*1.5;if(isD(h))tail(h,4.4);else{for(const s of[-1,1])fx("ring",x+q.dz*s*.28,z-q.dx*s*.28,1.1,{school:"radiant",dur:.25});fx("beam",h.x+q.dx*.8,1,h.z+q.dz*.8,h.x+q.dx*4*area(h),.9,h.z+q.dz*4*area(h),{school:"steel",w:.55,dur:.16})}fx("burst",x,1,z,{school:"steel",n:16,speed:9,size:.2,up:2});light(x,1.2,z,"radiant",26,.2,7);sfx("clap",{pitch:.8});dhHit(h,isD(h)?C.circle("hero",h.x,h.z,4.2*area(h)):front(h,q,1.9,3.4),124,ab,{knock:17,heavy:true,shake:.16,sfx:["staff","hitHeavy"]})}}),
 HHH:mv("The Gorge Runs Dry",4,.46,1.02,1.22,"heavy3",{school:"rime",range:5,lunge:2.4,gap:1.6,desc:`Pull everybody near you together, then burst: ${num(235)} damage.`,
  start(h,q,ab,c){roar(h);sfx("water",{pitch:.8});paSpot(h,q,c,2.4);const m=solid("dhgorge",GORGE),R=5.2*area(h);let tk=0;paWith(h,.12,()=>give("dhgorge",m),(t,w,dt)=>{const p=paSpot(h,q,c,2.4),k=paOne(t/w);m.position.set(p.x,.12+.2*k,p.z);m.rotation.set(0,-t*13,0);const s=R*(1-.72*k*k)*paEase(paOne(t/.1));m.scale.set(s,1+k*5,s);if((tk-=dt)<=0&&t<w){tk=.05;for(const e of C.circle("hero",p.x,p.z,R))haul(e,p.x,p.z,.9,.2)}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,2.4),r=3.4*area(h)*SC(h);sfx("splash",{pitch:.8,vol:1.2});sfx("slam",{pitch:1});spout(p.x,p.z,.55,1.25);fx("explode",p.x,p.z,r,{school:"rime",dur:.5});splashes(p.x,p.z,r*.6,6);thump(p.x,p.z,"rime",2,38);dhHit(h,C.circle("hero",p.x,p.z,r),235,ab,{knock:4,heavy:true,shake:.24,from:p,sfx:"hitHeavy",each:e=>C.lift(e,1.6,.6)})}}),

 LH:mv("Up the Dragon Pillar",3,.23,.7,.9,"rise",{school:"rime",range:3,lunge:6.4,gap:.9,desc:`A stone pillar shoots up under a foe: ${num(140)} damage, and up he goes.`,
  start(h,q,ab,c){sfx("doors",{pitch:1.7,vol:.6});sfx("leap",{pitch:1.4});paSpot(h,q,c,2.2);const m=solid("dhpillar",PILLAR);paWith(h,.75,()=>give("dhpillar",m),(t,w)=>{const p=c.up?c.hold:paSpot(h,q,c,2.2),o=t-w,k=paOne((o+.05)/.09),e=paOne((o-.5)/.25);m.position.set(p.x,-6.2+5.8*k*(1-e*e),p.z);m.rotation.set(0,t*1.2,.02*sin(t*50)*(1-paOne(o/.2)));m.scale.setScalar(.92)})},
  use(h,q,ab,c){const p=paSpot(h,q,c,2.2),r=1.9*area(h)*SC(h);c.up=true;c.hold={x:p.x,z:p.z};sfx("stamp",{pitch:1.1});cut(h,q.ang,{len:2.9,arc:2,y:1.5,heavy:true});fx("ground",p.x,p.z,1.7,{school:"steel",dur:3});fx("ring",p.x,p.z,r*1.2,{school:"rime",dur:.3});splashes(p.x,p.z,.9,5);light(p.x,1.6,p.z,"rime",26,.25,7);dhHit(h,C.circle("hero",p.x,p.z,r),140,ab,{heavy:true,sfx:["staff","hitHeavy"],each:e=>C.lift(e,3.1,.86)})}}),
 LLH:mv("The Palace Maid's Sword Dance",3,.26,.86,1.05,"whirl",{range:3.8,lunge:3.4,gap:1.5,arc:6.3,desc:`Borrowed blades circle you and cut everybody: ${num(210)} damage.\nThe demon clapped. That was the plan.`,
  start(h){sfx("chain",{pitch:1.6,vol:.6});sfx("gust",{pitch:1.3});const N=8,im=paMany("dhmoons","dhmoon1",MOON1,N);paWith(h,.42,()=>give("dhmoons",im),(t,w)=>{const u=paEase(paOne(t/(w*.8))),o=paOne((t-w)/.42),R=lerp(1,3.6*area(h)*SC(h),u)*(1+.12*o);for(let i=0;i<N;i++){const g=i/N*TAU+t*11;paPut(im,i,h.x+sin(g)*R,1.05+.35*sin(g*2+t*6),h.z+cos(g)*R,.25*sin(g),g+PI/2,.5,(1.05*u*(1-o*o))+.01)}im.instanceMatrix.needsUpdate=true})},
  use(h,q,ab){const r=4.1*area(h)*SC(h);for(const s of[0,PI])fx("slash",h.x,h.z,q.ang+s,{school:s?"rime":"glass",len:r,arc:3.2,y:1,dir:1,heavy:true});tail(h,4.2);fx("ring",h.x,h.z,r,{school:"glass",dur:.32});light(h.x,1.4,h.z,"glass",32,.25,9);sfx("cymbalShut",{pitch:1.3,vol:.6});dhHit(h,C.circle("hero",h.x,h.z,r),210,ab,{knock:4,heavy:true,shake:.2,sfx:["stab","hitHeavy"]})}}),
 LLLH:mv("Wine Above the Rim",4,.42,1.06,1.26,"palm",{school:"radiant",range:9,lunge:0,desc:`Pour wine higher than the cup, then let it fall on them: ${num(320)} damage.\nFoes are slowed. It was good wine.`,
  start(h,q,ab,c){sfx("water",{pitch:1.4});paSpot(h,q,c,7);const u=solid("dhcup",CUP),v=ghost("dhwine",WINE,{opacity:.7,rim:.7,rimColor:0xfff6d8});paWith(h,.3,()=>{give("dhcup",u);give("dhwine",v)},(t,w)=>{const p=paSpot(h,q,c,7),g=paEase(paOne(t/.12)),k=paOne((t-.06)/(w-.1)),o=paOne((t-w)/.16),e=paOne((t-w-.12)/.18),s=1.05*area(h);u.position.set(p.x,-.1-1.8*e,p.z);u.scale.setScalar(s*g+.01);u.rotation.set(0,t*.8,.03*sin(t*30)*k);v.position.set(p.x+.05*sin(t*24),.75*s,p.z);const f=o>=1?.001:1+o*.45;v.scale.set(s*(1+.03*sin(t*26))*f*.94,Math.max(.01,s*.95*k*(1-o*.97)),s*f*.94)})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=2.8*area(h)*SC(h);sfx("splash",{pitch:.9,vol:1.2});sfx("glassBreak",{pitch:.8,vol:.7});spit(h,q.ang,q.dist||4);fx("explode",p.x,p.z,r,{school:"radiant",dur:.45});splashes(p.x,p.z,r*.7,7);light(p.x,1.6,p.z,"radiant",46,.3,10);fx("ground",p.x,p.z,r*.9,{school:"rime",dur:3});dhHit(h,C.circle("hero",p.x,p.z,r),320,ab,{knock:3,heavy:true,shake:.26,from:p,sfx:"hitHeavy",each:e=>C.status(e,"chill",{stacks:2,src:h})})}}),

 HL:mv("Slip the Bridle",2,.13,.36,.52,"throw",{range:6.5,lunge:0,desc:`Hop back and throw a blade: ${num(38)} on the way out, ${num(28)} on the way home.`,
  start(){sfx("swing",{pitch:1.2})},
  use(h,q,ab,c){const p=paSpot(h,q,c,6),L=Math.max(3.4,Math.min(8,hyp(p.x-h.x,p.z-h.z)+1.4))*Math.max(1,area(h)*.9),x0=h.x,z0=h.z,a0=q.ang,dx=q.dx,dz=q.dz,m=solid("dhmoon1",MOON1),met=[[],[]];K.away(h,true);sfx("bow",{pitch:1.5,vol:.7});
    prop({dur:.5,drop(){give("dhmoon1",m);K.away(h,false)},update(dt,o){const k=o.t/.48,back=k>.5?1:0,u=back?1-Math.pow((k-.5)*2,1.6):1-Math.pow(1-k*2,2),d=Math.max(0,u),x=lerp(back?h.x:x0,x0+dx*(.8+L),d),z=lerp(back?h.z:z0,z0+dz*(.8+L),d);if(k>=1){sfx("stab",{pitch:1.6,vol:.4});return false}
      m.position.set(x,1.1,z);m.rotation.set(0,a0+o.t*34,.12);m.scale.setScalar(1.35*SC(h));if((o.n=(o.n||0)+1)%3===0)fx("slash",x-dx*.6,z-dz*.6,a0+o.t*20,{school:back?"rime":"glass",len:1.5,arc:1.6,y:1.1});
      const l=C.circle("hero",x,z,1.25*area(h)*SC(h)).filter(e=>!met[back].includes(e));if(l.length){met[back].push(...l);dhHit(h,l,back?28:38,ab,{kind:back?"second":undefined,knock:back?0:1,sfx:"stab",stop:.02})}}});
    travel(h,h.x-dx*1.9,h.z-dz*1.9,.18,{hop:.7,done(){h.lock=.12}})}}),
 HHL:mv("The Iron Candlestick",2,.2,.52,.7,"heavy1",{school:"ember",range:3.4,lunge:3,gap:1.6,desc:`He once fought a demon with the furniture. ${num(112)} damage, and foes burn.`,
  start(h){sfx("swingHeavy",{pitch:.95});const m=solid("dhcandle",CANDLE);paWith(h,.22,()=>give("dhcandle",m),(t,w)=>{const k=paOne((t-w*.5)/(w*.5)),o=paOne((t-w-.1)/.12),g=paEase(paOne(t/(w*.4))),s=sin(h.face),e=cos(h.face);m.position.set(h.x+s*.5,1.15-.5*k*k,h.z+e*.5);m.rotation.set(lerp(-1.1,1.42,k*k),h.face,0);m.scale.setScalar(Math.max(.01,1.02*SC(h)*g*(1-o)))})},
  use(h,q,ab){const x=h.x+q.dx*2.7,z=h.z+q.dz*2.7,r=2.3*area(h)*SC(h);sfx("staff",{pitch:.6});sfx("fire",{pitch:1.2,vol:.7});fx("explode",x,z,r,{school:"ember",dur:.4});thump(x,z,"ember",1.4,28);dhHit(h,join(C.circle("hero",x,z,r),front(h,q,1.2,2.6)),112,ab,{knock:4,heavy:true,shake:.16,sfx:"hitHeavy",each:e=>C.status(e,"burn",{stacks:1,src:h})})}})
},fuse:{
 "2L":mv("Down the Waterfall",4,.21,.54,.74,"flip",{school:"rime",range:3,lunge:7,gap:.7,desc:`Fall on a foe with all the water you came with: ${num(240)} damage.`,
  start(h,q,ab,c){roar(h);sfx("water",{pitch:1.2});paSpot(h,q,c,3);const m=ghost("dhspout",SPOUT,{opacity:.85,rim:.5,rimColor:0xe6fbff});paWith(h,.24,()=>give("dhspout",m),(t,w)=>{const p=paSpot(h,q,c,3),k=paOne((t-w*.35)/(w*.65)),o=paOne((t-w)/.24);m.position.set(p.x,lerp(8,-.1,k*k),p.z);m.rotation.set(0,t*15,0);m.scale.set(.8+o*1.4,1.5*(1-o*.96)+.02,.8+o*1.4)})},
  use(h,q,ab,c){const p=paSpot(h,q,c,3),r=2.8*area(h)*SC(h);sfx("splash");sfx("slam",{pitch:1.2,vol:.7});fx("explode",p.x,p.z,r,{school:"rime",dur:.42});cut(h,q.ang,{len:3.2,arc:2.2,y:1.2,heavy:true});splashes(p.x,p.z,r*.6,5);light(p.x,1.4,p.z,"rime",36,.25,8);dhHit(h,C.circle("hero",p.x,p.z,r),240*c.power,ab,{knock:4,heavy:true,from:p,sfx:"hitHeavy"})}}),
 "2H":mv("He Ate the First Horse",4,.46,1.06,1.26,"burstout",{school:"rime",range:8.5,lunge:0,desc:`A pool opens under them, and jaws come out of it: ${num(430)} damage.\nThe monk's first horse went like that.`,
  start(h,q,ab,c){roar(h);sfx("water",{pitch:.6});sfx("growl",{pitch:.7});paSpot(h,q,c,7);const s1=solid("dhskull",()=>pale(skull(),.5)),j1=solid("dhjaw",()=>pale(jaw(),.4)),a0=q.ang;let tk=0;fx("ground",c.p.x,c.p.z,2.6,{school:"rime",dur:2.4});
    paWith(h,.42,()=>{give("dhskull",s1);give("dhjaw",j1)},(t,w,dt)=>{const p=paSpot(h,q,c,7),u=paOne((t-w*.42)/(w*.5)),b=paOne((t-w+.07)/.09),o=paOne((t-w-.16)/.26),S=4.6*area(h),op=lerp(1.05,.12,b*b),y=lerp(-3.4,-.5,u*u*(3-2*u))+1.1*sin(paOne((t-w)/.16)*PI)-3.4*o*o,sx=sin(a0),sz=cos(a0);
      for(const[m,q2]of[[s1,1],[j1,-1]]){m.position.set(p.x-sx*q2*op*.55,y,p.z-sz*q2*op*.55);m.rotation.set(-PI/2-(q2>0?op*.62:-op*.5),a0+PI,0);m.scale.setScalar(S)}if((tk-=dt)<=0){tk=.06;const r=2*NB.rand(.5,1),g=NB.rand(TAU);fx("burst",p.x+sin(g)*r,.2,p.z+cos(g)*r,{school:"rime",n:4,speed:3,size:.16,up:5})}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=2.9*area(h)*SC(h);sfx("bite",{pitch:.6,vol:1.5});sfx("splash",{pitch:.7});fx("explode",p.x,p.z,r,{school:"rime",dur:.5});splashes(p.x,p.z,r*.7,8,1.2);fx("ring",p.x,p.z,r*1.4,{school:"rime",dur:.35});light(p.x,2,p.z,"rime",60,.35,12);for(const e of C.circle("hero",p.x,p.z,r+1))haul(e,p.x,p.z,.3,.6);dhHit(h,C.circle("hero",p.x,p.z,r),430*c.power,ab,{heavy:true,shake:.32,from:p,sfx:"hitHeavy"})}}),
 "3L":mv("What the Light Found",4,.18,.56,.76,"release",{school:"radiant",range:9,lunge:0,desc:`The light he left in the air bursts in a row: ${num(235)} damage.`,
  start(h,q){sfx("moon",{pitch:1.4});const p=mouth(h,hv);for(let i=0;i<5;i++){const d=1.6+i*1.75;fx("burst",h.x+q.dx*d,1,h.z+q.dz*d,{school:"radiant",n:3,speed:1,size:.2,up:1})}fx("beam",p.x,p.y,p.z,h.x+q.dx*9,.8,h.z+q.dz*9,{school:"radiant",w:.16,dur:.2})},
  use(h,q,ab,c){const x=h.x,z=h.z,k=area(h);spit(h,q.ang,8);for(let i=0;i<5;i++)C.after(i*.035,()=>{const d=(1.6+i*1.75)*k;fx("explode",x+q.dx*d,z+q.dz*d,1.7*k,{school:i%2?"glass":"radiant",dur:.35});sfx("glassShot",{pitch:1.1+i*.12,vol:.6})});light(x+q.dx*5,1.6,z+q.dz*5,"radiant",50,.3,12);dhHit(h,row(h,q,9.4,2.9),235*c.power,ab,{knock:3,heavy:true,sfx:["glassBreak","hitHeavy"]})}}),
 "3H":mv("The Pearl He Burned",4,.46,1.06,1.26,"slam",{school:"ember",range:9,lunge:0,desc:`His father's pearl falls from the sky, still on fire: ${num(410)} damage.\nFoes burn. He would do it again.`,
  start(h,q,ab,c){roar(h);sfx("ignite",{pitch:.8});paSpot(h,q,c,7);const m=solid("dhburnp",BURNP);let tk=0;fx("ring",c.p.x,c.p.z,3.2*area(h),{school:"ember",dur:.65});paWith(h,.08,()=>give("dhburnp",m),(t,w,dt)=>{const p=paSpot(h,q,c,7),k=paOne((t-.06)/(w-.06)),s=1.15*area(h);m.position.set(p.x-q.dx*3.2*(1-k*k),lerp(10,.7,k*k),p.z-q.dz*3.2*(1-k*k));m.rotation.set(.45,h.face,.1*sin(t*30));m.scale.setScalar(s*paEase(paOne(t/.12))*(t>w?1-paOne((t-w)/.08):1)+.01);if((tk-=dt)<=0){tk=.04;fx("burst",m.position.x,m.position.y+1,m.position.z,{school:"ember",n:4,speed:2.5,size:.24,up:3})}})},
  use(h,q,ab,c){const p=paSpot(h,q,c,7),r=3.3*area(h)*SC(h);sfx("fire",{pitch:.7,vol:1.2});sfx("slam",{pitch:.9});fx("explode",p.x,p.z,r,{school:"ember",dur:.6});fx("explode",p.x,p.z,r*.55,{school:"radiant",dur:.4});thump(p.x,p.z,"ember",2.4,60);dhHit(h,C.circle("hero",p.x,p.z,r),410*c.power,ab,{knock:8,heavy:true,shake:.34,from:p,sfx:"hitHeavy",each:e=>C.status(e,"burn",{stacks:3,src:h})});dropPearl(h,p.x,p.z)}}),
 "4L":mv("Loose Scales",4,.16,.52,.72,"spin",{range:4.4,lunge:3,arc:6.3,desc:`Shake off your old scales. They fly everywhere: ${num(225)} damage.`,
  start(){sfx("glassShot",{pitch:1.3})},
  use(h,q,ab,c){const N=26,im=paMany("dhscales","dhscale1",SCALE1,N),x=h.x,z=h.z,R=5*area(h)*SC(h);sfx("glassBreak",{pitch:1.2});sfx("gust",{pitch:1.5});prop({dur:.42,drop(){give("dhscales",im)},update(dt,o){const k=o.t/.42,u=1-Math.pow(1-k,2.2);for(let i=0;i<N;i++){const g=i*2.4+.2*k,r=.6+R*(.72+.28*(i%4)/3)*u;paPut(im,i,x+sin(g)*r,1.1+.35*(i%3)-.7*k*k+.3*sin(k*PI),z+cos(g)*r,0,g,o.t*22+i,1.25*(1-Math.pow(k,4))+.01)}im.instanceMatrix.needsUpdate=true}});fx("ring",x,z,R,{school:"glass",dur:.34});tail(h,4.4);fx("explode",x,z,R*.5,{school:"glass",dur:.32});light(x,1.4,z,"glass",36,.25,9);dhHit(h,C.circle("hero",x,z,R*.95),225*c.power,ab,{knock:5,heavy:true,sfx:["stab","hitHeavy"]})}}),
 "4H":mv("Eight Hooves",4,.44,1.04,1.24,"draw",{school:"radiant",range:8.5,lunge:0,desc:`The horse he was and the horse he ate run them over: ${num(425)} damage.`,
  start(h,q){sfx("bullCharge",{pitch:1.5,vol:.8});const ms=[-1,1].map(()=>solid("dhhorse",HORSE)),k=area(h),L=11*k,x0=h.x-q.dx*4.5,z0=h.z-q.dz*4.5,ax=q.dx,az=q.dz,a0=q.ang;let tk=0;paWith(h,.42,()=>ms.forEach(m=>give("dhhorse",m)),(t,w,dt)=>{ms.forEach((m,i)=>{const s=i?1:-1,u=paOne((t-.05-i*.03)/(w+.2)),d=u*(L+5.5),o=paOne((u-.86)/.14),b=Math.abs(sin(t*15+i*1.4));m.position.set(x0+ax*d+az*s*1.15,.08+.55*b,z0+az*d-ax*s*1.15);m.rotation.set(.16*cos(t*15+i*1.4),a0,0);m.scale.setScalar(Math.max(.01,1.35*k*paEase(paOne(t/.1))*(1-o)))});if((tk-=dt)<=0){tk=.05;const m=ms[NB.irand(0,1)];fx("burst",m.position.x,.3,m.position.z,{school:"radiant",n:4,speed:3,size:.18,up:3})}})},
  use(h,q,ab,c){const k=area(h),x=h.x,z=h.z;for(let i=0;i<4;i++)C.after(i*.03,()=>fx("ground",x+q.dx*(1.5+i*2.2),z+q.dz*(1.5+i*2.2),1.3,{school:"steel",dur:2.5}));sfx("clap",{pitch:.7});spit(h,q.ang,8);const l=C.line("hero",x-q.dx,z-q.dz,q.ang,11*k,4*k*SC(h));for(const e of l)fx("burst",e.x,1.1,e.z,{school:"radiant",n:12,speed:8,size:.2,up:3});light(x+q.dx*4,1.6,z+q.dz*4,"radiant",50,.35,12);dhHit(h,l,425*c.power,ab,{knock:12,heavy:true,shake:.32,sfx:["staff","hitHeavy"]})}})
},arts:{
 LH3L:mv("Medicine for a King",5,.62,1.12,1.32,"up_",{school:"radiant",range:9,lunge:0,desc:`One black pill, very large. ${num(800)} damage to them, ${num(40)} health for you.\nThe king was cured. Nobody told him what was in it.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.1);sfx("sutra",{pitch:1.3,vol:.6});paSpot(h,q,c,8);const m=solid("dhpill",PILL);fx("ring",c.p.x,c.p.z,4*area(h),{school:"radiant",dur:.8});paWith(h,.5,()=>give("dhpill",m),(t,w)=>{const p=paSpot(h,q,c,8),k=paOne((t-w*.2)/(w*.8)),o=t-w,e=paOne((o-.3)/.2),S=1.35*area(h)*(1-e)+.01,sq=o>0&&o<.09?1-.35*sin(o/.09*PI):1;m.position.set(p.x,o<0?lerp(13,1.5,k*k):1.5+1.1*sin(Math.min(1,o/.3)*PI),p.z);m.rotation.set(t*7,t*3,0);m.scale.set(S*(2-sq),S*sq,S*(2-sq))})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=4.1*area(h);sfx("slam",{pitch:.6,vol:1.3});sfx("gong",{pitch:.8});fx("explode",p.x,p.z,r,{school:"radiant",dur:.6});fx("column",p.x,p.z,{school:"radiant",dur:.6,r:1.3});thump(p.x,p.z,"radiant",3.4,80);splashes(p.x,p.z,2.4,8);dhHit(h,C.circle("hero",p.x,p.z,r),800,ab,{knock:10,heavy:true,shake:.45,from:p,sfx:"hitHeavy"});C.heal(h,h,40,{ability:ab});fx("heal",h);for(let i=0;i<2;i++)dropPearl(h,p.x,p.z,1.4)}}),
 HL4H:mv("The West Sea Comes Along",5,.7,1.18,1.4,"heavy2",{school:"rime",range:10,lunge:0,desc:`His father sends the whole sea, late as always: ${num(900)} damage.`,
  start(h,q){h.inv=Math.max(h.inv,h.formHit+.12);sfx("wave",{pitch:.7,vol:1.3});sfx("water",{pitch:.6});const k=area(h),a0=q.ang,x0=h.x-q.dx*5,z0=h.z-q.dz*5,dx=q.dx,dz=q.dz,ws=[0,1,2].map(()=>ghost("dhswell",K.SWELL,{opacity:.72,rim:.6,rimColor:0xdffaff},K.bendSwell));let tk=0;paWith(h,.6,()=>ws.forEach(w=>give("dhswell",w)),(t,w,dt)=>{const u=t/(w+.55),up=paEase(paOne(t/.3))*(1-Math.pow(paOne((u-.82)/.18),2));ws.forEach((m,i)=>{const d=-1.6*i+17*Math.pow(paOne(u*1.06),1.35);m.position.set(x0+dx*d,-.3-2.6*(1-up),z0+dz*d);m.rotation.set(0,a0,0);m.scale.set((1.15-.12*i)*k,(1.75-.38*i)*Math.max(.02,up),1.25)});if((tk-=dt)<=0){tk=.05;const m=ws[0],e=NB.rand(-5,5);fx("burst",m.position.x+dz*e+dx,2.6*up,m.position.z-dx*e+dz,{school:"rime",n:5,speed:4,size:.24,up:3})}})},
  use(h,q,ab){const k=area(h),l=C.line("hero",h.x-q.dx,h.z-q.dz,q.ang,11.5*k,9*k);sfx("splash",{pitch:.6,vol:1.4});sfx("slam",{pitch:.7});for(const e of l)fx("explode",e.x,e.z,1.6,{school:"rime",dur:.4});fx("ground",h.x+q.dx*5,h.z+q.dz*5,5,{school:"rime",dur:4});light(h.x+q.dx*5,2.2,h.z+q.dz*5,"rime",85,.5,16);dhHit(h,l,900,ab,{knock:20,heavy:true,shake:.5,from:{x:h.x-q.dx*4,z:h.z-q.dz*4},sfx:"hitHeavy",each:e=>C.status(e,"chill",{stacks:2,src:h})})}}),
 LLH3H:mv("All of Him at Once",5,.8,1.24,1.44,"victory_",{school:"rime",range:9,lunge:0,desc:`His whole length, out of the water and down again: ${num(1000)} damage.`,
  start(h,q,ab,c){h.inv=Math.max(h.inv,h.formHit+.1);sfx("bossRoar",{pitch:1.3,vol:.8});sfx("wave",{pitch:.8});paSpot(h,q,c,8);const g=great(),a0=q.ang+PI*.75,R=5.2*area(h);fx("ring",c.p.x,c.p.z,4.4*area(h),{school:"rime",dur:1});
    paWith(h,.55,()=>giveGreat(g),(t,w,dt)=>{const p=paSpot(h,q,c,8);greatPath(g,p.x,p.z,a0,R,Math.pow(paOne(t/w),1.15)+Math.max(0,t-w)*1.5,dt)})},
  use(h,q,ab,c){const p=paSpot(h,q,c,8),r=4.5*area(h);sfx("bite",{pitch:.5,vol:1.4});sfx("splash",{pitch:.6,vol:1.4});sfx("slam",{pitch:.6});fx("explode",p.x,p.z,r,{school:"rime",dur:.7});fx("explode",p.x,p.z,r*.5,{school:"glass",dur:.45});spout(p.x,p.z,.7,1.6);thump(p.x,p.z,"rime",3.4,90);splashes(p.x,p.z,r*.7,9,1.3);dhHit(h,C.circle("hero",p.x,p.z,r),1000,ab,{knock:12,heavy:true,shake:.5,from:p,sfx:"hitHeavy",each:e=>C.lift(e,1.8,.6)})}})
}};
/* poses the arts borrow */
for(const D of[DEF.demonhunter,DEF[DRAGON]]){D.moves.up_={glow:1,legs:1,at:.52,sd:.12,k:[[.2,"O",{...D.pose.up,lift:.2,p:[0,0,0],fR:[-.1,.1,-.2,1.2,0],fL:[.1,.2,0,1,0]}],[.44,"s",{lift:.34}],[.52,"I",{...D.pose.down,lift:0,p:[0,-.24,.1],...STEP_L}],[.7,"l",{}],[1,"s",{c:[.1,0,0],p:[0,-.1,.05]}]]};
  D.moves.victory_={glow:1,legs:1,at:.58,sd:.12,k:[[.12,"O",{...D.pose.down,p:[0,-.3,0],sq:-.12}],[.3,"O",{...D.pose.win,lift:.4,sq:.1,p:[0,0,0],fR:[-.1,.2,-.2,1.2,0],fL:[.1,.3,0,1,0]}],[.5,"s",{lift:.5}],[.58,"I",{...D.pose.fwd,lift:.1,sq:-.06,p:[0,-.14,.12],...STEP_L}],[.75,"l",{}],[1,"s",{c:[.08,0,0],p:[0,-.1,.05],lift:0,sq:0}]]}}

/* ---- the great dragon of water: the same body, four times as long, made once ---- */
const GN=16,greats=[];
function great(){let g=greats.pop();if(!g){const rad=[.62,.74,.82,.84];while(rad.length<GN)rad.push(lerp(.82,.12,Math.pow((rad.length-3)/(GN-4),1.2)));const e=eel(GN,rad,{rings:52,finH:.55,glow:.6}),m=new T.Mesh(e.g,mat());m.frustumCulled=false;m.castShadow=true;NB.outline(m,.026);for(const c of m.children)c.frustumCulled=false;g={e,m}}
  g.s=solid("dhskull",()=>pale(skull(),.5));g.j=solid("dhjaw",()=>pale(jaw(),.4));g.tk=0;NB.scene.add(g.m);return g}
function giveGreat(g){NB.scene.remove(g.m);give("dhskull",g.s);give("dhjaw",g.j);greats.push(g)}
const gp=[0,0,0];
/* s 0..1: out of the ground, round and up, down into the middle; beyond 1 he goes on into the earth */
function road(s,x,z,a0,R){const u=Math.max(0,s),q=a0+u*TAU*1.15,r=s>1?.05:R*(1-Math.pow(paOne((u-.42)/.58),1.6)*.98);gp[0]=x+sin(q)*r;gp[2]=z+cos(q)*r;gp[1]=s<0?s*16:s>1?-.2-(s-1)*20:7.4*sin(Math.min(1,u*.98+.02)*PI)*(.35+.65*paOne(u*2.2))+.1;return gp}
function greatPath(g,x,z,a0,R,s,dt){
  const P=g.e.pts;for(let i=0;i<GN;i++){const p=road(s-.012-i*.042,x,z,a0,R);P[i*3]=p[0];P[i*3+1]=p[1];P[i*3+2]=p[2]}
  const n=road(s+.03,x,z,a0,R),nx=n[0],ny=n[1],nz=n[2],o=road(s,x,z,a0,R);v1.set(nx-o[0],ny-o[1],nz-o[2]).normalize();const yaw=Math.atan2(v1.x,v1.z),pit=-Math.asin(clamp(v1.y,-1,1)),on=s<1.06;
  g.e.set(cos(yaw),0,-sin(yaw));for(const m of[g.s,g.j]){m.visible=on;m.position.set(o[0],o[1]-.25,o[2]);m.rotation.set(pit,yaw,0);m.scale.setScalar(3)}g.j.rotation.x+=.55;
  if((g.tk-=dt)<=0&&o[1]>0){g.tk=.05;fx("burst",o[0],o[1],o[2],{school:"rime",n:6,speed:3,size:.26,up:1})}
}

/* ================= 5. two small signs, his portrait, and words for the road ================= */
{const{GL,PT,P2,line,light:glim,circ,mir,rot,face,strands,ringP}=NB.kit.ui;
/* a pearl with three flames on it */
GL.pearl=(p,g,S)=>{glim(g,64,70,62,S.c,.6);
  for(const[d,s]of[[-34,.8],[34,.8],[0,1.12]])p(rot(P2("M50 50C44 32 54 20 62 "+(26-20*s)+"C62 18 78 26 80 40C82 50 74 58 64 60Z"),d,64,78),["#e2fff4","#4fbfae","#175a58"],{n:6,ink:2.6});
  p(circ(64,80,34,34),["#ffffff","#e4e2ec","#8a90ac"],{n:20,b:[34,46,96,116]});g.fillStyle="rgba(255,255,255,.95)";g.fill(circ(52,68,9,6.5));line(g,"M44 98C54 110 76 110 88 94",3.4,"#7fd6d6",.75)};
/* a young dragon from the side */
GL.dragon=(p,g,S)=>{glim(g,60,62,62,S.c,.55);
  for(const[d,w]of[["M82 34C90 20 104 14 118 14M96 21C98 12 104 4 112 0",7],["M70 30C74 14 84 4 98 -2M78 14C74 8 74 0 78 -6",7]]){line(g,d,w+4,"#10201e",1);line(g,d,w,"#58ab95",1);line(g,d,w*.4,"#e6fff2",.9)}
  p(P2("M84 30C104 30 124 40 126 52C120 50 116 52 114 56C124 64 128 78 124 88C118 82 112 82 108 86C114 98 112 112 102 122C100 112 94 108 88 110L70 88L74 40Z"),["#ffffff","#a9c6d8","#4a6a86"],{n:18});
  p(P2("M4 66C6 54 20 52 32 52C40 36 56 26 74 28C96 30 106 48 104 66C102 86 92 98 80 112C80 100 76 92 68 86C54 92 34 94 18 88C26 86 34 82 40 77C26 80 8 78 4 66Z"),["#ffffff","#dfe9ee","#7f9aae"],{n:26,b:[6,28,104,112]});
  line(g,"M12 73C28 76 44 74 58 68",3,"#24323e",.95);for(const x of[24,34,44])line(g,"M"+x+" 74l2 7l4 -7",2,"#ffffff",1);
  p(P2("M54 56C58 46 70 44 78 50C72 58 62 60 54 56Z"),["#e8fff4","#4fd2b4","#126a5c"],{n:0,ink:2.2,glow:"#9ff4e0",gb:12});line(g,"M66 48L65 57",3,"#0c1a1c",1);line(g,"M50 47Q62 36 80 42",4,"#5f7e94",1);line(g,"M13 62q4 -4 8 -1",3,"#24323e",.9);
  line(g,"M14 58C2 48 0 34 10 24C14 20 20 22 20 27",4.6,"#1c2a34",1);line(g,"M14 58C2 48 0 34 10 24C14 20 20 22 20 27",2.4,"#ffffff",1)};

/* the third prince: jade antlers, a mane that never lies flat, the coat of scales, and the bridle ring he keeps */
PT.demonhunter={sc:"rime",c:"#9fdfe0",f(p,g,r){
  const H=["#ffffff","#dde7ef","#8199ae"],SC_=["#ffffff","#cddce6","#64819a"],JD=["#ecfff6","#8fd0ba","#2f6f62"];
  glim(g,64,44,66,"#bff4ec",.55);
  /* the horn he shed, sharpened */
  p(P2("M106 128C124 108 130 74 114 42C132 60 142 98 126 128Z"),["#fffdf0","#dccfae","#7f6d4e"],{n:7,ink:2.8});line(g,"M116 48C130 76 126 106 114 126",1.6,"#fffef4",.9);
  p(P2("M22 128C4 108 -2 74 14 42C-4 60 -14 98 2 128Z"),["#fffdf0","#dccfae","#7f6d4e"],{n:7,ink:2.8});
  /* the mane behind him, one gust to the left */
  p(P2("M38 38C18 36 0 46 -8 62C4 58 12 60 16 66C4 74 -4 88 -4 102C6 94 14 94 18 100C14 110 14 120 18 128L110 128C116 116 118 104 114 92C120 92 124 96 128 102C130 84 120 70 110 64C112 48 102 36 90 36C80 12 48 12 38 38Z"),H,{n:36,b:[4,16,120,126]});
  /* antlers */
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q),all=["M50 26C45 17 35 16 26 13C17 10 10 6 7 -2","M36 15C30 21 21 24 12 23","M25 12C24 6 26 1 31 -3"];
    for(const[i,q]of all.entries())line(g,m(q),i?8.4:11,"#0e2420",1);for(const[i,q]of all.entries())line(g,m(q),i?5:7.4,"#7cc4ac",1);for(const[i,q]of all.entries())line(g,m(q),i?1.7:2.6,"#f2fff8",.95)}
  /* coat of scales over a jade collar */
  p(P2("M0 128C4 104 26 95 45 88L83 88C102 95 124 104 128 128Z"),SC_,{n:20});
  for(let j=0;j<4;j++)for(let i=0;i<7;i++)for(const s of[-1,1]){const x=64+s*(24+i*9+(j&1)*4.5),y=100+j*8+i*1.6;if(x>4&&x<124&&y<128)line(g,"M"+(x-4.4)+" "+y+"Q"+x+" "+(y+7)+" "+(x+4.4)+" "+y,1.6,j&1?"#7fa3b8":"#5b7f97",.75)}
  p(P2("M44 86L64 112L84 86L95 93L70 128L58 128L33 93Z"),JD,{n:9,ink:2.6});p(P2("M52 96L64 111L76 96L72 128L56 128Z"),["#f6f8fa","#b9c6d2","#5a7086"],{n:5,ink:2});
  /* bridle strap, torn, and its ring */
  const st="M39 90C48 104 80 104 90 89";line(g,st,9.4,"#1e0f0a",1);line(g,st,6.4,"#8a4a34",1);line(g,st,1.7,"#e0a07a",.8);for(const x of[48,56,72,80])p(circ(x,x<52||x>76?97.4:100,1.7),"gold",{n:0,ink:1});
  p(P2("M86 92L96 96L101 116L96 113L94 121L89 110Z"),["#b0694c","#7a3a2a","#34140e"],{n:3,ink:2});p(ringP(64,108,8.4,4.8),"gold",{rule:"evenodd",n:0,ink:2.2});
  face(g,r,p,{skin:"silk",head:"M43 44C42 28 52 20 64 20C76 20 86 28 85 44C85 58 80 70 72 81C67 88 61 88 56 81C48 70 43 58 43 44Z",eye:"#1f9c8c",brow:[2.4,-3.6],bc:"#8ba0b2",bw:3,mouth:.9,lid:.26,blush:.2,noEars:true});
  /* long ears, and scales where the light catches his cheek */
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M44 48C36 46 28 40 22 38C26 50 34 60 45 60Z"),["#ffffff","#e2d3d8","#8a7c90"],{n:3,ink:2.4});for(const[x,y]of[[46.5,60],[50,64],[47.5,66.5]])line(g,m("M"+(x-2.2)+" "+y+"q2.2 3.6 4.4 0"),1.3,"#6fb4b8",.85)}
  /* the forelock, parted, one lock over the brow */
  p(P2("M39 54C32 28 44 10 65 10C84 10 97 28 90 55C89 42 84 32 72 24C70 32 64 40 55 43C57 37 57 32 55 28C46 34 41 42 39 54Z"),H,{n:15,ink:2.6});
  for(const s of[0,1]){const m=q=>s?mir(q):P2(q);p(m("M43 40C35 52 41 66 34 80C29 92 30 104 36 118C38 104 46 96 45 82C44 68 40 58 46 46Z"),H,{n:5,ink:2.4})}line(g,"M38 100C38 88 42 78 41 66M90 100C90 88 86 78 87 66",1.5,"#8199ae",.7);
  p(P2("M64 26C68 29 68 34 64 38C60 34 60 29 64 26Z"),["#ffffff","#a8f0e0","#2f9a8c"],{n:0,ink:1.8,glow:"#bff8ea",gb:12})}}}

{const R=NB.kit.run,{O,ready,readyOn,blast,abId,direct,slotOf,foe,skillOf,LESSONS,DISHES,HERO,WEAPON}=R,ME="demonhunter",add=(m,k,v)=>{m[k]=(m[k]||0)+v};
HERO[ME]="Little White Dragon";WEAPON[ME]=["twinblade",["Shed Horn Blades","Third Prince's Crescents"]];if(R.NATURAL)R.NATURAL[ME]=["chill"];
O(ME,"secondstring","The Second String","pearl","glass",{a:[.35,.15]},"Your hits knock out {a%} more pearls.",{mods(m,v){add(m,"dhLuck",v.a)}});
O(ME,"saltwater","Salt Water, for Everything","drop","rime",{a:[2,1],b:[20,8]},"Pearls heal {a#} more.\nEach pearl you take splashes foes close by for {b#} damage.",{mods(m,v){add(m,"dhHeal",v.a)},dh:{pearl(e,v,b){if(ready(b,.15))blast(b,e.h.x,e.h.z,2.8,v.b,"rime",{ring:true})}}});
O(ME,"theoneheburned","The One He Burned","flame","ember",{a:[130,50]},"Every sixth pearl burns.\nIt hits all foes around you for {a#} damage.",{dh:{pearl(e,v,b){b.n=(b.n||0)+1;if(b.n%6)return;blast(b,e.h.x,e.h.z,4.4,v.a,"ember",{knock:6});sfx("fire",{pitch:1.2})}}});
O(ME,"lampstayslit","The Lamp Stays Lit","eye","radiant",{a:[.3,.12]},skillOf(ME,"dh_eyes")+" leaves light on your blades.\nFor 4 seconds, light attacks deal {a%} more damage.",{on:{damage(e,v,b){if(abId(e)==="dh_eyes")b.lit=NB.time+4},preDamage(e,v,b){if(b.lit>NB.time&&direct(e)&&slotOf(e)===0&&abId(e)!=="dh_rush")e.amount*=1+v.a}}});
O(ME,"dizzyonpurpose","Dizzy on Purpose","moon","glass",{a:[.25,.1],b:[5,2]},skillOf(ME,"dh_dance")+" deals {a%} more damage.\nEach foe hit by the last turn gives {b} Fury.",{on:{preDamage(e,v){if(e.src===NB.hero&&abId(e)==="dh_dance")e.amount*=1+v.a}},dh:{dance(e,v){if(e.n)C.gain(Math.min(40,e.n*v.b))}}});
O(ME,"undertow","Undertow","spiral","rime",{a:[45,18]},"Where you dive back in, the water keeps turning.\nIt deals {a#} damage three times and pulls foes to the middle.",{dh:{dive(e,v,b){for(let i=1;i<4;i++)C.after(i*.45,()=>{if(!e.h.alive)return;blast(b,e.x,e.z,3.4,v.a,"rime",{ring:true,on(t){haul(t,e.x,e.z,1.6,.2)}});fx("slash",e.x,e.z,i*2.1,{school:"rime",len:3.2,arc:5,y:.35,dir:1})})}}});
O(ME,"nostablefits","No Stable Ever Fitted","dragon","rime",{a:[2.5,1]},"You stay a dragon for {a} seconds longer.\nPearls come to you from twice as far.",{mods(m,v){add(m,"dhLong",v.a);m.dhFar=1}});
O(ME,"oldhabit","Old Habit","foot","gale",{a:[.4,.2],b:[4,1.5]},"Rush deals {a%} more damage.\nEach foe you cut on the way gives {b} Fury.",{on:{preDamage(e,v){if(e.src===NB.hero&&abId(e)==="dh_rush")e.amount*=1+v.a},damage(e,v){if(e.src===NB.hero&&abId(e)==="dh_rush"&&foe(e.tgt))C.gain(v.b)}}});
LESSONS.push({id:"demonhunter1",kind:"abl",cls:ME,name:"What the Tide Leaves",glyph:"wave",school:"rime",max:2,v:{a:[.3,.2]},desc:v=>skillOf(ME,"dh_wave")+" deals "+Math.round(v.a*100)+"% more damage and knocks a pearl out of every foe it hits.",
  on:{preDamage(e,v){if(e.src===NB.hero&&abId(e)==="dh_wave")e.amount*=1+v.a},damage(e,v,b){if(e.src===NB.hero&&abId(e)==="dh_wave"&&foe(e.tgt)&&readyOn(b,e.tgt,.4))dropPearl(NB.hero,e.tgt.x,e.tgt.z)}}});
const hay={id:"goodhay",name:"The Good Hay, in a Bowl",glyph:"bowl",school:"verdant",cls:ME,needs:{mushroom:1,ginger:1},heal:.4,fights:5,rarity:2,v:{a:2,b:.4},desc:"pearls heal {a#} more, and your hits knock out {b%} more of them.",say:"He puts it next to the soup, and looks the other way while you eat it.",mods(m,v){add(m,"dhHeal",v.a);add(m,"dhLuck",v.b)}};
DISHES.push(hay);NB.defStatus("dish_goodhay",{name:hay.name,glyph:hay.glyph,school:hay.school,harmful:false,dur:9999,maxStacks:9,dish:true,desc:`Pearls heal ${num(2)} more, and your hits knock out 40% more of them.`});

const{REGION,MEET,REST,SHOP,HOME,WIN,FETCHED,BANTER,WHO,EVENTS}=R;
["h:Fresh water. My father would call this a puddle, and send it a bill.",
 "h:I burned one pearl, and they wanted my head for it. Here somebody burned a mountain, and people walk round.",
 "h:I stood outside this gate the last time, with the bags. Nobody tells the horse that the temple is false. The horse knew.",
 "h:The dragon in the well here is a cousin. He kept a dead king fresh for three years and didn't mention it. We aren't a family that talks.",
 "h:They tied me to a tree outside this cave. I saw the whole thing. Nobody asked me about it afterwards.",
 "h:I carried him up this hill. He talked to me the whole way. I don't think he was expecting an answer."
].forEach((t,i)=>{if(REGION[i])REGION[i][ME]=t});
[["f:Another one with fins! Are we related?","h:I'm a prince of the West Sea. You're from a pond.","f:It was a very good pond."],
 ["b:Isn't that the monk's horse?","h:Yes.","b:Since when does it talk?","h:Since nobody is sitting on it."],
 ["y:Kneel, little horse.","h:I knelt every morning for fourteen years, so that an old man could get on. You aren't him."],
 ["k:We know your father. A strict man.","h:He wrote to heaven and asked them to take my head off. Over a lamp, more or less.","k:We call that good government."],
 ["c:Such clear eyes. Only the two?","h:They've always been enough.","c:Enough for what, dear boy?","h:Stand a little to the left, please."],
 ["o:That's the horse! We were going to have him after the monk.","h:As what?","o:Cold cuts.","h:I see. I brought the knives."]
].forEach((l,i)=>{if(MEET[i])MEET[i][ME]=l});
REST[ME]=["h:I slept standing up for fourteen years. I still wake up and look for the bucket.","h:He used to put his hand on my neck when he was afraid. He thought I didn't know what it was for."];
SHOP[ME]=["w:You stood on my back with your eyes shut, the whole way over. A dragon!","h:I was being a horse. Horses don't like deep water.","w:You were very good at it."];
HOME[ME]=["e:I put some hay by for you. Then I thought, no. Then I thought, well.","D:I'll have both.","e:There's a good lad."];
if(FETCHED)FETCHED[ME]=["y:Will he shout?","h:Mine shouted, and then he wrote to heaven about it. Yours has come all the way himself, in his slippers. Go down to him."];
WIN[ME]=["r:You could fly, all that time. You could have left whenever you liked.","h:Yes. But then he'd have had to walk."];
if(WHO&&!WHO.D)WHO.D=[HERO[ME],ME];
BANTER.push(["B:All those years, and you could talk?","D:Yes.","B:I told you everything!","D:Yes."],
 ["T:I used to tell you when I was frightened.","D:I walked more slowly on those days.","T:I thought that was the road."],
 ["W:I kept the horses in heaven, once. You'd have hated it.","D:I heard that you let them all out.","W:Then you'd have liked the last day."],
 ["S:Your left hind shoe was loose, in the ninth year. I should have seen it sooner.","D:You mended it in the dark, so that nobody would be cross with me.","S:It was only a shoe."],
 ["L:Do the antlers come off?","D:Every winter. Then they grow back.","L:Show-off."],
 ["B:So who carries the Master now?","D:He walks. He says it's good for him.","B:And who told him that?","D:I may have coughed."]);
const say={princehunt:"h:A prince on a white horse. I'm not going to say one word.",well:"h:My cousin lives down there. He'll want to know if I'm eating properly.",crossing:"h:I stood on him for a whole afternoon, and I never said thank you. A horse doesn't.",cymbals:"h:Dark, round, and no door. I've had worse stables.",hotspring:"h:Warm water with flowers in it. At home we'd call this soup.",childintree:"h:The horse didn't like that child, the last time. Nobody wrote it down.",datetea:"h:They always brought plain water for the horse. It was often the only safe cup in the house."};
for(const e of EVENTS||[])if(say[e.id])(e.own||(e.own={}))[ME]=say[e.id];
}
})();
