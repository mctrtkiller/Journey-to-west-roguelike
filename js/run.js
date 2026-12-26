/* The Eighty-First Trial: the run. Doors, rewards, patrons of heaven and their boons, treasures, cooking, shop, events, merit and story. */
"use strict";
(function(){
const C=NB.combat,R=NB.run={},ROOMS=5;            /* fights 0..4, then kitchen or shop, then the demon king */
let S=null;                                        /* state of the current run */
R.state=null;

/* ---- small helpers ---- */
const fx=(n,...a)=>{try{const f=NB.fx&&NB.fx[n];return(f&&f.apply(NB.fx,a))||{}}catch(x){NB.fail(x,"run fx "+n);return{}}};
const sfx=(n,o)=>{try{NB.audio.sfx(n,o)}catch(x){NB.fail(x,"run sfx "+n)}};
const HERO={monk:"Sun Wukong",warrior:"Zhu Bajie",paladin:"Sha Wujing",priest:"Tang Sanzang",mage:"Princess Iron Fan",rogue:"Lady White Bone",hunter:"Erlang Shen",warlock:"Judge Cui"};
const heroName=id=>HERO[id]||"A pilgrim";
const num=x=>Math.abs(x)>=10||Math.abs(x-Math.round(x))<.05?String(Math.round(x)):x.toFixed(1);
/* in texts: {a} plain number, {a%} share, {a#} damage or health, shown ten times larger by NB.n */
const show=(v,p)=>p==="%"?Math.round(v*100)+"%":p==="#"?NB.n(v):num(v);
const fill=(d,v,w)=>d.replace(/\{(\w+)([%#]?)\}/g,(m,k,p)=>{const a=show(v[k],p);if(!w)return a;const b=show(w[k],p);return a===b?a:a+" \u2192 "+b});
const wpick=(list,w)=>{let t=0;for(const x of list)t+=w(x);let r=Math.random()*t;for(const x of list){r-=w(x);if(r<=0)return x}return list[list.length-1]};
const foe=t=>!!t&&t.team==="foe";
const mine=e=>!!e.src&&e.src.team==="hero"&&foe(e.tgt);
/* a real blow of the hero. Allow list: ticks, shared damage, wall crashes, clones and boons never set off "on hit" effects */
const BLOW={hit:1,shot:1,melee:1,spell:1};
const direct=e=>e.src===NB.hero&&foe(e.tgt)&&BLOW[e.kind]===1&&!(e.tags&&e.tags.boon);
const slotOf=e=>e.ability&&e.ability.slot!==undefined?e.ability.slot:-1;
const isSkill=s=>s>=2&&s<=4;
const ready=(b,s,k="t")=>{const c=b.cd||(b.cd={});if((c[k]||0)>NB.time)return false;c[k]=NB.time+s;return true};
const readyOn=(b,t,s)=>{const c=t.bcd||(t.bcd={});if((c[b.id]||0)>NB.time)return false;c[b.id]=NB.time+s;return true};
/* the first hit of a Struck True skill (one skill may hit many times) */
const trueHit=(b,e)=>!!e.struckTrue&&direct(e)&&ready(b,1.7,"st");
const has=(t,id)=>C.has(t,id);
const stacks=(t,id)=>{const s=C.has(t,id);return s?s.stacks:0};
const ails=t=>{let n=0;for(const s of t.statuses)if(s.def.harmful)n++;return n};
const area=()=>Math.sqrt(NB.hero.mods.area||1);
/* all damage of boons goes through hit(): tagged, so it never sets off "on hit" boons */
const hit=(b,t,amt,school,o)=>t&&t.alive&&NB.hero?C.damage(NB.hero,t,amt,Object.assign({school,kind:"boon",tags:{boon:b.id}},o)):0;
const echo=(b,t,amt,school)=>t&&t.alive&&NB.hero?C.damage(NB.hero,t,amt,{school,kind:"boon",tags:{boon:b.id,raw:Math.max(1,amt)}}):0;
const blast=(b,x,z,r,amt,school,o={})=>{const q=r*area();let n=0;for(const t of C.circle("hero",x,z,q)){if(t===o.skip)continue;n++;hit(b,t,amt,school,o.knock?{knock:o.knock,from:{x,z}}:undefined);if(o.on&&t.alive)o.on(t)}if(!o.quiet)fx(o.ring?"ring":"explode",x,z,q,{school,dur:.45});return n};
const put=(t,id,o)=>C.status(t,id,Object.assign({src:NB.hero},o));
/* cooldown cut that also respects charges (a charge timer must not be set to exactly 0) */
const cut=(slot,s)=>{const a=NB.hero&&NB.hero.abs[slot];if(a&&a.cdT>0)a.cdT=Math.max(a.charges?.001:0,a.cdT-s)};
const crane=(b,x,z,ang,amt,target)=>C.shoot({src:NB.hero,x,z,ang,speed:13,range:15,r:.3,homing:7,school:"hollow",visual:"spirit",target:target||null,ability:null,onHit(t){hit(b,t,amt,"hollow")}});
/* light a skill: the same rule as the core uses, cold skills first */
const light=()=>{const h=NB.hero;if(!h||h.proc)return;const l=[1,2,3,4].filter(s=>h.abs[s]&&!h.abs[s].ult&&!h.abs[s].hold);if(!l.length)return;const cold=l.filter(s=>h.abs[s].cdT>0);C.proc&&C.proc(NB.pick(cold.length?cold:l))};

/* buffs shown in the buff row */
[["stoked",{name:"Furnace Heat",glyph:"flame",school:"ember",dur:8,maxStacks:5}],["swing",{name:"Six Answers",glyph:"fist",school:"steel",dur:4,maxStacks:4}],["late",{name:"Time to Spare",glyph:"hourglass",school:"hollow",dur:6,maxStacks:3}],
 ["wake",{name:"On the Wave",glyph:"wave",school:"rime",dur:2}],["tone",{name:"Three Heads",glyph:"crown",school:"steel",dur:8}],["ballast",{name:"Out of Patience",glyph:"pig",school:"steel",dur:6,maxStacks:5}],
 ["instep",{name:"In Step",glyph:"drum",school:"steel",dur:5,maxStacks:4}],["onemove",{name:"One More Move",glyph:"eye",school:"hollow",dur:6}]
].forEach(([i,d])=>NB.defStatus(i,Object.assign({harmful:false},d)));

/* ---- patrons: six of heaven, what you were before, and favours owed between two of them ---- */
const PATRONS=R.patrons={
 guanyin:{name:"Guanyin",title:"Who Hears the World Cry",school:"radiant",glyph:"lotus",say:[
  "Eighty lines filled, and one to go. No, I will not tell you. I would miss seeing your faces.",
  "I hear everybody who calls. You call more than most. Usually from underneath something.",
  "This end of the willow branch is for sprinkling. The other end is for disciples.",
  "Kind is not the same as soft. Ask my goldfish.",
  "Somebody prayed for you this morning. He was mostly praying for soup, but it counts.",
  "I once gave a monk a hat for a monkey. It is still the best joke I have made."]},
 aoguang:{name:"Ao Guang",title:"Dragon King of the Eastern Sea",school:"rime",glyph:"wave",say:[
  "Take something, please. The last guest took the pillar that kept my sea level.",
  "First he wanted a weapon. Then a hat to go with it. Then boots. I have kept the bill for five hundred years.",
  "Rain goes out by written order. Three drops too many, and somebody upstairs sharpens an axe.",
  "Do not thank me. Just tell the monkey that we are closed.",
  "The tide is one very large animal that keeps changing its mind.",
  "My prawns are good soldiers. I would take it kindly if you stopped licking your lips."]},
 laojun:{name:"Taishang Laojun",title:"Of the Eight-Trigram Furnace",school:"ember",glyph:"flame",say:[
  "Forty-nine days I cooked that monkey, and he came out better. Do you know what that does to a craftsman?",
  "Do not touch the gourds. He thought the pills were fried beans.",
  "Fire is only patience in a hurry.",
  "One brick fell off my furnace. One. Now it is a mountain range. Mind your elbows.",
  "My doorman steals. My ox steals. Then people ask me why I lock things.",
  "Hold it over the flame until it stops arguing. That goes for iron, too."]},
 queen:{name:"The Queen Mother of the West",title:"Hostess of the Peach Banquet",school:"verdant",glyph:"peach",say:[
  "The next banquet is in nine thousand years. Do try to be on time.",
  "I keep a list. You are on it. Which half is entirely up to you.",
  "The small trees bear fruit every three thousand years. One does not pick, dear. One is invited.",
  "Seven maids went out for peaches and came back having met a monkey. We do not discuss it.",
  "Sweet on the outside. The stone is for people who bite before they ask.",
  "Sit up. Eat that. You cannot save anybody with those shoulders."]},
 nezha:{name:"Nezha",title:"Third Prince, of the Wind-Fire Wheels",school:"steel",glyph:"spiral",say:[
  "Six arms, six weapons. One of them is only for fun. Guess which.",
  "You stop between blows. Why do you stop?",
  "I gave my bones back to my parents and got a body made of lotus. Best trade I ever made. Keep up.",
  "I have been a general since I was small. I am still small. Do not say it.",
  "My father carries a pagoda about so that I behave. It nearly works.",
  "Listen for the beat. Now stop listening, and be it."]},
 longevity:{name:"The Star of Longevity",title:"Old Man of the South Pole",school:"hollow",glyph:"hourglass",say:[
  "I sat down to one game of chess, and my deer became a king's father-in-law. Never leave a deer alone.",
  "No hurry. Whatever you are fighting is getting older as well.",
  "Everybody wants to touch the forehead. It is all right. Nobody ever asks, that is all.",
  "I can give you years, or take theirs. It is one ledger, read from two ends.",
  "Hm? Oh. It is still my move.",
  "The crane thinks you lean too far forward. He is seldom wrong about posture."]},
 oath:{name:"Who You Were Before",title:"It never quite washes off",school:"spirit",glyph:"mountain",say:[
  "You had another name once, and people got out of its way. Your hands still answer to it.",
  "The road took the title, the hat and the house. It did not get this.",
  "Something from the old life, at the bottom of the bundle. You did pack it, then."]},
 pact:{name:"A Favour Between Two",title:"Heaven keeps accounts",school:"gale",glyph:"rune",say:["Two of them have been talking about you."]}
};
const GIVERS=["guanyin","aoguang","laojun","queen","nezha","longevity"];

/* ---- boons. v:{key:[base,step]}: value = base + step * (rarity + level - 1). on:{event(e,v,b)}, tick(dt,v,b), mods(m,v) ---- */
const BOONS=R.catalog={},LIST=[];
const B=(id,patron,name,glyph,v,desc,o={})=>{const d=Object.assign({id,patron,name,glyph,school:PATRONS[patron].school,v,desc,min:0,max:4},o);BOONS[id]=d;LIST.push(d);return d};
const valuesOf=(d,rarity,level)=>{const p=rarity+level-1,o={};for(const k in d.v)o[k]=d.v[k][0]+d.v[k][1]*p;return o};

/* boons that feed on an ailment are only offered when something you own, or your class, causes it (nat) */
const src=(nat,l)=>{l.nat=nat;return l};
const burns=src("burn",["litcoal","bellows","offcoals","whitehot","samadhi"]),chills=src("chill",["tidebehind","palaceice","riverice","hightide","hail"]),venoms=src("venom",["bitterkernel","overripe"]);
const wards=["willowdew","mercyedge","tippedvase","neverempty","followingsea","answered"],crits=["shouldercrane","timetospare","weightofyears","smallkindness","checkmate","sixtharm"];
const NATURAL={mage:["burn","chill"]};

/* Guanyin: shields, mercy, light */
B("willowdew","guanyin","Willow Dew","drop",{a:[22,10]},"Start every room with a shield of {a#}.",{on:{roomStart(e,v){C.shield(NB.hero,v.a)}}});
B("mercyedge","guanyin","The Edge of Mercy","sword",{a:[.12,.05],b:[4,1.5]},"Deal {a%} more damage while you are shielded. Every kill gives you {b#} shield.",{on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.hero.shield>0)e.amount*=1+v.a},death(e,v){C.shield(NB.hero,v.b)}}});
B("tippedvase","guanyin","The Vase Tips Over","vial",{a:[60,26],b:[14,6]},"When your shield breaks, its light bursts for {a#} damage and weakens the foes it touches. Rooms start with {b#} shield.",{on:{roomStart(e,v){C.shield(NB.hero,v.b)},damage(e,v,b){if(e.tgt===NB.hero&&e.absorbed>0&&NB.hero.shield<=0&&ready(b,1))blast(b,NB.hero.x,NB.hero.z,3.6,v.a,"radiant",{knock:7,on:t=>put(t,"weaken")})}}});
B("smallkindness","guanyin","A Thousand Small Kindnesses","heart",{a:[1.5,.6]},"Critical hits give back {a#} health.",{on:{damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.5))C.heal(NB.hero,NB.hero,v.a,{quiet:true})}}});
B("onehand","guanyin","One Hand of a Thousand","palm",{a:[36,16]},"Every 5 seconds your next hit calls a palm of light down on the target for {a#} damage.",{on:{damage(e,v,b){if(!direct(e)||!ready(b,5))return;const x=e.tgt.x,z=e.tgt.z;fx("column",x,z,{school:"radiant",dur:.6,r:1.6});C.after(.18,()=>blast(b,x,z,1.9,v.a,"radiant",{ring:true}))}}});
B("onethread","guanyin","Held by One Thread","rope",{a:[.18,.05],b:[.14,.05]},"Below 40% health you take {a%} less damage and deal {b%} more.",{on:{preDamage(e,v){const h=NB.hero;if(h.hp>h.maxHp*.4)return;if(e.tgt===h)e.amount*=1-v.a;else if(e.src===h&&foe(e.tgt))e.amount*=1+v.b}}});
B("neverempty","guanyin","The Vase Is Never Empty","tear",{a:[.14,.06],b:[30,12]},"All healing is {a%} stronger. Healing past full health turns to shield, up to {b#}.",{mods(m,v){m.heal+=v.a},on:{heal(e,v){if(e.tgt!==NB.hero)return;const o=e.amount-e.real;if(o>=1&&NB.hero.shield<v.b)C.shield(NB.hero,o,v.b)}}});
B("answered","guanyin","Answered at Once","hand",{a:[14,6]},"Spending Struck True gives {a#} shield and weakens every foe near you.",{on:{procUsed(e,v){const h=NB.hero;C.shield(h,v.a);for(const t of C.circle("hero",h.x,h.z,4.5*area()))put(t,"weaken");fx("ring",h.x,h.z,4.5,{school:"radiant",dur:.4})}}});
B("lotusseat","guanyin","A Seat Among Lotuses","lotus",{a:[.05,.03],b:[45,22]},"Your ultimate also heals {a%} of your health, and nine lotuses open around you that burn every foe nearby for {b#}.",{min:2,on:{ability(e,v,b){if(!e.a.ult)return;const h=NB.hero;C.heal(h,h,h.maxHp*v.a);C.after(.25,()=>{blast(b,h.x,h.z,7,v.b,"radiant",{ring:true});for(let i=0;i<9;i++){const a=i*NB.TAU/9;fx("burst",h.x+Math.sin(a)*4,1.2,h.z+Math.cos(a)*4,{school:"radiant",n:8,speed:4})}})}}});

/* Ao Guang: cold, current, dashes */
B("tidebehind","aoguang","The Tide Behind You","wave",{a:[17,8]},"Dashing drags a cold wave after you: {a#} damage and chill along your path.",{on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,a=e.a,len=((h.def.dash&&h.def.dash.dist)||4.6)+1;C.after(.14,()=>{for(const t of C.line("hero",x,z,a,len,2.4)){hit(b,t,v.a,"rime");put(t,"chill")}for(let i=1;i<=3;i++)fx("burst",x+Math.sin(a)*len*i/3.4,.4,z+Math.cos(a)*len*i/3.4,{school:"rime",n:7,speed:4,up:2})})}}});
B("palaceice","aoguang","Crystal Palace Ice","shard",{a:[.11,.05]},"Basic attacks chill. You deal {a%} more to chilled foes.",{on:{damage(e){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"chill")},preDamage(e,v){if(mine(e)&&(has(e.tgt,"chill")||has(e.tgt,"freeze")))e.amount*=1+v.a}}});
B("riverice","aoguang","Thin Ice","star",{a:[1.1,.2],b:[62,27]},"Heavy attacks chill for 8 seconds. A foe already chilled freezes for {a} seconds and takes {b#}.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1||e.tgt.hp<=0)return;const t=e.tgt;if(has(t,"chill")&&readyOn(b,t,3)){put(t,"freeze",{dur:v.a});hit(b,t,v.b,"rime")}else put(t,"chill",{dur:8})}}});
B("breakup","aoguang","The River Lets Go","nova",{a:[24,11]},"Chilled or frozen foes break apart when they die: {a#} damage around them, and more chill.",{needs:[chills],on:{death(e,v,b){const d=e.ent.dying;if(d&&(d.chill||d.freeze)&&!own(e,b))blast(b,e.ent.x,e.ent.z,2.9,v.a,"rime",{on:t=>put(t,"chill")})}}});
B("followingsea","aoguang","A Following Sea","foot",{a:[.06,.03],b:[8,4]},"Move {a%} faster. Dashing leaves you fleet for a moment and gives {b#} shield, once every 4 seconds.",{mods(m,v){m.speed+=v.a},on:{dash(e,v,b){put(e.h,"swift",{dur:1.6});if(ready(b,4))C.shield(e.h,v.b)}}});
B("rainorder","aoguang","Rain by Written Order","sutra",{a:[.12,.05]},"Q, E and R have a {a%} chance to be ready again at once.",{on:{ability(e,v){const s=e.a.slot;if(isSkill(s)&&NB.chance(v.a))C.after(.05,()=>{cut(s,99);fx("burst",e.h.x,1,e.h.z,{school:"rime",n:12,speed:5})})}}});
B("secondwave","aoguang","Another Wave Behind It","spiral",{a:[.22,.1]},"One more dash. Your first hit within 2 seconds of a dash deals {a%} more.",{mods(m){m.dashes+=1},on:{dash(e){put(e.h,"wake")},preDamage(e,v){if(direct(e)&&has(NB.hero,"wake"))e.amount*=1+v.a},damage(e){if(direct(e))C.cleanse(NB.hero,"wake")}}});
B("hightide","aoguang","High Tide","fish",{a:[26,12]},"Every 6 seconds of fighting the sea rolls out of you: {a#} damage, chill, and a hard push.",{tick(dt,v,b){const h=NB.hero;if(C.nearest("hero",h.x,h.z,4.5)&&ready(b,6))blast(b,h.x,h.z,4.4,v.a,"rime",{ring:true,knock:9,on:t=>put(t,"chill")})}});
B("hail","aoguang","Hail Out of Season","orb",{a:[42,18]},"Struck True hits bring hail down on the target: {a#} damage around it, and everything touched freezes for a second.",{on:{damage(e,v,b){if(trueHit(b,e))blast(b,e.tgt.x,e.tgt.z,3,v.a,"rime",{on:t=>{put(t,"freeze",{dur:1});put(t,"chill",{dur:4})}})}}});

/* Taishang Laojun: fire that spreads and goes off */
B("litcoal","laojun","A Coal in Every Fist","flame",{a:[3,1.2]},"Basic attacks set foes alight for {a#} damage a second, up to five times over.",{on:{damage(e,v){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"burn",{power:v.a/6})}}});
B("badpill","laojun","A Pill Gone Wrong","bolt",{a:[27,13]},"Burning foes explode when they die for {a#} damage.",{needs:[burns],on:{death(e,v,b){const d=e.ent.dying;if(d&&d.burn&&!own(e,b))blast(b,e.ent.x,e.ent.z,2.8,v.a,"ember",{knock:5})}}});
B("bellows","laojun","Work the Bellows","fan",{a:[.14,.05]},"Heavy attacks set foes alight. You deal {a%} more to burning foes.",{on:{damage(e){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"burn",{stacks:3,power:.7})},preDamage(e,v){if(mine(e)&&has(e.tgt,"burn"))e.amount*=1+v.a}}});
B("furnacebrick","laojun","A Brick From the Furnace","anvil",{a:[21,9]},"Heavy attacks leave the ground on fire for 3 seconds: {a#} damage a second.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1||!ready(b,1.4))return;const am=v.a/2;C.zone({src:NB.hero,x:e.tgt.x,z:e.tgt.z,r:2.1*area(),dur:3,every:.5,delay:.2,school:"ember",visual:"fire",onTick(l){for(const t of l)hit(b,t,am,"ember")}})}}});
B("offcoals","laojun","Off the Coals","foot",{a:[26,12]},"Dashing drops a hot coal that bursts after half a second for {a#} damage and sets foes alight.",{on:{dash(e,v,b){const x=e.h.x,z=e.h.z;fx("burst",x,.4,z,{school:"ember",n:5,speed:2});C.after(.5,()=>blast(b,x,z,2.5,v.a,"ember",{knock:5,on:t=>put(t,"burn",{stacks:2,power:.55})}))}}});
B("fortynine","laojun","Forty-Nine Days","pot",{a:[.03,.012]},"Each kill heats you up: {a%} more damage for 8 seconds, up to five times.",{on:{death(){put(NB.hero,"stoked")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"stoked");if(n)e.amount*=1+v.a*n}}}});
B("whitehot","laojun","White Hot","hammer",{a:[.2,.09],b:[7,3]},"{a%} more Fire damage. Critical hits set foes alight for {b#} damage a second.",{mods(m,v){m.school.ember=(m.school.ember||1)+v.a},on:{damage(e,v){if(e.crit&&direct(e)&&e.tgt.hp>0)put(e.tgt,"burn",{power:v.b/6})}}});
B("samadhi","laojun","Fire That Water Feeds","sun",{a:[40,18]},"Struck True hits burst into flame: {a#} damage around the target, and everything near burns three times over.",{on:{damage(e,v,b){if(trueHit(b,e))blast(b,e.tgt.x,e.tgt.z,3,v.a,"ember",{knock:5,on:t=>put(t,"burn",{stacks:3,power:.6})})}}});
B("lidoff","laojun","Lid Off the Furnace","gourd",{a:[36,16]},"A foe burning five times over goes off like a furnace: {a#} damage to it and all around it.",{min:2,needs:[burns],on:{status(e,v,b){if(e.s.id!=="burn"||!foe(e.tgt)||e.s.stacks<5||!readyOn(b,e.tgt,1))return;const t=e.tgt;C.after(.06,()=>{if(!t.alive)return;C.cleanse(t,"burn");blast(b,t.x,t.z,3.1,v.a,"ember",{knock:6})})}}});

