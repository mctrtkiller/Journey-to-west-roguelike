/* The Eighty-First Trial: builds of Princess Iron Fan. Three new skills (ducks, pictures of herself, a nasty cold)
   and three paths: the false fan makes fires bigger, winter in the palm of her hand, forty-nine waves counted properly. */
"use strict";(()=>{
const C=NB.combat,T=THREE,PI=Math.PI,TAU=NB.TAU,N=NB.n,rank=NB.rank;
const{sfx,fx,lit,area,mouth,back,prop,carry,inked,ease,blade,sureFor,mgSpot,mgWave,mgPull,mgLoose,leafShot,real,douse,snuff}=NB.kit.far;
const{freeze,cold,iced,FIRELEAF}=NB.kit.mg;
const RUN=NB.kit.run,{direct,slotOf,ready,blast,put}=RUN;
const mage=()=>{const h=NB.hero;return h&&h.cls==="mage"&&h.alive?h:null};
const fade=(p,l=6)=>Math.min(1,Math.max(.02,(p.dur-p.t)*l));

/* ---- things ---- */
/* a fat white duck with a leaf for a hat; it looks to +z */
const DUCK=()=>{const g=new T.Group();g.add(inked("mbDuck",()=>[[new T.SphereGeometry(.5,14,10),"#fffdf4",{p:[0,.42,-.06],s:[.84,.72,1.12],grad:.18,glow:.3}],[new T.ConeGeometry(.24,.5,7),"#f3efe0",{p:[0,.62,-.66],r:[-2.1,0,0],s:[1,1,.6]}],...[-1,1].map(s=>[new T.SphereGeometry(.34,10,7),"#f2efe2",{p:[s*.38,.47,-.08],s:[.32,.62,1.05],r:[.12,0,s*.12],grad:.25,glow:.22}]),
    [new T.CylinderGeometry(.13,.2,.5,9),"#fffdf4",{p:[0,.86,.3],r:[.22,0,0],glow:.3}],[new T.SphereGeometry(.24,12,9),"#fffdf4",{p:[0,1.16,.38],glow:.3}],[new T.TorusGeometry(.17,.045,6,14),"#5fb98a",{p:[0,.84,.3],r:[PI/2+.22,0,0],glow:.2}],
    [new T.SphereGeometry(.15,9,6),"#ff9a2e",{p:[0,1.12,.66],s:[.85,.34,1.25],glow:.35}],...[-1,1].map(s=>[new T.SphereGeometry(.042,7,5),"#17141c",{p:[s*.15,1.22,.54]}]),...[-1,1].map(s=>[new T.SphereGeometry(.14,8,5),"#ff9a2e",{p:[s*.2,.05,.1],s:[.8,.3,1.3],glow:.2}]),
    [blade(.55,.16,{n:7,torn:.15,fold:.25}),"#46b784",{p:[.02,1.36,.2],r:[1.25,.35,0],glow:.3}]],.026));return g};
/* a crow made of fire; it flies towards +z. userData.w: the two wings */
const CROW=()=>{const g=new T.Group(),w=[];g.add(inked("mbCrow",()=>[[new T.SphereGeometry(.3,10,8),"#bfe0ff",{s:[.72,.62,1.5],glow:.35,grad:.1}],[new T.SphereGeometry(.2,9,7),"#e6f4ff",{p:[0,.1,.46],glow:.35}],[new T.ConeGeometry(.085,.34,6),"#ffe08a",{p:[0,.07,.74],r:[PI/2,0,0],glow:1.2}],...[-1,0,1].map(i=>[blade(.95-.15*Math.abs(i),.13,{n:7,k:.55}),i?"#2f6fee":"#9ccbff",{p:[0,.02,-.32],r:[-PI/2-.1,0,i*.34],glow:1.1,grad:0}])],.02));
  for(const s of[-1,1]){const q=new T.Group();q.position.set(s*.16,.08,.08);q.add(inked("mbCrowWing"+s,()=>[0,1,2,3].map(i=>[blade(1.15-.16*i,.2-.02*i,{n:7,k:.6,torn:.12}),["#d6ecff","#8cc4ff","#4a94ff","#2a63e0"][i],{p:[0,0,-.1*i],r:[PI/2+.05,0,0],glow:[.3,.4,.7,1][i],grad:.05}]).map((l,i)=>{l[0].rotateZ(-s*(PI/2-.16-.33*i));return l}),.02));g.add(q);w.push(q)}
  g.userData.w=w;return g};
/* what a cold looks like: a scarf that did not help, with icicles; radius 1 */
const SCARF=()=>{const g=new T.Group();g.add(inked("mbScarf",()=>{const l=[[new T.TorusGeometry(1,.17,8,26),"#bfe9f5",{r:[PI/2,0,0],s:[1,1,1],glow:.25,grad:.2}],[new T.TorusGeometry(1.03,.07,6,26),"#4fa7c4",{r:[PI/2,0,0],p:[0,.05,0],glow:.3}],[blade(1.1,.26,{n:7,k:.4,flat:.2}),"#bfe9f5",{p:[.55,.02,.86],r:[PI-.35,.3,0],glow:.25}]];for(let i=0;i<11;i++){const a=i*TAU/11+.3,L=.4+.28*((i*5)%3);l.push([new T.ConeGeometry(.095,L,5),i%2?"#e4fbff":"#9fe0f2",{p:[Math.sin(a)*1.06,-.1-L*.45,Math.cos(a)*1.06],r:[PI,0,0],glow:.55,grad:.1}])}return l},.03));return g};
/* a long icicle, the point along +z */
const ICICLE=()=>{const g=new T.Group();g.add(inked("mbIcicle",()=>[[new T.ConeGeometry(.17,1.7,6),"#a9e4f5",{r:[PI/2,0,0],p:[0,0,.2],glow:.6,grad:.1}],[new T.ConeGeometry(.08,1.2,5),"#f4feff",{r:[PI/2,0,0],p:[.05,.07,.35],glow:1}],[new T.ConeGeometry(.12,.5,5),"#7fcde6",{r:[-PI/2,0,0],p:[0,0,-.8],glow:.4}]],.018));return g};

/* ---- Z: ducks ---- */
const DUCKS=4;
function duck(h,e){
  const s=C.control(e,"sleep",DUCKS,{src:h}),k=Math.max(.95,e.r/.5);fx.burst(e.x,1,e.z,{school:"steel",n:16,speed:5,size:.26,up:4});fx.ring(e.x,e.z,1.5*k,{school:"gale",dur:.3});
  if(!s||s.id!=="sleep"){sfx("curtain",e.x,{pitch:1.4});return}
  const root=e.model.root,m=DUCK(),q=NB.rand(TAU),a0=e.face;let quack=NB.rand(.5,1.6);
  prop(m,{dur:12,update(p,dt){if(!e.alive||e.gone||!C.has(e,"sleep"))return false;root.visible=false;const t=p.t,w=ease(t*5),b=q+t*.9,go=Math.sin(t*1.7+q)>-.2;m.position.set(e.x+Math.sin(b)*.45,(e.y||0)+(go?Math.abs(Math.sin(t*10))*.09:0),e.z+Math.cos(b)*.45);m.rotation.set(0,b+PI/2,go?Math.sin(t*10)*.16:0);m.scale.set(k*w,k*w*(1+.03*Math.sin(t*5)),k*w);
      if((quack-=dt)<0){quack=NB.rand(1.6,3);sfx("rooster",e.x,{vol:.16,pitch:2})}},
    end(){root.visible=true;fx.burst(m.position.x,.8,m.position.z,{school:"steel",n:18,speed:6,size:.24,up:4});fx.ring(e.x,e.z,1.3,{school:"glass",dur:.25});sfx("curtain",e.x,{pitch:1.7,vol:.7});if(e.alive&&rank("i5")){const l=mage();if(l&&freeze(l,e,1.8,null,true)){sfx("frost",e.x);fx.explode(e.x,e.z,1.3,{school:"rime",dur:.35})}}}});
}
/* ---- X: pictures ---- */
const PICT=8,PLEAF=14;
function picLeaf(h,e,t,i=0){if(!t||!t.alive)return;const a=NB.ang(e,t),b=h.abs[0],ab={id:"mage_picture",name:"Pictures",slot:0,school:b.school};e.face=a;e.model.play(i%2?"attack2":"attack1",{dur:.42});
  C.after(.13,()=>{if(!e.alive||!h.alive)return;const p=C.shoot({src:h,x:e.x+Math.sin(a)*.7,z:e.z+Math.cos(a)*.7,ang:a,speed:23,r:.28,range:17,homing:6,target:t,school:"ember",visual:"shard",ability:ab,onHit(f,p){C.damage(h,f,PLEAF,{school:"ember",ability:ab,kind:"second",knock:1,from:back(p)});fx.burst(p.x,1.1,p.z,{school:"ember",n:5,speed:4,size:.11})}}),m=FIRELEAF();m.rotation.order="YXZ";m.scale.setScalar(.8);carry(p,m,(q,s)=>{q.rotation.set(PI/2,p.ang,0);q.children[0].rotation.y=s*20});sfx("leaf",e.x,{vol:.35,pitch:1.3})})}
function picture(h,x,z,i){
  const q=C.free(x,z,.4),m=NB.models.hero("mage");m.root.traverse(o=>{const u=o.isMesh&&o.material&&o.material.userData&&o.material.userData.u;if(u&&u.tint)u.tint.value.setRGB(1.1,1.5,1.25)});m.root.scale.z=.3;
  const e=C.minion({name:"A Picture of You",x:q.x,z:q.z,face:h.face,hp:60,maxHp:60,speed:0,r:.4,h:1.8,mass:9,dur:PICT,fixed:true,model:m,n:0,next:.5+.2*i,
    ai(e,dt){C.halt(e);const t=NB.lock&&NB.lock.alive?NB.lock:C.nearest("hero",e.x,e.z,14);if(t)e.face=NB.turn(e.face,NB.ang(e,t),9*dt);e.next-=dt;if(t&&e.next<=0){e.next=1.15;picLeaf(h,e,t,e.n++)}},
    onDeath(e){e.model.root.visible=false;fx.burst(e.x,1.1,e.z,{school:"verdant",n:22,speed:6,size:.24,up:4});sfx("leaf",e.x,{vol:.9,pitch:.8});sfx("paper",e.x,{vol:.6});const l=mage();if(l&&rank("f5"))boom(l,e.x,e.z)}});
  e.h=1.8;fx.column(q.x,q.z,{school:"verdant",dur:.4,r:.6});fx.burst(q.x,1,q.z,{school:"verdant",n:18,speed:5,size:.22,up:5});return e}
const boom=(h,x,z)=>{const R=3.6*area(h);for(const e of C.circle("hero",x,z,R)){C.damage(h,e,130,{school:"ember",kind:"second",knock:7,from:{x,z}});if(e.alive)C.status(e,"burn",{src:h,stacks:2,maxStacks:3})}fx.explode(x,z,R,{school:"ember",dur:.55});fx.ring(x,z,R+.6,{school:"ember",dur:.35});fx.burst(x,1,z,{school:"ember",n:22,speed:10,size:.26,up:6});lit(x,z,"ember",32,.35,11);sfx("flare",x,{pitch:.8});sfx("slam",x,{vol:.6,pitch:1.2});NB.render.shake(.34)};
/* when she strikes, they strike */
NB.on("ability",e=>{const h=mage();if(!h||e.h!==h||!(e.a.slot<2)||!h.vars.pics)return;const l=h.vars.pics=h.vars.pics.filter(q=>q.alive&&!q.gone);for(const q of l){if(q.next<.45)continue;const t=NB.lock&&NB.lock.alive?NB.lock:C.nearest("hero",q.x,q.z,14);if(t){q.next=Math.max(q.next,.6);picLeaf(h,q,t,q.n++)}}});
/* ---- C: a cold ---- */
const SICK=8;
NB.defStatus("mage_sniffle",{name:"A Nasty Cold",desc:"Slower. Takes 20% more damage.",glyph:"tear",school:"rime",dur:SICK,mods:{speed:.7,taken:1.2}});
function catchCold(h,e,dur=SICK,far){
  const old=C.has(e,"mage_sniffle");if(rank("w6"))dur+=4;const s=C.status(e,"mage_sniffle",{src:h,dur});if(!s)return;if(old)return;s.sneeze=NB.rand(1.6,2.3);s.far=far||0;
  const m=SCARF(),k=e.r+.12;let puff=NB.rand(.2,.8);
  prop(m,{dur:40,update(p,dt){if(!e.alive||e.gone||!C.has(e,"mage_sniffle"))return false;const hid=e.model.root.visible===false,j=s.jerk=Math.max(0,(s.jerk||0)-dt*4),d=1-NB.clamp(p.t*5,0,1);m.visible=!hid;m.position.set(e.x,(e.y||0)+(e.h||1.8)*.66+d*1.6,e.z);m.rotation.set(j*.5,e.face,Math.sin(p.t*17)*.05);m.scale.setScalar(k*(1+d));
      if((puff-=dt)<0){puff=.9;fx.burst(e.x+Math.sin(e.face)*e.r,(e.h||1.8)*.8,e.z+Math.cos(e.face)*e.r,{school:"rime",n:2,speed:1.2,size:.2,up:1})}
      if(rank("w5")&&(s.sneeze-=dt)<0){s.sneeze=2.5;s.jerk=1;sneeze(h,e)}
      if(rank("w6")&&(s.pass=(s.pass||.5)-dt)<0){s.pass=.5;for(const f of C.circle("hero",e.x,e.z,2.2))if(f!==e&&!C.has(f,"mage_sniffle")){catchCold(h,f,SICK,s.far+1);fx.beam(e.x,1.2,e.z,f.x,1.2,f.z,{school:"rime",w:.12,dur:.3});sfx("gust",f.x,{vol:.4,pitch:1.8});break}}},
    end(){fx.burst(e.x,1.2,e.z,{school:"rime",n:9,speed:4,size:.16})}});
}
/* nothing a foe does survives a good sneeze */
function sneeze(h,e){const a=e.face,x=e.x+Math.sin(a)*(e.r+.3),z=e.z+Math.cos(a)*(e.r+.3);fx.burst(x,1.3,z,{school:"rime",n:12,speed:8,size:.2,up:1});fx.slash(e.x,e.z,a,{school:"rime",len:2,arc:.9});sfx("gust",e.x,{vol:.7,pitch:2});sfx("foeHit",e.x,{vol:.5,pitch:1.6});if(!e.boss){C.interrupt(e,true);if(e.act!==undefined&&!e.elite)C.status(e,"stun",{dur:.45,src:h});else C.status(e,"reel",{dur:.8,src:h})}else C.interrupt(e)}

/* ---- fire: crows instead of one ball ---- */
const CROWS=5,CROW1=105,CROW2=52;
function crows(h,aim,ab){
  h.vars.idle=0;const sure=sureFor(h,ab,1.8),t0=NB.lock&&NB.lock.alive?NB.lock:aim.target||C.nearest("hero",aim.x,aim.z,7),R=1.9*area(h),l=t0?C.foesOf("hero").filter(e=>C.sees(e)&&NB.dist(t0,e)<8).sort((a,b)=>NB.dist(t0,a)-NB.dist(t0,b)):[];
  sfx("fanBig",h.x,{pitch:1.1});sfx("flare",h.x,{pitch:.9});sfx("moth",h.x,{pitch:.7});fx.slash(h.x,h.z,aim.ang,{school:"ember",len:3.4,arc:2.6,heavy:true});fx.explode(h.x+aim.dx,h.z+aim.dz,1.5,{school:"ember",dur:.35});lit(h.x,h.z,"ember",28,.35,10);NB.render.shake(.24);
  for(let i=0;i<CROWS;i++)C.after(i*.055,()=>{if(!h.alive)return;const s=i-(CROWS-1)/2,t=l.length?l[i<2?0:(i-1)%l.length]:null,a=aim.ang+s*.62,m=mouth(h,a,1),obj=CROW(),ph=NB.rand(TAU);let e=0;
    const p=C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:17,r:.5,range:20*area(h),homing:t?6.5:0,target:t||null,school:"ember",visual:"none",ability:ab,onTick(q,dt){snuff(q);q.speed=Math.min(30,q.speed+22*dt);if(q.trav>4)q.homing=t?11:0},onHit(f,q){q.at=f},onEnd(q){
      const x=q.at?q.at.x:q.x,z=q.at?q.at.z:q.z;if(!h.alive)return;for(const f of C.circle("hero",x,z,R)){C.damage(h,f,f===q.at?CROW1:CROW2,{school:"ember",ability:ab,knock:f===q.at?4:3,from:f===q.at?back(q):{x,z},forceCrit:sure,kind:f===q.at?"shot":"second"});if(f.alive)C.status(f,"burn",{src:h,maxStacks:3})}
      fx.explode(x,z,R*.95,{school:"ember",dur:.45});fx.burst(x,1.1,z,{school:"ember",n:14,speed:8,size:.22,up:4});lit(x,z,"ember",26,.25,8);sfx("flare",x,{vol:.7,pitch:1+i*.07});NB.render.shake(.2)}});
    carry(p,obj,(q,s2,p2,dt)=>{q.position.y=1.5+Math.sin(s2*9+ph)*.18;q.rotation.set(0,p.ang,0,"YXZ");q.scale.setScalar(1.25*Math.min(1,.3+s2*6));const f=Math.sin(s2*24+ph)*.75;q.userData.w[0].rotation.z=-f;q.userData.w[1].rotation.z=f;if((e+=dt)>.04){e=0;fx.burst(p.x-Math.sin(p.ang)*.6,1.4,p.z-Math.cos(p.ang)*.6,{school:"ember",n:2,speed:1.5,size:.2,up:1.5})}})});
}
/* one blaze at a time: a fireball thrown in the blaze does not make it longer */
function ablaze(h,sec){const v=h.vars;if(v.blaze>NB.time&&v.blaze-NB.time>=sec)return;const on=v.blaze>NB.time;v.blaze=NB.time+sec;C.status(h,"mage_blaze",{src:h,dur:sec});sfx("ignite",h.x,{pitch:.7,vol:1.2});sfx("fire",h.x);fx.explode(h.x,h.z,2.2,{school:"ember",dur:.5});lit(h.x,h.z,"ember",34,.5,11);if(on)return;
  const g=new T.Group();for(const s of[-1,1])for(let i=0;i<4;i++){const q=new T.Group(),m=inked("mbWing"+i,()=>[[blade(1.75-.28*i,.24,{n:9,k:.6,torn:.15}),["#d6ecff","#8cc4ff","#4a94ff","#2a63e0"][i],{glow:[.3,.4,.7,1][i],grad:.1}]],.02);q.rotation.z=-s*(.75+.36*i);q.add(m);q.userData={s,i};g.add(q)}
  prop(g,{dur:20,update(p,dt){const left=v.blaze-NB.time;if(!h.alive||left<=0)return false;const k=ease(p.t*5)*Math.min(1,left*4);g.position.set(h.x-Math.sin(h.face)*.24,1.15+(h.y||0),h.z-Math.cos(h.face)*.24);g.rotation.y=h.face;g.scale.setScalar(Math.max(.02,k));g.visible=h.model.root.visible;for(const q of g.children){const{s,i}=q.userData;q.rotation.z=-s*(.7+.36*i+.16*Math.sin(p.t*9+i*.6));q.rotation.y=s*.35}p.e=(p.e||0)+dt;if(p.e>.09){p.e=0;fx.burst(h.x+NB.rand(-.6,.6),1.3,h.z+NB.rand(-.6,.6),{school:"ember",n:2,speed:1.2,size:.2,up:4})}}});
}
NB.defStatus("mage_blaze",{name:"On Fire",desc:"One critical hit lights a free Great Fireball. Critical hits explode.",glyph:"flame",school:"ember",dur:4,harmful:false});
NB.defStatus("mage_sure",{name:"Everybody Looks",desc:"Your next attacks are critical hits.",glyph:"eye",school:"ember",dur:10,maxStacks:4,harmful:false});
/* ---- frost ---- */
function avenue(h,aim,ab){
  h.vars.idle=0;const t=aim.target,sure=sureFor(h,ab,1),far=NB.clamp((t?NB.dist(h,t):aim.dist)+2.4,6.5,11),A=aim.ang,R=2.5*area(h),done=[],x0=h.x,z0=h.z;sfx("fan",h.x,{pitch:.9});fx.slash(h.x,h.z,A,{school:"rime",len:3.2,arc:2,heavy:true});
  for(let i=0;i<3;i++)C.after(.04+i*.11,()=>{if(!h.alive)return;const d=far*(i+1)/3-.9,x=x0+Math.sin(A)*d,z=z0+Math.cos(A)*d,p=NB.kit.far.plantLeaf(h,x,z);
    for(const e of C.circle("hero",x,z,R)){if(done.includes(e))continue;done.push(e);C.damage(h,e,ROW,{school:"rime",ability:ab,forceCrit:sure});if(e.alive){cold(h,e);freeze(h,e,2.2,ab,true)}}
    fx.explode(x,z,R*.8,{school:"rime",dur:.45});fx.ring(x,z,R,{school:"rime",dur:.35});fx.ground(x,z,R,{school:"rime",dur:4});lit(x,z,"rime",24,.25,9);NB.render.shake(.2+.06*i);sfx("frost",p.x,{pitch:.8+.1*i});sfx("root",p.x,{vol:.6,pitch:1+.1*i});
    C.zone({src:h,x,z,r:R,dur:4,every:.5,school:"rime",visual:"field",onTick(l){for(const e of l)cold(h,e,1)}})});
}
const ROW=230;
function icicles(h,aim,ab,c){
  NB.forms.mage.moves.H.use(h,aim,ab,c);const t=aim.target,l=t?C.circle("hero",t.x,t.z,4.5).filter(e=>e!==t&&C.sees(e)):[];
  for(let i=0;i<5;i++)C.after(.03+i*.045,()=>{if(!h.alive)return;const s=(i-2)*.16,a=aim.ang+s,m=mouth(h,a,1),e=i===0||!l.length?t:l[(i-1)%l.length],p=C.shoot({src:h,x:m.x,z:m.z,ang:a,speed:34,r:.35,range:15,pierce:0,homing:e?7:0,target:e||null,school:"rime",visual:"shard",ability:ab,onHit(f,p){const x=f.x,z=f.z;C.damage(h,f,ICE,{school:"rime",ability:ab,kind:"second",knock:2,from:back(p)});fx.burst(x,1.2,z,{school:"rime",n:7,speed:6,size:.16});if(f.alive&&C.has(f,"chill"))freeze(h,f,1.6,ab)}}),o=ICICLE();carry(p,o,(q,s2)=>{q.rotation.set(0,p.ang,s2*14,"YXZ");q.scale.setScalar(1.15)});sfx("glassShot",h.x,{vol:.35,pitch:1.3+i*.1})});
}
const ICE=32;
/* it snows where she goes */
const SNOW=5;
function snow(h,sec){const v=h.vars,on=v.snow>NB.time;v.snow=Math.max(v.snow||0,NB.time+sec);C.status(h,"mage_snow",{src:h,dur:sec});if(on)return;const R=5.4*area(h);sfx("sackWind",h.x,{vol:.5,pitch:1.5});fx.ring(h.x,h.z,R,{school:"rime",dur:.5});
  const g=new T.Group(),q=NB.rng(4);for(let i=0;i<12;i++){const m=inked("mbFlake",()=>[0,1,2].map(j=>[new T.BoxGeometry(.055,.62,.055),"#f4feff",{r:[0,0,j*PI/3],glow:1.1,grad:0}]),.012),o=new T.Group();m.userData.spin=q()*4+2;o.add(m);o.userData={a:i*TAU/12,r:.45+.55*q(),y:.4+2*q(),v:.8+.7*q()};g.add(o)}
  let tick=.2,ice=1.2;prop(g,{dur:60,update(p,dt){const left=v.snow-NB.time;if(!h.alive||left<=0)return false;const k=ease(p.t*3)*Math.min(1,left*3);g.position.set(h.x,0,h.z);for(const o of g.children){const u=o.userData,a=u.a+p.t*u.v*1.6;o.position.set(Math.sin(a)*R*u.r*k,u.y+Math.sin(p.t*2+u.a)*.3,Math.cos(a)*R*u.r*k);o.children[0].rotation.set(LEANS,0,p.t*o.children[0].userData.spin);o.scale.setScalar(Math.max(.02,k))}
      p.r=(p.r||0)-dt;if(p.r<=0){p.r=.45;fx.ring(h.x,h.z,R*k,{school:"rime",dur:.5});for(let i=0;i<4;i++){const a=NB.rand(TAU),d=R*Math.sqrt(Math.random());fx.burst(h.x+Math.sin(a)*d,.6,h.z+Math.cos(a)*d,{school:"rime",n:3,speed:2,size:.16,up:1.5})}}
      if((ice-=dt)<=0){ice=1.6;for(const e of C.circle("hero",h.x,h.z,R))if(!C.has(e,"sleep"))freeze(h,e,1.3,null)}
      if((tick-=dt)<=0){tick=.6;for(const e of C.circle("hero",h.x,h.z,R)){if(C.has(e,"sleep"))continue;C.damage(h,e,SNOWDMG,{school:"rime",kind:"echo"});cold(h,e,1.5)}}}})}
