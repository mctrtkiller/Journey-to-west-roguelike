/* The Eighty-First Trial: the run. Doors, rewards, patrons of heaven and their boons, treasures, cooking, shop, events, merit and story. */
"use strict";
(function(){
const C=NB.combat,R=NB.run={},ROOMS=4;            /* in every kingdom: fights or stories 0..3, then kitchen or shop, then the demon king */
/* the road west in the order of the book. The numbers are the kingdoms: 3 Black Rooster Kingdom, 0 Heaven-Reaching River, 1 Flaming Mountains, 2 Little Western Heaven, 4 Silken Web Cave, 5 Lion Camel Ridge */
const ROAD=R.road=[3,0,1,2,4,5],legOf=r=>Math.max(0,ROAD.indexOf(r)),LASTLEG=ROAD.length-1;
/* how far along, 0 to 2, for prices, silver and rarity */
const along=()=>S?legOf(S.region)*2/LASTLEG:0;
/* the count: a fight is three trials, one for every wave, a demon king is one, and the three kings at the end are three. That makes eighty; the last one is written down when the road is walked */
R.trial=(n,wave)=>{const l=legOf(n&&n.region!==undefined?n.region:S?S.region:3),b=13*l,i=n&&n.index!==undefined?n.index:0;if(!n)return b+1;if(n.type==="boss")return b+13+(l===LASTLEG?Math.max(0,Math.min(2,wave|0)):0);if(i>=ROOMS||n.type==="rest"||n.type==="shop")return b+Math.min(12,3*i+(i<ROOMS?1:0));return b+3*i+(n.type==="event"?3:Math.max(1,Math.min(3,wave||1)))};
let S=null;                                        /* state of the current run */
R.state=null;

/* ---- small helpers ---- */
const fx=(n,...a)=>{try{const f=NB.fx&&NB.fx[n];return(f&&f.apply(NB.fx,NB.ownFx(n,a)))||{}}catch(x){NB.fail(x,"run fx "+n);return{}}};
const sfx=(n,o)=>{try{NB.audio.sfx(n,o)}catch(x){NB.fail(x,"run sfx "+n)}};
const HERO={monk:"Sun Wukong",warrior:"Zhu Bajie",paladin:"Sha Wujing",priest:"Tang Sanzang",mage:"Princess Iron Fan",rogue:"Lady White Bone",hunter:"Erlang Shen",warlock:"Judge Cui"};
const heroName=id=>HERO[id]||"A pilgrim";
const num=x=>Math.abs(x)>=10||Math.abs(x-Math.round(x))<.05?String(Math.round(x)):x.toFixed(1);
/* in texts: {a} plain number, {a%} share, {a#} damage or health, shown ten times larger by NB.n */
const show=(v,p)=>p==="%"?Math.round(v*100)+"%":p==="#"?NB.n(v):num(v);
const fill=(d,v,w)=>d.replace(/\{(\w+)([%#]?)\}/g,(m,k,p)=>{const a=show(v[k],p);if(!w)return a;const b=show(w[k],p);return a===b?a:a+"\u00a0\u2192\u00a0"+b});
const wpick=(list,w)=>{let t=0;for(const x of list)t+=w(x);let r=Math.random()*t;for(const x of list){r-=w(x);if(r<=0)return x}return list[list.length-1]};
const foe=t=>!!t&&t.team==="foe";
const mine=e=>!!e.src&&e.src.team==="hero"&&foe(e.tgt);
/* a real blow of the hero. Allow list: ticks, shared damage, wall crashes, clones and boons never set off "on hit" effects */
const BLOW={hit:1,shot:1,melee:1,spell:1};
const direct=e=>e.src===NB.hero&&foe(e.tgt)&&BLOW[e.kind]===1&&!(e.tags&&e.tags.boon);
const slotOf=e=>e.ability&&e.ability.slot!==undefined?e.ability.slot:-1;
const isSkill=s=>s>=2&&s<=4;
/* the combo a blow belongs to: the light finisher is the fourth light attack in a row, a heavy finisher ends a combo of three or more */
const formOf=e=>e.ability&&e.ability.form||"",lightEnd=e=>!!e.ability&&(e.ability.finisher===true||e.ability.form==="LLLL"),heavyEnd=e=>{const f=formOf(e);return f.length>2&&f[f.length-1]==="H"},isFuse=e=>!!e.ability&&e.ability.kind==="fuse";
/* damage for one per cent of the ultimate, the same rule as the core */
const toll=t=>(C.TOLL||[850,1650])[t.boss?1:0];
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
const light=()=>{const h=NB.hero;if(!h||h.proc)return;const l=[2,3,4].filter(s=>h.abs[s]&&!h.abs[s].ult&&!h.abs[s].hold);if(!l.length)return;const cold=l.filter(s=>h.abs[s].cdT>0);C.proc&&C.proc(NB.pick(cold.length?cold:l))};

/* buffs shown in the buff row: the name of the blessing, and what it does */
[["stoked",{name:"Forty-Nine Days",desc:"Deal more damage. Kills raise it, up to 5 times.",glyph:"flame",school:"ember",dur:8,maxStacks:5}],["swing",{name:"Six Answers",desc:"Deal more damage. Switch attacks to raise it, up to 4 times.",glyph:"fist",school:"steel",dur:4,maxStacks:4}],["late",{name:"Time to Spare",desc:"Your next hits are critical.",glyph:"hourglass",school:"hollow",dur:6,maxStacks:3}],
 ["wake",{name:"Another Wave",desc:"Your next hit deals more damage.",glyph:"wave",school:"rime",dur:2}],["tone",{name:"Three Heads",desc:"Deal more damage.",glyph:"crown",school:"steel",dur:8}],["ballast",{name:"Thin Patience",desc:"Deal more damage. Every hit you take raises it, up to 5 times.",glyph:"pig",school:"steel",dur:6,maxStacks:5}],
 ["instep",{name:"In Step",desc:"Deal more damage. Chain skills to raise it, up to 4 times.",glyph:"drum",school:"steel",dur:5,maxStacks:4}]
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
 nezha:{name:"Li Jing",title:"The Pagoda King, Father of Nezha",school:"steel",glyph:"pagoda",say:[
  "These were my son's. He says he has not grown out of them. He has.",
  "You stop between blows. My son never stops between blows. It is very tiring at supper.",
  "He gave me his bones back, once. We have talked about it since. It went better than you would think.",
  "Six arms, six weapons. I had to buy six of everything.",
  "I carry a pagoda about so that he behaves. It nearly works.",
  "Stand straight. Hit twice. Write to your parents."]},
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

const CHAIN0=C.CHAIN?C.CHAIN.time:0;   /* a boon may stretch it, recalc() sets it back first */
/* ---- boons. v:{key:[base,step]}: value = base + step * (rarity + level - 1). on:{event(e,v,b)}, tick(dt,v,b), mods(m,v) ---- */
const BOONS=R.catalog={},LIST=[];
const B=(id,patron,name,glyph,v,desc,o={})=>{const d=Object.assign({id,patron,name,glyph,school:PATRONS[patron].school,v,desc,min:0,max:4},o);BOONS[id]=d;LIST.push(d);return d};
const valuesOf=(d,rarity,level)=>{const p=rarity+level-1,o={};for(const k in d.v)o[k]=d.v[k][0]+d.v[k][1]*p;return o};

/* boons that feed on a bad effect are only offered when something you own, or your class, causes it (nat) */
const src=(nat,l)=>{l.nat=nat;return l};
const burns=src("burn",["litcoal","bellows","offcoals","whitehot","samadhi"]),chills=src("chill",["tidebehind","palaceice","riverice","hightide","hail"]),venoms=src("venom",["bitterkernel","overripe"]);
const wards=["willowdew","mercyedge","tippedvase","neverempty","followingsea","answered"],crits=["shouldercrane","timetospare","weightofyears","smallkindness","checkmate","sixtharm"];
const NATURAL={mage:["burn","chill"],paladin:["chill"],rogue:["venom"],hunter:["chill"]};
/* the fixed second line of every card that uses Struck True */
const LFIN="Light finisher: the fourth light attack in a row.",HFIN="Heavy finisher: a heavy attack that ends a combo of 3 or more.",FUSE="Fusion: the first attack after a skill.";
const TRUE81="Struck True: a skill lit by a critical hit. Free, always critical.";
/* one word for every slow: whatever makes a foe walk slower, and ice */
const slowIds=d=>Object.keys(d).some(i=>{const q=NB.statuses[i];return i==="freeze"||!!(q&&q.mods&&q.mods.speed<1)});
const slowed=t=>t.statuses.some(q=>q.id==="freeze"||!!(q.def.mods&&q.def.mods.speed<1));

/* Guanyin: shields, mercy, light */
B("willowdew","guanyin","Willow Dew","drop",{a:[22,10]},"Start every room with {a#} shield.",{on:{roomStart(e,v){C.shield(NB.hero,v.a)}}});
B("mercyedge","guanyin","The Edge of Mercy","sword",{a:[.12,.05],b:[4,1.5]},"Deal {a%} more damage while you have a shield.\nEach kill gives {b#} shield.",{on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.hero.shield>0)e.amount*=1+v.a},death(e,v){C.shield(NB.hero,v.b)}}});
B("tippedvase","guanyin","The Vase Tips Over","vial",{a:[145,60],b:[14,6]},"When your shield breaks, it hits nearby foes for {a#} damage.\nStart every room with {b#} shield.",{on:{roomStart(e,v){C.shield(NB.hero,v.b)},damage(e,v,b){if(e.tgt===NB.hero&&e.absorbed>0&&NB.hero.shield<=0&&ready(b,1))blast(b,NB.hero.x,NB.hero.z,3.6,v.a,"radiant",{knock:7})}}});
B("smallkindness","guanyin","A Thousand Small Kindnesses","heart",{a:[1.5,.6]},"Critical hits heal you for {a#}.",{on:{damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.5))C.heal(NB.hero,NB.hero,v.a,{quiet:true})}}});
B("onehand","guanyin","One Hand of a Thousand","palm",{a:[85,36]},"Every 5 seconds, your next hit also hits the area for {a#} damage.",{on:{damage(e,v,b){if(!direct(e)||!ready(b,5))return;const x=e.tgt.x,z=e.tgt.z;fx("column",x,z,{school:"radiant",dur:.6,r:1.6});C.after(.18,()=>blast(b,x,z,1.9,v.a,"radiant",{ring:true}))}}});
B("onethread","guanyin","Held by One Thread","rope",{a:[.16,.05]},"Below 40% health, take {a%} less damage and deal {a%} more.",{on:{preDamage(e,v){const h=NB.hero;if(h.hp>h.maxHp*.4)return;if(e.tgt===h)e.amount*=1-v.a;else if(e.src===h&&foe(e.tgt))e.amount*=1+v.a}}});
B("neverempty","guanyin","The Vase Is Never Empty","tear",{a:[.14,.06],b:[30,12]},"Healing is {a%} stronger.\nHealing at full health becomes shield, up to {b#}.",{mods(m,v){m.heal+=v.a},on:{heal(e,v){if(e.tgt!==NB.hero)return;const o=e.amount-e.real;if(o>=1&&NB.hero.shield<v.b)C.shield(NB.hero,o,v.b)}}});
B("answered","guanyin","Answered at Once","hand",{a:[17,7]},"Struck True skills give {a#} shield.\n"+TRUE81,{on:{procUsed(e,v){const h=NB.hero;C.shield(h,v.a);fx("ring",h.x,h.z,4.5,{school:"radiant",dur:.4})}}});
B("lotusseat","guanyin","A Seat Among Lotuses","lotus",{a:[.05,.03],b:[105,50]},"Your ultimate heals {a%} of your health and hits nearby foes for {b#}.",{min:2,on:{ability(e,v,b){if(!e.a.ult)return;const h=NB.hero;C.heal(h,h,h.maxHp*v.a);C.after(.25,()=>{blast(b,h.x,h.z,7,v.b,"radiant",{ring:true});for(let i=0;i<9;i++){const a=i*NB.TAU/9;fx("burst",h.x+Math.sin(a)*4,1.2,h.z+Math.cos(a)*4,{school:"radiant",n:8,speed:4})}})}}});

/* Ao Guang: cold, current, dashes */
B("tidebehind","aoguang","The Tide Behind You","wave",{a:[40,18]},"Dashing hits foes in your path for {a#} damage and slows them.",{on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,a=e.a,len=((h.def.dash&&h.def.dash.dist)||4.6)+1;C.after(.14,()=>{for(const t of C.line("hero",x,z,a,len,2.4)){hit(b,t,v.a,"rime");put(t,"chill")}for(let i=1;i<=3;i++)fx("burst",x+Math.sin(a)*len*i/3.4,.4,z+Math.cos(a)*len*i/3.4,{school:"rime",n:7,speed:4,up:2})})}}});
B("palaceice","aoguang","Crystal Palace Ice","shard",{a:[.11,.05]},"Light attacks slow foes.\nDeal {a%} more damage to slowed foes.",{on:{damage(e){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"chill")},preDamage(e,v){if(mine(e)&&slowed(e.tgt))e.amount*=1+v.a}}});
B("riverice","aoguang","Thin Ice","star",{a:[130,55]},"Heavy attacks slow foes.\nFoes already slowed freeze and take {a#} more damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1||e.tgt.hp<=0)return;const t=e.tgt;if(slowed(t)&&readyOn(b,t,3)){put(t,"freeze",{dur:1.3});hit(b,t,v.a,"rime")}else put(t,"chill",{dur:8})}}});
B("breakup","aoguang","The River Lets Go","nova",{a:[56,25]},"Slowed foes explode when they die: {a#} damage and slow around them.",{needs:[chills],on:{death(e,v,b){const d=e.ent.dying;if(d&&slowIds(d)&&!own(e,b))blast(b,e.ent.x,e.ent.z,2.9,v.a,"rime",{on:t=>put(t,"chill")})}}});
B("followingsea","aoguang","A Following Sea","foot",{a:[.07,.03],b:[8,4]},"Move {a%} faster.\nDashing gives {b#} shield, once every 4 seconds.",{mods(m,v){m.speed+=v.a},on:{dash(e,v,b){if(ready(b,4))C.shield(e.h,v.b)}}});
B("rainorder","aoguang","Rain by Written Order","sutra",{a:[.12,.05]},"Q, E and R have a {a%} chance to be ready again at once.",{on:{ability(e,v){const s=e.a.slot;if(isSkill(s)&&NB.chance(v.a))C.after(.05,()=>{cut(s,99);fx("burst",e.h.x,1,e.h.z,{school:"rime",n:12,speed:5})})}}});
B("secondwave","aoguang","Another Wave Behind It","spiral",{a:[.22,.1]},"Gain one more dash.\nYour first hit after a dash deals {a%} more damage.",{mods(m){m.dashes+=1},on:{dash(e){put(e.h,"wake")},preDamage(e,v){if(direct(e)&&has(NB.hero,"wake"))e.amount*=1+v.a},damage(e){if(direct(e))C.cleanse(NB.hero,"wake")}}});
B("hightide","aoguang","High Tide","fish",{a:[60,27]},"Every 6 seconds, a wave hits nearby foes for {a#} and slows them.",{tick(dt,v,b){const h=NB.hero;if(C.nearest("hero",h.x,h.z,4.5)&&ready(b,6))blast(b,h.x,h.z,4.4,v.a,"rime",{ring:true,knock:9,on:t=>put(t,"chill")})}});
B("hail","aoguang","Hail Out of Season","orb",{a:[96,40]},"Struck True skills hit the area for {a#} and freeze foes.\n"+TRUE81,{on:{damage(e,v,b){if(trueHit(b,e))blast(b,e.tgt.x,e.tgt.z,3,v.a,"rime",{on:t=>{put(t,"freeze",{dur:1});put(t,"chill",{dur:4})}})}}});

/* Taishang Laojun: fire that spreads and goes off */
B("litcoal","laojun","A Coal in Every Fist","flame",{a:[7,2.6]},"Light attacks burn foes for {a#} damage a second.",{on:{damage(e,v){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"burn",{power:v.a/6})}}});
B("badpill","laojun","A Pill Gone Wrong","bolt",{a:[62,28]},"Burning foes explode for {a#} damage when they die.",{needs:[burns],on:{death(e,v,b){const d=e.ent.dying;if(d&&d.burn&&!own(e,b))blast(b,e.ent.x,e.ent.z,2.8,v.a,"ember",{knock:5})}}});
B("bellows","laojun","Work the Bellows","fan",{a:[.14,.05]},"Heavy attacks burn foes.\nDeal {a%} more damage to burning foes.",{on:{damage(e){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"burn",{stacks:3,power:1.5})},preDamage(e,v){if(mine(e)&&has(e.tgt,"burn"))e.amount*=1+v.a}}});
B("furnacebrick","laojun","A Brick From the Furnace","anvil",{a:[48,20]},"Heavy attacks set the ground on fire for 3 seconds: {a#} damage a second.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1||!ready(b,1.4))return;const am=v.a/2;C.zone({src:NB.hero,x:e.tgt.x,z:e.tgt.z,r:2.1*area(),dur:3,every:.5,delay:.2,school:"ember",visual:"fire",onTick(l){for(const t of l)hit(b,t,am,"ember")}})}}});
B("offcoals","laojun","Off the Coals","foot",{a:[60,27]},"Dashing drops a bomb that deals {a#} damage and burns foes.",{on:{dash(e,v,b){const x=e.h.x,z=e.h.z;fx("burst",x,.4,z,{school:"ember",n:5,speed:2});C.after(.5,()=>blast(b,x,z,2.5,v.a,"ember",{knock:5,on:t=>put(t,"burn",{stacks:2,power:1.2})}))}}});
B("fortynine","laojun","Forty-Nine Days","pot",{a:[.03,.012]},"Each kill gives {a%} more damage for 8 seconds, up to 5 times.",{on:{death(){put(NB.hero,"stoked")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"stoked");if(n)e.amount*=1+v.a*n}}}});
B("whitehot","laojun","White Hot","hammer",{a:[.2,.09],b:[16,7]},"Fire and burns deal {a%} more damage.\nCritical hits burn foes for {b#} a second.",{mods(m,v){m.school.ember=(m.school.ember||1)+v.a},on:{damage(e,v){if(e.crit&&direct(e)&&e.tgt.hp>0)put(e.tgt,"burn",{power:v.b/6})}}});
B("samadhi","laojun","Fire That Water Feeds","sun",{a:[92,40]},"Struck True skills hit the area for {a#} and burn foes.\n"+TRUE81,{on:{damage(e,v,b){if(trueHit(b,e))blast(b,e.tgt.x,e.tgt.z,3,v.a,"ember",{knock:5,on:t=>put(t,"burn",{stacks:3,power:1.3})})}}});
B("lidoff","laojun","Lid Off the Furnace","gourd",{a:[84,36]},"Burn a foe 5 times and it explodes for {a#} damage.",{min:2,needs:[burns],on:{status(e,v,b){if(e.s.id!=="burn"||!foe(e.tgt)||e.s.stacks<5||!readyOn(b,e.tgt,1))return;const t=e.tgt;C.after(.06,()=>{if(!t.alive)return;C.cleanse(t,"burn");blast(b,t.x,t.z,3.1,v.a,"ember",{knock:6})})}}});

/* The Queen Mother of the West: bitter stones, roots, a good table */
B("bitterkernel","queen","Bitter Kernel","vial",{a:[5.5,2.2]},"Light attacks poison foes for {a#} damage a second.",{school:"venom",on:{damage(e,v){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"venom",{power:v.a/4})}}});
B("oldroots","queen","Roots of the Old Trees","roots",{a:[40,18]},"Q, E and R root foes and deal {a#} more damage.",{on:{damage(e,v,b){if(direct(e)&&isSkill(slotOf(e))&&e.tgt.hp>0&&readyOn(b,e.tgt,4)){put(e.tgt,"root",{dur:1.2});hit(b,e.tgt,v.a,"verdant")}}}});
B("windfall","queen","Windfall","orb",{a:[40,18]},"Poisoned foes burst when they die: {a#} damage and poison around them.",{school:"venom",needs:[venoms],on:{death(e,v,b){const d=e.ent.dying;if(d&&d.venom&&!own(e,b))blast(b,e.ent.x,e.ent.z,3,v.a,"venom",{on:t=>put(t,"venom",{stacks:3,power:1.3})})}}});
B("attable","queen","A Place at the Table","bowl",{a:[4,2],b:[14,8]},"Gain {b#} max health.\nHeal {a#} after every fight.",{maxHp:v=>v.b,on:{roomClear(e,v){if(isFight(e.node))C.heal(NB.hero,NB.hero,v.a)}}});
B("orchardwall","queen","The Orchard Wall","trap",{a:[44,20]},"When a foe hits you, thorns deal {a#} around you and root foes.",{on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,1.2))blast(b,NB.hero.x,NB.hero.z,3,v.a,"verdant",{ring:true,on:t=>put(t,"root",{dur:1})})}}});
B("overripe","queen","Overripe","drop",{a:[.13,.05]},"Heavy attacks poison foes.\nDeal {a%} more damage to poisoned foes.",{school:"venom",on:{damage(e){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"venom",{stacks:3,power:1.5})},preDamage(e,v){if(mine(e)&&has(e.tgt,"venom"))e.amount*=1+v.a}}});
B("fruitwasps","queen","Wasps in the Fruit","leaf",{a:[25,11]},"A wasp stings the nearest foe for {a#} damage every 1.4 seconds.",{school:"venom",tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,9);if(t&&ready(b,1.4))C.shoot({src:h,x:h.x,z:h.z,ang:NB.ang(h,t),speed:15,range:14,r:.28,homing:6,target:t,school:"venom",visual:"spore",onHit(q){hit(b,q,v.a,"venom")}})}});
B("firstbite","queen","First Bite","peach",{a:[7,3]},"Struck True skills heal {a#} and root nearby foes.\n"+TRUE81,{on:{damage(e,v,b){if(!trueHit(b,e))return;C.heal(NB.hero,NB.hero,v.a);for(const t of C.circle("hero",e.tgt.x,e.tgt.z,2.8*area()))put(t,"root",{dur:1.5});fx("ring",e.tgt.x,e.tgt.z,2.8,{school:"verdant",dur:.4})}}});
B("sixthousand","queen","Ripe After Six Thousand Years","leaf",{a:[1.2,.4],b:[.25,.1]},"Each kill heals {a#} and takes {b} seconds off Q, E and R.",{min:2,on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true});for(let s=2;s<5;s++)cut(s,v.b)}}});