/* The Queen Mother of the West: bitter stones, roots, a good table */
B("bitterkernel","queen","Bitter Kernel","vial",{a:[2.4,1]},"Basic attacks poison for {a#} damage a second, up to eight times over.",{school:"venom",on:{damage(e,v){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"venom",{power:v.a/4})}}});
B("oldroots","queen","Roots of the Old Trees","roots",{a:[1,.2],b:[17,8]},"Q, E and R root the foes they hit for {a} seconds and deal {b#} more.",{on:{damage(e,v,b){if(direct(e)&&isSkill(slotOf(e))&&e.tgt.hp>0&&readyOn(b,e.tgt,4)){put(e.tgt,"root",{dur:v.a});hit(b,e.tgt,v.b,"verdant")}}}});
B("windfall","queen","Windfall","orb",{a:[17,8]},"Poisoned foes burst like dropped fruit when they die: {a#} damage and three doses of poison to foes around them.",{school:"venom",needs:[venoms],on:{death(e,v,b){const d=e.ent.dying;if(d&&d.venom&&!own(e,b))blast(b,e.ent.x,e.ent.z,3,v.a,"venom",{on:t=>put(t,"venom",{stacks:3,power:.6})})}}});
B("attable","queen","A Place at the Table","bowl",{a:[4,2],b:[14,8]},"{b#} more health. Mend {a#} health after every fight. Dishes last one fight longer.",{maxHp:v=>v.b,on:{roomClear(e,v){if(isFight(e.node))C.heal(NB.hero,NB.hero,v.a)}}});
B("orchardwall","queen","The Orchard Wall","trap",{a:[19,9]},"When a foe wounds you, thorns lash everything close for {a#} damage and root it.",{on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,1.2))blast(b,NB.hero.x,NB.hero.z,3,v.a,"verdant",{ring:true,on:t=>put(t,"root",{dur:1})})}}});
B("overripe","queen","Overripe","drop",{a:[.16,.06]},"Heavy attacks give three doses of poison. Foes with four or more doses take {a%} more damage.",{school:"venom",on:{damage(e){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"venom",{stacks:3,power:.7})},preDamage(e,v){if(mine(e)&&stacks(e.tgt,"venom")>=4)e.amount*=1+v.a}}});
B("fruitwasps","queen","Wasps in the Fruit","leaf",{a:[11,5]},"Somebody shook the wrong tree. Every 1.4 seconds a wasp stings the nearest foe for {a#} damage.",{school:"venom",tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,9);if(t&&ready(b,1.4))C.shoot({src:h,x:h.x,z:h.z,ang:NB.ang(h,t),speed:15,range:14,r:.28,homing:6,target:t,school:"venom",visual:"spore",onHit(q){hit(b,q,v.a,"venom")}})}});
B("firstbite","queen","First Bite","peach",{a:[7,3]},"Struck True hits mend {a#} health and root everything around the target for a second and a half.",{on:{damage(e,v,b){if(!trueHit(b,e))return;C.heal(NB.hero,NB.hero,v.a);for(const t of C.circle("hero",e.tgt.x,e.tgt.z,2.8*area()))put(t,"root",{dur:1.5});fx("ring",e.tgt.x,e.tgt.z,2.8,{school:"verdant",dur:.4})}}});
B("sixthousand","queen","Ripe After Six Thousand Years","leaf",{a:[1.2,.4],b:[.25,.1]},"Every kill mends {a#} health and takes {b} seconds off Q, E and R.",{min:2,on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true});for(let s=2;s<5;s++)cut(s,v.b)}}});

/* Nezha: rhythm, rings, heavy hands */
B("ringback","nezha","The Ring Comes Back","chain",{a:[15,7]},"Basic attacks have a 30% chance to send his ring through two more foes for {a#} damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0||!NB.chance(.3))return;const done=[e.tgt];let p=e.tgt;for(let i=0;i<2;i++){const t=C.nearest("hero",p.x,p.z,6,done);if(!t)break;fx("beam",p.x,1.1,p.z,t.x,1.1,t.z,{school:"steel",w:.12,dur:.18});hit(b,t,v.a,"steel");done.push(t);p=t}}}});
B("firetipped","nezha","The Fire-Tipped Spear","sword",{a:[.25,.1]},"Heavy attacks deal {a%} more and stun for half a second.",{mods(m,v){m.slot[1]+=v.a},on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0&&readyOn(b,e.tgt,3)){put(e.tgt,"stun",{dur:.5});fx("burst",e.tgt.x,1.4,e.tgt.z,{school:"steel",n:8,speed:5})}}}});
B("lotusbones","nezha","Lotus Bones","shield",{a:[12,6],b:[15,7]},"{a} more armour. Foes that wound you take {b#} damage back.",{mods(m,v){m.armor+=v.a},on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,.3))hit(b,e.src,v.b,"steel")}}});
B("loud","nezha","Loud for His Size","drum",{a:[.22,.1],b:[4,2]},"Your gourd fills {a%} faster. Every room starts with {b}% in it.",{on:{damage(e,v){if(mine(e))C.charge(e.dealt/(e.tgt.boss?55:28)*v.a)},roomStart(e,v){C.charge(v.b)}}});
B("redsash","nezha","The Red Sash","wave",{a:[18,8]},"Q, E and R crack a sash around you: {a#} damage to every foe near you.",{on:{ability(e,v,b){if(isSkill(e.a.slot)&&ready(b,.7))blast(b,e.h.x,e.h.z,3.4,v.a,"steel",{ring:true,knock:4})}}});
B("sixanswers","nezha","Six Arms, Six Answers","fist",{a:[.03,.012]},"Using a different ability than the last one gives {a%} more damage for 4 seconds, up to four times.",{on:{ability(e,v,b){if(b.last!==e.a.slot)put(e.h,"swing");b.last=e.a.slot},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"swing");if(n)e.amount*=1+v.a*n}}}});
B("instep","nezha","In Step","drum",{a:[.045,.018]},"Start a skill just as the beat comes back and you deal {a%} more damage for 5 seconds, up to four times.",{on:{beat(e){if(e.gap<.4){put(e.h,"instep");fx("ring",e.h.x,e.h.z,1.3,{school:"steel",dur:.25})}},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"instep");if(n)e.amount*=1+v.a*n}}}});
B("andagain","nezha","And Again","twinblade",{a:[.55,.2]},"Heavy attacks strike twice: the echo deals {a%} of the damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1)return;const t=e.tgt,am=e.dealt*v.a;C.after(.28,()=>{echo(b,t,am,"steel");fx("ring",t.x,t.z,1.2,{school:"steel",dur:.3})})}}});
B("threeinarow","nezha","Three in a Row","crown",{a:[44,20]},"The third critical hit in a row throws the great ring: {a#} damage to everything around the target.",{on:{damage(e,v,b){if(!direct(e))return;if(!e.crit){b.n=0;return}b.n=(b.n||0)+1;if(b.n>=3){b.n=0;blast(b,e.tgt.x,e.tgt.z,3.4,v.a,"steel",{ring:true,knock:6})}}}});
B("sixtharm","nezha","The Sixth Arm","hand",{a:[.18,.08]},"Critical hits are {a%} more likely to leave you Struck True, and it comes back a little sooner.",{on:{damage(e,v){const h=NB.hero;if(e.crit&&direct(e)&&!e.struckTrue&&!h.proc&&(h.procCd||0)<=1.5&&NB.chance(v.a))light()}}});
B("threeheads","nezha","Three Heads Are Better","crown",{a:[.08,.05]},"Your ultimate stuns every foe, readies Q, E and R, and gives {a%} more damage for 8 seconds.",{min:2,on:{ability(e){if(!e.a.ult)return;const h=e.h;put(h,"tone");for(let s=2;s<5;s++)cut(s,99);for(const t of C.foesOf("hero"))put(t,"stun",{dur:1.5});fx("ring",h.x,h.z,9,{school:"steel",dur:.7})},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&has(NB.hero,"tone"))e.amount*=1+v.a}}});

/* The Star of Longevity: critical hits, cranes, age */
B("cranefeathers","longevity","Crane Feathers","wing",{a:[8,3.5]},"Dashing sends up three cranes that seek out foes for {a#} damage each.",{on:{dash(e,v,b){for(let i=-1;i<2;i++)crane(b,e.h.x,e.h.z,e.a+Math.PI+i*.7,v.a)}}});
B("shouldercrane","longevity","A Crane on the Shoulder","eye",{a:[.05,.02],b:[13,5]},"{a%} more critical chance. Critical hits send out a crane for {b#} damage.",{mods(m,v){m.crit+=v.a},on:{damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.35))crane(b,NB.hero.x,NB.hero.z,NB.rand(NB.TAU),v.b)}}});
B("timetospare","longevity","Time to Spare","hourglass",{a:[.12,.07]},"Dash through an attack and your next three hits are critical and deal {a%} more.",{on:{dodge(){put(NB.hero,"late",{stacks:3})},preDamage(e,v){if(direct(e)&&has(NB.hero,"late")){e.forceCrit=true;e.amount*=1+v.a}},damage(e){if(direct(e)){const s=has(NB.hero,"late");if(s&&--s.stacks<=0)C.cleanse(NB.hero,"late")}}}});
B("greybynoon","longevity","Grey Before Noon","skull",{a:[10,4]},"Heavy attacks age foes: blight for {a#} damage a second, up to three times over.",{on:{damage(e,v){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"blight",{power:v.a/7})}}});
B("elders","longevity","Respect for the Elderly","mask",{a:[24,12]},"When a foe wounds you, everything near you takes {a#} damage and flees. Once every 6 seconds.",{on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,6))blast(b,NB.hero.x,NB.hero.z,3.8,v.a,"hollow",{ring:true,on:t=>put(t,"fear",{dur:1.6})})}}});
B("checkmate","longevity","Checkmate","crown",{a:[.13,.04]},"Critical hits finish common foes below {a%} health. Elites and bosses that low take half as much again.",{on:{damage(e,v,b){const t=e.tgt;if(!e.crit||!direct(e)||t.hp<=0||t.hp>t.maxHp*v.a)return;if(t.boss||t.elite)echo(b,t,e.dealt*.5,"hollow");else{echo(b,t,(t.hp+t.shield)*1.2+5,"hollow");fx("burst",t.x,1.2,t.z,{school:"hollow",n:14,speed:5})}}}});
B("weightofyears","longevity","The Weight of Years","moon",{a:[.18,.08]},"Critical hits deal {a%} more. Double that against foes with two or more ailments.",{mods(m,v){m.critMul+=v.a*2},on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&ails(e.tgt)>=2)e.critMul=(e.critMul||2)+v.a*2}}});
B("longgame","longevity","The Long Game","eye",{a:[.025,.01]},"Stay on one foe, locked or simply hit, and you deal {a%} more to it for every second, up to eight.",{on:{damage(e,v,b){if(direct(e)&&!NB.lock)b.last=e.tgt},preDamage(e,v,b){if(mine(e)&&b.t===e.tgt)e.amount*=1+v.a*Math.min(8,b.s||0)}},tick(dt,v,b){const t=NB.lock||b.last;if(!t||!t.alive){b.t=null;return}if(b.t!==t){b.t=t;b.s=0}else b.s+=dt}});
B("onemove","longevity","One More Move","rune",{a:[1.2,.4],b:[.1,.04]},"Spending Struck True takes {a} seconds off Q, E and R and gives {b%} more critical chance for 6 seconds.",{on:{procUsed(e,v){for(let s=2;s<5;s++)cut(s,v.a);put(NB.hero,"onemove")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&has(NB.hero,"onemove"))e.critChance=(e.critChance||0)+v.b}}});
B("flock","longevity","The Flock Comes Home","butterfly",{a:[10,4.5]},"A critical kill calls the cranes: for 5 seconds they circle you for {a#} damage a second.",{min:2,on:{death(e,v,b){const h=NB.hero;if(!e.ev||!e.ev.crit||e.ev.src!==h||own(e,b))return;if(b.z&&b.z.t<b.z.dur){b.z.t=0;return}const am=v.a/2;b.z=C.zone({src:h,follow:h,x:h.x,z:h.z,r:3.2*area(),dur:5,every:.5,school:"hollow",visual:"storm",onTick(l){for(const t of l)hit(b,t,am,"hollow")}})}}});

/* favours between two patrons: only offered when both halves are owned */
B("scald","pact","The Kettle Sings","smoke",{a:[20,8]},"Laojun's fire, the Dragon King's water. Foes both burning and chilled are scalded for {a#} damage every second.",{school:"ember",min:3,needs:[burns,chills],tick(dt,v,b){if(!ready(b,.25))return;for(const t of C.foesOf("hero"))if(has(t,"burn")&&(has(t,"chill")||has(t,"freeze"))&&readyOn(b,t,1)){hit(b,t,v.a,"ember");fx("burst",t.x,1,t.z,{school:"gale",n:10,speed:3,up:4})}}});
B("brandy","pact","Peach Brandy","gourd",{a:[9,3]},"The Queen Mother's fruit, Laojun's still. Fire on a foe with three or more doses of poison sets it all off: {a#} damage a dose, all around.",{school:"venom",min:3,needs:[burns,venoms],on:{status(e,v,b){if(e.s.id!=="burn"&&e.s.id!=="venom"||!foe(e.tgt)||!has(e.tgt,"burn")||stacks(e.tgt,"venom")<3||!readyOn(b,e.tgt,2))return;const t=e.tgt;C.after(.1,()=>{const n=stacks(t,"venom");if(!t.alive||!n)return;C.cleanse(t,"venom");blast(b,t.x,t.z,2.8,v.a*n,"venom",{knock:4})})}}});
B("patience","pact","Two Kinds of Patience","beads",{a:[.1,.02],b:[3,1]},"Guanyin waits, and so does Longevity. While shielded you have {a%} more critical chance. Critical hits give {b#} shield.",{school:"radiant",min:3,needs:[wards,crits],on:{preDamage(e,v){if(e.src===NB.hero&&NB.hero.shield>0)e.critChance=(e.critChance||0)+v.a},damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.3))C.shield(NB.hero,v.b)}}});
B("oldquarrel","pact","An Old Quarrel, Settled","fish",{a:[60,20]},"Nezha and the Dragon King, on the same side for once. Your ultimate freezes every foe for 2 seconds and deals {a#} damage to them.",{school:"rime",min:3,needs:[chills,["loud","threeheads","redsash","ringback","firetipped","instep"]],on:{ability(e,v,b){if(!e.a.ult)return;const h=e.h;C.after(.3,()=>blast(b,h.x,h.z,10,v.a,"rime",{ring:true,on:t=>{put(t,"freeze",{dur:2});put(t,"chill",{dur:5})}}))}}});
B("corkandwillow","pact","Cork and Willow","gourd",{a:[.12,.04]},"Guanyin indulges Nezha. Shield you gain also fills your gourd. With a full gourd you deal {a%} more damage.",{school:"radiant",min:3,needs:[wards,["loud","threeheads","redsash","sixanswers","lotusbones","instep"]],on:{shield(e){if(e.tgt===NB.hero)C.charge(e.amount*.25)},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.hero.toll>=100)e.amount*=1+v.a}}});
B("longdinner","pact","A Very Long Dinner","bowl",{a:[.16,.05]},"The Queen Mother pours, Longevity tells stories. Foes both blighted and poisoned are weakened and take {a%} more damage.",{school:"hollow",min:3,needs:[["greybynoon"],venoms],on:{status(e){if((e.s.id==="blight"||e.s.id==="venom")&&foe(e.tgt)&&has(e.tgt,"blight")&&has(e.tgt,"venom"))put(e.tgt,"weaken")},preDamage(e,v){if(mine(e)&&has(e.tgt,"blight")&&has(e.tgt,"venom"))e.amount*=1+v.a}}});

