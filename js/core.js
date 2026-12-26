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
/* loot and boon rarity, lowest first */
NB.RARITY=[{id:"worn",name:"Mortal",c:"#b9ad98"},{id:"fine",name:"Spirit-made",c:"#5cc7b2"},{id:"storied",name:"Immortal",c:"#f08a7a"},{id:"oathbound",name:"Heavenly",c:"#ffd35c"}];

/* all damage and health shown to the player is ten times the inner value: NB.n(28) -> "280", NB.n(1140) -> "11,400" */
NB.NUM=10;NB.n=v=>Math.round(v*NB.NUM).toString().replace(/\B(?=(\d{3})+$)/g,",");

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
const KEY="trial81.v1",blank=()=>({shards:0,vigil:{},lastClass:"warrior",seen:{},stats:{runs:0,wins:0,kills:0,bestDepth:0,byClass:{}},options:{music:.6,sfx:.8,shake:1,quality:"high",numbers:true,lock:true,auto:true}});
NB.save=blank();
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s){const b=blank();NB.save=Object.assign(b,s,{options:Object.assign(b.options,s.options),stats:Object.assign(b.stats,s.stats)})}}catch(e){}
NB.persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(NB.save))}catch(e){}};
NB.resetSave=()=>{NB.save=blank();NB.persist()};

/* input. slots 0..5 are the action bar */
const down={},hit={};
const MAP={Digit1:2,KeyQ:2,Digit2:3,KeyE:3,Digit3:4,KeyR:4,Digit4:5,KeyF:5};
NB.KEYLABEL=["LMB","RMB","Q","E","R","F"];
const I=NB.input={mx:innerWidth/2,my:innerHeight/2,move:{x:0,z:0},aim:{x:0,z:1},slot:[0,0,0,0,0,0],pressed:[0,0,0,0,0,0],dash:0,pad:false,
  clear(){for(const k in down)down[k]=0;I.slot.fill(0);I.pressed.fill(0);I.dash=0},
  update(){
    let x=(down.KeyD||down.ArrowRight?1:0)-(down.KeyA||down.ArrowLeft?1:0),z=(down.KeyS||down.ArrowDown?1:0)-(down.KeyW||down.ArrowUp?1:0);
    const gp=(navigator.getGamepads&&[...navigator.getGamepads()].find(g=>g))||null;
    if(gp){
      const a=gp.axes,dz=.25;
      if(Math.hypot(a[0],a[1])>dz){x=a[0];z=a[1];I.pad=true}
      if(Math.hypot(a[2]||0,a[3]||0)>dz){I.padAim={x:a[2],z:a[3]};I.pad=true}else if(Math.hypot(a[0],a[1])>dz)I.padAim={x:a[0],z:a[1]};
      [[7,0],[6,1],[2,2],[3,3],[1,4],[5,5]].forEach(([b,s])=>{const on=gp.buttons[b]&&gp.buttons[b].pressed;if(on&&!I["g"+s])I.pressed[s]=.25;if(on!==!!I["g"+s])I.slot[s]=on?1:0;I["g"+s]=on});
      const d=gp.buttons[0]&&gp.buttons[0].pressed;if(d&&!I.gd)I.dash=.2;I.gd=d;
      const s=gp.buttons[9]&&gp.buttons[9].pressed;if(s&&!I.gs)NB.emit("key","Escape");I.gs=s;
    }
    const l=Math.hypot(x,z);I.move.x=l>1?x/l:x;I.move.z=l>1?z/l:z;
  }};
addEventListener("keydown",e=>{
  if(e.target&&/INPUT|SELECT/.test(e.target.tagName))return;
  if(/^(Arrow|Space|Tab)/.test(e.code)||(e.code==="KeyF"||e.code==="KeyR")&&!e.ctrlKey)e.preventDefault();
  if(e.repeat)return;down[e.code]=1;I.pad=false;
  if(e.code in MAP&&!e.ctrlKey){I.slot[MAP[e.code]]=1;I.pressed[MAP[e.code]]=.4}
  if(e.code==="Space"||e.code==="ShiftLeft")I.dash=.2;
  NB.emit("key",e.code);
});
addEventListener("keyup",e=>{down[e.code]=0;if(e.code in MAP)I.slot[MAP[e.code]]=0});
addEventListener("mousemove",e=>{I.mx=e.clientX;I.my=e.clientY;I.pad=false});
const view=document.getElementById("view");
view.addEventListener("mousedown",e=>{I.mx=e.clientX;I.my=e.clientY;const s=e.button===0?0:e.button===2?1:-1;if(s>=0){I.slot[s]=1;I.pressed[s]=s?.4:.25}NB.emit("click",e)});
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
  I.update();
  let dt=real;
  if(slowT>0){slowT-=real;dt*=slow}
  if(stop>0){stop-=real;dt=0}
  if(NB.live()&&dt>0){const n=dt>.02?2:1;for(let i=0;i<n;i++)NB.stepWorld(dt/n)}
  for(let i=0;i<6;i++)I.pressed[i]=Math.max(0,I.pressed[i]-real);I.dash=Math.max(0,I.dash-real);
  NB.emit("frame",real);      /* always: ui, camera, menus */
  if(NB.render){NB.render.update(real);NB.render.draw(real)}
};
NB.start=()=>requestAnimationFrame(t=>{last=t;frame(t)});
})();