/* Li Jing and what his son left at home: rhythm, rings, heavy hands */
B("ringback","nezha","The Ring Comes Back","chain",{a:[34,14]},"Light attacks have a 30% chance to hit two more foes for {a#}.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0||!ready(b,.12)||!NB.chance(.3))return;const done=[e.tgt];let p=e.tgt;for(let i=0;i<2;i++){const t=C.nearest("hero",p.x,p.z,6,done);if(!t)break;fx("beam",p.x,1.1,p.z,t.x,1.1,t.z,{school:"steel",w:.12,dur:.18});hit(b,t,v.a,"steel");done.push(t);p=t}}}});
B("firetipped","nezha","The Fire-Tipped Spear","sword",{a:[.18,.07]},"Heavy attacks deal {a%} more damage and stun foes.",{mods(m,v){m.slot[1]+=v.a},on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0&&readyOn(b,e.tgt,3)){put(e.tgt,"stun",{dur:.5});fx("burst",e.tgt.x,1.4,e.tgt.z,{school:"steel",n:8,speed:5})}}}});
B("lotusbones","nezha","Lotus Bones","shield",{a:[12,6],b:[35,16]},"Gain {a} armour.\nFoes that hit you take {b#} damage.",{mods(m,v){m.armor+=v.a},on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,.3))hit(b,e.src,v.b,"steel")}}});
B("loud","nezha","Loud for His Size","drum",{a:[.28,.12]},"Your ultimate charges {a%} faster.",{on:{damage(e,v){if(mine(e))C.charge(e.dealt/toll(e.tgt)*v.a)}}});
B("redsash","nezha","The Red Sash","wave",{a:[42,18]},"Q, E and R also hit all foes near you for {a#} damage.",{on:{ability(e,v,b){if(isSkill(e.a.slot)&&ready(b,.7))blast(b,e.h.x,e.h.z,3.4,v.a,"steel",{ring:true,knock:4})}}});
B("sixanswers","nezha","Six Arms, Six Answers","fist",{a:[.03,.012]},"Each time you switch attacks, deal {a%} more damage, up to 4 times.",{on:{ability(e,v,b){if(b.last!==e.a.slot)put(e.h,"swing");b.last=e.a.slot},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"swing");if(n)e.amount*=1+v.a*n}}}});
B("instep","nezha","In Step","drum",{a:[.045,.018]},"Chain skills without a pause: each gives {a%} more damage, up to 4 times.",{on:{beat(e){if(e.gap<.4){put(e.h,"instep");fx("ring",e.h.x,e.h.z,1.3,{school:"steel",dur:.25})}},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"instep");if(n)e.amount*=1+v.a*n}}}});
B("andagain","nezha","And Again","twinblade",{a:[.25,.09]},"Heavy attacks hit again for {a%} of their damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1)return;const t=e.tgt,am=e.dealt*v.a;C.after(.28,()=>{echo(b,t,am,"steel");fx("ring",t.x,t.z,1.2,{school:"steel",dur:.3})})}}});
B("threeinarow","nezha","Three in a Row","crown",{a:[84,36]},"Three critical hits in a row deal {a#} damage around the target.",{on:{damage(e,v,b){if(!direct(e))return;if(!e.crit){b.n=0;return}b.n=(b.n||0)+1;if(b.n>=3){b.n=0;blast(b,e.tgt.x,e.tgt.z,3.4,v.a,"steel",{ring:true,knock:6})}}}});
B("sixtharm","nezha","The Sixth Arm","hand",{a:[.18,.08]},"Critical hits have {a%} more chance to make a skill Struck True.\n"+TRUE81,{on:{damage(e,v){const h=NB.hero;if(e.crit&&direct(e)&&!e.struckTrue&&!h.proc&&(h.procCd||0)<=1.5&&NB.chance(v.a))light()}}});
B("threeheads","nezha","Three Heads Are Better","crown",{a:[.08,.05]},"Your ultimate stuns all foes and makes Q, E and R ready again.\nDeal {a%} more damage for 8 seconds.",{min:2,on:{ability(e){if(!e.a.ult)return;const h=e.h;put(h,"tone");for(let s=2;s<5;s++)cut(s,99);for(const t of C.foesOf("hero"))put(t,"stun",{dur:1.5});fx("ring",h.x,h.z,9,{school:"steel",dur:.7})},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&has(NB.hero,"tone"))e.amount*=1+v.a}}});

/* The Star of Longevity: critical hits, cranes, age */
B("cranefeathers","longevity","Crane Feathers","wing",{a:[18,8]},"Dashing sends out three cranes for {a#} damage each.",{on:{dash(e,v,b){for(let i=-1;i<2;i++)crane(b,e.h.x,e.h.z,e.a+Math.PI+i*.7,v.a)}}});
B("shouldercrane","longevity","A Crane on the Shoulder","eye",{a:[.05,.02],b:[30,12]},"Gain {a%} critical chance.\nCritical hits send out a crane for {b#} damage.",{mods(m,v){m.crit+=v.a},on:{damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.35))crane(b,NB.hero.x,NB.hero.z,NB.rand(NB.TAU),v.b)}}});
B("timetospare","longevity","Time to Spare","hourglass",{a:[.12,.07]},"Dash through an attack: your next 3 hits are critical, with {a%} more damage.",{on:{dodge(){put(NB.hero,"late",{stacks:3})},preDamage(e,v){if(direct(e)&&has(NB.hero,"late")){e.forceCrit=true;e.amount*=1+v.a}},damage(e){if(direct(e)){const s=has(NB.hero,"late");if(s&&--s.stacks<=0)C.cleanse(NB.hero,"late")}}}});
B("greybynoon","longevity","Grey Before Noon","skull",{a:[23,9]},"Heavy attacks curse foes for {a#} damage a second.",{on:{damage(e,v){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"blight",{power:v.a/7})}}});
B("elders","longevity","Respect for the Elderly","mask",{a:[56,26]},"When a foe hits you, nearby foes take {a#} damage and run away.\nOnce every 6 seconds.",{on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,6))blast(b,NB.hero.x,NB.hero.z,3.8,v.a,"hollow",{ring:true,on:t=>put(t,"fear",{dur:1.6})})}}});
B("checkmate","longevity","Checkmate","crown",{a:[.13,.04]},"Critical hits kill foes below {a%} health.\nElites and bosses take 50% more damage instead.",{on:{damage(e,v,b){const t=e.tgt;if(!e.crit||!direct(e)||t.hp<=0||t.hp>t.maxHp*v.a)return;if(t.boss||t.elite)echo(b,t,e.dealt*.5,"hollow");else{echo(b,t,(t.hp+t.shield)*1.2+5,"hollow");fx("burst",t.x,1.2,t.z,{school:"hollow",n:14,speed:5})}}}});
B("weightofyears","longevity","The Weight of Years","moon",{a:[.22,.09]},"Critical hits deal {a%} more damage.",{mods(m,v){m.critMul+=v.a*2}});
B("longgame","longevity","The Long Game","eye",{a:[.025,.01]},"Keep hitting the same foe: {a%} more damage each second, up to 8 times.",{on:{damage(e,v,b){if(direct(e)&&!NB.lock)b.last=e.tgt},preDamage(e,v,b){if(mine(e)&&b.t===e.tgt)e.amount*=1+v.a*Math.min(8,b.s||0)}},tick(dt,v,b){const t=NB.lock||b.last;if(!t||!t.alive){b.t=null;return}if(b.t!==t){b.t=t;b.s=0}else b.s+=dt}});
B("onemove","longevity","One More Move","rune",{a:[1.6,.5]},"Struck True skills take {a} seconds off Q, E and R.\n"+TRUE81,{on:{procUsed(e,v){for(let s=2;s<5;s++)cut(s,v.a)}}});
B("flock","longevity","The Flock Comes Home","butterfly",{a:[23,10]},"A critical kill calls cranes around you for 5 seconds: {a#} damage a second.",{min:2,on:{death(e,v,b){const h=NB.hero;if(!e.ev||!e.ev.crit||e.ev.src!==h||own(e,b))return;if(b.z&&b.z.t<b.z.dur){b.z.t=0;return}const am=v.a/2;b.z=C.zone({src:h,follow:h,x:h.x,z:h.z,r:3.2*area(),dur:5,every:.5,school:"hollow",visual:"storm",onTick(l){for(const t of l)hit(b,t,am,"hollow")}})}}});

/* the combo family: finishers, fusions, hidden arts, chains of criticals, shots sent back */
B("doorsofcloud","aoguang","Up the Waterspout","cloud",{a:[.14,.06]},"Your heavy finishers throw foes into the air.\nFoes in the air take {a%} more damage.\n"+HFIN,{on:{damage(e,v,b){if(direct(e)&&heavyEnd(e)&&e.tgt.hp>0&&readyOn(b,e.tgt,1.2)&&C.lift)C.lift(e.tgt,1.6,.62)},preDamage(e,v){if(mine(e)&&e.tgt.air)e.amount*=1+v.a}}});
B("stiritin","laojun","Stir It In","hammer",{a:[.24,.09]},"Fusions deal {a%} more damage.\n"+FUSE,{on:{preDamage(e,v){if(direct(e)&&isFuse(e))e.amount*=1+v.a}}});
B("crackedkiln","laojun","A Crack in the Kiln","mountain",{a:[80,34]},"Your heavy finishers crack the ground: {a#} damage around the foe.\n"+HFIN,{on:{damage(e,v,b){if(!direct(e)||!heavyEnd(e)||!ready(b,.6))return;const x=e.tgt.x,z=e.tgt.z;C.after(.1,()=>{blast(b,x,z,3.2,v.a,"ember",{knock:6});fx("ground",x,z,2.6,{school:"ember",dur:1.4})})}}});
B("fourthstep","nezha","One, Two, Three, Four","staff",{a:[.4,.15],b:[.8,.3]},"Your light finisher deals {a%} more damage and takes {b} seconds off Q, E and R.\n"+LFIN,{on:{preDamage(e,v){if(direct(e)&&lightEnd(e))e.amount*=1+v.a},damage(e,v,b){if(direct(e)&&lightEnd(e)&&ready(b,.5))for(let s=2;s<5;s++)cut(s,v.b)}}});
B("loseplace","nezha","Never Lose Your Place","rope",{a:[1.2,.4]},"Your combo waits {a} seconds longer for the next attack.\nBeing hit does not end it.",{on:{form(e,v){e.h.strT+=v.a},damage(e,v){const h=NB.hero;if(e.tgt===h&&(h.str||h.hist)&&h.strT>0)h.strT=Math.max(h.strT,C.FORM.window+v.a)}}});
B("returnpost","guanyin","Return to Sender","arrow",{a:[70,30]},"Shots you hit back split in two.\nThe second one hits another foe for {a#}.",{near:true,on:{deflect(e,v,b){const p=e.p,h=e.h,t=C.nearest("hero",h.x,h.z,14,e.to?[e.to]:[])||e.to;if(!t)return;C.shoot({src:h,x:p.x,z:p.z,ang:NB.ang(p,t),speed:22,range:20,r:.32,homing:8,target:t,school:"radiant",visual:p.visual||"orb",onHit(q){hit(b,q,v.a,"radiant",{knock:4});put(q,"stun",{dur:.6})}})}}});
B("longstreak","longevity","A Long Run of Luck","star",{a:[1.2,.4],b:[44,18]},"You have {a} seconds longer for the next critical hit in a row.\nFrom the third one on, each also deals {b#} around the foe.",{mods(m,v){if(C.CHAIN)C.CHAIN.time=CHAIN0+v.a},on:{critChain(e,v,b){if(e.n>2)C.after(.12,()=>blast(b,e.x,e.z,3.2,v.b,"hollow",{ring:true,knock:4}))}}});
B("secretkept","queen","A Secret, Well Kept","ledger",{a:[12,4],b:[6,3]},"Every hidden art charges your ultimate by {a}% and heals you for {b#}.",{on:{form(e,v){if(e.kind==="art"){C.charge(v.a);C.heal(NB.hero,NB.hero,v.b)}}}});

/* favours between two patrons: only offered when both halves are owned */
B("scald","pact","The Kettle Sings","smoke",{a:[46,18]},"Foes that are burning and slowed take {a#} damage every second.",{school:"ember",min:3,needs:[burns,chills],tick(dt,v,b){if(!ready(b,.25))return;for(const t of C.foesOf("hero"))if(has(t,"burn")&&slowed(t)&&readyOn(b,t,1)){hit(b,t,v.a,"ember");fx("burst",t.x,1,t.z,{school:"gale",n:10,speed:3,up:4})}}});
B("brandy","pact","Peach Brandy","gourd",{a:[21,7]},"Burn a foe with 3 poison and it explodes for {a#} per poison.",{school:"venom",min:3,needs:[burns,venoms],on:{status(e,v,b){if(e.s.id!=="burn"&&e.s.id!=="venom"||!foe(e.tgt)||!has(e.tgt,"burn")||stacks(e.tgt,"venom")<3||!readyOn(b,e.tgt,2))return;const t=e.tgt;C.after(.1,()=>{const n=stacks(t,"venom");if(!t.alive||!n)return;C.cleanse(t,"venom");blast(b,t.x,t.z,2.8,v.a*n,"venom",{knock:4})})}}});
B("patience","pact","Two Kinds of Patience","beads",{a:[.1,.02],b:[3,1]},"While you have a shield, gain {a%} critical chance.\nCritical hits give {b#} shield.",{school:"radiant",min:3,needs:[wards,crits],on:{preDamage(e,v){if(e.src===NB.hero&&NB.hero.shield>0)e.critChance=(e.critChance||0)+v.a},damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.3))C.shield(NB.hero,v.b)}}});
B("oldquarrel","pact","An Old Quarrel, Settled","fish",{a:[140,46]},"Your ultimate freezes all foes for 2 seconds and deals {a#} damage.",{school:"rime",min:3,needs:[chills,["loud","threeheads","redsash","ringback","firetipped","instep"]],on:{ability(e,v,b){if(!e.a.ult)return;const h=e.h;C.after(.3,()=>blast(b,h.x,h.z,10,v.a,"rime",{ring:true,on:t=>{put(t,"freeze",{dur:2});put(t,"chill",{dur:5})}}))}}});
B("corkandwillow","pact","Cork and Willow","gourd",{a:[.12,.04]},"Gaining shield charges your ultimate.\nDeal {a%} more damage while your ultimate is ready.",{school:"radiant",min:3,needs:[wards,["loud","threeheads","redsash","sixanswers","lotusbones","instep"]],on:{shield(e){if(e.tgt===NB.hero)C.charge(e.amount*.25)},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.hero.toll>=100)e.amount*=1+v.a}}});
B("longdinner","pact","A Very Long Dinner","bowl",{a:[.16,.05]},"Foes that are cursed and poisoned take {a%} more damage and deal less.",{school:"hollow",min:3,needs:[["greybynoon"],venoms],on:{status(e){if((e.s.id==="blight"||e.s.id==="venom")&&foe(e.tgt)&&has(e.tgt,"blight")&&has(e.tgt,"venom"))put(e.tgt,"weaken")},preDamage(e,v){if(mine(e)&&has(e.tgt,"blight")&&has(e.tgt,"venom"))e.amount*=1+v.a}}});

/* two gifts from the old life for every hero */
const O=(cls,id,name,glyph,school,v,desc,o)=>B(id,"oath",name,glyph,v,desc,Object.assign({cls,school,min:1},o));
O("monk","everyhair","Every Hair a Monkey","monkey","spirit",{a:[.7,.25]},"Your light finisher hits again for {a%} of its damage.\n"+LFIN,{on:{damage(e,v,b){if(!direct(e)||!lightEnd(e))return;const t=e.tgt,am=e.dealt*v.a;C.after(.2,()=>{echo(b,t,am,"spirit");fx("burst",t.x,1.3,t.z,{school:"spirit",n:9,speed:5})})}}});
O("monk","furnaceeyes","Eyes From the Furnace","eye","ember",{a:[.09,.04]},"Your first hit on each foe is critical.\nDeal {a%} more damage to elites and bosses.",{on:{preDamage(e,v,b){if(direct(e)&&readyOn(b,e.tgt,999))e.forceCrit=true;if(mine(e)&&(e.tgt.boss||e.tgt.elite))e.amount*=1+v.a}}});
O("warrior","roomforone","Room for One More","pig","steel",{a:[.09,.035]},"Heavy attacks and skills deal {a%} more for each foe near the target.",{on:{preDamage(e,v){const s=slotOf(e);if(e.src===NB.hero&&foe(e.tgt)&&s>0&&s<5)e.amount*=1+v.a*Math.min(5,C.circle("hero",e.tgt.x,e.tgt.z,3.4).length)}}});
O("warrior","thinpatience","Thick Hide, Thin Patience","rake","steel",{a:[.06,.02]},"When you are hit, deal {a%} more damage for 6 seconds.\nAdds up to 5 times.",{on:{damage(e){if(e.tgt===NB.hero&&e.src&&foe(e.src))put(NB.hero,"ballast")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"ballast");if(n)e.amount*=1+v.a*n}}}});
O("paladin","curtainfalls","The Curtain Comes Down","door","radiant",{a:[46,18]},"When your shield is hit, foes near you take {a#} damage.",{on:{damage(e,v,b){if(e.tgt!==NB.hero||!e.absorbed||!e.src||!foe(e.src)||!ready(b,.3))return;blast(b,NB.hero.x,NB.hero.z,2.8,v.a,"radiant",{ring:true})}}});
O("paladin","moononsand","Moon on the Sand","moon","rime",{a:[23,9],b:[2,.8]},"Kills leave a pool that deals {a#} damage a second.\nStand in it to heal {b#} a second.",{on:{death(e,v,b){if(!ready(b,2.2))return;const x=e.ent.x,z=e.ent.z,am=v.a/2,own=NB.hero.vars.pools;const w=C.zone({src:NB.hero,x,z,r:2.6*area(),dur:5,every:.5,school:"rime",visual:"light",onTick(l,q){for(const t of l)hit(b,t,am,"rime");const h=NB.hero;if(h&&Math.hypot(h.x-q.x,h.z-q.z)<q.r&&ready(b,.95,"m"))C.heal(h,h,v.b,{quiet:true})}});if(own&&w)own.push(w)}}});
O("priest","kindword","A Kind Word, Firmly","hand","radiant",{a:[1.8,.7]},"When you heal, the nearest foe takes {a%} of it as damage.",{on:{heal(e,v,b){if(e.src!==NB.hero||e.amount<1)return;b.sum=(b.sum||0)+e.amount;if(b.sum<5)return;const t=C.nearest("hero",NB.hero.x,NB.hero.z,10);if(!t||C.sees&&!C.sees(t))return;const a=b.sum*v.a;b.sum=0;hit(b,t,a,"radiant");fx("beam",e.tgt.x,1.4,e.tgt.z,t.x,1.1,t.z,{school:"radiant",w:.14,dur:.22})}}});
O("priest","morningchant","The Morning Chant","sutra","spirit",{a:[6.4,2.4],b:[7,4]},"Q, E and R slowly heal you for {a#} and give {b#} shield.",{on:{ability(e,v){if(!isSkill(e.a.slot))return;put(e.h,"regen",{dur:4,power:v.a/20});C.shield(e.h,v.b)}}});
O("mage","betweenwaves","Between the Waves","leaf","ember",{a:[32,14]},"Your light finisher sends out three burning leaves for {a#} damage each.\n"+LFIN,{on:{damage(e,v,b){if(!direct(e)||!lightEnd(e)||!ready(b,.5))return;const t=e.tgt;for(let i=-1;i<2;i++)C.shoot({src:NB.hero,x:t.x,z:t.z,ang:NB.hero.face+i*.9,speed:15,range:10,r:.28,homing:5,hits:[t],school:"ember",visual:"shard",onHit(q){hit(b,q,v.a,"ember")}})}}});
O("mage","firewindrain","Fire, Then Wind, Then Rain","fan","gale",{a:[38,17]},"Changing element (Fire, Water, Wind, Jade) deals {a#} more damage.",{on:{damage(e,v,b){if(!direct(e))return;const t=e.tgt,l=t.lastSchool;t.lastSchool=e.school;if(l&&l!==e.school&&t.hp>0&&readyOn(b,t,.5)){hit(b,t,v.a,"glass");fx("burst",t.x,1.2,t.z,{school:"glass",n:10,speed:6})}}}});
O("rogue","thirdbody","The Third Body","mask","hollow",{a:[.3,.1],b:[92,46]},"Once per region, survive death with {a%} of your health.\nThe body you leave behind bursts for {b#} damage.",{on:{lethal(l,v,b){if(l.prevent||b.used===S.region+1)return;b.used=S.region+1;l.prevent=true;const h=NB.hero,x=h.x,z=h.z;h.hp=Math.round(h.maxHp*v.a);C.cleanse(h);C.after(.05,()=>{blast(b,x,z,4,v.b,"hollow",{knock:8});put(h,"veil",{dur:2.5})});NB.slowmo(.35,.6);banner("Wrong Body","That one was only a skeleton. You have others.")}}});
O("rogue","loosepin","A Loose Hairpin","bone","steel",{a:[34,14]},"Critical hits throw a pin at another foe for {a#} damage.",{on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.25))return;const h=NB.hero,t=C.nearest("hero",h.x,h.z,10,[e.tgt])||e.tgt;C.shoot({src:h,x:h.x,z:h.z,ang:NB.ang(h,t),speed:20,range:14,r:.28,homing:6,target:t,school:"steel",visual:"knife",onHit(q){hit(b,q,v.a,"steel")}})}}});
O("hunter","longlook","A Good Long Look","eye","steel",{a:[.15,.06]},"Deal {a%} more damage to foes far away from you.",{on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.dist(NB.hero,e.tgt)>6)e.amount*=1+v.a}}});
O("hunter","gooddog","Good Dog","hound","verdant",{a:[.36,.14]},"Your hound deals {a%} more damage.\nThe foe nearest to you takes 20% more damage.",{mods(m,v){m.minion+=v.a},tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,10);if(t&&(!C.sees||C.sees(t))&&ready(b,1)){if(!has(t,"mark"))fx("burst",t.x,.7,t.z,{school:"verdant",n:8,speed:4});put(t,"mark",{dur:2})}}});
O("warlock","smallprint","The Small Print","ledger","hollow",{a:[.06,.025]},"Deal {a%} more damage for each bad effect on the foe.",{on:{preDamage(e,v){if(mine(e)){const n=ails(e.tgt);if(n)e.amount*=1+v.a*n}}}});
O("warlock","strangersyears","Years From Strangers","brush","hollow",{a:[2,.8],b:[55,25]},"Each kill heals you for {a#}.\nAt full health it hits the nearest foe for {b#}.",{on:{death(e,v,b){const h=NB.hero;if(own(e,b))return;if(h.hp<h.maxHp-1){C.heal(h,h,v.a,{quiet:true});return}const t=C.nearest("hero",e.ent.x,e.ent.z,8);if(t&&(!C.sees||C.sees(t))){fx("beam",e.ent.x,1,e.ent.z,t.x,1.1,t.z,{school:"hollow",w:.16,dur:.25});hit(b,t,v.b,"hollow")}}}});

function own(e,b){return!!(e.ev&&e.ev.tags&&e.ev.tags.boon===b.id)}
function isFight(n){return!!n&&(n.type==="fight"||n.type==="elite"||n.type==="boss")}