/* two gifts from the old life for every hero */
const O=(cls,id,name,glyph,school,v,desc,o)=>B(id,"oath",name,glyph,v,desc,Object.assign({cls,school,min:1},o));
O("monk","everyhair","Every Hair a Monkey","monkey","spirit",{a:[.4,.15]},"Every third basic blow is struck again by a small monkey who used to be a hair, for {a%} of its damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0)return;const st=e.ability&&e.ability.combo?e.ability.step:undefined;if(st!==undefined?st!==e.ability.combo-1:(b.n=(b.n||0)+1)%3)return;const t=e.tgt,am=e.dealt*v.a;C.after(.2,()=>{echo(b,t,am,"spirit");fx("burst",t.x,1.3,t.z,{school:"spirit",n:9,speed:5})})}}});
O("monk","furnaceeyes","Eyes From the Furnace","eye","ember",{a:[.09,.04]},"The first blow you land on any foe is a sure critical. You see through elites and bosses and deal {a%} more to them.",{on:{preDamage(e,v,b){if(direct(e)&&readyOn(b,e.tgt,999))e.forceCrit=true;if(mine(e)&&(e.tgt.boss||e.tgt.elite))e.amount*=1+v.a}}});
O("warrior","roomforone","Room for One More","pig","steel",{a:[.09,.035]},"Heavy attacks and Q, E and R deal {a%} more for every foe close to the one you hit, up to five.",{on:{preDamage(e,v){const s=slotOf(e);if(e.src===NB.hero&&foe(e.tgt)&&s>0&&s<5)e.amount*=1+v.a*Math.min(5,C.circle("hero",e.tgt.x,e.tgt.z,3.4).length)}}});
O("warrior","thinpatience","Thick Hide, Thin Patience","rake","steel",{a:[.05,.02],b:[6,3]},"Every wound you take annoys you: {a%} more damage for 6 seconds, up to five times. {b} more armour.",{mods(m,v){m.armor+=v.b},on:{damage(e){if(e.tgt===NB.hero&&e.src&&foe(e.src))put(NB.hero,"ballast")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"ballast");if(n)e.amount*=1+v.a*n}}}});
O("paladin","curtainfalls","The Curtain Comes Down","door","radiant",{a:[.7,.25],b:[10,4]},"Foes take back {a%} of what your shield stops, and all near you take {b#}.",{on:{damage(e,v,b){if(e.tgt!==NB.hero||!e.absorbed||!e.src||!foe(e.src)||!ready(b,.3))return;hit(b,e.src,e.absorbed*v.a,"radiant");blast(b,NB.hero.x,NB.hero.z,2.8,v.b,"radiant",{ring:true})}}});
O("paladin","moononsand","Moon on the Sand","moon","rime",{a:[10,4],b:[2,.8]},"A foe you kill leaves a pool of moonlight for 5 seconds. It burns foes for {a#} damage a second and mends you for {b#} while you stand in it.",{on:{death(e,v,b){if(!ready(b,2.2))return;const x=e.ent.x,z=e.ent.z,am=v.a/2;C.zone({src:NB.hero,x,z,r:2.6*area(),dur:5,every:.5,school:"rime",visual:"light",onTick(l,q){for(const t of l)hit(b,t,am,"rime");const h=NB.hero;if(h&&Math.hypot(h.x-q.x,h.z-q.z)<q.r&&ready(b,.95,"m"))C.heal(h,h,v.b,{quiet:true})}})}}});
O("priest","kindword","A Kind Word, Firmly","hand","radiant",{a:[.8,.3]},"Whenever you mend yourself or an ally, the nearest foe takes {a%} of it as damage.",{on:{heal(e,v,b){if(e.src!==NB.hero||e.amount<1)return;b.sum=(b.sum||0)+e.amount;if(b.sum<5)return;const t=C.nearest("hero",NB.hero.x,NB.hero.z,10);if(!t)return;const a=b.sum*v.a;b.sum=0;hit(b,t,a,"radiant");fx("beam",e.tgt.x,1.4,e.tgt.z,t.x,1.1,t.z,{school:"radiant",w:.14,dur:.22})}}});
O("priest","morningchant","The Morning Chant","sutra","spirit",{a:[1.6,.6],b:[7,4]},"Q, E and R set you mending for {a#} health a second for 4 seconds and give {b#} shield.",{on:{ability(e,v){if(!isSkill(e.a.slot))return;put(e.h,"regen",{dur:4,power:v.a/5});C.shield(e.h,v.b)}}});
O("mage","betweenwaves","Between the Waves","leaf","glass",{a:[11,5]},"Every third basic hit scatters: three jade leaves seek other foes for {a#} damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0)return;b.n=(b.n||0)+1;if(b.n%3)return;const t=e.tgt;for(let i=-1;i<2;i++)C.shoot({src:NB.hero,x:t.x,z:t.z,ang:NB.hero.face+i*.9,speed:15,range:10,r:.28,homing:5,hits:[t],school:"glass",visual:"shard",onHit(q){hit(b,q,v.a,"glass")}})}}});
O("mage","firewindrain","Fire, Then Wind, Then Rain","fan","gale",{a:[17,8]},"Hitting a foe with a different school than your last hit cracks it for {a#} Jade damage.",{on:{damage(e,v,b){if(!direct(e))return;const t=e.tgt,l=t.lastSchool;t.lastSchool=e.school;if(l&&l!==e.school&&t.hp>0&&readyOn(b,t,.5)){hit(b,t,v.a,"glass");fx("burst",t.x,1.2,t.z,{school:"glass",n:10,speed:6})}}}});
O("rogue","thirdbody","The Third Body","mask","hollow",{a:[.3,.1],b:[40,20]},"Once in every region a killing blow finds the wrong body. You stand beside it with {a%} health, unseen, and it bursts for {b#} damage.",{on:{lethal(l,v,b){if(l.prevent||b.used===S.region+1)return;b.used=S.region+1;l.prevent=true;const h=NB.hero,x=h.x,z=h.z;h.hp=Math.round(h.maxHp*v.a);C.cleanse(h);C.after(.05,()=>{blast(b,x,z,4,v.b,"hollow",{knock:8});put(h,"veil",{dur:2.5})});NB.slowmo(.35,.6);banner("Wrong Body","That one was only a skeleton. You have others.")}}});
O("rogue","loosepin","A Loose Hairpin","bone","steel",{a:[15,6]},"Critical hits shake a bone pin out of your sleeve. It finds another foe for {a#} damage.",{on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.25))return;const h=NB.hero,t=C.nearest("hero",h.x,h.z,10,[e.tgt])||e.tgt;C.shoot({src:h,x:h.x,z:h.z,ang:NB.ang(h,t),speed:20,range:14,r:.28,homing:6,target:t,school:"steel",visual:"knife",onHit(q){hit(b,q,v.a,"steel")}})}}});
O("hunter","longlook","A Good Long Look","eye","steel",{a:[.15,.06]},"You deal {a%} more to foes further away than six paces.",{on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.dist(NB.hero,e.tgt)>6)e.amount*=1+v.a}}});
O("hunter","gooddog","Good Dog","hound","verdant",{a:[.3,.12],b:[14,6]},"Xiaotian and other companions deal {a%} more. Every 3 seconds he picks a foe, marks it and nips it for {b#}.",{mods(m,v){m.minion+=v.a},tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,10);if(t&&ready(b,3)){hit(b,t,v.b,"verdant");put(t,"mark",{dur:3});fx("burst",t.x,.7,t.z,{school:"verdant",n:8,speed:4})}}});
O("warlock","smallprint","The Small Print","ledger","hollow",{a:[.06,.025]},"Every ailment on a foe makes your damage to it {a%} greater.",{on:{preDamage(e,v){if(mine(e)){const n=ails(e.tgt);if(n)e.amount*=1+v.a*n}}}});
O("warlock","strangersyears","Years From Strangers","brush","hollow",{a:[2,.8],b:[24,11]},"Every kill pays you {a#} health. At full health the balance is charged to the nearest foe instead: {b#} damage.",{on:{death(e,v,b){const h=NB.hero;if(own(e,b))return;if(h.hp<h.maxHp-1){C.heal(h,h,v.a,{quiet:true});return}const t=C.nearest("hero",e.ent.x,e.ent.z,8);if(t){fx("beam",e.ent.x,1,e.ent.z,t.x,1.1,t.z,{school:"hollow",w:.16,dur:.25});hit(b,t,v.b,"hollow")}}}});

function own(e,b){return!!(e.ev&&e.ev.tags&&e.ev.tags.boon===b.id)}
function isFight(n){return!!n&&(n.type==="fight"||n.type==="elite"||n.type==="boss")}

/* ---- hooks: one dispatcher per event, only boons, treasures and dishes that listen are called ---- */
const EV=["preDamage","damage","dash","death","ability","dodge","status","heal","shield","roomStart","roomClear","interrupt","proc","procUsed","lethal","beat"];
let depth=0;
function buildHooks(){
  const H={tick:[]};for(const k of EV)H[k]=[];
  const add=b=>{if(b.def.tick)H.tick.push(b);if(b.def.on)for(const k in b.def.on)H[k].push(b)};
  for(const b of S.boons)add(b);for(const k in S.gear){const g=S.gear[k];if(g&&g.power)add(g.power)}
  if(S.dish)add(S.dish);
  S.hooks=H;
}
function fire(k,e){
  if(!S||S.ended||!NB.hero||!NB.hero.alive||depth>10)return;
  const l=S.hooks[k];if(!l.length)return;depth++;
  try{for(let i=0;i<l.length;i++){const b=l[i];try{b.def.on[k](e,b.v,b)}catch(x){NB.fail(x,"boon "+b.id+" "+k)}}}finally{depth--}
}
let coinT=0;
function gold(n,at){if(!S)return;const g=n*(S.goldMul||1)+(S.frac||0),w=Math.floor(g);S.frac=g-w;if(w<=0)return;S.gold+=w;if(NB.time>coinT||coinT-NB.time>1){coinT=NB.time+.12;sfx("coin",{vol:.5})}NB.emit("gold",{n:w,total:S.gold,at:at||NB.hero})}
function listen(){
  NB.runOn("preDamage",e=>{if(e.tags&&e.tags.raw){e.amount=e.tags.raw;e.critChance=0;return}fire("preDamage",e)});
  NB.runOn("damage",e=>{
    const t=e.tgt;if(t.hp<=0&&foe(t)){const d={};for(const s of t.statuses)d[s.id]=s.stacks;t.dying=d}
    if(t===NB.hero&&e.src)S.hurtBy={name:e.src.name,boss:!!e.src.boss};
    if(e.src&&e.src.team==="hero")S.dealt+=e.dealt;
    fire("damage",e)});
  NB.runOn("death",e=>{
    const t=e.ent;if(!foe(t)||S.ended)return;S.kills++;
    if(t.boss){gold([70,95,120][S.region]||70,t)}else if(t.elite)gold(13+3*S.region,t);else if(!NB.game||NB.game.state!=="boss"){gold(NB.rand(1.6,3)+.4*S.region,t);if(NB.chance(.02))forage(wild(),1,t)}
    fire("death",e)});
  NB.runOn("lethal",l=>{
    const h=NB.hero;if(l.prevent||!S||S.ended)return;fire("lethal",l);if(l.prevent||S.lives<=0)return;
    S.lives--;l.prevent=true;h.hp=Math.round(h.maxHp*S.lifeHp);standUp(h);
    banner("Not Today","The old god kept a page back for you."+(S.lives?" There is one more.":""))});
  NB.runOn("roomClear",e=>{
    const n=e.node,h=NB.hero;if(!n||!h)return;S.depth++;S.rooms++;
    if(isFight(n)){
      gold(n.type==="boss"?0:8+3*S.region,h);S.shards+=n.type==="boss"?[10,16,30][S.region]:n.type==="elite"?3:1;
      const m=vig("supper");if(m)C.heal(h,h,h.maxHp*.03*m);
      if(n.type==="boss"&&!n.last)C.heal(h,h,h.maxHp*.35);
      harvest(n,h);
    }
    fire("roomClear",e);if(isFight(n))dishDown()});
  for(const k of["dash","ability","dodge","status","heal","shield","roomStart","interrupt","proc","procUsed"])NB.runOn(k,e=>fire(k,e));
}
/* after a killing blow that did not kill */
function standUp(h){
  C.cleanse(h);fx("column",h.x,h.z,{school:"radiant",dur:1,r:2});fx("ring",h.x,h.z,6,{school:"radiant",dur:.6});
  for(const t of C.circle("hero",h.x,h.z,6)){const a=NB.ang(h,t),k=12/(t.boss?99:t.mass);t.kx+=Math.sin(a)*k;t.kz+=Math.cos(a)*k;C.status(t,"stun",{src:h,dur:1})}
  NB.slowmo(.3,.8);sfx("reward");
}
NB.system("boons",dt=>{
  if(!S||S.ended||!NB.hero||!NB.hero.alive||!S.hooks||!S.hooks.tick.length)return;
  const g=NB.game&&NB.game.state;if(g!=="fight"&&g!=="boss")return;
  for(const b of S.hooks.tick){try{b.def.tick(dt,b.v,b)}catch(x){NB.fail(x,"boon tick "+b.id)}}
},55);
/* the beat: a skill that starts within a moment of the beat coming back is "in step". gap = seconds since it came back */
let beat0=0,beatEnd=-9;
NB.system("run beat",()=>{
  const h=NB.hero;if(!S||S.ended||!h)return;const b=h.beat||0;
  if(b>beat0+.05)fire("beat",{h,gap:beat0>0?0:NB.time-beatEnd});else if(b<=0&&beat0>0)beatEnd=NB.time;beat0=b;
},54);
const banner=(a,b)=>{try{NB.ui.banner(a,b||"",{})}catch(x){NB.fail(x,"run banner")}};

/* ---- merit for the next life (internal: vigil, shards), given out by the Old Earth God ---- */
const VIGIL=[
 {id:"hands",name:"Carry Water, Chop Wood",glyph:"fist",school:"steel",costs:[10,20,35,55,80],desc:l=>"All your damage is "+4*l+"% greater."},
 {id:"blanket",name:"An Extra Ladle",glyph:"bowl",school:"spirit",costs:[8,16,28,45,70],desc:l=>"Start with "+NB.n(12*l)+" more health."},
 {id:"breath",name:"A Page Kept Back",glyph:"ledger",school:"radiant",costs:[30,60,130],desc:l=>l<3?"Once a journey, a killing blow leaves you standing with "+(l>1?55:35)+"% health.":"Twice a journey, a killing blow leaves you standing with 55% health."},
 {id:"buttons",name:"A Pebble From His Own Mountain",glyph:"mountain",school:"steel",costs:[10,22,40,65],desc:l=>"Start with "+6*l+" armour."},
 {id:"supper",name:"Soup for the Road",glyph:"gourd",school:"verdant",costs:[14,32,60],desc:l=>"Mend "+3*l+"% of your health after every fight."},
 {id:"purse",name:"Something in Your Sleeve",glyph:"bag",school:"radiant",costs:[8,18,34],desc:l=>"Start every journey with "+30*l+" silver and "+2*l+" ingredients."},
 {id:"thread",name:"A Good Word Upstairs",glyph:"star",school:"spirit",costs:[15,30,55,85],desc:l=>"Blessings and treasures are of better make: "+10*l+"% more luck."},
 {id:"firstgift",name:"First in the Queue",glyph:"lotus",school:"glass",costs:[20,50],desc:l=>"The first blessing of every journey is "+NB.RARITY[l>1?2:1].name+" or better."},
 {id:"soles",name:"Straw Sandals, Double-Soled",glyph:"foot",school:"gale",costs:[12,28,50],desc:l=>"Move "+3*l+"% faster."},
 {id:"ear",name:"The Cork Left Loose",glyph:"gourd",school:"radiant",costs:[12,26,48],desc:l=>"Start with "+20*l+"% in your gourd, and "+3*l+"% more in every room."},
 {id:"haggle",name:"Introduced to the Turtle",glyph:"turtle",school:"ember",costs:[14,30,55],desc:l=>"The Old White Turtle asks "+8*l+"% less."},
 {id:"wick",name:"A Small Cloud of Your Own",glyph:"cloud",school:"gale",costs:[120],desc:()=>"One more dash."}
];
const vig=id=>(NB.save.vigil&&NB.save.vigil[id])||0;
R.vigil={
  list:()=>VIGIL.map(n=>{const l=Math.min(vig(n.id),n.costs.length),m=n.costs.length;return{id:n.id,name:n.name,icon:{glyph:n.glyph,school:n.school},level:l,max:m,cost:l<m?n.costs[l]:0,desc:n.desc(Math.max(1,l)),next:l&&l<m?n.desc(l+1):"",can:l<m&&NB.save.shards>=n.costs[l]}}),
  buy(id){const n=VIGIL.find(q=>q.id===id);if(!n)return false;const l=vig(id),c=n.costs[l];if(c===undefined||NB.save.shards<c)return false;NB.save.shards-=c;NB.save.vigil=NB.save.vigil||{};NB.save.vigil[id]=l+1;NB.persist();return true}
};

