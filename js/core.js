/* The Eighty-First Trial: core. Namespace, maths, events, save, input, main loop. */
"use strict";
window.NB={};
(function(){
const TAU=Math.PI*2;
Object.assign(NB,{
  TAU,time:0,dt:0,
  clamp:(v,a,b)=>v<a?a:v>b?b:v, lerp:(a,b,k)=>a+(b-a)*k,
  damp:(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt)),
  rand:(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),
  irand:(a,b)=>Math.floor(a+Math.random()*(b-a+1)),
  pick:a=>a[Math.floor(Math.random()*a.length)], chance:p=>Math.random()<p,
  shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  dist:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
  /* angles: 0 faces +z (towards the camera); direction = (sin a, cos a) */
  ang:(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),
  wrap(a){while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a},
  turn(a,b,max){const d=NB.wrap(b-a);return a+NB.clamp(d,-max,max)},
  rng(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
});

/* damage schools and their colours, used by fx, ui and icons */
NB.SCHOOLS={
  steel:{name:"Iron",c:"#e9e2d0",d:"#8b8578"}, ember:{name:"Fire",c:"#ff8a3c",d:"#a8301a"},
  rime:{name:"Water",c:"#9fe6ee",d:"#2c7f99"},   glass:{name:"Jade",c:"#c4efcf",d:"#3f8a6c"},
  radiant:{name:"Dharma",c:"#ffe08a",d:"#b9822b"}, hollow:{name:"Yin",c:"#b58cff",d:"#4a2b80"},
  venom:{name:"Poison",c:"#b9e04e",d:"#4f7a1f"}, verdant:{name:"Wood",c:"#7fdc9a",d:"#24734f"},
  spirit:{name:"Qi",c:"#7fd6c2",d:"#256b66"}, gale:{name:"Wind",c:"#d5ecff",d:"#5b86b5"}
};
/* whose fire is it? The heroes' own fire burns blue with pale gold tips, so that nobody takes it for the red ground of the foes.
   Same school in the rules, another paint: not listed among the schools, only looked up by the effects */
Object.defineProperty(NB.SCHOOLS,"ownfire",{value:{name:"Fire",c:"#58a6ff",d:"#1d3fa8"}});
const ownO=o=>o&&o.school==="ember"?Object.assign({},o,{school:"ownfire"}):o;
/* the effects as the heroes call them */
NB.ownFx=(k,a)=>{for(let i=a.length-1;i>=0;i--){const o=a[i];if(o&&typeof o==="object"&&o.school==="ember"&&!o.hp){a=a.slice();a[i]=ownO(o);break}}return a};
NB.ownSchool=s=>s==="ember"?"ownfire":s;
/* loot and boon rarity, lowest first */
NB.RARITY=[{id:"worn",name:"Common",c:"#b9ad98"},{id:"fine",name:"Fine",c:"#5cc7b2"},{id:"storied",name:"Rare",c:"#f08a7a"},{id:"oathbound",name:"Heavenly",c:"#ffd35c"}];

/* damage and health are shown as they are. The scale: light blows two digits, heavy blows and skills three, the ultimate four */
NB.NUM=1;NB.n=v=>Math.round(v*NB.NUM).toString().replace(/\B(?=(\d{3})+$)/g,",");

/* events: persistent (on) and per run (runOn, removed when a run ends) */
const subs={};
NB.on=(e,f,run)=>{(subs[e]=subs[e]||[]).push({f,run:!!run});return f};
NB.runOn=(e,f)=>NB.on(e,f,true);
NB.off=(e,f)=>{if(subs[e])subs[e]=subs[e].filter(s=>s.f!==f)};
NB.clearRunSubs=()=>{for(const e in subs)subs[e]=subs[e].filter(s=>!s.run)};
NB.emit=(e,d)=>{const l=subs[e];if(l)for(const s of l.slice()){try{s.f(d)}catch(x){NB.fail(x,"event "+e)}}return d};
const seen={};
NB.errors=[];
NB.fail=(x,where)=>{const k=where+":"+(x&&x.message);if(!seen[k]){seen[k]=1;NB.errors.push(k+"\n"+(x&&x.stack||""));console.error(where,x)}};
addEventListener("error",e=>NB.fail(e.error||e,"window"));

/* save */
/* growth: what deaths and wins leave behind. lessons {id:level}, owed: lessons still to choose, offer: the three on the table,
   news: what the next journey shows as new, level: chosen trial level, open: highest one open, road: merit so far on the current road */
const KEY="trial81.v1",blank=()=>({growth:{deaths:0,lessons:{},owed:0,offer:null,last:[],news:[],level:0,open:0,road:null,cut:0},shards:0,vigil:{},build:null,lastClass:"warrior",seen:{},stats:{runs:0,wins:0,kills:0,bestDepth:0,byClass:{}},options:{music:.6,sfx:.8,shake:1,vibration:true,quality:"high",numbers:true,lock:true,auto:true}});
const fill=s=>{const b=blank();return Object.assign(b,s,{options:Object.assign(b.options,s.options),stats:Object.assign(b.stats,s.stats),growth:Object.assign(b.growth,s.growth||{open:s.stats&&s.stats.wins>0?1:0})})};
NB.save=blank();
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)NB.save=fill(s)}catch(e){}
NB.persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(NB.save))}catch(e){}};
NB.resetSave=()=>{NB.save=blank();NB.persist()};
/* progress as a text for a file, and back. The browser, the web page and the program each keep their own progress: the file carries it over */
NB.saveText=()=>JSON.stringify({game:"trial81",save:NB.save});
NB.loadText=t=>{try{const o=JSON.parse(t),s=o&&o.game==="trial81"&&o.save;if(!s||typeof s!=="object"||!s.stats||/[<>]/.test(t))return false;NB.save=fill(s);NB.persist();return true}catch(e){return false}};
/* the program around the game (app/preload.js), missing in a browser: full() full(v) quit() coffee */
NB.app=window.NBApp||null;