/* ---- hooks: one dispatcher per event, only boons, treasures and dishes that listen are called ---- */
const EV=["preDamage","damage","dash","death","ability","dodge","status","heal","shield","roomStart","roomClear","interrupt","proc","procUsed","lethal","beat","form","formFound","deflect","critChain","landed"];
let depth=0;
function buildHooks(){
  const H={tick:[]};for(const k of EV)H[k]=[];
  const add=b=>{if(b.def.tick)H.tick.push(b);if(b.def.on)for(const k in b.def.on)H[k].push(b)};
  for(const b of S.boons)add(b);for(const k in S.gear){const g=S.gear[k];if(g&&g.power)add(g.power)}
  if(S.dish)add(S.dish);for(const l of S.lessons)add(l);
  S.hooks=H;
}
function fire(k,e){
  if(!S||S.ended||!NB.hero||!NB.hero.alive||depth>10)return;
  const l=S.hooks[k];if(!l.length)return;depth++;
  try{for(let i=0;i<l.length;i++){const b=l[i];try{b.def.on[k](e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id+" "+k)}}}finally{depth--}
}
let coinT=0;
function gold(n,at){if(!S)return;const g=n*(S.goldMul||1)+(S.frac||0),w=Math.floor(g);S.frac=g-w;if(w<=0)return;S.gold+=w;if(NB.time>coinT||coinT-NB.time>1){coinT=NB.time+.12;sfx("coin",{vol:.5})}NB.emit("gold",{n:w,total:S.gold,at:at||NB.hero})}
function listen(){
  NB.runOn("preDamage",e=>{if(e.tags&&e.tags.raw){e.amount=e.tags.raw;e.critChance=0;return}
    if(!e.src||e.src.team!=="hero"||!(e.amount>0)){fire("preDamage",e);return}
    /* blessings add up with each other and with every other bonus (e.sum), so the hero grows in a straight line */
    const l=S&&!S.ended&&NB.hero&&NB.hero.alive?S.hooks.preDamage:[],a0=e.amount;let more=0,less=1;
    for(let i=0;i<l.length;i++){const b=l[i];e.amount=a0;try{b.def.on.preDamage(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id+" preDamage")}const r=e.amount/a0;if(r>1)more+=r-1;else less*=r;if(e.cancel)return}
    e.amount=a0*less*(1+more/(e.sum||1))});
  NB.runOn("damage",e=>{
    const t=e.tgt;if(t.hp<=0&&foe(t)){const d={};for(const s of t.statuses)d[s.id]=s.stacks;t.dying=d}
    if(t===NB.hero&&e.src)S.hurtBy={name:e.src.name,boss:!!e.src.boss};
    if(e.src&&e.src.team==="hero")S.dealt+=e.dealt;
    fire("damage",e)});
  NB.runOn("death",e=>{
    const t=e.ent;if(!foe(t)||S.ended)return;S.kills++;
    if(t.boss){gold(60+22*along(),t)}else if(t.elite)gold(11+3*along(),t);else if(!NB.game||NB.game.state!=="boss"){gold(NB.rand(1.3,2.5)+.4*along(),t);if(NB.chance(.02))forage(wild(),1,t)}
    if(t.elite&&!t.boss)S.elites++;fire("death",e)});
  NB.runOn("lethal",l=>{
    const h=NB.hero;if(l.prevent||!S||S.ended)return;fire("lethal",l);if(l.prevent||S.lives<=0)return;
    S.lives--;l.prevent=true;h.hp=Math.round(h.maxHp*S.lifeHp);standUp(h);
    banner("Not Today","You get up again."+(S.lives?" You can do it once more.":""))});
  NB.runOn("roomClear",e=>{
    const n=e.node,h=NB.hero;if(!n||!h)return;S.depth++;S.rooms++;
    /* every room makes the hero stronger by the same plain step */
    if(!n.last){S.step++;R.recalc();NB.emit("grown",{h,level:S.step+1})}
    if(isFight(n)){
      gold(n.type==="boss"?0:7+3*along(),h);S.won++;if(n.type==="boss")S.kings.push(S.region);
      const m=vig("supper");if(m)C.heal(h,h,h.maxHp*.03*m);
      if(n.type==="boss"&&!n.last)C.heal(h,h,h.maxHp*.35);
      harvest(n,h);
    }
    fire("roomClear",e);if(isFight(n))dishDown();noteRoad()});
  for(const k of["dash","ability","dodge","status","heal","shield","roomStart","interrupt","proc","procUsed","form","deflect","critChain","landed"])NB.runOn(k,e=>fire(k,e));
  /* a combo used for the first time is a small good deed, a hidden art a large one */
  NB.runOn("formFound",e=>{if(S.ended)return;const n=e.kind==="art"?10:2;e.merit=n;S.found+=n;S.foundN++;fire("formFound",e)});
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
/* the first step of purse stays at 10: the least a journey pays, so the first death always buys something */
const VIGIL=[
 {id:"hands",name:"Strong Arms",glyph:"fist",school:"steel",costs:[30,55,95,150,220],desc:l=>"Deal "+4*l+"% more damage."},
 {id:"blanket",name:"An Extra Ladle",glyph:"bowl",school:"spirit",costs:[24,45,75,120,190],desc:l=>"Gain "+NB.n(12*l)+" health."},
 {id:"breath",name:"A Page Kept Back",glyph:"ledger",school:"radiant",costs:[80,160,350],desc:l=>(l>2?"Twice":"Once")+" per journey, get up again with "+(l>1?55:35)+"% health."},
 {id:"buttons",name:"A Mountain Pebble",glyph:"mountain",school:"steel",costs:[30,60,110,175],desc:l=>"Gain "+6*l+" armour."},
 {id:"supper",name:"Soup for the Road",glyph:"gourd",school:"verdant",costs:[40,85,160],desc:l=>"Heal "+3*l+"% of your health after every fight."},
 {id:"purse",name:"Full Sleeves",glyph:"bag",school:"radiant",costs:[10,48,92],desc:l=>"Start with "+30*l+" silver and "+2*l+" ingredients."},
 {id:"thread",name:"A Good Word in Heaven",glyph:"star",school:"spirit",costs:[40,80,150,230],desc:l=>"Find rare rewards "+10*l+"% more often."},
 {id:"firstgift",name:"First in Line",glyph:"lotus",school:"glass",costs:[55,135],desc:l=>"Your first blessing is "+NB.RARITY[l>1?2:1].name+" or better."},
 {id:"soles",name:"Straw Sandals",glyph:"foot",school:"gale",costs:[32,75,135],desc:l=>"Move "+3*l+"% faster."},
 {id:"ear",name:"A Loose Cork",glyph:"gourd",school:"radiant",costs:[32,70,130],desc:l=>"Start every room with "+5*l+"% more ultimate charge."},
 {id:"haggle",name:"Friend of the Turtle",glyph:"turtle",school:"ember",costs:[38,80,150],desc:l=>"The shop is "+8*l+"% cheaper."},
 {id:"wick",name:"A Small Cloud",glyph:"cloud",school:"gale",costs:[320],desc:()=>"Gain one more dash."}
];
const vig=id=>(NB.save.vigil&&NB.save.vigil[id])||0;
/* "Gain 5% x." and "Gain 9% x." -> "Gain 5% \u2192 9% x."; texts that differ in more than numbers give the new one */
const NUMS=/\d[\d,]*(?:\.\d+)?%?/g;
const nowNext=(a,b)=>{if(!a||a===b)return b;const x=a.match(NUMS)||[],y=b.match(NUMS)||[];if(x.length!==y.length||a.replace(NUMS,"#")!==b.replace(NUMS,"#"))return b;let i=0;return b.replace(NUMS,m=>{const o=x[i++];return o===m?m:o+" \u2192 "+m})};
R.vigil={
  /* desc: what the next step brings (now -> next), or what you have when it is full; can: you can pay for it; sorted: affordable ones first */
  list(sorted){
    const l=VIGIL.map(n=>{const l=Math.min(vig(n.id),n.costs.length),m=n.costs.length;return{id:n.id,name:n.name,icon:{glyph:n.glyph,school:n.school},level:l,max:m,cost:l<m?n.costs[l]:0,desc:l<m?nowNext(l?n.desc(l):"",n.desc(l+1)):n.desc(l),now:l?n.desc(l):"",can:l<m&&NB.save.shards>=n.costs[l]}});
    if(!sorted)return l;const k=v=>v.level>=v.max?9e6:v.can?v.cost:1e6+v.cost;return l.sort((a,b)=>k(a)-k(b))},
  buy(id){const n=VIGIL.find(q=>q.id===id);if(!n)return false;const l=vig(id),c=n.costs[l];if(c===undefined||NB.save.shards<c)return false;NB.save.shards-=c;NB.save.vigil=NB.save.vigil||{};NB.save.vigil[id]=l+1;news("m."+id,n.name,{glyph:n.glyph,school:n.school},n.desc(l+1));NB.persist();return true}
};

/* ---- lessons: one for every death, free and for ever. The shape of a boon; value at level n = base + step * (n - 1).
   kind: str (more of a number) or abl (something new to do); cls: only for that hero ---- */
const grow=()=>{const b={deaths:0,lessons:{},owed:0,offer:null,last:[],news:[],level:0,open:0,road:null,cut:0},g=NB.save.growth=NB.save.growth||{};for(const k in b)if(g[k]===undefined)g[k]=b[k];return g};
const news=(id,name,icon,text)=>{const g=grow();g.news=g.news.filter(n=>n.id!==id).concat({id,name,icon,text}).slice(-8)};
const skillOf=(cls,id)=>{const d=NB.classes[cls],a=d&&d.abilities.find(q=>q.id===id);return a?a.name:"This skill"};
const cutId=(id,s)=>{const h=NB.hero,i=h?h.abs.findIndex(a=>a.id===id):-1;if(i>=0)cut(i,s)};
/* blows carry their combo in the id: "ro_heavy:HHH" */
const abId=e=>e.ability&&e.ability.id&&e.ability.id.split(":")[0];
const LESSONS=[
 {id:"health",kind:"str",name:"Strong as an Ox",glyph:"heart",school:"verdant",max:5,v:{a:[15,15]},desc:"Gain {a#} health.",maxHp:v=>v.a},
 {id:"damage",kind:"str",name:"Heavy Hands",glyph:"fist",school:"steel",max:5,v:{a:[.05,.05]},desc:"Deal {a%} more damage.",mods(m,v){m.dmg+=v.a}},
 {id:"crit",kind:"str",name:"Sharp Eyes",glyph:"eye",school:"radiant",max:5,v:{a:[.04,.03]},desc:"Gain {a%} critical chance.",mods(m,v){m.crit+=v.a}},
 {id:"critdmg",kind:"str",name:"Where It Hurts",glyph:"star",school:"ember",max:4,v:{a:[.1,.1]},desc:"Critical hits deal {a%} more damage.",mods(m,v){m.critMul+=2*v.a}},
 {id:"tough",kind:"str",name:"Thick Skin",glyph:"shield",school:"steel",max:4,v:{a:[.05,.04]},desc:"Take {a%} less damage.",on:{preDamage(e,v){if(e.tgt===NB.hero)e.amount*=1-v.a}}},
 {id:"speed",kind:"str",name:"Light Feet",glyph:"foot",school:"gale",max:3,v:{a:[.05,.04]},desc:"Move {a%} faster.",mods(m,v){m.speed+=v.a}},
 {id:"heal",kind:"str",name:"A Good Appetite",glyph:"bowl",school:"verdant",max:3,v:{a:[.12,.1]},desc:"All healing on you is {a%} stronger.",mods(m,v){m.heal+=v.a}},
 {id:"haste",kind:"str",name:"Quick Hands",glyph:"wing",school:"gale",max:4,v:{a:[.05,.04]},desc:"Gain {a%} attack speed.",mods(m,v){m.haste+=v.a}},
 {id:"cdr",kind:"str",name:"Short Breaks",glyph:"hourglass",school:"hollow",max:4,v:{a:[.05,.04]},desc:"Cooldowns are {a%} shorter.",mods(m,v){m.cdr+=v.a}},
 {id:"heavy",kind:"str",name:"A Full Swing",glyph:"hammer",school:"steel",max:4,v:{a:[.08,.06]},desc:"Heavy attacks deal {a%} more damage.",mods(m,v){m.slot[1]+=v.a}},
 {id:"skill",kind:"str",name:"Practice at Night",glyph:"book",school:"spirit",max:4,v:{a:[.08,.06]},desc:"Q, E and R deal {a%} more damage.",mods(m,v){for(let s=2;s<5;s++)m.slot[s]+=v.a}},
 {id:"ult",kind:"str",name:"A Bigger Gourd",glyph:"gourd",school:"radiant",max:3,v:{a:[.15,.12]},desc:"Your ultimate charges {a%} faster.",on:{damage(e,v){if(mine(e))C.charge(e.dealt/toll(e.tgt)*v.a)}}},

 {id:"dashhit",kind:"abl",name:"Coming Through",glyph:"cloud",school:"gale",max:3,v:{a:[32,20]},desc:"Your dash hits every foe on its way for {a#}.",on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,len=((h.def.dash&&h.def.dash.dist)||4.6)+.6;C.after(.1,()=>{const l=C.line("hero",x,z,e.a,len,2.4);for(const t of l)hit(b,t,v.a,"gale",{knock:5});if(l.length)sfx("hitSteel");for(let i=0;i<3;i++)fx("burst",x+Math.sin(e.a)*len*i/2.5,.6,z+Math.cos(e.a)*len*i/2.5,{school:"gale",n:6,speed:3})})}}},
 {id:"dashfire",kind:"abl",name:"Hot Soles",glyph:"flame",school:"ember",max:3,v:{a:[25,14]},desc:"Your dash leaves fire for 3 seconds: {a#} damage a second.",on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,len=(h.def.dash&&h.def.dash.dist)||4.6,am=v.a/2;for(let i=0;i<3;i++)C.zone({src:h,x:x+Math.sin(e.a)*len*i/2.4,z:z+Math.cos(e.a)*len*i/2.4,r:1.15*area(),dur:3,every:.25,delay:.1,school:"ember",visual:"fire",onTick(l){for(const t of l)if(readyOn(b,t,.5))hit(b,t,am,"ember")}})}}},
 {id:"firsthit",kind:"abl",name:"A Loud Greeting",glyph:"drum",school:"steel",max:2,v:{a:[1.2,.6]},desc:"Your first hit on every foe stuns it for {a} seconds.",on:{damage(e,v,b){const t=e.tgt;if(direct(e)&&t.hp>0&&readyOn(b,t,9999)&&put(t,"stun",{dur:v.a}))fx("burst",t.x,1.5,t.z,{school:"radiant",n:8,speed:5})}}},
 {id:"dash2",kind:"abl",name:"One More Step",glyph:"foot",school:"gale",max:1,v:{},desc:"Gain one more dash.",mods(m){m.dashes+=1}},
 {id:"killheal",kind:"abl",name:"Second Helping",glyph:"peach",school:"verdant",max:3,v:{a:[2,1]},desc:"Every kill heals you for {a#}.",on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true})}}},
 {id:"roomshield",kind:"abl",name:"The Old God's Umbrella",glyph:"lotus",school:"radiant",max:3,v:{a:[20,12]},desc:"Start every room with a shield of {a#}.",on:{roomStart(e,v,b){const h=NB.hero,q=v.a-Math.min(b.x||0,h.shield);b.x=v.a;if(q>0)C.shield(h,q)}}},
 {id:"lowheal",kind:"abl",name:"Not Dead Yet",glyph:"tear",school:"spirit",max:3,v:{a:[.15,.07]},desc:"Once per room, falling below 30% health heals you for {a%}.",on:{roomStart(e,v,b){b.used=false},damage(e,v,b){const h=NB.hero;if(e.tgt!==h||b.used||h.hp<=0||h.hp>=h.maxHp*.3)return;b.used=true;mend(v.a);fx("ring",h.x,h.z,2,{school:"spirit",dur:.5});sfx("heal")}}},
 {id:"startboon",kind:"abl",name:"A Letter Ahead",glyph:"sutra",school:"radiant",max:2,v:{a:[1,1]},desc:v=>"Start every journey with "+(v.a>1?v.a+" random blessings.":"1 random blessing.")},
 {id:"shock",kind:"abl",name:"Ground Shaker",glyph:"mountain",school:"steel",max:3,v:{a:[38,22]},desc:"Heavy attacks also hit foes around the target for {a#}.",on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&ready(b,.5))blast(b,e.tgt.x,e.tgt.z,3.2,v.a,"steel",{ring:true,knock:4,skip:e.tgt})}}},
 {id:"spark",kind:"abl",name:"Sparks Fly",glyph:"bolt",school:"gale",max:3,v:{a:[30,18]},desc:"Critical hits jump to a second foe for {a#}.",on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.25))return;const p=e.tgt,t=C.nearest("hero",p.x,p.z,7,[p]);if(t){fx("beam",p.x,1.2,p.z,t.x,1.2,t.z,{school:"gale",w:.13,dur:.2});hit(b,t,v.a,"gale")}}}},
 {id:"mirror",kind:"abl",name:"Too Slow",glyph:"spiral",school:"glass",max:3,v:{a:[74,46]},desc:"Dash through an attack to hit all foes nearby for {a#}.",on:{dodge(e,v,b){const h=NB.hero;if(ready(b,.5)){blast(b,h.x,h.z,4.6,v.a,"glass",{ring:true,knock:6});sfx("dodge")}}}},
 {id:"killdash",kind:"abl",name:"No Time to Stop",glyph:"wing",school:"gale",max:1,v:{},desc:"Every kill gives you a dash back.",on:{death(){const h=NB.hero;h.dashN=Math.min(h.mods.dashes,h.dashN+1)}}},
 {id:"breakcast",kind:"abl",name:"Bad Manners",glyph:"palm",school:"hollow",max:1,v:{},desc:"Interrupt a foe to make Q, E and R ready again.",on:{interrupt(e,v,b){if(!foe(e.ent)||!ready(b,2))return;C.after(.05,()=>{for(let s=2;s<5;s++)cut(s,99)});fx("burst",NB.hero.x,1.2,NB.hero.z,{school:"hollow",n:12,speed:5})}}},
 {id:"thorns",kind:"abl",name:"Hedgehog Manners",glyph:"trap",school:"verdant",max:3,v:{a:[35,22]},desc:"When a foe hits you, all foes nearby take {a#}.",on:{damage(e,v,b){const h=NB.hero;if(e.tgt===h&&e.src&&foe(e.src)&&ready(b,.6))blast(b,h.x,h.z,3.6,v.a,"verdant",{ring:true})}}},
 {id:"bossult",kind:"abl",name:"Dressed for the King",glyph:"crown",school:"radiant",max:1,v:{},desc:"Your ultimate is ready when you meet a demon king.",on:{roomStart(e){if(e.node&&e.node.type==="boss")C.charge(100)}}},
 {id:"crane",kind:"abl",name:"A Paper Crane",glyph:"butterfly",school:"hollow",max:3,v:{a:[32,20]},desc:"Every 3 seconds a paper crane hits a foe for {a#}.",tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,12);if(t&&ready(b,3))crane(b,h.x,h.z,NB.ang(h,t)+NB.rand(-.6,.6),v.a,t)}},
 {id:"finish",kind:"abl",name:"No Long Goodbyes",glyph:"brush",school:"hollow",max:3,v:{a:[.08,.04]},desc:"Your hits finish foes below {a%} health, except demon kings.",on:{damage(e,v,b){const t=e.tgt;if(!mine(e)||t.boss||t.hp<=0||t.hp>t.maxHp*v.a||(e.tags&&e.tags.boon===b.id))return;echo(b,t,(t.hp+t.shield)*1.2+5,"hollow");fx("burst",t.x,1.2,t.z,{school:"hollow",n:12,speed:5})}}},
 {id:"weaver",kind:"abl",name:"Mixed Handwriting",glyph:"book",school:"spirit",max:3,v:{a:[.15,.1]},desc:"Fusions deal {a%} more damage. "+FUSE,on:{preDamage(e,v){if(direct(e)&&isFuse(e))e.amount*=1+v.a}}},
 {id:"cards4",kind:"abl",name:"A Longer List",glyph:"beads",school:"glass",max:1,v:{},desc:"Choose from four blessings instead of three."},

 {id:"monk1",kind:"abl",cls:"monk",name:"Mischief Pays",glyph:"monkey",school:"radiant",max:2,v:{a:[1,1]},desc:"Every kill gives you {a} Mischief.",on:{death(e,v){const h=NB.hero;if(h.def.give)h.def.give(h,v.a)}}},
 {id:"warrior1",kind:"abl",cls:"warrior",name:"A Belly Like a Wall",glyph:"pig",school:"steel",max:2,v:{a:[28,16]},desc:v=>skillOf("warrior","wa_belly")+" gives you a shield of "+NB.n(v.a)+".",on:{ability(e,v){if(e.a.id==="wa_belly")C.shield(e.h,v.a)}}},
 {id:"paladin1",kind:"abl",cls:"paladin",name:"The River Takes Hold",glyph:"wave",school:"rime",max:2,v:{a:[1.2,.6]},desc:v=>skillOf("paladin","pa_lowtide")+" also stuns foes for "+num(v.a)+" seconds.",on:{damage(e,v,b){if(abId(e)==="pa_lowtide"&&foe(e.tgt)&&e.tgt.hp>0&&readyOn(b,e.tgt,3))put(e.tgt,"stun",{dur:v.a})}}},
 {id:"priest1",kind:"abl",cls:"priest",name:"Read It Aloud",glyph:"sutra",school:"radiant",max:2,v:{a:[26,14]},desc:v=>skillOf("priest","priest_sutra")+" heals you for "+NB.n(v.a)+" more.",on:{ability(e,v){if(e.a.id==="priest_sutra")C.heal(e.h,e.h,v.a,{ability:e.a})}}},
 {id:"mage1",kind:"abl",cls:"mage",name:"Tea for Everybody",glyph:"bowl",school:"glass",max:2,v:{a:[55,32]},desc:v=>skillOf("mage","mage_cup")+" also hits all foes nearby for "+NB.n(v.a)+".",on:{damage(e,v,b){if(abId(e)==="mage_cup"&&foe(e.tgt)&&ready(b,3))blast(b,e.tgt.x,e.tgt.z,4.8,v.a,"glass",{ring:true})}}},
 {id:"rogue1",kind:"abl",cls:"rogue",name:"Finish the Plate",glyph:"bone",school:"rime",max:2,v:{a:[.25,.15]},desc:"Heavy attacks deal {a%} more to foes below half health.",on:{preDamage(e,v){if(direct(e)&&slotOf(e)===1&&e.tgt.hp<e.tgt.maxHp*.5)e.amount*=1+v.a}}},
 {id:"hunter1",kind:"abl",cls:"hunter",name:"Good Boy",glyph:"hound",school:"verdant",max:1,v:{},desc:()=>"Kills with your light attack make "+skillOf("hunter","hunter_hound")+" ready again.",on:{death(e){if(e.ev&&e.ev.src===NB.hero&&slotOf(e.ev)===0)cutId("hunter_hound",99)}}},
 {id:"warlock1",kind:"abl",cls:"warlock",name:"The Other Prong",glyph:"chain",school:"hollow",max:2,v:{a:[70,36]},desc:v=>skillOf("warlock","warlock_fork")+" also stuns a second foe and deals "+NB.n(v.a)+".",on:{damage(e,v,b){if(abId(e)!=="warlock_fork"||!foe(e.tgt)||!ready(b,2))return;const p=e.tgt,t=C.nearest("hero",p.x,p.z,8,[p]);if(!t||C.sees&&!C.sees(t))return;fx("beam",p.x,1.2,p.z,t.x,1.2,t.z,{school:"hollow",w:.16,dur:.3});hit(b,t,v.a,"hollow");put(t,"stun",{dur:1})}}}
];
const lessonById=id=>LESSONS.find(l=>l.id===id);
const levelOf=id=>{const d=lessonById(id);return d?Math.min(d.max,grow().lessons[id]|0):0};
const lessonV=(d,l)=>{const o={};for(const k in d.v)o[k]=Math.round((d.v[k][0]+d.v[k][1]*(l-1))*1000)/1000;return o};
const lessonText=(d,l)=>{const v=lessonV(d,l);return typeof d.desc==="function"?d.desc(v,l):fill(d.desc,v,null)};
/* what the hero of this journey has learned, in the shape the hooks and recalc() want */
const learned=cls=>LESSONS.filter(d=>levelOf(d.id)&&(!d.cls||d.cls===cls)).map(d=>({id:d.id,def:d,level:levelOf(d.id),v:lessonV(d,levelOf(d.id)),name:d.name}));
const knows=id=>S?S.lessons.find(l=>l.id===id):null;
function lessonChoice(d){
  const l=levelOf(d.id);return{id:d.id,title:d.name,desc:l?nowNext(lessonText(d,l),lessonText(d,l+1)):lessonText(d,1),kind:"lesson",group:d.kind,only:d.cls?heroName(d.cls):"",icon:{glyph:d.glyph,school:d.school},level:l,max:d.max,tag:l?"Level "+l+" \u2192 "+(l+1):"New",rarity:d.cls?3:d.kind==="abl"?2:1,apply:()=>R.lessons.take(d.id)};
}
/* two abilities and a strength for the first five deaths, later at least one ability; the last three rest a while */
function rollLessons(){
  const g=grow(),hero=NB.save.lastClass,can=LESSONS.filter(d=>levelOf(d.id)<d.max&&(!d.cls||d.cls===hero)),out=[];
  const w=d=>(g.last.includes(d.id)?.12:1)*(d.cls?g.deaths>1?2.4:.6:1)*(levelOf(d.id)?1.25:1),add=k=>{const l=can.filter(d=>!out.includes(d)&&(!k||d.kind===k));if(l.length)out.push(wpick(l,w))};
  add("abl");add(g.deaths<=5||NB.chance(.4)?"abl":"str");add("str");while(out.length<3&&out.length<can.length)add();
  return NB.shuffle(out).map(d=>d.id);
}
const FEE=25;                                      /* merit instead, once everything is learned */
R.lessons={
  defs:LESSONS,owed:()=>grow().owed,
  list(){return LESSONS.map(d=>{const l=levelOf(d.id);return{id:d.id,name:d.name,group:d.kind,cls:d.cls||"",only:d.cls?heroName(d.cls):"",icon:{glyph:d.glyph,school:d.school},level:l,max:d.max,desc:lessonText(d,Math.max(1,l)),next:l&&l<d.max?nowNext(lessonText(d,l),lessonText(d,l+1)):""}})},
  /* the three on the table stay the same until one is taken, also when the page was closed */
  offer(){
    const g=grow();if(!g.owed)return null;
    if(!Array.isArray(g.offer)||!g.offer.length||g.offer.some(id=>id!=="merit"&&(!lessonById(id)||levelOf(id)>=lessonById(id).max))){g.offer=rollLessons();if(!g.offer.length)g.offer=["merit"];NB.persist()}
    return{title:"What Did You Learn?",sub:"Choose one. You keep it for ever.",owed:g.owed,choices:g.offer.map(id=>id==="merit"?{id,title:"Nothing Left to Learn",desc:"Gain "+FEE+" merit.",kind:"lesson",group:"str",only:"",icon:{glyph:"star",school:"radiant"},level:0,max:1,tag:"All lessons learned",rarity:3,apply:()=>R.lessons.take(id)}:lessonChoice(lessonById(id)))};
  },
  take(id){
    const g=grow();if(!g.owed||!g.offer||!g.offer.includes(id))return false;
    if(id==="merit")NB.save.shards+=FEE;else{const d=lessonById(id),l=levelOf(id);g.lessons[id]=l+1;news("l."+id,d.name,{glyph:d.glyph,school:d.school},lessonText(d,l+1))}
    g.owed--;g.last=g.offer.slice();g.offer=null;NB.persist();return true;
  },
  /* tests: learn("dashhit",3) or learn({dashhit:3,crit:2}) before a run begins */
  learn(id,l=1){const g=grow(),m=typeof id==="string"?{[id]:l}:id;for(const k in m)if(lessonById(k))g.lessons[k]=Math.min(lessonById(k).max,m[k])}
};
/* what is new since the last journey; read once at the start of the next one */
R.news=()=>{const g=grow(),n=g.news.slice();g.news=[];if(n.length)NB.persist();return n};