/* ---- cooking: what the road gives, and what the old god makes of it ---- */
const FOOD=R.food={
 peach:{name:"Flat Peach",one:"flat peach",many:"flat peaches",school:"glass"},
 ginseng:{name:"Ginseng Fruit",one:"ginseng fruit",many:"ginseng fruits",school:"radiant"},
 lotus:{name:"River Lotus Root",one:"lotus root",many:"lotus roots",school:"rime"},
 mushroom:{name:"Cloud-Ear Mushroom",one:"cloud-ear mushroom",many:"cloud-ear mushrooms",school:"hollow"},
 pepper:{name:"Fire Pepper",one:"fire pepper",many:"fire peppers",school:"ember"},
 tofu:{name:"Stone-Pressed Tofu",one:"block of stone tofu",many:"blocks of stone tofu",school:"steel"},
 ginger:{name:"Wild Ginger",one:"wild ginger root",many:"wild ginger roots",school:"verdant"},
 honey:{name:"Mountain Honey",one:"jar of mountain honey",many:"jars of mountain honey",school:"radiant"}
};
const foodIcon=id=>({glyph:id,school:FOOD[id].school});
R.ingredients=Object.keys(FOOD).map(id=>({id,name:FOOD[id].name,glyph:id,school:FOOD[id].school,icon:foodIcon(id)}));
const andList=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" and "+l[l.length-1];
const foodText=m=>andList(Object.keys(m).filter(k=>m[k]>0).map(k=>(m[k]===1?(/^[aeiou]/.test(FOOD[k].one)?"an ":"a "):m[k]+" ")+(m[k]===1?FOOD[k].one:FOOD[k].many)));
/* what grows where */
const GROWS=[{lotus:4,tofu:2,mushroom:2,ginger:2,honey:1},{pepper:4,ginger:2,honey:2,tofu:2,mushroom:1},{peach:3,honey:2.5,mushroom:2,lotus:1,tofu:1.5,ginger:1.5}];
const wild=()=>{const g=GROWS[S?S.region:0]||GROWS[0];return wpick(Object.keys(g),k=>g[k])};
function forage(id,n=1,at){if(!S||!FOOD[id]||n<=0)return;S.pantry[id]=(S.pantry[id]||0)+n;NB.emit("ingredient",{id,name:FOOD[id].name,icon:foodIcon(id),n,at:at||NB.hero,total:S.pantry[id]})}
const forageAll=m=>{for(const k in m)forage(k,m[k])};
function harvest(n,h){
  if(n.type==="boss"){if(!n.last)forageAll({ginseng:1,peach:1});return}
  if(n.type==="elite"){forage(wild(),1,h);forage(NB.chance(.35)?NB.chance(.4)?"ginseng":"peach":wild(),1,h)}else if(NB.chance(.85))forage(wild(),1,h);
}
/* a dish has the shape of a boon while it lasts. heal = share of health, fights = how long, now() = lasting effect */
const DISHES=R.dishes=[
 {id:"lotusbroth",name:"Lotus Root in Clear Broth",glyph:"lotus",school:"rime",needs:{lotus:2,tofu:1},heal:.4,fights:4,rarity:1,v:{a:36},desc:"every room starts with a shield of {a#}.",say:"The holes are where the river used to talk through.",on:{roomStart(e,v){C.shield(NB.hero,v.a)}}},
 {id:"stonetofu",name:"Stone Tofu, Five Ways",glyph:"tofu",school:"steel",needs:{tofu:3},heal:.4,fights:4,rarity:1,v:{a:34},desc:"{a} more armour.",say:"All five ways are the same way. It is very dependable tofu.",mods(m,v){m.armor+=v.a}},
 {id:"gingersoup",name:"Ginger Soup for Wet Monks",glyph:"ginger",school:"verdant",needs:{ginger:2,honey:1},heal:.45,fights:4,rarity:1,v:{a:.1,b:.25},desc:"nothing harmful clings to you for longer than a second. Move {a%} faster, and all healing is {b%} stronger.",say:"If you are not sweating, it is only tea.",mods(m,v){m.speed+=v.a;m.heal+=v.b},on:{status(e){if(e.tgt===NB.hero&&e.s.def.harmful)e.s.t=Math.min(e.s.t,1)}}},
 {id:"dumplings",name:"Cloud-Ear Dumplings",glyph:"mushroom",school:"hollow",needs:{mushroom:2,ginger:1},heal:.35,fights:4,rarity:1,v:{a:.18,b:.2},desc:"cooldowns are {a%} shorter and you gain {b%} more of your resource.",say:"They listen while you chew. Chew politely.",mods(m,v){m.cdr+=v.a;m.gain+=v.b}},
 {id:"noodles",name:"Fire-Pepper Noodles",glyph:"pepper",school:"ember",needs:{pepper:2,tofu:1},heal:.3,fights:4,rarity:1,v:{a:17},desc:"every third basic blow breathes fire: {a#} damage to everything in front of you, and it burns.",say:"You will taste it now, and again later, and then the demons will.",on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0||!ready(b,.12))return;b.n=(b.n||0)+1;if(b.n%3)return;const h=NB.hero,a=NB.ang(h,e.tgt),l=5.5*area();for(const t of C.cone("hero",h.x,h.z,a,1.1,l)){hit(b,t,v.a,"ember");put(t,"burn",{stacks:2,power:.7})}for(let i=1;i<4;i++)fx("burst",h.x+Math.sin(a)*i*1.6,1,h.z+Math.cos(a)*i*1.6,{school:"ember",n:9,speed:4+i,up:1})}}},
 {id:"redboy",name:"Red Boy's Dare",glyph:"pepper",school:"ember",needs:{pepper:3},heal:.1,fights:4,rarity:2,v:{a:.12,b:.3},desc:"{a%} more critical chance, and critical hits deal {b%} more.",say:"Nobody has finished the bowl. Two have finished the argument.",mods(m,v){m.crit+=v.a;m.critMul+=v.b*2}},
 {id:"smokeeye",name:"Smoke-Eye Tea",glyph:"eye",school:"gale",needs:{pepper:1,ginger:1,mushroom:1},heal:.25,fights:4,rarity:2,v:{a:.45,b:.06},desc:"critical hits are {a%} more likely to leave you Struck True, and it comes back sooner. {b%} more critical chance.",say:"One cup, and you can see through walls. Mostly you see other walls.",mods(m,v){m.crit+=v.b},on:{damage(e,v){const h=NB.hero;if(e.crit&&direct(e)&&!e.struckTrue&&!h.proc&&(h.procCd||0)<=2.5&&NB.chance(v.a))light()}}},
 {id:"riceballs",name:"Rice Balls as Big as a Fist",glyph:"fist",school:"steel",needs:{tofu:1,lotus:1,pepper:1},heal:.35,fights:4,rarity:1,v:{a:.35,b:32},desc:"heavy attacks deal {a%} more and shake the ground for {b#} damage around the target.",say:"There is no rice in them. There was a misunderstanding.",mods(m,v){m.slot[1]+=v.a},on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&ready(b,.6))blast(b,e.tgt.x,e.tgt.z,3,v.b,"steel",{ring:true,knock:5})}}},
 {id:"somersault",name:"Somersault Buns",glyph:"cloud",school:"gale",needs:{honey:1,mushroom:1,ginger:1},heal:.35,fights:4,rarity:1,v:{a:15,b:.06},desc:"one more dash, and dashing through foes deals {a#} damage. Move {b%} faster.",say:"Eat sitting down. Really. Hold on to something.",mods(m,v){m.dashes+=1;m.speed+=v.b},on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,len=((h.def.dash&&h.def.dash.dist)||4.6)+.5;C.after(.12,()=>{for(const t of C.line("hero",x,z,e.a,len,2.2))hit(b,t,v.a,"gale",{knock:4});for(let i=0;i<3;i++)fx("burst",x+Math.sin(e.a)*len*i/2.5,.5,z+Math.cos(e.a)*len*i/2.5,{school:"gale",n:7,speed:3})})}}},
 {id:"marshal",name:"The Marshal's Breakfast",glyph:"pig",school:"radiant",needs:{tofu:2,mushroom:1,honey:1},heal:.5,fights:5,rarity:2,v:{a:.18,b:.06},desc:"deal {a%} more damage and move {b%} slower.",say:"It serves nine. He would like it noted that he shared.",mods(m,v){m.dmg+=v.a;m.speed-=v.b}},
 {id:"congee",name:"Eight-Treasure Congee, Four Short",glyph:"bowl",school:"radiant",needs:{lotus:1,mushroom:1,tofu:1,honey:1},heal:.45,fights:5,rarity:2,v:{a:.4,b:15},desc:"your gourd fills {a%} faster, and every room starts with {b}% in it.",say:"The other four treasures are friendship. He counted twice.",on:{damage(e,v){if(mine(e))C.charge(e.dealt/(e.tgt.boss?55:28)*v.a)},roomStart(e,v){C.charge(v.b)}}},
 {id:"peachhalves",name:"Peach Halves in Honey",glyph:"honey",school:"verdant",needs:{peach:1,honey:2},heal:.55,fights:4,rarity:2,v:{a:2.4,b:9},desc:"every kill mends {a#} health, and Struck True hits mend {b#}.",say:"Three thousand years on the tree, and you ate it in two bites.",on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true})},damage(e,v,b){if(trueHit(b,e))C.heal(NB.hero,NB.hero,v.b)}}},
 {id:"flatpeach",name:"A Whole Flat Peach",glyph:"peach",school:"glass",needs:{peach:2,honey:1},heal:1,fights:0,rarity:2,v:{a:34},desc:"{a#} more health for the rest of the journey.",say:"Eat it slowly. Somewhere a banquet is one short.",now(v){bonus("maxHp",v.a)}},
 {id:"ginsengsilk",name:"Ginseng Fruit, Caught in Silk",glyph:"ginseng",school:"radiant",needs:{ginseng:1,honey:1},heal:1,fights:5,rarity:3,v:{a:.4},desc:"the first killing blow leaves you standing with {a%} health.",say:"It looks at you while you eat it. That is how you know it is fresh.",on:{lethal(l,v,b){if(l.prevent||b.used)return;b.used=true;l.prevent=true;const h=NB.hero;h.hp=Math.round(h.maxHp*v.a);standUp(h);banner("Not Today","Forty-seven thousand years, all at once.");endDish()}}},
 {id:"sagesoup",name:"Fruit Soup for Difficult Sages",glyph:"pot",school:"spirit",needs:{ginseng:1,lotus:1,peach:1},heal:.8,fights:5,rarity:3,v:{a:8},desc:"one blow every {a} seconds does nothing to you at all.",say:"It turns out they were only ever hungry.",on:{preDamage(e,v,b){if(e.tgt!==NB.hero||!e.src||!foe(e.src)||e.kind==="dot"||!ready(b,v.a))return;e.cancel=true;const h=NB.hero;fx("ring",h.x,h.z,1.6,{school:"radiant",dur:.35});fx("burst",h.x,1.2,h.z,{school:"radiant",n:12,speed:5});sfx("block")}}},
 {id:"ironpellets",name:"Iron Pellets, Molten Copper",glyph:"mountain",school:"steel",cls:"monk",needs:{ginger:1},heal:0,fights:0,rarity:2,v:{a:.07,b:10},desc:"{a%} more damage and {b} more armour for the rest of the journey.",say:"The old menu. He put ginger in it this time.",now(v){S.pellets=1;bonus("dmg",v.a);bonus("armor",v.b)}}
];
const dishById=id=>DISHES.find(d=>d.id===id);
for(const d of DISHES)if(d.fights)NB.defStatus("dish_"+d.id,{name:d.name,glyph:d.glyph,school:d.school,harmful:false,dur:9999,maxStacks:9,dish:true});
const canCook=d=>Object.keys(d.needs).every(k=>(S.pantry[k]||0)>=d.needs[k]);
const missing=d=>{const m={};for(const k in d.needs){const q=d.needs[k]-(S.pantry[k]||0);if(q>0)m[k]=q}return m};
const missN=d=>{const m=missing(d);let n=0;for(const k in m)n+=m[k];return n};
const dishFights=d=>d.fights?d.fights+(owned("attable")?1:0):0;
const dishText=(d,mend=true)=>{const e=fill(d.desc,d.v,null),n=dishFights(d);return(mend&&d.heal?(d.heal>=1?"Mend all your health. ":"Mend "+Math.round(d.heal*100)+"% of your health. "):"")+(n?"For "+n+" fights, "+e:e[0].toUpperCase()+e.slice(1))};
function dishBuff(){const h=NB.hero,q=S.dish;if(!h||!q)return;let s=C.has(h,"dish_"+q.id);if(!s)s=C.status(h,"dish_"+q.id);if(s){s.stacks=q.left;s.t=s.dur=9999}}
function endDish(){const q=S.dish;if(!q)return;S.dish=null;if(NB.hero)C.cleanse(NB.hero,"dish_"+q.id);C.after(0,()=>{if(S&&!S.ended)R.recalc()})}
function dishDown(){const q=S.dish;if(!q)return;q.left--;if(q.left<=0){endDish();NB.emit("dish",{id:q.id,name:q.name,left:0});return}dishBuff();NB.emit("dish",{id:q.id,name:q.name,left:q.left})}
function serve(d){
  for(const k in d.needs)S.pantry[k]-=d.needs[k];if(S.dish)endDish();S.cooked++;const k="cooked",m=mem();m[k]=m[k]||{};m[k][d.id]=1;
  if(d.now)d.now(d.v);if(d.fights){S.dish={id:d.id,def:d,v:d.v,name:d.name,icon:{glyph:d.glyph,school:d.school},left:dishFights(d),desc:fill(d.desc,d.v,null)}}
  R.recalc();if(d.heal)mend(d.heal);dishBuff();sfx("eat");NB.emit("dish",{id:d.id,name:d.name,left:S.dish?S.dish.left:0});
}
const pantryList=()=>Object.keys(FOOD).map(id=>({id,name:FOOD[id].name,icon:foodIcon(id),count:S.pantry[id]||0}));
function dishChoice(d){const can=canCook(d),m=missing(d);return{title:d.name,desc:dishText(d),rarity:d.rarity,icon:{glyph:d.glyph,school:d.school},kind:"dish",tag:can?foodText(d.needs):"Still needs "+foodText(m),flavour:d.say,id:d.id,needs:d.needs,can,missing:m,apply(){if(!canCook(d))return false;serve(d);return true}}}
/* one free bowl, everything you can cook, then the nearest misses so that a player learns the recipes */
function kitchenReward(){
  const open=DISHES.filter(d=>(!d.cls||d.cls===S.classId)&&!(d.id==="ironpellets"&&S.pellets)),can=open.filter(canCook).sort((a,b)=>b.rarity-a.rarity),not=open.filter(d=>!canCook(d)).sort((a,b)=>missN(a)-missN(b)||b.rarity-a.rarity);
  const soup={title:"The Old God's Plain Soup",desc:"Mend 35% of your health. No questions asked, and none answered.",rarity:0,icon:{glyph:"pot",school:"verdant"},kind:"dish",tag:"Free",flavour:"It is always the same soup. That is what is good about it.",id:"plainsoup",needs:{},can:true,missing:{},apply(){mend(.35);S.cooked++;sfx("eat");return true}};
  return{kitchen:true,title:"The Camp Kitchen",sub:recall("cook",COOK),school:"ember",pantry:pantryList(),dish:S.dish,choices:[soup].concat(can.slice(0,6).concat(not).slice(0,7).map(dishChoice))};
}
/* a basket that completes, or nearly completes, a dish; the text says which */
function basket(o={}){
  const d=o.dish||NB.pick(DISHES.filter(d=>!d.cls&&!d.needs.ginseng&&d.id!==o.not)),m=Object.assign({},d.needs);if(o.plus)for(const k in o.plus)m[k]=(m[k]||0)+o.plus[k];
  return{give:m,dish:d,text:foodText(m)[0].toUpperCase()+foodText(m).slice(1)+". Enough for "+d.name+": "+(d.fights?"for "+dishFights(d)+" fights, ":"")+fill(d.desc,d.v,null)};
}
const hint=id=>{const l=DISHES.filter(d=>d.needs[id]&&!d.cls),d=recall("hint."+id,l);return"The old god puts it in "+d.name+"."};
const basketPicks=e=>{const l=NB.shuffle(DISHES.filter(d=>!d.cls&&!d.needs.ginseng)).slice(0,3);return l.map((d,i)=>{const b=basket({dish:d,plus:e?{[["peach","ginseng","honey"][i]]:1}:null});return plain(["Basket From the Bank","Basket From the Roadside","Basket Somebody Dropped"][i],b.text,Object.keys(d.needs)[0],FOOD[Object.keys(d.needs)[0]].school,"food",()=>forageAll(b.give),e?2:1,"Ingredients")})};

/* ---- treasures (internal: gear). STAT[key] = [words, how it is shown]: 0 plain, 1 per cent, 2 health like, 3 points of the gourd ---- */
const STAT={dmg:["damage",1],crit:["critical chance",1],critMul:["critical damage",1],haste:["attack speed",1],basic:["basic attack damage",1],heavy:["heavy attack damage",1],skill:["Q, E and R damage",1],
 maxHp:["health",2],armor:["armour",0],ward:["shield in every room",2],speed:["movement",1],heal:["healing",1],cdr:["shorter cooldowns",1],gain:["resource gained",1],toll:["in your gourd every room",3],luck:["luck",1],leech:["of damage as health",1],gold:["silver found",1]};
const amtOf=(k,x)=>{const t=STAT[k][1];return t===1?(x*100<9.95?num(x*100):Math.round(x*100))+"%":t===2?NB.n(x):t===3?num(x)+"%":num(x)};
const statText=(k,v)=>"+"+amtOf(k,v)+" "+STAT[k][0];
const SLOT={
 weapon:{main:["dmg",.07],extra:{crit:.03,critMul:.12,haste:.05,basic:.09,heavy:.11,skill:.1,leech:.006}},
 coat:{main:["maxHp",15],extra:{armor:6,ward:7,speed:.03,heal:.08,cdr:.03,gain:.07}},
 charm:{main:null,extra:{crit:.035,cdr:.045,gain:.1,toll:5,luck:.12,gold:.16,skill:.09,haste:.05,dmg:.04,ward:6}}
};
const WEAPON={monk:["staff",["Black Iron Staff","Growing Cudgel"]],warrior:["rake",["Nine-Toothed Rake","Marshal's Rake"]],paladin:["staff",["Moon-Wood Staff","River Staff"]],priest:["staff",["Nine-Ringed Staff","Walking Staff"]],mage:["fan",["Plantain Fan","Palm-Leaf Fan"]],rogue:["bone",["Bone Blades","Hairpin Knives"]],hunter:["bow",["Shrine Bow","Hunting Bow"]],warlock:["brush",["Judge's Brush","Wolf-Hair Brush"]]};
const COATS=["Patched Cassock","Tiger-Hide Kilt","Straw Raincoat","Cloud-Hemmed Robe","Pilgrim's Jacket"],
 CHARMS=[["Wind-Settling Pearl","orb"],["Jade Rabbit's Pestle","moon"],["Small Purple Gourd","gourd"],["String of Bodhi Seeds","beads"],["Paper Charm","rune"],["Peach Stone","peach"],["Dragon Scale","fish"],["Hair in a Twist of Paper","monkey"]];
const ADJ=[["Mule-Chewed","Borrowed","Twice-Pawned","River-Damp","Left-Behind"],["Incense-Smoked","Well-Blessed","Cloud-Washed","Jade-Set","Monk-Mended"]],OF=["of the Water Palace","of the Third Heaven","of the Burnt Valley","of the Tenth Life","of the Lotus Pond","of the Long Road West"];
const FLAVOUR={weapon:["It weighs whatever the person asking to hold it cannot lift.","Somebody has cut eighty notches in the handle, and started on one more.","It was a pillar, or a tree, or a gift. The seller could not agree with himself.","It hums when it is near somebody who lies. It hums most of the time.","Heaven has asked for it back, twice, in writing."],
 coat:["Fire will not burn it, water will not wet it, and the mule will not leave it alone.","There is a rice cake in the left sleeve. There is always a rice cake in the left sleeve.","Eighteen patches. The original robe is thought to be underneath.","An abbot once burned down his own monastery to keep one of these.","Cut for somebody taller, or somebody on a cloud."],
 charm:["Do not answer if it says your name.","A hermit swapped it for a radish, and still thinks about the radish.","It is warm on the side that faces west.","Laojun has eleven of these. He used to have twelve.","It belonged to a demon who only wanted to be asked nicely."]};