/* input. slots 0..5 are the action bar, 6 7 8 the three skills that come from the build: control, own strength, weaker foes */
const down={},hit={};
const MAP={Digit1:2,KeyQ:2,Digit2:3,KeyE:3,Digit3:4,KeyR:4,Digit4:5,KeyF:5,KeyZ:6,KeyX:7,KeyC:8};
NB.KEYLABEL=["LMB","RMB","Q","E","R","F","Z","X","C"];
/* what to print for a slot (0 to 8) or for dash, lock, pause, ok, back: for the device in use, or for the one asked for ("keys", "pad") */
const LABEL={keys:Object.assign({dash:"Space",lock:"Tab",combos:"V",pause:"Esc",ok:"Enter",back:"Esc"},NB.KEYLABEL),pad:{0:"X",1:"Y",2:"LT",3:"RB",4:"RT",5:"LB",6:"A",7:"\u25c4",8:"\u25ba",dash:"B",lock:"RS",combos:"Back",pause:"Start",ok:"A",back:"B"}};
NB.keyLabel=(slot,dev)=>LABEL[dev||I.device][slot]||"";
const I=NB.input={mx:innerWidth/2,my:innerHeight/2,move:{x:0,z:0},aim:{x:0,z:1},slot:[0,0,0,0,0,0,0,0,0],pressed:[0,0,0,0,0,0,0,0,0],count:[0,0,0,0,0,0,0,0,0],dash:0,pad:false,
  device:"keys",padAim:null,
  clear(){for(const k in down)down[k]=0;I.slot.fill(0);I.pressed.fill(0);I.dash=0;P.own.fill(0)},
  update(){
    let x=(down.KeyD||down.ArrowRight?1:0)-(down.KeyA||down.ArrowLeft?1:0),z=(down.KeyS||down.ArrowDown?1:0)-(down.KeyW||down.ArrowUp?1:0);
    if(I.pad&&(P.x||P.z)){x=P.x;z=P.z}
    const l=Math.hypot(x,z);I.move.x=l>1?x/l:x;I.move.z=l>1?z/l:z;
  }};
/* the device in use: "keys" (keyboard and mouse) or "pad". Everybody who prints a key listens to the event "device" */
const setDev=d=>{I.pad=d==="pad";if(I.device===d)return;I.device=d;if(I.pad){const h=NB.hero;if(h)I.padAim={x:Math.sin(h.face),z:Math.cos(h.face)}}else P.free();NB.emit("device",d)};