/* ---- trial levels: a win opens the next one. Factors per level, on top of each other ---- */
const LEVELS={max:6,hp:1.15,dmg:1.15,speed:1.06,elite:1.4,merit:.25};
const levelInfo=n=>({n,hp:Math.pow(LEVELS.hp,n),dmg:Math.pow(LEVELS.dmg,n),speed:Math.pow(LEVELS.speed,n),elite:Math.pow(LEVELS.elite,n),merit:1+LEVELS.merit*n,name:"Trial level "+n,
  text:n?"Foes: +"+Math.round((Math.pow(LEVELS.hp,n)-1)*100)+"% health and damage, faster, more elites. You: +"+Math.round(LEVELS.merit*n*100)+"% merit.":"The road as it is."});
R.levels={max:LEVELS.max,info:levelInfo,open:()=>Math.min(LEVELS.max,grow().open),get:()=>NB.clamp(grow().level|0,0,R.levels.open()),set(n){grow().level=NB.clamp(n|0,0,R.levels.open());NB.persist();return R.levels.get()}};
/* for the other modules */
R.growth=()=>{const g=grow();return{deaths:g.deaths,lessons:Object.keys(g.lessons).filter(levelOf).map(id=>({id,level:levelOf(id)})),level:S&&!S.ended?S.level:R.levels.get(),open:R.levels.open(),owed:g.owed}};
/* called right after setHard(n), which sets a fresh NB.difficulty for every room (p2h.js, agent fight). The four fields are multiplied
   in place; one that is missing stays missing. Level 0 touches none of them */
function levelUp(){
  const D=NB.difficulty;if(!D)return;const i=levelInfo(S.level||0);D.level=i.n;if(!i.n)return;
  for(const[k,f]of[["foeHp",i.hp],["foeDmg",i.dmg],["foeSpeed",i.speed],["eliteChance",i.elite]])if(typeof D[k]==="number")D[k]*=f;
  if(D.eliteChance>.9)D.eliteChance=.9;
}

/* ---- merit: where it comes from ---- */
const KING=[12,16,20,8,24,40];                     /* by kingdom, more further down the road */
function meritOf(win,turned){
  const l=[],sum=()=>l.reduce((a,x)=>a+x.n,0),add=(id,label,n,count)=>{n=Math.round(n);if(n>0)l.push({id,label,n,count:count||0})};
  add("rooms","Fights won",S.won*2,S.won);add("demons","Demons beaten",Math.ceil(S.kills/6),S.kills);add("elites","Elites beaten",S.elites*2,S.elites);
  add("kings","Demon kings beaten",S.kings.reduce((a,r)=>a+(KING[r]||10),0),S.kings.length);add("deeds","Good deeds",S.shards);add("forms","New combos",S.found,S.foundN);if(win)add("win","All eighty-one trials",25);
  if(S.record)add("record","Further than ever before",5);if(S.level)add("level",levelInfo(S.level).name,sum()*LEVELS.merit*S.level);
  if(sum()<10&&!(turned&&!S.won))add("try","For trying",10-sum());
  return{list:l,sum:sum()};
}
/* a page closed on the road counts as turning back: what was earned so far is kept */
function noteRoad(){if(S&&!S.ended){grow().road={n:meritOf(false,true).sum};NB.persist()}}
{const g=grow();if(g.road&&g.road.n>0){NB.save.shards+=g.road.n;g.cut=g.road.n}g.road=null}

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
const GROWS=[{lotus:4,tofu:2,mushroom:2,ginger:2,honey:1},{pepper:4,ginger:2,honey:2,tofu:2,mushroom:1},{peach:3,honey:2.5,mushroom:2,lotus:1,tofu:1.5,ginger:1.5},
 {ginger:3,tofu:3,mushroom:2,lotus:1,honey:1},{honey:4,mushroom:3,lotus:1.5,ginger:1.5,pepper:1},{pepper:3,ginger:2,peach:2,tofu:1.5,honey:1.5}];
const wild=()=>{const g=GROWS[S?S.region:0]||GROWS[0];return wpick(Object.keys(g),k=>g[k])};
function forage(id,n=1,at){if(!S||!FOOD[id]||n<=0)return;S.pantry[id]=(S.pantry[id]||0)+n;NB.emit("ingredient",{id,name:FOOD[id].name,icon:foodIcon(id),n,at:at||NB.hero,total:S.pantry[id]})}
const forageAll=m=>{for(const k in m)forage(k,m[k])};
function harvest(n,h){
  if(n.type==="boss"){if(!n.last)forageAll({ginseng:1,peach:1});return}
  if(n.type==="elite"){forage(wild(),1,h);forage(NB.chance(.35)?NB.chance(.4)?"ginseng":"peach":wild(),1,h)}else if(NB.chance(.85))forage(wild(),1,h);
}
/* a dish has the shape of a boon while it lasts. heal = share of health, fights = how long, now() = lasting effect */
const DISHES=R.dishes=[
 {id:"lotusbroth",name:"Lotus Root in Clear Broth",glyph:"lotus",school:"rime",needs:{lotus:2,tofu:1},heal:.4,fights:4,rarity:1,v:{a:36},desc:"start every room with a shield of {a#}.",say:"The holes are where the river used to talk through.",on:{roomStart(e,v){C.shield(NB.hero,v.a)}}},
 {id:"stonetofu",name:"Stone Tofu, Five Ways",glyph:"tofu",school:"steel",needs:{tofu:3},heal:.4,fights:4,rarity:1,v:{a:.25},desc:"take {a%} less damage.",say:"All five ways are the same way. It is very dependable tofu.",on:{preDamage(e,v){if(e.tgt===NB.hero)e.amount*=1-v.a}}},
 {id:"gingersoup",name:"Ginger Soup for Wet Monks",glyph:"ginger",school:"verdant",needs:{ginger:2,honey:1},heal:.45,fights:4,rarity:1,v:{a:.15},desc:"move {a%} faster. Slows, stuns and burns end after 1 second.",say:"If you are not sweating, it is only tea.",mods(m,v){m.speed+=v.a},on:{status(e){if(e.tgt===NB.hero&&e.s.def.harmful)e.s.t=Math.min(e.s.t,1)}}},
 {id:"dumplings",name:"Cloud-Ear Dumplings",glyph:"mushroom",school:"hollow",needs:{mushroom:2,ginger:1},heal:.35,fights:4,rarity:1,v:{a:.22},desc:"cooldowns are {a%} shorter.",say:"They listen while you chew. Chew politely.",mods(m,v){m.cdr+=v.a}},
 {id:"noodles",name:"Fire-Pepper Noodles",glyph:"pepper",school:"ember",needs:{pepper:2,tofu:1},heal:.3,fights:4,rarity:1,v:{a:46},desc:"your light finisher (the fourth in a row) burns all foes in front for {a#}.",say:"You will taste it now, and again later, and then the demons will.",on:{damage(e,v,b){if(!direct(e)||!lightEnd(e)||!ready(b,.5))return;const h=NB.hero,a=NB.ang(h,e.tgt),l=5.5*area();for(const t of C.cone("hero",h.x,h.z,a,1.1,l)){hit(b,t,v.a,"ember");put(t,"burn",{stacks:2,power:1.3})}for(let i=1;i<4;i++)fx("burst",h.x+Math.sin(a)*i*1.6,1,h.z+Math.cos(a)*i*1.6,{school:"ember",n:9,speed:4+i,up:1})}}},
 {id:"redboy",name:"Red Boy's Dare",glyph:"pepper",school:"ember",needs:{pepper:3},heal:.1,fights:4,rarity:2,v:{a:.12,b:.3},desc:"gain {a%} critical chance. Critical hits deal {b%} more.",say:"Nobody has finished the bowl. Two have finished the argument.",mods(m,v){m.crit+=v.a;m.critMul+=v.b*2}},
 {id:"smokeeye",name:"Smoke-Eye Tea",glyph:"eye",school:"gale",needs:{pepper:1,ginger:1,mushroom:1},heal:.25,fights:4,rarity:2,v:{a:3},desc:"every {a} seconds, one hit is always critical.",say:"One cup, and you can see through walls. Mostly you see other walls.",on:{preDamage(e,v,b){if(direct(e)&&ready(b,v.a))e.forceCrit=true}}},
 {id:"riceballs",name:"Rice Balls as Big as a Fist",glyph:"fist",school:"steel",needs:{tofu:1,lotus:1,pepper:1},heal:.35,fights:4,rarity:1,v:{a:.22,b:72},desc:"heavy attacks deal {a%} more and hit foes nearby for {b#}.",say:"There is no rice in them. There was a misunderstanding.",mods(m,v){m.slot[1]+=v.a},on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&ready(b,.6))blast(b,e.tgt.x,e.tgt.z,3,v.b,"steel",{ring:true,knock:5})}}},
 {id:"somersault",name:"Somersault Buns",glyph:"cloud",school:"gale",needs:{honey:1,mushroom:1,ginger:1},heal:.35,fights:4,rarity:1,v:{a:40},desc:"gain one more dash. Dashing through foes deals {a#} damage.",say:"Eat sitting down. Really. Hold on to something.",mods(m){m.dashes+=1},on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,len=((h.def.dash&&h.def.dash.dist)||4.6)+.5;C.after(.12,()=>{for(const t of C.line("hero",x,z,e.a,len,2.2))hit(b,t,v.a,"gale",{knock:4});for(let i=0;i<3;i++)fx("burst",x+Math.sin(e.a)*len*i/2.5,.5,z+Math.cos(e.a)*len*i/2.5,{school:"gale",n:7,speed:3})})}}},
 {id:"marshal",name:"The Marshal's Breakfast",glyph:"pig",school:"radiant",needs:{tofu:2,mushroom:1,honey:1},heal:.5,fights:5,rarity:2,v:{a:.16},desc:"deal {a%} more damage.",say:"It serves nine. He would like it noted that he shared.",mods(m,v){m.dmg+=v.a}},
 {id:"congee",name:"Eight-Treasure Congee, Four Short",glyph:"bowl",school:"radiant",needs:{lotus:1,mushroom:1,tofu:1,honey:1},heal:.45,fights:5,rarity:2,v:{a:.6},desc:"your ultimate charges {a%} faster.",say:"The other four treasures are friendship. He counted twice.",on:{damage(e,v){if(mine(e))C.charge(e.dealt/toll(e.tgt)*v.a)}}},
 {id:"peachhalves",name:"Peach Halves in Honey",glyph:"honey",school:"verdant",needs:{peach:1,honey:2},heal:.55,fights:4,rarity:2,v:{a:3.5},desc:"every kill heals you for {a#}.",say:"Three thousand years on the tree, and you ate it in two bites.",on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true})}}},
 {id:"flatpeach",name:"A Whole Flat Peach",glyph:"peach",school:"glass",needs:{peach:2,honey:1},heal:1,fights:0,rarity:2,v:{a:34},desc:"gain {a#} health for the rest of the journey.",say:"Eat it slowly. Somewhere a banquet is one short.",now(v){bonus("maxHp",v.a)}},
 {id:"ginsengsilk",name:"Ginseng Fruit, Caught in Silk",glyph:"ginseng",school:"radiant",needs:{ginseng:1,honey:1},heal:1,fights:5,rarity:3,v:{a:.4},desc:"if you die, get up once with {a%} health.",say:"It looks at you while you eat it. That is how you know it is fresh.",on:{lethal(l,v,b){if(l.prevent||b.used)return;b.used=true;l.prevent=true;const h=NB.hero;h.hp=Math.round(h.maxHp*v.a);standUp(h);banner("Not Today","You get up again.");endDish()}}},
 {id:"sagesoup",name:"Fruit Soup for Difficult Sages",glyph:"pot",school:"spirit",needs:{ginseng:1,lotus:1,peach:1},heal:.8,fights:5,rarity:3,v:{a:8},desc:"every {a} seconds, one hit does nothing to you.",say:"It turns out they were only ever hungry.",on:{preDamage(e,v,b){if(e.tgt!==NB.hero||!e.src||!foe(e.src)||e.kind==="dot"||!ready(b,v.a))return;e.cancel=true;const h=NB.hero;fx("ring",h.x,h.z,1.6,{school:"radiant",dur:.35});fx("burst",h.x,1.2,h.z,{school:"radiant",n:12,speed:5});sfx("block")}}},
 {id:"ironpellets",name:"Iron Pellets, Molten Copper",glyph:"mountain",school:"steel",cls:"monk",needs:{ginger:1},heal:0,fights:0,rarity:2,v:{a:.1},desc:"deal {a%} more damage for the rest of the journey.",say:"The old menu. He put ginger in it this time.",now(v){S.pellets=1;bonus("dmg",v.a)}}
];
const cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
const dishById=id=>DISHES.find(d=>d.id===id);
for(const d of DISHES)if(d.fights)NB.defStatus("dish_"+d.id,{name:d.name,glyph:d.glyph,school:d.school,harmful:false,dur:9999,maxStacks:9,dish:true,desc:cap(fill(d.desc,d.v,null))});
const canCook=d=>Object.keys(d.needs).every(k=>(S.pantry[k]||0)>=d.needs[k]);
const missing=d=>{const m={};for(const k in d.needs){const q=d.needs[k]-(S.pantry[k]||0);if(q>0)m[k]=q}return m};
const missN=d=>{const m=missing(d);let n=0;for(const k in m)n+=m[k];return n};
const dishFights=d=>d.fights||0;
const dishText=d=>{const e=fill(d.desc,d.v,null),n=dishFights(d);return(d.heal?(d.heal>=1?"Heal to full health.\n":"Heal "+Math.round(d.heal*100)+"% of your health.\n"):"")+(n?"For "+n+" fights: "+e:cap(e))};
function dishBuff(){const h=NB.hero,q=S.dish;if(!h||!q)return;let s=C.has(h,"dish_"+q.id);if(!s)s=C.status(h,"dish_"+q.id);if(s){s.stacks=q.left;s.t=s.dur=9999}}
function endDish(){const q=S.dish;if(!q)return;S.dish=null;if(NB.hero)C.cleanse(NB.hero,"dish_"+q.id);C.after(0,()=>{if(S&&!S.ended)R.recalc()})}
function dishDown(){const q=S.dish;if(!q)return;q.left--;if(q.left<=0){endDish();NB.emit("dish",{id:q.id,name:q.name,left:0});return}dishBuff();NB.emit("dish",{id:q.id,name:q.name,left:q.left})}
function serve(d){
  for(const k in d.needs)S.pantry[k]-=d.needs[k];if(S.dish)endDish();S.cooked++;const k="cooked",m=mem();m[k]=m[k]||{};m[k][d.id]=1;
  if(d.now)d.now(d.v);if(d.fights){S.dish={id:d.id,def:d,v:d.v,name:d.name,icon:{glyph:d.glyph,school:d.school},left:dishFights(d),desc:cap(fill(d.desc,d.v,null))}}
  R.recalc();if(d.heal)mend(d.heal);dishBuff();sfx("eat");NB.emit("dish",{id:d.id,name:d.name,left:S.dish?S.dish.left:0});
}
const pantryList=()=>Object.keys(FOOD).map(id=>({id,name:FOOD[id].name,icon:foodIcon(id),count:S.pantry[id]||0}));
function dishChoice(d){const can=canCook(d),m=missing(d);return{title:d.name,desc:dishText(d),rarity:d.rarity,icon:{glyph:d.glyph,school:d.school},kind:"dish",tag:can?foodText(d.needs):"Still needs "+foodText(m),flavour:d.say,id:d.id,needs:d.needs,can,missing:m,apply(){if(!canCook(d))return false;serve(d);return true}}}
/* one free bowl, everything you can cook, then the nearest misses so that a player learns the recipes */
function kitchenReward(){
  const open=DISHES.filter(d=>(!d.cls||d.cls===S.classId)&&!(d.id==="ironpellets"&&S.pellets)),can=open.filter(canCook).sort((a,b)=>b.rarity-a.rarity),not=open.filter(d=>!canCook(d)).sort((a,b)=>missN(a)-missN(b)||b.rarity-a.rarity);
  const soup={title:"The Old God's Plain Soup",desc:"Heal 35% of your health.",rarity:0,icon:{glyph:"pot",school:"verdant"},kind:"dish",tag:"Free",flavour:"It is always the same soup. That is what is good about it.",id:"plainsoup",needs:{},can:true,missing:{},apply(){mend(.35);S.cooked++;sfx("eat");return true}};
  return{kitchen:true,title:"The Camp Kitchen",sub:recall("cook",COOK),school:"ember",pantry:pantryList(),dish:S.dish,choices:[soup].concat(can.slice(0,6).concat(not).slice(0,7).map(dishChoice))};
}
/* a basket that completes, or nearly completes, a dish; the text says which */
function basket(o={}){
  const d=o.dish||NB.pick(DISHES.filter(d=>!d.cls&&!d.needs.ginseng&&d.id!==o.not)),m=Object.assign({},d.needs);if(o.plus)for(const k in o.plus)m[k]=(m[k]||0)+o.plus[k];
  return{give:m,dish:d,text:cap(foodText(m))+".\nEnough to cook "+d.name+"."};
}
const hint=id=>{const l=DISHES.filter(d=>d.needs[id]&&!d.cls),d=recall("hint."+id,l);return"The old god puts it in "+d.name+"."};
const basketPicks=e=>{const l=NB.shuffle(DISHES.filter(d=>!d.cls&&!d.needs.ginseng)).slice(0,3);return l.map((d,i)=>{const b=basket({dish:d,plus:e?{[["peach","ginseng","honey"][i]]:1}:null});return plain(["Basket From the Bank","Basket From the Roadside","Basket Somebody Dropped"][i],b.text,Object.keys(d.needs)[0],FOOD[Object.keys(d.needs)[0]].school,"food",()=>forageAll(b.give),e?2:1,"Ingredients")})};
/* ---- how hard: one straight line from the first room to the last. pos counts the rooms, 0 to 35. Every value is start + step * pos:
   hp and dmg for common foes, king and kingDmg for demon kings, crowd (size of a wave), elite (chance of a captain in a normal fight).
   The hero grows by the same kind of line (GROW): one step for every room behind him. Read by the foes and the core; trial levels multiply the fields of NB.difficulty after this ---- */