/* powers of Immortal and Heavenly treasures: the same shape as boons, p = 0 or 1 */
const POWER={
 weapon:[
  {id:"lastword",name:"The Last Word",glyph:"nova",school:"steel",v:{a:[.5,.25]},desc:"Every fifth basic hit lands again for {a%} of its damage.",say:"It has never lost an argument. It has lost several friends.",on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0)return;b.n=(b.n||0)+1;if(b.n%5)return;const t=e.tgt,am=e.dealt*v.a;C.after(.12,()=>echo(b,t,am,e.school))}}},
  {id:"fromabove",name:"Hello From Above",glyph:"cloud",school:"gale",v:{a:[.18,.1]},desc:"You deal {a%} more to foes above 80% health.",say:"It is polite to announce yourself. It does not say when.",on:{preDamage(e,v){if(mine(e)&&e.tgt.hp>e.tgt.maxHp*.8)e.amount*=1+v.a}}},
  {id:"thunderloan",name:"Thunder on Loan",glyph:"bolt",school:"gale",v:{a:[22,15]},desc:"Critical hits jump to another foe for {a#} damage.",say:"Due back at the Ministry last spring.",on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.3))return;const t=C.nearest("hero",e.tgt.x,e.tgt.z,6,[e.tgt]);if(t){fx("beam",e.tgt.x,1.2,e.tgt.z,t.x,1.2,t.z,{school:"gale",w:.12,dur:.2});hit(b,t,v.a,"gale")}}}},
  {id:"courtesy",name:"A Bandit's Courtesy",glyph:"coin",school:"radiant",v:{a:[2,1],b:[3,2]},desc:"Kills with a heavy attack drop {a} more silver and put {b}% in your gourd.",say:"He always said thank you. That is how they caught him.",on:{death(e,v){if(e.ev&&e.ev.src===NB.hero&&slotOf(e.ev)===1){gold(v.a,e.ent);C.charge(v.b)}}}},
  {id:"shortsermon",name:"The Short Sermon",glyph:"sutra",school:"spirit",v:{a:[3,2]},desc:"Finishing a foe with Q, E or R mends {a#} health.",say:"Be good. That is the whole of it. The rest is emphasis.",on:{death(e,v){if(e.ev&&e.ev.src===NB.hero&&isSkill(slotOf(e.ev)))C.heal(NB.hero,NB.hero,v.a)}}},
  {id:"answersname",name:"It Knows Your Name",glyph:"gourd",school:"hollow",v:{a:[.5,.25]},desc:"What you strike with Struck True is struck again a second later for {a%} of the damage.",say:"It called out. He answered. That was the mistake.",on:{damage(e,v,b){if(!trueHit(b,e))return;const t=e.tgt,am=e.dealt*v.a;C.after(1,()=>{echo(b,t,am,"hollow");if(t.alive)fx("burst",t.x,1.2,t.z,{school:"hollow",n:14,speed:5})})}}}],
 coat:[
  {id:"notyet",name:"The Not Yet Robe",glyph:"rope",school:"spirit",v:{a:[45,30]},desc:"Once a room, when you fall below 30% health, gain {a#} shield.",say:"Death read the label and went to ask a colleague.",on:{roomStart(e,v,b){b.used=false},damage(e,v,b){const h=NB.hero;if(e.tgt===h&&!b.used&&h.hp>0&&h.hp<h.maxHp*.3){b.used=true;C.shield(h,v.a,h.maxHp);fx("ring",h.x,h.z,2,{school:"spirit",dur:.5})}}}},
  {id:"warmlining",name:"Lined With Furnace Ash",glyph:"flame",school:"ember",v:{a:[10,7]},desc:"Foes close to you take {a#} damage every second.",say:"Laojun would like to know who swept his floor.",tick(dt,v,b){if(ready(b,1)){const h=NB.hero;for(const t of C.circle("hero",h.x,h.z,2.6))hit(b,t,v.a,"ember")}}},
  {id:"emptyskin",name:"The Coat It Left Behind",glyph:"cloak",school:"hollow",v:{a:[8,5]},desc:"Every dash gives {a#} shield, once every 2 seconds.",say:"A cicada wore it first. Then a monk. Ten times.",on:{dash(e,v,b){if(ready(b,2))C.shield(e.h,v.a)}}},
  {id:"nursery",name:"The Pond Nurse's Apron",glyph:"lotus",school:"verdant",v:{a:[2,1.5]},desc:"Go 5 seconds without a wound and you mend {a#} health every second while you fight.",say:"She counts the fish every evening. She is still one short.",on:{damage(e,v,b){if(e.tgt===NB.hero)b.hurt=NB.time}},tick(dt,v,b){if(NB.time-(b.hurt||0)>5&&ready(b,1))C.heal(NB.hero,NB.hero,v.a,{quiet:true})}},
  {id:"hedgehog",name:"The Friendly Hedgehog",glyph:"trap",school:"steel",v:{a:[15,11]},desc:"Foes that wound you take {a#} damage.",say:"He meant it as a hug.",on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,.4))hit(b,e.src,v.a,"steel")}}}],
 charm:[
  {id:"rudeword",name:"A Rude Word in Sanskrit",glyph:"rune",school:"hollow",v:{a:[34,22],b:[1.5,1]},desc:"Interrupting a foe deals {a#} damage to it and takes {b} seconds off Q, E and R.",say:"The scholars translate it as an expression of surprise.",on:{interrupt(e,v,b){if(!foe(e.ent))return;hit(b,e.ent,v.a,"hollow");for(let s=2;s<5;s++)cut(s,v.b)}}},
  {id:"earlybird",name:"The Hour of the Rooster",glyph:"hourglass",school:"glass",v:{a:[.2,.12]},desc:"You deal {a%} more for the first 10 seconds of every room.",say:"One crow from the right bird and a centipede falls down dead. It has happened.",on:{roomStart(e,v,b){b.from=NB.time},preDamage(e,v,b){if(mine(e)&&NB.time-(b.from||0)<10)e.amount*=1+v.a}}},
  {id:"borrowedlotus",name:"A Lotus, Briefly",glyph:"lotus",school:"radiant",v:{a:[26,18]},desc:"Your ultimate leaves you {a#} shield and mends as much.",say:"Return it before she counts them.",on:{ability(e,v){if(e.a.ult){C.shield(e.h,v.a);C.heal(e.h,e.h,v.a)}}}},
  {id:"papercrane",name:"A Crane Folded From a Bill",glyph:"wing",school:"hollow",v:{a:[15,10]},desc:"Q, E and R send out a crane that seeks a foe for {a#} damage.",say:"Unpaid, but beautifully made.",on:{ability(e,v,b){if(isSkill(e.a.slot)&&ready(b,.4))crane(b,e.h.x,e.h.z,NB.rand(NB.TAU),v.a)}}},
  {id:"spareear",name:"One of Six Ears",glyph:"monkey",school:"spirit",v:{a:[.08,.06]},desc:"Kills have a {a%} chance to ready Q, E and R.",say:"It hears things a moment before they happen. It mostly hears complaints.",on:{death(e,v){if(NB.chance(v.a))for(let s=2;s<5;s++)cut(s,99)}}}]
};
function makeGear(slot,o={}){
  const def=SLOT[slot],q=o.rarity!==undefined?o.rarity:rollRarity(o),rg=S?S.region:0,k=(1+.32*q)*(1+.28*rg),st={};
  const put=(id,b)=>{const v=b*k*NB.rand(.88,1.14);st[id]=(st[id]||0)+(STAT[id][1]===1?Math.round(v*1000)/1000:Math.max(1,Math.round(v)))};
  if(def.main)put(...def.main);
  const keys=NB.shuffle(Object.keys(def.extra)),n=(def.main?0:1)+[NB.chance(.5)?1:0,1,2,2][q];for(let i=0;i<n;i++)put(keys[i],def.extra[keys[i]]);
  const w=WEAPON[S&&S.classId]||WEAPON.warrior,ch=NB.pick(CHARMS);let glyph=slot==="weapon"?w[0]:slot==="coat"?"cloak":ch[1];const noun=slot==="weapon"?NB.pick(w[1]):slot==="coat"?NB.pick(COATS):ch[0];
  const it={slot,rarity:q,stats:st,name:q<2?NB.pick(ADJ[q])+" "+noun:noun+" "+NB.pick(OF),flavour:NB.pick(FLAVOUR[slot]),icon:{glyph,school:["steel","verdant","glass","radiant"][q]},special:null,power:null};
  if(q>=2){const worn=S&&S.gear[slot]&&S.gear[slot].power,p=NB.pick(POWER[slot].filter(p=>!worn||p.id!==worn.id)),v={};for(const x in p.v)v[x]=p.v[x][0]+p.v[x][1]*(q-2);
    it.power={id:p.id,def:p,v};it.special={name:p.name,desc:fill(p.desc,v)};if(q===3){it.name=p.name;it.flavour=p.say;it.icon={glyph:slot==="weapon"?glyph:p.glyph,school:p.school}}}
  it.lines=Object.keys(st).map(x=>statText(x,st[x]));it.desc=it.lines.concat(it.special?[it.special.desc]:[]).join("\n");
  return it;
}
R.makeGear=makeGear;
/* text against what is worn: the change stands behind each line, what would be lost comes last */
function compare(it){
  const w=S.gear[it.slot];if(!w)return{worn:null,desc:it.desc,diff:[]};
  const lines=[],lost=[],diff=[];
  for(const k in it.stats){const x=it.stats[k]-(w.stats[k]||0),same=Math.abs(x)<(STAT[k][1]===1?.002:.5);if(!same)diff.push({stat:STAT[k][0],up:x>0,by:amtOf(k,Math.abs(x))});lines.push(statText(k,it.stats[k])+(w.stats[k]?same?" (same)":" ("+(x>0?"+":"-")+amtOf(k,Math.abs(x))+")":""))}
  for(const k in w.stats)if(!(k in it.stats)){lost.push(amtOf(k,w.stats[k])+" "+STAT[k][0]);diff.push({stat:STAT[k][0],up:false,by:amtOf(k,w.stats[k])})}
  if(w.special)lost.push(w.special.name);
  if(it.special)lines.push(it.special.desc);if(lost.length)lines.push("Gives up "+lost.join(", ")+".");
  return{worn:w,desc:lines.join("\n"),diff};
}
function gearChoice(it){const c=compare(it);return{title:it.name,desc:c.desc,rarity:it.rarity,icon:it.icon,kind:"gear",tag:{weapon:"Weapon",coat:"Robe",charm:"Charm"}[it.slot]+(c.worn?", instead of "+c.worn.name:""),flavour:c.desc.length<120?it.flavour:"",item:it,compare:c,apply(){S.gear[it.slot]=it;R.recalc();sfx("gearUp")}}}

/* ---- rarity, boon offers ---- */
function rollRarity(o={}){
  const rg=S?S.region:0,l=(o.luck||0)+((NB.hero&&NB.hero.mods.luck)||0),r=Math.random();
  const p3=.015+.02*rg+.05*l,p2=p3+.08+.05*rg+.14*l,p1=p2+.32+.04*rg+.22*l;
  return NB.clamp(r<p3?3:r<p2?2:r<p1?1:0,o.min||0,3);
}
const owned=id=>S.boons.find(b=>b.id===id);
const open=d=>!owned(d.id)&&(!d.cls||d.cls===S.classId)&&(!d.needs||d.needs.every(g=>g.some(owned)||(g.nat&&(NATURAL[S.classId]||[]).includes(g.nat))));
const maxed=b=>b.level>=b.def.max;
function addBoon(id,rarity=0){
  const d=BOONS[id];if(!d||!S)return null;let b=owned(id);
  if(b){if(maxed(b))return b;b.level++;b.rarity=Math.max(b.rarity,rarity)}
  else{b={id,def:d,name:d.name,patron:d.patron,patronName:PATRONS[d.patron].name,school:d.school,icon:{glyph:d.glyph,school:d.school},rarity:Math.max(rarity,d.min),level:1};S.boons.push(b)}
  b.v=valuesOf(d,b.rarity,b.level);b.desc=fill(d.desc,b.v);R.recalc();return b;
}
R.addBoon=addBoon;
function boonChoice(d,rarity){const q=Math.max(rarity,d.min);return{title:d.name,desc:fill(d.desc,valuesOf(d,q,1)),rarity:q,icon:{glyph:d.glyph,school:d.school},kind:"boon",tag:PATRONS[d.patron].name,id:d.id,patron:d.patron,apply(){addBoon(d.id,q);sfx("boon")}}}
function upChoice(b){return{title:b.name,desc:fill(b.def.desc,b.v,valuesOf(b.def,b.rarity,b.level+1)),rarity:b.rarity,icon:b.icon,kind:"upgrade",tag:"Level "+b.level+" \u2192 "+(b.level+1),id:b.id,patron:b.patron,apply(){addBoon(b.id);sfx("boon")}}}
const ups=(n,f)=>NB.shuffle(S.boons.filter(b=>!maxed(b)&&(!f||f(b)))).slice(0,n).map(upChoice);
/* n different gifts of one patron (or of any, patron = null) */
function offer(patron,n,o={}){
  let pool=LIST.filter(d=>open(d)&&(patron?d.patron===patron:GIVERS.includes(d.patron))),out=[];
  const pacts=LIST.filter(d=>d.patron==="pact"&&open(d));if(pacts.length&&NB.chance(patron?.3:.4))out.push(boonChoice(NB.pick(pacts),3));
  while(out.length<n&&pool.length){const q=rollRarity(o),d=wpick(pool,x=>x.min>q?.12:1);pool=pool.filter(x=>x!==d&&(patron||x.patron!==d.patron));out.push(boonChoice(d,q))}
  /* a gift you already hold may come back stronger */
  if(!o.fresh&&out.length>=n&&NB.chance(.3)){const u=ups(1,b=>!patron||b.patron===patron)[0];if(u)out[n-1]=u}
  if(out.length<n)for(const u of ups(n,b=>!out.some(c=>c.id===b.id))){if(out.length>=n)break;out.push(u)}
  return out;
}

/* ---- rewards behind doors ---- */
function bonus(k,v){S.bonus[k]=(S.bonus[k]||0)+v}
const mend=p=>{const h=NB.hero;C.heal(null,h,h.maxHp*p/(h.mods.heal||1))};
const hurt=p=>{const h=NB.hero;h.hp=Math.max(1,Math.round(h.hp-h.maxHp*p));NB.render.hurt&&NB.render.hurt(.6)};
const plain=(title,desc,glyph,school,kind,apply,rarity=1,tag="")=>({title,desc,rarity,icon:{glyph,school},kind,tag,apply});
const goldFor=()=>Math.round((46+16*S.region)*NB.rand(.9,1.15));
const goldPick=n=>plain("The Whole Bowl",n+" silver. The Buddha is said not to count it.","coin","radiant","gold",()=>{S.gold+=n;NB.emit("gold",{n,total:S.gold,at:NB.hero});sfx("coin")});
const healPick=()=>plain("Soup by the Road","Mend 35% of your health.","bowl","verdant","heal",()=>mend(.35),0);
const KIND={
 gear:{label:"Left by the Road",icon:{glyph:"bag",school:"steel"},make:e=>({title:"Left by the Road",sub:"Somebody put these down to rest their arms, and never came back. Take one.",school:"steel",choices:NB.shuffle(["weapon","coat","charm"]).map(s=>gearChoice(makeGear(s,e?{luck:.5,min:1}:{})))})},
 gold:{label:"The Offering Bowl",icon:{glyph:"coin",school:"radiant"},make:()=>{const n=goldFor();return{title:"The Offering Bowl",sub:"The shrine is empty and the bowl is full. The statue is looking the other way.",school:"radiant",choices:[goldPick(n),plain("Half, and a Bow",Math.round(n/2)+" silver for you. The statue seems pleased: mend 20% of your health.","hand","verdant","gold",()=>{gold(n/2/(S.goldMul||1));mend(.2)}),plain("Leave It Fuller","Put in a button and a good intention. 8 merit for the next life.","lotus","steel","shards",()=>{S.shards+=8})]}}},
 heart:{label:"A Warm Stone",icon:{glyph:"heart",school:"verdant"},make:e=>({title:"A Warm Stone",sub:"It has been part of a mountain for a long time. It would like to try being part of you.",school:"verdant",choices:[plain("Keep It by Your Heart",NB.n(e?34:24)+" more health.","heart","verdant","maxhp",()=>{bonus("maxHp",e?34:24)}),plain("Sew It in the Lining",(e?17:12)+" more armour.","shield","steel","armor",()=>{bonus("armor",e?17:12)}),healPick()]})},
 temper:{label:"A Cooling Furnace",icon:{glyph:"anvil",school:"ember"},make:()=>({title:"A Cooling Furnace",sub:"Laojun is out, and the coals are still red. Something you already own could go back in.",school:"ember",choices:ups(3)})},
 oath:{label:"Who You Were Before",icon:{glyph:"mountain",school:"spirit"},make:e=>{const l=LIST.filter(d=>d.patron==="oath"&&open(d)).map(d=>boonChoice(d,Math.max(1,rollRarity({luck:e?.6:.2}))));return{title:PATRONS.oath.name,sub:sayOf("oath"),school:"spirit",choices:l.concat(ups(3-l.length,b=>b.patron==="oath")).concat(ups(1,b=>b.patron!=="oath")).slice(0,3)}}},
 larder:{label:"A Full Basket",icon:{glyph:"mushroom",school:"verdant"},make:e=>({title:"A Full Basket",sub:"Good things to eat, and nobody near them. Carry one home to the old god's pot.",school:"verdant",choices:basketPicks(e)})},
 heal:{label:"Soup by the Road",icon:{glyph:"bowl",school:"verdant"},make:()=>({title:"Soup by the Road",sub:"Nobody is guarding it. It is only soup.",school:"verdant",choices:[healPick(),plain("Take the Bowl",NB.n(12)+" more health.","shield","steel","maxhp",()=>{bonus("maxHp",12)},0)]})}
};
const sayOf=p=>recall("say."+p,PATRONS[p].say);
function boonReward(p,e){const P=PATRONS[p],first=!S.boons.length,o={luck:e?.45:0,min:Math.max(e?1:0,first?vig("firstgift"):0)};return{title:P.name,sub:sayOf(p),patronTitle:P.title,school:P.school,patron:p,choices:offer(p,3,o)}}
R.rewardFor=node=>{
  if(!S||!node)return null;let r=null;const e=node.type==="elite";
  if(node.type==="boss")r=bossReward(node);
  else if(node.type==="shop")r=shopStock(node);
  else if(node.type==="rest")return kitchenReward();
  else if(node.type==="event")r=eventReward(node);
  else{const[k,p]=String(node.reward||"heal").split(":");r=k==="boon"?boonReward(PATRONS[p]?p:NB.pick(GIVERS),e):(KIND[k]||KIND.heal).make(e)}
  if(!r)return null;
  if(!r.choices.length)r.choices.push(goldPick(goldFor()));
  if(r.choices.length<2&&!r.shop)r.choices.push(goldPick(goldFor()));
  return r;
};
function bossReward(){
  const b=[["What the River Gave Back","He had been sitting on it. You may take one."],["Under the Last Fire","Three things in the ash, and none of them burned."],["What Was in the Sack","You did what you came for."]][S.region];
  const l=offer(null,2,{luck:.8,min:2,fresh:true});l.push(gearChoice(makeGear(NB.pick(["weapon","coat","charm"]),{rarity:NB.chance(.35)?3:2})));
  return{title:b[0],sub:b[1],school:"radiant",choices:l};
}

/* ---- the Old White Turtle, who sells ---- */
function shopStock(){
  const k=(1-.08*vig("haggle"))*(1+.12*S.region),price=n=>Math.round(n*k/5)*5,items=[];
  const add=(c,cost)=>{const a=c.apply;c.cost=price(cost);c.sold=false;c.can=()=>!c.sold&&S.gold>=c.cost;c.buy=()=>{if(!c.can())return false;S.gold-=c.cost;c.sold=true;a();R.recalc();sfx("shop");return true};c.apply=c.buy;items.push(c)};
  for(const c of offer(null,2,{luck:.15,fresh:true}))add(c,70+30*c.rarity);
  const g=gearChoice(makeGear(NB.pick(["weapon","coat","charm"]),{luck:.3}));add(g,45+28*g.rarity);
  const near=DISHES.filter(d=>!d.cls&&!d.needs.ginseng&&!canCook(d)).sort((a,b)=>missN(a)-missN(b)).slice(0,4),d=near.length?NB.pick(near):null;
  if(d){const m=missing(d);add(plain("What Your Pot Is Missing",foodText(m)[0].toUpperCase()+foodText(m).slice(1)+". Then you can cook "+d.name+": "+fill(d.desc,d.v,null),Object.keys(m)[0],FOOD[Object.keys(m)[0]].school,"food",()=>forageAll(m),1,"Ingredients"),12+13*missN(d))}
  add(plain("River-Weed Soup","Mend 40% of your health. The weed is included. So is some of the river.","bowl","verdant","heal",()=>mend(.4),0,"Food"),35);
  const u=ups(1)[0];if(u)add(u,75);else add(plain("Dry Socks",NB.n(20)+" more health.","foot","gale","maxhp",()=>{bonus("maxHp",20)},1,"Clothing"),60);
  return{shop:true,title:"The Old White Turtle",sub:"Goods carried, goods found, goods that floated up",school:"rime",choices:items,get gold(){return S.gold}};
}

