/* Minimal stand-ins so the game always runs even if a module is missing. Real modules replace these. */
"use strict";
(function(){
const T=THREE,geo=o=>[new T.CapsuleGeometry(.4,.9,4,10),o,{p:[0,.9,0]}];
const box=(col)=>{const root=new T.Group(),m=NB.paint(),b=NB.part([geo(col),[new T.BoxGeometry(.15,.15,.9),"#ddd",{p:[.4,1,.4]}]],m);root.add(b);let t=0;return{root,play(){t=.2},update(dt,e){t-=dt;b.rotation.x=t>0?.5:0;m.userData.u.flash.value=e.hitT>0?.8:0;if(!e.alive)m.userData.u.dissolve.value=Math.min(1,e.deadT)},socket(n,v){return v.set(0,1.1,.7).applyMatrix4(root.matrixWorld)},dispose(){NB.disposeTree(root)}}};
const none=()=>({});
NB.fx={projectile(p){const m=new T.Mesh(new T.SphereGeometry(p.r,8,6),new T.MeshBasicMaterial({color:NB.SCHOOLS[p.school].c}));NB.scene.add(m);return{update(dt,q){m.position.set(q.x,q.y,q.z)},end(){NB.disposeTree(m)}}},
 zone(z){const m=new T.Mesh(new T.RingGeometry(z.r-.1,z.r,32),new T.MeshBasicMaterial({color:NB.SCHOOLS[z.school].c}));m.rotation.x=-Math.PI/2;NB.scene.add(m);return{update(d,q){m.position.set(q.x,.05,q.z)},end(){NB.disposeTree(m)}}},
 telegraph(q){const g=q.shape==="line"?new T.PlaneGeometry(q.w,q.len).translate(0,-q.len/2,0):q.shape==="cone"?new T.CircleGeometry(q.len,20,-Math.PI/2-q.arc/2,q.arc):new T.CircleGeometry(q.r,30),m=new T.Mesh(g,new T.MeshBasicMaterial({color:"#ff5a3c",transparent:true,opacity:.35,depthWrite:false}));m.rotation.order="YXZ";m.rotation.x=-Math.PI/2;NB.scene.add(m);return{update(d,k){m.position.set(k.x,.04,k.z);m.rotation.y=k.ang},end(){NB.disposeTree(m)}}},
 slash:none,burst:none,ring:none,beam:none,spawn:none,column:none,trail:none,heal:none,aura:none,explode:none,ground:none,clear(){}};
NB.models={hero:()=>box("#7a8fa0"),foe:()=>box("#8a4a3a"),pet:()=>box("#aa8855")};
NB.classes={};
["mage","paladin","priest","rogue","warrior","hunter","warlock","monk"].forEach(id=>NB.classes[id]={id,name:id,heroName:id,title:"",blurb:"",color:"#cccccc",hp:200,resource:{name:"Focus",color:"#7fd6c2",max:100,regen:8},abilities:[0,1,2,3,4,5].map(i=>({id:id+i,name:"Strike "+i,icon:{glyph:"sword",school:"steel"},school:"steel",desc:"",cd:i?3:0,lock:.3,ult:i===5,use(h,a,ab){for(const e of NB.combat.cone("hero",h.x,h.z,a.ang,1.8,2.8))NB.combat.damage(h,e,14,{ability:ab,knock:3})}}))});
NB.foes={spawn(id,x,z,o={}){return NB.combat.entity({type:id,name:id,x,z,hp:o.boss?400:50,maxHp:o.boss?400:50,boss:!!o.boss,speed:3,model:NB.models.foe(id),atk:1,ai(e,dt){const t=NB.combat.foeTarget(e);if(!t)return;e.face=NB.ang(e,t);e.atk-=dt;if(NB.combat.moveTo(e,t.x,t.z)<1.6){NB.combat.halt(e);if(e.atk<0){e.atk=1.5;NB.combat.telegraph({src:e,shape:"cone",len:2.2,dur:.5,dmg:8})}}}})},waves:()=>[[{type:"thing"},{type:"thing"}],[{type:"thing"},{type:"thing"},{type:"thing"}]],boss:()=>"boss"};
NB.rooms={build(){const root=new T.Group(),m=NB.part([[new T.BoxGeometry(26,1,20),"#56605a",{p:[0,-.5,0],grad:0}]]);root.add(m);NB.scene.add(root);return{w:26,d:20,obstacles:[],exits:[{x:-6,z:-9},{x:0,z:-9},{x:6,z:-9}],spawn:{x:0,z:7},mood:{},root,update(){},spawnPoint(){return{x:NB.rand(-10,10),z:NB.rand(-8,2)}},dispose(){NB.disposeTree(root)}}}};
let st;
NB.run={begin(c){st=NB.run.state={classId:c,region:0,index:0,gold:0,boons:[],gear:{},time:0,kills:0,shards:0}},firstNode:()=>({type:"fight",reward:"heal",region:0}),nextDoors(){st.index++;const b=st.index%5===4;return b?[{type:"boss",region:st.region,label:"Boss",glyph:"skull",reward:"heal"}]:[0,1].map(()=>({type:"fight",region:st.region,label:"Fight",glyph:"sword",reward:"heal"}))},rewardFor:()=>null,recalc(){},story:()=>[],end:w=>({win:w,shards:0}),vigil:{list:()=>[],buy(){return false}}};
NB.audio={sfx(){},music(){},init(){},volume(){}};
NB.icons={get(){const c=document.createElement("canvas");c.width=c.height=64;return c},url(){return""}};
NB.ui={};["title","select","hud","reward","pause","over","dialog","vigil","shop","banner","closeAll"].forEach(k=>NB.ui[k]=()=>{});
})();