const HARD=R.hard={hp:[19,2.5],king:[13,2.35],dmg:[2.9,.39],kingDmg:[1.45,.245],crowd:[1,.008],elite:[.12,.011]};
const GROW=R.grow={dmg:.05,hp:.035},STEPS=ROAD.length*(ROOMS+2)-1;
const posOf=n=>n?legOf(n.region!==undefined?n.region:3)*(ROOMS+2)+(n.type==="boss"?ROOMS+1:Math.min(ROOMS+1,n.index||0)):0;R.pos=posOf;
const setHard=n=>{const p=posOf(n),b=n.type==="boss",v=k=>HARD[k][0]+HARD[k][1]*p;NB.difficulty={x:p/STEPS,foeHp:v(b?"king":"hp"),foeDmg:v(b?"kingDmg":"dmg"),foeSpeed:1,eliteChance:v("elite"),crowd:v("crowd")}};
/* the four who fight from afar hit fewer foes at once and have hardly a skill that heals, the close fighters heal themselves all the time.
   So their ultimate fills faster (it is ready about as often), every foe they bring down gives a little health back while it falls
   (share of the hero's health for a whole common foe, captain, demon king), and so does a cleared room. who: more for the ones who are caught most often */
/* who stands next to the foe takes 15% less. Asked at every blow, since one hero changes his shape */
R.closeAid=.85;NB.on("preDamage",e=>{const h=NB.hero;if(h&&e.tgt===h&&h.def.melee)e.amount*=R.closeAid});
const FARAID=R.farAid={charge:.5,rest:.06,leech:[.012,.03,.4],who:{mage:1.3,priest:1.25,warlock:1.1,hunter:1.15}},afar=h=>!!(h&&h.abs&&h.abs[0]&&h.abs[0].range>5);let sip=0;
NB.on("damage",e=>{const h=NB.hero,t=e.tgt;if(!h||!h.alive||e.src!==h||t.team!=="foe"||!(e.dealt>0)||!afar(h))return;C.charge(e.dealt/toll(t)*FARAID.charge);
  if(t.add||!t.maxHp)return;sip+=h.maxHp*FARAID.leech[t.boss?2:t.elite?1:0]*Math.min(1,e.dealt/t.maxHp)*(FARAID.who[h.cls]||1);if(sip>=3){C.heal(h,h,Math.floor(sip),{quiet:true});sip-=Math.floor(sip)}});
NB.on("roomClear",e=>{const h=NB.hero;sip=0;if(h&&h.alive&&afar(h)&&e&&e.node&&/fight|elite/.test(e.node.type))C.heal(h,h,Math.round(h.maxHp*FARAID.rest*(FARAID.who[h.cls]||1)),{quiet:true})});

/* ---- treasures (internal: gear). STAT[key] = [words, how it is shown]: 0 plain, 1 per cent, 2 health like, 3 points of the gourd ---- */
const STAT={dmg:["damage",1],crit:["critical chance",1],critMul:["critical damage",1],haste:["attack speed",1],basic:["light attack damage",1],heavy:["heavy attack damage",1],skill:["Q, E and R damage",1],
 maxHp:["health",2],armor:["armour",0],ward:["shield in every room",2],speed:["speed",1],heal:["healing",1],cdr:["shorter cooldowns",1],gain:["resource gained",1],toll:["ultimate charge in every room",3],luck:["more rare rewards",1],leech:["of damage as healing",1],gold:["silver found",1]};
const amtOf=(k,x)=>{const t=STAT[k][1];return t===1?(x*100<9.95?num(x*100):Math.round(x*100))+"%":t===2?NB.n(x):t===3?num(x)+"%":num(x)};
const statText=(k,v)=>"+"+amtOf(k,v)+" "+STAT[k][0];
const SLOT={
 weapon:{main:["dmg",.07],extra:{crit:.03,critMul:.12,haste:.05,basic:.16,heavy:.09,skill:.1,leech:.006}},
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
  {id:"lastword",name:"The Last Word",glyph:"nova",school:"steel",v:{a:[.8,.35]},desc:"Your light finisher hits again for {a%} of its damage.\n"+LFIN,say:"It has never lost an argument. It has lost several friends.",on:{damage(e,v,b){if(!direct(e)||!lightEnd(e))return;const t=e.tgt,am=e.dealt*v.a;C.after(.12,()=>echo(b,t,am,e.school))}}},
  {id:"fromabove",name:"Hello From Above",glyph:"cloud",school:"gale",v:{a:[.18,.1]},desc:"Deal {a%} more to foes above 80% health.",say:"It is polite to announce yourself. It does not say when.",on:{preDamage(e,v){if(mine(e)&&e.tgt.hp>e.tgt.maxHp*.8)e.amount*=1+v.a}}},
  {id:"thunderloan",name:"Thunder on Loan",glyph:"bolt",school:"gale",v:{a:[50,34]},desc:"Critical hits jump to another foe for {a#}.",say:"Due back at the Ministry last spring.",on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.3))return;const t=C.nearest("hero",e.tgt.x,e.tgt.z,6,[e.tgt]);if(t){fx("beam",e.tgt.x,1.2,e.tgt.z,t.x,1.2,t.z,{school:"gale",w:.12,dur:.2});hit(b,t,v.a,"gale")}}}},
  {id:"courtesy",name:"A Bandit's Courtesy",glyph:"coin",school:"radiant",v:{a:[1,1],b:[3,2]},desc:"Heavy attack kills drop {a} silver and give {b}% ultimate charge.",say:"He always said thank you. That is how they caught him.",on:{death(e,v){if(e.ev&&e.ev.src===NB.hero&&slotOf(e.ev)===1){gold(v.a,e.ent);C.charge(v.b)}}}},
  {id:"shortsermon",name:"The Short Sermon",glyph:"sutra",school:"spirit",v:{a:[3,2]},desc:"Kills with Q, E or R heal you for {a#}.",say:"Be good. That is the whole of it. The rest is emphasis.",on:{death(e,v){if(e.ev&&e.ev.src===NB.hero&&isSkill(slotOf(e.ev)))C.heal(NB.hero,NB.hero,v.a)}}},
  {id:"answersname",name:"It Knows Your Name",glyph:"gourd",school:"hollow",v:{a:[.35,.15]},desc:"Critical hits hit again a second later for {a%} of the damage.",say:"It called out. He answered. That was the mistake.",on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.3))return;const t=e.tgt,am=e.dealt*v.a;C.after(1,()=>{echo(b,t,am,"hollow");if(t.alive)fx("burst",t.x,1.2,t.z,{school:"hollow",n:14,speed:5})})}}}],
 coat:[
  {id:"notyet",name:"The Not Yet Robe",glyph:"rope",school:"spirit",v:{a:[45,30]},desc:"Once per room, falling below 30% health gives a shield of {a#}.",say:"Death read the label and went to ask a colleague.",on:{roomStart(e,v,b){b.used=false},damage(e,v,b){const h=NB.hero;if(e.tgt===h&&!b.used&&h.hp>0&&h.hp<h.maxHp*.3){b.used=true;C.shield(h,v.a,h.maxHp);fx("ring",h.x,h.z,2,{school:"spirit",dur:.5})}}}},
  {id:"warmlining",name:"Lined With Furnace Ash",glyph:"flame",school:"ember",v:{a:[23,16]},desc:"Foes close to you take {a#} damage a second.",say:"Laojun would like to know who swept his floor.",tick(dt,v,b){if(ready(b,1)){const h=NB.hero;for(const t of C.circle("hero",h.x,h.z,2.6))hit(b,t,v.a,"ember")}}},
  {id:"emptyskin",name:"The Coat It Left Behind",glyph:"cloak",school:"hollow",v:{a:[8,5]},desc:"Every dash gives you a shield of {a#}.",say:"A cicada wore it first. Then a monk. Ten times.",on:{dash(e,v,b){if(ready(b,2))C.shield(e.h,v.a)}}},
  {id:"nursery",name:"The Pond Nurse's Apron",glyph:"lotus",school:"verdant",v:{a:[2,1.5]},desc:"After 5 seconds without being hit, heal {a#} a second.",say:"She counts the fish every evening. She is still one short.",on:{damage(e,v,b){if(e.tgt===NB.hero)b.hurt=NB.time}},tick(dt,v,b){if(NB.time-(b.hurt||0)>5&&ready(b,1))C.heal(NB.hero,NB.hero,v.a,{quiet:true})}},
  {id:"hedgehog",name:"The Friendly Hedgehog",glyph:"trap",school:"steel",v:{a:[35,25]},desc:"Foes that hit you take {a#} damage.",say:"He meant it as a hug.",on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,.4))hit(b,e.src,v.a,"steel")}}}],
 charm:[
  {id:"rudeword",name:"A Rude Word in Sanskrit",glyph:"rune",school:"hollow",v:{a:[78,50],b:[1.5,1]},desc:"Interrupts deal {a#} and take {b} seconds off Q, E and R.",say:"The scholars translate it as an expression of surprise.",on:{interrupt(e,v,b){if(!foe(e.ent))return;hit(b,e.ent,v.a,"hollow");for(let s=2;s<5;s++)cut(s,v.b)}}},
  {id:"earlybird",name:"The Hour of the Rooster",glyph:"hourglass",school:"glass",v:{a:[.2,.12]},desc:"Deal {a%} more damage for the first 10 seconds of every room.",say:"One crow from the right bird and a centipede falls down dead. It has happened.",on:{roomStart(e,v,b){b.from=NB.time},preDamage(e,v,b){if(mine(e)&&NB.time-(b.from||0)<10)e.amount*=1+v.a}}},
  {id:"borrowedlotus",name:"A Lotus, Briefly",glyph:"lotus",school:"radiant",v:{a:[26,18]},desc:"Your ultimate heals you for {a#} and gives an equal shield.",say:"Return it before she counts them.",on:{ability(e,v){if(e.a.ult){C.shield(e.h,v.a);C.heal(e.h,e.h,v.a)}}}},
  {id:"papercrane",name:"A Crane Folded From a Bill",glyph:"wing",school:"hollow",v:{a:[35,23]},desc:"Q, E and R send out a crane that hits for {a#}.",say:"Unpaid, but beautifully made.",on:{ability(e,v,b){if(isSkill(e.a.slot)&&ready(b,.4))crane(b,e.h.x,e.h.z,NB.rand(NB.TAU),v.a)}}},
  {id:"spareear",name:"One of Six Ears",glyph:"monkey",school:"spirit",v:{a:[.08,.06]},desc:"Kills have {a%} chance to make Q, E and R ready again.",say:"It hears things a moment before they happen. It mostly hears complaints.",on:{death(e,v){if(NB.chance(v.a))for(let s=2;s<5;s++)cut(s,99)}}}]
};
function makeGear(slot,o={}){
  const def=SLOT[slot],q=o.rarity!==undefined?o.rarity:rollRarity(o),rg=along(),k=(1+.32*q)*(1+.28*rg),st={};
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
/* text against what is worn: "+7% -> +9% damage", what would be lost comes last */
function compare(it){
  const w=S.gear[it.slot];if(!w)return{worn:null,desc:it.desc,diff:[]};
  const lines=[],lost=[],diff=[];
  for(const k in it.stats){const o=w.stats[k]||0,x=it.stats[k]-o,same=Math.abs(x)<(STAT[k][1]===1?.002:.5);if(!same)diff.push({stat:STAT[k][0],up:x>0,by:amtOf(k,Math.abs(x))});lines.push(o&&!same&&amtOf(k,o)!==amtOf(k,it.stats[k])?"+"+amtOf(k,o)+" \u2192 "+statText(k,it.stats[k]):statText(k,it.stats[k]))}
  for(const k in w.stats)if(!(k in it.stats)){lost.push(amtOf(k,w.stats[k])+" "+STAT[k][0]);diff.push({stat:STAT[k][0],up:false,by:amtOf(k,w.stats[k])})}
  if(w.special)lost.push(w.special.name);
  if(it.special)lines.push(it.special.desc);if(lost.length)lines.push("You lose: "+lost.join(", ")+".");
  return{worn:w,desc:lines.join("\n"),diff};
}
function gearChoice(it){const c=compare(it);return{title:it.name,desc:c.desc,rarity:it.rarity,icon:it.icon,kind:"gear",tag:{weapon:"Weapon",coat:"Robe",charm:"Charm"}[it.slot]+(c.worn?", instead of "+c.worn.name:""),flavour:c.desc.length<120?it.flavour:"",item:it,compare:c,apply(){S.gear[it.slot]=it;R.recalc();sfx("gearUp")}}}

/* ---- rarity, boon offers ---- */
function rollRarity(o={}){
  const rg=along(),l=(o.luck||0)+((NB.hero&&NB.hero.mods.luck)||0),r=Math.random();
  const p3=.015+.02*rg+.05*l,p2=p3+.08+.05*rg+.14*l,p1=p2+.32+.04*rg+.22*l;
  return NB.clamp(r<p3?3:r<p2?2:r<p1?1:0,o.min||0,3);
}
const owned=id=>S.boons.find(b=>b.id===id);
const open=d=>!owned(d.id)&&(!d.cls||d.cls===S.classId)&&(!d.near||!!(NB.classes[S.classId]||{}).melee)&&(!d.needs||d.needs.every(g=>g.some(owned)||(g.nat&&(NATURAL[S.classId]||[]).includes(g.nat))));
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
const mend=p=>{const h=NB.hero;C.heal(null,h,h.maxHp*p)};
const hurt=p=>{const h=NB.hero;h.hp=Math.max(1,Math.round(h.hp-h.maxHp*p));NB.render.hurt&&NB.render.hurt(.6)};
const plain=(title,desc,glyph,school,kind,apply,rarity=1,tag="")=>({title,desc,rarity,icon:{glyph,school},kind,tag,apply});
const goldFor=()=>Math.round((38+14*along())*NB.rand(.9,1.15));
const goldPick=n=>plain("The Whole Bowl","Gain "+n+" silver.","coin","radiant","gold",()=>{S.gold+=n;NB.emit("gold",{n,total:S.gold,at:NB.hero});sfx("coin")});
const healPick=()=>plain("Soup by the Road","Heal 35% of your health.","bowl","verdant","heal",()=>mend(.35),0);
const KIND={
 gear:{label:"Gear",icon:{glyph:"bag",school:"steel"},make:e=>({title:"Left by the Road",sub:"Somebody put these down to rest their arms, and never came back. Take one.",school:"steel",choices:NB.shuffle(["weapon","coat","charm"]).map(s=>gearChoice(makeGear(s,e?{luck:.5,min:1}:{})))})},
 gold:{label:"Silver",icon:{glyph:"coin",school:"radiant"},make:()=>{const n=goldFor();return{title:"The Offering Bowl",sub:"The shrine is empty and the bowl is full. The statue is looking the other way.",school:"radiant",choices:[goldPick(n),plain("Half, and a Bow","Gain "+Math.round(n/2)+" silver and heal 20% of your health.","hand","verdant","gold",()=>{gold(n/2/(S.goldMul||1));mend(.2)}),plain("Leave It Fuller","Gain 16 merit.","lotus","steel","shards",()=>{S.shards+=16})]}}},
 heart:{label:"Health",icon:{glyph:"heart",school:"verdant"},make:e=>({title:"A Warm Stone",sub:"It has been part of a mountain for a long time. It would like to try being part of you.",school:"verdant",choices:[plain("Keep It by Your Heart","Gain "+NB.n(e?34:24)+" health.","heart","verdant","maxhp",()=>{bonus("maxHp",e?34:24)}),plain("Sew It in the Lining","Gain "+(e?17:12)+" armour.","shield","steel","armor",()=>{bonus("armor",e?17:12)}),healPick()]})},
 temper:{label:"Upgrade",icon:{glyph:"anvil",school:"ember"},make:()=>({title:"A Cooling Furnace",sub:"Laojun is out, and the coals are still red. Something you already own could go back in.",school:"ember",choices:ups(3)})},
 oath:{label:"Hero blessing",icon:{glyph:"mountain",school:"spirit"},make:e=>{const l=LIST.filter(d=>d.patron==="oath"&&open(d)).map(d=>boonChoice(d,Math.max(1,rollRarity({luck:e?.6:.2}))));return{title:PATRONS.oath.name,sub:sayOf("oath"),school:"spirit",choices:l.concat(ups(3-l.length,b=>b.patron==="oath")).concat(ups(1,b=>b.patron!=="oath")).slice(0,3)}}},
 larder:{label:"Ingredients",icon:{glyph:"mushroom",school:"verdant"},make:e=>({title:"A Full Basket",sub:"Good things to eat, and nobody near them. Carry one home to the old god's pot.",school:"verdant",choices:basketPicks(e)})},
 heal:{label:"Soup",icon:{glyph:"bowl",school:"verdant"},make:()=>({title:"Soup by the Road",sub:"Nobody is guarding it. It is only soup.",school:"verdant",choices:[healPick(),plain("Take the Bowl","Gain "+NB.n(12)+" health.","shield","steel","maxhp",()=>{bonus("maxHp",12)},0)]})}
};
const sayOf=p=>recall("say."+p,PATRONS[p].say);
function boonReward(p,e){const P=PATRONS[p],first=!S.gifted,o={luck:e?.45:0,min:Math.max(e?1:0,first?vig("firstgift"):0)};S.gifted=true;return{title:P.name,sub:sayOf(p),patronTitle:P.title,school:P.school,patron:p,choices:offer(p,knows("cards4")?4:3,o)}}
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
  const b=[["What the River Gave Back","He had been sitting on it. You may take one."],["Under the Last Fire","Three things in the ash, and none of them burned."],["What Was in the Sack","There was a great deal of heaven in there, and these."],
   ["Under the King's Chair","He has been sitting on these for three years. You may take one."],["Behind the Last Thread","Three things wrapped in silk. None of them are moving."],["On the Last Table","They had not started on these yet."]][S.region];
  const l=offer(null,2,{luck:.8,min:2,fresh:true});l.push(gearChoice(makeGear(NB.pick(["weapon","coat","charm"]),{rarity:NB.chance(.35)?3:2})));
  return{title:b[0],sub:b[1],school:"radiant",choices:l};
}

/* ---- the Old White Turtle, who sells ---- */
function shopStock(){
  const k=(1-.08*vig("haggle"))*(1+.12*along()),price=n=>Math.round(n*k/5)*5,items=[];
  const add=(c,cost)=>{const a=c.apply;c.cost=price(cost);c.sold=false;c.can=()=>!c.sold&&S.gold>=c.cost;c.buy=()=>{if(!c.can())return false;S.gold-=c.cost;c.sold=true;a();R.recalc();sfx("shop");return true};c.apply=c.buy;items.push(c)};
  for(const c of offer(null,2,{luck:.15,fresh:true}))add(c,70+30*c.rarity);
  const g=gearChoice(makeGear(NB.pick(["weapon","coat","charm"]),{luck:.3}));add(g,45+28*g.rarity);
  const near=DISHES.filter(d=>!d.cls&&!d.needs.ginseng&&!canCook(d)).sort((a,b)=>missN(a)-missN(b)).slice(0,4),d=near.length?NB.pick(near):null;
  if(d){const m=missing(d);add(plain("What Your Pot Is Missing",cap(foodText(m))+".\nThen you can cook "+d.name+".",Object.keys(m)[0],FOOD[Object.keys(m)[0]].school,"food",()=>forageAll(m),1,"Ingredients"),12+13*missN(d))}
  add(plain("River-Weed Soup","Heal 40% of your health.","bowl","verdant","heal",()=>mend(.4),0,"Food"),35);
  const u=ups(1)[0];if(u)add(u,75);else add(plain("Dry Socks","Gain "+NB.n(20)+" health.","foot","gale","maxhp",()=>{bonus("maxHp",20)},1,"Clothing"),60);
  return{shop:true,title:"The Old White Turtle",sub:"Spend your silver",school:"rime",choices:items,get gold(){return S.gold}};
}

/* ---- recalc: everything that shapes the hero's numbers ---- */
R.recalc=()=>{
  const h=NB.hero;if(!h||!S)return;if(C.CHAIN)C.CHAIN.time=CHAIN0;const m=C.baseMods(),t={maxHp:0,ward:0,toll:0,gold:0};
  const add=(k,v)=>{if(k in t)t[k]+=v;else if(k==="basic")m.slot[0]+=v;else if(k==="heavy")m.slot[1]+=v;else if(k==="skill"){m.slot[2]+=v;m.slot[3]+=v;m.slot[4]+=v}else if(typeof m[k]==="number")m[k]+=v};
  if(h.def&&typeof h.def.mods==="function"){try{h.def.mods(m,h)}catch(x){NB.fail(x,"class mods")}}
  add("dmg",.04*vig("hands"));add("maxHp",12*vig("blanket"));add("armor",6*vig("buttons"));add("luck",.1*vig("thread"));add("speed",.03*vig("soles"));add("toll",5*vig("ear"));add("dashes",vig("wick"));
  add("dmg",GROW.dmg*S.step);add("maxHp",Math.round(h.def.hp*GROW.hp*S.step));
  for(const k in S.bonus)add(k,S.bonus[k]);
  for(const b of S.boons){b.def.mods&&b.def.mods(m,b.v);if(b.def.maxHp)t.maxHp+=b.def.maxHp(b.v)}
  for(const s in S.gear){const g=S.gear[s];if(g)for(const k in g.stats)add(k,g.stats[k])}
  if(S.dish&&S.dish.def.mods)S.dish.def.mods(m,S.dish.v);
  for(const l of S.lessons){if(l.def.mods)l.def.mods(m,l.v);if(l.def.maxHp)t.maxHp+=l.def.maxHp(l.v)}
  m.crit=Math.min(.75,m.crit);m.cdr=Math.min(.5,m.cdr);m.haste=Math.min(1.9,m.haste);m.speed=Math.min(1.6,m.speed);m.leech=Math.min(.06,m.leech);
  S.goldMul=1+t.gold;S.ward=t.ward;S.tollStart=t.toll;h.mods=m;
  const old=h.maxHp;h.maxHp=Math.max(40,Math.round(h.def.hp+t.maxHp));if(h.maxHp>old)h.hp+=h.maxHp-old;h.hp=Math.min(h.hp,h.maxHp);
  h.dashN=Math.min(h.dashN,m.dashes);buildHooks();
};