/* ---- recalc: everything that shapes the hero's numbers ---- */
R.recalc=()=>{
  const h=NB.hero;if(!h||!S)return;const m=C.baseMods(),t={maxHp:0,ward:0,toll:0,gold:0};
  const add=(k,v)=>{if(k in t)t[k]+=v;else if(k==="basic")m.slot[0]+=v;else if(k==="heavy")m.slot[1]+=v;else if(k==="skill"){m.slot[2]+=v;m.slot[3]+=v;m.slot[4]+=v}else if(typeof m[k]==="number")m[k]+=v};
  if(h.def&&typeof h.def.mods==="function"){try{h.def.mods(m,h)}catch(x){NB.fail(x,"class mods")}}
  add("dmg",.04*vig("hands"));add("maxHp",12*vig("blanket"));add("armor",6*vig("buttons"));add("luck",.1*vig("thread"));add("speed",.03*vig("soles"));add("toll",3*vig("ear"));add("dashes",vig("wick"));
  for(const k in S.bonus)add(k,S.bonus[k]);
  for(const b of S.boons){b.def.mods&&b.def.mods(m,b.v);if(b.def.maxHp)t.maxHp+=b.def.maxHp(b.v)}
  for(const s in S.gear){const g=S.gear[s];if(g)for(const k in g.stats)add(k,g.stats[k])}
  if(S.dish&&S.dish.def.mods)S.dish.def.mods(m,S.dish.v);
  m.crit=Math.min(.75,m.crit);m.cdr=Math.min(.5,m.cdr);m.haste=Math.min(1.9,m.haste);m.speed=Math.min(1.6,m.speed);m.leech=Math.min(.06,m.leech);
  S.goldMul=1+t.gold;S.ward=t.ward;S.tollStart=t.toll;h.mods=m;
  const old=h.maxHp;h.maxHp=Math.max(40,Math.round(h.def.hp+t.maxHp));if(h.maxHp>old)h.hp+=h.maxHp-old;h.hp=Math.min(h.hp,h.maxHp);
  h.dashN=Math.min(h.dashN,m.dashes);buildHooks();
};

/* ---- how hard: health of common foes and demon kings, and damage, per region (read by foes.js and combat.js) ---- */
const HARD=R.hard=[{hp:2.5,boss:3.5,dmg:2.7,bossDmg:2.4},{hp:3,boss:4.2,dmg:3.5,bossDmg:2.9},{hp:3.7,boss:4.3,dmg:3.8,bossDmg:3.5}];
const setHard=n=>{const h=HARD[n.region||0]||HARD[0];NB.difficulty={foeHp:n.type==="boss"?h.boss:h.hp,foeDmg:n.type==="boss"?h.bossDmg:h.dmg}};

/* ---- run structure ---- */
const BOSS=["The King of Miraculous Answers","The Bull Demon King","Yellow Brows"],PLACE=["The Heaven-Reaching River","The Flaming Mountains","The False Thunderclap Temple"],SUB=["Eight hundred li of dark water","Eight hundred li of fire","A paradise with the paint still wet"];
R.places=PLACE;R.bosses=BOSS;
const node=(type,o)=>Object.assign({type,region:S.region,index:S.index,depth:S.depth,seed:NB.irand(1,2e9)},o);
const kitchen=()=>node("rest",{label:"The Camp Kitchen",sub:pantryN()?"Cook, "+pantryN()+" things in your sleeve":"Free soup",icon:{glyph:"pot",school:"ember"},reward:"rest"});
const shop=()=>node("shop",{label:"The Old White Turtle",sub:"Shop",icon:{glyph:"turtle",school:"rime"},reward:"shop"});
const pantryN=()=>{let n=0;for(const k in S.pantry)n+=S.pantry[k];return n};
function fightNode(type,reward){
  const[k,p]=reward.split(":"),P=PATRONS[p],K=KIND[k],sub=type==="elite"?"Hard fight":"Fight";
  return P?node(type,{reward,label:P.name,sub,icon:{glyph:P.glyph,school:P.school}}):node(type,{reward,label:K.label,sub,icon:K.icon});
}
R.firstNode=()=>{S.index=0;return fightNode("fight","boon:"+pickPatron([]))};
/* patrons who already favour you come back a little more often */
const pickPatron=not=>wpick(GIVERS.filter(p=>!not.includes(p)),p=>1+Math.min(1.2,.45*S.boons.filter(b=>b.patron===p).length));
R.nextDoors=()=>{
  if(!S)return[];
  const at=NB.game&&NB.game.node;
  if(at&&at.type==="boss"){if(at.last)return[];S.region=Math.min(2,at.region+1);S.index=0;const n=fightNode("fight","boon:"+pickPatron([]));n.sub=PLACE[S.region];return[n]}
  S.index++;const i=S.index;
  if(i===ROOMS)return[kitchen(),shop()];
  if(i>ROOMS)return[node("boss",{label:BOSS[S.region],sub:PLACE[S.region],icon:{glyph:["fish","bull","sack"][S.region],school:["rime","ember","radiant"][S.region]},last:S.region===2,reward:"boss"})];
  const n=i===1||NB.chance(.45)?2:3,out=[],ps=[],used={};
  const roll=()=>{
    const can=[["boon",5.4],["gear",used.gear?0:2],["gold",used.gold?0:.9],["heart",used.heart?0:1],["larder",used.larder?0:.9],["temper",used.temper||S.boons.filter(b=>!maxed(b)).length<2?0:1.5],["oath",used.oath||S.oathIn===S.region||S.depth<3||!LIST.some(d=>d.patron==="oath"&&open(d))?0:1.3]];
    const k=out.length===0&&NB.chance(.6)?"boon":wpick(can,x=>x[1])[0];if(k==="boon"){const p=pickPatron(ps);ps.push(p);return"boon:"+p}used[k]=1;return k;
  };
  for(let j=0;j<n;j++)out.push(fightNode("fight",roll()));
  if(!ps.length)out[0]=fightNode("fight","boon:"+pickPatron(ps));
  /* one hard door from the third room on; a story behind one door, twice a region at most */
  if(i>=2&&(i===3||NB.chance(.4+.1*S.region))){const d=NB.pick(out);d.type="elite";d.sub="Hard fight"}
  if(i>=1&&S.events<2&&(i===2&&!S.events||NB.chance(.3))){const ev=pickEvent(),q=out.findIndex(d=>d.type!=="elite");if(ev&&q>=0){S.events++;out[q]=node("event",{event:ev.id,label:ev.title,sub:"Something else",icon:ev.icon,reward:"event"})}}
  else if(i>=3&&!S.cookIn&&pantryN()>=5&&NB.chance(.4)){S.cookIn=1;const q=out.findIndex(d=>d.type!=="elite");if(q>=0)out[q]=kitchen()}
  else if(i>=3&&!S.shopIn&&S.gold>=90&&NB.chance(.35)){S.shopIn=1;if(out[out.length-1].type!=="elite")out[out.length-1]=shop()}
  return NB.shuffle(out);
};
NB.on("roomStart",e=>{if(!S||S.ended||!e.node)return;const n=e.node;setHard(n);if(n.region!==undefined&&n.region!==S.region)S.region=n.region;if(n.region!==S.evR){S.evR=n.region;S.events=0;S.shopIn=0;S.cookIn=0}if(n.reward==="oath")S.oathIn=n.region;
  const h=NB.hero;if(!h)return;if(S.ward)C.shield(h,S.ward);if(S.tollStart)C.charge(S.tollStart);if(!S.begun){S.begun=true;C.charge(20*vig("ear"));for(let i=0;i<2*vig("purse");i++)forage(wild(),1,h)}dishBuff()});

R.begin=id=>{
  S=R.state={classId:id,region:0,index:0,depth:0,rooms:0,gold:30*vig("purse"),boons:[],gear:{weapon:null,coat:null,charm:null},pantry:{},dish:null,cooked:0,time:0,kills:0,shards:0,dealt:0,
    bonus:{},events:0,evR:0,shopIn:0,cookIn:0,seenEvents:[],lives:vig("breath")>=3?2:vig("breath")?1:0,lifeHp:vig("breath")>1?.55:.35,goldMul:1,frac:0,hurtBy:null,ended:false,hooks:null};
  beat0=0;beatEnd=-9;NB.difficulty={foeDmg:1,foeHp:1};buildHooks();listen();
};
const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
const inPlace=i=>PLACE[i].replace("The ","the ");
R.end=win=>{
  if(!S)return{win:!!win,classId:NB.save.lastClass,title:"",lines:[],time:0,kills:0,depth:0,shards:0,boons:[],gear:{}};
  if(S.summary)return S.summary;
  S.ended=true;const st=NB.save.stats,by=st.byClass[S.classId]=st.byClass[S.classId]||{runs:0,wins:0,best:0};
  st.runs++;by.runs++;st.kills+=S.kills;if(win){st.wins++;by.wins++}st.bestDepth=Math.max(st.bestDepth,S.depth);by.best=Math.max(by.best||0,S.depth);
  const got=S.shards+(win?25:0);NB.save.shards+=got;NB.persist();
  const who=S.hurtBy&&S.hurtBy.name,full=win&&(mem().asked||asking()),line=win?full?"Eighty-one. The ink is dry.":"Eighty-one, for a breath. Then the last line ran, and the ledger said eighty again.":who?"Fell to "+who.replace(/^The /,"the ")+" at "+inPlace(S.region)+". The ledger still says eighty.":"Turned back at "+inPlace(S.region)+". The ledger still says eighty.";
  return S.summary={win:!!win,classId:S.classId,title:win?"Eighty-One":"Five Fingers, Same Sky",lines:[line,S.kills+" demons sent home in "+clock(S.time)+(S.cooked?", "+S.cooked+(S.cooked===1?" bowl":" bowls")+" eaten":"")+".",got+" merit carried into the next life."],
    time:S.time,kills:S.kills,depth:S.depth,region:S.region,place:PLACE[S.region],killer:who||"",gold:S.gold,shards:got,cooked:S.cooked,count:win?81:80,run:st.runs,wins:st.wins,
    boons:S.boons.map(b=>({id:b.id,name:b.name,desc:b.desc,icon:b.icon,rarity:b.rarity,level:b.level,patron:b.patron,patronName:b.patronName})),gear:Object.assign({},S.gear)};
};

/* ---- memory of lines: the ones heard lately are skipped, also across runs ---- */
const mem=()=>NB.save.seen||(NB.save.seen={});
function recall(key,list){
  if(!list||!list.length)return null;if(list.length===1)return list[0];
  const s=mem(),r=Array.isArray(s[key])?s[key]:[],all=list.map((_,i)=>i),free=all.filter(i=>!r.includes(i)),i=NB.pick(free.length?free:all);
  s[key]=r.filter(x=>x!==i).concat(i).slice(-Math.max(1,Math.floor(list.length*.7)));return list[i];
}
const once=k=>{const s=mem();if(s[k])return false;s[k]=1;return true};

/* ---- story events, after episodes of the novel. own = a line for the hero who has been here before ---- */
const giftOf=(p,q)=>{const l=LIST.filter(d=>d.patron===p&&open(d)&&d.min<=q);return l.length?NB.pick(l):null};
const giftPick=(title,lead,p,q,glyph,pay)=>{
  const d=giftOf(p,q),sc=PATRONS[p].school;if(!d)return plain(title,lead+" "+NB.n(30)+" more health.",glyph,sc,"maxhp",()=>{pay();bonus("maxHp",30)},2);
  return plain(title,lead+" "+d.name+": "+fill(d.desc,valuesOf(d,q,1)),glyph,sc,"boon",()=>{pay();addBoon(d.id,q);sfx("boon")},q,PATRONS[p].name)};
