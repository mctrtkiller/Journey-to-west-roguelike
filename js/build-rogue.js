/* The build of Lady White Bone: three new skills and three ways to bear a grudge. 1 poison, 2 knives, 3 shadows */
"use strict";(()=>{
const C=NB.combat,K=NB.kit.close,R=NB.kit.run,{DEF,STEP_L}=NB.kit.heroes,T=THREE,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,num=v=>NB.n(v);
const{solid,prop,give,geo,hit,haul,spot,travel,thump,light,shake,sfx,fx,area,lerp,sph,cyl,box,cone,tor,seg,papers,paMany,paPut,paOne,paEase,grudge,taint,tainted,RO,GOLD,RED,INK,FACE,RIB,ROCOFFIN,ROLID,roBehind,roBody,roMove,ZA}=K;
const live=l=>l.filter(e=>e.alive&&!e.gone),v3=new T.Vector3(),q3=new T.Quaternion(),s3=new T.Vector3(),m4=new T.Matrix4(),e3=new T.Euler(0,0,0,"YXZ"),REST=NB.kit.heroes.REST;

/* ======== poses ======== */
Object.assign(DEF.rogue.moves,{
 /* a fistful of paper, up to the lips, and away over the palm */
 ro_blow:{glow:.4,k:[[.24,"O",{L:[.12,.2,.3],V:[.6,1.3,0],eL:1.1,R:[-1.9,-.2,.42],W:[-2.6,-.1,0],c:[-.16,-.3,0],n:[-.1,.2,.1],p:[0,-.03,-.1],...STEP_L}],[.4,"I",{L:[.05,.16,.6],V:[.2,.5,0],eL:.3,c:[.34,.2,0],n:[.16,-.12,0],p:[0,-.08,.14],sq:.05}],[.78,"s",{L:[.35,.12,.58]}],REST]},
 /* both blades down her own rib, once and once again */
 ro_whet:{glow:.7,k:[[.18,"O",{R:[-.5,.34,.4],W:[-.2,1.2,.4],L:[.35,-.05,.44],V:[-.5,.15,0],eR:.9,eL:.5,c:[-.1,-.4,0],n:[.1,.35,.1]}],[.34,"I",{R:[.55,-.2,.5],W:[.9,-.2,.4],L:[-.35,.02,.42],V:[-1,.3,0],c:[.2,.42,0],n:[-.1,-.35,.1]}],[.5,"O",{R:[-.6,.36,.4],W:[-.3,1.25,.4],L:[.4,-.05,.44],V:[-.5,.15,0],c:[-.1,-.42,0]}],[.66,"I",{R:[.6,-.2,.5],W:[1,-.2,.4],L:[1.6,-.12,.48],V:[2.2,-.1,0],c:[.24,.5,0],n:[-.1,-.4,0]}],[.86,"s",{}],REST]},
 /* one hand pours a pot that nobody holds */
 ro_pour:{k:[[.3,"O",{L:[.3,.46,.34],V:[.4,1.4,0],eL:.6,R:[-1.6,-.25,.44],W:[-2.4,-.1,0],c:[-.18,-.1,.05],n:[-.12,.05,.2]}],[.5,"b",{L:[.62,.3,.5],V:[1.6,.2,0],c:[.12,.24,.1],n:[.16,-.2,.24],p:[0,-.05,.05]}],[.82,"s",{L:[.7,.26,.5],V:[1.9,-.1,0]}],REST]}
});

/* ======== props ======== */
/* a strip of paper with a shut eye on it */
const STRIP=()=>[[box(.66,.34,.03),"#fdf6e3",{glow:.55,grad:0}],[box(.2,.62,.02),"#f3e6c6",{p:[.12,-.42,0],r:[0,0,.06],glow:.4}],[tor(.14,.026,5,14,PI),RED,{p:[0,.05,.022],r:[0,0,PI],glow:.6}],...[-1,0,1].map(i=>[box(.024,.09,.014),RED,{p:[i*.08,-.115+Math.abs(i)*.022,.022],r:[0,0,i*.4],glow:.6}]),[box(.05,.3,.012),RED,{p:[.12,-.45,.018],glow:.5}],[box(.13,.04,.012),RED,{p:[.12,-.38,.02],glow:.5}],[box(.13,.04,.012),RED,{p:[.12,-.5,.02],glow:.5}]];
/* the same for a head it fits round: a band, a knot, two loose ends */
const BAND=()=>[[new T.CylinderGeometry(.36,.36,.24,16,1,true),"#fdf6e3",{glow:.5,grad:0}],[new T.CylinderGeometry(.35,.35,.24,16,1,true),"#d9c9a4",{r:[PI,0,0],grad:0}],[tor(.36,.018,4,20),RED,{p:[0,.12,0],r:[PI/2,0,0],glow:.5}],[tor(.36,.018,4,20),RED,{p:[0,-.12,0],r:[PI/2,0,0],glow:.5}],[tor(.12,.026,5,12,PI),RED,{p:[0,.03,.37],r:[0,0,PI],glow:.7}],[box(.17,.13,.12),"#fdf6e3",{p:[0,0,-.38],glow:.4}],[box(.14,.62,.02),"#f7ecd0",{p:[-.1,-.32,-.44],r:[.18,0,-.16],glow:.4}],[box(.14,.5,.02),"#f7ecd0",{p:[.1,-.27,-.44],r:[.22,0,.2],glow:.4}],[box(.045,.22,.012),RED,{p:[-.1,-.36,-.46],r:[.18,0,-.16],glow:.6}]];
/* the good teapot */
const POT=()=>[[sph(.62,16,11),"#e9efe9",{s:[1,.86,1],glow:.12}],[tor(.6,.035,5,26),"#2f7f86",{p:[0,.06,0],r:[PI/2,0,0]}],[tor(.5,.03,5,24),"#2f7f86",{p:[0,-.3,0],r:[PI/2,0,0]}],...[0,1,2,3,4].map(i=>[sph(.1,8,6),"#7d4fb0",{p:[sin(i*1.256+.5)*.58,-.1,cos(i*1.256+.5)*.58],s:[1,1.1,.45],r:[0,i*1.256+.5,0],glow:.3}]),[cyl(.34,.4,.1,14),"#dfe7e2",{p:[0,.52,0]}],[sph(.1,8,6),RED,{p:[0,.63,0],glow:.4}],seg([0,-.12,.5],[0,.08,.86],.15,.11,"#e9efe9"),seg([0,.08,.86],[0,.34,1.02],.11,.075,"#e9efe9"),[tor(.34,.06,6,16,PI*1.15),"#2f7f86",{p:[0,.04,-.62],r:[0,PI/2,PI*1.42]}],[cyl(.28,.34,.1,14),"#c8d3cf",{p:[0,-.52,0]}]];
/* one ring of the centipede: a joint of the back and two ribs that run */
const JOINT=()=>[[sph(.24,9,7),"#efe3c6",{s:[1.1,.8,.8],glow:.1}],[cone(.1,.34,5),"#d8c69c",{p:[0,.26,-.04],r:[-.5,0,0]}],...[-1,1].flatMap(q=>[seg([q*.16,0,0],[q*.62,.2,.1],.085,.06,"#e4d2ac"),seg([q*.62,.2,.1],[q*.86,-.42,.22],.06,.018,"#cdb98c")])];
const CHEAD=()=>[[sph(.44,13,10),"#f7efdc",{s:[1,.82,1.1],glow:.14}],[box(.5,.2,.4),"#efe3c6",{p:[0,-.24,.26]}],...[-1,1].flatMap(q=>[[sph(.13,9,7),INK,{p:[q*.18,.06,.38]}],[sph(.07,7,6),"#c58bff",{p:[q*.18,.06,.47],glow:3}],seg([q*.2,-.26,.4],[q*.34,-.3,.86],.09,.06,RED),seg([q*.34,-.3,.86],[q*.06,-.3,1.12],.06,.012,"#5a1420"),seg([q*.12,.3,.2],[q*.5,.62,.95],.03,.01,RED)]),[box(.1,.02,.2),RED,{p:[0,.36,.1],glow:.3}]];
const RIBBIT=()=>[[tor(.4,.055,6,16,PI*1.1),"#f0e4c8",{glow:.25}]];
/* a flying knife */
const KNIFE=()=>[[cone(.12,1.5,4),"#eef4f4",{p:[0,0,.62],r:[PI/2,0,0],s:[1,1,.3],glow:.5}],[cyl(.05,.05,.36,6),RED,{p:[0,0,-.28],r:[PI/2,0,0]}],[box(.3,.05,.07),GOLD,{p:[0,0,-.08],glow:.4}]];

/* ======== what foes suffer ======== */
const blind=e=>C.has(e,"ro_blind")||C.has(e,"ro_wrong");
/* how thick a head is at the height of its eyes: measured once for every kind of foe */
const HEADS=new Map();
function headR(e){const k=e.type||e.name;if(HEADS.has(k))return HEADS.get(k);const l=[],p=e.model.socket("head",new T.Vector3());e.model.root.traverse(o=>{const a=o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.geometry.attributes.position;if(!a)return;o.updateWorldMatrix(true,false);const n=Math.max(1,a.count/400|0);for(let i=0;i<a.count;i+=n){v3.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(Math.abs(v3.y-p.y)<.14){const d=Math.hypot(v3.x-p.x,v3.z-p.z);if(d<1.3)l.push(d)}}});l.sort((a,b)=>a-b);const q=l.length>12?NB.clamp(l[l.length*.62|0],.26,1.15):.36;HEADS.set(k,q);return q}
function strip(e,sec){const wide=!!e.boss,key=wide?"ro strip":"ro band",g=solid(key,wide?STRIP:BAND),x0=NB.hero.x,z0=NB.hero.z,big=e.boss?3:(headR(e)+.05)/.36;prop({dur:14,drop(){give(key,g)},update(dt,o){const on=e.alive&&!e.gone&&(sec?o.t<sec:blind(e));if(!on&&!o.off){o.off=o.t;sfx("paper",{pitch:1.4,vol:.4})}
  if(o.off){const q=(o.t-o.off)/.5;if(q>=1)return false;g.position.y-=1.6*dt;g.rotation.z+=4*dt;g.scale.setScalar(Math.max(.01,(1-q)*big));return}
  const v=v3,k=Math.min(1,o.t/.16);e.model.socket("head",v);if(wide){v.x+=sin(e.face)*.12;v.z+=cos(e.face)*.12;v.y+=e.boss?(e.h||3)*.2:.35}else if(big>2.4){v.x=e.x;v.z=e.z}
  g.position.set(lerp(x0,v.x,k),lerp(1.4,v.y+.05,k),lerp(z0,v.z,k));g.rotation.set(wide?-.35:.08,k<1?o.t*30:e.face,.08*sin(o.t*7));g.scale.set(big*(.4+.6*k),(wide?big:Math.min(1.5,Math.sqrt(big)))*(.4+.6*k),big*(.4+.6*k))}})}
[["ro_blind",{name:"Blinded",glyph:"eye",school:"steel",dur:3,stun:true,onApply:(e,s)=>{s.a=NB.rand(TAU);s.next=0;strip(e)}}],
 ["ro_wrong",{name:"Wrong Person",desc:"Hits its own friends.",glyph:"eye",school:"steel",dur:3,charm:true,onApply:e=>strip(e)}],
 ["ro_numb",{name:"Numb",desc:"35% slower, deals 30% less damage.",glyph:"bowl",school:"venom",dur:8,mods:{speed:.65,dealt:.7}}],
 ["ro_sharp",{name:"Sharpened",desc:"More critical blows and more grudge.",glyph:"twinblade",school:"steel",harmful:false,dur:6}]
].forEach(([i,d])=>NB.defStatus(i,d));

/* ======== her own side of it ======== */
const V={blind:3,sharp:6,crit:.3,numb:8,crawl:8,bite:95,pot:55,drink:26,coffin:220,visits:6,visit:110,bite2:2,knives:40,cleave:.4,body:6,copy:.35,burst:220,skin:70};
const TEA={id:"ro_tea",name:"Grandmother's Tea",school:"venom"},CUT={id:"ro_cut",name:"A Cut for a Cut",school:"steel"},SKIN={id:"ro_skin",name:"Old Skin",school:"hollow"};
NB.on("preDamage",e=>{const h=NB.hero;if(h&&h.cls==="rogue"&&e.critChance>0&&e.src===h&&C.has(h,"ro_sharp"))e.critChance+=V.crit});
let cntT=-9;NB.on("damage",e=>{const h=NB.hero;if(!h||h.cls!=="rogue"||e.src!==h||!R.direct(e)||!C.has(h,"ro_sharp"))return;
  if(R.slotOf(e)===0&&e.kind!=="second"&&cntT!==NB.time){cntT=NB.time;grudge(h,1)}
  if(NB.rank("rd6")&&e.crit&&(h.vars.sipT||0)<NB.time){h.vars.sipT=NB.time+.12;C.heal(h,h,5,{quiet:true});fx("burst",h.x,1.3,h.z,{school:"steel",n:6,speed:3,size:.13,up:3})}
  if(NB.rank("rd5")&&(h.vars.clvT||0)<NB.time){const t=e.tgt,l=C.circle("hero",t.x,t.z,2.8*area(h)).filter(q=>q!==t);if(l.length){h.vars.clvT=NB.time+.09;fx("slash",t.x-sin(h.face)*1.2,t.z-cos(h.face)*1.2,h.face,{school:"steel",len:3.4,arc:3,y:1.35,dir:NB.time*10%2<1?1:-1});sfx("stab",{pitch:1.4,vol:.4});for(const q of l)R.echo({id:"rd5"},q,e.amount*V.cleave,"steel")}}});
NB.system("rogue build",dt=>{const h=NB.hero;if(!h||h.cls!=="rogue"||!h.alive)return;
  for(const e of NB.ents)if(e.foe&&e.alive&&e.statuses.length){const s=C.has(e,"ro_blind");
    if(s&&!e.boss&&!e.fixed&&!e.air){if((s.next-=dt)<=0){s.next=NB.rand(.3,.7);s.a+=NB.rand(-1.5,1.5)}e.face=NB.turn(e.face,s.a,6*dt);const x=e.x+sin(e.face)*1.3*dt,z=e.z+cos(e.face)*1.3*dt;if(!C.blocked(x,z,e.r)&&C.onFloor(x,z,e.r)){e.x=x;e.z=z}else s.a+=2.4;e.moving=1.3}
    if(C.has(e,"ro_numb")&&(e.numT=(e.numT||0)-dt)<0){e.numT=.4;fx("burst",e.x,(e.h||1.8)*.8,e.z,{school:"venom",n:3,speed:.8,size:.15,up:.3})}}
  if(C.has(h,"ro_sharp")&&(h.vars.gls=(h.vars.gls||0)-dt)<0){h.vars.gls=.09;h.model.socket(h.vars.glh=h.vars.glh==="hand"?"weapon":"hand",v3);fx("burst",v3.x,v3.y,v3.z,{school:"steel",n:2,speed:.9,size:.13,up:.8})}},58);
/* one pot of tea on their heads */
function pour(h,x,z,ab,o={}){const g=o.pot||solid("ro pot",POT),r=3.3*area(h),mine=!o.pot;
  prop({dur:.95,drop(){if(mine)give("ro pot",g)},update(dt,q){const t=q.t,k=Math.min(1,t/.2),tip=paEase(paOne((t-.12)/.2))*(1-paOne((t-.62)/.16)),out=paOne((t-.78)/.17);if(mine){g.position.set(x-1.1,3.1+1.5*(1-k)*(1-k)+out*2,z);g.rotation.order="YXZ";g.rotation.set(1.15*tip,PI/2,0);g.scale.setScalar(1.55*k*(1-out)+.01)}else g.rotation.x=1.15*tip;
    if(t>.26&&t<.66&&(q.dr=(q.dr||0)-dt)<=0){q.dr=.035;fx("beam",x-.05,mine?3:2.7,z,x+NB.rand(-.15,.15),.1,z+NB.rand(-.15,.15),{school:"venom",w:.34,dur:.09});fx("burst",x,.3,z,{school:"venom",n:4,speed:5,size:.2,up:3})}}});
  C.after(.2,()=>sfx("water",{pitch:1.2}));C.after(.34,()=>{if(!h.alive)return;sfx("splash",{pitch:.9});fx("explode",x,z,r,{school:"venom",dur:.5});fx("ground",x,z,r*.85,{school:"venom",dur:o.stay||3});light(x,1.4,z,"venom",34,.35,9);shake(.14);
    for(const e of C.circle("hero",x,z,r)){C.status(e,"ro_numb",{dur:V.numb,src:h});if(o.dmg)hit(h,[e],o.dmg,ab,{kind:"second",school:"venom",stop:0,shake:.04,sfx:null});taint(h,e,2);if(o.drink){const n=tainted(e);C.after(.14,()=>{if(!e.alive)return;fx("column",e.x,e.z,{school:"venom",dur:.35,r:.5+.05*n});hit(h,[e],V.drink*n,ab,{kind:"second",school:"venom",heavy:true,stop:.02,shake:.12,sfx:["pop","hitHeavy"]})})}}});
}
/* the centipede of bones: it follows its own head over everybody */
const NJ=15,TR=90;
function crawl(h,aim,ab){
  const p=aim.clamp(3),sure=K.isTrue(h,ab),im=paMany("ro joints","ro joint",JOINT,NJ),g=solid("ro chead",CHEAD),tx=new Float32Array(TR),tz=new Float32Array(TR),tf=new Float32Array(TR);let n=0,x=h.x,z=h.z,f=aim.ang,run=0,tgt=null,seen=new Map(),tk=0;
  for(let i=0;i<TR;i++){tx[i]=x-sin(f)*i*.12;tz[i]=z-cos(f)*i*.12;tf[i]=f}
  sfx("bone",{pitch:.6,vol:1.2});sfx("root",{pitch:1.3});fx("explode",x+sin(f),z+cos(f),2,{school:"hollow",dur:.4});thump(x+sin(f),z+cos(f),"hollow",1.6,26);papers(10,x,z,{speed:5,dur:.8});
  prop({dur:V.crawl,drop(){give("ro joints",im);give("ro chead",g)},update(dt,o){if(!h.alive)return false;const t=o.t,end=V.crawl-t;
    if(!tgt||!tgt.alive||tgt.gone||(seen.get(tgt)||0)>NB.time){let b=null,m=1e9;for(const e of C.foesOf("hero")){const d=Math.hypot(e.x-x,e.z-z)+((seen.get(e)||0)>NB.time?9:0);if(d<m&&d<24){m=d;b=e}}tgt=b}
    const sp=9.5,want=tgt?Math.atan2(tgt.x-x,tgt.z-z)+.45*sin(t*9):f+1.4*dt*60*.05;f=NB.turn(f,want,(tgt&&(seen.get(tgt)||0)>NB.time?2.6:9)*dt);x+=sin(f)*sp*dt;z+=cos(f)*sp*dt;run+=sp*dt;
    if(Math.hypot(x-h.x,z-h.z)>17){f=Math.atan2(h.x-x,h.z-z)}
    while(run>=.12){run-=.12;for(let i=TR-1;i>0;i--){tx[i]=tx[i-1];tz[i]=tz[i-1];tf[i]=tf[i-1]}tx[0]=x;tz[0]=z;tf[0]=f}
    const up=Math.min(1,t*5),dn=Math.min(1,end*3);g.position.set(x,(.62+.16*sin(t*16))*up-1.4*(1-dn),z);g.rotation.set(-.12+.2*sin(t*20),f,.12*sin(t*13));g.scale.setScalar(1.25*area(h)*up);
    for(let i=0;i<NJ;i++){const j=Math.min(TR-1,4+i*4),k=1-i/NJ*.62;paPut(im,i,tx[j],(.5*k+.13*sin(t*16-i*.8))*up-1.4*(1-dn),tz[j],0,tf[j],.32*sin(t*22-i*1.1),1.15*k*area(h)*Math.min(1,Math.max(.01,t*9-i*.35)))}im.instanceMatrix.needsUpdate=true;
    if((tk-=dt)<=0){tk=.16;fx("ground",tx[20],tz[20],.7,{school:"steel",dur:1.2});fx("burst",x,.3,z,{school:"hollow",n:2,speed:2,size:.15,up:1.5})}
    if(t>.15)for(const e of C.foesOf("hero")){if((seen.get(e)||0)>NB.time||Math.hypot(e.x-x,e.z-z)>e.r+.75*area(h))continue;seen.set(e,NB.time+.85);sfx("bite",{pitch:1.2,vol:.7});fx("slash",e.x-sin(f),e.z-cos(f),f,{school:"hollow",len:1.9,arc:1.7,y:.9,heavy:true});hit(h,[e],V.bite,ab,{sure,kind:"second",heavy:true,knock:3,from:{x,z},stop:.012,shake:.1,sfx:"bone",each:q=>taint(h,q,V.bite2)})}}});
}
/* she calls on everybody, one after the other */
function visit(h,aim,ab){
  const c0=aim.dist<7?{x:aim.x??h.x+aim.dx*3,z:aim.z??h.z+aim.dz*3}:{x:h.x+aim.dx*4,z:h.z+aim.dz*4},sure=K.isTrue(h,ab),near=C.foesOf("hero").filter(e=>NB.dist(e,h)<8*area(h)||Math.hypot(e.x-c0.x,e.z-c0.z)<4.5*area(h)).sort((a,b)=>Math.hypot(a.x-c0.x,a.z-c0.z)-Math.hypot(b.x-c0.x,b.z-c0.z));
  sfx("paper");sfx("dash",{pitch:1.4,vol:.6});papers(14,h.x,h.z,{ref:h,r:1,dur:.4,y:1.1});C.status(h,"ro_gran",{dur:2.5,src:h});
  if(!near.length){travel(h,h.x+aim.dx*5,h.z+aim.dz*5,.22,{hide:true});return}
  const N=V.visits,GAP=.13;h.lock=Math.max(h.lock,N*GAP+.05);h.inv=Math.max(h.inv,N*GAP+.2);h.kx=h.kz=0;
  for(let i=0;i<N;i++)C.after(i*GAP+.03,()=>{if(!h.alive)return;const l=live(near);if(!l.length){h.lock=Math.min(h.lock,.08);return}const e=l[i%l.length],x0=h.x,z0=h.z,a=NB.ang(h,e)+(l.length<2?2.1:.5);const f=roBehind(h,e,a,.9);h.model.play(["attack1","attack2","attack3"][i%3],{dur:.24});fx("beam",x0,1,z0,h.x,1,h.z,{school:"hollow",w:.22,dur:.16});fx("trail",h,{school:"hollow",dur:.15});sfx("stab",{pitch:1+i*.1});
    for(const s of[-.5,.5])fx("slash",e.x-sin(f)*1.1,e.z-cos(f)*1.1,f+s,{school:s>0?"hollow":"steel",len:2.5,arc:1.6,y:1.1+s*.3,dir:s>0?1:-1,heavy:i===N-1});light(e.x,1.3,e.z,"hollow",20,.16,6);papers(3,e.x,e.z,{speed:5,dur:.6});
    hit(h,[e],V.visit,ab,{sure,interrupt:true,crit:C.has(h,"ro_maid")?.2:0,heavy:i===N-1,knock:2,stop:i===N-1?.05:.016,shake:i===N-1?.28:.12,sfx:i===N-1?["bone","hitHeavy"]:"stab",kind:i?"second":undefined,each:q=>taint(h,q,1)})});
}
/* the body gets up: a second Lady White Bone with paper skin */
function stand(h,aim,ab){
  const x=h.x,z=h.z,r=3.4*area(h),sure=K.isTrue(h,ab),v=h.vars;if(v.twin&&v.twin.alive&&!v.twin.gone)C.kill(v.twin,null);sfx("stealth");sfx("paper",{pitch:.8});sfx("clone",{pitch:.7});fx("burst",x,1,z,{school:"hollow",n:18,speed:4,size:.26,up:2});papers(12,x,z,{speed:4,dur:1});h.inv=Math.max(h.inv,.25);
  const m=NB.models.hero("rogue"),mm=m.rig&&m.rig.mat;if(mm)mm.userData.u.tint.value.setRGB(1.25,1.05,1.6);
  const e=v.twin=v.body=C.minion({name:"A Body",x,z,face:h.face,hp:45,maxHp:45,speed:8.5,ghost:true,r:.45,h:1.8,mass:20,dur:V.body,model:m,
    ai(q,dt){const t=C.nearest("hero",q.x,q.z,14);if(q.busy>0){q.busy-=dt;C.halt(q);return}if(!t){C.halt(q);return}const d=NB.dist(q,t)-t.r;q.face=NB.turn(q.face,NB.ang(q,t),12*dt);if(d>1.2)C.moveTo(q,t.x,t.z,Math.min(1,d));else C.halt(q)},
    onDeath(q){q.model.root.visible=false;sfx("paper",{pitch:.7});sfx("bone",{pitch:.7});fx("explode",q.x,q.z,r,{school:"hollow",dur:.4});light(q.x,1.3,q.z,"hollow",45,.35,9);papers(28,q.x,q.z,{speed:8,dur:1});if(h.alive)hit(h,C.circle("hero",q.x,q.z,r),V.burst,ab,{sure,knock:8,from:q,heavy:true,stop:.05,shake:.3,sfx:"hitHeavy",each:f=>taint(h,f,2)})}});
  C.status(h,"veil",{dur:2.5,src:h});C.status(h,"swift",{dur:1.2,src:h});for(const q of C.circle("hero",x,z,8))if(!q.boss)C.taunt(q,e,2.4);
}
/* whatever she does, the body does it too, from the other side */
function mimic(h,e){const b=h.vars.twin,t=e.tgt;if(!b||!b.alive||b.gone||(b.cut||0)>NB.time)return;const heavy=R.slotOf(e)===1;b.cut=NB.time+.1;b.busy=.25;const a=NB.ang(h,t);if(NB.dist(b,t)>3.4){fx("beam",b.x,1,b.z,t.x+sin(a)*1.3,1,t.z+cos(a)*1.3,{school:"hollow",w:.2,dur:.14});const p=spot(t.x+sin(a)*(t.r+1),t.z+cos(a)*(t.r+1),.4);b.x=p.x;b.z=p.z}b.face=NB.ang(b,t);b.model.play(heavy?"attack3":b.k=b.k==="attack1"?"attack2":"attack1",{dur:heavy?.5:.32});const am=e.amount*V.copy;
  C.after(.1,()=>{if(!t.alive||!b.alive)return;fx("slash",b.x,b.z,b.face,{school:"hollow",len:heavy?3:2.4,arc:heavy?2.4:1.6,y:1.1,dir:-1,heavy});R.echo({id:"rs3"},t,am,"hollow")})}
/* two more of her, for the length of one stab */
function shades(h,t,am){for(const s of[-1,1])C.after(.1+(s>0?.09:0),()=>{if(!t.alive||!h.alive)return;const a=h.face+s*2.1,g=solid("ro shade",()=>[...NB.kit.close.GOWN(),...[-1,1].map(q=>[cone(.05,.9,4),"#eef4f4",{p:[q*.5,1,.55],r:[PI/2,0,0],glow:.8}])]);sfx("stab",{pitch:.8+.1*s});
  prop({dur:.34,drop(){give("ro shade",g)},update(dt,o){const k=paOne(o.t/.12),u=paOne((o.t-.16)/.18),d=lerp(3.4,.9,k*k)-u*1.8;g.position.set(t.x-sin(a)*d,.12,t.z-cos(a)*d);g.rotation.set(.42*k,a,0);g.scale.setScalar(1.12*(1-u)+.01)}});
  C.after(.1,()=>{if(!t.alive)return;fx("slash",t.x-sin(a)*1.2,t.z-cos(a)*1.2,a,{school:"hollow",len:2.8,arc:2,y:1.15,dir:s,heavy:true});light(t.x,1.4,t.z,"hollow",30,.2,7);shake(.14);R.echo({id:"rs8"},t,am,"hollow")})})}
/* the two old ones come down on whoever is left */
function elders(h,t,am){[1,2].forEach((i,j)=>C.after(.2+j*.2,()=>{if(!h.alive)return;const x=t.x,z=t.z,m=solid("face"+i,FACE[i]),r=2.7*area(h);sfx("paper",{pitch:.7});prop({dur:.46,drop(){give("face"+i,m)},update(dt,o){const k=paOne(o.t/.16),q=paOne((o.t-.24)/.22);m.position.set(x,lerp(6,1.1,k*k*k),z);m.rotation.set(-.9+.5*k,.3*(j?1:-1),0);m.scale.setScalar(3.4*(1-q)*Math.min(1,o.t*12)+.01)}});
  C.after(.16,()=>{if(!h.alive)return;sfx("slam",{pitch:1.1-j*.15});sfx("bone",{pitch:.6});fx("explode",x,z,r,{school:"hollow",dur:.4});thump(x,z,"hollow",1.6,30);shake(.24);for(const e of C.circle("hero",x,z,r))R.echo({id:"rd8"},e,am,"hollow")})}))}
/* a coffin made to measure */
function bury(h,t){const x=t.x,z=t.z,a=NB.ang(h,t),b=solid("rocoffin",ROCOFFIN),l=solid("rolid",ROLID),r=2.3*area(h);sfx("doors",{pitch:1.5,vol:.7});
  prop({dur:1.7,drop(){give("rocoffin",b);give("rolid",l)},update(dt,o){const u=paEase(paOne(o.t/.18)),k=paOne((o.t-.24)/.12),q=paOne((o.t-1.35)/.3),y=-3.8*(1-u)-4*q*q,s=1.15*area(h);for(const[m,d,up]of[[b,.35,0],[l,-.32-3.1*(1-k*k),.5*(1-k)]]){m.position.set(x+sin(a)*d,y+(m===l?up:0),z+cos(a)*d);m.rotation.set(m===l?.5*(1-k)*u:0,a+PI,o.t>.4&&o.t<1.3?.03*sin(o.t*50):0);m.scale.setScalar(s)}}});
  C.after(.36,()=>{if(!h.alive)return;for(const e of C.circle("hero",x,z,r+.9))haul(e,x,z,.3,.5);sfx("stamp",{pitch:.7,vol:1.2});sfx("slam",{pitch:.85});fx("ring",x,z,r*1.4,{school:"hollow",dur:.36});thump(x,z,"hollow",1.8,36);hit(h,C.circle("hero",x,z,r),V.coffin,{id:"ro_bury",name:"A Coffin in Your Size",school:"hollow"},{kind:"proc",heavy:true,stop:.04,shake:.3,sfx:"hitHeavy",each:e=>C.control(e,"stun",1.5,{src:h})})})}

NB.builds.rogue={
skills:[
 {id:"ro_blind",kind:"control",name:"Nothing to See",icon:{glyph:"eye",school:"steel"},school:"steel",cd:14,range:7,lock:.44,wind:.18,move:.3,anim(h){sfx("paper",{pitch:1.1});K.gather(h,"steel",.18);return"ro_blow"},
  desc:`Paper sticks to the eyes of all foes in front, who stumble about blind for ${V.blind} seconds.\nKings only stagger.`,
  use(h,aim){const a=aim.ang,L=7.5*area(h),wrong=NB.rank("rs6");sfx("gust",{pitch:1.4,vol:.7});sfx("ctlHold",{pitch:.84});for(let i=0;i<4;i++){const d=1.4+i*1.6;papers(5,h.x+sin(a)*d,h.z+cos(a)*d,{speed:4,dur:.7,spread:.5+i*.5,y:1.2})}fx("slash",h.x,h.z,a,{school:"gale",len:L*.85,arc:1.7,y:1.1,dir:1});fx("ring",h.x+sin(a)*3.4,h.z+cos(a)*3.4,3,{school:"gale",dur:.35});light(h.x+sin(a)*2,1.6,h.z+cos(a)*2,"gale",30,.25,9);shake(.14);
   for(const e of C.cone("hero",h.x,h.z,a,1.75,L)){C.after(.03+NB.dist(e,h)*.022,()=>{if(!e.alive||e.gone)return;const s=C.control(e,wrong?"ro_wrong":"ro_blind",V.blind,{src:h});if(!s)return;C.interrupt(e,true);sfx("paper",{pitch:.7,vol:.6});fx("burst",e.x,(e.h||1.8)*.85,e.z,{school:"steel",n:8,speed:3,size:.16,up:1});if(e.boss)strip(e,.9)})}}},
 {id:"ro_sharp",kind:"self",name:"Sharpened on a Rib",icon:{glyph:"twinblade",school:"steel"},school:"steel",cd:16,range:0,lock:.5,wind:.3,move:.6,keepFace:true,
  anim(h){[.09,.25].forEach((t,i)=>C.after(t,()=>{sfx("hitSteel",{pitch:1.5+i*.2});fx("burst",h.x+sin(h.face)*.5,1.25,h.z+cos(h.face)*.5,{school:"steel",n:14,speed:7,size:.14,up:2})}));const g=solid("ro ribbit",RIBBIT);prop({dur:.5,drop(){give("ro ribbit",g)},update(dt,o){const k=Math.min(1,o.t*9),q=paOne((o.t-.36)/.14);g.position.set(h.x+sin(h.face)*.55,1.2+.1*sin(o.t*30),h.z+cos(h.face)*.55);g.rotation.set(0,h.face,.6+.2*sin(o.t*24));g.scale.setScalar(1.3*k*(1-q)+.01)}});return"ro_whet"},
  desc:`You vanish, and for ${V.sharp} seconds your blows are ${V.crit*100}% more likely to be critical and light cuts give 2 points of grudge.`,
  use(h){sfx("selfRush",{pitch:1.16});sfx("stealth",{pitch:1.1});papers(12,h.x,h.z,{speed:4,dur:.8});fx("ring",h.x,h.z,2.2,{school:"hollow",dur:.35});for(const s of[-1,1])fx("beam",h.x+cos(h.face)*s*.4,1,h.z-sin(h.face)*s*.4,h.x+cos(h.face)*s*2.2,1.9,h.z-sin(h.face)*s*2.2,{school:"hollow",w:.3,dur:.2});light(h.x,1.5,h.z,"hollow",44,.3,8);fx("aura",h,{school:"hollow",dur:V.sharp,r:1});C.status(h,"ro_sharp",{dur:V.sharp,src:h});C.status(h,"veil",{dur:2,src:h})}},
 {id:"ro_tea",kind:"weaken",name:"Grandmother's Tea",icon:{glyph:"bowl",school:"venom"},school:"venom",cd:14,range:8,lock:.46,wind:.16,move:.4,anim(h){sfx("tock",{pitch:1.6});return"ro_pour"},
  desc:`She pours for all foes around one spot, who are 35% slower and deal 30% less damage for ${V.numb} seconds.\nIt also poisons them twice.`,
  use(h,aim,ab){const p=aim.clamp(8),drink=NB.rank("rp6");sfx("foeSlow",{pitch:1.15});if(!NB.rank("rp5"))return pour(h,p.x,p.z,ab,{drink});
   const g=solid("ro pot",POT),x=p.x,z=p.z;let n=0,nx=0;fx("ring",x,z,3.3*area(h),{school:"venom",dur:.4});prop({dur:6.4,drop(){give("ro pot",g)},update(dt,o){if(!h.alive)return false;const k=Math.min(1,o.t/.2),out=paOne((o.t-6.1)/.3);g.position.set(x-1.1,2.9+.14*sin(o.t*3)+1.5*(1-k)*(1-k)+out*2,z);g.rotation.order="YXZ";g.rotation.y=PI/2;g.scale.setScalar(1.55*k*(1-out)+.01);if(o.t>=nx&&n<4){nx=o.t+1.5;pour(h,x,z,ab,{pot:g,dmg:n?V.pot:0,stay:1.6});n++}}})}}
],
paths:[
 {id:"poison",name:"Slow Poison",glyph:"vial",school:"venom",line:"Nobody falls at once. Everybody falls."},
 {id:"knives",name:"Too Many Knives",glyph:"twinblade",school:"steel",line:"One cut is an accident. Forty are a decision."},
 {id:"shade",name:"Count Her Again",glyph:"mask",school:"hollow",line:"You see one of her. That is the mistake."}],
nodes:[
 /* ---- 1: poison ---- */
 {id:"rp1",path:0,row:1,name:"A Drop More",icon:{glyph:"drop",school:"venom"},max:2,v:{a:[.4,.3]},desc:"Your poison deals {a%} more damage.",on:{preDamage(e,v){if(e.src===NB.hero&&e.kind==="dot"&&e.school==="venom")e.amount*=1+v.a}}},
 {id:"rp2",path:0,row:1,name:"It Runs in the Family",icon:{glyph:"skull",school:"venom"},max:1,desc:"A foe that falls gives its poison to all foes nearby.",on:{damage(e){const h=NB.hero,t=e.tgt;if(t.hp>0||!t.alive||!R.foe(t))return;const n=tainted(t);if(!n)return;let k=0;for(const q of C.circle("hero",t.x,t.z,5*area(h)))if(q!==t&&q.alive&&k++<8){fx("beam",t.x,1,t.z,q.x,1.1,q.z,{school:"venom",w:.18,dur:.22});taint(h,q,n)}if(k){sfx("splash",{pitch:1.4,vol:.6});fx("explode",t.x,t.z,1.8,{school:"venom",dur:.35})}}}},
 {id:"rp3",path:0,row:2,slot:4,name:"The Bone Centipede",icon:{glyph:"bone",school:"venom"},max:1,desc:`Money for the Dead becomes The Bone Centipede: it runs over foes for ${V.crawl} seconds, and each bite deals ${num(V.bite)} damage and poisons twice.`,
  change(ab){ab.name="The Bone Centipede";ab.icon={glyph:"bone",school:"venom"};ab.desc=`Calls a centipede of bones that runs over foes for ${V.crawl} seconds.\nEach bite deals ${num(V.bite)} damage and poisons twice.`;ab.use=crawl}},
 {id:"rp4",path:0,row:2,name:"Weak Knees",icon:{glyph:"foot",school:"venom"},max:2,v:{a:[.12,.1]},desc:"Poisoned foes deal {a%} less damage.",on:{preDamage(e,v){if(e.tgt===NB.hero&&e.src&&e.src.team==="foe"&&tainted(e.src))e.amount*=1-v.a}}},
 {id:"rp5",path:0,row:3,pick:"a",slot:8,name:"There Is More",icon:{glyph:"pot",school:"venom"},max:1,desc:`The teapot stays and pours three more times, each for ${num(V.pot)} damage and 2 poison.`,change(ab){ab.desc=`She pours for all foes around one spot, who are 35% slower and deal 30% less damage for ${V.numb} seconds.\nThe pot pours three more times for ${num(V.pot)} damage.`}},
 {id:"rp6",path:0,row:3,pick:"a",slot:8,name:"Drink Up",icon:{glyph:"bowl",school:"hollow"},max:1,desc:`Grandmother's Tea also deals ${num(V.drink)} damage for each poison on a foe.`,change(ab){ab.desc=`She pours for all foes around one spot, who are 35% slower and deal 30% less damage for ${V.numb} seconds.\nEach poison on them deals ${num(V.drink)} damage at once.`}},
 {id:"rp7",path:0,row:4,name:"To the Last Drop",icon:{glyph:"dagger",school:"venom"},max:1,desc:"Down to the Marrow no longer uses up the poison and gives as much of it to all foes nearby.",
  form:{HHH:old=>({desc:`One deep stab for ${num(RO.HHH)}, and ${num(RO.per)} more for each poison.\nThe poison stays, and foes nearby get as much of it.`,use(h,q,ab,c){const l=K.roFront(h,q,1.9,3.2);let t=l.includes(c.target)?c.target:null;if(!t)for(const e of l)if(!t||tainted(e)>tainted(t))t=e;const n=t?tainted(t):0;old.use(h,q,ab,c);if(!n)return;C.after(.08,()=>{const m=C.circle("hero",t.x,t.z,4.2*area(h));sfx("splash",{pitch:.8});fx("ring",t.x,t.z,4.2*area(h),{school:"venom",dur:.4});for(const e of m){if(e!==t)fx("beam",t.x,1,t.z,e.x,1.1,e.z,{school:"venom",w:.2,dur:.2});taint(h,e,Math.max(0,n-(e===t?0:0)))}})}})}},
 {id:"rp8",path:0,row:5,name:"A Coffin in Your Size",icon:{glyph:"crown",school:"venom"},max:1,desc:`When a foe has 8 poison, a coffin shuts on it for ${num(V.coffin)} damage and stuns it for 1.5 seconds, once every 6 seconds.`,on:{status(e,v,b){const t=e.tgt;if(e.s.id!=="venom"||!R.foe(t)||e.s.stacks<8||!R.ready(b,6))return;bury(NB.hero,t)}}},
 /* ---- 2: knives ---- */
 {id:"rd1",path:1,row:1,name:"Steady Hands",icon:{glyph:"hand",school:"steel"},max:2,v:{a:[.25,.15]},desc:"Light attacks deal {a%} more damage.",mods(m,v){m.slot[0]+=v.a}},
 {id:"rd2",path:1,row:1,name:"Lucky Blades",icon:{glyph:"star",school:"steel"},max:1,desc:"Every critical light cut gives one more point of grudge.",on:{damage(e,v,b){if(e.crit&&R.direct(e)&&R.slotOf(e)===0&&R.ready(b,.08))grudge(NB.hero,1)}}},
 {id:"rd3",path:1,row:2,slot:3,name:"House Calls",icon:{glyph:"door",school:"steel"},max:1,desc:`Scatter Like Paper becomes House Calls: she flies from foe to foe and cuts ${V.visits} times for ${num(V.visit)} damage, and nothing can hit her.`,
  change(ab){ab.name="House Calls";ab.icon={glyph:"door",school:"steel"};ab.lock=.3;ab.range=7;ab.desc=`Flies from foe to foe and cuts ${V.visits} times for ${num(V.visit)} damage.\nInterrupts them. Nothing can hit you, and the next hit after it misses.`;ab.use=visit}},
 {id:"rd4",path:1,row:2,name:"A Cut for a Cut",icon:{glyph:"shield",school:"steel"},max:2,v:{a:[45,35]},desc:"Whoever hits you takes {a#} damage and gives you a point of grudge.",on:{damage(e,v,b){const h=NB.hero,s=e.src;if(e.tgt!==h||!s||!s.alive||s.team!=="foe"||e.kind==="dot"||!R.ready(b,.25))return;grudge(h,1);C.after(.06,()=>{if(!s.alive||!h.alive||NB.dist(s,h)>12)return;fx("beam",h.x,1.2,h.z,s.x,1.1,s.z,{school:"steel",w:.2,dur:.14});hit(h,[s],v.a,CUT,{kind:"proc",stop:0,shake:.08,sfx:"stab"})})}}},
 {id:"rd5",path:1,row:3,pick:"a",slot:7,name:"Both Edges",icon:{glyph:"fan",school:"steel"},max:1,desc:"While you are sharpened, every blow also cuts the foes around its target for 40% of its damage.",change(ab){ab.desc+="\nEvery blow also cuts the foes around its target for 40%."}},
 {id:"rd6",path:1,row:3,pick:"a",slot:7,name:"Sweet and Sharp",icon:{glyph:"heart",school:"steel"},max:1,desc:"While you are sharpened, every critical blow heals you for 5.",change(ab){ab.desc+="\nEvery critical blow heals you for 5."}},
 {id:"rd7",path:1,row:4,name:"Scissors on the Loose",icon:{glyph:"wind"in NB.kit.ui.GL?"wind":"wave",school:"steel"},max:1,desc:`Scissors also throws both blades, which hit for ${num(V.knives)} on the way out and again on the way back.`,
  form:{LLLL:old=>({desc:`Both blades close at once: ${num(70)} damage and two points of grudge.\nThen they fly out and back for ${num(V.knives)} each way.`,use(h,q,ab,c){old.use(h,q,ab,c);const im=paMany("ro knives","ro knife",KNIFE,2),x=h.x,z=h.z,L=7*area(h),got=[new Set(),new Set(),new Set(),new Set()];sfx("swing",{pitch:1.4});prop({dur:.74,drop(){give("ro knives",im)},update(dt,o){const k=o.t/.72,u=sin(Math.min(1,k)*PI),bk=k>.5;for(let i=0;i<2;i++){const s=i?1:-1,a=q.ang+s*(.34+.35*sin(k*TAU)),X=lerp(x,h.x,k)+sin(a)*L*u,Z=lerp(z,h.z,k)+cos(a)*L*u;paPut(im,i,X,1.05,Z,0,o.t*26*s,PI/2,1.25*Math.min(1,o.t*20));const st=got[i+(bk?2:0)],m=C.circle("hero",X,Z,.9*area(h)).filter(e=>!st.has(e));if(m.length){m.forEach(e=>st.add(e));fx("slash",X,Z,o.t*26,{school:"steel",len:1.6,arc:2.6,y:1.05});hit(h,m,V.knives,ab,{kind:"second",stop:0,shake:.05,sfx:"stab",each:e=>taint(h,e,1)})}}im.instanceMatrix.needsUpdate=true}})}})}},
 {id:"rd8",path:1,row:5,name:"Three Against One",icon:{glyph:"crown",school:"steel"},max:1,v:{a:[.25,0]},desc:"A heavy blow with 5 points of grudge is followed by the Grandmother and the Grandfather, who each strike for {a%} of its damage.",on:{damage(e,v,b){const h=NB.hero;if(!R.direct(e)||R.slotOf(e)!==1||e.kind==="second"||!(h.vars.fin>1.99)||!R.ready(b,.6))return;elders(h,e.tgt,e.amount*v.a)}}},
 /* ---- 3: shadows ---- */
 {id:"rs1",path:2,row:1,name:"Where It Itches",icon:{glyph:"dagger",school:"hollow"},max:2,v:{a:[.14,.1]},desc:"Blows from behind deal {a%} more damage.",on:{preDamage(e,v){const h=NB.hero,t=e.tgt;if(R.direct(e)&&Math.abs(NB.wrap(NB.ang(t,h)-t.face))>1.75)e.amount*=1+v.a}}},
 {id:"rs2",path:2,row:1,name:"Gone Already",icon:{glyph:"smoke",school:"hollow"},max:1,desc:"When a foe falls you vanish for 1.5 seconds, once every 4 seconds.",on:{death(e,v,b){const h=NB.hero;if(!R.foe(e.ent)||!R.ready(b,4))return;C.after(.12,()=>{if(!h.alive)return;C.status(h,"veil",{dur:1.5,src:h});sfx("stealth",{pitch:1.2});papers(8,h.x,h.z,{speed:3,dur:.7});fx("burst",h.x,1,h.z,{school:"hollow",n:10,speed:3,size:.22,up:2})})}}},
 {id:"rs3",path:2,row:2,slot:2,name:"The Body Gets Up",icon:{glyph:"mask",school:"hollow"},max:1,desc:`Leave a Body Behind becomes The Body Gets Up: for ${V.body} seconds it fights beside you, repeats your cuts for ${V.copy*100}% of their damage and then bursts.`,
  change(ab){ab.name="The Body Gets Up";ab.icon={glyph:"mask",school:"hollow"};ab.desc=`Vanish. The body you leave gets up and repeats your cuts for ${V.copy*100}%.\nAfter ${V.body} seconds it bursts for ${num(V.burst)} damage.`;ab.use=stand},on:{damage(e){if(R.direct(e)&&e.kind!=="second"&&R.slotOf(e)<2)mimic(NB.hero,e)}}},
 {id:"rs4",path:2,row:2,name:"She Has Done This Before",icon:{glyph:"heart",school:"hollow"},max:2,v:{a:[.15,.15]},desc:"Once on every map a body falls in your place when a blow would kill you, and you vanish with {a%} of your health.",on:{lethal(l,v,b){const h=NB.hero,n=NB.game.node;if(l.prevent||b.node===n)return;b.node=n;l.prevent=true;h.hp=Math.max(1,h.maxHp*v.a);h.inv=Math.max(h.inv,1.2);sfx("bone",{pitch:.6});sfx("stealth");sfx("glassBreak",{pitch:.7,vol:.6});roBody(h,h.x,h.z,h.face,.9,V.skin,3,SKIN);C.status(h,"veil",{dur:2.5,src:h});C.status(h,"swift",{dur:2,src:h});papers(26,h.x,h.z,{speed:7,dur:1.1});light(h.x,1.5,h.z,"hollow",60,.5,12);shake(.4)}}},
 {id:"rs5",path:2,row:3,pick:"a",slot:6,name:"Not Looking",icon:{glyph:"eye",school:"hollow"},max:1,v:{a:[.4,0]},desc:"Foes blinded by Nothing to See take {a%} more damage from your blows.",on:{preDamage(e,v){if(R.direct(e)&&blind(e.tgt))e.amount*=1+v.a}},change(ab){ab.desc+="\nBlind foes take 40% more damage from your blows."}},
 {id:"rs6",path:2,row:3,pick:"a",slot:6,name:"The Wrong Person",icon:{glyph:"fist",school:"glass"},max:1,desc:"Foes blinded by Nothing to See hit each other.",change(ab){ab.desc=`Paper sticks to the eyes of all foes in front, who hit each other for ${V.blind} seconds.\nKings only stagger.`}},
 {id:"rs7",path:2,row:4,name:"Old Skin",icon:{glyph:"cloak",school:"hollow"},max:1,desc:`Your dash leaves a skin behind that bursts for ${num(V.skin)} damage and poisons twice.`,on:{dash(e){const h=e.h||NB.hero;roBody(h,h.x,h.z,h.face,.5,V.skin,3,SKIN)}}},
 {id:"rs8",path:2,row:5,name:"Two More of Her",icon:{glyph:"crown",school:"hollow"},max:1,v:{a:[.5,0]},desc:"Your first blow out of hiding is struck by two shadows as well, each for {a%} of its damage.",on:{damage(e,v,b){const h=NB.hero;if(!R.direct(e)||!(h.vars.ambT>NB.time)||!R.ready(b,.8))return;h.vars.ambT=0;shades(h,e.tgt,e.amount*v.a)}}}
]};
})();