/* ---- run structure ---- */
const BOSS=["The King of Miraculous Answers","The Bull Demon King","Yellow Brows","The Green Lion","The Hundred-Eyed Lord","The Three Kings"],
 PLACE=["The Heaven-Reaching River","The Flaming Mountains","Little Western Heaven","The Black Rooster Kingdom","The Silken Web Cave","Lion Camel Ridge"],
 SUB=["Eight hundred li of dark water","Eight hundred li of fire","A paradise with the paint still wet","A king in the well, a lion on the throne","Seven sisters, and tea you should not drink","A whole city, eaten by three kings"],
 KINGPIC=[["fish","rime"],["bull","ember"],["sack","radiant"],["crown","gale"],["eye","verdant"],["wing","radiant"]];
R.places=PLACE;R.bosses=BOSS;R.subs=SUB;
const node=(type,o)=>Object.assign({type,region:S.region,leg:legOf(S.region),index:S.index,depth:S.depth,seed:NB.irand(1,2e9)},o);
const kitchen=()=>node("rest",{label:"Camp Kitchen",sub:pantryN()?"Cook a dish and heal":"Free soup",icon:{glyph:"pot",school:"ember"},reward:"rest"});
const shop=()=>node("shop",{label:"The Turtle's Shop",sub:"Spend your silver",icon:{glyph:"turtle",school:"rime"},reward:"shop"});
const pantryN=()=>{let n=0;for(const k in S.pantry)n+=S.pantry[k];return n};
/* what a patron is good for, on the sign over the door */
const GIVES={guanyin:"shields",aoguang:"slows",laojun:"fire",queen:"poison",nezha:"attacks",longevity:"crits"},DOOR={longevity:"Star of Longevity",queen:"Queen Mother",laojun:"Laojun"};
function fightNode(type,reward){
  const[k,p]=reward.split(":"),P=PATRONS[p],K=KIND[k],sub=type==="elite"?"Elite fight, better reward":"Fight",E=type==="elite"?"Elite: ":"";
  return P?node(type,{reward,label:E+(DOOR[p]||P.name)+(GIVES[p]?", "+GIVES[p]:""),sub,icon:{glyph:P.glyph,school:P.school}}):node(type,{reward,label:E+K.label,sub,icon:K.icon});
}
R.firstNode=()=>{S.index=0;return fightNode("fight","boon:"+pickPatron([]))};
/* patrons who already favour you come back a little more often */
const pickPatron=not=>wpick(GIVERS.filter(p=>!not.includes(p)),p=>1+Math.min(1.2,.45*S.boons.filter(b=>b.patron===p).length));
R.nextDoors=()=>{
  if(!S)return[];
  const at=NB.game&&NB.game.node;
  if(at&&at.type==="boss"){if(at.last)return[];S.region=ROAD[Math.min(LASTLEG,legOf(at.region)+1)];S.index=0;const n=fightNode("fight","boon:"+pickPatron([]));n.sub=PLACE[S.region];return[n]}
  S.index++;const i=S.index;
  if(i===ROOMS)return[kitchen(),shop()];
  if(i>ROOMS)return[node("boss",{label:BOSS[S.region],sub:PLACE[S.region],icon:{glyph:KINGPIC[S.region][0],school:KINGPIC[S.region][1]},last:legOf(S.region)===LASTLEG,reward:"boss"})];
  const n=i===1||NB.chance(.45)?2:3,out=[],ps=[],used={};
  const roll=()=>{
    const can=[["boon",5.4],["gear",used.gear?0:2],["gold",used.gold?0:.9],["heart",used.heart?0:1],["larder",used.larder?0:.9],["temper",used.temper||S.boons.filter(b=>!maxed(b)).length<2?0:1.5],["oath",used.oath||S.oathIn===S.region||S.depth<3||!LIST.some(d=>d.patron==="oath"&&open(d))?0:1.3]];
    const k=out.length===0&&NB.chance(.6)?"boon":wpick(can,x=>x[1])[0];if(k==="boon"){const p=pickPatron(ps);ps.push(p);return"boon:"+p}used[k]=1;return k;
  };
  for(let j=0;j<n;j++)out.push(fightNode("fight",roll()));
  if(!ps.length)out[0]=fightNode("fight","boon:"+pickPatron(ps));
  /* one hard door from the third room on; a story behind one door, twice a region at most */
  if(i>=2&&(i===3||NB.chance(.35+.1*along()))){const d=NB.pick(out);d.type="elite";d.sub="Elite fight, better reward";d.label="Elite: "+d.label}
  if(i>=1&&S.events<2&&(i===2&&!S.events||NB.chance(.3))){const ev=pickEvent(),q=out.findIndex(d=>d.type!=="elite");if(ev&&q>=0){S.events++;out[q]=node("event",{event:ev.id,label:ev.title,sub:"A story, no fight",icon:ev.icon,reward:"event"})}}
  else if(i>=3&&!S.cookIn&&pantryN()>=5&&NB.chance(.4)){S.cookIn=1;const q=out.findIndex(d=>d.type!=="elite");if(q>=0)out[q]=kitchen()}
  else if(i>=3&&!S.shopIn&&S.gold>=90&&NB.chance(.35)){S.shopIn=1;if(out[out.length-1].type!=="elite")out[out.length-1]=shop()}
  return NB.shuffle(out);
};
NB.on("roomStart",e=>{if(!S||S.ended||!e.node)return;const n=e.node;if(n.leg===undefined&&n.region!==undefined)n.leg=legOf(n.region);setHard(n);levelUp();if(n.region!==undefined&&n.region!==S.region)S.region=n.region;if(n.region!==S.evR){S.evR=n.region;S.events=0;S.shopIn=0;S.cookIn=0}if(n.reward==="oath")S.oathIn=n.region;
  const h=NB.hero;if(!h)return;if(S.ward)C.shield(h,S.ward);if(S.tollStart)C.charge(S.tollStart);if(!S.begun){S.begun=true;for(let i=0;i<2*vig("purse");i++)forage(wild(),1,h);const q=knows("startboon");for(let i=0;q&&i<q.v.a;i++){const l=LIST.filter(d=>GIVERS.includes(d.patron)&&d.min<2&&open(d));if(l.length){const b=addBoon(NB.pick(l).id,0);S.gifts.push({id:"b."+b.id,name:b.name,icon:b.icon,text:b.desc})}}}dishBuff()});