const foodPick=(title,lead,m,glyph,school,extra)=>{const t=foodText(m),k=Object.keys(m)[0];return plain(title,(lead?lead+" ":"")+t[0].toUpperCase()+t.slice(1)+". "+hint(k),glyph||k,school||FOOD[k].school,"food",()=>{forageAll(m);extra&&extra()},1,"Ingredients")};
const EVENTS=[
 {id:"altar",title:"Two Paper Children",icon:{glyph:"lantern",school:"ember"},region:[0],text:["n:Two paper children sit on the altar in real red shoes. The village could not bear to send the real ones this year. The river has not noticed yet."],
  own:{warrior:"h:I've sat on that altar. In a dress. There's a draught.",monk:"h:Last time I was the boy. I was adorable."},
  make:()=>[giftPick("Sit Down in Their Place","Lose 20% of your health.","guanyin",2,"lotus",()=>hurt(.2)),foodPick("Eat the Offerings","Somebody should.",{tofu:2,honey:1}),plain("Send Them Home by Boat","Mend 30% of your health and gain 4 merit.","lantern","radiant","heal",()=>{mend(.3);S.shards+=4})]},
 {id:"well",title:"The King in the Well",icon:{glyph:"crown",school:"rime"},region:[0],text:["n:A king lies at the bottom of the well. He has been there three years, perfectly kept, and would like to go home. He is not light."],
  own:{warrior:"h:They told me there was treasure down here. They always tell me that."},
  make:()=>{const g=gearChoice(makeGear(NB.pick(["coat","charm"]),{rarity:2}));g.title="Carry Him Up: "+g.title;g.desc="Lose 15% of your health.\n"+g.desc;const a=g.apply;g.apply=()=>{hurt(.15);a()};
   return[g,plain("Borrow the Pearl From His Mouth","6% more critical chance. He says he was not using it.","orb","rime","stat",()=>bonus("crit",.06),2),plain("Close the Lid, Kindly","Mend 30% of your health.","door","spirit","heal",()=>mend(.3),0)]}},
 {id:"crossing",title:"The Stone at the Crossing",icon:{glyph:"turtle",school:"rime"},region:[0],when:()=>toldN()>=6,text:["n:There is a stone at the old crossing. Somebody has scratched a line in it for every day since you went over. There are a great many lines, and all of them are neat."],
  make:()=>[plain("Count Them","9 merit. You lose your place twice, and start again.","sutra","steel","shards",()=>{S.shards+=9;mem().counted=1}),plain("Scratch One More",NB.n(28)+" more health.","mountain","rime","maxhp",()=>bonus("maxHp",28),2),plain("Sit Where He Sits","Mend 45% of your health. You can see the whole road from here.","turtle","spirit","heal",()=>mend(.45))]},
 {id:"wrongfan",title:"A Fan, Freely Given",icon:{glyph:"fan",school:"ember"},region:[1],text:["n:A very old woman lends you a fan the size of a door. She asks for nothing. She is smiling rather a lot."],
  own:{mage:"h:That's a copy. I have sold that copy. Twice.",monk:"h:Oh no. I've had this fan. My tail still doesn't lie flat."},
  make:()=>[plain("Wave It at the Fire","Even odds. The fire goes out and you mend fully, or it does not and you lose 20% of your health.","fan","gale","gamble",()=>{if(NB.chance(.5)){mend(1);banner("The Fire Goes Out","The old woman looks deeply annoyed.")}else{hurt(.2);banner("The Fire Goes Up","It was the other fan.")}}),giftPick("Use It as a Bellows","Lose 15% of your health.","laojun",2,"flame",()=>hurt(.15)),foodPick("Hand It Back, Politely","She did not expect manners.",{ginger:2,pepper:1})]},
 {id:"cakes",title:"Rice Cakes, Very Fresh",icon:{glyph:"bowl",school:"ember"},region:[1],text:["n:A boy sells rice cakes from a barrow that is slightly on fire. The cakes are too hot to hold. So is the barrow. So is the boy."],
  own:{warrior:"h:How many have you got? No. Altogether."},
  make:()=>{const l=[plain("Ask Him the Way","Move 5% faster. He knows where the ground is only warm.","foot","gale","stat",()=>bonus("speed",.05)),foodPick("Fan the Barrow Out","Lose 8% of your health.",{pepper:3},"pepper","ember",()=>hurt(.08))];l.unshift(S.gold>=30?plain("Buy the Lot","Lose 30 silver. Mend 60% of your health.","coin","radiant","heal",()=>{S.gold-=30;mend(.6)}):plain("Buy One","He lets you off the price. Mend 30% of your health.","bowl","ember","heal",()=>mend(.3)));return l}},
 {id:"childintree",title:"A Child in a Pine Tree",icon:{glyph:"flame",school:"ember"},region:[1],text:["n:A boy hangs from a pine by his wrists and calls for help. Bandits, he says. He is seven, he says. The rope has not left a mark on him."],
  own:{mage:"h:You come down from there this minute.",monk:"h:That's my nephew. He is about to set fire to me.",priest:"h:I know. I know. But what if, this time, it is a child?"},
  make:()=>[giftPick("Carry Him on Your Back","Lose 15% of your health. He gets heavier with every step.","laojun",2,"mountain",()=>hurt(.15)),foodPick("Tell Him His Mother Is Looking for Him","He goes red, drops what he was holding, and runs.",{pepper:3}),plain("Walk On, Whistling","10 more armour. He throws things.","shield","steel","armor",()=>bonus("armor",10))]},
 {id:"blank",title:"The Blank Scriptures",icon:{glyph:"sutra",school:"radiant"},region:[2],text:["n:Two clerks push a stack of scrolls across the counter. Every one of them is empty. The clerks cough, and look at your begging bowl."],
  own:{priest:"h:Nothing written, and nothing left out. I've come to think these were the good ones."},
  make:()=>{const l=[plain("Take the Blank Ones","12 merit. They are very restful.","sutra","spirit","shards",()=>{S.shards+=12}),plain("Read One Aloud","Every room starts with 10% in your gourd.","gourd","radiant","stat",()=>bonus("toll",10),2)];l.unshift(S.gold>=45?plain("Hand Over the Bowl","Lose 45 silver. All your damage is 12% greater.","coin","radiant","stat",()=>{S.gold-=45;bonus("dmg",.12)},2):plain("Complain to the Management","Lose 20% of your health. All your damage is 9% greater.","fist","ember","stat",()=>{hurt(.2);bonus("dmg",.09)},2));return l}},
 {id:"robes",title:"The Abbot Who Loved Robes",icon:{glyph:"cloak",school:"glass"},region:[2],text:["n:An abbot of two hundred and seventy shows you his robes. He has eight hundred of them. He would so like to see yours."],
  own:{monk:"h:Show him ours. Go on, show him. What could happen?",priest:"h:Wukong is not allowed to answer this one."},
  make:()=>{const g=gearChoice(makeGear("coat",{rarity:NB.chance(.3)?3:2})),a=g.apply;g.title="Swap With Him: "+g.title;g.desc="Lose 15% of your health in the fire that follows.\n"+g.desc;g.apply=()=>{hurt(.15);a()};
   return[g,plain("Say It Is at the Laundry",NB.n(24)+" more health.","cloak","spirit","maxhp",()=>bonus("maxHp",24)),plain("Admire All Eight Hundred","Mend 50% of your health. It takes the whole night.","hourglass","glass","heal",()=>mend(.5),0)]}},
 {id:"cymbals",title:"Inside the Cymbals",icon:{glyph:"cymbal",school:"radiant"},region:[2],text:["n:Something claps shut around you. It is dark, and round, and perfectly quiet. After a while you notice that you are very slowly melting."],
  own:{monk:"h:Not the cymbals. Anything but the cymbals."},
  make:()=>{const u=ups(2),l=[plain("Listen","5% more critical chance. In here you can hear where everything is thin.","cymbal","radiant","stat",()=>bonus("crit",.05),2),plain("Sleep Until Somebody Opens It","Mend 35% of your health.","moon","spirit","heal",()=>mend(.35),0)];if(u.length>1)l.unshift(plain("Drill Your Way Out","Lose 25% of your health. "+u[0].title+" and "+u[1].title+" each rise a level.","staff","steel","upgrade",()=>{hurt(.25);u[0].apply();u[1].apply()},2));return l}},
 {id:"ginsengtree",title:"The Tree at Five Villages",icon:{glyph:"ginseng",school:"verdant"},text:["n:One fruit is left on the tree. It is shaped like a small child, asleep. Strike it with metal, catch it in silk, and do not let it touch the earth."],
  own:{warrior:"h:I had one once. I swallowed it whole. I couldn't tell you a thing about it.",monk:"h:For the record, I put the tree back."},
  make:()=>{const l=[plain("Shake the Tree","Even odds. Two ginseng fruits, or a branch: lose 20% of your health.","roots","verdant","gamble",()=>{if(NB.chance(.5)){forage("ginseng",2);banner("Caught","One in each sleeve. They seem comfortable.")}else{hurt(.2);banner("Not Caught","The tree is ten thousand years old, and has met thieves.")}}),plain("Water the Roots","Mend 35% of your health.","drop","verdant","heal",()=>mend(.35))];if(S.gold>=40)l.unshift(foodPick("Strike With Metal, Catch in Silk","Lose 40 silver.",{ginseng:1,peach:1},"ginseng","radiant",()=>{S.gold-=40}));else l.unshift(foodPick("Pick Up What Fell","The small things nobody wanted.",{mushroom:2,honey:1}));return l}},
 {id:"pillars",title:"Five Pillars at the End of the World",icon:{glyph:"palm",school:"radiant"},text:["n:Five pink pillars hold up the edge of the sky. Somebody has written on the middle one. The ground is warm here, and slightly lined."],
  own:{monk:"h:That's my handwriting. I would also like to apologise for the smell."},
  make:()=>[plain("Sign Your Name","12% more damage with Q, E and R. The pillar twitches.","brush","steel","stat",()=>bonus("skill",.12),2),plain("Leave No Mark at All",NB.n(28)+" more health.","palm","radiant","maxhp",()=>bonus("maxHp",28)),plain("Tickle It","Even odds. 60 silver falls out of the sky, or a mountain does: lose 15% of your health.","hand","gale","gamble",()=>{if(NB.chance(.5)){gold(60);banner("Something Laughs","It is a very large laugh, a long way up.")}else{hurt(.15);banner("The Hand Turns Over","It has done that before.")}})]},
 {id:"twoofyou",title:"Somebody Wearing Your Face",icon:{glyph:"mask",school:"hollow"},text:["n:A traveller sits by the road with your face, your weapon and your bad knee. You both say good evening at the same time."],
  own:{monk:"h:Count the ears. Go on. Six.",rogue:"h:That's good work. Who did your cheekbones?"},
  make:()=>{const l=[plain("Walk Together a While","Mend 35% of your health. Neither of you mentions it.","foot","spirit","heal",()=>mend(.35)),plain("Compare Weapons","15% more critical damage.","twinblade","steel","stat",()=>bonus("critMul",.15))];
   const b=S.boons.filter(x=>x.patron!=="oath"&&x.patron!=="pact").sort((x,y)=>x.rarity+x.level-y.rarity-y.level)[0],u=S.boons.filter(x=>x!==b&&x.level<=x.def.max-2).sort((x,y)=>y.rarity-x.rarity)[0];
   if(b&&u)l.unshift(plain("Decide Which of You Is Real","Lose "+b.name+". "+u.name+" rises two levels.","mask","hollow","trade",()=>{S.boons.splice(S.boons.indexOf(b),1);addBoon(u.id);addBoon(u.id);sfx("boon")},2));return l}},
 {id:"contests",title:"Three Small Contests",icon:{glyph:"pot",school:"ember"},text:["n:Three wizards have set out a chopping block, a sharp sword and a pot of boiling oil. It is all in fun, they explain. The king is watching."],
  own:{monk:"h:Is the oil hot? I've been wanting a bath.",paladin:"h:I'll hold the towels."},
  make:()=>{const u=ups(2),l=[plain("Pray for Rain First","Every room starts with "+NB.n(14)+" shield. You have friends in the weather.","drop","rime","stat",()=>bonus("ward",14)),plain("Hold the Coats","40 silver. Three coats, and none of them asks for his back.","bag","radiant","gold",()=>gold(40),0)];l.unshift(u.length>1?plain("Get In the Oil","Lose 25% of your health. "+u[0].title+" and "+u[1].title+" each rise a level.","pot","ember","upgrade",()=>{hurt(.25);u[0].apply();u[1].apply()},2):giftPick("Get In the Oil","Lose 20% of your health.","laojun",2,"pot",()=>hurt(.2)));return l}},
 {id:"deer",title:"The Deer That Got Away",icon:{glyph:"beast",school:"spirit"},text:["n:A white deer stands in the road in the hat of a high official. It looks at you with great dignity. Then it eats the hat."],
  own:{hunter:"h:Xiaotian. Leave it. It outranks us."},
  make:()=>[giftPick("Lead It Home","Lose 12% of your health. It does not care to be led.","longevity",2,"hourglass",()=>hurt(.12)),plain("Share Your Lunch","4% more critical chance. It shows you where things are soft.","eye","verdant","stat",()=>bonus("crit",.04),2),plain("Ask for the Rest of the Hat","35 silver. There was a button.","coin","radiant","gold",()=>gold(35),0)]},
 {id:"matchmaker",title:"The Matchmaker of Western Liang",icon:{glyph:"heart",school:"glass"},text:["n:A minister bows to the ground. Her queen has seen you from the balcony. There is a palace, a kingdom, and a supper going cold."],
  own:{priest:"h:Please tell her that I am flattered, and running.",warrior:"h:I could be talked into it. I'm only saying that nobody has tried."},
  make:()=>[plain("Stay for Supper","Mend 60% of your health. Leave by the window, and leave 25 silver on the sill.","heart","glass","heal",()=>{S.gold=Math.max(0,S.gold-25);mend(.6)}),giftPick("Send Regrets, in Verse","Lose 12% of your health. It has to rhyme.","queen",2,"peach",()=>hurt(.12)),plain("Accept Something for the Road","Move 3% faster and gain 7 armour. She has very good taste.","cloak","glass","stat",()=>{bonus("speed",.03);bonus("armor",7)})]},
 {id:"motherchild",title:"The Stream of Mother and Child",icon:{glyph:"drop",school:"rime"},text:["n:The water is clear, and very cold. The ferrywoman looks at you, then at your cup. She begins to laugh, and has to sit down."],
  own:{warrior:"h:Never again. I felt it kick.",priest:"h:I would rather not. I would really rather not."},
  make:()=>[plain("Drink",NB.n(42)+" more health. Move 4% slower. They think it will be a girl.","drop","rime","maxhp",()=>{bonus("maxHp",42);bonus("speed",-.04)},2),foodPick("Ask What Is So Funny","She tells you, and gives you something for the journey.",{ginger:1,lotus:2}),plain("Fill a Flask, for Later","Mend 30% of your health. Not yours to drink. Yours to pour on something.","vial","rime","heal",()=>mend(.3),0)]},
 {id:"sisters",title:"Seven Sisters and a Table",icon:{glyph:"rope",school:"hollow"},text:["n:Seven sisters have laid a table for you. The noodles are moving. There is a thread around your ankle, very fine, and it leads upstairs."],
  make:()=>[giftPick("Pull the Thread","Lose 15% of your health.","nezha",2,"rope",()=>hurt(.15)),foodPick("Take Only the Tofu","You check it first. It is only tofu.",{tofu:2,mushroom:2}),plain("Say Grace, at Great Length","Mend 25% of your health and gain 6 armour. They lose interest.","beads","spirit","armor",()=>{mend(.25);bonus("armor",6)})]},
 {id:"blot",title:"The Page With the Blot",icon:{glyph:"ledger",school:"hollow"},text:["n:A page blows down the road. It is a list of names with a thick black line through every one. The ink is five hundred years old, and still annoyed."],
  own:{warlock:"h:That's mine. That is page thirteen hundred and fifty. Nobody move.",monk:"h:I can explain."},
  make:()=>[plain("Write Yourself In","Even odds. "+NB.n(38)+" more health, or "+NB.n(12)+" less.","brush","hollow","gamble",()=>{if(NB.chance(.5)){bonus("maxHp",38);banner("Accepted","Nobody ever checks the margins.")}else{bonus("maxHp",-12);banner("Smudged","You feel a birthday go.")}}),plain("Hand It In","10 merit. There is a form.","ledger","steel","shards",()=>{S.shards+=10}),plain("Fold It Into a Crane","Cooldowns are 4% shorter. It flies better than it reads.","wing","hollow","stat",()=>bonus("cdr",.04))]},
 {id:"washing",title:"The Old God's Washing",icon:{glyph:"cloak",school:"spirit"},text:["n:A line of washing hangs between two peaks, where no line could be. The trousers are very short. You know that beard comb."],
  make:()=>[plain("The Tiger Stripes","12 more armour.","cloak","ember","armor",()=>bonus("armor",12)),plain("The Quilted One",NB.n(26)+" more health.","cloak","spirit","maxhp",()=>bonus("maxHp",26)),foodPick("Fold It All","Somebody has to. Mend 15% of your health.",{mushroom:1,honey:1},"hand","radiant",()=>mend(.15))]}
];
function pickEvent(){
  const l=EVENTS.filter(e=>(!e.region||e.region.includes(S.region))&&!S.seenEvents.includes(e.id)&&(!e.when||e.when()));if(!l.length)return null;
  const r=mem().events||[],e=wpick(l,x=>(x.region?1.7:1)*(x.own&&x.own[S.classId]?1.3:1)*(r.includes(x.id)?.2:1));S.seenEvents.push(e.id);mem().events=r.filter(x=>x!==e.id).concat(e.id).slice(-8);return e;
}
const eventById=id=>EVENTS.find(x=>x.id===id)||EVENTS.find(x=>x.id==="washing");
function eventReward(n){const e=eventById(n.event);return{title:e.title,sub:"What will you do?",school:e.icon.school,event:e.id,choices:e.make().slice(0,3)}}

/* ---- dialogue. the letter before the colon is the speaker: h the hero, n the telling, small letters for the others, capitals for the companions ---- */
const WHO={e:["The Old Earth God","earthgod"],w:["The Old White Turtle","turtle"],f:["The King of Miraculous Answers","goldfish"],b:["The Bull Demon King","bull"],y:["Yellow Brows","yellowbrows"],g:["Guanyin","guanyin"],
 W:[HERO.monk,"monk"],B:[HERO.warrior,"warrior"],S:[HERO.paladin,"paladin"],T:[HERO.priest,"priest"],F:[HERO.mage,"mage"],L:[HERO.rogue,"rogue"],E:[HERO.hunter,"hunter"],J:[HERO.warlock,"warlock"]};