const LEANS=-.85,SNOWDMG=28;
NB.defStatus("mage_snow",{name:"Snow Follows You",desc:"Hits, slows and freezes foes near you.",glyph:"shard",school:"rime",dur:SNOW,harmful:false});
NB.on("shatter",e=>{const h=mage();if(!h||!rank("i8")||h.vars.inSnow)return;C.shield(h,15);snow(h,SNOW)});
/* ---- wind ---- */
NB.defStatus("mage_breath",{name:"A Deep Breath",desc:"Faster, and stronger. With four, the next heavy attack lets it all out.",glyph:"wing",school:"gale",dur:9,maxStacks:4,harmful:false,stackMods:true,mods:{haste:1.05,dealt:1.04}});
/* leaves in a whirl, over the ground: the place drags foes in */
function whirl(h,x,z,R,sec,dmg,every,ab){const o=mgLoose();sfx("gust",x,{pitch:1.1});fx.ring(x,z,R,{school:"gale",dur:.35});prop(o,{dur:sec+.25,update(p){const k=ease(p.t*5)*fade(p,5);o.position.set(x,.1,z);o.rotation.y=p.t*13;o.userData.r(R*(.35+.18*Math.sin(p.t*5)));o.scale.setScalar(Math.max(.02,k))}});let n=0;
  C.zone({src:h,x,z,r:R,dur:sec,every,delay:.05,school:"gale",visual:"field",onTick(l){n++;fx.slash(x,z,n*2.1,{school:n%2?"gale":"verdant",len:R*.8,arc:2.6,dir:1});for(const e of l){if(C.has(e,"sleep"))continue;C.damage(h,e,dmg,{school:"gale",ability:ab||null,kind:"second"});if(e.alive)mgPull(e,x,z,.7,.7)}}});return o}