/* ---- gamepad. Read once per frame, also while the world stands still. A screen is open: the event "pad" {k,rep} with
   k = up down left right a b x y lb rb start; otherwise the buttons go to the action bar. The pad that is moved or pressed first is
   the active one; another one takes over after the first has rested for two seconds ---- */
const P={i:-1,id:"",x:0,z:0,own:[0,0,0,0,0,0,0,0,0],by:{},flick:0,rest:0,aimT:9,dir:"",dirT:0,menu:false,lockT:0,
  free(){for(let i=0;i<9;i++)if(P.own[i]){P.own[i]=0;I.slot[i]=0}P.x=P.z=0;P.lockT=0;P.by={}}};
const mem={},SLOT={x:0,y:1,lt:2,rb:3,rt:4,lb:5,left:7,right:8};
const learned=i=>{const a=NB.hero&&NB.hero.abs&&NB.hero.abs[i];return!!a&&!a.locked};
/* which button and which axis does what. Pads without the standard mapping: buttons in the usual order, sticks found by where their axes rest */
function learn(g){
  const n=g.buttons.length,a=g.axes,std=g.mapping==="standard",still=i=>i<a.length&&Math.abs(a[i])<.35,hat=!std&&a.length>=10&&Math.abs(a[9])>1.05,big=std||n>=10;
  return{id:g.id,was:{},hat,cross:!std&&!hat&&a.length>=8?[6,7]:null,right:std?[2,3]:hat?[2,5]:still(2)&&still(3)?[2,3]:still(3)&&still(4)?[3,4]:null,
    b:{a:0,b:1,x:2,y:3,lb:4,rb:5,lt:6,rt:big||n===9?7:-1,start:big?9:n-1,back:big?8:-1,rs:n>=12?11:-1,up:n>=16?12:-1,down:n>=16?13:-1,left:n>=16?14:-1,right:n>=16?15:-1}};
}
function read(g,m){
  const q={},ax=i=>g.axes[i]||0;for(const k in m.b){const b=g.buttons[m.b[k]];q[k]=!!b&&(b.pressed||b.value>.35);
    /* the two triggers are skills: a finger that only rests on one casts nothing, and one pull counts once */
    if(b&&(k==="lt"||k==="rt")&&b.value>0&&b.value<1)q[k]=b.value>(m.was[k]?.15:.4)}
  if(m.hat){const v=ax(9);if(v<1.05&&v>-1.05){const h=Math.round((v+1)*3.5)%8;q.up=q.up||h===7||h===0||h===1;q.right=q.right||h>0&&h<4;q.down=q.down||h>2&&h<6;q.left=q.left||h>4&&h<8}}
  if(m.cross){const h=ax(m.cross[0]),v=ax(m.cross[1]);q.left=q.left||h<-.5;q.right=q.right||h>.5;q.up=q.up||v<-.5;q.down=q.down||v>.5}
  const r=m.right;return{q,lx:ax(0),ly:ax(1),rx:r?ax(r[0]):0,ry:r?ax(r[1]):0};
}
function pollPad(dt){
  let all=[];try{all=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected!==false&&g.axes.length>1&&g.buttons.length>7):[]}catch(x){}
  let act=all.find(g=>g.index===P.i&&g.id===P.id)||null;
  if(P.i>=0&&!act){P.i=-1;P.free();if(I.device==="pad"){setDev("keys");NB.emit("padlost")}}
  if(!all.length)return;
  P.rest+=dt;let S=null,M=null;
  for(const g of all){
    let m=mem[g.index];if(!m||m.id!==g.id)m=mem[g.index]=learn(g);const r=read(g,m);m.now=r;m.push=false;for(const k in r.q)if(r.q[k]&&!m.was[k])m.push=true;
    if(m.push||Math.hypot(r.lx,r.ly)>.55||Math.hypot(r.rx,r.ry)>.55){if(!act||act!==g&&P.rest>2&&m.push){act=g;P.i=g.index;P.id=g.id;P.free()}if(act===g){P.rest=0;setDev("pad");if(m.push)dispatchEvent(new Event("touchend"))/* wakes the sound */}}
  }
  if(act){M=mem[act.index];S=M.now}
  const menu=!!(NB.ui&&NB.ui.menuOpen&&NB.ui.menuOpen()),turn=menu!==P.menu;if(turn){P.menu=menu;P.free()}
  if(S&&I.device==="pad"){
    const q=S.q,edge=k=>q[k]&&!M.was[k],L=Math.hypot(S.lx,S.ly),R=Math.hypot(S.rx,S.ry);
    /* direction for menus: d-pad first, then the stick with a wide gate so that it does not flicker */
    let d=q.up?"up":q.down?"down":q.left?"left":q.right?"right":L>(P.dir?.38:.55)?Math.abs(S.lx)>Math.abs(S.ly)*1.15?S.lx<0?"left":"right":S.ly<0?"up":"down":"";
    if(turn){P.dir=d;P.dirT=1e9}      /* a stick still pushed from the fight does not move the focus */
    if(menu){
      if(d!==P.dir){P.dir=d;P.dirT=.35;if(d)NB.emit("pad",{k:d,rep:false})}else if(d&&(P.dirT-=dt)<=0){P.dirT=.12;NB.emit("pad",{k:d,rep:true})}
      for(const k of["a","b","x","y","lb","rb","start","back"])if(edge(k))NB.emit("pad",{k,rep:false});
    }else{
      P.dir=d;const m=L>.25?NB.clamp((L-.25)/.6,.15,1)/L:0;P.x=S.lx*m;P.z=S.ly*m;if(!m&&M.b.rt<0){P.x=(q.right?1:0)-(q.left?1:0);P.z=(q.down?1:0)-(q.up?1:0)}
      /* aim: a blow goes where the left stick points. The right stick aims elsewhere for as long as it is pushed */
      P.aimT+=dt;I.padHow=R>.3?"aim":P.x||P.z?"walk":"";if(R>.3){I.padAim={x:S.rx/R,z:S.ry/R};P.aimT=0}else if((P.x||P.z)&&P.aimT>.12){const l=Math.hypot(P.x,P.z);I.padAim={x:P.x/l,z:P.z/l}}
      /* the layout: X light, Y heavy, B dash, LB the gourd (ultimate), LT RB RT the three skills in the order of the action bar, one button each,
         A, d-pad left and right the three skills of the build (A dashes as long as there is none),
         right stick pressed locks on and lets go, pushed aside while locked it picks the next foe on that side */
      const press=(k,i)=>{I.pressed[i]=.4;I.count[i]++;I.slot[i]=1;P.own[i]=1;P.by[k]=i},few=M.b.rt<0;
      for(const k in SLOT)if(edge(k)&&!(few&&SLOT[k]>5))press(k,SLOT[k]);const more=!few&&learned(6);if(more&&edge("a"))press("a",6);if(edge("b")||edge("a")&&!few&&!more)I.dash=.4;if(few&&edge("a"))press("a",4);   /* an old pad without triggers: A is the third skill */
      if(q.x&&P.by.x===undefined)press("x",0),I.pressed[0]=0;
      for(const k in P.by)if(!q[k]){const i=P.by[k];delete P.by[k];if(!Object.values(P.by).includes(i)){I.slot[i]=0;P.own[i]=0}}
      if(edge("start"))NB.emit("key","KeyP");if(edge("back"))NB.emit("key","KeyV");
      if(edge("rs"))NB.emit("padlock",{free:!!NB.lock});
      if(NB.lock&&R>.7){if(!P.flick){P.flick=1;NB.emit("padlock",{free:false,x:S.rx/R,z:S.ry/R})}}else if(R<.35)P.flick=0;
    }
  }
  for(const g of all){const m=mem[g.index];m.was=m.now.q}
}
/* rumble: milliseconds, strong motor, weak motor (0 to 1) */
I.rumble=(ms,strong,weak)=>{
  if(!I.pad||NB.save.options.vibration===false||P.i<0)return;
  try{const g=navigator.getGamepads()[P.i],v=g&&g.vibrationActuator;if(v&&v.playEffect){const r=v.playEffect("dual-rumble",{startDelay:0,duration:ms,strongMagnitude:strong,weakMagnitude:weak});if(r&&r.catch)r.catch(()=>{})}}catch(x){}
};
addEventListener("keydown",e=>{
  if(e.target&&/INPUT|SELECT/.test(e.target.tagName))return;
  if(/^(Arrow|Space|Tab)/.test(e.code)||(e.code==="KeyF"||e.code==="KeyR")&&!e.ctrlKey)e.preventDefault();
  if(e.repeat)return;down[e.code]=1;setDev("keys");
  if(e.code in MAP&&!e.ctrlKey){I.slot[MAP[e.code]]=1;I.pressed[MAP[e.code]]=.4;I.count[MAP[e.code]]++}
  if(e.code==="Space"||e.code==="ShiftLeft")I.dash=.4;
  NB.emit("key",e.code);
});
addEventListener("keyup",e=>{down[e.code]=0;if(e.code in MAP)I.slot[MAP[e.code]]=0});
/* a pad on the desk makes the mouse tremble: only a real movement of the hand takes over from the pad */
let ax=0,ay=0,at=-1e9;
addEventListener("mousemove",e=>{I.mx=e.clientX;I.my=e.clientY;if(!I.pad)return;const t=performance.now();if(t-at>400){ax=e.clientX;ay=e.clientY}at=t;if(Math.hypot(e.clientX-ax,e.clientY-ay)>24)setDev("keys")});
addEventListener("mousedown",e=>{if(!I.pad)return;setDev("keys");e.preventDefault();e.stopImmediatePropagation()},true);
const view=document.getElementById("view");
view.addEventListener("mousedown",e=>{I.mx=e.clientX;I.my=e.clientY;const s=e.button===0?0:e.button===2?1:-1;if(s>=0){I.slot[s]=1;I.pressed[s]=.4;I.count[s]++}NB.emit("click",e)});
addEventListener("mouseup",e=>{const s=e.button===0?0:e.button===2?1:-1;if(s>=0)I.slot[s]=0});
addEventListener("contextmenu",e=>e.preventDefault());
addEventListener("blur",()=>{I.clear();NB.emit("blur")});