const speak=(list,cls,title)=>(list||[]).filter(Boolean).map(q=>{const k=q[0],t=q.slice(2);if(k==="h")return{who:heroName(cls),text:t,portrait:cls};if(k==="n")return{who:title||"",text:t,portrait:null};return{who:WHO[k][0],text:t,portrait:WHO[k][1]}});
const INTRO=["e:West is that way. First the river, then the fire, then a temple that isn't one. Eighty trials you've done. There's one left.","e:If you fall, you'll wake up here by the pot. I'll keep it warm. I'm good at waiting next to people."];
const REGION=[
 {monk:"h:I know this river. I've fallen into it in four different shapes.",warrior:"h:I had eighty thousand sailors once, and a river made of stars. This one has weed in it.",paladin:"h:Wide water, no bottom, something hungry underneath. It's like visiting my old house.",priest:"h:Every year they lay a table for the river. Let us go and see who sits down to eat.",
  mage:"h:Cool air and dark water. I could almost forgive the smell of fish.",rogue:"h:Paper boats for the dead. I used to read the names on them, for company.",hunter:"h:Quiet, Xiaotian. Yes, I hear them too. They are marching under the lily pads.",warlock:"h:Eight hundred li across, the stone says. It does not say how many have checked.",
  any:["h:Damp again.","n:The paper boats have come back against the current. Somebody downstream keeps returning them.","h:If anybody offers you a walk on the ice, say no.","n:The moon is lying in the river. The river does not seem to mind.","h:Good evening, prawns."]},
 {monk:"h:All right. Yes. I kicked over one furnace, five hundred years ago, and a brick fell out. Does nobody ever let a thing go?",warrior:"h:I can smell myself cooking. The worst of it is, I smell wonderful.",paladin:"h:All this sand and no water. I keep listening for the river in it.",priest:"h:Eight hundred li of fire, and at the edge of it a man selling rice cakes. People are astonishing.",
  mage:"h:My mountains. My fire. My husband's hoofprints all over it.",rogue:"h:I don't sweat. I do go brittle.",hunter:"h:The third eye waters in smoke. They leave that out of the songs.",warlock:"h:Hell is better run than this. For one thing, we have handrails.",
  any:["n:The market gate stands open. The scales are still swinging, and nobody has been here for years.","h:Hot wind, hot rock, hot shoes.","n:A signpost points west. The word west has burned off it.","h:Walk on the violet bits. That's shade.","h:Somewhere in there a door is being held shut by a bull."]},
 {monk:"h:Rosy light, holy music, and it all stinks of glue. I said so last time. Nobody listened last time either.",warrior:"h:Ooh, it's got cushions. It's a trap. I know it's a trap. But it's got cushions.",paladin:"h:I knelt here. On that stone. It still has the dust off my knees.",priest:"h:I wanted it so much to be the end of the road that I didn't read the sign.",
  mage:"h:Far too much gilding. People with a real throne can afford a plain wall.",rogue:"h:Paint over bone. I'd know that work anywhere. The blending is poor.",hunter:"h:Every statue has two eyes open. On this one, somebody painted out the third.",warlock:"h:Not one name in the visitors' book is spelled the way it was born.",
  any:["n:The clouds here are very soft, and nailed down at the corners.","h:Nearly there. I always say that here. It's always true, and it never helps.","n:Somewhere inside, a drum is practising being thunder.","h:Mind the paint.","n:A thousand gilded Buddhas turn to look at you. One of them is a beat late."]}
];
const MEET=[
 {monk:["f:I know that voice. You came to my feast dressed as a little boy.","h:And you never noticed the tail.","f:I noticed the appetite."],
  warrior:["f:The fat little girl from the offering table! You had stubble.","h:I was a very convincing girl. It was a cold altar, and nobody had left snacks.","h:I've still got two of your scales, by the way. They're on the rake."],
  paladin:["h:I had a river once. I ate the people who tried to cross it. I'm not proud of that.","f:Then we are colleagues!","h:No. I stopped."],
  priest:["f:You walked out on my ice so trustingly. I had polished it for you.","h:I was in a hurry to do good. It's a very easy way to fall through something.","f:Would you care to be in a hurry again?"],
  mage:["f:A lady with a fan! Is it warm in the mountains, Princess?","h:It is, since you ask. I've come about the river.","f:The river? All of it?","h:I'll leave you a bowl."],
  rogue:["f:You are no pilgrim. I can hear you rattle.","h:And I can see pond weed behind your ears, Majesty. We both dressed up.","f:Mine is silk!","h:Mine is somebody's sister. I'm trying to give it back."],
  hunter:["h:In the name of the Jade Emperor, stand still and be arrested.","f:But I answer prayers! Ask anybody!","h:Every one of them came with a bill. The hound has been round to your kitchen."],
  warlock:["h:Goldfish. Pond bred. Expected span, nine years. You are somewhat overdue.","f:I listened to the sutras every day. It does wonders for the skin.","h:It says here that you listened. It doesn't say you understood."],
  any:[["f:Kneel, and ask for something. I'm very good at answers.","h:Could you move?","f:Not that one."],["f:Do the fins look bigger? Be honest. No. Be polite."],["f:You again? I'd only just had the altar dusted.","h:Leave the duster out."],["f:One day she'll come for me with that little basket. Not today. It's always not today."]],
  beaten:["f:I dreamed I was in a basket.","h:That was last time.","f:It was a nice basket. That's what I can't forgive."]},
 {monk:["b:Seventh brother. You've got thin.","h:Eldest brother. You've got a mountain on fire and two households.","b:You lit this mountain. Then you came round here and shouted at my wife.","h:I did, and I did. I'm sorry about the shouting."],
  warrior:["b:I hear you tell people we fought for a day and a night.","h:A hundred rounds. I counted, because I was hungry.","b:It was a draw.","h:It was nearly lunch."],
  paladin:["b:You're the quiet one. What is it that you do?","h:I carry the bags.","b:And if somebody gets between you and the bags?","h:You're standing there."],
  priest:["b:So this is the monk who is worth ten thousand years a bite.","h:So people say. I've never felt very nourishing.","h:Your son is well. He is with Guanyin, learning to sit still.","b:Still? My boy?","h:He is learning."],
  mage:["b:Wife.","h:Husband. I see the road finds you at home when home is on fire.","b:Does the boy write to you?","h:Every new moon. He asks whether you read them.","b:You brought the fan.","h:I brought the real one. Stand where I can see you."],
  rogue:["b:I never saw the use of disguises. I have a shape for shouting and a shape for charging.","h:And a third, for when your wife asks where you were?","b:Who sent you?","h:Nobody. I'm only walking west."],
  hunter:["b:Heaven's nephew. They sent you after the monkey, too.","h:I caught him.","b:He says something fell on his head.","h:Something did fall on his head. And then I caught him."],
  warlock:["b:Looking for this, clerk? My little brother gave it to me. For the wall.","h:That is page thirteen hundred and fifty. Stone monkey, three hundred and forty-two years, a peaceful end.","b:He drew a line through it.","h:He drew a line through all of them. I'd know that blot anywhere. I had to copy the book out again by hand."],
  any:[["b:This road is shut.","h:It's on fire.","b:That's how you know it's shut."],["b:I've been a brother, a husband, a general and a bull. The bull was the easy one."],["b:Do you know what it costs to have a fire put out? Ask my wife. She sets the price."],["b:Back again. Wipe your feet. No, don't bother. It's ash all the way down."]],
  beaten:["b:You had me by the nose ring, last time.","h:You weren't wearing one.","b:That's what I keep thinking about."]},
 {monk:["h:You look well. Eaten any melons lately?","y:I haven't touched fruit since.","h:I was only in there a minute. You should dust."],
  warrior:["y:You hung from my rafters for three days, in a net. You complained about the net.","h:It smelled of other people. And nobody fed us.","y:It was a dungeon!","h:I've had better dungeons."],
  paladin:["y:You knelt before any of them. I saw you. You looked so glad.","h:I'd walked a long way. I wanted this to be the place.","y:It could be. Kneel, and it is.","h:No. I know what glad weighs now. You're light."],
  priest:["y:Kneel, pilgrim. You did it so nicely before.","h:I knelt to a gilded face because I was tired. I've forgiven myself for that.","h:I would like to forgive you, too. Put down the stick.","y:It's a mace!"],
  mage:["y:I know that fan. They talk about it, up there. Is it true that it only takes forty-nine waves?","h:For a mountain on fire. For a boy in the wrong chair, one."],
  rogue:["y:A painted face, a borrowed body, a false name. You would do so well here.","h:I know. I walked a very long way to see a Buddha.","y:And?","h:And it's my own trick, done worse. Get down from there."],
  hunter:["y:I had twenty-eight stars of heaven in this sack once. There was room left over.","h:I know. I'm who they send when the stars are in a sack.","h:Xiaotian. Fetch."],
  warlock:["h:There is no page for you. I looked twice. You were a boy who struck a chime on time, and nobody wrote it down.","y:Now they'll have to.","h:Yes. That's generally how it starts."],
  any:[["y:Welcome to paradise. Mind the third step. It's only painted."],["y:I struck the chime for every prayer for a thousand years. Do you know how many of them were for me?","h:None?","y:I counted. None."],["y:Say it once. Say that I look like him.","h:You look tired."],["y:You could just kneel. It's very comfortable. I had the cushions done."]],
  beaten:["y:I was back in the hall, last time, after. The real one. Nobody was even angry.","h:And?","y:So I left again. It was unbearable."]}
];
/* at the pot: two of them talking while the hero sits down. The road is long, everybody meets */
const BANTER=[
 ["B:Is there any meat in this?","e:No.","B:Is there any more of it, then?"],
 ["T:Wukong, did you thank the farmer for these mushrooms?","W:I thanked the field, Master. The farmer was asleep.","T:Wukong."],
 ["F:You turned into a gnat and jumped about in my stomach.","W:You did swallow me, sister-in-law.","F:It was tea. I was having tea."],
 ["B:Fourteen years on the road, and Sandy's never said one word to me.","S:I said mind the step.","B:When?","S:Just before the step."],
 ["L:You aren't afraid to sit next to me?","T:I was wrong three times in one afternoon, about you and about him. I thought I might try sitting still.","L:Pass the ginger."],
 ["W:I can see your bones from here, you know.","L:And I can see where the circlet rubs. Eat your soup, monkey."],
 ["E:For the record, I won.","W:For the record, your dog bit me.","E:He's part of the record."],
 ["J:There is still ink under your fingernails.","W:It's been five hundred years!","J:It was very good ink."],
 ["J:Name, please.","B:You know my name. I've sat next to you every night this month.","J:Full name, with titles. I enjoy the titles."],
 ["B:My wife used to make this. Back at the farm.","F:The wife you left, to go and look for books?","B:She used to make it louder."],
 ["L:Those nine skulls. Do they mind?","S:They used to. Now mostly they argue about chess."],
 ["F:Your uncle sends you out in that coat? In this heat?","E:It is a ceremonial coat.","F:It's a ceremonial puddle."],
 ["T:Bajie, that is your ninth bowl.","B:It's one bowl, Master. I just keep filling it."],
 ["T:Do you regret it, Wujing? The cup you dropped, in heaven?","S:It was a nice cup.","S:This is a nicer bowl."],
 ["E:Your ox is staring at my hound.","J:He is off duty. He would like to know whether he may stroke it.","E:Gently."],
 ["F:Is that a real hairpin?","L:It's my collarbone.","F:It suits you."],
 ["W:Sandy, I'm going to say something nice, and then we'll never speak of it again.","S:All right.","W:The bags have always been very well carried."],
 ["B:When the count's full, where will you go?","W:Home. My own mountain. You?","B:I thought I'd come and see your mountain."],
 ["J:This is your tenth life, reverend. I have the other nine on file.","T:Are they getting better?","J:The handwriting is."],
 ["B:You had a basket of buns, that day. I believed in those buns.","L:They were toads.","B:I'd still like to think about the buns."],
 ["S:He called your name in his sleep again.","W:Who, the Master? What did he say?","S:He said, come down from there."],
 ["F:My son used to stand in fires to make me look.","T:And did you?","F:Every time. That was the trouble."],
 ["E:Does the hat ever come off?","J:The wings are load-bearing."],
 ["W:Psst, Pigsy. Carry my turn tomorrow, and you can have my dumplings.","B:You've already eaten your dumplings.","W:That's why it's a bargain."]
];
const COOK=["Sleeves on the board. No, not the centipede.","No meat. The monk always knows. He looks at the spoon.","I once served iron pellets. Forgive me if I overdo the ginger.","Dropped ginseng goes into the earth. I am the earth. I've had four.","Sit on that log. Not that one. That one's a crocodile.","How did I get here first? It's all earth, dear. I just lean."];
const EARTH=["e:Eat slowly. The road isn't going anywhere. It's rather known for that.","e:You're holding your shoulder. Don't tell me it's nothing. I'm a mountain, I know what a crack looks like.","e:The pig came by. He said he only wanted to look at the pot. I'm making more.","e:Don't be brave on an empty stomach. There's always time to be brave after.","e:I salted it with a bit of the mountain. A very small bit. Nobody will miss it.","e:He used to ask me what the weather was like. Lying there with his head out in it. I think he only wanted somebody to say something."];
const REST={
 monk:["h:He used to bring me my dinner. Iron, mostly. I never knew what he'd have cooked if they'd let him.","h:It's loose tonight, the circlet. It's always loose when the Master's asleep."],
 warrior:["h:People say I'm lazy. I walk the same road as everybody else, and I bring more of me.","h:I was Marshal of the whole Heavenly River. Nobody ever asked me if I'd eaten."],
 paladin:["h:I counted the bags. I always count the bags. If I count the bags, everybody's still here.","h:One of the nine had a joke about a ferry. I ate him before the end of it. I think about that."],
 priest:["h:I snap at them. Then I lie awake. Then one of them puts a blanket on me and says it was the wind.","h:They think I'm not frightened. I'm frightened all day long. I just happen to be walking."],
 mage:["h:I packed three kinds of tea and no sensible shoes. I'd do it again.","h:He was such a small boy to have so much fire in him. I ought to have asked him if it hurt."],
 rogue:["h:They leave a place for me at the fire now. I haven't told them that I don't feel the warm.","h:Three times that monkey saw me when nobody else did. I hated him for it. It's strange what you end up missing."],
 hunter:["h:Xiaotian has put his head on my knee. So this is where we live now.","h:In heaven, one receives orders. Out here, one receives soup. I've written to my uncle to say that I'm delayed."],
 warlock:["h:I once added twenty years to an emperor's page. One small stroke, and then another. I've never told them how easy it was.","h:Ox-Head is asleep, sitting up. He thinks I don't know. I've entered it as overtime."]
};
const SHOP={
 monk:["w:I'll thank you not to jump on the shell this time.","h:That was centuries ago.","w:I'm a turtle. That was Tuesday."],warrior:["w:The whole left side of me sank when you got on, last time.","h:I'd had lunch.","w:You'd had everybody's lunch."],paladin:["w:You wiped your feet, last time. I noticed that. Two per cent off. In spirit."],priest:["w:Reverend. You sat in the middle and kept your eyes shut, the whole way over.","h:I was praying.","w:You were counting. Out loud."],
 mage:["w:Princess. No fanning near the stock, if you please. I've only just got it dry."],rogue:["w:You weigh hardly anything, my dear. Are you sure you're all here?","h:Most of me."],hunter:["w:The hound may come aboard. He's to sit, and he isn't to look at the prawns."],warlock:["w:You're the gentleman with the book. You'd know how long a person's got.","h:I would. I'm not allowed to say.","w:No. No, nobody ever is."],
 any:["w:Everything here floated up sooner or later. That's all a shop is.","w:No hurry. I've never been in one.","w:The boots are waterproof. I know, because I found them at the bottom.","w:You'd be surprised what people drop, halfway over.","w:Take your time. I've a thousand years on the shell, and I couldn't tell you about the front of it.","w:I had a palace once. The fish took it. This is less to clean."],
 soon:[["w:You'll be the ones I carried. You're heavier than you look, all of you together. Have a look round."],["w:I've been swimming this river for a thousand years and more. You do begin to wonder how it comes out."],["w:No hurry about my little question.","h:What question?","w:No, no. How about a hat?"],["w:You looked back, just now, on the bank. Nobody looks back at a turtle.","w:It's nothing. It's a nice thing to see, that's all."]],
 after:["w:You asked. I heard about it from the prawns. You went all that way up there, and you actually asked.","w:He said I could have gone up any time these last hundred years. Fancy that. But then who'd carry you?","w:I've scratched the last line on that stone. I'll have to find something else to do of an evening.","w:As long as I like, he said. I've decided I like Tuesdays."]
};
/* what the old god tells, one piece per return, in order. TELLAT = the run on which each piece may come at the earliest */
const TELL=[
 ["e:Careful. You were dead a moment ago, and now you're only sore. That's Five Elements Mountain you're lying against, and that's soup you can smell.","e:I'm the Earth God here. It's a small post. One mountain, one pot. Sit."],
 ["e:Eighty trials to bring the scriptures home. That's what Guanyin's ledger says. The rule is eighty-one.","e:So the road keeps you until the last one's done. Merit on the table, please. I'll see what I can do for your next life."],
 ["e:I ought to say something about the monkey. Five hundred years he lay under this rock, with his head out in the rain.","e:Iron pellets when he was hungry. Molten copper when he was thirsty. Those were my orders. I carried them out with a ladle."],
 ["e:Nobody ever told me to say sorry. So I learned to cook."],
 ["e:All eight of you land in the same spot, you know. Right here, by the pot. Even the demon. Even the judge, and he isn't properly dead.","e:The road doesn't ask what you were. It only asks if you've finished."],
 ["e:That temple at the end isn't the one. The real one won't open while the count is short. So a boy with a stolen sack moved into the gap.","e:He even swept it. I don't think he's all bad. I think he's nine."],
 ["e:I've seen the ledger. Once, over her shoulder. Line eighty-one isn't empty. It's just written very small.","e:I hadn't brought my glasses."],
 ["e:Here's a funny thing. Eighty lines, and every one of them says what was done to you. Eaten, nearly. Boiled, nearly. Married, nearly.","e:I don't believe the last one is something that was done to you."],
 ["e:Somebody carried you over the Heaven-Reaching River, the first time. No bridge, no boat. On his back, the lot of you, and the horse."],
 ["e:He asked for one small thing in return. A question, to be passed on at the other end. And you said of course. Everybody always says of course.","e:It was a very small thing. I expect that's how it got lost."],
 ["e:He's never said a word about it. He gives you a fair price, and he looks at the water."],
 ["e:How long has he got to live. That was all it was. He wanted somebody to ask the Buddha for him.","e:So there you have it. Eighty trials that the world set you, and one that you set somebody else.","e:Next time you get up there, go past the boy. Go to the real door, and ask."]
],TELLAT=[1,2,3,5,6,7,9,10,11,13,14,15];
const toldN=()=>{const s=mem();let n=0;while(n<TELL.length&&s["tell."+(n+1)])n++;return n};
const asking=()=>!!mem().truth;                      /* they know what was forgotten: the next victory asks the question */
const HOME={
 0:["e:Damp again. Hang that by the fire, and don't drip in the pot.","e:Was it the fish, or the fish's friends? Never trust anything that wears that much silk under water.","e:You've a lily pad on your head. No, leave it. It suits you."],
 1:["e:You're smoking. No, not you. Your sleeve.","e:They've always fought about that fire. I think it's how they say good morning.","e:I kept a bucket by for you. You can sit in it, if you like. I won't look."],
 2:["e:That close? There's gilding in your eyebrows. Hold still. It comes off with oil.","e:He's only a chime boy. He never got to sit in the chair, so he stole the room.","e:You got as far as the cushions. Everybody says it's the cushions."],
 monk:["e:Mind your head. Well. You of all people know about minding your head, under here.","W:You kept my dent.","e:I sweep round it."],warrior:["e:I made extra. I heard you coming.","B:How did you know it was me?","e:The mountain moved over."],paladin:["e:You came back with all the bags. You were dead, and you came back with all the bags."],priest:["e:They were all here before you, asking if you'd come down yet. The monkey said he wasn't asking."],
 mage:["e:I've put your fan by the wall, Princess. It blew the soup out. It's all right, I've relit it."],rogue:["e:There were two of you came down that time. I gave them both a bowl. One of them didn't touch it.","L:That one was only bones.","e:Well, I wasn't going to assume."],hunter:["e:The hound got here first and lay down across the gap in the rocks. He wouldn't let the wind in until you came."],warlock:["e:Your ox carried you in under one arm and the book under the other. He was more careful with you. I thought you'd want to know."],
 any:["e:Again? Good. It means you went.","e:You talked in your sleep. You said west. You always say west.","e:I've been thinking about celery. Sit down, and I'll tell you about it.","e:Drink that. It's mostly soup.","e:You've been gone an hour or a year. I asked the mountain, and it said it hadn't noticed you leave."]
};
const WIN={
 monk:["y:You could have been in that chair. You nearly were. They'd have let you.","h:I asked for it once. I got a mountain. Come on, down you get. Your old man's outside, and he isn't cross."],
 warrior:["y:Aren't you going to gloat?","h:I'm going to sit down. Are those cushions taken? Budge up."],
 paladin:["h:I'll carry the sack. You carry yourself. It's not far.","y:How do you know?","h:I've carried it further."],
 priest:["y:I only wanted somebody to look at me the way you looked at him.","h:I'm looking. You have paint on your nose. Come home."],
 mage:["y:He'll be so angry.","h:Then he'll be angry with you there, and not without you. I'm a mother. It's better. Go."],
 rogue:["y:What happens when they see what you really are?","h:I'm told there is soup. Come out from under the gilt. It's only cold for a moment."],
 hunter:["y:Will I be punished?","h:You'll be fetched. It's quite different. Xiaotian, bring him his shoe."],
 warlock:["h:I've started a page for you. One line, so far. Struck the chime on time, for a thousand years.","y:You wrote it down?","h:In good ink."]
};
const LEDGER=["n:In a ledger a long way above you, a brush moves by itself. Eighty-one.","n:Then the last line trembles, and slides off the page like water off a shell. Eighty.","e:Oh. So close! Never mind. Never mind. I'd only just put the good soup on. We'll have it anyway."];
const LEDGER2=["n:Eighty-one, says the ledger. The ink is wet. It runs. Eighty.","e:Demons are what the road did to you. Nobody forgets those.","e:I wonder who it was that you forgot."];
const ASK=["n:Behind the painted temple there is a plain door. It is not even locked.","h:One more thing, if I may. Not for us. A friend of ours has a question. He's been waiting a long time to hear, and we forgot to ask. We're sorry.","h:He'd like to know how long he has to live.","n:The answer is short, and very kind.","w:As long as I like? He said that? Well.","w:Well. I'd better put the kettle on.","n:In the ledger, the last line stops running. It reads: they went back for a question. Eighty-one. The ink dries."];
const FULL=["e:Eighty-one. I looked again this morning. Still dry. I've had it read to me twice.","e:Guanyin's opened a new ledger. It's quite empty. She says it's only for fun. I'd wash your socks, if I were you.","e:You don't have to walk it any more, you know. Nobody's keeping you.","e:The boy's back in the hall. He's got his chime. I hear he gets a bun on feast days, and somebody says his name."];
const QUIET=["e:That's the count again, for a minute. I ran out to look. I had my glasses this time.","e:Eighty-one, and back to eighty. It's like watching somebody nearly sneeze.","e:He walked home with his master, holding on to his sleeve. I thought you'd like to know."];
const HEARTH=["e:Pick a log. They're all good logs. That one's a crocodile.","e:Merit on the table, boots by the fire.","e:Off you go, then. West. It's the direction your nose always points when you wake up.","e:I've bowls for eight. I've always had bowls for eight. I just didn't use to have the eight."];

R.story=(key,ctx={})=>{
  const cls=ctx.classId||(S&&S.classId)||NB.save.lastClass,rg=ctx.region!==undefined?ctx.region:S?S.region:0,w=l=>speak(l,cls),st=NB.save.stats,s=mem();
  if(key==="region"){
    const g=REGION[rg]||REGION[0],l=[];if(rg===0&&once("intro"))l.push(...INTRO);
    if(once("region."+rg+"."+cls))l.push(g[cls]||g.any[0]);else if(!l.length&&NB.chance(.6))l.push(recall("region."+rg,g.any));return w(l);
  }
  if(key==="boss"){
    const g=MEET[rg]||MEET[0];if(once("boss."+rg+"."+cls))return w(g[cls]||g.any[0]);
    if(s["beat."+rg]===1){s["beat."+rg]=2;return w(g.beaten)}
    return w(recall("bossany."+rg,g.any.concat([g.beaten])));
  }
  if(key==="rest"){
    const own=REST[cls]||REST.monk;if(once("kitchen"))return w(["e:There you are! Sit. Show me your sleeves. Whatever the road gave you, I can make something of it.","e:One bowl each. That's not a rule, that's the size of the pot."]);
    if(once("rest0."+cls))return w([own[0]]);if(NB.chance(.62))return w(recall("banter",BANTER));
    if(once("rest1."+cls))return w([own[1]]);return w([recall("earth",EARTH)]);
  }
  if(key==="shop"){
    if(s.asked)return w([recall("shopafter",SHOP.after)]);
    const n=s.shopN|0;if(n<SHOP.soon.length&&(n===0||NB.chance(.45))){s.shopN=n+1;return w(SHOP.soon[n])}
    return w(once("shop."+cls)&&SHOP[cls]?SHOP[cls]:[recall("shop",SHOP.any)]);
  }
  if(key==="event"){const e=ctx.node&&eventById(ctx.node.event);return e?speak(e.text.concat(e.own&&e.own[cls]?[e.own[cls]]:[]),cls,e.title):[]}
  if(key==="death"){
    const r=(ctx.summary&&ctx.summary.region)||0,n=toldN();
    if(n<TELL.length&&(st.runs>=TELLAT[n]||st.wins>=2)){once("tell."+(n+1));if(n+1===TELL.length)s.truth=1;return w(TELL[n])}
    if(s.asked&&NB.chance(.4))return w([recall("full",FULL)]);
    if(HOME[cls]&&once("home."+cls))return w(HOME[cls]);
    return w([NB.chance(.55)?recall("home.r"+r,HOME[r]):recall("home.any",HOME.any)]);
  }
  if(key==="victory"){
    const l=[];if(once("won."+cls))l.push(...(WIN[cls]||WIN.monk));
    if(s.asked)l.push(recall("full",FULL));else if(asking()){s.asked=1;l.push(...ASK)}
    else if(once("ledger1"))l.push(...LEDGER);else if(once("ledger2"))l.push(...LEDGER2);
    else{const n=toldN();if(n<TELL.length){once("tell."+(n+1));if(n+1===TELL.length)s.truth=1;l.push(...TELL[n])}else l.push(recall("quiet",QUIET))}
    return w(l);
  }
  if(key==="hearth")return w([recall("hearth",HEARTH)]);
  return[];
};
NB.on("death",e=>{if(S&&!S.ended&&e.ent&&e.ent.boss&&e.ent.team==="foe"){const k="beat."+S.region;if(!mem()[k])mem()[k]=1}});
/* read-only tables for tests and for a codex screen */
R.audit={serve,LIST,EVENTS,POWER,PATRONS,VIGIL,DISHES,FOOD,BANTER,MEET,REGION,REST,SHOP,TELL,HOME,WIN,offer,valuesOf,fill,forage,kitchenReward,speak};
})();