R.begin=id=>{
  S=R.state={classId:id,region:ROAD[0],index:0,depth:0,step:0,rooms:0,gold:30*vig("purse"),boons:[],gear:{weapon:null,coat:null,charm:null},pantry:{},dish:null,cooked:0,time:0,kills:0,shards:0,found:0,foundN:0,dealt:0,won:0,elites:0,kings:[],lessons:learned(id),gifts:[],gifted:false,level:R.levels.get(),record:false,
    bonus:{},events:0,evR:ROAD[0],shopIn:0,cookIn:0,seenEvents:[],lives:vig("breath")>=3?2:vig("breath")?1:0,lifeHp:vig("breath")>1?.55:.35,goldMul:1,frac:0,hurtBy:null,ended:false,hooks:null};
  beat0=0;beatEnd=-9;NB.difficulty={foeDmg:1,foeHp:1};buildHooks();listen();
};
const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
const inPlace=i=>PLACE[i].replace("The ","the ");
/* how: "turned" when the player gave up from the pause menu (merit, no lesson). Everything is saved at once, before any screen opens */
R.end=(win,how)=>{
  if(!S)return{win:!!win,classId:NB.save.lastClass,title:"",lines:[],time:0,kills:0,depth:0,shards:0,sources:[],boons:[],gear:{}};
  if(S.summary)return S.summary;
  const turned=!win&&how==="turned",g=grow(),st=NB.save.stats,by=st.byClass[S.classId]=st.byClass[S.classId]||{runs:0,wins:0,best:0};
  S.ended=true;S.record=!turned&&st.runs>0&&S.depth>st.bestDepth;const m=meritOf(!!win,turned),before=NB.save.shards;let opened=0;
  st.runs++;by.runs++;st.kills+=S.kills;if(win){st.wins++;by.wins++;if(S.level>=g.open&&g.open<LEVELS.max)opened=g.open=S.level+1}
  else if(!turned){g.deaths++;g.owed++}
  st.bestDepth=Math.max(st.bestDepth,S.depth);by.best=Math.max(by.best||0,S.depth);NB.save.shards+=m.sum;g.road=null;NB.persist();
  const who=S.hurtBy&&S.hurtBy.name,full=win&&(mem().asked||asking()),line=win?full?"Eighty-one trials. The count is full.":"Eighty-one trials, for a moment. Then the ledger says eighty again.":turned?"You turned back at "+inPlace(S.region)+".":(who?"Beaten by "+who.replace(/^The /,"the "):"You fell")+" at "+inPlace(S.region)+".";
  return S.summary={win:!!win,turned,classId:S.classId,title:win?"Eighty-One":turned?"You Turned Back":"You Fell",lines:[line],
    time:S.time,kills:S.kills,depth:S.depth,region:S.region,place:PLACE[S.region],killer:who||"",gold:S.gold,shards:m.sum,sources:m.list,before,merit:NB.save.shards,record:S.record,lesson:!win&&!turned,level:S.level,opened,deaths:g.deaths,cooked:S.cooked,count:win?81:80,run:st.runs,wins:st.wins,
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
const joke=(c,t)=>{c.flavour=t;return c};
/* the price, then the gift in its own words */
const giftPick=(title,lead,p,q,glyph,pay)=>{
  const d=giftOf(p,q),sc=PATRONS[p].school;if(!d)return plain(title,lead+" Gain "+NB.n(30)+" max health.",glyph,sc,"maxhp",()=>{pay();bonus("maxHp",30)},2);
  return plain(title,lead+"\nGain "+d.name+":\n"+fill(d.desc,valuesOf(d,q,1)),glyph,sc,"boon",()=>{pay();addBoon(d.id,q);sfx("boon")},q,PATRONS[p].name)};
const foodPick=(title,lead,m,glyph,school,extra)=>{const k=Object.keys(m)[0];return plain(title,(lead?lead+"\n":"")+"Gain "+foodText(m)+" for cooking.",glyph||k,school||FOOD[k].school,"food",()=>{forageAll(m);extra&&extra()},1,"Ingredients")};
const gearPick=(title,it)=>{const g=gearChoice(it),a=g.apply;g.title=title+": "+g.title;g.desc="Lose 15% of your health. Gain:\n"+g.desc;g.apply=()=>{hurt(.15);a()};return g};
const EVENTS=[
 {id:"princehunt",title:"The Prince Goes Hunting",icon:{glyph:"bow",school:"gale"},region:[3],text:["n:A prince rides up with three thousand men and no hare. He says that his father has been polite for three years. He finds it suspicious."],
  own:{monk:"h:I was the hare, last time. I let him nearly get me.",priest:"h:Somebody should tell him gently. Not Wukong."},
  make:()=>[joke(gearPick("Ride With Him",makeGear("weapon",{rarity:2})),"You are the only one who falls off."),joke(plain("Show Him the White Jade","Gain "+NB.n(26)+" max health.","crown","rime","maxhp",()=>bonus("maxHp",26)),"He holds it for a long time."),joke(foodPick("Share the Royal Lunch","",{ginger:2,tofu:1}),"Three thousand men, one basket.")]},
 {id:"goldpill",title:"One Grain of Gold",icon:{glyph:"gourd",school:"ember"},region:[3],text:["n:Laojun has one pill left that brings back the dead. He counts it twice. He looks at your sleeves, then counts it again."],
  own:{monk:"h:I was only going to look at it. With my mouth."},
  make:()=>[joke(giftPick("Ask Him Nicely","Lose 12% of your health.","laojun",2,"flame",()=>hurt(.12)),"It takes four hours."),joke(plain("Pretend to Swallow It","50% chance to heal fully.\nIf not, lose 15% of your health.","gourd","ember","gamble",()=>{if(NB.chance(.5)){mend(1);banner("He Panics","He gives you two, so that you will give one back.")}else{hurt(.15);banner("He Does Not Panic","He has met monkeys.")}}),"It worked once."),joke(plain("Sweep the Furnace","Gain 16 merit.","brush","steel","shards",()=>{S.shards+=16}),"Nobody ever offers.")]},
 {id:"datetea",title:"Tea With Two Red Dates",icon:{glyph:"bowl",school:"verdant"},region:[4],text:["n:A polite man in yellow pours the tea. Your cup has two red dates in it. His has two black ones. He would rather that you did not notice."],
  own:{monk:"h:Swap cups with me, sir. No? What a pity.",warrior:"h:I noticed. Then I drank it. Then I noticed again."},
  make:()=>[joke(giftPick("Drink It Anyway","Lose 20% of your health.","queen",2,"vial",()=>hurt(.2)),"It is very good tea, up to a point."),joke(plain("Swap the Cups","Gain 5% critical chance.","eye","verdant","stat",()=>bonus("crit",.05),2),"He drinks his very slowly."),joke(plain("Water the Plant With It","Heal 30% of your health.","leaf","verdant","heal",()=>mend(.3),0),"You are sorry about the plant.")]},
 {id:"hotspring",title:"The Spring of Washed Dust",icon:{glyph:"drop",school:"rime"},region:[4],text:["n:Nine suns were shot down long ago, and one of them fell in here. The water is still warm. Seven sets of clothes hang on a rack, very neatly."],
  own:{warrior:"h:I'm not going in. I'm not. Is it deep?",paladin:"h:I'll wait here with my back turned."},
  make:()=>[joke(plain("Have a Bath","Heal 55% of your health.","drop","rime","heal",()=>mend(.55)),"You keep your hat on, for decency."),joke(plain("Borrow a Sash","Move 5% faster.","rope","glass","stat",()=>bonus("speed",.05)),"It is silk. All of it. Every thread."),joke(giftPick("Leave a Note of Apology","Lose 10% of your health.","aoguang",2,"scale",()=>hurt(.1)),"They come back early.")]},
 {id:"orderboard",title:"The Little Demon With the Board",icon:{glyph:"drum",school:"steel"},region:[5],text:["n:A small demon walks the ridge with a clapper, a bell and an order board. He reads out the orders to himself, so as not to be lonely."],
  own:{monk:"h:I was him, once, for an afternoon. It's a good job. You get a badge."},
  make:()=>[joke(plain("Ask for the Way In","Start every room with 10% ultimate charge.","drum","steel","stat",()=>bonus("toll",10),2),"He is delighted. Nobody ever asks him."),joke(gearPick("Swap Coats With Him",makeGear("coat",{rarity:2})),"His mother sewed the badge on."),joke(foodPick("Share Your Lunch","Heal 15% of your health.",{honey:2,pepper:1},"bowl","ember",()=>mend(.15)),"He saves half of it for the others.")]},
 {id:"bigvase",title:"The Vase of Two Breaths",icon:{glyph:"vial",school:"hollow"},region:[5],text:["n:It takes thirty-six men to carry the vase. Whoever is put in it melts, but only if he talks. It is very cool in there, and very quiet."],
  own:{monk:"h:I talked. I always talk.",paladin:"h:I could stay in there for years."},
  make:()=>[joke(plain("Say Nothing for an Hour","Take the chill with you: gain 14 armour.","vial","rime","armor",()=>bonus("armor",14),2),"Somebody outside is singing, to tempt you."),joke(giftPick("Drill a Hole in the Bottom","Lose 18% of your health.","nezha",2,"chain",()=>hurt(.18)),"It was a good vase."),joke(plain("Have a Rest in the Cool","Heal 40% of your health.","moon","spirit","heal",()=>mend(.4),0),"You hum, but only a little.")]},
 {id:"altar",title:"Two Paper Children",icon:{glyph:"lantern",school:"ember"},region:[0],text:["n:Two paper children sit on the altar in real red shoes. The village could not bear to send real children this year."],
  own:{warrior:"h:I've sat on that altar. In a dress. There's a draught.",monk:"h:Last time I was the boy. I was adorable."},
  make:()=>[joke(giftPick("Sit Down in Their Place","Lose 20% of your health.","guanyin",2,"lotus",()=>hurt(.2)),"The river will be so pleased."),joke(foodPick("Eat the Offerings","",{tofu:2,honey:1}),"Somebody should."),plain("Send Them Home by Boat","Heal 30% of your health. Gain 8 merit.","lantern","radiant","heal",()=>{mend(.3);S.shards+=8})]},
 {id:"well",title:"The King in the Well",icon:{glyph:"crown",school:"rime"},region:[3],text:["n:A king lies at the bottom of the well. He has been there three years and would like to go home. He is not light."],
  own:{warrior:"h:They told me there was treasure down here. They always tell me that."},
  make:()=>[gearPick("Carry Him Up",makeGear(NB.pick(["coat","charm"]),{rarity:2})),joke(plain("Borrow the Pearl From His Mouth","Gain 6% critical chance.","orb","rime","stat",()=>bonus("crit",.06),2),"He says he was not using it."),plain("Close the Lid, Kindly","Heal 30% of your health.","door","spirit","heal",()=>mend(.3),0)]},
 {id:"crossing",title:"The Stone at the Crossing",icon:{glyph:"turtle",school:"rime"},region:[0],when:()=>toldN()>=6,text:["n:There is a stone at the old crossing. Somebody has scratched a line in it for every day since you went over. All the lines are neat."],
  make:()=>[joke(plain("Count Them","Gain 18 merit.","sutra","steel","shards",()=>{S.shards+=18;mem().counted=1}),"You lose your place twice, and start again."),plain("Scratch One More","Gain "+NB.n(28)+" max health.","mountain","rime","maxhp",()=>bonus("maxHp",28),2),joke(plain("Sit Where He Sits","Heal 45% of your health.","turtle","spirit","heal",()=>mend(.45)),"You can see the whole road from here.")]},
 {id:"wrongfan",title:"A Fan, Freely Given",icon:{glyph:"fan",school:"ember"},region:[1],text:["n:A very old woman lends you a fan the size of a door. She asks for nothing. She is smiling rather a lot."],
  own:{mage:"h:That's a copy. I have sold that copy. Twice.",monk:"h:Oh no. I've had this fan. My tail still doesn't lie flat."},
  make:()=>[joke(plain("Wave It at the Fire","50% chance to heal fully.\nIf not, lose 20% of your health.","fan","gale","gamble",()=>{if(NB.chance(.5)){mend(1);banner("The Fire Goes Out","The old woman looks deeply annoyed.")}else{hurt(.2);banner("The Fire Goes Up","It was the other fan.")}}),"There were two fans in the story. One was wrong."),giftPick("Use It as a Bellows","Lose 15% of your health.","laojun",2,"flame",()=>hurt(.15)),joke(foodPick("Hand It Back, Politely","",{ginger:2,pepper:1}),"She did not expect manners.")]},
 {id:"cakes",title:"Rice Cakes, Very Fresh",icon:{glyph:"bowl",school:"ember"},region:[1],text:["n:A boy sells rice cakes from a barrow that is slightly on fire. The cakes are too hot to hold. So is the barrow. So is the boy."],
  own:{warrior:"h:How many have you got? No. Altogether."},
  make:()=>{const l=[joke(plain("Ask Him the Way","Move 5% faster.","foot","gale","stat",()=>bonus("speed",.05)),"He knows where the ground is only warm."),foodPick("Fan the Barrow Out","Lose 8% of your health.",{pepper:3},"pepper","ember",()=>hurt(.08))];l.unshift(S.gold>=30?plain("Buy the Lot","Pay 30 silver. Heal 60% of your health.","coin","radiant","heal",()=>{S.gold-=30;mend(.6)}):joke(plain("Buy One","Heal 30% of your health.","bowl","ember","heal",()=>mend(.3)),"He lets you off the price."));return l}},
 {id:"childintree",title:"A Child in a Pine Tree",icon:{glyph:"flame",school:"ember"},region:[1],text:["n:A boy hangs from a pine by his wrists and calls for help. Bandits, he says. The rope has not left a mark on him."],
  own:{mage:"h:You come down from there this minute.",monk:"h:That's my nephew. He is about to set fire to me.",priest:"h:I know. I know. But what if, this time, it is a child?"},
  make:()=>[joke(giftPick("Carry Him on Your Back","Lose 15% of your health.","laojun",2,"mountain",()=>hurt(.15)),"He gets heavier with every step."),joke(foodPick("Tell Him His Mother Is Looking for Him","",{pepper:3}),"He goes red, drops everything, and runs."),joke(plain("Walk On, Whistling","Gain 10 armour.","shield","steel","armor",()=>bonus("armor",10)),"He throws things.")]},
 {id:"blank",title:"The Blank Scriptures",icon:{glyph:"sutra",school:"radiant"},region:[2,5],text:["n:Two clerks push a stack of scrolls across the counter. Every one of them is empty. The clerks cough, and look at your begging bowl."],
  own:{priest:"h:Nothing written, and nothing left out. I've come to think these were the good ones."},
  make:()=>{const l=[joke(plain("Take the Blank Ones","Gain 24 merit.","sutra","spirit","shards",()=>{S.shards+=24}),"They are very restful."),plain("Read One Aloud","Start every room with 10% ultimate charge.","gourd","radiant","stat",()=>bonus("toll",10),2)];l.unshift(S.gold>=45?plain("Hand Over the Bowl","Pay 45 silver. Deal 12% more damage.","coin","radiant","stat",()=>{S.gold-=45;bonus("dmg",.12)},2):plain("Complain to the Management","Lose 20% of your health. Deal 9% more damage.","fist","ember","stat",()=>{hurt(.2);bonus("dmg",.09)},2));return l}},
 {id:"robes",title:"The Abbot Who Loved Robes",icon:{glyph:"cloak",school:"glass"},region:[2],text:["n:An abbot of two hundred and seventy shows you his eight hundred robes. He would so like to see yours."],
  own:{monk:"h:Show him ours. Go on, show him. What could happen?",priest:"h:Wukong is not allowed to answer this one."},
  make:()=>[joke(gearPick("Swap With Him",makeGear("coat",{rarity:NB.chance(.3)?3:2})),"There is a fire afterwards. There always is."),plain("Say It Is at the Laundry","Gain "+NB.n(24)+" max health.","cloak","spirit","maxhp",()=>bonus("maxHp",24)),joke(plain("Admire All Eight Hundred","Heal 50% of your health.","hourglass","glass","heal",()=>mend(.5),0),"It takes the whole night.")]},
 {id:"cymbals",title:"Inside the Cymbals",icon:{glyph:"cymbal",school:"radiant"},region:[2],text:["n:Something claps shut around you. It is dark, and round, and perfectly quiet. After a while you notice that you are very slowly melting."],
  own:{monk:"h:Not the cymbals. Anything but the cymbals."},
  make:()=>{const u=ups(2),l=[joke(plain("Listen","Gain 5% critical chance.","cymbal","radiant","stat",()=>bonus("crit",.05),2),"In here you can hear every weak spot."),plain("Sleep Until Somebody Opens It","Heal 35% of your health.","moon","spirit","heal",()=>mend(.35),0)];if(u.length>1)l.unshift(plain("Drill Your Way Out","Lose 25% of your health.\nUpgrade "+u[0].title+" and "+u[1].title+".","staff","steel","upgrade",()=>{hurt(.25);u[0].apply();u[1].apply()},2));return l}},
 {id:"ginsengtree",title:"The Tree at Five Villages",icon:{glyph:"ginseng",school:"verdant"},text:["n:One fruit is left on the tree, shaped like a small child asleep. Strike it with metal, catch it in silk, and never let it touch the earth."],
  own:{warrior:"h:I had one once. I swallowed it whole. I couldn't tell you a thing about it.",monk:"h:For the record, I put the tree back."},
  make:()=>{const l=[plain("Shake the Tree","50% chance to gain 2 ginseng fruits.\nIf not, lose 20% of your health.","roots","verdant","gamble",()=>{if(NB.chance(.5)){forage("ginseng",2);banner("Caught","One in each sleeve. They seem comfortable.")}else{hurt(.2);banner("Not Caught","The tree is ten thousand years old, and has met thieves.")}}),plain("Water the Roots","Heal 35% of your health.","drop","verdant","heal",()=>mend(.35))];if(S.gold>=40)l.unshift(foodPick("Strike With Metal, Catch in Silk","Pay 40 silver.",{ginseng:1,peach:1},"ginseng","radiant",()=>{S.gold-=40}));else l.unshift(joke(foodPick("Pick Up What Fell","",{mushroom:2,honey:1}),"The small things nobody wanted."));return l}},
 {id:"pillars",title:"Five Pillars at the End of the World",icon:{glyph:"palm",school:"radiant"},text:["n:Five pink pillars hold up the edge of the sky. Somebody has written on the middle one. The ground is warm here, and slightly lined."],
  own:{monk:"h:That's my handwriting. I would also like to apologise for the smell."},
  make:()=>[joke(plain("Sign Your Name","Q, E and R deal 12% more damage.","brush","steel","stat",()=>bonus("skill",.12),2),"The pillar twitches."),plain("Leave No Mark at All","Gain "+NB.n(28)+" max health.","palm","radiant","maxhp",()=>bonus("maxHp",28)),plain("Tickle It","50% chance to gain 60 silver.\nIf not, lose 15% of your health.","hand","gale","gamble",()=>{if(NB.chance(.5)){gold(60);banner("Something Laughs","It is a very large laugh, a long way up.")}else{hurt(.15);banner("The Hand Turns Over","It has done that before.")}})]},
 {id:"twoofyou",title:"Somebody Wearing Your Face",icon:{glyph:"mask",school:"hollow"},text:["n:A traveller sits by the road with your face, your weapon and your bad knee. You both say good evening at the same time."],
  own:{monk:"h:Count the ears. Go on. Six.",rogue:"h:That's good work. Who did your cheekbones?"},
  make:()=>{const l=[joke(plain("Walk Together a While","Heal 35% of your health.","foot","spirit","heal",()=>mend(.35)),"Neither of you mentions it."),plain("Compare Weapons","Gain 15% critical damage.","twinblade","steel","stat",()=>bonus("critMul",.15))];
   const b=S.boons.filter(x=>x.patron!=="oath"&&x.patron!=="pact").sort((x,y)=>x.rarity+x.level-y.rarity-y.level)[0],u=S.boons.filter(x=>x!==b&&x.level<=x.def.max-2).sort((x,y)=>y.rarity-x.rarity)[0];
   if(b&&u)l.unshift(plain("Decide Which of You Is Real","Lose the blessing "+b.name+".\nUpgrade "+u.name+" twice.","mask","hollow","trade",()=>{S.boons.splice(S.boons.indexOf(b),1);addBoon(u.id);addBoon(u.id);sfx("boon")},2));return l}},
 {id:"contests",title:"Three Small Contests",icon:{glyph:"pot",school:"ember"},text:["n:Three wizards have set out a chopping block, a sharp sword and a pot of boiling oil. It is all in fun, they say. The king is watching."],
  own:{monk:"h:Is the oil hot? I've been wanting a bath.",paladin:"h:I'll hold the towels."},
  make:()=>{const u=ups(2),l=[joke(plain("Pray for Rain First","Start every room with a shield of "+NB.n(14)+".","drop","rime","stat",()=>bonus("ward",14)),"You have friends in the weather."),joke(plain("Hold the Coats","Gain 40 silver.","bag","radiant","gold",()=>gold(40),0),"Three coats. Nobody asks for his back.")];l.unshift(u.length>1?plain("Get In the Oil","Lose 25% of your health.\nUpgrade "+u[0].title+" and "+u[1].title+".","pot","ember","upgrade",()=>{hurt(.25);u[0].apply();u[1].apply()},2):giftPick("Get In the Oil","Lose 20% of your health.","laojun",2,"pot",()=>hurt(.2)));return l}},
 {id:"deer",title:"The Deer That Got Away",icon:{glyph:"beast",school:"spirit"},text:["n:A white deer stands in the road in the hat of a high official. It looks at you with great dignity. Then it eats the hat."],
  own:{hunter:"h:Xiaotian. Leave it. It outranks us."},
  make:()=>[joke(giftPick("Lead It Home","Lose 12% of your health.","longevity",2,"hourglass",()=>hurt(.12)),"It does not care to be led."),joke(plain("Share Your Lunch","Gain 4% critical chance.","eye","verdant","stat",()=>bonus("crit",.04),2),"It shows you where things are soft."),joke(plain("Ask for the Rest of the Hat","Gain 35 silver.","coin","radiant","gold",()=>gold(35),0),"There was a button.")]},
 {id:"matchmaker",title:"The Matchmaker of Western Liang",icon:{glyph:"heart",school:"glass"},text:["n:A minister bows to the ground. Her queen has seen you from the balcony. There is a palace, a kingdom, and a supper going cold."],
  own:{priest:"h:Please tell her that I am flattered, and running.",warrior:"h:I could be talked into it. I'm only saying that nobody has tried."},
  make:()=>[joke(plain("Stay for Supper","Pay 25 silver. Heal 60% of your health.","heart","glass","heal",()=>{S.gold=Math.max(0,S.gold-25);mend(.6)}),"Leave by the window."),joke(giftPick("Send Regrets, in Verse","Lose 12% of your health.","queen",2,"peach",()=>hurt(.12)),"It has to rhyme."),joke(plain("Accept Something for the Road","Move 3% faster. Gain 7 armour.","cloak","glass","stat",()=>{bonus("speed",.03);bonus("armor",7)}),"She has very good taste.")]},
 {id:"motherchild",title:"The Stream of Mother and Child",icon:{glyph:"drop",school:"rime"},text:["n:The water is clear, and very cold. The ferrywoman looks at you, then at your cup. She begins to laugh, and has to sit down."],
  own:{warrior:"h:Never again. I felt it kick.",priest:"h:I would rather not. I would really rather not."},
  make:()=>[joke(plain("Drink","Gain "+NB.n(42)+" max health. Move 4% slower.","drop","rime","maxhp",()=>{bonus("maxHp",42);bonus("speed",-.04)},2),"They think it will be a girl."),joke(foodPick("Ask What Is So Funny","",{ginger:1,lotus:2}),"She tells you. You wish she had not."),joke(plain("Fill a Flask, for Later","Heal 30% of your health.","vial","rime","heal",()=>mend(.3),0),"Not to drink. To pour on something.")]},
 {id:"sisters",title:"Seven Sisters and a Table",icon:{glyph:"rope",school:"hollow"},region:[4],text:["n:Seven sisters have laid a table for you. The noodles are moving. There is a fine thread around your ankle, and it leads upstairs."],
  make:()=>[giftPick("Pull the Thread","Lose 15% of your health.","nezha",2,"rope",()=>hurt(.15)),joke(foodPick("Take Only the Tofu","",{tofu:2,mushroom:2}),"You check it first. It is only tofu."),joke(plain("Say Grace, at Great Length","Heal 25% of your health. Gain 6 armour.","beads","spirit","armor",()=>{mend(.25);bonus("armor",6)}),"They lose interest.")]},
 {id:"blot",title:"The Page With the Blot",icon:{glyph:"ledger",school:"hollow"},text:["n:A page blows down the road. It is a list of names, with a thick black line through every one. The ink is five hundred years old."],
  own:{warlock:"h:That's mine. That is page thirteen hundred and fifty. Nobody move.",monk:"h:I can explain."},
  make:()=>[joke(plain("Write Yourself In","50% chance to gain "+NB.n(38)+" max health.\nIf not, lose "+NB.n(12)+" max health.","brush","hollow","gamble",()=>{if(NB.chance(.5)){bonus("maxHp",38);banner("Accepted","Nobody ever checks the margins.")}else{bonus("maxHp",-12);banner("Smudged","You feel a birthday go.")}}),"Nobody ever checks the margins."),joke(plain("Hand It In","Gain 20 merit.","ledger","steel","shards",()=>{S.shards+=20}),"There is a form."),joke(plain("Fold It Into a Crane","Cooldowns are 4% shorter.","wing","hollow","stat",()=>bonus("cdr",.04)),"It flies better than it reads.")]},
 {id:"washing",title:"The Old God's Washing",icon:{glyph:"cloak",school:"spirit"},text:["n:A line of washing hangs between two peaks, where no line could be. The trousers are very short. You know that beard comb."],
  make:()=>[plain("The Tiger Stripes","Gain 12 armour.","cloak","ember","armor",()=>bonus("armor",12)),plain("The Quilted One","Gain "+NB.n(26)+" max health.","cloak","spirit","maxhp",()=>bonus("maxHp",26)),joke(foodPick("Fold It All","Heal 15% of your health.",{mushroom:1,honey:1},"hand","radiant",()=>mend(.15)),"Somebody has to.")]}
];
function pickEvent(){
  const l=EVENTS.filter(e=>(!e.region||e.region.includes(S.region))&&!S.seenEvents.includes(e.id)&&(!e.when||e.when()));if(!l.length)return null;
  const r=mem().events||[],e=wpick(l,x=>(x.region?1.7:1)*(x.own&&x.own[S.classId]?1.3:1)*(r.includes(x.id)?.2:1));S.seenEvents.push(e.id);mem().events=r.filter(x=>x!==e.id).concat(e.id).slice(-8);return e;
}
const eventById=id=>EVENTS.find(x=>x.id===id)||EVENTS.find(x=>x.id==="washing");
function eventReward(n){const e=eventById(n.event);return{title:e.title,sub:"What will you do?",school:e.icon.school,event:e.id,choices:e.make().slice(0,3)}}

/* ---- dialogue. the letter before the colon is the speaker: h the hero, n the telling, small letters for the others, capitals for the companions ---- */
const WHO={e:["The Old Earth God","earthgod"],w:["The Old White Turtle","turtle"],f:["The King of Miraculous Answers","goldfish"],b:["The Bull Demon King","bull"],y:["Yellow Brows","yellowbrows"],k:["The Green Lion","greenlion"],c:["The Hundred-Eyed Lord","hundredeyes"],a:["The Azure Lion","azurelion"],o:["The White Elephant","whiteelephant"],r:["The Golden-Winged Roc","goldenroc"],g:["Guanyin","guanyin"],
 W:[HERO.monk,"monk"],B:[HERO.warrior,"warrior"],S:[HERO.paladin,"paladin"],T:[HERO.priest,"priest"],F:[HERO.mage,"mage"],L:[HERO.rogue,"rogue"],E:[HERO.hunter,"hunter"],J:[HERO.warlock,"warlock"]};
const speak=(list,cls,title)=>(list||[]).filter(Boolean).map(q=>{const k=q[0],t=q.slice(2);if(k==="h")return{who:heroName(cls),text:t,portrait:cls};if(k==="n")return{who:title||"",text:t,portrait:null};return{who:WHO[k][0],text:t,portrait:WHO[k][1]}});
const INTRO=["e:West is that way. A king in a well, a river, a fire, a temple that isn't one, a cave with too much string, and a hill I don't like to talk about. Eighty trials you've done. There's one left.","e:If you fall, you'll wake up here by the pot. I'll keep it warm. I'm good at waiting next to people."];
const REGION=[
 {monk:"h:I know this river. I've fallen into it in four different shapes.",warrior:"h:I had eighty thousand sailors once, and a river made of stars. This one has weed in it.",paladin:"h:Wide water, no bottom, something hungry underneath. It's like visiting my old house.",priest:"h:Every year they lay a table for the river. Let us go and see who sits down to eat.",
  mage:"h:Cool air and dark water. I could almost forgive the smell of fish.",rogue:"h:Paper boats for the dead. I used to read the names on them, for company.",hunter:"h:Quiet, Xiaotian. Yes, I hear them too. They are marching under the lily pads.",warlock:"h:Eight hundred li across, the stone says. It does not say how many have checked.",
  any:["h:Damp again.","n:The paper boats have come back against the current. Somebody downstream keeps returning them.","h:If anybody offers you a walk on the ice, say no.","n:The moon is lying in the river. The river does not seem to mind.","h:Good evening, prawns."]},
 {monk:"h:All right. Yes. I kicked over one furnace, five hundred years ago, and a brick fell out. Does nobody ever let a thing go?",warrior:"h:I can smell myself cooking. The worst of it is, I smell wonderful.",paladin:"h:All this sand and no water. I keep listening for the river in it.",priest:"h:Eight hundred li of fire, and at the edge of it a man selling rice cakes. People are astonishing.",
  mage:"h:My mountains. My fire. My husband's hoofprints all over it.",rogue:"h:I don't sweat. I do go brittle.",hunter:"h:The third eye waters in smoke. They leave that out of the songs.",warlock:"h:Hell is better run than this. For one thing, we have handrails.",
  any:["n:The market gate stands open. The scales are still swinging, and nobody has been here for years.","h:Hot wind, hot rock, hot shoes.","n:A signpost points west. The word west has burned off it.","h:Walk on the violet bits. That's shade.","h:Somewhere in there a door is being held shut by a bull."]},
 {monk:"h:Rosy light, holy music, and it all stinks of glue. I said so last time. Nobody listened last time either.",warrior:"h:Ooh, it's got cushions. It's a trap. I know it's a trap. But it's got cushions.",paladin:"h:I knelt here. On that stone. It still has the dust off my knees.",priest:"h:I wanted it so much to be the end of the road that I didn't read the sign.",
  mage:"h:Far too much gilding. People with a real throne can afford a plain wall.",rogue:"h:Paint over bone. I'd know that work anywhere. The blending is poor.",hunter:"h:Every statue has two eyes open. On this one, somebody painted out the third.",warlock:"h:Not one name in the visitors' book is spelled the way it was born.",
  any:["n:The clouds here are very soft, and nailed down at the corners.","h:Nearly there. I always say that here. It's always true, and it never helps.","n:Somewhere inside, a drum is practising being thunder.","h:Mind the paint.","n:A thousand gilded Buddhas turn to look at you. One of them is a beat late."]},
 {monk:"h:A king at the bottom of a well, and a lion on the chair. I sorted this out once. Somebody has unsorted it.",warrior:"h:I carried that king out on my back, dripping wet. He never offered me so much as a biscuit.",paladin:"h:Three years in a well. I think of that when I want to complain about the rain.",priest:"h:He came to me in a dream, and asked for help so politely. I woke up with a wet sleeve.",
  mage:"h:Rain inside the palace, and a whole court pretending that it is only weather.",rogue:"h:He wears the king's face rather well. It is a little tight round the ears.",hunter:"h:Quiet, Xiaotian. Yes. I can smell cat, too.",warlock:"h:The king's page says drowned. The throne says otherwise. One of them is in my handwriting.",
  any:["n:A rooster crows at midnight. Nobody in the palace dares to say that it is early.","h:Wet feet already, and we've only just set out.","n:Every lantern in the street has been told to bow.","h:Good evening, guards. Nice hats.","n:The palace well has a heavy stone on it, and a small sign that says there is no well."]},
 {monk:"h:Seven ladies, one hot spring, and a great deal of string. I'm going to look at the ceiling the whole way.",warrior:"h:I went for a swim here once. I was a catfish at the time. I'd rather not go into it.",paladin:"h:Somebody has tied all the trees together. Very neat knots.",priest:"h:I only knocked to ask for rice. I would like that written down.",
  mage:"h:Silk everywhere, and nobody has thought to weave anything with it.",rogue:"h:Spiders. They leave the bones so tidy. I have always said so.",hunter:"h:Walk where I walk, Xiaotian. No. Not through it.",warlock:"h:Seven names on one page, all in the same hand. They have never once been late with a reply.",
  any:["n:The steam smells of flowers. The flowers smell of nothing at all.","h:If it looks like a curtain, it isn't a curtain.","n:A bee the size of a cat flies past, wearing somebody's belt.","h:No, thank you. No tea.","n:Something in the dark is counting, very softly, up to a hundred."]},
 {monk:"h:Three of them, up there. One swallowed me, one caught me, and one was faster than my cloud. I'd been hoping to forget this place.",warrior:"h:They had me over the steamer. I've never felt so looked at.",paladin:"h:There was a city here. I'll walk quietly. It seems polite.",priest:"h:Last time they told the boys that they had eaten me. The boys cried. I would like to get past this one on my feet.",
  mage:"h:Lion, elephant and bird. My husband used to drink with them. I never had them in the house.",rogue:"h:So many bones, and nobody left who knows their names. That isn't hunger. That's waste.",hunter:"h:The bird is fast. We shall see. Xiaotian, stay close to me. Very close.",warlock:"h:A whole city on one page, with the same date beside every name. I have never liked this page.",
  any:["n:The gate is open. It has been open since there was nobody left to shut it.","h:Last hill. People say that there's always another one. There isn't. This is it.","n:A board by the road says: forty-seven thousand on patrol. Somebody has counted them, and added a tick.","h:Up there is the last king. Then another one. Then another one.","n:Feathers are falling. Each one is as long as a boat."]}
];
const MEET=[
 {monk:["f:I know that voice. You came to my feast dressed as a little boy.","h:And you never noticed the tail.","f:I noticed the appetite."],
  warrior:["f:The fat little girl from the offering table! You had stubble.","h:I was a very convincing girl. I still have two of your scales. They are on the rake."],
  paladin:["h:I had a river once. I ate the people who tried to cross it. I'm not proud of that.","f:Then we are colleagues!","h:No. I stopped."],
  priest:["f:You walked out on my ice so trustingly. I had polished it for you.","h:I was in a hurry to do good. It is an easy way to fall through something."],
  mage:["f:A lady with a fan! Is it warm in the mountains, Princess?","h:It is. I have come for the river. I will leave you a bowl.","f:One bowl?"],
  rogue:["f:You are no pilgrim. I can hear you rattle.","h:And you have pond weed behind your ears. We both dressed up.","f:Mine is silk!"],
  hunter:["h:In the name of the Jade Emperor, stand still and be arrested.","f:But I answer prayers! Ask anybody!","h:Every one of them came with a bill. The hound has been round to your kitchen."],
  warlock:["h:Goldfish. Expected span, nine years. You are somewhat overdue.","f:I listened to the sutras every day. It does wonders for the skin.","h:It says here that you listened. It does not say you understood."],
  any:[["f:Kneel, and ask for something. I'm very good at answers.","h:Could you move?","f:Not that one."],["f:Do the fins look bigger? Be honest. No. Be polite."],["f:You again? I'd only just had the altar dusted.","h:Leave the duster out."],["f:One day she'll come for me with that little basket. Not today. It's always not today."]],
  beaten:["f:I dreamed I was in a basket.","h:That was last time.","f:It was a nice basket. That's what I can't forgive."]},
 {monk:["b:Seventh brother. You lit this mountain. Then you came round and shouted at my wife.","h:I did, and I did. I am sorry about the shouting.","b:And the mountain?"],
  warrior:["b:You tell people we fought for a hundred rounds. It was a draw.","h:It was nearly lunch."],
  paladin:["b:You are the quiet one. What is it that you do?","h:I carry the bags. You are standing in front of them."],
  priest:["b:So this is the monk who is worth ten thousand years a bite.","h:Your son is well. He is with Guanyin, learning to sit still.","b:Still? My boy?"],
  mage:["b:Wife. Does the boy write to you?","h:Every new moon. He asks whether you read them.","b:I read them. I see you brought the fan."],
  rogue:["b:I never saw the use of disguises. I can shout, and I can charge.","h:And which one is it when your wife asks where you were?"],
  hunter:["b:Heaven's nephew. They sent you after the monkey, too.","h:I caught him. Something fell on his head, and then I caught him."],
  warlock:["b:Looking for this page, clerk? The monkey gave it to me. For the wall.","h:He crossed out every name in it. I had to copy the whole book again by hand."],
  any:[["b:This road is shut.","h:It's on fire.","b:That's how you know it's shut."],["b:I've been a brother, a husband, a general and a bull. The bull was the easy one."],["b:Do you know what it costs to put a fire out? Ask my wife. She sets the price."],["b:Back again. Wipe your feet. No, don't bother. It's ash all the way down."]],
  beaten:["b:You had me by the nose ring, last time.","h:You weren't wearing one.","b:That's what I keep thinking about."]},
 {monk:["h:You look well. Eaten any melons lately?","y:I haven't touched fruit since.","h:I was only in there a minute. You should dust."],
  warrior:["y:You hung from my rafters for three days. You complained about the net.","h:It smelled of other people. And nobody fed us.","y:It was a dungeon!"],
  paladin:["y:You knelt before any of them. You looked so glad. Kneel, and be glad again.","h:No. I know what glad weighs now. You are light."],
  priest:["y:Kneel, pilgrim. You did it so nicely before.","h:I was tired. I have forgiven myself. I would like to forgive you, too. Put down the stick.","y:It is a mace!"],
  mage:["y:I know that fan. Is it true that it only takes forty-nine waves?","h:For a mountain on fire. For a boy in the wrong chair, one."],
  rogue:["y:A painted face, a borrowed body, a false name. You would do so well here.","h:I walked a very long way to see a Buddha. And it is my own trick, done worse."],
  hunter:["y:I had twenty-eight stars of heaven in this sack once. There was room left over.","h:I know. I am who they send when the stars are in a sack. Xiaotian. Fetch."],
  warlock:["h:There is no page for you. A boy who struck a chime on time, and nobody wrote it down.","y:Now they will have to."],
  any:[["y:Welcome to paradise. Mind the third step. It's only painted."],["y:I struck the chime for every prayer for a thousand years. Do you know how many of them were for me?","h:None?","y:I counted. None."],["y:Say it once. Say that I look like him.","h:You look tired."],["y:You could just kneel. It's very comfortable. I had the cushions done."]],
  beaten:["y:After last time, I was back in the real hall. Nobody was even angry.","h:And?","y:So I left again. It was unbearable."]},
 {monk:["k:We have never met. We are the king.","h:You're the lion from the reading room. There's ink on your paws.","k:We are a very inky king."],
  warrior:["k:You there. The porter. We shall not be paying.","h:You didn't pay last time, either. And I had to carry the other one."],
  paladin:["h:The real king would like his chair back, please.","k:We rain on time. We keep the books. What did he ever do?","h:He never put anybody in a well."],
  priest:["k:A monk! We love monks. We used to sit at the feet of one.","h:I know. He has asked after you.","k:Did he sound cross?"],
  mage:["k:Princess. Our court is honoured.","h:Your tail is showing, Your Majesty."],
  rogue:["k:What a lovely face. Is it yours?","h:As much as that one is yours."],
  hunter:["h:In the name of the Jade Emperor. Sit.","k:We do not sit for strangers. Oh. We seem to be sitting."],
  warlock:["h:You signed for a dead man's kingdom. That is three years of wrong paperwork.","k:We had a very good reason.","h:There is no box for reasons."],
  any:[["k:The audience is over.","h:It hasn't begun.","k:That is how we like them."],["k:Three years of good harvests. Nobody ever writes that down."],["k:We are told that a king should have a mane. We are told so by us."],["k:Kneel. No? They always kneel. We had begun to think that it was us they meant."]],
  beaten:["k:You pulled our robe off, last time. In front of the whole court.","h:It was wet.","k:It was silk."]},
 {monk:["c:I never forget a face. I have so many places to keep it.","h:You gave me tea. I gave it to the plant. The plant has not been right since."],
  warrior:["c:You drank my tea in one gulp.","h:I was only after the dates."],
  paladin:["c:You look tired. A cup of tea?","h:No, thank you. I'm the one who washed the cups."],
  priest:["c:You take it with two red dates, Reverend. I remember.","h:So do I. I was on the floor for most of it."],
  mage:["c:No fans in here, Princess. The web is very delicate.","h:Yes. I had noticed that."],
  rogue:["c:I can see straight through you.","h:Most people can, dear. It's the ribs."],
  hunter:["h:One eye more than usual has always been enough for me.","c:I have a hundred.","h:And you still did not see the dog."],
  warlock:["h:Centipede. Expected span, six years. Somebody has been taking his own medicine.","c:It only ever fails on guests."],
  any:[["c:My sisters tell me that you were rude at the baths."],["c:Do sit down. The tea is only a little bit deadly.","h:How little?","c:About a cup."],["c:Everybody watches the two in front. That is how it goes wrong for them."],["c:I closed ninety-eight of them to sleep. I saw you coming with the other two."]],
  beaten:["c:An old lady with a needle, last time. One needle!","h:It was a very good needle."]},
 {monk:["a:You danced in my stomach. You swung from my liver.","h:It was raining out. Is the tall one still cross about his nose?","o:Yes."],
  warrior:["a:That is the one who needs a long time in the steamer.","h:I'd like to hear no more about the steamer."],
  paladin:["a:There were only three of us, and a whole city to eat. We were modest.","h:I wore nine of mine round my neck. You ought to have to carry yours, too."],
  priest:["r:We told your pupils that we had eaten you raw. It was a joke.","h:One of them sat down in the road and could not get up. It was not a good joke."],
  mage:["o:Is your husband well, Princess?","h:He sends his regards. So do I. Hold on to something."],
  rogue:["r:There is no meat on this one.","h:No. And do you know, for the first time, I am glad of it."],
  hunter:["r:Nothing in heaven is faster than I am.","h:Nothing in heaven ever had to fetch you. Xiaotian."],
  warlock:["h:I have a city's worth of names here, and three of yours.","a:Ours are in that book?","h:They are now."],
  any:[["a:Three kings.","o:One road.","r:And no way round."],["a:Which of us would you like first?","h:The quiet one.","o:Oh, dear."],["r:I told them to wait until you were tired. You look tired.","h:I've always looked like this."]],
  beaten:["a:You again? The roof is still off, from last time.","r:I did say that we should move."]}
];
/* at the pot: two of them talking while the hero sits down. The road is long, everybody meets */
const BANTER=[
 ["B:Is there any meat in this?","e:No.","B:Is there any more of it, then?"],
 ["T:Wukong, did you thank the farmer for these mushrooms?","W:I thanked the field, Master. The farmer was asleep.","T:Wukong."],
 ["F:You turned into a gnat and jumped about in my stomach.","W:You did swallow me, sister-in-law.","F:It was tea. I was having tea."],
 ["B:Fourteen years on the road, and Sandy has never said one word to me.","S:I said mind the step.","B:That was after the step."],
 ["L:You aren't afraid to sit next to me?","T:I was wrong about you three times in one afternoon. I thought I might try sitting still.","L:Pass the ginger."],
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
const EARTH=["e:Eat slowly. The road isn't going anywhere. It's rather known for that.","e:You're holding your shoulder. I'm a mountain. I know what a crack looks like.","e:The pig came by. He said he only wanted to look at the pot. I'm making more.","e:Don't be brave on an empty stomach. There's always time to be brave after.","e:I salted it with a bit of the mountain. A very small bit. Nobody will miss it.","e:He used to ask me about the weather, lying there with his head out in it. He only wanted somebody to talk to."];
const REST={
 monk:["h:He used to bring me my dinner. Iron, mostly. I never knew what he'd have cooked if they'd let him.","h:It's loose tonight, the circlet. It's always loose when the Master's asleep."],
 warrior:["h:People say I'm lazy. I walk the same road as everybody else, and I bring more of me.","h:I was Marshal of the whole Heavenly River. Nobody ever asked me if I'd eaten."],
 paladin:["h:I counted the bags. I always count the bags. If I count the bags, everybody's still here.","h:One of the nine had a joke about a ferry. I ate him before the end of it. I think about that."],
 priest:["h:I snap at them. Then I lie awake. Then one of them puts a blanket on me and says it was the wind.","h:They think I'm not frightened. I'm frightened all day long. I just happen to be walking."],
 mage:["h:I packed three kinds of tea and no sensible shoes. I'd do it again.","h:He was such a small boy to have so much fire in him. I ought to have asked him if it hurt."],
 rogue:["h:They leave a place for me at the fire now. I haven't told them that I don't feel the warm.","h:That monkey saw me when nobody else did. I hated him for it. It's strange what you end up missing."],
 hunter:["h:Xiaotian has put his head on my knee. So this is where we live now.","h:In heaven, one receives orders. Out here, one receives soup. I have written to my uncle that I am delayed."],
 warlock:["h:I once added twenty years to an emperor's page. Two small strokes. I have never told them how easy it was.","h:Ox-Head is asleep, sitting up. He thinks I don't know. I've entered it as overtime."]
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
 ["e:Careful. You were dead a moment ago, and now you're only sore. That's soup you can smell.","e:I'm the Earth God here. It's a small post. One mountain, one pot. Sit."],
 ["e:You did eighty trials to bring the scriptures home. The rule is eighty-one.","e:So the road keeps you until the last one is done. Every time you fall, you come back a bit stronger."],
 ["e:Five hundred years the monkey lay under this rock, with his head out in the rain.","e:Iron when he was hungry. Molten copper when he was thirsty. Those were my orders. I carried them out with a ladle."],
 ["e:Nobody ever told me to say sorry. So I learned to cook."],
 ["e:All eight of you land right here, by the pot. Even the demon. Even the judge, and he isn't properly dead.","e:The road doesn't ask what you were. It only asks if you've finished."],
 ["e:That temple on the way is a fake. The real one stays shut while the count is short. A boy with a stolen sack put one up.","e:He even swept it. I don't think he's all bad. I think he's nine."],
 ["e:I've seen the ledger. Once, over her shoulder. Line eighty-one isn't empty. It's just written very small.","e:I hadn't brought my glasses."],
 ["e:Eighty lines, and every one says what was done to you. Eaten, nearly. Boiled, nearly. Married, nearly.","e:I don't believe the last one is something that was done to you."],
 ["e:Somebody carried you over the great river, the first time. On his back, the lot of you, and the horse."],
 ["e:He asked for one small thing in return. A question, to be passed on at the other end. You said of course.","e:It was a very small thing. I expect that's how it got lost."],
 ["e:He's never said a word about it. He gives you a fair price, and he looks at the water."],
 ["e:How long has he got to live? That was the question. He wanted somebody to ask the Buddha for him.","e:Eighty trials the world set you, and one that you set somebody else.","e:Next time you get over the last ridge, don't stop. Go to the real door, and ask."]
],TELLAT=[1,2,3,5,6,7,9,10,11,13,14,15];
const toldN=()=>{const s=mem();let n=0;while(n<TELL.length&&s["tell."+(n+1)])n++;return n};
const asking=()=>!!mem().truth;                      /* they know what was forgotten: the next victory asks the question */
const HOME={
 0:["e:Damp again. Hang that by the fire, and don't drip in the pot.","e:Was it the fish, or the fish's friends? Never trust anything that wears that much silk under water.","e:You've a lily pad on your head. No, leave it. It suits you."],
 1:["e:You're smoking. Your sleeve is, I mean.","e:They've always fought about that fire. I think it's how they say good morning.","e:I kept a bucket by for you. You can sit in it, if you like. I won't look."],
 2:["e:That close? There's gilding in your eyebrows. Hold still. It comes off with oil.","e:He's only a chime boy. He never got to sit in the chair, so he stole the room.","e:You got as far as the cushions. Everybody says it's the cushions."],
 3:["e:That's rain in your boots. Real rain, too. He never did get the knack of stopping it.","e:A lion in a crown is still mostly lion, dear. You watch the paws.","e:The rooster's only doing his best. Nobody ever told him which hour."],
 4:["e:Hold still. You've silk behind the ear. There. That's two shirts and a scarf.","e:You didn't drink the tea, did you? Good. You drank the tea. Sit down.","e:A hundred eyes, and not one of them ever looks sorry."],
 5:["e:That far! I stood on the wall to see, and I don't like heights. I'm a low sort of god.","e:There was a noodle shop in that city. I knew the man. You go back up when you're ready.","e:One down and two to go is still one down."],
 monk:["e:Mind your head. Well. You of all people know about minding your head, under here.","W:You kept my dent.","e:I sweep round it."],warrior:["e:I made extra. I heard you coming.","B:How did you know it was me?","e:The mountain moved over."],paladin:["e:You came back with all the bags. You were dead, and you came back with all the bags."],priest:["e:They were all here before you, asking if you'd come down yet. The monkey said he wasn't asking."],
 mage:["e:I've put your fan by the wall, Princess. It blew the soup out. It's all right, I've relit it."],rogue:["e:Two of you came down that time. I gave them both a bowl. One of them didn't touch it.","L:That one was only bones.","e:Well, I wasn't going to assume."],hunter:["e:The hound got here first and lay down in the gap, to keep the wind off your place."],warlock:["e:Your ox carried you under one arm and the book under the other. He was more careful with you."],
 any:["e:Again? Good. It means you went.","e:You talked in your sleep. You said west. You always say west.","e:I've been thinking about celery. Sit down, and I'll tell you about it.","e:Drink that. It's mostly soup.","e:You've been gone an hour, or a year. The mountain says it hadn't noticed you leave."]
};
/* once for every hero, when the boy in the false temple is beaten */
const FETCHED={
 monk:["y:You could have been in that chair. You nearly were. They'd have let you.","h:I asked for it once, and got a mountain. Down you get. Your old man's outside, and he isn't cross."],
 warrior:["y:Aren't you going to gloat?","h:I'm going to sit down. Are those cushions taken? Budge up."],
 paladin:["y:Is it far, to go back?","h:Not far. I'll carry the sack. I've carried it further."],
 priest:["y:I only wanted somebody to look at me the way you looked at him.","h:I'm looking. You have paint on your nose. Come home."],
 mage:["y:He'll be so angry.","h:Then he'll be angry with you there, and not without you. I'm a mother. It's better. Go."],
 rogue:["y:What happens when they see what you really are?","h:I'm told there is soup. Come out from under the gilt. It's only cold for a moment."],
 hunter:["y:Will I be punished?","h:You'll be fetched. It's quite different. Xiaotian, bring him his shoe."],
 warlock:["h:I've started a page for you. It says: struck the chime on time, for a thousand years.","y:You wrote it down?"]
};
/* once for every hero, on the last ridge */
const WIN={
 monk:["r:I was always faster than your cloud.","h:You were. You should have tried going somewhere worth the trip. There's the gate. The real one, this time. No glue."],
 warrior:["o:Are you not going to put us in the steamer?","h:I thought about it. Then I thought about the washing up. I'm going to lie down now, just here."],
 paladin:["h:I put the bags down at the top. All of them. Just to see what it feels like.","h:Then I picked them up again. There's still the last bit."],
 priest:["r:What do you want for the city? We cannot give it back.","h:No. You will go down and say their names, every one. The judge has a list. I will sit with you while you do it."],
 mage:["a:You used to be one of us, Princess.","h:I used to be angry. It is not the same thing, I have found. Open that gate. It's stuffy up here."],
 rogue:["r:You are a demon. They will not let you in at that gate.","h:Perhaps not. I would like to hear them say it to my face. I have brought three."],
 hunter:["h:Write to my uncle: the road is open. Also, Xiaotian has a feather, and is not giving it back.","n:The feather is forty feet long. The hound is very happy."],
 warlock:["h:That is the last entry for this city. I have left a line free under it.","h:Somebody will open a noodle shop there. I would like to have the space."]
};
const LEDGER=["e:Eighty-one, said the ledger! Then the ink ran. Eighty. So close. Never mind. I'd only just put the good soup on."];
const LEDGER2=["e:Eighty again. Demons are what the road did to you. I wonder who it was that you forgot."];
const ASK=["h:One more thing, please. Long ago a friend gave us a question for you, and we forgot it. How long does he have to live?","w:As long as I like? He said that? Well. I'd better put the kettle on.","n:In the ledger, the last line stops running. It reads: they went back for a question. Eighty-one. The ink dries."];
const FULL=["e:Eighty-one. I looked again this morning. Still dry. I've had it read to me twice.","e:Guanyin's opened a new ledger. It's quite empty. She says it's only for fun. I'd wash your socks, if I were you.","e:You don't have to walk it any more, you know. Nobody is keeping you.","e:The boy is back in the hall with his chime. He gets a bun on feast days, and somebody says his name."];
const QUIET=["e:That's the count again, for a minute. I ran out to look. I had my glasses this time.","e:Eighty-one, and back to eighty. It's like watching somebody nearly sneeze.","e:He walked home with his master, holding on to his sleeve. I thought you'd like to know."];
const HEARTH=["e:Pick a log. They're all good logs. That one's a crocodile.","e:Merit on the table, boots by the fire.","e:Off you go, then. West. Your nose always points that way when you wake up.","e:I've bowls for eight. I've always had bowls for eight. I just didn't use to have the eight."];

R.story=(key,ctx={})=>{
  const cls=ctx.classId||(S&&S.classId)||NB.save.lastClass,rg=ctx.region!==undefined?ctx.region:S?S.region:0,w=l=>speak(l,cls),st=NB.save.stats,s=mem();
  if(key==="region"){
    const g=REGION[rg]||REGION[0],l=[];if(rg===ROAD[0]&&once("intro"))l.push(...INTRO);
    if(once("region."+rg+"."+cls))l.push(g[cls]||g.any[0]);else if(!l.length&&NB.chance(.6))l.push(recall("region."+rg,g.any));return w(l);
  }
  if(key==="boss"){
    const g=MEET[rg]||MEET[0];if(once("boss."+rg+"."+cls))return w(g[cls]||g.any[0]);
    if(s["beat."+rg]===1){s["beat."+rg]=2;return w(g.beaten)}
    return w(recall("bossany."+rg,g.any.concat([g.beaten])));
  }
  if(key==="after"){const g=rg===2&&FETCHED[cls];return g&&once("fetched."+cls)?w(g):[]}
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
    /* never more than three boxes: the question alone, or the hero's own two lines and one from the ledger */
    if(!s.asked&&asking()){s.asked=1;return w(ASK)}
    const l=[];if(once("won."+cls))l.push(...(WIN[cls]||WIN.monk));
    if(s.asked)l.push(recall("full",FULL));else if(once("ledger1"))l.push(...LEDGER);else if(once("ledger2"))l.push(...LEDGER2);
    else{const n=toldN();if(n<TELL.length&&l.length+TELL[n].length<=3){once("tell."+(n+1));if(n+1===TELL.length)s.truth=1;l.push(...TELL[n])}else l.push(recall("quiet",QUIET))}
    return w(l);
  }
  if(key==="hearth")return w([recall("hearth",HEARTH)]);
  return[];
};
NB.on("death",e=>{if(S&&!S.ended&&e.ent&&e.ent.boss&&e.ent.team==="foe"){const k="beat."+S.region;if(!mem()[k])mem()[k]=1}});
/* read-only tables for tests and for a codex screen */
R.audit={EARTH,COOK,FULL,QUIET,HEARTH,LEDGER,LEDGER2,ASK,INTRO,serve,LIST,EVENTS,POWER,PATRONS,VIGIL,DISHES,FOOD,BANTER,MEET,REGION,REST,SHOP,TELL,HOME,WIN,offer,valuesOf,fill,forage,kitchenReward,speak};
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).run={get ADJ(){return ADJ},get ASK(){return ASK},get B(){return B},get BANTER(){return BANTER},get BLOW(){return BLOW},get BOONS(){return BOONS},get BOSS(){return BOSS},get C(){return C},get CHAIN0(){return CHAIN0},get CHARMS(){return CHARMS},get COATS(){return COATS},get COOK(){return COOK},get DISHES(){return DISHES},get DOOR(){return DOOR},get EARTH(){return EARTH},get EV(){return EV},get EVENTS(){return EVENTS},get FARAID(){return FARAID},get FEE(){return FEE},get FLAVOUR(){return FLAVOUR},get FOOD(){return FOOD},get FULL(){return FULL},get FUSE(){return FUSE},get GIVERS(){return GIVERS},get GIVES(){return GIVES},get GROWS(){return GROWS},get HARD(){return HARD},get HEARTH(){return HEARTH},get HERO(){return HERO},get HFIN(){return HFIN},get HOME(){return HOME},get INTRO(){return INTRO},get KIND(){return KIND},get KING(){return KING},get LEDGER(){return LEDGER},get LEDGER2(){return LEDGER2},get LESSONS(){return LESSONS},get LEVELS(){return LEVELS},get LFIN(){return LFIN},get LIST(){return LIST},get MEET(){return MEET},get NATURAL(){return NATURAL},get NUMS(){return NUMS},get O(){return O},get OF(){return OF},get PATRONS(){return PATRONS},get PLACE(){return PLACE},get POWER(){return POWER},get QUIET(){return QUIET},get R(){return R},get REGION(){return REGION},get REST(){return REST},get ROOMS(){return ROOMS},get S(){return S},get SHOP(){return SHOP},get SLOT(){return SLOT},get STAT(){return STAT},get SUB(){return SUB},get TELL(){return TELL},get TELLAT(){return TELLAT},get TRUE81(){return TRUE81},get VIGIL(){return VIGIL},get WEAPON(){return WEAPON},get WHO(){return WHO},get WIN(){return WIN},get abId(){return abId},get addBoon(){return addBoon},get afar(){return afar},get ails(){return ails},get amtOf(){return amtOf},get andList(){return andList},get area(){return area},get asking(){return asking},get banner(){return banner},get basket(){return basket},get basketPicks(){return basketPicks},get beat0(){return beat0},get beatEnd(){return beatEnd},get blast(){return blast},get bonus(){return bonus},get boonChoice(){return boonChoice},get boonReward(){return boonReward},get bossReward(){return bossReward},get buildHooks(){return buildHooks},get burns(){return burns},get canCook(){return canCook},get cap(){return cap},get chills(){return chills},get clock(){return clock},get coinT(){return coinT},get compare(){return compare},get crane(){return crane},get crits(){return crits},get cut(){return cut},get cutId(){return cutId},get depth(){return depth},get direct(){return direct},get dishBuff(){return dishBuff},get dishById(){return dishById},get dishChoice(){return dishChoice},get dishDown(){return dishDown},get dishFights(){return dishFights},get dishText(){return dishText},get echo(){return echo},get endDish(){return endDish},get eventById(){return eventById},get eventReward(){return eventReward},get fightNode(){return fightNode},get fill(){return fill},get fire(){return fire},get foe(){return foe},get foodIcon(){return foodIcon},get foodPick(){return foodPick},get foodText(){return foodText},get forage(){return forage},get forageAll(){return forageAll},get formOf(){return formOf},get fx(){return fx},get gearChoice(){return gearChoice},get gearPick(){return gearPick},get giftOf(){return giftOf},get giftPick(){return giftPick},get gold(){return gold},get goldFor(){return goldFor},get goldPick(){return goldPick},get grow(){return grow},get harvest(){return harvest},get has(){return has},get healPick(){return healPick},get heavyEnd(){return heavyEnd},get heroName(){return heroName},get hint(){return hint},get hit(){return hit},get hurt(){return hurt},get inPlace(){return inPlace},get isFight(){return isFight},get isFuse(){return isFuse},get isSkill(){return isSkill},get joke(){return joke},get kitchen(){return kitchen},get kitchenReward(){return kitchenReward},get knows(){return knows},get l(){return l},get learned(){return learned},get lessonById(){return lessonById},get lessonChoice(){return lessonChoice},get lessonText(){return lessonText},get lessonV(){return lessonV},get levelInfo(){return levelInfo},get levelOf(){return levelOf},get levelUp(){return levelUp},get light(){return light},get lightEnd(){return lightEnd},get listen(){return listen},get makeGear(){return makeGear},get maxed(){return maxed},get mem(){return mem},get mend(){return mend},get meritOf(){return meritOf},get mine(){return mine},get missN(){return missN},get missing(){return missing},get n(){return n},get news(){return news},get node(){return node},get noteRoad(){return noteRoad},get nowNext(){return nowNext},get num(){return num},get offer(){return offer},get once(){return once},get own(){return own},get owned(){return owned},get pantryList(){return pantryList},get pantryN(){return pantryN},get pickEvent(){return pickEvent},get pickPatron(){return pickPatron},get plain(){return plain},get put(){return put},get ready(){return ready},get readyOn(){return readyOn},get recall(){return recall},get rollLessons(){return rollLessons},get rollRarity(){return rollRarity},get sayOf(){return sayOf},get serve(){return serve},get setHard(){return setHard},get sfx(){return sfx},get shop(){return shop},get shopStock(){return shopStock},get show(){return show},get sip(){return sip},get skillOf(){return skillOf},get slotOf(){return slotOf},get slowIds(){return slowIds},get slowed(){return slowed},get speak(){return speak},get src(){return src},get stacks(){return stacks},get standUp(){return standUp},get statText(){return statText},get toldN(){return toldN},get toll(){return toll},get trueHit(){return trueHit},get upChoice(){return upChoice},get ups(){return ups},get valuesOf(){return valuesOf},get venoms(){return venoms},get vig(){return vig},get wards(){return wards},get wild(){return wild},get wpick(){return wpick},get FETCHED(){return FETCHED}};
})();