/* time control */
let stop=0,slow=1,slowT=0;
NB.hitstop=s=>{stop=Math.max(stop,Math.min(s,.14))};
NB.slowmo=(k,s)=>{slow=k;slowT=s};
NB.systems=[];          /* {name,update(dt),order} run while the world is live */
NB.system=(name,update,order=50)=>{NB.systems.push({name,update,order});NB.systems.sort((a,b)=>a.order-b.order)};
NB.live=()=>true;       /* game.js replaces this: false while a menu pauses the world */
NB.stepWorld=dt=>{NB.time+=dt;NB.dt=dt;for(const s of NB.systems){try{s.update(dt)}catch(x){NB.fail(x,"system "+s.name)}}};
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  let real=Math.min(.05,(now-last)/1000||0);last=now;NB.realDt=real;
  if(NB.manual)return;
  NB.tick(real);
}
NB.tick=real=>{
  pollPad(real);I.update();
  let dt=real;
  if(slowT>0){slowT-=real;dt*=slow}
  if(stop>0){stop-=real;dt=0}
  if(NB.live()&&dt>0){const n=dt>.02?2:1;for(let i=0;i<n;i++)NB.stepWorld(dt/n)}
  for(let i=0;i<9;i++)I.pressed[i]=Math.max(0,I.pressed[i]-real);I.dash=Math.max(0,I.dash-real);
  NB.emit("frame",real);      /* always: ui, camera, menus */
  if(NB.render){NB.render.update(real);NB.render.draw(real)}
};
/* a hero's fire skill wears the colour of the fire it makes. Only the picture changes, the school stays fire */
const ownIcons=()=>{for(const c of Object.values(NB.classes||{}))for(const a of c.abilities||[])if(a&&a.icon&&a.icon.school==="ember")a.icon.school="ownfire"};
NB.start=()=>{ownIcons();requestAnimationFrame(t=>{last=t;frame(t)})};
})();