/* the great fan, once through the hall */
function letGo(h,ab,ang){const R=9*Math.sqrt(area(h));sfx("fanBig",h.x,{pitch:.8,vol:1.3});sfx("sackWind",h.x,{vol:.6,pitch:1.3});NB.kit.far.mgSwing(h,ang,R);C.after(.1,()=>{if(!h.alive)return;for(let i=0;i<3;i++)fx.slash(h.x,h.z,ang,{school:i===1?"verdant":"gale",len:R*(1-.24*i),arc:3.6,heavy:true,dir:-1});for(const q of C.shots)if(real(q)&&Math.hypot(q.x-h.x,q.z-h.z)<R)douse(q,"gale");for(const e of C.cone("hero",h.x,h.z,ang,3.9,R)){C.damage(h,e,GALE,{school:"gale",ability:ab,kind:"spell",knock:13});fx.explode(e.x,e.z,1.4,{school:"gale",dur:.35});fx.burst(e.x,1,e.z,{school:"verdant",n:14,speed:8,size:.2})}lit(h.x+Math.sin(ang)*3,h.z+Math.cos(ang)*3,"gale",34,.35,13);NB.render.shake(.6);NB.hitstop(.05)})}
const GALE=170;
const cut=NB.kit.run.cut;

NB.builds.mage={
 skills:[
  {id:"mage_ducks",kind:"control",name:"A Nice Quiet Duck",icon:{glyph:"leaf",school:"gale"},school:"gale",range:12,cd:15,lock:.5,wind:.2,move:.5,anim:"whirl",
   desc:`Turns all foes near the cursor into ducks for ${DUCKS} seconds.\nThe first blow turns them back, but it hits 50% harder.`,
   use(h,aim){h.vars.idle=0;const at=mgSpot(h,aim,12),R=4.2*area(h),A=NB.ang(h,at);sfx("ctlSleep",at.x,{pitch:1.25});sfx("fanBig",h.x,{pitch:1.35,vol:.8});fx.slash(h.x,h.z,A,{school:"gale",len:3.6,arc:2.6,heavy:true});fx.beam(h.x,1.2,h.z,at.x,1,at.z,{school:"gale",w:.4,dur:.25});fx.ring(at.x,at.z,R,{school:"gale",dur:.45});NB.render.shake(.16);
    C.after(.12,()=>{if(!h.alive)return;for(let i=0;i<9;i++){const a=i*TAU/9;fx.burst(at.x+Math.sin(a)*R*.6,.8,at.z+Math.cos(a)*R*.6,{school:"steel",n:6,speed:4,size:.24,up:4})}const l=C.circle("hero",at.x,at.z,R);for(const e of l)duck(h,e);if(l.length){sfx("rooster",at.x,{vol:.4,pitch:1.8});lit(at.x,at.z,"gale",24,.3,10)}
      if(rank("i6")){const Z=R+.4;fx.ground(at.x,at.z,Z,{school:"rime",dur:6});fx.ring(at.x,at.z,Z,{school:"rime",dur:.5});sfx("freezeOver",at.x,{vol:.7});let n=0;C.zone({src:h,x:at.x,z:at.z,r:Z,dur:6,every:.5,school:"rime",visual:"frost",onTick(l){n++;for(const e of l){cold(h,e,1.2);if((n+e.id)%5===0&&!C.has(e,"sleep")&&!e.boss&&!iced(e)){if(C.control(e,"stun",.7,{src:h})){sfx("splash",e.x,{vol:.4,pitch:1.6});fx.burst(e.x,.3,e.z,{school:"rime",n:8,speed:5,size:.16})}}}}})}})}},
  {id:"mage_pictures",kind:"self",name:"Three of You",icon:{glyph:"mask",school:"verdant"},school:"verdant",range:12,cd:18,lock:.45,wind:.18,move:.5,anim:"burstout",
   desc:`Two pictures of you stand up for ${PICT} seconds.\nThey throw leaves for ${N(PLEAF)} when you strike, and foes go for them too.`,
   use(h,aim){h.vars.idle=0;const v=h.vars;for(const e of v.pics||[])if(e.alive&&!e.gone)C.kill(e,null);v.pics=[];sfx("selfRush",h.x,{pitch:1.2});sfx("clone",h.x,{vol:.7});sfx("leaf",h.x,{pitch:.7});fx.ring(h.x,h.z,2.6,{school:"verdant",dur:.4});fx.burst(h.x,1.2,h.z,{school:"verdant",n:20,speed:7,size:.24,up:4});lit(h.x,h.z,"verdant",24,.35,9);
    for(const s of[-1,1])v.pics.push(picture(h,h.x+Math.cos(aim.ang)*s*2.3+Math.sin(aim.ang)*.4,h.z-Math.sin(aim.ang)*s*2.3+Math.cos(aim.ang)*.4,s>0?1:0));if(rank("f6"))C.status(h,"mage_sure",{src:h,stacks:4})}},
  {id:"mage_cold",kind:"weaken",name:"A Nasty Cold",icon:{glyph:"tear",school:"rime"},school:"rime",range:12,cd:14,lock:.5,wind:.2,move:.5,anim:"palm",
   desc:`Foes near the cursor catch a cold for ${SICK} seconds.\nThey are slower and take 20% more damage from everything.`,
   use(h,aim){h.vars.idle=0;const at=mgSpot(h,aim,12),R=5*area(h),A=NB.ang(h,at);sfx("foeSlow",at.x,{pitch:1.15});sfx("fan",h.x,{pitch:.8});sfx("gust",at.x,{pitch:.7,vol:.7});fx.slash(h.x,h.z,A,{school:"rime",len:4,arc:2.2,heavy:true});for(let i=0;i<3;i++)C.after(i*.05,()=>{const k=(i+1)/3,x=NB.lerp(h.x,at.x,k),z=NB.lerp(h.z,at.z,k);fx.burst(x,1,z,{school:"rime",n:10,speed:4,size:.3,up:2});fx.ring(x,z,R*.35*(i+1),{school:"rime",dur:.4})});
    C.after(.12,()=>{if(!h.alive)return;fx.ground(at.x,at.z,R,{school:"rime",dur:3});fx.explode(at.x,at.z,R*.7,{school:"rime",dur:.45});lit(at.x,at.z,"rime",22,.35,11);NB.render.shake(.16);for(const e of C.circle("hero",at.x,at.z,R))catchCold(h,e)})}}
 ],
 paths:[
  {id:"fire",name:"The False Fan",glyph:"flame",school:"ember",line:"It makes every fire bigger. Critical hits light the next one."},
  {id:"ice",name:"Winter in the Palm",glyph:"shard",school:"rime",line:"Slow them, freeze them, break them. You stand in the snow."},
  {id:"wind",name:"Forty-Nine, Counted",glyph:"fan",school:"gale",line:"Skill after skill, faster and faster, then one great breath out."}],
 nodes:[
  /* ---- fire ---- */
  {id:"f1",path:0,row:1,name:"Dry Season",icon:{glyph:"leaf",school:"ember"},max:2,v:{a:[.12,.1]},desc:"Gain {a%} critical chance against burning foes.",on:{preDamage(e,v){if(direct(e)&&C.has(e.tgt,"burn"))e.critChance+=v.a}}},
  {id:"f2",path:0,row:1,name:"Sparks on the Roof",icon:{glyph:"nova",school:"ember"},max:1,v:{a:[75,0]},desc:"A burning foe that dies explodes for {a#} and sets the others on fire.",on:{death(e,v,b){const t=e.ent;if(!t.dying||!t.dying.burn)return;C.after(.05,()=>{blast(b,t.x,t.z,3,v.a,"ember",{knock:5,on:q=>put(q,"burn",{stacks:2,maxStacks:3})});sfx("flare",t.x,{vol:.7,pitch:1.2});lit(t.x,t.z,"ember",24)})}}},
  {id:"f3",path:0,row:2,name:"A Jar of Fire Crows",icon:{glyph:"wing",school:"ember"},max:1,slot:4,desc:`Great Fireball turns into ${CROWS} fire crows that find their own foes.\nEach hits for ${N(CROW1)}, and foes close by for ${N(CROW2)}.`,change(ab){ab.name="A Jar of Fire Crows";ab.icon={glyph:"wing",school:"ember"};ab.desc=`Lets ${CROWS} fire crows out, and they find their own foes.\nEach hits for ${N(CROW1)}, and foes close by for ${N(CROW2)}.`;ab.use=function(h,aim,ab){crows(h,aim,ab)}}},
  {id:"f4",path:0,row:2,name:"Warm Sleeves",icon:{glyph:"cloak",school:"ember"},max:2,v:{a:[2,1]},desc:"Every critical hit gives you {a} Heat.",on:{damage(e,v){if(e.crit&&direct(e))C.gain(v.a)}}},
  {id:"f5",path:0,row:3,pick:"a",name:"Paper Burns Well",icon:{glyph:"mask",school:"ember"},max:1,slot:7,desc:`When a picture of you is gone, it explodes for ${N(130)}.`,change(ab){ab.desc+=`\nWhen one is gone, it explodes for ${N(130)}.`}},
  {id:"f6",path:0,row:3,pick:"a",name:"Everybody Looks",icon:{glyph:"eye",school:"ember"},max:1,slot:7,desc:"Three of You also makes your next 4 attacks critical hits.",change(ab){ab.desc+="\nYour next 4 attacks are critical hits."},
   on:{preDamage(e,v,b){const h=NB.hero,s=C.has(h,"mage_sure");if(!s||!direct(e)||iced(e.tgt))return;if(NB.time-(b.at??-9)>.1){b.at=NB.time;C.after(.1,()=>{const q=C.has(h,"mage_sure");if(q&&--q.stacks<=0)C.cleanse(h,"mage_sure")})}e.forceCrit=true}}},
  {id:"f7",path:0,row:4,name:"All the Leaves at Once",icon:{glyph:"leaf",school:"ember"},max:1,desc:`Every fourth light attack throws five big burning leaves for ${N(54)} each.`,form:{LLLL:{name:"All the Leaves at Once",desc:`Five big burning leaves for ${N(54)} each, through everybody.`,w:2,use(h,aim,ab){h.vars.idle=0;const t=aim.target;for(let i=0;i<5;i++)C.after(i*.03,()=>{if(!h.alive)return;const s=[0,-1,1,-2,2][i],a=aim.ang+s*.19,m=mouth(h,a);leafShot(h,m.x,m.z,a,ab,true,54,{range:14,size:1,r:.5,pierce:3,homing:i<3&&t?3:0,target:i<3?t:null,knock:4})});fx.slash(h.x,h.z,aim.ang,{school:"ember",len:3.6,arc:3,heavy:true});sfx("leaf",h.x,{vol:1.2,pitch:.65});sfx("fire",h.x,{vol:.9});lit(h.x+aim.dx,h.z+aim.dz,"ember",20);NB.render.shake(.14)}}}},
  {id:"f8",path:0,row:5,name:"The Mountain Wakes Up",icon:{glyph:"mountain",school:"ember"},max:1,slot:5,v:{a:[60,0]},desc:"A free Great Fireball sets you on fire for 4 seconds, the ultimate for 10.\nThen one critical hit lights the next one, and critical hits explode for {a#}.",change(ab){const use=ab.use;ab.desc+="\nIt sets you on fire for 10 seconds.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);C.after(2.45,()=>{if(h.alive)ablaze(h,10)})}},
   on:{procUsed(e){const h=NB.hero;if(e.a&&e.a.slot===4&&!(h.vars.blaze>NB.time))ablaze(h,4)},damage(e,v,b){const h=NB.hero;if(e.crit&&direct(e)&&h.vars.blaze>NB.time&&ready(b,.14)){const t=e.tgt;blast(b,t.x,t.z,2.4,v.a,"ember",{knock:3});sfx("flare",t.x,{vol:.5,pitch:1.3})}}}},
  /* ---- frost ---- */
  {id:"i1",path:1,row:1,name:"Thin Ice",icon:{glyph:"glass",school:"rime"},max:2,v:{a:[80,60]},desc:"Breaking the ice on a frozen foe deals {a#} more damage.",start(h,v){h.vars.thin=v.a}},
  {id:"i2",path:1,row:1,name:"Cold Fingers",icon:{glyph:"hand",school:"rime"},max:1,v:{a:[.2,0]},desc:"Foes slowed by the cold hit you {a%} softer.",on:{preDamage(e,v){const h=NB.hero,s=e.src;if(e.tgt!==h||!s||!s.statuses||!(e.amount>0)||!C.has(s,"chill")&&!C.has(s,"mage_sniffle"))return;e.amount*=1-v.a;fx.burst((h.x*2+s.x)/3,1.2,(h.z*2+s.z)/3,{school:"rime",n:7,speed:4,size:.16})}}},
  {id:"i3",path:1,row:2,name:"An Avenue of Palms",icon:{glyph:"palm",school:"rime"},max:1,slot:2,desc:`Plantain in Winter turns into three icy palms in a row.\n${N(ROW)} damage, and everybody on the way freezes.`,change(ab){ab.name="An Avenue of Palms";ab.icon={glyph:"palm",school:"rime"};ab.desc=`Three icy palms burst up in a row for ${N(ROW)}, freeze foes and stop shots.\nFrozen foes take only critical hits.`;ab.use=function(h,aim,ab){avenue(h,aim,ab)}}},
  {id:"i4",path:1,row:2,name:"A Long Winter",icon:{glyph:"hourglass",school:"rime"},max:2,v:{a:[.4,.4]},desc:"Foes stay frozen {a} seconds longer.",start(h,v){h.vars.longIce=v.a}},
  {id:"i5",path:1,row:3,pick:"a",name:"Frozen Duck",icon:{glyph:"shard",school:"glass"},max:1,slot:6,desc:"A duck that turns back freezes at once for 1.8 seconds.",change(ab){ab.desc+="\nA duck that turns back freezes at once."}},
  {id:"i6",path:1,row:3,pick:"a",name:"The Duck Pond",icon:{glyph:"wave",school:"rime"},max:1,slot:6,desc:"A Nice Quiet Duck also leaves a frozen pond for 6 seconds.\nFoes on it are slow, and they slip.",change(ab){ab.desc+="\nLeaves a frozen pond. Foes on it are slow, and they slip."}},
  {id:"i7",path:1,row:4,name:"Icicles",icon:{glyph:"dagger",school:"rime"},max:1,desc:`The First Wave carries five icicles for ${N(ICE)} each. They freeze slowed foes.`,form:{H:{name:"The First Icicles",desc:`A cold wave for ${N(100)} and five icicles for ${N(ICE)} each. Slowed foes freeze.`,use:icicles}}},
  {id:"i8",path:1,row:5,name:"Snow Follows You",icon:{glyph:"cloud",school:"rime"},max:1,slot:5,desc:`Every time ice breaks, you gain ${N(15)} shield and it snows around you for ${SNOW} seconds.\nThe snow hits near foes again and again for ${N(SNOWDMG)} and freezes them. The ultimate brings snow for 10 seconds.`,start(h){h.vars.thaw=3.5},change(ab){const use=ab.use;ab.desc+="\nIt snows around you for 10 seconds.";ab.use=function(h,aim,ab){use.call(this,h,aim,ab);C.after(.3,()=>{if(h.alive)snow(h,10)})}}},
  /* ---- wind ---- */
  {id:"w1",path:2,row:1,name:"A Light Wrist",icon:{glyph:"wing",school:"gale"},max:2,v:{a:[.04,.04]},desc:"Gain {a%} attack speed.",mods(m,v){m.haste+=v.a}},
  {id:"w2",path:2,row:1,name:"The Second Breath",icon:{glyph:"spiral",school:"gale"},max:1,v:{a:[50,0]},desc:"After a skill, your next heavy attack sends a second wave for {a#}.",on:{ability(e,v,b){const h=e.h,s=e.a.slot;if(h!==NB.hero)return;if(s>1){b.on=true;fx.burst(h.x,1.6,h.z,{school:"gale",n:8,speed:3,size:.2,up:3})}else if(s===1&&b.on){b.on=false;const A=e.aim.ang,ab=e.a;C.after(.17,()=>{if(!h.alive)return;mgWave(h,ab,A,v.a,{school:"gale",r:1.3*area(h),push:7,even:1});fx.slash(h.x,h.z,A,{school:"gale",len:3.6,arc:2.4,heavy:true,dir:-1});sfx("fan",h.x,{pitch:1.25});sfx("gust",h.x,{vol:.6,pitch:1.3});NB.render.shake(.12)})}}}},
  {id:"w3",path:2,row:2,name:"A Storm in a Teacup",icon:{glyph:"bowl",school:"gale"},max:1,slot:3,desc:`A Bug in the Tea gets bigger and pulls all near foes under the cup.\nA whirl hits them five times for ${N(28)} before it breaks.`,change(ab){const use=ab.use;ab.name="A Storm in a Teacup";ab.icon={glyph:"bowl",school:"gale"};ab.desc+=`\nPulls near foes under the cup. A whirl hits them five times for ${N(28)}.`;
    ab.use=function(h,aim,ab){const t=NB.kit.far.near(h,aim,14,5),v=h.vars;v.cupK=1.7;use.call(this,h,aim,ab);v.cupK=1;if(!t)return;const x=t.x,z=t.z,R=4.6*area(h),l=C.circle("hero",x,z,R);fx.ring(x,z,R,{school:"gale",dur:.4});sfx("gust",x,{pitch:1.4});for(const e of l)if(e!==t){C.pull(e,x+(e.x-x)*.22,z+(e.z-z)*.22,.22);C.control(e,"stun",1.8,{src:h})}
      const o=mgLoose();prop(o,{dur:1.75,update(p){o.position.set(t.x,.15,t.z);o.rotation.y=p.t*19;o.userData.r(1+.3*Math.sin(p.t*7));o.scale.setScalar(Math.max(.02,.95*ease(p.t*5)*fade(p)))}});for(let i=0;i<5;i++)C.after(.3+i*.28,()=>{if(!h.alive)return;for(const e of new Set(l.concat(t)))if(e.alive&&Math.hypot(e.x-t.x,e.z-t.z)<3.2)C.damage(h,e,28,{school:"gale",ability:ab,kind:"second"});fx.slash(t.x,t.z,i*2.2,{school:i%2?"gale":"verdant",len:2.4,arc:2.8});sfx("fan",t.x,{vol:.4,pitch:1.1+i*.1})})}}},
  {id:"w4",path:2,row:2,name:"Quick Fingers",icon:{glyph:"hourglass",school:"gale"},max:2,v:{a:[.06,.05]},desc:"Cooldowns are {a%} shorter.",mods(m,v){m.cdr+=v.a}},
  {id:"w5",path:2,row:3,pick:"a",name:"Bless You",icon:{glyph:"smoke",school:"rime"},max:1,slot:8,desc:"Foes with a cold sneeze every 2.5 seconds, and that stops whatever they are doing.",change(ab){ab.desc+="\nThey sneeze every 2.5 seconds, and that stops whatever they are doing."}},
  {id:"w6",path:2,row:3,pick:"a",name:"It Is Going Around",icon:{glyph:"nova",school:"rime"},max:1,slot:8,desc:"The cold lasts 4 seconds longer and jumps to every foe who stands too close.",change(ab){ab.desc+="\nIt lasts 4 seconds longer and jumps to every foe who stands too close."}},
  {id:"w7",path:2,row:4,name:"Where Did She Go",icon:{glyph:"foot",school:"gale"},max:1,v:{a:[20,0]},desc:"Your blink leaves a whirl of leaves for 1.5 seconds. It pulls foes in and hits them 5 times for {a#}.",on:{dash(e,v){const h=e.h,b=h.vars.from||h;whirl(h,b.x,b.z,3.4*area(h),1.5,v.a,.3)}}},
  {id:"w8",path:2,row:5,name:"Forty-Nine Breaths",icon:{glyph:"fan",school:"gale"},max:1,desc:`Every skill gives a Deep Breath: 5% faster and 4% stronger, up to 4 times.\nWith 4, your next heavy attack lets it all out for ${N(GALE)} and halves the cooldowns of Q, E and R.`,on:{ability(e,v,b){const h=e.h,s=e.a.slot;if(h!==NB.hero)return;const q=C.has(h,"mage_breath");
    if(s>1){const k=C.status(h,"mage_breath",{src:h});fx.ring(h.x,h.z,.9+.4*k.stacks,{school:"gale",dur:.35});sfx("bellSmall",h.x,{vol:.4,pitch:.9+.2*k.stacks});if(k.stacks>3&&(!q||q.full!==1)){k.full=1;sfx("pipFull",h.x);fx.burst(h.x,1.4,h.z,{school:"gale",n:18,speed:6,size:.24,up:5})}}
    else if(s===1&&q&&q.stacks>3){C.cleanse(h,"mage_breath");letGo(h,e.a,e.aim.ang);for(let i=2;i<5;i++)cut(i,h.abs[i].cdT/2);NB.emit("breath",{h})}}}}
 ]};
})();
